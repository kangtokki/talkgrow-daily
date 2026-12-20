// 계정 삭제 (앱스토어 규칙: 로그인이 있으면 앱 안에서 계정을 지울 수 있어야 한다).
// POST {action:'delete', confirm:'DELETE'} + Authorization: Bearer <사용자 토큰>
// 1) 내 Storage 파일(talk-audio·seereal·backup)을 지우고 2) auth 사용자를 지운다 → 모든 표는 on delete cascade.
export type Obj = { bucket_id: string; name: string };
export type Deps = {
  getUserId(token: string): Promise<string | null>;
  listObjects(userId: string): Promise<Obj[]>;
  removeObjects(bucket: string, names: string[]): Promise<void>;
  deleteUser(userId: string): Promise<void>;
  // 계정을 지우기 전에 할 일 (내가 방장인 길드 넘기기)
  beforeDelete?(userId: string): Promise<void>;
};
const ALLOWED = ['https://kangtokki.github.io', 'http://localhost:8000', 'capacitor://localhost', 'https://localhost'];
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
export async function handle(req: Request, deps: Deps, extra: string[] = []): Promise<Response> {
  const origin = req.headers.get('origin');
  const h = cors(origin, extra);
  const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return json(405, { reason: 'method' });
  if (origin && !h['Access-Control-Allow-Origin']) return json(403, { reason: 'origin' });
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const userId = token ? await deps.getUserId(token).catch(() => null) : null;
  if (!userId) return json(401, { reason: 'auth' });
  let body: any = {};
  try { body = await req.json(); } catch { return json(400, { reason: 'bad_input' }); }
  if (body?.action !== 'delete' || body?.confirm !== 'DELETE') return json(400, { reason: 'confirm' });
  try {
    const objs = await deps.listObjects(userId);
    const byBucket = new Map<string, string[]>();
    for (const o of objs) {
      if (!o.name.startsWith(userId + '/')) continue; // 혹시라도 남의 파일은 건드리지 않는다
      byBucket.set(o.bucket_id, [...(byBucket.get(o.bucket_id) || []), o.name]);
    }
    let files = 0;
    for (const [b, names] of byBucket) {
      for (let i = 0; i < names.length; i += 500) { await deps.removeObjects(b, names.slice(i, i + 500)); }
      files += names.length;
    }
    if (deps.beforeDelete) await deps.beforeDelete(userId);
    await deps.deleteUser(userId);
    return json(200, { ok: true, files });
  } catch (e) {
    return json(500, { reason: 'failed', message: String((e as Error)?.message || e).slice(0, 200) });
  }
}
