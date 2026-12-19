/* Offline cache for the Doomsday oracle. Bump VERSION after changing any file. */
var VERSION = 'oracle-v1';
var FILES = ['./', 'index.html', 'apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') { return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    if (hit) { return hit; }
    return fetch(e.request).catch(function () {
      if (e.request.mode === 'navigate') { return caches.match('index.html'); }
    });
  }));
});
