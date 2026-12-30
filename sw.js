/** Service worker HemodinamIQ: cache versi, aset inti dipasang saat instal, audio saat diminta. */
const VERSION = 'hemodinamiq-v1.27.1';
const CORE = './';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll([CORE, './index.html', './manifest.webmanifest', './icons/favicon-64.png', './icons/logo-mark.webp', './icons/logo-full.webp', './icons/icon-192.png', './icons/icon-512.png']).catch(() => {});
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Dokumen: jaringan dulu agar versi baru segera terpakai, cache sebagai cadangan luring.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try { const r = await fetch(req); (await caches.open(VERSION)).put(req, r.clone()); return r; }
      catch { return (await caches.match(req)) ?? (await caches.match('./index.html')) ?? Response.error(); }
    })());
    return;
  }
  // Aset lain: cache dulu, lalu isi cache di belakang layar.
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    try { const r = await fetch(req); if (r.ok) (await caches.open(VERSION)).put(req, r.clone()); return r; }
    catch { return hit ?? Response.error(); }
  })());
});

self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') void self.skipWaiting(); });
