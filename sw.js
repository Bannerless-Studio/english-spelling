const CACHE = 'english-spelling-v1';
const ASSETS = [
  './',
  './index.html',
  './sw.js',
  './audio/praise1.mp3',
  './audio/praise2.mp3',
  './audio/praise3.mp3',
  './audio/praise4.mp3',
  './audio/try.mp3'
];
for (let i = 1; i <= 200; i++) {
  ASSETS.push(`./audio/w${String(i).padStart(3, '0')}.mp3`);
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if (res && res.ok && e.request.url.startsWith(self.location.origin)) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
