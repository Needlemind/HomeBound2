// ═══ THE GARDEN, how it looks (DESIGN.md section 9; play: game/garden.js) ═══
// Grown, not built: beyond the makers, so no masonry, runes or straight lines. Every shape is her body's: stems that
// curl like tentacles, blooms shaped like bells, curtains of hanging gold thread. White as porcelain, gold as thread:
// shadows in pale blue-white and warm ivory, never grey. The only colour is the flower's pink; the only dark, her.
// Things in the game's pixels, light smooth (the owner's rule): the layers are painted once, pixel by pixel, at load
// (`gdBake`): the sky (smooth), three rows of the garden at their own depths (far, middle, near: hazier the further),
// the ground he walks (his plane) and a few soft blooms nearer than he is. Per frame: gold motes rising, the flower's
// own light, him (washed pale by the light: `GD_HERO`, his colours mixed toward its white; never her), her, the haze
// ahead of the mural, and the whites: out of the lift's at the start; out of the sixth's crack at the end.
// The art pass (the owner's, 2026-12-15: "too pixelated... some honey light in here to set it apart... This is heaven.
// It should be a mystery"): the rows behind him are baked at the screen's own resolution and blurred by depth (a lens's
// depth of field: `gdSoft`), so only his plane is in the game's pixels; honey light graded over it all (`GD_GRADE`,
// multiplied warm, a bloom from above, slow shafts: `drawGDHoney`), her black left out of it; two rows of things
// nearer than he is, big and far out of focus (`GD_FORE`), kept clear of where he stops; and bokeh, discs of light
// with bright rims, drifting behind him and in front (`GD_BOKEH`).

const GD_LAYERS = [{k: 0.2}, {k: 0.46}, {k: 0.76}];                  // far, middle, near (their pace against the camera)
const GD_LAYER_SOFT = [{blur: 6, s: 1.5}, {blur: 3.4, s: 2}, {blur: 2.6, s: 3}];   // each row's blur (screen pixels) and the scale it's baked at
const GD_FORE = [{k: 1.32, size: 2, blur: 6, s: 1.5, seed: 33, step: 70, a: 0.85}, {k: 1.78, size: 3, blur: 12, s: 1, seed: 61, step: 120, a: 0.7}];   // nearer than he is: two rows
const GD_ART = {sky: null, layers: [], ground: null, fore: [], grade: null, shaft: null, bokeh: []};
// a pixel canvas enlarged crisply to the screen's resolution (times s of the game's pixel), then blurred there: soft,
// not blocky. Drawn back at the game's size with smoothing on
function gdSoft(src, blur, s){
  const cv = document.createElement('canvas'); cv.width = Math.ceil(src.width * s); cv.height = Math.ceil(src.height * s);
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; if(blur > 0) g.filter = `blur(${blur * s / SCALE}px)`;
  g.drawImage(src, 0, 0, cv.width, cv.height); g.filter = 'none'; return cv;
}
function gdDrawSoft(cv, x, y, w, h, a){ const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; if(a != null) ctx.globalAlpha = a;
  ctx.drawImage(cv, x, y, w, h); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm; }
let GD_HERO = null;                                                  // his sprites, washed by the garden's light
const GD_C = {                                                       // white and gold, three depths of each (far, middle, near)
  body: ['#f1ece2', '#f7f3eb', '#fdfbf6'], shade: ['#e9e3d6', '#e6e0d3', '#e3dccd'], line: ['#e2d8c4', '#d6cab2', '#c9b998'],
  gold: ['#e6d3a2', '#dcb764', '#cf9f42'], hi: ['#f8f2e2', '#fffaf0', '#ffffff'],
};
const gdSh = (cv, x, y, c) => { cv.fillStyle = c; cv.fillRect(x | 0, y | 0, 1, 1); };

// ── painting: a stem rising and curling at its tip (a tentacle), a bell hanging or standing, a leaf, a hanging thread ──
function gdStem(g, x, y0, h, lean, curl, d, R){
  let px0 = x, py0 = y0; const n = Math.max(8, h * 2);
  for(let i = 0; i <= n; i++){ const u = i / n, sx = x + Math.sin(u * 2.2 + lean) * lean * 6 * u, sy = y0 - u * h;
    gdSh(g, sx, sy, GD_C.line[d]); gdSh(g, sx + 1, sy, GD_C.body[d]); if(d > 0 && (i % 9) === 4) gdSh(g, sx - 1, sy, GD_C.gold[d]); px0 = sx; py0 = sy; }
  if(curl){ for(let a = 0; a < 9.5; a += 0.22){ const r = 5.5 * Math.exp(-a * 0.2) * curl, cx = px0 + Math.cos(a) * r * Math.sign(lean || 1), cy = py0 - 4 * curl + Math.sin(a) * r;   // the tip curled
      gdSh(g, cx, cy, a > 6.5 ? GD_C.gold[d] : GD_C.line[d]); } }
  return [px0, py0];
}
function gdBell(g, cx, top, w, h, d, R, tend){                     // a bell: a dome, its rim gold, its tendrils of gold beads
  const half = w / 2;
  for(let dx = -Math.floor(half); dx <= Math.floor(half); dx++){ const u = dx / (half + 0.5), hh = Math.round(h * Math.sqrt(Math.max(0, 1 - u * u)));
    const x = cx + dx, y0 = top + h - hh;
    gdSh(g, x, y0, GD_C.line[d]);
    for(let y = y0 + 1; y < top + h; y++) gdSh(g, x, y, (y - y0) < 2 && dx < 0 ? GD_C.hi[d] : (dx > half * 0.35 && BAYER[(y & 3) * 4 + (x & 3)] > 0.4) ? GD_C.shade[d] : GD_C.body[d]);
    gdSh(g, x, top + h, GD_C.gold[d]);
    if(dx % 3 === 0 && d > 0 && Math.abs(dx) < half - 1) gdSh(g, x, top + h - 2, GD_C.gold[d]); }   // (a filigree band)
  if(tend) for(let dx = -Math.floor(half) + 1; dx < half; dx += 3){ const len = tend * (0.6 + R() * 0.6);
    for(let k = 1; k <= len; k++) if(k % 2 || d === 2) gdSh(g, cx + dx + Math.sin(k * 0.4 + dx) * 0.6, top + h + k, k % 4 === 3 ? GD_C.gold[d] : GD_C.line[d]); }
}
function gdLeaf(g, x, y, len, ang, d){                             // a long leaf, its midrib gold
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  for(let i = 0; i <= len; i++){ const w = Math.sin(i / len * Math.PI) * len * 0.22;
    for(let o = -w; o <= w; o += 0.5) gdSh(g, x + dx * i + nx * o, y + dy * i + ny * o, Math.abs(o) > w - 0.8 ? GD_C.line[d] : o < 0 ? GD_C.hi[d] : GD_C.body[d]);
    gdSh(g, x + dx * i, y + dy * i, GD_C.gold[d]); }
}
function gdThread(g, x, len, d, R){                                // a thread of gold hanging from above, beaded
  for(let y = 0; y < len; y++){ const sx = x + Math.sin(y * 0.05 + x) * 1.2; gdSh(g, sx, y, (y % 7) === 6 ? GD_C.gold[d] : GD_C.line[d]);
    if((y % 7) === 6) gdSh(g, sx + 1, y, GD_C.hi[d]); }
  gdBell(g, x + Math.sin(len * 0.05 + x) * 1.2, len, 5 + (d > 1 ? 2 : 0), 3, d, R, 3);
}

// ── the bake ──
function gdBake(){
  const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  // the sky: warm white, a little warmer and denser low down; soft shafts of light from above
  { const cv = mk(VW, VH), g = cv.getContext('2d'), q = g.createLinearGradient(0, 0, 0, VH);
    q.addColorStop(0, '#fdfcf9'); q.addColorStop(0.55, '#f9f6ee'); q.addColorStop(0.8, '#f3ede0'); q.addColorStop(1, '#efe8da'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
    for(const [x, w] of [[40, 50], [150, 30], [230, 60]]){ const r = g.createLinearGradient(x, 0, x + w, 0); r.addColorStop(0, 'rgba(255,240,200,0)'); r.addColorStop(0.5, 'rgba(255,236,190,0.18)'); r.addColorStop(1, 'rgba(255,240,200,0)');
      g.save(); g.translate(x, 0); g.transform(1, 0, -0.25, 1, 0, 0); g.translate(-x, 0); g.fillStyle = r; g.fillRect(x, 0, w, VH); g.restore(); }
    GD_ART.sky = cv; }
  // the three rows of the garden: further is fewer edges, paler and hazier; nearer, more gold, more detail. Thicker
  // as he goes east, thinning round the flower's clearing
  GD_ART.layers = GD_LAYERS.map((Lr, d) => {
    const W = Math.ceil((GD_W - VW) * Lr.k) + VW, cv = mk(W, VH), g = cv.getContext('2d'), R = rng(91 + d * 17);
    const toWorld = x => x / Lr.k, near = d === 2;
    const dens = x => Math.min(1.4, 0.55 + toWorld(x) / 900);   // (thicker as he goes east)
    if(d === 0){                                                      // far: great bells on tall stems, hazed
      for(let x = 10; x < W; x += 34 + R() * 30){ const h = 70 + R() * 60, [tx, ty] = gdStem(g, x, VH - 30, h, (R() - 0.5) * 0.8, 0, 0, R);
        gdBell(g, tx, ty - 14 - R() * 6, 24 + R() * 26, 12 + R() * 6, 0, R, 6); }
      for(let x = 0; x < W; x += 60 + R() * 50) gdBell(g, x, VH - 52 - R() * 18, 40 + R() * 40, 20 + R() * 10, 0, R, 0);   // (domes, low)
    } else if(d === 1){                                               // middle: stems curling, bells hanging, leaves
      for(let x = 6; x < W; x += (24 + R() * 26) / dens(x)){ const h = 50 + R() * 80, lean = (R() - 0.5) * 1.2, [tx, ty] = gdStem(g, x, VH - 36, h, lean, R() < 0.5 ? 1 : 0, 1, R);
        if(R() < 0.65) gdBell(g, tx + (lean > 0 ? 2 : -2), ty + 2, 10 + R() * 12, 5 + R() * 4, 1, R, 8 + R() * 8);
        for(let k = 0; k < 3; k++) if(R() < 0.6) gdLeaf(g, x + Math.sin(k + lean) * 3, VH - 40 - h * (0.2 + 0.2 * k), 8 + R() * 8, -Math.PI / 2 + (R() < 0.5 ? -1 : 1) * (0.6 + R() * 0.5), 1); }
      for(let x = 0; x < W; x += 40 + R() * 60) if(R() < 0.6) gdThread(g, x, 20 + R() * 50, 1, R);
    } else {                                                          // near: bigger blooms, gold threads hanging from above
      for(let x = 20; x < W; x += (50 + R() * 50) / dens(x)){ const wx = toWorld(x); if(Math.abs(wx - GD_FLOWER.x) < 70) continue;   // (the clearing)
        const h = 30 + R() * 60, lean = (R() - 0.5) * 1.4, [tx, ty] = gdStem(g, x, VH - 40, h, lean, R() < 0.4 ? 1.3 : 0, 2, R);
        if(R() < 0.7) gdBell(g, tx, ty - 3, 14 + R() * 10, 7 + R() * 3, 2, R, 10 + R() * 10);
        for(let k = 0; k < 2; k++) gdLeaf(g, x, VH - 44 - h * (0.25 + 0.3 * k), 10 + R() * 9, -Math.PI / 2 + (k ? 1 : -1) * (0.7 + R() * 0.4), 2); }
      for(let x = 0; x < W; x += 30 + R() * 50){ if(Math.abs(toWorld(x) - GD_FLOWER.x) < 60) continue; if(R() < 0.55) gdThread(g, x, 14 + R() * 40, 2, R); }
    }
    // haze: the further, the more of the sky's white laid over it, most at its foot
    const hz = g.createLinearGradient(0, 0, 0, VH); const a = [0.5, 0.22, 0.05][d];
    hz.addColorStop(0, `rgba(250,248,242,${a * 0.6})`); hz.addColorStop(0.7, `rgba(250,248,242,${a})`); hz.addColorStop(1, `rgba(246,242,232,${Math.min(1, a * 1.6)})`);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = hz; g.fillRect(0, 0, W, VH);
    if(d === 0){ g.fillStyle = 'rgba(255,214,140,0.16)'; g.fillRect(0, 0, W, VH); }   // (the far row in the honey's haze)
    g.globalCompositeOperation = 'source-over';
    const S = GD_LAYER_SOFT[d]; return {k: Lr.k, W, cv: gdSoft(cv, S.blur, S.s)};
  });
  // the ground he walks: a white path, a thread of gold along it, ivory under it with gold veins; small white bells
  // along its back edge, thickening as he goes, none in the flower's clearing
  { const cv = mk(GD_W, VH), g = cv.getContext('2d'), R = rng(7);
    const F = GD_FLOOR;
    { const q = g.createLinearGradient(0, F, 0, VH); q.addColorStop(0, '#f6f0e4'); q.addColorStop(1, '#ece3d1'); g.fillStyle = q; g.fillRect(0, F, GD_W, VH - F); }
    g.fillStyle = '#ffffff'; g.fillRect(0, F, GD_W, 1); g.fillStyle = '#e3d5b8'; g.fillRect(0, F + 1, GD_W, 1);
    g.fillStyle = '#d2a64a'; for(let x = 0; x < GD_W; x++) if((x % 6) !== 5) g.fillRect(x, F + 3, 1, 1);   // the inlay: gold, a thread
    for(let x = 0; x < GD_W; x += 6) gdSh(g, x + 2, F + 2, '#f0dcae');
    for(let v = 0; v < 26; v++){ let x = R() * GD_W, y = F + 6 + R() * 30; for(let i = 0; i < 40 + R() * 60; i++){   // veins of gold under the white
      x += 1; y += (R() - 0.5) * 1.4; y = Math.max(F + 6, Math.min(VH - 2, y)); gdSh(g, x, y, i % 3 ? '#e2c88e' : '#d6b066'); } }
    for(let x = 4; x < GD_W - 4; x += 3 + R() * 7){ if(Math.abs(x - GD_FLOWER.x) < 56 || x > GD_MURAL.M.x - 20 && x < GD_MURAL.M.x + GD_MURAL.M.w + 20) continue;
      if(R() > Math.min(0.9, 0.35 + x / 1400)) continue;
      const h = 3 + R() * 8 * Math.min(1.3, 0.5 + x / 900); for(let y = F - 1; y > F - h; y--) gdSh(g, x + Math.sin(y * 0.4 + x) * 0.5, y, '#d8ceb8');
      if(R() < 0.6) gdBell(g, x, F - h - 3, 4 + (R() < 0.3 ? 2 : 0), 2, 2, R, 2); else gdSh(g, x, F - h, '#cf9f42'); }
    // the mural's stone: a standing slab, its top a bell's arch, white, edged in gold
    { const M = GD_MURAL.M, x0 = M.x - 8, x1 = M.x + M.w + 8, top = M.y - 22;
      for(let x = x0; x <= x1; x++){ const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2), y0 = Math.round(top + 14 * (1 - Math.sqrt(Math.max(0, 1 - u * u))));
        gdSh(g, x, y0, '#c9a75a'); for(let y = y0 + 1; y < F; y++) gdSh(g, x, y, x < x0 + 2 ? '#ffffff' : x > x1 - 3 ? '#e6dfd0' : (BAYER[(y & 3) * 4 + (x & 3)] > 0.85 ? '#f1ebdf' : '#f8f4ec')); }
      for(let y = top + 14; y < F; y++){ gdSh(g, x0, y, '#c9a75a'); gdSh(g, x1, y, '#c9a75a'); }
      for(let x = x0 + 6; x < x1 - 5; x += 4) gdSh(g, x, top + 9 + Math.round(5 * Math.pow((x - (x0 + x1) / 2) / ((x1 - x0) / 2), 2)), '#dcb764'); }   // (a band of gold under its arch)
    GD_ART.ground = cv;
    // its face, nearer the lens than he is: the same, out of focus (drawn over the pixels below his path)
    const lo = mk(GD_W, VH - F - 5); lo.getContext('2d').drawImage(cv, 0, F + 5, GD_W, VH - F - 5, 0, 0, GD_W, VH - F - 5);
    GD_ART.groundLo = gdSoft(lo, 3.2, 2); }
  // nearer than he is: two rows, big and far out of focus. From below, bells on stems and long leaves; from above,
  // threads of gold beads and bells hanging. Painted small with the same painters, enlarged (size) and blurred. None
  // low where he stands still: the white at the start, before the flower, at the mural (the camera's places there)
  GD_ART.fore = GD_FORE.map(Fr => {
    const W = Math.ceil((GD_W - VW) * Fr.k) + VW, n = Fr.size, pw = Math.ceil(W / n), ph = Math.ceil(VH / n), cv = mk(pw, ph), g = cv.getContext('2d'), R = rng(Fr.seed);
    const cams = [0, GD_PICK_X + 5 - VW * 0.36, (GD_FLOWER.x + GD_MURAL.cx) / 2 - VW / 2 + 8], low = X => cams.some(c => { const sx = X - c * Fr.k; return sx > 24 && sx < VW - 18; });
    for(let X = 30 + R() * 60; X < W; X += Fr.step * (0.6 + R() * 0.9)){
      const x = X / n;
      if(R() < 0.55){ if(low(X)) continue;                                        // from below
        const h = (VH * (0.25 + R() * 0.35)) / n, lean = (R() - 0.5) * 1.2, [tx, ty] = gdStem(g, x, ph + 2, h, lean, R() < 0.5 ? 1 : 0, 2, R);
        if(R() < 0.7) gdBell(g, tx, ty - 3, 10 + R() * 8, 5 + R() * 3, 2, R, 6 + R() * 6);
        if(R() < 0.8) gdLeaf(g, x, ph - h * (0.3 + R() * 0.3), 8 + R() * 6, -Math.PI / 2 + (R() < 0.5 ? -1 : 1) * (0.7 + R() * 0.4), 2); }
      else {                                                                      // from above
        g.save(); g.translate(x, 0); gdThread(g, 0, (12 + R() * 34) / (n * 0.6), 2, R); g.restore();
        if(R() < 0.5){ g.save(); g.translate(x + 5 + R() * 6, 0); gdThread(g, 0, (8 + R() * 20) / (n * 0.6), 2, R); g.restore(); } } }
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(226,178,96,0.34)'; g.fillRect(0, 0, pw, ph); g.globalCompositeOperation = 'source-over';   // (in shadow against the light: honey-dark)
    return {k: Fr.k, W, a: Fr.a, cv: gdSoft(cv, Fr.blur / n, Fr.s * n)};
  });
  // the honey: a warm grade multiplied over everything but her (white to cream, the edges and the foot to amber), and
  // a bloom from above, screened on. Baked once at the game's size, drawn smooth
  { const cv = mk(VW, VH), g = cv.getContext('2d');
    g.fillStyle = 'rgb(255,248,234)'; g.fillRect(0, 0, VW, VH);
    let q = g.createRadialGradient(VW * 0.32, -30, 20, VW * 0.4, VH * 0.4, VW * 0.85); q.addColorStop(0, 'rgba(255,255,252,1)'); q.addColorStop(0.5, 'rgba(255,250,240,0.6)'); q.addColorStop(1, 'rgba(236,196,130,0.5)');
    g.fillStyle = q; g.fillRect(0, 0, VW, VH);
    q = g.createLinearGradient(0, VH * 0.7, 0, VH); q.addColorStop(0, 'rgba(240,206,150,0)'); q.addColorStop(1, 'rgba(240,208,152,0.35)'); g.fillStyle = q; g.fillRect(0, 0, VW, VH);
    const b = mk(VW, VH), h = b.getContext('2d');
    q = h.createRadialGradient(VW * 0.3, -40, 10, VW * 0.3, -40, 260); q.addColorStop(0, 'rgba(255,226,160,0.55)'); q.addColorStop(0.5, 'rgba(255,214,140,0.18)'); q.addColorStop(1, 'rgba(255,210,130,0)');
    h.fillStyle = q; h.fillRect(0, 0, VW, VH);
    GD_ART.grade = cv; GD_ART.bloom = b; }
  // a shaft of light: long, soft-edged, brighter at its top (drawn slanted, breathing, a few at once)
  { const cv = mk(48, 256), g = cv.getContext('2d'), q = g.createLinearGradient(0, 0, 48, 0);
    q.addColorStop(0, 'rgba(255,220,150,0)'); q.addColorStop(0.5, 'rgba(255,224,160,1)'); q.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = q; g.fillRect(0, 0, 48, 256);
    g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.75, 'rgba(0,0,0,0.35)'); v.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = v; g.fillRect(0, 0, 48, 256); GD_ART.shaft = cv; }
  // bokeh: discs of light, each a soft disc with a brighter rim (a lens's), in honey, pale gold and warm white
  GD_ART.bokeh = [[255, 196, 104], [255, 222, 150], [255, 244, 222]].map(([r, gg, bb]) => {
    const N = 96, cv = mk(N, N), g = cv.getContext('2d'), c = N / 2;
    let q = g.createRadialGradient(c, c, 0, c, c, c - 3); q.addColorStop(0, `rgba(${r},${gg},${bb},0.5)`); q.addColorStop(0.78, `rgba(${r},${gg},${bb},0.62)`); q.addColorStop(0.92, `rgba(${r},${gg},${bb},0.95)`); q.addColorStop(1, `rgba(${r},${gg},${bb},0)`);
    g.filter = 'blur(1.5px)'; g.fillStyle = q; g.beginPath(); g.arc(c, c, c - 3, 0, 7); g.fill(); g.filter = 'none'; return cv; });
  // him, washed by the light: his colours mixed toward its white (her black never washed: drawn apart, game/her.js)
  { const keep = {...HERO_PAL};
    for(const k in HERO_PAL) HERO_PAL[k] = mixHex(HERO_PAL[k], '#fbf6ea', k === 'k' ? 0.32 : 0.46);
    GD_HERO = buildHeroSprites(); Object.assign(HERO_PAL, keep); }
}

// ── each frame ──
const gdLayerX = (k, cx, W) => -Math.round(Math.min(W - VW, cx * k));
function drawGDBack(cx){
  ctx.drawImage(GD_ART.sky, 0, 0);
  GD_ART.layers.forEach((Lr, d) => { gdDrawSoft(Lr.cv, -Math.min(Lr.W - VW, cx * Lr.k), 0, Lr.W, VH);
    if(d === 0) gdBokeh(cx, 0); if(d === 1) gdBokeh(cx, 1); });                      // (bokeh between the rows, at their depths)
}
function drawGDGround(cx){ ctx.drawImage(GD_ART.ground, -cx, 0);
  gdDrawSoft(GD_ART.groundLo, -cx, GD_FLOOR + 5, GD_W, VH - GD_FLOOR - 5); }
// bokeh: discs of light drifting at their own depths (k: their pace against the camera; band 0, 1 behind him, 2 in
// front), rising slowly, swaying, breathing. Nearer is bigger and fainter, as a lens has them
const GD_BOKEH = (() => { const R = rng(5), out = [];
  const band = (n, b, k0, k1, r0, r1, a0, a1) => { for(let i = 0; i < n; i++) out.push({b, x: R() * 1800, y: R() * VH, k: k0 + R() * (k1 - k0), r: r0 + R() * (r1 - r0),
    a: a0 + R() * (a1 - a0), v: 0.04 + R() * 0.1, ph: R() * 7, c: R() < 0.45 ? 0 : R() < 0.6 ? 1 : 2}); };
  band(34, 0, 0.18, 0.35, 1.2, 3.4, 0.35, 0.7); band(34, 1, 0.45, 0.8, 2, 6, 0.32, 0.6); band(22, 2, 1.25, 1.9, 6, 19, 0.2, 0.42);
  return out; })();
function gdBokeh(cx, b){
  const sm = ctx.imageSmoothingEnabled, W = VW + 120; ctx.imageSmoothingEnabled = true;
  for(const m of GD_BOKEH){ if(m.b !== b) continue;
    const y = ((m.y - frame * m.v) % (VH + 60) + VH + 60) % (VH + 60) - 30, x = ((m.x - cx * m.k + Math.sin(frame * 0.006 + m.ph) * 6) % W + W) % W - 60;
    ctx.globalAlpha = m.a * (0.7 + 0.3 * Math.sin(frame * 0.017 + m.ph)); ctx.drawImage(GD_ART.bokeh[m.c], x - m.r, y - m.r, m.r * 2, m.r * 2); }
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
}
// the honey light over all but her: the grade multiplied, the bloom and the shafts screened on, slowly breathing
const GD_SHAFTS = [[30, 46, -0.32, 0], [118, 30, -0.28, 2.1], [196, 60, -0.36, 4.2], [286, 36, -0.3, 1.3]];   // [x, width, slant, phase]
function drawGDHoney(cx){
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(GD_ART.grade, 0, 0);
  ctx.globalCompositeOperation = 'screen'; ctx.drawImage(GD_ART.bloom, 0, 0);
  for(const [x0, w, sl, ph] of GD_SHAFTS){ const x = ((x0 - cx * 0.1) % 420 + 420) % 420 - 50;
    ctx.globalAlpha = 0.16 + 0.1 * Math.sin(frame * 0.008 + ph);
    ctx.save(); ctx.translate(x, -10); ctx.transform(1, 0, sl, 1, 0, 0); ctx.drawImage(GD_ART.shaft, 0, 0, w, VH + 20); ctx.restore(); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = sm;
}
// the flower: the mural's picture drawn at two (as the coral and kelp are), on a white stem; its light pink and soft
function gdDrawFlowerAt(x, y, s){                                   // (the mural's flower: a cross of petals round a gold heart; x, y its middle)
  const [c, h] = MURAL_INGR[4], X = Math.round(x), Y = Math.round(y), R = (dx, dy, w, hh, col) => { ctx.fillStyle = col; ctx.fillRect(X + dx * s - (s >> 1), Y + dy * s - (s >> 1), w * s, hh * s); };
  if(s > 1){ ctx.fillStyle = '#c04884'; ctx.fillRect(X - 2 * s - (s >> 1) - 1, Y - s - (s >> 1), 5 * s + 2, 3 * s); ctx.fillRect(X - s - (s >> 1), Y - 2 * s - (s >> 1) - 1, 3 * s, 5 * s + 2); }   // (an edge of deeper pink, all round)
  R(-2, -1, 5, 3, c); R(-1, -2, 3, 5, c);
  if(s > 1){ R(-1, -2, 1, 1, '#ffc0e4'); R(-2, -1, 1, 1, '#ffc0e4'); R(1, 1, 1, 1, '#e86aa8'); R(2, 0, 1, 1, '#e86aa8'); R(0, 2, 1, 1, '#e86aa8'); }   // (lit from above and to the left)
  R(0, 0, 1, 1, h);
}
function gdFlowerGlow(x, y, a){
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  const q = ctx.createRadialGradient(x, y, 0, x, y, 30); q.addColorStop(0, `rgba(255,150,205,${(0.26 * a).toFixed(3)})`); q.addColorStop(0.5, `rgba(255,170,215,${(0.1 * a).toFixed(3)})`); q.addColorStop(1, 'rgba(255,190,225,0)');
  ctx.fillStyle = q; ctx.fillRect(x - 30, y - 30, 60, 60); ctx.imageSmoothingEnabled = sm;
}
// where the flower is, when it's moving (in his hand, onto her bell, off it into the mural)
function gdHerAt(L){                                                 // her bell's middle and top, by his pose (she rises and falls with his body)
  const pose = gdPose(L), one = pose === 'g_pick' || pose === 'g_place', bob = gdTopRow(pose) - gdTopRow('g_idle');
  return {x: P.x + 5 + P.dir * (one ? 5 : 8), y: P.y + 6 + bob + (pose === 'g_kneel' || pose === 'g_pick' ? 0 : 0), pose, lift: pose === 'g_hitch'};
}
const GD_TOP = {};
function gdTopRow(pose){ if(GD_TOP[pose] != null) return GD_TOP[pose]; const im = (GD_HERO || HERO)[pose + 'R']; if(!im) return 0;
  const d = im.getContext('2d').getImageData(0, 0, HW, HH).data; let top = 0; outer: for(let y = 0; y < HH; y++) for(let x = 0; x < HW; x++) if(d[(y * HW + x) * 4 + 3]){ top = y; break outer; }
  return GD_TOP[pose] = top; }
function gdFlowerPos(L, her){
  const ground = {x: GD_FLOWER.x, y: GD_FLOOR - 14}, bell = {x: her.x + P.dir, y: her.y - 3}, M = GD_MURAL.M, panel = {x: M.x + M.w / 2 + MURAL_SPOTS[4][0], y: M.y + M.h / 2 + MURAL_SPOTS[4][1]};
  const lerp = (a, b, u) => ({x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u}), sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  if(L.pick){ const t = L.pick.t, T = GD_T.pick; if(t < T.lay[0]) return {...lerp(ground, {x: ground.x, y: ground.y - 3}, sm((t - T.take) / 18)), s: 2};
    return {...lerp({x: ground.x, y: ground.y - 3}, bell, sm((t - T.lay[0]) / (T.lay[1] - T.lay[0]))), s: 2 - sm((t - T.lay[0]) / (T.lay[1] - T.lay[0]))}; }
  if(L.place){ const t = L.place.t, T = GD_T.place; return {...lerp(bell, panel, sm((t - T.take) / (T.in - T.take))), s: 1}; }
  return null;
}
// the world: the mural (behind him), the flower on its stem, him, her, the flower in hand
function drawGDWorld(L){
  const M = GD_MURAL.M, t = L.mt;
  { const col = t >= 0 ? muralEndCol(t, GD_MURAL_END) : (i, hi) => i < 4 ? MURAL_INGR[i][hi ? 1 : 0] : 0;
    const pal = (i, hi) => { const c = col(i, hi); return c === MURAL_STONE ? GD_PAL.stone : c; };
    drawMuralPanel(M, false, (i, hi) => i === 4 && L.flower !== 'in' ? GD_PAL.stone : pal(i, hi), 0, GD_PAL);   // (her picture in the middle: stone. She can't touch it)
    if(t >= 0){ const s = t - GD_MURAL_END.hintAt, [dx, dy] = MURAL_SPOTS[5], x = M.x + M.w / 2 + dx, y = M.y + M.h / 2 + dy;   // the cracked sixth: flashes, holds, drains
      const g = s < 0 ? 0 : s < MURAL_FLASH ? ((s >> 2) & 1 ? 0 : 1) : s < MURAL_HOLD ? 0.75 + 0.1 * Math.sin(s * 0.2) : Math.max(0, 0.75 * (1 - (s - MURAL_HOLD) / MURAL_DRAIN));
      if(g > 0){ ctx.globalAlpha = g; ctx.fillStyle = '#fffaf0'; ctx.fillRect(x - 3, y - 3, 7, 7); ctx.fillStyle = '#f0c870'; ctx.fillRect(x - 2, y - 1, 2, 1); ctx.fillRect(x + 1, y + 1, 2, 1); ctx.globalAlpha = 1;
        gdGlowAt(x, y, 16, 0.5 * g, [255, 226, 150]); }
      if(L.white > 0){ ctx.fillStyle = '#fffdf8'; ctx.fillRect(x - 1, y - 3, 1, 7); } } }   // (the crack lit: the white comes out of it)
  if(L.flower === 'stem'){ const x = GD_FLOWER.x, F = GD_FLOOR;
    ctx.fillStyle = '#d9cfb8'; ctx.fillRect(x, F - 10, 1, 10); ctx.fillStyle = '#c9a75a'; ctx.fillRect(x - 2, F - 5, 2, 1); ctx.fillRect(x + 1, F - 7, 2, 1);
    gdDrawFlowerAt(x, F - 14, 2); }
  gdDrawHim(L, 1);
  const fp = gdFlowerPos(L, gdHerAt(L)); if(fp && L.flower === 'hand') gdDrawFlowerAt(fp.x, fp.y, Math.max(1, Math.round(fp.s)));
}
function gdGlowAt(x, y, r, a, c){ const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  const q = ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a.toFixed(3)})`); q.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = q; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.imageSmoothingEnabled = sm; }
// him (washed) and her (never): ha, his alpha; she always whole unless the end's white is taking her
function gdDrawHim(L, ha){
  const pose = gdPose(L), set = GD_HERO || HERO, im = set[pose + (P.dir > 0 ? 'R' : 'L')] || set['idle' + (P.dir > 0 ? 'R' : 'L')];
  if(ha > 0){ ctx.globalAlpha = ha; ctx.drawImage(im, Math.round(P.x) - (P.dir > 0 ? 7 : 8), Math.round(P.y + P.h - STAND_H) - 8); ctx.globalAlpha = 1; }
}
function gdDrawHer(L, a){
  if(a <= 0) return; const H = gdHerAt(L); ctx.globalAlpha = a;
  drawHerHeld(H.x, H.y, P.dir, {flower: L.flower === 'held', lift: H.lift, floor: GD_FLOOR}); ctx.globalAlpha = 1;
}
// nearer than he is: her (drawn here, over his arms: she lies across them), the soft blooms, the motes, the flower's light
function drawGDFront(L, cx){
  drawGDHoney(cx);                                                                   // (over him and the garden; never her)
  ctx.save(); ctx.translate(-cx, 0); gdDrawHer(L, 1); ctx.restore();
  if(L.flower === 'stem' || L.flower === 'hand' || L.flower === 'held'){ const her = gdHerAt(L), fp = L.flower === 'stem' ? {x: GD_FLOWER.x, y: GD_FLOOR - 14} : L.flower === 'held' ? {x: her.x, y: her.y - 2} : gdFlowerPos(L, her) || {x: her.x, y: her.y};
    gdFlowerGlow(fp.x - cx + 0.5, fp.y + 0.5, 0.75 + 0.25 * Math.sin(frame * 0.02)); }
  const [A, B] = GD_ART.fore;
  gdDrawSoft(A.cv, -Math.min(A.W - VW, cx * A.k), 0, A.W, VH, A.a);
  gdBokeh(cx, 2);
  gdDrawSoft(B.cv, -Math.min(B.W - VW, cx * B.k), 0, B.W, VH, B.a);
  if(L.haze > 0){ const M = GD_MURAL.M, x = M.x + M.w / 2 - cx, y = M.y + M.h / 2, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;   // the haze ahead, until the flower is his
    const q = ctx.createRadialGradient(x, y, 4, x, y, 80); q.addColorStop(0, `rgba(251,249,243,${L.haze.toFixed(3)})`); q.addColorStop(0.55, `rgba(251,249,243,${(L.haze * 0.92).toFixed(3)})`); q.addColorStop(1, 'rgba(251,249,243,0)');
    ctx.fillStyle = q; ctx.fillRect(x - 80, 0, 160, VH); ctx.imageSmoothingEnabled = sm; }
}
// the whites, the chevron, the voice
function drawGDOverlay(L){
  const cx = camX | 0, W = 'rgb(251,250,247)';
  if(L.ph === 'in' || L.t < GD_T.in){ const u = Math.min(1, L.t / GD_T.in), a = 1 - u * u * (3 - 2 * u);   // out of the lift's white: her black first, then him, then it all
    if(a > 0){ ctx.globalAlpha = a; ctx.fillStyle = W; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1;
      const [h0, h1] = GD_T.himIn, [s0, s1] = GD_T.herIn, ha = Math.max(0, Math.min(1, (L.t - h0) / (h1 - h0))), sa = Math.max(0, Math.min(1, (L.t - s0) / (s1 - s0)));
      ctx.save(); ctx.translate(-cx, 0); gdDrawHim(L, ha * a); gdDrawHer(L, sa); ctx.restore(); } }
  if(L.white > 0){ const M = GD_MURAL.M, [dx, dy] = MURAL_SPOTS[5], x = M.x + M.w / 2 + dx - cx, y = M.y + M.h / 2 + dy, r = 4 + L.white * L.white * 460, sm = ctx.imageSmoothingEnabled;   // out of the crack
    ctx.imageSmoothingEnabled = true; const q = ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, W); q.addColorStop(0.7, W); q.addColorStop(1, 'rgba(251,250,247,0)');
    ctx.fillStyle = q; ctx.fillRect(0, 0, VW, VH); ctx.imageSmoothingEnabled = sm;
    const ha = Math.max(0, 1 - L.white * 1.6);                                                     // her black, last of all
    ctx.save(); ctx.translate(-cx, 0); gdDrawHim(L, ha); gdDrawHer(L, Math.max(0, Math.min(1, (1 - L.white) / 0.28))); ctx.restore(); }
  if(L.fin){ ctx.fillStyle = W; ctx.fillRect(0, 0, VW, VH); }
  if(L.atStop > GD_T.chevron && (frame >> 4) & 1){ const x = (L.ph === 'walk' ? GD_FLOWER.x : GD_MURAL.cx) - cx, y = L.ph === 'walk' ? GD_FLOOR - 32 : GD_MURAL.M.y - 30;   // Down, here (the Terraces' UP, turned)
    ctx.fillStyle = '#c9973a'; ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x - 1, y + 1, 3, 1); ctx.fillRect(x, y + 2, 1, 1);
    if(!TOUCH){ px('DOWN', x - 7, y - 8, '#c9973a'); } }
  drawHeaven();
}
