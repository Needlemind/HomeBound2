// ═══ THE GARDEN (level 10; DESIGN.md section 9, "The Garden", decided 2026-12-15) ═══
// Beyond the makers: out of the Lost City's lift into the white. He carries her, black, still, in his arms; his head
// hung; his pace slow; nothing threatens him and nothing can go wrong. The only thing the player does is choose to
// keep going. One road east, dead flat:
//   THE WHITE      the white from the lift clears; the first thing through it is her black, then him, then the garden.
//                  The old voice's YOU ARE ALONE, heavenly, still over it from the lift (engine/vistas.js, HEAVEN)
//   THE WALK       held right, he walks (slow, heavy, his steps finished, never frozen mid-stride); let go, he rests
//                  with her: a hitch, his head bowing over her, his breath settling. Jump is the hitch: he holds her
//                  closer. Her tentacles swing only with him (game/her.js), and on when he stops
//   THE FLOWER     pink, the only colour, comes in at the screen's edge: his head lifts, the voice fades. He stops in
//                  front of it (he won't trample it). Down: he kneels, holds her in one arm, picks it and lays it on
//                  her bell; she is never put down. The flower's theme. As he stands the haze ahead parts: the mural
//   THE MURAL      Down: he lifts the flower off her and sets it in. Four lit; the pink flashes in and stays; the
//                  carved jellyfish stays stone (she can't touch it: the first time); the cracked sixth flashes,
//                  holds and drains. No ping (DESIGN.md: saved for the Stair). Silence
//   THE WHITE      out of the sixth's crack the white spreads over everything but her black; straight on to the Stair,
//                  no card (the owner's): only her, on the white
// The look: game/garden-art.js.

let ST_HANDOFF = null;                                                // (where she is on the white as the Garden ends: the Stair starts her there)
const GD_W = 1240, GD_H = 200, GD_FLOOR = 158;                       // dead flat: the Stair has all the height
const GD = newLevel(GD_W, GD_H, {x: GD_W - 10, y: GD_FLOOR});
LEVEL = GD;
solid(0, GD_FLOOR, GD_W, GD_H - GD_FLOOR);
GD.colliders = [...GD.solids];
GD.spawn = {x: 70, y: GD_FLOOR - STAND_H};
GD.noExit = true; GD.noCrouch = true; GD.noTally = true;             // (no eggs here: the tally hidden, as in a scene)
GD.guideWait = 1200;                                                  // (the arrow: only after twenty seconds lost)

const GD_X0 = 40;                                                     // the white he came out of: he can turn back, but not into it
const GD_FLOWER = {x: 900};                                           // the flower, on its stem, alone in its clearing
const GD_MURAL = {cx: 1080, M: {x: 1044, y: 100, w: 72, h: 52}};      // the mural: the flower's picture at the panel's foot, at his reach
const GD_PICK_X = GD_FLOWER.x - 25, GD_PLACE_X = GD_MURAL.cx - 14;    // where he stops: before the flower (his hand reaches it); at the mural
const GD_PACE = 0.45;                                                 // his walk with her: about 27px a second (a normal walk is 66)
const GD_ANIM = 7;                                                    // frames a step of the stride lasts (a footfall every 28)
const GD_T = {
  in: 300, free: 150, herIn: [0, 70], himIn: [50, 170],              // the white clearing: her first, then him; he can go from `free`
  bow: 90, breathWalk: 190, breathStill: 270,                         // stood still this long, he bows over her; his breath, walking and still
  voiceOut: 150, chevron: 180,                                        // the voice fading as he kneels to the flower; Down's chevron after
  pick: {kneel: 24, reach: 44, take: 62, lay: [80, 104], stand: 128, end: 140},
  haze: 150,                                                          // the haze ahead parting on the mural, after the pick
  place: {reach: 16, take: 26, in: 44, back: 58, step: [62, 160]},    // the flower off her, into the panel; two steps back from it, to see it
  mural: {at: 168, hintAt: 264, quiet: 420, white: [456, 696], fin: 748},   // from the place: the pink (once he has stepped back to see it); the sixth; the silence; the white
};
// the old voice on the walk (the owner's, 2026-12-15): after YOU ARE ALONE, every line it has said, in reverse order
// of their first hearing, each coming as he reaches its place on the way (forward only: walked back, it waits),
// dissolving from the last. Heavenly, its letters quicker than the lift's (step). The last fades as he kneels
const GD_VOICES = ['THE END IS NEAR', 'YOU ARE A WRECK!', 'ARE YOU QUICK ENOUGH?', 'HAVE YOU GOT THE STRENGTH?', "MIND YOU DON'T FALL!", 'CAN YOU CARRY THE BURDEN?', 'YOU WILL CRAWL IN THE END'];
const GD_VOICE_X = [160, 250, 340, 430, 520, 610, 700], GD_VOICE_STEP = 4, GD_VOICE_DISSOLVE = 50;   // where each comes (his x); its letters' pace; the dissolve
const GD_PAL = {frame: '#c9a75a', face: '#f1eadb', stone: '#d6ccb8', crack: '#b8ab92', chip: '#e2d8c4'};   // the mural, as carved here: ivory, its frame gold
const GD_MURAL_END = {light: 4, before: 4, at: GD_T.mural.at, hint: [5], hintAt: GD_T.mural.hintAt};

// ── the state ──
function gdReset(L){
  L.t = 0; L.ph = 'in'; L.still = 0; L.seen = false; L.flower = 'stem'; L.hitch = 0; L.pick = null; L.place = null; L.mt = -1;
  L.haze = 1; L.vi = 0; L.breathAt = 0; L.brake = false; L.atStop = 0; L.fin = null; L.white = 0; L.lastAnim = 0;
  P.dir = 1; P.anim = 0; P.at = 0; P.vx = 0; herSwingReset();
  heavenSay('YOU ARE ALONE', LT_HEAVEN_Y);                             // (carried from the lift; or, chosen from the list, it comes again)
  SND.setSong('garden');
}

// ── his walk (the level's own: slow, heavy, no run, no jump, no crouch) ──
function gdMove(){
  const L = GD, free = L.ph === 'walk' || L.ph === 'carry', dir = !free ? 0 : (K['ArrowLeft'] || K['KeyA']) ? -1 : (K['ArrowRight'] || K['KeyD']) ? 1 : 0;
  const jump = K['Space'] || K['ArrowUp'] || K['KeyW'], down = K['ArrowDown'] || K['KeyS'] || (typeof touchCrouch !== 'undefined' && touchCrouch);
  if(free && jump && !L.jumpHeld && L.hitch <= 0) L.hitch = 26;      // Jump: the hitch. He holds her closer; his feet never leave the ground
  L.jumpHeld = !!jump;
  if(L.hitch > 0) L.hitch--;
  if(dir) P.dir = dir;
  const target = dir * GD_PACE;
  if(dir){ P.vx += (target - P.vx) * 0.07; L.brake = false; }      // (he leans into her weight: about a third of a second to his pace)
  else if(P.vx !== 0){ if(!L.brake) P.vx = Math.sign(P.vx) * Math.max(Math.abs(P.vx) * 0.97, 0.22);   // let go: he finishes his step,
    else { P.vx *= 0.6; if(Math.abs(P.vx) < 0.05) P.vx = 0; } }                                      //  feet together, then stands
  const stop = L.ph === 'walk' ? GD_PICK_X : L.ph === 'carry' ? GD_PLACE_X : 1e9;
  P.x += P.vx;
  if(P.x < GD_X0){ P.x = GD_X0; if(P.vx < 0) P.vx = 0; }
  if(P.x > stop){ P.x = stop; if(P.vx > 0) P.vx = 0; }
  P.y = GD_FLOOR - P.h; P.vy = 0; P.grnd = true; P.on = 'g';
  let step = false;
  if(P.vx !== 0){ if(++P.at >= GD_ANIM){ P.at = 0; P.anim = (P.anim + 1) % 8; if(P.anim === 0 || P.anim === 4){ step = true; if(!dir) L.brake = true; SND.sfx('step', 0.62 + Math.random() * 0.08, 0, 0.6, 0.35); } } }
  else { P.anim = 0; P.at = 0; }
  herSwing(P.vx, step);
  L.still = P.vx === 0 && !dir ? L.still + 1 : 0;
  if(free && down && !L.downHeld){
    if(L.ph === 'walk' && P.x >= GD_PICK_X - 1) gdPickStart(L);
    else if(L.ph === 'carry' && P.x >= GD_PLACE_X - 1) gdPlaceStart(L); }
  L.downHeld = !!down;
}

// ── the play, each frame (ticked even while held: the white, the pick, the place, the mural) ──
function gdTick(){
  const L = GD; L.t++;
  if(GD.play.hold()){ herSwing(0, false);                                                         // (held: she still settles; the camera still eases)
    camX += (Math.max(0, Math.min(WW - VW, GD.play.camX())) - camX) * 0.04; }
  if(L.ph === 'in'){ if(L.t >= GD_T.free) L.ph = 'walk'; }
  if(!L.seen && GD_FLOWER.x - camX < VW - 14 && L.ph !== 'in') L.seen = true;                          // the flower in sight: his head up
  if(L.vi < GD_VOICES.length && L.ph === 'walk' && P.x >= GD_VOICE_X[L.vi]){                       // the next line, at its place
    heavenSay(GD_VOICES[L.vi], LT_HEAVEN_Y, {step: GD_VOICE_STEP, dissolve: GD_VOICE_DISSOLVE}); L.vi++; }
  if(L.pick) gdPickTick(L);
  if(L.place) gdPlaceTick(L);
  if(L.flower === 'held' && !L.pick) L.haze = Math.max(0, L.haze - 1 / GD_T.haze);
  if(L.mt >= 0) gdMuralTick(L);
  const atStop = (L.ph === 'walk' && P.x >= GD_PICK_X - 1) || (L.ph === 'carry' && P.x >= GD_PLACE_X - 1);
  L.atStop = atStop && P.vx === 0 ? L.atStop + 1 : 0;
  // his breath in the helmet: heavier walking with her, slower and settling when he stands
  if(!L.fin && L.ph !== 'in' && L.t - L.breathAt > (L.still > 60 ? GD_T.breathStill : GD_T.breathWalk)){ L.breathAt = L.t; SND.sfx('breath', L.still > 60 ? 0.9 : 1, 0, L.still > 60 ? 0.7 : 1); }
}

// ── the pick: Down before the flower. He kneels, holds her in his far arm, reaches with his near hand, picks it and lays
// it on her bell, and stands. She is never put down (the slip on the stone was the last time) ──
function gdPickStart(L){ L.ph = 'pick'; L.pick = {t: 0}; P.vx = 0; P.dir = 1; heavenFade(GD_T.voiceOut); }   // (the voice goes as he kneels)
function gdPickTick(L){
  const Q = L.pick, t = ++Q.t, T = GD_T.pick;
  if(t === T.kneel) SND.sfx('land', 0.6, 0, 0.25);
  if(t === T.take){ L.flower = 'hand'; SND.setSong('flower'); SND.sfx('glint', 1.2, 0.2, 0.6); }    // (the flower's theme: from the moment he picks it)
  if(t === T.lay[1]){ L.flower = 'held'; }
  if(t >= T.end){ L.pick = null; L.ph = 'carry'; }
}
// ── the place: Down at the mural. He lifts it off her bell and sets it into the carving ──
function gdPlaceStart(L){ L.ph = 'place'; L.place = {t: 0}; P.vx = 0; P.dir = 1; L.mt = 0; }
function gdPlaceTick(L){
  const Q = L.place, t = ++Q.t, T = GD_T.place;
  if(t === T.take) L.flower = 'hand';
  if(t === T.in){ L.flower = 'in'; muralFind(4); SND.setSong('hush'); }                            // (the theme's last note: the mural's chime)
  if(t >= T.step[0] && t < T.step[1]){ P.x -= 0.5; if(++P.at >= GD_ANIM + 2){ P.at = 0; P.anim = (P.anim + 7) % 8; if(P.anim % 4 === 0){ SND.sfx('step', 0.6, 0, 0.45, 0.35); herSwing(-0.5, true); } } }   // (back, facing it)
  else herSwing(0, false);
  if(t >= T.step[1]){ L.place = null; P.anim = 0; P.at = 0; }
}
function gdMuralTick(L){
  const t = ++L.mt, T = GD_T.mural;
  muralEndSound(t, GD_MURAL_END, 0);
  if(t === T.white[0]) SND.sfx('hum', 0.35, 0, 0.25, 0.8);
  L.white = Math.max(0, Math.min(1, (t - T.white[0]) / (T.white[1] - T.white[0])));
  if(t === T.fin && !L.fin){ L.fin = {t: 0}; const H = gdHerAt(L);                              // straight on to the Stair: her on the white,
    ST_HANDOFF = {sx: Math.round(H.x - camX), sy: Math.round(H.y - camY), dir: P.dir}; advance(); }   //  where she is on screen now (game/stair.js)
}

// the pose he's drawn in, from where the play is (engine/hero.js: the g_ poses)
function gdPose(L){
  if(L.pick){ const t = L.pick.t, T = GD_T.pick; return t < T.kneel ? 'g_hitch' : t < T.reach ? 'g_kneel' : t < T.lay[0] ? 'g_pick' : t < T.stand ? 'g_kneel' : 'g_look'; }
  if(L.place){ const t = L.place.t, T = GD_T.place; return t < T.reach ? 'g_look' : t < T.back ? 'g_place' : t >= T.step[0] && t < T.step[1] ? 'g_up' + P.anim : 'g_look'; }
  if(L.ph === 'place' || L.ph === 'end' || L.mt >= 0) return L.mt > GD_T.mural.hintAt ? 'g_bow' : 'g_idle';
  const up = L.seen && L.flower !== 'in';                                                           // the flower in sight: his head up
  if(L.hitch > 0) return 'g_hitch';
  if(P.vx !== 0) return (up ? 'g_up' : 'g_walk') + P.anim;
  return up ? 'g_look' : L.still > GD_T.bow ? 'g_bow' : 'g_idle';
}

GD.play = {
  start: L => gdReset(L),
  move: () => gdMove(),
  tick: () => gdTick(),
  hold: () => { const L = GD; return L.ph === 'in' && L.t < GD_T.free || !!L.pick || !!L.place || L.mt >= 0; },
  hidePlayer: () => true,                                            // (drawn by the level: washed by its light; her in his arms)
  hideHUD: () => true,
  camX: () => { const L = GD; return L.flower !== 'stem' ? (GD_FLOWER.x + GD_MURAL.cx) / 2 - VW / 2 + 8 : P.x + 5 - VW * 0.36; },   // (he leads; the end framed whole)
  camY: () => 0,
  endDelay: () => 30,
  guideNext: () => { const L = GD; return L.ph === 'walk' || L.ph === 'in' ? {x: GD_FLOWER.x, y: GD_FLOOR - 30} : L.ph === 'carry' ? {x: GD_MURAL.cx, y: GD_FLOOR - 34} : null; },
  drawBackground: (cx, cy) => drawGDBack(cx, cy),
  drawTerrain: (cx, cy) => drawGDGround(cx, cy),
  drawWorld: () => drawGDWorld(GD),
  drawFG: (cx, cy) => drawGDFront(GD, cx, cy),
  drawOverlay: () => drawGDOverlay(GD),
};

