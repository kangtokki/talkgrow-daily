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
  const DEBUG = typeof location !== 'undefined' && /[?&](debug|demo)\b/.test(location.search);
  const LS = DEBUG ? 'tgdaily-debug' : 'tgdaily-v1';
  const DB = DEBUG ? 'tgdaily-debug' : 'tgdaily';
  const META = DEBUG ? 'tgdaily-sync-debug' : 'tgdaily-sync';
  const fail = (reason, extra) => Object.assign(new Error(reason), { reason }, extra || {});
  const must = ({ data, error, status }) => { if (error) throw fail(String(error.message || 'failed'), { cause: error, status }); return data; };
  // 실패 분류: 잠깐 끊긴 것은 곧 다시, 서버가 거절한 것(한도·경로·너무 큼)은 하루 뒤에 다시 (매번 막히지 않게)
  const HARD = /backup_limit|bad_path|check constraint|violates|payload too large|too large|mime|invalid|413|415/i;
  const isHard = (e) => !!e && (HARD.test(String(e.message || '')) || [400, 403, 413, 415, 422].includes(Number(e.status)));
  const MIN = 60 * 1000, DAY = 24 * 60 * MIN;
  // 한 번에 지우는 세션이 이보다 많으면 지우지 않고 멈춘다 (기기 저장소가 비워진 것일 수 있다)
  const DELETE_MAX = 5, DELETE_RATIO = 0.2;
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
    if (m.uid !== uid) { m.uid = uid; m.sigs = {}; m.stateHash = null; m.fail = {}; }
    m.sigs = m.sigs || {};
    m.fail = m.fail || {};
    const all = (await idbAll()).filter(s => s && s.kind !== 'srdraft');
    let up = 0, del = 0, failed = 0, waiting = 0, lastErr = null;
    const now = Date.now();
    for (const s of all) {
      if (!s || s.id == null) continue;
      const sig = sigOf(s);
      if (m.sigs[s.id] === sig) { delete m.fail[s.id]; continue; }
      const f0 = m.fail[s.id];
      if (f0 && f0.sig === sig && f0.next > now) { waiting++; continue; } // 실패한 것은 기다렸다가 다시
      try {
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
        m.sigs[s.id] = sig; up++; delete m.fail[s.id];
        saveMeta(m); // 중간에 끊겨도 올린 만큼은 기억
      } catch (e) {
        // 연결이 끊긴 것이면 나머지도 안 될 테니 여기서 멈추고 통째로 다시 (자동 재시도가 이어 간다)
        if (e && e.reason === 'offline') throw e;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) throw fail('offline', { cause: e });
        const n = ((f0 && f0.sig === sig && f0.n) || 0) + 1;
        const wait = isHard(e) && n >= 3 ? DAY : Math.min(6 * 60 * MIN, MIN * 2 ** Math.min(n, 8));
        m.fail[s.id] = { sig, n, next: Date.now() + wait, reason: String((e && e.message) || e).slice(0, 120) };
        failed++; lastErr = e; saveMeta(m);
      }
    }
    // 이 기기에서 지운 세션(시리얼로그 24시간 만료 포함)은 서버에서도 지운다
    const here = new Set(all.map((s) => String(s.id)));
    const gone = Object.keys(m.sigs).filter((id) => !here.has(String(id)));
    const known = Object.keys(m.sigs).length;
    // 사용자가 휴지통으로 직접 지운 것(live.js에 적혀 있다)은 안전장치와 상관없이 지운다. 하나뿐인 기록을 지워도 되살아나지 않게
    const told = new Set(window.TGLIVE && window.TGLIVE.dels ? window.TGLIVE.dels() : []);
    const sure = gone.filter((id) => told.has(String(id))), rest = gone.filter((id) => !told.has(String(id)));
    // 안전장치: 이 계정으로 한 번도 내려받지 않았거나, 기기에 기록이 하나도 없거나, 한꺼번에 많이 사라졌으면
    // (브라우저가 저장소를 비운 경우) 서버 백업을 지우지 않는다. 다음 pull이 되살린다.
    const holdDelete = rest.length && (!m.lastPull || all.length === 0 || (rest.length > DELETE_MAX && rest.length > known * DELETE_RATIO));
    m.deleteHold = holdDelete ? rest.length : 0;
    const wipe = holdDelete ? sure : gone;
    if (holdDelete) m.needPull = true;
    if (wipe.length) {
      for (let i = 0; i < wipe.length; i += 100) {
        const part = wipe.slice(i, i + 100);
        const rows = must(await sb.from('session_backups').delete().eq('user_id', uid).in('client_id', part).select('files')) || [];
        const paths = rows.flatMap((r) => (r.files || []).map((f) => f.path)).filter(Boolean);
        if (paths.length) await sb.storage.from('backup').remove(paths);
      }
      wipe.forEach((id) => delete m.sigs[id]); del = wipe.length;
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
      // 표시는 '날짜|변경표시'. 같은 날 2차 도전·받아쓰기 수정으로 세션이 바뀌면 오늘 말하기 행을 다시 올린다(서버가 같은 행을 고친다)
      for (const s of all) {
        if (s.noCert) continue;
        const mark = today + '|' + sigOf(s);
        if (m.social[s.id] === mark || (kindOf(s) === 'seereal' && m.social[s.id])) continue; // 시리얼로그는 한 번 올리면 끝
        try {
          if (kindOf(s) === 'talk' && s.date === today) { await window.TGAPI.talks.save(s, { uploadAudio: false, ...(window.TGLIVE ? window.TGLIVE.opts(s) : {}) }); m.social[s.id] = mark; }
          else if (kindOf(s) === 'seereal' && s.date === today) { await window.TGAPI.seereal.save(s); m.social[s.id] = mark; }
        } catch (e) { if (e && ['sr_limit', 'talk_limit', 'bad_path', 'banned'].includes(e.reason)) m.social[s.id] = mark; }
      }
      for (const id in m.social) if (String(m.social[id]).split('|')[0] !== today) delete m.social[id];
    }
    m.lastPush = new Date().toISOString();
    m.lastError = lastErr ? String(lastErr.message || lastErr).slice(0, 120) : null;
    saveMeta(m);
    return { uploaded: up, deleted: del, sessions: all.length, failed, waiting, deleteHold: m.deleteHold || 0 };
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
    const told = new Set(window.TGLIVE && window.TGLIVE.dels ? window.TGLIVE.dels() : []); // 이 폰에서 방금 지운 것은 되살리지 않는다
    const missing = rows.filter((r) => !have.has(String(r.client_id)) && !told.has(String(r.client_id))).map((r) => r.client_id);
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
  const status = () => {
    const m = meta(), f = m.fail || {};
    return { uid: m.uid || null, lastPush: m.lastPush || null, lastPull: m.lastPull || null, backedUp: Object.keys(m.sigs || {}).length,
      needPull: !!m.needPull, pending: Object.keys(f).length, nextRetry: Object.values(f).reduce((a, x) => Math.min(a, x.next || Infinity), Infinity),
      deleteHold: m.deleteHold || 0, lastError: m.lastError || null, retryIn: retryAt ? Math.max(0, retryAt - Date.now()) : 0 };
  };
  // 실패한 세션을 지금 바로 다시 (설정의 "지금 백업하기"가 부른다)
  function retryNow() { const m = meta(); if (m.fail) { for (const id in m.fail) m.fail[id].next = 0; saveMeta(m); } return push(); }

  // 자동 올리기 (로그인 상태일 때만, 실패는 조용히)
  let timer = null, retryT = null, retryAt = 0, backoff = 0;
  // 실패하면 30초 → 1분 → 2분 … 최대 15분 뒤 다시. 성공하면 처음으로. 인터넷이 돌아오면 바로.
  function schedule(err) {
    if (err && ['off', 'guest'].includes(err.reason)) return;
    backoff = Math.min(15 * MIN, backoff ? backoff * 2 : 30 * 1000);
    clearTimeout(retryT); retryAt = Date.now() + backoff;
    retryT = setTimeout(() => { retryAt = 0; quietPush(); }, backoff);
  }
  function quietPush() {
    return push().then((r) => {
      if (r && r.failed) schedule(null); else { backoff = 0; clearTimeout(retryT); retryAt = 0; }
      return r;
    }).catch((e) => { schedule(e); });
  }
  function auto() {
    if (timer || typeof document === 'undefined') return;
    const quiet = () => quietPush();
    // 앱을 열면 먼저 다른 기기 기록을 합친다(새 것이 없으면 가볍게 끝남, 있으면 한 번 새로고침)
    setTimeout(() => afterLogin().catch(() => {}), 4000);
    timer = setInterval(quiet, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); });
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('online', () => { backoff = 0; setTimeout(() => (meta().needPull ? afterLogin() : push()).catch((e) => schedule(e)), 1500); });
    }
  }

  window.TGSYNC = { push, pull, afterLogin, forget, status, auto, retryNow, has: (id) => !!(meta().sigs || {})[id], _test: { strip, sigOf, hash, isHard, useIndexedDB(f) { idbOverride = f; } } };
  if (typeof window !== 'undefined' && window.TGAUTH && window.TGAUTH.ready() && !window.__tgNoAuto) auto();
})();
