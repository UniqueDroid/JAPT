// Service Worker für den Offline-Betrieb. GENERIERT von scripts/build-sw.mjs – nicht von Hand bearbeiten.
// Er speichert nur die App-Dateien. PDFs des Nutzers werden nie zwischengespeichert oder gesendet.
const VERSION = '__VERSION__';
const CACHE = `japt-${VERSION}`;
const FILES = __FILES__;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('japt-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      const shell = await cache.match('./');
      try { return await fetch(req); } catch { if (shell) return shell; throw new Error('offline'); }
    }
    return fetch(req);
  })());
});
