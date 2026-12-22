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
    if (!S.hist) S.hist = {};
    /* v2: every card already answered counts as reviewed at least once */
    var id; for (id in S.c) { if (S.c[id] && !(S.c[id].r > 0)) S.c[id].r = 1; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function dayKey(ts) { var d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function today() { return dayKey(Date.now()); }
  function endOfToday() { var d = new Date(); d.setHours(23, 59, 59, 999); return d.getTime(); }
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
    S.c[card.id] = x; S.day.done++; bumpStreak(); logRating(card, result); save();
  }

  /* ---------- daily plan ---------- */
  /* New material: finish all never-tried cards by GOAL (front-loaded, end of January),
     hard deadline 40 days before the first exam, leaving the rest for review + writing practice.
     Reviews: every due card, on the spaced boxes 1, 2, 4, 8, 16, 30 days. */
  var DEADLINE_GAP = 40, FRONT_LOAD = 15;
  function hist(k) { if (!S.hist[k]) S.hist[k] = { p: 0, d: 0, e: 0, a: 0, r: 0, n: 0 }; return S.hist[k]; }
  function logRating(card, result) {
    var t = today(), h = hist(t);
    h.r++; if (result === 'again') h.a++;
    if (st(card.id).r === 1) h.n = (h.n || 0) + 1;      /* first time this card was learned */
    var P = S.plan;
    if (P && P.d === t && P.ids.indexOf(card.id) > -1) { if (!P.done[card.id]) { P.done[card.id] = 1; h.d++; } }
    else h.e++;
    var keys = Object.keys(S.hist).sort(function (a, b) { return kts(b) - kts(a); });
    keys.slice(40).forEach(function (k) { delete S.hist[k]; });
  }
  function kts(k) { return Date.parse(k.replace(/-/g, '/')); }
  function startOfToday() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function dayAfter(n) { var d = new Date(startOfToday()); d.setDate(d.getDate() + n); return d.getTime(); }
  function targets() {
    var first = 0;
    SUBJECTS.forEach(function (s) { if (s.examTs && active(s) && (!first || s.examTs < first)) first = s.examTs; });
    if (!first) return null;
    var dl = new Date(first); dl.setHours(0, 0, 0, 0); dl.setDate(dl.getDate() - DEADLINE_GAP);
    var goal = new Date(dl.getTime()); goal.setDate(goal.getDate() - FRONT_LOAD);
    var t0 = startOfToday(), useGoal = goal.getTime() >= t0;
    var target = useGoal ? goal.getTime() : dl.getTime();
    var days = Math.max(1, Math.round((target - t0) / DAY) + 1);
    return { first: first, deadline: dl.getTime(), goal: goal.getTime(), target: target, useGoal: useGoal, days: days };
  }
  function freshCards(sid) {
    return CARDS.filter(function (c) { return (!sid || c.s === sid) && inPool(c) && active(SUBJ[c.s]) && !st(c.id); }).sort(function (a, b) { return a.o - b.o; });
  }
  function recentPace() {
    /* new cards actually learned per day over the past full days (up to 7, since she started); 0 = not enough history */
    var keys = Object.keys(S.hist).filter(function (k) { return S.hist[k].r > 0; });
    if (!keys.length) return 0;
    var firstTs = Math.min.apply(null, keys.map(kts)), span = Math.min(7, Math.round((kts(today()) - firstTs) / DAY));
    if (span < 2) return 0;
    var n = 0, i;
    for (i = 1; i <= span; i++) { var h = S.hist[dayKey(Date.now() - i * DAY)]; if (h && h.n) n += h.n; }
    return n / span;
  }
  function finishAt(rem, perDay) { return rem <= 0 ? startOfToday() : dayAfter(Math.ceil(rem / Math.max(perDay, 0.01)) - 1); }
  function buildPlan() {
    var t = today(), msg = [], endT = endOfToday(), T = targets();
    var due = CARDS.filter(function (c) { var x = st(c.id); return inPool(c) && active(SUBJ[c.s]) && x && x.n <= endT; }).sort(examOrder);
    var fresh = freshCards(), rem = fresh.length;
    var need = T ? Math.ceil(rem / T.days) : Math.min(rem, 5);
    /* the daily load never drops by itself: going ahead pulls the finish date earlier; a light day only spreads the rest thinly */
    var quota = Math.max(S.quota || 0, need);
    if (!rem) quota = 0;
    S.quota = quota;
    var nNew = Math.min(rem, quota), roomy = T && T.useGoal;
    var same = S.plan && S.plan.d === t;                 /* rebuilt the same day (setting changed) */
    var last = same ? null : (S.plan || null), yh = last ? S.hist[last.d] : null;
    if (same) msg = S.plan.msg || [];
    var gap = last ? Math.round((kts(t) - kts(last.d)) / DAY) : 0, when = gap <= 1 ? 'เมื่อวาน' : 'ครั้งก่อน';
    if (last && gap > 1) msg.push('ไม่ได้เปิดแอปมา ' + (gap - 1) + ' วัน ไม่เป็นไร ใบทวนที่ค้างยกมาให้แล้ว');
    if (last && last.ids.length) {
      var dn = yh ? yh.d : 0;
      if (dn >= last.ids.length) msg.push(when + 'ทำแผนครบ ' + last.ids.length + ' ข้อ ✓');
      else if (dn > 0) msg.push(when + 'ทำแผนไป ' + dn + '/' + last.ids.length + ' ใบทวนที่เหลือยกมาวันนี้ ใบใหม่ไม่ทบ แค่เกลี่ยไปวันอื่น');
      else if (gap <= 1) msg.push('เมื่อวานยังไม่ได้ทำแผน ไม่เป็นไร ใบทวนยกมาวันนี้ ใบใหม่ไม่ทบ');
    }
    if (yh && yh.e > 0) msg.push(when + 'ทำเกินแผน ' + yh.e + ' ข้อ 💪');
    if (yh && yh.r >= 6 && yh.a / yh.r > 0.4 && roomy && nNew > 1) { nNew = Math.max(1, Math.round(nNew * 0.6)); msg.push(when + 'ลืมไป ' + yh.a + '/' + yh.r + ' ข้อ วันนี้เน้นทวน ใบใหม่ลดเหลือ ' + nNew); }
    if (due.length > 60 && roomy && nNew > 1) { nNew = Math.max(1, Math.ceil(nNew / 2)); msg.push('ใบทวนค้าง ' + due.length + ' ข้อ วันนี้เคลียร์ของเก่าก่อน ใบใหม่ลดครึ่ง'); }
    var finish = finishAt(rem, quota);
    if (last && last.finish && rem) {
      var dd = Math.round((last.finish - finish) / DAY);
      if (dd >= 1) msg.push('วันจบเนื้อหาใหม่เลื่อนเร็วขึ้น ' + dd + ' วัน เป็น ' + thDate(finish));
    }
    /* new cards: from 1-2 subjects, the one with most left first, rotate away from yesterday's */
    var ysubs = last ? last.subs || [] : [];
    var cand = SUBJECTS.filter(function (s) { return active(s); }).map(function (s) { var f = freshCards(s.id); return { s: s, fresh: f, score: f.length * (ysubs.indexOf(s.id) > -1 ? 0.7 : 1) }; })
      .filter(function (k) { return k.fresh.length; })
      .sort(function (a, b) { return b.score - a.score || (a.s.examTs || 9e15) - (b.s.examTs || 9e15); });
    var newIds = [], picks = cand.slice(0, nNew >= 2 ? 2 : 1);
    if (picks.length === 2) {
      var tot = picks[0].fresh.length + picks[1].fresh.length, a = Math.max(1, Math.min(nNew - 1, Math.round(nNew * picks[0].fresh.length / tot)));
      picks[0].fresh.slice(0, a).forEach(function (c) { newIds.push(c.id); });
      picks[1].fresh.slice(0, nNew - a).forEach(function (c) { newIds.push(c.id); });
    } else if (picks.length) picks[0].fresh.slice(0, nNew).forEach(function (c) { newIds.push(c.id); });
    var k = 0;
    while (newIds.length < nNew && k < cand.length) { cand[k].fresh.forEach(function (c) { if (newIds.length < nNew && newIds.indexOf(c.id) < 0) newIds.push(c.id); }); k++; }
    var subs = [];
    newIds.forEach(function (id) { var sid = BY_ID[id].s; if (subs.indexOf(sid) < 0) subs.push(sid); });
    S.plan = { d: t, ids: due.map(function (c) { return c.id; }).concat(newIds), dueIds: due.map(function (c) { return c.id; }), newIds: newIds, subs: subs, done: {}, msg: msg, finish: finish, quota: quota };
    hist(t).p = S.plan.ids.length;
    save();
  }
  function ensurePlan() { if (!S.plan || S.plan.d !== today() || !S.plan.dueIds) buildPlan(); }
  function leftOf(list) { return (list || []).filter(function (id) { return BY_ID[id] && !S.plan.done[id]; }); }
  function planLeft() { return leftOf(S.plan.ids); }
  function planQueue(kind) {
    var due = leftOf(S.plan.dueIds).map(function (id) { return BY_ID[id]; }), fresh = leftOf(S.plan.newIds).map(function (id) { return BY_ID[id]; });
    if (kind === 'due') return due;
    if (kind === 'new') return fresh;
    var q = [], i = 0, j = 0;
    while (i < due.length || j < fresh.length) {
      if (i < due.length) q.push(due[i++]);
      if (i < due.length) q.push(due[i++]);
      if (j < fresh.length) q.push(fresh[j++]);
    }
    return q;
  }
  function extraNew(n) {
    var order = (S.plan.subs || []).slice(), out = [];
    SUBJECTS.filter(function (s) { return active(s); }).sort(function (a, b) { return freshCards(b.id).length - freshCards(a.id).length; })
      .forEach(function (s) { if (order.indexOf(s.id) < 0) order.push(s.id); });
    order.forEach(function (sid) { freshCards(sid).forEach(function (c) { if (out.length < n) out.push(c); }); });
    return out;
  }
  function thDate(ts) { return new Date(ts).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }); }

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
  /* ---------- rounds: every card once before any repeats ---------- */
  function reviews(id) { var x = st(id); return x ? (x.r || 1) : 0; }
  function inPool(c) { return S.set.warn || !c.w; }
  function roundOf(cs) {
    cs = cs.filter(inPool);
    var o = { n: 1, total: cs.length, done: 0, ever: 0, left: [] }, min = -1;
    cs.forEach(function (c) { var r = reviews(c.id); if (r > 0) o.ever++; if (min < 0 || r < min) min = r; });
    if (min < 0) min = 0;
    o.n = min + 1;
    o.left = cs.filter(function (c) { return reviews(c.id) < o.n; });
    o.done = o.total - o.left.length;
    return o;
  }
  function roundInfo(subjId) { return roundOf(subjCards(subjId)); }
  function roundQueue(subjId) { return roundInfo(subjId).left.sort(function (a, b) { return a.o - b.o; }); }
  function seenTag(c, n) {
    var r = reviews(c.id);
    if (!r) return '<span class="seen no">○ ยังไม่เคยทวน</span>';
    return '<span class="seen yes' + (n && r < n ? ' old' : '') + '">✓ ทวนแล้ว ' + r + ' ครั้ง</span>' + (n ? nextTag(c) : '');
  }
  function nextTag(c) {
    var x = st(c.id); if (!x) return '';
    var t;
    if (x.n <= Date.now()) t = 'ถึงรอบทวนแล้ว';
    else if (x.n <= endOfToday()) t = 'ทวนอีกครั้งวันนี้';
    else { var dd = Math.ceil((x.n - endOfToday()) / DAY); t = dd <= 1 ? 'ทวนอีกครั้งพรุ่งนี้' : 'ทวนอีกครั้งในอีก ' + dd + ' วัน'; }
    return ' <span class="nexttag">⏱ ' + t + '</span>';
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
    if (!x) return '';   /* never started: no circles, the badge says so */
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
    rollDay(); ensurePlan(); onKey = null;
    var P = S.plan, T = targets();
    var dueL = leftOf(P.dueIds), newL = leftOf(P.newIds), left = dueL.length + newL.length;
    var everN = 0, poolN = 0;
    CARDS.forEach(function (c) { if (inPool(c)) { poolN++; if (reviews(c.id)) everN++; } });
    var rem = freshCards().length, th = S.hist[today()] || {};
    var h = head('NITI//LAW', null);
    h += '<h3>📋 แผนวันนี้</h3>';
    /* reviews */
    h += '<div class="pbox rev"><div class="row"><b>🔁 ทวนใบเก่า</b><span>' + (P.dueIds.length ? (P.dueIds.length - dueL.length) + '/' + P.dueIds.length : '-') + '</span></div>' +
      '<div class="small">' + (dueL.length ? 'ถึงรอบทวนวันนี้ ' + dueL.length + ' ข้อ · ราว ' + Math.max(1, dueL.length) + ' นาที' : (P.dueIds.length ? 'ทวนครบแล้ว ✓' : 'วันนี้ไม่มีใบถึงรอบ')) + '</div>' +
      (dueL.length ? '<button class="ghost" id="godue">▶ ทวนใบเก่า (' + dueL.length + ')</button>' : '') + '</div>';
    /* new material */
    var pace = recentPace(), fin = finishAt(rem, P.quota || 1), finReal = pace > 0 ? finishAt(rem, pace) : 0;
    h += '<div class="pbox new"><div class="row"><b>🌱 เนื้อหาใหม่</b><span>' + (P.newIds.length ? (P.newIds.length - newL.length) + '/' + P.newIds.length : '-') + '</span></div>' +
      '<div class="small">' + (newL.length ? 'วันนี้ ' + newL.length + ' ข้อ' + (P.subs.length ? ' (' + P.subs.map(function (id) { return SUBJ[id].code; }).join(', ') + ')' : '') + ' · ราว ' + Math.round(newL.length * 2.5) + ' นาที'
        : (rem ? 'ครบตามแผนวันนี้แล้ว ✓ ไปต่อได้ถ้ายังมีแรง' : 'เรียนครบทุกข้อแล้ว 🎉')) + '</div>';
    if (rem) {
      h += '<div class="small">เหลือที่ยังไม่เคยเรียน <b>' + rem + '</b> ข้อ · แผนวันละ ' + (P.quota || 0) + ' → จบ <b>' + thDate(fin) + '</b></div>';
      if (finReal) h += '<div class="small">ความเร็วจริงช่วงหลัง วันละ ~' + (Math.round(pace * 10) / 10) + ' → จบราว <b>' + thDate(finReal) + '</b></div>';
      if (T) h += '<div class="small dim">เป้า ' + thDate(T.goal) + ' · เส้นตาย ' + thDate(T.deadline) + ' (40 วันก่อนสอบแรก ' + thDate(T.first) + ')' + (fin > T.deadline ? ' <b class="hot">เลยเส้นตาย</b>' : '') + '</div>';
    }
    h += newL.length ? '<button class="ghost" id="gonew">▶ เรียนใหม่ (' + newL.length + ')</button>' : (rem ? '<button class="ghost" id="more">+ ทำเกิน: ใบใหม่อีก 5</button>' : '');
    h += '</div>';
    if (left) h += '<button class="primary" id="go">▶ ทำแผนวันนี้ทั้งหมด (' + left + ')</button>';
    else h += '<div class="hero"><div class="big">✓</div><div>เสร็จแผนวันนี้แล้ว' + (th.e ? '<br><small>ทำเกินไป ' + th.e + ' ข้อ</small>' : '') + '</div></div>';
    if (P.msg && P.msg.length) h += '<div class="planmsg">' + P.msg.map(function (m) { return '• ' + esc(m); }).join('<br>') + '</div>';
    h += '<div class="allseen">ทวนแล้วอย่างน้อย 1 ครั้ง <b>' + everN + '/' + poolN + '</b> · ยังไม่เคยลอง <b>' + (poolN - everN) + '</b></div>';
    h += '<div class="streak">🔥 ' + S.streak.n + ' วันติด · best ' + S.streak.best + '</div>';
    h += '<h3>วิชา · เรียงตามวันสอบ</h3>';
    SUBJECTS.slice().sort(function (a, b) { return (a.examTs || 9e15) - (b.examTs || 9e15); }).forEach(function (s) {
      var o = stats(s.id), d = daysLeft(s), pct = o.total ? Math.round(o.mastered / o.total * 100) : 0;
      var rd = roundInfo(s.id), rp = rd.total ? Math.round(rd.done / rd.total * 100) : 0;
      var dl = d === null ? '<span class="dim">ยังไม่มีวันสอบ</span>' : d < 0 ? '<span class="dim">สอบแล้ว</span>' : d === 0 ? '<b class="hot">สอบวันนี้!</b>' : (d <= 14 ? '<b class="hot">อีก ' + d + ' วัน</b>' : 'อีก ' + d + ' วัน');
      h += '<div class="subj" data-subj="' + s.id + '"><div class="row"><b>' + s.code + '</b><span>' + dl + '</span></div>' +
        '<div class="sname">' + esc(s.name) + '</div>' +
        '<div class="bar rbar"><i style="width:' + rp + '%"></i></div>' +
        '<div class="row small rline"><span>🔁 รอบ ' + rd.n + ' · ทวนแล้ว ' + rd.done + '/' + rd.total + '</span><span>' + (rd.left.length ? 'เหลือ ' + rd.left.length : 'ครบรอบ ✓') + '</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="row small"><span>จำแม่น ' + o.mastered + '/' + o.total + ' (' + pct + '%)</span><span>' + (o.due ? 'ถึงรอบ ' + o.due : '') + '</span></div>' +
        (active(s) && freshCards(s.id).length ? '<div class="small dim">🌱 ยังไม่เคยเรียน ' + freshCards(s.id).length + ' ข้อ</div>' : '') + '</div>';
    });
    h += '<div class="settings">' +
      '<label class="tog"><input type="checkbox" id="think"' + (S.set.think ? ' checked' : '') + '> 🧠 โหมดคิดในหัว (ไม่ต้องพิมพ์)</label>' +
      '<label class="tog"><input type="checkbox" id="warn"' + (S.set.warn ? ' checked' : '') + '> ⚠️ รวมใบที่ยังไม่ชัวร์</label>' +
      '<div class="row"><button class="ghost" id="bk">💾 สำรองความจำ</button><button class="ghost" id="rs">♻️ กู้คืน</button></div>' +
      '<div class="dim small">' + CARDS.length + ' ใบ · ข้อมูลอยู่ในเครื่องนี้เท่านั้น ใช้ได้ไม่ต้องมีเน็ต</div></div>';
    V.innerHTML = h;
    bind('#go', function () { startSession(planQueue(), 'แผนวันนี้'); });
    bind('#godue', function () { startSession(planQueue('due'), 'แผนวันนี้ · ทวนใบเก่า'); });
    bind('#gonew', function () { startSession(planQueue('new'), 'แผนวันนี้ · เรียนใหม่'); });
    bind('#more', function () { startSession(extraNew(5), 'ทำเกิน'); });
    each('[data-subj]', function (el) { el.onclick = function () { subject(el.getAttribute('data-subj')); }; });
    bind('#think', function (e) { S.set.think = e.target.checked; save(); }, 'onchange');
    bind('#warn', function (e) { S.set.warn = e.target.checked; var keep = S.plan.done; buildPlan(); S.plan.done = keep; save(); home(); }, 'onchange');
    bind('#bk', backup); bind('#rs', restore);
    onKey = function (e) { if (e.key === 'Enter') { if (left) startSession(planQueue(), 'แผนวันนี้'); else if (rem) startSession(extraNew(5), 'ทำเกิน'); } };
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
    var rd = roundInfo(id), rp = rd.total ? Math.round(rd.done / rd.total * 100) : 0;
    h += '<div class="rbox"><div class="row"><b>🔁 รอบที่ ' + rd.n + '</b><span>ทวนแล้ว ' + rd.done + '/' + rd.total + '</span></div>' +
      '<div class="bar rbar"><i style="width:' + rp + '%"></i></div>' +
      '<div class="small">' + (rd.left.length ? 'เหลืออีก <b>' + rd.left.length + '</b> ข้อ ถึงจะครบรอบ ' + rd.n : 'ครบทุกข้อแล้ว ✓') +
      ' · ยังไม่เคยลองเลย ' + (rd.total - rd.ever) + ' ข้อ</div></div>';
    h += '<button class="primary" id="round"' + (rd.left.length ? '' : ' disabled') + '>▶ ไล่รอบ ' + rd.n + ' ต่อ (เหลือ ' + rd.left.length + ')</button>';
    h += '<div class="dim small">ไล่ทีละข้อตามโน้ต ข้อที่ทวนรอบนี้แล้วจะไม่วนกลับมาจนกว่าจะครบทุกข้อ</div>';
    h += '<div class="row btns"><button class="ghost" id="due">ทวนตามนัด (' + buildQueue(id, false).length + ')</button></div>';
    h += '<div class="row btns"><button class="ghost" id="cram">🔀 สุ่มทั้งวิชา</button><button class="ghost" id="cram3">★ เฉพาะดาว</button></div>';
    h += '<div class="legend dim small">วงกลมขึ้นเมื่อเริ่มทวนข้อนั้นแล้ว 6 วง = ขั้นความจำ ตอบได้ทึบเพิ่มทีละวง แอปเว้นนานขึ้นก่อนถามซ้ำ (1, 2, 4, 8, 16, 30 วัน) · ถึงวงที่ 4 (ขอบสว่าง) = จำแม่น</div>';
    var lastSec = null;
    subjCards(id).forEach(function (c) {
      if (c.sec !== lastSec) { h += '<h3>' + esc(c.sec || 'ทั่วไป') + '</h3>'; lastSec = c.sec; }
      var r = reviews(c.id), cls = !r ? ' unseen' : r < rd.n ? ' oldround' : ' seenrd';
      h += '<div class="clist' + cls + '" data-card="' + c.id + '"><div class="row"><span class="tag">' + typeLabel(c.t) + '</span>' + stars(c.st) + boxDots(c) + '</div><div>' + esc(c.q) + '</div>' + seenTag(c, rd.n) + (c.w ? '<div class="warn">⚠️ ยังไม่ชัวร์</div>' : '') + '</div>';
    });
    if (!o.total) h += '<div class="dim">ยังไม่มีการ์ด</div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', home);
    bind('#due', function () { startSession(buildQueue(id, false), s.code); });
    bind('#round', function () { startSession(roundQueue(id), s.code + ' · รอบ ' + rd.n, function () { subject(id); }, { subj: id, n: rd.n }); });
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
  function cardTop(c) { return '<div class="row"><span class="tag">' + SUBJ[c.s].code + ' · ' + typeLabel(c.t) + '</span>' + stars(c.st) + '</div><div class="row"><span class="sec">' + esc(c.sec) + '</span>' + seenTag(c, 0) + '</div>' + warnTag(c); }
  function answerList(c) {
    if (c.t === 'num' || c.t === 'word') return '<div class="ans">' + esc(c.a) + '</div>';
    return '<ol class="els">' + c.e.map(function (e) { return '<li>' + esc(e.text) + '</li>'; }).join('') + '</ol>';
  }

  /* ---------- SESSION ---------- */
  var Q, qi, label, done, after, redo, RM;
  function startSession(queue, lbl, afterFn, roundMode) {
    Q = queue.slice(); qi = 0; label = lbl; after = afterFn || home; redo = {}; done = { good: 0, ok: 0, again: 0 }; RM = roundMode || null;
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
      if (r === 'again' && !redo[c.id] && !RM) { redo[c.id] = 1; Q.push(c); }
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
    if (label.indexOf('แผนวันนี้') === 0 && S.plan) {
      var pl = planLeft().length;
      h += '<div class="rbox">' + (pl ? '📋 แผนวันนี้เหลืออีก ' + pl + ' ข้อ' : '✓ เสร็จแผนวันนี้แล้ว! อยากทำต่อกด "ทำเกิน" ได้ที่หน้าแรก') + '</div>';
    }
    if (RM) {
      var rd = roundInfo(RM.subj);
      h += '<div class="rbox">' + (rd.n > RM.n ? '🎉 ครบรอบ ' + RM.n + ' แล้ว! ทวนครบทุกข้อของ ' + SUBJ[RM.subj].code + ' · ต่อไปเป็นรอบ ' + rd.n
        : '🔁 รอบ ' + RM.n + ' · ทวนแล้ว ' + rd.done + '/' + rd.total + ' · เหลืออีก ' + rd.left.length + ' ข้อ') + '</div>';
    }
    h += '<div class="streak">🔥 ' + S.streak.n + ' วันติด</div>';
    h += '<button class="primary" id="back">' + (RM ? 'กลับหน้าวิชา' : 'กลับหน้าแรก') + ' ↵</button>';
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
