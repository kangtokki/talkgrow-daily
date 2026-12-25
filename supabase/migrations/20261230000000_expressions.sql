-- 표현 당근밭 + 옷장 상품 확정 (2026-12-25)
--  1) 상품: 기본 스튜디오 0 · 여행지 10종 각 10 · 직업 15종 각 15 (id는 임시 travel-01.. · job-01.. — 이름을 바꿔도 산 기록이 따라간다)
--  2) expressions: 활성(심은) 표현 최대 12칸, 수확한 표현은 평생 보관(마스터 도감)
--     saved → practiced(연습) → used(실제 말하기에서 씀, 서버가 자동 판정) → harvested(수확, 당근 +1)
--  3) 자동 사용 감지: 말하기·시리얼로그 받아쓰기가 저장될 때, coach feedback 때
--  4) 수확 당근: 한 표현에 한 번, 하루 3개까지 (앱 당근밭 규칙) — 넘으면 수확은 되고 당근만 0
--  5) my_export에 보유 아이템·표현 추가, 주간 통계 newExpressions = 이번 주에 심은 표현 수

-- ───────────── 1) 상품 ─────────────
alter table public.user_items drop constraint if exists user_items_item_id_fkey;
alter table public.user_items add constraint user_items_item_id_fkey
  foreign key (item_id) references public.shop_items(item_id) on update cascade;
insert into public.shop_items (item_id, kind, series, name, price, sort)
select 'travel-' || lpad(g::text, 2, '0'), 'set', 'travel', '여행지 ' || g, 10, g from generate_series(1, 10) g
union all
select 'job-' || lpad(g::text, 2, '0'), 'set', 'job', '직업 ' || g, 15, 100 + g from generate_series(1, 15) g
on conflict (item_id) do update set price = excluded.price, series = excluded.series, active = true;

-- ───────────── 당근 장부 종류에 수확 추가 ─────────────
alter table public.carrot_ledger drop constraint if exists carrot_ledger_kind_check;
alter table public.carrot_ledger add constraint carrot_ledger_kind_check
  check (kind in ('daily','seereal','bonus','quest','streak','spend','admin','harvest'));

-- ───────────── 2) 표현 ─────────────
-- 비교용 정규화: 소문자 · 영어 글자·숫자·아포스트로피만 · 띄어쓰기 하나로
create or replace function public.tg_expr_norm(t text) returns text
language sql immutable as $$
  select btrim(regexp_replace(regexp_replace(lower(coalesce(t, '')), '[’‘]', '''', 'g'), '[^a-z0-9'']+', ' ', 'g'))
$$;

create table if not exists public.expressions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 120),
  ko text check (ko is null or char_length(ko) <= 120),
  source text not null default 'topic' check (source in ('topic', 'free', 'seereal')),
  status text not null default 'saved' check (status in ('saved', 'practiced', 'used', 'harvested')),
  slot smallint check (slot between 0 and 11),
  used_ref text check (used_ref is null or char_length(used_ref) <= 100), -- 어디서 썼는지: coach · talk:<client_id> · sr:<client_id>
  created_at timestamptz not null default now(),
  practiced_at timestamptz,
  used_at timestamptz,
  harvested_at timestamptz,
  check ((status = 'harvested') = (slot is null))
);
create unique index if not exists expressions_slot on public.expressions (user_id, slot) where slot is not null;
create unique index if not exists expressions_active_text on public.expressions (user_id, public.tg_expr_norm(text)) where status <> 'harvested';
create index if not exists expressions_user_created on public.expressions (user_id, created_at);
alter table public.expressions enable row level security;
drop policy if exists "expressions own" on public.expressions;
create policy "expressions own" on public.expressions for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.expressions from authenticated, anon;
grant select on public.expressions to authenticated;

create or replace function public.tg_expr_json(e public.expressions) returns jsonb
language sql immutable as $$
  select jsonb_build_object('id', e.id, 'text', e.text, 'ko', e.ko, 'source', e.source, 'status', e.status, 'slot', e.slot,
    'createdAt', e.created_at, 'practicedAt', e.practiced_at, 'usedAt', e.used_at, 'harvestedAt', e.harvested_at)
$$;

-- 수확 당근 하루 상한 (앱 당근밭: 하루 3개)
create or replace function public.tg_harvest_cap() returns int language sql immutable as $$ select 3 $$;

create or replace function public.expr_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  return jsonb_build_object(
    'max', 12,
    'active', coalesce((select jsonb_agg(tg_expr_json(e) order by e.slot) from expressions e where e.user_id = u and e.status <> 'harvested'), '[]'::jsonb),
    'mastered', coalesce((select jsonb_agg(tg_expr_json(e) order by e.harvested_at desc) from expressions e where e.user_id = u and e.status = 'harvested'), '[]'::jsonb),
    'harvestCarrotsToday', (select count(*) from carrot_ledger where user_id = u and kind = 'harvest' and day = tg_today()),
    'harvestCarrotCap', tg_harvest_cap());
end $$;

create or replace function public.expr_add(p_text text, p_ko text default null, p_source text default 'topic') returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); t text := btrim(coalesce(p_text, '')); s int; e expressions;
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
  select min(g) into s from generate_series(0, 11) g
   where not exists (select 1 from expressions x where x.user_id = u and x.slot = g);
  if s is null then raise exception 'garden_full' using errcode = 'P0001'; end if;
  insert into expressions (user_id, text, ko, source, slot) values (u, t, nullif(btrim(p_ko), ''), coalesce(p_source, 'topic'), s)
  returning * into e;
  return tg_expr_json(e);
end $$;

-- 심어 둔 것(saved·practiced)만 뽑는다. 쓴 표현(used)은 수확하면 된다
create or replace function public.expr_remove(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  select * into e from expressions where id = p_id and user_id = u for update;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  if e.status not in ('saved', 'practiced') then raise exception 'bad_status' using errcode = 'P0001'; end if;
  delete from expressions where id = p_id;
  return jsonb_build_object('ok', true, 'slot', e.slot);
end $$;

create or replace function public.expr_practice(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  update expressions set status = 'practiced', practiced_at = now()
   where id = p_id and user_id = u and status = 'saved' returning * into e;
  if not found then
    select * into e from expressions where id = p_id and user_id = u;
    if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  end if;
  return tg_expr_json(e); -- 이미 연습·사용·수확한 것은 그대로 돌려준다
end $$;

-- 수확: used일 때만. 같은 트랜잭션에서 harvested + 칸 비움 + 당근 (두 번 눌러도 한 번)
create or replace function public.expr_harvest(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); e expressions; c int := 0; today int;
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
  return jsonb_build_object('ok', true, 'carrot', c, 'carrots', (select coalesce(sum(amount), 0) from carrot_ledger where user_id = u),
    'expression', tg_expr_json(e));
end $$;

-- ───────────── 3) 자동 사용 감지 ─────────────
-- 받아쓰기 안에 심어 둔 표현(saved·practiced)이 그대로 들어 있으면 used로. 단어 경계 기준, 대소문자·문장부호 무시
-- (활용형은 못 잡는다: "take a break" ↔ "took a break"는 다른 표현으로 본다)
create or replace function public.tg_expr_detect(u uuid, t text, ref text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare hay text := ' ' || tg_expr_norm(t) || ' '; out jsonb;
begin
  if u is null or hay = '  ' then return '[]'::jsonb; end if;
  with hit as (
    update expressions e set status = 'used', used_at = now(), used_ref = left(ref, 100)
     where e.user_id = u and e.status in ('saved', 'practiced') and tg_expr_norm(e.text) <> ''
       and position(' ' || tg_expr_norm(e.text) || ' ' in hay) > 0
    returning e.id, e.text)
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'text', text)), '[]'::jsonb) into out from hit;
  return out;
end $$;

create or replace function public.tg_talk_expr() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.transcript is not null and (tg_op = 'INSERT' or new.transcript is distinct from old.transcript) then
    perform tg_expr_detect(new.user_id, new.transcript, case when tg_table_name = 'seereal_logs' then 'sr:' else 'talk:' end || new.client_id);
  end if;
  return null;
end $$;
drop trigger if exists talk_expr on public.daily_talks;
create trigger talk_expr after insert or update of transcript on public.daily_talks for each row execute function public.tg_talk_expr();
drop trigger if exists sr_expr on public.seereal_logs;
create trigger sr_expr after insert or update of transcript on public.seereal_logs for each row execute function public.tg_talk_expr();

-- coach feedback(Edge Function, service_role)이 부른다
create or replace function public.expr_mark_used(p_user uuid, p_text text) returns jsonb
language sql security definer set search_path = public as $$
  select tg_expr_detect(p_user, left(p_text, 6000), 'coach')
$$;

-- ───────────── 5) 내보내기 · 주간 통계 ─────────────
do $$ begin
  if not exists (select 1 from pg_proc where proname = 'tg_export_base' and pronamespace = 'public'::regnamespace) then
    alter function public.my_export() rename to tg_export_base;
  end if;
end $$;
revoke all on function public.tg_export_base() from public, anon, authenticated;
create or replace function public.my_export() returns jsonb
language sql stable security definer set search_path = public as $$
  select tg_export_base() || jsonb_build_object(
    'items', (select coalesce(jsonb_agg(jsonb_build_object('itemId', i.item_id, 'kind', i.kind, 'source', i.source, 'pricePaid', i.price_paid, 'acquiredAt', i.acquired_at) order by i.acquired_at), '[]')
              from user_items i where i.user_id = auth.uid()),
    'expressions', (select coalesce(jsonb_agg(tg_expr_json(e) order by e.created_at), '[]') from expressions e where e.user_id = auth.uid()))
$$;

-- newExpressions: 이번 주에 당근밭에 심은 표현 수 (서버 표현이 하나도 없는 사람은 예전처럼 앱 단어장 기준)
create or replace function public.tg_week_new_expr(u uuid, w date) returns int
language sql stable security definer set search_path = public as $$
  select case when exists (select 1 from expressions where user_id = u)
    then (select count(*)::int from expressions where user_id = u and (created_at at time zone 'Asia/Seoul')::date between w and w + 6)
    else coalesce((select count(*)::int from user_state s, jsonb_each(case when jsonb_typeof(s.state->'words') = 'object' then s.state->'words' else '{}'::jsonb end) e
          where s.user_id = u and jsonb_typeof(e.value->'ts') = 'number'
            and (to_timestamp((e.value->>'ts')::numeric / 1000) at time zone 'Asia/Seoul')::date between w and w + 6), 0) end
$$;
create or replace function public.my_week_stats(p_week date default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); w date := tg_week_of(coalesce(p_week, tg_today()));
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  return (
    with days as (select (w + g)::date d from generate_series(0, 6) g)
    select jsonb_build_object(
      'weekStart', w,
      'streakDays', tg_streak_now(u),
      'lastTopicDate', (select last_topic_date from profiles where user_id = u),
      'weekDays', (select jsonb_agg(exists (select 1 from daily_talks t where t.user_id = u and t.day = days.d and t.certified) order by d) from days),
      'wordsThisWeek', coalesce((select sum(words) from daily_talks where user_id = u and day between w and w + 6), 0)
                     + coalesce((select sum(words) from seereal_logs where user_id = u and day between w and w + 6), 0),
      'longestSec', coalesce((select round(max(secs))::int from daily_talks where user_id = u and day between w and w + 6), 0),
      'newExpressions', tg_week_new_expr(u, w),
      'harvestedThisWeek', (select count(*) from expressions where user_id = u and status = 'harvested'
                              and (harvested_at at time zone 'Asia/Seoul')::date between w and w + 6),
      'topicCounts', (select jsonb_agg((select count(*) from daily_talks t where t.user_id = u and t.day = days.d and t.topic = 'topic') order by d) from days),
      'freeCounts', (select jsonb_agg((select count(*) from daily_talks t where t.user_id = u and t.day = days.d and t.topic = 'free') order by d) from days),
      'seerealCounts', (select jsonb_agg((select count(*) from seereal_logs l where l.user_id = u and l.day = days.d) order by d) from days)));
end $$;

-- ───────────── 권한 ─────────────
revoke all on function public.tg_expr_detect(uuid, text, text), public.tg_talk_expr(), public.expr_mark_used(uuid, text),
  public.tg_week_new_expr(uuid, date) from public, anon, authenticated;
grant execute on function public.expr_mark_used(uuid, text) to service_role;
revoke all on function public.expr_list(), public.expr_add(text, text, text), public.expr_remove(uuid), public.expr_practice(uuid),
  public.expr_harvest(uuid), public.my_export() from public, anon;
grant execute on function public.expr_list(), public.expr_add(text, text, text), public.expr_remove(uuid), public.expr_practice(uuid),
  public.expr_harvest(uuid), public.my_export() to authenticated;
