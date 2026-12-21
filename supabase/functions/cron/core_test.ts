// 실행: deno test supabase/functions/cron/core_test.ts
import { assertEquals } from 'jsr:@std/assert@1';
import { expireAll, handle, orphansAll, type Deps, type Expired } from './core.ts';

function fake(rows: Expired[], over: Partial<Deps> = {}) {
  const log: string[] = [];
  let left = [...rows];
  const deps: Deps = {
    secret: 's3cret',
    expiredBatch: async (limit) => left.slice(0, limit),
    removeFiles: async (p) => { log.push('rm ' + p.join(',')); },
    markPurged: async (ids) => { left = left.filter((x) => !ids.includes(x.id)); log.push('mark ' + ids.length); return ids.length; },
    rpc: async (name, args) => { log.push(name + ' ' + JSON.stringify(args)); return { ok: 1 }; },
    ...over,
  };
  return { deps, log };
}
const req = (body: unknown, secret = 's3cret') => new Request('http://x/cron', { method: 'POST', headers: { 'x-cron-secret': secret }, body: JSON.stringify(body) });
const R = (n: number): Expired[] => Array.from({ length: n }, (_, i) => ({ id: 'id' + i, photo_path: `u/${i}.webp`, audio_path: i % 2 ? `u/${i}.webm` : null }));

Deno.test('비밀값이 틀리면 401, GET은 405', async () => {
  const { deps, log } = fake(R(2));
  assertEquals((await handle(req({ task: 'expire' }, 'nope'), deps)).status, 401);
  assertEquals((await handle(req({ task: 'expire' }, ''), deps)).status, 401);
  assertEquals((await handle(new Request('http://x/cron'), deps)).status, 405);
  assertEquals(log, []);
});

Deno.test('expire: 파일을 지운 뒤 행을 표시, 여러 번 나눠서', async () => {
  const { deps, log } = fake(R(5));
  const r = await expireAll(deps, 2);
  assertEquals(r, { purged: 5, files: 7 });
  assertEquals(log.filter((x) => x.startsWith('mark')), ['mark 2', 'mark 2', 'mark 1']);
});

Deno.test('expire: 파일 삭제가 실패하면 표시하지 않는다 (다음에 다시)', async () => {
  const { deps, log } = fake(R(2), { purge: true, removeFiles: async () => { throw new Error('storage down'); } });
  const res = await handle(req({ task: 'expire' }), deps);
  assertEquals(res.status, 500);
  assertEquals(log.some((x) => x.startsWith('mark')), false);
});

Deno.test('match · settle은 RPC로', async () => {
  const { deps, log } = fake([]);
  assertEquals((await handle(req({ task: 'match', week: '2026-12-21' }), deps)).status, 200);
  assertEquals((await handle(req({ task: 'settle' }), deps)).status, 200);
  assertEquals((await handle(req({ task: 'nope' }), deps)).status, 400);
  assertEquals(log, ['challenge_match {"p_week":"2026-12-21"}', 'challenge_settle {}']);
});

Deno.test('expire: 기본은 공개 사본을 지운다, SR_PURGE=0이면 그대로 둔다', async () => {
  const a = fake(R(3));
  const r1 = await (await handle(req({ task: 'expire' }), a.deps)).json();
  assertEquals(r1.purged, 3);
  const b = fake(R(3), { purge: false });
  const r2 = await (await handle(req({ task: 'expire' }), b.deps)).json();
  assertEquals([r2.kept, b.log], [true, []]);
});

Deno.test('orphans: 우리 버킷의 <uuid>/… 파일만 버킷별로 지운다', async () => {
  const removed: string[] = [];
  let left = [
    { bucket_id: 'talk-audio', name: '11111111-1111-1111-1111-111111111111/a.webm' },
    { bucket_id: 'backup', name: '11111111-1111-1111-1111-111111111111/s/t0.webm' },
    { bucket_id: 'tts-cache', name: 'google/f/aa/x.mp3' },
    { bucket_id: 'seereal', name: '../etc' },
  ];
  const { deps } = fake([], {
    orphans: async () => { const x = left; left = []; return x; },
    removeObjects: async (b, n) => { removed.push(b + ':' + n.join(',')); },
  });
  assertEquals(await orphansAll(deps), { removed: 2 });
  assertEquals(removed, ['talk-audio:11111111-1111-1111-1111-111111111111/a.webm', 'backup:11111111-1111-1111-1111-111111111111/s/t0.webm']);
});

Deno.test('cleanup = expire + orphans', async () => {
  const { deps } = fake(R(2), { orphans: async () => [], removeObjects: async () => {} });
  const r = await (await handle(req({ task: 'cleanup' }), deps)).json();
  assertEquals([r.ok, r.expire.purged, r.orphans.removed], [true, 2, 0]);
});

Deno.test('usage: 80%·95%·오래된 신고를 하루 한 번만 알린다', async () => {
  const { usageTask, usageAlerts } = await import('./core.ts');
  const caps = { aiDay: 100, ttsMonth: 1000, sttMonth: 1000, sttDay: 100 };
  const u = { day: '2026-12-21', ai: { today: 50 }, tts: { todayChars: 0, monthChars: 960 }, stt: { todaySecs: 85, monthSecs: 100 }, reportsOpen: 2, reportsOldestHours: 13 };
  assertEquals(usageAlerts(u, caps).map((a) => a.key), ['tts95', 'sttday80', 'reports12']);
  const seen = new Set<string>(), sent: string[] = [];
  const deps: any = { secret: 's', caps, usage: async () => u, alertOnce: async (d: string, k: string) => !seen.has(d + k) && !!seen.add(d + k), notify: async (t: string) => { sent.push(t); } };
  assertEquals((await usageTask(deps)).sent, 3);
  assertEquals((await usageTask(deps)).sent, 0);
  assertEquals(sent[0], '[TalkyGrow] 읽어주기 이번 달 96% (960/1,000자)');
});
