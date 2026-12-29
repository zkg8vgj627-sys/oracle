/* QUIZ//ALL · ทวนความรู้ของเอส ชุดละ 20 ข้อ
   สองหมวดแยกกันชัด: ความรู้ทั่วไป (ความรู้ที่ fix แล้ว จาก bank.js + ข้อ gk จาก NEWS//ROOM) กับ ความรู้ปัจจุบัน (ข้อจากข่าวใน NEWS//ROOM)
   หนึ่งเรื่อง (theme) = ความรู้หนึ่งเซ็ต ชุดหนึ่งหยิบแค่ข้อเดียวต่อเรื่อง ข้อของสมาชิกตัวอื่นไปอยู่ชุดถัดไปจนครบ
   หลังเฉลยอธิบายทั้งเรื่อง · ตอบผิดวนกลับมาจนถูก · ข้อที่ทำแล้วนัดทวนอีกตามรอบ 1 3 7 14 30 60 วัน
   เหรียญเข้ากระเป๋ากลางของอาเธอร์ครั้งเดียวต่อชุดที่จบ (OW.earn('quiz', ...))
   อ่านคลัง quizall-bank-v1 ของ NEWS//ROOM อย่างเดียว ไม่เขียนทับ · ความคืบหน้าเก็บที่ quizall-v1
   iOS 12 safe: ES5 only */
(function () {
  'use strict';
  var KEY = 'quizall-v1', BANK = 'quizall-bank-v1', NEWS = 'newsroom-v1', A = document.getElementById('app');
  var SET = 20, MIN_SET = 3, DAY = 86400000;
  var INT = [1, 1, 3, 7, 14, 30, 60];          /* วันจนถึงรอบทวนถัดไป ตามระดับ lv 0 ถึง 6 */
  var MASTER = 4;                               /* lv ตั้งแต่ 4 (รอบ 14 วันขึ้นไป) นับว่าจำได้แล้ว */
  var SEC = {
    general: { t: 'ความรู้ทั่วไป', en: 'GENERAL', d: 'ความรู้ที่ fix แล้ว วิทย์ ศิลปะ ประวัติศาสตร์ ภูมิศาสตร์ ปรัชญา กฎหมาย' },
    news: { t: 'ความรู้ปัจจุบัน', en: 'CURRENT', d: 'จากข่าวที่อ่านใน NEWS//ROOM เรื่องที่กำลังเกิดขึ้นตอนนี้' }
  };
  var TM = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var S, IX, view = { v: 'home', lib: 'general', theme: null }, toastT, armed = '';

  /* ---------- storage ---------- */
  function blank() { return { v: 1, p: {}, cur: null, sets: [], days: {}, sum: {} }; }
  function load() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object' || !s.p) s = blank();
    ['p', 'days', 'sum'].forEach(function (k) { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; });
    if (!s.sets || !s.sets.push) s.sets = [];
    return s;
  }
  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function save() {
    S.sum = { day: dk(Date.now()), sets: today().sets, due: { general: dueIds('general').length, news: dueIds('news').length } };
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
    catch (e) { toast('เครื่องเต็ม บันทึกไม่ได้'); return false; }
  }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad(n) { return ('0' + n).slice(-2); }
  function dk(t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function thDate(ymd) { var p = String(ymd || '').split('-'); return p.length === 3 ? (+p[2]) + ' ' + TM[(+p[1]) - 1] : ''; }
  function today() { var k = dk(Date.now()); if (!S.days[k]) S.days[k] = { sets: 0, coins: 0, ok: 0, bad: 0 }; return S.days[k]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function toast(t) {
    var el = document.querySelector('.toast'); if (el) el.parentNode.removeChild(el);
    el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el);
    clearTimeout(toastT); toastT = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2800);
  }
  function lines(x) {
    if (!x) return [];
    if (typeof x === 'string') return x.split(/\n+/).filter(function (l) { return l.trim(); });
    return x;
  }
  function okItem(q) { return q && q.q && q.c && q.c.length === 4 && q.a >= 0 && q.a <= 3; }

  /* ---------- the index: every item and theme, built-in first, then NEWS//ROOM's bank ---------- */
  function buildIndex() {
    var items = {}, themes = {}, order = [];
    function addTheme(id, o) { if (!themes[id]) { themes[id] = o; o.ids = []; order.push(id); } return themes[id]; }
    (window.QA_BANK || []).forEach(function (t) {
      var tid = 'general:' + t.id, th = addTheme(tid, { id: tid, sec: 'general', cat: t.cat, name: t.name, ex: t.ex, builtin: true });
      t.items.forEach(function (r) {
        var id = 'gk-' + t.id + '-' + r[0], q = { id: id, sec: 'general', theme: tid, q: r[1], c: r[2], a: r[3], why: r[4] };
        if (okItem(q) && !items[id]) { items[id] = q; th.ids.push(id); }
      });
    });
    var B = ls(BANK);
    if (B && B.items) {
      var bt = B.themes || {};
      var extra = Object.keys(B.items).map(function (k) { return B.items[k]; }).filter(function (q) { return q && q.id && !items[q.id] && (q.sec === 'news' || q.sec === 'general') && okItem(q); });
      extra.sort(function (x, y) { return (x.added || 0) - (y.added || 0) || (x.id < y.id ? -1 : 1); });
      extra.forEach(function (q) {
        var tid = q.theme && bt[q.theme] ? q.theme : (q.sec + ':solo-' + q.id), src = bt[q.theme] || {};
        var th = themes[tid] || addTheme(tid, { id: tid, sec: q.sec, cat: q.sec === 'news' ? 'news' : 'fromnews', name: src.name || q.q, ex: src.explain || q.why || '', date: src.date || '', story: src.story || '' });
        items[q.id] = { id: q.id, sec: q.sec, theme: tid, q: q.q, q_en: q.q_en || '', c: q.c, a: q.a, why: q.why || '', from: q.from || '' };
        th.ids.push(q.id);
      });
    }
    return { items: items, themes: themes, order: order };
  }
  /* NEWS//ROOM answers count as a first round: right there means a review a day later, wrong and not fixed means due now */
  function newsSeed(id) {
    var N = ls(NEWS); if (!N || !N.q || !N.q[id]) return null;
    var r = N.q[id];
    if (r.pend) return { lv: 0, due: 0, seen: r.last || 1, ok: 0, bad: r.bad || 1, seed: 1 };
    if (r.ok) return { lv: 1, due: (r.last || 0) + DAY, seen: r.last || 1, ok: r.ok, bad: r.bad || 0, seed: 1 };
    return null;
  }
  var seedCache = null;
  function P(id) {
    if (S.p[id]) return S.p[id];
    if (!seedCache) { seedCache = {}; }
    if (!(id in seedCache)) seedCache[id] = newsSeed(id);
    return seedCache[id];
  }
  function secThemes(sec) { return IX.order.filter(function (t) { return IX.themes[t].sec === sec && IX.themes[t].ids.length; }); }
  function secItems(sec) { var o = []; secThemes(sec).forEach(function (t) { o = o.concat(IX.themes[t].ids); }); return o; }
  function dueIds(sec) { var now = Date.now(); return secItems(sec).filter(function (id) { var p = P(id); return p && p.due <= now; }); }
  function themeStat(tid) {
    var th = IX.themes[tid], seen = 0, mast = 0;
    th.ids.forEach(function (id) { var p = P(id); if (p) { seen++; if (p.lv >= MASTER) mast++; } });
    return { n: th.ids.length, seen: seen, mast: mast };
  }
  function secStat(sec) {
    var ids = secItems(sec), seen = 0, mast = 0, now = Date.now(), due = 0;
    ids.forEach(function (id) { var p = P(id); if (p) { seen++; if (p.lv >= MASTER) mast++; if (p.due <= now) due++; } });
    return { themes: secThemes(sec).length, n: ids.length, seen: seen, fresh: ids.length - seen, mast: mast, due: due };
  }

  /* ---------- building a set: one question per theme ---------- */
  function buildSet(sec) {
    var now = Date.now(), used = {}, picks = [];
    function take(id) { picks.push(id); used[IX.items[id].theme] = 1; }
    var ths = secThemes(sec);
    /* 1. reviews that are due, most overdue first, at most 12 so new things still come in */
    var due = dueIds(sec).sort(function (a, b) { return P(a).due - P(b).due; });
    due.forEach(function (id) { if (picks.length < 12 && !used[IX.items[id].theme]) take(id); });
    /* 2. themes already started that still have members she hasn't seen: their next member comes now */
    var started = [], fresh = [];
    ths.forEach(function (t) {
      var th = IX.themes[t], unseen = th.ids.filter(function (id) { return !P(id); });
      if (!unseen.length) return;
      var last = 0; th.ids.forEach(function (id) { var p = P(id); if (p && p.seen > last) last = p.seen; });
      if (unseen.length < th.ids.length) started.push({ t: t, id: unseen[0], last: last }); else fresh.push({ t: t, id: unseen[0] });
    });
    started.sort(function (a, b) { return a.last - b.last; });
    var reserve = Math.min(4, fresh.length);
    started.forEach(function (x) { if (picks.length < SET - reserve && !used[x.t]) take(x.id); });
    /* 3. brand-new themes, mixed across categories (news: newest stories first) */
    if (sec === 'news') fresh.sort(function (a, b) { var x = IX.themes[a.t].date || '', y = IX.themes[b.t].date || ''; return x < y ? 1 : x > y ? -1 : 0; });
    else {
      var byCat = {}, cats = [];
      shuffle(fresh).forEach(function (x) { var c = IX.themes[x.t].cat; if (!byCat[c]) { byCat[c] = []; cats.push(c); } byCat[c].push(x); });
      fresh = []; var more = true;
      while (more) { more = false; cats.forEach(function (c) { if (byCat[c].length) { fresh.push(byCat[c].shift()); more = true; } }); }
    }
    fresh.forEach(function (x) { if (picks.length < SET && !used[x.t]) take(x.id); });
    started.forEach(function (x) { if (picks.length < SET && !used[x.t]) take(x.id); });
    due.forEach(function (id) { if (picks.length < SET && !used[IX.items[id].theme]) take(id); });
    /* 4. still short (small bank): early reviews of the shakiest items she has seen, still one per theme */
    if (picks.length < SET) {
      var seen = secItems(sec).filter(function (id) { return P(id) && picks.indexOf(id) < 0; });
      seen.sort(function (a, b) { return (P(a).lv - P(b).lv) || (P(a).due - P(b).due); });
      seen.forEach(function (id) { if (picks.length < SET && !used[IX.items[id].theme]) take(id); });
    }
    return shuffle(picks);
  }
  function startSet(sec) {
    if (S.cur && S.cur.queue && S.cur.i < S.cur.queue.length) {
      if (S.cur.sec === sec) return go('quiz');
      return toast('ยังมีชุด' + SEC[S.cur.sec].t + 'ค้างอยู่ ทำให้จบหรือกดทิ้งชุดก่อน');
    }
    var ids = buildSet(sec);
    if (ids.length < MIN_SET) return toast(sec === 'news' ? 'ข้อจากข่าวยังน้อยไป อ่านข่าวและทำควิซใน NEWS//ROOM ก่อน' : 'ยังไม่มีข้อให้ทำ');
    S.cur = { sec: sec, ids: ids, queue: ids.slice(), i: 0, pick: -1, done: false, first: {}, ok: 0, fixed: 0, wrong: 0, started: Date.now(), perm: {}, paid: false };
    save(); go('quiz');
  }
  function perm(id) {
    var c = S.cur; if (!c.perm[id + '#' + c.i]) c.perm[id + '#' + c.i] = shuffle([0, 1, 2, 3]);
    return c.perm[id + '#' + c.i];
  }

  /* ---------- screens ---------- */
  function top(sub, extra) {
    var w = null; try { w = window.OW ? OW.state() : null; } catch (e) {}
    return '<div class="top"><span class="logo">QUIZ//ALL</span><span class="sub">' + sub + '</span>' + (extra || '') +
      (w ? '<span class="coin">' + (w.coins || 0) + ' ◉</span>' : '') + '<button data-a="sam">⌂ SAM</button></div>';
  }
  function secCard(sec) {
    var s = secStat(sec), c = S.cur, mine = c && c.sec === sec && c.i < c.queue.length;
    var n = Math.min(SET, s.n), can = s.n >= MIN_SET;
    var h = '<div class="sec ' + sec + '"><div class="st">' + SEC[sec].t + ' <span class="en">' + SEC[sec].en + '</span></div><div class="dim">' + esc(SEC[sec].d) + '</div>' +
      '<div class="nums"><div><b>' + s.due + '</b><span>ถึงรอบทวน</span></div><div><b>' + s.fresh + '</b><span>ข้อที่ยังไม่เคยเจอ</span></div><div><b>' + s.mast + '</b><span>จำได้แล้ว</span></div></div>' +
      '<div class="bar"><i style="width:' + (s.n ? Math.round(s.seen / s.n * 100) : 0) + '%"></i></div>' +
      '<div class="dim">' + s.themes + ' เรื่อง · ' + s.n + ' ข้อ · เจอแล้ว ' + s.seen + ' ข้อ</div>';
    if (mine) h += '<button class="pri big" data-a="resume">ทำชุดต่อ (เหลือ ' + (c.queue.length - c.i) + ' ข้อ)</button>' +
      '<button class="big' + (armed === 'drop' ? ' warn' : '') + '" data-a="drop">' + (armed === 'drop' ? 'แตะอีกครั้งเพื่อทิ้งชุดนี้' : 'ทิ้งชุดนี้') + '</button>';
    else if (can) h += '<button class="pri big" data-a="start" data-id="' + sec + '">เริ่มชุด ' + (n < SET ? n + ' ข้อ (ชุดสั้น)' : SET + ' ข้อ') + '</button>' +
      '<div class="dim" style="margin-top:8px">' + (n < SET ? 'ข้อยังน้อย ชุดจึงสั้นกว่า ' + SET + ' ข้อ พอข่าวสะสมหลายวันจะได้ชุดเต็ม' : 'ชุดละ ' + SET + ' ข้อ ข้อละเรื่อง ข้อที่ผิดวนจนถูก จบชุดได้เหรียญให้อาเธอร์') + '</div>';
    else h += '<div class="empty small">' + (sec === 'news' ? 'ยังไม่มีข้อจากข่าว วางชุดข่าวใน NEWS//ROOM แล้วข้อควิซจะไหลมาที่นี่เอง' : 'ยังไม่มีข้อ') + '</div>' + (sec === 'news' ? '<button class="big" data-a="newsapp">เปิด NEWS//ROOM</button>' : '');
    return h + '</div>';
  }
  function home() {
    var d = today();
    A.innerHTML = top('วันนี้จบ ' + d.sets + ' ชุด', '<button data-a="lib">คลังความรู้</button><button data-a="settings">⚙</button>') +
      '<div class="body two">' + secCard('general') + secCard('news') + '</div>';
  }
  function quizView() {
    var c = S.cur; if (!c) return go('home');
    if (c.i >= c.queue.length) return endView();
    var id = c.queue[c.i], it = IX.items[id];
    if (!it) { c.queue.splice(c.i, 1); save(); return quizView(); }
    var th = IX.themes[it.theme], pm = perm(id), firstLeft = 0, loop = c.queue.length - c.ids.length;
    c.ids.forEach(function (x) { if (!c.first[x]) firstLeft++; });
    var num = c.ids.length - firstLeft + (c.first[id] ? 0 : 1);
    var head = c.first[id] ? 'วนแก้ข้อที่ผิด' : 'ข้อ ' + num + '/' + c.ids.length;
    var h = top(SEC[c.sec].t + ' · ' + head + (loop > 0 ? ' · วนแก้ ' + loop : ''), '<button data-a="quit">← พักไว้ก่อน</button>') +
      '<div class="body"><div class="col main"><div class="card">' +
      '<div class="meta">' + esc(c.sec === 'news' ? 'จากข่าว' + (th.date ? ' ' + thDate(th.date) : '') : (window.QA_CATS && QA_CATS[th.cat]) || 'จาก NEWS//ROOM') + (P(id) && !c.first[id] ? ' · รอบทวน' : '') + '</div>' +
      '<div class="q">' + esc(it.q) + '</div>';
    for (var k = 0; k < 4; k++) {
      var o = pm[k], cls = 'opt';
      if (c.done) { if (o === it.a) cls += ' right'; else if (k === c.pick) cls += ' wrong'; }
      else if (k === c.pick) cls += ' pick';
      h += '<button class="' + cls + '" data-a="pick" data-id="' + k + '">' + 'กขคง'.charAt(k) + '. ' + esc(it.c[o]) + '</button>';
    }
    if (!c.done) h += '<button class="pri big" data-a="submit"' + (c.pick < 0 ? ' disabled' : '') + '>ส่งคำตอบ</button>';
    else h += '<button class="pri big" data-a="next">' + (c.i + 1 >= c.queue.length ? 'ดูผลชุดนี้' : 'ข้อต่อไป') + '</button>';
    h += '</div></div><div class="col side">';
    if (!c.done) {
      h += '<div class="card"><div class="dim">เลือกได้เรื่อย ๆ จนกว่าจะกดส่ง ตอบผิดข้อนั้นจะวนกลับมาท้ายชุดจนกว่าจะถูก</div>' +
        '<div class="bar"><i style="width:' + Math.round((c.ids.length - firstLeft) / c.ids.length * 100) + '%"></i></div>' +
        '<div class="stat"><span>ถูกตั้งแต่ครั้งแรก</span><span>' + c.ok + '</span></div><div class="stat"><span>วนแก้จนถูก</span><span>' + c.fixed + '</span></div>' +
        '<div class="dim" style="margin-top:6px">จบชุดได้เหรียญให้อาเธอร์ครั้งเดียว</div></div>';
    } else {
      var right = pm[c.pick] === it.a;
      h += '<div class="card"><div class="fb">' + (right ? '<span class="ok">ถูก</span> ' : '<span class="no">ยังไม่ถูก</span> ข้อนี้จะวนกลับมาอีกรอบ<br>') + esc(it.why) + '</div>' +
        '<div class="theme"><b>' + esc(th.name) + '</b>' + (th.ids.length > 1 ? ' <span class="dim">(เรื่องนี้มี ' + th.ids.length + ' ข้อ ตัวอื่นจะมาในชุดถัดไป)</span>' : '') +
        lines(th.ex).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div></div>';
    }
    A.innerHTML = h + '</div></div>';
  }
  function submit() {
    var c = S.cur; if (!c || c.done || c.pick < 0) return;
    var id = c.queue[c.i], it = IX.items[id], right = perm(id)[c.pick] === it.a, now = Date.now(), d = today();
    if (!c.first[id]) {                       /* only the first answer in a set moves the review schedule */
      c.first[id] = right ? 'ok' : 'bad';
      var p = S.p[id] || (P(id) ? JSON.parse(JSON.stringify(P(id))) : { lv: 0, due: 0, seen: now, ok: 0, bad: 0 });
      if (!p.seen) p.seen = now;
      delete p.seed;
      if (right) { p.lv = Math.min((p.lv || 0) + 1, INT.length - 1); p.ok = (p.ok || 0) + 1; c.ok++; d.ok++; }
      else { p.lv = 0; p.bad = (p.bad || 0) + 1; c.wrong++; d.bad++; }
      p.due = now + INT[p.lv] * DAY; p.last = now; S.p[id] = p;
    } else if (right) c.fixed++;
    if (!right) c.queue.push(id);
    c.done = true; save(); quizView();
  }
  function endView() {
    var c = S.cur, d = today();
    if (!c.paid) {
      c.paid = true; var n = c.ids.length, raw = Math.round(30 * n / SET) + c.ok, got = 0;
      try { got = window.OW ? (+OW.earn('quiz', raw, 'จบชุด QUIZ//ALL ' + SEC[c.sec].t + ' ' + n + ' ข้อ') || 0) : 0; } catch (e) { got = 0; }
      c.coins = got; d.sets++; d.coins += got;
      S.sets.unshift({ t: Date.now(), sec: c.sec, n: n, ok: c.ok, coins: got }); S.sets = S.sets.slice(0, 60);
      save();
    }
    var more = [];
    c.ids.forEach(function (id) { var th = IX.themes[IX.items[id].theme], st = themeStat(th.id); if (st.seen < st.n && more.indexOf(th.name) < 0) more.push(th.name); });
    var nextDue = c.ids.map(function (id) { return S.p[id] ? S.p[id].due : 0; }).filter(Boolean).sort()[0];
    A.innerHTML = top(SEC[c.sec].t + ' · จบชุดแล้ว') + '<div class="body"><div class="col main"><div class="card"><h2>จบชุด ' + c.ids.length + ' ข้อแล้ว</h2>' +
      '<div class="stat"><span>ถูกตั้งแต่ครั้งแรก</span><span>' + c.ok + ' / ' + c.ids.length + '</span></div>' +
      '<div class="stat"><span>ผิดแล้ววนแก้จนถูก</span><span>' + c.wrong + '</span></div>' +
      '<div class="stat"><span>เหรียญให้อาเธอร์</span><span class="gold">+' + (c.coins || 0) + '</span></div>' +
      (nextDue ? '<div class="stat"><span>รอบทวนแรกของชุดนี้</span><span>' + thDate(dk(nextDue)) + '</span></div>' : '') +
      '<button class="pri big" data-a="again" data-id="' + c.sec + '">ชุดต่อไป</button><button class="big" data-a="home">กลับหน้าแรก</button></div></div>' +
      '<div class="col side"><div class="card"><b>เรื่องที่ยังมีสมาชิกรออยู่</b><div class="dim" style="margin:4px 0 6px">ข้อของตัวอื่นในเรื่องเหล่านี้จะมาในชุดถัด ๆ ไปจนครบ</div>' +
      (more.length ? more.map(function (n) { return '<div class="li">' + esc(n) + '</div>'; }).join('') : '<div class="dim">ทุกเรื่องในชุดนี้เจอครบทุกข้อแล้ว</div>') + '</div></div></div>';
  }
  function libView() {
    var sec = view.lib, ths = secThemes(sec), h = '', lastCat = null;
    if (sec === 'news') ths = ths.slice().sort(function (a, b) { var x = IX.themes[a].date || '', y = IX.themes[b].date || ''; return x < y ? 1 : x > y ? -1 : 0; });
    else ths = ths.slice().sort(function (a, b) { var ca = Object.keys(window.QA_CATS || {}).indexOf(IX.themes[a].cat), cb = Object.keys(window.QA_CATS || {}).indexOf(IX.themes[b].cat); return (ca < 0 ? 99 : ca) - (cb < 0 ? 99 : cb); });
    ths.forEach(function (t) {
      var th = IX.themes[t], st = themeStat(t), cat = sec === 'news' ? (th.date ? 'ข่าว ' + thDate(th.date) : 'ข่าว') : ((window.QA_CATS && QA_CATS[th.cat]) || 'จาก NEWS//ROOM');
      if (cat !== lastCat) { h += '<h3>' + esc(cat) + '</h3>'; lastCat = cat; }
      h += '<div class="card tap row" data-a="theme" data-id="' + esc(t) + '"><div class="t">' + esc(th.name) + '</div><div class="pr">' + st.seen + '/' + st.n + (st.mast ? ' · จำได้ ' + st.mast : '') + '</div></div>';
    });
    if (!ths.length) h = '<div class="empty">' + (sec === 'news' ? 'ยังไม่มีข้อจากข่าว' : 'ยังไม่มีข้อ') + '</div>';
    A.innerHTML = top('คลังความรู้', '<button data-a="home">← กลับ</button>') +
      '<div class="tabs"><button data-a="libsec" data-id="general"' + (sec === 'general' ? ' class="on"' : '') + '>ความรู้ทั่วไป</button><button data-a="libsec" data-id="news"' + (sec === 'news' ? ' class="on"' : '') + '>ความรู้ปัจจุบัน</button></div>' +
      '<div class="body"><div class="col full">' + h + '</div></div>';
  }
  function themeView(tid) {
    var th = IX.themes[tid]; if (!th) return go('lib');
    var qs = th.ids.map(function (id) {
      var it = IX.items[id], p = P(id);
      if (!p) return '<div class="qrow dim">? ข้อที่ยังไม่เจอ (จะมาในชุดถัดไป)</div>';
      return '<div class="qrow"><div>' + esc(it.q) + '</div><div class="ans">' + esc(it.c[it.a]) + '</div><div class="dim">ทวนรอบหน้า ' + thDate(dk(p.due)) + (p.lv >= MASTER ? ' · จำได้แล้ว' : '') + '</div></div>';
    }).join('');
    A.innerHTML = top('คลังความรู้', '<button data-a="lib">← กลับ</button>') + '<div class="body"><div class="col main"><div class="card"><h2>' + esc(th.name) + '</h2>' +
      lines(th.ex).map(function (l) { return '<p class="ex">' + esc(l) + '</p>'; }).join('') + '</div></div><div class="col side"><div class="card"><b>ข้อในเรื่องนี้</b>' + qs + '</div></div></div>';
  }
  function settingsView(msg) {
    var tot = 0; S.sets.forEach(function (x) { tot += x.coins || 0; });
    A.innerHTML = top('ตั้งค่า', '<button data-a="home">← กลับ</button>') + '<div class="body"><div class="col main"><div class="card">' +
      '<b>ระบบชุด</b><p class="ex">ชุดละ ' + SET + ' ข้อ หยิบข้อละเรื่อง ข้อที่ถึงรอบทวนมาก่อน ต่อด้วยสมาชิกตัวถัดไปของเรื่องที่เริ่มแล้ว แล้วจึงเป็นเรื่องใหม่ ตอบผิดวนท้ายชุดจนถูก</p>' +
      '<p class="ex">ตอบถูกครั้งแรกนัดทวนห่างออกไปเรื่อย ๆ 1, 3, 7, 14, 30, 60 วัน ตอบผิดกลับไปเริ่มที่ 1 วัน</p>' +
      '<p class="ex">ข้อที่ตอบใน NEWS//ROOM แล้วนับเป็นรอบแรก ถูกแล้วจะมาทวนวันถัดไป</p>' +
      '<div class="stat"><span>จบไปแล้ว</span><span>' + S.sets.length + ' ชุด</span></div><div class="stat"><span>เหรียญจากควิซทั้งหมด</span><span class="gold">' + tot + '</span></div>' +
      '</div></div><div class="col side"><div class="card"><b>เริ่มใหม่หมด</b><div class="dim">ลบความคืบหน้าและรอบทวนของ QUIZ//ALL เท่านั้น ข่าวและเหรียญไม่หาย</div>' +
      '<button class="big' + (armed === 'reset' ? ' warn' : '') + '" data-a="reset">' + (armed === 'reset' ? 'แตะอีกครั้งเพื่อลบจริง' : 'ล้างความคืบหน้า') + '</button>' + (msg || '') + '</div></div></div>';
  }

  /* ---------- router + events ---------- */
  function go(v, extra) {
    view.v = v; armed = '';
    if (v === 'home') home(); else if (v === 'quiz') quizView(); else if (v === 'lib') libView();
    else if (v === 'theme') { view.theme = extra; themeView(extra); } else if (v === 'settings') settingsView();
    var cols = A.querySelectorAll('.col'); for (var i = 0; i < cols.length; i++) cols[i].scrollTop = 0;
  }
  A.addEventListener('click', function (e) {
    var el = e.target; while (el && el !== A && !el.getAttribute('data-a')) el = el.parentNode;
    if (!el || el === A || el.disabled) return;
    var a = el.getAttribute('data-a'), id = el.getAttribute('data-id'), c = S.cur;
    if (a !== 'drop' && a !== 'reset') armed = '';
    if (a === 'home') go('home');
    else if (a === 'sam') location.href = '../deck/';
    else if (a === 'newsapp') location.href = '../news/';
    else if (a === 'start' || a === 'again') { if (a === 'again') S.cur = null; startSet(id); }
    else if (a === 'resume') go('quiz');
    else if (a === 'pick') { if (c && !c.done) { c.pick = +id; quizView(); } }
    else if (a === 'submit') submit();
    else if (a === 'next') { c.i++; c.pick = -1; c.done = false; save(); go('quiz'); }
    else if (a === 'quit') { if (c && c.i === 0 && !c.done) S.cur = null; save(); go('home'); }
    else if (a === 'drop') {
      if (armed === 'drop') { armed = ''; S.cur = null; save(); home(); toast('ทิ้งชุดแล้ว ข้อที่ตอบไปแล้วยังนับรอบทวนอยู่'); }
      else { armed = 'drop'; home(); }
    }
    else if (a === 'lib') go('lib');
    else if (a === 'libsec') { view.lib = id; go('lib'); }
    else if (a === 'theme') go('theme', id);
    else if (a === 'settings') go('settings');
    else if (a === 'reset') {
      if (armed === 'reset') { armed = ''; S = blank(); seedCache = {}; save(); settingsView('<div class="msg ok">ล้างแล้ว</div>'); }
      else { armed = 'reset'; settingsView(); }
    }
  });
  document.addEventListener('keydown', function (e) {
    if (view.v !== 'quiz' || !S.cur) return;
    var k = e.key, c = S.cur;
    if (k >= '1' && k <= '4' && !c.done) { c.pick = +k - 1; quizView(); }
    else if (k === 'Enter') { if (c.i >= c.queue.length) return; if (!c.done) submit(); else { c.i++; c.pick = -1; c.done = false; save(); quizView(); } }
  });
  window.addEventListener('storage', function (e) { if (e.key === BANK || e.key === NEWS) { IX = buildIndex(); seedCache = null; if (view.v === 'home') home(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && view.v === 'home') { IX = buildIndex(); seedCache = null; home(); } });

  /* ---------- start ---------- */
  S = load(); IX = buildIndex();
  if (S.cur && (!S.cur.queue || !S.cur.queue.length)) S.cur = null;
  if (S.cur && S.cur.done && S.cur.i < S.cur.queue.length) { /* closed right after an answer: carry on with the next one */ S.cur.i++; S.cur.pick = -1; S.cur.done = false; }
  save(); go('home');
  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
  window.QZA = { S: function () { return S; }, IX: function () { return IX; }, buildSet: buildSet };
})();
