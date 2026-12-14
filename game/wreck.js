// ═══ The Wreck (area 4): the shapes and the play; how it looks: game/wreck-art.js ═══
// DESIGN.md, The Wreck (the owner's outline, agreed 2026-12-12): one level, the biggest in the game, in five chapters
// with checkpoints, in an air pocket under the sea. A foreign ship the makers kept, lit by the cerise of their field
// that holds the sea up as the cavern's roof; Jelly white on his back, the purest light in the place, turning grey by
// its end. Her new power, the sling (game/sling.js); the pirate octopuses (game/octopus.js); the shanty.
// Built so far, chapter 1 (the slice that proves the sling, an octopus, the light and the shanty together):
// Chapter 2, THE SHROUDS (up the foremast, across to the main mast, up to its head): game/wreck-shrouds.js.
// Chapter 3, THE TOPS (across to the mizzen by the makers' crane and car, up past its crews to the crow's nest, down
// through the breach): game/wreck-tops.js.
// Chapter 4, THE HULL (from the breach's foot west and down, deck by deck: the frieze, the heavy ring, the crew deck
// and its bosun, to the hold's door): game/wreck-hull.js.
//   THE GANGWAY  out of her tunnel high in the cavern's west wall, the watchers flying out ahead and changing as they
//                go into the cerise (one step from birds towards jellyfish: DESIGN.md); the glide down onto the
//                makers' causeway; its broken span, too wide to jump, a fallen yard of the ship's lodged on the arch
//                above it with a ring hanging: he jumps by it and she slings him over (the first sling); the causeway's end over
//                the bow; the forecastle (a checkpoint), where an octopus snatches at a watcher perched too low; the
//                waist: two hatches, each a sling (a fall costs one step down into the tween deck, a crate to climb
//                back by), then the cargo well, a chain of two rings; past the first grabber, on the well's far lip;
//                the foremast's foot (the chapter's end: a checkpoint, and the Shrouds' name as he starts up)
// Failure costs ground, never life. No air (it's air). Chute, sting and sling (DESIGN.md, section 6).

const WK_W = 4400, WK_H = 1360, WK_KEEL = 1140;
const WK_STERN = 3800;                                         // the ship's stern (east of it, the makers' tower, the void, their wall: the Hold's end)
const WK = newLevel(WK_W, WK_H, {x: 0, y: 0});
LEVEL = WK;
WK.noExit = true;                                             // it ends its own way (up the makers' wall past the mural: wreck-hold.js)
WK.seed = 71;
WK.sting = true;                                              // her sting (game/sting.js); a sting tires her
WK.stingRest = 0.5;                                           //  (no second till she's half back: the crews' chance)
WK.pace = {walk: 1.0};

// ── the shapes, west to east ──
const WK_LIP = {x0: 0, x1: 150, y: 500, roof: 466};           // her tunnel's mouth, high in the cavern's west wall
const WK_CW = {y: 600, h: 14, x0: 150, gap0: 560, gap1: 680, x1: 1130};   // the makers' causeway, its broken span
const WK_LOW = {x0: 470, x1: 800, y: 690};                    // the ledge under the span (a fall there: the rubble back up)
const WK_RUB = {x0: 564, x1: 590, y: 652};
const WK_FC = {x0: 1110, x1: 1420, y: 700};                   // the forecastle (the bow's raised deck)
const WK_DECK = {y: 760, h: 10, x0: 1420, x1: WK_STERN};          // the waist: the main deck
const WK_TW = {y: 830};                                       // the tween deck's floor, under it
const WK_HULL = {x0: 2700, x1: 3780};
const WK_BREACH = {x0: 3640, x1: 3720};                       // the breach they've cut, from the poop down into the gallery (the Hull: the stern half, inside: wreck-hull.js)
const WK_HOLD = {x0: 2280, x1: 2690, top: 840, y: 1120};       // the hold, under the main mast, west of the hold's door (wreck-hold.js)
const WK_HOLES = [{x0: 1500, x1: 1580}, {x0: 1660, x1: 1780}, {x0: 1880, x1: 2080, well: true}];   // two hatches, the cargo well
const WK_BULK = [1620, 1820];                                 // the tween deck's bulkheads (a fall costs one step, not a walk)
const WK_CRATES = [{x0: 1500, x1: 1520}, {x0: 1660, x1: 1680}, {x0: 1880, x1: 1900}];   // to climb back by (tops 30 above the floor)
const WK_MAST = {x: 2180, w: 16, top: 120};                   // the foremast (not solid: he passes in front of it)
const WK_END = 2168;                                          // its foot: the Gangway's end
// the anchors: the ship's own ring fittings (game/sling.js), each hung from something of the ship's
const WK_RINGS = [
  {x: 628, y: 534, from: 'spar'},                             // the fallen yard on the makers' arch: the first sling
  {x: 1540, y: 702, from: 'stay'},                            // the hatches: on pendants from the low stay
  {x: 1720, y: 692, from: 'stay'},
  {x: 1930, y: 690, from: 'stay'},                            // the cargo well: a chain of two
  {x: 2034, y: 690, from: 'yard'},
];
WK.anchors = WK_RINGS;
const WK_STAY = {x0: 1130, y0: 662, x1: WK_MAST.x + 8, y1: 560}; // the low stay, from the bow to the foremast
const wkStayY = x => WK_STAY.y0 + (WK_STAY.y1 - WK_STAY.y0) * (x - WK_STAY.x0) / (WK_STAY.x1 - WK_STAY.x0);

{ const S = kitSolid;
  S(0, 0, 110, WK_LIP.roof, 'rock');                                                   // the cliff over her tunnel
  S(0, WK_LIP.y, WK_LIP.x1, WK_H - WK_LIP.y, 'rock');                                  // the wall under its mouth
  S(WK_CW.x0, WK_CW.y, WK_CW.gap0 - WK_CW.x0, WK_CW.h, 'stone');                       // the causeway, west of the break
  S(WK_CW.gap1, WK_CW.y, WK_CW.x1 - WK_CW.gap1, WK_CW.h, 'stone');                     //  and east of it, to the bow
  S(450, WK_CW.y + WK_CW.h, 20, WK_H - WK_CW.y - WK_CW.h, 'stone');                    // the piers either side of the break
  S(800, WK_CW.y + WK_CW.h, 22, WK_H - WK_CW.y - WK_CW.h, 'stone');
  S(WK_LOW.x0, WK_LOW.y, WK_LOW.x1 - WK_LOW.x0, 16, 'stone');                           // the ledge under the break
  S(WK_RUB.x0, WK_RUB.y, WK_RUB.x1 - WK_RUB.x0, WK_LOW.y - WK_RUB.y, 'rubble');        // rubble: back up
  S(WK_FC.x0, WK_FC.y, WK_FC.x1 - WK_FC.x0, WK_H - WK_FC.y, 'wood');                    // the forecastle, solid to the keel
  let x = WK_DECK.x0;                                                                  // the main deck, holed
  for(const H of WK_HOLES){ S(x, WK_DECK.y, H.x0 - x, WK_DECK.h, 'wood'); x = H.x1; }
  S(x, WK_DECK.y, WK_BREACH.x0 - x, WK_DECK.h, 'wood');                             // (the breach goes on through it:
  S(WK_BREACH.x1, WK_DECK.y, WK_DECK.x1 - WK_BREACH.x1, WK_DECK.h, 'wood');      //  down into the gallery)
  S(WK_DECK.x0, WK_TW.y, WK_HOLD.x0 - WK_DECK.x0, WK_H - WK_TW.y, 'wood');             // the tween deck's floor, the hull under it, to the cradle and below (aft of it, the Hold and the Hull's decks)
  for(const b of WK_BULK) S(b, WK_DECK.y + WK_DECK.h, 10, WK_TW.y - WK_DECK.y - WK_DECK.h, 'wood');
  S(2080, WK_DECK.y + WK_DECK.h, 20, WK_TW.y - WK_DECK.y - WK_DECK.h, 'wood');          // the cargo well's east wall (the octopus's porthole)
  for(const C of WK_CRATES) S(C.x0, WK_TW.y - 30, C.x1 - C.x0, 30, 'crate'); }
WK.colliders = [...WK.solids, ...WK.plats];
WK.spawn = {x: 26, y: WK_LIP.y - 22};

// the checkpoints (DESIGN.md: saved, so quitting mid-Wreck resumes there; each a ratchet: no fall below it)
// (at, to: where along it counts; ok(L): and when. The Shrouds' are added in wreck-shrouds.js)
const WK_CP = [
  {x: 26, y: WK_LIP.y, name: 'the tunnel'},
  {x: WK_FC.x0 + 60, y: WK_FC.y, name: 'the forecastle', at: WK_FC.x0 + 30, to: WK_FC.x1},
];
// the octopuses: the one by the forecastle's porthole snatches at a watcher (a scene, never at him); the first that
// grabs, in the cargo well's east wall, watching its far lip
const WK_OCTO0 = newOcto({x: 1416, y: 730, face: 1, zone: {x0: 0, x1: 0, y: 0}, lip: {x: 0, y: 0}, drop: {x: 0, y: 0}, look: {hat: true}});
const WK_OCTO1 = newOcto({x: 2092, y: 796, face: -1, zone: {x0: 2084, x1: 2176, y: WK_DECK.y}, lip: {x: 2082, y: WK_DECK.y},
  drop: {x: 2030, y: WK_TW.y}, look: {scar: true, ring: true}});
const WK_OCTOS = [WK_OCTO1];

// the scenes, in frames
const WK_IN = {fade: 70, card: [50, 250]};                    // from black; the chapter's name
const WK_SNATCH = {peek: 20, flash: 46, reach: 58, flee: 60, back: 90};
const WK_FIN = {fade: [30, 90]};                               // (the Wreck's end is their gate now: wreck-end.js, wkGateTick; this fade unused by it)
const WK_CARD = 200;                                           // a chapter's name, held

WK.hints = [];
WK.guides = [];
WK.guideWait = 360;                                             // (six seconds stuck: the Wreck is a long way round)

const wkFeet = () => P.y + P.h;
const wkOnDeck = () => P.grnd && Math.abs(wkFeet() - WK_DECK.y) < 1.5;
const WK_TEST_SAVE = {cp: 0};                                   // (test play keeps its own checkpoint: the real one untouched)
function wkSaved(){ if(testRun) return WK_TEST_SAVE; const X = loadProgress().extra; return X.wreck || (X.wreck = {cp: 0}); }

const PLAY_WK = {
  start(L){
    if(arrivedFresh){ arrivedFresh = false; wkSaved().cp = 0; saveProgress(); }   // (played on into from the Deep Run: from the start; chosen or come back to, the checkpoint)
    if(testRun && testStart !== null){ WK_TEST_SAVE.cp = testStart; testStart = null; }   // (test play: the checkpoint chosen to start from)
    L.t = 0; L.fin = null; L.snatch = null; L.snatched = false; L.told = false; L.drips = []; L.feathers = []; L.steps = {d: 6};
    L.cp = Math.min(wkSaved().cp || 0, WK_CP.length - 1); L.octoOff = false; L.grey0 = 1;
    L.card = L.cp === 0 ? {t0: WK_IN.card[0], b: 'THE GANGWAY'} : L.cp >= WK_CP_HOLD ? {t0: 40, b: 'THE HOLD'} : L.cp >= WK_CP_HULL ? {t0: 40, b: 'THE HULL'} : L.cp >= WK_CP_CAP ? {t0: 40, b: 'THE TOPS'} : L.cp >= WK_CP_FOOT ? {t0: 40, b: 'THE SHROUDS'} : null;
    L.flick = null; wkShReset(L);
    for(const O of [WK_OCTO0, ...WK_OCTOS]) octoReset(O);
    JELLY.grey = false; JELLY.away = false; JELLY.dim = 0; JELLY.sting = 0; JELLY.bleach = 1; JELLY.sag = L.cp >= WK_CP_HULL && L.cp < WK_CP_KEEL;   // (sagging since she failed in the breach)   // white, for good (the Deep Run's end)
    SND.shanty(L.cp >= WK_CP_FOOT ? 1 : 0, L.cp >= WK_CP_HULL ? 1 : 0); L.pirate = L.cp >= WK_CP_HULL ? 1 : 0; SND.pirate(L.pirate); SND.grey(L.cp >= WK_CP_KEEL); SND.setSong('shanty');   // (the song grows by chapter: from the Shrouds, call and response; in the Hull, the rhythm section whole; from the keel, the pearl in his pack, the grey theme)
    if(L.cp > 0) wkToCheckpoint(L, true);
    SPAWN = {x: WK_CP[L.cp].x, y: WK_CP[L.cp].y - STAND_H}; P.x = SPAWN.x; P.y = SPAWN.y;   // (there already: her first tick mustn't grey her from wherever he was)    // (the engine puts him at SPAWN after this: resumed, the checkpoint)
    wkFlockReset(L); wkArtReset(L);
    L.wp = null; L.survey = null; if(L.cp === 0){ wkSurveyStart(L); L.octoOff = true; }   // (the opening survey: a fresh Wreck only, wreck-way.js)
  },
  hideHUD: () => true,
  hidePlayer(){ return wkGateHid(LEVEL); },                     // (into their gate: wreck-end.js)
  hold(){ return wkSurveyOn(LEVEL) || WK_OCTOS.some(octoHolds) || stingHolds() || wkHullHolds(LEVEL) || wkHoldHolds(LEVEL); },   // (the drop down the breach, and caught: held in the dark)
  speed: () => wkShSpeed(),
  camY: () => P.y - VH * (0.55 + 0.17 * wkShLook()) + VIS.cy,   // up the masts, framed lower: the next tier and its ring in view
  downTaken: () => wkShDown() || wkOnLid() || wkLastHeld(),   // (and the last ring: she doesn't let go)          // (the hatch's lid is a moving plat: Down must not drop him through it)
  restart(){ wkToCheckpoint(LEVEL); return true; },
  camera(){ const D = LEVEL.drop; if(D && D.ph === 'down') camY += (Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.5)) - camY) * 0.4; },   // (falling hard: kept with him)           // (Restart Level: back to the last checkpoint)
  tick(){
    const L = LEVEL; L.t++;
    wkSurveyTick(L);
    for(const O of WK_OCTOS) if(!L.octoOff && !L.fin && !O.plug) octoTick(O);
    stingBeatTick();
    if(L.snatch) wkSnatchTick(L);
    if(L.fin) wkFinTick(L);
    wkHullTick(L);
    const u = v => Math.max(0, Math.min(1, v)), climb = P.x > 2000 ? u((WK_DECK.y - P.y - P.h) / (WK_DECK.y - WK_CAP.y)) : 0;
    const tops = L.cp >= WK_CP_CAP ? 0.12 * u((P.x - WK_CAP.x1) / (WK_JAW.x - WK_CAP.x1)) : 0;
    const hull = L.cp >= WK_CP_HULL ? 0.1 * (L.cp >= WK_CP_CREW ? 0.5 + 0.5 * u((3500 - P.x) / 760) : 0.5 * u((WK_LAND.x - P.x) / 950)) : 0;
    JELLY.bleach = Math.max(JELLY.bleach, 1 + 0.15 * u((P.x - 150) / (WK_END - 150)) + 0.15 * climb + tops + hull);   // white, greying (progress, never time): along, up, across the tops, down the hull
    if(L.cp >= WK_CP_CAP){ L.pirate = Math.max(L.pirate || 0, L.cp >= WK_CP_HULL ? 1 : u((P.x - WK_CAP.x1) / (WK_POOP.hole[0] - WK_CAP.x1))); SND.pirate(L.pirate); }   // the rhythm section coming in, as he crosses the Tops (progress, never time; never back)
    wkTopsTick(L);
    wkFlockTick(L);
    wkArtTick(L);
    wkHoldTick(L);                                 // (the Hold: last, so her blaze overrides her greying)
  },
  update(){
    const L = LEVEL;
    kitSteps(L.steps, false, {v: 0.8, wet: 0.15});
    wkShUpdate(L);
    for(let i = WK_CP.length - 1; i > L.cp; i--){ const C = WK_CP[i];
      if(P.grnd && Math.abs(wkFeet() - C.y) < 1.5 && P.x + 5 > C.at && P.x + 5 < C.to && (!C.ok || C.ok(L))){ L.cp = i; wkSaved().cp = i; saveProgress(); TL('ev', 'checkpoint', {i});
        if(i === WK_CP_FOOT){ L.card = {t0: L.t + 20, b: 'THE SHROUDS'}; L.snatched = true; SND.shanty(1); }
        if(i === WK_CP_CAP) L.card = {t0: L.t + 20, b: 'THE TOPS'};
        if(i === WK_CP_HULL) L.card = {t0: L.t + 20, b: 'THE HULL'};
        break; } }
    if(!L.snatched && !L.snatch && P.grnd && P.x + 5 > WK_FC.x0 + 190 && P.x < 1880 && L.birds[WK_FLOCK.low].sit){ L.snatch = {t: 0}; }   // he's in sight of it, it's sat: the snatch (any time till the well: a quick player may beat the bird)
    if(!L.told && P.grnd && Math.abs(wkFeet() - WK_CW.y) < 1.5 && P.x + 5 > WK_CW.gap0 - 70 && P.x < WK_CW.gap0){ L.told = true; showToast(TOUCH ? 'TAP JUMP BY A RING' : 'JUMP BY A RING', 200); }
    wkTopsUpdate(L);
    // the Tops' end: down the breach, into the dark (the drop: set down at the breach's foot, wreck-hull.js)
    if(!L.drop && !L.reachOn && P.x + 5 > WK_POOP.hole[0] && P.x + 5 < WK_POOP.hole[1] && wkFeet() > WK_POOP.y + 40 && wkFeet() < WK_DECK.y){ wkDropStart(L); P.runT = 0; }
    wkHullUpdate(L);
    wkHoldUpdate(L);
    wkWayUpdate(L);
  },
  guideNext: () => wkWayGuide(LEVEL),            // the arrow: the route, all the way (wreck-way.js)
  guideProgress: () => wkWayProgress(LEVEL),
  drawBackground: (cx, cy) => drawWKBack(LEVEL, cx, cy),
  drawTerrain: (cx, cy, vh) => drawWKTerrain(LEVEL, cx, cy, vh),
  drawWorld(){ drawWKWorld(LEVEL); },
  drawWorldFront(){ drawWKFront(LEVEL); },
  drawFG(cx, cy){ drawWKFG(LEVEL, cx, cy); },
  drawLight(cx, cy){ drawWKLight(LEVEL, cx, cy); },
  drawGlow(cx, cy){ drawWKGlow(LEVEL, cx, cy); },
  drawCaption(){ drawWKCaption(LEVEL); },
  drawOverlay(){ drawWKOverlay(LEVEL); },
  endDelay: () => 20,
};
WK.play = PLAY_WK;
// its depth (engine/depth.js): his plane sharp; the breaking yard behind softened and hazed into the air, the chains nearer than him blurred dark
WK.sags = true;                                                // (Jelly sags here once she's failed: game/jelly.js)
WK.depth = {focus: 0, range: 0.05, near: {blur: 8, cap: 3, haze: 2, max: 0.6, col: '#03050c'}, far: {blur: 2, haze: 0.9, max: 0.7, col: '#6a6478'}};

// the one thing he's told, as he nears the break and the ring on the fallen yard glints: jump by it (the sling,
// game/sling.js: she offers, he asks, she does)
WK.onSling = null;                                              // (no shiver: her shiver's sprites are her old teal)

// back to the last checkpoint (Restart Level; resuming a saved Wreck): him there, nothing held, the octopuses back home
function wkToCheckpoint(L, quiet){
  const C = WK_CP[L.cp]; P.x = C.x; P.y = C.y - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.dir = 1; P.sling = null; P.shot = null; P.fling = 0;
  P.chute = false; P.fold = 0; P.leaveB = C.y; P.apexY = P.y; if(P.crouch) setCrouch(false);
  for(const O of WK_OCTOS) octoReset(O);
  if((L.cp >= 1 && !quiet) || L.cp >= WK_CP_FOOT){ L.snatched = true; L.snatch = null; }   // (Restart: the forecastle's scene has played; a resumed Wreck plays it again, till he's past it)
  wkShReset(L);
  camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55));
  if(!quiet) wkFlockReset(L);
}

// ── THE SNATCH: an octopus in the forecastle's porthole shows itself, flashes, and reaches for the watcher perched too
// low on the barrel by the step; it bursts up and away, and from then on they all keep high ──
function wkSnatchTick(L){
  const Q = L.snatch, t = ++Q.t, O = WK_OCTO0, T = WK_SNATCH, b = L.birds[WK_FLOCK.low];
  if(t === 1){ O.mode = 'peek'; O.t = 0; SND.sfx('gurgle', 0.7, kitPan(O.x), 0.6); }
  if(t === T.peek){ O.mode = 'flash'; O.t = 0; SND.sfx('grumble', 1.35, kitPan(O.x), 0.6); }
  if(t > T.peek && t < T.flash && (t - T.peek) % 8 === 4) SND.sfx('snap', 0.55, kitPan(O.x), 0.4);
  if(t === T.flash){ O.mode = 'reach'; O.t = 0; O.aim = {x: O.x + 4, y: O.y}; SND.sfx('flick', 0.5, kitPan(O.x), 0.6); }
  if(O.mode === 'reach'){ O.t++; const u = Math.min(1, (t - T.flash) / (T.reach - T.flash)); O.aim = {x: O.x + 4 + (b.px - O.x - 4) * u, y: O.y + (b.py - 2 - O.y) * u}; O.tip = O.aim; }
  if(t === T.flee){ b.flee = 1; watcherCall('chat', b.x, 1.4, 0.8); SND.sfx('flick', 0.9, kitPan(b.x), 0.5); }
  if(t === T.reach + 4){ O.mode = 'stung'; O.t = 20; SND.sfx('grumble', 0.9, kitPan(O.x), 0.6); }   // missed: it sulks back in
  if(O.mode === 'stung'){ O.t++; if(O.tip){ O.tip = {x: O.tip.x + (O.x - O.tip.x) * 0.3, y: O.tip.y + (O.y + 4 - O.tip.y) * 0.3}; if(Math.hypot(O.tip.x - O.x, O.tip.y - O.y) < 3) O.tip = null; } }
  if(t >= T.back){ O.mode = 'hide'; O.t = 0; O.tip = null; L.snatch = null; L.snatched = true; }
}

// ── THE WRECK'S END: up their wall from the mural's ledge (wreck-hold.js); the fade; the end card ──
function wkFinTick(L){
  const Q = L.fin, t = ++Q.t; P.vx *= 0.9;
  if(t === 1){ wkSaved().cp = 0; saveProgress(); SND.sfx('creak', 0.7, kitPan(P.x), 0.6, 0.4); }   // (a replay starts at the beginning)
  if(t === 40) SND.sfx('chime', 0.8, 0, 0.4, 0.6);
  if(t >= WK_FIN.fade[1] && !gameover){ gameover = true; win = true; overAt = frame; }
}

// ── THE WATCHERS: the flock that flew on ahead down her tunnel (seven, in Jelly's colours). Out of its mouth into the
// cerise, each in turn flares and changes (DESIGN.md: one step from birds towards jellyfish): its wingbeat a slow
// pulse, its wings a soft canopy over its body, three streamers trailing, a glow that breathes; a few feathers drift
// down. Then they keep high and far: the makers' clamp over the bow, the foremast's yards and head, never in octopus
// ground (one perched too low on the forecastle is snatched at, which shows why) ──
const WK_FLOCK = {n: 7, low: 6, max: 2.4, pulse: 34};
const WK_PERCH = {                                              // where they sit: before he reaches the bow, and after
  near: [[1084, 468], [1112, 461], [1140, 465], [2072, 598], [2300, 598], [2140, 428], [1452, 744]],
  far:  [[2072, 598], [2112, 598], [2268, 598], [2306, 598], [2140, 428], [2244, 428], [2188, 150]],
};
function wkFlockReset(L){
  const at = L.cp >= 1, st = L.cp >= WK_CP_HULL ? WK_PERCH_HULL : L.cp >= WK_CP_TERM ? WK_PERCH_MZ : L.cp >= WK_CP_CAP ? WK_PERCH_TOPS : L.cp >= WK_CP_MT ? WK_PERCH_MAIN : L.cp >= WK_CP_FOOT ? WK_PERCH_FORE : null;
  L.birds = Array.from({length: WK_FLOCK.n}, (_, i) => { const [px, py] = st ? st[i] : (at && !(i === WK_FLOCK.low && !L.snatched) ? WK_PERCH.far : WK_PERCH.near)[i];   // (resumed: the low one already sat, for the snatch)
    return at ? {i, x: px, y: py, vx: 0, vy: 0, form: 1, morph: 99, sit: true, px, py, ph: i * 0.9, flee: 0}
              : {i, x: 70 + i * 12, y: WK_LIP.roof + 10 + (i % 3) * 6, vx: 1.6, vy: -0.2, form: 0, morph: 0, sit: false, px, py, ph: i * 0.9, flee: 0, delay: i * 9}; });
}
function wkFlockTick(L){
  const far = L.snatched || P.x > WK_FC.x0 + 60, stage = wkShStage(L);
  for(const b of L.birds){
    if(b.delay > 0){ b.delay--; continue; }
    const [px, py] = stage === 5 ? WK_PERCH_HULL[b.i] : stage === 4 ? WK_PERCH_MZ[b.i] : stage === 3 ? WK_PERCH_TOPS[b.i] : stage === 2 ? WK_PERCH_MAIN[b.i] : stage === 1 && (b.i !== WK_FLOCK.low || L.snatched) ? WK_PERCH_FORE[b.i]
                   : ((b.i === WK_FLOCK.low ? b.flee || L.snatched : far) ? WK_PERCH.far : WK_PERCH.near)[b.i];   // (the low one sits on till it's snatched at)
    if(px !== b.px || py !== b.py){ b.px = px; b.py = py; b.sit = false; }
    if(b.form === 0 && b.x > 190 + b.i * 22){ b.form = 1; b.morph = 1; for(let k = 0; k < 4; k++) L.feathers.push({x: b.x, y: b.y, vx: (Math.random() - 0.5) * 0.6, vy: -0.4 - Math.random() * 0.4, r: Math.random() * 6, life: 200 + Math.random() * 80});
      SND.sfx('chime', 1.5 + b.i * 0.04, kitPan(b.x), 0.25, 0.7); if(b.i % 2 === 0) watcherCall('chat', b.x, 1.2 + b.i * 0.02, 0.4); }
    if(b.morph > 0 && b.morph < 99) b.morph++;
    if(b.sit) continue;
    const ty = Math.abs(b.px - b.x) > 70 ? Math.min(b.py, 540, b.y) : b.py;           // (high till over their perch: they keep high)
    const dx = b.px - b.x, dy = ty - 2 - b.y, d = Math.hypot(dx, dy);
    if(d < 3 && b.form === 1 && ty === b.py){ b.sit = true; b.x = b.px; b.y = b.py; b.vx = b.vy = 0; continue; }
    if(b.form === 0){ b.vx += Math.max(-0.08, Math.min(0.08, dx * 0.002)); b.vy += Math.max(-0.06, Math.min(0.06, dy * 0.002)) - 0.01; }   // a bird: steady wingbeats
    else { const ph = (frame + b.i * 7) % WK_FLOCK.pulse;                                                   // changed: a pulse, then a drift
      if(ph === 0){ const k = Math.min(2.4, d / 50 + 0.3); b.vx += dx / (d || 1) * k; b.vy += dy / (d || 1) * k - 0.5 + Math.max(-1, Math.min(1, dy * 0.01)); }
      b.vy += 0.025; b.vx *= 0.975; b.vy *= 0.975;
      if(d < 30){ b.vx += dx * 0.01; b.vy += dy * 0.01; } }
    const sp = Math.hypot(b.vx, b.vy); if(sp > WK_FLOCK.max){ b.vx *= WK_FLOCK.max / sp; b.vy *= WK_FLOCK.max / sp; }
    b.x += b.vx; b.y += b.vy; }
  for(const f of L.feathers){ f.x += f.vx + Math.sin((f.life + f.r * 10) * 0.05) * 0.3; f.y += f.vy; f.vy = Math.min(0.35, f.vy + 0.01); f.life--; }
  L.feathers = L.feathers.filter(f => f.life > 0);
}

// what the reach checker (tests/reach.js) should find: WK.reach, in wreck-shrouds.js (both chapters)

function drawWreckEnd(t){
  ctx.fillStyle = 'rgba(2,6,18,0.85)'; ctx.fillRect(50, 140, VW - 100, 46);
  pxc('THE WRECK', 146, '#b4c8ff');
  pxc('ON TO THE LOST CITY: MORE TO COME', 158, '#e8e4ec');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 172, '#8a7498');
}
