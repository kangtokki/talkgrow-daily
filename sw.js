// 앱 파일을 캐시해서 오프라인에서도 열리게 해요. 앱을 고치면 VERSION 숫자를 올리세요.
const VERSION = 'tgdaily-v137';
// 읽어주기 MP3(assets/voice/)는 처음부터 받지 않고, 한 번 재생한 파일만 따로 캐시해요 (수정 요청 04 7.1). 파일 이름이 문장 해시라 VERSION이 바뀌어도 지우지 않아요
const VOICE = 'tgdaily-voice';
const FILES = ['./', './index.html', './questions.js', './items.js', './costumes.js', './cards.js', './coach-rules.js', './phrases.js', './banners.js', './social.js', './privacy.html', './config.js', './ai.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './logo-wordmark.png', './logo-full.png', './assets/brand-logo.png', './assets/rabbit/base.webp', './assets/rabbit/run-sheet.webp', './assets/rabbit/seereal.png', './assets/calendar/carrot-vivid.png', './assets/calendar/whip-vivid.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== VOICE).map(k => caches.delete(k))))); self.clients.claim(); });
// 오디오 태그는 Range 요청을 보내서, 캐시한 전체 파일에서 필요한 부분을 잘라 206으로 돌려준다
async function voiceResp(req) {
  const c = await caches.open(VOICE);
  let r = await c.match(req.url);
  if (!r) { r = await fetch(req.url); if (r.status !== 200) return r; await c.put(req.url, r.clone()); }
  const range = req.headers.get('range');
  if (!range) return r;
  const buf = await r.arrayBuffer(), size = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const s = m[1] ? +m[1] : 0, e = Math.min(m[2] ? +m[2] : size - 1, size - 1);
  return new Response(buf.slice(s, e + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Range': `bytes ${s}-${e}/${size}`, 'Content-Length': String(e - s + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // 자연스러운 목소리 모델(약 90MB)은 브라우저 라이브러리가 따로 캐시한다. 여기서 또 담지 않는다
  if (/huggingface\.co$|hf\.co$/.test(u.hostname) || /\.onnx$/.test(u.pathname)) return;
  // AI 교정 서버(Supabase) 요청은 캐시하지 않는다 (수정 요청 06 3.4)
  if (/\.supabase\.(co|in)$/.test(u.hostname)) return;
  if (u.origin === location.origin && u.pathname.includes('/assets/voice/') && u.pathname.endsWith('.mp3')) { e.respondWith(voiceResp(e.request)); return; }
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)).catch(()=>{}); return r; }).catch(() => caches.match(e.request)));
});
