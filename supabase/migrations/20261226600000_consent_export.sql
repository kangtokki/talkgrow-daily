-- 이용약관·만 14세 동의 기록 + 내 데이터 내려받기 (개인정보 열람 요청 대응)

-- ───────────── 동의 기록 ─────────────
alter table public.profiles add column if not exists terms_ver text check (terms_ver is null or char_length(terms_ver) <= 20);
alter table public.profiles add column if not exists terms_at timestamptz;
alter table public.profiles add column if not exists age14 boolean not null default false;

-- 약관 버전 p_ver에 동의(만 14세 이상 확인 포함). 프로필이 없으면 만든다. 같은 버전을 다시 불러도 시각만 그대로
create or replace function public.accept_terms(p_ver text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not tg_is_member() then raise exception 'auth' using errcode = 'P0001'; end if;
  if p_ver is null or p_ver !~ '^\d{4}-\d{2}-\d{2}$' then raise exception 'bad_input' using errcode = 'P0001'; end if;
  insert into profiles (user_id, terms_ver, terms_at, age14) values (auth.uid(), p_ver, now(), true)
  on conflict (user_id) do update set
    terms_at = case when profiles.terms_ver = excluded.terms_ver then profiles.terms_at else now() end,
    terms_ver = excluded.terms_ver, age14 = true;
  return (select jsonb_build_object('ver', terms_ver, 'at', terms_at) from profiles where user_id = auth.uid());
end $$;

-- 사용자는 동의 칸을 직접 못 바꾼다 (accept_terms로만)
create or replace function public.tg_terms_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then new.terms_ver := null; new.terms_at := null; new.age14 := false;
    else new.terms_ver := old.terms_ver; new.terms_at := old.terms_at; new.age14 := old.age14; end if;
  end if;
  return new;
end $$;
drop trigger if exists terms_guard on public.profiles;
create trigger terms_guard before insert or update on public.profiles for each row execute function public.tg_terms_guard();

-- ───────────── 내 데이터 내려받기 ─────────────
-- 서버에 있는 내 것을 한 번에 JSON으로. 다른 사람 정보는 넣지 않는다(콕·차단 상대는 id만, 그룹 멤버 목록은 빼고 내 그룹 번호만).
-- 파일(녹음·사진)은 경로 목록 'files'를 주고, 앱이 자기 권한으로 7일짜리 내려받기 링크를 만든다.
create or replace function public.my_export() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'exportedAt', now(), 'userId', auth.uid(),
    'profile', (select to_jsonb(p) - 'user_id' from profiles p where p.user_id = auth.uid()),
    'dailyTalks', (select coalesce(jsonb_agg(to_jsonb(t) - 'user_id' order by t.created_at), '[]') from daily_talks t where t.user_id = auth.uid()),
    'seerealLogs', (select coalesce(jsonb_agg(to_jsonb(l) - 'user_id' order by l.created_at), '[]') from seereal_logs l where l.user_id = auth.uid()),
    'carrots', (select coalesce(jsonb_agg(to_jsonb(c) - 'user_id' - 'id' order by c.created_at), '[]') from carrot_ledger c where c.user_id = auth.uid()),
    'challenge', jsonb_build_object(
      'entries', (select coalesce(jsonb_agg(to_jsonb(e) - 'user_id' order by e.week), '[]') from challenge_entries e where e.user_id = auth.uid()),
      'groups', (select coalesce(jsonb_agg(jsonb_build_object('week', m.week, 'groupId', m.group_id) order by m.week), '[]') from challenge_members m where m.user_id = auth.uid()),
      'days', (select coalesce(jsonb_agg(to_jsonb(d) - 'user_id' order by d.day), '[]') from challenge_days d where d.user_id = auth.uid())),
    'nudgesSent', (select coalesce(jsonb_agg(jsonb_build_object('to', n.to_user, 'day', n.day) order by n.day), '[]') from nudges n where n.from_user = auth.uid()),
    'guilds', (select coalesce(jsonb_agg(jsonb_build_object('guildId', g.guild_id, 'name', x.name, 'role', g.role, 'joinedAt', g.joined_at)), '[]')
               from guild_members g join guilds x on x.id = g.guild_id where g.user_id = auth.uid()),
    'reactions', (select coalesce(jsonb_agg(to_jsonb(r) - 'user_id' order by r.created_at), '[]') from reactions r where r.user_id = auth.uid()),
    'reports', (select coalesce(jsonb_agg(jsonb_build_object('kind', r.kind, 'targetId', r.target_id, 'reason', r.reason, 'note', r.note, 'status', r.status, 'createdAt', r.created_at) order by r.created_at), '[]') from reports r where r.reporter = auth.uid()),
    'blocks', (select coalesce(jsonb_agg(jsonb_build_object('userId', b.blocked, 'at', b.created_at)), '[]') from blocks b where b.blocker = auth.uid()),
    'badges', (select coalesce(jsonb_agg(to_jsonb(b) - 'user_id' - 'id'), '[]') from user_badges b where b.user_id = auth.uid()),
    'usage', jsonb_build_object(
      'ai', (select coalesce(jsonb_agg(to_jsonb(u) - 'user_id' order by u.day), '[]') from ai_usage u where u.user_id = auth.uid()),
      'tts', (select coalesce(jsonb_agg(to_jsonb(u) - 'user_id' order by u.day), '[]') from tts_usage u where u.user_id = auth.uid()),
      'stt', (select coalesce(jsonb_agg(to_jsonb(u) - 'user_id' order by u.day), '[]') from stt_usage u where u.user_id = auth.uid())),
    'appState', (select s.state from user_state s where s.user_id = auth.uid()),
    'backups', (select coalesce(jsonb_agg(jsonb_build_object('clientId', b.client_id, 'kind', b.kind, 'date', b.date, 'meta', b.meta, 'updatedAt', b.updated_at) order by b.date), '[]') from session_backups b where b.user_id = auth.uid()),
    'files', (select coalesce(jsonb_agg(jsonb_build_object('bucket', f.b, 'path', f.p)), '[]') from (
        select 'talk-audio' b, audio_path p from daily_talks where user_id = auth.uid() and audio_path is not null
        union select 'seereal', photo_path from seereal_logs where user_id = auth.uid() and photo_path is not null
        union select 'seereal', audio_path from seereal_logs where user_id = auth.uid() and audio_path is not null
        union select 'backup', x->>'path' from session_backups, jsonb_array_elements(files) x where user_id = auth.uid() and x->>'path' is not null) f))
$$;

revoke all on function public.accept_terms(text), public.my_export() from public, anon;
grant execute on function public.accept_terms(text), public.my_export() to authenticated;
