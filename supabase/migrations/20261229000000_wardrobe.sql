-- 옷장(세트·배경·단품) 상점 + 서버 당근 잔액 + 연속일 + 주간 통계 (2026-12-25)
--  1) profiles: carrots(장부 합계 캐시) · equipped_set · streak_days · last_topic_date — 모두 서버만 바꾼다
--  2) 시리얼로그 당근: 하루 첫 장만 +1 (2~5번째 장은 0). 내 목소리 보너스(하루 1번)는 그대로
--  3) shop_items(상품 목록) · user_items(보유) — 사용자는 읽기만
--  4) shop_list() 일일 진열(무료 6칸 · PRO 12칸 + 1칸 30% 할인) · shop_buy() · shop_equip()
--  5) my_week_stats() 주간 리캡·성장 통계
-- 진열 칸 수·할인율을 바꾸려면 tg_shop_slots()의 상수만 고친다.

-- ───────────── 1) profiles 칸 ─────────────
alter table public.profiles add column if not exists carrots int not null default 0;
alter table public.profiles add column if not exists equipped_set text not null default 'default-studio' check (char_length(equipped_set) <= 60);
alter table public.profiles add column if not exists streak_days int not null default 0;
alter table public.profiles add column if not exists last_topic_date date;
-- 다른 멤버도 내가 입은 세트는 본다(피드 토끼). 당근·연속은 내 RPC로만 (컬럼 권한: 쓰기는 원래대로 닉네임·좌우명·준비 시간만)
grant select (equipped_set) on public.profiles to authenticated;

-- 장부가 바뀔 때마다 잔액 캐시를 맞춘다 (장부가 원본, carrots는 읽기용)
create or replace function public.tg_carrot_cache() returns trigger
language plpgsql security definer set search_path = public, auth as $$
declare u uuid := coalesce(new.user_id, old.user_id);
begin
  if not exists (select 1 from auth.users where id = u) then return null; end if; -- 계정 삭제 중(cascade)
  insert into profiles (user_id, carrots)
  values (u, (select coalesce(sum(amount), 0) from carrot_ledger where user_id = u))
  on conflict (user_id) do update set carrots = excluded.carrots;
  return null;
end $$;
drop trigger if exists carrot_cache on public.carrot_ledger;
create trigger carrot_cache after insert or update or delete on public.carrot_ledger for each row execute function public.tg_carrot_cache();

-- 연속일: 인증한 날(Today's Topic·자유 주제 모두, 1분 + 25단어)이 끊김 없이 이어진 날 수 (마지막 인증일 기준)
-- 방패·쉬어가기 티켓은 아직 앱(기기)에만 있어 서버 연속일에는 안 들어간다
create or replace function public.tg_recalc_streak(u uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
declare n int; last date;
begin
  if not exists (select 1 from auth.users where id = u) then return; end if; -- 계정 삭제 중(cascade)
  with d as (select distinct day from daily_talks where user_id = u and certified),
       g as (select day, day - (row_number() over (order by day))::int as grp from d)
  select count(*), max(day) into n, last from g where grp = (select grp from g order by day desc limit 1);
  insert into profiles (user_id, streak_days, last_topic_date) values (u, coalesce(n, 0), last)
  on conflict (user_id) do update set streak_days = excluded.streak_days, last_topic_date = excluded.last_topic_date;
end $$;
create or replace function public.tg_talk_streak() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform tg_recalc_streak(coalesce(new.user_id, old.user_id));
  return null;
end $$;
drop trigger if exists talk_streak on public.daily_talks;
create trigger talk_streak after insert or update or delete on public.daily_talks for each row execute function public.tg_talk_streak();

-- 오늘·어제 인증이 없으면 0 (끊긴 연속은 마지막 값이 남아 있어도 0으로 본다)
create or replace function public.tg_streak_now(u uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce((select case when last_topic_date >= tg_today() - 1 then streak_days else 0 end from profiles where user_id = u), 0)
$$;

-- 지금까지 기록으로 한 번 채운다
update public.profiles p set carrots = coalesce((select sum(amount) from public.carrot_ledger l where l.user_id = p.user_id), 0);
do $$ declare r record; begin
  for r in select distinct user_id from public.daily_talks loop perform public.tg_recalc_streak(r.user_id); end loop;
end $$;

-- ───────────── 2) 시리얼로그 당근: 하루 첫 장만 ─────────────
-- 그날 남은 장이 하나라도 있으면 +1 유지, 다 지우면 빠진다. 예전 장별 보상(sr:<id>) 줄은 그대로 둔다(지난 날 잔액 보존)
create or replace function public.tg_sr_carrot() returns trigger
language plpgsql security definer set search_path = public, storage as $$
begin
  if tg_op = 'INSERT' then
    perform pg_advisory_xact_lock(hashtext('tg_sr:' || new.user_id || ':' || new.day));
    if not exists (select 1 from carrot_ledger where user_id = new.user_id and day = new.day and kind = 'seereal') then
      insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
      values (new.user_id, new.day, 'seereal', 1, 'srday:' || new.day, 'SeeReal 오늘 첫 장')
      on conflict (user_id, ref_key) do nothing;
    end if;
    if new.voice = 'mine' and new.audio_path is not null
       and exists (select 1 from storage.objects o where o.bucket_id = 'seereal' and o.name = new.audio_path) then
      insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
      values (new.user_id, new.day, 'bonus', 1, 'srvoice:' || new.day, 'SeeReal 내 목소리 보너스')
      on conflict (user_id, ref_key) do nothing;
    end if;
  elsif tg_op = 'DELETE' then
    delete from carrot_ledger where user_id = old.user_id and ref_key = 'sr:' || old.id;
    if not exists (select 1 from seereal_logs l where l.user_id = old.user_id and l.day = old.day and l.id <> old.id) then
      delete from carrot_ledger where user_id = old.user_id and ref_key = 'srday:' || old.day;
    end if;
    if old.voice = 'mine' and not exists (select 1 from seereal_logs l where l.user_id = old.user_id and l.day = old.day
                                            and l.voice = 'mine' and l.id <> old.id) then
      delete from carrot_ledger where user_id = old.user_id and ref_key = 'srvoice:' || old.day;
    end if;
  end if;
  return null;
end $$;

-- ───────────── 3) 상품 · 보유 ─────────────
create table if not exists public.shop_items (
  item_id text primary key check (item_id ~ '^[a-z0-9][a-z0-9:_-]{0,59}$'),
  kind text not null check (kind in ('set', 'bg', 'single')),
  series text not null default 'etc' check (series in ('studio', 'travel', 'job', 'etc')),
  name text not null check (char_length(name) between 1 and 40),
  price int not null check (price between 0 and 100000),
  always boolean not null default false,       -- 처음부터 모두 가진 것(기본 스튜디오). 진열에 안 나온다
  active boolean not null default true,        -- false면 진열·구매 안 됨 (이미 산 사람은 계속 입는다)
  sort int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.shop_items enable row level security;
drop policy if exists "shop items read" on public.shop_items;
create policy "shop items read" on public.shop_items for select to authenticated using (true);
revoke insert, update, delete on public.shop_items from authenticated, anon;
grant select on public.shop_items to authenticated;

insert into public.shop_items (item_id, kind, series, name, price, always, sort)
values ('default-studio', 'set', 'studio', '기본 스튜디오', 0, true, 0)
on conflict (item_id) do nothing;

create table if not exists public.user_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.shop_items(item_id),
  kind text not null check (kind in ('set', 'bg', 'single')),
  source text not null default 'buy' check (source in ('buy', 'grant')),
  price_paid int not null default 0,
  acquired_day date not null default public.tg_today(),
  acquired_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table public.user_items enable row level security;
drop policy if exists "user items own" on public.user_items;
create policy "user items own" on public.user_items for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.user_items from authenticated, anon;
grant select on public.user_items to authenticated;

-- ───────────── 4) 일일 진열 · 구매 · 장착 ─────────────
-- 진열: 날짜(KST)·사용자마다 고정된 순서로 섞어 무료 6칸 · PRO 12칸. PRO는 첫 칸 30% 할인.
-- 어제까지 산 것은 빠지고, 오늘 산 것은 그 자리에 'sold'로 남는다(사도 진열이 바뀌지 않게)
create or replace function public.tg_shop_slots(u uuid, d date)
returns table (slot int, item_id text, kind text, series text, name text, base_price int, price int, discount int, sold boolean)
language sql stable security definer set search_path = public as $$
  with cfg as (select case when tg_is_pro(u) then 12 else 6 end as n, tg_is_pro(u) as pro, 30 as pct),
  cand as (
    select i.* from shop_items i
     where i.active and not i.always and i.price > 0
       and not exists (select 1 from user_items x where x.user_id = u and x.item_id = i.item_id and x.acquired_day < d)),
  ranked as (select c.*, row_number() over (order by md5(u::text || ':' || d::text || ':' || c.item_id)) rn from cand c)
  select r.rn::int, r.item_id, r.kind, r.series, r.name, r.price,
         case when cfg.pro and r.rn = 1 then ceil(r.price * (100 - cfg.pct) / 100.0)::int else r.price end,
         case when cfg.pro and r.rn = 1 then cfg.pct else 0 end,
         exists (select 1 from user_items x where x.user_id = u and x.item_id = r.item_id)
    from ranked r, cfg where r.rn <= cfg.n order by r.rn
$$;

create or replace function public.shop_list() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare u uuid := auth.uid(); d date := tg_today();
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  return jsonb_build_object(
    'day', d,
    'resetsAt', ((d + 1)::timestamp at time zone 'Asia/Seoul'),
    'pro', tg_is_pro(u),
    'carrots', coalesce((select sum(amount) from carrot_ledger where user_id = u), 0),
    'equipped', coalesce((select equipped_set from profiles where user_id = u), 'default-studio'),
    'slots', coalesce((select jsonb_agg(jsonb_build_object('slot', s.slot, 'itemId', s.item_id, 'kind', s.kind, 'series', s.series,
        'name', s.name, 'basePrice', s.base_price, 'price', s.price, 'discount', s.discount, 'sold', s.sold) order by s.slot)
      from tg_shop_slots(u, d) s), '[]'::jsonb),
    'owned', (select jsonb_agg(o order by o->>'acquiredAt') from (
        select jsonb_build_object('itemId', i.item_id, 'kind', i.kind, 'series', i.series, 'name', i.name, 'acquiredAt', null) o
          from shop_items i where i.always
        union all
        select jsonb_build_object('itemId', x.item_id, 'kind', x.kind, 'series', i.series, 'name', i.name, 'acquiredAt', x.acquired_at)
          from user_items x join shop_items i using (item_id) where x.user_id = u) t));
end $$;

-- 구매: 오늘 진열에 있는 것만 · 잔액 확인 · 당근 차감 + 보유 등록을 한 트랜잭션으로
create or replace function public.shop_buy(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); d date := tg_today(); s record; bal int;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  perform tg_ensure_profile(u);
  perform pg_advisory_xact_lock(hashtext('tg_shop:' || u));
  if exists (select 1 from user_items where user_id = u and item_id = p_item)
     or exists (select 1 from shop_items where item_id = p_item and always) then
    raise exception 'owned' using errcode = 'P0001';
  end if;
  select * into s from tg_shop_slots(u, d) t where t.item_id = p_item;
  if not found then raise exception 'not_in_shop' using errcode = 'P0001'; end if;
  select coalesce(sum(amount), 0) into bal from carrot_ledger where user_id = u;
  if bal < s.price then raise exception 'not_enough' using errcode = 'P0001'; end if;
  insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
  values (u, d, 'spend', -s.price, 'buy:' || p_item, left('샵: ' || s.name, 60));
  insert into user_items (user_id, item_id, kind, source, price_paid) values (u, p_item, s.kind, 'buy', s.price);
  return jsonb_build_object('ok', true, 'itemId', p_item, 'price', s.price, 'carrots', bal - s.price);
end $$;

-- 장착: 가진 것(기본 스튜디오 포함)만
create or replace function public.shop_equip(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if not exists (select 1 from user_items where user_id = u and item_id = p_item)
     and not exists (select 1 from shop_items where item_id = p_item and always) then
    raise exception 'not_owned' using errcode = 'P0001';
  end if;
  perform tg_ensure_profile(u);
  update profiles set equipped_set = p_item where user_id = u;
  return jsonb_build_object('ok', true, 'equipped', p_item);
end $$;

-- 운영자 선물·보상 지급 (service_role): select grant_item('<user id>', 'job-chef');
create or replace function public.grant_item(p_user uuid, p_item text) returns void
language sql security definer set search_path = public as $$
  insert into user_items (user_id, item_id, kind, source)
  select p_user, item_id, kind, 'grant' from shop_items where item_id = p_item
  on conflict (user_id, item_id) do nothing
$$;

-- ───────────── 5) 주간 통계 (월~일, KST) ─────────────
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
      'newExpressions', coalesce((select count(*) from user_state s, jsonb_each(case when jsonb_typeof(s.state->'words') = 'object' then s.state->'words' else '{}'::jsonb end) e
          where s.user_id = u and jsonb_typeof(e.value->'ts') = 'number'
            and (to_timestamp((e.value->>'ts')::numeric / 1000) at time zone 'Asia/Seoul')::date between w and w + 6), 0),
      'topicCounts', (select jsonb_agg((select count(*) from daily_talks t where t.user_id = u and t.day = days.d and t.topic = 'topic') order by d) from days),
      'freeCounts', (select jsonb_agg((select count(*) from daily_talks t where t.user_id = u and t.day = days.d and t.topic = 'free') order by d) from days),
      'seerealCounts', (select jsonb_agg((select count(*) from seereal_logs l where l.user_id = u and l.day = days.d) order by d) from days)));
end $$;

-- ───────────── 권한 ─────────────
revoke all on function public.tg_carrot_cache(), public.tg_recalc_streak(uuid), public.tg_talk_streak(), public.tg_streak_now(uuid),
  public.tg_shop_slots(uuid, date), public.grant_item(uuid, text) from public, anon, authenticated;
grant execute on function public.grant_item(uuid, text), public.tg_streak_now(uuid) to service_role;
revoke all on function public.shop_list(), public.shop_buy(text), public.shop_equip(text), public.my_week_stats(date) from public, anon;
grant execute on function public.shop_list(), public.shop_buy(text), public.shop_equip(text), public.my_week_stats(date) to authenticated;
