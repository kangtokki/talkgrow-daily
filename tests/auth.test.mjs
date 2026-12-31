// auth.js 테스트 (가짜 Supabase). 실행: node --test tests/auth.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const mkStore = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
globalThis.window = globalThis;
window.TG_CONFIG = { supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'anon' };
globalThis.location = { search: '', hash: '#home', origin: 'https://kangtokki.github.io', pathname: '/talkgrow-daily/', href: 'https://kangtokki.github.io/talkgrow-daily/#home' };
globalThis.history = { replaceState: (_a, _b, url) => { history.last = url; } };
globalThis.sessionStorage = mkStore();
new Function(readFileSync(new URL('../auth.js', import.meta.url), 'utf8'))();
const A = window.TGAUTH;

function fakeSb(sessionUser) {
  const log = [];
  let sess = sessionUser ? { user: sessionUser, access_token: 't' } : null;
  return {
    log,
    auth: {
      getSession: async () => ({ data: { session: sess } }),
      signInAnonymously: async () => { log.push('anon'); sess = { user: { id: 'anon1', is_anonymous: true, identities: [] } }; return { data: { session: sess }, error: null }; },
      linkIdentity: async (o) => { log.push('link ' + o.provider + ' ' + o.options.redirectTo); return { data: {}, error: null }; },
      signInWithOAuth: async (o) => { log.push('oauth ' + o.provider); return { data: {}, error: null }; },
      signOut: async () => { log.push('out'); sess = null; return { error: null }; },
    },
    set(u) { sess = { user: u, access_token: 't' }; },
  };
}

test('shape: 익명 / Google 계정', () => {
  assert.equal(A._test.shape({ id: 'a', is_anonymous: true, identities: [] }).guest, true);
  const u = A._test.shape({ id: 'b', email: 'e@x.com', identities: [{ provider: 'google' }], user_metadata: { full_name: 'EJ' } });
  assert.deepEqual([u.guest, u.provider, u.name], [false, 'google', 'EJ']);
});

test('signIn: 익명이면 linkIdentity(같은 user id로 이어 가기), 세션 없으면 signInWithOAuth', async () => {
  const sb = fakeSb({ id: 'anon1', is_anonymous: true, identities: [] });
  A._test.inject(sb);
  await A.signIn('apple');
  assert.deepEqual(sb.log, ['link apple https://kangtokki.github.io/talkgrow-daily/']);
  assert.equal(JSON.parse(sessionStorage.getItem('tgdaily-auth-intent')).from, 'link');
  const sb2 = fakeSb(null); A._test.inject(sb2);
  await A.signIn('google');
  assert.deepEqual(sb2.log, ['oauth google']);
  await assert.rejects(A.signIn('kakao'), (e) => e.reason === 'provider');
});

test('돌아왔을 때: 이미 다른 계정에 붙은 Apple/Google이면 그 계정으로 로그인으로 바꾼다', async () => {
  const sb = fakeSb({ id: 'anon1', is_anonymous: true, identities: [] });
  A._test.inject(sb);
  sessionStorage.setItem('tgdaily-auth-intent', JSON.stringify({ provider: 'google', from: 'link', hash: '#feed' }));
  location.search = '?error=server_error&error_code=identity_already_exists&error_description=Identity+is+already+linked';
  const r = await A.handleRedirect();
  assert.equal(r.switching, true);
  assert.deepEqual(sb.log, ['oauth google']);
  assert.equal(history.last, '/talkgrow-daily/#feed', '주소에서 오류·코드를 지우고 원래 화면으로');
});

test('돌아왔을 때: 성공하면 LOGIN 알림 + 동기화', async () => {
  const sb = fakeSb({ id: 'u1', is_anonymous: false, identities: [{ provider: 'google' }] });
  A._test.inject(sb);
  let synced = null, ev = null;
  window.TGSYNC = { afterLogin: async (u) => { synced = u.id; } };
  const off = A.onChange((e) => { ev = e; });
  location.search = '?code=abc';
  const r = await A.handleRedirect();
  off();
  assert.deepEqual([r.user.id, synced, ev], ['u1', 'u1', 'LOGIN']);
  location.search = '';
  assert.equal(await A.handleRedirect(), null, '코드가 없으면 아무것도 안 한다');
});

test('세션이 없으면 익명으로 하나 만든다 (로그인 전에도 AI 교정 등)', async () => {
  const sb = fakeSb(null); A._test.inject(sb);
  const s = await A.session();
  assert.deepEqual([s.user.id, sb.log], ['anon1', ['anon']]);
});

test('게이트: 저장된 정식 로그인만 통과로 본다', () => {
  const ls = mkStore(); globalThis.localStorage = ls;
  assert.equal(A._test.storedLogin(), false);
  ls.setItem('tgdaily-ai', JSON.stringify({ access_token: 't', user: { id: 'a', is_anonymous: true } }));
  assert.equal(A._test.storedLogin(), false, '익명은 로그인 아님');
  ls.setItem('tgdaily-ai', JSON.stringify({ access_token: 't', user: { id: 'u', is_anonymous: false } }));
  assert.equal(A._test.storedLogin(), true);
});

test('약관 동의: 기기에 남기고, 정식 계정이면 서버(accept_terms)에 한 번 기록한다', async () => {
  globalThis.localStorage = mkStore();
  assert.equal(A.terms.accepted(), false);
  const sb = fakeSb({ id: 'u9', is_anonymous: false, identities: [{ provider: 'google' }] });
  const calls = [];
  sb.rpc = async (n, a) => { calls.push([n, a]); return { data: { ver: a.p_ver }, error: null }; };
  A._test.inject(sb);
  assert.equal(await A.terms.accept(), true);
  assert.equal(A.terms.accepted(), true);
  assert.deepEqual(calls, [['accept_terms', { p_ver: A.terms.version }]]);
  assert.equal(await A._test.syncConsent(), false, '이미 서버에 기록했으면 다시 안 부른다');
  assert.equal(calls.length, 1);
  // 익명 계정이면 서버에 안 올리고 기기에만 (나중에 로그인하면 올린다)
  localStorage.removeItem('tgdaily-terms');
  const sb2 = fakeSb({ id: 'anon2', is_anonymous: true, identities: [] }); sb2.rpc = async () => { throw new Error('no'); };
  A._test.inject(sb2);
  assert.equal(await A.terms.accept(), false);
  assert.equal(A.terms.accepted(), true);
  assert.equal(A._test.consent().synced, false);
  delete globalThis.localStorage;
});

// ── 원서읽기 녹음: 계정을 지울 때 앱이 먼저 지우고, 못 지우면 계정도 남긴다 ──
function clubSb({ fail = false } = {}) {
  const sb = fakeSb({ id: 'u1', is_anonymous: false, identities: [{ provider: 'google' }] });
  const files = new Set(['u1/c1/1-1.webm', 'u1/c1/2-1.webm', 'u1/c2/1-1.mp4', 'u2/c1/1-1.webm']);
  sb.files = files;
  sb.storage = { from: (b) => ({
    list: async (p) => fail ? { data: null, error: new Error('down') } : { data: [...new Set([...files].filter((f) => b === 'club-audio' && f.startsWith(p + '/')).map((f) => f.slice(p.length + 1).split('/')[0]))].map((name) => ({ name })), error: null },
    remove: async (l) => { l.forEach((x) => files.delete(x)); sb.log.push('rm ' + l.length); return { data: l.map((name) => ({ name })), error: null }; },
    createSignedUrls: async (l) => ({ data: l.map((path) => ({ path, signedUrl: 'https://s/' + path })) }),
  }) };
  return sb;
}
test('계정 삭제: 내 원서읽기 녹음을 먼저 지우고 계정을 지운다', async () => {
  const sb = clubSb(); A._test.inject(sb); window.TGSYNC = null;
  const real = globalThis.fetch; globalThis.fetch = async () => { sb.log.push('delete'); return { ok: true }; };
  try {
    await A.deleteAccount();
    assert.deepEqual([...sb.files], ['u2/c1/1-1.webm']);
    assert.deepEqual(sb.log, ['rm 2', 'rm 1', 'delete', 'out']);
    const bad = clubSb({ fail: true }); A._test.inject(bad);
    globalThis.fetch = async () => { bad.log.push('delete'); return { ok: true }; };
    await assert.rejects(A.deleteAccount());
    assert.deepEqual(bad.log, [], '녹음을 못 지우면 계정도 그대로');
  } finally { globalThis.fetch = real; }
});
test('내 데이터: 서버가 원서읽기를 빼먹으면 앱이 내 글과 녹음 링크만 더한다', async () => {
  const sb = clubSb(); A._test.inject(sb);
  sb.rpc = async (n) => n === 'my_export' ? { data: { files: [] } } : { data: { entries: [{ user_id: 'u1', day_no: 1, sentence: 'mine', audio_path: 'u1/c1/1-1.webm' }, { user_id: 'u2', day_no: 1, sentence: 'theirs' }] } };
  let out = null; const U = URL.createObjectURL, R = URL.revokeObjectURL;
  URL.createObjectURL = (b) => { out = b; return 'blob:x'; }; URL.revokeObjectURL = () => {};
  const had = globalThis.document; globalThis.document = { createElement: () => ({ click() {}, remove() {} }), body: { append() {} } };
  try {
    assert.equal((await A.exportData()).files, 1);
    const d = JSON.parse(await out.text());
    assert.deepEqual(d.bookClub, [{ day_no: 1, sentence: 'mine', audio_path: 'u1/c1/1-1.webm' }]);
    assert.equal(d.files[0].bucket, 'club-audio');
  } finally { globalThis.document = had; URL.createObjectURL = U; URL.revokeObjectURL = R; }
});
