import { assertEquals } from 'jsr:@std/assert@1';
import { Busy, cachePath, handle, MAX_CHARS, type Deps } from './core.ts';

function fake(over: Partial<Deps> = {}) {
  const store = new Map<string, Uint8Array>(), log: string[] = [];
  let used = 0;
  const deps: Deps = {
    getUserId: async (t) => (t === 'good' ? 'u1' : null),
    cacheGet: async (p) => store.get(p) || null,
    cachePut: async (p, b) => { store.set(p, b); },
    reserve: async (_u, _d, c) => { log.push('reserve ' + c); if (used + c > 1000) return 'limit'; used += c; return 'ok'; },
    refund: async (_u, _d, c) => { log.push('refund ' + c); used -= c; },
    synth: async (text, v) => { log.push(`synth ${v.model} ${v.voice}`); return new Uint8Array(200).fill(text.length % 250); },
    voices: (g) => [{ model: 'gpt-4o-mini-tts', voice: g === 'm' ? 'alloy' : 'nova', instructions: 'x' }, { model: 'tts-1', voice: g === 'm' ? 'alloy' : 'nova' }],
    ...over,
  };
  return { deps, store, log, used: () => used };
}
const req = (body: unknown, token = 'good', origin = 'https://kangtokki.github.io') =>
  new Request('http://x/tts-proxy', { method: 'POST', headers: { authorization: 'Bearer ' + token, origin, 'content-type': 'application/json' }, body: JSON.stringify(body) });

Deno.test('같은 문장은 두 번째부터 캐시에서 (과금 1번)', async () => {
  const f = fake();
  const a = await handle(req({ text: 'Hello  there.', voice: 'f' }), f.deps);
  assertEquals(a.status, 200);
  assertEquals(a.headers.get('x-tts-cache'), 'miss');
  assertEquals(a.headers.get('content-type'), 'audio/mpeg');
  const b = await handle(req({ text: ' Hello there. ', voice: 'f' }), f.deps); // 띄어쓰기만 다르면 같은 문장
  assertEquals(b.headers.get('x-tts-cache'), 'hit');
  assertEquals(f.log.filter((x) => x.startsWith('synth')).length, 1);
  assertEquals(f.used(), 'Hello there.'.length);
  // 목소리가 다르면 다른 파일
  const c = await handle(req({ text: 'Hello there.', voice: 'm' }), f.deps);
  assertEquals(c.headers.get('x-tts-cache'), 'miss');
  assertEquals(f.store.size, 2);
});

Deno.test('로그인·입력·주소 검사', async () => {
  const f = fake();
  assertEquals((await handle(req({ text: 'Hi' }, 'bad'), f.deps)).status, 401);
  assertEquals((await handle(req({ text: '안녕하세요' }), f.deps)).status, 400);
  assertEquals((await handle(req({ text: 'a'.repeat(MAX_CHARS + 1) }), f.deps)).status, 413);
  assertEquals((await handle(req({ text: 'Hi' }, 'good', 'https://evil.example'), f.deps)).status, 403);
  const o = await handle(new Request('http://x', { method: 'OPTIONS', headers: { origin: 'http://localhost:8000' } }), f.deps);
  assertEquals(o.status, 204);
  assertEquals(f.log.length, 0);
});

Deno.test('하루 글자 상한이면 429, 과금 없음', async () => {
  const f = fake();
  assertEquals((await handle(req({ text: 'a'.repeat(590) }), f.deps)).status, 200);
  const r = await handle(req({ text: 'b'.repeat(590) }), f.deps);
  assertEquals(r.status, 429);
  assertEquals((await r.json()).reason, 'limit');
  assertEquals(f.log.filter((x) => x.startsWith('synth')).length, 1);
  // 상한이어도 캐시에 있는 문장은 계속 들린다
  assertEquals((await handle(req({ text: 'a'.repeat(590) }), f.deps)).headers.get('x-tts-cache'), 'hit');
});

Deno.test('기본 모델이 실패하면 예비 모델(tts-1), 둘 다 실패면 글자 돌려줌', async () => {
  const f = fake({ synth: async (_t, v) => { if (v.model !== 'tts-1') throw new Error('400'); return new Uint8Array(300); } });
  const a = await handle(req({ text: 'Good morning.' }), f.deps);
  assertEquals(a.headers.get('x-tts-model'), 'tts-1');
  // 다음에는 예비 모델 캐시를 찾는다
  const b = await handle(req({ text: 'Good morning.' }), f.deps);
  assertEquals(b.headers.get('x-tts-cache'), 'hit');

  const g = fake({ synth: async () => { throw new Error('x'); } });
  const r = await handle(req({ text: 'Fail me.' }), g.deps);
  assertEquals(r.status, 502);
  assertEquals(g.used(), 0);
});

Deno.test('OpenAI가 바쁘면 503, 예비 모델로 넘어가지 않고 환불', async () => {
  let n = 0;
  const f = fake({ synth: async () => { n++; throw new Busy('429'); } });
  const r = await handle(req({ text: 'Busy now.' }), f.deps);
  assertEquals(r.status, 503);
  assertEquals(n, 1);
  assertEquals(f.used(), 0);
});

Deno.test('캐시 이름은 모델·목소리·문장마다 다르고 띄어쓰기는 무시', async () => {
  const v = { model: 'gpt-4o-mini-tts', voice: 'nova' };
  assertEquals(await cachePath('Hi  you', v), await cachePath(' Hi you', v));
  const p = await cachePath('Hi you', v);
  assertEquals(p.startsWith('gpt-4o-mini-tts/nova/'), true);
  assertEquals(p === (await cachePath('Hi you', { ...v, voice: 'alloy' })), false);
});

Deno.test('이번 달 서비스 무료 한도가 차면 429 month, 캐시는 계속', async () => {
  let month = false;
  const f = fake({ reserve: async () => (month ? 'month' : 'ok') });
  assertEquals((await handle(req({ text: 'Cached one.' }), f.deps)).status, 200);
  month = true;
  const r = await handle(req({ text: 'New one.' }), f.deps);
  assertEquals(r.status, 429);
  assertEquals((await r.json()).reason, 'month');
  assertEquals((await handle(req({ text: 'Cached one.' }), f.deps)).headers.get('x-tts-cache'), 'hit');
});
