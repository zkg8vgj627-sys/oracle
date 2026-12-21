/* NITI//LAW · law review for Sam (iOS 12 safe: ES2017, no optional chaining) */
(function () {
  'use strict';
  var KEY = 'niti-v1';
  var DAY = 86400000;
  var BOX_DAYS = [0, 1, 2, 4, 8, 16, 30];
  var MASTER_BOX = 4;

  /* ---------- parse cards ---------- */
  function hash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; } return (h >>> 0).toString(36); }
  var CARDS = [], BY_ID = {}, SUBJ = {};
  SUBJECTS.forEach(function (s) { s.examTs = s.exam ? Date.parse(s.exam) : 0; SUBJ[s.id] = s; });
  (function parse() {
    var subj = null, sec = '', cur = null, order = 0;
    NOTES.split('\n').forEach(function (raw) {
      var line = raw.replace(/\s+$/, '');
      if (!line) return;
      if (line.charAt(0) === '@') { subj = line.slice(1).trim(); sec = ''; return; }
      if (line.indexOf('## ') === 0) { sec = line.slice(3).trim(); return; }
      if (line.indexOf('# ') === 0) {
        var bar = line.indexOf('|');
        var head = line.slice(2, bar).trim().split(/\s+/);
        var q = line.slice(bar + 1).trim();
        cur = { s: subj, sec: sec, t: head[0], st: 0, w: false, q: q, e: [], a: '', notes: [], hint: '', o: order++ };
        head.slice(1).forEach(function (tok) { if (tok.charAt(0) === '*') cur.st = tok.length; if (tok === '!') cur.w = true; });
        cur.id = subj + '-' + hash(cur.t + '|' + q);
        CARDS.push(cur); BY_ID[cur.id] = cur; return;
      }
      if (!cur) return;
      var c = line.charAt(0), rest = line.slice(2).trim();
      if (c === '-') {
        var tilde = rest.lastIndexOf('~'), text = rest, kws = null;
        if (tilde > -1) { text = rest.slice(0, tilde).trim(); kws = rest.slice(tilde + 1).split('|').map(function (k) { return k.trim(); }).filter(Boolean); }
        cur.e.push({ text: text, kws: kws });
      } else if (c === '=') cur.a = rest;
      else if (c === '>') cur.notes.push(rest);
      else if (c === '?') cur.hint = rest;
    });
  })();

  /* ---------- fuzzy matching ---------- */
  var THAI_DIGITS = '๐๑๒๓๔๕๖๗๘๙';
  function norm(s) {
    s = String(s || '').toLowerCase();
    s = s.replace(/[๐-๙]/g, function (d) { return String(THAI_DIGITS.indexOf(d)); });
    s = s.replace(/[\u0E47-\u0E4C]/g, '');        // tone marks, mai taikhu, thanthakhat
    s = s.replace(/,(?=\d{3})/g, '');             // 30,000 -> 30000
    s = s.replace(/[\s.,;:!?"'()\[\]{}“”‘’\-–—·…]/g, '');
    return s;
  }
  function grams(s) { var g = {}, i; for (i = 0; i + 3 <= s.length; i++) g[s.substr(i, 3)] = 1; return g; }
  function numbersIn(raw) { return (String(raw).replace(/[๐-๙]/g, function (d) { return String(THAI_DIGITS.indexOf(d)); }).replace(/,(?=\d{3})/g, '').match(/\d+(?:\/\d+)?/g) || []); }
  function kwHit(ansN, ansG, ansNums, kw, loose) {
    var k = norm(kw);
    if (!k) return false;
    if (/^\d+(\/\d+)?$/.test(k)) return ansNums.indexOf(k) > -1;
    if (/^\d|\d$/.test(k)) {
      var at = ansN.indexOf(k);
      while (at > -1) {
        var pre = at > 0 ? ansN.charAt(at - 1) : '', post = ansN.charAt(at + k.length);
        if (!(/\d/.test(k.charAt(0)) && /\d/.test(pre)) && !(/\d/.test(k.charAt(k.length - 1)) && /\d/.test(post))) return true;
        at = ansN.indexOf(k, at + 1);
      }
      return false;
    }
    if (ansN.indexOf(k) > -1) return true;
    if (k.length < 5) return false;
    var g = grams(k), tot = 0, hit = 0, x;
    for (x in g) { tot++; if (ansG[x]) hit++; }
    return tot > 0 && hit / tot >= (loose ? 0.55 : 0.7);
  }
  function gradeElements(card, answer) {
    var n = norm(answer), g = grams(n), nums = numbersIn(answer);
    return card.e.map(function (el) {
      var list = el.kws || [el.text];
      return list.some(function (k) { return kwHit(n, g, nums, k, !el.kws); });
    });
  }
  function lcs(a, b) {
    if (!a.length || !b.length) return 0;
    var prev = new Array(b.length + 1).fill(0), cur, i, j;
    for (i = 1; i <= a.length; i++) {
      cur = [0];
      for (j = 1; j <= b.length; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
      prev = cur;
    }
    return prev[b.length];
  }
  function similarity(a, b) { a = norm(a); b = norm(b); if (!b.length) return 0; return lcs(a, b) / Math.max(a.length, b.length); }

  /* ---------- state ---------- */
  var S;
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
    if (!S || typeof S !== 'object') S = {};
    if (!S.c) S.c = {};
    if (!S.set) S.set = { think: false, perDay: 10, warn: true };
    if (!S.day) S.day = { d: '', fresh: 0, done: 0 };
    if (!S.streak) S.streak = { last: '', n: 0, best: 0 };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function rollDay() { var t = today(); if (S.day.d !== t) { S.day = { d: t, fresh: 0, done: 0 }; save(); } }
  function bumpStreak() {
    var t = today(); if (S.streak.last === t) return;
    var y = new Date(Date.now() - DAY); var ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    S.streak.n = S.streak.last === ys ? S.streak.n + 1 : 1; S.streak.last = t;
    if (S.streak.n > S.streak.best) S.streak.best = S.streak.n;
  }
  function st(id) { return S.c[id]; }
  function daysLeft(s) { if (!s.examTs) return null; return Math.ceil((s.examTs - Date.now()) / DAY); }
  function active(s) { var d = daysLeft(s); return d === null || d >= 0; }
  function capDays(card, days) {
    var dl = daysLeft(SUBJ[card.s]);
    if (dl !== null && dl > 0) days = Math.min(days, Math.max(1, Math.floor(dl / 2)));
    return days;
  }
  function counted(c) { return !c.w; }

  function schedule(card, result, hintLevel) {
    var x = st(card.id) || { b: 0, n: 0, r: 0, l: 0 };
    x.r++; x.seen = Date.now();
    if (result === 'good') { x.b = hintLevel >= 2 ? Math.max(1, x.b) : Math.min(BOX_DAYS.length - 1, x.b + 1); x.n = Date.now() + capDays(card, BOX_DAYS[x.b]) * DAY - 3600000; }
    else if (result === 'ok') { x.b = Math.max(1, x.b); x.n = Date.now() + DAY - 3600000; }
    else { if (x.b > 1) x.l++; x.b = 1; x.n = Date.now() + 10 * 60000; }
    S.c[card.id] = x; S.day.done++; bumpStreak(); save();
  }

  function subjCards(id) { return CARDS.filter(function (c) { return c.s === id; }); }
  function stats(id) {
    var cs = subjCards(id), now = Date.now(), o = { total: 0, mastered: 0, seen: 0, due: 0, fresh: 0 };
    cs.forEach(function (c) {
      var x = st(c.id);
      if (counted(c)) { o.total++; if (x && x.b >= MASTER_BOX) o.mastered++; }
      if (x) { o.seen++; if (x.n <= now) o.due++; } else o.fresh++;
    });
    return o;
  }
  function examOrder(a, b) {
    var ea = SUBJ[a.s].examTs || 9e15, eb = SUBJ[b.s].examTs || 9e15;
    if (ea !== eb) return ea - eb;
    if (a.st !== b.st) return b.st - a.st;
    return a.o - b.o;
  }
  function buildQueue(onlySubj, cram) {
    var now = Date.now();
    var pool = CARDS.filter(function (c) { return active(SUBJ[c.s]) && (!onlySubj || c.s === onlySubj) && (S.set.warn || !c.w); });
    if (cram) return shuffleByStars(pool.slice());
    var due = pool.filter(function (c) { var x = st(c.id); return x && x.n <= now; }).sort(examOrder);
    var left = Math.max(0, S.set.perDay - S.day.fresh);
    var fresh = pool.filter(function (c) { return !st(c.id); });
    fresh.sort(function (a, b) {
      if (a.st !== b.st) return b.st - a.st;
      return examOrder(a, b);
    });
    // keep each subject's notes order inside equal stars, nearest exam first
    fresh = fresh.slice(0, left);
    var q = [], i = 0, j = 0;
    while (i < due.length || j < fresh.length) {
      if (i < due.length) q.push(due[i++]);
      if (i < due.length) q.push(due[i++]);
      if (j < fresh.length) q.push(fresh[j++]);
    }
    return q;
  }
  function shuffleByStars(a) {
    var i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a.sort(function (x, y) { return y.st - x.st; });
  }

  /* ---------- UI helpers ---------- */
  var V = document.getElementById('view');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function stars(n) { return n ? '<span class="stars">' + new Array(n + 1).join('★') + '</span>' : ''; }
  function warnTag(c) { return c.w ? '<span class="warn">⚠️ ยังไม่ชัวร์ เช็กประมวล</span>' : ''; }
  function boxDots(c) {
    var x = st(c.id), b = x ? x.b : 0, s = '', i;
    for (i = 1; i <= 6; i++) s += '<i class="' + (i <= b ? 'on' : '') + (i === MASTER_BOX ? ' m' : '') + '"></i>';
    return '<span class="dots">' + s + '</span>';
  }
  function typeLabel(t) { return { el: 'องค์ประกอบ', 'case': 'ตุ๊กตา', num: 'ตัวเลข', word: 'คำเป๊ะ' }[t] || t; }
  function notesHtml(c) {
    var h = '';
    if (c.hint) h += '<div class="trick">💡 ' + esc(c.hint) + '</div>';
    c.notes.forEach(function (n) { h += '<div class="note">' + esc(n) + '</div>'; });
    return h;
  }
  function head(title, back) {
    return '<div class="top">' + (back ? '<button class="ghost" data-go="' + back + '">‹ กลับ</button>' : '<span></span>') +
      '<span class="brand">' + title + '</span><span class="clock">' + clockStr() + '</span></div>';
  }
  function clockStr() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  var onKey = null;

  /* ---------- HOME ---------- */
  function home() {
    rollDay(); onKey = null;
    var q = buildQueue(null, false), dueN = 0, freshN = 0, now = Date.now();
    q.forEach(function (c) { if (st(c.id)) dueN++; else freshN++; });
    var h = head('NITI//LAW', null);
    h += '<div class="hero"><div class="big">' + q.length + '</div><div>ใบที่ต้องทวนวันนี้<br><small>ทวนซ้ำ ' + dueN + ' · ใหม่ ' + freshN + ' · ทำไปแล้ว ' + S.day.done + '</small></div></div>';
    h += '<button class="primary" id="go"' + (q.length ? '' : ' disabled') + '>' + (q.length ? '▶ ทวนเลย' : '✓ วันนี้ครบแล้ว') + '</button>';
    h += '<div class="streak">🔥 ' + S.streak.n + ' วันติด · best ' + S.streak.best + '</div>';
    h += '<h3>วิชา · เรียงตามวันสอบ</h3>';
    SUBJECTS.slice().sort(function (a, b) { return (a.examTs || 9e15) - (b.examTs || 9e15); }).forEach(function (s) {
      var o = stats(s.id), d = daysLeft(s), pct = o.total ? Math.round(o.mastered / o.total * 100) : 0;
      var dl = d === null ? '<span class="dim">ยังไม่มีวันสอบ</span>' : d < 0 ? '<span class="dim">สอบแล้ว</span>' : d === 0 ? '<b class="hot">สอบวันนี้!</b>' : (d <= 14 ? '<b class="hot">อีก ' + d + ' วัน</b>' : 'อีก ' + d + ' วัน');
      h += '<div class="subj" data-subj="' + s.id + '"><div class="row"><b>' + s.code + '</b><span>' + dl + '</span></div>' +
        '<div class="sname">' + esc(s.name) + '</div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="row small"><span>จำแม่น ' + o.mastered + '/' + o.total + ' (' + pct + '%)</span><span>' + (o.due ? 'ถึงรอบ ' + o.due : '') + (o.fresh ? ' · ใหม่ ' + o.fresh : '') + '</span></div></div>';
    });
    h += '<div class="settings">' +
      '<label class="tog"><input type="checkbox" id="think"' + (S.set.think ? ' checked' : '') + '> 🧠 โหมดคิดในหัว (ไม่ต้องพิมพ์)</label>' +
      '<label class="tog"><input type="checkbox" id="warn"' + (S.set.warn ? ' checked' : '') + '> ⚠️ รวมใบที่ยังไม่ชัวร์</label>' +
      '<div class="row">ใบใหม่ต่อวัน <span>' + [5, 10, 15, 20, 30].map(function (n) { return '<button class="chip' + (S.set.perDay === n ? ' on' : '') + '" data-per="' + n + '">' + n + '</button>'; }).join('') + '</span></div>' +
      '<div class="row"><button class="ghost" id="bk">💾 สำรองความจำ</button><button class="ghost" id="rs">♻️ กู้คืน</button></div>' +
      '<div class="dim small">' + CARDS.length + ' ใบ · ข้อมูลอยู่ในเครื่องนี้เท่านั้น ใช้ได้ไม่ต้องมีเน็ต</div></div>';
    V.innerHTML = h;
    bind('#go', function () { startSession(buildQueue(null, false), 'ทวนวันนี้'); });
    each('[data-subj]', function (el) { el.onclick = function () { subject(el.getAttribute('data-subj')); }; });
    bind('#think', function (e) { S.set.think = e.target.checked; save(); }, 'onchange');
    bind('#warn', function (e) { S.set.warn = e.target.checked; save(); home(); }, 'onchange');
    each('[data-per]', function (el) { el.onclick = function () { S.set.perDay = +el.getAttribute('data-per'); save(); home(); }; });
    bind('#bk', backup); bind('#rs', restore);
    onKey = function (e) { if (e.key === 'Enter' && q.length) startSession(buildQueue(null, false), 'ทวนวันนี้'); };
  }
  function bind(sel, fn, ev) { var el = V.querySelector(sel); if (el) el[ev || 'onclick'] = fn; }
  function each(sel, fn) { Array.prototype.forEach.call(V.querySelectorAll(sel), fn); }

  /* ---------- SUBJECT ---------- */
  function subject(id) {
    onKey = null;
    var s = SUBJ[id], o = stats(id), d = daysLeft(s);
    var h = head(s.code, 'home');
    h += '<div class="sname big2">' + esc(s.name) + '</div>';
    h += '<div class="dim">' + (d === null ? 'ยังไม่มีวันสอบ' : d < 0 ? 'สอบแล้ว' : 'สอบอีก ' + d + ' วัน · ' + new Date(s.examTs).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })) + '</div>';
    h += '<div class="row btns"><button class="primary" id="due">▶ ทวนวิชานี้ (' + buildQueue(id, false).length + ')</button></div>';
    h += '<div class="row btns"><button class="ghost" id="cram">🔁 ไล่ทั้งวิชา</button><button class="ghost" id="cram3">★ เฉพาะดาว</button></div>';
    var lastSec = null;
    subjCards(id).forEach(function (c) {
      if (c.sec !== lastSec) { h += '<h3>' + esc(c.sec || 'ทั่วไป') + '</h3>'; lastSec = c.sec; }
      h += '<div class="clist" data-card="' + c.id + '"><div class="row"><span class="tag">' + typeLabel(c.t) + '</span>' + stars(c.st) + boxDots(c) + '</div><div>' + esc(c.q) + '</div>' + (c.w ? '<div class="warn">⚠️ ยังไม่ชัวร์</div>' : '') + '</div>';
    });
    if (!o.total) h += '<div class="dim">ยังไม่มีการ์ด</div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', home);
    bind('#due', function () { startSession(buildQueue(id, false), s.code); });
    bind('#cram', function () { startSession(buildQueue(id, true), s.code + ' · ไล่ทั้งวิชา'); });
    bind('#cram3', function () { startSession(buildQueue(id, true).filter(function (c) { return c.st > 0; }), s.code + ' · ดาว'); });
    each('[data-card]', function (el) { el.onclick = function () { readCard(BY_ID[el.getAttribute('data-card')], id); }; });
  }
  function readCard(c, back) {
    onKey = null;
    var h = head(SUBJ[c.s].code, 'subj');
    h += cardTop(c) + '<div class="q">' + esc(c.q) + '</div>' + answerList(c) + notesHtml(c);
    h += '<button class="primary" id="try">✍️ ลองตอบใบนี้</button>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', function () { subject(back); });
    bind('#try', function () { startSession([c], 'ใบเดียว', function () { subject(back); }); });
  }
  function cardTop(c) { return '<div class="row"><span class="tag">' + SUBJ[c.s].code + ' · ' + typeLabel(c.t) + '</span>' + stars(c.st) + '</div><div class="sec">' + esc(c.sec) + '</div>' + warnTag(c); }
  function answerList(c) {
    if (c.t === 'num' || c.t === 'word') return '<div class="ans">' + esc(c.a) + '</div>';
    return '<ol class="els">' + c.e.map(function (e) { return '<li>' + esc(e.text) + '</li>'; }).join('') + '</ol>';
  }

  /* ---------- SESSION ---------- */
  var Q, qi, label, done, after, redo;
  function startSession(queue, lbl, afterFn) {
    Q = queue.slice(); qi = 0; label = lbl; after = afterFn || home; redo = {}; done = { good: 0, ok: 0, again: 0 };
    if (!Q.length) { home(); return; }
    next();
  }
  function next() {
    if (qi >= Q.length) { finish(); return; }
    var c = Q[qi];
    if (!st(c.id) && !c._learned) learn(c); else ask(c);
  }
  function progress() { return '<div class="prog"><i style="width:' + Math.round(qi / Q.length * 100) + '%"></i></div><div class="dim small">' + esc(label) + ' · ' + (qi + 1) + '/' + Q.length + '</div>'; }

  function learn(c) {
    var h = head('ใบใหม่ 🌱', 'quit') + progress() + cardTop(c) + '<div class="q">' + esc(c.q) + '</div>';
    h += '<div class="dim small">อ่านให้เข้าใจก่อน แล้วค่อยปิดตอบ</div>' + answerList(c) + notesHtml(c);
    h += '<button class="primary" id="ok">เข้าใจแล้ว ลองตอบ ↵</button>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', quit);
    var go = function () { c._learned = true; S.day.fresh++; save(); ask(c); };
    bind('#ok', go);
    onKey = function (e) { if (e.key === 'Enter') go(); };
  }

  function ask(c) {
    var think = S.set.think, hint = 0;
    var h = head(SUBJ[c.s].code, 'quit') + progress() + cardTop(c) + '<div class="q">' + esc(c.q) + '</div>';
    if (c.t === 'el' || c.t === 'case') h += '<div class="dim small">' + (c.t === 'case' ? 'ตอบผล + เหตุผล + มาตรา · ' : '') + 'มี ' + c.e.length + ' จุดที่ต้องโดน · พิมพ์สั้น ๆ ด้วยคำตัวเองได้</div>';
    h += '<div id="hintbox"></div>';
    if (think) h += '<div class="thinkbox">🧠 คิดคำตอบในหัวให้ครบ แล้วกดเฉลย</div>';
    else if (c.t === 'num') h += '<input id="in" type="text" inputmode="numeric" autocomplete="off" autocorrect="off" placeholder="ตัวเลข">';
    else h += '<textarea id="in" rows="' + (c.t === 'word' ? 3 : 6) + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="' + (c.t === 'word' ? 'เขียนตัวบทคำต่อคำ' : 'พิมพ์สิ่งที่จำได้ ทีละบรรทัดก็ได้') + '"></textarea>';
    h += '<div class="row btns"><button class="ghost" id="hint">💡 ใบ้</button><button class="primary" id="check">' + (think ? 'เฉลย' : 'ตรวจ') + ' ⌘↵</button></div>';
    h += '<div class="row btns"><button class="ghost small" id="skip">ข้ามไปก่อน</button></div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', quit);
    var inp = V.querySelector('#in');
    if (inp) { try { inp.focus(); } catch (e) {} }
    bind('#hint', function () {
      hint++;
      var hb = V.querySelector('#hintbox'), s = '';
      if (c.t === 'num') s = hint === 1 ? 'มี ' + c.a.length + ' หลัก' : 'ขึ้นต้นด้วย ' + esc(c.a.charAt(0));
      else if (c.t === 'word') s = hint === 1 ? esc(c.a.split(' ').map(function (w) { return w.slice(0, 2) + '…'; }).join(' ')) : esc(c.a.slice(0, Math.ceil(c.a.length / 2))) + '…';
      else if (hint === 1) s = (c.hint ? '💡 ' + esc(c.hint) + '<br>' : '') + c.e.map(function (e, i) { return (i + 1) + '. ' + esc(e.text.slice(0, 3)) + '…'; }).join('<br>');
      else s = c.e.map(function (e, i) { var w = e.text.split(' '); return (i + 1) + '. ' + esc(w.slice(0, Math.max(1, Math.ceil(w.length / 3))).join(' ')) + ' …'; }).join('<br>');
      hb.innerHTML = '<div class="hint">' + s + '</div>';
      if (hint >= 2) V.querySelector('#hint').disabled = true;
    });
    var check = function () { reveal(c, inp ? inp.value : '', think, hint); };
    bind('#check', check);
    bind('#skip', function () { Q.push(c); qi++; next(); });
    onKey = function (e) {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || !inp || inp.tagName === 'INPUT')) { e.preventDefault(); check(); }
    };
  }

  function reveal(c, answer, think, hint) {
    var h = head(SUBJ[c.s].code, 'quit') + progress() + cardTop(c) + '<div class="q">' + esc(c.q) + '</div>';
    var suggest, marks = null, sim = 0;
    if (c.t === 'num') {
      var ok = numbersIn(answer).indexOf(norm(c.a)) > -1 || norm(answer) === norm(c.a);
      if (!think) h += '<div class="you ' + (ok ? 'good' : 'bad') + '">คุณตอบ: ' + esc(answer || '—') + (ok ? ' ✓' : ' ✗') + '</div>';
      h += '<div class="ans">' + esc(c.a) + '</div>';
      suggest = think ? 'ok' : ok ? 'good' : 'again';
    } else if (c.t === 'word') {
      sim = think ? 0 : similarity(answer, c.a);
      if (!think) h += '<div class="you">คุณเขียน: ' + esc(answer || '—') + '<br><b>ตรง ' + Math.round(sim * 100) + '%</b></div>';
      h += '<div class="ans">' + esc(c.a) + '</div>';
      suggest = think ? 'ok' : sim >= 0.9 ? 'good' : sim >= 0.6 ? 'ok' : 'again';
    } else {
      marks = think ? c.e.map(function () { return false; }) : gradeElements(c, answer);
      if (!think && answer) h += '<div class="you">คุณตอบ:<br>' + esc(answer).replace(/\n/g, '<br>') + '</div>';
      h += '<div class="dim small">' + (think ? 'แตะข้อที่นึกออก' : 'แตะเพื่อแก้ ถ้าเครื่องตรวจพลาด (เขียนแล้วแต่คนละคำ)') + '</div>';
      h += '<ul class="check">' + c.e.map(function (e, i) { return '<li data-i="' + i + '" class="' + (marks[i] ? 'hit' : 'miss') + '"><span class="mk">' + (marks[i] ? '✓' : '✗') + '</span>' + esc(e.text) + '</li>'; }).join('') + '</ul>';
      h += '<div id="score" class="score"></div>';
    }
    h += notesHtml(c);
    if (c.w) h += '<div class="warn">⚠️ ใบนี้ยังไม่ชัวร์ ไม่นับเข้าเปอร์เซ็นต์จำแม่น</div>';
    h += '<div class="rate"><button data-r="again" class="r again">1 · ยังไม่ได้</button><button data-r="ok" class="r ok">2 · บางส่วน</button><button data-r="good" class="r good">3 · ได้หมด</button></div>';
    if (hint >= 2) h += '<div class="dim small">ใช้ใบ้เต็มแล้ว "ได้หมด" จะไม่เลื่อนขั้น</div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', quit);
    function refresh() {
      if (!marks) { highlight(suggest); return; }
      var n = marks.filter(Boolean).length, tot = marks.length;
      suggest = n === tot ? 'good' : n * 2 >= tot ? 'ok' : 'again';
      var sc = V.querySelector('#score'); if (sc) sc.innerHTML = 'โดน ' + n + '/' + tot;
      highlight(suggest);
    }
    function highlight(r) { each('[data-r]', function (b) { b.className = 'r ' + b.getAttribute('data-r') + (b.getAttribute('data-r') === r ? ' sug' : ''); }); }
    each('[data-i]', function (li) {
      li.onclick = function () {
        var i = +li.getAttribute('data-i'); marks[i] = !marks[i];
        li.className = marks[i] ? 'hit' : 'miss'; li.querySelector('.mk').textContent = marks[i] ? '✓' : '✗';
        refresh();
      };
    });
    refresh();
    var rate = function (r) {
      schedule(c, r, hint); done[r]++;
      if (r === 'again' && !redo[c.id]) { redo[c.id] = 1; Q.push(c); }
      qi++; next();
    };
    each('[data-r]', function (b) { b.onclick = function () { rate(b.getAttribute('data-r')); }; });
    onKey = function (e) {
      if (e.key === '1') rate('again'); else if (e.key === '2') rate('ok'); else if (e.key === '3') rate('good');
      else if (e.key === 'Enter') rate(suggest);
    };
  }

  function finish() {
    var h = head('จบรอบ ✨', null);
    h += '<div class="hero"><div class="big">' + (done.good + done.ok + done.again) + '</div><div>ใบที่ทำรอบนี้<br><small>ได้หมด ' + done.good + ' · บางส่วน ' + done.ok + ' · ยังไม่ได้ ' + done.again + '</small></div></div>';
    h += '<div class="streak">🔥 ' + S.streak.n + ' วันติด</div>';
    h += '<button class="primary" id="back">กลับหน้าแรก ↵</button>';
    V.innerHTML = h;
    bind('#back', after);
    onKey = function (e) { if (e.key === 'Enter') after(); };
  }
  function quit() { after(); }

  /* ---------- backup ---------- */
  function backup() {
    var code = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    V.innerHTML = head('สำรอง', 'home') + '<div class="dim">ก๊อปโค้ดนี้ไปเก็บไว้ (โน้ต หรือส่งหาตัวเอง)</div><textarea id="code" rows="8" readonly>' + code + '</textarea><button class="primary" id="sel">เลือกทั้งหมด</button>';
    bind('[data-go]', home);
    bind('#sel', function () { var t = V.querySelector('#code'); t.focus(); t.setSelectionRange(0, t.value.length); });
  }
  function restore() {
    V.innerHTML = head('กู้คืน', 'home') + '<div class="dim">วางโค้ดสำรอง แล้วกดกู้คืน (ของเดิมในเครื่องจะถูกแทนที่)</div><textarea id="code" rows="8"></textarea><button class="primary" id="go">กู้คืน</button><div id="msg"></div>';
    bind('[data-go]', home);
    bind('#go', function () {
      try {
        var o = JSON.parse(decodeURIComponent(escape(atob(V.querySelector('#code').value.trim()))));
        if (!o || !o.c) throw new Error('bad');
        S = o; load2(); save(); home();
      } catch (e) { V.querySelector('#msg').innerHTML = '<div class="warn">โค้ดไม่ถูกต้อง</div>'; }
    });
  }
  function load2() { var raw = S; localStorage.setItem(KEY, JSON.stringify(raw)); load(); }

  /* ---------- keys / boot ---------- */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if ((tag === 'TEXTAREA' || tag === 'INPUT') && !(e.key === 'Enter' && (e.metaKey || e.ctrlKey || tag === 'INPUT'))) return;
    if (onKey) onKey(e);
  });
  load(); rollDay(); home();
  window.NITI = { CARDS: CARDS, gradeElements: gradeElements, similarity: similarity, S: function () { return S; } };

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {}); });
  }
})();
