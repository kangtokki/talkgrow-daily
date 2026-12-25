// Edge Function `coach`: 교정+번역 한 번(feedback) · 번역(translate) · 한 줄 요청 재교정(revise). docs/coach-api.md
// 글자와 결과는 저장하지 않는다. 횟수만 남긴다(feedback은 ai_usage = correct와 같은 횟수, 나머지는 coach_usage).
// 비밀값: ANTHROPIC_API_KEY (correct와 같은 값, supabase secrets set). 선택: FREE_PER_DAY(무료 1) PRO_PER_DAY(PRO 20) DAILY_CAP(2000)
//   TRANSLATE_PER_DAY(30) REVISE_PER_DAY(10) COACH_DAY_CAP(5000, 서비스 하루 번역+재교정 합) AI_MODEL AI_MAX_TOKENS EXTRA_ORIGINS
// 배포: supabase functions deploy coach
import Anthropic from 'npm:@anthropic-ai/sdk@1';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { callCoach } from './ai.ts';
import { handle, type Deps } from './core.ts';
import type { Kind } from '../correct/core.ts';

const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const FREE_PER_DAY = Number(env('FREE_PER_DAY', '1')), PRO_PER_DAY = Number(env('PRO_PER_DAY', '20')), DAILY_CAP = Number(env('DAILY_CAP', '2000'));
const LIGHT = { translate: Number(env('TRANSLATE_PER_DAY', '30')), revise: Number(env('REVISE_PER_DAY', '10')) };
const LIGHT_DAY = Number(env('COACH_DAY_CAP', '5000'));
const MODEL = env('AI_MODEL', 'claude-haiku-5-5');
const MAX_TOKENS = Number(env('AI_MAX_TOKENS', '2000'));
const EXTRA = env('EXTRA_ORIGINS').split(',').map((x) => x.trim()).filter(Boolean);

const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
const anthropic = new Anthropic({ apiKey: env('ANTHROPIC_API_KEY'), timeout: 14_000, maxRetries: 0 });

const deps: Deps = {
  async getUserId(token) { const { data, error } = await admin.auth.getUser(token); return error || !data.user ? null : data.user.id; },
  async reserveAI(userId, day) {
    const { data, error } = await admin.rpc('ai_reserve_plan', { p_user: userId, p_day: day, p_free: FREE_PER_DAY, p_pro: PRO_PER_DAY, p_cap: DAILY_CAP });
    if (error) throw error; return data as Kind | 'limit' | 'busy';
  },
  async refundAI(userId, day, kind) { await admin.rpc('ai_refund_plan', { p_user: userId, p_day: day, p_kind: kind }); },
  async reserveLight(userId, day, mode) {
    const { data, error } = await admin.rpc('coach_reserve', { p_user: userId, p_day: day, p_kind: mode, p_cap: LIGHT[mode], p_day_cap: LIGHT_DAY });
    if (error) throw error; return data as 'ok' | 'limit' | 'busy';
  },
  async refundLight(userId, day, mode) { await admin.rpc('coach_refund', { p_user: userId, p_day: day, p_kind: mode }); },
  async candidates(userId) {
    const { data, error } = await admin.from('expressions').select('id,text').eq('user_id', userId)
      .in('status', ['saved', 'practiced']).order('slot').limit(12);
    if (error) throw error;
    return data || [];
  },
  async markUsed(userId, text, ids = []) {
    const { data, error } = await admin.rpc('expr_mark_used', { p_user: userId, p_text: text }); // 그대로 들어 있는 것
    if (error) throw error;
    const out: { id: string; text: string }[] = Array.isArray(data) ? data : [];
    const rest = ids.filter((id) => !out.some((o) => o.id === id));
    if (rest.length) { // AI + 서버 검사로 인정한 활용형
      const r = await admin.from('expressions').update({ status: 'used', used_at: new Date().toISOString(), used_ref: 'coach' })
        .eq('user_id', userId).in('id', rest).in('status', ['saved', 'practiced']).select('id,text');
      if (!r.error && r.data) out.push(...r.data);
    }
    return out;
  },
  callAI: (input) => callCoach(anthropic, MODEL, MAX_TOKENS, input),
};

Deno.serve((req) => handle(req, deps, EXTRA));
