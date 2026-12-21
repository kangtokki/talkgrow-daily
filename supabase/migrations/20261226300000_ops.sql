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
