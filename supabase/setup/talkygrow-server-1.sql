-- 토키그로우 서버 만들기 1/2. Supabase SQL Editor에 전부 붙여넣고 Run을 한 번 누른다.
-- 중간에 오류가 나면 이 파일은 아무것도 바꾸지 않는다.
begin;

-- ===== 20261217000000_ai_usage.sql =====
-- 수정 요청 06 2.2: AI 교정 사용 횟수 (하루 1회 무료 + 광고로 얻은 추가 횟수)
-- 받아쓰기 글자와 교정 결과는 서버에 저장하지 않는다. 여기에는 횟수만 있다.

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,              -- 한국 날짜 (Asia/Seoul)
  free_used int not null default 0,
  bonus int not null default 0,   -- 광고로 얻은 추가 횟수
  used_total int not null default 0,
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;

drop policy if exists "read own" on public.ai_usage;
create policy "read own" on public.ai_usage for select using (auth.uid() = user_id);
-- 쓰기는 Edge Function(service role)만 한다. 클라이언트 insert/update 정책은 만들지 않는다.

create index if not exists ai_usage_day on public.ai_usage (day);

-- AI를 부르기 전에 한 번 쓸 자리를 먼저 잡는다. 실패하면 ai_refund로 돌려준다.
-- 돌려주는 값: 'free' | 'bonus' (잡음), 'limit' (오늘 다 씀), 'busy' (서비스 하루 상한)
create or replace function public.ai_reserve(p_user uuid, p_day date, p_free int, p_cap int)
returns text
language plpgsql
set search_path = public
as $$
declare
  v_total int;
  v_free int;
  v_bonus int;
begin
  select coalesce(sum(used_total), 0) into v_total from ai_usage where day = p_day;
  if v_total >= p_cap then
    return 'busy';
  end if;

  insert into ai_usage (user_id, day) values (p_user, p_day) on conflict do nothing;
  -- 행을 잠가서 동시에 온 요청이 같은 횟수를 두 번 쓰지 못하게 한다
  select free_used, bonus into v_free, v_bonus from ai_usage
   where user_id = p_user and day = p_day for update;

  if v_free < p_free then
    update ai_usage set free_used = free_used + 1, used_total = used_total + 1
     where user_id = p_user and day = p_day;
    return 'free';
  elsif v_bonus > 0 then
    update ai_usage set bonus = bonus - 1, used_total = used_total + 1
     where user_id = p_user and day = p_day;
    return 'bonus';
  end if;
  return 'limit';
end;
$$;

-- AI 호출이 실패하면 잡은 자리를 돌려준다 (횟수 차감 없음)
create or replace function public.ai_refund(p_user uuid, p_day date, p_kind text)
returns void
language sql
set search_path = public
as $$
  update ai_usage
     set free_used = case when p_kind = 'free' then greatest(free_used - 1, 0) else free_used end,
         bonus = case when p_kind = 'bonus' then bonus + 1 else bonus end,
         used_total = greatest(used_total - 1, 0)
   where user_id = p_user and day = p_day;
$$;

-- 이 두 함수는 서버(service role)만 부른다
revoke all on function public.ai_reserve(uuid, date, int, int) from public, anon, authenticated;
revoke all on function public.ai_refund(uuid, date, text) from public, anon, authenticated;
grant execute on function public.ai_reserve(uuid, date, int, int) to service_role;
grant execute on function public.ai_refund(uuid, date, text) to service_role;


-- ===== 20261220000000_beta_core.sql =====
-- 5인 베타 서버 1차 (2026-12-20)
--  1) 프로필 · 데일리 1분 말하기 · 시리얼로그(24시간 만료) · 당근 장부(영구)
--  2) Storage 버킷과 정책 (녹음 talk-audio, 시리얼로그 seereal)
--  3) 주간 랜덤 챌린지: 일요일 20시(KST) 예약 마감 → 22시 2~5명 랜덤 매칭(혼자면 솔로) → 월요일 시작
--     하루 정산: 인증했으면 done, 안 했으면 그 주 쉬기 2번 안에서 자동 쉬기(auto), 다 썼으면 fail
-- 시간 기준은 모두 한국 시간(Asia/Seoul). 클라이언트는 쓰기 대부분을 RPC로 하고, 장부·매칭·정산은 서버만 쓴다.
-- 받아쓰기·교정 글자를 서버에 저장하게 되므로 privacy.html을 먼저 고친 뒤 앱에서 켠다(CLAUDE.md 규칙).

create extension if not exists pgcrypto;

-- ───────────────────────── 시간 도우미 ─────────────────────────
create or replace function public.tg_today() returns date
language sql stable set search_path = public as $$ select (now() at time zone 'Asia/Seoul')::date $$;

-- 그 날이 속한 주의 월요일
create or replace function public.tg_week_of(d date) returns date
language sql immutable as $$ select d - (extract(isodow from d)::int - 1) $$;

-- 월요일 W에 시작하는 주의 예약 마감(전날 일요일 20시 KST)과 매칭 시각(22시 KST)
create or replace function public.tg_reserve_deadline(w date) returns timestamptz
language sql immutable as $$ select ((w - 1)::timestamp + interval '20 hours') at time zone 'Asia/Seoul' $$;
create or replace function public.tg_match_at(w date) returns timestamptz
language sql immutable as $$ select ((w - 1)::timestamp + interval '22 hours') at time zone 'Asia/Seoul' $$;

-- ───────────────────────── 프로필 ─────────────────────────
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null default '나' check (char_length(nickname) between 1 and 20),
  motto text check (motto is null or char_length(motto) <= 48),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (true);
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── 당근 장부 (영구) ─────────────────────────
-- 원천(말하기·시리얼로그)이 만료·정리돼도 행은 남는다. ref_key로 같은 보상을 두 번 주지 않는다.
-- 사용자가 직접 지운 경우에만(앱의 delSeereal과 같은 규칙) 그 보상 행을 지운다.
create table if not exists public.carrot_ledger (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('daily','seereal','bonus','quest','streak','spend','admin')),
  amount int not null,
  ref_key text not null,
  label text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, ref_key)
);
alter table public.carrot_ledger enable row level security;
drop policy if exists "ledger read own" on public.carrot_ledger;
create policy "ledger read own" on public.carrot_ledger for select to authenticated using (user_id = auth.uid());
-- 쓰기 정책은 없다: 트리거(security definer)와 service role만 쓴다
create index if not exists carrot_ledger_user_day on public.carrot_ledger (user_id, day);

-- ───────────────────────── 데일리 1분 말하기 ─────────────────────────
create table if not exists public.daily_talks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id text not null,                     -- 앱 세션 id (같은 기록을 두 번 올려도 한 행)
  day date not null default public.tg_today(),
  qid int,
  question text check (question is null or char_length(question) <= 300),
  category text check (category is null or char_length(category) <= 40),
  mode int not null check (mode in (60, 90, 120, 180)),
  secs numeric(6,1) not null default 0 check (secs between 0 and 400),
  words int not null default 0 check (words between 0 and 2000),
  transcript text check (transcript is null or char_length(transcript) <= 6000),
  corrected jsonb,                             -- AI 교정 결과 {corrected, items, phrases, praise}
  audio_path text,                             -- talk-audio/<uid>/<client_id>.<ext>
  shared boolean not null default false,       -- 피드·같은 질문 답변에 보이기
  certified boolean generated always as (mode >= 60 and words >= 15) stored, -- 1분 이상 + 15단어
  created_at timestamptz not null default now(),
  unique (user_id, client_id)
);
alter table public.daily_talks enable row level security;
drop policy if exists "talks own" on public.daily_talks;
create policy "talks own" on public.daily_talks for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "talks shared read" on public.daily_talks;
create policy "talks shared read" on public.daily_talks for select to authenticated using (shared);
create index if not exists daily_talks_user_day on public.daily_talks (user_id, day);
create index if not exists daily_talks_shared_q on public.daily_talks (qid, day) where shared;

-- 날짜·시각은 서버가 정한다 (클라이언트가 지난 날짜로 인증을 만들지 못하게)
create or replace function public.tg_talk_stamp() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.day := tg_today(); new.created_at := now();
  else
    new.day := old.day; new.created_at := old.created_at; new.user_id := old.user_id; new.client_id := old.client_id;
  end if;
  return new;
end $$;
drop trigger if exists talk_stamp on public.daily_talks;
create trigger talk_stamp before insert or update on public.daily_talks for each row execute function public.tg_talk_stamp();

-- 그날 인증한 말하기 중 가장 긴 것 기준으로 하루 한 줄: 1분 +1, 2분 이상 +2
create or replace function public.tg_talk_carrot() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  u uuid := coalesce(new.user_id, old.user_id);
  d date := coalesce(new.day, old.day);
  best int;
begin
  select max(case when mode >= 90 then 2 else 1 end) into best
    from daily_talks where user_id = u and day = d and certified;
  if best is null then
    delete from carrot_ledger where user_id = u and ref_key = 'daily:' || d;
  else
    insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
    values (u, d, 'daily', best, 'daily:' || d, case when best = 2 then '2분 답변' else '1분 답변' end)
    on conflict (user_id, ref_key) do update set amount = excluded.amount, label = excluded.label;
  end if;
  return null;
end $$;
drop trigger if exists talk_carrot on public.daily_talks;
create trigger talk_carrot after insert or update or delete on public.daily_talks for each row execute function public.tg_talk_carrot();

-- ───────────────────────── 챌린지 표 (정책·RPC는 아래) ─────────────────────────
create table if not exists public.challenge_entries (
  week date not null check (extract(isodow from week) = 1),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null default 'random' check (mode in ('random','solo')),
  reserved_at timestamptz not null default now(),
  primary key (week, user_id)
);
create table if not exists public.challenge_groups (
  id bigserial primary key,
  week date not null,
  size int not null check (size between 1 and 5),
  solo boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.challenge_members (
  week date not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  group_id bigint not null references public.challenge_groups(id) on delete cascade,
  primary key (week, user_id)
);
create index if not exists challenge_members_group on public.challenge_members (group_id);
-- 하루 결과: done(인증) · rest(내가 쉬기) · auto(놓쳐서 자동 쉬기) · fail(쉬기 다 써서 실패)
create table if not exists public.challenge_days (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  week date not null,
  status text not null check (status in ('done','rest','auto','fail')),
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
create table if not exists public.nudges (
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  primary key (from_user, to_user, day),
  check (from_user <> to_user)
);
-- ───────────────────────── 시리얼로그 (24시간) ─────────────────────────
create table if not exists public.seereal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id text not null,
  day date not null default public.tg_today(),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours', -- 트리거가 created_at + 24시간으로 맞춘다
  photo_path text,                             -- seereal/<uid>/<client_id>.webp
  audio_path text,                             -- seereal/<uid>/<client_id>.<ext> (내 목소리일 때)
  transcript text check (transcript is null or char_length(transcript) <= 2000),
  corrected text check (corrected is null or char_length(corrected) <= 2000),
  phrases jsonb,
  words int not null default 0 check (words between 0 and 600),
  voice text not null default 'ai' check (voice in ('ai','mine')),
  src text not null default 'gallery' check (src in ('live','gallery')),
  category text check (category is null or char_length(category) <= 20),
  visibility text not null default 'public' check (visibility in ('public','group','private')),
  purged_at timestamptz,                       -- 만료 정리 시각 (사진·녹음·글은 지우고 행은 남긴다)
  unique (user_id, client_id)
);
alter table public.seereal_logs enable row level security;
create index if not exists seereal_alive on public.seereal_logs (expires_at) where purged_at is null;
create index if not exists seereal_user_day on public.seereal_logs (user_id, day);

-- 이번 주 같은 챌린지 그룹인지
create or replace function public.tg_same_group(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from challenge_members a join challenge_members b on a.group_id = b.group_id
     where a.user_id = auth.uid() and b.user_id = other and a.week = tg_week_of(tg_today()))
$$;

-- 남이 볼 수 있는 시리얼로그: 24시간 안 · 정리 전 · 공개 범위
create or replace function public.tg_sr_visible(l public.seereal_logs) returns boolean
language sql stable set search_path = public as $$
  select l.user_id = auth.uid()
      or (l.purged_at is null and l.expires_at > now()
          and (l.visibility = 'public' or (l.visibility = 'group' and tg_same_group(l.user_id))))
$$;

drop policy if exists "sr read" on public.seereal_logs;
-- 내 것: 만료 뒤에도 행(히스토리)은 보인다. 남의 것: 24시간 안에만
create policy "sr read" on public.seereal_logs for select to authenticated using (public.tg_sr_visible(seereal_logs));
drop policy if exists "sr insert own" on public.seereal_logs;
create policy "sr insert own" on public.seereal_logs for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "sr update own" on public.seereal_logs;
create policy "sr update own" on public.seereal_logs for update to authenticated using (user_id = auth.uid() and purged_at is null) with check (user_id = auth.uid());
drop policy if exists "sr delete own" on public.seereal_logs;
create policy "sr delete own" on public.seereal_logs for delete to authenticated using (user_id = auth.uid());

-- 날짜·시각은 서버가 정하고, 하루 5장까지
create or replace function public.tg_sr_stamp() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.day := tg_today(); new.created_at := now(); new.expires_at := now() + interval '24 hours'; new.purged_at := null;
    if (select count(*) from seereal_logs where user_id = new.user_id and day = new.day) >= 5 then
      raise exception 'sr_limit' using errcode = 'P0001', hint = '하루 5장까지';
    end if;
  else
    new.day := old.day; new.created_at := old.created_at; new.expires_at := old.expires_at; new.user_id := old.user_id; new.client_id := old.client_id;
  end if;
  return new;
end $$;
drop trigger if exists sr_stamp on public.seereal_logs;
create trigger sr_stamp before insert or update on public.seereal_logs for each row execute function public.tg_sr_stamp();

-- 한 장마다 🥕+1 (하루 5장이 상한이라 최대 5개), 내 목소리로 올린 첫 장은 그날 보너스 +1
create or replace function public.tg_sr_carrot() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
    values (new.user_id, new.day, 'seereal', 1, 'sr:' || new.id, 'SeeReal 30초')
    on conflict (user_id, ref_key) do nothing;
    if new.voice = 'mine' then
      insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
      values (new.user_id, new.day, 'bonus', 1, 'srvoice:' || new.day, 'SeeReal 내 목소리 보너스')
      on conflict (user_id, ref_key) do nothing;
    end if;
  elsif tg_op = 'DELETE' then
    -- 사용자가 직접 지운 것만 보상을 빼낸다. 만료 정리(purged_at)는 행을 지우지 않으니 장부가 그대로 남는다
    delete from carrot_ledger where user_id = old.user_id and ref_key = 'sr:' || old.id;
  end if;
  return null;
end $$;
drop trigger if exists sr_carrot on public.seereal_logs;
create trigger sr_carrot after insert or delete on public.seereal_logs for each row execute function public.tg_sr_carrot();

-- 만료 정리 (Edge Function cron이 Storage 파일을 지운 뒤 부른다)
create or replace function public.seereal_expired_batch(p_limit int default 200)
returns table (id uuid, photo_path text, audio_path text)
language sql stable security definer set search_path = public as $$
  select id, photo_path, audio_path from seereal_logs
   where purged_at is null and expires_at <= now()
   order by expires_at limit greatest(1, least(p_limit, 1000))
$$;
create or replace function public.seereal_mark_purged(p_ids uuid[]) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update seereal_logs set purged_at = now(), photo_path = null, audio_path = null,
         transcript = null, corrected = null, phrases = null
   where id = any(p_ids) and purged_at is null and expires_at <= now();
  get diagnostics n = row_count;
  return n;
end $$;

-- ───────────────────────── 내 당근 ─────────────────────────
create or replace function public.my_carrots() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'total', coalesce(sum(amount) filter (where amount > 0), 0),
    'spent', coalesce(-sum(amount) filter (where amount < 0), 0),
    'balance', coalesce(sum(amount), 0),
    'byKind', coalesce((select jsonb_object_agg(kind, s) from (
        select kind, sum(amount) s from carrot_ledger where user_id = auth.uid() and amount > 0 group by kind) k), '{}'::jsonb))
  from carrot_ledger where user_id = auth.uid()
$$;

-- ───────────────────────── 주간 랜덤 챌린지 ─────────────────────────
-- 정책 안에서 challenge_members를 다시 읽으면 무한 재귀가 되므로 security definer로 내 그룹 id만 꺼낸다
create or replace function public.tg_my_groups() returns setof bigint
language sql stable security definer set search_path = public as $$
  select group_id from challenge_members where user_id = auth.uid()
$$;
alter table public.challenge_entries enable row level security;
alter table public.challenge_groups enable row level security;
alter table public.challenge_members enable row level security;
alter table public.challenge_days enable row level security;
alter table public.nudges enable row level security;
drop policy if exists "entries read own" on public.challenge_entries;
create policy "entries read own" on public.challenge_entries for select to authenticated using (user_id = auth.uid());
drop policy if exists "members read group" on public.challenge_members;
create policy "members read group" on public.challenge_members for select to authenticated
  using (user_id = auth.uid() or group_id in (select public.tg_my_groups()));
drop policy if exists "groups read mine" on public.challenge_groups;
create policy "groups read mine" on public.challenge_groups for select to authenticated
  using (id in (select public.tg_my_groups()));
drop policy if exists "days read own" on public.challenge_days;
create policy "days read own" on public.challenge_days for select to authenticated using (user_id = auth.uid() or public.tg_same_group(user_id));
drop policy if exists "nudges read mine" on public.nudges;
create policy "nudges read mine" on public.nudges for select to authenticated using (from_user = auth.uid() or to_user = auth.uid());
-- 쓰기는 모두 아래 RPC로만

-- 오늘 1분 말하기로 인증했는지
create or replace function public.tg_done(u uuid, d date) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from daily_talks where user_id = u and day = d and certified)
$$;
-- 그 주 쉬기 사용 수 (내가 쉰 날 + 자동 쉬기)
create or replace function public.tg_rest_used(u uuid, w date) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from challenge_days where user_id = u and week = w and status in ('rest','auto')
$$;

-- 다음 주 챌린지 예약/취소 (일요일 20시 KST 마감)
create or replace function public.challenge_reserve(p_on boolean default true, p_mode text default 'random')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  w date := tg_week_of(tg_today()) + 7;
  dl timestamptz := tg_reserve_deadline(w);
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if now() >= dl then raise exception 'closed' using errcode = 'P0001', hint = '일요일 밤 8시에 마감했어'; end if;
  if p_on then
    insert into challenge_entries (week, user_id, mode) values (w, auth.uid(), case when p_mode = 'solo' then 'solo' else 'random' end)
    on conflict (week, user_id) do update set mode = excluded.mode, reserved_at = now();
  else
    delete from challenge_entries where week = w and user_id = auth.uid();
  end if;
  return jsonb_build_object('week', w, 'reserved', p_on, 'deadline', dl, 'matchAt', tg_match_at(w));
end $$;

-- 매칭 (service role · 일요일 22시 KST 크론). 이미 매칭된 사람은 건너뛰어서 여러 번 불러도 안전하다
-- random 예약자를 섞어 ceil(n/5)개 그룹으로 고르게 나눈다(각 2~5명). 1명뿐이면 솔로 그룹(0명 매칭).
-- solo로 예약한 사람은 각자 솔로 그룹.
create or replace function public.challenge_match(p_week date default null, p_seed double precision default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  w date := coalesce(p_week, tg_week_of(tg_today() + 1)); -- 일요일 밤에 부르면 내일(월)이 속한 주
  ids uuid[];
  n int; g int; base int; extra int; i int; sz int; pos int := 1; gid bigint;
  made int := 0; solos int := 0;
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

  select array_agg(user_id order by random()) into ids from challenge_entries e
   where e.week = w and e.mode = 'random'
     and not exists (select 1 from challenge_members m where m.week = w and m.user_id = e.user_id);
  n := coalesce(array_length(ids, 1), 0);
  if n = 1 then
    insert into challenge_groups (week, size, solo) values (w, 1, true) returning id into gid;
    insert into challenge_members (week, user_id, group_id) values (w, ids[1], gid);
    solos := solos + 1;
  elsif n >= 2 then
    g := ceil(n / 5.0); base := n / g; extra := n % g;
    for i in 1..g loop
      sz := base + case when i <= extra then 1 else 0 end;
      insert into challenge_groups (week, size, solo) values (w, sz, false) returning id into gid;
      insert into challenge_members (week, user_id, group_id) select w, x, gid from unnest(ids[pos:pos + sz - 1]) x;
      pos := pos + sz; made := made + 1;
    end loop;
  end if;
  return jsonb_build_object('week', w, 'entrants', n, 'groups', made, 'solo', solos);
end $$;

-- 하루 정산 (service role · 매일 0시 5분 KST 크론이 어제를 정산). 여러 번 불러도 안전
create or replace function public.challenge_settle(p_day date default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d date := coalesce(p_day, tg_today() - 1);
  w date := tg_week_of(d);
  r record; done int := 0; auto int := 0; fail int := 0;
begin
  for r in select m.user_id from challenge_members m
            where m.week = w and not exists (select 1 from challenge_days c where c.user_id = m.user_id and c.day = d) loop
    if tg_done(r.user_id, d) then
      insert into challenge_days (user_id, day, week, status) values (r.user_id, d, w, 'done'); done := done + 1;
    elsif tg_rest_used(r.user_id, w) < 2 then
      insert into challenge_days (user_id, day, week, status) values (r.user_id, d, w, 'auto'); auto := auto + 1;
    else
      insert into challenge_days (user_id, day, week, status) values (r.user_id, d, w, 'fail'); fail := fail + 1;
    end if;
  end loop;
  return jsonb_build_object('day', d, 'done', done, 'auto', auto, 'fail', fail);
end $$;

-- 오늘 쉬기 / 되돌리기 (주 2번, 이미 인증했으면 못 쉰다)
create or replace function public.challenge_rest(p_on boolean default true)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d date := tg_today(); w date := tg_week_of(tg_today()); used int;
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if not exists (select 1 from challenge_members where week = w and user_id = auth.uid()) then
    raise exception 'no_challenge' using errcode = 'P0001';
  end if;
  if p_on then
    if tg_done(auth.uid(), d) then raise exception 'already_done' using errcode = 'P0001'; end if;
    if exists (select 1 from challenge_days where user_id = auth.uid() and day = d) then
      return jsonb_build_object('resting', true, 'used', tg_rest_used(auth.uid(), w), 'max', 2);
    end if;
    used := tg_rest_used(auth.uid(), w);
    if used >= 2 then raise exception 'rest_limit' using errcode = 'P0001', hint = '이번 주 쉬기 2번을 다 썼어'; end if;
    insert into challenge_days (user_id, day, week, status) values (auth.uid(), d, w, 'rest');
  else
    delete from challenge_days where user_id = auth.uid() and day = d and status = 'rest';
  end if;
  return jsonb_build_object('resting', p_on, 'used', tg_rest_used(auth.uid(), w), 'max', 2);
end $$;

-- 콕 찌르기 (같은 그룹 · 아직 안 한 사람 · 하루 1번)
create or replace function public.poke(p_to uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if p_to = auth.uid() or not tg_same_group(p_to) then raise exception 'not_in_group' using errcode = 'P0001'; end if;
  if tg_done(p_to, tg_today()) then raise exception 'already_done' using errcode = 'P0001'; end if;
  insert into nudges (from_user, to_user, day) values (auth.uid(), p_to, tg_today()) on conflict do nothing;
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- 홈 스터디 보드 한 번에: 이번 주 내 그룹 멤버별 오늘 상태 (그룹이 없으면 나만 = 혼자 모드)
create or replace function public.challenge_board() returns jsonb
language sql stable security definer set search_path = public as $$
  with w as (select tg_week_of(tg_today()) w, tg_today() d),
  g as (select m.group_id from challenge_members m, w where m.week = w.w and m.user_id = auth.uid()),
  ppl as (
    select m.user_id from challenge_members m where m.group_id = (select group_id from g)
    union select auth.uid() where not exists (select 1 from g)
  )
  select jsonb_build_object(
    'week', (select w from w), 'day', (select d from w),
    'mode', case when not exists (select 1 from g) then 'none'
                 when (select solo from challenge_groups where id = (select group_id from g)) then 'solo' else 'random' end,
    'restUsed', tg_rest_used(auth.uid(), (select w from w)), 'restMax', 2,
    'members', coalesce(jsonb_agg(jsonb_build_object(
        'userId', p.user_id,
        'me', p.user_id = auth.uid(),
        'nickname', coalesce(pr.nickname, '나'),
        'done', tg_done(p.user_id, (select d from w)),
        'srAlive', (select count(*) from seereal_logs l where l.user_id = p.user_id and l.purged_at is null and l.expires_at > now()),
        'resting', exists (select 1 from challenge_days c where c.user_id = p.user_id and c.day = (select d from w) and c.status in ('rest','auto')),
        'weekDone', (select count(*) from challenge_days c where c.user_id = p.user_id and c.week = (select w from w) and c.status = 'done')
                    + case when tg_done(p.user_id, (select d from w)) then 1 else 0 end,
        'pokedByMe', exists (select 1 from nudges n where n.from_user = auth.uid() and n.to_user = p.user_id and n.day = (select d from w))
      ) order by (p.user_id = auth.uid()) desc, pr.nickname), '[]'::jsonb))
  from ppl p left join profiles pr on pr.user_id = p.user_id
$$;

-- 챌린지 단계: open(예약 가능) · closed(20~22시) · matched(22시 이후, 다음 주 그룹 확정) + 이번 주·다음 주 정보
create or replace function public.challenge_status() returns jsonb
language sql stable security definer set search_path = public as $$
  with x as (select tg_week_of(tg_today()) cur, tg_week_of(tg_today()) + 7 nxt)
  select jsonb_build_object(
    'now', now(),
    'phase', case when now() < tg_reserve_deadline((select nxt from x)) then 'open'
                  when now() < tg_match_at((select nxt from x)) then 'closed' else 'matched' end,
    'nextWeek', (select nxt from x),
    'deadline', tg_reserve_deadline((select nxt from x)),
    'matchAt', tg_match_at((select nxt from x)),
    'reserved', exists (select 1 from challenge_entries where week = (select nxt from x) and user_id = auth.uid()),
    'nextGroup', (select jsonb_build_object('size', g.size, 'solo', g.solo) from challenge_members m join challenge_groups g on g.id = m.group_id
                   where m.week = (select nxt from x) and m.user_id = auth.uid()),
    'currentGroup', (select jsonb_build_object('size', g.size, 'solo', g.solo) from challenge_members m join challenge_groups g on g.id = m.group_id
                   where m.week = (select cur from x) and m.user_id = auth.uid())
  )
$$;

-- ───────────────────────── 권한 ─────────────────────────
revoke all on function public.challenge_match(date, double precision) from public, anon, authenticated;
revoke all on function public.challenge_settle(date) from public, anon, authenticated;
revoke all on function public.seereal_expired_batch(int) from public, anon, authenticated;
revoke all on function public.seereal_mark_purged(uuid[]) from public, anon, authenticated;
revoke all on function public.tg_done(uuid, date) from public, anon;
revoke all on function public.tg_rest_used(uuid, date) from public, anon;
grant execute on function public.challenge_match(date, double precision), public.challenge_settle(date),
  public.seereal_expired_batch(int), public.seereal_mark_purged(uuid[]) to service_role;
revoke all on function public.challenge_reserve(boolean, text), public.challenge_rest(boolean), public.poke(uuid),
  public.challenge_board(), public.challenge_status(), public.my_carrots() from public, anon;
grant execute on function public.challenge_reserve(boolean, text), public.challenge_rest(boolean), public.poke(uuid),
  public.challenge_board(), public.challenge_status(), public.my_carrots() to authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.daily_talks to authenticated;
grant select, insert, update, delete on public.seereal_logs to authenticated;
grant select on public.carrot_ledger, public.challenge_entries, public.challenge_groups, public.challenge_members,
  public.challenge_days, public.nudges to authenticated;

-- ───────────────────────── Storage ─────────────────────────
-- 경로: <bucket>/<user_id>/<client_id>.<ext>. 둘 다 비공개 버킷(서명 URL로만 읽는다)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('talk-audio', 'talk-audio', false, 10485760, array['audio/webm','audio/mp4','audio/mpeg','audio/ogg','audio/wav','audio/aac']),
       ('seereal', 'seereal', false, 10485760, array['image/webp','image/jpeg','image/png','audio/webm','audio/mp4','audio/mpeg','audio/ogg','audio/aac'])
on conflict (id) do nothing;

-- 시리얼로그 파일을 남이 볼 수 있는지 (살아 있는 로그에 걸린 파일만)
create or replace function public.tg_sr_object_visible(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from seereal_logs l where (l.photo_path = p_name or l.audio_path = p_name) and tg_sr_visible(l))
$$;

drop policy if exists "tg own upload" on storage.objects;
create policy "tg own upload" on storage.objects for insert to authenticated
  with check (bucket_id in ('talk-audio','seereal') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg own read" on storage.objects;
create policy "tg own read" on storage.objects for select to authenticated
  using (bucket_id in ('talk-audio','seereal') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg own delete" on storage.objects;
create policy "tg own delete" on storage.objects for delete to authenticated
  using (bucket_id in ('talk-audio','seereal') and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg seereal shared read" on storage.objects;
create policy "tg seereal shared read" on storage.objects for select to authenticated
  using (bucket_id = 'seereal' and public.tg_sr_object_visible(name));

-- ───────────────────────── 크론 (pg_cron이 있으면) ─────────────────────────
-- 매칭: 일요일 22:00 KST = 일요일 13:00 UTC · 정산: 매일 00:05 KST = 15:05 UTC
-- 시리얼로그 파일 정리는 Storage API가 필요해서 Edge Function `cron`(task=expire)을 Supabase 대시보드 Cron에서 10분마다 부른다.
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.unschedule(jobid) from cron.job where jobname in ('tg-challenge-match','tg-challenge-settle');
    perform cron.schedule('tg-challenge-match', '0 13 * * 0', 'select public.challenge_match()');
    perform cron.schedule('tg-challenge-settle', '5 15 * * *', 'select public.challenge_settle()');
  end if;
end $$;


-- ===== 20261221000000_accounts_sync.sql =====
-- 로그인(Apple/Google) + 기기 간 기록 이어 가기 + 10명 실사용 대비 (2026-12-20)
--  1) user_state       : 앱 상태(localStorage tgdaily-v1) 스냅샷 1행/사용자 — 당근 지갑·샵·단어장·연속 방패 등
--  2) session_backups  : IndexedDB 세션(녹음·사진 제외 메타) 1행/세션 — 파일은 Storage backup/<uid>/<세션 id>/…
--  3) 남용 막기       : 하루 말하기 60개, 백업 세션 5000개, 상태 1MB, 메타 256KB 상한
--  4) beta_stats()     : 운영자용 현황 (service role)
-- 계정 삭제는 Edge Function `account`가 Storage 파일을 지운 뒤 auth 사용자를 지운다(모든 표는 on delete cascade).

-- ───────────── 앱 상태 스냅샷 ─────────────
create table if not exists public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  sessions int not null default 0,          -- 올릴 때 기기에 있던 세션 수 (어느 쪽이 더 진행됐는지 비교용)
  device text check (device is null or char_length(device) <= 80),
  updated_at timestamptz not null default now(),
  check (pg_column_size(state) <= 1048576)
);
alter table public.user_state enable row level security;
drop policy if exists "state own" on public.user_state;
create policy "state own" on public.user_state for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.user_state to authenticated;

-- ───────────── 세션 백업 ─────────────
create table if not exists public.session_backups (
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null check (char_length(client_id) <= 80),
  kind text not null default 'talk' check (kind in ('talk','seereal','photo')),
  date date not null,                       -- 앱이 기록한 로컬 날짜 그대로 (복원용, 인증·당근 계산에는 안 씀)
  meta jsonb not null,                      -- 세션에서 blob만 뺀 것
  files jsonb not null default '[]'::jsonb, -- [{take:0, path, mime}] , 사진은 {take:'photo', …}
  sig text,                                 -- 앱이 계산한 변경 표시 (같으면 다시 안 올림)
  updated_at timestamptz not null default now(),
  primary key (user_id, client_id),
  check (pg_column_size(meta) <= 262144)
);
alter table public.session_backups enable row level security;
drop policy if exists "backups own" on public.session_backups;
create policy "backups own" on public.session_backups for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.session_backups to authenticated;
create index if not exists session_backups_user_updated on public.session_backups (user_id, updated_at);

create or replace function public.tg_backup_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  if (select count(*) from session_backups where user_id = new.user_id) >= 5000 then
    raise exception 'backup_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists backup_limit on public.session_backups;
create trigger backup_limit before insert on public.session_backups for each row execute function public.tg_backup_limit();

-- 하루 말하기 60개 (실수·자동 반복 막기)
create or replace function public.tg_talk_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  if (select count(*) from daily_talks where user_id = new.user_id and day = tg_today()) >= 60 then
    raise exception 'talk_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists talk_limit on public.daily_talks;
create trigger talk_limit before insert on public.daily_talks for each row execute function public.tg_talk_limit();

-- ───────────── Storage: backup 버킷 ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('backup', 'backup', false, 15728640,
        array['audio/webm','audio/mp4','audio/mpeg','audio/ogg','audio/wav','audio/aac','image/webp','image/jpeg','image/png'])
on conflict (id) do nothing;
drop policy if exists "tg backup own upload" on storage.objects;
create policy "tg backup own upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'backup' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg backup own read" on storage.objects;
create policy "tg backup own read" on storage.objects for select to authenticated
  using (bucket_id = 'backup' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg backup own update" on storage.objects;
create policy "tg backup own update" on storage.objects for update to authenticated
  using (bucket_id = 'backup' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg backup own delete" on storage.objects;
create policy "tg backup own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'backup' and (storage.foldername(name))[1] = auth.uid()::text);
-- upsert(덮어쓰기)는 update 권한도 필요하다: talk-audio·seereal에도 같은 규칙
drop policy if exists "tg own update" on storage.objects;
create policy "tg own update" on storage.objects for update to authenticated
  using (bucket_id in ('talk-audio','seereal') and (storage.foldername(name))[1] = auth.uid()::text);

-- ───────────── 운영자 현황 ─────────────
create or replace function public.beta_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'users', (select count(*) from auth.users),
    'profiles', (select count(*) from profiles),
    'todayTalkers', (select count(distinct user_id) from daily_talks where day = tg_today() and certified),
    'weekTalkers', (select count(distinct user_id) from daily_talks where day > tg_today() - 7 and certified),
    'talksToday', (select count(*) from daily_talks where day = tg_today()),
    'seerealAlive', (select count(*) from seereal_logs where purged_at is null and expires_at > now()),
    'backups', (select count(*) from session_backups),
    'stateUsers', (select count(*) from user_state),
    'storageObjects', (select jsonb_object_agg(bucket_id, n) from (select bucket_id, count(*) n from storage.objects group by bucket_id) s),
    'challengeThisWeek', (select count(*) from challenge_members where week = tg_week_of(tg_today()))
  )
$$;
revoke all on function public.beta_stats() from public, anon, authenticated;
grant execute on function public.beta_stats() to service_role;

-- 계정 삭제 때 지울 파일 목록 (Edge Function account만)
create or replace function public.tg_user_objects(p_user uuid)
returns table (bucket_id text, name text)
language sql stable security definer set search_path = public, storage as $$
  select o.bucket_id, o.name from storage.objects o
   where o.bucket_id in ('talk-audio','seereal','backup') and o.name like p_user::text || '/%'
$$;
revoke all on function public.tg_user_objects(uuid) from public, anon, authenticated;
grant execute on function public.tg_user_objects(uuid) to service_role;


-- ===== 20261222000000_guilds.sql =====
-- 길드 = 고정 방 (2026-12-20). 주간 랜덤 챌린지와 달리 멤버가 매주 바뀌지 않는다.
--  - 방장이 만들고 초대 코드(6자리)로 들어온다. 정원 2~20명, 한 사람은 길드 3개까지.
--  - 길드 보드: 멤버별 오늘 1분 인증·시리얼로그·쉬는 중, 이번 주 인증 수 (랜덤 챌린지 보드와 같은 모양)
--  - 길드원끼리 콕 찌르기, 시리얼로그 visibility 'group'은 이번 주 챌린지 그룹 + 같은 길드에게 보인다.
--  - 방장이 나가면 가장 오래된 멤버가 방장, 아무도 없으면 길드를 지운다.
-- 앱의 st.guild 필드({name,type,grade,cap,rules:{daily,room,pick},intro})와 같은 모양.

create table if not exists public.guilds (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  type text not null default 'OPIc' check (type in ('OPIc','TOEIC Speaking','IELTS','Free')),
  grade text check (grade is null or char_length(grade) <= 10),
  cap int not null default 6 check (cap between 2 and 20),
  rules jsonb not null default '{"daily":true,"room":1,"pick":true}'::jsonb check (pg_column_size(rules) <= 2048),
  intro text check (intro is null or char_length(intro) <= 40),
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  created_at timestamptz not null default now()
);
create table if not exists public.guild_members (
  guild_id uuid not null references public.guilds(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  primary key (guild_id, user_id)
);
create index if not exists guild_members_user on public.guild_members (user_id);
alter table public.guilds enable row level security;
alter table public.guild_members enable row level security;

-- 정책 안 재귀를 피하려고 security definer로 내 길드 id만
create or replace function public.tg_my_guilds() returns setof uuid
language sql stable security definer set search_path = public as $$
  select guild_id from guild_members where user_id = auth.uid()
$$;
create or replace function public.tg_same_guild(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from guild_members a join guild_members b on a.guild_id = b.guild_id
                  where a.user_id = auth.uid() and b.user_id = other)
$$;

drop policy if exists "guilds read mine" on public.guilds;
create policy "guilds read mine" on public.guilds for select to authenticated using (id in (select public.tg_my_guilds()));
drop policy if exists "guild members read" on public.guild_members;
create policy "guild members read" on public.guild_members for select to authenticated using (guild_id in (select public.tg_my_guilds()));
grant select on public.guilds, public.guild_members to authenticated;
-- 쓰기는 아래 RPC로만

-- 시리얼로그 'group' 공개 범위와 콕 찌르기를 길드원에게도 (랜덤 챌린지 그룹 OR 같은 길드)
create or replace function public.tg_same_group(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from challenge_members a join challenge_members b on a.group_id = b.group_id
     where a.user_id = auth.uid() and b.user_id = other and a.week = tg_week_of(tg_today()))
  or public.tg_same_guild(other)
$$;

-- 헷갈리는 글자(0 O 1 I)를 뺀 6자리 코드
create or replace function public.tg_guild_code() returns text
language plpgsql volatile set search_path = public as $$
declare abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; i int;
begin
  loop
    c := '';
    for i in 1..6 loop c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from guilds where code = c);
  end loop;
  return c;
end $$;

create or replace function public.tg_guild_json(g public.guilds) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', g.id, 'name', g.name, 'type', g.type, 'grade', g.grade, 'cap', g.cap, 'rules', g.rules,
    'intro', g.intro, 'code', g.code, 'createdAt', g.created_at, 'ownerId', g.owner_id, 'isOwner', g.owner_id = auth.uid(),
    'count', (select count(*) from guild_members m where m.guild_id = g.id))
$$;

-- 만들기 → {id, code, …}
create or replace function public.guild_create(p_name text, p_type text default 'OPIc', p_grade text default null,
  p_cap int default 6, p_rules jsonb default null, p_intro text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g guilds;
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if (select count(*) from guild_members where user_id = auth.uid()) >= 3 then raise exception 'guild_limit' using errcode = 'P0001'; end if;
  insert into guilds (owner_id, name, type, grade, cap, rules, intro, code)
  values (auth.uid(), btrim(p_name), coalesce(p_type, 'OPIc'), nullif(btrim(coalesce(p_grade, '')), ''), coalesce(p_cap, 6),
          coalesce(p_rules, '{"daily":true,"room":1,"pick":true}'::jsonb), nullif(btrim(coalesce(p_intro, '')), ''), tg_guild_code())
  returning * into g;
  insert into guild_members (guild_id, user_id, role) values (g.id, auth.uid(), 'owner');
  return tg_guild_json(g);
end $$;

-- 초대 코드로 들어가기 (대소문자·공백 무시)
create or replace function public.guild_join(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g guilds;
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  select * into g from guilds where code = upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g')) for update;
  if not found then raise exception 'guild_not_found' using errcode = 'P0001'; end if;
  if exists (select 1 from guild_members where guild_id = g.id and user_id = auth.uid()) then return tg_guild_json(g); end if;
  if (select count(*) from guild_members where user_id = auth.uid()) >= 3 then raise exception 'guild_limit' using errcode = 'P0001'; end if;
  if (select count(*) from guild_members where guild_id = g.id) >= g.cap then raise exception 'guild_full' using errcode = 'P0001'; end if;
  insert into guild_members (guild_id, user_id) values (g.id, auth.uid());
  return tg_guild_json(g);
end $$;

-- 나가기: 방장이면 가장 오래된 멤버에게 넘기고, 아무도 없으면 지운다
create or replace function public.guild_leave(p_guild uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g guilds; nxt uuid;
begin
  select * into g from guilds where id = p_guild for update;
  if not found or not exists (select 1 from guild_members where guild_id = p_guild and user_id = auth.uid()) then
    raise exception 'not_member' using errcode = 'P0001';
  end if;
  delete from guild_members where guild_id = p_guild and user_id = auth.uid();
  if g.owner_id = auth.uid() then
    select user_id into nxt from guild_members where guild_id = p_guild order by joined_at, user_id limit 1;
    if nxt is null then delete from guilds where id = p_guild; return jsonb_build_object('left', true, 'deleted', true); end if;
    update guilds set owner_id = nxt where id = p_guild;
    update guild_members set role = 'owner' where guild_id = p_guild and user_id = nxt;
  end if;
  return jsonb_build_object('left', true, 'deleted', false);
end $$;

-- 방장만: 설정 바꾸기 / 코드 새로 / 내보내기 / 길드 지우기
create or replace function public.tg_guild_owner(p_guild uuid) returns guilds
language plpgsql security definer set search_path = public as $$
declare g guilds;
begin
  select * into g from guilds where id = p_guild for update;
  if not found then raise exception 'guild_not_found' using errcode = 'P0001'; end if;
  if g.owner_id is distinct from auth.uid() then raise exception 'not_owner' using errcode = 'P0001'; end if;
  return g;
end $$;
revoke all on function public.tg_guild_owner(uuid) from public, anon, authenticated;

create or replace function public.guild_update(p_guild uuid, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g guilds := tg_guild_owner(p_guild);
begin
  if p_patch ? 'cap' and (p_patch->>'cap')::int < (select count(*) from guild_members where guild_id = p_guild) then
    raise exception 'cap_below_members' using errcode = 'P0001';
  end if;
  update guilds set
    name = coalesce(nullif(btrim(p_patch->>'name'), ''), name),
    type = coalesce(p_patch->>'type', type),
    grade = case when p_patch ? 'grade' then nullif(btrim(coalesce(p_patch->>'grade', '')), '') else grade end,
    cap = coalesce((p_patch->>'cap')::int, cap),
    rules = coalesce(p_patch->'rules', rules),
    intro = case when p_patch ? 'intro' then nullif(btrim(coalesce(p_patch->>'intro', '')), '') else intro end
  where id = p_guild returning * into g;
  return tg_guild_json(g);
end $$;

create or replace function public.guild_new_code(p_guild uuid) returns text
language plpgsql security definer set search_path = public as $$
declare g guilds := tg_guild_owner(p_guild); c text := tg_guild_code();
begin update guilds set code = c where id = p_guild; return c; end $$;

create or replace function public.guild_kick(p_guild uuid, p_user uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare g guilds := tg_guild_owner(p_guild); n int;
begin
  if p_user = auth.uid() then raise exception 'self' using errcode = 'P0001'; end if;
  delete from guild_members where guild_id = p_guild and user_id = p_user;
  get diagnostics n = row_count; return n > 0;
end $$;

create or replace function public.guild_delete(p_guild uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare g guilds := tg_guild_owner(p_guild);
begin delete from guilds where id = p_guild; return true; end $$;

-- 내 길드 목록
create or replace function public.guild_mine() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(tg_guild_json(g) order by m.joined_at), '[]'::jsonb)
    from guild_members m join guilds g on g.id = m.guild_id where m.user_id = auth.uid()
$$;

-- 길드 보드 (멤버만)
create or replace function public.guild_board(p_guild uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d date := tg_today(); w date := tg_week_of(tg_today()); g guilds;
begin
  if not exists (select 1 from guild_members where guild_id = p_guild and user_id = auth.uid()) then
    raise exception 'not_member' using errcode = 'P0001';
  end if;
  select * into g from guilds where id = p_guild;
  return jsonb_build_object('guild', tg_guild_json(g), 'day', d, 'week', w,
    'members', (select coalesce(jsonb_agg(jsonb_build_object(
        'userId', m.user_id, 'me', m.user_id = auth.uid(), 'role', m.role, 'nickname', coalesce(p.nickname, '멤버'),
        'done', tg_done(m.user_id, d),
        'srAlive', (select count(*) from seereal_logs l where l.user_id = m.user_id and l.purged_at is null and l.expires_at > now()),
        'resting', exists (select 1 from challenge_days c where c.user_id = m.user_id and c.day = d and c.status in ('rest','auto')),
        'weekDone', (select count(distinct t.day) from daily_talks t where t.user_id = m.user_id and t.day >= w and t.certified),
        'pokedByMe', exists (select 1 from nudges n where n.from_user = auth.uid() and n.to_user = m.user_id and n.day = d)
      ) order by (m.user_id = auth.uid()) desc, m.joined_at), '[]'::jsonb)
      from guild_members m left join profiles p on p.user_id = m.user_id where m.guild_id = p_guild));
end $$;

revoke all on function public.guild_create(text, text, text, int, jsonb, text), public.guild_join(text), public.guild_leave(uuid),
  public.guild_update(uuid, jsonb), public.guild_new_code(uuid), public.guild_kick(uuid, uuid), public.guild_delete(uuid),
  public.guild_mine(), public.guild_board(uuid) from public, anon;
grant execute on function public.guild_create(text, text, text, int, jsonb, text), public.guild_join(text), public.guild_leave(uuid),
  public.guild_update(uuid, jsonb), public.guild_new_code(uuid), public.guild_kick(uuid, uuid), public.guild_delete(uuid),
  public.guild_mine(), public.guild_board(uuid) to authenticated;
revoke all on function public.tg_guild_code() from public, anon, authenticated;

-- 계정 삭제 전에(Edge Function account) 내가 방장인 길드를 다른 멤버에게 넘긴다. 혼자면 그 길드는 지운다.
-- (owner_id가 on delete cascade라 넘기지 않으면 다른 멤버의 길드까지 사라진다)
create or replace function public.tg_guild_handover(p_user uuid) returns int
language plpgsql security definer set search_path = public as $$
declare g record; nxt uuid; n int := 0;
begin
  for g in select id from guilds where owner_id = p_user loop
    select user_id into nxt from guild_members where guild_id = g.id and user_id <> p_user order by joined_at, user_id limit 1;
    if nxt is null then delete from guilds where id = g.id;
    else
      update guilds set owner_id = nxt where id = g.id;
      update guild_members set role = 'owner' where guild_id = g.id and user_id = nxt;
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.tg_guild_handover(uuid) from public, anon, authenticated;
grant execute on function public.tg_guild_handover(uuid) to service_role;


-- ===== 20261223000000_tts.sql =====
-- tts-proxy: 읽어주기 음성 캐시와 하루 사용량.
-- 문장 글자는 저장하지 않는다. 사람마다 "오늘 새로 만든 글자 수"만 남는다 (캐시에서 꺼낸 것은 세지 않는다).

create table if not exists public.tts_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,            -- 한국 날짜 (Asia/Seoul)
  chars int not null default 0, -- 새로 만든 글자 수 (OpenAI 과금 기준)
  calls int not null default 0,
  primary key (user_id, day)
);
alter table public.tts_usage enable row level security;
drop policy if exists "read own" on public.tts_usage;
create policy "read own" on public.tts_usage for select using (auth.uid() = user_id);
create index if not exists tts_usage_day on public.tts_usage (day);

-- 새로 만들기 전에 글자 수를 잡는다. 'ok' | 'limit'(이 사람 오늘 상한) | 'busy'(서비스 하루 상한)
create or replace function public.tts_reserve(p_user uuid, p_day date, p_chars int, p_user_cap int, p_day_cap int)
returns text
language plpgsql
set search_path = public
as $$
declare v_total int; v_mine int;
begin
  if p_chars <= 0 then return 'ok'; end if;
  select coalesce(sum(chars), 0) into v_total from tts_usage where day = p_day;
  if v_total + p_chars > p_day_cap then return 'busy'; end if;
  insert into tts_usage (user_id, day) values (p_user, p_day) on conflict do nothing;
  select chars into v_mine from tts_usage where user_id = p_user and day = p_day for update;
  if v_mine + p_chars > p_user_cap then return 'limit'; end if;
  update tts_usage set chars = chars + p_chars, calls = calls + 1 where user_id = p_user and day = p_day;
  return 'ok';
end;
$$;

create or replace function public.tts_refund(p_user uuid, p_day date, p_chars int)
returns void
language sql
set search_path = public
as $$
  update tts_usage set chars = greatest(chars - p_chars, 0), calls = greatest(calls - 1, 0)
   where user_id = p_user and day = p_day;
$$;

revoke all on function public.tts_reserve(uuid, date, int, int, int) from public, anon, authenticated;
revoke all on function public.tts_refund(uuid, date, int) from public, anon, authenticated;
grant execute on function public.tts_reserve(uuid, date, int, int, int) to service_role;
grant execute on function public.tts_refund(uuid, date, int) to service_role;

-- 음성 캐시 버킷: 비공개. 정책을 만들지 않아서 앱(anon·authenticated)은 직접 못 읽고, tts-proxy(service role)만 읽고 쓴다.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tts-cache', 'tts-cache', false, 2097152, array['audio/mpeg'])
on conflict (id) do nothing;


-- ===== 20261224000000_tts_month.sql =====
-- v176: 읽어주기 서비스 전체의 '이번 달' 새로 만든 글자 상한 (Google WaveNet 무료 월 400만 자를 넘기지 않게).
-- 'ok' | 'limit'(이 사람 오늘) | 'busy'(서비스 오늘) | 'month'(서비스 이번 달). 날짜는 한국 날짜(day) 기준 같은 달.
create or replace function public.tts_reserve(p_user uuid, p_day date, p_chars int, p_user_cap int, p_day_cap int, p_month_cap int)
returns text
language plpgsql
set search_path = public
as $$
declare v_total int; v_month bigint; v_mine int;
begin
  if p_chars <= 0 then return 'ok'; end if;
  perform pg_advisory_xact_lock(hashtext('tts_reserve'));
  select coalesce(sum(chars), 0) into v_month from tts_usage
   where day >= date_trunc('month', p_day)::date and day < (date_trunc('month', p_day) + interval '1 month')::date;
  if v_month + p_chars > p_month_cap then return 'month'; end if;
  select coalesce(sum(chars), 0) into v_total from tts_usage where day = p_day;
  if v_total + p_chars > p_day_cap then return 'busy'; end if;
  insert into tts_usage (user_id, day) values (p_user, p_day) on conflict do nothing;
  select chars into v_mine from tts_usage where user_id = p_user and day = p_day for update;
  if v_mine + p_chars > p_user_cap then return 'limit'; end if;
  update tts_usage set chars = chars + p_chars, calls = calls + 1 where user_id = p_user and day = p_day;
  return 'ok';
end;
$$;
revoke all on function public.tts_reserve(uuid, date, int, int, int, int) from public, anon, authenticated;
grant execute on function public.tts_reserve(uuid, date, int, int, int, int) to service_role;


-- ===== 20261225000000_hardening.sql =====
-- 정식 출시 전 서버 보강 (2026-12-21)
--  1) 보안: 남의 비공개 기록·계정 정보·24시간 지난 시리얼로그를 DB·Storage에서 막는다
--     - 익명 계정(AI 교정용)은 다른 사람 것을 아무것도 못 본다 (tg_is_member)
--     - 파일 경로는 자기 폴더(<user_id>/…)만 가리킬 수 있다 — 남의 비공개 파일을 내 시리얼로그 사진으로 걸어
--       공개 읽기 정책으로 빼 가는 길을 막는다
--     - 다른 사람의 인증 여부를 알려 주던 도우미 함수(tg_done, tg_rest_used, tg_guild_json)는 사용자에게서 거둔다
--  2) 당근·연속 서버 검증과 중복 방어
--     - 말하기 단어 수는 서버가 받아쓰기 글자에서 센다(클라이언트가 보낸 words는 쓰지 않는다)
--     - 지난 날 말하기는 내용(길이·글자·녹음)을 못 바꾼다 — 공유·AI 교정만
--     - 2분 당근(+2)은 실제로 60초 넘게 말했을 때만
--     - 같은 시리얼로그를 다시 올려도(네트워크 재시도) 한도 오류 없이 한 행 · 동시에 올려도 하루 5장
--     - 내 목소리 보너스는 녹음 파일이 실제로 있을 때만, 그 장을 지우면 보너스도 빠진다
--     - 전원 퀘스트 🥕+2는 하루 정산에서 서버가 준다(ref_key 'quest:날짜'라 두 번 안 준다)
--     - my_stats(): 서버가 센 연속일·최고 연속·총 인증일·당근
--  3) Storage 정리
--     - 24시간 지난 시리얼로그의 공개 사본(seereal 버킷)은 지운다. 단 내 백업(session_backups)이 있거나 7일이
--       지난 것만 — 내 히스토리는 backup 버킷·이 기기에 남는다
--     - 행 없이 남은 파일(올리다 끊긴 것)을 찾는 tg_orphan_objects()
--     - pg_cron + pg_net + Vault 비밀값이 있으면 Edge Function cron(task=cleanup)을 30분마다 부른다

-- ───────────────────────── 도우미 ─────────────────────────
-- 로그인한 정식 계정(Apple/Google)인지. 익명 계정은 false
create or replace function public.tg_is_member() returns boolean
language sql stable set search_path = public as $$
  select auth.uid() is not null
     and coalesce(nullif(auth.jwt() ->> 'is_anonymous', '')::boolean, false) = false
$$;

-- 파일 경로가 그 사용자 폴더 안인지 (null은 통과)
create or replace function public.tg_own_path(p text, u uuid) returns boolean
language sql immutable as $$
  select p is null or (p like u::text || '/%' and position('..' in p) = 0 and position('//' in p) = 0 and char_length(p) <= 300)
$$;

-- 받아쓰기 글자의 영어 단어 수 (앱의 /[A-Za-z']+/g 와 같다)
create or replace function public.tg_words(t text) returns int
language sql immutable as $$
  select case when t is null then 0 else least(2000, (select count(*) from regexp_matches(t, '[A-Za-z'']+', 'g'))::int) end
$$;

-- ───────────────────────── 1) 읽기 정책 ─────────────────────────
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated
  using (user_id = auth.uid() or public.tg_is_member());

drop policy if exists "talks shared read" on public.daily_talks;
create policy "talks shared read" on public.daily_talks for select to authenticated
  using (shared and public.tg_is_member());

-- 남이 볼 수 있는 시리얼로그: 정식 계정 · 24시간 안 · 정리 전 · 공개 범위
create or replace function public.tg_sr_visible(l public.seereal_logs) returns boolean
language sql stable set search_path = public as $$
  select l.user_id = auth.uid()
      or (public.tg_is_member() and l.purged_at is null and l.expires_at > now()
          and (l.visibility = 'public' or (l.visibility = 'group' and public.tg_same_group(l.user_id))))
$$;

-- 공개 읽기 정책이 쓰는 파일 확인: 시리얼로그 버킷 경로만, 그 로그 주인 폴더 안의 파일만
create or replace function public.tg_sr_object_visible(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from seereal_logs l
                  where (l.photo_path = p_name or l.audio_path = p_name)
                    and p_name like l.user_id::text || '/%'
                    and public.tg_sr_visible(l))
$$;

-- ───────────────────────── 2) 말하기: 서버가 세고, 지난 날은 고정 ─────────────────────────
create or replace function public.tg_talk_stamp() returns trigger
language plpgsql set search_path = public as $$
begin
  if not public.tg_own_path(new.audio_path, coalesce(new.user_id, old.user_id)) then
    raise exception 'bad_path' using errcode = 'P0001';
  end if;
  if tg_op = 'INSERT' then
    new.day := tg_today(); new.created_at := now();
    new.words := tg_words(new.transcript);
  else
    new.day := old.day; new.created_at := old.created_at; new.user_id := old.user_id; new.client_id := old.client_id;
    -- 사용자 요청(authenticated 역할)이 지난 날 기록을 바꾸면 공유·AI 교정만 받는다 (운영자·크론은 그대로)
    if current_user in ('authenticated', 'anon') and old.day <> tg_today() then
      new.mode := old.mode; new.secs := old.secs; new.transcript := old.transcript; new.audio_path := old.audio_path;
      new.qid := old.qid; new.question := old.question; new.category := old.category;
    end if;
    new.words := tg_words(new.transcript);
  end if;
  return new;
end $$;

-- 그날 인증한 말하기 중 가장 긴 것 기준으로 하루 한 줄: 1분 +1, 연장해서 60초 넘게 말했으면 +2
create or replace function public.tg_talk_carrot() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  u uuid := coalesce(new.user_id, old.user_id);
  d date := coalesce(new.day, old.day);
  best int;
begin
  perform pg_advisory_xact_lock(hashtext('tg_talk:' || u || ':' || d));
  select max(case when mode >= 90 and secs > 60 then 2 else 1 end) into best
    from daily_talks where user_id = u and day = d and certified;
  if best is null then
    delete from carrot_ledger where user_id = u and ref_key = 'daily:' || d;
  else
    insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
    values (u, d, 'daily', best, 'daily:' || d, case when best = 2 then '2분 답변' else '1분 답변' end)
    on conflict (user_id, ref_key) do update set amount = excluded.amount, label = excluded.label;
  end if;
  return null;
end $$;

-- 하루 말하기 60개: 동시에 올려도 넘지 않게
create or replace function public.tg_talk_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('tg_talk_lim:' || new.user_id));
  if exists (select 1 from daily_talks where user_id = new.user_id and client_id = new.client_id) then return new; end if;
  if (select count(*) from daily_talks where user_id = new.user_id and day = tg_today()) >= 60 then
    raise exception 'talk_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;

create or replace function public.tg_backup_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('tg_backup:' || new.user_id));
  if exists (select 1 from session_backups where user_id = new.user_id and client_id = new.client_id) then return new; end if;
  if (select count(*) from session_backups where user_id = new.user_id) >= 5000 then
    raise exception 'backup_limit' using errcode = 'P0001';
  end if;
  -- 백업 파일 목록도 자기 폴더만
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(new.files) = 'array' then new.files else '[]'::jsonb end) f
              where not public.tg_own_path(f ->> 'path', new.user_id)) then
    raise exception 'bad_path' using errcode = 'P0001';
  end if;
  return new;
end $$;
create or replace function public.tg_backup_paths() returns trigger
language plpgsql set search_path = public as $$
begin
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(new.files) = 'array' then new.files else '[]'::jsonb end) f
              where not public.tg_own_path(f ->> 'path', new.user_id)) then
    raise exception 'bad_path' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists backup_paths on public.session_backups;
create trigger backup_paths before update on public.session_backups for each row execute function public.tg_backup_paths();

-- ───────────────────────── 시리얼로그: 재시도·동시 업로드·경로 ─────────────────────────
create or replace function public.tg_sr_stamp() returns trigger
language plpgsql set search_path = public as $$
declare u uuid := coalesce(new.user_id, old.user_id);
begin
  if not public.tg_own_path(new.photo_path, u) or not public.tg_own_path(new.audio_path, u) then
    raise exception 'bad_path' using errcode = 'P0001';
  end if;
  if tg_op = 'INSERT' then
    new.day := tg_today(); new.created_at := now(); new.expires_at := now() + interval '24 hours'; new.purged_at := null;
    new.words := least(600, tg_words(new.transcript));
    perform pg_advisory_xact_lock(hashtext('tg_sr:' || new.user_id || ':' || new.day));
    -- 같은 기록을 다시 올린 것(네트워크 재시도)은 한도에 세지 않는다. on conflict가 처리한다
    if exists (select 1 from seereal_logs where user_id = new.user_id and client_id = new.client_id) then return new; end if;
    if (select count(*) from seereal_logs where user_id = new.user_id and day = new.day) >= 5 then
      raise exception 'sr_limit' using errcode = 'P0001', hint = '하루 5장까지';
    end if;
  else
    new.day := old.day; new.created_at := old.created_at; new.expires_at := old.expires_at;
    new.user_id := old.user_id; new.client_id := old.client_id;
    if current_user in ('authenticated', 'anon') then -- 사용자는 정리 표시·목소리 종류를 못 바꾼다 (보너스는 올릴 때 정해진다)
      new.purged_at := old.purged_at; new.voice := old.voice;
    end if;
    new.words := least(600, tg_words(new.transcript));
  end if;
  return new;
end $$;

-- 한 장마다 🥕+1. 내 목소리 보너스(+1, 하루 1번)는 녹음 파일이 실제로 올라와 있을 때만.
-- 직접 지우면 그 장 당근이 빠지고, 그날 내 목소리 장이 하나도 안 남으면 보너스도 빠진다.
create or replace function public.tg_sr_carrot() returns trigger
language plpgsql security definer set search_path = public, storage as $$
begin
  if tg_op = 'INSERT' then
    insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
    values (new.user_id, new.day, 'seereal', 1, 'sr:' || new.id, 'SeeReal')
    on conflict (user_id, ref_key) do nothing;
    if new.voice = 'mine' and new.audio_path is not null
       and exists (select 1 from storage.objects o where o.bucket_id = 'seereal' and o.name = new.audio_path) then
      insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
      values (new.user_id, new.day, 'bonus', 1, 'srvoice:' || new.day, 'SeeReal 내 목소리 보너스')
      on conflict (user_id, ref_key) do nothing;
    end if;
  elsif tg_op = 'DELETE' then
    delete from carrot_ledger where user_id = old.user_id and ref_key = 'sr:' || old.id;
    if old.voice = 'mine' and not exists (select 1 from seereal_logs l where l.user_id = old.user_id and l.day = old.day
                                            and l.voice = 'mine' and l.id <> old.id) then
      delete from carrot_ledger where user_id = old.user_id and ref_key = 'srvoice:' || old.day;
    end if;
  end if;
  return null;
end $$;

-- ───────────────────────── 전원 퀘스트 (하루 정산에서 서버가) ─────────────────────────
-- 쉬기를 직접 누른(rest) 멤버는 빼고, 나머지가 2명 이상이며 모두 done이면 done인 사람마다 +2
create or replace function public.tg_grant_quest(d date) returns int
language plpgsql security definer set search_path = public as $$
declare n int := 0; m int;
begin
  insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
  select c.user_id, d, 'quest', 2, 'quest:' || d, '전원 퀘스트'
    from challenge_members cm
    join challenge_groups g on g.id = cm.group_id and not g.solo
    join challenge_days c on c.user_id = cm.user_id and c.day = d and c.status = 'done'
   where cm.week = tg_week_of(d)
     and (select count(*) from challenge_members x join challenge_days y on y.user_id = x.user_id and y.day = d
           where x.group_id = cm.group_id and y.status = 'done') >= 2
     and not exists (select 1 from challenge_members x
                      left join challenge_days y on y.user_id = x.user_id and y.day = d
                      where x.group_id = cm.group_id and coalesce(y.status, 'none') not in ('done', 'rest'))
  on conflict (user_id, ref_key) do nothing;
  get diagnostics m = row_count; n := n + m;
  return n;
end $$;

create or replace function public.challenge_settle(p_day date default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d date := coalesce(p_day, tg_today() - 1);
  w date := tg_week_of(d);
  r record; done int := 0; auto int := 0; fail int := 0; quest int;
begin
  perform pg_advisory_xact_lock(hashtext('tg_settle:' || d));
  for r in select m.user_id from challenge_members m
            where m.week = w and not exists (select 1 from challenge_days c where c.user_id = m.user_id and c.day = d) loop
    if tg_done(r.user_id, d) then
      insert into challenge_days (user_id, day, week, status) values (r.user_id, d, w, 'done'); done := done + 1;
    elsif tg_rest_used(r.user_id, w) < 2 then
      insert into challenge_days (user_id, day, week, status) values (r.user_id, d, w, 'auto'); auto := auto + 1;
    else
      insert into challenge_days (user_id, day, week, status) values (r.user_id, d, w, 'fail'); fail := fail + 1;
    end if;
  end loop;
  quest := tg_grant_quest(d);
  return jsonb_build_object('day', d, 'done', done, 'auto', auto, 'fail', fail, 'quest', quest);
end $$;

-- ───────────────────────── 서버가 센 내 기록 ─────────────────────────
-- {current, best, total, today, carrots} — current는 오늘 또는 어제까지 이어진 인증일
create or replace function public.my_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  with d as (select distinct day from daily_talks where user_id = auth.uid() and certified),
  g as (select day, day - (row_number() over (order by day))::int grp from d),
  s as (select grp, count(*)::int n, max(day) last from g group by grp)
  select jsonb_build_object(
    'total', (select count(*) from d),
    'today', exists (select 1 from d where day = tg_today()),
    'current', coalesce((select n from s where last >= tg_today() - 1 order by last desc limit 1), 0),
    'best', coalesce((select max(n) from s), 0),
    'carrots', coalesce((select sum(amount) from carrot_ledger where user_id = auth.uid()), 0))
$$;

-- ───────────────────────── 3) 만료 정리 · 남은 파일 ─────────────────────────
-- 24시간이 지났고(1시간 여유), 내 백업이 있거나 만료 7일이 지난 시리얼로그만 공개 사본을 지운다
create or replace function public.seereal_expired_batch(p_limit int default 200)
returns table (id uuid, photo_path text, audio_path text)
language sql stable security definer set search_path = public as $$
  select l.id, l.photo_path, l.audio_path from seereal_logs l
   where l.purged_at is null and l.expires_at <= now() - interval '1 hour'
     and (l.expires_at <= now() - interval '7 days'
          or exists (select 1 from session_backups b where b.user_id = l.user_id and b.client_id = l.client_id))
   order by l.expires_at limit greatest(1, least(p_limit, 1000))
$$;
create or replace function public.seereal_mark_purged(p_ids uuid[]) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update seereal_logs set purged_at = now(), photo_path = null, audio_path = null,
         transcript = null, corrected = null, phrases = null
   where id = any(p_ids) and purged_at is null and expires_at <= now();
  get diagnostics n = row_count;
  return n;
end $$;

-- 행 없이 남은 파일 (올리다 끊겼거나 행이 지워진 뒤 파일 삭제가 실패한 것). 하루(백업은 이틀) 지난 것만
create or replace function public.tg_orphan_objects(p_limit int default 500)
returns table (bucket_id text, name text)
language sql stable security definer set search_path = public, storage as $$
  select o.bucket_id, o.name from storage.objects o
   where o.bucket_id in ('talk-audio', 'seereal', 'backup')
     and o.created_at < now() - case when o.bucket_id = 'backup' then interval '2 days' else interval '1 day' end
     and case o.bucket_id
       when 'talk-audio' then not exists (select 1 from daily_talks t where t.audio_path = o.name)
       when 'seereal' then not exists (select 1 from seereal_logs l where l.photo_path = o.name or l.audio_path = o.name)
       else not exists (select 1 from session_backups b
                         where b.user_id::text = split_part(o.name, '/', 1)
                           and b.files @> jsonb_build_array(jsonb_build_object('path', o.name)))
     end
   order by o.created_at limit greatest(1, least(p_limit, 1000))
$$;

-- ───────────────────────── 권한 정리 ─────────────────────────
-- 남의 인증 여부·쉬기 수를 알려 주던 도우미는 사용자에게서 거둔다 (security definer RPC 안에서는 그대로 쓴다)
revoke all on function public.tg_done(uuid, date) from public, anon, authenticated;
revoke all on function public.tg_rest_used(uuid, date) from public, anon, authenticated;
revoke all on function public.tg_guild_json(public.guilds) from public, anon, authenticated;
revoke all on function public.tg_grant_quest(date) from public, anon, authenticated;
revoke all on function public.seereal_expired_batch(int), public.seereal_mark_purged(uuid[]) from public, anon, authenticated;
revoke all on function public.tg_orphan_objects(int) from public, anon, authenticated;
grant execute on function public.seereal_expired_batch(int), public.seereal_mark_purged(uuid[]),
  public.tg_orphan_objects(int), public.tg_grant_quest(date) to service_role;
revoke all on function public.my_stats() from public, anon;
grant execute on function public.my_stats() to authenticated;
-- 정책·트리거가 쓰는 작은 도우미 (사용자 권한으로 돈다)
grant execute on function public.tg_is_member(), public.tg_own_path(text, uuid), public.tg_words(text) to authenticated;
revoke all on function public.tg_is_member(), public.tg_own_path(text, uuid), public.tg_words(text) from anon;

-- 장부·챌린지 표는 RPC·트리거만 쓴다 (Supabase 기본 권한이 넓어도 확실히)
revoke insert, update, delete on public.carrot_ledger, public.challenge_entries, public.challenge_groups,
  public.challenge_members, public.challenge_days, public.nudges, public.guilds, public.guild_members from anon, authenticated;
revoke all on public.profiles, public.daily_talks, public.seereal_logs, public.carrot_ledger, public.user_state,
  public.session_backups, public.challenge_entries, public.challenge_groups, public.challenge_members,
  public.challenge_days, public.nudges, public.guilds, public.guild_members from anon;

-- ───────────────────────── 크론 (pg_cron + pg_net + Vault가 있으면) ─────────────────────────
-- Vault에 tg_functions_url(https://<ref>.supabase.co/functions/v1)과 tg_cron_secret(CRON_SECRET과 같은 값)을 넣어 두면
-- 30분마다 Edge Function cron(task=cleanup)을 부른다. 비밀값은 실행할 때 Vault에서 읽는다(저장소에 없음).
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron')
     and exists (select 1 from pg_extension where extname = 'pg_net')
     and to_regclass('vault.decrypted_secrets') is not null then
    if exists (select 1 from vault.decrypted_secrets where name = 'tg_functions_url')
       and exists (select 1 from vault.decrypted_secrets where name = 'tg_cron_secret') then
      perform cron.unschedule(jobid) from cron.job where jobname = 'tg-cleanup';
      perform cron.schedule('tg-cleanup', '17,47 * * * *', $c$
        select net.http_post(
          url := (select decrypted_secret from vault.decrypted_secrets where name = 'tg_functions_url') || '/cron',
          headers := jsonb_build_object('content-type', 'application/json',
                     'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'tg_cron_secret')),
          body := '{"task":"cleanup"}'::jsonb)
      $c$);
    end if;
  end if;
exception when others then
  raise notice 'tg-cleanup 크론 예약 건너뜀: %', sqlerrm;
end $$;


commit;

select '1번 완료' as 결과, count(*) as 표_개수 from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE';
