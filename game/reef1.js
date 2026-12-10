// ═══ The Reef, level 1: the crags (the shapes and the play; how it looks: game/reef1-art.js) ═══
// DESIGN.md, The Reef. It opens where the Shallows left him: at the foot of the makers' stair, under the water, the
// surface at the top of the screen, the dark-bellied clouds over it. The tide buffets him (not much, but noticeable).
// He walks the bottom (no swimming yet: that's level 3); the crags that break the surface are his air, and from
// their tops Jelly's chute carries him over the water. Her protection begins: the sting (game/sting.js), her reflex.
//   0 THE WAY IN     the stair's last steps; the fade up; dark fish, harmless (the Shallows' end), the tide
//   1 THE FIRST CRAG a climb to the air (the hint: the crags reach the air); from its top, the view (a vista): the
//                    lancers in the water below. Glide over them, or go down among them
//   2 THE LANCERS    two hang low, facing him. Step out of a lancer's line while it curls and it misses; or she stings
//   3 THE GUARD      a crag too tall to climb or glide over; a low tunnel through its foot, a lancer in it, facing out.
//                    The only way on: it strikes, she stings, it flees. (One sting asked for in each level.)
//   4 THE BIG FISH   she has strayed to the reef's edge, grumpy as ever. Let her lunge and Jelly stings her (she flees,
//                    hurt); crouch in the weed and she grumbles past (DESIGN: now he could sting her, and chooses not to)
//   5 THE FIELD      three lancers, three ways past: over the line (a shelf), under it (one hangs high), and baiting it
//                    (let it curl, jump clear, walk past while it glides back)
//   6 THE DOOR       her door (one in every level), in the foot of the last crag; past it the reef's floor ends, and
//                    he goes down into the dark: the Reef goes deeper
// Air (the kit's, game/kit.js): 25 seconds a breath; his head out of the water on a crag fills it.

const R1_W = 120;                                             // the surface
const R1 = newLevel(2760, 380, {x: 2700, y: 256});
LEVEL = R1;
R1.noExit = true;                                             // it ends in the dark, past the door
R1.water = R1_W; R1.bed = 256; R1.seed = 31;
R1.waterLook = {deep: '#13222a', tint: 'rgba(30,60,70,0.12)', surf: ['#c8d4d4', '#8a9a9a', '#4e5c5e']};
R1.dust = '#4c5e64';
R1.pace = {walk: 1.35, run: 0};                               // (wading halves his pace: four levels under the water at half
                                                              // a walk would be a slog; this brings it to about 0.7 of one)
R1.depth = {focus: 0, range: 0.05,                           // (engine/depth.js) him and the reef he walks in sharp;
  near: {blur: 9, cap: 3, haze: 4, max: 0.8, col: '#05080b'},          // the near crags soft and in shadow,
  far: {blur: 1.6, haze: 0.25, max: 0.3, col: '#1a2a30'}};     // the far ones a little soft, sunk in the water's colour
R1.sting = true;                                              // her sting (game/sting.js)

// THE GROUND. The sea bed, stepping down: the stair's foot, the first stretch, past the tunnel, the far reef
const R1_BED = [[48, 880, 236], [880, 1290, 244], [1290, 2600, 256]];   // [x0, x1, top]
kitSolid(0, 212, 24, R1.h - 212, 'stone'); kitSolid(24, 224, 24, R1.h - 224, 'stone');   // the makers' stair's last steps
for(const [x0, x1, top] of R1_BED) kitSolid(x0, top, x1 - x0, R1.h - top, 'sand');
const r1Bed = x => { for(const [x0, x1, top] of R1_BED) if(x >= x0 && x < x1) return top; return x < 48 ? (x < 24 ? 212 : 224) : R1.h; };
// a crag: tiers of coral rock, each [x0, x1, top], stood in the bed (every rise one he can jump: under the water he
// jumps 66, on land 68; the tiers are 40 to 46). Its highest tier above the water is where he breathes and glides from
const R1_CRAGS = {
  c1: [[300, 470, 196], [320, 450, 156], [340, 430, 116], [358, 412, 76], [372, 398, 32]],     // the first: a real climb, the view
  c2: [[740, 880, 200], [760, 860, 160], [778, 842, 116]],                                     // low: a breath before the tunnel
  c3: [[1110, 1290, 204], [1130, 1270, 164], [1150, 1250, 124], [1170, 1230, 80], [1186, 1214, 36]],   // tall: over the fish's water
  c4: [[1544, 1680, 212], [1558, 1666, 168], [1572, 1652, 124], [1586, 1638, 82], [1600, 1624, 42]],   // tall: over the field
  c5: [[2020, 2090, 216], [2034, 2076, 176], [2044, 2066, 132]],                               // a breath in the field
  c6: [[2220, 2400, 216], [2240, 2380, 176], [2256, 2364, 132]],                               // the last breath
};
for(const k in R1_CRAGS) for(const [x0, x1, top] of R1_CRAGS[k]) kitSolid(x0, top, x1 - x0, r1Bed(x0) - top + 2, 'crag');
const r1Top = k => { const t = R1_CRAGS[k][R1_CRAGS[k].length - 1]; return {x: (t[0] + t[1]) / 2, y: t[2]}; };
// THE GUARD'S CRAG: too tall to climb (sheer; its top far above any jump from the low crag before it) and too high to
// glide over; a tunnel through its foot, just tall enough for him standing
const R1_TUN = {x0: 900, x1: 1070, top: 30, roof: 216};
kitSolid(R1_TUN.x0, R1_TUN.top, R1_TUN.x1 - R1_TUN.x0, R1_TUN.roof - R1_TUN.top, 'crag');
// THE FIELD: a shelf of coral to walk over the first lancer's line (a step up onto it), then the bed again
const R1_SHELF = {x0: 1700, x1: 1900, top: 216, step: [1684, 236]};
kitSolid(R1_SHELF.step[0], R1_SHELF.step[1], R1_SHELF.x0 - R1_SHELF.step[0] + 4, 256 - R1_SHELF.step[1] + 2, 'crag');
kitSolid(R1_SHELF.x0, R1_SHELF.top, R1_SHELF.x1 - R1_SHELF.x0, 10, 'crag');
// THE LAST CRAG: a wall to the sky, her door in its foot; behind the door a passage, and past it the reef's floor ends:
// the dark (a floor far down, never seen: he is gone before he reaches it)
const R1_LAST = {x: 2460, roof: 226, lip: 2600};
kitSolid(R1_LAST.x, 0, R1.w - R1_LAST.x, R1_LAST.roof, 'crag');
kitSolid(2700, R1_LAST.roof, R1.w - 2700, R1.h - R1_LAST.roof, 'crag');      // the back of the drop
kitSolid(R1_LAST.lip, R1.h - 8, 2700 - R1_LAST.lip, 8, 'sand');
const R1_DOOR = newAlienDoor({x: 2448, y: R1_LAST.roof, h: 256 - R1_LAST.roof});
R1.solids.push(R1_DOOR);

R1.colliders = [...R1.solids, ...R1.plats];
R1.spawn = {x: 30, y: 224 - STAND_H};                       // on the stair's last step

// THE CREATURES. Lancers, each with the way past it built round it (see the top); the guard in the tunnel; the big
// fish, strayed out of the Shallows, with weed to crouch in
const R1_LANCERS = [
  newLancer({x: 540, y: 225, dir: -1}),                       // the first two, low, facing the way he comes
  newLancer({x: 600, y: 225, dir: -1}),
  newLancer({x: 1010, y: 233, dir: -1, range: 90}),           // the guard, in the tunnel: the sting asked for
  newLancer({x: 1820, y: 245, dir: -1}),                      // the field: low, under the shelf (go over)
  newLancer({x: 2010, y: 212, dir: -1}),                      //   high (go under)
  newLancer({x: 2180, y: 245, dir: -1}),                      //   low, in the open (bait it, jump clear, walk past)
];
const R1_GUARD = R1_LANCERS[2];
const R1_FISH = newBigFish({x0: 1300, x1: 1530, x: 1460, sting: true, hides: true});
R1.hides = [{x: 1336, y: 256 - 24, w: 28, h: 24}, {x: 1446, y: 256 - 24, w: 28, h: 24}];
const R1_SHOALS = [newShoal(80, 280, 7, 91, 110, true, 22), newShoal(620, 720, 5, 93, 110, true, 30)];   // dark fish, harmless
R1_SHOALS.forEach(S => S.fish.forEach(f => f.col = mixHex(f.col, '#0c1620', 0.55)));

// THE TIDE: it surges in (pushing him back, west) every five seconds, then washes out a little; the weed and the
// snow lean before it comes (the tell), with a low roar. Under the water only. Never strong enough to undo a climb
const R1_TIDE = {period: 300, in: 90, out: 90, push: 0.36, wash: 0.12, tell: 40};
// in the first stretch of water, off the stair to the first crag, the tide is stronger: there only, to set the idea
// (walking into a surge there it stops him a moment); its danger comes in a later level. Eased off over the last 40px
const R1_TIDE_FIRST = {x1: 300, ease: 40, k: 2.2};
const r1TideK = (x = P.x + P.w / 2) => x >= R1_TIDE_FIRST.x1 ? 1 : 1 + (R1_TIDE_FIRST.k - 1) * Math.min(1, (R1_TIDE_FIRST.x1 - x) / R1_TIDE_FIRST.ease);
function r1Tide(f = frame){ const p = ((f % R1_TIDE.period) + R1_TIDE.period) % R1_TIDE.period;
  if(p < R1_TIDE.in) return -R1_TIDE.push * Math.sin(Math.PI * p / R1_TIDE.in);
  if(p < R1_TIDE.in + R1_TIDE.out) return R1_TIDE.wash * Math.sin(Math.PI * (p - R1_TIDE.in) / R1_TIDE.out);
  return 0; }
const r1TideLean = (x = P.x) => { const p = frame % R1_TIDE.period, k = r1TideK(x); return (p > R1_TIDE.period - R1_TIDE.tell ? (p - (R1_TIDE.period - R1_TIDE.tell)) / R1_TIDE.tell * 0.6 : r1Tide() / R1_TIDE.push) * (0.6 + 0.4 * k); };   // the weed: drawn back east before the surge, then pushed west by it
const r1Wet = () => P.y + P.h > R1_W + 4;

// THE AIR: his head out of the water, standing (a crag's top above the surface)
const r1HeadOut = () => P.grnd && P.y + 7 < R1_W;
const r1Air = () => newAir({check: {x: 30, y: 236}, secs: 25, fill: () => r1HeadOut() ? 0.02 : 0, headOut: () => r1HeadOut(), touch: true});

// the way in: from black, he walking on (as the Shallows ended); the way out: into the dark
const R1_OPEN = {fade: 90, walk: 60};
const R1_END = {fade: 110};

const R1_VISTAS = [{x: 385, y: 32, face: 1, look: [190, 150], focus: REEF_Z.haze, lines: ["SOMETHING'S WAITING DOWN THERE."]}];   // (focus: the far reef in the haze, the near world soft)
R1.hints = [{x: 60, text: 'THE CRAGS REACH THE AIR'}];
R1.guides = [
  {x: r1Top('c1').x, y: 32 - 24}, {x: r1Top('c2').x, y: 116 - 24}, {x: 1000, y: 244 - 24}, {x: r1Top('c3').x, y: 36 - 24},
  {x: r1Top('c4').x, y: 42 - 24}, {x: 1800, y: 216 - 24}, {x: r1Top('c5').x, y: 132 - 24}, {x: r1Top('c6').x, y: 132 - 24},
  {x: R1_DOOR.x - 10, y: 256 - 24}, {x: 2620, y: 256 - 24},
];

const PLAY_R1 = {
  start(L){
    L.air = r1Air(); L.open = {t: 0}; L.end = null;
    R1_LANCERS.forEach(lancerReset); bigFishReset(R1_FISH); alienDoorReset(R1_DOOR);
    R1_SHOALS.forEach(S => { S.cx = (S.x0 + S.x1) / 2; S.fish.forEach(f => { f.x = S.cx + f.ox; f.y = R1_W + S.depth + f.oy; }); });
    L.steps = {d: 6}; JELLY.grey = false; JELLY.away = false; JELLY.dim = 0;
    SND.conchAir(1, false); SND.duck(0); r1LifeReset();
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return !!L.end || (L.air && L.air.out > 0) || stingHolds() || (R1_DOOR.reach > 0 && R1_DOOR.reach < 1); },
  tick(){
    const L = LEVEL;
    airTick(L); stingBeatTick(); updateAlienDoor(R1_DOOR);
    if(L.open && L.open.t < R1_OPEN.walk){ for(const k in K) K[k] = false; K.ArrowRight = true; }   // (walking on, as the Shallows ended)
    if(L.open && ++L.open.t >= R1_OPEN.fade) L.open = null;
    if(L.end){ L.end.t++; P.vx = 0; P.y = Math.min(P.y + 0.5, R1.h - 30);
      if(L.end.t >= R1_END.fade && !gameover){ gameover = true; win = true; overAt = frame; } }
    if(L.air) SND.conchAir(L.air.o2, false);
  },
  update(){
    const L = LEVEL;
    if(!L.open && !(L.air && L.air.off)) updateAir(L);
    R1_LANCERS.forEach(updateLancer); updateBigFish(R1_FISH);
    R1_SHOALS.forEach(S => { if(Math.abs(S.cx - P.x) < 400) updateShoal(S); });
    if(frame % R1_TIDE.period === R1_TIDE.period - 20 && !L.calm) SND.sfx('surge', 1, 0, Math.min(1.4, (r1Wet() ? 1 : 0.4) * (0.6 + 0.4 * r1TideK())));
    r1LifeTick();
    if(!L.end && P.x > R1_LAST.lip + 4 && P.y + P.h > 268){ L.end = {t: 0}; SND.sfx('drop', 0.6); SND.duck(1); }
    kitSteps(L.steps, false);
  },
  wind: () => !LEVEL.calm && !LEVEL.open && r1Wet() && !LEVEL.end ? r1Tide() * r1TideK() : 0,   // the tide (not while he walks on; stronger in the first stretch)
  camY(){ return LEVEL.end || P.x > R1_LAST.lip - 40 ? P.y - VH * 0.55 : Math.min(P.y - VH * 0.55, R1_W - 16); },   // (the surface kept in view)
  drawBackground: (cx, cy) => drawReefSky(cx, cy, R1),
  drawWorld(){ drawR1World(LEVEL); },
  drawWorldFront(){ drawR1Front(LEVEL); drawAirReach(LEVEL); drawAlienDoorReach(R1_DOOR); },
  drawFG(cx, cy){ drawR1FG(cx, cy); },
  drawHUD(){ const L = LEVEL; if(L.air && !L.end) drawAirHUD(L); },
  drawOverlay(){ const L = LEVEL;
    const a = L.open ? 1 - L.open.t / R1_OPEN.fade : L.end ? Math.min(1, L.end.t / (R1_END.fade - 10)) : gameover ? 1 : 0;
    if(a > 0){ ctx.fillStyle = `rgba(2,6,10,${a.toFixed(3)})`; ctx.fillRect(0, 0, VW, VH); } },
  endDelay: () => 30,
};
R1.play = PLAY_R1;
// his pose going down into the dark: sinking, arms drifting up (as level 3's well)
defineAbility({id: 'r1pose', pose: () => LEVEL === R1 && LEVEL.end ? 'sink' + ((LEVEL.end.t >> 4) & 1) : null});

function drawCragsEnd(t){
  ctx.fillStyle = 'rgba(2,8,12,0.85)'; ctx.fillRect(60, 150, VW - 120, 34);
  pxc('THE CRAGS', 156, '#ff9a5a');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 170, '#6a7498');
}

// what the reach checker (tests/reach.js) should find: the shapes, with the creatures and the tide out of it (the
// air, the stings and the tide are timed in tests/crags.js). Every crag's top is in reach from the bed; the tunnel is
// the only way past the guard's crag; past the door only once it is open
R1.reach = {
  prepare(L){ L.open = null; L.air.off = true; L.calm = true; STING.n = 1;
    R1_LANCERS.forEach(F => F.mode = 'gone'); R1_FISH.mode = 'gone'; R1_FISH.a = 0; },
  goals: [{name: 'the first crag\'s top', x0: 372, x1: 398, y: 32},
          {name: 'the low crag\'s top', x0: 778, x1: 842, y: 116},
          {name: 'the guard\'s crag\'s top', x0: R1_TUN.x0, x1: R1_TUN.x1, y: R1_TUN.top},
          {name: 'through the tunnel', x0: 1070, x1: 1110, y: 244},
          {name: 'the tall crag\'s top', x0: 1186, x1: 1214, y: 36},
          {name: 'the weed', x0: 1336, x1: 1364, y: 256},
          {name: 'the field crag\'s top', x0: 1600, x1: 1624, y: 42},
          {name: 'the shelf', x0: 1700, x1: 1900, y: 216},
          {name: 'the breath in the field', x0: 2044, x1: 2066, y: 132},
          {name: 'the last breath', x0: 2256, x1: 2364, y: 132},
          {name: 'by the door', x0: 2420, x1: 2446, y: 256},
          {name: 'past the door', x0: 2470, x1: 2590, y: 256}],   // (last: the way on)
  states: [
    {name: 'the door shut', set: () => {},
     expect: {'the first crag\'s top': true, 'the low crag\'s top': true, 'the guard\'s crag\'s top': false, 'through the tunnel': true,
              'the tall crag\'s top': true, 'the weed': true, 'the field crag\'s top': true, 'the shelf': true, 'the breath in the field': true,
              'the last breath': true, 'by the door': true, 'past the door': false}},
    {name: 'the door open', set(){ R1_DOOR.h = 0; R1_DOOR.reach = 1; },
     expect: {'the first crag\'s top': true, 'the low crag\'s top': true, 'the guard\'s crag\'s top': false, 'through the tunnel': true,
              'the tall crag\'s top': true, 'the weed': true, 'the field crag\'s top': true, 'the shelf': true, 'the breath in the field': true,
              'the last breath': true, 'by the door': true, 'past the door': true}},
  ],
};
