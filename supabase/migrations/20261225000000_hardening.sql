-- 정식 출시 전 서버 보강 (2026-12-21)
--  1) 보안: 남의 비공개 기록·계정 정보·24시간 지난 시리얼로그를 DB·Storage에서 막는다
--     - 익명 계정(AI 교정용)은 다른 사람 것을 아무것도 못 본다 (tg_is_member)
--     - 파일 경로는 자기 폴더(<user_id>/…)만 가리킬 수 있다 — 남의 비공개 파일을 내 시리얼로그 사진으로 걸어
--       공개 읽기 정책으로 빼 가는 길을 막는다
--     - 다른 사람의 인증 여부를 알려 주던 도우미 함수(tg_done, tg_rest_used, tg_guild_json)는 사용자에게서 거둔다
--  2) 당근·연속 서버 검증과 중복 방어
--     - 말하기 단어 수는 서버가 받아쓰기 글자에서 센다(클라이언트가 보낸 words는 쓰지 않는다)
--     - 지난 날 말하기는 내용(길이·글자·녹음)을 못 바꾼다 — 공유·AI 교정만
--     - 2분 당근(+2)은 실제로 60초 넘게 말했을 때만
--     - 같은 시리얼로그를 다시 올려도(네트워크 재시도) 한도 오류 없이 한 행 · 동시에 올려도 하루 5장
--     - 내 목소리 보너스는 녹음 파일이 실제로 있을 때만, 그 장을 지우면 보너스도 빠진다
--     - 전원 퀘스트 🥕+2는 하루 정산에서 서버가 준다(ref_key 'quest:날짜'라 두 번 안 준다)
--     - my_stats(): 서버가 센 연속일·최고 연속·총 인증일·당근
--  3) Storage 정리
--     - 24시간 지난 시리얼로그의 공개 사본(seereal 버킷)은 지운다. 단 내 백업(session_backups)이 있거나 7일이
--       지난 것만 — 내 히스토리는 backup 버킷·이 기기에 남는다
--     - 행 없이 남은 파일(올리다 끊긴 것)을 찾는 tg_orphan_objects()
--     - pg_cron + pg_net + Vault 비밀값이 있으면 Edge Function cron(task=cleanup)을 30분마다 부른다

-- ───────────────────────── 도우미 ─────────────────────────
-- 로그인한 정식 계정(Apple/Google)인지. 익명 계정은 false
create or replace function public.tg_is_member() returns boolean
language sql stable set search_path = public as $$
  select auth.uid() is not null
     and coalesce(nullif(auth.jwt() ->> 'is_anonymous', '')::boolean, false) = false
$$;

-- 파일 경로가 그 사용자 폴더 안인지 (null은 통과)
create or replace function public.tg_own_path(p text, u uuid) returns boolean
language sql immutable as $$
  select p is null or (p like u::text || '/%' and position('..' in p) = 0 and position('//' in p) = 0 and char_length(p) <= 300)
$$;

-- 받아쓰기 글자의 영어 단어 수 (앱의 /[A-Za-z']+/g 와 같다)
create or replace function public.tg_words(t text) returns int
language sql immutable as $$
  select case when t is null then 0 else least(2000, (select count(*) from regexp_matches(t, '[A-Za-z'']+', 'g'))::int) end
$$;

-- ───────────────────────── 1) 읽기 정책 ─────────────────────────
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated
  using (user_id = auth.uid() or public.tg_is_member());

drop policy if exists "talks shared read" on public.daily_talks;
create policy "talks shared read" on public.daily_talks for select to authenticated
  using (shared and public.tg_is_member());

-- 남이 볼 수 있는 시리얼로그: 정식 계정 · 24시간 안 · 정리 전 · 공개 범위
create or replace function public.tg_sr_visible(l public.seereal_logs) returns boolean
language sql stable set search_path = public as $$
  select l.user_id = auth.uid()
      or (public.tg_is_member() and l.purged_at is null and l.expires_at > now()
          and (l.visibility = 'public' or (l.visibility = 'group' and public.tg_same_group(l.user_id))))
$$;

-- 공개 읽기 정책이 쓰는 파일 확인: 시리얼로그 버킷 경로만, 그 로그 주인 폴더 안의 파일만
create or replace function public.tg_sr_object_visible(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from seereal_logs l
                  where (l.photo_path = p_name or l.audio_path = p_name)
                    and p_name like l.user_id::text || '/%'
                    and public.tg_sr_visible(l))
$$;

-- ───────────────────────── 2) 말하기: 서버가 세고, 지난 날은 고정 ─────────────────────────
create or replace function public.tg_talk_stamp() returns trigger
language plpgsql set search_path = public as $$
begin
  if not public.tg_own_path(new.audio_path, coalesce(new.user_id, old.user_id)) then
    raise exception 'bad_path' using errcode = 'P0001';
  end if;
  if tg_op = 'INSERT' then
    new.day := tg_today(); new.created_at := now();
    new.words := tg_words(new.transcript);
  else
    new.day := old.day; new.created_at := old.created_at; new.user_id := old.user_id; new.client_id := old.client_id;
    -- 사용자 요청(authenticated 역할)이 지난 날 기록을 바꾸면 공유·AI 교정만 받는다 (운영자·크론은 그대로)
    if current_user in ('authenticated', 'anon') and old.day <> tg_today() then
      new.mode := old.mode; new.secs := old.secs; new.transcript := old.transcript; new.audio_path := old.audio_path;
      new.qid := old.qid; new.question := old.question; new.category := old.category;
    end if;
    new.words := tg_words(new.transcript);
  end if;
  return new;
end $$;

-- 그날 인증한 말하기 중 가장 긴 것 기준으로 하루 한 줄: 1분 +1, 연장해서 60초 넘게 말했으면 +2
create or replace function public.tg_talk_carrot() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  u uuid := coalesce(new.user_id, old.user_id);
  d date := coalesce(new.day, old.day);
  best int;
begin
  perform pg_advisory_xact_lock(hashtext('tg_talk:' || u || ':' || d));
  select max(case when mode >= 90 and secs > 60 then 2 else 1 end) into best
    from daily_talks where user_id = u and day = d and certified;
  if best is null then
    delete from carrot_ledger where user_id = u and ref_key = 'daily:' || d;
  else
    insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
    values (u, d, 'daily', best, 'daily:' || d, case when best = 2 then '2분 답변' else '1분 답변' end)
    on conflict (user_id, ref_key) do update set amount = excluded.amount, label = excluded.label;
  end if;
  return null;
end $$;

-- 하루 말하기 60개: 동시에 올려도 넘지 않게
create or replace function public.tg_talk_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('tg_talk_lim:' || new.user_id));
  if exists (select 1 from daily_talks where user_id = new.user_id and client_id = new.client_id) then return new; end if;
  if (select count(*) from daily_talks where user_id = new.user_id and day = tg_today()) >= 60 then
    raise exception 'talk_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;

create or replace function public.tg_backup_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  perform pg_advisory_xact_lock(hashtext('tg_backup:' || new.user_id));
  if exists (select 1 from session_backups where user_id = new.user_id and client_id = new.client_id) then return new; end if;
  if (select count(*) from session_backups where user_id = new.user_id) >= 5000 then
    raise exception 'backup_limit' using errcode = 'P0001';
  end if;
  -- 백업 파일 목록도 자기 폴더만
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(new.files) = 'array' then new.files else '[]'::jsonb end) f
              where not public.tg_own_path(f ->> 'path', new.user_id)) then
    raise exception 'bad_path' using errcode = 'P0001';
  end if;
  return new;
end $$;
create or replace function public.tg_backup_paths() returns trigger
language plpgsql set search_path = public as $$
begin
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(new.files) = 'array' then new.files else '[]'::jsonb end) f
              where not public.tg_own_path(f ->> 'path', new.user_id)) then
    raise exception 'bad_path' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists backup_paths on public.session_backups;
create trigger backup_paths before update on public.session_backups for each row execute function public.tg_backup_paths();

-- ───────────────────────── 시리얼로그: 재시도·동시 업로드·경로 ─────────────────────────
create or replace function public.tg_sr_stamp() returns trigger
language plpgsql set search_path = public as $$
declare u uuid := coalesce(new.user_id, old.user_id);
begin
  if not public.tg_own_path(new.photo_path, u) or not public.tg_own_path(new.audio_path, u) then
    raise exception 'bad_path' using errcode = 'P0001';
  end if;
  if tg_op = 'INSERT' then
    new.day := tg_today(); new.created_at := now(); new.expires_at := now() + interval '24 hours'; new.purged_at := null;
    new.words := least(600, tg_words(new.transcript));
    perform pg_advisory_xact_lock(hashtext('tg_sr:' || new.user_id || ':' || new.day));
    -- 같은 기록을 다시 올린 것(네트워크 재시도)은 한도에 세지 않는다. on conflict가 처리한다
    if exists (select 1 from seereal_logs where user_id = new.user_id and client_id = new.client_id) then return new; end if;
    if (select count(*) from seereal_logs where user_id = new.user_id and day = new.day) >= 5 then
      raise exception 'sr_limit' using errcode = 'P0001', hint = '하루 5장까지';
    end if;
  else
    new.day := old.day; new.created_at := old.created_at; new.expires_at := old.expires_at;
    new.user_id := old.user_id; new.client_id := old.client_id;
    if current_user in ('authenticated', 'anon') then -- 사용자는 정리 표시·목소리 종류를 못 바꾼다 (보너스는 올릴 때 정해진다)
      new.purged_at := old.purged_at; new.voice := old.voice;
    end if;
    new.words := least(600, tg_words(new.transcript));
  end if;
  return new;
end $$;

-- 한 장마다 🥕+1. 내 목소리 보너스(+1, 하루 1번)는 녹음 파일이 실제로 올라와 있을 때만.
-- 직접 지우면 그 장 당근이 빠지고, 그날 내 목소리 장이 하나도 안 남으면 보너스도 빠진다.
create or replace function public.tg_sr_carrot() returns trigger
language plpgsql security definer set search_path = public, storage as $$
begin
  if tg_op = 'INSERT' then
    insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
    values (new.user_id, new.day, 'seereal', 1, 'sr:' || new.id, 'SeeReal')
    on conflict (user_id, ref_key) do nothing;
    if new.voice = 'mine' and new.audio_path is not null
       and exists (select 1 from storage.objects o where o.bucket_id = 'seereal' and o.name = new.audio_path) then
      insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
      values (new.user_id, new.day, 'bonus', 1, 'srvoice:' || new.day, 'SeeReal 내 목소리 보너스')
      on conflict (user_id, ref_key) do nothing;
    end if;
  elsif tg_op = 'DELETE' then
    delete from carrot_ledger where user_id = old.user_id and ref_key = 'sr:' || old.id;
    if old.voice = 'mine' and not exists (select 1 from seereal_logs l where l.user_id = old.user_id and l.day = old.day
                                            and l.voice = 'mine' and l.id <> old.id) then
      delete from carrot_ledger where user_id = old.user_id and ref_key = 'srvoice:' || old.day;
    end if;
  end if;
  return null;
end $$;

-- ───────────────────────── 전원 퀘스트 (하루 정산에서 서버가) ─────────────────────────
-- 쉬기를 직접 누른(rest) 멤버는 빼고, 나머지가 2명 이상이며 모두 done이면 done인 사람마다 +2
create or replace function public.tg_grant_quest(d date) returns int
language plpgsql security definer set search_path = public as $$
declare n int := 0; m int;
begin
  insert into carrot_ledger (user_id, day, kind, amount, ref_key, label)
  select c.user_id, d, 'quest', 2, 'quest:' || d, '전원 퀘스트'
    from challenge_members cm
    join challenge_groups g on g.id = cm.group_id and not g.solo
    join challenge_days c on c.user_id = cm.user_id and c.day = d and c.status = 'done'
   where cm.week = tg_week_of(d)
     and (select count(*) from challenge_members x join challenge_days y on y.user_id = x.user_id and y.day = d
           where x.group_id = cm.group_id and y.status = 'done') >= 2
     and not exists (select 1 from challenge_members x
                      left join challenge_days y on y.user_id = x.user_id and y.day = d
                      where x.group_id = cm.group_id and coalesce(y.status, 'none') not in ('done', 'rest'))
  on conflict (user_id, ref_key) do nothing;
  get diagnostics m = row_count; n := n + m;
  return n;
end $$;

create or replace function public.challenge_settle(p_day date default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  d date := coalesce(p_day, tg_today() - 1);
  w date := tg_week_of(d);
  r record; done int := 0; auto int := 0; fail int := 0; quest int;
begin
  perform pg_advisory_xact_lock(hashtext('tg_settle:' || d));
  for r in select m.user_id from challenge_members m
            where m.week = w and not exists (select 1 from challenge_days c where c.user_id = m.user_id and c.day = d) loop
    if tg_done(r.user_id, d) then
      insert into challenge_days (user_id, day, week, status) values (r.user_id, d, w, 'done'); done := done + 1;
    elsif tg_rest_used(r.user_id, w) < 2 then
      insert into challenge_days (user_id, day, week, status) values (r.user_id, d, w, 'auto'); auto := auto + 1;
    else
      insert into challenge_days (user_id, day, week, status) values (r.user_id, d, w, 'fail'); fail := fail + 1;
    end if;
  end loop;
  quest := tg_grant_quest(d);
  return jsonb_build_object('day', d, 'done', done, 'auto', auto, 'fail', fail, 'quest', quest);
end $$;

-- ───────────────────────── 서버가 센 내 기록 ─────────────────────────
-- {current, best, total, today, carrots} — current는 오늘 또는 어제까지 이어진 인증일
create or replace function public.my_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  with d as (select distinct day from daily_talks where user_id = auth.uid() and certified),
  g as (select day, day - (row_number() over (order by day))::int grp from d),
  s as (select grp, count(*)::int n, max(day) last from g group by grp)
  select jsonb_build_object(
    'total', (select count(*) from d),
    'today', exists (select 1 from d where day = tg_today()),
    'current', coalesce((select n from s where last >= tg_today() - 1 order by last desc limit 1), 0),
    'best', coalesce((select max(n) from s), 0),
    'carrots', coalesce((select sum(amount) from carrot_ledger where user_id = auth.uid()), 0))
$$;

-- ───────────────────────── 3) 만료 정리 · 남은 파일 ─────────────────────────
-- 24시간이 지났고(1시간 여유), 내 백업이 있거나 만료 7일이 지난 시리얼로그만 공개 사본을 지운다
create or replace function public.seereal_expired_batch(p_limit int default 200)
returns table (id uuid, photo_path text, audio_path text)
language sql stable security definer set search_path = public as $$
  select l.id, l.photo_path, l.audio_path from seereal_logs l
   where l.purged_at is null and l.expires_at <= now() - interval '1 hour'
     and (l.expires_at <= now() - interval '7 days'
          or exists (select 1 from session_backups b where b.user_id = l.user_id and b.client_id = l.client_id))
   order by l.expires_at limit greatest(1, least(p_limit, 1000))
$$;
create or replace function public.seereal_mark_purged(p_ids uuid[]) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update seereal_logs set purged_at = now(), photo_path = null, audio_path = null,
         transcript = null, corrected = null, phrases = null
   where id = any(p_ids) and purged_at is null and expires_at <= now();
  get diagnostics n = row_count;
  return n;
end $$;

-- 행 없이 남은 파일 (올리다 끊겼거나 행이 지워진 뒤 파일 삭제가 실패한 것). 하루(백업은 이틀) 지난 것만
create or replace function public.tg_orphan_objects(p_limit int default 500)
returns table (bucket_id text, name text)
language sql stable security definer set search_path = public, storage as $$
  select o.bucket_id, o.name from storage.objects o
   where o.bucket_id in ('talk-audio', 'seereal', 'backup')
     and o.created_at < now() - case when o.bucket_id = 'backup' then interval '2 days' else interval '1 day' end
     and case o.bucket_id
       when 'talk-audio' then not exists (select 1 from daily_talks t where t.audio_path = o.name)
       when 'seereal' then not exists (select 1 from seereal_logs l where l.photo_path = o.name or l.audio_path = o.name)
       else not exists (select 1 from session_backups b
                         where b.user_id::text = split_part(o.name, '/', 1)
                           and b.files @> jsonb_build_array(jsonb_build_object('path', o.name)))
     end
   order by o.created_at limit greatest(1, least(p_limit, 1000))
$$;

-- ───────────────────────── 권한 정리 ─────────────────────────
-- 남의 인증 여부·쉬기 수를 알려 주던 도우미는 사용자에게서 거둔다 (security definer RPC 안에서는 그대로 쓴다)
revoke all on function public.tg_done(uuid, date) from public, anon, authenticated;
revoke all on function public.tg_rest_used(uuid, date) from public, anon, authenticated;
revoke all on function public.tg_guild_json(public.guilds) from public, anon, authenticated;
revoke all on function public.tg_grant_quest(date) from public, anon, authenticated;
revoke all on function public.seereal_expired_batch(int), public.seereal_mark_purged(uuid[]) from public, anon, authenticated;
revoke all on function public.tg_orphan_objects(int) from public, anon, authenticated;
grant execute on function public.seereal_expired_batch(int), public.seereal_mark_purged(uuid[]),
  public.tg_orphan_objects(int), public.tg_grant_quest(date) to service_role;
revoke all on function public.my_stats() from public, anon;
grant execute on function public.my_stats() to authenticated;
-- 정책·트리거가 쓰는 작은 도우미 (사용자 권한으로 돈다)
grant execute on function public.tg_is_member(), public.tg_own_path(text, uuid), public.tg_words(text) to authenticated;
revoke all on function public.tg_is_member(), public.tg_own_path(text, uuid), public.tg_words(text) from anon;

-- 장부·챌린지 표는 RPC·트리거만 쓴다 (Supabase 기본 권한이 넓어도 확실히)
revoke insert, update, delete on public.carrot_ledger, public.challenge_entries, public.challenge_groups,
  public.challenge_members, public.challenge_days, public.nudges, public.guilds, public.guild_members from anon, authenticated;
revoke all on public.profiles, public.daily_talks, public.seereal_logs, public.carrot_ledger, public.user_state,
  public.session_backups, public.challenge_entries, public.challenge_groups, public.challenge_members,
  public.challenge_days, public.nudges, public.guilds, public.guild_members from anon;

-- ───────────────────────── 크론 (pg_cron + pg_net + Vault가 있으면) ─────────────────────────
-- Vault에 tg_functions_url(https://<ref>.supabase.co/functions/v1)과 tg_cron_secret(CRON_SECRET과 같은 값)을 넣어 두면
-- 30분마다 Edge Function cron(task=cleanup)을 부른다. 비밀값은 실행할 때 Vault에서 읽는다(저장소에 없음).
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron')
     and exists (select 1 from pg_extension where extname = 'pg_net')
     and to_regclass('vault.decrypted_secrets') is not null then
    if exists (select 1 from vault.decrypted_secrets where name = 'tg_functions_url')
       and exists (select 1 from vault.decrypted_secrets where name = 'tg_cron_secret') then
      perform cron.unschedule(jobid) from cron.job where jobname = 'tg-cleanup';
      perform cron.schedule('tg-cleanup', '17,47 * * * *', $c$
        select net.http_post(
          url := (select decrypted_secret from vault.decrypted_secrets where name = 'tg_functions_url') || '/cron',
          headers := jsonb_build_object('content-type', 'application/json',
                     'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'tg_cron_secret')),
          body := '{"task":"cleanup"}'::jsonb)
      $c$);
    end if;
  end if;
exception when others then
  raise notice 'tg-cleanup 크론 예약 건너뜀: %', sqlerrm;
end $$;
