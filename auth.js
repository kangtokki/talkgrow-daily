// 로그인 (Apple / Google) — window.TGAUTH. 2026-12-20, 10명 실사용 베타.
// index.html에 붙였다(v179): config.js 다음 auth.js → ai.js → tts.js → api.js → sync.js (모두 defer).
// (ai.js·api.js보다 먼저든 나중이든 상관없다 — 둘 다 TGAUTH가 있으면 이 클라이언트를 함께 쓴다).
//
// 흐름
//  - 로그인해야만 쓴다: 앱을 열면 gate()가 첫 화면 위에 로그인 화면을 덮는다(Apple/Google만, 닫기 없음).
//    서버 설정이 비어 있으면 게이트 없이 지금처럼 기기에서만 동작한다.
//  - 이미 익명 계정(AI 교정 등)이 있으면 그 계정에 Apple/Google을 "붙인다"(linkIdentity) → 같은 user id 그대로 정식 계정.
//  - 그 Apple/Google이 이미 다른 기기에서 만든 계정이면(identity_already_exists) 그 계정으로 로그인(signInWithOAuth)으로 바꾼다.
//  - 로그인 직후 TGSYNC.afterLogin()이 서버 기록을 내려받아 이 기기 기록과 합치고 올린 뒤 한 번 새로고침한다.
//  - 리다이렉트는 PKCE(?code=)라서 앱의 #home 같은 해시 주소와 섞이지 않는다.
// 운영자 준비: Supabase 대시보드 → Authentication → Providers에서 Google·Apple 켜기, URL Configuration에
//  https://kangtokki.github.io/talkgrow-daily/ 추가, Manual linking 켜기 (docs/beta-server.md).
(() => {
  const cfg = () => window.TG_CONFIG || {};
  const ready = () => { const c = cfg(); return !!(c.supabaseUrl && c.supabaseAnonKey && c.authEnabled !== false); };
  const DEBUG = typeof location !== 'undefined' && /[?&](debug|demo)\b/.test(location.search);
  const SB_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
  const STORAGE_KEY = DEBUG ? 'tgdaily-ai-debug' : 'tgdaily-ai'; // ai.js와 같은 키 = 같은 익명 계정
  const INTENT = 'tgdaily-auth-intent';
  const PROVIDERS = ['google', 'apple'];
  // 이용약관 버전 (terms.html의 '버전'과 같게). 약관을 바꾸면 이 값을 올린다 → 로그인한 사람에게 다시 동의를 받는다
  const TERMS_VER = '2026-12-21';
  const CONSENT_KEY = DEBUG ? 'tgdaily-terms-debug' : 'tgdaily-terms';
  const fail = (reason, extra) => Object.assign(new Error(reason), { reason }, extra || {});
  const listeners = new Set();
  const emit = (ev, u) => listeners.forEach((f) => { try { f(ev, u); } catch (e) {} });

  let sbP = null, injected = null;
  function client() {
    if (injected) return Promise.resolve(injected);
    if (!ready()) return Promise.reject(fail('off'));
    return sbP || (sbP = import(SB_URL).then((m) => {
      const sb = m.createClient(cfg().supabaseUrl, cfg().supabaseAnonKey, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: STORAGE_KEY },
      });
      sb.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT' || ev === 'USER_UPDATED') emit(ev, shape(s && s.user)); });
      return sb;
    }).catch((e) => { sbP = null; throw fail('offline', { cause: e }); }));
  }

  // 세션이 없으면 익명으로 하나 만든다 (AI 교정·서버 기능은 로그인 전에도 된다)
  let sessP = null;
  async function session(force) {
    if (force) sessP = null;
    return sessP || (sessP = (async () => {
      const sb = await client();
      let { data } = await sb.auth.getSession();
      if (force && data.session) { const r = await sb.auth.refreshSession(); if (r.data.session) data = r.data; }
      if (!data.session) {
        const r = await sb.auth.signInAnonymously();
        if (r.error || !r.data.session) throw fail('auth', { cause: r.error });
        data = r.data;
      }
      return data.session;
    })().catch((e) => { sessP = null; throw e.reason ? e : fail('offline', { cause: e }); }));
  }

  function shape(u) {
    if (!u) return null;
    const ids = (u.identities || []).map((i) => i.provider).filter((p) => PROVIDERS.includes(p));
    const md = u.user_metadata || {};
    return {
      id: u.id, guest: !!u.is_anonymous || !ids.length, providers: ids, provider: ids[0] || null,
      email: u.email || md.email || null, name: md.full_name || md.name || null,
    };
  }
  async function user() {
    if (!ready()) return null;
    try { const s = await session(); return shape(s.user); } catch (e) { return null; }
  }

  const redirectTo = () => location.origin + location.pathname; // 해시·쿼리 없이 (…/talkgrow-daily/)

  // 로그인 시작. 페이지가 Apple/Google로 넘어갔다가 돌아온다
  async function signIn(provider) {
    if (!PROVIDERS.includes(provider)) throw fail('provider');
    const sb = await client();
    const { data } = await sb.auth.getSession();
    const cur = data.session && data.session.user;
    try { sessionStorage.setItem(INTENT, JSON.stringify({ provider, from: cur && cur.is_anonymous ? 'link' : 'signin', hash: location.hash, ts: Date.now() })); } catch (e) {}
    const opts = { redirectTo: redirectTo(), queryParams: provider === 'google' ? { prompt: 'select_account' } : undefined };
    const r = cur && cur.is_anonymous
      ? await sb.auth.linkIdentity({ provider, options: opts })
      : await sb.auth.signInWithOAuth({ provider, options: opts });
    if (r.error) throw fail(/manual linking/i.test(r.error.message) ? 'linking_off' : 'auth', { cause: r.error });
    return true;
  }

  // 돌아왔을 때: 코드 교환은 supabase-js가 한다(detectSessionInUrl). 여기서는 오류 처리·주소 정리·동기화
  async function handleRedirect() {
    const q = new URLSearchParams(location.search);
    const h = new URLSearchParams(location.hash.replace(/^#/, ''));
    const err = q.get('error_code') || h.get('error_code') || q.get('error') || h.get('error');
    const had = q.has('code') || !!err;
    if (!had) return null;
    let intent = null;
    try { intent = JSON.parse(sessionStorage.getItem(INTENT) || 'null'); sessionStorage.removeItem(INTENT); } catch (e) {}
    const sb = await client();
    await sb.auth.getSession(); // PKCE 코드 교환이 끝날 때까지
    // 주소 정리: ?code=…&error… 를 지우고 원래 화면 해시로
    const clean = new URL(location.href);
    ['code', 'error', 'error_code', 'error_description', 'state'].forEach((k) => clean.searchParams.delete(k));
    const back = intent && intent.hash && !/error|access_token/.test(intent.hash) ? intent.hash : (/error|access_token/.test(location.hash) ? '#home' : location.hash);
    history.replaceState(null, '', clean.pathname + clean.search + back);
    if (err) {
      // 이 Apple/Google이 이미 다른 계정(다른 기기)에 붙어 있다 → 그 계정으로 로그인한다
      if (/identity_already_exists|already linked/i.test(err + (q.get('error_description') || h.get('error_description') || '')) && intent && intent.from === 'link') {
        try { sessionStorage.setItem(INTENT, JSON.stringify({ ...intent, from: 'switch' })); } catch (e) {}
        const r = await sb.auth.signInWithOAuth({ provider: intent.provider, options: { redirectTo: redirectTo() } });
        if (!r.error) return { switching: true };
      }
      emit('ERROR', { reason: err });
      return { error: err };
    }
    sessP = null;
    const u = await user();
    if (u && !u.guest) {
      emit('LOGIN', u);
      if (window.TGSYNC) await window.TGSYNC.afterLogin(u).catch((e) => emit('ERROR', { reason: 'sync', cause: e }));
    }
    return { user: u };
  }

  // 로그아웃. 이 기기 기록은 남긴다(clearLocal이면 지우고 새로고침). 다음부터는 새 익명 계정
  async function signOut({ clearLocal = false } = {}) {
    const sb = await client();
    if (window.TGSYNC) await window.TGSYNC.push().catch(() => {});
    await sb.auth.signOut();
    sessP = null;
    if (window.TGSYNC) window.TGSYNC.forget();
    if (clearLocal) await wipeLocal();
    return true;
  }
  async function wipeLocal() {
    const LS = DEBUG ? 'tgdaily-debug' : 'tgdaily-v1';
    try { localStorage.removeItem(LS); } catch (e) {}
    await new Promise((res) => { try { const r = indexedDB.deleteDatabase(DEBUG ? 'tgdaily-debug' : 'tgdaily'); r.onsuccess = r.onerror = r.onblocked = () => res(); } catch (e) { res(); } });
    location.reload();
  }

  // 원서읽기 녹음(<내 id>/<방 id>/파일)을 앱이 먼저 지운다. 서버의 계정 삭제는 아직 이 버킷을 모른다(20270101100000 적용 대기).
  // 못 지웠으면 계정도 지우지 않는다 — 계정이 먼저 사라지면 아무도 그 파일을 못 지운다
  async function wipeClubAudio(sb, uid) {
    const box = sb.storage.from('club-audio'), bad = (r) => { if (r.error) throw r.error; return r.data || []; };
    for (const d of bad(await box.list(uid, { limit: 1000 }))) {
      for (let n = 0; n < 20; n++) { // 지우고 다시 본다: 한 번에 1,000개까지만 보인다
        const files = bad(await box.list(uid + '/' + d.name, { limit: 1000 })).map((f) => `${uid}/${d.name}/${f.name}`);
        if (!files.length) break;
        if (!bad(await box.remove(files)).length) throw fail('failed');
      }
    }
  }

  // 계정 삭제 (서버 기록·파일 모두). 이 기기 기록은 clearLocal이면 같이 지운다
  async function deleteAccount({ clearLocal = false } = {}) {
    const s = await session();
    if (!s || s.user.is_anonymous) throw fail('guest');
    await wipeClubAudio(await client(), s.user.id).catch(() => { throw fail('offline'); });
    const r = await fetch(cfg().supabaseUrl.replace(/\/$/, '') + '/functions/v1/account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token, apikey: cfg().supabaseAnonKey },
      body: JSON.stringify({ action: 'delete', confirm: 'DELETE' }),
    }).catch(() => { throw fail('offline'); });
    if (!r.ok) throw fail('failed', { status: r.status });
    const sb = await client();
    await sb.auth.signOut().catch(() => {});
    sessP = null;
    if (window.TGSYNC) window.TGSYNC.forget();
    if (clearLocal) await wipeLocal();
    return true;
  }

  // ───────── 로그인 시트 (index.html 수정 없이 띄울 수 있는 자체 UI) ─────────
  const CSS = `
.tga-bg{position:fixed;inset:0;z-index:9999;background:rgba(17,24,39,.45);display:flex;align-items:flex-end;justify-content:center}
.tga{width:min(430px,100%);background:#FAF3E0;border:1.5px solid #111827;border-bottom:0;border-radius:24px 24px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom));font-family:"Plus Jakarta Sans",Pretendard,system-ui,sans-serif;color:#111827;box-shadow:0 -3px 0 #111827}
.tga h3{margin:0 0 4px;font-size:21px;font-weight:900;letter-spacing:-.02em}.tga p{margin:0 0 16px;font-size:13.5px;line-height:1.5;color:#565048;word-break:keep-all}
.tga .tga-b{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:52px;margin:0 0 10px;border-radius:999px;font-weight:700;font-size:16px;font-family:inherit;cursor:pointer;border:2px solid #111827;box-shadow:0 3px 0 #111827}
.tga .tga-b:active{transform:translateY(2px);box-shadow:0 1px 0 #111827}
.tga .tga-apple{background:#000;color:#fff}.tga .tga-google{background:#fff;color:#1f1f1f}
.tga .tga-b svg{width:20px;height:20px;flex:none}
.tga .tga-me{display:flex;align-items:center;gap:10px;background:#fff;border:1.5px solid #111827;border-radius:16px;padding:12px 14px;margin:0 0 12px;font-size:14px}
.tga .tga-me svg{width:28px;height:28px;flex:none}.tga .tga-me b{display:block;font-size:15px}.tga .tga-me small{color:#565048}
.tga .tga-l{display:block;width:100%;background:none;border:0;padding:10px;font-weight:600;font-size:13.5px;font-family:inherit;color:#565048;text-decoration:underline;cursor:pointer}
.tga .tga-l.danger{color:#C2551A}.tga .tga-x{float:right;background:#fff;border:1.5px solid #111827;border-radius:50%;width:34px;height:34px;font-size:16px;cursor:pointer}
.tga .tga-msg{min-height:18px;font-size:12.5px;color:#C2551A;text-align:center;margin:4px 0 0}
.tgg{position:fixed;inset:0;z-index:10000;background:#2453D6;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;font-family:"Plus Jakarta Sans",Pretendard,system-ui,sans-serif;color:#fff;overflow:hidden}
.tgg .tgg-top{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:40px 24px 0;width:100%}
.tgg .tgg-logo{height:44px;width:auto}
.tgg .tgg-bun{height:min(36vh,300px);width:auto;filter:drop-shadow(0 10px 18px rgba(17,24,39,.28))}
.tgg h1{margin:0;font-size:28px;font-weight:900;letter-spacing:-.02em;text-align:center}.tgg h1 em{font-style:normal;color:#C8FF3D}
.tgg,.tgg *{box-sizing:border-box}.tgg .tgg-bot{width:min(430px,100%);padding:0 20px calc(22px + env(safe-area-inset-bottom))}
.tgg .tga-b{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:54px;margin:0 0 10px;border-radius:999px;font-weight:700;font-size:16px;font-family:inherit;cursor:pointer;border:2px solid #111827;box-shadow:0 3px 0 #111827}
.tgg .tga-b:active{transform:translateY(2px);box-shadow:0 1px 0 #111827}.tgg .tga-b:disabled{opacity:.6}
.tgg .tga-apple{background:#000;color:#fff}.tgg .tga-google{background:#fff;color:#1f1f1f}.tgg .tga-b svg{width:20px;height:20px;flex:none}
.tgg .tgg-msg{min-height:18px;margin:2px 0 6px;font-size:13px;color:#C8FF3D;text-align:center}
.tgg .tgg-fine{margin:6px 0 0;font-size:11.5px;line-height:1.5;color:rgba(255,255,255,.72);text-align:center;word-break:keep-all}.tgg .tgg-fine a{color:#fff}
.tgg .tgg-agree{display:flex;align-items:flex-start;gap:10px;margin:0 0 12px;padding:12px 14px;background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.35);border-radius:16px;font-size:13px;line-height:1.45;color:#fff;cursor:pointer;word-break:keep-all;text-align:left}
.tgg .tgg-agree input{flex:none;width:20px;height:20px;margin:0;accent-color:#C8FF3D;cursor:pointer}.tgg .tgg-agree a{color:#C8FF3D;font-weight:700}
.tgg .tgg-sub{margin:0;max-width:330px;font-size:14px;line-height:1.55;color:rgba(255,255,255,.85);text-align:center;word-break:keep-all}
.tga .tga-docs{margin:6px 0 0;text-align:center;font-size:12px;color:#565048}.tga .tga-docs a{color:#565048}
@media (max-height:620px){.tgg .tgg-bun{height:26vh}.tgg .tgg-top{gap:12px;padding-top:24px}}`;
  const SHOW_APPLE = false; // Supabase에서 Apple을 켜면 true로. 꺼져 있을 때 누르면 오류가 나서 단추를 숨긴다
  const APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.6c-.02-2.24 1.83-3.32 1.91-3.37-1.04-1.52-2.66-1.73-3.24-1.75-1.38-.14-2.69.81-3.39.81-.7 0-1.78-.79-2.92-.77-1.5.02-2.89.87-3.66 2.22-1.56 2.71-.4 6.72 1.12 8.92.74 1.07 1.63 2.28 2.8 2.24 1.12-.05 1.55-.73 2.9-.73 1.36 0 1.74.73 2.92.7 1.21-.02 1.98-1.09 2.71-2.17.86-1.25 1.21-2.46 1.23-2.52-.03-.01-2.36-.91-2.38-3.58zM14.14 6.03c.62-.75 1.04-1.79.92-2.83-.89.04-1.98.6-2.62 1.35-.57.66-1.08 1.72-.94 2.74 1 .08 2.01-.51 2.64-1.26z"/></svg>';
  const GOOGLE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  async function openSheet() {
    if (!document.getElementById('tga-css')) { const s = el('style'); s.id = 'tga-css'; s.textContent = CSS; document.head.append(s); }
    document.querySelectorAll('.tga-bg').forEach((x) => x.remove());
    const bg = el('div', 'tga-bg'), box = el('div', 'tga');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', '로그인');
    const close = () => bg.remove();
    bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
    const x = el('button', 'tga-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', '닫기'); x.onclick = close;
    const msg = el('p', 'tga-msg');
    box.append(x);
    const u = ready() ? await user() : null;
    if (!ready()) {
      box.append(el('h3', null, '로그인 준비 중'), el('p', null, '서버 설정이 아직 없어. 기록은 이 기기에 그대로 저장돼.'));
    } else if (u && !u.guest) {
      box.append(el('h3', null, '내 계정'));
      const me = el('div', 'tga-me'); me.innerHTML = u.provider === 'apple' ? APPLE : GOOGLE;
      const t = el('div'); t.append(el('b', null, u.name || u.email || '로그인됨'), el('small', null, (u.provider === 'apple' ? 'Apple' : 'Google') + ' 계정 · 기록이 자동으로 백업돼'));
      me.append(t); box.append(me);
      const sync = el('button', 'tga-b tga-google', '지금 백업하기'); sync.type = 'button';
      sync.onclick = async () => { sync.disabled = true; msg.textContent = '백업하는 중…'; try { const S = window.TGSYNC; const r = await (S.retryNow ? S.retryNow() : S.push()); msg.textContent = r.failed ? `기록 ${r.sessions}개 중 ${r.failed}개는 아직 못 올렸어 · 자동으로 다시 할게` : r.deleteHold ? `백업 완료 · 기록 ${r.sessions}개 (기기 기록이 많이 비어 서버 기록은 그대로 뒀어)` : `백업 완료 · 기록 ${r.sessions}개`; } catch (e) { msg.textContent = e && e.reason === 'offline' ? '인터넷이 연결되면 자동으로 백업할게' : '백업 실패 · 잠시 뒤 자동으로 다시 할게'; } sync.disabled = false; };
      const out = el('button', 'tga-l', '로그아웃 (이 기기 기록은 남아)'); out.type = 'button';
      out.onclick = async () => { await signOut(); close(); location.reload(); };
      const del = el('button', 'tga-l danger', '계정 삭제'); del.type = 'button';
      del.onclick = async () => {
        if (!confirm('서버에 있는 내 기록·녹음·사진과 계정을 모두 지울까? 되돌릴 수 없어.')) return;
        const wipe = confirm('이 기기에 있는 기록도 같이 지울까?\n확인 = 같이 지우기 · 취소 = 이 기기엔 남기기');
        msg.textContent = '지우는 중…';
        try { await deleteAccount({ clearLocal: wipe }); if (!wipe) { close(); location.reload(); } } catch (e) { msg.textContent = '삭제 실패 · 잠시 뒤 다시'; }
      };
      const exp = el('button', 'tga-l', '내 데이터 내려받기 (서버에 있는 기록·녹음·사진 목록)'); exp.type = 'button';
      exp.onclick = async () => { exp.disabled = true; msg.textContent = '모으는 중…'; try { const r = await exportData(); msg.textContent = r.cancelled ? '' : `내려받기 준비 완료 · 파일 링크 ${r.files}개 (7일 동안 열림)`; } catch (e) { msg.textContent = e && e.reason === 'offline' ? '인터넷 연결을 확인해 줘' : '내려받기 실패 · 잠시 뒤 다시'; } exp.disabled = false; };
      const docs = el('p', 'tga-docs'); const t1 = el('a', null, '이용약관'); t1.href = 'terms.html'; const t2 = el('a', null, '개인정보 처리방침'); t2.href = 'privacy.html'; docs.append(t1, ' · ', t2);
      box.append(sync, msg, exp, out, del, docs);
    } else {
      box.append(el('h3', null, '로그인'), el('p', null, '폰을 바꿔도 당근·연속 그대로'));
      const a = el('button', 'tga-b tga-apple'); a.type = 'button'; a.innerHTML = APPLE; a.append('Apple로 계속하기');
      const g = el('button', 'tga-b tga-google'); g.type = 'button'; g.innerHTML = GOOGLE; g.append('Google로 계속하기');
      const go = (p) => async () => { msg.textContent = ''; try { await signIn(p); } catch (e) { msg.textContent = e.reason === 'linking_off' ? '서버에서 계정 연결이 꺼져 있어 (운영자 설정)' : e.reason === 'offline' ? '인터넷 연결을 확인해 줘' : '로그인을 시작하지 못했어'; } };
      a.onclick = go('apple'); g.onclick = go('google');
      if (SHOW_APPLE) box.append(a); box.append(g, msg);
    }
    bg.append(box); document.body.append(bg);
    (box.querySelector('.tga-b') || x).focus();
    return close;
  }


  // ───────── 로그인 게이트: 로그인해야만 앱을 쓴다 ─────────
  // 서버 설정(config.js)이 비어 있으면 게이트를 띄우지 않는다(지금처럼 기기에서만 동작).
  // 저장된 정식 계정 세션이 있으면(오프라인이어도) 바로 통과. 없으면 첫 화면 위에 로그인 화면을 덮는다(닫기 없음).
  // ───────── 약관·만 14세 동의 ─────────
  // 기기에 {ver, at, synced}를 남기고, 로그인한 뒤 서버(profiles)에도 기록한다(accept_terms). 서버 기록이 실패하면 다음에 다시
  const consent = () => { try { return JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null'); } catch (e) { return null; } };
  const hasConsent = () => { const c = consent(); return !!(c && c.ver === TERMS_VER); };
  function setConsent(synced) {
    const c = consent();
    const v = { ver: TERMS_VER, at: (c && c.ver === TERMS_VER && c.at) || new Date().toISOString(), synced: !!synced };
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(v)); } catch (e) {}
    return v;
  }
  async function syncConsent() {
    const c = consent();
    if (!c || c.ver !== TERMS_VER || c.synced || !ready()) return false;
    try {
      const u = await user(); if (!u || u.guest) return false;
      const sb = await client(); const r = await sb.rpc('accept_terms', { p_ver: TERMS_VER });
      if (r.error) return false;
      setConsent(true); return true;
    } catch (e) { return false; }
  }
  function consentRow(onChange) {
    const lab = el('label', 'tgg-agree');
    const cb = el('input'); cb.type = 'checkbox'; cb.checked = hasConsent();
    const tx = el('span'); tx.append('만 14세 이상이고 ');
    const a1 = el('a', null, '이용약관'); a1.href = 'terms.html'; a1.target = '_blank'; a1.rel = 'noopener';
    const a2 = el('a', null, '개인정보 처리방침'); a2.href = 'privacy.html'; a2.target = '_blank'; a2.rel = 'noopener';
    tx.append(a1, '과 ', a2, '에 동의해');
    cb.onchange = () => onChange(cb.checked);
    lab.append(cb, tx); lab._cb = cb;
    return lab;
  }

  // ───────── 내 데이터 내려받기 ─────────
  // 서버에 있는 내 기록(my_export)과 녹음·사진 내려받기 링크(7일)를 JSON 파일 하나로 저장한다
  async function exportData() {
    const u = await user(); if (!u || u.guest) throw fail('guest');
    const sb = await client();
    const r = await sb.rpc('my_export'); if (r.error) throw fail('failed', { cause: r.error });
    const data = r.data || {};
    const files = Array.isArray(data.files) ? data.files : [];
    if (!data.bookClub) { // 서버의 my_export가 원서읽기를 알기 전까지는 앱이 내 글만 더한다
      const c = await sb.rpc('club_get', { p_club: null }); if (c.error) throw fail('failed', { cause: c.error }); // 빠진 채로 주지 않는다
      data.bookClub = ((c.data && c.data.entries) || []).filter((e) => e.user_id === u.id).map(({ user_id, clapped, ...e }) => e);
      data.bookClub.forEach((e) => { if (e.audio_path) files.push({ bucket: 'club-audio', path: e.audio_path }); });
    }
    const byBucket = {};
    files.forEach((f) => { if (f && f.bucket && f.path) (byBucket[f.bucket] = byBucket[f.bucket] || []).push(f.path); });
    const links = [];
    for (const b of Object.keys(byBucket)) {
      for (let i = 0; i < byBucket[b].length; i += 100) {
        const s = await sb.storage.from(b).createSignedUrls(byBucket[b].slice(i, i + 100), 7 * 24 * 3600);
        (s.data || []).forEach((x) => { if (x && x.signedUrl) links.push({ bucket: b, path: x.path, url: x.signedUrl }); });
      }
    }
    data.files = links;
    data.note = '녹음·사진 링크(url)는 7일 동안 열려. 다시 받으려면 앱에서 내 데이터 내려받기를 한 번 더 눌러 줘.';
    const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const name = `talkygrow-my-data-${day}.json`;
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'TalkyGrow 내 데이터' }); return { files: links.length, shared: true }; }
    } catch (e) { if (e && e.name === 'AbortError') return { files: links.length, cancelled: true }; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    return { files: links.length };
  }

  function storedLogin() {
    try { const j = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); const u = j && (j.user || (j.currentSession && j.currentSession.user)); return !!(u && !u.is_anonymous); } catch (e) { return false; }
  }
  let gateEl = null;
  function closeGate() { if (gateEl) { gateEl.remove(); gateEl = null; document.documentElement.style.overflow = ''; } }
  function showGate(state) {
    if (!document.getElementById('tga-css')) { const s = el('style'); s.id = 'tga-css'; s.textContent = CSS; document.head.append(s); }
    if (!gateEl) {
      gateEl = el('div', 'tgg'); gateEl.setAttribute('role', 'dialog'); gateEl.setAttribute('aria-modal', 'true'); gateEl.setAttribute('aria-label', 'TalkyGrow 로그인');
      const top = el('div', 'tgg-top');
      const logo = el('img', 'tgg-logo'); logo.src = 'assets/v2/logo.svg'; logo.alt = 'TalkyGrow';
      const bun = el('img', 'tgg-bun'); bun.src = 'assets/v2/full1.webp'; bun.alt = '';
      const h = el('h1'); h.append('Talk More, '); const em = el('em', null, 'Grow More.'); h.append(em);
      top.append(logo, bun, h);
      const bot = el('div', 'tgg-bot');
      const a = el('button', 'tga-b tga-apple'); a.type = 'button'; a.innerHTML = APPLE; a.append('Apple로 시작하기');
      const g = el('button', 'tga-b tga-google'); g.type = 'button'; g.innerHTML = GOOGLE; g.append('Google로 시작하기');
      const msg = el('p', 'tgg-msg');
      const agree = consentRow((on) => { a.disabled = g.disabled = !on; if (on) setConsent(false); else try { localStorage.removeItem(CONSENT_KEY); } catch (e) {} });
      a.disabled = g.disabled = !agree._cb.checked;
      const go = (p) => async () => {
        if (!agree._cb.checked) { msg.textContent = '먼저 동의에 체크해 줘'; return; }
        a.disabled = g.disabled = true; msg.textContent = '';
        try { await signIn(p); } catch (e) {
          a.disabled = g.disabled = false;
          msg.textContent = e.reason === 'offline' ? '인터넷 연결을 확인해 줘' : e.reason === 'linking_off' ? '로그인 설정이 아직 안 됐어 (운영자 확인)' : '로그인을 시작하지 못했어. 다시 눌러 줘';
        }
      };
      a.onclick = go('apple'); g.onclick = go('google');
      bot.append(agree, msg); if (SHOW_APPLE) bot.append(a); bot.append(g);
      gateEl.append(top, bot);
      gateEl._msg = msg; gateEl._btns = [a, g]; gateEl._agree = agree;
      (document.body || document.documentElement).append(gateEl);
      document.documentElement.style.overflow = 'hidden';
    }
    const on = () => !gateEl._agree || gateEl._agree._cb.checked;
    if (state === 'busy') { gateEl._msg.textContent = '로그인하는 중…'; gateEl._btns.forEach((b) => (b.disabled = true)); }
    else if (state && state.error) { gateEl._msg.textContent = state.error; gateEl._btns.forEach((b) => (b.disabled = !on())); }
    return gateEl;
  }
  // 이미 로그인했는데 이번 버전 약관에 동의하지 않은 사람(예전 사용자·약관 변경): 동의 화면만 띄운다
  function showConsentGate() {
    return new Promise((resolve) => {
      if (!document.getElementById('tga-css')) { const s = el('style'); s.id = 'tga-css'; s.textContent = CSS; document.head.append(s); }
      closeGate();
      gateEl = el('div', 'tgg'); gateEl.setAttribute('role', 'dialog'); gateEl.setAttribute('aria-modal', 'true'); gateEl.setAttribute('aria-label', '약관 동의');
      const top = el('div', 'tgg-top');
      const bun = el('img', 'tgg-bun'); bun.src = 'assets/v2/full1.webp'; bun.alt = '';
      const h = el('h1', null, '약관이 새로 생겼어');
      const p = el('p', 'tgg-sub', '서로 존중하는 공간을 위해 욕설·괴롭힘·부적절한 글은 올릴 수 없어. 불쾌한 글은 신고·차단할 수 있어.');
      top.append(bun, h, p);
      const bot = el('div', 'tgg-bot'); const msg = el('p', 'tgg-msg');
      const ok = el('button', 'tga-b tga-google', '동의하고 계속하기'); ok.type = 'button';
      const agree = consentRow((on) => { ok.disabled = !on; });
      ok.disabled = !agree._cb.checked;
      ok.onclick = async () => { setConsent(false); ok.disabled = true; await syncConsent(); closeGate(); resolve(true); };
      bot.append(agree, msg, ok);
      gateEl.append(top, bot);
      (document.body || document.documentElement).append(gateEl);
      document.documentElement.style.overflow = 'hidden';
    });
  }
  // 앱을 열 때 한 번. 로그인 상태면 true
  async function gate() {
    if (!ready() || typeof document === 'undefined') return true;
    const returning = /[?&](code|error)=/.test(location.search) || /error_code=/.test(location.hash);
    if (!storedLogin() || returning) showGate(returning ? 'busy' : null);
    try {
      if (returning) {
        const r = await handleRedirect();
        if (r && r.switching) return false; // 다른 계정으로 다시 넘어가는 중
        if (r && r.error) { showGate({ error: '로그인을 마치지 못했어. 다시 눌러 줘' }); return false; }
      }
      const u = await user();
      if (u && !u.guest) {
        closeGate();
        if (!hasConsent()) await showConsentGate(); else syncConsent();
        emit('GATE_OK', u);
        return true;
      }
      showGate(null); return false;
    } catch (e) {
      // 오프라인 등으로 확인을 못 했을 때: 저장된 정식 로그인이 있으면 그대로 쓰게 둔다
      if (storedLogin() && !returning) { closeGate(); if (!hasConsent()) await showConsentGate(); return true; }
      showGate({ error: '인터넷 연결을 확인해 줘' }); return false;
    }
  }
  window.TGAUTH = {
    ready, client, session, user, signIn, signOut, deleteAccount, openSheet, handleRedirect, gate, exportData,
    icons: { apple: APPLE, google: GOOGLE }, apple: SHOW_APPLE,
    terms: { version: TERMS_VER, accepted: hasConsent, accept: () => { setConsent(false); return syncConsent(); } },
    onChange: (f) => { listeners.add(f); return () => listeners.delete(f); },
    _test: { shape, storedLogin, consent, hasConsent, syncConsent, inject(sb) { injected = sb; sessP = null; } },
  };
  // 앱을 열면 바로 게이트 (로그인에서 돌아온 경우도 여기서 처리). 테스트에서는 window.__tgNoGate로 끈다
  if (typeof document !== 'undefined' && ready() && !window.__tgNoGate) {
    const run = () => gate().catch(() => {});
    if (document.body) run(); else document.addEventListener('DOMContentLoaded', run, { once: true });
  }
})();
