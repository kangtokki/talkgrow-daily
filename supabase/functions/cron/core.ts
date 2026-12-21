// 서버 정기 작업 (5인 베타). Supabase 대시보드 Cron(또는 pg_cron + pg_net)이 부른다.
//  - task=expire : 24시간 지난 시리얼로그의 공개 사본(seereal 버킷 파일)을 지운다(2026-12-21부터 기본 켬).
//                  서버 seereal_expired_batch가 "내 백업(session_backups)이 있거나 만료 7일 지난 것"만 넘겨서
//                  내 히스토리는 backup 버킷·기기에 남는다. 비밀값 SR_PURGE=0이면 예전처럼 아무것도 안 지운다
//  - task=orphans: 행 없이 남은 파일(올리다 끊긴 것)을 지운다 — tg_orphan_objects (하루, 백업은 이틀 지난 것만)
//  - task=usage  : 사용량·신고 경고 — AI·읽어주기·받아쓰기가 상한의 80%를 넘거나 12시간 넘게 처리 안 한 신고가 있으면
//                  ALERT_WEBHOOK_URL(Slack·Discord 웹후크)로 한 줄 보낸다. 같은 경고는 하루 한 번(ops_alert_once)
//  - task=cleanup: expire + orphans + usage (pg_cron이 30분마다 부른다, 20261225000000_hardening.sql)
//  - task=match  : 주간 랜덤 매칭 — 일요일 22:00 KST (pg_cron이 있으면 SQL에서 직접 돈다, 여기선 수동/대체용)
//  - task=settle : 어제 정산(인증·자동 쉬기·실패) — 매일 00:05 KST (마찬가지)
// 요청 머리 `x-cron-secret`이 비밀값 CRON_SECRET과 같아야 한다. 브라우저에서 부르는 함수가 아니다.
export type Expired = { id: string; photo_path: string | null; audio_path: string | null };
export type Orphan = { bucket_id: string; name: string };
export type Deps = {
  secret: string;
  purge?: boolean; // 기본 true, SR_PURGE=0 이면 false
  expiredBatch(limit: number): Promise<Expired[]>;
  removeFiles(paths: string[]): Promise<void>;
  markPurged(ids: string[]): Promise<number>;
  rpc(name: 'challenge_match' | 'challenge_settle', args?: Record<string, unknown>): Promise<unknown>;
  orphans?(limit: number): Promise<Orphan[]>;
  removeObjects?(bucket: string, names: string[]): Promise<void>;
  usage?(): Promise<Usage>;
  alertOnce?(day: string, key: string): Promise<boolean>;
  notify?(text: string): Promise<void>;
  caps?: { aiDay: number; ttsMonth: number; sttMonth: number; sttDay: number };
};
export type Usage = {
  day: string;
  ai: { today: number }; tts: { todayChars: number; monthChars: number };
  stt: { todaySecs: number; monthSecs: number };
  reportsOpen: number; reportsOldestHours: number | null;
};
const BUCKETS = ['talk-audio', 'seereal', 'backup'];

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

// 주인 없는 파일 지우기. 남의 버킷·이상한 경로(<uuid>/… 아님)는 건드리지 않는다
export async function orphansAll(deps: Deps, limit = 500, rounds = 5) {
  if (!deps.orphans || !deps.removeObjects) return { removed: 0 };
  let removed = 0;
  for (let r = 0; r < rounds; r++) {
    const rows = (await deps.orphans(limit)).filter((o) => BUCKETS.includes(o.bucket_id) && /^[0-9a-f-]{36}\/[^]+$/i.test(o.name) && !o.name.includes('..'));
    if (!rows.length) break;
    const by = new Map<string, string[]>();
    rows.forEach((o) => by.set(o.bucket_id, [...(by.get(o.bucket_id) || []), o.name]));
    for (const [b, names] of by) { await deps.removeObjects(b, names); removed += names.length; }
    if (rows.length < limit) break;
  }
  return { removed };
}

// 넘은 기준만 골라 메시지로. 80%와 95%는 따로 한 번씩 알린다
export function usageAlerts(u: Usage, caps: NonNullable<Deps['caps']>): { key: string; text: string }[] {
  const out: { key: string; text: string }[] = [];
  const pct = (a: number, b: number) => (b > 0 ? Math.floor((a / b) * 100) : 0);
  const check = (name: string, label: string, used: number, cap: number, unit: string) => {
    const p = pct(used, cap);
    const level = p >= 95 ? 95 : p >= 80 ? 80 : 0;
    if (level) out.push({ key: `${name}${level}`, text: `[TalkyGrow] ${label} ${p}% (${used.toLocaleString()}/${cap.toLocaleString()}${unit})` });
  };
  check('ai', 'AI 교정 오늘', u.ai.today, caps.aiDay, '회');
  check('tts', '읽어주기 이번 달', u.tts.monthChars, caps.ttsMonth, '자');
  check('stt', '받아쓰기 이번 달', u.stt.monthSecs, caps.sttMonth, '초');
  check('sttday', '받아쓰기 오늘', u.stt.todaySecs, caps.sttDay, '초');
  if (u.reportsOpen > 0 && (u.reportsOldestHours ?? 0) >= 12) out.push({ key: 'reports12', text: `[TalkyGrow] 처리 안 한 신고 ${u.reportsOpen}건 · 가장 오래된 것 ${u.reportsOldestHours}시간 (24시간 안에 처리)` });
  return out;
}
export async function usageTask(deps: Deps) {
  if (!deps.usage || !deps.caps) return { checked: false, sent: 0 };
  const u = await deps.usage();
  const alerts = usageAlerts(u, deps.caps);
  let sent = 0;
  for (const a of alerts) {
    if (deps.alertOnce && !(await deps.alertOnce(u.day, a.key))) continue;
    if (deps.notify) { await deps.notify(a.text).catch(() => {}); sent++; }
  }
  return { checked: true, alerts: alerts.map((a) => a.key), sent };
}

const expireTask = async (deps: Deps) => (deps.purge === false ? { kept: true, purged: 0, files: 0 } : await expireAll(deps));

export async function handle(req: Request, deps: Deps): Promise<Response> {
  if (req.method !== 'POST') return json(405, { reason: 'method' });
  if (!same(req.headers.get('x-cron-secret') || '', deps.secret)) return json(401, { reason: 'auth' });
  let body: any = {};
  try { body = await req.json(); } catch { /* 빈 몸이면 기본값 */ }
  const task = String(body?.task || new URL(req.url).searchParams.get('task') || '');
  try {
    if (task === 'expire') return json(200, { ok: true, task, ...(await expireTask(deps)) });
    if (task === 'orphans') return json(200, { ok: true, task, ...(await orphansAll(deps)) });
    if (task === 'usage') return json(200, { ok: true, task, ...(await usageTask(deps)) });
    if (task === 'cleanup') return json(200, { ok: true, task, expire: await expireTask(deps), orphans: await orphansAll(deps), usage: await usageTask(deps).catch((e) => ({ error: String(e?.message || e).slice(0, 100) })) });
    if (task === 'match') return json(200, { ok: true, task, result: await deps.rpc('challenge_match', body.week ? { p_week: body.week } : {}) });
    if (task === 'settle') return json(200, { ok: true, task, result: await deps.rpc('challenge_settle', body.day ? { p_day: body.day } : {}) });
    return json(400, { reason: 'task' });
  } catch (e) {
    return json(500, { reason: 'failed', task, message: String((e as Error)?.message || e).slice(0, 200) });
  }
}
