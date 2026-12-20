-- 로그인(Apple/Google) + 기기 간 기록 이어 가기 + 10명 실사용 대비 (2026-12-20)
--  1) user_state       : 앱 상태(localStorage tgdaily-v1) 스냅샷 1행/사용자 — 당근 지갑·샵·단어장·연속 방패 등
--  2) session_backups  : IndexedDB 세션(녹음·사진 제외 메타) 1행/세션 — 파일은 Storage backup/<uid>/<세션 id>/…
--  3) 남용 막기       : 하루 말하기 60개, 백업 세션 5000개, 상태 1MB, 메타 256KB 상한
--  4) beta_stats()     : 운영자용 현황 (service role)
-- 계정 삭제는 Edge Function `account`가 Storage 파일을 지운 뒤 auth 사용자를 지운다(모든 표는 on delete cascade).

-- ───────────── 앱 상태 스냅샷 ─────────────
create table if not exists public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  sessions int not null default 0,          -- 올릴 때 기기에 있던 세션 수 (어느 쪽이 더 진행됐는지 비교용)
  device text check (device is null or char_length(device) <= 80),
  updated_at timestamptz not null default now(),
  check (pg_column_size(state) <= 1048576)
);
alter table public.user_state enable row level security;
drop policy if exists "state own" on public.user_state;
create policy "state own" on public.user_state for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.user_state to authenticated;

-- ───────────── 세션 백업 ─────────────
create table if not exists public.session_backups (
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null check (char_length(client_id) <= 80),
  kind text not null default 'talk' check (kind in ('talk','seereal','photo')),
  date date not null,                       -- 앱이 기록한 로컬 날짜 그대로 (복원용, 인증·당근 계산에는 안 씀)
  meta jsonb not null,                      -- 세션에서 blob만 뺀 것
  files jsonb not null default '[]'::jsonb, -- [{take:0, path, mime}] , 사진은 {take:'photo', …}
  sig text,                                 -- 앱이 계산한 변경 표시 (같으면 다시 안 올림)
  updated_at timestamptz not null default now(),
  primary key (user_id, client_id),
  check (pg_column_size(meta) <= 262144)
);
alter table public.session_backups enable row level security;
drop policy if exists "backups own" on public.session_backups;
create policy "backups own" on public.session_backups for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.session_backups to authenticated;
create index if not exists session_backups_user_updated on public.session_backups (user_id, updated_at);

create or replace function public.tg_backup_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  if (select count(*) from session_backups where user_id = new.user_id) >= 5000 then
    raise exception 'backup_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists backup_limit on public.session_backups;
create trigger backup_limit before insert on public.session_backups for each row execute function public.tg_backup_limit();

-- 하루 말하기 60개 (실수·자동 반복 막기)
create or replace function public.tg_talk_limit() returns trigger
language plpgsql set search_path = public as $$
begin
  if (select count(*) from daily_talks where user_id = new.user_id and day = tg_today()) >= 60 then
    raise exception 'talk_limit' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists talk_limit on public.daily_talks;
create trigger talk_limit before insert on public.daily_talks for each row execute function public.tg_talk_limit();

-- ───────────── Storage: backup 버킷 ─────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('backup', 'backup', false, 15728640,
        array['audio/webm','audio/mp4','audio/mpeg','audio/ogg','audio/wav','audio/aac','image/webp','image/jpeg','image/png'])
on conflict (id) do nothing;
drop policy if exists "tg backup own upload" on storage.objects;
create policy "tg backup own upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'backup' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg backup own read" on storage.objects;
create policy "tg backup own read" on storage.objects for select to authenticated
  using (bucket_id = 'backup' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg backup own update" on storage.objects;
create policy "tg backup own update" on storage.objects for update to authenticated
  using (bucket_id = 'backup' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "tg backup own delete" on storage.objects;
create policy "tg backup own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'backup' and (storage.foldername(name))[1] = auth.uid()::text);
-- upsert(덮어쓰기)는 update 권한도 필요하다: talk-audio·seereal에도 같은 규칙
drop policy if exists "tg own update" on storage.objects;
create policy "tg own update" on storage.objects for update to authenticated
  using (bucket_id in ('talk-audio','seereal') and (storage.foldername(name))[1] = auth.uid()::text);

-- ───────────── 운영자 현황 ─────────────
create or replace function public.beta_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'users', (select count(*) from auth.users),
    'profiles', (select count(*) from profiles),
    'todayTalkers', (select count(distinct user_id) from daily_talks where day = tg_today() and certified),
    'weekTalkers', (select count(distinct user_id) from daily_talks where day > tg_today() - 7 and certified),
    'talksToday', (select count(*) from daily_talks where day = tg_today()),
    'seerealAlive', (select count(*) from seereal_logs where purged_at is null and expires_at > now()),
    'backups', (select count(*) from session_backups),
    'stateUsers', (select count(*) from user_state),
    'storageObjects', (select jsonb_object_agg(bucket_id, n) from (select bucket_id, count(*) n from storage.objects group by bucket_id) s),
    'challengeThisWeek', (select count(*) from challenge_members where week = tg_week_of(tg_today()))
  )
$$;
revoke all on function public.beta_stats() from public, anon, authenticated;
grant execute on function public.beta_stats() to service_role;

-- 계정 삭제 때 지울 파일 목록 (Edge Function account만)
create or replace function public.tg_user_objects(p_user uuid)
returns table (bucket_id text, name text)
language sql stable security definer set search_path = public, storage as $$
  select o.bucket_id, o.name from storage.objects o
   where o.bucket_id in ('talk-audio','seereal','backup') and o.name like p_user::text || '/%'
$$;
revoke all on function public.tg_user_objects(uuid) from public, anon, authenticated;
grant execute on function public.tg_user_objects(uuid) to service_role;
