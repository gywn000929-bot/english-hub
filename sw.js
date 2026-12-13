/* 영어 공부 대시보드 서비스 워커
   화면은 네트워크 우선(새로 고친 내용이 바로 보이게), 끊겼을 때만 캐시를 쓴다. */
const V = 'english-hub-v3';
const SHELL = ['./', './index.html', './review.html', './review-core.js', './talk.html', './data/daily.json', './data/bank.json', './manifest.webmanifest', './icons/icon.svg',
  './icons/icon-192.png', './fonts/Pretendard-Regular.woff2', './fonts/Pretendard-Bold.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
