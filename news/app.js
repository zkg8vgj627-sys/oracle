/* NEWS//ROOM · ข่าวไทยและรอบโลก สองภาษา อ่านออฟไลน์ ควิซหลังอ่าน ไอเดียคลิป
   ข่าวเข้ามาเป็น "ชุดข่าว" (ข้อความ JSON ที่พี่ Claude ทำให้ทุกเช้า) เอสก๊อปจากแชทมาวางในแอป
   ข้อควิซทุกข้อเก็บลงคลังกลาง quizall-bank-v1 ให้ QUIZ//ALL ใช้ต่อ (หมวด news กับ general)
   เหรียญเข้ากระเป๋ากลางของอาเธอร์ (wallet.js, OW.earn('news', ...))
   iOS 12 safe: ES5 only */
(function () {
  'use strict';
  var KEY = 'newsroom-v1', BANK = 'quizall-bank-v1', A = document.getElementById('app');
  var S = load(), B = loadBank();
  var view = { v: 'home', tab: 'all' }, QZ = null, toastT = null;

  /* ---------- storage ---------- */
  function blank() { return { v: 1, packs: {}, read: {}, saved: {}, clips: {}, q: {}, lang: 'th', cur: null, days: {} }; }
  function load() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object' || !s.packs) s = blank();
    ['read', 'saved', 'clips', 'q', 'days'].forEach(function (k) { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; });
    if (s.lang !== 'en') s.lang = 'th';
    return s;
  }
  function loadBank() {
    var b; try { b = JSON.parse(localStorage.getItem(BANK) || 'null'); } catch (e) { b = null; }
    if (!b || typeof b !== 'object' || !b.items) b = { v: 1, items: {}, themes: {} };
    if (!b.themes) b.themes = {};
    return b;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); localStorage.setItem(BANK, JSON.stringify(B)); return true; }
    catch (e) { toast('เครื่องเต็ม บันทึกไม่ได้ ลองลบชุดข่าวเก่าใน ⚙'); return false; }
  }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad(n) { return ('0' + n).slice(-2); }
  function dk(t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  var TM = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  function thDate(ymd) { var p = String(ymd).split('-'); return p.length === 3 ? (+p[2]) + ' ' + TM[(+p[1]) - 1] : ymd; }
  function dates() { return Object.keys(S.packs).sort().reverse(); }
  function curPack() { if (!S.cur || !S.packs[S.cur]) S.cur = dates()[0] || null; return S.cur ? S.packs[S.cur] : null; }
  function allStories() { var out = []; dates().forEach(function (d) { (S.packs[d].stories || []).forEach(function (s) { out.push(s); }); }); return out; }
  function story(id) { var all = allStories(); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; }
  function L(s) { return (S.lang === 'en' && s.en && s.en.title) ? s.en : s.th; }
  function other(s) { return (S.lang === 'en' && s.en && s.en.title) ? s.th : s.en; }
  function safeUrl(u) { u = String(u || ''); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ''; }
  function isHR(s) { return (s.tags || []).indexOf('hr') >= 0; }
  function today() { var k = dk(Date.now()); if (!S.days[k]) S.days[k] = { read: 0, ok: 0, bad: 0, coins: 0 }; return S.days[k]; }
  function pending() { var n = 0; for (var k in S.q) if (S.q[k].pend && B.items[k]) n++; return n; }
  function bankCount(sec) { var n = 0; for (var k in B.items) if (!sec || B.items[k].sec === sec) n++; return n; }
  function earn(n, why) {
    if (!window.OW || !n) return 0;
    try { var r = OW.earn('news', n, why); var got = (r && typeof r === 'object') ? (r.add || r.got || 0) : (+r || 0); today().coins += got; return got; } catch (e) { return 0; }
  }
  function toast(t) {
    var el = document.querySelector('.toast'); if (el) el.parentNode.removeChild(el);
    el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el);
    clearTimeout(toastT); toastT = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
  }

  /* ---------- pack import ---------- */
  function parsePack(text) {
    text = String(text || '').replace(/[\u201c\u201d]/g, '"');
    var a = text.indexOf('{'), b = text.lastIndexOf('}');
    if (a < 0 || b < a) return { err: 'ไม่เจอชุดข่าวในข้อความนี้ ลองก๊อปใหม่ทั้งก้อน' };
    var p; try { p = JSON.parse(text.slice(a, b + 1)); } catch (e) { return { err: 'ข้อความไม่ครบ อาจก๊อปมาไม่หมด ลองก๊อปทั้งก้อนอีกที' }; }
    if (!p || p.app !== 'NEWSROOM') return { err: 'ข้อความนี้ไม่ใช่ชุดข่าวของ NEWS//ROOM' };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) return { err: 'ชุดข่าวไม่มีวันที่' };
    if (!p.stories || !p.stories.length) return { err: 'ชุดนี้ไม่มีข่าว' };
    var bad = 0, seen = {};
    p.stories = p.stories.filter(function (s, i) {
      if (!s || !s.th || !s.th.title) { bad++; return false; }
      s.id = String(s.id || (p.date + '-' + (i + 1))); if (seen[s.id]) s.id += '-' + i; seen[s.id] = 1;
      s.region = s.region === 'world' ? 'world' : 'th';
      s.tags = s.tags && s.tags.length ? s.tags : [];
      ['th', 'en'].forEach(function (l) { if (s[l]) { if (!s[l].sum) s[l].sum = []; if (!s[l].terms) s[l].terms = []; } });
      s.quiz = (s.quiz || []).filter(function (q) { return q && q.q && q.c && q.c.length === 4 && q.a >= 0 && q.a <= 3; });
      s.quiz.forEach(function (q, j) { q.id = s.id + '-q' + (j + 1); });
      s.src = (s.src || []).filter(function (x) { return x && x.n; });
      return true;
    });
    if (!p.stories.length) return { err: 'อ่านข่าวในชุดนี้ไม่ได้เลย' };
    (p.gk || []).forEach(function (g, i) {
      if (!g || !g.theme) return;
      g.theme.id = String(g.theme.id || ('gk-' + p.date + '-' + i));
      g.items = (g.items || []).filter(function (q) { return q && q.q && q.c && q.c.length === 4 && q.a >= 0 && q.a <= 3; });
      g.items.forEach(function (q, j) { q.id = 'gk-' + g.theme.id + '-' + (q.key || (j + 1)); });
    });
    return { pack: p, skipped: bad };
  }
  function addToBank(p) {
    var n = 0, now = Date.now();
    p.stories.forEach(function (s) {
      var th = s.theme && s.theme.id ? s.theme : { id: 'news-' + s.id, name: s.th.title, explain: (s.th.sum || []).join(' ') };
      var tid = 'news:' + th.id;
      B.themes[tid] = { id: tid, sec: 'news', name: th.name || s.th.title, explain: th.explain || '', story: s.id, date: p.date };
      s.quiz.forEach(function (q) {
        if (!B.items[q.id]) n++;
        B.items[q.id] = { id: q.id, sec: 'news', theme: tid, q: q.q, q_en: q.q_en || '', c: q.c, a: q.a, why: q.why || '', from: 'NEWS//ROOM ' + p.date, added: (B.items[q.id] && B.items[q.id].added) || now };
      });
    });
    (p.gk || []).forEach(function (g) {
      var tid = 'general:' + g.theme.id;
      B.themes[tid] = { id: tid, sec: 'general', name: g.theme.name || '', explain: g.theme.explain || '', date: p.date };
      g.items.forEach(function (q) {
        if (!B.items[q.id]) n++;
        B.items[q.id] = { id: q.id, sec: 'general', theme: tid, q: q.q, q_en: q.q_en || '', c: q.c, a: q.a, why: q.why || '', from: 'NEWS//ROOM ' + p.date, added: (B.items[q.id] && B.items[q.id].added) || now };
      });
    });
    return n;
  }
  function importPack(text) {
    var r = parsePack(text); if (r.err) return r;
    var old = S.packs[r.pack.date], had = !!old;
    if (old) {
      /* same date pasted again: merge, so a long day can come in parts (ส่วนที่ 1, 2, ...) */
      var byId = {}; (old.stories || []).forEach(function (s, i) { byId[s.id] = i; });
      r.pack.stories.forEach(function (s) { if (byId[s.id] != null) old.stories[byId[s.id]] = s; else old.stories.push(s); });
      var gkId = {}; (old.gk || []).forEach(function (g, i) { gkId[g.theme.id] = i; });
      (r.pack.gk || []).forEach(function (g) { if (!old.gk) old.gk = []; if (gkId[g.theme.id] != null) old.gk[gkId[g.theme.id]] = g; else old.gk.push(g); });
      old.stories.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
    } else S.packs[r.pack.date] = r.pack;
    S.cur = r.pack.date;
    var nb = addToBank(r.pack);
    if (!save()) { if (!had) delete S.packs[r.pack.date]; return { err: 'เครื่องเต็ม ลองลบชุดเก่าใน ⚙ ก่อน' }; }
    return { ok: true, date: r.pack.date, n: S.packs[r.pack.date].stories.length, added: r.pack.stories.length, bank: nb, replaced: had, skipped: r.skipped };
  }

  /* ---------- views ---------- */
  function top(sub, extra) {
    return '<div class="top"><span class="logo">NEWS//ROOM</span><span class="sub">' + sub + '</span>' + (extra || '') +
      '<button data-a="lang">' + (S.lang === 'en' ? 'EN → ไทย' : 'ไทย → EN') + '</button><button data-a="sam">⌂ SAM</button></div>';
  }
  function storyRow(s, n) {
    var t = L(s), o = other(s), done = !!S.read[s.id];
    var qd = s.quiz.length && s.quiz.every(function (q) { return S.q[q.id] && S.q[q.id].ok && !S.q[q.id].pend; });
    return '<div class="card tap story" data-a="open" data-id="' + esc(s.id) + '"><div class="t">' +
      '<div class="meta">' + (s.region === 'world' ? '<span class="pill w">รอบโลก</span>' : '<span class="pill">ไทย</span>') + (isHR(s) ? '<span class="pill hr">สิทธิ</span>' : '') +
      (s.mins ? s.mins + ' นาที' : '') + (S.saved[s.id] ? ' · ★' : '') + (n ? ' <kbd>[' + n + ']</kbd>' : '') + '</div>' +
      '<div class="h">' + esc(t.title) + '</div>' + (o && o.title ? '<div class="e">' + esc(o.title) + '</div>' : '') +
      '</div><div class="mk' + (done ? ' done' : '') + '">' + (qd ? '✓✓' : done ? '✓' : '○') + '</div></div>';
  }
  function sidePanel() {
    var p = curPack(), d = today(), st = p ? p.stories : [], rd = st.filter(function (s) { return S.read[s.id]; }).length;
    var w = null; try { w = window.OW ? OW.state() : null; } catch (e) {}
    return '<div class="card"><h3 style="margin-top:0">' + (p ? 'ชุด ' + thDate(p.date) : 'ยังไม่มีชุดข่าว') + '</h3>' +
      (p ? '<div class="stat"><span>อ่านแล้ว</span><span>' + rd + ' / ' + st.length + ' ข่าว</span></div>' : '') +
      '<div class="stat"><span>ควิซวันนี้</span><span>ถูก ' + d.ok + ' · ผิด ' + d.bad + '</span></div>' +
      '<div class="stat"><span>ข้อที่ต้องทวน</span><span>' + pending() + ' ข้อ</span></div>' +
      '<div class="stat"><span>คลัง QUIZ//ALL</span><span>ข่าว ' + bankCount('news') + ' · รอบตัว ' + bankCount('general') + '</span></div>' +
      '<div class="stat"><span>ไอเดียคลิปที่เก็บ</span><span>' + Object.keys(S.clips).length + '</span></div>' +
      (w ? '<div class="stat"><span>เหรียญวันนี้จากข่าว</span><span class="gold">+' + d.coins + ' (รวม ' + w.coins + ')</span></div>' : '') +
      '<button class="pri big" data-a="paste">วางชุดข่าวใหม่</button>' +
      (pending() ? '<button class="big" data-a="review">ทวนข้อที่ผิด (' + pending() + ')</button>' : '') +
      '<button class="big" data-a="clips">ไอเดียคลิปที่เก็บไว้</button>' +
      '<button class="big" data-a="packs">ชุดข่าวทั้งหมด (' + dates().length + ')</button>' +
      '<button class="big" data-a="settings">⚙ สำรองข้อมูล</button></div>';
  }
  function home() {
    var p = curPack(), tabs = [['all', 'ชุดนี้'], ['th', 'ไทย'], ['world', 'รอบโลก'], ['hr', 'สิทธิมนุษยชน'], ['saved', '★ เก็บไว้']];
    var list;
    if (view.tab === 'saved') list = allStories().filter(function (s) { return S.saved[s.id]; });
    else list = (p ? p.stories : []).filter(function (s) { return view.tab === 'all' || (view.tab === 'hr' ? isHR(s) : s.region === view.tab); });
    var h = top(p ? 'ชุดวันที่ ' + thDate(p.date) : 'ยังไม่มีชุดข่าว') +
      '<div class="tabs">' + tabs.map(function (t) { return '<button data-a="tab" data-id="' + t[0] + '"' + (view.tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="body"><div class="col main">';
    if (!p) h += '<div class="empty">ยังไม่มีข่าวในเครื่อง<br>ทุกเช้าพี่ Claude จะส่งชุดข่าวมาในแชท<br>กดก๊อปทั้งก้อน แล้วกด <b>วางชุดข่าวใหม่</b> ทางขวา<br>วางแล้วอ่านออฟไลน์ได้ทั้งชุด</div>';
    else if (!list.length) h += '<div class="empty">' + (view.tab === 'saved' ? 'ยังไม่ได้เก็บข่าวไหนไว้ กด ☆ ในหน้าอ่านข่าว' : 'ชุดนี้ไม่มีข่าวในหมวดนี้') + '</div>';
    else h += list.map(function (s, i) { return storyRow(s, i < 9 ? i + 1 : 0); }).join('');
    h += '</div><div class="col side">' + sidePanel() + '</div></div>';
    A.innerHTML = h; view.list = list.map(function (s) { return s.id; });
  }
  function reader(id) {
    var s = story(id); if (!s) return go('home');
    if (!S.read[s.id]) { S.read[s.id] = Date.now(); today().read++; earn(3, 'อ่านข่าว'); save(); }
    var t = L(s);
    var terms = (t.terms || []).map(function (x) { return '<div class="term"><b>' + esc(x.t) + '</b> ' + esc(x.d) + '</div>'; }).join('');
    var src = s.src.map(function (x) { var u = safeUrl(x.u); return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(x.n) + '</a>' : esc(x.n); }).join(' · ');
    var c = s.clip || null;
    var h = top('อ่านข่าว', '<button data-a="home">← กลับ</button>') + '<div class="body"><div class="col main"><div class="card read">' +
      '<div class="meta">' + (s.region === 'world' ? '<span class="pill w">รอบโลก</span>' : '<span class="pill">ไทย</span>') + (isHR(s) ? '<span class="pill hr">สิทธิ</span>' : '') + thDate(s.id.slice(0, 10)) + '</div>' +
      '<h2>' + esc(t.title) + '</h2>' +
      '<h3>' + (S.lang === 'en' ? 'IN SHORT' : 'สรุปสั้น') + '</h3><ul>' + (t.sum || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      (t.why ? '<h3>' + (S.lang === 'en' ? 'WHY IT MATTERS' : 'ทำไมสำคัญ') + '</h3><p>' + esc(t.why) + '</p>' : '') +
      (terms ? '<h3>' + (S.lang === 'en' ? 'KEY TERMS' : 'ศัพท์เฉพาะ') + '</h3>' + terms : '') +
      (src ? '<div class="src">แหล่งข่าว: ' + src + '<br>(ลิงก์ต้องต่อเน็ตถึงจะเปิดได้)</div>' : '') +
      '</div></div><div class="col side">' +
      '<div class="card"><button class="pri big" data-a="quiz" data-id="' + esc(s.id) + '"' + (s.quiz.length ? '' : ' disabled') + '>ทำควิซ ' + s.quiz.length + ' ข้อ</button>' +
      '<button class="big" data-a="save" data-id="' + esc(s.id) + '">' + (S.saved[s.id] ? '★ เก็บข่าวนี้ไว้แล้ว' : '☆ เก็บข่าวนี้ไว้') + '</button></div>' +
      (c ? '<div class="card clip"><h3 style="margin-top:0">ไอเดียคลิป TikTok</h3>' +
        (c.hook ? '<div class="term"><b>Hook</b> ' + esc(c.hook) + '</div>' : '') + (c.angle ? '<div class="term"><b>มุมเล่า</b> ' + esc(c.angle) + '</div>' : '') +
        (c.cite ? '<div class="term"><b>อ้างอิงในคลิป</b> ' + esc(c.cite) + '</div>' : '') +
        '<button class="big" data-a="clip" data-id="' + esc(s.id) + '">' + (S.clips[s.id] ? '★ เก็บไอเดียแล้ว' : '☆ เก็บไอเดียนี้') + '</button></div>' : '') +
      '</div></div>';
    A.innerHTML = h; view.id = s.id;
  }

  /* ---------- quiz ---------- */
  function itemFor(qid) {
    var b = B.items[qid]; if (!b) return null;
    var th = B.themes[b.theme] || null;
    return { id: qid, q: b.q, q_en: b.q_en, c: b.c, a: b.a, why: b.why, theme: th };
  }
  function startQuiz(ids, from) {
    ids = ids.filter(function (x) { return B.items[x]; });
    if (!ids.length) return toast('ไม่มีข้อให้ทำ');
    QZ = { queue: ids.slice(), from: from, i: 0, pick: -1, done: false, first: {}, ok: 0, bad: 0, fixed: 0, coins: 0, total: ids.length };
    go('quiz');
  }
  function quizView() {
    if (!QZ) return go('home');
    if (QZ.i >= QZ.queue.length) return quizEnd();
    var it = itemFor(QZ.queue[QZ.i]); if (!it) { QZ.i++; return quizView(); }
    var qtext = (S.lang === 'en' && it.q_en) ? it.q_en : it.q, left = QZ.queue.length - QZ.i;
    var h = top('ควิซ · เหลือ ' + left + ' ข้อ', '<button data-a="qquit">← ออก</button>') + '<div class="body"><div class="col full"><div class="card">' +
      '<div class="q">' + esc(qtext) + '</div>';
    for (var k = 0; k < 4; k++) {
      var cls = 'opt';
      if (QZ.done) { if (k === it.a) cls += ' right'; else if (k === QZ.pick) cls += ' wrong'; }
      else if (k === QZ.pick) cls += ' pick';
      h += '<button class="' + cls + '" data-a="pick" data-id="' + k + '">' + 'กขคง'.charAt(k) + '. ' + esc(it.c[k]) + ' <kbd>[' + (k + 1) + ']</kbd></button>';
    }
    if (!QZ.done) h += '<button class="pri big" data-a="submit"' + (QZ.pick < 0 ? ' disabled' : '') + '>ส่งคำตอบ <kbd>[Enter]</kbd></button><div class="dim" style="margin-top:6px">เลือกได้เรื่อย ๆ จนกว่าจะกดส่ง ตอบผิดจะวนกลับมาจนตอบถูก</div>';
    else {
      var right = QZ.pick === it.a;
      h += '<div class="fb">' + (right ? '<span class="ok">ถูก</span> ' : '<span class="no">ยังไม่ถูก</span> ข้อนี้จะวนกลับมาอีกรอบ ') + esc(it.why) + '</div>' +
        (it.theme && it.theme.explain ? '<div class="theme"><b>' + esc(it.theme.name || 'ทั้งเรื่อง') + '</b><br>' + esc(it.theme.explain) + '</div>' : '') +
        '<button class="pri big" data-a="next">ข้อต่อไป <kbd>[Enter]</kbd></button>';
    }
    A.innerHTML = h + '</div></div></div>';
  }
  function submit() {
    if (!QZ || QZ.done || QZ.pick < 0) return;
    var qid = QZ.queue[QZ.i], it = itemFor(qid), r = S.q[qid] || (S.q[qid] = { ok: 0, bad: 0, last: 0, pend: false });
    var right = QZ.pick === it.a, d = today(), firstTry = !QZ.first[qid];
    QZ.first[qid] = 1; QZ.done = true; r.last = Date.now();
    if (right) {
      r.ok++; d.ok++;
      if (firstTry && !r.pend) { QZ.ok++; QZ.coins += earn(2, 'ควิซข่าวถูก'); }
      else { QZ.fixed++; QZ.coins += earn(1, 'แก้ข้อผิดสำเร็จ'); }
      r.pend = false;
    } else { r.bad++; d.bad++; QZ.bad++; r.pend = true; QZ.queue.push(qid); }
    save(); quizView();
  }
  function quizEnd() {
    var h = top('ควิซจบแล้ว') + '<div class="body"><div class="col full"><div class="card"><h2>ครบทุกข้อแล้ว</h2>' +
      '<div class="stat"><span>ถูกตั้งแต่ครั้งแรก</span><span>' + QZ.ok + ' / ' + QZ.total + '</span></div>' +
      '<div class="stat"><span>ข้อที่ผิดแล้วแก้จนถูก</span><span>' + QZ.fixed + '</span></div>' +
      '<div class="stat"><span>เหรียญให้อาเธอร์</span><span class="gold">+' + QZ.coins + '</span></div>' +
      '<div class="dim" style="margin-top:8px">ทุกข้อเก็บอยู่ในคลัง QUIZ//ALL แล้ว พอมีแอป QUIZ//ALL จะได้ทวนรวมกับข้อความรู้รอบตัว</div>' +
      '<button class="pri big" data-a="home">กลับหน้าข่าว <kbd>[Enter]</kbd></button></div></div></div>';
    A.innerHTML = h; QZ.end = true;
  }

  /* ---------- other screens ---------- */
  function pasteView(msg) {
    A.innerHTML = top('วางชุดข่าว', '<button data-a="home">← กลับ</button>') + '<div class="body"><div class="col full"><div class="card">' +
      '<div class="dim">ในแชทกับพี่ Claude กดก๊อปชุดข่าวทั้งก้อน (กล่องที่ขึ้นต้นด้วย {"app":"NEWSROOM") แล้วแตะในกล่องข้างล่าง เลือกวาง ถ้าวันนั้นมีหลายส่วน วางทีละส่วนได้เลย แอปจะรวมเป็นชุดเดียว</div>' +
      '<textarea id="pk" placeholder="วางชุดข่าวตรงนี้"></textarea>' +
      '<button class="pri big" data-a="import">นำเข้าชุดข่าว</button>' + (msg || '') + '</div></div></div>';
  }
  function packsView() {
    var ds = dates();
    A.innerHTML = top('ชุดข่าวทั้งหมด', '<button data-a="home">← กลับ</button>') + '<div class="body"><div class="col full">' +
      (ds.length ? ds.map(function (d) {
        var st = S.packs[d].stories, rd = st.filter(function (s) { return S.read[s.id]; }).length;
        return '<div class="card tap" data-a="pickpack" data-id="' + d + '"><b>ชุด ' + thDate(d) + ' ' + d.slice(0, 4) + '</b> <span class="dim">· ' + st.length + ' ข่าว · อ่านแล้ว ' + rd + '</span>' + (d === S.cur ? ' <span class="pill">กำลังดู</span>' : '') + '</div>';
      }).join('') : '<div class="empty">ยังไม่มีชุดข่าว</div>') + '</div></div>';
  }
  function clipsView() {
    var ids = Object.keys(S.clips).filter(function (id) { return story(id); });
    A.innerHTML = top('ไอเดียคลิปที่เก็บไว้', '<button data-a="home">← กลับ</button>') + '<div class="body"><div class="col full">' +
      (ids.length ? ids.map(function (id) {
        var s = story(id), c = s.clip || {};
        return '<div class="card clip"><div class="meta">ชุด ' + thDate(id.slice(0, 10)) + '</div><div class="story"><div class="t"><div class="h">' + esc(L(s).title) + '</div></div></div>' +
          (c.hook ? '<div class="term"><b>Hook</b> ' + esc(c.hook) + '</div>' : '') + (c.angle ? '<div class="term"><b>มุมเล่า</b> ' + esc(c.angle) + '</div>' : '') +
          (c.cite ? '<div class="term"><b>อ้างอิงในคลิป</b> ' + esc(c.cite) + '</div>' : '') +
          '<button data-a="open" data-id="' + esc(id) + '">อ่านข่าว</button> <button data-a="clip" data-id="' + esc(id) + '">เอาออก</button></div>';
      }).join('') : '<div class="empty">ยังไม่ได้เก็บไอเดียไหน กด ☆ เก็บไอเดียนี้ ในหน้าอ่านข่าว</div>') + '</div></div>';
  }
  function settingsView(msg) {
    var size = 0; try { size = (localStorage.getItem(KEY) || '').length + (localStorage.getItem(BANK) || '').length; } catch (e) {}
    A.innerHTML = top('สำรองข้อมูล', '<button data-a="home">← กลับ</button>') + '<div class="body"><div class="col main"><div class="card">' +
      '<h3 style="margin-top:0">สำรอง</h3><div class="dim">ข้อมูลอยู่ในเครื่องเท่านั้น ถ้าจะลบไอคอนหรือย้ายเครื่อง สร้างโค้ดสำรองแล้วก๊อปเก็บไว้ก่อน</div>' +
      '<button class="big" data-a="mkbak">สร้างโค้ดสำรอง</button><textarea id="bk" placeholder="โค้ดสำรองจะขึ้นตรงนี้ หรือวางโค้ดเพื่อกู้คืน" style="height:28vh"></textarea>' +
      '<button class="big" data-a="restore">กู้คืนจากโค้ดที่วาง (แทนที่ข้อมูลข่าวในเครื่อง)</button>' + (msg || '') + '</div></div>' +
      '<div class="col side"><div class="card"><h3 style="margin-top:0">พื้นที่</h3><div class="stat"><span>ใช้อยู่ประมาณ</span><span>' + Math.round(size / 1024) + ' KB</span></div>' +
      '<div class="dim">ลบได้เฉพาะตัวข่าวเก่า ข้อควิซในคลัง QUIZ//ALL ยังอยู่ครบ</div>' +
      '<button class="big" data-a="trim">ลบชุดข่าวที่เก่ากว่า 60 วัน</button></div></div></div>';
  }
  function makeBackup() { return 'NR1:' + JSON.stringify({ s: S, b: B }); }
  function restore(text) {
    text = String(text || '').trim(); var i = text.indexOf('NR1:'); if (i < 0) return 'ไม่ใช่โค้ดสำรองของ NEWS//ROOM';
    var o; try { o = JSON.parse(text.slice(i + 4)); } catch (e) { return 'โค้ดไม่ครบ ลองก๊อปใหม่ทั้งหมด'; }
    if (!o || !o.s || !o.s.packs || !o.b || !o.b.items) return 'โค้ดไม่ถูกต้อง';
    S = o.s; ['read', 'saved', 'clips', 'q', 'days'].forEach(function (k) { if (!S[k]) S[k] = {}; });
    for (var k in o.b.items) B.items[k] = o.b.items[k];
    for (var t in (o.b.themes || {})) B.themes[t] = o.b.themes[t];
    save(); return '';
  }

  /* ---------- router + events ---------- */
  function go(v, extra) {
    view.v = v;
    if (v === 'home') home(); else if (v === 'read') reader(extra); else if (v === 'quiz') quizView();
    else if (v === 'paste') pasteView(); else if (v === 'packs') packsView(); else if (v === 'clips') clipsView(); else if (v === 'settings') settingsView();
    A.scrollTop = 0;
  }
  A.addEventListener('click', function (e) {
    var el = e.target; while (el && el !== A && !el.getAttribute('data-a')) el = el.parentNode;
    if (!el || el === A || el.disabled) return;
    var a = el.getAttribute('data-a'), id = el.getAttribute('data-id');
    if (a === 'tab') { view.tab = id; home(); }
    else if (a === 'open') go('read', id);
    else if (a === 'home') { QZ = null; go('home'); }
    else if (a === 'sam') location.href = '../deck/';
    else if (a === 'lang') { S.lang = S.lang === 'en' ? 'th' : 'en'; save(); rerender(); }
    else if (a === 'save') { if (S.saved[id]) delete S.saved[id]; else S.saved[id] = Date.now(); save(); reader(id); }
    else if (a === 'clip') { if (S.clips[id]) delete S.clips[id]; else S.clips[id] = Date.now(); save(); if (view.v === 'clips') clipsView(); else reader(id); }
    else if (a === 'quiz') { var s = story(id); startQuiz(s.quiz.map(function (q) { return q.id; }), id); }
    else if (a === 'review') { var ids = []; for (var k in S.q) if (S.q[k].pend) ids.push(k); startQuiz(ids, 'review'); }
    else if (a === 'pick') { if (QZ && !QZ.done) { QZ.pick = +id; quizView(); } }
    else if (a === 'submit') submit();
    else if (a === 'next') { QZ.i++; QZ.pick = -1; QZ.done = false; quizView(); }
    else if (a === 'qquit') { var back = QZ && QZ.from !== 'review' ? QZ.from : null; QZ = null; back ? go('read', back) : go('home'); }
    else if (a === 'paste') go('paste');
    else if (a === 'import') {
      var r = importPack(document.getElementById('pk').value);
      if (r.err) pasteView('<div class="msg no">' + esc(r.err) + '</div>');
      else { view.tab = 'all'; go('home'); toast((r.replaced ? 'เพิ่มเข้าชุด ' : 'ได้ชุดข่าว ') + thDate(r.date) + ' · รวม ' + r.n + ' ข่าว · ข้อใหม่ในคลัง ' + r.bank + ' ข้อ'); }
    }
    else if (a === 'packs') go('packs');
    else if (a === 'pickpack') { S.cur = id; save(); view.tab = 'all'; go('home'); }
    else if (a === 'clips') go('clips');
    else if (a === 'settings') go('settings');
    else if (a === 'mkbak') { var bk = document.getElementById('bk'); bk.value = makeBackup(); bk.focus(); bk.select(); toast('เลือกทั้งหมดแล้วก๊อปเก็บไว้'); }
    else if (a === 'restore') { var m = restore(document.getElementById('bk').value); settingsView(m ? '<div class="msg no">' + esc(m) + '</div>' : '<div class="msg ok">กู้คืนแล้ว</div>'); }
    else if (a === 'trim') {
      var cut = dk(Date.now() - 60 * 86400000), n = 0;
      dates().forEach(function (d) { if (d < cut) { delete S.packs[d]; n++; } });
      if (S.cur && !S.packs[S.cur]) S.cur = null; save(); settingsView('<div class="msg ok">ลบชุดเก่าแล้ว ' + n + ' ชุด</div>');
    }
  });
  function rerender() { if (view.v === 'read') reader(view.id); else if (view.v === 'quiz') { if (QZ && QZ.end) quizEnd(); else quizView(); } else go(view.v); }

  var THAI = { '\u0e45': '1', '/': '2', '-': '3', '\u0e20': '4', '\u0e16': '5', '\u0e38': '6', '\u0e36': '7', '\u0e04': '8', '\u0e15': '9' };
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || ''; if (tag === 'TEXTAREA' || tag === 'INPUT') return;
    var k = THAI[e.key] || e.key;
    if (k === 'Escape') { if (view.v === 'quiz') { QZ = null; } if (view.v !== 'home') { go('home'); e.preventDefault(); } return; }
    if (view.v === 'quiz' && QZ) {
      if (QZ.end) { if (k === 'Enter') { QZ = null; go('home'); } return; }
      if (!QZ.done && /^[1-4]$/.test(k)) { QZ.pick = +k - 1; quizView(); e.preventDefault(); }
      else if (k === 'Enter') { if (QZ.done) { QZ.i++; QZ.pick = -1; QZ.done = false; quizView(); } else submit(); e.preventDefault(); }
    } else if (view.v === 'home' && /^[1-9]$/.test(k) && view.list && view.list[+k - 1]) go('read', view.list[+k - 1]);
    else if (view.v === 'read' && k === 'Enter') { var s = story(view.id); if (s && s.quiz.length) startQuiz(s.quiz.map(function (q) { return q.id; }), s.id); }
  });

  /* for tests and for QUIZ//ALL later */
  window.NEWSROOM = { importPack: importPack, parsePack: parsePack, state: function () { return S; }, bank: function () { return B; }, KEY: KEY, BANK: BANK };
  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
  go('home');
})();
