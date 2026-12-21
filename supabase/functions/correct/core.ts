// 수정 요청 06 2.3: AI 교정 요청 처리. 실제 서버(index.ts)와 테스트가 같은 코드를 쓰도록 바깥 의존(로그인 확인, 횟수, AI 호출)을 받는다.
export type Kind = 'free' | 'bonus';
export type Deps = {
  getUserId(token: string): Promise<string | null>;
  reserve(userId: string, day: string): Promise<Kind | 'limit' | 'busy'>;
  refund(userId: string, day: string, kind: Kind): Promise<void>;
  // AI가 돌려준 JSON 글자. 거절·잘림이면 null, 바쁘면 'busy'를 던진다
  callAI(input: Input): Promise<string | null>;
  now?(): Date;
};
export type Input = { text: string; question: string; category: string; mode: number };
export type Item = { me: string; fix: string; ko: string };
export type Translation = { en: string; ko: string };
export type Phrase = { en: string; ko: string; pos: string; kind: string; ex: string; why: string };
export type Result = { corrected: string; items: Item[]; phrases: Phrase[]; praise: string; translations: Translation[] };

export const MAX_TEXT = 2500;
export class Busy extends Error {}

const ALLOWED = ['https://kangtokki.github.io', 'http://localhost:8000', 'capacitor://localhost', 'https://localhost'];

export function seoulDay(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

export function cors(origin: string | null, extra: string[] = []): Record<string, string> {
  const ok = origin && [...ALLOWED, ...extra].includes(origin);
  return {
    ...(ok ? { 'Access-Control-Allow-Origin': origin! } : {}),
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

const s = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null);

// AI 응답 검사: 필드와 길이. 깨졌으면 null
export function validate(raw: string | null): Result | null {
  if (!raw) return null;
  let j: any;
  try { j = JSON.parse(raw); } catch { return null; }
  if (!j || typeof j !== 'object') return null;
  const corrected = s(j.corrected, 6000), praise = s(j.praise, 300);
  if (!corrected || !praise || !Array.isArray(j.items) || !Array.isArray(j.phrases)) return null;
  const items: Item[] = [];
  for (const it of j.items.slice(0, 5)) {
    const me = s(it?.me, 800), fix = s(it?.fix, 800), ko = s(it?.ko, 400);
    if (!me || !fix || !ko) return null;
    items.push({ me, fix, ko });
  }
  const POS = ['동사', '명사', '형용사', '부사'], KIND = ['숙어', '구', '단어'];
  const phrases: Phrase[] = [];
  for (const p of j.phrases.slice(0, 6)) {
    const en = s(p?.en, 80), ko = s(p?.ko, 80), ex = s(p?.ex, 300), why = s(p?.why, 200);
    if (!en || !ko || !ex || !why || !POS.includes(p?.pos) || !KIND.includes(p?.kind)) return null;
    phrases.push({ en, ko, pos: p.pos, kind: p.kind, ex, why });
  }
  if (phrases.length < 3) return null;
  // v196: 문장별 한국어 번역. 없거나 일부 망가졌어도 교정 자체는 살리고, 쓸 수 있는 항목만 담는다
  const translations: Translation[] = [];
  if (Array.isArray(j.translations)) {
    for (const t of j.translations.slice(0, 12)) {
      const en = s(t?.en, 6000), ko = s(t?.ko, 1200);
      if (en && ko) translations.push({ en, ko });
    }
  }
  return { corrected, items, phrases, praise, translations };
}

export async function handle(req: Request, deps: Deps, extraOrigins: string[] = []): Promise<Response> {
  const origin = req.headers.get('origin');
  const h = cors(origin, extraOrigins);
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return json(405, { reason: 'method' });
  // 브라우저에서 온 요청은 허용한 주소에서만
  if (origin && !h['Access-Control-Allow-Origin']) return json(403, { reason: 'origin' });

  // 1. 사용자 확인 (익명 포함)
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const userId = token ? await deps.getUserId(token).catch(() => null) : null;
  if (!userId) return json(401, { reason: 'auth' });

  // 입력 검사
  let body: any;
  try { body = await req.json(); } catch { return json(400, { reason: 'bad_input' }); }
  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text || text.length > MAX_TEXT) return json(400, { reason: text ? 'too_long' : 'bad_input' });
  const input: Input = {
    text,
    question: typeof body.question === 'string' ? body.question.slice(0, 300) : '',
    category: typeof body.category === 'string' ? body.category.slice(0, 40) : '',
    mode: body.mode === 180 ? 180 : body.mode >= 120 ? 120 : body.mode >= 90 ? 90 : 60,
  };

  // 2~3. 오늘 횟수와 서비스 하루 상한. 먼저 자리를 잡고, 실패하면 돌려준다
  const day = seoulDay(deps.now ? deps.now() : new Date());
  const kind = await deps.reserve(userId, day);
  if (kind === 'limit') return json(429, { reason: 'limit' });
  if (kind === 'busy') return json(503, { reason: 'busy' });

  // 4~5. AI 호출, 깨졌으면 한 번 더
  try {
    let result: Result | null = null;
    for (let t = 0; t < 2 && !result; t++) result = validate(await deps.callAI(input));
    if (!result) { await deps.refund(userId, day, kind); return json(502, { reason: 'ai' }); }
    // 6. 성공: 잡은 자리가 그대로 차감된다
    return json(200, { ok: true, kind, result });
  } catch (e) {
    await deps.refund(userId, day, kind).catch(() => {});
    if (e instanceof Busy) return json(503, { reason: 'busy' });
    return json(502, { reason: 'ai' });
  }
}
