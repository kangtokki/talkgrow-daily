// 실행: deno test supabase/functions/account/core_test.ts
import { assertEquals } from 'jsr:@std/assert@1';
import { handle, type Deps } from './core.ts';
function fake(over: Partial<Deps> = {}) {
  const log: string[] = [];
  const deps: Deps = {
    getUserId: async (t) => (t === 'good' ? 'u1' : null),
    listObjects: async () => [
      { bucket_id: 'backup', name: 'u1/s1/t0.webm' }, { bucket_id: 'backup', name: 'u1/s1/photo.webp' },
      { bucket_id: 'seereal', name: 'u1/sr.webp' }, { bucket_id: 'seereal', name: 'u2/x.webp' }],
    removeObjects: async (b, n) => { log.push(`rm ${b} ${n.join(',')}`); },
    beforeDelete: async (u) => { log.push('handover ' + u); },
    deleteUser: async (u) => { log.push('del ' + u); },
    ...over,
  };
  return { deps, log };
}
const req = (body: unknown, auth = 'Bearer good') => new Request('http://x/account', { method: 'POST', headers: { authorization: auth, origin: 'https://kangtokki.github.io' }, body: JSON.stringify(body) });
Deno.test('확인 문구 없으면 400, 토큰 없으면 401', async () => {
  const { deps, log } = fake();
  assertEquals((await handle(req({ action: 'delete' }), deps)).status, 400);
  assertEquals((await handle(req({ action: 'delete', confirm: 'DELETE' }, ''), deps)).status, 401);
  assertEquals(log, []);
});
Deno.test('내 파일만 지우고 계정 삭제', async () => {
  const { deps, log } = fake();
  const r = await handle(req({ action: 'delete', confirm: 'DELETE' }), deps);
  assertEquals([r.status, (await r.json()).files], [200, 3]);
  assertEquals(log, ['rm backup u1/s1/t0.webm,u1/s1/photo.webp', 'rm seereal u1/sr.webp', 'handover u1', 'del u1']);
});
Deno.test('파일 삭제가 실패하면 계정은 그대로 (500)', async () => {
  const { deps, log } = fake({ removeObjects: async () => { throw new Error('down'); } });
  assertEquals((await handle(req({ action: 'delete', confirm: 'DELETE' }), deps)).status, 500);
  assertEquals(log.includes('del u1'), false);
});
