// Service worker de Thake Studio: permite instalar la web como app y abrirla sin conexión
// con lo último visitado. Estrategia red-primero con cache: 'no-cache' para reflejar cambios
// publicados al instante. Solo intercepta peticiones GET del mismo origen.
const CACHE = 'thake-v1';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add('./')).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('thake-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const esImagen = req.destination === 'image' || url.pathname.includes('/img/');
  e.respondWith((async () => {
    if (esImagen) {
      const guardada = await caches.match(req);
      if (guardada) return guardada;
      // Se revalida con el servidor antes de guardarla: así no se perpetúa una
      // copia vieja de la caché HTTP dentro de la caché de la versión nueva.
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok && res.type === 'basic') {
        const copia = res.clone();
        caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {});
      }
      return res;
    }
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') {
        const copia = res.clone();
        caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {});
      }
      return res;
    } catch (err) {
      const guardada = await caches.match(req, { ignoreSearch: req.mode === 'navigate' });
      if (guardada) return guardada;
      if (req.mode === 'navigate') {
        const portada = await caches.match('./', { ignoreSearch: true });
        if (portada) return portada;
      }
      throw err;
    }
  })());
});
