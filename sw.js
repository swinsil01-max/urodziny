// Offline cache – zmień wersję po każdej aktualizacji plików
const CACHE = 'urodziny-v25';
const ASSETS = ['./', 'index.html', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Najpierw sieć (świeża wersja), a bez internetu – z pamięci podręcznej
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // dane z GitHub API zawsze prosto z sieci – nie zapisujemy ich w pamięci podręcznej
  if (new URL(e.request.url).origin !== self.location.origin && !e.request.url.includes('fonts.')) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
