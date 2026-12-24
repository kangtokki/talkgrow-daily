-- 베타 서버 SQL 테스트. tests/sql/run.sh가 빈 Postgres에 shim → 마이그레이션 → 이 파일 순서로 돌린다.
\set ON_ERROR_STOP 1
\set u1 '11111111-1111-1111-1111-111111111111'
\set u2 '22222222-2222-2222-2222-222222222222'
\set u3 '33333333-3333-3333-3333-333333333333'
insert into auth.users (id) select ('0000000' || g || '-0000-0000-0000-000000000000')::uuid from generate_series(1, 9) g;
insert into auth.users (id) values (:'u1'), (:'u2'), (:'u3');

-- ───── 데일리 1분 말하기 · 당근 ─────
set role authenticated; set request.jwt.claim.sub = :'u1';
insert into profiles (user_id, nickname) values (:'u1', 'EJ');
insert into daily_talks (client_id, mode, secs, words, transcript, day) values ('s1', 60, 60, 99, repeat('word ', 30), '2020-01-01');
select tg_assert((select words from daily_talks where client_id = 's1') = 30, '단어 수는 서버가 받아쓰기에서 센다 (보낸 99 무시)');
select tg_assert((select day from daily_talks where client_id = 's1') = tg_today(), '날짜는 서버가 정한다 (지난 날짜로 못 넣음)');
select tg_assert((my_carrots()->>'balance')::int = 1, '1분 인증 → 당근 1');
insert into daily_talks (client_id, mode, secs, words, transcript) values ('s2', 120, 118, 40, repeat('word ', 40));
select tg_assert((my_carrots()->>'balance')::int = 2, '같은 날 2분 → 그날 당근 2 (하루 한 줄)');
insert into daily_talks (client_id, mode, secs, words, transcript) values ('s3', 60, 60, 50, repeat('word ', 5));
select tg_assert((select certified from daily_talks where client_id = 's3') = false, '15단어 미만은 인증 아님');
reset role; select tg_assert(tg_done(:'u1', tg_today()), 'tg_done = 오늘 인증'); set role authenticated;
do $$ begin
  insert into carrot_ledger (user_id, day, kind, amount, ref_key) values (auth.uid(), tg_today(), 'admin', 100, 'hack');
  raise exception 'ASSERT FAILED: 장부에 직접 쓰기가 됨';
exception when insufficient_privilege then raise notice 'ok - 클라이언트는 장부에 못 쓴다'; end $$;

set request.jwt.claim.sub = :'u2';
select tg_assert((select count(*) from daily_talks) = 0, '남의 말하기는 안 보인다');
reset role; update daily_talks set shared = true where client_id = 's1';
set role authenticated; set request.jwt.claim.sub = :'u2';
select tg_assert((select count(*) from daily_talks) = 1, 'shared=true면 보인다');

-- ───── 시리얼로그 · 하루 5장(PRO) · 장마다 당근 ─────
reset role; insert into profiles (user_id, plan, pro_until) values (:'u1', 'pro', now() + interval '30 days')
  on conflict (user_id) do update set plan = 'pro', pro_until = now() + interval '30 days';
set role authenticated; set request.jwt.claim.sub = :'u1';
insert into storage.objects (bucket_id, name) values ('seereal', :'u1' || '/sr1-voice.webm');
insert into seereal_logs (client_id, voice, src, photo_path, audio_path, transcript) values ('sr1', 'mine', 'live', :'u1' || '/sr1.webp', :'u1' || '/sr1-voice.webm', 'my coffee this morning');
insert into seereal_logs (client_id) select 'sr' || g from generate_series(2, 5) g;
select tg_assert((my_carrots()->>'balance')::int = 2 + 1 + 1, '시리얼로그 5장 → 그날 첫 장만 +1, 내 목소리 보너스 +1');
do $$ begin
  insert into seereal_logs (client_id) values ('sr6');
  raise exception 'ASSERT FAILED: 6번째가 들어감';
exception when others then
  if sqlerrm <> 'sr_limit' then raise; end if; raise notice 'ok - 하루 5장 넘으면 sr_limit'; end $$;
select tg_assert((select bool_and(expires_at = created_at + interval '24 hours') from seereal_logs), 'expires_at = 올린 시각 + 24시간');

set request.jwt.claim.sub = :'u2';
select tg_assert((select count(*) from seereal_logs) = 5, '공개 시리얼로그 5장은 남도 본다');

-- 2장을 25시간 전으로 돌린다 (테스트용으로 트리거를 끈다)
reset role; set session_replication_role = replica;
update seereal_logs set created_at = now() - interval '9 days', expires_at = now() - interval '8 days' where client_id in ('sr1', 'sr2'); -- 백업이 없으면 7일 지난 것만 정리
set session_replication_role = origin;
insert into storage.objects (bucket_id, name, owner) values ('seereal', :'u1' || '/sr1.webp', :'u1'), ('seereal', :'u1' || '/sr3.webp', :'u1');
update seereal_logs set photo_path = :'u1' || '/sr3.webp' where client_id = 'sr3';

set role authenticated; set request.jwt.claim.sub = :'u2';
select tg_assert((select count(*) from seereal_logs) = 3, '24시간 지난 2장은 남에게 안 보인다');
select tg_assert((select count(*) from storage.objects where bucket_id = 'seereal') = 1, '파일도 살아 있는 로그 것만 보인다');
set request.jwt.claim.sub = :'u1';
select tg_assert((select count(*) from seereal_logs) = 5, '내 히스토리는 만료 뒤에도 남는다');

reset role; set role service_role;
select tg_assert((select count(*) from seereal_expired_batch(100)) = 2, '만료 대상 2장');
select tg_assert(seereal_mark_purged(array(select id from seereal_expired_batch(100))) = 2, '만료 정리 2장');
select tg_assert((select count(*) from seereal_expired_batch(100)) = 0, '정리 후 대상 없음');
reset role; set role authenticated; set request.jwt.claim.sub = :'u1';
select tg_assert((select count(*) from seereal_logs where purged_at is not null and photo_path is null) = 2, '정리된 행은 사진·글만 비우고 남는다');
select tg_assert((my_carrots()->>'balance')::int = 4, '만료 정리 뒤에도 당근 그대로 (영구)');
delete from seereal_logs where client_id = 'sr4';
select tg_assert((my_carrots()->>'balance')::int = 4, '그날 남은 장이 있으면 지워도 +1 유지');

-- Storage: 내 폴더에만 올린다
insert into storage.objects (bucket_id, name) values ('talk-audio', :'u1' || '/s1.webm');
do $$ begin
  insert into storage.objects (bucket_id, name) values ('talk-audio', '22222222-2222-2222-2222-222222222222/x.webm');
  raise exception 'ASSERT FAILED: 남의 폴더에 올라감';
exception when insufficient_privilege then raise notice 'ok - 남의 폴더에는 못 올린다'; end $$;

-- ───── 주간 랜덤 매칭 ─────
reset role;
-- 다음 주: 7명 random → 4+3
insert into challenge_entries (week, user_id) select tg_week_of(tg_today()) + 7, id from auth.users where id::text like '0000000%' limit 7;
set role service_role;
select tg_assert((challenge_match(tg_week_of(tg_today()) + 7, 0.42)->>'groups')::int = 2, '7명 → 2그룹');
reset role;
select tg_assert((select array_agg(size order by size) from challenge_groups where week = tg_week_of(tg_today()) + 7) = array[3, 4], '그룹 크기 3·4 (2~5명)');
set role service_role;
select tg_assert((challenge_match(tg_week_of(tg_today()) + 7)->>'entrants')::int = 0, '다시 불러도 중복 매칭 없음');
reset role;
-- 2주 뒤: 1명뿐 → 솔로, solo 예약 1명 → 솔로
insert into challenge_entries (week, user_id, mode) values (tg_week_of(tg_today()) + 14, '00000008-0000-0000-0000-000000000000', 'random'),
  (tg_week_of(tg_today()) + 14, '00000009-0000-0000-0000-000000000000', 'solo');
set role service_role;
select tg_assert((challenge_match(tg_week_of(tg_today()) + 14)->>'solo')::int = 2, '혼자 예약·인원 부족은 솔로 그룹 (0명 매칭)');
reset role;
-- 11명이면 3그룹(4·4·3), 2명이면 1그룹(2)
insert into auth.users (id) select gen_random_uuid() from generate_series(1, 13);
insert into challenge_entries (week, user_id) select tg_week_of(tg_today()) + 21, id from auth.users where id::text not like '0000000%' and id not in (:'u1', :'u2', :'u3') limit 11;
set role service_role; select challenge_match(tg_week_of(tg_today()) + 21); reset role;
select tg_assert((select array_agg(size order by size) from challenge_groups where week = tg_week_of(tg_today()) + 21) = array[3, 4, 4], '11명 → 3·4·4');
insert into challenge_entries (week, user_id) select tg_week_of(tg_today()) + 28, id from auth.users where id::text not like '0000000%' and id not in (:'u1', :'u2', :'u3') limit 2;
set role service_role; select challenge_match(tg_week_of(tg_today()) + 28); reset role;
select tg_assert((select array_agg(size) from challenge_groups where week = tg_week_of(tg_today()) + 28) = array[2], '2명 → 2인 그룹');
select tg_assert(extract(isodow from (tg_reserve_deadline(date '2026-12-21') at time zone 'Asia/Seoul')) = 7
  and (tg_reserve_deadline(date '2026-12-21') at time zone 'Asia/Seoul')::time = '20:00', '마감 = 전날 일요일 20:00 KST');
select tg_assert((tg_match_at(date '2026-12-21') at time zone 'Asia/Seoul') = timestamp '2026-12-20 22:00', '매칭 = 일요일 22:00 KST');

-- 예약 RPC: 마감 전이면 되고, 마감 뒤면 closed
set role authenticated; set request.jwt.claim.sub = :'u3';
do $$ begin
  perform challenge_reserve(true);
  if now() >= tg_reserve_deadline(tg_week_of(tg_today()) + 7) then raise exception 'ASSERT FAILED: 마감 뒤 예약이 됨'; end if;
  perform tg_assert(exists (select 1 from challenge_entries where user_id = auth.uid()), '예약 들어감');
  perform challenge_reserve(false);
  perform tg_assert(not exists (select 1 from challenge_entries where user_id = auth.uid()), '예약 취소');
exception when others then
  if sqlerrm = 'closed' and now() >= tg_reserve_deadline(tg_week_of(tg_today()) + 7) then raise notice 'ok - 마감 뒤라 closed';
  else raise; end if; end $$;
do $$ begin
  perform challenge_match(); raise exception 'ASSERT FAILED: 사용자가 매칭을 부름';
exception when insufficient_privilege then raise notice 'ok - 매칭은 서버만'; end $$;

-- ───── 이번 주 그룹: 보드 · 콕 · 쉬기 · 정산 ─────
reset role;
insert into challenge_entries (week, user_id) values (tg_week_of(tg_today()), :'u1'), (tg_week_of(tg_today()), :'u2'), (tg_week_of(tg_today()), :'u3');
set role service_role; select challenge_match(tg_week_of(tg_today())); reset role;
set role authenticated; set request.jwt.claim.sub = :'u1';
select tg_assert(jsonb_array_length(challenge_board()->'members') = 3, '보드에 우리 그룹 3명');
select tg_assert(challenge_board()->>'mode' = 'random', '보드 모드 random');
select tg_assert((challenge_board()->'members'->0->>'me')::boolean and (challenge_board()->'members'->0->>'done')::boolean, '나는 맨 앞 · 오늘 인증');
select tg_assert((challenge_board()->'members'->0->>'srAlive')::int = 2, '내 살아 있는 시리얼로그 2장');
select tg_assert(poke(:'u2'), '콕 찌르기');
select tg_assert(not poke(:'u2'), '하루 1번');
do $$ begin perform poke('00000001-0000-0000-0000-000000000000'); raise exception 'ASSERT FAILED: 다른 그룹 콕';
exception when others then if sqlerrm <> 'not_in_group' then raise; end if; raise notice 'ok - 다른 그룹은 못 찌른다'; end $$;
do $$ begin perform challenge_rest(true); raise exception 'ASSERT FAILED: 인증한 날 쉬기';
exception when others then if sqlerrm <> 'already_done' then raise; end if; raise notice 'ok - 인증한 날은 못 쉰다'; end $$;
select tg_assert((select count(*) from challenge_members) = 3, '그룹 멤버만 보인다 (RLS 재귀 없음)');
set request.jwt.claim.sub = :'u2';
select tg_assert((challenge_board()->'members'->0->>'pokedByMe')::boolean = false, 'u2 보드');
select tg_assert((challenge_rest(true)->>'used')::int = 1, 'u2 오늘 쉬기 1/2');
select tg_assert((challenge_rest(false)->>'used')::int = 0, '쉬기 되돌리기');
select tg_assert((challenge_rest(true)->>'used')::int = 1, '다시 쉬기');
select tg_assert((select count(*) from nudges) = 1, 'u2는 받은 콕을 본다');

reset role; set role service_role;
-- 오늘 정산: u1 done, u2 rest(이미 있음), u3 → auto
select tg_assert(challenge_settle(tg_today()) = jsonb_build_object('day', tg_today(), 'done', 1, 'auto', 1, 'fail', 0, 'quest', 0), '정산: done 1 · auto 1 · u3가 놓쳐서 전원 퀘스트 없음');
select tg_assert((challenge_settle(tg_today())->>'auto')::int = 0, '정산 두 번 해도 그대로');
reset role;
-- u3가 이번 주 쉬기 2번을 다 쓴 상태에서 다른 날 놓치면 fail
-- u3는 오늘 auto 1번 + 다른 날 쉬기 1번 = 2번
insert into challenge_days (user_id, day, week, status)
  values (:'u3', case when tg_today() = tg_week_of(tg_today()) then tg_today() + 1 else tg_week_of(tg_today()) end, tg_week_of(tg_today()), 'rest');
select tg_assert(tg_rest_used(:'u3', tg_week_of(tg_today())) = 2, 'u3 쉬기 2번 사용');
set role service_role;
select tg_assert((challenge_settle((select min(d) from generate_series(tg_week_of(tg_today()), tg_week_of(tg_today()) + 6, '1 day') d
   where d::date not in (select day from challenge_days where user_id = '33333333-3333-3333-3333-333333333333'))::date)->>'fail')::int >= 1, '쉬기를 다 쓰면 fail');
reset role;

set role authenticated; set request.jwt.claim.sub = :'u1';
select tg_assert(challenge_status()->>'phase' in ('open', 'closed', 'matched'), '챌린지 단계: ' || (challenge_status()->>'phase'));
select tg_assert((challenge_status()->'currentGroup'->>'size')::int = 3, '이번 주 그룹 3명');
reset role;
select 'ALL BETA CORE TESTS PASSED' as result;
