// sync.js 테스트 (가짜 IndexedDB 두 대 + 메모리 서버). 실행: npm i --no-save fake-indexeddb && node --test tests/sync.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
let IDBFactory;
try { ({ IDBFactory } = await import('fake-indexeddb')); } catch (e) { console.log('# fake-indexeddb 없음: npm i --no-save fake-indexeddb'); process.exit(0); }

globalThis.window = globalThis;
globalThis.location = { search: '', reload() { window.__reloads = (window.__reloads || 0) + 1; } };
globalThis.navigator ??= { userAgent: 'test' };
globalThis.sessionStorage = new Map(); sessionStorage.getItem = (k) => (sessionStorage.has(k) ? sessionStorage.get(k) : null); sessionStorage.setItem = (k, v) => sessionStorage.set(k, String(v)); sessionStorage.removeItem = (k) => sessionStorage.delete(k);
window.__tgNoAuto = true;

// ── 메모리 서버 ──
const server = { tables: { session_backups: [], user_state: [] }, files: new Map() };
function q(table) {
  const st = { op: 'select', filters: [], row: null, range: null };
  const rows = () => server.tables[table].filter((r) => st.filters.every(([k, v, op]) => (op === 'in' ? v.includes(r[k]) : r[k] === v)));
  const api = {
    select() { if (st.op === 'delete') st.returning = true; return api; },
    upsert(row, { onConflict }) { st.op = 'upsert'; st.row = row; st.keys = onConflict.split(','); return api; },
    delete() { st.op = 'delete'; return api; },
    eq(k, v) { st.filters.push([k, v]); return api; }, in(k, v) { st.filters.push([k, v, 'in']); return api; },
    order() { return api; }, limit() { return api; }, range(a, b) { st.range = [a, b]; return api; },
    then(res) {
      let data = null;
      if (st.op === 'upsert') {
        const t = server.tables[table], i = t.findIndex((r) => st.keys.every((k) => r[k] === st.row[k]));
        const row = JSON.parse(JSON.stringify(st.row)); if (i >= 0) t[i] = row; else t.push(row);
      } else if (st.op === 'delete') {
        data = rows(); server.tables[table] = server.tables[table].filter((r) => !data.includes(r));
      } else { data = rows(); if (st.range) data = data.slice(st.range[0], st.range[1] + 1); data = JSON.parse(JSON.stringify(data)); }
      return Promise.resolve({ data, error: null }).then(res);
    },
  };
  return api;
}
const sb = {
  from: q,
  storage: { from: (b) => ({
    upload: async (p, blob) => { server.files.set(b + ':' + p, blob); return { data: { path: p }, error: null }; },
    remove: async (ps) => { ps.forEach((p) => server.files.delete(b + ':' + p)); return { data: [], error: null }; },
    download: async (p) => (server.files.has(b + ':' + p) ? { data: server.files.get(b + ':' + p), error: null } : { data: null, error: { message: 'nf' } }),
  }) },
};
let user = { id: 'U1', is_anonymous: false };
window.TGAUTH = { ready: () => true, client: async () => sb, session: async () => ({ user }) };

new Function(readFileSync(new URL('../sync.js', import.meta.url), 'utf8'))();
const S = window.TGSYNC;

// 기기 하나 = IndexedDB + localStorage
function device() {
  const idb = new IDBFactory(), store = new Map();
  const ls = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  return { idb, ls, use() { S._test.useIndexedDB(idb); window.__tgLocalStorage = ls; } };
}
function put(dev, list) {
  dev.use();
  return new Promise((res, rej) => {
    const r = dev.idb.open('tgdaily', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('sessions', { keyPath: 'id' });
    r.onsuccess = () => { const tx = r.result.transaction('sessions', 'readwrite'); list.forEach((x) => (x.__del ? tx.objectStore('sessions').delete(x.id) : tx.objectStore('sessions').put(x))); tx.oncomplete = () => { r.result.close(); res(); }; tx.onerror = () => rej(tx.error); };
  });
}
function all(dev) {
  return new Promise((res) => { const r = dev.idb.open('tgdaily', 1); r.onupgradeneeded = () => r.result.createObjectStore('sessions', { keyPath: 'id' }); r.onsuccess = () => { const g = r.result.transaction('sessions').objectStore('sessions').getAll(); g.onsuccess = () => { r.result.close(); res(g.result); }; }; });
}
const audio = (t) => new Blob([t], { type: 'audio/webm' });
const A = device(), B = device();

test('push: 세션·파일·상태를 올리고, 바뀐 것만 다시 올린다', async () => {
  await put(A, [
    { id: 's1', date: '2026-12-18', q: 'Q1', mode: 60, takes: [{ text: 'hello world', secs: 60, blob: audio('aaa'), mime: 'audio/webm' }] },
    { id: 's2', date: '2026-12-19', kind: 'seereal', mode: 30, photo: new Blob(['img'], { type: 'image/webp' }), takes: [{ text: 'my coffee', secs: 30 }] },
  ]);
  A.ls.setItem('tgdaily-v1', JSON.stringify({ wallet: { spent: 3 }, profile: { name: 'EJ' } }));
  const r1 = await S.push();
  assert.deepEqual([r1.uploaded, r1.deleted], [2, 0]);
  assert.equal(server.tables.session_backups.length, 2);
  assert.deepEqual([...server.files.keys()].sort(), ['backup:U1/s1/t0.webm', 'backup:U1/s2/photo.webp']);
  assert.equal(server.tables.session_backups[0].meta.takes[0].blob, undefined, '메타에는 blob이 없다');
  assert.deepEqual(server.tables.user_state[0].state.wallet, { spent: 3 });
  assert.equal((await S.push()).uploaded, 0, '그대로면 다시 안 올린다');
  await put(A, [{ id: 's1', date: '2026-12-18', q: 'Q1', mode: 60, takes: [{ text: 'hello world', secs: 60, blob: audio('aaa'), mime: 'audio/webm' }, { text: 'again', secs: 60, blob: audio('bbbb'), mime: 'audio/webm' }] }]);
  assert.equal((await S.push()).uploaded, 1, '테이크가 늘면 다시 올린다');
  assert.ok(server.files.has('backup:U1/s1/t1.webm'));
});

test('push: 이 기기에서 지운 세션은 서버에서도 지운다', async () => {
  await S.pull(); // 한 번은 서버와 합친 뒤라야 지운다 (안전장치)
  await put(A, [{ id: 's2', __del: true }]);
  const r = await S.push();
  assert.equal(r.deleted, 1);
  assert.equal(server.tables.session_backups.length, 1);
  assert.equal(server.files.has('backup:U1/s2/photo.webp'), false);
});

test('pull: 새 기기에서 녹음까지 복원하고 상태는 서버 것', async () => {
  B.use(); window.__tgNoReload = true; sessionStorage.clear();
  const r = await S.afterLogin();
  assert.deepEqual([r.pull.restored, r.pull.state], [1, 'server']);
  const [s] = await all(B);
  assert.equal(s.id, 's1');
  assert.equal(await s.takes[1].blob.text(), 'bbbb');
  assert.deepEqual(JSON.parse(B.ls.getItem('tgdaily-v1')).profile, { name: 'EJ' });
});

test('pull: 다른 기기가 나중에 더 많이 올렸으면 그 상태 + 세션은 합집합', async () => {
  B.use();
  await put(B, [{ id: 's9', date: '2026-12-20', q: 'Q9', mode: 60, takes: [{ text: 'b', secs: 60 }] }, { id: 's10', date: '2026-12-20', q: 'Q10', mode: 60, takes: [{ text: 'c', secs: 60 }] }]);
  B.ls.setItem('tgdaily-v1', JSON.stringify({ wallet: { spent: 9 } }));
  await S.push();
  A.use();
  const r = await S.pull();
  assert.equal(r.restored, 2, 'B의 새 세션 2개가 A로');
  assert.deepEqual(JSON.parse(A.ls.getItem('tgdaily-v1')).wallet, { spent: 9 }, 'B가 나중에·더 많이 올렸으면 B 상태');
  assert.equal((await all(A)).length, 3);
});

test('push: 다른 기기가 더 많은 기록으로 나중에 올린 상태는 덮어쓰지 않는다', async () => {
  B.use();
  await put(B, [{ id: 's11', date: '2026-12-20', q: 'Q11', mode: 60, takes: [{ text: 'd', secs: 60 }] }]);
  B.ls.setItem('tgdaily-v1', JSON.stringify({ wallet: { spent: 12 } }));
  await new Promise((r) => setTimeout(r, 5));
  await S.push(); // B: 세션 4개
  A.use();
  A.ls.setItem('tgdaily-v1', JSON.stringify({ wallet: { spent: 1 } })); // A는 예전 상태로 바뀜(세션 3개)
  await S.push();
  assert.deepEqual(server.tables.user_state[0].state.wallet, { spent: 12 }, 'A가 B 상태를 덮지 않음');
  assert.equal(S.status().needPull, true);
});

test('익명(로그인 전)이면 아무것도 안 올린다', async () => {
  user = { id: 'G', is_anonymous: true };
  await assert.rejects(S.push(), (e) => e.reason === 'guest');
  user = { id: 'U1', is_anonymous: false };
});

test('push: 기기 저장소가 비워진 것처럼 많이 사라지면 서버 백업을 지우지 않는다', async () => {
  const C = device(); C.use();
  user = { id: 'U9', is_anonymous: false };
  const many = Array.from({ length: 12 }, (_, i) => ({ id: 'm' + i, date: '2026-12-20', takes: [{ text: 'x' + i }] }));
  await put(C, many);
  await S.pull();
  assert.equal((await S.push()).uploaded, 12);
  await put(C, many.slice(0, 11).map((x) => ({ id: x.id, __del: true }))); // 12개 중 11개가 한꺼번에 사라짐
  const r = await S.push();
  assert.equal(r.deleted, 0);
  assert.equal(r.deleteHold, 11);
  assert.equal(server.tables.session_backups.filter((x) => x.user_id === 'U9').length, 12, '서버 백업은 그대로');
  assert.equal(S.status().needPull, true);
  await S.pull();
  assert.equal((await all(C)).length, 12, '다음 pull이 되살린다');
  user = { id: 'U1', is_anonymous: false };
});

test('휴지통으로 지운 것(TGLIVE.dels)은 하나뿐이어도 서버에서 지우고, pull이 되살리지 않는다', async () => {
  const E = device(); E.use();
  user = { id: 'U8', is_anonymous: false };
  await put(E, [{ id: 'only', date: '2026-12-20', takes: [{ text: 'a' }] }]);
  await S.pull(); await S.push();
  assert.equal(S.has('only'), true);
  await put(E, [{ id: 'only', __del: true }]);
  window.TGLIVE = { dels: () => ['only'], opts: () => ({}) };
  assert.equal((await S.pull()).restored, 0, '지운 것을 되살리지 않는다');
  const r = await S.push();
  assert.deepEqual([r.deleted, r.deleteHold], [1, 0]);
  assert.equal(server.tables.session_backups.filter((x) => x.user_id === 'U8').length, 0);
  assert.equal(S.has('only'), false);
  delete window.TGLIVE;
  user = { id: 'U1', is_anonymous: false };
});

test('push: 한 세션이 실패해도 나머지는 올리고, 실패한 것은 나중에 다시', async () => {
  const D = device(); D.use();
  user = { id: 'U7', is_anonymous: false };
  await put(D, [{ id: 'ok1', date: '2026-12-20', takes: [{ text: 'a' }] }, { id: 'bad', date: '2026-12-20', takes: [{ text: 'b', blob: audio('zz') }] },
    { id: 'ok2', date: '2026-12-20', takes: [{ text: 'c' }] }]);
  const realFrom = sb.storage.from;
  sb.storage.from = (b) => ({ ...realFrom(b), upload: async (p, blob) => (p.includes('/bad/') ? { data: null, error: { message: 'Payload too large' }, status: 413 } : realFrom(b).upload(p, blob)) });
  const r1 = await S.push();
  assert.deepEqual([r1.uploaded, r1.failed], [2, 1]);
  assert.equal(S.status().pending, 1);
  const r2 = await S.push();
  assert.deepEqual([r2.uploaded, r2.failed, r2.waiting], [0, 0, 1], '실패한 것은 기다렸다가 (매번 막지 않음)');
  sb.storage.from = realFrom;
  const r3 = await S.retryNow();
  assert.deepEqual([r3.uploaded, r3.failed], [1, 0], '지금 다시 하면 올라간다');
  assert.equal(S.status().pending, 0);
  user = { id: 'U1', is_anonymous: false };
});

test('소셜 표: 오늘 말하기를 2차 도전으로 바꾸면 다시 올리고, 안 바뀌면 안 올린다', async () => {
  const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const saved = [];
  window.TGAPI = { talks: { save: async (s) => { saved.push(s.takes.length); return {}; } }, seereal: { save: async () => ({}) } };
  const C = device();
  await put(C, [{ id: 'today1', date: today, q: 'Q', mode: 60, takes: [{ text: 'one two three', secs: 60, blob: audio('a1'), mime: 'audio/webm' }] }]);
  await S.push();
  await S.push();
  assert.deepEqual(saved, [1], '같은 기록은 한 번만');
  await put(C, [{ id: 'today1', date: today, q: 'Q', mode: 60, takes: [{ text: 'one two three', secs: 60, blob: audio('a1') }, { text: 'better answer now', secs: 62, blob: audio('a22') }] }]);
  await S.push();
  assert.deepEqual(saved, [1, 2], '2차 도전 뒤 다시 올림');
  delete window.TGAPI;
});
