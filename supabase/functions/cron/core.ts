// 서버 정기 작업 (5인 베타). Supabase 대시보드 Cron(또는 pg_cron + pg_net)이 부른다.
//  - task=expire : 24시간 지난 시리얼로그 사진·녹음을 Storage에서 지우고 행은 남긴다(당근 장부는 그대로) — 10분마다
//  - task=match  : 주간 랜덤 매칭 — 일요일 22:00 KST (pg_cron이 있으면 SQL에서 직접 돈다, 여기선 수동/대체용)
//  - task=settle : 어제 정산(인증·자동 쉬기·실패) — 매일 00:05 KST (마찬가지)
// 요청 머리 `x-cron-secret`이 비밀값 CRON_SECRET과 같아야 한다. 브라우저에서 부르는 함수가 아니다.
export type Expired = { id: string; photo_path: string | null; audio_path: string | null };
export type Deps = {
  secret: string;
  expiredBatch(limit: number): Promise<Expired[]>;
  removeFiles(paths: string[]): Promise<void>;
  markPurged(ids: string[]): Promise<number>;
  rpc(name: 'challenge_match' | 'challenge_settle', args?: Record<string, unknown>): Promise<unknown>;
};

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// 시간이 일정하지 않은 비교로 비밀값을 흘리지 않게
function same(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function expireAll(deps: Deps, limit = 200, rounds = 10) {
  let purged = 0, files = 0;
  for (let r = 0; r < rounds; r++) {
    const rows = await deps.expiredBatch(limit);
    if (!rows.length) break;
    const paths = rows.flatMap((x) => [x.photo_path, x.audio_path]).filter((p): p is string => !!p);
    // 파일을 먼저 지운다. 실패하면 행을 표시하지 않아서 다음 번에 다시 시도한다
    if (paths.length) { await deps.removeFiles(paths); files += paths.length; }
    purged += await deps.markPurged(rows.map((x) => x.id));
    if (rows.length < limit) break;
  }
  return { purged, files };
}

export async function handle(req: Request, deps: Deps): Promise<Response> {
  if (req.method !== 'POST') return json(405, { reason: 'method' });
  if (!same(req.headers.get('x-cron-secret') || '', deps.secret)) return json(401, { reason: 'auth' });
  let body: any = {};
  try { body = await req.json(); } catch { /* 빈 몸이면 기본값 */ }
  const task = String(body?.task || new URL(req.url).searchParams.get('task') || '');
  try {
    if (task === 'expire') return json(200, { ok: true, task, ...(await expireAll(deps)) });
    if (task === 'match') return json(200, { ok: true, task, result: await deps.rpc('challenge_match', body.week ? { p_week: body.week } : {}) });
    if (task === 'settle') return json(200, { ok: true, task, result: await deps.rpc('challenge_settle', body.day ? { p_day: body.day } : {}) });
    return json(400, { reason: 'task' });
  } catch (e) {
    return json(500, { reason: 'failed', task, message: String((e as Error)?.message || e).slice(0, 200) });
  }
}
