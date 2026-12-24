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
