/* หน้าอาเธอร์ร่างใหม่: แวมไพร์โกธิคอีโม ตัวซีด ปากดำแดง
   วาดเป็น SVG ใหม่ทุกครั้งที่อารมณ์เปลี่ยนหรือกะพริบตา (iOS 12: ES5 only, no SVG path transitions) */
(function () {
  'use strict';
  var INK = '#14020a', SKIN = '#f4e8ee', SHADE = '#d9b9cb';
  var EMO = {
    idle:     { th: 'ปกติ', e: ['open', 'open'], b: 'calm', m: 'smile' },
    happy:    { th: 'ดีใจ', e: ['happy', 'happy'], b: 'up', m: 'open', fx: ['blush'] },
    joy:      { th: 'ดีใจสุดๆ', e: ['star', 'star'], b: 'up', m: 'open', fx: ['blush', 'bats', 'spk'], cls: 'bounce' },
    love:     { th: 'เขิน รักเลย', e: ['heart', 'heart'], b: 'up', m: 'smile', fx: ['blush'], cls: 'beat' },
    naughty:  { th: 'ขี้แกล้ง', e: ['happy', 'half'], b: 'smug', m: 'tongue', fx: ['blush'] },
    smug:     { th: 'ยิ้มเยาะ ภูมิใจ', e: ['half', 'half'], b: 'smug', m: 'smirk', look: [6, 0] },
    sulk:     { th: 'งอน', e: ['half', 'half'], b: 'cross', m: 'pout', fx: ['puff'], look: [10, 3] },
    angry:    { th: 'โกรธแบบน่ารัก', e: ['angry', 'angry'], b: 'angry', m: 'frown', fx: ['steam', 'red'], cls: 'shake' },
    sad:      { th: 'เศร้า', e: ['sad', 'sad'], b: 'sad', m: 'frown', fx: ['tear'], look: [0, 5] },
    surprised:{ th: 'ตกใจ', e: ['wide', 'wide'], b: 'high', m: 'o' },
    confused: { th: 'งง', e: ['open', 'wide'], b: 'odd', m: 'wavy', fx: ['q'], look: [-4, 0] },
    thinking: { th: 'กำลังคิด', e: ['open', 'open'], b: 'odd', m: 'flat', fx: ['dots'], look: [9, -7] },
    sleepy:   { th: 'ง่วง', e: ['sleepy', 'sleepy'], b: 'sad', m: 'flat', cls: 'sway' },
    sleep:    { th: 'หลับ', e: ['sleep', 'sleep'], b: 'calm', m: 'flat', fx: ['zzz'], cls: 'dim' },
    tipsy:    { th: 'มึน', e: ['sleepy', 'happy'], b: 'odd', m: 'wavy', fx: ['blush'], cls: 'sway' },
    calm:     { th: 'ใจสงบ', e: ['happy', 'happy'], b: 'calm', m: 'smile' },
    touched:  { th: 'ซึ้ง', e: ['heart', 'heart'], b: 'sad', m: 'smile', fx: ['tear', 'blush'] },
    shy:      { th: 'เขิน', e: ['half', 'half'], b: 'sad', m: 'pout', fx: ['puff'], look: [-12, 6] },
    meh:      { th: 'เฉยๆ', e: ['half', 'half'], b: 'calm', m: 'flat' }
  };
  var ORDER = ['idle','happy','joy','love','naughty','smug','sulk','angry','sad','surprised','confused','thinking','sleepy','sleep'];
  var BROW = {
    calm:  ['M120 96 Q148 86 176 94', 'M224 94 Q252 86 280 96'],
    up:    ['M120 90 Q148 78 176 88', 'M224 88 Q252 78 280 90'],
    high:  ['M120 84 Q148 70 176 80', 'M224 80 Q252 70 280 84'],
    angry: ['M122 86 Q150 90 178 102', 'M222 102 Q250 90 278 86'],
    cross: ['M122 92 Q150 92 178 100', 'M222 100 Q250 92 278 92'],
    sad:   ['M122 100 Q150 88 176 86', 'M224 86 Q250 88 278 100'],
    smug:  ['M120 96 Q148 88 176 96', 'M224 88 Q252 76 280 88'],
    odd:   ['M120 94 Q148 86 176 92', 'M224 84 Q252 74 280 86']
  };
  function star(x, y, r) {
    var p = [], i, a, rr;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? r * 0.45 : r; p.push((x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1)); }
    return 'M' + p.join(' L') + ' Z';
  }
  function heart(x, y, s) {
    return 'M' + x + ' ' + (y + s * 0.9) + ' C' + (x - s * 1.3) + ' ' + (y + s * 0.05) + ' ' + (x - s * 0.9) + ' ' + (y - s) + ' ' + x + ' ' + (y - s * 0.35) +
      ' C' + (x + s * 0.9) + ' ' + (y - s) + ' ' + (x + s * 1.3) + ' ' + (y + s * 0.05) + ' ' + x + ' ' + (y + s * 0.9) + ' Z';
  }
  function wing(cx, cy, s, y0) { var o = s === 'l' ? -1 : 1; return '<path d="M' + (cx + o * 29) + ' ' + y0 + ' L' + (cx + o * 47) + ' ' + (y0 - 11) + '" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>'; }
  function eye(cx, cy, t, s, lk) {
    var dx = lk[0], dy = lk[1], id = 'af-c' + s, h = '';
    h += '<ellipse cx="' + cx + '" cy="' + (cy + 5) + '" rx="46" ry="36" fill="url(#af-smoke)"/>';   /* smoky emo shadow */
    if (t === 'happy') return h + '<path d="M' + (cx - 28) + ' ' + (cy + 8) + ' Q' + cx + ' ' + (cy - 22) + ' ' + (cx + 28) + ' ' + (cy + 8) + '" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/>' + wing(cx, cy, s, cy - 2);
    if (t === 'blink') return h + '<path d="M' + (cx - 30) + ' ' + (cy + 2) + ' Q' + cx + ' ' + (cy + 9) + ' ' + (cx + 30) + ' ' + (cy + 2) + '" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' + wing(cx, cy, s, cy);
    if (t === 'sleep') return h + '<path d="M' + (cx - 28) + ' ' + cy + ' Q' + cx + ' ' + (cy + 15) + ' ' + (cx + 28) + ' ' + cy + '" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' + wing(cx, cy, s, cy - 1);
    var ry = t === 'wide' ? 30 : 24, ir = t === 'wide' ? 11 : 16, ix = cx + dx, iy = cy + 2 + dy;
    h += '<clipPath id="' + id + '"><ellipse cx="' + cx + '" cy="' + cy + '" rx="30" ry="' + ry + '"/></clipPath>';
    h += '<g clip-path="url(#' + id + ')"><ellipse cx="' + cx + '" cy="' + cy + '" rx="30" ry="' + ry + '" fill="#fff2f6"/>';
    if (t === 'heart') h += '<path d="' + heart(ix, iy, 15) + '" fill="#ff2e4d"/>';
    else if (t === 'star') h += '<path d="' + star(ix, iy, 19) + '" fill="#ffd166"/>';
    else h += '<circle cx="' + ix + '" cy="' + iy + '" r="' + ir + '" fill="url(#af-iris)"/><circle cx="' + ix + '" cy="' + iy + '" r="' + (ir * 0.4) + '" fill="' + INK + '"/>';
    h += '<circle cx="' + (ix - 5) + '" cy="' + (iy - 6) + '" r="4.5" fill="#fff"/><circle cx="' + (ix + 5) + '" cy="' + (iy + 5) + '" r="2" fill="#fff"/>';
    var o = s === 'l' ? -1 : 1, lid = null, lash;
    if (t === 'half') lid = [-30, -30, -2, -2];
    if (t === 'sleepy') lid = [-30, -30, 9, 9];
    if (t === 'angry') lid = s === 'l' ? [-30, -30, 4, -14] : [-30, -30, -14, 4];
    if (t === 'sad') lid = s === 'l' ? [-30, -30, -16, -2] : [-30, -30, -2, -16];
    if (lid) {
      h += '<path d="M' + (cx - 34) + ' ' + (cy + lid[0]) + ' L' + (cx + 34) + ' ' + (cy + lid[1]) + ' L' + (cx + 34) + ' ' + (cy + lid[2]) + ' L' + (cx - 34) + ' ' + (cy + lid[3]) + ' Z" fill="' + SKIN + '"/></g>';
      lash = '<path d="M' + (cx - 31) + ' ' + (cy + lid[3]) + ' L' + (cx + 31) + ' ' + (cy + lid[2]) + '" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
      return h + lash + wing(cx, cy, s, cy + (s === 'l' ? lid[3] : lid[2]));
    }
    h += '</g><path d="M' + (cx - 31) + ' ' + (cy - 4) + ' Q' + cx + ' ' + (cy - ry - 10) + ' ' + (cx + 31) + ' ' + (cy - 4) + '" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/>';
    h += '<path d="M' + (cx - 25) + ' ' + (cy + ry - 5) + ' Q' + cx + ' ' + (cy + ry + 5) + ' ' + (cx + 25) + ' ' + (cy + ry - 5) + '" stroke="#3a0a1e" stroke-width="2.5" fill="none" opacity=".7"/>';
    return h + wing(cx, cy, s, cy - 6);
  }
  var FANG_L = '<path d="M187 192 L190.5 202 L194 192.5 Z" fill="#fff7fa"/>', FANG_R = '<path d="M206 192.5 L209.5 202 L213 192 Z" fill="#fff7fa"/>';
  var LIP = 'fill="url(#af-lip)" stroke="#120207" stroke-width="1.5" stroke-linejoin="round"', SHINE = function (x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="2.2" fill="#fff" opacity=".35"/>'; };
  var MOUTH = {
    smile: '<path d="M170 186 C180 184 190 182 196 186 L200 189 L204 186 C210 182 220 184 230 186 C222 206 178 206 170 186 Z" ' + LIP + '/>' + FANG_L + FANG_R + SHINE(206, 198),
    open:  '<path d="M170 183 Q200 190 230 183 Q224 220 200 222 Q176 220 170 183 Z" fill="#1a0508" stroke="url(#af-lipS)" stroke-width="7" stroke-linejoin="round"/><ellipse cx="200" cy="213" rx="13" ry="5" fill="#c8173c"/><path d="M181 187 L185 201 L189 188 Z" fill="#fff7fa"/><path d="M211 188 L215 201 L219 187 Z" fill="#fff7fa"/>',
    o:     '<ellipse cx="200" cy="197" rx="10" ry="13" fill="#1a0508" stroke="url(#af-lipS)" stroke-width="7"/>',
    pout:  '<path d="M186 196 C190 186 210 186 214 196 C210 207 190 207 186 196 Z" ' + LIP + '/><path d="M192 196 Q200 199 208 196" stroke="#120207" stroke-width="1.5" fill="none"/>' + SHINE(202, 201),
    frown: '<path d="M174 204 C182 188 218 188 226 204 C216 209 184 209 174 204 Z" ' + LIP + '/><path d="M180 202 Q200 197 220 202" stroke="#120207" stroke-width="1.5" fill="none"/>',
    flat:  '<path d="M178 194 C190 189 210 189 222 194 C210 202 190 202 178 194 Z" ' + LIP + '/><path d="M180 194 Q200 196 220 194" stroke="#120207" stroke-width="1.5" fill="none"/>' + SHINE(205, 198),
    smirk: '<path d="M178 197 C196 198 214 193 228 182 C226 199 206 208 178 197 Z" ' + LIP + '/><path d="M210 197 L213 207 L217 195 Z" fill="#fff7fa"/>',
    tongue:'<path d="M178 185 Q200 192 222 185 Q217 207 200 208 Q183 207 178 185 Z" fill="#1a0508" stroke="url(#af-lipS)" stroke-width="6" stroke-linejoin="round"/><path d="M190 201 Q200 228 210 201 Z" fill="#ff6f91"/>' + FANG_L,
    wavy:  '<path d="M180 197 Q190 188 199 197 Q208 206 216 195 Q220 190 224 193" stroke="url(#af-lipS)" stroke-width="9" fill="none" stroke-linecap="round"/>'
  };
  var BAT = function (x, y, s) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 0 C-4 -6 -10 -6 -16 -2 C-12 -2 -10 2 -12 5 C-8 2 -4 4 -3 6 L0 3 L3 6 C4 4 8 2 12 5 C10 2 12 -2 16 -2 C10 -6 4 -6 0 0 Z" fill="#ff4d6d"/>'; };
  /* two looks: 'count' = Victorian count, platinum hair, red eyes, green waistcoat (default)
                 'emo'   = black emo fringe, black-red lips (the first draft) */
  var LOOK = 'count';
  try { if (localStorage.getItem('arthur-look') === 'emo') LOOK = 'emo'; } catch (e) {}
  var PAL = {
    count: { lip: ['#e8909c', '#c25866', '#7a2533'], lipS: ['#7a2533', '#c9566a', '#7a2533'], smoke: '#a3122f', smokeA: '.42', brow: '#8c7b68', skin: ['#fcfafa', '#f2eaea', '#dccdd1'] },
    emo:   { lip: ['#b3132f', '#4a0612', '#120207'], lipS: ['#120207', '#9e1230', '#120207'], smoke: '#4a0f2a', smokeA: '.55', brow: '#1a0a12', skin: ['#fbf3f6', SKIN, '#dcc6d2'] }
  };
  var HEAD = 'translate(68 1.7) scale(.66)';   /* the count is drawn smaller, so his collar and waistcoat fit under his chin */
  var BLOOD = '<path d="M215 196 C213.5 203 214 209 216.5 212 C219 209 219 203 217.5 196 Z" fill="#b3132f"/>';
  function svg(k, o) {
    var e = EMO[k] || EMO.idle, lk = o.look || e.look || [0, 0], fx = e.fx || [], h = '', look = o.style || LOOK, P = PAL[look] || PAL.count;
    var has = function (f) { return fx.indexOf(f) >= 0; };
    var g3 = function (c) { return '<stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/>'; };
    h += '<svg viewBox="0 0 400 240" aria-hidden="true"><defs>' +
      '<radialGradient id="af-iris" cx="45%" cy="40%"><stop offset="0" stop-color="#ff8fa8"/><stop offset=".55" stop-color="#c8173c"/><stop offset="1" stop-color="#4a0612"/></radialGradient>' +
      '<radialGradient id="af-lip" cx="50%" cy="55%">' + g3(P.lip) + '</radialGradient>' +
      '<linearGradient id="af-lipS" x1="0" x2="1">' + g3(P.lipS) + '</linearGradient>' +
      '<radialGradient id="af-smoke"><stop offset=".45" stop-color="' + P.smoke + '" stop-opacity="' + P.smokeA + '"/><stop offset="1" stop-color="' + P.smoke + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="af-skin" cx="50%" cy="45%">' + g3(P.skin) + '</radialGradient>' +
      '<linearGradient id="af-hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f1e4"/><stop offset=".6" stop-color="#e4dcc8"/><stop offset="1" stop-color="#cfc4aa"/></linearGradient></defs>';
    if (has('red')) h += '<ellipse cx="200" cy="130" rx="190" ry="120" fill="#ff2e4d" opacity=".12"/>';
    var face = '';
    /* ears, head */
    face += '<path d="M94 124 C66 108 54 90 48 76 C56 116 70 148 98 164 Z" fill="#ecdde5" stroke="' + SHADE + '" stroke-width="2"/>';
    face += '<path d="M306 124 C334 108 346 90 352 76 C344 116 330 148 302 164 Z" fill="#ecdde5" stroke="' + SHADE + '" stroke-width="2"/>';
    face += '<ellipse cx="200" cy="152" rx="113" ry="124" fill="url(#af-skin)"/>';
    if (has('blush') || has('puff')) { var br = has('puff') ? 26 : 20; face += '<ellipse cx="122" cy="170" rx="' + br + '" ry="' + (br * 0.45) + '" fill="#ff6f91" opacity=".5"/><ellipse cx="278" cy="170" rx="' + br + '" ry="' + (br * 0.45) + '" fill="#ff6f91" opacity=".5"/>'; }
    face += '<path d="M197 152 Q201 161 205 157" stroke="' + SHADE + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    face += eye(150, 130, o.blink ? 'blink' : e.e[0], 'l', lk) + eye(250, 130, o.blink ? 'blink' : e.e[1], 'r', lk);
    var bw = BROW[e.b] || BROW.calm;
    face += '<path d="' + bw[0] + '" stroke="' + P.brow + '" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="' + bw[1] + '" stroke="' + P.brow + '" stroke-width="6.5" fill="none" stroke-linecap="round"/>';
    face += MOUTH[e.m] || MOUTH.smile;
    if (look === 'count' && (e.m === 'smile' || e.m === 'smirk' || e.m === 'tongue')) face += BLOOD;
    if (has('tear')) face += '<path class="dr" d="M128 152 C124 160 124 166 128 168 C132 166 132 160 128 152 Z" fill="#ffb3cb"/>';
    if (look === 'emo') {
      h += '<path d="M72 250 C56 120 96 26 200 20 C304 26 344 120 328 250 Z" fill="#120810"/>' + face;
      /* emo side-swept fringe with a red streak, drawn last so it sits on top */
      h += '<path d="M80 150 C70 70 118 30 200 27 C282 25 332 70 324 130 C314 98 292 82 262 79 C232 76 214 84 196 80 C168 78 146 90 126 101 C108 111 96 126 88 150 Z" fill="#120810"/>';
      h += '<path d="M136 92 C116 104 104 122 100 148 C110 122 126 106 152 96 Z" fill="#120810"/>';
      h += '<path d="M304 84 C272 64 232 60 198 68 C172 74 150 76 126 78" stroke="#c8173c" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>';
    } else {
      /* long platinum hair behind, falling past the shoulders */
      h += '<g transform="' + HEAD + '"><path d="M62 330 C34 220 44 58 200 22 C356 58 366 220 338 330 C318 300 300 262 304 214 L96 214 C100 262 82 300 62 330 Z" fill="url(#af-hair)"/>' +
        '<path d="M70 300 C60 250 66 210 74 180 M330 300 C340 250 334 210 326 180" stroke="#c9bea6" stroke-width="4" fill="none" stroke-linecap="round"/></g>';
      /* neck, black frock coat with gold embroidery, green damask waistcoat, white collar, black cravat, emerald pin */
      h += '<path d="M182 184 L218 184 L222 214 L178 214 Z" fill="#ece3e4"/>';
      h += '<path d="M24 240 C50 214 110 202 168 199 L200 238 L232 199 C290 202 350 214 376 240 Z" fill="#121216"/>';
      h += '<path d="M152 203 C140 214 132 226 126 240 M248 203 C260 214 268 226 274 240" stroke="#9a7840" stroke-width="1.6" fill="none"/>' +
        '<path d="M136 222 c4 -3 8 -1 7 3 M262 222 c-4 -3 -8 -1 -7 3" stroke="#9a7840" stroke-width="1.2" fill="none"/>';
      h += '<path d="M170 201 L200 238 L230 201 L246 240 L154 240 Z" fill="#2e4a36"/>' +
        '<path d="M176 222 q4 -4 8 0 q-4 4 -8 0 M216 222 q4 -4 8 0 q-4 4 -8 0 M168 234 q4 -4 8 0 M224 234 q4 -4 8 0" stroke="#668561" stroke-width="1.2" fill="none"/>' +
        '<circle cx="189" cy="231" r="2.6" fill="#c9a24a"/><circle cx="211" cy="231" r="2.6" fill="#c9a24a"/>';
      h += '<path d="M178 194 L200 217 L222 194 L227 203 L200 229 L173 203 Z" fill="#f4f1ea"/>';
      h += '<path d="M187 210 C193 205 207 205 213 210 L219 236 L200 228 L181 236 Z" fill="#1b1b22"/><path d="M192 214 L187 232 M208 214 L213 232" stroke="#4a4a58" stroke-width="1.4"/>' +
        '<circle cx="200" cy="211" r="4.8" fill="#c9a24a"/><circle cx="200" cy="211" r="3.1" fill="#1f9d5a"/><circle cx="199" cy="210" r="1" fill="#c8f5d8"/>';
      /* head, then the centre-parted waves that frame his face */
      h += '<g transform="' + HEAD + '">' + face +
        '<path d="M200 30 C148 28 100 52 88 108 C80 144 86 180 98 218 C101 190 104 160 114 132 C127 98 158 66 200 46 Z" fill="url(#af-hair)"/>' +
        '<path d="M200 30 C252 28 300 52 312 108 C320 144 314 180 302 218 C299 190 296 160 286 132 C273 98 242 66 200 46 Z" fill="url(#af-hair)"/>' +
        '<path d="M200 30 L200 47 M126 62 C106 92 98 130 102 176 M274 62 C294 92 302 130 298 176" stroke="#c9bea6" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M98 214 C90 236 106 250 94 272 C88 284 96 292 102 296 M302 214 C310 236 294 250 306 272 C312 284 304 292 298 296" stroke="#e4dcc8" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<path d="M150 46 C136 58 126 72 120 88" stroke="#fffaf0" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/></g>';
    }
    /* effects */
    if (has('zzz')) h += '<text class="fl" x="318" y="58" font-family="Itim,sans-serif" font-size="28" fill="#ffb3cb">z Z z</text>';
    if (has('q')) h += '<text class="fl" x="330" y="74" font-family="Itim,sans-serif" font-size="46" fill="#ffd166">?</text>';
    if (has('dots')) h += '<text class="pl" x="316" y="62" font-family="Itim,sans-serif" font-size="34" fill="#ffb3cb">...</text>';
    if (has('steam')) h += '<path class="fl" d="M44 74 C34 64 54 56 44 46 C34 36 54 28 44 18" stroke="#ff6f91" stroke-width="5" fill="none" stroke-linecap="round"/><path class="fl" d="M356 74 C346 64 366 56 356 46 C346 36 366 28 356 18" stroke="#ff6f91" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if (has('spk')) h += '<path class="pl" d="' + star(48, 200, 9) + '" fill="#ffd166"/><path class="pl" d="' + star(352, 196, 7) + '" fill="#ffb3cb"/>';
    if (has('bats')) h += '<g class="fl">' + BAT(44, 46, 1.4) + BAT(356, 40, 1.1) + '</g>';
    return h + '</svg>';
  }

  /* one face on the page; blinking pauses when the page is hidden or the face is gone */
  var el = null, cur = 'idle', base = 'idle', backT = null, blinkT = null, lookNow = null, pats = [], onPat = null;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(o) {
    if (!el) return;
    var e = EMO[cur] || EMO.idle; o = o || {};
    el.innerHTML = svg(cur, { blink: o.blink, look: lookNow });
    el.className = 'aface' + (e.cls ? ' ' + e.cls : '');
  }
  function set(k, hold) {
    cur = EMO[k] ? k : 'idle'; lookNow = null; draw();
    clearTimeout(backT);
    if (hold) backT = setTimeout(function () { cur = base; draw(); }, hold);
  }
  function canBlink() { var t = (EMO[cur] || EMO.idle).e[0]; return t === 'open' || t === 'wide' || t === 'half' || t === 'angry' || t === 'sad'; }
  function blink() {
    clearTimeout(blinkT);
    if (!el || !document.body.contains(el)) { el = null; return; }
    if (!document.hidden && !reduce && canBlink()) {
      draw({ blink: true });
      setTimeout(function () {
        if (cur === 'idle' && Math.random() < 0.4) lookNow = [Math.round((Math.random() * 2 - 1) * 8), Math.round((Math.random() * 2 - 1) * 4)];
        draw();
        if (lookNow) setTimeout(function () { lookNow = null; if (cur === 'idle') draw(); }, 1400);
      }, 130);
    }
    blinkT = setTimeout(blink, 2600 + Math.random() * 2600);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(blinkT); else if (el) blink(); });
  function mount(node, k, react) {
    el = node; base = EMO[k] ? k : 'idle';
    if (react && react.until > Date.now()) { cur = react.k; clearTimeout(backT); backT = setTimeout(function () { cur = base; draw(); }, react.until - Date.now()); }
    else cur = base;
    lookNow = null; draw();
    el.onclick = function () {
      var n = Date.now(); pats = pats.filter(function (x) { return n - x < 4000; }); pats.push(n);
      if (pats.length >= 5) { pats = []; set('angry', 3000); if (onPat) onPat(true); }
      else if (pats.length === 1) { set('love', 2200); if (onPat) onPat(false); }
    };
    blink();
  }
  window.ARTHUR_FACE = { EMO: EMO, svg: svg, style: function (x) { if (PAL[x]) { LOOK = x; try { localStorage.setItem('arthur-look', x); } catch (e) {} draw(); } return LOOK; }, mount: mount, set: set, base: function (k) { base = EMO[k] ? k : 'idle'; }, now: function () { return cur; }, onPat: function (f) { onPat = f; } };
})();
