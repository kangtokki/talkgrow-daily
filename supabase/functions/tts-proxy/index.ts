// Edge Function `tts-proxy`. 영어 문장 → OpenAI TTS mp3. 같은 문장은 Storage `tts-cache`에서 꺼낸다(과금 없음).
// 비밀값: OPENAI_API_KEY (supabase secrets set). 키는 앱·GitHub에 두지 않는다.
// 선택: TTS_MODEL(기본 gpt-4o-mini-tts) TTS_FALLBACK_MODEL(기본 tts-1, 빈 값이면 끔) TTS_VOICE_F(nova) TTS_VOICE_M(alloy)
//       TTS_USER_CHARS(한 사람 하루 새로 만드는 글자, 기본 20000) TTS_DAY_CHARS(서비스 하루, 기본 300000) EXTRA_ORIGINS
import { createClient } from 'npm:@supabase/supabase-js@2';
import { Busy, handle, type Deps, type Voice } from './core.ts';

const env = (k: string, d = '') => Deno.env.get(k) ?? d;
const MODEL = env('TTS_MODEL', 'gpt-4o-mini-tts');
const FALLBACK = env('TTS_FALLBACK_MODEL', 'tts-1');
const VOICE = { f: env('TTS_VOICE_F', 'nova'), m: env('TTS_VOICE_M', 'alloy') };
const USER_CHARS = Number(env('TTS_USER_CHARS', '20000'));
const DAY_CHARS = Number(env('TTS_DAY_CHARS', '300000'));
const EXTRA = env('EXTRA_ORIGINS').split(',').map((x) => x.trim()).filter(Boolean);
const KEY = env('OPENAI_API_KEY');
const BUCKET = 'tts-cache';
// gpt-4o-mini-tts만 지시문을 받는다
const INSTR = 'Speak in a warm, natural American English accent at a calm, clear pace, like a friendly English tutor.';

const admin = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

const voiceOf = (model: string, voice: string): Voice => ({ model, voice, ...(/gpt-4o/.test(model) ? { instructions: INSTR } : {}) });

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
    const { data, error } = await admin.rpc('tts_reserve', { p_user: userId, p_day: day, p_chars: chars, p_user_cap: USER_CHARS, p_day_cap: DAY_CHARS });
    if (error) throw error;
    return data as 'ok' | 'limit' | 'busy';
  },
  async refund(userId, day, chars) {
    await admin.rpc('tts_refund', { p_user: userId, p_day: day, p_chars: chars });
  },
  async synth(text, v) {
    if (!KEY) throw new Error('no_key');
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12_000);
    try {
      const r = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        signal: ctl.signal,
        headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: v.model, voice: v.voice, input: text, response_format: 'mp3', ...(v.instructions ? { instructions: v.instructions } : {}) }),
      });
      if (r.status === 429 || r.status >= 500) throw new Busy(String(r.status));
      if (!r.ok) throw new Error(`openai ${r.status}`);
      return new Uint8Array(await r.arrayBuffer());
    } finally { clearTimeout(t); }
  },
  voices: (g) => [voiceOf(MODEL, VOICE[g]), ...(FALLBACK && FALLBACK !== MODEL ? [voiceOf(FALLBACK, VOICE[g])] : [])],
};

Deno.serve((req) => handle(req, deps, EXTRA));
