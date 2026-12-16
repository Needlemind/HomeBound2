// ═══ The Lost City, chapter 2: THE DROWNED STREETS (the play; the shapes: game/city.js; how it looks: city-art.js) ═══
// DESIGN.md, chapter 2 (decided 2026-12-14). Down their stair into the sea inside the city: she rises off his pack
// over his helmet and breathes for him (the Deep Run), no bar. The sunken avenue, the court (an eel; she stings it).
// BREATH FAILS (slow): in the flooded crossing, room 1's light up the stair ahead, she slides off his glass onto his
// pack in a string of bubbles; he turns and looks back at her; she's a step darker. The AIR bar fades in, full (his
// suit's own: 20 seconds). HIS ANSWER, the race: room to room of air, reading the line. Room 1; two lines to room 2
// (the short along the shelf past the eels' conduit: two together, and her sting rests, so one gets through; the long
// along the street's floor), the egg under room 1. Room 2, and below it on the bottom the vent's stone. The sealed hall, too long for one
// breath: the stone carried down to the dead vent on its mound halfway, and its dome fills with air (air you plant).
// Room 3, dry stairs up, the light-well (a glide), their door: THE WARREN (to come).

const LS_AIR_SECS = 20;
const LS_HELM = {rise: 30};                                       // frames, his pack to his helmet and back
const LS_LOSS = {bub: 24, slide: 100, look: [130, 196], bar: 204, end: 214};   // breath failing, in frames
const LS_DOME_FILL = 3 * 60;                                      // frames for the vent to fill its dome
const LS_EEL_COST = 0.18;                                         // an eel getting through: this much of his air (and the shove: ground)

// the eels (the kit's lancers: game/kit.js; drawn as eels here, lsDrawEel): one in the court's conduit; two at the
// mouth of the conduit over the shelf, together (one stung, the other through)
const LS_EELS = [newLancer({x: 3985, y: 4390, dir: 1}), newLancer({x: LS_EEL.x0 - 2, y: 4138, dir: -1}), newLancer({x: LS_EEL.x0 - 2, y: 4146, dir: -1})];
// the vent's stone, on the bottom just below room 2's east edge (where he lands if he steps off; room 2 can't be
// climbed back into from the water), and its socket on the mound's top, under the dome
const LS_STONE = newCarryStone({x: LS_R2.x1 + 22, y: LS_HALL.floor});
const LS_SOCK = newSocket({x: LS_DOME.x0 + 28, y: LS_DOME.mound});
// the vent: the makers' carved mouth beside its socket (the Shallows' level 4: socket, then mouth), drinking the dome's
// water down while the stone sits in it (game/kit.js: drawDrinkingVent, level 4's)
const LS_VENT = {x: LS_DOME.x0 + 40, w: 24, base: LS_DOME.mound, top: LS_DOME.top, on: () => socketOn(LC_CARRY, LS_SOCK)};
const LS_DRINK = {speck: [190, 240, 232], speck2: [120, 220, 200], ripple: [200, 255, 244], dip: 'rgba(4,22,30,0.55)'};
LC_CARRY.stones.push(LS_STONE); LC_CARRY.sockets.push(LS_SOCK);
const LS_STONE_I = LC_CARRY.stones.length - 1;
// the egg, under room 1 (reachable on one bar from it and back, by the ledges up to room 1's lip)
LC.eggs = newEggs('lc1', [{x: LS_EGG.x, y: LS_EGG.y}, {x: LT_EGG.x, y: LT_EGG.y}]);   // (the second: the Terraces' hollow, chapter 4)
// their door, on the far ledge over the light-well
const LS_DOORW = newAlienDoor({x: LS_DOOR.x, y: 3870, h: LS_FAR.y - 3870});
LC.solids.push(LS_DOORW); LC.colliders.push(LS_DOORW);

const lsOn = L => L.cp >= LC_CP_STAIR || !!L.ch2;                 // in chapter 2
const lsHeadUnder = () => P.y + 7 >= LC.water && P.x + 5 > LC_WATER.x0;
const lsInDome = () => P.x + 2 >= LS_DOME.x0 && P.x + 8 <= LS_DOME.x1 && P.y < LS_DOME.rim;
const lsDomeSurf = L => LS_DOME.top + (L.pk || 0) * (LS_DOME.full - LS_DOME.top);   // the dome's air, down to here
const lsAirFill = L => (P.y + 7 < LC.water || (lsInDome() && P.y + 7 < lsDomeSurf(L))) ? 0.02 : 0;
const lsNewAir = () => newAir({check: {x: LC_CP[LC_CP_R1].x, y: LC_CP[LC_CP_R1].y}, secs: LS_AIR_SECS, fill: lsAirFill, headOut: L => lsAirFill(L) > 0,
  onOut(L){ const s = LS_STONE, moved = P.carry === s || Math.abs(s.x - (s.home.x - 4)) > 2 || Math.abs(s.y - (s.home.y - 9)) > 2;
    if(P.carry){ P.carry.held = false; P.carry = null; }
    if(s.socket) return;                                                     // (seated: it stays)
    if(L.cp >= LC_CP_R3){ lcSeatIn(LS_STONE_I, LS_SOCK); return; }          // (past the hall: done with, as on a Restart there)
    if(moved && !lsStoneAtWake(s, L.air.check)) lsStoneHome(s); else if(!moved) lsStoneHome(s); }});
// once he's taken the stone, a blackout always leaves it beside him where he wakes, never anywhere else: home, on the
// bottom below room 2, is out of sight from the rooms and the dome, and he'd think it gone (the owner's, 2026-12-15;
// and 2026-12-16, a game breaker: waking on the dome's mound at its west edge, there was no floor a step behind him, so
// it went home and the socket stood empty). A step behind him if there's floor there, else a step ahead, else at his feet.
// Before he's touched it, or waking back in room 1 (home is on his way from there, the way he first came), it goes home
function lsStoneAtWake(s, C){
  if(!C || C.x < LS_R2.x0) return false;
  const floorAt = cx => LC.colliders.some(c => c.t === 'g' && cx >= c.x && cx < c.x + c.w && Math.abs(C.y - c.y) < 2);
  let x = C.x - 10; if(!floorAt(x + 4)){ x = C.x + 10; if(!floorAt(x + 4)) x = C.x + 1; }
  s.x = x; s.y = C.y - 9; s.vx = 0; s.vy = 0; s.socket = null; s.wash = 0; return true;
}
function lsStoneHome(s){ s.x = s.home.x - 4; s.y = s.home.y - 9; s.vx = 0; s.vy = 0; s.socket = null; s.wash = 0; }

// THE MAKERS' CURRENT (the owner's, after the second play: the Reef's tide, in the makers' look). The city's pumps
// still breathe: a surge east (with him), then a long draw back west that pushes him back, every 5.5 seconds; a
// second before each surge, light runs along the threads of their lips (the tell). In the streets it's free (her bell
// over him); in the race it decides who arrives (leave on the surge). Through the sealed hall's west half a steady race
// runs west, stronger than he walks: a stone in his arms anchors him (the Reef's rule), slow and heavy. Under the
// water only; never in reach's runs (game/city.js: reach ignores air and carried stones)
const LS_TIDE = {period: 330, surge: 110, draw: 190, S: 1.3, D: 1.3, tell: 60};   // (the draw stronger than he swims: against it he goes back)
function lsTide(f = frame){ const T = LS_TIDE, p = ((f % T.period) + T.period) % T.period;
  if(p < T.surge) return T.S * Math.sin(Math.PI * p / T.surge);
  if(p < T.surge + T.draw) return -T.D * Math.sin(Math.PI * (p - T.surge) / T.draw);
  return 0; }
const lsTell = (f = frame) => { const T = LS_TIDE, p = ((f % T.period) + T.period) % T.period; return p >= T.period - T.tell ? (p - (T.period - T.tell)) / T.tell : -1; };   // 0..1 through the tell, or -1
const LS_ZONES = [
  {name: 'streets', x0: 3170, x1: 4440, tide: 1, ease: 60},          // the free swim (with her bell): to learn it
  {name: 'race', x0: 4800, x1: 5110, tide: 1, ease: 30},             // room 1 to room 2 (the egg's room, under room 1, in its lee)
  {name: 'hall', x0: 5300, x1: 5470, tide: 0, run: -0.8, ease: 24},  // the sealed hall's west half: a race west
];
const lsZoneK = (Z, x) => x < Z.x0 - Z.ease || x > Z.x1 + Z.ease ? 0 : Math.min(1, (x - Z.x0 + Z.ease) / Z.ease, (Z.x1 + Z.ease - x) / Z.ease);
function lsCurrent(x, f = frame){ let c = 0; for(const Z of LS_ZONES){ const k = lsZoneK(Z, x); if(k > 0) c += k * ((Z.tide ? lsTide(f) * Z.tide : 0) + (Z.run || 0)); } return c; }
const lsInHallRace = () => lsZoneK(LS_ZONES[2], P.x + 5) > 0.5;
// the lee: down in the sunken court, below the street, the current passes over him (its eel's ground; somewhere to wait)
const lsInLee = () => { const x = P.x + 5; return x > LS_COURT.x0 + 6 && x < LS_COURT.x1 - 6 && P.y + P.h > LS_AVE.floor + 12; };
// what pushes him: under the water, not carrying, not in the lee, in play
function lsWind(L){ if(L.reachOn || !lsOn(L) || L.breath || L.fin || P.carry || !inLevelWater() || lsInLee()) return 0; return lsCurrent(P.x + 5); }
// carrying the stone through the hall's race: anchored, but leaning into it (slow and heavy)
const lsSpeed = L => P.carry && lsOn(L) && inLevelWater() && lsInHallRace() ? 0.6 : 1;
// what rolls a stone set down on the bottom: the hall's race (back west to the shaft under room 2, its home)
const lsRoll = x => { const k = lsZoneK(LS_ZONES[2], x); return k > 0 ? LS_ZONES[2].run * k : 0; };
LC_CARRY.current = lsRoll;

// set up for where he starts (the level's start, a checkpoint, Restart)
function lsReset(L){
  L.ch2 = L.cp >= LC_CP_STAIR; L.breathLost = L.cp >= LC_CP_R1; L.breath = null;
  L.helmK = 0; JELLY.helm = false; L.air = L.breathLost ? lsNewAir() : null; L.airIn = -999;
  if(L.air) L.air.check = {x: LC_CP[L.cp].x, y: LC_CP[L.cp].y};
  L.pk = L.cp >= LC_CP_R3 ? 1 : 0; L.ventOn = L.cp >= LC_CP_R3;
  if(L.cp >= LC_CP_R3) lcSeatIn(LS_STONE_I, LS_SOCK);
  L.lsEggLoop = false;
  for(const F of LS_EELS) lancerReset(F);
  if(L.cp >= LC_CP_R1) LS_EELS[0].mode = 'gone';                  // (past the court)
  alienDoorReset(LS_DOORW);
}
function lsStart(L){
  if(L.cp >= LC_CP_STAIR){ lcSeat(); lcSeat2(); LC_VENT_S.k = 1; LC_V2_S.k = 1; L.glow = {t: 999}; L.viewed = true; L.wake = LC_W;
    LC_LOCKDOOR.h = 0; LC_B3.x = LC_SLOT.x0 + 1; LC_B3.y = LC_SLOT.y - LC_B3.h; }
  if(L.cp >= LC_CP_STAIR) L.card = {t0: 40, b: 'THE DROWNED STREETS'};
  lsReset(L);
}
// into the water at the foot of their stair: the chapter's card; a checkpoint (the stair)
function lsChapterStart(L){
  L.ch2 = true; L.card = {t0: L.t + 20, b: 'THE DROWNED STREETS'};
  L.cp = LC_CP_STAIR; lcSaved().cp = L.cp; saveProgress(); TL('ev', 'checkpoint', {i: L.cp});
  SND.sfx('hum', 0.6, 0.6, 0.5);
}
function lsCheckpoint(L, i){ if(L.cp >= i) return; L.cp = i; lcSaved().cp = i; saveProgress(); TL('ev', 'checkpoint', {i}); }

const lsHolds = L => !!L.breath || (!!L.air && L.air.out > 0);
function lsTick(L){
  if(lsOn(L) && !L.reachOn){ L.drift = (L.drift || 0) + lsCurrent(camX + VW / 2);   // (the motes go with the water)
    if(lsTell() === 0 && lcFeet() > LC.water && Math.abs(lsCurrent(P.x + 5, frame + LS_TIDE.tell + 30)) > 0.3) SND.sfx('surge', 1.15, 0, 0.8); }   // a low rush building
  if(L.breath) lsBreathTick(L);
  if(L.air) airTick(L);
}
function lsUpdate(L){
  if(L.reachOn) return;
  if(L.ch3){ updateAlienDoor(LS_DOORW); return; }                                               // (on in the warren)
  if(!lsOn(L)){ if(P.x + 5 > LC_WATER.x0 && lcFeet() > LC_WATER.end) lsChapterStart(L); else return; }
  // her, over his helmet while his head is under (before breath fails): up off his pack as he goes under, back down out of it
  const want = !L.breathLost && lsHeadUnder() ? 1 : 0;
  L.helmK = Math.max(0, Math.min(1, L.helmK + (want ? 1 : -1) / LS_HELM.rise));
  if(want && L.helmK > 0 && L.helmK < 1 / LS_HELM.rise + 0.001) SND.sfx('chute', 1.3, kitPan(P.x), 0.35);
  JELLY.helm = L.helmK > 0;
  // breath fails, in the crossing, room 1 in sight
  if(!L.breathLost && !L.breath && P.x + 5 > LS_CROSS.fail && P.x < LS_CROSS.x1 && P.grnd) lsBreathStart(L);
  if(L.air && !L.breath) updateAir(L);
  // the checkpoints: the rooms of air
  if(L.breathLost && P.grnd){ const f = lcFeet(), x = P.x + 5;
    if(Math.abs(f - LS_R2.floor) < 2 && x > LS_R2.x0 && x < LS_R2.x1) lsCheckpoint(L, LC_CP_R2);
    if(Math.abs(f - LS_R3.floor) < 2 && x > LS_R3.x0 && x < LS_R3.x1) lsCheckpoint(L, LC_CP_R3); }
  for(const F of LS_EELS) updateLancer(F);
  // the vent: seated, it fills its dome
  { const on = LS_VENT.on(); if(on && !L.ventOn) SND.sfx('hum', 1.4, kitPan(LS_VENT.x), 0.5); L.ventOn = on; }   // (level 4's sounds: a hum as it wakes,
  if(LS_VENT.on() && L.pk < 1){ L.pk = Math.min(1, L.pk + 1 / LS_DOME_FILL);                                           //  a chime when it's full)
    if(L.pk >= 1) SND.sfx('chime', 1.3, kitPan(LS_VENT.x), 0.6); }
  if(!L.reachOn) updateAlienDoor(LS_DOORW);                                                    // (through it: THE WARREN, game/city-warren.js)
}
// an eel through (her sting resting): the shove is the kit's; the air is ours
function lsEelHit(){ const A = LEVEL.air; if(A && !A.off) A.o2 = Math.max(0.02, A.o2 - LS_EEL_COST); SND.sfx('gurgle', 0.8, kitPan(P.x), 0.6);
  for(let k = 0; k < 6; k++) burst(P.x + 5, P.y + 4, '#c8f4ff', 1); }

// ── BREATH FAILS: she slides down off his glass onto his pack, a string of bubbles; he turns to look back at her; she's
// a step darker. The AIR bar fades in, full. A checkpoint: room 1, just ahead (rule 3: she never fails twice) ──
function lsBreathStart(L){ L.breath = {t: 0, dir: P.dir}; P.vx = 0; P.runT = 0; SND.sfx('gurgle', 0.6, kitPan(P.x), 0.7); }
function lsBreathTick(L){
  const Q = L.breath, t = ++Q.t, T = LS_LOSS; P.vx = 0;
  if(t < T.bub + T.slide && t % 3 === 0){ const h = lsHelmAt(); burst(h.x + (Math.random() - 0.5) * 8, h.y - 4, t & 1 ? '#c8f4ff' : '#8adfff', 1); }   // the string of bubbles
  if(t === T.bub) SND.sfx('chute', 0.6, kitPan(P.x), 0.4);
  if(t > T.bub + T.slide - 16 && t < T.bub + T.slide) JELLY.dark = (t >> 1) & 1 ? 2 : 1;
  if(t === T.bub + T.slide){ L.breathLost = true; L.helmK = 0; JELLY.helm = false; JELLY.dark = 2; SND.lostCity(2, 0.4); SND.sfx('drop'); }
  P.dir = t >= T.look[0] && t < T.look[1] ? -Q.dir : Q.dir;                               // he turns to look back at her
  if(t === T.look[0] + 10) SND.sfx('gurgle', 0.45, kitPan(P.x), 0.25);
  if(t === T.bar){ L.air = lsNewAir(); L.airIn = frame; SND.sfx('o2'); lsCheckpoint(L, LC_CP_R1); }
  if(t >= T.end) L.breath = null;
}

// ── where her bell sits: his helmet (the Deep Run's: drHelmIn finds it in the frame he's drawn with) or his pack ──
function lsHelmAt(){ const F = playerFrame(), H = drHelmIn(F.img); return {x: F.x + H.x, y: F.y + H.y}; }
const lsPackAt = () => ({x: P.x + 5 - P.dir * 5, y: P.y + P.h - 12});
function lsDrawHer(L){
  let u = -1;                                                                              // 1 on his helmet, 0 on his pack
  if(L.breath){ const t = L.breath.t - LS_LOSS.bub; if(t < LS_LOSS.slide) u = 1 - ease(Math.max(0, t) / LS_LOSS.slide); }
  else if(L.helmK > 0) u = ease(L.helmK);
  if(u < 0) return;
  const h = lsHelmAt(), p = lsPackAt(), up = DR_BELL.up, tr = L.breath && L.breath.t > LS_LOSS.bub ? ((frame >> 1) & 1) * 0.5 : 0;
  CANOPY_COL = jellyDarkCols(Math.max(1, jellyDarkK())); ctx.globalAlpha = 0.8;
  drawCanopy(p.x + (h.x - p.x) * u + tr, p.y + (h.y - up - p.y) * u, DR_BELL.w - 4 * (1 - u), DR_BELL.h - 3 * (1 - u), DR_BELL.tend + Math.round(1 - u), null);
  ctx.globalAlpha = 1; CANOPY_COL = JELLY_COL;
}
// her sting, from wherever she is (sting.js asks the level)
PLAY_LC.stingFrom = () => { if(!JELLY.helm) return null; const h = lsHelmAt(); return {x: h.x, y: h.y - 4}; };
PLAY_LC.lancerHit = lsEelHit;
PLAY_LC.drawHUD = () => { const L = LEVEL; if(!L.air || L.fin) return;
  const a = Math.min(1, (frame - L.airIn) / 40); if(a < 1){ ctx.globalAlpha = Math.max(0, a); drawAirHUD(L); ctx.globalAlpha = 1; } else drawAirHUD(L); };

// ── the eels: the kit's lancers, drawn long and dark, their spots her old teal (the makers' city in them); coiling, the
// spots burn orange; stung, grey ──
function lsDrawEel(F){
  if(F.mode === 'gone' || F.a <= 0) return;
  const coil = F.mode === 'coil' ? Math.min(1, F.t / 14) : 0, hot = F.mode === 'coil' && (F.t > 8 || (F.t >> 1) & 1), stung = F.mode === 'stung';
  const sq = F.mode === 'turn' ? Math.max(0.2, Math.abs(Math.cos(Math.PI * F.t / LANCER_TURN))) : 1, N = 26;
  const ga = ctx.globalAlpha; ctx.globalAlpha = ga * F.a;
  for(let i = 0; i < N; i++){
    const u = i / (N - 1), sp = F.mode === 'dart' ? 1.2 : F.mode === 'back' ? 0.35 : 0.12;
    const wig = Math.sin(i * 0.4 - frame * sp) * (0.4 + 1.6 * u) * (F.mode === 'dart' ? 0.6 : 1) + coil * Math.sin(u * Math.PI * 2) * 5;
    const x = Math.round(F.x - F.dir * (i * sq + coil * 5)), y = Math.round(F.y + wig);
    const th = i < 2 ? 2 : i < 5 ? 4 : i > N - 6 ? 2 : 3, top = y - (th >> 1);
    ctx.fillStyle = '#05090c'; ctx.fillRect(x, top - 1, 1, th + 2);                                    // its outline
    ctx.fillStyle = stung ? '#5a6068' : '#18282e'; ctx.fillRect(x, top, 1, th);                       // its dark back
    ctx.fillStyle = stung ? '#8a9096' : '#2f4c50'; ctx.fillRect(x, top, 1, 1);                         // catching the light
    if(th > 2){ ctx.fillStyle = stung ? '#a0a6ac' : '#5e8480'; ctx.fillRect(x, top + th - 1, 1, 1); }  // a pale belly
    if(i > 4 && i < N - 4 && i % 3 === 1){ ctx.fillStyle = stung ? '#b0b4b8' : hot ? '#ffb060' : '#7affe0'; ctx.fillRect(x, top + 1, 1, 1); }   // its spots
    if(i > N - 6){ ctx.fillStyle = '#1c3036'; ctx.fillRect(x, top - 2, 1, 1); ctx.fillRect(x, top + th + 1, 1, 1); }   // its tail fin
  }
  ctx.fillStyle = hot ? '#ffe0a0' : stung ? '#c8ccd0' : '#c8fff0'; ctx.fillRect(Math.round(F.x - F.dir * 2), Math.round(F.y - 1), 1, 1); ctx.fillStyle = '#05090c'; ctx.fillRect(Math.round(F.x - F.dir * 3), Math.round(F.y - 1), 1, 1);   // its eye
  ctx.globalAlpha = ga;
}
function lsEelLight(F){ return F.mode === 'gone' ? 0 : F.mode === 'coil' ? 0.5 : 0.25; }

// ── what chapter 2 draws in the world (city-art.js calls these) ──
function drawLSWorld(L){
  drawSocket(LC_CARRY, LS_SOCK);
  for(const F of LS_EELS) lsDrawEel(F);
  drawAlienDoor(LS_DOORW);
}
function drawLSFront(L){
  lsDrawHer(L);
  drawAlienDoorReach(LS_DOORW);
  if(L.air) drawAirReach(L);
}
// the dome's air, planted (level 4's, in the city's colours): the vent drinking the water down, its surface lowering;
// the air above it clear of the water (LC.waterHoles), its surface and the bright skin under it drawn over the water
function drawLSDome(L){
  const v = LS_VENT, on = v.on();
  drawSpoutMouth(v, on ? 0.8 : 0.1 + 0.2 * (0.5 + 0.5 * Math.sin(frame * 0.05)), false);
  drawDrinkingVent(v, Math.round(lsDomeSurf(L)), on, LS_DRINK);
}
LC.waterHoles = (cx, cy) => { const L = LEVEL, D = LS_DOME; if(!(L.pk > 0)) return [];
  return [[D.x0 - cx, D.top - cy, D.x1 - D.x0, Math.round(lsDomeSurf(L)) - D.top + 1]]; };
function lsDomeOver(cx, cy){
  const L = LEVEL, D = LS_DOME; if(!(L.pk > 0) || D.x1 - cx < 0 || D.x0 - cx > VW) return;
  const W = LC.waterLook, sy = Math.round(lsDomeSurf(L));
  for(let x = D.x0; x < D.x1; x++){ const s = Math.sin(x * 0.15 + frame * 0.05) + Math.sin(x * 0.07 - frame * 0.03);   // its surface
    ctx.fillStyle = s > 1.2 ? W.surf[0] : s > 0.2 ? W.surf[1] : W.surf[2]; ctx.fillRect(x - cx, sy - cy + (s > 1.4 ? -1 : 0), 1, 1);
    const s2 = Math.sin(x * 0.21 - frame * 0.06) + Math.sin(x * 0.09 + frame * 0.04);                                   // from beneath: a bright skin, rippling
    if(s2 > 0.9){ ctx.fillStyle = `rgba(200,250,255,${(0.12 + (s2 - 0.9) * 0.12).toFixed(2)})`; ctx.fillRect(x - cx, sy + 2 - cy, 1, 1); } }
}

// ── the way: room to room ──
const LS_WAY = [{x: 3300, y: 4100 - 24}, {x: 3560, y: LS_AVE.floor - 24}, {x: 4100, y: LS_COURT.floor - 24}, {x: LS_CROSS.x1 - 20, y: LS_CROSS.floor - 24},
  {x: LS_R1.x0 + 30, y: LS_R1.floor - 24}, {x: 4900, y: LS_SHELF.y - 24}, {x: LS_R2.x0 + 30, y: LS_R2.floor - 24}];
// how far along chapter 2 (new ground for the arrow's wait): east, the dome's stone and its air counting as ground
const lsProgress = L => P.x + 5 + (P.carry === LS_STONE ? 40 : 0) + (socketOn(LC_CARRY, LS_SOCK) ? 80 : 0);
const LS_LATE = {dome: {x: LS_SOCK.x, y: LS_DOME.mound - 24}, r3: {x: LS_R3.x0 + 20, y: LS_R3.floor - 24}, lip: {x: LS_LIP.x1 - 6, y: LS_LIP.y - 24},
  door: {x: LS_DOOR.x - 10, y: LS_FAR.y - 24}, stone: {x: 0, y: 0}};
function lsGuide(L){
  const x = P.x + 5;
  if(x > LS_LIP.x1 && x < LS_FAR.x0 && lcFeet() > LS_FAR.y + 20) return null;   // in the light-well's water: no way out but the dark (he wakes in room 3)
  if(x < LS_R2.x0 + 20) return LS_WAY.find(g => x < g.x - 12) || LS_WAY[LS_WAY.length - 1];
  if(L.pk < 0.9 && x < LS_DOME.x1){ const st = LS_STONE;
    if(socketOn(LC_CARRY, LS_SOCK)) return LS_LATE.dome;
    if(P.carry === st) return LS_LATE.dome;
    LS_LATE.stone.x = Math.round(st.x + 4); LS_LATE.stone.y = Math.round(st.y - 12); return LS_LATE.stone; }
  if(x < LS_R3.x1 && lcFeet() > LS_R3.floor + 4) return LS_LATE.r3;
  if(x < LS_LIP.x1 - 10) return LS_LATE.lip;
  return LS_LATE.door;
}
