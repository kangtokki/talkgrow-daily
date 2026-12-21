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
