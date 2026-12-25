/* NITI//LAW · law review for Sam (iOS 12 safe: ES2017, no optional chaining) */
(function () {
  'use strict';
  var KEY = 'niti-v1';
  var DAY = 86400000;
  var BOX_DAYS = [0, 1, 2, 4, 8, 16, 30];
  var MASTER_BOX = 4;

  /* ---------- parse cards ---------- */
  function hash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; } return (h >>> 0).toString(36); }
  var CARDS = [], BY_ID = {}, SUBJ = {}, EXS = [];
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
        cur = { s: subj, sec: sec, t: head[0], st: 0, w: false, q: q, e: [], a: '', notes: [], hint: '', x: [], o: order++ };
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
      else if (c === '&') { delete BY_ID[cur.id]; cur.id = subj + '-' + hash(cur.t + '|' + rest); BY_ID[cur.id] = cur; }
      else if (c === '%') {
        var t = line.slice(1).trim(), x = { y: true, inv: false, s: '', qq: '', r: '', ei: cur.e.length - 1, c: cur };
        if (t.charAt(0) === '?') { x.inv = true; t = t.slice(1).trim(); }
        x.y = t.charAt(0) !== '-'; t = t.slice(1);
        var ar = t.indexOf('=>'); if (ar > -1) { x.r = t.slice(ar + 2).trim(); t = t.slice(0, ar); }
        var qm = t.indexOf('??'); if (qm > -1) { x.qq = t.slice(qm + 2).trim(); t = t.slice(0, qm); }
        x.s = t.trim(); cur.x.push(x); EXS.push(x);
      }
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
    if (!S.u) S.u = {};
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
    var x = st(card.id) || { b: 0, n: 0, r: 0, l: 0, f: Date.now() };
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
  /* 1-3 also work when the keyboard is set to Thai (number row gives ๅ / -) or sends only a keyCode */
  var THAI_NUM = { '\u0e45': '1', '/': '2', '-': '3', '\u0e20': '4' };
  function numKey(e) {
    var k = e.key || '';
    if (/^[0-9]$/.test(k)) return k;
    if (THAI_NUM[k]) return THAI_NUM[k];
    var c = e.keyCode || e.which || 0;
    if (c >= 49 && c <= 57) return String(c - 48);
    if (c >= 97 && c <= 105) return String(c - 96);
    return '';
  }

  /* ---------- UNITS (ข้อ / ภาค): the unit Esther studies in ---------- */
  var UNITS = [], UNIT_BY = {}, UNIT_OF = {};
  (function () {
    var groups = [], gi = {};
    CARDS.forEach(function (c) { var k = c.s + '|' + c.sec; if (!(k in gi)) { gi[k] = groups.length; groups.push({ s: c.s, sec: c.sec, cards: [] }); } groups[gi[k]].cards.push(c); });
    groups.forEach(function (g) {
      var n = g.cards.length, p = n <= 20 ? 1 : Math.ceil(n / 15), size = Math.ceil(n / p), i, sc = (window.STORY || {})[g.s + '|' + g.sec] || [];
      for (i = 0; i < p; i++) {
        var u = { id: g.s + '|' + g.sec + '|' + i, s: g.s, sec: g.sec, part: i, parts: p, cards: g.cards.slice(i * size, (i + 1) * size) };
        u.name = (g.sec || 'ทั่วไป') + (p > 1 ? ' · ภาค ' + (i + 1) + '/' + p : '');
        u.short = (/^ข้อ \d+/.test(g.sec) ? g.sec.match(/^ข้อ \d+/)[0] : (g.sec || 'ทั่วไป').split(' ')[0]) + (p > 1 ? '.' + (i + 1) : '');
        u.story = sc[i] || null;
        UNITS.push(u); UNIT_BY[u.id] = u; u.cards.forEach(function (c) { UNIT_OF[c.id] = u; });
      }
    });
  })();
  function uinfo(u) {
    var r = S.u[u.id] || {}, pool = u.cards.filter(inPool), seen = 0, mast = 0, due = 0, nowT = Date.now();
    pool.forEach(function (c) { var x = st(c.id); if (x) { seen++; if (x.b >= MASTER_BOX) mast++; if (x.n <= nowT) due++; } });
    var stt = !seen ? 'none' : (mast === pool.length ? 'master' : 'seen');
    var last = r.last || 0;
    pool.forEach(function (c) { var x = st(c.id); if (x && x.seen > last) last = x.seen; });
    var days = last ? Math.floor((startOfToday() - new Date(last).setHours(0, 0, 0, 0)) / DAY) : null;
    return { pool: pool, seen: seen, mast: mast, due: due, state: stt, last: last, days: days, score: r.score, n: r.n || 0 };
  }
  function uweight(u) {
    var s = SUBJ[u.s]; if (!active(s)) return 0;
    var i = uinfo(u); if (!i.pool.length) return 0;
    var d = daysLeft(s), ef = d === null ? 1 : d <= 21 ? 2 : d <= 60 ? 1.3 : 1;
    var w = (i.state === 'none' ? 3 : 1) + Math.min(i.days === null ? 7 : i.days, 14) * 0.4 + (1 - (i.score === undefined ? 0.5 : i.score)) * 3 + Math.min(i.due, 15) * 0.3;
    if (i.state === 'master' && !i.due) w *= 0.4;
    if (i.days === 0) w *= 0.3;                       /* already done today: less likely */
    return w * ef;
  }
  function drawUnit(sid) {
    var list = UNITS.filter(function (u) { return !sid || u.s === sid; }), tot = 0, ws = list.map(function (u) { var w = uweight(u); tot += w; return w; });
    if (!tot) return null;
    var r = Math.random() * tot, i;
    for (i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function suggestSubjects() {
    return SUBJECTS.filter(function (s) { return active(s); }).map(function (s) {
      var w = 0; UNITS.forEach(function (u) { if (u.s === s.id) w += uweight(u); }); return { s: s, w: w };
    }).filter(function (k) { return k.w > 0; }).sort(function (a, b) { return b.w - a.w; }).slice(0, 2).map(function (k) { return k.s; });
  }
  /* pace: cards first learned in this subject over the last 14 days */
  function pace(sid) {
    var rem = freshCards(sid).length, since = Date.now() - 14 * DAY, cnt = 0, first = Date.now();
    CARDS.forEach(function (c) { if (sid && c.s !== sid) return; var x = st(c.id); if (x && x.f && x.f >= since) { cnt++; if (x.f < first) first = x.f; } });
    var span = Math.max(3, Math.min(14, Math.ceil((Date.now() - first) / DAY) + 1));
    var rate = cnt ? cnt / span : 0, T = targets();
    var fin = rem === 0 ? startOfToday() : rate ? finishAt(rem, rate) : 0;
    var tone = rem === 0 ? 'good' : !fin ? 'none' : !T ? 'good' : fin <= T.goal ? 'good' : fin <= T.deadline ? 'mid' : 'bad';
    var need = T && rem ? Math.ceil(rem / Math.max(1, Math.round((T.goal - startOfToday()) / DAY) + 1)) : 0;
    return { rem: rem, rate: rate, fin: fin, tone: tone, need: need, T: T };
  }
  function paceLine(p, short) {
    if (!p.rem) return '<span class="pace good">✓ เรียนครบทุกใบแล้ว เหลือแค่ทวน</span>';
    if (!p.fin) return '<span class="pace none">ยังไม่มี pace · เหลือ ' + p.rem + ' ใบ' + (p.need ? ' · ให้ทันเป้าต้องราววันละ ' + p.need : '') + '</span>';
    return '<span class="pace ' + p.tone + '">' + (short ? '' : 'pace นี้ ') + 'จบ ' + thDate(p.fin) + ' · เหลือ ' + p.rem + ' ใบ' +
      (p.tone === 'good' ? ' 😌' : p.tone === 'mid' ? ' · ทันเส้นตาย' : ' · ช้ากว่าเส้นตาย') + '</span>';
  }
  function uchip(u) {
    var i = uinfo(u);
    return '<button class="uchip ' + i.state + '" data-unit="' + esc(u.id) + '"><b>' + esc(u.short) + '</b><span>' +
      (i.state === 'none' ? 'ใหม่' : i.days === 0 ? 'วันนี้' : i.days + ' วัน') + (i.due ? ' · ⏱' + i.due : '') + '</span></button>';
  }
  function inCastle() { try { return !!localStorage.getItem('oracle-castle'); } catch (e) { return false; } }
  function petMini() {
    if (!window.OW) return '';
    var w = OW.state(), p = w.pet, hp = '';
    for (var i = 0; i < w.HP_MAX; i++) hp += i < p.hp ? '🩸' : '·';
    return '<button class="petmini ' + w.mood + '" id="pet"><span class="pface">' + petFace(w) + '</span><span><b>' + esc(p.nick || p.name || 'อาเธอร์') + '</b> ' + hp +
      '<br><small>🪙 ' + w.coins + ' · 🔥 ' + w.streak.n + ' วัน' + (w.mood === 'sad' || w.mood === 'sleep' ? ' · หิวแล้ว!' : '') + '</small></span></button>';
  }

  /* ---------- TODAY: a fixed list made once each morning ---------- */
  function dueAll() {
    var nowT = Date.now();
    return CARDS.filter(function (c) { var x = st(c.id); return active(SUBJ[c.s]) && inPool(c) && x && x.n <= nowT; }).sort(examOrder);
  }
  function doneToday(u) { var r = S.u[u.id]; return !!(r && r.last && dayKey(r.last) === today()); }
  function todayPlan() {
    var t = today();
    if (S.today && S.today.d === t && S.today.ids.every(function (id) { return UNIT_BY[id]; })) return S.today;
    var T = targets(), order = UNITS.filter(function (u) { return active(SUBJ[u.s]) && uinfo(u).pool.length; })
      .sort(function (a, b) { return (SUBJ[a.s].examTs || 9e15) - (SUBJ[b.s].examTs || 9e15); });
    var fresh = order.filter(function (u) { var i = uinfo(u); return i.seen < i.pool.length; });   /* has cards never learned */
    var days = T ? Math.max(1, Math.round(((T.useGoal ? T.goal : T.deadline) - startOfToday()) / DAY) + 1) : 30;
    var k = fresh.length ? Math.min(fresh.length, Math.ceil(fresh.length / days)) : 0, ids = [];
    fresh.slice(0, k).forEach(function (u) { ids.push(u.id); });
    if (!ids.length) {   /* everything started: take the unit that needs it most */
      var best = order.slice().sort(function (a, b) { return uweight(b) - uweight(a); })[0];
      if (best) ids.push(best.id);
    }
    S.today = { d: t, ids: ids, k: k, left: fresh.length, days: days }; save();
    return S.today;
  }
  function todayBox() {
    var P = todayPlan(), due = dueAll(), T = targets(), all = true, h = '<div class="pbox today"><div class="row"><b>📋 วันนี้ทำอะไรดี</b></div>';
    if (due.length) { all = false; h += '<button class="titem" id="tdue"><span>⏱</span><span><b>ทวนใบที่ถึงรอบ ' + due.length + ' ใบ</b><br><small>ทุกวิชารวมกัน ตามระยะ 1 2 4 8 16 30 วัน</small></span></button>'; }
    else h += '<div class="titem ok"><span>✓</span><span>ไม่มีใบถึงรอบแล้ววันนี้</span></div>';
    P.ids.forEach(function (id) {
      var u = UNIT_BY[id], i = uinfo(u), ok = doneToday(u); if (!ok) all = false;
      h += '<button class="titem' + (ok ? ' ok' : '') + '" data-unit="' + esc(id) + '"><span>' + (ok ? '✓' : i.seen < i.pool.length ? '🌱' : '🔁') + '</span><span><b>' +
        SUBJ[u.s].code + ' ' + esc(u.name) + '</b><br><small>' + (ok ? 'ทำแล้ววันนี้ · ' : i.seen === 0 ? 'ข้อใหม่ · ' : i.seen < i.pool.length ? 'เรียนต่อให้ครบ เหลือใบใหม่ ' + (i.pool.length - i.seen) + ' · ' : 'เก็บข้อที่ยังไม่แน่น · ') + i.pool.length + ' ใบ</small></span></button>';
    });
    if (P.k) h += '<div class="small dim">ข้อใหม่วันละ ' + P.k + ' ข้อ จะเรียนครบ ' + P.left + ' ข้อที่เหลือทัน' + (T ? ' ' + thDate(T.useGoal ? T.goal : T.deadline) : '') + '</div>';
    h += all ? '<div class="small">ครบแล้ว 🎉 พอแค่นี้ก็ได้ หรือจับฉลากทำเพิ่มข้างล่าง</div>' : '';
    return h + '</div>';
  }

  /* ---------- HOME ---------- */
  function home() {
    rollDay(); onKey = null;
    var h = head('NITI//LAW', null);
    if (inCastle()) h += '<button class="ghost castlebtn" id="castle">🏰 กลับปราสาท</button>';   /* Arthur lives with Treasure Hunting now; NITI stays study-only */
    var sug = suggestSubjects(), P = pace(null);
    h += todayBox();
    h += '<div class="pbox new"><div class="row"><b>🎲 อยากทำเพิ่ม? จับฉลาก</b></div>' +
      '<div class="small">แอปสุ่มให้ 1 ข้อ (หนึ่งหัวข้อในวิชา ราว 10 ถึง 15 ใบ) ข้อที่ห่างนาน ใกล้สอบ หรือยังไม่เริ่ม จะออกบ่อยกว่า' + (sug.length ? ' · ตอนนี้ควรเป็น <b>' + sug.map(function (s) { return s.code; }).join(' · ') + '</b>' : '') + '</div>' +
      '<button class="ghost" id="draw">🎲 จับฉลาก 1 ข้อ</button>' +
      (sug.length ? '<div class="row btns">' + sug.map(function (s) { return '<button class="ghost" data-draw="' + s.id + '">🎲 ' + s.code + '</button>'; }).join('') + '</div>' : '') + '</div>';
    h += '<div class="pbox rev"><div class="row"><b>🌱 เนื้อหาใหม่ทั้งหมด</b></div><div class="small">' + paceLine(P) + '</div>' +
      (P.T ? '<div class="small dim">เป้า ' + thDate(P.T.goal) + ' · เส้นตาย ' + thDate(P.T.deadline) + ' (40 วันก่อนสอบแรก ' + thDate(P.T.first) + ')</div>' : '') + '</div>';
    h += '<h3>ตารางข้อ · เรียงตามวันสอบ</h3><div class="legend small"><span class="uchip none mini"></span> ยังไม่เริ่ม <span class="uchip seen mini"></span> กำลังฝึก <span class="uchip master mini"></span> แม่นแล้ว · ตัวเลข = ไม่ได้แตะกี่วัน · ⏱ = ใบถึงรอบ</div>';
    SUBJECTS.slice().sort(function (a, b) { return (a.examTs || 9e15) - (b.examTs || 9e15); }).forEach(function (s) {
      var d = daysLeft(s);
      var dl = d === null ? '<span class="dim">ยังไม่มีวันสอบ</span>' : d < 0 ? '<span class="dim">สอบแล้ว</span>' : d === 0 ? '<b class="hot">สอบวันนี้!</b>' : (d <= 14 ? '<b class="hot">สอบอีก ' + d + ' วัน</b>' : 'สอบอีก ' + d + ' วัน');
      h += '<div class="subj grid"><div class="row" data-subj="' + s.id + '"><b>' + s.code + ' ›</b><span>' + dl + '</span></div>' +
        '<div class="sname">' + esc(s.name) + '</div><div class="small">' + paceLine(pace(s.id), true) + '</div>' +
        '<div class="ugrid">' + UNITS.filter(function (u) { return u.s === s.id; }).map(uchip).join('') + '</div></div>';
    });
    h += '<div class="settings">' +
      '<label class="tog"><input type="checkbox" id="think"' + (S.set.think ? ' checked' : '') + '> 🧠 โหมดคิดในหัว (ไม่ต้องพิมพ์)</label>' +
      '<label class="tog"><input type="checkbox" id="warn"' + (S.set.warn ? ' checked' : '') + '> ⚠️ รวมใบที่ยังไม่ชัวร์</label>' +
      '<div class="row"><button class="ghost" id="bk">💾 สำรองความจำ</button><button class="ghost" id="rs">♻️ กู้คืน</button></div>' +
      '<div class="dim small">' + CARDS.length + ' ใบ · ' + UNITS.length + ' ข้อ/ภาค · ข้อมูลอยู่ในเครื่องนี้ ใช้ได้ไม่ต้องมีเน็ต</div></div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    var go = function (sid) { var u = drawUnit(sid); if (u) unitPage(u.id, true); };
    bind('#draw', function () { go(null); });
    each('[data-draw]', function (el) { el.onclick = function () { go(el.getAttribute('data-draw')); }; });
    each('[data-unit]', function (el) { el.onclick = function () { unitPage(el.getAttribute('data-unit')); }; });
    each('[data-subj]', function (el) { el.onclick = function () { subject(el.getAttribute('data-subj')); }; });
    bind('#tdue', function () { startSession(dueAll(), 'ทวนใบที่ถึงรอบ', home); });
    bind('#castle', function () { location.href = '../castle/'; });
    bind('#think', function (e) { S.set.think = e.target.checked; save(); }, 'onchange');
    bind('#warn', function (e) { S.set.warn = e.target.checked; save(); home(); }, 'onchange');
    bind('#bk', backup); bind('#rs', restore);
    onKey = function (e) { if (e.key === 'Enter') { var f = V.querySelector('.titem:not(.ok)'); if (f) f.onclick(); else go(null); } };
  }

  /* ---------- UNIT page + session ---------- */
  function sceneHtml(sc) {
    return '<div class="scene">' + sc.map(function (l) {
      var who = l[0], ic = (window.CAST || {})[who] || '•';
      return who === 'ซอย' ? '<div class="nar">' + ic + ' ' + esc(l[1]) + '</div>' : '<div class="say"><span class="who">' + ic + ' ' + esc(who) + '</span>' + esc(l[1]) + '</div>';
    }).join('') + '</div>';
  }
  function unitPage(uid, drawn) {
    onKey = null;
    var u = UNIT_BY[uid], s = SUBJ[u.s], i = uinfo(u);
    var h = head(s.code, 'home');
    if (drawn) h += '<div class="drawn">🎲 จับได้ข้อนี้</div>';
    h += '<div class="sname big2">' + esc(u.name) + '</div><div class="dim small">' + esc(s.name) + '</div>';
    h += '<div class="rbox small">' + i.pool.length + ' ใบ · เริ่มแล้ว ' + i.seen + ' · แม่นแล้ว ' + i.mast + (i.due ? ' · ถึงรอบ ' + i.due : '') +
      (i.score !== undefined ? '<br>ครั้งล่าสุดโดน ' + Math.round(i.score * 100) + '%' : '') + (i.days !== null ? ' · ไม่ได้แตะ ' + (i.days === 0 ? 'วันนี้ทำแล้ว' : i.days + ' วัน') : ' · ยังไม่เคยทำ') + '</div>';
    if (u.story) h += '<details class="ex scn"' + (!(S.u[u.id] && S.u[u.id].story) ? ' open' : '') + '><summary>📖 ฉากเปิดในซอยคาฟคา</summary>' + sceneHtml(u.story) + '</details>';
    h += '<button class="primary" id="go">▶ ทวนทั้งข้อนี้ (' + i.pool.length + ' ใบ) ↵</button>';
    h += '<div class="dim small">ใบที่แม่นแล้วและยังไม่ถึงรอบ จะถามแบบคิดในหัว เร็วขึ้น</div>';
    h += '<div class="row btns">' + (drawn ? '<button class="ghost" id="redraw">🎲 จับใหม่</button>' : '') + '<button class="ghost" id="subj">หน้าวิชา ' + s.code + '</button></div>';
    h += '<h3>ใบในข้อนี้</h3>' + i.pool.map(function (c) { return '<div class="clist' + (reviews(c.id) ? '' : ' unseen') + '" data-card="' + c.id + '"><div class="row"><span class="tag">' + typeLabel(c.t) + '</span>' + stars(c.st) + boxDots(c) + '</div><div>' + esc(c.q) + '</div>' + seenTag(c, 0) + '</div>'; }).join('');
    V.innerHTML = h; window.scrollTo(0, 0);
    var start = function () { startUnit(u); };
    bind('[data-go]', home);
    bind('#go', start);
    bind('#redraw', function () { var n = drawUnit(null); if (n) unitPage(n.id, true); });
    bind('#subj', function () { subject(u.s); });
    each('[data-card]', function (el) { el.onclick = function () { readCard(BY_ID[el.getAttribute('data-card')], function () { unitPage(uid, drawn); }); }; });
    onKey = function (e) { if (e.key === 'Enter') start(); };
  }
  function startUnit(u) {
    if (!S.u[u.id]) S.u[u.id] = {};
    S.u[u.id].story = 1; save();
    var nowT = Date.now(), q = u.cards.filter(inPool);
    q.forEach(function (c) { var x = st(c.id); c._quick = !!(x && x.b >= MASTER_BOX && x.n > nowT); });
    startSession(q, SUBJ[u.s].code + ' · ' + u.name, function () { unitPage(u.id); }, null, u);
  }
  function unitDone(u) {
    var t = done.good + done.ok + done.again, sc = t ? (done.good + done.ok * 0.5) / t : 0;
    var r = S.u[u.id] || (S.u[u.id] = {});
    r.score = Math.round(sc * 100) / 100; r.last = Date.now(); r.n = (r.n || 0) + 1; save();
    return { score: sc, coins: window.OW ? OW.earn('niti', 10, 'จบ ' + SUBJ[u.s].code + ' ' + u.short) : 0 };
  }

  /* ---------- PET ROOM (น้องแวมไพร์ · ใช้กระเป๋ากลางร่วมกับทุกแอป) ---------- */
  var MOODS_TH = { happy: 'มีความสุข', ok: 'เฉย ๆ', sad: 'หิวและเหงา', sleep: 'หลับอยู่ในโลง', miss: 'คิดถึงเอส', tipsy: 'มึน ๆ', perky: 'ตาสว่าง', calm: 'ใจสงบ', cozy: 'อุ่นใจ', party: 'ครึกครื้น', full: 'อิ่มเอม' };
  function petFace(w) {
    var base = { happy: '🧛\u200d♂️', ok: '🧛\u200d♂️', sad: '🥺', sleep: '⚰️' }[w.mood] || '🧛\u200d♂️';
    var fit = w.outfit.map(function (id) { var it = OW.SHOP.filter(function (x) { return x.id === id; })[0]; return it ? it.icon : ''; }).join('');
    return base + fit;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function pn(t) { var w = window.OW ? OW.state() : null; return String(t).replace(/\{n\}/g, (w && (w.pet.nick || w.pet.name)) || 'น้อง'); }
  function petReply(topic) { return pn(petReply0(topic)); }
  function petReply0(topic) {
    var w = OW.state(), m = w.mood, L = window.PET_LINES || {};
    if (topic === 'hungry') return m === 'sleep' ? pick(L.sleep) : m === 'sad' ? pick(L.sad) : m === 'ok' ? 'เลือดเหลือ ' + w.pet.hp + ' หยด ' + pick(L.ok) : pick(L.happy);
    if (topic === 'study') { var sg = suggestSubjects(); return sg.length ? 'วันนี้ลอง ' + sg.map(function (s) { return s.code; }).join(' หรือ ') + ' ดีไหม จับฉลากสักข้อ เดี๋ยว{n}รอเหรียญ 🪙' : 'วันนี้ไม่มีอะไรค้าง พักได้เลย'; }
    if (topic === 'story') return pick(L.story);
    if (topic === 'me') return pick(L.me || L.happy);
    if (topic === 'study_done') return pick(L.study);
    return pick(L[m] || L.ok);
  }
  var PQ = null;   /* pending law question from the pet */
  function petRoom(msg) {
    onKey = null;
    if (!window.OW) { home(); return; }
    var w = OW.state(), p = w.pet, hp = '';
    for (var i = 0; i < w.HP_MAX; i++) hp += '<i class="' + (i < p.hp ? 'on' : '') + '"></i>';
    var h = head('ปราสาทอาเธอร์', 'home');
    h += '<div class="castle ' + w.mood + '"><div class="pbig">' + petFace(w) + '</div>' +
      '<div class="pname">' + esc(p.name || 'น้องแวมไพร์') + '</div><div class="hp">' + hp + '</div>' +
      '<div class="small">' + (w.pet.nick ? esc(w.pet.nick) + ' · ' : '') + (MOODS_TH[w.mood] || 'เฉย ๆ') + ' · 🪙 ' + w.coins + ' เหรียญ · 🔥 ' + w.streak.n + ' วัน (best ' + w.streak.best + ')</div>' +
      '<div class="decor">' + w.decor.map(function (id) { var it = OW.SHOP.filter(function (x) { return x.id === id; })[0]; return it ? it.icon : ''; }).join(' ') + '</div></div>';
    if (!p.name) h += '<div class="rbox">ตั้งชื่อน้องก่อนนะ<input id="pn" type="text" maxlength="20" placeholder="ชื่อน้องแวมไพร์"><button class="primary" id="setn">ตั้งชื่อ</button></div>';
    if (msg) h += '<div class="you good">' + esc(msg) + '</div>';
    /* chat */
    var chat = p.chat.slice(-8);
    if (!chat.length) chat = [['pet', pn((window.PET_LINES || {}).hello || 'สวัสดีครับ'), Date.now()]];
    h += '<div class="chat">' + chat.map(function (m) { return '<div class="bub ' + (m[0] === 'me' ? 'me' : 'pet') + '">' + esc(m[1]) + '</div>'; }).join('') + '</div>';
    if (PQ) h += '<div class="row btns"><button class="r good" id="qy">✓ ใช่ / เข้า</button><button class="r again" id="qn">✗ ไม่ / ไม่เข้า</button></div>';
    else h += '<div class="chips"><button class="ghost small" data-t="hungry">หิวไหม</button><button class="ghost small" data-t="study">วันนี้เรียนอะไรดี</button><button class="ghost small" data-t="story">เล่าเรื่องในซอยหน่อย</button><button class="ghost small" data-t="me">เล่าเรื่องตัวเองหน่อย</button><button class="ghost small" data-t="quiz">ถามกฎหมายหน่อย</button></div>';
    /* inventory */
    var inv = OW.SHOP.filter(function (it) { return w.inv[it.id] > 0 && it.use; });
    h += '<h3>ของในกระเป๋า</h3>' + (inv.length ? inv.map(function (it) { return '<div class="row item"><span>' + it.icon + ' ' + it.name + ' ×' + w.inv[it.id] + '</span><button class="ghost small" data-use="' + it.id + '">' + (it.hp ? 'ป้อน' : 'ให้') + '</button></div>'; }).join('') : '<div class="dim small">ยังว่างอยู่ ซื้อถุงเลือดจากร้านข้างล่างได้</div>');
    h += '<h3>ร้านค้า</h3>' + OW.SHOP.map(function (it) {
      var own = (it.decor || it.outfit) && (w.decor.indexOf(it.id) > -1 || w.outfit.indexOf(it.id) > -1);
      return '<div class="row item"><span>' + it.icon + ' ' + it.name + (it.note ? ' (' + it.note + ')' : it.outfit ? ' (ชุด)' : ' (แต่งปราสาท)') + '</span>' +
        (own ? '<span class="dim small">มีแล้ว</span>' : '<button class="ghost small" data-buy="' + it.id + '"' + (w.coins < it.price ? ' disabled' : '') + '>🪙 ' + it.price + '</button>') + '</div>';
    }).join('');
    h += '<div class="dim small">ได้เหรียญจาก NITI มากสุด (ทวนใบละ 1 ถึง 3 · จบข้อ +10 · ทดสอบสถานการณ์) · แอปอื่นในเว็บนี้ต่อเข้ามาได้ภายหลัง · อาเธอร์หิว เลือดลดทีละหยดทุก 6 ชั่วโมง (ไม่ตาย แค่หลับ) · streak พักได้สัปดาห์ละวัน</div>';
    if (w.log.length) h += '<div class="dim small">ล่าสุด: ' + w.log.slice(0, 4).map(function (l) { return '+' + l.n + ' ' + esc(l.why); }).join(' · ') + '</div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', home);
    bind('#setn', function () { var v = V.querySelector('#pn').value.trim(); if (v) { OW.setName(v); OW.say('pet', 'ชื่อ ' + v + ' เหรอครับ ชอบมาก! 🦇'); } petRoom(); });
    each('[data-t]', function (el) {
      el.onclick = function () {
        var t = el.getAttribute('data-t');
        OW.say('me', el.textContent);
        if (t === 'quiz') {
          var pool = EXS.filter(function (x) { return inPool(x.c) && active(SUBJ[x.c.s]); });
          if (pool.length) { PQ = pick(pool); OW.say('pet', SUBJ[PQ.c.s].code + ' · ' + PQ.s + ' · ' + (PQ.qq || 'เข้าหลักข้อนี้ไหม')); }
          else OW.say('pet', 'ยังไม่มีตุ๊กตาให้ถามเลย');
        } else OW.say('pet', petReply(t));
        petRoom();
      };
    });
    var answer = function (y) {
      var x = PQ; PQ = null; OW.say('me', y ? 'ใช่ / เข้า' : 'ไม่ / ไม่เข้า');
      var ok = y === x.y, got = OW.earn('niti', ok ? 2 : 1, 'น้องถามกฎหมาย');
      OW.say('pet', (ok ? 'ถูก! ' : 'ไม่ใช่น้า ') + x.r + ' (+' + got + ' 🪙)');
      petRoom();
    };
    bind('#qy', function () { answer(true); }); bind('#qn', function () { answer(false); });
    each('[data-buy]', function (el) { el.onclick = function () { var id = el.getAttribute('data-buy'); if (OW.buy(id)) { var it = OW.SHOP.filter(function (x) { return x.id === id; })[0]; petRoom('ซื้อ ' + it.icon + ' ' + it.name + ' แล้ว'); } }; });
    each('[data-use]', function (el) { el.onclick = function () { if (OW.use(el.getAttribute('data-use'))) OW.say('pet', pn(pick((window.PET_LINES || {}).fed || ['หม่ำ!']))); petRoom(); }; });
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
    h += '<div class="small">' + paceLine(pace(id)) + '</div>';
    h += '<div class="ugrid">' + UNITS.filter(function (u) { return u.s === id; }).map(uchip).join('') + '</div>';
    h += '<button class="primary" id="drawS">🎲 จับฉลากข้อในวิชานี้</button>';
    var rd = roundInfo(id), rp = rd.total ? Math.round(rd.done / rd.total * 100) : 0;
    h += '<button class="ghost ovbtn" id="ov">🗺 ภาพรวมทั้งวิชา (mindmap)</button>';
    h += '<div class="rbox"><div class="row"><b>🔁 รอบที่ ' + rd.n + '</b><span>ทวนแล้ว ' + rd.done + '/' + rd.total + '</span></div>' +
      '<div class="bar rbar"><i style="width:' + rp + '%"></i></div>' +
      '<div class="small">' + (rd.left.length ? 'เหลืออีก <b>' + rd.left.length + '</b> ข้อ ถึงจะครบรอบ ' + rd.n : 'ครบทุกข้อแล้ว ✓') +
      ' · ยังไม่เคยลองเลย ' + (rd.total - rd.ever) + ' ข้อ</div></div>';
    h += '<button class="ghost" id="round"' + (rd.left.length ? '' : ' disabled') + '>▶ ไล่รอบ ' + rd.n + ' ต่อ (เหลือ ' + rd.left.length + ')</button>';
    h += '<div class="dim small">ไล่ทีละข้อตามโน้ต ข้อที่ทวนรอบนี้แล้วจะไม่วนกลับมาจนกว่าจะครบทุกข้อ</div>';
    h += '<div class="row btns"><button class="ghost" id="due">ทวนตามนัด (' + buildQueue(id, false).length + ')</button></div>';
    h += '<div class="row btns"><button class="ghost" id="cram">🔀 สุ่มทั้งวิชา</button><button class="ghost" id="cram3">★ เฉพาะดาว</button></div>';
    var nsc = scenarios(id).length;
    if (nsc) h += '<button class="ghost ovbtn" id="scn">🎭 ทดสอบสถานการณ์ (' + nsc + ' เหตุการณ์)</button><div class="dim small">ถามว่าเหตุการณ์นี้เข้าหลักไหม ผลคืออะไร เพราะอะไร ไม่นับเข้ารอบทวน</div>';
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
    bind('#ov', function () { overview(id); });
    bind('#scn', function () { scenarioQuiz(id); });
    bind('#drawS', function () { var u = drawUnit(id); if (u) unitPage(u.id, true); });
    each('[data-unit]', function (el) { el.onclick = function () { unitPage(el.getAttribute('data-unit')); }; });
    bind('#round', function () { startSession(roundQueue(id), s.code + ' · รอบ ' + rd.n, function () { subject(id); }, { subj: id, n: rd.n }); });
    bind('#cram', function () { startSession(buildQueue(id, true), s.code + ' · ไล่ทั้งวิชา'); });
    bind('#cram3', function () { startSession(buildQueue(id, true).filter(function (c) { return c.st > 0; }), s.code + ' · ดาว'); });
    each('[data-card]', function (el) { el.onclick = function () { readCard(BY_ID[el.getAttribute('data-card')], id); }; });
  }
  function readCard(c, back) {
    onKey = null;
    var backFn = typeof back === 'function' ? back : function () { subject(back); };
    var h = head(SUBJ[c.s].code, 'subj');
    h += cardTop(c) + '<div class="q">' + esc(c.q) + '</div>' + answerList(c, true) + notesHtml(c);
    h += '<button class="primary" id="try">✍️ ลองตอบใบนี้</button>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', backFn);
    bind('#try', function () { startSession([c], 'ใบเดียว', backFn); });
  }

  /* ---------- OVERVIEW (mindmap of the whole subject) ---------- */
  function cardState(c) { var x = st(c.id); return !x ? 'none' : x.b >= MASTER_BOX ? 'master' : 'seen'; }
  function sections(id) {
    var out = [], bySec = {};
    subjCards(id).filter(inPool).forEach(function (c) {
      var k = c.sec || 'ทั่วไป';
      if (!bySec[k]) { bySec[k] = { name: k, cards: [] }; out.push(bySec[k]); }
      bySec[k].cards.push(c);
    });
    return out;
  }
  function secQueue(cards) {
    /* cards of this ข้อ not yet reviewed in the subject's current round first, then the rest; notes order */
    var n = roundInfo(cards[0].s).n;
    var a = cards.filter(function (c) { return reviews(c.id) < n; }), b = cards.filter(function (c) { return reviews(c.id) >= n; });
    return a.concat(b);
  }
  function shortEls(c) {
    if (c.t === 'num' || c.t === 'word') return '<div class="ovans">= ' + esc(c.a) + '</div>';
    return '<ol class="ovels">' + c.e.map(function (e) { return '<li>' + esc(e.text) + '</li>'; }).join('') + '</ol>';
  }
  function overview(id, keepScroll) {
    onKey = null;
    var s = SUBJ[id], d = daysLeft(s), hide = !!S.set.ovHide, y = keepScroll ? window.pageYOffset : 0;
    var secs = sections(id), all = 0, seen = 0, mast = 0;
    secs.forEach(function (sc) { sc.cards.forEach(function (c) { all++; var k = cardState(c); if (k !== 'none') seen++; if (k === 'master') mast++; }); });
    var h = head(s.code + ' · ภาพรวม', 'subj');
    h += '<div class="sname big2">' + esc(s.name) + '</div>';
    h += '<div class="dim small">' + (d === null ? 'ยังไม่มีวันสอบ' : d < 0 ? 'สอบแล้ว' : 'สอบอีก ' + d + ' วัน') + ' · ' + secs.length + ' หัวข้อ · ' + all + ' ใบ · เริ่มแล้ว ' + seen + ' · จำแม่น ' + mast + '</div>';
    h += '<div class="legend small"><span class="sd none"></span> ยังไม่เริ่ม <span class="sd seen"></span> ทวนแล้ว <span class="sd master"></span> จำแม่น · ⏱ ถึงรอบทวน</div>';
    h += '<button class="ghost" id="ovhide">' + (hide ? '👁 แสดงคำตอบ' : '🙈 ซ่อนคำตอบ (ลองนึกเอง)') + '</button>';
    h += '<div class="tree"><div class="root">' + esc(s.code) + ' ' + esc(s.name) + '</div>';
    secs.forEach(function (sc, si) {
      var ss = 0, sm = 0, strip = '';
      sc.cards.forEach(function (c) { var k = cardState(c); if (k !== 'none') ss++; if (k === 'master') sm++; strip += '<i class="sd ' + k + '"></i>'; });
      h += '<div class="branch"><div class="bhead"><b>' + esc(sc.name) + '</b>' +
        '<div class="small">เริ่มแล้ว ' + ss + '/' + sc.cards.length + ' · จำแม่น ' + sm + '</div><div class="strip">' + strip + '</div>' +
        '<button class="ghost small" data-sec="' + si + '">▶ ทวนหัวข้อนี้ (' + sc.cards.length + ')</button></div>';
      sc.cards.forEach(function (c) {
        var k = cardState(c), x = st(c.id), due = x && x.n <= Date.now();
        h += '<div class="leaf ' + k + '" data-ov="' + c.id + '"><div class="lq"><span class="sd ' + k + '"></span>' + (due ? '⏱ ' : '') + esc(c.q) + ' ' + stars(c.st) + '</div>' +
          (hide ? '' : shortEls(c) + exBox(c.x)) + '</div>';
      });
      h += '</div>';
    });
    h += '</div>';
    V.innerHTML = h; window.scrollTo(0, y);
    var back = function () { overview(id, true); };
    bind('[data-go]', function () { subject(id); });
    bind('#ovhide', function () { S.set.ovHide = !hide; save(); overview(id, true); });
    each('[data-sec]', function (el) { el.onclick = function () { var sc = secs[+el.getAttribute('data-sec')]; startSession(secQueue(sc.cards), s.code + ' · ' + sc.name, back); }; });
    each('[data-ov]', function (el) { el.onclick = function (e) { if (e && inEx(e.target, el)) return; readCard(BY_ID[el.getAttribute('data-ov')], back); }; });
  }
  function inEx(t, stop) { while (t && t !== stop) { if (t.tagName === 'DETAILS' || t.tagName === 'SUMMARY') return true; t = t.parentNode; } return false; }

  /* ---------- SCENARIO QUIZ (ทดสอบสถานการณ์ · ไม่นับเข้ารอบทวน) ---------- */
  var SC = null;
  function scenarios(id) { return EXS.filter(function (x) { return x.c.s === id && inPool(x.c); }); }
  function scenarioQuiz(id) {
    var a = scenarios(id).slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    SC = { id: id, q: a.slice(0, 10), i: 0, ok: 0, miss: [] };
    if (!SC.q.length) { subject(id); return; }
    scAsk();
  }
  function scTop() {
    return '<div class="prog"><i style="width:' + Math.round(SC.i / SC.q.length * 100) + '%"></i></div><div class="dim small">🎭 ทดสอบสถานการณ์ · ' + (SC.i + 1) + '/' + SC.q.length + ' · ไม่นับเข้ารอบทวน</div>';
  }
  function scAsk() {
    var x = SC.q[SC.i], c = x.c;
    var h = head(SUBJ[c.s].code + ' · สถานการณ์', 'subj') + scTop();
    h += '<div class="sec">เรื่อง: ' + esc(c.q) + '</div>';
    h += '<div class="q scq">' + esc(x.s) + '</div>';
    h += '<div class="big2">' + esc(x.qq || 'เหตุการณ์นี้เข้าหลักข้อนี้ไหม') + '</div>';
    h += '<div class="dim small">คิดในหัวให้ครบก่อน: ผลคืออะไร เพราะอะไร มาตราไหน แล้วค่อยเลือก</div>';
    h += '<div class="row btns"><button class="r good" id="yes">✓ ใช่ / เข้า</button><button class="r again" id="no">✗ ไม่ / ไม่เข้า</button></div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', function () { subject(SC.id); });
    bind('#yes', function () { scReveal(true); });
    bind('#no', function () { scReveal(false); });
    onKey = function (e) { if (e.key === 'y' || e.key === '1') scReveal(true); else if (e.key === 'n' || e.key === '2') scReveal(false); };
  }
  function scReveal(ans) {
    var x = SC.q[SC.i], c = x.c, right = ans === x.y;
    if (!x._done) { x._done = true; if (right) SC.ok++; else SC.miss.push(x); if (window.OW) OW.earn('niti', right ? 2 : 1, 'ทดสอบสถานการณ์'); }
    var h = head(SUBJ[c.s].code + ' · สถานการณ์', 'subj') + scTop();
    h += '<div class="you ' + (right ? 'good' : 'bad') + '">' + (right ? '✓ ถูก' : '✗ ยังไม่ใช่') + ' · คำตอบคือ ' + (x.y ? 'ใช่ / เข้า' : 'ไม่ / ไม่เข้า') + '</div>';
    h += '<div class="q scq">' + esc(x.s) + '</div>';
    if (x.qq) h += '<div class="dim">' + esc(x.qq) + '</div>';
    h += '<div class="ans">→ ' + esc(x.r) + '</div>';
    if (x.ei > -1 && c.e[x.ei]) h += '<div class="note">หลักที่ใช้: ' + esc(c.e[x.ei].text) + '</div>';
    h += '<div class="note">การ์ด: ' + esc(c.q) + '</div>';
    if (x.inv) h += '<div class="exinv">✎ ตัวอย่างนี้พี่แต่งเอง รอเช็กกับคลิป</div>';
    h += '<div class="row btns"><button class="ghost" id="card">📖 เปิดการ์ดนี้</button><button class="primary" id="nx">' + (SC.i + 1 < SC.q.length ? 'ถัดไป ↵' : 'ดูผล ↵') + '</button></div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    var nx = function () { SC.i++; x._done = false; if (SC.i < SC.q.length) scAsk(); else scEnd(); };
    bind('[data-go]', function () { subject(SC.id); });
    bind('#card', function () { readCard(c, function () { scReveal(ans); }); });
    bind('#nx', nx);
    onKey = function (e) { if (e.key === 'Enter') nx(); };
  }
  function scEnd() {
    var id = SC.id, n = SC.q.length;
    var h = head(SUBJ[id].code + ' · สถานการณ์', 'subj');
    h += '<div class="big2">🎭 ถูก ' + SC.ok + '/' + n + '</div>';
    if (SC.miss.length) {
      h += '<div class="dim small">ข้อที่พลาด ลองเปิดการ์ดอ่านอีกรอบ</div>';
      SC.miss.forEach(function (x, k) { h += '<div class="clist" data-m="' + k + '"><div class="small dim">' + esc(x.c.q) + '</div><div>' + esc(x.s) + '</div><div class="small">→ ' + esc(x.r) + '</div></div>'; });
    } else h += '<div class="dim">ถูกหมดเลย เก่งมาก</div>';
    h += '<div class="row btns"><button class="primary" id="again">🎭 อีกชุด ↵</button><button class="ghost" id="back">กลับวิชา</button></div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    var miss = SC.miss;
    bind('[data-go]', function () { subject(id); });
    bind('#again', function () { scenarioQuiz(id); });
    bind('#back', function () { subject(id); });
    each('[data-m]', function (el) { el.onclick = function () { readCard(miss[+el.getAttribute('data-m')].c, function () { scEnd(); }); }; });
    onKey = function (e) { if (e.key === 'Enter') scenarioQuiz(id); };
  }

  function cardTop(c) { return '<div class="row"><span class="tag">' + SUBJ[c.s].code + ' · ' + typeLabel(c.t) + '</span>' + stars(c.st) + '</div><div class="row"><span class="sec">' + esc(c.sec) + '</span>' + seenTag(c, 0) + '</div>' + warnTag(c); }
  function answerList(c, ex) {
    if (c.t === 'num' || c.t === 'word') return '<div class="ans">' + esc(c.a) + '</div>' + (ex ? exBox(c.x) : '');
    return '<ol class="els">' + c.e.map(function (e, i) { return '<li>' + esc(e.text) + (ex ? exBox(exOf(c, i)) : '') + '</li>'; }).join('') + '</ol>' + (ex ? exBox(exOf(c, -1)) : '');
  }
  /* ---------- examples (ตัวอย่าง) ---------- */
  function exOf(c, ei) { return c.x.filter(function (x) { return x.ei === ei; }); }
  function exItem(x) {
    return '<div class="exi ' + (x.y ? 'y' : 'n') + '"><div>' + esc(x.s) + '</div>' + (x.qq ? '<div class="exq">' + esc(x.qq) + '</div>' : '') +
      '<div class="exr">→ ' + esc(x.r) + '</div>' + (x.inv ? '<div class="exinv">✎ พี่แต่งเอง รอเช็กกับคลิป</div>' : '') + '</div>';
  }
  function exBox(list, lbl) {
    if (!list || !list.length) return '';
    return '<details class="ex"><summary>' + (lbl || 'ตัวอย่าง') + ' (' + list.length + ')</summary>' + list.map(exItem).join('') + '</details>';
  }

  /* ---------- SESSION ---------- */
  var Q, qi, label, done, after, redo, RM, UM, coinsS, pending = null;
  function flushPending() { if (pending) { var p = pending; pending = null; try { p(); } catch (e) {} } }
  window.addEventListener('pagehide', flushPending);
  window.addEventListener('beforeunload', flushPending);
  function startSession(queue, lbl, afterFn, roundMode, unit) {
    Q = queue.slice(); qi = 0; label = lbl; after = afterFn || home; redo = {}; done = { good: 0, ok: 0, again: 0 }; RM = roundMode || null; UM = unit || null; coinsS = 0;
    if (!unit) queue.forEach(function (c) { c._quick = false; });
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
    h += '<div class="dim small">อ่านให้เข้าใจก่อน แล้วค่อยปิดตอบ' + (c.x.length ? ' · แตะ "ตัวอย่าง" ดูเคสได้' : '') + '</div>' + answerList(c, true) + notesHtml(c);
    h += '<button class="primary" id="ok">เข้าใจแล้ว ลองตอบ ↵</button>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', quit);
    var go = function () { c._learned = true; S.day.fresh++; save(); ask(c); };
    bind('#ok', go);
    onKey = function (e) { if (e.key === 'Enter') go(); };
  }

  function ask(c) {
    var think = S.set.think || !!c._quick, hint = 0, write = !think && !!S.set.write, photo = '';
    var h = head(SUBJ[c.s].code, 'quit') + progress() + cardTop(c) + '<div class="q">' + esc(c.q) + '</div>';
    if (!think) h += '<div class="modes"><button class="mode' + (write ? '' : ' on') + '" id="mtype">⌨️ พิมพ์</button><button class="mode' + (write ? ' on' : '') + '" id="mwrite">✍️ เขียนกระดาษ / ไวท์บอร์ด</button></div>';
    if (c.t === 'el' || c.t === 'case') h += '<div class="dim small">' + (c.t === 'case' ? 'ตอบผล + เหตุผล + มาตรา · ' : '') + 'มี ' + c.e.length + ' จุดที่ต้องโดน · ' + (write ? 'ตอบข้อไหนก่อนหลังก็ได้' : 'พิมพ์สั้น ๆ ด้วยคำตัวเองได้ เรียงยังไงก็ได้') + '</div>';
    h += '<div id="hintbox"></div>';
    if (write) h += '<div class="thinkbox">✍️ เขียนคำตอบลงกระดาษหรือไวท์บอร์ดให้ครบ แล้วกดเฉลย ไปติ๊กเองว่าโดนข้อไหน</div>' +
      '<label class="ghost photo" id="plab">📷 ถ่ายรูปที่เขียนไว้ดูคู่กับเฉลย (ไม่ถ่ายก็ได้)<input id="pic" type="file" accept="image/*" capture="environment"></label><div id="pv"></div>';
    else if (think) h += '<div class="thinkbox">🧠 ' + (c._quick && !S.set.think ? 'ใบนี้แม่นแล้ว ทวนเร็วในหัว แล้วกดเฉลย' : 'คิดคำตอบในหัวให้ครบ แล้วกดเฉลย') + '</div>';
    else if (c.t === 'num') h += '<input id="in" type="text" inputmode="numeric" autocomplete="off" autocorrect="off" placeholder="ตัวเลข">';
    else h += '<textarea id="in" rows="' + (c.t === 'word' ? 3 : 6) + '" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="' + (c.t === 'word' ? 'เขียนตัวบทคำต่อคำ' : 'พิมพ์สิ่งที่จำได้ ทีละบรรทัดก็ได้') + '"></textarea>';
    h += '<div class="row btns"><button class="ghost" id="hint">💡 ใบ้</button><button class="primary" id="check">' + (think ? 'เฉลย' : 'ตรวจ') + ' ⌘↵</button></div>';
    h += '<div class="row btns"><button class="ghost small" id="skip">ข้ามไปก่อน</button></div>';
    V.innerHTML = h; window.scrollTo(0, 0);
    bind('[data-go]', quit);
    var inp = V.querySelector('#in');
    if (inp) { try { inp.focus(); } catch (e) {} }
    bind('#mtype', function () { S.set.write = false; save(); ask(c); });
    bind('#mwrite', function () { S.set.write = true; save(); ask(c); });
    bind('#pic', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      try { photo = (window.URL || window.webkitURL).createObjectURL(f); } catch (x) { photo = ''; }
      if (photo) { V.querySelector('#pv').innerHTML = '<img class="snap" src="' + photo + '" alt="">'; V.querySelector('#plab').firstChild.nodeValue = '📷 ถ่ายใหม่ '; }
    }, 'onchange');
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
    var check = function () { reveal(c, inp ? inp.value : '', think || write, hint, write ? photo : null); };
    bind('#check', check);
    bind('#skip', function () { Q.push(c); qi++; next(); });
    onKey = function (e) {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || !inp || inp.tagName === 'INPUT')) { e.preventDefault(); check(); }
    };
  }

  function reveal(c, answer, think, hint, photo) {
    var wrote = photo !== null && photo !== undefined;
    var h = head(SUBJ[c.s].code, 'quit') + progress() + cardTop(c) + '<div class="q">' + esc(c.q) + '</div>';
    if (photo) h += '<div class="dim small">ที่เอสเขียน</div><img class="snap" src="' + photo + '" alt="">';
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
      h += '<div class="dim small">' + (wrote ? 'แตะข้อที่เขียนถูก ลำดับไม่สำคัญ' : think ? 'แตะข้อที่นึกออก' : 'แตะเพื่อแก้ ถ้าเครื่องตรวจพลาด (เขียนแล้วแต่คนละคำ)') + '</div>';
      h += '<ul class="check">' + c.e.map(function (e, i) { return '<li data-i="' + i + '" class="' + (marks[i] ? 'hit' : 'miss') + '"><span class="mk">' + (marks[i] ? '✓' : '✗') + '</span>' + esc(e.text) + '</li>'; }).join('') + '</ul>';
      h += '<div id="score" class="score"></div>';
    }
    h += notesHtml(c) + exBox(c.x, 'ดูตัวอย่าง');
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
    var rated = false;
    var rate = function (r) {
      if (rated) return; rated = true; pending = null;
      schedule(c, r, hint); done[r]++;
      if (window.OW) coinsS += OW.earn('niti', { good: 3, ok: 2, again: 1 }[r], 'ทวน ' + SUBJ[c.s].code);
      if (r === 'again' && !redo[c.id] && !RM && !UM) { redo[c.id] = 1; Q.push(c); }
      qi++; next();
    };
    each('[data-r]', function (b) { b.onclick = function () { rate(b.getAttribute('data-r')); }; });
    /* answer already checked: if she leaves without tapping a rating, keep the suggested one so the card still counts */
    pending = function () { if (!rated) { rated = true; schedule(c, suggest, hint); done[suggest]++; if (window.OW) OW.earn('niti', { good: 3, ok: 2, again: 1 }[suggest], 'ทวน ' + SUBJ[c.s].code); } };
    bind('[data-go]', function () { if (pending) pending(); pending = null; quit(); });
    onKey = function (e) {
      var n = numKey(e);
      if (n === '1') rate('again'); else if (n === '2') rate('ok'); else if (n === '3') rate('good');
      else if (e.key === 'Enter' || e.keyCode === 13) rate(suggest);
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
    if (UM) {
      var ud = unitDone(UM); coinsS += ud.coins;
      h += '<div class="rbox big2">' + esc(SUBJ[UM.s].code + ' ' + UM.name) + ' ✓ โดน ' + Math.round(ud.score * 100) + '%</div>';
      var nx = drawUnit(null);
      if (nx && nx.id !== UM.id) h += '<button class="ghost" id="nextu">🎲 จับข้อต่อไป (ถ้ายังไหว)</button>';
    }
    if (window.OW) { var w = OW.state(); h += '<div class="rbox">🪙 +' + coinsS + ' เหรียญ · 🔥 ' + w.streak.n + ' วัน</div>'; }
    h += '<button class="primary" id="back">' + (RM || UM ? 'กลับ' : 'กลับหน้าแรก') + ' ↵</button>';
    if (window.OW && inCastle()) h += '<button class="ghost" id="feed">🏰 กลับปราสาท</button>';
    V.innerHTML = h;
    bind('#back', after);
    bind('#nextu', function () { var n = drawUnit(null); if (n) unitPage(n.id, true); });
    bind('#feed', function () { location.href = '../castle/'; });
    onKey = function (e) { if (e.key === 'Enter') after(); };
  }
  function quit() { after(); }

  /* ---------- backup ---------- */
  function backup() {
    var code = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    V.innerHTML = head('สำรอง', 'home') + '<div class="dim">ก๊อปโค้ดนี้ไปเก็บไว้ (โน้ต หรือส่งหาตัวเอง)</div><textarea id="code" rows="8" autocorrect="off" autocapitalize="off" spellcheck="false">' + code + '</textarea><button class="primary" id="sel">📋 ก๊อปโค้ด</button><div id="cmsg" class="dim small">ถ้าปุ่มก๊อปไม่ได้ แตะค้างในช่องโค้ด แล้วเลือก Select All กับ Copy</div>';
    bind('[data-go]', home);
    bind('#sel', function () {
      /* iOS 12: a readonly box can't be copied, so select the editable box (keyboard off) and copy straight away */
      var t = V.querySelector('#code'), ok = false;
      t.value = code; t.contentEditable = true; t.readOnly = true;
      try { var r = document.createRange(); r.selectNodeContents(t); var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r); } catch (e) {}
      t.select(); t.setSelectionRange(0, code.length);
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      t.readOnly = false; t.contentEditable = 'inherit'; t.blur();
      V.querySelector('#cmsg').innerHTML = ok ? '✓ ก๊อปแล้ว ไปวางในช่องกู้คืนได้เลย' : 'ก๊อปเองไม่ได้ แตะค้างในช่องโค้ด แล้วเลือก Select All กับ Copy';
    });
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
  function restore() {
    V.innerHTML = head('กู้คืน', 'home') + '<div class="dim">วางโค้ดสำรอง แล้วกดกู้คืน ใบที่ทวนไว้ทั้งสองฝั่งจะเก็บไว้ครบ ไม่หาย</div><textarea id="code" rows="8"></textarea><button class="primary" id="go">กู้คืน</button><div id="msg"></div>';
    bind('[data-go]', home);
    bind('#go', function () {
      try {
        var o = JSON.parse(decodeURIComponent(escape(atob(V.querySelector('#code').value.trim()))));
        if (!o || !o.c) throw new Error('bad');
        S = mergeNiti(S, o); load2(); save(); home();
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
  window.NITI = { CARDS: CARDS, EXS: EXS, UNITS: UNITS, drawUnit: drawUnit, pace: pace, uinfo: uinfo, gradeElements: gradeElements, similarity: similarity, S: function () { return S; }, petRoom: function () { petRoom(); } };

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {}); });
  }
})();
