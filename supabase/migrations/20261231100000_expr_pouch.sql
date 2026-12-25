-- 당근밭 씨앗 주머니 (2026-12-25)
--  · 12칸이 꽉 차도 저장 흐름이 끊기지 않게: 주머니(status='queued', slot=null)에 담는다. 무료 5개 · PRO 15개
--  · 주머니까지 차면 pouch_full
--  · 수확·뽑기로 칸이 비면 주머니에서 가장 오래된 씨앗 1개를 자동으로 심는다(saved) → 응답의 promotedExpression
--  · 주머니 씨앗은 아직 심은 게 아니라 말하기 자동 used 판정 대상이 아니다(심긴 뒤부터)
--  · 기존 단어장 이관(expr_import)도 칸이 모자라면 주머니에 담고, 주머니까지 차면 left로 돌려준다

alter table public.expressions drop constraint if exists expressions_status_check;
alter table public.expressions add constraint expressions_status_check
  check (status in ('queued', 'saved', 'practiced', 'used', 'harvested'));
alter table public.expressions drop constraint if exists expressions_check;
alter table public.expressions add constraint expressions_check
  check ((status in ('harvested', 'queued')) = (slot is null));
-- 한 트랜잭션에서 여러 개를 넣어도(이관) 심은 순서가 남도록 실제 시각으로 찍는다
alter table public.expressions alter column created_at set default clock_timestamp();
create index if not exists expressions_queued on public.expressions (user_id, created_at) where status = 'queued';

create or replace function public.tg_pouch_cap(u uuid) returns int
language sql stable security definer set search_path = public as $$
  select case when tg_is_pro(u) then 15 else 5 end
$$;
create or replace function public.tg_pouch_used(u uuid) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from expressions where user_id = u and status = 'queued'
$$;
create or replace function public.tg_free_slot(u uuid) returns int
language sql stable security definer set search_path = public as $$
  select min(g) from generate_series(0, 11) g where not exists (select 1 from expressions x where x.user_id = u and x.slot = g)
$$;

-- 빈 칸이 있으면 주머니의 가장 오래된 씨앗 1개를 심는다. 심은 표현(json) 또는 null
create or replace function public.tg_expr_promote(u uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare s int := tg_free_slot(u); e expressions;
begin
  if s is null then return null; end if;
  update expressions set status = 'saved', slot = s
   where id = (select id from expressions where user_id = u and status = 'queued' order by created_at, id limit 1)
  returning * into e;
  if not found then return null; end if;
  return tg_expr_json(e);
end $$;

create or replace function public.expr_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  return jsonb_build_object(
    'max', 12,
    'active', coalesce((select jsonb_agg(tg_expr_json(e) order by e.slot) from expressions e where e.user_id = u and e.slot is not null), '[]'::jsonb),
    'queued', coalesce((select jsonb_agg(tg_expr_json(e) order by e.created_at, e.id) from expressions e where e.user_id = u and e.status = 'queued'), '[]'::jsonb),
    'pouchUsed', tg_pouch_used(u),
    'pouchCap', tg_pouch_cap(u),
    'mastered', coalesce((select jsonb_agg(tg_expr_json(e) order by e.harvested_at desc) from expressions e where e.user_id = u and e.status = 'harvested'), '[]'::jsonb),
    'harvestCarrotsToday', (select count(*) from carrot_ledger where user_id = u and kind = 'harvest' and day = tg_today()),
    'harvestCarrotCap', tg_harvest_cap());
end $$;

-- 심기: 빈 칸 → saved, 칸이 없으면 주머니(queued), 주머니도 차면 pouch_full
create or replace function public.expr_add(p_text text, p_ko text default null, p_source text default 'topic') returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); t text := btrim(coalesce(p_text, '')); s int; e expressions; used int; cap int;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if tg_expr_norm(t) = '' or char_length(t) > 120 or char_length(coalesce(p_ko, '')) > 120
     or coalesce(p_source, 'topic') not in ('topic', 'free', 'seereal') then
    raise exception 'bad_input' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  if exists (select 1 from expressions where user_id = u and status <> 'harvested' and tg_expr_norm(text) = tg_expr_norm(t)) then
    raise exception 'duplicate' using errcode = 'P0001';
  end if;
  s := tg_free_slot(u);
  used := tg_pouch_used(u); cap := tg_pouch_cap(u);
  if s is null then
    if used >= cap then raise exception 'pouch_full' using errcode = 'P0001'; end if;
    insert into expressions (user_id, text, ko, source, status, slot)
    values (u, t, nullif(btrim(p_ko), ''), coalesce(p_source, 'topic'), 'queued', null) returning * into e;
    used := used + 1;
  else
    insert into expressions (user_id, text, ko, source, slot)
    values (u, t, nullif(btrim(p_ko), ''), coalesce(p_source, 'topic'), s) returning * into e;
  end if;
  return tg_expr_json(e) || jsonb_build_object('queued', e.status = 'queued', 'pouchUsed', used, 'pouchCap', cap);
end $$;

-- 뽑기: 밭의 saved·practiced, 또는 주머니 씨앗. 밭에서 뽑으면 주머니 씨앗 하나가 그 칸으로
create or replace function public.expr_remove(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions; p jsonb;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  select * into e from expressions where id = p_id and user_id = u for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if e.status not in ('queued', 'saved', 'practiced') then raise exception 'bad_status' using errcode = 'P0001'; end if;
  delete from expressions where id = p_id;
  if e.slot is not null then p := tg_expr_promote(u); end if;
  return jsonb_build_object('ok', true, 'slot', e.slot, 'promotedExpression', p);
end $$;

-- 수확: used일 때만. harvested + 칸 비움 + 당근(하루 3개) + 주머니 씨앗 자동 파종 을 한 트랜잭션에
create or replace function public.expr_harvest(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions; c int := 0; today int; p jsonb;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  select * into e from expressions where id = p_id and user_id = u for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if e.status = 'harvested' then raise exception 'already_harvested' using errcode = 'P0001'; end if;
  if e.status <> 'used' then raise exception 'not_used' using errcode = 'P0001'; end if;
  update expressions set status = 'harvested', slot = null, harvested_at = now() where id = p_id returning * into e;
  select count(*) into today from carrot_ledger where user_id = u and kind = 'harvest' and day = tg_today();
  if today < tg_harvest_cap() then
    insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
    values (u, tg_today(), 'harvest', 1, 'harvest:' || p_id, left('수확: ' || e.text, 60))
    on conflict (user_id, ref_key) do nothing;
    c := 1;
  end if;
  p := tg_expr_promote(u);
  return jsonb_build_object('ok', true, 'carrot', c, 'carrots', (select coalesce(sum(amount), 0) from carrot_ledger where user_id = u),
    'expression', tg_expr_json(e), 'promotedExpression', p);
end $$;

-- 기존 단어장 이관: 빈 칸 → saved, 남으면 주머니, 그래도 남으면 left (계정당 한 번)
create or replace function public.expr_import(p_items jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); it jsonb; t text; k text; s int; cap int; used int;
  done jsonb := '[]'::jsonb; queued jsonb := '[]'::jsonb; left_ jsonb := '[]'::jsonb; skipped int := 0; e expressions;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' then raise exception 'bad_input' using errcode = 'P0001'; end if;
  perform tg_ensure_profile(u);
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  if (select expr_imported_at from profiles where user_id = u) is not null then
    return jsonb_build_object('already', true, 'imported', '[]'::jsonb, 'queued', '[]'::jsonb, 'left', '[]'::jsonb, 'skipped', 0);
  end if;
  cap := tg_pouch_cap(u); used := tg_pouch_used(u);
  for it in select value from jsonb_array_elements(p_items) with ordinality x(value, n) where n <= 200 order by n loop
    t := btrim(coalesce(it->>'text', ''));
    k := nullif(btrim(left(coalesce(it->>'ko', ''), 120)), '');
    if tg_expr_norm(t) = '' or char_length(t) > 120
       or exists (select 1 from expressions where user_id = u and status <> 'harvested' and tg_expr_norm(text) = tg_expr_norm(t)) then
      skipped := skipped + 1; continue;
    end if;
    s := tg_free_slot(u);
    if s is not null then
      insert into expressions (user_id, text, ko, source, slot) values (u, t, k, 'topic', s) returning * into e;
      done := done || tg_expr_json(e);
    elsif used < cap then
      insert into expressions (user_id, text, ko, source, status, slot) values (u, t, k, 'topic', 'queued', null) returning * into e;
      queued := queued || tg_expr_json(e); used := used + 1;
    else
      left_ := left_ || jsonb_build_object('text', t, 'ko', k);
    end if;
  end loop;
  update profiles set expr_imported_at = now() where user_id = u;
  return jsonb_build_object('already', false, 'imported', done, 'queued', queued, 'left', left_, 'skipped', skipped);
end $$;

revoke all on function public.tg_pouch_cap(uuid), public.tg_pouch_used(uuid), public.tg_free_slot(uuid), public.tg_expr_promote(uuid)
  from public, anon, authenticated;
