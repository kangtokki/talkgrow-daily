-- 옷장 상점 · 당근 잔액 · 연속일 · 주간 통계 (20261229000000_wardrobe.sql)
\set ON_ERROR_STOP 1
\set f 'ffff0001-0000-0000-0000-000000000000'
\set p 'ffff0002-0000-0000-0000-000000000000'
\set o 'ffff0003-0000-0000-0000-000000000000'
reset role;
insert into auth.users (id) values (:'f'), (:'p'), (:'o');
insert into shop_items (item_id, kind, series, name, price, sort)
select 'travel-' || g, 'set', 'travel', '여행지 ' || g, 20 + g, g from generate_series(1, 10) g
union all select 'job-' || g, 'set', 'job', '직업 ' || g, 30 + g, 10 + g from generate_series(1, 15) g
union all select 'bg-night', 'bg', 'etc', '밤 무대', 15, 30
on conflict (item_id) do nothing;
set role authenticated; set request.jwt.claim.is_anonymous = 'false';

-- 1) 시리얼로그 당근: 하루 첫 장만
set request.jwt.claim.sub = :'f';
insert into seereal_logs (client_id, transcript, secs) select 'ws' || g, 'nice coffee today', 12 from generate_series(1, 3) g;
select tg_assert((my_carrots()->>'balance')::int = 1, '시리얼로그 3장 올려도 그날 당근 1 (첫 장만)');
delete from seereal_logs where client_id in ('ws1', 'ws2');
select tg_assert((my_carrots()->>'balance')::int = 1, '남은 장이 있으면 그날 +1 유지');
delete from seereal_logs where client_id = 'ws3';
select tg_assert((my_carrots()->>'balance')::int = 0, '그날 장을 다 지우면 +1도 빠진다');

-- 2) 잔액 캐시 · 연속일
insert into daily_talks (client_id, mode, secs, transcript) values ('wt1', 60, 70, repeat('word ', 30));
do $$ begin perform carrots from profiles where user_id = auth.uid(); raise exception 'ASSERT FAILED';
exception when insufficient_privilege then raise notice 'ok - 당근·연속 칸은 표에서 직접 안 보인다(RPC로)'; end $$;
do $$ begin update profiles set equipped_set = 'job-1' where user_id = auth.uid(); raise exception 'ASSERT FAILED';
exception when insufficient_privilege then raise notice 'ok - 착용 세트는 표에서 직접 못 바꾼다(shop_equip으로)'; end $$;
reset role;
select tg_assert((select carrots from profiles where user_id = :'f') = 1, 'profiles.carrots = 장부 합계');
set session_replication_role = replica;
insert into daily_talks (user_id, client_id, day, mode, secs, transcript, words)
values (:'f', 'wt-1', tg_today() - 1, 60, 70, repeat('word ', 30), 30), (:'f', 'wt-2', tg_today() - 2, 60, 70, repeat('word ', 30), 30),
       (:'f', 'wt-4', tg_today() - 4, 60, 70, repeat('word ', 30), 30), (:'f', 'wt-3s', tg_today() - 3, 60, 70, 'too short', 2);
set session_replication_role = origin;
select tg_recalc_streak(:'f');
set role authenticated; set request.jwt.claim.sub = :'f';
select tg_assert((my_week_stats()->>'streakDays')::int = 3, '오늘·어제·그제 인증 → 연속 3 (25단어 안 된 날에서 끊김)');
reset role; update profiles set last_topic_date = tg_today() - 2 where user_id = :'f';
set role authenticated; set request.jwt.claim.sub = :'f';
select tg_assert((my_week_stats()->>'streakDays')::int = 0, '오늘·어제 인증이 없으면 연속 0');
reset role; select tg_recalc_streak(:'f');
set role authenticated; set request.jwt.claim.sub = :'f';

-- 3) 진열: 무료 6칸 · PRO 12칸 + 할인
select tg_assert(jsonb_array_length(shop_list()->'slots') = 6, '무료 진열 6칸');
select tg_assert(not exists (select 1 from jsonb_array_elements(shop_list()->'slots') e where e->>'itemId' = 'default-studio'), '기본 스튜디오는 진열에 없다');
select tg_assert(shop_list()->'owned'->0->>'itemId' = 'default-studio' and shop_list()->>'equipped' = 'default-studio', '기본 스튜디오는 처음부터 보유 · 착용');
select tg_assert(shop_list()->'slots' = shop_list()->'slots', '같은 날 진열은 그대로');
select tg_assert((select bool_and((e->>'discount')::int = 0) from jsonb_array_elements(shop_list()->'slots') e), '무료는 할인 칸 없음');
reset role; insert into subscriptions (user_id, provider, external_id, status, current_period_end) values (:'p', 'manual', 'w-test', 'active', now() + interval '30 days');
set role authenticated; set request.jwt.claim.sub = :'p';
select tg_assert(jsonb_array_length(shop_list()->'slots') = 12, 'PRO 진열 12칸');
select tg_assert((shop_list()->'slots'->0->>'discount')::int = 30
  and (shop_list()->'slots'->0->>'price')::int = ceil((shop_list()->'slots'->0->>'basePrice')::int * 0.7)::int
  and (select count(*) from jsonb_array_elements(shop_list()->'slots') e where (e->>'discount')::int > 0) = 1, 'PRO는 1칸 30% 할인');

-- 4) 구매 · 장착
set request.jwt.claim.sub = :'f';
select shop_list()->'slots'->0->>'itemId' as it1, (shop_list()->'slots'->0->>'price')::int as pr1 \gset
do $$ begin perform shop_buy('travel-1'); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm not in ('not_enough', 'not_in_shop') then raise; end if; raise notice 'ok - 당근이 모자라거나 진열에 없으면 못 산다'; end $$;
select tg_assert(not exists (select 1 from user_items), '실패한 구매는 아무것도 안 남긴다');
reset role; insert into carrot_ledger (user_id, day, kind, amount, ref_key, label) values (:'f', tg_today(), 'admin', 200, 'test-grant', '테스트');
set role authenticated; set request.jwt.claim.sub = :'f';
select slots_before from (select shop_list()->'slots' as slots_before) x \gset
select tg_assert((shop_buy(:'it1')->>'carrots')::int = 201 - :pr1, '진열 첫 칸 구매 → 잔액에서 차감');
select tg_assert((shop_list()->>'carrots')::int = 201 - :pr1 and exists (select 1 from user_items where item_id = :'it1' and price_paid = :pr1), '보유 등록 + 장부 spend 한 줄');
select tg_assert((shop_list()->'slots'->0->>'sold')::boolean and (select jsonb_agg(e->'itemId') from jsonb_array_elements(shop_list()->'slots') e)
  = (select jsonb_agg(e->'itemId') from jsonb_array_elements(:'slots_before'::jsonb) e), '산 칸은 sold로 남고 오늘 진열은 안 바뀐다');
do $$ begin perform shop_buy(shop_list()->'slots'->0->>'itemId'); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'owned' then raise; end if; raise notice 'ok - 이미 가진 것은 다시 못 산다'; end $$;
do $$ begin perform shop_buy('no-such-item'); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'not_in_shop' then raise; end if; raise notice 'ok - 진열에 없는 것은 못 산다'; end $$;
do $$ begin insert into user_items (user_id, item_id, kind) values (auth.uid(), 'job-15', 'set'); raise exception 'ASSERT FAILED';
exception when insufficient_privilege then raise notice 'ok - 보유 목록은 직접 못 쓴다'; end $$;
do $$ begin insert into carrot_ledger (user_id, day, kind, amount, ref_key) values (auth.uid(), tg_today(), 'admin', 999, 'x'); raise exception 'ASSERT FAILED';
exception when insufficient_privilege or others then if sqlerrm like 'ASSERT%' then raise; end if; raise notice 'ok - 당근 장부는 직접 못 쓴다'; end $$;
do $$ begin perform shop_equip((select s.item_id from shop_items s where not exists (select 1 from user_items u where u.item_id = s.item_id) order by 1 limit 1)::text); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'not_owned' then raise; end if; raise notice 'ok - 안 가진 세트는 못 입는다'; end $$;
select tg_assert(shop_equip(:'it1')->>'equipped' = :'it1', '산 세트 장착');
select tg_assert(shop_list()->>'equipped' = :'it1', '장착한 세트가 목록에 반영');
set request.jwt.claim.sub = :'o';
select tg_assert((select equipped_set from profiles where user_id = :'f') = :'it1', '다른 멤버도 입은 세트는 본다');
set request.jwt.claim.sub = :'f';
select tg_assert(shop_equip('default-studio')->>'equipped' = 'default-studio', '기본 스튜디오로 되돌리기');
reset role; set role service_role; select grant_item(:'f', 'job-15');
reset role; set role authenticated; set request.jwt.claim.sub = :'f';
select tg_assert(shop_equip('job-15')->>'equipped' = 'job-15', '운영자가 준 세트도 입을 수 있다');

-- 5) 주간 통계
reset role;
insert into user_state (user_id, state) values (:'f', jsonb_build_object('words', jsonb_build_object(
  'ph-a', jsonb_build_object('en', 'a', 'ts', (extract(epoch from now()) * 1000)::bigint),
  'ph-b', jsonb_build_object('en', 'b', 'ts', (extract(epoch from now() - interval '40 days') * 1000)::bigint),
  'ph-c', jsonb_build_object('en', 'c'))));
set role authenticated; set request.jwt.claim.sub = :'f';
select my_week_stats() as ws \gset
select tg_assert(jsonb_array_length(:'ws'::jsonb->'weekDays') = 7 and jsonb_array_length(:'ws'::jsonb->'topicCounts') = 7
  and jsonb_array_length(:'ws'::jsonb->'freeCounts') = 7 and jsonb_array_length(:'ws'::jsonb->'seerealCounts') = 7, '요일 배열 7칸');
select tg_assert((:'ws'::jsonb->'weekDays'->(tg_today() - tg_week_of(tg_today())))::boolean, '오늘 칸이 인증');
select tg_assert((:'ws'::jsonb->'topicCounts'->(tg_today() - tg_week_of(tg_today())))::int = 1, '오늘 Today''s Topic 1번');
select tg_assert((:'ws'::jsonb->>'longestSec')::int = 70, '이번 주 가장 긴 말하기 70초');
select tg_assert((:'ws'::jsonb->>'wordsThisWeek')::int >= 30, '이번 주 단어 수');
select tg_assert((:'ws'::jsonb->>'newExpressions')::int = 1, '이번 주에 담은 표현만 센다');
set request.jwt.claim.sub = :'o';
select tg_assert((my_week_stats()->>'streakDays')::int = 0 and (my_week_stats()->>'wordsThisWeek')::int = 0, '다른 사람 통계는 섞이지 않는다');
reset role;
select 'ALL WARDROBE TESTS PASSED';
