// ═══ The Shallows, level 1: the landing (the tutorial) ═══
// DESIGN.md, section 8. About three minutes, in four acts:
//   1 ARRIVAL   the Kestrel on the beach; a long dune slope where he builds to a run; the creature, a speck far off
//   2 LESSONS   each followed by a breath: CLIMB (floating slabs) · the headland, where Jelly wakes, flutters off
//               his back and waits over the drop, then swoops in to catch him as he steps off (the CHUTE) · the
//               island, the creature flying over · FISH (two weeds) · CRAWL (under the crag)
//   3 PUZZLE    the lagoon: the arch in sight, a relentless shoal, a glide from the steps that falls short. The
//               way is over the crag he just crawled under, from its top, but the gap up through its lip is
//               sealed. Three standing stones answer to Jelly's touch (stop beside one and she reaches out): lit
//               in the right order, the seal opens. The vista on the top step shows the order: the creature, Jelly-
//               coloured, lights them one by one, the seal opens for it, and closes again behind it
//   4 ENDING    the alien door, the mural, the back wall sinking, and out into the daylight
//
// The rule for anything standing in the water: from the sea floor he jumps 42px (68 on land), so a top more
// than ~38px above the floor is a wall he can't get back up. Over water, use floating slabs (he wades under
// them and climbs back on from the low end), or keep tops low. tests/landing.js sweeps the sea floor for traps.

const SH1 = newLevel(2920, 400, {x:-999, y:-999});
LEVEL = SH1;
const SH1_WATER = 349, SH1_BED = 360;                // the surface, and the sea floor: waist-deep on Barnes
SH1.water = SH1_WATER;
SH1.waterX = [480, 2560];                            // from where the dunes meet the water to the shore rock
SH1.waterLook = {deep:'#3a9ccc', tint:'rgba(70,190,220,0.30)', surf:['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH1.dust = '#e0c070';                                // sand kicked up when he runs
SH1.noExit = true;                                   // it ends when he walks out past the mural, not at a post

const sh1Solid = (x, y, w, h, mat) => { solid(x, y, w, h); LEVEL.solids[LEVEL.solids.length - 1].mat = mat; };
const sh1Pillar = (x, top, w, mat) => sh1Solid(x, top, w, SH1_BED - top + 2, mat || 'stone');

// ACT 1, ARRIVAL. Flat under the Kestrel, over a crest, then a long dune slope down into the sea: long enough
// that, keeping on, he builds to a run without being told
const SH1_BEACH = shDune(SH1, [[0, 300], [176, 300], [206, 293], [236, 298], [330, 312], [420, 332], [482, 349], [524, 360]]);
sh1Solid(500, SH1_BED, 2060, 40, 'sand');             // the sea floor all along

// ACT 2, THE LESSONS, each followed by a breath.
// CLIMB: floating slabs, each a hop up from the last (36 wide, 20 apart, 24 up). The first is low enough to
// reach from the sea floor, so a fall only means wading back to it.
[[530, 322], [586, 298], [642, 274], [698, 250], [754, 226]].forEach(([x, y]) => { plat(x, y, 36); });
// breath: the headland, where Jelly wakes (she leaves his back, flutters, waits out over the drop)
const SH1_HEAD = {x:810, y:204, w:140};
sh1Pillar(SH1_HEAD.x, SH1_HEAD.y, SH1_HEAD.w, 'rock');
// CHUTE: she catches him as he falls, and carries him to the island. breath: the island, a quiet hump of sand
const SH1_ISLAND = {x0:1142, x1:1318, y:330};
shDune(SH1, [[1096, 360], [1142, 331], [1152, 330], [1308, 330], [1318, 331], [1362, 360]]);
// FISH: a short stretch of open water, a shoal, two weeds (the second needs waiting for the shoal to pass)
// CRAWL: a sandbar, and the crag (its underside 20px above the sand: room on hands and knees, not standing).
// The crag is tall: it's also the puzzle's answer
shDune(SH1, [[1568, 360], [1612, 340], [1810, 340], [1836, 343], [1856, 340], [2000, 340], [2044, 360]]);
const SH1_ROCK = {x:1700, y:230, w:90, h:90};         // the undercut he crawls beneath
sh1Solid(SH1_ROCK.x, SH1_ROCK.y, SH1_ROCK.w, SH1_ROCK.h, 'rock');
const SH1_CRAG = {x:1700, y:118, w:180, h:112};       // the crag above it: its top is the highest ground in the level
sh1Solid(SH1_CRAG.x, SH1_CRAG.y, SH1_CRAG.w, SH1_CRAG.h, 'rock');
const SH1_LIP = {x:1900, y:118, w:110, h:12};         // its lip, jutting out over the steps (a gap between, to climb up through)
sh1Solid(SH1_LIP.x, SH1_LIP.y, SH1_LIP.w, SH1_LIP.h, 'rock');
const SH1_SEAL = {x:1880, y:118, w:20, h:12, t:'g', mat:'door'};   // the gap, sealed: it slides away into the lip
SH1.solids.push(SH1_SEAL);

// ACT 3, THE PUZZLE: the lagoon. The arch (the way on) is in sight across it. Wading, the shoal turns him back;
// the steps give a glide that falls short, onto the lagoon rock (and a ledge leads back up to try again).
// Above the steps, under the crag's lip, slabs lead up and back towards the crag, to a gap: sealed. Three
// standing stones: stop beside one and Jelly reaches out from his back and touches it, and it lights. They're
// on the lagoon rock (the short glide), the low step and the slab under the lip. In that order, far, low,
// high, the seal slides away; in any other, the lit ones go out. Up through the gap onto the top: from the lip's end the glide clears the shoal and
// comes down against the arch, into the weed at its mouth. Hide, let the fish turn, crawl through.
sh1Solid(1880, 306, 36, 34, 'stone'); sh1Solid(1920, 272, 36, 68, 'stone'); sh1Solid(1960, 238, 40, 102, 'stone');
plat(2004, 290, 30);                                 // a ledge on the lagoon side: back up onto the top step after a failed try
// under the lip, slabs up from the top step, back towards the crag, to the gap: up through it onto the top
[[1936, 214, 36], [1936, 184, 36], [1880, 162, 54]].forEach(([x, y, w]) => { plat(x, y, w); });
const SH1_ISLE = {x:2180, y:326, w:56};              // a rock in the lagoon: where the creature perches
sh1Pillar(SH1_ISLE.x, SH1_ISLE.y, SH1_ISLE.w, 'rock');
// a sea stack further out, undercut like the arch: the glide from the crag's top passes over it, but a glide
// from anywhere lower (the slabs under the lip) runs into it and drops into the shoal. Too far to jump to from
// the lagoon rock. So only the top reaches the arch: the puzzle can't be flown round
const SH1_STACK = {x:2300, y:276, w:24, h:64};
sh1Solid(SH1_STACK.x, SH1_STACK.y, SH1_STACK.w, SH1_STACK.h, 'rock');
// the three stones, in the order they must be lit: x their middle, y the ground they stand on
const SH1_STONES = [{x:2196, y:326}, {x:1896, y:306}, {x:1952, y:184}];
const SH1_WEED = {x:2412, y:328, w:32, h:32};        // at the arch's mouth: where the glide from the crag comes down
const SH1_ARCH = {x:2444, y:160, w:60, h:180};       // underside 20px above the sea floor: crawl through
sh1Solid(SH1_ARCH.x, SH1_ARCH.y, SH1_ARCH.w, SH1_ARCH.h, 'rock');
shDune(SH1, [[2504, 360], [2512, 357], [2538, 336], [2560, 336]]);   // sand rising out of the water (room to stand up first)
SH1.hides = [{x:1386, y:328, w:26, h:32}, {x:1500, y:328, w:26, h:32}, SH1_WEED];

// ACT 4, THE ENDING: the shore rock, the alien door, the chamber, and out the far side
const SH1_X = 120;                                   // how far right of where they first stood the shore and chamber now are
sh1Solid(2440 + SH1_X, 300, 360, 100, 'rock');
sh1Solid(2530 + SH1_X, 160, 150, 80, 'rock');        // the chamber's roof
const SH1_WALL = {x:2664 + SH1_X, y:240, w:16, h:60, t:'g', mat:'live'};   // its back wall: it sinks into the floor once the mural greys
SH1.solids.push(SH1_WALL);
const SH1_DOOR = {x:2540 + SH1_X, y:240, w:12, h:60, t:'g', mat:'door'};
SH1.solids.push(SH1_DOOR);
const SH1_MURAL = {x:2584 + SH1_X, y:246, w:74, h:46};
// rock further back: painted dim behind him, never stood on (the crag's mass; the arch's; the chamber's walls)
SH1.backs = [{x:1676, y:150, w:200, h:190}, {x:2296, y:290, w:32, h:72}, {x:2426, y:140, w:100, h:222}, {x:2552 + SH1_X, y:240, w:112, h:60}];

SH1.colliders = [...SH1.solids, ...SH1.plats];
SH1.spawn = {x:200, y:SH1_BEACH(205) - STAND_H};

// ── how it looks: game/shallows-art.js (shared by the Shallows' levels) ──

// ── the Kestrel on the beach (game/kestrel.js), her struts on the flat sand, nose to the sea ──
function drawKestrel(){ ctx.drawImage(KESTREL, 36, 300 - SHIP_H); }   // all of her in the opening view

// ── the creature on the lagoon rock: Jelly-coloured, and kin to her somehow. It watches him come. In the vista
// (the top step) it shows him the stones: lights them one by one, the seal opens for it, it flies up through
// and round, the seal closes, the stones go out, and it comes back to its rock. It does it again each time he
// stands there. If he comes close it lifts off and hangs above the rock until he's gone. Once he opens the seal
// himself, it flies off for good, up and away over the sea.
const BIRD_PAL = {W: JELLY_COL[1], S: JELLY_COL[2], H: JELLY_COL[0], K: '#06222a', O: '#e8fffa', L: '#2a6a68'};
const BIRD_SIT = ['....HW.......', '.....WW......', '.OOKWWW......', '....WWS......', '.....WW......', '......W......',
                  '......WW.....', '.....HWWW....', '....HWWWWWS..', '...HWWWWWSSS.', '...SWWWWSSSSS', '....SSSS...SS',
                  '.....L.L.....', '.....L.L.....', '....LL.LL....'];
const BIRD_BLINK = BIRD_SIT.map(r => r.replace('K', 'S'));
// in flight: two pairs of wings (it isn't quite a bird), beating out of step
const BIRD_UP = ['..H....H.......', '..WW...WW......', '...WW...WW.....', '....WW...WW..W.', 'SSSSWWWWWWWWKOO', '.....SSSSSS....'];
const BIRD_DOWN = ['...............', '...............', '...............', '.............W.', 'SSSSWWWWWWWWKOO', '....SWWSSWWS...',
                   '...WW...WW.....', '..H....H.......'];
const BIRD_PERCH = {x: SH1_ISLE.x + 30, y: SH1_ISLE.y};
function drawBirdRows(rows, x, y, flip){
  rows.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const ch = r[i]; if(ch === '.') continue;
    ctx.fillStyle = BIRD_PAL[ch]; ctx.fillRect(Math.round(x + (flip ? r.length - 1 - i : i)), Math.round(y + j), 1, 1); } });
}
// its flight in the vista: [frame, x, y] (where its feet are), eased between. It lights each stone as it reaches
// it, and the seal opens and closes for it
const SHOW_PATH = [[0, 2210, 326], [26, 2210, 326], [40, 2196, 312], [72, 2140, 286], [160, 1896, 294], [200, 1918, 232],
                   [240, 1952, 172], [268, 1890, 150], [300, 1890, 112], [330, 1892, 88], [370, 1964, 72], [460, 2130, 210], [520, 2210, 326]];
const SHOW_LIGHT = [40, 160, 240], SHOW_OPEN = [250, 280], SHOW_CLOSE = [360, 390], SHOW_FADE = [400, 440], SHOW_END = 520;
function showPos(t){
  let i = 0; while(i < SHOW_PATH.length - 2 && t >= SHOW_PATH[i + 1][0]) i++;
  const [t0, x0, y0] = SHOW_PATH[i], [t1, x1, y1] = SHOW_PATH[i + 1], u = ease((t - t0) / (t1 - t0));
  return {x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u, left: x1 < x0};
}
function updateBird(B, L){
  const near = Math.abs(P.x + 5 - BIRD_PERCH.x) < 56 && Math.abs(P.y + P.h - BIRD_PERCH.y) < 50;
  if(B.mode === 'sit'){
    if(L.solved){ B.mode = 'off'; B.t = 0; birdCall(BIRD_PERCH.x, 1.12); }
    else if(VIS.cur && VIS.cur === VIS.spots[0] && VIS.t === 40){ B.mode = 'show'; B.t = 0; }   // once each time he looks
    else if(near){ B.mode = 'up'; B.t = 0; birdCall(BIRD_PERCH.x, 1.25, 0.8); }
  } else if(B.mode === 'up'){                         // startled: it hangs above the rock until he's gone
    B.t++; const far = Math.abs(P.x + 5 - BIRD_PERCH.x) > 90 || P.y + P.h > SH1_BED - 2 && Math.abs(P.x + 5 - BIRD_PERCH.x) > 40;
    if(L.solved){ B.mode = 'off'; B.t = 30; }
    else if(far && B.t > 60){ B.mode = 'sit'; }
  } else if(B.mode === 'show'){
    B.t++;
    if(B.t === SHOW_PATH[1][0]) birdCall(BIRD_PERCH.x, 1);
    SHOW_LIGHT.forEach((f, i) => { if(B.t === f){ L.showLit = i + 1; litBurst(i); const x = SH1_STONES[i].x;
      SND.sfx('chime', 1 + i * 0.26, sh1Pan(x), 0.7); birdCall(x, 1 + i * 0.12, 0.8); } });
    if(B.t === SHOW_OPEN[0]) SND.sfx('grind', 1.25, sh1Pan(SH1_LIP.x), 0.6);
    if(B.t === SHOW_CLOSE[0]) SND.sfx('grind', 1.35, sh1Pan(SH1_LIP.x), 0.5);
    if(B.t >= SHOW_FADE[1]) L.showLit = 0;
    if(B.t >= SHOW_END){ B.mode = 'sit'; B.t = 0; }
  } else if(B.mode === 'off' && B.t < 400) B.t++;
}
// how far open the vista's flight holds the seal (0 shut, 1 open)
function showSeal(B){
  if(B.mode !== 'show') return 0; const t = B.t;
  if(t < SHOW_OPEN[0] || t >= SHOW_CLOSE[1]) return 0;
  if(t < SHOW_OPEN[1]) return (t - SHOW_OPEN[0]) / (SHOW_OPEN[1] - SHOW_OPEN[0]);
  if(t < SHOW_CLOSE[0]) return 1;
  return 1 - (t - SHOW_CLOSE[0]) / (SHOW_CLOSE[1] - SHOW_CLOSE[0]);
}
function birdAt(B){                                  // where it is now (for the camera), its feet
  if(B.mode === 'show') return showPos(B.t);
  return {x: BIRD_PERCH.x, y: BIRD_PERCH.y};
}
function drawBird(B){
  const px = BIRD_PERCH.x - 6, py = BIRD_PERCH.y - 15, flap = t => ((t >> 2) & 1) ? BIRD_DOWN : BIRD_UP;
  if(B.mode === 'sit'){ visGlow(BIRD_PERCH.x, BIRD_PERCH.y - 8, 9, 0.14, JELLY_COL[1]);
    drawBirdRows((frame % 150) < 6 ? BIRD_BLINK : BIRD_SIT, px, py, false); return; }                // watching; now and then a blink
  if(B.mode === 'up'){ const k = ease(B.t / 24), y = py - 30 * k + Math.sin(frame * 0.07) * 2 * k;
    visGlow(BIRD_PERCH.x, y + 6, 10, 0.18, JELLY_COL[1]);
    if(B.t < 6) drawBirdRows(BIRD_SIT, px, py + 1, false); else drawBirdRows(flap(frame), px - 1, y + 9, true); return; }
  if(B.mode === 'show'){ const t = B.t, q = showPos(t), lit = SHOW_LIGHT.some(f => t >= f - 6 && t < f + 14);
    visGlow(q.x, q.y - 6, lit ? 18 : 10, lit ? 0.4 : 0.2, JELLY_COL[1]);
    if(t < SHOW_PATH[1][0] || t >= SHOW_END){ drawBirdRows(BIRD_SIT, px, py, false); return; }
    if(t < SHOW_PATH[1][0] + 6){ drawBirdRows(BIRD_SIT, px, py + 1, false); return; }               // crouches, then springs
    drawBirdRows(flap(t), q.x - 7, q.y - 6, q.left); return; }
  const f = B.t;                                      // off for good: up and away over the sea
  if(f < 10){ drawBirdRows(BIRD_SIT, px, py + (f < 6 ? 1 : 0), false); return; }
  const t = f - 10, x = px - 2 - t * 1.1, y = py + 6 - t * 0.4 - t * t * 0.0012;
  if(y < camY - 20 || x < camX - 30) return;
  visGlow(x + 7, y + 4, 9, 0.16, JELLY_COL[1]);
  drawBirdRows(flap(t), x, y, true);
}

// ── the three stones, and the seal ──
// Stop beside a stone and Jelly reaches out from his back and touches it: it lights. The next in order stays
// lit; any other flickers and puts out the ones already lit, and the vista on the top step can be watched again.
const REACH_WAIT = 18, REACH_GROW = 18;              // frames standing still before she reaches; frames her reach takes
// anywhere on the ledge a stone stands on counts as beside it (the slab, the step, the rock), not just close up
const stoneGround = st => SH1.colliders.find(c => Math.abs(c.y - st.y) < 1 && st.x >= c.x && st.x < c.x + c.w);
function stoneBeside(){
  if(!P.grnd || P.chute || P.fold > 0 || JELLY.away || Math.abs(P.vx) > 0.05 || visMoveKey()) return -1;
  return SH1_STONES.findIndex(st => { const g = st.ground || (st.ground = stoneGround(st));
    return Math.abs(P.y + P.h - st.y) < 2 && P.x + P.w > g.x + 1 && P.x < g.x + g.w - 1; });
}
function updateStones(L){
  if(L.solved){ if(L.seal < 1) L.seal = Math.min(1, L.seal + 1 / 40); }
  if(L.fade > 0) L.fade--;
  const R = L.reach, i = L.solved && R.t === 0 ? -1 : stoneBeside();
  if(i < 0 || i !== R.i || L.lit > i && R.t === 0){ R.i = i >= 0 && L.lit <= i ? i : -1; R.t = 0; return; }
  R.t++;
  if(R.t !== REACH_WAIT + REACH_GROW || L.solved) return;   // her tentacle touches it
  if(i === L.lit){ L.lit++; litBurst(i); SND.sfx('chime', 1 + i * 0.26); GUIDE.still = 0;
    if(L.lit === 3){ L.solved = true; SND.sfx('grind', 1.15); L.shake = 40; } }
  else { L.outs = [...Array(L.lit).keys(), i]; L.lit = 0; L.fade = 40; SND.sfx('drop', 0.6); if(VIS.spots[0]) VIS.spots[0].seen = false; }
}
function drawReach(L){                               // her tentacle, out to the stone and back
  const R = L.reach; if(R.i < 0 || R.t <= REACH_WAIT) return;
  const t = R.t - REACH_WAIT, k = t < REACH_GROW ? t / REACH_GROW : Math.max(0, 1 - (t - REACH_GROW - 10) / 14);
  if(k > 0){ const st = SH1_STONES[R.i]; drawTentacle(st.x, st.y - 6, k, 18); }   // up and over, onto its carving
}
function litBurst(i){ const st = SH1_STONES[i]; for(let k = 0; k < 6; k++) burst(st.x - 2 + Math.random() * 4, st.y - 6, k & 1 ? JELLY_COL[0] : JELLY_COL[1], 1); }
const STONE_ROWS = ['..ddd..', '.drrrd.', 'drrrrrd', 'drrrrrd', 'drrrrrd', 'drrrrrd', 'drrrrrd', 'ddrrrdd', 'ddddddd'];
const STONE_GLYPH = [[3, 2], [2, 3], [4, 3], [3, 4], [2, 5], [4, 5], [3, 6]];   // a carved bell over three strands: her shape
function drawStones(L){
  SH1_STONES.forEach((st, i) => {
    const x0 = st.x - 3, y0 = st.y - 9;
    STONE_ROWS.forEach((r, j) => { for(let k = 0; k < 7; k++){ const c = r[k]; if(c === '.') continue;
      ctx.fillStyle = c === 'd' ? '#3a3a44' : (k < 3 ? '#7a7684' : '#5e5a68'); ctx.fillRect(x0 + k, y0 + j, 1, 1); } });
    let on = L.lit > i || L.showLit > i ? 1 : 0;
    if(!on && L.fade > 0 && L.outs.includes(i)) on = (L.fade >> 2) & 1 ? L.fade / 40 : 0;   // going out, flickering
    if(L.showLit > i && L.bird.mode === 'show' && L.bird.t >= SHOW_FADE[0]) on = Math.max(0, 1 - (L.bird.t - SHOW_FADE[0]) / (SHOW_FADE[1] - SHOW_FADE[0]));
    ctx.fillStyle = on > 0.5 ? JELLY_COL[0] : on > 0 ? JELLY_COL[2] : '#4a5058';
    for(const [gx, gy] of STONE_GLYPH) ctx.fillRect(x0 + gx, y0 + gy, 1, 1);
    if(on > 0) visGlow(st.x, st.y - 5, 10, (0.3 + 0.08 * Math.sin(frame * 0.12)) * on, JELLY_COL[1]);
  });
}
function sealOpen(L){ return Math.max(L.seal, showSeal(L.bird)); }
function updateSeal(L){
  let o = sealOpen(L);
  if(o < 1 - SH1_SEAL.w / 20 - 0.001 && ov(P.x, P.y, P.w, P.h, SH1_LIP.x - 20, SH1_SEAL.y, 20, SH1_SEAL.h)) o = 1 - SH1_SEAL.w / 20;   // never shut on him
  SH1_SEAL.x = SH1_LIP.x - 20 + 20 * o; SH1_SEAL.w = 20 * (1 - o);
}
function drawSeal(L){
  const S = SH1_SEAL; if(S.w <= 0.5) return;
  const x1 = SH1_LIP.x, x0 = Math.round(S.x), w = x1 - x0;
  ctx.fillStyle = '#4a4652'; ctx.fillRect(x0, S.y, w, S.h);
  ctx.fillStyle = '#6a6674'; ctx.fillRect(x0, S.y, w, 1); ctx.fillStyle = '#2e2c36'; ctx.fillRect(x0, S.y + S.h - 1, w, 1);
  for(let i = 0; i < 3; i++){ const lx = x0 + 3 + i * 6; if(lx + 3 > x1) break;                  // three sockets: one for each stone
    const on = L.lit > i || L.showLit > i; ctx.fillStyle = on ? JELLY_COL[0] : '#26242c'; ctx.fillRect(lx, S.y + 5, 3, 2); }
}

// ── shoals: small bright fish that crowd him in the water and push him back (DESIGN.md: drawn to her glow) ──
const FISH_COLS = ['#ff8a3a', '#ffd84a', '#ff6ab0', '#6affc8', '#ffb86a'];
function newShoal(x0, x1, n, seed, rest = 110){   // rest: frames after a shove before they come again
  const R = rng(seed), fish = [];
  for(let i = 0; i < n; i++) fish.push({x: x0 + R() * 30, y: SH1_WATER + 4 + R() * 6, ox: (R() - 0.5) * 22, oy: (R() - 0.5) * 6, ph: R() * 6, col: FISH_COLS[i % FISH_COLS.length], vx: 0, vy: 0});
  return {x0, x1, cx: (x0 + x1) / 2, dir: 1, chase: false, cool: 0, rest, fish};
}
function updateShoal(S){
  const inWater = P.y + P.h > SH1_WATER + 2, near = Math.abs(P.x + 5 - S.cx) < 64;
  const ahead = S.cx > P.x + 5 - 6;                          // they only come at him from in front (his right): once
                                                             // he's past them, they let him go
  S.chase = S.cool <= 0 && inWater && near && ahead && !isHidden() && P.x + 5 > S.x0 - 20 && P.x + 5 < S.x1 + 20;
  if(S.cool > 0) S.cool--;
  if(S.chase) S.cx += Math.sign(P.x + 5 - S.cx) * 1.5;
  else { S.cx += S.dir * 0.6; if(S.cx > S.x1){ S.cx = S.x1; S.dir = -1; } if(S.cx < S.x0){ S.cx = S.x0; S.dir = 1; } }
  const ty = S.chase ? Math.min(SH1_BED - 3, Math.max(SH1_WATER + 3, P.y + P.h - 8)) : SH1_WATER + 6;
  let touched = false;
  for(const f of S.fish){
    const tx = S.cx + f.ox + Math.sin(frame * 0.05 + f.ph) * 6, tyy = ty + f.oy + Math.sin(frame * 0.09 + f.ph) * 1.5;
    f.vx += (tx - f.x) * 0.02; f.vy += (tyy - f.y) * 0.03; f.vx *= 0.9; f.vy *= 0.85;
    f.x += f.vx; f.y = Math.max(SH1_WATER + 2, Math.min(SH1_BED - 2, f.y + f.vy));
    if(ov(P.x, P.y, P.w, P.h, f.x - 2, f.y - 1, 4, 3)) touched = true;
  }
  if(touched && S.chase && P.push <= 0){                     // a buzzing shove back along the way he came
    P.push = 26; P.pushV = -2.2; S.cool = S.rest; S.dir = 1; SND.sfx('drop');
    for(const f of S.fish) f.vx += (Math.random() - 0.5) * 4;
  }
}
function drawShoal(S){
  for(const f of S.fish){
    const x = Math.round(f.x), y = Math.round(f.y), d = f.vx >= 0 ? 1 : -1;
    ctx.fillStyle = f.col; ctx.fillRect(x - 2, y - 1, 4, 3);
    ctx.fillRect(x - 3 * d - (d < 0 ? 0 : 0), y - ((frame >> 3) & 1), 1, 2);                  // tail
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + d, y - 1, 1, 1);                               // eye
  }
}

// weed: drawn in front of him, so crouching inside it hides him from view as well
function drawWeed(h){
  for(let i = 0; i < 13; i++){
    const bx = h.x + 1 + i * 1.9, tall = h.h - 2 - ((i * 7) % 9), sway = Math.sin(frame * 0.04 + i * 0.8 + h.x) * 2;
    for(let k = 0; k < tall; k++){
      const u = k / tall, x = Math.round(bx + sway * u * u), y = h.y + h.h - k;
      plot(x, y, k > tall - 3 ? '#9aea6a' : (i & 1 ? '#3a9a4a' : '#2a7a3a'));
    }
  }
}

// the chamber's back wall, drawn live (it sinks): painted once like the rock around it, shown down to the floor
const SH1_SHAKE = [250, 352], SH1_SINK = [270, 350], SH1_OUT = 2770 + SH1_X;   // mural frames: the rumble, the sinking; where he's gone
const SH1_WALL_IMG = (() => { const W = SH1_WALL, T = new Pix(W.w, W.h), N = noise2(23, 256);
  for(let y = 0; y < W.h; y++) for(let x = 0; x < W.w; x++){
    let t = shRockTone(W.x + x, W.y + y, W, N, 14); if(x < 2) t += 0.14; else if(x > W.w - 3) t -= 0.18;
    T.set(x, y, shBand(SH_MAT.rock, t)); }
  for(let x = 0; x < W.w; x++) T.set(x, 0, SH_MAT.rock[6]);
  return T.done(); })();
function drawWall(){ const W = SH1_WALL; if(W.h > 0) ctx.drawImage(SH1_WALL_IMG, 0, 0, W.w, W.h, W.x, W.y, W.w, W.h); }

// ── the door and the mural ──
function drawDoor(L){
  const D = SH1_DOOR, glow = L.door.reach >= 1 ? Math.min(1, L.door.open / 20) : 0;
  if(D.h <= 0) return;
  ctx.fillStyle = '#1a2a34'; ctx.fillRect(D.x, D.y, D.w, D.h);
  ctx.fillStyle = '#2e5a66'; ctx.fillRect(D.x + 1, D.y, 2, D.h);
  for(let y = D.y + 6; y < D.y + D.h; y += 10){ ctx.fillStyle = glow > 0 ? `rgba(120,255,230,${0.4 + glow * 0.6})` : '#3a7a84'; ctx.fillRect(D.x + 3, y, 6, 2); }
  const ly = D.y + D.h - 34;                                  // the lock: where her tentacle touches
  ctx.fillStyle = glow > 0 || (frame >> 4) & 1 ? '#8affe8' : '#3a7a84'; ctx.fillRect(D.x + 4, ly, 4, 4);
}
// five natural things around a jellyfish, carved, and a sixth picture cracked away (the device that combines them). t: frames since he reached it (0: not
// yet). She lights first; then each ingredient flashes in its own colour, in turn, and then all of them drain to
// colourless: none has been found yet.
const MURAL_INGR = [                                         // [colour, highlight] each, in the order he finds them
  ['#ffd84a', '#fff6c0'],   // the Shallows: a conch shell, yellow
  ['#ff7a3a', '#ffc08a'],   // the Reef: coral, orange
  ['#5ad07a', '#b4f0a0'],   // the Deep Run: kelp, green
  ['#b48aff', '#f4eeff'],   // the Wreck: a pearl, violet sheen
  ['#ff8ad0', '#fff0a0'],   // the Lost City: a flower, pink
];
const MURAL_STONE = '#6a625a', MURAL_EMPTY = '#958e84';
function mixHex(a, b, u){
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join('');
}
function muralColour(i, t, hi){
  const start = 70 + i * 14, c = MURAL_INGR[i][hi ? 1 : 0];
  if(t < start) return MURAL_STONE;
  if(t < start + 28) return (((t - start) >> 2) & 1) ? MURAL_STONE : c;      // flashing
  if(t < 170) return c;                                                       // all lit together, briefly
  return mixHex(c, MURAL_EMPTY, Math.min(1, (t - 170) / 40));                 // draining away
}
function drawMural(t){
  const M = SH1_MURAL, k = Math.min(1, t / 80);
  ctx.fillStyle = '#3a3634'; ctx.fillRect(M.x - 2, M.y - 2, M.w + 4, M.h + 4);
  ctx.fillStyle = '#4e4844'; ctx.fillRect(M.x, M.y, M.w, M.h);
  const her = c => t > 0 ? c : MURAL_STONE;
  const cx = M.x + M.w / 2, cy = M.y + M.h / 2;
  // the jellyfish at the centre
  ctx.fillStyle = her(JELLY_COL[1]); for(let dx = -5; dx <= 5; dx++){ const hh = Math.round(4 * Math.sqrt(1 - (dx / 5.5) ** 2)); ctx.fillRect(cx + dx, cy - hh, 1, hh); }
  for(const dx of [-3, -1, 1, 3]) for(let k2 = 0; k2 < 6; k2++) plot(cx + dx + Math.round(Math.sin(k2 + dx) * 0.6), cy + 1 + k2, her(JELLY_COL[0]));
  // the six around her
  const spots = [[-26, -12], [0, -16], [26, -12], [-26, 12], [0, 18], [26, 12]];
  const px1 = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
  const icons = [
    (x, y, c, h) => {                                                                   // a conch: pointed spire, wide body, flared lip
      ['...c...', '..chc..', '.chccc.', 'cccchcc', '.ccccch', '..chccc', '....cc.'].forEach((row, r) => {
        for(let k = 0; k < 7; k++) if(row[k] !== '.') px1(x - 3 + k, y - 3 + r, row[k] === 'h' ? h : c); }); },
    (x, y, c, h) => {                                                                   // coral: sharp branches
      ctx.fillStyle = c; ctx.fillRect(x, y - 1, 1, 5);
      for(let k = 1; k <= 3; k++){ px1(x - k, y + 1 - k, c); px1(x + k, y - k, c); }
      px1(x - 1, y - 3, c); px1(x - 1, y - 4, c); px1(x, y - 2, c);
      px1(x - 3, y - 2, h); px1(x + 3, y - 3, h); px1(x - 1, y - 4, h); },
    (x, y, c, h) => {                                                                   // kelp: one long wavy strand
      for(let i = 0; i < 10; i++) px1(x + Math.round(Math.sin(i * 0.8) * 1.5), y + 4 - i, i > 7 ? h : c);
      px1(x + 2, y, c); px1(x - 2, y - 3, c); },
    (x, y, c, h) => {                                                                   // a pearl: big and round, with a shine
      ctx.fillStyle = c; ctx.fillRect(x - 2, y - 3, 5, 7); ctx.fillRect(x - 3, y - 2, 7, 5);
      ctx.fillStyle = h; ctx.fillRect(x - 1, y - 2, 2, 1); px1(x - 2, y - 1, h); },
    (x, y, c, h) => { ctx.fillStyle = c; ctx.fillRect(x - 2, y - 1, 5, 3); ctx.fillRect(x - 1, y - 2, 3, 5); px1(x, y, h); },      // a flower
    (x, y) => { ctx.fillStyle = '#3a3634'; ctx.fillRect(x - 3, y - 3, 7, 7); ctx.fillStyle = '#5a524c'; ctx.fillRect(x - 2, y - 1, 2, 1); ctx.fillRect(x + 1, y + 1, 2, 1); },   // cracked away: what combines them
  ];
  spots.forEach(([dx, dy], i) => icons[i](Math.round(cx + dx), Math.round(cy + dy), i < 5 ? muralColour(i, t, 0) : 0, i < 5 ? muralColour(i, t, 1) : 0));
  if(k > 0){ ctx.fillStyle = `rgba(120,255,230,${(0.15 * k * (0.7 + 0.3 * Math.sin(frame * 0.1))).toFixed(2)})`; ctx.fillRect(M.x - 6, M.y - 6, M.w + 12, M.h + 12); }
}

// ── what the level teaches, and where to head (game/guide.js shows them, the same in every level) ──
// (no hint for putting them together: that part is for working out; the arrow only comes if he's stuck)
SH1.hints = [
  {x: 490, text: 'JUMP FROM STONE TO STONE'},
  {x: 1340, text: 'FISH! CROUCH IN THE WEED TO HIDE'},
  {x: 1640, text: TOUCH ? 'TAP DOWN TO CROUCH. CRAWL UNDER' : 'HOLD DOWN TO CROUCH. CRAWL UNDER'},
];                                                   // (STEP OFF THE EDGE comes when Jelly has flown out over the drop)
// places to stop and look (engine/vistas.js): the top step, at the head of the lagoon. The camera follows the
// creature as it lights the stones and flies up through the seal. His thought; then a voice that isn't his
const SH1_VIEW = {x: 1980, y: 238};
const SH1_VISTAS = [
  {x: SH1_VIEW.x, y: SH1_VIEW.y, face: 1, lines: ['THEY ARE WATCHING', {text: 'YOU WILL CRAWL IN THE END', voice: 'old'}],
   look: () => { const q = birdAt(LEVEL.bird);                        // between him and it, mostly it
     return [Math.max(-110, Math.min(200, (q.x - SH1_VIEW.x) * 0.8)), Math.max(-70, Math.min(70, (q.y - SH1_VIEW.y) * 0.8 + 20))]; }},
];
const SH1_STONE_GUIDES = SH1_STONES.map(st => ({x: st.x, y: st.y - 22})), SH1_GAP_GUIDE = {x: 1890, y: 146};
SH1.guides = [
  {x: 548, y: 298},            // the first slab
  {x: 940, y: 180},            // the headland's edge
  {x: 1230, y: 306},           // the island
  {x: 1620, y: 316},           // the sandbar, past the fish
  {x: 1810, y: 316},           // beyond the crawl
  {x: 1980, y: 214},           // the top step (then, if he's stuck, the next stone: PLAY_LANDING.guideNext)
  {x: 2428, y: 306},           // the weed at the arch's mouth
  {x: 2542, y: 312},           // out of the arch
  {x: 2666, y: 216},           // the door
];

// ── Jelly wakes (the headland): she leaves his back, flutters round his head, and drifts out over the drop to
// wait. When he steps off (or jumps), she swoops in and catches him: the chute. If he dithers, she drifts back
// towards him and out again, beckoning; after 10 seconds the guide arrow points off the edge as well.
// L.wake: 0 asleep · 1 the waking (a short held moment) · 2 waiting over the drop · 3 swooping · 4 his chute
const SH1_HOVER = {x: SH1_HEAD.x + SH1_HEAD.w + 24, y: SH1_HEAD.y - 22};
const sh1Pack = () => ({x: P.x + 5 - P.dir * 5, y: P.y + P.h - STAND_H + 10});
const sh1Head = () => ({x: P.x + 5, y: P.y + P.h - STAND_H - 10});
const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function updateJellyWake(L){
  const J = L.jelly;
  if(L.wake === 0){
    if(P.grnd && Math.abs(P.y + P.h - SH1_HEAD.y) < 1 && P.x > SH1_HEAD.x + 40 && P.x < SH1_HEAD.x + SH1_HEAD.w){
      L.wake = 1; J.t = 0; JELLY.away = true; P.vx = 0; P.runT = 0; P.dir = 1; SND.sfx('orb'); }
    return;
  }
  J.t++;
  if(L.wake === 1){                                  // rising off the pack, a loop round his head, out over the drop
    const pk = sh1Pack(), hd = sh1Head(), t = J.t;
    if(t < 24){ const u = ease(t / 24); J.x = pk.x + (hd.x - pk.x) * u; J.y = pk.y + (hd.y - pk.y) * u; }
    else if(t < 80){ const a = (t - 24) / 56 * Math.PI * 2; J.x = hd.x + Math.sin(a) * 18; J.y = hd.y - 2 + Math.sin(a * 2) * 4; }
    else { const u = ease((t - 80) / 40); J.x = hd.x + (SH1_HOVER.x - hd.x) * u; J.y = hd.y + (SH1_HOVER.y - hd.y) * u; }
    J.s = Math.min(1, t / 24);
    if(t >= 120){ L.wake = 2; J.t = 0; showToast('STEP OFF THE EDGE', 240); }
  } else if(L.wake === 2){                           // waiting; every few seconds, drifting back towards him and out
    const c = J.t % 300, k = c > 150 && c < 230 ? Math.sin((c - 150) / 80 * Math.PI) : 0, hd = sh1Head();
    J.x = SH1_HOVER.x + (hd.x - SH1_HOVER.x) * 0.55 * k; J.y = SH1_HOVER.y + (hd.y - SH1_HOVER.y) * 0.55 * k + Math.sin(frame * 0.08) * 2;
    if(!P.grnd && P.y + P.h > SH1_HEAD.y + 6){ L.wake = 3; J.t = 0; J.fx = J.x; J.fy = J.y; }
  } else if(L.wake === 3){                           // the swoop: she dives to him and opens over him
    const pk = sh1Pack(), u = ease(J.t / 10);
    J.x = J.fx + (pk.x - J.fx) * u; J.y = J.fy + (pk.y - 14 - J.fy) * u;
    if(P.grnd){ L.wake = 4; JELLY.away = false; L.noChute = false; }   // landed first (stepped off the back): she's simply back
    else if(J.t >= 10){ L.wake = 4; JELLY.away = false; L.noChute = false;
      P.chute = true; P.chuteT = 0; P.runT = 0; SND.sfx('chute'); if(JELLY.onOpen) JELLY.onOpen(); }
  }
}
function drawFreeJelly(J){
  const s = J.s ?? 1, x = Math.round(J.x), y = Math.round(J.y), beat = Math.sin(frame * 0.18);
  visGlow(x, y + 2, 8 + 7 * s, 0.22 + 0.06 * beat);
  drawCanopy(x, y - 4, Math.round(7 + 8 * s + beat), Math.round(3 + 4 * s - beat * 0.5), Math.round(2 + 5 * s), null);
}

// ── the creature, seen three times, nearer each time: a speck on a far sea stack (it lifts off as he wades in),
// overhead as he reaches the island, and close, on the lagoon rock (above)
function sh1Speck(li, i, x, foot, cv){
  const L = LEVEL; if(li !== 1 || i !== 2 || L.speck >= 80) return;
  if(!cv._apex){ const g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height).data; let best = {x: 0, y: cv.height};
    for(let yy = 0; yy < cv.height && best.y === cv.height; yy++) for(let xx = 0; xx < cv.width; xx++) if(d[(yy * cv.width + xx) * 4 + 3] > 0){ best = {x: xx, y: yy}; break; }
    cv._apex = best; }
  const t = L.speck, ax = x + cv._apex.x + Math.round(t * 0.7), ay = foot - cv.height + cv._apex.y - 1 - Math.round(t * 0.45);
  ctx.fillStyle = JELLY_COL[0];
  if(t === 0){ ctx.fillRect(ax, ay - 1, 1, 1); ctx.fillRect(ax - 1, ay, 2, 1); }                    // sitting
  else { ctx.fillRect(ax, ay, 1, 1); ctx.fillRect(ax - 1, ay - ((t >> 2) & 1), 1, 1); ctx.fillRect(ax + 1, ay - ((t >> 2) & 1), 1, 1); }   // flapping away
}
function drawFlyover(L){
  if(L.flyT <= 0 || L.flyT > 320) return;
  const t = L.flyT, x = L.flyX - t * 1.6, y = 268 + Math.sin(t * 0.05) * 4 - t * 0.08;
  drawBirdRows(((t >> 2) & 1) ? BIRD_DOWN : BIRD_UP, x, y, true);
}

// ── how it sounds (the sounds themselves: game/audio.js) ──
// where something is, as a pan (-1 left of the view, 1 right) and how loud (fading away off screen)
const sh1Pan = x => Math.max(-1, Math.min(1, ((x - camX) / VW) * 2 - 1));
const sh1Near = x => { const d = Math.max(0, camX - x, x - (camX + VW)); return Math.max(0, 1 - d / 320); };
// the creature's call: on screen, clear and close; off screen, a little quieter and echoing, as if from
// somewhere across the water (fading out altogether further off)
function birdCall(x, rate, v = 1){
  const seen = x > camX - 8 && x < camX + VW + 8, k = seen ? 1 : 0.7 * sh1Near(x); if(k <= 0) return;
  SND.sfx(Math.random() < 0.6 ? 'call' : 'call2', rate || 0.92 + Math.random() * 0.16, sh1Pan(x), v * k, seen ? 0 : 0.85);
}
// footsteps by what's underfoot: sand (the dunes, the sea floor's sandbars), stone, or a slosh in the water
function sh1Steps(L){
  if(!P.grnd || Math.abs(P.vx) < 0.3 || LEVEL.mural > 0 && !LEVEL.exit){ L.stepD = 6; return; }
  const wet = P.y + P.h > SH1_WATER + 2;
  L.stepD += Math.abs(P.vx); if(L.stepD < (wet ? 16 : P.crouch ? 13 : 10)) return; L.stepD = 0;
  if(wet){ SND.sfx('wade', 0, sh1Pan(P.x + 5) * 0.4); return; }
  const g = SH1.colliders.find(c => Math.abs(c.y - (P.y + P.h)) < 1.5 && P.x + P.w > c.x && P.x < c.x + c.w);
  const soft = g && (g.mat === 'dune' || g.mat === 'sand');
  SND.sfx(soft ? 'sand' : 'stone', 0, sh1Pan(P.x + 5) * 0.4, P.crouch ? 0.6 : 1);
}
// water lapping at stone: louder the nearer he is to rock standing in the water, from its side
const SH1_LAPS = [810, 950, 2180, 2236, 2300, 2324, 2444, 2504, 2560];
function sh1Lap(){
  if(frame % 10) return; let v = 0, pan = 0; const x = P.x + 5;
  for(const ex of SH1_LAPS){ const k = Math.max(0, 1 - Math.abs(ex - x) / 200) ** 2; if(k > v){ v = k; pan = (ex - x) / 160; } }
  SND.lap(v, pan);
}
// the mural: each ingredient glints as it flashes, in its own pitch; a shower while all are lit; slower, falling
// glints as they drain. Each glint shows as a twinkle on the carving
const MURAL_PITCH = [1, 1.122, 1.26, 1.498, 1.682];
const MURAL_SPOTS = [[-26, -12], [0, -16], [26, -12], [-26, 12], [0, 18], [26, 12]];
function muralGlint(L, i, rate, v){
  const [dx, dy] = MURAL_SPOTS[i], M = SH1_MURAL;
  L.sparks.push({x: Math.round(M.x + M.w / 2 + dx + (Math.random() - 0.5) * 6), y: Math.round(M.y + M.h / 2 + dy + (Math.random() - 0.5) * 6), t: 0});
  SND.sfx('glint', rate, sh1Pan(M.x + M.w / 2 + dx) * 0.6, v);
}
function muralSounds(L, m){
  if(m === 2) SND.sfx('chime', 0.75, 0, 0.8);                              // she lights
  for(let i = 0; i < 5; i++){ const st = 70 + i * 14;
    if(m === st) muralGlint(L, i, MURAL_PITCH[i], 1);
    else if(m > st && m < st + 28 && (m - st) % 8 === 0) muralGlint(L, i, MURAL_PITCH[i] * 2, 0.35); }
  if(m > 140 && m < 170 && m % 3 === 0 && Math.random() < 0.6){ const i = Math.floor(Math.random() * 5);     // all lit: a shower
    muralGlint(L, i, MURAL_PITCH[i] * (Math.random() < 0.5 ? 1 : 2), 0.5); }
  if(m >= 170 && m < 210 && (m - 170) % 8 === 0){ const k = (m - 170) / 8; muralGlint(L, 4 - k, MURAL_PITCH[4 - k] * 0.5, 0.5 - k * 0.08); }   // draining, falling
}
function drawSparks(L){                              // diamond twinkles: a four-pointed star, shrinking away
  L.sparks = L.sparks.filter(q => q.t++ < 16);
  for(const q of L.sparks){ const r = q.t < 4 ? 2 : q.t < 10 ? 1 : 0, c = q.t < 6 ? '#ffffff' : '#c8f4ff';
    plot(q.x, q.y, c); for(let k = 1; k <= r; k++){ plot(q.x - k, q.y, c); plot(q.x + k, q.y, c); plot(q.x, q.y - k, c); plot(q.x, q.y + k, c); } }
}

const PLAY_LANDING = {
  start(L){
    L.shoals = [newShoal(1360, 1560, 8, 2),          // FISH
                newShoal(2050, 2400, 10, 3, 40)];    // the lagoon: relentless (back soon after each shove), so wading never gets across
    L.reunited = false;
    L.door = {reach: 0, open: 0}; L.mural = 0; L.ping = 0; L.bird = {mode: 'sit', t: 0};
    L.stepD = 6; L.sparks = []; L.callT = 240;
    L.lit = 0; L.showLit = 0; L.fade = 0; L.outs = []; L.reach = {i: -1, t: 0}; L.solved = false; L.seal = 0; L.top = false; L.shake = 0;
    SH1_SEAL.x = SH1_LIP.x - 20; SH1_SEAL.w = 20;
    L.wake = 0; L.jelly = {x: 0, y: 0, t: 0, s: 0}; JELLY.away = false; L.speck = 0; L.flyT = 0; L.flyX = 0;
    SH1_DOOR.y = 240; SH1_DOOR.h = 60; SH1_WALL.y = 240; SH1_WALL.h = 60; L.exit = false; L.camBase = null;
    L.noChute = true;                                // she sleeps on his back until she wakes on the headland and catches him
    JELLY.onOpen = () => { if(LEVEL === SH1) L.reunited = true; };
  },
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy, sh1Speck),
  hideHUD: () => true,
  guideNext(){                                       // stuck at the puzzle: the next stone, then the gap
    const L = LEVEL;
    if(!L.solved && GUIDE.best > SH1_VIEW.x - 20) return SH1_STONE_GUIDES[L.lit];
    if(L.solved && !L.top) return SH1_GAP_GUIDE;
    return undefined;
  },
  hold(){                                            // the mural scene: he stands still while it plays (until the wall is down)
    return (LEVEL.mural > 0 && !LEVEL.exit) || LEVEL.wake === 1;   // (and while Jelly wakes)
  },
  tick(){
    const L = LEVEL;
    if(L.wake === 1) updateJellyWake(L);               // the waking plays while he's held
    if(L.mural > 0 && !gameover){
      L.mural++;
      const m = L.mural;
      if(m === 2) P.vx = 0;
      muralSounds(L, m);
      if(m === 225){ L.ping = 1; SND.sfx('ping'); }
      if(m === SH1_SINK[0]) SND.sfx('grind', 0.7);
      if(L.ping > 0) L.ping++;
      // the back wall: a rumble, then it sinks into the floor, shaking, throwing up grit
      if(m >= SH1_SHAKE[0] && m < SH1_SHAKE[1]){
        if(L.camBase === null) L.camBase = [camX, camY];
        const a = m < SH1_SINK[0] ? 0.6 : 1.4;
        camX = L.camBase[0] + Math.round((Math.random() - 0.5) * 2 * a); camY = L.camBase[1] + Math.round((Math.random() - 0.5) * 2 * a);
        if(m % 18 === 0) SND.sfx('land', 0.7);
      } else if(m === SH1_SHAKE[1]){ camX = L.camBase[0]; camY = L.camBase[1]; }
      if(m >= SH1_SINK[0] && SH1_WALL.h > 0){
        const sunk = Math.min(60, (m - SH1_SINK[0]) * 60 / (SH1_SINK[1] - SH1_SINK[0]));
        SH1_WALL.y = 240 + sunk; SH1_WALL.h = 60 - sunk;
        if(m % 3 === 0) burst(SH1_WALL.x + 2 + Math.random() * 12, 299, Math.random() < 0.5 ? '#8a7c6a' : '#c2b49c', 1);
      }
      if(m === SH1_SINK[1] + 10){ L.exit = true; P.dir = 1; }
      // then he walks out through the gap, into the daylight
      if(L.exit){ for(const k in K) K[k] = false; K.ArrowRight = true; P.runT = 0;
        if(P.x > SH1_OUT){ gameover = true; win = true; overAt = frame; K.ArrowRight = false; SND.sfx('win'); } }
    }
  },
  update(){
    const L = LEVEL;
    for(const S of L.shoals) updateShoal(S);
    updateBird(L.bird, L);
    updateStones(L);
    updateSeal(L);
    if(!L.top && P.grnd && P.y + P.h <= SH1_CRAG.y + 1) L.top = true;
    if(L.shake > 0){ L.shake--; camX += Math.round((Math.random() - 0.5) * 2); camY += Math.round((Math.random() - 0.5) * 2); }
    sh1Steps(L); sh1Lap();
    if(L.bird.mode === 'sit' && --L.callT <= 0){ L.callT = 360 + Math.random() * 420; birdCall(BIRD_PERCH.x, 0, 0.8); }   // now and then, from its rock
    if(L.wake !== 1) updateJellyWake(L);
    if(L.speck === 0 && P.x > 520){ L.speck = 1; SND.sfx('call2', 1.1, 0.6, 0.3, 0.9); }   // far off, as it lifts: echoing
    else if(L.speck > 0 && L.speck < 80) L.speck++;
    if(L.flyT === 0 && P.grnd && P.x > SH1_ISLAND.x0 && P.x < SH1_ISLAND.x1 && P.y + P.h <= SH1_ISLAND.y + 1){ L.flyT = 1; L.flyX = camX + VW + 16; SND.sfx('call', 1, 0.8, 0.6, 0.6); }   // from just off screen, coming in
    else if(L.flyT > 0 && L.flyT <= 320) L.flyT++;
    // the door: near it on the ground, she reaches out; then it slides up into the rock
    const D = L.door;
    if(D.reach === 0 && P.grnd && P.x + P.w > SH1_DOOR.x - 30){ D.reach = 0.001; P.vx = 0; }
    if(D.reach > 0 && D.reach < 1){ D.reach = Math.min(1, D.reach + 0.025); if(D.reach >= 1) SND.sfx('hum'); }
    if(D.reach >= 1 && SH1_DOOR.h > 0){ D.open++; if(D.open > 20){ SH1_DOOR.h = Math.max(0, SH1_DOOR.h - 1.5); } }
    // the mural: inside the chamber, walk up to it
    if(L.mural === 0 && SH1_DOOR.h <= 0 && P.x > SH1_MURAL.x - 6){ L.mural = 1; }
  },
  drawWorld(){
    const L = LEVEL;
    drawKestrel();
    for(const S of L.shoals) drawShoal(S);
    drawStones(L);
    drawSeal(L);
    drawBird(L.bird);
    drawFlyover(L);
    drawSparks(L);
    drawDoor(L);
    drawMural(L.mural);
    drawWall();
  },
  drawWorldFront(){
    const L = LEVEL;
    if(L.wake >= 1 && L.wake <= 3) drawFreeJelly(L.jelly);
    for(const h of SH1.hides) drawWeed(h);
    drawReach(L);
    if(L.door.reach > 0 && (L.door.reach < 1 || L.door.open < 40)) drawTentacle(SH1_DOOR.x + 6, SH1_DOOR.y + SH1_DOOR.h - 32, L.door.reach);
    if(L.mural > 30 && L.mural < 100) drawTentacle(SH1_MURAL.x + SH1_MURAL.w / 2, SH1_MURAL.y + SH1_MURAL.h / 2, Math.min(1, (L.mural - 30) / 40));
  },
  drawOverlay(){
    const L = LEVEL;
    if(L.ping > 0){                                  // the sonar's ping, rippling out from him
      const sx = P.x + 5 - camX, sy = P.y + 8 - camY;
      for(const off of [0, 25, 50]){
        const r = (L.ping - off) * 2.2; if(r <= 0 || r > 260) continue;
        ctx.strokeStyle = `rgba(120,255,200,${Math.max(0, 1 - r / 260).toFixed(2)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(Math.round(sx), Math.round(sy), r, 0, 7); ctx.stroke();
      }
    }
  },
  endDelay: () => 30,
};
SH1.play = PLAY_LANDING;

// its end: the sonar has found two places (the map that will show them is still to come)
function drawLandingEnd(t){
  ctx.fillStyle = 'rgba(2,10,14,0.88)'; ctx.fillRect(40, 56, VW - 80, 84);
  ctx.fillStyle = '#4ae0c4'; ctx.fillRect(40, 56, VW - 80, 1); ctx.fillRect(40, 139, VW - 80, 1);
  pxc('THE SONAR HAS FOUND TWO PLACES', 68, '#8affe8');
  pxc('THE SHALLOWS', 86, '#ffd84a');
  pxc('THE REEF', 98, '#ff9ad8');
  pxc('THE MAP IS STILL TO COME', 116, '#4a6a78');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 128, '#6a7498');
}
