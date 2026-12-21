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
