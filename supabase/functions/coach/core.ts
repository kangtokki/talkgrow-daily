// coach 요청 처리. 실제 서버(index.ts)와 테스트(core_test.ts)가 같은 코드를 쓴다.
//  feedback : 교정본 + 바뀐 곳(changes) + 파란 표시용 diff + 한국어 번역 문단 → AI 교정 1회 차감(ai_usage, correct와 같은 횟수)
//  translate: 영어 → 한국어 구어체 문단               → 가벼운 횟수(coach_usage 'translate')
//  revise   : 한 줄 요청으로 교정본 다시 쓰기 + 번역  → 가벼운 횟수(coach_usage 'revise')
import { Busy, cors, seoulDay, type Kind } from '../correct/core.ts';
import type { Input, Mode } from './prompt.ts';
import { TONES } from './prompt.ts';

export type Change = { from: string; to: string; why: string };
export type Seg = { op: 'eq' | 'ins' | 'del'; text: string };
export type Result = { corrected?: string; changes?: Change[]; diff?: Seg[]; translation: string; note?: string };
export type Deps = {
  getUserId(token: string): Promise<string | null>;
  reserveAI(userId: string, day: string): Promise<Kind | 'limit' | 'busy'>;
  refundAI(userId: string, day: string, kind: Kind): Promise<void>;
  reserveLight(userId: string, day: string, mode: 'translate' | 'revise'): Promise<'ok' | 'limit' | 'busy'>;
  refundLight(userId: string, day: string, mode: 'translate' | 'revise'): Promise<void>;
  callAI(input: Input): Promise<string | null>;
  // 당근밭: 원문에 심어 둔 표현(saved·practiced)이 들어 있으면 used로 올리고 그 목록을 돌려준다 (feedback 때만, 실패해도 교정은 그대로)
  markUsed?(userId: string, text: string): Promise<{ id: string; text: string }[]>;
  now?(): Date;
};

export const MAX_TEXT = 2500, MAX_REQUEST = 200;
const MODES: Mode[] = ['feedback', 'translate', 'revise'];
const s = (v: unknown, max: number) => (typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null);
const opt = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// ── 파란 표시용 단어 diff (서버가 직접 계산: AI 설명과 상관없이 항상 원본↔교정본과 정확히 맞는다) ──
// 교정본 기준으로 읽으면 eq+ins가 교정본, eq+del이 원본. 띄어쓰기는 text 안에 그대로 들어 있다(이어 붙이면 원문이 된다)
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9가-힣']/g, '');
export function wordDiff(a: string, b: string): Seg[] {
  const A = a.match(/\S+\s*/g) || [], B = b.match(/\S+\s*/g) || [];
  if (A.length * B.length > 400_000) return [{ op: 'del', text: a }, { op: 'ins', text: b }]; // 너무 길면 통째로
  const n = A.length, m = B.length, L: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    L[i][j] = norm(A[i]) === norm(B[j]) && norm(A[i]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: Seg[] = [];
  const push = (op: Seg['op'], text: string) => { const last = out[out.length - 1]; if (last && last.op === op) last.text += text; else out.push({ op, text }); };
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (norm(A[i]) === norm(B[j]) && norm(A[i])) {
      // 같은 단어라도 대소문자·문장부호가 바뀌었으면 교정본 쪽 글자를 eq로 보여 준다(파란색은 아님)
      push('eq', B[j]); i++; j++;
    } else if (L[i + 1][j] >= L[i][j + 1]) { push('del', A[i]); i++; } else { push('ins', B[j]); j++; }
  }
  while (i < n) push('del', A[i++]);
  while (j < m) push('ins', B[j++]);
  return out;
}

// 번역은 문단 하나: 번호·글머리표·줄바꿈을 지운다
export const oneParagraph = (t: string) => t.replace(/^\s*(?:\d+[.)]|[-•*])\s+/gm, '').replace(/\s*\n+\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();

export function validate(mode: Mode, raw: string | null, original: string): Result | null {
  if (!raw) return null;
  let j: any;
  try { j = JSON.parse(raw); } catch { return null; }
  const tr = s(j?.translation, 4000);
  if (!tr) return null;
  const translation = oneParagraph(tr);
  if (mode === 'translate') return { translation };
  const corrected = s(j.corrected, 6000);
  if (!corrected || /[가-힣]/.test(corrected) || !Array.isArray(j.changes)) return null;
  const changes: Change[] = [];
  for (const c of j.changes.slice(0, 8)) {
    const from = typeof c?.from === 'string' ? c.from.trim().slice(0, 400) : '';
    const to = s(c?.to, 400), why = s(c?.why, 300);
    if (to && why) changes.push({ from, to, why });
  }
  const r: Result = { corrected, changes, diff: wordDiff(original, corrected), translation };
  if (mode === 'revise') r.note = s(j.note, 200) || '요청대로 고쳤어요';
  return r;
}

export async function handle(req: Request, deps: Deps, extraOrigins: string[] = []): Promise<Response> {
  const origin = req.headers.get('origin');
  const h = cors(origin, extraOrigins);
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return json(405, { reason: 'method' });
  if (origin && !h['Access-Control-Allow-Origin']) return json(403, { reason: 'origin' });

  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const userId = token ? await deps.getUserId(token).catch(() => null) : null;
  if (!userId) return json(401, { reason: 'auth' });

  let body: any;
  try { body = await req.json(); } catch { return json(400, { reason: 'bad_input' }); }
  const mode = body?.mode as Mode;
  if (!MODES.includes(mode)) return json(400, { reason: 'bad_mode' });
  const originalText = typeof body.originalText === 'string' ? body.originalText.trim() : '';
  if (!originalText) return json(400, { reason: 'bad_input' });
  if (originalText.length > MAX_TEXT) return json(400, { reason: 'too_long' });
  const input: Input = { mode, originalText, question: opt(body.question, 300), tone: TONES[body.tone] !== undefined ? body.tone : 'default' };
  if (mode === 'revise') {
    const cur = typeof body.correctedText === 'string' ? body.correctedText.trim() : '';
    const ask = typeof body.userRequest === 'string' ? body.userRequest.trim() : '';
    if (!cur || !ask) return json(400, { reason: 'bad_input' });
    if (cur.length > MAX_TEXT * 2) return json(400, { reason: 'too_long' });
    if (ask.length > MAX_REQUEST) return json(400, { reason: 'request_too_long' });
    input.correctedText = cur; input.userRequest = ask;
  }

  const day = seoulDay(deps.now ? deps.now() : new Date());
  let kind: Kind | null = null;
  if (mode === 'feedback') {
    const k = await deps.reserveAI(userId, day).catch(() => 'busy' as const);
    if (k === 'limit') return json(429, { reason: 'limit' });
    if (k === 'busy') return json(503, { reason: 'busy' });
    kind = k;
  } else {
    const r = await deps.reserveLight(userId, day, mode).catch(() => 'busy' as const);
    if (r === 'limit') return json(429, { reason: 'limit' });
    if (r !== 'ok') return json(503, { reason: 'busy' });
  }
  const refund = () => (kind ? deps.refundAI(userId, day, kind) : deps.refundLight(userId, day, mode as 'translate' | 'revise')).catch(() => {});

  try {
    let result: Result | null = null;
    for (let t = 0; t < 2 && !result; t++) result = validate(mode, await deps.callAI(input), originalText);
    if (!result) { await refund(); return json(502, { reason: 'ai' }); }
    if (mode === 'feedback' && deps.markUsed) {
      const usedExpressions = await deps.markUsed(userId, originalText).catch(() => []);
      return json(200, { ok: true, mode, ...(kind ? { kind } : {}), result, usedExpressions });
    }
    return json(200, { ok: true, mode, ...(kind ? { kind } : {}), result });
  } catch (e) {
    await refund();
    return json(e instanceof Busy ? 503 : 502, { reason: e instanceof Busy ? 'busy' : 'ai' });
  }
}
