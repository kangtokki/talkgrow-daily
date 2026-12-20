// Edge Function `tts-proxy`. 영어 문장 → mp3. 같은 문장은 Storage `tts-cache`에서 꺼낸다(과금 없음).
// v176: 기본은 Google Cloud Text-to-Speech WaveNet(월 400만 자 무료). 이번 달 서비스 전체 글자가 TTS_MONTH_CHARS를 넘으면
//       새로 만들지 않고 429 {reason:'month'} → 앱은 그달 남은 기간 기기 목소리로 읽는다(무료 한도를 넘겨 청구되지 않게).
// 비밀값 (supabase secrets set, 앱·GitHub에 두지 않는다):
//   TTS_PROVIDER=google(기본) | openai
//   GOOGLE_TTS_KEY   Google Cloud API 키 (Text-to-Speech API만 허용하도록 제한해 둔다)
//   OPENAI_API_KEY   TTS_PROVIDER=openai일 때
// 선택: TTS_VOICE_F / TTS_VOICE_M (google 기본 en-US-Wavenet-F / en-US-Wavenet-D, openai 기본 nova / alloy)
//       TTS_MODEL·TTS_FALLBACK_MODEL (openai만), TTS_USER_CHARS(한 사람 하루, 20000) TTS_DAY_CHARS(서비스 하루, 300000)
//       TTS_MONTH_CHARS(서비스 이번 달, 3800000 = 무료 400만 자보다 조금 아래) EXTRA_ORIGINS
import { createClient } from 'npm:@supabase/supabase-js@2';
import { Busy, handle, type Deps, type Voice } from './core.ts';

const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const PROVIDER = env('TTS_PROVIDER', 'google').toLowerCase() === 'openai' ? 'openai' : 'google';
const MODEL = env('TTS_MODEL', 'gpt-4o-mini-tts');
const FALLBACK = env('TTS_FALLBACK_MODEL', 'tts-1');
const VOICE = PROVIDER === 'google'
  ? { f: env('TTS_VOICE_F', 'en-US-Wavenet-F'), m: env('TTS_VOICE_M', 'en-US-Wavenet-D') }
  : { f: env('TTS_VOICE_F', 'nova'), m: env('TTS_VOICE_M', 'alloy') };
const USER_CHARS = Number(env('TTS_USER_CHARS', '20000'));
const DAY_CHARS = Number(env('TTS_DAY_CHARS', '300000'));
const MONTH_CHARS = Number(env('TTS_MONTH_CHARS', '3800000'));
const EXTRA = env('EXTRA_ORIGINS').split(',').map((x) => x.trim()).filter(Boolean);
const OPENAI_KEY = env('OPENAI_API_KEY');
const GOOGLE_KEY = env('GOOGLE_TTS_KEY');
const BUCKET = 'tts-cache';
// gpt-4o-mini-tts만 지시문을 받는다
const INSTR = 'Speak in a warm, natural American English accent at a calm, clear pace, like a friendly English tutor.';

const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

const openaiVoice = (model: string, voice: string): Voice => ({ model, voice, ...(/gpt-4o/.test(model) ? { instructions: INSTR } : {}) });

async function timed<T>(fn: (signal: AbortSignal) => Promise<T>, ms = 12_000): Promise<T> {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
  try { return await fn(ctl.signal); } finally { clearTimeout(t); }
}

async function synthGoogle(text: string, v: Voice): Promise<Uint8Array> {
  if (!GOOGLE_KEY) throw new Error('no_key');
  return await timed(async (signal) => {
    const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method: 'POST', signal,
      headers: { 'x-goog-api-key': GOOGLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ input: { text }, voice: { languageCode: 'en-US', name: v.voice }, audioConfig: { audioEncoding: 'MP3', speakingRate: 0.97 } }),
    });
    if (r.status === 429 || r.status >= 500) throw new Busy(String(r.status));
    if (!r.ok) throw new Error(`google ${r.status}`);
    const { audioContent } = await r.json();
    if (!audioContent) throw new Error('empty');
    return Uint8Array.from(atob(audioContent), (c) => c.charCodeAt(0));
  });
}

async function synthOpenAI(text: string, v: Voice): Promise<Uint8Array> {
  if (!OPENAI_KEY) throw new Error('no_key');
  return await timed(async (signal) => {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST', signal,
      headers: { Authorization: `Bearer ${OPENAI_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: v.model, voice: v.voice, input: text, response_format: 'mp3', ...(v.instructions ? { instructions: v.instructions } : {}) }),
    });
    if (r.status === 429 || r.status >= 500) throw new Busy(String(r.status));
    if (!r.ok) throw new Error(`openai ${r.status}`);
    return new Uint8Array(await r.arrayBuffer());
  });
}

const deps: Deps = {
  async getUserId(token) {
    const { data, error } = await admin.auth.getUser(token);
    return error || !data.user ? null : data.user.id;
  },
  async cacheGet(path) {
    const { data, error } = await admin.storage.from(BUCKET).download(path);
    return error || !data ? null : new Uint8Array(await data.arrayBuffer());
  },
  async cachePut(path, mp3) {
    const { error } = await admin.storage.from(BUCKET).upload(path, mp3, { contentType: 'audio/mpeg', upsert: true, cacheControl: '31536000' });
    if (error) throw error;
  },
  async reserve(userId, day, chars) {
    const { data, error } = await admin.rpc('tts_reserve', { p_user: userId, p_day: day, p_chars: chars, p_user_cap: USER_CHARS, p_day_cap: DAY_CHARS, p_month_cap: MONTH_CHARS });
    if (error) throw error;
    return data as 'ok' | 'limit' | 'busy' | 'month';
  },
  async refund(userId, day, chars) {
    await admin.rpc('tts_refund', { p_user: userId, p_day: day, p_chars: chars });
  },
  synth: (text, v) => (v.model.startsWith('google-') ? synthGoogle(text, v) : synthOpenAI(text, v)),
  voices: (g) => PROVIDER === 'google'
    ? [{ model: 'google-wavenet', voice: VOICE[g] }]
    : [openaiVoice(MODEL, VOICE[g]), ...(FALLBACK && FALLBACK !== MODEL ? [openaiVoice(FALLBACK, VOICE[g])] : [])],
};

Deno.serve((req) => handle(req, deps, EXTRA));
