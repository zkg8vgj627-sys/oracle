/* TREASURE HUNTING · ล่าสมบัติของเอส
   Athena's shield (เหรียญกลมหนึ่งอัน = หนึ่งม้วน 1,000) + น้อง thief (กองโจร, เหรียญหนึ่งอัน = แบงก์ร้อยหนึ่งใบ)
   แตะเหรียญเองทีละอัน แล้ว Athena หรือน้อง thief ขึ้นมาชมและอวยพร ไม่ซ้ำกันจนกว่าจะครบทุกประโยค
   มีพลุ และได้เหรียญเข้ากระเป๋ากลาง (OW.earn('money', ...))
   เหรียญจ่ายเฉพาะใบที่ไม่เคยได้มาก่อน: ถอยแล้วติ๊กใหม่ไม่ได้เหรียญซ้ำ
   iOS 12 safe: ES5 only */
(function () {
  'use strict';
  window.OW_NO_TOAST = true;   /* Arthur lives in this app: it shows coins itself */
  var KEY = 'vault-v1', DAY = 86400000;
  var V = document.getElementById('view'), FX = document.getElementById('fx');
  var S, BLESS = '';

  /* ---------- data ---------- */
  function blank() {
    return { v: 1, made: Date.now(), setup: false,
      shield: { have: 0, paid: 0, target: 30 },     /* have = ใบ, target = ม้วน */
      thief: { have: 0, paid: 0, target: 30 },      /* have = ใบ, target = ใบ (30 ใบ = 3,000 บาท) */
      hist: [] };
  }
  function load() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || !s.shield || !s.thief) s = blank();
    if (!s.hist) s.hist = [];
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function cap(k) { return k === 'shield' ? S.shield.target * 10 : S.thief.target; }

  /* ---------- helpers ---------- */
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function baht(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var TH_M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  function thDate(t) { var d = new Date(t); return d.getDate() + ' ' + TH_M[d.getMonth()] + ' ' + String(d.getFullYear() + 543).slice(2); }
  function hm(t) { var d = new Date(t); return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  function bind(sel, fn) { var el = V.querySelector(sel); if (el) el.onclick = fn; }
  function each(sel, fn) { var l = V.querySelectorAll(sel), i; for (i = 0; i < l.length; i++) fn(l[i]); }
  function wallet() { try { return window.OW ? OW.state() : null; } catch (e) { return null; } }
  function inCastle() { try { return !!localStorage.getItem('oracle-castle'); } catch (e) { return false; } }
  function nick() { var w = wallet(); return (w && (w.pet.nick || w.pet.name)) || 'อาเธอร์'; }

  /* ---------- Arthur ---------- */
  var LINES = {
    hello: ['คืนนี้จะออกล่าสมบัติไหมครับ เจ้าหญิง', 'โล่ของ Athena ยังรอม้วนถัดไปอยู่นะครับ', 'น้อง thief แอบมาถามว่าคืนนี้มีงานไหม 🦹', 'เงินสดในม้วนสวยที่สุดในปราสาทเลยครับ'],
    athena: [
      'ข้าเห็นความตั้งใจของเจ้าแล้ว เอส โล่นี้หนาขึ้นอีกชั้น',
      'ปัญญาคือการเตรียมพร้อมก่อนพายุจะมา และเจ้าทำได้ดีมาก',
      'ข้าขออวยพรให้ม้วนนี้คุ้มครองเจ้าในวันที่เจ้าต้องการมันที่สุด',
      'แม้แต่นกฮูกของข้ายังพยักหน้าให้เจ้า 🦉',
      'นักรบที่ฉลาดไม่รอให้ศึกมาถึงก่อนจึงหยิบโล่',
      'ม้วนที่ {n} แล้ว! ข้าจะสลักชื่อเจ้าไว้บนโล่นี้',
      'เจ้าไม่ได้แค่เก็บเงิน เจ้ากำลังสร้างความสบายใจให้ตัวเองในวันข้างหน้า',
      'ข้าอวยพรให้มือที่ม้วนเงินนี้ไม่มีวันขาดแคลน',
      'เอเธนส์สร้างกำแพงทีละก้อน เจ้าก็สร้างโล่ทีละม้วน',
      'วันนี้เจ้าเลือกอนาคตแทนความอยากชั่วครู่ ข้าภูมิใจในตัวเจ้า',
      'ขอให้ความตั้งใจของเจ้าแข็งแรงเหมือนหอกของข้า',
      'อีก {left} ม้วน แต่ข้ามองเห็นแล้วว่าเจ้าจะไปถึง',
      'ทุกม้วนคือคำสัญญาที่เจ้าให้ตัวเอง และเจ้าก็รักษามันไว้ได้',
      'ข้าขอให้ปีที่จะมาถึงของเจ้าสงบ มั่นคง และกล้าหาญ',
      'เสียงเพลงพระพิฆเนศกับพรของข้า วันนี้เจ้าได้รับทั้งสองอย่าง',
      'ความกล้าไม่ได้มาจากการไม่กลัว แต่มาจากการเตรียมตัวไว้แล้ว',
      'ข้ามองเห็นหญิงสาวที่ดูแลตัวเองได้ดี นั่นคือเจ้า',
      'โล่นี้ไม่ใช่ของข้าแล้ว มันเป็นของเจ้า เอส',
      'จงเดินต่ออย่างมั่นใจ เพราะข้างหลังเจ้ามีโล่แล้ว',
      'ข้าขอให้เงินทุกใบในม้วนนี้กลับมาหาเจ้าเป็นความสบายใจสองเท่า',
      'ผู้ที่วางแผนอย่างเงียบ ๆ คือผู้ชนะที่แท้จริง',
      'เจ้าทำได้อีกแล้ว! บนโอลิมปัสเขาพูดถึงเจ้ากันใหญ่',
      'หายใจลึก ๆ สักครั้ง เจ้ามาไกลกว่าที่คิดแล้วนะ',
      'ม้วนนี้ ข้าอวยพรให้มันปกป้องคนที่เจ้ารักด้วย',
      'ปัญญาบอกว่า เก็บก่อนแล้วค่อยใช้ และเจ้าก็ทำอย่างนั้นจริง ๆ',
      'ขอให้คืนนี้เจ้าหลับสบาย เพราะโล่ของเจ้าแข็งแรงขึ้นแล้ว',
      'ข้าเห็นวินัยของเจ้า และวินัยคืออาวุธที่คมที่สุด',
      'แม้แต่ Ares ก็ยังต้องยอมให้โล่ใบนี้',
      'ข้าวางมือบนศีรษะเจ้า ขอพรแห่งปัญญาจงอยู่กับเจ้า',
      'ทุกครั้งที่เจ้าแตะตรงนี้ ข้าจะมาอวยพรให้เจ้าเสมอ'
    ],
    thief: [
      'ปล้นสำเร็จ! ฉีกแบงก์ปลอมทิ้ง ทำลายหลักฐานได้เลย 💋',
      'ใบที่ {n} เข้ากระเป๋าแล้ว ไม่มีใครเห็น',
      'หัวขโมยมือสะอาดที่สุดในเมือง ก็คือเธอนี่แหละ',
      'แบงก์ปลอมหายไป แบงก์จริงงอกขึ้นมา มายากลชัด ๆ',
      'อีก {left} ใบ ทุนตั้งตัวก็มาแล้ว',
      'รอยลิปสติกรอยนี้สวยกว่าทุกรอยเลย',
      'ตำรวจยังไม่รู้เลยว่าเรารวยขึ้น 🤫',
      'ภารกิจคืนนี้: สำเร็จ',
      'ขโมยจากตัวเองเมื่อวาน ไปให้ตัวเองในวันพรุ่งนี้ แผนสุดยอด',
      'กองโจรของเราใหญ่ขึ้นอีกนิดแล้ว',
      'บอสบอกว่า เก่งมาก พรุ่งนี้ปล้นต่อนะ',
      'รอยจูบอีกรอย หลักฐานอีกชิ้นที่หายไป',
      'แผนนี้ไร้ที่ติจริง ๆ',
      'ธุรกิจในฝันของเธอใกล้เข้ามาอีกก้าวแล้ว',
      'ขโมยอย่างมีสไตล์ ต้องแบบนี้',
      'ไม่มีตู้เซฟไหนกันเราได้',
      'ใบละร้อย แต่ความภูมิใจประเมินค่าไม่ได้',
      'เงาในซอยกระซิบว่า เธอทำได้',
      'กระเป๋าหนักขึ้น ใจเบาขึ้น',
      'หน้ากากใบนี้เห็นเงินมาเยอะ แต่ไม่เคยเห็นใครตั้งใจเท่าเธอ'
    ],
    done: ['ครบเป้าแล้ว!!! ผมภูมิใจในตัวเจ้าหญิงที่สุดเลยครับ 👑', 'สำเร็จแล้วครับ! คืนนี้ทั้งปราสาทฉลองให้เจ้าหญิงคนเดียว'],
    undo: ['ถอยให้หนึ่งช่องแล้วครับ ไม่เป็นไรนะ', 'แก้ให้แล้วครับ ตัวเลขต้องตรงกับของจริงเสมอ']
  };
  function line(k) { return pick(LINES[k]); }
  /* a line that does not repeat until every line in the pool has been shown */
  function fresh(k) {
    var pool = LINES[k], bag, i, j, t;
    if (!S.bag) S.bag = {};
    bag = S.bag[k];
    if (!bag || !bag.length) {
      bag = []; for (i = 0; i < pool.length; i++) bag.push(i);
      for (i = bag.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
      if (S.last && S.last[k] === bag[bag.length - 1] && bag.length > 1) { t = bag[0]; bag[0] = bag[bag.length - 1]; bag[bag.length - 1] = t; }
    }
    i = bag.pop(); S.bag[k] = bag; if (!S.last) S.last = {}; S.last[k] = i;
    return pool[i];
  }

  /* ---------- pace: "ถ้าเก็บแบบนี้จะครบวันไหน" ---------- */
  function pace(k) {
    var now = Date.now(), from = now - 60 * DAY, got = 0, first = 0, i, h;
    for (i = 0; i < S.hist.length; i++) {
      h = S.hist[i];
      if (h.k !== k || h.t < from || h.d === 0) continue;
      got += h.d;
      if (h.d > 0 && (!first || h.t < first)) first = h.t;
    }
    var left = cap(k) - S[k].have;
    if (left <= 0) return { done: true };
    if (!first || got < 3 || now - first < 7 * DAY) return { wait: true };
    var perDay = got / ((now - first) / DAY);
    if (perDay <= 0) return { wait: true };
    return { eta: now + Math.ceil(left / perDay) * DAY, perWeek: Math.round(perDay * 7 * 10) / 10 };
  }
  function paceLine(k) {
    var p = pace(k);
    if (p.done) return '<div class="pace">ครบเป้าแล้ว ✨</div>';
    if (p.wait) return '<div class="pace dim">เก็บไปอีกสักสัปดาห์ จะบอกได้ว่าครบวันไหน</div>';
    return '<div class="pace">ถ้าเก็บแบบนี้ (ราว ' + p.perWeek + ' ใบต่อสัปดาห์) จะครบประมาณ <b>' + thDate(p.eta) + '</b></div>';
  }

  /* ---------- confetti ---------- */
  var COLORS = ['#e8c77a', '#f2a7c3', '#f8ecf2', '#8fe3b0', '#c08bd8', '#ffd98a'];
  function piece(cls, x, y, dx, dy, ms, rot) {
    var el = document.createElement('i');
    if (cls) el.className = cls;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.background = pick(COLORS);
    el.style.webkitTransition = el.style.transition = '-webkit-transform ' + ms + 'ms ease-out, transform ' + ms + 'ms ease-out, opacity ' + ms + 'ms ease-in';
    FX.appendChild(el);
    el.getBoundingClientRect();
    setTimeout(function () {
      var tf = 'translate3d(' + dx + 'px,' + dy + 'px,0) rotate(' + rot + 'deg)';
      el.style.webkitTransform = tf; el.style.transform = tf; el.style.opacity = '0';
    }, 20);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, ms + 120);
  }
  function sparkle(n) {
    var W = window.innerWidth || 360, H = window.innerHeight || 640, cx = W / 2, cy = H * 0.45, i, a, r;
    for (i = 0; i < (n || 18); i++) { a = Math.random() * Math.PI * 2; r = 50 + Math.random() * 90; piece('spark', cx, cy, Math.cos(a) * r, Math.sin(a) * r, 700 + Math.random() * 400, 0); }
  }
  function confetti(n) {
    var W = window.innerWidth || 360, H = window.innerHeight || 640, i;
    for (i = 0; i < (n || 90); i++) piece('', Math.random() * W, -20 - Math.random() * 60, (Math.random() - 0.5) * 160, H + 80, 1800 + Math.random() * 1400, Math.random() * 900);
  }
  function fireworks() {
    var k;
    for (k = 0; k < 4; k++) (function (k) { setTimeout(function () {
      var W = window.innerWidth || 360, H = window.innerHeight || 640, cx = W * (0.2 + Math.random() * 0.6), cy = H * (0.15 + Math.random() * 0.35), i, a, r;
      for (i = 0; i < 26; i++) { a = Math.random() * Math.PI * 2; r = 60 + Math.random() * 80; piece('spark', cx, cy, Math.cos(a) * r, Math.sin(a) * r, 900 + Math.random() * 500, 0); }
    }, k * 350); })(k);
  }
  var toastT;
  function toast(big, msg, sub) {
    var old = document.querySelector('.toast, .mini'); if (old) old.parentNode.removeChild(old);
    clearTimeout(toastT);
    var el = document.createElement('div');
    el.className = big ? 'toast' : 'mini';
    el.innerHTML = big ? '<b>' + esc(msg) + '</b>' + esc(sub || '') : esc(msg);
    el.onclick = function () { if (el.parentNode) el.parentNode.removeChild(el); };
    document.body.appendChild(el);
    toastT = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, big ? 3600 : 1800);
  }

  /* ---------- blessing pop-up ---------- */
  function bless(k, title, text, foot) {
    var old = document.querySelector('.blesscard'); if (old) old.parentNode.removeChild(old);
    var el = document.createElement('div');
    el.className = 'blesscard ' + k;
    el.innerHTML = '<div class="bpic">' + ((window.ART && ART[k === 'shield' ? 'athena' : 'thief']) || '') + '</div>' +
      '<div class="bwho">' + (k === 'shield' ? 'Athena ประทานพร' : 'น้อง thief กระซิบ') + '</div>' +
      '<b>' + esc(title) + '</b><p>' + esc(text) + '</p>' + (foot ? '<small>' + esc(foot) + '</small>' : '') +
      '<div class="tapclose">แตะเพื่อปิด</div>';
    el.onclick = function () { if (el.parentNode) el.parentNode.removeChild(el); };
    document.body.appendChild(el);
  }

  /* ---------- add / undo ---------- */
  function add(k, n) {
    var v = S[k], before = v.have, room = cap(k) - before;
    if (room <= 0) { toast(true, 'ครบเป้าแล้ว 👑', 'อยากเก็บต่อ ไปเพิ่มเป้าในหน้าตั้งค่าได้เลย'); return; }
    n = Math.min(n, room);
    v.have = before + n;
    S.hist.push({ t: Date.now(), k: k, d: n });
    if (S.hist.length > 600) S.hist = S.hist.slice(-600);
    /* coins only for notes never paid before */
    var nw = Math.max(0, v.have - Math.max(v.paid, before)), raw = nw * 3, tens = 0;
    if (nw) {
      tens = Math.floor(v.have / 10) - Math.floor(Math.max(v.paid, before) / 10);
      raw += tens * 10;
      if (v.have >= cap(k) && v.paid < cap(k)) raw += 30;
      v.paid = Math.max(v.paid, v.have);
    }
    save();
    var why = k === 'shield' ? "Athena's shield +" + n + ' ใบ' : 'กองโจร +' + n + ' ใบ';
    var got = (raw && window.OW) ? OW.earn('money', raw, why) : 0;
    var coin = got ? '+' + got + ' 🪙' : '';
    var unitsDone = k === 'shield' ? Math.floor(v.have / 10) : v.have;
    var unitsAll = k === 'shield' ? S.shield.target : S.thief.target;
    var say = fresh(k === 'shield' ? 'athena' : 'thief').replace(/\{n\}/g, unitsDone).replace(/\{left\}/g, unitsAll - unitsDone);
    if (v.have >= cap(k)) {
      fireworks(); confetti(140);
      bless(k, k === 'shield' ? "Athena's shield ครบ " + unitsAll + ' ม้วนแล้ว!' : 'กองโจรครบ ' + baht(unitsAll * 100) + ' บาทแล้ว!', say, nick() + ': ' + line('done') + (coin ? ' ' + coin : ''));
    } else {
      if (k === 'shield') { confetti(80); sparkle(24); } else { sparkle(22); if (v.have % 10 === 0) confetti(60); }
      bless(k, k === 'shield' ? 'ม้วนที่ ' + unitsDone + ' ✦' : 'ใบที่ ' + unitsDone + ' 💋', say, coin);
    }
    save();
    BLESS = k; home(); BLESS = '';
  }
  function undo(k) {
    var v = S[k];
    if (v.have <= 0) return;
    var d = k === 'shield' ? (v.have % 10 || 10) : 1;
    v.have -= d;
    S.hist.push({ t: Date.now(), k: k, d: -d });
    save();
    toast(false, '↶ ถอยหนึ่งช่อง');
    home(line('undo'));
  }

  /* ---------- screens ---------- */
  function header() {
    var w = wallet();
    var purse = w ? '🪙 ' + w.coins + '<small>🔥 ' + w.streak.n + ' วัน · ' + esc(w.pet.nick || 'อาเธอร์') + ' ' + (w.mood === 'sleep' ? '💤' : w.mood === 'sad' ? '🥺' : w.mood === 'happy' ? '😊' : '🦇') + '</small>' : '<small>ยังไม่เจอกระเป๋าเหรียญ</small>';
    return '<div class="top"><div class="brand">✦ TREASURE HUNTING</div><div class="purse" id="purse">' + purse + '</div></div>';
  }
  var COIN_SH = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#e8c77a" stroke="#a8823c" stroke-width="2"/><circle cx="20" cy="20" r="14" fill="none" stroke="#fff3c8" stroke-width="1" opacity=".7"/><path d="M20 9 L29 12 Q29 24 20 31 Q11 24 11 12 Z" fill="#c9a25a" stroke="#8a6a2a" stroke-width="1.2"/><path d="M20 13 L20 27 M15 18 L25 18" stroke="#fff3c8" stroke-width="1.6"/></svg>';
  var COIN_TH = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#f2a7c3" stroke="#c9355f" stroke-width="2"/><circle cx="20" cy="20" r="14" fill="none" stroke="#fff" stroke-width="1" opacity=".55"/><path d="M11 19 Q15 13 20 17 Q25 13 29 19 Q25 22 20 21 Q15 22 11 19 Z" fill="#e0457a"/><path d="M12 20 Q20 30 28 20 Q20 25 12 20 Z" fill="#b8284f"/></svg>';
  function tokens(k) {
    var v = S[k], all = k === 'shield' ? v.target : v.target, done = k === 'shield' ? Math.floor(v.have / 10) : v.have,
      part = k === 'shield' ? v.have % 10 : 0, h = '', i;
    for (i = 0; i < all; i++) {
      if (i < done) h += '<button class="tok on" data-tok="' + k + '" data-i="' + i + '" aria-label="ช่อง ' + (i + 1) + ' เต็มแล้ว">' + (k === 'shield' ? COIN_SH : COIN_TH) + '</button>';
      else if (i === done && part) h += '<button class="tok part" data-tok="' + k + '" data-i="' + i + '" aria-label="ช่อง ' + (i + 1) + '"><i style="height:' + (part * 10) + '%"></i><span>' + (i + 1) + '</span></button>';
      else h += '<button class="tok' + (i === done ? ' next' : '') + '" data-tok="' + k + '" data-i="' + i + '" aria-label="ช่อง ' + (i + 1) + '"><span>' + (i + 1) + '</span></button>';
    }
    return '<div class="toks">' + h + '</div>';
  }
  function shieldCard() {
    var v = S.shield, rolls = Math.floor(v.have / 10), loose = v.have % 10;
    var pct = Math.min(100, Math.round(v.have / (v.target * 10) * 100));
    return '<div class="vault shield"><div class="vhead"><div class="pic' + (BLESS === 'shield' ? ' bless' : '') + '">' + ((window.ART && ART.athena) || '') + '</div><div><div class="vname">🛡 Athena\'s shield</div><div class="vsub">เงินฉุกเฉิน · เหรียญละ 1 ม้วน (1,000)</div>' +
      '<div class="count">' + rolls + ' <small>/ ' + v.target + ' ม้วน</small></div><div class="vsub">' + baht(v.have * 100) + ' / ' + baht(v.target * 1000) + ' บาท</div></div></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      tokens('shield') +
      (loose ? '<div class="notes">ม้วนถัดไปมีแล้ว <b>' + loose + '/10</b> ใบ</div>' : '') +
      (S.setup ? paceLine('shield') +
      '<div class="hint2">ม้วนเสร็จหนึ่งม้วน แตะเหรียญถัดไป แล้ว Athena จะมาอวยพร <button class="ghost undo" id="su">↶ ถอย</button></div>' : '') + '</div>';
  }
  function thiefCard() {
    var v = S.thief;
    var pct = Math.min(100, Math.round(v.have / v.target * 100));
    return '<div class="vault thief"><div class="vhead"><div class="pic' + (BLESS === 'thief' ? ' bless' : '') + '">' + ((window.ART && ART.thief) || '') + '</div><div><div class="vname">🦹 น้อง thief · กองโจร</div><div class="vsub">ทุนตั้งตัว · เหรียญละ 1 ใบ (100)</div>' +
      '<div class="count">' + v.have + ' <small>/ ' + v.target + ' ใบ</small></div><div class="vsub">' + baht(v.have * 100) + ' / ' + baht(v.target * 100) + ' บาท</div></div></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      tokens('thief') +
      (S.setup ? paceLine('thief') +
      '<div class="hint2">แลกแบงก์ปลอมเป็นแบงก์จริงได้หนึ่งใบ แตะเหรียญถัดไป <button class="ghost undo" id="tu">↶ ถอย</button></div>' : '') + '</div>';
  }
  function home(say) {
    var start = !S.setup;
    V.innerHTML = header() +
      (start ? '<div class="startbox"><b>' + (S.made && S.hist.length ? 'แก้จำนวนที่มีอยู่' : 'เริ่มล่าสมบัติกันครับ ✦') + '</b>' +
        'ตอนนี้มีอยู่แล้วเท่าไหร่ แตะเหรียญให้ถึงจำนวนนั้นได้เลย<br>🛡 หนึ่งเหรียญคือหนึ่งม้วน (1,000 บาท)<br>💋 หนึ่งเหรียญคือแบงก์ร้อยหนึ่งใบ<br>' +
        '<small>แตะเหรียญที่ระบายแล้วอีกครั้งเพื่อลดลง ช่วงนี้ยังไม่นับเหรียญรางวัลนะครับ</small>' +
        '<button class="gold wide" id="go">เสร็จแล้ว เริ่มล่าสมบัติ!</button></div>'
        : '<div class="arthur">' + esc(nick()) + ': ' + esc(say || line('hello')) + '</div>') +
      shieldCard() + thiefCard() +
      '<button class="ghost wide castle" id="castle">🦇 ไปหา' + esc(nick()) + 'ที่ปราสาท</button>' +   /* Arthur lives here now: the castle opens inside this icon */
      '<button class="ghost wide" id="set">⚙ ตั้งค่า · แก้ตัวเลข · สำรองข้อมูล</button>' +
      '<p class="note">ได้เหรียญเฉพาะช่องใหม่ ถอยแล้วแตะใหม่จะไม่ได้ซ้ำ · ครบม้วนหรือครบสิบใบได้โบนัส</p>';
    each('[data-tok]', function (el) {
      el.onclick = function () {
        var k = el.getAttribute('data-tok'), i = +el.getAttribute('data-i');
        if (start) { mark(k, i); return; }
        if (/\bon\b/.test(el.className)) { sparkle(8); toast(false, k === 'shield' ? 'ม้วนนี้อยู่ในโล่แล้ว ✦' : 'ใบนี้ปล้นมาแล้ว 💋'); return; }
        add(k, k === 'shield' ? 10 - (S.shield.have % 10) : 1);
      };
    });
    bind('#go', function () {
      S.shield.paid = Math.max(S.shield.paid, S.shield.have); S.thief.paid = Math.max(S.thief.paid, S.thief.have);   /* what she had before never pays coins */
      S.setup = true; save(); confetti(60);
      home('เรียบร้อยครับ! ต่อไปเก็บได้เมื่อไหร่ แตะเหรียญถัดไปได้เลย');
    });
    bind('#su', function () { undo('shield'); });
    bind('#tu', function () { undo('thief'); });
    bind('#set', function () { setup(); });
    bind('#castle', function () { location.href = '../castle/'; });
    bind('#purse', function () { location.href = '../castle/'; });
  }
  /* start mode: tap coin i to say "I have i+1 already"; tap the last filled coin again to go one down */
  function mark(k, i) {
    var v = S[k], unit = k === 'shield' ? 10 : 1, now = Math.floor(v.have / unit), want = i + 1;
    if (want === now) want = i;
    v.have = Math.min(cap(k), want * unit);
    save(); sparkle(6); home();
  }
  function num(id, def) { var x = parseInt((V.querySelector(id) || {}).value, 10); return isNaN(x) || x < 0 ? def : x; }
  function setup() {
    var sh = S.shield, th = S.thief, h = header() + '<h3>ตั้งค่า</h3>';
    h += '<button class="ghost wide" id="fix">✎ แก้จำนวนที่มี (แตะเหรียญเอา)</button>';
    h += '<div class="vault shield"><div class="vname">🛡 Athena\'s shield</div>' +
      '<label>เป้ากี่ม้วน (ม้วนละ 1,000 บาท)</label><input type="number" inputmode="numeric" id="starget" value="' + sh.target + '"></div>';
    h += '<div class="vault thief"><div class="vname">🦹 กองโจร</div>' +
      '<label>เป้ากี่บาท</label><input type="number" inputmode="numeric" id="ttarget" value="' + (th.target * 100) + '"></div>';
    h += '<button class="gold wide" id="ok">บันทึกเป้า</button><button class="ghost wide" id="back">กลับ</button>';
    h += '<h3>สำรองข้อมูล</h3><p class="note">ก๊อปรหัสนี้เก็บไว้ (เช่นในโน้ต) ถ้าต้องเพิ่มไอคอนใหม่ เอามาวางแล้วกดกู้คืน ตัวเลขจะกลับมาครบ</p>' +
      '<button class="ghost wide" id="bk">สร้างรหัสสำรอง</button><textarea id="code" placeholder="รหัสสำรองจะขึ้นที่นี่ หรือวางรหัสเพื่อกู้คืน"></textarea>' +
      '<button class="ghost wide" id="rs">กู้คืนจากรหัส</button>';
    h += '<h3>ล่าสุด</h3><div class="log">' + S.hist.slice(-15).reverse().map(function (x) {
      return '<div>' + thDate(x.t) + ' ' + hm(x.t) + ' · ' + (x.k === 'shield' ? '🛡 ' + (x.d > 0 ? '+' : '') + (x.d / 10) + ' ม้วน' : '💋 ' + (x.d > 0 ? '+' : '') + x.d + ' ใบ') + '</div>';
    }).join('') + '</div>';
    V.innerHTML = h;
    bind('#fix', function () { S.setup = false; save(); home(); window.scrollTo && window.scrollTo(0, 0); });
    bind('#ok', function () {
      sh.target = Math.max(1, num('#starget', sh.target));
      th.target = Math.max(1, Math.ceil(num('#ttarget', th.target * 100) / 100));
      sh.have = Math.min(sh.have, sh.target * 10); th.have = Math.min(th.have, th.target);
      save(); home('ตั้งเป้าใหม่ให้แล้วครับ');
    });
    bind('#back', function () { home(); });
    bind('#bk', function () {
      var c = 'VAULT1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
      var ta = V.querySelector('#code'); ta.value = c; ta.focus(); ta.select();
    });
    bind('#rs', function () {
      var c = (V.querySelector('#code').value || '').replace(/\s/g, '');
      try {
        if (c.indexOf('VAULT1:') !== 0) throw 0;
        var s = JSON.parse(decodeURIComponent(escape(atob(c.slice(7)))));
        if (!s.shield || !s.thief) throw 0;
        S = s; if (!S.hist) S.hist = []; S.setup = true; save();
        home('กู้คืนครบแล้วครับ');
      } catch (e) { toast(true, 'รหัสไม่ถูกต้อง', 'ลองก๊อปมาใหม่ทั้งหมดนะครับ'); }
    });
  }

  /* ---------- start ---------- */
  S = load();
  home();
  window.TREASURE = window.VAULT = { get: function () { return S; }, add: add, undo: undo, pace: pace, home: home };
  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
})();
