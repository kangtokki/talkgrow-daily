// Edge Function `account` (계정 삭제). 배포: supabase functions deploy account
import { createClient } from 'npm:@supabase/supabase-js@2';
import { handle, type Deps } from './core.ts';
const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
const EXTRA = env('EXTRA_ORIGINS').split(',').map((x) => x.trim()).filter(Boolean);
const must = <T>(r: { data: T; error: unknown }) => { if (r.error) throw r.error; return r.data; };
const deps: Deps = {
  async getUserId(token) { const { data, error } = await admin.auth.getUser(token); return error || !data.user ? null : data.user.id; },
  listObjects: async (userId) => must(await admin.rpc('tg_user_objects', { p_user: userId })) as any,
  removeObjects: async (bucket, names) => { must(await admin.storage.from(bucket).remove(names)); },
  beforeDelete: async (userId) => { must(await admin.rpc('tg_guild_handover', { p_user: userId })); },
  deleteUser: async (userId) => { const { error } = await admin.auth.admin.deleteUser(userId); if (error) throw error; },
};
Deno.serve((req) => handle(req, deps, EXTRA));
