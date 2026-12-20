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
