// Doomsday oracle offline cache. Bump VERSION whenever any file changes.
// v4: network first. On Wi-Fi the app always gets the newest files; offline it falls back to the saved copy.
var VERSION = 'oracle-v9';
/* v9 (31 Dec): only ORACLE's own files fall back to ORACLE. Pages of other SAM//OS apps (vent/, quiz/ ...) that
   have no saved copy of their own yet now look in every saved cache, and never get stored as ORACLE's page. */
/* Only ever delete our OWN old caches: castle, oracle, niti, pi and geolore live on the same site. */
var FILES = ['./', 'index.html', 'wallet.js', 'apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(FILES.map(function (f) {
      return fetch(f + '?v=' + VERSION, { cache: 'no-store' }).then(function (res) { if (!res.ok) throw new Error('bad ' + f); return c.put(f, res); });
    }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('oracle-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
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
  if (req.method !== 'GET' || url.indexOf(self.registration.scope) !== 0) return;
  if (/offline\.appcache|sw\.js/.test(url)) return;          /* never keep these, so updates are always seen */
  var rest = url.slice(self.registration.scope.length).split('#')[0].split('?')[0];
  if (rest.indexOf('/') > -1) { e.respondWith(other(req, url)); return; }   /* another app's folder */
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

/* another SAM//OS app whose own offline copy isn't set up on this device yet */
var NOT_SAVED = '<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<title>ยังไม่ได้เก็บแอปนี้</title></head><body style="margin:0;background:#0a0105;color:#f5e1e8;font:16px/1.6 -apple-system,Thonburi,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center">' +
  '<div style="padding:20px"><div style="color:#ff4d6d;font-size:20px;margin-bottom:8px">แอปนี้ยังไม่ได้เก็บไว้ใช้ตอนออฟไลน์</div>' +
  '<div>ต่อ Wi-Fi แล้วเปิดแอปนี้อีกครั้ง ครั้งต่อไปจะเปิดได้แม้ไม่มีเน็ต</div>' +
  '<a href="../deck/" style="display:inline-block;margin-top:16px;color:#ff96be;border:1px solid #ff96be;border-radius:12px;padding:6px 14px;text-decoration:none">กลับ SAM//OS</a></div></body></html>';
function other(req, url) {
  return fromNet(req).catch(function () {
    var u = url.split('#')[0].split('?')[0];
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit || req.mode !== 'navigate') return hit;
      var dir = u.replace(/[^\/]*$/, '');
      return caches.match(dir + 'index.html', { ignoreSearch: true }).then(function (h2) { return h2 || caches.match(dir, { ignoreSearch: true }); });
    }).then(function (r) {
      if (r) return r;
      if (req.mode === 'navigate') return new Response(NOT_SAVED, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      return new Response('', { status: 504 });
    });
  });
}
