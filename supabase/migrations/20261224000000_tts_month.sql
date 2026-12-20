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
