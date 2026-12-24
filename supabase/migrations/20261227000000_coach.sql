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
