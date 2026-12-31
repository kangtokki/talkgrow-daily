-- 원서읽기 녹음은 올린 사람만 듣는다 (FEEDBACK-0101 '은진님이 고를 것' 5번이 정해지기 전까지).
-- 서로 듣기로 정하면 20270101000000의 tg_club_can_hear를 다시 넣는다.
create or replace function public.tg_club_can_hear(p_name text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$ select false $$;
