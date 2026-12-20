// 서버 읽어주기 (Supabase Edge Function `tts-proxy` → OpenAI TTS). 키는 서버에만 있다.
// TGTTS.get(text, 'f'|'m') → mp3 blob URL. 실패하면 {reason}으로 던지고, 앱은 기기 목소리(speechSynthesis)로 읽는다.
// 한 번 받은 문장은 이 기기에도 담아 둔다 (Cache 'tgdaily-voice', sw.js가 버전을 올려도 안 지우는 캐시). 다시 들을 때는 서버를 부르지 않는다.
// 끄기: config.js ttsEnabled:false. 서버 주소·키가 비어 있어도 꺼진다.
(() => {
  const cfg = () => window.TG_CONFIG || {};
  const ready = () => { const c = cfg(); return c.ttsEnabled !== false && !!(c.supabaseUrl && c.supabaseAnonKey); };
  const CACHE = 'tgdaily-voice', MAX = 600, TIMEOUT = 10000;
  const fail = (reason) => Object.assign(new Error(reason), { reason });
  const norm = (t) => String(t || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  const mem = new Map();      // 'f|문장' → blob URL (이번 실행 동안)
  const pending = new Map();  // 같은 문장을 동시에 두 번 부르지 않는다
  let downUntil = 0, downWhy = '';

  async function sha(s) {
    try {
      const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
    } catch (e) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return 'x' + (h >>> 0).toString(36) + s.length; }
  }
  const keyUrl = async (g, t) => new URL(`__tts/${g}/${await sha(g + '\n' + t)}.mp3`, location.href).href;

  async function token() {
    if (window.TGAUTH && window.TGAUTH.ready && window.TGAUTH.ready()) return (await window.TGAUTH.session()).access_token;
    if (window.TGAI && window.TGAI.session && window.TGAI.ready && window.TGAI.ready()) return (await window.TGAI.session()).access_token;
    throw fail('off');
  }

  async function fromServer(g, t, retried) {
    if (!navigator.onLine) throw fail('offline');
    let tok;
    try { tok = await token(); } catch (e) { throw e.reason ? e : fail('auth'); }
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), TIMEOUT);
    let r;
    try {
      r = await fetch(cfg().supabaseUrl.replace(/\/$/, '') + '/functions/v1/tts-proxy', {
        method: 'POST', signal: ctl.signal,
        headers: { Authorization: 'Bearer ' + tok, apikey: cfg().supabaseAnonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: t, voice: g }),
      });
    } catch (e) { throw fail(e.name === 'AbortError' ? 'timeout' : 'offline'); }
    finally { clearTimeout(timer); }
    if (r.status === 401 && !retried) {
      try { if (window.TGAUTH && window.TGAUTH.ready()) await window.TGAUTH.session(true); else if (window.TGAI) await window.TGAI.session(true); } catch (e) {}
      return fromServer(g, t, true);
    }
    if (!r.ok) { let why = 'tts'; try { why = (await r.json()).reason || why; } catch (e) {} throw fail(why); }
    const blob = await r.blob();
    if (!blob.size) throw fail('tts');
    return blob;
  }

  async function get(text, g) {
    g = g === 'm' ? 'm' : 'f';
    const t = norm(text);
    if (!t || !/[A-Za-z]/.test(t)) throw fail('bad_input');
    if (t.length > MAX) throw fail('too_long');
    const k = g + '|' + t;
    if (mem.has(k)) return mem.get(k);
    if (pending.has(k)) return pending.get(k);
    const p = (async () => {
      const url = await keyUrl(g, t);
      // 1. 이 기기에 담아 둔 것
      try {
        const c = await caches.open(CACHE), hit = await c.match(url);
        if (hit) { const u = URL.createObjectURL(await hit.blob()); mem.set(k, u); return u; }
      } catch (e) {}
      // 2. 서버 (같은 문장은 서버 Storage 캐시에서 나와서 과금되지 않는다)
      if (!ready()) throw fail('off');
      if (Date.now() < downUntil) throw fail(downWhy);
      let blob;
      try { blob = await fromServer(g, t); }
      catch (e) {
        // 잠깐 쉬었다가 다시 시도: 오늘 상한이면 1시간, 서버 바쁨·오류는 1분. 그동안은 바로 기기 목소리로
        const r = e.reason || 'tts';
        if (r === 'limit' || r === 'month') { downUntil = Date.now() + (r === 'month' ? 6 : 1) * 3600e3; downWhy = r; }
        else if (r !== 'bad_input' && r !== 'too_long') { downUntil = Date.now() + 60e3; downWhy = r; }
        throw e;
      }
      try { const c = await caches.open(CACHE); await c.put(url, new Response(blob, { headers: { 'Content-Type': 'audio/mpeg' } })); } catch (e) {}
      const u = URL.createObjectURL(blob); mem.set(k, u); return u;
    })().finally(() => pending.delete(k));
    pending.set(k, p);
    return p;
  }

  window.TGTTS = { ready, get, _reset: () => { mem.clear(); downUntil = 0; } };
})();
