/* ปราสาทอาเธอร์ · หน้าแรกของไอคอนรวม (NITI, GEO//LORE, เครื่องพยากรณ์, π) ใช้กระเป๋าเหรียญเดียวกัน
   iOS 12 safe: ES5 only */
(function () {
  'use strict';
  var V = document.getElementById('view');
  window.OW_NO_TOAST = true;   /* Arthur is right here, no need for the coin note */
  try { localStorage.setItem('oracle-castle', '1'); } catch (e) {}

  var APPS = [
    { id: 'niti', icon: '📚', name: 'NITI//LAW', sub: 'ทวนกฎหมาย', url: '../niti/' },
    { id: 'geolore', icon: '🗺', name: 'GEO//LORE', sub: 'แผนที่โลก', url: '../geolore/' },
    { id: 'oracle', icon: '🔮', name: 'เครื่องพยากรณ์', sub: 'Doomsday', url: '../' },
    { id: 'pi', icon: 'π', name: 'ท่องพาย', sub: 'π', url: '../pi/' },
    { id: 'money', icon: '🛡', name: 'Treasure Hunting', sub: 'Athena · กองโจร', url: '../money/' }
  ];
  var LABEL = { niti: '📚 NITI', geolore: '🗺 GEO', oracle: '🔮 พยากรณ์', pi: 'π ท่องพาย', money: '🛡 Treasure', shop: '🛒 ร้าน' };
  var KEYS = { niti: 'niti-v1', geolore: 'geolore.v1', oracle: 'ddoracle.v1', pi: 'piapp.v1', wallet: 'oracle-wallet' };
  var MOOD = { happy: 'มีความสุข', ok: 'เฉย ๆ', sad: 'หิวและเหงา', sleep: 'หลับอยู่ในโลง', miss: 'คิดถึง', tipsy: 'มึน ๆ', perky: 'ตาสว่าง', calm: 'ใจสงบ', cozy: 'อุ่นใจ', party: 'ครึกครื้น', full: 'อิ่มเอม', touched: 'ซึ้งใจ', shy: 'เขิน ๆ', confused: 'งง ๆ', spooked: 'ตกใจ', meh: 'ไม่ค่อยปลื้ม' };
  var FACE = { happy: '🧛\u200d♂️', ok: '🧛\u200d♂️', sad: '🥺', sleep: '⚰️', miss: '🥺', tipsy: '🥴', perky: '😳', calm: '😌', cozy: '😊', party: '🥳', full: '😋', touched: '🥹', shy: '☺️', confused: '🤔', spooked: '😱', meh: '😒' };
  var CATS = [['blood', '🩸 เลือด'], ['food', '🍝 ของกิน'], ['drink', '☕ เครื่องดื่ม'], ['decor', '🕯 แต่งปราสาท'], ['outfit', '🎩 ชุด'], ['gift', '🎁 เซอร์ไพรส์']];
  var shopCat = 'blood', flash = '', moveArmed = null;
  /* new face: wallet mood -> face emotion (arthur-face.js); a reply's face stays a few seconds */
  var FACE_EMO = { happy: 'idle', ok: 'idle', sad: 'sad', sleep: 'sleep', miss: 'sulk', tipsy: 'tipsy', perky: 'surprised', calm: 'calm', cozy: 'happy', party: 'joy', full: 'happy', touched: 'touched', shy: 'shy', confused: 'confused', spooked: 'surprised', meh: 'meh' };
  var react = null, idleT = null, showUnk = false;
  var AF = window.ARTHUR_FACE, AB = window.ARTHUR_BRAIN;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function each(sel, fn) { Array.prototype.forEach.call(V.querySelectorAll(sel), fn); }
  function bind(sel, fn) { var el = V.querySelector(sel); if (el) el.onclick = fn; }
  function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function thDay(t) { return new Date(t).toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' }); }
  function go(url) { location.href = url; }
  function today() { return OW.dk(Date.now()); }
  function owned(w, id) { var o = (w.own || {})[id]; if (o) return o; var it = OW.item(id); if (!it) return 0; var had = (it.decor ? w.decor : w.outfit).indexOf(id) > -1; return had ? 1 + (it.decor ? (w.inv[id] || 0) : 0) : 0; }

  /* ---------- what Arthur calls her: เอส by default, แม่ once she calls herself แม่ ---------- */
  function me() { var w = OW.state(); return w.pet.callMe || 'เอส'; }
  function fill(t, extra) {
    var w = OW.state();
    t = String(t).replace(/\{me\}/g, me()).replace(/\{n\}/g, w.pet.nick || 'อาเธอร์');
    if (extra) for (var k in extra) t = t.replace(new RegExp('\\{' + k + '\\}', 'g'), extra[k]);
    return t;
  }

  /* ---------- lines ---------- */
  var L = {
    hello: ['มาช้าอีกแล้วนะครับ{me} ผมรอในโลงจนเลือดจะแห้งแล้ว', 'อ้าว มาแล้วเหรอ ฮึ่ม นึกว่าลืมผมไปแล้ว', 'ได้ยินเสียงประตูปราสาทแล้วรู้เลยว่า{me}มา ...ผมไม่ได้ดีใจนะครับ'],
    mood: {
      happy: ['ผมสบายดีครับ อิ่มแล้วก็อารมณ์ดี', 'กำลังเช็ดเขี้ยวให้เงาอยู่ครับ', 'นั่งอ่านหนังสือรอ{me}อยู่ครับ'],
      ok: ['ก็โอเคครับ แต่ถ้ามีเลือดสักถุงจะดีมาก', 'นั่งนับค้างคาวบนเพดานอยู่ครับ ได้ 12 ตัวแล้ว'],
      sad: ['หิวครับ... ไปเก็บเหรียญมาซื้อเลือดให้ผมหน่อยได้ไหม', 'ปราสาทเงียบจัง ผมหิวด้วยครับ'],
      miss: ['ไม่ได้เจอกันสองวันแล้ว ผมคิดถึง{me}นะครับ', 'ผมนั่งดูประตูอยู่ทั้งวันเลยครับ'],
      tipsy: ['ฮึก... สบายดีมากกก ทำไมพื้นมันเอียงล่ะครับ', 'ผม... ผมไม่ได้เมานะครับ ฮึก', 'ห้องหมุนช้า ๆ สวยดีครับ ฮึก'],
      perky: ['ตาสว่างมากครับ! อยากทำอะไรสักอย่าง', 'กาแฟเมื่อกี้ทำให้ผมนั่งไม่ติดเลยครับ'],
      calm: ['ใจสงบดีครับ กลิ่นกุหลาบยังอยู่ในห้องเลย', 'นั่งฟังฝนอยู่ครับ สบายใจ'],
      cozy: ['อุ่น ๆ ในอกเลยครับ', 'ห่มผ้านั่งข้างเทียนอยู่ครับ'],
      party: ['อยากเปิดเพลงเต้นรำในห้องโถงเลยครับ!', 'คืนนี้ปราสาทครึกครื้นมากครับ'],
      full: ['อิ่มเอมมากครับ ได้กินของที่อยากแล้ว', 'ท้องอุ่น ใจฟูเลยครับ'],
      sleep: ['zzz... (อาเธอร์หลับอยู่ในโลง ป้อนเลือดแล้วจะตื่น)'],
      touched: ['ยังซึ้งใจไม่หายเลยครับ', 'ผมเก็บของขวัญไว้ข้างโลงแล้วครับ'],
      shy: ['ยังเขินอยู่เลยครับ อย่ามองนาน', 'ผม... ไม่ได้หน้าแดงนะครับ'],
      confused: ['ผมยังงงอยู่นิดนึงครับ ว่ามันใช้ยังไง', 'คิดอยู่ว่าของเมื่อกี้คืออะไรครับ'],
      spooked: ['หัวใจ (ที่ไม่เต้น) ยังตกใจอยู่เลยครับ', 'ขอนั่งพักแป๊บนะครับ เมื่อกี้ตกใจมาก'],
      meh: ['ไม่เป็นไรครับ ผมเก็บไว้ก่อน', 'อืม... ขอบคุณที่นึกถึงครับ']
    },
    gift: {
      happy: ['{icon} {item}! ให้ผมจริงเหรอครับ ดีใจมาก', 'ว้าว {icon} {item} ผมชอบมากเลยครับ{me}'],
      touched: ['{icon} {item}... {me}นึกถึงผมด้วยเหรอครับ 🥹', 'ผมจะเก็บ {icon} {item} ไว้อย่างดีเลยครับ ซึ้งมาก'],
      shy: ['เอ่อ... {icon} {item} ให้ผมเหรอครับ ผมเขินนะ', 'ขอบคุณครับ... ผมไม่รู้จะพูดยังไงเลย ☺️'],
      party: ['{icon} {item}! คืนนี้ต้องฉลองแล้วครับ 🥳', 'เปิดเพลงเลยครับ ได้ {icon} {item} ด้วย!'],
      cozy: ['{icon} {item} ทำให้ปราสาทอุ่นขึ้นเยอะเลยครับ', 'อุ่นใจจังครับ ได้ {icon} {item} จาก{me}'],
      calm: ['{icon} {item}... ใจสงบดีครับ', 'ผมนั่งมอง {icon} {item} เงียบ ๆ อยู่ครับ สบายใจ'],
      perky: ['{icon} {item}! ตื่นเต้นจนนั่งไม่ติดเลยครับ', 'ตาสว่างเลยครับ! {icon} {item} เจ๋งมาก'],
      tipsy: ['ฮึก... {icon} {item} หมุนได้ด้วยเหรอครับ', 'ผมได้ {icon} {item} แล้ว... ทำไมมีสองอันล่ะครับ ฮึก'],
      full: ['{icon} {item} อิ่มเอมใจมากครับ', 'ท้องอุ่น ใจฟู ขอบคุณสำหรับ {icon} {item} ครับ'],
      confused: ['{icon} {item}... อันนี้ใช้ยังไงเหรอครับ 🤔', 'ผมหมุนดู {icon} {item} มาสามรอบแล้ว ยังไม่เข้าใจเลยครับ'],
      spooked: ['อ๊ะ! {icon} {item}!? ตกใจหมดเลยครับ 😱', 'ผมเกือบกลายเป็นค้างคาวบินหนีแล้วครับ {icon} {item} นี่!'],
      meh: ['{icon} {item}... ขอบคุณครับ แต่ผมว่าไม่ค่อยเข้ากับปราสาทเท่าไหร่', 'อืม {icon} {item} ผมเก็บไว้ในตู้ก่อนนะครับ']
    },
    wish: ['อยากกิน{icon} {item}ครับ ซื้อให้หน่อยสิ ไม่ซื้อผมงอน', 'วันนี้ผมอยากได้{icon} {item}ครับ อย่าทำเป็นไม่ได้ยินนะ', 'ถ้ามี{icon} {item}ผมจะยอมให้ลูบหัวสามครั้งเลยครับ'],
    wishGot: ['วันนี้ได้กินของที่อยากแล้วครับ ตอนนี้แค่อยากให้{me}มาคุยด้วย ...แป๊บเดียวก็ได้', 'อิ่มใจแล้วครับ ขอบคุณที่จำได้ (ผมก็จำไว้เหมือนกัน)'],
    wishHungry: ['ของกินไว้ทีหลังครับ ตอนนี้เลือดก่อน หิวจนเขี้ยวสั่นแล้ว แต่ถ้ามี{icon} {item}ด้วยก็...ไม่ปฏิเสธนะ'],
    study: ['ไปเลยครับ ทำจบข้อนึงแล้วกลับมาอวดผมนะ', 'ขยันจัง...ไปสิครับ ผมจับเวลาอยู่', 'เย้ เหรียญมาแล้ว เอ๊ย {me}สู้ ๆ ครับ', '{me}เก่งที่สุดเลย ผมจะนั่งเฝ้าหน้าต่างรอ'],
    love: ['ผมก็คิดถึง{me}ครับ 🦇', 'กอดแน่น ๆ เลยครับ ระวังเขี้ยวนิดนึงนะ', 'ดีใจทุกครั้งที่{me}เปิดประตูมาครับ'],
    tired: ['พักก่อนก็ได้ครับ{me} วันนี้ทำแค่ข้อเดียวก็นับแล้ว', 'มานั่งจิบชากุหลาบกับผมก่อนไหมครับ ไม่ต้องรีบ', 'ผมอยู่ตรงนี้นะครับ เหนื่อยก็พักได้ สัปดาห์นึงพักได้วันนึงอยู่แล้ว'],
    night: ['ฝันดีครับ{me} ผมจะเฝ้าปราสาทให้เอง', 'นอนเถอะครับ พรุ่งนี้ค่อยมาเล่าให้ฟังนะ', 'ราตรีสวัสดิ์ครับ คืนนี้พระจันทร์สวยมาก'],
    thanks: ['ยินดีครับ', 'ไม่เป็นไรเลยครับ', 'ด้วยความยินดีครับ{me}'],
    garlic: ['กระเทียม!? จะฆ่าผมเหรอครับ ...ล้อเล่น นิดหน่อยได้ แต่ขอเป็นสปาเกตตี้ครีมดีกว่า'],
    fallback: ['ครับ ๆ ผมฟังอยู่', 'อืม... {me}เล่าต่อสิครับ', 'ผมยังไม่ค่อยเข้าใจ แต่ชอบเวลา{me}มาคุยนะครับ', 'จริงเหรอครับ ผมว่า{me}พูดถูก'],
    fed: {
      blood: ['หม่ำ! อร่อยมากครับ', 'ตื่นเต็มตาแล้วครับ ขอบคุณนะ', 'เลือดอุ่น ๆ ชื่นใจที่สุดครับ'],
      food: ['อร่อยมากครับ{me}', 'ฮืม... {item}นี่ดีจริง ๆ ครับ', 'ไม่คิดว่าแวมไพร์จะชอบของกินแบบนี้ แต่ชอบมากครับ'],
      drink: ['ชื่นใจครับ', 'อร่อยครับ ขอบคุณนะ{me}'],
      coffee: ['ตาสว่างเลยครับ! วันนี้อ่านได้อีกสิบข้อ'],
      cocktail: ['ฮึก... ทำไมห้องหมุน ๆ ล่ะครับ 🍸', 'อร่อย... แต่หัวผมลอย ๆ ครับ ฮึก'],
      wish: ['นี่มันของที่ผมอยากกินพอดีเลย! {me}รู้ใจที่สุดครับ', 'จำได้ด้วยเหรอครับ ดีใจมากเลย 🥹'],
      decor: ['ปราสาทสวยขึ้นเยอะเลยครับ'], outfit: ['ใส่แล้วเท่ไหมครับ']
    }
  };
  var ME = (window.PET_ME || []);

  /* ---------- simple chat: keywords in Thai ---------- */
  function reply(text) {
    var t = String(text || '').toLowerCase(), w = OW.state();
    if (/แม่/.test(t)) OW.set('callMe', 'แม่'); else if (/เอส/.test(t)) OW.set('callMe', 'เอส');
    if (w.mood === 'sleep') return { say: pick(L.mood.sleep) };
    var tip = w.mood === 'tipsy' ? 'ฮึก... ' : '';
    function r(a, ex) { return tip + fill(pick(a), ex); }
    if (/กระเทียม/.test(t)) return { say: r(L.garlic) };
    if (/(อยากกิน|หิว|กินอะไร|อยากได้|ดื่มอะไร|กินไร)/.test(t)) {
      var x = OW.wish(), ex = { icon: x.item.icon, item: x.item.name };
      if (x.got) return { say: r(L.wishGot) };
      return { say: r(w.pet.hp <= 2 ? L.wishHungry : L.wish, ex), shop: x.item.cat };
    }
    if (/(อ่าน|เรียน|ทวน|หาเลี้ยง|หาเงิน|ทำงาน|เก็บเหรียญ|ไปทำ|ติว)/.test(t)) return { say: r(L.study), door: true };
    if (/(เหนื่อย|ท้อ|เครียด|เศร้า|ไม่ไหว|เบื่อ)/.test(t)) return { say: r(L.tired) };
    if (/(ฝันดี|ราตรี|ไปนอน|ง่วง|นอนแล้ว)/.test(t)) return { say: r(L.night) };
    if (/(รัก|คิดถึง|กอด)/.test(t)) return { say: r(L.love) };
    if (/(ขอบคุณ|ขอบใจ|thank)/.test(t)) return { say: r(L.thanks) };
    if (/(เหรียญ|เงิน|coin)/.test(t)) {
      var got = 0, d = w.days[today()] || {}; for (var k in d) got += d[k];
      return { say: tip + 'ตอนนี้มี 🪙 ' + w.coins + ' เหรียญครับ วันนี้ได้มา ' + got + ' เหรียญ' };
    }
    if (/(ตัวเอง|เป็นใคร|ชื่ออะไร|มาจากไหน)/.test(t) && ME.length) return { say: tip + fill(pick(ME)) };
    if (/(ซอย|นิทาน|เรื่องเล่า|เล่าเรื่อง)/.test(t) && (window.PET_STORY || []).length) return { say: tip + fill(pick(window.PET_STORY)) };
    if (/(ทำอะไร|เป็นไง|เป็นยังไง|สบายดี|โอเคไหม|ไหวไหม)/.test(t)) return { say: r(L.mood[w.mood] || L.mood.ok) };
    if (/(สวัสดี|หวัดดี|มาแล้ว|hello|hi)/.test(t)) return { say: r(L.hello) };
    return { say: r(L.fallback) };
  }

  /* ---------- NITI today, read from NITI's own save ---------- */
  function nitiToday() {
    var s; try { s = JSON.parse(localStorage.getItem(KEYS.niti) || 'null'); } catch (e) { s = null; }
    if (!s || !s.today || s.today.d !== today()) return null;
    return s.today.ids.map(function (id) {
      var p = id.split('|'), u = (s.u || {})[id], done = !!(u && u.last && OW.dk(u.last) === today());
      return { name: 'LAW' + p[0] + ' ' + p[1] + (+p[2] > 0 ? ' ภาค ' + (+p[2] + 1) : ''), done: done };
    });
  }

  /* ---------- MAIN ---------- */
  function main() {
    var w = OW.state(), p = w.pet, hp = '', i;
    for (i = 0; i < w.HP_MAX; i++) hp += '<i class="' + (i < p.hp ? 'on' : '') + '"></i>';
    var fit = w.outfit.map(function (id) { var it = OW.item(id); return it ? it.icon : ''; }).join('');
    var dayCoins = w.days[today()] || {};
    var h = '<div class="top"><span class="brand">🏰 ปราสาทอาเธอร์</span><span class="clock">' + hhmm(Date.now()) + '</span></div>';
    h += '<div class="castle ' + w.mood + '"><div class="decor">' + w.decor.map(function (id) { var it = OW.item(id), n = owned(w, id); return it ? it.icon + (n > 1 ? '<sup>×' + n + '</sup>' : '') : ''; }).join(' ') + '</div>' +
      (AF ? '<div class="pface" id="pface" role="img" aria-label="หน้าอาเธอร์ แตะเพื่อลูบหัว"></div>' + (fit ? '<div class="fit">' + fit + '</div>' : '') : '<div class="pbig">' + (FACE[w.mood] || '🧛\u200d♂️') + fit + '</div>') + '<div class="pname">' + esc(p.name) + '</div>' + (AF ? '<button class="ghost small look" id="look">🎭 สลับลุค</button>' : '') + '<div class="hp">' + hp + '</div>' +
      '<div class="small">' + esc(p.nick || 'อาเธอร์') + ' · ' + (MOOD[w.mood] || 'เฉย ๆ') + ' · 🪙 ' + w.coins + ' · 🔥 ' + w.streak.n + ' วัน</div></div>';
    if (flash) { h += '<div class="flash">' + esc(flash) + '</div>'; flash = ''; }
    /* today */
    var nt = nitiToday();
    h += '<div class="box today"><b>📋 วันนี้</b>' + (nt ? nt.map(function (x) { return '<div class="tline' + (x.done ? ' ok' : '') + '">' + (x.done ? '✓ ' : '🌱 ') + esc(x.name) + '</div>'; }).join('') +
      '<div class="dim small">ใบที่ถึงรอบทวน ดูในห้อง NITI</div>' : '<div class="dim small">เปิดประตู NITI เพื่อดูแผนวันนี้</div>') + '</div>';
    /* doors */
    h += '<div class="doors">' + APPS.map(function (a) {
      var got = dayCoins[a.id] || 0;
      if (a.soon) return '<button class="door soon" disabled><span class="di">' + a.icon + '</span><b>' + a.name + '</b><small>เร็ว ๆ นี้</small></button>';
      return '<button class="door" data-door="' + a.id + '"><span class="di">' + a.icon + '</span><b>' + a.name + '</b><small>' + a.sub + (got ? ' · +' + got + ' วันนี้' : '') + '</small></button>';
    }).join('') + '</div>';
    /* chat */
    var chat = p.chat.slice(-20);   /* about 5 show at once, scroll up for older ones */
    if (!chat.length) chat = [['pet', fill(pick(L.hello)), Date.now()]];
    var lastPet = -1; chat.forEach(function (m, j) { if (m[0] !== 'me') lastPet = j; });
    var mini = AF ? AF.svg(react && react.until > Date.now() ? react.k : (FACE_EMO[w.mood] || 'idle'), {}) : '';
    h += '<div class="chat" id="chat">' + chat.map(function (m, j) {
      var b = '<div class="bub ' + (m[0] === 'me' ? 'me' : 'pet') + '">' + esc(m[1]) + '</div>';
      return j === lastPet && mini ? '<div class="prow"><div class="mini">' + mini + '</div>' + b + '</div>' : b;
    }).join('') + '</div>';
    h += '<form class="say" id="sayf"><input id="sayi" type="text" maxlength="120" autocomplete="off" placeholder="พิมพ์คุยกับอาเธอร์..."><button class="primary" type="submit">ส่ง</button></form>';
    h += '<div class="chips">' + ['อยากกินอะไรไหม', 'ทำอะไรอยู่', 'เดี๋ยวไปอ่านหนังสือนะ', 'เล่าเรื่องตัวเองหน่อย', 'tell me a joke', 'ฝันดีนะ'].map(function (c) { return '<button class="chip" data-say="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>';
    if (p.door) h += '<button class="ghost wide" data-door="niti">📚 ไปห้อง NITI</button>';
    /* bag */
    var inv = OW.SHOP.filter(function (it) { return w.inv[it.id] > 0 && it.use; });
    h += '<h3>🎒 กระเป๋า</h3>' + (inv.length ? inv.map(function (it) {
      return '<div class="item"><span>' + it.icon + ' ' + esc(it.name) + ' ×' + w.inv[it.id] + '</span><button class="ghost small" data-use="' + it.id + '">' + (it.cat === 'blood' ? 'ป้อน' : 'ให้') + '</button></div>';
    }).join('') : '<div class="dim small">ยังว่างอยู่ ซื้อจากร้านข้างล่างได้</div>');
    /* shop */
    var wish = p.wish && p.wish.d === today() && !p.wish.got ? p.wish.id : '';
    h += '<h3>🛒 ร้านค้า</h3><div class="tabs">' + CATS.map(function (c) { return '<button class="tab' + (c[0] === shopCat ? ' on' : '') + '" data-cat="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    if (shopCat === 'gift') h += giftForm(w);
    else h += OW.SHOP.filter(function (it) { return it.cat === shopCat; }).map(function (it) {
      var own = (it.decor || it.outfit) ? owned(w, it.id) : 0;
      return '<div class="item' + (it.id === wish ? ' wish' : '') + '"><span>' + it.icon + ' ' + esc(it.name) + (it.note ? ' <small class="dim">' + esc(it.note) + '</small>' : '') + (it.id === wish ? ' <small class="wishtag">อาเธอร์อยากได้</small>' : '') + '</span>' +
        '<span class="buy">' + (own ? '<small class="dim">มี ×' + own + '</small> ' : '') + '<button class="ghost small" data-buy="' + it.id + '"' + (w.coins < it.price ? ' disabled' : '') + '>🪙 ' + it.price + '</button></span></div>';
    }).join('');
    if (shopCat === 'food') h += '<div class="dim small">ของกินในปราสาทเป็นวีแกนทั้งหมด</div>';
    if (AB) { var mem = AB.mem(); if (mem.unknown.length) h += '<button class="ghost wide small" id="unk">📝 คำที่อาเธอร์ยังไม่เข้าใจ (' + mem.unknown.length + ')</button>' + (showUnk ? '<div class="dim small">ก๊อปไปส่งให้ Claude เติมสมองอาเธอร์ได้</div><textarea id="unkt" rows="5" readonly>' + esc(mem.unknown.join('\n')) + '</textarea><button class="ghost small" id="unkc">ล้างรายการ</button>' : ''); }
    h += '<div class="row btns"><button class="ghost" id="rcpt">🧾 ใบเสร็จเหรียญ</button><button class="ghost" id="move">♻️ ย้ายข้อมูลเข้าปราสาท</button></div>';
    h += '<div class="dim small">เลือดลดทีละหยดทุก 6 ชั่วโมง (ไม่ตาย แค่หลับ) · streak นับวันที่ได้เหรียญจากแอปไหนก็ได้ พักได้สัปดาห์ละวัน · ข้อมูลอยู่ในไอคอนนี้เท่านั้น</div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    var ch = V.querySelector('#chat'); if (ch) ch.scrollTop = ch.scrollHeight;
    each('[data-door]', function (el) { el.onclick = function () { var a = APPS.filter(function (x) { return x.id === el.getAttribute('data-door'); })[0]; OW.set('door', 0); go(a.url); }; });
    each('[data-say]', function (el) { el.onclick = function () { talk(el.getAttribute('data-say')); }; });
    V.querySelector('#sayf').onsubmit = function (e) { e.preventDefault(); var v = V.querySelector('#sayi').value.trim(); if (v) talk(v); return false; };
    each('[data-cat]', function (el) { el.onclick = function () { shopCat = el.getAttribute('data-cat'); main(); var s = V.querySelector('.tabs'); if (s) s.scrollIntoView(); }; });
    each('[data-buy]', function (el) {
      el.onclick = function () {
        var it = OW.item(el.getAttribute('data-buy'));
        if (OW.buy(it.id)) { if (it.decor || it.outfit) OW.say('pet', fill(pick(L.fed[it.cat]))); flash = 'ซื้อ ' + it.icon + ' ' + it.name + ' แล้ว −' + it.price + ' 🪙'; }
        var y = window.pageYOffset; main(); window.scrollTo(0, y);
      };
    });
    each('[data-use]', function (el) {
      el.onclick = function () {
        var it = OW.item(el.getAttribute('data-use')), r = OW.use(it.id);
        if (r) {
          var lines = r === 'wish' ? L.fed.wish : it.id === 'coffee' ? L.fed.coffee : it.id === 'cocktail' ? L.fed.cocktail : L.fed[it.cat] || L.fed.food;
          OW.say('pet', fill(pick(lines), { item: it.name }));
        }
        main();
      };
    });
    var pf = V.querySelector('#pface');
    if (pf && AF) { AF.mount(pf, FACE_EMO[w.mood] || 'idle', react); idle(); }
    bind('#look', function () { AF.style(AF.style() === 'count' ? 'emo' : 'count'); var y = window.pageYOffset; main(); window.scrollTo(0, y); });
    bind('#unk', function () { showUnk = !showUnk; var y = window.pageYOffset; main(); window.scrollTo(0, y); });
    bind('#unkc', function () { AB.clearUnknown(); showUnk = false; var y = window.pageYOffset; main(); window.scrollTo(0, y); });
    bind('#rcpt', function () { receipt(0); });
    bind('#move', moveIn);
    var gf = V.querySelector('#giftf');
    if (gf) gf.onsubmit = function (e) {
      e.preventDefault();
      sendGift(V.querySelector('#gname').value, V.querySelector('#gicon').value, V.querySelector('#gmood').value, V.querySelector('#gcost').value);
      return false;
    };
    each('[data-regift]', function (el) {
      el.onclick = function () { var g = (OW.state().gifts || [])[+el.getAttribute('data-regift')]; if (g) sendGift(g.n, g.e, g.m, g.c); };
    });
  }
  /* ---------- surprise gifts she makes up ---------- */
  function giftForm(w) {
    var moods = OW.GIFT_MOODS || [];
    var h = '<form class="gift" id="giftf"><div class="dim small">ตั้งชื่อของเอง ใส่อีโมจิ แล้วเลือกว่าอาเธอร์จะรู้สึกยังไง (อยู่ 3 ชั่วโมง)</div>' +
      '<div class="grow"><input id="gicon" class="gicon" type="text" maxlength="8" placeholder="🎁" autocomplete="off"><input id="gname" type="text" maxlength="30" placeholder="ชื่อของ เช่น ตุ๊กตาหมีถือกุหลาบ" autocomplete="off"></div>' +
      '<div class="grow"><select id="gmood">' + moods.map(function (m) { return '<option value="' + m + '">' + (FACE[m] || '') + ' ' + esc(MOOD[m] || m) + '</option>'; }).join('') + '</select>' +
      '<label class="gcost">🪙 <input id="gcost" type="number" inputmode="numeric" min="0" max="200" value="5"></label></div>' +
      '<button class="primary wide" type="submit">🎁 ส่งให้อาเธอร์</button></form>';
    var g = w.gifts || [];
    if (g.length) h += '<div class="dim small">ของที่เคยส่ง แตะเพื่อส่งอีก</div>' + g.map(function (x, i) {
      return '<div class="item"><span>' + esc(x.e) + ' ' + esc(x.n) + ' <small class="dim">' + (FACE[x.m] || '') + ' ' + esc(MOOD[x.m] || '') + '</small></span><span class="buy"><button class="ghost small" data-regift="' + i + '"' + (w.coins < x.c ? ' disabled' : '') + '>🪙 ' + x.c + '</button></span></div>';
    }).join('');
    return h;
  }
  function sendGift(name, icon, m, cost) {
    name = String(name || '').trim(); icon = String(icon || '').trim() || '🎁'; cost = Math.max(0, Math.round(+cost || 0));
    if (!name) { flash = 'ใส่ชื่อของก่อนนะครับ'; main(); return; }
    if (OW.state().coins < cost) { flash = 'เหรียญไม่พอครับ ลองลดราคา หรือไปเก็บเหรียญเพิ่มก่อน'; main(); return; }
    if (!OW.gift(name, icon, m, cost)) { flash = 'ส่งไม่สำเร็จ ลองใหม่อีกครั้งครับ'; main(); return; }
    OW.say('me', '🎁 ให้ ' + icon + ' ' + name);
    OW.say('pet', fill(pick(L.gift[m] || L.gift.happy), { item: name, icon: icon }));
    flash = 'ส่ง ' + icon + ' ' + name + ' แล้ว' + (cost ? ' −' + cost + ' 🪙' : '');
    main();
  }
  /* the castle's own topics stay with the old lines: wishes and the shop, the NITI door, coins, Kafka Lane stories */
  var LOCAL = /(กระเทียม|อยากกิน|หิว|กินอะไร|อยากได้|ดื่มอะไร|กินไร|อ่าน|เรียน|ทวน|หาเลี้ยง|หาเงิน|ทำงาน|เก็บเหรียญ|ไปทำ|ติว|เหรียญ|coin|ตัวเอง|มาจากไหน|ซอย|นิทาน|เรื่องเล่า|เล่าเรื่อง|ทำอะไรอยู่|ทำไรอยู่)/;
  function local(text) {
    var t = String(text || '').toLowerCase(), w = OW.state();
    if (!LOCAL.test(t)) return null;
    var r = reply(text), f = 'idle';
    if (/กระเทียม/.test(t)) f = 'surprised';
    else if (/(อยากกิน|หิว|กินอะไร|อยากได้|ดื่มอะไร|กินไร)/.test(t)) f = w.pet.hp <= 2 ? 'sad' : 'naughty';
    else if (r.door || /(เหรียญ|coin)/.test(t)) f = 'smug';
    else if (/(ตัวเอง|มาจากไหน|ซอย|นิทาน|เรื่องเล่า|เล่าเรื่อง)/.test(t)) f = 'thinking';
    else f = FACE_EMO[w.mood] || 'idle';
    r.face = f; return r;
  }
  function idle() {
    clearTimeout(idleT);
    idleT = setTimeout(function () {
      if (document.hidden || !AF || AF.now() !== 'idle') return;
      AF.set('sulk');                                            /* ignored for a while: a little pout */
      idleT = setTimeout(function () { if (!document.hidden && AF.now() === 'sulk') AF.set('sleepy'); }, 180000);
    }, 90000);
  }
  function talk(text) {
    var t = String(text || '').toLowerCase(), w = OW.state(), r;
    OW.say('me', text);
    if (/แม่/.test(t)) OW.set('callMe', 'แม่'); else if (/เอส/.test(t)) OW.set('callMe', 'เอส');
    if (AB) {
      var nt = nitiToday();
      r = AB.think(text, { me: me(), hp: w.pet.hp, streak: w.streak.n, due: nt ? nt.filter(function (x) { return !x.done; }).length : null,
        asleep: w.mood === 'sleep' ? pick(L.mood.sleep) : '', local: local });
    }
    if (!r) r = reply(text);
    OW.say('pet', r.say);
    OW.set('door', r.door ? 1 : 0);
    if (r.shop) shopCat = r.shop;
    react = r.face ? { k: r.face, until: Date.now() + 5000 } : null;
    var y = window.pageYOffset; main(); window.scrollTo(0, y);
    var i = V.querySelector('#sayi'); if (i && !('ontouchstart' in window)) i.focus();
  }
  if (AF) AF.onPat(function (tooMuch) {
    if (!tooMuch) return;
    var line = 'พอแล้วครับ! ผมม้าพังหมดแล้ว';
    OW.say('pet', line);
    var ch = V.querySelector('#chat');
    if (ch) { var d = document.createElement('div'); d.className = 'bub pet'; d.textContent = line; ch.appendChild(d); ch.scrollTop = ch.scrollHeight; }
  });

  /* ---------- RECEIPT ---------- */
  function receipt(page) {
    var w = OW.state(), byDay = {}, order = [];
    w.log.forEach(function (l) { var k = OW.dk(l.t); if (!byDay[k]) { byDay[k] = []; order.push(k); } byDay[k].push(l); });
    var per = 5, days = order.slice(page * per, page * per + per);
    var h = '<div class="top"><button class="ghost" id="back">‹ ปราสาท</button><span class="brand">🧾 ใบเสร็จ</span><span></span></div>';
    if (!days.length) h += '<div class="paper"><div class="pc">ยังไม่มีรายการ<br>ไปเก็บเหรียญในห้องไหนก็ได้ แล้วกลับมาดูนะ</div></div>';
    days.forEach(function (k) {
      var ls = byDay[k], inn = 0, out = 0;
      ls.forEach(function (l) { if (l.n > 0) inn += l.n; else out -= l.n; });
      h += '<div class="paper"><div class="pc"><b>ปราสาทอาเธอร์ · ท่านเคานต์ Belcourt</b><br>' + thDay(ls[0].t) + '</div><div class="dash"></div>';
      h += ls.map(function (l) {
        return '<div class="rl"><span class="rt">' + hhmm(l.t) + '</span><span class="ra">' + (LABEL[l.app] || esc(l.app)) + '<small>' + esc(l.why || '') + '</small></span><span class="rn ' + (l.n < 0 ? 'neg' : '') + '">' + (l.n > 0 ? '+' : '−') + Math.abs(l.n) + '</span></div>';
      }).join('');
      h += '<div class="dash"></div><div class="rl tot"><span></span><span>รับ</span><span>+' + inn + '</span></div><div class="rl tot"><span></span><span>จ่าย</span><span>−' + out + '</span></div>';
      if (k === today()) {
        var d = w.days[k] || {};
        h += '<div class="dash"></div><div class="pc small">เพดานวันนี้ต่อแอป</div>' + APPS.map(function (a) {
          return a.soon ? '' : '<div class="rl"><span></span><span>' + LABEL[a.id] + '</span><span>' + (d[a.id] || 0) + '/' + OW.CAP[a.id] + '</span></div>';
        }).join('') + '<div class="rl tot"><span></span><span>คงเหลือในกระเป๋า</span><span>🪙 ' + w.coins + '</span></div>';
      }
      h += '<div class="pc dim small">ขอบคุณที่แวะมาครับ 🦇</div></div>';
    });
    h += '<div class="row btns">' + (page > 0 ? '<button class="ghost" id="newer">‹ ใหม่กว่า</button>' : '') + (order.length > (page + 1) * per ? '<button class="ghost" id="older">เก่ากว่า ›</button>' : '') + '</div>';
    h += '<div class="dim small">เหรียญต่อหน่วย: NITI มากสุด แล้วเก็บเงิน GEO//LORE เครื่องพยากรณ์ π · เก็บประวัติ ' + w.log.length + ' รายการล่าสุด</div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('#back', main); bind('#newer', function () { receipt(page - 1); }); bind('#older', function () { receipt(page + 1); });
  }

  /* ---------- MOVE IN: paste a backup code from an old icon ---------- */
  function decode(code) { return JSON.parse(decodeURIComponent(escape(atob(String(code).replace(/\s+/g, ''))))); }
  function encode(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
  function kind(o) {
    if (!o || typeof o !== 'object') return null;
    if (o.castle && o.keys) return 'all';
    if (o.pet && o.log) return 'wallet';
    if (o.c && o.set && o.day) return 'niti';
    if (o.c) return 'geolore';
    if (o.stats && o.settings) return 'oracle';
    if ('best' in o && 'tries' in o && o.hist) return 'pi';
    return null;
  }
  var KNAME = { niti: '📚 NITI', geolore: '🗺 GEO//LORE', oracle: '🔮 เครื่องพยากรณ์', pi: 'π ท่องพาย', wallet: '🪙 กระเป๋าเหรียญกับอาเธอร์', all: '🏰 ข้อมูลทั้งปราสาท' };
  function summary(k, o) {
    if (k === 'niti') return Object.keys(o.c).length + ' ใบที่เคยทวน';
    if (k === 'geolore') return Object.keys(o.c).length + ' ประเทศ';
    if (k === 'oracle') return 'ทายมาแล้ว ' + (o.stats.total || 0) + ' ครั้ง';
    if (k === 'pi') return 'สถิติดีสุด ' + (o.best || 0) + ' หลัก';
    if (k === 'wallet') return '🪙 ' + (o.coins || 0) + ' เหรียญ';
    if (k === 'all') return Object.keys(o.keys).length + ' แอป';
    return '';
  }
  function has(key) { try { return !!localStorage.getItem(key); } catch (e) { return false; } }
  /* coins from an old icon are added on top; Arthur stays the one living here */
  function mergeWallet(o) {
    var w = OW.state(), k, i;
    w.coins += o.coins || 0; w.total += o.total || 0;
    for (k in (o.days || {})) { if (!w.days[k]) w.days[k] = {}; for (i in o.days[k]) w.days[k][i] = (w.days[k][i] || 0) + o.days[k][i]; }
    for (k in (o.inv || {})) w.inv[k] = (w.inv[k] || 0) + o.inv[k];
    (o.decor || []).forEach(function (x) { if (w.decor.indexOf(x) < 0) w.decor.push(x); });
    (o.outfit || []).forEach(function (x) { if (w.outfit.indexOf(x) < 0) w.outfit.push(x); });
    w.log = (w.log || []).concat(o.log || []).sort(function (a, b) { return b.t - a.t; }).slice(0, 400);
    delete w.streak; delete w.mood; delete w.HP_MAX;
    localStorage.setItem(KEYS.wallet, JSON.stringify(w));
  }

  /* moving NITI data in keeps both sides: per card, the one reviewed more times (then the newer) wins */
  function mergeNiti(cur, o) {
    if (!cur || !cur.c) return o;
    var k, a, b;
    for (k in o.c) { a = cur.c[k]; b = o.c[k]; if (!a || (b.r || 1) > (a.r || 1) || ((b.r || 1) === (a.r || 1) && (b.seen || 0) > (a.seen || 0))) cur.c[k] = b; }
    cur.u = cur.u || {};
    for (k in (o.u || {})) { a = cur.u[k]; b = o.u[k]; if (!a || (b.last || 0) > (a.last || 0)) cur.u[k] = b; }
    cur.hist = cur.hist || {};
    for (k in (o.hist || {})) { a = cur.hist[k]; b = o.hist[k]; if (!a) cur.hist[k] = b; else for (var f in b) a[f] = Math.max(a[f] || 0, b[f] || 0); }
    if (o.streak && (!cur.streak || (o.streak.best || 0) > (cur.streak.best || 0))) { cur.streak = cur.streak || {}; cur.streak.best = o.streak.best; }
    if (o.streak && cur.streak && o.streak.last && (!cur.streak.last || Date.parse(o.streak.last.replace(/-/g, '/')) > Date.parse(cur.streak.last.replace(/-/g, '/')))) { cur.streak.last = o.streak.last; cur.streak.n = o.streak.n; }
    if (!cur.set && o.set) cur.set = o.set;
    return cur;
  }
  function apply(k, o) {
    if (k === 'all') { for (var x in o.keys) { if (x === KEYS.wallet) localStorage.setItem(x, o.keys[x]); else if (o.keys[x]) localStorage.setItem(x, o.keys[x]); } return; }
    if (k === 'wallet') { mergeWallet(o); return; }
    if (k === 'niti') { var cur = null; try { cur = JSON.parse(localStorage.getItem(KEYS.niti) || 'null'); } catch (e) {} o = mergeNiti(cur, o); }
    localStorage.setItem(KEYS[k], JSON.stringify(o));
  }
  function moveIn(msg) {
    var h = '<div class="top"><button class="ghost" id="back">‹ ปราสาท</button><span class="brand">♻️ ย้ายข้อมูล</span><span></span></div>';
    h += '<div class="box small">ในไอคอนเก่า กดปุ่มสำรอง แล้วก๊อปโค้ดมาวางที่นี่ ทีละแอป ปราสาทจะดูเองว่าเป็นของแอปไหน<br>' +
      '· NITI: 💾 สำรองความจำ (ล่างสุดของหน้าแรก)<br>· GEO//LORE: ปุ่ม ⛁ มุมขวาบน<br>· เครื่องพยากรณ์ และ π: ปุ่ม 🕯️ แล้วก๊อปโค้ดในช่อง 💾 Backup<br>' +
      '· NITI จะรวมกับที่ทวนไว้ในนี้แล้ว ไม่ทับของเดิม แอปอื่นจะแทนที่ข้อมูลแอปนั้นในปราสาท กระเป๋าเหรียญกับอาเธอร์ไม่ถูกแตะ</div>';
    if (typeof msg === 'string' && msg) h += '<div class="flash">' + esc(msg) + '</div>';
    h += '<textarea id="code" rows="6" placeholder="วางโค้ดสำรองที่นี่"></textarea><div id="what"></div><button class="primary" id="chk">ตรวจโค้ด</button>';
    h += '<h3>💾 สำรองทั้งปราสาท</h3><div class="dim small">โค้ดเดียวที่รวมทุกแอปกับกระเป๋า เก็บไว้ในโน้ตเผื่อมือถือมีปัญหา</div><button class="ghost" id="bkall">สร้างโค้ดสำรอง</button><div id="bkout"></div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('#back', main);
    var parsed = null, pk = null;
    bind('#chk', function () {
      var box = V.querySelector('#what');
      if (parsed && pk && moveArmed === pk) {
        try { apply(pk, parsed); moveArmed = null; moveIn('ย้าย ' + KNAME[pk] + ' เข้าปราสาทแล้ว'); } catch (e) { box.innerHTML = '<div class="warn">ย้ายไม่สำเร็จ ลองใหม่อีกครั้ง</div>'; }
        return;
      }
      try { parsed = decode(V.querySelector('#code').value); pk = kind(parsed); } catch (e) { parsed = null; pk = null; }
      if (!pk) { box.innerHTML = '<div class="warn">โค้ดไม่ถูกต้อง ลองก๊อปมาให้ครบอีกครั้ง</div>'; return; }
      var replace = pk !== 'wallet' && pk !== 'all' && has(KEYS[pk]);
      box.innerHTML = '<div class="box">นี่คือข้อมูล <b>' + KNAME[pk] + '</b> · ' + summary(pk, parsed) + (replace ? '<br><span class="warn">ในปราสาทมีข้อมูลแอปนี้อยู่แล้ว ถ้าย้ายจะแทนที่ของเดิม</span>' : '') + (pk === 'all' ? '<br><span class="warn">จะแทนที่ทุกแอปในปราสาทด้วยโค้ดนี้</span>' : '') + '</div>';
      moveArmed = pk; V.querySelector('#chk').textContent = 'ย้ายเข้าปราสาท';
    });
    bind('#bkall', function () {
      var keys = {}, x; for (x in KEYS) { try { var v = localStorage.getItem(KEYS[x]); if (v) keys[KEYS[x]] = v; } catch (e) {} }
      V.querySelector('#bkout').innerHTML = '<textarea id="bkcode" rows="5" readonly>' + encode({ castle: 1, t: Date.now(), keys: keys }) + '</textarea><button class="ghost" id="selall">เลือกทั้งหมด</button>';
      bind('#selall', function () { var t = V.querySelector('#bkcode'); t.focus(); t.setSelectionRange(0, t.value.length); });
    });
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {}); });
  }
  window.CASTLE = { main: main, receipt: receipt, moveIn: moveIn, reply: reply, kind: kind, decode: decode, encode: encode };
  main();
})();
