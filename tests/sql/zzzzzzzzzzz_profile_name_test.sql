-- 이름이 서버에 적히고 다른 멤버 명단에 보인다 (R-050). api.js profile.save가 쓰는 그대로: update → 없으면 insert
\set ON_ERROR_STOP 1
insert into auth.users (id) values ('aaaaaaaa-0000-0000-0000-0000000000f1'), ('aaaaaaaa-0000-0000-0000-0000000000f2') on conflict do nothing;
delete from profiles where user_id::text like 'aaaaaaaa-0000-0000-0000-0000000000f%';
set role authenticated;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-0000-0000-0000000000f1', false);
do $$
declare n int; bad boolean := false;
begin
  update profiles set nickname = 'Jamie', updated_at = now() where user_id = auth.uid(); get diagnostics n = row_count;
  assert n = 0, '아직 줄이 없다';
  insert into profiles (user_id, nickname) values (auth.uid(), 'Jamie');
  update profiles set nickname = 'Jay', updated_at = now() where user_id = auth.uid(); get diagnostics n = row_count;
  assert n = 1 and (select nickname from profiles where user_id = auth.uid()) = 'Jay', '이름이 안 바뀜';
  begin
    insert into profiles (user_id, nickname, updated_at) values (auth.uid(), 'X', now()) on conflict (user_id) do update set user_id = excluded.user_id, nickname = excluded.nickname;
  exception when insufficient_privilege then bad := true; end;
  assert bad, 'upsert가 되면 api.js를 다시 봐도 된다';
  update profiles set nickname = 'hack' where user_id = 'aaaaaaaa-0000-0000-0000-0000000000f2'; get diagnostics n = row_count;
  assert n = 0, '남의 이름을 바꾸면 안 된다';
  raise notice 'ok - 이름 적기, 바꾸기, 남의 이름 막기';
end $$;
select set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-0000-0000-0000000000f2', false);
do $$ begin
  assert (select nickname from profiles where user_id = 'aaaaaaaa-0000-0000-0000-0000000000f1') = 'Jay', '다른 멤버에게 이름이 안 보임';
  raise notice 'ok - 다른 멤버에게 바뀐 이름이 보임';
end $$;
reset role;
\echo PROFILE NAME TESTS PASSED
