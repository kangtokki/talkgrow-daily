// Edge Function `stt`. 녹음 파일(multipart: audio, secs, question) → {text, segments, words, secs, model}.
// 아이폰 Safari는 브라우저 받아쓰기가 자주 비거나 끊겨서, 앱이 녹음이 끝난 뒤 이 함수로 받아쓴다.
// PRO만 쓸 수 있다(무료는 403 pro_only → 기기 영어 받아쓰기). 녹음은 저장하지 않는다. OpenAI 받아쓰기로 한 번 보내고 결과만 돌려준다.
// 비밀값 (supabase secrets set, 앱·GitHub에 두지 않는다): OPENAI_API_KEY
// 선택: STT_MODEL(기본 gpt-4o-mini-transcribe, 1분 약 $0.003) STT_FALLBACK_MODEL(기본 whisper-1, 문장 구간을 준다)
//       STT_USER_SECS(한 사람 하루, 1200 = 20분) STT_DAY_SECS(서비스 하루, 90000) STT_MONTH_SECS(서비스 이번 달, 600000 = 1만 분 ≈ $30)
//       EXTRA_ORIGINS
// 배포: supabase functions deploy stt
import { createClient } from 'npm:@supabase/supabase-js@2';
import { Busy, handle, type Deps } from './core.ts';

const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const KEY = env('OPENAI_API_KEY');
const MODEL = env('STT_MODEL', 'gpt-4o-mini-transcribe');
const FALLBACK = env('STT_FALLBACK_MODEL', 'whisper-1');
const USER_SECS = Number(env('STT_USER_SECS', '1200'));
const DAY_SECS = Number(env('STT_DAY_SECS', '90000'));
const MONTH_SECS = Number(env('STT_MONTH_SECS', '600000'));
const EXTRA = env('EXTRA_ORIGINS').split(',').map((x) => x.trim()).filter(Boolean);
const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

const deps: Deps = {
  async getUserId(token) {
    const { data, error } = await admin.auth.getUser(token);
    return error || !data.user ? null : data.user.id;
  },
  async isPro(userId) {
    const { data, error } = await admin.rpc('tg_is_pro', { u: userId });
    if (error) throw error;
    return data === true;
  },
  async reserve(userId, day, secs) {
    const { data, error } = await admin.rpc('stt_reserve', { p_user: userId, p_day: day, p_secs: secs, p_user_cap: USER_SECS, p_day_cap: DAY_SECS, p_month_cap: MONTH_SECS });
    if (error) throw error;
    return data as 'ok' | 'limit' | 'busy' | 'month';
  },
  async refund(userId, day, secs) { await admin.rpc('stt_refund', { p_user: userId, p_day: day, p_secs: secs }); },
  async transcribe(audio, name, m, prompt) {
    if (!KEY) throw new Error('no_key');
    const f = new FormData();
    f.append('file', audio, name);
    f.append('model', m.model);
    f.append('prompt', prompt);
    f.append('temperature', '0');
    if (m.segments) { f.append('response_format', 'verbose_json'); f.append('timestamp_granularities[]', 'segment'); }
    else f.append('response_format', 'json');
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 25_000);
    try {
      const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', body: f, signal: ctl.signal, headers: { Authorization: `Bearer ${KEY}` } });
      if (r.status === 429 || r.status >= 500) throw new Busy(String(r.status));
      if (!r.ok) throw new Error(`openai ${r.status}`);
      const j = await r.json();
      return { text: String(j.text || ''), segments: Array.isArray(j.segments) ? j.segments.map((s: any) => String(s.text || '')) : [] };
    } finally { clearTimeout(t); }
  },
  models: () => [{ model: MODEL, segments: !/gpt-4o/.test(MODEL) }, ...(FALLBACK && FALLBACK !== MODEL ? [{ model: FALLBACK, segments: !/gpt-4o/.test(FALLBACK) }] : [])],
};

Deno.serve((req) => handle(req, deps, EXTRA));
