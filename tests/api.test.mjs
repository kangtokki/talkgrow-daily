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
  const up = sb.log.map((l) => l.find((c) => c[0] === 'upsert')).find(Boolean);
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

test('talks.save: 같은 녹음이 이미 올라가 있으면 다시 안 올린다 · 너무 크면 too_big', async () => {
  const sb = fakeSb((calls) => {
    if (has(calls, 'single')) return { data: { id: 'row1', certified: true, day: '2026-12-21' }, error: null };
    if (has(calls, 'limit')) return { data: [{ audio_path: 'u-1/s9.webm', secs: 60 }], error: null };
    return { data: null, error: null };
  });
  API._test.inject(sb);
  const s = { id: 's9', mode: 60, takes: [{ text: 'hello', secs: 60, blob: { type: 'audio/webm', size: 1000 }, mime: 'audio/webm' }] };
  await API.talks.save(s);
  assert.deepEqual(sb.files, [], '응답만 끊겼던 재시도는 파일을 다시 안 올린다');
  await API.talks.save(s, { force: true });
  assert.deepEqual(sb.files, [['up', 'talk-audio', 'u-1/s9.webm']], '2차 도전처럼 바뀌면 force로 다시');
  await assert.rejects(API.talks.save({ id: 'b', mode: 60, takes: [{ text: 'x', blob: { size: 7e6, type: 'audio/webm' } }] }), (e) => e.reason === 'too_big');
});

test('stt.transcribe: 녹음 파일을 보내고 글자·구간을 받는다 · 한도면 잠깐 쉰다', async () => {
  API._test.inject(fakeSb(() => ({ data: null, error: null })));
  API._test.sttReset();
  const sent = [];
  let status = 200;
  globalThis.fetch = async (url, init) => {
    sent.push({ url, auth: init.headers.Authorization, secs: init.body.get('secs'), q: init.body.get('question'), type: init.body.get('audio').type });
    return { ok: status === 200, status, json: async () => (status === 200 ? { text: 'I went home.', segments: ['I went home.'], words: 3, secs: 62, model: 'mini' } : { reason: 'limit' }) };
  };
  const blob = new Blob([new Uint8Array(1000)], { type: 'audio/mp4' });
  const r = await API.stt.transcribe(blob, { secs: 61.6, question: 'What did you do?' });
  assert.deepEqual([r.text, r.segments, r.words], ['I went home.', ['I went home.'], 3]);
  assert.deepEqual(sent[0], { url: 'https://x.supabase.co/functions/v1/stt', auth: 'Bearer t', secs: '62', q: 'What did you do?', type: 'audio/mp4' });
  status = 429;
  await assert.rejects(API.stt.transcribe(blob, { secs: 10 }), (e) => e.reason === 'limit');
  await assert.rejects(API.stt.transcribe(blob, { secs: 10 }), (e) => e.reason === 'limit');
  assert.equal(sent.length, 2, '한도 뒤에는 한 시간 동안 서버를 부르지 않는다');
  await assert.rejects(API.stt.transcribe(new Blob([]), {}), (e) => e.reason === 'bad_input');
  API._test.sttReset();
});

test('신고·차단·반응·친구 페이지: RPC 이름과 인자', async () => {
  const sb = fakeSb((calls) => (calls[0][1] === 'report' ? { data: null, error: { message: 'report_limit' } } : { data: { ok: 1 }, error: null }));
  API._test.inject(sb);
  await assert.rejects(API.safety.report('seereal', 'id1', 'weird', 'x'), (e) => e.reason === 'report_limit');
  await API.safety.block('u-9');
  await API.social.react('talk', 't1', 'fire', false);
  await API.social.member('u-9');
  assert.deepEqual(await API.social.reactions('talk', []), {});
  assert.deepEqual(sb.log.map((c) => [c[0][1], c[0][2]]), [
    ['report', { p_kind: 'seereal', p_target: 'id1', p_reason: 'other', p_note: 'x' }],
    ['block_user', { p_user: 'u-9', p_on: true }],
    ['react', { p_kind: 'talk', p_target: 't1', p_emoji: 'fire', p_on: false }],
    ['member_summary', { p_user: 'u-9' }]]);
});

test('club.save: 녹음 먼저, 글 다음, 옛 녹음은 지운다', async () => {
  const sb = fakeSb((c) => (c[0][1] === 'club_entry_save' ? { data: 1767000000000, error: null } : { data: null, error: null }));
  API._test.inject(sb);
  const e = { pages: '1–10', exprs: [{ en: 'on edge', ko: '불안한' }], sentence: 'a', sentence_ko: 'b', audio_secs: 12, user_id: 'me', blob: true };
  const r = await API.club.save('c1', 3, e, { blob: new Blob(['x'], { type: 'audio/webm;codecs=opus' }), old: 'u-1/c1/3-1.webm' });
  assert.match(r.audio_path, /^u-1\/c1\/3-\d+\.webm$/);
  assert.equal(r.created_at, 1767000000000);
  assert.deepEqual(sb.files.map((f) => f[0]), ['up', 'rm']);
  const sb3 = fakeSb(() => ({ data: 1767000000000, error: null }));
  API._test.inject(sb3);
  const r3 = await API.club.save('c1', 3, e, { blob: new Blob(['x'], { type: 'audio/mp4' }), share: true });
  assert.match(r3.audio_path, /^u-1\/c1\/r-3-\d+\.m4a$/, '같이 듣는 녹음만 r- 이름');
  const row = sb.log[0][0][2].p_entry;
  assert.equal(row.audio_path, r.audio_path);
  assert.ok(!('blob' in row) && !('user_id' in row));
  const sb2 = fakeSb(() => ({ data: null, error: { message: 'closed' } }));
  API._test.inject(sb2);
  await assert.rejects(API.club.save('c1', 3, e, { old: 'u-1/c1/3-1.webm' }), (x) => x.reason === 'closed');
  assert.equal(sb2.files.length, 0, '글이 안 올라가면 옛 녹음을 지우지 않는다');
});

test('club.hear: 서버에 없으면 꺼진 것', async () => {
  API._test.inject(fakeSb(() => ({ data: true, error: null })));
  assert.equal(await API.club.hear(), true);
  API._test.inject(fakeSb(() => ({ data: null, error: { code: 'PGRST202', message: 'Could not find the function' } })));
  assert.equal(await API.club.hear(), false);
});

test('talks: 나누기 — 확정한 교정본이 피드에 보이고, 서버에 없는 답은 false', async () => {
  let rows = [{ id: 'row1' }];
  const sb = fakeSb((calls) => (has(calls, 'update') ? { data: rows, error: null } : has(calls, 'single') ? { data: { id: 'row1', certified: true, day: 'd' }, error: null } : { data: [], error: null }));
  API._test.inject(sb);
  await API.talks.save({ id: 's1', mode: 60, takes: [{ text: 'i go', secs: 60 }] }, { share: true, uploadAudio: false, fix: 'I went.' });
  const up = sb.log.map((l) => l.find((c) => c[0] === 'upsert')).find(Boolean);
  assert.deepEqual([up[1].shared, up[1].corrected, up[1].audio_path], [true, { corrected: 'I went.' }, undefined]);
  assert.equal(await API.talks.share('s1', false), true);
  rows = [];
  assert.equal(await API.talks.share('nope', true), false);
});

test('profile.save: 고치고, 줄이 없으면 만든다 (upsert는 서버 권한에 막힌다)', async () => {
  let there = false;
  const sb = fakeSb((calls) => (has(calls, 'update') ? { data: there ? [{ user_id: UID }] : [], error: null } : { data: null, error: null }));
  API._test.inject(sb);
  const seen = () => sb.log.map((l) => l.slice(1).map((c) => c[0])[0]);
  await API.profile.save({ nickname: ' Jamie ' });
  assert.deepEqual(seen(), ['update', 'insert']);
  assert.deepEqual(sb.log[1][1], ['insert', { user_id: UID, nickname: 'Jamie' }]);
  there = true;
  await API.profile.save({ nickname: 'Jay' });
  assert.deepEqual(seen(), ['update', 'insert', 'update']);
});
