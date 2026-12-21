// 실행: deno test supabase/functions/correct/core_test.ts
import { assertEquals } from 'jsr:@std/assert@1';
import { Busy, handle, seoulDay, validate, type Deps } from './core.ts';

const GOOD = JSON.stringify({
  corrected: 'I think my hobby is reading books.',
  translations: [{ en: 'I think my hobby is reading books.', ko: '내 생각에는 내 취미가 독서야.' }],
  items: [{ me: 'he don\'t like coffee', fix: 'He doesn\'t like coffee.', ko: '3인칭 단수는 doesn\'t를 써요.' }],
  phrases: [
    { en: 'be into', ko: '~에 빠지다', pos: '동사', kind: '구', ex: 'I\'m really into hiking.', why: '취미를 말할 때' },
    { en: 'unwind', ko: '긴장을 풀다', pos: '동사', kind: '단어', ex: 'Reading helps me unwind.', why: '쉬는 방법' },
    { en: 'page-turner', ko: '술술 읽히는 책', pos: '명사', kind: '단어', ex: 'It was a real page-turner.', why: '책 칭찬' },
    { en: 'every now and then', ko: '가끔', pos: '부사', kind: '숙어', ex: 'I read poetry every now and then.', why: '빈도' },
  ],
  praise: '끝까지 이유를 들어 말한 점이 좋아요.',
});

function fake(over: Partial<Deps> = {}, ai: (string | null | Error)[] = [GOOD]) {
  const log: string[] = [];
  let used = 0;
  const deps: Deps = {
    getUserId: async (t) => (t === 'good' ? 'u1' : null),
    reserve: async (_u, day) => { log.push('reserve ' + day); return used++ < 1 ? 'free' : 'limit'; },
    refund: async (_u, _d, k) => { log.push('refund ' + k); used--; },
    callAI: async () => { log.push('ai'); const x = ai.shift() ?? null; if (x instanceof Error) throw x; return x; },
    now: () => new Date('2026-12-16T15:30:00Z'), // 한국 12월 17일 0시 30분
    ...over,
  };
  return { deps, log };
}
const req = (body: unknown, o: Record<string, string> = {}) =>
  new Request('http://x/correct', { method: 'POST', headers: { authorization: 'Bearer good', origin: 'https://kangtokki.github.io', ...o }, body: JSON.stringify(body) });
const B = { text: 'um i think my hobby is reading books he don\'t like coffee', question: 'What do you do for fun?', category: '취향과 여가', mode: 60 };

Deno.test('한국 날짜', () => assertEquals(seoulDay(new Date('2026-12-16T15:30:00Z')), '2026-12-17'));

Deno.test('성공: 하루 1회, 결과 형식', async () => {
  const { deps, log } = fake();
  const r = await handle(req(B), deps);
  assertEquals(r.status, 200);
  assertEquals(r.headers.get('access-control-allow-origin'), 'https://kangtokki.github.io');
  const j = await r.json();
  assertEquals(j.result.items.length, 1);
  assertEquals(j.result.phrases.length, 4);
  assertEquals(log, ['reserve 2026-12-17', 'ai']);
  const r2 = await handle(req(B), deps);
  assertEquals([r2.status, (await r2.json()).reason], [429, 'limit']);
});

Deno.test('로그인 없음 401, 입력 검사 400', async () => {
  const { deps, log } = fake();
  assertEquals((await handle(req(B, { authorization: '' }), deps)).status, 401);
  assertEquals((await handle(req(B, { authorization: 'Bearer bad' }), deps)).status, 401);
  assertEquals((await handle(req({ ...B, text: 'a'.repeat(2501) }), deps)).status, 400);
  assertEquals((await handle(req({ ...B, text: '  ' }), deps)).status, 400);
  assertEquals(log, []); // 횟수도 AI도 안 건드림
});

Deno.test('허용하지 않은 주소 403, OPTIONS', async () => {
  const { deps } = fake();
  assertEquals((await handle(req(B, { origin: 'https://evil.example' }), deps)).status, 403);
  const o = await handle(new Request('http://x', { method: 'OPTIONS', headers: { origin: 'capacitor://localhost' } }), deps);
  assertEquals([o.status, o.headers.get('access-control-allow-origin')], [204, 'capacitor://localhost']);
});

Deno.test('JSON이 깨지면 한 번 더, 그래도 깨지면 502이고 횟수 돌려줌', async () => {
  const a = fake({}, ['{"corrected":', GOOD]);
  assertEquals((await handle(req(B), a.deps)).status, 200);
  assertEquals(a.log, ['reserve 2026-12-17', 'ai', 'ai']);
  const b = fake({}, ['nope', JSON.stringify({ corrected: 'x', items: [], phrases: [], praise: 'p' })]);
  const r = await handle(req(B), b.deps);
  assertEquals([r.status, (await r.json()).reason], [502, 'ai']);
  assertEquals(b.log, ['reserve 2026-12-17', 'ai', 'ai', 'refund free']);
  // 횟수를 돌려받았으니 다시 시도하면 429가 아니라 AI까지 간다
  assertEquals((await handle(req(B), b.deps)).status, 502);
  assertEquals(b.log.slice(4), ['reserve 2026-12-17', 'ai', 'ai', 'refund free']);
});

Deno.test('서비스 상한 503, AI 바쁨 503 + 환불, AI 오류 502 + 환불', async () => {
  const cap = fake({ reserve: async () => 'busy' });
  assertEquals([(await handle(req(B), cap.deps)).status], [503]);
  const busy = fake({}, [new Busy()]);
  assertEquals((await handle(req(B), busy.deps)).status, 503);
  assertEquals(busy.log.at(-1), 'refund free');
  const err = fake({}, [new Error('down')]);
  assertEquals((await handle(req(B), err.deps)).status, 502);
  assertEquals(err.log.at(-1), 'refund free');
});

Deno.test('validate: 필드 검사와 잘라내기', () => {
  const j = JSON.parse(GOOD);
  assertEquals(validate(JSON.stringify({ ...j, items: Array(8).fill(j.items[0]) }))!.items.length, 5);
  assertEquals(validate(JSON.stringify({ ...j, phrases: [{ ...j.phrases[0], pos: '감탄사' }, ...j.phrases] })), null);
  assertEquals(validate(JSON.stringify({ ...j, praise: '' })), null);
  assertEquals(validate(null), null);
  // v196: 문장별 번역 — 모양이 맞는 것만 담고, 없어도 교정은 살린다
  assertEquals(validate(GOOD)!.translations, [{ en: 'I think my hobby is reading books.', ko: '내 생각에는 내 취미가 독서야.' }]);
  assertEquals(validate(JSON.stringify({ ...j, translations: [{ en: 'a', ko: '' }, { en: 'b', ko: '나' }, null] }))!.translations, [{ en: 'b', ko: '나' }]);
  assertEquals(validate(JSON.stringify({ ...j, translations: undefined }))!.translations, []);
});
