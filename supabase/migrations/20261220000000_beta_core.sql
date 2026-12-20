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
