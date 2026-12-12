// ═══ The Reef, level 2: how it looks (its shapes and play: game/reef2.js) ═══
// Inside the reef, the makers' rooms: their dark stone in panels, old and run down (cracked, stained, dust thick on
// every floor, their bands of light dead), cut stone where the rock meets the rooms, crag rock beyond. The dark is the
// design: the dark room almost black, the stair in grey daylight from cracks above, the puzzle room dim. Then out,
// up on the reef's crown, the Crags' sky with the sun breaking through it; the mural; the ridge east to the cliff top,
// the drop off it (painted on down past the level's foot), and the dark sea.
//   r2Terrain()               the level painted once (the rooms' back walls, cut stone, crag rock, the crown)
//   drawR2Sky / drawR2Terrain the sky (the Crags', and the sun breaking through); the terrain, the pit under the crown
//   drawR2World / drawR2Front the puddle, the coral's rock, the doors, the blocks, the stone and pad, the mural; reaches
//   drawR2Dark / drawR2Glow   the dark (a map of each space's dark, softened, with her light and the others cut out of
//                             it), and what glows through it (her, the coral, daylight, the stone, the egg)
//   drawR2Overlay             the fade up from black, the sonar's ping, and the water swallowing her glow

const R2_BACK = ['#05080b', '#090e12', '#0e151a', '#141d23', '#1a252c', '#212e35'];      // the makers' dark stone (her doors')
const R2_CUT = ['#1c1a20', '#2a272e', '#38343c', '#46424a', '#56525a', '#6a6670'];       // cut stone, where rock meets room
const R2_ROCK = ['#0c0508', '#160a0e', '#211016', '#2e181e', '#3e2226', '#542e2e', '#6a3c36'];   // crag rock
const R2_DUST = ['#2a2624', '#36302c', '#443c36'];
let R2_TERRAIN = null, R2_DARK = null;
const R2_LIFE = {motes: []};

// which space a point is in (for the walls and the dark): A the dark room, S the stair, C the passage, D the room,
// U above (the upper passage and the ramp), N the crawl space, O outside (the crown, the sky)
function r2Space(x, y){
  if(x < R2_TOP.x1 && y < R2_TOP.ground) return 'O';
  if(x >= R2_TOP.x1 && y < r2RidgeY(x)) return 'O';
  if(x >= R2_STRIP.x0 && !r2CliffRock(x, y)) return 'O';
  if(x >= R2_RAMP.x0 && x < R2_TOP.x1 && y < r2RampY(x)) return 'O';
  if(x >= R2_TOP.x1 && x < R2_RAMP.x1 && y < r2RampY(x) && y >= r2RampY(x) - R2_RAMP.head) return 'U';
  if(x >= R2_UP.x0 && x < R2_D.x0 && y >= R2_UP.roof && y < R2_UP.floor) return 'U';
  if(y >= R2_A.top && x < R2_A.x1 + 12 && y < R2_POOL.bot) return 'A';
  if(x >= R2_STAIR.x0 && x < R2_STAIR.x1 && y > 200 + R2_OY) return 'S';
  if(x >= R2_C.x0 && x < R2_D.x0 && y >= R2_C.roof) return 'C';
  if(x >= R2_NOOK.x0) return 'N';
  return 'D';
}

function r2Terrain(){
  const W = R2.w, H = R2.h, T = new Pix(W, H), N = noise2(83, 256);
  const open = new Uint8Array(W * H);
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) open[y * W + x] = r2Open(x, y) ? (r2Space(x, y) === 'O' ? 2 : 1) : 0;   // 1 a room, 2 outside
  const at = (x, y) => x < 0 || x >= W || y < 0 || y >= H ? 0 : open[y * W + x];
  // how far each bit of rock is from a room (cut stone near one; crag rock beyond), and from outside
  const dIn = new Uint8Array(W * H).fill(9), dOut = new Uint8Array(W * H).fill(9);
  for(let i = 0; i < W * H; i++){ if(open[i] === 1) dIn[i] = 0; if(open[i] === 2) dOut[i] = 0; }
  for(const D of [dIn, dOut]) for(let pass = 0; pass < 8; pass++) for(let y = 1; y < H - 1; y++) for(let x = 1; x < W - 1; x++){ const i = y * W + x;
    if(open[i]) continue; const m = Math.min(D[i - 1], D[i + 1], D[i - W], D[i + W]) + 1; if(m < D[i]) D[i] = m; }
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    const i = y * W + x, o = open[i], n = N(x * 0.07, y * 0.07), f = N(x * 0.25, y * 0.25);
    if(o === 2) continue;                                                             // the sky: clear
    if(o === 1){                                                                      // a room's back wall: the makers' dark stone
      const sp = r2Space(x, y), big = sp === 'D', pw = big ? 24 : 16, ph = big ? 30 : 24;
      const seam = x % pw === 0 || (y + (Math.floor(x / pw) & 1) * 9) % ph === 0;
      let t = 0.42 + (n - 0.5) * 0.3 + (f - 0.5) * 0.1 - (seam ? 0.22 : 0) + (sp === 'A' ? -0.06 : 0);
      if(big && N(x * 0.02 + 9, y * 0.03) > 0.68){ T.set(x, y, shBand(R2_ROCK, 0.3 + (f - 0.5) * 0.4)); continue; }   // collapsed: the crag rock behind
      if(hash2(x >> 1, y >> 2) < 0.018) t -= 0.3;                                    // pitted
      T.set(x, y, shBand(R2_BACK, t));
      if(hash2(x, y * 7) < 0.004) T.set(x, y, '#2c3438');
      continue; }
    // rock
    const dI = dIn[i], dO = dOut[i];
    if(dO <= 6 && dO < dI){                                                           // outside: crag rock, top lit, ink-edged
      const top = at(x, y - 1) === 2, up = at(x, y - 2) === 2;
      let t = 0.45 + (n - 0.5) * 0.45 + (f - 0.5) * 0.2 + (top ? 0.4 : up ? 0.2 : 0) - dO * 0.04;
      T.set(x, y, top ? '#140608' : shBand(R2_ROCK, t)); if(top && hash2(x, 3) < 0.5) T.set(x, y, shBand(R2_ROCK, 0.85));
      continue; }
    if(dI <= 5){                                                                      // cut stone round the rooms, in courses
      const by = y >> 3, mort = (y & 7) === 0 || ((x + (by & 1) * 6) % 12) === 0;
      let t = 0.45 + (hash2((x + (by & 1) * 6) / 12 | 0, by) - 0.5) * 0.25 + (f - 0.5) * 0.12 - (mort ? 0.25 : 0) - dI * 0.04;
      if(at(x, y - 1) === 1) t += 0.35;                                               // a floor's lit edge
      if(at(x, y + 1) === 1) t -= 0.2;                                                // a roof's underside
      if(hash2(x, y * 3) < 0.04) t -= 0.25;                                           // worn, chipped
      T.set(x, y, shBand(R2_CUT, t));
      if(at(x, y - 1) === 1 && hash2(x, 11) < 0.55) T.set(x, y - 0, shBand(R2_DUST, hash2(x, 12)));   // dust thick on the floors
      continue; }
    T.set(x, y, shBand(R2_ROCK, 0.18 + (n - 0.5) * 0.3 + (f - 0.5) * 0.12));         // deep rock
  }
  // dust heaped on the floors (in the room, over the floor's edge), debris; stains weeping from the roofs
  for(let x = 1; x < W - 1; x++) for(let y = 2; y < H - 1; y++){
    if(open[y * W + x] !== 1 || open[(y + 1) * W + x] !== 0) continue;               // the floor's top
    const h = Math.round(N(x * 0.09, y) * 2.2 + (hash2(x, y) < 0.06 ? 1 : 0)) - 1;
    for(let k = 0; k < h; k++) T.set(x, y - k, shBand(R2_DUST, 0.3 + k * 0.3));
    if(hash2(x, y + 1) < 0.02) T.set(x, y - Math.max(0, h), '#5a524c'); }             // a chip of fallen stone
  for(let x = 1; x < W - 1; x++) for(let y = 1; y < H - 2; y++){
    if(open[y * W + x] !== 1 || open[(y - 1) * W + x] !== 0 || hash2(x, y) > 0.06) continue;   // under a roof
    const n = 3 + Math.floor(hash2(x, y + 3) * 14); for(let k = 0; k < n && open[(y + k) * W + x] === 1; k++) T.set(x, y + k, k === n - 1 ? '#2c3a2c' : 'rgba(30,44,34,1)'); }
  // the crown's coral: spikes off the outside rock's top, never where he walks (the rims, the cliff)
  for(let x = 2; x < W - 2; x++) for(let y = 2; y < H - 2; y++){
    if(open[y * W + x] !== 2 || open[(y + 1) * W + x] !== 0) continue;
    if(x > 60) continue;                                                             // (his ground, the crown and the ridge: clear)
    if(hash2(x, 91) < 0.25){ const n = 2 + Math.floor(hash2(x, 92) * 6), lean = hash2(x, 93) < 0.5 ? -1 : 1;
      for(let k = 1; k <= n; k++) T.set(x + (k > n / 2 ? lean : 0), y + 1 - k, k === n ? '#ee8a58' : k > n - 2 ? '#a43a28' : '#4e1418'); } }
  R2_TERRAIN = T.done();
  // the cliff, from the strip (painted once, down past the level's foot for the dive): the same rock in the level
  const g = R2_TERRAIN.getContext('2d');
  g.drawImage(r2CragPaint(R2_TOP.x1, R2_STRIP.x0 + 8, 0, H, (x, y) => !r2Open(x, y) && y < r2BedY(x) + 40,
    (x, y) => x < R2_STRIP.x0 && (y < r2RidgeY(x) || !r2Open(x, y) && y < r2BedY(x) + 10)), R2_TOP.x1, 0);   // the ridge's crags (to the strip)
  g.drawImage(r2StripPaint(N), R2_STRIP.x0, 0);
  r2DarkMap();
  return R2_TERRAIN;
}

// THE CLIFF, painted as a strip from R2_STRIP.x0 east, from the top of the level down to R2_STRIP.h: its face the crag
// rock outside (top-lit, ink-edged, as the crown's), deep rock behind it; ledges with the crown's coral on them, and the
// birds' white streaked down the face (it's theirs). In the level (r2Terrain copies it in), and run past him in the dive
// THE CRAGS' LOOK on the ridge and the cliff: the rock in [x0, x1) x [y0, y1) (rock(x, y)) handed to the Crags' own
// painter (buildReefTerrain: tiers rounded, strata, top lit, crust, ink, staghorn off the faces), kept where keep(x, y)
// (its skin and what grows off it; deeper, the rock as it was). A canvas the region's size, at (x0, y0)
function r2CragPaint(x0, x1, y0, y1, rock, keep){
  const w = x1 - x0, h = y1 - y0, solids = [];
  for(let i = 0; i < w; i++){ let a = -1;
    for(let j = 0; j <= h; j++){ const r = j < h && rock(x0 + i, y0 + j); if(r && a < 0) a = j; if(!r && a >= 0){ solids.push({x: i, y: a, w: 1, h: j - a, mat: 'crag'}); a = -1; } } }
  const cv = buildReefTerrain({w, h, seed: 23, solids}), g = cv.getContext('2d'), img = g.getImageData(0, 0, w, h), d = img.data;
  for(let j = 0; j < h; j++) for(let i = 0; i < w; i++) if(!keep(x0 + i, y0 + j)) d[(j * w + i) * 4 + 3] = 0;
  g.putImageData(img, 0, 0); return cv;
}
function r2StripPaint(N){
  const S = R2_STRIP, T = new Pix(S.w, S.h), rock = r2CliffRock;
  for(let y = 0; y < S.h; y++){ const fx = r2CliffX(y);
    for(let i = 0; i < S.w; i++){ const x = S.x0 + i; if(!rock(x, y)) continue;
      const n = N(x * 0.07, y * 0.07), f = N(x * 0.25, y * 0.25), dO = Math.min(fx - 1 - x, y - r2RidgeY(x));
      if(dO <= 6){ const top = !rock(x, y - 1), up = !rock(x, y - 2);
        let t = 0.45 + (n - 0.5) * 0.45 + (f - 0.5) * 0.2 + (top ? 0.4 : up ? 0.2 : 0) - dO * 0.04;
        T.set(i, y, top ? '#140608' : shBand(R2_ROCK, t)); if(top && hash2(x, 3) < 0.5) T.set(i, y, shBand(R2_ROCK, 0.85));
        continue; }
      T.set(i, y, shBand(R2_ROCK, 0.18 + (n - 0.5) * 0.3 + (f - 0.5) * 0.12)); }
    // the ledges' coral (not on the cliff top: his)
    if(y > R2_CLIFF.top + 20) for(let i = 0; i < S.w; i++){ const x = S.x0 + i; if(!rock(x, y) || rock(x, y - 1) || hash2(x, 91) > 0.3) continue;
      const n = 2 + Math.floor(hash2(x, 92) * 5); for(let k = 1; k <= n; k++) T.set(i, y - k, k === n ? '#ee8a58' : k > n - 2 ? '#a43a28' : '#4e1418'); } }
  const cv = T.done(), g = cv.getContext('2d'), S2 = R2_STRIP;
  const near = (x, y) => y < r2RidgeY(x) + 12 || x >= r2CliffX(y) - 12;                 // (its skin: by the air)
  g.drawImage(r2CragPaint(S2.x0, S2.x0 + S2.w, 0, S2.h, rock,
    (x, y) => !rock(x, y) || near(x, y)), 0, 0);
  for(let y = R2_CLIFF.top + 20; y < S2.h; y++){ const fx = r2CliffX(y) - 1;           // the birds' white, down the face
    if(hash2(fx, y * 5) < 0.05 + 0.1 * (hash2(0, y >> 4) > 0.7)){ g.fillStyle = hash2(fx, y) < 0.5 ? '#d8d4cc' : '#a8a49c'; g.fillRect(fx - S2.x0, y, 1, 1); } }
  return (R2_STRIP.cv = cv);
}

// THE DARK: each space's darkness (outside, none), painted into a small map (a pixel every 4) and softened, so the
// rock between two spaces takes the dark of the nearer. Three maps: the dark room as it is at first (barely there),
// in the black, and after (her light back, her door open)
const R2_DARK_K = {A0: 0.8, A1: 0.94, A2: 0.84, S: [0.8, 0.6], C: 0.66, D: 0.6, U: 0.5, N: 0.82};
function r2DarkMap(){
  const S = 4, w = Math.ceil(R2.w / S), h = Math.ceil(R2.h / S);
  const make = A => { const v = new Float32Array(w * h).fill(-1);
    for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const x = i * S + 2, y = j * S + 2; if(!r2Open(x, y)) continue;
      const sp = r2Space(x, y), K = R2_DARK_K;
      v[j * w + i] = sp === 'O' ? 0 : sp === 'A' ? A : sp === 'S' ? K.S[0] + (K.S[1] - K.S[0]) * (x - R2_STAIR.x0) / (R2_STAIR.x1 - R2_STAIR.x0)
        : sp === 'C' ? K.C : sp === 'U' ? (x < R2_RAMP.x1 ? K.U * Math.max(0.15, (x - R2_TOP.x1) / (R2_RAMP.x1 - R2_TOP.x1)) : K.U) : sp === 'N' ? K.N : K.D; }
    for(let pass = 0; pass < 40; pass++){ let any = false;                           // the rock: the nearest space's dark
      const nv = v.slice(); for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const k = j * w + i; if(v[k] >= 0) continue;
        let s = 0, n = 0; for(const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const ii = i + di, jj = j + dj; if(ii < 0 || jj < 0 || ii >= w || jj >= h) continue; const q = v[jj * w + ii]; if(q >= 0){ s += q; n++; } }
        if(n){ nv[k] = s / n; any = true; } } v.set(nv); if(!any) break; }
    const P2 = new Pix(w, h); for(let k = 0; k < w * h; k++){ const a = Math.max(0, v[k]); P2.d[k] = (Math.round(a * 255) << 24) | (8 << 16) | (4 << 8) | 2; }
    return P2.done(); };
  R2_DARK = {first: make(R2_DARK_K.A0), black: make(R2_DARK_K.A1), after: make(R2_DARK_K.A2), S};
}
const R2_VEIL = document.createElement('canvas'); R2_VEIL.width = VW; R2_VEIL.height = VH;
function r2Hole(g, x, y, r, a){ if(a <= 0.01 || r <= 1) return; const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(0,0,0,${Math.min(1, a).toFixed(3)})`); gr.addColorStop(0.55, `rgba(0,0,0,${(Math.min(1, a) * 0.6).toFixed(3)})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }

// her light, now: how strong (0-1), and grey or not. Glowing as they crawl out; grey for a beat; out; back as she
// comes round to the coral
function r2HerLight(L){
  if(r2Diving(L)) return {k: 0, grey: false};
  const W = L.wake; let k = 1;
  if(W){ const t = W.t, T = R2_WAKE; k = t < T.crawl ? 0 : Math.min(1, (t - T.crawl) / 50); }
  k *= 1 - (JELLY.dim || 0);
  return {k, grey: JELLY.grey};
}
const r2Diving = L => !!L.leap && L.leap.stage >= 4;           // (the dive: the overlay has it all)
const r2HerAt = () => { const Q = LEVEL.leap; return Q && Q.stage <= 3 ? {x: Q.j.x, y: Q.j.y} : jellyLightAt(); };   // (the kit's: her light as in the Shallows' level 4; off his pack, hers)
const R2_CORAL_LIGHT = ['255,150,80', '200,90,40', '150,60,30'];   // the coral's: her light's look, in its orange
// the coral's light: the orange puncturing the black, becoming the coral; until it's in his pack
function r2CoralLight(L){
  if(L.coralGot) return 0; const W = L.wake;
  if(W){ const t = W.t, T = R2_WAKE; return t < T.orange ? 0 : Math.min(1, (t - T.orange) / (T.coral - T.orange)); }
  if(L.take && L.take.t >= R2_TAKE.pack[0]) return Math.max(0, 1 - (L.take.t - R2_TAKE.pack[0]) / 30);
  return 1;
}

function drawR2Dark(L, cx, cy){
  if(r2Diving(L)) return;
  const g = R2_VEIL.getContext('2d'), D = R2_DARK, S = D.S, W = L.wake;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, VW, VH); g.imageSmoothingEnabled = true;
  const blit = (m, a) => { g.globalAlpha = a; g.drawImage(m, cx / S, cy / S, VW / S, VH / S, 0, 0, VW, VH); g.globalAlpha = 1; };
  if(W){ const t = W.t, T = R2_WAKE, k = t < T.out2 ? 0 : Math.min(1, (t - T.out2) / (T.black - T.out2));   // her light going out: the room black
    blit(D.first, 1); if(k > 0) blit(D.black, k); }
  else if(!L.coralGot){ blit(D.black, 1); if(L.take) blit(D.first, Math.min(1, L.take.t / R2_TAKE.wake)); }
  else blit(D.after, 1);
  g.globalCompositeOperation = 'destination-out';
  const H = r2HerLight(L), J = r2HerAt();
  r2Hole(g, J.x - cx, J.y - cy, JELLY_LIGHT.r, JELLY_LIGHT.hole * (H.grey ? 0.5 : 1) * H.k);
  const ck = r2CoralLight(L); if(ck > 0){ const c = r2CoralAt(L) || R2_CORAL; r2Hole(g, c.x - cx, c.y - 8 - cy, JELLY_LIGHT.r, JELLY_LIGHT.hole * ck); }
  if(R2_DOOR.h < R2_DOOR.h0){ const k = 1 - R2_DOOR.h / R2_DOOR.h0;               // her door open: grey daylight in, from the stair
    r2Hole(g, R2_DOOR.x + 14 - cx, R2_A.floor - 24 - cy, 70, 0.55 * k);
    for(const [x, r] of R2_CRACKS) r2Hole(g, x - cx, r2StairY(x) - 14 - cy, r, 0.5 * k); }
  for(const s of R2_CARRY.stones) r2Hole(g, s.x + 4 - cx, s.y + 4 - cy, 22, s.socket ? 0.6 : 0.4);
  for(const e of R2.eggs.list) if(!e.got) r2Hole(g, e.x - cx, e.y - 4 - cy, 9, 0.35);
  { const F = R2_LIFT, c = r2LiftCharge(L);                         // the lift: findable in the dark, plain once awake
    r2Hole(g, F.x + F.w / 2 - cx, (F.y + R2_D.floor) / 2 - cy, 34 + 14 * c, 0.22 + 0.33 * c); }
  { const open = 1 - R2_UPDOOR.h / R2_UPDOOR.h0;                 // the door's ledge and its door: never lost in the dark (the owner's: he couldn't see it)
    r2Hole(g, (R2_DL.x0 + R2_DL.x1) / 2 - cx, R2_DL.top - 10 - cy, 44 + 10 * open, 0.4 + 0.25 * open); }
  if(R2_UPDOOR.h < R2_UPDOOR.h0) r2Hole(g, R2_UPDOOR.x + 6 - cx, R2_UP.floor - 12 - cy, 36, 0.5 * (1 - R2_UPDOOR.h / R2_UPDOOR.h0));   // daylight from beyond it
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(R2_VEIL, 0, 0);
}
// cracks high in the stair's roof, grey daylight through them: [x, how far its light reaches]
const R2_CRACKS = [[430, 30], [500, 36], [556, 40]];

function drawR2Glow(L, cx, cy){
  if(r2Diving(L)) return;
  ctx.save(); ctx.translate(-cx, -cy);
  { const H = r2HerLight(L), J = r2HerAt();                                         // her glow
    if(H.k > 0.02){ ctx.save(); ctx.globalCompositeOperation = 'lighter';
      drawJellyLight(J.x, J.y, jellyLightPulse(), H.k * (H.grey ? 0.5 : 1), H.grey ? ['150,156,160', '110,114,118', '80,84,88'] : null); ctx.restore(); } }
  const ck = r2CoralLight(L);                                                       // the coral, through the dark
  if(ck > 0){ const c = r2CoralAt(L) || {x: R2_CORAL.x, y: R2_CORAL.y, s: 2};
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; drawJellyLight(c.x, c.y - 8, jellyLightPulse(), ck, R2_CORAL_LIGHT); ctx.restore();
    const W = L.wake, form = W ? Math.max(0, Math.min(1, (W.t - R2_WAKE.orange - 10) / (R2_WAKE.coral - R2_WAKE.orange))) : 1;
    if(form < 1){ ctx.globalAlpha = (1 - form) * ck; ctx.fillStyle = '#ffc08a'; ctx.beginPath(); ctx.arc(c.x, c.y - 8, 1 + 4 * ck, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }   // a circle of colour,
    if(form > 0){ ctx.globalAlpha = Math.min(1, form * 1.4); drawCoralPart(c.x, c.y, c.s, form); ctx.globalAlpha = 1; } }   // becoming the coral
  if(R2_DOOR.h < R2_DOOR.h0){ const k = 1 - R2_DOOR.h / R2_DOOR.h0;      // grey daylight through the stair's cracks
    for(const [x] of R2_CRACKS){ const top = r2StairY(x) - R2_STAIR.head, ph = 0.6 + 0.4 * Math.sin(frame * 0.01 + x);
      for(let y = top; y < r2StairY(x); y += 2){ const u = (y - top) / R2_STAIR.head; ctx.fillStyle = `rgba(170,180,184,${(0.1 * k * ph * (1 - u * 0.6)).toFixed(3)})`; ctx.fillRect(Math.round(x - 2 + u * 6), y, 4 + Math.round(u * 4), 2); }
      ctx.fillStyle = `rgba(200,206,210,${(0.5 * k).toFixed(2)})`; ctx.fillRect(x - 1, top - 1, 3, 1); } }
  ctx.restore();
  drawCarryLit(R2_CARRY, cx, cy);                                        // the stone and the pad, through it
  ctx.save(); ctx.translate(-cx, -cy);
  for(const e of R2.eggs.list) if(!e.got) visGlow(e.x, e.y - 4, 6, 0.18 + 0.06 * Math.sin(frame * 0.05), JELLY_COL[1]);
  r2ChannelLit(L);
  r2LiftLit(L);
  for(const b of R2_BLOCKS) drawMakersBlockLit(b, r2BlockLit(L, b));
  r2LedgeLit();
  r2LampsLit(L);
  ctx.restore();
}
// THE CHANNEL: the pad's pipe, as every socket's in the game (the kit's: a crack of dots under the ground), here
// running west under the floor and on up the room's west wall to the upper door. Dead (r2DrawChannel, under the dark);
// lit as the light runs along it (L.chan 0-1) and staying lit (r2ChannelLit, through the dark)
function r2ChanDots(k0, k1, col){
  for(let d = k0 * R2_CHAN_LEN; d <= k1 * R2_CHAN_LEN; d += 2){ const p = r2ChanAt(d / R2_CHAN_LEN), up = p.y < R2_D.floor;
    ctx.fillStyle = col; ctx.fillRect(Math.round(p.x) + (up ? ((Math.round(p.y) >> 3) & 1) : 0), Math.round(p.y) + (up ? 0 : ((Math.round(p.x) >> 3) & 1)), 1, 1); }
}
function r2DrawChannel(){ r2ChanDots(0, 1, '#2e4a52'); }
function r2ChannelLit(L){
  if(L.chan > 0){ r2ChanDots(0, L.chan, JELLY_COL[1]); const h = r2ChanAt(L.chan); visGlow(h.x, h.y, 10, L.chan < 1 ? 0.6 : 0.2, JELLY_COL[1]); }
}
// the coral, part made (k 0-1): its pixels come one by one, from its stem out to its lit tips
function drawCoralPart(x, y, s, k){
  if(k >= 1){ drawCoral(x, y, s); return; }
  const [c, h] = MURAL_INGR[1], top = y - 8 * s, X = dx => x + dx * s - (s >> 1), Y = dy => top + (dy + 4) * s, n = Math.ceil(MURAL_CORAL.length * k);
  MURAL_CORAL.slice(0, n).forEach(([dx, dy, lit]) => { ctx.fillStyle = lit ? h : c; ctx.fillRect(X(dx), Y(dy), s, s); });
}

function drawR2Sky(cx, cy){
  ctx.fillStyle = '#020406'; ctx.fillRect(0, 0, VW, VH);                             // (behind the rooms: never seen)
  const H = {water: R2_TOP.ground - 6};
  if(H.water - cy < VH){ const wy = Math.max(0, H.water - cy), g = ctx.createLinearGradient(0, H.water - cy, 0, H.water - cy + 160);   // the sea under the horizon,
    g.addColorStop(0, '#3a4248'); g.addColorStop(0.25, '#1e262c'); g.addColorStop(1, '#070b0e'); ctx.fillStyle = g; ctx.fillRect(0, wy, VW, VH - wy); }   // leaden, dark nearer (off the cliff)
  if(H.water - cy <= 0) return;
  drawReefSky(cx, cy, H);
  // the sun breaking through: a rift in the cloud, its light pouring down in shafts (the owner's: grey, as it was,
  // "but there's hope here")
  const wy = H.water - cy, sx = Math.round(120 - cx * 0.02), sy = wy - 104, br = 0.75 + 0.25 * Math.sin(frame * 0.008);
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 46); sg.addColorStop(0, `rgba(255,244,214,${(0.85 * br).toFixed(2)})`); sg.addColorStop(0.3, `rgba(230,222,200,${(0.4 * br).toFixed(2)})`); sg.addColorStop(1, 'rgba(200,200,190,0)');
  ctx.fillStyle = sg; ctx.fillRect(sx - 46, sy - 46, 92, 92);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.rect(0, 0, VW, wy); ctx.clip();   // (not over the sea)
  for(let i = 0; i < 6; i++){ const a = 0.35 + i * 0.13 + Math.sin(frame * 0.004 + i) * 0.02, w = 0.03 + (i % 3) * 0.012, len = 260;
    const fl = (0.045 + 0.02 * Math.sin(frame * 0.01 + i * 2.1)) * br;
    ctx.fillStyle = `rgba(255,240,210,${fl.toFixed(3)})`; ctx.beginPath(); ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(a - w) * len, sy + Math.sin(a - w) * len); ctx.lineTo(sx + Math.cos(a + w) * len, sy + Math.sin(a + w) * len); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

function drawR2Terrain(cx, cy, vh){
  const L = LEVEL;
  if(r2Diving(L)){ const Q = L.leap, row = Math.round(Q.cy + Q.s);                    // the dive: the cliff run past them
    if(row < R2_STRIP.h) ctx.drawImage(R2_STRIP.cv, 0, row, R2_STRIP.w, Math.min(VH, R2_STRIP.h - row), R2_STRIP.x0 - Math.round(Q.cx), 0, R2_STRIP.w, Math.min(VH, R2_STRIP.h - row));
    return; }
  ctx.drawImage(R2_TERRAIN, cx, cy, VW, vh, 0, 0, VW, vh);
}

function r2ArtReset(){ R2_LIFE.motes = Array.from({length: 40}, (_, i) => ({x: hash2(i, 5) * R2.w, y: 60 + R2_OY + hash2(i, 6) * 300, p: hash2(i, 7) * 7})); R2_LIFE.drips = 0; }
function r2ArtTick(L){
  // the drips: far off, echoing, now and then (the dark room's only sound; quieter once the song is up)
  const inA = P.x < R2_A.x1 + 40 && P.y > R2_A.top - 40;
  if(--R2_LIFE.drips <= 0){ R2_LIFE.drips = 70 + Math.floor(Math.random() * 150);
    if(!L.leap) SND.sfx('drip', 0.7 + Math.random() * 0.6, Math.random() * 1.6 - 0.8, inA ? 0.8 : 0.35, 0.9); }
}

// THE MAKERS' LIFT, in the well's own language (game/kit.js: it is the same people's work, and the Wreck and the lost
// city will build on it): the well's shaft (`makersShaftImg`) sunk in the back wall from the lip to the floor, rings of
// light in it; two standing stones of her doors' stone framing it (the well mouth's pylons grown into posts: the west
// one carries the lip's end), bands of light down them; the plate, her doors' stone with a rim of the spouts' pale cut
// stone, her glyph in it; under it, when it's up, a column of her light from a socket in the floor (it rides on her
// light, as a spout's stone does). r2LiftCharge: how awake it is (0 asleep; filling as it hums, the rings and bands
// lighting from the floor up; 1 on the move; up top, resting, half)
let R2_LIFT_SHAFT = null;
const R2_LIFT_ROWS = (() => { const r = []; for(let y = R2_C.floor + 6; y < R2_D.floor - 2; y += 14) r.push(y); return r; })();
function r2LiftCharge(L){ const S = L.lift; if(!S) return 0;
  return S.m === 'up' || S.m === 'down' ? 1 : S.m === 'low' && S.wait > 0 ? Math.min(1, S.wait / R2_LIFT_T.hum) : S.m === 'high' ? 0.5 : 0; }
const r2LiftUp = (L, y) => { const c = r2LiftCharge(L), S = L.lift || {};            // how lit a thing at height y is
  if(S.m === 'low') return 0.12 + 0.75 * Math.max(0, Math.min(1, c * 1.25 - (R2_D.floor - y) / (R2_D.floor - R2_C.floor)));   // filling up from the floor
  const near = Math.max(0, 1 - Math.abs(y - R2_LIFT.y) / 30);
  return 0.12 + c * (0.35 + 0.5 * near); };
function r2LiftPost(L, x, top, bot, cap){
  const P0 = MAKERS_PALE;
  ctx.fillStyle = P0.shade; ctx.fillRect(x - 1, bot - 3, 8, 3); ctx.fillStyle = P0.lit; ctx.fillRect(x - 1, bot - 3, 8, 1);   // the plinth
  for(let j = top; j < bot - 3; j++){ ctx.fillStyle = '#0c1218'; ctx.fillRect(x, j, 6, 1);
    ctx.fillStyle = '#22323c'; ctx.fillRect(x + 1, j, 1, 1);                                          // lit down its left side
    if(hash2(x + 3, j) < 0.08){ ctx.fillStyle = '#26302e'; ctx.fillRect(x + 3, j, 1, 1); } }          // stains
  for(let j = bot - 9; j > top + 3; j -= 6){ ctx.fillStyle = MAKERS_TEAL(r2LiftUp(L, j)); ctx.fillRect(x + 2, j, 3, 1); ctx.fillStyle = '#1c3a40'; ctx.fillRect(x + 2, j + 1, 3, 1); }
  if(cap){ ctx.fillStyle = P0.worn; ctx.fillRect(x - 1, top - 2, 8, 2); ctx.fillStyle = P0.lit; ctx.fillRect(x, top - 3, 6, 1); ctx.fillRect(x - 1, top - 2, 3, 1);
    ctx.fillStyle = MAKERS_TEAL(0.3 + 0.6 * r2LiftCharge(L)); ctx.fillRect(x + 2, top + 1, 2, 2); }   // her glyph's bell, lit
  else { ctx.fillStyle = P0.worn; ctx.fillRect(x - 1, top, 8, 2); ctx.fillStyle = P0.ink; ctx.fillRect(x - 1, top + 2, 8, 1); }   // a capital under the lip
}
function r2DrawLift(L){ const F = R2_LIFT, c = r2LiftCharge(L), y = Math.round(F.y), top = R2_C.floor, bot = R2_D.floor, P0 = MAKERS_PALE;
  if(!R2_LIFT_SHAFT) R2_LIFT_SHAFT = makersShaftImg(F.w, bot - top, false);
  ctx.drawImage(R2_LIFT_SHAFT, F.x, top);                                                          // the well's shaft
  for(const ry of R2_LIFT_ROWS){ ctx.fillStyle = MAKERS_TEAL(r2LiftUp(L, ry)); ctx.fillRect(F.x + 2, ry, F.w - 4, 1); }   // its rings
  ctx.fillStyle = P0.shade; ctx.fillRect(F.x + F.w / 2 - 6, bot - 1, 12, 1);                        // the socket in its floor
  ctx.fillStyle = MAKERS_TEAL(0.2 + 0.7 * c); ctx.fillRect(F.x + F.w / 2 - 2, bot - 1, 4, 1);
  if(y < F.lo - 1){ const b0 = y + F.h, mid = F.x + F.w / 2;                                        // her light, carrying it
    for(let yy = b0; yy < bot - 1; yy++){ const u = (yy - b0) / Math.max(1, bot - 1 - b0);
      ctx.fillStyle = `rgba(74,224,196,${(0.22 + 0.1 * Math.sin(yy * 0.3 - frame * 0.4)).toFixed(2)})`; ctx.fillRect(mid - 4, yy, 8, 1);
      for(const k of [0, 1, 2]){ const sx = Math.round(mid + Math.sin(yy * 0.18 + frame * 0.12 + k * 2.1) * 3);   // its braided strands
        ctx.fillStyle = MAKERS_TEAL(0.5 + 0.3 * Math.sin(yy * 0.5 + k - frame * 0.3) * (1 - u * 0.3)); ctx.fillRect(sx, yy, 1, 1); } }
    if(frame % 6 === 0) burst(mid - 2 + Math.random() * 4, bot - 4 - Math.random() * (bot - b0 - 4), '#7affe6', 1); }
  r2LiftPost(L, F.x - 6, top + 8, bot, false);                                                     // the west stone, carrying the lip's end
  r2LiftPost(L, F.x + F.w, top - 10, bot, true);                                                   // the east stone, capped
  for(let i = 0; i < F.w; i++) for(let j = 0; j < F.h; j++){                                       // the plate
    const end = i < 2 || i >= F.w - 2, n = hash2(F.x + i, j + 40);
    ctx.fillStyle = j === 0 ? (end ? P0.lit : n < 0.15 ? P0.worn : P0.face) : j === 1 ? (end ? P0.face : P0.shade) : j === F.h - 1 ? P0.ink
      : end ? (j === 2 ? P0.shade : P0.deep) : n < 0.06 ? MAKERS_DARK.chip : '#0c1218';
    ctx.fillRect(F.x + i, y + j, 1, 1); }
  ctx.fillStyle = MAKERS_TEAL(0.2 + 0.6 * c); ctx.fillRect(F.x + 3, y + 3, F.w / 2 - 7, 1); ctx.fillRect(F.x + F.w / 2 + 4, y + 3, F.w / 2 - 7, 1);   // its inlay
  drawMakersGlyphSmall(F.x + F.w / 2, y + 1, 0.3 + 0.7 * c);
  ctx.fillStyle = P0.face; ctx.fillRect(F.x + F.w / 2 - 3, y + F.h, 6, 1); ctx.fillStyle = P0.ink; ctx.fillRect(F.x + F.w / 2 - 2, y + F.h + 1, 4, 1);   // where her light meets it
  ctx.fillStyle = P0.shade; ctx.fillRect(F.x, y - 2, 2, 2); ctx.fillStyle = P0.lit; ctx.fillRect(F.x, y - 2, 2, 1);   // the stop
}
// the blocks, the makers' own: their glyphs breathe; brighter leant on, pushed, or riding her light
function r2BlockLit(L, b){ const S = L.lift, rides = S && (S.m === 'up' || S.m === 'down') && r2OnLift(b);
  return Math.min(1, 0.25 + 0.15 * Math.sin(frame * 0.04 + b.start.x) + (b.lean > 0 ? 0.35 : 0) + (rides ? 0.5 : 0)); }
function r2LiftLit(L){ const F = R2_LIFT, c = r2LiftCharge(L), mid = F.x + F.w / 2;               // through the dark: halos
  visGlow(mid, F.y + 3, 10, 0.12 + 0.3 * c, JELLY_COL[1]);
  if(F.y < F.lo - 1) for(let yy = F.y + 16; yy < R2_D.floor; yy += 16) visGlow(mid, yy, 8, 0.22, JELLY_COL[1]);
  visGlow(mid, R2_D.floor - 1, 6, 0.08 + 0.25 * c, JELLY_COL[1]);
  for(const ry of R2_LIFT_ROWS){ const u = r2LiftUp(L, ry); if(u > 0.4) visGlow(mid, ry, 12, 0.18 * u, JELLY_COL[1]); }   // the rings as they wake
  visGlow(F.x + F.w + 3, R2_C.floor - 8, 5, 0.08 + 0.2 * c, JELLY_COL[1]); }
function drawR2World(L){
  // the puddle: flat, black, a glint on it now and then; rings where they came out of it
  ctx.fillStyle = '#060c10'; ctx.fillRect(R2_POOL.x0, R2_POOL.surf, R2_POOL.x1 - R2_POOL.x0, R2_POOL.bot - R2_POOL.surf);
  ctx.fillStyle = '#1e2c34'; ctx.fillRect(R2_POOL.x0, R2_POOL.surf, R2_POOL.x1 - R2_POOL.x0, 1);
  for(let x = R2_POOL.x0 + 2; x < R2_POOL.x1 - 2; x++) if(Math.sin(x * 0.7 + frame * 0.03) > 0.93){ ctx.fillStyle = '#4a5a64'; ctx.fillRect(x, R2_POOL.surf, 1, 1); }
  // the coral's rock: low, worn, crag rock
  const [p0, p1] = R2_CORAL.plinth;
  for(let x = p0; x < p1; x++){ const h = 6 + Math.round(Math.sin((x - p0) / (p1 - p0) * Math.PI) * 3);
    for(let y = 0; y < h; y++){ ctx.fillStyle = y === h - 1 ? '#3e2226' : y > h - 3 ? '#2e181e' : '#160a0e'; ctx.fillRect(x, R2_A.floor - 1 - y, 1, 1); } }
  // the makers' marks: her glyph on plaques of the spouts' stone, dead (one split)
  drawMakersPlaque(120, 300 + R2_OY, 0.06, false); drawMakersPlaque(700, 216 + R2_OY, 0.1, false); drawMakersPlaque(900, 96 + R2_OY, 0.08, true); drawMakersPlaque(788, 220 + R2_OY, 0.1, false);
  // the doors
  drawMakersFrame(R2_DOOR, REEF_STONE, R2_A.floor); drawAlienDoor(R2_DOOR);
  drawAlienDoor(R2_UPDOOR);
  r2DrawChannel(); r2DrawLamps();
  drawMakersGlyph(R2_UPDOOR.x + 6, R2_UP.roof - 8, R2_UPDOOR.reach >= 1 ? 0.7 : 0.12);
  r2DrawLift(L);
  for(const b of R2_BLOCKS) drawMakersBlock(b, r2BlockLit(L, b));
  drawCarry(R2_CARRY);
  drawR2Mural(L);
  r2DrawSeal();
  r2DrawFlock(L);
}
function drawR2Front(L){
  const V = L.leap;                                                                 // her, off his pack; then round his helmet
  if(V && V.stage <= 2) drawFreeJelly(V.j);
  if(V && V.stage === 3){ const c = r2DiverAt(); r2DrawDiver(c.x, c.y, V.a, V.wrap, 3 + 3 * V.wrap);
    if(V.t <= R2_LEAP.swoop) drawFreeJelly(V.j); }
  ctx.fillStyle = 'rgba(4,9,12,0.9)'; ctx.fillRect(R2_POOL.x0, R2_POOL.surf + 1, R2_POOL.x1 - R2_POOL.x0, R2_POOL.bot - R2_POOL.surf - 1);   // the puddle, over whatever's in it
  if(P.carry) drawCarryStone(P.carry, R2_CARRY);
  drawAlienDoorReach(R2_DOOR);
  const Q = L.take;                                                                 // her reach to the coral
  if(Q && Q.t >= R2_TAKE.reach[0] && Q.t < R2_TAKE.pull[1]){ const u = Q.t < R2_TAKE.reach[1] ? (Q.t - R2_TAKE.reach[0]) / (R2_TAKE.reach[1] - R2_TAKE.reach[0]) : 1 - (Q.t - R2_TAKE.pull[0]) / (R2_TAKE.pull[1] - R2_TAKE.pull[0]);
    const c = r2CoralAt(L) || R2_CORAL; drawTentacle(Q.t < R2_TAKE.reach[1] ? R2_CORAL.x : c.x, (Q.t < R2_TAKE.reach[1] ? R2_CORAL.y : c.y) - 8, Math.max(0, Math.min(1, u)), 6); }
  if(Q && Q.t >= R2_TAKE.flare[0] && Q.t < R2_TAKE.flare[1]){ const J = r2HerAt(), k = Math.sin((Q.t - R2_TAKE.flare[0]) / (R2_TAKE.flare[1] - R2_TAKE.flare[0]) * Math.PI);
    visGlow(J.x, J.y, 10 + 14 * k, 0.3 * k, '#e8fff8'); }                           // her flare: success
  const E = L.mural; if(E && E.t >= R2_END.reach[0] && E.t < R2_END.lit + 40){     // her reach to the mural, to the jellyfish at its middle
    const u = Math.min(1, (E.t - R2_END.reach[0]) / (R2_END.reach[1] - R2_END.reach[0]));
    drawTentacle(R2_MURAL.x + R2_MURAL.w / 2, R2_MURAL.y + R2_MURAL.h / 2, u); }
  for(const m of R2_LIFE.motes){ const x = m.x + Math.sin(frame * 0.007 + m.p) * 6, y = m.y + Math.sin(frame * 0.005 + m.p * 2) * 4;   // dust, hanging in the air
    if(x < camX - 2 || x > camX + VW + 2 || y < camY - 2 || y > camY + VH + 2 || !r2Open(x | 0, y | 0) || r2Space(x | 0, y | 0) === 'O') continue;
    ctx.fillStyle = (frame + m.p * 40) % 200 < 100 ? '#5a544e' : '#3e3a36'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
}

// THE MURAL on the crown: the panel (always the landing's drawing: drawMuralPanel) in a door-stone of the makers'
// stood up on the crown's ground, worn, the coral grown up its foot
function drawR2Mural(L){
  const M = R2_MURAL, E = L.mural, t = E ? E.t : 0;
  if(M.x0 - 40 > camX + VW || M.x + M.w + 40 < camX) return;
  const y0 = R2_TOP.ground, sx = M.x - 6, sw = M.w + 12, sy = M.y - 6, sh = y0 - sy;
  for(let j = 0; j < sh; j++) for(let i = 0; i < sw; i++){                           // the door-stone: worn, its top broken at the right
    if(i > sw - 18 && j < (i - (sw - 18)) * 0.8) continue;
    const n = hash2(sx + i, (sy + j) * 3), e = i === 0 ? 0.22 : i === sw - 1 || j === sh - 1 ? -0.2 : j === 0 ? 0.15 : 0;
    ctx.fillStyle = shBand(R2_CUT, 0.5 + e + (n - 0.5) * 0.16 - (j / sh) * 0.12); ctx.fillRect(sx + i, sy + j, 1, 1); }
  for(let i = 0; i < 10; i++){ const x = sx + 4 + i * 8 + (i * 5) % 3, n = 3 + (i * 7) % 6;   // the coral grown up its foot
    for(let k = 0; k < n; k++){ ctx.fillStyle = k === n - 1 ? '#ee8a58' : k > n - 3 ? '#a43a28' : '#4e1418'; ctx.fillRect(x + (k > n / 2 ? (i & 1 ? 1 : -1) : 0), y0 - 1 - k, 1, 1); } }
  const her = t >= R2_END.reach[1] || L.muralDone, hk = L.muralDone ? 1 : her ? Math.min(1, (t - R2_END.reach[1]) / 30) : 0;
  const col = E ? muralEndCol(t, R2_MURAL_END) : (i, hi) => i > 4 ? 0 : muralLit(i, R2_MURAL_END.before) ? MURAL_INGR[i][hi ? 1 : 0] : MURAL_STONE;   // (the conch: always lit)
  drawMuralPanel(M, her, col, hk);
  if(E){ const g = muralHintGlow(t, R2_MURAL_END); if(g > 0){ const [dx, dy] = MURAL_SPOTS[2]; visGlow(M.x + M.w / 2 + dx, M.y + M.h / 2 + dy, 9, 0.5 * g, MURAL_INGR[2][0]); }
    if(t >= R2_END.lit && t < R2_END.lit + 40){ const [dx, dy] = MURAL_SPOTS[1]; visGlow(M.x + M.w / 2 + dx, M.y + M.h / 2 + dy, 10, 0.5 * (1 - (t - R2_END.lit) / 40), MURAL_INGR[1][0]); } }
}

function drawR2Overlay(L){
  const W = L.wake;
  if(W && W.t < R2_WAKE.rise){ ctx.fillStyle = `rgba(0,0,0,${(1 - W.t / R2_WAKE.rise).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH); }   // up from black
  if(L.ping > 0) drawMuralPing(L.ping);
  drawR2Dive(L);
}

// THE LAMPS: a line of the makers' small lamps set in the back wall, from the door's ledge up to the top shelf's edge,
// the way her chute carries him (the owner's: he didn't know he could get that far). Dead studs (r2DrawLamps, under the
// dark); lit one by one from the door as it opens (L.lamps 0-1), and staying lit, breathing (r2LampsLit, through it)
function r2DrawLamps(){
  for(const m of R2_LAMPS){ ctx.fillStyle = '#05080a'; ctx.fillRect(m.x - 2, m.y - 2, 5, 5); ctx.fillStyle = '#2a3036'; ctx.fillRect(m.x - 1, m.y - 1, 3, 3);
    ctx.fillStyle = '#16323a'; ctx.fillRect(m.x, m.y, 1, 1); }
}
function r2LampsLit(L){
  const n = R2_LAMPS.length; if(!(L.lamps > 0)) return;              // (dead till the door opens)
  R2_LAMPS.forEach((m, i) => { const at = i / (n - 1); if(L.lamps < at - 0.001) return;
    const fresh = Math.max(0, 1 - (L.lamps - at) * 6), br = 0.75 + 0.25 * Math.sin(frame * 0.05 - i * 0.7);
    visGlow(m.x, m.y, 6 + 6 * fresh, (0.3 + 0.4 * fresh) * br, JELLY_COL[1]);
    ctx.fillStyle = fresh > 0.3 ? '#ffffff' : '#c8fff0'; ctx.fillRect(m.x, m.y, 1, 1);
    ctx.fillStyle = JELLY_COL[0]; ctx.globalAlpha = 0.7 * br; ctx.fillRect(m.x - 1, m.y, 1, 1); ctx.fillRect(m.x + 1, m.y, 1, 1); ctx.fillRect(m.x, m.y - 1, 1, 1); ctx.fillRect(m.x, m.y + 1, 1, 1); ctx.globalAlpha = 1; });
}

// THE DOOR'S LEDGE, lit: a band of her light along its front face and a pale lip on its top, so it reads as somewhere
// to stand, high on the wall (the owner's: he couldn't see it); breathing, brighter once its door is open
function r2LedgeLit(){
  const open = 1 - R2_UPDOOR.h / R2_UPDOOR.h0, br = 0.75 + 0.25 * Math.sin(frame * 0.04), x0 = R2_DL.x0, x1 = R2_DL.x1, y = R2_DL.top;
  visGlow((x0 + x1) / 2 + 6, y + 3, 22, (0.12 + 0.12 * open) * br, JELLY_COL[1]);
  ctx.globalAlpha = 0.55 + 0.35 * open; ctx.fillStyle = '#b8b4bc'; ctx.fillRect(x0, y, x1 - x0, 1);   // its lip, catching the light
  ctx.globalAlpha = (0.45 + 0.4 * open) * br; ctx.fillStyle = JELLY_COL[0];
  for(let x = x0 + 2; x < x1 - 1; x += 3) ctx.fillRect(x, y + 4, 2, 1);                // the inlay along its face
  ctx.fillRect(x1 - 1, y + 1, 1, R2_DL.h - 2);                                         // its end
  ctx.globalAlpha = 1;
}

// THE SEAL: the makers' slab risen in the ramp's mouth: their dark stone, a dead inlay down it, dust off its top
function r2DrawSeal(){
  const S = R2_SEAL; if(S.h <= 0) return;
  const y = S.y, h = S.bot + 6 - y;                                                // (seated a little into the ramp's floor)
  ctx.fillStyle = '#0e151a'; ctx.fillRect(S.x, y, S.w, h);
  ctx.fillStyle = '#212e35'; ctx.fillRect(S.x, y, 1, h); ctx.fillRect(S.x, y, S.w, 1);
  ctx.fillStyle = '#05080b'; ctx.fillRect(S.x + S.w - 1, y, 1, h);
  ctx.fillStyle = '#16323a'; for(let k = y + 4; k < S.bot; k += 7) ctx.fillRect(S.x + 4, k, 4, 1);
  drawMakersGlyph(S.x + 6, y + 6, 0.08);
}

// THE WATCHERS: the flock (the Shallows' birds' pictures, game/creature.js: Jelly's colours), sitting, flying, and diving
// off the cliff: wings folded back, head down (R2_BIRD_DIVE), a gannet's plunge
const R2_BIRD_DIVE = ['S...S', 'SW.WS', '.WWW.', '.WHW.', '.WWW.', '.WWW.', '..W..', '..K..', '..O..', '..O..'];
function r2DrawFlock(L){
  const F = L.flock; if(!F) return;
  F.birds.forEach((b, i) => { if(b.gone) return;
    if(b.plunge){ drawBirdRows(R2_BIRD_DIVE, b.x - 2, b.y - 5, false); return; }
    visGlow(b.x, b.y - 8, 8, 0.12, JELLY_COL[1]);
    if(b.sit) drawBirdRows(b.peck ? BIRD_BLINK : BIRD_SIT, b.x - 6, b.y - 15 + (b.peck ? 2 : 0), b.face);
    else drawBirdRows(birdFlap(frame + i * 3), b.x - 7, b.y - 14, !b.face); });   // (the flying picture faces the other way)
}

// THE DIVER: him turned about his middle (a), head down by the end: the dive pose, legs together, arms back; her bell
// closing round his helmet (wrap 0-1) and sealed over it, her tentacles streaming back along him (tend: longer the
// faster they go). The turn in eighths of a half turn: pixel art, tumbling
const R2_HELM = {x: -1, y: -11};                               // his helmet's middle from his, upright (engine/hero.js's frame: 26 x 31)
function r2DrawDiver(cx, cy, a, wrap, tend){
  const q = Math.round(a / (Math.PI / 8)) * (Math.PI / 8), cv = HERO[(q > 0.3 ? 'dive' : 'jump') + 'R'];
  ctx.save(); ctx.translate(Math.round(cx), Math.round(cy)); ctx.rotate(q); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, -13, -16);
  if(wrap > 0){ const k = wrap, w = Math.round(16 - 3 * k), h = Math.round(4 + 6 * k), top = R2_HELM.y - 6 - Math.round(4 * (1 - k));
    CANOPY_COL = JELLY_COL; ctx.globalAlpha = 0.65 + 0.3 * k;                       // (his helmet through her)
    drawCanopy(R2_HELM.x, top, w, h, Math.round(tend), null); ctx.globalAlpha = 1; }
  ctx.restore();
}
// where her light is, on him, at turn a (his middle at c)
function r2HelmAt(c, a){ const q = Math.round(a / (Math.PI / 8)) * (Math.PI / 8);
  return {x: c.x + R2_HELM.x * Math.cos(q) - (R2_HELM.y - 1) * Math.sin(q), y: c.y + R2_HELM.x * Math.sin(q) + (R2_HELM.y - 1) * Math.cos(q)}; }

// THE DIVE, over everything (the sky behind it: drawR2Sky, the camera still; the cliff: drawR2Terrain, the strip run
// past): the wind's streaks, two of the birds plunging with them, the sea coming up; in; the splash, a gannet's (a
// narrow column, a ring); under: the dark water, the bubbles after them, the specks rushing up, her light round his
// head the brightest thing, steady; then black, her light last
function drawR2Dive(L){
  const Q = L.leap; if(!Q || Q.stage < 4) return;
  const D = R2_DIVE, c = {x: Q.px, y: Q.py}, under = Q.stage === 5, surf = Q.surf;
  if(!under){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';                          // the wind
    for(let k = 0; k < 16; k++){ const x = Math.round(Q.px - 90 + hash2(k, 61) * 200), len = 4 + Math.round(Q.v * 1.4), y = ((hash2(k, 62) * 400 - Q.s * (1 + hash2(k, 63))) % 240 + 240) % 240 - 20;
      ctx.fillStyle = `rgba(200,214,220,${(0.05 + 0.05 * hash2(k, 64)).toFixed(3)})`; ctx.fillRect(x, Math.round(y), 1, len); }
    ctx.restore(); }
  // the sea: its surface (screen y surf), the dark water under it
  if(surf < VH){ const top = Math.max(0, Math.round(surf));
    const g = ctx.createLinearGradient(0, surf, 0, surf + 220);
    if(under){ g.addColorStop(0, 'rgba(8,26,32,0.9)'); g.addColorStop(0.4, 'rgba(3,12,16,0.96)'); g.addColorStop(1, 'rgba(1,4,6,1)'); }
    else { g.addColorStop(0, '#323c42'); g.addColorStop(0.12, '#141e24'); g.addColorStop(1, '#04080a'); }   // (from above: the leaden sea, near, dark)
    ctx.fillStyle = g; ctx.fillRect(0, top, VW, VH - top);
    if(surf > -4){ ctx.fillStyle = '#4a6670'; ctx.fillRect(0, Math.round(surf), VW, 1); ctx.fillStyle = '#1e3a44'; ctx.fillRect(0, Math.round(surf) + 1, VW, 1);
      for(let x = 0; x < VW; x += 3) if(Math.sin(x * 0.4 + frame * 0.1) > 0.85){ ctx.fillStyle = '#8aa6ae'; ctx.fillRect(x, Math.round(surf), 2, 1); } } }
  // the specks in the water, rushing up past them; the bubbles they leave
  if(under){ for(let k = 0; k < 40; k++){ const x = hash2(k, 71) * VW, y = ((hash2(k, 72) * 260 - Q.u * (0.6 + hash2(k, 73) * 0.5)) % 220 + 220) % 220 - 10;
      if(y < surf + 2) continue; ctx.fillStyle = k & 1 ? '#1c3a40' : '#2a4a50'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1 + (Q.v > 5 ? 1 : 0)); }
    for(const b of Q.bubbles){ if(b.y < surf + 1) continue; ctx.fillStyle = b.r > 1 ? '#5a8a94' : '#8abac2'; ctx.fillRect(Math.round(b.x), Math.round(b.y), b.r, b.r); } }
  // the two birds with them, plunging (into the sea first)
  for(const w of Q.wing || []){ if(w.in) continue; drawBirdRows(R2_BIRD_DIVE, Math.round(c.x + w.dx + Math.sin(Q.t * 0.05 + w.ph) * 3) - 2, Math.round(c.y + w.dy) - 5, false); }
  // the spray: up off the surface where they went in
  for(const p of Q.spray){ ctx.globalAlpha = Math.min(1, p.life / 20); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w || 1, p.h || 1); } ctx.globalAlpha = 1;
  // them
  const hk = r2HelmAt(c, Q.a);
  if(under){ ctx.save(); ctx.globalCompositeOperation = 'lighter';              // her light round his head, and thrown on ahead of them, down: the way
    const g = ctx.createLinearGradient(0, hk.y, 0, hk.y + 120); g.addColorStop(0, 'rgba(74,224,196,0.16)'); g.addColorStop(1, 'rgba(74,224,196,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(hk.x - 4, hk.y + 2); ctx.lineTo(hk.x + 4, hk.y + 2); ctx.lineTo(hk.x + 26, hk.y + 120); ctx.lineTo(hk.x - 26, hk.y + 120); ctx.closePath(); ctx.fill();
    drawJellyLight(hk.x, hk.y, jellyLightPulse(), 1.4 + 0.3 * Math.sin(Q.t * 0.06)); ctx.restore(); }
  r2DrawDiver(c.x, c.y, Q.a, 1, Math.min(9, 4 + Q.v * 0.4));
  if(!under) visGlow(hk.x, hk.y, 12, 0.25, JELLY_COL[1]);
  // the end: black, her light the last thing on it
  const t = under ? Q.t : 0, k = t < D.fade[0] ? 0 : Math.min(1, (t - D.fade[0]) / (D.fade[1] - D.fade[0]));
  if(k > 0){ ctx.fillStyle = `rgba(0,0,0,${k.toFixed(3)})`; ctx.fillRect(0, 0, VW, VH);
    const a = 1 - (L.end ? Math.min(1, L.end.t / 36) : 0);
    if(a > 0){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; drawJellyLight(hk.x, hk.y, jellyLightPulse(), 1.2 * a); ctx.restore();
      const core = ctx.createRadialGradient(hk.x, hk.y, 0, hk.x, hk.y, 6);                       // her heart: a soft bright core, no hard edge
      core.addColorStop(0, `rgba(190,255,240,${(0.85 * a).toFixed(3)})`); core.addColorStop(0.45, `rgba(74,224,196,${(0.4 * a).toFixed(3)})`); core.addColorStop(1, 'rgba(74,224,196,0)');
      ctx.fillStyle = core; ctx.beginPath(); ctx.arc(hk.x, hk.y, 6, 0, 7); ctx.fill(); } }
}
