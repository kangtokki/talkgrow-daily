-- 토키그로우 서버 만들기 2/2. Supabase SQL Editor에 전부 붙여넣고 Run을 한 번 누른다.
-- 중간에 오류가 나면 이 파일은 아무것도 바꾸지 않는다.
begin;

-- ===== 20261226000000_stt.sql =====
-- stt: 서버 받아쓰기 사용량 (아이폰 등 브라우저 받아쓰기가 안 되는 기기용).
-- 녹음 파일과 글자는 저장하지 않는다. 사람마다 "오늘 받아쓴 초"만 남는다.
create table if not exists public.stt_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,              -- 한국 날짜
  secs int not null default 0,    -- 받아쓴 녹음 길이(초, 과금 기준)
  calls int not null default 0,
  primary key (user_id, day)
);
alter table public.stt_usage enable row level security;
drop policy if exists "read own" on public.stt_usage;
create policy "read own" on public.stt_usage for select to authenticated using (auth.uid() = user_id);
create index if not exists stt_usage_day on public.stt_usage (day);
revoke insert, update, delete on public.stt_usage from anon, authenticated;
grant select on public.stt_usage to authenticated;

-- 'ok' | 'limit'(이 사람 오늘) | 'busy'(서비스 오늘) | 'month'(서비스 이번 달)
create or replace function public.stt_reserve(p_user uuid, p_day date, p_secs int, p_user_cap int, p_day_cap int, p_month_cap int)
returns text language plpgsql set search_path = public as $$
declare v_month bigint; v_total bigint; v_mine int;
begin
  if p_secs <= 0 then return 'ok'; end if;
  perform pg_advisory_xact_lock(hashtext('stt_reserve'));
  select coalesce(sum(secs), 0) into v_month from stt_usage
   where day >= date_trunc('month', p_day)::date and day < (date_trunc('month', p_day) + interval '1 month')::date;
  if v_month + p_secs > p_month_cap then return 'month'; end if;
  select coalesce(sum(secs), 0) into v_total from stt_usage where day = p_day;
  if v_total + p_secs > p_day_cap then return 'busy'; end if;
  insert into stt_usage (user_id, day) values (p_user, p_day) on conflict do nothing;
  select secs into v_mine from stt_usage where user_id = p_user and day = p_day for update;
  if v_mine + p_secs > p_user_cap then return 'limit'; end if;
  update stt_usage set secs = secs + p_secs, calls = calls + 1 where user_id = p_user and day = p_day;
  return 'ok';
end $$;

create or replace function public.stt_refund(p_user uuid, p_day date, p_secs int) returns void
language sql set search_path = public as $$
  update stt_usage set secs = greatest(secs - p_secs, 0), calls = greatest(calls - 1, 0) where user_id = p_user and day = p_day;
$$;

-- 앱이 "오늘 N분 남음"을 보여 줄 때 (자기 것만)
create or replace function public.my_stt_today(p_user_cap int default 1200) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('used', coalesce((select secs from stt_usage where user_id = auth.uid() and day = tg_today()), 0), 'cap', p_user_cap)
$$;

revoke all on function public.stt_reserve(uuid, date, int, int, int, int), public.stt_refund(uuid, date, int) from public, anon, authenticated;
grant execute on function public.stt_reserve(uuid, date, int, int, int, int), public.stt_refund(uuid, date, int) to service_role;
revoke all on function public.my_stt_today(int) from public, anon;
grant execute on function public.my_stt_today(int) to authenticated;


-- ===== 20261226100000_moderation.sql =====
-- 신고 · 차단 · 운영자 숨김 · 이용 정지 (앱스토어 UGC 심사 기준: 신고, 차단, 운영자 조치, 24시간 안 처리)
-- 원칙: 차단하면 서로의 글·시리얼로그·프로필·콕 찌르기가 안 보인다(양쪽 모두). 신고 3명이면 운영자 확인 전까지 자동으로 숨긴다.

-- ───────────── 차단 ─────────────
create table if not exists public.blocks (
  blocker uuid not null default auth.uid() references auth.users(id) on delete cascade,
  blocked uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);
alter table public.blocks enable row level security;
drop policy if exists "blocks own" on public.blocks;
create policy "blocks own" on public.blocks for all to authenticated using (blocker = auth.uid()) with check (blocker = auth.uid());
revoke all on public.blocks from anon;
grant select, insert, delete on public.blocks to authenticated;
create index if not exists blocks_blocked on public.blocks (blocked);

-- 나와 상대 사이에 차단이 있는지 (어느 쪽이든). 누가 차단했는지는 알려 주지 않는다
create or replace function public.tg_blocked_with(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select other is not null and other <> auth.uid() and exists (
    select 1 from blocks where (blocker = auth.uid() and blocked = other) or (blocker = other and blocked = auth.uid()))
$$;

-- ───────────── 숨김 · 정지 ─────────────
alter table public.daily_talks add column if not exists hidden_at timestamptz;
alter table public.seereal_logs add column if not exists hidden_at timestamptz;
alter table public.profiles add column if not exists hidden_at timestamptz; -- 닉네임·좌우명이 문제일 때(닉네임은 '멤버'로 보인다)

create table if not exists public.user_bans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  until timestamptz not null,
  reason text check (reason is null or char_length(reason) <= 200),
  created_at timestamptz not null default now()
);
alter table public.user_bans enable row level security; -- 정책 없음: service_role만
revoke all on public.user_bans from anon, authenticated;

create or replace function public.tg_banned(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from user_bans where user_id = u and until > now())
$$;

-- 사용자는 hidden_at을 못 바꾼다. 정지된 사람은 새로 공개(시리얼로그·공유 말하기)를 못 한다. 자기 기록 저장은 된다
create or replace function public.tg_mod_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then new.hidden_at := null; else new.hidden_at := old.hidden_at; end if;
    if tg_banned(new.user_id) then
      if tg_table_name = 'seereal_logs' and tg_op = 'INSERT' then raise exception 'banned' using errcode = 'P0001'; end if;
      if tg_table_name = 'daily_talks' and new.shared and (tg_op = 'INSERT' or not old.shared) then raise exception 'banned' using errcode = 'P0001'; end if;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists mod_guard on public.daily_talks;
create trigger mod_guard before insert or update on public.daily_talks for each row execute function public.tg_mod_guard();
drop trigger if exists mod_guard on public.seereal_logs;
create trigger mod_guard before insert or update on public.seereal_logs for each row execute function public.tg_mod_guard();
drop trigger if exists mod_guard on public.profiles;
create trigger mod_guard before insert or update on public.profiles for each row execute function public.tg_mod_guard();

-- ───────────── 읽기 정책에 숨김·차단 반영 ─────────────
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated
  using (user_id = auth.uid() or (public.tg_is_member() and not public.tg_blocked_with(user_id)));

drop policy if exists "talks shared read" on public.daily_talks;
create policy "talks shared read" on public.daily_talks for select to authenticated
  using (shared and hidden_at is null and public.tg_is_member() and not public.tg_blocked_with(user_id));

create or replace function public.tg_sr_visible(l public.seereal_logs) returns boolean
language sql stable set search_path = public as $$
  select l.user_id = auth.uid()
      or (public.tg_is_member() and l.purged_at is null and l.hidden_at is null and l.expires_at > now()
          and not public.tg_blocked_with(l.user_id)
          and (l.visibility = 'public' or (l.visibility = 'group' and public.tg_same_group(l.user_id))))
$$;

-- 콕 찌르기: 차단한 사이면 안 된다 (트리거라 poke 함수는 그대로)
create or replace function public.tg_nudge_block() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from blocks where (blocker = new.from_user and blocked = new.to_user) or (blocker = new.to_user and blocked = new.from_user)) then
    raise exception 'blocked' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists nudge_block on public.nudges;
create trigger nudge_block before insert on public.nudges for each row execute function public.tg_nudge_block();

-- ───────────── 신고 ─────────────
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target_user uuid references auth.users(id) on delete set null,
  kind text not null check (kind in ('seereal', 'talk', 'profile', 'guild')),
  target_id text not null check (char_length(target_id) between 1 and 80),  -- seereal_logs.id · daily_talks.id · user id · guild id
  reason text not null check (reason in ('spam', 'abuse', 'sexual', 'hate', 'privacy', 'self_harm', 'other')),
  note text check (note is null or char_length(note) <= 300),
  status text not null default 'open' check (status in ('open', 'actioned', 'dismissed')),
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  unique (reporter, kind, target_id)  -- 같은 글을 여러 번 눌러도 한 건
);
alter table public.reports enable row level security;
drop policy if exists "reports read own" on public.reports;
create policy "reports read own" on public.reports for select to authenticated using (reporter = auth.uid());
revoke all on public.reports from anon;
revoke insert, update, delete on public.reports from authenticated; -- report() 함수로만
grant select on public.reports to authenticated;
create index if not exists reports_open on public.reports (created_at) where status = 'open';
create index if not exists reports_target on public.reports (kind, target_id);

-- 신고하기. 같은 것을 다시 신고하면 그대로(중복 없음). 하루 20건까지. 서로 다른 3명이 신고하면 자동 숨김.
-- 돌려줌: {reported, hidden}. 신고한 대상은 내 화면에서 바로 빼도록 앱이 처리한다(차단은 따로 묻는다).
create or replace function public.report(p_kind text, p_target text, p_reason text, p_note text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare owner uuid; n int; hid boolean := false; tid uuid;
begin
  if not tg_is_member() then raise exception 'auth' using errcode = 'P0001'; end if;
  if (select count(*) from reports where reporter = auth.uid() and created_at > now() - interval '1 day') >= 20 then
    raise exception 'report_limit' using errcode = 'P0001';
  end if;
  begin tid := p_target::uuid; exception when others then raise exception 'not_found' using errcode = 'P0001'; end;
  owner := case p_kind
    when 'seereal' then (select user_id from seereal_logs where id = tid)
    when 'talk' then (select user_id from daily_talks where id = tid)
    when 'profile' then (select user_id from profiles where user_id = tid)
    when 'guild' then (select owner_id from guilds where id = tid) end;
  if owner is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  if owner = auth.uid() then raise exception 'own' using errcode = 'P0001'; end if;
  insert into reports (reporter, target_user, kind, target_id, reason, note)
  values (auth.uid(), owner, p_kind, p_target, p_reason, nullif(left(coalesce(p_note, ''), 300), ''))
  on conflict (reporter, kind, target_id) do nothing;
  select count(distinct reporter) into n from reports where kind = p_kind and target_id = p_target and status <> 'dismissed';
  if n >= 3 then
    if p_kind = 'seereal' then update seereal_logs set hidden_at = coalesce(hidden_at, now()) where id = tid; hid := true;
    elsif p_kind = 'talk' then update daily_talks set hidden_at = coalesce(hidden_at, now()) where id = tid; hid := true;
    elsif p_kind = 'profile' then update profiles set hidden_at = coalesce(hidden_at, now()) where user_id = tid; hid := true;
    end if;
  end if;
  return jsonb_build_object('reported', true, 'hidden', hid);
end $$;

-- 차단·해제·목록 (차단 목록에는 닉네임을 같이 준다 — 차단한 사람의 프로필은 정책상 안 보이므로)
create or replace function public.block_user(p_user uuid, p_on boolean default true) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if p_user = auth.uid() then raise exception 'own' using errcode = 'P0001'; end if;
  if p_on then insert into blocks (blocker, blocked) values (auth.uid(), p_user) on conflict do nothing;
  else delete from blocks where blocker = auth.uid() and blocked = p_user; end if;
  return p_on;
end $$;

create or replace function public.my_blocks() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('userId', b.blocked, 'nickname', coalesce(p.nickname, '멤버'), 'at', b.created_at) order by b.created_at desc), '[]'::jsonb)
  from blocks b left join profiles p on p.user_id = b.blocked where b.blocker = auth.uid()
$$;

-- ───────────── 운영자(service_role · SQL 편집기) ─────────────
-- 처리할 신고 목록: 대상별로 묶고, 글·사진 경로를 같이 보여 준다
create or replace function public.mod_queue(p_limit int default 50) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x->>'first'), '[]'::jsonb) from (
    select jsonb_build_object(
      'kind', r.kind, 'targetId', r.target_id, 'targetUser', r.target_user,
      'nickname', (select nickname from profiles where user_id = r.target_user),
      'reports', count(*), 'reasons', jsonb_agg(distinct r.reason), 'notes', jsonb_agg(r.note) filter (where r.note is not null),
      'first', min(r.created_at),
      'hidden', case r.kind
        when 'seereal' then (select hidden_at is not null from seereal_logs where id::text = r.target_id)
        when 'talk' then (select hidden_at is not null from daily_talks where id::text = r.target_id)
        when 'profile' then (select hidden_at is not null from profiles where user_id::text = r.target_id) end,
      'content', case r.kind
        when 'seereal' then (select jsonb_build_object('text', coalesce(corrected, transcript), 'photo', photo_path) from seereal_logs where id::text = r.target_id)
        when 'talk' then (select jsonb_build_object('text', transcript, 'question', question) from daily_talks where id::text = r.target_id)
        when 'profile' then (select jsonb_build_object('nickname', nickname, 'motto', motto) from profiles where user_id::text = r.target_id)
        when 'guild' then (select jsonb_build_object('name', name, 'intro', intro) from guilds where id::text = r.target_id) end,
      'banned', tg_banned(r.target_user)) x
    from reports r where r.status = 'open' group by r.kind, r.target_id, r.target_user limit p_limit) q
$$;

-- 조치: hide=true 숨김 / false 되살림. 그 대상의 열린 신고를 처리됨(actioned) 또는 기각(dismissed)으로 닫는다
create or replace function public.mod_action(p_kind text, p_target text, p_hide boolean, p_note text default null) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if p_kind = 'seereal' then update seereal_logs set hidden_at = case when p_hide then coalesce(hidden_at, now()) end where id::text = p_target;
  elsif p_kind = 'talk' then update daily_talks set hidden_at = case when p_hide then coalesce(hidden_at, now()) end where id::text = p_target;
  elsif p_kind = 'profile' then update profiles set hidden_at = case when p_hide then coalesce(hidden_at, now()) end where user_id::text = p_target;
  end if;
  update reports set status = case when p_hide then 'actioned' else 'dismissed' end, handled_at = now()
   where kind = p_kind and target_id = p_target and status = 'open';
  get diagnostics n = row_count;
  return n;
end $$;

-- 이용 정지: 일수 0이면 해제
create or replace function public.mod_ban(p_user uuid, p_days int, p_reason text default null) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(p_days, 0) <= 0 then delete from user_bans where user_id = p_user; return false; end if;
  insert into user_bans (user_id, until, reason) values (p_user, now() + make_interval(days => p_days), left(p_reason, 200))
  on conflict (user_id) do update set until = excluded.until, reason = excluded.reason;
  return true;
end $$;

revoke all on function public.tg_blocked_with(uuid), public.tg_banned(uuid) from public, anon;
grant execute on function public.tg_blocked_with(uuid), public.tg_banned(uuid) to authenticated, service_role;
revoke all on function public.report(text, text, text, text), public.block_user(uuid, boolean), public.my_blocks() from public, anon;
grant execute on function public.report(text, text, text, text), public.block_user(uuid, boolean), public.my_blocks() to authenticated;
revoke all on function public.mod_queue(int), public.mod_action(text, text, boolean, text), public.mod_ban(uuid, int, text) from public, anon, authenticated;
grant execute on function public.mod_queue(int), public.mod_action(text, text, boolean, text), public.mod_ban(uuid, int, text) to service_role;


-- ===== 20261226200000_social_reads.sql =====
-- 다른 멤버 기록 읽기 (피드·친구 영어 페이지·반응). 지금 화면은 social.js 예시를 쓰고, 서버를 켜면 이 함수들로 바꾼다.
-- 모두 정식 계정만, 차단한 사이·숨긴 글은 빠진다.

-- ───────────── 반응 (👏 clap · 🔥 fire) ─────────────
create table if not exists public.reactions (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('talk', 'seereal')),
  target uuid not null,
  emoji text not null check (emoji in ('clap', 'fire')),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, target, emoji)
);
alter table public.reactions enable row level security;
drop policy if exists "reactions own" on public.reactions;
create policy "reactions own" on public.reactions for select to authenticated using (user_id = auth.uid());
revoke all on public.reactions from anon;
revoke insert, update, delete on public.reactions from authenticated; -- react() 함수로만
grant select on public.reactions to authenticated;
create index if not exists reactions_target on public.reactions (kind, target);

-- 반응 켜기/끄기. 내가 볼 수 있는 글에만. 돌려줌: 그 글의 {clap, fire, mine:[...]}
create or replace function public.react(p_kind text, p_target uuid, p_emoji text, p_on boolean default true) returns jsonb
language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  if not tg_is_member() then raise exception 'auth' using errcode = 'P0001'; end if;
  if p_on then
    ok := case p_kind
      when 'talk' then exists (select 1 from daily_talks t where t.id = p_target and t.user_id <> auth.uid() and t.shared and t.hidden_at is null and not tg_blocked_with(t.user_id))
      when 'seereal' then exists (select 1 from seereal_logs l where l.id = p_target and l.user_id <> auth.uid() and tg_sr_visible(l))
      else false end;
    if not ok then raise exception 'not_found' using errcode = 'P0001'; end if;
    insert into reactions (user_id, kind, target, emoji) values (auth.uid(), p_kind, p_target, p_emoji) on conflict do nothing;
  else
    delete from reactions where user_id = auth.uid() and kind = p_kind and target = p_target and emoji = p_emoji;
  end if;
  return (select reaction_counts(p_kind, array[p_target]) -> p_target::text);
end $$;

-- 여러 글의 반응 수 한 번에: {"<id>": {"clap":3,"fire":1,"mine":["clap"]}, ...} (차단한 사람의 반응은 세지 않는다)
create or replace function public.reaction_counts(p_kind text, p_targets uuid[]) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(t::text, jsonb_build_object(
      'clap', (select count(*) from reactions r where r.kind = p_kind and r.target = t and r.emoji = 'clap' and not tg_blocked_with(r.user_id)),
      'fire', (select count(*) from reactions r where r.kind = p_kind and r.target = t and r.emoji = 'fire' and not tg_blocked_with(r.user_id)),
      'mine', (select coalesce(jsonb_agg(r.emoji), '[]'::jsonb) from reactions r where r.kind = p_kind and r.target = t and r.user_id = auth.uid()))), '{}'::jsonb)
  from unnest(p_targets[1:100]) t
$$;

-- 글이 지워지면 반응도 지운다
create or replace function public.tg_reactions_gone() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from reactions where kind = case tg_table_name when 'daily_talks' then 'talk' else 'seereal' end and target = old.id;
  return old;
end $$;
drop trigger if exists reactions_gone on public.daily_talks;
create trigger reactions_gone after delete on public.daily_talks for each row execute function public.tg_reactions_gone();
drop trigger if exists reactions_gone on public.seereal_logs;
create trigger reactions_gone after delete on public.seereal_logs for each row execute function public.tg_reactions_gone();

-- ───────────── 친구 영어 페이지 ─────────────
-- 다른 멤버 한 명의 공개 요약: 닉네임·좌우명·연속·최고·총 인증일·이번 달 인증한 날·살아 있는 시리얼로그 수.
-- 받아쓰기 글은 넣지 않는다(공유한 글은 talks 피드로 따로 읽는다). 차단 사이면 not_found
create or replace function public.member_summary(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare pr profiles;
begin
  if not tg_is_member() and p_user <> auth.uid() then raise exception 'auth' using errcode = 'P0001'; end if;
  if tg_blocked_with(p_user) then raise exception 'not_found' using errcode = 'P0001'; end if;
  select * into pr from profiles where user_id = p_user;
  if pr.user_id is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  return (
    with d as (select distinct day from daily_talks where user_id = p_user and certified),
    g as (select day, day - (row_number() over (order by day))::int grp from d),
    s as (select grp, count(*)::int n, max(day) last from g group by grp)
    select jsonb_build_object(
      'userId', p_user, 'me', p_user = auth.uid(),
      'nickname', case when pr.hidden_at is null then pr.nickname else '멤버' end,
      'motto', case when pr.hidden_at is null then pr.motto end,
      'current', coalesce((select n from s where last >= tg_today() - 1 order by last desc limit 1), 0),
      'best', coalesce((select max(n) from s), 0),
      'total', (select count(*) from d),
      'today', exists (select 1 from d where day = tg_today()),
      'monthDays', (select coalesce(jsonb_agg(day order by day), '[]'::jsonb) from d where day >= date_trunc('month', tg_today())::date),
      'srAlive', (select count(*) from seereal_logs l where l.user_id = p_user and tg_sr_visible(l) and l.purged_at is null and l.expires_at > now()),
      'shared', (select count(*) from daily_talks t where t.user_id = p_user and t.shared and t.hidden_at is null)));
end $$;

revoke all on function public.react(text, uuid, text, boolean), public.reaction_counts(text, uuid[]), public.member_summary(uuid) from public, anon;
grant execute on function public.react(text, uuid, text, boolean), public.reaction_counts(text, uuid[]), public.member_summary(uuid) to authenticated;
revoke all on function public.tg_reactions_gone() from public, anon, authenticated;


-- ===== 20261226300000_ops.sql =====
-- 운영: 사용량 한눈에 · 경고는 하루 한 번만 · 수료 뱃지 발급 (모두 service_role / SQL 편집기 전용)

-- 오늘(한국 날짜)과 이번 달의 AI 교정·읽어주기·받아쓰기 사용량
create or replace function public.ops_usage(p_day date default null) returns jsonb
language sql stable security definer set search_path = public as $$
  with d as (select coalesce(p_day, tg_today()) d),
  m as (select date_trunc('month', (select d from d))::date m0, (date_trunc('month', (select d from d)) + interval '1 month')::date m1)
  select jsonb_build_object(
    'day', (select d from d),
    'ai', jsonb_build_object(
      'today', (select coalesce(sum(used_total), 0) from ai_usage where day = (select d from d)),
      'users', (select count(*) from ai_usage where day = (select d from d))),
    'tts', jsonb_build_object(
      'todayChars', (select coalesce(sum(chars), 0) from tts_usage where day = (select d from d)),
      'monthChars', (select coalesce(sum(chars), 0) from tts_usage, m where day >= m.m0 and day < m.m1)),
    'stt', jsonb_build_object(
      'todaySecs', (select coalesce(sum(secs), 0) from stt_usage where day = (select d from d)),
      'monthSecs', (select coalesce(sum(secs), 0) from stt_usage, m where day >= m.m0 and day < m.m1),
      'users', (select count(*) from stt_usage where day = (select d from d))),
    'reportsOpen', (select count(*) from reports where status = 'open'),
    'reportsOldestHours', (select round(extract(epoch from now() - min(created_at)) / 3600) from reports where status = 'open'))
$$;

-- 경고 한 번만: 같은 날 같은 키는 처음 한 번만 true
create table if not exists public.ops_alerts (
  day date not null,
  key text not null,
  created_at timestamptz not null default now(),
  primary key (day, key)
);
alter table public.ops_alerts enable row level security;
revoke all on public.ops_alerts from anon, authenticated;
create or replace function public.ops_alert_once(p_day date, p_key text) returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into ops_alerts (day, key) values (p_day, left(p_key, 80)) on conflict do nothing;
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- 수료 뱃지 (docs/user-badges.md 초안의 기수 뱃지 부분). 앱은 지금 st.cohorts(기기)를 쓰고, 서버를 켜면 이 표에서 읽는다
create table if not exists public.user_badges (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'cohort' check (kind in ('cohort', 'exam')),
  cohort text check (cohort is null or char_length(cohort) <= 40),    -- 'book-3' 같은 묶음 이름
  title text not null check (char_length(title) <= 40),               -- '원서읽기 3기 수료'
  en text check (en is null or char_length(en) <= 40),                -- 'BOOK CLUB · 3RD'
  serial text check (serial is null or char_length(serial) <= 30),    -- 'TG-BC3-012'
  exam_type text, grade text,
  issued_on date not null default (now() at time zone 'Asia/Seoul')::date,
  revoked_at timestamptz,
  unique (user_id, kind, cohort)
);
alter table public.user_badges enable row level security;
drop policy if exists "badges read" on public.user_badges;
create policy "badges read" on public.user_badges for select to authenticated
  using (revoked_at is null and (user_id = auth.uid() or (public.tg_is_member() and not public.tg_blocked_with(user_id))));
revoke all on public.user_badges from anon;
revoke insert, update, delete on public.user_badges from authenticated;
grant select on public.user_badges to authenticated;

-- 한 기수 일괄 발급: 닉네임이 아니라 user id 목록으로. 번호는 TG-<prefix>-001부터. 이미 받은 사람은 건너뛴다
create or replace function public.ops_issue_cohort(p_cohort text, p_title text, p_en text, p_prefix text, p_users uuid[], p_on date default null)
returns int language plpgsql security definer set search_path = public as $$
declare i int := 0; u uuid; n int := 0; k int;
begin
  foreach u in array p_users loop
    i := i + 1;
    insert into user_badges (user_id, kind, cohort, title, en, serial, issued_on)
    values (u, 'cohort', p_cohort, p_title, p_en, 'TG-' || p_prefix || '-' || lpad(i::text, 3, '0'), coalesce(p_on, tg_today()))
    on conflict (user_id, kind, cohort) do nothing;
    get diagnostics k = row_count; n := n + k;
  end loop;
  return n;
end $$;

revoke all on function public.ops_usage(date), public.ops_alert_once(date, text), public.ops_issue_cohort(text, text, text, text, uuid[], date) from public, anon, authenticated;
grant execute on function public.ops_usage(date), public.ops_alert_once(date, text), public.ops_issue_cohort(text, text, text, text, uuid[], date) to service_role;


-- ===== 20261226400000_cert25.sql =====
-- v199 앱 기준에 맞춤: 데일리 인증은 1분 이상 + 25단어 이상(예전 15).
-- 앱은 한국어로 말한 구간을 영어로 바꿔 센다(koMix). 서버는 번역을 못 하니 한글 어절 하나를 영어 한 단어로 센다(앱보다 약간 보수적).
create or replace function public.tg_words(t text) returns int
language sql immutable as $$
  select case when t is null then 0 else least(2000, (select count(*) from regexp_matches(t, '[A-Za-z'']+|[가-힣]+', 'g'))::int) end
$$;

-- 인증 기준 바꾸기: 생성 열은 식을 바꿀 수 없어서 지우고 다시 만든다 (이 열을 쓰는 곳은 함수 본문뿐이라 이름만 같으면 그대로 돈다)
alter table public.daily_talks drop column if exists certified;
alter table public.daily_talks add column certified boolean generated always as (mode >= 60 and words >= 25) stored;
create index if not exists talks_cert_day on public.daily_talks (user_id, day) where certified;


-- ===== 20261226500000_match_blocks.sql =====
-- 주간 랜덤 매칭: 서로 차단한 사람은 같은 그룹에 넣지 않는다.
-- 방법: 무작위 순서로 한 명씩, 남은 자리가 가장 많은 그룹 중 차단 관계가 없는 곳에 넣는다.
--   안 되면 순서를 다시 섞어 최대 20번. 그래도 안 되면 그룹을 하나 늘려(2명 이상 유지) 다시 시도.
--   끝까지 안 되면(예: 딱 2명이 서로 차단) 남는 사람만 혼자 그룹.
create or replace function public.challenge_match(p_week date default null, p_seed double precision default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  w date := coalesce(p_week, tg_week_of(tg_today() + 1)); -- 일요일 밤에 부르면 내일(월)이 속한 주
  pool uuid[]; ids uuid[]; bad text[];
  n int; g int; gmax int; tries int; i int; j int; k int; best int; ok boolean;
  cap int[]; asg int[]; gid bigint; sz int;
  made int := 0; solos int := 0; placed boolean := false;
begin
  if extract(isodow from w) <> 1 then raise exception 'week must be a Monday'; end if;
  perform pg_advisory_xact_lock(hashtext('tg_match:' || w));
  if p_seed is not null then perform setseed(p_seed); end if;

  -- solo 예약
  for ids in select array[e.user_id] from challenge_entries e
              where e.week = w and e.mode = 'solo'
                and not exists (select 1 from challenge_members m where m.week = w and m.user_id = e.user_id) loop
    insert into challenge_groups (week, size, solo) values (w, 1, true) returning id into gid;
    insert into challenge_members (week, user_id, group_id) values (w, ids[1], gid);
    solos := solos + 1;
  end loop;

  select array_agg(user_id order by user_id) into pool from challenge_entries e
   where e.week = w and e.mode = 'random'
     and not exists (select 1 from challenge_members m where m.week = w and m.user_id = e.user_id);
  n := coalesce(array_length(pool, 1), 0);
  if n = 0 then return jsonb_build_object('week', w, 'entrants', 0, 'groups', 0, 'solo', solos, 'apart', 0); end if;

  -- 참가자 사이의 차단 쌍 ('작은id|큰id')
  select coalesce(array_agg(distinct least(b.blocker, b.blocked)::text || '|' || greatest(b.blocker, b.blocked)::text), '{}')
    into bad from blocks b where b.blocker = any(pool) and b.blocked = any(pool);

  if n >= 2 then
    g := ceil(n / 5.0); gmax := greatest(g, n / 2);
    <<grow>>
    while g <= gmax loop
      for tries in 1..20 loop
        select array_agg(x order by random()) into ids from unnest(pool) x;
        cap := array_fill(0, array[g]);
        for k in 1..g loop cap[k] := n / g + case when k <= n % g then 1 else 0 end; end loop;
        asg := array_fill(0, array[n]); ok := true;
        for i in 1..n loop
          best := 0;
          for k in 1..g loop
            continue when cap[k] = 0;
            continue when exists (select 1 from generate_series(1, i - 1) j2
                                   where asg[j2] = k and least(ids[i], ids[j2])::text || '|' || greatest(ids[i], ids[j2])::text = any(bad));
            if best = 0 or cap[k] > cap[best] then best := k; end if;
          end loop;
          if best = 0 then ok := false; exit; end if;
          asg[i] := best; cap[best] := cap[best] - 1;
        end loop;
        if ok then placed := true; exit grow; end if;
        exit when array_length(bad, 1) is null; -- 차단이 없으면 첫 번에 된다
      end loop;
      g := g + 1;
    end loop;
  end if;

  if not placed then
    -- 끝까지 안 되면: 차단 없이 넣을 수 있는 만큼 넣고, 남는 사람은 혼자 그룹 (2명 미만 그룹도 혼자로 바꾼다)
    select array_agg(x order by random()) into ids from unnest(pool) x;
    g := greatest(1, ceil(n / 5.0)::int);
    cap := array_fill(5, array[g]); asg := array_fill(0, array[n]);
    for i in 1..n loop
      for k in 1..g loop
        continue when cap[k] = 0;
        continue when exists (select 1 from generate_series(1, i - 1) j2
                               where asg[j2] = k and least(ids[i], ids[j2])::text || '|' || greatest(ids[i], ids[j2])::text = any(bad));
        asg[i] := k; cap[k] := cap[k] - 1; exit;
      end loop;
    end loop;
  end if;

  -- 그룹 만들기 (1명뿐인 그룹·자리를 못 찾은 사람은 혼자 그룹)
  for k in 1..coalesce(array_length(cap, 1), 0) loop
    select count(*) into sz from generate_series(1, n) i2 where asg[i2] = k;
    if sz >= 2 then
      insert into challenge_groups (week, size, solo) values (w, sz, false) returning id into gid;
      insert into challenge_members (week, user_id, group_id) select w, ids[i2], gid from generate_series(1, n) i2 where asg[i2] = k;
      made := made + 1;
    elsif sz = 1 then
      for i in 1..n loop if asg[i] = k then asg[i] := 0; end if; end loop;
    end if;
  end loop;
  for i in 1..n loop
    if asg[i] = 0 then
      insert into challenge_groups (week, size, solo) values (w, 1, true) returning id into gid;
      insert into challenge_members (week, user_id, group_id) values (w, ids[i], gid);
      solos := solos + 1;
    end if;
  end loop;
  return jsonb_build_object('week', w, 'entrants', n, 'groups', made, 'solo', solos, 'apart', coalesce(array_length(bad, 1), 0));
end $$;
revoke all on function public.challenge_match(date, double precision) from public, anon, authenticated;
grant execute on function public.challenge_match(date, double precision) to service_role;


-- ===== 20261226600000_consent_export.sql =====
-- 이용약관·만 14세 동의 기록 + 내 데이터 내려받기 (개인정보 열람 요청 대응)

-- ───────────── 동의 기록 ─────────────
alter table public.profiles add column if not exists terms_ver text check (terms_ver is null or char_length(terms_ver) <= 20);
alter table public.profiles add column if not exists terms_at timestamptz;
alter table public.profiles add column if not exists age14 boolean not null default false;

-- 약관 버전 p_ver에 동의(만 14세 이상 확인 포함). 프로필이 없으면 만든다. 같은 버전을 다시 불러도 시각만 그대로
create or replace function public.accept_terms(p_ver text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not tg_is_member() then raise exception 'auth' using errcode = 'P0001'; end if;
  if p_ver is null or p_ver !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'bad_input' using errcode = 'P0001'; end if;
  insert into profiles (user_id, terms_ver, terms_at, age14) values (auth.uid(), p_ver, now(), true)
  on conflict (user_id) do update set
    terms_at = case when profiles.terms_ver = excluded.terms_ver then profiles.terms_at else now() end,
    terms_ver = excluded.terms_ver, age14 = true;
  return (select jsonb_build_object('ver', terms_ver, 'at', terms_at) from profiles where user_id = auth.uid());
end $$;

-- 사용자는 동의 칸을 직접 못 바꾼다 (accept_terms로만)
create or replace function public.tg_terms_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then new.terms_ver := null; new.terms_at := null; new.age14 := false;
    else new.terms_ver := old.terms_ver; new.terms_at := old.terms_at; new.age14 := old.age14; end if;
  end if;
  return new;
end $$;
drop trigger if exists terms_guard on public.profiles;
create trigger terms_guard before insert or update on public.profiles for each row execute function public.tg_terms_guard();

-- ───────────── 내 데이터 내려받기 ─────────────
-- 서버에 있는 내 것을 한 번에 JSON으로. 다른 사람 정보는 넣지 않는다(콕·차단 상대는 id만, 그룹 멤버 목록은 빼고 내 그룹 번호만).
-- 파일(녹음·사진)은 경로 목록 'files'를 주고, 앱이 자기 권한으로 7일짜리 내려받기 링크를 만든다.
create or replace function public.my_export() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'exportedAt', now(), 'userId', auth.uid(),
    'profile', (select to_jsonb(p) - 'user_id' from profiles p where p.user_id = auth.uid()),
    'dailyTalks', (select coalesce(jsonb_agg(to_jsonb(t) - 'user_id' order by t.created_at), '[]') from daily_talks t where t.user_id = auth.uid()),
    'seerealLogs', (select coalesce(jsonb_agg(to_jsonb(l) - 'user_id' order by l.created_at), '[]') from seereal_logs l where l.user_id = auth.uid()),
    'carrots', (select coalesce(jsonb_agg(to_jsonb(c) - 'user_id' - 'id' order by c.created_at), '[]') from carrot_ledger c where c.user_id = auth.uid()),
    'challenge', jsonb_build_object(
      'entries', (select coalesce(jsonb_agg(to_jsonb(e) - 'user_id' order by e.week), '[]') from challenge_entries e where e.user_id = auth.uid()),
      'groups', (select coalesce(jsonb_agg(jsonb_build_object('week', m.week, 'groupId', m.group_id) order by m.week), '[]') from challenge_members m where m.user_id = auth.uid()),
      'days', (select coalesce(jsonb_agg(to_jsonb(d) - 'user_id' order by d.day), '[]') from challenge_days d where d.user_id = auth.uid())),
    'nudgesSent', (select coalesce(jsonb_agg(jsonb_build_object('to', n.to_user, 'day', n.day) order by n.day), '[]') from nudges n where n.from_user = auth.uid()),
    'guilds', (select coalesce(jsonb_agg(jsonb_build_object('guildId', g.guild_id, 'name', x.name, 'role', g.role, 'joinedAt', g.joined_at)), '[]')
               from guild_members g join guilds x on x.id = g.guild_id where g.user_id = auth.uid()),
    'reactions', (select coalesce(jsonb_agg(to_jsonb(r) - 'user_id' order by r.created_at), '[]') from reactions r where r.user_id = auth.uid()),
    'reports', (select coalesce(jsonb_agg(jsonb_build_object('kind', r.kind, 'targetId', r.target_id, 'reason', r.reason, 'note', r.note, 'status', r.status, 'createdAt', r.created_at) order by r.created_at), '[]') from reports r where r.reporter = auth.uid()),
    'blocks', (select coalesce(jsonb_agg(jsonb_build_object('userId', b.blocked, 'at', b.created_at)), '[]') from blocks b where b.blocker = auth.uid()),
    'badges', (select coalesce(jsonb_agg(to_jsonb(b) - 'user_id' - 'id'), '[]') from user_badges b where b.user_id = auth.uid()),
    'usage', jsonb_build_object(
      'ai', (select coalesce(jsonb_agg(to_jsonb(u) - 'user_id' order by u.day), '[]') from ai_usage u where u.user_id = auth.uid()),
      'tts', (select coalesce(jsonb_agg(to_jsonb(u) - 'user_id' order by u.day), '[]') from tts_usage u where u.user_id = auth.uid()),
      'stt', (select coalesce(jsonb_agg(to_jsonb(u) - 'user_id' order by u.day), '[]') from stt_usage u where u.user_id = auth.uid())),
    'appState', (select s.state from user_state s where s.user_id = auth.uid()),
    'backups', (select coalesce(jsonb_agg(jsonb_build_object('clientId', b.client_id, 'kind', b.kind, 'date', b.date, 'meta', b.meta, 'updatedAt', b.updated_at) order by b.date), '[]') from session_backups b where b.user_id = auth.uid()),
    'files', (select coalesce(jsonb_agg(jsonb_build_object('bucket', f.b, 'path', f.p)), '[]') from (
        select 'talk-audio' b, audio_path p from daily_talks where user_id = auth.uid() and audio_path is not null
        union select 'seereal', photo_path from seereal_logs where user_id = auth.uid() and photo_path is not null
        union select 'seereal', audio_path from seereal_logs where user_id = auth.uid() and audio_path is not null
        union select 'backup', x->>'path' from session_backups, jsonb_array_elements(files) x where user_id = auth.uid() and x->>'path' is not null) f))
$$;

revoke all on function public.accept_terms(text), public.my_export() from public, anon;
grant execute on function public.accept_terms(text), public.my_export() to authenticated;


-- ===== 20261227000000_coach.sql =====
-- coach 함수(번역 · 한 줄 요청 재교정)의 가벼운 사용 횟수. feedback은 ai_usage(correct와 같은 횟수)를 쓴다.
-- 글자는 저장하지 않는다. 사람·날짜·종류별 횟수만.
create table if not exists public.coach_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('translate', 'revise')),
  calls int not null default 0,
  primary key (user_id, day, kind)
);
alter table public.coach_usage enable row level security;
drop policy if exists "read own" on public.coach_usage;
create policy "read own" on public.coach_usage for select to authenticated using (auth.uid() = user_id);
revoke insert, update, delete on public.coach_usage from anon, authenticated;
grant select on public.coach_usage to authenticated;
create index if not exists coach_usage_day on public.coach_usage (day);

-- 'ok' | 'limit'(이 사람 오늘 이 종류) | 'busy'(서비스 오늘 번역+재교정 합)
create or replace function public.coach_reserve(p_user uuid, p_day date, p_kind text, p_cap int, p_day_cap int)
returns text language plpgsql set search_path = public as $$
declare v_total bigint; v_mine int;
begin
  perform pg_advisory_xact_lock(hashtext('coach_reserve'));
  select coalesce(sum(calls), 0) into v_total from coach_usage where day = p_day;
  if v_total >= p_day_cap then return 'busy'; end if;
  insert into coach_usage (user_id, day, kind) values (p_user, p_day, p_kind) on conflict do nothing;
  select calls into v_mine from coach_usage where user_id = p_user and day = p_day and kind = p_kind for update;
  if v_mine >= p_cap then return 'limit'; end if;
  update coach_usage set calls = calls + 1 where user_id = p_user and day = p_day and kind = p_kind;
  return 'ok';
end $$;
create or replace function public.coach_refund(p_user uuid, p_day date, p_kind text) returns void
language sql set search_path = public as $$
  update coach_usage set calls = greatest(calls - 1, 0) where user_id = p_user and day = p_day and kind = p_kind;
$$;

-- 앱이 "오늘 N번 남음"을 보여 줄 때 (자기 것만)
create or replace function public.my_coach_today() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'translate', coalesce((select calls from coach_usage where user_id = auth.uid() and day = tg_today() and kind = 'translate'), 0),
    'revise', coalesce((select calls from coach_usage where user_id = auth.uid() and day = tg_today() and kind = 'revise'), 0))
$$;

revoke all on function public.coach_reserve(uuid, date, text, int, int), public.coach_refund(uuid, date, text) from public, anon, authenticated;
grant execute on function public.coach_reserve(uuid, date, text, int, int), public.coach_refund(uuid, date, text) to service_role;
revoke all on function public.my_coach_today() from public, anon;
grant execute on function public.my_coach_today() to authenticated;


-- ===== 20261228000000_plans.sql =====
-- 무료/PRO 권한 (결제 연동 전: 구조·권한만). 앱 v222 정책과 같게:
--   자유 주제(오늘 내 얘기): 무료 주 1회(월요일 KST 리셋) · PRO 무제한
--   시리얼로그: 무료 하루 3장 · PRO 하루 5장, 한 장 최대 30초, 무음(말소리 없는 녹음) 차단
--   서버 받아쓰기(Whisper, 한·영 혼용): PRO만 · AI 교정: 무료 하루 FREE_PER_DAY · PRO 하루 PRO_PER_DAY (서비스 상한은 그대로)
--   준비 시간 prep_sec: 0 · 10(기본) · 30 · 45
-- PRO 판정: plan = 'pro' 이고 pro_until > now(). plan·pro_until·사용량 칸은 사용자가 못 바꾼다(subscriptions 동기화·service_role만).

-- ───────────── profiles 확장 ─────────────
alter table public.profiles add column if not exists plan text not null default 'free' check (plan in ('free', 'pro'));
alter table public.profiles add column if not exists pro_until timestamptz;
alter table public.profiles add column if not exists free_topic_week_used int not null default 0 check (free_topic_week_used >= 0);
alter table public.profiles add column if not exists free_topic_week_start date;
alter table public.profiles add column if not exists seereal_today_used int not null default 0 check (seereal_today_used >= 0);
alter table public.profiles add column if not exists seereal_today_date date;
alter table public.profiles add column if not exists prep_sec int not null default 10 check (prep_sec in (0, 10, 30, 45));
alter table public.profiles add column if not exists ai_daily_count int not null default 0 check (ai_daily_count >= 0);
alter table public.profiles add column if not exists ai_count_date date;

-- 다른 멤버에게는 닉네임·좌우명 같은 공개 칸만. 요금제·사용량은 본인도 my_entitlements()로 본다
revoke select on public.profiles from authenticated;
grant select (user_id, nickname, motto, created_at, updated_at, hidden_at, terms_ver, terms_at, age14) on public.profiles to authenticated;
revoke insert, update on public.profiles from authenticated;
grant insert (user_id, nickname, motto) on public.profiles to authenticated;
grant update (nickname, motto, prep_sec, updated_at) on public.profiles to authenticated;

-- 사용자(앱)가 요금제·사용량을 바꾸려 하면 그대로 둔다 (컬럼 권한과 이중으로)
create or replace function public.tg_plan_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.plan := 'free'; new.pro_until := null; new.free_topic_week_used := 0; new.free_topic_week_start := null;
      new.seereal_today_used := 0; new.seereal_today_date := null; new.ai_daily_count := 0; new.ai_count_date := null;
    else
      new.plan := old.plan; new.pro_until := old.pro_until;
      new.free_topic_week_used := old.free_topic_week_used; new.free_topic_week_start := old.free_topic_week_start;
      new.seereal_today_used := old.seereal_today_used; new.seereal_today_date := old.seereal_today_date;
      new.ai_daily_count := old.ai_daily_count; new.ai_count_date := old.ai_count_date;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists plan_guard on public.profiles;
create trigger plan_guard before insert or update on public.profiles for each row execute function public.tg_plan_guard();

create or replace function public.tg_is_pro(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select plan = 'pro' and pro_until is not null and pro_until > now() from profiles where user_id = u), false)
$$;

-- 프로필이 없으면 만든다 (사용량 칸을 세기 전에)
create or replace function public.tg_ensure_profile(u uuid) returns void
language sql security definer set search_path = public as $$
  insert into profiles (user_id) values (u) on conflict (user_id) do nothing
$$;

-- ───────────── 기록 칸 정렬: Today's Topic / 자유 주제 · 번역 · 확인 시각 · 시리얼로그 길이 ─────────────
alter table public.daily_talks add column if not exists topic text not null default 'topic' check (topic in ('topic', 'free'));
alter table public.daily_talks add column if not exists ko_translation text check (ko_translation is null or char_length(ko_translation) <= 6000);
alter table public.daily_talks add column if not exists confirmed_at timestamptz;
alter table public.seereal_logs add column if not exists secs numeric(5,1) not null default 0 check (secs between 0 and 31);
alter table public.seereal_logs add column if not exists ko_translation text check (ko_translation is null or char_length(ko_translation) <= 3000);
alter table public.seereal_logs add column if not exists confirmed_at timestamptz;

-- 자유 주제 주 1회 (무료). 같은 기록 재전송은 세지 않는다. 지난 기록의 종류는 못 바꾼다
create or replace function public.tg_free_topic_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare w date := tg_week_of(tg_today()); p profiles;
begin
  if new.topic <> 'free' then return new; end if;
  if exists (select 1 from daily_talks where user_id = new.user_id and client_id = new.client_id) then return new; end if;
  perform tg_ensure_profile(new.user_id);
  select * into p from profiles where user_id = new.user_id for update;
  if p.free_topic_week_start is distinct from w then
    update profiles set free_topic_week_start = w, free_topic_week_used = 0 where user_id = new.user_id;
    p.free_topic_week_used := 0;
  end if;
  if not tg_is_pro(new.user_id) and p.free_topic_week_used >= 1 then
    raise exception 'free_limit' using errcode = 'P0001', hint = '자유 주제는 무료로 주 1회 (PRO 무제한)';
  end if;
  update profiles set free_topic_week_used = free_topic_week_used + 1 where user_id = new.user_id;
  return new;
end $$;
drop trigger if exists free_topic_limit on public.daily_talks;
create trigger free_topic_limit before insert on public.daily_talks for each row execute function public.tg_free_topic_limit();
-- 올린 뒤 종류(topic)는 사용자가 못 바꾼다 (security definer 밖에서 호출자를 본다)
create or replace function public.tg_topic_freeze() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon') then new.topic := old.topic; end if;
  return new;
end $$;
drop trigger if exists topic_freeze on public.daily_talks;
create trigger topic_freeze before update on public.daily_talks for each row execute function public.tg_topic_freeze();

-- 시리얼로그: 무료 3장 · PRO 5장 / 30초 / 무음 차단. 앱과 같이 '오늘 남아 있는 장 수'로 센다(지우면 한 장 다시 올릴 수 있다)
create or replace function public.tg_sr_plan_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare d date := tg_today(); p profiles; cap int; rows_today int;
begin
  if new.secs > 30.5 then raise exception 'sr_too_long' using errcode = 'P0001', hint = '시리얼로그는 최대 30초'; end if;
  if tg_words(new.transcript) = 0 and (new.secs > 0 or new.audio_path is not null) then
    raise exception 'sr_silent' using errcode = 'P0001', hint = '말소리가 없어요';
  end if;
  if tg_op = 'UPDATE' then return new; end if;
  if exists (select 1 from seereal_logs where user_id = new.user_id and client_id = new.client_id) then return new; end if;
  perform tg_ensure_profile(new.user_id);
  select * into p from profiles where user_id = new.user_id for update;
  if p.seereal_today_date is distinct from d then
    update profiles set seereal_today_date = d, seereal_today_used = 0 where user_id = new.user_id;
    p.seereal_today_used := 0;
  end if;
  cap := case when tg_is_pro(new.user_id) then 5 else 3 end;
  select count(*) into rows_today from seereal_logs where user_id = new.user_id and day = d;
  if rows_today >= cap then
    raise exception 'sr_limit' using errcode = 'P0001', hint = case when cap = 5 then '하루 5장까지' else '무료는 하루 3장 (PRO 5장)' end;
  end if;
  update profiles set seereal_today_used = rows_today + 1 where user_id = new.user_id;
  return new;
end $$;
drop trigger if exists sr_plan_limit on public.seereal_logs;
create trigger sr_plan_limit before insert or update on public.seereal_logs for each row execute function public.tg_sr_plan_limit();

-- ───────────── AI 교정 횟수 (요금제별) ─────────────
-- correct·coach 함수가 부른다. PRO는 무료 횟수 대신 p_pro. 성공하면 profiles.ai_daily_count도 올린다
create or replace function public.ai_reserve_plan(p_user uuid, p_day date, p_free int, p_pro int, p_cap int) returns text
language plpgsql set search_path = public as $$
declare k text;
begin
  k := ai_reserve(p_user, p_day, case when tg_is_pro(p_user) then p_pro else p_free end, p_cap);
  if k in ('free', 'bonus') then
    perform tg_ensure_profile(p_user);
    update profiles set ai_daily_count = case when ai_count_date = p_day then ai_daily_count + 1 else 1 end, ai_count_date = p_day
     where user_id = p_user;
  end if;
  return k;
end $$;
create or replace function public.ai_refund_plan(p_user uuid, p_day date, p_kind text) returns void
language plpgsql set search_path = public as $$
begin
  perform ai_refund(p_user, p_day, p_kind);
  update profiles set ai_daily_count = greatest(ai_daily_count - 1, 0) where user_id = p_user and ai_count_date = p_day;
end $$;

-- ───────────── 구독 (토스·포트원·인앱 연결용 틀) ─────────────
create table if not exists public.subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('toss', 'portone', 'apple', 'google', 'manual')),
  external_id text not null check (char_length(external_id) <= 200),
  status text not null check (status in ('active', 'trialing', 'past_due', 'canceled', 'expired')),
  current_period_end timestamptz,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (provider, external_id)
);
alter table public.subscriptions enable row level security;
drop policy if exists "subs read own" on public.subscriptions;
create policy "subs read own" on public.subscriptions for select to authenticated using (user_id = auth.uid());
revoke all on public.subscriptions from anon;
revoke insert, update, delete on public.subscriptions from authenticated;
grant select on public.subscriptions to authenticated;
create index if not exists subscriptions_user on public.subscriptions (user_id);

-- 구독이 바뀌면 profiles.plan·pro_until을 다시 계산한다 (active·trialing 중 가장 늦은 끝 시각)
create or replace function public.tg_sync_plan(u uuid) returns void
language plpgsql security definer set search_path = public as $$
declare e timestamptz;
begin
  perform tg_ensure_profile(u);
  select max(current_period_end) into e from subscriptions where user_id = u and status in ('active', 'trialing');
  update profiles set plan = case when e is not null and e > now() then 'pro' else 'free' end, pro_until = e where user_id = u;
end $$;
create or replace function public.tg_subs_changed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op <> 'INSERT' then perform tg_sync_plan(old.user_id); end if;
  if tg_op <> 'DELETE' then new.updated_at := now(); end if;
  return coalesce(new, old);
end $$;
create or replace function public.tg_subs_after() returns trigger
language plpgsql security definer set search_path = public as $$
begin perform tg_sync_plan(coalesce(new.user_id, old.user_id)); return null; end $$;
drop trigger if exists subs_stamp on public.subscriptions;
create trigger subs_stamp before update on public.subscriptions for each row execute function public.tg_subs_changed();
drop trigger if exists subs_sync on public.subscriptions;
create trigger subs_sync after insert or update or delete on public.subscriptions for each row execute function public.tg_subs_after();

-- ───────────── 앱이 읽는 것 ─────────────
-- 내 요금제·남은 횟수 한 번에
create or replace function public.my_entitlements(p_free_ai int default 1, p_pro_ai int default 20) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p profiles; pro boolean; d date := tg_today(); w date := tg_week_of(tg_today()); ft int; sr int;
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  select * into p from profiles where user_id = auth.uid();
  pro := tg_is_pro(auth.uid());
  ft := case when p.free_topic_week_start = w then p.free_topic_week_used else 0 end;
  sr := (select count(*)::int from seereal_logs where user_id = auth.uid() and day = d);
  return jsonb_build_object(
    'plan', case when pro then 'pro' else 'free' end, 'pro', pro, 'proUntil', p.pro_until,
    'prepSec', coalesce(p.prep_sec, 10),
    'freeTopic', jsonb_build_object('used', ft, 'limit', case when pro then null else 1 end, 'left', case when pro then null else greatest(0, 1 - ft) end, 'weekStart', w),
    'seereal', jsonb_build_object('used', sr, 'limit', case when pro then 5 else 3 end, 'left', greatest(0, case when pro then 5 else 3 end - sr), 'maxSecs', 30),
    'ai', jsonb_build_object('usedToday', case when p.ai_count_date = d then p.ai_daily_count else 0 end, 'perDay', case when pro then p_pro_ai else p_free_ai end),
    'whisperStt', pro);
end $$;

create or replace function public.set_prep_sec(p_sec int) returns int
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if p_sec not in (0, 10, 30, 45) then raise exception 'bad_input' using errcode = 'P0001'; end if;
  perform tg_ensure_profile(auth.uid());
  update profiles set prep_sec = p_sec where user_id = auth.uid();
  return p_sec;
end $$;

-- 내 기록 한 표로 보기 (entries). 쓰기는 원래 표(daily_talks·seereal_logs)로 한다 — 이 뷰는 읽기 전용, 본인 것만
create or replace view public.entries with (security_invoker = true) as
  select t.id, t.user_id,
         case when t.topic = 'free' then 'free' else 'topic' end as mode,
         t.secs::numeric as duration_sec, t.words as word_count,
         t.transcript as original_text, t.corrected->>'corrected' as corrected_text, t.ko_translation,
         null::text as photo_path, t.audio_path, t.question, t.day, t.confirmed_at, t.created_at, t.client_id
    from public.daily_talks t where t.user_id = auth.uid()
  union all
  select l.id, l.user_id, 'seereal', l.secs::numeric, l.words,
         l.transcript, l.corrected, l.ko_translation,
         l.photo_path, l.audio_path, null, l.day, l.confirmed_at, l.created_at, l.client_id
    from public.seereal_logs l where l.user_id = auth.uid();
revoke all on public.entries from anon;
grant select on public.entries to authenticated;

revoke all on function public.tg_is_pro(uuid), public.tg_ensure_profile(uuid), public.tg_sync_plan(uuid),
  public.ai_reserve_plan(uuid, date, int, int, int), public.ai_refund_plan(uuid, date, text) from public, anon, authenticated;
grant execute on function public.tg_is_pro(uuid), public.tg_ensure_profile(uuid), public.tg_sync_plan(uuid), public.ai_reserve_plan(uuid, date, int, int, int), public.ai_refund_plan(uuid, date, text) to service_role;
revoke all on function public.my_entitlements(int, int), public.set_prep_sec(int) from public, anon;
grant execute on function public.my_entitlements(int, int), public.set_prep_sec(int) to authenticated;


-- ===== 20261229000000_wardrobe.sql =====
-- 옷장(세트·배경·단품) 상점 + 서버 당근 잔액 + 연속일 + 주간 통계 (2026-12-25)
--  1) profiles: carrots(장부 합계 캐시) · equipped_set · streak_days · last_topic_date — 모두 서버만 바꾼다
--  2) 시리얼로그 당근: 하루 첫 장만 +1 (2~5번째 장은 0). 내 목소리 보너스(하루 1번)는 그대로
--  3) shop_items(상품 목록) · user_items(보유) — 사용자는 읽기만
--  4) shop_list() 일일 진열(무료 6칸 · PRO 12칸 + 1칸 30% 할인) · shop_buy() · shop_equip()
--  5) my_week_stats() 주간 리캡·성장 통계
-- 진열 칸 수·할인율을 바꾸려면 tg_shop_slots()의 상수만 고친다.

-- ───────────── 1) profiles 칸 ─────────────
alter table public.profiles add column if not exists carrots int not null default 0;
alter table public.profiles add column if not exists equipped_set text not null default 'default-studio' check (char_length(equipped_set) <= 60);
alter table public.profiles add column if not exists streak_days int not null default 0;
alter table public.profiles add column if not exists last_topic_date date;
-- 다른 멤버도 내가 입은 세트는 본다(피드 토끼). 당근·연속은 내 RPC로만 (컬럼 권한: 쓰기는 원래대로 닉네임·좌우명·준비 시간만)
grant select (equipped_set) on public.profiles to authenticated;

-- 장부가 바뀔 때마다 잔액 캐시를 맞춘다 (장부가 원본, carrots는 읽기용)
create or replace function public.tg_carrot_cache() returns trigger
language plpgsql security definer set search_path = public, auth as $$
declare u uuid := coalesce(new.user_id, old.user_id);
begin
  if not exists (select 1 from auth.users where id = u) then return null; end if; -- 계정 삭제 중(cascade)
  insert into profiles (user_id, carrots)
  values (u, (select coalesce(sum(amount), 0) from carrot_ledger where user_id = u))
  on conflict (user_id) do update set carrots = excluded.carrots;
  return null;
end $$;
drop trigger if exists carrot_cache on public.carrot_ledger;
create trigger carrot_cache after insert or update or delete on public.carrot_ledger for each row execute function public.tg_carrot_cache();

-- 연속일: 인증한 날(Today's Topic·자유 주제 모두, 1분 + 25단어)이 끊김 없이 이어진 날 수 (마지막 인증일 기준)
-- 방패·쉬어가기 티켓은 아직 앱(기기)에만 있어 서버 연속일에는 안 들어간다
create or replace function public.tg_recalc_streak(u uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
declare n int; last date;
begin
  if not exists (select 1 from auth.users where id = u) then return; end if; -- 계정 삭제 중(cascade)
  with d as (select distinct day from daily_talks where user_id = u and certified),
       g as (select day, day - (row_number() over (order by day))::int as grp from d)
  select count(*), max(day) into n, last from g where grp = (select grp from g order by day desc limit 1);
  insert into profiles (user_id, streak_days, last_topic_date) values (u, coalesce(n, 0), last)
  on conflict (user_id) do update set streak_days = excluded.streak_days, last_topic_date = excluded.last_topic_date;
end $$;
create or replace function public.tg_talk_streak() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform tg_recalc_streak(coalesce(new.user_id, old.user_id));
  return null;
end $$;
drop trigger if exists talk_streak on public.daily_talks;
create trigger talk_streak after insert or update or delete on public.daily_talks for each row execute function public.tg_talk_streak();

-- 오늘·어제 인증이 없으면 0 (끊긴 연속은 마지막 값이 남아 있어도 0으로 본다)
create or replace function public.tg_streak_now(u uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce((select case when last_topic_date >= tg_today() - 1 then streak_days else 0 end from profiles where user_id = u), 0)
$$;

-- 지금까지 기록으로 한 번 채운다
update public.profiles p set carrots = coalesce((select sum(amount) from public.carrot_ledger l where l.user_id = p.user_id), 0);
do $$ declare r record; begin
  for r in select distinct user_id from public.daily_talks loop perform public.tg_recalc_streak(r.user_id); end loop;
end $$;

-- ───────────── 2) 시리얼로그 당근: 하루 첫 장만 ─────────────
-- 그날 남은 장이 하나라도 있으면 +1 유지, 다 지우면 빠진다. 예전 장별 보상(sr:<id>) 줄은 그대로 둔다(지난 날 잔액 보존)
create or replace function public.tg_sr_carrot() returns trigger
language plpgsql security definer set search_path = public, storage as $$
begin
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtext('tg_sr:' || new.user_id || ':' || new.day));
    if not exists (select 1 from carrot_ledger where user_id = new.user_id and day = new.day and kind = 'seereal') then
      insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
      values (new.user_id, new.day, 'seereal', 1, 'srday:' || new.day, 'SeeReal 오늘 첫 장')
      on conflict (user_id, ref_key) do nothing;
    end if;
    if new.voice = 'mine' and new.audio_path is not null
       and exists (select 1 from storage.objects o where o.bucket_id = 'seereal' and o.name = new.audio_path) then
      insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
      values (new.user_id, new.day, 'bonus', 1, 'srvoice:' || new.day, 'SeeReal 내 목소리 보너스')
      on conflict (user_id, ref_key) do nothing;
    end if;
  elsif tg_op = 'DELETE' then
    delete from carrot_ledger where user_id = old.user_id and ref_key = 'sr:' || old.id;
    if not exists (select 1 from seereal_logs l where l.user_id = old.user_id and l.day = old.day and l.id <> old.id) then
      delete from carrot_ledger where user_id = old.user_id and ref_key = 'srday:' || old.day;
    end if;
    if old.voice = 'mine' and not exists (select 1 from seereal_logs l where l.user_id = old.user_id and l.day = old.day
                                            and l.voice = 'mine' and l.id <> old.id) then
      delete from carrot_ledger where user_id = old.user_id and ref_key = 'srvoice:' || old.day;
    end if;
  end if;
  return null;
end $$;

-- ───────────── 3) 상품 · 보유 ─────────────
create table if not exists public.shop_items (
  item_id text primary key check (item_id ~ '^[a-z0-9][a-z0-9:_-]{0,59}$'),
  kind text not null check (kind in ('set', 'bg', 'single')),
  series text not null default 'etc' check (series in ('studio', 'travel', 'job', 'etc')),
  name text not null check (char_length(name) between 1 and 40),
  price int not null check (price between 0 and 100000),
  always boolean not null default false,       -- 처음부터 모두 가진 것(기본 스튜디오). 진열에 안 나온다
  active boolean not null default true,        -- false면 진열·구매 안 됨 (이미 산 사람은 계속 입는다)
  sort int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.shop_items enable row level security;
drop policy if exists "shop items read" on public.shop_items;
create policy "shop items read" on public.shop_items for select to authenticated using (true);
revoke insert, update, delete on public.shop_items from authenticated, anon;
grant select on public.shop_items to authenticated;

insert into public.shop_items (item_id, kind, series, name, price, always, sort)
values ('default-studio', 'set', 'studio', '기본 스튜디오', 0, true, 0)
on conflict (item_id) do nothing;

create table if not exists public.user_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.shop_items(item_id),
  kind text not null check (kind in ('set', 'bg', 'single')),
  source text not null default 'buy' check (source in ('buy', 'grant')),
  price_paid int not null default 0,
  acquired_day date not null default public.tg_today(),
  acquired_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table public.user_items enable row level security;
drop policy if exists "user items own" on public.user_items;
create policy "user items own" on public.user_items for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.user_items from authenticated, anon;
grant select on public.user_items to authenticated;

-- ───────────── 4) 일일 진열 · 구매 · 장착 ─────────────
-- 진열: 날짜(KST)·사용자마다 고정된 순서로 섞어 무료 6칸 · PRO 12칸. PRO는 첫 칸 30% 할인.
-- 어제까지 산 것은 빠지고, 오늘 산 것은 그 자리에 'sold'로 남는다(사도 진열이 바뀌지 않게)
create or replace function public.tg_shop_slots(u uuid, d date)
returns table (slot int, item_id text, kind text, series text, name text, base_price int, price int, discount int, sold boolean)
language sql stable security definer set search_path = public as $$
  with cfg as (select case when tg_is_pro(u) then 12 else 6 end as n, tg_is_pro(u) as pro, 30 as pct),
  cand as (
    select i.* from shop_items i
     where i.active and not i.always and i.price > 0
       and not exists (select 1 from user_items x where x.user_id = u and x.item_id = i.item_id and x.acquired_day < d)),
  ranked as (select c.*, row_number() over (order by md5(u::text || ':' || d::text || ':' || c.item_id)) rn from cand c)
  select r.rn::int, r.item_id, r.kind, r.series, r.name, r.price,
         case when cfg.pro and r.rn = 1 then ceil(r.price * (100 - cfg.pct) / 100.0)::int else r.price end,
         case when cfg.pro and r.rn = 1 then cfg.pct else 0 end,
         exists (select 1 from user_items x where x.user_id = u and x.item_id = r.item_id)
    from ranked r, cfg where r.rn <= cfg.n order by r.rn
$$;

create or replace function public.shop_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); d date := tg_today();
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  return jsonb_build_object(
    'day', d,
    'resetsAt', ((d + 1)::timestamp at time zone 'Asia/Seoul'),
    'pro', tg_is_pro(u),
    'carrots', coalesce((select sum(amount) from carrot_ledger where user_id = u), 0),
    'equipped', coalesce((select equipped_set from profiles where user_id = u), 'default-studio'),
    'slots', coalesce((select jsonb_agg(jsonb_build_object('slot', s.slot, 'itemId', s.item_id, 'kind', s.kind, 'series', s.series,
        'name', s.name, 'basePrice', s.base_price, 'price', s.price, 'discount', s.discount, 'sold', s.sold) order by s.slot)
      from tg_shop_slots(u, d) s), '[]'::jsonb),
    'owned', (select jsonb_agg(o order by o->>'acquiredAt') from (
        select jsonb_build_object('itemId', i.item_id, 'kind', i.kind, 'series', i.series, 'name', i.name, 'acquiredAt', null) o
          from shop_items i where i.always
        union all
        select jsonb_build_object('itemId', x.item_id, 'kind', x.kind, 'series', i.series, 'name', i.name, 'acquiredAt', x.acquired_at)
          from user_items x join shop_items i using (item_id) where x.user_id = u) t));
end $$;

-- 구매: 오늘 진열에 있는 것만 · 잔액 확인 · 당근 차감 + 보유 등록을 한 트랜잭션으로
create or replace function public.shop_buy(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); d date := tg_today(); s record; bal int;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  perform tg_ensure_profile(u);
  perform pg_advisory_xact_lock(hashtext('tg_shop:' || u));
  if exists (select 1 from user_items where user_id = u and item_id = p_item)
     or exists (select 1 from shop_items where item_id = p_item and always) then
    raise exception 'owned' using errcode = 'P0001';
  end if;
  select * into s from tg_shop_slots(u, d) t where t.item_id = p_item;
  if not found then raise exception 'not_in_shop' using errcode = 'P0001'; end if;
  select coalesce(sum(amount), 0) into bal from carrot_ledger where user_id = u;
  if bal < s.price then raise exception 'not_enough' using errcode = 'P0001'; end if;
  insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
  values (u, d, 'spend', -s.price, 'buy:' || p_item, left('샵: ' || s.name, 60));
  insert into user_items (user_id, item_id, kind, source, price_paid) values (u, p_item, s.kind, 'buy', s.price);
  return jsonb_build_object('ok', true, 'itemId', p_item, 'price', s.price, 'carrots', bal - s.price);
end $$;

-- 장착: 가진 것(기본 스튜디오 포함)만
create or replace function public.shop_equip(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if not exists (select 1 from user_items where user_id = u and item_id = p_item)
     and not exists (select 1 from shop_items where item_id = p_item and always) then
    raise exception 'not_owned' using errcode = 'P0001';
  end if;
  perform tg_ensure_profile(u);
  update profiles set equipped_set = p_item where user_id = u;
  return jsonb_build_object('ok', true, 'equipped', p_item);
end $$;

-- 운영자 선물·보상 지급 (service_role): select grant_item('<user id>', 'job-chef');
create or replace function public.grant_item(p_user uuid, p_item text) returns void
language sql security definer set search_path = public as $$
  insert into user_items (user_id, item_id, kind, source)
  select p_user, item_id, kind, 'grant' from shop_items where item_id = p_item
  on conflict (user_id, item_id) do nothing
$$;

-- ───────────── 5) 주간 통계 (월~일, KST) ─────────────
create or replace function public.my_week_stats(p_week date default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); w date := tg_week_of(coalesce(p_week, tg_today()));
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  return (
    with days as (select (w + g)::date d from generate_series(0, 6) g)
    select jsonb_build_object(
      'weekStart', w,
      'streakDays', tg_streak_now(u),
      'lastTopicDate', (select last_topic_date from profiles where user_id = u),
      'weekDays', (select jsonb_agg(exists (select 1 from daily_talks t where t.user_id = u and t.day = days.d and t.certified) order by d) from days),
      'wordsThisWeek', coalesce((select sum(words) from daily_talks where user_id = u and day between w and w + 6), 0)
                     + coalesce((select sum(words) from seereal_logs where user_id = u and day between w and w + 6), 0),
      'longestSec', coalesce((select round(max(secs))::int from daily_talks where user_id = u and day between w and w + 6), 0),
      'newExpressions', coalesce((select count(*) from user_state s, jsonb_each(case when jsonb_typeof(s.state->'words') = 'object' then s.state->'words' else '{}'::jsonb end) e
          where s.user_id = u and jsonb_typeof(e.value->'ts') = 'number'
            and (to_timestamp((e.value->>'ts')::numeric / 1000) at time zone 'Asia/Seoul')::date between w and w + 6), 0),
      'topicCounts', (select jsonb_agg((select count(*) from daily_talks t where t.user_id = u and t.day = days.d and t.topic = 'topic') order by d) from days),
      'freeCounts', (select jsonb_agg((select count(*) from daily_talks t where t.user_id = u and t.day = days.d and t.topic = 'free') order by d) from days),
      'seerealCounts', (select jsonb_agg((select count(*) from seereal_logs l where l.user_id = u and l.day = days.d) order by d) from days)));
end $$;

-- ───────────── 권한 ─────────────
revoke all on function public.tg_carrot_cache(), public.tg_recalc_streak(uuid), public.tg_talk_streak(), public.tg_streak_now(uuid),
  public.tg_shop_slots(uuid, date), public.grant_item(uuid, text) from public, anon, authenticated;
grant execute on function public.grant_item(uuid, text), public.tg_streak_now(uuid) to service_role;
revoke all on function public.shop_list(), public.shop_buy(text), public.shop_equip(text), public.my_week_stats(date) from public, anon;
grant execute on function public.shop_list(), public.shop_buy(text), public.shop_equip(text), public.my_week_stats(date) to authenticated;


-- ===== 20261230000000_expressions.sql =====
-- 표현 당근밭 + 옷장 상품 확정 (2026-12-25)
--  1) 상품: 기본 스튜디오 0 · 여행지 10종 각 10 · 직업 15종 각 15 (id는 임시 travel-01.. · job-01.. — 이름을 바꿔도 산 기록이 따라간다)
--  2) expressions: 활성(심은) 표현 최대 12칸, 수확한 표현은 평생 보관(마스터 도감)
--     saved → practiced(연습) → used(실제 말하기에서 씀, 서버가 자동 판정) → harvested(수확, 당근 +1)
--  3) 자동 사용 감지: 말하기·시리얼로그 받아쓰기가 저장될 때, coach feedback 때
--  4) 수확 당근: 한 표현에 한 번, 하루 3개까지 (앱 당근밭 규칙) — 넘으면 수확은 되고 당근만 0
--  5) my_export에 보유 아이템·표현 추가, 주간 통계 newExpressions = 이번 주에 심은 표현 수

-- ───────────── 1) 상품 ─────────────
alter table public.user_items drop constraint if exists user_items_item_id_fkey;
alter table public.user_items add constraint user_items_item_id_fkey
  foreign key (item_id) references public.shop_items(item_id) on update cascade;
insert into public.shop_items (item_id, kind, series, name, price, sort)
select 'travel-' || lpad(g::text, 2, '0'), 'set', 'travel', '여행지 ' || g, 10, g from generate_series(1, 10) g
union all
select 'job-' || lpad(g::text, 2, '0'), 'set', 'job', '직업 ' || g, 15, 100 + g from generate_series(1, 15) g
on conflict (item_id) do update set price = excluded.price, series = excluded.series, active = true;

-- ───────────── 당근 장부 종류에 수확 추가 ─────────────
alter table public.carrot_ledger drop constraint if exists carrot_ledger_kind_check;
alter table public.carrot_ledger add constraint carrot_ledger_kind_check
  check (kind in ('daily','seereal','bonus','quest','streak','spend','admin','harvest'));

-- ───────────── 2) 표현 ─────────────
-- 비교용 정규화: 소문자 · 영어 글자·숫자·아포스트로피만 · 띄어쓰기 하나로
create or replace function public.tg_expr_norm(t text) returns text
language sql immutable as $$
  select btrim(regexp_replace(regexp_replace(lower(coalesce(t, '')), '[’‘]', '''', 'g'), '[^a-z0-9'']+', ' ', 'g'))
$$;

create table if not exists public.expressions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 120),
  ko text check (ko is null or char_length(ko) <= 120),
  source text not null default 'topic' check (source in ('topic', 'free', 'seereal')),
  status text not null default 'saved' check (status in ('saved', 'practiced', 'used', 'harvested')),
  slot smallint check (slot between 0 and 11),
  used_ref text check (used_ref is null or char_length(used_ref) <= 100), -- 어디서 썼는지: coach · talk:<client_id> · sr:<client_id>
  created_at timestamptz not null default now(),
  practiced_at timestamptz,
  used_at timestamptz,
  harvested_at timestamptz,
  check ((status = 'harvested') = (slot is null))
);
create unique index if not exists expressions_slot on public.expressions (user_id, slot) where slot is not null;
create unique index if not exists expressions_active_text on public.expressions (user_id, public.tg_expr_norm(text)) where status <> 'harvested';
create index if not exists expressions_user_created on public.expressions (user_id, created_at);
alter table public.expressions enable row level security;
drop policy if exists "expressions own" on public.expressions;
create policy "expressions own" on public.expressions for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.expressions from authenticated, anon;
grant select on public.expressions to authenticated;

create or replace function public.tg_expr_json(e public.expressions) returns jsonb
language sql immutable as $$
  select jsonb_build_object('id', e.id, 'text', e.text, 'ko', e.ko, 'source', e.source, 'status', e.status, 'slot', e.slot,
    'createdAt', e.created_at, 'practicedAt', e.practiced_at, 'usedAt', e.used_at, 'harvestedAt', e.harvested_at)
$$;

-- 수확 당근 하루 상한 (앱 당근밭: 하루 3개)
create or replace function public.tg_harvest_cap() returns int language sql immutable as $$ select 3 $$;

create or replace function public.expr_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  return jsonb_build_object(
    'max', 12,
    'active', coalesce((select jsonb_agg(tg_expr_json(e) order by e.slot) from expressions e where e.user_id = u and e.status <> 'harvested'), '[]'::jsonb),
    'mastered', coalesce((select jsonb_agg(tg_expr_json(e) order by e.harvested_at desc) from expressions e where e.user_id = u and e.status = 'harvested'), '[]'::jsonb),
    'harvestCarrotsToday', (select count(*) from carrot_ledger where user_id = u and kind = 'harvest' and day = tg_today()),
    'harvestCarrotCap', tg_harvest_cap());
end $$;

create or replace function public.expr_add(p_text text, p_ko text default null, p_source text default 'topic') returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); t text := btrim(coalesce(p_text, '')); s int; e expressions;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if tg_expr_norm(t) = '' or char_length(t) > 120 or char_length(coalesce(p_ko, '')) > 120
     or coalesce(p_source, 'topic') not in ('topic', 'free', 'seereal') then
    raise exception 'bad_input' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  if exists (select 1 from expressions where user_id = u and status <> 'harvested' and tg_expr_norm(text) = tg_expr_norm(t)) then
    raise exception 'duplicate' using errcode = 'P0001';
  end if;
  select min(g) into s from generate_series(0, 11) g
   where not exists (select 1 from expressions x where x.user_id = u and x.slot = g);
  if s is null then raise exception 'garden_full' using errcode = 'P0001'; end if;
  insert into expressions (user_id, text, ko, source, slot) values (u, t, nullif(btrim(p_ko), ''), coalesce(p_source, 'topic'), s)
  returning * into e;
  return tg_expr_json(e);
end $$;

-- 심어 둔 것(saved·practiced)만 뽑는다. 쓴 표현(used)은 수확하면 된다
create or replace function public.expr_remove(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  select * into e from expressions where id = p_id and user_id = u for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if e.status not in ('saved', 'practiced') then raise exception 'bad_status' using errcode = 'P0001'; end if;
  delete from expressions where id = p_id;
  return jsonb_build_object('ok', true, 'slot', e.slot);
end $$;

create or replace function public.expr_practice(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  update expressions set status = 'practiced', practiced_at = now()
   where id = p_id and user_id = u and status = 'saved' returning * into e;
  if not found then
    select * into e from expressions where id = p_id and user_id = u;
    if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  end if;
  return tg_expr_json(e); -- 이미 연습·사용·수확한 것은 그대로 돌려준다
end $$;

-- 수확: used일 때만. 같은 트랜잭션에서 harvested + 칸 비움 + 당근 (두 번 눌러도 한 번)
create or replace function public.expr_harvest(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions; c int := 0; today int;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  select * into e from expressions where id = p_id and user_id = u for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if e.status = 'harvested' then raise exception 'already_harvested' using errcode = 'P0001'; end if;
  if e.status <> 'used' then raise exception 'not_used' using errcode = 'P0001'; end if;
  update expressions set status = 'harvested', slot = null, harvested_at = now() where id = p_id returning * into e;
  select count(*) into today from carrot_ledger where user_id = u and kind = 'harvest' and day = tg_today();
  if today < tg_harvest_cap() then
    insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
    values (u, tg_today(), 'harvest', 1, 'harvest:' || p_id, left('수확: ' || e.text, 60))
    on conflict (user_id, ref_key) do nothing;
    c := 1;
  end if;
  return jsonb_build_object('ok', true, 'carrot', c, 'carrots', (select coalesce(sum(amount), 0) from carrot_ledger where user_id = u),
    'expression', tg_expr_json(e));
end $$;

-- ───────────── 3) 자동 사용 감지 ─────────────
-- 받아쓰기 안에 심어 둔 표현(saved·practiced)이 그대로 들어 있으면 used로. 단어 경계 기준, 대소문자·문장부호 무시
-- (활용형은 못 잡는다: "take a break" ↔ "took a break"는 다른 표현으로 본다)
create or replace function public.tg_expr_detect(u uuid, t text, ref text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare hay text := ' ' || tg_expr_norm(t) || ' '; out jsonb;
begin
  if u is null or hay = '  ' then return '[]'::jsonb; end if;
  with hit as (
    update expressions e set status = 'used', used_at = now(), used_ref = left(ref, 100)
     where e.user_id = u and e.status in ('saved', 'practiced') and tg_expr_norm(e.text) <> ''
       and position(' ' || tg_expr_norm(e.text) || ' ' in hay) > 0
    returning e.id, e.text)
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'text', text)), '[]'::jsonb) into out from hit;
  return out;
end $$;

create or replace function public.tg_talk_expr() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.transcript is not null and (tg_op = 'INSERT' or new.transcript is distinct from old.transcript) then
    perform tg_expr_detect(new.user_id, new.transcript, case when tg_table_name = 'seereal_logs' then 'sr:' else 'talk:' end || new.client_id);
  end if;
  return null;
end $$;
drop trigger if exists talk_expr on public.daily_talks;
create trigger talk_expr after insert or update of transcript on public.daily_talks for each row execute function public.tg_talk_expr();
drop trigger if exists sr_expr on public.seereal_logs;
create trigger sr_expr after insert or update of transcript on public.seereal_logs for each row execute function public.tg_talk_expr();

-- coach feedback(Edge Function, service_role)이 부른다
create or replace function public.expr_mark_used(p_user uuid, p_text text) returns jsonb
language sql security definer set search_path = public as $$
  select tg_expr_detect(p_user, left(p_text, 6000), 'coach')
$$;

-- ───────────── 5) 내보내기 · 주간 통계 ─────────────
do $$ begin
  if not exists (select 1 from pg_proc where proname = 'tg_export_base' and pronamespace = 'public'::regnamespace) then
    alter function public.my_export() rename to tg_export_base;
  end if;
end $$;
revoke all on function public.tg_export_base() from public, anon, authenticated;
create or replace function public.my_export() returns jsonb
language sql stable security definer set search_path = public as $$
  select tg_export_base() || jsonb_build_object(
    'items', (select coalesce(jsonb_agg(jsonb_build_object('itemId', i.item_id, 'kind', i.kind, 'source', i.source, 'pricePaid', i.price_paid, 'acquiredAt', i.acquired_at) order by i.acquired_at), '[]')
              from user_items i where i.user_id = auth.uid()),
    'expressions', (select coalesce(jsonb_agg(tg_expr_json(e) order by e.created_at), '[]') from expressions e where e.user_id = auth.uid()))
$$;

-- newExpressions: 이번 주에 당근밭에 심은 표현 수 (서버 표현이 하나도 없는 사람은 예전처럼 앱 단어장 기준)
create or replace function public.tg_week_new_expr(u uuid, w date) returns int
language sql stable security definer set search_path = public as $$
  select case when exists (select 1 from expressions where user_id = u)
    then (select count(*)::int from expressions where user_id = u and (created_at at time zone 'Asia/Seoul')::date between w and w + 6)
    else coalesce((select count(*)::int from user_state s, jsonb_each(case when jsonb_typeof(s.state->'words') = 'object' then s.state->'words' else '{}'::jsonb end) e
          where s.user_id = u and jsonb_typeof(e.value->'ts') = 'number'
            and (to_timestamp((e.value->>'ts')::numeric / 1000) at time zone 'Asia/Seoul')::date between w and w + 6), 0) end
$$;
create or replace function public.my_week_stats(p_week date default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); w date := tg_week_of(coalesce(p_week, tg_today()));
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  return (
    with days as (select (w + g)::date d from generate_series(0, 6) g)
    select jsonb_build_object(
      'weekStart', w,
      'streakDays', tg_streak_now(u),
      'lastTopicDate', (select last_topic_date from profiles where user_id = u),
      'weekDays', (select jsonb_agg(exists (select 1 from daily_talks t where t.user_id = u and t.day = days.d and t.certified) order by d) from days),
      'wordsThisWeek', coalesce((select sum(words) from daily_talks where user_id = u and day between w and w + 6), 0)
                     + coalesce((select sum(words) from seereal_logs where user_id = u and day between w and w + 6), 0),
      'longestSec', coalesce((select round(max(secs))::int from daily_talks where user_id = u and day between w and w + 6), 0),
      'newExpressions', tg_week_new_expr(u, w),
      'harvestedThisWeek', (select count(*) from expressions where user_id = u and status = 'harvested'
                              and (harvested_at at time zone 'Asia/Seoul')::date between w and w + 6),
      'topicCounts', (select jsonb_agg((select count(*) from daily_talks t where t.user_id = u and t.day = days.d and t.topic = 'topic') order by d) from days),
      'freeCounts', (select jsonb_agg((select count(*) from daily_talks t where t.user_id = u and t.day = days.d and t.topic = 'free') order by d) from days),
      'seerealCounts', (select jsonb_agg((select count(*) from seereal_logs l where l.user_id = u and l.day = days.d) order by d) from days)));
end $$;

-- ───────────── 권한 ─────────────
revoke all on function public.tg_expr_detect(uuid, text, text), public.tg_talk_expr(), public.expr_mark_used(uuid, text),
  public.tg_week_new_expr(uuid, date) from public, anon, authenticated;
grant execute on function public.expr_mark_used(uuid, text) to service_role;
revoke all on function public.expr_list(), public.expr_add(text, text, text), public.expr_remove(uuid), public.expr_practice(uuid),
  public.expr_harvest(uuid), public.my_export() from public, anon;
grant execute on function public.expr_list(), public.expr_add(text, text, text), public.expr_remove(uuid), public.expr_practice(uuid),
  public.expr_harvest(uuid), public.my_export() to authenticated;


-- ===== 20261231000000_expr_import.sql =====
-- 당근밭: 기존 앱 단어장(st.words) → 표현 당근밭 한 번 이관 (2026-12-25, Q13)
-- 앱이 최근 순으로 보낸 목록에서 빈 칸만큼(최대 12) saved로 심는다. 계정당 한 번만 (다시 불러도 수확·뽑은 표현이 되살아나지 않게).
-- 못 들어간 것은 left로 돌려준다(앱 단어장에는 그대로 남는다).
alter table public.profiles add column if not exists expr_imported_at timestamptz;

create or replace function public.expr_import(p_items jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); it jsonb; t text; k text; s int;
  done jsonb := '[]'::jsonb; left_ jsonb := '[]'::jsonb; skipped int := 0; e expressions;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' then raise exception 'bad_input' using errcode = 'P0001'; end if;
  perform tg_ensure_profile(u);
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  if (select expr_imported_at from profiles where user_id = u) is not null then
    return jsonb_build_object('already', true, 'imported', '[]'::jsonb, 'left', '[]'::jsonb, 'skipped', 0);
  end if;
  for it in select value from jsonb_array_elements(p_items) with ordinality x(value, n) where n <= 200 order by n loop
    t := btrim(coalesce(it->>'text', ''));
    k := nullif(btrim(left(coalesce(it->>'ko', ''), 120)), '');
    if tg_expr_norm(t) = '' or char_length(t) > 120
       or exists (select 1 from expressions where user_id = u and status <> 'harvested' and tg_expr_norm(text) = tg_expr_norm(t)) then
      skipped := skipped + 1; continue;
    end if;
    select min(g) into s from generate_series(0, 11) g where not exists (select 1 from expressions x where x.user_id = u and x.slot = g);
    if s is null then left_ := left_ || jsonb_build_object('text', t, 'ko', k); continue; end if;
    insert into expressions (user_id, text, ko, source, slot) values (u, t, k, 'topic', s) returning * into e;
    done := done || tg_expr_json(e);
  end loop;
  update profiles set expr_imported_at = now() where user_id = u;
  return jsonb_build_object('already', false, 'imported', done, 'left', left_, 'skipped', skipped);
end $$;

revoke all on function public.expr_import(jsonb) from public, anon;
grant execute on function public.expr_import(jsonb) to authenticated;


-- ===== 20261231100000_expr_pouch.sql =====
-- 당근밭 씨앗 주머니 (2026-12-25)
--  · 12칸이 꽉 차도 저장 흐름이 끊기지 않게: 주머니(status='queued', slot=null)에 담는다. 무료 5개 · PRO 15개
--  · 주머니까지 차면 pouch_full
--  · 수확·뽑기로 칸이 비면 주머니에서 가장 오래된 씨앗 1개를 자동으로 심는다(saved) → 응답의 promotedExpression
--  · 주머니 씨앗은 아직 심은 게 아니라 말하기 자동 used 판정 대상이 아니다(심긴 뒤부터)
--  · 기존 단어장 이관(expr_import)도 칸이 모자라면 주머니에 담고, 주머니까지 차면 left로 돌려준다

alter table public.expressions drop constraint if exists expressions_status_check;
alter table public.expressions add constraint expressions_status_check
  check (status in ('queued', 'saved', 'practiced', 'used', 'harvested'));
alter table public.expressions drop constraint if exists expressions_check;
alter table public.expressions add constraint expressions_check
  check ((status in ('harvested', 'queued')) = (slot is null));
-- 한 트랜잭션에서 여러 개를 넣어도(이관) 심은 순서가 남도록 실제 시각으로 찍는다
alter table public.expressions alter column created_at set default clock_timestamp();
create index if not exists expressions_queued on public.expressions (user_id, created_at) where status = 'queued';

create or replace function public.tg_pouch_cap(u uuid) returns int
language sql stable security definer set search_path = public as $$
  select case when tg_is_pro(u) then 15 else 5 end
$$;
create or replace function public.tg_pouch_used(u uuid) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from expressions where user_id = u and status = 'queued'
$$;
create or replace function public.tg_free_slot(u uuid) returns int
language sql stable security definer set search_path = public as $$
  select min(g) from generate_series(0, 11) g where not exists (select 1 from expressions x where x.user_id = u and x.slot = g)
$$;

-- 빈 칸이 있으면 주머니의 가장 오래된 씨앗 1개를 심는다. 심은 표현(json) 또는 null
create or replace function public.tg_expr_promote(u uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s int := tg_free_slot(u); e expressions;
begin
  if s is null then return null; end if;
  update expressions set status = 'saved', slot = s
   where id = (select id from expressions where user_id = u and status = 'queued' order by created_at, id limit 1)
  returning * into e;
  if not found then return null; end if;
  return tg_expr_json(e);
end $$;

create or replace function public.expr_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  return jsonb_build_object(
    'max', 12,
    'active', coalesce((select jsonb_agg(tg_expr_json(e) order by e.slot) from expressions e where e.user_id = u and e.slot is not null), '[]'::jsonb),
    'queued', coalesce((select jsonb_agg(tg_expr_json(e) order by e.created_at, e.id) from expressions e where e.user_id = u and e.status = 'queued'), '[]'::jsonb),
    'pouchUsed', tg_pouch_used(u),
    'pouchCap', tg_pouch_cap(u),
    'mastered', coalesce((select jsonb_agg(tg_expr_json(e) order by e.harvested_at desc) from expressions e where e.user_id = u and e.status = 'harvested'), '[]'::jsonb),
    'harvestCarrotsToday', (select count(*) from carrot_ledger where user_id = u and kind = 'harvest' and day = tg_today()),
    'harvestCarrotCap', tg_harvest_cap());
end $$;

-- 심기: 빈 칸 → saved, 칸이 없으면 주머니(queued), 주머니도 차면 pouch_full
create or replace function public.expr_add(p_text text, p_ko text default null, p_source text default 'topic') returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); t text := btrim(coalesce(p_text, '')); s int; e expressions; used int; cap int;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if tg_expr_norm(t) = '' or char_length(t) > 120 or char_length(coalesce(p_ko, '')) > 120
     or coalesce(p_source, 'topic') not in ('topic', 'free', 'seereal') then
    raise exception 'bad_input' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  if exists (select 1 from expressions where user_id = u and status <> 'harvested' and tg_expr_norm(text) = tg_expr_norm(t)) then
    raise exception 'duplicate' using errcode = 'P0001';
  end if;
  s := tg_free_slot(u);
  used := tg_pouch_used(u); cap := tg_pouch_cap(u);
  if s is null then
    if used >= cap then raise exception 'pouch_full' using errcode = 'P0001'; end if;
    insert into expressions (user_id, text, ko, source, status, slot)
    values (u, t, nullif(btrim(p_ko), ''), coalesce(p_source, 'topic'), 'queued', null) returning * into e;
    used := used + 1;
  else
    insert into expressions (user_id, text, ko, source, slot)
    values (u, t, nullif(btrim(p_ko), ''), coalesce(p_source, 'topic'), s) returning * into e;
  end if;
  return tg_expr_json(e) || jsonb_build_object('queued', e.status = 'queued', 'pouchUsed', used, 'pouchCap', cap);
end $$;

-- 뽑기: 밭의 saved·practiced, 또는 주머니 씨앗. 밭에서 뽑으면 주머니 씨앗 하나가 그 칸으로
create or replace function public.expr_remove(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions; p jsonb;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  select * into e from expressions where id = p_id and user_id = u for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if e.status not in ('queued', 'saved', 'practiced') then raise exception 'bad_status' using errcode = 'P0001'; end if;
  delete from expressions where id = p_id;
  if e.slot is not null then p := tg_expr_promote(u); end if;
  return jsonb_build_object('ok', true, 'slot', e.slot, 'promotedExpression', p);
end $$;

-- 수확: used일 때만. harvested + 칸 비움 + 당근(하루 3개) + 주머니 씨앗 자동 파종 을 한 트랜잭션에
create or replace function public.expr_harvest(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions; c int := 0; today int; p jsonb;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  select * into e from expressions where id = p_id and user_id = u for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if e.status = 'harvested' then raise exception 'already_harvested' using errcode = 'P0001'; end if;
  if e.status <> 'used' then raise exception 'not_used' using errcode = 'P0001'; end if;
  update expressions set status = 'harvested', slot = null, harvested_at = now() where id = p_id returning * into e;
  select count(*) into today from carrot_ledger where user_id = u and kind = 'harvest' and day = tg_today();
  if today < tg_harvest_cap() then
    insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
    values (u, tg_today(), 'harvest', 1, 'harvest:' || p_id, left('수확: ' || e.text, 60))
    on conflict (user_id, ref_key) do nothing;
    c := 1;
  end if;
  p := tg_expr_promote(u);
  return jsonb_build_object('ok', true, 'carrot', c, 'carrots', (select coalesce(sum(amount), 0) from carrot_ledger where user_id = u),
    'expression', tg_expr_json(e), 'promotedExpression', p);
end $$;

-- 기존 단어장 이관: 빈 칸 → saved, 남으면 주머니, 그래도 남으면 left (계정당 한 번)
create or replace function public.expr_import(p_items jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); it jsonb; t text; k text; s int; cap int; used int;
  done jsonb := '[]'::jsonb; queued jsonb := '[]'::jsonb; left_ jsonb := '[]'::jsonb; skipped int := 0; e expressions;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' then raise exception 'bad_input' using errcode = 'P0001'; end if;
  perform tg_ensure_profile(u);
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  if (select expr_imported_at from profiles where user_id = u) is not null then
    return jsonb_build_object('already', true, 'imported', '[]'::jsonb, 'queued', '[]'::jsonb, 'left', '[]'::jsonb, 'skipped', 0);
  end if;
  cap := tg_pouch_cap(u); used := tg_pouch_used(u);
  for it in select value from jsonb_array_elements(p_items) with ordinality x(value, n) where n <= 200 order by n loop
    t := btrim(coalesce(it->>'text', ''));
    k := nullif(btrim(left(coalesce(it->>'ko', ''), 120)), '');
    if tg_expr_norm(t) = '' or char_length(t) > 120
       or exists (select 1 from expressions where user_id = u and status <> 'harvested' and tg_expr_norm(text) = tg_expr_norm(t)) then
      skipped := skipped + 1; continue;
    end if;
    s := tg_free_slot(u);
    if s is not null then
      insert into expressions (user_id, text, ko, source, slot) values (u, t, k, 'topic', s) returning * into e;
      done := done || tg_expr_json(e);
    elsif used < cap then
      insert into expressions (user_id, text, ko, source, status, slot) values (u, t, k, 'topic', 'queued', null) returning * into e;
      queued := queued || tg_expr_json(e); used := used + 1;
    else
      left_ := left_ || jsonb_build_object('text', t, 'ko', k);
    end if;
  end loop;
  update profiles set expr_imported_at = now() where user_id = u;
  return jsonb_build_object('already', false, 'imported', done, 'queued', queued, 'left', left_, 'skipped', skipped);
end $$;

revoke all on function public.tg_pouch_cap(uuid), public.tg_pouch_used(uuid), public.tg_free_slot(uuid), public.tg_expr_promote(uuid)
  from public, anon, authenticated;


commit;

select '2번 완료' as 결과, count(*) as 표_개수 from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE';
