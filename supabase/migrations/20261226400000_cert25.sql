-- v199 앱 기준에 맞춤: 데일리 인증은 1분 이상 + 25단어 이상(예전 15).
-- 앱은 한국어로 말한 구간을 영어로 바꿔 센다(koMix). 서버는 번역을 못 하니 한글 어절 하나를 영어 한 단어로 센다(앱보다 약간 보수적).
create or replace function public.tg_words(t text) returns int
language sql immutable as $$
  select case when t is null then 0 else least(2000, (select count(*) from regexp_matches(t, '[A-Za-z'']+|[가-힣]+', 'g'))::int) end
$$;

-- 인증 기준 바꾸기: 생성 열은 식을 바꿀 수 없어서 지우고 다시 만든다 (이 열을 쓰는 곳은 함수 본문뿐이라 이름만 같으면 그대로 돈다)
alter table public.daily_talks drop column if exists certified;
alter table public.daily_talks add column certified boolean generated always as (mode >= 60 and words >= 25) stored;
create index if not exists talks_cert_day on public.daily_talks (user_id, day) where certified;
