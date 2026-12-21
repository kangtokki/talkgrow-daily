// api.js 단위 테스트 (서버 없이 가짜 Supabase 클라이언트로). 실행: node --test tests/api.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.window = { TG_CONFIG: { supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'anon' } };
globalThis.location = { search: '' };
new Function(readFileSync(new URL('../api.js', import.meta.url), 'utf8'))();
const API = window.TGAPI;
const UID = 'u-1';

// 체인 호출을 기록하고, 끝(await)에서 handler(호출 목록)가 돌려준 {data,error}를 준다
function fakeSb(handler) {
  const log = [];
  const chain = (root) => {
    const calls = [root];
    const p = new Proxy(function () {}, {
      get(_t, k) {
        if (k === 'then') { const r = Promise.resolve(handler(calls, log)); return r.then.bind(r); }
        return (...a) => { calls.push([k, ...a]); return p; };
      },
    });
    log.push(calls);
    return p;
  };
  const files = [];
  return {
    log, files,
    auth: { getSession: async () => ({ data: { session: { user: { id: UID }, access_token: 't' } } }) },
    from: (t) => chain(['from', t]),
    rpc: (n, a) => chain(['rpc', n, a]),
    storage: {
      from: (b) => ({
        upload: async (path) => { files.push(['up', b, path]); return { data: { path }, error: null }; },
        remove: async (paths) => { files.push(['rm', b, ...paths]); return { data: [], error: null }; },
        createSignedUrls: async (paths) => ({ data: paths.map((p) => ({ path: p, signedUrl: 'https://signed/' + p })), error: null }),
      }),
    },
  };
}
const has = (calls, k) => calls.find((c) => c[0] === k);

test('reasonOf: 서버가 던진 이유를 그대로', () => {
  const r = API._test.reasonOf;
  assert.equal(r({ message: 'sr_limit' }), 'sr_limit');
  assert.equal(r({ message: 'closed' }), 'closed');
  assert.equal(r({ message: 'TypeError: Failed to fetch' }), 'offline');
  assert.equal(r({ message: 'weird' }), 'failed');
});

test('talkRow: 앱 세션 → daily_talks 행', () => {
  const s = { id: 's1734', qid: 12, q: 'What did you eat?', c: '음식', mode: 120, words: 33,
    takes: [{ text: 'old', secs: 50 }, { text: 'I ate ramen', secs: 118.44, ai: { text: 'I ate ramen', corrected: 'I had ramen.', items: [], phrases: [], praise: 'Good' } }] };
  const row = API._test.talkRow(s, UID);
  assert.deepEqual([row.client_id, row.mode, row.secs, row.words, row.transcript], ['s1734', 120, 118.4, 33, 'I ate ramen']);
  assert.equal(row.corrected.corrected, 'I had ramen.');
  assert.equal(API._test.talkRow({ id: 'a', mode: 180, takes: [{ text: 'x', ai: { text: 'other' } }] }, UID).corrected, null, '받아쓰기가 바뀌면 AI 결과는 안 보낸다');
});

test('talks.save: 녹음 올리고 upsert', async () => {
  const sb = fakeSb((calls) => (has(calls, 'single') ? { data: { id: 'row1', certified: true, day: '2026-12-20' }, error: null } : { data: null, error: null }));
  API._test.inject(sb);
  const blob = { type: 'audio/webm' };
  const r = await API.talks.save({ id: 's9', mode: 60, words: 20, takes: [{ text: 'hello', secs: 60, blob, mime: 'audio/webm' }] }, { share: true });
  assert.deepEqual(r, { id: 'row1', certified: true, day: '2026-12-20' });
  assert.deepEqual(sb.files, [['up', 'talk-audio', 'u-1/s9.webm']]);
  const up = sb.log[0].find((c) => c[0] === 'upsert');
  assert.equal(up[1].shared, true);
  assert.equal(up[1].audio_path, 'u-1/s9.webm');
  assert.deepEqual(up[2], { onConflict: 'user_id,client_id' });
  await assert.rejects(API.talks.save({ id: 'x', kind: 'seereal', takes: [] }), (e) => e.reason === 'failed');
});

test('seereal.save: 이미 있으면 다시 안 올리고, 한도 초과면 파일 치우고 sr_limit', async () => {
  let existing = true;
  const sb = fakeSb((calls) => {
    if (has(calls, 'upsert')) return { data: null, error: { message: 'sr_limit' } };
    if (has(calls, 'limit')) return { data: existing ? [{ id: 'old', expires_at: '2026-12-21T00:00:00Z' }] : [], error: null };
    return { data: null, error: null };
  });
  API._test.inject(sb);
  const s = { id: 'sr7', kind: 'seereal', srVoice: 'mine', srSrc: 'live', photo: { type: 'image/webp' }, takes: [{ text: 'hi there', blob: { type: 'audio/mp4' } }] };
  const r1 = await API.seereal.save(s);
  assert.equal(r1.existed, true);
  assert.equal(sb.files.length, 0);
  existing = false;
  await assert.rejects(API.seereal.save(s), (e) => e.reason === 'sr_limit');
  assert.deepEqual(sb.files, [['up', 'seereal', 'u-1/sr7.webp'], ['up', 'seereal', 'u-1/sr7-voice.m4a'], ['rm', 'seereal', 'u-1/sr7.webp', 'u-1/sr7-voice.m4a']]);
  const row = API._test.srRow(s, UID, { visibility: 'nope' });
  assert.deepEqual([row.voice, row.src, row.visibility], ['mine', 'live', 'public']);
});

test('재시도: 잠깐 끊긴 것만 다시, 한도는 바로 · 네트워크 오류면 올린 파일을 지우지 않는다', async () => {
  const { transient, retry } = API._test;
  assert.equal(transient({ reason: 'offline' }), true);
  assert.equal(transient({ reason: 'failed', status: 503 }), true);
  assert.equal(transient({ reason: 'sr_limit', status: 400 }), false);
  let n = 0;
  assert.equal(await retry(async () => { if (++n < 3) throw Object.assign(new Error('x'), { reason: 'offline' }); return 'ok'; }), 'ok');
  assert.equal(n, 3);
  n = 0;
  await assert.rejects(retry(async () => { n++; throw Object.assign(new Error('sr_limit'), { reason: 'sr_limit' }); }), (e) => e.reason === 'sr_limit');
  assert.equal(n, 1);
  // upsert 응답이 계속 끊기면: 파일은 그대로 두고(행이 생겼을 수 있다) offline으로 던진다
  const sb = fakeSb((calls) => {
    if (has(calls, 'upsert')) return { data: null, error: { message: 'Failed to fetch' } };
    if (has(calls, 'limit')) return { data: [], error: null };
    return { data: null, error: null };
  });
  API._test.inject(sb);
  const s = { id: 'sr9', kind: 'seereal', photo: { type: 'image/webp' }, takes: [{ text: 'hi' }] };
  await assert.rejects(API.seereal.save(s), (e) => e.reason === 'offline');
  assert.equal(sb.files.some((f) => f[0] === 'rm'), false);
});

test('seereal.feed: 24시간 안만 · 서명 URL · 닉네임', async () => {
  const now = Date.now();
  const sb = fakeSb((calls) => {
    if (calls[0][1] === 'profiles') return { data: [{ user_id: 'u-2', nickname: 'Jun' }], error: null };
    return { data: [{ id: 'a', client_id: 'c', user_id: 'u-2', photo_path: 'u-2/c.webp', audio_path: null, transcript: 't', corrected: null, phrases: null,
      voice: 'ai', category: null, created_at: new Date(now - 3600e3).toISOString(), expires_at: new Date(now + 23 * 3600e3).toISOString(), purged_at: null }], error: null };
  });
  API._test.inject(sb);
  const [x] = await API.seereal.feed();
  assert.deepEqual([x.nickname, x.photoUrl, x.mine, x.expired], ['Jun', 'https://signed/u-2/c.webp', false, false]);
  const q = sb.log[0];
  assert.ok(q.find((c) => c[0] === 'is' && c[1] === 'purged_at'));
  assert.ok(q.find((c) => c[0] === 'gt' && c[1] === 'expires_at'));
});

test('challenge: RPC 이름과 인자', async () => {
  const sb = fakeSb((calls) => (calls[0][1] === 'challenge_reserve' ? { data: null, error: { message: 'closed' } } : { data: { ok: 1 }, error: null }));
  API._test.inject(sb);
  await assert.rejects(API.challenge.reserve(true), (e) => e.reason === 'closed');
  await API.challenge.rest(false);
  await API.challenge.poke('u-3');
  await API.carrots.balance();
  assert.deepEqual(sb.log.map((c) => [c[0][1], c[0][2]]), [
    ['challenge_reserve', { p_on: true, p_mode: 'random' }], ['challenge_rest', { p_on: false }], ['poke', { p_to: 'u-3' }], ['my_carrots', {}]]);
});

test('guild: RPC 이름·인자와 이유', async () => {
  const sb = fakeSb((calls) => (calls[0][1] === 'guild_join' ? { data: null, error: { message: 'guild_full' } } : { data: { ok: 1 }, error: null }));
  API._test.inject(sb);
  await API.guild.create({ name: 'AL반', cap: 5 });
  await assert.rejects(API.guild.join('abc123'), (e) => e.reason === 'guild_full');
  await API.guild.board('g1');
  assert.deepEqual(sb.log.map((c) => c[0][1]), ['guild_create', 'guild_join', 'guild_board']);
  assert.equal(sb.log[0][0][2].p_cap, 5);
});
