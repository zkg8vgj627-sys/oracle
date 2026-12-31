/* ORACLE WALLET · กระเป๋ากลางของทุกแอปในเว็บเดียวกัน (oracle, pi, geolore, niti, แอปเก็บเงิน)
   เก็บใน localStorage key 'oracle-wallet' ของเว็บนี้ ใช้ได้แม้ออฟไลน์
   แอปอื่นต่อเข้ามา: ใส่ <script src="../niti/wallet.js"></script> (หรือก๊อปไฟล์นี้) แล้วเรียก
     OW.earn('pi', 5, 'ท่อง π ได้ 50 หลัก')   // ได้เหรียญ (คูณน้ำหนักของแอปให้เอง ติดเพดานรายวัน)
     OW.state()                              // ดูเหรียญ streak และน้อง
   น้ำหนัก (เอสเลือก 23 ธ.ค.): NITI มากสุด · แอปเก็บเงิน อันดับสอง · GEO//LORE · เครื่องพยากรณ์ (Doomsday) · π น้อยสุด
   V3 (31 ธ.ค.): เหรียญและของที่ซื้อหมดอายุทุกวันตอน 3 ทุ่ม (OW.cutInfo) · หักเหรียญตอนเผลอ OW.lose(app, n, why) มีเพดานวันละ 40 และเหลือขั้นต่ำ 5 เหรียญ
   iOS 12 safe: ES5 only */
(function (root) {
  'use strict';
  var KEY = 'oracle-wallet', DAY = 86400000;
  var RATE = { niti: 1, money: 0.9, geolore: 0.8, oracle: 0.65, pi: 0.4 };
  var CAP = { niti: 300, money: 250, geolore: 200, oracle: 150, pi: 80 };   /* เหรียญต่อวันต่อแอป */
  var HP_MAX = 6, HP_EVERY = 6 * 3600000;                                  /* หิวลงทีละหยดทุก 6 ชั่วโมง */
  var SHOP = [
    /* เลือด: เติม HP */
    { id: 'blood', cat: 'blood', name: 'ถุงเลือด', icon: '🩸', price: 5, hp: 1, use: true, note: '+1 หยด' },
    { id: 'goblet', cat: 'blood', name: 'เลือดแก้วใหญ่', icon: '🍷', price: 12, hp: 3, use: true, note: '+3 หยด' },
    /* ของกิน (วีแกนทั้งหมด): ความสุข */
    { id: 'pasta', cat: 'food', name: 'สปาเกตตี้ครีมวีแกน เต้าหู้กับเห็ด', icon: '🍝', price: 8, joy: 1, use: true, note: 'อิ่มใจ' },
    { id: 'mango', cat: 'food', name: 'ข้าวเหนียวมะม่วง', icon: '🥭', price: 7, joy: 1, use: true, note: 'อิ่มใจ' },
    { id: 'padthai', cat: 'food', name: 'ผัดไทยเต้าหู้', icon: '🍜', price: 6, joy: 1, use: true, note: 'อิ่มใจ' },
    { id: 'soup', cat: 'food', name: 'ซุปมะเขือเทศแดงเข้ม', icon: '🍅', price: 6, joy: 1, use: true, note: 'สีเหมือนเลือด น้องชอบ' },
    { id: 'berry', cat: 'food', name: 'สตรอว์เบอร์รีจุ่มดาร์กช็อก', icon: '🍓', price: 5, joy: 1, use: true, note: 'ของหวาน' },
    { id: 'candy', cat: 'food', name: 'ลูกอมรสทับทิม', icon: '🍬', price: 4, joy: 1, use: true, note: 'ของหวาน' },
    /* เครื่องดื่ม */
    { id: 'coffee', cat: 'drink', name: 'กาแฟดำ', icon: '☕', price: 4, joy: 1, use: true, fx: 'perky', fxh: 3, note: 'ตาสว่าง 3 ชม.' },
    { id: 'rosetea', cat: 'drink', name: 'ชาดอกกุหลาบ', icon: '🍵', price: 4, joy: 1, use: true, fx: 'calm', fxh: 3, note: 'ใจสงบ 3 ชม.' },
    { id: 'oatmilk', cat: 'drink', name: 'นมโอ๊ตอุ่น ๆ', icon: '🥛', price: 3, joy: 1, use: true, fx: 'cozy', fxh: 3, note: 'อุ่นใจ 3 ชม.' },
    { id: 'pome', cat: 'drink', name: 'น้ำทับทิมคั้น', icon: '🧃', price: 4, joy: 1, use: true, note: 'สดชื่น' },
    { id: 'mocktail', cat: 'drink', name: 'ม็อกเทลเบอร์รี', icon: '🍹', price: 6, joy: 1, use: true, fx: 'party', fxh: 2, note: 'ครึกครื้น 2 ชม.' },
    { id: 'cocktail', cat: 'drink', name: 'ค็อกเทลแดงก่ำ', icon: '🍸', price: 8, joy: 1, use: true, fx: 'tipsy', fxh: 2, note: 'มึน ๆ 2 ชม.' },
    /* แต่งปราสาท */
    { id: 'candle', cat: 'decor', name: 'เทียนในปราสาท', icon: '🕯', price: 15, decor: true },
    { id: 'rose', cat: 'decor', name: 'กุหลาบดำ', icon: '🥀', price: 20, decor: true },
    { id: 'batdoll', cat: 'decor', name: 'ตุ๊กตาค้างคาว', icon: '🦇', price: 25, decor: true },
    { id: 'moon', cat: 'decor', name: 'หน้าต่างพระจันทร์', icon: '🌕', price: 35, decor: true },
    { id: 'book', cat: 'decor', name: 'หนังสือเวทมนตร์', icon: '📖', price: 40, decor: true },
    { id: 'coffin', cat: 'decor', name: 'โลงลายลูกไม้', icon: '⚰️', price: 45, decor: true },
    /* ชุด */
    { id: 'scarf', cat: 'outfit', name: 'ผ้าพันคอกำมะหยี่', icon: '🧣', price: 30, outfit: true },
    { id: 'tophat', cat: 'outfit', name: 'หมวกทรงสูง', icon: '🎩', price: 40, outfit: true },
    { id: 'crown', cat: 'outfit', name: 'มงกุฎท่านเคานต์', icon: '👑', price: 60, outfit: true }
  ];
  var LOG_MAX = 400;  function dk(ts) { var d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function now() { return Date.now(); }
  function blank() {
    return { v: 1, coins: 0, total: 0, days: {}, log: [], inv: {}, decor: [], outfit: [],
      pet: { name: 'Count Arthur Belcourt', nick: 'อาเธอร์', hp: HP_MAX, joy: 2, tick: now(), born: now(), fed: 0, chat: [] } };
  }
  function read() {
    var w; try { w = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { w = null; }
    if (!w || typeof w !== 'object' || !w.pet) w = blank();
    if (!w.days) w.days = {}; if (!w.inv) w.inv = {}; if (!w.decor) w.decor = []; if (!w.outfit) w.outfit = []; if (!w.log) w.log = []; if (!w.own) w.own = {};
    if (!w.pet.chat) w.pet.chat = [];
    if (cut(w)) write(w);
    return w;
  }
  /* daily cut at 21:00 (her choice, 31 Dec): coins and everything bought (food, drinks, decor, outfits) are gone,
     Arthur stays in the castle, alone. Streak, total, chat and his HP stay. A save from before this rule starts counting from now. */
  var CUT_H = 21;
  function lastCut(t) {
    var d = new Date(t), c = new Date(d.getFullYear(), d.getMonth(), d.getDate(), CUT_H, 0, 0, 0).getTime();
    return c > t ? c - DAY : c;
  }
  function cut(w) {
    var lc = lastCut(now());
    if (!w.cut) { w.cut = lc; return true; }
    if (lc <= w.cut) return false;
    var had = w.coins + w.decor.length + w.outfit.length;
    for (var k in w.inv) had += w.inv[k] || 0;
    if (had > 0) { w.log.unshift({ t: lc, app: 'cut', n: -w.coins, why: '3 ทุ่ม เหรียญและของในปราสาทหายหมด' }); w.log = w.log.slice(0, LOG_MAX); }
    w.coins = 0; w.inv = {}; w.decor = []; w.outfit = []; w.own = {}; w.cut = lc; w.cutLast = lc;
    return true;
  }
  function cutInfo() { var n = now(), next = lastCut(n) + DAY; return { at: next, left: next - n, soon: next - n <= 3 * 3600000 }; }
  function write(w) { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {} }
  /* hunger: HP drops one drop every 6 hours since the last tick; never below 0 (asleep, never dies) */
  function tick(w) {
    var p = w.pet, n = Math.floor((now() - p.tick) / HP_EVERY);
    if (n > 0) { p.hp = Math.max(0, p.hp - n); p.joy = Math.max(0, p.joy - Math.floor(n / 2)); p.tick += n * HP_EVERY; }
    return w;
  }
  function mood(p, w) {
    if (p.hp <= 0) return 'sleep';
    if (p.fx && p.fx.until > now()) return p.fx.k;               /* tipsy, perky, calm, cozy, party, full */
    if (p.hp <= 2) return 'sad';
    if (w && w.total > 0 && !earnedSince(w, 2)) return 'miss';                   /* no study for 2 days */
    return (p.hp >= 4 && p.joy >= 1) ? 'happy' : 'ok';
  }
  function earnedSince(w, days) {
    var d = new Date(), i; for (i = 0; i < days; i++) { if (w.days[dk(d.getTime())]) return true; d.setDate(d.getDate() - 1); } return false;
  }
  /* streak: a day counts when any app earned something. One missing day in any 7 is forgiven (rest day). */
  function streak(w) {
    var n = 0, rest = -99, i, d = new Date(); d.setHours(12, 0, 0, 0);
    var todayOn = !!w.days[dk(d.getTime())];
    if (!todayOn) d.setDate(d.getDate() - 1);           /* today not done yet: count from yesterday */
    for (i = 0; i < 400; i++) {
      var k = dk(d.getTime());
      if (w.days[k]) n++;
      else if (i - rest >= 7 && n > 0) rest = i;          /* forgiven rest day */
      else break;
      d.setDate(d.getDate() - 1);
    }
    var best = Math.max(w.best || 0, n); w.best = best;
    return { n: n, best: best, today: todayOn };
  }
  function earn(app, amount, why) {
    var w = tick(read()), k = dk(now());
    if (!w.days[k]) w.days[k] = {};
    var got = w.days[k][app] || 0, cap = CAP[app] || 80;
    var add = Math.max(0, Math.min(Math.round(amount * (RATE[app] || 0.5)), cap - got));
    if (amount > 0 && add === 0 && got < cap) add = 1;
    w.days[k][app] = got + add; w.coins += add; w.total += add;
    if (add) { w.log.unshift({ t: now(), app: app, n: add, why: why || '' }); w.log = w.log.slice(0, LOG_MAX); }
    var ks = Object.keys(w.days).sort(function (a, b) { return Date.parse(b.replace(/-/g, '/')) - Date.parse(a.replace(/-/g, '/')); });
    ks.slice(120).forEach(function (x) { delete w.days[x]; });
    write(w); if (add) notify(w); return add;
  }
  /* coins taken back when she slips (TikTok phone, YouTube to kill time). Not a punishment: a note for future her.
     Never more than LOSE_CAP a day, and never below KEEP coins, so one slip can't wipe the day and Arthur can still eat. */
  var LOSE_CAP = 40, KEEP = 5;
  function lose(app, amount, why) {
    var w = tick(read()), k = dk(now());
    if (!w.lost) w.lost = {};
    var done = w.lost[k] || 0;
    var take = Math.max(0, Math.min(Math.round(+amount || 0), LOSE_CAP - done, w.coins - KEEP));
    if (take > 0) {
      w.coins -= take; w.lost[k] = done + take;
      w.log.unshift({ t: now(), app: app, n: -take, why: why || '' }); w.log = w.log.slice(0, LOG_MAX);
    }
    for (var x in w.lost) if (x !== k) delete w.lost[x];
    write(w); return take;
  }
  function loseLeft() { var w = read(), k = dk(now()); return Math.max(0, LOSE_CAP - ((w.lost || {})[k] || 0)); }
  /* a small note at the bottom of any app when coins come in, so Arthur doesn't get forgotten.
     Pages that show Arthur themselves set window.OW_NO_TOAST = true. Several coins close together show as one note. */
  var toastT = null, toastEl = null;
  function castleUrl() { var p = location.pathname, i = p.indexOf('/oracle/'); return i >= 0 ? p.slice(0, i + 8) + 'castle/' : '../castle/'; }
  function notify(w) {
    if (root.OW_NO_TOAST || typeof document === 'undefined' || !document.body) return;
    clearTimeout(toastT);
    toastT = setTimeout(function () {
      var s = state(), p = s.pet, hungry = p.hp <= 2;
      if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.setAttribute('style', 'position:fixed;left:10px;right:10px;bottom:14px;z-index:9999;max-width:520px;margin:0 auto;padding:10px 14px;border-radius:12px;' +
          'background:#2a0c1f;border:1px solid #c06a90;color:#f3e6d0;font:14px/1.4 -apple-system,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5);transition:opacity .4s;');
        toastEl.onclick = function () { location.href = castleUrl(); };
        document.body.appendChild(toastEl);
      }
      toastEl.innerHTML = '🦇 ตอนนี้มี 🪙 <b>' + s.coins + '</b> เหรียญสำหรับ' + (p.nick || 'อาเธอร์') + 'แล้ว' +
        (hungry ? '<br><small>น้องหิวอยู่ (' + p.hp + '/' + HP_MAX + ' หยด) แวะไปป้อนเลือดด้วยนะ</small>' : '<br><small>แวะไปหาน้องที่ Treasure Hunting ได้เลย · แตะเพื่อไป</small>');
      toastEl.style.opacity = '1'; toastEl.style.display = 'block';
      clearTimeout(toastEl._h); toastEl._h = setTimeout(function () { toastEl.style.opacity = '0'; setTimeout(function () { toastEl.style.display = 'none'; }, 450); }, hungry ? 6000 : 4000);
    }, 700);
  }
  function buy(id) {
    var w = tick(read()), it = SHOP.filter(function (s) { return s.id === id; })[0];
    if (!it || w.coins < it.price) return false;
    w.coins -= it.price;
    w.log.unshift({ t: now(), app: 'shop', n: -it.price, why: it.icon + ' ' + it.name }); w.log = w.log.slice(0, LOG_MAX);
    /* everything can be bought again; decor and outfits keep a count (own) of how many she has */
    if (it.decor || it.outfit) {
      var list = it.decor ? w.decor : w.outfit, had = list.indexOf(id) > -1;
      if (!w.own) w.own = {};
      if (!w.own[id]) w.own[id] = had ? 1 + (it.decor ? (w.inv[id] || 0) : 0) : 0;   /* older saves: owned once, extra decor sat in inv */
      w.own[id] += 1;
      if (!had) list.push(id);
    }
    if (!(it.decor || it.outfit)) w.inv[id] = (w.inv[id] || 0) + 1;
    write(w); return true;
  }
  function use(id) {
    var w = tick(read()), it = SHOP.filter(function (s) { return s.id === id; })[0];
    if (!it || !(w.inv[id] > 0)) return false;
    w.inv[id]--;
    if (it.hp) { w.pet.hp = Math.min(HP_MAX, w.pet.hp + it.hp); w.pet.fed = now(); w.pet.joy = Math.min(3, w.pet.joy + 1); }
    if (it.joy) w.pet.joy = Math.min(3, w.pet.joy + it.joy);
    var wish = w.pet.wish && w.pet.wish.d === dk(now()) && w.pet.wish.id === id;
    if (it.fx) w.pet.fx = { k: it.fx, until: now() + it.fxh * 3600000 };
    if (wish) { w.pet.joy = 3; w.pet.wish.got = 1; if (!it.fx) w.pet.fx = { k: 'full', until: now() + 4 * 3600000 }; }
    w.pet.last = { id: id, t: now() };
    write(w); return wish ? 'wish' : true;
  }
  /* a surprise gift she makes up herself: her own name + emoji, she picks how Arthur feels (lasts 3 hours) */
  var GIFT_MOODS = ['happy', 'touched', 'shy', 'party', 'cozy', 'calm', 'perky', 'tipsy', 'full', 'confused', 'spooked', 'meh'];
  var GOOD = { happy: 1, touched: 1, shy: 1, party: 1, cozy: 1, calm: 1, perky: 1, full: 1 };
  function gift(name, icon, m, price) {
    var w = tick(read());
    name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 30); icon = String(icon || '').trim().slice(0, 8) || '🎁';
    price = Math.max(0, Math.min(200, Math.round(+price || 0)));
    if (!name || GIFT_MOODS.indexOf(m) < 0 || w.coins < price) return false;
    w.coins -= price;
    w.log.unshift({ t: now(), app: 'shop', n: -price, why: '🎁 ' + icon + ' ' + name }); w.log = w.log.slice(0, LOG_MAX);
    w.pet.fx = { k: m, until: now() + 3 * 3600000 };
    if (GOOD[m]) w.pet.joy = Math.min(3, w.pet.joy + 1);
    w.pet.last = { gift: name, t: now() };
    var g = (w.gifts || []).filter(function (x) { return !(x.n === name && x.e === icon); });
    g.unshift({ n: name, e: icon, m: m, c: price }); w.gifts = g.slice(0, 12);
    write(w); return true;
  }
  function setName(n, nick) { var w = read(); w.pet.name = String(n || '').slice(0, 30); if (nick) w.pet.nick = String(nick).slice(0, 20); write(w); }
  function say(who, text) { var w = read(); w.pet.chat.push([who, text, now()]); w.pet.chat = w.pet.chat.slice(-20); write(w); }
  function state() { var w = tick(read()); write(w); w.streak = streak(w); w.mood = mood(w.pet, w); w.HP_MAX = HP_MAX; return w; }
  /* today's wish: something to eat or drink, picked once a day when asked */
  function wish() {
    var w = read(), k = dk(now());
    if (!w.pet.wish || w.pet.wish.d !== k) {
      var pool = SHOP.filter(function (s) { return s.cat === 'food' || s.cat === 'drink'; });
      w.pet.wish = { d: k, id: pool[Math.floor(Math.random() * pool.length)].id }; write(w);
    }
    var it = SHOP.filter(function (s) { return s.id === w.pet.wish.id; })[0];
    return { item: it, got: !!w.pet.wish.got };
  }
  function set(field, val) { var w = read(); w.pet[field] = val; write(w); }
  function cutNote() {
    if (typeof document === 'undefined' || !/\/castle\//.test(location.pathname)) return;
    var c = cutInfo(), el = document.getElementById('ow-cut');
    if (!c.soon) { if (el) el.style.display = 'none'; return; }
    if (!document.body) return;
    if (!el) {
      el = document.createElement('div'); el.id = 'ow-cut';
      el.style.cssText = 'position:fixed;left:50%;top:6px;z-index:9998;width:300px;margin-left:-150px;padding:7px 10px;border-radius:10px;background:#2a0612;border:1px solid #ffc878;color:#ffe3b0;font:13px/1.4 -apple-system,Thonburi,sans-serif;text-align:center;box-shadow:0 0 12px rgba(255,200,120,.4)';
      el.onclick = function () { el.style.display = 'none'; };
      document.body.appendChild(el);
    }
    var h = Math.floor(c.left / 3600000), m = Math.floor((c.left % 3600000) / 60000);
    el.textContent = '🕘 อีก ' + (h ? h + ' ชม. ' : '') + m + ' นาที (3 ทุ่ม) เหรียญกับของในปราสาทจะหายหมด ใช้ให้อาเธอร์ก่อนนะ';
    el.style.display = 'block';
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('load', cutNote);
    setInterval(cutNote, 60000);
  }
  root.OW = { V: 3, lose: lose, loseLeft: loseLeft, cutInfo: cutInfo, LOSE_CAP: LOSE_CAP, KEEP: KEEP, earn: earn, buy: buy, use: use, gift: gift, GIFT_MOODS: GIFT_MOODS, state: state, setName: setName, say: say, wish: wish, set: set, item: function (id) { return SHOP.filter(function (s) { return s.id === id; })[0]; }, SHOP: SHOP, RATE: RATE, CAP: CAP, KEY: KEY, HP_MAX: HP_MAX, dk: dk };
})(this);

/* SAM//OS: กลับเมนูหลักด้วยคีย์บอร์ด กดปุ่ม ` (ซ้ายของเลข 1, ถ้าแป้นเป็นไทยคือ _) หรือ Esc สองทีติดกัน
   ตอนพิมพ์อยู่ในช่องคำตอบ Esc ทีเดียวจะออกจากช่องพิมพ์ก่อน */
(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || window.SAM_DECK) return;
  function deckUrl() { var p = location.pathname, i = p.indexOf('/oracle/'); return i >= 0 ? p.slice(0, i + 8) + 'deck/' : '../deck/'; }
  var lastEsc = 0;
  document.addEventListener('keydown', function (e) {
    var k = e.key || '', t = e.target, tag = (t && t.tagName) || '';
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || !!(t && t.isContentEditable);
    var isEsc = k === 'Escape' || k === 'Esc' || k === 'UIKeyInputEscape' || e.keyCode === 27;
    if (isEsc) {
      if (typing) { try { t.blur(); } catch (x) {} lastEsc = 0; return; }
      var n = Date.now(); if (n - lastEsc < 900) { location.href = deckUrl(); return; } lastEsc = n; return;
    }
    if (!typing && (k === '`' || k === '~' || k === '_')) { e.preventDefault(); location.href = deckUrl(); }
  });
})();
