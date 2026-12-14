// ═══ The Lost City: how it looks (the shapes and play: game/city.js) ═══
// DESIGN.md, the city's look: pure makers' (no ship, no cerise), in the vocabulary of the Wreck's round 2, never
// simplified (game/wreck-paint.js: wkMakersBeam, wkMakersWall, wkRune, wkGadget): girders with pale lips and dark
// panelled cores, riveted seams, bevelled bolted panels with vents, rune columns, clamped pipes, switch boxes; their
// edge light (white-teal on top, teal down the sides, black under: wkRimMask). Wet to dry, dark to light: the sea gate
// blue-black, lit by their runes (waking as her light passes) and by her. Behind it all THE SHAFT: tier on tier of
// their city rising into the dark, the garden's light at the top.
// Baked once when the level is built (the terrain in two layers: the backs of rooms, no edge light; the solids, with
// it), the shaft as one far picture; per frame the live things, one low-resolution light pass, the glows.

const LC_TY = 3860;                                                // the painted band's top (chapter 1's)
const LC_EMIT = [];                                                // what glows: [x, y, w, h, kind] (as the Wreck's WK_EMIT)
const LC_ART = {front: null, back: null, rim: null, shaft: null};
const LC_HER_R = [30, 26, 22, 17, 12, 0];                          // her light, a step smaller with each loss (DESIGN.md)

// ── the terrain: painted with the Wreck's makers' pieces (they write their glows to WK_EMIT: borrowed, then handed back) ──
function lcTerrain(){
  const keepEmit = WK_EMIT.splice(0), keepCtx = ctx, W = LC_W, H = LC_H - LC_TY;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.translate(0, -LC_TY); return [c, g]; };
  const [back, gb] = mk(), [front, gf] = mk();
  try { ctx = gb; lcPaintBack(gb); ctx = gf; lcPaintFront(gf); }
  finally { ctx = keepCtx; LC_EMIT.length = 0; LC_EMIT.push(...WK_EMIT.splice(0)); WK_EMIT.push(...keepEmit); }
  { const g = back.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(2,5,10,0.62)'; g.fillRect(0, 0, W, H); }   // the backs of rooms: further, darker (the roofs and floors in front read as stone)
  LC_ART.back = back; LC_ART.front = front; LC_ART.rim = wkRimMask(front, 0.8, 0.3);
  LC_ART.shaft = lcPaintShaft();
  { const c = document.createElement('canvas'); c.width = LC_LIFT.w + 2; c.height = LC_LIFT.h + 6; const g = c.getContext('2d'), n = WK_EMIT.length;   // the lift: baked once (its runes unlit)
    wkMakersBeam(g, 1, 1, LC_LIFT.w, LC_LIFT.h, {bare: true}); g.fillStyle = MAKERS_DARK.inner; g.fillRect(5, LC_LIFT.h + 1, LC_LIFT.w - 8, 4); WK_EMIT.length = n; LC_ART.lift = c; }
  return front;
}

// the backs of rooms: the passage, the hall, the dock under the far quay, the duct, the lock (no edge light: nothing in
// them can read as ground)
function lcPaintBack(g){
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, S = MAKERS_PALE, D = MAKERS_DARK;
  R(0, 3880, LC_GATE.x1, LC_PASS.floor - 3880, '#010204');                                          // beyond their gate: the dark
  wkMakersWall(g, LC_GATE.x1, LC_PASS.roof - 2, LC_PASS.x1, LC_PASS.floor, 11);                         // the passage
  wkMakersWall(g, LC_HALL.x0, LC_HALL.roof, LC_HALL.x1, LC_HALL.floor, 12);                             // the hall
  { const x = LC_LIFT.x, w = LC_LIFT.w;                                                                // the lift's column: rails, collars
    R(x + 2, LC_HALL.roof, w - 4, LC_HALL.floor - LC_HALL.roof, D.inner);
    wkMakersBeam(g, x, LC_HALL.roof, 4, LC_HALL.floor - LC_HALL.roof, {collar: 18}); wkMakersBeam(g, x + w - 4, LC_HALL.roof, 4, LC_HALL.floor - LC_HALL.roof, {collar: 18});
    WK_EMIT.push([x + (w >> 1), LC_HALL.roof + 6, 1, LC_HALL.floor - LC_HALL.roof - 12, 'vthread']); }
  // the dock: its walls, its old gate (the leaves standing open, rusted to the stone), its drains; dark under the deck
  wkMakersWall(g, LC_DOCK.x0, 4124, LC_DOCK.x1, LC_DOCK.floor, 13);
  { const y0 = 4124; R(LC_DOCK.x0, y0, LC_DOCK.x1 - LC_DOCK.x0, 3, S.shade);
    for(let x = LC_DOCK.x0 + 6; x < LC_DOCK.x0 + 110; x += 7) R(x, y0 + 3, 2, LC_DOCK.floor - y0 - 3, x % 14 < 7 ? S.deep : S.chip);   // the gate's leaf: bars
    for(const x of [1560, 1660, 1780, 1860]){ R(x, LC_DOCK.floor - 10, 14, 8, '#030608'); for(let i = 0; i < 14; i += 3) R(x + i, LC_DOCK.floor - 10, 1, 8, S.deep); } }   // drains
  R(LC_SLAB.x0, LC_SLAB.y + LC_SLAB.h, LC_SLAB.x1 - LC_SLAB.x0, LC_DOCK.floor - LC_SLAB.y - LC_SLAB.h, 'rgba(2,4,8,0.55)');   // under the deck
  // the duct: their conduit, dark panels and pale collars, its thread
  { R(LC_DUCT.x0, LC_DUCT.roof, LC_DUCT.x1 - LC_DUCT.x0, LC_DUCT.y - LC_DUCT.roof, D.inner);
    for(let x = LC_DUCT.x0 + 4; x < LC_DUCT.x1; x += 24){ R(x, LC_DUCT.roof, 4, LC_DUCT.y - LC_DUCT.roof, S.face); R(x, LC_DUCT.roof, 1, LC_DUCT.y - LC_DUCT.roof, S.lit); R(x + 3, LC_DUCT.roof, 1, LC_DUCT.y - LC_DUCT.roof, S.ink); }
    R(LC_DUCT.x0, LC_DUCT.roof + 2, LC_DUCT.x1 - LC_DUCT.x0, 1, D.edge); WK_EMIT.push([LC_DUCT.x0, LC_DUCT.roof + 9, LC_DUCT.x1 - LC_DUCT.x0, 1, 'thread']); }
  wkMakersWall(g, LC_LOCK.x + 12, LC_LOCK.roof, LC_W - 8, LC_LOW.y, 14);                                // the lock
}

// the solids: every mass of their stone, a girder along what he walks on, and their things on it
function lcPaintFront(g){
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, S = MAKERS_PALE, D = MAKERS_DARK;
  const walk = {quay: 1, floor: 1, deck: 1, shelf: 1, step: 1};
  let seed = 20;
  for(const c of LC.solids){ if(!c.mat || c.mat === 'lift' || c.mat === 'door' || c.mat === 'stone' || c.mat === 'gate') continue;
    if(c.w >= 30 && c.h >= 30) wkMakersWall(g, c.x, c.y, c.x + c.w, Math.min(c.y + c.h, LC_H), seed++);
    else { R(c.x, c.y, c.w, c.h, D.band); wkMakersBeam(g, c.x, c.y, c.w, Math.min(c.h, 400), {bare: true}); }
    if(walk[c.mat] && c.w >= 20) wkMakersBeam(g, c.x, c.y, c.w, c.mat === 'deck' ? c.h : 8, {thread: c.w >= 60, collar: c.w >= 120 ? 46 : 0});
    if(c.mat === 'wall' && c.w >= 20) wkMakersBeam(g, c.x, c.y + c.h - 7, c.w, 7, {bare: true}); }   // (a roof: a girder along its underside, so it reads as one)
  // their gate, from inside: the portcullis down, heavy pale bars, two crossbars, its teeth; its frame's runes
  { const x1 = LC_GATE.x1;
    for(let x = 2; x < x1 - 2; x += 8) wkMakersBeam(g, x, 3880, 5, LC_PASS.floor - 3880 - 4, {bare: true});
    for(const y of [4040, 4120]) wkMakersBeam(g, 0, y, x1, 6, {bare: true});
    for(let x = 2; x < x1 - 2; x += 8){ R(x + 1, LC_PASS.floor - 4, 3, 4, S.face); R(x + 2, LC_PASS.floor - 1, 1, 1, S.lit); }
    wkMakersBeam(g, x1 - 2, 3880, 6, LC_PASS.floor - 3880, {collar: 14});
    for(let y = 3900; y < LC_PASS.roof - 10; y += 10) wkRune(g, x1 + 8, y, Math.floor(hash2(y, 3) * 6), true); }
  // over the passage: her glyph on a plaque, beside her door
  { const keep = ctx; ctx = g; drawMakersPlaque(406, LC_PASS.roof - 30, 0.45, false); ctx = keep; WK_EMIT.push([406, LC_PASS.roof - 27, 0, 0, 'glyph']); }
  // the hall's mouth onto the quay: a stepped frame; the lift's head
  wkMakersBeam(g, LC_HALL.x1 - 6, LC_HALL.roof - 10, 12, LC_QUAY.y - LC_HALL.roof + 10, {collar: 16});
  wkMakersBeam(g, LC_LIFT.x - 4, LC_HALL.roof - 6, LC_LIFT.w + 8, 8, {thread: true});
  // the quay: lamp posts, bollards, its arch (where the view opens), the sea wall's face down into the dark
  for(const x of [700, 820, 1080, 1220]){ wkMakersBeam(g, x - 1, LC_QUAY.y - 16, 3, 16); wkMakersBeam(g, x - 3, LC_QUAY.y - 19, 7, 3); WK_EMIT.push([x, LC_QUAY.y - 18, 0, 0, 'lamp']); }
  for(const x of [760, 1150, 1300]){ R(x - 3, LC_QUAY.y - 6, 7, 6, S.ink); R(x - 2, LC_QUAY.y - 6, 5, 5, S.face); R(x - 2, LC_QUAY.y - 6, 5, 1, S.lit); R(x - 4, LC_QUAY.y - 7, 9, 2, S.shade); }
  { const ax0 = 880, ax1 = 1000, top = 4010;                                                          // the arch
    for(const px of [ax0, ax1 - 10]) wkMakersBeam(g, px, top, 10, LC_QUAY.y - top, {collar: 14});
    g.strokeStyle = S.face; g.lineWidth = 8; g.beginPath(); g.ellipse((ax0 + ax1) / 2, top, (ax1 - ax0) / 2 - 5, 30, 0, Math.PI, 2 * Math.PI); g.stroke();
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.ellipse((ax0 + ax1) / 2, top, (ax1 - ax0) / 2 - 1, 34, 0, Math.PI, 2 * Math.PI); g.stroke();
    g.strokeStyle = S.ink; g.beginPath(); g.ellipse((ax0 + ax1) / 2, top, (ax1 - ax0) / 2 - 9, 26, 0, Math.PI, 2 * Math.PI); g.stroke();
    for(let i = 0; i < 9; i++){ const a = Math.PI * (1.1 + i * 0.1), x = (ax0 + ax1) / 2 + Math.cos(a) * 55, y = top + Math.sin(a) * 30; wkRune(g, Math.round(x) - 1, Math.round(y) - 2, i, true); }
    const keep = ctx; ctx = g; drawMakersPlaque((ax0 + ax1) / 2, top - 44, 0.4, true); ctx = keep; WK_EMIT.push([(ax0 + ax1) / 2, top - 41, 0, 0, 'glyph']); }
  // the crane at the quay's end, its arm out over the gap, the ring's chain (the ring itself is drawn live)
  { const px = 1360, top = 3986, R0 = LC_RING;
    wkMakersBeam(g, px, top, 6, LC_QUAY.y - top, {collar: 20});
    wkMakersBeam(g, px - 4, top - 6, R0.x - px + 30, 6, {bare: true});
    wkGadget(g, px + 30, top + 1, 0); wkGadget(g, R0.x + 16, top + 1, 1);
    for(let y = top; y < R0.y - 4; y += 3){ R(R0.x, y, 1, 2, S.shade); R(R0.x, y + 2, 1, 1, S.ink); } }
  // the dock's lip: worn, a crack down the near wall; the pier and the shelf as their machine housing
  for(let k = 0; k < 6; k++){ const d = Math.floor(hash2(k, 640) * 3); g.clearRect(LC_QUAY.x1 - d, LC_QUAY.y + k * 2, d, 2); }
  wkMakersBeam(g, LC_SHELF.x0, LC_SHELF.y, LC_SHELF.x1 - LC_SHELF.x0, LC_DOCK.floor - LC_SHELF.y, {});
  for(const x of [1520, 1590, 1660]){ R(x, LC_SHELF.y + 6, 10, 8, D.inner); WK_EMIT.push([x + 3, LC_SHELF.y + 10, 0, 0, 'tip']); }
  // the far quay: its deck's pale edge over the dock, gadgets hung under it
  for(let x = LC_SLAB.x0 + 30; x < LC_SLAB.x1 - 30; x += 70) wkGadget(g, x, LC_SLAB.y + LC_SLAB.h + 1, Math.floor(hash2(x, 5) * 4));
  // the duct's mouths: their collars, her small glyph beside its west end
  for(const x of [LC_DUCT.x0 - 6, LC_DUCT.x1]) wkMakersBeam(g, x, LC_DUCT.roof - 20, 6, LC_DUCT.y - LC_DUCT.roof + 20, {collar: 8});
  // the run to the edge: its end broken, a bollard, a lamp
  for(let k = 0; k < 8; k++){ const d = Math.floor(hash2(k, 650) * 4); g.clearRect(LC_EDGE - d, LC_QUAY.y + k * 2, d, 2); }
  wkMakersBeam(g, 2520 - 1, LC_QUAY.y - 16, 3, 16); wkMakersBeam(g, 2520 - 3, LC_QUAY.y - 19, 7, 3); WK_EMIT.push([2520, LC_QUAY.y - 18, 0, 0, 'lamp']);
  // the lock: a great round frame of their pale stone round its door, runes round it, her glyph above
  { const cx = LC_LOCK.x + 6, cy = LC_LOW.y - 32;
    g.strokeStyle = S.ink; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, 40, Math.PI, 2 * Math.PI); g.stroke();
    g.strokeStyle = S.face; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, 40, Math.PI, 2 * Math.PI); g.stroke();
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 45, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
    for(let i = 0; i < 11; i++){ const a = Math.PI * (1.08 + i * 0.084); wkRune(g, Math.round(cx + Math.cos(a) * 40) - 1, Math.round(cy + Math.sin(a) * 40) - 2, i, true); }
    for(const px of [cx - 46, cx + 38]) wkMakersBeam(g, px, cy, 8, LC_LOW.y - cy, {collar: 10});
    const keep = ctx; ctx = g; drawMakersPlaque(cx, cy - 64, 0.5, false); ctx = keep; WK_EMIT.push([cx, cy - 61, 0, 0, 'glyph']); }
}

// ── THE SHAFT: the great well of their city, seen far off through the open side of the quay (a picture of its own,
// moved slower than the world: far). Tiers of terraces and arcades rising into the dark, bridges across it, runes and
// windows lit dim teal here and there; black water at its foot; at its top, faint, the garden's light falling ──
const LC_SH = {w: 1360, h: 720, kx: 0.35, ky: 0.35, y0: 2880};
function lcPaintShaft(){
  const c = document.createElement('canvas'); c.width = LC_SH.w; c.height = LC_SH.h; const g = c.getContext('2d'), W = LC_SH.w, H = LC_SH.h;
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#24383a'); sky.addColorStop(0.12, '#122024'); sky.addColorStop(0.5, '#070d12'); sky.addColorStop(1, '#010306'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const gx = 470, gy = 64;                                                                            // the garden's light, far up
  const glow = (r, a) => { const q = g.createRadialGradient(gx, gy, 1, gx, gy, r); q.addColorStop(0, `rgba(255,250,224,${a})`); q.addColorStop(0.2, `rgba(220,240,200,${a * 0.5})`); q.addColorStop(0.55, `rgba(120,190,170,${a * 0.18})`); q.addColorStop(1, 'rgba(40,80,80,0)'); g.fillStyle = q; g.fillRect(gx - r, 0, r * 2, gy + r); };
  glow(260, 0.55);
  // a tier: its terraces, broken (gaps between their buildings, the dark further in showing); each a girder lip (pale,
  // a teal inlay), an arcade under it, rune columns lit here and there, pipes and chains down to the next. lit: how much
  // of the garden's light reaches it (the higher, the more); far: hazed into the dark
  const tier = (y, k, far) => {
    const lit = Math.max(0, 1 - y / (H * 0.8)), sc = far ? 0.6 : 1, haze = far ? 0.55 : 0.2;
    const m = (r, gg, b) => { const f = (0.35 + 0.65 * lit) * (1 - haze); return `rgb(${Math.round(r * f + 8 * haze)},${Math.round(gg * f + 14 * haze)},${Math.round(b * f + 18 * haze)})`; };
    const lipH = Math.round(4 * sc), arcH = Math.round(26 * sc), bay = Math.round(30 * sc);
    let x = -Math.floor(hash2(k, far ? 71 : 70) * 80);
    while(x < W){ const w = Math.round((far ? 90 : 120) + hash2(x, k) * (far ? 180 : 260)), gap = Math.round(14 + hash2(k, x) * (far ? 30 : 60));
      R(x, y + lipH, w, arcH, m(30, 40, 48));                                                         // the arcade's back
      for(let b = x + 2; b < x + w - bay; b += bay){                                                   // its bays: pillar, arch
        R(b, y + lipH, Math.max(2, Math.round(4 * sc)), arcH, m(84, 94, 102)); R(b, y + lipH, 1, arcH, m(124, 132, 140));
        g.fillStyle = m(8, 12, 16); g.beginPath(); g.ellipse(b + bay / 2 + 1, y + lipH + arcH * 0.45, bay * 0.36, arcH * 0.34, 0, Math.PI, 2 * Math.PI); g.fill(); R(b + bay * 0.14 + 1, y + lipH + arcH * 0.45, bay * 0.72, arcH * 0.55, m(8, 12, 16));
        const n = hash2(b, y);
        if(n < 0.14){ for(let r = 0; r < 4; r++) R(b + (bay >> 1), y + lipH + 5 + r * Math.round(5 * sc), 1, Math.max(1, Math.round(3 * sc)), `rgba(120,255,230,${(0.25 + 0.45 * lit) * (far ? 0.6 : 1)})`); }   // a rune column, lit
        else if(n < 0.22) R(b + (bay >> 1), y + lipH + arcH * 0.6, 2, 2, `rgba(150,255,235,${(0.3 + 0.5 * lit) * (far ? 0.6 : 1)})`);   // a lamp
        if(hash2(b, y + 5) < 0.18){ const ph = Math.round(40 + hash2(y, b) * 60); R(b + 1, y + lipH + arcH, 1, ph, m(60, 68, 76)); if(hash2(b + 1, y) < 0.5) for(let q = 0; q < ph; q += 3) R(b + 3, y + lipH + arcH + q, 1, 2, m(40, 46, 54)); } }   // a pipe, a chain, down
      R(x - 1, y - 1, w + 2, lipH + 2, m(14, 18, 22));                                                  // the lip: their girder, pale, a teal inlay
      R(x, y, w, lipH, m(132, 138, 148)); R(x, y, w, 1, m(176, 182, 190)); R(x, y + lipH - 1, w, 1, m(84, 90, 100));
      for(let q = x + 6; q < x + w - 4; q += 3) if(hash2(q >> 3, y) > 0.3) R(q, y + (lipH >> 1), 2, 1, `rgba(90,220,200,${(0.12 + 0.35 * lit) * (far ? 0.5 : 1)})`);
      for(let q = x + 14; q < x + w - 6; q += 16) R(q, y, 1, lipH, m(60, 66, 76));
      if(!far && hash2(x, y + 9) < 0.5){ const px = x + 10 + Math.floor(hash2(y, x) * (w - 30)); R(px, y - 9, 9, 9, m(40, 48, 56)); R(px + 1, y - 8, 7, 1, m(110, 118, 126)); R(px + 3, y - 6, 3, 3, `rgba(120,255,230,${0.3 + 0.4 * lit})`); }   // a plaque on it, her glyph's light
      x += w + gap; } };
  for(let k = 0; k < 14; k++) tier(30 + k * 48 + 20, k + 40, true);                                       // the far side of the shaft
  { const hz = g.createLinearGradient(0, 0, 0, H); hz.addColorStop(0, 'rgba(20,34,38,0.35)'); hz.addColorStop(1, 'rgba(2,5,8,0.5)'); g.fillStyle = hz; g.fillRect(0, 0, W, H); }   // the dark between
  glow(140, 0.35);
  for(let i = 0; i < 9; i++){ const x = gx - 70 + i * 18 + hash2(i, 9) * 10, w = 3 + hash2(i, 10) * 7, sh = g.createLinearGradient(0, gy, 0, gy + 420);   // its light falling
    sh.addColorStop(0, 'rgba(230,246,220,0.16)'); sh.addColorStop(1, 'rgba(210,240,220,0)'); g.fillStyle = sh; g.beginPath(); g.moveTo(x, gy); g.lineTo(x + w, gy); g.lineTo(x + w * 3 + (i - 4) * 22, gy + 420); g.lineTo(x + (i - 4) * 22, gy + 420); g.fill(); }
  for(let k = 0; k < 9; k++) tier(60 + k * 76, k, false);                                                // the near side
  for(let i = 0; i < 5; i++){ const by = 110 + i * 120 + Math.floor(hash2(i, 3) * 30), bx = Math.floor(hash2(i, 4) * (W - 500)), bw = 300 + Math.floor(hash2(i, 5) * 200), f = Math.max(0.3, 1 - by / 600);   // bridges across, sagging cables under
    R(bx, by, bw, 3, `rgb(${Math.round(70 * f)},${Math.round(80 * f)},${Math.round(88 * f)})`); R(bx, by + 3, bw, 1, '#05080b');
    g.strokeStyle = `rgba(30,40,46,${0.8 * f + 0.2})`; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by + 4); g.quadraticCurveTo(bx + bw / 2, by + 26, bx + bw, by + 4); g.stroke();
    for(let q = bx + 20; q < bx + bw - 10; q += 40) R(q, by + 1, 1, 1, `rgba(120,255,230,${0.35 * f + 0.1})`); }
  { const wy = 668; const d = g.createLinearGradient(0, wy - 60, 0, H); d.addColorStop(0, 'rgba(1,3,5,0)'); d.addColorStop(0.5, 'rgba(1,3,5,0.85)'); d.addColorStop(1, '#010305'); g.fillStyle = d; g.fillRect(0, wy - 60, W, H - wy + 60);   // the black water at its foot
    for(let i = 0; i < 140; i++){ const x = hash2(i, 31) * W, y = wy + hash2(i, 32) * (H - wy - 2); R(x, y, 2 + hash2(i, 33) * 10, 1, `rgba(80,190,175,${(0.05 + hash2(i, 34) * 0.12).toFixed(2)})`); } }
  return c;
}

// ── each frame ──
function lcArtReset(L){ L.art = {motes: [], drips: [], dripT: 40}; }
function lcArtTick(L){
  const A = L.art;
  if(--A.dripT <= 0){ A.dripT = 20 + Math.floor(Math.random() * 50); A.drips.push({x: camX + Math.random() * VW, y: camY - 4, vy: 0.5}); }
  for(const d of A.drips){ d.vy = Math.min(3, d.vy + 0.08); d.y += d.vy; }
  A.drips = A.drips.filter(d => d.y < camY + VH + 4 && !LC.colliders.some(c => c.t === 'g' && d.x >= c.x && d.x < c.x + c.w && d.y >= c.y && d.y < c.y + 4));
  if(frame % 9 === 0 && !P.chute) A.motes.push({x: P.x + 3 + Math.random() * 4, y: P.y + 8, life: 50});   // (her motes, fewer and greyer)
  for(const m of A.motes){ m.y -= 0.25; m.x += Math.sin(m.life * 0.2) * 0.15; m.life--; }
  A.motes = A.motes.filter(m => m.life > 0);
}

function drawLCBack(L, cx, cy){
  ctx.fillStyle = '#020407'; ctx.fillRect(0, 0, VW, VH);
  const S = LC_ART.shaft; if(!S) return;
  const sx = Math.max(0, Math.min(LC_SH.w - VW, Math.round(cx * LC_SH.kx))), sy = Math.max(0, Math.min(LC_SH.h - VH, Math.round((cy - LC_SH.y0) * LC_SH.ky)));
  ctx.drawImage(S, sx, sy, VW, VH, 0, 0, VW, VH);
}
function drawLCTerrain(L, cx, cy, vh){
  const y = cy - LC_TY, sy = Math.max(0, y), dy = sy - y, h = Math.min(vh - dy, LC_H - LC_TY - sy); if(h <= 0) return;
  ctx.drawImage(LC_ART.back, cx, sy, VW, h, 0, dy, VW, h);
  ctx.drawImage(LC_ART.front, cx, sy, VW, h, 0, dy, VW, h);
}
function drawLCWorld(L){
  // the lift: their platform, a pale deck on a dark frame, its lamp
  if(LC_ART.lift) ctx.drawImage(LC_ART.lift, LC.lift.x - 1, LC.lift.y - 1);
  drawAlienDoor(LC_DOOR); drawAlienDoor(LC_LOCKDOOR);
  for(const b of LC_BLOCKS) drawMakersBlock(b, 0.55);
  lcDrawRing(L);
  lcDrawCrab(L.crab);
}
function drawLCFront(L){
  drawAlienDoorReach(LC_DOOR); drawAlienDoorReach(LC_LOCKDOOR);
  const T = lcLossTentacle(L);
  if(T){ const j = T.tremble ? (((frame >> 1) & 1) ? 0.6 : -0.6) : 0; drawTentacle(T.x, T.y + j, 1, T.limp ? -8 : 4); }
}
// the ring: their ring on its chain from the crane's arm. Before she's lost the swing, it breathes the Wreck's white
// glint, near and far (she'd take it); after, it hangs dead
function lcDrawRing(L){
  const A = LC_RING, x = A.x, y = A.y;
  ctx.strokeStyle = MAKERS_PALE.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 0.5, y + 0.5, 3.5, 0, 7); ctx.stroke();
  ctx.strokeStyle = MAKERS_PALE.lit; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + 0.5, y + 0.5, 3, 3.4, 5.8); ctx.stroke();
}
// the lamp-crab: a fallen lamp of theirs, its dome cracked, a crab living in it; its eyes on stalks, peeking
function lcDrawCrab(C){
  const x = Math.round(C.x), y = LC_HALL.floor, S = MAKERS_PALE, f = C.dir > 0 ? 1 : -1;
  if(C.peek > 0.05){ const leg = (C.leg >> 3) & 1; ctx.fillStyle = '#7a4a3a'; for(const dx of [-4, -2, 2, 4]) ctx.fillRect(x + dx, y - 2 + ((dx > 0) === !!leg ? 0 : 1), 1, 2);
    const e = Math.round(3 * C.peek); ctx.fillStyle = '#9a5a44'; ctx.fillRect(x + f * 2, y - 6 - e, 1, e); ctx.fillRect(x + f * 4, y - 6 - e, 1, e);
    ctx.fillStyle = '#e8fffa'; ctx.fillRect(x + f * 2, y - 7 - e, 1, 1); ctx.fillRect(x + f * 4, y - 7 - e, 1, 1); }
  ctx.fillStyle = S.ink; ctx.fillRect(x - 5, y - 6, 11, 5); ctx.fillStyle = S.face; ctx.fillRect(x - 4, y - 6, 9, 3); ctx.fillStyle = S.lit; ctx.fillRect(x - 4, y - 6, 9, 1);
  ctx.fillStyle = '#1c5a52'; ctx.fillRect(x - 2, y - 4, 5, 2); ctx.fillStyle = '#78ffe6'; ctx.fillRect(x - 1 + (frame >> 5) % 2, y - 4, 1, 1);
}

// ── the light: their city in the dark; what has its own light; her light, smaller with each loss ──
const LC_LM = document.createElement('canvas'); LC_LM.width = 80; LC_LM.height = 50; const LC_LG = LC_LM.getContext('2d');
function lcHer(){ const k = Math.max(0, Math.min(5, JELLY.dark || 0)), r = LC_HER_R[Math.floor(k)], c = 150 - 14 * k; return {r, c: [c, c + 4, c + 12]}; }
function drawLCLight(L, cx, cy){
  const g = LC_LG, k = 4;
  const va = L.view ? lcViewA(L) * Math.min(1, Math.max(0, (L.view.y0 - camY) / 300)) : 0, amb = [58, 72, 92].map((c, i) => Math.round(c + ([196, 210, 218][i] - c) * va));   // the quay: open to the shaft, dim (the view: lit, to see it)
  g.fillStyle = `rgb(${amb})`; g.fillRect(0, 0, 80, 50);
  const box = (x0, y0, x1, y1, col) => { g.fillStyle = col; g.fillRect((x0 - cx) / k, (y0 - cy) / k, (x1 - x0) / k, (y1 - y0) / k); };
  box(0, 3880, LC_GATE.x1, LC_PASS.floor, 'rgb(10,12,18)');                                                 // beyond the gate
  box(LC_GATE.x1, LC_PASS.roof, LC_HALL.x0, LC_PASS.floor + 2, 'rgb(30,36,50)');                             // the passage, the hall: their rooms darker than their stone
  box(LC_HALL.x0, LC_HALL.roof, LC_HALL.x1, LC_HALL.floor + 2, 'rgb(30,36,50)');
  box(LC_SLAB.x0, LC_SLAB.y + LC_SLAB.h, LC_DOCK.x1, LC_DOCK.floor + 2, 'rgba(18,24,34,0.6)');               // under the deck
  box(LC_DUCT.x0, LC_DUCT.roof, LC_DUCT.x1, LC_DUCT.y + 2, 'rgb(30,36,50)');                                // the duct
  box(LC_LOCK.x + 6, LC_LOCK.roof, LC_W, LC_LOW.y + 2, 'rgb(26,32,46)');                                    // the lock
  box(0, 4214, LC_W, LC_H, 'rgba(20,26,36,0.5)');                                                           // the depths below
  const spot = (x, y, r, c, a) => { const sx = (x - cx) / k, sy = (y - cy) / k; if(sx < -r || sx > 80 + r || sy < -r || sy > 50 + r) return;
    const q = g.createRadialGradient(sx, sy, 0, sx, sy, r); q.addColorStop(0, wkRGB(c, a)); q.addColorStop(0.55, wkRGB(c, a * 0.55)); q.addColorStop(1, wkRGB(c, 0)); g.fillStyle = q; g.fillRect(sx - r, sy - r, r * 2, r * 2); };
  for(const [x, y, w, h, kd] of LC_EMIT){ if(x < cx - 40 || x > cx + VW + 40 || y < cy - 40 || y > cy + VH + 40) continue;
    if(kd === 'lamp') spot(x, y + 6, 9, [170, 255, 236], 0.6);
    else if(kd === 'glyph') spot(x, y + 3, 4, [150, 255, 230], 0.35);
    else if(kd === 'rune' && x < L.wake) spot(x + 1, y + 2, 2.2, [150, 255, 230], 0.3); }
  if(L.crab) spot(L.crab.x, LC_HALL.floor - 4, 4, [150, 255, 230], 0.5);
  for(const b of LC_BLOCKS) if(!b.sink) spot(b.x + 10, b.y + 10, 7, [150, 220, 210], 0.7);                 // the blocks: their inlay's light (they're the puzzle: seen)
  if(L.liftK && (L.liftK.st === 'rising' || L.liftK.st === 'sinking')) spot(LC.lift.x + LC.lift.w / 2, LC.lift.y + 8, 5, [150, 255, 230], 0.4);
  const H = lcHer(), hid = 0; if(H.r > 0) spot(P.x + 5, P.y + 9, H.r / k, H.c, 1 - 0.5 * hid);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(LC_LM, 0, 0, VW, VH); ctx.restore();
}
function drawLCGlow(L, cx, cy){
  if(LC_ART.rim){ const y = cy - LC_TY, sy = Math.max(0, y), dy = sy - y, h = Math.min(VH - dy, LC_H - LC_TY - sy); if(h > 0) ctx.drawImage(LC_ART.rim, cx, sy, VW, h, 0, dy, VW, h);
    ctx.save(); ctx.translate(-cx, -cy); abilities('drawBack'); drawPlayer(); abilities('drawFront'); drawLCFront(L); ctx.restore(); }   // (him over it)
  ctx.save(); ctx.translate(-cx, -cy);
  for(const [x, y, w, h, kind] of LC_EMIT){ if(x + w < cx - 4 || x > cx + VW + 4 || y + h < cy - 8 || y > cy + VH + 8) continue;
    const woke = x < L.wake;
    if(kind === 'thread'){ for(let i = 0; i < w; i += 2){ const a = makersPulse(x + i, woke ? 1 : 0) * 0.8; ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x + i, y, 2, 1); } }
    else if(kind === 'vthread'){ for(let i = 0; i < h; i += 2){ const a = makersPulse(x * 0.3 + i, woke ? 1 : 0) * 0.7; ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x, y + i, 1, 2); } }
    else if(kind === 'dot'){ ctx.fillStyle = WK_TEAL((woke ? 0.35 : 0.12) + 0.2 * Math.sin(frame * 0.04 + x)); ctx.fillRect(x, y, 1, 1); }
    else if(kind === 'glyph') drawMakersGlyph(x, y, (woke ? 0.45 : 0.15) + 0.15 * Math.sin(frame * 0.05));
    else if(kind === 'rune'){ if(!woke) continue; const u = Math.min(1, (L.wake - x) / 60), a = (0.3 + 0.25 * Math.sin(frame * 0.03 + x * 0.7 + y * 0.3)) * u; ctx.fillStyle = WK_TEAL(a); for(const [dx, dy] of WK_RUNES[w]) ctx.fillRect(x + dx, y + dy, 1, 1); }
    else if(kind === 'lamp'){ ctx.fillStyle = WK_TEAL(0.85); ctx.fillRect(x - 2, y - 1, 4, 3); ctx.fillStyle = '#e8fffa'; ctx.fillRect(x - 1, y - 1, 2, 1); visGlow(x, y, 10, 0.28, JELLY_COL[1]); }
    else if(kind === 'tip'){ const on = (frame + x) % 90 < 50; ctx.fillStyle = WK_TEAL(on ? 0.9 : 0.3); ctx.fillRect(x - 1, y - 1, 2, 2); if(on) visGlow(x, y, 6, 0.22, JELLY_COL[1]); } }
  // the ring's glint: hers to take, till she can't
  if(L.cp < LC_CP_DOCK && !L.loss){ const A = LC_RING, near = Math.abs(P.x + 5 - A.x) < 120 && Math.abs(P.y - A.y) < 120, tw = (frame >> 3) & 1;
    if(near){ ctx.fillStyle = '#ffffff'; ctx.fillRect(A.x - 1 - tw, A.y - 4, 1, 1); ctx.fillRect(A.x + 2 + tw, A.y - 4, 1, 1); ctx.fillRect(A.x + 3, A.y + 1, 1, 1); visGlow(A.x, A.y, 7, 0.22 + 0.1 * tw, '#ffffff'); }
    else { const a = 0.35 + 0.25 * Math.sin(frame * 0.05 + A.x * 0.1); ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; ctx.fillRect(A.x, A.y - 4, 1, 1); visGlow(A.x, A.y, 5, a * 0.25, '#ffffff'); } }
  // the crab's lamp; drips; her motes and her bloom, small and cool
  if(L.crab){ const C = L.crab; visGlow(C.x, LC_HALL.floor - 3, 6, 0.25 + 0.08 * Math.sin(frame * 0.05), JELLY_COL[1]); }
  for(const d of L.art.drips){ ctx.fillStyle = 'rgba(170,200,210,0.6)'; ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 2); }
  { const H = lcHer(), c = H.c.join(','); for(const m of L.art.motes){ ctx.fillStyle = `rgba(${c},${(m.life / 50 * 0.5).toFixed(2)})`; ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1); }
    if(!P.chute && H.r > 0) visGlow(P.x + 3 + (P.dir > 0 ? 0 : 4), P.y + 10, 6, 0.12, `rgb(${c})`); else if(P.chute) visGlow(P.x + 5, P.y - 18, 12, 0.14, `rgb(${c})`); }
  ctx.restore();
}

// ── captions, the view's bars and lines, the fades ──
const lcViewA = L => { const V = L.view; return !V ? 0 : V.out >= 0 ? Math.max(0, 1 - (V.t - V.out) / 30) : Math.max(0, Math.min(1, V.t / 30, (LC_VW.up + LC_VW.stay + LC_VW.back - V.t) / 30)); };
function drawLCCaption(L){
  if(L.view){ const V = L.view, a = lcViewA(L);
    ctx.globalAlpha = a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, 14); ctx.fillRect(0, VH - 22, VW, 22); ctx.globalAlpha = 1;
    const ln = lcViewLine(L); if(ln){ if(ln.old) drawOldVoice(ln.text, VH - 15, ln.a); else { ctx.globalAlpha = ln.a; pxc(ln.text, VH - 15, '#ffd8a8'); ctx.globalAlpha = 1; } }
    if(V.t > 40 && V.out < 0){ ctx.globalAlpha = 0.5; pxc(TOUCH ? 'TAP TO SKIP' : 'ANY KEY TO SKIP', 4, '#8a90a8'); ctx.globalAlpha = 1; } }
  const F = L.fin; let C = L.card, t = C ? L.t - C.t0 : -1;
  if(F && F.t >= LC_FIN.card[0]){ C = {b: 'THE DROWNED STREETS'}; t = F.t - LC_FIN.card[0]; if(t > LC_FIN.card[1] - LC_FIN.card[0]) return; }
  else if(!C || t < 0 || t > LC_CARD){ if(C && t > LC_CARD) L.card = null; return; }
  const a = Math.min(1, t / 30, (LC_CARD - t) / 30); ctx.globalAlpha = Math.max(0, a);
  ctx.fillStyle = 'rgba(2,6,14,0.55)'; ctx.fillRect(0, VH - 30, VW, 22);
  pxc('THE LOST CITY', VH - 27, '#b4e8e0'); pxc(C.b, VH - 18, '#e8e4ec'); ctx.globalAlpha = 1;
}
function drawLCOverlay(L){
  let a = 0; if(L.t < LC_IN.fade) a = 1 - L.t / LC_IN.fade;
  if(L.fin){ const [f0, f1] = LC_FIN.fade; a = Math.max(a, Math.min(1, Math.max(0, (L.fin.t - f0) / (f1 - f0)))); }
  if(gameover && win) a = 1;
  if(a > 0){ ctx.fillStyle = `rgba(1,2,5,${a.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH); }
  if(L.fin) drawLCCaption(L);                                                                 // (the next chapter's name, over the black)
}
