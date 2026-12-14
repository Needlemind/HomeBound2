// ═══ The Lost City (area 5): the shapes and the play; how it looks: game/city-art.js ═══
// DESIGN.md, The Lost City (the owner's, agreed 2026-12-14): one level in five chapters, up through the makers' city
// out of the sea, wet to dry and dark to light, while she goes the other way. Her powers fail in play, one a chapter,
// in the reverse of the order she gave them (the swing, breath, the sting, the chute, her tentacle's reach); each loss
// a scene the player plays, never a trap, answered by one of his own skills. She darkens from the Wreck's grey to a
// shiny black (JELLY.dark, game/jelly.js), slumping, her light shrinking. No ladders: no new moves.
// Built so far, chapter 1:
//   THE SEA GATE  their gate shut behind them (the Wreck's end), in the dark. The opening, safe: the passage's runes
//                 wake as her light passes; a door she opens (her keys); the lamp-crab in the hall; their lift (the city
//                 climbs for him now); out onto the sea wall's quay and THE VIEW up the great shaft, the garden's light
//                 far above (the goal), a line of his, the old voice: THE END IS NEAR. Then the first gap, a ring over
//                 it: whether he jumps for it or falls, she takes it on her own (as she first did over the causeway's
//                 break) and her grip gives: he drops into the dry dock below (no harm), a checkpoint; she is a step
//                 darker. HIS ANSWER, pushing: two of their blocks stacked under the gap is the way out. On: under a
//                 fallen piece of their city on hands and knees (the crawl, remembered); a block
//                 barring their low duct, pushed out of it; a glide (her chute still works) down to the lower pier;
//                 their lock, opened by her: the end of the chapter (THE DROWNED STREETS next)
// Failure costs ground, never life. No air yet (dry). Chute, sting, keys; the swing taken in the first gap.

const LC_W = 3200, LC_H = 4400;
const LC = newLevel(LC_W, LC_H, {x: 0, y: 0});
LEVEL = LC;
LC.noExit = true;                                                // it ends its own way (into their lock)
LC.seed = 83;
LC.sting = true; LC.stingRest = 0.5;                             // (her sting still works here: nothing strikes yet)
LC.pace = {walk: 1.0};
LC.sags = true; LC.darkens = true;                               // she sags, and darkens with each loss (game/jelly.js)
LC.anchors = [];                                                 // no sling: the ring over the first gap is a scene
LC.dust = '#6a6670';

// ── the shapes, west to east (the sea gate's undercroft, at the city's foot) ──
const LC_GATE = {x1: 36};                                        // their gate, shut behind them
const LC_PASS = {x0: 36, x1: 520, floor: 4200, roof: 4140};      // the passage in from it
const LC_HALL = {x0: 520, x1: 640, floor: 4200, roof: 3990};     // the lift's hall
const LC_VENT = {x: 612, w: 24, top: 4076, sock: 570, stone: 488};   // their vent up to the quay (the Shallows' spout, dry), its socket, its stone
const LC_QUAY = {x0: 640, x1: 1380, y: 4100};                    // the sea wall's quay, open to the great shaft
const LC_VIEW = {x: 940};                                        // where the view comes
// the view's spot (engine/vistas.js: its pool of light, motes and the eye that opens; stood still on, the view begins,
// the level's own, LC_VW, not the engine's drift: `lc` marks it)
const LC_VISTA = {x: LC_VIEW.x + 16, y: LC_QUAY.y, face: 1, look: [0, 0], lines: [], lc: 1};
const LC_VISTAS = [LC_VISTA];
const LC_RING = {x: 1442, y: 4042};                              // the ring over the first gap
const LC_DOCK = {x0: 1380, x1: 1920, floor: 4200};               // the dry dock under it (the pit)
const LC_SLAB = {x0: 1500, x1: 1920, y: 4100, h: 12};            // the far quay's deck, over the dock
const LC_SHELF = {x0: 1500, x1: 1700, y: 4180};                  // a shelf in the dock, under the deck
const LC_CRAWL = {x0: 2030, x1: 2150, roof: 4080, top: 3960};  // a fallen piece of their city on the far quay: a crawl under it
const LC_DUCT = {x0: 2200, x1: 2440, y: 4100, roof: 4070};       // their low duct (too low to jump in)
const LC_SLOT = {x0: 2460, x1: 2482, y: 4108};                  // their slot at the terrace's foot: the duct's block drops in
const LC_TERR = {x0: 2482, y: 4024};                              // the terrace (too high to jump to; the block in the slot: a step)
const LC_EDGE = 2600;                                            // the glide's edge, the terrace's end
const LC_SUMP = {x0: 2600, x1: 2720, y: 4300};                   // under it: fallen short, steps back up
const LC_LOW = {x0: 2720, x1: 3200, y: 4170};                    // the lower pier, the lock at its east end
const LC_LOCK = {x: 2990, roof: 4110, end: 3040};                // their lock: its door; past `end`, the chapter's end

const LC_DOOR = newAlienDoor({x: 440, y: LC_PASS.roof, h: LC_PASS.floor - LC_PASS.roof});
const LC_LOCKDOOR = newAlienDoor({x: LC_LOCK.x, y: LC_LOCK.roof, h: LC_LOW.y - LC_LOCK.roof});
const LC_MK = ['#2a2630', '#3a3640', '#4a4652', '#625e6c', '#7e7a88', '#a29eac'];   // their pale cut stone (makers-art.js)
const LC_B2 = newBlock({x: 1404, y: LC_DOCK.floor - 20, pal: LC_MK});              // the dock floor's block
const LC_B1 = newBlock({x: 1600, y: LC_SHELF.y - 20, pal: LC_MK});                 // the shelf's
const LC_B3 = newBlock({x: 2226, y: LC_DUCT.y - 20, pal: LC_MK});                  // the duct's, barring it: heavy (its pace, lcHeave)
const LC_BLOCKS = [LC_B2, LC_B1, LC_B3];
const LC_STACK = LC_SHELF.x0 - 20;                                // where the dock's block stands under the gap, against the shelf

{ const S = kitSolid;
  S(0, 3880, LC_GATE.x1, LC_H - 3880, 'gate');                                         // their gate
  S(LC_GATE.x1, 3880, LC_PASS.x1 - LC_GATE.x1, LC_PASS.roof - 3880, 'wall');           // the passage's roof
  S(LC_GATE.x1, LC_PASS.floor, LC_QUAY.x0 - LC_GATE.x1, LC_H - LC_PASS.floor, 'floor'); // its floor and the hall's
  S(LC_HALL.x0, 3880, LC_HALL.x1 - LC_HALL.x0, LC_HALL.roof - 3880, 'wall');          // the hall's roof
  S(LC_QUAY.x0, LC_QUAY.y, LC_QUAY.x1 - LC_QUAY.x0, LC_H - LC_QUAY.y, 'quay');        // the quay, the sea wall
  S(LC_DOCK.x0, LC_DOCK.floor, LC_DOCK.x1 - LC_DOCK.x0, LC_H - LC_DOCK.floor, 'floor'); // the dock's floor
  S(LC_SLAB.x0, LC_SLAB.y, LC_SLAB.x1 - LC_SLAB.x0, LC_SLAB.h, 'deck');               // the far quay's deck over it
  S(LC_SLAB.x1 - 20, LC_SLAB.y + LC_SLAB.h, 20, LC_DOCK.floor - LC_SLAB.y - LC_SLAB.h, 'pier');
  S(LC_SHELF.x0, LC_SHELF.y, LC_SHELF.x1 - LC_SHELF.x0, LC_DOCK.floor - LC_SHELF.y, 'shelf');
  S(LC_SLAB.x1, LC_QUAY.y, LC_SLOT.x0 - LC_SLAB.x1, LC_H - LC_QUAY.y, 'quay');         // the far quay, the duct's floor
  S(LC_SLOT.x0, LC_SLOT.y, LC_SLOT.x1 - LC_SLOT.x0, LC_H - LC_SLOT.y, 'quay');          // the slot's floor
  S(LC_TERR.x0, LC_TERR.y, LC_EDGE - LC_TERR.x0, LC_H - LC_TERR.y, 'quay');              // the terrace, out to the edge
  S(LC_CRAWL.x0, LC_CRAWL.top, LC_CRAWL.x1 - LC_CRAWL.x0, LC_CRAWL.roof - LC_CRAWL.top, 'fallen');   // the fallen piece (one of their domes) (a crawl under it)
  S(LC_DUCT.x0, 3960, LC_DUCT.x1 - LC_DUCT.x0, LC_DUCT.roof - 3960, 'wall');           // the duct's roof
  S(LC_SUMP.x0, LC_SUMP.y, LC_SUMP.x1 - LC_SUMP.x0, LC_H - LC_SUMP.y, 'floor');        // the sump under the glide
  S(2640, 4255, 80, LC_SUMP.y - 4255, 'step'); S(2680, 4212, 40, 4255 - 4212, 'step');  // its steps up to the pier
  S(LC_LOW.x0, LC_LOW.y, LC_LOW.x1 - LC_LOW.x0, LC_H - LC_LOW.y, 'quay');             // the lower pier
  S(LC_LOCK.x - 10, 3940, LC_W - LC_LOCK.x + 10, LC_LOCK.roof - 3940, 'wall');          // the lock's roof
  S(LC_W - 8, LC_LOCK.roof, 8, LC_LOW.y - LC_LOCK.roof, 'wall'); }                      // its far end
LC.solids.push(LC_DOOR, LC_LOCKDOOR, ...LC_BLOCKS);
// their vent (the kit's, as the Shallows' spouts: a stone carried to its socket, the seam of light lit, and it blows):
// dry here, a column of her light and the air it stirs, up to the quay
const LC_SOCK = newSocket({x: LC_VENT.sock, y: LC_HALL.floor});
const LC_VENT_S = newSpout({x: LC_VENT.x, w: LC_VENT.w, base: LC_HALL.floor, top: LC_VENT.top, out: 1, dry: true, on: () => socketOn(LC_CARRY, LC_SOCK)});
const LC_CARRY = {stones: [newCarryStone({x: LC_VENT.stone, y: LC_PASS.floor})], sockets: [LC_SOCK], spouts: [LC_VENT_S]};
function lcSeat(){ const s = LC_CARRY.stones[0]; LC_SOCK.stone = s; s.socket = LC_SOCK; s.held = false; s.x = LC_SOCK.x - 4; s.y = LC_SOCK.y - 9; if(P.carry === s) P.carry = null; }
LC.colliders = [...LC.solids, ...LC.plats];
LC.spawn = {x: 54, y: LC_PASS.floor - 22};

// the checkpoints (saved, as in the Wreck: quitting mid-level resumes there). Each loss's checkpoint is straight after
// it (DESIGN.md, rule 3: no fall ever makes the player watch her fail twice); what she has lost goes with it
const LC_CP = [
  {x: 54, y: LC_PASS.floor, name: 'the gate', lost: 0},
  {x: 1440, y: LC_DOCK.floor, name: 'the dock', lost: 1},
];
const LC_CP_DOCK = 1;
LC.testStarts = LC_CP.map(c => 'SEA GATE: ' + c.name.toUpperCase());

// the scenes, in frames
const LC_IN = {fade: 90, boom: 24, card: [60, 260]};
const LC_VW = {up: 480, stay: 330, back: 170, rise: 5250, world: 1050, line: 60, voice: 200};   // the view: up the shaft (rise: five times what the
                                                                                 //  world's camera can; past `world` only the shaft moves) and back; its lines
const LC_LOSS = {shot: 9, pull: 10, draw: 16, hold: 20, hang: 84, slip: 14, stun: 64, look: [26, 58]};
const LC_FIN = {fade: [10, 70], card: [40, 230], end: 250};
const LC_CARD = 200;
const LC_LINES = {view: 'HOW IS THIS EVEN POSSIBLE?', voice: 'THE END IS NEAR'};   // (the owner's)

LC.hints = [];
LC.guideWait = 420;

const lcFeet = () => P.y + P.h;
const LC_TEST_SAVE = {cp: 0};
function lcSaved(){ if(testRun) return LC_TEST_SAVE; const X = loadProgress().extra; return X.city || (X.city = {cp: 0}); }

const PLAY_LC = {
  start(L){
    if(arrivedFresh){ arrivedFresh = false; lcSaved().cp = 0; saveProgress(); }    // (played on into from the Wreck: from the start)
    if(testRun && testStart !== null){ LC_TEST_SAVE.cp = testStart; testStart = null; }
    L.t = 0; L.cp = Math.min(lcSaved().cp || 0, LC_CP.length - 1);
    L.view = null; L.viewed = L.cp > 0; L.loss = null; L.fin = null; L.glow = null; L.noChute = false; L.steps = {d: 6}; L.shake = 0;
    L.wake = L.cp > 0 ? LC_W : 0; carryReset(LC_CARRY); LC_VENT_S.k = 0; if(L.cp > 0){ lcSeat(); LC_VENT_S.k = 1; }
    L.card = L.cp === 0 ? {t0: LC_IN.card[0], b: 'THE SEA GATE'} : {t0: 40, b: 'THE SEA GATE'};
    alienDoorReset(LC_DOOR); alienDoorReset(LC_LOCKDOOR); blocksReset(LC_BLOCKS);
    JELLY.grey = false; JELLY.away = false; JELLY.dim = 0; JELLY.sting = 0; JELLY.bleach = 2; JELLY.sag = true;
    JELLY.dark = LC_CP[L.cp].lost;
    SND.lostCity(LC_CP[L.cp].lost, 0.25 + 0.15 * LC_CP[L.cp].lost, L.cp > 0);                // (the city's own theme: from the passage's runes on)
    SND.setSong(L.cp > 0 ? 'city' : 'grey');                                                    // (in the black behind their gate: still the grey theme)
    lcCrabReset(L); lcArtReset(L);
    SPAWN = {x: LC_CP[L.cp].x, y: LC_CP[L.cp].y - STAND_H}; P.x = SPAWN.x; P.y = SPAWN.y;
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return !!L.view || (!!L.loss && L.loss.ph !== 'down') || !!L.fin || stingHolds(); },
  camY(){ return P.y - VH * 0.58; },
  restart(){ lcToCheckpoint(LEVEL); return true; },
  downTaken: () => carryTakesDown(LC_CARRY),
  speed: () => spoutSlows([LC_VENT_S]),
  camera(){ const L = LEVEL; if(L.shake > 0){ L.shake--; camY += Math.round((Math.random() * 2 - 1) * 2 * L.shake / 16); } },   // (the gate's boom)
  tick(){
    const L = LEVEL; L.t++;
    if(L.t === LC_IN.boom && L.cp === 0) lcBoom(L);
    if(L.view) lcViewTick(L);
    if(L.loss) lcLossTick(L);
    if(L.loss && L.loss.ph === 'stun'){ const want = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.58)); camY += (want - camY) * 0.08; }   // (held, crouched: the view settles on him)
    if(L.fin) lcFinTick(L);
    if(L.glow) L.glow.t++;
    lcCrabTick(L);
    stingBeatTick();
    L.wake = Math.max(L.wake, P.x + 70);                          // the runes waking as her light passes
    if(!SND.state.LCM.city && P.x > 150 && !L.reachOn) SND.lostCity(SND.state.LCM.lost, null, 1);   // and with them the city's theme (at a bar line)
    lcArtTick(L);
  },
  update(){
    const L = LEVEL;
    kitSteps(L.steps, false, {v: 0.85, wet: 0.3, echo: 22, echoV: 0.25});
    if(!L.reachOn){ updateAlienDoor(LC_DOOR); updateAlienDoor(LC_LOCKDOOR); }
    updateCarry(LC_CARRY);
    updateSpout(LC_VENT_S);
    LC_B3.push = lcHeave(L);
    updateBlocks(LC_BLOCKS, {lost: lcBlockLost, lean: b => b === LC_B3 ? 40 : BLOCK_LEAN, onLand: b => { if(b === LC_B1 && Math.abs(b.y + b.h - LC_DOCK.floor) < 1) b.sink = 1; }});
    if(!L.glow && !L.reachOn && !LC_B3.fall && lcB3Seated()){ LC_B3.y = LC_SLOT.y - LC_B3.h; lcGlowStart(L); }   // in its slot (settled to it: the kit's
                                                                                                                  //  fall can stop half a pixel short)
    // the view: its spot on the quay (the engine's marks); stood still on, the eye opens and the view begins. Its tall
    // picture is painted a little each frame as he comes up onto the quay, and dropped when it's done with
    if(L.reachOn) return;
    if(!L.viewed && VIS.cur && VIS.cur.lc){ VIS.cur = null; VIS.k = 0; L.viewed = true; lcViewStart(L); }
    { const vs = VIS.spots.find(s => s.lc); if(vs) vs.seen = L.viewed; }
    if(!L.viewed && L.cp < LC_CP_DOCK && P.x > LC_QUAY.x0 - 90 && lcFeet() <= LC_QUAY.y + 2) lcTallWork(3);
    if((L.viewed || L.cp >= LC_CP_DOCK) && !L.view && (LC_ART.tall || lcTallJob)) lcTallFree();
    // the first gap: off the quay's end over it, jumping or falling, she takes the ring
    if(!L.loss && L.cp < LC_CP_DOCK && !P.grnd && P.x + 5 > LC_QUAY.x1 - 6 && P.x < LC_SLAB.x0 && lcFeet() < LC_QUAY.y + 30) lcLossStart(L);
    // the end: into their lock
    if(!L.fin && P.x + 5 > LC_LOCK.end && lcFeet() <= LC_LOW.y + 1) lcFinStart(L);
  },
  guideNext: () => lcGuide(LEVEL),
  guideProgress: () => lcProgress(LEVEL),
  drawBackground: (cx, cy) => drawLCBack(LEVEL, cx, cy),
  drawTerrain: (cx, cy, vh) => drawLCTerrain(LEVEL, cx, cy, vh),
  drawWorld(){ drawLCWorld(LEVEL); },
  drawWorldFront(){ drawLCFront(LEVEL); },
  drawLight(cx, cy){ drawLCLight(LEVEL, cx, cy); },
  drawGlow(cx, cy){ drawLCGlow(LEVEL, cx, cy); },
  drawCaption(){ drawLCCaption(LEVEL); },
  drawOverlay(){ drawLCOverlay(LEVEL); },
  endDelay: () => 20,
};
LC.play = PLAY_LC;

// back to the last checkpoint (Restart Level; a resumed city)
function lcToCheckpoint(L){
  const C = LC_CP[L.cp]; P.x = C.x; P.y = C.y - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.dir = 1; P.sling = null; P.shot = null;
  P.chute = false; P.fold = 0; P.leaveB = C.y; P.apexY = P.y; if(P.crouch) setCrouch(false);
  L.loss = null; L.noChute = false; L.view = null;
  if(P.carry || !LC_SOCK.stone){ carryReset(LC_CARRY); if(L.cp > 0) lcSeat(); }     // (the vent's stone: home, or seated past it)
  camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.58));
}

// the gate's last boom behind them (the deep one, heard once, never seen again)
function lcBoom(L){ SND.sfx('stomp', 0.35, -0.8, 1); SND.sfx('grind', 0.4, -0.8, 0.6, 0.6); L.shake = 16; }

// ── THE VIEW: out on the quay, the camera goes up the great shaft, tier on tier of their city rising into the dark,
// to the garden's light far above (where they're going), and back. A line of his; the old voice. A key cuts it short ──
function lcViewStart(L){ lcTallWork(1e9); L.view = {t: 0, y0: camY, vy: camY, out: -1}; P.vx = 0; P.runT = 0; SND.sfx('hum', 0.5, 0, 0.35); }
function lcViewEnd(L){ camY = L.view.y0; L.view = null; lcTallFree(); }
function lcViewTick(L){
  const V = L.view, t = ++V.t, T = LC_VW, top = V.y0 - T.rise, wtop = Math.max(0, V.y0 - T.world);
  const at = vy => { V.vy = vy; camY = Math.max(wtop, vy); };                           // (vy: where the view's camera is; the world's stops at wtop)
  if(t > 40 && V.out < 0 && visMoveKey()) V.out = t;                                     // (a key: cut it short)
  if(V.out >= 0 && t < V.out + 50){ at(V.cut + (V.y0 - V.cut) * ease((t - V.out) / 50)); if(t === V.out + 49) lcViewEnd(L); return; }
  if(t <= T.up) at(V.y0 + (top - V.y0) * ease(t / T.up));
  else if(t <= T.up + T.stay) at(top);
  else if(t <= T.up + T.stay + T.back) at(top + (V.y0 - top) * ease((t - T.up - T.stay) / T.back));
  else { lcViewEnd(L); return; }
  V.cut = V.vy;
  if(t === T.up + T.voice - 20) SND.sfx('hum', 0.4, 0, 0.4);
}
const lcViewLine = L => { const V = L.view; if(!V || V.out >= 0) return null; const t = V.t - LC_VW.up, T = LC_VW;
  if(t >= T.line && t < T.voice - 10) return {text: LC_LINES.view, a: Math.min(1, (t - T.line) / 20, (T.voice - 10 - t) / 20)};
  if(t >= T.voice && t < T.stay) return {text: LC_LINES.voice, old: true, a: Math.min(1, (t - T.voice) / 30, (T.stay - t) / 30)};
  return null; };

// ── THE SWING FAILS: the first gap. She takes the ring on her own, as she first did over the causeway's break in the
// Wreck: the shot, the stick, the draw in under the ring and back, the stretch held a beat too long, trembling; then
// her grip gives, the tentacle slides off the ring and whips back limp, no ping. He drops into the dock (no chute: she
// has nothing left to open with), lands crouched, a beat, and turns to look at her: a step darker, slumped. A checkpoint ──
function lcLossStart(L){ L.loss = {ph: 'shot', k: 0, t: 0, x0: P.x, y0: P.y, vx: P.vx, vy: P.vy}; P.runT = 0; P.chute = false; P.fold = 0;
  SND.sfx('flick', 1.2, kitPan(LC_RING.x), 0.7); }
const lcPt = () => ({x: P.x + 5, y: P.y + 6});
function lcLossTick(L){
  const Q = L.loss, T = LC_LOSS, R = LC_RING; Q.t++; Q.k++;
  const under = {x: R.x - 5, y: R.y + 28 - 6}, back = {x: under.x - 10, y: under.y + 8};
  if(Q.ph === 'shot'){ P.x += Q.vx * 0.5; P.y += Math.min(1, Q.vy) * 0.5;                   // a few frames in flight; he drifts on
    if(Q.k >= T.shot){ Q.ph = 'pull'; Q.k = 0; Q.from = {x: P.x, y: P.y}; SND.sfx('snap', 1.1, kitPan(R.x), 0.6); } }
  else if(Q.ph === 'pull'){ const u = ease(Q.k / T.pull); P.x = Q.from.x + (under.x - Q.from.x) * u; P.y = Q.from.y + (under.y - Q.from.y) * u;
    if(Q.k >= T.pull){ Q.ph = 'draw'; Q.k = 0; SND.sfx('creak', 1.6, kitPan(R.x), 0.5); } }
  else if(Q.ph === 'draw'){ const u = ease(Q.k / T.draw); P.x = under.x + (back.x - under.x) * u; P.y = under.y + (back.y - under.y) * u;
    if(Q.k >= T.draw){ Q.ph = 'hold'; Q.k = 0; } }
  else if(Q.ph === 'hold'){ P.x = back.x + ((Q.k >> 1) & 1) * 0.5; P.y = back.y;                // the stretch held, trembling: a beat too long
    if(Q.k % 6 === 0) SND.sfx('creak', 1.9 - Q.k * 0.01, kitPan(R.x), 0.3);
    if(Q.k >= T.hold){ Q.ph = 'hang'; Q.k = 0; } }
  else if(Q.ph === 'hang'){ const k = Q.k, sw = Math.cos(k * 0.11) * Math.exp(-k / 34);           // he swings back in under it and hangs
    P.x = under.x + (back.x - under.x) * sw + Math.sin(k * 0.07) * 0.6; P.y = under.y + (back.y - under.y) * sw * sw + (k > T.hang - 24 ? ((k >> 1) & 1) * 0.5 : 0);   // there, swaying,
    P.vx = 0; P.vy = 0; P.dir = 1;                                                              //  nothing he can do; her grip going
    if(k % Math.max(4, 14 - (k >> 3)) === 0) SND.sfx('creak', 2.1 - k * 0.006, kitPan(R.x), 0.25 + k * 0.002);
    if(k >= T.hang){ Q.ph = 'slip'; Q.k = 0; SND.sfx('snap', 0.6, kitPan(R.x), 0.8); SND.sfx('drop'); } }
  else if(Q.ph === 'slip'){ if(Q.k === 1){ P.vx = 0.35; P.vy = 0.5; L.noChute = true; P.apexY = P.y; }   // her grip gives
    JELLY.dark = (Q.k >> 1) & 1 ? 1 : 0;
    if(Q.k >= T.slip){ Q.ph = 'down'; Q.k = 0; JELLY.dark = 1; } }
  else if(Q.ph === 'down'){ if(P.grnd){ Q.ph = 'stun'; Q.k = 0; P.vx = 0;
      L.cp = LC_CP_DOCK; lcSaved().cp = L.cp; saveProgress(); TL('ev', 'checkpoint', {i: L.cp});
      SND.sfx('stomp', 0.6, kitPan(P.x), 0.9); SND.sfx('land', 0.6, kitPan(P.x), 0.8); SND.lostCity(1, 0.4);
      if(!P.crouch) setCrouch(true); for(let k = 0; k < 8; k++) burst(P.x + 5, lcFeet(), LC.dust, 1); } }
  else if(Q.ph === 'stun'){
    P.dir = Q.k >= T.look[0] && Q.k < T.look[1] ? -1 : 1;                                     // he turns to look at her
    if(Q.k === T.look[0]) SND.sfx('gurgle', 0.45, kitPan(P.x), 0.2);
    if(Q.k >= T.stun){ L.loss = null; L.noChute = false; if(P.crouch && canStand()) setCrouch(false); P.dir = 1; } }
}
// he hangs from her in it, arms up (the sling's pose), from the pull to her grip giving
defineAbility({id: 'lcpose', pose: () => LEVEL === LC && LEVEL.loss && ['pull', 'draw', 'hold', 'hang'].includes(LEVEL.loss.ph) ? 'hang' : null});
// her tentacle in the scene: out to the ring and held; slipping off it and whipping back limp
function lcLossTentacle(L){
  const Q = L.loss; if(!Q || Q.ph === 'down' || Q.ph === 'stun') return null;
  const h = lcPt(), R = LC_RING, d = Math.hypot(R.x - h.x, R.y - h.y);
  if(Q.ph === 'shot') return {x: h.x + (R.x - h.x) * Math.min(1, Q.k * 11 / d), y: h.y + (R.y - h.y) * Math.min(1, Q.k * 11 / d), taut: 0.6};
  if(Q.ph === 'slip'){ const u = Q.k / LC_LOSS.slip; return {x: R.x + (h.x - R.x) * u, y: R.y + 6 + (h.y + 14 - R.y) * u * u, taut: 0, limp: true}; }
  return {x: R.x, y: R.y + 3, taut: Q.ph === 'hold' || Q.ph === 'hang' ? 1 : 0.8, tremble: Q.ph === 'hold' || Q.ph === 'hang' ? (Q.ph === 'hang' ? 1 + Q.k / LC_LOSS.hang : 1) : 0};
}

// ── the blocks: nothing is lost (DESIGN.md: no loss may leave the player stuck). The dock's block against the near
// wall (he can't get behind it), or the shelf's on the dock's floor (it can't go back up), sinks and comes home; the
// duct's, fallen off the far quay, home in the duct (he's past it by then) ──
// THE DUCT'S BLOCK: heavy. He works at it, in heaves (it goes, slows, goes), slower than any before. Through the duct
// and out, it drops into their slot at the terrace's foot and stands in it a step high: and the back of the city wakes,
// her light (teal, as she was) running out along it to their lock
const lcB3Seated = () => LC_B3.x >= LC_SLOT.x0 - 0.5 && LC_B3.x + LC_B3.w <= LC_SLOT.x1 + 0.5 && Math.abs(LC_B3.y + LC_B3.h - LC_SLOT.y) < 1;
function lcHeave(L){ return 0.12 + 0.3 * Math.max(0, Math.sin(L.t * 0.09)); }                         // (about 0.22 on average; the others 0.55)
function lcGlowStart(L){ if(L.glow) return; L.glow = {t: 0}; L.wake = LC_W;
  SND.sfx('chime', 0.9, kitPan(LC_SLOT.x0), 0.8); SND.sfx('hum', 0.6, kitPan(LC_SLOT.x0), 0.7); SND.sfx('stomp', 0.5, kitPan(LC_SLOT.x0), 0.6); }
const lcGlowK = L => L.glow ? Math.min(1, L.glow.t / 150) : 0;
function lcBlockLost(b){
  if(b === LC_B2) return b.x <= LC_DOCK.x0 + 0.5;
  if(b === LC_B1) return Math.abs(b.y + b.h - LC_DOCK.floor) < 1;
  if(b === LC_B3) return b.y + b.h > LC_DUCT.y + 1 && !lcB3Seated();
  return false;
}

// ── the chapter's end: into their lock; the fade; the next chapter's name; the end card ──
function lcFinStart(L){ L.fin = {t: 0}; P.vx = 0; SND.sfx('hum', 0.6, 0.6, 0.5); }
function lcFinTick(L){
  const Q = L.fin, t = ++Q.t; P.vx *= 0.9;
  if(t === 1){ lcSaved().cp = 0; saveProgress(); }                                           // (a replay starts at the gate, for now)
  if(t === 30) SND.sfx('grind', 0.8, 0.6, 0.6);
  if(t >= LC_FIN.end && !gameover){ gameover = true; win = true; overAt = frame; }
}

// ── the lamp-crab (the light note, DESIGN.md): small, shy, living in a fallen lamp of theirs it drags about the hall.
// It comes out to look at her light; when he comes close it pulls itself into its lamp, and peeks out once he's by ──
function lcCrabReset(L){ L.crab = {x: 556, dir: 1, st: 'out', t: 0, peek: 1, leg: 0}; }
function lcCrabTick(L){
  const C = L.crab, d = Math.abs(P.x + 5 - C.x), near = d < 46 && Math.abs(lcFeet() - LC_HALL.floor) < 30;
  C.t++;
  if(C.st === 'out'){ C.peek = Math.min(1, C.peek + 0.08);
    if(near){ C.st = 'in'; C.t = 0; SND.sfx('snap', 2.2, kitPan(C.x), 0.25); }
    else if(C.t % 160 < 60){ C.x += C.dir * 0.25; C.leg++; if(C.x > 590 || C.x < 530) C.dir = -C.dir; } }
  else { C.peek = Math.max(0, C.peek - 0.2); if(!near && C.t > 90){ C.st = 'out'; C.t = 0; C.dir = P.x + 5 > C.x ? 1 : -1; } }
}

// ── the way: the places to head for; in the dock, the puzzle's next step ──
const LC_WAY = [{x: 446, y: LC_PASS.floor - 30}, {x: LC_VENT.x + 12, y: LC_VENT.top - 10}, {x: LC_VIEW.x + 10, y: LC_QUAY.y - 24},
  {x: LC_QUAY.x1 - 20, y: LC_QUAY.y - 24}, {x: LC_CRAWL.x0 - 12, y: LC_QUAY.y - 12}, {x: 2180, y: LC_QUAY.y - 24}, {x: LC_SLOT.x0 + 11, y: LC_SLOT.y - 34}, {x: LC_EDGE - 10, y: LC_TERR.y - 24},
  {x: LC_LOCK.x - 10, y: LC_LOW.y - 24}];
const LC_STEP = [{x: LC_B2.x - 6, y: LC_DOCK.floor - 24}, {x: LC_B1.x + 26, y: LC_SHELF.y - 24}, {x: LC_STACK + 6, y: LC_SHELF.y - 44}];
const lcInDock = () => lcFeet() > LC_QUAY.y + 20 && P.x + 5 > LC_DOCK.x0 && P.x < LC_DOCK.x1;
function lcPitStep(){ return Math.abs(LC_B2.x - LC_STACK) > 1 ? 0 : Math.abs(LC_B1.x - LC_B2.x) >= 10 || Math.abs(LC_B1.y + 20 - LC_B2.y) > 1 ? 1 : 2; }   // (the shelf's on it: anywhere it won't tip)
function lcGuide(L){
  if(L.cp === 0 && !LC_SOCK.stone && P.y > LC_QUAY.y){ const st = LC_CARRY.stones[0];          // the vent: its stone, then its socket
    return P.carry ? {x: LC_SOCK.x, y: LC_SOCK.y - 20} : {x: st.x + 4, y: st.y - 12}; }
  if(L.cp >= LC_CP_DOCK && lcInDock()){ const s = lcPitStep(); return s === 0 ? {x: LC_B2.x - 4, y: LC_DOCK.floor - 24} : LC_STEP[s]; }
  return LC_WAY.find(g => lcProgress(L) < g.x - 12) || null;
}
const lcProgress = L => (L.cp >= LC_CP_DOCK && lcInDock() ? 1380 + lcPitStep() * 40 + (P.y < LC_SHELF.y - 30 ? 20 : 0) : P.x + 5);

// what the reach checker (tests/reach.js) should find: the shapes, the scenes out of it, the doors open; the vent's
// stone seated (it blows) but where it says otherwise. The ring is a scene, not a sling: the first gap is crossed only by the dock's two blocks stacked
// under it (one is a block short); the duct's block (too high to jump over in there) is pushed on through it into
// its slot, the step up to the terrace
const lcSet = (b2, b1, b3, lock, vent = true) => L => { blocksReset(LC_BLOCKS);
  carryReset(LC_CARRY); if(vent){ lcSeat(); LC_VENT_S.k = 1; } else LC_VENT_S.k = 0;
  if(b2){ LC_B2.x = LC_STACK; }
  if(b1){ LC_B1.x = LC_STACK; LC_B1.y = LC_B2.y - 20; }
  if(b3){ LC_B3.x = LC_SLOT.x0 + 1; LC_B3.y = LC_SLOT.y - 20; }
  LC_LOCKDOOR.h = lock ? 0 : LC_LOCKDOOR.h0; };
const LC_DOCKSTART = {x: 1440, y: LC_DOCK.floor};
LC.reach = {
  start: {x: 54, y: LC_PASS.floor},
  everyStateSpots: true,                                          // (the blocks, moved, are new ground)
  prepare(L){ L.reachOn = true; L.view = null; L.viewed = true; L.loss = null; L.fin = null; L.cp = 0; L.noChute = false;
    LC_DOOR.h = 0; LC_DOOR.reach = 1; carryReset(LC_CARRY); lcSeat(); LC_VENT_S.k = 1; },
  goals: [{name: 'the hall', x0: LC_HALL.x0, x1: LC_QUAY.x0, y: LC_HALL.floor},
          {name: 'the quay', x0: LC_QUAY.x0, x1: LC_QUAY.x1, y: LC_QUAY.y},
          {name: 'the dock', x0: LC_DOCK.x0, x1: LC_SHELF.x0, y: LC_DOCK.floor},
          {name: 'the shelf', x0: LC_SHELF.x0, x1: LC_SHELF.x1, y: LC_SHELF.y},
          {name: 'the far quay', x0: LC_SLAB.x0, x1: LC_CRAWL.x0, y: LC_QUAY.y},
          {name: 'past the crawl', x0: LC_CRAWL.x1, x1: LC_DUCT.x0, y: LC_QUAY.y},
          {name: 'past the duct', x0: LC_DUCT.x1, x1: LC_SLOT.x0, y: LC_QUAY.y},
          {name: 'the terrace', x0: LC_TERR.x0, x1: LC_EDGE, y: LC_TERR.y},
          {name: 'the sump', x0: LC_SUMP.x0, x1: 2640, y: LC_SUMP.y},
          {name: 'the lower pier', x0: LC_LOW.x0, x1: LC_LOCK.x, y: LC_LOW.y},
          {name: 'the lock', x0: LC_LOCK.x + 14, x1: LC_W - 10, y: LC_LOW.y}],   // (last: the way on, for the trap check)
  states: [
    {name: "the opening, the vent's stone where it lies: the quay out of reach", set: lcSet(false, false, false, false, false),
     expect: {'the hall': true, 'the quay': false}},
    {name: 'the opening (the door open, the vent blowing): the first gap not crossed', set: lcSet(false, false, false, false),
     expect: {'the hall': true, 'the quay': true, 'the dock': true, 'the far quay': false, 'past the duct': false, 'the lower pier': false}},
    {name: 'in the dock, the blocks where they lie', set: lcSet(false, false, false, false), start: LC_DOCKSTART,
     expect: {'the dock': true, 'the shelf': true, 'the quay': false, 'the far quay': false}},
    {name: "the dock's block under the gap (one high: a block short)", set: lcSet(true, false, false, false), start: LC_DOCKSTART,
     expect: {'the shelf': true, 'the far quay': false}},
    {name: "and the shelf's on it (two high): out, under the fallen dome; the duct's block in the duct (the terrace out of reach)", set: lcSet(true, true, false, false), start: LC_DOCKSTART,
     expect: {'the far quay': true, 'past the crawl': true, 'the terrace': false, 'the lower pier': false, 'the lock': false}},
    {name: "the duct's block in its slot (a step up to the terrace), the lock open (everything)", set: lcSet(true, true, true, true), start: LC_DOCKSTART,
     expect: {'the far quay': true, 'past the duct': true, 'the terrace': true, 'the sump': true, 'the lower pier': true, 'the lock': true, 'the quay': false}},
  ],
};

function drawLostCityEnd(t){
  ctx.fillStyle = 'rgba(2,6,14,0.85)'; ctx.fillRect(50, 140, VW - 100, 46);
  pxc('THE LOST CITY', 146, '#b4e8e0');
  pxc('THE SEA GATE: MORE TO COME', 158, '#e8e4ec');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 172, '#7a9a98');
}
