// ═══ The Shallows, level 4: the conch (a blockout: the shapes and the play; the look comes later) ═══
// DESIGN.md, section 8, "Decided: level 4, the conch". Down here Jelly can do nothing for him but light the way:
// her chute won't open under water and breath is the Deep Run's. He walks the bottom (no swimming), so the only
// way out is her: the Even Bigger Fish.
//   0 THE DARK     level 3's black and heartbeat: the fall down the dry well ends in a splash; her glow; he sinks to the sand
//   1 THE BOTTOM   a broad, low, flooded grotto under the plateau. Where light falls through the roof there is
//                  air: under each skylight the floor rises into a dome where his head is out of the water
//   2 THE SEARCH   air (HOMEBOUND's: 25 seconds a breath, a bar, the o2 chirp, blacking out to wake at the last air
//                  he breathed, nothing lost but the walk). East, a dead vent with an empty socket, in a stretch
//                  longer than one breath; the stone is west, where the first bird looks. Set it: the vent breathes
//   3 THE CONCH    on a tongue of rock in a hole in the floor, in one beam of sun; black beneath. She flickers
//   4 HER          the camera sinks; the big fish bolts past beneath, fleeing; her mother's mouth rises and waits.
//                  He takes the conch (Down: the player's choice); step away and she sinks again
//   5 OUT          she swallows him; the dark, her glow, the heartbeat; she spits him up the well (the last spout)
//   6 HOME         high over the plateau, falling, Jelly opens; he steers down to the birds; she takes the conch,
//                  flares bright, and puts it in his pack
// Watchers: one at the rim of each skylight, facing the next thing to change; one turns away from a mistake.

const SH4_PT = 300, SH4_W = 370, SH4_R = 388, SH4_F = 440;      // the ground over the grotto, the waterline, the grotto's
                                                               // roof (its underside) and floor
const SH4_MESA = {x0: 680, x1: 784, y: 200};                   // the rise the well opens in (level 3's plateau): the well is
                                                               // dry, a long fall down to the grotto's water (as level 3 ends)
const SH4 = newLevel(2000, 660, {x: 1880, y: SH4_PT});
LEVEL = SH4;
SH4.noExit = true;                                             // it ends with the conch in his pack
SH4.water = SH4_W; SH4.bed = SH4_F;
SH4.waterLook = {deep: '#0e3c56', tint: 'rgba(40,140,180,0.26)', surf: ['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH4.dust = '#e0c070';
SH4.pace = {run: 0};                                           // (under water he never runs anyway; on the plateau, the end)

// THE ROOF: rock from the plateau down to the grotto, open where the skylights, the domes, the well and the conch's
// crack are. Domes: air above the waterline, under a skylight
const SH4_DT = SH4_W - 26;                                            // a dome's top
const SH4_DOMES = [{x0: 216, x1: 356, crack: 284}, {x0: 496, x1: 624, crack: 556}];   // B (west), A (the start)
const SH4_SHAFT = {x: 720, w: 24};                             // the well, coming down from level 3's plateau
const SH4_BEAM = {x: 1611, w: 3};                              // the conch's crack: light, too narrow to breathe at
{ const openTo = x => {                                        // how far up the roof is open over column x (null: closed)
    if(x >= SH4_SHAFT.x && x < SH4_SHAFT.x + SH4_SHAFT.w) return SH4_PT;
    if(x >= SH4_BEAM.x && x < SH4_BEAM.x + SH4_BEAM.w) return SH4_PT;
    for(const d of SH4_DOMES){ if(x >= d.crack && x < d.crack + 6) return SH4_PT; if(x >= d.x0 && x < d.x1) return SH4_DT; }
    return null; };
  let x0 = 40, cur = openTo(40);
  for(let x = 41; x <= 1900; x++){ const o = x < 1900 ? openTo(x) : 'end';
    if(o === cur) continue;
    if(cur === null) kitSolid(x0, SH4_PT, x - x0, SH4_R - SH4_PT, 'rock');
    else if(cur > SH4_PT) kitSolid(x0, SH4_PT, x - x0, cur - SH4_PT, 'rock');
    x0 = x; cur = o; } }
kitSolid(SH4_MESA.x0, SH4_MESA.y, SH4_SHAFT.x - SH4_MESA.x0, SH4_PT - SH4_MESA.y, 'rock');   // the rise, either side of the well
kitSolid(SH4_SHAFT.x + SH4_SHAFT.w, SH4_MESA.y, SH4_MESA.x1 - SH4_SHAFT.x - SH4_SHAFT.w, SH4_PT - SH4_MESA.y, 'rock');
kitSolid(0, SH4_PT, 40, SH4.h - SH4_PT, 'rock');               // the walls at either end
kitSolid(1900, SH4_PT, 100, SH4.h - SH4_PT, 'rock');

// THE FLOOR: sand, the mounds up into the domes (head out of the water on top), boulders to hop
kitSolid(40, SH4_F, 1260, SH4.h - SH4_F, 'sand');
for(const d of SH4_DOMES){ const m = (d.x0 + d.x1) / 2;
  kitSolid(m - 54, SH4_F - 28, 108, 28, 'rock');               // 28 up (from the floor he jumps 42; carrying, ~28)
  kitSolid(m - 32, SH4_W + 12, 64, SH4_F - 28 - SH4_W - 12, 'rock'); }   // and 30 more: feet 12 under the water, head out
kitSolid(420, SH4_F - 16, 20, 16, 'rock');                     // boulders (low enough to hop carrying)
kitSolid(800, SH4_F - 20, 24, 20, 'rock');
kitSolid(960, SH4_F - 14, 18, 14, 'rock');
// the east: the floor thins to a shelf over the dark (the cavern beneath: never reachable, only seen); a low roof to
// crawl under (after the vent, so he never has to carry through it); the hole, and the tongue of rock in it, with
// a gap at its tip narrower than he is
const SH4_SHELF = 14;
kitSolid(1300, SH4_F, 260, SH4_SHELF, 'rock');
kitSolid(1540, SH4_F, 20, 34, 'rock');                         // the hole's west wall, down to the tongue
const SH4_TONGUE = {x: 1560, y: SH4_F + 24, w: 70};
kitSolid(SH4_TONGUE.x, SH4_TONGUE.y, SH4_TONGUE.w, 10, 'rock');
kitSolid(1638, SH4_F, 262, SH4_SHELF, 'rock');                 // (the gap: 1630 to 1638, 8px; he is 10)
kitSolid(1300, SH4.h - 8, 600, 8, 'rock');                     // the cavern's floor, far down (out of reach)
const SH4_CRAWL = {x: 1360, w: 48};
kitSolid(SH4_CRAWL.x, SH4_R, SH4_CRAWL.w, SH4_F - 20 - SH4_R, 'rock');   // 20 high under it: on hands and knees
const SH4_CONCH = {x: 1614, y: SH4_TONGUE.y};                  // its foot, the middle; in the beam

// the back of the grotto (painted as back rock), the well above the water
SH4.backs = [{x: 40, y: SH4_DT, w: 1860, h: SH4_F + SH4_SHELF - SH4_DT}, {x: SH4_SHAFT.x, y: SH4_MESA.y, w: SH4_SHAFT.w, h: SH4_DT - SH4_MESA.y}];
SH4.surfX = [...SH4_DOMES.map(d => [d.x0, d.x1]), [SH4_SHAFT.x, SH4_SHAFT.x + SH4_SHAFT.w]];
SH4.art = {mass: true};
SH4.hides = [];
SH4.colliders = [...SH4.solids, ...SH4.plats];
SH4.spawn = {x: SH4_SHAFT.x + 7, y: SH4_F - STAND_H};
SH4.hints = [];

// THE VENT, and the stone that wakes it: a carved mouth (level 3's spout) breathing bubbles while a stone sits in its
// socket. Standing in the bubbles he breathes, and it remembers him (where he wakes if he blacks out)
const SH4_K = [newSocket({x: 1096, y: SH4_F})];
const SH4_VENT = {x: 1108, w: 24, base: SH4_F, top: SH4_R, on: () => socketOn(SH4_CARRY, SH4_K[0])};
const SH4_CARRY = {
  stones: [newCarryStone({x: 110, y: SH4_F})],
  sockets: SH4_K, spouts: [],
  onSeat(k, ok){ if(ok){ watcherReact(SH4_WATCHERS[1], 'yes'); SND.sfx('hum', 1.4, kitPan(SH4_VENT.x), 0.5); } },
};
const sh4Stone = () => SH4_CARRY.stones[0];
const sh4VentOn = () => SH4_VENT.on();
const inVent = () => sh4VentOn() && P.x + P.w > SH4_VENT.x + 5 && P.x < SH4_VENT.x + SH4_VENT.w - 5 && P.y + P.h > SH4_VENT.top;

// THE WATCHERS: up on the plateau, at the rim of each skylight, looking down. Each faces the next thing to change:
// the stone, then (carrying it) the vent, then (the vent breathing) the conch. One at the conch's crack
const sh4Next = () => sh4VentOn() ? SH4_CONCH.x : P.carry ? SH4_VENT.x : sh4Stone().x;
const SH4_WATCHERS = [
  newWatcher({x: SH4_DOMES[0].crack - 7, y: SH4_PT, look: sh4Next}),           // B, over the west dome
  newWatcher({x: SH4_DOMES[1].crack - 7, y: SH4_PT, look: sh4Next}),           // A, over the start
  newWatcher({x: SH4_BEAM.x - 8, y: SH4_PT, look: () => SH4_CONCH.x}),         // over the conch, looking down at it
];
const SH4_RIM = [newWatcher({x: SH4_SHAFT.x - 16, y: SH4_MESA.y, look: () => SH4_SHAFT.x + 12}),   // round the well,
  newWatcher({x: SH4_SHAFT.x + SH4_SHAFT.w + 18, y: SH4_MESA.y, look: () => SH4_SHAFT.x + 12})];   // where level 3 left them

// the guide arrow (game/guide.js): the stone, the socket, the conch, in turn (the same objects while they stand)
const SH4_G = {stone: {x: 110, y: SH4_F - 24}, socket: {x: SH4_K[0].x, y: SH4_F - 24}, conch: {x: SH4_CONCH.x, y: SH4_CONCH.y - 24}};

// ── THE AIR (HOMEBOUND's, game/level4.js there, rebuilt): 25 seconds a breath. It drains while his head is under the
// water; it fills where his head is out (a dome) or in the vent's bubbles, and that place is remembered. Under a
// quarter, the helmet's chirp (faster under a tenth); the heartbeat races. At nothing he blacks out, and wakes at the
// last air he breathed, the world as he left it (a stone he carried lies where he fell). The first time it runs
// low, Jelly reaches for his helmet and draws back: she can't, not yet (breath is the Deep Run's)
const SH4_AIR_SECS = 25, SH4_FILL = 0.02, SH4_VENT_FILL = 0.014;
const headInAir = () => P.y + 7 < SH4_W;
function newAir(){ return {o2: 1, out: 0, beep: 0, low: false, reach: null, check: {x: SH4_DOMES[1].x0 + 46, y: SH4_W + 12}}; }
function updateAir(L){
  const A = L.air;
  if(A.out > 0) return;                                       // (blacked out: the held frames run it, airTick)
  let fill = 0;
  if(headInAir()) fill = SH4_FILL; else if(inVent()) fill = SH4_VENT_FILL;
  if(fill){ A.o2 = Math.min(1, A.o2 + fill); A.beep = 0;
    if(P.grnd) A.check = {x: P.x, y: P.y + P.h}; }
  else A.o2 -= 1 / (SH4_AIR_SECS * 60);
  if(A.o2 < 0.25 && !fill && ++A.beep >= (A.o2 < 0.1 ? 24 : 48)){ A.beep = 0; SND.sfx('o2'); }
  if(A.o2 < 0.3 && !A.low){ A.low = true; A.reach = {t: 0}; showToast('LOW ON AIR! FIND THE LIGHT', 160); }
  if(A.reach && ++A.reach.t > 90) A.reach = null;
  if(A.o2 <= 0){ A.o2 = 0; A.out = 1; A.reach = null; TL('reset', 'blackout'); SND.sfx('drop');
    if(P.carry){ const s = P.carry; s.held = false; P.carry = null; s.vx = 0; s.vy = 0; s.x = P.x + 1; s.y = P.y + P.h - 9; } }
  if(frame % (fill ? 40 : 14) === 0 && !headInAir()) burst(P.x + 5 + P.dir * 3, P.y + 4, '#c8f4ff', 1);   // his bubbles
}
function airTick(L){                                          // blacked out: fade, wake at the last air, fade back
  const A = L.air; if(!A.out) return;
  A.out++; P.vx = 0;
  if(A.out === 70){ P.x = A.check.x; P.y = A.check.y - P.h; P.vy = 0; P.grnd = true; A.o2 = 1;
    camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); }
  if(A.out >= 130) A.out = 0;
}
function drawAirReach(L){                                     // her tentacle towards his helmet, trembling, and back
  const R = L.air.reach; if(!R) return;
  const t = R.t, k = t < 30 ? ease(t / 30) * 0.85 : t < 55 ? 0.85 + Math.sin(t * 0.8) * 0.04 : 0.85 * (1 - ease((t - 55) / 35));
  if(k > 0.02) drawTentacle(P.x + 5 + P.dir * 2, P.y + 2, k, 4);
}
function drawAirHUD(L){                                       // the bar, HOMEBOUND's, top left
  const A = L.air, x = 26, y = 6, w = 80, lo = A.o2 < 0.25, fl = lo && (frame >> 3) & 1;
  ctx.fillStyle = 'rgba(4,8,18,0.75)'; ctx.fillRect(x - 22, y - 1, w + 26, 8);
  px('AIR', x - 20, y, lo ? (fl ? '#ff5a4a' : '#ffb0a0') : '#8adfff');
  ctx.fillStyle = '#0a1a2a'; ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = lo ? (fl ? '#ff3a2a' : '#c84a3a') : '#4ac8ff'; ctx.fillRect(x, y, Math.round(w * A.o2), 5);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y, Math.round(w * A.o2), 1);
  if(A.out > 0){ const a = A.out < 60 ? A.out / 60 : A.out < 80 ? 1 : Math.max(0, (130 - A.out) / 50);
    ctx.fillStyle = `rgba(0,0,0,${a.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH);
    if(A.out > 20 && A.out < 80) pxc('YOU BLACK OUT...', 96, '#8adfff'); }
}

// ── 0 THE DARK: level 3 ends with him falling down the dry well into the dark. Here the fall ends: black at first, her
// glow; he plunges into the grotto's water, and the grotto fades up round him as he sinks onto the sand
const SH4_OPEN = {fade: [40, 170], settle: 30};
function openTick(L){
  const O = L.open; if(!O) return;
  const t = ++O.t;
  if(t === 1){ P.y = SH4_W - 120 - P.h; P.grnd = false; O.vy = 2.5; O.wet = false; O.down = 0; }   // (reset put him on the floor)
  const feet = P.y + P.h;
  if(!O.wet){ O.vy = Math.min(4, O.vy + 0.12); P.y += O.vy;                         // still falling, down the shaft
    if(P.y + P.h > SH4_W){ O.wet = true; O.vy = 1.4; SND.sfx('splash', 0.7, 0, 0.9); for(let k = 0; k < 10; k++) burst(P.x + 5, SH4_W, '#c8f4ff', 2); } }
  else if(feet < SH4_F){ O.vy = Math.max(0.35, O.vy * 0.97); P.y = Math.min(SH4_F - P.h, P.y + O.vy); }   // under: slowing, sinking
  P.grnd = P.y + P.h >= SH4_F; if(P.grnd) O.down++;
  P.x = SH4_SHAFT.x + 7 + (O.wet && !P.grnd ? Math.sin(t * 0.045) * 1.2 : 0); P.vx = 0; P.vy = 0; P.dir = 1;
  if(O.wet && t % 30 === 0) burst(P.x + 4, P.y + 2, '#c8f4ff', 1);
  camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, Math.round(P.y - VH * 0.5)));
  if(O.down >= SH4_OPEN.settle && t >= SH4_OPEN.fade[1]){ L.open = null; P.y = SH4_F - P.h; P.grnd = true; showToast('WHERE THE LIGHT FALLS THERE IS AIR', 220); }
}

// ── 3-6 THE CONCH, HER, OUT, HOME: the scenes (frames). The pit: held until he has control back (rel), then his
// choice. The grab: held, through the dark, to the spit. Home: held, on the plateau
const SH4_PIT = {grey: [14, 64], reach: 80, flee: [100, 150], rise: [150, 290], rel: 300, nudge: 660};
const SH4_GRAB = {lift: 22, shut: 44, dark: 50, spit: 200};
const SH4_HOME = {birds: 70, off: 90, take: [130, 160], flare: [165, 215], pack: [215, 255], lift: 300, end: 340};
const SH4_MOUTH = {x: SH4_CONCH.x - 6, rest: SH4_TONGUE.y + 16, deep: SH4.h + 60, w: 250};   // her mouth's top, middle
const onTongue = () => P.grnd && Math.abs(P.y + P.h - SH4_TONGUE.y) < 1.5 && P.x + P.w > SH4_TONGUE.x;
const nearConch = () => onTongue() && Math.abs(P.x + P.w / 2 - SH4_CONCH.x) < 14;
function pitTick(L){                                          // held part of the pit (and the mouth's motion after)
  const Q = L.pit; if(!Q) return;
  const t = ++Q.t;
  if(t < SH4_PIT.rel){ P.vx = 0; P.dir = P.x + P.w / 2 < SH4_CONCH.x ? 1 : -1;
    if(t === SH4_PIT.grey[0]) SND.sfx('hum', 0.4, kitPan(P.x), 0.6, 0.5);
    JELLY.grey = t >= SH4_PIT.grey[0] && t < SH4_PIT.grey[1];
    if(t === SH4_PIT.grey[1]) SND.sfx('chime', 0.9, kitPan(P.x), 0.6);
    if(t === SH4_PIT.flee[0]) SND.sfx('splash', 1.3, 0.6, 0.6);
    if(t === SH4_PIT.rise[0]) SND.sfx('rumble', 0.5, 0, 0.5);
    const want = t < SH4_PIT.reach ? P.y - VH * 0.5 : P.y - 40;   // the camera sinks past him: he at the top, the dark below
    camY = Math.max(0, Math.min(CAM_MAXY, Math.round(camY + (want - camY) * 0.05)));
    camX = Math.max(0, Math.min(WW - VW, Math.round(SH4_CONCH.x - VW / 2))); }
  const away = !onTongue() && t >= SH4_PIT.rel;               // he stepped back: she sinks into the black; back, she rises
  const rest = SH4_MOUTH.rest + (Math.sin(t * 0.04) * 1.5);
  if(t < SH4_PIT.rise[0]) Q.mY = SH4_MOUTH.deep;
  else if(t < SH4_PIT.rise[1]) Q.mY = SH4_MOUTH.deep - (SH4_MOUTH.deep - SH4_MOUTH.rest) * ease((t - SH4_PIT.rise[0]) / (SH4_PIT.rise[1] - SH4_PIT.rise[0]));
  else if(away) Q.mY = Math.min(SH4_MOUTH.deep, Q.mY + 1.6);
  else Q.mY = Math.max(rest, Q.mY - 2);
  if(t === SH4_PIT.nudge && !L.grab) showToast(TOUCH ? 'TAP DOWN TO TAKE IT' : 'DOWN TO TAKE IT', 200);
}
function grabTick(L){
  const G = L.grab; if(!G) return;
  const t = ++G.t, Q = L.pit;
  P.vx = 0;
  if(t < SH4_GRAB.lift) return;
  if(t === SH4_GRAB.lift){ SND.sfx('grind', 0.5, kitPan(P.x), 0.6); }
  if(t < SH4_GRAB.shut){ Q.mY -= (Q.mY - (P.y - 30)) * 0.18; return; }   // she surges up round him
  if(t === SH4_GRAB.shut){ SND.sfx('land', 0.5, 0, 0.9); SND.sfx('splash', 0.6, 0, 0.8); }
  if(t === SH4_GRAB.dark) SND.conchAir(1, true);
  if(t > SH4_GRAB.dark && t % 40 === 0) SND.sfx('rumble', 0.6, 0, 0.35);
  if(t >= SH4_GRAB.spit){                                     // ptoo: up the well, out into the sky
    L.grab = null; L.pit = null; L.fly = {t: 0};
    P.x = SH4_SHAFT.x + 7; P.y = SH4_MESA.y + 10 - P.h; P.vx = 0.7; P.vy = -13; P.grnd = false; P.dir = 1;
    P.leaveB = SH4_MESA.y - 70; P.chute = false; P.fold = 0; L.noChute = false;
    SND.sfx('splash', 1.4, 0, 0.9); SND.sfx('drop', 0.6);
    for(let k = 0; k < 16; k++) burst(SH4_SHAFT.x + 12, SH4_MESA.y, '#c8f4ff', 2);
    camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, Math.round(P.y - VH * 0.5)));
  }
}
function flyUpdate(L){                                        // in the sky with the conch: she opens; he steers down
  const F = L.fly; if(!F) return;
  F.t++;
  if(!L.lid && P.y + P.h < SH4_MESA.y - 4){ L.lid = {x: SH4_SHAFT.x, y: SH4_MESA.y, w: SH4_SHAFT.w, h: 4, t: 'g'}; SH4.colliders.push(L.lid); }
  if(P.chute && !F.open){ F.open = true; SND.setSong('shallows'); }   // the Shallows' own song, bright, for the first time since the landing
  if(P.grnd && (Math.abs(P.y + P.h - SH4_PT) < 1.5 || Math.abs(P.y + P.h - SH4_MESA.y) < 1.5)){ L.fly = null; L.home = {t: 0, x: P.x, y: P.y + P.h}; P.vx = 0; P.runT = 0; }
}
// home: every bird comes down round his feet; Jelly floats off his back, takes the conch, flares, puts it in his pack
const SH4_BIRDS = () => [...SH4_WATCHERS, ...SH4_RIM];
function homeTick(L){
  const H = L.home; if(!H) return;
  const t = ++H.t; P.vx = 0; if(JELLY.thrill > 0) JELLY.thrill--;
  if(t === 1){ H.from = SH4_BIRDS().map(W => ({x: W.x, y: W.y})); SH4_BIRDS().forEach(W => W.gone = true); SND.sfx('call', 1, 0, 0.7); }
  if(t === 40) SND.sfx('call2', 1.1, 0.3, 0.6);
  if(t === SH4_HOME.off){ JELLY.away = true; SND.sfx('chute', 1.3, 0, 0.5); }
  if(t === SH4_HOME.take[1]) SND.sfx('glint', 1.0, 0, 0.6);
  if(t === SH4_HOME.flare[0]){ SND.sfx('chime', 1.2, 0, 0.8); SND.sfx('glint', 1.5, 0, 0.5); }
  if(t === SH4_HOME.pack[1]){ JELLY.away = false; JELLY.thrill = 30; L.packed = true; SND.sfx('egg', 0.8, 0, 0.6); }
  if(t === SH4_HOME.lift) SND.sfx('call', 1.2, 0, 0.6);
  if(t >= SH4_HOME.end && !gameover){ gameover = true; win = true; overAt = frame; }
}
function sh4BirdAt(L, i){                                     // bird i, coming down to his feet, and lifting off at the last
  const H = L.home, t = H.t, f = H.from[i], n = H.from.length;
  const spot = {x: H.x + 5 + [-34, -24, -14, 18, 28, 38][i % 6], y: H.y};
  const k0 = i * 7;
  if(t >= SH4_HOME.lift + i * 4){ const u = t - SH4_HOME.lift - i * 4; return {x: spot.x + u * 1.2 * (i & 1 ? 1 : -1), y: spot.y - 6 - u * 1.4 - u * u * 0.01, fly: true}; }
  if(t < k0) return {...f, sit: true, face: f.x < H.x};
  const u = Math.min(1, (t - k0) / (SH4_HOME.birds - 20));
  if(u >= 1) return {...spot, sit: true, face: spot.x < H.x + 5};
  return {...sh2Bez({x: f.x, y: f.y - 8}, {x: (f.x + spot.x) / 2, y: Math.min(f.y, spot.y) - 40}, {x: spot.x, y: spot.y - 8}, ease(u)), fly: true, left: spot.x < f.x};
}
function sh4JellyAt(L){                                       // where she floats, off his back (home)
  const H = L.home, t = H.t, bx = P.x + 5, by = P.y + 2;
  if(t < SH4_HOME.off) return {x: bx - P.dir * 4, y: by + 6, k: 0};
  if(t < SH4_HOME.pack[0]){ const u = ease((t - SH4_HOME.off) / 30); return {x: bx - P.dir * 4 * (1 - u) + Math.sin(t * 0.05) * 2 * u, y: by + 6 - 26 * u, k: u}; }
  const u = ease((t - SH4_HOME.pack[0]) / (SH4_HOME.pack[1] - SH4_HOME.pack[0]));
  return {x: bx - P.dir * 4 * u, y: by - 20 + 26 * u, k: 1 - u};
}
function sh4ConchAt(L){                                       // where the conch is: in his hands, rising to her, into the pack
  if(L.packed) return null;
  const hand = {x: P.x + P.w / 2 + P.dir * 6, y: P.y + 12};
  const H = L.home; if(!H || H.t < SH4_HOME.take[0]) return hand;
  const J = sh4JellyAt(L), at = {x: J.x, y: J.y + 14};
  if(H.t < SH4_HOME.take[1]){ const u = ease((H.t - SH4_HOME.take[0]) / (SH4_HOME.take[1] - SH4_HOME.take[0])); return {x: hand.x + (at.x - hand.x) * u, y: hand.y + (at.y - hand.y) * u}; }
  return at;
}

// ── HER (blockout): the Even Bigger Fish, the big fish's mother, rising snout up out of the dark: a pale mouth as wide
// as the screen, teeth round its rim, the same down-turned salmon lips, an eye. Shapes only: the art comes later
function drawMother(mY, shut){
  const M = SH4_MOUTH, cx = M.x, hw = M.w / 2, top = Math.round(mY);
  if(top > camY + VH + 4) return;
  const gape = 70 * (1 - shut);                               // how far open (shutting: the V closes)
  ctx.fillStyle = '#b8b4a8';                                  // her head and body, going down into the black
  ctx.fillRect(cx - hw, top + 18, M.w, SH4.h - top);
  ctx.fillStyle = '#d8d2c4'; ctx.fillRect(cx - hw + 10, top + 18, 8, SH4.h - top);   // lit down one side
  ctx.fillStyle = '#8e8a80'; ctx.fillRect(cx + hw - 14, top + 18, 14, SH4.h - top);
  for(let i = 0; i < 26; i++){ const bx = cx - hw + 20 + (i * 37) % (M.w - 40), by = top + 40 + (i * 53) % 160;   // barnacles
    ctx.fillStyle = '#efe8d8'; ctx.fillRect(bx, by, 3, 2); ctx.fillStyle = '#5e5a52'; ctx.fillRect(bx + 1, by + 1, 1, 1); }
  ctx.fillStyle = '#1a0810';                                  // the mouth: open upward, down into her throat (shutting: it narrows)
  const mw = (hw - 12) * (1 - shut * 0.9);
  ctx.beginPath(); ctx.moveTo(cx - mw, top + 18); ctx.lineTo(cx + mw, top + 18); ctx.lineTo(cx + mw * 0.3, top + 18 + gape * 1.6); ctx.lineTo(cx - mw * 0.3, top + 18 + gape * 1.6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a1a2a'; ctx.fillRect(Math.round(cx - mw * 0.35), Math.round(top + 18 + gape * 1.2), Math.round(mw * 0.7), 6);   // her tongue, deep down
  ctx.fillStyle = '#d8686a';                                  // lips, salmon (her daughter's), down-turned at the corners
  ctx.fillRect(cx - hw, top + 14, 14, 8); ctx.fillRect(cx + hw - 14, top + 14, 14, 8);
  ctx.fillRect(cx - hw + 6, top + 22, 6, 6); ctx.fillRect(cx + hw - 12, top + 22, 6, 6);
  ctx.fillStyle = '#f4f0dc';                                  // teeth round the rim
  for(let x = cx - hw + 16; x < cx + hw - 16; x += 9){ ctx.fillRect(x, top + 10, 3, 8); ctx.fillRect(x + 1, top + 6, 1, 4); }
  ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - hw + 22, top + 60, 14, 12);   // the eye: one, heavy-lidded, pale
  ctx.fillStyle = '#0a0e1c'; ctx.fillRect(cx - hw + 28, top + 64, 5, 5);
  ctx.fillStyle = '#8e8a80'; ctx.fillRect(cx - hw + 20, top + 56, 18, 6);
}
function drawFleeing(x, y){                                   // the big fish, bolting past beneath him, eyes wide
  const img = bigFishArt({eye: 'wide', mouth: 'open', tail: (frame >> 1) & 3, fin: (frame >> 2) & 1, squash: -1});
  ctx.save(); ctx.translate(Math.round(x) + 56 + BF_OX, Math.round(y) - BF_OY); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); ctx.restore();
}

// ── drawing (blockout): the cavern's black, the vent, the beam, the dark round him
SH4.waterLook.back = (cx, cy) => {                           // under the shelf: the dark, thickening downwards (behind the rock)
  const y0 = SH4_F + SH4_SHELF - cy, x0 = 1300 - cx, gr = ctx.createLinearGradient(0, y0, 0, y0 + 70);
  gr.addColorStop(0, 'rgba(2,6,12,0.55)'); gr.addColorStop(1, 'rgba(2,6,12,1)');
  ctx.fillStyle = gr; ctx.fillRect(x0, y0, 600, SH4.h - cy - y0);
};
function drawVent(){
  const S = SH4_VENT, on = S.on();
  drawSpoutMouth(S, on ? 0.8 : 0.1 + 0.2 * (0.5 + 0.5 * Math.sin(frame * 0.05)), false);
  const cx = S.x + S.w / 2, n = on ? 26 : 2;
  for(let i = 0; i < n; i++){ const u = ((frame * (on ? 0.9 : 0.4) + i * 31) % 50) / 50, y = S.base - 5 - u * (S.base - S.top - 4);
    const x = cx + Math.sin(frame * 0.07 + i * 1.9) * (on ? 7 : 1.5) * (0.3 + u);
    ctx.fillStyle = i % 3 ? 'rgba(220,250,255,0.75)' : 'rgba(150,230,255,0.55)'; ctx.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
  if(on) for(let x = S.x + 3; x < S.x + S.w - 3; x++) if((x + (frame >> 2)) % 3) plot(x, S.top + 1, 'rgba(230,252,255,0.6)');   // a skin of air under the roof
}
const SH4_DARK = document.createElement('canvas'); SH4_DARK.width = VW; SH4_DARK.height = VH;
function sh4Hole(g, x, y, r, a){ const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.55, `rgba(0,0,0,${a * 0.8})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
function sh4Beam(g, x, cx, cy, w, a){                         // a shaft of sun from a crack down to the floor
  const gr = g.createLinearGradient(0, SH4_R - cy, 0, SH4_F + 30 - cy); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x - cx - 2, SH4_DT - cy); g.lineTo(x - cx + 2, SH4_DT - cy);
  g.lineTo(x - cx + w, SH4_F + 30 - cy); g.lineTo(x - cx - w, SH4_F + 30 - cy); g.closePath(); g.fill(); }
function drawGrottoDark(L, cx, cy){
  const g = SH4_DARK.getContext('2d'), top = SH4_DT - 6 - cy;
  if(top >= VH) return;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, VW, VH);
  g.fillStyle = 'rgba(2,10,20,0.84)'; g.fillRect(0, Math.max(0, top), VW, VH);
  g.globalCompositeOperation = 'destination-out';
  for(const d of SH4_DOMES){ sh4Beam(g, d.crack + 3, cx, cy, 34, 0.75); sh4Hole(g, (d.x0 + d.x1) / 2 - cx, SH4_W - 8 - cy, 60, 0.9); }
  sh4Beam(g, SH4_BEAM.x + 1, cx, cy, 14, 0.85);
  sh4Hole(g, SH4_SHAFT.x + 12 - cx, SH4_W - cy, 26, 0.6);
  if(sh4VentOn()) sh4Hole(g, SH4_VENT.x + 12 - cx, SH4_F - 20 - cy, 34, 0.6);
  sh4Hole(g, SH4_CONCH.x - cx, SH4_CONCH.y - 5 - cy, 16, 0.7);
  if(L.pit && !L.grab){ const k = Math.max(0, Math.min(1, (SH4_MOUTH.deep - L.pit.mY) / (SH4_MOUTH.deep - SH4_MOUTH.rest)));   // pale, out of the black
    if(k > 0) sh4Hole(g, SH4_MOUTH.x - cx, L.pit.mY + 40 - cy, 170, 0.6 * k); }
  const her = !JELLY.grey && !(L.air && L.air.out > 40);       // her glow round him (out, when she flickers)
  if(her && !L.home) sh4Hole(g, P.x + 5 - cx, P.y + 10 - cy, 50, 0.95);
  ctx.drawImage(SH4_DARK, 0, 0);
}

const PLAY_SH4 = {
  start(L){
    carryReset(SH4_CARRY); L.air = newAir(); L.open = {t: 0}; L.pit = null; L.grab = null; L.fly = null; L.home = null;
    L.packed = false; L.noScene = false; L.steps = {d: 6}; L.wrong = false; JELLY.grey = false; JELLY.away = false;
    L.noChute = true;                                         // (under the water she can't open; she does, at the end)
    if(L.lid){ const i = SH4.colliders.indexOf(L.lid); if(i >= 0) SH4.colliders.splice(i, 1); L.lid = null; }
    SH4_BIRDS().forEach(W => W.gone = false);
    SND.wellMood(true); SND.conchAir(1, false);
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return !!L.open || (L.air && L.air.out > 0) || (!!L.pit && L.pit.t < SH4_PIT.rel) || !!L.grab || !!L.home; },
  hidePlayer(){ const G = LEVEL.grab; return !!G && G.t >= SH4_GRAB.shut; },
  downTaken: () => carryTakesDown(SH4_CARRY) || (!!LEVEL.pit && nearConch()),
  guideNext(){ const L = LEVEL; if(L.pit || L.grab || L.fly || L.home) return null;
    SH4_G.stone.x = sh4Stone().x + 4;
    return sh4VentOn() ? SH4_G.conch : P.carry ? SH4_G.socket : SH4_G.stone; },
  tick(){
    const L = LEVEL;
    openTick(L); airTick(L); pitTick(L); grabTick(L); homeTick(L);
    if(L.air) SND.conchAir(L.air.o2, !!L.grab && L.grab.t >= SH4_GRAB.dark);
  },
  update(){
    const L = LEVEL;
    updateCarry(SH4_CARRY);
    if(!L.noScene && !L.pit && !L.fly && !L.home && onTongue()){ L.pit = {t: 0, mY: SH4_MOUTH.deep}; P.vx = 0; }
    if(!L.pit && !L.fly && !L.home && !(L.air && L.air.off)) updateAir(L);
    if(L.pit && !L.grab && L.pit.t >= SH4_PIT.rel){             // her waiting: his choice
      const d = !!(K['ArrowDown'] || K['KeyS'] || touchCrouch);
      if(d && !L.pit.prevD && nearConch()){ L.grab = {t: 0}; P.dir = P.x + P.w / 2 < SH4_CONCH.x ? 1 : -1; if(touchCrouch) setTouchCrouch(false); SND.sfx('glint', 1, kitPan(P.x), 0.6); }
      L.pit.prevD = d;
      if(!onTongue()){ if(!L.air.off) updateAir(L); } }        // (stepped back: the air runs again)
    // a mistake, read by the watcher over the start: off east into the dark with the vent dead and no stone
    if(!L.pit && !sh4VentOn()){ if(!P.carry && P.x > SH4_SHAFT.x + 60 && !L.wrong){ L.wrong = true; watcherReact(SH4_WATCHERS[1], 'no'); }
      if(headInAir()) L.wrong = false; }
    flyUpdate(L);
    kitSteps(L.steps, false);
  },
  camY(){ const Q = LEVEL.pit; return Q && Q.t >= SH4_PIT.reach && P.y + P.h > SH4_F - 30 ? P.y - 40 : P.y - VH * 0.55; },   // her waiting: he at the top, the dark below
  camX(){ const Q = LEVEL.pit; return Q && Q.t >= SH4_PIT.reach && P.x > 1460 ? SH4_CONCH.x - VW / 2 : P.x - VW / 2 + P.w / 2; },
  speed: () => (LEVEL.pit && LEVEL.pit.t >= SH4_PIT.rel && onTongue()) ? 0.6 : 1,
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy),
  drawWorld(){
    const L = LEVEL;
    const Q = L.pit, t = Q ? Q.t : 0;
    if(Q && t >= SH4_PIT.flee[0] && t < SH4_PIT.flee[1]){ const u = (t - SH4_PIT.flee[0]) / (SH4_PIT.flee[1] - SH4_PIT.flee[0]);
      drawFleeing(1880 - u * 640, SH4_F + 58 - Math.sin(u * Math.PI) * 10); }
    if(Q) drawMother(Q.mY, L.grab ? Math.max(0, Math.min(1, (L.grab.t - SH4_GRAB.lift) / (SH4_GRAB.shut - SH4_GRAB.lift))) : 0);
    drawVent();
    drawCarry(SH4_CARRY);
    for(const W of SH4_WATCHERS) drawWatcher(W);
    for(const W of SH4_RIM) drawWatcher(W);
    if(!L.grab || L.grab.t < SH4_GRAB.lift){ if(!L.home && !L.fly && !(L.grab)) drawConch(SH4_CONCH.x, SH4_CONCH.y); }
    if(L.home) SH4_BIRDS().forEach((W, i) => { const b = sh4BirdAt(L, i);
      visGlow(b.x, b.y - 8, 8, 0.12, JELLY_COL[1]);
      if(b.sit) drawBirdRows(BIRD_SIT, b.x - 6, b.y - 15, b.face); else drawBirdRows(birdFlap(frame + i * 3), b.x - 7, b.y - 6, b.left); });
  },
  drawWorldFront(){
    const L = LEVEL;
    if(P.carry) drawCarryStone(P.carry, SH4_CARRY);
    drawAirReach(L);
    const holding = (L.grab && L.grab.t >= SH4_GRAB.lift / 2) || L.fly || L.home;
    if(holding && !(L.grab && L.grab.t >= SH4_GRAB.shut)){ const c = sh4ConchAt(L); if(c) drawConch(c.x, c.y); }
    if(L.home && JELLY.away){ const J = sh4JellyAt(L), H = L.home, fl = H.t >= SH4_HOME.flare[0] && H.t < SH4_HOME.flare[1];
      const fk = fl ? Math.sin((H.t - SH4_HOME.flare[0]) / (SH4_HOME.flare[1] - SH4_HOME.flare[0]) * Math.PI) : 0;
      if(fk > 0) visGlow(J.x, J.y, 30 * fk + 10, 0.6 * fk, '#ffffff');
      visGlow(J.x, J.y, 14, 0.3, JELLY_COL[1]);
      drawCanopy(J.x, J.y - 6, 14 + 4 * fk, 7, 5, null);
      if(H.t >= SH4_HOME.take[0] - 20 && H.t < SH4_HOME.take[1]){ const u = Math.min(1, (H.t - SH4_HOME.take[0] + 20) / 20), c = {x: P.x + P.w / 2 + P.dir * 6, y: P.y + 8};   // her tentacle down to it
        line(J.x, J.y + 2, J.x + (c.x - J.x) * u, J.y + 2 + (c.y - J.y - 2) * u, JELLY_COL[0]); } }
  },
  drawLight(cx, cy){ drawGrottoDark(LEVEL, cx, cy); },
  drawHUD(){ const L = LEVEL; sh4Veil(L, camX, camY); if(L.air && !L.open && !L.pit && !L.grab && !L.fly && !L.home) drawAirHUD(L); },
};
function sh4Veil(L, cx, cy){                                  // drawn over the water (the HUD's turn): the black at the start, inside her
  { 
    if(L.open){ const [a, b] = SH4_OPEN.fade, k = 1 - Math.max(0, Math.min(1, (L.open.t - a) / (b - a)));   // up out of level 3's black
      ctx.fillStyle = `rgba(0,0,0,${(k * k * (3 - 2 * k)).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH);
      visGlow(P.x - cx + (P.dir > 0 ? 0 : 10), P.y - cy + 8, 12, 0.5 * Math.min(1, k * 1.5), JELLY_COL[1]); }
    const G = L.grab;
    if(G && G.t >= SH4_GRAB.shut){                            // inside her: the dark, her glow, bubbles streaming down (rising)
      const k = Math.min(1, (G.t - SH4_GRAB.shut) / 6);
      ctx.fillStyle = `rgba(0,0,0,${k.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH);
      visGlow(VW / 2, VH / 2, 14, 0.5, JELLY_COL[1]);
      drawCanopy(VW / 2, VH / 2 - 4, 8, 4, 3, null);
      for(let i = 0; i < 14; i++){ const u = ((G.t * 3 + i * 47) % 220) / 220; plot(VW / 2 - 40 + (i * 23) % 80, -10 + u * (VH + 20), 'rgba(160,230,255,0.5)'); } }
  }
}
SH4.play = PLAY_SH4;
// his poses: sinking in the opening (arms drifting up); holding the conch in both hands
defineAbility({id: 'sh4pose', pose: () => {
  if(LEVEL !== SH4) return null;
  const L = LEVEL;
  if(L.open) return !L.open.wet ? 'jump' : P.y + P.h < SH4_F ? 'sink' + ((L.open.t >> 5) & 1) : null;
  if((L.grab && L.grab.t >= SH4_GRAB.lift / 2) || (L.home && L.home.t < SH4_HOME.take[1]) || (L.fly && !P.chute)) return P.grnd ? 'c_idle' : 'c_jump';
  return null; }});

// the end of the area: the mural's ring of six, the conch lit yellow (the first colour back); the rest colourless,
// the sixth cracked. (The sonar map, when it exists, marks the Shallows completed here)
function drawConchEnd(t){
  ctx.fillStyle = 'rgba(2,10,14,0.9)'; ctx.fillRect(40, 30, VW - 80, 140);
  ctx.fillStyle = '#4ae0c4'; ctx.fillRect(40, 30, VW - 80, 1); ctx.fillRect(40, 169, VW - 80, 1);
  pxc('THE SHALLOWS', 40, '#ffd84a');
  const cx = VW / 2, cy = 98, R = 36;
  visGlow(cx, cy, 14, 0.25, JELLY_COL[1]); drawCanopy(cx, cy - 6, 14, 7, 5, null);
  for(let i = 0; i < 6; i++){ const a = -Math.PI / 2 + i * Math.PI / 3, x = Math.round(cx + Math.cos(a) * R), y = Math.round(cy + Math.sin(a) * R * 0.8);
    const lit = i === 0 && t > 30;
    ctx.fillStyle = lit ? '#ffd84a' : '#3a4448'; ctx.fillRect(x - 5, y - 5, 10, 10);
    ctx.fillStyle = '#02080c'; ctx.fillRect(x - 4, y - 4, 8, 8);
    if(i === 0) drawConch(x, y + 4);
    else if(i === 5){ ctx.fillStyle = '#2a3236'; ctx.fillRect(x - 3, y - 1, 3, 1); ctx.fillRect(x, y, 3, 1); ctx.fillRect(x - 1, y + 1, 2, 1); }   // cracked away
    else { ctx.fillStyle = '#4a5458'; ctx.fillRect(x - 2, y - 2, 4, 4); } }
  pxc('THE CONCH IS FOUND', 144, '#8affe8');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 156, '#6a7498');
}

// what the reach checker (tests/reach.js) should find. Air isn't in it (tests/conch.js times the breaths): this
// checks the shapes. Every place on the bottom is in reach, the plateau isn't (no swimming up the well), and he can't
// get under the shelf into the dark
SH4.reach = {
  prepare(L){ L.open = null; L.noScene = true; L.air.off = true; },
  goals: [{name: 'the west dome', x0: SH4_DOMES[0].x0 + 40, x1: SH4_DOMES[0].x1 - 40, y: SH4_W + 12},
          {name: 'the stone', x0: 90, x1: 130, y: SH4_F},
          {name: 'the start dome', x0: SH4_DOMES[1].x0 + 40, x1: SH4_DOMES[1].x1 - 40, y: SH4_W + 12},
          {name: 'the vent', x0: SH4_VENT.x, x1: SH4_VENT.x + SH4_VENT.w, y: SH4_F},
          {name: 'past the crawl', x0: 1420, x1: 1540, y: SH4_F},
          {name: 'the ground above', x0: 40, x1: 1900, y: SH4_PT},
          {name: 'the well\'s mouth', x0: SH4_MESA.x0, x1: SH4_MESA.x1, y: SH4_MESA.y},
          {name: 'the dark under the shelf', x0: 1310, x1: 1890, y: SH4.h - 8},
          {name: 'the tongue, by the conch', x0: SH4_TONGUE.x, x1: SH4_TONGUE.x + SH4_TONGUE.w, y: SH4_TONGUE.y}],   // (last: the way on)
  states: [
    {name: 'the bottom (no air in it)', set: () => {},
     expect: {'the west dome': true, 'the stone': true, 'the start dome': true, 'the vent': true, 'past the crawl': true,
              'the ground above': false, 'the well\'s mouth': false, 'the dark under the shelf': false, 'the tongue, by the conch': true}},
  ],
};
