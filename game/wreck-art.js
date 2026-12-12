// ═══ The Wreck: how it looks (the shapes and the play: game/wreck.js) ═══
// DESIGN.md, The Wreck, the look (changed by the owner after the first look): inky blue, the makers' field's cerise only
// as a glow at its edges; three exceptions: her white (never tinted), the teal of the makers' lamps and inlay and
// of the watchers (light of their own), the octopuses' orange flash. Everything is painted in its own colours (bone,
// plank, the makers' stone) and then lit: one low-resolution light map multiplied over the screen, inky blue, darker low
// down and in the hull, cerise at the edges, with a white hole cut round her, so near her things have their own colours back. What has a
// light of its own is drawn after it.
//   wkTerrain       the level painted once (the cliff and her tunnel; the causeway, its piers and arches, the break and
//                   the makers' arch with the fallen yard; their clamp round the bow; the ship: hull, forecastle,
//                   waist, hatches, the tween deck, the cargo well, rails, the foremast and its yards, sails, shrouds and
//                   stays, the rings; the main mast beyond; their cradle under the keel)
//   drawWKBack      the cavern: its air, the far pillars and shafts, the sea overhead rippling
//   drawWKTerrain   the painted level, the part on screen
//   drawWKWorld     the octopuses
//   drawWKLight     the light map, multiplied
//   drawWKGlow      what has its own light: the makers' teal, the rings' glints, the octopuses' flash, the watchers,
//                   drips and motes, her glow
//   drawWKOverlay   from black; the chapter's end

const WK_C = {ink: '#16121a', rock: '#5c5862', rockD: '#3c3842', rockL: '#7e7a84',
  bone: '#dcd2b4', boneS: '#aca084', boneD: '#706650', plank: '#8c7e66', plankD: '#5c503f', plankL: '#ab9b7c', hull: '#4a3e30', inside: '#2a221c', beam: '#1e1812'};
const WK_TEAL = (a) => `rgba(120,255,230,${a.toFixed(2)})`;
const WK_EMIT = [];                                             // the makers' inlay and lamps: [x, y, w, h, kind] (drawn in their own light)
const wkN = noise2(71, 256);                                    // value noise (engine/paint.js), period 256

// ── painted once ──
function wkRockPat(g){ const c = document.createElement('canvas'); c.width = 64; c.height = 64; const p = c.getContext('2d');
  for(let y = 0; y < 64; y++) for(let x = 0; x < 64; x++){ const n = wkN(x * 0.09, y * 0.16) * 0.55 + wkN(x * 0.3 + 40, y * 0.3) * 0.35 + hash2(x, y + 900) * 0.1;
    p.fillStyle = n < 0.36 ? WK_C.rockD : n > 0.66 ? WK_C.rockL : WK_C.rock; p.fillRect(x, y, 1, 1); }
  return g.createPattern(c, 'repeat'); }
function wkTerrain(){
  const c = document.createElement('canvas'); c.width = WK_W; c.height = WK_H; const g = c.getContext('2d');
  const keep = ctx; ctx = g; WK_EMIT.length = 0;
  try { wkPaint(g); } finally { ctx = keep; }
  return c;
}
function wkPaint(g){
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // the cavern below everything: dark, a floor far down (the ship's cradle stands on it)
  const fl = g.createLinearGradient(0, 860, 0, WK_H); fl.addColorStop(0, 'rgba(30,26,34,0)'); fl.addColorStop(1, 'rgba(22,18,26,0.9)'); R(0, 860, WK_W, WK_H - 860, fl);
  // ── the cliff over her tunnel, the wall under its mouth ──
  const pat = wkRockPat(g);
  g.fillStyle = pat; g.fillRect(0, 0, 110, WK_LIP.roof); g.fillRect(0, WK_LIP.y, WK_LIP.x1, WK_H - WK_LIP.y);
  for(let y = 0; y < WK_LIP.roof; y++){ const e = 110 - Math.floor(hash2(7, y >> 2) * 3); R(e, y, 110 - e, 1, WK_C.rockL); R(108, y, 2, 1, WK_C.rockL); }
  for(let y = WK_LIP.y; y < WK_H; y++){ R(WK_LIP.x1 - 2, y, 2, 1, WK_C.rockL); }
  R(110, WK_LIP.y, WK_LIP.x1 - 110, 2, WK_C.rockL);
  // her tunnel: the makers' conduit, dark panels and pale collars, its thread
  { const t0 = WK_LIP.roof, t1 = WK_LIP.y; R(0, t0, 110, t1 - t0, MAKERS_DARK.inner);
    for(let x = 0; x < 110; x += 28){ R(x, t0, 4, t1 - t0, MAKERS_PALE.face); R(x, t0, 1, t1 - t0, MAKERS_PALE.lit); R(x + 3, t0, 1, t1 - t0, MAKERS_PALE.ink); }
    R(0, t0, 110, 3, MAKERS_PALE.shade); R(0, t1 - 3, 110, 3, MAKERS_PALE.face); R(0, t1 - 3, 110, 1, MAKERS_PALE.lit);
    R(104, t0 - 4, 8, t1 - t0 + 4, MAKERS_PALE.face); R(104, t0 - 4, 1, t1 - t0 + 4, MAKERS_PALE.lit); R(111, t0 - 4, 1, t1 - t0 + 4, MAKERS_PALE.ink);   // its mouth's frame
    WK_EMIT.push([0, t0 + 12, 104, 1, 'thread']); }
  // ── the causeway: the makers' pale cut stone over their dark, a collar every 48, its thread; piers and arches below ──
  const piers = [[300, 20], [450, 20], [800, 22], [960, 20]];
  for(const [px, pw] of piers){ const pg = g.createLinearGradient(0, WK_CW.y, 0, WK_CW.y + 380); pg.addColorStop(0, MAKERS_PALE.face); pg.addColorStop(1, 'rgba(98,94,108,0)');
    g.fillStyle = pg; g.fillRect(px, WK_CW.y + WK_CW.h, pw, 380); R(px, WK_CW.y + WK_CW.h, 1, 380, 'rgba(162,158,172,0.6)'); R(px + pw - 1, WK_CW.y + WK_CW.h, 1, 380, 'rgba(42,38,48,0.8)');
    for(let y = WK_CW.y + 40; y < WK_CW.y + 360; y += 34) R(px, y, pw, 2, 'rgba(42,38,48,0.5)'); }
  const arch = (x0, x1) => { const cx = (x0 + x1) / 2, rw = (x1 - x0) / 2; g.strokeStyle = MAKERS_PALE.shade; g.lineWidth = 5;
    g.beginPath(); g.ellipse(cx, WK_CW.y + WK_CW.h, rw, 40, 0, 0, Math.PI); g.stroke(); g.strokeStyle = MAKERS_PALE.lit; g.lineWidth = 1;
    g.beginPath(); g.ellipse(cx, WK_CW.y + WK_CW.h - 2, rw + 2, 42, 0, 0.1, Math.PI - 0.1); g.stroke(); };
  arch(170, 300); arch(320, 450); arch(822, 960); arch(980, 1110);
  for(const [a, b] of [[WK_CW.x0, WK_CW.gap0], [WK_CW.gap1, WK_CW.x1]]){
    R(a, WK_CW.y, b - a, WK_CW.h, MAKERS_DARK.inner); R(a, WK_CW.y + 9, b - a, 1, MAKERS_DARK.band);
    for(let x = a; x < b; x++){ const ch = hash2(x, 601) < 0.07; R(x, WK_CW.y, 1, 1, ch ? MAKERS_PALE.chip : MAKERS_PALE.lit); R(x, WK_CW.y + 1, 1, 3, ch ? MAKERS_PALE.chip : MAKERS_PALE.face); R(x, WK_CW.y + 4, 1, 1, MAKERS_PALE.ink); }
    for(let x = a + 24; x < b - 4; x += 48){ R(x, WK_CW.y, 5, WK_CW.h, MAKERS_PALE.face); R(x, WK_CW.y, 1, WK_CW.h, MAKERS_PALE.lit); R(x + 4, WK_CW.y, 1, WK_CW.h, MAKERS_PALE.ink); }
    R(a, WK_CW.y + WK_CW.h - 1, b - a, 1, WK_C.ink);
    for(let x = a; x < b; x += 16) if(hash2(x, 602) > 0.22) WK_EMIT.push([x + 1, WK_CW.y + 7, 14, 1, 'thread']); }
  // the break: jagged ends, cracks, rubble on the ledge below it
  for(const [ex, s] of [[WK_CW.gap0, -1], [WK_CW.gap1, 1]]) for(let k = 0; k < 7; k++){ const d = Math.floor(hash2(ex, k + 610) * 4);
    R(s < 0 ? ex - d : ex, WK_CW.y + k * 2, d, 2, 'rgba(0,0,0,0)'); g.clearRect(s < 0 ? ex - d : ex, WK_CW.y + k * 2, d, 2);
    R(s < 0 ? ex - d - 1 : ex + d, WK_CW.y + k * 2, 1, 2, MAKERS_PALE.chip); }
  g.strokeStyle = MAKERS_DARK.seam; g.lineWidth = 1; g.beginPath(); g.moveTo(WK_CW.gap0 - 30, WK_CW.y + 2); g.lineTo(WK_CW.gap0 - 18, WK_CW.y + 8); g.lineTo(WK_CW.gap0 - 6, WK_CW.y + 5); g.stroke();
  R(WK_LOW.x0, WK_LOW.y, WK_LOW.x1 - WK_LOW.x0, 16, MAKERS_DARK.inner); R(WK_LOW.x0, WK_LOW.y, WK_LOW.x1 - WK_LOW.x0, 2, MAKERS_PALE.face); R(WK_LOW.x0, WK_LOW.y, WK_LOW.x1 - WK_LOW.x0, 1, MAKERS_PALE.lit);
  for(let k = 0; k < 14; k++){ const x = WK_LOW.x0 + 20 + hash2(k, 620) * 290, w = 4 + hash2(k, 621) * 8, h = 2 + hash2(k, 622) * 4;
    if(x + w > WK_RUB.x0 - 2 && x < WK_RUB.x1 + 2) continue; R(x, WK_LOW.y - h, w, h, MAKERS_PALE.shade); R(x, WK_LOW.y - h, w, 1, MAKERS_PALE.lit); }
  R(WK_RUB.x0, WK_RUB.y, WK_RUB.x1 - WK_RUB.x0, WK_LOW.y - WK_RUB.y, MAKERS_PALE.shade);
  for(let y = WK_RUB.y; y < WK_LOW.y; y += 6) for(let x = WK_RUB.x0; x < WK_RUB.x1; x += 7){ R(x + ((y >> 1) & 3), y, 6, 1, MAKERS_PALE.ink); }
  R(WK_RUB.x0, WK_RUB.y, WK_RUB.x1 - WK_RUB.x0, 1, MAKERS_PALE.lit);
  // the makers' arch over the break, and the ship's fallen yard lodged on it (what broke the span)
  { const S = MAKERS_PALE, ax0 = 538, ax1 = 702, top = 516;
    for(const px of [ax0, ax1 - 10]){ R(px, top, 10, WK_CW.y - top, S.face); R(px, top, 1, WK_CW.y - top, S.lit); R(px + 9, top, 1, WK_CW.y - top, S.ink);
      for(let y = top + 8; y < WK_CW.y; y += 12) R(px, y, 10, 1, S.shade); }
    g.strokeStyle = S.face; g.lineWidth = 9; g.beginPath(); g.ellipse((ax0 + ax1) / 2, top, (ax1 - ax0) / 2 - 5, 30, 0, Math.PI, 2 * Math.PI); g.stroke();
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.ellipse((ax0 + ax1) / 2, top, (ax1 - ax0) / 2 - 1, 34, 0, Math.PI, 2 * Math.PI); g.stroke();
    g.strokeStyle = S.ink; g.beginPath(); g.ellipse((ax0 + ax1) / 2, top, (ax1 - ax0) / 2 - 9, 26, 0, Math.PI, 2 * Math.PI); g.stroke();
    drawMakersPlaque((ax0 + ax1) / 2, top - 38, 0.4, true);
    WK_EMIT.push([(ax0 + ax1) / 2, top - 35, 0, 0, 'glyph']); }
  wkSpar(g, 486, 468, 786, 512, 6, true);
  // ── the makers' clamp round the bow: a great arc of their pale stone, their thread in it ──
  { const cx = 1130, cy = 612, r = 148; g.lineCap = 'butt';
    g.strokeStyle = MAKERS_PALE.shade; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, r, Math.PI * 1.06, Math.PI * 1.82); g.stroke();
    g.strokeStyle = MAKERS_PALE.face; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, r + 1, Math.PI * 1.06, Math.PI * 1.82); g.stroke();
    g.strokeStyle = MAKERS_PALE.lit; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r + 6, Math.PI * 1.07, Math.PI * 1.81); g.stroke();
    g.strokeStyle = MAKERS_PALE.ink; g.beginPath(); g.arc(cx, cy, r - 6, Math.PI * 1.07, Math.PI * 1.81); g.stroke();
    for(let a = 1.1; a < 1.8; a += 0.09){ const x = cx + Math.cos(a * Math.PI) * r, y = cy + Math.sin(a * Math.PI) * r; R(x - 1, y - 1, 3, 3, MAKERS_DARK.band); if(hash2(a * 100, 630) > 0.3) WK_EMIT.push([x, y, 1, 1, 'dot']); } }
  // ── the ship ──
  wkHull(g);
  // the waist: deck slabs, hatch coamings; the tween deck under it; the cargo well
  { const D = WK_DECK, T = WK_TW.y;
    R(D.x0, D.y + D.h, D.x1 - D.x0, T - D.y - D.h, WK_C.inside);                                              // the tween deck's space
    for(let x = D.x0; x < D.x1; x += 44){ R(x, D.y + D.h, 3, T - D.y - D.h, '#3a3028'); R(x, D.y + D.h, 1, T - D.y - D.h, '#4a4034'); }   // its ribs, inside
    for(let y = D.y + D.h + 6; y < T; y += 7) R(D.x0, y, D.x1 - D.x0, 1, 'rgba(10,8,6,0.35)');                  // planking
    for(let x = D.x0 + 20; x < D.x1; x += 40) R(x, D.y + D.h, 6, 4, WK_C.beam);                                 // beams' ends overhead
    let x = D.x0; const slab = (a, b) => { R(a, D.y, b - a, D.h, WK_C.plankD); for(let k = a; k < b; k++){ const s = hash2(k >> 3, 640) < 0.5; R(k, D.y, 1, 1, WK_C.plankL); R(k, D.y + 1, 1, 2, s ? WK_C.plank : '#968870'); }
      for(let k = a + 9; k < b; k += 18) R(k, D.y + 1, 1, 2, WK_C.plankD); R(a, D.y + D.h - 1, b - a, 1, WK_C.beam); };
    for(const H of WK_HOLES){ slab(x, H.x0); x = H.x1; } slab(x, D.x1);
    for(const H of WK_HOLES){ for(const ex of [H.x0 - 4, H.x1]){ R(ex, D.y - 3, 4, 3, WK_C.boneS); R(ex, D.y - 3, 4, 1, WK_C.bone); } }   // the coamings
    R(D.x0, T, D.x1 - D.x0, 2, WK_C.plankL); R(D.x0, T + 2, D.x1 - D.x0, 2, WK_C.plank);                          // its floor
    for(const b of WK_BULK){ R(b, D.y + D.h, 10, T - D.y - D.h, WK_C.plankD); for(let y = D.y + D.h; y < T; y += 6) R(b, y, 10, 1, WK_C.beam); R(b, D.y + D.h, 1, T - D.y - D.h, WK_C.plank); }
    R(2080, D.y + D.h, 20, T - D.y - D.h, WK_C.plankD); for(let y = D.y + D.h; y < T; y += 6) R(2080, y, 20, 1, WK_C.beam); R(2080, D.y + D.h, 1, T - D.y - D.h, WK_C.plank);
    wkPorthole(g, 2092, 796);
    for(const C of WK_CRATES) wkCrate(g, C.x0, T - 30, C.x1 - C.x0, 30);
    wkCrate(g, 1940, T - 16, 18, 16); wkCrate(g, 1560, T - 12, 14, 12);
    wkBarrel(g, 1446, D.y - 16); }
  // the forecastle: its deck, its east face, the porthole the snatching octopus lives in
  { const F = WK_FC; for(let k = F.x0; k < F.x1; k++){ R(k, F.y, 1, 1, WK_C.plankL); R(k, F.y + 1, 1, 2, hash2(k >> 3, 641) < 0.5 ? WK_C.plank : '#968870'); }
    R(F.x1 - 6, F.y, 6, WK_DECK.y - F.y, WK_C.plankD); for(let y = F.y + 3; y < WK_DECK.y; y += 6) R(F.x1 - 6, y, 6, 1, WK_C.beam); R(F.x1 - 1, F.y, 1, WK_DECK.y - F.y, WK_C.beam);
    wkPorthole(g, 1416, 730); }
  // rails: the ship's rib tips standing up along her decks, a rope between them
  const rail = (a, b, y) => { for(let x = a + 4; x < b - 2; x += 22){ R(x, y - 9, 2, 9, WK_C.boneS); R(x, y - 9, 1, 9, WK_C.bone); R(x - 1, y - 10, 4, 2, WK_C.bone); }
    g.strokeStyle = WK_C.boneD; g.lineWidth = 1; for(let x = a + 4; x < b - 24; x += 22){ g.beginPath(); g.moveTo(x + 1, y - 8); g.quadraticCurveTo(x + 12, y - 5, x + 23, y - 8); g.stroke(); } };
  rail(WK_FC.x0 + 10, WK_FC.x1 - 8, WK_FC.y);
  { let x = WK_DECK.x0; for(const H of WK_HOLES){ rail(x, H.x0 - 6, WK_DECK.y); x = H.x1 + 6; } rail(x, WK_MAST.x - 30, WK_DECK.y); rail(WK_MAST.x + 40, WK_W, WK_DECK.y); }
  // ── the masts: the foremast (his way up, next), the main mast beyond; yards, torn sails, shrouds, stays ──
  wkMast(g, WK_MAST.x, WK_MAST.top, WK_DECK.y, WK_MAST.w, [[600, 158], [430, 108], [290, 78], [180, 48]]);
  wkMast(g, 2620, 60, WK_DECK.y, 20, [[540, 190], [370, 140], [220, 96], [120, 56]]);
  g.strokeStyle = 'rgba(30,24,20,0.9)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(WK_STAY.x0, WK_STAY.y0); g.lineTo(WK_STAY.x1, WK_STAY.y1); g.stroke();                 // the low stay
  g.beginPath(); g.moveTo(1112, 640); g.lineTo(WK_MAST.x + 8, WK_MAST.top + 20); g.stroke();                      // the forestay
  g.beginPath(); g.moveTo(WK_MAST.x + 8, WK_MAST.top + 6); g.lineTo(2620, 70); g.stroke();                         // to the main mast
  // the rings, on their pendants (the fallen yard's, the stay's, the course yard's)
  for(const A of WK_RINGS){ const top = A.from === 'spar' ? 496 : A.from === 'stay' ? wkStayY(A.x) : 600;
    g.strokeStyle = 'rgba(40,32,26,0.95)'; g.beginPath(); g.moveTo(A.x + 0.5, top); g.lineTo(A.x + 0.5, A.y - 4); g.stroke();
    wkRing(g, A.x, A.y); }
}
function wkRing(g, x, y){ g.strokeStyle = WK_C.boneD; g.lineWidth = 3; g.beginPath(); g.arc(x + 0.5, y + 0.5, 3.5, 0, 6.3); g.stroke();
  g.strokeStyle = WK_C.bone; g.lineWidth = 1; g.beginPath(); g.arc(x + 0.5, y + 0.5, 3.5, Math.PI * 0.9, Math.PI * 1.9); g.stroke(); }
// a spar of the ship's: bone, jointed, tapering at its ends
function wkSpar(g, x0, y0, x1, y1, w, broken){
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), nx = -(y1 - y0) / n, ny = (x1 - x0) / n;
  for(let i = 0; i <= n; i++){ const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, half = w / 2 * (broken && u < 0.08 ? 0.6 : Math.min(1, 0.45 + Math.sin(u * Math.PI) * 0.8));
    const joint = i % 34 < 2;
    for(let s = -half; s <= half; s += 0.8){ const k = s / half; g.fillStyle = joint ? WK_C.boneD : k < -0.4 ? WK_C.bone : k > 0.5 ? WK_C.boneD : WK_C.boneS; g.fillRect(Math.round(x + nx * s), Math.round(y + ny * s), 1, 1); } }
}
function wkMast(g, x, top, foot, w, yards){
  for(let y = top; y < foot; y++){ const seg = (y - top) % 40, j = seg < 2, b = seg === 3;
    g.fillStyle = j ? WK_C.boneD : WK_C.boneS; g.fillRect(x, y, w, 1); if(!j){ g.fillStyle = WK_C.bone; g.fillRect(x + 2, y, Math.floor(w * 0.35), 1); g.fillStyle = WK_C.boneD; g.fillRect(x + w - 3, y, 3, 1); }
    if(b){ g.fillStyle = WK_C.bone; g.fillRect(x - 1, y, w + 2, 1); }
    g.fillStyle = WK_C.ink; g.fillRect(x - 1, y, 1, 1); g.fillRect(x + w, y, 1, 1); }
  g.fillStyle = WK_C.boneS; g.fillRect(x - 4, top - 4, w + 8, 5); g.fillStyle = WK_C.bone; g.fillRect(x - 4, top - 4, w + 8, 1);
  const cx = x + w / 2;
  // shrouds, from near the head to the rails either side, ratlines across them
  g.strokeStyle = 'rgba(34,28,22,0.85)'; g.lineWidth = 1;
  for(const s of [-1, 1]) for(const k of [0, 1, 2]){ g.beginPath(); g.moveTo(cx + s * 2, top + 30 + k * 6); g.lineTo(cx + s * (70 + k * 14), foot - 4); g.stroke(); }
  for(const s of [-1, 1]) for(let y = top + 60; y < foot - 10; y += 12){ const u = (y - top - 30) / (foot - 4 - top - 30); g.beginPath(); g.moveTo(cx + s * (2 + u * 68), y); g.lineTo(cx + s * (2 + u * 96), y); g.stroke(); }
  for(const [y, half] of yards){ wkSpar(g, cx - half, y, cx + half, y, 5, false);
    // a torn sail under it: a pale membrane, ragged, holed (it glows as the field's light passes through: drawn lit)
    const h = 40 + (half % 30), sy = y + 3;
    for(let k = -half + 8; k < half - 8; k++){ const rag = Math.floor(h * (0.55 + 0.45 * wkN((cx + k) * 0.07, y * 0.1)) - Math.abs(k) * 0.12);
      for(let j = 0; j < rag; j++){ if(hash2(cx + k, sy + j) < 0.08 + j / rag * 0.25) continue; if(wkN((cx + k) * 0.05, (sy + j) * 0.08) > 0.78) continue;
        g.fillStyle = `rgba(206,198,214,${(0.22 + 0.12 * (1 - j / rag)).toFixed(2)})`; g.fillRect(cx + k, sy + j, 1, 1); } } }
}
function wkHull(g){
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, keel = 1062;
  // her side: the forecastle's from its deck, the waist's from the tween deck's floor, to the keel; the bow's stem curving
  const sideTop = x => x < WK_FC.x1 ? WK_FC.y + 3 : WK_TW.y + 4, stem = y => WK_FC.x0 + Math.pow(Math.max(0, (y - WK_FC.y) / (keel - WK_FC.y)), 1.8) * 90;
  for(let y = WK_FC.y + 3; y < keel; y++){ const x0 = Math.round(stem(y)), row = (y - WK_FC.y) % 7;
    for(let x = x0; x < WK_W; x += 1){ if(y < sideTop(x)) continue;
      const rib = (x - 1130) % 44 < 4, c = rib ? ((x - 1130) % 44 === 1 ? WK_C.boneS : WK_C.boneD) : row === 0 ? WK_C.beam : (hash2(x >> 4, y >> 3) < 0.5 ? WK_C.hull : '#54473a');
      R(x, y, 1, 1, c); }
    R(x0, y, 1, 1, WK_C.ink); R(x0 + 1, y, 1, 1, WK_C.boneS); }
  for(let x = WK_FC.x0 + 40; x < WK_W; x++){ R(x, keel, 1, 3, WK_C.ink); R(x, keel - 1, 1, 1, WK_C.boneD); }
  // the makers' cradle under her keel: pale blocks, their thread
  for(const cx of [1300, 1700, 2100, 2500]){ R(cx, keel + 3, 90, WK_H - keel - 3, MAKERS_PALE.shade); R(cx, keel + 3, 90, 2, MAKERS_PALE.lit); R(cx, keel + 3, 1, WK_H, MAKERS_PALE.lit); R(cx + 89, keel + 3, 1, WK_H, MAKERS_PALE.ink);
    WK_EMIT.push([cx + 6, keel + 12, 78, 1, 'thread']); }
}
function wkPorthole(g, x, y){ g.fillStyle = WK_C.boneS; g.beginPath(); g.arc(x, y, 6, 0, 6.3); g.fill(); g.fillStyle = WK_C.ink; g.beginPath(); g.arc(x, y, 4, 0, 6.3); g.fill();
  g.fillStyle = WK_C.bone; g.fillRect(x - 5, y - 4, 2, 1); }
function wkCrate(g, x, y, w, h){ g.fillStyle = WK_C.plank; g.fillRect(x, y, w, h); g.fillStyle = WK_C.plankL; g.fillRect(x, y, w, 1); g.fillStyle = WK_C.plankD;
  for(let k = y + 5; k < y + h; k += 5) g.fillRect(x, k, w, 1); g.fillStyle = WK_C.boneS; g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h); g.fillStyle = WK_C.ink; g.fillRect(x, y + h - 1, w, 1); }
function wkBarrel(g, x, y){ for(let j = 0; j < 16; j++){ const w = 10 + Math.round(Math.sin(j / 15 * Math.PI) * 3); g.fillStyle = j % 5 === 1 ? WK_C.boneS : j < 3 ? WK_C.plankL : WK_C.plank; g.fillRect(x + 7 - w / 2, y + j, w, 1); } }

// ── the cavern: its air, far pillars of the makers' holding up the dome, shafts of the field's light; the sea overhead ──
let WK_FAR = null, WK_SEA = null;
function wkFarCanvas(){
  if(WK_FAR) return WK_FAR; const c = document.createElement('canvas'); c.width = 640; c.height = 300; const g = c.getContext('2d');
  for(let k = 0; k < 7; k++){ const x = 40 + k * 92 + hash2(k, 650) * 30, w = 8 + hash2(k, 651) * 10, a = 0.1 + hash2(k, 652) * 0.12;   // far pillars, up into the light
    g.fillStyle = `rgba(150,146,156,${a.toFixed(2)})`; g.fillRect(x, 0, w, 300); for(let y = 20 + k * 7; y < 300; y += 46){ g.fillStyle = `rgba(70,66,76,${a.toFixed(2)})`; g.fillRect(x - 2, y, w + 4, 3); } }
  for(let k = 0; k < 5; k++){ const x = hash2(k, 653) * 640, w = 30 + hash2(k, 654) * 50;                                              // shafts of the field's light
    const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, 'rgba(255,255,255,0.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + 60, 300); g.lineTo(x + 60, 300); g.fill(); }
  for(let x = 0; x < 640; x++){ const h = 40 + wkN(x * 0.02, 3) * 34 + wkN(x * 0.07, 9) * 12; g.fillStyle = 'rgba(40,36,46,0.85)'; g.fillRect(x, 300 - h, 1, h); }   // far rock, the cavern's floor
  return (WK_FAR = c); }
function wkSeaCanvas(){
  if(WK_SEA) return WK_SEA; const c = document.createElement('canvas'); c.width = 320; c.height = 44; const g = c.getContext('2d');
  for(let y = 0; y < 44; y++) for(let x = 0; x < 320; x++){ const u = y / 44, s = Math.sin(x * 0.059 + Math.sin(y * 0.4) * 2 + y * 0.25) + Math.sin(x * 0.137 - y * 0.31);
    const v = 0.55 + 0.45 * (1 - u) + (s > 1.1 ? 0.25 : s < -1.2 ? -0.18 : 0); const k = Math.max(0, Math.min(255, Math.round(140 + v * 100)));
    g.fillStyle = `rgba(${k},${k - 6},${k},${(1 - u * u).toFixed(2)})`; g.fillRect(x, y, 1, 1); }
  return (WK_SEA = c); }
function drawWKBack(L, cx, cy){
  const gr = ctx.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#bcb4c0'); gr.addColorStop(0.45, '#625c68'); gr.addColorStop(1, '#221e28'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  const F = wkFarCanvas(), fy = Math.round(-40 - (cy - 450) * 0.18), fx = -Math.round(cx * 0.22) % 640;
  for(let x = fx; x < VW; x += 640) ctx.drawImage(F, x, fy);
  const S = wkSeaCanvas(), sy = Math.round(30 - (cy - 470) * 0.22) - 44;                                     // the sea overhead, rippling
  if(sy > -44){ ctx.fillStyle = '#ece6ee'; if(sy > 0) ctx.fillRect(0, 0, VW, sy);
    const a = -Math.round(cx * 0.3 + frame * 0.12) % 320, b = -Math.round(cx * 0.3 - frame * 0.08) % 320;
    for(let x = a - 320; x < VW; x += 320) ctx.drawImage(S, x, sy);
    ctx.globalAlpha = 0.45; for(let x = b - 320; x < VW; x += 320) ctx.drawImage(S, x, sy + 3); ctx.globalAlpha = 1; }
}
function drawWKTerrain(L, cx, cy, vh){ const T = CUR.terrain; if(!T || T.width < 2) return; ctx.drawImage(T, cx, cy, VW, vh, 0, 0, VW, vh); }

// ── the world: the octopuses ──
function drawWKWorld(L){ drawOcto(WK_OCTO0); for(const O of WK_OCTOS) drawOcto(O); }
function drawWKFront(L){ }

// ── the light: inky blue, darker low down and in the hull; the makers' cerise only as a glow at the edges; her white
// cut into it (the owner's, after the first look: the cerise all over was too much) ──
const WK_LM = document.createElement('canvas'); WK_LM.width = 80; WK_LM.height = 50; const WK_LG = WK_LM.getContext('2d');
const wkInk = y => { const u = Math.max(0, Math.min(1, (y - 250) / 750)); return [Math.round(112 - 64 * u), Math.round(132 - 72 * u), Math.round(206 - 92 * u)]; };   // inky blue by height
const WK_CERISE = [255, 96, 184];
// the cerise at the screen's edges, as a light map's tint (e: its width in map pixels) or as a glow over the scene
function wkEdges(g, w, h, e, a){ for(const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, e, 0, 0, 0, e, h], [w, 0, w - e, 0, w - e, 0, e, h], [0, 0, 0, e, 0, 0, w, e], [0, h, 0, h - e, 0, h - e, w, e]]){
  const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, wkRGB(WK_CERISE, a)); q.addColorStop(1, wkRGB(WK_CERISE, 0)); g.fillStyle = q; g.fillRect(rx, ry, rw, rh); } }
const wkRGB = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function wkHer(){ const ash = Math.max(0, Math.min(1, JELLY.bleach - 1)); return {r: 62 - 12 * ash, c: [255 - 30 * ash, 255 - 26 * ash, 252 - 18 * ash]}; }   // her light: cooling and a little smaller as she greys
function drawWKLight(L, cx, cy){
  const g = WK_LG, k = 4;
  const gr = g.createLinearGradient(0, 0, 0, 50); gr.addColorStop(0, wkRGB(wkInk(cy), 1)); gr.addColorStop(1, wkRGB(wkInk(cy + VH), 1)); g.fillStyle = gr; g.fillRect(0, 0, 80, 50);
  const box = (x0, y0, x1, y1, col) => { g.fillStyle = col; g.fillRect((x0 - cx) / k, (y0 - cy) / k, (x1 - x0) / k, (y1 - y0) / k); };
  box(0, WK_LIP.roof, 112, WK_LIP.y, 'rgba(60,70,80,0.85)');                                                   // her tunnel: dim
  box(WK_DECK.x0, WK_DECK.y + WK_DECK.h, WK_DECK.x1, WK_TW.y + 2, 'rgba(22,30,70,0.8)');                        // the tween deck: dark
  box(WK_FC.x0, WK_FC.y + 4, WK_FC.x1, WK_H, 'rgba(30,38,84,0.6)');                                              // her side, low down:
  box(WK_DECK.x0, WK_TW.y + 4, WK_DECK.x1, WK_H, 'rgba(30,38,84,0.6)');                                            //  the bow's, the waist's
  const spot = (x, y, r, c, a) => { const sx = (x - cx) / k, sy = (y - cy) / k; if(sx < -r || sx > 80 + r || sy < -r || sy > 50 + r) return;
    const q = g.createRadialGradient(sx, sy, 0, sx, sy, r); q.addColorStop(0, wkRGB(c, a)); q.addColorStop(0.55, wkRGB(c, a * 0.55)); q.addColorStop(1, wkRGB(c, 0)); g.fillStyle = q; g.fillRect(sx - r, sy - r, r * 2, r * 2); };
  wkEdges(g, 80, 50, 10, 0.8);                                                                                   // the field's cerise, at the edges
  for(const [x, y] of WK_LAMPS) spot(x, y - 10, 7, [170, 255, 236], 0.7);
  const H = wkHer(); spot(P.x + 5, P.y + 9, H.r / k, H.c, 1);
  if(P.sling) spot(P.sling.a.x, P.sling.a.y, 5, H.c, 0.7);                                                    // what she holds, in her light
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(WK_LM, 0, 0, VW, VH); ctx.restore();
}
const WK_LAMPS = [[250, WK_CW.y], [420, WK_CW.y], [770, WK_CW.y], [1000, WK_CW.y]];

// ── what has its own light ──
function wkArtReset(L){ L.art = {motes: Array.from({length: 26}, (_, i) => ({x: hash2(i, 661) * VW, y: hash2(i, 662) * VH, z: 0.3 + hash2(i, 663) * 0.7})), drips: [], dripT: 30, her: []}; }
function wkArtTick(L){
  const A = L.art; if(!A) return;
  for(const m of A.motes){ m.y += 0.08 * m.z; m.x += Math.sin((frame + m.y * 3) * 0.01) * 0.05; if(m.y > VH + 2) m.y -= VH + 4; }
  if(--A.dripT <= 0){ A.dripT = 14 + Math.floor(Math.random() * 30); A.drips.push({x: camX + Math.random() * VW, y: camY - 4, vy: 1 + Math.random(), life: 260}); }   // drips from the sea overhead, falling like slow sparks
  for(const d of A.drips){ d.vy = Math.min(5, d.vy + 0.06); d.y += d.vy; d.life--;
    for(const c of WK.colliders) if(d.x >= c.x && d.x < c.x + c.w && d.y >= c.y && d.y < c.y + 6){ d.life = 0; d.splash = 8; if(Math.abs(d.x - P.x) < 160 && Math.random() < 0.3) SND.sfx('drip', 0.9 + Math.random() * 0.4, kitPan(d.x), 0.35, 0.6); break; } }
  A.drips = A.drips.filter(d => d.life > 0 && d.y < camY + VH + 20);
  if(frame % 9 === 0 && !P.sling) A.her.push({x: P.x + 3 + Math.random() * 4, y: P.y + 8, life: 60});           // motes rising off her
  for(const m of A.her){ m.y -= 0.25; m.x += Math.sin(m.life * 0.2) * 0.15; m.life--; } A.her = A.her.filter(m => m.life > 0);
}
function drawWKGlow(L, cx, cy){
  ctx.save(); ctx.translate(-cx, -cy);
  // the makers' teal: their thread (pulses running east), their lamps, the arch's glyph, the clamp's studs
  for(const [x, y, w, h, kind] of WK_EMIT){ if(x + w < cx - 4 || x > cx + VW + 4 || y < cy - 8 || y > cy + VH + 8) continue;
    if(kind === 'thread'){ for(let i = 0; i < w; i += 2){ const a = makersPulse(x + i, 1) * 0.8; ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x + i, y, 2, 1); } }
    else if(kind === 'dot'){ ctx.fillStyle = WK_TEAL(0.35 + 0.25 * Math.sin(frame * 0.04 + x)); ctx.fillRect(x, y, 1, 1); }
    else if(kind === 'glyph') drawMakersGlyph(x, y, 0.45 + 0.15 * Math.sin(frame * 0.05)); }
  for(const [x, y] of WK_LAMPS){ if(x < cx - 20 || x > cx + VW + 20) continue; ctx.fillStyle = MAKERS_PALE.shade; ctx.fillRect(x, y - 12, 2, 12);
    ctx.fillStyle = WK_TEAL(0.9); ctx.fillRect(x - 1, y - 16, 4, 4); ctx.fillStyle = '#e8fffa'; ctx.fillRect(x, y - 15, 1, 1); visGlow(x + 1, y - 14, 9, 0.3, JELLY_COL[1]); }
  // the rings: a white glint on the one she could take (her light on it), steady on the one she holds
  for(const A of WK_RINGS){ if(A.x < cx - 10 || A.x > cx + VW + 10) continue;
    if(P.sling && P.sling.a === A){ visGlow(A.x, A.y, 6, 0.3, '#ffffff'); continue; }
    if(slingInReach(A, 18)){ const tw = (frame >> 3) & 1; ctx.fillStyle = '#ffffff'; ctx.fillRect(A.x - 1 - tw, A.y - 4, 1, 1); ctx.fillRect(A.x + 2 + tw, A.y - 4, 1, 1);
      ctx.fillRect(A.x + 3, A.y + 1, 1, 1); visGlow(A.x, A.y, 7, 0.25 + 0.1 * tw, '#ffffff'); } }
  drawOctoGlow(WK_OCTO0); for(const O of WK_OCTOS) drawOctoGlow(O);
  // drips (lit by the field as they fall), feathers, the watchers
  for(const d of L.art.drips){ ctx.fillStyle = 'rgba(190,210,255,0.7)'; ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 2); }
  for(const f of L.feathers){ ctx.fillStyle = (f.life >> 3) & 1 ? JELLY_COL[1] : JELLY_COL[2]; ctx.fillRect(Math.round(f.x), Math.round(f.y), 1 + (f.r > 3 ? 1 : 0), 1); }
  for(const b of L.birds) drawWKWatcher(b);
  // her: the purest light in the place, white, a little bloom, motes rising off her
  if(!P.chute){ const H = wkHer(), c = `rgb(${H.c.join(',')})`; visGlow(P.x + 3 + (P.dir > 0 ? 0 : 4), P.y + 9, 9, 0.22, c);
    for(const m of L.art.her){ ctx.fillStyle = `rgba(${H.c.join(',')},${(m.life / 60 * 0.8).toFixed(2)})`; ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1); } }
  else visGlow(P.x + 5, P.y - 18, 16, 0.22, '#ffffff');
  ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; wkEdges(ctx, VW, VH, 34, 0.1); ctx.restore();                 // and its glow
  for(const m of L.art.motes){ ctx.fillStyle = `rgba(200,214,255,${(0.25 * m.z).toFixed(2)})`; ctx.fillRect(Math.round((m.x - cx * 0.1 * m.z) % VW + VW) % VW, Math.round(m.y), 1, 1); }
}

// the watchers, changed: a soft canopy for wings, pulsing; three streamers trailing; a glow that breathes. Still the
// watchers (head, eye, beak; they perch and turn to follow him). Unchanged (just out of her tunnel), the birds; while
// changing, a flare and the one giving way to the other
function drawWKWatcher(b){
  const x = Math.round(b.x), y = Math.round(b.y), face = b.sit ? P.x + 5 > b.x : b.vx > 0;
  const m = b.form === 0 ? 0 : b.morph >= 99 ? 1 : Math.min(1, b.morph / 24);
  if(m < 1){ ctx.globalAlpha = 1 - m; drawBirdRows(birdFlap(frame + b.i * 3), x - 7, y - 4, face); ctx.globalAlpha = 1; }
  if(b.form === 1 && b.morph < 30) visGlow(x, y, 6 + b.morph * 0.6, 0.6 * (1 - b.morph / 30), '#e8fffa');
  if(m <= 0) return;
  ctx.globalAlpha = m;
  const ph = ((frame + b.i * 7) % WK_FLOCK.pulse) / WK_FLOCK.pulse, beat = b.sit ? 0.15 + 0.1 * Math.sin(frame * 0.05 + b.i) : ph < 0.25 ? ph / 0.25 : 1 - (ph - 0.25) / 0.75;
  const cw = b.sit ? 4 : Math.round(6 - beat * 2), ch = b.sit ? 3 : Math.round(4 + beat * 2), s = face ? 1 : -1, C = JELLY_COL;
  visGlow(x, y - 2, 8, 0.12 + 0.12 * (b.sit ? 0.5 + 0.5 * Math.sin(frame * 0.05 + b.i) : 1 - beat), C[1]);
  // its streamers: three, trailing behind (hanging down, perched)
  for(let k = 0; k < 3; k++){ let x0 = x - s * 2, y0 = y + 1; const n = 9 + k * 2;
    for(let j = 1; j <= n; j++){ const w = Math.sin(frame * 0.12 + j * 0.6 + k * 2) * (0.5 + j * 0.07);
      const x1 = b.sit ? x - s * (1 + k) + w : x - s * (2 + j * 0.9) + (k - 1) * 0.6 * j * 0.3, y1 = b.sit ? y + j : y + 1 + (k - 1) * j * 0.25 + w;
      ctx.fillStyle = j === n ? '#c0fff4' : j > n - 3 ? C[2] : C[1]; ctx.fillRect(Math.round(x1), Math.round(y1), 1, 1); x0 = x1; y0 = y1; } }
  // its body and head: teal, the eye dark, the beak pale
  ctx.fillStyle = C[1]; ctx.fillRect(x - 2, y - 2, 4, 3); ctx.fillStyle = C[2]; ctx.fillRect(x - 2, y, 4, 1);
  ctx.fillStyle = C[1]; ctx.fillRect(x + s * 2 - (s < 0 ? 1 : 0), y - 4, 2, 2); ctx.fillStyle = '#06222a'; ctx.fillRect(x + s * 3 - (s < 0 ? 0 : 0), y - 4, 1, 1);
  ctx.fillStyle = '#e8fffa'; ctx.fillRect(x + s * 4, y - 3, 1, 1); ctx.fillRect(x + s * 5, y - 3, 1, 1);
  // its canopy: a dome over its back, translucent, its rim bright
  for(let dx = -cw; dx <= cw; dx++){ const u = dx / (cw + 0.5), hh = Math.round(ch * Math.sqrt(Math.max(0, 1 - u * u))), top = y - 2 - hh, rx = x - s * 1 + dx;
    ctx.fillStyle = C[0]; ctx.fillRect(rx, top, 1, 1);
    for(let yy = top + 1; yy < y - 1; yy++) if((rx + yy) & 1){ ctx.fillStyle = yy - top < 2 ? C[1] : C[2]; ctx.fillRect(rx, yy, 1, 1); }
    if(!b.sit && Math.abs(dx) === cw) { ctx.fillStyle = '#5ae8c8'; ctx.fillRect(rx, y - 1, 1, 2); } }
  ctx.globalAlpha = 1;
}

function drawWKCaption(L){
  const t = L.t, [a0, a1] = WK_IN.card; if(t < a0 || t > a1 || L.cp > 0) return;
  const a = Math.min(1, (t - a0) / 30, (a1 - t) / 30); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(2,6,18,0.55)'; ctx.fillRect(0, VH - 30, VW, 22);
  pxc('THE WRECK', VH - 27, '#c8d8ff'); pxc('THE GANGWAY', VH - 18, '#e8e4ec'); ctx.globalAlpha = 1;
}
function drawWKOverlay(L){
  let a = 0; if(L.t < WK_IN.fade) a = 1 - L.t / WK_IN.fade;
  if(L.fin){ const [f0, f1] = WK_FIN.fade; a = Math.max(a, Math.min(1, Math.max(0, (L.fin.t - f0) / (f1 - f0)))); }
  if(gameover && win) a = 1;
  if(a > 0){ ctx.fillStyle = `rgba(2,4,12,${a.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH); }
}
