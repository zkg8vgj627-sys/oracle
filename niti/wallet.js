/* ORACLE WALLET · กระเป๋ากลางของทุกแอปในเว็บเดียวกัน (oracle, pi, geolore, niti, แอปเก็บเงิน)
   เก็บใน localStorage key 'oracle-wallet' ของเว็บนี้ ใช้ได้แม้ออฟไลน์
   แอปอื่นต่อเข้ามา: ใส่ <script src="../niti/wallet.js"></script> (หรือก๊อปไฟล์นี้) แล้วเรียก
     OW.earn('pi', 5, 'ท่อง π ได้ 50 หลัก')   // ได้เหรียญ (คูณน้ำหนักของแอปให้เอง ติดเพดานรายวัน)
     OW.state()                              // ดูเหรียญ streak และน้อง
   น้ำหนัก (เอสเลือก 23 ธ.ค.): NITI มากสุด · GEO//LORE อันดับสอง · เครื่องพยากรณ์ (Doomsday) อันดับสาม · π น้อยสุด
   iOS 12 safe: ES5 only */
(function (root) {
  'use strict';
  var KEY = 'oracle-wallet', DAY = 86400000;
  var RATE = { niti: 1, geolore: 0.8, oracle: 0.65, money: 0.6, pi: 0.4 };
  var CAP = { niti: 300, geolore: 200, oracle: 150, money: 120, pi: 80 };   /* เหรียญต่อวันต่อแอป */
  var HP_MAX = 6, HP_EVERY = 6 * 3600000;                                  /* หิวลงทีละหยดทุก 6 ชั่วโมง */
  var SHOP = [
    { id: 'blood', name: 'ถุงเลือด', icon: '🩸', price: 5, hp: 1, use: true },
    { id: 'goblet', name: 'เลือดแก้วใหญ่', icon: '🍷', price: 12, hp: 3, use: true },
    { id: 'candy', name: 'ลูกอมรสทับทิม', icon: '🍬', price: 4, joy: 1, use: true },
    { id: 'candle', name: 'เทียนในปราสาท', icon: '🕯', price: 15, decor: true },
    { id: 'rose', name: 'กุหลาบดำ', icon: '🥀', price: 20, decor: true },
    { id: 'batdoll', name: 'ตุ๊กตาค้างคาว', icon: '🦇', price: 25, decor: true },
    { id: 'scarf', name: 'ผ้าพันคอกำมะหยี่', icon: '🧣', price: 30, outfit: true },
    { id: 'tophat', name: 'หมวกทรงสูง', icon: '🎩', price: 40, outfit: true },
    { id: 'crown', name: 'มงกุฎท่านเคานต์', icon: '👑', price: 60, outfit: true },
    { id: 'coffin', name: 'โลงลายลูกไม้', icon: '⚰️', price: 45, decor: true },
    { id: 'moon', name: 'หน้าต่างพระจันทร์', icon: '🌕', price: 35, decor: true },
    { id: 'book', name: 'หนังสือเวทมนตร์', icon: '📖', price: 40, decor: true }
  ];
  function dk(ts) { var d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function now() { return Date.now(); }
  function blank() {
    return { v: 1, coins: 0, total: 0, days: {}, log: [], inv: {}, decor: [], outfit: [],
      pet: { name: 'Count Arthur Belcourt', nick: 'อาเธอร์', hp: HP_MAX, joy: 2, tick: now(), born: now(), fed: 0, chat: [] } };
  }
  function read() {
    var w; try { w = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { w = null; }
    if (!w || typeof w !== 'object' || !w.pet) w = blank();
    if (!w.days) w.days = {}; if (!w.inv) w.inv = {}; if (!w.decor) w.decor = []; if (!w.outfit) w.outfit = []; if (!w.log) w.log = [];
    if (!w.pet.chat) w.pet.chat = [];
    return w;
  }
  function write(w) { try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {} }
  /* hunger: HP drops one drop every 6 hours since the last tick; never below 0 (asleep, never dies) */
  function tick(w) {
    var p = w.pet, n = Math.floor((now() - p.tick) / HP_EVERY);
    if (n > 0) { p.hp = Math.max(0, p.hp - n); p.joy = Math.max(0, p.joy - Math.floor(n / 2)); p.tick += n * HP_EVERY; }
    return w;
  }
  function mood(p) { return p.hp <= 0 ? 'sleep' : p.hp <= 2 ? 'sad' : (p.hp >= 4 && p.joy >= 1) ? 'happy' : 'ok'; }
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
    if (add) { w.log.unshift({ t: now(), app: app, n: add, why: why || '' }); w.log = w.log.slice(0, 40); }
    var ks = Object.keys(w.days).sort(function (a, b) { return Date.parse(b.replace(/-/g, '/')) - Date.parse(a.replace(/-/g, '/')); });
    ks.slice(120).forEach(function (x) { delete w.days[x]; });
    write(w); return add;
  }
  function buy(id) {
    var w = tick(read()), it = SHOP.filter(function (s) { return s.id === id; })[0];
    if (!it || w.coins < it.price) return false;
    w.coins -= it.price;
    if (it.decor) { if (w.decor.indexOf(id) < 0) w.decor.push(id); else w.inv[id] = (w.inv[id] || 0) + 1; }
    else if (it.outfit) { if (w.outfit.indexOf(id) < 0) w.outfit.push(id); }
    else w.inv[id] = (w.inv[id] || 0) + 1;
    write(w); return true;
  }
  function use(id) {
    var w = tick(read()), it = SHOP.filter(function (s) { return s.id === id; })[0];
    if (!it || !(w.inv[id] > 0)) return false;
    w.inv[id]--;
    if (it.hp) { w.pet.hp = Math.min(HP_MAX, w.pet.hp + it.hp); w.pet.fed = now(); w.pet.joy = Math.min(3, w.pet.joy + 1); }
    if (it.joy) w.pet.joy = Math.min(3, w.pet.joy + it.joy);
    write(w); return true;
  }
  function setName(n, nick) { var w = read(); w.pet.name = String(n || '').slice(0, 30); if (nick) w.pet.nick = String(nick).slice(0, 20); write(w); }
  function say(who, text) { var w = read(); w.pet.chat.push([who, text, now()]); w.pet.chat = w.pet.chat.slice(-30); write(w); }
  function state() { var w = tick(read()); write(w); w.streak = streak(w); w.mood = mood(w.pet); w.HP_MAX = HP_MAX; return w; }
  root.OW = { earn: earn, buy: buy, use: use, state: state, setName: setName, say: say, SHOP: SHOP, RATE: RATE, CAP: CAP, KEY: KEY, HP_MAX: HP_MAX, dk: dk };
})(this);
