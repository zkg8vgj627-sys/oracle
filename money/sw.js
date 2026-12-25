// TREASURE HUNTING offline cache. Bump VERSION whenever any file changes.
// network first: on Wi-Fi the app always gets the newest files; offline it falls back to the saved copy.
var VERSION = 'vault-v4';
/* Only ever delete our OWN old caches: oracle, pi, geolore and niti live on the same site. */
var FILES = ['./', 'index.html', 'style.css', 'art.js', 'app.js', 'manifest.json', 'icon-180.png', '../niti/wallet.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      return fetch(f + '?v=' + VERSION, { cache: 'no-store' }).then(function (res) { if (!res.ok) throw new Error('bad ' + f); return c.put(f, res); });
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('vault-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function fromNet(req) {
  /* give the network 4 seconds, then use the saved copy */
  return new Promise(function (ok, no) {
    var t = setTimeout(function () { no(new Error('slow')); }, 4000);
    fetch(req, { cache: 'no-store' }).then(function (res) { clearTimeout(t); res && res.ok ? ok(res) : no(new Error('bad')); }, function (er) { clearTimeout(t); no(er); });
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request, url = req.url;
  var shared = /\/niti\/wallet\.js/.test(url);   /* the shared coin wallet lives in the NITI folder */
  if (req.method !== 'GET' || (url.indexOf(self.registration.scope) !== 0 && !shared)) return;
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
