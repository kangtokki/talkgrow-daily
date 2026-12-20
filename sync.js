// 기기 ↔ 서버 기록 동기화 — window.TGSYNC. 로그인(Apple/Google)한 사용자만 돈다(익명이면 아무것도 안 올린다).
//  올리기 push : IndexedDB 세션(녹음·사진 포함) → session_backups + Storage backup/<uid>/<세션>/…,
//                localStorage 앱 상태(tgdaily-v1) → user_state. 바뀐 것만(sig) 올린다. 이 기기에서 지운 세션은 서버에서도 지운다.
//                오늘 데일리 말하기·살아 있는 시리얼로그는 TGAPI로 소셜 표(daily_talks·seereal_logs)에도 올린다(챌린지 보드·피드용).
//  내려받기 pull : 서버에만 있는 세션을 내려받아 IndexedDB에 넣는다(합집합). 앱 상태는 아래 규칙으로 하나를 고른다.
//                  - 이 기기에 세션이 하나도 없었으면 → 서버 상태
//                  - 서버 상태가 다른 기기에서 내 마지막 올리기 뒤에 올라왔고, 그때 세션 수가 이 기기 이상이면 → 서버 상태
//                  - 그 밖에는 → 이 기기 상태(그리고 올린다)
//  afterLogin : pull → push → 바뀐 게 있으면 한 번 새로고침(앱이 메모리의 st를 다시 읽게).
//  auto       : 로그인 상태면 앱을 연 뒤 4초에 afterLogin(합치기), 그 뒤 5분마다·화면을 떠날 때 push.
//               상태는 다른 기기가 더 많은 기록으로 나중에 올렸으면 덮어쓰지 않는다(needPull → 다음 열 때 합침).
// 당근·연속은 앱이 세션에서 계산하므로 세션이 합쳐지면 같이 맞춰진다(지갑·샵·단어장은 상태에 들어 있다).
(() => {
  const DEBUG = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug');
  const LS = DEBUG ? 'tgdaily-debug' : 'tgdaily-v1';
  const DB = DEBUG ? 'tgdaily-debug' : 'tgdaily';
  const META = DEBUG ? 'tgdaily-sync-debug' : 'tgdaily-sync';
  const fail = (reason, extra) => Object.assign(new Error(reason), { reason }, extra || {});
  const must = ({ data, error }) => { if (error) throw fail(String(error.message || 'failed'), { cause: error }); return data; };
  const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  // ── 저장소 (앱과 같은 DB·키) ──
  let idbOverride = null;
  function openDb() {
    return new Promise((res, rej) => {
      const r = (idbOverride || indexedDB).open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('sessions', { keyPath: 'id' });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  async function idbAll() { const db = await openDb(); return new Promise((res, rej) => { const q = db.transaction('sessions').objectStore('sessions').getAll(); q.onsuccess = () => { res(q.result || []); db.close(); }; q.onerror = () => rej(q.error); }); }
  async function idbPut(list) {
    if (!list.length) return;
    const db = await openDb();
    await new Promise((res, rej) => { const tx = db.transaction('sessions', 'readwrite'); list.forEach((s) => tx.objectStore('sessions').put(s)); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    db.close();
  }
  const ls = () => (window.__tgLocalStorage || localStorage);
  const meta = () => { try { return JSON.parse(ls().getItem(META) || 'null') || {}; } catch (e) { return {}; } };
  const saveMeta = (m) => { try { ls().setItem(META, JSON.stringify(m)); } catch (e) {} };

  // ── 세션 → 백업 행 ──
  function strip(s) {
    const o = {};
    for (const k in s) if (k !== 'photo') o[k] = s[k];
    o.takes = (s.takes || []).map((t) => { const x = {}; for (const k in t) if (k !== 'blob') x[k] = t[k]; return x; });
    return o;
  }
  function hash(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + ':' + str.length; }
  const sigOf = (s) => hash(JSON.stringify(strip(s)) + '|' + (s.takes || []).map((t) => (t.blob ? (t.blob.size || 1) : 0)).join(',') + '|' + (s.photo ? (s.photo.size || 1) : 0));
  const extOf = (mime, fb) => (/webm/.test(mime) ? 'webm' : /mp4|m4a|aac/.test(mime) ? 'm4a' : /mpeg|mp3/.test(mime) ? 'mp3' : /ogg/.test(mime) ? 'ogg' : /wav/.test(mime) ? 'wav'
    : /webp/.test(mime) ? 'webp' : /jpe?g/.test(mime) ? 'jpg' : /png/.test(mime) ? 'png' : fb);
  const kindOf = (s) => (s.kind === 'seereal' ? 'seereal' : s.kind === 'photo' ? 'photo' : 'talk');
  const safeId = (id) => String(id).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80);

  // ── 로그인한 사용자 ──
  async function ctx() {
    if (!window.TGAUTH || !window.TGAUTH.ready()) throw fail('off');
    if (typeof navigator !== 'undefined' && navigator.onLine === false) throw fail('offline');
    const s = await window.TGAUTH.session();
    if (!s || !s.user || s.user.is_anonymous) throw fail('guest');
    return { sb: await window.TGAUTH.client(), uid: s.user.id };
  }

  // ── 올리기 ──
  let pushing = null;
  function push() { return pushing || (pushing = doPush().finally(() => { pushing = null; })); }
  async function doPush() {
    const { sb, uid } = await ctx();
    const m = meta();
    if (m.uid !== uid) { m.uid = uid; m.sigs = {}; m.stateHash = null; }
    m.sigs = m.sigs || {};
    const all = (await idbAll()).filter(s => s && s.kind !== 'srdraft');
    let up = 0, del = 0;
    for (const s of all) {
      if (!s || s.id == null) continue;
      const sig = sigOf(s);
      if (m.sigs[s.id] === sig) continue;
      const files = [];
      const base = `${uid}/${safeId(s.id)}`;
      for (let i = 0; i < (s.takes || []).length; i++) {
        const t = s.takes[i];
        if (!t || !t.blob) continue;
        const mime = t.mime || t.blob.type || 'audio/webm', path = `${base}/t${i}.${extOf(mime, 'webm')}`;
        must(await sb.storage.from('backup').upload(path, t.blob, { upsert: true, contentType: mime }));
        files.push({ take: i, path, mime });
      }
      if (s.photo) {
        const mime = s.photo.type || 'image/webp', path = `${base}/photo.${extOf(mime, 'webp')}`;
        must(await sb.storage.from('backup').upload(path, s.photo, { upsert: true, contentType: mime }));
        files.push({ take: 'photo', path, mime });
      }
      must(await sb.from('session_backups').upsert({
        user_id: uid, client_id: String(s.id), kind: kindOf(s), date: /^\d{4}-\d{2}-\d{2}$/.test(s.date) ? s.date : todayKey(),
        meta: strip(s), files, sig, updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,client_id' }));
      m.sigs[s.id] = sig; up++;
      saveMeta(m); // 중간에 끊겨도 올린 만큼은 기억
    }
    // 이 기기에서 지운 세션(시리얼로그 24시간 만료 포함)은 서버에서도 지운다
    const here = new Set(all.map((s) => String(s.id)));
    const gone = Object.keys(m.sigs).filter((id) => !here.has(String(id)));
    if (gone.length) {
      for (let i = 0; i < gone.length; i += 100) {
        const part = gone.slice(i, i + 100);
        const rows = must(await sb.from('session_backups').delete().eq('user_id', uid).in('client_id', part).select('files')) || [];
        const paths = rows.flatMap((r) => (r.files || []).map((f) => f.path)).filter(Boolean);
        if (paths.length) await sb.storage.from('backup').remove(paths);
      }
      gone.forEach((id) => delete m.sigs[id]); del = gone.length;
    }
    // 앱 상태
    const raw = ls().getItem(LS);
    if (raw) {
      const h = hash(raw);
      if (h !== m.stateHash) {
        let state; try { state = JSON.parse(raw); } catch (e) { state = null; }
        // 다른 기기가 내 마지막 올리기 뒤에 더 많은 기록으로 올렸으면 덮어쓰지 않는다 (다음에 앱을 열 때 pull이 합친다)
        const srv = must(await sb.from('user_state').select('sessions,updated_at').eq('user_id', uid).limit(1));
        const other = srv && srv[0] && m.lastPush && Date.parse(srv[0].updated_at) > Date.parse(m.lastPush) && srv[0].sessions > all.length;
        if (other) { m.needPull = true; state = null; }
        if (state && raw.length < 1000000) {
          must(await sb.from('user_state').upsert({ user_id: uid, state, sessions: all.length, device: (navigator.userAgent || '').slice(0, 80), updated_at: new Date().toISOString() }, { onConflict: 'user_id' }));
          m.stateHash = h;
        }
      }
    }
    // 소셜 표: 오늘 데일리 말하기 · 살아 있는 시리얼로그 (서버가 날짜를 오늘로 정하므로 오늘 것만)
    if (window.TGAPI) {
      m.social = m.social || {};
      const today = todayKey();
      for (const s of all) {
        if (m.social[s.id] || s.noCert) continue;
        try {
          if (kindOf(s) === 'talk' && s.date === today) { await window.TGAPI.talks.save(s, { uploadAudio: false }); m.social[s.id] = today; }
          else if (kindOf(s) === 'seereal' && s.date === today) { await window.TGAPI.seereal.save(s); m.social[s.id] = today; }
        } catch (e) { if (e && e.reason === 'sr_limit') m.social[s.id] = today; }
      }
      for (const id in m.social) if (m.social[id] !== today) delete m.social[id];
    }
    m.lastPush = new Date().toISOString();
    saveMeta(m);
    return { uploaded: up, deleted: del, sessions: all.length };
  }

  // ── 내려받기 ──
  async function pull() {
    const { sb, uid } = await ctx();
    const m = meta();
    if (m.uid !== uid) { m.uid = uid; m.sigs = {}; m.stateHash = null; m.lastPush = null; }
    m.sigs = m.sigs || {};
    const local = (await idbAll()).filter(s => s && s.kind !== 'srdraft');
    const have = new Set(local.map((s) => String(s.id)));
    // 먼저 id만 받아 비교하고(가볍게), 없는 것만 메타를 받는다 — 앱을 열 때마다 돌려도 부담이 작다
    const rows = [];
    for (let from = 0; ; from += 1000) {
      const page = must(await sb.from('session_backups').select('client_id,sig').eq('user_id', uid).order('client_id').range(from, from + 999)) || [];
      rows.push(...page);
      if (page.length < 1000) break;
    }
    const missing = rows.filter((r) => !have.has(String(r.client_id))).map((r) => r.client_id);
    const want = [];
    for (let i = 0; i < missing.length; i += 100) {
      want.push(...(must(await sb.from('session_backups').select('client_id,kind,date,meta,files,sig').eq('user_id', uid).in('client_id', missing.slice(i, i + 100))) || []));
    }
    const restored = [];
    let next = 0;
    async function worker() {
      while (next < want.length) {
        const r = want[next++];
        const s = JSON.parse(JSON.stringify(r.meta || {}));
        s.id = s.id != null ? s.id : r.client_id;
        s.takes = s.takes || [];
        for (const f of r.files || []) {
          const { data, error } = await sb.storage.from('backup').download(f.path);
          if (error || !data) continue; // 파일이 없으면 글만 복원
          const blob = f.mime && data.type !== f.mime && typeof Blob !== 'undefined' ? new Blob([data], { type: f.mime }) : data;
          if (f.take === 'photo') s.photo = blob; else if (s.takes[f.take]) s.takes[f.take].blob = blob;
        }
        restored.push(s);
        m.sigs[s.id] = r.sig || sigOf(s);
      }
    }
    await Promise.all([worker(), worker(), worker(), worker()]);
    await idbPut(restored);
    // 앱 상태 고르기
    const srv = must(await sb.from('user_state').select('state,sessions,updated_at').eq('user_id', uid).limit(1));
    const row = srv && srv[0];
    let stateFrom = 'local';
    if (row && row.state) {
      const localRaw = ls().getItem(LS);
      const newerElsewhere = !m.lastPush || Date.parse(row.updated_at) > Date.parse(m.lastPush);
      if (!localRaw || local.length === 0 || (newerElsewhere && row.sessions >= local.length)) {
        window.__tgSyncLock = true; // 앱이 메모리의 예전 상태로 덮어쓰지 않게 (새로고침까지)
        ls().setItem(LS, JSON.stringify(row.state));
        stateFrom = 'server';
        m.stateHash = hash(ls().getItem(LS));
      }
    }
    m.needPull = false;
    m.lastPull = new Date().toISOString();
    saveMeta(m);
    return { restored: restored.length, server: rows.length, local: local.length, state: stateFrom };
  }

  // 로그인 직후 한 번: 합치고, 올리고, 바뀌었으면 새로고침
  const RELOAD = 'tgdaily-sync-reloaded';
  async function afterLogin() {
    const p = await pull();
    const q = await push().catch((e) => ({ error: e.reason }));
    const changed = p.restored > 0 || p.state === 'server';
    let again = false; try { again = sessionStorage.getItem(RELOAD) === '1'; } catch (e) {}
    if (changed && !again) {
      try { sessionStorage.setItem(RELOAD, '1'); } catch (e) {}
      // 녹음·받아쓰기 확인 중이면 끝날 때까지 기다렸다가 새로고침 (말하던 것이 날아가지 않게)
      const reload = () => { if (window.__tgNoReload) return; if (window.tgBusy && window.tgBusy()) return setTimeout(reload, 3000); location.reload(); };
      reload();
    } else { window.__tgSyncLock = false; try { sessionStorage.removeItem(RELOAD); } catch (e) {} }
    return { pull: p, push: q, reloaded: changed && !again };
  }

  function forget() { try { ls().removeItem(META); } catch (e) {} }
  const status = () => { const m = meta(); return { uid: m.uid || null, lastPush: m.lastPush || null, lastPull: m.lastPull || null, backedUp: Object.keys(m.sigs || {}).length, needPull: !!m.needPull }; };

  // 자동 올리기 (로그인 상태일 때만, 실패는 조용히)
  let timer = null;
  function auto() {
    if (timer || typeof document === 'undefined') return;
    const quiet = () => push().catch(() => {});
    // 앱을 열면 먼저 다른 기기 기록을 합친다(새 것이 없으면 가볍게 끝남, 있으면 한 번 새로고침)
    setTimeout(() => afterLogin().catch(() => {}), 4000);
    timer = setInterval(quiet, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); });
  }

  window.TGSYNC = { push, pull, afterLogin, forget, status, auto, _test: { strip, sigOf, hash, useIndexedDB(f) { idbOverride = f; } } };
  if (typeof window !== 'undefined' && window.TGAUTH && window.TGAUTH.ready() && !window.__tgNoAuto) auto();
})();
