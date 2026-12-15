// ═══ THE STAIR (level 11, the final level; DESIGN.md section 9, "The Stair", the owner's, 2026-12-15) ═══
// Straight on from the Garden's white, nothing between: only her black on the white, then him fading back in, then a
// white stair with gold trim, rising east. No honey light, no set dressing: the stair, the white, and at its top a
// golden light pulsing, inviting. Nothing threatens him and nothing can go wrong.
//   THE CLIMB      held right, he carries her up at the Garden's pace; from halfway he slows (his stride longer in
//                  coming, his head lower); near the top he goes down on his knees, then onto his hands, and crawls
//                  the last of it, still carrying her (she lies under him, against his chest). The old voice silent.
//                  As he climbs the watchers come: vast jellies, faded into the white as if part of it, edged in
//                  gold, one by one, seven by the top. They watch him (the light in each turns to him)
//   THE BATH       at the top, their bath: a white box with glass sides, teal water, an egg in it (the mural's cracked
//                  sixth: the crack in gold). The one thing the player does: Down (or Up, Jump) at it. He kneels up,
//                  lifts her over the glass, lets her go into the water, and climbs in after her
//   THE STILLNESS  his air bar: full, running down, flashing red, empty. The player can't stop it. He does not black
//                  out. His bubbles stop. Nothing; a handful of beats (the owner's line, when written: ST_VOICE)
//   THE RISING     the Gold theme. She rises, stronger than ever: teal, lined in gold; he rises with her, his helmet
//                  gold. The bath's egg hatches (orange); a small jelly for each egg he found rises after it, each its
//                  own colour, never teal, and the tally's eggs go out one by one. A door from nowhere, east; he walks
//                  to it, she and they floating round him; into its light: white. THE STAIR / THE HOMECOMING
// The look: game/stair-art.js.

const ST_W = 1560, ST_H = 760, ST_F0 = ST_H - 42;                    // the landing's floor
const ST_X0 = 260, ST_TR = 12, ST_RS = 6, ST_N = 75;                 // the stair: its foot, each step's tread and rise, how many
const ST_X1 = ST_X0 + ST_N * ST_TR, ST_FT = ST_F0 - ST_N * ST_RS;   // its top (1160, the top floor at 268)
const ST = newLevel(ST_W, ST_H, {x: ST_W - 10, y: ST_FT});
LEVEL = ST;
solid(0, ST_F0, ST_X0, ST_H - ST_F0);
solid(ST_X1, ST_FT, ST_W - ST_X1, 40);
ST.colliders = [...ST.solids];
ST.spawn = {x: 180, y: ST_F0 - STAND_H};
ST.noExit = true; ST.noCrouch = true; ST.noTally = true;             // (the tally drawn by the level, at the rising)
ST.guideWait = 1500;

const ST_BATH = {x: 1238, w: 78, h: 36, water: 29, base: 4};        // the bath, on the top floor: left, width, glass height, water depth, its plinth
const ST_STOP = ST_BATH.x - 24;                                      // where his crawl ends (P.x), its glass at his reach
const ST_DOOR = {x: 1400, w: 20, h: 40};                             // the door from nowhere: its left, on the top floor
const ST_LIGHT = {x: ST_BATH.x + ST_BATH.w / 2, y: ST_FT - 58};      // the golden light, over the bath
const ST_X_MIN = 40;                                                 // the white he came out of
const ST_VOICE = null;                                               // the old voice's one line, in the stillness: the owner's words, to come
const ST_KID_COLS = [                                                // the small jellies: each its own colour, never teal. The bath's egg: orange
  ['#ffd0a0', '#ff8a3a', '#c4501a'], ['#ffe9a8', '#f2c23a', '#b8861a'], ['#ffc4dc', '#f26ea8', '#b23a72'], ['#e0d0ff', '#9a72f2', '#5a3ab8'],
  ['#c8e0ff', '#4a8af2', '#2a4ab2'], ['#d8ffb8', '#7ad24a', '#3a8a1a'], ['#ffc0b8', '#f24a3a', '#a81a1a'], ['#f0f0f4', '#b8bcc8', '#6a6e7a'],
  ['#fff0c0', '#ffd24a', '#d8962a'], ['#e8c8ff', '#c86af2', '#7a2ab0']];
const ST_KIDS_MAX = 10;                                              // (DESIGN.md: at most ten, and Jelly)

const stFloor = x => x < ST_X0 ? ST_F0 : x >= ST_X1 ? ST_FT : ST_F0 - (Math.floor((x - ST_X0) / ST_TR) + 1) * ST_RS;   // the step under x
const stU = x => Math.max(0, Math.min(1, (x - ST_X0) / (ST_X1 - ST_X0)));              // how far up (0 to 1)
const ST_PACE = {walk: GD_PACE, slow: 0.2, crawl: 0.13, half: 0.5, down: 0.9};          // the Garden's pace; from halfway slower; at `down`, to his knees
const ST_ANIM = {walk: GD_ANIM, slow: 13, crawl: 12};
const ST_WATCH_AT = [0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.92];       // where each watcher comes (how far up); the seventh near the top
const ST_T = {
  in: 300, free: 170, himIn: [40, 170], white: [150, 300],          // the white: her, then him, then the stair out of it
  down: 120, chevron: 150, breathWalk: 170, breathCrawl: 120,
  bath: {kneel: 24, lift: [34, 84], drop: [84, 104], sink: [104, 170], climb: [150, 230], settle: 250,
    air: 290, drain: [330, 1050], flash: 1050, barOut: [1150, 1210], still: 1210, gold: 1430,
    colour: [1440, 1580], rise: [1470, 1790], hatch: 1720, kid: 1790, kidGap: 44},
  exit: {door: 160, walk: 230, fade: 70, fin: 90},                   // after the last jelly: the door comes, he goes to it, into its light
};

// ── the state ──
function stReset(L){
  const h = typeof ST_HANDOFF !== 'undefined' && ST_HANDOFF ? ST_HANDOFF : null;
  L.t = 0; L.ph = 'in'; L.still = 0; L.watch = ST_WATCH_AT.map(() => -1); L.down = null; L.bath = null; L.brake = false; L.atStop = 0;
  L.breathAt = 0; L.her = {x: 0, y: 0}; L.kids = []; L.rise = 0; L.exit = null; L.white = 0; L.fin = null; L.o2 = 1; L.bubbles = [];
  P.dir = 1; P.anim = 0; P.at = 0; P.vx = 0; herSwingReset();
  P.x = h ? Math.max(70, Math.min(ST_X0 - 30, h.sx - 13)) : ST.spawn.x; P.y = ST_F0 - P.h;   // (her on the white where the Garden left her)
  camX = 0; camY = Math.max(0, Math.min(ST_H - VH, ST_F0 - (h ? h.fy : 158)));
  heavenClear(); SND.setSong('stair');
}

// ── the climb (his own walk: the Garden's, then slower, then a crawl) ──
const stCrawling = L => L.ph === 'crawl';
function stMove(){
  const L = ST, free = L.ph === 'climb' || L.ph === 'crawl', dir = !free ? 0 : (K['ArrowLeft'] || K['KeyA']) ? -1 : (K['ArrowRight'] || K['KeyD']) ? 1 : 0;
  const act = K['ArrowDown'] || K['KeyS'] || K['Space'] || K['ArrowUp'] || K['KeyW'] || (typeof touchCrouch !== 'undefined' && touchCrouch);
  const fx = P.x + 5, u = stU(fx);
  const pace = L.ph === 'crawl' ? ST_PACE.crawl : u < ST_PACE.half ? ST_PACE.walk : ST_PACE.walk + (ST_PACE.slow - ST_PACE.walk) * Math.min(1, (u - ST_PACE.half) / (ST_PACE.down - ST_PACE.half));
  if(dir) P.dir = dir;
  if(dir){ P.vx += (dir * pace - P.vx) * 0.07; L.brake = false; }
  else if(P.vx !== 0){ if(!L.brake) P.vx = Math.sign(P.vx) * Math.max(Math.abs(P.vx) * 0.97, Math.min(0.22, pace * 0.6));
    else { P.vx *= 0.6; if(Math.abs(P.vx) < 0.05) P.vx = 0; } }
  const stop = L.ph === 'crawl' ? ST_STOP : 1e9;
  P.x += P.vx;
  if(P.x < ST_X_MIN){ P.x = ST_X_MIN; if(P.vx < 0) P.vx = 0; }
  if(P.x > stop){ P.x = stop; if(P.vx > 0) P.vx = 0; }
  stFeet(0.3);
  const anim = L.ph === 'crawl' ? ST_ANIM.crawl : u < ST_PACE.half ? ST_ANIM.walk : Math.round(ST_ANIM.walk + (ST_ANIM.slow - ST_ANIM.walk) * Math.min(1, (u - ST_PACE.half) / (ST_PACE.down - ST_PACE.half)));
  let step = false;
  if(P.vx !== 0){ if(++P.at >= anim){ P.at = 0; P.anim = (P.anim + 1) % 8; if(P.anim % 4 === 0){ step = true; if(!dir) L.brake = true;
        SND.sfx(L.ph === 'crawl' ? 'stone' : 'step', L.ph === 'crawl' ? 0.5 : 0.62 + Math.random() * 0.08, 0, L.ph === 'crawl' ? 0.3 : 0.6, 0.35); } } }
  else { P.anim = 0; P.at = 0; }
  herSwing(L.ph === 'crawl' ? 0 : P.vx, step && L.ph !== 'crawl');
  L.still = P.vx === 0 && !dir ? L.still + 1 : 0;
  if(L.ph === 'climb' && u >= ST_PACE.down){ L.ph = 'down'; L.down = {t: 0}; P.vx = 0; P.dir = 1; }   // to his knees
  if(L.ph === 'crawl' && P.x >= ST_STOP - 1 && act && !L.actHeld) stBathStart(L);
  L.actHeld = !!act;
}
function stFeet(k){ const y = stFloor(P.x + 5) - P.h; P.y += (y - P.y) * k; if(Math.abs(y - P.y) < 0.3) P.y = y; P.vy = 0; P.grnd = true; P.on = 'g'; }

// ── each frame (held or not) ──
function stTick(){
  const L = ST; L.t++;
  if(L.ph === 'in' && L.t >= ST_T.free) L.ph = 'climb';
  if(ST.play.hold()){ herSwing(0, false); const tx = ST.play.camX(), ty = ST.play.camY();
    if(L.t > ST_T.himIn[1]){ camX += (Math.max(0, Math.min(WW - VW, tx)) - camX) * 0.03; camY += (Math.max(0, Math.min(CAM_MAXY, ty)) - camY) * 0.03; } }
  const u = stU(P.x + 5);                                                                       // the watchers: one by one as he climbs
  ST_WATCH_AT.forEach((a, i) => { if(L.watch[i] < 0 && u >= a) L.watch[i] = L.t; });
  if(L.down){ const D = L.down; if(++D.t === 40) SND.sfx('land', 0.55, 0, 0.3); if(D.t >= ST_T.down){ L.down = null; L.ph = 'crawl'; P.anim = 0; P.at = 0; } }
  if(L.bath) stBathTick(L);
  if(L.exit) stExitTick(L);
  const atStop = L.ph === 'crawl' && P.x >= ST_STOP - 1;
  L.atStop = atStop && P.vx === 0 ? L.atStop + 1 : 0;
  // his breath in the helmet: heavier as he climbs; none once he's under
  if(!L.bath && L.ph !== 'in' && L.t - L.breathAt > (L.ph === 'crawl' ? ST_T.breathCrawl : ST_T.breathWalk * (1 - u * 0.35))){ L.breathAt = L.t; SND.sfx('breath', 1 - u * 0.12, 0, 0.8 + u * 0.4); }
}

// ── the bath: Down at it. He kneels up, lifts her over the glass, lets her go into the water, and climbs in after her.
// Then his air, all of it; the stillness; the rising ──
const stBathMid = () => ST_BATH.x + ST_BATH.w / 2;
const stWater = () => ST_FT - ST_BATH.base - ST_BATH.water;                                      // its surface
const stBathFloor = () => ST_FT - ST_BATH.base;
function stBathStart(L){ L.ph = 'bath'; L.bath = {t: 0}; P.vx = 0; P.dir = 1; L.o2 = 1; }
function stBathTick(L){
  const B = L.bath, t = ++B.t, T = ST_T.bath;
  if(t === T.kneel) SND.sfx('land', 0.6, 0, 0.25);
  if(t === T.drop[1]){ SND.sfx('plunge', 0.8, 0, 0.6); stSplash(L, stBathMid() - 10, 10); }   // she goes in
  if(t >= T.climb[0] && t <= T.climb[1]){ const k = (t - T.climb[0]) / (T.climb[1] - T.climb[0]), e = k * k * (3 - 2 * k);
    P.x = ST_STOP + (stBathMid() - 2 - ST_STOP) * e;
    P.y = (stBathFloor() - P.h) * e + (ST_FT - P.h) * (1 - e) - Math.sin(k * Math.PI) * 16; }
  if(t === T.climb[1] - 30){ SND.sfx('plunge', 0.65, 0, 0.7); stSplash(L, stBathMid() + 4, 14); SND.setSong('hush'); }   // he goes in after her
  // his air: the bar comes, and runs down, all of it; the beeps as ever; no blacking out
  if(t >= T.drain[0] && t < T.drain[1]) L.o2 = Math.max(0, 1 - (t - T.drain[0]) / (T.drain[1] - T.drain[0]));
  if(t >= T.drain[1]) L.o2 = 0;
  if(L.o2 > 0 && L.o2 < 0.25 && t >= T.drain[0] && (t - T.drain[0]) % (L.o2 < 0.1 ? 24 : 48) === 0) SND.sfx('o2');
  if(t === T.drain[0] + Math.round((T.drain[1] - T.drain[0]) * 0.7)) showToast('LOW ON AIR!', 160);
  if(t > T.settle && L.o2 > 0 && t % Math.max(8, Math.round(14 / Math.max(0.15, L.o2))) === 0) L.bubbles.push({x: P.x + 5 + P.dir * 3, y: P.y + 4, t: 0});   // his bubbles, fewer as it goes
  L.bubbles.forEach(b => { b.t++; b.y -= 0.45; b.x += Math.sin(b.t * 0.2) * 0.2; }); L.bubbles = L.bubbles.filter(b => b.y > stWater());
  if(t === T.still + 60 && ST_VOICE) heavenSay(ST_VOICE, LT_HEAVEN_Y);                          // (the one line, when the owner has written it)
  if(t === T.gold){ SND.setSong('gold'); if(ST_VOICE) heavenFade(120); }
  if(t >= T.rise[0] + ST_LIFT_LAG) L.rise = Math.min(1, (t - T.rise[0] - ST_LIFT_LAG) / (T.rise[1] - T.rise[0] - ST_LIFT_LAG));   // she reaches him first, then lifts
  if(t >= T.rise[0] + ST_LIFT_LAG && !(L.exit && L.exit.walk)){ const e = L.rise * L.rise * (3 - 2 * L.rise);                  // he rises with her, out of the water
    P.y = stBathFloor() - P.h - e * 62 + Math.sin(frame * 0.03) * e * 1.5; P.x += (stBathMid() - 8 - P.x) * 0.02; }
  if(t === T.hatch){ SND.sfx('glint', 1, 0, 0.8); SND.sfx('chime', 1.1, 0, 0.6); stSplash(L, stBathMid() + 18, 6); }
  // the small jellies: the bath's egg's first (orange), then one for each egg he found, each from the water
  const n = stKidCount();
  for(let i = 0; i < n; i++) if(t === T.kid + i * T.kidGap){ L.kids.push(stKid(L, i)); SND.sfx('egg', 0.9 + i * 0.05, 0, 0.7, 0.3); }
  L.kids.forEach(k => stKidTick(L, k));
  if(t === T.kid + (n - 1) * T.kidGap + ST_T.exit.door && !L.exit) L.exit = {t: 0};
}
function stKidCount(){ return Math.min(ST_KIDS_MAX, 1 + Math.min(EGGS_IN_GAME, eggsTaken())); }   // (DESIGN.md section 9, point 1: eleven eggs, ten jellies, open)
function stKid(L, i){ return {i, x: stBathMid() + 20 - (i * 13) % 44, y: stBathFloor() - 6, t: 0, col: ST_KID_COLS[i % ST_KID_COLS.length], ph: i * 1.7, sz: i === 0 ? 1 : 0}; }
function stKidTick(L, k){                                                                       // up out of the water, then round him
  k.t++; const H = stHimAt(L), ang = frame * 0.012 + k.ph, rx = 26 + (k.i % 3) * 8, ry = 10 + (k.i % 2) * 5;
  const tx = H.x + Math.cos(ang) * rx, ty = H.y - 18 + Math.sin(ang * 1.3) * ry;
  const e = Math.min(1, k.t / 90), sp = 0.02 + 0.03 * e;
  if(k.t < 60){ k.y -= 0.7; k.x += Math.sin(k.t * 0.1 + k.ph) * 0.3; } else { k.x += (tx - k.x) * sp; k.y += (ty - k.y) * sp; }
}
function stSplash(L, x, n){ for(let i = 0; i < n; i++) parts.push({x: x + (Math.random() - 0.5) * 8, y: stWater() - 1, vx: (Math.random() - 0.5) * 1.6, vy: -1 - Math.random() * 1.8, life: 18 + Math.random() * 14 | 0, col: i % 2 ? '#bff4ec' : '#ffffff'}); }
// where he is after the rising (floating over the bath, then walking east on the top floor)
const ST_LIFT_LAG = 60;                                               // she rises to him before he leaves the water
function stHimAt(L){ return {x: P.x + 5, y: P.y + 6}; }
function stExitTick(L){
  const X = L.exit, t = ++X.t, T = ST_T.exit;
  if(t === 1) SND.sfx('hum', 0.5, 0.4, 0.5, 0.8);
  if(t >= T.door && !X.walk){ X.walk = {from: {x: P.x, y: P.y}, t: 0}; }
  if(X.walk){ const W = X.walk; W.t++;
    // down out of the air over the bath, onto the floor past it, then east to the door: his own feet, slow
    if(W.t < 80){ const k = W.t / 80, e = k * k * (3 - 2 * k); P.x = W.from.x + (ST_BATH.x + ST_BATH.w + 10 - W.from.x) * e; P.y = W.from.y + (ST_FT - P.h - W.from.y) * e - Math.sin(k * Math.PI) * 6; }
    else { P.y = ST_FT - P.h; P.vx = 0.4; P.x += P.vx; if(++P.at >= GD_ANIM){ P.at = 0; P.anim = (P.anim + 1) % 8; if(P.anim % 4 === 0) SND.sfx('step', 0.75, 0, 0.5, 0.35); } }
    if(P.x + 5 >= ST_DOOR.x + 4 && !L.fin){ L.fin = {t: 0}; SND.sfx('hum', 0.7, 0, 0.5, 0.8); } }
  if(L.fin){ L.white = Math.min(1, ++L.fin.t / T.fade); if(L.fin.t === T.fin){ gameover = true; win = true; overAt = frame; } }
}

// the pose he's drawn in
function stPose(L){
  if(L.down){ const t = L.down.t; return t < 40 ? 'g_bow' : t < 80 ? 'g_kneel' : 'crawl0'; }
  if(L.ph === 'crawl') return 'crawl' + ((P.anim >> 1) & 3);
  if(L.bath){ const t = L.bath.t, T = ST_T.bath;
    if(t < T.kneel) return 'crawl0';
    if(t < T.lift[0]) return 'g_kneel';
    if(t < T.drop[0]) return 'g_place';
    if(t < T.climb[0]) return 'g_kneel';
    if(t < T.climb[1]) return t < T.climb[0] + 20 ? 'idle' : 'jump';
    if(L.exit && L.exit.walk && L.exit.walk.t >= 80) return 'run' + P.anim;
    if(t >= T.rise[0]) return 'idle';
    return 'crouch0'; }
  if(P.vx !== 0) return (stU(P.x + 5) > 0.6 ? 'g_walk' : 'g_up') + P.anim;                    // (his head up to the light; then hung)
  return L.still > 90 ? 'g_bow' : stU(P.x + 5) > 0.6 ? 'g_idle' : 'g_look';
}
// where she is: in his arms; under him as he crawls; lifted over the glass; in the water; risen
function stHerAt(L){
  const pose = stPose(L), bob = gdTopRow(pose) - gdTopRow('g_idle');
  if(L.bath){ const t = L.bath.t, T = ST_T.bath, mid = stBathMid() - 10, arms = {x: P.x + 5 + 10, y: P.y + 4}, over = {x: mid, y: ST_FT - ST_BATH.base - ST_BATH.h - 8}, low = {x: mid, y: stBathFloor() - 13};
    const lerp = (a, b, k) => { k = Math.max(0, Math.min(1, k)); const e = k * k * (3 - 2 * k); return {x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e}; };
    if(t < T.lift[0]) return {x: P.x + 5 + 9, y: stFloor(P.x + 14) - 8, floor: stFloor(P.x + 14)};
    if(t < T.drop[0]) return {...lerp(arms, over, (t - T.lift[0]) / (T.lift[1] - T.lift[0])), floor: null};
    if(t < T.sink[0]) return {...lerp(over, {x: mid, y: stWater() + 2}, (t - T.drop[0]) / (T.drop[1] - T.drop[0])), floor: null};
    if(t < T.rise[0]) return {...lerp({x: mid, y: stWater() + 2}, low, (t - T.sink[0]) / (T.sink[1] - T.sink[0])), floor: stBathFloor()};
    const H = stHimAt(L), above = {x: H.x + 1 + Math.sin(frame * 0.02) * 1.5, y: H.y - 27 + Math.sin(frame * 0.035) * 1.5};   // over him, her tentacles on his helmet: she lifts him
    return {...lerp(low, above, (t - T.rise[0]) / ST_LIFT_LAG), floor: null, alive: true}; }
  const feet = Math.round(P.y + P.h);                                                                                  // (her floor his own tread: the next one up would lay her tentacles through him)
  if(L.ph === 'crawl' || (L.down && L.down.t >= 80)) return {x: P.x + 5 + 8, y: feet - 9, floor: feet};                   // under him, against his chest
  if(L.down && L.down.t >= 40) return {x: P.x + 5 + 8, y: P.y + 10 + bob, floor: feet};
  return {x: P.x + 5 + P.dir * 8, y: P.y + 6 + bob, floor: stFloor(P.x + 5 + P.dir * 8)};
}

ST.play = {
  start: L => stReset(L),
  move: () => stMove(),
  tick: () => stTick(),
  hold: () => { const L = ST; return L.ph === 'in' && L.t < ST_T.free || !!L.down || !!L.bath; },
  hidePlayer: () => true,
  hideHUD: () => true,
  hideToast: () => false,
  camX: () => { const L = ST; return L.bath ? stBathMid() - VW / 2 + (L.exit && L.exit.walk ? Math.min(90, L.exit.walk.t * 0.5) : 0) : P.x + 5 - VW * 0.4; },
  camY: () => { const L = ST; return L.bath ? ST_FT - VH * 0.66 : P.y + P.h - VH * 0.7; },   // (the stair rising ahead of him; the bath framed)
  endDelay: () => 30,
  guideNext: () => { const L = ST; return L.ph === 'climb' || L.ph === 'crawl' ? {x: stBathMid(), y: ST_FT - 30} : null; },
  drawBackground: (cx, cy) => drawSTBack(ST, cx, cy),
  drawTerrain: (cx, cy) => drawSTStair(cx, cy),
  drawWorld: () => drawSTWorld(ST),
  drawFG: (cx, cy) => drawSTFront(ST, cx, cy),
  drawOverlay: () => drawSTOverlay(ST),
};

function drawStairEnd(t){
  ctx.fillStyle = 'rgb(252,251,248)'; ctx.fillRect(0, 0, VW, VH);
  pxc('THE STAIR', 150, '#b89a5a'); pxc('THE HOMECOMING: MORE TO COME', 162, '#8a8070');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 178, '#c4bcae');
}
