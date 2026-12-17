// Service worker de Simulador de Código G (CNC 2D): red primero, copia local como respaldo sin conexión.
var CACHE = 'francos-cnc-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (x) { return x.indexOf('francos-cnc-') === 0 && x !== CACHE; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  // Esta app vive en la raíz del dominio: ignora las demás páginas que cuelgan de él.
  if (u.pathname.split('/').filter(Boolean).length > 1 || (u.pathname.split('/')[1] || '').indexOf('.') < 0 && u.pathname !== '/') return;
  e.respondWith(fetch(r).then(function (res) {
    if (res && res.ok) { var c = res.clone(); caches.open(CACHE).then(function (ch) { ch.put(r, c); }); }
    return res;
  }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('/'); }); }));
});
