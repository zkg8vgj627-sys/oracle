/* SAM//OS · หน้าบูตกับเมนูหลักของน้องแซม (iPhone 6 แนวนอน คุมด้วยคีย์บอร์ด)
   เปิดอยู่ในไอคอน Treasure Hunting เดิม ข้อมูลทุกแอปเลยอยู่ที่เดียวกัน
   iOS 12 safe: ES5 only */
(function () {
  'use strict';
  var S = document.getElementById('screen');
  var ALL_APPS = [
    { id: 'niti', tag: 'LAW', g: '\u00a7', name: 'NITI//LAW', th: 'ทวนกฎหมาย', url: '../niti/' },
    { id: 'geolore', tag: 'GEO', g: '\u25ce', name: 'GEO//LORE', th: 'แผนที่โลก', url: '../geolore/' },
    { id: 'news', tag: 'NEWS', g: '\u00bb', name: 'NEWS//ROOM', th: 'ข่าวไทยและรอบโลก', url: '../news/' },
    { id: 'oracle', tag: 'DAY', g: '\u25c6', name: 'ORACLE', th: 'เครื่องพยากรณ์ Doomsday', url: '../' },
    { id: 'pi', tag: 'PI', g: '\u03c0', name: 'π', th: 'ท่องพาย', url: '../pi/' },
    { id: 'money', tag: 'GOLD', g: '$', name: 'TREASURE', th: 'Treasure Hunting', url: '../money/' },
    { id: 'castle', tag: 'CRYPT', g: '\u265c\ufe0e', name: 'CASTLE', th: 'ปราสาทอาเธอร์', url: '../castle/' },
    { id: 'veagainst', tag: 'VEG', g: 'VE', name: '[VE]A[GA]I[N]ST', th: 'เช็กแบรนด์และวีแกน', url: '../veagainst/' },
    { id: 'sip', tag: 'SIP', g: '\u25bd', name: 'SIP//DAY', th: 'น้ำ ยา วิตามิน อ่านหนังสือ', url: '../sip/' },
    { id: 'quiz', tag: 'QUIZ', g: '?', name: 'QUIZ//ALL', th: 'ทวนความรู้ชุดละ 20 ข้อ', url: '../quiz/' },
    { id: 'vent', tag: 'VENT', g: '\u2709\ufe0e', name: 'VENT//BOX', th: 'ฝากจดหมายกับน้องค้างคาว', url: '../vent/' }
  ];
  /* พักไว้ก่อน (เอสขอ 31 ธ.ค.: เยอะเกิน โฟกัสไม่ทัน) ซ่อนแค่ปุ่ม ข้อมูลกับไฟล์ยังอยู่ครบ เอาออกจากลิสต์นี้เมื่อพร้อมกลับมาใช้ */
  var HIDDEN = { niti: 1, news: 1, quiz: 1 };
  var APPS = ALL_APPS.filter(function (a) { return !HIDDEN[a.id]; });
  var KEYS = { niti: 'niti-v1', geolore: 'geolore.v1', oracle: 'ddoracle.v1', pi: 'piapp.v1' };
  /* number row on a Thai (Kedmanee) layout, so 1-9 still work when the keyboard is set to Thai */
  var THAI = { '\u0e45': '1', '/': '2', '-': '3', '\u0e20': '4', '\u0e16': '5', '\u0e38': '6', '\u0e36': '7', '\u0e04': '8', '\u0e15': '9', '\u0e08': '0' };
  var sel = 0, mode = 'boot', timers = [], clockT = null;
  try { localStorage.setItem('sam-ready', '1'); } catch (e) {}
  try { sel = +(sessionStorage.getItem('sam-sel') || 0) || 0; } catch (e) {}
  if (sel >= APPS.length || sel < 0) sel = 0;

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function pad(n) { return ('0' + n).slice(-2); }
  function dots(label, n) { var s = label; while (s.length < n) s += '.'; return s; }
  function wallet() { try { return window.OW ? OW.state() : null; } catch (e) { return null; } }
  function dk(t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function bootOff() { try { return !!localStorage.getItem('sam-off'); } catch (e) { return false; } }

  /* ---------- what each app has today ---------- */
  function nitiInfo() {
    var s = ls(KEYS.niti);
    if (!s) return { txt: 'ยังไม่เคยเปิด', warn: false };
    var n = 0; for (var k in (s.u || {})) n++;
    if (s.today && s.today.d === dk(Date.now()) && s.today.ids) {
      var done = 0;
      s.today.ids.forEach(function (id) { var u = (s.u || {})[id]; if (u && u.last && dk(u.last) === dk(Date.now())) done++; });
      return { txt: 'วันนี้ ' + done + '/' + s.today.ids.length + ' ข้อ', warn: done < s.today.ids.length, cards: n };
    }
    return { txt: 'ยังไม่ได้เปิดวันนี้', warn: true, cards: n };
  }
  function sipInfo() {
    var s = ls('sipday-v1'), d = new Date(), k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (!s || s.day !== k) return { txt: 'วันนี้ยังไม่ได้ติ๊ก', warn: true };
    var m = s.meds || {}, g = s.goal || 8, all = s.q && s.q.day === k ? s.q.am.concat(s.q.pm) : [{ id: 'am' }, { id: 'pm' }, { id: 'b12' }], mn = 0;
    all.forEach(function (x) { if (m[x.id]) mn++; });
    return { txt: 'น้ำ ' + (s.glasses || 0) + '/' + g + ' แก้ว · ติ๊ก ' + mn + '/' + all.length, warn: (s.glasses || 0) < g || mn < all.length };
  }
  function quizInfo() {
    var s = ls('quizall-v1'); if (!s || !s.sum || !s.sum.due) return { txt: 'ยังไม่เคยเปิด', warn: false };
    var m = s.sum, due = (m.due.general || 0) + (m.due.news || 0), sets = m.day === dk(Date.now()) ? (m.sets || 0) : 0;
    return { txt: (due ? 'ถึงรอบทวน ' + due + ' ข้อ · ' : '') + 'วันนี้ ' + sets + ' ชุด', warn: due > 0 || sets === 0 };
  }
  function newsInfo() {
    var s = ls('newsroom-v1'); if (!s || !s.packs) return { txt: 'ยังไม่มีชุดข่าว', warn: true };
    var ds = Object.keys(s.packs).sort(); if (!ds.length) return { txt: 'ยังไม่มีชุดข่าว', warn: true };
    var p = s.packs[ds[ds.length - 1]], st = p.stories || [], rd = 0;
    st.forEach(function (x) { if ((s.read || {})[x.id]) rd++; });
    var fresh = p.date === dk(Date.now());
    return { txt: (fresh ? 'ชุดวันนี้ ' : 'ชุดล่าสุด ' + p.date + ' ') + 'อ่านแล้ว ' + rd + '/' + st.length, warn: !fresh || rd < st.length };
  }
  function geoInfo() {
    var s = ls(KEYS.geolore); if (!s || !s.c) return { txt: 'ยังไม่เคยเปิด' };
    var due = 0, known = 0, now = Date.now();
    for (var k in s.c) { var c = s.c[k]; known++; if (c && c.next && c.next <= now) due++; }
    return { txt: known + ' ประเทศ' + (due ? ' · ถึงรอบทวน ' + due : ''), warn: due > 0 };
  }
  function petInfo(w) {
    if (!w) return { txt: 'หาไม่เจอ', warn: true };
    var p = w.pet || {}, asleep = w.mood === 'sleep';
    return { txt: asleep ? 'หลับอยู่ในโลง' : (p.hp <= 2 ? 'หิวอยู่' : 'ตื่นแล้ว'), warn: asleep || p.hp <= 2, hp: p.hp, max: w.HP_MAX || 6 };
  }

  /* ---------- boot ---------- */
  function boot() {
    mode = 'boot';
    var w = wallet(), ni = nitiInfo(), gi = geoInfo(), pi = petInfo(w), d = new Date();
    var L = [
      ['big', 'SAM//OS'],
      ['dim', 'v1.0 · ' + d.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes())],
      ['', ' '],
      ['ok', '[ OK ] ' + dots('ปลุกน้องแซม ', 26) + ' ตื่นแล้ว'],
      ['ok', '[ OK ] ' + dots('GEO//LORE ', 26) + ' ' + gi.txt],
      ['ok', '[ OK ] ' + dots('ORACLE · π ', 26) + ' พร้อม'],
      ['ok', '[ OK ] ' + dots('กระเป๋าเหรียญ ', 26) + ' ' + (w ? w.coins + ' เหรียญ' : '-')],
      [pi.warn ? 'zz' : 'ok', (pi.warn ? '[ .. ] ' : '[ OK ] ') + dots('อาเธอร์ ', 26) + ' ' + pi.txt],
      ['', ' '],
      ['', '> ยินดีต้อนรับกลับมา ' + ((w && w.pet && w.pet.callMe) || 'เอส')]
    ];
    var html = '<div class="boot" id="bt"></div><div class="skip">กดปุ่มไหนก็ได้เพื่อข้าม</div>';
    S.innerHTML = html;
    var bt = document.getElementById('bt'), i = 0;
    function next() {
      if (mode !== 'boot') return;
      if (i >= L.length) { bt.innerHTML += '<span class="cur"></span>'; timers.push(setTimeout(menu, 700)); return; }
      var l = L[i++];
      bt.innerHTML += '<div class="' + l[0] + '">' + esc(l[1]) + '</div>';
      timers.push(setTimeout(next, i < 3 ? 260 : 170));
    }
    next();
  }
  function cols() { return window.innerWidth > window.innerHeight ? 4 : 2; }
  function stopTimers() { timers.forEach(clearTimeout); timers = []; }


  /* ---------- quests: notices pop up one stage at a time; tap รับรู้ to move one into to-do (max 3) ----------
     no iOS push (offline deck): the box lives here on the home screen and updates whenever SAM//OS is open */
  var QKEY = 'sam-quest-v1', TODO_MAX = 3, QDAY = 86400000;
  function sdk(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function hr() { var d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  function qload() { var q = ls(QKEY); if (!q || typeof q !== 'object') q = { day: '', n: {}, miss: 0, hi: null }; if (!q.n) q.n = {}; return q; }
  function qsave(q) { try { localStorage.setItem(QKEY, JSON.stringify(q)); } catch (e) {} }
  function sipToday() { var s = ls('sipday-v1'); return s && s.day === sdk() ? s : null; }
  /* morning items when SIP//DAY hasn't been opened today yet (same rules as SIP: vit D Mon/Thu, calcium window, protein when on) */
  function amFallback() {
    var s = ls('sipday-v1') || {}, wd = new Date().getDay(), a = [{ id: 'am', t: 'ยาเช้า' }, { id: 'b12', t: 'วิตามิน B12' }];
    if (wd === 1 || wd === 4) a.push({ id: 'vitd', t: 'วิตามินดี' });
    a.push({ id: 'coffee', t: 'กาแฟเย็นนมถั่วเหลือง' }, { id: 'basil', t: 'น้ำแช่เม็ดแมงลัก' });
    if (s.calc && s.calc.last && calcOn(s.calc)) a.push({ id: 'calc', t: 'แคลเซียม' });
    if (s.on && s.on.protein) a.push({ id: 'protein', t: 'โปรตีน' });
    return a;
  }
  function calcOn(c) {
    var p = String(c.last).split('-'), st = new Date(+p[0], +p[1] - 1, +p[2]).getTime(), len = +c.len || 28, bf = +c.before || 7;
    var t = new Date(); t.setHours(0, 0, 0, 0); t = t.getTime();
    var next = st; while (next <= t) next += len * QDAY;
    return t >= next - bf * QDAY;
  }
  function items(when) {
    var s = sipToday(), m = (s && s.meds) || {};
    var list = s && s.q && s.q.day === sdk() ? s.q[when] : when === 'am' ? amFallback() : [{ id: 'pm', t: 'ยาเย็น' }];
    return (list || []).map(function (x) { return { id: x.id, t: x.t, ok: !!m[x.id] }; });
  }
  function allOk(l) { return l.length > 0 && l.filter(function (x) { return !x.ok; }).length === 0; }
  function nitiDone() {
    var s = ls(KEYS.niti), d = 0; if (!s || !s.today || s.today.d !== dk(Date.now()) || !s.today.ids) return 0;
    s.today.ids.forEach(function (id) { var u = (s.u || {})[id]; if (u && u.last && dk(u.last) === dk(Date.now())) d++; }); return d;
  }
  function ventLeft() {
    var v = ls('ventbox-v1'), d = sdk(), n = 0;
    ((v && v.letters) || []).forEach(function (l) { if (l.status === 'open' && l.rev !== d) n++; }); return n;
  }
  function cutState() {
    var w = wallet(), c = null; try { c = window.OW && OW.cutInfo ? OW.cutInfo() : null; } catch (e) {}
    return { w: w, c: c, has: !!(w && (w.coins >= 5 || (w.decor && w.decor.length) || (w.inv && Object.keys(w.inv).length))) };
  }
  /* day rollover: NITI left undone carries over as extra NITI notices (snowball, max 3 a day) */
  function qroll(q) {
    var d = sdk(); if (q.day === d) return q;
    if (q.day) {
      var tot = 1 + (q.miss || 0), done = 0;
      for (var k in q.n) if (k.indexOf('niti') === 0 && q.n[k] === 'done') done++;
      q.miss = HIDDEN.niti ? 0 : Math.min(2, Math.max(0, tot - done));
    }
    q.day = d; q.n = {}; q.hi = null; return q;
  }
  /* what's active right now, in order; each: id, t (title), sub (sub-checks), done (auto) */
  function quests() {
    var q = qroll(qload()), h = hr(), out = [], am = items('am'), amDone = allOk(am);
    if (h >= 7) out.push({ id: 'am', t: 'เควสเช้า', sub: am, done: amDone, app: 'sip', hint: 'เปิด SIP//DAY แล้วติ๊กให้ครบ' });
    if (!HIDDEN.niti && (amDone || h >= 12)) {
      var nd = nitiDone(), tot = 1 + (q.miss || 0);
      for (var i = 0; i < tot; i++) out.push({ id: i ? 'niti' + (i + 1) : 'niti', t: 'NITI ทำ 1 ข้อพอ' + (i ? ' (ค้างจากเมื่อวาน)' : ''), done: nd > i, manual: true, app: 'niti', hint: 'ข้อเดียวก็นับ ไม่ต้องรีบ' });
    }
    if (h >= 19) { var pm = items('pm'); out.push({ id: 'pm', t: 'เควสเย็น', sub: pm, done: allOk(pm), app: 'sip', hint: 'ติ๊กใน SIP//DAY' }); }
    if (h >= 20) { var vl = ventLeft(); if (vl || q.n.vent) out.push({ id: 'vent', t: 'เช็กจดหมาย VENT BOX' + (vl ? ' (' + vl + ' ฉบับ)' : ''), done: !vl, app: 'vent', hint: 'Resolve ยัง? ทีละฉบับ' }); }
    var cs = cutState();
    if (cs.c && cs.c.soon && (cs.has || q.n.cut)) out.push({ id: 'cut', t: 'เหรียญหมดตอน 3 ทุ่ม', done: !cs.has, app: 'castle', hint: 'เหลือ ' + ((cs.w && cs.w.coins) || 0) + ' เหรียญ ใช้ให้อาเธอร์ก่อนนะ' });
    /* auto-done: anything that got finished since last look */
    var changed = false;
    out.forEach(function (x) {
      if (x.done && q.n[x.id] !== 'done') {
        if (q.n[x.id] === 'todo') { q.hi = { id: x.id, t: x.t, at: Date.now() }; try { if (window.OW) OW.earn('quest', 4, 'เควสสำเร็จ: ' + x.t); } catch (e) {} }
        q.n[x.id] = 'done'; changed = true;
      }
    });
    if (changed) qsave(q); else if (q.day !== (ls(QKEY) || {}).day) qsave(q);
    return { q: q, list: out };
  }
  function qview() {
    var r = quests(), q = r.q, todo = [], box = [];
    r.list.forEach(function (x) { if (q.n[x.id] === 'todo') todo.push(x); else if (!q.n[x.id]) box.push(x); });
    var h = '<div class="qbox">';
    if (q.hi && Date.now() - q.hi.at < 15 * 60000) h += '<div class="l ok qhi">\u2726 ' + esc(q.hi.t) + ' ครบแล้ว เก่งมาก!' + (box.length ? ' มีเควสใหม่มาแล้ว' : '') + '</div>';
    h += '<div class="l qh">TO-DO ' + todo.length + '/' + TODO_MAX + '</div>';
    todo.forEach(function (x) {
      var sub = x.sub ? ' <span class="dim">' + x.sub.filter(function (s) { return s.ok; }).length + '/' + x.sub.length + '</span>' : '';
      h += '<div class="l qt" data-q="go" data-id="' + x.id + '">\u25a1 ' + esc(x.t) + sub + (x.manual ? ' <span class="qb" data-q="done" data-id="' + x.id + '">ทำแล้ว</span>' : '') + '</div>';
      if (x.sub) h += '<div class="l dim qs">' + x.sub.filter(function (s) { return !s.ok; }).map(function (s) { return esc(s.t); }).join(' · ') + '</div>';
    });
    if (!todo.length) h += '<div class="l dim qs">' + (box.length ? 'กดรับรู้ที่แจ้งเตือนด้านล่าง' : r.list.length ? 'ทำครบทุกเควสที่มีตอนนี้แล้ว' : 'เควสเช้าเริ่ม 7 โมง') + '</div>';
    if (box.length) {
      var x = box[0], full = todo.length >= TODO_MAX;
      h += '<div class="l warn qn">\ud83d\udd14 ' + esc(x.t) + (box.length > 1 ? ' <span class="dim">+' + (box.length - 1) + '</span>' : '') + '</div>' +
        '<div class="l qs">' + (x.hint ? '<span class="dim">' + esc(x.hint) + '</span> ' : '') +
        (full ? '<span class="dim">to-do เต็ม ทำของเดิมก่อน</span>' : '<span class="qb on" data-q="ack" data-id="' + x.id + '">รับรู้ (R)</span>') + '</div>';
    }
    return h + '</div>';
  }
  function qack(id) {
    var r = quests(), q = r.q, n = 0;
    for (var k in q.n) if (q.n[k] === 'todo') n++;
    if (n >= TODO_MAX) return false;
    if (!id) { var f = r.list.filter(function (x) { return !q.n[x.id]; })[0]; if (!f) return false; id = f.id; }
    if (q.n[id]) return false;
    q.n[id] = 'todo'; qsave(q); quests(); return true;
  }
  function qdone(id) {
    var q = qroll(qload()); if (q.n[id] !== 'todo') return;
    q.n[id] = 'done'; q.hi = { id: id, t: id.indexOf('niti') === 0 ? 'NITI 1 ข้อ' : id, at: Date.now() }; qsave(q);
    try { if (window.OW) OW.earn('quest', 4, 'เควสสำเร็จ'); } catch (e) {}
  }
  S.addEventListener('click', function (e) {
    var t = e.target; while (t && t !== S && !(t.getAttribute && t.getAttribute('data-q'))) t = t.parentNode;
    if (!t || t === S || mode !== 'menu') return;
    var a = t.getAttribute('data-q'), id = t.getAttribute('data-id');
    e.stopPropagation();
    if (a === 'ack') { qack(id); side(); }
    else if (a === 'done') { qdone(id); side(); }
    else if (a === 'go') { var x = quests().list.filter(function (y) { return y.id === id; })[0]; if (x) for (var i = 0; i < APPS.length; i++) if (APPS[i].id === x.app) { sel = i; paint(); } }
  });

  /* ---------- menu ---------- */
  function menu() {
    stopTimers(); mode = 'menu';
    try { sessionStorage.setItem('sam-booted', '1'); } catch (e) {}
    var rows = APPS.map(function (a, i) {
      return '<div class="tile' + (i === sel ? ' sel' : '') + '" data-i="' + i + '"><div class="ic">' + a.g + '</div><div class="lb">' + esc(a.name) + '</div><div class="k">' + (i < 9 ? i + 1 : '') + '</div></div>';
    }).join('');
    S.innerHTML = '<div class="fade on">' +
      '<div class="bar"><span class="logo">SAM//OS</span><span id="clk"></span></div>' +
      '<div class="wrap"><div class="menu grid">' + rows + '</div><div class="side" id="side"></div></div>' +
      '<div class="foot"><b>ลูกศร</b> เลือก · <b>Enter</b> เข้า · <b>R</b> รับรู้ · <b>0</b> ตั้งค่า · ในแอป <b>`</b> หรือ <b>Esc 2 ที</b> กลับมา</div>' +
      '</div>';
    Array.prototype.forEach.call(S.querySelectorAll('.tile'), function (r) {
      r.onclick = function () { var i = +r.getAttribute('data-i'); if (i === sel) open(i); else { sel = i; paint(); } };
    });
    side(); tick();
    clearInterval(clockT); clockT = setInterval(tick, 20000);
  }
  function paint() {
    try { sessionStorage.setItem('sam-sel', String(sel)); } catch (e) {}
    Array.prototype.forEach.call(S.querySelectorAll('.tile'), function (r, i) { r.className = 'tile' + (i === sel ? ' sel' : ''); });
    side();
  }
  function tick() {
    var c = document.getElementById('clk'); if (!c) return;
    if (mode === 'menu') side();
    var d = new Date();
    c.innerHTML = '<span class="dim">' + esc(d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' })) + '</span> ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function side() {
    var el = document.getElementById('side'); if (!el) return;
    var a = APPS[sel], w = wallet(), h = qview() + '<h4>' + esc(a.name) + '</h4>';
    if (a.id === 'niti') { var ni = nitiInfo(); h += '<div class="l ' + (ni.warn ? 'warn' : 'ok') + '">' + esc(ni.txt) + '</div><div class="l dim">ทำกล่อง "วันนี้ทำอะไรดี" ให้ครบ</div>'; }
    else if (a.id === 'news') { var nw = newsInfo(); h += '<div class="l ' + (nw.warn ? 'warn' : 'ok') + '">' + esc(nw.txt) + '</div><div class="l dim">วางชุดข่าวจากแชท อ่าน แล้วทำควิซ</div>'; }
    else if (a.id === 'geolore') { var gi = geoInfo(); h += '<div class="l ' + (gi.warn ? 'warn' : '') + '">' + esc(gi.txt) + '</div><div class="l dim">เลือกประเทศ ดูเพื่อนบ้าน ทวนตามรอบ</div>'; }
    else if (a.id === 'oracle') { var o = ls(KEYS.oracle) || {}; h += '<div class="l">ตอบวันในสัปดาห์ กด 0 ถึง 6</div>' + (o.best > 0 ? '<div class="l dim">ถูกติดกันสูงสุด ' + esc(o.best) + ' ข้อ</div>' : ''); }
    else if (a.id === 'pi') { var p = ls(KEYS.pi) || {}; h += '<div class="l">พิมพ์ตัวเลขพายต่อกันให้ยาวที่สุด</div>' + (p.best > 0 ? '<div class="l dim">ไกลสุด ' + esc(p.best) + ' หลัก</div>' : ''); }
    else if (a.id === 'veagainst') { h += '<div class="l">พิมพ์ชื่อแบรนด์ ดูวีแกนและ 4 เกณฑ์ของเอส</div><div class="l dim">เช็กส่วนผสมบนฉลากได้ ไม่ต่อเน็ตก็ใช้ได้</div>'; }
    else if (a.id === 'quiz') { var qi = quizInfo(); h += '<div class="l ' + (qi.warn ? 'warn' : 'ok') + '">' + esc(qi.txt) + '</div><div class="l dim">ความรู้ทั่วไปกับความรู้ปัจจุบัน ชุดละ 20 ข้อ</div>'; }
    else if (a.id === 'sip') { var si = sipInfo(); h += '<div class="l ' + (si.warn ? 'warn' : 'ok') + '">' + esc(si.txt) + '</div><div class="l dim">แตะแก้วไวน์ทุกครั้งที่ดื่มน้ำ</div>'; }
    else if (a.id === 'vent') { var vl = ventLeft(); h += '<div class="l ' + (vl ? 'warn' : 'ok') + '">' + (vl ? 'จดหมายรอเช็ก ' + vl + ' ฉบับ' : 'ไม่มีจดหมายค้าง') + '</div><div class="l dim">นึกอะไรออก ฝากน้องค้างคาวไว้ก่อน แล้วไปทำต่อ</div>'; }
    else if (a.id === 'money') { h += '<div class="l">กองโจร · Athena\'s shield</div><div class="l dim">จดเงินเก็บ ได้เหรียญให้อาเธอร์</div>'; }
    else if (a.id === 'castle') {
      var pi2 = petInfo(w), hp = '';
      for (var i = 0; i < (pi2.max || 6); i++) hp += '<i class="' + (i < pi2.hp ? 'f' : '') + '"></i>';
      h += '<div class="l ' + (pi2.warn ? 'warn' : 'ok') + '">อาเธอร์ ' + esc(pi2.txt) + '</div><div class="l hp">' + hp + '</div>';
      var cs = cutState(); if (cs.c && cs.c.soon && cs.has) h += '<div class="l warn">อีก ' + Math.max(1, Math.round(cs.c.left / 60000)) + ' นาที 3 ทุ่ม เหรียญกับของในปราสาทจะหายหมด</div>';
    }
    if (w) h += '<div class="l dim" style="margin-top:8px">เหรียญ ' + w.coins + ' · ทำต่อกัน ' + ((w.streak && w.streak.n) || 0) + ' วัน</div>';
    el.innerHTML = h;
  }
  function open(i) {
    sel = i; paint();
    var a = APPS[i];
    S.innerHTML = '<div class="boot"><div>&gt; run ' + esc(a.name.toLowerCase()) + ' ...</div><span class="cur"></span></div>';
    setTimeout(function () { location.href = a.url; }, 220);
  }

  /* ---------- settings (key 0) ---------- */
  function settings() {
    stopTimers(); mode = 'set'; clearInterval(clockT);
    var off = bootOff();
    S.innerHTML = '<div class="fade on panel">' +
      '<div class="bar"><span class="logo">SAM//OS · ตั้งค่า</span><span class="dim">Esc กลับ</span></div>' +
      '<div class="row' + ' sel" id="t1"><span class="n">1</span><span class="nm">เปิดไอคอนแล้วเข้า SAM//OS ก่อน: <b>' + (off ? 'ปิด' : 'เปิด') + '</b></span></div>' +
      '<div class="row" id="t2"><span class="n">2</span><span class="nm">ดูหน้าบูตอีกรอบ</span></div>' +
      '<div class="row" id="t3"><span class="n">3</span><span class="nm">อัปเดตทุกแอปตอนนี้ (ต้องต่อเน็ต)</span></div>' +
      '<div class="dim" id="t3s" style="font-size:12px;margin:0 0 4px 34px">อัปเดตล่าสุด ' + when(lastUpd()) + ' · ต่อเน็ตเมื่อไหร่จะอัปเดตเองวันละครั้ง</div>' +
      '<div class="dim" style="margin-top:10px;font-size:12px">ถ้าปิดข้อ 1 ไอคอนจะเปิดที่ Treasure Hunting เหมือนเดิม แล้วยังกด ` หรือ Esc 2 ที ในแอปไหนก็ได้เพื่อกลับมาที่นี่</div>' +
      '</div>';
    document.getElementById('t1').onclick = toggleBoot;
    document.getElementById('t2').onclick = boot;
    document.getElementById('t3').onclick = updNow;
  }
  function toggleBoot() {
    try { if (bootOff()) localStorage.removeItem('sam-off'); else localStorage.setItem('sam-off', '1'); } catch (e) {}
    settings();
  }


  /* ---------- updates: while online, refresh every saved copy of every app (SAM//OS, NITI, SIP//DAY ...)
     once a day by itself, or now from settings (3). Works for apps that live on this same site. ---------- */
  var UPD_KEY = 'sam-upd', UPD_EVERY = 20 * 3600000, updBusy = false;
  function timedFetch(url, ms) {
    return new Promise(function (ok, no) {
      var t = setTimeout(function () { no(new Error('slow')); }, ms);
      fetch(url, { cache: 'no-store' }).then(function (r) { clearTimeout(t); if (r && r.ok) ok(r); else no(new Error('bad')); }, function (e) { clearTimeout(t); no(e); });
    });
  }
  function freshUrl(u) { return u + (u.indexOf('?') < 0 ? '?' : '&') + 'fresh=' + Date.now(); }
  function lastUpd() { try { return +localStorage.getItem(UPD_KEY) || 0; } catch (e) { return 0; } }
  function refreshAll(cb) {
    if (updBusy) return; updBusy = true;
    var changed = false, n = 0, fail = 0;
    function done(err) { updBusy = false; if (cb) cb(err, changed, n, fail); }
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { try { r.update(); } catch (e) {} }); }, function () {});
      }
    } catch (e) {}
    if (!window.caches) { done(new Error('nocache')); return; }
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        return caches.open(name).then(function (c) {
          return c.keys().then(function (reqs) {
            return Promise.all(reqs.map(function (req) {
              var path = req.url.split('?')[0], isDeck = /\/deck\/(deck\.js|index\.html|style\.css)?$/.test(path);
              return timedFetch(freshUrl(req.url), 20000).then(function (res) {
                return (isDeck ? c.match(req).then(function (o) { return o ? o.text() : ''; }) : Promise.resolve(null)).then(function (oldTxt) {
                  return res.clone().text().then(function (newTxt) {
                    if (isDeck && oldTxt !== null && oldTxt !== newTxt) changed = true;
                    n++;
                    return c.put(req, res);
                  });
                });
              }, function () { fail++; });
            }));
          });
        });
      }));
    }).then(function () {
      if (n > 0) { try { localStorage.setItem(UPD_KEY, String(Date.now())); } catch (e) {} }
      done(n > 0 ? null : new Error('none'));
    }, function (e) { done(e); });
  }
  function updBar(txt, tap) {
    var b = document.getElementById('updbar');
    if (!b) { b = document.createElement('div'); b.id = 'updbar'; document.body.appendChild(b); }
    b.textContent = txt; b.className = 'show';
    b.onclick = tap || function () { b.className = ''; };
    if (!tap) setTimeout(function () { b.className = ''; }, 4000);
  }
  function autoUpd() {
    if (navigator.onLine === false || updBusy || Date.now() - lastUpd() < UPD_EVERY) return;
    refreshAll(function (err, changed) {
      if (!err && changed) updBar('SAM//OS มีของใหม่ แตะเพื่อเปิดใหม่', function () { location.reload(); });
    });
  }
  function when(t) {
    if (!t) return 'ยังไม่เคย';
    var d = new Date(t);
    return d.getDate() + '/' + (d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function updNow() {
    var el = document.getElementById('t3s'); if (!el) return;
    if (navigator.onLine === false) { el.textContent = 'ยังไม่ได้ต่อเน็ต เปิด Wi-Fi ก่อนแล้วกดใหม่นะ'; return; }
    if (updBusy) return;
    el.textContent = 'กำลังอัปเดตทุกแอป รอแป๊บนะ...';
    refreshAll(function (err, changed, n, fail) {
      var e2 = document.getElementById('t3s');
      if (err) { if (e2) e2.textContent = 'อัปเดตไม่สำเร็จ เน็ตอาจช้าไป ลองใหม่อีกทีนะ'; return; }
      if (e2) e2.textContent = 'อัปเดตแล้ว ' + n + ' ไฟล์' + (fail ? ' (ข้าม ' + fail + ')' : '') + (changed ? ' · กำลังเปิดใหม่' : '');
      if (changed) setTimeout(function () { location.reload(); }, 1200);
    });
  }

  /* ---------- keys ---------- */
  function keyOf(e) {
    var k = e.key || '';
    if (k === 'UIKeyInputUpArrow' || e.keyCode === 38) return 'up';
    if (k === 'UIKeyInputDownArrow' || e.keyCode === 40) return 'down';
    if (k === 'UIKeyInputLeftArrow' || e.keyCode === 37) return 'left';
    if (k === 'UIKeyInputRightArrow' || e.keyCode === 39) return 'right';
    if (k === 'UIKeyInputEscape' || k === 'Escape' || k === 'Esc' || e.keyCode === 27) return 'esc';
    if (k === 'Enter' || e.keyCode === 13 || k === ' ' || k === 'Spacebar') return 'enter';
    if (k === 'Tab') return e.shiftKey ? 'left' : 'right';
    if (THAI[k]) k = THAI[k];
    if (/^[0-9]$/.test(k)) return k;
    if (k === 'j' || k === 'J' || k === 's' || k === 'S') return 'down';
    if (k === 'k' || k === 'K' || k === 'w' || k === 'W') return 'up';
    if (k === 'h' || k === 'H' || k === 'a' || k === 'A') return 'left';
    if (k === 'l' || k === 'L' || k === 'd' || k === 'D') return 'right';
    return '';
  }
  document.addEventListener('keydown', function (e) {
    if (mode === 'menu' && (e.key === 'r' || e.key === 'R' || e.key === '\u0e1e' || e.keyCode === 82)) { e.preventDefault(); qack(); side(); return; }
    var k = keyOf(e); if (!k) { if (mode === 'boot') menu(); return; }
    e.preventDefault();
    if (mode === 'boot') { menu(); return; }
    if (mode === 'set') {
      if (k === '1' || k === 'enter') toggleBoot();
      else if (k === '2') boot();
      else if (k === '3') updNow();
      else if (k === 'esc' || k === '0') menu();
      return;
    }
    var n = APPS.length, c = cols();
    if (k === 'left') { sel = (sel + n - 1) % n; paint(); }
    else if (k === 'right') { sel = (sel + 1) % n; paint(); }
    else if (k === 'up') { sel = (sel + n - c) % n; paint(); }
    else if (k === 'down') { sel = (sel + c) % n; paint(); }
    else if (k === 'enter') open(sel);
    else if (k === '0') settings();
    else if (+k >= 1 && +k <= Math.min(9, APPS.length)) open(+k - 1);
  });
  S.addEventListener('click', function () { if (mode === 'boot') menu(); });
  document.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });

  /* start: boot once per launch; coming back from an app goes straight to the menu */
  var booted = false; try { booted = !!sessionStorage.getItem('sam-booted'); } catch (e) {}
  if (booted) menu(); else boot();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {}); });
  }
  /* set up every app's own offline copy while online, so a new app (VENT, QUIZ ...) opens offline
     even before she has tapped it once with Wi-Fi on */
  function regAll() {
    if (navigator.onLine === false || !('serviceWorker' in navigator)) return;
    APPS.forEach(function (a) {
      if (a.url === '../') return;
      try { navigator.serviceWorker.register(a.url + 'sw.js', { scope: a.url }).catch(function () {}); } catch (e) {}
    });
  }
  /* daily refresh: a few seconds after opening, and whenever the connection comes back */
  setTimeout(autoUpd, 3000);
  setTimeout(regAll, 5000);
  window.addEventListener('online', function () { setTimeout(autoUpd, 2000); setTimeout(regAll, 4000); });
  window.SAM = { regAll: regAll, quests: quests, qack: qack, qdone: qdone, qview: qview, APPS: APPS, keyOf: keyOf, menu: menu, boot: boot, settings: settings, refreshAll: refreshAll, autoUpd: autoUpd, sel: function () { return sel; } };
})();
