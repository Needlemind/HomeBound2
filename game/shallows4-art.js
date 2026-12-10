// ═══ The Shallows, level 4: how it looks (the play is in game/shallows4.js) ═══
// The art pass. Under the water nothing looks as it does in the air: the rock takes the sea's colour, worn smooth
// (no weather splitting it into beds), grown over with weed, sponges, coralline and anemones; seagrass on the sand.
// The light comes down through wandering fissures as shafts of sun, streaked and breathing, motes turning in them,
// a net of caustics on the floor where they land. Marine snow drifts down everywhere; seeps breathe strings of
// bubbles; kelp sways. Her mother is the big fish's mother: the same grouper's head, huge, pale, barnacled. The
// blowhole is the makers' work, like the well; the mural stands in a ruin of theirs on the shore.
//   SH4.art.dress            the terrain, painted once: under the water, the wet vaults, the fissures, the shore
//   drawGrottoDark / Light   the dark (with the shafts cut through it) and the light (the shafts, motes, caustics)
//   drawWaterLife            snow, kelp (behind and in front), seeps, a few small fish in the skylight's light
//   drawMother               her, rising: motherArt(gape), painted at true pixel size, cached
//   drawBlowhole, drawBlowholeMouth, drawSh4Mural

// ── the terrain ──
const SH4_UW = ['#071116', '#0c1b21', '#12252b', '#193035', '#213d40', '#2b4b4b', '#385a55', '#486c61', '#5e816f'];
const SH4_UW_BACK = ['#050c10', '#081419', '#0c1a20', '#112328', '#162b2f'];
const SH4_WEED = {wrack: ['#33421b', '#4c5e22', '#6c7e2e', '#93a43e'], dulse: ['#5a1a28', '#86303f', '#b04e5c'],
  lettuce: ['#3c9a50', '#62c46c', '#94e08e'], grass: ['#1c5442', '#2a7052', '#44966a', '#76c282']};
SH4.art = {mass: true, dress(T, N, O){
  const {solidAt, isSand, mix, mul, has, W} = O, h = hash2, TW = T.w, TH = T.h, d = T.d, X1 = 2100;
  const rgb = i => { const v = d[i]; return [v & 255, (v >> 8) & 255, (v >> 16) & 255]; };
  const isGrass = i => { const [r, g, b] = rgb(i); return SH_MAT.grass.some(c => { const q = hex(c); return q[0] === r && q[1] === g && q[2] === b; }); };
  const open = (x, y) => !solidAt(x, y);
  // 0 the engine's grass on rock under the water: gone (weed grows there instead, below)
  for(let y = W; y < TH; y++) for(let x = 0; x < X1; x++){ const i = y * TW + x; if((d[i] >>> 24) && !solidAt(x, y) && isGrass(i)) d[i] = 0; }
  // 1 under the ground and the water: below the turf every rock is re-made, the beds gone: worn smooth and pitted,
  // big soft blotches, its top edges catching the light, its undersides dark, corners rounded off. Under the water
  // it takes the sea's colour (darker deeper), over it the wet black-green of a cave; the back of the grotto
  // darker still; the sand cool and dim, the deeper the darker. (The turf's soil fades into it over a few rows)
  const Y0 = SH4_PT + 12, FADE = 16, inShaft = (x, y) => x >= SH4_SHAFT.x && x < SH4_SHAFT.x + SH4_SHAFT.w && y < SH4_DT;
  const SH4_CAVE = ['#070b0d', '#0c1316', '#121b1e', '#192427', '#212e30', '#2b3a3a', '#374844'];
  for(let pass = 0; pass < 2; pass++){ const kill = [];                                            // corners rounded (cosmetic: a pixel or two)
    for(let y = Y0; y < TH; y++) for(let x = 33; x < X1; x++){ if(!solidAt(x, y) || isSand(x, y) || !has(x, y)) continue;
      let o = 0; for(let j = -1; j <= 1; j++) for(let k = -1; k <= 1; k++) if((j || k) && open(x + k, y + j) && !has(x + k, y + j)) o++;
      if(o >= 5) kill.push([x, y]); }
    for(const [x, y] of kill) O.clear(x, y); }
  const near = (x, y, dx, dy, n) => { for(let k = 1; k <= n; k++) if(open(x + dx * k, y + dy * k)) return k; return 0; };
  for(let y = Y0; y < TH; y++) for(let x = 0; x < X1; x++){
    const i = y * TW + x; if(!(d[i] >>> 24) || inShaft(x, y) || (x < SH4_CLIFF && y < SH4_R - 30)) continue;
    const old = rgb(i), fade = Math.min(1, (y - Y0) / FADE);
    if(isSand(x, y)){ if(y < W) continue; const deep = Math.max(0, y - SH4_F) / 70;
      mix(x, y, [26, 78, 88], 0.42 + Math.min(0.4, deep * 0.5)); if(deep > 0) mul(x, y, Math.max(0.35, 1 - deep * 0.6)); continue; }
    const wet = y >= W, deep = Math.max(0, y - SH4_F) / 200, blob = N(x * 0.045 + 50, y * 0.06), pit = N(x * 0.3, y * 0.3 + 9);
    let t;
    if(solidAt(x, y)){ const up = near(x, y, 0, -1, 3), dn = near(x, y, 0, 1, 3), sd = near(x, y, -1, 0, 2) || near(x, y, 1, 0, 2);
      t = 0.28 + blob * 0.38 + (pit > 0.78 ? -0.14 : pit < 0.12 ? 0.06 : 0) - deep;
      const lump = N(x * 0.07 + 90, y * 0.09), lu = N(x * 0.07 + 90, (y + 1) * 0.09);   // worn into lumps: a dark seam, lit above
      if(Math.abs(lump - 0.5) < 0.022) t -= 0.24; else if(Math.abs(lu - 0.5) < 0.022) t += 0.12;
      if(up) t += 0.36 - up * 0.09; else if(dn) t -= 0.2 - dn * 0.04; else if(sd) t += 0.05; else t -= 0.05; }
    else t = (0.12 + blob * 0.32 + (pit > 0.8 ? -0.1 : 0)) - deep;
    const c = hex(solidAt(x, y) ? shBand(wet ? SH4_UW : SH4_CAVE, t) : shBand(wet ? SH4_UW_BACK : SH4_CAVE.slice(0, 3), t * 1.3));
    T.set(x, y, fade >= 1 ? c : [0, 1, 2].map(j => Math.round(old[j] + (c[j] - old[j]) * fade))); }
  // 1b the beach under the sea (past the mural): the sand goes the sea's colour, darker deeper
  for(let y = W; y < TH; y++) for(let x = SH4_REEF.x; x < TW; x++){ if(!has(x, y) || !isSand(x, y)) continue;
    const deep = (y - W) / 110; mix(x, y, [30, 70, 90], Math.min(0.75, 0.35 + deep * 0.5)); if(deep > 0.4) mul(x, y, Math.max(0.5, 1.2 - deep)); }
  { const S0 = SH4_BEACH[0], SL = SH4_BEACH[SH4_BEACH.length - 1];   // the engine's grass off the stair (it is built, kept)
    for(let y = SH4_PT - 8; y < TH; y++) for(let x = S0[0]; x < SL[0] + SL[1]; x++){ const i = y * TW + x; if((d[i] >>> 24) && !solidAt(x, y) && isGrass(i)) d[i] = 0; } }
  // 1c the makers' stair: courses of cut stone (a course to each riser, blocks two treads long, the joints staggered),
  // every tread's front edge lit and worn, the riser under it in shadow; under the sea the stone takes its colour,
  // darker deeper, weed and coralline creeping over the lower steps
  { const S0 = SH4_BEACH[0], SL = SH4_BEACH[SH4_BEACH.length - 1], x1 = SL[0] + SL[1], R = SH4_STAIR.rise, TR = SH4_STAIR.tread;
    const STONE = ['#2e2a28', '#3a3634', '#4e4844', '#625a54', '#787068', '#8e857a', '#a49a8c'];
    for(let x = S0[0]; x < x1; x++) for(let y = SH4_PT; y < TH; y++){ if(!has(x, y) || !solidAt(x, y)) continue;
      const cy = Math.floor((y - SH4_PT) / R), ry = (y - SH4_PT) % R, bx = (x - S0[0] + (cy & 1) * TR) % (TR * 2);
      const top = open(x, y - 1), front = open(x + 1, y) || open(x + 1, y - 1), under = ry === R - 1, joint = bx === 0;
      let t = 0.5 + (h(x >> 1, y >> 1) - 0.5) * 0.12 + (N(x * 0.08, y * 0.08) - 0.5) * 0.18 + (h(Math.floor((x - S0[0] + (cy & 1) * TR) / (TR * 2)), cy) - 0.5) * 0.14;
      if(top) t += 0.32; else if(ry === 0 && !joint) t += 0.1;            // the tread lit; each course's top catches a little
      if(under || joint) t -= 0.3;                                         // the joints
      if(front && !top) t += 0.12;                                          // the step's nose, worn
      if(top && h(x, 777) < 0.07) t -= 0.25;                              // chips out of the edge
      let c = hex(shBand(STONE, t)); T.set(x, y, c);
      const deepIn = (y - (sh4BeachTop(x))) / 60; if(deepIn > 0) mul(x, y, Math.max(0.35, 1 - deepIn * 0.5));   // the mass of it, dark within
      if(y >= W){ const dp = (y - W) / 110; mix(x, y, [30, 70, 90], Math.min(0.75, 0.38 + dp * 0.5)); if(dp > 0.4) mul(x, y, Math.max(0.5, 1.2 - dp)); }
      if(top && y > W + 4 && h(x, 778) < 0.3) T.set(x, y - 1, h(x, 779) < 0.5 ? '#3c6a4a' : '#8a4a5a'); } }   // weed and coralline on the drowned treads
  // 2 the vaults over the water: wet and dark, a black band of the splash just above the waterline, mussels and
  // barnacles at it, a glisten here and there; the sealed ones smoother, never weathered by air
  for(const dm of SH4_DOMES) for(let x = dm.x0 - 14; x < dm.x1 + 14; x++) for(let y = SH4_DT - 8; y < W + 3; y++){
    if(!has(x, y) || (x >= SH4_SHAFT.x && x < SH4_SHAFT.x + SH4_SHAFT.w)) continue;
    if(y > W - 7 && y < W && N(x * 0.2, y * 0.3 + 5) > 0.35 - (y - W + 7) * 0.08) mix(x, y, '#0a0d0e', 0.7);
    const face = solidAt(x, y) && (open(x - 1, y) || open(x + 1, y) || open(x, y + 1));
    if(face && y >= W - 3 && y <= W + 2){ const r = h(x * 3, y * 5);
      if(r < 0.25){ T.set(x, y, '#1c2230'); T.set(x, y - 1, '#46587a'); } else if(r < 0.34) T.set(x, y, '#d0cbbd'); }
    if(face && y < W - 3 && h(x, y * 7) < 0.05) T.set(x, y, '#9ec8c4'); }
  // 3 weed: on the rock under the water wrack, dulse, sea lettuce and pink coralline at the edges; seagrass in
  // patches on the sand. (Below the waterline by a margin, so nothing sticks up out of a dome's water.)
  const blade = (x, y, n, pal, lean, ph) => { for(let k = 1; k <= n; k++){ const yy = y - k; if(yy < W + 2) break;
    const xx = x + Math.round(Math.sin(k * 0.55 + ph) * 0.8 + k * lean); T.set(xx, yy, pal[Math.min(pal.length - 1, Math.floor(k / n * pal.length))]); } };
  for(let x = 33; x < X1; x++) for(let y = W + 3; y < TH - 2; y++){
    if(!solidAt(x, y) || solidAt(x, y - 1)) continue;
    if(isSand(x, y)){ if(N(x * 0.035, 3.3) > 0.52 && h(x, 7) < 0.55) blade(x, y, 3 + Math.floor(h(x, 8) * 7), SH4_WEED.grass, (h(x, 9) - 0.5) * 0.3, x * 0.7); continue; }
    const r = h(x, y * 3 + 1), edge = open(x - 1, y) || open(x + 1, y) || open(x - 2, y) || open(x + 2, y);
    if(edge && h(x, 31) < 0.6) T.set(x, y, h(x, 32) < 0.5 ? '#c86f86' : '#e092a2');                       // coralline, pink at the edges
    if(r < 0.12) blade(x, y, 4 + Math.floor(h(x, 33) * 8), SH4_WEED.wrack, (h(x, 34) - 0.5) * 0.25, x);
    else if(r < 0.17) blade(x, y, 3 + Math.floor(h(x, 35) * 4), SH4_WEED.dulse, (h(x, 36) - 0.5) * 0.4, x * 1.3);
    else if(r < 0.22){ T.set(x, y - 1, SH4_WEED.lettuce[1]); T.set(x + 1, y - 1, SH4_WEED.lettuce[2]); T.set(x, y - 2, SH4_WEED.lettuce[0]); }
    else if(r < 0.235){ for(const [dx, dy, c] of [[0, 0, '#8c2e26'], [1, 0, '#a83a2c'], [2, 0, '#8c2e26'], [0, -1, '#c84c34'], [1, -1, '#d85a3c'], [2, -1, '#c84c34'],
      [-1, -2, '#f09a72'], [1, -2, '#e8785a'], [3, -2, '#f09a72'], [0, -3, '#e8785a'], [2, -3, '#e8785a']]) T.set(x + dx, y + dy - 1, c); }   // an anemone
    else if(r < 0.24){ for(const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 1], [2, 1]]) T.set(x + dx, y + dy - 1, dy ? '#e8823a' : '#f4a04a'); }   // a starfish
  }
  // 4 on the faces under the water: sponges, coralline crusts, white tube worms; the roof's underside hung with weed
  for(let y = W + 1; y < TH; y++) for(let x = 33; x < X1; x++){
    if(!solidAt(x, y)) continue;
    const exposed = open(x - 1, y) || open(x + 1, y) || open(x, y + 1) || open(x, y - 1); if(!exposed) continue;
    const n = N(x * 0.11 + 30, y * 0.13);
    if(n > 0.8 && h(x, y) < 0.6) T.set(x, y, n > 0.86 ? '#f0a24a' : '#c8702e');
    else if(n < 0.16 && h(x, y + 9) < 0.5) T.set(x, y, '#b45e78');
    else if(h(x * 7, y) < 0.025) T.set(x, y, '#e6efe9');
    if(open(x, y + 1) && y < SH4_F - 8 && h(x, 61) < 0.13){ const n2 = 2 + Math.floor(h(x, 62) * 7);   // hanging from the roof
      for(let k = 1; k <= n2; k++){ if(solidAt(x, y + k)) break; T.set(x + Math.round(Math.sin(k * 0.8 + x) * 0.6), y + k, k > n2 - 2 ? '#5ea070' : '#2e6a4e'); } } }
  // 5 the fissures: their walls wet and green, moss and fern, lit pale where the sun reaches; roots hanging in from
  // the turf at the lip; grass leaning over it
  for(const k of SH4_CRACKS){ const C0 = sh4CrackAt(k, SH4_PT).bot;
    for(let y = SH4_PT; y < C0 + 2; y++){ const C = sh4CrackAt(k, y);
      for(let x = Math.floor(C.cx - C.hw - 4); x <= Math.ceil(C.cx + C.hw + 4); x++){
        if(!has(x, y) || !solidAt(x, y)) continue;
        const near = Math.min(Math.abs(x + 0.5 - (C.cx - C.hw)), Math.abs(x + 0.5 - (C.cx + C.hw)));
        if(near < 1.6) mix(x, y, y - SH4_PT < 40 ? '#e8e2c8' : '#9ec4b6', 0.3 * (1 - (y - SH4_PT) / (C0 - SH4_PT + 1)));
        if(near < 3 && N(x * 0.3, y * 0.25) > 0.5) mix(x, y, h(x, y) < 0.5 ? '#3e6a34' : '#567e3a', 0.7);
        if(near < 2 && h(x * 5, y) < 0.04) T.set(x, y, '#7ab84c'); } }
    for(let i = 0; i < (k.sky ? 7 : 3); i++){ const C = sh4CrackAt(k, SH4_PT + 1), x = Math.round(C.cx - C.hw + 1 + h(i, k.c) * (C.hw * 2 - 2)), n = 4 + Math.floor(h(i, k.c + 1) * (k.sky ? 16 : 7));
      for(let j = 0; j < n; j++){ const xx = x + Math.round(Math.sin(j * 0.4 + i) * 0.9); if(solidAt(xx, SH4_PT + j)) break; T.set(xx, SH4_PT + j, j % 4 === 3 ? '#4a3a2a' : '#33281e'); } }
    for(let x = Math.floor(k.c - 7); x < k.c + 8; x++) if(h(x, 70) < 0.7 && solidAt(x, SH4_PT) && !solidAt(x, SH4_PT - 1))
      for(let j = 1; j <= 1 + Math.floor(h(x, 71) * 3); j++) T.set(x, SH4_PT - j, SH_MAT.grass[j > 2 ? 2 : 1]); }
  // 7 the boulders on the sand: in front, not perched at its back edge. Rooted: the rock goes on down into the sand a
  // few pixels, a wavy lip of sand over its foot; lit on top, rounded, an ink rim against the dark behind; weed and
  // coralline on top; a shadow on the sand either side
  const BO = ['#0c1b21', '#193035', '#2b4b4b', '#3e6058', '#56786a', '#7a9c84', '#9ec0a4'];
  for(const b of SH4_BOULDERS){ const y0 = SH4_F - b.h, x1 = b.x + b.w - 1, R = 3, foot = SH4_F + 4;
    const inside = (x, y) => { if(x < b.x || x > x1 || y < y0) return false; const dx = Math.max(b.x + R - x, x - (x1 - R), 0), dy = Math.max(y0 + R - y, 0); return dx * dx + dy * dy <= R * R + 1; };
    const sand = x => SH4_F + 1 + Math.round(1.2 + Math.sin(x * 0.7 + b.x) * 1.1 + h(x, 505) * 0.8);   // the lip of sand over its foot
    for(let y = y0; y < foot; y++) for(let x = b.x; x <= x1; x++){
      if(!inside(x, y)){ if(y < SH4_F) T.set(x, y, SH4_UW_BACK[2]); continue; }
      if(y >= sand(x)) continue;                                                                  // (the sand there, in front)
      const top = !inside(x, y - 1), side = !inside(x - 1, y) || !inside(x + 1, y);
      const u = (y - y0) / b.h, k = (x - b.x) / b.w, n = N(x * 0.2, y * 0.25);
      let t = 0.72 - u * 0.45 - k * 0.25 + (n - 0.5) * 0.22 + (y - y0 < 3 ? 0.18 : 0);
      T.set(x, y, top ? BO[6] : side ? (x === b.x ? BO[3] : '#050c0f') : shBand(BO, t)); }
    for(let x = b.x; x <= x1; x++){ const y = sand(x); mix(x, y, '#e8f0d8', 0.25); }               // the lip catching a little light
    for(let x = b.x + 1; x < x1; x++){ const r = h(x, 501);                                         // on top
      if(r < 0.3) T.set(x, y0, h(x, 502) < 0.5 ? '#c86f86' : '#e092a2');
      else if(r < 0.42) blade(x, y0, 3 + Math.floor(h(x, 503) * 5), SH4_WEED.wrack, (h(x, 504) - 0.5) * 0.3, x); }
    for(const side of [-1, 1]) for(let d = 1; d <= 6; d++){ const x = side < 0 ? b.x - d : x1 + d;     // its shadow on the sand either side
      for(let j = 0; j < 3; j++) mul(x, SH4_F + j, 0.5 + d * 0.08 + j * 0.06); } }
  // 6 the shore: turf over the rock (a dark band of soil, grass over the edges), thrift and trefoil here and there
  for(let x = SH4_CLIFF; x < SH4_REEF.x; x++){ let y = 0; while(y < TH && !solidAt(x, y)) y++; if(y >= W) continue;
    if(h(x, 401) < 0.85) mix(x, y + 1, '#4a3828', 0.75);
    if(h(x, 402) < 0.55) mix(x, y + 2, '#30241a', 0.6);
    if(h(x, 409) < 0.05){ const yel = h(x, 410) < 0.3, st = 2 + Math.floor(h(x, 411) * 2);
      for(let k = 1; k < st; k++) T.set(x, y - k, SH_MAT.grass[1]); T.set(x, y - st, yel ? '#f4d24a' : '#f4a8c8'); } }
}};

// where the floor is at each x under the water (for caustics, kelp and seeps): the first rock or sand below the roof
let SH4_TOPS = null;
function sh4Top(x){
  if(!SH4_TOPS){ SH4_TOPS = new Int16Array(2100).fill(SH4.h);
    for(const s of SH4.solids){ if(s.mat === 'door' || s.y < SH4_W) continue;
      for(let i = Math.max(0, s.x); i < Math.min(2100, s.x + s.w); i++) if(s.y < SH4_TOPS[i]) SH4_TOPS[i] = s.y; } }
  return SH4_TOPS[Math.max(0, Math.min(2099, Math.round(x)))];
}

// ── the water: the dark under the shelf; the sealed domes' water down to their air (round the vault) ──
SH4.waterLook.back = (cx, cy) => {
  const y0 = SH4_F + SH4_SHELF - cy, x0 = 1700 - cx, gr = ctx.createLinearGradient(0, y0, 0, y0 + 70);
  gr.addColorStop(0, 'rgba(2,6,12,0.55)'); gr.addColorStop(1, 'rgba(2,6,12,1)');
  ctx.fillStyle = gr; ctx.fillRect(x0, y0, 400, SH4.h - cy - y0);
};
SH4.waterLook.front = (cx, cy) => {
  const L = LEVEL, W = waterLook();
  { const x0 = SH4_REEF.x - cx; if(x0 < VW){ const gr = ctx.createLinearGradient(x0, 0, x0 + 260, 0);   // the reef's water: darker, murkier
      gr.addColorStop(0, 'rgba(14,10,26,0)'); gr.addColorStop(1, 'rgba(14,10,26,0.38)');
      ctx.fillStyle = gr; ctx.fillRect(Math.max(0, x0), SH4_W + 1 - cy, VW, VH); } }
  for(const dm of SH4_DOMES){ if(dm.sealed === undefined) continue;
    const sy = sh4SurfY(L, dm); if(dm.x1 - cx < 0 || dm.x0 - cx > VW) continue;
    for(let x = dm.x0; x < dm.x1; x++){ const v = sh4Vault(x), top = Math.max(v, Math.round(sy)); if(top >= SH4_W) continue;
      ctx.fillStyle = 'rgba(30,110,140,0.42)'; ctx.fillRect(x - cx, top + 1 - cy, 1, SH4_W - top);
      if(sy > v + 1){ const s = Math.sin(x * 0.15 + frame * 0.05) + Math.sin(x * 0.07 - frame * 0.03);
        ctx.fillStyle = s > 1.2 ? W.surf[0] : s > 0.2 ? W.surf[1] : W.surf[2]; ctx.fillRect(x - cx, Math.round(sy) - cy + (s > 1.4 ? -1 : 0), 1, 1); } } }
  for(const dm of SH4_DOMES){ if(dm.sealed !== undefined && sh4SurfY(L, dm) >= SH4_W - 1) continue;   // the surface from beneath: a bright skin, rippling
    for(let x = dm.x0; x < dm.x1; x += 1){ const sy = dm.sealed === undefined ? SH4_W : sh4SurfY(L, dm); if(sh4Vault(x) > sy - 1) continue;
      const s = Math.sin(x * 0.21 - frame * 0.06) + Math.sin(x * 0.09 + frame * 0.04);
      if(s > 0.9){ ctx.fillStyle = `rgba(200,250,255,${(0.12 + (s - 0.9) * 0.12).toFixed(2)})`; ctx.fillRect(x - cx, Math.round(sy) + 2 - cy, 1, 1); } } }
};

// ── the well's shaft over the first dome (level 3's, its deep part: game/kit.js) and the vents ──
let SH4_SHAFT_IMG = null;
function drawShaft(){
  const S = SH4_SHAFT;
  if(camY > SH4_DT) return;
  ctx.drawImage(SH4_SHAFT_IMG || (SH4_SHAFT_IMG = makersShaftImg(S.w, SH4_DT, false)), S.x, 0);
  drawShaftRings(S.x, S.w, 0, SH4_DT, 40, 0.12);
}
function drawVent(L, v){                                       // (the owner's, 2026-12-10: it drinks the water down, not blows air in)
  const on = v.on(), dm = sh4Pocket(v.i), top = Math.max(v.top, sh4Vault(v.x + 12), sh4SurfY(L, dm));
  drawSpoutMouth(v, on ? 0.8 : 0.1 + 0.2 * (0.5 + 0.5 * Math.sin(frame * 0.05)), false);
  const cx = v.x + v.w / 2, mouth = v.base - 5, n = on ? 44 : 2, H = mouth - top - 2;
  for(let i = 0; i < n; i++){                                   // specks in the water, drawn in and down, spiralling, faster as they near it
    const u = ((frame * (on ? 0.7 : 0.25) + i * 29) % 60) / 60, e = u * u, r = (1 - e) * (on ? 24 : 3) * (0.5 + hash2(i, 3) * 0.7);
    const a = frame * 0.06 + i * 2.3 + e * 6, x = cx + Math.cos(a) * r, y = mouth - 1 - (1 - e) * H * (0.25 + hash2(i, 5) * 0.75);
    const al = Math.min(1, u * 3) * (1 - Math.max(0, u - 0.9) * 10);   // fading in out in the water, gone into the mouth
    ctx.fillStyle = i % 3 ? `rgba(200,236,240,${(0.85 * al).toFixed(2)})` : `rgba(150,210,190,${(0.75 * al).toFixed(2)})`;
    const big = i % 5 === 0; ctx.fillRect(Math.round(x), Math.round(y), big ? 2 : 1, big || (u > 0.65 && i % 2) ? 2 : 1);   // (streaked as they rush in)
    if(u > 0.55){ const pa = a - 0.35, pr = r * 1.25, px = cx + Math.cos(pa) * pr, py = y - 2 - (1 - u) * 3; ctx.fillStyle = `rgba(200,236,240,${(0.3 * al).toFixed(2)})`; ctx.fillRect(Math.round(px), Math.round(py), 1, 1); } }   // a trail behind it
  if(on){ const g = ctx.createRadialGradient(cx, mouth, 0, cx, mouth, 10); g.addColorStop(0, 'rgba(0,6,10,0.7)'); g.addColorStop(1, 'rgba(0,6,10,0)');   // the mouth dark: drinking
    ctx.fillStyle = g; ctx.fillRect(cx - 10, mouth - 10, 20, 12); }
  if(on){ const sy = top;                                        // the water's surface drawn down over it: a dip, ripples running in to it
    for(let k = 0; k < 4; k++){ const ph = ((frame * 0.6 + k * 9) % 36) / 36, half = Math.round(4 + (1 - ph) * 14);
      ctx.fillStyle = `rgba(230,250,255,${(0.45 * ph).toFixed(2)})`; ctx.fillRect(Math.round(cx - half), sy + 1, 2, 1); ctx.fillRect(Math.round(cx + half - 2), sy + 1, 2, 1); }
    ctx.fillStyle = 'rgba(10,30,40,0.5)'; ctx.fillRect(Math.round(cx - 3), sy, 6, 1); ctx.fillRect(Math.round(cx - 1), sy + 1, 2, 1); }
}

// ── the light ──
// a shaft of sun: from a fissure's foot down to the floor, leaning a little (the sun is high in the east), made of
// streaks that breathe slowly and fade as they go down; where it lands, a pool
const SH4_LEAN = -0.16;
function sh4Shaft(k){
  const C = sh4CrackAt(k, sh4CrackAt(k, SH4_PT).bot - 1), top = C.bot, x0 = C.cx, w0 = Math.max(5, C.hw * 2.6);
  const foot = sh4Top(x0 + SH4_LEAN * 60), drop = foot - top, x1 = x0 + SH4_LEAN * drop, w1 = w0 + (k.sky ? 46 : 28);
  return {top, foot, x0, x1, w0, w1, n: k.sky ? 7 : 4};
}
function sh4Streaks(g, S, cx, cy, a, fill){                    // the streaks of one shaft (g: a canvas context; fill(a): its colour)
  // From the fissure's mouth they fan out, each fading in from nothing over its first pixels (no hard line where the
  // rock ends), each starting a little lower than the last, soft at the edges (a faint wide pass round a core)
  for(let i = 0; i < S.n; i++){ const u = (i + 0.5) / S.n - 0.5, wk = 0.35 + hash2(i, S.top) * 0.5, st = Math.round(hash2(i, S.top + 7) * 8);
    const br = 0.6 + 0.4 * Math.sin(frame * 0.012 + i * 1.9 + S.x0) * Math.sin(frame * 0.007 + i);
    const top = S.top + st, bot = S.foot + 8, len = bot - top, ta = u * S.w0 * 0.9, tb = u * S.w1 * 1.6;
    for(const [ww, aa] of [[1.9, 0.35], [1, 1]]){ const wa = S.w0 * wk * 0.6 * ww, wb = S.w1 * wk * 0.6 * ww;
      const gr = g.createLinearGradient(0, top - cy, 0, bot - cy), A = a * br * aa;
      gr.addColorStop(0, fill(0)); gr.addColorStop(Math.min(0.3, 16 / len), fill(A * 0.7)); gr.addColorStop(Math.min(0.45, 34 / len), fill(A));
      gr.addColorStop(0.78, fill(A * 0.45)); gr.addColorStop(1, fill(0));
      g.fillStyle = gr; g.beginPath();
      g.moveTo(S.x0 + ta - wa / 2 - cx, top - cy); g.lineTo(S.x0 + ta + wa / 2 - cx, top - cy);
      g.lineTo(S.x1 + tb + wb / 2 - cx, bot - cy); g.lineTo(S.x1 + tb - wb / 2 - cx, bot - cy); g.closePath(); g.fill(); } }
}
const SH4_DARK = document.createElement('canvas'); SH4_DARK.width = VW; SH4_DARK.height = VH;
function sh4Hole(g, x, y, r, a){ const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.55, `rgba(0,0,0,${a * 0.8})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function sh4Pool(g, x, y, rx, ry, a){ g.save(); g.translate(x, y); g.scale(1, ry / rx); sh4Hole(g, 0, 0, rx, a); g.restore(); }
function drawGrottoDark(L, cx, cy){
  const g = SH4_DARK.getContext('2d'), top = SH4_DT - 6 - cy;
  if(SH4_PT + 8 - cy >= VH) return;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, VW, VH);
  const gt = SH4_PT + 8 - cy, gr = g.createLinearGradient(0, gt, 0, top + 6);
  gr.addColorStop(0, 'rgba(2,10,20,0)'); gr.addColorStop(1, 'rgba(2,10,20,0.88)');
  g.fillStyle = gr; g.fillRect(0, Math.max(0, gt), VW, top + 6 - gt); g.fillStyle = 'rgba(2,10,20,0.88)'; g.fillRect(0, Math.max(0, top + 6), VW, VH);
  { const x0 = 2300 - cx; if(x0 < VW){ const fo = g.createLinearGradient(x0, 0, x0 + 240, 0); fo.addColorStop(0, 'rgba(0,0,0,0)'); fo.addColorStop(1, 'rgba(0,0,0,1)');   // (it fades out under the shore
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = fo; g.fillRect(Math.max(0, x0), 0, VW, VH); g.globalCompositeOperation = 'source-over'; } }                                // past the blowhole: none over the open sea)
  g.globalCompositeOperation = 'destination-out';
  for(const k of SH4_CRACKS){ const S = sh4Shaft(k); if(S.x1 + S.w1 < cx - 20 || S.x0 - S.w1 > cx + VW + 20) continue;
    sh4Streaks(g, S, cx, cy, k.sky ? 0.6 : 0.78, (a) => `rgba(0,0,0,${a.toFixed(3)})`);
    sh4Pool(g, S.x1 - cx, S.foot - cy, S.w1 * 0.9, 9, k.sky ? 0.75 : 0.6);
    if(k.sky) sh4Hole(g, S.x0 - cx, SH4_W - 6 - cy, 64, 0.85); }                                  // the dome's air, lit
  sh4Hole(g, (SH4_DOMES[0].x0 + SH4_DOMES[0].x1) / 2 - 20 - cx, SH4_W - cy, 46, 0.5);    // the well's foot: a grey light down the shaft
  SH4_VENTS.forEach((v, i) => { const dm = sh4Pocket(i), k = L.pk[i];                      // a vent breathing; the air it has planted
    if(v.on()) sh4Hole(g, v.x + 12 - cx, SH4_F - 20 - cy, 34, 0.6);
    if(k > 0) sh4Hole(g, (dm.x0 + dm.x1) / 2 - cx, sh4SurfY(L, dm) - cy, 30 + 30 * k, 0.5 * k); });
  sh4Hole(g, SH4_CONCH.x - cx, SH4_CONCH.y - 5 - cy, 16, 0.7);
  { const F = L.grab ? sh4FishAt(L.grab.t) : null; if(F) sh4Hole(g, F.x - cx, F.y + 14 - cy, 40, 0.75); }   // the big fish, pale in the dark under him
  if(L.pit && L.grab && L.grab.t >= SH4_GRAB.burst) sh4Hole(g, SH4_MOUTH.x - cx, L.pit.mY + 60 - cy, 180, 0.6);   // her, pale, out of the black
  { const tk = sh4Torch(L.open); if(tk > 0) sh4TorchCut(g, cx, cy, tk); }                         // his torch, while it lasts
  const her = !JELLY.grey && !(L.air && L.air.out > 40);       // her glow round him (out, when she flickers)
  const hk = sh4HerLight(L);                                     // (fading out before the slam)
  if(her && hk > 0 && !L.home && !L.follow && !L.mural){ const j = sh4JellyLight(); sh4Hole(g, j.x - cx, j.y - cy, 40, 0.6 * hk); }
  ctx.drawImage(SH4_DARK, 0, 0);
  if(L.grab && hk < 1 && L.grab.t < SH4_GRAB.burst){ ctx.fillStyle = `rgba(0,4,8,${(0.45 * (1 - hk)).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH); }   // and the whole place sinks into the black: a breath, then the slam
}
// over the dark: the shafts themselves, faintly (the light in the water), motes turning in them, caustics where
// they land (a net of light, wandering), and a sparkle where the skylight's falls on the dome's water
// where she is on his back (the middle of her body, measured off the hero's sprites): her light comes from there
function sh4JellyLight(){ return {x: P.x + (P.dir > 0 ? -1 : 11), y: P.y + P.h - 17}; }
function drawGrottoLight(L, cx, cy){
  if(SH4_DT - 6 - cy >= VH) return;
  { const tk = sh4Torch(L.open); if(tk > 0 && L.open.wet > SH4_OPEN.fade * 0.5) sh4TorchTint(cx, cy, tk); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  { const her = !JELLY.grey && !(L.air && L.air.out > 40);                                      // her light, teal, round him: it's
    if(her && !L.home && !L.follow && !L.mural && (!L.open || L.open.wet)){                       // hers, not a lamp (strongest once
      const k = L.open ? Math.max(0, Math.min(1, ((L.open.down || 0) - SH4_LOOK.fail) / 50)) : 1, p = (0.85 + 0.15 * Math.sin(frame * 0.07)) * sh4HerLight(L);   // the torch has died)
      const j = sh4JellyLight(), gx = j.x - cx, gy = j.y - cy, gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, 40);
      gr.addColorStop(0, `rgba(74,224,196,${(0.24 * p * (0.25 + 0.75 * k)).toFixed(3)})`);
      gr.addColorStop(0.4, `rgba(40,170,150,${(0.09 * p * (0.25 + 0.75 * k)).toFixed(3)})`); gr.addColorStop(1, 'rgba(26,138,128,0)');
      ctx.fillStyle = gr; ctx.fillRect(gx - 40, gy - 40, 80, 80); } }
  for(const k of SH4_CRACKS){ const S = sh4Shaft(k); if(S.x1 + S.w1 < cx - 20 || S.x0 - S.w1 > cx + VW + 20) continue;
    sh4Streaks(ctx, S, cx, cy, k.sky ? 0.2 : 0.2, (a) => `rgba(210,250,225,${a.toFixed(3)})`);
    for(let i = 0; i < (k.sky ? 22 : 8); i++){                                                  // motes, drifting down and across
      const u = ((frame * (0.0015 + hash2(i, 3) * 0.002) + hash2(i, 1)) % 1), v = hash2(i, 2) - 0.5;
      const y = S.top + u * (S.foot - S.top), w = S.w0 + (S.w1 - S.w0) * u, x = S.x0 + (S.x1 - S.x0) * u + v * w * 1.2 + Math.sin(frame * 0.02 + i) * 2;
      const a = Math.sin(u * Math.PI) * (0.35 + 0.35 * Math.sin(frame * 0.05 + i * 2.3));
      if(a > 0.05){ ctx.fillStyle = `rgba(255,250,220,${a.toFixed(2)})`; ctx.fillRect(Math.round(x - cx), Math.round(y - cy), 1, 1); } }
    const span = Math.round(S.w1 * 0.95), f = frame;                                           // caustics on the floor
    for(let dx = -span; dx <= span; dx++){ const x = Math.round(S.x1 + dx), y = sh4Top(x), fall = 1 - Math.abs(dx) / (span + 1);
      if(y >= SH4.h) continue;
      const c = Math.sin(x * 0.33 + f * 0.045 + Math.sin(x * 0.11 - f * 0.03) * 2.6) + Math.sin(x * 0.19 - f * 0.037);
      if(c > 1.05){ ctx.fillStyle = `rgba(210,255,235,${(0.5 * fall * Math.min(1, c - 1.05 + 0.3)).toFixed(2)})`; ctx.fillRect(x - cx, y - cy, 1, 1);
        if(c > 1.4){ ctx.fillStyle = `rgba(210,255,235,${(0.25 * fall).toFixed(2)})`; ctx.fillRect(x - cx, y + 1 - cy, 1, 1); } } }
    { const r = k.sky ? 22 : 14, gx = S.x0 - cx, gy = S.top + 1 - cy;                         // where it leaves the rock: a soft spill
      ctx.save(); ctx.translate(gx, gy); ctx.scale(1, 0.45); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      gr.addColorStop(0, `rgba(216,255,232,${k.sky ? 0.32 : 0.24})`); gr.addColorStop(1, 'rgba(216,255,232,0)');
      ctx.fillStyle = gr; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); }
    if(k.sky) for(let i = 0; i < 5; i++){ const x = S.x0 - 10 + ((i * 17 + (frame >> 3) * 7) % 22), s = Math.sin(frame * 0.2 + i * 2);   // sun on the dome's water
      if(s > 0.3){ ctx.fillStyle = `rgba(255,255,230,${(s * 0.7).toFixed(2)})`; ctx.fillRect(Math.round(x - cx), SH4_W - cy, 1, 1); } } }
  ctx.restore();
}

// ── inside her, and up the blowhole (screen space, over everything): only Jelly. In the dark she is open as wide as
// her bell in the sky (the same drawing, so the chute after is no surprise), round him, rocking with her. Then the
// whoosh: the blowhole's shaft (the makers' panels and rings, as the well's) rushing down past her, faster and
// faster, streaks and bubbles, daylight growing at the top; she folds tight, tentacles streaming, as she's driven up;
// a flash, and out (on his back, then open in the sky)
let SH4_WHOOSH_IMG = null;
function drawSh4Inside(t){
  const G = SH4_GRAB, k = Math.min(1, (t - G.shut) / 6), cx = VW / 2;
  ctx.fillStyle = `rgba(0,0,0,${k.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH);
  if(t < G.whoosh){                                              // in the dark: open wide round him, rocking
    const sway = Math.sin(t * 0.05) * 3, y = VH / 2 - 8 + Math.sin(t * 0.08) * 1.5;
    visGlow(cx + sway, y + 8, 34, 0.35, JELLY_COL[1]);
    drawCanopy(cx + sway, y, 26, 11, 6, null);
    for(let i = 0; i < 10; i++){ const u = ((t * 1.2 + i * 47) % 220) / 220; plot(cx - 50 + (i * 23) % 100, -10 + u * (VH + 20), 'rgba(160,230,255,0.4)'); }
    return; }
  const u = (t - G.whoosh) / (G.spit - G.whoosh), sp = 2 + 26 * u * u, W = 112, x0 = Math.round(cx - W / 2);
  const s = t - G.whoosh, D = G.spit - G.whoosh, pos = 2 * s + 26 * s ** 3 / (3 * D * D), off = Math.round(pos % 14);   // (how far up he's come: the sum of the speed)
  const img = SH4_WHOOSH_IMG || (SH4_WHOOSH_IMG = makersShaftImg(W, VH + 28, false));
  ctx.save(); ctx.globalAlpha = Math.min(1, s / 12);             // (coming up out of the dark)
  ctx.drawImage(img, x0, off - 14);                              // the shaft's walls, rushing down
  for(let ry = off - 14 + 6; ry < VH; ry += 14){ ctx.fillStyle = `rgba(120,255,230,${(0.25 + 0.4 * u).toFixed(2)})`; ctx.fillRect(x0 + 2, ry, W - 4, 1);   // its rings, lit
    if(sp > 8){ ctx.fillStyle = `rgba(120,255,230,${(0.12 * u).toFixed(2)})`; ctx.fillRect(x0 + 2, ry - Math.round(sp * 0.6), W - 4, Math.round(sp * 0.6)); } }   // (smeared by the speed)
  { const hole = ctx.createLinearGradient(x0, 0, x0 + W, 0);       // round: its middle the far wall, darker; its sides near, lit
    hole.addColorStop(0, 'rgba(0,0,0,0)'); hole.addColorStop(0.2, 'rgba(0,0,0,0.25)'); hole.addColorStop(0.5, 'rgba(0,0,0,0.5)'); hole.addColorStop(0.8, 'rgba(0,0,0,0.25)'); hole.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hole; ctx.fillRect(x0, 0, W, VH);
    ctx.fillStyle = 'rgba(120,255,230,0.35)'; ctx.fillRect(x0, 0, 1, VH); ctx.fillRect(x0 + W - 1, 0, 1, VH); }   // its edges
  for(let i = 0; i < 18; i++){ const a = hash2(i, 5), len = 3 + sp * (0.6 + a), yy = ((pos * (0.5 + a * 0.5) + i * 61) % (VH + 40)) - 20;   // streaks and bubbles, streaming down
    ctx.fillStyle = `rgba(190,240,255,${(0.25 + 0.35 * a).toFixed(2)})`; ctx.fillRect(Math.round(x0 + 8 + a * (W - 16)), Math.round(yy), 1, Math.round(len)); }
  const sky = ctx.createLinearGradient(0, 0, 0, VH * 0.6); sky.addColorStop(0, `rgba(220,250,255,${(0.9 * u * u).toFixed(3)})`); sky.addColorStop(1, 'rgba(220,250,255,0)');
  ctx.fillStyle = sky; ctx.fillRect(x0, 0, W, VH);               // daylight down the shaft from the top, growing
  ctx.restore();
  const f = Math.min(1, u * 1.6), w = Math.round(26 - 14 * f), h = Math.round(11 + 4 * f);   // she folds tight, driven up, tentacles streaming
  const y = VH / 2 - 8 - 18 * u * u + Math.sin(t * 0.7) * 0.6 * u;
  visGlow(cx, y + 8, 22, 0.4, JELLY_COL[1]);
  drawCanopy(cx, y, w, h, Math.round(6 + 10 * f), null);
  if(u > 0.88){ ctx.fillStyle = `rgba(240,255,255,${((u - 0.88) / 0.12).toFixed(2)})`; ctx.fillRect(0, 0, VW, VH); }   // out, into the light
}

// ── the way on, past the mural (the owner's): the sky clouding over, the reef rising out of the sea, sharp and
// angry, dark fish in its water; the wall that rises behind him
// how clouded, by where the view is: 0 over the mural's shore, 1 over the reef
const sh4Mood = cx => Math.max(0, Math.min(1, (cx + VW / 2 - 2520) / 180));
const sh4Storm = cx => Math.max(0, Math.min(1, (cx + VW / 2 - 2760) / 220));   // and darker still out over the reef: ominous at the end
let SH4_BANKS = null;
function sh4Banks(){                                          // heavy cloud banks, grey, painted once (soft, no outline)
  if(SH4_BANKS) return SH4_BANKS;
  const NZ = noise2(77, 64);
  return SH4_BANKS = [0, 1, 2, 3].map(k => { const W = 360, H = 84, T = new Pix(W, H);   // (the owner's: more ominous) heavy, dark-bellied, a thin lit rim
    for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
      const env = Math.sin(Math.PI * x / (W - 1)) ** 0.5;                                       // thinning to nothing at either end
      const top = H * 0.45 - env * (22 + NZ(x * 0.035, k * 7) * 16 + Math.sin(x * 0.07 + k) * 5);   // billowing on top
      const bot = H * 0.45 + env * (12 + NZ(x * 0.05 + 40, k * 5) * 16 + (NZ(x * 0.11, k * 3 + 1) - 0.5) * 8);   // ragged underneath, sagging
      if(y < top || y > bot) continue;
      const u = (y - top) / (bot - top + 1), t = (u < 0.06 ? 0.85 : 0.55 - u * 0.55) + NZ(x * 0.08, y * 0.1 + k) * 0.18;
      T.set(x, y, shBand(['#14181f', '#1e232b', '#2a3038', '#384048', '#4a525a', '#646c72'], t)); }
    return T.done(); });
}
function drawSh4Weather(cx, cy){
  const m = sh4Mood(cx); if(m <= 0) return;
  const st = sh4Storm(cx), sy = -Math.round(cy * 0.3), hz = SH_HZ + sy;
  const gr = ctx.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, `rgba(${Math.round(64 - 30 * st)},${Math.round(72 - 32 * st)},${Math.round(86 - 34 * st)},${(0.8 * m + 0.15 * st).toFixed(3)})`); gr.addColorStop(1, `rgba(${Math.round(112 - 30 * st)},${Math.round(120 - 30 * st)},${Math.round(130 - 28 * st)},${(0.58 * m + 0.1 * st).toFixed(3)})`);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, hz);              // the blue gone grey, the sun behind it
  { const sx = Math.round(234 - cx * 0.01) + 11, sy0 = Math.round(18 + sy * 0.2) + 11, sg = ctx.createRadialGradient(sx, sy0, 0, sx, sy0, 26);   // the sun veiled
    sg.addColorStop(0, `rgba(150,158,166,${(0.85 * m).toFixed(3)})`); sg.addColorStop(1, 'rgba(150,158,166,0)'); ctx.fillStyle = sg; ctx.fillRect(sx - 26, sy0 - 26, 52, 52); }
  ctx.fillStyle = `rgba(30,40,52,${(0.4 * m + 0.2 * st).toFixed(3)})`; ctx.fillRect(0, hz, VW, VH - hz);   // the sea dull under it, leaden at the last
  ctx.save(); ctx.globalAlpha = m;
  sh4Banks().forEach((cv, k) => { const span = VW + cv.width, x = ((k * 150 - cx * (0.04 + k * 0.02) + frame * 0.02 * (k + 1)) % span + span) % span - cv.width;
    ctx.globalAlpha = m * (k < 2 ? 1 : 0.6 + 0.4 * st);                    // the last two thicken in over the reef
    ctx.drawImage(cv, Math.round(x), Math.round(-14 + k * 16 + sy * 0.4)); });
  ctx.restore();
}
// the reef: crags of coral rock rising off the sea bed, lumpy and pitted, bristling with short thick staghorn spikes,
// dark red to burnt orange, an ink edge, bright points: only the spikes break the surface. Painted once each
const SH4_CORAL_PAL = ['#2a0a10', '#4e1418', '#7a2420', '#a43a28', '#cc5a34', '#ee8a58'];
const SH4_CRAG_PAL = ['#14070e', '#220c16', '#341420', '#4a1e28', '#5e2a30', '#74383a'];
const SH4_CORALS = {}, SH4_CRAG_PAD = 24;
function sh4CragImg(seed, W, H){
  const key = seed + ':' + W + ':' + H; if(SH4_CORALS[key]) return SH4_CORALS[key];
  // (painted on a canvas padded by SH4_CRAG_PAD on the sides and top, so no spike is cut off by its edges)
  const P = SH4_CRAG_PAD, CW = W + 2 * P, CH = H + P;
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
    grow(x, y, -Math.PI / 2 + out + (R() - 0.5) * 0.7, Math.min((y + SH4_CRAG_PAD - 4) / 2.2, 8 + R() * H * 0.24), 1.8 + R() * 1.5, R() < 0.55 ? 2 : 1); }
  for(const [x1, y1, x2, y2, t1, t2] of segs){ const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
    for(let s = 0; s <= L; s += 0.5){ const u = s / L, x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u, r = t1 + (t2 - t1) * u, c = Math.ceil(r);
      for(let dy = -c; dy <= c; dy++) for(let dx = -c; dx <= c; dx++){ if(dx * dx + dy * dy > r * r + 0.3) continue;
        const px = Math.round(x + dx) + P, py = Math.round(y + dy) + P; if(px < 0 || py < 0 || px >= CW || py >= CH) continue;
        const v = -((dx * nx + dy * ny) / (r + 0.01)) * 0.45 + 0.4 + u * 0.35; const i = py * CW + px;
        if(K[i] !== 2 || v > M[i]){ M[i] = v; K[i] = 2; } } } }
  for(const [x, y, a] of tips) for(let k = 1; k <= 2; k++){ const px = Math.round(x + Math.cos(a) * k) + P, py = Math.round(y + Math.sin(a) * k) + P; if(px >= 0 && py >= 0 && px < CW && py < CH){ K[py * CW + px] = 2; M[py * CW + px] = 1.2; } }   // the points
  const T = new Pix(CW, CH), at = (x, y) => x >= 0 && y >= 0 && x < CW && y < CH ? K[y * CW + x] : 0;
  for(let y = 0; y < CH; y++) for(let x = 0; x < CW; x++){ const k = K[y * CW + x], v = M[y * CW + x];
    if(k === 2) T.set(x, y, v > 1.1 ? '#ffc08a' : shBand(SH4_CORAL_PAL, 0.1 + v * 0.8 + (hash2(x * 3, y + seed) - 0.5) * 0.1));
    else if(k === 1){ const pit = hash2(x * 7, y * 3 + seed) < 0.07;                        // the crag: dark, pitted, its top lit
      T.set(x, y, pit ? SH4_CRAG_PAL[0] : shBand(SH4_CRAG_PAL, v + (at(x, y - 1) ? 0 : 0.35))); }
    else if(at(x - 1, y) || at(x + 1, y) || at(x, y - 1)) T.set(x, y, '#0c0206'); }      // the ink edge
  return SH4_CORALS[key] = T.done();
}
// [x (its middle), width, how far its spikes rise above the water (negative: wholly under), seed, in front]
const SH4_REEF_CORAL = [[3166, 50, 20, 5, 0], [3240, 84, 64, 17, 0], [3336, 100, 86, 29, 0],   // on the sea bed past the stair; open water between
  [3290, 40, -34, 19, 1]];                                   // one nearer, dark, in front of him
function drawSh4Reef(front){                                   // (front: drawFG, in screen space, so it takes the camera itself)
  ctx.save(); if(front) ctx.translate(-Math.round(camX), -Math.round(camY));
  for(const [x, w, rise, seed, f] of SH4_REEF_CORAL){ if(!!f !== front) continue;
    const sx = Math.round(x - w / 2); if(sx - SH4_CRAG_PAD > camX + VW || sx + w + SH4_CRAG_PAD < camX) continue;
    let low = 0; for(let k = 0; k < w; k++) low = Math.max(low, sh4BeachTop(sx + k));   // its foot below the lowest floor under it
    const foot = low + SH4_REEF.sunk, H = Math.max(16, foot - (SH4_W - rise)), cv = sh4CragImg(seed, w, H);
    ctx.save(); ctx.beginPath(); ctx.moveTo(sx - SH4_CRAG_PAD, foot - H - SH4_CRAG_PAD); ctx.lineTo(sx + w + SH4_CRAG_PAD, foot - H - SH4_CRAG_PAD);   // cut off at the floor: rooted in it
    for(let k = w + SH4_CRAG_PAD; k >= -SH4_CRAG_PAD; k--) ctx.lineTo(sx + k, sh4BeachTop(sx + k) + 1);
    ctx.closePath(); ctx.clip();
    if(front) ctx.filter = 'brightness(0.5)';
    ctx.drawImage(cv, sx - SH4_CRAG_PAD, foot - H - SH4_CRAG_PAD); ctx.filter = 'none';
    const g = ctx.createLinearGradient(0, low - 10, 0, low + 1); g.addColorStop(0, 'rgba(40,60,68,0)'); g.addColorStop(1, 'rgba(40,60,68,0.85)');   // silt drifted up round its foot
    ctx.fillStyle = g; for(let k = -2; k < w + 2; k++){ const gy = sh4BeachTop(sx + k), d = 5 + Math.round(hash2(sx + k, seed) * 4 + Math.sin((k / w) * Math.PI) * 3); ctx.fillRect(sx + k, gy - d, 1, d + 1); }
    ctx.restore(); }
  ctx.restore();
  if(!front) for(const S of SH4_REEF_SHOALS) drawShoal(S);
}
// the reef's fish: harmless, as before, but darker in their own colours
const SH4_REEF_SHOALS = [newShoal(2900, 3060, 7, 91, 110, true, 26), newShoal(3060, 3200, 6, 93, 110, true, 44), newShoal(3200, 3360, 8, 97, 110, true, 34)];
SH4_REEF_SHOALS.forEach(S => S.fish.forEach(f => f.col = mixHex(f.col, '#0c1620', 0.55)));
function sh4ReefReset(){ SH4_REEF_SHOALS.forEach((S, i) => { S.cx = (S.x0 + S.x1) / 2; S.fish.forEach(f => { f.x = S.cx + f.ox; f.y = SH4_W + S.depth + f.oy; }); }); }
function sh4ReefTick(){ if(camX + VW > SH4_REEF.x) SH4_REEF_SHOALS.forEach(updateShoal); }
// the wall: a makers' door (level 2's) between two posts of the ruin's grey stone, risen out of the ground
function drawSh4Gate(L){
  const D = SH4_GATE; if(D.h <= 0) return;
  const t = L.gate ? L.gate.t : 0, T = SH4_GATE_T, y0 = SH4_PT - D.h, dx = D.x + 10;
  for(const px of [D.x, D.x + 22]) for(let y = y0; y < SH4_PT; y++) for(let i = 0; i < 10; i++){   // the posts
    const e = i === 0 ? 0.25 : i === 9 ? -0.25 : 0, band = (y - y0) % 16 === 0;
    ctx.fillStyle = shBand(['#3a3634', '#4e4844', '#625a54', '#787068', '#8e857a'], 0.5 + e + (band ? -0.3 : 0) + (hash2(px + i, y) - 0.5) * 0.15); ctx.fillRect(px + i, y, 1, 1); }
  const dy0 = Math.max(y0, SH4_PT - 60);                        // over the door, the wall's stone
  for(let y = y0; y < dy0; y++) for(let i = 0; i < 12; i++){ const band = (y - y0) % 8 === 7 || (i === 5 && ((y - y0) >> 3) & 1);
    ctx.fillStyle = shBand(['#3a3634', '#4e4844', '#625a54', '#787068', '#8e857a'], 0.42 + (band ? -0.25 : 0) + (hash2(dx + i, y * 3) - 0.5) * 0.15); ctx.fillRect(dx + i, y, 1, 1); }
  ctx.fillStyle = '#1a2a34'; ctx.fillRect(dx, dy0, 12, SH4_PT - dy0);   // the door, as level 2's
  ctx.fillStyle = '#2e5a66'; ctx.fillRect(dx + 1, dy0, 2, SH4_PT - dy0);
  const strain = t >= T.strain[0] && t < T.strain[1], lit = strain ? (t >> 1) & 1 : t < T.grey;
  for(let y = dy0 + 6; y < SH4_PT; y += 10){ ctx.fillStyle = lit ? 'rgba(120,255,230,0.9)' : '#3a7a84'; ctx.fillRect(dx + 3, y, 6, 2); }
  ctx.fillStyle = '#4e4844'; ctx.fillRect(D.x - 2, y0 - 3, D.w + 4, 3); ctx.fillStyle = '#787068'; ctx.fillRect(D.x - 2, y0 - 3, D.w + 4, 1);   // its lintel
  if(strain) visGlow(dx + 6, y0 + D.h / 2, 16, 0.2, JELLY_COL[1]);
}

// ── his head torch (HOMEBOUND's), at the start only: a cone from his helmet, stopped by the rock (a mask of the
// level, made once), warm. Falling it points down past his feet; standing, ahead and a little down
let SH4_MASK = null;
function sh4Mask(){ if(SH4_MASK) return SH4_MASK; const W = SH4.w, M = new Uint8Array(W * SH4.h);
  for(const s of SH4.solids) for(let y = Math.max(0, s.y); y < Math.min(SH4.h, s.y + s.h); y++) M.fill(1, y * W + Math.max(0, s.x), y * W + Math.min(W, s.x + s.w));
  return SH4_MASK = M; }
function sh4TorchCone(cx, cy){
  const O = LEVEL.open, w = O ? O.wet : 0, d = O ? O.down || 0 : 0;                              // falling: down past his feet; sinking and
  const K = SH4_LOOK, seg = d < K.left ? d : d < K.right ? d - K.left : d - K.right;       // standing: he looks round, slow, panning
  const a0 = !w ? 1.15 : !d ? 0.55 + Math.sin(w * 0.06) * 0.5
    : d < SH4_OPEN.crouch ? 0.35 : -0.15 - Math.sin(Math.min(seg, 60) * 0.06) * 0.35 + (d >= K.fail ? Math.sin(d * 0.9) * 0.06 : 0);   // (failing: he shakes it)
  const M = sh4Mask(), W = SH4.w, ox = P.x + 5 + P.dir * 3, oy = P.y + 5, half = 0.4, LEN = 140;
  const path = new Path2D(), sx = ox - cx, sy = oy - cy; path.moveTo(sx, sy);
  for(let i = 0; i <= 28; i++){ const a = a0 - half + i / 28 * half * 2, dx = Math.cos(a) * P.dir, dy = Math.sin(a); let d = LEN;
    for(let t = 4; t < LEN; t += 2){ const x = Math.round(ox + dx * t), y = Math.round(oy + dy * t);
      if(x < 0 || y < 0 || x >= W || y >= SH4.h) break; if(M[y * W + x]){ d = t + 3; break; } }
    path.lineTo(sx + dx * d, sy + dy * d); }
  path.closePath(); return {path, sx, sy, LEN};
}
function sh4TorchCut(g, cx, cy, k){
  const C = sh4TorchCone(cx, cy), gr = g.createRadialGradient(C.sx, C.sy, 0, C.sx, C.sy, C.LEN);
  gr.addColorStop(0, `rgba(0,0,0,${k.toFixed(3)})`); gr.addColorStop(0.6, `rgba(0,0,0,${(0.85 * k).toFixed(3)})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fill(C.path);
}
function sh4TorchTint(cx, cy, k){
  const C = sh4TorchCone(cx, cy), ember = k < 0.25, gr = ctx.createRadialGradient(C.sx, C.sy, 0, C.sx, C.sy, C.LEN);
  gr.addColorStop(0, ember ? `rgba(255,140,60,${(0.5 * k).toFixed(3)})` : `rgba(255,226,160,${(0.3 * k).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gr; ctx.fill(C.path);
  if(LEVEL.open && LEVEL.open.wet){ ctx.clip(C.path);                                              // specks turning in the beam
    for(let i = 0; i < 26; i++){ const r = ((hash2(i, 1) * C.LEN + frame * 0.2) % C.LEN), a = hash2(i, 2) * 6.28 + frame * 0.01;
      const x = C.sx + Math.cos(a) * r, y = C.sy + Math.sin(a) * r * 0.8 + Math.sin(frame * 0.03 + i) * 2;
      ctx.fillStyle = `rgba(255,240,200,${(0.6 * k * (1 - r / C.LEN)).toFixed(2)})`; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  ctx.restore();
  ctx.fillStyle = ember ? '#ff8a3a' : '#fff6c0'; ctx.fillRect(Math.round(C.sx), Math.round(C.sy), 1, 1);   // the lamp on his helmet
}

// ── the life in the water ──
// snow drifting down (drawn under the dark, so it shows only in the light); seeps on the floor breathing strings of
// bubbles; kelp swaying, a few stalks in front of him, dark; a few small bright fish in the skylight's water
const SH4_KELP = [[214, 38], [236, 26], [392, 30], [606, 34], [628, 44], [652, 22], [742, 28], [1016, 40], [1036, 30], [1170, 36],
  [1252, 44], [1276, 30], [1384, 38], [1406, 26], [1636, 30], [1990, 0]].filter(k => k[1]);
const SH4_KELP_FRONT = [[268, 46], [680, 40], [1088, 48], [1300, 42]];
const SH4_SEEPS = [196, 668, 1066, 1344, 1720];
const SH4_SHOAL = newShoal(452, 556, 6, 47, 110, true, 7);
function sh4LifeReset(){ SH4_SHOAL.cx = 500; }
function sh4LifeTick(){ updateShoal(SH4_SHOAL); }
function sh4Kelp(x, h, ph, dark){
  const base = sh4Top(x), top = Math.max(base - h, sh4Vault(x) + 3, SH4_W + 4);
  let px = x;
  for(let y = base - 1, k = 0; y > top; y--, k++){
    px = x + Math.sin(frame * 0.025 + ph + k * 0.09) * k * 0.09 + Math.sin(frame * 0.06 + k * 0.3 + ph) * 0.4;
    ctx.fillStyle = dark ? '#06171a' : k % 7 === 0 ? '#3e4c1c' : '#4c5e22'; ctx.fillRect(Math.round(px), y, 1, 1);
    if(k > 3 && k % 4 === 0){ const s = (k >> 2) & 1 ? 1 : -1, n = 2 + ((k * 3 + x) % 3);
      for(let j = 1; j <= n; j++){ ctx.fillStyle = dark ? '#081d20' : j === n ? '#93a43e' : '#6c7e2e'; ctx.fillRect(Math.round(px + s * j), y + (j > 1 ? 1 : 0), 1, 1); } } }
  if(!dark){ ctx.fillStyle = '#93a43e'; ctx.fillRect(Math.round(px), top, 1, 1); }
}
function drawWaterLife(L, front, cx, cy){
  if(front){ if(SH4_DT - cy >= VH) return; ctx.save(); ctx.translate(-cx, -cy);
    for(const [x, h] of SH4_KELP_FRONT) if(x > cx - 20 && x < cx + VW + 20) sh4Kelp(x, h, x * 0.37, true);
    ctx.restore(); return; }
  if(camY + VH < SH4_DT) return;
  for(let i = 0; i < 70; i++){                                                                   // snow
    const x = camX + ((hash2(i, 1) * 400 + frame * 0.04 * (1 + (i % 3))) % 360) - 20 + Math.sin(frame * 0.01 + i) * 3;
    const y = camY + ((hash2(i, 2) * 260 + frame * (0.06 + hash2(i, 3) * 0.08)) % 240) - 20;
    if(y < SH4_W + 2 || y > sh4Top(x) - 1 || x > 2100) continue;
    ctx.fillStyle = i % 4 ? 'rgba(200,232,220,0.5)' : 'rgba(255,255,240,0.75)'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
  for(const x of SH4_SEEPS){ if(x < camX - 10 || x > camX + VW + 10) continue;                // seeps
    const base = sh4Top(x), top = Math.max(sh4Vault(x), SH4_W) + 2;
    for(let j = 0; j < 5; j++){ const u = ((frame * 0.7 + j * 19 + x) % 140) / 140; if(u > 0.85 && (frame + x) % 600 > 300) continue;
      const y = base - 2 - u * (base - top); if(y < top) continue;
      ctx.fillStyle = 'rgba(210,248,255,0.7)'; ctx.fillRect(Math.round(x + Math.sin(frame * 0.09 + j) * 1.5), Math.round(y), j % 2 + 1, j % 2 + 1); } }
  for(const [x, h] of SH4_KELP) if(x > camX - 20 && x < camX + VW + 20) sh4Kelp(x, h, x * 0.37, false);
  drawShoal(SH4_SHOAL);
}

// ── the daughter, the big fish (game/kit.js), eyes wide: darting in, looking round in a panic, fleeing. F from
// sh4FishAt: x her middle, facing right or left; a bubble trail behind her when she goes flat out
function drawFleeing(F){
  const img = bigFishArt({eye: 'wide', mouth: 'open', tail: (frame >> (F.fast ? 0 : 1)) & 3, fin: (frame >> (F.look ? 1 : 2)) & 1, squash: F.look ? 0 : -1});
  const x = Math.round(F.x), y = Math.round(F.y);
  ctx.save();
  if(F.right) ctx.drawImage(img, x - 27 - BF_OX, y - BF_OY);
  else { ctx.translate(x - 27 + 56 + BF_OX, y - BF_OY); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); }
  ctx.restore();
  if(F.fast) for(let i = 0; i < 8; i++){ const bx = x + (F.right ? -34 : 34) + (F.right ? -1 : 1) * i * 7 + Math.sin(frame * 0.5 + i) * 2, by = y + 14 + Math.sin(i * 2.1 + frame * 0.2) * 5;
    ctx.fillStyle = 'rgba(210,248,255,0.6)'; ctx.fillRect(Math.round(bx), Math.round(by), 1 + (i & 1), 1 + (i & 1)); }
}

// ── HER: the big fish's mother. The same grouper as her daughter (game/kit.js, bigFishArt) grown vast and old and
// pale: rising snout up out of the black, the jaws a V opening upward round him; the upper jaw (left) with the
// bulging brow and the heavy-lidded eye, the lower (right) longer, its underbite teeth jutting; the thick salmon lips
// turned down at the corners; warts, mottling, barnacles, old scars; her gill cover, a ragged fin, dorsal spines
const MO_W = 360, MO_H = 330, MO_AX = 180, MO_AY = 170, MO_JAW = 150;
const MO_COL = {ink: '#16120e', body: ['#4e4a44', '#69645b', '#867f73', '#a39b8c', '#c2baa9', '#e2dccd'], belly: ['#cfc7b6', '#e2dbc9', '#efe8d8'],
  lip: ['#8c3444', '#b8505a', '#d8686a', '#f09a88'], throat: ['#0a0406', '#1a0810', '#2e101a', '#4a1a26'], tongue: ['#5a1a2a', '#8c3444', '#a84a58'],
  tooth: ['#a49a82', '#e8e0c8', '#fff8e4'], eye: '#f4efe0', iris: '#c8a040', pupil: '#0a0e1c', barn: ['#5e5a52', '#9a9484', '#d0cab8', '#f4eedc']};
const MO_CACHE = {};
const moAng = g => ({aL: 0.06 + g * 0.52, aR: 0.04 + g * 0.42});
function moTips(g){ const {aL, aR} = moAng(g);
  return {L: [MO_AX - Math.sin(aL) * MO_JAW, MO_AY - Math.cos(aL) * MO_JAW], R: [MO_AX + Math.sin(aR) * (MO_JAW + 8), MO_AY - Math.cos(aR) * (MO_JAW + 8)]}; }
function motherArt(g){
  const X = new Pix(MO_W, MO_H), C = MO_COL, {aL, aR} = moAng(g), N = noise2(71, 64), tip = moTips(g);
  const thL = u => 30 + 58 * (1 - u) ** 0.9 + 16 * bfBump(u, 0.66, 0.13) + 6 * bfBump(u, 0.9, 0.06), thR = u => 26 + 48 * (1 - u) ** 0.8 + 10 * bfBump(u, 0.4, 0.15);
  const LL = MO_JAW, LR = MO_JAW + 8, dL = [-Math.sin(aL), Math.cos(aL)], nL = [-Math.cos(aL), -Math.sin(aL)], dR = [Math.sin(aR), Math.cos(aR)], nR = [Math.cos(aR), -Math.sin(aR)];
  const tl = (tip.R[1] - tip.L[1]) / (tip.R[0] - tip.L[0]);                     // the line between the tips (the mouth's rim)
  const bodyL = dd => -(78 + 66 * (1 - Math.exp(-dd / 46))), bodyR = dd => 68 + 72 * (1 - Math.exp(-dd / 46));
  const T = new Uint8Array(MO_W * MO_H);           // 0 none, 1 her, 2 throat, 3 lip, 4 tooth
  const U = new Float32Array(MO_W * MO_H), Q = new Float32Array(MO_W * MO_H), S = new Int8Array(MO_W * MO_H);   // u, p along a jaw; side
  for(let y = 0; y < MO_H; y++) for(let x = 0; x < MO_W; x++){
    const i = y * MO_W + x, dx = x + 0.5 - MO_AX, dy = MO_AY - (y + 0.5);
    const uL = (dx * dL[0] + dy * dL[1]) / LL, pL = dx * nL[0] + dy * nL[1], uR = (dx * dR[0] + dy * dR[1]) / LR, pR = dx * nR[0] + dy * nR[1];
    const rnd = (u, p, th) => u <= 1 - Math.max(0, (p / th - 0.4)) ** 2 * 0.08;   // the snout end rounded
    if(uL >= 0 && uL <= 1.02 && pL >= 0 && pL <= thL(Math.min(1, uL)) && rnd(uL, pL, thL(1))){ T[i] = 1; U[i] = uL; Q[i] = pL; S[i] = -1; continue; }
    if(uR >= 0 && uR <= 1.02 && pR >= 0 && pR <= thR(Math.min(1, uR)) && rnd(uR, pR, thR(1))){ T[i] = 1; U[i] = uR; Q[i] = pR; S[i] = 1; continue; }
    if(dy <= 0){ const dd = -dy; if(dx >= bodyL(dd) && dx <= bodyR(dd)){ T[i] = 1; U[i] = -dd / 100; Q[i] = dx; S[i] = 0; } continue; }
    if(pL < 0 && pR < 0 && (y + 0.5) > tip.L[1] + tl * (x + 0.5 - tip.L[0])){ T[i] = 2; U[i] = Math.max(uL, uR); S[i] = 2; }   // between the jaws: her throat
  }
  // fill her: shaded round (lit from above left), mottled, paler toward the belly (the right side), the lips along
  // the inner edges of the jaws, thicker toward the tips
  for(let y = 0; y < MO_H; y++) for(let x = 0; x < MO_W; x++){ const i = y * MO_W + x; if(!T[i]) continue;
    if(T[i] === 2){ const u = U[i], dx = x + 0.5 - MO_AX, dy = MO_AY - (y + 0.5), pin = Math.max(dx * nL[0] + dy * nL[1], dx * nR[0] + dy * nR[1]);
      if(pin > -5 && u > 0.12){ X.set(x, y, pin > -2 ? C.lip[0] : '#5a1a2a'); continue; }   // the gums
      const t = (u - 0.35) * 1.1 + (N(x * 0.08, y * 0.08) - 0.5) * 0.12;
      X.set(x, y, bfBand(C.throat, t)); continue; }
    const s = S[i], u = U[i], p = Q[i];
    let t, pal = C.body;
    if(s === 0){ const dd = -u * 100, l = bodyL(dd), r = bodyR(dd), k = (p - l) / (r - l);
      t = 0.75 - Math.abs(k - 0.38) * 1.1 - dd / 900; if(k > 0.62){ pal = C.belly; t = 0.2 + (k - 0.62) * 2 - dd / 600; } }
    else { const th = s < 0 ? thL(Math.min(1, u)) : thR(Math.min(1, u)), k = p / th;
      t = s < 0 ? 0.55 + (1 - Math.abs(k - 0.45) * 1.6) * 0.35 : 0.35 + (1 - Math.abs(k - 0.4) * 1.7) * 0.3;
      if(s > 0 && k > 0.55){ pal = C.belly; t = 0.3 + (k - 0.55) * 1.2; }
      const lipW = 3 + 9 * Math.min(1, u * 1.25) ** 1.3 + (u > 0.97 ? 6 : 0);                                // the lips
      if(p < lipW && u > 0.08){ const kk = p / lipW; X.set(x, y, bfBand(C.lip, 0.35 + (1 - Math.abs(kk - 0.55) * 1.8) * 0.6 + (s < 0 ? 0.08 : 0))); T[i] = 3; continue; } }
    const m = N(x * 0.06 + 9, y * 0.06), m2 = N(x * 0.18, y * 0.18 + 4);
    t += (m - 0.5) * 0.35 + (m2 > 0.72 ? -0.18 : 0);                                       // mottled, blotched
    X.set(x, y, bfBand(pal, t)); }
  const has = (x, y) => x >= 0 && y >= 0 && x < MO_W && y < MO_H && T[y * MO_W + x] > 0;
  const her = (x, y) => x >= 0 && y >= 0 && x < MO_W && y < MO_H && T[y * MO_W + x] === 1;
  const jawPt = (s, u, p) => s < 0 ? [MO_AX + dL[0] * u * LL + nL[0] * p, MO_AY - (dL[1] * u * LL + nL[1] * p)] : [MO_AX + dR[0] * u * LR + nR[0] * p, MO_AY - (dR[1] * u * LR + nR[1] * p)];
  // the lip's crease and the corners turned down: a dark fold from each corner on down and out over her cheek
  for(const s of [-1, 1]) for(let j = 0; j < 30; j++){ const x = Math.round(MO_AX + s * (j * 0.9 + 2)), y = Math.round(MO_AY + 2 + j * 0.75 + (j * j) * 0.012);
    X.set(x, y, C.ink); X.set(x, y - 1, j < 18 ? C.lip[1] : C.body[1]); if(j < 10) X.set(x, y - 2, C.lip[2]); }
  for(const s of [-1, 1]) for(let u = 0.12; u < 0.97; u += 0.003){ const [x, y] = jawPt(s, u, 3 + 9 * Math.min(1, u * 1.25) ** 1.3); X.set(x, y, C.ink); const [x2, y2] = jawPt(s, u, 2 + 9 * Math.min(1, u * 1.25) ** 1.3); X.set(x2, y2, C.lip[0]); }   // the lip's outer edge
  // teeth along the inner edges, pointing in, bigger toward the tips; two of the lower jaw's jutting up past her lip
  for(const s of [-1, 1]) for(let u = 0.22; u < 0.95; u += 0.075){ const sz = 3 + Math.round(u * 5), len = sz + 4;
    for(let k = 0; k < len; k++){ const w = Math.max(0, Math.round(sz * (1 - k / len) / 2)); for(let j = -w; j <= w; j++){
      const [x, y] = jawPt(s, u + j * 0.008, -k - 0.5), xi = Math.round(x), yi = Math.round(y);
      if(T[yi * MO_W + xi] === 2) X.set(xi, yi, Math.abs(j) === w && w > 0 ? C.tooth[0] : k > len - 3 ? C.tooth[2] : C.tooth[1]); } } }
  for(const [u, dir] of [[0.93, -1], [0.84, -1]]) for(let k = 0; k < 13; k++){ const [x, y] = jawPt(1, u, -1 - k * 0.35), yy = y - k * 0.9;
    for(let j = -2; j <= 2; j++){ if(Math.abs(j) > 2 - k / 6) continue; X.set(Math.round(x + j - k * 0.25), Math.round(yy), k > 10 ? C.tooth[2] : j < 0 ? C.tooth[0] : C.tooth[1]); } }
  // the tongue, deep in her throat
  for(let y = 0; y < MO_H; y++) for(let x = 0; x < MO_W; x++){ const i = y * MO_W + x; if(T[i] !== 2) continue;
    const ex = (x - MO_AX + 4) / (14 + g * 18), ey = (y - (MO_AY - 18 - g * 10)) / (12 + g * 5);
    if(ex * ex + ey * ey < 1){ X.set(x, y, ey < -0.5 ? C.tongue[2] : ey < 0.2 ? C.tongue[1] : C.tongue[0]); if(Math.abs(ex) < 0.08 && ey > -0.6) X.set(x, y, C.tongue[0]); } }
  // the eye, on the upper jaw: big, pale, a gold ring, the pupil turned to the mouth (to him); the lid heavy over
  // its dorsal half, the brow ridge over that, scowling
  { const [ex, ey] = jawPt(-1, 0.64, thL(0.64) * 0.52), r = 14;
    for(let y = -r - 5; y <= r + 5; y++) for(let x = -r - 5; x <= r + 5; x++){ const d = Math.hypot(x, y), xx = Math.round(ex + x), yy = Math.round(ey + y); if(!her(xx, yy)) continue;
      const along = (x * nL[0] - y * nL[1]);                                                   // + toward her back (the dorsal side)
      if(d < r + 5 && d >= r + 2 && along > 2) X.set(xx, yy, C.body[5]);                        // the brow ridge, lit
      if(d >= r) continue;
      if(along > r * 0.3){ X.set(xx, yy, along > r * 0.75 ? C.body[4] : along > r * 0.45 ? C.body[3] : C.body[2]); continue; }   // the lid, low (her skin over it)
      const px = x + nL[0] * 3.5 + 2.5, py = y - nL[1] * 3.5 - 1.5, pd = Math.hypot(px, py);
      X.set(xx, yy, pd < 3.2 ? C.pupil : pd < 5.6 ? (pd < 4.2 ? '#7a5820' : C.iris) : d > r - 1.2 ? C.ink : C.eye);
      if(Math.abs(px + 1.5) < 1 && Math.abs(py + 1.5) < 1) X.set(xx, yy, '#ffffff'); }
    for(let k = -r; k <= r; k++){ const o = r * 0.3, xx = Math.round(ex + dL[0] * k + nL[0] * o), yy = Math.round(ey - dL[1] * k - nL[1] * o);   // the lid's edge
      if(Math.hypot(k, o) < r - 0.5){ X.set(xx, yy, C.ink); X.set(Math.round(xx + nL[0]), Math.round(yy - nL[1]), C.body[5]); } } }
  // her gill cover: an arc behind the head, the edge lit and lined; another fold within it
  for(const [r0, c] of [[86, C.ink], [87, C.body[4]], [64, C.body[1]]]) for(let a = -2.5; a < -0.2; a += 0.004){
    const x = Math.round(MO_AX + 12 + Math.cos(a) * r0 * 1.12), y = Math.round(MO_AY + 4 - Math.sin(a) * r0 * 0.9); if(her(x, y)) X.set(x, y, c); }
  // warts, barnacles in clusters (thick on the snout and brow), scars
  for(let i = 0; i < 900; i++){ const x = Math.floor(hash2(i, 1) * MO_W), y = Math.floor(hash2(i, 2) * MO_H); if(!her(x, y)) continue;
    const near = Math.hypot(x - tip.L[0], y - tip.L[1]) < 50 || Math.hypot(x - tip.R[0], y - tip.R[1]) < 40 || (N(x * 0.05, y * 0.05 + 20) > 0.66);
    if(near && hash2(i, 3) < 0.55){ const big = hash2(i, 4) < 0.3;                                    // a barnacle: a pale cone, a dark slot
      if(big){ for(const [dx, dy, c] of [[-1, 1, 1], [0, 1, 2], [1, 1, 2], [2, 1, 1], [-1, 0, 2], [0, 0, 3], [1, 0, 3], [2, 0, 2], [0, -1, 2], [1, -1, 2]]) if(her(x + dx, y + dy)) X.set(x + dx, y + dy, C.barn[c]);
        X.set(x, y, C.barn[0]); X.set(x + 1, y, C.ink); X.set(x - 1, y + 2, C.ink); X.set(x + 2, y + 2, C.ink); }
      else { X.set(x, y, C.barn[3]); X.set(x + 1, y, C.barn[2]); X.set(x, y + 1, C.barn[1]); X.set(x + 1, y + 1, C.barn[0]); } }
    else if(hash2(i, 5) < 0.35){ X.set(x, y, C.body[5]); X.set(x, y + 1, C.body[1]); if(hash2(i, 6) < 0.4){ X.set(x + 1, y, C.body[4]); X.set(x + 1, y + 1, C.body[1]); } }   // a wart
  }
  for(const [x0, y0, len, ang] of [[120, 210, 34, 0.5], [236, 236, 26, 2.4], [150, 290, 40, 0.2], [96, 120, 18, 1.1]]) for(let k = 0; k < len; k++){   // old scars
    const x = Math.round(x0 + Math.cos(ang) * k + Math.sin(k * 0.4) * 1.2), y = Math.round(y0 + Math.sin(ang) * k); if(!her(x, y)) continue;
    X.set(x, y, '#d8d0bc'); if(her(x, y + 1)) X.set(x, y + 1, C.body[1]); if(k % 6 === 3 && her(x + 1, y - 2)){ X.set(x + 1, y - 1, '#d8d0bc'); X.set(x - 1, y + 1, '#d8d0bc'); } }
  // her pectoral fin on the right, ragged; spines down her back on the left
  for(let j = 0; j < 70; j++){ const y = MO_AY + 70 + j, base = MO_AX + bodyR(70 + j) - 4, w = Math.round(28 * Math.sin(j / 70 * Math.PI) * (1 - j / 140)) + (hash2(j, 9) < 0.2 ? -3 : 0);
    for(let k = 0; k < w; k++){ const x = base + k; if(x >= MO_W) break; T[y * MO_W + x] = 1; X.set(x, y, (k + j) % 5 === 0 ? C.body[1] : k > w - 2 ? C.body[0] : bfBand(C.body, 0.55 - k / w * 0.4)); } }
  for(let s = 0; s < 6; s++){ const y0 = MO_AY + 30 + s * 26, len = 18 + (s % 2) * 6 - s;
    for(let k = 0; k < len; k++){ const y = Math.round(y0 - k * 0.55), xb = Math.round(MO_AX + bodyL(MO_AY + 30 + s * 26 - MO_AY + k * 0) - k + 1);
      for(let j = 0; j < Math.max(1, 3 - k / 6); j++) if(xb + j >= 0){ T[y * MO_W + xb + j] = 1; X.set(xb + j, y, k > len - 3 ? C.body[4] : C.body[1]); } }
    for(let k = 0; k < 24; k++){ const y = Math.round(y0 + 2 + k * 0.6), xb = Math.round(MO_AX + bodyL(y - MO_AY)) - Math.round(Math.max(0, 8 - k * 0.4));   // the web between
      for(let j = 0; j < Math.max(0, 8 - k * 0.4); j++) if(xb + j >= 0 && !T[y * MO_W + xb + j]){ T[y * MO_W + xb + j] = 1; X.set(xb + j, y, C.body[0]); } } }
  // the ink outline
  const out = [];
  for(let y = 0; y < MO_H; y++) for(let x = 0; x < MO_W; x++) if(T[y * MO_W + x] && (!has(x - 1, y) || !has(x + 1, y) || !has(x, y - 1) || (y < MO_H - 1 && !has(x, y + 1)))) out.push([x, y]);
  for(const [x, y] of out) X.set(x, y, C.ink);
  return X.done();
}
function drawMother(mY, shut){
  const g = Math.max(0, Math.min(1, 1 - shut)), key = Math.round(g * 10);
  if(!MO_CACHE[key]){ if(!drawMother.made || drawMother.made !== frame || !Object.keys(MO_CACHE).length){ MO_CACHE[key] = motherArt(key / 10); drawMother.made = frame; } }
  let k = key; if(!MO_CACHE[k]) for(let d = 1; d <= 10 && !MO_CACHE[k]; d++) k = MO_CACHE[key - d] ? key - d : MO_CACHE[key + d] ? key + d : k;
  const img = MO_CACHE[k], tp = moTips(k / 10), top = Math.min(tp.L[1], tp.R[1]);
  const x = Math.round(SH4_MOUTH.x - (tp.L[0] + tp.R[0]) / 2), y = Math.round(mY - top);
  if(y > camY + VH + 4) return;
  ctx.drawImage(img, x, y);
  if(y + MO_H < SH4.h) ctx.drawImage(img, 0, MO_H - 1, MO_W, 1, x, y + MO_H - 1, MO_W, SH4.h - y - MO_H + 1);
}

// ── the blowhole: the makers' work, like the well (the same shaft, its paving, its lip, its standing stones). The
// sea breathes in its throat: the water down there rising and falling with the spout, wet stains up its walls
let SH4_BLOW_IMG = null;
function drawBlowhole(){
  const B = SH4_BLOW, d = B.floor - SH4_PT;
  if(B.x + B.w < camX - 30 || B.x > camX + VW + 30) return;
  ctx.drawImage(SH4_BLOW_IMG || (SH4_BLOW_IMG = makersShaftImg(B.w, d + 8, true)), B.x, SH4_PT);
  drawShaftRings(B.x, B.w, SH4_PT, B.floor - 6, 300, 0.1);
  const on = SH4_SPOUT.on(), sl = on ? 6 + Math.sin(frame * 0.3) * 2 : 2 + Math.sin(frame * 0.05) * 1.5;   // the sea in its throat
  const wy = Math.round(B.floor - sl);
  ctx.fillStyle = '#06141c'; ctx.fillRect(B.x, wy, B.w, B.floor - wy + 1);
  for(let x = B.x; x < B.x + B.w; x++){ const s = Math.sin(x * 0.5 + frame * 0.15); ctx.fillStyle = s > 0.4 ? '#a8e8f0' : '#3a7a8a'; ctx.fillRect(x, wy + (s > 0.8 ? -1 : 0), 1, 1); }
  for(let y = wy - 12; y < wy; y++) for(const x of [B.x + 1, B.x + B.w - 2]) if(hash2(x, y) < 0.5){ ctx.fillStyle = 'rgba(120,200,220,0.18)'; ctx.fillRect(x, y, 1, 1); }   // wet
}
function drawBlowholeMouth(){
  const B = SH4_BLOW; if(B.x + B.w < camX - 40 || B.x > camX + VW + 40) return;
  drawMakersWellMouth({x: B.x, w: B.w, y: SH4_PT}, SH4_SPOUT.on());
  for(let x = B.x - 10; x < B.x + B.w + 10; x++){ if(x >= B.x && x < B.x + B.w) continue;          // spray-darkened paving round it, drying
    if(hash2(x, 41) < 0.6){ ctx.fillStyle = `rgba(10,30,40,${(0.35 * (1 - Math.abs(x - B.x - B.w / 2) / 22)).toFixed(2)})`; ctx.fillRect(x, SH4_PT, 1, 2); } }
}

// ── the mural, in the makers' ruin on the shore: their door-stone standing in a broken frame (an upright with her
// bands of light, a stump, a lintel slipped down across it), worn steps and paving at its foot, a fallen block,
// lichen, ivy and thrift. The mural itself, set in the door-stone, is the landing's exactly (the owner's): only what
// stands round it is new. Lit by her touch: the upright's bands, then the mural as at the landing
function drawSh4Mural(L){
  const M = SH4_MURAL, E = L.mural, t = E ? E.t : 0, y0 = SH4_PT, cx = M.x + M.w / 2, cy = M.y + M.h / 2;
  if(M.x0 - 40 > camX + VW || M.x + M.w + 30 < camX) return;
  const her = t >= SH4_END.reach[1] || !!L.muralDone, hk = L.muralDone ? 1 : her ? Math.min(1, (t - SH4_END.reach[1]) / 30) : 0;
  const lit = 0.25 + 0.12 * Math.sin(frame * 0.04) + hk * 0.6;
  const stone = (x, y, w, h, base, seed) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){   // a dressed block, worn and stained
    const n = hash2(x + i, (y + j) * 3 + seed), e = i === 0 ? 0.22 : i === w - 1 || j === h - 1 ? -0.18 : j === 0 ? 0.14 : 0;
    const v = 0.5 + e + (n - 0.5) * 0.16 - (j / h) * 0.12; ctx.fillStyle = shBand(base, v); ctx.fillRect(x + i, y + j, 1, 1); } };
  const N4 = (x, y, k) => hash2(x >> 1, (y >> 1) * 7 + k) * 0.5 + hash2(x >> 2, (y >> 2) * 5 + k) * 0.5;
  const GREY = ['#2a2630', '#3e3a46', '#54505c', '#6a6672', '#82808a', '#9a96a2'], DARK = ['#06090e', '#0c1218', '#141e26', '#1c2a34', '#26363e'];
  const LICH = ['#9aa848', '#c8b048', '#d88a3a'];
  const lichen = (x0, y0, w, h, seed) => { for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const n = N4(x0 + i, y0 + j, seed); if(n > 0.8 && hash2(x0 + i, (y0 + j) * 13 + seed) < 0.35){ ctx.fillStyle = LICH[Math.floor(hash2(x0 + i, y0 + j) * 3)]; ctx.fillRect(x0 + i, y0 + j, 1, 1); } } };
  // the steps it stands on, worn hollow in the middle, sunk into the turf
  stone(M.x0 - 6, y0 - 4, 118, 4, GREY, 7); stone(M.x0 + 10, y0 - 8, 90, 4, GREY, 5);
  for(let x = M.x0 + 30; x < M.x0 + 80; x++) if(hash2(x, 13) < 0.6){ ctx.fillStyle = '#3e3a46'; ctx.fillRect(x, y0 - 8, 1, 1); }
  // the door-stone: a single slab, its top broken away at the right in steps, chipped, cracked; the carving sunk in
  // it (shadowed at its top and left, worn bright at its bottom and right), not framed
  const sx = M.x - 6, sw = M.w + 12, sy = M.y - 6, sh = y0 - 8 - sy;
  const brk = i => i > sw - 26 ? Math.round((i - (sw - 26)) * 0.5 + hash2(i, 51) * 2) : hash2(i, 52) < 0.12 ? 1 : 0;
  for(let i = 0; i < sw; i++){ const top = sy + brk(i);
    for(let y = top; y < sy + sh; y++){ const e = i === 0 ? 0.2 : i === sw - 1 ? -0.2 : y === top ? 0.22 : y === top + 1 ? 0.1 : 0;
      const v = 0.42 + e + (N4(sx + i, y, 3) - 0.5) * 0.22 - ((y - sy) / sh) * 0.1; ctx.fillStyle = shBand(GREY, v); ctx.fillRect(sx + i, y, 1, 1); } }
  for(const [x0, y0c, n] of [[sx + 18, sy + 1, 14], [sx + sw - 30, sy + 8, 10], [sx + 6, sy + sh - 14, 9]]){ let x = x0;   // cracks
    for(let j = 0; j < n; j++){ ctx.fillStyle = '#1e1a22'; ctx.fillRect(x, y0c + j, 1, 1); if(hash2(x0, j) < 0.35) x += hash2(j, x0) < 0.5 ? -1 : 1; } }
  lichen(sx, sy, sw, sh, 1);
  for(let y = M.y + M.h + 4; y < y0 - 10; y += 4){ ctx.fillStyle = `rgba(120,255,230,${(lit * 0.5).toFixed(2)})`; ctx.fillRect(cx - 14, y, 28, 1); }   // a band below it
  // the upright, whole, its bands of her light; its cap
  stone(M.x0, y0 - 92, 11, 84, DARK, 17);
  for(let y = y0 - 84; y < y0 - 12; y += 7){ ctx.fillStyle = `rgba(120,255,230,${lit.toFixed(2)})`; ctx.fillRect(M.x0 + 3, y, 5, 1); ctx.fillStyle = '#1c3a40'; ctx.fillRect(M.x0 + 3, y + 1, 5, 1); }
  stone(M.x0 - 3, y0 - 97, 17, 5, GREY, 19); lichen(M.x0 - 3, y0 - 97, 17, 5, 2);
  // the far upright, snapped: a stump; its top half lies in the grass in front of the steps
  stone(sx + sw + 2, y0 - 40, 10, 32, DARK, 23);
  for(let i = 0; i < 10; i++){ const j = Math.floor(hash2(i, 29) * 5); ctx.fillStyle = '#0c1218'; ctx.fillRect(sx + sw + 2 + i, y0 - 40 - j, 1, j + 1); }
  // the lintel, slipped off the stump: one end still on the upright's cap, the other down on the door-stone's broken
  // shoulder, overhanging, its end sheared off
  const lx0 = M.x0 - 6, lx1 = sx + sw + 10, ly0 = y0 - 106, ly1 = sy + brk(sw - 6) - 9;
  for(let x = lx0; x < lx1; x++){ const u = (x - lx0) / (lx1 - lx0), yy = Math.round(ly0 + (ly1 - ly0) * u), th = x > lx1 - 4 ? 10 - Math.floor(hash2(x, 33) * 6) : 10;
    for(let j = 0; j < th; j++){ const e = j === 0 ? 0.22 : j === th - 1 ? -0.22 : 0; ctx.fillStyle = shBand(GREY, 0.42 + e + (N4(x, j, 5) - 0.5) * 0.2); ctx.fillRect(x, yy + j, 1, 1); }
    if(u > 0.3 && u < 0.42){ ctx.fillStyle = `rgba(120,255,230,${(lit * 0.9).toFixed(2)})`; if((x - lx0) % 3 !== 1) ctx.fillRect(x, yy + 4, 1, 2); }   // her glyph cut in it
    if(hash2(x, 31) < 0.06){ ctx.fillStyle = '#1e1a22'; ctx.fillRect(x, yy + 2 + Math.floor(hash2(x, 32) * 6), 1, 2); }
    if(hash2(x, 34) < 0.07){ ctx.fillStyle = LICH[Math.floor(hash2(x, 35) * 3)]; ctx.fillRect(x, yy + 1, 1, 1); } }
  // the fallen top of the far upright and a block, half sunk in the turf, before the steps
  stone(M.x0 - 40, y0 - 6, 30, 6, DARK, 37); for(let x = M.x0 - 38; x < M.x0 - 14; x += 7){ ctx.fillStyle = `rgba(120,255,230,${(lit * 0.25).toFixed(2)})`; ctx.fillRect(x, y0 - 4, 1, 3); }
  stone(sx + sw + 16, y0 - 7, 12, 7, GREY, 39);
  for(let x = M.x0 - 44; x < sx + sw + 30; x++){                                                     // turf over the stones' feet, moss, thrift
    const g = Math.floor(hash2(x, 43) * 3); for(let j = 0; j < g; j++){ ctx.fillStyle = SH_MAT.grass[j ? 2 : 1]; ctx.fillRect(x, y0 - 1 - j, 1, 1); }
    if(hash2(x, 46) < 0.06){ ctx.fillStyle = SH_MAT.grass[1]; ctx.fillRect(x, y0 - 4, 1, 3); ctx.fillStyle = hash2(x, 47) < 0.5 ? '#f4a8c8' : '#ffffff'; ctx.fillRect(x, y0 - 5, 1, 1); } }
  for(const [x, y, n] of [[M.x0 + 2, y0 - 92, 26], [M.x0 + 8, y0 - 92, 40], [sx + 3, sy + 2, 18], [sx + sw + 4, y0 - 38, 16]]) for(let j = 0; j < n; j++){   // ivy down the stones
    const xx = x + Math.round(Math.sin(j * 0.35 + x) * 1.5); ctx.fillStyle = j % 3 ? '#2e4a30' : '#4e7a3e'; ctx.fillRect(xx, y + j, 1, 1); if(j % 5 === 2){ ctx.fillStyle = '#5e8a46'; ctx.fillRect(xx + 1, y + j, 1, 1); } }
  for(let x = sx; x < sx + sw; x++) if(hash2(x, 49) < 0.2){ ctx.fillStyle = 'rgba(30,26,34,0.5)'; ctx.fillRect(x, sy + brk(x - sx) + 1, 1, 2 + Math.floor(hash2(x, 50) * 9)); }   // streaks down it
  // the mural itself: the landing's, exactly (the kit's panel). Her touch lights her jellyfish, then the conch,
  // flashing, then yellow, the first colour back; the others stay stone
  drawMuralPanel(M, her || L.muralDone, muralEndCol(L.muralDone ? 1e9 : t, SH4_MURAL_END), hk);   // (game/mural.js)
  { const k = L.muralDone ? 0 : muralHintGlow(t, SH4_MURAL_END), s = t - SH4_MURAL_END.hintAt;   // where next (the Reef): a flare round it
    if(k > 0) for(const i of SH4_MURAL_END.hint){ const [dx, dy] = MURAL_SPOTS[i];
      visGlow(M.x + M.w / 2 + dx, M.y + M.h / 2 + dy, 10 + (s < 12 ? 14 - s : 0), 0.5 * k, '#ff9a5a'); } }
  if(her){
    visGlow(M.x0 + 5, y0 - 50, 20, 0.15 * hk, JELLY_COL[1]); }
}
