// Guarda a última versão para abrir mesmo com sinal ruim. Com internet, busca sempre a mais nova.
const C = 'alcastro-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const nosso = u.origin === location.origin;
  const fixo = /(^|\.)gstatic\.com$/.test(u.hostname) && /firebasejs|\/s\//.test(u.pathname) || u.hostname === 'fonts.googleapis.com' || /\.webp$/.test(u.pathname);
  if (e.request.method !== 'GET' || !(nosso || fixo)) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    if (fixo) { const g = await c.match(e.request); if (g) return g; }
    try {
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    } catch (err) {
      const g = await c.match(e.request, { ignoreSearch: nosso });
      if (g) return g;
      throw err;
    }
  })());
});
