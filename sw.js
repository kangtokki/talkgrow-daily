// 앱 파일을 캐시해서 오프라인에서도 열리게 해요. 앱을 고치면 VERSION 숫자를 올리세요.
const VERSION = 'tgdaily-v275-r4';
// 읽어주기 MP3(assets/voice/)는 처음부터 받지 않고, 한 번 재생한 파일만 따로 캐시해요 (수정 요청 04 7.1). 파일 이름이 문장 해시라 VERSION이 바뀌어도 지우지 않아요
const VOICE = 'tgdaily-voice';
const FILES = ['./', './index.html', './redesign.css', './redesign.js', './assets/v2/toki1.webp', './assets/v2/toki2.webp', './assets/v2/toki3.webp', './assets/v2/toki4.webp', './assets/v2/full1.webp', './assets/v2/full4.webp', './assets/v2/faces3.webp', './assets/v2/seereal.webp', './assets/v2/bowl.webp', './assets/v2/carrot-btn.svg', './assets/v2/ears.svg', './assets/v2/logo.svg', './assets/v2/coil.svg', './questions.js', './items.js', './costumes.js', './cards.js', './coach-rules.js', './phrases.js', './dict.js', './dict/opic.js', './dict/phrasal.js', './dict/work.js', './dict/feel.js', './dict/idiom.js', './dict/flow.js', './dict/ask.js', './dict/daily.js', './dict/past.js', './dict/mood.js', './dict/drama.js', './dict/life.js', './dict/hobby.js', './banners.js', './social.js', './sfx.js', './privacy.html', './config.js', './ai.js', './tts.js','./auth.js','./api.js','./sync.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './logo-wordmark.png', './logo-full.png', './assets/brand-logo.png', './assets/brand/icon-carrot-eq.png', './assets/rabbit/base.webp', './assets/rabbit/base-open.webp', './assets/rabbit/base-listen.webp', './assets/rabbit/run-sheet.webp', './assets/rabbit/default-pastel-sky.webp', './assets/rabbit/eva-pastel-open.webp', './assets/rabbit/eva-pastel-blink.webp', './assets/rabbit/talky-a.webp', './assets/rabbit/talky-a-base.webp', './assets/rabbit/talky-a-ring.webp', './assets/rabbit/talky-a-pupil-l.webp', './assets/rabbit/talky-a-pupil-r.webp', './assets/rabbit/talky-anim.css', './assets/rabbit/eva-giggle.webp', './assets/rabbit/face/body.webp', './assets/rabbit/face/earL.webp', './assets/rabbit/face/earR.webp', './assets/rabbit/face/earUp.webp', './assets/calendar/carrot-vivid.png', './assets/calendar/whip-vivid.png', './assets/garden/plot-empty.webp', './assets/garden/part-sprout.webp', './assets/garden/part-growing.webp', './assets/garden/part-carrot.webp', './assets/garden/corner-talky-carrot.webp', './assets/garden/corner-talky-carrot2.webp', './assets/garden/corner-talky-cheer.webp', './assets/garden/corner-talky-trophy.webp'];// v138 (2026-12-19): 새 버전 설치가 끝나면 바로 대기열을 건너뛰어 활성화(skipWaiting), 활성화되면 열려 있던 탭도 새 워커가 제어(clients.claim) — 탭은 controllerchange에서 한 번 새로고침해요
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== VOICE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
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
  // v185 사전 조회(위키낱말사전·영영사전)는 캐시하지 않는다 · v250 (Q-079) 무료 번역(MyMemory)도 제외
  if (/wiktionary\.org$|dictionaryapi\.dev$|mymemory\.translated\.net$/.test(u.hostname)) return;
  if (u.origin === location.origin && u.pathname.includes('/assets/voice/') && u.pathname.endsWith('.mp3')) { e.respondWith(voiceResp(e.request)); return; }
  // v138: HTML 문서는 브라우저 HTTP 캐시를 건너뛰고 항상 네트워크에서 새 버전을 받아요. 오프라인이면 캐시로 폴백
  const nav = u.origin === location.origin && (e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html'));
  const net = nav ? fetch(u.href, { cache: 'no-store', credentials: 'same-origin' }) : fetch(e.request);
  e.respondWith(net.then(r => { if (r && r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)).catch(()=>{}); } return r; })
    .catch(() => caches.match(e.request).then(r => r || (nav ? caches.match('./index.html') : null))));
});
