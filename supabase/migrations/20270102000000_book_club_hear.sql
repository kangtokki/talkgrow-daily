-- 원서읽기 녹음을 같은 방 멤버가 같이 듣기 (은진님 결정 2027-01-02, R-163)
-- ※ 이미 있는 함수 하나(tg_club_can_hear)를 바꾼다. 은진님 확인을 받은 뒤 적용한다 (docs/redesign-v2/RELAY.md '은진님 확인 대기').
-- 적용하기 전에는 앱이 club_hear()를 못 찾아서 '녹음 완료'만 보이고, 녹음은 지금처럼 올린 사람만 듣는다.
-- 적용한 뒤에도 파일 이름이 'r-'로 시작하는 것만 같이 듣는다. 앱은 '같은 방 멤버가 들을 수 있어'라고 알린 화면에서 한 녹음만 그 이름으로 올린다.
-- 되돌리기: 20270101010000의 tg_club_can_hear를 다시 넣고 drop function public.club_hear();
create or replace function public.tg_club_can_hear(p_name text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select split_part(p_name, '/', 3) like 'r-%' and exists (select 1 from book_club_entries e where e.audio_path = p_name
    and tg_club_in(e.club_id, auth.uid()) and tg_club_in(e.club_id, e.user_id) and not tg_blocked_with(e.user_id))
$$;
-- 앱이 같이 듣기가 켜졌는지 묻는다
create or replace function public.club_hear() returns boolean
language sql immutable set search_path = public, pg_temp as $$ select true $$;
revoke all on function public.club_hear() from public, anon, authenticated;
grant execute on function public.club_hear() to authenticated;
