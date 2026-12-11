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
//                    but isn't). The stone up on the highest shelf, east; the blocks the steps up to it (one shelf
//                    each: the block from the passage, and one on the first shelf). On the floor below the door, the
//                    pad: the stone set in it, no spout: the camera goes to the upper left and a door grinds open, high
//                    over the way he came in, nothing under it. The way there is back up to where the stone lay, and
//                    from there her chute (the room is dry: her bell works in air), gliding west to the door. The egg:
//                    a crawl space off the top shelf, dark
//   5 OUT            up a ramp in the rock, out into grey daylight, sun breaking through the clouds; hope
//   6 THE MURAL      on the reef's crown: the coral lights for good; the sonar pings; the kelp flashes, then dark
//   7 THE FALL       the land tilts: they are tossed down it into black water. Her glow fades, teal, deep green,
//                    navy, black: the last colour on screen, swallowed by the water. The end of the Reef
// No air in it: dry the whole way (the dark room's puddle is the current's last, and they're out of it).

const R2 = newLevel(1120, 400, {x: 0, y: 0});
LEVEL = R2;
R2.noExit = true;                                             // it ends in the black water
R2.seed = 47;
R2.dust = '#6a625c';
R2.depth = R1.depth;                                         // (engine/depth.js) the Crags' depth: the sky, its clouds and far
                                                              // crags out of focus behind the crown and the mural, as at its start
R2.pace = {walk: 1};                                          // dry stone: his own walk and run

// THE SPACES (the rock is everything else). [x0, x1) and [top, floor)
const R2_A = {x0: 8, x1: 328, top: 282, floor: 360};          // the dark room
const R2_POOL = {x0: 16, x1: 70, bot: 372, surf: 361};        // its puddle: the current's last, flush with the floor
const R2_CORAL = {x: 238, y: 352, plinth: [228, 248]};          // the coral on a low rock (x its middle, y its foot)
const R2_STAIR = {x0: 340, x1: 580, y0: 360, head: 34};       // the makers' stair: a step of 1 to each 2 (run up it)
const r2StairY = x => R2_STAIR.y0 - Math.floor((x - R2_STAIR.x0) / 2);   // (240 at its top)
const R2_C = {x0: 580, x1: 760, floor: 240, roof: 214, lip: 774};   // the narrow passage (its floor runs on as a lip)
const R2_D = {x0: 760, x1: 1060, floor: 330, top: 60};        // the puzzle room
const R2_L1 = {x0: 850, top: 250}, R2_L2 = {x0: 940, top: 170}, R2_E = {x0: 980, top: 106};   // its shelves, to its east wall
const R2_DL = {x0: 760, x1: 800, top: 200, h: 8};            // the door's ledge, high on the west wall
const R2_NOOK = {x0: 1060, x1: 1096, roof: 86};               // the crawl space off the top shelf (the egg)
const R2_UP = {x0: 600, floor: 200, roof: 174};               // behind the upper door: west, and up the ramp
const R2_RAMP = {x0: 400, x1: 600, head: 30};
const r2RampY = x => R2_UP.floor - Math.floor((R2_RAMP.x1 - x) / 2);   // (100 at its top)
const R2_TOP = {x1: 440, ground: 100, edge: 400};             // the reef's crown, open to the sky (its ground to x 400)
function r2Open(x, y){
  if(x < R2_TOP.x1 && y < R2_TOP.ground) return true;                                          // the sky
  if(x >= R2_RAMP.x0 && x < R2_TOP.x1 && y < r2RampY(x)) return true;
  if(x >= R2_TOP.x1 && x < R2_RAMP.x1 && y >= r2RampY(x) - R2_RAMP.head && y < r2RampY(x)) return true;   // the ramp
  if(x >= R2_UP.x0 && x < R2_D.x0 && y >= R2_UP.roof && y < R2_UP.floor) return true;           // the upper passage
  if(x >= R2_A.x0 && x < R2_A.x1 && y >= R2_A.top && y < R2_A.floor) return !(x >= 316 && y < 320);   // the dark room (rock over its door)
  if(x >= R2_POOL.x0 && x < R2_POOL.x1 && y >= R2_A.floor && y < R2_POOL.bot) return true;
  if(x >= R2_A.x1 && x < R2_STAIR.x0 && y >= R2_STAIR.y0 - R2_STAIR.head && y < R2_STAIR.y0) return true;
  if(x >= R2_STAIR.x0 && x < R2_STAIR.x1 && y >= r2StairY(x) - R2_STAIR.head && y < r2StairY(x)) return true;
  if(x >= R2_C.x0 && x < R2_D.x0 && y >= R2_C.roof && y < R2_C.floor) return true;
  if(x >= R2_D.x0 && x < R2_D.x1 && y >= R2_D.top && y < R2_D.floor){
    if(x < R2_C.lip && y >= R2_C.floor && y < R2_C.floor + 8) return false;                    // the lip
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
const R2_DOOR = newAlienDoor({x: 316, y: 320, h: 40, near: -999});
const R2_UPDOOR = newAlienDoor({x: 748, y: R2_UP.roof, h: R2_UP.floor - R2_UP.roof, near: -999});
R2.solids.push(R2_DOOR, R2_UPDOOR);

// THE BLOCKS (the kit's): the passage's, and the one on the first shelf. The passage's tips out into the room and
// lands on its floor (its home from then on); pushed against the room's west wall it can't be brought back, so it
// sinks and rises where it landed. The shelf's, pushed off its shelf, rises on it again
const R2_BLOCK_PAL = ['#14070e', '#2a1218', '#3e1c22', '#56282c', '#6c3634', '#844a40'];   // old crag-coloured stone
const R2_K0 = newBlock({x: 640, y: R2_C.floor - 20, pal: R2_BLOCK_PAL});
const R2_K1 = newBlock({x: R2_L1.x0 + 20, y: R2_L1.top - 20, pal: R2_BLOCK_PAL});
const R2_BLOCKS = [R2_K0, R2_K1];
R2.solids.push(...R2_BLOCKS);
const R2_LEAN_FIRST = 30;                                      // (the owner's: "after half a beat it gives way")
const R2_VOICE = {text: 'HAVE YOU GOT THE STRENGTH?', len: 260};   // the old voice, as he first pushes (the owner's)

// THE STONE AND THE PAD: the stone glowing on the top shelf; the pad on the floor below the door's ledge, a spout's
// socket to look at, and no spout
const R2_PAD = newSocket({x: 812, y: R2_D.floor});
const R2_CARRY = {stones: [{x: 1040, y: R2_E.top}].map(newCarryStone), sockets: [R2_PAD],
  onSeat: k => { const L = LEVEL; if(k === R2_PAD && !L.upOpen) L.trip = {t: 0}; }};
const R2_TRIP = {to: 50, open: 60, lamps: [78, 138], hold: 168, back: 208};   // the camera's trip: up the channel with its light to the door,
// which opens; then along the lamps as they light, the glide's way, from the door's ledge up to the top shelf's edge (the
// owner's: he didn't know he could get that far; her chute can); and back to him
const R2_LAMPS = Array.from({length: 9}, (_, i) => { const u = i / 8;
  return {x: Math.round(R2_DL.x1 + 4 + (R2_E.x0 - 6 - R2_DL.x1 - 4) * u), y: Math.round(R2_DL.top - 12 - (R2_DL.top - R2_E.top) * u + Math.sin(u * Math.PI) * 6)}; });
const r2LampAt = k => { const a = R2_LAMPS[0], b = R2_LAMPS[R2_LAMPS.length - 1]; return {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k}; };
const R2_GLANCE = {to: 40, hold: 110, back: 150};             // the first lift: the camera glances down at the pad, calling, and back
// the channel cut from the pad up the room's west wall to the upper door: dead until the stone is seated, then the
// light runs up it. Its corners, pad to door; r2ChanAt(k) the point k (0-1) along it
const R2_CHAN = [[R2_PAD.x - 9, R2_D.floor - 3], [806, R2_D.floor - 3], [806, R2_DL.top - 4], [R2_UPDOOR.x + 12, R2_DL.top - 4]];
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
const R2_CRAWL = [[80, 24, 372], [114, 40, 372], [131, 40, 372], [165, 58, 372], [179, 58, 372], [201, 72, 360], [212, 72, 360], [235, 92, 360]];   // [t, x, his feet]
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
// THE FALL: the land tilts about its east end (the crown's edge), and they are tossed down it into black water
const R2_TILT = {pivot: R2_TOP.edge, rumble: 24, tip: 70, max: 0.32, surf: 232, sink: 80, fade: [30, 190], end: 230};
// her glow as the water takes it: teal, deep green, navy, black
const R2_SWALLOW = ['#4ae0c4', '#1f7a4a', '#14305a', '#04060a'];

R2.hints = [];
R2.guides = [];
const R2_G = {coral: {x: R2_CORAL.x, y: R2_A.floor - 24}, door: {x: R2_DOOR.x - 6, y: R2_A.floor - 24}, block: {x: R2_K0.start.x - 8, y: R2_C.floor - 24},
  k0: {x: R2_L1.x0 - 10, y: R2_D.floor - 24}, l1: {x: R2_L1.x0 + 6, y: R2_L1.top - 24}, k1: {x: R2_L2.x0 - 6, y: R2_L1.top - 24},
  e: {x: 1040, y: R2_E.top - 24}, pad: {x: R2_PAD.x, y: R2_D.floor - 24}, dl: {x: 780, y: R2_DL.top - 24}, out: {x: 420, y: R2_TOP.ground - 24}, mural: {x: R2_MURAL.x + 30, y: R2_TOP.ground - 24}};

const PLAY_R2 = {
  start(L){
    L.wake = {t: 0}; L.take = null; L.coralGot = false; L.trip = null; L.upOpen = false; L.voice = null; L.pushed = false;
    L.mural = null; L.muralDone = false; L.ping = 0; L.tilt = null; L.end = null; L.shake = 0; L.k0Landed = false;
    L.glance = null; L.lifted = false; L.chan = 0; L.lamps = 0; L.steps = {d: 6}; L.stepVol = 0.35; L.stepWet = 0.6;
    alienDoorReset(R2_DOOR); alienDoorReset(R2_UPDOOR); R2_DOOR.near = -999; R2_UPDOOR.near = -999;
    blocksReset(R2_BLOCKS); carryReset(R2_CARRY);
    JELLY.grey = false; JELLY.away = false; JELLY.dim = 0; JELLY.sting = 0;
    SND.coralMusic(0); SND.duck(0); r2ArtReset();
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return (!!L.wake && L.wake.t < R2_WAKE.free) || !!L.take || !!L.trip || !!L.glance || !!L.mural || !!L.tilt || (R2_DOOR.reach > 0 && R2_DOOR.reach < 1); },
  hidePauseBtn(){ const L = LEVEL; return !!L.wake && L.wake.t < R2_WAKE.free; },
  downTaken: () => carryTakesDown(R2_CARRY),
  guideNext(){ const L = LEVEL;
    if(L.wake || L.take || L.trip || L.glance || L.mural || L.tilt) return null;
    if(!L.coralGot) return R2_G.coral;
    if(R2_DOOR.h > 0) return R2_G.door;
    if(P.x < R2_D.x0 && P.y + P.h > R2_C.floor - 2 && !L.upOpen) return R2_G.block;
    if(L.upOpen){ if(P.x < R2_D.x0 || P.y + P.h <= R2_DL.top + 1) return P.x > R2_TOP.x1 ? R2_G.out : R2_G.mural;
      return Math.abs(P.y + P.h - R2_E.top) < 2 ? R2_G.dl : P.y + P.h <= R2_L2.top + 1 ? R2_G.e : P.y + P.h <= R2_L1.top + 1 ? R2_G.k1 : R2_G.k0; }
    if(P.carry) return R2_G.pad;
    if(Math.abs(R2_K0.x + 20 - R2_L1.x0) > 2) return R2_G.k0;
    if(P.y + P.h > R2_L1.top + 1) return R2_G.l1;
    if(Math.abs(R2_K1.x + 20 - R2_L2.x0) > 2) return R2_G.k1;
    return R2_G.e; },
  tick(){
    const L = LEVEL;
    if(L.wake) r2WakeTick(L);
    if(L.take) r2TakeTick(L);
    if(L.trip) r2TripTick(L);
    if(L.glance) r2GlanceTick(L);
    if(L.mural) r2MuralTick(L);
    if(L.tilt) r2TiltTick(L);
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
    updateBlocks(R2_BLOCKS, {
      lean: b => b === R2_K0 && !L.pushed ? R2_LEAN_FIRST : BLOCK_LEAN,
      onLean: b => { if(b === R2_K0 && !L.voice) L.voice = {t: 0}; },             // the old voice, as he first leans in
      onPush: b => { L.pushed = true; },
      onLand: b => { if(b === R2_K0 && !L.k0Landed && b.y + b.h === R2_D.floor){ L.k0Landed = true; b.home = {x: R2_D.x0 + 40, y: b.y}; } },   // (lost, it comes back with room west of it: he hops over to push it east)
      lost: b => b === R2_K0 ? L.k0Landed && b.y + b.h === R2_D.floor && b.x < R2_D.x0 + 1
        : b === R2_K1 ? b.y + b.h > R2_L1.top + 1 : false,
    });
    if(L.voice) L.voice.t++;
    if(P.carry && !L.lifted){ L.lifted = true; if(!L.upOpen) L.glance = {t: 0}; }   // the first lift: where it goes
    kitSteps(L.steps, false, r2StepSound());
    if(!L.coralGot && !L.take && r2NearCoral()){ L.take = {t: 0}; P.vx = 0; P.runT = 0; P.dir = P.x + P.w / 2 < R2_CORAL.x ? 1 : -1; }
    if(L.coralGot && R2_DOOR.near < 0 && R2_DOOR.h > 0) R2_DOOR.near = 30;
    if(L.upOpen && !L.muralDone && !L.mural && r2AtMural()){ L.mural = {t: 0}; P.vx = 0; P.runT = 0; P.dir = -1; }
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
function r2GlanceTick(L){                                       // the first lift: the camera glances down at the pad, and back
  const Q = L.glance, t = ++Q.t, T = R2_GLANCE; P.vx = 0;
  if(t === 1){ Q.cx = camX; Q.cy = camY; }
  if(t === T.to - 6) SND.sfx('glint', 0.8, kitPan(R2_PAD.x), 0.7, 0.7);
  if(t === T.to + 20) SND.sfx('glint', 0.95, kitPan(R2_PAD.x), 0.5, 0.8);
  const tgt = {x: R2_PAD.x + 30 - VW / 2, y: R2_D.floor - VH * 0.6};
  const k = t < T.to ? ease(t / T.to) : t < T.hold ? 1 : 1 - ease((t - T.hold) / (T.back - T.hold));
  camX = Math.max(0, Math.min(WW - VW, Q.cx + (tgt.x - Q.cx) * k)); camY = Math.max(0, Math.min(CAM_MAXY, Q.cy + (tgt.y - Q.cy) * k));
  if(t >= T.back) L.glance = null;
}
function r2MuralTick(L){
  const E = L.mural, t = ++E.t; P.vx = 0; P.dir = -1;
  if(t === 1) R2_MURAL_END.had = muralFound(1);
  if(t === R2_END.reach[1]) SND.sfx('hum', 1, kitPan(R2_MURAL.x), 0.7);
  muralEndSound(t, R2_MURAL_END, kitPan(R2_MURAL.x));
  if(t === R2_END.lit) muralFind(1);                           // the coral: found (kept)
  if(t === R2_END.ping){ L.ping = 1; SND.sfx('ping'); }
  if(t >= R2_END.end){ L.mural = null; L.muralDone = true; L.ping = 0; L.tilt = {t: 0, a: 0, v: 0, x: P.x, y: P.y, phase: 'tilt'}; }   // and the land tilts
}
// the fall: the land tips about the crown's east edge; he slides down it, west, off its end, into the black water
const r2SlabY = (x, a) => R2_TOP.ground + (R2_TILT.pivot - x) * Math.tan(a);   // (its west end dropping)
function r2TiltTick(L){
  const Z = L.tilt, t = ++Z.t, T = R2_TILT;
  if(t === 1){ SND.sfx('rumble', 0.7, -0.3, 1); SND.sfx('grind', 0.5, 0, 1); L.shake = 30; SND.coralMusic(0); }
  if(Z.phase === 'tilt' || Z.phase === 'slide'){
    if(t > T.rumble){ Z.a = Math.min(T.max, Z.a + 0.0065 + Z.a * 0.03); if(t === T.rumble + 1){ SND.sfx('crash', 0.5, -0.5, 0.7); L.shake = 20; } }
    if(Z.a > 0.06){ Z.phase = 'slide'; Z.v = Math.min(5, Z.v + 0.09 + Math.sin(Z.a) * 0.25); Z.x -= Z.v * Math.cos(Z.a); }
    if(Z.x + 5 < 0){ Z.phase = 'fall'; Z.vx = -Z.v * 0.6; Z.vy = Z.v * Math.sin(Z.a); }
    else { P.x = Z.x; P.y = r2SlabY(Z.x + 5, Z.a) - P.h; }
    P.dir = -1; P.vx = -1;
    if(Z.phase === 'slide' && t % 10 === 0) SND.sfx('scrap', 0.6, -0.6, 0.4); }
  if(Z.phase === 'fall'){ Z.vy = Math.min(Z.vy + G, 7); P.x = Math.max(-2, P.x + Z.vx); P.y += Z.vy;
    if(P.y + 8 > T.surf){ Z.phase = 'sink'; Z.s = 0; SND.sfx('splash', 0.6, -0.8, 1.2); SND.sfx('surge', 0.5, -0.8, 0.8);
      for(let k = 0; k < 18; k++) parts.push({x: P.x + 5 + (Math.random() - 0.5) * 12, y: T.surf, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random() * 2.5, life: 30, col: k & 1 ? '#1a2a34' : '#3a4a54'}); } }
  if(Z.phase === 'sink'){ Z.s++; P.y += Math.max(0.35, 2.5 - Z.s * 0.1); P.x += Math.sin(Z.s * 0.05) * 0.2;
    if(Z.s >= T.end && !L.end) L.end = {t: 0}; }
  const fx = P.x - VW / 2 + 5, fy = P.y - VH * 0.5;                // (held: the camera his, down with him)
  camX += (Math.max(0, Math.min(WW - VW, fx)) - camX) * 0.12; camY += (Math.max(0, Math.min(CAM_MAXY, fy)) - camY) * 0.1;
}
// her glow as the water takes her: 0 (teal) to 1 (black), and the colour then
const r2Swallow = L => !L.tilt || L.tilt.phase !== 'sink' ? 0 : Math.max(0, Math.min(1, (L.tilt.s - R2_TILT.fade[0]) / (R2_TILT.fade[1] - R2_TILT.fade[0])));
function r2SwallowCol(k){ const n = R2_SWALLOW.length - 1, i = Math.min(n - 1, Math.floor(k * n)), u = k * n - i; return mixHex(R2_SWALLOW[i], R2_SWALLOW[i + 1], Math.min(1, u)); }

// his poses: crawling out of the puddle (and still, crouched, in the black); tossed down the slope; sinking
defineAbility({id: 'r2pose', pose: () => {
  if(LEVEL !== R2) return null;
  const L = LEVEL;
  if(L.wake && L.wake.t < R2_WAKE.free) return L.wake.moving ? 'crawl' + ((L.wake.t >> 3) & 3) : 'crouch0';
  if(L.tilt) return L.tilt.phase === 'sink' ? 'sink' + ((L.tilt.s >> 4) & 1) : L.tilt.phase === 'fall' ? 'fall' : L.tilt.phase === 'slide' ? 'jump' : null;
  return null; }});

function drawReefEnd(t){
  ctx.fillStyle = 'rgba(2,6,10,0.85)'; ctx.fillRect(60, 150, VW - 120, 34);
  pxc('THE REEF', 156, '#ff9a5a');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 170, '#6a7498');
}

// what the reach checker (tests/reach.js) should find: the shapes, with the scenes out of it. Without the blocks
// placed, nothing past the first shelf; with the passage's block at the first shelf's foot and the shelf's at the
// second's, the top shelf; the door's ledge only by her chute from the top shelf; through the upper door only once
// the pad has opened it
const r2Set = (k0, k1, open) => L => { blocksReset(R2_BLOCKS);
  if(k0){ R2_K0.x = R2_L1.x0 - 20; R2_K0.y = R2_D.floor - 20; } else { R2_K0.x = R2_C.lip; R2_K0.y = R2_D.floor - 20; }
  if(k1){ R2_K1.x = R2_L2.x0 - 20; }
  if(open){ R2_UPDOOR.h = 0; L.upOpen = true; L.chan = 1; L.lamps = 1; } };
R2.reach = {
  start: {x: 100, y: R2_A.floor},
  everyStateSpots: true,                                       // (the blocks, moved, are new ground)
  prepare(L){ L.wake = null; L.take = null; L.coralGot = true; R2_DOOR.h = 0; R2_DOOR.reach = 1; L.trip = null; L.mural = null; L.muralDone = true; L.tilt = null; L.voice = null; },
  goals: [{name: 'the coral', x0: 200, x1: 226, y: R2_A.floor},
          {name: 'the stair\'s top', x0: 560, x1: 576, y: 240},
          {name: 'the passage', x0: 600, x1: 630, y: R2_C.floor},
          {name: 'the room\'s floor', x0: 800, x1: 860, y: R2_D.floor},
          {name: 'the first shelf', x0: R2_L1.x0, x1: R2_L1.x0 + 16, y: R2_L1.top},
          {name: 'the second shelf', x0: R2_L2.x0, x1: R2_E.x0, y: R2_L2.top},
          {name: 'the top shelf', x0: R2_E.x0, x1: R2_D.x1, y: R2_E.top},
          {name: 'the egg', x0: R2_NOOK.x1 - 14, x1: R2_NOOK.x1, y: R2_E.top},
          {name: 'the door\'s ledge', x0: R2_DL.x0, x1: R2_DL.x1, y: R2_DL.top},
          {name: 'the upper passage', x0: 620, x1: 700, y: R2_UP.floor},
          {name: 'the crown', x0: 300, x1: 380, y: R2_TOP.ground}],
  states: [
    {name: 'the blocks where they lie (the passage\'s out on the floor)', set: r2Set(false, false, false),
     expect: {'the coral': true, 'the stair\'s top': true, 'the room\'s floor': true, 'the first shelf': false, 'the second shelf': false, 'the top shelf': false, 'the door\'s ledge': false, 'the crown': false}},
    {name: 'the passage\'s block at the first shelf\'s foot', set: r2Set(true, false, false),
     expect: {'the first shelf': true, 'the second shelf': false, 'the top shelf': false, 'the door\'s ledge': false, 'the crown': false}},
    {name: 'both blocks placed, the door shut', set: r2Set(true, true, false),
     expect: {'the first shelf': true, 'the second shelf': true, 'the top shelf': true, 'the egg': true, 'the door\'s ledge': true, 'the upper passage': false, 'the crown': false}},
    {name: 'both blocks placed, the door open', set: r2Set(true, true, true),
     expect: {'the top shelf': true, 'the door\'s ledge': true, 'the upper passage': true, 'the crown': true}},
  ],
};
