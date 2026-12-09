// ═══ The Shallows, level 2: the stacks (a blockout: the shapes and the play; the look comes later) ═══
// DESIGN.md, section 8. The water is deeper (to his chest), and the level is about trust in the chute:
//   1 THE DOOR   an alien door straight away. Jelly reaches for it, and for the first time she flickers: drained
//                to grey, back, grey again. He turns to look at her. Then the door opens and she's herself again
//   2 THE CLIMBS two runs of slabs up to a tall pillar, each ending in a long glide over fish. Every glide is a
//                choice: the high route is safe, the water below is slow and full of fish
//   3 THE SEESAW two gates, linked: whenever one opens, the other shuts, and every stone flips them both. The
//                high gate (on the far shore, where the last glide lands) stands open; the low gate (the way to
//                the tall pillar) is shut. Flip at the first stone: the low opens, the high grinds shut, in plain
//                sight. Through, up the pillar, and the way ahead is shut. The second stone, on top, flips them
//                again: the low shuts behind him, the high opens ahead. Glide
// Watchers (game/creature.js, newWatcher) sit on far rock all the way: the planet, watching him. Three here.
//
// The rule for anything in the water (as the landing): from the sea floor he jumps 42px, so a top more than
// ~38px above the floor is a wall; every stretch of water has a way out (a low slab, a slope, a step).

const SH2 = newLevel(2700, 400, {x: 2640, y: 262});
LEVEL = SH2;
const SH2_WATER = 349, SH2_BED = 366;                // the surface, and the sea floor: chest-deep on Barnes
SH2.water = SH2_WATER; SH2.bed = SH2_BED;
SH2.waterX = [330, 2240];
SH2.waterLook = {deep: '#3592c4', tint: 'rgba(60,170,210,0.34)', surf: ['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH2.dust = '#e0c070';

// ACT 1, THE DOOR: the shore rock he arrives on, a wall of rock with the door in its foot, then a step down
// into the water
kitSolid(0, 300, 330, 100, 'rock');
kitSolid(250, 150, 50, 90, 'rock');                 // over the door: no way over it
const SH2_DOOR = {x: 268, y: 240, w: 12, h: 60, t: 'g', mat: 'door'};
SH2.solids.push(SH2_DOOR);
kitSolid(330, 330, 30, 36, 'stone');                // a step: down into the water, and back up out of it
kitSolid(330, SH2_BED, 1910, 34, 'sand');            // the sea floor

// ACT 2, THE CLIMBS. Slabs up (24 up, 20-22 apart; he wades under them), a tall pillar, and the glide
[[380, 316, 34], [436, 292, 34], [492, 268, 34], [548, 244, 34]].forEach(([x, y, w]) => plat(x, y, w));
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
kitSolid(SH2_FAR.x, SH2_FAR.y, 460, 138, 'rock');   // the far shore, to the end
const SH2_PZ = newSeesaw(SH2, {
  gates: [{x: 1800, y: 296, w: 10, h: 24},          // 0, the low gate: the passage to the pillar
          {x: 2240, y: 180, w: 10, h: 82}],         // 1, the high gate: on the far shore's lip, where the glide lands
  stones: [{x: 1660, y: 320}, {x: 1984, y: 150}],
  open: 1,                                          // as he finds it: the high gate open (inviting), the low shut
  onFlip(open){ const L = LEVEL;                    // the first flip: the camera goes to show the far gate shutting
    if(L.shown) return; L.shown = true;               // (that's the lesson: the link. After it, he can see enough)
    const g = SH2_PZ.gates[1 - open]; if(g.x + g.w < camX + 8 || g.x > camX + VW - 8) L.pan = {x: g.x, y: g.y + g.h / 2, t: 0}; }});

SH2.backs = [{x: 230, y: 130, w: 90, h: 170},       // the door's rock
  {x: 700, y: 190, w: 22, h: 176},                  // far rock for the watchers
  {x: 1250, y: 200, w: 24, h: 166},
  {x: 1740, y: 170, w: 190, h: 150},                // the overhang's mass
  {x: 2290, y: 196, w: 28, h: 66}];
const SH2_WATCHERS = [newWatcher({x: 711, y: 190}), newWatcher({x: 1262, y: 200}), newWatcher({x: 2304, y: 196})];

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
];

// ── the door: she reaches, and flickers (grey, back, grey longer); he turns to look at her; then it opens ──
const SH2_FLICKER = [[0, 8], [14, 30], [34, 72]];   // the frames (after she touches it) she's drained to grey
const SH2_LOOK = [40, 74], SH2_OPEN = 78, SH2_FREE = 112;
function drawDoor2(){
  const D = SH2_DOOR; if(D.h <= 0) return;
  ctx.fillStyle = '#1a2a34'; ctx.fillRect(D.x, D.y, D.w, D.h);
  ctx.fillStyle = '#2e5a66'; ctx.fillRect(D.x + 1, D.y, 2, D.h);
  const lit = LEVEL.door.t >= SH2_OPEN;
  for(let y = D.y + 6; y < D.y + D.h; y += 10){ ctx.fillStyle = lit ? 'rgba(120,255,230,0.9)' : '#3a7a84'; ctx.fillRect(D.x + 3, y, 6, 2); }
  ctx.fillStyle = lit || (frame >> 4) & 1 ? '#8affe8' : '#3a7a84'; ctx.fillRect(D.x + 4, D.y + D.h - 34, 4, 4);
}

const SH2_PAN = 150;                                 // the camera's trip to a far gate: out (40), watching it, back (40)
const sh2PanK = t => t < 40 ? ease(t / 40) : t < SH2_PAN - 40 ? 1 : ease((SH2_PAN - t) / 40);
const sh2OnPillar = () => P.grnd && Math.abs(P.y + P.h - SH2_T.y) < 2 && P.x + P.w > SH2_T.x && P.x < SH2_T.x + SH2_T.w;
const PLAY_SH2 = {
  start(L){
    L.shoals = [newShoal(660, 760, 7, 5), newShoal(1130, 1340, 8, 6)];
    L.door = {reach: 0, t: 0}; SH2_DOOR.y = 240; SH2_DOOR.h = 60; JELLY.grey = false;
    L.steps = {d: 6};
    seesawReset(SH2_PZ); L.pan = null; L.shown = false;
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL, D = L.door; return (D.reach > 0 && D.t < SH2_FREE) || !!L.pan; },
  // the camera: on him, as usual; showing a far gate move (out, a hold, back); looking ahead from the pillar's top
  camX(){ const L = LEVEL, me = P.x - VW / 2 + P.w / 2 + VIS.cx + (sh2OnPillar() ? 120 : 0);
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
    if(D.reach > 0 && D.reach < 1){ D.reach = Math.min(1, D.reach + 0.025); return; }
    if(D.reach >= 1 && D.t < SH2_FREE){
      D.t++;
      JELLY.grey = SH2_FLICKER.some(([a, b]) => D.t >= a && D.t < b);
      if(D.t === 1) SND.sfx('hum', 0.5, kitPan(SH2_DOOR.x), 0.5, 0.4);     // a note that sags as she drains
      P.dir = D.t >= SH2_LOOK[0] && D.t < SH2_LOOK[1] ? -1 : 1;             // he looks round at her
      if(D.t === SH2_OPEN) SND.sfx('hum');
      if(D.t >= SH2_OPEN){ SH2_DOOR.h = Math.max(0, SH2_DOOR.h - 2); }
    }
  },
  update(){
    const L = LEVEL, D = L.door;
    for(const S of L.shoals) updateShoal(S);
    updateSeesaw(SH2_PZ);
    if(D.reach === 0 && P.grnd && P.x + P.w > SH2_DOOR.x - 26){ D.reach = 0.001; P.vx = 0; P.dir = 1; }
    if(D.t >= SH2_FREE && SH2_DOOR.h > 0) SH2_DOOR.h = Math.max(0, SH2_DOOR.h - 2);
    kitSteps(L.steps, false);
  },
  guideNext(){                                       // stuck at the seesaw: the stone that flips it the way he needs
    if(GUIDE.best < 1600) return undefined;
    const Z = SH2_PZ, past = P.x > 1812;
    if(!past && Z.open === 1) return {x: Z.stones[0].x, y: Z.stones[0].y - 22};
    if(past && Z.open === 0) return {x: Z.stones[1].x, y: Z.stones[1].y - 22};
    return undefined;
  },
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy),
  drawWorld(){
    const L = LEVEL;
    for(const S of L.shoals) drawShoal(S);
    for(const W of SH2_WATCHERS) drawWatcher(W);
    drawSeesaw(SH2_PZ);
    drawDoor2();
  },
  drawWorldFront(){
    const L = LEVEL;
    for(const h of SH2.hides) drawWeed(h);
    drawReach(SH2_PZ);
    if(L.door.reach > 0 && L.door.t < SH2_OPEN + 20) drawTentacle(SH2_DOOR.x + 6, SH2_DOOR.y + 26, L.door.reach);
  },
};
SH2.play = PLAY_SH2;

// what the reach checker (tests/reach.js) should find. The seesaw is checked a state at a time, frozen: as he
// finds it, the high gate open, nothing past the low gate can be reached; flipped at the first stone, the pillar
// can, the far shore can't; flipped again from the pillar's top, the far shore can. Then both open, from the
// start, for traps anywhere
const sh2Set = (open, from) => () => { const Z = SH2_PZ; Z.frozen = true;
  Z.gates.forEach((g, i) => { g.k = open === 'both' || i === open ? 1 : 0; seesawPlace(g); }); Z.open = open === 'both' ? 1 : open; };
SH2.reach = {
  prepare(L){ JELLY.away = false; L.door.reach = 1; L.door.t = SH2_FREE; SH2_DOOR.h = 0; },
  goals: [{name: 'the first stone', x0: 1600, x1: 1760, y: 320},
          {name: 'the top of the tall pillar', x0: 1960, x1: 2000, y: 150},
          {name: 'the far shore', x0: 2250, x1: 2700, y: 262}],
  states: [
    {name: 'as he finds it: the high gate open, the low shut', set: sh2Set(1),
     expect: {'the first stone': true, 'the top of the tall pillar': false, 'the far shore': false}},
    {name: 'flipped at the first stone: the low gate open, the high shut', set: sh2Set(0),
     expect: {'the first stone': true, 'the top of the tall pillar': true, 'the far shore': false}},
    {name: 'flipped again on the pillar: the high gate open (from its top)', set: sh2Set(1), start: {x: 1975, y: 150},
     expect: {'the far shore': true}},
    {name: 'both gates open, from the start (traps anywhere)', set: sh2Set('both'),
     expect: {'the first stone': true, 'the top of the tall pillar': true, 'the far shore': true}},
  ],
};
