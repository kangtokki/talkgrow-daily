-- 무료/PRO 권한 (20261228000000_plans.sql)
\set ON_ERROR_STOP 1
\set f 'eeee0001-0000-0000-0000-000000000000'
\set p 'eeee0002-0000-0000-0000-000000000000'
reset role;
insert into auth.users (id) values (:'f'), (:'p');
set role authenticated; set request.jwt.claim.is_anonymous = 'false';

-- 1) 요금제·사용량 칸은 사용자가 못 보고 못 바꾼다
set request.jwt.claim.sub = :'f';
insert into profiles (user_id, nickname) values (:'f', 'Free');
do $$ begin update profiles set plan = 'pro', pro_until = now() + interval '1 year' where user_id = auth.uid(); raise exception 'ASSERT FAILED';
exception when insufficient_privilege then raise notice 'ok - plan·pro_until은 사용자가 못 바꾼다'; end $$;
do $$ begin perform plan from profiles where user_id = auth.uid(); raise exception 'ASSERT FAILED';
exception when insufficient_privilege then raise notice 'ok - 요금제 칸은 표에서 직접 안 보인다(my_entitlements로)'; end $$;
select set_prep_sec(30);
select tg_assert((my_entitlements()->>'prepSec')::int = 30, '준비 시간 30초 저장');
do $$ begin perform set_prep_sec(20); raise exception 'ASSERT FAILED'; exception when others then if sqlerrm <> 'bad_input' then raise; end if; raise notice 'ok - 준비 시간은 0·10·30·45만'; end $$;
select tg_assert(my_entitlements()->>'plan' = 'free' and not (my_entitlements()->>'whisperStt')::boolean, '처음엔 무료 · 서버 받아쓰기 없음');

-- 2) 자유 주제: 무료 주 1회
insert into daily_talks (client_id, mode, secs, transcript, topic) values ('ft1', 60, 60, repeat('word ', 30), 'free');
insert into daily_talks (client_id, mode, secs, transcript, topic) values ('ft1', 60, 60, repeat('word ', 30), 'free') on conflict (user_id, client_id) do nothing;
select tg_assert((my_entitlements()->'freeTopic'->>'left')::int = 0, '자유 주제 1회 쓰면 이번 주 0회 남음 (재전송은 안 셈)');
do $$ begin insert into daily_talks (client_id, mode, secs, transcript, topic) values ('ft2', 60, 60, repeat('word ', 30), 'free'); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'free_limit' then raise; end if; raise notice 'ok - 무료는 자유 주제 주 1회'; end $$;
insert into daily_talks (client_id, mode, secs, transcript) values ('tt1', 60, 60, repeat('word ', 30));
update daily_talks set topic = 'topic' where client_id = 'ft1';
select tg_assert((select topic from daily_talks where client_id = 'ft1') = 'free', 'Today''s Topic은 제한 없음 · 지난 기록 종류는 못 바꿈');

-- 3) 시리얼로그: 무료 3장 · 30초 · 무음
insert into seereal_logs (client_id, transcript, secs) select 'fs' || g, 'nice coffee', 15 from generate_series(1, 3) g;
do $$ begin insert into seereal_logs (client_id, transcript) values ('fs4', 'one more'); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'sr_limit' then raise; end if; raise notice 'ok - 무료 시리얼로그 하루 3장'; end $$;
delete from seereal_logs where client_id = 'fs3';
do $$ begin insert into seereal_logs (client_id, transcript, secs) values ('fs5', 'long talk', 35); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm not in ('sr_too_long') and sqlerrm not like '%violates check constraint%' then raise; end if; raise notice 'ok - 30초 넘는 시리얼로그는 안 된다'; end $$;
do $$ begin insert into seereal_logs (client_id, secs, audio_path) values ('fs6', 12, 'eeee0001-0000-0000-0000-000000000000/fs6.webm'); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'sr_silent' then raise; end if; raise notice 'ok - 말소리 없는 녹음은 막는다'; end $$;
insert into seereal_logs (client_id, transcript, secs) values ('fs7', 'just one line', 4);
select tg_assert((my_entitlements()->'seereal'->>'left')::int = 0 and (my_entitlements()->'seereal'->>'limit')::int = 3, '지운 장만큼 다시 올림 · 한 줄 OK · 남은 0/3');

-- 4) 구독 → PRO
reset role; set role service_role;
insert into subscriptions (user_id, provider, external_id, status, current_period_end) values (:'p', 'manual', 'pro-test-1', 'active', now() + interval '30 days');
select tg_assert(tg_is_pro(:'p'), '구독 active면 PRO');
reset role; set role authenticated; set request.jwt.claim.sub = :'p';
select tg_assert(my_entitlements()->>'plan' = 'pro' and (my_entitlements()->>'whisperStt')::boolean and (my_entitlements()->'seereal'->>'limit')::int = 5, 'PRO: 시리얼로그 5장 · 서버 받아쓰기');
insert into daily_talks (client_id, mode, secs, transcript, topic) select 'pf' || g, 60, 60, repeat('word ', 30), 'free' from generate_series(1, 3) g;
select tg_assert((select count(*) from daily_talks where topic = 'free') = 3, 'PRO 자유 주제 무제한');
insert into seereal_logs (client_id, transcript) select 'ps' || g, 'hello' from generate_series(1, 5) g;
do $$ begin insert into seereal_logs (client_id, transcript) values ('ps6', 'hi'); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'sr_limit' then raise; end if; raise notice 'ok - PRO 시리얼로그 하루 5장'; end $$;
select tg_assert((select count(*) from subscriptions) = 1, '구독은 내 것만 보인다');
do $$ begin insert into subscriptions (user_id, provider, external_id, status) values (auth.uid(), 'manual', 'fake', 'active'); raise exception 'ASSERT FAILED';
exception when insufficient_privilege then raise notice 'ok - 사용자는 구독을 직접 못 만든다'; end $$;
reset role; set role service_role;
update subscriptions set status = 'canceled' where external_id = 'pro-test-1';
select tg_assert(not tg_is_pro(:'p'), '구독이 끝나면 무료');
update subscriptions set status = 'active', current_period_end = now() - interval '1 day' where external_id = 'pro-test-1';
select tg_assert(not tg_is_pro(:'p'), '기간이 지난 active는 PRO 아님');

-- 5) AI 횟수 (요금제별)
select tg_assert(ai_reserve_plan(:'f', '2026-12-25', 1, 20, 100) = 'free', '무료 AI 1');
select tg_assert(ai_reserve_plan(:'f', '2026-12-25', 1, 20, 100) = 'limit', '무료 AI 하루 1회');
update subscriptions set current_period_end = now() + interval '30 days' where external_id = 'pro-test-1';
select tg_assert((select count(*) from generate_series(1, 3) g where ai_reserve_plan(:'p', '2026-12-25', 1, 20, 100) = 'free') = 3, 'PRO AI 여러 번');
select ai_refund_plan(:'p', '2026-12-25', 'free');
select tg_assert((select ai_daily_count from profiles where user_id = :'p') = 2, 'profiles.ai_daily_count가 따라간다');

-- 6) entries: 본인 기록만, 세 종류
reset role; set role authenticated; set request.jwt.claim.sub = :'f';
select tg_assert((select count(*) from entries) = 2 + 3 and (select count(*) from entries where mode = 'seereal') = 3
  and (select count(*) from entries where mode = 'free') = 1, 'entries: 내 Today''s Topic·자유 주제·시리얼로그만');
select tg_assert(not exists (select 1 from entries where user_id <> auth.uid()), 'entries에 남의 기록 없음');
reset role;
select 'ALL PLAN TESTS PASSED';
