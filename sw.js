/* Offline cache for the Doomsday oracle. Bump VERSION after changing any file. Only deletes its own old caches, so the oracle and pi apps can share one site. */
var VERSION = 'oracle-v4';
var FILES = ['./', 'index.html', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  /* fetch each file with a cache-busting query so a new version never caches an old copy */
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      return fetch(f + (f.indexOf('?') < 0 ? '?' : '&') + 'v=' + VERSION).then(function (res) {
        if (!res.ok) { throw new Error('bad ' + f); }
        return c.put(f, res);
      });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('oracle-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') { return; }
  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      if (hit) { return hit; }
      return fetch(e.request).then(function (res) {
        /* refill the cache whenever we are online, so a wiped cache heals itself */
        if (res && res.ok && e.request.url.indexOf(self.registration.scope) === 0) { c.put(e.request, res.clone()); }
        return res;
      }).catch(function () {
        return c.match('index.html').then(function (r) { return r || c.match('./'); }).then(function (r) {
          return r || new Response('Offline and this page is not saved yet. Connect to Wi-Fi and open the app once.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
        });
      });
    });
  }));
});
