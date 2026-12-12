// ═══ The Reef, level 2 (the shapes and the play; how it looks: game/reef2-art.js) ═══
// DESIGN.md, The Reef, level 2 (the owner's design). The makers' current brought them here, out of the Crags. It
// opens in the dark and ends in the dark, and between them he pushes his way up and out to the mural:
//   0 THE DARK ROOM  a single room, almost black, dusty, old; a flat puddle on its left. No music: only drips, far off
//                    and echoing. After three beats Barnes and Jelly crawl out of the puddle, with great difficulty.
//                    She glows teal; she flickers grey for a beat, dull, the wrong colour; then her light goes out
//   1 THE CORAL      the black is punctured by an orange light, and the circle of it becomes the coral (the mural's
//                    coral). His to walk to, in the dark. There an orb of teal joins the orange: she comes round,
//                    stretches for it, glows and shivers with success, and puts it in his pack
//   2 THE STAIR      her ancient door (her keys): grey daylight, the makers' stair going up, east. He can run up it.
//                    The level's song begins here
//   3 THE FIRST PUSH a narrow passage blocked by a square of old crag-coloured stone. He leans into it; after half a
//                    beat it gives, and the old voice, as he first pushes: "HAVE YOU GOT THE STRENGTH?" Pushed as far
//                    as it goes, it tips out into the next room
//   4 THE ROOM       the puzzle (the owner's: blocks, height, a glowing stone, a pad that looks like a spout's socket
//                    but isn't). The stone up on the highest shelf, east; the blocks the steps up to it: the first
//                    shelf two high (the passage's and the room's: the makers' lift at the lip's end carries each up,
//                    and off its edge one lands on the other), the second one (the first shelf's). On the floor, the
//                    pad: the stone set in it, no spout: the camera goes to the upper left and a door grinds open, high
//                    over the way he came in, nothing under it. The way there is back up to where the stone lay, and
//                    from there her chute (the room is dry: her bell works in air), gliding west to the door. The egg:
//                    a crawl space off the top shelf, dark
//   5 OUT            up a ramp in the rock, out into grey daylight, sun breaking through the clouds; hope
//   6 THE MURAL      on the reef's crown: the coral lights for good; the sonar pings; the kelp flashes, then dark
//   7 THE LEAP       out on the crown the way back seals behind him. After the mural the watchers swoop in and lead
//                    him east along the reef's back to a cliff top; they dive off; Jelly peels off his pack and
//                    beckons; he jumps, and no chute: she wraps round his helmet, and they drop the cliff's height
//                    and into the dark sea like a gannet, with purpose. The end of the Reef
// No air in it: dry the whole way (the dark room's puddle is the current's last, and they're out of it).

// (R2_OY: everything set this far down, for sky over the crown and the ridge east of it)
const R2_OY = 160;
const R2 = newLevel(1440, 400 + R2_OY, {x: 0, y: 0});
LEVEL = R2;
R2.noExit = true;                                             // it ends in the black water
R2.seed = 47;
R2.dust = '#6a625c';
R2.depth = R1.depth;                                         // (engine/depth.js) the Crags' depth: the sky, its clouds and far
                                                              // crags out of focus behind the crown and the mural, as at its start
R2.pace = {walk: 1};                                          // dry stone: his own walk and run

// THE SPACES (the rock is everything else). [x0, x1) and [top, floor)
const R2_A = {x0: 8, x1: 328, top: 282 + R2_OY, floor: 360 + R2_OY};          // the dark room
const R2_POOL = {x0: 16, x1: 70, bot: 372 + R2_OY, surf: 361 + R2_OY};        // its puddle: the current's last, flush with the floor
const R2_CORAL = {x: 238, y: 352 + R2_OY, plinth: [228, 248]};          // the coral on a low rock (x its middle, y its foot)
const R2_STAIR = {x0: 340, x1: 580, y0: 360 + R2_OY, head: 34};       // the makers' stair: a step of 1 to each 2 (run up it)
const r2StairY = x => R2_STAIR.y0 - Math.floor((x - R2_STAIR.x0) / 2);   // (240 + R2_OY at its top)
const R2_C = {x0: 580, x1: 760, floor: 240 + R2_OY, roof: 214 + R2_OY, lip: 848};   // the narrow passage (its floor runs on as a lip, to the lift)
const R2_D = {x0: 760, x1: 1060, floor: 324 + R2_OY, top: 60 + R2_OY};        // the puzzle room
const R2_L1 = {x0: 870, top: 224 + R2_OY}, R2_L2 = {x0: 960, top: 144 + R2_OY}, R2_E = {x0: 1000, top: 106 + R2_OY};   // its shelves, to its east wall
// (the first shelf: two blocks high from the floor, one block short from one. The passage's lip under the door's
// ledge: too low a roof over it to jump to the first shelf from it, so the blocks must go down)
// THE MAKERS' LIFT: a plate at the lip's end, between it and the first shelf's foot. It rests on the room's floor;
// a block on it (its middle over it, still, and him not leaning on it) and it hums, and rises to the lip; carrying what's on it (him too). Up there, with
// a block on it, it waits a while and goes down again (and up: it goes on so while a block's on it); empty, it soon
// goes down and stays. Under it on its way down (him or a block): it waits. A stop on its west edge: a block on it
// up top can't be pushed west, into the passage (he'd be on the wrong side of it there for good)
const R2_LIFT = {x: 814, w: 34, h: 6, y: R2_D.floor, t: 'g', lo: R2_D.floor, hi: R2_C.floor};
const R2_LIFT_T = {hum: 50, high: 240, empty: 60};             // frames: loaded before it rises; up top, loaded / empty
const R2_DL = {x0: 760, x1: 856, top: 200 + R2_OY, h: 12};            // the door's ledge, high on the west wall
const R2_NOOK = {x0: 1060, x1: 1096, roof: 86 + R2_OY};               // the crawl space off the top shelf (the egg)
const R2_UP = {x0: 600, floor: 200 + R2_OY, roof: 174 + R2_OY};               // behind the upper door: west, and up the ramp
const R2_RAMP = {x0: 400, x1: 600, head: 30};
const r2RampY = x => R2_UP.floor - Math.floor((R2_RAMP.x1 - x) / 2);   // (100 + R2_OY at its top)
const R2_TOP = {x1: 440, ground: 100 + R2_OY, edge: 400};             // the reef's crown, open to the sky (its ground to x 400)
// THE RIDGE: the reef's back, east of the crown and over the rooms, to the cliff top. Its bed (R2_RIDGE: [x, its
// ground]) dips and climbs; on it the crags stand as the Crags' do (R2_CRAGS: [x0, x1, top], tier on tier, each a
// jump up), painted by the Crags' own painter: a stack to climb over, a dip, a tall stack, a low one, and the cliff's
// own stack, sheer on its sea side. His ground (r2RidgeY): the bed, or the highest tier over it
const R2_RIDGE = [[440, 80], [600, 80], [600, 124], [716, 124], [716, 84], [748, 84], [748, 44], [1000, 40], [1260, 38]].map(([x, y]) => [x, y + R2_OY]);
const R2_CRAGS = [[476, 560, 44], [492, 544, 6], [800, 940, 4], [818, 920, -34], [836, 900, -70], [1020, 1076, 2], [1120, 1260, 0], [1140, 1260, -40], [1170, 1260, -78]].map(([x0, x1, t]) => [x0, x1, t + R2_OY]);
function r2BedY(x){ const R = R2_RIDGE;
  for(let i = 1; i < R.length; i++){ const [x0, y0] = R[i - 1], [x1, y1] = R[i]; if(x < x1) return Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0)); }
  return R[R.length - 1][1]; }
function r2RidgeY(x){ let y = r2BedY(x); for(const [x0, x1, t] of R2_CRAGS) if(x >= x0 && x < x1 && t < y) y = t; return y; }
// THE CLIFF: the ridge's end, a sheer drop to the sea. Its face (r2CliffX: where the rock ends, row by row) goes on below
// the level's foot: the dive is painted on down it (R2_STRIP: the rock from x0 east, painted once, down to h)
const R2_CLIFF = {x: 1260, top: r2RidgeY(1259)};
const R2_STRIP = {x0: 1104, w: 180, h: 2700};
function r2CliffX(y){ const C = R2_CLIFF, d = y - C.top; if(d < 10) return C.x;
  const k = d % 260; if(k > 150 && k < 162) return C.x + 3;                                    // a ledge, jutting
  return Math.round(C.x - 2 - 6 * (0.5 + 0.5 * Math.sin(d * 0.029)) - 4 * (0.5 + 0.5 * Math.sin(d * 0.083 + 1.3)) - Math.min(4, (d - 10) * 0.2)); }
const r2CliffRock = (x, y) => x < r2CliffX(y) && y >= r2RidgeY(x);
function r2Open(x, y){
  if(x >= R2_STRIP.x0) return !r2CliffRock(x, y);                                             // the cliff, and the air off it
  if(x < R2_TOP.x1 && y < R2_TOP.ground) return true;                                          // the sky
  if(x >= R2_TOP.x1 && y < r2RidgeY(x)) return true;                                           // over the ridge
  if(x >= R2_RAMP.x0 && x < R2_TOP.x1 && y < r2RampY(x)) return true;
  if(x >= R2_TOP.x1 && x < R2_RAMP.x1 && y >= r2RampY(x) - R2_RAMP.head && y < r2RampY(x)) return true;   // the ramp
  if(x >= R2_UP.x0 && x < R2_D.x0 && y >= R2_UP.roof && y < R2_UP.floor) return true;           // the upper passage
  if(x >= R2_A.x0 && x < R2_A.x1 && y >= R2_A.top && y < R2_A.floor) return !(x >= 316 && y < 320 + R2_OY);   // the dark room (rock over its door)
  if(x >= R2_POOL.x0 && x < R2_POOL.x1 && y >= R2_A.floor && y < R2_POOL.bot) return true;
  if(x >= R2_A.x1 && x < R2_STAIR.x0 && y >= R2_STAIR.y0 - R2_STAIR.head && y < R2_STAIR.y0) return true;
  if(x >= R2_STAIR.x0 && x < R2_STAIR.x1 && y >= r2StairY(x) - R2_STAIR.head && y < r2StairY(x)) return true;
  if(x >= R2_C.x0 && x < R2_D.x0 && y >= R2_C.roof && y < R2_C.floor) return true;
  if(x >= R2_D.x0 && x < R2_D.x1 && y >= R2_D.top && y < R2_D.floor){
    if(x < R2_LIFT.x && y >= R2_C.floor && y < R2_C.floor + 8) return false;                    // the lip
    if(x < R2_DL.x1 && y >= R2_DL.top && y < R2_DL.top + R2_DL.h) return false;                 // the door's ledge
    if((x >= R2_L1.x0 && y >= R2_L1.top) || (x >= R2_L2.x0 && y >= R2_L2.top) || (x >= R2_E.x0 && y >= R2_E.top)) return false;
    return true; }
  if(x >= R2_NOOK.x0 && x < R2_NOOK.x1 && y >= R2_NOOK.roof && y < R2_E.top) return true;
  return false;
}
// the rock as solids: each column's runs of rock, neighbouring columns that match joined into one
{ const cols = [];
  for(let x = 0; x < R2.w; x++){ const runs = []; let y0 = -1;
    for(let y = 0; y <= R2.h; y++){ const s = y < R2.h && !r2Open(x, y); if(s && y0 < 0) y0 = y; if(!s && y0 >= 0){ runs.push([y0, y]); y0 = -1; } }
    cols.push(runs.map(r => r.join(',')).join(';')); }
  for(let x = 0; x < R2.w;){ let x1 = x + 1; while(x1 < R2.w && cols[x1] === cols[x]) x1++;
    if(cols[x]) for(const r of cols[x].split(';')){ const [a, b] = r.split(',').map(Number); kitSolid(x, a, x1 - x, b - a, 'stone'); R2.solids[R2.solids.length - 1].slope = true; }
    x = x1; } }

// THE DOORS. Hers, at the dark room's east end (she opens it once the coral is in his pack); the upper one, the
// makers', in the puzzle room's west wall over its ledge: the pad opens it, not her
const R2_DOOR = newAlienDoor({x: 316, y: 320 + R2_OY, h: 40, near: -999});
const R2_UPDOOR = newAlienDoor({x: 748, y: R2_UP.roof, h: R2_UP.floor - R2_UP.roof, near: -999});
R2.solids.push(R2_DOOR, R2_UPDOOR);

// THE BLOCKS (the kit's): the passage's, the room's, and the one on the first shelf. The passage's, pushed off the
// lip's end, drops onto the lift and rides it back up to the lip: off its far edge it falls to the first shelf's
// foot. The room's, pushed onto the lift, rides up too, and off its edge lands on the first: two high, the first
// shelf's step. On the room's floor, pushed against its west wall, one can't be brought back: it sinks and rises
// on the floor under the lip. The shelf's, pushed off its shelf, rises on it again
const R2_BLOCK_PAL = ['#14070e', '#2a1218', '#3e1c22', '#56282c', '#6c3634', '#844a40'];   // (the kit's look; drawn as the makers' instead: drawMakersBlock)
const R2_K0 = newBlock({x: 640, y: R2_C.floor - 20, pal: R2_BLOCK_PAL});
const R2_K2 = newBlock({x: 786, y: R2_D.floor - 20, pal: R2_BLOCK_PAL});
const R2_RISE = {x: 786, y: R2_D.floor - 20};                   // where one lost in the room rises: on its floor, under the lip
const R2_K1 = newBlock({x: R2_L1.x0 + 20, y: R2_L1.top - 20, pal: R2_BLOCK_PAL});
const R2_BLOCKS = [R2_K0, R2_K2, R2_K1];
const r2Stacked = () => { const [a, b] = R2_K0.y > R2_K2.y ? [R2_K0, R2_K2] : [R2_K2, R2_K0];   // the two, one on the other at the first shelf's foot
  return a.y + a.h === R2_D.floor && Math.abs(b.y + b.h - a.y) < 0.6 && Math.abs(b.x - a.x) < 10 && a.x + a.w > R2_L1.x0 - 12; };
R2.solids.push(...R2_BLOCKS, R2_LIFT);
const R2_LEAN_FIRST = 30;                                      // (the owner's: "after half a beat it gives way")
const R2_VOICE = {text: 'HAVE YOU GOT THE STRENGTH?', len: 260};   // the old voice, as he first pushes (the owner's)

// the lift's: what rides it (a block with its middle over it, or over a block that rides; him likewise going up,
// and going down only if nothing else holds him up: half on the lip, it leaves him there), and its going
const r2Over = (b, a) => !b.sink && Math.abs(b.y + b.h - a.y) < 0.6 && b.x + b.w / 2 >= a.x && b.x + b.w / 2 < a.x + a.w;
const r2OnLift = b => r2Over(b, R2_LIFT);
function r2LiftRiders(){ const ride = [R2_LIFT];
  for(let more = true; more;){ more = false;
    for(const b of R2_BLOCKS) if(!ride.includes(b) && ride.some(a => r2Over(b, a))){ ride.push(b); more = true; } }
  const feet = P.y + P.h, s = LEVEL.colliders.filter(c => c.t === 'g' && c.h > 0 && Math.abs(c.y - feet) < 0.6 && c.x < P.x + P.w && c.x + c.w > P.x);
  const up = P.grnd && ride.some(a => Math.abs(feet - a.y) < 0.6 && P.x + P.w / 2 >= a.x && P.x + P.w / 2 < a.x + a.w);
  return {blocks: ride.slice(1), him: up, himDown: up && s.every(c => ride.includes(c))}; }
function r2LiftTick(L){
  const F = R2_LIFT, S = L.lift, T = R2_LIFT_T; if(S.frozen) return;
  const R = r2LiftRiders(), loaded = R.blocks.some(b => r2OnLift(b) && !b.fall && !b.tip), leant = R.blocks.some(b => b.lean > 0);
  const move = dy => {                                                                         // all of it, or (something in its way) none
    const him = dy < 0 ? R.him : R.himDown, free = [...R2_BLOCKS.filter(b => !R.blocks.includes(b) && !b.sink).map(b => [b.x, b.y, b.w, b.h]), ...(him ? [] : [[P.x, P.y, P.w, P.h]])];
    if(free.some(([x, y, w, h]) => ov(F.x, F.y + dy, F.w, F.h, x, y, w, h))) return false;
    if(dy < 0){ const rock = LEVEL.colliders.filter(c => c !== F && !R.blocks.includes(c) && c.t === 'g' && c.h > 0);
      const on = [...R.blocks.map(b => [b.x, b.y, b.w, b.h]), ...(him ? [[P.x, P.y, P.w, P.h]] : [])];
      if(on.some(([x, y, w, h]) => rock.some(c => ov(x, y + dy, w, h, c.x, c.y, c.w, c.h)))) return false; }
    F.y += dy; for(const b of R.blocks) b.y += dy; if(him) P.y += dy; return true; };
  const thud = () => { SND.sfx('land', 0.6, kitPan(F.x), 0.8); SND.sfx('give', 0.6, kitPan(F.x), 0.7, blockWet()); };
  if(S.m === 'low'){ S.wait = loaded && !leant ? S.wait + 1 : 0;                              // (him leaning on one: it waits for him)
    if(S.wait === 1) SND.sfx('hum', 0.8, kitPan(F.x), 0.5, 0.6);                                // it feels the weight: a hum
    if(S.wait >= T.hum){ S.m = 'up'; S.wait = 0; SND.sfx('rumble', 0.8, kitPan(F.x), 0.4); } }
  else if(S.m === 'up'){ if(move(-1) && F.y <= F.hi){ S.m = 'high'; S.wait = 0; thud(); } }
  else if(S.m === 'high'){ S.wait = leant ? 0 : S.wait + 1;
    if(S.wait >= (loaded ? T.high : T.empty)){ S.m = 'down'; S.wait = 0; SND.sfx('rumble', 0.6, kitPan(F.x), 0.35); } }
  else if(S.m === 'down'){ if(move(1) && F.y >= F.lo){ S.m = 'low'; S.wait = 0; thud(); } }
}

// THE STONE AND THE PAD: the stone glowing on the top shelf; the pad on the floor below the door's ledge, a spout's
// socket to look at, and no spout
const R2_PAD = newSocket({x: 772, y: R2_D.floor});
const R2_CARRY = {stones: [{x: 1040, y: R2_E.top}].map(newCarryStone), sockets: [R2_PAD],
  onSeat: k => { const L = LEVEL; if(k === R2_PAD && !L.upOpen) L.trip = {t: 0}; }};
const R2_TRIP = {to: 50, open: 60, lamps: [78, 138], hold: 168, back: 208};   // the camera's trip: up the channel with its light to the door,
// which opens; then along the lamps as they light, the glide's way, from the door's ledge up to the top shelf's edge (the
// owner's: he didn't know he could get that far; her chute can); and back to him
const R2_LAMPS = Array.from({length: 9}, (_, i) => { const u = i / 8;
  return {x: Math.round(R2_DL.x1 + 4 + (R2_E.x0 - 6 - R2_DL.x1 - 4) * u), y: Math.round(R2_DL.top - 12 - (R2_DL.top - R2_E.top) * u + Math.sin(u * Math.PI) * 6)}; });
const r2LampAt = k => { const a = R2_LAMPS[0], b = R2_LAMPS[R2_LAMPS.length - 1]; return {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k}; };
// the channel cut from the pad up the room's west wall to the upper door: dead until the stone is seated, then the
// light runs up it. Its corners, pad to door; r2ChanAt(k) the point k (0-1) along it
const R2_CHAN = [[R2_PAD.x, R2_D.floor + 3], [862, R2_D.floor + 3], [862, R2_DL.top - 4], [R2_UPDOOR.x + 12, R2_DL.top - 4]];
const R2_CHAN_LEN = R2_CHAN.slice(1).reduce((s, q, i) => s + Math.abs(q[0] - R2_CHAN[i][0]) + Math.abs(q[1] - R2_CHAN[i][1]), 0);
function r2ChanAt(k){ let d = k * R2_CHAN_LEN;
  for(let i = 1; i < R2_CHAN.length; i++){ const [x0, y0] = R2_CHAN[i - 1], [x1, y1] = R2_CHAN[i], l = Math.abs(x1 - x0) + Math.abs(y1 - y0);
    if(d <= l) return {x: x0 + Math.sign(x1 - x0) * d, y: y0 + Math.sign(y1 - y0) * d}; d -= l; }
  const [x, y] = R2_CHAN[R2_CHAN.length - 1]; return {x, y}; }
// his steps: the stone tap, soft, in a big empty room's reverb with an echo off its far walls; closer in the stair
// and the passages; dry outside
function r2StepSound(){ const sp = r2Space(P.x + 5, P.y + P.h - 2);
  return sp === 'A' || sp === 'D' ? {v: 0.6, wet: 0.85, echo: sp === 'D' ? 14 : 11, echoV: 0.35} : sp === 'O' ? {v: 0.8, wet: 0.1} : {v: 0.6, wet: 0.55, echo: 6, echoV: 0.2}; }

R2.colliders = [...R2.solids, ...R2.plats];
R2.spawn = {x: 24, y: R2_POOL.bot - STAND_H};                 // in the puddle
R2.eggs = newEggs('r2', [{x: R2_NOOK.x1 - 8, y: R2_E.top}]);  // in the crawl space off the top shelf, at its dark back

// THE DARK ROOM's scene, in frames (the owner's beats): the room barely there; three beats; they crawl out, with great
// difficulty; she glows; grey for a beat; her light goes out; black; the orange; the coral. Then his to walk
const R2_WAKE = {rise: 40, crawl: 80, out: 235, grey: 255, out2: 290, black: 320, orange: 355, coral: 400, free: 430};   // (about 7 seconds: the owner's, halved)
const R2_CRAWL = [[80, 24, 372], [114, 40, 372], [131, 40, 372], [165, 58, 372], [179, 58, 372], [201, 72, 360], [212, 72, 360], [235, 92, 360]].map(([t, x, b]) => [t, x, b + R2_OY]);   // [t, x, his feet]
function r2CrawlAt(t){ for(let i = 1; i < R2_CRAWL.length; i++){ const [t1, x1, b1] = R2_CRAWL[i], [t0, x0, b0] = R2_CRAWL[i - 1];
    if(t < t1){ const u = Math.max(0, (t - t0) / (t1 - t0)); return {x: x0 + (x1 - x0) * u, bot: b0 + (b1 - b0) * u, moving: x1 !== x0 || b1 !== b0}; } }
  const L = R2_CRAWL[R2_CRAWL.length - 1]; return {x: L[1], bot: L[2], moving: false}; }
// she takes the coral: her light back, her reach, it comes to her, her flare and shiver, into his pack
const R2_TAKE = {wake: 60, reach: [60, 100], pull: [100, 140], flare: [140, 190], pack: [190, 230], end: 240};
const r2NearCoral = () => P.grnd && Math.abs(P.x + P.w / 2 - R2_CORAL.x) < 24 && Math.abs(P.y + P.h - R2_A.floor) < 2;

// THE MURAL, on the crown; the end of an area, the mural's own choreography (game/mural.js): the conch lit (found
// before), the coral flashes in and stays, the sonar's ping, the kelp flashes and drains back: the Deep Run next
const R2_MURAL = {x: 236, y: R2_TOP.ground - 62, w: 74, h: 46, x0: 220};
const R2_END = {reach: [16, 50], lit: 56, ping: 100, kelp: 180, end: 316};
const R2_MURAL_END = {light: 1, before: 1, at: R2_END.lit, hint: [2], hintAt: R2_END.kelp};
const r2AtMural = () => P.grnd && Math.abs(P.y + P.h - R2_TOP.ground) < 1.5 && P.x + P.w / 2 < R2_MURAL.x + R2_MURAL.w / 2 + 6 && P.x < R2_TOP.edge;
// THE WAY BACK SEALS: once he's out on the crown, a makers' slab rises in the ramp's mouth behind him (he turns to see
// it), and the way down is gone. A solid, rising out of the ramp's floor
const R2_SEAL = {x: R2_TOP.x1, w: 12, bot: r2RampY(R2_TOP.x1), top: r2RampY(R2_TOP.x1) - R2_RAMP.head, y: -999, h: 0, t: 'g', mat: 'stone'};
const R2_SEAL_T = {turn: 8, rise: [20, 62], thud: 62, end: 96};
R2.solids.push(R2_SEAL); R2.colliders.push(R2_SEAL);
// THE WATCHERS: after the mural a flock of them swoops in over him from the west, and on east along the ridge,
// waiting for him on its rocks (R2_PERCH, a hop further each time he comes near), to the cliff top
const R2_PERCH = [518, 658, 868, 1048, 1214];
const R2_FLOCK_OFF = [-24, 8, -10, 22, -2, 14, -17];          // each bird's place about a perch (seven of them)
// THE LEAP. At the cliff top they go off it first, diving, one by one. Jelly peels off his pack (the Landing's: a loop
// round his head and out over the drop), and waits there, beckoning. He jumps (his, all of it); she swoops to him and,
// no chute, wraps round his helmet; he tips head down, and they drop: the cliff speeding past, the sea coming up,
// and in, like a gannet. Under: his straight line down, the bubbles after him, her light round his head (her breath:
// the Deep Run next). R2_DIVE in frames and px: the drop's length (the painted cliff run past him), its top speed;
// under: its frames, the fade
const R2_HOVER = {x: R2_CLIFF.x + 34, y: R2_CLIFF.top - 32};
const R2_LEAP = {wake: 120, swoop: 10, wrap: 18, drop: 64};
const R2_DIVE = {len: 1900, vmax: 14, under: 230, fade: [150, 220]};

R2.hints = [];
R2.guides = [];
const R2_G = {coral: {x: R2_CORAL.x, y: R2_A.floor - 24}, door: {x: R2_DOOR.x - 6, y: R2_A.floor - 24}, block: {x: R2_K0.start.x - 8, y: R2_C.floor - 24},
  k0: {x: R2_L1.x0 - 10, y: R2_D.floor - 24}, lift: {x: R2_LIFT.x + 8, y: R2_D.floor - 24}, l1: {x: R2_L1.x0 + 6, y: R2_L1.top - 24}, k1: {x: R2_L2.x0 - 6, y: R2_L1.top - 24},
  e: {x: 1040, y: R2_E.top - 24}, pad: {x: R2_PAD.x, y: R2_D.floor - 24}, dl: {x: 780, y: R2_DL.top - 24}, out: {x: 420, y: R2_TOP.ground - 24}, mural: {x: R2_MURAL.x + 30, y: R2_TOP.ground - 24},
  ridge: k => ({x: R2_PERCH[k] + 30, y: r2RidgeY(R2_PERCH[k] + 30) - 24}), edge: {x: R2_CLIFF.x - 8, y: R2_CLIFF.top - 24}, over: {x: R2_HOVER.x, y: R2_HOVER.y + 6}};

const PLAY_R2 = {
  start(L){
    L.wake = {t: 0}; L.take = null; L.coralGot = false; L.trip = null; L.upOpen = false; L.voice = null; L.pushed = false;
    L.mural = null; L.muralDone = false; L.ping = 0; L.seal = null; L.sealed = false; L.flock = null; L.leap = null; L.noChute = false; L.end = null; L.shake = 0;
    L.chan = 0; L.lamps = 0; L.steps = {d: 6}; L.stepVol = 0.35; L.stepWet = 0.6;
    alienDoorReset(R2_DOOR); alienDoorReset(R2_UPDOOR); R2_SEAL.h = 0; R2_SEAL.y = -999; R2_DOOR.near = -999; R2_UPDOOR.near = -999;
    blocksReset(R2_BLOCKS); R2_LIFT.y = R2_LIFT.lo; L.lift = {m: 'low', wait: 0}; R2_K0.home = {...R2_RISE}; R2_K2.home = {...R2_RISE}; carryReset(R2_CARRY);
    JELLY.grey = false; JELLY.away = false; JELLY.dim = 0; JELLY.sting = 0;
    SND.coralMusic(0); SND.duck(0); r2ArtReset();
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return (!!L.wake && L.wake.t < R2_WAKE.free) || !!L.take || !!L.trip || !!L.mural || !!L.seal || (!!L.leap && L.leap.stage !== 2) || (R2_DOOR.reach > 0 && R2_DOOR.reach < 1); },
  hidePlayer(){ const L = LEVEL; return !!L.leap && L.leap.stage >= 3; },
  hidePauseBtn(){ const L = LEVEL; return !!L.wake && L.wake.t < R2_WAKE.free; },
  downTaken: () => carryTakesDown(R2_CARRY),
  guideNext(){ const L = LEVEL;
    if(L.wake || L.take || L.trip || L.mural || L.seal || (L.leap && L.leap.stage !== 2)) return null;
    if(L.leap) return R2_G.over;
    if(L.flock) return P.x + P.w / 2 > R2_PERCH[R2_PERCH.length - 1] - 50 ? R2_G.edge : R2_G.ridge(L.flock.k);
    if(!L.coralGot) return R2_G.coral;
    if(R2_DOOR.h > 0) return R2_G.door;
    if(!L.upOpen && !P.carry && !r2Stacked()){ const F = R2_LIFT, f = P.y + P.h;                  // the stack:
      const up = [R2_K0, R2_K2].find(b => b.y + b.h === R2_C.floor && b.x + b.w <= F.x + 0.5 && !b.sink);
      if(up) return {x: up.x - 8, y: R2_C.floor - 24};                                            // in the passage: behind its block (off the lip)
      const rides = r2LiftRiders().blocks[0];
      if(rides) return F.y === F.hi && Math.abs(f - F.hi) < 1 ? {x: rides.x - 8, y: F.hi - 24}     // on the lift up top: behind it (off its edge)
        : {x: F.x + 8, y: F.y - 24};                                                                // else: on with it, up
      const foot = [R2_K0, R2_K2].find(b => b.y + b.h === R2_D.floor && b.x + b.w >= R2_L1.x0 - 4);   // (off the edge it lands a pixel or two short of the wall)
      if(!foot) return R2_G.k0;                                                                   // one to the first shelf's foot
      return R2_G.lift; }                                                                         // then the other onto the lift
    if(L.upOpen){ if(P.x < R2_D.x0 || P.y + P.h <= R2_DL.top + 1) return P.x > R2_TOP.x1 ? R2_G.out : R2_G.mural;
      return Math.abs(P.y + P.h - R2_E.top) < 2 ? R2_G.dl : P.y + P.h <= R2_L2.top + 1 ? R2_G.e : P.y + P.h <= R2_L1.top + 1 ? R2_G.k1 : R2_G.k0; }
    if(P.carry) return R2_G.pad;
    if(P.y + P.h > R2_L1.top + 1) return R2_G.l1;
    if(Math.abs(R2_K1.x + 20 - R2_L2.x0) > 2) return R2_G.k1;
    return R2_G.e; },
  tick(){
    const L = LEVEL;
    if(L.wake) r2WakeTick(L);
    if(L.take) r2TakeTick(L);
    if(L.trip) r2TripTick(L);
    if(L.mural) r2MuralTick(L);
    if(L.seal) r2SealTick(L);
    if(L.flock) r2FlockTick(L);
    if(L.leap){ r2LeapTick(L); r2SprayTick(L.leap); }
    if(L.ping > 0) L.ping++;
    updateAlienDoor(R2_DOOR); updateAlienDoor(R2_UPDOOR);      // (here: her reach holds the play; the pad's door opens while the camera's on it)
    if(R2_DOOR.open === 21){ SND.coralMusic(1); SND.sfx('rumble', 1.2, kitPan(R2_DOOR.x), 0.4); }   // the level truly begins
    if(L.shake > 0) L.shake--;
    r2ArtTick(L);
    if(L.end){ L.end.t++; if(L.end.t >= 40 && !gameover){ gameover = true; win = true; overAt = frame; } }
  },
  update(){
    const L = LEVEL;
    if(L.wake && L.wake.t >= R2_WAKE.free) L.wake = null;
    // the pad: a block over it hides it (the stone can't go in under a block)
    const covered = R2_BLOCKS.some(b => b.x < R2_PAD.x + 8 && b.x + b.w > R2_PAD.x - 8 && Math.abs(b.y + b.h - R2_PAD.y) < 1);
    R2_CARRY.sockets = covered && !R2_PAD.stone ? [] : [R2_PAD];
    updateCarry(R2_CARRY);
    r2LiftTick(L);
    updateBlocks(R2_BLOCKS, {
      canPush: (b, d) => { const F = R2_LIFT; if(!r2OnLift(b)) return true;                     // the lift: not while it moves; up top,
        return L.lift.m === 'low' || (L.lift.m === 'high' && d > 0); },                           // not west (its stop)
      lean: b => b === R2_K0 && !L.pushed ? R2_LEAN_FIRST : BLOCK_LEAN,
      onLean: b => { if(b === R2_K0 && !L.voice) L.voice = {t: 0}; },             // the old voice, as he first leans in
      onPush: b => { L.pushed = true; },
      lost: b => b !== R2_K1 ? (b.y + b.h === R2_D.floor && b.x < R2_D.x0 + 1) || (b.x + b.w <= R2_D.x0 && b.y + b.h > R2_C.floor + 1)   // (the room's west wall, the stair:
        : b === R2_K1 ? b.y + b.h > R2_L1.top + 1 || b.x + b.w / 2 < R2_L1.x0 : false,   // (the shelf's: off it, or wedged over its edge under the door's ledge: home)
    });
    if(L.voice) L.voice.t++;
    kitSteps(L.steps, false, r2StepSound());
    if(!L.coralGot && !L.take && r2NearCoral()){ L.take = {t: 0}; P.vx = 0; P.runT = 0; P.dir = P.x + P.w / 2 < R2_CORAL.x ? 1 : -1; }
    if(L.coralGot && R2_DOOR.near < 0 && R2_DOOR.h > 0) R2_DOOR.near = 30;
    if(L.upOpen && !L.sealed && !L.seal && P.grnd && P.x + P.w < R2_TOP.x1 - 16 && P.y + P.h <= R2_TOP.ground + 1){ L.seal = {t: 0}; P.vx = 0; P.runT = 0; }   // out: the way back seals
    if(L.upOpen && !L.muralDone && !L.mural && r2AtMural()){ L.mural = {t: 0}; P.vx = 0; P.runT = 0; P.dir = -1; }
    if(L.flock && !L.leap && r2AtCliff()) r2LeapStart(L);
    if(!L.leap && P.x > R2_CLIFF.x && P.y > R2.h - 60){ P.x = R2_CLIFF.x - 40; P.y = R2_CLIFF.top - P.h; P.vx = 0; P.vy = 0; P.chute = false; P.inv = 60; }   // (off the cliff too soon: back on its top)
  },
  preDraw(){ const L = LEVEL; if(L.shake > 0){ ctx.translate(Math.round(Math.sin(frame * 1.7) * Math.min(2, L.shake / 8)), 0); } },
  drawBackground: (cx, cy) => drawR2Sky(cx, cy),
  drawTerrain: (cx, cy, vh) => drawR2Terrain(cx, cy, vh),
  drawWorld(){ drawR2World(LEVEL); },
  drawWorldFront(){ drawR2Front(LEVEL); },
  drawLight(cx, cy){ drawR2Dark(LEVEL, cx, cy); },
  drawGlow(cx, cy){ drawR2Glow(LEVEL, cx, cy); },
  drawCaption(){ const L = LEVEL, V = L.voice; if(!V || V.t > R2_VOICE.len) return;
    const a = Math.min(1, V.t / 30, (R2_VOICE.len - V.t) / 30); ctx.fillStyle = `rgba(0,0,0,${(0.55 * a).toFixed(2)})`; ctx.fillRect(0, VH - 22, VW, 14);
    drawOldVoice(R2_VOICE.text, VH - 18, a); },
  drawOverlay(){ drawR2Overlay(LEVEL); },
  endDelay: () => 40,
};
R2.play = PLAY_R2;

// ── the scenes ──
function r2WakeTick(L){
  const W = L.wake, t = ++W.t, T = R2_WAKE;
  if(t === 1){ P.crouch = true; P.h = CROUCH_H; P.dir = 1; }
  if(t < T.free){ const c = r2CrawlAt(t); P.x = c.x; P.y = c.bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; W.moving = t >= T.crawl && c.moving;
    if(W.moving && t % 9 === 0) SND.sfx('wade', 0.7, kitPan(P.x), 0.4);
    if(t >= T.crawl && t < T.out && P.x < R2_POOL.x1 + 6 && t % 6 === 0) burst(P.x + 5, R2_POOL.surf, '#4a6a78', 1);   // the water off them
    if(t > T.out && t < T.out + 120 && t % 14 === 0) burst(P.x + 3 + Math.random() * 6, P.y + P.h - 2, '#3a5a68', 1); }
  JELLY.grey = t >= T.grey && t < T.out2 + 20;                  // grey for a beat: dull, the wrong colour
  JELLY.dim = t < T.out2 ? 0 : Math.min(1, (t - T.out2) / (T.black - T.out2));   // then her light goes out
  if(t === T.grey) SND.sfx('hum', 0.45, 0, 0.35);
  if(t === T.out2) SND.sfx('drop', 0.5, 0, 0.4);
  if(t === T.orange) SND.sfx('glint', 0.55, kitPan(R2_CORAL.x), 0.5, 0.8);
  if(t === T.coral) SND.sfx('chime', 0.7, kitPan(R2_CORAL.x), 0.35, 0.6);
}
function r2TakeTick(L){
  const Q = L.take, t = ++Q.t, T = R2_TAKE; P.vx = 0;
  JELLY.dim = Math.max(0, 1 - t / T.wake);                       // an orb of teal joins the orange: she comes round
  if(t === 1) SND.sfx('hum', 0.8, 0, 0.6);
  if(t === T.reach[1]) SND.sfx('glint', 1.0, kitPan(R2_CORAL.x), 0.6);
  if(t === T.flare[0]){ SND.sfx('chime', 1.2, 0, 0.8); SND.sfx('glint', 1.5, 0, 0.5); JELLY.thrill = 50; }   // she glows, and shivers
  if(t === T.pack[1]){ JELLY.thrill = 30; SND.sfx('egg', 0.8, 0, 0.6); }
  if(t >= T.end){ L.take = null; L.coralGot = true; JELLY.dim = 0; }
}
function r2CoralAt(L){                                          // where the coral is: on its rock, to her, into his pack
  const Q = L.take; if(L.coralGot) return null;
  const home = {x: R2_CORAL.x, y: R2_CORAL.y, s: 2}; if(!Q || Q.t < R2_TAKE.pull[0]) return home;
  const pk = {x: P.x + 5 - P.dir * 4, y: P.y + 12}, T = R2_TAKE;
  if(Q.t < T.pull[1]){ const u = ease((Q.t - T.pull[0]) / (T.pull[1] - T.pull[0])); return {x: home.x + (pk.x - home.x) * u, y: home.y + (pk.y - 6 - home.y) * u, s: 2}; }
  if(Q.t < T.pack[0]) return {x: pk.x, y: pk.y - 6 + Math.sin(Q.t * 0.4) * 0.5, s: 2};
  if(Q.t < T.pack[1]) return {x: pk.x, y: pk.y - 2, s: 1};
  return null;
}
function r2TripTick(L){                                         // the stone in the pad: no spout; the light runs up the
  const Q = L.trip, t = ++Q.t, T = R2_TRIP;                     // channel to the door, the camera with it, and it opens;
  if(t === 1){ Q.cx = camX; Q.cy = camY; SND.sfx('chime', 1.1, kitPan(R2_PAD.x), 0.7); SND.sfx('hum', 0.7, kitPan(R2_PAD.x), 0.5, 0.6); }   // then the lamps
  L.chan = Math.min(1, t / T.to);
  L.lamps = Math.max(0, Math.min(1, (t - T.lamps[0]) / (T.lamps[1] - T.lamps[0])));
  const lit = Math.floor(L.lamps * (R2_LAMPS.length - 1) + 0.001);
  if(t >= T.lamps[0] && lit !== Q.lit){ Q.lit = lit; const m = R2_LAMPS[lit]; SND.sfx('glint', 0.8 + lit * 0.06, kitPan(m.x), 0.45, 0.7); }
  const view = (x, y) => ({x: x - VW / 2, y: y - VH * 0.5}), c = r2ChanAt(L.chan), h = r2LampAt(ease(L.lamps));
  const door = view(R2_UPDOOR.x + 12, R2_DL.top), shelf = view(h.x, h.y), me = {x: P.x - VW / 2 + P.w / 2, y: P.y - VH * 0.55};
  const v = t < T.to ? (u => ({x: Q.cx + (view(c.x, c.y).x - Q.cx) * u, y: Q.cy + (view(c.x, c.y).y - Q.cy) * u}))(ease(t / T.to))
    : t < T.lamps[0] ? door : t < T.hold ? shelf
    : (u => ({x: shelf.x + (me.x - shelf.x) * u, y: shelf.y + (me.y - shelf.y) * u}))(ease((t - T.hold) / (T.back - T.hold)));
  camX = Math.max(0, Math.min(WW - VW, v.x)); camY = Math.max(0, Math.min(CAM_MAXY, v.y));
  if(t === T.open){ R2_UPDOOR.reach = 1; SND.sfx('hum', 1, kitPan(R2_UPDOOR.x), 0.8); L.upOpen = true; }
  if(t >= T.back) L.trip = null;
}
function r2MuralTick(L){
  const E = L.mural, t = ++E.t; P.vx = 0; P.dir = -1;
  if(t === 1) R2_MURAL_END.had = muralFound(1);
  if(t === R2_END.reach[1]) SND.sfx('hum', 1, kitPan(R2_MURAL.x), 0.7);
  muralEndSound(t, R2_MURAL_END, kitPan(R2_MURAL.x));
  if(t === R2_END.lit) muralFind(1);                           // the coral: found (kept)
  if(t === R2_END.ping){ L.ping = 1; SND.sfx('ping'); }
  if(t >= R2_END.end){ L.mural = null; L.muralDone = true; L.ping = 0; r2FlockStart(L); }   // and the watchers come
}
// THE WAY BACK SEALS: he turns at the sound; the slab grinds up out of the ramp's floor and thuds home
function r2SealTick(L){
  const Q = L.seal, t = ++Q.t, T = R2_SEAL_T, S = R2_SEAL; P.vx = 0;
  if(t === T.turn) P.dir = 1;
  if(t === T.rise[0]){ SND.sfx('grind', 0.75, kitPan(S.x), 0.8); SND.sfx('rumble', 0.9, kitPan(S.x), 0.45); L.shake = 8; }
  const u = Math.max(0, Math.min(1, (t - T.rise[0]) / (T.rise[1] - T.rise[0])));
  S.h = Math.round((S.bot - S.top) * ease(u)); S.y = S.h > 0 ? S.bot - S.h : -999;   // (none yet: out of the way)
  if(t > T.rise[0] && t < T.rise[1] && t % 5 === 0) burst(S.x + 2 + Math.random() * 8, S.y, '#6a625c', 1);
  if(t === T.thud){ SND.sfx('crash', 0.6, kitPan(S.x), 0.55); SND.sfx('give', 0.7, kitPan(S.x), 0.8); L.shake = 14;
    for(let k = 0; k < 8; k++) burst(S.x + Math.random() * 12, S.top, '#6a625c', 1); }
  if(t >= T.end){ L.seal = null; L.sealed = true; }
}

// THE WATCHERS. A bird's flight: from where it is, over a rise (via), to a spot; it sits there till it's sent on
function r2BirdGo(b, to, wait, via){
  b.from = {x: b.x, y: b.y}; b.to = to; b.wait = wait; b.u = 0; b.go = true;
  b.via = via || {x: (b.x + to.x) / 2, y: Math.min(b.y, to.y) - 26 - Math.abs(to.x - b.x) * 0.12};
  b.dur = Math.max(28, Math.hypot(to.x - b.x, to.y - b.y) / 2.4); }
const r2PerchAt = (k, i) => { const x = R2_PERCH[k] + R2_FLOCK_OFF[i]; return {x, y: r2RidgeY(x)}; };
function r2FlockStart(L){                                       // swooping in from the west, over his head, on to the first rock
  L.flock = {k: 0, t: 0, birds: R2_FLOCK_OFF.map((o, i) => { const b = {x: camX - 16 - i * 14, y: camY + 16 + hash2(i, 41) * 36, face: true};
    r2BirdGo(b, r2PerchAt(0, i), i * 4, {x: P.x + 5 + 30 - i * 6, y: P.y - 46 - hash2(i, 42) * 24}); return b; })};
  creatureCall(camX + 10, 1, 0.9); }
function r2FlockTick(L){
  const F = L.flock; if(!F) return; const t = ++F.t, last = R2_PERCH.length - 1;
  if(t === 26) creatureCall(P.x + 40, 1.08, 0.8);
  if(F.k < last && !L.leap && P.x + P.w / 2 > R2_PERCH[F.k] - 46){ F.k++;                     // he's near: on they go, a hop east
    F.birds.forEach((b, i) => r2BirdGo(b, r2PerchAt(F.k, i), 2 + Math.floor(hash2(i, F.k) * 24)));
    creatureCall(R2_PERCH[F.k - 1], 0.95 + Math.random() * 0.15, 0.7); }
  F.birds.forEach((b, i) => {
    if(b.dive){ r2BirdDive(b, i); return; }
    if(b.go){ if(b.wait > 0){ b.wait--; return; } b.sit = false;
      b.u = Math.min(1, b.u + 1 / b.dur); const q = sh2Bez(b.from, b.via, b.to, ease(b.u)); b.x = q.x; b.y = q.y; b.face = b.to.x >= b.from.x;
      if(b.u >= 1){ b.go = false; b.sit = true; } return; }
    b.face = P.x + P.w / 2 > b.x; b.peck = ((t + i * 37) % 170) < 10; });
}
// off the cliff first: up and out over the drop, and down, folded, head first
function r2BirdDive(b, i){
  const D = b.dive; if(b.gone) return; if(D.wait > 0){ D.wait--; return; } const t = ++D.t;
  if(t === 1){ D.x0 = b.x; D.y0 = b.y; b.sit = false; b.go = false; creatureCall(b.x, 1.05 + i * 0.03, 0.6); }
  if(t <= 26){ const q = sh2Bez({x: D.x0, y: D.y0}, {x: D.x0 + 24, y: D.y0 - 44}, {x: R2_CLIFF.x + 16 + i * 7, y: R2_CLIFF.top - 50 + (i % 3) * 7}, ease(t / 26));
    b.x = q.x; b.y = q.y; b.face = true; return; }
  if(!b.plunge){ b.plunge = true; D.vy = 0.5; }
  D.vy = Math.min(10, D.vy + 0.45); b.y += D.vy; b.x += 0.3;
  if(b.y > R2_CLIFF.top + 320) b.gone = true;
}

// THE LEAP: she peels off his pack (the Landing's: rising, a loop round his head, out over the drop); waits there,
// beckoning, drifting back towards him and out; he jumps
const r2Pack = () => ({x: P.x + 5 - P.dir * 5, y: P.y + P.h - STAND_H + 10});
const r2Head = () => ({x: P.x + 5, y: P.y + P.h - STAND_H - 10});
const r2DiverAt = () => ({x: P.x + 6, y: P.y + P.h - STAND_H + 8});        // his middle (the hero's frame's)
const r2AtCliff = () => P.grnd && P.x + P.w / 2 > R2_CLIFF.x - 60 && Math.abs(P.y + P.h - r2RidgeY(P.x + P.w / 2)) < 2;
function r2LeapStart(L){
  L.leap = {stage: 1, t: 0, j: {...r2Pack(), s: 0}, spray: [], bubbles: []}; JELLY.away = true; L.noChute = true;
  P.vx = 0; P.runT = 0; P.dir = 1; SND.sfx('orb');
  L.flock.birds.forEach((b, i) => { b.dive = {t: 0, wait: 4 + i * 8}; });
}
function r2LeapTick(L){
  const Q = L.leap, J = Q.j, t = ++Q.t, T = R2_LEAP, D = R2_DIVE;
  if(Q.stage === 1){ P.vx = 0;
    const pk = r2Pack(), hd = r2Head();
    if(t < 24){ const u = ease(t / 24); J.x = pk.x + (hd.x - pk.x) * u; J.y = pk.y + (hd.y - pk.y) * u; }
    else if(t < 80){ const a = (t - 24) / 56 * Math.PI * 2; J.x = hd.x + Math.sin(a) * 18; J.y = hd.y - 2 + Math.sin(a * 2) * 4; }
    else { const u = ease((t - 80) / 40); J.x = hd.x + (R2_HOVER.x - hd.x) * u; J.y = hd.y + (R2_HOVER.y - hd.y) * u; }
    J.s = Math.min(1, t / 24);
    if(t >= T.wake){ Q.stage = 2; Q.t = 0; } return; }
  if(Q.stage === 2){ const c = t % 300, k = c > 150 && c < 230 ? Math.sin((c - 150) / 80 * Math.PI) : 0, hd = r2Head();
    J.x = R2_HOVER.x + (hd.x - R2_HOVER.x) * 0.55 * k; J.y = R2_HOVER.y + (hd.y - R2_HOVER.y) * 0.55 * k + Math.sin(frame * 0.08) * 2;
    if(!P.grnd && P.x + P.w / 2 > R2_CLIFF.x + 1){                                      // he's gone off: his jump, his line
      Q.stage = 3; Q.t = 0; Q.fx = J.x; Q.fy = J.y; Q.vx = Math.max(1.3, P.vx); Q.vy = P.vy; Q.a = 0; Q.wrap = 0; P.vx = 0; P.vy = 0; }
    return; }
  if(Q.stage === 3){                                             // she swoops to him and wraps round his helmet; over the top he tips head down
    Q.vy = Math.min(Q.vy + G, 8); P.x += Q.vx; P.y += Q.vy; Q.vx *= 0.985;
    const hd = r2Head();
    if(t <= T.swoop){ const u = ease(t / T.swoop); J.x = Q.fx + (hd.x - Q.fx) * u; J.y = Q.fy + (hd.y - Q.fy) * u; } else { J.x = hd.x; J.y = hd.y; }
    Q.wrap = Math.max(0, Math.min(1, (t - T.swoop) / T.wrap));
    if(t === T.swoop) SND.sfx('chute', 1.35, kitPan(P.x), 0.6);
    if(t === T.swoop + T.wrap){ SND.sfx('chime', 1.2, kitPan(P.x), 0.6); SND.sfx('glint', 1.5, kitPan(P.x), 0.5); JELLY.thrill = 20; }
    if(Q.vy > 0) Q.a += (Math.PI - Q.a) * 0.08;
    const tx = Math.max(R2_STRIP.x0, Math.min(WW - VW, P.x + 5 - VW * 0.45)), ty = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.4));
    camX += (tx - camX) * 0.2; camY += (ty - camY) * 0.15;
    if(P.y > R2_CLIFF.top + T.drop){ const c = r2DiverAt();
      Q.stage = 4; Q.t = 0; Q.s = 0; Q.v = Q.vy; Q.cx = camX; Q.cy = camY; Q.sx = c.x - camX; Q.sy = c.y - camY; Q.px = Q.sx; Q.py = Q.sy; Q.surf = VH + 99;
      Q.wing = [{dx: -30, dy: 34, ph: 0}, {dx: 34, dy: 56, ph: 2}]; SND.sfx('rush', 1, kitPan(P.x), 1); }
    return; }
  if(Q.stage === 4){                                             // the drop: the cliff speeding past, the sea coming up
    Q.v = Math.min(D.vmax, Q.v + 0.16); Q.s += Q.v; Q.a += (Math.PI - Q.a) * 0.12;
    const u = ease(Math.min(1, t / 50)); Q.px = Q.sx + (R2_CLIFF.x + 34 - Q.cx - Q.sx) * u; Q.py = Q.sy + (VH * 0.36 - Q.sy) * u;
    const head = Q.py + 12; Q.surf = head + (D.len - Q.s);           // the sea's surface in his plane, coming up to his head;
    camY = Q.cy + (R2_TOP.ground - 6 - head - Q.cy) * u;                 // the horizon at his eye (the sky's camera: the strip has its own), so
                                                                          // the near sea meets it as he goes in
    for(const w of Q.wing) if(!w.in && Q.surf < Q.py + w.dy + 5){ w.in = true; SND.sfx('splash', 1.5, 0.3, 0.5); r2Spray(Q, Q.px + w.dx, Q.surf, 0.45); }   // the birds go in first
    if(Q.surf <= head){ Q.stage = 5; Q.t = 0; Q.u = 0; L.shake = 12; SND.sfx('plunge', 1, kitPan(P.x), 1); SND.sfx('splash', 0.6, kitPan(P.x), 0.8); r2Spray(Q, Q.px, Q.surf, 1); }
    return; }
  if(Q.stage === 5){                                             // in: the water takes his speed, not his line
    Q.v = Math.max(3.4, Q.v * 0.94); Q.s += Q.v; Q.u += Q.v; Q.surf -= Q.v; Q.a = Math.PI;
    for(const p of Q.spray) p.y -= Q.v;
    if(t % 2 === 0) Q.bubbles.push({x: Q.px - 3 + Math.random() * 6, y: Q.py - 6 + Math.random() * 10, r: Math.random() < 0.3 ? 2 : 1, w: Math.random() * 6});
    for(const b of Q.bubbles){ b.y -= Q.v + 0.6; b.x += Math.sin((b.y + b.w * 9) * 0.12) * 0.3; }
    Q.bubbles = Q.bubbles.filter(b => b.y > -4);
    if(t === 36) SND.sfx('surge', 0.6, 0, 0.7);
    if(t === 96){ SND.sfx('chime', 0.75, 0, 0.45, 0.6); SND.sfx('hum', 0.55, 0, 0.3, 0.6); }
    if(t >= D.under && !L.end) L.end = {t: 0};
  }
}
// the splash: a narrow column straight up (the gannet's: in clean), a ring out along the surface (k: how big)
function r2Spray(Q, x, y, k){
  for(let n = 0; n < 34 * k; n++){ const col = n < 18 * k; Q.spray.push({x: x + (Math.random() - 0.5) * (col ? 4 : 2), y,
    vx: col ? (Math.random() - 0.5) * 0.5 : (Math.random() < 0.5 ? -1 : 1) * (0.8 + Math.random() * 1.8) * k, vy: col ? -(3 + Math.random() * 5) * k : -(0.5 + Math.random() * 1.5),
    life: 34 + Math.random() * 20, col: Math.random() < 0.6 ? '#dceef0' : '#8ac8cc', w: col && Math.random() < 0.4 ? 2 : 1}); }
}
function r2SprayTick(Q){ for(const p of Q.spray){ p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.life--; } Q.spray = Q.spray.filter(p => p.life > 0); }

// his poses: crawling out of the puddle (and still, crouched, in the black). (The dive draws him itself: r2DrawDiver)
defineAbility({id: 'r2pose', pose: () => {
  if(LEVEL !== R2) return null;
  const L = LEVEL;
  if(L.wake && L.wake.t < R2_WAKE.free) return L.wake.moving ? 'crawl' + ((L.wake.t >> 3) & 3) : 'crouch0';
  return null; }});

function drawReefEnd(t){
  ctx.fillStyle = 'rgba(2,6,10,0.85)'; ctx.fillRect(60, 150, VW - 120, 34);
  pxc('THE REEF', 156, '#ff9a5a');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 170, '#6a7498');
}

// what the reach checker (tests/reach.js) should find: the shapes, with the scenes out of it and the lift still, down
// (it doesn't ride it). The room only once the passage's block is off the lip (it bars the way); the first shelf only
// with two stacked at its foot (one there is a block short); the second with the shelf's block at its foot; the
// door's ledge only from the first shelf (the lip's roof too low); through the upper door only once the pad has opened it
const R2_FOOT = R2_L1.x0 - 20;
const r2Set = (k, k1, open) => L => { blocksReset(R2_BLOCKS);          // k: 0 the blocks as they start, 1 the passage's at
  if(k >= 1){ R2_K0.x = R2_FOOT; R2_K0.y = R2_D.floor - 20; }          // the first shelf's foot, 2 the room's on it
  if(k >= 2){ R2_K2.x = R2_FOOT; R2_K2.y = R2_D.floor - 40; }
  if(k1){ R2_K1.x = R2_L2.x0 - 20; }
  if(open){ R2_UPDOOR.h = 0; L.upOpen = true; L.chan = 1; L.lamps = 1; } };
R2.reach = {
  start: {x: 100, y: R2_A.floor},
  everyStateSpots: true,                                       // (the blocks, moved, are new ground)
  prepare(L){ L.lift.frozen = true; L.wake = null; L.take = null; L.coralGot = true; R2_DOOR.h = 0; R2_DOOR.reach = 1; L.trip = null; L.mural = null; L.muralDone = true; L.seal = null; L.sealed = true; L.leap = null; L.flock = null; L.voice = null; },
  goals: [{name: 'the coral', x0: 200, x1: 226, y: R2_A.floor},
          {name: 'the stair\'s top', x0: 560, x1: 576, y: 240 + R2_OY},
          {name: 'the passage', x0: 600, x1: 630, y: R2_C.floor},
          {name: 'the room\'s floor', x0: 780, x1: 830, y: R2_D.floor},
          {name: 'the lip', x0: 770, x1: 800, y: R2_C.floor},
          {name: 'the first shelf', x0: R2_L1.x0, x1: R2_L1.x0 + 16, y: R2_L1.top},
          {name: 'the second shelf', x0: R2_L2.x0, x1: R2_E.x0, y: R2_L2.top},
          {name: 'the top shelf', x0: R2_E.x0, x1: R2_D.x1, y: R2_E.top},
          {name: 'the egg', x0: R2_NOOK.x1 - 14, x1: R2_NOOK.x1, y: R2_E.top},
          {name: 'the door\'s ledge', x0: R2_DL.x0, x1: R2_DL.x1, y: R2_DL.top},
          {name: 'the upper passage', x0: 620, x1: 700, y: R2_UP.floor},
          {name: 'the crown', x0: 300, x1: 380, y: R2_TOP.ground},
          {name: 'the tall stack', x0: 840, x1: 896, y: r2RidgeY(860)},
          {name: 'the cliff top', x0: R2_CLIFF.x - 40, x1: R2_CLIFF.x - 8, y: R2_CLIFF.top}],
  states: [
    {name: 'the blocks where they lie (the passage\'s up in it, barring the way)', set: r2Set(0, false, false),
     expect: {'the coral': true, 'the stair\'s top': true, 'the passage': true, 'the room\'s floor': false, 'the lip': false, 'the first shelf': false, 'the second shelf': false, 'the top shelf': false, 'the door\'s ledge': false, 'the crown': false, 'the cliff top': false}},
    {name: 'the passage\'s block at the first shelf\'s foot (one high)', set: r2Set(1, false, false),
     expect: {'the room\'s floor': true, 'the lip': true, 'the first shelf': false, 'the door\'s ledge': false, 'the crown': false, 'the cliff top': false}},
    {name: 'the room\'s block on it (two high)', set: r2Set(2, false, false),
     expect: {'the first shelf': true, 'the second shelf': false, 'the top shelf': false, 'the door\'s ledge': true, 'the upper passage': false, 'the crown': false, 'the cliff top': false}},
    {name: 'and the shelf\'s block at the second\'s foot, the door shut', set: r2Set(2, true, false),
     expect: {'the first shelf': true, 'the second shelf': true, 'the top shelf': true, 'the egg': true, 'the door\'s ledge': true, 'the upper passage': false, 'the crown': false, 'the cliff top': false}},
    {name: 'all placed, the door open', set: r2Set(2, true, true),
     expect: {'the top shelf': true, 'the door\'s ledge': true, 'the upper passage': true, 'the crown': true, 'the tall stack': true, 'the cliff top': true}},
  ],
};
