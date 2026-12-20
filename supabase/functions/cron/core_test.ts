// 실행: deno test supabase/functions/cron/core_test.ts
import { assertEquals } from 'jsr:@std/assert@1';
import { expireAll, handle, type Deps, type Expired } from './core.ts';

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

Deno.test('expire: 기본(SR_PURGE 없음)은 아무것도 지우지 않는다 — 내 히스토리 보관', async () => {
  const { deps, log } = fake(R(3));
  const res = await handle(req({ task: 'expire' }), deps);
  assertEquals(res.status, 200);
  assertEquals((await res.json()).kept, true);
  assertEquals(log, []);
});
