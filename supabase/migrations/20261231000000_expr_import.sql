-- 당근밭: 기존 앱 단어장(st.words) → 표현 당근밭 한 번 이관 (2026-12-25, Q13)
-- 앱이 최근 순으로 보낸 목록에서 빈 칸만큼(최대 12) saved로 심는다. 계정당 한 번만 (다시 불러도 수확·뽑은 표현이 되살아나지 않게).
-- 못 들어간 것은 left로 돌려준다(앱 단어장에는 그대로 남는다).
alter table public.profiles add column if not exists expr_imported_at timestamptz;

create or replace function public.expr_import(p_items jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); it jsonb; t text; k text; s int;
  done jsonb := '[]'::jsonb; left_ jsonb := '[]'::jsonb; skipped int := 0; e expressions;
begin
  if u is null then raise exception 'auth' using errcode = 'P0001'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' then raise exception 'bad_input' using errcode = 'P0001'; end if;
  perform tg_ensure_profile(u);
  perform pg_advisory_xact_lock(hashtext('tg_expr:' || u));
  if (select expr_imported_at from profiles where user_id = u) is not null then
    return jsonb_build_object('already', true, 'imported', '[]'::jsonb, 'left', '[]'::jsonb, 'skipped', 0);
  end if;
  for it in select value from jsonb_array_elements(p_items) with ordinality x(value, n) where n <= 200 order by n loop
    t := btrim(coalesce(it->>'text', ''));
    k := nullif(btrim(left(coalesce(it->>'ko', ''), 120)), '');
    if tg_expr_norm(t) = '' or char_length(t) > 120
       or exists (select 1 from expressions where user_id = u and status <> 'harvested' and tg_expr_norm(text) = tg_expr_norm(t)) then
      skipped := skipped + 1; continue;
    end if;
    select min(g) into s from generate_series(0, 11) g where not exists (select 1 from expressions x where x.user_id = u and x.slot = g);
    if s is null then left_ := left_ || jsonb_build_object('text', t, 'ko', k); continue; end if;
    insert into expressions (user_id, text, ko, source, slot) values (u, t, k, 'topic', s) returning * into e;
    done := done || tg_expr_json(e);
  end loop;
  update profiles set expr_imported_at = now() where user_id = u;
  return jsonb_build_object('already', false, 'imported', done, 'left', left_, 'skipped', skipped);
end $$;

revoke all on function public.expr_import(jsonb) from public, anon;
grant execute on function public.expr_import(jsonb) to authenticated;
