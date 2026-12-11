// ═══ The Reef, level 1: the crags (the shapes and the play; how it looks: game/reef1-art.js) ═══
// DESIGN.md, The Reef. It opens where the Shallows left him: at the foot of the makers' stair, under the water, the
// surface at the top of the screen, the dark-bellied clouds over it. He walks the bottom (no swimming yet: that's
// level 3); the crags that break the surface are his air, and from their tops Jelly's chute carries him over the
// water. Her protection begins (the sting: game/sting.js), and here it tires her: after a sting she can't sting
// again until her colour is half back, and a lancer that gets through then costs him air and throws him back.
// The tide is the level's other creature: it surges west every five seconds and washes back east, and in places
// it's fierce. The Shallows' stones (carried, seated, blowing a spout) come back, and the tide changes them: a stone
// in his arms anchors him; a stone set down where the water runs rolls with it.
//   0 THE WAY IN     the stair's last steps; the fade up (his to walk on); the tide strong in the first stretch
//   1 THE FIRST CRAG a climb to the air (the hint: the crags reach the air)
//   2 THE TROUGH     the bed drops into a trough where the water races west: it throws him back. A stone at its mouth:
//                    carrying it he's anchored, and walks through. In the lee beyond, a socket: seated, it blows a
//                    spout up the sheer crag past it (the only way on)
//   3 THE GUARD      a crag too tall to climb or glide over; a low tunnel through its foot, a lancer in it, facing out.
//                    The only way on: it strikes, she stings, it flees. (One sting asked for in each level.)
//   4 THE BIG FISH   she has strayed to the reef's edge. Let her lunge and Jelly stings her; or crouch in the weed.
//                    Under the next crag's foot, on her side, a crawl space, dark: one of Jelly's eggs at its back
//   5 THE VIEW       the last tall crag: from its top, the view (a vista): the nest by the door, empty, and a vent
//                    by the door. (The focus pulled hard: the vent sharp, all else soft)
//   6 THE DRIFTERS   two lancers in a run of fierce water, facing him; a rock to hide behind. Each surge sweeps them
//                    off their places, tumbling and blind, and they swim home slowly, blind: follow them through
//   7 THE NEST       her door, in the foot of a tall crag, the nest before it empty; the water races west through
//                    it, as the tide runs everywhere, to a vent by the door. No way in along the bed: climb the crag,
//                    and an arch of rock runs from its top over the nest to the last wall, up in the air, and no way
//                    down off it. At its far end a stone, dry, no use for it in sight. A crack in the arch, too
//                    narrow for him: the stone goes through it, into the water, and the water whooshes it west into
//                    the vent; its spout bursts up into the arch and breaks a slab out of it. The hole his way down
//   8 THE SHOAL      she reaches for her door and it throws her off, grey; a shoal of lancers streams in from the
//                    east and he faces it, dodging; her colour comes back as his air runs out, and she opens the
//                    door: the sea rushes in and sweeps him through, down a passage stepping under the reef
//   9 THE CORAL      into a chamber under the bed, wholly under the water, and across it to the vent at its far end.
//                    Calm: he breathes; the coral glows mid-floor; she takes it. A moment. Then the whole floor gives
//                    way: down into the dark, only her glow left. The Reef is this one level; the dark is the Deep Run's
// Air (the kit's, game/kit.js): 25 seconds a breath; his head out of the water on a crag fills it.

const R1_W = 120;                                             // the surface
const R1 = newLevel(2780, 520, {x: 2410, y: 256});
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
R1.stingRest = 0.5;                                           // and it tires her: no second sting till she's half back

// THE GROUND. The sea bed, stepping down and up: the stair's foot, the first stretch, the trough, past the tunnel,
// the far reef
const R1_BED = [[48, 520, 236], [520, 960, 256], [960, 1300, 244], [1300, 2370, 256], [2420, 2760, 256]];   // (2370-2420: the nest crag's foot; under the bed past 2090, the chamber)   // [x0, x1, top]
kitSolid(0, 212, 24, R1.h - 212, 'stone'); kitSolid(24, 224, 24, R1.h - 224, 'stone');   // the makers' stair's last steps
// THE CORAL'S CHAMBER (the owner's: "rather than Barnes falling down yet another well-style hole in the floor, let's
// push him sideways into a new chamber"): under the bed west of the nest crag, wholly under the water, reached only
// through her door: behind it the passage steps down west, under the nest crag's foot, into a tunnel under the bed,
// and opens into the chamber. Its floor is a shelf over nothing (it gives way at the end: R1_FLOOR)
const R1_CH = {x0: 2090, x1: 2300, roof: 270, floor: 330, vent: 2108, coral: 2200, stop: 2110, fill: 0.012, deep: 96};
const R1_STEPS = [[2406, 2420, 266, 226], [2392, 2406, 278, 226], [2370, 2392, 292, 226],   // [x0, x1, floor, ceiling]: under the
  [2350, 2370, 302, 270], [2330, 2350, 312, 274], [2300, 2330, 322, 280]];                     // nest crag, then under the bed
for(const [x0, x1, top] of R1_BED){
  if(x1 === 2370){ kitSolid(x0, top, R1_CH.x0 - x0, R1.h - top, 'sand');          // (west of the chamber: the bed as ever,
    kitSolid(R1_CH.x0, top, x1 - R1_CH.x0, R1_CH.roof - top, 'sand'); }             //  over it and the tunnel: a crust)
  else kitSolid(x0, top, x1 - x0, R1.h - top, 'sand'); }
for(const [x0, x1, fl, ce] of R1_STEPS){ kitSolid(x0, fl, x1 - x0, R1.h - fl, 'crag');
  if(x0 < 2370 && ce > R1_CH.roof) kitSolid(x0, R1_CH.roof, x1 - x0, ce - R1_CH.roof, 'crag'); }
const R1_FLOOR = [];                                              // the chamber's floor, in pieces (they fall)
for(let x = R1_CH.x0; x < R1_CH.x1; x += 30){ kitSolid(x, R1_CH.floor, Math.min(30, R1_CH.x1 - x), R1_CH.deep, 'sand'); R1_FLOOR.push(R1.solids[R1.solids.length - 1]); }   // (as solid-looking as the bed)
kitSolid(R1_CH.x0, R1.h - 8, R1_CH.x1 - R1_CH.x0, 8, 'sand');                 // (far down, never seen: he is gone before it)
const r1Bed = x => { for(const [x0, x1, top] of R1_BED) if(x >= x0 && x < x1) return top; return x < 48 ? (x < 24 ? 212 : 224) : 256; };
// a crag: tiers of coral rock, each [x0, x1, top], stood in the bed (every rise one he can jump: under the water he
// jumps 66, on land 68; the tiers are 40 to 46). Its highest tier above the water is where he breathes and glides from
const R1_CRAGS = {
  c1: [[300, 470, 196], [320, 450, 156], [340, 430, 116], [358, 412, 76], [372, 398, 32]],     // the first: a real climb
  c2: [[800, 960, 140], [816, 944, 100]],                                                      // sheer: the spout's way up
  c3: [[1310, 1490, 216], [1330, 1470, 176], [1350, 1450, 136], [1370, 1430, 96], [1386, 1414, 56]],   // over the fish's water
  c4: [[1744, 1880, 212], [1758, 1866, 168], [1772, 1852, 124], [1786, 1838, 82], [1800, 1824, 42]],   // the view
  c5: [[2240, 2330, 228], [2254, 2316, 188], [2266, 2304, 148], [2278, 2292, 108]],                    // the breath before the nest
};
const R1_HOLLOW = {x0: 1744, x1: 1790, roof: 236};               // (THE HOLLOW, below: under the view crag's foot)
for(const k in R1_CRAGS) for(const [x0, x1, top] of R1_CRAGS[k]){
  const H = R1_HOLLOW, over = k === 'c4' && x0 < H.x1;            // (the view crag's tiers over the hollow stop at its roof)
  if(over){ kitSolid(x0, top, H.x1 - x0, H.roof - top, 'crag'); kitSolid(H.x1, top, x1 - H.x1, r1Bed(x0) - top + 2, 'crag'); }
  else kitSolid(x0, top, x1 - x0, r1Bed(x0) - top + 2, 'crag'); }
// THE HOLLOW (the owner's: an egg in the big fish's water, to give it a purpose): under the view crag's foot, on her
// side, a crawl space (its roof 20px over the bed: on hands and knees), dark, and at its back one of Jelly's eggs
R1.eggs = newEggs('r1', [{x: R1_HOLLOW.x1 - 8, y: 256}]);
const r1Top = k => { const t = R1_CRAGS[k][R1_CRAGS[k].length - 1]; return {x: (t[0] + t[1]) / 2, y: t[2]}; };
// THE GUARD'S CRAG: too tall to climb and too high to glide over; a tunnel through its foot, just tall enough for him
const R1_TUN = {x0: 1100, x1: 1270, top: 30, roof: 216};
kitSolid(R1_TUN.x0, R1_TUN.top, R1_TUN.x1 - R1_TUN.x0, R1_TUN.roof - R1_TUN.top, 'crag');
// THE DRIFTERS' ROCK: low, a jump; behind it the lancers can't see him (it's in their line), on it he's above it
const R1_ROCK = {x0: 2040, x1: 2080, top: 228};
kitSolid(R1_ROCK.x0, R1_ROCK.top, R1_ROCK.x1 - R1_ROCK.x0, 256 - R1_ROCK.top + 2, 'crag');
// THE NEST CRAG: tall, climbed from the west; inside its foot, behind her door (facing east, onto the nest), a short
// passage, stepping down west under its foot to the coral's chamber (above: R1_STEPS)
const R1_NC = {x0: 2370, x1: 2462, roof: 226,
  tiers: [[2370, 216], [2384, 176], [2398, 136], [2412, 96], [2426, 60]]};       // [x0, top]: each tier runs on to x1
kitSolid(R1_NC.x0, 216, 4, 266 - 216, 'crag');                                     // its west foot: a wall to the sea, the tunnel under it
for(const [x0, top] of R1_NC.tiers) kitSolid(x0, top, R1_NC.x1 - x0, R1_NC.roof - top, 'crag');   // (each down to the passage's roof)
const R1_DOOR = newAlienDoor({x: R1_NC.x1 - 12, y: R1_NC.roof, h: 256 - R1_NC.roof, from: 1, near: 20});   // (he comes at it from the nest)
R1.solids.push(R1_DOOR);
// THE ARCH: from the nest crag's top over the nest to the last wall, up in the air (a breath on it), and no way down
// off it. A crack through it east of the nest, wider than a stone, narrower than him (he is 10px); a slab of it over
// the vent, cracked, that the vent's spout breaks out (game/reef1-art.js cuts it out of the painted rock, to draw
// and drop it). THE LAST WALL, to the sky
const R1_ARCH = {x0: R1_NC.x1, x1: 2760, top: 70, crack: [2620, 2629], slab: [2480, 2514]};
kitSolid(R1_ARCH.x0, R1_ARCH.top, R1_ARCH.slab[0] - R1_ARCH.x0, 12, 'crag');
kitSolid(R1_ARCH.slab[0], R1_ARCH.top, R1_ARCH.slab[1] - R1_ARCH.slab[0], 12, 'crag');
const R1_SLAB = R1.solids[R1.solids.length - 1];
kitSolid(R1_ARCH.slab[1], R1_ARCH.top, R1_ARCH.crack[0] - R1_ARCH.slab[1], 12, 'crag');
kitSolid(R1_ARCH.crack[1], R1_ARCH.top, R1_ARCH.x1 - R1_ARCH.crack[1], 12, 'crag');
const r1Break = (L, quiet) => { R1_SLAB.h = 0; R1_SLAB.y = -999; L.broke = {t: 0};   // (out of the world: a top with no height is still a top)
           // the slab gone: the hole his way down
  if(quiet) return; r1Chunks(); SND.sfx('grind', 0.8, kitPan(R1_SLAB.x), 1); SND.sfx('splash', 0.6, kitPan(R1_SLAB.x), 0.8); };
const R1_LAST = {x: 2760};
kitSolid(R1_LAST.x, 0, R1.w - R1_LAST.x, R1.h, 'crag');

R1.colliders = [...R1.solids, ...R1.plats];
R1.spawn = {x: 30, y: 224 - STAND_H};                       // on the stair's last step

// THE TIDE: it surges in (west) every five seconds, then washes out (east) a little; the weed and the snow lean
// before it comes (the tell), with a low roar. Under the water only. Through the trough the water races west, always,
// faster than he walks; in the drifters' run the surge is fierce; through the nest, under the arch to
// the vent by her door, it races west too (stones only, nearly: it barely tugs at him)
const R1_TIDE = {period: 300, in: 90, out: 90, push: 0.36, wash: 0.12, tell: 40};
function r1Tide(f = frame){ const p = ((f % R1_TIDE.period) + R1_TIDE.period) % R1_TIDE.period;
  if(p < R1_TIDE.in) return -R1_TIDE.push * Math.sin(Math.PI * p / R1_TIDE.in);
  if(p < R1_TIDE.in + R1_TIDE.out) return R1_TIDE.wash * Math.sin(Math.PI * (p - R1_TIDE.in) / R1_TIDE.out);
  return 0; }
// the zones: the surge and the wash there (times the tide's), a run (px a frame, east, always), what rolls a stone
// (roll), and how far either end it eases in
const R1_ZONES = [
  {name: 'first', x0: 0, x1: 300, surge: 2.2, wash: 2.2, ease: 40},      // the first stretch: to set the idea
  {name: 'trough', x0: 540, x1: 700, surge: 3, wash: 0, run: -0.85, ease: 20},   // the trough: a race west, more than he can walk into
  {name: 'drift', x0: 2080, x1: 2240, surge: 3, wash: 3, ease: 12},     // the drifters' run
  {name: 'nest', x0: 2470, x1: 2760, surge: 0, wash: 0, run: -0.3, roll: -0.6, ease: 8, pushK: 0.3},   // the nest: west to the vent
];
const r1ZoneK = (Z, x) => x < Z.x0 - Z.ease || x > Z.x1 + Z.ease ? 0 : Math.min(1, (x - Z.x0 + Z.ease) / Z.ease, (Z.x1 + Z.ease - x) / Z.ease);
const r1ZoneAt = x => { let a = null; for(const Z of R1_ZONES){ const k = r1ZoneK(Z, x); if(k > 0 && (!a || k > a.k)) a = {Z, k}; } return a; };   // (where two meet: the stronger)
// the water at x (px a frame, + east): what pushes him
function r1Current(x, f = frame){ const t = LEVEL.calm ? 0 : r1Tide(f), a = r1ZoneAt(x);   // (calm: the tide stilled, the races still run)
  if(!a) return t;
  const m = 1 + ((t < 0 ? a.Z.surge : a.Z.wash) - 1) * a.k;
  return t * m + (a.Z.run || 0) * a.k; }
// what pushes him: the water, less a run that only carries stones
const r1Push = x => { const a = r1ZoneAt(x); return r1Current(x) - (a && a.Z.pushK !== undefined ? (a.Z.run || 0) * a.k * (1 - a.Z.pushK) : 0); };
// what rolls a stone along the bottom: only the races (the trough's, the sluice's) and the fierce surge
function r1Roll(x){ const a = r1ZoneAt(x); if(!a) return 0;
  if(a.Z.roll) return a.Z.roll * a.k;
  return a.Z.run || a.Z.surge >= 3 ? r1Current(x) : 0; }
// what sweeps a lancer: the drifters' run only
const r1Drift = x => { const a = r1ZoneAt(x); return a && a.Z.name === 'drift' ? r1Current(x) : 0; };
const r1TideMul = x => { const a = r1ZoneAt(x); return a ? 1 + (Math.max(a.Z.surge, 1) - 1) * a.k : 1; };   // (the look and the sound)
const r1TideLean = (x = P.x) => { const p = frame % R1_TIDE.period, m = Math.min(2.2, 0.6 + 0.4 * r1TideMul(x)), a = r1ZoneAt(x);
  if(a && a.Z.run) return Math.max(-2.2, Math.min(1.2, r1Current(x) / R1_TIDE.push * 0.5));   // (a race: always leaning with it)
  return (p > R1_TIDE.period - R1_TIDE.tell ? (p - (R1_TIDE.period - R1_TIDE.tell)) / R1_TIDE.tell * 0.6 : r1Tide() / R1_TIDE.push) * m; };   // the weed: drawn back east before the surge, then pushed west by it
const r1Wet = () => P.y + P.h > R1_W + 4;

// THE STONES AND THE SPOUTS. The trough's stone, at its mouth; its socket in the lee, blowing up the sheer crag. The
// arch's stone; its socket the vent by her door, blowing (and scattering the nest)
const R1_K = [newSocket({x: 760, y: 256}), newSocket({x: 2478, y: 256})];
const R1_SPOUTS = [
  newSpout({x: 772, base: 256, top: 92, out: 1, on: () => socketOn(R1_CARRY, R1_K[0])}),   // up the sheer crag
  newSpout({x: 2486, w: 22, base: 256, top: R1_ARCH.top + 12, out: 1, on: () => socketOn(R1_CARRY, R1_K[1]) && LEVEL.burst !== null && LEVEL.burst < R1_BURST
    && !(LEVEL.broke && LEVEL.broke.t > R1_SPENT)}),   // (the slab broken, it falls back at once)   // in the nest
];
const R1_BURST = 150, R1_BREAK = 24, R1_SPENT = 6;            // the nest's spout: a burst as its stone seats; it blows up into the
                                                              // arch, and R1_BREAK frames of it break the slab over it out; R1_SPENT
                                                              // frames on, it falls back at once (the owner's: break it and retreat,
                                                              // and the hole is plainly the way down). (R1_BURST: its longest, unbroken)
const R1_CARRY = {
  stones: [{x: 500, y: 236}, {x: 2726, y: R1_ARCH.top}].map(newCarryStone),
  sockets: R1_K, spouts: R1_SPOUTS, current: r1Roll,
  lost: s => !s.socket && ((s.x > R1_NC.x0 && s.x < R1_DOOR.x + 4 && s.y > 200) || (s.x > R1_CH.x0 && s.y > 262)   // (taken through her door: the passage, the chamber;
    || (s === R1_CARRY.stones[1] && s.x < R1_NC.x0 && s.y > R1_W)),                          //  or the arch's, carried back and dropped in the sea: washed home)
  onSeat: k => { if(k === R1_K[1]) LEVEL.burst = 0; },
};

// THE CREATURES. The guard in the tunnel; the big fish, strayed out of the Shallows, with weed to crouch in; the
// drifters. (The nest is empty: its lancers come at the end, a shoal, R1_SHOAL below)
const R1_LANCERS = [
  newLancer({x: 1210, y: 233, dir: -1, range: 90}),           // the guard, in the tunnel: the sting asked for
  newLancer({x: 2150, y: 238, dir: -1, drift: r1Drift}),      // the drifters
  newLancer({x: 2200, y: 236, dir: -1, drift: r1Drift}),
];
const R1_GUARD = R1_LANCERS[0], R1_DRIFTERS = R1_LANCERS.slice(1, 3);
const R1_FISH = newBigFish({x0: 1500, x1: 1744, x: 1650, sting: true, hides: true});   // (her water runs to the hollow's mouth)
R1.hides = [{x: 1536, y: 256 - 24, w: 28, h: 24}, {x: 1646, y: 256 - 24, w: 28, h: 24}];
const R1_SHOALS = [newShoal(80, 280, 7, 91, 110, true, 22), newShoal(1900, 2030, 5, 93, 110, true, 30)];   // dark fish, harmless
R1_SHOALS.forEach(S => S.fish.forEach(f => f.col = mixHex(f.col, '#0c1620', 0.55)));

// THE AIR: his head out of the water, standing (a crag's top above the surface), or held up in a spout's plume
// (it lifts him past the surface: a breath there too; he still wakes where he last stood)
const r1Riding = S => S.k > 0.6 && P.x + P.w > S.x + 3 && P.x < S.x + S.w - 3 && P.y + P.h > S.top - 12 && P.y < S.base;   // (in it, or bobbing on its crest)
const r1HeadOut = () => (P.grnd || R1_SPOUTS.some(r1Riding)) && P.y + 7 < R1_W;
// THE AIR SEEP (the owner's: "it's too easy to black out"): at the nest's east end, by the last wall, a crack in the
// bed streams bubbles to the surface; standing in the stream he breathes, slower than at the surface. A seam runs
// along the bed from near her door to it, the odd bubble escaping (rare by the door, more towards the seep): the clue
const R1_SEEP = {x: 2730, seam: 2522, fill: 0.006};
const r1InSeep = () => Math.abs(P.x + P.w / 2 - R1_SEEP.x) < 7 && P.y + P.h > 200 && P.y < 256;
const r1Air = () => newAir({check: {x: 30, y: 236}, secs: 25, fill: () => r1HeadOut() ? 0.02 : r1InSeep() ? R1_SEEP.fill : r1InVent() ? R1_CH.fill : 0, headOut: () => r1HeadOut(), touch: true});
const R1_HIT_AIR = 0.2;                                       // a lancer that gets through: this much of his air

// the way in: from black (his to walk on); the way out: into the dark
const R1_OPEN = {fade: 90};
const R1_END = {fade: 110, glow: 90};

// THE VIEW: from the last tall crag, the nest. The focus pulled a little in front of the reef and everything off it
// softened six times over: the far reef melts, the near crags and snow swell into blurs, the reef itself goes soft;
// the vent by her door is drawn again sharp over it (game/reef1-art.js): it stands out; the nest is empty (its
// threat comes at the end). (The stone is up on the arch, out of the view: where to go, not how)
const R1_VIEW = {x: 2480, y: 238};                            // what it looks at (her door and the vent)
const R1_VISTAS = [{x: r1Top('c4').x, y: 42, face: 1, focus: -0.12, boost: 6,
  look: [R1_VIEW.x - r1Top('c4').x, 212], lines: ["SOMETHING'S WAITING DOWN THERE."]}];
R1.hints = [{x: 60, text: 'THE CRAGS REACH THE AIR'}];          // (the nest has none: the crack is the clue)
const R1_GUIDE_DOOR = {x: R1_DOOR.x + 24, y: 256 - 24};
R1.guides = [
  {x: r1Top('c1').x, y: 32 - 24}, {x: 500, y: 236 - 24}, {x: R1_K[0].x, y: 256 - 24}, {x: r1Top('c2').x, y: 100 - 24},
  {x: 1180, y: 244 - 24}, {x: r1Top('c3').x, y: 56 - 24}, {x: r1Top('c4').x, y: 42 - 24}, {x: R1_ROCK.x0 - 10, y: 256 - 24},
  {x: r1Top('c5').x, y: 108 - 24}, {x: 2440, y: 60 - 24}, {x: 2600, y: R1_ARCH.top - 24}, {x: 2726, y: R1_ARCH.top - 24}, {x: R1_DOOR.x + 24, y: 256 - 24}, {x: 2430, y: 256 - 24},
];

// THE SHOAL: the end (the owner's: "use the lancers as a way to finish off this level, there's no going back from
// here"; then: "Jelly should fail to open the door at first (she goes grey), forcing Barnes to confront the shoal.
// Then, Jelly gets her colour back, as Barnes' air is almost out, she opens the door and whoosh, out they go!").
// L.swarm.phase:
//   'fail'   she reaches for her door and it throws her off: the lock flares red, she goes grey, it stays shut
//   'fight'  a shoal of lancers streams in from the east to their places across the nest and comes for him, as
//            lancers do (the coil the tell: jump the low ones, stay down under the high); grey, she can't sting.
//            His hands are his own. Her colour seeps back over R1_FIGHT frames while his air runs down to about
//            R1_FIGHT_END (each one that gets through takes R1_SHOAL_HIT more: too many and he blacks out, and
//            wakes at her door to face it again). The air seep at the far end gives it back, if he can hold it
//   'open'   her colour back, she reaches across to the door and it opens, and the sea rushes in through it: he
//            is swept through (his hands off it), the lancers scattering, down the passage, under the reef, into the
//            coral's chamber and across it, past the coral, to the vent at its far end (his air held meanwhile)
// THE CORAL (the owner's: "Jelly grabs it, there's no tension, no surprise attack from Mother, just a moment of calm
// and then the entire floor collapses! Down they go and fade to black, Jelly's glow being the only thing on screen
// for a heartbeat or two"). The door slams shut behind them.
//   'cave'   his own again, in the calm: the vent breathes for him (he comes in on the last of his air); the coral
//            in the middle of the floor, the brightest thing there. Out of air, he wakes at the vent
//   'take'   by it, she reaches down and takes it, and it goes into his pack (the Reef's ingredient: the mural's)
//   'still'  a moment: nothing
//   'fall'   the floor gives way, all of it, no warning: down they go, the dark closing in till only her glow is
//            left, a heartbeat or two; the level won
const R1_FIGHT = 540, R1_FIGHT_END = 0.2, R1_SHOAL_HIT = 0.04;
const R1_CORAL = {reach: 22, take: 48, still: 100, near: 12};   // (frames) her tentacle there; it in the pack; the calm; how near he stands
const r1Under = () => P.y + P.h > 262 && P.x > R1_CH.x0 - 20 && P.x < R1_DOOR.x;   // (behind her door, under the reef: no tide)
const r1InVent = () => Math.abs(P.x + P.w / 2 - R1_CH.vent) < 9 && P.y > R1_CH.roof - 4;
const R1_SHOAL = [[2504, 246], [2532, 216], [2560, 238], [2590, 250], [2620, 222], [2652, 242], [2690, 230]]
  .map(([x, y]) => newLancer({x, y, dir: -1}));
function r1SwarmStart(L){
  L.swarm = {phase: 'fail', t: 0, hits: 0, a0: 1, gain: 0};
  R1_DOOR.reach = 0; R1_DOOR.open = 0; R1_DOOR.near = -999;                 // (shut, and she won't try it again)
  JELLY.sting = 1; L.air.check = {x: R1_DOOR.x + R1_DOOR.w + 12, y: 256};   // grey; a blackout wakes him here
  SND.sfx('grind', 0.6, kitPan(R1_DOOR.x), 1); SND.sfx('sting', 0.5, kitPan(R1_DOOR.x), 0.7);
  for(let k = 0; k < 8; k++) burst(R1_DOOR.x + 6, r1Lock().y, k & 1 ? '#ff5a3a' : '#ffffff', 1);
}
const r1Lock = () => ({x: R1_DOOR.x + 6, y: Math.max(R1_DOOR.y + 6, R1_DOOR.y + R1_DOOR.h - 32)});
function r1SwarmEnd(L){ L.swarm = null; R1_DOOR.near = 20; R1.sting = true; JELLY.sting = 0; R1_SHOAL.forEach(F => { F.mode = 'gone'; F.enter = null; }); }
function r1SwarmTick(L){
  const W = L.swarm, A = L.air; W.t++;
  if(W.phase === 'fail'){ JELLY.sting = 1;
    if(W.t >= 50){ W.phase = 'fight'; W.t = 0; W.a0 = Math.max(A.o2, 0.5); R1.sting = false;   // (grey: no sting in her)
      SND.sfx('surge', 1.3, 1, 1.2);
      R1_SHOAL.forEach((F, i) => { lancerReset(F); F.mode = 'dart'; F.x = camX + VW + 20 + i * 14; F.y = 200 + (i * 37) % 50; F.enter = {delay: i * 5}; F.cool = 30 + i * 12; }); }
    return; }
  if(W.phase === 'fight'){
    if(A.out){ r1SwarmEnd(L); return; }                                      // blacked out: he'll wake at her door, and it begins again
    const k = Math.min(1, W.t / R1_FIGHT);
    JELLY.sting = 1 - k;                                                     // her colour, seeping back: the clock
    if(r1InSeep()) W.gain += R1_SEEP.fill;                                    // (the seep: he can breathe there, if he can hold it)
    A.o2 = W.a0 - (W.a0 - R1_FIGHT_END) * k - W.hits * R1_SHOAL_HIT + W.gain;  // his air, running down
    if(A.o2 > 1){ W.gain -= A.o2 - 1; A.o2 = 1; }
    A.check = {x: R1_DOOR.x + R1_DOOR.w + 12, y: 256};                       // (a blackout wakes him at her door, not the seep)
    for(const F of R1_SHOAL){ const E = F.enter; if(!E) { updateLancer(F); continue; }
      if(E.delay > 0){ E.delay--; continue; }
      F.x = Math.max(F.cfg.x, F.x - 3.6); F.y += Math.max(-1, Math.min(1, F.cfg.y - F.y)); F.t++;
      if(F.x <= F.cfg.x){ F.enter = null; F.mode = 'hang'; F.t = 0; F.y = F.cfg.y; } }
    if(k >= 1 && A.o2 > 0){ W.phase = 'open'; W.t = 0; JELLY.sting = 0; R1.sting = true; SND.sfx('hum', 1, kitPan(R1_DOOR.x), 0.9); }
    return; }
  if(W.phase === 'open'){
    if(W.t === 20){ R1_DOOR.reach = 1; R1_DOOR.open = 21; SND.sfx('grind', 1.25, kitPan(R1_DOOR.x), 0.8); }
    if(W.t > 20) R1_DOOR.h = Math.max(0, R1_DOOR.h - 3);                    // up it goes, fast
    if(W.t === 26){ SND.sfx('surge', 0.7, -1, 1.4); SND.duck(0.6); R1_SHOAL.forEach(lancerScatter); W.o2 = A.o2; }
    if(W.t > 26){ A.o2 = W.o2;                                               // (his air held: the rush is the scene's)
      if(P.x > R1_CH.stop){ P.push = 2; P.pushV = -3.6;                    // whoosh: the sea rushes in, and takes him
        for(let i = 0; i < 3; i++) parts.push({x: camX + Math.random() * VW, y: camY + 40 + Math.random() * 120, vx: -5 - Math.random() * 3, vy: (Math.random() - 0.5) * 0.6, life: 30, col: '#c8f4ff'}); }
      else if(P.grnd){ W.phase = 'cave'; W.t = 0; A.check = {x: R1_CH.vent - 5, y: R1_CH.floor};   // set down by the vent, his own again
        R1_DOOR.h = R1_DOOR.h0; R1_DOOR.reach = 0; R1_DOOR.open = 0; SND.sfx('grind', 0.7, 0.6, 0.6); SND.duck(0); } }   // (the door shuts behind them)
    R1_SHOAL.forEach(F => { if(!F.enter) updateLancer(F); });
    return; }
  if(W.phase === 'cave'){
    if(R1_SHOAL.some(F => F.mode !== 'gone')) R1_SHOAL.forEach(F => F.mode = 'gone');
    if(P.grnd && !P.carry && Math.abs(P.x + P.w / 2 - R1_CH.coral) < R1_CORAL.near){ W.phase = 'take'; W.t = 0; P.vx = 0; P.dir = P.x + P.w / 2 < R1_CH.coral ? 1 : -1; } }
}
// (tick: held) she takes it; the calm; the floor goes; down, the dark
function r1CoralTick(L){
  const W = L.swarm; if(!W || !['take', 'still', 'fall'].includes(W.phase)) return;
  W.t++; P.vx = 0;
  if(W.phase === 'take'){
    if(W.t === R1_CORAL.reach){ SND.sfx('glint', 1.0, kitPan(R1_CH.coral), 0.7); SND.sfx('chime', 1.0, kitPan(R1_CH.coral), 0.8); }
    if(W.t === R1_CORAL.take){ JELLY.thrill = 30; L.coral = true; muralFind(1); SND.sfx('egg', 0.7, 0, 0.6); }
    if(W.t >= R1_CORAL.take + 10){ W.phase = 'still'; W.t = 0; }
    return; }
  if(W.phase === 'still'){ if(W.t >= R1_CORAL.still){ W.phase = 'fall'; W.t = 0; r1Collapse(); L.end = {t: 0}; } return; }
  if(W.phase === 'fall'){ P.y += Math.min(1.6, 0.2 + W.t * 0.05) * Math.max(0.1, 1 - W.t / 160); P.y = Math.min(P.y, R1.h - 30); }   // (slowing as the dark takes him: the glow kept mid-screen)
}
function r1Collapse(){                                        // the whole floor, at once: no rumble first
  for(const S of R1_FLOOR){ S.h = 0; S.y = -999; }
  SND.sfx('crash', 0.7, kitPan(R1_CH.coral), 1); SND.sfx('rumble', 0.6, 0, 0.9); SND.sfx('drop', 0.5); SND.duck(1);
  r1FloorFall();
}
function drawR1Swarm(L){
  for(const F of R1_SHOAL) if(F.mode !== 'gone') drawLancer(F);
  const W = L.swarm; if(!W) return; const lk = r1Lock();
  if(W.phase === 'fail'){
    if(W.t < 40 && (W.t >> 2) & 1){ ctx.fillStyle = '#ff5a3a'; ctx.fillRect(R1_DOOR.x + 4, lk.y - 2, 4, 4); visGlow(lk.x, lk.y, 10, 0.4, '#ff5a3a'); }   // the lock: no
    if(W.t < 18) drawTentacle(lk.x, lk.y, 1 - W.t / 18); }                  // her tentacle, thrown back
  if(W.phase === 'open' && W.t < 40) drawTentacle(lk.x, lk.y, Math.min(1, W.t / 20));   // her colour back: she reaches across
  if(W.phase === 'take'){ const c = r1CoralAt(L);                              // she reaches down for the coral, and draws it in
    drawTentacle(c.x, c.y, W.t < R1_CORAL.reach ? W.t / R1_CORAL.reach : 1 - (W.t - R1_CORAL.reach) / (R1_CORAL.take - R1_CORAL.reach)); }
}
function r1CoralAt(L){                                        // where the coral is: on its rock, or on her tentacle, coming in
  const W = L.swarm, home = {x: R1_CH.coral, y: R1_CH.floor - 6};
  if(L.coral) return null;
  if(!W || W.phase !== 'take' || W.t < R1_CORAL.reach) return home;
  const sx = Math.round(P.x) + (P.dir > 0 ? -4 : 14), sy = Math.round(P.y + P.h - STAND_H) + 7, u = (W.t - R1_CORAL.reach) / (R1_CORAL.take - R1_CORAL.reach);
  return {x: home.x + (sx - home.x) * u, y: home.y + (sy - home.y) * u};
}

const PLAY_R1 = {
  start(L){
    L.air = r1Air(); L.open = {t: 0}; L.end = null; L.reachCarry = false; L.burst = null; L.broke = null; L.swarm = null; L.reachMode = false; R1_DOOR.near = 20; R1.sting = true; R1_SHOAL.forEach(F => { F.mode = 'gone'; F.enter = null; }); L.burstHit = 0; R1_SLAB.h = 12; R1_SLAB.y = R1_ARCH.top; r1ChunksReset();
    L.coral = false; R1_FLOOR.forEach(S => { S.h = R1_CH.deep; S.y = R1_CH.floor; }); r1FloorReset();
    R1_LANCERS.forEach(lancerReset); bigFishReset(R1_FISH); alienDoorReset(R1_DOOR); carryReset(R1_CARRY); R1_SPOUTS.forEach(S => S.k = 0);
    R1_SHOALS.forEach(S => { S.cx = (S.x0 + S.x1) / 2; S.fish.forEach(f => { f.x = S.cx + f.ox; f.y = R1_W + S.depth + f.oy; }); });
    L.steps = {d: 6}; JELLY.grey = false; JELLY.away = false; JELLY.dim = 0;
    SND.conchAir(1, false); SND.duck(0); r1LifeReset();
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return !!L.end || (L.swarm && ['take', 'still', 'fall'].includes(L.swarm.phase)) || (L.air && L.air.out > 0) || stingHolds() || (R1_DOOR.reach > 0 && R1_DOOR.reach < 1); },
  speed: () => spoutSlows(R1_SPOUTS),
  guideNext(){ const L = LEVEL; if(L.swarm) return null;       // (the shoal: nothing to point at; the slab broken: her door)
    return L.broke ? R1_GUIDE_DOOR : undefined; },
  move(){ if(!LEVEL.swarm || LEVEL.swarm.phase !== 'open') return movePlayer(this);   // swept through her door: his hands are off it
    const k0 = {...K}; for(const k in K) K[k] = false; movePlayer(this); Object.assign(K, k0); P.dir = 1; },
  downTaken: () => carryTakesDown(R1_CARRY),
  tick(){
    const L = LEVEL;
    R1_DOOR.near = L.air.out || L.swarm ? -999 : 20;              // (not while he wakes, nor in the shoal: the scene has the door)
    airTick(L); stingBeatTick(); updateAlienDoor(R1_DOOR);
    if(L.swarm && L.air.out && ['fail', 'fight'].includes(L.swarm.phase)) r1SwarmEnd(L);   // blacked out in the shoal: he wakes at her door, and it begins again
    r1CoralTick(L); r1FloorTick();
    if(L.open && ++L.open.t >= R1_OPEN.fade) L.open = null;
    if(L.end){ L.end.t++; P.vx = 0;
      if(L.end.t === R1_END.fade + 14 || L.end.t === R1_END.fade + 50) SND.sfx('heart', 0.9, 0, 0.9);   // her glow, alone: a heartbeat or two
      if(L.end.t >= R1_END.fade + R1_END.glow && !gameover){ gameover = true; win = true; overAt = frame; } }
    if(L.air) SND.conchAir(L.air.o2, false);
  },
  update(){
    const L = LEVEL;
    if(!L.open && !(L.air && L.air.off)) updateAir(L);
    if(L.air && L.air.out > 0 && P.carry){ const s = P.carry; s.held = false; P.carry = null; s.wash = 1; }   // (blacked out: the stone goes home)
    updateCarry(R1_CARRY);
    for(const st of R1_CARRY.stones){ const c = R1_ARCH.crack, m = st.x + 4, cm = (c[0] + c[1]) / 2;   // set down by the crack, a stone
      if(!st.held && !st.socket && !st.wash && Math.abs(st.y + 9 - R1_ARCH.top) < 1 && Math.abs(m - cm) < 12 && Math.abs(m - cm) > 0.3)
        st.x += Math.sign(cm - m) * Math.min(0.6, Math.abs(m - cm)); }                               // slides into it (no fiddling)
    if(L.burst !== null && R1_K[1].stone) L.burst++;
    if(L.reachCarry && !P.carry){ const s = R1_CARRY.stones.find(s => !s.socket); if(s){ s.held = true; P.carry = s; } }   // (the reach checker)
    for(const S of R1_SPOUTS) updateSpout(S);
    if(!L.broke && R1_SPOUTS[1].k > 0.6 && ++L.burstHit >= R1_BREAK) r1Break(L); else if(R1_SPOUTS[1].k <= 0.6) L.burstHit = 0;
    if(L.broke) L.broke.t++; r1ChunksTick();
    if(!L.swarm && !L.reachMode && R1_DOOR.reach >= 1 && R1_DOOR.h > 0) r1SwarmStart(L);   // she touches her door: it throws her off
    if(L.swarm) r1SwarmTick(L);
    R1_SPOUTS[1].top = L.broke ? R1_ARCH.top - 6 : R1_ARCH.top + 12;   // (into the arch's underside; once it's broken, up through the hole)
    R1_LANCERS.forEach(updateLancer); updateBigFish(R1_FISH);
    R1_SHOALS.forEach(S => { if(Math.abs(S.cx - P.x) < 400) updateShoal(S); });
    if(frame % R1_TIDE.period === R1_TIDE.period - 20 && !L.calm) SND.sfx('surge', 1, 0, Math.min(1.4, (r1Wet() ? 1 : 0.4) * (0.6 + 0.4 * Math.min(2.2, r1TideMul(P.x + P.w / 2)))));
    r1LifeTick();
    kitSteps(L.steps, false);
  },
  // a lancer that gets through (she's spent): it costs him air, and throws him back (the kit's shove)
  lancerHit(){ const L = LEVEL, A = L.air; if(L.swarm){ L.swarm.hits++; return; }   // (the shoal: the scene keeps his air)
    if(A && !A.off) A.o2 = Math.max(0, A.o2 - R1_HIT_AIR); },
  // the tide (not while it fades up, not in the air); carrying a stone, he's anchored
  wind: () => !LEVEL.calm && !LEVEL.open && r1Wet() && !LEVEL.end && !P.carry && !r1Under() ? r1Push(P.x + P.w / 2) : 0,
  camY(){ const L = LEVEL; if(L.end || r1Under()) return P.y - VH * 0.5;   // (behind her door: down with him)
    return Math.min(P.y - VH * 0.55, R1_W - 16) + VIS.cy; },  // (the surface kept in view; a vista's look)
  drawBackground: (cx, cy) => drawReefSky(cx, cy, R1),
  drawWorld(){ drawR1World(LEVEL); },
  drawWorldFront(){ drawR1Front(LEVEL); drawAirReach(LEVEL); drawAlienDoorReach(R1_DOOR); },
  drawFG(cx, cy){ drawR1FG(cx, cy); },
  drawHUD(){ const L = LEVEL; if(L.air && !L.end) drawAirHUD(L); },
  drawOverlay(){ const L = LEVEL;
    const a = L.open ? 1 - L.open.t / R1_OPEN.fade : L.end ? Math.min(1, L.end.t / (R1_END.fade - 10)) : gameover ? 1 : 0;
    if(a > 0){ ctx.fillStyle = `rgba(2,6,10,${a.toFixed(3)})`; ctx.fillRect(0, 0, VW, VH); }
    drawR1EndGlow(L); },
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
// tide, the stones' rolling, the air and the stings are timed in tests/crags.js). The sheer crag only by its spout;
// the tunnel the only way past the guard's crag; no way down off the arch till the slab is broken out; past the
// door only once it is open
const r1Set = (seated, door) => L => { R1_K.forEach(k => k.stone = null);
  seated.forEach(i => carrySeat(R1_CARRY, R1_CARRY.stones[i], R1_K[i])); if(door){ L.burst = R1_BURST; r1Break(L, true); }   // (the burst spent)
  R1_SPOUTS.forEach(S => S.k = S.on() ? 1 : 0);
  if(door){ R1_DOOR.h = 0; R1_DOOR.reach = 1; } };
R1.reach = {
  prepare(L){ L.open = null; L.air.off = true; L.calm = true; STING.n = 1; L.reachMode = true;   // (no shoal: the shapes only)
    R1_LANCERS.forEach(F => F.mode = 'gone'); R1_FISH.mode = 'gone'; R1_FISH.a = 0; },
  goals: [{name: 'the first crag\'s top', x0: 372, x1: 398, y: 32},
          {name: 'the trough\'s lee', x0: 742, x1: 798, y: 256},
          {name: 'the sheer crag\'s top', x0: 816, x1: 944, y: 100},
          {name: 'the guard\'s crag\'s top', x0: R1_TUN.x0, x1: R1_TUN.x1, y: R1_TUN.top},
          {name: 'through the tunnel', x0: 1270, x1: 1300, y: 244},
          {name: 'the tall crag\'s top', x0: 1386, x1: 1414, y: 56},
          {name: 'the weed', x0: 1536, x1: 1564, y: 256},
          {name: 'the egg in the hollow', x0: R1_HOLLOW.x1 - 14, x1: R1_HOLLOW.x1, y: 256},
          {name: 'the view', x0: 1800, x1: 1824, y: 42},
          {name: 'the rock', x0: R1_ROCK.x0, x1: R1_ROCK.x1, y: R1_ROCK.top},
          {name: 'the breath before the nest', x0: 2278, x1: 2292, y: 108},
          {name: 'the nest crag\'s top', x0: 2426, x1: 2462, y: 60},
          {name: 'the arch', x0: 2470, x1: 2640, y: R1_ARCH.top},
          {name: 'the arch\'s far end', x0: 2700, x1: 2750, y: R1_ARCH.top},
          {name: 'under the arch', x0: 2530, x1: 2750, y: 256},
          {name: 'by the door', x0: R1_DOOR.x + 14, x1: 2500, y: 256},
          {name: 'past the door', x0: 2420, x1: R1_DOOR.x - 2, y: 256},
          {name: 'the coral\'s chamber', x0: R1_CH.x0 + 4, x1: R1_CH.x1 - 4, y: R1_CH.floor}],   // (last: the way on)
  states: [
    {name: 'nothing seated', set: r1Set([]),
     expect: {'the first crag\'s top': true, 'the trough\'s lee': true, 'the sheer crag\'s top': false, 'the guard\'s crag\'s top': false,
              'through the tunnel': false, 'the egg in the hollow': false, 'the view': false, 'past the door': false, 'the coral\'s chamber': false}},
    {name: 'the trough\'s socket blowing', set: r1Set([0]),
     expect: {'the first crag\'s top': true, 'the trough\'s lee': true, 'the sheer crag\'s top': true, 'the guard\'s crag\'s top': false,
              'through the tunnel': true, 'the tall crag\'s top': true, 'the weed': true, 'the egg in the hollow': true, 'the view': true, 'the rock': true,
              'the breath before the nest': true, 'the nest crag\'s top': true, 'the arch': true, 'the arch\'s far end': true,
              'under the arch': false, 'by the door': false, 'past the door': false, 'the coral\'s chamber': false}},
    {name: 'both seated (the nest\'s burst spent), the door open', set: r1Set([0, 1], true),
     expect: {'the first crag\'s top': true, 'the trough\'s lee': true, 'the sheer crag\'s top': true, 'the guard\'s crag\'s top': false,
              'through the tunnel': true, 'the tall crag\'s top': true, 'the weed': true, 'the egg in the hollow': true, 'the view': true, 'the rock': true,
              'the breath before the nest': true, 'the nest crag\'s top': true, 'the arch': true, 'the arch\'s far end': true,
              'under the arch': true, 'by the door': true, 'past the door': true, 'the coral\'s chamber': true}},
  ],
};
