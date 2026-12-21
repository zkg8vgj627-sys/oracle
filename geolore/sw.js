// GEO//LORE offline cache. Bump VERSION whenever any file changes.
var VERSION = 'geolore-v2';
/* Only ever delete our OWN old caches: oracle and pi live on the same site. */
var FILES = ['./', 'index.html', 'style.css', 'map.js', 'content.js', 'app.js', 'manifest.json', 'icon-180.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('geolore-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSION).then(function (c) { return c.match(e.request, { ignoreSearch: true }); }).then(function (hit) {
    return hit || fetch(e.request).then(function (res) {
      if (res && res.ok && e.request.url.indexOf(self.registration.scope) === 0) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); }); }
      return res;
    });
  }).catch(function () {
    return caches.open(VERSION).then(function (c) { return c.match('index.html'); }).then(function (r) {
      return r || new Response('Offline and not saved yet. Connect to Wi-Fi and open the app once.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    });
  }));
});
