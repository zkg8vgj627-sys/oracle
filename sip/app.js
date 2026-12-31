/* SIP//DAY · เช็กลิสต์ประจำวันของเอส
   แก้วไวน์: แตะหนึ่งครั้ง = ดื่มน้ำไปหนึ่งแก้ว ระดับในแก้วลดลงจนหมด ขึ้นวันใหม่กลับมาเต็มแก้ว
   ยาเช้า ยาเย็น วิตามิน B12 · วิตามินดี (จันทร์ พฤหัส) · น้ำแช่เม็ดแมงลัก · อ่านหนังสือทีละไม่กี่หน้า ติ๊กได้หลายรอบต่อวัน · ส่วนเสริมอื่นเปิดเองได้ในตั้งค่า
   กาชาประจำวัน: สุ่มภารกิจวันละใบ (สุ่มใหม่ได้ 1 ครั้ง) ทำได้แล้วมาติ๊ก
   คะแนนน้อย ๆ เข้ากระเป๋ากลางของอาเธอร์ (OW.earn('sip', ...)) จ่ายครั้งเดียวต่อช่องต่อวัน ติ๊กออกแล้วติ๊กใหม่ไม่ได้ซ้ำ
   iOS 12 safe: ES5 only */
(function () {
  'use strict';
  var KEY = 'sipday-v1', A = document.getElementById('app'), DAYMS = 86400000;
  /* days: วันในสัปดาห์ที่ช่องนี้ขึ้น (0 = อาทิตย์) ไม่มี = ทุกวัน · when: เควสเช้า (am) หรือเย็น (pm) ใน SAM//OS
     cond: ขึ้นเฉพาะวันที่เงื่อนไขจริง (แคลเซียมตามช่วงที่ตั้งไว้, โปรตีนเมื่อเปิดในตั้งค่า) */
  var COFFEE = '<svg class="ico" viewBox="0 0 40 48" width="30" height="36"><path d="M27 2 L23 16" stroke="#ff96be" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M7 14 H33 L30 44 Q20 47 10 44 Z" fill="#3a1220" stroke="#ff96be" stroke-width="2"/>' +
    '<path d="M8.6 24 H31.4 L30 44 Q20 47 10 44 Z" fill="#c9a27e"/><path d="M8.6 24 Q14 21 20 24 T31.4 24" fill="#f3e3cf"/>' +
    '<rect x="12" y="27" width="6" height="6" rx="1.5" fill="#fff" opacity=".55"/><rect x="21" y="30" width="6" height="6" rx="1.5" fill="#fff" opacity=".45"/>' +
    '<circle cx="16" cy="38" r="1.3" fill="#3a1220"/><circle cx="24" cy="38" r="1.3" fill="#3a1220"/><path d="M18 40.5 Q20 42.5 22 40.5" stroke="#3a1220" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="13" cy="40" rx="2" ry="1.2" fill="#ff96be" opacity=".7"/><ellipse cx="27" cy="40" rx="2" ry="1.2" fill="#ff96be" opacity=".7"/></svg>';
  var MEDS = [
    { id: 'am', t: 'ยาเช้า', when: 'am' },
    { id: 'b12', t: 'วิตามิน B12', when: 'am' },
    { id: 'vitd', t: 'วิตามินดี', days: [1, 4], note: 'ทุกจันทร์กับพฤหัส', when: 'am' },
    { id: 'coffee', t: 'กาแฟเย็นนมถั่วเหลือง', note: 'นิดเดียวพอ', icon: COFFEE, when: 'am' },
    { id: 'basil', t: 'น้ำแช่เม็ดแมงลัก', when: 'am' },
    { id: 'calc', t: 'แคลเซียม', note: 'ช่วงที่หมอให้กิน', when: 'am', cond: function (key) { return calcOn(key); } },
    { id: 'protein', t: 'โปรตีน', when: 'am', cond: function () { return !!S.on.protein; } },
    { id: 'pm', t: 'ยาเย็น', when: 'pm' }];
  function dayOf(key) { var p = String(key).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getDay(); }
  function dnum(key) { var p = String(key).split('-'); return Math.round(new Date(+p[0], +p[1] - 1, +p[2], 12).getTime() / DAYMS); }
  function keyOfNum(n) { var d = new Date(n * DAYMS); return dk(new Date(d.getFullYear(), d.getMonth(), d.getDate())); }
  /* แคลเซียม: ขึ้นตั้งแต่ "ก่อน" วันก่อนวันเริ่มรอบถัดไป จนถึงวันก่อนเริ่มรอบ */
  function calcNext(key) {
    var c = S.calc; if (!c || !c.last) return null;
    var day = dnum(key), st = dnum(c.last), len = c.len || 28, diff = day - st;
    return diff < 0 ? st : st + len * (Math.floor(diff / len) + 1);
  }
  function calcOn(key) {
    var ns = calcNext(key); if (ns === null) return false;
    var left = ns - dnum(key), b = S.calc.before || 7;
    return left >= 1 && left <= b;
  }
  function todayMeds() { var w = dayOf(S.day); return MEDS.filter(function (m) { return (!m.days || m.days.indexOf(w) > -1) && (!m.cond || m.cond(S.day)); }); }
  var EXTRAS = [
    { id: 'read', t: 'อ่านหนังสือไม่กี่หน้า', multi: true },
    { id: 'move', t: 'ขยับตัว 10 นาที' },
    { id: 'sun', t: 'รับแดดหรือเดินเล่น' },
    { id: 'screen', t: 'พักจอ 1 ชั่วโมง' },
    { id: 'rats', t: 'เล่นกับน้องหนู' },
    { id: 'sleep', t: 'เข้านอนก่อนเวลาที่ตั้งไว้' }
  ];
  /* กาชาประจำวัน: วันละหนึ่งใบ สุ่มใหม่ได้หนึ่งครั้ง ทำได้แล้วมาติ๊ก ระดับยิ่งหายากยิ่งได้มาก (แต่ก็ยังน้อย ๆ) */
  var RARE = [
    { id: 'c', t: 'ธรรมดา', p: 2, w: 70 },
    { id: 'r', t: 'หายาก', p: 3, w: 25 },
    { id: 'l', t: 'ตำนาน', p: 5, w: 5 }
  ];
  var GACHA = {
    c: ['จดสมอลวินของวันนี้ 3 อย่าง', 'จัดโต๊ะให้โล่ง 5 นาที', 'ฟังพอดแคสต์ภาษาฝรั่งเศส 10 นาที', 'จำศัพท์ฝรั่งเศสใหม่ 3 คำ', 'ดูแผนที่โลกแล้วจำเมืองหลวงใหม่ 3 ประเทศ',
        'ยืดตัวตอนตื่นนอน 5 นาที', 'วาดรูปเล็ก ๆ หนึ่งรูป', 'เขียนไอเดียคลิป TikTok 1 ไอเดีย', 'ทวนการ์ดนิติเพิ่มอีก 5 ใบ', 'ทักเพื่อนที่ไม่ได้คุยนานแล้ว',
        'กินผักให้ได้หนึ่งจานเต็ม ๆ', 'ไม่จับมือถือ 30 นาทีหลังตื่น', 'เปิดเพลงที่ไม่เคยฟังแล้วฟังจนจบ', 'เก็บกวาดกรงน้องหนูหนึ่งมุม', 'จดสิ่งที่ขอบคุณวันนี้ 1 อย่าง'],
    r: ['อ่านข่าวต่างประเทศ 1 เรื่องแล้วสรุปเป็นภาษาอังกฤษ 3 บรรทัด', 'ทำเมนูวีแกนที่ยังไม่เคยทำ', 'เขียนมุกใหม่เข้าคลังแสง 1 มุก', 'ร้องเพลงพร้อมกีตาร์หนึ่งเพลง',
        'พักจอ 2 ชั่วโมงติด', 'ฝึกท่องพายต่อให้ยาวกว่าเดิม', 'เขียนสคริปต์คลิปให้จบหนึ่งตัว', 'เดินเล่นนอกบ้าน 20 นาทีโดยไม่ดูมือถือ'],
    l: ['ถ่ายคลิป TikTok ให้จบหนึ่งคลิปภายในวันนี้', 'ส่งใบสมัครงานหนึ่งที่', 'ทำการ์ดนิติใหม่ครบทั้งกล่องวันนี้แล้วดูคลิปติวต่ออีกหนึ่งตอน']
  };
  /* สกรีนไทม์: เรื่องดี ๆ ได้เหรียญ (วันละครั้งต่อข้อ) · เผลอ = หักเหรียญจากกระเป๋าอาเธอร์ (OW.lose มีเพดานวันละ 40 เหลือขั้นต่ำ 5)
     หักไม่ใช่เพื่อลงโทษ แค่จดไว้ให้เอสในอนาคตตัดสินใจง่ายขึ้น ความเบื่อกับการลืมงาน ไม่ใช่การพักผ่อน */
  var WINS = [
    { id: 'post', t: 'โพสต์แล้วปล่อยเลย ไม่กลับไปดูคอมเมนต์', p: 3 },
    { id: 'tkoff', t: 'มือถือ TikTok ปิดเครื่องเก็บไว้ทั้งวัน', p: 4 },
    { id: 'aware', t: 'เบื่อแล้วรู้ตัว ลุกไปทำอย่างอื่น', p: 2 },
    { id: 'other', t: 'อื่นๆ', p: 2, other: true }];
  var SLIPS = [
    { id: 'tk', t: 'เผลอหยิบมือถือ TikTok มาไถ', n: 15 },
    { id: 'yt', t: 'ดูยูทูปฆ่าเวลาตอนเบื่อ ทั้งที่ไม่ได้แฮปปี้', n: 8 },
    { id: 'other', t: 'อื่นๆ', n: 5, other: true }];
  var SLIP_LINES = ['จดไว้แล้ว ไม่ได้ว่าเอสนะ แค่ให้เอสในอนาคตเลือกง่ายขึ้น', 'เบื่อได้ ลืมงานได้ กลับมาทำต่อได้เสมอ',
    'วางมือถือ แล้วไปทำสิ่งที่ค้างไว้สักอย่างนะ', 'ครั้งหน้าเอสจะเลือกง่ายขึ้นอีกนิด'];
  var armed = null, armT = null, stMsg = '', draft = { w: '', s: '' };
  var READ_PAID = 5;            /* อ่านได้กี่รอบก็ได้ แต่ได้คะแนนแค่ 5 รอบแรกของวัน */
  var PTS = { glass: 1, med: 2, extra: 1, read: 1, bonusWater: 3, bonusAll: 3 };
  var DAYS_TH = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
  var MONTHS_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var S, sheet = false;

  function dk(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function blankDay() { return { day: dk(), glasses: 0, meds: {}, ex: {}, read: 0, paid: {}, gacha: null, st: { wins: {}, other: '', slips: [] } }; }
  function blank() { var s = blankDay(); s.v = 1; s.goal = 8; s.on = { read: true }; s.clear = false; s.hist = {}; return s; }
  function load() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = blank();
    if (!s.on) s.on = { read: true }; if (!s.hist) s.hist = {}; if (!s.meds) s.meds = {}; if (!s.ex) s.ex = {}; if (!s.paid) s.paid = {};
    if (!s.goal) s.goal = 8;
    if (!s.calc) s.calc = { last: '', len: 28, before: 7 };
    if (!s.st) s.st = { wins: {}, other: '', slips: [] };
    return s;
  }
  function save() {
    /* a small summary for SAM//OS quests: which items belong to this morning and evening */
    try {
      var tm = todayMeds();
      S.q = { day: S.day, am: tm.filter(function (m) { return m.when === 'am'; }).map(function (m) { return { id: m.id, t: m.t }; }),
        pm: tm.filter(function (m) { return m.when === 'pm'; }).map(function (m) { return { id: m.id, t: m.t }; }) };
    } catch (e) {}
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }

  /* ---------- day rollover: keep yesterday's score for the 7-day dots, then start fresh ---------- */
  function roll() {
    if (S.day === dk()) return false;
    S.hist[S.day] = { s: score(), m: maxScore() };
    var keys = Object.keys(S.hist).sort(function (a, b) { return Date.parse(b.replace(/-/g, '/')) - Date.parse(a.replace(/-/g, '/')); });
    keys.slice(30).forEach(function (k) { delete S.hist[k]; });
    var d = blankDay(); S.day = d.day; S.glasses = 0; S.meds = {}; S.ex = {}; S.read = 0; S.paid = {}; S.gacha = null; S.st = { wins: {}, other: '', slips: [] };
    save(); return true;
  }

  /* ---------- score ---------- */
  function onExtras() { return EXTRAS.filter(function (x) { return S.on[x.id]; }); }
  function allTicked() {
    if (S.glasses < S.goal) return false;
    var tm = todayMeds();
    for (var i = 0; i < tm.length; i++) if (!S.meds[tm[i].id]) return false;
    var ex = onExtras();
    for (var j = 0; j < ex.length; j++) { if (ex[j].multi ? S.read < 1 : !S.ex[ex[j].id]) return false; }
    return true;
  }
  function score() {
    var n = S.glasses * PTS.glass;
    todayMeds().forEach(function (m) { if (S.meds[m.id]) n += PTS.med; });
    onExtras().forEach(function (x) { n += x.multi ? Math.min(S.read, READ_PAID) * PTS.read : (S.ex[x.id] ? PTS.extra : 0); });
    if (S.glasses >= S.goal) n += PTS.bonusWater;
    if (allTicked()) n += PTS.bonusAll;
    if (S.gacha && S.gacha.done) n += rareOf(S.gacha.r).p;
    return n;
  }
  function maxScore() {
    var n = S.goal * PTS.glass + todayMeds().length * PTS.med + PTS.bonusWater + PTS.bonusAll;
    onExtras().forEach(function (x) { n += x.multi ? READ_PAID * PTS.read : PTS.extra; });
    n += S.gacha ? rareOf(S.gacha.r).p : RARE[0].p;
    return n;
  }

  /* pay once per key per day; returns coins that actually landed in Arthur's wallet */
  function pay(key, pts, why, el) {
    if (S.paid[key]) return 0;
    S.paid[key] = 1; save();
    var got = 0;
    try { if (window.OW) got = OW.earn('sip', pts, why); } catch (e) {}
    floatAt(el, '+' + pts);
    return got;
  }
  function checkBonuses(el) {
    if (S.glasses >= S.goal) pay('bonusWater', PTS.bonusWater, 'ดื่มน้ำครบ ' + S.goal + ' แก้ว', el);
    if (allTicked()) pay('bonusAll', PTS.bonusAll, 'ติ๊กครบทุกช่องวันนี้', el);
  }

  /* ---------- actions ---------- */
  function drink(el) {
    roll();
    if (S.glasses >= S.goal) return;
    S.glasses++; save();
    pay('g' + S.glasses, PTS.glass, 'ดื่มน้ำแก้วที่ ' + S.glasses, el);
    checkBonuses(el);
    render(true);
  }
  function undrink() { roll(); if (S.glasses > 0) { S.glasses--; save(); } render(); }
  function toggleMed(id, el) {
    roll(); S.meds[id] = !S.meds[id]; save();
    if (S.meds[id]) { var m = MEDS.filter(function (x) { return x.id === id; })[0]; pay('m-' + id, PTS.med, m.t, el); checkBonuses(el); }
    render();
  }
  function toggleExtra(id, el) {
    roll(); S.ex[id] = !S.ex[id]; save();
    if (S.ex[id]) { var x = EXTRAS.filter(function (e) { return e.id === id; })[0]; pay('x-' + id, PTS.extra, x.t, el); checkBonuses(el); }
    render();
  }
  function readMore(el) {
    roll(); S.read++; save();
    if (S.read <= READ_PAID) pay('r' + S.read, PTS.read, 'อ่านหนังสือรอบที่ ' + S.read, el);
    checkBonuses(el);
    render();
  }
  function readLess() { roll(); if (S.read > 0) { S.read--; save(); } render(); }

  function rareOf(id) { return RARE.filter(function (r) { return r.id === id; })[0] || RARE[0]; }
  function pick(rnd) {
    rnd = rnd || Math.random;
    var x = rnd() * 100, r = RARE[0], acc = 0;
    for (var i = 0; i < RARE.length; i++) { acc += RARE[i].w; if (x < acc) { r = RARE[i]; break; } }
    var pool = GACHA[r.id], avoid = S.gacha ? S.gacha.t : '', t = pool[Math.floor(rnd() * pool.length)];
    if (t === avoid && pool.length > 1) t = pool[(pool.indexOf(t) + 1) % pool.length];
    return { r: r.id, t: t };
  }
  function drawGacha(rnd) {
    roll();
    if (S.gacha && (S.gacha.rerolled || S.gacha.done !== undefined && S.gacha.done !== null)) return;
    var again = !!S.gacha, g = pick(rnd);
    g.rerolled = again; g.done = null; g.fresh = true;
    S.gacha = g; save(); render();
    S.gacha.fresh = false; save();   /* pop only once */
  }
  function gachaDone(ok, el) {
    roll(); if (!S.gacha) return;
    S.gacha.done = ok; S.gacha.fresh = false; save();
    if (ok) { var r = rareOf(S.gacha.r); pay('gacha', r.p, 'กาชา (' + r.t + '): ' + S.gacha.t, el); }
    render();
  }
  function gachaUndo() { roll(); if (S.gacha) { S.gacha.done = null; save(); } render(); }

  function winTick(id, el) {
    roll(); var w = WINS.filter(function (x) { return x.id === id; })[0]; if (!w) return;
    if (w.other) {
      var inp = document.getElementById('stw-other'), txt = inp ? inp.value.replace(/\s+/g, ' ').trim() : '';
      if (!S.st.wins.other && !txt) { stMsg = 'พิมพ์ก่อนว่าเรื่องดี ๆ วันนี้คืออะไร'; render(); return; }
      if (txt) S.st.other = txt.slice(0, 80);
    }
    S.st.wins[id] = !S.st.wins[id]; if (w.other) draft.w = ''; save();
    if (S.st.wins[id]) pay('st-' + id, w.p, 'สกรีนไทม์: ' + (w.other ? S.st.other : w.t), el);
    stMsg = ''; render();
  }
  function slip(id, el) {
    roll(); var x = SLIPS.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    var txt = x.t;
    if (x.other) {
      var inp = document.getElementById('sts-other'); txt = inp ? inp.value.replace(/\s+/g, ' ').trim() : '';
      if (!txt) { stMsg = 'พิมพ์ก่อนว่าเผลอทำอะไร'; render(); return; }
      txt = txt.slice(0, 80);
    }
    if (armed !== id) { armed = id; clearTimeout(armT); armT = setTimeout(function () { armed = null; render(); }, 3500); render(); return; }
    armed = null; clearTimeout(armT);
    var took = 0; try { if (window.OW && OW.lose) took = OW.lose('slip', x.n, 'เผลอ: ' + txt); } catch (e) {}
    S.st.slips.push({ id: id, t: txt, n: took, at: Date.now() }); if (x.other) draft.s = ''; save();
    if (took) floatAt(el, '-' + took);
    stMsg = SLIP_LINES[S.st.slips.length % SLIP_LINES.length] + (took < x.n ? ' (วันนี้หักครบเพดานแล้ว อาเธอร์ยังมีกิน)' : '');
    render();
  }
  function hhmm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function stHtml() {
    var h = '<div class="pane st"><div class="ph"><b>สกรีนไทม์</b><span class="dim">เบื่อ ≠ พักผ่อน</span></div><div class="sub">เรื่องดี ๆ วันนี้</div>';
    WINS.forEach(function (w) {
      var on = !!S.st.wins[w.id];
      if (w.other) {
        h += '<div class="row' + (on ? ' on' : '') + '"><div class="box" data-a="win" data-id="other">' + (on ? '✓' : '') + '</div><div class="t">' +
          (on ? esc(S.st.other) : '<input id="stw-other" class="tin" data-draft="w" placeholder="อื่นๆ พิมพ์เอง" value="' + esc(draft.w) + '">') + '</div><button class="mini" data-a="win" data-id="other">' + (on ? 'เอาออก' : 'จด') + '</button><div class="pts mono">+' + w.p + '</div></div>';
      } else h += row('', on, w.t, w.p, 'data-a="win" data-id="' + w.id + '"');
    });
    var left = 0; try { left = window.OW && OW.loseLeft ? OW.loseLeft() : 0; } catch (e) {}
    h += '<div class="sub">เผลอ (หักเหรียญอาเธอร์ วันนี้หักได้อีกไม่เกิน ' + left + ')</div>';
    SLIPS.forEach(function (x) {
      var arm = armed === x.id;
      h += '<div class="slip' + (arm ? ' arm' : '') + '">' + (x.other ? '<input id="sts-other" class="tin" data-draft="s" placeholder="อื่นๆ พิมพ์เอง" value="' + esc(draft.s) + '">' : '<span class="t">' + esc(x.t) + '</span>') +
        '<button class="mini' + (arm ? ' pri' : '') + '" data-a="slip" data-id="' + x.id + '">' + (arm ? 'แตะอีกครั้งเพื่อจด' : '−' + x.n) + '</button></div>';
    });
    if (stMsg) h += '<div class="stmsg">' + esc(stMsg) + '</div>';
    if (S.st.slips.length) h += '<div class="dim" style="margin-top:6px">วันนี้: ' + S.st.slips.map(function (x) { return hhmm(x.at) + ' ' + esc(x.t) + (x.n ? ' −' + x.n : ''); }).join(' · ') + '</div>';
    return h + '</div>';
  }

  function floatAt(el, txt) {
    if (!el || !el.getBoundingClientRect) return;
    var r = el.getBoundingClientRect(), f = document.createElement('div');
    f.className = 'float'; f.textContent = txt;
    f.style.left = (r.left + r.width / 2 - 10) + 'px'; f.style.top = (r.top + 4) + 'px';
    document.body.appendChild(f);
    setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 1100);
  }

  /* ---------- view ---------- */
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function coins() { try { return window.OW ? OW.state().coins : null; } catch (e) { return null; } }

  function glassHtml() {
    var left = Math.max(0, S.goal - S.glasses), pct = left / S.goal * 100;
    var bubbles = left ? '<s style="left:30%;bottom:8px;-webkit-animation-delay:0s;animation-delay:0s"></s><s style="left:58%;bottom:4px;-webkit-animation-delay:1.1s;animation-delay:1.1s"></s><s style="left:44%;bottom:14px;-webkit-animation-delay:2s;animation-delay:2s"></s>' : '';
    var ticks = '';
    for (var i = 1; i < S.goal; i++) ticks += '<i style="top:' + (6 + (122 * i / S.goal)).toFixed(1) + 'px"></i>';
    return '<div class="glasswrap' + (S.clear ? ' clear' : '') + '" id="glass">' +
      '<div class="bowl"><div class="liquid" style="height:' + (pct * 0.94).toFixed(1) + '%"><i></i>' + bubbles + '</div><div class="shine"></div></div>' +
      '<div class="ticks">' + ticks + '</div><div class="stem"></div><div class="foot"></div>' +
      (left ? '' : '<div class="done-msg">หมดแก้วแล้ว เก่งมาก</div>') + '</div>';
  }

  function row(cls, on, txt, pts, attr, note, icon) {
    return '<div class="row ' + cls + (on ? ' on' : '') + '" ' + attr + '><div class="box">' + (on ? '✓' : '') + '</div>' + (icon || '') + '<div class="t">' + esc(txt) + (note ? '<div class="dim">' + esc(note) + '</div>' : '') + '</div><div class="pts mono">+' + pts + '</div></div>';
  }

  function render(gulp) {
    var d = new Date(), sc = score(), mx = maxScore(), c = coins();
    var h = '<div class="top"><a class="home mono" href="../deck/">⟵ SAM</a><span class="brand mono">SIP//DAY</span><span class="date">วัน' + ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'][d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS_TH[d.getMonth()] + '</span>' +
      (c === null ? '' : '<span class="coins mono">🪙 ' + c + '</span>') + '<button class="gear" data-a="set">⚙︎</button></div><div class="cols">';

    /* glass pane */
    h += '<div class="pane"><div class="ph"><b>น้ำวันนี้</b><span class="n mono">' + S.glasses + ' / ' + S.goal + ' แก้ว</span></div>' + glassHtml() +
      '<div class="grow"><button class="pri" data-a="drink"' + (S.glasses >= S.goal ? ' disabled' : '') + '>' + (S.glasses ? 'ดื่มอีกแก้ว' : 'แตะ = ดื่มไปหนึ่งแก้ว') + '</button>' +
      (S.glasses ? '<button class="undo" data-a="undrink">แตะพลาด</button>' : '') + '</div></div>';

    /* checklist pane */
    h += '<div class="pane"><div class="ph"><b>ของประจำวัน</b></div>';
    todayMeds().forEach(function (m) { h += row('', S.meds[m.id], m.t, PTS.med, 'data-a="med" data-id="' + m.id + '"', m.note, m.icon); });
    var ex = onExtras();
    if (ex.length) h += '<div class="sub">ส่วนเสริม</div>';
    ex.forEach(function (x) {
      if (x.multi) {
        var pages = ''; for (var i = 0; i < Math.min(S.read, 12); i++) pages += '<i></i>';
        h += '<div class="row readrow' + (S.read ? ' on' : '') + '"><div class="box">' + (S.read ? '✓' : '') + '</div><div class="t">' + esc(x.t) +
          '<div class="dim">' + (S.read ? 'วันนี้อ่านไป ' + S.read + ' รอบ' + (S.read >= READ_PAID ? ' (คะแนนเต็มแล้ว อ่านต่อได้)' : '') : 'ทีละนิดก็นับ') + '</div>' +
          (S.read ? '<div class="pages">' + pages + '</div>' : '') + '</div>' +
          '<div class="rctl">' + (S.read ? '<button data-a="readless">-</button>' : '') + '<span class="cnt mono">' + S.read + ' รอบ</span><button class="pri" data-a="read">+ อ่านอีกรอบ</button></div></div>';
      } else {
        h += row('', S.ex[x.id], x.t, PTS.extra, 'data-a="ex" data-id="' + x.id + '"');
      }
    });
    h += gachaHtml() + '</div>';

    /* score pane */
    var week = '';
    for (var k = 6; k >= 0; k--) {
      var day = new Date(d.getFullYear(), d.getMonth(), d.getDate() - k), key = dk(day);
      var rec = k === 0 ? { s: sc, m: mx } : S.hist[key], f = rec && rec.m ? Math.min(1, rec.s / rec.m) : 0;
      week += '<div class="day' + (k === 0 ? ' today' : '') + '"><div class="dot"><i style="height:' + Math.round(f * 100) + '%"></i></div>' + DAYS_TH[day.getDay()] + '</div>';
    }
    h += '<div class="pane"><div class="ph"><b>คะแนนวันนี้</b></div><div class="big mono">' + sc + ' <small>/ ' + mx + '</small></div>' +
      '<div class="bar"><i style="width:' + Math.round(sc / mx * 100) + '%"></i></div>' +
      '<div class="to">คะแนนเข้ากระเป๋ากลางของอาเธอร์</div><div class="dim" style="margin-top:10px">7 วันล่าสุด</div><div class="week">' + week + '</div>' +
      '<div class="bonus"><b>โบนัสวันนี้</b><br>' +
      '<span class="' + (S.glasses >= S.goal ? 'ok' : '') + '">' + (S.glasses >= S.goal ? '✓ ' : '') + 'ดื่มน้ำครบ ' + S.goal + ' แก้ว +' + PTS.bonusWater + '</span><br>' +
      '<span class="' + (allTicked() ? 'ok' : '') + '">' + (allTicked() ? '✓ ' : '') + 'ติ๊กครบทุกช่อง +' + PTS.bonusAll + '</span></div></div>';

    h += stHtml() + '</div>';
    if (sheet) h += settingsHtml();
    A.innerHTML = h;
    if (gulp) { var g = document.getElementById('glass'); if (g) { g.className += ' gulp'; } }
  }

  function gachaHtml() {
    var g = S.gacha, h = '<div class="sub">กาชาประจำวัน</div>';
    if (!g) return h + '<div class="gacha closed" data-a="gacha"><div class="capsule"></div><div class="gt">แตะเพื่อสุ่มภารกิจของวันนี้</div><div class="dim">ธรรมดา +2 · หายาก +3 · ตำนาน +5</div></div>';
    var r = rareOf(g.r);
    h += '<div class="gacha r-' + g.r + (g.fresh ? ' pop' : '') + (g.done ? ' won' : '') + '"><div class="rare">★ ' + esc(r.t) + ' <span class="mono">+' + r.p + '</span></div><div class="gt">' + esc(g.t) + '</div>';
    if (g.done === true) h += '<div class="ok">ทำได้แล้ว เก่งมาก</div><button class="undo" data-a="gundo">แตะพลาด</button>';
    else if (g.done === false) h += '<div class="dim">วันนี้ไม่เป็นไร พรุ่งนี้สุ่มใหม่</div><button class="undo" data-a="gundo">แตะพลาด</button>';
    else h += '<div class="gbtn"><button class="pri" data-a="gyes">ทำได้แล้ว</button><button data-a="gno">วันนี้ไม่ไหว</button>' + (g.rerolled ? '' : '<button data-a="gacha">สุ่มใหม่ (1 ครั้ง)</button>') + '</div>';
    return h + '</div>';
  }

  function settingsHtml() {
    var h = '<div class="sheet" data-a="close"><div class="in" data-stop="1"><h3 class="mono">ตั้งค่า</h3>' +
      '<div>จำนวนแก้วต่อวัน</div><div class="step"><button data-a="goal" data-d="-1">−</button><b class="mono">' + S.goal + '</b><button data-a="goal" data-d="1">+</button></div>' +
      '<div>ในแก้ว</div><div class="step"><button data-a="clear" data-v="0"' + (S.clear ? '' : ' class="pri"') + '>สีแดงทับทิม</button>&nbsp;&nbsp;<button data-a="clear" data-v="1"' + (S.clear ? ' class="pri"' : '') + '>น้ำใส</button></div>' +
      '<div style="margin-bottom:6px">ส่วนเสริมที่เปิดไว้</div>';
    h += row('', !!S.on.protein, 'โปรตีน (เปิดเมื่อของมาส่ง)', PTS.med, 'data-a="on" data-id="protein"');
    EXTRAS.forEach(function (x) { h += row('', !!S.on[x.id], x.t, x.multi ? '1 ต่อรอบ' : PTS.extra, 'data-a="on" data-id="' + x.id + '"'); });
    var c = S.calc, ns = calcNext(S.day), when = '';
    if (ns !== null) {
      var a0 = new Date((ns - (c.before || 7)) * DAYMS), a1 = new Date((ns - 1) * DAYMS);
      when = calcOn(S.day) ? 'อยู่ในช่วงกินแล้ว ถึง ' + a1.getDate() + ' ' + MONTHS_TH[a1.getMonth()] : 'ช่วงถัดไป ' + a0.getDate() + ' ' + MONTHS_TH[a0.getMonth()] + ' ถึง ' + a1.getDate() + ' ' + MONTHS_TH[a1.getMonth()];
    }
    h += '<div style="margin:12px 0 4px">แคลเซียม (ช่วงที่หมอให้กิน)</div>' +
      '<div class="step">วันเริ่มรอบล่าสุด&nbsp;<input type="date" class="tin date" data-a="calcdate" value="' + esc(c.last || '') + '">&nbsp;<button data-a="calctoday">วันนี้</button></div>' +
      '<div class="step">รอบยาว&nbsp;<button data-a="calclen" data-d="-1">−</button><b class="mono">' + (c.len || 28) + '</b><button data-a="calclen" data-d="1">+</button>&nbsp;วัน</div>' +
      '<div class="step">กินก่อนเริ่มรอบ&nbsp;<button data-a="calcbefore" data-d="-1">−</button><b class="mono">' + (c.before || 7) + '</b><button data-a="calcbefore" data-d="1">+</button>&nbsp;วัน</div>' +
      '<div class="dim">' + (c.last ? esc(when) : 'ใส่วันเริ่มรอบล่าสุดก่อน ช่องแคลเซียมจะขึ้นเองตามช่วง') + '</div>';
    h += '<div class="grow" style="margin-top:10px"><button class="pri" data-a="close">เสร็จแล้ว</button></div></div></div>';
    return h;
  }

  /* ---------- events ---------- */
  A.addEventListener('click', function (e) {
    var t = e.target, el = null;
    while (t && t !== A) {
      if (t.getAttribute && t.getAttribute('data-stop') && !(e.target.getAttribute && e.target.getAttribute('data-a'))) {
        /* tapping inside the settings card but not on a control */
        var p = e.target; while (p && p !== t && !(p.getAttribute && p.getAttribute('data-a'))) p = p.parentNode;
        if (p === t || !p) return;
      }
      if (t.getAttribute && t.getAttribute('data-a')) { el = t; break; }
      if (t.id === 'glass') { drink(t); return; }
      t = t.parentNode;
    }
    if (!el || el.disabled) return;
    var a = el.getAttribute('data-a'), id = el.getAttribute('data-id');
    if (a === 'drink') drink(el);
    else if (a === 'undrink') undrink();
    else if (a === 'med') toggleMed(id, el);
    else if (a === 'ex') toggleExtra(id, el);
    else if (a === 'read') readMore(el);
    else if (a === 'readless') readLess();
    else if (a === 'gacha') drawGacha();
    else if (a === 'gyes') gachaDone(true, el);
    else if (a === 'gno') gachaDone(false, el);
    else if (a === 'gundo') gachaUndo();
    else if (a === 'set') { sheet = true; render(); }
    else if (a === 'close') { sheet = false; render(); }
    else if (a === 'goal') { S.goal = Math.max(1, Math.min(16, S.goal + (+el.getAttribute('data-d')))); if (S.glasses > S.goal) S.glasses = S.goal; save(); render(); }
    else if (a === 'clear') { S.clear = el.getAttribute('data-v') === '1'; save(); render(); }
    else if (a === 'on') { S.on[id] = !S.on[id]; save(); render(); }
    else if (a === 'win') winTick(id, el);
    else if (a === 'slip') slip(id, el);
    else if (a === 'calctoday') { S.calc.last = toIso(new Date()); save(); render(); }
    else if (a === 'calclen') { S.calc.len = Math.max(20, Math.min(45, (S.calc.len || 28) + (+el.getAttribute('data-d')))); save(); render(); }
    else if (a === 'calcbefore') { S.calc.before = Math.max(1, Math.min(14, (S.calc.before || 7) + (+el.getAttribute('data-d')))); save(); render(); }
  });

  function toIso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  A.addEventListener('input', function (e) {
    var t = e.target, k = t && t.getAttribute && t.getAttribute('data-draft');
    if (k) draft[k] = t.value;
  });
  A.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.getAttribute && t.getAttribute('data-a') === 'calcdate') {
      var v = String(t.value || ''); if (/^\d{4}-\d{2}-\d{2}$/.test(v)) { S.calc.last = v; save(); render(); }
    }
  });
  /* back to SAM//OS: ` or Esc twice (same as the other apps) */
  var escT = 0;
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var k = e.key || '';
    if (k === '`') { location.href = '../deck/'; return; }
    if (k === 'Escape' || k === 'UIKeyInputEscape' || e.keyCode === 27) {
      if (sheet) { sheet = false; render(); return; }
      if (Date.now() - escT < 900) location.href = '../deck/'; else escT = Date.now();
    }
  });

  /* a new day while the app sits open: check when it comes back to the front, and once a minute */
  function wake() { if (roll()) { sheet = false; render(); } }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
  window.addEventListener('pageshow', wake);
  setInterval(wake, 60000);

  S = load(); roll(); render();
  window.SIP = { state: function () { return S; }, score: score, maxScore: maxScore, drink: drink, readMore: readMore, toggleMed: toggleMed, roll: roll, render: render, drawGacha: drawGacha, gachaDone: gachaDone, GACHA: GACHA, todayMeds: todayMeds, calcOn: calcOn, winTick: winTick, slip: slip };
  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
})();
