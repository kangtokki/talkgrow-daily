-- 표현 당근밭 · 상품 확정 (20261230000000_expressions.sql)
\set ON_ERROR_STOP 1
\set a 'abab0001-0000-0000-0000-000000000000'
\set b 'abab0002-0000-0000-0000-000000000000'
reset role;
insert into auth.users (id) values (:'a'), (:'b');
select tg_assert((select price from shop_items where item_id = 'default-studio') = 0
  and (select count(*) from shop_items where series = 'travel' and item_id like 'travel-__' and price = 10) = 10
  and (select count(*) from shop_items where series = 'job' and item_id like 'job-__' and price = 15) = 15, '상품: 기본 0 · 여행지 10종 10 · 직업 15종 15');
set role authenticated; set request.jwt.claim.is_anonymous = 'false'; set request.jwt.claim.sub = :'a';

-- 1) 심기 · 12칸
select (expr_add('Take a break', '잠깐 쉬다', 'topic')->>'id') as e1 \gset
select tg_assert((expr_list()->'active'->0->>'slot')::int = 0 and expr_list()->'active'->0->>'status' = 'saved', '첫 표현은 0번 칸 · saved');
do $$ begin perform expr_add('take a BREAK!'); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'duplicate' then raise; end if; raise notice 'ok - 같은 표현은 두 번 못 심는다(대소문자·문장부호 무시)'; end $$;
do $$ begin perform expr_add('  '); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'bad_input' then raise; end if; raise notice 'ok - 빈 표현은 안 된다'; end $$;
select count(expr_add('phrase ' || g)) from generate_series(2, 12) g;
select tg_assert(jsonb_array_length(expr_list()->'active') = 12, '12칸 꽉 참');
select tg_assert((expr_add('one too many')->>'queued')::boolean, '13번째는 씨앗 주머니로 (queued)');
select tg_assert((expr_remove((select id from expressions where text = 'one too many'))->>'promotedExpression') is null, '주머니 씨앗은 뽑을 수 있다 (칸 변화 없음)');
do $$ begin insert into expressions (user_id, text, slot) values (auth.uid(), 'hack', 5); raise exception 'ASSERT FAILED';
exception when insufficient_privilege then raise notice 'ok - 표에 직접 못 쓴다(RPC로만)'; end $$;

-- 2) 뽑기 · 빈 칸 재사용
select (expr_list()->'active'->5->>'id') as e6 \gset
select tg_assert((expr_remove(:'e6')->>'slot')::int = 5, '뽑으면 그 칸이 빈다');
select tg_assert((expr_add('fill the gap')->>'slot')::int = 5, '새 표현은 가장 앞 빈 칸(5번)에');

-- 3) 연습 · 자동 사용 감지(말하기 저장) · 수확
select tg_assert(expr_practice(:'e1')->>'status' = 'practiced', '연습하면 practiced');
do $$ begin perform expr_harvest((select id from expressions where text = 'Take a break')); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'not_used' then raise; end if; raise notice 'ok - 아직 안 쓴 표현은 수확 못 한다'; end $$;
insert into daily_talks (client_id, mode, secs, transcript) values ('ex1', 60, 70, 'At work I needed to take a break, so I walked. ' || repeat('word ', 25));
select tg_assert((select status from expressions where id = :'e1') = 'used'
  and (select used_ref from expressions where id = :'e1') = 'talk:ex1', '말하기 받아쓰기에 들어 있으면 자동으로 used');
select tg_assert((select status from expressions where text = 'phrase 2') = 'saved', '"phrase 2"는 말 안 해서 그대로 saved');
do $$ begin perform expr_remove((select id from expressions where text = 'Take a break')); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'bad_status' then raise; end if; raise notice 'ok - 쓴 표현은 뽑지 않고 수확한다'; end $$;
select (my_carrots()->>'balance')::int as bal0 \gset
select expr_harvest(:'e1') as h1 \gset
select tg_assert((:'h1'::jsonb->>'carrot')::int = 1 and (:'h1'::jsonb->>'carrots')::int = :bal0 + 1, '수확 → 당근 +1');
select tg_assert((select status = 'harvested' and slot is null from expressions where id = :'e1'), '수확하면 harvested · 칸 비움');
do $$ begin perform expr_harvest((select id from expressions where text = 'Take a break')); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'already_harvested' then raise; end if; raise notice 'ok - 두 번 눌러도 한 번만'; end $$;
select tg_assert((my_carrots()->>'balance')::int = :bal0 + 1, '중복 수확에도 당근 그대로');
select tg_assert(jsonb_array_length(expr_list()->'mastered') = 1 and jsonb_array_length(expr_list()->'active') = 11, '마스터 도감 1 · 활성 11');
select tg_assert((expr_add('take a break')->>'slot')::int = 0, '수확한 표현은 다시 심을 수 있다(빈 0번 칸)');

-- 4) 하루 수확 당근 3개까지
reset role;
update expressions set status = 'used', used_at = now() where user_id = :'a' and text like 'phrase %';
set role authenticated; set request.jwt.claim.sub = :'a';
select count(expr_harvest(id)) from (select id from expressions where user_id = :'a' and text in ('phrase 2', 'phrase 3', 'phrase 4') order by text) x;
select tg_assert((expr_list()->>'harvestCarrotsToday')::int = 3, '오늘 수확 당근 3개 (상한)');
select tg_assert((expr_harvest((select id from expressions where text = 'phrase 7'))->>'carrot')::int = 0, '상한 넘은 수확은 되지만 당근 0');
select tg_assert((select count(*) from expressions where user_id = auth.uid() and status = 'harvested') = 5, '수확은 개수 제한 없이 도감에 쌓인다');

-- 5) coach feedback 감지 (service_role)
select (expr_add('call it a day')->>'id') as e9 \gset
reset role; set role service_role;
select tg_assert(jsonb_array_length(expr_mark_used(:'a', 'I was tired, so I decided to Call it a day.')) = 1, 'coach 피드백 글에서 찾으면 used');
reset role; set role authenticated; set request.jwt.claim.sub = :'a';
select tg_assert((select status from expressions where id = :'e9') = 'used' and (select used_ref from expressions where id = :'e9') = 'coach', 'used_ref = coach');
do $$ begin perform expr_mark_used(auth.uid(), 'phrase 8'); raise exception 'ASSERT FAILED';
exception when insufficient_privilege then raise notice 'ok - 사용 판정 함수는 앱이 직접 못 부른다'; end $$;
select (expr_add('in a nutshell')->>'id') as e10 \gset
insert into seereal_logs (client_id, transcript, secs) values ('exs', 'In a nutshell, great coffee', 10);
select tg_assert((select used_ref from expressions where id = :'e10') = 'sr:exs', '시리얼로그 받아쓰기도 감지');

-- 6) 남의 것 · 통계 · 내보내기
set request.jwt.claim.sub = :'b';
select tg_assert(jsonb_array_length(expr_list()->'active') = 0 and (select count(*) from expressions) = 0, '남의 당근밭은 안 보인다');
do $$ begin perform expr_harvest((select id from expressions limit 1)); perform expr_remove('00000000-0000-0000-0000-000000000000'); raise exception 'ASSERT FAILED';
exception when others then if sqlerrm <> 'not_found' then raise; end if; raise notice 'ok - 남의 표현은 못 건드린다'; end $$;
set request.jwt.claim.sub = :'a';
select tg_assert((my_week_stats()->>'newExpressions')::int = (select count(*) from expressions where user_id = auth.uid()), '이번 주 심은 표현 수');
select tg_assert((my_week_stats()->>'harvestedThisWeek')::int = 5, '이번 주 수확 수');
select tg_assert(jsonb_array_length(my_export()->'expressions') > 0 and my_export() ? 'items' and my_export() ? 'dailyTalks', '내보내기에 표현·보유 아이템 포함 (기존 항목 유지)');
reset role;
select 'ALL EXPRESSION TESTS PASSED';

-- 7) 기존 단어장 이관 (Q13): 빈 칸만큼 · 계정당 한 번
\set c 'abab0003-0000-0000-0000-000000000000'
reset role; insert into auth.users (id) values (:'c');
set role authenticated; set request.jwt.claim.sub = :'c';
select expr_add('already here') \gset x_
select expr_import((select jsonb_agg(jsonb_build_object('text', 'old ' || g, 'ko', '옛 ' || g) order by g) from generate_series(1, 14) g)
  || '[{"text":"Already Here!"},{"text":"  "}]'::jsonb) as imp \gset
select tg_assert(jsonb_array_length(:'imp'::jsonb->'imported') = 11 and jsonb_array_length(:'imp'::jsonb->'queued') = 3
  and jsonb_array_length(:'imp'::jsonb->'left') = 0 and (:'imp'::jsonb->>'skipped')::int = 2, '빈 11칸에 심고 넘친 3개는 주머니 · 중복·빈 글자는 skipped');
select tg_assert((select bool_and(status = 'saved') from expressions where user_id = auth.uid() and slot is not null) and jsonb_array_length(expr_list()->'active') = 12, '이관한 표현은 saved · 12칸 꽉');
select tg_assert(:'imp'::jsonb->'imported'->0->>'text' = 'old 1' and :'imp'::jsonb->'queued'->0->>'text' = 'old 12', '보낸 순서(최근 순)대로 심는다');
select expr_remove((select id from expressions where user_id = auth.uid() and text = 'old 1')) \gset y_
select tg_assert((expr_import('[{"text":"again"}]'::jsonb)->>'already')::boolean
  and not exists (select 1 from expressions where user_id = auth.uid() and text = 'again'), '두 번째 이관은 아무것도 안 한다 (계정당 한 번)');
reset role;
select 'ALL EXPR IMPORT TESTS PASSED';

-- 8) 씨앗 주머니: 무료 5 · PRO 15 · 자동 파종
\set d 'abab0004-0000-0000-0000-000000000000'
reset role; insert into auth.users (id) values (:'d');
set role authenticated; set request.jwt.claim.sub = :'d';
select count(expr_add('seed ' || g)) from generate_series(1, 12) g;
select expr_add('pouch 1') as q1 \gset
select tg_assert((:'q1'::jsonb->>'queued')::boolean and :'q1'::jsonb->>'status' = 'queued' and :'q1'::jsonb->'slot' = 'null'::jsonb
  and (:'q1'::jsonb->>'pouchUsed')::int = 1 and (:'q1'::jsonb->>'pouchCap')::int = 5, '꽉 찬 밭 → 주머니 {queued, pouchUsed 1, pouchCap 5}');
select count(expr_add('pouch ' || g)) from generate_series(2, 5) g;
do $$ begin perform expr_add('pouch 6'); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'pouch_full' then raise; end if; raise notice 'ok - 무료 주머니 5개가 차면 pouch_full'; end $$;
do $$ begin perform expr_add('Pouch 1'); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'duplicate' then raise; end if; raise notice 'ok - 주머니에 있는 표현도 중복으로 본다'; end $$;
select tg_assert(jsonb_array_length(expr_list()->'queued') = 5 and (expr_list()->>'pouchUsed')::int = 5 and (expr_list()->>'pouchCap')::int = 5
  and jsonb_array_length(expr_list()->'active') = 12 and expr_list()->'queued'->0->>'text' = 'pouch 1', 'list: active 12 · queued 5(오래된 순) · pouchCap 5');
insert into daily_talks (client_id, mode, secs, transcript) values ('pq', 60, 70, 'I said pouch 1 and seed 3 today ' || repeat('word ', 25));
select tg_assert((select status from expressions where text = 'pouch 1') = 'queued' and (select status from expressions where text = 'seed 3') = 'used', '주머니 씨앗은 말해도 used가 안 된다(심은 것만)');
select expr_remove((select id from expressions where text = 'seed 5')) as r1 \gset
select tg_assert(:'r1'::jsonb->'promotedExpression'->>'text' = 'pouch 1' and (:'r1'::jsonb->'promotedExpression'->>'slot')::int = 4
  and :'r1'::jsonb->'promotedExpression'->>'status' = 'saved', '뽑은 칸(4번)에 가장 오래된 씨앗이 자동 파종');
select expr_harvest((select id from expressions where text = 'seed 3')) as h \gset
select tg_assert(:'h'::jsonb->'promotedExpression'->>'text' = 'pouch 2' and (:'h'::jsonb->'promotedExpression'->>'slot')::int = 2, '수확한 칸(2번)에 다음 씨앗 파종');
select tg_assert((expr_list()->>'pouchUsed')::int = 3 and jsonb_array_length(expr_list()->'active') = 12, '주머니 3 · 밭은 계속 12');
reset role; insert into subscriptions (user_id, provider, external_id, status, current_period_end) values (:'d', 'manual', 'pouch-pro', 'active', now() + interval '30 days');
set role authenticated; set request.jwt.claim.sub = :'d';
select tg_assert((expr_list()->>'pouchCap')::int = 15, 'PRO 주머니 15');
select count(expr_add('pro pouch ' || g)) from generate_series(1, 12) g;
do $$ begin perform expr_add('pro pouch 13'); raise exception 'ASSERT FAILED'; exception when others then
  if sqlerrm <> 'pouch_full' then raise; end if; raise notice 'ok - PRO 주머니 15개가 차면 pouch_full'; end $$;
select tg_assert(not exists (select 1 from expressions where status = 'queued' and slot is not null) and not exists (select 1 from expressions where status in ('saved','practiced','used') and slot is null), '주머니=칸 없음 · 밭=칸 있음');
reset role;
select 'ALL POUCH TESTS PASSED';
