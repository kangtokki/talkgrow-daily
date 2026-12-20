-- 길드 = 고정 방 (2026-12-20). 주간 랜덤 챌린지와 달리 멤버가 매주 바뀌지 않는다.
--  - 방장이 만들고 초대 코드(6자리)로 들어온다. 정원 2~20명, 한 사람은 길드 3개까지.
--  - 길드 보드: 멤버별 오늘 1분 인증·시리얼로그·쉬는 중, 이번 주 인증 수 (랜덤 챌린지 보드와 같은 모양)
--  - 길드원끼리 콕 찌르기, 시리얼로그 visibility 'group'은 이번 주 챌린지 그룹 + 같은 길드에게 보인다.
--  - 방장이 나가면 가장 오래된 멤버가 방장, 아무도 없으면 길드를 지운다.
-- 앱의 st.guild 필드({name,type,grade,cap,rules:{daily,room,pick},intro})와 같은 모양.

create table if not exists public.guilds (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  type text not null default 'OPIc' check (type in ('OPIc','TOEIC Speaking','IELTS','Free')),
  grade text check (grade is null or char_length(grade) <= 10),
  cap int not null default 6 check (cap between 2 and 20),
  rules jsonb not null default '{"daily":true,"room":1,"pick":true}'::jsonb check (pg_column_size(rules) <= 2048),
  intro text check (intro is null or char_length(intro) <= 40),
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  created_at timestamptz not null default now()
);
create table if not exists public.guild_members (
  guild_id uuid not null references public.guilds(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  primary key (guild_id, user_id)
);
create index if not exists guild_members_user on public.guild_members (user_id);
alter table public.guilds enable row level security;
alter table public.guild_members enable row level security;

-- 정책 안 재귀를 피하려고 security definer로 내 길드 id만
create or replace function public.tg_my_guilds() returns setof uuid
language sql stable security definer set search_path = public as $$
  select guild_id from guild_members where user_id = auth.uid()
$$;
create or replace function public.tg_same_guild(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from guild_members a join guild_members b on a.guild_id = b.guild_id
                  where a.user_id = auth.uid() and b.user_id = other)
$$;

drop policy if exists "guilds read mine" on public.guilds;
create policy "guilds read mine" on public.guilds for select to authenticated using (id in (select public.tg_my_guilds()));
drop policy if exists "guild members read" on public.guild_members;
create policy "guild members read" on public.guild_members for select to authenticated using (guild_id in (select public.tg_my_guilds()));
grant select on public.guilds, public.guild_members to authenticated;
-- 쓰기는 아래 RPC로만

-- 시리얼로그 'group' 공개 범위와 콕 찌르기를 길드원에게도 (랜덤 챌린지 그룹 OR 같은 길드)
create or replace function public.tg_same_group(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from challenge_members a join challenge_members b on a.group_id = b.group_id
     where a.user_id = auth.uid() and b.user_id = other and a.week = tg_week_of(tg_today()))
  or public.tg_same_guild(other)
$$;

-- 헷갈리는 글자(0 O 1 I)를 뺀 6자리 코드
create or replace function public.tg_guild_code() returns text
language plpgsql volatile set search_path = public as $$
declare abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; i int;
begin
  loop
    c := '';
    for i in 1..6 loop c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from guilds where code = c);
  end loop;
  return c;
end $$;

create or replace function public.tg_guild_json(g public.guilds) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', g.id, 'name', g.name, 'type', g.type, 'grade', g.grade, 'cap', g.cap, 'rules', g.rules,
    'intro', g.intro, 'code', g.code, 'createdAt', g.created_at, 'ownerId', g.owner_id, 'isOwner', g.owner_id = auth.uid(),
    'count', (select count(*) from guild_members m where m.guild_id = g.id))
$$;

-- 만들기 → {id, code, …}
create or replace function public.guild_create(p_name text, p_type text default 'OPIc', p_grade text default null,
  p_cap int default 6, p_rules jsonb default null, p_intro text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g guilds;
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if (select count(*) from guild_members where user_id = auth.uid()) >= 3 then raise exception 'guild_limit' using errcode = 'P0001'; end if;
  insert into guilds (owner_id, name, type, grade, cap, rules, intro, code)
  values (auth.uid(), btrim(p_name), coalesce(p_type, 'OPIc'), nullif(btrim(coalesce(p_grade, '')), ''), coalesce(p_cap, 6),
          coalesce(p_rules, '{"daily":true,"room":1,"pick":true}'::jsonb), nullif(btrim(coalesce(p_intro, '')), ''), tg_guild_code())
  returning * into g;
  insert into guild_members (guild_id, user_id, role) values (g.id, auth.uid(), 'owner');
  return tg_guild_json(g);
end $$;

-- 초대 코드로 들어가기 (대소문자·공백 무시)
create or replace function public.guild_join(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g guilds;
begin
  if auth.uid() is null then raise exception 'auth' using errcode = 'P0001'; end if;
  select * into g from guilds where code = upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g')) for update;
  if not found then raise exception 'guild_not_found' using errcode = 'P0001'; end if;
  if exists (select 1 from guild_members where guild_id = g.id and user_id = auth.uid()) then return tg_guild_json(g); end if;
  if (select count(*) from guild_members where user_id = auth.uid()) >= 3 then raise exception 'guild_limit' using errcode = 'P0001'; end if;
  if (select count(*) from guild_members where guild_id = g.id) >= g.cap then raise exception 'guild_full' using errcode = 'P0001'; end if;
  insert into guild_members (guild_id, user_id) values (g.id, auth.uid());
  return tg_guild_json(g);
end $$;

-- 나가기: 방장이면 가장 오래된 멤버에게 넘기고, 아무도 없으면 지운다
create or replace function public.guild_leave(p_guild uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g guilds; nxt uuid;
begin
  select * into g from guilds where id = p_guild for update;
  if not found or not exists (select 1 from guild_members where guild_id = p_guild and user_id = auth.uid()) then
    raise exception 'not_member' using errcode = 'P0001';
  end if;
  delete from guild_members where guild_id = p_guild and user_id = auth.uid();
  if g.owner_id = auth.uid() then
    select user_id into nxt from guild_members where guild_id = p_guild order by joined_at, user_id limit 1;
    if nxt is null then delete from guilds where id = p_guild; return jsonb_build_object('left', true, 'deleted', true); end if;
    update guilds set owner_id = nxt where id = p_guild;
    update guild_members set role = 'owner' where guild_id = p_guild and user_id = nxt;
  end if;
  return jsonb_build_object('left', true, 'deleted', false);
end $$;

-- 방장만: 설정 바꾸기 / 코드 새로 / 내보내기 / 길드 지우기
create or replace function public.tg_guild_owner(p_guild uuid) returns guilds
language plpgsql security definer set search_path = public as $$
declare g guilds;
begin
  select * into g from guilds where id = p_guild for update;
  if not found then raise exception 'guild_not_found' using errcode = 'P0001'; end if;
  if g.owner_id is distinct from auth.uid() then raise exception 'not_owner' using errcode = 'P0001'; end if;
  return g;
end $$;
revoke all on function public.tg_guild_owner(uuid) from public, anon, authenticated;

create or replace function public.guild_update(p_guild uuid, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare g guilds := tg_guild_owner(p_guild);
begin
  if p_patch ? 'cap' and (p_patch->>'cap')::int < (select count(*) from guild_members where guild_id = p_guild) then
    raise exception 'cap_below_members' using errcode = 'P0001';
  end if;
  update guilds set
    name = coalesce(nullif(btrim(p_patch->>'name'), ''), name),
    type = coalesce(p_patch->>'type', type),
    grade = case when p_patch ? 'grade' then nullif(btrim(coalesce(p_patch->>'grade', '')), '') else grade end,
    cap = coalesce((p_patch->>'cap')::int, cap),
    rules = coalesce(p_patch->'rules', rules),
    intro = case when p_patch ? 'intro' then nullif(btrim(coalesce(p_patch->>'intro', '')), '') else intro end
  where id = p_guild returning * into g;
  return tg_guild_json(g);
end $$;

create or replace function public.guild_new_code(p_guild uuid) returns text
language plpgsql security definer set search_path = public as $$
declare g guilds := tg_guild_owner(p_guild); c text := tg_guild_code();
begin update guilds set code = c where id = p_guild; return c; end $$;

create or replace function public.guild_kick(p_guild uuid, p_user uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare g guilds := tg_guild_owner(p_guild); n int;
begin
  if p_user = auth.uid() then raise exception 'self' using errcode = 'P0001'; end if;
  delete from guild_members where guild_id = p_guild and user_id = p_user;
  get diagnostics n = row_count; return n > 0;
end $$;

create or replace function public.guild_delete(p_guild uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare g guilds := tg_guild_owner(p_guild);
begin delete from guilds where id = p_guild; return true; end $$;

-- 내 길드 목록
create or replace function public.guild_mine() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(tg_guild_json(g) order by m.joined_at), '[]'::jsonb)
    from guild_members m join guilds g on g.id = m.guild_id where m.user_id = auth.uid()
$$;

-- 길드 보드 (멤버만)
create or replace function public.guild_board(p_guild uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d date := tg_today(); w date := tg_week_of(tg_today()); g guilds;
begin
  if not exists (select 1 from guild_members where guild_id = p_guild and user_id = auth.uid()) then
    raise exception 'not_member' using errcode = 'P0001';
  end if;
  select * into g from guilds where id = p_guild;
  return jsonb_build_object('guild', tg_guild_json(g), 'day', d, 'week', w,
    'members', (select coalesce(jsonb_agg(jsonb_build_object(
        'userId', m.user_id, 'me', m.user_id = auth.uid(), 'role', m.role, 'nickname', coalesce(p.nickname, '멤버'),
        'done', tg_done(m.user_id, d),
        'srAlive', (select count(*) from seereal_logs l where l.user_id = m.user_id and l.purged_at is null and l.expires_at > now()),
        'resting', exists (select 1 from challenge_days c where c.user_id = m.user_id and c.day = d and c.status in ('rest','auto')),
        'weekDone', (select count(distinct t.day) from daily_talks t where t.user_id = m.user_id and t.day >= w and t.certified),
        'pokedByMe', exists (select 1 from nudges n where n.from_user = auth.uid() and n.to_user = m.user_id and n.day = d)
      ) order by (m.user_id = auth.uid()) desc, m.joined_at), '[]'::jsonb)
      from guild_members m left join profiles p on p.user_id = m.user_id where m.guild_id = p_guild));
end $$;

revoke all on function public.guild_create(text, text, text, int, jsonb, text), public.guild_join(text), public.guild_leave(uuid),
  public.guild_update(uuid, jsonb), public.guild_new_code(uuid), public.guild_kick(uuid, uuid), public.guild_delete(uuid),
  public.guild_mine(), public.guild_board(uuid) from public, anon;
grant execute on function public.guild_create(text, text, text, int, jsonb, text), public.guild_join(text), public.guild_leave(uuid),
  public.guild_update(uuid, jsonb), public.guild_new_code(uuid), public.guild_kick(uuid, uuid), public.guild_delete(uuid),
  public.guild_mine(), public.guild_board(uuid) to authenticated;
revoke all on function public.tg_guild_code() from public, anon, authenticated;

-- 계정 삭제 전에(Edge Function account) 내가 방장인 길드를 다른 멤버에게 넘긴다. 혼자면 그 길드는 지운다.
-- (owner_id가 on delete cascade라 넘기지 않으면 다른 멤버의 길드까지 사라진다)
create or replace function public.tg_guild_handover(p_user uuid) returns int
language plpgsql security definer set search_path = public as $$
declare g record; nxt uuid; n int := 0;
begin
  for g in select id from guilds where owner_id = p_user loop
    select user_id into nxt from guild_members where guild_id = g.id and user_id <> p_user order by joined_at, user_id limit 1;
    if nxt is null then delete from guilds where id = g.id;
    else
      update guilds set owner_id = nxt where id = g.id;
      update guild_members set role = 'owner' where guild_id = g.id and user_id = nxt;
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.tg_guild_handover(uuid) from public, anon, authenticated;
grant execute on function public.tg_guild_handover(uuid) to service_role;
