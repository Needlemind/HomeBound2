// ═══ THE POOL (level 11, the Stair in the code; the final level; DESIGN.md section 9, "The Stair", the owner's, 2026-12-15, rewritten the
// same day: "This should be a water level") ═══
// Straight on from the Garden's white, nothing between: only her black on the white, then him fading back in. The
// white and gold of before, the final-form watchers behind it all; a few white steps down into still water, white and
// gold. No bath. The player does nothing: it plays itself, as the owner asked ("step down automatically").
//   THE WATER      he walks on, carrying her as he did through the Garden, and the stair takes him down into the water;
//                  under it, he walks on along the bottom towards the egg (a little bigger than the ones he found, its
//                  crack in gold), the light over it pulsing. The watchers come, seven
//   THE AIR        after a while his air bar comes, and runs down to nothing, flashing red. No blackout. Two beats
//                  of "what does this mean?" (the owner's line, when written, here: ST_VOICE)
//   THE FALL       he collapses: to his knees, onto his hands, face down. She slips from his arms and comes to rest in
//                  front of him, within reach of the egg
//   THE TOUCH      her tentacle drifts to the egg and touches it. It glows. She flashes through her colours, black,
//                  grey, white, teal, with a golden sheen at last; his helmet takes the same gold, and its light is a
//                  lens's (anamorphic flare, smooth: light, not pixels). The Gold theme. She's alive: she floats
//   THE HATCH      he gets up. The egg bursts: the orange youngling, who leaps onto his backpack (where she rode all
//                  game). Then one more for each egg he found, each its own colour; the tally's eggs go out
//   THE DOOR       in the water, the Landing's sealed door, the one that glowed and wouldn't open. She touches it, its
//                  signs light, it opens; she goes in, the young round her; he follows with the youngling.
//                  White, and straight on into the homecoming (game/homecoming.js)
// The look: game/stair-art.js.

const ST_W = 960, ST_H = 260, ST_F0 = 158;                           // the dry floor: level with the Garden's, for the hand-off
const ST_X0 = 240, ST_TR = 10, ST_RS = 8, ST_N = 8;                  // the stair down: its top edge, each step's tread and drop, how many
const ST_X1 = ST_X0 + ST_N * ST_TR, ST_FB = ST_F0 + ST_N * ST_RS;   // its foot (320); the pool's bottom (222)
const ST_SURF = ST_F0 + 1;                                           // the water's surface: level with the dry floor
const ST = newLevel(ST_W, ST_H, {x: ST_W - 10, y: ST_FB});
LEVEL = ST;
solid(0, ST_F0, ST_X0, ST_H - ST_F0);
solid(ST_X1, ST_FB, ST_W - ST_X1, ST_H - ST_FB);
ST.colliders = [...ST.solids];
ST.spawn = {x: 120, y: ST_F0 - STAND_H};
ST.noExit = true; ST.noCrouch = true; ST.noTally = true;             // (the tally drawn by the level, as the young rise)

const ST_EGG = {x: 604, foot: ST_FB};                                // the egg on the bottom: its middle, its foot
const ST_STOP = ST_EGG.x - 48;                                       // where he stops (P.x): she falls between him and it
const ST_HER_REST = {x: ST_EGG.x - 15, floor: ST_FB};                // where she comes to rest, her tentacles towards the egg
const ST_DOOR = newBonusDoor({x: 694, y: ST_FB - 30, w: 20, h: 30, needs: ['chute', 'sting', 'breath', 'swing', 'climb'], mark: 'eggs'});   // the Landing's sealed door (SH1_BONUS), here
const ST_LIGHT = {x: ST_EGG.x, y: ST_SURF - 70};                     // the golden light, over the egg
const ST_VOICE = null;                                               // the old voice's one line, in the two beats: the owner's words, to come
const ST_KID_COLS = [                                                // the young: each its own colour, never teal. The egg's own: orange
  ['#ffd0a0', '#ff8a3a', '#c4501a'], ['#ffe9a8', '#f2c23a', '#b8861a'], ['#ffc4dc', '#f26ea8', '#b23a72'], ['#e0d0ff', '#9a72f2', '#5a3ab8'],
  ['#c8e0ff', '#4a8af2', '#2a4ab2'], ['#d8ffb8', '#7ad24a', '#3a8a1a'], ['#ffc0b8', '#f24a3a', '#a81a1a'], ['#f0f0f4', '#b8bcc8', '#6a6e7a'],
  ['#fff0c0', '#ffd24a', '#d8962a'], ['#e8c8ff', '#c86af2', '#7a2ab0'], ['#b8c0ff', '#5a62e2', '#2a2a9a']];
const ST_KIDS_MAX = 1 + EGGS_IN_GAME;                                // the egg's own and one for every egg he found: eleven at most

const stFloor = x => x < ST_X0 ? ST_F0 : x >= ST_X1 ? ST_FB : ST_F0 + (Math.floor((x - ST_X0) / ST_TR) + 1) * ST_RS;   // the floor under x
const ST_PACE = {dry: GD_PACE, stair: 0.4, water: 0.36, door: 0.34};
const ST_ANIM = {dry: GD_ANIM, water: 10};
const ST_WATCH_AT = [0, 0.12, 0.26, 0.4, 0.55, 0.7, 0.85];          // when each watcher comes (how far on to the egg)
const ST_FLASH = [['black', 8], ['grey', 8], ['black', 4], ['grey', 6], ['white', 8], ['grey', 4], ['white', 6], ['gold', 5], ['white', 4], ['gold', 0]];   // her colours, quickly
const ST_T = {
  white: [150, 300], himIn: [40, 170], go: 210,                      // the white: her, then him, then the place; then he walks
  airAfter: 240, drain: 660, beats: 110,                             // under: the bar comes after a while; runs out; two beats
  fall: {bow: 14, kneel: 40, hands: 66, lie: 92, drop: [52, 130], rest: 160},   // his collapse; her slipping to the bottom
  touch: {reach: 60, glow: 70},                                      // her tentacle to the egg; its glow
  alive: {gold: 40, float: 100, up: 70, upFor: 100},                // his helmet's gold; her rising; when he gets up, how long
  hatch: {after: 30, pop: 40, leap: 50, nestle: 30, kidGap: 46},
  door: {after: 70, show: 120, go: 60, touch: 120, open: 70, fade: 70, fin: 90},
};

// ── the state ──
function stReset(L){
  const h = typeof ST_HANDOFF !== 'undefined' && ST_HANDOFF ? ST_HANDOFF : null;
  L.t = 0; L.ph = 'in'; L.watch = ST_WATCH_AT.map(() => -1); L.under = -1; L.o2 = 1; L.air = -1; L.zero = -1;
  L.s = null; L.kids = []; L.shell = []; L.bubbles = []; L.white = 0; L.fin = null; L.splashed = false; L.breathAt = 0; L.door = null; L.still = 0;
  P.dir = 1; P.anim = 0; P.at = 0; P.vx = 0; herSwingReset(); ST_DOOR.t = 0;
  L.hand = h; ST_HANDOFF = null;                                     // (her on the white where the Garden left her: placed on the first frame, stHand)
  heavenClear(); SND.setSong('stair');
}
const stUnder = () => P.y + P.h - 27 > ST_SURF;                      // his helmet under the water
const stGo = () => Math.max(0, Math.min(1, (P.x - 150) / (ST_STOP - 150)));   // how far on to the egg

// ── each frame: it plays itself ──
function stTick(){
  const L = ST; L.t++;
  if(L.hand) stHand(L);
  if(L.ph === 'in' && L.t >= ST_T.go) L.ph = 'walk';
  if(L.ph === 'walk') stWalk(L);
  if(L.ph === 'stand') stStand(L);
  if(L.s) stSceneTick(L);
  if(L.door && L.door.walk) stDoorWalk(L);
  ST_WATCH_AT.forEach((a, i) => { if(L.watch[i] < 0 && L.ph !== 'in' && stGo() >= a) L.watch[i] = L.t; });
  // his air: after a while under, the bar; it runs down, all of it; the beeps as ever; no blacking out
  if(L.under >= 0 && L.air < 0 && L.t - L.under >= ST_T.airAfter){ L.air = L.t; SND.setSong('hush'); }
  if(L.air >= 0 && L.zero < 0){ L.o2 = Math.max(0, 1 - (L.t - L.air) / ST_T.drain);
    if(L.o2 < 0.25 && (L.t - L.air) % (L.o2 < 0.1 ? 24 : 48) === 0) SND.sfx('o2');
    if(L.t - L.air === Math.round(ST_T.drain * 0.7)) showToast('LOW ON AIR!', 160);
    if(L.o2 === 0) L.zero = L.t; }
  if(L.t === L.zero + 40 && ST_VOICE) heavenSay(ST_VOICE, LT_HEAVEN_Y);                           // (the one line, when the owner has written it)
  if(L.under >= 0 && L.o2 > 0 && !L.s && L.t % Math.max(8, Math.round(16 / Math.max(0.15, L.o2))) === 0){ const H = stHelmet(L); L.bubbles.push({x: H.x + 3, y: H.y - 2, t: 0}); }   // his bubbles, fewer as it goes
  L.bubbles.forEach(b => { b.t++; b.y -= 0.45; b.x += Math.sin(b.t * 0.2) * 0.2; }); L.bubbles = L.bubbles.filter(b => b.y > ST_SURF + 1);
  if(L.ph === 'walk' && L.under < 0 && L.t - L.breathAt > 170){ L.breathAt = L.t; SND.sfx('breath', 1, 0, 0.8); }
  // the camera: on him, down with him into the water; then on him and the door
  const tx = L.door ? (ST_STOP + ST_DOOR.x) / 2 - VW / 2 + 10 : P.x + 5 - VW * 0.42, ty = Math.max(0, P.y + P.h - ST_F0);
  if(L.t > ST_T.go){ camX += (Math.max(0, Math.min(WW - VW, tx)) - camX) * 0.04; camY += (Math.max(0, Math.min(CAM_MAXY, ty)) - camY) * 0.05; }
}
// the hand-off from the Garden (the owner's, 2026-12-16): her on the very pixel she was on as the Garden went white.
// He stands where the dry floor lets him (as near under her as it can); the camera, not she, takes up the difference,
// and holds while the Pool fades in round her, then drifts to its own framing as he walks (stTick's camera). Done on
// GAME.onPlayerReset (game/hb2.js): the engine's reset puts him at the spawn and frames him after the level's start;
// stTick's call is a fallback
function stHand(L){
  const h = L.hand; L.hand = null; P.dir = h.dir || 1;
  P.x = Math.max(60, Math.min(ST_X0 - 40, h.sx - 5 - P.dir * 8)); P.y = ST_F0 - P.h;
  const H = stHerAt(L); camX = H.x - h.sx; camY = H.y - h.sy;
}
// the walk: his own feet, east; the stair takes him down
function stWalk(L){
  const fx = P.x + 5, pace = fx < ST_X0 ? ST_PACE.dry : fx < ST_X1 ? ST_PACE.stair : ST_PACE.water, anim = stUnder() ? ST_ANIM.water : ST_ANIM.dry;
  P.vx += (pace - P.vx) * 0.07; P.x = Math.min(ST_STOP, P.x + P.vx);
  const y = stFloor(P.x + 8) - P.h; P.y += (y - P.y) * 0.22; if(Math.abs(y - P.y) < 0.3) P.y = y;
  let step = false;
  if(++P.at >= anim){ P.at = 0; P.anim = (P.anim + 1) % 8; if(P.anim % 4 === 0){ step = true; SND.sfx('step', 0.62, 0, stUnder() ? 0.25 : 0.6, 0.35); } }
  herSwing(stUnder() ? P.vx * 0.4 : P.vx, step && !stUnder());
  if(!L.splashed && P.x + 8 >= ST_X0 + 2){ L.splashed = true; SND.sfx('plunge', 0.5, 0, 0.4); stSplash(P.x + 10, 8); }
  if(L.under < 0 && stUnder()){ L.under = L.t; SND.sfx('plunge', 0.4, 0, 0.5); }
  if(P.x >= ST_STOP){ P.x = ST_STOP; P.y = ST_FB - P.h; P.vx = 0; P.anim = 0; P.at = 0; L.ph = 'stand'; L.still = 0; }
}
function stStand(L){ L.still++; herSwing(0, false);
  if(L.zero >= 0 && L.t - L.zero >= ST_T.beats){ L.ph = 'scene'; L.s = {t: 0}; } }
// the scene, from his fall to the door: one clock
function stSceneTick(L){
  const S = L.s, t = ++S.t, F = ST_T.fall, Tc = ST_T.touch, A = ST_T.alive, Hh = ST_T.hatch, D = ST_T.door;
  if(t === F.kneel) SND.sfx('land', 0.55, 0, 0.3);
  if(t === F.lie) SND.sfx('land', 0.4, 0, 0.25);
  if(t === F.drop[1]) SND.sfx('stone', 0.5, 0, 0.3);
  const glowAt = F.rest + Tc.reach, flashAt = glowAt + Tc.glow, flashLen = ST_FLASH.reduce((a, f) => a + f[1], 0), aliveAt = flashAt + flashLen;
  if(t === glowAt) SND.sfx('chime', 0.8, 0, 0.6);
  if(t === flashAt) SND.sfx('glint', 1, 0, 0.7);
  if(t === aliveAt){ SND.setSong('gold'); SND.sfx('chime', 1.1, 0, 0.7); }
  S.flashAt = flashAt; S.aliveAt = aliveAt; S.gold = t < aliveAt ? 0 : Math.min(1, (t - aliveAt) / A.gold);
  const upAt = aliveAt + A.up, hatchAt = upAt + A.upFor + Hh.after, kidsAt = hatchAt + Hh.pop + Hh.leap + Hh.nestle;
  S.upAt = upAt; S.hatchAt = hatchAt;
  if(t === hatchAt){ SND.sfx('glint', 1.2, 0, 0.8); SND.sfx('egg', 0.8, 0, 0.7, 0.3); stShell(L); L.kids.push(stKid(0)); }
  if(t === hatchAt + Hh.pop) SND.sfx('jump', 1.2, 0, 0.4);
  if(t === hatchAt + Hh.pop + Hh.leap) SND.sfx('egg', 1.1, 0, 0.5, 0.2);
  const n = stKidCount();
  for(let i = 1; i < n; i++) if(t === kidsAt + (i - 1) * Hh.kidGap){ L.kids.push(stKid(i)); SND.sfx('egg', 0.9 + i * 0.05, 0, 0.6, 0.3); }
  L.kids.forEach(k => stKidTick(L, k));
  L.shell.forEach(s => { s.t++; s.x += s.vx; s.y += s.vy; s.vy = Math.min(0.25, s.vy + 0.01); s.vx *= 0.97; if(s.y > ST_FB - s.h){ s.y = ST_FB - s.h; s.vx = 0; s.vy = 0; } });
  const doorAt = kidsAt + Math.max(0, n - 2) * Hh.kidGap + D.after;
  if(t === doorAt){ L.door = {t: 0, open: 0}; SND.sfx('hum', 0.5, 0.4, 0.5, 0.8); }
  if(L.door){ const Dd = L.door; Dd.t++;
    const touchT = D.show + D.go, openT = touchT + D.touch;
    if(Dd.t >= touchT && Dd.t < openT) ST_DOOR.t = Math.min(bonusFail(ST_DOOR) - 1, ST_DOOR.t + 1);   // its signs light, one by one, and stay
    if(Dd.t === touchT) SND.sfx('chime', 0.9, 0, 0.5);
    if(Dd.t === openT) SND.sfx('hum', 0.7, 0, 0.5, 0.8);
    Dd.open = Math.max(0, Math.min(1, (Dd.t - openT) / D.open));
    if(Dd.t === openT + D.open) Dd.walk = {t: 0}; }
}
function stFlashStage(t){ if(t < 0) return 'black'; for(const [c, d] of ST_FLASH){ if(t < d || !d) return c; t -= d; } return 'gold'; }
// into the door: her first, him after her with the youngling; the white
function stDoorWalk(L){
  const W = L.door.walk; W.t++;
  if(P.x + 5 < ST_DOOR.x + ST_DOOR.w / 2){ P.vx += (ST_PACE.door - P.vx) * 0.07; P.x += P.vx; P.y = ST_FB - P.h;
    if(++P.at >= ST_ANIM.water){ P.at = 0; P.anim = (P.anim + 1) % 8; if(P.anim % 4 === 0) SND.sfx('step', 0.6, 0, 0.25, 0.35); } }
  if(P.x + 5 >= ST_DOOR.x + 2 && !L.fin){ L.fin = {t: 0}; SND.sfx('hum', 0.7, 0, 0.5, 0.8); }
  if(L.fin){ L.white = Math.min(1, ++L.fin.t / ST_T.door.fade); if(L.fin.t === ST_T.door.fin){ HC_HANDOFF = {from: 'stair'}; advance(); } }   // straight on, through the white: the homecoming (game/homecoming.js)
}
function stKidCount(){ return Math.min(ST_KIDS_MAX, 1 + Math.min(EGGS_IN_GAME, eggsTaken())); }   // (the owner's: "one for every egg Barnes has collected", and the egg's own)
function stKid(i){ return {i, x: ST_EGG.x, y: ST_FB - 6, t: 0, col: ST_KID_COLS[i % ST_KID_COLS.length], ph: i * 1.7}; }
function stKidTick(L, k){
  k.t++;
  if(k.i === 0){ const Hh = ST_T.hatch, pack = stPack(), from = {x: ST_EGG.x, y: ST_FB - 16};
    if(k.t < Hh.pop){ k.x = ST_EGG.x + Math.sin(k.t * 0.3) * 0.5; k.y = ST_FB - 6 - k.t / Hh.pop * 10; return; }   // out of the shell, up
    if(k.t < Hh.pop + Hh.leap){ const u = (k.t - Hh.pop) / Hh.leap, e = u * u * (3 - 2 * u); k.x = from.x + (pack.x - from.x) * e; k.y = from.y + (pack.y - from.y) * e - Math.sin(u * Math.PI) * 16; return; }   // the leap
    const n = k.t - Hh.pop - Hh.leap; k.x = pack.x; k.y = pack.y - (n < Hh.nestle ? Math.sin(n / Hh.nestle * Math.PI) * 2 : 0); return; }   // on his pack, settling
  // the rest: up from the egg's light, then round her, wherever she goes (the owner's, 2026-12-15); closing in on her at the door
  const H = stHerAt(L), close = L.fin ? Math.max(0, 1 - L.fin.t / 40) : 1, ang = frame * 0.014 + k.ph, rx = (14 + (k.i % 3) * 7) * close, ry = (6 + (k.i % 2) * 4) * close;
  const tx = H.x + Math.cos(ang) * rx, ty = H.y - 2 + Math.sin(ang * 1.3) * ry, sp = Math.min(0.04, 0.01 + k.t * 0.0004);
  if(k.t < 50){ k.y -= 0.5; k.x += Math.sin(k.t * 0.1 + k.ph) * 0.3; } else { k.x += (tx - k.x) * sp; k.y += (ty - k.y) * sp; }
}
function stPack(){ return {x: Math.round(P.x) + (P.dir > 0 ? -3 : 13), y: Math.round(P.y + P.h - STAND_H) + 3}; }   // where she rode all game, on his pack
function stShell(L){ L.shell = [{x: ST_EGG.x - 5, y: ST_FB - 8, w: 4, h: 5, vx: -0.5, vy: -0.6, t: 0}, {x: ST_EGG.x + 1, y: ST_FB - 9, w: 4, h: 6, vx: 0.5, vy: -0.7, t: 0}]; }
function stSplash(x, n){ for(let i = 0; i < n; i++) parts.push({x: x + (Math.random() - 0.5) * 8, y: ST_SURF - 1, vx: (Math.random() - 0.5) * 1.4, vy: -0.8 - Math.random() * 1.4, life: 16 + Math.random() * 12 | 0, col: i % 2 ? '#fff2cc' : '#ffffff'}); }

// the pose he's drawn in ('lie': face down, his own sprite turned; see stair-art.js)
function stPose(L){
  const S = L.s;
  if(S){ const t = S.t, F = ST_T.fall;
    if(L.door && L.door.walk) return P.x + 5 < ST_DOOR.x + ST_DOOR.w / 2 ? 'g_walk' + P.anim : 'g_idle';
    if(S.upAt != null && t >= S.upAt){ const u = t - S.upAt, n = ST_T.alive.upFor;
      return u < n * 0.25 ? 'lie' : u < n * 0.55 ? 'crawl0' : u < n * 0.85 ? 'g_kneel' : 'g_idle'; }
    return t < F.bow ? 'g_bow' : t < F.hands ? 'g_kneel' : t < F.lie ? 'crawl0' : 'lie'; }
  if(L.ph === 'walk') return (stUnder() ? 'g_walk' : 'g_up') + P.anim;                   // (his head up to the light; under, hung)
  if(L.ph === 'stand') return L.still > 90 ? 'g_bow' : 'g_idle';
  return 'g_look';
}
// his helmet's glass, where its light comes from
function stHelmet(L){ const pose = stPose(L);
  if(pose === 'lie') return {x: P.x - 7 + ST_LIE.hx, y: ST_FB - ST_LIE.bot - 1 + ST_LIE.hy};
  if(pose === 'crawl0') return {x: P.x + 11, y: P.y + P.h - 13};
  return {x: P.x + 5, y: P.y + P.h - 21 + (pose === 'g_kneel' ? 6 : 0)}; }
// where she is: in his arms; falling from them to the bottom; lying there; alive, floating; going into the door
function stHerAt(L){
  const pose = stPose(L), bob = gdTopRow(pose) - gdTopRow('g_idle'), S = L.s, lerp = (a, b, k) => { k = Math.max(0, Math.min(1, k)); const e = k * k * (3 - 2 * k); return {x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e}; };
  const rest = {x: ST_HER_REST.x, y: ST_FB - 6};
  if(S){ const F = ST_T.fall, t = S.t;
    if(t < F.drop[0]) return {x: P.x + 5 + 8, y: P.y + 10 + Math.min(4, t / 10), floor: ST_FB};
    if(S.aliveAt == null || t < S.aliveAt) return {...lerp({x: P.x + 13, y: P.y + 14}, rest, (t - F.drop[0]) / (F.drop[1] - F.drop[0])), floor: ST_FB};
    const A = ST_T.alive, flt = {x: ST_EGG.x - 22 + Math.sin(frame * 0.02) * 2, y: ST_FB - 46 + Math.sin(frame * 0.035) * 2};
    let p = lerp(rest, flt, (t - S.aliveAt) / A.float);
    if(L.door){ const D = ST_T.door, at = {x: ST_DOOR.x + ST_DOOR.w / 2, y: ST_DOOR.y - 2 + Math.sin(frame * 0.035)}, d = L.door.t;
      p = lerp(p, at, (d - D.show) / D.go);
      if(L.door.walk) p = lerp(at, {x: ST_DOOR.x + ST_DOOR.w / 2, y: ST_DOOR.y + 10}, L.door.walk.t / 60); }
    return {...p, floor: null, alive: true}; }
  return {x: P.x + 5 + P.dir * 8, y: P.y + 6 + bob, floor: stFloor(P.x + 5 + P.dir * 8)};
}
// her tentacle to the egg (0 to 1); the egg's glow (0 to 1)
function stReach(L){ const S = L.s; if(!S || (S.aliveAt != null && S.t >= S.aliveAt)) return 0; return Math.max(0, Math.min(1, (S.t - ST_T.fall.rest) / ST_T.touch.reach)); }
function stEggGlow(L){ const S = L.s; if(!S) return 0; const a = ST_T.fall.rest + ST_T.touch.reach;
  return S.t < a ? 0 : S.hatchAt != null && S.t >= S.hatchAt ? Math.max(0, 1 - (S.t - S.hatchAt) / 60) : Math.min(1, (S.t - a) / ST_T.touch.glow); }

ST.play = {
  start: L => stReset(L),
  tick: () => stTick(),
  hold: () => true,                                                 // (it plays itself: the level moves him)
  hidePlayer: () => true,
  hideHUD: () => true,
  hideToast: () => false,
  endDelay: () => 30,
  drawBackground: (cx, cy) => drawSTBack(ST, cx, cy),
  drawTerrain: (cx, cy) => drawSTStair(cx, cy),
  drawWorld: () => drawSTWorld(ST),
  drawFG: (cx, cy) => drawSTFront(ST, cx, cy),
  drawOverlay: () => drawSTOverlay(ST),
};
