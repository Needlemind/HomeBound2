// ═══ The Reef, level 1: how it looks (the play is in game/reef1.js; the Reef's shared look in game/reef-art.js) ═══
// The crags as the Shallows' last view promised them: dark red to burnt orange, spiked, rooted in grey silt, open water
// between. Kelp and red weed swaying with the tide (leaning back before each surge: the tell); dark fish; the
// lancers; the big fish; her door in the foot of the last crag, in a frame of the makers' stone; past it the reef's
// floor ends, and below it nothing but dark. Where the water runs fierce, pale streaks of it, racing with the tide
// (the trough, the drifters' run) or always east (the sluice): the tell that this water is different. The stones,
// sockets and spouts are the kit's. The far reef has lights in it (game/reef-art.js), for the view to blur.
//   drawR1World    behind him: kelp, the streaks, fish, the stones and sockets, the lancers, the big fish, the door and
//                  its frame, the dark past the lip
//   drawR1Front    in front of him: the weed he hides in, a few kelp stalks, the spouts, the stone in his hands
//   drawR1FG       nearer still (screen space): dark crags sliding past; and while he takes in the view, a veil of
//                  water over everything and the nest drawn again on it, sharp

reefWater(R1, {drift: () => r1Current(camX + VW / 2) * 1.6, lights: true});       // (the snow pushed by the tide; the far reef's lights)

const R1_KELP = [[110, 40], [150, 30], [236, 46], [486, 34], [580, 40], [660, 36], [722, 28], [990, 44], [1060, 36], [1520, 48],
  [1720, 30], [1950, 42], [2120, 36], [2170, 26], [2360, 40], [2470, 30], [2566, 34]];   // [x, height] behind him
const R1_KELP_FRONT = [[200, 50], [620, 44], [1500, 52], [2140, 46], [2510, 40]];      // in front, dark
const R1_FG = [[440, 90, 70, 37], [1290, 120, 96, 53], [2010, 100, 80, 71]];   // [x, w, h, seed]: near crags, dark, sliding past
// pinned to the world, nearer than he is (engine/depth.js, at the Reef's near depth): each stands at its x, rooted
// below the sea bed (R1_FG_FOOT), moving faster than the world both ways about the middle of the screen, so as he
// climbs it sinks away below; out of focus and in shadow. Low enough that on the bed it never hides him
const R1_FG_FOOT = 318;
let R1_LIFE = {t: 0, flow: {}};
function r1LifeReset(){ R1_LIFE = {t: 0, flow: {}}; }
function r1LifeTick(){ R1_LIFE.t++;                            // (each zone's streaks carried along by its water)
  for(const Z of R1_ZONES) if(Z.name !== 'first') R1_LIFE.flow[Z.name] = (R1_LIFE.flow[Z.name] || 0) + r1Current((Z.x0 + Z.x1) / 2) * 2.2; }
function r1Streaks(){                                           // the fierce water: pale streaks low over the bed
  for(const Z of R1_ZONES){ if(Z.name === 'first' || Z.x1 < camX - 10 || Z.x0 > camX + VW + 10) continue;
    const c = r1Current((Z.x0 + Z.x1) / 2), a = Math.min(0.5, Math.abs(c) * 0.5), w = Z.x1 - Z.x0, off = R1_LIFE.flow[Z.name] || 0;
    if(a < 0.03) continue;
    for(let i = 0; i < 16; i++){ const x = Z.x0 + (((hash2(i, 5) * w + off * (0.7 + hash2(i, 6) * 0.6)) % w) + w) % w;
      const y = 256 - 3 - Math.floor(hash2(i, 9) * 30), len = 3 + Math.round(Math.min(10, Math.abs(c) * 6) * (0.5 + hash2(i, 8)));
      const fade = Math.min(1, (x - Z.x0) / 12, (Z.x1 - x) / 12); if(fade <= 0) continue;
      ctx.fillStyle = `rgba(190,215,215,${(a * fade * (0.5 + hash2(i, 7) * 0.5)).toFixed(3)})`; ctx.fillRect(Math.round(x - (c > 0 ? len : 0)), y, len, 1); } }
}

function r1Kelp(x, h, ph, dark){                                // a stalk leaning with the tide, blades off it
  const bed = r1Bed(x), lean = r1TideLean(x);
  for(let j = 0; j < h; j++){ const u = j / h, sway = (Math.sin(j * 0.07 + frame * 0.02 + ph) * 3 + lean * 9) * u, xx = Math.round(x + sway), y = bed - j;
    ctx.fillStyle = dark ? '#0c1410' : '#2a3a1e'; ctx.fillRect(xx, y, 2, 1);
    if(j % 5 === 2 && j > 4){ const side = (j / 5 | 0) & 1 ? 1 : -1;
      ctx.fillStyle = dark ? '#101a14' : (j > h * 0.6 ? '#4a5a28' : '#34461e'); ctx.fillRect(xx + (side > 0 ? 2 : -3), y, 3, 1); ctx.fillRect(xx + (side > 0 ? 4 : -4), y + 1, 1, 1); } }
}
function drawReefWeed(h){                                        // red weed, thick, in front of him: crouched in it he is hidden
  const lean = r1TideLean(h.x);
  for(let i = 0; i < 14; i++){ const bx = h.x + 1 + i * (h.w - 2) / 13, tall = h.h - 2 - ((i * 7) % 9);
    for(let k = 0; k < tall; k++){ const u = k / tall, x = Math.round(bx + (Math.sin(frame * 0.04 + i * 0.8 + h.x) * 2 + lean * 4) * u * u), y = h.y + h.h - k;
      plot(x, y, k > tall - 3 ? '#e0603a' : i & 1 ? '#8a2a20' : '#6a1e1a'); }
    if(i % 3 === 0){ const tx = Math.round(bx + lean * 4), ty = h.y + h.h - tall; plot(tx - 1, ty, '#ff8a5a'); plot(tx + 1, ty + 1, '#c84a2a'); } }
}
function drawR1Door(){                                           // the makers' frame round her door: posts and a lintel of cut stone
  const D = R1_DOOR, x0 = D.x - 6, top = D.y0 - 10;
  for(let y = top; y < 256; y++) for(const [px, w] of [[x0, 6], [D.x + D.w, 4]]) for(let i = 0; i < w; i++){
    const band = (y - top) % 8 === 0, e = i === 0 ? 0.25 : i === w - 1 ? -0.25 : 0;
    ctx.fillStyle = shBand(REEF_STONE, 0.5 + e + (band ? -0.3 : 0) + (hash2(px + i, y) - 0.5) * 0.15); ctx.fillRect(px + i, y, 1, 1); }
  for(let i = 0; i < D.w + 12; i++) for(let j = 0; j < 10; j++){ const e = j === 0 ? 0.35 : j === 9 ? -0.3 : 0;
    ctx.fillStyle = shBand(REEF_STONE, 0.45 + e + (hash2(x0 + i, top + j) - 0.5) * 0.15); ctx.fillRect(x0 + i, top + j, 1, 1); }
  const g = frame % 120 < 60 ? 0.5 : 0.3; ctx.fillStyle = `rgba(120,255,230,${g})`;          // her glyph on the lintel
  for(const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [0, 2], [-1, 3], [1, 3], [0, 4]]) ctx.fillRect(D.x + D.w / 2 + dx, top + 3 + dy, 1, 1);
}
function drawR1Dark(){                                           // behind her door: the passage stepping down west under
  const roof = R1_NC.roof, C = R1_CH;                              // the reef, darkening, into the coral's chamber
  const sx = ctx.createLinearGradient(R1_DOOR.x, 0, 2370, 0);
  sx.addColorStop(0, 'rgba(2,6,10,0.35)'); sx.addColorStop(1, 'rgba(2,6,10,0.85)'); ctx.fillStyle = sx; ctx.fillRect(2370, roof, R1_DOOR.x - 2370, 296 - roof);
  ctx.fillStyle = 'rgba(2,6,10,0.85)'; ctx.fillRect(C.x1, C.roof, 2370 - C.x1, 330 - C.roof);   // the tunnel under the bed
  ctx.fillStyle = 'rgba(2,6,10,0.72)'; ctx.fillRect(C.x0, C.roof, C.x1 - C.x0, C.floor - C.roof);   // the chamber: dim, but the coral lights it
  const g = ctx.createLinearGradient(0, C.floor, 0, C.floor + 60);   // under its floor: nothing (seen only as it goes)
  g.addColorStop(0, 'rgba(2,6,10,0.92)'); g.addColorStop(1, 'rgba(2,6,10,1)');
  ctx.fillStyle = g; ctx.fillRect(C.x0, C.floor, C.x1 - C.x0, 60); ctx.fillStyle = '#02060a'; ctx.fillRect(C.x0, C.floor + 60, C.x1 - C.x0, R1.h - C.floor - 60);
}

// THE CORAL'S CHAMBER (game/reef1.js, R1_CH): the coral on a rock in the middle of the floor, bright and sharp, its
// light the chamber's; the vent at the far end, a crack in the floor breathing a stream of bubbles that pools under
// the roof; the floor, cut out of the painted rock (r1Terrain) to break into pieces and fall
const R1_CORAL_ART = [                                           // staghorn: sharp tips, lit; dark at the foot
  '...h....h....h.', '...c..h.c....c.', 'h..c..c.c..h.c.', 'c..cc.c.c..c.c.', '.c..c.c.cc.cc..h', '.cc.cc..c.c...c.',
  '..c..c..c.c..cc.', '..cc.cc.cc..cc..', '...cc.ccc.ccc...', '....cccccccc....', '......cccc......', '.......cc.......'];
const R1_CORAL_C = ['#ff7a3a', '#ffc08a', '#7a2410'];             // the mural's orange, its highlight, its shadow
function drawR1CoralAt(x, y, k = 1){                              // x its middle, y its foot; k its glow
  const W = R1_CORAL_ART[0].length, H = R1_CORAL_ART.length, x0 = Math.round(x - W / 2), y0 = Math.round(y - H);
  R1_CORAL_ART.forEach((row, r) => { for(let i = 0; i < W; i++){ const ch = row[i]; if(ch === '.') continue;
    plot(x0 + i, y0 + r, ch === 'h' ? R1_CORAL_C[1] : r > 5 ? R1_CORAL_C[2] : R1_CORAL_C[0]); } });
  visGlow(x, y - H / 2, 26, 0.55 * k * (0.85 + 0.15 * Math.sin(frame * 0.06)), R1_CORAL_C[0]);
  visGlow(x, y - H / 2, 8, 0.5 * k, R1_CORAL_C[1]);
}
function drawR1Chamber(L){
  const C = R1_CH;
  if(C.x1 < camX - 20 || C.x0 > camX + VW + 20 || camY + VH < C.roof - 20) return;
  r1CaveRim();
  if(!L.swarm || L.swarm.phase !== 'fall'){                        // its rock (it falls with the floor)
    ctx.fillStyle = '#2a1412'; ctx.fillRect(C.coral - 6, C.floor - 3, 12, 3); ctx.fillStyle = REEF_INK; ctx.fillRect(C.coral - 7, C.floor - 1, 14, 1); ctx.fillRect(C.coral - 5, C.floor - 4, 10, 1); }
  const at = r1CoralAt(L); if(at) drawR1CoralAt(at.x, at.y + (L.swarm && L.swarm.phase === 'take' && L.swarm.t >= R1_CORAL.reach ? 4 : 2), 1);
  for(let x = C.vent - 3; x <= C.vent + 3; x++) plot(x, C.floor, x === C.vent ? '#02060a' : '#3a4a50');   // the vent: a crack, a pale lip
  for(let i = 0; i < 14; i++){ const u = ((frame * 0.012 + i * 0.071) % 1), y = C.floor - 2 - u * (C.floor - C.roof - 6);
    plot(Math.round(C.vent + Math.sin(i * 2.3 + frame * 0.05 + u * 6) * 2), Math.round(y), u > 0.85 ? '#e8ffff' : '#a8e0ec'); }
  for(let i = 0; i < 7; i++){ const x = C.vent - 6 + ((i * 5 + (frame >> 4)) % 13); plot(x, C.roof + 1 + (i & 1), '#c8f4ff'); }   // pooling under the roof
  visGlow(C.vent, C.roof + 4, 8, 0.25, '#c8f4ff');
  drawR1Floor(L);
}
function r1CaveRim(){                                             // the chamber's rock: a ragged roof, its walls, inked
  const C = R1_CH, pal = REEF_CRAG_PAL;
  for(let x = C.x0; x < C.x1; x++){ const d = 1 + Math.floor(hash2(x >> 1, 91) * 3) + (hash2(x >> 3, 92) < 0.25 ? 2 : 0);   // the roof's underside
    for(let k = 0; k < d; k++) plot(x, C.roof + k, k === d - 1 ? REEF_INK : shBand(pal, 0.2 + 0.3 * hash2(x, k)));
    if(hash2(x, 93) < 0.06){ for(let k = d; k < d + 2 + Math.floor(hash2(x, 94) * 4); k++) plot(x, C.roof + k, pal[1]); } }   // drips of rock
  for(let y = C.roof; y < C.floor; y++){ const d = 1 + Math.floor(hash2(95, y >> 1) * 3);   // the west wall
    for(let k = 0; k < d; k++) plot(C.x0 + k, y, k === d - 1 ? REEF_INK : shBand(pal, 0.2 + 0.3 * hash2(k, y))); }
  for(let x = C.x0; x < C.x1; x++) if(hash2(x, 96) < 0.12) plot(x, C.floor - 1, shBand(pal, 0.3));   // grit on the floor
}
let R1_FLOOR_IMG = null, R1_FLOOR_BITS = [];
const R1_FLOOR_Y = R1_CH.floor - 3, R1_FLOOR_H = R1_CH.deep + 5;
function r1FloorReset(){ R1_FLOOR_BITS = []; }
function r1FloorFall(){ const R = rng(frame + 3);                 // the pieces: each its own way down, turning a little
  R1_FLOOR_BITS = R1_FLOOR.map((S, i) => ({i, x: R1_CH.x0 + i * 30, w: Math.min(30, R1_CH.x1 - R1_CH.x0 - i * 30), y: 0, vy: 0.2 + R() * 0.6, a: 0, va: (R() - 0.5) * 0.01}));
  for(let i = 0; i < 24; i++) burst(R1_CH.x0 + R() * (R1_CH.x1 - R1_CH.x0), R1_CH.floor, '#c8f4ff', 1); }
function r1FloorTick(){ for(const b of R1_FLOOR_BITS){ b.vy = Math.min(b.vy + 0.04, 1.8); b.y += b.vy; b.a += b.va; } }
function drawR1Floor(L){
  if(!R1_FLOOR_IMG) return;
  if(!R1_FLOOR_BITS.length){ ctx.drawImage(R1_FLOOR_IMG, R1_CH.x0, R1_FLOOR_Y); return; }
  for(const b of R1_FLOOR_BITS){ ctx.save(); ctx.translate(b.x + b.w / 2, R1_FLOOR_Y + b.y + R1_FLOOR_H / 2); ctx.rotate(b.a);
    ctx.drawImage(R1_FLOOR_IMG, b.i * 30, 0, b.w, R1_FLOOR_H, -b.w / 2, -R1_FLOOR_H / 2, b.w, R1_FLOOR_H); ctx.restore();
    if(b.i === Math.floor((R1_CH.coral - R1_CH.x0) / 30)){ ctx.fillStyle = '#2a1412'; ctx.fillRect(R1_CH.coral - 6, R1_FLOOR_Y + b.y, 12, 3); } }
  for(const b of R1_FLOOR_BITS) if(b.y < 6) for(let x = b.x; x < b.x + b.w; x += 3) plot(x + (hash2(x, frame) < 0.5 ? 1 : 0), R1_FLOOR_Y + 2, '#c8f4ff');   // the first crack: silt spurting   // the coral's rock, going with it
}
// the end: the dark closing in, and only her glow left (drawn over the black, in screen space)
function drawR1EndGlow(L){
  const E = L.end; if(!E) return;
  const x = Math.round(P.x) + (P.dir > 0 ? -4 : 14) - camX, y = Math.round(P.y + P.h - STAND_H) + 7 - camY;
  const beat = t => t >= 0 && t < 30 ? Math.sin(Math.PI * t / 30) : 0;
  const k = Math.min(1, E.t / R1_END.fade), b = beat(E.t - R1_END.fade - 14) + 0.7 * beat(E.t - R1_END.fade - 50);
  const out = Math.max(0, (E.t - R1_END.fade - R1_END.glow + 20) / 20);   // (and then it goes too)
  const r = 14 + 5 * b, al = Math.min(1, (0.35 + 0.4 * k + 0.3 * b) * (1 - out)), g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(168,255,240,${(0.9 * al).toFixed(3)})`); g.addColorStop(0.25, `rgba(74,224,196,${(0.6 * al).toFixed(3)})`);
  g.addColorStop(0.6, `rgba(26,138,128,${(0.22 * al).toFixed(3)})`); g.addColorStop(1, 'rgba(26,138,128,0)');
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.globalCompositeOperation = 'source-over';
  if(k >= 1 && out < 1){ ctx.globalAlpha = 0.6 * (1 - out); plot(x, y, JELLY_COL[0]); plot(x - 1, y, JELLY_COL[1]); plot(x + 1, y, JELLY_COL[1]); ctx.globalAlpha = 1; }
}

function drawR1Hollow(){                                         // the crawl space under the view crag: dark, darker at
  const H = R1_HOLLOW, g = ctx.createLinearGradient(H.x0 - 4, 0, H.x1, 0);   // its back, where the egg is (game/reef1.js)
  g.addColorStop(0, 'rgba(2,6,10,0)'); g.addColorStop(0.45, 'rgba(2,6,10,0.7)'); g.addColorStop(1, 'rgba(2,6,10,0.82)');
  ctx.fillStyle = g; ctx.fillRect(H.x0 - 4, H.roof - 2, H.x1 - H.x0 + 4, 258 - H.roof);
  for(let x = H.x0; x < H.x1; x++) if(hash2(x, 7) < 0.35) plot(x, H.roof + (hash2(x, 3) < 0.4 ? 1 : 0), '#0a0f13');   // its roof's ragged underside
  for(const [x, h] of [[H.x0 + 3, 3], [H.x0 + 6, 2], [H.x0 + 11, 2]]) { ctx.fillStyle = '#2c3a3e'; ctx.fillRect(x, 256 - h, 3, h); ctx.fillStyle = REEF_INK; ctx.fillRect(x, 256 - h - 1, 3, 1); }   // rubble at its mouth
}

// the arch's slab over the vent (game/reef1.js, R1_SLAB): painted with the rock, then cut out of it, to be drawn on
// its own, with the hairline cracks that are its tell; it shudders as the spout hits it, and breaks into chunks
let R1_SLAB_IMG = null;
const R1_SLAB_Y = R1_ARCH.top - 3, R1_SLAB_H = 24;                // (with its ink edge above, its spikes below)
function r1Terrain(){
  const T = buildReefTerrain(R1), [x0, x1] = R1_ARCH.slab, w = x1 - x0;
  const c = document.createElement('canvas'); c.width = w; c.height = R1_SLAB_H; const g = c.getContext('2d');
  g.drawImage(T, x0, R1_SLAB_Y, w, R1_SLAB_H, 0, 0, w, R1_SLAB_H);
  const t = R1_ARCH.top - R1_SLAB_Y;                               // the cracks: two jagged hairlines through it, a branch
  for(const [cx, sk] of [[6, 1], [17, -1], [27, 1]]){ let x = cx;
    for(let y = 0; y < 12; y++){ if(hash2(cx * 3, y) < 0.45) x += sk * (hash2(y, cx) < 0.5 ? 1 : -1) || 0;
      g.fillStyle = REEF_INK; g.fillRect(x, t + y, 1, 1); g.fillStyle = '#8a4a44'; g.fillRect(x - 1, t + y, 1, 1);   // (its lit lip)
      if(y === 5){ g.fillStyle = '#2a0c10'; for(let i = 1; i < 5; i++) g.fillRect(x + sk * i, t + y + (i >> 1), 1, 1); } } }
  T.getContext('2d').clearRect(x0, R1_SLAB_Y, w, R1_SLAB_H);
  R1_SLAB_IMG = c;
  { const f = document.createElement('canvas'); f.width = R1_CH.x1 - R1_CH.x0; f.height = R1_FLOOR_H;   // the chamber's floor, cut out
    f.getContext('2d').drawImage(T, R1_CH.x0, R1_FLOOR_Y, f.width, R1_FLOOR_H, 0, 0, f.width, R1_FLOOR_H);
    T.getContext('2d').clearRect(R1_CH.x0, R1_FLOOR_Y, f.width, R1_FLOOR_H); R1_FLOOR_IMG = f; }
  return T;
}
let R1_CHUNKS = [];
function r1ChunksReset(){ R1_CHUNKS = []; }
function r1Chunks(){ const R = rng(frame + 7), [x0, x1] = R1_ARCH.slab;
  for(let i = 0; i < 16; i++){ const sz = 2 + Math.floor(R() * 3);
    R1_CHUNKS.push({x: x0 + R() * (x1 - x0 - sz), y: R1_ARCH.top + R() * 10, sz, vx: (R() - 0.5) * 1.6, vy: -0.6 - R() * 1.4, c: shBand(REEF_CRAG_PAL, 0.25 + R() * 0.5), rest: false}); }
  for(let i = 0; i < 10; i++) burst(x0 + R() * (x1 - x0), R1_ARCH.top + 12, '#c8f4ff', 1);
}
function r1ChunksTick(){
  for(const c of R1_CHUNKS){ if(c.rest) continue; const wet = c.y > R1_W;
    c.vy = Math.min(c.vy + (wet ? 0.05 : 0.15), wet ? 1.1 : 4); c.vx *= wet ? 0.95 : 0.99; c.x += c.vx; c.y += c.vy;
    if(c.y + c.sz >= 256){ c.y = 256 - c.sz; c.rest = true; } }   // (rubble, by the vent, for good)
}
function drawR1Slab(L){
  const [x0, x1] = R1_ARCH.slab;
  if(!L.broke){ const sh = L.burstHit > 0 ? ((frame >> 1) & 1 ? 1 : -1) : 0;       // shuddering as the spout hits it
    if(R1_SLAB_IMG) ctx.drawImage(R1_SLAB_IMG, x0 + sh, R1_SLAB_Y + (sh > 0 ? 1 : 0)); }
  else for(let y = R1_ARCH.top; y < R1_ARCH.top + 12; y++){                   // the stumps: broken faces, inked
    plot(x0 - 1 - (hash2(x0, y) < 0.35 ? 1 : 0), y, REEF_INK); plot(x1 + (hash2(x1, y) < 0.35 ? 1 : 0), y, REEF_INK); }
  for(const c of R1_CHUNKS){ ctx.fillStyle = c.c; ctx.fillRect(Math.round(c.x), Math.round(c.y), c.sz, c.sz);
    ctx.fillStyle = REEF_INK; ctx.fillRect(Math.round(c.x), Math.round(c.y) + c.sz - 1, c.sz, 1); }
}

// the air seep (game/reef1.js, R1_SEEP): a crack in the bed and a stream of bubbles to the surface, wobbling; and
// the seam along the bed to it, the odd bubble escaping (the clue by her door)
function drawR1Seep(){
  const x0 = R1_SEEP.seam, x1 = R1_SEEP.x, bed = 256;
  for(let x = x0; x <= x1 + 4; x++){ const d = hash2(x, 7) < 0.3 ? 1 : 0;                       // the seam, a hairline crack
    if(hash2(x, 3) < 0.75) plot(x, bed + d, x > x1 - 6 ? '#0a1014' : '#121a1e'); }
  for(const [dx, dy, c] of [[-6, -1, '#3a4a50'], [-5, -1, '#4c5e64'], [-4, -2, '#5e7076'], [-3, -1, '#4c5e64'],   // the seep's mouth: a
      [3, -1, '#4c5e64'], [4, -2, '#5e7076'], [5, -1, '#4c5e64'], [6, -1, '#3a4a50'], [-1, 0, '#05080a'], [0, 0, '#05080a'], [1, 0, '#05080a']])   // pale lip
    plot(x1 + dx, bed + dy, c);
  carryGlowAt(x1, bed - 4, 10, 0.12 + Math.sin(frame * 0.07) * 0.03, '#c8f4ff');                  // (a faint shimmer over it)
  for(let i = 0; i < 26; i++){                                                                   // the stream
    const span = bed - R1_W, sp = 0.7 + (i % 4) * 0.22, ph = (frame * sp + i * 29) % span, y = bed - 2 - ph, u = ph / span;
    const x = x1 + Math.sin(ph * 0.11 + i * 1.7) * (1 + u * 4) + ((i * 7) % 5) - 2;
    ctx.fillStyle = `rgba(214,248,255,${(0.9 - u * 0.45).toFixed(2)})`; const r = (i % 5 === 0) ? 2 : 1;
    ctx.fillRect(Math.round(x), Math.round(y), r, r);
    if(r === 2){ ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  for(let i = 0; i < 8; i++){                                                                    // the seam's strays
    const per = 120, t = (frame + i * 61) % per, n = Math.floor((frame + i * 61) / per);
    const u = hash2(n * 7 + i, 11) ** 0.6, x = Math.round(x0 + (x1 - 8 - x0) * u);             // (more towards the seep)
    if(t > 50) continue; const y = bed - 1 - t * 0.5;
    ctx.fillStyle = `rgba(200,244,255,${(0.55 * (1 - t / 50)).toFixed(2)})`; ctx.fillRect(x + Math.round(Math.sin(t * 0.2)), Math.round(y), 1, 1); }
}

function drawR1World(L){
  for(const [x, h] of R1_KELP) if(x > camX - 20 && x < camX + VW + 20) r1Kelp(x, h, x * 0.13, false);
  r1Streaks();
  for(const S of R1_SHOALS) drawShoal(S);
  drawR1Door(); drawAlienDoor(R1_DOOR);
  drawR1Slab(L);
  drawR1Seep();
  drawR1Hollow();
  drawCarry(R1_CARRY);
  R1_LANCERS.forEach(drawLancer);
  drawR1Swarm(L);
  drawBigFish(R1_FISH);
  drawR1Dark();
  drawR1Chamber(L);
}
function drawR1Front(L){
  for(const h of R1.hides) drawReefWeed(h);
  for(const [x, h] of R1_KELP_FRONT) if(x > camX - 20 && x < camX + VW + 20) r1Kelp(x, h, x * 0.09, true);
  for(const S of R1_SPOUTS) drawSpout(S);
  if(P.carry) drawCarryStone(P.carry, R1_CARRY);
}
function drawR1FG(cx, cy){
  const z = REEF_Z.near, bot = Math.round(depthY(R1_FG_FOOT, z, cy));
  depthWarm('r1-fg', () => R1_FG.map(([x, w, h, seed]) => [reefCragImg(seed, w, h), z, {keep: 0.6}]));
  depthLayer(z, () => {                                       // (engine/depth.js: baked while the focus is still)
    for(const [x, w, h, seed] of R1_FG){ const sx = Math.round(depthX(x - w / 2, z, cx));
      if(sx > VW + 30 || sx + w + 60 < 0 || bot - h - REEF_CRAG_PAD > VH) continue;
      depthDraw(reefCragImg(seed, w, h), sx - REEF_CRAG_PAD, bot - h - REEF_CRAG_PAD); } }, {baked: true, keep: 0.6});
  r1ViewSharp(cx, cy);
}
// the view (game/reef1.js, R1_VISTAS): everything has gone soft; a veil of the water's dark over it, and the nest
// drawn again on top, sharp, fading in as the focus pulls: the vent waiting by her door (the nest empty)
function r1ViewSharp(cx, cy){
  const V = VIS.cur; if(!V || !V.boost || VIS.k <= 0) return;
  const e = VIS.k * VIS.k * (3 - 2 * VIS.k);
  ctx.fillStyle = `rgba(4,10,16,${(0.38 * e).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.translate(-cx, -cy); ctx.globalAlpha = e;
  drawR1Door(); drawAlienDoor(R1_DOOR);                         // her door, solid (soft, its dark melted into the water's)
  drawSocket(R1_CARRY, R1_K[1]); socketLit(R1_CARRY, R1_K[1]);
  for(const s of R1_CARRY.stones) if(s.socket === R1_K[1]) drawCarryStone(s, R1_CARRY);   // (the arch's stone stays soft: where, not how)
  ctx.restore(); ctx.globalAlpha = 1;
}
