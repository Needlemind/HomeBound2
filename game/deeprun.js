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
//   THE CRASH   he slips through the narrows; she, eyes shut, too big for them, slams in and wedges. The music cut
//               dead. He rights himself and lands on the floor of the kelp's chamber
//   THE KELP    in the centre of its four lights (green, teal, yellow, blue); she takes it from his helmet; its green
//               flares through her, and goes
//   THE LUNGE   she breaks loose and comes down; he runs east and crawls into the crawl space under the east wall
//               as her jaws slam at its mouth (too big again). Caught, a gulp: back by the kelp, she wedged again
//   THE POCKET  up out of the puddle at the crawl's end into an air pocket: silence, drips; the makers' flat floor;
//               the mural (the kelp in, the sonar, the pearl next; the old voice: "ARE YOU QUICK ENOUGH?"); she
//               lights it with the last of her colour, and is white for good; she slides off his helmet onto his back
//   THE DOOR    hers, at the pocket's east end: she reaches slowly. The tunnel; at its mouth the Wreck's first sight
// No air: her breath (no bar). No sting asked. No watchers (the owner's). One egg. The light note: a little fish,
// fleeing her too.

const DR_W = 1240;
const DR_YN = 17000;                                          // the narrows: the chase's end
const DR = newLevel(DR_W, DR_YN + 360, {x: 0, y: 0});
LEVEL = DR;
DR.noExit = true;                                             // it ends at the Wreck's first sight
DR.seed = 53;
DR.pace = {walk: 1.08};                                       // on the floor and in the pocket (DESIGN: a little quicker than the Shallows')
DR.water = DR_YN - 40;                                        // under the water everywhere but the pocket (east of its puddle)
DR.waterX = [0, 424];
DR.waterLook = {deep: 'rgba(0,0,0,0)', tint: 'rgba(0,0,0,0)', surf: ['#000', '#000', '#000']};   // (the level paints its own water)
DR.surfX = [];
DR.noChute = true;                                            // (no chute in the Deep Run: under the water, and her body's over his helmet)

// ── THE CHASE: its numbers (px a frame), its stretches ──
const DR_FALL = {base: 1.7, boost: 2.5, steer: 1.7, slip: 1.5};
const DR_HER = {creep: 0.1, far: 80, pull: 0.08, from: 320, gulp: 2};   // (boosting clean, she holds about 90 behind: her lips at the screen's top)   // her: what she gains on his plain fall; past far she closes faster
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

// THE ROCKS: ledges off the walls, boulders, and her rage's loose rock (it starts in the wall and slides out into
// the lane as he comes). {x, y, w, h}; a loose one also {x0, x1 (where it ends), go}
const DR_ROCKS = [];
{ const R = (x, y, w, h, o) => DR_ROCKS.push({x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), ...o});
  const rnd = (i, k) => hash2(i * 7 + 3, k + 53);
  R(110, 1500, 46, 18); R(190, 1900, 40, 16);                                               // the drop: two, gently
  for(let i = 0, y = 2500; y < 5400; i++, y += 290){                                         // open water: boulders, alternate
    const w = 40 + rnd(i, 1) * 34, x = i % 2 ? 60 + rnd(i, 2) * 70 : 170 + rnd(i, 3) * 60; R(x, y, w, 18 + rnd(i, 4) * 12); }
  for(let i = 0, y = 5800; y < 9900; i++, y += 215){                                         // the walls: the slalom
    const gap = 86 + rnd(i, 5) * 20, left = i % 2 === 0, h = 14;
    if(left) R(0, y, drWR(y) - gap, h, {wall: -1}); else R(drWL(y) + gap, y, 320 - drWL(y) - gap, h, {wall: 1});
    if(i % 5 === 3) R(140 + rnd(i, 6) * 30, y + 110, 26, 14); }                              // now and then one in the middle
  for(let i = 0, y = 10200; y < 14200; i++, y += 200){                                       // her rage: loose rock
    const gap = 84 + rnd(i, 7) * 18, left = i % 2 === 0, h = 18 + rnd(i, 8) * 8, w = 320 - gap - 34;
    if(left){ const x1 = Math.round(drWR(y) - gap - w); R(Math.round(drWL(y)) - w + 2, y, w, h, {loose: -1, x1}); }   // (from the wall it's in,
    else { const x1 = Math.round(drWL(y) + gap); R(Math.round(drWR(y)) - 2, y, w, h, {loose: 1, x1}); }                  //  out into the lane)
    if(i % 4 === 2) R(120 + rnd(i, 9) * 80, y + 100, 30, 16); }
  for(let i = 0, y = 14600; y < DR_YN - DR_FUNNEL - 100; i++, y += 330){                     // the lights: sparse, fast
    const w = 34 + rnd(i, 10) * 20; R(i % 2 ? 70 + rnd(i, 11) * 50 : 180 + rnd(i, 12) * 50, y, w, 16); }
  R(0, DR_YN, DR_NARROW.x0, DR_NARROW.h, {slab: true}); R(DR_NARROW.x1, DR_YN, 320 - DR_NARROW.x1, DR_NARROW.h, {slab: true});   // the narrows
  for(const r of DR_ROCKS) if(r.loose){ r.start = r.x; }
  DR_ROCKS.sort((a, b) => a.y - b.y); }                       // (top to bottom: the collisions walk them in order)
// the egg's nook: a right-hand ledge above it brings him down on the left; the left-hand ledge under it costs him
// the ground (he lands on it and slides off to the right)
DR.eggs = newEggs('dr', [{x: DR_NOOK.x + 7, y: DR_NOOK.y1 - 6}]);

// ── THE BOTTOM: the kelp's chamber, the crawl space, the shaft, the pocket, the door, the tunnel ──
const DR_CH = {x0: 16, x1: 312, top: DR_YN + DR_NARROW.h, floor: DR_YN + 200};
const DR_KELP = {x: 160, y: DR_CH.floor};
const DR_LIGHTS = [{x: 134, c: [90, 230, 120]}, {x: 147, c: [80, 240, 220]}, {x: 173, c: [250, 220, 90]}, {x: 186, c: [90, 150, 255]}];   // green, teal, yellow, blue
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
DR.colliders = [...DR.solids, ...DR.plats];
DR.spawn = {x: 155, y: 40};

// the scenes, in frames
const DR_IN = {fade: 60, rumble: 230, her: 300};             // the drop: from black; a rumble; she comes
const DR_GULP = {shut: 18, black: 70, out: 100};             // her jaws over him; the dark in her; spat out, back in
const DR_FLIP = 16;                                          // righting himself above the chamber's floor
const DR_TAKE = {reach: [10, 50], pull: [50, 90], flare: [90, 140], pack: [140, 170], end: 180};
const DR_LUNGE = {crack: 60, burst: 170, hit: 214, rise: 270};
const DR_END = {reach: [16, 50], lit: 56, ping: 100, voice: [120, 330], hint: 190, drain: [40, 150], end: 345};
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
    L.take = null; L.kelpGot = false; L.lunge = null; L.safe = false; L.inPocket = false; L.mural = null; L.muralDone = false;
    L.voice = null; L.ping = 0; L.slide = null; L.helm = true; L.end = null; L.shake = 0; L.flash = 0; L.broken = false;
    L.fish = {x: 175, y: 90, mode: 'swim', t: 0, at: 0}; L.drip = 60; L.steps = {d: 6};
    for(const r of DR_ROCKS) if(r.loose){ r.x = r.start; r.go = 0; }
    alienDoorReset(DR_DOOR); DR_DOOR.near = -999;
    JELLY.grey = false; JELLY.away = true; JELLY.dim = 0; JELLY.sting = 0; JELLY.bleach = 0;
    P.wet = true;                                                                            // (under the water from the first frame: no splash)
    SND.deepRunMusic(0, 1); SND.duck(0); drArtReset(L);
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return !!L.gulp || !!L.take || !!L.mural || !!L.slide || !!L.end || (DR_DOOR.reach > 0 && DR_DOOR.reach < 1); },
  hidePlayer(){ return drHeadDown(LEVEL) || (!!LEVEL.gulp && LEVEL.gulp.t >= DR_GULP.shut && LEVEL.gulp.t < DR_GULP.out); },
  speed: () => inLevelWater() ? 1.8 : 1,                     // (the floor and the crawl: under the water, but her breath; not wading's half)
  move(){ const L = LEVEL; if(drHeadDown(L)) drChase(L); else movePlayer(PLAY_DR); },
  camera(){ const L = LEVEL;
    if(drHeadDown(L)){ const d = L.her.on ? P.y - L.her.y : 200, want = 96 + Math.max(0, Math.min(90, 90 - d)) * 0.25;   // (his feet: her lips just on screen; lower as she closes)
      L.camK = L.camK == null ? want : L.camK + (want - L.camK) * 0.05;
      camX = 0; camY = Math.max(0, Math.min(CAM_MAXY, P.y - L.camK)); }
    if(L.end){ const u = ease(L.end.t / DR_VIEW.pan); camX = Math.max(0, Math.min(WW - VW, L.end.cx + (DR_LIP + 40 - VW / 2 - L.end.cx) * u)); }
    if(L.shake > 0){ camY += Math.round(Math.sin(frame * 1.9) * Math.min(3, L.shake / 6)); } },
  guideNext(){ const L = LEVEL;
    if(drHeadDown(L) || L.gulp || L.take || L.mural || L.slide || L.end) return null;
    if(!L.kelpGot) return DR_G.kelp;
    if(!L.inPocket) return P.x + 5 < DR_CRAWL.x1 ? DR_G.crawl : DR_G.shaft;
    if(!L.muralDone) return DR_G.mural;
    if(DR_DOOR.h > 0) return DR_G.door;
    return DR_G.lip; },
  tick(){
    const L = LEVEL; L.t++;
    if(L.gulp) drGulpTick(L);
    if(L.take) drTakeTick(L);
    if(L.mural) drMuralTick(L);
    if(L.slide) drSlideTick(L);
    if(L.end) drEndTick(L);
    if(L.ping > 0) L.ping++;
    if(L.voice) L.voice.t++;
    if(L.shake > 0) L.shake--;
    if(L.flash > 0) L.flash--;
    if(!drHeadDown(L) && !gameover){ updateAlienDoor(DR_DOOR);                  // in the tick: her slow reach holds him still
      if(DR_DOOR.reach > 0 && DR_DOOR.reach < 1) DR_DOOR.reach = Math.max(0.001, DR_DOOR.reach - 0.0125); }   // she reaches slowly now (half her speed)
    drFishTick(L);
    drArtTick(L);
  },
  update(){
    const L = LEVEL;
    if(drHeadDown(L)){ drHerTick(L); drLooseTick(L); return; }
    if(L.lunge) drLungeTick(L);
    kitSteps(L.steps, false, L.inPocket ? {v: 0.6, wet: 0.7, echo: 9, echoV: 0.25} : undefined);
    if(!L.kelpGot && !L.take && P.grnd && Math.abs(P.x + 5 - DR_KELP.x) < 14){ L.take = {t: 0}; P.vx = 0; P.runT = 0; P.dir = P.x + 5 < DR_KELP.x ? 1 : -1; }
    if(L.kelpGot && !L.inPocket && P.grnd && P.x + 5 > DR_SHAFT.x1 + 2 && Math.abs(drFeet() - DR_PK.floor) < 1.5){ L.inPocket = true; L.drip = 30; }
    if(L.inPocket && !L.muralDone && !L.mural && drAtMural()){ L.mural = {t: 0}; P.vx = 0; P.runT = 0; }
    if(L.inPocket && --L.drip <= 0){ L.drip = 70 + Math.floor(Math.random() * 120); SND.sfx('drip', 0.8 + Math.random() * 0.5, kitPan(DR_SHAFT.x0 + Math.random() * 300), 0.5, 0.9); }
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
  if(L.mode === 'flip'){ drFlipTick(L); return; }
  const want = boost ? DR_FALL.boost : DR_FALL.base;
  L.v += (want - L.v) * (L.v < want ? 0.08 : 0.1);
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
  const S = drStretch(P.y), d = P.y - H.y;
  const mv = DR_FALL.base + DR_HER.creep + S.her + Math.max(0, d - DR_HER.far) * DR_HER.pull;
  H.y += mv; H.jit = (H.jit + 1) % 4;
  if(H.y >= DR_YN - 2 && P.y > DR_YN + DR_NARROW.h){ H.y = DR_YN - 2; H.wedged = true; drCrash(L); return; }   // the narrows: she's too big
  if(P.y - H.y < DR_HER.gulp) drGulpStart(L);
}
function drCrash(L){
  L.crash = {t: 0}; L.shake = 40; SND.deepRunMusic(0); SND.sfx('crash', 0.6, 0, 1); SND.sfx('rumble', 0.6, 0, 1); SND.sfx('give', 0.5, 0, 0.9);
  for(let k = 0; k < 24; k++) burst(DR_NARROW.x0 - 30 + Math.random() * 100, DR_YN + DR_NARROW.h, '#3a4450', 1);
}
// her rage: rock breaking loose from the walls ahead and sliding into his way as he comes
function drLooseTick(L){
  for(const k of DR_ROCKS){ if(!k.loose) continue;
    if(!k.go && P.y > k.y - 190 && P.y < k.y){ k.go = 1; SND.sfx('grind', 0.9, kitPan(k.x1), 0.5); SND.sfx('give', 0.8, kitPan(k.x1), 0.5); }
    if(k.go === 1){ const to = k.x1, nx = k.x + Math.sign(to - k.x) * Math.min(3.2, Math.abs(to - k.x));
      const hits = P.y < k.y + k.h && P.y + P.h > k.y && P.x < nx + k.w && P.x + P.w > nx;   // (it never shoves into him: it waits)
      if(!hits) k.x = nx; if(k.x === to){ k.go = 2; burst(k.x + k.w / 2, k.y, '#4a5a68', 4); } } }
}

// ── A GULP: her jaws over him, the dark in her (her light, the heartbeat), spat out: back at the last checkpoint ──
function drGulpStart(L){ L.gulp = {t: 0, floor: !drHeadDown(L)}; SND.sfx('stomp', 0.55, 0, 1); SND.sfx('crash', 0.9, 0, 0.6); L.shake = 16; }
function drGulpTick(L){
  const Q = L.gulp, t = ++Q.t, H = L.her;
  if(t < DR_GULP.shut && !Q.floor) H.y += 3;
  if(t === 30 || t === 46) SND.sfx('heart', 0.9, 0, 0.8);
  if(t === DR_GULP.black){
    if(Q.floor){ P.x = DR_KELP.x - 30; P.y = DR_CH.floor - P.h; P.vx = 0; P.vy = 0; P.dir = 1; if(P.crouch) setCrouch(false);
      H.y = DR_YN - 2; H.wedged = true; L.lunge = {t: 0}; L.broken = false; }
    else { P.x = 155; P.y = L.cp; L.v = DR_FALL.base; L.vx = 0; L.on = null; H.y = P.y - 150;
      for(const k of DR_ROCKS) if(k.loose && k.y > L.cp - 40){ k.x = k.start; k.go = 0; } }
    SND.sfx('plunge', 1.1, 0, 0.8); L.flash = 20; drFishReset(L); }
  if(t >= DR_GULP.out) L.gulp = null;
}

// ── THE KELP: she reaches from his helmet, it comes to her, its green flares through her, into his pack ──
function drTakeTick(L){
  const Q = L.take, t = ++Q.t, T = DR_TAKE; P.vx = 0;
  if(t === T.reach[0]) SND.sfx('hum', 0.8, kitPan(DR_KELP.x), 0.6);
  if(t === T.reach[1]) SND.sfx('glint', 1.0, kitPan(DR_KELP.x), 0.6);
  if(t === T.flare[0]){ SND.sfx('chime', 1.1, 0, 0.8); SND.sfx('glint', 1.4, 0, 0.5); JELLY.thrill = 50; }
  if(t === T.pack[1]){ JELLY.thrill = 30; SND.sfx('egg', 0.8, 0, 0.6); JELLY.bleach = Math.max(JELLY.bleach, 0.9); }
  if(t >= T.end){ L.take = null; L.kelpGot = true; L.lunge = {t: 0}; }
}
function drKelpAt(L){                                          // where the kelp is: in its lights, to her, into his pack
  const Q = L.take; if(L.kelpGot) return null;
  const home = {x: DR_KELP.x, y: DR_KELP.y}; if(!Q || Q.t < DR_TAKE.pull[0]) return home;
  const hd = drHelm(), T = DR_TAKE;
  if(Q.t < T.pull[1]){ const u = ease((Q.t - T.pull[0]) / (T.pull[1] - T.pull[0])); return {x: home.x + (hd.x - home.x) * u, y: home.y + (hd.y + 10 - home.y) * u}; }
  if(Q.t < T.pack[1]) return {x: hd.x, y: hd.y + 10 - (Q.t - T.pull[1]) * 0.05};
  return null;
}
// ── THE LUNGE: she works loose, breaks through, and comes down for him; the crawl space or her jaws ──
function drLungeTick(L){
  const Q = L.lunge, t = ++Q.t, T = DR_LUNGE, H = L.her;
  if(t === 1){ SND.sfx('rumble', 0.6, 0, 0.7); L.shake = 20; }
  if(t === T.crack){ SND.sfx('give', 0.6, 0, 0.9); L.shake = 26; for(let k = 0; k < 10; k++) burst(DR_NARROW.x0 + Math.random() * 36, DR_YN + DR_NARROW.h, '#3a4450', 1); }
  if(t === T.burst){ L.broken = true; H.wedged = false; L.shake = 40; SND.sfx('crash', 0.5, 0, 1); SND.sfx('rush', 0.6, 0, 0.9);
    for(let k = 0; k < 30; k++) burst(60 + Math.random() * 200, DR_YN + DR_NARROW.h + Math.random() * 10, '#3a4450', 1); }
  if(t > T.burst && t <= T.hit){ const u = (t - T.burst) / (T.hit - T.burst); H.y = DR_YN - 2 + (DR_CH.floor - 4 - (DR_YN - 2)) * u * u; }
  if(t === T.hit){
    if(P.x + P.w / 2 < DR_CRAWL.x0 + 3){ drGulpStart(L); return; }                           // caught in the open
    L.shake = 30; SND.sfx('stomp', 0.5, kitPan(DR_CRAWL.x0), 1); SND.sfx('crash', 0.7, kitPan(DR_CRAWL.x0), 0.8);   // her jaws slam at its mouth
    for(let k = 0; k < 16; k++) burst(DR_CRAWL.x0 - 4, DR_CH.floor - Math.random() * 20, '#4a5a68', 1); }
  if(t > T.rise){ H.y -= 3 + (t - T.rise) * 0.1; if(H.y < DR_YN - 200){ H.gone = true; L.lunge = null; L.safe = true; } }
}

// ── THE MURAL: the kelp in; the sonar; the old voice; the pearl next. She lights it with the last of her colour ──
function drMuralTick(L){
  const E = L.mural, t = ++E.t, T = DR_END; P.vx = 0;
  if(t === 1) DR_MURAL_END.had = muralFound(2);
  if(t === T.reach[1]) SND.sfx('hum', 1, kitPan(DR_MURAL.x), 0.7);
  muralEndSound(t, DR_MURAL_END, kitPan(DR_MURAL.x));
  if(t >= T.drain[0] && t <= T.drain[1]) JELLY.bleach = Math.max(JELLY.bleach, 0.9 + 0.1 * (t - T.drain[0]) / (T.drain[1] - T.drain[0]));   // white, for good
  if(t === T.lit) muralFind(2);                                // the kelp: found (kept)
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

// ── the little fish: fleeing her too. Overtakes him, gets stuck, is overtaken; dives into the crawl space ahead of
// him; pops up in the puddle after them, and stays ──
function drFishReset(L){ const F = L.fish; F.x = P.x + 20; F.y = P.y + 40; F.mode = 'swim'; F.t = 0; }
function drFishTick(L){
  const F = L.fish; F.t++; F.flip = F.vx < 0;
  let tx, ty, k = 0.08;
  if(L.inPocket){ tx = DR_SHAFT.x0 + 12; ty = DR_PK.floor + 2 + Math.sin(F.t * 0.08); k = L.fishUp ? 0.1 : 1; L.fishUp = true; }
  else if(drHeadDown(L)){
    const c = F.t % 640;
    if(c < 60 && L.her.on){ F.mode = 'stuck'; tx = F.x + Math.sin(F.t * 0.9) * 1.5; ty = F.y; k = 1; }           // stuck: he goes on without it
    else if(c < 110){ F.mode = 'dash'; tx = P.x + 5 + 16; ty = P.y + 30; k = 0.12; }
    else if(c > 420 && c < 520){ F.mode = 'ahead'; tx = P.x + 5 - 20 + Math.sin(F.t * 0.05) * 10; ty = P.y + 70; k = 0.05; }
    else { F.mode = 'swim'; tx = P.x + 5 + 22 * Math.sin(F.t * 0.013); ty = P.y + 36 + 10 * Math.sin(F.t * 0.021); } }
  else if(L.kelpGot){ tx = Math.max(F.x, DR_CRAWL.x0 + 30 + Math.min(60, (L.lunge ? L.lunge.t : 99) * 0.6)); ty = DR_CH.floor - 6; k = 0.08; }   // off into the crawl space: the way
  else { tx = DR_KELP.x + 18 + Math.sin(F.t * 0.04) * 10; ty = DR_CH.floor - 26 + Math.sin(F.t * 0.06) * 4; }
  const ox = F.x; F.x += (tx - F.x) * k; F.y += (ty - F.y) * k; F.vx = F.x - ox;
}

// what the reach checker (tests/reach.js) should find: the bottom (the chase is the level's own, checked by
// tests/deeprun.js). The chamber's floor, the crawl, the shaft, up into the pocket; past her door only once it's open
DR.reach = {
  start: {x: 150, y: DR_CH.floor},
  prepare(L){ L.mode = 'floor'; L.her.on = true; L.her.wedged = true; L.her.gone = true; L.kelpGot = true; L.take = null; L.lunge = null; L.safe = true;
    L.inPocket = false; L.muralDone = true; L.mural = null; L.slide = null; L.helm = false; L.end = null; L.gulp = null; JELLY.away = false; },
  goals: [{name: 'the kelp', x0: DR_KELP.x - 20, x1: DR_KELP.x + 20, y: DR_CH.floor},
          {name: 'the crawl space', x0: DR_CRAWL.x0 + 10, x1: DR_CRAWL.x1 - 10, y: DR_CH.floor},
          {name: 'the pocket', x0: DR_SHAFT.x1 + 4, x1: DR_SHAFT.x1 + 40, y: DR_PK.floor},
          {name: 'the mural', x0: DR_MURAL.x, x1: DR_MURAL.x + DR_MURAL.w, y: DR_PK.floor},
          {name: 'before her door', x0: 660, x1: 690, y: DR_PK.floor},
          {name: 'the tunnel', x0: DR_TUN.x0 + 20, x1: DR_TUN.x1 - 20, y: DR_PK.floor},
          {name: 'the lip', x0: DR_TUN.x1, x1: DR_LIP - 14, y: DR_PK.floor}],
  states: [
    {name: 'her door shut', set: L => { alienDoorReset(DR_DOOR); DR_DOOR.near = -999; },
     expect: {'the kelp': true, 'the crawl space': true, 'the pocket': true, 'the mural': true, 'before her door': true, 'the tunnel': false, 'the lip': false}},
    {name: 'her door open', set: L => { DR_DOOR.h = 0; DR_DOOR.reach = 1; },
     expect: {'the kelp': true, 'the pocket': true, 'the mural': true, 'the tunnel': true, 'the lip': true}},
  ],
};

function drawDeepRunEnd(t){
  ctx.fillStyle = 'rgba(2,6,10,0.85)'; ctx.fillRect(60, 150, VW - 120, 34);
  pxc('THE DEEP RUN', 156, '#8affb4');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 170, '#6a7498');
}
