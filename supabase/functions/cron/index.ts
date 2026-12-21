// Edge Function `cron`. 비밀값: CRON_SECRET, (선택) SR_PURGE=0이면 만료 시리얼로그 파일을 안 지움 (supabase secrets set CRON_SECRET=...). 배포: supabase functions deploy cron --no-verify-jwt
// 선택: ALERT_WEBHOOK_URL (Slack·Discord 웹후크 주소, 사용량·신고 경고). 상한 기준은 각 함수와 같은 이름의 값을 읽는다:
//       DAILY_CAP(AI 하루, 2000) TTS_MONTH_CHARS(3800000) STT_MONTH_SECS(600000) STT_DAY_SECS(90000)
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
  usage: async () => must(await admin.rpc('ops_usage', {})) as any,
  alertOnce: async (day, key) => Boolean(must(await admin.rpc('ops_alert_once', { p_day: day, p_key: key }))),
  notify: async (text) => {
    const url = env('ALERT_WEBHOOK_URL');
    if (!url) return;
    await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, content: text }) });
  },
  caps: {
    aiDay: Number(env('DAILY_CAP') || 2000), ttsMonth: Number(env('TTS_MONTH_CHARS') || 3800000),
    sttMonth: Number(env('STT_MONTH_SECS') || 600000), sttDay: Number(env('STT_DAY_SECS') || 90000),
  },
};

Deno.serve((req) => handle(req, deps));
