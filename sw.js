const CACHE_NAME = 'jejak-uang-v3';
const ASSETS = ['./', './index.html', './manifest.json', './icon-512.png'];
const CDN = ['https://cdn.tailwindcss.com', 'https://www.gstatic.com/firebasejs/'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;
  const lokal = url.startsWith(self.location.origin);
  if (!lokal && !CDN.some((p) => url.startsWith(p))) return;

  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok || res.type === 'opaque') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: lokal }))
  );
});
