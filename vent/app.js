/* VENT BOX · กล่องจดหมายระบายความคิดของเอส
   นึกอะไรออกระหว่างทำงาน ฝากน้องค้างคาว (หน้าหนูดัมโบ้ ปีกดำ) ไว้ก่อน แล้วกลับไปทำงานต่อ
   น้องบินนานมาก ยังไปไม่ถึงใครสักที (ไม่มีใครตอบ) แต่จดหมายอยู่ครบ มีเวลาที่ส่ง
   เช็กท้ายวัน: แล้ว! / ยัง :( / เก็บเข้าลิสต์ไอเดีย / ไม่ได้สนแล้ว / อื่นๆ
   เหรียญเล็กน้อยเข้ากระเป๋าอาเธอร์ (OW.earn('vent', ...))
   iOS 12 safe: ES5 only */
(function () {
  'use strict';
  var KEY = 'ventbox-v1', A = document.getElementById('app'), HOUR = 3600000;
  var TO = ['เพื่อน', 'ครอบครัว', 'เอไอ', 'ตัวเองในอนาคต', 'อื่นๆ'];
  var KINDS = ['เม้ามอย', 'น่ารำคาญ', 'ไอเดียดี', 'เจออะไรสนุก/น่าสนใจ', 'อื่นๆ'];
  var REVIEW = [
    { id: 'done', t: 'แล้ว!' }, { id: 'keep', t: 'ยัง :(' }, { id: 'idea', t: 'เก็บเข้าลิสต์ไอเดีย' },
    { id: 'drop', t: 'ไม่ได้สนแล้ว' }, { id: 'other', t: 'อื่นๆ' }];
  var SAY = {
    take: ['รับทราบครับท่านเอส!', 'รับทราบครับ! ฝากไว้กับผมได้เลย', 'ได้ครับท่านเอส ผมคาบไปแล้ว'],
    fly: ['ออกบินแล้วครับ ทางไกลหน่อยนะครับ', 'บินอยู่ครับ ลมแรงนิดนึง', 'ยังบินอยู่ครับ อีกไกลเลย'],
    back: ['กลับมาแล้วครับ ยังไปไม่ถึงใครเลย แต่จดหมายอยู่กับผมครบ', 'ยังไม่มีใครตอบครับ ไม่ต้องรอนะครับ ผมเก็บไว้ให้แล้ว',
      'บินวนรอบปราสาทหนึ่งรอบ แล้วกลับมาครับ จดหมายปลอดภัย'],
    focus: ['ท่านเอสกลับไปทำต่อได้เลยครับ ผมจัดการเอง', 'เรื่องนี้ไว้คุยกันตอนเช็กท้ายวันนะครับ', 'ไปลุยงานต่อเลยครับ!'],
    dizzy: ['มึน ๆ นิดนึงครับท่านเอส แต่ยังบินได้!', 'โลกหมุนนิดหน่อยครับ วันนี้ส่งถี่จัง', 'ขอพักปีกแป๊บนึงนะครับ แต่รับไว้แล้ว'],
    think: ['(ปีกเมื่อยนิดนึง)', '(คิดถึงชีส)', '(หูใหญ่ช่วยรับลม)', '(อาเธอร์จะว่าผมไหมนะ)', '(ฟ้ามืดดี บินสบาย)'],
    rev: ['เก่งมากครับ ปิดไปได้อีกเรื่องแล้ว', 'เรียบร้อยครับท่านเอส', 'จดไว้ให้แล้วครับ']
  };
  var S = load(), tab = 'send', form = blankForm(), phase = 'idle', line = '', thought = '', flyT = null, revOther = {}, escT = 0;

  function blankForm() { return { to: '', toOther: '', kind: '', kindOther: '', story: '', doing: '' }; }
  function load() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = { v: 1, letters: [], sends: [], paid: {} };
    if (!s.letters) s.letters = []; if (!s.sends) s.sends = []; if (!s.paid) s.paid = {};
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function dk(t) { var d = new Date(t || Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function pad(n) { return ('0' + n).slice(-2); }
  var MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  function when(t) { var d = new Date(t), today = dk() === dk(t); return (today ? 'วันนี้ ' : d.getDate() + ' ' + MON[d.getMonth()] + ' ') + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function dizzy() { var n = Date.now(), c = 0; S.sends.forEach(function (t) { if (n - t < HOUR) c++; }); return c >= 5; }
  function open() { return S.letters.filter(function (l) { return l.status === 'open'; }); }
  function earn(raw, why, key) {
    var d = dk(), p = S.paid[d] || {};
    if (key && p[key]) return;
    if (!key) { p.n = (p.n || 0) + 1; if (p.n > 6) { S.paid[d] = p; return; } }
    else p[key] = 1;
    S.paid[d] = p;
    for (var k in S.paid) if (k !== d) delete S.paid[k];
    try { if (window.OW) OW.earn('vent', raw, why); } catch (e) {}
  }

  /* ---------- the courier bat: dumbo-rat face, black wings ---------- */
  function bat(st) {
    var eyes = st === 'dizzy'
      ? '<path d="M41 45 a3 3 0 1 1 3 3 a5 5 0 1 1 -5 -5" class="spin"/><path d="M63 45 a3 3 0 1 1 3 3 a5 5 0 1 1 -5 -5" class="spin"/>'
      : '<circle cx="42" cy="46" r="4.2" fill="#140409"/><circle cx="66" cy="46" r="4.2" fill="#140409"/><circle cx="43.5" cy="44.5" r="1.4" fill="#fff"/><circle cx="67.5" cy="44.5" r="1.4" fill="#fff"/>';
    return '<svg class="bat ' + st + '" viewBox="0 0 108 96" width="150" height="133">' +
      '<g class="wl"><path d="M30 50 C14 30 2 34 2 50 C8 46 12 52 10 58 C16 54 20 60 18 66 C24 60 30 62 32 60 Z" fill="#160710" stroke="#ff4d6d" stroke-width="1.5"/></g>' +
      '<g class="wr"><path d="M78 50 C94 30 106 34 106 50 C100 46 96 52 98 58 C92 54 88 60 90 66 C84 60 78 62 76 60 Z" fill="#160710" stroke="#ff4d6d" stroke-width="1.5"/></g>' +
      '<circle cx="28" cy="26" r="17" fill="#d9c7cf"/><circle cx="28" cy="26" r="11" fill="#f2a7c3"/>' +
      '<circle cx="80" cy="26" r="17" fill="#d9c7cf"/><circle cx="80" cy="26" r="11" fill="#f2a7c3"/>' +
      '<ellipse cx="54" cy="52" rx="24" ry="21" fill="#e6d8de"/>' + eyes +
      '<ellipse cx="54" cy="58" rx="3.2" ry="2.4" fill="#ff7fa7"/>' +
      '<path d="M50 62 Q54 65 58 62" stroke="#7a3050" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M36 57 L24 55 M36 60 L24 61 M72 57 L84 55 M72 60 L84 61" stroke="#a08a94" stroke-width="1"/>' +
      '<ellipse cx="38" cy="56" rx="4" ry="2.4" fill="#ff96be" opacity=".55"/><ellipse cx="70" cy="56" rx="4" ry="2.4" fill="#ff96be" opacity=".55"/>' +
      (st === 'away' || st === 'idle' || st === 'dizzy' ? '' : '') +
      '<g class="env"><rect x="40" y="72" width="28" height="18" rx="2" fill="#f3e3cf" stroke="#7a3050"/><path d="M40 72 L54 83 L68 72" fill="none" stroke="#7a3050"/><circle cx="54" cy="82" r="2.6" fill="#c8173c"/></g>' +
      (st === 'dizzy' ? '<text x="84" y="14" class="star">✦</text><text x="14" y="12" class="star">✧</text>' : '') +
      '</svg>';
  }

  /* ---------- views ---------- */
  function chips(list, val, name) {
    return list.map(function (x) { return '<button class="chip' + (val === x ? ' on' : '') + '" data-a="pick" data-f="' + name + '" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('');
  }
  function sendView() {
    var f = form;
    return '<div class="card"><div class="lab">1. ส่งหาใคร</div><div class="chips">' + chips(TO, f.to, 'to') + '</div>' +
      (f.to === 'อื่นๆ' ? '<input class="tin" data-f="toOther" placeholder="พิมพ์ว่าส่งหาใคร" value="' + esc(f.toOther) + '">' : '') +
      '<div class="lab">2. เล่ามาให้หมดเลย</div><textarea class="tin story" data-f="story" placeholder="นึกอะไรออกพิมพ์ใส่ตรงนี้ ไม่ต้องสวย">' + esc(f.story) + '</textarea>' +
      '<div class="lab">3. เรื่องแบบไหน</div><div class="chips">' + chips(KINDS, f.kind, 'kind') + '</div>' +
      (f.kind === 'อื่นๆ' ? '<input class="tin" data-f="kindOther" placeholder="พิมพ์ประเภทเอง" value="' + esc(f.kindOther) + '">' : '') +
      '<div class="lab">4. แล้วตอนนี้กำลังทำอะไรอยู่</div><input class="tin" data-f="doing" placeholder="เช่น อ่านนิติ ข้อ 3" value="' + esc(f.doing) + '">' +
      '<div class="row2"><button class="pri big" data-a="send">ฝากน้องค้างคาว</button></div></div>';
  }
  function letterHtml(l, withReview) {
    var to = l.to === 'อื่นๆ' ? l.toOther : l.to, kind = l.kind === 'อื่นๆ' ? l.kindOther : l.kind, d = dk();
    var h = '<div class="letter' + (l.rev === d ? ' rev' : '') + '"><div class="lh"><span class="mono">' + esc(when(l.at)) + '</span>' +
      (to ? '<span class="tag">ถึง ' + esc(to) + '</span>' : '') + (kind ? '<span class="tag k">' + esc(kind) + '</span>' : '') + '</div>' +
      '<div class="lb">' + esc(l.story).replace(/\n/g, '<br>') + '</div>' +
      (l.doing ? '<div class="ld">ตอนนั้นกำลัง: ' + esc(l.doing) + '</div>' : '') +
      (l.note ? '<div class="ld">โน้ต: ' + esc(l.note) + '</div>' : '') +
      (l.closedAt ? '<div class="ld">ปิดเมื่อ ' + esc(when(l.closedAt)) + ' · ' + esc(l.status === 'done' ? 'แล้ว!' : l.status === 'drop' ? 'ไม่ได้สนแล้ว' : 'เก็บเข้าลิสต์ไอเดีย') + '</div>' : '');
    if (withReview) {
      h += '<div class="rq">Resolve ยัง?' + (l.rev === d ? ' <span class="dim">(เช็กวันนี้แล้ว)</span>' : '') + '</div><div class="chips">' +
        REVIEW.map(function (r) { return '<button class="chip" data-a="rev" data-id="' + l.id + '" data-v="' + r.id + '">' + esc(r.t) + '</button>'; }).join('') + '</div>';
      if (revOther[l.id]) h += '<div class="row2"><input class="tin" data-rev="' + l.id + '" placeholder="อื่นๆ พิมพ์โน้ตไว้" value="' + esc(revOther[l.id].v || '') + '"><button class="mini" data-a="revnote" data-id="' + l.id + '">บันทึก</button></div>';
    }
    return h + '</div>';
  }
  function listView(kind) {
    var ls = kind === 'open' ? open() : kind === 'idea' ? S.letters.filter(function (l) { return l.status === 'idea'; })
      : S.letters.filter(function (l) { return l.status === 'done' || l.status === 'drop'; });
    ls = ls.slice().sort(function (a, b) { return b.at - a.at; });
    if (!ls.length) return '<div class="card dim">' + (kind === 'open' ? 'ยังไม่มีจดหมายค้างอยู่เลยครับ' : kind === 'idea' ? 'ลิสต์ไอเดียยังว่างอยู่' : 'ยังไม่มีเรื่องที่ปิดไปครับ') + '</div>';
    var head = '';
    if (kind === 'open') {
      var d = dk(), left = ls.filter(function (l) { return l.rev !== d; }).length;
      head = '<div class="card hint">เช็กท้ายวัน: ' + (left ? 'เหลือ ' + left + ' ฉบับที่ยังไม่ได้เช็กวันนี้' : 'เช็กครบทุกฉบับแล้ว เก่งมาก') + '</div>';
    }
    if (kind === 'done') head = '<div class="card hint">เรื่องที่ปิดไปแล้ว ' + ls.length + ' เรื่อง งานเสร็จเร็วขึ้นเพราะฝากไว้ก่อนแบบนี้แหละ</div>';
    return head + ls.map(function (l) { return letterHtml(l, kind !== 'done'); }).join('');
  }
  function render() {
    var st = phase === 'away' ? 'away' : dizzy() ? 'dizzy' : phase === 'back' ? 'back' : 'idle', o = open().length;
    var h = '<div class="top"><a class="home mono" href="../deck/">⟵ SAM</a><span class="brand mono">VENT//BOX</span>' +
      '<span class="tabs">' + [['send', 'ส่งจดหมาย'], ['open', 'กำลังบิน ' + o], ['idea', 'ลิสต์ไอเดีย'], ['done', 'ปิดแล้ว']].map(function (t) {
        return '<button class="tab' + (tab === t[0] ? ' on' : '') + '" data-a="tab" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</span></div>' +
      '<div class="cols"><div class="side"><div class="sky">' + (st === 'away' ? '<div class="gone">' + bat('fly') + '</div>' : bat(st)) + '</div>' +
      '<div class="say">' + esc(line || (st === 'dizzy' ? pick(SAY.dizzy) : 'น้องค้างคาวพร้อมรับจดหมายครับท่านเอส')) + '</div>' +
      (thought ? '<div class="think">' + esc(thought) + '</div>' : '') + '</div>' +
      '<div class="main">' + (tab === 'send' ? sendView() : listView(tab)) + '</div></div>';
    A.innerHTML = h;
  }

  /* ---------- actions ---------- */
  function send() {
    var f = form, story = f.story.replace(/\s+$/, '');
    if (!story.replace(/\s/g, '')) { line = 'เล่าเรื่องใส่ช่อง 2 ก่อนนะครับท่านเอส'; render(); return; }
    var wasDizzy = dizzy();
    var l = { id: 'v' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), at: Date.now(), to: f.to, toOther: f.toOther.trim().slice(0, 40), kind: f.kind,
      kindOther: f.kindOther.trim().slice(0, 40), story: story.slice(0, 2000), doing: f.doing.trim().slice(0, 80), status: 'open' };
    S.letters.push(l); S.sends.push(l.at); S.sends = S.sends.filter(function (t) { return Date.now() - t < 6 * HOUR; });
    if (S.letters.length > 600) S.letters = S.letters.slice(-600);
    save(); earn(2, 'ฝากจดหมายกับน้องค้างคาว');
    var doing = l.doing; form = blankForm();
    line = (wasDizzy || dizzy() ? pick(SAY.dizzy) + ' ' : '') + pick(SAY.take); thought = pick(SAY.think); phase = 'away'; render();
    clearTimeout(flyT);
    flyT = setTimeout(function () { line = pick(SAY.fly); render(); flyT = setTimeout(function () {
      phase = 'back'; line = pick(SAY.back) + (doing ? ' ตอนนี้ท่านเอสกำลัง ' + doing + ' ไปต่อเลยครับ!' : ' ' + pick(SAY.focus)); thought = pick(SAY.think); render();
    }, 3500); }, 2200);
  }
  function review(id, v) {
    var l = S.letters.filter(function (x) { return x.id === id; })[0]; if (!l) return;
    var d = dk();
    if (v === 'other') { revOther[id] = revOther[id] || { v: l.note || '' }; render(); return; }
    l.rev = d;
    if (v === 'done' || v === 'drop' || v === 'idea') { l.status = v; l.closedAt = Date.now(); }
    save();
    if (!open().filter(function (x) { return x.rev !== d; }).length) earn(2, 'เช็กจดหมายท้ายวันครบ', 'review');
    line = pick(SAY.rev); render();
  }
  function revNote(id) {
    var l = S.letters.filter(function (x) { return x.id === id; })[0]; if (!l) return;
    l.note = String((revOther[id] && revOther[id].v) || '').trim().slice(0, 120); l.rev = dk(); delete revOther[id]; save();
    line = pick(SAY.rev); render();
  }

  A.addEventListener('click', function (e) {
    var t = e.target; while (t && t !== A && !(t.getAttribute && t.getAttribute('data-a'))) t = t.parentNode;
    if (!t || t === A) return;
    var a = t.getAttribute('data-a'), v = t.getAttribute('data-v'), id = t.getAttribute('data-id');
    if (a === 'tab') { tab = v; line = ''; render(); }
    else if (a === 'pick') { var f = t.getAttribute('data-f'); form[f] = form[f] === v ? '' : v; render(); }
    else if (a === 'send') send();
    else if (a === 'rev') review(id, v);
    else if (a === 'revnote') revNote(id);
  });
  A.addEventListener('input', function (e) {
    var t = e.target, f = t.getAttribute && t.getAttribute('data-f'), r = t.getAttribute && t.getAttribute('data-rev');
    if (f) form[f] = t.value;
    if (r) { revOther[r] = revOther[r] || {}; revOther[r].v = t.value; }
  });
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '', k = e.key || '';
    if ((e.ctrlKey || e.metaKey) && (k === 'Enter' || e.keyCode === 13) && tab === 'send') { e.preventDefault(); send(); return; }
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (k === '`') { location.href = '../deck/'; return; }
    if (k === 'Escape' || k === 'UIKeyInputEscape' || e.keyCode === 27) { if (Date.now() - escT < 900) location.href = '../deck/'; else escT = Date.now(); }
  });

  render();
  window.VENT = { state: function () { return S; }, form: function () { return form; }, send: send, review: review, revNote: revNote, open: open, dizzy: dizzy, render: render, setTab: function (x) { tab = x; render(); } };
  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
})();
