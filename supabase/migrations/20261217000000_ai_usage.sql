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
