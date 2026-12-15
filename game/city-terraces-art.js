// ═══ The Lost City, chapter 4: THE TERRACES, in depth (the play and the rest of its look: game/city-terraces.js) ═══
// The owner's (2026-12-15): keep the glassy shine, but give it depth: parallax like the Landing's, in this level's own
// style. The back wall is cut open (LT_OPEN): windows over the first edge and the dead door, the undercroft's arches,
// then the shaft and the hanging terraces wide open. Through them, the city beyond, in three layers each at its own
// depth (engine/depth.js), baked once like the void's (game/city-void.js): far tiers, towers and the spires hanging
// from the dark above, near piers and their bridges. Each runs dark in the west to pale in the east, as the chapter
// does. In front of him, now and then, a chain hanging out of the dark (drawn live, nearer than his plane).
// And their platforms, carved: a slab of their stone with a lit lip, rounded ends, a thread of light inlaid, and a
// keel under it tapering to a hanging drop of light (the Landing's slabs' shape, in the makers' stone).

const LT_A = {x: 12900, y: 4100};                                    // each layer's picture is centred on it
const LT_CAM = {x0: 11500 - VW, x1: LC_W - VW, y0: 3740, y1: LC_H - VH};
// the openings (world): [x0, x1, y0, y1, arched]
const LT_OPEN = [
  [11934, 11968, 4250, 4400, 1], [11986, 12020, 4250, 4400, 1],                                      // over the pit
  [12070, 12110, 4240, 4330, 1], [12130, 12170, 4240, 4330, 1],                                      // over the dead door's quay
  [12440, 12480, 4080, 4170, 1], [12510, 12550, 4080, 4170, 1], [12650, 12690, 4080, 4170, 1],      // over the upper terrace
  [12470, 12530, 4250, 4350, 1], [12620, 12680, 4250, 4350, 1],                                      // between the two
  [LT_RIM.x0 + 60, LT_FT.x0 + 30, 3640, 4448, 0],                                                    // the shaft
  [LT_FT.x0 + 30, LT_CROWN.x0 - 6, 3640, 4400, 0],                                                   // the hanging terraces
];
const LT_LAYERS = [
  {z: 5.5, blur: 0.8, paint: ltPaintFar, after: ltFarLights},
  {z: 2.2, blur: 0.5, paint: ltPaintTowers},
  {z: 0.9, blur: 0.3, paint: ltPaintPiers},
];
const LT_ART = {layers: null};
const ltTeal = a => `rgba(74,224,196,${Math.max(0, a).toFixed(3)})`;
const ltTone = wx => Math.max(0, Math.min(1, (wx - 12600) / 1100));                   // 0: the dark under the tiers; 1: the crown's white
const ltWX = (px, Lr) => LT_A.x + (px - Lr.w / 2) / Lr.k;                             // the world x a layer's column stands for

function ltSize(z){ const k = depthK(z); return {k, w: Math.ceil((LT_CAM.x1 - LT_CAM.x0) * k + VW + 40), h: Math.ceil((LT_CAM.y1 - LT_CAM.y0) * k + VH + 40)}; }
function ltOrigin(Lr, cx, cy){ return {x: depthX(LT_A.x, Lr.z, cx) - Lr.w / 2, y: depthY(LT_A.y, Lr.z, cy) - Lr.h / 2}; }
// the air each layer is seen through, dark to pale along the chapter (over what's painted: source-atop)
function ltAir(g, Lr, a){
  const q = g.createLinearGradient(0, 0, Lr.w, 0);
  for(let i = 0; i <= 10; i++){ const u = i / 10, t = ltTone(ltWX(u * Lr.w, Lr)), c = [6 + 214 * t, 12 + 210 * t, 16 + 210 * t].map(Math.round);
    q.addColorStop(u, `rgba(${c},${Math.min(0.95, a * (1.4 - 0.6 * t)).toFixed(3)})`); }   // (thicker in the dark)
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, Lr.w, Lr.h); g.globalCompositeOperation = 'source-over';
}
// the depths below: each layer darker toward its foot (nearer, darker), the light from above
function ltDeep(g, Lr, a){
  const q = g.createLinearGradient(0, Lr.h * 0.45, 0, Lr.h); q.addColorStop(0, 'rgba(8,12,16,0)'); q.addColorStop(1, `rgba(8,12,16,${a})`);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, Lr.w, Lr.h); g.globalCompositeOperation = 'source-over';
}
function ltBake(){
  LT_ART.layers = LT_LAYERS.map(o => { const {k, w, h} = ltSize(o.z), Lr = {...o, k, w, h}, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); o.paint(g, Lr); ltAir(g, Lr, o.z > 4 ? 0.62 : o.z > 2 ? 0.36 : 0.12); ltDeep(g, Lr, o.z > 4 ? 0.1 : o.z > 2 ? 0.22 : 0.32);
    if(o.after) o.after(g, Lr);                                                                     // (its lights: through the air)
    let out = c; if(o.blur){ out = document.createElement('canvas'); out.width = w; out.height = h; const q = out.getContext('2d'); q.filter = `blur(${o.blur}px)`; q.drawImage(c, 0, 0); q.filter = 'none'; c.width = c.height = 0; }
    return {...Lr, c: out}; });
}
// far: the sky (dark, then the white from above), and tier on tier of their city (the shaft's own painter, far and small)
function ltPaintFar(g, Lr){
  const {w: W, h: H} = Lr, sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#d8dcdf'); sky.addColorStop(0.45, '#9aa0a6'); sky.addColorStop(1, '#3a4046');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const col = (y, far, m) => `rgb(${[112, 120, 126].map(c => Math.round(Math.min(255, c * m * (0.7 + 0.5 * y / H)))).join(',')})`, o = {col, lit: () => 0.5, teal: ltTeal};
  const strip = document.createElement('canvas'); strip.width = W; strip.height = 60; const sg = strip.getContext('2d'), R = rng(811);
  for(let y = H * 0.3, n = 0; y < H * 1.05; y += 20 + R() * 16, n++){ sg.clearRect(0, 0, W, 60); lcShaftTier(sg, W, 20, 600 + n, true, o, 0.35 + 0.25 * y / H); g.drawImage(strip, 0, Math.round(y - 20)); }
}
function ltFarLights(g, Lr){
  const R = rng(823);
  for(let i = 0; i < 700; i++){ const px = R() * Lr.w, y = Lr.h * (0.15 + 0.85 * R()), t = ltTone(ltWX(px, Lr)); if(R() < t * 0.8) continue;   // (fewer, into the white)
    g.fillStyle = ltTeal(0.25 + R() * 0.5); g.fillRect(Math.round(px), Math.round(y), 1, 1); }
}
// middle: towers of their stone rising out of the depths, arched windows; and spires hanging from the dark above
function ltPaintTowers(g, Lr){
  const {w: W, h: H} = Lr, R = rng(841);
  for(let x = -10; x < W;){ const w = 16 + Math.round(R() * 22), top = H * (0.35 + R() * 0.4), c = 70 + Math.round(R() * 20);
    g.fillStyle = `rgb(${c},${c + 6},${c + 10})`; g.beginPath(); g.moveTo(x, H); g.lineTo(x, top + 6); g.quadraticCurveTo(x + w / 2, top - 8, x + w, top + 6); g.lineTo(x + w, H); g.fill();   // (a round-shouldered tower)
    g.fillStyle = `rgb(${c + 30},${c + 36},${c + 40})`; g.fillRect(x + 1, top + 4, 1, H - top);                                                            // (its lit edge)
    for(let wy = top + 12; wy < H; wy += 10) for(let wx = x + 3; wx < x + w - 4; wx += 6){ const q = R();
      if(q < 0.5){ g.fillStyle = q < 0.08 ? ltTeal(0.7) : `rgb(${c - 26},${c - 22},${c - 18})`; g.beginPath(); g.roundRect(wx, wy, 2, 4, [1, 1, 0, 0]); g.fill(); } }
    if(R() < 0.3){ g.fillStyle = `rgb(${c},${c + 6},${c + 10})`; g.fillRect(x + w, top + 30 + R() * 40, 30 + R() * 30, 3); }                                // (a bridge to the next)
    x += w + 4 + Math.round(R() * 26); }
  for(let x = 20; x < W; x += 60 + R() * 90){ const w = 10 + R() * 12, len = H * (0.15 + R() * 0.3), c = 60 + Math.round(R() * 16);   // hanging spires: from above,
    g.fillStyle = `rgb(${c},${c + 6},${c + 10})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, len * 0.7); g.quadraticCurveTo(x + w / 2, len * 1.05, x + w, len * 0.7); g.lineTo(x + w, 0); g.fill();   //  points down
    g.fillStyle = ltTeal(0.6); g.fillRect(Math.round(x + w / 2), Math.round(len * 0.92), 1, 2); }
}
// near: great piers, banded, their arches between (bridges, some broken); the city's own bones
function ltPaintPiers(g, Lr){
  const {w: W, h: H} = Lr, R = rng(857), c = 44;
  let prev = null;
  for(let x = 30; x < W; x += 120 + R() * 110){ const w = 18 + Math.round(R() * 10);
    g.fillStyle = `rgb(${c},${c + 6},${c + 10})`; g.fillRect(x, 0, w, H);
    g.fillStyle = `rgb(${c + 40},${c + 46},${c + 52})`; g.fillRect(x, 0, 1, H); g.fillStyle = `rgb(${c - 16},${c - 12},${c - 8})`; g.fillRect(x + w - 2, 0, 2, H);
    for(let y = 20 + R() * 30; y < H; y += 50 + R() * 40){ g.fillStyle = `rgb(${c + 22},${c + 28},${c + 34})`; g.fillRect(x - 2, Math.round(y), w + 4, 3); g.fillStyle = ltTeal(0.35); g.fillRect(x + 2, Math.round(y) + 1, w - 4, 1); }
    if(prev !== null && R() < 0.75){ const y = H * (0.3 + R() * 0.45), x0 = prev, x1 = x, broken = R() < 0.35, span = x1 - x0;   // an arch between: a bridge
      g.strokeStyle = `rgb(${c + 6},${c + 12},${c + 16})`; g.lineWidth = 6; g.beginPath();
      if(broken){ g.moveTo(x0, y); g.quadraticCurveTo(x0 + span * 0.25, y + 18, x0 + span * 0.4, y + 22); } else { g.moveTo(x0, y); g.quadraticCurveTo(x0 + span / 2, y + 36, x1, y); }
      g.stroke(); g.strokeStyle = `rgb(${c + 36},${c + 42},${c + 48})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y - 3); g.lineTo(broken ? x0 + span * 0.4 : x1, y - 3); g.stroke();
      g.fillStyle = `rgb(${c + 6},${c + 12},${c + 16})`; g.fillRect(x0, y - 3, (broken ? span * 0.4 : span), 4); }
    prev = x + w; }
}
// drawn: the city through the openings (the baked back wall over it, cut)
const ltShows = cx => cx >= LV_CAM.x1 + 24 && cx + VW > LT_OPEN[0][0] - 10;
function drawLTBack(L, cx, cy){
  const t = ltTone(cx + VW / 2), q = ctx.createLinearGradient(0, 0, 0, VH), m = c => Math.round(c[0] + (c[1] - c[0]) * t);
  q.addColorStop(0, `rgb(${m([10, 200])},${m([16, 204])},${m([20, 208])})`); q.addColorStop(1, `rgb(${m([4, 120])},${m([8, 126])},${m([10, 132])})`); ctx.fillStyle = q; ctx.fillRect(0, 0, VW, VH);
  if(!LT_ART.layers) return;
  for(const Lr of LT_ART.layers){ const o = ltOrigin(Lr, cx, cy); lvDraw(Lr.c, Math.round(o.x), Math.round(o.y)); }
  if(t > 0.3) lcDrawRays(cx, cy, -30);
}
// near, in front of him: chains hanging out of the dark above, moving faster than he does (z < 0)
const LT_CHAINS = [[12600, 70], [13180, 110], [13560, 90], [13840, 130], [14060, 80]];
function drawLTNear(L){
  if(!ltShows(camX)) return;
  const z = -0.3, [cx, cy] = camPixels(), top = depthY(3700, z, cy);
  for(const [wx, len] of LT_CHAINS){ const x = Math.round(depthX(wx, z, cx)); if(x < -6 || x > VW + 6) continue;
    const bot = Math.round(depthY(3700 + len * 2.4, z, cy)); if(bot < 0) continue;
    const sway = Math.sin(frame * 0.012 + wx) * 1.2;
    for(let y = Math.max(-4, Math.round(top)); y < bot; y += 5){ const sx = Math.round(cx + x + sway * (y - top) / (bot - top)), sy = cy + y;
      ctx.fillStyle = 'rgba(10,14,18,0.92)'; (y / 5) & 1 ? ctx.fillRect(sx - 1, sy, 3, 6) : ctx.fillRect(sx - 2, sy + 1, 5, 4);
      ctx.fillStyle = 'rgba(120,140,150,0.35)'; ctx.fillRect(sx - 2, sy + 1, 1, 1); }
    ctx.fillStyle = 'rgba(10,14,18,0.92)'; ctx.fillRect(Math.round(cx + x + sway) - 3, cy + bot, 7, 4); ctx.fillStyle = ltTeal(0.6); ctx.fillRect(Math.round(cx + x + sway), cy + bot + 4, 1, 2); }
}

// ── the back wall cut open (after ltPaintBack's walls): each opening cleared, framed in their pale stone ──
function ltCutOpenings(g){
  const S = MAKERS_PALE;
  for(const [x0, x1, y0, y1, arch] of LT_OPEN){ const w = x1 - x0, r = arch ? w / 2 : 0;
    const path = k => { g.beginPath(); if(arch){ g.moveTo(x0 + k, y1); g.lineTo(x0 + k, y0 + r); g.arc(x0 + r, y0 + r, r - k, Math.PI, 2 * Math.PI); g.lineTo(x1 - k, y1); g.closePath(); } else g.rect(x0 + k, y0, w - 2 * k, y1 - y0); };
    if(arch){ g.fillStyle = S.ink; path(-3); g.fill(); g.fillStyle = S.shade; path(-2); g.fill(); g.fillStyle = S.lit; path(-1); g.fill(); }   // (the frame: ink, shade, a lit edge)
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; path(0); g.fill(); g.restore();   // (opaque: all of it, gone)
    if(arch){ for(const x of [x0 + Math.round(w / 3), x0 + Math.round(2 * w / 3)]){ g.fillStyle = 'rgba(40,52,60,0.9)'; g.fillRect(x, y0 + r * 0.6, 1, y1 - y0 - r * 0.6); }   // (mullions: their glass)
      g.fillStyle = 'rgba(200,236,238,0.08)'; path(0); g.fill(); }
    else for(const [x, d] of [[x0, 1], [x1, -1]]){ const q = g.createLinearGradient(x, 0, x + d * 16, 0); q.addColorStop(0, 'rgba(14,20,26,0.8)'); q.addColorStop(1, 'rgba(14,20,26,0)');
      g.fillStyle = q; g.fillRect(Math.min(x, x + d * 16), y0, 16, y1 - y0); g.fillStyle = S.lit; g.fillRect(x - (d > 0 ? 1 : 0), y0, 1, y1 - y0); }
  }
}

// ── their platforms, carved (painted into the front: game/city-art.js's strips). A slab: the lit lip and the face of
// their stone, its body glassy dark with a thread of light inlaid, rounded ends; a keel under it tapering to a drop ──
function ltSlab(g, x, y, w, h, keel = 6){
  const S = MAKERS_PALE, R = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(a, b, c, d); };
  if(keel > 0){ const kw = Math.max(4, w - 10), kx = x + (w - kw) / 2;                                  // the keel: under it, tapering
    g.fillStyle = '#12181e'; g.beginPath(); g.moveTo(kx, y + h); g.lineTo(kx + kw, y + h); g.lineTo(x + w / 2 + 2, y + h + keel); g.lineTo(x + w / 2 - 2, y + h + keel); g.closePath(); g.fill();
    g.fillStyle = S.deep; g.beginPath(); g.moveTo(kx, y + h); g.lineTo(kx + 2, y + h); g.lineTo(x + w / 2 - 1, y + h + keel); g.lineTo(x + w / 2 - 2, y + h + keel); g.closePath(); g.fill();
    if(keel >= 6){ R(Math.round(x + w / 2), y + h + keel, 1, 2, '#8affe8'); R(Math.round(x + w / 2) - 1, y + h + keel + 1, 3, 1, 'rgba(138,255,232,0.4)'); } }
  g.fillStyle = '#161c22'; g.beginPath(); g.roundRect(x, y, w, h, Math.min(3, h / 2)); g.fill();          // its body: dark, glassy
  { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(160,190,200,0.22)'); q.addColorStop(0.45, 'rgba(160,190,200,0)'); q.addColorStop(1, 'rgba(0,0,0,0.3)');
    g.fillStyle = q; g.beginPath(); g.roundRect(x, y, w, h, Math.min(3, h / 2)); g.fill(); }
  for(let i = 1; i < w - 1; i++){ const n = hash2(x + i, y);                                            // the lip: lit, worn here and there
    R(x + i, y, 1, 1, n < 0.06 ? S.worn : S.lit); R(x + i, y + 1, 1, 1, n > 0.93 ? S.chip : S.face); }
  R(x, y + 1, 1, Math.max(1, h - 3), S.shade); R(x + w - 1, y + 1, 1, Math.max(1, h - 3), S.ink);
  if(h >= 6){ const iy = y + Math.max(3, Math.round(h / 2)); R(x + 3, iy, w - 6, 1, LC_TEAL_DIM); LC_EMIT.push([x + 3, iy, w - 6, 1, 'thread']); }   // its inlay
  if(h >= 10) for(let i = x + 10; i < x + w - 8; i += 16){ R(i, y + 3, 1, h - 6, '#0c1014'); R(i + 1, y + 3, 1, h - 6, 'rgba(160,190,200,0.12)'); }   // (its joints)
}
// chapter 4's platforms, all of them (the slabs over the solids' own edges)
function ltPaintPlatforms(g){
  for(const [x, y] of LT_LEDGES) ltSlab(g, x, y, 22, 6, 3);
  for(const [x, y, w] of [...LT_LOOP, ...LT_RIMUP]) ltSlab(g, x, y, w, 6, 3);
  for(const [x0, x1, y] of LT_DECKS){ ltSlab(g, x0, y, x1 - x0, 12, 10);                                // the hanging terraces: on chains, from the dark
    for(const x of [x0 + 6, x1 - 7]){ for(let cy = 3640; cy < y; cy += 4){ g.fillStyle = (cy >> 2) & 1 ? '#2a3038' : '#3a4048'; g.fillRect(x, cy, 1, 3); } } }
  ltSlab(g, LT_HB.x0, LT_HB.y, LT_HB.x1 - LT_HB.x0, LT_HB.h, 12);
  for(const [x0, x1] of LT_GIRDER.spans){ const S = MAKERS_PALE;                                       // the girder: their old bridge's, riveted
    g.fillStyle = '#1e242a'; g.fillRect(x0, LT_GIRDER.y, x1 - x0, 6); g.fillStyle = S.lit; g.fillRect(x0, LT_GIRDER.y, x1 - x0, 1); g.fillStyle = S.shade; g.fillRect(x0, LT_GIRDER.y + 5, x1 - x0, 1);
    for(let x = x0 + 3; x < x1 - 2; x += 6){ g.fillStyle = S.face; g.fillRect(x, LT_GIRDER.y + 2, 1, 2); }
    g.strokeStyle = '#2a3038'; g.lineWidth = 1; g.beginPath(); for(let x = x0; x < x1 - 6; x += 12){ g.moveTo(x + 0.5, LT_GIRDER.y + 6); g.lineTo(x + 6.5, LT_GIRDER.y + 12); g.lineTo(x + 12.5, LT_GIRDER.y + 6); } g.stroke(); }
}
