/* GEO//LORE: offline geography + geopolitics trainer for Sam (iOS 12 Safari compatible: no ?. or ??) */
(function () {
  'use strict';

  // ---------- data ----------
  var C = {};          // id -> country
  MAP.countries.forEach(function (c) { if (c.id.charAt(0) !== 'X') C[c.id] = c; });
  var NAMES = Object.keys(C).sort(function (a, b) { return C[a].en < C[b].en ? -1 : 1; });
  var CONT = MAP.contName;
  var CONT_TH = { AF: 'แอฟริกา', AN: 'แอนตาร์กติกา', AS: 'เอเชีย', EU: 'ยุโรป', NA: 'อเมริกาเหนือ', OC: 'โอเชียเนีย', SA: 'อเมริกาใต้' };
  var HOUR = 3600 * 1000, DAY = 24 * HOUR;
  var WAIT = { 1: 1 * DAY, 2: 3 * DAY };   // wait after reaching stage 1 / 2
  var FAIL_WAIT = 1 * HOUR;
  // set reviews (v3): every SET_SIZE countries that turn green form a set
  var SET_SIZE = 5;
  var SET_FIRST = 1 * DAY;                   // first set review comes 1 day after the set forms
  var SWAIT = { 1: 7 * DAY, 2: 30 * DAY };   // wait after a set reaches 1/3 and 2/3

  // ---------- state ----------
  var KEY = 'geolore.v1';
  var S = load();
  if (!S.gOrder) S.gOrder = [];
  if (!S.sets) S.sets = [];
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.c) return s; } catch (e) {}
    return { lang: 'en', c: {}, best: 0, streak: 0 };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  // v3 migration: only ADDS fields, never changes existing country progress
  function migrate() {
    if (!S.gOrder || !S.gOrder.push) S.gOrder = [];
    if (!S.sets || !S.sets.push) S.sets = [];
    syncSets();
  }
  // optional hook for a shared reward wrapper (does nothing unless one exists)
  function reward(kind, info) {
    try { if (window.CASTLE && typeof window.CASTLE.award === 'function') window.CASTLE.award('geolore', kind, info); } catch (e) {}
    if (kind === 'test') earn(10, 'ผ่านด่าน ' + info.stage + '/3 ' + nm(info.id));
    else if (kind === 'set') earn(8, 'ผ่านชุดทวน ' + info.set + (info.stage >= 3 ? ' ครบ' : ' [' + info.stage + '/3]'));
  }
  /* coins go to the shared wallet (wallet.js), the same one NITI and the castle use */
  function earn(n, why) { if (window.OW) { try { OW.earn('geolore', n, why); } catch (e) {} } }
  function inCastle() { try { return !!localStorage.getItem('oracle-castle'); } catch (e) { return false; } }
  // add newly green countries to the green order, and form sets of SET_SIZE
  function syncSets() {
    var now = Date.now(), changed = false;
    Object.keys(S.c).forEach(function (id) {
      if (isGreen(id) && S.gOrder.indexOf(id) < 0) { S.gOrder.push(id); changed = true; }
    });
    while (S.gOrder.length >= (S.sets.length + 1) * SET_SIZE) {
      var n = S.sets.length;
      var ids = S.gOrder.slice(n * SET_SIZE, (n + 1) * SET_SIZE);
      // a new set brings back the set that finished longest ago, for one more round
      if (n > 0) {
        var old = null;
        S.sets.forEach(function (x) { if (x.stage >= 3 && !x.again && (!old || x.doneAt < old.doneAt)) old = x; });
        if (old) { old.again = true; old.next = now; old.tries = 2; }
      }
      S.sets.push({ ids: ids, stage: 0, next: now + SET_FIRST, tries: 2, doneAt: 0, again: false, laps: 0 });
      changed = true;
    }
    if (changed) save();
  }
  function setDue(x) { return (x.stage < 3 || x.again) && Date.now() >= x.next; }
  function setLabel(x) { return t('set') + ' ' + (S.sets.indexOf(x) + 1); }
  function setLevel(x) { return x.stage >= 3 ? (x.again ? '↻' : '✓') : '[' + x.stage + '/3]'; }
  function st(id) {
    if (!S.c[id]) S.c[id] = { stage: 0, next: 0, tries: 2, located: false, read: false, orange: false };
    return S.c[id];
  }
  function peek(id) { return S.c[id] || null; }
  function isGreen(id) { var s = peek(id); return !!(s && s.stage >= 3); }
  function known(id) { var s = peek(id); return !!(s && (s.located || s.stage > 0)); }
  function testReady(id) {
    var s = peek(id);
    return !!(LORE[id] && s && s.read && s.stage < 3 && Date.now() >= s.next);
  }

  // ---------- i18n ----------
  var T = {
    en: {
      tagline: 'world map // geopolitics', search: 'Search a country…', ready: 'READY TO TEST', upcoming: 'Next test',
      mastered: 'Mastered quiz', best: 'best streak', explored: 'explored', masteredN: 'mastered',
      soon: 'lore soon', find: 'FIND', whichCont: 'Which continent? Tap it.', contHint: 'It is in',
      notThere: 'Not this continent. Try again.', guess: '🎯 Guess now', hint: '💡 More hints', cut: '✂️ Cross-out',
      cutOn: '✂️ Cross-out: ON', tapGuess: 'Tap the country. Pinch or use + to zoom.', wrongGuess: 'Not that one.',
      reveal: '👁 Reveal', found: 'FOUND!', openLore: 'Open the lore →', back: '← Back', home: '⌂ Home',
      where: 'WHERE ON EARTH', clock: 'NEIGHBOURS ON THE CLOCK (12 = north)', far: 'FARTHER AWAY',
      next: 'GO NEXT', test: '🧪 Take the test', testIn: 'Next test in', testDone: 'MASTERED',
      q: 'QUESTION', typeName: 'Type the country name', nowTap: 'Now tap it on the map', correct: 'CORRECT',
      wrong: 'NOT QUITE', answer: 'Answer', nextQ: 'Next →', pass: 'PASSED', fail: 'NOT ALL CORRECT',
      retry: 'Try again now (last try)', stepBack: 'Out of tries. Stepped back one level. Rest for a bit, then try again.',
      allRight: 'All correct!', comeBack: 'Come back in', streak: 'streak', orangeNote: 'needs review',
      backup: 'Backup', backupTxt: 'Copy this code and keep it somewhere safe. Paste it back here to restore.',
      restore: 'Restore', restored: 'Restored!', bad: 'That code did not work.', close: 'Close',
      noLand: 'It has no land borders.', borders: 'It borders', countriesW: 'countries', largestIn: 'largest country in',
      startsWith: 'Its English name starts with', of: 'of', randomPick: '🎲 Surprise me', moodAll: 'All',
      landNb: 'land', seaNb: 'across the sea', hours: 'h', mins: 'm', days: 'd', clearCut: 'Clear cross-outs',
      memo: 'Remember', noQuiz: 'Master a country first (3/3) to unlock this.', locateFirst: 'Find it on the map first',
      skipFind: 'I already know where it is', yourAns: 'You said',
      today: 'TODAY', set: 'Set', setTest: 'Set review', setReady: 'review now', learnNew: 'Learn a new one',
      fixOrange: 'Fix orange countries', allDone: 'All done for today.', nextUp: 'Next', setFill: 'Next set',
      setPass: 'SET PASSED', setDone: 'SET COMPLETE', againNote: 'An old set came back for one more round.',
      sets: 'SETS', setAgain: 'extra round', orangeDone: 'No more orange countries!', oneEach: 'One question per country. All must be right.',
      setsNone: 'Turn countries green to build your first set.', moreLore: 'more countries need lessons first',
      changeName: '✎ change', tapHint: 'Tap a country, then press Submit. You can tap another one to change.', submit: 'Submit ✓',
      flags: 'Flags', caps: 'Capitals', flagQ: 'Which country has this flag?', capQ: 'What is the capital of', pickOne: 'Pick one, then press Submit.',
      noMap: 'No map, just you and the answer.', known: 'known', fqNote: 'Ones you miss come back more often.'
    },
    th: {
      tagline: 'แผนที่โลก // ภูมิรัฐศาสตร์', search: 'ค้นหาประเทศ…', ready: 'พร้อมเทสต์แล้ว', upcoming: 'เทสต์ถัดไป',
      mastered: 'ควิซรวม', best: 'สตรีคสูงสุด', explored: 'สำรวจแล้ว', masteredN: 'ผ่านแล้ว',
      soon: 'เนื้อหาเร็ว ๆ นี้', find: 'ตามหา', whichCont: 'อยู่ทวีปไหน? จิ้มเลย', contHint: 'อยู่ในทวีป',
      notThere: 'ไม่ใช่ทวีปนี้ ลองใหม่', guess: '🎯 เดาเลย', hint: '💡 ใบ้เพิ่ม', cut: '✂️ ตัดช้อยส์',
      cutOn: '✂️ ตัดช้อยส์: เปิด', tapGuess: 'จิ้มประเทศ ใช้สองนิ้วหรือปุ่ม + เพื่อซูม', wrongGuess: 'ไม่ใช่อันนี้',
      reveal: '👁 เฉลย', found: 'เจอแล้ว!', openLore: 'เปิดเรื่องเล่า →', back: '← กลับ', home: '⌂ หน้าแรก',
      where: 'อยู่ตรงไหนของโลก', clock: 'เพื่อนบ้านบนหน้าปัด (12 = เหนือ)', far: 'ไกลออกไป',
      next: 'ไปต่อ', test: '🧪 ทำเทสต์', testIn: 'เทสต์ถัดไปใน', testDone: 'ผ่านแล้ว',
      q: 'คำถาม', typeName: 'พิมพ์ชื่อประเทศ', nowTap: 'จิ้มบนแผนที่', correct: 'ถูกต้อง',
      wrong: 'ยังไม่ใช่', answer: 'คำตอบ', nextQ: 'ต่อไป →', pass: 'ผ่าน', fail: 'ยังไม่ถูกทั้งหมด',
      retry: 'ลองใหม่ตอนนี้ (ครั้งสุดท้าย)', stepBack: 'หมดโอกาสแล้ว ถอยกลับหนึ่งขั้น พักสักครู่แล้วค่อยลองใหม่',
      allRight: 'ถูกทุกข้อ!', comeBack: 'กลับมาอีกครั้งใน', streak: 'สตรีค', orangeNote: 'ควรทวน',
      backup: 'สำรองข้อมูล', backupTxt: 'คัดลอกรหัสนี้เก็บไว้ ถ้าข้อมูลหาย วางกลับที่นี่เพื่อกู้คืน',
      restore: 'กู้คืน', restored: 'กู้คืนแล้ว!', bad: 'รหัสนี้ใช้ไม่ได้', close: 'ปิด',
      noLand: 'ไม่มีพรมแดนทางบกเลย', borders: 'ติดกับ', countriesW: 'ประเทศ', largestIn: 'ประเทศที่ใหญ่ที่สุดในทวีป',
      startsWith: 'ชื่อภาษาอังกฤษขึ้นต้นด้วย', of: 'ของ', randomPick: '🎲 สุ่มให้หน่อย', moodAll: 'ทั้งหมด',
      landNb: 'ทางบก', seaNb: 'ข้ามทะเล', hours: 'ชม.', mins: 'นาที', days: 'วัน', clearCut: 'ล้างที่ตัดไว้',
      memo: 'ช่วยจำ', noQuiz: 'ต้องผ่านอย่างน้อย 1 ประเทศ (3/3) ก่อน', locateFirst: 'ตามหาบนแผนที่ก่อน',
      skipFind: 'รู้แล้วว่าอยู่ไหน ข้ามเลย', yourAns: 'คุณตอบ',
      today: 'วันนี้', set: 'เซ็ต', setTest: 'ทวนเซ็ต', setReady: 'ทวนได้เลย', learnNew: 'เรียนประเทศใหม่',
      fixOrange: 'แก้ประเทศสีส้ม', allDone: 'วันนี้ครบแล้ว', nextUp: 'ถัดไป', setFill: 'เซ็ตถัดไป',
      setPass: 'ผ่านเซ็ต', setDone: 'เซ็ตนี้จบรอบแล้ว', againNote: 'เซ็ตเก่ากลับมาให้ทวนอีกหนึ่งรอบ',
      sets: 'เซ็ต', setAgain: 'รอบพิเศษ', orangeDone: 'ไม่มีประเทศสีส้มแล้ว!', oneEach: 'ประเทศละ 1 ข้อ ต้องถูกทุกข้อ',
      setsNone: 'ทำประเทศให้เขียวเพื่อสร้างเซ็ตแรก', moreLore: 'ต้องเพิ่มบทเรียนประเทศอื่นก่อน',
      changeName: '✎ แก้', tapHint: 'จิ้มประเทศแล้วกดส่ง ถ้าจิ้มผิดจิ้มอันใหม่ได้เลย', submit: 'ส่งคำตอบ ✓',
      flags: 'ธงชาติ', caps: 'เมืองหลวง', flagQ: 'ธงนี้ของประเทศอะไร?', capQ: 'เมืองหลวงของ', pickOne: 'เลือกหนึ่งข้อแล้วกดส่ง',
      noMap: 'ไม่มีแมพ มีแค่เรากับคำตอบ', known: 'จำได้', fqNote: 'ข้อที่ตอบผิดจะโผล่บ่อยขึ้น'
    }
  };
  function t(k) { return T[S.lang][k] || T.en[k] || k; }
  function L(o) { return o ? (o[S.lang] || o.en) : ''; }
  function nm(id) { var c = C[id]; return c ? (S.lang === 'th' ? c.th : c.en) : id; }
  function nm2(id) { var c = C[id]; return c ? (S.lang === 'th' ? c.en : c.th) : ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function dur(ms) {
    if (ms <= 0) return '0' + t('mins');
    var d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / HOUR), m = Math.ceil((ms % HOUR) / 60000);
    if (m === 60) { h += 1; m = 0; }
    if (d) return d + t('days') + ' ' + h + t('hours');
    if (h) return h + t('hours') + ' ' + m + t('mins');
    return m + t('mins');
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  // ---------- map ----------
  var NS = 'http://www.w3.org/2000/svg';
  var mapBox = document.getElementById('map');
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('id', 'world');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  var sphere = document.createElementNS(NS, 'path');
  sphere.setAttribute('d', MAP.sphere); sphere.setAttribute('class', 'sphere');
  svg.appendChild(sphere);
  var landG = document.createElementNS(NS, 'g'); svg.appendChild(landG);
  var EL = {};
  MAP.countries.forEach(function (c) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', c.d);
    p.setAttribute('class', 'land');
    if (c.id.charAt(0) !== 'X') { p.setAttribute('data-id', c.id); EL[c.id] = p; }
    landG.appendChild(p);
  });
  var ping = document.createElementNS(NS, 'circle');
  ping.setAttribute('class', 'ping'); ping.setAttribute('r', '0');
  svg.appendChild(ping);
  mapBox.appendChild(svg);

  var FULL = { x: 0, y: 0, w: MAP.W, h: MAP.H };
  var vb = { x: 0, y: 0, w: MAP.W, h: MAP.H };
  function applyVB() { svg.setAttribute('viewBox', vb.x.toFixed(2) + ' ' + vb.y.toFixed(2) + ' ' + vb.w.toFixed(2) + ' ' + vb.h.toFixed(2)); }
  function clampVB() {
    vb.w = Math.max(6, Math.min(MAP.W, vb.w)); vb.h = vb.w * MAP.H / MAP.W;
    vb.x = Math.max(-vb.w * 0.3, Math.min(MAP.W - vb.w * 0.7, vb.x));
    vb.y = Math.max(-vb.h * 0.3, Math.min(MAP.H - vb.h * 0.7, vb.y));
  }
  var anim = null;
  function goVB(target, ms) {
    if (anim) cancelAnimationFrame(anim);
    var from = { x: vb.x, y: vb.y, w: vb.w }, t0 = null; ms = ms || 450;
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / ms); k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      vb.w = from.w + (target.w - from.w) * k; vb.h = vb.w * MAP.H / MAP.W;
      vb.x = from.x + (target.x - from.x) * k; vb.y = from.y + (target.y - from.y) * k;
      applyVB();
      if (k < 1) anim = requestAnimationFrame(step); else anim = null;
    }
    anim = requestAnimationFrame(step);
  }
  function boxOf(ids) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0;
    ids.forEach(function (id) {
      var c = C[id]; if (!c) return;
      var b = c.b;
      x0 = Math.min(x0, b[0][0]); y0 = Math.min(y0, b[0][1]); x1 = Math.max(x1, b[1][0]); y1 = Math.max(y1, b[1][1]); n++;
    });
    if (!n) return FULL;
    return { x0: x0, y0: y0, x1: x1, y1: y1 };
  }
  function zoomTo(ids, pad) {
    var b = boxOf(ids); if (b === FULL) { goVB(FULL); return; }
    pad = pad === undefined ? 0.25 : pad;
    var w = Math.max(4, b.x1 - b.x0), hh = Math.max(4, b.y1 - b.y0);
    var vw = Math.max(w * (1 + pad * 2), hh * (1 + pad * 2) * MAP.W / MAP.H, 24);
    vw = Math.min(MAP.W, vw);
    var vh = vw * MAP.H / MAP.W;
    goVB({ x: (b.x0 + b.x1) / 2 - vw / 2, y: (b.y0 + b.y1) / 2 - vh / 2, w: vw });
  }
  function resetView() { goVB(FULL); }
  function zoomBy(f) {
    var cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2;
    var w = Math.max(6, Math.min(MAP.W, vb.w * f)), h = w * MAP.H / MAP.W;
    goVB({ x: cx - w / 2, y: cy - h / 2, w: w }, 250);
  }
  function pingAt(id) {
    var c = C[id]; if (!c) return;
    ping.setAttribute('cx', c.ct[0]); ping.setAttribute('cy', c.ct[1]);
    ping.setAttribute('r', String(Math.max(3, vb.w * 0.03)));
    ping.setAttribute('class', 'ping'); void ping.getBBox(); ping.setAttribute('class', 'ping go');
  }

  var MARKS = ['focus', 'nb', 'far', 'cut', 'bad', 'hit', 'dim', 'glowAF', 'glowAS', 'glowEU', 'glowNA', 'glowSA', 'glowOC', 'glowAN', 'pick'];
  function paintBase() {
    Object.keys(EL).forEach(function (id) {
      var s = peek(id), cls = 'land';
      if (s) {
        if (s.stage >= 3) cls += s.orange ? ' orange' : ' green';
        else if (s.stage > 0) cls += ' learning';
        else if (s.located) cls += ' located';
      }
      EL[id].setAttribute('class', cls);
      EL[id]._base = cls;
    });
  }
  function mark(id, m) { var e = EL[id]; if (!e) return; if ((' ' + e.getAttribute('class') + ' ').indexOf(' ' + m + ' ') < 0) e.setAttribute('class', e.getAttribute('class') + ' ' + m); }
  function unmark(id, m) { var e = EL[id]; if (!e) return; e.setAttribute('class', (' ' + e.getAttribute('class') + ' ').replace(' ' + m + ' ', ' ').trim()); }
  function hasMark(id, m) { var e = EL[id]; return !!e && (' ' + e.getAttribute('class') + ' ').indexOf(' ' + m + ' ') >= 0; }
  function clearMarks() { paintBase(); }

  // touch / mouse
  var onTap = null;
  function idAt(x, y) {
    var el = document.elementFromPoint(x, y);
    while (el && el !== svg) { if (el.getAttribute && el.getAttribute('data-id')) return el.getAttribute('data-id'); el = el.parentNode; }
    return null;
  }
  function svgPoint(cx, cy) {
    var r = svg.getBoundingClientRect();
    var scale = Math.max(vb.w / r.width, vb.h / r.height);
    var ox = (r.width - vb.w / scale) / 2, oy = (r.height - vb.h / scale) / 2;
    return { x: vb.x + (cx - r.left - ox) * scale, y: vb.y + (cy - r.top - oy) * scale, s: scale };
  }
  var tch = null;
  svg.addEventListener('touchstart', function (e) {
    if (anim) { cancelAnimationFrame(anim); anim = null; }
    var ts = e.touches;
    if (ts.length === 1) tch = { mode: 'pan', x: ts[0].clientX, y: ts[0].clientY, sx: ts[0].clientX, sy: ts[0].clientY, t: Date.now(), moved: false, vb: { x: vb.x, y: vb.y, w: vb.w } };
    else if (ts.length === 2) {
      var mx = (ts[0].clientX + ts[1].clientX) / 2, my = (ts[0].clientY + ts[1].clientY) / 2;
      var d = Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
      tch = { mode: 'pinch', d: d, p: svgPoint(mx, my), vb: { x: vb.x, y: vb.y, w: vb.w }, moved: true };
    }
    e.preventDefault();
  }, { passive: false });
  svg.addEventListener('touchmove', function (e) {
    if (!tch) return; var ts = e.touches;
    if (tch.mode === 'pan' && ts.length === 1) {
      var dx = ts[0].clientX - tch.sx, dy = ts[0].clientY - tch.sy;
      if (Math.abs(dx) + Math.abs(dy) > 8) tch.moved = true;
      if (tch.moved) {
        var r = svg.getBoundingClientRect(), s = Math.max(tch.vb.w / r.width, (tch.vb.w * MAP.H / MAP.W) / r.height);
        vb.x = tch.vb.x - dx * s; vb.y = tch.vb.y - dy * s; clampVB(); applyVB();
      }
    } else if (ts.length === 2) {
      if (tch.mode !== 'pinch') { var mx0 = (ts[0].clientX + ts[1].clientX) / 2, my0 = (ts[0].clientY + ts[1].clientY) / 2; tch = { mode: 'pinch', d: Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY), p: svgPoint(mx0, my0), vb: { x: vb.x, y: vb.y, w: vb.w }, moved: true }; return; }
      var d = Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
      var f = tch.d / Math.max(1, d);
      var w = Math.max(6, Math.min(MAP.W, tch.vb.w * f));
      var k = w / tch.vb.w;
      vb.w = w; vb.h = w * MAP.H / MAP.W;
      vb.x = tch.p.x - (tch.p.x - tch.vb.x) * k; vb.y = tch.p.y - (tch.p.y - tch.vb.y) * k;
      clampVB(); applyVB();
    }
    e.preventDefault();
  }, { passive: false });
  svg.addEventListener('touchend', function (e) {
    if (tch && tch.mode === 'pan' && !tch.moved && Date.now() - tch.t < 500 && e.touches.length === 0) {
      var id = idAt(tch.sx, tch.sy);
      if (onTap) onTap(id);
    }
    if (e.touches.length === 0) tch = null;
    e.preventDefault();
  }, { passive: false });
  // desktop
  var md = null;
  svg.addEventListener('mousedown', function (e) { md = { x: e.clientX, y: e.clientY, vb: { x: vb.x, y: vb.y, w: vb.w }, moved: false }; });
  window.addEventListener('mousemove', function (e) {
    if (!md) return; var dx = e.clientX - md.x, dy = e.clientY - md.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) md.moved = true;
    if (md.moved) { var r = svg.getBoundingClientRect(), s = Math.max(md.vb.w / r.width, (md.vb.w * MAP.H / MAP.W) / r.height); vb.x = md.vb.x - dx * s; vb.y = md.vb.y - dy * s; clampVB(); applyVB(); }
  });
  window.addEventListener('mouseup', function (e) { if (md && !md.moved && onTap && e.target && svg.contains(e.target)) onTap(idAt(e.clientX, e.clientY)); md = null; });
  svg.addEventListener('wheel', function (e) {
    e.preventDefault(); var p = svgPoint(e.clientX, e.clientY);
    var f = e.deltaY > 0 ? 1.2 : 1 / 1.2, w = Math.max(6, Math.min(MAP.W, vb.w * f)), k = w / vb.w;
    vb.x = p.x - (p.x - vb.x) * k; vb.y = p.y - (p.y - vb.y) * k; vb.w = w; vb.h = w * MAP.H / MAP.W; clampVB(); applyVB();
  }, { passive: false });
  document.getElementById('zin').onclick = function () { zoomBy(0.5); };
  document.getElementById('zout').onclick = function () { zoomBy(2); };
  document.getElementById('zreset').onclick = function () { resetView(); };

  applyVB();

  // ---------- ui helpers ----------
  var view = document.getElementById('view');
  var mapWrap = document.getElementById('mapwrap');
  var current = null; // re-render fn
  function h(html) { view.innerHTML = html; view.scrollTop = 0; }
  function $(sel) { return view.querySelector(sel); }
  function on(sel, fn) { var els = view.querySelectorAll(sel); for (var i = 0; i < els.length; i++) els[i].onclick = fn; }
  function setMapSize(mode) { document.body.setAttribute('data-map', mode); }
  function status(id) {
    var s = peek(id);
    if (!s) return '';
    if (s.stage >= 3) return s.orange ? '<span class="b or">●</span>' : '<span class="b gr">✓</span>';
    if (s.stage > 0 || s.read) return '<span class="b">[' + s.stage + '/3]</span>' + (testReady(id) ? '<span class="b rd">⏰</span>' : '');
    if (s.located) return '<span class="b dim">◦</span>';
    return '';
  }

  // autocomplete
  function autocomplete(input, list, onPick) {
    function render() {
      var q = input.value.trim().toLowerCase();
      if (!q) { list.innerHTML = ''; list.style.display = 'none'; return; }
      var hits = [];
      NAMES.forEach(function (id) {
        var c = C[id], en = c.en.toLowerCase(), th = c.th.toLowerCase();
        var score = -1;
        if (en.indexOf(q) === 0 || th.indexOf(q) === 0) score = 0;
        else if ((' ' + en).indexOf(' ' + q) >= 0) score = 1;
        if (score >= 0) hits.push([score, id]);
      });
      hits.sort(function (a, b) { return a[0] - b[0] || (C[a[1]].en < C[b[1]].en ? -1 : 1); });
      hits = hits.slice(0, 7);
      list.innerHTML = hits.map(function (x) { var c = C[x[1]]; return '<li data-id="' + x[1] + '">' + esc(c.en) + ' <small>' + esc(c.th) + '</small></li>'; }).join('');
      list.style.display = hits.length ? 'block' : 'none';
      var lis = list.querySelectorAll('li');
      for (var i = 0; i < lis.length; i++) lis[i].onclick = function () { var id = this.getAttribute('data-id'); input.value = C[id].en; list.style.display = 'none'; input.blur(); onPick(id); };
    }
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = list.querySelector('li'); if (f) f.onclick(); } });
  }

  // ---------- HOME ----------
  var mood = null;
  function home() {
    current = home; onTap = function (id) { if (id) openCountry(id); };
    setMapSize('home'); clearMarks(); resetView();
    var now = Date.now(), ready = [], upcoming = null;
    Object.keys(S.c).forEach(function (id) {
      var s = S.c[id]; if (!LORE[id] || !s.read || s.stage >= 3) return;
      if (now >= s.next) ready.push(id); else if (!upcoming || s.next < S.c[upcoming].next) upcoming = id;
    });
    var explored = Object.keys(S.c).filter(function (id) { return known(id); }).length;
    var greens = Object.keys(S.c).filter(isGreen);
    var html = '';
    html += '<div class="bar"><b class="logo">GEO//LORE</b><span class="sp"></span><button class="mini" id="lang">' + (S.lang === 'en' ? 'TH' : 'EN') + '</button><button class="mini" id="bk">⛁</button>' + (inCastle() ? '<button class="mini" id="cst">🏰</button>' : '') + '</div>';
    html += '<div class="sub">&gt; ' + t('tagline') + ' · ' + explored + ' ' + t('explored') + ' · ' + greens.length + ' ' + t('masteredN') + '<span class="cur">_</span></div>';
    html += agendaHtml(ready, upcoming, now);
    html += '<div class="ac"><input id="q" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="' + t('search') + '"><ul id="ql"></ul></div>';
    html += '<div class="chips"><button class="chip' + (!mood ? ' on' : '') + '" data-mood="">' + t('moodAll') + '</button>' +
      MOODS.map(function (m) { return '<button class="chip' + (mood === m.key ? ' on' : '') + '" data-mood="' + m.key + '">' + m.icon + ' ' + L(m) + '</button>'; }).join('') + '</div>';
    SHELVES.forEach(function (sh) {
      var ids = sh.ids.filter(function (id) {
        if (!mood) return true;
        if (mood === 'home') return sh.key === 'home';
        return LORE[id] && LORE[id].moods.indexOf(mood) >= 0;
      });
      if (!ids.length) return;
      html += '<h3>' + esc(L(sh)) + '</h3><div class="shelf">' + ids.map(function (id) {
        return '<button class="cty' + (LORE[id] ? '' : ' nolore') + '" data-go="' + id + '">' + esc(nm(id)) + ' ' + status(id) + (LORE[id] ? '' : '<small>' + t('soon') + '</small>') + '</button>';
      }).join('') + '</div>';
    });
    html += '<div class="row"><button class="btn" id="rand">' + t('randomPick') + '</button><button class="btn" id="mq">🏆 ' + t('mastered') + ' · ' + t('best') + ' ' + (S.best || 0) + '</button></div>';
    html += '<div class="row"><button class="btn" id="fqf">🏳️ ' + t('flags') + ' · ' + t('best') + ' ' + fqBest('flag') + '</button><button class="btn" id="fqc">🏛️ ' + t('caps') + ' · ' + t('best') + ' ' + fqBest('cap') + '</button></div>';
    h(html);
    autocomplete($('#q'), $('#ql'), openCountry);
    on('[data-go]', function () { openCountry(this.getAttribute('data-go')); });
    on('[data-mood]', function () { mood = this.getAttribute('data-mood') || null; home(); });
    $('#lang').onclick = function () { S.lang = S.lang === 'en' ? 'th' : 'en'; save(); current(); };
    $('#bk').onclick = backup;
    if ($('#cst')) $('#cst').onclick = function () { location.href = '../castle/'; };
    $('#rand').onclick = function () {
      var pool = Object.keys(LORE).filter(function (id) { return !isGreen(id); });
      if (!pool.length) pool = Object.keys(LORE);
      openCountry(pool[Math.floor(Math.random() * pool.length)]);
    };
    $('#mq').onclick = masteredQuiz;
    $('#fqf').onclick = function () { fq('flag'); };
    $('#fqc').onclick = function () { fq('cap'); };
    on('[data-set]', function () { runSet(+this.getAttribute('data-set')); });
    if ($('#fixor')) $('#fixor').onclick = orangeFix;
  }

  // ---------- TODAY (daily agenda) ----------
  function agendaHtml(ready, upcoming, now) {
    var items = [];
    // 1. country tests that are due
    ready.forEach(function (id) { items.push('<a data-go="' + id + '">🧪 ' + esc(nm(id)) + ' [' + S.c[id].stage + '/3]</a>'); });
    // 2. set reviews that are due
    S.sets.forEach(function (x, i) {
      if (setDue(x)) items.push('<a data-set="' + i + '">📦 ' + t('setTest') + ' ' + (i + 1) + ' ' + setLevel(x) + (x.again ? ' · ' + t('setAgain') : '') + '</a>');
    });
    // 3. orange countries to fix
    var oranges = Object.keys(S.c).filter(function (id) { return isGreen(id) && S.c[id].orange && LORE[id]; });
    if (oranges.length) items.push('<a id="fixor">🟧 ' + t('fixOrange') + ' (' + oranges.length + ')</a>');
    // 4. one new country to learn
    var fresh = Object.keys(LORE).filter(function (id) { var s = S.c[id]; return !s || !s.read; });
    if (fresh.length) items.push('<a data-go="' + fresh[0] + '">✨ ' + t('learnNew') + ': ' + esc(nm(fresh[0])) + '</a>');
    var html = '<div class="today"><b>' + t('today') + '</b>';
    if (items.length) html += '<ol>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
    else html += '<div class="say">✓ ' + t('allDone') + '</div>';
    // what comes next (country test or set review)
    var nx = null, nxt = 0;
    if (upcoming) { nx = esc(nm(upcoming)) + ' [' + S.c[upcoming].stage + '/3]'; nxt = S.c[upcoming].next; }
    S.sets.forEach(function (x, i) {
      if ((x.stage < 3 || x.again) && x.next > now && (!nx || x.next < nxt)) { nx = t('setTest') + ' ' + (i + 1) + ' ' + setLevel(x); nxt = x.next; }
    });
    var foot = [];
    if (nx && !ready.length) foot.push(t('nextUp') + ': ' + nx + ' · ' + dur(nxt - now));
    var filled = S.gOrder.length - S.sets.length * SET_SIZE;
    var room = Object.keys(LORE).length - S.sets.length * SET_SIZE;
    foot.push(t('setFill') + ': ' + filled + '/' + SET_SIZE + (room < SET_SIZE ? ' · ' + t('moreLore') : ''));
    if (S.sets.length) foot.push(t('sets') + ': ' + S.sets.map(function (x, i) { return '<a data-set="' + i + '">' + (i + 1) + ' ' + setLevel(x) + '</a>'; }).join(' · '));
    html += '<div class="tfoot">' + foot.join('<br>') + '</div></div>';
    return html;
  }

  function openCountry(id) {
    if (!C[id]) return;
    var s = peek(id);
    if (s && s.located) { if (LORE[id]) lore(id); else locate(id); }
    else locate(id);
  }

  // ---------- LOCATE (game show) ----------
  function contBox(cont, target) {
    var ids = Object.keys(C).filter(function (id) {
      var c = C[id]; if (c.c !== cont) return false;
      if (id === target) return true;
      if (c.b[1][0] - c.b[0][0] > 300) return false; // giant / wrapping shapes
      return c.ar > 0.00005;
    });
    if (cont === 'EU' && target !== 'RU') ids = ids.filter(function (i) { return i !== 'RU'; });
    return ids;
  }
  var MULTI = { RU: ['EU', 'AS'], TR: ['AS', 'EU'], KZ: ['AS', 'EU'], EG: ['AF', 'AS'] };
  function inCont(k, cont) { return C[k].c === cont || (MULTI[k] && MULTI[k].indexOf(cont) >= 0); }
  function dir8(fromId, toId) {
    var a = C[fromId].ct, b = C[toId].ct;
    var ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180 / Math.PI;
    var en = ['east', 'northeast', 'north', 'northwest', 'west', 'southwest', 'south', 'southeast'];
    var th = ['ตะวันออก', 'ตะวันออกเฉียงเหนือ', 'เหนือ', 'ตะวันตกเฉียงเหนือ', 'ตะวันตก', 'ตะวันตกเฉียงใต้', 'ใต้', 'ตะวันออกเฉียงใต้'];
    var i = Math.round(((ang + 360) % 360) / 45) % 8;
    return S.lang === 'th' ? th[i] : en[i];
  }
  function autoHints(id) {
    var c = C[id], out = [];
    if (LORE[id]) LORE[id].hints.forEach(function (x) { out.push(L(x)); });
    var nbs = c.n.slice();
    if (LORE[id]) LORE[id].neighbors.forEach(function (n) { if (nbs.indexOf(n.id) < 0) nbs.push(n.id); });
    nbs.filter(known).slice(0, 2).forEach(function (n) {
      out.push(S.lang === 'th' ? 'อยู่ทาง' + dir8(n, id) + 'ของ' + nm(n) : 'It is ' + dir8(n, id) + ' of ' + nm(n) + '.');
    });
    if (!LORE[id]) {
      if (!c.n.length) out.push(t('noLand'));
      else out.push(t('borders') + ' ' + c.n.length + ' ' + t('countriesW') + '.');
      var same = Object.keys(C).filter(function (k) { return C[k].c === c.c; }).sort(function (a, b) { return C[b].ar - C[a].ar; });
      var r = same.indexOf(id) + 1;
      if (r > 0 && r <= 10) out.push(S.lang === 'th' ? 'ใหญ่เป็นอันดับ ' + r + ' ของทวีป' + CONT_TH[c.c] : 'It is the #' + r + ' largest country in ' + CONT[c.c] + '.');
    }
    out.push(t('startsWith') + ' "' + c.en.charAt(0) + '".');
    return out;
  }
  function locate(id) {
    var c = C[id];
    current = function () { locate(id); };
    setMapSize('big'); clearMarks(); resetView();
    var phase = c.c ? 'cont' : 'guess', hints = autoHints(id), shown = [], cutMode = false, wrong = 0;
    function panel(msg) {
      var html = '<div class="bar"><button class="mini" id="hm">' + t('home') + '</button><span class="sp"></span><button class="mini" id="lang">' + (S.lang === 'en' ? 'TH' : 'EN') + '</button></div>';
      html += '<div class="find">' + t('find') + ': <b>' + esc(nm(id)) + '</b> <small>' + esc(nm2(id)) + '</small></div>';
      if (phase === 'cont') {
        html += '<div class="say">' + t('contHint') + ' <b>' + esc(S.lang === 'th' ? CONT_TH[c.c] : CONT[c.c]) + '</b>. ' + t('whichCont') + '</div>';
      } else if (phase === 'guess') {
        html += '<div class="say">' + t('tapGuess') + '</div>';
        if (shown.length) html += '<ul class="hints">' + shown.map(function (x) { return '<li>💡 ' + esc(x) + '</li>'; }).join('') + '</ul>';
        html += '<div class="row">' +
          '<button class="btn' + (cutMode ? '' : ' on') + '" id="gm">' + t('guess') + '</button>' +
          '<button class="btn' + (cutMode ? ' on' : '') + '" id="cm">' + (cutMode ? t('cutOn') : t('cut')) + '</button></div>';
        html += '<div class="row">' + (shown.length < hints.length ? '<button class="btn" id="hn">' + t('hint') + ' (' + (hints.length - shown.length) + ')</button>' : '') +
          (wrong >= 3 || shown.length >= hints.length ? '<button class="btn" id="rv">' + t('reveal') + '</button>' : '') +
          '<button class="btn ghost" id="cc">' + t('clearCut') + '</button></div>';
      }
      if (msg) html += '<div class="flash">' + msg + '</div>';
      if (LORE[id] && !known(id)) html += '<div class="row"><button class="btn ghost" id="sk">' + t('skipFind') + '</button></div>';
      h(html);
      $('#hm').onclick = home;
      $('#lang').onclick = function () { S.lang = S.lang === 'en' ? 'th' : 'en'; save(); hints = autoHints(id); shown = hints.slice(0, shown.length); panel(); };
      if ($('#sk')) $('#sk').onclick = function () { success(); };
      if (phase === 'guess') {
        $('#gm').onclick = function () { cutMode = false; panel(); };
        $('#cm').onclick = function () { cutMode = true; panel(); };
        if ($('#hn')) $('#hn').onclick = function () { shown.push(hints[shown.length]); panel(); };
        if ($('#rv')) $('#rv').onclick = function () { zoomTo([id], 1.2); mark(id, 'pick'); pingAt(id); setTimeout(success, 1400); };
        $('#cc').onclick = function () { Object.keys(EL).forEach(function (k) { unmark(k, 'cut'); }); };
      }
    }
    function glowConts() { Object.keys(EL).forEach(function (k) { var cc = C[k].c; if (cc) mark(k, 'glow' + cc); }); }
    function success() {
      var s = st(id); s.located = true; save();
      clearMarks(); mark(id, 'pick'); zoomTo([id].concat(c.n), 0.3); pingAt(id);
      var html = '<div class="bar"><button class="mini" id="hm">' + t('home') + '</button></div>';
      html += '<div class="big">✓ ' + t('found') + '</div><div class="find"><b>' + esc(nm(id)) + '</b> <small>' + esc(nm2(id)) + '</small></div>';
      html += '<div class="say">' + t('contHint') + ' ' + esc(S.lang === 'th' ? CONT_TH[c.c] || '' : CONT[c.c] || '') + '</div>';
      if (LORE[id]) html += '<div class="row"><button class="btn on" id="ol">' + t('openLore') + '</button></div>';
      else html += '<div class="note">' + t('soon') + '</div>' + nextChips(id);
      h(html);
      $('#hm').onclick = home;
      if ($('#ol')) $('#ol').onclick = function () { lore(id); };
      bindNext();
      onTap = function (k) { if (k && k !== id) { pingAt(k); } };
    }
    onTap = function (k) {
      if (!k) return;
      if (phase === 'cont') {
        if (inCont(k, c.c)) {
          phase = 'guess'; clearMarks();
          Object.keys(EL).forEach(function (o) { if (!inCont(o, c.c)) mark(o, 'dim'); });
          zoomTo(contBox(c.c, id), 0.08); panel();
        } else { panel('✗ ' + t('notThere')); }
        return;
      }
      if (cutMode) { if (hasMark(k, 'cut')) unmark(k, 'cut'); else mark(k, 'cut'); return; }
      if (k === id) { success(); return; }
      wrong++; mark(k, 'bad'); setTimeout(function () { unmark(k, 'bad'); mark(k, 'cut'); }, 700);
      panel('✗ ' + esc(nm(k)) + ': ' + t('wrongGuess'));
    };
    if (phase === 'cont') glowConts();
    panel();
  }

  // ---------- LORE ----------
  function clockSvg(id) {
    var lo = LORE[id], R = 70, cx = 170, cy = 112;
    var s = '<svg viewBox="0 0 340 228" class="clock"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" class="face"/>';
    for (var i = 1; i <= 12; i++) {
      var a = (i / 12) * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * (R - 9), y = cy + Math.sin(a) * (R - 9);
      s += '<text x="' + x.toFixed(1) + '" y="' + (y + 3).toFixed(1) + '" class="hr">' + (i === 12 ? 'N' : i) + '</text>';
    }
    var used = {};
    lo.neighbors.forEach(function (n, j) {
      var hh = n.clock, a = (hh / 12) * Math.PI * 2 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      var off = used[hh] ? used[hh] * 12 : 0; used[hh] = (used[hh] || 0) + 1;
      var x = cx + ca * (R + 8), y = cy + sa * (R + 8) + off + (sa < -0.8 ? -4 : sa > 0.8 ? 8 : 4);
      var anchor = Math.abs(ca) < 0.3 ? 'middle' : (ca > 0 ? 'start' : 'end');
      s += '<line x1="' + (cx + ca * 16).toFixed(1) + '" y1="' + (cy + sa * 16).toFixed(1) + '" x2="' + (cx + ca * (R - 18)).toFixed(1) + '" y2="' + (cy + sa * (R - 18)).toFixed(1) + '" class="hand' + (n.sea ? ' sea' : '') + '"/>';
      s += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + anchor + '" class="lab" data-nb="' + j + '">' + esc(nm(n.id)) + '</text>';
    });
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="3" class="dot"/>';
    s += '<text x="' + cx + '" y="' + (cy + R + 30) + '" class="me">◉ ' + esc(nm(id)) + ' · ' + (S.lang === 'th' ? 'เส้นประ = ข้ามทะเล' : 'dashed = across the sea') + '</text>';
    return s + '</svg>';
  }
  function nextChips(id) {
    var c = C[id], picks = [];
    var nbs = (LORE[id] ? LORE[id].neighbors.map(function (n) { return n.id; }) : []).concat(c.n);
    var nb = nbs.filter(function (k) { return !known(k) && LORE[k]; })[0] || nbs.filter(function (k) { return !known(k); })[0];
    if (nb) picks.push(['🏘️', nb]);
    var far = LORE[id] ? LORE[id].far.map(function (f) { return f.id; }).filter(function (k) { return !isGreen(k) && k !== nb; })[0] : null;
    if (far) picks.push(['⚔️', far]);
    var pool = Object.keys(LORE).filter(function (k) { return k !== id && !known(k) && k !== nb && k !== far; });
    if (pool.length) picks.push(['🎲', pool[Math.floor(Math.random() * pool.length)]]);
    if (!picks.length) return '';
    return '<h3>' + t('next') + '</h3><div class="shelf">' + picks.map(function (p) { return '<button class="cty" data-next="' + p[1] + '">' + p[0] + ' ' + esc(nm(p[1])) + ' ' + status(p[1]) + '</button>'; }).join('') + '</div>';
  }
  function bindNext() { on('[data-next]', function () { openCountry(this.getAttribute('data-next')); }); }
  function lore(id) {
    var lo = LORE[id], c = C[id], s = st(id);
    s.read = true; if (!s.located) s.located = true; save();
    current = function () { lore(id); };
    setMapSize('mid'); clearMarks();
    mark(id, 'focus');
    var nbIds = lo.neighbors.map(function (n) { return n.id; });
    nbIds.forEach(function (k) { mark(k, 'nb'); });
    zoomTo([id].concat(nbIds.filter(function (k) { return k !== 'US' && k !== 'RU'; })), 0.1);
    onTap = function (k) { if (k) { pingAt(k); var j = nbIds.indexOf(k); if (j >= 0) openNb(j); } };
    var html = '<div class="bar"><button class="mini" id="hm">' + t('home') + '</button><span class="sp"></span><button class="mini" id="lang">' + (S.lang === 'en' ? 'TH' : 'EN') + '</button></div>';
    html += '<div class="find"><b>' + esc(nm(id)) + '</b> <small>' + esc(nm2(id)) + '</small> ' + status(id) + '</div>';
    html += '<h3>' + t('where') + '</h3><p>' + esc(L(lo.where)) + '</p>';
    html += '<h3>' + t('clock') + '</h3>' + clockSvg(id);
    html += '<div class="nbs">' + lo.neighbors.map(function (n, j) {
      return '<div class="nbi" id="nb' + j + '"><button class="nbh" data-j="' + j + '"><span class="hh">' + n.clock + '</span> ' + esc(nm(n.id)) + ' <small>' + (n.sea ? t('seaNb') : t('landNb')) + '</small></button>' +
        '<div class="nbb"><p>' + esc(L(n)) + '</p><p class="mem">🧠 ' + esc(L(n.mem)) + '</p></div></div>';
    }).join('') + '</div>';
    if (lo.far.length) {
      html += '<h3>' + t('far') + '</h3><div class="nbs">' + lo.far.map(function (f, j) {
        return '<div class="nbi" id="fa' + j + '"><button class="nbh" data-f="' + j + '">⚔️ ' + esc(nm(f.id)) + '</button><div class="nbb"><p>' + esc(L(f)) + '</p></div></div>';
      }).join('') + '</div>';
    }
    // test status
    html += '<div class="testbox">' + testStatus(id) + '</div>';
    html += nextChips(id);
    h(html);
    $('#hm').onclick = home;
    $('#lang').onclick = function () { S.lang = S.lang === 'en' ? 'th' : 'en'; save(); lore(id); };
    function openNb(j) {
      var box = document.getElementById('nb' + j); if (!box) return;
      var was = box.className.indexOf('open') >= 0;
      var all = view.querySelectorAll('.nbi'); for (var i = 0; i < all.length; i++) all[i].className = 'nbi';
      clearMarks(); mark(id, 'focus'); nbIds.forEach(function (k) { mark(k, 'nb'); });
      if (!was) { box.className = 'nbi open'; mark(lo.neighbors[j].id, 'pick'); zoomTo([id, lo.neighbors[j].id], 0.2); pingAt(lo.neighbors[j].id); }
    }
    on('[data-j]', function () { openNb(+this.getAttribute('data-j')); });
    on('[data-nb]', function () { openNb(+this.getAttribute('data-nb')); var b = document.getElementById('nb' + this.getAttribute('data-nb')); if (b && b.scrollIntoView) b.scrollIntoView(); });
    on('[data-f]', function () {
      var j = +this.getAttribute('data-f'), box = document.getElementById('fa' + j), was = box.className.indexOf('open') >= 0;
      var all = view.querySelectorAll('.nbi'); for (var i = 0; i < all.length; i++) all[i].className = 'nbi';
      clearMarks(); mark(id, 'focus');
      if (!was) { box.className = 'nbi open'; mark(lo.far[j].id, 'pick'); zoomTo([id, lo.far[j].id], 0.15); pingAt(lo.far[j].id); }
    });
    if ($('#tt')) $('#tt').onclick = function () { runTest(id, false); };
    bindNext();
  }
  function testStatus(id) {
    var s = st(id), now = Date.now();
    if (s.stage >= 3) return '<div class="big gr">✓ ' + t('testDone') + (s.orange ? ' · <span class="or">' + t('orangeNote') + '</span>' : '') + '</div>';
    var dots = '[' + s.stage + '/3]';
    if (now >= s.next) return '<div>' + dots + '</div><button class="btn on" id="tt">' + t('test') + (s.tries < 2 ? ' · ' + t('retry') : '') + '</button>';
    return '<div>' + dots + ' · ' + t('testIn') + ' ' + dur(s.next - now) + '</div>';
  }

  // ---------- QUESTION ENGINE ----------
  // asks one question: type name (autocomplete) then tap on map. cb(correct, pickedId, tappedId)
  function ask(q, head, cb) {
    var picked = null;
    clearMarks(); resetView(); setMapSize('big');
    var tapped = null;
    function rebind() { var b = view.querySelector('#hm2'); if (b) b.onclick = home; }
    function stepName() {
      onTap = null;
      if (tapped) { unmark(tapped, 'pick'); tapped = null; }
      var html = '<div class="bar">' + head + '</div>';
      html += '<div class="qq">' + esc(L(q)) + '</div>';
      html += '<div class="say">1/2 · ' + t('typeName') + '</div>';
      html += '<div class="ac"><input id="qa" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="' + t('search') + '"><ul id="qal"></ul></div>';
      h(html); rebind();
      if (picked) $('#qa').value = C[picked].en;
      autocomplete($('#qa'), $('#qal'), function (id) { picked = id; stepTap(); });
      if (!('ontouchstart' in window)) $('#qa').focus();
    }
    function stepTap() {
      var html = '<div class="bar">' + head + '</div>';
      html += '<div class="qq">' + esc(L(q)) + '</div>';
      html += '<div class="say">' + t('yourAns') + ': <b>' + esc(nm(picked)) + '</b> <button class="mini" id="chg">' + t('changeName') + '</button><br>2/2 · ' + t('nowTap') + '</div>';
      html += '<div class="say" id="tapped">' + (tapped ? '📍 <b>' + esc(nm(tapped)) + '</b>' : t('tapHint')) + '</div>';
      html += '<div class="row"><button class="btn' + (tapped ? ' on' : ' ghost') + '" id="sub"' + (tapped ? '' : ' disabled') + '>' + t('submit') + '</button></div>';
      h(html); rebind();
      $('#chg').onclick = stepName;
      $('#sub').onclick = function () {
        if (!tapped) return;
        var k = tapped; onTap = null; unmark(k, 'pick');
        cb(picked === q.a && k === q.a, picked, k);
      };
      onTap = function (k) {
        if (!k) return;
        if (tapped) unmark(tapped, 'pick');
        tapped = k; mark(k, 'pick'); pingAt(k);
        stepTap();
      };
    }
    stepName();
  }
  function memoFor(country, ans) {
    var lo = LORE[country]; if (!lo) return '';
    var n = lo.neighbors.filter(function (x) { return x.id === ans; })[0];
    if (n) return L(n.mem);
    var f = lo.far.filter(function (x) { return x.id === ans; })[0];
    return f ? L(f) : '';
  }
  function feedback(ok, q, country, picked, tapped, head, onNext) {
    clearMarks(); mark(q.a, 'pick'); if (tapped && tapped !== q.a) mark(tapped, 'bad'); mark(country, 'focus');
    zoomTo([q.a, country].concat(tapped && tapped !== q.a ? [tapped] : []), 0.2); pingAt(q.a);
    onTap = null;
    var html = '<div class="bar">' + head + '</div>';
    html += '<div class="big ' + (ok ? 'gr' : 'rdx') + '">' + (ok ? '✓ ' + t('correct') : '✗ ' + t('wrong')) + '</div>';
    html += '<div class="qq">' + esc(L(q)) + '</div>';
    html += '<div class="say">' + t('answer') + ': <b>' + esc(nm(q.a)) + '</b> <small>' + esc(nm2(q.a)) + '</small>' +
      (!ok ? '<br>' + t('yourAns') + ': ' + esc(nm(picked)) + (tapped && tapped !== picked ? ' · 📍' + esc(nm(tapped)) : '') : '') + '</div>';
    var m = memoFor(country, q.a); if (m) html += '<p class="mem">🧠 ' + esc(m) + '</p>';
    html += '<div class="row"><button class="btn on" id="nx">' + t('nextQ') + '</button></div>';
    h(html);
    $('#nx').onclick = onNext;
  }

  // ---------- COUNTRY TEST ----------
  function runTest(id) {
    var s = st(id);
    if (!testReady(id)) { lore(id); return; }
    var qs = shuffle(LORE[id].quiz), i = 0, right = 0;
    current = function () { lore(id); };
    function head() { return '<b>' + esc(nm(id)) + '</b><span class="sp"></span>' + t('q') + ' ' + (i + 1) + '/' + qs.length + ' · [' + s.stage + '/3]'; }
    function next() {
      if (i >= qs.length) return finish();
      var q = qs[i];
      ask(q, head(), function (ok, picked, tapped) {
        if (ok) { right++; earn(3, 'ตอบถูก ' + nm(id)); }
        feedback(ok, q, id, picked, tapped, head(), function () { i++; next(); });
      });
    }
    function finish() {
      var all = right === qs.length, now = Date.now(), html;
      clearMarks(); mark(id, 'focus'); zoomTo([id], 0.6);
      if (all) {
        s.stage += 1; s.tries = 2;
        s.next = s.stage < 3 ? now + WAIT[s.stage] : 0;
        if (s.stage >= 3) s.orange = false;
        save(); var nSets = S.sets.length, nAgain = S.sets.filter(function (x) { return x.again; }).length; syncSets(); paintBase(); mark(id, 'focus');
        reward('test', { id: id, stage: s.stage });
        html = '<div class="big gr">✓ ' + t('pass') + ' [' + s.stage + '/3]</div><div class="say">' + t('allRight') + '</div>';
        if (s.stage < 3) html += '<div class="note">' + t('comeBack') + ' ' + dur(s.next - now) + ' ⏰</div>';
        else html += '<div class="big gr">🟩 ' + t('testDone') + '!</div>';
        if (S.sets.length > nSets) {
          html += '<div class="alert">📦 ' + setLabel(S.sets[S.sets.length - 1]) + ' · ' + S.sets[S.sets.length - 1].ids.map(nm).map(esc).join(', ') + '</div>';
          if (S.sets.filter(function (x) { return x.again; }).length > nAgain) html += '<div class="note">↻ ' + t('againNote') + '</div>';
        }
      } else {
        s.tries -= 1;
        html = '<div class="big rdx">✗ ' + t('fail') + ' (' + right + '/' + qs.length + ')</div>';
        if (s.tries > 0) {
          save();
          html += '<div class="row"><button class="btn on" id="again">' + t('retry') + '</button></div>';
        } else {
          s.stage = Math.max(0, s.stage - 1); s.tries = 2; s.next = now + FAIL_WAIT; save();
          html += '<div class="note">' + t('stepBack') + ' (' + dur(FAIL_WAIT) + ') → [' + s.stage + '/3]</div>';
        }
      }
      html += '<div class="row"><button class="btn" id="bl">' + t('back') + '</button><button class="btn" id="hm">' + t('home') + '</button></div>';
      h('<div class="bar"><b>' + esc(nm(id)) + '</b></div>' + html);
      if ($('#again')) $('#again').onclick = function () { runTest(id); };
      $('#bl').onclick = function () { lore(id); };
      $('#hm').onclick = home;
    }
    next();
  }

  // ---------- SET REVIEW ----------
  function runSet(i) {
    var x = S.sets[i];
    if (!x) { home(); return; }
    current = function () { runSet(i); };
    var head0 = '<b>' + setLabel(x) + '</b><span class="sp"></span>' + setLevel(x);
    if (!setDue(x)) {
      setMapSize('home'); clearMarks(); x.ids.forEach(function (id) { mark(id, 'focus'); }); zoomTo(x.ids, 0.2);
      var msg = x.stage >= 3 && !x.again ? '✓ ' + t('setDone') : t('testIn') + ' ' + dur(x.next - Date.now());
      h('<div class="bar">' + head0 + '</div><div class="say">' + x.ids.map(nm).map(esc).join(' · ') + '</div><div class="note">' + msg + '</div>' +
        '<div class="row"><button class="btn" id="hm">' + t('home') + '</button></div>');
      $('#hm').onclick = home; return;
    }
    var qs = shuffle(x.ids.filter(function (id) { return LORE[id] && LORE[id].quiz.length; })).map(function (id) {
      var qz = LORE[id].quiz; return { q: qz[Math.floor(Math.random() * qz.length)], c: id };
    });
    var k = 0, right = 0, wrongIds = [];
    function head() { return '<b>' + setLabel(x) + '</b><span class="sp"></span>' + t('q') + ' ' + (k + 1) + '/' + qs.length + ' · ' + setLevel(x); }
    function next() {
      if (k >= qs.length) return finish();
      var it = qs[k];
      ask(it.q, head(), function (ok, picked, tapped) {
        var s = S.c[it.c];
        if (ok) { right++; if (s) s.orange = false; earn(3, 'ชุดทวน ตอบถูก ' + nm(it.c)); }
        else { wrongIds.push(it.c); if (s) s.orange = true; }
        save();
        feedback(ok, it.q, it.c, picked, tapped, head(), function () { k++; next(); });
      });
    }
    function finish() {
      var now = Date.now(), html, all = right === qs.length;
      paintBase(); x.ids.forEach(function (id) { mark(id, 'focus'); }); zoomTo(x.ids, 0.2); setMapSize('home');
      if (all) {
        x.tries = 2;
        if (x.stage >= 3) { x.again = false; x.laps = (x.laps || 0) + 1; x.doneAt = now; x.next = 0; }
        else {
          x.stage += 1;
          if (x.stage >= 3) { x.doneAt = now; x.next = 0; x.laps = (x.laps || 0) + 1; } else x.next = now + SWAIT[x.stage];
        }
        save(); reward('set', { set: i + 1, stage: x.stage, laps: x.laps });
        html = '<div class="big gr">✓ ' + t('setPass') + ' ' + setLevel(x) + '</div><div class="say">' + t('allRight') + '</div>';
        if (x.stage < 3) html += '<div class="note">' + t('comeBack') + ' ' + dur(x.next - now) + ' ⏰</div>';
        else html += '<div class="big gr">📦 ' + t('setDone') + '</div>';
      } else {
        x.tries -= 1;
        html = '<div class="big rdx">✗ ' + t('fail') + ' (' + right + '/' + qs.length + ')</div>';
        html += '<div class="say"><span class="or">●</span> ' + wrongIds.map(nm).map(esc).join(', ') + '</div>';
        if (x.tries > 0) {
          save();
          html += '<div class="row"><button class="btn on" id="again">' + t('retry') + '</button></div>';
        } else {
          if (x.stage < 3) x.stage = Math.max(0, x.stage - 1);
          x.tries = 2; x.next = now + FAIL_WAIT; save();
          html += '<div class="note">' + t('stepBack') + ' (' + dur(FAIL_WAIT) + ') → ' + setLevel(x) + '</div>';
        }
      }
      html += '<div class="row"><button class="btn" id="hm">' + t('home') + '</button></div>';
      h('<div class="bar"><b>' + setLabel(x) + '</b></div>' + html);
      if ($('#again')) $('#again').onclick = function () { runSet(i); };
      $('#hm').onclick = home;
    }
    h('<div class="bar">' + head0 + '</div><div class="say">' + t('oneEach') + '</div><div class="say">' + x.ids.map(nm).map(esc).join(' · ') + '</div>' +
      (x.tries < 2 ? '<div class="note">' + t('retry') + '</div>' : '') +
      '<div class="row"><button class="btn on" id="go">' + t('test') + '</button><button class="btn" id="hm">' + t('home') + '</button></div>');
    setMapSize('home'); clearMarks(); x.ids.forEach(function (id) { mark(id, 'focus'); }); zoomTo(x.ids, 0.2);
    $('#go').onclick = next; $('#hm').onclick = home;
  }

  // ---------- FIX ORANGE ----------
  function orangeFix() {
    current = orangeFix;
    var list = Object.keys(S.c).filter(function (id) { return isGreen(id) && S.c[id].orange && LORE[id]; });
    if (!list.length) {
      setMapSize('home'); clearMarks();
      h('<div class="bar"><b>' + t('fixOrange') + '</b></div><div class="big gr">✓ ' + t('orangeDone') + '</div><div class="row"><button class="btn" id="hm">' + t('home') + '</button></div>');
      $('#hm').onclick = home; return;
    }
    var id = list[Math.floor(Math.random() * list.length)], qz = LORE[id].quiz, q = qz[Math.floor(Math.random() * qz.length)];
    var head = '<button class="mini" id="hm2">' + t('home') + '</button><span class="sp"></span>🟧 ' + list.length;
    ask(q, head, function (ok, picked, tapped) {
      S.c[id].orange = !ok; save(); if (ok) earn(3, 'แก้ส้ม ' + nm(id));
      feedback(ok, q, id, picked, tapped, head, orangeFix);
      var b = view.querySelector('#hm2'); if (b) b.onclick = home;
    });
    var b = view.querySelector('#hm2'); if (b) b.onclick = home;
  }

  // ---------- FLAGS + CAPITALS (no map) ----------
  // capitals: [en, th, note en, note th]
  var CAP = {
    US: ['Washington, D.C.', 'วอชิงตัน ดี.ซี.'], CN: ['Beijing', 'ปักกิ่ง'], RU: ['Moscow', 'มอสโก'], IN: ['New Delhi', 'นิวเดลี'],
    JP: ['Tokyo', 'โตเกียว'], GB: ['London', 'ลอนดอน'], FR: ['Paris', 'ปารีส'], DE: ['Berlin', 'เบอร์ลิน'], IT: ['Rome', 'โรม'],
    BR: ['Brasília', 'บราซิเลีย'], CA: ['Ottawa', 'ออตตาวา'], AU: ['Canberra', 'แคนเบอร์รา'], MX: ['Mexico City', 'เม็กซิโกซิตี'],
    EG: ['Cairo', 'ไคโร'], KR: ['Seoul', 'โซล'], UA: ['Kyiv', 'เคียฟ'], IR: ['Tehran', 'เตหะราน'],
    IL: ['Jerusalem', 'เยรูซาเลม', 'Israel calls Jerusalem its capital, but this is disputed; most embassies are in Tel Aviv.', 'อิสราเอลประกาศให้เยรูซาเลมเป็นเมืองหลวง แต่ยังเป็นข้อพิพาท สถานทูตส่วนใหญ่อยู่ที่เทลอาวีฟ'],
    PS: ['Ramallah', 'รามัลลอฮ์', 'Ramallah is the seat of government; Palestine declares East Jerusalem as its capital.', 'รามัลลอฮ์เป็นที่ตั้งรัฐบาล ส่วนเมืองหลวงที่ปาเลสไตน์ประกาศคือเยรูซาเลมตะวันออก'],
    MM: ['Naypyidaw', 'เนปิดอ', 'The capital moved from Yangon in 2005.', 'ย้ายมาจากย่างกุ้งเมื่อปี 2005'],
    VE: ['Caracas', 'การากัส'],
    SD: ['Khartoum', 'คาร์ทูม', 'During the war that began in 2023, the government has worked from Port Sudan.', 'ช่วงสงครามที่เริ่มปี 2023 รัฐบาลไปทำงานที่พอร์ตซูดาน'],
    TW: ['Taipei', 'ไทเป'], KP: ['Pyongyang', 'เปียงยาง'], SA: ['Riyadh', 'ริยาด'], PK: ['Islamabad', 'อิสลามาบัด'],
    TR: ['Ankara', 'อังการา', 'Not Istanbul, the biggest city.', 'ไม่ใช่อิสตันบูลที่เป็นเมืองใหญ่สุด'],
    KH: ['Phnom Penh', 'พนมเปญ'], LA: ['Vientiane', 'เวียงจันทน์'],
    MY: ['Kuala Lumpur', 'กัวลาลัมเปอร์', 'Many government offices are in Putrajaya.', 'หน่วยงานรัฐส่วนใหญ่อยู่ที่ปุตราจายา'],
    VN: ['Hanoi', 'ฮานอย', 'Not Ho Chi Minh City, the biggest city.', 'ไม่ใช่โฮจิมินห์ซิตีที่เป็นเมืองใหญ่สุด'],
    PH: ['Manila', 'มะนิลา'],
    ID: ['Jakarta', 'จาการ์ตา', 'Indonesia is building a new capital, Nusantara, on Borneo.', 'อินโดนีเซียกำลังสร้างเมืองหลวงใหม่ชื่อนูซันตาราบนเกาะบอร์เนียว'],
    TH: ['Bangkok', 'กรุงเทพฯ']
  };
  function flagOf(id) {
    if (!/^[A-Z]{2}$/.test(id)) return '';
    return String.fromCharCode(0xD83C, 0xDDE6 + id.charCodeAt(0) - 65, 0xD83C, 0xDDE6 + id.charCodeAt(1) - 65);
  }
  function fqPool() {
    var ids = ['TH'];
    SHELVES.forEach(function (sh) { sh.ids.forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); }); });
    return ids.filter(function (id) { return C[id] && CAP[id]; });
  }
  function fqS(mode) {
    if (!S.fq) S.fq = {};
    if (!S.fq[mode]) S.fq[mode] = { c: {}, best: 0, streak: 0 };
    return S.fq[mode];
  }
  function fqBest(mode) { return (S.fq && S.fq[mode]) ? (S.fq[mode].best || 0) : 0; }
  function capName(id) { var c = CAP[id]; return c ? (S.lang === 'th' ? c[1] : c[0]) : ''; }
  function capName2(id) { var c = CAP[id]; return c ? (S.lang === 'th' ? c[0] : c[1]) : ''; }
  function capNote(id) { var c = CAP[id]; return c && c[2] ? (S.lang === 'th' ? c[3] : c[2]) : ''; }
  function fq(mode, lastId) {
    current = function () { fq(mode); };
    setMapSize('none'); clearMarks(); onTap = null;
    var F = fqS(mode), pool = fqPool();
    // missed ones come up more often
    var bag = [];
    pool.forEach(function (id) {
      var r = F.c[id] || { ok: 0, miss: 0 };
      var w = r.miss > 0 ? 4 : (r.ok >= 3 ? 1 : 2);
      for (var k = 0; k < w; k++) bag.push(id);
    });
    var id; do { id = bag[Math.floor(Math.random() * bag.length)]; } while (pool.length > 1 && id === lastId);
    // 3 other choices, same continent first
    var same = shuffle(pool.filter(function (k) { return k !== id && C[k].c === C[id].c; }));
    var other = shuffle(pool.filter(function (k) { return k !== id && C[k].c !== C[id].c; }));
    var opts = shuffle([id].concat(same.concat(other).slice(0, 3)));
    var sel = null;
    var known = pool.filter(function (k) { var r = F.c[k]; return r && r.ok >= 3 && r.miss === 0; }).length;
    function label(k) { return mode === 'flag' ? esc(nm(k)) : esc(capName(k)); }
    function render() {
      var html = '<div class="bar"><button class="mini" id="hm2">' + t('home') + '</button><span class="sp"></span>' + (mode === 'flag' ? '🏳️ ' + t('flags') : '🏛️ ' + t('caps')) + ' · 🔥 ' + (F.streak || 0) + ' · ' + t('best') + ' ' + (F.best || 0) + '</div>';
      html += '<div class="sub">' + known + '/' + pool.length + ' ' + t('known') + ' · ' + t('fqNote') + '</div>';
      if (mode === 'flag') html += '<div class="qq">' + t('flagQ') + '</div><div class="flagbig">' + flagOf(id) + '</div>';
      else html += '<div class="qq">' + t('capQ') + ' <b>' + esc(nm(id)) + '</b> ' + flagOf(id) + ' ?</div>';
      html += '<div class="say">' + t('pickOne') + '</div><div class="opts">' + opts.map(function (k) {
        return '<button class="opt' + (sel === k ? ' on' : '') + '" data-opt="' + k + '">' + label(k) + '</button>';
      }).join('') + '</div>';
      html += '<div class="row"><button class="btn' + (sel ? ' on' : ' ghost') + '" id="sub"' + (sel ? '' : ' disabled') + '>' + t('submit') + '</button></div>';
      h(html);
      $('#hm2').onclick = home;
      on('[data-opt]', function () { sel = this.getAttribute('data-opt'); render(); });
      $('#sub').onclick = function () { if (sel) result(); };
    }
    function result() {
      var ok = sel === id, r = F.c[id] || { ok: 0, miss: 0 };
      if (ok) { r.ok += 1; if (r.miss > 0) r.miss -= 1; F.streak = (F.streak || 0) + 1; if (F.streak > (F.best || 0)) F.best = F.streak; earn(2, (mode === 'flag' ? 'ธงถูก ' : 'เมืองหลวงถูก ') + nm(id)); }
      else { r.miss += 1; F.streak = 0; }
      F.c[id] = r; save();
      var html = '<div class="bar"><button class="mini" id="hm2">' + t('home') + '</button><span class="sp"></span>🔥 ' + (F.streak || 0) + ' · ' + t('best') + ' ' + (F.best || 0) + '</div>';
      html += '<div class="big ' + (ok ? 'gr' : 'rdx') + '">' + (ok ? '✓ ' + t('correct') : '✗ ' + t('wrong')) + '</div>';
      html += '<div class="flagmid">' + flagOf(id) + '</div>';
      html += '<div class="say">' + t('answer') + ': <b>' + (mode === 'flag' ? esc(nm(id)) + '</b> <small>' + esc(nm2(id)) + '</small>' : esc(capName(id)) + '</b> <small>' + esc(capName2(id)) + '</small> · ' + esc(nm(id))) +
        (!ok ? '<br>' + t('yourAns') + ': ' + label(sel) + (mode === 'cap' ? ' (' + esc(nm(sel)) + ')' : '') : '') + '</div>';
      var note = mode === 'cap' ? capNote(id) : '';
      if (note) html += '<p class="mem">🧠 ' + esc(note) + '</p>';
      html += '<div class="row"><button class="btn on" id="nx">' + t('nextQ') + '</button></div>';
      h(html);
      $('#hm2').onclick = home;
      $('#nx').onclick = function () { fq(mode, id); };
    }
    render();
  }

  // ---------- MASTERED QUIZ ----------
  function masteredQuiz() {
    var greens = Object.keys(S.c).filter(isGreen).filter(function (id) { return LORE[id]; });
    current = masteredQuiz;
    if (!greens.length) {
      setMapSize('home');
      h('<div class="bar"><button class="mini" id="hm">' + t('home') + '</button></div><div class="big">🏆 ' + t('mastered') + '</div><div class="note">' + t('noQuiz') + '</div>');
      $('#hm').onclick = home; return;
    }
    var pool = []; greens.forEach(function (id) { LORE[id].quiz.forEach(function (q) { pool.push({ q: q, c: id }); }); });
    // orange countries come up more often
    greens.forEach(function (id) { if (S.c[id].orange) LORE[id].quiz.forEach(function (q) { pool.push({ q: q, c: id }); }); });
    var last = null;
    function head() { return '<button class="mini" id="hm2">' + t('home') + '</button><span class="sp"></span>🔥 ' + (S.streak || 0) + ' · ' + t('best') + ' ' + (S.best || 0); }
    function one() {
      var item; do { item = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && item === last);
      last = item;
      ask(item.q, head(), function (ok, picked, tapped) {
        var s = S.c[item.c];
        if (ok) { earn(3, 'ควิซรวมถูก ' + nm(item.c)); S.streak = (S.streak || 0) + 1; if (S.streak > (S.best || 0)) S.best = S.streak; s.orange = false; }
        else { S.streak = 0; s.orange = true; }
        save();
        feedback(ok, item.q, item.c, picked, tapped, head(), one);
        bindHm();
      });
      bindHm();
    }
    function bindHm() { var b = view.querySelector('#hm2'); if (b) b.onclick = home; }
    one();
  }

  // ---------- BACKUP ----------
  function backup() {
    current = backup; setMapSize('home');
    var code = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    h('<div class="bar"><button class="mini" id="hm">' + t('home') + '</button><span class="sp"></span>' + t('backup') + '</div>' +
      '<p>' + t('backupTxt') + '</p><textarea id="code" rows="5">' + code + '</textarea>' +
      '<div class="row"><button class="btn on" id="rs">' + t('restore') + '</button></div><div id="msg"></div>');
    $('#hm').onclick = home;
    $('#code').onclick = function () { this.select(); };
    $('#rs').onclick = function () {
      try {
        var o = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim()))));
        if (!o || !o.c) throw 0; S = o; migrate(); save(); $('#msg').innerHTML = '<div class="big gr">' + t('restored') + '</div>';
      } catch (e) { $('#msg').innerHTML = '<div class="flash">' + t('bad') + '</div>'; }
    };
  }

  // refresh timers when app comes back
  document.addEventListener('visibilitychange', function () { if (!document.hidden && current === home) home(); });
  setInterval(function () { if (current === home && !document.hidden) { var q = $('#q'); if (!q || !q.value) home(); } }, 60000);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  migrate();
  paintBase();
  home();
})();
