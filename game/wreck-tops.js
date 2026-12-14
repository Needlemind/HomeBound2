// ═══ The Wreck, chapter 3: THE TOPS (the shapes and the play; painted in wreck-paint.js, wkPaintTops; its moving
// parts drawn in wreck-art.js, drawWKTopsWorld) ═══
// The owner's (2026-12-13): more of the makers' machinery as we go; show that this ship has been ensnared by them, and
// that they are not kind (dark, or will be: at odds with Jelly, who is wonderful, helpful, tragic); the octopuses a
// real threat. Agreed plan: from the main masthead east across the tops to the mizzen, up to its crow's nest, then down
// through the breach into the hull. The makers' machines take over the way; the crews fight back; the makers turn
// dark, shown and never told (their great clamp bitten into the mizzen, a cutter slicing off its tentacle tips, an
// octopus held in their clamp, struggling: a specimen taken).
//   THE CRANE      their crane on the deck between the masts, its jib slewing round on its own, a ring hanging from
//                  its tip: west, by the masthead; east, out past its own platform. He waits for it (a tell before it
//                  goes: its lamp blinks, it ticks); taken late, it swings away and she has to let go (a tier down,
//                  never more: the crosstrees, or the deck and their lift back up the crane's tower)
//   THE CAR        their station, a car on a cable down to the mizzen top. Standing on it he's carried, past the
//                  specimen in its clamp; at the bottom it leaves him and goes back (one way: a checkpoint)
//   THE CREWS      on the mizzen, octopuses that haul the rings out of reach: one holding a ring's line wakes and
//                  takes it up tight in its arm while he stands about (she can't take a ring an octopus is holding);
//                  hesitate and it comes for him. Taken on the move, from the air, they're too slow
//   THE NEST       the crow's nest at the mizzen's head: the view (a vista), the cutter at work over it; its far side
//                  the makers' jaw, flush with its floor. Jelly's first unsteady moment: the ring up to it flickers
//                  once before she offers it
//   THE EGG        out past the jaw, on the stump of a yardarm they cut away: a running leap off the jaw's very edge
//                  (no ring near: a jump near a ring asks her for it). A miss glides down to the poop
//   THE BREACH     off the jaw, the glide down onto the poop (the stern castle, high), and the hole they've cut in
//                  it: down into the hull
LEVEL = WK;

// ── between the masts: their crane, its lift, their station and car ──
const WK_CRANE = {px: 2804, py: 86, len: 112, ry: 104, tower: 2826, tw: 12, dwell: 300, slew: 100, tell: 70};   // (dwell doubled, the tell longer: the owner's, too hard)   // the jib's pivot, its length; the ring's height
const WK_CRD = {x0: 2764, x1: 2874, y: 150, gap: [2800, 2824]};   // the crane's deck (a sling off the jib's west ring lands on it; its east ring is in reach from its east end)
const WK_LIFT = {x: 2800, w: 24, base: WK_DECK.y, top: 124};       // their lift up through the gap in it: always on (a fall to the deck comes back up)
const WK_STA = {x0: 2984, x1: 3044, y: 150, tower: [3000, 3028], foot: 600};   // their station (a sling off the jib's east ring lands on it), on a tower
                                                                  // (solid down to its foot: no gliding from the main mast past it to the mizzen; open under it, on the deck)
const WK_CAR = {w: 28, x0: 3044, y0: 150, x1: 3172, y1: 310, hang: 34, wait: 30, ride: 240, back: 90};   // the car: from the station down to the terminus; its trolley over his head
// ── the mizzen (its trunk at x 3380): its top a cup (the makers' jaw its east lip), two yards, the crow's nest ──
const WK_MZ = {x: 3380};
const WK_TERM = {x0: 3200, x1: 3296, y: 310};                     // their terminus, bolted to the mizzen top's west lip (where the car sets him down)
const WK_MZT = {x0: 3296, x1: 3476, y: 400, h: 8, rim: 310, rw: 10};   // the mizzen top (no hole: he comes in from above)
const WK_JAW = {x: 3466, w: 10, top: 150};                        // the makers' jaw, clamped on its east lip, standing up to the nest
const WK_CLAMP = {x0: 3296, x1: 3476, top: 408};                  // their great clamp round the mizzen's foot (under the top: no way aft along the deck)
const WK_MZY = [
  {x0: 3404, x1: WK_JAW.x, y: 314, side: 1},                     // the first yard (east, against the jaw)
  {x0: 3290, x1: 3366, y: 228, side: -1},                        // the second (west)
];
const WK_NEST = {x0: 3340, x1: WK_JAW.x, y: 150, h: 6, rim: 138, rw: 10};   // the crow's nest (its east side the jaw, flush with its floor: a run-up)
const WK_TIP = {x0: 3508, x1: 3552, y: WK_NEST.y + 12};             // (wider, nearer and lower: the owner's, too hard; any running jump off the jaw makes it)                // the cut yardarm's stump, out past the jaw: a running leap off its edge
const WK_POOP = {x0: WK_JAW.x + WK_JAW.w, y: 330, hole: [WK_BREACH.x0, WK_BREACH.x1], floor: 700};    // the poop aft (the stern castle, high), and the breach they've cut in it (its shaft's
                                                                                        //  floor, a dark way down: the drop, wreck-hull.js)
const WK_TOPS3 = [WK_MZT, WK_NEST];

{ const S = kitSolid, Pl = (x, y, w, mat) => { plat(x, y, w); const p = WK.plats[WK.plats.length - 1]; p.mat = mat; return p; };
  Pl(WK_CRD.x0, WK_CRD.y, WK_CRD.gap[0] - WK_CRD.x0, 'crane'); Pl(WK_CRD.gap[1], WK_CRD.y, WK_CRD.x1 - WK_CRD.gap[1], 'crane');
  S(WK_STA.tower[0], WK_STA.y + 4, WK_STA.tower[1] - WK_STA.tower[0], WK_STA.foot - WK_STA.y - 4, 'tower');
  Pl(WK_STA.x0, WK_STA.y, WK_STA.x1 - WK_STA.x0, 'station');
  WK_CAR.plat = Pl(WK_CAR.x0, WK_CAR.y0, WK_CAR.w, 'car');
  Pl(WK_TERM.x0, WK_TERM.y, WK_TERM.x1 - WK_TERM.x0, 'terminus');
  for(const Y of WK_MZY) Pl(Y.x0, Y.y, Y.x1 - Y.x0, 'yard');
  Pl(WK_TIP.x0, WK_TIP.y, WK_TIP.x1 - WK_TIP.x0, 'tip');
  S(WK_MZT.x0 + WK_MZT.rw, WK_MZT.y, WK_MZT.x1 - WK_MZT.x0 - 2 * WK_MZT.rw, WK_MZT.h, 'top');   // the top's floor (its east lip the jaw)
  S(WK_NEST.x0 + WK_NEST.rw, WK_NEST.y, WK_NEST.x1 - WK_NEST.x0 - WK_NEST.rw, WK_NEST.h, 'top');   // the nest's (the jaw its east side)
  for(const T of WK_TOPS3) S(T.x0, T.rim, T.rw, T.y + T.h - T.rim, 'rim');
  S(WK_JAW.x, WK_JAW.top, WK_JAW.w, WK_MZT.y + WK_MZT.h - WK_JAW.top, 'jaw');                         // the top's east lip and the nest's: their jaw
  S(WK_CLAMP.x0, WK_CLAMP.top, WK_CLAMP.x1 - WK_CLAMP.x0, WK_DECK.y - WK_CLAMP.top, 'clamp');
  S(WK_POOP.x0, WK_POOP.y, WK_POOP.hole[0] - WK_POOP.x0, WK_DECK.y - WK_POOP.y, 'poop');                // the poop, either side of the breach (down to the deck:
  S(WK_POOP.hole[1], WK_POOP.y, WK_STERN - WK_POOP.hole[1], WK_DECK.y - WK_POOP.y, 'poop'); }                 //  under it, the Hull's gallery)
WK.colliders = [...WK.solids, ...WK.plats];

// the rings: the jib's (it moves: one ring, west or east; the other a stand-in the reach checker uses), the crews'
// (an octopus holds each one's line: hauled up tight, she can't take it), and the last, up to the nest, on a pendant
// from the stay between the mastheads
const WK_JIB = [{x: WK_CRANE.px - WK_CRANE.len, y: WK_CRANE.ry, from: 'jib'}, {x: WK_CRANE.px + WK_CRANE.len, y: WK_CRANE.ry, from: 'jib', off: true}];
const WK_R1 = {x: 3334, y: 296, from: 'crew'}, WK_R2 = {x: 3436, y: 210, from: 'crew'};
const WK_STAY2 = {x0: 2640, y0: 64, x1: WK_MZ.x + 4, y1: 64, sag: 10};
const wkStay2Y = x => { const u = (x - WK_STAY2.x0) / (WK_STAY2.x1 - WK_STAY2.x0); return WK_STAY2.y0 + (WK_STAY2.y1 - WK_STAY2.y0) * u + Math.sin(u * Math.PI) * WK_STAY2.sag; };
const WK_R3 = {x: 3276, y: 124, top: Math.round(wkStay2Y(3276)), from: 'stay'};
WK_RINGS.push(WK_R3);
WK.anchors = [...WK_RINGS, WK_BOOMRING, ...WK_JIB, WK_R1, WK_R2];

// the crews: the first in a porthole in the top's west lip, watching the terminus (it holds the line of the ring up
// to the first yard); the second in a pod at the first yard's end against the jaw, watching the yard's east half (the
// ring up to the second yard). Each drags him a tier down, into the top
const WK_OCTO6 = newOcto({x: 3456, y: 304, face: -1, zone: {x0: 3430, x1: WK_JAW.x, y: WK_MZY[0].y}, lip: {x: 3406, y: WK_MZY[0].y}, drop: {x: 3400, y: WK_MZT.y}, look: {ring: true}});
// (the owner's, after play: too many octopuses. The terminus's crew is gone, its porthole sealed with a makers' plate:
// the ring up to the first yard hangs free. The second stays)
const WK_SEALED_MZ = {x: 3314, y: 332};
WK_OCTOS.push(WK_OCTO6);
const WK_HAUL = [{O: WK_OCTO6, A: WK_R2, y0: WK_R2.y, pulley: [WK_R2.x, WK_NEST.y + WK_NEST.h + 6], lift: 20}];

// the captured octopus: in a makers' clamp at the end of their arm from the great clamp, under the car's way
const WK_SPEC = {x: 3098, y: 268, arm: [[3290, 452], [3200, 332], [3098, 246]]};   // (beside the car's way: at his feet, then at his eye as he goes down)
// the cutter: their arm up from the jaw, its head at the mizzen's curling tip, cutting it back (a slice falls)
const WK_CUT = {root: [WK_JAW.x + 5, WK_JAW.top], elbow: [3448, 96], head: [3410, 74], at: [3394, 66], cycle: 320, on: 150};

// the checkpoints: the main masthead (the Tops' start), the terminus (once the car has set him down: it goes back)
WK_CP.push({x: 2630, y: WK_CAP.y, name: 'the masthead', at: WK_CAP.x0, to: WK_CAP.x1},
           {x: 3236, y: WK_TERM.y, name: 'the terminus', at: WK_TERM.x0 - WK_CAR.w, to: WK_TERM.x1});
const WK_CP_CAP = 5, WK_CP_TERM = 6;

// Jelly's eggs (game/kit.js): the Wreck's first, out on the second yard's tip
WK.eggs = newEggs('wk', [{x: (WK_TIP.x0 + WK_TIP.x1) / 2, y: WK_TIP.y}]);

// the view from the nest (engine/vistas.js): back over the whole ship to her tunnel, down to the breach
const WK_VISTAS = [{x: 3404, y: WK_NEST.y, face: 1, look: [150, 170],
  lines: ["WAY BACK THERE, HER TUNNEL. WE CAME A LONG WAY.", "THEY'RE NOT FIXING THIS SHIP. THEY'RE TAKING IT APART."]}];

// ── the state of it, as he left it at a checkpoint ──
function wkTopsReset(L){
  L.jib = {k: 0, to: 0, t: 0, ph: 'dwell'};                         // k 0 west, 1 east
  L.car = {k: 0, st: 'wait', t: 0};
  for(const H of WK_HAUL){ H.k = 0; H.A.y = H.y0; H.A.off = false; }
  L.flick = L.flick && L.flick.done ? L.flick : {t: -1, done: false};
  L.cut = {t: 0, slices: [], sparks: []}; L.spec = {t: 0, near: 0};
  L.reachJib = null; L.reachOn = false;
  wkJibPlace(L); wkCarPlace(L);
  wkHullReset(L);
}

// the jib: dwells at one end, a tell, slews to the other (the ring off while it moves; held, she lets go)
const wkJibAt = k => { const a = Math.PI * (1 - ease(k)); return {x: WK_CRANE.px + Math.cos(a) * WK_CRANE.len, z: Math.sin(a)}; };   // slewing round seen side on: z, towards us
function wkJibPlace(L){
  const [W, E] = WK_JIB;
  if(L.reachJib){ W.x = WK_CRANE.px - WK_CRANE.len; E.x = WK_CRANE.px + WK_CRANE.len; W.off = L.reachJib === 'e'; E.off = L.reachJib === 'w'; return; }
  W.x = Math.round(wkJibAt(L.jib.k).x); W.off = L.jib.ph === 'slew'; E.off = true;
}
const wkJibTell = L => L.jib.ph === 'dwell' && L.jib.t > WK_CRANE.dwell - WK_CRANE.tell;
function wkJibTick(L){
  const J = L.jib, C = WK_CRANE; J.t++;
  if(J.ph === 'dwell'){
    if(wkJibTell(L) && (J.t - (C.dwell - C.tell)) % 8 === 0) SND.sfx('snap', 1.8, kitPan(WK_JIB[0].x), 0.35 * kitNear(WK_JIB[0].x));
    if(J.t >= C.dwell){ J.ph = 'slew'; J.t = 0; J.from = J.k; SND.sfx('grind', 0.7, kitPan(C.px), 0.7 * kitNear(C.px));
      if(P.sling && P.sling.a === WK_JIB[0]) slingLetGo(); } }
  else { J.k = J.from + (1 - 2 * J.from) * Math.min(1, J.t / C.slew);
    if(P.sling && P.sling.a === WK_JIB[0]) slingLetGo(); if(P.shot && P.shot.a === WK_JIB[0]) P.shot = null;   // (taken as it goes: she can't hold it)
    if(J.t >= C.slew){ J.k = 1 - J.from; J.ph = 'dwell'; J.t = 0; SND.sfx('stomp', 0.8, kitPan(WK_JIB[0].x), 0.7 * kitNear(WK_JIB[0].x)); } }
  wkJibPlace(L);
}

// the car: waiting at the station; he stands on it a moment and it goes; down the cable to the terminus; empty a
// while there, it goes back up (if he jumped off on the way, it comes back for him)
const wkCarPos = k => { const C = WK_CAR, e = ease(k); return {x: C.x0 + (C.x1 - C.x0) * e, y: C.y0 + (C.y1 - C.y0) * e}; };
function wkCarPlace(L){ const Q = wkCarPos(L.car.k), p = WK_CAR.plat; p.x = Math.round(Q.x); p.y = Math.round(Q.y); }
const wkOnCar = () => { const p = WK_CAR.plat; return P.grnd && Math.abs(P.y + P.h - p.y) < 1.5 && P.x + P.w > p.x + 1 && P.x < p.x + p.w - 1; };
function wkCarTick(L){
  const C = L.car, p = WK_CAR.plat, on = wkOnCar(), x0 = p.x, y0 = p.y;
  if(L.reachOn) return;
  if(C.st === 'wait'){ C.t = on ? C.t + 1 : 0;
    if(C.t >= WK_CAR.wait){ C.st = 'down'; C.t = 0; SND.sfx('grind', 1.1, kitPan(p.x), 0.6); SND.sfx('hum', 0.9, kitPan(p.x), 0.6); TL('ev', 'car', {}); } }
  else if(C.st === 'down'){ C.k = Math.min(1, C.k + 1 / WK_CAR.ride);
    if(C.k >= 1){ C.st = 'at'; C.t = 0; SND.sfx('stomp', 0.7, kitPan(p.x), 0.7); } }
  else if(C.st === 'at'){ C.t = on ? 0 : C.t + 1;
    if(C.t >= WK_CAR.back){ C.st = 'up'; C.t = 0; SND.sfx('grind', 0.9, kitPan(p.x), 0.5); } }
  else if(C.st === 'up'){ C.k = Math.max(0, C.k - 1 / WK_CAR.ride);
    if(C.k <= 0){ C.st = 'wait'; C.t = 0; SND.sfx('stomp', 0.6, kitPan(p.x), 0.5); } }
  if(C.st === 'down' || C.st === 'up'){ wkCarPlace(L); if(on){ P.x += p.x - x0; P.y += p.y - y0; P.leaveB = P.y + P.h; } }
  if((C.st === 'down' || C.st === 'up') && frame % 24 === 0) SND.sfx('creak', 1.4, kitPan(p.x), 0.25);
}

// the crews' rings: an octopus awake holds its ring's line, hauled up tight in its arm; asleep, it hangs
function wkHaulTick(L){
  for(const H of WK_HAUL){ const O = H.O;
    const want = !L.octoOff && O.mode !== 'hide' && O.mode !== 'stung' && !(P.sling && P.sling.a === H.A) && !(P.shot && P.shot.a === H.A);
    if(want && H.k === 0) SND.sfx('creak', 0.8, kitPan(H.A.x), 0.6);
    H.k = Math.max(0, Math.min(1, H.k + (want ? 0.14 : -0.04)));
    H.A.y = Math.round(H.y0 - H.lift * ease(H.k)); H.A.off = H.k > 0.05; }
}

// the flicker: the first time the ring up to the nest comes in her reach, its glint flickers once and she dims
// before she offers it (her first unsteady moment; she offers it all the same)
function wkFlickTick(L){
  const F = L.flick; if(F.done || L.reachOn) return;
  if(F.t < 0){ if(slingInReach(WK_R3, 6) && !P.sling){ F.t = 0; SND.sfx('chime', 0.62, kitPan(WK_R3.x), 0.25, 0.5); } return; }
  F.t++; WK_R3.off = F.t < 20; JELLY.dim = F.t < 20 ? ((F.t >> 2) & 1 ? 0.5 : 0.1) : 0;
  if(F.t >= 20){ F.done = true; WK_R3.off = false; JELLY.dim = 0; }
}

function wkTopsUpdate(L){
  wkCarTick(L);
  wkHaulTick(L);
  wkFlickTick(L);
}
function wkTopsTick(L){
  if(!L.reachOn) wkJibTick(L);
  const C = L.cut; C.t++;
  if(C.t % WK_CUT.cycle === WK_CUT.on){ C.slices.push({x: WK_CUT.at[0], y: WK_CUT.at[1], vx: -0.3 - Math.random() * 0.4, vy: -0.6, r: 0, life: 220});
    SND.sfx('snap', 0.6, kitPan(WK_CUT.at[0]), 0.4 * kitNear(WK_CUT.at[0])); }
  if(C.t % WK_CUT.cycle === 1) SND.sfx('hum', 1.6, kitPan(WK_CUT.at[0]), 0.35 * kitNear(WK_CUT.at[0]));
  for(const s of C.slices){ s.vy = Math.min(2.2, s.vy + 0.05); s.x += s.vx; s.y += s.vy; s.r += 0.15; s.life--; }
  C.slices = C.slices.filter(s => s.life > 0 && s.y < WK_H);
  const S = L.spec; S.t++; S.near = Math.max(0, 1 - Math.hypot(P.x + 5 - WK_SPEC.x, P.y + 10 - WK_SPEC.y) / 110);
  if(S.near > 0.3 && S.t % 70 === 0) SND.sfx('gurgle', 0.5 + Math.random() * 0.1, kitPan(WK_SPEC.x), 0.4);
}
const WK_LIFT_S = newSpout({x: WK_LIFT.x, w: WK_LIFT.w, base: WK_LIFT.base, top: WK_LIFT.top, out: -1, on: () => true});
WK_VENTS.push(WK_LIFT_S);   // (drawn and glowing with the vent: wreck-art.js; slows him with them)
// the backups (the owner's: too hard): the main top's lift up to the lone yard (wreck-shrouds.js), and one in the
// mizzen top, up to the first yard: a miss on the mizzen's rings and he's back in seconds
const WK_LIFT_MZ = {x: 3398, w: 22, base: WK_MZT.y, top: WK_MZY[0].y - 26};
WK_VENTS.push(newSpout({x: WK_LIFT_MT.x, w: WK_LIFT_MT.w, base: WK_LIFT_MT.base, top: WK_LIFT_MT.top, out: 1, on: () => true}),
              newSpout({x: WK_LIFT_MZ.x, w: WK_LIFT_MZ.w, base: WK_LIFT_MZ.base, top: WK_LIFT_MZ.top, out: 1, on: () => true}));
const WK_LIFTS = [WK_LIFT_MT, WK_LIFT_MZ];

// where the watchers keep up here: the crane's head, the station, the mizzen's head and the jaw
const WK_PERCH_TOPS = [[2804, 70], [3010, 146], [3384, 46], [3470, 148], [3060, 120], [2660, 110], [3430, 134]];
const WK_PERCH_MZ = [[3384, 46], [3470, 148], [3430, 134], [3448, 90], [3520, 556], [3600, 556], [3360, 134]];

// ── the reach checker: the Tops' ground, and its states (appended to the Shrouds': wreck-shrouds.js) ──
// The jib's two rings stand in at once ('both'); the car is a ride (tests/reach.js, R.rides): from the car at the
// station to the terminus
{ const R = WK.reach, prep = R.prepare;
  R.prepare = L => { prep(L); L.reachOn = true; L.flick = {t: -1, done: true}; WK_R3.off = false; JELLY.dim = 0; L.car = {k: 0, st: 'wait', t: 0}; wkCarPlace(L);
    for(const H of WK_HAUL){ H.k = 0; H.A.y = H.y0; H.A.off = false; } wkJibPlace(L); };
  R.goals.push({name: "the crane's deck", x0: WK_CRD.x0, x1: WK_CRD.x1, y: WK_CRD.y},
               {name: 'the station', x0: WK_STA.x0, x1: WK_STA.x1, y: WK_STA.y},
               {name: 'the terminus', x0: WK_TERM.x0, x1: WK_TERM.x1, y: WK_TERM.y},
               {name: 'the mizzen top', x0: WK_MZT.x0 + WK_MZT.rw, x1: WK_MZT.x1 - WK_MZT.rw, y: WK_MZT.y},
               {name: "the mizzen's first yard", x0: WK_MZY[0].x0, x1: WK_MZY[0].x1, y: WK_MZY[0].y},
               {name: "the mizzen's second yard", x0: WK_MZY[1].x0, x1: WK_MZY[1].x1, y: WK_MZY[1].y},
               {name: "the egg's tip", x0: WK_TIP.x0, x1: WK_TIP.x1, y: WK_TIP.y},
               {name: 'the crow\'s nest', x0: WK_NEST.x0 + WK_NEST.rw, x1: WK_NEST.x1, y: WK_NEST.y},
               {name: 'the poop, by the breach', x0: WK_POOP.x0, x1: WK_STERN, y: WK_POOP.y});   // (last: the way on: in, and the chapter ends; either side of it, a step from the end)
  R.rides = [{name: 'the car', from: {x0: WK_CAR.x0, x1: WK_CAR.x0 + WK_CAR.w, y: WK_CAR.y0}, to: {x: WK_TERM.x0 + 10, y: WK_TERM.y}}];
  const jib = (k, ride) => L => { wkShSet(true, true)(L); L.reachJib = k; wkJibPlace(L); };
  const S4 = R.states[R.states.length - 1]; S4.expect['the station'] = false; S4.expect['the terminus'] = false;
  R.states.push(
    {name: 'the Tops: the jib west, from the masthead', set: jib('w'), start: {x: 2626, y: WK_CAP.y},
     expect: {"the crane's deck": true, 'the station': false, 'the terminus': false}},
    {name: 'the jib east, from its deck', set: jib('e'), start: {x: 2780, y: WK_CRD.y},
     expect: {'the station': true}},   // (and on, without the car: a running jump off the station and her glide reach the mizzen's first yard, the crew's ring back to the terminus; let be, the owner to decide)
    {name: 'set down at the terminus (the car gone back): the mizzen, no way back', set: jib('both'), start: {x: WK_TERM.x0 + 10, y: WK_TERM.y},
     expect: {'the station': false, "the crane's deck": false, 'the mizzen top': true, "the mizzen's first yard": true, "the mizzen's second yard": true,
              "the egg's tip": true, "the crow's nest": true, 'the poop, by the breach': true}},
    {name: 'everything open (the jib both ways, the car)', set: jib('both'), start: WK_SH_FOOT, rides: true,
     expect: {'the masthead': true, "the crane's deck": true, 'the station': true, 'the terminus': true, "the crow's nest": true, 'the poop, by the breach': true}});
}
