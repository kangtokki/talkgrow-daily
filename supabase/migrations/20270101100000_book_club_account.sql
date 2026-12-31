-- 원서읽기 뒤 계정 삭제·내 자료 내려받기 맞추기 (2027-01-01)
-- ※ 이미 있는 함수 셋을 바꾼다. 은진님 확인을 받은 뒤 적용한다 (docs/redesign-v2/RELAY.md '은진님 확인 대기').
--  1) tg_user_objects: 계정을 지울 때 club-audio 녹음도 지운다
--  2) tg_orphan_objects: 다시 녹음해서 쓰지 않는 club-audio 파일을 하루 뒤 치운다
--  3) tg_export_base(my_export가 부르는 것): 내 자료에 원서읽기 글을 넣는다
create or replace function public.tg_user_objects(p_user uuid)
returns table (bucket_id text, name text)
language sql stable security definer set search_path = public, storage as $$
  select o.bucket_id, o.name from storage.objects o
   where o.bucket_id in ('talk-audio','seereal','backup','club-audio') and o.name like p_user::text || '/%'
$$;

create or replace function public.tg_orphan_objects(p_limit int default 500)
returns table (bucket_id text, name text)
language sql stable security definer set search_path = public, storage as $$
  select o.bucket_id, o.name from storage.objects o
   where o.bucket_id in ('talk-audio', 'seereal', 'backup', 'club-audio')
     and o.created_at < now() - case when o.bucket_id = 'backup' then interval '2 days' else interval '1 day' end
     and case o.bucket_id
       when 'talk-audio' then not exists (select 1 from daily_talks t where t.audio_path = o.name)
       when 'club-audio' then not exists (select 1 from book_club_entries e where e.audio_path = o.name)
       when 'seereal' then not exists (select 1 from seereal_logs l where l.photo_path = o.name or l.audio_path = o.name)
       else not exists (select 1 from session_backups b
                         where b.user_id::text = split_part(o.name, '/', 1)
                           and b.files @> jsonb_build_array(jsonb_build_object('path', o.name)))
     end
   order by o.created_at limit greatest(1, least(p_limit, 1000))
$$;

create or replace function public.tg_export_base() returns jsonb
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
    'bookClub', (select coalesce(jsonb_agg(to_jsonb(e) - 'user_id' order by e.club_id, e.day_no), '[]') from book_club_entries e where e.user_id = auth.uid()),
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
        union select 'club-audio', audio_path from book_club_entries where user_id = auth.uid() and audio_path is not null
        union select 'backup', x->>'path' from session_backups, jsonb_array_elements(files) x where user_id = auth.uid() and x->>'path' is not null) f))
$$;
