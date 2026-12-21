-- 주간 랜덤 매칭: 서로 차단한 사람은 같은 그룹이 되지 않는다 (20261226500000_match_blocks.sql)
\set ON_ERROR_STOP 1
reset role;
insert into auth.users (id) select ('cccc' || lpad(g::text, 4, '0') || '-0000-0000-0000-000000000000')::uuid from generate_series(1, 9) g;
create temp table u as select g, ('cccc' || lpad(g::text, 4, '0') || '-0000-0000-0000-000000000000')::uuid id from generate_series(1, 9) g;
grant select on u to service_role;

-- 차단 쌍이 같은 그룹에 있으면 그 수를 센다
create or replace function pg_temp.clash(w date) returns int language sql as $$
  select count(*)::int from challenge_members a join challenge_members b on a.group_id = b.group_id and a.user_id < b.user_id
   join blocks k on (k.blocker = a.user_id and k.blocked = b.user_id) or (k.blocker = b.user_id and k.blocked = a.user_id)
   where a.week = w
$$;

-- 1) 딱 2명이 서로 차단 → 둘 다 혼자
insert into blocks (blocker, blocked) select (select id from u where g = 1), (select id from u where g = 2);
insert into challenge_entries (week, user_id) select tg_week_of(tg_today()) + 70, id from u where g in (1, 2);
set role service_role;
select tg_assert((challenge_match(tg_week_of(tg_today()) + 70, 0.1)->>'solo')::int = 2, '2명이 서로 차단이면 둘 다 혼자 (같은 그룹 안 됨)');
reset role;

-- 2) 4명 중 1·2 차단 → 4명 한 그룹은 안 되니 2+2로 나눈다
insert into challenge_entries (week, user_id) select tg_week_of(tg_today()) + 77, id from u where g in (1, 2, 3, 4);
set role service_role;
select tg_assert((challenge_match(tg_week_of(tg_today()) + 77, 0.2)->>'groups')::int = 2, '4명 중 차단 1쌍 → 2명씩 두 그룹');
reset role;
select tg_assert(pg_temp.clash(tg_week_of(tg_today()) + 77) = 0, '차단한 두 사람은 다른 그룹');
select tg_assert((select min(size) from challenge_groups where week = tg_week_of(tg_today()) + 77) >= 2, '그룹은 2명 이상');

-- 3) 9명, 차단 3쌍(1-2, 3-4, 1-5) → 여러 번 섞어도 같은 그룹 없음, 모두 2~5명 그룹
insert into blocks (blocker, blocked) select (select id from u where g = 3), (select id from u where g = 4);
insert into blocks (blocker, blocked) select (select id from u where g = 5), (select id from u where g = 1);
do $$ declare s int; w date; begin
  for s in 1..12 loop
    w := tg_week_of(tg_today()) + 7 * (20 + s);
    insert into challenge_entries (week, user_id) select w, id from u;
    perform challenge_match(w, s / 13.0);
    if pg_temp.clash(w) > 0 then raise exception 'ASSERT FAILED: 차단 쌍이 같은 그룹 (seed %)', s; end if;
    if exists (select 1 from challenge_groups where week = w and solo) then raise exception 'ASSERT FAILED: 9명인데 혼자 그룹'; end if;
    if (select sum(size) from challenge_groups where week = w) <> 9 then raise exception 'ASSERT FAILED: 인원 수가 안 맞음'; end if;
  end loop;
  raise notice 'ok - 9명·차단 3쌍: 12번 섞어도 차단한 사람끼리 같은 그룹 없음, 모두 2~5명';
end $$;

-- 4) 차단이 없으면 예전과 같다 (7명 → 4+3)
delete from blocks;
insert into challenge_entries (week, user_id) select tg_week_of(tg_today()) + 420, id from u where g <= 7;
set role service_role; select challenge_match(tg_week_of(tg_today()) + 420, 0.5); reset role;
select tg_assert((select array_agg(size order by size) from challenge_groups where week = tg_week_of(tg_today()) + 420) = array[3, 4], '차단이 없으면 예전처럼 4+3');
select 'ALL MATCH BLOCK TESTS PASSED';
