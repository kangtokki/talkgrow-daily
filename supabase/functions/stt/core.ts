// stt: 녹음 파일 → 영어 받아쓰기. 아이폰처럼 브라우저 받아쓰기가 비거나 끊기는 기기에서 앱이 부른다.
// 녹음 파일은 서버에 저장하지 않는다(받아쓰기 업체로 한 번 보내고 끝). 사용량은 "초"만 남는다.
// 실제 서버(index.ts)와 테스트(core_test.ts)가 같은 코드를 쓰도록 바깥 의존을 받는다.
import { cors, seoulDay } from '../correct/core.ts';

export type Model = { model: string; segments: boolean };
export type Out = { text: string; segments: string[] };
export type Deps = {
  getUserId(token: string): Promise<string | null>;
  isPro(userId: string): Promise<boolean>; // 한·영 Whisper 받아쓰기는 PRO만 (무료는 기기 영어 받아쓰기)
  // 'ok' | 'limit'(이 사람 오늘) | 'busy'(서비스 오늘) | 'month'(서비스 이번 달)
  reserve(userId: string, day: string, secs: number): Promise<'ok' | 'limit' | 'busy' | 'month'>;
  refund(userId: string, day: string, secs: number): Promise<void>;
  transcribe(audio: Blob, name: string, m: Model, prompt: string): Promise<Out>; // 바쁘면 Busy
  models(): Model[]; // 앞에서부터 시도
  now?(): Date;
};

export const MAX_BYTES = 6 * 1024 * 1024; // 2분 녹음은 32kbps면 0.5MB, 128kbps여도 2MB
export const MAX_SECS = 200;
export class Busy extends Error {}

const TYPES: Record<string, string> = { webm: 'webm', mp4: 'mp4', 'x-m4a': 'm4a', m4a: 'm4a', aac: 'm4a', mpeg: 'mp3', mp3: 'mp3', ogg: 'ogg', wav: 'wav', 'x-wav': 'wav' };
export function extOf(type: string): string | null {
  const t = (type || '').toLowerCase().split(';')[0].trim();
  if (!t.startsWith('audio/') && t !== 'video/mp4' && t !== 'video/webm') return null;
  return TYPES[t.split('/')[1]] || null;
}

// 녹음 길이: 앱이 보낸 초와 파일 크기로 본 최소 길이(128kbps 기준) 중 큰 값. 작게 속여서 한도를 피하지 못하게
export function billSecs(clientSecs: number, bytes: number): number {
  const s = Number.isFinite(clientSecs) && clientSecs > 0 ? clientSecs : 0;
  return Math.max(1, Math.min(MAX_SECS, Math.ceil(Math.max(s, bytes / 16000))));
}

// 조용한 녹음에서 받아쓰기 모델이 지어내는 말(유튜브 끝인사 등)은 버린다
const GHOST = /^(?:thank you(?: (?:so much|very much))?(?: for watching)?|thanks for watching|you|bye(?: bye)?|okay|\.+|subtitles? by .*)[.!? ]*$/i;
export function clean(o: Out): Out {
  const text = (o.text || '').replace(/\s+/g, ' ').trim();
  if (!text || GHOST.test(text)) return { text: '', segments: [] };
  const segs = (o.segments || []).map((s) => String(s).replace(/\s+/g, ' ').trim()).filter((s) => s && !GHOST.test(s));
  return { text, segments: segs.length ? segs : splitSentences(text) };
}
// 모델이 구간을 안 주면 문장 끝(. ! ?)으로 나눈다 (앱의 끝나지 않은 문장 검사가 segments를 쓴다)
export function splitSentences(t: string): string[] {
  return (t.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || []).map((s) => s.trim()).filter(Boolean);
}
export const wordsOf = (t: string) => (t.match(/[A-Za-z']+/g) || []).length;

// 받아쓰기 힌트: 질문(있으면) + 한국어 섞임 안내. 사용자가 만든 글이라 짧게 자르고 줄바꿈을 없앤다
export function promptOf(question: string): string {
  const q = (question || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  return [
    'A Korean adult is practicing spoken English and may mix in a few Korean words.',
    'Transcribe exactly what is said, including mistakes and fillers like um and uh. Write Korean words in Hangul. Do not translate.',
    q ? `Question they are answering: ${q}` : '',
  ].filter(Boolean).join(' ');
}

export async function handle(req: Request, deps: Deps, extraOrigins: string[] = []): Promise<Response> {
  const origin = req.headers.get('origin');
  const h: Record<string, string> = { ...cors(origin, extraOrigins), 'Access-Control-Expose-Headers': 'x-stt-model' };
  const json = (status: number, body: unknown, extra: Record<string, string> = {}) =>
    new Response(JSON.stringify(body), { status, headers: { ...h, ...extra, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return json(405, { reason: 'method' });
  if (origin && !h['Access-Control-Allow-Origin']) return json(403, { reason: 'origin' });

  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const userId = token ? await deps.getUserId(token).catch(() => null) : null;
  if (!userId) return json(401, { reason: 'auth' });
  if (!(await deps.isPro(userId).catch(() => false))) return json(403, { reason: 'pro_only' });

  const len = Number(req.headers.get('content-length') || 0);
  if (len > MAX_BYTES + 64 * 1024) return json(413, { reason: 'too_big' });
  let form: FormData;
  try { form = await req.formData(); } catch { return json(400, { reason: 'bad_input' }); }
  const file = form.get('audio');
  if (!(file instanceof Blob) || !file.size) return json(400, { reason: 'bad_input' });
  if (file.size > MAX_BYTES) return json(413, { reason: 'too_big' });
  const ext = extOf(file.type);
  if (!ext) return json(415, { reason: 'bad_type' });
  const secs = billSecs(Number(form.get('secs')), file.size);
  const prompt = promptOf(String(form.get('question') || ''));

  const day = seoulDay(deps.now ? deps.now() : new Date());
  const r = await deps.reserve(userId, day, secs).catch(() => 'busy' as const);
  if (r === 'limit') return json(429, { reason: 'limit' });
  if (r === 'month') return json(429, { reason: 'month' });
  if (r !== 'ok') return json(503, { reason: 'busy' });

  let busy = false;
  for (const m of deps.models()) {
    try {
      const o = clean(await deps.transcribe(file, `talk.${ext}`, m, prompt));
      return json(200, { text: o.text, segments: o.segments, words: wordsOf(o.text), secs, model: m.model }, { 'x-stt-model': m.model });
    } catch (e) {
      if (e instanceof Busy) { busy = true; break; }
    }
  }
  await deps.refund(userId, day, secs).catch(() => {});
  return json(busy ? 503 : 502, { reason: busy ? 'busy' : 'stt' });
}
