// 수정 요청 06: Edge Function `correct`. 받아쓰기 글자를 AI(Gemini 또는 Claude)로 교정한다.
// 글자와 결과는 저장하지 않는다. 횟수만 ai_usage에 남긴다.
// 비밀값: GEMINI_API_KEY(우선) 또는 ANTHROPIC_API_KEY (`supabase secrets set`).
// 선택: AI_PROVIDER(gemini|claude), GEMINI_MODEL(기본 gemini-flash-lite-latest), DAILY_CAP(기본 2000), FREE_PER_DAY(무료 하루, 기본 1), PRO_PER_DAY(PRO 하루, 기본 20), AI_MODEL, AI_MAX_TOKENS, EXTRA_ORIGINS(쉼표로)
import Anthropic from 'npm:@anthropic-ai/sdk@1';
import { callClaude, callGemini } from './ai.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { handle, type Deps, type Kind } from './core.ts';

const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const DAILY_CAP = Number(env('DAILY_CAP', '2000'));
const FREE_PER_DAY = Number(env('FREE_PER_DAY', '1')), PRO_PER_DAY = Number(env('PRO_PER_DAY', '20'));
const PROVIDER = env('AI_PROVIDER', env('GEMINI_API_KEY') ? 'gemini' : 'claude').toLowerCase();
const GEMINI_KEY = env('GEMINI_API_KEY');
const GEMINI_MODEL = env('GEMINI_MODEL', 'gemini-flash-lite-latest');
const MODEL = env('AI_MODEL', 'claude-haiku-5-5');
// 생각(thinking)도 max_tokens 안에 들어가서, 답이 잘리지 않게 조금 여유를 둔다
const MAX_TOKENS = Number(env('AI_MAX_TOKENS', '1500'));
const EXTRA = env('EXTRA_ORIGINS').split(',').map((x) => x.trim()).filter(Boolean);

const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
// 앱이 15초까지 기다리므로 한 번에 12초, SDK 자체 재시도는 하지 않는다 (JSON이 깨졌을 때만 core.ts가 한 번 더)
const anthropic = PROVIDER === 'gemini' ? null : new Anthropic({ apiKey: env('ANTHROPIC_API_KEY'), timeout: 12_000, maxRetries: 0 });

const deps: Deps = {
  async getUserId(token) {
    const { data, error } = await admin.auth.getUser(token);
    return error || !data.user ? null : data.user.id;
  },
  async reserve(userId, day) {
    const { data, error } = await admin.rpc('ai_reserve_plan', { p_user: userId, p_day: day, p_free: FREE_PER_DAY, p_pro: PRO_PER_DAY, p_cap: DAILY_CAP });
    if (error) throw error;
    return data as Kind | 'limit' | 'busy';
  },
  async refund(userId, day, kind) {
    await admin.rpc('ai_refund_plan', { p_user: userId, p_day: day, p_kind: kind });
  },
  callAI: (input) =>
    PROVIDER === 'gemini' && GEMINI_KEY
      ? callGemini(GEMINI_KEY, GEMINI_MODEL, MAX_TOKENS, input)
      : callClaude(anthropic!, MODEL, MAX_TOKENS, input),
};

Deno.serve((req) => handle(req, deps, EXTRA));
