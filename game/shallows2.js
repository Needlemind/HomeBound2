// ═══ The Shallows, level 2: the stacks (a blockout: the shapes and the play; the look comes later) ═══
// DESIGN.md, section 8. The water is deeper (to his chest), and the level is about trust in the chute:
//   1 THE DOOR   an alien door straight away, and a struggle: Jelly reaches and it lifts, straining, then slams
//                down before he can go. She drains to grey, her tentacle hangs, nothing happens; he turns to look
//                at her. Her colour comes back, she reaches again, and it opens
//   2 THE CLIMBS columns rising and falling in a slow wave, lit from within, up to a tall pillar; then slabs up
//                to a taller one. Each ends in a long glide over fish
//   3 THE SEESAW two gates, linked: whenever one opens, the other shuts, and every stone flips them both. The
//                high gate (on the far shore, where the last glide lands) stands open; the low gate (the way to
//                the tall pillar) is shut. Flip at the first stone: the low opens, the high grinds shut, in plain
//                sight. Through, up the pillar, and the way ahead is shut. The second stone, on top, flips them
//                again: the low shuts behind him, the high opens ahead. Glide
//   4 THE CONCH  on the far shore, the thing they came for, glowing. Jelly reaches for it; the last watcher
//                drops off its rock and takes it. Not a theft: the planet's creatures guide him (DESIGN.md)
//   5 THE CHASE  it waits ahead, the conch in its feet, where he can see it; when he catches up it goes on. A
//                glide over water to a stack, the moving columns again (alternate ones rising as the next sink), a
//                tall stack, a glide down to the last shore; there it goes for good, and he runs after it, off
//                stage right, by himself (the keys let go: the level is over)
// Watchers (game/creature.js, newWatcher) sit on far rock all the way: the planet, watching him. Three here.
//
// The rule for anything in the water (as the landing): from the sea floor he jumps 42px, so a top more than
// ~38px above the floor is a wall; every stretch of water has a way out (a low slab, a slope, a step).

const SH2 = newLevel(3300, 400, {x: 3260, y: 300});
LEVEL = SH2;
SH2.noExit = true;                                   // it ends when he runs off right, after the bird, not at a post
const SH2_WATER = 349, SH2_BED = 366;                // the surface, and the sea floor: chest-deep on Barnes
SH2.water = SH2_WATER; SH2.bed = SH2_BED;
SH2.waterX = [330, 2950];                            // (under the far shore too: its gaps are water)
SH2.waterLook = {deep: '#3592c4', tint: 'rgba(60,170,210,0.34)', surf: ['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH2.dust = '#e0c070';

// ACT 1, THE DOOR: the shore rock he arrives on, a wall of rock with the door in its foot, then a step down
// into the water
kitSolid(0, 300, 330, 100, 'rock');
kitSolid(250, 150, 50, 90, 'rock');                 // over the door: no way over it
const SH2_DOOR = {x: 268, y: 240, w: 12, h: 60, t: 'g', mat: 'door'};
SH2.solids.push(SH2_DOOR);
kitSolid(330, 330, 30, 36, 'stone');                // a step down, to the columns
kitSolid(330, SH2_BED, 1910, 34, 'sand');            // the sea floor

// ACT 2, THE CLIMBS. First, columns: eight of them shoulder to shoulder from the step to the tall pillar,
// stepping up, each rising and falling, a slow wave rolling along them; teal light streaks in them as they move.
// No water between them, so nowhere to be caught: a fall is onto a lower column. Drawn live (mat 'live')
const SH2_COLS = [...Array(8).keys()].map(i => ({x: 360 + i * 30, w: 30, base: 330 - i * 14, y: 330 - i * 14,
  h: 40, t: 'g', mat: 'live', i}));
const SH2_COL_AMP = 18, SH2_COL_SPD = 0.03;
// three more in the chase, between the stacks: neighbours half a wave apart (one rises as the next sinks)
[[2740, 304, 0], [2770, 284, 4], [2800, 266, 8]].forEach(([x, base, i]) => SH2_COLS.push({x, w: 30, base, y: base, h: 40, t: 'g', mat: 'live', i}));
SH2_COLS.forEach(c => SH2.solids.push(c));
const SH2_P1 = {x: 600, y: 220, w: 36};             // the first tall pillar
kitPillar(SH2_P1.x, SH2_P1.y, SH2_P1.w, 'rock');
const SH2_E = {x: 780, y: 300, w: 60};              // where the first glide comes down
kitPillar(SH2_E.x, SH2_E.y, SH2_E.w, 'rock');
plat(744, 330, 30);                                 // out of the water, onto it, if he falls short
// the second climb, steeper, to a taller pillar, and a longer glide to the island
[[860, 276, 30], [906, 250, 30], [952, 224, 30], [998, 198, 30]].forEach(([x, y, w]) => plat(x, y, w));
plat(872, 330, 28);                                 // out of the water, under the climb
const SH2_P2 = {x: 1044, y: 172, w: 40};
kitPillar(SH2_P2.x, SH2_P2.y, SH2_P2.w, 'rock');
const SH2_ISLAND = shDune(SH2, [[1360, 366], [1400, 321], [1410, 320], [1600, 320]]);   // running on into the bench rock
SH2.hides = [{x: 690, y: 330, w: 26, h: 36}, {x: 1236, y: 330, w: 28, h: 36}];

// ACT 3, THE SEESAW. The bench (from the island), the first stone; the low gate in a passage under an overhang;
// the tall pillar, slabs up its side, the second stone on top; across the water, the far shore and the high gate
kitPillar(1590, 320, 370, 'rock');                  // the bench
kitSolid(1760, 190, 150, 106, 'rock');              // the overhang: the passage under it is just his height
const SH2_T = {x: 1960, y: 150, w: 40};             // the tall pillar
kitPillar(SH2_T.x, SH2_T.y, SH2_T.w, 'rock');
[294, 268, 242, 216, 190, 164].forEach(y => plat(1916, y, 40));          // up its near side
[336, 310, 284, 258, 232, 206].forEach(y => plat(2004, y, 30));          // and its far side, out of the water (the top
                                                    // rung well below the pillar's: walking off, he glides over it)
const SH2_FAR = {x: 2240, y: 262};
kitSolid(SH2_FAR.x, SH2_FAR.y, 320, 138, 'rock');   // the far shore, where the conch lies

// ACT 5, THE CHASE. Water again; a stack; columns; a tall stack; water; the last shore, and off the edge
kitSolid(2560, SH2_BED, 740, 34, 'sand');           // the sea floor
kitSolid(2650, 336, 30, 30, 'stone');               // out of the water, onto the stack
const SH2_S1 = {x: 2680, y: 318, w: 60};            // the stack: the glide off the far shore comes down on it
kitPillar(SH2_S1.x, SH2_S1.y, SH2_S1.w, 'rock');
const SH2_S2 = {x: 2830, y: 236, w: 40};            // the tall stack, past the columns
kitPillar(SH2_S2.x, SH2_S2.y, SH2_S2.w, 'rock');
kitSolid(2924, 336, 26, 30, 'stone');               // out of the water, onto the last shore
const SH2_END = {x: 2950, y: 300};
kitSolid(SH2_END.x, SH2_END.y, 350, 100, 'rock');   // the last shore, to the edge
const SH2_PZ = newSeesaw(SH2, {
  gates: [{x: 1800, y: 296, w: 10, h: 24},          // 0, the low gate: the passage to the pillar
          {x: 2240, y: 180, w: 10, h: 82}],         // 1, the high gate: on the far shore's lip, where the glide lands
  stones: [{x: 1660, y: 320}, {x: 1984, y: 150}],
  open: 1,                                          // as he finds it: the high gate open (inviting), the low shut
  onFlip(open){ const L = LEVEL;                    // the high gate moving, shown: the first time it shuts (at the
    if(L.shown[open]) return; L.shown[open] = true;   // first stone) and the first time it opens (on the pillar)
    const g = SH2_PZ.gates[1]; if(g.x < camX + 60 || g.x + g.w > camX + VW - 60) { L.pan = {x: g.x, y: g.y + g.h / 2, t: 0}; SH2_PZ.wait = 40; } }});   // the gates wait for the camera

SH2.backs = [{x: 230, y: 130, w: 90, h: 170},       // the door's rock
  {x: 700, y: 190, w: 22, h: 176},                  // far rock for the watchers
  {x: 1250, y: 200, w: 24, h: 166},
  {x: 1740, y: 170, w: 190, h: 150},                // the overhang's mass
  {x: 2290, y: 196, w: 28, h: 66}];
const SH2_WATCHERS = [newWatcher({x: 711, y: 190}), newWatcher({x: 1262, y: 200}), newWatcher({x: 2304, y: 196})];

// Jelly's eggs (game/kit.js; DESIGN.md): one, on top of the overhang, a step left off the slabs up the tall pillar
// (seen only by looking back)
SH2.eggs = newEggs('sh2', [{x: 1776, y: 190}]);
SH2.colliders = [...SH2.solids, ...SH2.plats];
SH2.spawn = {x: 60, y: 300 - STAND_H};

SH2.hints = [];
SH2.guides = [
  {x: 560, y: 222},            // the top of the first climb
  {x: 800, y: 278},            // where the glide comes down
  {x: 1010, y: 176},           // the top of the second climb
  {x: 1480, y: 298},           // the island
  {x: 1660, y: 298},           // the first stone (then PLAY_SH2.guideNext)
  {x: 2400, y: 240},           // the far shore
  {x: 2710, y: 296},           // the stack, in the chase
  {x: 2850, y: 214},           // the tall stack
  {x: 3000, y: 278},           // the last shore
];

// ── the door: she reaches, and flickers (grey, back, grey longer); he turns to look at her; then it opens ──
// ── the columns: where each top is (a wave rolling along them), and carrying him when he stands on one ──
const sh2ColTop = (c, t) => c.base + Math.sin(c.i * 0.8 - t * SH2_COL_SPD) * SH2_COL_AMP;
function updateColumns(L){
  const t = L.colT = L.frozenCols ? 0 : (L.colT || 0) + 1, feet = P.y + P.h;
  const over = c => P.x + P.w > c.x + 1 && P.x < c.x + c.w - 1;
  const was = SH2_COLS.filter(over), onOne = P.grnd && was.some(c => Math.abs(c.y - feet) < 1.5);
  for(const c of SH2_COLS){ c.dy = Math.round(sh2ColTop(c, t)) - c.y; c.y += c.dy; c.h = SH2_BED - c.y + 2; }
  if(!was.length) return;
  const top = Math.min(...was.map(c => c.y));
  const still = SH2.colliders.some(c => !SH2_COLS.includes(c) && Math.abs(c.y - feet) < 1.5 && P.x + P.w > c.x && P.x < c.x + c.w);
  if((top < feet && (onOne || was.some(c => c.y - c.dy >= feet - 1))) || (onOne && top > feet && !still)){
    P.y = top - P.h; P.vy = 0; P.grnd = true; P.leaveB = top; }       // lifted, or carried down: he rides it
}
const SH2_COL_IMG = (() => { const W = 30, H = 140, T = new Pix(W, H), N = noise2(23, 256);
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){
    let t = shStoneTone(x, y + 3, {y: 0}, N); if(x < 2) t += 0.12; else if(x > W - 3) t -= 0.16;
    T.set(x, y, shBand(SH_MAT.stone, t)); }
  for(let x = 1; x < W - 1; x++) T.set(x, 0, SH_MAT.stone[6]);
  return T.done(); })();
function drawColumns(L){
  for(const c of SH2_COLS){
    const h = Math.min(140, SH2_BED - c.y + 2), mv = Math.abs(c.dy || 0);
    ctx.drawImage(SH2_COL_IMG, 0, 0, c.w, h, c.x, c.y, c.w, h);
    ctx.fillStyle = '#2e2c36'; ctx.fillRect(c.x + c.w - 1, c.y, 1, h);              // the seam with the next
    for(const sx of [7, 19]){                                                     // the streaks: light running in them
      const dir = c.dy < 0 ? 1 : -1;
      for(let y = 3; y < h; y++){
        const u = Math.sin((y * 0.22) + dir * frame * 0.18 + c.i + sx);
        const a = (u > 0.55 ? (u - 0.55) * 2.2 : 0) * (0.35 + 0.65 * Math.min(1, mv)) + 0.12;
        ctx.fillStyle = `rgba(110,255,220,${Math.min(0.95, a).toFixed(2)})`; ctx.fillRect(c.x + sx + (y >> 4 & 1), c.y + y, 1, 1);
      }
    }
    ctx.fillStyle = 'rgba(140,255,225,0.55)'; ctx.fillRect(c.x + 2, c.y + 1, c.w - 4, 1);   // a lit lip
    visGlow(c.x + c.w / 2, c.y + 4, 12, 0.10 + 0.08 * Math.min(1, mv), JELLY_COL[1]);
  }
}

// ── the door, a struggle: she reaches (teal) and it lifts, straining, then slams down before he can go; she
// drains to grey and her tentacle hangs, and nothing happens (he turns to look at her); her colour comes back,
// she reaches again, and it opens. Frames after her tentacle first touches it
const SH2_D = {lift: [1, 30], slam: 34, droop: [40, 50], grey: [50, 132], flutter: [56, 61], look: [70, 118],
  back: [132, 150], open: 150, free: 186};
const SH2_FREE = SH2_D.free;
const sh2Grey = t => t >= SH2_D.grey[0] && t < SH2_D.grey[1] && !(t >= SH2_D.flutter[0] && t < SH2_D.flutter[1]);
function sh2Tent(t){                                 // her tentacle: how far out, and how it hangs (arc < 0: limp)
  if(t < SH2_D.droop[0]) return [1, 10];
  if(t < SH2_D.droop[1]) { const u = (t - SH2_D.droop[0]) / 10; return [1 - 0.25 * u, 10 - 16 * u]; }
  if(t < SH2_D.back[0]) return [0.75, -6 + Math.sin(t * 0.08)];
  if(t < SH2_D.back[1]) { const u = (t - SH2_D.back[0]) / 18; return [0.75 + 0.25 * u, -6 + 16 * u]; }
  return [1, 10];
}
function drawDoor2(){
  const D = SH2_DOOR; if(D.h <= 0) return;
  ctx.fillStyle = '#1a2a34'; ctx.fillRect(D.x, D.y, D.w, D.h);
  ctx.fillStyle = '#2e5a66'; ctx.fillRect(D.x + 1, D.y, 2, D.h);
  const t = LEVEL.door.t, lit = (t >= SH2_D.lift[0] && t < SH2_D.slam) ? (t >> 1) & 1 : t >= SH2_D.open;
  for(let y = D.y + 6; y < D.y + D.h; y += 10){ ctx.fillStyle = lit ? 'rgba(120,255,230,0.9)' : '#3a7a84'; ctx.fillRect(D.x + 3, y, 6, 2); }
  ctx.fillStyle = lit || (frame >> 4) & 1 ? '#8affe8' : '#3a7a84'; ctx.fillRect(D.x + 4, D.y + D.h - 34, 4, 4);
}

// THE CONCH: the scene (frames, held): she reaches; the watcher lifts, swoops, takes it, and is gone right
const SH2_CONCH = {x: 2470, y: 262};
const SH2_E2 = {at: 2400, reach: [1, 46], lift: 18, grab: 74, land: 112, end: 146};
const SH2_PERCH = [{x: 2550, y: 262}, {x: 2724, y: 318}, {x: 2852, y: 236}, {x: 3110, y: 300}];   // where it waits, in turn: first at the lip,
                                                    // where he must jump, then on each place he's to reach next
const SH2_FLY = 54;                                  // frames from perch to perch
const sh2Bez = (a, c, b, u) => ({x: (1-u)*(1-u)*a.x + 2*(1-u)*u*c.x + u*u*b.x, y: (1-u)*(1-u)*a.y + 2*(1-u)*u*c.y + u*u*b.y});
function sh2BirdAt(t){                               // where the bird is, t frames into the scene (null: not flying)
  const W = SH2_WATCHERS[2], from = {x: W.x, y: W.y - 8}, C = {x: SH2_CONCH.x, y: SH2_CONCH.y - 9};
  if(t < SH2_E2.lift) return null;
  if(t < SH2_E2.grab) return sh2Bez(from, {x: 2440, y: 120}, C, ease((t - SH2_E2.lift) / (SH2_E2.grab - SH2_E2.lift)));
  const Pc = SH2_PERCH[0], u = Math.min(1, (t - SH2_E2.grab) / (SH2_E2.land - SH2_E2.grab));   // away: low, then up and over
  return u >= 1 ? null : sh2Bez(C, {x: 2505, y: 205}, {x: Pc.x, y: Pc.y - 8}, ease(u));             // to its first perch
}
// the chase: it waits on a perch until he reaches the one before it (or, at the last, the last shore), then goes on
function sh2Flight(a, b, t){ const k = ease(t / SH2_FLY), m = {x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 70};
  return sh2Bez({x: a.x, y: a.y - 8}, m, {x: b.x, y: b.y - 8}, k); }
const sh2On = (o) => P.grnd && Math.abs(P.y + P.h - o.y) < 1.5 && P.x + P.w > o.x && P.x < o.x + (o.w || 400);
function updateBird(L){
  const B = L.bird; if(!B) return;
  if(B.fly){ if(++B.fly.t >= (B.fly.to ? SH2_FLY : 90)){ if(B.fly.to) B.perch = SH2_PERCH.indexOf(B.fly.to); else B.gone = true; B.fly = null; } return; }
  if(B.gone) return;
  const go = (to) => { B.fly = {from: SH2_PERCH[B.perch], to, t: 0}; SND.sfx('call', 1.05, kitPan(SH2_PERCH[B.perch].x), 0.6); };
  if(B.perch === 0 && P.x > SH2_PERCH[0].x - 50) go(SH2_PERCH[1]);             // he's close: on, over the water
  else if(B.perch === 1 && sh2On(SH2_S1)) go(SH2_PERCH[2]);
  else if(B.perch === 2 && sh2On(SH2_S2)) go(SH2_PERCH[3]);
  else if(B.perch === 3 && sh2On(SH2_END)){ go(null); L.auto = true; }                 // gone for good: after it
  else if((frame % 110) === 0 && Math.abs(SH2_PERCH[B.perch].x - (camX + VW / 2)) < VW / 2){ B.hop = 8; SND.sfx('call2', 1.15, kitPan(SH2_PERCH[B.perch].x), 0.35); }   // come on
  if(B.hop > 0) B.hop--;
}
function birdNow(L){                                 // where it is: {x, y, sit}
  const E = L.end; if(!E) return null;
  if(E.t < SH2_E2.end){ const b = sh2BirdAt(E.t); return b ? {...b} : E.t >= SH2_E2.land ? {...SH2_PERCH[0], sit: true} : null; }
  const B = L.bird; if(!B || B.gone) return null;
  if(B.fly){ const a = B.fly.from, t = B.fly.t;
    if(B.fly.to) return sh2Flight(a, B.fly.to, t);
    return {x: a.x + t * 4.2, y: a.y - 8 - t * 1.4 - t * t * 0.01}; }                  // off, up and right, past the edge
  const p = SH2_PERCH[B.perch]; return {x: p.x, y: p.y - (B.hop > 4 ? 2 : 0), sit: true};
}
function sh2Reach(t){                                // her tentacle: out towards it, slowly; snapped back when it's taken
  if(t < SH2_E2.grab) return 0.82 * ease(t / SH2_E2.reach[1]);
  return Math.max(0, 0.82 - (t - SH2_E2.grab) / 10);
}
// the conch: 11 x 9, spire up and left, the lip flared right round a pink mouth (c body, h highlight, d shade, p mouth)
const SH2_CONCH_ROWS = ['.....c.....', '....chc....', '...cchcd...', '..ccchccd..', '.cccchcccd.',
                        'cccchhccppd', '.dccccccppd', '..ddcccpdd.', '....dddd...'];
const SH2_CONCH_PAL = {c: '#ffd84a', h: '#fff6c0', d: '#c8962a', p: '#ffb4a0'};
function drawConch(x, y){                            // x, y: its foot, the middle
  visGlow(x, y - 5, 15 + Math.sin(frame * 0.08) * 2, 0.22, '#ffd84a');
  SH2_CONCH_ROWS.forEach((r, j) => { for(let i = 0; i < 11; i++) if(r[i] !== '.'){
    ctx.fillStyle = SH2_CONCH_PAL[r[i]]; ctx.fillRect(Math.round(x - 5 + i), Math.round(y - 9 + j), 1, 1); } });
  if((frame % 90) < 8){ const k = (frame % 90) < 4 ? 2 : 1; ctx.fillStyle = '#ffffff';     // a glint, on the spire
    ctx.fillRect(Math.round(x - 1), Math.round(y - 7 - k), 1, k * 2 + 1); ctx.fillRect(Math.round(x - 1 - k), Math.round(y - 7), k * 2 + 1, 1); }
}
function drawConchScene(L){
  const E = L.end, t = E ? E.t : 0;
  if(!E || t < SH2_E2.grab){ drawConch(SH2_CONCH.x, SH2_CONCH.y); }
  const b = birdNow(L); if(!b || b.x > WW + 20) return;
  if(b.sit){                                         // waiting, facing back at him, the conch at its feet
    visGlow(b.x, b.y - 8, 9, 0.12, JELLY_COL[1]);
    drawBirdRows(BIRD_SIT, b.x - 6, b.y - 15, P.x + 5 > b.x); drawConch(b.x + (P.x + 5 > b.x ? 9 : -9), b.y + (L.bird && L.bird.hop > 4 ? 2 : 0));   // (on the ground, as it hops)
    return; }
  if(t >= SH2_E2.grab) drawConch(b.x, b.y + 11);                        // in its feet
  visGlow(b.x, b.y - 2, 9, 0.12, JELLY_COL[1]);
  const left = L.bird && L.bird.fly && L.bird.fly.to && L.bird.fly.to.x < L.bird.fly.from.x;
  drawBirdRows(birdFlap(frame), b.x - 7, b.y - 6, left);
}

const SH2_PAN = 170;                                 // the camera's trip to a far gate: out (40), watching it move (90), back (40)
const sh2PanK = t => t < 40 ? ease(t / 40) : t < SH2_PAN - 40 ? 1 : ease((SH2_PAN - t) / 40);
const sh2OnPillar = () => P.grnd && Math.abs(P.y + P.h - SH2_T.y) < 2 && P.x + P.w > SH2_T.x && P.x < SH2_T.x + SH2_T.w;
const PLAY_SH2 = {
  start(L){
    L.shoals = [newShoal(660, 760, 7, 5), newShoal(1130, 1340, 8, 6)];
    L.door = {reach: 0, t: 0}; SH2_DOOR.y = 240; SH2_DOOR.h = 60; JELLY.grey = false; L.shake = 0; L.shakeAt = null;
    L.colT = 0; L.frozenCols = false; SH2_COLS.forEach(c => { c.y = Math.round(sh2ColTop(c, 0)); c.dy = 0; c.h = SH2_BED - c.y + 2; });
    L.steps = {d: 6};
    seesawReset(SH2_PZ); L.pan = null; L.shown = {};
    L.end = null; L.noScene = false; L.bird = null; L.auto = false; SH2_WATCHERS[2].gone = false;
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL, D = L.door; return (D.reach > 0 && D.t < SH2_FREE) || !!L.pan || (!!L.end && L.end.t < SH2_E2.end); },
  // the camera: on him, as usual; showing a far gate move (out, a hold, back); looking ahead from the pillar's top
  camX(){ const L = LEVEL, b = birdNow(L);
    let me = P.x - VW / 2 + P.w / 2 + VIS.cx + (sh2OnPillar() ? 120 : 0);
    if(b && b.x > P.x && !L.auto) me += Math.max(0, Math.min(120, b.x + 24 - (me + VW)));   // the bird ahead, kept in view
    if(!L.pan) return me; const k = sh2PanK(L.pan.t); return me + (L.pan.x - VW / 2 - me) * k; },
  camY(){ const L = LEVEL, me = P.y - VH * 0.55 + VIS.cy;
    if(!L.pan) return me; const k = sh2PanK(L.pan.t); return me + (L.pan.y - VH * 0.5 - me) * k; },
  tick(){                                            // held moments play here: the camera showing a far gate; the door
    const L = LEVEL, D = L.door;
    if(L.pan){
      seesawGates(SH2_PZ);
      camX += (this.camX() - camX) * 0.12; camY += (this.camY() - camY) * 0.1;
      camX = Math.max(0, Math.min(WW - VW, camX)); camY = Math.max(0, Math.min(CAM_MAXY, camY));
      if(++L.pan.t > SH2_PAN) L.pan = null;
      return;
    }
    if(L.end && L.end.t < SH2_E2.end){                // the conch, taken
      const t = ++L.end.t, W = SH2_WATCHERS[2];
      if(t === 1) SND.sfx('chime', 1.2, kitPan(SH2_CONCH.x), 0.7);
      if(t === SH2_E2.lift){ W.gone = true; SND.sfx('call', 1, kitPan(W.x), 0.7); }
      if(t === SH2_E2.grab){ SND.sfx('call2', 1.1, kitPan(SH2_CONCH.x), 0.9); SND.sfx('glint', 1.3, kitPan(SH2_CONCH.x), 0.6);
        for(let k = 0; k < 6; k++) burst(SH2_CONCH.x, SH2_CONCH.y - 4, '#ffd84a', 1); }
      if(t === SH2_E2.land + 12) SND.sfx('call2', 1.15, kitPan(SH2_PERCH[0].x), 0.6);   // there, and calling back
      camX += (this.camX() - camX) * 0.08; camX = Math.max(0, Math.min(WW - VW, camX));   // the camera goes with it, a little
      if(t === SH2_E2.end) L.bird = {perch: 0, fly: null, hop: 0, gone: false};
      P.dir = 1; return;
    }
    if(L.auto && !gameover){ for(const k in K) K[k] = false; K.ArrowRight = true; }   // after it: running, by himself
    if(D.reach > 0 && D.reach < 1){ D.reach = Math.min(1, D.reach + 0.025); return; }
    if(D.reach >= 1 && D.t < SH2_FREE){
      const t = ++D.t, Dr = SH2_DOOR, px = kitPan(Dr.x);
      JELLY.grey = sh2Grey(t);
      if(t === SH2_D.lift[0]) SND.sfx('hum', 0.8, px, 0.7);
      if(t >= SH2_D.lift[0] && t < SH2_D.lift[1]) Dr.h = 60 - (t / SH2_D.lift[1]) * 26 + ((t >> 1) & 1);   // lifting, straining
      if(t === SH2_D.slam){ Dr.h = 60; L.shake = 16; SND.sfx('land', 0.6, px); SND.sfx('grind', 0.6, px, 0.6);
        for(let k = 0; k < 8; k++) burst(Dr.x + Math.random() * Dr.w, 299, Math.random() < 0.5 ? '#8a7c6a' : '#c2b49c', 1); }
      if(t === SH2_D.grey[0]) SND.sfx('hum', 0.4, px, 0.5, 0.5);               // a note that sags as she drains
      if(t === SH2_D.back[0]) SND.sfx('chime', 0.9, px, 0.6);                  // her colour back
      P.dir = t >= SH2_D.look[0] && t < SH2_D.look[1] ? -1 : 1;                // he looks round at her
      if(t === SH2_D.open) SND.sfx('hum');
      if(t >= SH2_D.open) Dr.h = Math.max(0, Dr.h - 2);
    }
    if(L.shake > 0){ if(!L.shakeAt) L.shakeAt = [camX, camY]; L.shake--;            // the slam: the view shakes
      camX = L.shakeAt[0] + (L.shake ? Math.round((Math.random() - 0.5) * 3) : 0); camY = L.shakeAt[1] + (L.shake ? Math.round((Math.random() - 0.5) * 2) : 0);
      if(!L.shake) L.shakeAt = null; }
  },
  update(){
    const L = LEVEL, D = L.door;
    for(const S of L.shoals) updateShoal(S);
    updateSeesaw(SH2_PZ);
    if(D.reach === 0 && P.grnd && P.x + P.w > SH2_DOOR.x - 26){ D.reach = 0.001; P.vx = 0; P.dir = 1; }
    if(D.t >= SH2_FREE && SH2_DOOR.h > 0) SH2_DOOR.h = Math.max(0, SH2_DOOR.h - 2);
    updateColumns(L);
    kitSteps(L.steps, false);
    if(!L.end && !L.noScene && P.grnd && P.x > SH2_E2.at && Math.abs(P.y + P.h - SH2_FAR.y) < 1){ L.end = {t: 0}; P.vx = 0; P.runT = 0; P.dir = 1; }
    updateBird(L);
    if(L.auto && !gameover && P.x >= WW - P.w - 1){    // after it, off stage right
      gameover = true; win = true; overAt = frame; K.ArrowRight = false; SND.sfx('win'); }   // (he's done running)
  },
  guideNext(){                                       // stuck at the seesaw: the stone that flips it the way he needs
    if(GUIDE.best < 1600) return undefined;
    const Z = SH2_PZ, past = P.x > 1812;
    if(!past && Z.open === 1) return {x: Z.stones[0].x, y: Z.stones[0].y - 22};
    if(past && Z.open === 0) return {x: Z.stones[1].x, y: Z.stones[1].y - 22};
    return undefined;
  },
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy),
  drawFG(cx, cy){ drawShallowsNear(LEVEL, cx, cy); },              // the near layer (game/shallows-art.js)
  drawWorld(){
    const L = LEVEL;
    for(const S of L.shoals) drawShoal(S);
    for(const W of SH2_WATCHERS) drawWatcher(W);
    drawColumns(L);
    drawSeesaw(SH2_PZ);
    drawDoor2();
    drawConchScene(L);
  },
  drawWorldFront(){
    const L = LEVEL;
    for(const h of SH2.hides) drawWeed(h);
    drawReach(SH2_PZ);
    const D = L.door; if(D.reach > 0 && D.t < SH2_D.open + 20){
      const [k, arc] = D.reach < 1 ? [D.reach, 10] : sh2Tent(D.t); drawTentacle(SH2_DOOR.x + 6, SH2_DOOR.y + 26, k, arc); }
    if(L.end){ const k = sh2Reach(L.end.t); if(k > 0) drawTentacle(SH2_CONCH.x, SH2_CONCH.y - 5, k, 8); }
  },
};
SH2.play = PLAY_SH2;
SH2.depth = SH_DEPTH;                                              // (engine/depth.js) and its near layer: the stacks' dark rock, grass
shNear(SH2, {kinds: {land: ['rock', 'grass', 'rock'], wet: ['rock', 'kelp']}, pal: 'stack', seed: 23});

// what the reach checker (tests/reach.js) should find. The seesaw is checked a state at a time, frozen: as he
// finds it, the high gate open, nothing past the low gate can be reached; flipped at the first stone, the pillar
// can, the far shore can't; flipped again from the pillar's top, the far shore can. Then both open, from the
// start, for traps anywhere
const sh2Set = (open, from) => () => { const Z = SH2_PZ; Z.frozen = true;
  Z.gates.forEach((g, i) => { g.k = open === 'both' || i === open ? 1 : 0; seesawPlace(g); }); Z.open = open === 'both' ? 1 : open; };
SH2.reach = {
  prepare(L){ JELLY.away = false; L.door.reach = 1; L.door.t = SH2_FREE; SH2_DOOR.h = 0; L.frozenCols = true; L.noScene = true; },   // (the columns
  // held at their middles; the conch scene off, as it holds him: the checker's map is of places that stay put; tests/stacks.js climbs them moving)
  goals: [{name: 'the first stone', x0: 1600, x1: 1760, y: 320},
          {name: 'the top of the tall pillar', x0: 1960, x1: 2000, y: 150},
          {name: 'the far shore', x0: 2250, x1: 2560, y: 262},
          {name: 'the egg on the overhang', x0: 1770, x1: 1782, y: 190},
          {name: 'the last shore', x0: 2960, x1: 3300, y: 300}],   // (last: the way on, for the trap check)
  states: [
    {name: 'as he finds it: the high gate open, the low shut', set: sh2Set(1),
     expect: {'the first stone': true, 'the top of the tall pillar': false, 'the far shore': false, 'the last shore': false, 'the egg on the overhang': false}},
    {name: 'flipped at the first stone: the low gate open, the high shut', set: sh2Set(0),
     expect: {'the first stone': true, 'the top of the tall pillar': true, 'the far shore': false, 'the last shore': false, 'the egg on the overhang': true}},
    {name: 'flipped again on the pillar: the high gate open (from its top)', set: sh2Set(1), start: {x: 1975, y: 150},
     expect: {'the far shore': true, 'the last shore': true}},
    {name: 'both gates open, from the start (traps anywhere)', set: sh2Set('both'),
     expect: {'the first stone': true, 'the top of the tall pillar': true, 'the far shore': true, 'the last shore': true}},
  ],
};
