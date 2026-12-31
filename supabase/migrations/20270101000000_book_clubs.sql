-- 토끼굴 원서읽기 (2027-01-01). 설계: docs/redesign-v2/BOOKCLUB.md. 새 표와 함수만 더한다 — 기존 것은 건드리지 않는다.
--  - 표는 아무도 직접 못 읽고 못 쓴다. 모든 일은 아래 RPC로만 한다(같은 방 멤버만, 분량·방 정보는 방장만).
--  - 완료/늦게 완료는 저장하지 않는다. 처음 올린 때(created_at)로 앱이 계산하고, 고쳐도 created_at은 그대로다.
--  - 하루의 경계는 한국 시간(tg_today).
create table if not exists public.book_clubs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  code text not null unique check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  name text not null check (char_length(name) between 1 and 40),
  book text not null check (char_length(book) between 1 and 80),
  author text not null default '' check (char_length(author) <= 60),
  pages int check (pages between 1 and 5000),
  starts_on date not null check (extract(isodow from starts_on) = 1),
  days int not null default 20 check (days between 1 and 60),
  notice text not null default '' check (char_length(notice) <= 2000),
  links jsonb not null default '[]'::jsonb check (jsonb_typeof(links) = 'array' and jsonb_array_length(links) <= 10),
  cap int not null default 12 check (cap between 2 and 30),
  created_at timestamptz not null default now()
);
create table if not exists public.book_club_members (
  club_id uuid not null references public.book_clubs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  kicked_at timestamptz, -- 내보낸 사람은 행을 남겨 코드로 다시 못 들어오게 한다
  primary key (club_id, user_id)
);
create index if not exists book_club_members_user on public.book_club_members (user_id);
create table if not exists public.book_club_plan (
  club_id uuid not null references public.book_clubs(id) on delete cascade,
  day_no int not null check (day_no between 1 and 60),
  on_date date not null,
  pages text not null check (char_length(pages) between 1 and 40),
  note text not null default '' check (char_length(note) <= 160),
  primary key (club_id, day_no)
);
create table if not exists public.book_club_entries (
  club_id uuid not null references public.book_clubs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  day_no int not null check (day_no between 1 and 60),
  pages text not null check (char_length(pages) between 1 and 40),
  exprs jsonb not null check (jsonb_typeof(exprs) = 'array' and jsonb_array_length(exprs) between 1 and 5),
  sentence text not null check (char_length(sentence) between 1 and 400),
  sentence_ko text not null check (char_length(sentence_ko) between 1 and 400),
  thought text not null default '' check (char_length(thought) <= 2000),
  audio_path text check (audio_path is null or public.tg_own_path(audio_path, user_id)),
  audio_secs int not null default 0 check (audio_secs between 0 and 180),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (club_id, user_id, day_no)
);
create index if not exists book_club_entries_user on public.book_club_entries (user_id);
create index if not exists book_club_entries_audio on public.book_club_entries (audio_path) where audio_path is not null;
create table if not exists public.book_club_claps (
  club_id uuid not null,
  user_id uuid not null, -- 인증을 올린 사람
  day_no int not null,
  from_user uuid not null references auth.users(id) on delete cascade,
  primary key (club_id, user_id, day_no, from_user),
  foreign key (club_id, user_id, day_no) references public.book_club_entries (club_id, user_id, day_no) on delete cascade
);
create index if not exists book_club_claps_from on public.book_club_claps (from_user);
alter table public.book_clubs enable row level security;
alter table public.book_club_members enable row level security;
alter table public.book_club_plan enable row level security;
alter table public.book_club_entries enable row level security;
alter table public.book_club_claps enable row level security;
revoke all on public.book_clubs, public.book_club_members, public.book_club_plan, public.book_club_entries, public.book_club_claps from public, anon, authenticated;
grant all on public.book_clubs, public.book_club_members, public.book_club_plan, public.book_club_entries, public.book_club_claps to service_role;

-- ───────────── 안에서만 쓰는 함수 ─────────────
-- Day n의 날짜: 시작한 월요일부터 평일만
create or replace function public.tg_club_date(p_start date, p_day int) returns date
language sql immutable set search_path = public, pg_temp as $$ select p_start + ((p_day - 1) / 5) * 7 + (p_day - 1) % 5 $$;
create or replace function public.tg_club_in(p_club uuid, p_user uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from book_club_members where club_id = p_club and user_id = p_user and kicked_at is null)
$$;
create or replace function public.tg_club_need(p_club uuid, p_owner boolean default false) returns book_clubs
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare c book_clubs;
begin
  if not tg_is_member() then raise exception 'auth' using errcode = 'P0001'; end if;
  select * into c from book_clubs where id = p_club;
  if not found or not tg_club_in(p_club, auth.uid()) then raise exception 'not_member' using errcode = 'P0001'; end if;
  if p_owner and c.owner_id is distinct from auth.uid() then raise exception 'not_owner' using errcode = 'P0001'; end if;
  return c;
end $$;
-- 녹음을 들을 수 있는지: 지금 같은 방이고, 인증에 걸린 파일이고, 서로 차단하지 않았을 때
create or replace function public.tg_club_can_hear(p_name text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from book_club_entries e where e.audio_path = p_name
    and tg_club_in(e.club_id, auth.uid()) and tg_club_in(e.club_id, e.user_id) and not tg_blocked_with(e.user_id))
$$;
create or replace function public.tg_club_code() returns text
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; i int;
begin
  loop
    c := '';
    for i in 1..6 loop c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from book_clubs where code = c);
  end loop;
  return c;
end $$;

-- ───────────── 방 만들기: 앱에는 없다. 운영자가 SQL 창에서 한 번 부른다 ─────────────
-- select club_create('<방장 user_id>', '원서읽기 3기', 'Tuesdays with Morrie', 'Mitch Albom', 208, '2027-01-04', 20, 12);
-- 쪽은 고르게 나눈 초안이다(208쪽 20일: 앞 12일은 10쪽씩, 뒤 8일은 11쪽씩).
create or replace function public.club_create(p_owner uuid, p_name text, p_book text, p_author text, p_pages int, p_starts date,
  p_days int default 20, p_cap int default 12, p_notice text default '')
returns text language plpgsql security definer set search_path = public, pg_temp as $$
declare c book_clubs; n int; a int := 1; k int; base int := p_pages / p_days; more int := p_pages % p_days;
begin
  insert into book_clubs (owner_id, code, name, book, author, pages, starts_on, days, cap, notice)
  values (p_owner, tg_club_code(), p_name, p_book, coalesce(p_author, ''), p_pages, p_starts, p_days, p_cap, coalesce(p_notice, '')) returning * into c;
  insert into book_club_members (club_id, user_id, role) values (c.id, p_owner, 'owner');
  for n in 1..p_days loop
    k := base + case when n > p_days - more then 1 else 0 end;
    if k > 0 then
      insert into book_club_plan (club_id, day_no, on_date, pages) values (c.id, n, tg_club_date(p_starts, n), case when k = 1 then a::text else a || '–' || (a + k - 1) end);
    end if;
    a := a + k;
  end loop;
  return c.code;
end $$;

-- ───────────── 들어오기 ─────────────
-- 초대 장: 들어가기 전에 보여 줄 것만. 멤버 이름이나 글은 없다
create or replace function public.club_peek(p_code text) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare c book_clubs; n int; mine book_club_members;
begin
  if not tg_is_member() then raise exception 'auth' using errcode = 'P0001'; end if;
  select * into c from book_clubs where code = upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g'));
  if not found then raise exception 'club_not_found' using errcode = 'P0001'; end if;
  select * into mine from book_club_members where club_id = c.id and user_id = auth.uid();
  select count(*) into n from book_club_members where club_id = c.id and kicked_at is null;
  return jsonb_build_object('id', c.id, 'name', c.name, 'book', c.book, 'author', c.author, 'pages', c.pages, 'starts_on', c.starts_on,
    'days', c.days, 'ends_on', tg_club_date(c.starts_on, c.days), 'count', n, 'cap', c.cap, 'full', n >= c.cap,
    'member', mine.user_id is not null and mine.kicked_at is null);
end $$;
create or replace function public.club_join(p_code text) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare c book_clubs; m book_club_members;
begin
  if not tg_is_member() then raise exception 'auth' using errcode = 'P0001'; end if;
  if tg_banned(auth.uid()) then raise exception 'banned' using errcode = 'P0001'; end if;
  -- 방 행을 잠가서 마지막 한 자리에 둘이 들어가지 않게
  select * into c from book_clubs where code = upper(regexp_replace(coalesce(p_code, ''), '\s', '', 'g')) for update;
  if not found then raise exception 'club_not_found' using errcode = 'P0001'; end if;
  select * into m from book_club_members where club_id = c.id and user_id = auth.uid();
  if found then
    if m.kicked_at is not null then raise exception 'kicked' using errcode = 'P0001'; end if;
    return c.id;
  end if;
  if (select count(*) from book_club_members where club_id = c.id and kicked_at is null) >= c.cap then raise exception 'club_full' using errcode = 'P0001'; end if;
  insert into book_club_members (club_id, user_id) values (c.id, auth.uid());
  return c.id;
end $$;

-- ───────────── 읽기: 방 하나를 통째로 ─────────────
-- p_club이 없으면 내가 가장 늦게 들어간 방. 방이 없으면 null. 차단한 사람은 서로 안 보인다(방장은 출석 때문에 모두 본다)
create or replace function public.club_get(p_club uuid default null) returns jsonb
language plpgsql stable security definer set search_path = public, pg_temp as $$
declare c book_clubs; cid uuid := p_club; own boolean;
begin
  if not tg_is_member() then raise exception 'auth' using errcode = 'P0001'; end if;
  if cid is null then
    select club_id into cid from book_club_members where user_id = auth.uid() and kicked_at is null order by joined_at desc, club_id limit 1;
    if cid is null then return null; end if;
  end if;
  c := tg_club_need(cid); own := c.owner_id is not distinct from auth.uid();
  return jsonb_build_object(
    'club', jsonb_build_object('id', c.id, 'name', c.name, 'book', c.book, 'author', c.author, 'pages', c.pages, 'starts_on', c.starts_on,
      'days', c.days, 'notice', c.notice, 'links', c.links, 'cap', c.cap) || case when own then jsonb_build_object('code', c.code) else '{}'::jsonb end,
    'role', case when own then 'owner' else 'member' end,
    'plan', (select coalesce(jsonb_agg(jsonb_build_object('day_no', p.day_no, 'pages', p.pages, 'note', p.note) order by p.day_no), '[]'::jsonb) from book_club_plan p where p.club_id = cid),
    'members', (select coalesce(jsonb_agg(jsonb_build_object('id', m.user_id, 'me', m.user_id = auth.uid(), 'role', m.role,
        'name', case when pr.hidden_at is not null then '멤버' else coalesce(pr.nickname, '멤버') end) order by (m.user_id = auth.uid()) desc, m.joined_at, m.user_id), '[]'::jsonb)
      from book_club_members m left join profiles pr on pr.user_id = m.user_id
      where m.club_id = cid and m.kicked_at is null and (own or not tg_blocked_with(m.user_id))),
    'entries', (select coalesce(jsonb_agg(jsonb_build_object('user_id', e.user_id, 'day_no', e.day_no, 'pages', e.pages, 'exprs', e.exprs,
        'sentence', e.sentence, 'sentence_ko', e.sentence_ko, 'thought', e.thought, 'audio_path', e.audio_path, 'audio_secs', e.audio_secs,
        'created_at', floor(extract(epoch from e.created_at) * 1000)::bigint,
        'claps', (select count(*) from book_club_claps k where k.club_id = e.club_id and k.user_id = e.user_id and k.day_no = e.day_no),
        'clapped', exists (select 1 from book_club_claps k where k.club_id = e.club_id and k.user_id = e.user_id and k.day_no = e.day_no and k.from_user = auth.uid())
      ) order by e.day_no, e.created_at), '[]'::jsonb)
      from book_club_entries e where e.club_id = cid and tg_club_in(cid, e.user_id) and (own or not tg_blocked_with(e.user_id))));
end $$;

-- ───────────── 인증 ─────────────
create or replace function public.tg_club_exprs(p jsonb) returns jsonb
language plpgsql immutable set search_path = public, pg_temp as $$
declare x jsonb; o jsonb := '[]'::jsonb; en text; ko text; ex text; xk text; mm text;
begin
  if p is null or jsonb_typeof(p) <> 'array' or jsonb_array_length(p) not between 1 and 5 then raise exception 'bad_input' using errcode = 'P0001'; end if;
  for x in select * from jsonb_array_elements(p) loop
    if jsonb_typeof(x) <> 'object' then raise exception 'bad_input' using errcode = 'P0001'; end if;
    en := btrim(coalesce(x->>'en', '')); ko := btrim(coalesce(x->>'ko', '')); ex := btrim(coalesce(x->>'ex', ''));
    xk := btrim(coalesce(x->>'exKo', '')); mm := btrim(coalesce(x->>'memo', ''));
    if char_length(en) not between 1 and 80 or char_length(ko) not between 1 and 120 or char_length(ex) > 400 or char_length(xk) > 400 or char_length(mm) > 200 then
      raise exception 'bad_input' using errcode = 'P0001';
    end if;
    o := o || jsonb_build_object('en', en, 'ko', ko, 'ex', ex, 'exKo', xk, 'memo', mm); -- 아는 칸만 남긴다
  end loop;
  return o;
end $$;
-- 올리기와 고치기. 처음 올린 때는 바뀌지 않는다 → 처음 올린 때(ms)
create or replace function public.club_entry_save(p_club uuid, p_day int, p_entry jsonb) returns bigint
language plpgsql security definer set search_path = public, pg_temp as $$
declare c book_clubs := tg_club_need(p_club); d date; t timestamptz; pth text := nullif(p_entry->>'audio_path', ''); s int;
begin
  if tg_banned(auth.uid()) then raise exception 'banned' using errcode = 'P0001'; end if;
  if p_day is null or p_day < 1 or p_day > c.days then raise exception 'bad_input' using errcode = 'P0001'; end if;
  d := tg_club_date(c.starts_on, p_day);
  if d > tg_today() then raise exception 'too_early' using errcode = 'P0001'; end if;
  -- 마지막 주 일요일까지
  if tg_today() > tg_week_of(tg_club_date(c.starts_on, c.days)) + 6 then raise exception 'closed' using errcode = 'P0001'; end if;
  if pth is not null and (not tg_own_path(pth, auth.uid()) or not exists (select 1 from storage.objects o where o.bucket_id = 'club-audio' and o.name = pth)) then
    raise exception 'bad_path' using errcode = 'P0001';
  end if;
  s := case when pth is null then 0 else greatest(1, least(180, coalesce(round((p_entry->>'audio_secs')::numeric)::int, 1))) end;
  insert into book_club_entries as e (club_id, user_id, day_no, pages, exprs, sentence, sentence_ko, thought, audio_path, audio_secs)
  values (p_club, auth.uid(), p_day, btrim(coalesce(p_entry->>'pages', '')), tg_club_exprs(p_entry->'exprs'), btrim(coalesce(p_entry->>'sentence', '')),
          btrim(coalesce(p_entry->>'sentence_ko', '')), btrim(coalesce(p_entry->>'thought', '')), pth, s)
  on conflict (club_id, user_id, day_no) do update set pages = excluded.pages, exprs = excluded.exprs, sentence = excluded.sentence,
    sentence_ko = excluded.sentence_ko, thought = excluded.thought, audio_path = excluded.audio_path, audio_secs = excluded.audio_secs, updated_at = now()
  returning e.created_at into t;
  return floor(extract(epoch from t) * 1000)::bigint;
exception when check_violation or invalid_text_representation then raise exception 'bad_input' using errcode = 'P0001';
end $$;
create or replace function public.club_entry_delete(p_club uuid, p_day int) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare c book_clubs := tg_club_need(p_club); n int;
begin
  delete from book_club_entries where club_id = p_club and user_id = auth.uid() and day_no = p_day;
  get diagnostics n = row_count; return n > 0;
end $$;
create or replace function public.club_clap(p_club uuid, p_user uuid, p_day int, p_on boolean default true) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare c book_clubs := tg_club_need(p_club);
begin
  if p_user = auth.uid() then raise exception 'own' using errcode = 'P0001'; end if;
  if not tg_club_in(p_club, p_user) or tg_blocked_with(p_user) or not exists (select 1 from book_club_entries where club_id = p_club and user_id = p_user and day_no = p_day) then
    raise exception 'not_found' using errcode = 'P0001';
  end if;
  if p_on then insert into book_club_claps values (p_club, p_user, p_day, auth.uid()) on conflict do nothing;
  else delete from book_club_claps where club_id = p_club and user_id = p_user and day_no = p_day and from_user = auth.uid(); end if;
  return p_on;
end $$;

-- ───────────── 방장 ─────────────
-- 넣은 날만 바꾼다(한 주치만 보내도 된다). [{day_no, pages, note}]
create or replace function public.club_plan_save(p_club uuid, p_plan jsonb) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare c book_clubs := tg_club_need(p_club, true); x jsonb; n int := 0; dn int;
begin
  if p_plan is null or jsonb_typeof(p_plan) <> 'array' or jsonb_array_length(p_plan) not between 1 and 60 then raise exception 'bad_input' using errcode = 'P0001'; end if;
  for x in select * from jsonb_array_elements(p_plan) loop
    dn := (x->>'day_no')::int;
    if dn is null or dn < 1 or dn > c.days then raise exception 'bad_input' using errcode = 'P0001'; end if;
    insert into book_club_plan (club_id, day_no, on_date, pages, note) values (p_club, dn, tg_club_date(c.starts_on, dn), btrim(coalesce(x->>'pages', '')), btrim(coalesce(x->>'note', '')))
    on conflict (club_id, day_no) do update set on_date = excluded.on_date, pages = excluded.pages, note = excluded.note;
    n := n + 1;
  end loop;
  return n;
exception when check_violation or invalid_text_representation then raise exception 'bad_input' using errcode = 'P0001';
end $$;
create or replace function public.club_update(p_club uuid, p_patch jsonb) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare c book_clubs := tg_club_need(p_club, true); l jsonb; o jsonb;
begin
  if p_patch ? 'links' then
    o := '[]'::jsonb;
    if jsonb_typeof(p_patch->'links') <> 'array' or jsonb_array_length(p_patch->'links') > 10 then raise exception 'bad_input' using errcode = 'P0001'; end if;
    for l in select * from jsonb_array_elements(p_patch->'links') loop
      if coalesce(l->>'url', '') !~ '^https://[^[:space:]]+$' or char_length(l->>'url') > 500 or char_length(coalesce(l->>'name', '')) > 40 then raise exception 'bad_input' using errcode = 'P0001'; end if;
      o := o || jsonb_build_object('name', btrim(coalesce(l->>'name', '')), 'url', l->>'url');
    end loop;
  end if;
  update book_clubs set name = coalesce(nullif(btrim(p_patch->>'name'), ''), name), book = coalesce(nullif(btrim(p_patch->>'book'), ''), book),
    author = coalesce(btrim(p_patch->>'author'), author), notice = coalesce(btrim(p_patch->>'notice'), notice), links = coalesce(o, links) where id = p_club;
  return true;
exception when check_violation then raise exception 'bad_input' using errcode = 'P0001';
end $$;
create or replace function public.club_kick(p_club uuid, p_user uuid) returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare c book_clubs := tg_club_need(p_club, true); n int;
begin
  if p_user = auth.uid() then raise exception 'own' using errcode = 'P0001'; end if;
  update book_club_members set kicked_at = now() where club_id = p_club and user_id = p_user and kicked_at is null;
  get diagnostics n = row_count; return n > 0;
end $$;

-- ───────────── 권한 ─────────────
revoke all on function public.tg_club_date(date, int), public.tg_club_in(uuid, uuid), public.tg_club_need(uuid, boolean), public.tg_club_can_hear(text),
  public.tg_club_code(), public.tg_club_exprs(jsonb), public.club_create(uuid, text, text, text, int, date, int, int, text),
  public.club_peek(text), public.club_join(text), public.club_get(uuid), public.club_entry_save(uuid, int, jsonb), public.club_entry_delete(uuid, int),
  public.club_clap(uuid, uuid, int, boolean), public.club_plan_save(uuid, jsonb), public.club_update(uuid, jsonb), public.club_kick(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.tg_club_can_hear(text), public.club_peek(text), public.club_join(text), public.club_get(uuid),
  public.club_entry_save(uuid, int, jsonb), public.club_entry_delete(uuid, int), public.club_clap(uuid, uuid, int, boolean),
  public.club_plan_save(uuid, jsonb), public.club_update(uuid, jsonb), public.club_kick(uuid, uuid) to authenticated;
grant execute on function public.club_create(uuid, text, text, text, int, date, int, int, text) to service_role;

-- ───────────── 녹음 파일: 비공개 버킷 ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('club-audio', 'club-audio', false, 10485760, array['audio/webm','audio/mp4','audio/mpeg','audio/ogg','audio/wav','audio/aac'])
on conflict (id) do nothing;
drop policy if exists "tg club audio upload" on storage.objects;
create policy "tg club audio upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'club-audio' and public.tg_is_member() and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg club audio read" on storage.objects;
create policy "tg club audio read" on storage.objects for select to authenticated
  using (bucket_id = 'club-audio' and ((storage.foldername(name))[1] = auth.uid()::text or public.tg_club_can_hear(name)));
drop policy if exists "tg club audio delete" on storage.objects;
create policy "tg club audio delete" on storage.objects for delete to authenticated
  using (bucket_id = 'club-audio' and (storage.foldername(name))[1] = auth.uid()::text);
