// NITI//LAW offline cache. Bump VERSION whenever any file changes.
// v12: always asks the network with a fresh stamp (iOS 12 kept old files).
// v4: network first. On Wi-Fi the app always gets the newest files; offline it falls back to the saved copy.
var VERSION = 'niti-v12';
/* Only ever delete our OWN old caches: oracle, pi and geolore live on the same site. */
var FILES = ['./', 'index.html', 'style.css', 'cards.js', 'story.js', 'wallet.js', 'app.js', 'manifest.json', 'icon-180.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      return fetch(f + '?v=' + VERSION, { cache: 'no-store' }).then(function (res) { if (!res.ok) throw new Error('bad ' + f); return c.put(f, res); });
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('niti-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function fromNet(req) {
  /* give the network 4 seconds, then use the saved copy */
  return new Promise(function (ok, no) {
    var t = setTimeout(function () { no(new Error('slow')); }, 4000);
    /* iOS 12 can ignore cache:'no-store' and refuses a navigate Request with options, so ask by plain URL with a fresh stamp */
    var u = req.url.split('#')[0]; u += (u.indexOf('?') < 0 ? '?' : '&') + '_t=' + Date.now();
    fetch(u, { cache: 'no-store', credentials: 'same-origin' }).then(function (res) { clearTimeout(t); res && res.ok ? ok(res) : no(new Error('bad')); }, function (er) { clearTimeout(t); no(er); });
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request, url = req.url;
  if (req.method !== 'GET' || url.indexOf(self.registration.scope) !== 0) return;
  if (/offline\.appcache|sw\.js/.test(url)) return;          /* never keep these, so updates are always seen */
  var key = req.mode === 'navigate' ? 'index.html' : req;
  e.respondWith(fromNet(req).then(function (res) {
    var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(key, copy); });
    return res;
  }).catch(function () {
    return caches.open(VERSION).then(function (c) {
      return c.match(key, { ignoreSearch: true }).then(function (hit) { return hit || c.match('index.html'); });
    }).then(function (r) {
      return r || new Response('Offline and not saved yet. Connect to Wi-Fi and open the app once.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    });
  }));
});
