-- tts_reserve / tts_refund
\set ON_ERROR_STOP on
insert into auth.users (id) values ('00000000-0000-0000-0000-0000000000a1'), ('00000000-0000-0000-0000-0000000000a2') on conflict do nothing;
do $$
declare u1 uuid := '00000000-0000-0000-0000-0000000000a1'; u2 uuid := '00000000-0000-0000-0000-0000000000a2'; d date := '2026-12-23';
begin
  assert tts_reserve(u1, d, 60, 100, 150) = 'ok', 'first ok';
  assert tts_reserve(u1, d, 50, 100, 150) = 'limit', 'user cap';
  assert tts_reserve(u1, d, 40, 100, 150) = 'ok', 'fits user cap';
  assert tts_reserve(u2, d, 60, 100, 150) = 'busy', 'service cap (100 used + 60 > 150)';
  assert tts_reserve(u2, d, 50, 100, 150) = 'ok', 'fits service cap';
  perform tts_refund(u1, d, 40);
  assert (select chars from tts_usage where user_id = u1 and day = d) = 60, 'refund';
  assert tts_reserve(u2, d, 0, 100, 150) = 'ok', 'zero chars';
  raise notice 'ok - tts usage';
end $$;
-- 앱 계정은 직접 못 부른다
do $$ begin
  assert not has_function_privilege('authenticated', 'public.tts_reserve(uuid,date,int,int,int)', 'execute'), 'revoked';
  assert (select public from storage.buckets where id = 'tts-cache') = false, 'private bucket';
  raise notice 'ok - tts grants';
end $$;
-- v176 이번 달 상한
do $$
declare u1 uuid := '00000000-0000-0000-0000-0000000000a1'; u2 uuid := '00000000-0000-0000-0000-0000000000a2';
begin
  delete from tts_usage;
  assert tts_reserve(u1, '2027-01-03', 100, 1000, 1000, 250) = 'ok', 'm1';
  assert tts_reserve(u2, '2027-01-20', 100, 1000, 1000, 250) = 'ok', 'm2 same month other day';
  assert tts_reserve(u2, '2027-01-21', 100, 1000, 1000, 250) = 'month', 'month cap';
  assert tts_reserve(u2, '2027-02-01', 100, 1000, 1000, 250) = 'ok', 'next month resets';
  assert not has_function_privilege('authenticated', 'public.tts_reserve(uuid,date,int,int,int,int)', 'execute'), 'revoked6';
  raise notice 'ok - tts month cap';
end $$;
