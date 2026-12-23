/* VAULT art · original drawings by Claude for Esther (no outside images)
   ART.athena: Athena herself, helmet and crest, raising her hand in blessing, owl at her side
   ART.thief : น้อง thief, eye mask and beret, a bag of notes, a lipstick kiss */
(function (root) {
  var athena =
  '<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" class="art">' +
  '<defs><radialGradient id="ah" cx="50%" cy="42%" r="55%"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset=".55" stop-color="#e8c77a" stop-opacity=".35"/><stop offset="1" stop-color="#e8c77a" stop-opacity="0"/></radialGradient>' +
  '<linearGradient id="arobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3e4"/><stop offset="1" stop-color="#e6d3b8"/></linearGradient></defs>' +
  '<circle cx="60" cy="58" r="56" fill="url(#ah)"/>' +
  /* rays */
  '<g stroke="#ffe9a8" stroke-width="1.4" stroke-linecap="round" opacity=".7">' +
  '<line x1="60" y1="4" x2="60" y2="14"/><line x1="26" y1="16" x2="32" y2="24"/><line x1="94" y1="16" x2="88" y2="24"/><line x1="10" y1="46" x2="20" y2="48"/><line x1="110" y1="46" x2="100" y2="48"/></g>' +
  /* robe */
  '<path d="M38 82 Q60 74 82 82 L96 140 L24 140 Z" fill="url(#arobe)"/>' +
  '<path d="M50 84 Q52 112 46 140 M66 84 Q70 112 74 140 M58 86 L58 140" stroke="#d4bd98" stroke-width="1.2" fill="none"/>' +
  '<path d="M40 96 Q60 102 80 96" stroke="#e8c77a" stroke-width="3" fill="none"/>' +
  /* aegis brooch */
  '<circle cx="60" cy="88" r="4" fill="#e8c77a" stroke="#a8823c" stroke-width="1"/>' +
  /* left arm holding spear */
  '<path d="M40 86 Q30 100 34 114" stroke="#f3d7c4" stroke-width="7" stroke-linecap="round" fill="none"/>' +
  '<line x1="30" y1="40" x2="36" y2="138" stroke="#a8823c" stroke-width="2.2"/><path d="M30 40 l-3 -9 l6 0 z" fill="#e8c77a" transform="rotate(-4 30 40)"/>' +
  /* raised blessing hand */
  '<path d="M80 86 Q94 76 96 60" stroke="#f3d7c4" stroke-width="7" stroke-linecap="round" fill="none"/>' +
  '<ellipse cx="97" cy="54" rx="5" ry="7" fill="#f3d7c4"/>' +
  '<g fill="#fff6d6"><path d="M104 40 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z"/><path d="M90 36 l1 2.6 2.6 1 -2.6 1 -1 2.6 -1 -2.6 -2.6 -1 2.6 -1z"/><path d="M110 58 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1z"/></g>' +
  /* hair */
  '<path d="M44 52 Q42 76 48 84 L72 84 Q78 76 76 52 Z" fill="#5a3a24"/>' +
  /* face */
  '<ellipse cx="60" cy="58" rx="13" ry="15" fill="#f6dcc8"/>' +
  '<path d="M53 59 q3 -2 5 0 M63 59 q3 -2 5 0" stroke="#4a2a1c" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
  '<path d="M56 66 q4 3 8 0" stroke="#c46a7a" stroke-width="1.4" fill="none" stroke-linecap="round"/>' +
  '<circle cx="52" cy="63" r="2" fill="#f2a7c3" opacity=".6"/><circle cx="68" cy="63" r="2" fill="#f2a7c3" opacity=".6"/>' +
  /* helmet + crest */
  '<path d="M45 52 Q46 36 60 34 Q74 36 75 52 Q68 46 60 46 Q52 46 45 52 Z" fill="#e8c77a" stroke="#a8823c" stroke-width="1"/>' +
  '<path d="M48 50 Q60 44 72 50" stroke="#a8823c" stroke-width="1" fill="none"/>' +
  '<path d="M60 34 Q48 18 66 12 Q86 10 84 30 Q78 22 70 24 Q64 26 60 34 Z" fill="#c9355f"/>' +
  '<path d="M64 16 Q76 14 80 24" stroke="#f2a7c3" stroke-width="1.2" fill="none"/>' +
  /* owl on shoulder */
  '<g transform="translate(70 70)"><ellipse cx="9" cy="10" rx="8" ry="9" fill="#8a6a4a"/><circle cx="6" cy="7" r="3" fill="#fff6d6"/><circle cx="12" cy="7" r="3" fill="#fff6d6"/>' +
  '<circle cx="6" cy="7" r="1.3" fill="#2a1a10"/><circle cx="12" cy="7" r="1.3" fill="#2a1a10"/><path d="M8 10 l1 2 1 -2z" fill="#e8c77a"/><path d="M2 2 l3 3 M16 2 l-3 3" stroke="#8a6a4a" stroke-width="2"/></g>' +
  '</svg>';

  var thief =
  '<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" class="art">' +
  '<defs><radialGradient id="tm" cx="50%" cy="40%" r="55%"><stop offset="0" stop-color="#c08bd8" stop-opacity=".55"/><stop offset="1" stop-color="#c08bd8" stop-opacity="0"/></radialGradient></defs>' +
  '<circle cx="60" cy="58" r="54" fill="url(#tm)"/>' +
  /* moon */
  '<path d="M98 14 a12 12 0 1 0 8 20 a9 9 0 1 1 -8 -20z" fill="#f8ecf2" opacity=".85"/>' +
  /* body: striped top */
  '<path d="M36 90 Q60 80 84 90 L92 140 L28 140 Z" fill="#2a0a22"/>' +
  '<g stroke="#f8ecf2" stroke-width="3" opacity=".9"><line x1="34" y1="100" x2="86" y2="100"/><line x1="32" y1="112" x2="88" y2="112"/><line x1="30" y1="124" x2="90" y2="124"/><line x1="29" y1="136" x2="91" y2="136"/></g>' +
  /* cape collar */
  '<path d="M40 88 Q60 98 80 88 L84 94 Q60 106 36 94 Z" fill="#571a3f"/>' +
  /* hair */
  '<path d="M42 50 Q36 76 46 82 Q52 84 52 74 L68 74 Q68 84 74 82 Q84 76 78 50 Z" fill="#1a0a12"/>' +
  /* face */
  '<ellipse cx="60" cy="62" rx="14" ry="16" fill="#f6dcc8"/>' +
  /* eye mask */
  '<path d="M44 58 Q52 52 60 57 Q68 52 76 58 Q74 66 66 64 Q60 62 54 64 Q46 66 44 58 Z" fill="#1a0a12"/>' +
  '<ellipse cx="53" cy="59" rx="3" ry="2.2" fill="#f8ecf2"/><ellipse cx="67" cy="59" rx="3" ry="2.2" fill="#f8ecf2"/>' +
  '<circle cx="53.6" cy="59.3" r="1.2" fill="#1a0a12"/><circle cx="67.6" cy="59.3" r="1.2" fill="#1a0a12"/>' +
  /* sly smile with red lips */
  '<path d="M54 70 Q60 75 67 69" stroke="#c9355f" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
  '<circle cx="50" cy="67" r="2" fill="#f2a7c3" opacity=".7"/><circle cx="70" cy="67" r="2" fill="#f2a7c3" opacity=".7"/>' +
  /* beret */
  '<path d="M42 50 Q44 34 62 34 Q82 36 80 50 Q70 44 60 45 Q50 45 42 50 Z" fill="#571a3f"/>' +
  '<ellipse cx="62" cy="36" rx="20" ry="7" fill="#7a2a56"/><circle cx="64" cy="29" r="2.4" fill="#7a2a56"/>' +
  /* hand + money bag */
  '<path d="M82 94 Q94 96 96 108" stroke="#f6dcc8" stroke-width="6" stroke-linecap="round" fill="none"/>' +
  '<path d="M88 110 Q84 132 100 134 Q116 132 112 110 Q106 104 100 106 Q94 104 88 110 Z" fill="#c9a36a" stroke="#8a6a3a" stroke-width="1"/>' +
  '<path d="M94 106 q6 -6 12 0" stroke="#8a6a3a" stroke-width="2" fill="none"/>' +
  '<text x="100" y="126" font-size="13" text-anchor="middle" fill="#5a3a1a" font-family="sans-serif" font-weight="bold">฿</text>' +
  /* lipstick kiss */
  '<g transform="translate(14 104) rotate(-14)"><path d="M0 6 Q4 0 8 4 Q12 0 16 6 Q12 9 8 8 Q4 9 0 6 Z" fill="#e0457a"/><path d="M1 7 Q8 15 15 7 Q8 11 1 7 Z" fill="#c9355f"/></g>' +
  /* a torn fake note falling */
  '<g transform="translate(12 128) rotate(18)" opacity=".8"><rect width="14" height="8" fill="#cfe8c4"/><path d="M14 0 l-3 3 3 2 -3 3" stroke="#2a0a22" stroke-width="1" fill="none"/></g>' +
  '</svg>';

  root.ART = { athena: athena, thief: thief };
})(this);
