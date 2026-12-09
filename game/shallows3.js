// ═══ The Shallows, level 3: the spouts (a blockout: the shapes and the play; the look comes later) ═══
// DESIGN.md, section 8. Shorter than level 2 and harder: two puzzles, the second built on the first. Deeper
// water: over his head (he walks the bottom, slowly, and jumps 42px from it). More fish, and one big one.
//   1 THE OPENING the bird flies over with the conch, going on ahead. Into deep water: the big fish rises,
//                 holds him on the bottom and sends him back the way he came, then is gone (this one is
//                 different). One spout, on a beat: walk or glide in while it blows and it carries him up
//   2 THE RING    three lids in a ring, A, B, C (pips on the stones and markers say which): one is open at a
//                 time, and only the spouts under the open lid blow. Each stone turns it one step on, never
//                 back. As he finds it, C (far off, in the pool). The first stone, on the basin floor, to A: A
//                 carries him up onto the middle pillar. Its stone to B: B carries him up onto the high shelf.
//                 On the glide down into the basin, the second flicker: she drains to grey and the chute sags,
//                 and she comes back just in time
//   3 THE POOL    down a shaft into the big fish's pool, under a roof of rock. Its stone (by the shaft) turns
//                 the ring to C: C blows in the pool and the fish, which hates it, sulks on the bottom. Across
//                 to the far stone. But the way out is a spout of A's, so he has to turn the ring off C, and the
//                 fish comes back a second after: stand ready, turn it, and go up before it reaches him
//   4 THE WELL    on the plateau, the bird with the conch waits by a well. It flies up over it and lets the
//                 conch fall in; it lands on the rim and looks at him. He jumps in after it
// Watchers: two, each near the next thing to change (the planting of level 4's rule; DESIGN.md).

const SH3 = newLevel(2100, 400, {x: 2060, y: 150});
LEVEL = SH3;
SH3.noExit = true;                                   // it ends when he jumps into the well
const SH3_WATER = 300, SH3_BED = 390;                // over his head: the sea floor 90px down
SH3.water = SH3_WATER; SH3.bed = SH3_BED;
SH3.waterX = [200, 1640];
SH3.waterLook = {deep: '#2a7ab4', tint: 'rgba(50,150,200,0.40)', surf: ['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH3.dust = '#e0c070';

// ACT 1, THE OPENING. The shore; deep water (the big fish, shoals); steps out; a shelf with a spout on a beat;
// the ledge it lifts him to
kitSolid(0, 260, 200, 140, 'rock');
kitSolid(200, SH3_BED, 360, 10, 'sand');
kitSolid(560, 352, 30, 48, 'stone');                // out of the deep: a step (38 above the floor), another, the shelf
kitSolid(590, 316, 30, 84, 'stone');
kitSolid(620, 290, 160, 110, 'rock');               // the shelf
const SH3_L = {x: 780, y: 170, w: 100};
kitSolid(SH3_L.x, SH3_L.y, SH3_L.w, 230, 'rock');   // the ledge: 120 up, no jump reaches it

// ACT 2, THE RING. The basin floor; the middle pillar (A's spout at its foot); the high shelf (B's spout on
// the pillar's top, against it)
kitSolid(880, 280, 130, 120, 'rock');               // the basin floor
const SH3_M = {x: 1010, y: 160, w: 114};
kitSolid(SH3_M.x, SH3_M.y, SH3_M.w, 240, 'rock');   // the middle pillar
const SH3_H = {x: 1124, y: 70, w: 176};
kitSolid(SH3_H.x, SH3_H.y, SH3_H.w, 330, 'rock');   // the high shelf

// ACT 3, THE POOL. A shaft down from the high shelf's end; the pool under a roof; a step each side; the plateau
kitSolid(1300, 350, 90, 50, 'stone');               // the step by the shaft (under water), the first pool stone on it: out of
                                                    // the big fish's reach (a nook: he can always stand and turn the ring)
kitSolid(1390, SH3_BED, 180, 10, 'sand');           // the pool's floor
kitSolid(1340, 0, 270, 286, 'rock');                // the roof, a cliff to the sky (no way over it from the high shelf),
                                                    // down nearly to the water: he drops down the shaft, not out over the pool
kitSolid(1570, 350, 70, 50, 'stone');               // the far step, the second stone and A's other spout on it
const SH3_P = {x: 1640, y: 150};
kitSolid(1640, 150, 260, 250, 'rock');              // the plateau, to the well
const SH3_WELL = {x: 1900, w: 24, y: 150};
kitSolid(1924, 150, 176, 250, 'rock');              // and beyond it

// the ring: four lids (A has two spouts, one each side of the pool), three stones turning it on, one step a time
const SH3_RING = newSeesaw(SH3, {
  states: 3, open: 2, near: 14,
  gates: [{x: 986, y: 276, w: 24, h: 4, group: 0},  // A, at the middle pillar's foot
          {x: 1100, y: 156, w: 24, h: 4, group: 1}, // B, on the pillar's top
          {x: 1450, y: 386, w: 24, h: 4, group: 2}, // C, on the pool floor
          {x: 1616, y: 346, w: 24, h: 4, group: 0}],// A again, on the far step: the way out of the pool
  stones: [{x: 910, y: 280}, {x: 1040, y: 160}, {x: 1340, y: 350}, {x: 1588, y: 350}],
});
const sh3Lid = i => () => SH3_RING.gates[i].k >= 1;
const SH3_SPOUTS = [
  newSpout({x: 756, base: 290, top: 150, on: () => LEVEL.tAlways || (LEVEL.t % 240) < 150, warn: () => (LEVEL.t % 240) > 200, beat: true}),
  newSpout({x: 986, base: 280, top: 140, on: sh3Lid(0), g: 0}),
  newSpout({x: 1100, base: 160, top: 50, on: sh3Lid(1), g: 1}),
  newSpout({x: 1450, base: 390, top: 300, on: sh3Lid(2), g: 2}),
  newSpout({x: 1616, base: 350, top: 130, on: sh3Lid(3), g: 0}),
];

SH3.backs = [{x: 920, y: 120, w: 22, h: 160},       // the watcher's rock by the first stone
  {x: 1660, y: 120, w: 26, h: 30}];
const SH3_WATCHERS = [newWatcher({x: 931, y: 120}), newWatcher({x: 1673, y: 120})];  // by the first stone; at the top of the way out
SH3.hides = [{x: 286, y: 354, w: 30, h: 36}, {x: 420, y: 354, w: 30, h: 36}];       // weed: the shoals miss him in it; the big fish doesn't

SH3.colliders = [...SH3.solids, ...SH3.plats];
SH3.spawn = {x: 40, y: 260 - STAND_H};
SH3.hints = [];
SH3.guides = [
  {x: 600, y: 294},            // out of the deep
  {x: 768, y: 150},            // the spout
  {x: 930, y: 258},            // the first stone
  {x: 1060, y: 138},           // the middle pillar
  {x: 1200, y: 48},            // the high shelf
  {x: 1340, y: 328},           // the pool's first stone
  {x: 1700, y: 128},           // the plateau
];

const SH3_FISH = [newBigFish({x0: 210, x1: 556, x: 430, once: true}),
                  newBigFish({x0: 1394, x1: 1610, x: 1500, scared: () => SH3_RING.gates[2].k > 0.6})];

// the ring's sign: three pips, A B C, the one given lit (on a stone: the open one; on a marker: its own)
function drawPips(cx, cy, lit, dim){
  for(let i = 0; i < 3; i++){ const on = lit === i || lit === 3;
    ctx.fillStyle = on ? (dim ? JELLY_COL[2] : JELLY_COL[0]) : '#2e2c36'; ctx.fillRect(cx - 5 + i * 4, cy, 2, 2); }
}
function drawRing(Z){
  const fl = Z.flash > 0 && ((Z.flash >> 2) & 1);
  Z.gates.forEach((g, gi) => { const S = g.solid, grp = g.group;
    if(S.h > 0.5){ ctx.fillStyle = '#5a5664'; ctx.fillRect(S.x, S.y, S.w, S.h); ctx.fillStyle = '#7a7684'; ctx.fillRect(S.x, S.y, S.w, 1); }
    const mx = g.x - 5, my = g.y + g.h;                                              // its marker: a post, its pip
    ctx.fillStyle = '#4a4652'; ctx.fillRect(mx, my - 12, 4, 12);
    ctx.fillStyle = Z.open === grp ? (fl ? '#ffffff' : JELLY_COL[0]) : '#2e2c36'; ctx.fillRect(mx + 1, my - 11, 2, 2);
    if(Z.flash > 0 && Z.open === grp) visGlow(mx + 2, my - 10, 10, 0.35 * Math.min(1, Z.flash / 30), JELLY_COL[1]);
    ctx.fillStyle = '#8a8694'; for(let i = 0; i <= grp; i++) ctx.fillRect(mx + 1, my - 7 + i * 2, 2, 1);   // its letter: 1, 2 or 3 notches
  });
  Z.stones.forEach(st => {
    const x0 = st.x - 3, y0 = st.y - 9;
    STONE_ROWS.forEach((r, j) => { for(let k = 0; k < 7; k++){ const c = r[k]; if(c === '.') continue;
      ctx.fillStyle = c === 'd' ? '#3a3a44' : (k < 3 ? '#7a7684' : '#5e5a68'); ctx.fillRect(x0 + k, y0 + j, 1, 1); } });
    drawPips(st.x + 1, st.y - 13, fl ? 3 : Z.open, false);
    if(Z.flash > 60) visGlow(st.x, st.y - 12, 12, 0.4 * (Z.flash - 60) / 30, JELLY_COL[1]);
  });
}

// THE OPENING: the bird with the conch, flying over, on ahead
function drawFlyover(L){
  const t = L.fly; if(t <= 0 || t > 360) return;
  const x = -30 + t * 2.6, y = 104 + Math.sin(t * 0.05) * 6; if(x > camX + VW + 30) return;
  drawConch(x, y + 11); visGlow(x, y - 2, 9, 0.12, JELLY_COL[1]); drawBirdRows(birdFlap(frame), x - 7, y - 6, false);
}

// THE WELL: the scene (frames, held)
const SH3_E = {at: 1800, lift: 12, over: 52, drop: 72, sit: 104, end: 136};
const SH3_BIRD = {x: 1966, y: 150};                  // where it waits, by the well
function sh3BirdAt(t){
  const over = {x: SH3_WELL.x + 12, y: 100}, rim = {x: 1936, y: 150};
  if(t < SH3_E.lift) return {...SH3_BIRD, sit: true};
  if(t < SH3_E.over) return sh2Bez({x: SH3_BIRD.x, y: SH3_BIRD.y - 8}, {x: 1950, y: 80}, over, ease((t - SH3_E.lift) / (SH3_E.over - SH3_E.lift)));
  if(t < SH3_E.drop + 8) return {x: over.x, y: over.y + Math.sin(t * 0.3) * 1.5};
  if(t < SH3_E.sit) return sh2Bez(over, {x: 1940, y: 96}, {x: rim.x, y: rim.y - 8}, ease((t - SH3_E.drop - 8) / (SH3_E.sit - SH3_E.drop - 8)));
  return {...rim, sit: true};
}
function drawWellScene(L){
  const W = SH3_WELL;
  ctx.fillStyle = '#10141c'; ctx.fillRect(W.x, W.y, W.w, SH3.h - W.y);              // the well: dark, down and down
  ctx.fillStyle = '#1a2030'; ctx.fillRect(W.x, W.y, W.w, 3);
  for(const x of [W.x - 6, W.x + W.w]){ ctx.fillStyle = '#7a7684'; ctx.fillRect(x, W.y - 4, 6, 4); ctx.fillStyle = '#5e5a68'; ctx.fillRect(x, W.y - 1, 6, 1); }   // its rim (low: he walks over the edge)
  const E = L.end, t = E ? E.t : 0, b = sh3BirdAt(Math.max(0, t));
  if(E && E.cy !== undefined && E.cy < SH3.h){ const k = Math.max(0, 1 - (E.cy - 150) / 120);   // falling, fading into the dark
    ctx.globalAlpha = Math.min(1, k + 0.15); drawConch(W.x + 12, E.cy); ctx.globalAlpha = 1; }
  if(b.sit){ visGlow(b.x, b.y - 8, 9, 0.12, JELLY_COL[1]); drawBirdRows(BIRD_SIT, b.x - 6, b.y - 15, P.x + 5 > b.x);
    if(!E || t < SH3_E.lift) drawConch(b.x - 9, b.y); return; }
  if(t < SH3_E.drop) drawConch(b.x, b.y + 11);
  visGlow(b.x, b.y - 2, 9, 0.12, JELLY_COL[1]); drawBirdRows(birdFlap(frame), b.x - 7, b.y - 6, t >= SH3_E.drop + 8);
}

// the second flicker: the first glide down into the basin. She drains, the chute sags; she comes back in time
function updateFlicker(L){
  const F = L.flick;
  if(F.t === 0){ if(P.chute && P.x > SH3_L.x + SH3_L.w - 4 && P.y + P.h < 230 && !L.noScene){ F.t = 1; SND.sfx('hum', 0.4, 0, 0.6, 0.5); } return; }
  if(F.t < 0) return;
  F.t++; JELLY.grey = true;
  if(P.chute) P.vy = Math.max(P.vy, 2.6);                       // sagging: dropping fast
  if(P.y + P.h > 280 - 36 || !P.chute){ JELLY.grey = false; F.t = -1; SND.sfx('chime', 0.9, 0, 0.6); }
}

const PLAY_SH3 = {
  start(L){
    L.shoals = [newShoal(236, 360, 7, 11), newShoal(380, 552, 9, 12)];   // each with weed in its reach (wait
                                                    // there till it has passed over him, as in the landing)
    SH3_FISH.forEach(bigFishReset); seesawReset(SH3_RING); SH3_SPOUTS.forEach(S => S.k = 0);
    L.t = 0; L.fly = 0; L.end = null; L.noScene = false; L.tAlways = false; L.flick = {t: 0}; JELLY.grey = false;
    L.steps = {d: 6};
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return !!L.end && L.end.t < SH3_E.end; },
  speed: () => spoutSlows(SH3_SPOUTS),
  tick(){
    const L = LEVEL; L.fly++;
    if(L.fly === 30) SND.sfx('call', 1, 0.6, 0.5, 0.6);
    const E = L.end; if(!E) return;
    if(E.cy !== undefined && E.cy < SH3.h + 20){ E.cv = (E.cv || 0) + 0.15; E.cy += E.cv;
      if(E.cy > 330 && !E.plop){ E.plop = true; SND.sfx('splash', 0.6, kitPan(SH3_WELL.x), 0.35, 0.9); } }   // far below: echoing
    if(E.t >= SH3_E.end) return;
    const t = ++E.t;
    if(t === SH3_E.lift) SND.sfx('call', 1, kitPan(SH3_BIRD.x), 0.7);
    if(t === SH3_E.drop){ E.cy = 111; E.cv = 0; SND.sfx('glint', 1.2, kitPan(SH3_WELL.x), 0.6); }
    if(t === SH3_E.sit + 10) SND.sfx('call2', 1.1, kitPan(SH3_WELL.x), 0.6);
    P.dir = 1; P.vx = 0;
  },
  update(){
    const L = LEVEL; L.t++;
    for(const S of L.shoals) updateShoal(S);
    for(const F of SH3_FISH) updateBigFish(F);
    updateSeesaw(SH3_RING);
    for(const S of SH3_SPOUTS) updateSpout(S);
    updateFlicker(L);
    kitSteps(L.steps, false);
    if(!L.end && !L.noScene && P.grnd && P.x > SH3_E.at && Math.abs(P.y + P.h - SH3_P.y) < 1.5){ L.end = {t: 0}; P.vx = 0; P.runT = 0; }
    if(!gameover && P.x + P.w / 2 > SH3_WELL.x && P.x + P.w / 2 < SH3_WELL.x + SH3_WELL.w && P.y > SH3_WELL.y + 30){   // in, after it
      gameover = true; win = true; overAt = frame; SND.sfx('win'); }
  },
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy),
  drawWorld(){
    const L = LEVEL;
    for(const S of L.shoals) drawShoal(S);
    for(const W of SH3_WATCHERS) drawWatcher(W);
    drawRing(SH3_RING);
    drawWellScene(L);
    for(const F of SH3_FISH) drawBigFish(F);
  },
  drawWorldFront(){
    const L = LEVEL;
    for(const h of SH3.hides) drawWeed(h);
    for(const S of SH3_SPOUTS) drawSpout(S);
    drawReach(SH3_RING);
    drawFlyover(L);
  },
};
SH3.play = PLAY_SH3;

// what the reach checker (tests/reach.js) should find, a ring setting at a time (frozen; the beat spout held on;
// the fish away; no scenes). The ring is right only one way: A from the basin floor, then B from the pillar,
// then C to cross the pool, then A to leave it. Then everything open at once, from the start, for traps
const sh3Set = (open) => () => { const Z = SH3_RING; Z.frozen = true;
  Z.gates.forEach(g => { g.k = open === 'all' || g.group === open ? 1 : 0; seesawPlace(g); }); Z.open = open === 'all' ? 0 : open;
  SH3_SPOUTS.forEach(S => S.k = S.on() ? 1 : 0); };
SH3.reach = {
  prepare(L){ L.noScene = true; L.tAlways = true; L.flick.t = -1; SH3_FISH.forEach(F => { F.mode = 'gone'; F.a = 0; F.x = -999; }); },
  goals: [{name: 'the ledge over the spout', x0: 780, x1: 880, y: 170},
          {name: 'the middle pillar', x0: 1010, x1: 1124, y: 160},
          {name: 'the high shelf', x0: 1124, x1: 1300, y: 70},
          {name: 'the plateau', x0: 1640, x1: 1900, y: 150}],
  states: [
    {name: 'as he finds it: C open (in the pool)', set: sh3Set(2),
     expect: {'the ledge over the spout': true, 'the middle pillar': false, 'the high shelf': false, 'the plateau': false}},
    {name: 'turned to A', set: sh3Set(0),
     expect: {'the ledge over the spout': true, 'the middle pillar': true, 'the high shelf': false, 'the plateau': false}},
    {name: 'turned to B, from the pillar', set: sh3Set(1), start: {x: 1040, y: 160},
     expect: {'the high shelf': true, 'the plateau': false}},
    {name: 'turned to A, from the pool', set: sh3Set(0), start: {x: 1340, y: 350},
     expect: {'the plateau': true}},
    {name: 'all open, from the start (traps anywhere)', set: sh3Set('all'),
     expect: {'the ledge over the spout': true, 'the middle pillar': true, 'the high shelf': true, 'the plateau': true}},
  ],
};
