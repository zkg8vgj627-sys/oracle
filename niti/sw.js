// NITI//LAW offline cache. Bump VERSION whenever any file changes.
var VERSION = 'niti-v3';
/* Only ever delete our OWN old caches: oracle, pi and geolore live on the same site. */
var FILES = ['./', 'index.html', 'style.css', 'cards.js', 'story.js', 'wallet.js', 'app.js', 'manifest.json', 'icon-180.png'];
self.addEventListener('install', function (e) {
  /* fetch each file with ?v= so a new version never caches an old copy from the browser cache */
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      return fetch(f + '?v=' + VERSION).then(function (res) { if (!res.ok) throw new Error('bad ' + f); return c.put(f, res); });
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('niti-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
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
