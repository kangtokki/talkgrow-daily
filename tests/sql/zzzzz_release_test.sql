-- 출시 준비(20261226*) 테스트: 서버 받아쓰기 한도 · 차단 · 신고·자동 숨김 · 정지 · 반응 · 친구 페이지 · 운영
\set ON_ERROR_STOP 1
\set a 'bbbb0001-0000-0000-0000-000000000000'
\set b 'bbbb0002-0000-0000-0000-000000000000'
\set c 'bbbb0003-0000-0000-0000-000000000000'
\set d 'bbbb0004-0000-0000-0000-000000000000'
reset role;
insert into auth.users (id) values (:'a'), (:'b'), (:'c'), (:'d');

-- ───── 1) 받아쓰기 한도 ─────
set role service_role;
select tg_assert(stt_reserve(:'a', '2026-12-21', 60, 100, 1000, 5000) = 'ok', '받아쓰기 1분 잡기');
select tg_assert(stt_reserve(:'a', '2026-12-21', 60, 100, 1000, 5000) = 'limit', '한 사람 하루 상한');
select tg_assert(stt_reserve(:'b', '2026-12-21', 950, 2000, 1000, 5000) = 'busy', '서비스 하루 상한');
select tg_assert(stt_reserve(:'b', '2026-12-22', 4950, 9000, 9000, 5000) = 'month', '서비스 이번 달 상한');
select stt_refund(:'a', '2026-12-21', 60);
select tg_assert((select secs from stt_usage where user_id = :'a' and day = '2026-12-21') = 0, '실패하면 초를 돌려준다');
reset role; set role authenticated; set request.jwt.claim.is_anonymous = 'false'; set request.jwt.claim.sub = :'a';
do $$ begin perform stt_reserve('bbbb0001-0000-0000-0000-000000000000', '2026-12-21', 1, 9, 9, 9); raise exception 'ASSERT FAILED: 앱이 한도를 직접 잡음';
exception when insufficient_privilege then raise notice 'ok - 앱은 받아쓰기 한도를 직접 못 잡는다'; end $$;
select tg_assert((my_stt_today()->>'cap')::int = 1200, '내 오늘 받아쓰기 사용량을 본다');

-- ───── 글 준비 ─────
insert into profiles (user_id, nickname) values (:'a', 'A');
insert into daily_talks (client_id, mode, secs, transcript, shared) values ('ta', 60, 60, repeat('hello ', 30), true);
insert into seereal_logs (client_id, photo_path) values ('sa', :'a' || '/sa.webp');
set request.jwt.claim.sub = :'b'; insert into profiles (user_id, nickname) values (:'b', 'B');
set request.jwt.claim.sub = :'c'; insert into profiles (user_id, nickname) values (:'c', 'C');
set request.jwt.claim.sub = :'d'; insert into profiles (user_id, nickname) values (:'d', 'D');
reset role;
select id as ta from daily_talks where client_id = 'ta' \gset
select id as sa from seereal_logs where client_id = 'sa' \gset
set role authenticated;

-- ───── 2) 차단 ─────
set request.jwt.claim.sub = :'b';
select tg_assert((select count(*) from daily_talks where id = :'ta') = 1, '차단 전에는 A의 공유 글이 보인다');
select tg_assert(block_user(:'a', true), 'B가 A를 차단');
select tg_assert((select count(*) from daily_talks where id = :'ta') = 0, '차단하면 A의 공유 글이 안 보인다');
select tg_assert((select count(*) from seereal_logs where id = :'sa') = 0, '차단하면 A의 시리얼로그가 안 보인다');
select tg_assert((select count(*) from profiles where user_id = :'a') = 0, '차단하면 A의 프로필이 안 보인다');
select tg_assert(jsonb_array_length(my_blocks()) = 1 and my_blocks()->0->>'nickname' = 'A', '차단 목록에 닉네임이 나온다');
set request.jwt.claim.sub = :'a';
select tg_assert((select count(*) from profiles where user_id = :'b') = 0, '차단당한 쪽에서도 서로 안 보인다');
select tg_assert((select count(*) from blocks) = 0, '누가 나를 차단했는지는 안 보인다');
reset role; insert into nudges (from_user, to_user, day) select :'c', :'d', tg_today();
do $$ begin
  insert into nudges (from_user, to_user, day) values ('bbbb0001-0000-0000-0000-000000000000', 'bbbb0002-0000-0000-0000-000000000000', tg_today());
  raise exception 'ASSERT FAILED: 차단 사이에 콕';
exception when others then if sqlerrm <> 'blocked' then raise; end if; raise notice 'ok - 차단한 사이에는 콕 찌르기가 안 된다'; end $$;
set role authenticated; set request.jwt.claim.sub = :'b';
select block_user(:'a', false);
select tg_assert((select count(*) from daily_talks where id = :'ta') = 1, '차단을 풀면 다시 보인다');

-- ───── 3) 신고 · 자동 숨김 ─────
select tg_assert((report('talk', :'ta', 'spam'))->>'hidden' = 'false', '신고 1건');
select tg_assert((report('talk', :'ta', 'spam'))->>'reported' = 'true', '같은 사람이 다시 신고해도 된다');
select tg_assert((select count(*) from reports) = 1, '같은 신고는 한 건으로');
set request.jwt.claim.sub = :'a';
do $$ begin perform report('talk', (select id::text from daily_talks where client_id = 'ta'), 'spam'); raise exception 'ASSERT FAILED: 내 글 신고';
exception when others then if sqlerrm <> 'own' then raise; end if; raise notice 'ok - 내 글은 신고할 수 없다'; end $$;
do $$ begin perform report('talk', 'not-a-uuid', 'spam'); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'not_found' then raise; end if; raise notice 'ok - 없는 대상은 not_found'; end $$;
set request.jwt.claim.sub = :'c'; select report('talk', :'ta', 'abuse', 'rude words');
set request.jwt.claim.sub = :'d';
select tg_assert((report('talk', :'ta', 'abuse'))->>'hidden' = 'true', '서로 다른 3명이 신고하면 자동으로 숨긴다');
select tg_assert((select count(*) from daily_talks where id = :'ta') = 0, '숨긴 글은 남에게 안 보인다');
set request.jwt.claim.sub = :'a';
select tg_assert((select count(*) from daily_talks where id = :'ta') = 1, '숨겨도 내 글은 내가 본다');
update daily_talks set hidden_at = null, shared = true where id = :'ta';
reset role;
select tg_assert((select hidden_at is not null from daily_talks where id = :'ta'), '사용자는 숨김을 스스로 못 푼다');
set role authenticated; set request.jwt.claim.sub = :'c';
select tg_assert((select count(*) from reports) = 1, '신고는 내 것만 보인다');
reset role; set request.jwt.claim.is_anonymous = 'true'; set role authenticated; set request.jwt.claim.sub = :'c';
do $$ begin perform report('seereal', (select id::text from seereal_logs where client_id = 'sa'), 'spam'); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'auth' then raise; end if; raise notice 'ok - 익명 계정은 신고 기능을 못 쓴다'; end $$;
set request.jwt.claim.is_anonymous = 'false';

-- ───── 4) 운영자: 신고 목록 · 조치 · 정지 ─────
reset role; set role service_role;
select tg_assert(jsonb_array_length(mod_queue()) = 1 and (mod_queue()->0->>'reports')::int = 3, '운영자 신고 목록: 대상별로 묶임');
select tg_assert(mod_queue()->0->'content'->>'text' like 'hello%', '신고 목록에 글 내용이 보인다');
select tg_assert(mod_action('talk', :'ta', false) = 3, '기각하면 되살리고 신고 3건을 닫는다');
select tg_assert((select hidden_at is null from daily_talks where id = :'ta'), '되살렸다');
select tg_assert(jsonb_array_length(mod_queue()) = 0, '처리한 신고는 목록에서 빠진다');
select tg_assert(mod_ban(:'d', 3, 'spam'), 'D 3일 정지');
reset role; set role authenticated; set request.jwt.claim.sub = :'d';
do $$ begin insert into seereal_logs (client_id) values ('sd'); raise exception 'ASSERT FAILED: 정지 중 시리얼로그';
exception when others then if sqlerrm <> 'banned' then raise; end if; raise notice 'ok - 정지 중에는 시리얼로그를 못 올린다'; end $$;
do $$ begin insert into daily_talks (client_id, mode, secs, transcript, shared) values ('td', 60, 60, repeat('hi ', 30), true); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'banned' then raise; end if; raise notice 'ok - 정지 중에는 공유를 못 한다'; end $$;
insert into daily_talks (client_id, mode, secs, transcript) values ('td2', 60, 60, repeat('hi ', 30));
select tg_assert((select certified from daily_talks where client_id = 'td2'), '정지 중에도 내 말하기 인증은 된다');
reset role; set role service_role; select mod_ban(:'d', 0);

-- ───── 5) 반응 · 친구 페이지 ─────
reset role; set role authenticated; set request.jwt.claim.sub = :'b';
select tg_assert((react('talk', :'ta', 'clap'))->>'clap' = '1', '박수 1');
select tg_assert((react('talk', :'ta', 'clap'))->>'clap' = '1', '두 번 눌러도 1');
set request.jwt.claim.sub = :'c'; select react('talk', :'ta', 'fire');
select tg_assert(reaction_counts('talk', array[:'ta'::uuid]) -> :'ta' ->> 'fire' = '1', '반응 수를 한 번에');
select tg_assert(reaction_counts('talk', array[:'ta'::uuid]) -> :'ta' -> 'mine' = '["fire"]'::jsonb, '내 반응 표시');
select block_user(:'b', true);
select tg_assert(reaction_counts('talk', array[:'ta'::uuid]) -> :'ta' ->> 'clap' = '0', '차단한 사람의 반응은 안 센다');
select block_user(:'b', false);
set request.jwt.claim.sub = :'a';
do $$ begin perform react('talk', (select id from daily_talks where client_id = 'ta'), 'clap'); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'not_found' then raise; end if; raise notice 'ok - 내 글에는 반응을 못 누른다'; end $$;
set request.jwt.claim.sub = :'b';
select tg_assert((member_summary(:'a'))->>'nickname' = 'A' and (member_summary(:'a')->>'total')::int = 1, '친구 페이지: 닉네임·총 인증일');
select tg_assert(jsonb_array_length(member_summary(:'a')->'monthDays') = 1, '친구 페이지: 이번 달 잔디');
select block_user(:'a', true);
do $$ begin perform member_summary('bbbb0001-0000-0000-0000-000000000000'); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'not_found' then raise; end if; raise notice 'ok - 차단한 사람의 페이지는 안 열린다'; end $$;
select block_user(:'a', false);
set request.jwt.claim.sub = :'a'; delete from daily_talks where client_id = 'ta';
reset role;
select tg_assert((select count(*) from reactions) = 0, '글을 지우면 반응도 지워진다');

-- ───── 6) 운영: 사용량 · 경고 한 번 · 수료 뱃지 ─────
set role service_role;
select tg_assert((ops_usage('2026-12-21')->'stt'->>'todaySecs')::int = 0, '운영 사용량: 받아쓰기');
select tg_assert(ops_alert_once('2026-12-21', 'tts80'), '경고 처음');
select tg_assert(not ops_alert_once('2026-12-21', 'tts80'), '같은 날 같은 경고는 한 번만');
select tg_assert(ops_issue_cohort('book-3', '원서읽기 3기 수료', 'BOOK CLUB · 3RD', 'BC3', array[:'a', :'b']::uuid[]) = 2, '수료 뱃지 2명 발급');
select tg_assert(ops_issue_cohort('book-3', '원서읽기 3기 수료', 'BOOK CLUB · 3RD', 'BC3', array[:'a']::uuid[]) = 0, '다시 해도 중복 없음');
reset role; set role authenticated; set request.jwt.claim.sub = :'c';
select tg_assert((select count(*) from user_badges) = 2, '정식 계정은 다른 사람 뱃지를 본다');
select tg_assert((select serial from user_badges where user_id = :'b') = 'TG-BC3-002', '수료 번호');
do $$ begin perform ops_usage(null); raise exception 'ASSERT FAILED';
exception when insufficient_privilege then raise notice 'ok - 앱은 운영 함수를 못 부른다'; end $$;
reset role;
select 'ALL RELEASE TESTS PASSED';

-- ───── 7) 인증 25단어 (v199) · 한글 어절도 센다 ─────
set role authenticated; set request.jwt.claim.is_anonymous = 'false'; set request.jwt.claim.sub = :'c';
insert into daily_talks (client_id, mode, secs, transcript) values ('w24', 60, 60, repeat('word ', 24)), ('w25', 60, 60, repeat('word ', 20) || '집에서 쉬었어 배달 음식 먹었어');
select tg_assert(not (select certified from daily_talks where client_id = 'w24'), '24단어는 인증 아님');
select tg_assert((select certified from daily_talks where client_id = 'w25'), '영어 20 + 한글 어절 5 = 25단어 인증');
reset role;
select 'ALL CERT25 TESTS PASSED';
