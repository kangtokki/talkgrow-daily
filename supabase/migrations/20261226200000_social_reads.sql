-- 다른 멤버 기록 읽기 (피드·친구 영어 페이지·반응). 지금 화면은 social.js 예시를 쓰고, 서버를 켜면 이 함수들로 바꾼다.
-- 모두 정식 계정만, 차단한 사이·숨긴 글은 빠진다.

-- ───────────── 반응 (👏 clap · 🔥 fire) ─────────────
create table if not exists public.reactions (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('talk', 'seereal')),
  target uuid not null,
  emoji text not null check (emoji in ('clap', 'fire')),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, target, emoji)
);
alter table public.reactions enable row level security;
drop policy if exists "reactions own" on public.reactions;
create policy "reactions own" on public.reactions for select to authenticated using (user_id = auth.uid());
revoke all on public.reactions from anon;
revoke insert, update, delete on public.reactions from authenticated; -- react() 함수로만
grant select on public.reactions to authenticated;
create index if not exists reactions_target on public.reactions (kind, target);

-- 반응 켜기/끄기. 내가 볼 수 있는 글에만. 돌려줌: 그 글의 {clap, fire, mine:[...]}
create or replace function public.react(p_kind text, p_target uuid, p_emoji text, p_on boolean default true) returns jsonb
language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  if not tg_is_member() then raise exception 'auth' using errcode = 'P0001'; end if;
  if p_on then
    ok := case p_kind
      when 'talk' then exists (select 1 from daily_talks t where t.id = p_target and t.user_id <> auth.uid() and t.shared and t.hidden_at is null and not tg_blocked_with(t.user_id))
      when 'seereal' then exists (select 1 from seereal_logs l where l.id = p_target and l.user_id <> auth.uid() and tg_sr_visible(l))
      else false end;
    if not ok then raise exception 'not_found' using errcode = 'P0001'; end if;
    insert into reactions (user_id, kind, target, emoji) values (auth.uid(), p_kind, p_target, p_emoji) on conflict do nothing;
  else
    delete from reactions where user_id = auth.uid() and kind = p_kind and target = p_target and emoji = p_emoji;
  end if;
  return (select reaction_counts(p_kind, array[p_target]) -> p_target::text);
end $$;

-- 여러 글의 반응 수 한 번에: {"<id>": {"clap":3,"fire":1,"mine":["clap"]}, ...} (차단한 사람의 반응은 세지 않는다)
create or replace function public.reaction_counts(p_kind text, p_targets uuid[]) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(t::text, jsonb_build_object(
      'clap', (select count(*) from reactions r where r.kind = p_kind and r.target = t and r.emoji = 'clap' and not tg_blocked_with(r.user_id)),
      'fire', (select count(*) from reactions r where r.kind = p_kind and r.target = t and r.emoji = 'fire' and not tg_blocked_with(r.user_id)),
      'mine', (select coalesce(jsonb_agg(r.emoji), '[]'::jsonb) from reactions r where r.kind = p_kind and r.target = t and r.user_id = auth.uid()))), '{}'::jsonb)
  from unnest(p_targets[1:100]) t
$$;

-- 글이 지워지면 반응도 지운다
create or replace function public.tg_reactions_gone() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from reactions where kind = case tg_table_name when 'daily_talks' then 'talk' else 'seereal' end and target = old.id;
  return old;
end $$;
drop trigger if exists reactions_gone on public.daily_talks;
create trigger reactions_gone after delete on public.daily_talks for each row execute function public.tg_reactions_gone();
drop trigger if exists reactions_gone on public.seereal_logs;
create trigger reactions_gone after delete on public.seereal_logs for each row execute function public.tg_reactions_gone();

-- ───────────── 친구 영어 페이지 ─────────────
-- 다른 멤버 한 명의 공개 요약: 닉네임·좌우명·연속·최고·총 인증일·이번 달 인증한 날·살아 있는 시리얼로그 수.
-- 받아쓰기 글은 넣지 않는다(공유한 글은 talks 피드로 따로 읽는다). 차단 사이면 not_found
create or replace function public.member_summary(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare pr profiles;
begin
  if not tg_is_member() and p_user <> auth.uid() then raise exception 'auth' using errcode = 'P0001'; end if;
  if tg_blocked_with(p_user) then raise exception 'not_found' using errcode = 'P0001'; end if;
  select * into pr from profiles where user_id = p_user;
  if pr.user_id is null then raise exception 'not_found' using errcode = 'P0001'; end if;
  return (
    with d as (select distinct day from daily_talks where user_id = p_user and certified),
    g as (select day, day - (row_number() over (order by day))::int grp from d),
    s as (select grp, count(*)::int n, max(day) last from g group by grp)
    select jsonb_build_object(
      'userId', p_user, 'me', p_user = auth.uid(),
      'nickname', case when pr.hidden_at is null then pr.nickname else '멤버' end,
      'motto', case when pr.hidden_at is null then pr.motto end,
      'current', coalesce((select n from s where last >= tg_today() - 1 order by last desc limit 1), 0),
      'best', coalesce((select max(n) from s), 0),
      'total', (select count(*) from d),
      'today', exists (select 1 from d where day = tg_today()),
      'monthDays', (select coalesce(jsonb_agg(day order by day), '[]'::jsonb) from d where day >= date_trunc('month', tg_today())::date),
      'srAlive', (select count(*) from seereal_logs l where l.user_id = p_user and tg_sr_visible(l) and l.purged_at is null and l.expires_at > now()),
      'shared', (select count(*) from daily_talks t where t.user_id = p_user and t.shared and t.hidden_at is null)));
end $$;

revoke all on function public.react(text, uuid, text, boolean), public.reaction_counts(text, uuid[]), public.member_summary(uuid) from public, anon;
grant execute on function public.react(text, uuid, text, boolean), public.reaction_counts(text, uuid[]), public.member_summary(uuid) to authenticated;
revoke all on function public.tg_reactions_gone() from public, anon, authenticated;
