// Service worker : le site reste jouable sans connexion.
// Stratégie « réseau d'abord » : avec internet, on sert toujours la dernière version (et on met la copie à jour) ;
// sans internet, on sert la copie gardée. Les appels à la base de données (scores, commentaires) ne sont jamais mis en cache.
const CACHE = 'chambres-v2';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch('./', { cache: 'no-cache' });
      const html = await res.clone().text();
      await c.put('./', res);
      const files = [...html.matchAll(/src="([^"]+\.js)"/g)].map(m => m[1]).filter(f => !/^https?:/.test(f));
      await Promise.all(files.map(f => c.add(f).catch(() => {})));
    } catch (err) { /* hors ligne pendant l'installation : on réessaiera */ }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === location.origin;
  const media = /images\.unsplash\.com|fonts\.(googleapis|gstatic)\.com/.test(url.host);
  if (!same && !media) return; // base de données et autres services : jamais en cache
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      // same origin : on revalide toujours auprès du serveur, pour ne jamais mélanger anciens et nouveaux fichiers
      const res = await fetch(req, same ? { cache: 'no-cache' } : undefined);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await c.match(req, { ignoreSearch: same });
      if (hit) return hit;
      if (req.mode === 'navigate') { const home = await c.match('./'); if (home) return home; }
      throw err;
    }
  })());
});
