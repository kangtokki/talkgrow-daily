-- 2026-12-31 보안 점검(Supabase Security Advisor) 뒤 남는 권한 정리. 여러 번 돌려도 같다.
-- 1) 로그인 안 한 사람(anon)은 표를 하나도 못 쓴다. 로그인한 사람도 표 비우기(TRUNCATE) 같은 권한은 필요 없다
revoke all on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke truncate, references, trigger on tables from authenticated;
-- 사용량 표는 서버만 쓴다(RLS로도 막혀 있지만 권한 자체를 뺀다)
revoke insert, update, delete on public.ai_usage, public.tts_usage from authenticated;
-- 2) 함수: anon은 아무것도 못 부른다. 트리거 함수는 직접 부를 일이 없다. 로그인한 사람의 권한은 그대로
do $$
declare f record; had boolean;
begin
  for f in select p.oid, p.prorettype from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname <> 'rls_auto_enable' and p.prokind = 'f'
             and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') loop
    had := has_function_privilege('authenticated', f.oid, 'execute') and f.prorettype <> 'trigger'::regtype;
    execute format('revoke execute on function %s from public, anon, authenticated', f.oid::regprocedure);
    if had then execute format('grant execute on function %s to authenticated', f.oid::regprocedure); end if;
    execute format('grant execute on function %s to service_role', f.oid::regprocedure);
  end loop;
end $$;
alter default privileges in schema public revoke execute on functions from anon;
-- 3) search_path 고정 (다른 스키마의 같은 이름 함수로 바꿔치기 방지)
do $$
declare f record;
begin
  for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('tg_expr_json','tg_expr_norm','tg_harvest_cap','tg_match_at','tg_own_path','tg_reserve_deadline','tg_week_of','tg_words') loop
    execute format('alter function %s set search_path = public, pg_temp', f.oid::regprocedure);
  end loop;
end $$;
