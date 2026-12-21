-- 로그인·동기화 표 테스트 (beta_core_test 다음에 같은 DB에서 돈다)
\set ON_ERROR_STOP 1
\set a1 'aaaaaaaa-0000-0000-0000-000000000001'
\set a2 'aaaaaaaa-0000-0000-0000-000000000002'
insert into auth.users (id) values (:'a1'), (:'a2');

set role authenticated; set request.jwt.claim.sub = :'a1';
insert into user_state (user_id, state, sessions) values (:'a1', '{"wallet":{"spent":3},"profile":{"name":"EJ"}}', 12);
insert into session_backups (user_id, client_id, kind, date, meta, files, sig)
  values (:'a1', 's100', 'talk', '2026-12-01', '{"id":"s100","q":"Q"}', '[{"take":0,"path":"aaaaaaaa-0000-0000-0000-000000000001/s100/t0.webm"}]', 'x1');
select tg_assert((select count(*) from session_backups) = 1, '내 백업 1개');
select tg_assert((select date from session_backups where client_id = 's100') = '2026-12-01', '백업 날짜는 앱 날짜 그대로 (복원용)');
insert into storage.objects (bucket_id, name) values ('backup', :'a1' || '/s100/t0.webm');
update storage.objects set name = name where bucket_id = 'backup';
select tg_assert((select count(*) from storage.objects where bucket_id = 'backup') = 1, '내 백업 파일');
do $$ begin
  insert into user_state (user_id, state) values ('aaaaaaaa-0000-0000-0000-000000000002', '{}');
  raise exception 'ASSERT FAILED: 남의 상태를 씀';
exception when insufficient_privilege then raise notice 'ok - 남의 상태는 못 쓴다'; end $$;
do $$ begin
  insert into user_state (user_id, state) values (auth.uid(), jsonb_build_object('big', repeat('x', 1100000)))
  on conflict (user_id) do update set state = excluded.state;
  raise exception 'ASSERT FAILED: 1MB 넘는 상태가 들어감';
exception when check_violation then raise notice 'ok - 상태 1MB 상한'; end $$;

set request.jwt.claim.sub = :'a2';
select tg_assert((select count(*) from user_state) = 0 and (select count(*) from session_backups) = 0, '남의 상태·백업은 안 보인다');
select tg_assert((select count(*) from storage.objects where bucket_id = 'backup') = 0, '남의 백업 파일도 안 보인다');
do $$ begin
  insert into storage.objects (bucket_id, name) values ('backup', 'aaaaaaaa-0000-0000-0000-000000000001/s1/t0.webm');
  raise exception 'ASSERT FAILED: 남의 백업 폴더에 올라감';
exception when insufficient_privilege then raise notice 'ok - 남의 백업 폴더에는 못 올린다'; end $$;

-- 하루 말하기 60개 상한
insert into daily_talks (client_id, mode, secs, words, transcript) select 'k' || g, 60, 60, 20, repeat('word ', 30) from generate_series(1, 60) g;
do $$ begin
  insert into daily_talks (client_id, mode, secs, words) values ('k61', 60, 60, 20);
  raise exception 'ASSERT FAILED: 61번째 말하기';
exception when others then if sqlerrm <> 'talk_limit' then raise; end if; raise notice 'ok - 하루 말하기 60개 상한'; end $$;
select tg_assert((my_carrots()->>'balance')::int = 1, '60개를 해도 그날 당근은 1줄');

-- 운영자 현황은 서버만
do $$ begin perform beta_stats(); raise exception 'ASSERT FAILED: 사용자가 현황을 봄';
exception when insufficient_privilege then raise notice 'ok - 현황은 서버만'; end $$;
reset role; set role service_role;
select tg_assert((beta_stats()->>'stateUsers')::int = 1 and (beta_stats()->>'todayTalkers')::int >= 2, '운영자 현황');
reset role;

-- 계정 삭제(auth 사용자 삭제)면 모든 표가 같이 지워진다
delete from auth.users where id = :'a1';
select tg_assert((select count(*) from user_state where user_id = :'a1') = 0 and (select count(*) from session_backups where user_id = :'a1') = 0, '계정 삭제 → 상태·백업 삭제');
delete from auth.users where id = '11111111-1111-1111-1111-111111111111';
select tg_assert(not exists (select 1 from carrot_ledger where user_id = '11111111-1111-1111-1111-111111111111')
  and not exists (select 1 from seereal_logs where user_id = '11111111-1111-1111-1111-111111111111')
  and not exists (select 1 from challenge_members where user_id = '11111111-1111-1111-1111-111111111111'), '계정 삭제 → 당근·시리얼로그·챌린지도 삭제');
select 'ALL ACCOUNT TESTS PASSED' as result;
