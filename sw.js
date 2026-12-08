/* Boreal Saga Play: app instalável e uso parcial sem internet.
   Páginas: rede primeiro (o conteúdo novo sempre chega), cópia guardada só se a rede cair.
   /g/ e /estatico/: mostra a cópia guardada e atualiza em segundo plano. */
var V = 'bsp-v1', MAX = 500;
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function aparar(c) { c.keys().then(function (ks) { if (ks.length > MAX) ks.slice(0, ks.length - MAX).forEach(function (k) { c.delete(k); }); }); }
function guardar(req, res) { if (res && res.ok && res.type === 'basic') { var c2 = res.clone(); caches.open(V).then(function (c) { c.put(req, c2).then(function () { aparar(c); }); }); } return res; }
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  if (u.pathname.indexOf('/admin/') === 0) return;
  if (r.mode === 'navigate' || (r.headers.get('accept') || '').indexOf('text/html') >= 0) {
    e.respondWith(fetch(r).then(function (res) { return guardar(r, res); }).catch(function () { return caches.match(r).then(function (c) { return c || caches.match('/'); }); }));
    return;
  }
  if (u.pathname.indexOf('/g/') === 0 || u.pathname.indexOf('/estatico/') === 0) {
    e.respondWith(caches.match(r).then(function (c) {
      var rede = fetch(r).then(function (res) { return guardar(r, res); }).catch(function () { return c; });
      return c || rede;
    }));
  }
});
