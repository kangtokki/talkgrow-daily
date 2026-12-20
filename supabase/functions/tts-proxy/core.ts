// tts-proxy: 영어 문장을 OpenAI TTS(mp3)로 읽어 준다. 같은 문장은 Storage(tts-cache)에 한 번만 만든다.
// 실제 서버(index.ts)와 테스트(core_test.ts)가 같은 코드를 쓰도록 바깥 의존(로그인, 캐시, 사용량, TTS 호출)을 받는다.
import { cors, seoulDay } from '../correct/core.ts';

export type Gender = 'f' | 'm';
export type Voice = { model: string; voice: string; instructions?: string };
export type Deps = {
  getUserId(token: string): Promise<string | null>;
  cacheGet(path: string): Promise<Uint8Array | null>;
  cachePut(path: string, mp3: Uint8Array): Promise<void>;
  // 새로 만들 때만 글자 수를 잡는다. 'ok' | 'limit'(이 사람 오늘 다 씀) | 'busy'(서비스 하루 상한) | 'month'(서비스 이번 달 무료 한도)
  reserve(userId: string, day: string, chars: number): Promise<'ok' | 'limit' | 'busy' | 'month'>;
  refund(userId: string, day: string, chars: number): Promise<void>;
  // mp3 바이트. 바쁘면 Busy, 그 밖의 실패는 Error를 던진다
  synth(text: string, v: Voice): Promise<Uint8Array>;
  voices(g: Gender): Voice[]; // 앞에서부터 시도 (기본 모델 → 예비 모델)
  now?(): Date;
};

export const MAX_CHARS = 600;
export class Busy extends Error {}

export const norm = (t: string) => t.normalize('NFC').replace(/\s+/g, ' ').trim();

async function sha256(s: string): Promise<string> {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
// 캐시 이름: 모델·목소리·지시문·문장이 모두 같아야 같은 파일
export async function cachePath(text: string, v: Voice): Promise<string> {
  const h = await sha256(['v1', v.model, v.voice, v.instructions || '', norm(text)].join('\n'));
  return `${v.model}/${v.voice}/${h.slice(0, 2)}/${h}.mp3`;
}

export async function handle(req: Request, deps: Deps, extraOrigins: string[] = []): Promise<Response> {
  const origin = req.headers.get('origin');
  const h: Record<string, string> = { ...cors(origin, extraOrigins), 'Access-Control-Expose-Headers': 'x-tts-cache, x-tts-model' };
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return json(405, { reason: 'method' });
  if (origin && !h['Access-Control-Allow-Origin']) return json(403, { reason: 'origin' });

  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const userId = token ? await deps.getUserId(token).catch(() => null) : null;
  if (!userId) return json(401, { reason: 'auth' });

  let body: any;
  try { body = await req.json(); } catch { return json(400, { reason: 'bad_input' }); }
  const text = typeof body?.text === 'string' ? norm(body.text) : '';
  const g: Gender = body?.voice === 'm' ? 'm' : 'f';
  if (!text || !/[A-Za-z]/.test(text)) return json(400, { reason: 'bad_input' });
  if (text.length > MAX_CHARS) return json(413, { reason: 'too_long' });

  const audio = (mp3: Uint8Array, hit: boolean, model: string) => new Response(mp3 as BodyInit, {
    status: 200,
    headers: { ...h, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=31536000, immutable', 'x-tts-cache': hit ? 'hit' : 'miss', 'x-tts-model': model },
  });

  const list = deps.voices(g);
  const paths = await Promise.all(list.map((v) => cachePath(text, v)));
  // 1. 캐시: 어느 모델로든 이미 만든 적이 있으면 과금 없이 돌려준다
  for (let i = 0; i < list.length; i++) {
    const hit = await deps.cacheGet(paths[i]).catch(() => null);
    if (hit && hit.length) return audio(hit, true, list[i].model);
  }
  // 2. 새로 만들기: 글자 수를 먼저 잡고, 실패하면 돌려준다
  const day = seoulDay(deps.now ? deps.now() : new Date());
  const r = await deps.reserve(userId, day, text.length).catch(() => 'busy' as const);
  if (r === 'limit') return json(429, { reason: 'limit' });
  if (r === 'month') return json(429, { reason: 'month' });
  if (r !== 'ok') return json(503, { reason: 'busy' });
  let busy = false;
  for (let i = 0; i < list.length; i++) {
    try {
      const mp3 = await deps.synth(text, list[i]);
      if (!mp3 || mp3.length < 100) throw new Error('empty');
      await deps.cachePut(paths[i], mp3).catch(() => {}); // 저장이 실패해도 이번 재생은 한다
      return audio(mp3, false, list[i].model);
    } catch (e) {
      if (e instanceof Busy) { busy = true; break; } // 바쁠 때는 예비 모델도 같은 계정이라 바로 멈춘다
    }
  }
  await deps.refund(userId, day, text.length).catch(() => {});
  return json(busy ? 503 : 502, { reason: busy ? 'busy' : 'tts' });
}
