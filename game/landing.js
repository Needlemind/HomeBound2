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
SH1.water = SH1_WATER; SH1.bed = SH1_BED;
SH1.waterX = [480, 2560];                            // from where the dunes meet the water to the shore rock
SH1.waterLook = {deep:'#3a9ccc', tint:'rgba(70,190,220,0.30)', surf:['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH1.dust = '#e0c070';                                // sand kicked up when he runs
SH1.noExit = true;                                   // it ends when he walks out past the mural, not at a post

const sh1Solid = kitSolid, sh1Pillar = kitPillar;     // (game/kit.js: the parts every level shares)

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
// the gap, sealed (game/kit.js, newSeal), and the three stones that open it, in order: far, low, high
const SH1_STONES = [{x:2196, y:326}, {x:1896, y:306}, {x:1952, y:184}];   // x their middle, y the ground they stand on
const SH1_PZ = newSeal(SH1, {stones: SH1_STONES, seal: {x:1880, y:118, w:20, h:12},
  onSolved: () => { LEVEL.shake = 40; },
  onWrong: () => { if(VIS.spots[0]) VIS.spots[0].seen = false; }});     // the view from the top step can be watched again
const SH1_SEAL = SH1_PZ.seal;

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
// a sea stack further out: the glide from the crag's top passes over it, but a glide from anywhere lower (the
// slabs under the lip) runs into it and drops into the shoal. Too far to jump to from the lagoon rock, and
// solid down to the sea floor (an undercut let him wade under it, past the shoal). So only the top reaches the
// arch: the puzzle can't be flown round (tests/reach.js checks it)
const SH1_STACK = {x:2300, y:276, w:24, h:84};
sh1Solid(SH1_STACK.x, SH1_STACK.y, SH1_STACK.w, SH1_STACK.h, 'rock');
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
// the bonus door (DESIGN.md section 10): in the calm water behind the sea stack, at the foot of a split rock,
// half under the sea, its light seeping up the crack. Seen in the vista, glided over on the way to the arch, a
// short wade back from the weed. It opens after the story, to all her powers; behind it, the bonus area
const SH1_FISSURE = {x:2340, y:300, w:56, h:62};
const SH1_BONUS = newBonusDoor({x:2358, y:330, w:20, h:30, needs: ['chute', 'sting', 'breath', 'swing', 'climb']});
SH1.backs = [{x:1676, y:150, w:200, h:190}, {x:2296, y:290, w:32, h:72}, SH1_FISSURE, {x:2426, y:140, w:100, h:222}, {x:2552 + SH1_X, y:240, w:112, h:60}];

SH1.colliders = [...SH1.solids, ...SH1.plats];
SH1.spawn = {x:200, y:SH1_BEACH(205) - STAND_H};

// ── how it looks: game/shallows-art.js (shared by the Shallows' levels) ──

// ── the Kestrel on the beach (game/kestrel.js), her struts on the flat sand, nose to the sea ──
function drawKestrel(){ ctx.drawImage(KESTREL, 36, 300 - SHIP_H); }   // all of her in the opening view

// ── the creature (game/creature.js) on the lagoon rock. In the vista on the top step it shows him the stones:
// lights them one by one, the seal opens for it, it flies up through and round, the seal closes, the stones go
// out, and it comes back to its rock
const SH1_BIRD = newCreature({perch: {x: SH1_ISLE.x + 30, y: SH1_ISLE.y}, seal: SH1_PZ, vista: 0, show: {
  path: [[0, 2210, 326], [26, 2210, 326], [40, 2196, 312], [72, 2140, 286], [160, 1896, 294], [200, 1918, 232],
         [240, 1952, 172], [268, 1890, 150], [300, 1890, 112], [330, 1892, 88], [370, 1964, 72], [460, 2130, 210], [520, 2210, 326]],
  light: [40, 160, 240], open: [250, 280], close: [360, 390], fade: [400, 440], end: 520}});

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
   look: () => { const q = creatureAt(SH1_BIRD);                        // between him and it, mostly it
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

// ── how it sounds (the sounds: game/audio.js; footsteps and lapping: game/kit.js) ──
const SH1_LAPS = [810, 950, 2180, 2236, 2300, 2324, 2444, 2504, 2560];   // the edges of rock standing in the water
// the mural: each ingredient glints as it flashes, in its own pitch; a shower while all are lit; slower, falling
// glints as they drain. Each glint shows as a twinkle on the carving
const MURAL_PITCH = [1, 1.122, 1.26, 1.498, 1.682];
const MURAL_SPOTS = [[-26, -12], [0, -16], [26, -12], [-26, 12], [0, 18], [26, 12]];
function muralGlint(L, i, rate, v){
  const [dx, dy] = MURAL_SPOTS[i], M = SH1_MURAL;
  L.sparks.push({x: Math.round(M.x + M.w / 2 + dx + (Math.random() - 0.5) * 6), y: Math.round(M.y + M.h / 2 + dy + (Math.random() - 0.5) * 6), t: 0});
  SND.sfx('glint', rate, kitPan(M.x + M.w / 2 + dx) * 0.6, v);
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

// the crack down the split rock to the bonus door, its edges catching the light from below
const SH1_CRACK = (() => { const R = rng(41), pts = []; let x = SH1_FISSURE.x + 30;
  for(let y = SH1_FISSURE.y + 2; y < SH1_BONUS.y - 1; y++){ x += R() < 0.3 ? (R() < 0.5 ? -1 : 1) : 0; pts.push([x, y]); } return pts; })();
function drawFissure(){
  const n = SH1_CRACK.length, pulse = 0.5 + 0.5 * Math.sin(frame * 0.05);
  SH1_CRACK.forEach(([x, y], i) => { const u = i / n;
    ctx.fillStyle = '#16141a'; ctx.fillRect(x - (u > 0.5 ? 1 : 0), y, u > 0.5 ? 3 : 2, 1);
    ctx.fillStyle = `rgba(120,255,220,${(u * u * (0.35 + 0.25 * pulse)).toFixed(2)})`; ctx.fillRect(x, y, 1, 1); });
}
const PLAY_LANDING = {
  start(L){
    L.shoals = [newShoal(1360, 1560, 8, 2),          // FISH
                newShoal(2050, 2280, 10, 3, 40)];    // the lagoon: relentless (back soon after each shove), so wading never gets
                                                     // across; it ends at the sea stack (solid to the floor): beyond is calm
    L.reunited = false;
    L.door = {reach: 0, open: 0}; L.mural = 0; L.ping = 0; creatureReset(SH1_BIRD); bonusReset(SH1_BONUS); JELLY.grey = false;
    L.steps = {d: 6}; L.sparks = [];
    sealReset(SH1_PZ); L.top = false; L.shake = 0;
    L.wake = 0; L.jelly = {x: 0, y: 0, t: 0, s: 0}; JELLY.away = false; L.speck = 0; L.flyT = 0; L.flyX = 0;
    SH1_DOOR.y = 240; SH1_DOOR.h = 60; SH1_WALL.y = 240; SH1_WALL.h = 60; L.exit = false; L.camBase = null;
    L.noChute = true;                                // she sleeps on his back until she wakes on the headland and catches him
    JELLY.onOpen = () => { if(LEVEL === SH1) L.reunited = true; };
  },
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy, sh1Speck),
  hideHUD: () => true,
  guideNext(){                                       // stuck at the puzzle: the next stone, then the gap
    const L = LEVEL;
    if(!SH1_PZ.solved && GUIDE.best > SH1_VIEW.x - 20) return SH1_STONE_GUIDES[SH1_PZ.lit];
    if(SH1_PZ.solved && !L.top) return SH1_GAP_GUIDE;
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
    updateCreature(SH1_BIRD);
    updateStones(SH1_PZ);
    updateSeal(SH1_PZ);
    updateBonusDoor(SH1_BONUS);
    if(!L.top && P.grnd && P.y + P.h <= SH1_CRAG.y + 1) L.top = true;
    if(L.shake > 0){ L.shake--; camX += Math.round((Math.random() - 0.5) * 2); camY += Math.round((Math.random() - 0.5) * 2); }
    kitSteps(L.steps, L.mural > 0 && !L.exit); kitLap(SH1_LAPS);
    creatureIdle(SH1_BIRD);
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
    drawFissure();
    drawBonusDoor(SH1_BONUS);
    for(const S of L.shoals) drawShoal(S);
    drawStones(SH1_PZ);
    drawSeal(SH1_PZ);
    drawCreature(SH1_BIRD);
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
    drawReach(SH1_PZ);
    drawBonusReach(SH1_BONUS);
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

// what the reach checker (tests/reach.js) should find: with the seal shut, the crag's top, the arch and the
// shore are out of reach (no bypass); open, all of them; and nowhere to get stuck
SH1.reach = {
  prepare(L){ L.wake = 4; L.noChute = false; JELLY.away = false; },   // Jelly awake and with him, as mid-play
  goals: [{name: 'the top of the crag', x0: 1700, x1: 2010, y: 118},
          {name: 'the weed at the arch', x0: 2412, x1: 2444, y: 360},
          {name: 'beside the bonus door', x0: 2342, x1: 2394, y: 360},
          {name: 'out on the shore', x0: 2560, x1: 2620, y: 300}],
  states: [
    {name: 'the seal shut', set(){}, expect: {'the top of the crag': false, 'the weed at the arch': false, 'beside the bonus door': false, 'out on the shore': false}},
    {name: 'the seal open', set(){ SH1_PZ.solved = true; SH1_PZ.open = 1; }, expect: {'the top of the crag': true, 'the weed at the arch': true, 'beside the bonus door': true, 'out on the shore': true}},
  ],
};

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
