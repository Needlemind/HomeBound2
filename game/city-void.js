// ═══ The Lost City, chapter 3: THE INNER VOID (how it looks; the glide's play: game/city-warren.js) ═══
// The owner's: the longest glide of all, graceful, beautiful even, taking in the scenery, with real depth and
// parallax. The city's heart, hollow: a round void, its far side tier on tier of their windows and countless lights;
// great spires hanging from the dark above, bridges strung between them; pillars rising from the depths; near, dark
// chains and a broken rib of their stone passing in front of him. Three columns of the city's warm air rise through it
// (amber: the only warm light in the city), motes streaming up in them, carrying him. Far off, a few of the watchers'
// kind drift up in the light.
// Each layer is a picture baked once (at the level's bake), softened and hazed for its depth, and drawn moving at its
// own pace with the camera (engine/depth.js's depthK: z 0 his plane; further, slower). Only the warm air and its motes,
// the far jellies, and the twinkling are drawn live.

const LV_A = {x: (LW_VOID.x0 + LW_VOID.x1) / 2, y: 4040};           // the void's middle: each layer's picture is centred on it
const LV_CAM = {x0: 9480 - VW, x1: 12000 - VW, y0: 3740, y1: LC_H - VH};   // where the camera can be while any of it shows
const LV_FOG = [12, 30, 34];                                       // the air between: what the far things fade into
const LV_LAYERS = [                                                 // z: how far beyond his plane; blur, haze: baked in
  {z: 6.5, blur: 0.8, haze: 0.42, paint: lvPaintFar, after: lvFarLights},
  {z: 2.6, blur: 0.6, haze: 0.3, paint: lvPaintSpires},
  {z: 1.1, blur: 0.4, haze: 0.18, paint: lvPaintPillars},
  {z: -0.32, blur: 1.3, haze: 0, paint: lvPaintNear, near: true},
];
const LV_ART = {layers: null};
const lvTeal = a => `rgba(74,224,196,${Math.max(0, a).toFixed(3)})`;
const lvWarm = a => `rgba(255,176,104,${Math.max(0, a).toFixed(3)})`;

// a layer's picture: big enough for every camera position while the void shows, centred on LV_A
function lvSize(z){ const k = depthK(z); return {k, w: Math.ceil((LV_CAM.x1 - LV_CAM.x0) * k + VW + 40), h: Math.ceil((LV_CAM.y1 - LV_CAM.y0) * k + VH + 40)}; }
// where its picture goes on screen for a camera at (cx, cy): its centre is LV_A's place at that depth
function lvOrigin(Lr, cx, cy){ return {x: depthX(LV_A.x, Lr.z, cx) - Lr.w / 2, y: depthY(LV_A.y, Lr.z, cy) - Lr.h / 2}; }

function lvBake(){
  LV_ART.layers = LV_LAYERS.map(o => { const {k, w, h} = lvSize(o.z), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); o.paint(g, w, h, k, o.z);
    if(o.haze){ g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(${LV_FOG},${o.haze})`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; }
    if(o.after) o.after(g, w, h, k);                                                              // (its lights, after the haze: they shine through it)
    let out = c; if(o.blur){ out = document.createElement('canvas'); out.width = w; out.height = h; const q = out.getContext('2d'); q.filter = `blur(${o.blur}px)`; q.drawImage(c, 0, 0); q.filter = 'none'; c.width = c.height = 0; }
    return {...o, k, w, h, c: out}; });
}

// ── the far side: tier on tier of their city (the shaft's own painter, small and far), countless lights ──
function lvPaintFar(g, W, H, k){
  const R = rng(531);
  const col = (y, far, m) => { const lit = 0.45 + 0.55 * Math.min(1, Math.abs(y - 20) / 20); return `rgb(${Math.round((14 + 18 * lit) * m)},${Math.round((22 + 26 * lit) * m)},${Math.round((28 + 30 * lit) * m)})`; };
  const o = {col, lit: () => 0.5, teal: lvTeal};
  // its tiers ring the void: the far side of a round hollow, so each ring bows toward the eye's level at its middle
  // (furthest off there): those above it smile, those below frown. Each tier painted flat in a strip, then laid on
  // in one-pixel columns, each column lifted or dropped by the bow
  const eye = H * 0.5, strip = document.createElement('canvas'); strip.width = W; strip.height = 60; const sg = strip.getContext('2d');
  for(let y = H * 0.04, n = 0; y < H * 1.02; y += 12 + R() * 6 + Math.abs(y - eye) * 0.04, n++){
    sg.clearRect(0, 0, W, 60); lcShaftTier(sg, W, 20, 400 + n, true, o, 0.3 + 0.14 * Math.abs(y - eye) / eye);
    const bow = (y - eye) * 0.55;
    for(let x = 0; x < W; x++){ const u = (x - W / 2) / (W / 2), dy = -bow * (1 - u * u); g.drawImage(strip, x, 0, 1, 60, x, Math.round(y - 20 + dy), 1, 60); } }
  { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(4,8,10,0.75)'); q.addColorStop(0.3, 'rgba(4,8,10,0)'); q.addColorStop(0.75, 'rgba(4,8,10,0)'); q.addColorStop(1, 'rgba(2,4,6,0.85)');
    g.fillStyle = q; g.fillRect(0, 0, W, H); }                                                     // (lost in the dark above and below)
}
function lvFarLights(g, W, H){
  const R = rng(577);
  for(let i = 0; i < 1600; i++){ const x = R() * W, y = H * (0.05 + 0.9 * R()), a = 0.2 + R() * 0.6, warm = R() < 0.1 + 0.25 * (y / H);   // countless lights (warmer, lower)
    g.fillStyle = warm ? lvWarm(a) : lvTeal(a); g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  for(let i = 0; i < 14; i++){ const x = R() * W, y = H * (0.2 + 0.7 * R()), n = 4 + Math.floor(R() * 8), warm = R() < 0.4;   // here and there a lit row of windows
    for(let j = 0; j < n; j++){ g.fillStyle = warm ? lvWarm(0.75) : lvTeal(0.8); g.fillRect(Math.round(x + j * 3), Math.round(y), 1, 2); } }
}
// ── great spires hanging from the dark above, window bands lit, a lamp at each tip; bridges strung between ──
function lvPaintSpires(g, W, H, k){
  const R = rng(733), S = [];
  for(let x = 60 + R() * 60; x < W - 40; x += 150 + R() * 130) S.push({x, w: 22 + R() * 26, tip: H * (0.28 + R() * 0.34)});
  for(let i = 0; i + 1 < S.length; i++) if(R() < 0.7){ const a = S[i], b = S[i + 1], y = Math.min(a.tip, b.tip) * (0.35 + R() * 0.3), sag = 10 + R() * 18;   // a bridge
    g.strokeStyle = '#1a262c'; g.lineWidth = 3; g.beginPath(); g.moveTo(a.x, y); g.quadraticCurveTo((a.x + b.x) / 2, y + sag * 2, b.x, y); g.stroke();
    g.strokeStyle = lvTeal(0.25); g.lineWidth = 1; g.beginPath(); g.moveTo(a.x, y + 2); g.quadraticCurveTo((a.x + b.x) / 2, y + sag * 2 + 2, b.x, y + 2); g.stroke();
    for(let t = 0.1; t < 0.95; t += 0.12){ const bx = a.x + (b.x - a.x) * t, by = y + sag * 2 * 2 * t * (1 - t) + 4; g.fillStyle = lvTeal(0.35 + R() * 0.3); g.fillRect(Math.round(bx), Math.round(by), 1, 1); } }
  for(const s of S){ const half = s.w / 2;
    g.fillStyle = '#121c22'; g.beginPath(); g.moveTo(s.x - half, 0); g.lineTo(s.x + half, 0); g.quadraticCurveTo(s.x + half * 0.7, s.tip * 0.6, s.x + 2, s.tip); g.lineTo(s.x - 2, s.tip); g.quadraticCurveTo(s.x - half * 0.7, s.tip * 0.6, s.x - half, 0); g.fill();
    g.fillStyle = '#1c2a32'; g.beginPath(); g.moveTo(s.x - half, 0); g.lineTo(s.x - half + 3, 0); g.quadraticCurveTo(s.x - half * 0.5, s.tip * 0.6, s.x - 1, s.tip); g.lineTo(s.x - 2, s.tip); g.quadraticCurveTo(s.x - half * 0.7, s.tip * 0.6, s.x - half, 0); g.fill();   // its lit flank
    for(let y = 12 + R() * 10; y < s.tip - 16; y += 14 + R() * 10){ const ww = half * (1 - y / s.tip) * 1.6;      // its window bands
      for(let x = -ww / 2 + 2; x < ww / 2 - 2; x += 4) if(R() < 0.6){ g.fillStyle = lvTeal(0.15 + R() * 0.35); g.fillRect(Math.round(s.x + x), Math.round(y), 2, 2); } }
    const q = g.createRadialGradient(s.x, s.tip + 4, 0, s.x, s.tip + 4, 14); q.addColorStop(0, lvTeal(0.55)); q.addColorStop(1, lvTeal(0)); g.fillStyle = q; g.fillRect(s.x - 14, s.tip - 10, 28, 28);
    g.fillStyle = '#d8fff4'; g.fillRect(Math.round(s.x) - 1, Math.round(s.tip) + 2, 2, 3); }
}
// ── pillars rising from the depths, carved bands, their threads lit; a broken stump or two ──
function lvPaintPillars(g, W, H, k){
  const R = rng(919), S = MAKERS_PALE;
  for(let x = 90 + R() * 80; x < W - 30; x += 260 + R() * 200){ const w = 26 + R() * 16, top = R() < 0.3 ? H * (0.35 + R() * 0.25) : -10, jag = top > 0;
    const q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); q.addColorStop(0, '#1c2830'); q.addColorStop(0.35, '#26343c'); q.addColorStop(1, '#0c1216'); g.fillStyle = q;
    g.beginPath(); g.moveTo(x - w / 2, H); g.lineTo(x - w / 2, top + (jag ? 6 : 0)); if(jag){ for(let i = 0; i <= 6; i++) g.lineTo(x - w / 2 + w * i / 6, top + (i & 1 ? 0 : 7) + R() * 4); } else g.lineTo(x + w / 2, top); g.lineTo(x + w / 2, H); g.fill();
    for(let y = Math.max(top + 20, 20) + R() * 20; y < H - 10; y += 46 + R() * 30){ g.fillStyle = S.shade; g.fillRect(Math.round(x - w / 2 - 2), Math.round(y), Math.round(w + 4), 3); g.fillStyle = S.lit; g.fillRect(Math.round(x - w / 2 - 2), Math.round(y), Math.round(w * 0.4), 1);
      g.fillStyle = lvTeal(0.3 + R() * 0.3); g.fillRect(Math.round(x - w / 2), Math.round(y + 5), Math.round(w), 1); }
    for(let y = Math.max(top + 10, 0); y < H; y += 3) if(R() < 0.5){ g.fillStyle = lvTeal(0.12 + 0.2 * R()); g.fillRect(Math.round(x + w * 0.15), Math.round(y), 1, 2); } }   // its thread
  { const q = g.createLinearGradient(0, H * 0.55, 0, H); q.addColorStop(0, 'rgba(2,4,6,0)'); q.addColorStop(1, 'rgba(2,4,6,0.9)'); g.fillStyle = q; g.fillRect(0, H * 0.55, W, H * 0.45); }   // (down into the dark)
}
// ── near: dark chains hanging, and a broken rib of their stone, passing in front ──
let LV_NEAR_X1 = Infinity;                                        // (its last thing's right edge: past it on screen, the layer's not drawn)
function lvPaintNear(g, W, H, k){
  const R = rng(1201); LV_NEAR_X1 = W * 0.62 + 250;
  for(let x = 200 + R() * 200; x < W - 100; x += 700 + R() * 500){ const len = H * (0.25 + R() * 0.3), sw = Math.sin(R() * 6) * 10;
    for(let y = 0; y < len; y += 7){ const px = x + sw * (y / len) * (y / len);
      g.strokeStyle = '#030507'; g.lineWidth = 3; g.beginPath(); g.ellipse(px, y + 3, (y / 7) & 1 ? 2 : 4, 4, 0, 0, 7); g.stroke(); }
    g.fillStyle = '#030507'; g.beginPath(); g.arc(x + sw, len + 8, 9, 0, 7); g.fill(); LV_NEAR_X1 = Math.max(LV_NEAR_X1, x + Math.abs(sw) + 12); }                                   // a weight at its foot
  { const x = W * 0.62, y = H * 1.02; g.strokeStyle = '#020305'; g.lineWidth = 26; g.beginPath(); g.arc(x, y, 230, Math.PI * 1.08, Math.PI * 1.42); g.stroke(); }   // the broken rib
}

// ── drawn: the sky, the far layers, the warm air (his plane), the near one in front of him ──
function lvShows(cx){ return cx + VW > LW_MOUTH.x0 - 10 && cx < LV_CAM.x1 + 24; }   // (and not past it: the Terraces draw none of it)
// a layer, only the part of it on screen (drawn whole, the near one cost ~13ms a frame at the duct's mouth)
function lvDraw(c, x, y){ const sx = Math.max(0, -x), sy = Math.max(0, -y), w = Math.min(c.width - sx, VW - Math.max(0, x)), h = Math.min(c.height - sy, VH - Math.max(0, y));
  if(w > 0 && h > 0) ctx.drawImage(c, sx, sy, w, h, x + sx, y + sy, w, h); }
function drawLVBack(L, cx, cy){
  const q = ctx.createLinearGradient(0, 0, 0, VH), u = Math.max(0, Math.min(1, (cy - LV_CAM.y0) / (LV_CAM.y1 - LV_CAM.y0)));
  q.addColorStop(0, '#03070a'); q.addColorStop(0.55 - 0.2 * u, '#0a1a1e'); q.addColorStop(1, '#120f10'); ctx.fillStyle = q; ctx.fillRect(0, 0, VW, VH);
  { const g = ctx.createRadialGradient(VW / 2, VH * (1.25 - 0.3 * u), 10, VW / 2, VH * (1.25 - 0.3 * u), 230); g.addColorStop(0, lvWarm(0.16)); g.addColorStop(1, lvWarm(0)); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }   // the warmth, from far below
  if(!LV_ART.layers) return;
  { const yb = depthY(LC_H + 40, 2, cy), g = ctx.createLinearGradient(0, yb - 160, 0, yb); g.addColorStop(0, lvWarm(0)); g.addColorStop(1, lvWarm(0.22));   // the depths' warmth, a band
    ctx.fillStyle = g; ctx.fillRect(0, yb - 160, VW, 160); if(yb < VH){ ctx.fillStyle = lvWarm(0.22); ctx.fillRect(0, yb, VW, VH - yb); } }
  for(const Lr of LV_ART.layers){ if(Lr.near) continue; const o = lvOrigin(Lr, cx, cy); lvDraw(Lr.c, Math.round(o.x), Math.round(o.y));
    if(Lr.z > 6) for(let i = 0; i < 40; i++){ const x = Math.round(o.x + hash2(i, 61) * Lr.w), y = Math.round(o.y + Lr.h * (0.15 + 0.7 * hash2(i, 62)));   // the far lights, twinkling
      if(x < 0 || x >= VW || y < 0 || y >= VH) continue; const a = 0.5 + 0.5 * Math.sin(frame * (0.02 + hash2(i, 63) * 0.04) + i); ctx.fillStyle = lvTeal(0.5 * a); ctx.fillRect(x, y, 1, 1); }
    if(Lr.z > 2 && Lr.z < 3){ lvFall(Lr, cx, cy); lvJellies(Lr, cx, cy); } }
  lcDrawRays(cx, cy, -30);
}
// far off, a few of the watchers' kind drifting up in the warm light (at the spires' depth): a bell, pulsing; its
// trailing threads
function lvJellies(Lr, cx, cy){
  for(let i = 0; i < 5; i++){ const per = 2600 + hash2(i, 71) * 1800, ph = ((frame + hash2(i, 72) * per) % per) / per;
    const wx = LW_VOID.x0 + 150 + hash2(i, 73) * (LW_VOID.x1 - LW_VOID.x0 - 300) + Math.sin(frame * 0.004 + i) * 60, wy = 4520 - ph * 1000;
    const x = Math.round(depthX(wx, Lr.z, cx)), y = Math.round(depthY(wy, Lr.z, cy)); if(x < -8 || x > VW + 8 || y < -8 || y > VH + 12) continue;
    const pulse = (Math.sin(frame * 0.07 + i * 2) + 1) / 2, a = Math.min(1, Math.min(ph, 1 - ph) * 6) * 0.65, w = 4 + Math.round(pulse);
    ctx.globalAlpha = a;
    const x0 = x - (w >> 1);
    for(const t of [1, w >> 1, w - 2]) for(let j = 0; j < 6; j++){ ctx.globalAlpha = a * (1 - j / 7); ctx.fillStyle = '#3ab0a0';   // its threads, trailing
      ctx.fillRect(x0 + t + (j > 2 ? Math.round(Math.sin(frame * 0.05 + t + i) * 0.6) : 0), y + 2 + j, 1, 1); }
    ctx.globalAlpha = a; ctx.fillStyle = '#2f9a8c'; ctx.fillRect(x0, y + 1, w, 1);                                  // its bell: the rim,
    ctx.fillStyle = '#5ee8d0'; ctx.fillRect(x0, y, w, 1); ctx.fillRect(x0 + 1, y - 1, w - 2, 1);                    //  the dome,
    ctx.fillStyle = '#d0fff4'; ctx.fillRect(x0 + 1, y - 1, 2, 1);                                                    //  lit
    lcBloom(x + 0.5, y, 7, 0.3 * a, [74, 224, 196]); ctx.globalAlpha = 1; }
}
// a thread of water, falling the whole height of the void from somewhere above, at the spires' depth: shimmering
function lvFall(Lr, cx, cy){
  const x = Math.round(depthX(10180, Lr.z, cx)); if(x < -4 || x > VW + 4) return;
  for(let y = 0; y < VH; y++){ const s = Math.sin(y * 0.35 - frame * 0.5) + Math.sin(y * 0.13 - frame * 0.27);
    ctx.fillStyle = s > 1 ? 'rgba(220,250,255,0.55)' : 'rgba(140,200,210,0.28)'; ctx.fillRect(x, y, 1, 1); if(s > 1.5) ctx.fillRect(x + 1, y, 1, 1); }
  lcBloom(x + 0.5, VH * 0.8, 18, 0.08, [170, 230, 240]);
}
// the warm air: three columns rising, wavering, motes streaming up in them (his plane: drawn in the world)
function drawLVAir(L){
  if(!lvShows(camX)) return;
  for(const [j, T] of LW_THERM.entries()){ if(T.x + T.w < camX - 30 || T.x > camX + VW + 30) continue;
    const top = camY - 10, bot = camY + VH + 10;
    for(let y = Math.floor(top / 4) * 4; y < bot; y += 4){ const wav = Math.sin(y * 0.03 + frame * 0.03 + j) * 6;
      const g = ctx.createLinearGradient(T.x + wav - 20, 0, T.x + T.w + wav + 20, 0); g.addColorStop(0, lvWarm(0)); g.addColorStop(0.5, lvWarm(0.11)); g.addColorStop(1, lvWarm(0));
      ctx.fillStyle = g; ctx.fillRect(T.x + wav - 20, y, T.w + 40, 4); }
    for(let i = 0; i < 60; i++){ const sp = 0.5 + hash2(i, j + 3) * 0.9, span = 700, yy = 4460 - ((frame * sp + hash2(i, j + 4) * span) % span) - (4460 - span - 3760) * hash2(i, j + 9);
      const x = T.x + hash2(i, j + 5) * T.w + Math.sin(frame * 0.05 + i) * 3; if(yy < top || yy > bot) continue;
      ctx.fillStyle = i % 5 ? lvWarm(0.35 + 0.3 * hash2(i, j + 6)) : 'rgba(255,240,220,0.7)'; ctx.fillRect(Math.round(x), Math.round(yy), 1, i % 7 ? 1 : 2); }
    lcBloom(T.x + T.w / 2, camY + VH * 0.5, 80, 0.08, [255, 176, 104]); }
}
// the near layer, in front of him (in screen space)
function drawLVNear(L){
  if(!LV_ART.layers || !lvShows(camX)) return;
  const Lr = LV_ART.layers.find(l => l.near), o = lvOrigin(Lr, ...camPixels());
  if(o.x + LV_NEAR_X1 < 0) return;                                                           // (all of it gone by, west: nothing to draw)
  const [cx, cy] = camPixels(); ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = 0.92; lvDraw(Lr.c, Math.round(o.x), Math.round(o.y)); ctx.restore();
}
