-- 출시 전 보강(20261225000000_hardening.sql) 테스트: 보안 · 당근 중복 방어 · 연속 서버 계산 · 정리
\set ON_ERROR_STOP 1
\set h1 'aaaa0001-0000-0000-0000-000000000000'
\set h2 'aaaa0002-0000-0000-0000-000000000000'
\set h3 'aaaa0003-0000-0000-0000-000000000000'
\set an 'aaaa00ff-0000-0000-0000-000000000000'
reset role;
insert into auth.users (id) values (:'h1'), (:'h2'), (:'h3'), (:'an');

-- ───── 1) 익명 계정은 남의 것을 못 본다 ─────
set role authenticated; set request.jwt.claim.is_anonymous = 'false';
set request.jwt.claim.sub = :'h1';
insert into profiles (user_id, nickname) values (:'h1', 'H1');
insert into daily_talks (client_id, mode, secs, transcript, shared) values ('t1', 60, 60, repeat('hello ', 30), true);
insert into seereal_logs (client_id, photo_path) values ('r1', :'h1' || '/r1.webp');
reset role; insert into storage.objects (bucket_id, name) values ('seereal', :'h1' || '/r1.webp'); set role authenticated;
set request.jwt.claim.sub = :'h2';
select tg_assert((select count(*) from profiles where user_id = :'h1') = 1, '정식 계정은 닉네임을 본다');
select tg_assert((select count(*) from daily_talks where client_id = 't1') = 1, '정식 계정은 공유한 말하기를 본다');
select tg_assert((select count(*) from seereal_logs where client_id = 'r1') = 1, '정식 계정은 살아 있는 시리얼로그를 본다');
select tg_assert((select count(*) from storage.objects where name = :'h1' || '/r1.webp') = 1, '정식 계정은 그 사진 파일을 본다');
set request.jwt.claim.sub = :'an'; set request.jwt.claim.is_anonymous = 'true';
select tg_assert((select count(*) from profiles) = 0, '익명 계정은 남의 프로필을 못 본다');
select tg_assert((select count(*) from daily_talks) = 0, '익명 계정은 공유한 말하기도 못 본다');
select tg_assert((select count(*) from seereal_logs) = 0, '익명 계정은 시리얼로그를 못 본다');
select tg_assert((select count(*) from storage.objects) = 0, '익명 계정은 남의 파일을 못 본다');
insert into daily_talks (client_id, mode, secs, transcript) values ('anon1', 60, 60, repeat('hi ', 30));
select tg_assert((select count(*) from daily_talks) = 1, '익명 계정도 자기 것은 본다');
set request.jwt.claim.is_anonymous = 'false';

-- ───── 2) 남의 파일을 내 시리얼로그에 걸어 빼 가기 ─────
reset role; insert into storage.objects (bucket_id, name) values ('seereal', :'h2' || '/secret.webp'); set role authenticated;
set request.jwt.claim.sub = :'h1';
do $$ begin
  insert into seereal_logs (client_id, photo_path) values ('steal', 'aaaa0002-0000-0000-0000-000000000000/secret.webp');
  raise exception 'ASSERT FAILED: 남의 경로가 들어감';
exception when others then if sqlerrm <> 'bad_path' then raise; end if; raise notice 'ok - 남의 폴더 경로로 시리얼로그를 못 만든다'; end $$;
do $$ begin
  update seereal_logs set photo_path = 'aaaa0002-0000-0000-0000-000000000000/secret.webp' where client_id = 'r1';
  raise exception 'ASSERT FAILED: 남의 경로로 바뀜';
exception when others then if sqlerrm <> 'bad_path' then raise; end if; raise notice 'ok - 남의 폴더 경로로 바꾸지 못한다'; end $$;
do $$ begin
  update seereal_logs set photo_path = 'aaaa0001-0000-0000-0000-000000000000/../aaaa0002-0000-0000-0000-000000000000/secret.webp' where client_id = 'r1';
  raise exception 'ASSERT FAILED: ../ 경로';
exception when others then if sqlerrm <> 'bad_path' then raise; end if; raise notice 'ok - ../ 경로도 막는다'; end $$;
do $$ begin
  insert into daily_talks (client_id, mode, transcript, audio_path) values ('t-steal', 60, 'x', 'aaaa0002-0000-0000-0000-000000000000/a.webm');
  raise exception 'ASSERT FAILED: 말하기 남의 경로';
exception when others then if sqlerrm <> 'bad_path' then raise; end if; raise notice 'ok - 말하기 녹음 경로도 자기 폴더만'; end $$;
do $$ begin
  insert into session_backups (user_id, client_id, date, meta, files) values (auth.uid(), 'b-steal', current_date, '{}',
    '[{"take":0,"path":"aaaa0002-0000-0000-0000-000000000000/x/t0.webm"}]');
  raise exception 'ASSERT FAILED: 백업 남의 경로';
exception when others then if sqlerrm <> 'bad_path' then raise; end if; raise notice 'ok - 백업 파일 목록도 자기 폴더만'; end $$;
set request.jwt.claim.sub = :'h1';
select tg_assert((select count(*) from storage.objects where name like :'h2' || '/%') = 0, '남의 비공개 시리얼로그 파일은 여전히 안 보인다');

-- ───── 만료된 남의 시리얼로그와 파일 ─────
reset role; set session_replication_role = replica;
update seereal_logs set created_at = now() - interval '25 hours', expires_at = now() - interval '1 hour' where client_id = 'r1';
set session_replication_role = origin; set role authenticated;
set request.jwt.claim.sub = :'h2';
select tg_assert((select count(*) from seereal_logs where client_id = 'r1') = 0, '24시간 지난 남의 시리얼로그는 안 보인다');
select tg_assert((select count(*) from storage.objects where name = :'h1' || '/r1.webp') = 0, '그 사진 파일도 안 보인다');
set request.jwt.claim.sub = :'h1';
select tg_assert((select count(*) from seereal_logs where client_id = 'r1') = 1, '내 것은 만료 뒤에도 보인다');

-- ───── 도우미 함수는 사용자가 못 부른다 ─────
do $$ begin perform tg_done('aaaa0002-0000-0000-0000-000000000000', current_date); raise exception 'ASSERT FAILED: tg_done';
exception when insufficient_privilege then raise notice 'ok - 남의 인증 여부를 직접 못 묻는다'; end $$;
do $$ begin perform tg_orphan_objects(10); raise exception 'ASSERT FAILED: orphan';
exception when insufficient_privilege then raise notice 'ok - 정리 함수는 서버만'; end $$;
do $$ begin perform tg_grant_quest(current_date); raise exception 'ASSERT FAILED: quest';
exception when insufficient_privilege then raise notice 'ok - 퀘스트 지급은 서버만'; end $$;

-- ───── 2) 당근 · 중복 방어 ─────
set request.jwt.claim.sub = :'h3';
insert into daily_talks (client_id, mode, secs, words, transcript) values ('c1', 120, 30, 999, repeat('word ', 30));
select tg_assert((select words from daily_talks where client_id = 'c1') = 30, '보낸 단어 수 대신 받아쓰기로 센다');
select tg_assert((select amount from carrot_ledger where ref_key = 'daily:' || tg_today()) = 1, '2분 모드라도 60초 안 넘게 말하면 +1');
update daily_talks set secs = 75 where client_id = 'c1';
select tg_assert((select amount from carrot_ledger where ref_key = 'daily:' || tg_today()) = 2, '오늘 기록을 고쳐 75초면 +2');
insert into daily_talks (client_id, mode, secs, transcript) values ('c1', 60, 60, repeat('word ', 30))
  on conflict (user_id, client_id) do update set secs = excluded.secs;
select tg_assert((select count(*) from daily_talks where client_id = 'c1') = 1 and (select count(*) from carrot_ledger where kind = 'daily') = 1, '같은 기록 다시 올려도 한 행 · 당근 한 줄');
insert into daily_talks (client_id, mode, secs, transcript) values ('c-short', 60, 60, 'only a few words here');
select tg_assert((select certified from daily_talks where client_id = 'c-short') = false, '단어를 부풀려 보내도 받아쓰기가 짧으면 인증 아님');

-- 지난 날 기록은 내용을 못 바꾼다
reset role; set session_replication_role = replica;
update daily_talks set day = tg_today() - 3 where client_id = 'c-short';
set session_replication_role = origin; set role authenticated; set request.jwt.claim.sub = :'h3';
update daily_talks set transcript = repeat('word ', 40), mode = 120, secs = 120, shared = true where client_id = 'c-short';
select tg_assert((select certified from daily_talks where client_id = 'c-short') = false
  and (select shared from daily_talks where client_id = 'c-short'), '지난 날 기록: 글·길이는 그대로, 공유만 바뀐다');
select tg_assert(not exists (select 1 from carrot_ledger where ref_key = 'daily:' || (tg_today() - 3)), '지난 날 당근이 새로 생기지 않는다');

-- 시리얼로그: 재시도 · 하루 5장(PRO) · 목소리 보너스
reset role; insert into profiles (user_id, plan, pro_until) values (:'h3', 'pro', now() + interval '30 days')
  on conflict (user_id) do update set plan = 'pro', pro_until = now() + interval '30 days';
set role authenticated; set request.jwt.claim.sub = :'h3';
insert into seereal_logs (client_id) select 'q' || g from generate_series(1, 5) g;
insert into seereal_logs (client_id) values ('q3') on conflict (user_id, client_id) do nothing;
select tg_assert((select count(*) from seereal_logs where user_id = auth.uid()) = 5, '5장 찬 뒤 같은 장 재시도는 한도 오류 없이 그대로');
select tg_assert((select coalesce(sum(amount), 0) from carrot_ledger where kind = 'seereal') = 1, '재시도해도 시리얼로그 당근은 그날 1');
delete from seereal_logs where client_id = 'q5';
insert into seereal_logs (client_id, voice, audio_path, transcript) values ('qv', 'mine', :'h3' || '/qv-voice.webm', 'hello there');
select tg_assert(not exists (select 1 from carrot_ledger where kind = 'bonus'), '녹음 파일 없이 내 목소리라고 해도 보너스 없음');
delete from seereal_logs where client_id = 'qv';
insert into storage.objects (bucket_id, name) values ('seereal', :'h3' || '/qv2-voice.webm');
insert into seereal_logs (client_id, voice, audio_path, transcript) values ('qv2', 'mine', :'h3' || '/qv2-voice.webm', 'hello there');
select tg_assert((select count(*) from carrot_ledger where kind = 'bonus') = 1, '녹음 파일이 있으면 내 목소리 보너스 +1');
update seereal_logs set voice = 'ai' where client_id = 'qv2';
select tg_assert((select voice from seereal_logs where client_id = 'qv2') = 'mine', '목소리 종류는 올린 뒤 못 바꾼다');
delete from seereal_logs where client_id = 'qv2';
select tg_assert(not exists (select 1 from carrot_ledger where kind = 'bonus'), '그 장을 지우면 보너스도 빠진다');

-- ───── 연속일 서버 계산 ─────
reset role; set session_replication_role = replica;
insert into daily_talks (user_id, client_id, day, mode, secs, words, transcript) values
  (:'h3', 'p1', tg_today() - 1, 60, 60, 30, repeat('w ', 30)),
  (:'h3', 'p2', tg_today() - 2, 60, 60, 30, repeat('w ', 30)),
  (:'h3', 'p5', tg_today() - 6, 60, 60, 30, repeat('w ', 30)),
  (:'h3', 'p6', tg_today() - 7, 60, 60, 30, repeat('w ', 30)),
  (:'h3', 'p7', tg_today() - 8, 60, 60, 30, repeat('w ', 30)),
  (:'h3', 'p8', tg_today() - 9, 60, 60, 30, repeat('w ', 30));
set session_replication_role = origin; set role authenticated; set request.jwt.claim.sub = :'h3';
select tg_assert((my_stats()->>'current')::int = 3 and (my_stats()->>'best')::int = 4 and (my_stats()->>'total')::int = 7
  and (my_stats()->>'today')::boolean, '서버 연속: 오늘 포함 3일 · 최고 4일 · 총 7일');

-- ───── 전원 퀘스트 ─────
reset role;
insert into challenge_groups (week, size, solo) values (tg_week_of(tg_today()), 2, false);
insert into challenge_members (week, user_id, group_id) select tg_week_of(tg_today()), x, (select max(id) from challenge_groups) from unnest(array[:'h1', :'h2']::uuid[]) x;
set role authenticated; set request.jwt.claim.sub = :'h2';
insert into daily_talks (client_id, mode, secs, transcript) values ('qq', 60, 60, repeat('word ', 30));
reset role; set role service_role;
select tg_assert((challenge_settle(tg_today())->>'quest')::int = 2, '둘 다 인증 → 두 명에게 전원 퀘스트 +2');
select tg_assert((challenge_settle(tg_today())->>'quest')::int = 0, '정산을 다시 해도 퀘스트는 한 번');
reset role;
select tg_assert((select count(*) from carrot_ledger where kind = 'quest' and amount = 2) = 2, '퀘스트 장부 2줄');

-- ───── 3) 정리 ─────
-- r1(h1)은 만료 1시간 지났고 백업 없음 → 아직 안 지운다. 백업이 생기면 지운다
set role service_role;
select tg_assert(not exists (select 1 from seereal_expired_batch(100) b join seereal_logs l on l.id = b.id where l.client_id = 'r1'), '백업 없는 만료 시리얼로그는 7일까지 둔다');
reset role;
insert into session_backups (user_id, client_id, kind, date, meta, files) values (:'h1', 'r1', 'seereal', current_date, '{}', '[]');
set session_replication_role = replica;
update seereal_logs set expires_at = now() - interval '2 hours' where client_id = 'r1';
set session_replication_role = origin;
set role service_role;
select tg_assert(exists (select 1 from seereal_expired_batch(100) b join seereal_logs l on l.id = b.id where l.client_id = 'r1'), '내 백업이 있으면 공개 사본을 지운다');
reset role;
-- 행 없는 파일
insert into storage.objects (bucket_id, name, created_at) values
  ('talk-audio', :'h1' || '/lost.webm', now() - interval '2 days'),
  ('talk-audio', :'h1' || '/fresh.webm', now()),
  ('backup', :'h1' || '/zz/t0.webm', now() - interval '3 days'),
  ('backup', :'h1' || '/r1/t0.webm', now() - interval '3 days');
update session_backups set files = '[{"take":0,"path":"aaaa0001-0000-0000-0000-000000000000/r1/t0.webm"}]' where client_id = 'r1';
set role service_role;
select tg_assert((select count(*) from tg_orphan_objects(100) where name like :'h1' || '/%') = 2
  and exists (select 1 from tg_orphan_objects(100) where name = :'h1' || '/lost.webm')
  and exists (select 1 from tg_orphan_objects(100) where name = :'h1' || '/zz/t0.webm'), '하루 지난 주인 없는 파일만 정리 대상 (백업에 있는 것·새 파일 제외)');
reset role;
\echo ' ALL HARDENING TESTS PASSED'
