-- 길드(고정 방) 테스트
\set ON_ERROR_STOP 1
\set g1 'cccccccc-0000-0000-0000-000000000001'
\set g2 'cccccccc-0000-0000-0000-000000000002'
\set g3 'cccccccc-0000-0000-0000-000000000003'
\set g4 'cccccccc-0000-0000-0000-000000000004'
insert into auth.users (id) values (:'g1'), (:'g2'), (:'g3'), (:'g4');
insert into profiles (user_id, nickname) values (:'g1', 'Owner'), (:'g2', 'Mate'), (:'g3', 'Third');

set role authenticated; set request.jwt.claim.sub = :'g1';
select (guild_create('OPIc AL 도전반', 'OPIc', 'AL', 3, '{"daily":true,"room":2,"pick":true}', '매일 1분'))->>'code' as code \gset
select tg_assert(:'code' ~ '^[A-HJ-NP-Z2-9]{6}$', '초대 코드 6자리 (헷갈리는 글자 없음)');
select tg_assert((guild_mine()->0->>'isOwner')::boolean and (guild_mine()->0->>'count')::int = 1, '만든 사람이 방장 · 1명');
select id as gid from guilds \gset

set request.jwt.claim.sub = :'g2';
select tg_assert((select count(*) from guilds) = 0, '들어가기 전엔 길드가 안 보인다');
select tg_assert((guild_join(lower(' ' || :'code' || ' '))->>'count')::int = 2, '코드로 들어가기 (소문자·공백 무시)');
select tg_assert((guild_join(:'code')->>'count')::int = 2, '두 번 들어가도 한 번');
do $$ begin perform guild_join('ZZZZZZ'); raise exception 'ASSERT FAILED: 없는 코드';
exception when others then if sqlerrm <> 'guild_not_found' then raise; end if; raise notice 'ok - 없는 코드는 guild_not_found'; end $$;
do $$ begin perform guild_update((select id from guilds limit 1), '{"name":"hack"}'); raise exception 'ASSERT FAILED: 멤버가 설정 바꿈';
exception when others then if sqlerrm <> 'not_owner' then raise; end if; raise notice 'ok - 설정은 방장만'; end $$;
select tg_assert(jsonb_array_length(guild_board(:'gid')->'members') = 2, '길드 보드 2명');
select tg_assert(poke(:'g1'), '길드원 콕 찌르기 (랜덤 그룹 아니어도)');

set request.jwt.claim.sub = :'g3';
select guild_join(:'code');
reset role;
-- 정원 초과는 코드를 아는 사람 기준으로 다시 확인
select set_config('tg.code', (select code from guilds where id = :'gid'), false);
set role authenticated; set request.jwt.claim.sub = :'g4';
do $$ begin perform guild_join(current_setting('tg.code')); raise exception 'ASSERT FAILED: 정원 초과';
exception when others then if sqlerrm <> 'guild_full' then raise; end if; raise notice 'ok - 정원 3명이 차면 guild_full'; end $$;

-- 방장: 정원보다 적게는 못 줄임, 코드 새로, 내보내기
set request.jwt.claim.sub = :'g1';
do $$ begin perform guild_update((select id from guilds limit 1), '{"cap":2}'); raise exception 'ASSERT FAILED: 정원을 인원보다 줄임';
exception when others then if sqlerrm <> 'cap_below_members' then raise; end if; raise notice 'ok - 정원은 지금 인원보다 못 줄인다'; end $$;
select tg_assert((guild_update(:'gid', '{"cap":6,"intro":"주 3회 보이스룸"}')->>'cap')::int = 6, '방장이 정원·소개 수정');
select tg_assert(guild_new_code(:'gid') <> :'code', '초대 코드 새로 만들기');
select tg_assert(guild_kick(:'gid', :'g3'), '방장이 내보내기');
select tg_assert((guild_mine()->0->>'count')::int = 2, '내보낸 뒤 2명');

-- 길드원끼리 'group' 시리얼로그
insert into seereal_logs (client_id, visibility) values ('gsr1', 'group');
set request.jwt.claim.sub = :'g2';
select tg_assert((select count(*) from seereal_logs where client_id = 'gsr1') = 1, '길드원은 group 시리얼로그를 본다');
set request.jwt.claim.sub = :'g3';
select tg_assert((select count(*) from seereal_logs where client_id = 'gsr1') = 0, '내보낸 사람은 못 본다');

-- 방장이 나가면 다음 사람이 방장, 마지막 사람이 나가면 길드 삭제
set request.jwt.claim.sub = :'g1';
select tg_assert((guild_leave(:'gid')->>'deleted')::boolean = false, '방장 나가기');
set request.jwt.claim.sub = :'g2';
select tg_assert((guild_mine()->0->>'isOwner')::boolean, '남은 사람이 방장');
select tg_assert((guild_leave(:'gid')->>'deleted')::boolean, '마지막 사람이 나가면 길드 삭제');
reset role;
select tg_assert(not exists (select 1 from guilds where id = :'gid'), '길드 행도 지워짐');

-- 한 사람 길드 3개까지
set role authenticated; set request.jwt.claim.sub = :'g4';
select guild_create('A'), guild_create('B'), guild_create('C');
do $$ begin perform guild_create('D'); raise exception 'ASSERT FAILED: 길드 4개';
exception when others then if sqlerrm <> 'guild_limit' then raise; end if; raise notice 'ok - 길드는 3개까지'; end $$;
reset role;
-- 계정 삭제: 방장 길드는 넘기고 지운다
set role authenticated; set request.jwt.claim.sub = :'g4';
select set_config('tg.c2', (guild_mine()->0->>'code'), false);
set request.jwt.claim.sub = :'g2';
select guild_join(current_setting('tg.c2'));
reset role; set role service_role;
select tg_assert(tg_guild_handover(:'g4') = 3, '방장 길드 3개 처리');
reset role;
delete from auth.users where id = :'g4';
select tg_assert((select count(*) from guilds) = 1 and (select owner_id from guilds) = :'g2', '멤버 있던 길드는 남은 사람이 방장으로 남는다');
select 'ALL GUILD TESTS PASSED' as result;
