-- 원서읽기 방 테스트 (BOOKCLUB.md 6번 "막혀야 하는 것" 포함)
\set ON_ERROR_STOP 1
\set o  'dddddddd-0000-0000-0000-000000000001'
\set a  'dddddddd-0000-0000-0000-000000000002'
\set b  'dddddddd-0000-0000-0000-000000000003'
\set x  'dddddddd-0000-0000-0000-000000000004'
insert into auth.users (id) values (:'o'), (:'a'), (:'b'), (:'x');
insert into profiles (user_id, nickname) values (:'o', 'Host'), (:'a', 'Ann'), (:'b', 'Ben'), (:'x', 'Xen');
-- 시험하는 동안만 오늘을 바꾼다
create or replace function public.tg_today() returns date language sql stable set search_path = public as $$ select coalesce(nullif(current_setting('tg.today', true), '')::date, (now() at time zone 'Asia/Seoul')::date) $$;
create or replace function pg_temp.fails(q text, why text, msg text) returns void language plpgsql as $$
begin execute q; raise exception 'ASSERT FAILED: %', msg;
exception when others then if sqlerrm <> why and not (why = 'denied' and sqlstate = '42501') then raise exception 'ASSERT FAILED: % (%)', msg, sqlerrm; end if; raise notice 'ok - %', msg; end $$;

select club_create(:'o', '시험 방', 'A Book', 'Someone', 208, '2027-01-04', 20, 3) as code \gset
select club_create(:'x', '다른 방', 'B Book', 'Other', 40, '2027-01-04', 20, 3) as code2 \gset
select id as cid from book_clubs where code = :'code' \gset
select id as cid2 from book_clubs where code = :'code2' \gset
select tg_assert((select string_agg(pages, ',' order by day_no) from book_club_plan where club_id = :'cid' and day_no in (1, 12, 13, 20)) = '1–10,111–120,121–131,198–208', '208쪽 초안: 10쪽 × 12일, 11쪽 × 8일');
select tg_assert((select on_date from book_club_plan where club_id = :'cid' and day_no = 20) = '2027-01-29' and (select on_date from book_club_plan where club_id = :'cid' and day_no = 6) = '2027-01-11', '평일만: Day 6 = 1/11, Day 20 = 1/29');

set role authenticated; set tg.today = '2027-01-04';
set request.jwt.claim.sub = :'a';
select tg_assert(club_get() is null, '들어가기 전에는 방이 없다');
select pg_temp.fails(format('select club_get(%L)', :'cid'), 'not_member', '멤버가 아니면 못 읽는다');
select pg_temp.fails('select * from book_club_entries', 'denied', '표를 직접 못 읽는다');
select pg_temp.fails('insert into book_club_members (club_id, user_id) values (gen_random_uuid(), gen_random_uuid())', 'denied', '표에 직접 못 쓴다');
select pg_temp.fails(format('select club_create(%L, %L, %L, %L, 10, %L)', :'a', 'h', 'h', 'h', '2027-01-04'), 'denied', '방 만들기는 운영자만');
select tg_assert((club_peek(:'code')->>'member')::boolean = false and club_peek(:'code')->>'book' = 'A Book' and not club_peek(:'code') ? 'members', '초대 장에는 책 정보만');
select pg_temp.fails('select club_join(''ZZZZZZ'')', 'club_not_found', '틀린 코드');
set request.jwt.claim.is_anonymous = 'true';
select pg_temp.fails(format('select club_join(%L)', :'code'), 'auth', '로그인 안 한 사람은 못 들어온다');
set request.jwt.claim.is_anonymous = 'false';
select tg_assert(club_join(lower(' ' || :'code')) = :'cid', '코드로 들어가기 (소문자·공백)');
select tg_assert(club_join(:'code') = :'cid', '두 번 눌러도 한 번');
set request.jwt.claim.sub = :'b'; select club_join(:'code') is not null as j \gset
set request.jwt.claim.sub = :'x';
select pg_temp.fails(format('select club_join(%L)', :'code'), 'club_full', '정원 3명이 차면 못 들어온다');

-- 인증
set request.jwt.claim.sub = :'a';
\set e '{"pages":"1–10","exprs":[{"en":"on edge","ko":"불안한","ex":"I was on edge.","exKo":"불안했어","memo":"","evil":"x"},{"en":"put off","ko":"미루다"},{"en":"<b>hi</b>","ko":"안녕"}],"sentence":"We kept the window open.","sentence_ko":"창문을 열어 두었다."}'
select club_entry_save(:'cid', 1, :'e') as t1 \gset
select tg_assert(club_get()->'entries'->0->'exprs'->2->>'en' = '<b>hi</b>' and jsonb_array_length(club_get()->'entries'->0->'exprs') = 3, '표현 3개, 글자 그대로');
select tg_assert(not (club_get()->'entries'->0->'exprs'->0) ? 'evil', '모르는 칸은 버린다');
select tg_assert(club_entry_save(:'cid', 1, jsonb_set(:'e'::jsonb, '{thought}', to_jsonb(repeat('가', 2000)))) = :t1, '고쳐도 처음 올린 때는 그대로 · 생각 2,000자');
select tg_assert(jsonb_array_length(club_get()->'entries') = 1, '같은 날은 하나');
select pg_temp.fails(format('select club_entry_save(%L, 2, %L)', :'cid', :'e'), 'too_early', '아직 안 온 날은 못 올린다');
select pg_temp.fails(format('select club_entry_save(%L, 21, %L)', :'cid', :'e'), 'bad_input', 'Day 21은 없다');
select pg_temp.fails(format('select club_entry_save(%L, 1, %L)', :'cid2', :'e'), 'not_member', '다른 방에는 못 올린다');
select pg_temp.fails(format('select club_entry_save(%L, 1, %L)', :'cid', jsonb_set(:'e'::jsonb, '{thought}', to_jsonb(repeat('가', 2001)))), 'bad_input', '2,001자는 안 된다');
select pg_temp.fails(format('select club_entry_save(%L, 1, %L)', :'cid', jsonb_set(:'e'::jsonb, '{exprs}', '[]')), 'bad_input', '표현은 하나 이상');
select pg_temp.fails(format('select club_entry_save(%L, 1, %L)', :'cid', jsonb_set(:'e'::jsonb, '{exprs}', (select jsonb_agg('{"en":"a","ko":"b"}'::jsonb) from generate_series(1, 6)))), 'bad_input', '표현은 다섯 개까지');
select pg_temp.fails(format('select club_entry_save(%L, 1, %L)', :'cid', :'e'::jsonb - 'sentence_ko'), 'bad_input', '문장 뜻이 없으면 안 된다');

-- 녹음
insert into storage.objects (bucket_id, name) values ('club-audio', :'a' || '/c/1.webm');
select pg_temp.fails(format('insert into storage.objects (bucket_id, name) values (''club-audio'', %L)', :'b' || '/c/1.webm'), 'denied', '남의 폴더에 못 올린다');
select pg_temp.fails(format('select club_entry_save(%L, 1, %L)', :'cid', :'e'::jsonb || jsonb_build_object('audio_path', :'b' || '/c/1.webm', 'audio_secs', 5)), 'bad_path', '남의 파일을 걸 수 없다');
select pg_temp.fails(format('select club_entry_save(%L, 1, %L)', :'cid', :'e'::jsonb || jsonb_build_object('audio_path', :'a' || '/c/none.webm', 'audio_secs', 5)), 'bad_path', '없는 파일을 걸 수 없다');
set request.jwt.claim.sub = :'b';
select tg_assert((select count(*) from storage.objects where bucket_id = 'club-audio') = 0, '인증에 걸기 전 파일은 남이 못 듣는다');
set request.jwt.claim.sub = :'a';
select club_entry_save(:'cid', 1, :'e'::jsonb || jsonb_build_object('audio_path', :'a' || '/c/1.webm', 'audio_secs', 33.4)) = :t1 as same \gset
set request.jwt.claim.sub = :'b';
select tg_assert((select count(*) from storage.objects where bucket_id = 'club-audio') = 0 and (club_get()->'entries'->0->>'audio_secs')::int = 33, '안내 없이 한 녹음(r- 아님)은 같은 방도 못 듣고, 녹음했다는 것만 안다');
select tg_assert(club_hear(), '앱이 같이 듣기가 켜졌는지 안다');
select tg_assert(not club_get()->'club' ? 'code', '멤버에게 초대 코드는 안 준다');
with d as (delete from storage.objects where bucket_id = 'club-audio' returning 1) select tg_assert((select count(*) from d) = 0, '남의 녹음은 못 지운다');
set request.jwt.claim.sub = :'x';
select tg_assert((select count(*) from storage.objects where bucket_id = 'club-audio') = 0, '다른 방 사람은 못 듣는다');
select pg_temp.fails(format('select club_get(%L)', :'cid'), 'not_member', '다른 방 사람은 못 읽는다');
select pg_temp.fails(format('select club_clap(%L, %L, 1)', :'cid', :'a'), 'not_member', '다른 방 사람은 박수도 못 친다');

set request.jwt.claim.sub = :'a';
select tg_assert((select count(*) from storage.objects where bucket_id = 'club-audio') = 1, '올린 사람은 듣는다');

-- 같이 듣기 (20270102000000, R-163): 이름이 r-로 시작하고 인증에 걸린 녹음만 같은 방 멤버가 듣는다
insert into storage.objects (bucket_id, name) values ('club-audio', :'a' || '/c/r-1.webm'), ('club-audio', :'a' || '/c/r-none.webm');
select club_entry_save(:'cid', 1, :'e'::jsonb || jsonb_build_object('audio_path', :'a' || '/c/r-1.webm', 'audio_secs', 33.4)) = :t1 as same \gset
set request.jwt.claim.sub = :'b';
select tg_assert((select string_agg(name, ',') from storage.objects where bucket_id = 'club-audio') = :'a' || '/c/r-1.webm', '같은 방 멤버는 인증에 걸린 r- 녹음만 듣는다');
with d as (delete from storage.objects where bucket_id = 'club-audio' returning 1) select tg_assert((select count(*) from d) = 0, '들을 수 있어도 지우지는 못한다');
select block_user(:'a', true);
select tg_assert((select count(*) from storage.objects where bucket_id = 'club-audio') = 0, '차단하면 같이 듣기도 안 된다');
select block_user(:'a', false);
set request.jwt.claim.sub = :'x';
select tg_assert((select count(*) from storage.objects where bucket_id = 'club-audio') = 0, '다른 방 사람은 r- 녹음도 못 듣는다');
set request.jwt.claim.sub = :'o';
select tg_assert((select count(*) from storage.objects where bucket_id = 'club-audio') = 1, '방장도 같은 방 녹음을 듣는다');

-- 박수, 남의 인증
set request.jwt.claim.sub = :'b';
select club_clap(:'cid', :'a', 1), club_clap(:'cid', :'a', 1);
select tg_assert((club_get()->'entries'->0->>'claps')::int = 1 and (club_get()->'entries'->0->>'clapped')::boolean, '박수는 한 번');
select club_clap(:'cid', :'a', 1, false);
select tg_assert((club_get()->'entries'->0->>'claps')::int = 0, '박수 되돌리기');
select tg_assert(club_entry_delete(:'cid', 1) = false, '남의 인증은 못 지운다 (함수)');
select tg_assert(jsonb_array_length(club_get()->'entries') = 1, '남의 인증은 못 지운다');
select pg_temp.fails(format('select club_plan_save(%L, ''[{"day_no":1,"pages":"1"}]'')', :'cid'), 'not_owner', '멤버는 분량을 못 고친다');
select pg_temp.fails(format('select club_update(%L, ''{"notice":"x"}'')', :'cid'), 'not_owner', '멤버는 공지를 못 고친다');
select pg_temp.fails(format('select club_kick(%L, %L)', :'cid', :'a'), 'not_owner', '멤버는 못 내보낸다');

-- 차단하면 서로 안 보인다. 방장은 출석 때문에 본다
select block_user(:'a', true);
select tg_assert(jsonb_array_length(club_get()->'entries') = 0 and jsonb_array_length(club_get()->'members') = 2, '차단한 사람은 안 보인다');
select tg_assert((select count(*) from storage.objects where bucket_id = 'club-audio') = 0, '차단한 사람의 녹음도 못 듣는다');
select block_user(:'a', false);

-- 방장
set request.jwt.claim.sub = :'o';
select tg_assert(club_get()->'club'->>'code' = :'code' and club_get()->>'role' = 'owner', '방장은 초대 코드를 본다');
select tg_assert(club_plan_save(:'cid', '[{"day_no":6,"pages":"51–62","note":"셋째 줄까지"},{"day_no":7,"pages":"63–73"}]') = 2, '한 주치만 넣기');
select tg_assert(club_get()->'plan'->5->>'note' = '셋째 줄까지' and club_get()->'plan'->4->>'pages' = '41–50', '넣은 날만 바뀐다');
select pg_temp.fails(format('select club_plan_save(%L, ''[{"day_no":8,"pages":"1"},{"day_no":21,"pages":"1"}]'')', :'cid'), 'bad_input', '틀린 날이 섞이면 하나도 안 바뀐다');
select tg_assert(club_get()->'plan'->7->>'pages' = '71–80', '되돌아갔다');
select club_update(:'cid', '{"notice":"안녕","links":[{"name":"자료","url":"https://example.com/a"}]}');
select tg_assert(club_get()->'club'->>'notice' = '안녕' and club_get()->'club'->>'book' = 'A Book', '공지와 링크');
select pg_temp.fails(format('select club_update(%L, ''{"links":[{"name":"x","url":"javascript:alert(1)"}]}'')', :'cid'), 'bad_input', 'https 링크만');
select tg_assert(club_kick(:'cid', :'a'), '내보내기');
select tg_assert(jsonb_array_length(club_get()->'members') = 2 and jsonb_array_length(club_get()->'entries') = 0, '내보낸 사람의 글은 방에서 안 보인다');
set request.jwt.claim.sub = :'a';
select tg_assert(club_get() is null, '내보낸 사람은 방이 없다');
set request.jwt.claim.sub = :'b';
select tg_assert((select count(*) from storage.objects where bucket_id = 'club-audio') = 0, '내보낸 사람의 녹음은 남이 못 듣는다');
set request.jwt.claim.sub = :'a';
select pg_temp.fails(format('select club_get(%L)', :'cid'), 'not_member', '내보낸 사람은 다시 못 본다');
select pg_temp.fails(format('select club_join(%L)', :'code'), 'kicked', '내보낸 사람은 코드로도 못 들어온다');

-- 계정을 지울 때 앱이 먼저 지운다 (auth.js wipeClubAudio)
with d as (delete from storage.objects where bucket_id = 'club-audio' returning 1) select tg_assert((select count(*) from d) = 3, '내보낸 뒤에도 내 녹음은 내가 지운다');

-- 밀린 날과 마지막 날
set request.jwt.claim.sub = :'b'; set tg.today = '2027-01-31';
select tg_assert(club_entry_save(:'cid', 3, :'e') > 0 and club_entry_save(:'cid', 20, :'e') > 0, '1/31까지는 밀린 날도 올린다');
select tg_assert(club_entry_delete(:'cid', 3), '내 것은 지운다');
set tg.today = '2027-02-01';
select pg_temp.fails(format('select club_entry_save(%L, 20, %L)', :'cid', :'e'), 'closed', '2/1부터는 안 올라간다');
reset role;
set role anon; set request.jwt.claim.sub = '';
select pg_temp.fails('select club_get()', 'denied', 'anon은 함수도 못 부른다');
reset role;
-- 계정 삭제·내려받기·안 쓰는 파일 (20270101100000)
insert into storage.objects (bucket_id, name, created_at) values ('club-audio', :'b' || '/c/20.webm', now() - interval '3 days'), ('club-audio', :'b' || '/c/old.webm', now() - interval '3 days');
update book_club_entries set audio_path = :'b' || '/c/20.webm', audio_secs = 5 where user_id = :'b' and day_no = 20;
select tg_assert((select count(*) from tg_user_objects(:'b')) = 2, '계정을 지울 때 원서읽기 녹음도 지운다');
select tg_assert((select string_agg(name, ',') from tg_orphan_objects() where bucket_id = 'club-audio') = :'b' || '/c/old.webm', '안 쓰는 녹음만 치운다');
set request.jwt.claim.sub = :'b';
select tg_assert(jsonb_array_length(my_export()->'bookClub') = 1, '내 자료에 원서읽기 글');
-- 계정을 지우면 그 사람 글만 사라지고 방은 남는다
delete from auth.users where id in (:'b', :'o');
select tg_assert((select owner_id is null from book_clubs where id = :'cid') and not exists (select 1 from book_club_entries where user_id = :'b'), '방장이 계정을 지워도 방은 남는다');
reset tg.today;
create or replace function public.tg_today() returns date language sql stable set search_path = public as $$ select (now() at time zone 'Asia/Seoul')::date $$;
select 'ALL BOOK CLUB TESTS PASSED' as result;
