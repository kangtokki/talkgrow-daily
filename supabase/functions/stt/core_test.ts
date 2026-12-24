import { assertEquals } from 'jsr:@std/assert@1';
import { billSecs, Busy, clean, extOf, handle, promptOf, splitSentences, type Deps } from './core.ts';

const ORIGIN = 'https://kangtokki.github.io';
function mk(over: Partial<Deps> = {}) {
  const log: string[] = [];
  const deps: Deps = {
    getUserId: async (t) => (t === 'good' ? 'u1' : null),
    isPro: async () => true,
    reserve: async (_u, _d, s) => { log.push('reserve ' + s); return 'ok'; },
    refund: async (_u, _d, s) => { log.push('refund ' + s); },
    transcribe: async (_a, name, m) => { log.push(`stt ${m.model} ${name}`); return { text: 'I went to the gym. It was fun', segments: [] }; },
    models: () => [{ model: 'mini', segments: false }, { model: 'whisper-1', segments: true }],
    now: () => new Date('2026-12-21T03:00:00Z'),
    ...over,
  };
  return { deps, log };
}
function req(fields: Record<string, string | Blob> = {}, token = 'good') {
  const f = new FormData();
  const audio = 'audio' in fields ? fields.audio : new Blob([new Uint8Array(32000)], { type: 'audio/mp4' });
  if (audio) f.append('audio', audio as Blob, 'a');
  for (const [k, v] of Object.entries(fields)) if (k !== 'audio') f.append(k, v as string);
  return new Request('https://x/functions/v1/stt', { method: 'POST', body: f, headers: { origin: ORIGIN, authorization: 'Bearer ' + token } });
}

Deno.test('받아쓰기: 아이폰 mp4를 받아 글자·구간·단어 수를 돌려준다', async () => {
  const { deps, log } = mk();
  const r = await handle(req({ secs: '61.4', question: 'What do you do on weekends?' }), deps);
  assertEquals(r.status, 200);
  const j = await r.json();
  assertEquals(j.text, 'I went to the gym. It was fun');
  assertEquals(j.segments, ['I went to the gym.', 'It was fun']);
  assertEquals(j.words, 8);
  assertEquals(j.secs, 62);
  assertEquals(log, ['reserve 62', 'stt mini talk.mp4']);
  assertEquals(r.headers.get('access-control-allow-origin'), ORIGIN);
});

Deno.test('로그인·입력 검사', async () => {
  const { deps, log } = mk();
  assertEquals((await handle(req({}, 'bad'), deps)).status, 401);
  assertEquals((await handle(req({ audio: new Blob(['x'], { type: 'text/plain' }) }), deps)).status, 415);
  assertEquals((await handle(req({ audio: new Blob([new Uint8Array(7 * 1024 * 1024)], { type: 'audio/webm' }) }), deps)).status, 413);
  const f = new FormData(); f.append('secs', '5');
  assertEquals((await handle(new Request('https://x', { method: 'POST', body: f, headers: { authorization: 'Bearer good' } }), deps)).status, 400);
  assertEquals(log, []);
});

Deno.test('한도: 사람·서비스 하루·이번 달', async () => {
  for (const [r, st, why] of [['limit', 429, 'limit'], ['month', 429, 'month'], ['busy', 503, 'busy']] as const) {
    const { deps, log } = mk({ reserve: async () => r });
    const res = await handle(req({ secs: '30' }), deps);
    assertEquals(res.status, st); assertEquals((await res.json()).reason, why); assertEquals(log, []);
  }
});

Deno.test('첫 모델이 실패하면 예비 모델, 다 실패하면 돌려준다', async () => {
  let n = 0;
  const a = mk({ transcribe: async (_a, _n, m) => { if (n++ === 0) throw new Error('400'); return { text: 'hello there', segments: [' hello there '] }; } });
  const r = await handle(req({ secs: '10' }), a.deps);
  assertEquals((await r.json()).model, 'whisper-1');
  const b = mk({ transcribe: async () => { throw new Error('x'); } });
  assertEquals((await handle(req({ secs: '10' }), b.deps)).status, 502);
  assertEquals(b.log, ['reserve 10', 'refund 10']);
  const c = mk({ transcribe: async () => { throw new Busy('429'); } });
  assertEquals((await handle(req({ secs: '10' }), c.deps)).status, 503);
  assertEquals(c.log, ['reserve 10', 'refund 10']); // 바쁘면 예비 모델로 넘어가지 않는다
});

Deno.test('조용한 녹음의 지어낸 말은 버린다 · 길이는 파일 크기로도 잰다', () => {
  assertEquals(clean({ text: ' Thank you for watching! ', segments: [] }), { text: '', segments: [] });
  assertEquals(clean({ text: 'you', segments: [] }).text, '');
  assertEquals(clean({ text: '저는 um 회사에 went', segments: [] }).text, '저는 um 회사에 went');
  assertEquals(billSecs(2, 160000), 10); // 2초라고 해도 160KB면 최소 10초
  assertEquals(billSecs(NaN, 100), 1);
  assertEquals(billSecs(9999, 100), 200);
  assertEquals(extOf('audio/webm;codecs=opus'), 'webm');
  assertEquals(extOf('audio/mp4'), 'mp4');
  assertEquals(extOf('image/png'), null);
  assertEquals(splitSentences('Hi. How are you? fine'), ['Hi.', 'How are you?', 'fine']);
  assertEquals(promptOf('Q\nline').includes('Question they are answering: Q line'), true);
});

Deno.test('서버 받아쓰기는 PRO만: 무료는 403 pro_only, 횟수도 안 잡는다', async () => {
  const { deps, log } = mk({ isPro: async () => false });
  const r = await handle(req({ secs: '30' }), deps);
  assertEquals(r.status, 403);
  assertEquals((await r.json()).reason, 'pro_only');
  assertEquals(log, []);
});
