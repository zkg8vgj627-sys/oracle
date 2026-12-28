/* [VE]A[GA]I[N]ST · ค้นแบรนด์แบบออฟไลน์ */
(function () {
  'use strict';
  var KEY = 'veagainst.v1';
  var CRIT = [
    { c: 'hr',  ic: '✊', n: 'สิทธิมนุษยชนและแรงงาน' },
    { c: 'pal', ic: '🍉', n: 'หนุนการยึดครองปาเลสไตน์' },
    { c: 'ani', ic: '🐒', n: 'ทดลองหรือทารุณสัตว์' },
    { c: 'env', ic: '🌳', n: 'ทำลายป่าและสิ่งแวดล้อม' }
  ];
  var VERD = {
    fail: { n: 'ไม่ผ่าน', cls: 'v-fail', g: '✖' },
    warn: { n: 'ระวัง', cls: 'v-warn', g: '!' },
    pass: { n: 'ไม่พบประเด็น', cls: 'v-pass', g: '✓' }
  };
  var VEG = {
    yes:    { n: 'วีแกน', cls: 'g-yes' },
    mostly: { n: 'ส่วนใหญ่วีแกน', cls: 'g-yes' },
    mixed:  { n: 'มีทั้งวีแกนและไม่วีแกน', cls: 'g-mix' },
    no:     { n: 'ไม่วีแกน', cls: 'g-no' },
    unk:    { n: 'ยังไม่รู้', cls: 'g-unk' }
  };

  /* ---------- เก็บข้อมูลในเครื่อง ---------- */
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.mine) return s; } catch (e) {}
    return { mine: [], notes: {}, recent: [] };
  }
  var ST = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }

  /* ---------- ตัวช่วย ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) {
    s = String(s || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/[\u0E47-\u0E4E]/g, '')          /* วรรณยุกต์และการันต์ พิมพ์ผิดก็ยังเจอ */
            .replace(/[\s.\-'’`&·,_/()!]+/g, '');
  }
  function all() { return BRANDS.concat(ST.mine); }
  function byId(id) { var a = all(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function verdict(b) {
    var v = 'pass';
    (b.issues || []).forEach(function (i) { if (i.lv === 'fail') v = 'fail'; else if (i.lv === 'warn' && v !== 'fail') v = 'warn'; });
    return v;
  }

  /* ---------- ค้นหา ---------- */
  function search(q) {
    var nq = norm(q);
    if (!nq) return [];
    var out = [];
    all().forEach(function (b) {
      var keys = [b.name, b.th].concat(b.aliases || []), best = 0, hit = '';
      keys.forEach(function (k) {
        var nk = norm(k), sc = 0;
        if (!nk) return;
        if (nk === nq) sc = 100;
        else if (nk.indexOf(nq) === 0) sc = 60 - Math.min(20, nk.length - nq.length);
        else if (nq.length >= 2 && nk.indexOf(nq) > 0) sc = 30;
        else if (nq.length >= 4 && nq.indexOf(nk) >= 0 && nk.length >= 3) sc = 25;   /* พิมพ์ชื่อสินค้ายาว ๆ เช่น "เนสกาแฟเรดคัพ" */
        if (sc > best) { best = sc; hit = k; }
      });
      if (!best && nq.length >= 3 && norm(b.products).indexOf(nq) >= 0) { best = 10; hit = ''; }
      if (best) out.push({ b: b, sc: best, hit: hit });
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    return out;
  }

  /* ---------- หน้าจอ ---------- */
  var TAB = 'find', SEL = null, LIST = [], CUR = 0, EDIT = null;
  var view = $('#view');

  function shell() {
    view.innerHTML =
      '<header class="top">' +
        '<a class="home" href="../deck/" aria-label="กลับ SAM//OS">⟵ SAM</a>' +
        '<div class="brand"><span class="ve">[VE]</span>A<span class="ve">[GA]</span>I<span class="ve">[N]</span>ST</div>' +
        '<nav class="tabs">' +
          tabBtn('find', 'ค้นแบรนด์') + tabBtn('ing', 'เช็กส่วนผสม') + tabBtn('add', 'เพิ่มเอง') + tabBtn('info', 'เกณฑ์') +
        '</nav>' +
        '<span id="net" class="net"></span>' +
      '</header>' +
      '<main id="main"></main>';
    Array.prototype.forEach.call(view.querySelectorAll('.tabs button'), function (b) {
      b.onclick = function () { go(b.getAttribute('data-t')); };
    });
    net();
  }
  function tabBtn(t, n) { return '<button data-t="' + t + '"' + (TAB === t ? ' class="on"' : '') + '>' + n + '</button>'; }
  function go(t, opt) {
    TAB = t; if (t !== 'add') EDIT = null;
    Array.prototype.forEach.call(view.querySelectorAll('.tabs button'), function (b) { b.className = b.getAttribute('data-t') === t ? 'on' : ''; });
    ({ find: renderFind, ing: renderIng, add: renderAdd, info: renderInfo })[t](opt);
  }
  function net() {
    var el = $('#net'); if (!el) return;
    var on = navigator.onLine !== false;
    el.textContent = on ? '● ออนไลน์' : '○ ออฟไลน์';
    el.className = 'net' + (on ? '' : ' off');
  }
  window.addEventListener('online', net); window.addEventListener('offline', net);

  /* ---------- ค้นแบรนด์ ---------- */
  function renderFind(opt) {
    var m = $('#main');
    m.className = 'split';
    m.innerHTML =
      '<section class="left">' +
        '<div class="sbox"><span class="pr">&gt;</span><input id="q" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="พิมพ์ชื่อแบรนด์หรือสินค้า ไทยหรืออังกฤษ"></div>' +
        '<div id="list" class="list"></div>' +
      '</section>' +
      '<section class="right" id="detail"></section>';
    var q = $('#q');
    q.value = (opt && opt.q) || window.__lastQ || '';
    q.oninput = function () { window.__lastQ = q.value; CUR = 0; drawList(); };
    q.onkeydown = function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (LIST[CUR]) open(LIST[CUR].b.id); q.blur(); }
      else if (e.key === 'Escape') { q.value = ''; window.__lastQ = ''; drawList(); }
    };
    drawList();
    if (opt && opt.id) open(opt.id); else if (SEL && byId(SEL)) open(SEL); else drawEmpty();
  }
  function move(d) {
    if (!LIST.length) return;
    CUR = (CUR + d + LIST.length) % LIST.length;
    drawList();
    open(LIST[CUR].b.id, true);
  }
  function drawList() {
    var q = $('#q').value, el = $('#list');
    if (!norm(q)) {
      LIST = [];
      var rec = (ST.recent || []).map(byId).filter(Boolean);
      var mine = ST.mine.slice(0);
      el.innerHTML =
        (rec.length ? '<h3>ดูล่าสุด</h3>' + rec.map(function (b) { return row(b); }).join('') : '') +
        (mine.length ? '<h3>แบรนด์ที่เอสเพิ่มเอง</h3>' + mine.map(function (b) { return row(b); }).join('') : '') +
        '<h3>ทั้งหมด ' + BRANDS.length + ' แบรนด์</h3>' + BRANDS.slice(0).sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (b) { return row(b); }).join('');
    } else {
      LIST = search(q);
      if (!LIST.length) {
        el.innerHTML = '<div class="none"><p>ยังไม่มี "' + esc(q) + '" ในข้อมูล</p>' +
          '<p class="dim small">ไม่มีข้อมูลไม่ได้แปลว่าผ่านนะ ลองพิมพ์ชื่อบริษัทแม่ หรือเพิ่มเองไว้ก่อน</p>' +
          '<button id="addq" class="primary">เพิ่ม "' + esc(q) + '" เอง</button></div>';
        $('#addq').onclick = function () { EDIT = null; go('add', { name: q }); };
        return;
      }
      el.innerHTML = LIST.map(function (r, i) { return row(r.b, i, r.hit); }).join('');
    }
    Array.prototype.forEach.call(el.querySelectorAll('.row'), function (r) {
      r.onclick = function () { open(r.getAttribute('data-id')); };
    });
  }
  function row(b, i, hit) {
    var v = VERD[verdict(b)], isCur = typeof i === 'number' && i === CUR && LIST.length;
    var via = hit && norm(hit) !== norm(b.name) && norm(hit) !== norm(b.th) ? '<span class="via">' + esc(hit) + ' →</span> ' : '';
    return '<div class="row' + (isCur ? ' cur' : '') + (SEL === b.id ? ' sel' : '') + '" data-id="' + esc(b.id) + '">' +
      '<span class="dot ' + v.cls + '">' + v.g + '</span>' +
      '<span class="rn">' + via + esc(b.name) + ' <span class="dim">' + esc(b.th || '') + '</span>' + (b.mine ? ' <span class="mine">ของเอส</span>' : '') + '</span>' +
      '<span class="vt ' + v.cls + '">' + v.n + '</span></div>';
  }
  function drawEmpty() {
    $('#detail').innerHTML = '<div class="hello">' +
      '<p class="big">พิมพ์ชื่อแบรนด์ทางซ้าย</p>' +
      '<p class="dim">ชื่อสินค้าก็ได้ เช่น ไมโล โค้ก เลย์ โอรีโอ แอปจะโยงไปบริษัทแม่ให้เอง ใช้ลูกศรขึ้นลงกับ Enter บนคีย์บอร์ดได้</p>' +
      '<div class="legend">' +
        '<span class="v-fail">✖ ไม่ผ่าน</span> มีประเด็นหนักอย่างน้อย 1 ข้อ<br>' +
        '<span class="v-warn">! ระวัง</span> มีเรื่องที่ควรรู้ แต่ยังไม่ถึงขั้นไม่ผ่าน<br>' +
        '<span class="v-pass">✓ ไม่พบประเด็น</span> ไม่เจอจากแหล่งที่เช็ก (ไม่ได้แปลว่าการันตี)' +
      '</div></div>';
  }
  function open(id, keepFocus) {
    var b = byId(id); if (!b) return;
    SEL = id;
    ST.recent = [id].concat((ST.recent || []).filter(function (x) { return x !== id; })).slice(0, 6); save();
    Array.prototype.forEach.call(document.querySelectorAll('.row'), function (r) {
      r.className = r.className.replace(/ sel/g, '') + (r.getAttribute('data-id') === id ? ' sel' : '');
    });
    var v = verdict(b), V = VERD[v], vg = VEG[(b.veg && b.veg.lv) || 'unk'] || VEG.unk;
    var h = '<div class="card">' +
      '<div class="dh"><div><div class="dn">' + esc(b.name) + '</div><div class="dim">' + esc(b.th || '') + '</div></div>' +
      '<div class="badge ' + V.cls + '">' + V.g + ' ' + V.n + '</div></div>' +
      (b.parent ? '<div class="meta"><b>บริษัทแม่</b> ' + esc(b.parent) + '</div>' : '') +
      (b.products ? '<div class="meta"><b>สินค้าในเครือ</b> ' + esc(b.products) + '</div>' : '') +
      '<h3>เหตุผลทีละเกณฑ์</h3>' +
      CRIT.map(function (c) { return critBlock(b, c); }).join('') +
      '<h3>วีแกนไหม</h3>' +
      '<div class="veg"><span class="gchip ' + vg.cls + '">' + vg.n + '</span> ' + esc((b.veg && b.veg.t) || 'ยังไม่มีข้อมูล') +
      '<div><button class="ghost small" id="toIng">เช็กส่วนผสมบนฉลาก</button></div></div>' +
      (b.alt ? '<h3>ทางเลือก</h3><p>' + esc(b.alt) + '</p>' : '') +
      '<h3>โน้ตของเอส</h3><textarea id="note" placeholder="เช่น ร้านไหนมีขาย สูตรไหนวีแกน">' + esc(ST.notes[id] || '') + '</textarea>' +
      (b.mine ? '<div class="btns"><button id="edit">แก้แบรนด์นี้</button><button id="del" class="ghost">ลบ</button></div>' : '') +
      '<p class="dim small">' + (b.mine ? 'แบรนด์นี้เอสเพิ่มเอง' : 'ข้อมูลเช็กล่าสุด ' + DATA_DATE + ' ลิงก์ที่มาเปิดได้ตอนต่อเน็ต') + '</p>' +
      '</div>';
    var d = $('#detail'); d.innerHTML = h; d.scrollTop = 0;
    $('#toIng').onclick = function () { go('ing'); };
    $('#note').oninput = function () { ST.notes[id] = this.value; if (!this.value) delete ST.notes[id]; save(); };
    if (b.mine) {
      $('#edit').onclick = function () { EDIT = id; go('add'); };
      $('#del').onclick = function () {
        if (!confirmDel(this)) return;
        ST.mine = ST.mine.filter(function (x) { return x.id !== id; });
        delete ST.notes[id]; ST.recent = ST.recent.filter(function (x) { return x !== id; }); SEL = null; save(); renderFind();
      };
    }
    if (!keepFocus && window.innerWidth < 700) d.scrollIntoView();
  }
  function confirmDel(btn) {          /* กดสองครั้งเพื่อลบ ไม่ใช้กล่อง confirm */
    if (btn.getAttribute('data-sure')) return true;
    btn.setAttribute('data-sure', '1'); btn.textContent = 'แตะอีกครั้งเพื่อลบ';
    setTimeout(function () { btn.removeAttribute('data-sure'); btn.textContent = 'ลบ'; }, 3000);
    return false;
  }
  function critBlock(b, c) {
    var list = (b.issues || []).filter(function (i) { return i.c === c.c; });
    var worst = 'pass';
    list.forEach(function (i) { if (i.lv === 'fail') worst = 'fail'; else if (i.lv === 'warn' && worst !== 'fail') worst = 'warn'; });
    var V = VERD[worst];
    var body = list.length ? list.map(issue).join('') :
      '<div class="iss none-i">ไม่พบประเด็นเรื่องนี้จากแหล่งที่เช็ก' + (b.mine ? '' : ' (' + DATA_DATE + ')') + '</div>';
    return '<div class="crit"><div class="ch"><span>' + c.ic + ' ' + c.n + '</span><span class="cv ' + V.cls + '">' + V.n + '</span></div>' + body + '</div>';
  }
  function issue(i) {
    var lab = i.lv === 'fail' ? '<span class="v-fail">ไม่ผ่าน</span>' : i.lv === 'warn' ? '<span class="v-warn">ระวัง</span>' : '<span class="v-pass">ข้อดี</span>';
    var src = (i.s || []).map(function (k) {
      var s = SRC[k]; if (!s) return '';
      return '<a class="src" href="' + esc(s.u) + '" target="_blank" rel="noopener">↗ ' + esc(s.n) + (s.d ? ' · ' + esc(s.d) : '') + '</a>';
    }).join('');
    if (i.src) src += '<span class="src">↗ ' + esc(i.src) + '</span>';
    return '<div class="iss">' + lab + (i.y ? ' <span class="dim small">' + esc(i.y) + '</span>' : '') + '<div>' + esc(i.t) + '</div>' + src + '</div>';
  }

  /* ---------- เช็กส่วนผสม ---------- */
  var PLANT = ['นมถั่วเหลือง','นมอัลมอนด์','นมโอ๊ต','นมข้าว','นมมะพร้าว','นมพืช','น้ำนมข้าว','นมถั่ว','soy milk','soymilk','oat milk','almond milk','rice milk','coconut milk','plant milk','coconut cream','ครีมมะพร้าว','กะทิ',
    'peanut butter','cocoa butter','shea butter','nut butter','เนยถั่ว','เนยโกโก้','โกโก้บัตเตอร์','cream of tartar','chickpea','ถั่วลูกไก่','ไข่ไก่','ไข่เป็ด','น้ำมันหอยเจ','ซอสหอยเจ','vegetarian oyster','vegan','ไม่มีนม','dairy free','dairy-free'];
  function scanIng(text) {
    var t = ' ' + String(text || '').toLowerCase() + ' ';
    PLANT.forEach(function (p) {
      var rep = /ไข่ไก่|ไข่เป็ด/.test(p) ? ' ไข่ ' : ' ';
      t = t.split(p).join(rep);
    });
    var hits = [];
    INGR.forEach(function (g) {
      var w = null;
      g.w.forEach(function (x) { if (!w && t.indexOf(x.toLowerCase()) >= 0) w = x; });
      if (w) hits.push({ g: g, w: w });
    });
    return hits;
  }
  function renderIng() {
    var m = $('#main'); m.className = 'split';
    m.innerHTML =
      '<section class="left">' +
        '<p class="dim small">พิมพ์หรือวางส่วนผสมจากฉลาก ไทยหรืออังกฤษ หรือเลข E ก็ได้</p>' +
        '<textarea id="ing" class="ingbox" placeholder="เช่น น้ำตาล นมผง เวย์ E471 กลิ่นธรรมชาติ"></textarea>' +
        '<div class="btns"><button id="clr" class="ghost">ล้าง</button></div>' +
        '<div id="res"></div>' +
      '</section>' +
      '<section class="right"><h3>รายการที่แอปรู้จัก</h3>' + ingTable() + '</section>';
    var box = $('#ing');
    box.value = window.__lastIng || '';
    box.oninput = function () { window.__lastIng = box.value; drawIng(); };
    $('#clr').onclick = function () { box.value = ''; window.__lastIng = ''; drawIng(); box.focus(); };
    drawIng();
  }
  function drawIng() {
    var v = $('#ing').value, el = $('#res');
    if (!v.trim()) { el.innerHTML = ''; return; }
    var h = scanIng(v);
    var no = h.filter(function (x) { return x.g.k === 'no'; }), egg = h.filter(function (x) { return x.g.k === 'egg'; }), mb = h.filter(function (x) { return x.g.k === 'maybe'; });
    var head = no.length ? '<div class="badge v-fail">✖ ไม่วีแกน</div>' :
               egg.length ? '<div class="badge v-egg">● มีไข่</div>' :
               mb.length ? '<div class="badge v-warn">! อาจมาจากสัตว์</div>' :
               '<div class="badge v-pass">✓ ไม่เจอส่วนผสมจากสัตว์ที่แอปรู้จัก</div>';
    function list(arr, cls) {
      return arr.map(function (x) { return '<div class="iss"><span class="' + cls + '">' + esc(x.g.n) + '</span> <span class="dim small">เจอคำว่า "' + esc(x.w) + '"</span><div>' + esc(x.g.t) + '</div></div>'; }).join('');
    }
    el.innerHTML = head + list(no, 'v-fail') + list(egg, 'v-egg') + list(mb, 'v-warn') +
      '<p class="dim small">แอปหาจากคำบนฉลาก ถ้าฉลากเขียนไม่ครบหรือมีแค่ "อาจมีส่วนผสมของนม" ก็ยังต้องดูเองอีกที</p>';
  }
  function ingTable() {
    var lab = { no: ['v-fail', 'จากสัตว์'], egg: ['v-egg', 'ไข่'], maybe: ['v-warn', 'อาจจากสัตว์'] };
    return INGR.map(function (g) {
      return '<div class="iss"><span class="' + lab[g.k][0] + '">' + lab[g.k][1] + '</span> <b>' + esc(g.n) + '</b><div class="dim small">' + esc(g.t) + '</div></div>';
    }).join('');
  }

  /* ---------- เพิ่มแบรนด์เอง ---------- */
  function renderAdd(opt) {
    var m = $('#main'); m.className = 'single';
    var b = EDIT ? byId(EDIT) : null;
    var nm = b ? b.name : (opt && opt.name) || '';
    function crit(c) {
      var i = b ? (b.issues || []).filter(function (x) { return x.c === c.c; })[0] : null;
      var lv = i ? i.lv : 'none';
      return '<div class="crit"><div class="ch"><span>' + c.ic + ' ' + c.n + '</span>' +
        '<select data-c="' + c.c + '" class="lv">' +
          opt2('none', 'ไม่พบ', lv) + opt2('warn', 'ระวัง', lv) + opt2('fail', 'ไม่ผ่าน', lv) +
        '</select></div>' +
        '<input data-c="' + c.c + '" class="why" placeholder="เหตุผล" value="' + esc(i ? i.t : '') + '">' +
        '<input data-c="' + c.c + '" class="srcin" placeholder="ที่มา เช่น ชื่อสำนักข่าวกับปี" value="' + esc(i ? (i.src || '') : '') + '"></div>';
    }
    function opt2(v, n, cur) { return '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + n + '</option>'; }
    var vl = b && b.veg ? b.veg.lv : 'unk';
    m.innerHTML = '<div class="card form">' +
      '<h3>' + (b ? 'แก้ ' + esc(b.name) : 'เพิ่มแบรนด์เอง') + '</h3>' +
      '<label>ชื่อแบรนด์<input id="f-name" value="' + esc(nm) + '"></label>' +
      '<label>ชื่ออื่นที่จะพิมพ์ค้น (คั่นด้วยจุลภาค เช่น ชื่อไทย ชื่อสินค้า)<input id="f-al" value="' + esc(b ? (b.aliases || []).join(', ') : '') + '"></label>' +
      '<label>บริษัทแม่<input id="f-par" value="' + esc(b ? b.parent || '' : '') + '"></label>' +
      CRIT.map(crit).join('') +
      '<label>วีแกนไหม<select id="f-veg">' +
        ['yes', 'mostly', 'mixed', 'no', 'unk'].map(function (k) { return opt2(k, VEG[k].n, vl); }).join('') +
      '</select></label>' +
      '<label>โน้ตเรื่องวีแกน<input id="f-vt" value="' + esc(b && b.veg ? b.veg.t : '') + '"></label>' +
      '<p id="f-err" class="v-fail small"></p>' +
      '<button id="f-save" class="primary">' + (b ? 'บันทึก' : 'เพิ่ม') + '</button>' +
      '<p class="dim small">เก็บไว้ในเครื่องนี้เท่านั้น ถ้าอยากให้แบรนด์นี้เข้าชุดข้อมูลหลักพร้อมแหล่งอ้างอิง บอกพี่ได้</p>' +
      '</div>';
    $('#f-save').onclick = function () {
      var name = $('#f-name').value.trim();
      if (!name) { $('#f-err').textContent = 'ใส่ชื่อแบรนด์ก่อนนะ'; return; }
      var issues = [];
      CRIT.forEach(function (c) {
        var lv = $('select.lv[data-c="' + c.c + '"]').value;
        var t = $('input.why[data-c="' + c.c + '"]').value.trim();
        var s = $('input.srcin[data-c="' + c.c + '"]').value.trim();
        if (lv !== 'none') issues.push({ c: c.c, lv: lv, t: t || 'ยังไม่ได้ใส่เหตุผล', src: s });
      });
      var nb = {
        id: b ? b.id : 'u' + Date.now(), mine: true, name: name, th: '',
        aliases: $('#f-al').value.split(/[,،、]/).map(function (s) { return s.trim(); }).filter(Boolean),
        parent: $('#f-par').value.trim(), products: '', issues: issues,
        veg: { lv: $('#f-veg').value, t: $('#f-vt').value.trim() }, alt: ''
      };
      if (b) ST.mine = ST.mine.map(function (x) { return x.id === b.id ? nb : x; }); else ST.mine.push(nb);
      save(); EDIT = null; SEL = nb.id; window.__lastQ = '';
      go('find', { id: nb.id });
    };
  }

  /* ---------- เกณฑ์และที่มา ---------- */
  function renderInfo() {
    var m = $('#main'); m.className = 'single';
    var keys = Object.keys(SRC);
    m.innerHTML = '<div class="card">' +
      '<h3>เกณฑ์ของเอส</h3>' +
      CRIT.map(function (c) { return '<p>' + c.ic + ' ' + c.n + '</p>'; }).join('') +
      '<h3>แอปตัดสินยังไง</h3>' +
      '<p><span class="v-fail">✖ ไม่ผ่าน</span> มีอย่างน้อย 1 เรื่องที่ไม่ผ่าน เช่น อยู่ในรายชื่อบอยคอตของ BDS หรือมีหลักฐานจากรายงานหรือคำตัดสินที่ชัด</p>' +
      '<p><span class="v-warn">! ระวัง</span> มีเรื่องที่ควรรู้ เช่น เป็นข้อกล่าวหาในคดีที่ยังไม่ตัดสิน เรื่องเก่าที่บริษัทประกาศแก้แล้ว หรือบริษัทแม่เป็นเจ้าของแบรนด์ที่ถูกบอยคอต</p>' +
      '<p><span class="v-pass">✓ ไม่พบประเด็น</span> ไม่เจอจากแหล่งที่พี่เช็ก ไม่ได้แปลว่าการันตีว่าดี</p>' +
      '<p class="dim">แอปโชว์เหตุผลทุกข้อเสมอ เอสตัดสินเองได้ว่าจะซื้อหรือไม่ซื้อ</p>' +
      '<h3>ข้อมูลชุดนี้</h3>' +
      '<p>' + BRANDS.length + ' แบรนด์ เน้นของกินของดื่มที่หาได้ในไทย เช็กล่าสุด ' + DATA_DATE + '</p>' +
      '<p class="dim">ใช้ได้แบบไม่ต่อเน็ตหลังเปิดครั้งแรกตอนมีเน็ต ถ้าอยากเพิ่มแบรนด์หรืออัปเดตข้อมูล บอกพี่ได้</p>' +
      '<h3>แหล่งอ้างอิงทั้งหมด</h3>' +
      keys.map(function (k) { var s = SRC[k]; return '<a class="src" href="' + esc(s.u) + '" target="_blank" rel="noopener">↗ ' + esc(s.n) + (s.d ? ' · ' + esc(s.d) : '') + '</a>'; }).join('') +
      '</div>';
  }

  /* ---------- คีย์บอร์ด ---------- */
  document.addEventListener('keydown', function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === '/' ) { e.preventDefault(); if (TAB !== 'find') go('find'); var q = $('#q'); if (q) q.focus(); }
    else if (e.key === '1') go('find'); else if (e.key === '2') go('ing'); else if (e.key === '3') go('add'); else if (e.key === '4') go('info');
    else if (TAB === 'find' && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); }
  });

  shell(); go('find');
  if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(function () {}); }
  window.VEA = { search: search, verdict: verdict, scanIng: scanIng, norm: norm };
})();
