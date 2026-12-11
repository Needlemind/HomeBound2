// ═══ The Reef, level 2: how it looks (its shapes and play: game/reef2.js) ═══
// Inside the reef, the makers' rooms: their dark stone in panels, old and run down (cracked, stained, dust thick on
// every floor, their bands of light dead), cut stone where the rock meets the rooms, crag rock beyond. The dark is the
// design: the dark room almost black, the stair in grey daylight from cracks above, the puzzle room dim. Then out,
// up on the reef's crown, the Crags' sky with the sun breaking through it; the mural; and the land tilting into a pit
// of black water.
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
let R2_TERRAIN = null, R2_CROWN = null, R2_PIT = null, R2_DARK = null;
const R2_LIFE = {motes: []};

// which space a point is in (for the walls and the dark): A the dark room, S the stair, C the passage, D the room,
// U above (the upper passage and the ramp), N the crawl space, O outside (the crown, the sky)
function r2Space(x, y){
  if(x < R2_TOP.x1 && y < R2_TOP.ground) return 'O';
  if(x >= R2_RAMP.x0 && x < R2_TOP.x1 && y < r2RampY(x)) return 'O';
  if(x >= R2_TOP.x1 && x < R2_RAMP.x1 && y < r2RampY(x) && y >= r2RampY(x) - R2_RAMP.head) return 'U';
  if(x >= R2_UP.x0 && x < R2_D.x0 && y >= R2_UP.roof && y < R2_UP.floor) return 'U';
  if(y >= R2_A.top && x < R2_A.x1 + 12 && y < R2_POOL.bot) return 'A';
  if(x >= R2_STAIR.x0 && x < R2_STAIR.x1 && y > 200) return 'S';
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
    if(x > 60 && x < R2_TOP.edge - 6) continue;                                      // (his ground: clear)
    if(hash2(x, 91) < 0.25){ const n = 2 + Math.floor(hash2(x, 92) * 6), lean = hash2(x, 93) < 0.5 ? -1 : 1;
      for(let k = 1; k <= n; k++) T.set(x + (k > n / 2 ? lean : 0), y + 1 - k, k === n ? '#ee8a58' : k > n - 2 ? '#a43a28' : '#4e1418'); } }
  R2_TERRAIN = T.done();
  // the crown, cut out to tilt (its ground and what stands on it), and the pit it falls into
  const c = document.createElement('canvas'); c.width = R2_TOP.edge; c.height = 44; c.getContext('2d').drawImage(R2_TERRAIN, 0, R2_TOP.ground - 12, R2_TOP.edge, 44, 0, 0, R2_TOP.edge, 44);
  R2_CROWN = c;
  const Pt = new Pix(R2_TOP.edge, R2.h - R2_TOP.ground);
  for(let y = 0; y < Pt.h; y++) for(let x = 0; x < Pt.w; x++){ const wy = y + R2_TOP.ground, d = Math.min(1, y / 120);
    if(wy >= R2_TILT.surf) { Pt.set(x, y, wy === R2_TILT.surf ? '#0e1a20' : wy < R2_TILT.surf + 3 ? '#060c10' : '#020406'); continue; }   // the black water
    const wall = x > R2_TOP.edge - 30 - Math.sin(y * 0.08) * 8;                     // its far wall
    Pt.set(x, y, shBand(wall ? R2_ROCK : R2_BACK, (wall ? 0.4 : 0.3) - d * 0.3 + (N(x * 0.1, y * 0.1) - 0.5) * 0.2)); }
  R2_PIT = Pt.done();
  r2DarkMap();
  return R2_TERRAIN;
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
  if(L.tilt) return {k: 0, grey: false};
  const W = L.wake; let k = 1;
  if(W){ const t = W.t, T = R2_WAKE; k = t < T.crawl ? 0 : Math.min(1, (t - T.crawl) / 50); }
  k *= 1 - (JELLY.dim || 0);
  return {k, grey: JELLY.grey};
}
const r2HerAt = () => jellyLightAt();                          // (the kit's: her light as in the Shallows' level 4)
const R2_CORAL_LIGHT = ['255,150,80', '200,90,40', '150,60,30'];   // the coral's: her light's look, in its orange
// the coral's light: the orange puncturing the black, becoming the coral; until it's in his pack
function r2CoralLight(L){
  if(L.coralGot) return 0; const W = L.wake;
  if(W){ const t = W.t, T = R2_WAKE; return t < T.orange ? 0 : Math.min(1, (t - T.orange) / (T.coral - T.orange)); }
  if(L.take && L.take.t >= R2_TAKE.pack[0]) return Math.max(0, 1 - (L.take.t - R2_TAKE.pack[0]) / 30);
  return 1;
}

function drawR2Dark(L, cx, cy){
  if(L.tilt) return;                                                                // (the fall: the overlay has the dark)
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
  r2Hole(g, R2_PAD.x - cx, R2_PAD.y - 4 - cy, 18, 0.35);
  for(const e of R2.eggs.list) if(!e.got) r2Hole(g, e.x - cx, e.y - 4 - cy, 9, 0.35);
  { const open = 1 - R2_UPDOOR.h / R2_UPDOOR.h0;                 // the door's ledge and its door: never lost in the dark (the owner's: he couldn't see it)
    r2Hole(g, (R2_DL.x0 + R2_DL.x1) / 2 - cx, R2_DL.top - 10 - cy, 44 + 10 * open, 0.4 + 0.25 * open); }
  if(R2_UPDOOR.h < R2_UPDOOR.h0) r2Hole(g, R2_UPDOOR.x + 6 - cx, R2_UP.floor - 12 - cy, 36, 0.5 * (1 - R2_UPDOOR.h / R2_UPDOOR.h0));   // daylight from beyond it
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(R2_VEIL, 0, 0);
}
// cracks high in the stair's roof, grey daylight through them: [x, how far its light reaches]
const R2_CRACKS = [[430, 30], [500, 36], [556, 40]];

function drawR2Glow(L, cx, cy){
  ctx.save(); ctx.translate(-cx, -cy);
  if(!L.tilt){ const H = r2HerLight(L), J = r2HerAt();                              // her glow
    if(H.k > 0.02){ ctx.save(); ctx.globalCompositeOperation = 'lighter';
      drawJellyLight(J.x, J.y, jellyLightPulse(), H.k * (H.grey ? 0.5 : 1), H.grey ? ['150,156,160', '110,114,118', '80,84,88'] : null); ctx.restore(); } }
  const ck = r2CoralLight(L);                                                       // the coral, through the dark
  if(ck > 0){ const c = r2CoralAt(L) || {x: R2_CORAL.x, y: R2_CORAL.y, s: 2};
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; drawJellyLight(c.x, c.y - 8, jellyLightPulse(), ck, R2_CORAL_LIGHT); ctx.restore();
    const W = L.wake, form = W ? Math.max(0, Math.min(1, (W.t - R2_WAKE.orange - 10) / (R2_WAKE.coral - R2_WAKE.orange))) : 1;
    if(form < 1){ ctx.globalAlpha = (1 - form) * ck; ctx.fillStyle = '#ffc08a'; ctx.beginPath(); ctx.arc(c.x, c.y - 8, 1 + 4 * ck, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }   // a circle of colour,
    if(form > 0){ ctx.globalAlpha = Math.min(1, form * 1.4); drawCoralPart(c.x, c.y, c.s, form); ctx.globalAlpha = 1; } }   // becoming the coral
  if(R2_DOOR.h < R2_DOOR.h0 && !L.tilt){ const k = 1 - R2_DOOR.h / R2_DOOR.h0;      // grey daylight through the stair's cracks
    for(const [x] of R2_CRACKS){ const top = r2StairY(x) - R2_STAIR.head, ph = 0.6 + 0.4 * Math.sin(frame * 0.01 + x);
      for(let y = top; y < r2StairY(x); y += 2){ const u = (y - top) / R2_STAIR.head; ctx.fillStyle = `rgba(170,180,184,${(0.1 * k * ph * (1 - u * 0.6)).toFixed(3)})`; ctx.fillRect(Math.round(x - 2 + u * 6), y, 4 + Math.round(u * 4), 2); }
      ctx.fillStyle = `rgba(200,206,210,${(0.5 * k).toFixed(2)})`; ctx.fillRect(x - 1, top - 1, 3, 1); } }
  ctx.restore();
  if(!L.tilt) drawCarryLit(R2_CARRY, cx, cy);                                        // the stone and the pad, through it
  ctx.save(); ctx.translate(-cx, -cy);
  for(const e of R2.eggs.list) if(!e.got) visGlow(e.x, e.y - 4, 6, 0.18 + 0.06 * Math.sin(frame * 0.05), JELLY_COL[1]);
  r2ChannelLit(L);
  r2LedgeLit();
  r2LampsLit(L);
  ctx.restore();
}
// THE CHANNEL: cut into the back wall from the pad, along the floor, up the west wall to the upper door: a groove
// with her light's inlay, dead (r2DrawChannel, under the dark). Lit as the light runs up it (L.chan 0-1), and in the
// first lift's glance the pad calls (r2ChannelLit, through the dark): rings rising off it, a pulse a little way up
function r2DrawChannel(){
  for(let i = 1; i < R2_CHAN.length; i++){ const [x0, y0] = R2_CHAN[i - 1], [x1, y1] = R2_CHAN[i];
    const x = Math.min(x0, x1), y = Math.min(y0, y1), w = Math.abs(x1 - x0) + 1, h = Math.abs(y1 - y0) + 1;
    ctx.fillStyle = '#05080a'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#16323a'; ctx.fillRect(x, y, w, h); }
}
function r2ChannelLit(L){
  const seg = (k0, k1, a) => { if(k1 <= k0) return; for(let d = k0 * R2_CHAN_LEN; d <= k1 * R2_CHAN_LEN; d += 1){ const p = r2ChanAt(d / R2_CHAN_LEN);
      ctx.fillStyle = `rgba(150,255,232,${a.toFixed(3)})`; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); } };
  if(L.chan > 0){ seg(0, L.chan, 0.9); const h = r2ChanAt(L.chan); visGlow(h.x, h.y, 10, L.chan < 1 ? 0.6 : 0.2, JELLY_COL[1]); }
  const G = L.glance; if(G){ const T = R2_GLANCE, s = G.t - T.to + 10;            // the pad, calling for the stone
    if(s > 0 && G.t < T.hold + 10){ const a = Math.min(1, s / 15) * (G.t > T.hold ? 1 - (G.t - T.hold) / 10 : 1);
      visGlow(R2_PAD.x, R2_PAD.y - 4, 16 + 4 * Math.sin(s * 0.15), 0.55 * a, JELLY_COL[1]);
      for(let r = 0; r < 3; r++){ const u = ((s + r * 20) % 60) / 60; ctx.strokeStyle = `rgba(150,255,232,${(0.5 * (1 - u) * a).toFixed(3)})`;
        ctx.strokeRect(R2_PAD.x - 5 - u * 4, R2_PAD.y - 10 - u * 22, 10 + u * 8, 2); }
      const k = ((s % 70) / 70) * 0.35; seg(Math.max(0, k - 0.06), k, 0.6 * a); } }     // a pulse a little way up the channel, towards the door
}
// the coral, part made (k 0-1): its pixels come one by one, from its stem out to its lit tips
function drawCoralPart(x, y, s, k){
  if(k >= 1){ drawCoral(x, y, s); return; }
  const [c, h] = MURAL_INGR[1], top = y - 8 * s, X = dx => x + dx * s - (s >> 1), Y = dy => top + (dy + 4) * s, n = Math.ceil(MURAL_CORAL.length * k);
  MURAL_CORAL.slice(0, n).forEach(([dx, dy, lit]) => { ctx.fillStyle = lit ? h : c; ctx.fillRect(X(dx), Y(dy), s, s); });
}

function drawR2Sky(cx, cy){
  ctx.fillStyle = '#020406'; ctx.fillRect(0, 0, VW, VH);                             // (behind the rooms: never seen)
  const H = {water: R2_TOP.ground - 6}; if(H.water - cy <= 0) return;
  drawReefSky(cx, cy, H);
  // the sun breaking through: a rift in the cloud, its light pouring down in shafts (the owner's: grey, as it was,
  // "but there's hope here")
  const wy = H.water - cy, sx = Math.round(120 - cx * 0.02), sy = wy - 104, br = 0.75 + 0.25 * Math.sin(frame * 0.008);
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 46); sg.addColorStop(0, `rgba(255,244,214,${(0.85 * br).toFixed(2)})`); sg.addColorStop(0.3, `rgba(230,222,200,${(0.4 * br).toFixed(2)})`); sg.addColorStop(1, 'rgba(200,200,190,0)');
  ctx.fillStyle = sg; ctx.fillRect(sx - 46, sy - 46, 92, 92);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(let i = 0; i < 6; i++){ const a = 0.35 + i * 0.13 + Math.sin(frame * 0.004 + i) * 0.02, w = 0.03 + (i % 3) * 0.012, len = 260;
    const fl = (0.045 + 0.02 * Math.sin(frame * 0.01 + i * 2.1)) * br;
    ctx.fillStyle = `rgba(255,240,210,${fl.toFixed(3)})`; ctx.beginPath(); ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(a - w) * len, sy + Math.sin(a - w) * len); ctx.lineTo(sx + Math.cos(a + w) * len, sy + Math.sin(a + w) * len); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

function drawR2Terrain(cx, cy, vh){
  const L = LEVEL;
  ctx.drawImage(R2_TERRAIN, cx, cy, VW, vh, 0, 0, VW, vh);
  if(L.tilt) ctx.drawImage(R2_PIT, -cx, R2_TOP.ground - cy);                         // the land gone: the pit under it
}

function r2ArtReset(){ R2_LIFE.motes = Array.from({length: 40}, (_, i) => ({x: hash2(i, 5) * R2.w, y: 60 + hash2(i, 6) * 300, p: hash2(i, 7) * 7})); R2_LIFE.drips = 0; }
function r2ArtTick(L){
  // the drips: far off, echoing, now and then (the dark room's only sound; quieter once the song is up)
  const inA = P.x < R2_A.x1 + 40 && P.y > R2_A.top - 40;
  if(--R2_LIFE.drips <= 0){ R2_LIFE.drips = 70 + Math.floor(Math.random() * 150);
    if(!L.tilt) SND.sfx('drip', 0.7 + Math.random() * 0.6, Math.random() * 1.6 - 0.8, inA ? 0.8 : 0.35, 0.9); }
}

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
  drawMakersPlaque(120, 300, 0.06, false); drawMakersPlaque(700, 216, 0.1, false); drawMakersPlaque(900, 96, 0.08, true); drawMakersPlaque(828, 236, 0.1, false);
  // the doors
  drawMakersFrame(R2_DOOR, REEF_STONE, R2_A.floor); drawAlienDoor(R2_DOOR);
  drawAlienDoor(R2_UPDOOR);
  r2DrawChannel(); r2DrawLamps();
  drawMakersGlyph(R2_UPDOOR.x + 6, R2_UP.roof - 8, R2_UPDOOR.reach >= 1 ? 0.7 : 0.12);
  for(const b of R2_BLOCKS) drawBlock(b);
  drawCarry(R2_CARRY);
  drawR2Mural(L);
}
function drawR2Front(L){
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
// stood up on the crown's ground, worn, the coral grown up its foot. When the land tilts, it tilts with it
function drawR2Mural(L){
  const M = R2_MURAL, E = L.mural, t = E ? E.t : 0, Z = L.tilt;
  if(M.x0 - 40 > camX + VW || M.x + M.w + 40 < camX) return;
  if(Z){ ctx.save(); ctx.translate(R2_TILT.pivot, R2_TOP.ground); ctx.rotate(Z.a); ctx.translate(-R2_TILT.pivot, -R2_TOP.ground);
    ctx.drawImage(R2_CROWN, 0, R2_TOP.ground - 12); }                               // (the crown's ground, tilting)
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
  if(Z) ctx.restore();
}

function drawR2Overlay(L){
  const W = L.wake;
  if(W && W.t < R2_WAKE.rise){ ctx.fillStyle = `rgba(0,0,0,${(1 - W.t / R2_WAKE.rise).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH); }   // up from black
  if(L.ping > 0) drawMuralPing(L.ping);
  const Z = L.tilt; if(!Z || Z.phase !== 'sink') return;
  // the water swallowing them: the world going to black, her glow the last colour on it, teal, deep green, navy, black
  const k = r2Swallow(L), dark = Math.min(1, Z.s / 50);
  ctx.fillStyle = `rgba(0,0,0,${dark.toFixed(3)})`; ctx.fillRect(0, 0, VW, VH);
  const J = r2HerAt(), col = r2SwallowCol(k), u = ease(Math.min(1, Z.s / 70)), a = 1 - k * k;   // (drifting to the screen's middle as the world goes)
  const x = J.x - camX + (VW / 2 - (J.x - camX)) * u, y = J.y - camY + (VH * 0.55 - (J.y - camY)) * u;
  if(a > 0.02){ const [r, g2, b] = hex(col); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    drawJellyLight(x, y, jellyLightPulse(), a * 1.6, [r + ',' + g2 + ',' + b, r + ',' + g2 + ',' + b, r + ',' + g2 + ',' + b]); ctx.restore(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 3); ctx.globalAlpha = 1; }
  if(L.end){ ctx.fillStyle = `rgba(0,0,0,${Math.min(1, L.end.t / 30).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH); }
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
