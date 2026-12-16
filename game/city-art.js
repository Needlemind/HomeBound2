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

const LC_TY = 3640;                                                // the painted band's top (chapter 1's, up to the climb's high ledge)
const LC_FADE = 80;                                                // masses running on above it fade out over this
const LC_EMIT = [];                                                // what glows: [x, y, w, h, kind]
const LC_ART = {front: null, back: null, rim: null, rimSoft: null, shaft: null, tall: null};
const LC_HER_R = [30, 26, 22, 17, 12, 0];                          // her light, a step smaller with each loss (DESIGN.md)
const LC_STONE = [[6, 9, 13], [11, 17, 23], [17, 26, 33], [24, 36, 46], [32, 48, 60], [44, 64, 78]];   // her doors' dark stone, deep to lit
const LC_WALK = {quay: 1, floor: 1, deck: 1, shelf: 1, step: 1};
const LC_PAINTS = {gate: 1, wall: 1, floor: 1, well: 1, quay: 1, deck: 1, pier: 1, shelf: 1, step: 1, fallen: 1, girder: 1};
const LC_TEAL_DIM = '#17413c';                                     // their light, asleep, as cut into the stone
const LC_DISC = {x: 3100, y: 3970};                                  // the lock's carved disc of rune rings

// ── light, smooth (the owner's: things in the game's pixels, light and air at the screen's own resolution) ──
// lcBloom: a soft round glow, a cached gradient drawn smoothed and added (no rings, no steps)
const LC_BLOOMS = {};
function lcBloomImg(c){ const key = c.join(','); if(LC_BLOOMS[key]) return LC_BLOOMS[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for(const [t, a] of [[0, 1], [0.15, 0.72], [0.35, 0.36], [0.6, 0.12], [0.8, 0.035], [1, 0]]) q.addColorStop(t, `rgba(${key},${a})`);
  g.fillStyle = q; g.fillRect(0, 0, 64, 64); return LC_BLOOMS[key] = cv; }
function lcBloom(x, y, r, a, c){ if(a <= 0.005) return; const sm = ctx.imageSmoothingEnabled, op = ctx.globalCompositeOperation, ga = ctx.globalAlpha;
  ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a);
  ctx.drawImage(lcBloomImg(c), x - r, y - r, r * 2, r * 2);
  ctx.imageSmoothingEnabled = sm; ctx.globalCompositeOperation = op; ctx.globalAlpha = ga; }
const lcRGB = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).slice(0, 3).map(Number);
const lcGlowV = (x, y, r, a, c) => lcBloom(x, y, r * 1.25, a * 0.8, lcRGB(c || '#ffc060'));        // (visGlow's call, smooth)
// AIR: the city's mist, in drifting banks between the far tiers and the near (soft, smoothed, at the screen's resolution)
const LC_MIST = (() => { const W = 640, H = 160, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for(let i = 0; i < 70; i++){ const x = rnd() * W, y = H * (0.3 + rnd() * 0.45), rx = 30 + rnd() * 70, ry = 8 + rnd() * 18;
    for(const dx of [-W, 0, W]){ const q = g.createRadialGradient(x + dx, y, 0, x + dx, y, rx); q.addColorStop(0, `rgba(120,150,165,${(0.05 + rnd() * 0.05).toFixed(3)})`); q.addColorStop(1, 'rgba(120,150,165,0)');
      g.save(); g.translate(x + dx, y); g.scale(1, ry / rx); g.translate(-(x + dx), -y); g.fillStyle = q; g.fillRect(x + dx - rx, y - rx, rx * 2, rx * 2); g.restore(); } }
  return cv; })();
function lcDrawMist(cx, cy, k, a, dy, drift){                                                       // one bank: its parallax k, its height
  const W = LC_MIST.width, x = -(((cx * k + frame * drift) % W) + W) % W, y = dy - (cy - LC_SH.y0) * k * 0.25;
  if(y > VH + 40 || y < -200) return;
  const sm = ctx.imageSmoothingEnabled, ga = ctx.globalAlpha, op = ctx.globalCompositeOperation; ctx.imageSmoothingEnabled = true; ctx.globalAlpha = a; ctx.globalCompositeOperation = 'screen';
  for(let ox = x; ox < VW; ox += W) ctx.drawImage(LC_MIST, ox, y);
  ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = ga; ctx.globalCompositeOperation = op; }
// the garden's light falling down the shaft: long soft rays, breathing, seen where the shaft is open
function lcDrawRays(cx, cy, top = -30){
  const gx = 470 - cx * LC_SH.kx;                               // (the garden's place in the shaft picture, on screen)
  if(gx < -240 || gx > VW + 240) return;                        // (off screen: never drawn; their huge fills cost ~12ms in the void)
  const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  for(let i = 0; i < 5; i++){ const sp = -0.55 + i * 0.27 + 0.03 * Math.sin(frame * 0.004 + i), a = 0.045 + 0.025 * Math.sin(frame * 0.011 + i * 1.7);
    const x0 = gx + i * 6 - 12, len = 320, x1 = x0 + Math.sin(sp) * len, y1 = top + Math.cos(sp) * len, w = 10 + i * 3;
    const q = ctx.createLinearGradient(x0, top, x1, y1); q.addColorStop(0, `rgba(255,236,190,${(a * 1.4).toFixed(3)})`); q.addColorStop(0.6, `rgba(200,230,220,${(a * 0.5).toFixed(3)})`); q.addColorStop(1, 'rgba(160,210,210,0)');
    ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x0 - 2, top); ctx.lineTo(x0 + 2, top); ctx.lineTo(x1 + w, y1); ctx.lineTo(x1 - w, y1); ctx.closePath(); ctx.fill(); }
  ctx.globalCompositeOperation = op; }
// dust in the air: fine motes at the screen's resolution, drifting, catching the light near her and near their lights
const LC_DUST = Array.from({length: 48}, (_, i) => ({x: hash2(i, 1) * 360, y: hash2(i, 2) * 240, z: 0.6 + hash2(i, 3) * 0.8, ph: hash2(i, 4) * 6.3}));
function lcDrawDust(L, cx, cy){
  const H = lcHer(), hx = P.x + 5 - cx, hy = P.y + 9 - cy, op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  for(const d of LC_DUST){ const x = ((d.x - cx * d.z * 0.6 + Math.sin(frame * 0.007 + d.ph) * 8 + frame * 0.03 * d.z) % 360 + 360) % 360 - 20,
      y = ((d.y - cy * d.z * 0.6 - frame * 0.02 * d.z) % 240 + 240) % 240 - 20;
    const near = Math.max(0, 1 - Math.hypot(x - hx, y - hy) / (H.r * 0.9 + 20)), a = (0.08 + 0.5 * near) * (0.6 + 0.4 * Math.sin(frame * 0.05 + d.ph * 3));
    if(a < 0.03) continue; const sz = 0.33 * d.z + 0.2; ctx.fillStyle = `rgba(190,230,225,${a.toFixed(3)})`; ctx.fillRect(x, y, sz, sz); }
  ctx.globalCompositeOperation = op; }
// the frame's grade: a soft vignette, the corners sinking into the dark
const LC_VIGN = (() => { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 200; const g = cv.getContext('2d'), q = g.createRadialGradient(160, 96, 60, 160, 100, 205);
  q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(0.65, 'rgba(0,2,6,0.18)'); q.addColorStop(1, 'rgba(0,2,6,0.55)'); g.fillStyle = q; g.fillRect(0, 0, 320, 200); return cv; })();
// the lock's disc, awake: its three rings glowing, a light running round each (the middle one against the others), its
// runes lit in a wave round it, her glyph at its heart, a soft halo. Wakes as her light nears it; fully, the block seated
const lcDiscA = L => Math.max(0.12, Math.min(1, (L.wake - (LC_DISC.x - 140)) / 120) * 0.6, lcGlowK(L));
function lcDrawDisc(L){
  const {x: cx, y: cy} = LC_DISC; if(Math.abs(cx - camX - VW / 2) > VW || Math.abs(cy - camY - VH / 2) > VH) return;
  const a = lcDiscA(L), op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  lcBloom(cx, cy, 44, 0.22 * a, [74, 224, 196]);
  [[25.5, 0.021], [17.5, -0.034], [9.5, 0.05]].forEach(([r, sp], j) => {
    ctx.lineWidth = 0.7; ctx.strokeStyle = `rgba(60,210,180,${(0.16 + 0.3 * a + 0.08 * Math.sin(frame * 0.04 + j)).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    const th = frame * sp + j * 2.1;                                                                   // its running light: a comet, fading behind
    for(let i = 0; i < 10; i++){ ctx.strokeStyle = `rgba(150,255,232,${(a * 0.75 * (1 - i / 10)).toFixed(3)})`; ctx.lineWidth = 1.1 - i * 0.06;
      ctx.beginPath(); ctx.arc(cx, cy, r, th - Math.sign(sp) * i * 0.06, th - Math.sign(sp) * (i + 1) * 0.06, sp < 0); ctx.stroke(); }
    lcBloom(cx + Math.cos(th) * r, cy + Math.sin(th) * r, 5, 0.5 * a, [150, 255, 230]); });
  ctx.globalCompositeOperation = op;
  for(let i = 0; i < 12; i++){ const ang = i / 12 * Math.PI * 2, x = Math.round(cx + Math.cos(ang) * 21) - 1, y = Math.round(cy + Math.sin(ang) * 21) - 2;
    const w = 0.5 + 0.5 * Math.sin(frame * 0.05 - i * 0.52), al = a * (0.35 + 0.65 * w);             // a wave round it
    ctx.fillStyle = `rgba(200,255,244,${al.toFixed(3)})`; for(const [dx, dy] of WK_RUNES[i % WK_RUNES.length]) ctx.fillRect(x + dx, y + dy, 1, 1);
    lcBloom(x + 1, y + 2, 4, 0.35 * al, [120, 255, 230]); }
  drawMakersGlyph(cx, cy - 2, 0.35 + 0.6 * a); lcBloom(cx, cy, 7, 0.4 * a, [200, 255, 244]);
}

function lcNoise(x, y, s){ const gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(gx, gy), b = hash2(gx + 1, gy), c = hash2(gx, gy + 1), d = hash2(gx + 1, gy + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function lcStone(v){ v = Math.max(0, Math.min(LC_STONE.length - 1.001, v)); const i = Math.floor(v), f = v - i, a = LC_STONE[i], b = LC_STONE[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }

// ── the terrain ──
// Baked in strips (LC_STRIP wide, with LC_MARGIN either side so edges, rounded corners and the rim's halo meet), each
// cut into tiles as it's done: no canvas the level's whole width is ever made (on a phone, four of those were most of
// what a page may have). The solid mask is the whole level's (small: a byte a pixel), so every edge is found as before;
// the level's own ends aren't edges (no margin past them); the painters paint the whole level each strip, clipped (what they add to LC_EMIT is kept from the first strip only).
// Tiles with nothing in them are left null (the inner void is mostly air)
const LC_STRIP = 2048, LC_MARGIN = 64;
const LC_BAKE = {x0: 0, x1: Infinity};                              // the strip being baked: a painter's own pixel loops may skip what's off it
const lcBakeFrom = (x0, step) => x0 + step * Math.max(0, Math.floor((LC_BAKE.x0 - x0) / step) - 1);   // (on its own grid, a step early)
function lcTerrain(){
  LC_EMIT.length = 0;
  const H = LC_H - LC_TY, m = lcMask(), n = Math.ceil(LC_W / LC_TILE), A = {back: [], front: [], rim: [], rimSoft: []};
  let emitN = -1;
  for(let sx = 0; sx < LC_W; sx += LC_STRIP){
    const ox = Math.max(0, sx - LC_MARGIN), W = Math.min(LC_W, sx + LC_STRIP + LC_MARGIN) - ox, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const back = mk(), front = mk(); LC_BAKE.x0 = ox; LC_BAKE.x1 = ox + W;
    { const g = back.getContext('2d'); g.translate(-ox, -LC_TY); lcPaintBack(g); lsPaintBack(g); lwPaintBack(g); ltPaintBack(g); }
    lcPaintMass(front, m, ox);
    { const g = front.getContext('2d'); g.translate(-ox, -LC_TY); lcPaintEdges(g, m); lcPaintThings(g); lsPaintThings(g); lwPaintThings(g); ltPaintThings(g); }
    if(emitN < 0) emitN = LC_EMIT.length; else LC_EMIT.length = emitN;
    { const g = back.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(2,5,10,0.35)'; g.fillRect(0, 0, W, H); }   // the backs of rooms: further, darker
    const rim = wkRimMask(front, 0.8, 0.3); rim.getContext('2d').clearRect(0, 0, W, LC_FADE + 6);   // (no edge where the masses fade out at the top)
    { const rg = rim.getContext('2d'), im = rg.getImageData(0, 0, W, H), d = im.data, f = front.getContext('2d').getImageData(0, 0, W, H).data;   // under a roof: not the Wreck's
      for(let i = 0; i < W * H; i++){ const p = i * 4; if(!d[p + 3] || d[p] !== WK_BLACK[0] || d[p + 1] !== WK_BLACK[1] || d[p + 2] !== WK_BLACK[2]) continue;   // black, which hid it,
        const open = i + W >= W * H || f[p + W * 4 + 3] <= 220;                                        // but their light along its edge
        if(open){ d[p] = WK_TEAL_C[0]; d[p + 1] = WK_TEAL_C[1]; d[p + 2] = WK_TEAL_C[2]; d[p + 3] = 150; } else d[p + 3] = 0; }
      rg.putImageData(im, 0, 0); }
    let soft; { const h = mk(), g = h.getContext('2d'); g.filter = 'blur(2.5px)'; g.drawImage(rim, 0, 0);   // its halo: the
      g.filter = 'none'; soft = h; }                                                                     //  edges' light, spilling
    for(let x = sx; x < Math.min(LC_W, sx + LC_STRIP); x += LC_TILE){ const i = x / LC_TILE, tw = Math.min(LC_TILE, LC_W - x), solid = lcMaskAny(m, x - 8, x + tw + 8);
      for(const [k, cv] of [['back', back], ['front', front], ['rim', rim], ['rimSoft', soft]])
        A[k][i] = (solid || (k === 'back' && lcAny(cv, x - ox, tw))) ? lcCut(cv, x - ox, tw) : null; }
    for(const c of [back, front, rim, soft]) c.width = c.height = 0;                               // (let them go now, not at the next collection)
  }
  LC_BAKE.x0 = 0; LC_BAKE.x1 = Infinity;
  for(const k in A){ LC_ART[k] = {w: LC_W, h: H, tiles: A[k]}; A[k].length = n; }
  LC_ART.shaft = lcPaintShaft(); lvBake(); ltBake();
  return LC_ART.front;
}
// the band's pictures cut into tiles, fresh canvases (none read back): drawn a view's width at a time, one picture the
// level's whole size (and read back while it was painted) costs about 10ms a frame; tiles, about 1
const LC_TILE = 512;
function lcCut(cv, x, w){ const c = document.createElement('canvas'); c.width = w; c.height = cv.height; c.getContext('2d').drawImage(cv, -x, 0); return c; }
function lcMaskAny(m, x0, x1){ const W = LC_W, H = LC_H - LC_TY; x0 = Math.max(0, x0); x1 = Math.min(W, x1);
  for(let y = 0; y < H; y++){ const r = y * W; for(let x = x0; x < x1; x++) if(m[r + x]) return true; } return false; }
function lcAny(cv, x, w){ const d = cv.getContext('2d').getImageData(x, 0, w, cv.height).data; for(let i = 3; i < d.length; i += 4) if(d[i]) return true; return false; }
function lcBlit(T, sx, sy, sw, sh, dx, dy){
  for(let i = Math.max(0, Math.floor(sx / LC_TILE)); i < T.tiles.length && i * LC_TILE < sx + sw; i++){ const t = T.tiles[i]; if(!t) continue; const x0 = i * LC_TILE, a = Math.max(sx, x0), b = Math.min(sx + sw, x0 + t.width);
    if(b > a) ctx.drawImage(t, a - x0, sy, b - a, sh, dx + a - sx, dy, b - a, sh); } }

// what's solid, as a picture: the level's shapes, those running on above the band carried up to its top, every corner
// that stands free rounded (a walked edge a little; a roof's underside more; a building's top most)
function lcMask(){
  const W = LC_W, H = LC_H - LC_TY, m = new Uint8Array(W * H), S = LC.solids.filter(c => LC_PAINTS[c.mat]);
  const y0Of = c => c.y === 3880 && c.x < 700 ? LC_TY : c.y;                     // (the great masses run on up: the gate, the passage's and the hall's roofs)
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
function lcPaintMass(cv, m, ox){                                                                    // (ox: the strip's left, in the world)
  const MW = LC_W, W = cv.width, H = LC_H - LC_TY, g = cv.getContext('2d'), img = g.createImageData(W, H), d = img.data, depth = new Int16Array(W * H), hang = new Int16Array(W * H);
  for(let x = 0; x < W; x++){ const wx = x + ox; let run = -1; for(let y = 0; y < H; y++){ const i = y * W + x; if(!m[y * MW + wx]){ run = -1; continue; } if(run < 0) run = y === 0 ? -400 : y; depth[i] = Math.min(400, y - run); }
    let h = 400; for(let y = H - 1; y >= 0; y--){ const i = y * W + x; if(!m[y * MW + wx]){ h = -1; continue; } h = h < 0 ? 0 : Math.min(400, h + 1); hang[i] = h; } }
  for(let y = 0; y < H; y++){ const row = y * MW + ox; for(let lx = 0; lx < W; lx++){ if(!m[row + lx]) continue; const i = y * W + lx;
    const x = lx + ox, dp = depth[i], hg = hang[i], wy = y + LC_TY;
    let v = 1.35 + 2.6 * Math.exp(-dp / 9) + 0.8 * (lcNoise(x, wy, 46) - 0.5) + 0.3 * (lcNoise(x + 7, wy, 11) - 0.5) - (hg < 6 ? (6 - hg) * 0.2 : 0);
    let [r, gg, b] = lcStone(v);
    if(dp < 400 && hash2(x >> 1, 71) < 0.05 && dp < 6 + hash2(x >> 1, 72) * 40){ const k = 0.35 * (1 - dp / 46); r += (34 - r) * k; gg += (50 - gg) * k; b += (38 - b) * k; }   // stained from the lip
    if(hash2(x, wy) < 0.012){ r *= 0.7; gg *= 0.7; b *= 0.7; }                                     // pitted
    const p = i * 4; d[p] = r; d[p + 1] = gg; d[p + 2] = b; d[p + 3] = y < LC_FADE ? Math.round(255 * y / LC_FADE) : 255; } }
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
// a medallion: a carved roundel of the pale stone set into the wall, her glyph in its dark heart (the owner's,
// 2026-12-16: the old one, a flat oval and a speck, "too low quality"). Pixel by pixel: a shadow where it's sunk into
// the wall; its band of stone lit from the upper left, shaded to the lower right, notched all round like their
// rings; a bevel down into the recess, darkest at its rim; her glyph lit in it, live ('medal': a bell over strands,
// as large as the recess allows, breathing, a glow round it)
function lcMedallion(g, cx, cy, rx, ry){
  const S = MAKERS_PALE, band = Math.max(2, Math.round(Math.min(rx, ry) * 0.28)), x0 = Math.floor(cx - rx - 2), x1 = Math.ceil(cx + rx + 2), y0 = Math.floor(cy - ry - 2), y1 = Math.ceil(cy + ry + 3);
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, u) => a.map((v, i) => Math.round(v + (b[i] - v) * u));
  const LIT = hex(S.lit), FACE = hex(S.face), SHADE = hex(S.shade), INK = hex(S.ink), CHIP = hex(S.chip);
  for(let y = y0; y <= y1; y++) for(let x = x0; x <= x1; x++){
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, d = Math.hypot(u, v), du = (x + 0.5 - cx) / (rx - band), dv = (y + 0.5 - cy) / (ry - band), di = Math.hypot(du, dv);
    let c = null;
    if(d > 1 && d < 1 + 2.2 / Math.min(rx, ry) && v > -0.2) c = 'rgba(2,6,8,0.55)';                         // sunk into the wall: its shadow, below and right
    else if(d <= 1 && d > 1 - 1 / Math.min(rx, ry)) c = INK;                                                    // its edge
    else if(d <= 1 && di > 1){ const lit = (-u - v) / Math.max(0.3, d) * 0.5 + 0.5, a = Math.atan2(v, u);       // the band: lit upper left
      let col = lit > 0.72 ? mix(FACE, LIT, (lit - 0.72) / 0.28) : lit > 0.35 ? FACE : mix(SHADE, FACE, lit / 0.35);
      if(Math.abs(((a / (Math.PI / 6)) % 1 + 1) % 1 - 0.5) < 0.07 * (8 / Math.max(rx, ry) + 0.6)) col = CHIP;   // notched, all round
      if(hash2(x * 7, y * 13) > 0.93) col = mix(col, SHADE, 0.5);                                             // worn
      c = col; }
    else if(di <= 1 && di > 1 - 1.2 / Math.min(rx - band, ry - band)) c = (u + v < 0) ? INK : mix(SHADE, INK, 0.4);   // the bevel into the recess (in shadow up top)
    else if(di <= 1){ const k = Math.min(1, di); c = mix([10, 28, 30], [4, 10, 14], k); }                     // the recess: deep, a little teal at its heart
    if(c){ g.fillStyle = typeof c === 'string' ? c : `rgb(${c[0]},${c[1]},${c[2]})`; g.fillRect(x, y, 1, 1); } }
  LC_EMIT.push([Math.round(cx), Math.round(cy), Math.round(rx - band), Math.round(ry - band), 'medal']);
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
    for(let x = lcBakeFrom(x0, 3); x < Math.min(x1, LC_BAKE.x1); x += 3) for(let y = y0; y < y1; y += 3){ const n = lcNoise(x, y, 30); if(n > 0.62){ g.fillStyle = `rgba(30,46,56,${((n - 0.62) * 0.6).toFixed(2)})`; g.fillRect(x, y, 3, 3); } } };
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
  room(LC_LOCK.x + 6, LC_LOCK.roof, LW_X0, LC_LOW.y);
  { const cx = LC_DISC.x, cy = LC_DISC.y; for(const [r, c] of [[26, '#1a2a32'], [25, '#060a0e'], [18, '#14222a'], [17, '#060a0e'], [10, '#1a2a32'], [9, '#060a0e']]){ g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); }
    for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; lcRune(g, Math.round(cx + Math.cos(a) * 21) - 1, Math.round(cy + Math.sin(a) * 21) - 2, i); }
    }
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
  lcPylon(g, 2560, LC_TERR.y, 24, false);                                                             // the edge's standing stone, on the terrace
  { const S = MAKERS_PALE; R(LC_SLOT.x0 - 2, LC_QUAY.y, 2, 3, S.lit); R(LC_SLOT.x0 - 2, LC_QUAY.y + 3, 2, LC_SLOT.y - LC_QUAY.y - 3, S.shade);   // the slot: cut
    R(LC_SLOT.x0, LC_SLOT.y + 1, LC_SLOT.x1 - LC_SLOT.x0, 1, LC_TEAL_DIM); lcMedallion(g, LC_TERR.x0 + 30, LC_TERR.y + 34, 7, 10);  //  clean, a dead line in its floor;
    for(let i = 0; i < 5; i++) lcRune(g, LC_TERR.x0 + 50 + i * 10, LC_TERR.y + 30, 30 + i); }                                      //  their mark over it on the terrace's face
  // the lock: a ring of the pale stone round its door, runes round it, standing stones either side, her glyph over it
  { const cx = LC_LOCK.x + 6, cy = LC_LOW.y - 30;
    for(const [w, c] of [[9, S.ink], [6, S.face]]){ g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(cx, cy, 38, Math.PI, 2 * Math.PI); g.stroke(); }
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 41, Math.PI * 1.04, Math.PI * 1.96); g.stroke();
    for(let i = 1; i < 12; i++){ const a = Math.PI * (1 + i / 12), x = Math.round(cx + Math.cos(a) * 38), y = Math.round(cy + Math.sin(a) * 38); R(x - 2, y - 3, 5, 7, '#060a0e'); lcRune(g, x - 1, y - 2, i); }
    lcPylon(g, cx - 50, LC_LOW.y, 46, false); lcPylon(g, cx + 44, LC_LOW.y, 46, false);
    lcMedallion(g, cx, cy - 56, 6, 8); }
  // the climb: the second tier's face, a medallion and runes; the third's standing stones; the arch over the high ledge
  // (two standing stones and its lintel, her glyph on it); the glide's standing stone at the ledge's end; the bell on its
  // chain; the sump's column capped; their stair into the water, runes down its side
  lcMedallion(g, (LC_T2.x0 + LC_T2.x1) / 2 + 40, LC_T2.y + 16, 6, 8);
  for(let i = 0; i < 6; i++) lcRune(g, LC_T2.x0 + 120 + i * 10, LC_T2.y + 14, 40 + i);
  for(const x of [LC_T3.x0 + 40, LC_T3.x1 - 30]) lcPylon(g, x, LC_T3.y, 22, false);
  lcPylon(g, LC_ARCH.x0, LC_HIGH.y, LC_HIGH.y - LC_ARCH.y - LC_ARCH.h, false); lcPylon(g, LC_ARCH.x1 - 6, LC_HIGH.y, LC_HIGH.y - LC_ARCH.y - LC_ARCH.h, false);
  lcMedallion(g, (LC_ARCH.x0 + LC_ARCH.x1) / 2, LC_ARCH.y + 14, 5, 7);
  lcPylon(g, LC_HIGH.x1 - 12, LC_HIGH.y, 30, false);
  for(const B of LC_BELLS()){ const mx = B.x + B.w / 2;                                                            // the bell: a chain of their
    for(let y = B.y0; y < B.top; y += 4){ R(mx - 1, y, 3, 3, S.ink); R(mx, y + 1, 1, 1, S.face); }      //  rings down to it, its dome of
    g.fillStyle = S.ink; g.beginPath(); g.moveTo(B.x - 1, B.y1); g.quadraticCurveTo(B.x + 2, B.top - 2, mx, B.top - 2); g.quadraticCurveTo(B.x + B.w - 2, B.top - 2, B.x + B.w + 1, B.y1); g.fill();   //  the pale stone,
    g.fillStyle = S.face; g.beginPath(); g.moveTo(B.x, B.y1 - 1); g.quadraticCurveTo(B.x + 3, B.top - 1, mx, B.top - 1); g.quadraticCurveTo(B.x + B.w - 3, B.top - 1, B.x + B.w, B.y1 - 1); g.fill();   //  a band of light
    R(B.x - 1, B.y1 - 3, B.w + 2, 3, S.shade); R(B.x - 1, B.y1 - 3, B.w + 2, 1, S.lit);                                                                    //  round it, her
    R(B.x + 4, B.y1 - 12, B.w - 8, 1, LC_TEAL_DIM); LC_EMIT.push([B.x + 4, B.y1 - 12, B.w - 8, 1, 'band']); LC_EMIT.push([mx, B.top + 12, 0, 0, 'bell']); }   //  glyph's bell lit
  for(let i = 0; i < 5; i++) lcRune(g, 3046, LC_LOW.y - 50 + i * 12, 50 + i);
}

// a tier: a terrace flowing along the shaft's wall, its lip a gentle wave of the pale stone, a facade under it with
// round-topped windows, some lit; domes and spires rising off it here and there. s: its size (1 near; smaller, further
// up and away: the view's tall picture); o: its colours ({col(y, far, k), lit(y), teal(a)})
function lcShaftTier(g, W, y0, k, far, o, s = 1){
  const {col, teal} = o, litOf = o.lit;
  const amp = (far ? 3 : 6) * s, f = 0.004 + hash2(k, 3) * 0.004, ph = hash2(k, 4) * 6, lipY = x => y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph) * amp * 0.3;
  const fh = (far ? 18 : 30) * s, lit = litOf(y0);
  g.fillStyle = col(y0, far, 0.55); g.beginPath(); g.moveTo(0, lipY(0)); for(let x = 0; x <= W; x += 8) g.lineTo(x, lipY(x)); g.lineTo(W, lipY(W) + fh); for(let x = W; x >= 0; x -= 8) g.lineTo(x, lipY(x) + fh + 4 * Math.sin(x * 0.02 + k)); g.fill();
  const bay = (far ? 22 : 34) * s;
  for(let x = (k * 13) % bay; x < W; x += bay){ const yy = lipY(x) + 5, ww = bay * 0.42, hh = fh - 9 * s, n = hash2(x, k);   // its windows
    g.fillStyle = col(y0, far, 0.15); g.beginPath(); g.moveTo(x, yy + hh); g.lineTo(x, yy + ww / 2); g.arc(x + ww / 2, yy + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x + ww, yy + hh); g.fill();
    if(n < 0.16){ g.fillStyle = teal((0.18 + 0.4 * lit) * (far ? 0.6 : 1)); g.beginPath(); g.arc(x + ww / 2, yy + ww / 2 + 2, ww * 0.22, 0, 7); g.fill(); }
    else if(n < 0.24) for(let r = 0; r < 3; r++){ g.fillStyle = teal((0.16 + 0.3 * lit) * (far ? 0.6 : 1)); g.fillRect(Math.round(x + ww / 2), Math.round(yy + (6 + r * 5) * s), 1, Math.max(1, Math.round(3 * s))); } }
  g.strokeStyle = col(y0, far, 1.5); g.lineWidth = Math.max(1, (far ? 2 : 3) * s); g.beginPath(); for(let x = 0; x <= W; x += 6) x ? g.lineTo(x, lipY(x)) : g.moveTo(x, lipY(x)); g.stroke();   // the lip
  g.strokeStyle = teal((0.08 + 0.3 * lit) * (far ? 0.5 : 1)); g.lineWidth = 1; g.beginPath(); for(let x = 0; x <= W; x += 6) x ? g.lineTo(x, lipY(x) + 2) : g.moveTo(x, lipY(x) + 2); g.stroke();   // its thread
  for(let i = 0; i < (far ? 3 : 2); i++){ const x = 60 + hash2(k, i + 10) * (W - 120), by = lipY(x), n = hash2(k, i + 20);   // a dome, or a spire
    if(n < 0.55){ const r = (far ? 10 + n * 10 : 16 + n * 16) * s;
      g.fillStyle = col(y0, far, 0.75); g.beginPath(); g.ellipse(x, by, r, r * 0.85, 0, Math.PI, 0); g.fill();
      g.strokeStyle = col(y0, far, 1.6); g.lineWidth = 1; g.beginPath(); g.ellipse(x, by, r, r * 0.85, 0, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
      for(const t of [0.35, 0.65]){ g.strokeStyle = teal((0.12 + 0.35 * lit) * (far ? 0.5 : 1)); g.beginPath(); g.ellipse(x, by - r * 0.85 * t, r * Math.sqrt(1 - t * t), 1.5, 0, 0, Math.PI); g.stroke(); }   // rings of light round it
      g.fillStyle = teal(0.3 + 0.5 * lit); g.fillRect(Math.round(x), Math.round(by - r * 0.85 - 3), 1, 3); }
    else { const h = (far ? 30 + n * 30 : 50 + n * 60) * s, sw = 4 * s;
      g.fillStyle = col(y0, far, 0.8); g.beginPath(); g.moveTo(x - sw, by); g.quadraticCurveTo(x - sw / 2, by - h * 0.6, x, by - h); g.quadraticCurveTo(x + sw / 2, by - h * 0.6, x + sw, by); g.fill();
      g.fillStyle = teal(0.35 + 0.5 * lit); g.beginPath(); g.arc(x, by - h, Math.max(0.8, 1.6 * s), 0, 7); g.fill();
      const q = g.createRadialGradient(x, by - h, 0, x, by - h, 8); q.addColorStop(0, teal(0.2 * (0.4 + lit))); q.addColorStop(1, teal(0)); g.fillStyle = q; g.fillRect(x - 8, by - h - 8, 16, 16); } }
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
  const tier = (y0, k, far) => lcShaftTier(g, W, y0, k, far, {col, lit: litOf, teal});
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

// ── THE VIEW'S TALL PICTURE (the owner's: "it must be MASSIVE"): the shaft five times as high as the everyday picture
// shows, the city going on up and away above it, tier on tier, smaller and hazier the higher they are, countless
// lights, the garden's opening at the very top. Built only for the view (painted a little each frame as he comes
// along the quay, so nothing stalls), dropped once it's over: never seen again, never kept ──
const LC_TALL = {E: 1500, W: 520, H: 2120, pad: 100};              // E: rows above the everyday picture's top; W: a window of it round the view
let lcTallJob = null;
const lcTallOx = () => Math.floor(Math.max(0, Math.min(WW - VW, LC_VISTA.x - VW / 2)) * LC_SH.kx) - LC_TALL.pad;
function* lcTallSteps(){
  const {E, W, H} = LC_TALL, ox = lcTallOx(), J = E + 330;                                          // J: where it gives way to the everyday picture
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const d = document.createElement('canvas'); d.width = W; d.height = J; const q = d.getContext('2d'), fl = () => (q.getImageData(0, 0, 1, 1), g.getImageData(0, 0, 1, 1));   // (fl: makes each step's painting happen now, not all at the end)
  const gx = 470 - ox, gy = 70, teal = a => `rgba(120,255,230,${Math.max(0, a).toFixed(3)})`;
  const u = y => Math.max(0, Math.min(1, 1 - y / (J - 10)));                                        // 0 at the join, 1 at the top: how far up and away
  const sky = q.createLinearGradient(0, 0, 0, J); sky.addColorStop(0, '#2a4442'); sky.addColorStop(0.06, '#18292c'); sky.addColorStop(0.35, '#0c181b'); sky.addColorStop(0.8, '#14272a'); sky.addColorStop(1, '#26403e');
  q.fillStyle = sky; q.fillRect(0, 0, W, J);
  yield fl();
  const glow = (r, a) => { const G = q.createRadialGradient(gx, gy, 1, gx, gy, r); G.addColorStop(0, `rgba(255,250,224,${a})`); G.addColorStop(0.2, `rgba(220,240,200,${a * 0.5})`); G.addColorStop(0.55, `rgba(120,190,170,${a * 0.18})`); G.addColorStop(1, 'rgba(40,80,80,0)'); q.fillStyle = G; q.fillRect(gx - r, Math.max(0, gy - r), r * 2, r * 2); };
  glow(600, 0.3); yield fl();
  const litOf = y => 0.12 + 0.88 * Math.pow(u(y), 2);
  const col = (y, far, k) => { const f = (0.4 + 0.4 * (1 - u(y))) * (far ? 0.5 : 1) * k, hz = far ? 0.5 : 0.15, m = 0.22 * Math.pow(u(y), 0.8);   // (dark against the light above: backlit)
    const rgb = [40 * f + 10 * hz, 58 * f + 16 * hz, 70 * f + 20 * hz], H2 = [56, 82, 82];               // (the air between: further, paler, toward the haze)
    return `rgb(${rgb.map((v, i) => Math.round(v + (H2[i] - v) * m)).join(',')})`; };
  const o = {col, lit: litOf, teal}, sc = y => 0.18 + 0.82 * Math.pow(1 - u(y), 1.4);               // a tier's size: smaller the higher (further) it is
  let n = 0;
  for(let y = J - 20; y > gy + 30; y -= 48 * sc(y)){ lcShaftTier(q, W, y, 200 + n, true, o, sc(y)); if(++n % 4 === 0) yield fl(); }   // the far side, on up
  { const hz = q.createLinearGradient(0, 0, 0, J); hz.addColorStop(0, 'rgba(40,62,62,0.08)'); hz.addColorStop(0.5, 'rgba(20,34,38,0.25)'); hz.addColorStop(1, 'rgba(8,14,18,0.3)'); q.fillStyle = hz; q.fillRect(0, 0, W, J); }
  glow(300, 0.25); yield fl();
  for(let i = 0; i < 7; i++){ const x = gx - 60 + i * 18 + hash2(i, 19) * 8, w = 4 + hash2(i, 20) * 8, L = J, S = q.createLinearGradient(0, gy, 0, gy + L);   // its light falling, all the way down
    S.addColorStop(0, 'rgba(240,250,226,0.1)'); S.addColorStop(0.35, 'rgba(220,244,226,0.025)'); S.addColorStop(1, 'rgba(210,240,220,0)'); q.fillStyle = S;
    q.beginPath(); q.moveTo(x, gy); q.lineTo(x + w, gy); q.lineTo(x + w * 5 + (i - 3) * 60, gy + L); q.lineTo(x + (i - 3) * 60, gy + L); q.fill(); }
  yield fl();
  // their great towers, each standing through many tiers: a tapering body, rows of lit windows, a dome ringed with
  // light, a spire; smaller and paler the higher they stand
  for(let i = 0; i < 9; i++){ const by = J - 60 - i * (J - 240) / 8.5 - hash2(i, 71) * 60, s = sc(by) * (0.9 + hash2(i, 72) * 0.5), x = 30 + hash2(i, 73) * (W - 60);
    const h = 380 * s, w = 34 * s, dr = 30 * s, f = litOf(by);
    q.fillStyle = col(by, false, 0.7); q.beginPath(); q.moveTo(x - w, by); q.quadraticCurveTo(x - w * 0.55, by - h * 0.5, x - w * 0.6, by - h); q.lineTo(x + w * 0.6, by - h); q.quadraticCurveTo(x + w * 0.55, by - h * 0.5, x + w, by); q.fill();
    q.strokeStyle = col(by, false, 1.4); q.lineWidth = Math.max(1, s); q.beginPath(); q.moveTo(x - w, by); q.quadraticCurveTo(x - w * 0.55, by - h * 0.5, x - w * 0.6, by - h); q.stroke();
    for(let r = 1; r < 9; r++){ const yy = by - h * r / 9, ww = w * (1 - 0.4 * r / 9);              // its windows, in rows
      for(let c = -2; c <= 2; c++) if(hash2(i * 9 + r, c + 80) < 0.45){ q.fillStyle = teal((0.25 + 0.5 * f) * (0.5 + 0.5 * hash2(r, c + i))); q.fillRect(Math.round(x + c * ww * 0.32), Math.round(yy), 1, Math.max(1, Math.round(3 * s))); } }
    q.fillStyle = col(by, false, 0.85); q.beginPath(); q.ellipse(x, by - h, dr, dr * 0.9, 0, Math.PI, 0); q.fill();
    for(const t of [0.25, 0.55, 0.8]){ q.strokeStyle = teal(0.2 + 0.5 * f); q.lineWidth = 1; q.beginPath(); q.ellipse(x, by - h - dr * 0.9 * t, dr * Math.sqrt(1 - t * t) + 2 * s, Math.max(1, 2.5 * s), 0, 0, Math.PI); q.stroke(); }
    const sh = 90 * s; q.fillStyle = col(by, false, 0.9); q.beginPath(); q.moveTo(x - 3 * s, by - h - dr * 0.85); q.quadraticCurveTo(x, by - h - dr - sh * 0.6, x, by - h - dr - sh); q.quadraticCurveTo(x, by - h - dr - sh * 0.6, x + 3 * s, by - h - dr * 0.85); q.fill();
    const G = q.createRadialGradient(x, by - h - dr - sh, 0, x, by - h - dr - sh, 14 * s + 4); G.addColorStop(0, teal(0.7)); G.addColorStop(0.3, teal(0.2)); G.addColorStop(1, teal(0)); q.fillStyle = G; q.fillRect(x - 20, by - h - dr - sh - 20, 40, 40);
    if(i % 2) yield fl(); }
  n = 0;
  for(let y = J - 10; y > gy + 60; y -= 76 * sc(y)){                                                // the near side, on up: in runs, with gaps to see on through
    q.save(); q.beginPath(); let x = -hash2(n, 91) * 200;
    while(x < W){ const len = 160 + hash2(n, x | 0) * 260; q.rect(x, y - 200 * sc(y), len, 260 * sc(y)); x += len + 40 + hash2(x | 0, n) * 140; }
    q.clip(); lcShaftTier(q, W, y, 300 + n, false, o, sc(y)); q.restore(); if(++n % 3 === 0) yield fl(); }
  for(let i = 0; i < 16; i++){ const y = 140 + (i + hash2(i, 41)) * (J - 260) / 16, s = sc(y), x0 = hash2(i, 42) * W * 0.6 - 40, x1 = x0 + (200 + hash2(i, 43) * 220) * s + 60, f = litOf(y), rise = 40 * s;   // their bridges, high across
    q.strokeStyle = col(y, false, 1.2); q.lineWidth = Math.max(1, 3 * s); q.beginPath(); q.moveTo(x0, y); q.quadraticCurveTo((x0 + x1) / 2, y - rise, x1, y); q.stroke();
    for(let v = 0.08; v < 0.95; v += 0.07){ const x = (1 - v) * (1 - v) * x0 + 2 * (1 - v) * v * (x0 + x1) / 2 + v * v * x1, yy = (1 - v) * (1 - v) * y + 2 * (1 - v) * v * (y - rise) + v * v * y;
      q.fillStyle = teal(0.25 + 0.45 * f); q.fillRect(Math.round(x), Math.round(yy) - 2, 1, 1); } }
  yield fl();
  for(let i = 0; i < 2600; i++){ const v = Math.pow(hash2(i, 51), 0.6), y = (1 - v) * (J - 30) + 10, x = hash2(i, 52) * W, a = 0.18 + 0.5 * hash2(i, 53);   // countless lights, thicker further off
    q.fillStyle = hash2(i, 54) < 0.82 ? teal(a * (0.5 + 0.5 * litOf(y))) : `rgba(255,226,170,${(a * 0.7).toFixed(3)})`; q.fillRect(Math.round(x), Math.round(y), 1, 1);
    if(i % 800 === 799) yield fl(); }
  // the garden's opening at the very top: only its light, too far to see more
  yield fl();
  glow(90, 0.5);
  yield fl();
  const bd = document.createElement('canvas'); bd.width = W; bd.height = 110; const bq = bd.getContext('2d');           // its foot fading into the everyday picture
  bq.drawImage(d, 0, J - 110, W, 110, 0, 0, W, 110); bq.globalCompositeOperation = 'destination-in';
  { const F = bq.createLinearGradient(0, 0, 0, 110); F.addColorStop(0, 'rgba(0,0,0,1)'); F.addColorStop(1, 'rgba(0,0,0,0)'); bq.fillStyle = F; bq.fillRect(0, 0, W, 110); }
  yield fl();
  g.fillStyle = '#010306'; g.fillRect(0, 0, W, H);
  g.drawImage(LC_ART.shaft, ox, 0, W, H - E, 0, E, W, H - E);                                            // the everyday picture, as it is, at the foot
  yield fl();
  g.drawImage(d, 0, 0, W, J - 110, 0, 0, W, J - 110); yield fl();
  g.drawImage(bd, 0, J - 110);
  LC_ART.tall = {c, ox};
}
function lcTallWork(ms){                                                                            // paint some more of it (true: it's ready)
  if(LC_ART.tall) return true; if(!LC_ART.shaft) return false;
  if(!lcTallJob) lcTallJob = lcTallSteps();
  const t0 = performance.now();
  do { if(lcTallJob.next().done){ lcTallJob = null; return true; } } while(performance.now() - t0 < ms);
  return false;
}
function lcTallFree(){ LC_ART.tall = null; lcTallJob = null; }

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
  if(lvShows(cx) && !L.view){ drawLVBack(L, cx, cy); return; }                                     // chapter 3: the inner void (game/city-void.js)
  if(ltShows(cx) && !L.view){ drawLTBack(L, cx, cy); return; }                                     // chapter 4: the city beyond (game/city-terraces-art.js)
  ctx.fillStyle = '#020407'; ctx.fillRect(0, 0, VW, VH);
  const S = LC_ART.shaft; if(!S) return;
  const V = L.view, T = V && LC_ART.tall;
  if(T){                                                                                            // the view: its tall picture, the camera far above the world
    const vy = V.vy, fx = Math.max(0, Math.min(LC_TALL.W - VW - 1, cx * LC_SH.kx - T.ox)), fy = Math.max(0, Math.min(LC_TALL.H - VH - 1, LC_TALL.E + (vy - LC_SH.y0) * LC_SH.ky));
    const sx = Math.floor(fx), sy = Math.floor(fy);
    ctx.drawImage(T.c, sx, sy, VW + 1, VH + 1, sx - fx, sy - fy, VW + 1, VH + 1);
    const thin = 1 - 0.55 * Math.min(1, (V.y0 - vy) / LC_VW.rise);                            // (thinner, higher up)
    for(let j = 0; j < 4; j++) lcDrawMist(cx, vy, 0.45, (0.55 - j * 0.06) * thin, 70 - j * 210, 0.05);    // banks of mist, passing as he looks on up
    lcDrawRays(cx, vy, Math.max(-30, 70 - fy));
    for(let j = 0; j < 4; j++) lcDrawMist(cx, vy, 0.7, (0.45 - j * 0.05) * thin, 120 - j * 300, 0.11);
    return;
  }
  const fx = Math.max(0, Math.min(LC_SH.w - VW - 1, cx * LC_SH.kx)), fy = Math.max(0, Math.min(LC_SH.h - VH - 1, (cy - LC_SH.y0) * LC_SH.ky));
  const sx = Math.floor(fx), sy = Math.floor(fy);                                                   // (scrolled by the screen's pixel, not the game's: smooth)
  ctx.drawImage(S, sx, sy, VW + 1, VH + 1, sx - fx, sy - fy, VW + 1, VH + 1);
  lcDrawMist(cx, cy, 0.45, 0.55, 70 - (fy - sy), 0.05);                                             // a far bank of mist between the tiers
  lcDrawRays(cx, cy);
  lcDrawMist(cx, cy, 0.7, 0.45, 120, 0.11);                                                         // a nearer one
  drawLSFar(cx, cy);                                                                                // (chapter 2: the drowned city further off)
}
function drawLCTerrain(L, cx, cy, vh){
  const y = cy - LC_TY, sy = Math.max(0, y), dy = sy - y, h = Math.min(vh - dy, LC_H - LC_TY - sy); if(h <= 0) return;
  lcBlit(LC_ART.back, cx, sy, VW, h, 0, dy); lcBlit(LC_ART.front, cx, sy, VW, h, 0, dy);
}
function drawLCWorld(L){
  drawSeam([[LC_SOCK.x + 8, LC_SOCK.y + 3], [LC_VENT.x + LC_VENT.w / 2, LC_SOCK.y + 3]], socketOn(LC_CARRY, LC_SOCK));   // the seam of light, socket to vent
  drawSpout(LC_VENT_S);
  drawSeam([[LC_SOCK2.x - 8, LC_SOCK2.y + 3], [LC_V2.x + LC_V2.w / 2, LC_SOCK2.y + 3]], socketOn(LC_CARRY, LC_SOCK2));   // the climb's: socket to vent
  drawSpout(LC_V2_S); drawSpout(LC_JET_S);
  drawCarry(LC_CARRY);
  for(const G of L.gloams || []) lcDrawGloam(G, false);
  drawAlienDoor(LC_DOOR); drawAlienDoor(LC_LOCKDOOR);
  lcDrawSlot(L);
  for(const b of LC_BLOCKS) drawMakersBlock(b, b === LC_B3 && L.glow ? 0.55 + 0.45 * lcGlowK(L) : 0.55);
  lcDrawRing(L);
  lcDrawCrab(L.crab);
  drawLSDome(L); drawLSWorld(L); drawLVAir(L); drawLWWorld(L); drawLTWorld(L);
}
// the slot: empty, the block's outline hangs over it in her light, motes rising (as a socket waits for its stone);
// filled, a seam of her light runs from it along the terrace's foot and on to their lock (LC_SEAM), the way she'd go
const LC_SEAM = [[LC_SLOT.x1 + 1, LC_SLOT.y - 2], [LC_SLOT.x1 + 1, LC_TERR.y + 5], [LC_EDGE - 6, LC_TERR.y + 5],   // (up the terrace's face, along its
  [LC_LOW.x0 + 6, LC_LOW.y + 5], [LC_LOCK.x - 4, LC_LOW.y + 5]];                                                    //  lip; a leap; along the pier's)
const lcSegN = (a, b) => a[0] !== b[0] && a[1] !== b[1] ? 30 : Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);   // (a diagonal: a leap, no dots)
const lcSeamLen = (() => { let n = 0; for(let i = 1; i < LC_SEAM.length; i++) n += lcSegN(LC_SEAM[i - 1], LC_SEAM[i]); return n; })();
function lcSeamPts(u){ const out = []; let left = u * lcSeamLen;                                   // the seam's dots, lit as far as u (0-1)
  for(let i = 1; i < LC_SEAM.length && left > 0; i++){ const [ax, ay] = LC_SEAM[i - 1], [bx, by] = LC_SEAM[i], n = lcSegN(LC_SEAM[i - 1], LC_SEAM[i]);
    if(ax !== bx && ay !== by){ left -= n; continue; }
    for(let j = 0; j <= Math.min(n, left); j += 2) out.push([Math.round(ax + (bx - ax) * j / n), Math.round(ay + (by - ay) * j / n)]); left -= n; }
  return out; }
function lcDrawSlot(L){
  if(!L.glow && !lcB3Seated()){ const br = 0.5 + 0.5 * Math.sin(frame * 0.06), x0 = LC_SLOT.x0 + 1, y0 = LC_SLOT.y - 20;
    ctx.fillStyle = MAKERS_TEAL(0.18 + 0.2 * br); ctx.fillRect(x0, y0, 20, 1); ctx.fillRect(x0, y0, 1, 20); ctx.fillRect(x0 + 19, y0, 1, 20);
    for(let i = 0; i < 3; i++){ const u = (frame * 0.008 + i / 3) % 1; ctx.fillStyle = MAKERS_TEAL((1 - u) * 0.5); ctx.fillRect(Math.round(x0 + 5 + i * 5 + Math.sin(u * 6 + i) * 1.5), Math.round(LC_SLOT.y - 2 - u * 26), 1, 1); } }
  ctx.fillStyle = '#123a36'; for(const [x, y] of lcSeamPts(1)) ctx.fillRect(x, y, 1, 1);
}
function drawLCFront(L){
  drawAlienDoorReach(LC_DOOR); drawAlienDoorReach(LC_LOCKDOOR);
  const T = lcLossTentacle(L);
  if(T){ const j = T.tremble ? (((frame >> 1) & 1) ? 0.6 : -0.6) * T.tremble : 0; drawTentacle(T.x, T.y + j, 1, T.limp ? -8 : 4); }
  if(P.carry && !P.carry.her) drawCarryStone(P.carry, LC_CARRY);                                  // (chapter 4's end: her, in his arms, is the Terraces' to draw)
  drawLSFront(L); drawLSNear(L); drawLWFront(L); drawLVNear(L); drawLTFront(L);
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
  box(LC_LOCK.x + 6, LC_LOCK.roof, LW_X0, LC_WATER.y, 'rgb(26,32,46)');                                       // the lock
  box(0, 4214, LW_X0, LC_H, 'rgba(20,26,36,0.5)');                                                           // the depths below
  const spot = (x, y, r, c, a) => { const sx = (x - cx) / k, sy = (y - cy) / k; if(sx < -r || sx > 80 + r || sy < -r || sy > 50 + r) return;
    const q = g.createRadialGradient(sx, sy, 0, sx, sy, r); q.addColorStop(0, wkRGB(c, a)); q.addColorStop(0.55, wkRGB(c, a * 0.55)); q.addColorStop(1, wkRGB(c, 0)); g.fillStyle = q; g.fillRect(sx - r, sy - r, r * 2, r * 2); };
  for(const [x, y, w, h, kd] of LC_EMIT){ if(x < cx - 40 || x > cx + VW + 40 || y < cy - 40 || y > cy + VH + 40) continue;
    if(kd === 'bell') spot(x, y, 7, [170, 255, 236], 0.55);
    else if(kd === 'glyph') spot(x, y + 3, 4, [150, 255, 230], 0.35);
    else if(kd === 'medal') spot(x, y, Math.max(5, w + 2), [150, 255, 230], 0.4);
    else if(kd === 'lens') spot(x, y, 3, [150, 255, 230], 0.4);
    else if(kd === 'rune' && x < L.wake) spot(x + 1, y + 2, 2.2, [150, 255, 230], 0.3); }
  if(L.crab) spot(L.crab.x, LC_HALL.floor - 4, 4, [150, 255, 230], 0.5);
  for(const b of LC_BLOCKS) if(!b.sink) spot(b.x + 10, b.y + 10, 7, [150, 220, 210], 0.7);                 // the blocks: their inlay's light (they're the puzzle: seen)
  { const V = LC_VENT_S, k = V.k; spot(V.x + V.w / 2, V.base - 3, 8 + 8 * k, [150, 255, 230], 0.4 + 0.3 * k);   // the vent: its mouth; blowing, its column
    if(k > 0.1) for(let y = V.base - 16; y > V.top; y -= 18) spot(V.x + V.w / 2, y, 10, [150, 255, 230], 0.35 * k);
    for(const st of LC_CARRY.stones) if(!st.held) spot(st.x + 4, st.y + 4, 6, [150, 255, 230], 0.45); spot(LC_SOCK.x, LC_SOCK.y - 3, 6, [150, 255, 230], 0.35); spot(LC_SOCK2.x, LC_SOCK2.y - 3, 6, [150, 255, 230], 0.35); }
  for(const V of [LC_V2_S, LC_JET_S]){ const k = V.k; spot(V.x + V.w / 2, V.base - 3, 6 + 6 * k, [150, 255, 230], 0.35 + 0.3 * k);   // the climb's vent and jet
    if(k > 0.1) for(let y = V.base - 16; y > V.top; y -= 18) spot(V.x + V.w / 2, y, V.stonesOnly ? 6 : 10, [150, 255, 230], 0.3 * k); }
  for(const W of L.flock || []) spot(W.x, W.y + 2, 6, [120, 255, 225], 0.5);                              // the watchers: their own light
  for(const G of L.gloams || []) if(G.mode !== 'gone') spot(G.x, lcGloamShape(G).top + 5, 3 + 4 * G.k, [230, 210, 120], (0.2 + 0.4 * G.k) * G.a);
  { const u = lcGlowK(L); if(u > 0){ const x0 = (LC_DUCT.x1 - cx) / k, q = g.createLinearGradient(x0, 0, x0 + 30, 0);     // the back of the city, woken: teal
      q.addColorStop(0, 'rgba(70,200,180,0)'); q.addColorStop(1, `rgba(70,200,180,${(0.85 * u).toFixed(2)})`);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x0, 0, 80 - x0 + 200, 50); g.restore();
      for(const [x, y] of lcSeamPts(u).filter((_, i) => i % 8 === 0)) spot(x, y, 5, [150, 255, 230], 0.5); } }
  spot(LC_DISC.x, LC_DISC.y, 16, [150, 255, 230], lcDiscA(L) * 0.6);                                       // the lock's carved disc, when awake
  lsLight(L, box, spot); lwLight(L, box, spot); ltLight(L, box, spot);                               // chapter 2's, 3's, 4's
  const H = lcHer(), hid = 0; if(H.r > 0) spot(P.x + 5, P.y + 9, H.r / k, H.c, 1 - 0.5 * hid);
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(LC_LM, 0, 0, VW, VH); ctx.restore();
}
function drawLCGlow(L, cx, cy){
  if(LC_ART.rim){ const y = cy - LC_TY, sy = Math.max(0, y), dy = sy - y, h = Math.min(VH - dy, LC_H - LC_TY - sy);
    if(h > 0 && LC_ART.rimSoft){ const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
      lcBlit(LC_ART.rimSoft, cx, sy, VW, h, 0, dy); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = sm; }
    if(h > 0) lcBlit(LC_ART.rim, cx, sy, VW, h, 0, dy);
    ctx.save(); ctx.translate(-cx, -cy); if(!PLAY_LC.hidePlayer()){ abilities('drawBack'); drawPlayer(); abilities('drawFront'); } drawLCFront(L); ctx.restore(); }   // (him over it)
  drawCarryLit(LC_CARRY, cx, cy);
  for(const V of [LC_VENT_S, LC_V2_S, LC_JET_S]) if(V.k > 0 && Math.abs(V.x - cx - VW / 2) < VW){ ctx.save(); ctx.translate(-cx, -cy); ctx.globalAlpha = 0.75; drawSpout(V); ctx.globalAlpha = 1; ctx.restore(); }   // (the vents: their own light)
  ctx.save(); ctx.translate(-cx, -cy);
  for(const [x, y, w, h, kind] of LC_EMIT){ if(x + w < cx - 4 || x > cx + VW + 4 || y + h < cy - 8 || y > cy + VH + 8) continue;
    const woke = x < L.wake;
    if(kind === 'thread'){ for(let i = 0; i < w; i += 2){ const a = makersPulse(x + i, woke ? 1 : 0) * 0.8; ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x + i, y, 2, 1); } }
    else if(kind === 'vthread'){ for(let i = 0; i < h; i += 2){ const a = makersPulse(x * 0.3 + i, woke ? 1 : 0) * 0.7; ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x, y + i, 1, 2); } }
    else if(kind === 'dot'){ ctx.fillStyle = WK_TEAL((woke ? 0.35 : 0.12) + 0.2 * Math.sin(frame * 0.04 + x)); ctx.fillRect(x, y, 1, 1); }
    else if(kind === 'glyph') drawMakersGlyph(x, y, (woke ? 0.45 : 0.15) + 0.15 * Math.sin(frame * 0.05));
    else if(kind === 'medal'){ const a = (woke || lsOn(L) ? 0.6 : 0.3) + 0.18 * Math.sin(frame * 0.04 + x * 0.1), bw = Math.max(1, Math.round(w * 0.62)), bh = Math.max(2, Math.round(h * 0.42)), top = y - Math.round(h * 0.55);
      for(let dx = -bw; dx <= bw; dx++){ const q = dx / (bw + 0.5), hh = Math.max(1, Math.round(bh * Math.sqrt(Math.max(0, 1 - q * q))));   // her bell: a dome, lit at its crown
        for(let j = 0; j < hh; j++){ const yy = top + bh - hh + j, crown = j === 0 && Math.abs(q) < 0.6; ctx.fillStyle = crown ? `rgba(232,255,250,${(a * 0.9).toFixed(2)})` : WK_TEAL(a * (j === hh - 1 ? 0.55 : 0.85 - 0.25 * Math.abs(q))); ctx.fillRect(x + dx, yy, 1, 1); } }
      const sl = Math.max(3, Math.round(h * 0.85)), xs = bw > 2 ? [-Math.round(bw * 0.55), 0, Math.round(bw * 0.55)] : [-1, 1];
      for(const dx of xs) for(let j = 0; j < sl; j++){ const u = j / sl; ctx.fillStyle = WK_TEAL(a * 0.8 * (1 - u * 0.75)); ctx.fillRect(x + dx + Math.round(Math.sin(j * 0.55 + frame * 0.05 + dx) * (0.3 + u)), top + bh + j, 1, 1); }   // its strands, trailing
      lcGlowV(x, y, Math.max(6, w * 1.6), 0.22 * a, JELLY_COL[1]); }
    else if(kind === 'rune'){ if(!woke) continue; const u = Math.min(1, (L.wake - x) / 60), a = (0.3 + 0.25 * Math.sin(frame * 0.03 + x * 0.7 + y * 0.3)) * u; ctx.fillStyle = WK_TEAL(a); for(const [dx, dy] of WK_RUNES[w]) ctx.fillRect(x + dx, y + dy, 1, 1); }
    else if(kind === 'stud'){ const a = (woke ? 0.45 : 0.15) + 0.2 * makersPulse(x, woke ? 1 : 0); ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x, y, 1, 1); if(woke) lcGlowV(x, y, 4, 0.12, JELLY_COL[1]); }
    else if(kind === 'lens'){ const a = 0.3 + 0.25 * Math.sin(frame * 0.04 + x); ctx.fillStyle = WK_TEAL(a + (woke ? 0.3 : 0)); ctx.fillRect(x - 1, y, 2, 1); lcGlowV(x, y, 6, 0.15 + (woke ? 0.1 : 0), JELLY_COL[1]); }
    else if(kind === 'band'){ const a = (woke ? 0.55 : 0.2) + 0.25 * Math.sin(frame * 0.04 - y * 0.25); ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x, y, w, 1); }
    else if(kind === 'bell'){ const a = 0.6 + 0.25 * Math.sin(frame * 0.04 + x); ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x - 1, y - 1, 2, 2); lcGlowV(x, y, 9, 0.22, JELLY_COL[1]); }
    else if(kind === 'vring'){ const a = makersPulse(x, woke ? 1 : 0) * 0.5; ctx.fillStyle = WK_TEAL(a); for(let i = 0; i < h; i += 2){ const bow = Math.round(Math.sin(i / h * Math.PI) * 1.5); ctx.fillRect(x + bow, y + i, 1, 1); } if(woke && a > 0.3) lcGlowV(x, y + h / 2, 8, 0.12, JELLY_COL[1]); }   // (dotted, bowed: a ring seen edge on, not a bar)
    else if(kind === 'strand'){ for(let i = 0; i < h; i++){ const a = 0.25 + 0.3 * Math.max(0, Math.sin(i * 0.4 - frame * 0.15)); ctx.fillStyle = WK_TEAL(L.cp < LC_CP_DOCK ? a : a * 0.4); ctx.fillRect(x + Math.round(Math.sin(i * 0.2 + frame * 0.03) * 0.6), y + i, 1, 1); } }
    else if(kind === 'dead'){ ctx.fillStyle = WK_TEAL(0.06 + 0.04 * Math.sin(frame * 0.02 + y)); ctx.fillRect(x - 1, y, 3, 2); } }
  { const u = lcGlowK(L); if(u > 0 && cx + VW > LC_DUCT.x1){ const x0 = LC_DUCT.x1, q = ctx.createLinearGradient(x0, 0, x0 + 160, 0);   // the back of
      q.addColorStop(0, 'rgba(40,170,150,0)'); q.addColorStop(1, `rgba(40,170,150,${(0.13 * u).toFixed(3)})`);                       //  the city: a teal
      const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = q; ctx.fillRect(x0, cy, LW_X0 - x0, VH);
      const f = ctx.createLinearGradient(LW_X0, 0, LW_X0 + 320, 0); f.addColorStop(0, `rgba(40,170,150,${(0.13 * u).toFixed(3)})`); f.addColorStop(1, 'rgba(40,170,150,0)');
      ctx.fillStyle = f; ctx.fillRect(LW_X0, cy, 320, VH);                                                 //  (fading into the warren: no seam)   //  air over it
      ctx.globalCompositeOperation = op;
      for(const [x, y, w, h, kd] of LC_EMIT) if(x > x0 && x > cx - 10 && x < cx + VW + 10 && y > cy - 10 && y < cy + VH + 10 && (kd === 'bell' || kd === 'stud' || kd === 'lens'))
        lcBloom(x, y, kd === 'bell' ? 16 : 9, (kd === 'bell' ? 0.45 : 0.3) * u * (0.8 + 0.2 * Math.sin(frame * 0.05 + x)), [74, 224, 196]); } }
  { const u = lcGlowK(L); if(u > 0){ const pts = lcSeamPts(u), n = pts.length;                    // the seam, her light running along it
      pts.forEach(([x, y], i) => { ctx.fillStyle = i > n - 6 ? '#e8fffa' : MAKERS_TEAL(0.55 + 0.3 * Math.sin(i * 0.3 - frame * 0.12)); ctx.fillRect(x, y, 1, 1); });
      if(n && u < 1) lcBloom(pts[n - 1][0], pts[n - 1][1], 10, 0.7, [150, 255, 230]);
      lcBloom(LC_B3.x + 10, LC_B3.y + 10, 22, 0.35 * u, [74, 224, 196]); } }                          // (the block, seated: lit through)
  lcDrawDisc(L);
  // the ring's glint: hers to take, till she can't
  if(L.cp < LC_CP_DOCK && !L.loss){ const A = LC_RING, near = Math.abs(P.x + 5 - A.x) < 120 && Math.abs(P.y - A.y) < 120, tw = (frame >> 3) & 1;
    if(near){ ctx.fillStyle = '#ffffff'; ctx.fillRect(A.x - 1 - tw, A.y - 4, 1, 1); ctx.fillRect(A.x + 2 + tw, A.y - 4, 1, 1); ctx.fillRect(A.x + 3, A.y + 1, 1, 1); lcGlowV(A.x, A.y, 7, 0.22 + 0.1 * tw, '#ffffff'); }
    else { const a = 0.35 + 0.25 * Math.sin(frame * 0.05 + A.x * 0.1); ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; ctx.fillRect(A.x, A.y - 4, 1, 1); lcGlowV(A.x, A.y, 5, a * 0.25, '#ffffff'); } }
  // the crab's lamp; drips; her motes and her bloom, small and cool
  if(L.crab){ const C = L.crab; lcGlowV(C.x, LC_HALL.floor - 3, 6, 0.25 + 0.08 * Math.sin(frame * 0.05), JELLY_COL[1]); }
  for(const d of L.art.drips){ ctx.fillStyle = 'rgba(170,200,210,0.6)'; ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 2); }
  { const H = lcHer(), c = H.c.join(','); for(const m of L.art.motes){ ctx.fillStyle = `rgba(${c},${(m.life / 50 * 0.5).toFixed(2)})`; ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1); }
    if(!P.chute && H.r > 0) lcGlowV(P.x + 3 + (P.dir > 0 ? 0 : 4), P.y + 10, 6, 0.12, `rgb(${c})`); else if(P.chute) lcGlowV(P.x + 5, P.y - 18, 12, 0.14, `rgb(${c})`); }
  for(const G of L.gloams || []) lcDrawGloam(G, true);                                        // the gloams' sick light; the watchers, bright
  for(const W of L.flock || []) if(W.x > cx - 30 && W.x < cx + VW + 30 && W.y > cy - 40 && W.y < cy + VH + 40){ lcDrawWatcher(W, true); lcDrawWatcher(W, false); }
  for(const Ls of STING.lashes) if(Ls.t < STING_LASH * 0.6) lcBloom(Ls.x, Ls.y, 14, 0.5 * (1 - Ls.t / STING_LASH), [230, 255, 250]);   // her sting's flash
  lsGlow(L); lwGlow(L); ltGlow(L);
  ctx.restore();
  lcDrawDust(L, cx, cy);
  if(!L.viewed && !L.view){ const p = 0.5 + 0.5 * Math.sin(frame * 0.06), X = LC_VISTA.x - cx, Y = LC_VISTA.y - cy;
    lcBloom(X, Y - 2, 22, 0.16 + 0.08 * p, [255, 176, 80]); lcBloom(X + 0.5, Y - 42, 16, 0.2 + 0.08 * p, [255, 210, 150]);
    ctx.save(); ctx.translate(-cx, -cy); drawVistaMarks(); ctx.restore(); }   // the view's spot, its light and eye, through the dark
  { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(LC_VIGN, 0, 0, VW, VH); ctx.imageSmoothingEnabled = sm; }
}

// ── captions, the view's bars and lines, the fades ──
const lcViewA = L => { const V = L.view; return !V ? 0 : V.out >= 0 ? Math.max(0, 1 - (V.t - V.out) / 30) : Math.max(0, Math.min(1, V.t / 30, (LC_VW.up + LC_VW.stay + LC_VW.back - V.t) / 30)); };
function drawLCCaption(L){
  if(L.view){ const V = L.view, a = lcViewA(L);
    ctx.globalAlpha = a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, 14); ctx.fillRect(0, VH - 22, VW, 22); ctx.globalAlpha = 1;
    const ln = lcViewLine(L); if(ln){ if(ln.old) drawOldVoice(ln.text, VH - 15, ln.a); else { ctx.globalAlpha = ln.a; pxc(ln.text, VH - 15, '#ffd8a8'); ctx.globalAlpha = 1; } }
    if(V.t > 40 && V.out < 0){ ctx.globalAlpha = 0.5; pxc(TOUCH ? 'TAP TO SKIP' : 'ANY KEY TO SKIP', 4, '#8a90a8'); ctx.globalAlpha = 1; } }
  const F = L.fin; let C = L.card, t = C ? L.t - C.t0 : -1;
  if(F && F.t >= LC_FIN.card[0]){ C = {b: F.b || 'THE TERRACES'}; t = F.t - LC_FIN.card[0]; if(t > LC_FIN.card[1] - LC_FIN.card[0]) return; }
  else if(!C || t < 0 || t > LC_CARD){ if(C && t > LC_CARD) L.card = null; return; }
  const a = Math.min(1, t / 30, (LC_CARD - t) / 30); ctx.globalAlpha = Math.max(0, a);
  drawChapterCard(C.b, a);                                                                   // (every card's panel: game/hb2.js)
}
function drawLCOverlay(L){
  let a = 0; if(L.t < LC_IN.fade) a = 1 - L.t / LC_IN.fade;
  if(L.fin){ const [f0, f1] = LC_FIN.fade; a = Math.max(a, Math.min(1, Math.max(0, (L.fin.t - f0) / (f1 - f0)))); }
  if(gameover && win) a = 1;
  a = Math.max(a, lwBlack(L));                                                                // (chapter 3: caught; lost in the void)
  const white = L.fin && L.fin.white;                                                         // (chapter 4's end: into the white, not the dark)
  if(a > 0 && !white){ ctx.fillStyle = `rgba(1,2,5,${a.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH); }
  { const w = Math.max(white ? a : 0, ltWhite(L)); if(w > 0){ ctx.fillStyle = `rgba(250,250,252,${w.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH); } }
  drawHeaven();                                                                                // (the old voice, heavenly: from the lift on, over the white)
  if(L.fin && !white) drawLCCaption(L);                                                        // (chapter 4's: the white, pure)                                                                 // (the next chapter's name, over the black)
}

// ── chapter 2, THE DROWNED STREETS (play: game/city-streets.js): their lower city under the sea's water. The backs of
// its streets and rooms (drowned facades, round-topped windows of runes); their lamps, standing (the standing stones,
// bands lit) and hung from the roofs (pale rings round a core of their light), still burning in the murk; the eels'
// conduits, round mouths in the stone; the dome over the hall's vent, a pale rim round it; the rooms of air, tide-lines
// on their walls; the light-well, open to the shaft (its light falling into the water); their door's arch ──
// ── DEPTH in the drowned streets (the owner's, 2026-12-16: "make sure there's some parallax to separate background
// from foreground in this whole area"). Behind the streets' own walls (his plane, now a veil, lsPaintBack), the
// drowned city further off: facades, domes and columns of their stone in the murk, a lamp here and there, moving at
// LS_DEPTH.kf of the camera's pace and fading into the water (baked once, lsFarArt). In front of him, now and then,
// a broken column up out of the dark or a chain of their rings hanging down, nearer than he is, passing faster (kn)
const LS_DEPTH = {x0: LC_LOCK.x + 6, x1: LS_LIP.x1, y0: 3760, kf: 0.6, kn: 1.45};
let LS_FAR_ART = null;
function lsFarArt(){
  if(LS_FAR_ART) return LS_FAR_ART;
  const D = LS_DEPTH, W = Math.ceil((D.x1 - D.x0) * D.kf) + VW + 80, H = Math.ceil((LC_H - D.y0) * D.kf) + VH + 80;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#173c46'); q.addColorStop(0.55, '#10303a'); q.addColorStop(1, '#0a1e26'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const lamps = [];
  for(const [row, base, col, rim, win] of [[0, H * 0.78, '#11303a', '#1f4a54', '#0b222b'], [1, H * 0.9, '#0b222b', '#22505a', '#071820']]){   // two rows: further, then nearer
    let x = -20 + row * 37;
    while(x < W){ const kind = hash2(x, 501 + row), w = row ? 46 + hash2(x, 502) * 50 : 34 + hash2(x, 503) * 40, h = (row ? 120 : 150) + hash2(x, 504 + row) * (row ? 120 : 170), top = base - h;
      if(kind < 0.22){ const cw = Math.round(w * 0.3); R(x + w / 2 - cw / 2, top, cw, h, col); R(x + w / 2 - cw / 2, top, 1, h, rim); R(x + w / 2 - cw / 2 - 3, top, cw + 6, 4, rim);   // a column, capped
        if(hash2(x, 505) > 0.5) lamps.push([x + w / 2, top - 6]); }
      else { R(x, top, w, h, col); R(x, top, w, 1, rim); R(x, top, 1, h, rim);                                                       // a facade
        if(kind > 0.7){ g.fillStyle = col; g.beginPath(); g.ellipse(x + w / 2, top, w / 2 - 2, w * 0.32, 0, Math.PI, 0); g.fill();           //  domed, rings of light round it
          g.strokeStyle = rim; g.lineWidth = 1; g.beginPath(); g.ellipse(x + w / 2, top, w / 2 - 2, w * 0.32, 0, Math.PI * 1.1, Math.PI * 1.7); g.stroke();
          for(const t of [0.4, 0.7]){ g.strokeStyle = `rgba(90,200,180,${0.1 + 0.06 * row})`; g.beginPath(); g.ellipse(x + w / 2, top - w * 0.32 * t, (w / 2 - 2) * Math.sqrt(1 - t * t), 1.5, 0, 0, Math.PI); g.stroke(); } }
        for(let wy = top + 14; wy < base - 30; wy += 34 + row * 6) for(let wx = x + 7; wx < x + w - 12; wx += 15){                  //  its round-topped windows
          if(hash2(wx * 3, wy) < 0.2) continue; R(wx, wy + 3, 7, 16, win); g.fillStyle = win; g.beginPath(); g.arc(wx + 3.5, wy + 3.5, 3.5, Math.PI, 0); g.fill();
          if(hash2(wx, wy * 7) > 0.82){ g.fillStyle = `rgba(110,230,205,${0.16 + 0.1 * row})`; for(let k = 0; k < 4; k++) g.fillRect(wx + 3, wy + 5 + k * 3, 1, 2); } }   //  runes in a few
        if(hash2(x, 506) > 0.6) lamps.push([x + w * (0.3 + 0.4 * hash2(x, 507)), top + 20 + hash2(x, 508) * 40]); }
      x += w + 6 + hash2(x, 509 + row) * (row ? 40 : 26); } }
  for(const [lx, ly] of lamps){ const r = g.createRadialGradient(lx, ly, 0, lx, ly, 14); r.addColorStop(0, 'rgba(120,240,215,0.32)'); r.addColorStop(1, 'rgba(120,240,215,0)');   // their lamps, still burning
    g.fillStyle = r; g.fillRect(lx - 14, ly - 14, 28, 28); R(lx - 1, ly - 1, 2, 2, '#8affe6'); }
  const hz = g.createLinearGradient(0, 0, 0, H); hz.addColorStop(0, 'rgba(22,58,68,0.35)'); hz.addColorStop(0.6, 'rgba(18,48,58,0.12)'); hz.addColorStop(1, 'rgba(6,16,22,0.45)');   // the water between
  g.fillStyle = hz; g.fillRect(0, 0, W, H);
  return LS_FAR_ART = cv;
}
const lsDepthShows = (cx, cy) => cx + VW > LS_DEPTH.x0 && cx < LS_DEPTH.x1 && cy + VH > LS_DEPTH.y0;
function drawLSFar(cx, cy){                                                                         // (in drawLCBack, and again over the water's deep: LC.waterLook.back)
  if(!lsDepthShows(cx, cy)) return;
  const D = LS_DEPTH, A = lsFarArt(), sx = (cx - D.x0) * D.kf + 40, sy = (cy - D.y0) * D.kf + 40;
  const x0 = Math.max(0, Math.round(D.x0 - cx)), x1 = Math.min(VW, Math.round(D.x1 - cx)), y0 = Math.max(0, Math.round(D.y0 - cy));
  if(x1 <= x0 || y0 >= VH) return;
  ctx.drawImage(A, sx + x0, sy + y0, x1 - x0, VH - y0, x0, y0, x1 - x0, VH - y0);
}
// in front: [x, kind, y] (col: up from below, its broken top at y; chain: down from above to y)
const LS_NEAR = [[3260, 'chain', 4120], [3560, 'col', 4190], [3840, 'chain', 4170], [4160, 'col', 4330], [4420, 'chain', 4150], [4700, 'col', 3960],
  [4990, 'chain', 4120], [5390, 'col', 4200], [5560, 'chain', 4040], [5850, 'col', 4190], [6160, 'chain', 3900], [6380, 'col', 3790]];
function drawLSNear(L){                                                                             // (world space, after him: drawLCFront)
  const cx = camX, cy = camY; if(!lsDepthShows(cx, cy)) return;
  const k = LS_DEPTH.kn, X = x => cx + (x - cx - VW / 2) * k + VW / 2, Y = y => cy + (y - cy - VH / 2) * k + VH / 2;
  for(const [wx, kind, wy] of LS_NEAR){ const x = Math.round(X(wx)), y = Math.round(Y(wy)); if(x < cx - 40 || x > cx + VW + 40) continue;
    if(kind === 'col'){ const w = 20; ctx.fillStyle = '#020507'; ctx.fillRect(x - w / 2, y + 4, w, cy + VH - y);
      for(let i = 0; i < w; i++){ const h = 4 + Math.round(hash2(wx + i, 77) * 7); ctx.fillRect(x - w / 2 + i, y + 4 - h, 1, h); }   // its broken top
      ctx.fillStyle = 'rgba(40,110,104,0.35)'; ctx.fillRect(x - w / 2, y + 6, 1, cy + VH - y);                     // her light on its edge
      ctx.fillStyle = '#04090b'; for(let yy = y + 30; yy < cy + VH; yy += 38) ctx.fillRect(x - w / 2 - 2, yy, w + 4, 4); }   // its bands
    else { for(let yy = cy - 10; yy < y; yy += 9){ ctx.strokeStyle = '#020507'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x + 0.5, yy + 4, 3, 5, 0, 0, 7); ctx.stroke(); }   // a chain of their rings
      ctx.strokeStyle = '#030709'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + 0.5, y + 8, 7, 0, 7); ctx.stroke();               // the ring at its end
      ctx.strokeStyle = 'rgba(40,110,104,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + 0.5, y + 8, 9, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke(); } }
}
const LS_LAMPS = [[3700, 4044], [3880, 4044], [4090, 4044], [4330, 4044], [4870, 4044], [5380, LS_HALL.roof], [5700, LS_HALL.roof], [5880, LS_HALL.roof]];   // hung (x, the roof's underside)
function lsPaintBack(g){
  const room = (x0, y0, x1, y1, deep, veil) => { const q = g.createLinearGradient(0, y0, 0, y1);   // (veil: see-through, the far city behind: drawLSFar)
    q.addColorStop(0, veil ? 'rgba(11,21,27,0.4)' : deep ? '#0b151b' : '#0d161d'); q.addColorStop(1, veil ? 'rgba(6,13,18,0.5)' : deep ? '#060d12' : '#0a1117'); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for(let x = lcBakeFrom(x0, 3); x < Math.min(x1, LC_BAKE.x1); x += 3) for(let y = y0; y < y1; y += 3){ const n = lcNoise(x, y, 34); if(n > 0.6){ g.fillStyle = `rgba(28,48,56,${((n - 0.6) * 0.7).toFixed(2)})`; g.fillRect(x, y, 3, 3); } } };
  room(LS_DEPTH.x0, LS_DEPTH.y0, LS_DEPTH.x1, LC_H, true, true);                                      // the streets, the rooms, the hall (a veil: the far city behind)
  room(LS_LIP.x1, LC.water, LS_FAR.x0, LC_H, true);                                                   // under the light-well's water
  room(LS_FAR.x0, 3640, LW_X0, LC_H, false);                                                           // the far ledge, the way on
  { const x0 = LS_LIP.x1, x1 = LS_FAR.x0, q = g.createLinearGradient(0, 3640, 0, LC.water);            // the light-well's walls: lit from above
    q.addColorStop(0, 'rgba(40,60,66,0.0)'); q.addColorStop(1, 'rgba(18,30,36,0.9)'); g.fillStyle = q; g.fillRect(x0, 3640, x1 - x0, LC.water - 3640); }
  // drowned facades: their round-topped windows down the streets' backs; a great medallion in the court
  for(let x = LS_AVE.x0 + 24; x < LS_AVE.x1 - 20; x += 58) if(Math.abs(x - 3615) > 26 && Math.abs(x - 3778) > 30) lcAlcove(g, x, 4074, 22, LS_AVE.floor - 4074, x);
  lcMedallion(g, (LS_COURT.x0 + LS_COURT.x1) / 2, 4250, 14, 19);
  for(const x of [LS_COURT.x0 + 22, LS_COURT.x1 - 44]) lcAlcove(g, x, 4300, 20, LS_COURT.floor - 4300, x + 3);
  lcAlcove(g, LS_CROSS.x0 + 50, 4090, 24, LS_CROSS.floor - 4090, 61);
  for(const x of [4600, 4660]) lcAlcove(g, x, 4120, 16, LS_LOW.floor - 4120, x);                    // the egg's room, under room 1
  for(let x = 4800; x < 4930; x += 46) lcAlcove(g, x, LS_SHELF.y + 24, 18, LS_LOW.floor - LS_SHELF.y - 24, x);
  for(let x = LS_HALL.x0 + 30; x < LS_HALL.x1 - 20; x += 64) if(x < LS_DOME.x0 - 60 || x > LS_DOME.x1 + 30) lcAlcove(g, x, LS_HALL.roof + 14, 22, LS_HALL.floor - LS_HALL.roof - 14, x + 9);
  // the rooms of air: the old tide-lines (the sea's, rising and falling against their walls), an alcove each
  for(const [x0, x1, top] of [[LS_CROSS.x1, 4780, LS_R1.roof], [5030, LS_HALL.x0, LS_R2.roof], [LS_HALL.x1, LS_R3.x1, LS_R3.roof]]){
    for(const [y, a] of [[LC.water - 10, 0.32], [LC.water - 22, 0.22], [LC.water - 31, 0.15]]){ g.fillStyle = `rgba(52,74,62,${a})`; for(let x = x0; x < x1; x++){ const wob = Math.round(Math.sin(x * 0.05) * 1.2 + hash2(x >> 3, y) * 1.5); g.fillRect(x, y + wob, 1, 1); } }
    if(top < LC.water - 70) lcAlcove(g, (x0 + x1) / 2 - 10, top + 12, 20, LC.water - top - 46, x0); }
  lcAlcove(g, 6180, LS_R3.roof + 10, 24, LS_R3.floor - LS_R3.roof - 10, 77);
}
function lsPaintThings(g){
  const S = MAKERS_PALE, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // their standing lamps, along the streets' floors
  for(const [x, y, h] of [[LS_AVE.x0 + 30, LS_AVE.floor, 40], [3900, LS_AVE.floor, 46], [LS_COURT.x0 + 150, LS_COURT.floor, 32], [LS_CROSS.x0 + 18, LS_CROSS.floor, 36],
    [LS_EGG.x + 40, LS_LOW.floor, 26], [4890, LS_LOW.floor, 34], [LS_HALL.x0 + 50, LS_HALL.floor, 40], [5740, LS_HALL.floor, 44], [5920, LS_HALL.floor, 36],
    [LS_R1.x1 - 30, LS_R1.floor, 22], [LS_R2.x0 + 14, LS_R2.floor, 24], [LS_R3.x1 - 26, LS_R3.floor, 26], [LS_FAR.x0 + 12, LS_FAR.y, 30]]) lcPylon(g, x, y, h, false);
  lcPylon(g, 3790, LS_COLS[1][1], 14, true);                                                          // (one fallen with the column)
  // hung from the roofs: a short chain of their rings; a pale ring; its core (lit live: 'lamp')
  for(const [x, y] of LS_LAMPS){ for(let j = y; j < y + 8; j += 3){ R(x - 1, j, 3, 2, S.ink); R(x, j, 1, 1, S.face); }
    g.fillStyle = S.ink; g.beginPath(); g.arc(x + 0.5, y + 13.5, 5, 0, 7); g.fill(); g.fillStyle = S.face; g.beginPath(); g.arc(x + 0.5, y + 13.5, 4, 0, 7); g.fill();
    R(x - 2, y + 10, 5, 1, S.lit); g.fillStyle = '#06100f'; g.beginPath(); g.arc(x + 0.5, y + 14, 2.5, 0, 7); g.fill(); LC_EMIT.push([x, y + 14, 0, 0, 'lamp']); }
  for(const [x, y] of LS_LEDGES){ R(x, y, 30, 1, S.lit); R(x, y + 1, 30, 3, S.face); R(x, y + 4, 30, 1, S.shade); R(x + 1, y + 5, 28, 1, S.ink);   // the egg's room's slabs
    R(x + 4, y + 2, 22, 1, LC_TEAL_DIM); LC_EMIT.push([x + 4, y + 2, 22, 1, 'thread']); }
  // the eels' conduits: round mouths in the stone, a pale lip
  for(const [x, y, rx, ry] of [[LS_COURT.x0 - 1, 4390, 5, 8], [LS_EEL.x0 + 4, LS_EEL.y + 1, 9, 5]]){
    g.fillStyle = S.ink; g.beginPath(); g.ellipse(x, y, rx + 1, ry + 1, 0, 0, 7); g.fill(); g.fillStyle = S.face; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
    g.fillStyle = '#020406'; g.beginPath(); g.ellipse(x, y, rx - 1.5, ry - 1.5, 0, 0, 7); g.fill(); }
  for(let i = 0; i < 4; i++) lcRune(g, LS_EEL.x0 + 14 + i * 9, LS_EEL.y - 20, 80 + i);
  // the dome: a pale rim round its mouth, runes round its crown, her glyph at its top; the mound's face
  { const D = LS_DOME, cx = (D.x0 + D.x1) / 2;
    for(const x of [D.x0 - 3, D.x1]){ R(x, D.top + 6, 3, D.rim - D.top - 6, S.face); R(x + (x < cx ? 0 : 2), D.top + 6, 1, D.rim - D.top - 6, S.lit); }
    R(D.x0 - 5, D.rim - 3, 8, 3, S.lit); R(D.x1 - 3, D.rim - 3, 8, 3, S.lit);
    for(let i = 0; i < 7; i++) lcRune(g, D.x0 + 8 + i * 10, D.top + 8, 90 + i);
    lcMedallion(g, cx, D.top + 30, 9, 12);
    for(let i = 0; i < 3; i++) lcRune(g, cx - 14 + i * 12, D.mound + 20, 99 + i); }
  // their door's arch on the far ledge; standing stones at the well's lip
  { const cx = LS_DOOR.x + 6, top = 3870;
    for(const [w, c] of [[7, S.ink], [4, S.face]]){ g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(cx, top + 6, 20, Math.PI, 2 * Math.PI); g.stroke(); }
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.arc(cx, top + 6, 22, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    lcMedallion(g, cx, top - 26, 5, 7); }
  lcPylon(g, LS_LIP.x1 - 10, LS_LIP.y, 30, false);
  for(let i = 0; i < 5; i++) lcRune(g, LS_LIP.x0 + 6, LS_LIP.y + 14 + i * 12, 110 + i);
}
// the light: the rooms of air dim and still; the streets under water darker; the well lit from the shaft above; their
// lamps; the eels' spots; the dome's planted air; the door
function lsLight(L, box, spot){
  for(const [x0, x1, y0] of [[LS_CROSS.x1, 4780, LS_R1.roof], [5030, LS_HALL.x0, LS_R2.roof], [LS_HALL.x1, LS_LIP.x1, 3640]]) box(x0, y0, x1, LC.water, 'rgb(58,70,84)');
  box(LS_LIP.x1, 3640, LS_FAR.x0, LC.water, 'rgb(120,138,146)'); box(LS_FAR.x0, 3640, LW_X0, LS_FAR.y, 'rgb(70,84,96)');
  for(const [x, y, w, h, kd] of LC_EMIT) if(kd === 'lamp' && Math.abs(x - camX - VW / 2) < VW) spot(x, y, 14, [150, 255, 230], 0.6);
  for(const F of LS_EELS) if(F.mode !== 'gone') spot(F.x - F.dir * 10, F.y, F.mode === 'coil' ? 7 : 5, F.mode === 'coil' ? [255, 170, 90] : [120, 220, 200], 0.45 * F.a);
  if(L.pk > 0) spot((LS_DOME.x0 + LS_DOME.x1) / 2, LS_DOME.top + 40, 12, [170, 240, 240], 0.6 * L.pk);
  spot(LS_SOCK.x, LS_SOCK.y - 3, 6, [150, 255, 230], 0.35 + (socketOn(LC_CARRY, LS_SOCK) ? 0.3 : 0));
  if(LS_DOORW.h > 0) spot(LS_DOORW.x + 6, LS_DOORW.y + 20, 8, [150, 255, 230], 0.4);
  if(LEGG()) spot(LS_EGG.x, LS_EGG.y - 5, 6, [150, 255, 230], 0.5);
}
const LEGG = () => LC.eggs && LC.eggs.list.some(e => !e.got);
function lsGlow(L){
  for(const [x, y, w, h, kd] of LC_EMIT){ if(kd !== 'lamp' || Math.abs(x - camX - VW / 2) > VW) continue;
    const a = 0.75 + 0.2 * Math.sin(frame * 0.03 + x); ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x - 1, y - 1, 3, 3); ctx.fillStyle = '#e8fffa'; ctx.fillRect(x, y, 1, 1);
    lcBloom(x + 0.5, y + 0.5, 20, 0.28 * a, [74, 224, 196]); }
  for(const F of LS_EELS) if(F.mode !== 'gone' && Math.abs(F.x - camX - VW / 2) < VW){ ctx.globalAlpha = 0.7; lsDrawEel(F); ctx.globalAlpha = 1;   // (seen in the dark: their spots their own light)
    if(F.mode === 'coil') lcBloom(F.x - F.dir * 8, F.y, 10, 0.25, [255, 150, 70]); }
  if(L.pk > 0){ const D = LS_DOME; lcBloom((D.x0 + D.x1) / 2, lsDomeSurf(L), 26, 0.18 * L.pk, [180, 240, 240]); }
}
// the makers' current, read (the owner's: telegraphed): the second before a surge, light runs east along the threads of
// their lips under the water, a bright head and a fading tail; through the hall's race, dashes of it stream west always
function lsCurrentGlow(L){
  const x0 = camX - 8, x1 = camX + VW + 8, tell = lsTell();
  for(const c of LC.solids){ const top = c.y; if(top <= LC.water + 4 || c.x > x1 || c.x + c.w < x0 || top < camY - 4 || top > camY + VH + 4) continue;
    const a = Math.max(c.x, x0), b = Math.min(c.x + c.w, x1);
    if(tell >= 0){ const head = camX - 30 + tell * (VW + 60), fade = Math.sin(Math.PI * Math.min(1, tell * 1.1));
      for(let x = Math.round(Math.max(a, head - 90)); x < Math.min(b, head + 1); x++){ const k = lsZoneK(LS_ZONES[0], x) || lsZoneK(LS_ZONES[1], x); if(!k) continue;
        const u = 1 - (head - x) / 90, al = Math.min(1, u * u * 1.3) * k * fade;                 // a bright head, a long fading tail
        ctx.fillStyle = `rgba(200,255,244,${al.toFixed(2)})`; ctx.fillRect(x, top - 1, 1, 2);
        if(u > 0.7){ ctx.fillStyle = `rgba(140,255,225,${(al * 0.5).toFixed(2)})`; ctx.fillRect(x, top - 2, 1, 1); ctx.fillRect(x, top + 1, 1, 1); } }
      if(head > a && head < b && (lsZoneK(LS_ZONES[0], head) || lsZoneK(LS_ZONES[1], head))) lcBloom(head, top, 16, 0.55 * fade, [150, 255, 230]); }
    const H = LS_ZONES[2];                                                      // the hall's race: always west
    for(let x = Math.round(Math.max(a, H.x0 - H.ease)); x < Math.min(b, H.x1 + H.ease); x++){ const k = lsZoneK(H, x); if(!k) continue;
      const ph = ((x + frame * 1.6) % 23 + 23) % 23; if(ph > 8) continue;
      ctx.fillStyle = `rgba(190,255,240,${((1 - ph / 8) * 0.85 * k).toFixed(2)})`; ctx.fillRect(x, top - 1, 1, 2); } }
}
// the water itself (engine/water.js draws it; this is its light): soft shafts of light down from the open surfaces
// (the rooms of air, the well brightest), a slow drift of motes
function lsWaterFront(cx, cy, x0, x1, wy){
  const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  for(const [a, b] of LC.surfX){ const sa = a - cx, sb = b - cx; if(sb < 0 || sa > VW) continue;
    const well = a >= LS_LIP.x1 - 2, k = well ? 1.6 : 1, len = well ? 200 : 120;
    for(let i = 0; i < 3; i++){ const w0 = (sb - sa) * (0.3 + 0.2 * i), mid = sa + (sb - sa) * (0.25 + 0.25 * i) + Math.sin(frame * 0.01 + i + a) * 6, al = (0.035 + 0.015 * Math.sin(frame * 0.02 + i * 2 + a)) * k;
      const q = ctx.createLinearGradient(0, wy, 0, wy + len); q.addColorStop(0, `rgba(120,220,210,${al.toFixed(3)})`); q.addColorStop(1, 'rgba(120,220,210,0)');
      ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(mid - w0 / 2, wy); ctx.lineTo(mid + w0 / 2, wy); ctx.lineTo(mid + w0 / 2 + 18, wy + len); ctx.lineTo(mid - w0 / 2 + 6, wy + len); ctx.closePath(); ctx.fill(); } }
  const dr = LEVEL.drift || 0, cur = lsOn(LEVEL) ? lsCurrent(cx + VW / 2) : 0;   // (the motes go with the makers' current; streaked when it runs hard)
  for(let k = 0; k < 22; k++){ const x = ((k * 73 - cx * 0.9 + dr + Math.sin(frame * 0.006 + k) * 10) % VW + VW) % VW, y = wy + 4 + ((k * 41 + frame * 0.05 * (1 + (k & 3)) - cy * 0.1) % Math.max(1, VH - wy + 200) + 400) % Math.max(1, VH - wy);
    if(y < wy + 2 || y > VH) continue; ctx.fillStyle = `rgba(150,220,210,${(0.15 + 0.1 * Math.sin(frame * 0.05 + k)).toFixed(2)})`;
    const len = Math.min(5, Math.round(Math.abs(cur) * 3)); ctx.fillRect(cur < 0 ? x : x - len, y, 1 + len, 1); }
  ctx.globalCompositeOperation = op;
}
