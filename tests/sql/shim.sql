-- 로컬 테스트용 최소 Supabase 흉내 (실제 프로젝트에는 올리지 않는다)
-- auth.users · auth.uid() · storage.buckets/objects/foldername · anon/authenticated/service_role
do $$ begin
  create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin
  create role authenticated nologin; exception when duplicate_object then null; end $$;
do $$ begin
  create role service_role nologin bypassrls; exception when duplicate_object then null; end $$;
create schema if not exists auth;
create table if not exists auth.users (id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
-- 실제 Supabase의 auth.jwt(): 익명 계정이면 is_anonymous = true (테스트는 request.jwt.claim.is_anonymous로 흉내)
create or replace function auth.jwt() returns jsonb language sql stable as $$
  select jsonb_build_object('sub', nullif(current_setting('request.jwt.claim.sub', true), ''),
    'is_anonymous', coalesce(nullif(current_setting('request.jwt.claim.is_anonymous', true), '')::boolean, false)) $$;
grant usage on schema auth to anon, authenticated, service_role;
create schema if not exists storage;
create table if not exists storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid default auth.uid(), created_at timestamptz not null default now());
create or replace function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
alter table storage.objects enable row level security;
grant usage on schema storage, public to anon, authenticated, service_role;
grant select, insert, update, delete on storage.objects to authenticated;
create or replace function public.tg_assert(ok boolean, msg text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'ASSERT FAILED: %', msg; end if; raise notice 'ok - %', msg; end $$;
grant execute on function public.tg_assert(boolean, text) to public;
