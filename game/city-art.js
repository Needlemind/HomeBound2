// ═══ The Lost City: how it looks (the shapes and play: game/city.js) ═══
// DESIGN.md, the city's look (the owner's, 2026-12-14: "stream lined, beautiful, technically similar to magic (the
// runes!), not straight lines and metal pipes everywhere. The vents in the early levels work because they're not like
// that"). The makers of the early levels, not the Wreck's machinery: their dark stone (her doors'), smooth and seamless,
// rounded where it turns free; a lip of the spouts' pale cut stone along what he walks on, a thread of their light set in
// it, lenses along it; standing stones with lit bands and her glyph's bell (the well mouth's); round-topped alcoves (her
// door's shape) holding columns of their runes; oval medallions carrying her glyph; rings of light (the well's) and a
// braided column of it (the Coral's lift). Their light is their machinery: no panels, rivets, girders or pipes. Old:
// chipped, stained from the lips, moss here and there, sparingly. Behind it all THE SHAFT: their city rising tier on tier
// in flowing terraces, domes ringed with light, spires, arched bridges, the garden's light at the top.
// Baked once when the level is built (the terrain in two layers: the backs of rooms, no edge light; the solids, with
// it), the shaft as one far picture; per frame the live things, one low-resolution light pass, the glows.

const LC_TY = 3860;                                                // the painted band's top (chapter 1's)
const LC_FADE = 80;                                                // masses running on above it fade out over this
const LC_EMIT = [];                                                // what glows: [x, y, w, h, kind]
const LC_ART = {front: null, back: null, rim: null, shaft: null};
const LC_HER_R = [30, 26, 22, 17, 12, 0];                          // her light, a step smaller with each loss (DESIGN.md)
const LC_STONE = [[6, 9, 13], [11, 17, 23], [17, 26, 33], [24, 36, 46], [32, 48, 60], [44, 64, 78]];   // her doors' dark stone, deep to lit
const LC_WALK = {quay: 1, floor: 1, deck: 1, shelf: 1, step: 1};
const LC_PAINTS = {gate: 1, wall: 1, floor: 1, well: 1, quay: 1, deck: 1, pier: 1, shelf: 1, step: 1, fallen: 1};
const LC_TEAL_DIM = '#17413c';                                     // their light, asleep, as cut into the stone

function lcNoise(x, y, s){ const gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(gx, gy), b = hash2(gx + 1, gy), c = hash2(gx, gy + 1), d = hash2(gx + 1, gy + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function lcStone(v){ v = Math.max(0, Math.min(LC_STONE.length - 1.001, v)); const i = Math.floor(v), f = v - i, a = LC_STONE[i], b = LC_STONE[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }

// ── the terrain ──
function lcTerrain(){
  LC_EMIT.length = 0;
  const W = LC_W, H = LC_H - LC_TY, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const back = mk(), front = mk(), m = lcMask();
  { const g = back.getContext('2d'); g.translate(0, -LC_TY); lcPaintBack(g); }
  lcPaintMass(front, m);
  { const g = front.getContext('2d'); g.translate(0, -LC_TY); lcPaintEdges(g, m); lcPaintThings(g); }
  { const g = back.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(2,5,10,0.35)'; g.fillRect(0, 0, W, H); }   // the backs of rooms: further, darker
  const rim = wkRimMask(front, 0.8, 0.3); rim.getContext('2d').clearRect(0, 0, W, LC_FADE + 6);   // (no edge where the masses fade out at the top)
  rim.getContext('2d').clearRect(LC_LIFT.x, LC_LIFT.y0 + LC_LIFT.h - LC_TY, LC_LIFT.w, 3);          // (nor in the lift's slot, under its plate)
  { const rg = rim.getContext('2d'), im = rg.getImageData(0, 0, W, H), d = im.data, f = front.getContext('2d').getImageData(0, 0, W, H).data;   // under a roof: not the Wreck's
    for(let i = 0; i < W * H; i++){ const p = i * 4; if(!d[p + 3] || d[p] !== WK_BLACK[0] || d[p + 1] !== WK_BLACK[1] || d[p + 2] !== WK_BLACK[2]) continue;   // black, which hid it,
      const open = i + W >= W * H || f[p + W * 4 + 3] <= 220;                                        // but their light along its edge
      if(open){ d[p] = WK_TEAL_C[0]; d[p + 1] = WK_TEAL_C[1]; d[p + 2] = WK_TEAL_C[2]; d[p + 3] = 150; } else d[p + 3] = 0; }
    rg.putImageData(im, 0, 0); }
  LC_ART.back = back; LC_ART.front = front; LC_ART.rim = rim;
  LC_ART.shaft = lcPaintShaft();
  return front;
}

// what's solid, as a picture: the level's shapes, those running on above the band carried up to its top, every corner
// that stands free rounded (a walked edge a little; a roof's underside more; a building's top most)
function lcMask(){
  const W = LC_W, H = LC_H - LC_TY, m = new Uint8Array(W * H), S = LC.solids.filter(c => LC_PAINTS[c.mat]);
  const y0Of = c => c.y <= 3880 ? LC_TY : c.y;
  for(const c of S) for(let y = Math.max(LC_TY, y0Of(c)); y < Math.min(LC_H, c.y + c.h); y++){ const r = (y - LC_TY) * W; for(let x = Math.max(0, c.x); x < Math.min(W, c.x + c.w); x++) m[r + x] = 1; }
  const at = (x, y) => x >= 0 && x < W && y >= LC_TY && y < LC_H && m[(y - LC_TY) * W + x] === 1, cuts = [];
  for(const c of S){ const x0 = c.x, x1 = c.x + c.w - 1, y0 = y0Of(c), y1 = Math.min(LC_H - 1, c.y + c.h - 1);
    for(const [cx, cy, dx, dy] of [[x0, y0, -1, -1], [x1, y0, 1, -1], [x0, y1, -1, 1], [x1, y1, 1, 1]]){
      if(cy <= LC_TY || cy >= LC_H - 1 || at(cx + dx, cy) || at(cx, cy + dy) || at(cx + dx, cy + dy)) continue;
      const r = dy < 0 ? (LC_WALK[c.mat] ? 3 : c.mat === 'fallen' ? 56 : 16) : 7; cuts.push([cx, cy, dx, dy, Math.min(r, c.w >> 1, (y1 - y0 + 1) >> 1)]); } }
  for(const [cx, cy, dx, dy, r] of cuts) for(let j = 0; j < r; j++) for(let i = 0; i < r; i++){ const ox = r - i - 0.5, oy = r - j - 0.5;
    if(ox * ox + oy * oy > r * r) m[(cy - dy * j - LC_TY) * W + cx - dx * i] = 0; }
  return m;
}
// the stone itself, pixel by pixel: lit along the top where it meets the air, darkening down into it, shadowed above an
// underside; broad soft mottling, no seams; stains weeping down from the lips here and there; faded out at the band's top
function lcPaintMass(cv, m){
  const W = LC_W, H = LC_H - LC_TY, g = cv.getContext('2d'), img = g.createImageData(W, H), d = img.data, depth = new Int16Array(W * H), hang = new Int16Array(W * H);
  for(let x = 0; x < W; x++){ let run = -1; for(let y = 0; y < H; y++){ const i = y * W + x; if(!m[i]){ run = -1; continue; } if(run < 0) run = y === 0 ? -400 : y; depth[i] = Math.min(400, y - run); }
    let h = 400; for(let y = H - 1; y >= 0; y--){ const i = y * W + x; if(!m[i]){ h = -1; continue; } h = h < 0 ? 0 : Math.min(400, h + 1); hang[i] = h; } }
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const i = y * W + x; if(!m[i]) continue;
    const dp = depth[i], hg = hang[i], wy = y + LC_TY;
    let v = 1.35 + 2.6 * Math.exp(-dp / 9) + 0.8 * (lcNoise(x, wy, 46) - 0.5) + 0.3 * (lcNoise(x + 7, wy, 11) - 0.5) - (hg < 6 ? (6 - hg) * 0.2 : 0);
    let [r, gg, b] = lcStone(v);
    if(dp < 400 && hash2(x >> 1, 71) < 0.05 && dp < 6 + hash2(x >> 1, 72) * 40){ const k = 0.35 * (1 - dp / 46); r += (34 - r) * k; gg += (50 - gg) * k; b += (38 - b) * k; }   // stained from the lip
    if(hash2(x, wy) < 0.012){ r *= 0.7; gg *= 0.7; b *= 0.7; }                                     // pitted
    const p = i * 4; d[p] = r; d[p + 1] = gg; d[p + 2] = b; d[p + 3] = y < LC_FADE ? Math.round(255 * y / LC_FADE) : 255; }
  g.putImageData(img, 0, 0);
}
// the edges: a lip of their pale cut stone along every top he walks on (a thread of their light set in it, a lens now and
// then; chipped, moss here and there); under every roof a dark pale-edged underside, moss and drips hanging
function lcPaintEdges(g, m){
  const W = LC_W, S = MAKERS_PALE, at = (x, y) => x >= 0 && x < W && y >= LC_TY && y < LC_H && m[(y - LC_TY) * W + x] === 1, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  for(const c of LC.solids){ if(!LC_PAINTS[c.mat]) continue;
    if(LC_WALK[c.mat]){ const t = c.y; let run = null;
      const done = (x0, x1) => { if(x1 - x0 < 12) return; if(x1 - x0 >= 40){ R(x0 + 5, t + 5, x1 - x0 - 10, 1, LC_TEAL_DIM); LC_EMIT.push([x0 + 5, t + 5, x1 - x0 - 10, 1, 'thread']); }
        for(let x = x0 + 18; x < x1 - 14; x += 44){ R(x - 2, t + 4, 5, 3, S.ink); R(x - 1, t + 4, 3, 2, S.deep); LC_EMIT.push([x, t + 5, 0, 0, 'stud']); } };
      for(let x = c.x; x <= c.x + c.w; x++){ const top = x < c.x + c.w && at(x, t) && !at(x, t - 1);
        if(top){ if(run === null) run = x; const n = hash2(x, t);
          R(x, t, 1, 1, n < 0.07 ? S.worn : S.lit); R(x, t + 1, 1, 1, n > 0.94 ? S.chip : S.face); R(x, t + 2, 1, 1, S.shade); R(x, t + 3, 1, 1, S.ink);
} 
        else if(run !== null){ done(run, x); run = null; } } }
    const b = c.y + c.h - 1;                                                                          // its underside, if one shows: a lip of
    if(b < LC_H - 1){ let run = null;                                                                 // the pale stone too, as their roofs
      const done = (x0, x1) => { if(x1 - x0 >= 30){ R(x0 + 4, b - 5, x1 - x0 - 8, 1, LC_TEAL_DIM); LC_EMIT.push([x0 + 4, b - 5, x1 - x0 - 8, 1, 'thread']); } };   // have: a thread of light in it,
      for(let x = c.x; x <= c.x + c.w; x++){ const under = x < c.x + c.w && at(x, b) && !at(x, b + 1); //  so he can see what he'd hit his head on
        if(under){ if(run === null) run = x; const n = hash2(x, b);
          R(x, b, 1, 1, n < 0.08 ? S.worn : S.face); R(x, b - 1, 1, 1, S.shade); R(x, b - 2, 1, 1, n > 0.93 ? S.chip : S.deep); R(x, b - 3, 1, 1, S.ink);
          if(hash2(x, b + 7) < 0.04){ const k = 1 + Math.floor(hash2(x, b + 1) * 4); R(x, b + 1, 1, k, '#1e3424'); } }   // moss, hanging
        else if(run !== null){ done(run, x); run = null; } } } }
}

// ── their pieces ──
function lcRune(g, x, y, k){ g.fillStyle = LC_TEAL_DIM; for(const [dx, dy] of WK_RUNES[k % WK_RUNES.length]) g.fillRect(x + dx, y + dy, 1, 1); LC_EMIT.push([x, y, k % WK_RUNES.length, 0, 'rune']); }
// a slit: a narrow round-ended recess, a column of their runes in it
function lcSlit(g, x, y, h, seed){
  g.fillStyle = MAKERS_PALE.ink; g.beginPath(); g.roundRect(x - 3, y - 1, 7, h + 2, 3); g.fill();
  g.fillStyle = '#04070a'; g.beginPath(); g.roundRect(x - 2, y, 5, h, 2); g.fill();
  for(let j = y + 3, i = 0; j < y + h - 6; j += 7, i++) lcRune(g, x - 1, j, Math.floor(hash2(seed + i, x) * 6));
}
// an alcove: her door's shape, round-topped, recessed, a pale rim round its arch; a slit of runes in it, a lens at its foot
function lcAlcove(g, x, y, w, h, seed){
  const S = MAKERS_PALE, r = w / 2;
  const path = (k) => { g.beginPath(); g.moveTo(x + k, y + h); g.lineTo(x + k, y + r); g.arc(x + r, y + r, r - k, Math.PI, 2 * Math.PI); g.lineTo(x + w - k, y + h); g.closePath(); };
  g.fillStyle = S.ink; path(-1); g.fill(); g.fillStyle = S.shade; path(0); g.fill(); g.fillStyle = '#070b10'; path(2); g.fill();
  { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(23,65,60,0.25)'); q.addColorStop(1, 'rgba(23,65,60,0)'); g.fillStyle = q; path(2); g.fill(); }
  g.fillStyle = S.lit; g.beginPath(); g.arc(x + r, y + r, r, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = 1; g.strokeStyle = S.lit; g.stroke();
  if(h > 30) lcSlit(g, Math.round(x + r) - 1, Math.round(y + r * 0.6 + 4), Math.round(h - r * 0.6 - 14), seed);
  g.fillStyle = S.face; g.fillRect(Math.round(x + r) - 3, y + h - 3, 6, 2); LC_EMIT.push([Math.round(x + r), y + h - 4, 0, 0, 'lens']);
}
// a medallion: an oval of the pale stone, her glyph in its dark heart
function lcMedallion(g, cx, cy, rx, ry){
  const S = MAKERS_PALE;
  g.fillStyle = S.ink; g.beginPath(); g.ellipse(cx, cy, rx + 1, ry + 1, 0, 0, 7); g.fill();
  g.fillStyle = S.face; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill();
  g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, rx - 0.5, ry - 0.5, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  g.fillStyle = '#060a0e'; g.beginPath(); g.ellipse(cx, cy, rx - 2, ry - 2, 0, 0, 7); g.fill();
  LC_EMIT.push([Math.round(cx), Math.round(cy - 2), 0, 0, 'glyph']);
}
// a standing stone (the well mouth's): her doors' dark stone on a pale plinth, bands of their light up it, a carved cap
// with her glyph's bell lit (broken: snapped off long ago, its cap fallen beside it)
function lcPylon(g, px, ground, h, broken){
  const S = MAKERS_PALE, top = ground - h, R = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
  R(px - 1, ground - 3, 8, 3, S.shade); R(px - 1, ground - 3, 8, 1, S.lit);
  for(let j = top; j < ground - 3; j++){ const jag = broken && j < top + 3 ? Math.floor(hash2(px, j) * 3) : 0;
    R(px + jag, j, 6 - jag, 1, '#0c1218'); if(!jag) R(px + 1, j, 1, 1, '#22323c'); if(hash2(px + 3, j) < 0.08) R(px + 3, j, 1, 1, '#26302e'); }
  const step = h > 30 ? 9 : 5, last = h > 30 ? top + 6 + step * 3 : ground - 5;                       // (a tall one: three bands at its head, no more: never rungs)
  for(let j = top + (broken ? 5 : 6); j < Math.min(last + 1, ground - 5); j += step){ R(px + 2, j, 3, 1, LC_TEAL_DIM); R(px + 2, j + 1, 3, 1, '#0e1e22'); LC_EMIT.push([px + 2, j, 3, 1, 'band']); }
  if(h > 40){ R(px + 2, ground - 12, 2, 2, LC_TEAL_DIM); LC_EMIT.push([px + 3, ground - 11, 0, 0, 'stud']); }
  if(!broken){ R(px - 1, top - 2, 8, 2, S.worn); R(px, top - 3, 6, 1, S.lit); R(px - 1, top - 2, 3, 1, S.lit); R(px + 2, top + 2, 2, 2, LC_TEAL_DIM); LC_EMIT.push([px + 3, top + 3, 0, 0, 'bell']); }
  else { R(px + 9, ground - 3, 7, 3, S.worn); R(px + 9, ground - 3, 7, 1, S.lit); R(px + 10, ground - 5, 4, 2, '#0c1218'); }
}

// the backs of rooms: smooth dark stone, alcoves of runes along them; the dock's wall with its tide-lines; the duct a
// tube ringed with light; the lock their round chamber
function lcPaintBack(g){
  const room = (x0, y0, x1, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#0d151c'); q.addColorStop(1, '#091017'); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for(let x = x0; x < x1; x += 3) for(let y = y0; y < y1; y += 3){ const n = lcNoise(x, y, 30); if(n > 0.62){ g.fillStyle = `rgba(30,46,56,${((n - 0.62) * 0.6).toFixed(2)})`; g.fillRect(x, y, 3, 3); } } };
  room(0, 3880, LC_GATE.x1, LC_PASS.floor);
  room(LC_GATE.x1, LC_PASS.roof - 4, LC_PASS.x1, LC_PASS.floor);                                     // the passage: alcoves
  for(let x = 70; x < LC_PASS.x1 - 30; x += 64) if(Math.abs(x - 440) > 30) lcAlcove(g, x, LC_PASS.roof + 6, 22, LC_PASS.floor - LC_PASS.roof - 6, x);
  room(LC_HALL.x0, LC_HALL.roof, LC_HALL.x1, LC_HALL.floor);                                          // the hall: one tall alcove, the lift's shaft
  lcAlcove(g, 538, LC_HALL.roof + 30, 34, LC_HALL.floor - LC_HALL.roof - 30, 5);
  // the dock: their basin, dry; the old tide-lines along its back wall, a great medallion, alcoves
  room(LC_DOCK.x0, 4100, LC_DOCK.x1, LC_DOCK.floor);
  for(const [y, a] of [[4128, 0.35], [4152, 0.25], [4171, 0.2]]){ g.fillStyle = `rgba(52,70,58,${a})`; for(let x = LC_DOCK.x0; x < LC_DOCK.x1; x++){ const wob = Math.round(Math.sin(x * 0.05) * 1.2 + hash2(x >> 3, y) * 1.5); g.fillRect(x, y + wob, 1, 1); } }
  lcMedallion(g, 1440, 4134, 9, 12);
  for(const x of [1560, 1640, 1760, 1840]) lcAlcove(g, x, LC_SLAB.y + LC_SLAB.h + 8, 18, LC_DOCK.floor - LC_SLAB.y - LC_SLAB.h - 8 - (x < LC_SHELF.x1 ? LC_DOCK.floor - LC_SHELF.y : 0), x);
  // the duct: a tube of their stone, rings of light round it
  room(LC_DUCT.x0, LC_DUCT.roof, LC_DUCT.x1, LC_DUCT.y);
  { const q = g.createLinearGradient(0, LC_DUCT.roof, 0, LC_DUCT.y); q.addColorStop(0, 'rgba(40,60,70,0.35)'); q.addColorStop(0.5, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(40,60,70,0.25)'); g.fillStyle = q; g.fillRect(LC_DUCT.x0, LC_DUCT.roof, LC_DUCT.x1 - LC_DUCT.x0, LC_DUCT.y - LC_DUCT.roof); }
  for(let x = LC_DUCT.x0 + 12; x < LC_DUCT.x1 - 6; x += 24){ LC_EMIT.push([x, LC_DUCT.roof + 1, 1, LC_DUCT.y - LC_DUCT.roof - 2, 'vring']); }
  // the lock: their round chamber, a great disc of rings carved in its back
  room(LC_LOCK.x + 6, LC_LOCK.roof, LC_W - 8, LC_LOW.y);
  { const cx = 3100, cy = LC_LOW.y - 30; for(const [r, c] of [[26, '#1a2a32'], [25, '#060a0e'], [18, '#14222a'], [17, '#060a0e'], [10, '#1a2a32'], [9, '#060a0e']]){ g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); }
    for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; lcRune(g, Math.round(cx + Math.cos(a) * 21) - 1, Math.round(cy + Math.sin(a) * 21) - 2, i); }
    LC_EMIT.push([cx, cy - 2, 0, 0, 'glyph']); }
}

// their things set on and in the stone: the great door of the gate, shut; her glyph over her door; the hall's mouth; the
// quay's standing stones; the arch where the view opens; the bough that holds the ring; the far quay's medallions; the
// duct's mouths; the lock's round portal
function lcPaintThings(g){
  const S = MAKERS_PALE, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // the gate: a great slab of her doors' stone, round-topped, shut; her glyph's lights down it, dark
  { const x0 = 4, x1 = LC_GATE.x1 - 2, top = 4104, bot = LC_PASS.floor, r = (x1 - x0) / 2;
    g.fillStyle = S.ink; g.beginPath(); g.moveTo(x0 - 2, bot); g.lineTo(x0 - 2, top + r); g.arc(x0 + r, top + r, r + 2, Math.PI, 0); g.lineTo(x1 + 2, bot); g.fill();
    g.fillStyle = S.face; g.beginPath(); g.moveTo(x0 - 1, bot); g.lineTo(x0 - 1, top + r); g.arc(x0 + r, top + r, r + 1, Math.PI, 0); g.lineTo(x1 + 1, bot); g.fill();
    g.fillStyle = '#0a1016'; g.beginPath(); g.moveTo(x0 + 1, bot); g.lineTo(x0 + 1, top + r); g.arc(x0 + r, top + r, r - 1, Math.PI, 0); g.lineTo(x1 - 1, bot); g.fill();
    R(x0 + 3, top + r, 1, bot - top - r, '#1a2a34');
    for(let y = top + 14; y < bot - 8; y += 12){ R(x0 + r - 1, y, 3, 2, '#122428'); LC_EMIT.push([x0 + r, y, 0, 0, 'dead']); }
    for(let y = top - 14; y > 3990; y -= 9) lcRune(g, x0 + r - 1, y, Math.floor(hash2(y, 3) * 6)); }
  lcMedallion(g, 446, LC_PASS.roof - 16, 6, 8);                                                       // over her door
  lcPylon(g, LC_HALL.x0 - 4, LC_PASS.floor, 52, false);                                               // the hall's mouth
  // the quay: standing stones along it, one broken
  for(const [x, h, br] of [[700, 26, false], [820, 24, false], [1100, 18, true], [1220, 26, false]]) lcPylon(g, x, LC_QUAY.y, h, br);
  // the arch: two standing stones and a smooth arch of the pale stone between them, runes along it, her glyph at its crown
  { const ax0 = 882, ax1 = 996, top = 4030, cx = (ax0 + ax1) / 2, rx = (ax1 - ax0) / 2, ry = 34;
    lcPylon(g, ax0, LC_QUAY.y, LC_QUAY.y - top, false); lcPylon(g, ax1 - 6, LC_QUAY.y, LC_QUAY.y - top, false);
    for(const [w, c] of [[7, S.ink], [5, S.face]]){ g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(cx, top, rx, ry, 0, Math.PI, 2 * Math.PI); g.stroke(); }
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, top, rx + 2, ry + 2, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.strokeStyle = '#060a0e'; g.beginPath(); g.ellipse(cx, top, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    for(let i = 1; i < 10; i++){ const a = Math.PI * (1 + i / 10); g.fillStyle = '#060a0e'; const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(top + Math.sin(a) * ry); g.fillRect(x - 1, y - 1, 3, 3); LC_EMIT.push([x, y, 0, 0, 'stud']); }
    lcMedallion(g, cx, top - ry - 2, 5, 6); }
  // the bough: a standing stone at the quay's end, and from its head a swan's neck of her doors' stone curving out over
  // the gap; the ring hangs from its tip on a strand of their light (drawn live)
  { const px = 1352, head = 4006, A = LC_RING, tip = [A.x, A.y - 34];
    lcPylon(g, px, LC_QUAY.y, LC_QUAY.y - head, false);
    const curve = (w, c, oy) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(px + 3, head + 2 + oy); g.bezierCurveTo(px + 6, head - 40 + oy, tip[0] - 40, tip[1] - 34 + oy, tip[0], tip[1] + oy); g.stroke(); };
    g.lineCap = 'round'; curve(7, S.ink, 0); curve(5, '#101a22', 0); curve(1, S.face, -2); g.lineCap = 'butt';
    for(let i = 1; i < 6; i++){ const u = i / 6, x = (1 - u) ** 3 * (px + 3) + 3 * (1 - u) ** 2 * u * (px + 6) + 3 * (1 - u) * u * u * (tip[0] - 40) + u ** 3 * tip[0],
      y = (1 - u) ** 3 * (head + 2) + 3 * (1 - u) ** 2 * u * (head - 40) + 3 * (1 - u) * u * u * (tip[1] - 34) + u ** 3 * tip[1]; R(Math.round(x), Math.round(y), 1, 1, LC_TEAL_DIM); LC_EMIT.push([Math.round(x), Math.round(y), 0, 0, 'stud']); }
    R(tip[0] - 2, tip[1] - 1, 5, 3, S.face); R(tip[0] - 2, tip[1] - 1, 5, 1, S.lit); LC_EMIT.push([tip[0], tip[1] + 2, 1, A.y - tip[1] - 6, 'strand']); }
  // the far quay: its deck's edge over the dock, medallions along it; the pier a standing stone
  for(let x = LC_SLAB.x0 + 60; x < LC_SLAB.x1 - 40; x += 120) { R(x - 1, LC_SLAB.y + 4, 3, 3, '#060a0e'); LC_EMIT.push([x, LC_SLAB.y + 5, 0, 0, 'stud']); }
  lcPylon(g, LC_SLAB.x1 - 16, LC_DOCK.floor, LC_DOCK.floor - LC_SLAB.y - LC_SLAB.h, false);
  { const C = LC_CRAWL, mx = (C.x0 + C.x1) / 2;                                                       // the fallen piece: a
    lcMedallion(g, mx, C.top + 52, 8, 11); for(let i = 0; i < 4; i++) lcRune(g, C.x0 + 14 + i * 9 - (i > 1 ? -46 : 0), C.roof - 22, 20 + i); }   //  medallion on its face, runes low
  lcSlit(g, 2000, 4130, 60, 9); lcSlit(g, 2120, 4140, 50, 10);                                       // runes down the far quay's face (seen from the sump? no: in its body, behind)
  // the duct's mouths: pale rounded frames; her glyph beside the west one
  for(const x of [LC_DUCT.x0 - 3, LC_DUCT.x1]){ g.fillStyle = S.ink; g.beginPath(); g.roundRect(x - 1, LC_DUCT.roof - 4, 5, LC_DUCT.y - LC_DUCT.roof + 4, 2); g.fill();
    g.fillStyle = S.face; g.beginPath(); g.roundRect(x, LC_DUCT.roof - 3, 3, LC_DUCT.y - LC_DUCT.roof + 3, 1); g.fill(); R(x, LC_DUCT.roof - 3, 1, LC_DUCT.y - LC_DUCT.roof + 3, S.lit); }
  lcMedallion(g, LC_DUCT.x0 + 120, LC_DUCT.roof - 40, 10, 13);
  for(const x of [2240, 2400]){ R(x - 3, LC_DUCT.roof - 72, 7, 7, S.ink); g.fillStyle = '#0a2a2a'; g.beginPath(); g.arc(x + 0.5, LC_DUCT.roof - 68.5, 3, 0, 7); g.fill(); LC_EMIT.push([x, LC_DUCT.roof - 69, 0, 0, 'lens']); }   // round windows
  lcPylon(g, 2540, LC_QUAY.y, 24, false);                                                             // the edge's standing stone
  // the lock: a ring of the pale stone round its door, runes round it, standing stones either side, her glyph over it
  { const cx = LC_LOCK.x + 6, cy = LC_LOW.y - 30;
    for(const [w, c] of [[9, S.ink], [6, S.face]]){ g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, 38, Math.PI, 2 * Math.PI); g.stroke(); }
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 41, Math.PI * 1.04, Math.PI * 1.96); g.stroke();
    for(let i = 1; i < 12; i++){ const a = Math.PI * (1 + i / 12), x = Math.round(cx + Math.cos(a) * 38), y = Math.round(cy + Math.sin(a) * 38); R(x - 2, y - 3, 5, 7, '#060a0e'); lcRune(g, x - 1, y - 2, i); }
    lcPylon(g, cx - 50, LC_LOW.y, 46, false); lcPylon(g, cx + 44, LC_LOW.y, 46, false);
    lcMedallion(g, cx, cy - 56, 6, 8); }
}

// ── THE SHAFT: the great well of their city, seen far off (a picture of its own, moved slower than the world). Their
// city rising out of black water: flowing terraces, curved, in tiers; domes, each ringed with light; slender spires lit
// at their tips; arched bridges between; round windows; far up, the garden's light falling ──
const LC_SH = {w: 1360, h: 720, kx: 0.35, ky: 0.35, y0: 2880};
function lcPaintShaft(){
  const c = document.createElement('canvas'); c.width = LC_SH.w; c.height = LC_SH.h; const g = c.getContext('2d'), W = LC_SH.w, H = LC_SH.h;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#26403e'); sky.addColorStop(0.14, '#122226'); sky.addColorStop(0.5, '#070d12'); sky.addColorStop(1, '#010306'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const gx = 470, gy = 64, teal = a => `rgba(120,255,230,${a.toFixed(2)})`;
  const glow = (r, a) => { const q = g.createRadialGradient(gx, gy, 1, gx, gy, r); q.addColorStop(0, `rgba(255,250,224,${a})`); q.addColorStop(0.2, `rgba(220,240,200,${a * 0.5})`); q.addColorStop(0.55, `rgba(120,190,170,${a * 0.18})`); q.addColorStop(1, 'rgba(40,80,80,0)'); g.fillStyle = q; g.fillRect(gx - r, 0, r * 2, gy + r); };
  glow(280, 0.55);
  const col = (y, far, k) => { const lit = Math.max(0, 1 - y / (H * 0.85)), f = (0.3 + 0.7 * lit) * (far ? 0.5 : 1) * k, hz = far ? 0.5 : 0.15;
    return `rgb(${Math.round(40 * f + 10 * hz)},${Math.round(58 * f + 16 * hz)},${Math.round(70 * f + 20 * hz)})`; };
  const litOf = y => Math.max(0, 1 - y / (H * 0.85));
  // a tier: a terrace flowing along the shaft's wall, its lip a gentle wave of the pale stone, a facade under it with
  // round-topped windows, some lit; domes and spires rising off it here and there
  const tier = (y0, k, far) => {
    const amp = far ? 3 : 6, f = 0.004 + hash2(k, 3) * 0.004, ph = hash2(k, 4) * 6, lipY = x => y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph) * amp * 0.3;
    const fh = far ? 18 : 30, lit = litOf(y0);
    g.fillStyle = col(y0, far, 0.55); g.beginPath(); g.moveTo(0, lipY(0)); for(let x = 0; x <= W; x += 8) g.lineTo(x, lipY(x)); g.lineTo(W, lipY(W) + fh); for(let x = W; x >= 0; x -= 8) g.lineTo(x, lipY(x) + fh + 4 * Math.sin(x * 0.02 + k)); g.fill();
    const bay = far ? 22 : 34;
    for(let x = (k * 13) % bay; x < W; x += bay){ const yy = lipY(x) + 5, ww = bay * 0.42, hh = fh - 9, n = hash2(x, k);   // its windows
      g.fillStyle = col(y0, far, 0.15); g.beginPath(); g.moveTo(x, yy + hh); g.lineTo(x, yy + ww / 2); g.arc(x + ww / 2, yy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x + ww, yy + hh); g.fill();
      if(n < 0.16){ g.fillStyle = teal((0.18 + 0.4 * lit) * (far ? 0.6 : 1)); g.beginPath(); g.arc(x + ww / 2, yy + ww / 2 + 2, ww * 0.22, 0, 7); g.fill(); }
      else if(n < 0.24) for(let r = 0; r < 3; r++){ g.fillStyle = teal((0.16 + 0.3 * lit) * (far ? 0.6 : 1)); g.fillRect(Math.round(x + ww / 2), Math.round(yy + 6 + r * 5), 1, 3); } }
    g.strokeStyle = col(y0, far, 1.5); g.lineWidth = far ? 2 : 3; g.beginPath(); for(let x = 0; x <= W; x += 6) x ? g.lineTo(x, lipY(x)) : g.moveTo(x, lipY(x)); g.stroke();   // the lip
    g.strokeStyle = teal((0.08 + 0.3 * lit) * (far ? 0.5 : 1)); g.lineWidth = 1; g.beginPath(); for(let x = 0; x <= W; x += 6) x ? g.lineTo(x, lipY(x) + 2) : g.moveTo(x, lipY(x) + 2); g.stroke();   // its thread
    for(let i = 0; i < (far ? 3 : 2); i++){ const x = 60 + hash2(k, i + 10) * (W - 120), by = lipY(x), n = hash2(k, i + 20);   // a dome, or a spire
      if(n < 0.55){ const r = far ? 10 + n * 10 : 16 + n * 16;
        g.fillStyle = col(y0, far, 0.75); g.beginPath(); g.ellipse(x, by, r, r * 0.85, 0, Math.PI, 0); g.fill();
        g.strokeStyle = col(y0, far, 1.6); g.lineWidth = 1; g.beginPath(); g.ellipse(x, by, r, r * 0.85, 0, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
        for(const t of [0.35, 0.65]){ g.strokeStyle = teal((0.12 + 0.35 * lit) * (far ? 0.5 : 1)); g.beginPath(); g.ellipse(x, by - r * 0.85 * t, r * Math.sqrt(1 - t * t), 1.5, 0, 0, Math.PI); g.stroke(); }   // rings of light round it
        g.fillStyle = teal(0.3 + 0.5 * lit); g.fillRect(Math.round(x), Math.round(by - r * 0.85 - 3), 1, 3); }
      else { const h = far ? 30 + n * 30 : 50 + n * 60;
        g.fillStyle = col(y0, far, 0.8); g.beginPath(); g.moveTo(x - 4, by); g.quadraticCurveTo(x - 2, by - h * 0.6, x, by - h); g.quadraticCurveTo(x + 2, by - h * 0.6, x + 4, by); g.fill();
        g.fillStyle = teal(0.35 + 0.5 * lit); g.beginPath(); g.arc(x, by - h, 1.6, 0, 7); g.fill();
        const q = g.createRadialGradient(x, by - h, 0, x, by - h, 8); q.addColorStop(0, teal(0.2 * (0.4 + lit))); q.addColorStop(1, teal(0)); g.fillStyle = q; g.fillRect(x - 8, by - h - 8, 16, 16); } } };
  for(let k = 0; k < 14; k++) tier(50 + k * 48, k + 40, true);                                         // the far side of the shaft
  { const hz = g.createLinearGradient(0, 0, 0, H); hz.addColorStop(0, 'rgba(20,34,38,0.35)'); hz.addColorStop(1, 'rgba(2,5,8,0.5)'); g.fillStyle = hz; g.fillRect(0, 0, W, H); }
  glow(150, 0.35);
  for(let i = 0; i < 9; i++){ const x = gx - 70 + i * 18 + hash2(i, 9) * 10, w = 3 + hash2(i, 10) * 7, sh = g.createLinearGradient(0, gy, 0, gy + 420);   // its light falling
    sh.addColorStop(0, 'rgba(230,246,220,0.16)'); sh.addColorStop(1, 'rgba(210,240,220,0)'); g.fillStyle = sh; g.beginPath(); g.moveTo(x, gy); g.lineTo(x + w, gy); g.lineTo(x + w * 3 + (i - 4) * 22, gy + 420); g.lineTo(x + (i - 4) * 22, gy + 420); g.fill(); }
  for(let k = 0; k < 9; k++) tier(90 + k * 76, k, false);                                              // the near side
  for(let i = 0; i < 5; i++){ const y = 120 + i * 118 + hash2(i, 3) * 30, x0 = hash2(i, 4) * (W - 520), x1 = x0 + 300 + hash2(i, 5) * 200, f = litOf(y);   // arched bridges across
    g.strokeStyle = col(y, false, 1.2); g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y - 40, x1, y); g.stroke();
    g.strokeStyle = teal(0.1 + 0.3 * f); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y + 2); g.quadraticCurveTo((x0 + x1) / 2, y - 38, x1, y + 2); g.stroke();
    for(let u = 0.1; u < 0.95; u += 0.1){ const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * (x0 + x1) / 2 + u * u * x1, yy = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y - 40) + u * u * y; g.fillStyle = teal(0.3 + 0.4 * f); g.fillRect(Math.round(x), Math.round(yy) - 2, 1, 1); } }
  { const wy = 668; const d = g.createLinearGradient(0, wy - 60, 0, H); d.addColorStop(0, 'rgba(1,3,5,0)'); d.addColorStop(0.5, 'rgba(1,3,5,0.85)'); d.addColorStop(1, '#010305'); g.fillStyle = d; g.fillRect(0, wy - 60, W, H - wy + 60);   // the black water at its foot
    for(let i = 0; i < 140; i++){ const x = hash2(i, 31) * W, y = wy + hash2(i, 32) * (H - wy - 2); g.fillStyle = `rgba(80,190,175,${(0.05 + hash2(i, 34) * 0.12).toFixed(2)})`; g.fillRect(x, y, 2 + hash2(i, 33) * 10, 1); } }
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
  lcDrawLift(L);
  drawAlienDoor(LC_DOOR); drawAlienDoor(LC_LOCKDOOR);
  for(const b of LC_BLOCKS) drawMakersBlock(b, 0.55);
  lcDrawRing(L);
  lcDrawCrab(L.crab);
}
// their lift: the Coral's own (drawMakersLift, game/makers-art.js), mirrored to fit (the quay, its upper floor, is east
// of it). The charge and the light by height as the Coral's: lcLiftCharge as r2LiftCharge, lcLiftUp as r2LiftUp
function lcLiftCharge(L){ const Q = L.liftK; if(!Q) return 0; return Q.st === 'rising' || Q.st === 'sinking' ? 1 : Q.st === 'down' ? Math.min(1, Q.t / LC_LIFT.wait) : 0.5; }
const LC_LIFT_SHAFT = {img: null}, LC_LIFT_ROWS = makersLiftRows(LC_LIFT.y1, LC_LIFT.y0);
const lcLiftUp = (L, y) => { const c = lcLiftCharge(L);
  if(!L.liftK || L.liftK.st === 'down') return 0.12 + 0.75 * Math.max(0, Math.min(1, c * 1.25 - (LC_LIFT.y0 - y) / (LC_LIFT.y0 - LC_LIFT.y1)));
  return 0.12 + c * (0.35 + 0.5 * Math.max(0, 1 - Math.abs(y - LC.lift.y) / 30)); };
const lcLiftF = () => ({x: LC.lift.x, w: LC.lift.w, h: LC.lift.h, y: LC.lift.y, lo: LC_LIFT.y0, flip: true});
function lcDrawLift(L){ drawMakersLift(lcLiftF(), LC_LIFT.y1, LC_LIFT.y0, lcLiftCharge(L), y => lcLiftUp(L, y), LC_LIFT_SHAFT, LC_LIFT_ROWS); }
function lcLiftLit(L){ drawMakersLiftLit(lcLiftF(), LC_LIFT.y1, LC_LIFT.y0, lcLiftCharge(L), y => lcLiftUp(L, y), LC_LIFT_ROWS);
  const p = LC.lift, y = Math.round(p.y); ctx.fillStyle = `rgba(${WK_MK_HI.join(',')},0.55)`; ctx.fillRect(p.x, y, p.w, 1);   // (the edge light every floor here
  ctx.fillStyle = `rgba(${WK_TEAL_C.join(',')},0.3)`; ctx.fillRect(p.x, y + 1, p.w, 1); }                       //  has, so it reads as one in the dark)
function drawLCFront(L){
  drawAlienDoorReach(LC_DOOR); drawAlienDoorReach(LC_LOCKDOOR);
  const T = lcLossTentacle(L);
  if(T){ const j = T.tremble ? (((frame >> 1) & 1) ? 0.6 : -0.6) * T.tremble : 0; drawTentacle(T.x, T.y + j, 1, T.limp ? -8 : 4); }
}
// the ring: their ring on its strand of light from the bough's tip. Before she's lost the swing, it breathes the Wreck's white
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
  box(LC_GATE.x1, LC_PASS.roof, LC_HALL.x0, LC_PASS.floor + 2, 'rgb(30,36,50)');                             // the passage, the hall: their rooms darker than their stone
  box(LC_HALL.x0, LC_HALL.roof, LC_HALL.x1, LC_HALL.floor + 2, 'rgb(30,36,50)');
  box(LC_SLAB.x0, LC_SLAB.y + LC_SLAB.h, LC_DOCK.x1, LC_DOCK.floor + 2, 'rgba(18,24,34,0.6)');               // under the deck
  box(LC_DUCT.x0, LC_DUCT.roof, LC_DUCT.x1, LC_DUCT.y + 2, 'rgb(30,36,50)');                                // the duct
  box(LC_LOCK.x + 6, LC_LOCK.roof, LC_W, LC_LOW.y + 2, 'rgb(26,32,46)');                                    // the lock
  box(0, 4214, LC_W, LC_H, 'rgba(20,26,36,0.5)');                                                           // the depths below
  const spot = (x, y, r, c, a) => { const sx = (x - cx) / k, sy = (y - cy) / k; if(sx < -r || sx > 80 + r || sy < -r || sy > 50 + r) return;
    const q = g.createRadialGradient(sx, sy, 0, sx, sy, r); q.addColorStop(0, wkRGB(c, a)); q.addColorStop(0.55, wkRGB(c, a * 0.55)); q.addColorStop(1, wkRGB(c, 0)); g.fillStyle = q; g.fillRect(sx - r, sy - r, r * 2, r * 2); };
  for(const [x, y, w, h, kd] of LC_EMIT){ if(x < cx - 40 || x > cx + VW + 40 || y < cy - 40 || y > cy + VH + 40) continue;
    if(kd === 'bell') spot(x, y, 7, [170, 255, 236], 0.55);
    else if(kd === 'glyph') spot(x, y + 3, 4, [150, 255, 230], 0.35);
    else if(kd === 'lens') spot(x, y, 3, [150, 255, 230], 0.4);
    else if(kd === 'rune' && x < L.wake) spot(x + 1, y + 2, 2.2, [150, 255, 230], 0.3); }
  if(L.crab) spot(L.crab.x, LC_HALL.floor - 4, 4, [150, 255, 230], 0.5);
  for(const b of LC_BLOCKS) if(!b.sink) spot(b.x + 10, b.y + 10, 7, [150, 220, 210], 0.7);                 // the blocks: their inlay's light (they're the puzzle: seen)
  if(L.liftK){ const c = lcLiftCharge(L); spot(LC.lift.x + LC.lift.w / 2, LC.lift.y + 4, 12 + 6 * c, [150, 255, 230], 0.45 + 0.35 * c); }   // (asleep, still seen: it's the way on)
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
    else if(kind === 'stud'){ const a = (woke ? 0.45 : 0.15) + 0.2 * makersPulse(x, woke ? 1 : 0); ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x, y, 1, 1); if(woke) visGlow(x, y, 4, 0.12, JELLY_COL[1]); }
    else if(kind === 'lens'){ const a = 0.3 + 0.25 * Math.sin(frame * 0.04 + x); ctx.fillStyle = WK_TEAL(a + (woke ? 0.3 : 0)); ctx.fillRect(x - 1, y, 2, 1); visGlow(x, y, 6, 0.15 + (woke ? 0.1 : 0), JELLY_COL[1]); }
    else if(kind === 'band'){ const a = (woke ? 0.55 : 0.2) + 0.25 * Math.sin(frame * 0.04 - y * 0.25); ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x, y, w, 1); }
    else if(kind === 'bell'){ const a = 0.6 + 0.25 * Math.sin(frame * 0.04 + x); ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x - 1, y - 1, 2, 2); visGlow(x, y, 9, 0.22, JELLY_COL[1]); }
    else if(kind === 'vring'){ const a = makersPulse(x, woke ? 1 : 0) * 0.5; ctx.fillStyle = WK_TEAL(a); for(let i = 0; i < h; i += 2){ const bow = Math.round(Math.sin(i / h * Math.PI) * 1.5); ctx.fillRect(x + bow, y + i, 1, 1); } if(woke && a > 0.3) visGlow(x, y + h / 2, 8, 0.12, JELLY_COL[1]); }   // (dotted, bowed: a ring seen edge on, not a bar)
    else if(kind === 'strand'){ for(let i = 0; i < h; i++){ const a = 0.25 + 0.3 * Math.max(0, Math.sin(i * 0.4 - frame * 0.15)); ctx.fillStyle = WK_TEAL(L.cp < LC_CP_DOCK ? a : a * 0.4); ctx.fillRect(x + Math.round(Math.sin(i * 0.2 + frame * 0.03) * 0.6), y + i, 1, 1); } }
    else if(kind === 'dead'){ ctx.fillStyle = WK_TEAL(0.06 + 0.04 * Math.sin(frame * 0.02 + y)); ctx.fillRect(x - 1, y, 3, 2); } }
  // the ring's glint: hers to take, till she can't
  if(L.cp < LC_CP_DOCK && !L.loss){ const A = LC_RING, near = Math.abs(P.x + 5 - A.x) < 120 && Math.abs(P.y - A.y) < 120, tw = (frame >> 3) & 1;
    if(near){ ctx.fillStyle = '#ffffff'; ctx.fillRect(A.x - 1 - tw, A.y - 4, 1, 1); ctx.fillRect(A.x + 2 + tw, A.y - 4, 1, 1); ctx.fillRect(A.x + 3, A.y + 1, 1, 1); visGlow(A.x, A.y, 7, 0.22 + 0.1 * tw, '#ffffff'); }
    else { const a = 0.35 + 0.25 * Math.sin(frame * 0.05 + A.x * 0.1); ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; ctx.fillRect(A.x, A.y - 4, 1, 1); visGlow(A.x, A.y, 5, a * 0.25, '#ffffff'); } }
  // the crab's lamp; drips; her motes and her bloom, small and cool
  lcLiftLit(L);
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
