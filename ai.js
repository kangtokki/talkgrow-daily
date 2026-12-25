// 수정 요청 06 3.4: 서버 AI 교정. 로그인 없이 익명 계정으로 하루 1회.
// 보내는 것: 받아쓰기 글자, 질문, 카테고리, 답변 시간. 녹음 파일과 기록은 보내지 않는다.
// 서버가 안 되면 앱은 기기 안 코치로 그대로 동작한다 (실패는 모두 {reason}으로 알려 준다).
(() => {
  const cfg = () => window.TG_CONFIG || {};
  const ready = () => { const c = cfg(); return !!(c.aiEnabled && c.supabaseUrl && c.supabaseAnonKey); };
  const DEBUG = new URLSearchParams(location.search).has('debug');
  const SB_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
  const day = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  const fail = (reason, extra) => Object.assign(new Error(reason), { reason }, extra || {});

  // Supabase JS는 CDN에서, 처음 필요할 때 한 번만 불러온다
  let sbP = null;
  function client() {
    if (!ready()) return Promise.reject(fail('off'));
    // auth.js(로그인)가 있으면 그 클라이언트 하나만 쓴다 (같은 계정·토큰 갱신 충돌 방지)
    if (window.TGAUTH && window.TGAUTH.ready()) return window.TGAUTH.client();
    return sbP || (sbP = import(SB_URL).then((m) => m.createClient(cfg().supabaseUrl, cfg().supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: DEBUG ? 'tgdaily-ai-debug' : 'tgdaily-ai' },
    })).catch((e) => { sbP = null; throw fail('offline', { cause: e }); }));
  }
  // 익명 로그인 (2.1). 이미 있으면 그대로 쓴다
  let sessP = null;
  async function session(force) {
    if (window.TGAUTH && window.TGAUTH.ready()) return window.TGAUTH.session(force);
    if (force) sessP = null;
    return sessP || (sessP = (async () => {
      const sb = await client();
      let { data } = await sb.auth.getSession();
      if (force || !data.session) {
        if (force && data.session) { const r = await sb.auth.refreshSession(); data = r.data; }
        if (!data.session) {
          const r = await sb.auth.signInAnonymously();
          if (r.error || !r.data.session) throw fail('auth', { cause: r.error });
          data = r.data;
        }
      }
      return data.session;
    })().catch((e) => { sessP = null; throw e.reason ? e : fail('offline', { cause: e }); }));
  }
  // 오늘 남은 횟수 {free, bonus, left}. 모르면 null
  async function remaining() {
    if (!ready()) return null;
    try {
      const s = await session(), sb = await client(), free = cfg().freePerDay || 1;
      const { data, error } = await sb.from('ai_usage').select('free_used,bonus').eq('user_id', s.user.id).eq('day', day()).limit(1);
      if (error) return null;
      const row = (data && data[0]) || { free_used: 0, bonus: 0 };
      const f = Math.max(0, free - row.free_used);
      return { free: f, bonus: row.bonus, left: f + row.bonus };
    } catch (e) { return null; }
  }
  // AI 교정 한 번. 성공하면 {corrected, translations, items, phrases, praise}, 실패하면 {reason}을 던진다
  // reason: limit(오늘 다 씀) busy(서버 바쁨) ai(결과가 깨짐) offline timeout auth too_long off
  async function ask(input, retried) {
    if (!ready()) throw fail('off');
    if (!navigator.onLine) throw fail('offline');
    const s = await session(retried);
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    let r;
    try {
      r = await fetch(cfg().supabaseUrl.replace(/\/$/, '') + '/functions/v1/correct', {
        method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token, apikey: cfg().supabaseAnonKey },
        body: JSON.stringify({ text: String(input.text || '').slice(0, 2500), question: input.question || '', category: input.category || '', mode: input.mode === 180 ? 180 : input.mode >= 120 ? 120 : input.mode >= 90 ? 90 : 60 }),
      });
    } catch (e) { throw fail(e.name === 'AbortError' ? 'timeout' : 'offline'); }
    finally { clearTimeout(timer); }
    let j = null;
    try { j = await r.json(); } catch (e) {}
    if (r.ok && j && j.result) return Array.isArray(j.usedExpressions) ? Object.assign({}, j.result, { usedExpressions: j.usedExpressions }) : j.result;
    if (r.status === 401 && !retried) return ask(input, true);
    const reason = (j && j.reason) || (r.status === 429 ? 'limit' : r.status === 503 ? 'busy' : 'ai');
    throw fail(reason === 'bad_input' ? 'ai' : reason, { status: r.status });
  }
  // coach 함수 한 번 (docs/coach-api.md). mode: 'feedback' | 'translate' | 'revise'
  //  TGAI.coach('feedback',  {originalText, question?, tone?})                     → {corrected, changes, diff, translation, usedExpressions:[{id,text}]} (AI 교정 1회 차감 · 당근밭 표현 자동 used)
  //  TGAI.coach('translate', {originalText})                                       → {translation}                             (하루 30번)
  //  TGAI.coach('revise',    {originalText, correctedText, userRequest, tone?})    → {corrected, changes, diff, translation, note} (하루 10번)
  // 실패하면 {reason}을 던진다: limit busy ai offline timeout auth too_long request_too_long bad_input off
  async function coach(mode, input, retried) {
    if (!ready()) throw fail('off');
    if (!navigator.onLine) throw fail('offline');
    const s = await session(retried);
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 18000);
    const body = { mode, originalText: String((input && input.originalText) || '').slice(0, 2500) };
    ['correctedText', 'userRequest', 'tone', 'question'].forEach((k) => { if (input && input[k]) body[k] = String(input[k]); });
    let r;
    try {
      r = await fetch(cfg().supabaseUrl.replace(/\/$/, '') + '/functions/v1/coach', {
        method: 'POST', signal: ctl.signal,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + s.access_token, apikey: cfg().supabaseAnonKey },
        body: JSON.stringify(body),
      });
    } catch (e) { throw fail(e.name === 'AbortError' ? 'timeout' : 'offline'); }
    finally { clearTimeout(timer); }
    let j = null;
    try { j = await r.json(); } catch (e) {}
    if (r.ok && j && j.result) return Array.isArray(j.usedExpressions) ? Object.assign({}, j.result, { usedExpressions: j.usedExpressions }) : j.result;
    if (r.status === 401 && !retried) return coach(mode, input, true);
    throw fail((j && j.reason) || (r.status === 429 ? 'limit' : r.status === 503 ? 'busy' : 'ai'), { status: r.status });
  }
  // 오늘 번역·재교정 쓴 횟수 {translate, revise}. 모르면 null
  async function coachToday() {
    if (!ready()) return null;
    try { const sb = await client(); await session(); const { data, error } = await sb.rpc('my_coach_today'); return error ? null : data; } catch (e) { return null; }
  }
  // 앱을 열면 조용히 익명 계정을 만들어 둔다 (처음 누를 때 기다리지 않게)
  function warm() { if (ready()) session().catch(() => {}); }
  // client·session은 api.js(베타 서버 모듈)가 같은 익명 계정을 함께 쓰려고 쓴다
  window.TGAI = { ready, warm, remaining, ask, coach, coachToday, day, client, session };
  if (ready()) { if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500); }
})();
