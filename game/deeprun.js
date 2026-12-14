// ═══ The Deep Run (area 3): the shapes and the play; how it looks: game/deeprun-art.js ═══
// DESIGN.md, The Deep Run (the owner's design, 2026-12-12): one level, a flight for his life, run on instinct. It picks
// up the Reef's plunge: Barnes head down, Jelly sealed over his helmet (her breath), falling into the deep, and the
// Even Bigger Fish, Mother, bearing down from the top of the screen.
//   THE CHASE   he stays head down the whole way; the camera falls with him (an Amiga scroller, scrolling south).
//               Left and Right steer; holding Jump dives harder. Anything he clips checks him (he lands on its top
//               and slides off: the slip-and-slide), and every check lets her gain. If she reaches him she gulps
//               him and spits him out: back at the last checkpoint, she back at the top. Five stretches:
//                 the drop     the dive goes on in silence; a rumble; she comes out of the black; the music hits
//                 open water   a few rocks; she closes
//                 the walls    ledges from alternate sides: a slalom. The egg in a nook in the left wall
//                 her rage     rock breaks loose from the walls ahead and slides into his way
//                 the lights   the fastest; the kelp's glow below; the trench pinches to the narrows
//   THE CRASH   at the top of the narrowing (the owner's, 2026-12-13: seen, not heard off screen) he slips through
//               their collar; she, eyes shut, too big for it, slams in and wedges, the camera holding on her. The
//               music cut dead. She wrenches free and is gone up into the black: she has failed. He falls on alone
//               down the narrowing, through the narrows, rights himself and lands on the kelp's chamber's floor
//   THE KELP    in peace: in the centre of its four lights (green, teal, yellow, blue); she takes it from his helmet;
//               its green flares through her, and goes. The taking wakes their hatch in the east wall
//   THE HATCH   (the owner's: how wet becomes dry) he crawls in; it seals behind him; the water drains away; a
//               second hatch over him slides open into the air
//   THE POCKET  up into an air pocket: silence, drips; the makers' flat floor;
//               the mural (the kelp in, the sonar, the pearl next; the old voice: "ARE YOU QUICK ENOUGH?"); she
//               lights it with the last of her colour, and is white for good; she slides off his helmet onto his back
//   THE DOOR    hers, at the pocket's east end: she reaches slowly. The tunnel; at its mouth the Wreck's first sight
// No air: her breath (no bar). No sting asked. The watchers: the Reef's flock, with him all the way down (the owner's,
// changed: they replace the little fish). One egg.

const DR_W = 1240;
const DR_YN = 17000;                                          // the narrows: the chase's end
const DR = newLevel(DR_W, DR_YN + 360, {x: 0, y: 0});
LEVEL = DR;
DR.noExit = true;                                             // it ends at the Wreck's first sight
DR.seed = 53;
DR.pace = {walk: 1.08};                                       // on the floor and in the pocket (DESIGN: a little quicker than the Shallows')
DR.water = DR_YN - 40;                                        // under the water everywhere but the pocket (and the hatch's lock, drained)
const DR_WATER_X = [0, 424], DR_DRY_X = [0, 312];             // (the lock's water: in till it drains)
DR.waterX = DR_WATER_X;
DR.waterLook = {deep: 'rgba(0,0,0,0)', tint: 'rgba(0,0,0,0)', surf: ['#000', '#000', '#000']};   // (the level paints its own water)
DR.surfX = [];
DR.noChute = true;                                            // (no chute in the Deep Run: under the water, and her body's over his helmet)

// ── THE CHASE: its numbers (px a frame), its stretches ──
const DR_FALL = {base: 1.7, boost: 2.5, steer: 1.7, slip: 1.5};
const DR_HER = {creep: 0.1, far: 70, pull: 0.08, from: 320, gulp: 2};   // (boosting clean, she holds about 78 behind: her jaws at the screen's top)   // her: what she gains on his plain fall; past far she closes faster
const DR_ST = [                                               // y0, the music's level, her extra speed, the walls' lie
  {id: 'drop',   y0: 0,     lvl: 1, her: 0,    wl: 26, wr: 294},
  {id: 'open',   y0: 2200,  lvl: 1, her: 0,    wl: 22, wr: 298},
  {id: 'walls',  y0: 5600,  lvl: 2, her: 0.05, wl: 44, wr: 276},
  {id: 'rage',   y0: 10000, lvl: 3, her: 0.12, wl: 34, wr: 286},
  {id: 'lights', y0: 14400, lvl: 4, her: 0.2,  wl: 40, wr: 280},
];
const DR_CP = [400, 2400, 4600, 6800, 9000, 11200, 13400, 15400];   // checkpoints (about 20 seconds apart)
const DR_FUNNEL = 700;                                        // the trench pinching to the narrows over its last 700px
const DR_NARROW = {x0: 142, x1: 178, h: 24};
const DR_JAM = {y: DR_YN - DR_FUNNEL, h: 20, x0: 128, x1: 192};   // their collar at the top of the narrowing: he slips through, she wedges
const DR_NOOK = {y0: 7780, y1: 7850, x: 10};                  // the egg's nook in the left wall
const drStretch = y => { let s = DR_ST[0]; for(const S of DR_ST) if(y >= S.y0) s = S; return s; };
const drStretchI = y => { let k = 0; DR_ST.forEach((S, i) => { if(y >= S.y0) k = i; }); return k; };
function drWallBase(y, side){                                 // blended between stretches over 300px
  const i = drStretchI(y), S = DR_ST[i], P0 = DR_ST[Math.max(0, i - 1)], u = Math.min(1, (y - S.y0) / 300);
  return side < 0 ? P0.wl + (S.wl - P0.wl) * u : P0.wr + (S.wr - P0.wr) * u; }
function drWL(y){
  if(y >= DR_YN + DR_NARROW.h) return 16;                     // the chamber
  let x = drWallBase(y, -1) + 7 * Math.sin(y * 0.011) + 4 * Math.sin(y * 0.031 + 1);
  if(y > DR_YN - DR_FUNNEL) x += (DR_NARROW.x0 - x) * Math.min(1, ((y - (DR_YN - DR_FUNNEL)) / DR_FUNNEL)) ** 1.4;
  if(y >= DR_NOOK.y0 && y < DR_NOOK.y1) x = DR_NOOK.x;
  return x; }
function drWR(y){
  if(y >= DR_YN + DR_NARROW.h) return 312;
  let x = drWallBase(y, 1) + 7 * Math.sin(y * 0.013 + 2) + 4 * Math.sin(y * 0.027 + 4);
  if(y > DR_YN - DR_FUNNEL) x += (DR_NARROW.x1 - x) * Math.min(1, ((y - (DR_YN - DR_FUNNEL)) / DR_FUNNEL)) ** 1.4;
  return x; }

// THE ROCKS: ledges off the walls, boulders, and the moving rock. {x, y, w, h}; a moving one also {x1 (where it
// ends), at (how far above it he sets it going), sp (its speed), go}. Easy to hard, smoothly: in the drop and open
// water wide ledges pull back into the walls as he comes (the shape learned, nothing lost: the first pull all the way
// and early, later ones less and later, so by the end of open water he steers past their ends); the walls, ledges that
// stay, closer and closer; her rage, rock breaking out of the walls into his way; the lights, sparse and fast
const DR_ROCKS = [];
{ const R = (x, y, w, h, o) => DR_ROCKS.push({x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), ...o});
  const rnd = (i, k) => hash2(i * 7 + 3, k + 53), lerp = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
  const pull = (left, y, w, h, amt, at) => {                  // a ledge off a wall, pulling back into it by amt of its width
    const l = drWL(y), r = drWR(y);
    const sp = (w + 4) * amt / 36;                            // (gone in about 36 frames: just before he's there, at a dive)
    if(left){ const x = l - 4; R(x, y, w + 4, h, {loose: -1, x1: Math.round(x - (w + 4) * amt), at, sp}); }
    else { const x = r - w; R(x, y, w + 4, h, {loose: 1, x1: Math.round(x + (w + 4) * amt), at, sp}); } };
  { const lane = drWR(1100) - drWL(1100); pull(true, 1100, lane * 0.66, 20, 1, 118); pull(false, 1700, lane * 0.66, 20, 1, 116); }   // the drop: two, out of his way
  for(let i = 0, y = 2500; y < 5400; i++, y += 300){                                         // open water: they pull back less, and later
    const u = (y - 2500) / 2900, lane = drWR(y) - drWL(y);
    pull(i % 2 === 0, y, lane * lerp(0.62, 0.58, u), 18, lerp(1, 0.4, u), lerp(114, 96, u));   // (at: once it's on screen, a beat seen first)
    if(i % 3 === 2) R(150 + rnd(i, 2) * 20, y + 150, 26, 14); }                              // now and then a stone that stays
  for(let i = 0, y = 5800; y < 9900; i++){                                                    // the walls: the slalom, tightening
    const u = (y - 5800) / 4100, gap = lerp(114, 96, u) + rnd(i, 5) * 10, left = i % 2 === 0, h = 14;
    if(left) R(0, y, drWR(y) - gap, h, {wall: -1}); else R(drWL(y) + gap, y, 320 - drWL(y) - gap, h, {wall: 1});
    if(i % 5 === 3) R(140 + rnd(i, 6) * 30, y + 120, 26, 14);                                 // now and then one in the middle
    y += Math.round(lerp(300, 236, u)); }
  for(let i = 0, y = 10200; y < 14200; i++){                                                  // her rage: loose rock, out into the lane
    const u = (y - 10200) / 4000, gap = lerp(102, 88, u) + rnd(i, 7) * 10, left = i % 2 === 0, h = 18 + rnd(i, 8) * 8, w = 320 - gap - 34;
    if(left){ const x1 = Math.round(drWR(y) - gap - w); R(Math.round(drWL(y)) - w + 2, y, w, h, {loose: -1, x1}); }   // (from the wall it's in,
    else { const x1 = Math.round(drWL(y) + gap); R(Math.round(drWR(y)) - 2, y, w, h, {loose: 1, x1}); }                  //  out into the lane)
    if(i % 4 === 2) R(120 + rnd(i, 9) * 80, y + 110, 30, 16);
    y += Math.round(lerp(270, 226, u)); }
  for(let i = 0, y = 14600; y < DR_YN - DR_FUNNEL - 100; i++, y += 330){                     // the lights: sparse, fast
    const w = 34 + rnd(i, 10) * 20; R(i % 2 ? 70 + rnd(i, 11) * 50 : 180 + rnd(i, 12) * 50, y, w, 16); }
  R(0, DR_JAM.y, DR_JAM.x0, DR_JAM.h, {slab: true, jam: true}); R(DR_JAM.x1, DR_JAM.y, 320 - DR_JAM.x1, DR_JAM.h, {slab: true, jam: true});   // the collar
  R(0, DR_YN, DR_NARROW.x0, DR_NARROW.h, {slab: true}); R(DR_NARROW.x1, DR_YN, 320 - DR_NARROW.x1, DR_NARROW.h, {slab: true});   // the narrows
  for(const r of DR_ROCKS) if(r.loose){ r.start = r.x; }
  DR_ROCKS.sort((a, b) => a.y - b.y); }                       // (top to bottom: the collisions walk them in order)
// the egg's nook: a right-hand ledge above it brings him down on the left; the left-hand ledge under it costs him
// the ground (he lands on it and slides off to the right)
DR.eggs = newEggs('dr', [{x: DR_NOOK.x + 7, y: DR_NOOK.y1 - 6}]);

// ── THE BOTTOM: the kelp's chamber, the crawl space, the shaft, the pocket, the door, the tunnel ──
const DR_CH = {x0: 16, x1: 312, top: DR_YN + DR_NARROW.h, floor: DR_YN + 200};
const DR_KELP = {x: 160, y: DR_CH.floor};
const DR_LIGHTS = [{x: 116, c: [90, 230, 120]}, {x: 137, c: [80, 240, 220]}, {x: 183, c: [250, 220, 90]}, {x: 204, c: [90, 150, 255]}];   // green, teal, yellow, blue: the kelp's lamps
const DR_CRAWL = {x0: 312, x1: 400, roof: DR_CH.floor - 20};
const DR_SHAFT = {x0: 400, x1: 424};
const DR_PK = {x0: 400, x1: DR_W, floor: DR_CH.floor - 28, roof: DR_CH.floor - 100};      // the pocket (dry east of the puddle)
const DR_TUN = {x0: 712, x1: 880, roof: DR_PK.floor - 30};                                // the tunnel past her door
const DR_LIP = 920;                                                                        // the tunnel's mouth: the Wreck beyond
const DR_MURAL = {x: 500, y: DR_PK.floor - 62, w: 74, h: 46};
{ const F = DR_CH.floor;
  kitSolid(0, DR_YN, 16, 300, 'rock');                                                     // the chamber's west wall
  kitSolid(16, DR_YN, DR_NARROW.x0 - 16, DR_NARROW.h, 'rock'); DR.solids[DR.solids.length - 1].narrows = true;   // the narrows
  kitSolid(DR_NARROW.x1, DR_YN, 312 - DR_NARROW.x1, DR_NARROW.h, 'rock'); DR.solids[DR.solids.length - 1].narrows = true;
  kitSolid(0, F, DR_SHAFT.x1, 60, 'rock');                                                 // the floor, the crawl's, the shaft's
  kitSolid(312, DR_YN, DR_SHAFT.x0 - 312, DR_CRAWL.roof - DR_YN, 'rock');                   // over the crawl space
  kitSolid(DR_SHAFT.x0, DR_YN, DR_W - DR_SHAFT.x0, DR_PK.roof - DR_YN, 'rock');              // over the pocket
  kitSolid(DR_SHAFT.x1, DR_PK.floor, DR_LIP - DR_SHAFT.x1, F + 60 - DR_PK.floor, 'stone');   // the makers' flat floor
  kitSolid(700, DR_PK.roof, 12, DR_PK.floor - 40 - DR_PK.roof, 'stone');                    // over her door
  kitSolid(DR_TUN.x0, DR_PK.roof, DR_TUN.x1 - DR_TUN.x0, DR_TUN.roof - DR_PK.roof, 'rock');   // the tunnel's roof
  kitSolid(DR_LIP - 4, DR_PK.roof, 4, DR_PK.floor - DR_PK.roof, 'rock'); }                   // (the lip: no further)
const DR_DOOR = newAlienDoor({x: 700, y: DR_PK.floor - 40, h: 40, near: -999});
DR.solids.push(DR_DOOR);
// THE HATCHES: their airlock. The outer one at the crawl's mouth (it slides up into the rock), the inner one over the
// shaft (it slides west into the wall). {open: 0 shut .. 1 open}; open, a hatch is out of the way altogether
const DR_HATCH = {x0: DR_CRAWL.x0, y: DR_CRAWL.roof, w: 8, h0: DR_CH.floor - DR_CRAWL.roof, t: 'g', mat: 'hatch', open: 0};
const DR_HATCH2 = {x0: DR_SHAFT.x0, y: DR_PK.floor, w0: DR_SHAFT.x1 - DR_SHAFT.x0, h: 3, t: 'g', mat: 'hatch', open: 0};
function drHatchSet(H, u){ H.open = Math.max(0, Math.min(1, u));
  if(H === DR_HATCH){ H.x = H.open >= 1 ? -9999 : H.x0; H.h = Math.max(1, Math.round(H.h0 * (1 - H.open))); }
  else { H.x = H.open >= 1 ? -9999 : H.x0; H.w = Math.max(1, Math.round(H.w0 * (1 - H.open))); } }
drHatchSet(DR_HATCH, 0); drHatchSet(DR_HATCH2, 0);
DR.solids.push(DR_HATCH, DR_HATCH2);
DR.colliders = [...DR.solids, ...DR.plats];
DR.spawn = {x: 155, y: 40};

// the scenes, in frames
const DR_IN = {fade: 60, rumble: 230, her: 300};             // the drop: from black; a rumble; she comes
const DR_GULP = {shut: 18, black: 70, out: 100};             // her jaws over him; the dark in her; spat out, back in
const DR_FLIP = 16;                                          // righting himself above the chamber's floor
const DR_TAKE = {reach: [10, 50], pull: [50, 90], flare: [90, 140], pack: [140, 170], end: 180};
const DR_CRASH = {hold: 130, free: 50, gone: 200, surge: 20, drift: 0.4};   // the camera on her (he drifts, in the sudden quiet); she wrenches free; out of sight; her blind charge
const DR_HATCH_OPEN = 50;                                     // the outer hatch, waking after the kelp's taken (frames to slide open)
const DR_LOCK = {shut: [6, 30], drain: [44, 170], open: [184, 214], end: 216};   // sealed in; the water away; the hatch over him
const DR_END = {reach: [16, 50], lit: 56, ping: 100, voice: [120, 330], hint: 180, drain: [40, 150], end: 345};   // (hint: the Reef's timing, 80 after the ping: R2_END.kelp)
const DR_MURAL_END = {light: 2, before: 2, at: DR_END.lit, hint: [3], hintAt: DR_END.hint};
const DR_VOICE = {text: 'ARE YOU QUICK ENOUGH?'};             // the old voice (the owner's words), at the mural
const DR_SLIDE = 100;                                        // she slides off his helmet onto his back, slowly
const DR_VIEW = {pan: 120, hold: 260, fade: [260, 320]};     // the Wreck's first sight

DR.hints = [];
DR.guides = [];
const DR_G = {kelp: {x: DR_KELP.x, y: DR_CH.floor - 24}, crawl: {x: DR_CRAWL.x0 + 20, y: DR_CH.floor - 22}, shaft: {x: DR_SHAFT.x1 + 10, y: DR_PK.floor - 24},
  mural: {x: DR_MURAL.x + 37, y: DR_PK.floor - 24}, door: {x: 690, y: DR_PK.floor - 24}, lip: {x: DR_LIP - 30, y: DR_PK.floor - 24}};

const drFeet = () => P.y + P.h;
const drHeadDown = L => L.mode === 'chase' || L.mode === 'flip';
const drAtMural = () => P.grnd && Math.abs(drFeet() - DR_PK.floor) < 1.5 && P.x + 5 > DR_MURAL.x + 24 && P.x + 5 < DR_MURAL.x + DR_MURAL.w;

const PLAY_DR = {
  start(L){
    L.mode = 'chase'; L.t = 0; L.camK = null; L.v = DR_FALL.base; L.vx = 0; L.on = null; L.slip = 0; L.cp = DR_CP[0]; L.deepest = 0; L.st = -1;
    L.her = {y: -9999, on: false, wedged: false, gone: false, jit: 0}; L.gulp = null; L.crash = null; L.flip = 0;
    L.take = null; L.kelpGot = false; L.hatchT = 0; L.lock = null; L.lockDone = false; L.reachOnly = false; L.inPocket = false; L.mural = null; L.muralDone = false;
    L.voice = null; L.ping = 0; L.slide = null; L.helm = true; L.end = null; L.shake = 0; L.flash = 0;
    drFlockReset(L); L.drip = 60; L.steps = {d: 6};
    SND.deepRunMusic(0, 1); SND.white(0); SND.setSong('deeprun');                    // (begun again: the chase's song, silent till she comes)
    for(const r of DR_ROCKS) if(r.loose){ r.x = r.start; r.go = 0; }
    alienDoorReset(DR_DOOR); DR_DOOR.near = -999; drHatchSet(DR_HATCH, 0); drHatchSet(DR_HATCH2, 0); DR.waterX = DR_WATER_X;
    JELLY.grey = false; JELLY.away = true; JELLY.dim = 0; JELLY.sting = 0; JELLY.bleach = 0;
    P.wet = true;                                                                            // (under the water from the first frame: no splash)
    SND.deepRunMusic(0, 1); SND.duck(0); drArtReset(L);
  },
  hideHUD: () => true,
  jumpLabel: () => drHeadDown(LEVEL) ? 'FAST' : null,          // the touch Jump button says FAST while he dives (the owner's); JUMP on the floor, where it jumps
  hold(){ const L = LEVEL; return !!L.gulp || !!L.take || !!L.lock || !!L.mural || !!L.slide || !!L.end || (DR_DOOR.reach > 0 && DR_DOOR.reach < 1); },
  hidePlayer(){ return drHeadDown(LEVEL) || (!!LEVEL.gulp && LEVEL.gulp.t >= DR_GULP.shut && LEVEL.gulp.t < DR_GULP.out); },
  speed: () => inLevelWater() ? 1.8 : 1,                     // (the floor and the crawl: under the water, but her breath; not wading's half)
  move(){ const L = LEVEL; if(drHeadDown(L)) drChase(L); else movePlayer(PLAY_DR); },
  camera(){ const L = LEVEL;
    if(drHeadDown(L)){ const d = L.her.on ? P.y - L.her.y : 200, C = L.crash;
      let want = 76 + Math.max(0, Math.min(78, 78 - d)) * 0.3, k = 0.05;                     // (his feet high: more to see coming; her jaws just on screen; lower as she closes)
      if(C && C.t < DR_CRASH.hold){ want = Math.min(172, P.y - (DR_JAM.y - 58)); k = 0.16; }   // her crash: the camera holds on her as he falls away down the screen
      L.camK = L.camK == null ? want : L.camK + (want - L.camK) * k;
      camX = 0; camY = Math.max(0, Math.min(CAM_MAXY, P.y - L.camK)); }
    if(L.end){ const u = ease(L.end.t / DR_VIEW.pan); camX = Math.max(0, Math.min(WW - VW, L.end.cx + (DR_LIP + 40 - VW / 2 - L.end.cx) * u)); }
    if(L.shake > 0){ camY += Math.round(Math.sin(frame * 1.9) * Math.min(3, L.shake / 6)); } },
  guideNext(){ const L = LEVEL;
    if(drHeadDown(L) || L.gulp || L.take || L.lock || L.mural || L.slide || L.end) return null;
    if(!L.kelpGot) return DR_G.kelp;
    if(!L.inPocket) return L.lockDone ? DR_G.shaft : DR_HATCH.open >= 1 ? DR_G.crawl : null;
    if(!L.muralDone) return DR_G.mural;
    if(DR_DOOR.h > 0) return DR_G.door;
    return DR_G.lip; },
  tick(){
    const L = LEVEL; L.t++;
    if(L.gulp) drGulpTick(L);
    if(L.take) drTakeTick(L);
    if(L.crash) drCrashTick(L);
    if(L.kelpGot && DR_HATCH.open < 1 && !L.lock && !L.lockDone) drHatchTick(L);
    if(L.lock) drLockTick(L);
    if(L.mural) drMuralTick(L);
    if(L.slide) drSlideTick(L);
    if(L.end) drEndTick(L);
    if(L.ping > 0) L.ping++;
    if(L.voice) L.voice.t++;
    if(L.shake > 0) L.shake--;
    if(L.flash > 0) L.flash--;
    if(!drHeadDown(L) && !gameover){ updateAlienDoor(DR_DOOR);                  // in the tick: her slow reach holds him still
      if(DR_DOOR.reach > 0 && DR_DOOR.reach < 1) DR_DOOR.reach = Math.max(0.001, DR_DOOR.reach - 0.0125); }   // she reaches slowly now (half her speed)
    drFlockTick(L);
    drArtTick(L);
  },
  update(){
    const L = LEVEL;
    if(drHeadDown(L)){ drHerTick(L); drLooseTick(L); return; }
    kitSteps(L.steps, false, L.inPocket ? {v: 0.6, wet: 0.7, echo: 9, echoV: 0.25} : undefined);
    if(!L.kelpGot && !L.take && P.grnd && Math.abs(P.x + 5 - DR_KELP.x) < 14){ L.take = {t: 0}; P.vx = 0; P.runT = 0; P.dir = P.x + 5 < DR_KELP.x ? 1 : -1; }
    if(DR_HATCH.open >= 1 && !L.lock && !L.lockDone && !L.reachOnly && P.x > DR_HATCH.x0 + DR_HATCH.w + 6){ L.lock = {t: 0}; P.vx = 0; P.runT = 0; }   // all the way in: it seals behind him
    if(L.lockDone && !L.inPocket && P.grnd && P.x + 5 > DR_SHAFT.x1 + 2 && Math.abs(drFeet() - DR_PK.floor) < 1.5){ L.inPocket = true; L.drip = 30; }   // up into the pocket
    if(L.inPocket && !L.muralDone && !L.mural && drAtMural()){ L.mural = {t: 0}; P.vx = 0; P.runT = 0; }
    if(L.lockDone && --L.drip <= 0){ L.drip = 70 + Math.floor(Math.random() * 120); SND.sfx('drip', 0.8 + Math.random() * 0.5, kitPan(DR_SHAFT.x0 + Math.random() * 300), 0.5, 0.9); }
    if(L.muralDone && !L.slide && DR_DOOR.h <= 0 && !L.end && P.x + 5 > DR_LIP - 40){ L.end = {t: 0, cx: camX}; P.vx = 0; P.runT = 0; }
  },
  preDraw(){ },
  drawBackground: (cx, cy) => drawDRBack(LEVEL, cx, cy),
  drawTerrain: (cx, cy, vh) => drawDRTerrain(LEVEL, cx, cy, vh),
  drawWorld(){ drawDRWorld(LEVEL); },
  drawWorldFront(){ drawDRFront(LEVEL); },
  drawLight(cx, cy){ drawDRDark(LEVEL, cx, cy); },
  drawGlow(cx, cy){ drawDRGlow(LEVEL, cx, cy); },
  drawCaption(){ const L = LEVEL, V = L.voice; if(!V || V.t > 200) return;
    const a = Math.min(1, V.t / 30, (200 - V.t) / 30); ctx.fillStyle = `rgba(0,0,0,${(0.55 * a).toFixed(2)})`; ctx.fillRect(0, VH - 22, VW, 14);
    drawOldVoice(DR_VOICE.text, VH - 18, a); },
  drawOverlay(){ drawDROverlay(LEVEL); },
  endDelay: () => 30,
};
DR.play = PLAY_DR;

// ── THE CHASE: him, head down ──
function drChase(L){
  const boost = K['Space'] || K['ArrowUp'] || K['KeyW'], dir = (K['ArrowLeft'] || K['KeyA']) ? -1 : (K['ArrowRight'] || K['KeyD']) ? 1 : 0;
  L.boost = !!boost;
  if(L.mode === 'flip'){ drFlipTick(L); return; }
  const drift = L.crash && L.crash.t < DR_CRASH.hold, want = drift ? DR_CRASH.drift : boost ? DR_FALL.boost : DR_FALL.base;   // her crash: a held beat, drifting
  L.v += (want - L.v) * (L.v < want ? 0.08 : drift ? 0.2 : 0.1);
  L.vx += (dir * DR_FALL.steer - L.vx) * 0.25;
  if(dir) P.dir = dir;
  // across: steering, and the slip off a rock he's on
  let dx = L.vx + (L.on ? L.slip * DR_FALL.slip : 0);
  P.x += dx;
  { const l = Math.max(drWL(P.y), drWL(P.y + 11), drWL(P.y + P.h)), r = Math.min(drWR(P.y), drWR(P.y + 11), drWR(P.y + P.h));
    if(P.x < l){ P.x = l; if(L.vx < 0) L.vx = 0; L.v *= 0.985; }                             // along the wall: a scrape, not a stop
    if(P.x + P.w > r){ P.x = r - P.w; if(L.vx > 0) L.vx = 0; L.v *= 0.985; } }
  for(const k of DR_ROCKS){ if(k.y > P.y + 40) break; if(k.y + k.h < P.y - 4) continue;     // (rocks run top to bottom)
    if(P.y < k.y + k.h && P.y + P.h > k.y + 0.5 && P.x < k.x + k.w && P.x + P.w > k.x){        // into its side: out the nearer way
      const outL = P.x + P.w - k.x, outR = k.x + k.w - P.x; P.x += outL < outR ? -outL : outR; L.vx = 0; } }
  // down: his fall, checked by anything under him (he lands on its top, and slips off its nearer end)
  let ny = P.y + L.v, on = null;
  for(const k of DR_ROCKS){ if(k.y > ny + P.h + 2) break; if(k.y + k.h < P.y) continue;
    if(P.x < k.x + k.w - 0.5 && P.x + P.w > k.x + 0.5 && P.y + P.h <= k.y + 0.6 && ny + P.h > k.y){ ny = k.y - P.h; on = k; } }
  if(on){ if(!L.on || L.on !== on){ if(L.v > 0.6){ SND.sfx('land', 0.7, kitPan(P.x), 0.7); burst(P.x + 5, on.y, '#4a5a68', 5); }
      const mid = on.x + on.w / 2, l = drWL(on.y), r = drWR(on.y), leftOpen = on.x > l + P.w + 2, rightOpen = on.x + on.w < r - P.w - 2;
      L.slip = !leftOpen ? 1 : !rightOpen ? -1 : P.x + 5 < mid ? -1 : 1; }
    L.v = 0; }
  L.on = on; P.y = ny; P.vx = L.vx; P.vy = L.v; P.grnd = false;
  L.deepest = Math.max(L.deepest, P.y);
  JELLY.bleach = Math.max(JELLY.bleach, 0.85 * Math.min(1, L.deepest / DR_YN));             // her colour drains with depth (progress, never time)
  for(let i = DR_CP.length - 1; i >= 0; i--) if(P.y >= DR_CP[i]){ L.cp = DR_CP[i]; break; }
  const si = drStretchI(P.y); if(si !== L.st){ L.st = si; if(L.her.on && SND.deepRunOn) SND.deepRunMusic(1, DR_ST[si].lvl); }
  if(P.y > DR_CH.floor - 46){ L.mode = 'flip'; L.flip = 0; }                                // over the chamber's floor: he rights himself
}
// righting himself: his fall slowing, a half turn, then he's on his feet (the engine's again)
function drFlipTick(L){
  L.flip++; L.v = Math.max(0.5, L.v * 0.88); P.y += L.v; L.vx *= 0.8; P.x += L.vx;
  P.x = Math.max(DR_CH.x0, Math.min(DR_CH.x1 - P.w, P.x));
  if(L.flip >= DR_FLIP){ L.mode = 'floor'; P.vy = 0.6; P.vx = 0; P.grnd = false; P.wet = true; P.apexY = P.y; SND.sfx('land', 0.9, kitPan(P.x), 0.4); }
}
// her: out of the black after the drop's quiet, then always gaining on his plain fall; past far she closes faster.
// At the narrows (he through, she too big, eyes shut) she slams in and wedges
function drHerTick(L){
  const H = L.her;
  if(!H.on){ if(L.t === DR_IN.rumble){ SND.sfx('rumble', 0.7, 0, 0.8); L.shake = 30; }
    if(L.t >= DR_IN.her){ H.on = true; H.y = P.y - DR_HER.from; SND.sfx('rush', 0.7, 0, 0.9); SND.deepRunMusic(1, DR_ST[drStretchI(P.y)].lvl); L.shake = 24; }
    return; }
  if(H.wedged) return;
  const S = drStretch(P.y), d = P.y - H.y, through = P.y > DR_JAM.y + DR_JAM.h;
  let mv = DR_FALL.base + DR_HER.creep + S.her + Math.max(0, d - DR_HER.far) * DR_HER.pull;
  if(through) mv = Math.max(mv, DR_CRASH.surge);                                           // he's through: she charges blind after him
  H.y += mv; H.jit = (H.jit + 1) % 4;
  if(through && H.y >= DR_JAM.y - 2){ H.y = DR_JAM.y - 2; H.wedged = true; drCrash(L); return; }   // their collar: she's too big
  if(P.y - H.y < DR_HER.gulp) drGulpStart(L);
}
function drCrash(L){
  L.crash = {t: 0}; L.shake = 40; SND.deepRunMusic(0); SND.sfx('crash', 0.6, 0, 1); SND.sfx('rumble', 0.6, 0, 1); SND.sfx('give', 0.5, 0, 0.9);
  for(let k = 0; k < 24; k++) burst(DR_JAM.x0 - 40 + Math.random() * 130, DR_JAM.y + DR_JAM.h, '#3a4450', 1);
}
// she fails: wedged, raging, then she wrenches free and goes back up into the black (never seen again in the level)
function drCrashTick(L){
  const C = L.crash, t = ++C.t, H = L.her;
  if(t === 30 || t === 56){ L.shake = 14; SND.sfx('stomp', 0.5, 0, 0.6); for(let k = 0; k < 6; k++) burst(DR_JAM.x0 - 20 + Math.random() * 100, DR_JAM.y + DR_JAM.h, '#3a4450', 1); }
  if(t === DR_CRASH.free){ SND.sfx('grind', 0.5, 0, 0.7); SND.sfx('rush', 0.5, 0, 0.6); L.shake = 10; }
  if(t > DR_CRASH.free && !H.gone){ H.y -= 0.5 + (t - DR_CRASH.free) * 0.08; if(t >= DR_CRASH.gone) H.gone = true; }
}
// her rage: rock breaking loose from the walls ahead and sliding into his way as he comes
function drLooseTick(L){
  for(const k of DR_ROCKS){ if(!k.loose) continue;
    if(!k.go && P.y > k.y - (k.at || 190) && P.y < k.y){ k.go = 1; SND.sfx('grind', 0.9, kitPan(k.x1), 0.5); SND.sfx('give', 0.8, kitPan(k.x1), 0.5); }
    if(k.go === 1){ const to = k.x1, nx = k.x + Math.sign(to - k.x) * Math.min(k.sp || 3.2, Math.abs(to - k.x));
      const hits = P.y < k.y + k.h && P.y + P.h > k.y && P.x < nx + k.w && P.x + P.w > nx;   // (it never shoves into him: it waits)
      if(!hits) k.x = nx; if(k.x === to){ k.go = 2; burst(k.x + k.w / 2, k.y, '#4a5a68', 4); } } }
}

// ── A GULP: her jaws over him, the dark in her (her light, the heartbeat), spat out: back at the last checkpoint ──
function drGulpStart(L){ L.gulp = {t: 0}; SND.sfx('stomp', 0.55, 0, 1); SND.sfx('crash', 0.9, 0, 0.6); L.shake = 16; }
function drGulpTick(L){
  const Q = L.gulp, t = ++Q.t, H = L.her;
  if(t < DR_GULP.shut) H.y += 3;
  if(t === 30 || t === 46) SND.sfx('heart', 0.9, 0, 0.8);
  if(t === DR_GULP.black){
    P.x = 155; P.y = L.cp; L.v = DR_FALL.base; L.vx = 0; L.on = null; H.y = P.y - 150;
    for(const k of DR_ROCKS) if(k.loose && k.y > L.cp - 40){ k.x = k.start; k.go = 0; }
    SND.sfx('plunge', 1.1, 0, 0.8); L.flash = 20; drFlockReset(L); }
  if(t >= DR_GULP.out) L.gulp = null;
}

// ── THE KELP: she reaches from his helmet, it comes to her, its green flares through her, into his pack ──
function drTakeTick(L){
  const Q = L.take, t = ++Q.t, T = DR_TAKE; P.vx = 0;
  if(t === T.reach[0]) SND.sfx('hum', 0.8, kitPan(DR_KELP.x), 0.6);
  if(t === T.reach[1]) SND.sfx('glint', 1.0, kitPan(DR_KELP.x), 0.6);
  if(t === T.flare[0]){ SND.sfx('chime', 1.1, 0, 0.8); SND.sfx('glint', 1.4, 0, 0.5); JELLY.thrill = 50; }
  if(t === T.pack[1]){ JELLY.thrill = 30; SND.sfx('egg', 0.8, 0, 0.6); JELLY.bleach = Math.max(JELLY.bleach, 0.9);
    SND.white(0); SND.setSong('white'); }                                                   // the kelp his: the white theme begins, muffled under the water (the owner's)
  if(t >= T.end){ L.take = null; L.kelpGot = true; L.hatchT = 0; }
}
function drKelpAt(L){                                          // where the kelp is: in its lights, to her, into his pack
  const Q = L.take; if(L.kelpGot) return null;
  const home = {x: DR_KELP.x, y: DR_KELP.y}; if(!Q || Q.t < DR_TAKE.pull[0]) return home;
  const hd = drHelm(), T = DR_TAKE;
  if(Q.t < T.pull[1]){ const u = ease((Q.t - T.pull[0]) / (T.pull[1] - T.pull[0])); return {x: home.x + (hd.x - home.x) * u, y: home.y + (hd.y + 10 - home.y) * u}; }
  if(Q.t < T.pack[1]) return {x: hd.x, y: hd.y + 10 - (Q.t - T.pull[1]) * 0.05};
  return null;
}
// ── THE HATCH: the kelp taken, their hatch in the east wall wakes (its thread lit) and slides up into the rock ──
function drHatchTick(L){
  const t = ++L.hatchT;
  if(t === 20){ SND.sfx('hum', 0.7, kitPan(DR_HATCH.x0), 0.6); SND.sfx('glint', 0.8, kitPan(DR_HATCH.x0), 0.4); }
  if(t === 40) SND.sfx('grind', 1.1, kitPan(DR_HATCH.x0), 0.6);
  if(t > 40) drHatchSet(DR_HATCH, (t - 40) / DR_HATCH_OPEN);
}
// ── THE LOCK: sealed in behind him; the water drains away through their grates; the hatch over him slides open into
// the air (the owner's: how the wet becomes dry). Held, a still moment ──
function drLockTick(L){
  const Q = L.lock, t = ++Q.t, T = DR_LOCK; P.vx = 0;
  if(t === T.shut[0]) SND.sfx('grind', 1.0, kitPan(DR_HATCH.x0), 0.6);
  if(t >= T.shut[0] && t <= T.shut[1]) drHatchSet(DR_HATCH, 1 - (t - T.shut[0]) / (T.shut[1] - T.shut[0]));
  if(t === T.shut[1]){ SND.sfx('stomp', 0.7, kitPan(DR_HATCH.x0), 0.5); L.shake = 6; }
  if(t === T.drain[0]){ SND.sfx('rush', 0.4, kitPan(DR_SHAFT.x0), 0.5); }
  if(t > T.drain[0] && t < T.drain[1] && t % 14 === 0) SND.sfx('gurgle', 0.6 + Math.random() * 0.4, kitPan(DR_CRAWL.x0 + 40 + Math.random() * 60), 0.6);
  if(t === T.drain[1]){ DR.waterX = DR_DRY_X; P.wet = false; SND.white(1); SND.sfx('drip', 1, kitPan(P.x), 0.5); }   // in the air: the white theme clear
  if(t === T.open[0]) SND.sfx('grind', 1.3, kitPan(DR_SHAFT.x0), 0.6);
  if(t >= T.open[0] && t <= T.open[1]) drHatchSet(DR_HATCH2, (t - T.open[0]) / (T.open[1] - T.open[0]));
  if(t >= T.end){ L.lock = null; L.lockDone = true; L.drip = 40; }
}
// the water in the lock as it drains: its surface's height (null: none, all water or all air)
function drLockWater(L){
  if(L.lockDone) return null; const Q = L.lock; if(!Q || Q.t < DR_LOCK.drain[0]) return null;
  const u = Math.min(1, (Q.t - DR_LOCK.drain[0]) / (DR_LOCK.drain[1] - DR_LOCK.drain[0]));
  return DR_PK.floor + 1 + (DR_CH.floor - DR_PK.floor - 1) * (u * u * (3 - 2 * u)); }

// ── THE MURAL: the kelp in; the sonar; the old voice; the pearl next. She lights it with the last of her colour ──
function drMuralTick(L){
  const E = L.mural, t = ++E.t, T = DR_END; P.vx = 0;
  if(t === 1) DR_MURAL_END.had = muralFound(2);
  if(t === T.reach[1]) SND.sfx('hum', 1, kitPan(DR_MURAL.x), 0.7);
  muralEndSound(t, DR_MURAL_END, kitPan(DR_MURAL.x));
  if(t >= T.drain[0] && t <= T.drain[1]) JELLY.bleach = Math.max(JELLY.bleach, 0.9 + 0.1 * (t - T.drain[0]) / (T.drain[1] - T.drain[0]));   // white, for good
  if(t === T.lit){ muralFind(2); SND.white(2); }                 // (her last colour into it: the white theme whole)                                // the kelp: found (kept)
  if(t === T.ping){ L.ping = 1; SND.sfx('ping'); }
  if(t === T.voice[0]) L.voice = {t: 0};
  if(t >= T.end){ L.mural = null; L.muralDone = true; L.ping = 0; JELLY.bleach = 1; L.slide = {t: 0}; }
}
// off his helmet onto his back, slowly (her cost, shown where no clock runs)
function drSlideTick(L){
  const Q = L.slide, t = ++Q.t; P.vx = 0;
  if(t === 1) SND.sfx('chute', 0.7, kitPan(P.x), 0.4);
  if(t >= DR_SLIDE){ L.slide = null; L.helm = false; JELLY.away = false; DR_DOOR.near = 30; }
}
// THE WRECK'S FIRST SIGHT: the camera goes out past the tunnel's mouth; the end
function drEndTick(L){
  const Q = L.end, t = ++Q.t; P.vx = 0;
  const u = ease(Math.min(1, t / DR_VIEW.pan)); camX = Math.max(0, Math.min(WW - VW, Q.cx + (DR_LIP + 40 - VW / 2 - Q.cx) * u));   // set here: the hold stops the camera
  if(t === 30) SND.sfx('hum', 0.5, 0.6, 0.5, 0.6);
  if(t === 90) SND.sfx('chime', 0.6, 0.6, 0.4, 0.8);
  if(t >= DR_VIEW.fade[1] && !gameover){ gameover = true; win = true; overAt = frame; }
}

// ── THE WATCHERS: the flock that dove into the sea ahead of him at the end of the Reef (seven, in Jelly's colours),
// with him all the way down. In the chase, three lead, each steering into the gap under the next rock (the way, for
// the eye), four flank him; on the floor they circle the kelp's lights; as she lunges they dart into the crawl space
// ahead of him; in the pocket they pop up out of the puddle one by one, hop out onto the makers' floor and follow,
// watching; at the end they fly on ahead of him down the tunnel ──
const DR_FLOCK = {n: 7, lead: 3, max: 4.6, acc: 0.5};
// where to steer to go under the next rock below y (the middle of the nearest gap to x), or the lane's middle
function drGapAt(y, x){
  let next = null; for(const k of DR_ROCKS){ if(k.slab) continue; if(k.y >= y && k.y < y + 200){ next = k; break; } }
  if(!next) return (drWL(y + 60) + drWR(y + 60)) / 2;
  const ry = next.y, row = DR_ROCKS.filter(k => !k.slab && Math.abs(k.y - ry) < 30 && k.y >= y), l = drWL(ry) + 2, r = drWR(ry) - 2, iv = []; let at = l;
  row.sort((p, q) => p.x - q.x).forEach(k => { if(k.x > at) iv.push([at, Math.min(k.x, r)]); at = Math.max(at, k.x + k.w); }); if(at < r) iv.push([at, r]);
  let best = (l + r) / 2, bd = 1e9; for(const [x0, x1] of iv){ if(x1 - x0 < 16) continue; const c = (x0 + x1) / 2; if(Math.abs(c - x) < bd){ bd = Math.abs(c - x); best = c; } }
  return best; }
function drFlockReset(L){ L.birds = Array.from({length: DR_FLOCK.n}, (_, i) => ({x: P.x + 5 + (i - 3) * 9, y: P.y + 20 + (i < DR_FLOCK.lead ? 50 + i * 20 : i * 3),
  vx: 0, vy: 0, ph: i * 0.9, i, sit: false, up: false, hop: 0, face: true})); L.popT = 0; }
function drFlockTick(L){
  const t = frame, n = DR_FLOCK.n;
  if(L.lockDone && ++L.popT === 8) watcherCall('look', DR_SHAFT.x0 + 10, 1, 0.8);   // (just before the first comes up)
  for(const b of L.birds){
    let tx, ty, swim = true;
    if(drHeadDown(L)){
      if(b.i < DR_FLOCK.lead){ ty = P.y + P.h + 44 + b.i * 24; tx = drGapAt(ty, b.x) + (b.i - 1) * 5 + Math.sin(t * 0.07 + b.ph) * 3; }   // leading: into the gap
      else { const s = b.i % 2 ? 1 : -1; tx = P.x + 5 + s * (13 + (b.i - 3) * 3) + Math.sin(t * 0.05 + b.ph) * 3; ty = P.y + 2 + (b.i - 3) * 7; }   // flanking
      if(L.her.on && !L.her.wedged && P.y - L.her.y < 40) ty += 14; }                          // she's close: they bolt ahead
    else if(!L.lockDone){
      if(L.lock && b.x < DR_HATCH.x0 + 8){ b.x = DR_HATCH.x0 + 10 + b.i * 4; b.vx = 0; }        // (sealed in with him: never left outside)
      if(DR_HATCH.open >= 1 || L.lock){                                                      // the hatch open: into the lock ahead of him, the way
        tx = Math.min(DR_SHAFT.x0 + 6 + (b.i % 3) * 6, Math.max(DR_HATCH.x0 + 12 + b.i * 4, P.x + 30 + b.i * 9));
        ty = DR_CH.floor - 7 - (b.i % 2) * 3;
        if(tx >= DR_SHAFT.x0) ty = DR_PK.floor + 6 + (b.i % 3) * 3; }                          // (waiting in the shaft, under the inner hatch)
      else if(L.kelpGot){ tx = DR_HATCH.x0 - 10 - b.i * 7; ty = DR_CH.floor - 10 - (b.i % 3) * 6; }   // gathered at its mouth as it wakes
      else { const a = t * 0.025 + b.ph; tx = DR_KELP.x + Math.cos(a) * (30 + b.i * 3); ty = DR_CH.floor - 34 + Math.sin(a * 1.3) * 12; } }   // round the lights
    else swim = false;
    if(swim){ b.sit = false; b.up = false;
      const ax = Math.max(-DR_FLOCK.acc, Math.min(DR_FLOCK.acc, (tx - b.x) * 0.08 - b.vx * 0.3)), ay = Math.max(-DR_FLOCK.acc, Math.min(DR_FLOCK.acc, (ty - b.y) * 0.08 - (b.vy - (drHeadDown(L) ? L.v : 0)) * 0.3));
      b.vx = Math.max(-DR_FLOCK.max, Math.min(DR_FLOCK.max, b.vx + ax)); b.vy = Math.max(-DR_FLOCK.max, Math.min(DR_FLOCK.max + (drHeadDown(L) ? L.v : 0), b.vy + ay));
      b.x += b.vx; b.y += b.vy;
      if(drHeadDown(L)){ for(const k of DR_ROCKS){ if(k.y > b.y + 10) break; if(k.y + k.h < b.y - 10) continue;   // round the rocks, never through
          if(b.x > k.x - 3 && b.x < k.x + k.w + 3 && b.y > k.y - 6 && b.y < k.y + k.h + 6){ b.x = b.x - k.x < k.x + k.w - b.x ? k.x - 3 : k.x + k.w + 3; b.vx *= 0.5; } }
        b.x = Math.max(drWL(b.y) + 3, Math.min(drWR(b.y) - 3, b.x)); }
      else b.x = Math.max(DR_CH.x0 + 4, Math.min(DR_SHAFT.x1 - 4, b.x));
      if(Math.abs(b.vx) > 0.3) b.face = b.vx > 0;
      continue; }
    // the pocket: up out of the shaft, one by one; then on foot (hops), behind him, watching
    if(!b.up){ if(L.popT < 18 + b.i * 14){ b.x = DR_SHAFT.x0 + 6 + (b.i % 3) * 6; b.y = DR_PK.floor + 6; continue; }
      b.up = true; b.sit = true; b.hop = 1; b.hx0 = b.x; b.hy0 = DR_PK.floor - 4; b.hx1 = DR_SHAFT.x1 + 6 + b.i * 4; b.face = true;
      SND.sfx('flick', 1.6 + b.i * 0.05, kitPan(b.x), 0.3); if(b.i % 3 === 0) watcherCall('chat', b.x, 1.1 + b.i * 0.03, 0.5); continue; }
    if(L.end){ b.sit = false; b.flyT = (b.flyT || 0) + 1; if(b.flyT > b.i * 6){ b.x += 2.2 + (b.i % 3) * 0.25; b.y = Math.max(DR_TUN.roof + 9 + (b.i % 3) * 5, b.y - 0.6) + Math.sin(t * 0.3 + b.ph) * 0.4; b.face = true; } continue; }
    if(b.hop > 0){ b.hop++; const u = Math.min(1, b.hop / 12); b.x = b.hx0 + (b.hx1 - b.hx0) * u; b.y = b.hy0 + (DR_PK.floor - b.hy0) * u - Math.sin(u * Math.PI) * 7;
      if(b.hop >= 12){ b.hop = 0; b.y = DR_PK.floor; } continue; }
    const doorX = DR_DOOR.h > 0 ? DR_DOOR.x - 8 : DR_LIP - 10, want = Math.max(DR_SHAFT.x1 + 6 + (b.i % 3) * 3, Math.min(doorX - b.i * 4, P.x + 5 - 20 - b.i * 13 - (b.i % 2) * 5));   // (loosely: never a queue)
    b.face = P.x + 5 > b.x;
    if(Math.abs(want - b.x) > 8 && (t + b.i * 7) % 20 === 0){ b.hop = 1; b.hx0 = b.x; b.hy0 = b.y; b.hx1 = b.x + Math.sign(want - b.x) * Math.min(16, Math.abs(want - b.x)); b.face = b.hx1 > b.x; }
    b.peck = (t + b.i * 37) % 160 < 8; }
}

// what the reach checker (tests/reach.js) should find: the bottom (the chase is the level's own, checked by
// tests/deeprun.js). The chamber's floor; the lock only once its hatch is open, the pocket only once the lock's done;
// past her door only once it's open
DR.reach = {
  start: {x: 150, y: DR_CH.floor},
  prepare(L){ L.mode = 'floor'; L.her.on = true; L.her.wedged = true; L.her.gone = true; L.kelpGot = true; L.take = null; L.crash = null; L.lock = null;
    L.hatchT = -1e9; L.reachOnly = true; L.inPocket = false; L.muralDone = true; L.mural = null; L.slide = null; L.helm = false; L.end = null; L.gulp = null; JELLY.away = false; },
  goals: [{name: 'the kelp', x0: DR_KELP.x - 20, x1: DR_KELP.x + 20, y: DR_CH.floor},
          {name: 'the crawl space', x0: DR_CRAWL.x0 + 10, x1: DR_CRAWL.x1 - 10, y: DR_CH.floor},
          {name: 'the pocket', x0: DR_SHAFT.x1 + 4, x1: DR_SHAFT.x1 + 40, y: DR_PK.floor},
          {name: 'the mural', x0: DR_MURAL.x, x1: DR_MURAL.x + DR_MURAL.w, y: DR_PK.floor},
          {name: 'before her door', x0: 660, x1: 690, y: DR_PK.floor},
          {name: 'the tunnel', x0: DR_TUN.x0 + 20, x1: DR_TUN.x1 - 20, y: DR_PK.floor},
          {name: 'the lip', x0: DR_TUN.x1, x1: DR_LIP - 14, y: DR_PK.floor}],
  states: [
    {name: 'the hatches shut', set: L => { L.lockDone = false; drHatchSet(DR_HATCH, 0); drHatchSet(DR_HATCH2, 0); alienDoorReset(DR_DOOR); DR_DOOR.near = -999; },
     expect: {'the kelp': true, 'the crawl space': false, 'the pocket': false, 'the mural': false}},
    {name: 'the outer hatch open', set: L => { L.lockDone = false; drHatchSet(DR_HATCH, 1); drHatchSet(DR_HATCH2, 0); alienDoorReset(DR_DOOR); DR_DOOR.near = -999; },
     expect: {'the kelp': true, 'the crawl space': true, 'the pocket': false}},
    {name: 'her door shut', start: {x: DR_CRAWL.x0 + 40, y: DR_CH.floor},                   // (from inside the drained lock: the hatch shut behind him)
     set: L => { L.lockDone = true; DR.waterX = DR_DRY_X; drHatchSet(DR_HATCH, 0); drHatchSet(DR_HATCH2, 1); alienDoorReset(DR_DOOR); DR_DOOR.near = -999; },
     expect: {'the crawl space': true, 'the pocket': true, 'the mural': true, 'before her door': true, 'the tunnel': false, 'the lip': false}},
    {name: 'her door open', start: {x: DR_CRAWL.x0 + 40, y: DR_CH.floor},
     set: L => { L.lockDone = true; DR.waterX = DR_DRY_X; drHatchSet(DR_HATCH, 0); drHatchSet(DR_HATCH2, 1); DR_DOOR.h = 0; DR_DOOR.reach = 1; },
     expect: {'the pocket': true, 'the mural': true, 'the tunnel': true, 'the lip': true}},
  ],
};

function drawDeepRunEnd(t){
  ctx.fillStyle = 'rgba(2,6,10,0.85)'; ctx.fillRect(60, 150, VW - 120, 34);
  pxc('THE DEEP RUN', 156, '#8affb4');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 170, '#6a7498');
}
