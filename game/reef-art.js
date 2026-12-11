// ═══ The Reef: how it looks, shared by its four levels (each level's own touches are in its art file) ═══
// DESIGN.md, The Reef. Where the Shallows were bright and friendly, the Reef is angry: crags of coral rock, dark red
// to burnt orange, bristling with sharp staghorn spikes, rooted in a sea bed of grey silt, open water between; under
// a sky of dark-bellied clouds (level 4 of the Shallows left him under it, and the same sky goes on). Under the water
// it darkens fast with depth: leaden green at the surface, blue-black below. Each level goes deeper.
//   reefCragImg(seed, W, H)    a crag of coral rock with spikes, painted once (level 4's reef, moved here)
//   reefBanks()                the heavy cloud banks (level 4's, moved here)
//   buildReefTerrain(L)        the level's ground, painted once: 'crag' (coral rock: pitted, lit on top, ink-edged, spikes
//                              off its shoulders and faces, never where he walks), 'sand' (silt), 'stone' (the makers')
//   drawReefSky(cx, cy, L)     the storm sky over the surface, the veiled sun, far crags breaking the sea
//   reefWater(L, o)            the water's depth and life, through L.waterLook.back/front: colour by depth, far crags in the
//                              haze, the surface from below, veiled shafts, marine snow drifting with the tide (o.drift())

let REEF_BANKS = null;
function reefBanks(){                                          // heavy cloud banks, grey, painted once (soft, no outline)
  if(REEF_BANKS) return REEF_BANKS;
  const NZ = noise2(77, 64);
  return REEF_BANKS = [0, 1, 2, 3].map(k => { const W = 360, H = 84, T = new Pix(W, H);   // (the owner's: more ominous) heavy, dark-bellied, a thin lit rim
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
      const env = Math.sin(Math.PI * x / (W - 1)) ** 0.5;                                       // thinning to nothing at either end
      const top = H * 0.45 - env * (22 + NZ(x * 0.035, k * 7) * 16 + Math.sin(x * 0.07 + k) * 5);   // billowing on top
      const bot = H * 0.45 + env * (12 + NZ(x * 0.05 + 40, k * 5) * 16 + (NZ(x * 0.11, k * 3 + 1) - 0.5) * 8);   // ragged underneath, sagging
      if(y < top || y > bot) continue;
      const u = (y - top) / (bot - top + 1), t = (u < 0.06 ? 0.85 : 0.55 - u * 0.55) + NZ(x * 0.08, y * 0.1 + k) * 0.18;
      T.set(x, y, shBand(['#14181f', '#1e232b', '#2a3038', '#384048', '#4a525a', '#646c72'], t)); }
    return T.done(); });
}

const REEF_CORAL_PAL = ['#2a0a10', '#4e1418', '#7a2420', '#a43a28', '#cc5a34', '#ee8a58'];
const REEF_CRAG_PAL = ['#14070e', '#220c16', '#341420', '#4a1e28', '#5e2a30', '#74383a'];
const REEF_CORALS = {}, REEF_CRAG_PAD = 24;
function reefCragImg(seed, W, H){
  const key = seed + ':' + W + ':' + H; if(REEF_CORALS[key]) return REEF_CORALS[key];
  // (painted on a canvas padded by REEF_CRAG_PAD on the sides and top, so no spike is cut off by its edges)
  const P = REEF_CRAG_PAD, CW = W + 2 * P, CH = H + P;
  const R = rng(seed), NZ = noise2(seed, 64), M = new Float32Array(CW * CH).fill(-9), K = new Uint8Array(CW * CH);   // K: 1 crag, 2 spike
  const body = x => { const u = x / (W - 1), dome = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2));           // the crag's top, lumpy
    return H - (H * 0.55) * dome - (NZ(x * 0.12, 3) - 0.5) * 12 * dome - (NZ(x * 0.4, 9) - 0.5) * 4; };
  for(let x = 0; x < W; x++) for(let y = Math.max(0, Math.floor(body(x))); y < H; y++){ const i = (y + P) * CW + x + P; K[i] = 1; M[i] = 0.55 - (y - body(x)) / H * 0.8 + (NZ(x * 0.2, y * 0.2) - 0.5) * 0.4; }
  const segs = [], tips = [];
  const grow = (x, y, a, len, th, n) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; segs.push([x, y, x2, y2, th, Math.max(0.5, th * 0.6)]);
    if(n > 0){ const k = 1 + (R() < 0.6 ? 1 : 0); for(let j = 0; j < k; j++) grow(x2, y2, a + (j ? 1 : -1) * (0.35 + R() * 0.5), len * (0.55 + R() * 0.25), th * 0.62, n - 1); }
    else tips.push([x2, y2, a]); };
  const n = Math.max(3, Math.round(W / 6));                    // (the owner's: angry, not dense) fewer spikes, each one sharp
  for(let i = 0; i < n; i++){ const x = W * 0.15 + R() * W * 0.7, y = body(x) + 2, out = (x / W - 0.5) * 1.1;   // (kept off the edges: a spike leaning out was cut off by them)   // spikes off the top, leaning out at its shoulders
    grow(x, y, -Math.PI / 2 + out + (R() - 0.5) * 0.7, Math.min((y + REEF_CRAG_PAD - 4) / 2.2, 8 + R() * H * 0.24), 1.8 + R() * 1.5, R() < 0.55 ? 2 : 1); }
  for(const [x1, y1, x2, y2, t1, t2] of segs){ const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    for(let s = 0; s <= L; s += 0.5){ const u = s / L, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u, r = t1 + (t2 - t1) * u, c = Math.ceil(r);
      for(let dy = -c; dy <= c; dy++) for(let dx = -c; dx <= c; dx++){ if(dx * dx + dy * dy > r * r + 0.3) continue;
        const px = Math.round(x + dx) + P, py = Math.round(y + dy) + P; if(px < 0 || py < 0 || px >= CW || py >= CH) continue;
        const v = -((dx * nx + dy * ny) / (r + 0.01)) * 0.45 + 0.4 + u * 0.35; const i = py * CW + px;
        if(K[i] !== 2 || v > M[i]){ M[i] = v; K[i] = 2; } } } }
  for(const [x, y, a] of tips) for(let k = 1; k <= 2; k++){ const px = Math.round(x + Math.cos(a) * k) + P, py = Math.round(y + Math.sin(a) * k) + P; if(px >= 0 && py >= 0 && px < CW && py < CH){ K[py * CW + px] = 2; M[py * CW + px] = 1.2; } }   // the points
  const T = new Pix(CW, CH), at = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH ? K[y * CW + x] : 0;
  for(let y = 0; y < CH; y++) for(let x = 0; x < CW; x++){ const k = K[y * CW + x], v = M[y * CW + x];
    if(k === 2) T.set(x, y, v > 1.1 ? '#ffc08a' : shBand(REEF_CORAL_PAL, 0.1 + v * 0.8 + (hash2(x * 3, y + seed) - 0.5) * 0.1));
    else if(k === 1){ const pit = hash2(x * 7, y * 3 + seed) < 0.07;                        // the crag: dark, pitted, its top lit
      T.set(x, y, pit ? REEF_CRAG_PAL[0] : shBand(REEF_CRAG_PAL, v + (at(x, y - 1) ? 0 : 0.35))); }
    else if(at(x - 1, y) || at(x + 1, y) || at(x, y - 1)) T.set(x, y, '#0c0206'); }      // the ink edge
  return REEF_CORALS[key] = T.done();
}

// ── the ground ──
const REEF_SILT = ['#141b20', '#1a2329', '#212c32', '#29363c', '#324148', '#3e4f56', '#4c5e64'];
const REEF_STONE = ['#22262c', '#2e333a', '#3c424a', '#4c535c', '#5e666e', '#727a82'];
const REEF_INK = '#0c0206';
function buildReefTerrain(L){
  const W = L.w, H = L.h, T = new Pix(W, H), N = noise2(61, 256), R = rng(L.seed || 5);
  const occ = new Uint8Array(W * H);                         // 1 crag, 2 sand, 3 stone (later solids win)
  const code = {crag: 1, sand: 2, stone: 3};
  for(const s of L.solids){ const c = code[s.mat]; if(!c) continue;
    for(let y = Math.max(0, s.y); y < Math.min(H, s.y + s.h); y++) for(let x = Math.max(0, s.x); x < Math.min(W, s.x + s.w); x++) occ[y * W + x] = c; }
  const at = (x, y) => x < 0 || x >= W || y >= H ? 1 : y < 0 ? 0 : occ[y * W + x];
  const ground = new Int16Array(W).fill(H);                  // the silt's top at each x (crag stands in it: buried below)
  for(const s of L.solids) if(s.mat === 'sand') for(let x = Math.max(0, s.x); x < Math.min(W, s.x + s.w); x++) ground[x] = Math.min(ground[x], s.y);
  const wl = L.water || -99;
  // the crag's outline worn (drawn only: what he stands on stays square): convex corners rounded, the side faces
  // notched a pixel or two, so the tiers read as rock rather than boxes. Tops are left alone: he walks there
  const cut = [];
  for(let y = 1; y < H - 1; y++) for(let x = 1; x < W - 1; x++){ if(occ[y * W + x] !== 1) continue;
    const o = (dx, dy) => occ[(y + dy) * W + x + dx] === 0;
    for(const sx of [-1, 1]) if(o(sx, 0) && o(0, -1) && o(sx, -1))           // an upper corner
      for(let j = 0; j < 3; j++) for(let i = 0; i < 3 - j; i++) cut.push((y + j) * W + x - sx * i);
    if(o(-1, 0) !== o(1, 0) && !o(0, -1) && !o(0, -2)){ const sx = o(-1, 0) ? 1 : -1, n = hash2(x, (y / 3) | 0) < 0.3 ? (hash2(y, x) < 0.4 ? 2 : 1) : 0;
      for(let i = 0; i < n; i++) cut.push(y * W + x + sx * i); } }
  for(const i of cut) if(occ[i] === 1) occ[i] = 0;
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const k = occ[y * W + x]; if(!k) continue;
    if(k === 2){                                             // silt: rippled, darker down, shells and pebbles on top
      const d = y - ground[x], rip = Math.sin(x * 0.35 + N(x * 0.05, 2) * 4) * 0.5;
      let t = 0.62 - Math.min(0.5, d * 0.02) + (N(x * 0.1, y * 0.13) - 0.5) * 0.18 + (d < 2 ? 0.16 + rip * 0.12 : 0);
      if(at(x, y - 1) === 1 && d > 0) t -= 0.15;
      T.set(x, y, shBand(REEF_SILT, t));
      if(d === 0 && hash2(x, 41) < 0.03) T.set(x, y, hash2(x, 42) < 0.5 ? '#8a8478' : '#b8a090');
      continue; }
    if(k === 3){                                             // the makers' cut stone: blocks, a lit edge, worn
      const bx = x >> 3, by = y >> 3, mort = (y & 7) === 0 || ((x + (by & 1) * 4) & 7) === 0;
      let t = 0.5 + (hash2(bx + (by & 1), by) - 0.5) * 0.25 + (N(x * 0.2, y * 0.2) - 0.5) * 0.12 - (mort ? 0.3 : 0);
      if(!at(x, y - 1)) t += 0.35; if(!at(x - 1, y)) t += 0.15; if(!at(x + 1, y)) t -= 0.15;
      T.set(x, y, shBand(REEF_STONE, t)); continue; }
    // the crag: dark coral rock, pitted, its top lit, faces open to the water lit from the upper left
    if(y > ground[x] + 1) { T.set(x, y, shBand(REEF_SILT, 0.2)); continue; }   // (buried in the silt)
    let up = 0; while(up < 6 && at(x, y - up - 1)) up++;
    let lf = 0; while(lf < 4 && at(x - lf - 1, y)) lf++;
    let rt = 0; while(rt < 4 && at(x + rt + 1, y)) rt++;
    let t = 0.42 + (N(x * 0.09, y * 0.09) - 0.5) * 0.5 + (N(x * 0.3, y * 0.3) - 0.5) * 0.18;
    if(up < 2) t += 0.5 - up * 0.2; else if(up < 5) t += 0.12;
    if(lf < 1) t += 0.15; if(rt < 2) t -= 0.18;
    let fl = 0; while(fl < 14 && at(x - fl - 1, y)) fl++;                     // deep in the rock it darkens (the faces
    let fr = 0; while(fr < 14 && at(x + fr + 1, y)) fr++;                     // catch the light, the core doesn't)
    const deep = Math.min(fl, fr, up + 2);
    t -= Math.max(0, deep - 4) * 0.035;
    const strata = Math.sin(y * 0.42 + N(x * 0.04, y * 0.02) * 5);            // the layers it grew in, and its cracks
    if(strata > 0.93 && up > 3) t -= 0.3; else if(strata < -0.6) t += 0.06;
    if(hash2((x / 2) | 0, (y / 9) | 0) < 0.025 && up > 4) t -= 0.35;
    if(y < wl && y > wl - 4) t -= 0.25;                      // the wet line
    const pit = hash2(x * 7, y * 3) < 0.06 && up > 1;
    T.set(x, y, pit ? REEF_CRAG_PAL[0] : shBand(REEF_CRAG_PAL, t));
    if(up === 0 && hash2(x, y * 5) < 0.18) T.set(x, y, hash2(x, y) < 0.5 ? '#a43a28' : '#7a2420');   // coralline crust on its tops
  }
  // the ink edge round every crag and stone, where it meets open water
  for(let y = 1; y < H; y++) for(let x = 1; x < W - 1; x++){ if(occ[y * W + x]) continue;
    const n = occ[y * W + x - 1] || occ[y * W + x + 1] || (y + 1 < H && occ[(y + 1) * W + x]) || occ[(y - 1) * W + x];
    if(n === 1 || n === 3) T.set(x, y, REEF_INK); }
  // spikes: staghorn growing off the crags' shoulders and faces, leaning out and up, never on a top he walks on
  const grow = (x, y, a, len, th, n) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    for(let s = 0; s <= len; s += 0.5){ const u = s / len, px = x + (x2 - x) * u, py = y + (y2 - y) * u, r = th * (1 - u * 0.5);
      for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){ if(dx * dx + dy * dy > r * r + 0.3) continue;
        const qx = Math.round(px + dx), qy = Math.round(py + dy); if(at(qx, qy)) continue;
        T.set(qx, qy, shBand(REEF_CORAL_PAL, 0.25 + u * 0.6 + (dx < 0 ? 0.15 : -0.1))); } }
    const tx = Math.round(x2), ty = Math.round(y2); if(!at(tx, ty)) T.set(tx, ty, '#ffc08a');
    if(n > 0) for(const s of [-1, 1]) if(R() < 0.7) grow(x2, y2, a + s * (0.4 + R() * 0.4), len * 0.6, th * 0.65, n - 1); };
  for(let x = 1; x < W - 1; x++) for(let y = 1; y < H - 1; y++){ if(occ[y * W + x] !== 1 || y > ground[x] - 2) continue;
    const openL = !at(x - 1, y), openR = !at(x + 1, y), openU = !at(x, y - 1);
    if(!(openL || openR)) continue;
    if(openU && hash2(x, y) > 0.5) continue;                 // (a corner: only some)
    if(y > wl + 4 && L.spikesUnder === false) continue;
    if(hash2(x * 13, y * 7) < 0.045){ const side = openL ? -1 : 1, a = -Math.PI / 2 + side * (0.5 + R() * 0.6);
      grow(x + side, y, a, 4 + R() * 7, 1.4 + R() * 0.6, R() < 0.5 ? 2 : 1); } }
  return T.done();
}

// ── the sky over the surface: storm ──
let REEF_FAR = null;
function reefFarCrags(){                                      // far crags breaking the sea, in two rows of haze, painted once
  if(REEF_FAR) return REEF_FAR;
  return REEF_FAR = [[71, 640, 30, '#262a32', '#30343c'], [83, 720, 46, '#1c2028', '#262a32']].map(([seed, w, hmax, col, lit]) => {
    const X = new Pix(w, hmax + 4), NZ = noise2(seed, w), R = rng(seed);
    const crags = []; for(let x = 20; x < w - 30; x += 40 + Math.floor(R() * 90)) crags.push([x, 14 + R() * 26, (0.4 + R() * 0.6) * hmax]);
    for(let x = 0; x < w; x++){ let top = hmax + 4;
      for(const [cx, hw, h] of crags){ const u = (x - cx) / hw; if(Math.abs(u) < 1) top = Math.min(top, Math.round(hmax + 4 - h * Math.sqrt(1 - u * u) - (NZ(x * 0.2, 1) - 0.5) * 6)); }
      for(let y = Math.max(0, top); y < hmax + 4; y++) X.wset(x, y, y === top ? lit : col);
      if(top < hmax && hash2(x, seed) < 0.12) for(let k = 1; k < 2 + Math.floor(hash2(x, seed + 1) * 5); k++) X.wset(x, top - k, col); }   // spikes on them
    return X.done(); });
}
// the Reef's depths (engine/depth.js): what each of its layers is, for blur and haze. Their pace with the camera is
// still each layer's own (set when they were painted); these say how far off they look
const REEF_Z = {sky: 7, haze: 1.2, near: -0.2,              // (haze: where the vista looks, the far reef as a whole)
  banks: [0, 1, 2, 3].map(k => 1 / (0.04 + k * 0.02) - 1), far: [0, 1].map(k => 1 / (0.12 + k * 0.1) - 1), hazeRows: [1 / 0.3 - 1, 1 / 0.55 - 1]};   // each row by its pace
const REEF_MIST = {foot: 0.6, pow: 1.5};                     // the far crags sink into the murk at the horizon
function drawReefSky(cx, cy, L){
  const wy = Math.round((L.water || 0) - cy); if(wy <= 0) return;
  const gr = ctx.createLinearGradient(0, wy - 140, 0, wy); gr.addColorStop(0, '#14181e'); gr.addColorStop(0.6, '#2a3038'); gr.addColorStop(1, '#4a525a');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, wy);
  { const sx = Math.round(230 - cx * 0.01), sy = wy - 92, sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 30);   // the sun, veiled
    sg.addColorStop(0, 'rgba(150,158,166,0.6)'); sg.addColorStop(1, 'rgba(150,158,166,0)'); ctx.fillStyle = sg; ctx.fillRect(sx - 30, sy - 30, 60, 60); }
  depthWarm('reef-sky', () => [...reefBanks().map((cv, k) => [cv, REEF_Z.banks[k]]), ...reefFarCrags().map((cv, k) => [cv, REEF_Z.far[k], {wrapX: true, mist: REEF_MIST}])]);
  reefBanks().forEach((cv, k) => depthLayer(REEF_Z.banks[k], () => {   // the clouds and the far crags: far off, out of focus (engine/depth.js: baked)
    const span = VW + cv.width, x = ((k * 150 - cx * (0.04 + k * 0.02) + frame * 0.02 * (k + 1)) % span + span) % span - cv.width;
    depthDraw(cv, Math.round(x), Math.round(wy - 150 + k * 22)); }, {baked: true}));
  reefFarCrags().forEach((cv, k) => depthLayer(REEF_Z.far[k], () => { const kx = 0.12 + k * 0.1, x = ((-cx * kx) % cv.width + cv.width) % cv.width - cv.width;
    for(let r = 0; x + r * cv.width < VW; r++) depthDraw(cv, Math.round(x + r * cv.width), wy - cv.height + 2); }, {baked: true, wrapX: true, mist: REEF_MIST}));
  ctx.fillStyle = '#3a4248'; ctx.fillRect(0, wy - 2, VW, 2);   // the sea at the horizon, leaden
}

// ── under the water ──
// lights on the far reef (o.lights): anemones glowing in the haze, a few to a row. Small and faint while the focus
// is where it should be; when it's pulled away (a vista), each swells to a soft disc the size of the row's blur, a
// little brighter at its rim: the out-of-focus lights that make the in-focus thing read as in focus
const REEF_LIGHT_COLS = ['#7affe0', '#ffb070', '#9ad0ff', '#ff8a6a'];
function reefLights(Hz, i, cx, wy, bed, L){
  const w = Hz.cv.width, fy = Math.round(wy + (bed - L.water) * (Hz.k < 0.4 ? 0.8 : 0.95)), z = REEF_Z.hazeRows[i];
  const b = depthBlur(z), x0 = ((-cx * Hz.k) % w + w) % w - w, n = 7 + i * 3;
  const r = Math.max(0.6, b * 0.9), a = Math.min(0.55, 0.9 / (1 + r * 0.35)) * (i ? 1 : 0.7);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(let k = 0; k < n; k++){ const lx = hash2(k, 31 + i) * w, ly = fy - 6 - hash2(k, 47 + i) * Hz.cv.height * 0.45;
    const tw = 0.75 + 0.25 * Math.sin(frame * 0.02 + k * 1.7), col = REEF_LIGHT_COLS[k % REEF_LIGHT_COLS.length];
    for(let rep = 0; rep < 3; rep++){ const x = x0 + rep * w + lx; if(x < -r - 2 || x > VW + r + 2) continue;
      ctx.globalAlpha = a * tw; ctx.fillStyle = col;
      if(r < 1.2){ ctx.fillRect(Math.round(x), Math.round(ly), 1, 1); continue; }
      ctx.beginPath(); ctx.arc(x, ly, r, 0, 7); ctx.fill();
      ctx.globalAlpha = a * tw * 0.5; ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.5, r * 0.12); ctx.stroke(); } }
  ctx.restore();
}
function reefWater(L, o = {}){
  const span = o.span || 200, cols = [];
  for(let d = 0; d <= span; d++) cols.push('#' + shGrad([[0, '#3e5452'], [0.15, '#24383c'], [0.45, '#13222a'], [1, '#060c12']], d / span).map(v => v.toString(16).padStart(2, '0')).join(''));
  const haze = [[97, 560, 120, '#1a2a30'], [113, 700, 150, '#122026']].map(([seed, w, h, col]) => {   // far crags in the haze, rising off the bed
    const X = new Pix(w, h), NZ = noise2(seed, w), R = rng(seed), crags = [];
    for(let x = 10; x < w - 20; x += 60 + Math.floor(R() * 110)) crags.push([x, 16 + R() * 30, (0.35 + R() * 0.6) * h]);
    for(let x = 0; x < w; x++){ let top = h;
      for(const [cx, hw, hh] of crags){ const u = (x - cx) / hw; if(Math.abs(u) < 1) top = Math.min(top, Math.round(h - hh * Math.pow(1 - u * u, 0.35) - (NZ(x * 0.15, 2) - 0.5) * 8)); }
      for(let y = Math.max(0, top); y < h; y++) X.wset(x, y, col);
      if(top < h - 4 && hash2(x, seed) < 0.1) for(let k = 1; k < 2 + Math.floor(hash2(x, seed + 3) * 6); k++) X.wset(x, top - k, col); }
    return {cv: X.done(), k: seed === 97 ? 0.3 : 0.55, col}; });
  const W = L.waterLook, bed = L.bed || L.water + 120, warmKey = 'reef-haze-' + (reefWater.n = (reefWater.n || 0) + 1);
  W.back = (cx, cy, x0, x1, wy) => {
    for(let y = Math.max(0, wy + 1); y < VH; y++){ ctx.fillStyle = cols[Math.min(span, y - wy)]; ctx.fillRect(x0, y, x1 - x0, 1); }
    depthWarm(warmKey, () => haze.map((Hz, i) => [Hz.cv, REEF_Z.hazeRows[i], {wrapX: true, fillBelow: Hz.col}]));
    haze.forEach((Hz, i) => depthLayer(REEF_Z.hazeRows[i], () => {   // the crags in the haze: further off than he is, softened (baked)
      const fy = Math.round(wy + (bed - L.water) * (Hz.k < 0.4 ? 0.8 : 0.95)), x = ((-cx * Hz.k) % Hz.cv.width + Hz.cv.width) % Hz.cv.width - Hz.cv.width;
      for(let r = 0; x + r * Hz.cv.width < VW; r++) depthDraw(Hz.cv, Math.round(x + r * Hz.cv.width), fy - Hz.cv.height);
      ctx.fillStyle = Hz.col; ctx.fillRect(x0, fy, x1 - x0, VH); }, {baked: true, wrapX: true, fillBelow: Hz.col}));
    if(o.lights) haze.forEach((Hz, i) => reefLights(Hz, i, cx, wy, bed, L));
  };
  const snow = Array.from({length: 34}, (_, i) => ({x: hash2(i, 3) * 400, y: hash2(i, 7) * 220, k: 0.6 + hash2(i, 9) * 0.6, s: 0.04 + hash2(i, 11) * 0.06}));
  W.front = (cx, cy, x0, x1, wy) => {
    for(let y = Math.max(wy + 2, 0); y < VH; y += 2){ const d = y - wy, a = Math.min(0.42, Math.max(0, (d - 20) / 150 * 0.42));   // darker fast with depth
      if(a > 0){ ctx.fillStyle = `rgba(4,10,20,${(Math.round(a * 25) / 25).toFixed(2)})`; ctx.fillRect(x0, y, x1 - x0, 2); } }
    if(wy > -4) for(let x = x0; x < x1; x++){ const s = Math.sin((x + cx) * 0.17 + frame * 0.05) + Math.sin((x + cx) * 0.07 - frame * 0.03);   // the surface from below: dull, under cloud
      if(s > 0.7){ ctx.fillStyle = s > 1.5 ? 'rgba(200,215,215,0.4)' : 'rgba(150,170,170,0.22)'; ctx.fillRect(x, wy + 1 + (s > 1.5 ? 1 : 0), 1, 1); } }
    for(let i = 0; i < 3; i++){                                                // shafts of light, veiled: faint, grey
      const base = ((i * 151 + 60 - cx * 0.8 + Math.sin(frame * 0.003 + i * 2) * 10) % 460 + 460) % 460 - 70, w = 6 + (i * 5) % 7;
      const fl = 0.5 + 0.5 * Math.sin(frame * 0.011 + i * 1.7);
      for(let y = Math.max(wy + 2, 0); y < Math.min(VH, wy + 150); y += 2){ const d = y - wy, a = 0.06 * fl * (1 - d / 150);
        if(a <= 0.005) continue; ctx.fillStyle = `rgba(170,190,190,${a.toFixed(3)})`; ctx.fillRect(Math.round(base + d * 0.25), y, w, 2); } }
    const dr = o.drift ? o.drift() : 0;                                        // marine snow, pushed by the tide
    const bo = typeof depthBoost === 'function' ? depthBoost() : 1;           // (a vista softening the near: the
    for(const f of snow){ f.x += dr * f.k * 0.8; const x = ((f.x - cx * f.k) % 400 + 400) % 400 - 40, y = ((f.y + frame * f.s - cy * f.k) % 220 + 220) % 220 - 10;   // near flakes swell into blurs)
      if(y < wy + 3) continue;
      if(f.k > 1 && bo > 1.2){ const r = 0.5 + (bo - 1) * 0.45 * (f.k - 0.6), a = 0.5 / (1 + (bo - 1) * 0.5);
        ctx.fillStyle = `rgba(200,210,200,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); continue; }
      ctx.fillStyle = f.k > 1 ? 'rgba(200,210,200,0.5)' : 'rgba(170,185,180,0.32)'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
  };
}
