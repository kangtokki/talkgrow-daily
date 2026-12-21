-- 주간 랜덤 매칭: 서로 차단한 사람은 같은 그룹에 넣지 않는다.
-- 방법: 무작위 순서로 한 명씩, 남은 자리가 가장 많은 그룹 중 차단 관계가 없는 곳에 넣는다.
--   안 되면 순서를 다시 섞어 최대 20번. 그래도 안 되면 그룹을 하나 늘려(2명 이상 유지) 다시 시도.
--   끝까지 안 되면(예: 딱 2명이 서로 차단) 남는 사람만 혼자 그룹.
create or replace function public.challenge_match(p_week date default null, p_seed double precision default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  w date := coalesce(p_week, tg_week_of(tg_today() + 1)); -- 일요일 밤에 부르면 내일(월)이 속한 주
  pool uuid[]; ids uuid[]; bad text[];
  n int; g int; gmax int; tries int; i int; j int; k int; best int; ok boolean;
  cap int[]; asg int[]; gid bigint; sz int;
  made int := 0; solos int := 0; placed boolean := false;
begin
  if extract(isodow from w) <> 1 then raise exception 'week must be a Monday'; end if;
  perform pg_advisory_xact_lock(hashtext('tg_match:' || w));
  if p_seed is not null then perform setseed(p_seed); end if;

  -- solo 예약
  for ids in select array[e.user_id] from challenge_entries e
              where e.week = w and e.mode = 'solo'
                and not exists (select 1 from challenge_members m where m.week = w and m.user_id = e.user_id) loop
    insert into challenge_groups (week, size, solo) values (w, 1, true) returning id into gid;
    insert into challenge_members (week, user_id, group_id) values (w, ids[1], gid);
    solos := solos + 1;
  end loop;

  select array_agg(user_id order by user_id) into pool from challenge_entries e
   where e.week = w and e.mode = 'random'
     and not exists (select 1 from challenge_members m where m.week = w and m.user_id = e.user_id);
  n := coalesce(array_length(pool, 1), 0);
  if n = 0 then return jsonb_build_object('week', w, 'entrants', 0, 'groups', 0, 'solo', solos, 'apart', 0); end if;

  -- 참가자 사이의 차단 쌍 ('작은id|큰id')
  select coalesce(array_agg(distinct least(b.blocker, b.blocked)::text || '|' || greatest(b.blocker, b.blocked)::text), '{}')
    into bad from blocks b where b.blocker = any(pool) and b.blocked = any(pool);

  if n >= 2 then
    g := ceil(n / 5.0); gmax := greatest(g, n / 2);
    <<grow>>
    while g <= gmax loop
      for tries in 1..20 loop
        select array_agg(x order by random()) into ids from unnest(pool) x;
        cap := array_fill(0, array[g]);
        for k in 1..g loop cap[k] := n / g + case when k <= n % g then 1 else 0 end; end loop;
        asg := array_fill(0, array[n]); ok := true;
        for i in 1..n loop
          best := 0;
          for k in 1..g loop
            continue when cap[k] = 0;
            continue when exists (select 1 from generate_series(1, i - 1) j2
                                   where asg[j2] = k and least(ids[i], ids[j2])::text || '|' || greatest(ids[i], ids[j2])::text = any(bad));
            if best = 0 or cap[k] > cap[best] then best := k; end if;
          end loop;
          if best = 0 then ok := false; exit; end if;
          asg[i] := best; cap[best] := cap[best] - 1;
        end loop;
        if ok then placed := true; exit grow; end if;
        exit when array_length(bad, 1) is null; -- 차단이 없으면 첫 번에 된다
      end loop;
      g := g + 1;
    end loop;
  end if;

  if not placed then
    -- 끝까지 안 되면: 차단 없이 넣을 수 있는 만큼 넣고, 남는 사람은 혼자 그룹 (2명 미만 그룹도 혼자로 바꾼다)
    select array_agg(x order by random()) into ids from unnest(pool) x;
    g := greatest(1, ceil(n / 5.0)::int);
    cap := array_fill(5, array[g]); asg := array_fill(0, array[n]);
    for i in 1..n loop
      for k in 1..g loop
        continue when cap[k] = 0;
        continue when exists (select 1 from generate_series(1, i - 1) j2
                               where asg[j2] = k and least(ids[i], ids[j2])::text || '|' || greatest(ids[i], ids[j2])::text = any(bad));
        asg[i] := k; cap[k] := cap[k] - 1; exit;
      end loop;
    end loop;
  end if;

  -- 그룹 만들기 (1명뿐인 그룹·자리를 못 찾은 사람은 혼자 그룹)
  for k in 1..coalesce(array_length(cap, 1), 0) loop
    select count(*) into sz from generate_series(1, n) i2 where asg[i2] = k;
    if sz >= 2 then
      insert into challenge_groups (week, size, solo) values (w, sz, false) returning id into gid;
      insert into challenge_members (week, user_id, group_id) select w, ids[i2], gid from generate_series(1, n) i2 where asg[i2] = k;
      made := made + 1;
    elsif sz = 1 then
      for i in 1..n loop if asg[i] = k then asg[i] := 0; end if; end loop;
    end if;
  end loop;
  for i in 1..n loop
    if asg[i] = 0 then
      insert into challenge_groups (week, size, solo) values (w, 1, true) returning id into gid;
      insert into challenge_members (week, user_id, group_id) values (w, ids[i], gid);
      solos := solos + 1;
    end if;
  end loop;
  return jsonb_build_object('week', w, 'entrants', n, 'groups', made, 'solo', solos, 'apart', coalesce(array_length(bad, 1), 0));
end $$;
revoke all on function public.challenge_match(date, double precision) from public, anon, authenticated;
grant execute on function public.challenge_match(date, double precision) to service_role;
