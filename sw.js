// 앱 파일을 캐시해서 오프라인에서도 열리게 해요. 앱을 고치면 VERSION 숫자를 올리세요.
const VERSION = 'tgdaily-v31';
const FILES = ['./', './index.html', './questions.js', './items.js', './costumes.js', './cards.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './logo-wordmark.png', './logo-full.png', './assets/rabbit/base.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)).catch(()=>{}); return r; }).catch(() => caches.match(e.request)));
});
