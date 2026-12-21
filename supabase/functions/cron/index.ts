// Edge Function `cron`. 비밀값: CRON_SECRET, (선택) SR_PURGE=0이면 만료 시리얼로그 파일을 안 지움 (supabase secrets set CRON_SECRET=...). 배포: supabase functions deploy cron --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2';
import { handle, type Deps } from './core.ts';

const env = (k: string) => Deno.env.get(k) ?? '';
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
const must = <T>(r: { data: T; error: unknown }) => { if (r.error) throw r.error; return r.data; };

const deps: Deps = {
  secret: env('CRON_SECRET'),
  purge: env('SR_PURGE') !== '0',
  expiredBatch: async (limit) => must(await admin.rpc('seereal_expired_batch', { p_limit: limit })) as any,
  removeFiles: async (paths) => { must(await admin.storage.from('seereal').remove(paths)); },
  markPurged: async (ids) => Number(must(await admin.rpc('seereal_mark_purged', { p_ids: ids }))),
  rpc: async (name, args = {}) => must(await admin.rpc(name, args)),
  orphans: async (limit) => must(await admin.rpc('tg_orphan_objects', { p_limit: limit })) as any,
  removeObjects: async (bucket, names) => { must(await admin.storage.from(bucket).remove(names)); },
};

Deno.serve((req) => handle(req, deps));
