// ═══ The Shallows, level 4: the conch (a blockout: the shapes and the play; the look comes later) ═══
// DESIGN.md, section 8, "Decided: level 4, the conch". Down here Jelly can light the way, and open one door: her
// chute won't open under water and breath is the Deep Run's. He walks the bottom (no swimming), so the only way out
// is her: the Even Bigger Fish. It all runs east, away from level 3: only the well's shaft has to match it.
//   0 THE FALL     mid-fall, in the black, down level 3's shaft (the same drawing: game/kit.js); her glow on the walls
//                  rushing past; the plunge into the pool at its foot; he lands, and rises
//   1 THE BOTTOM   a broad, low, flooded grotto under the low shore. Where light falls through the roof there is air:
//                  under the skylight the floor rises into a dome where his head is out of the water
//   2 THE PUZZLE   air you can plant. Two sealed domes (no skylight) over dead vents; one stone. Set it in a vent and
//                  the vent breathes, and fills its dome with air; take it out and the air stays, trapped. The second
//                  vent is too far for one breath from the last natural air: fill the first dome, take the stone on
//   3 THE DOOR     past the second vent, her door (one in every level): she opens it while he breathes. A crawl
//   4 THE CONCH    on a tongue of rock in a hole in the floor, in one beam of sun; black beneath. She flickers
//   5 HER          the camera sinks; the big fish bolts past beneath, fleeing; her mother's mouth rises and waits.
//                  He takes the conch (Down: the player's choice); step away and she sinks again
//   6 OUT          she swallows him; the dark, her glow, the heartbeat; she spits him up a blowhole on the low shore
//   7 HOME         Jelly opens; he steers down; the birds come to his feet; she puts the conch in his pack. He walks to
//                  the makers' board, the birds following; she reaches out, and the conch's picture lights
// Watchers: one at each skylight's rim, facing the next thing to change; they turn away from a mistake.

const SH4_PT = 300, SH4_W = 370, SH4_R = 388, SH4_F = 440;      // the low shore over the grotto, the waterline, the
                                                               // grotto's roof (its underside) and floor
const SH4_DT = SH4_W - 26;                                     // a dome's top
const SH4_CLIFF = 148;                                         // west of here level 3's plateau (its top far above:
                                                               // never seen); east, the low shore
const SH4 = newLevel(2640, 660, {x: 2600, y: SH4_PT});
LEVEL = SH4;
SH4.noExit = true;                                             // it ends at the board
SH4.water = SH4_W; SH4.bed = SH4_F;
SH4.waterLook = {deep: '#0e3c56', tint: 'rgba(40,140,180,0.26)', surf: ['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH4.dust = '#e0c070';
SH4.pace = {run: 0};                                           // (under water he never runs anyway; on the shore, the end)

// THE ROOF: the domes (air above the waterline), the shaft (level 3's well: the same width), the skylight's crack
// and two cracks too narrow to breathe at (beams). S: the well's foot, where he lands. N: under the skylight, a
// bird at its rim. P1, P2: sealed, each over a dead vent; their air is what he plants
const SH4_SHAFT = {x: 48, w: 24};
const SH4_DOMES = [
  {id: 'S', x0: 40, x1: 184},
  {id: 'N', x0: 440, x1: 568, crack: 500},
  {id: 'P1', x0: 820, x1: 980, sealed: 0},
  {id: 'P2', x0: 1440, x1: 1590, sealed: 1},
];
const SH4_BEAMS = [{x: 1200, w: 3}, {x: 1851, w: 3}];          // the middle bird's crack; the conch's
{ const top = x => x < SH4_CLIFF ? 0 : SH4_PT;
  const openTo = x => {                                        // how far up the roof is open over column x (null: closed)
    if(x >= SH4_SHAFT.x && x < SH4_SHAFT.x + SH4_SHAFT.w) return 0;
    for(const b of SH4_BEAMS) if(x >= b.x && x < b.x + b.w) return SH4_PT;
    for(const d of SH4_DOMES){ if(d.crack !== undefined && x >= d.crack && x < d.crack + 6) return SH4_PT; if(x >= d.x0 && x < d.x1) return SH4_DT; }
    return null; };
  let x0 = 0, cur = openTo(0) + '/' + top(0);
  for(let x = 1; x <= 2100; x++){ const k = x < 2100 ? openTo(x) + '/' + top(x) : 'end';
    if(k === cur) continue;
    const [o, t] = cur.split('/'), T = +t, O = o === 'null' ? null : +o;
    if(O === null) kitSolid(x0, T, x - x0, SH4_R - T, 'rock');
    else if(O > T) kitSolid(x0, T, x - x0, O - T, 'rock');
    x0 = x; cur = k; } }
kitSolid(0, SH4_R, 32, SH4.h - SH4_R, 'rock');                 // the grotto's west wall
kitSolid(2100, SH4_PT, 540, SH4.h - SH4_PT, 'rock');           // its east end: the low shore, solid, to the board
kitSolid(2604, SH4_PT - 120, 36, 120, 'rock');                 // and a cliff beyond the board, the level's end

// THE FLOOR: sand, the mounds up into the domes (head out of the water on top), boulders to hop
kitSolid(32, SH4_F, 1668, SH4.h - SH4_F, 'sand');
for(const m of [124, 504, 930, 1546]){
  kitSolid(m - 54, SH4_F - 28, 108, 28, 'rock');               // 28 up (from the floor he jumps 42; carrying, ~28)
  kitSolid(m - 32, SH4_W + 12, 64, SH4_F - 28 - SH4_W - 12, 'rock'); }   // and 30 more: feet 12 under the water, head out
kitSolid(300, SH4_F - 14, 18, 14, 'rock');                     // boulders (low enough to hop carrying)
kitSolid(700, SH4_F - 16, 20, 16, 'rock');
kitSolid(1110, SH4_F - 12, 22, 12, 'rock');
kitSolid(1320, SH4_F - 16, 18, 16, 'rock');
// past the door: a low roof to crawl under; then the floor thins to a shelf over the dark (the cavern beneath:
// never reachable, only seen); the hole, and the tongue of rock in it, with a gap at its tip narrower than he is
const SH4_DOOR = newAlienDoor({x: 1604, y: SH4_R, h: SH4_F - SH4_R});
SH4.solids.push(SH4_DOOR);
const SH4_CRAWL = {x: 1660, w: 48};
kitSolid(SH4_CRAWL.x, SH4_R, SH4_CRAWL.w, SH4_F - 20 - SH4_R, 'rock');   // 20 high under it: on hands and knees
const SH4_SHELF = 14;
kitSolid(1700, SH4_F, 80, SH4_SHELF, 'rock');
kitSolid(1780, SH4_F, 20, 34, 'rock');                         // the hole's west wall, down to the tongue
const SH4_TONGUE = {x: 1800, y: SH4_F + 24, w: 70};
kitSolid(SH4_TONGUE.x, SH4_TONGUE.y, SH4_TONGUE.w, 10, 'rock');
kitSolid(1878, SH4_F, 222, SH4_SHELF, 'rock');                 // (the gap: 1870 to 1878, 8px; he is 10)
kitSolid(1700, SH4.h - 8, 400, 8, 'rock');                     // the cavern's floor, far down (out of reach)
const SH4_CONCH = {x: 1854, y: SH4_TONGUE.y};                  // its foot, the middle; in the beam
const SH4_BLOW = {x: 2232, w: 20};                             // the blowhole she spits him up (drawn: the rock is solid)
const SH4_BOARD = {x: 2520, y: SH4_PT - 54, w: 74, h: 46};     // the makers' board, the area's end

// the back of the grotto (painted as back rock), the shaft's air above the water
SH4.backs = [{x: 32, y: SH4_DT, w: 2068, h: SH4_F + SH4_SHELF - SH4_DT}, {x: SH4_SHAFT.x, y: 0, w: SH4_SHAFT.w, h: SH4_DT}];
SH4.surfX = SH4_DOMES.filter(d => d.sealed === undefined).map(d => [d.x0, d.x1]);   // (the sealed domes draw their own)
SH4.art = {mass: true};
SH4.hides = [];
SH4.colliders = [...SH4.solids, ...SH4.plats];
SH4.spawn = {x: SH4_SHAFT.x + 7, y: SH4_F - STAND_H};
SH4.hints = [];

// THE VENTS, and the stone that wakes them: a carved mouth (level 3's spout) on the floor of each sealed dome,
// breathing bubbles while a stone sits in its socket. The bubbles fill the dome above (P.pk: 0 the water up to its top,
// 1 full of air down to the waterline), and the air stays when the stone is taken out. Standing in the bubbles he
// breathes, and it remembers him (where he wakes if he blacks out)
const SH4_K = [newSocket({x: 834, y: SH4_F}), newSocket({x: 1452, y: SH4_F})];
const SH4_VENTS = SH4_K.map((k, i) => ({x: k.x + 12, w: 24, base: SH4_F, top: SH4_DT, i, on: () => socketOn(SH4_CARRY, SH4_K[i])}));
const SH4_FILL_SECS = 5;
const SH4_CARRY = {
  stones: [newCarryStone({x: 340, y: SH4_F})],
  sockets: SH4_K, spouts: [],
  onSeat(k, ok){ if(ok){ const i = SH4_K.indexOf(k); SND.sfx('hum', 1.4, kitPan(SH4_VENTS[i].x), 0.5);
    if(i === 1) watcherReact(SH4_WATCHERS[1], 'yes'); } },
};
const sh4Stone = () => SH4_CARRY.stones[0];
const sh4Pocket = i => SH4_DOMES.find(d => d.sealed === i);
const sh4Full = (L, i) => L.pk[i] >= 1;
const inVent = v => v.on() && P.x + P.w > v.x + 5 && P.x < v.x + v.w - 5 && P.y + P.h > v.top;
// a dome's surface: the waterline under the skylight and the well; a sealed dome's from its top down as it fills
const sh4SurfY = (L, d) => d.sealed === undefined ? SH4_W : SH4_DT + L.pk[d.sealed] * (SH4_W - SH4_DT);

// THE WATCHERS: up on the shore, at the rim of each crack, looking down. Each faces the next thing to change: the
// stone, the first vent (and stays on it while its dome fills), the stone again, the second vent, the door, the conch
function sh4Next(){
  const L = LEVEL, s = sh4Stone(), inK = i => s.socket === SH4_K[i];
  if(SH4_VENTS[1].on()) return SH4_DOOR.h > 0 ? SH4_DOOR.x : SH4_CONCH.x;
  if(!sh4Full(L, 0)) return P.carry || inK(0) ? SH4_VENTS[0].x : s.x;
  return P.carry ? SH4_VENTS[1].x : s.x;
}
const SH4_WATCHERS = [
  newWatcher({x: SH4_DOMES[1].crack - 7, y: SH4_PT, look: sh4Next}),           // over the skylight
  newWatcher({x: SH4_BEAMS[0].x - 8, y: SH4_PT, look: sh4Next}),               // over the middle crack
  newWatcher({x: SH4_BEAMS[1].x - 8, y: SH4_PT, look: () => SH4_CONCH.x}),     // over the conch, looking down at it
];

// the guide arrow (game/guide.js): the stone, a socket, the door, the conch, in turn (the same objects while they stand)
const SH4_G = {stone: {x: 344, y: SH4_F - 24}, k0: {x: SH4_K[0].x, y: SH4_F - 24}, k1: {x: SH4_K[1].x, y: SH4_F - 24},
  door: {x: SH4_DOOR.x - 10, y: SH4_F - 24}, conch: {x: SH4_CONCH.x, y: SH4_CONCH.y - 24}};

// ── THE AIR (HOMEBOUND's, game/level4.js there, rebuilt): 25 seconds a breath. It drains while his head is under the
// water; it fills where he stands with his head out (a dome) or in a vent's bubbles, and that place is remembered.
// Under a quarter, the helmet's chirp (faster under a tenth); the heartbeat races. At nothing he blacks out, and wakes
// at the last air he breathed, the world as he left it, except a stone in his hands: it goes back to where he took it
// (so a try that fails starts over clean, never crept forward a blackout at a time). The first time it runs low,
// Jelly reaches for his helmet and draws back: she can't, not yet (breath is the Deep Run's)
const SH4_AIR_SECS = 25, SH4_FILL = 0.02, SH4_VENT_FILL = 0.014;
const sh4DomeAt = x => SH4_DOMES.find(d => x >= d.x0 && x < d.x1);
function headInAir(L){                                          // standing, with his head above this dome's water
  const d = sh4DomeAt(P.x + P.w / 2); return !!d && P.grnd && P.y + 7 < sh4SurfY(L, d); }
function newAir(){ return {o2: 1, out: 0, beep: 0, low: false, reach: null, check: {x: 117, y: SH4_W + 12}}; }
function updateAir(L){
  const A = L.air;
  if(A.out > 0) return;                                       // (blacked out: the held frames run it, airTick)
  let fill = 0;
  if(headInAir(L)) fill = SH4_FILL; else if(SH4_VENTS.some(inVent)) fill = SH4_VENT_FILL;
  if(fill){ A.o2 = Math.min(1, A.o2 + fill); A.beep = 0;
    if(P.grnd) A.check = {x: P.x, y: P.y + P.h}; }
  else A.o2 -= 1 / (SH4_AIR_SECS * 60);
  if(A.o2 < 0.25 && !fill && ++A.beep >= (A.o2 < 0.1 ? 24 : 48)){ A.beep = 0; SND.sfx('o2'); }
  if(A.o2 < 0.3 && !A.low){ A.low = true; A.reach = {t: 0}; showToast('LOW ON AIR!', 160); }
  if(A.reach && ++A.reach.t > 90) A.reach = null;
  if(A.o2 <= 0){ A.o2 = 0; A.out = 1; A.reach = null; TL('reset', 'blackout'); SND.sfx('drop');
    if(P.carry){ const s = P.carry; s.held = false; P.carry = null; sh4StoneBack(s); } }
  if(frame % (fill ? 40 : 14) === 0 && !headInAir(L)) burst(P.x + 5 + P.dir * 3, P.y + 4, '#c8f4ff', 1);   // his bubbles
}
function sh4StoneBack(s){                                     // back where he took it: its vent, or the sand
  const o = s.from || {x: s.home.x, y: s.home.y}; s.vx = 0; s.vy = 0;
  if(o.k){ o.k.stone = s; s.socket = o.k; s.x = o.k.x - 4; s.y = o.k.y - 9; } else { s.x = o.x - 4; s.y = o.y - 9; }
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

// the pockets: a vent breathing fills its dome. Taking the stone out of the first before its dome is full is the
// mistake the birds turn away from (the air stays, half a dome: not enough to breathe)
function updatePockets(L){
  SH4_VENTS.forEach((v, i) => { if(!v.on() || L.pk[i] >= 1) return;
    L.pk[i] = Math.min(1, L.pk[i] + 1 / (SH4_FILL_SECS * 60));
    if(L.pk[i] >= 1){ SND.sfx('chime', 1.3, kitPan(v.x), 0.6); if(i === 0) watcherReact(SH4_WATCHERS[0], 'yes'); } });
}
// where the stone was before he lifted it (so a blackout can put it back), and the mistake
function sh4Lifted(L, before){
  const s = sh4Stone();
  if(P.carry === s && !before.held){ s.from = before.k ? {k: before.k} : {x: before.x + 4, y: before.y + 9};
    if(before.k === SH4_K[0] && !sh4Full(L, 0)){ watcherReact(SH4_WATCHERS[0], 'no'); watcherReact(SH4_WATCHERS[1], 'no'); } }
}

// ── 0 THE FALL: level 3 ends with him falling down the dry well into the dark. Here it goes on: black, the walls in her
// glow rushing up past him, the rings; then the pool at the well's foot, the plunge, the grotto fading up round him as
// he sinks to the sand. He lands crouched, and rises (the Two Towers' opening: heroism after a fall)
const SH4_OPEN = {fade: 90, crouch: 34, settle: 70};
function openTick(L){
  const O = L.open; if(!O) return;
  const t = ++O.t;
  if(t === 1){ P.y = 0; P.grnd = false; O.vy = 4; O.wet = 0; O.down = 0; }   // (reset put him on the floor)
  if(!O.wet){ O.vy = Math.min(6, O.vy + 0.08); P.y += O.vy;                        // still falling, down the shaft
    if(P.y + P.h > SH4_W){ O.wet = 1; O.vy = 1.8; SND.sfx('splash', 0.7, 0, 0.9); for(let k = 0; k < 12; k++) burst(P.x + 5, SH4_W, '#c8f4ff', 2); } }
  else { O.wet++;
    if(P.y + P.h < SH4_F){ O.vy = Math.max(0.4, O.vy * 0.97); P.y = Math.min(SH4_F - P.h, P.y + O.vy); } }   // under: slowing, sinking
  P.grnd = P.y + P.h >= SH4_F; if(P.grnd){ if(!O.down) SND.sfx('land', 0.8, 0, 0.6); O.down++; }
  P.x = SH4_SHAFT.x + 7 + (O.wet && !P.grnd ? Math.sin(t * 0.045) * 1.2 : 0); P.vx = 0; P.vy = 0; P.dir = 1;
  if(O.wet && t % 30 === 0) burst(P.x + 4, P.y + 2, '#c8f4ff', 1);
  camX = Math.max(0, Math.min(WW - VW, Math.round(SH4_SHAFT.x + 12 - VW / 2))); camY = Math.max(0, Math.min(CAM_MAXY, Math.round(P.y - VH * 0.5)));
  if(O.down >= SH4_OPEN.settle && O.wet >= SH4_OPEN.fade){ L.open = null; P.y = SH4_F - P.h; P.grnd = true; showToast('WHERE THE LIGHT FALLS THERE IS AIR', 220); }
}

// ── 4-7 THE CONCH, HER, OUT, HOME: the scenes (frames). The pit: held until he has control back (rel), then his
// choice. The grab: held, through the dark, to the spit. Home: held, on the shore; then he walks; the board: held
const SH4_PIT = {grey: [14, 64], reach: 80, flee: [100, 150], rise: [150, 290], rel: 300, nudge: 900};
const SH4_GRAB = {lift: 22, shut: 44, dark: 50, spit: 200};
const SH4_HOME = {birds: 70, off: 90, take: [130, 160], flare: [165, 215], pack: [215, 255], end: 280};
const SH4_END = {reach: [16, 50], lit: 56, ping: 100, end: 230};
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
  if(t >= SH4_GRAB.spit){                                     // ptoo: up the blowhole, out into the sky
    L.grab = null; L.pit = null; L.fly = {t: 0};
    P.x = SH4_BLOW.x + (SH4_BLOW.w - P.w) / 2; P.y = SH4_PT - P.h; P.vx = 0.7; P.vy = -13; P.grnd = false; P.dir = 1;
    P.leaveB = SH4_PT - 70; P.chute = false; P.fold = 0; L.noChute = false;
    SND.sfx('splash', 1.4, 0, 0.9); SND.sfx('drop', 0.6);
    for(let k = 0; k < 16; k++) burst(SH4_BLOW.x + 10, SH4_PT, '#c8f4ff', 2);
    camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, Math.round(P.y - VH * 0.5)));
  }
}
function flyUpdate(L){                                        // in the sky with the conch: she opens; he steers down
  const F = L.fly; if(!F) return;
  F.t++;
  if(P.chute && !F.open){ F.open = true; SND.setSong('shallows'); }   // the Shallows' own song, bright, for the first time since the landing
  if(P.grnd && Math.abs(P.y + P.h - SH4_PT) < 1.5){ L.fly = null; L.home = {t: 0, x: P.x, y: P.y + P.h}; P.vx = 0; P.runT = 0; }
}
// home: the birds come down round his feet; Jelly floats off his back, takes the conch, flares, puts it in his pack.
// Then he goes on, and they follow him: hopping after, behind him, never in his way
function homeTick(L){
  const H = L.home; if(!H) return;
  const t = ++H.t; P.vx = 0; if(JELLY.thrill > 0) JELLY.thrill--;
  if(t === 1){ H.from = SH4_WATCHERS.map(W => ({x: W.x, y: W.y})); SH4_WATCHERS.forEach(W => W.gone = true); SND.sfx('call', 1, 0, 0.7); }
  if(t === 40) SND.sfx('call2', 1.1, 0.3, 0.6);
  if(t === SH4_HOME.off){ JELLY.away = true; SND.sfx('chute', 1.3, 0, 0.5); }
  if(t === SH4_HOME.take[1]) SND.sfx('glint', 1.0, 0, 0.6);
  if(t === SH4_HOME.flare[0]){ SND.sfx('chime', 1.2, 0, 0.8); SND.sfx('glint', 1.5, 0, 0.5); }
  if(t === SH4_HOME.pack[1]){ JELLY.away = false; JELLY.thrill = 30; L.packed = true; SND.sfx('egg', 0.8, 0, 0.6); }
  if(t >= SH4_HOME.end){ L.follow = SH4_WATCHERS.map((W, i) => { const b = sh4BirdAt(L, i); return {x: b.x, y: b.y, face: b.face}; }); L.home = null; }
}
function sh4BirdAt(L, i){                                     // bird i, coming down to his feet
  const H = L.home, t = H.t, f = H.from[i];
  const spot = {x: H.x + 5 + [-26, -14, 18][i], y: H.y};
  const k0 = i * 7;
  if(t < k0) return {...f, sit: true, face: f.x < H.x};
  const u = Math.min(1, (t - k0) / (SH4_HOME.birds - 20));
  if(u >= 1) return {...spot, sit: true, face: spot.x < H.x + 5};
  return {...sh2Bez({x: f.x, y: f.y - 8}, {x: (f.x + spot.x) / 2, y: Math.min(f.y, spot.y) - 40}, {x: spot.x, y: spot.y - 8}, ease(u)), fly: true, left: spot.x < f.x};
}
function followTick(L){                                       // they keep behind him as he walks, hopping (flying past him if they must)
  const B = L.follow; if(!B) return;
  const moving = Math.abs(P.vx) > 0.1, cx = P.x + P.w / 2;
  B.forEach((b, i) => {
    if(moving) b.tx = cx - P.dir * (16 + 11 * i);
    if(b.tx === undefined) return;
    const d = b.tx - b.x, far = Math.abs(d) > 14 || Math.abs(b.x - cx) < 6;
    b.x += Math.sign(d) * Math.min(Math.abs(d), far ? 1.8 : 1.1); b.fly = Math.abs(d) > 1 && far; b.hop = Math.abs(d) > 1;
    b.face = Math.abs(d) > 1 ? d < 0 : b.x < cx;
    b.y = SH4_PT - (b.fly ? 10 : b.hop ? Math.abs(Math.sin(frame * 0.3 + i)) * 3 : 0); });
}
const atBoard = () => P.grnd && Math.abs(P.y + P.h - SH4_PT) < 1.5 && P.x + P.w > SH4_BOARD.x - 6;
function endTick(L){                                          // at the board: she reaches out; the conch's picture lights
  const E = L.board; if(!E) return;
  const t = ++E.t; P.vx = 0; P.dir = 1;
  if(t === SH4_END.reach[1]) SND.sfx('hum', 1, kitPan(SH4_BOARD.x), 0.7);
  if(t === SH4_END.lit){ SND.sfx('glint', 1, kitPan(SH4_BOARD.x), 0.8); SND.sfx('chime', 1.2, 0, 0.6); }
  if(t === SH4_END.ping){ L.ping = 1; SND.sfx('ping'); }
  if(L.ping > 0) L.ping++;
  if(t >= SH4_END.end && !gameover){ gameover = true; win = true; overAt = frame; }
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

// ── drawing (blockout): the shaft, the cavern's black, the vents, the pockets, the beams, the dark round him, the board
let SH4_SHAFT_IMG = null;
function drawShaft(){                                         // level 3's well, its deep part (game/kit.js), down to the dome
  const S = SH4_SHAFT;
  if(camY > SH4_DT) return;
  ctx.drawImage(SH4_SHAFT_IMG || (SH4_SHAFT_IMG = makersShaftImg(S.w, SH4_DT, false)), S.x, 0);
  drawShaftRings(S.x, S.w, 0, SH4_DT, 40, 0.12);
}
SH4.waterLook.back = (cx, cy) => {                           // under the shelf: the dark, thickening downwards (behind the rock)
  const y0 = SH4_F + SH4_SHELF - cy, x0 = 1700 - cx, gr = ctx.createLinearGradient(0, y0, 0, y0 + 70);
  gr.addColorStop(0, 'rgba(2,6,12,0.55)'); gr.addColorStop(1, 'rgba(2,6,12,1)');
  ctx.fillStyle = gr; ctx.fillRect(x0, y0, 400, SH4.h - cy - y0);
};
SH4.waterLook.front = (cx, cy) => {                          // the sealed domes: the water in them down to their air
  const L = LEVEL, W = waterLook();
  for(const d of SH4_DOMES){ if(d.sealed === undefined) continue;
    const sy = Math.round(sh4SurfY(L, d)), x0 = d.x0 - cx, w = d.x1 - d.x0;
    if(x0 > VW || x0 + w < 0) continue;
    if(sy < SH4_W){ ctx.fillStyle = W.tint; ctx.fillRect(x0, sy + 1 - cy, w, SH4_W - sy); ctx.fillStyle = 'rgba(14,60,86,0.45)'; ctx.fillRect(x0, sy + 1 - cy, w, SH4_W - sy); }
    if(sy <= SH4_DT + 1) continue;                            // (no air yet: water to the top)
    for(let x = 0; x < w; x++){ const s = Math.sin((x + d.x0) * 0.15 + frame * 0.05) + Math.sin((x + d.x0) * 0.07 - frame * 0.03);
      ctx.fillStyle = s > 1.2 ? W.surf[0] : s > 0.2 ? W.surf[1] : W.surf[2]; ctx.fillRect(x0 + x, sy - cy + (s > 1.4 ? -1 : 0), 1, 1); } }
};
function drawVent(L, v){
  const on = v.on(), d = sh4Pocket(v.i), top = Math.max(v.top, sh4SurfY(L, d));
  drawSpoutMouth(v, on ? 0.8 : 0.1 + 0.2 * (0.5 + 0.5 * Math.sin(frame * 0.05)), false);
  const cx = v.x + v.w / 2, n = on ? 26 : 2;
  for(let i = 0; i < n; i++){ const u = ((frame * (on ? 0.9 : 0.4) + i * 31) % 50) / 50, y = v.base - 5 - u * (v.base - top - 4);
    const x = cx + Math.sin(frame * 0.07 + i * 1.9) * (on ? 7 : 1.5) * (0.3 + u);
    ctx.fillStyle = i % 3 ? 'rgba(220,250,255,0.75)' : 'rgba(150,230,255,0.55)'; ctx.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
}
function drawBlowhole(){                                      // a cleft up through the shore (she spits him out of it)
  const B = SH4_BLOW;
  ctx.fillStyle = '#081016'; ctx.fillRect(B.x, SH4_PT, B.w, 90);
  ctx.fillStyle = '#16242c'; ctx.fillRect(B.x, SH4_PT, 2, 90); ctx.fillRect(B.x + B.w - 2, SH4_PT, 2, 90);
  ctx.fillStyle = '#4a4652'; ctx.fillRect(B.x - 3, SH4_PT - 1, 3, 2); ctx.fillRect(B.x + B.w, SH4_PT - 1, 3, 2);
}
// the makers' board: their carving of the six round a jellyfish, as at the landing. Lit by her touch: the jellyfish,
// then the conch, yellow, the first colour back; the rest pale stone; the sixth cracked away
function drawBoard(L){
  const M = SH4_BOARD, E = L.board, t = E ? E.t : 0, cx = M.x + M.w / 2, cy = M.y + M.h / 2;
  ctx.fillStyle = '#5e5a68'; ctx.fillRect(M.x - 4, M.y - 4, M.w + 8, M.h + 4 + (SH4_PT - M.y - M.h));   // the slab it is cut in
  ctx.fillStyle = '#3a3634'; ctx.fillRect(M.x - 2, M.y - 2, M.w + 4, M.h + 4);
  ctx.fillStyle = '#4e4844'; ctx.fillRect(M.x, M.y, M.w, M.h);
  const her = t >= SH4_END.reach[1], jc = c => her ? c : MURAL_STONE;
  ctx.fillStyle = jc(JELLY_COL[1]); for(let dx = -5; dx <= 5; dx++){ const hh = Math.round(4 * Math.sqrt(1 - (dx / 5.5) ** 2)); ctx.fillRect(cx + dx, cy - hh, 1, hh); }
  for(const dx of [-3, -1, 1, 3]) for(let k = 0; k < 6; k++) plot(cx + dx + Math.round(Math.sin(k + dx) * 0.6), cy + 1 + k, jc(JELLY_COL[0]));
  const lit = t >= SH4_END.lit, fl = lit && t < SH4_END.lit + 28 && ((t - SH4_END.lit) >> 2) & 1;
  [[-26, -12], [0, -16], [26, -12], [-26, 12], [0, 18], [26, 12]].forEach(([dx, dy], i) => {
    const c = i === 0 && lit && !fl ? MURAL_INGR[0] : null;
    drawMuralIcon(i, Math.round(cx + dx), Math.round(cy + dy), c ? c[0] : MURAL_EMPTY, c ? c[1] : MURAL_EMPTY);
    if(c) visGlow(cx + dx, cy + dy, 10, 0.25, '#ffd84a'); });
  if(her){ const k = Math.min(1, (t - SH4_END.reach[1]) / 30);
    ctx.fillStyle = `rgba(120,255,230,${(0.12 * k * (0.7 + 0.3 * Math.sin(frame * 0.1))).toFixed(2)})`; ctx.fillRect(M.x - 6, M.y - 6, M.w + 12, M.h + 12); }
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
  const N = SH4_DOMES[1]; sh4Beam(g, N.crack + 3, cx, cy, 34, 0.75); sh4Hole(g, (N.x0 + N.x1) / 2 - cx, SH4_W - 8 - cy, 60, 0.9);
  for(const b of SH4_BEAMS) sh4Beam(g, b.x + 1, cx, cy, 14, 0.85);
  sh4Hole(g, (SH4_DOMES[0].x0 + SH4_DOMES[0].x1) / 2 - 20 - cx, SH4_W - cy, 46, 0.5);    // the well's foot: a grey light down the shaft
  SH4_VENTS.forEach((v, i) => { const d = sh4Pocket(i), k = L.pk[i];                      // a vent breathing; the air it has planted
    if(v.on()) sh4Hole(g, v.x + 12 - cx, SH4_F - 20 - cy, 34, 0.6);
    if(k > 0) sh4Hole(g, (d.x0 + d.x1) / 2 - cx, sh4SurfY(L, d) - cy, 30 + 30 * k, 0.5 * k); });
  sh4Hole(g, SH4_CONCH.x - cx, SH4_CONCH.y - 5 - cy, 16, 0.7);
  if(L.pit && !L.grab){ const k = Math.max(0, Math.min(1, (SH4_MOUTH.deep - L.pit.mY) / (SH4_MOUTH.deep - SH4_MOUTH.rest)));   // pale, out of the black
    if(k > 0) sh4Hole(g, SH4_MOUTH.x - cx, L.pit.mY + 40 - cy, 170, 0.6 * k); }
  const her = !JELLY.grey && !(L.air && L.air.out > 40);       // her glow round him (out, when she flickers)
  if(her && !L.home && !L.follow && !L.board) sh4Hole(g, P.x + 5 - cx, P.y + 10 - cy, 50, 0.95);
  ctx.drawImage(SH4_DARK, 0, 0);
}

const PLAY_SH4 = {
  start(L){
    carryReset(SH4_CARRY); sh4Stone().from = null; alienDoorReset(SH4_DOOR);
    L.air = newAir(); L.pk = [0, 0]; L.open = {t: 0}; L.pit = null; L.grab = null; L.fly = null; L.home = null; L.follow = null; L.board = null; L.ping = 0;
    L.packed = false; L.noScene = false; L.steps = {d: 6}; JELLY.grey = false; JELLY.away = false;
    L.noChute = true;                                         // (under the water she can't open; she does, at the end)
    SH4_WATCHERS.forEach(W => { W.gone = false; W.react = null; });
    SND.wellMood(true); SND.conchAir(1, false);
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return !!L.open || (L.air && L.air.out > 0) || (!!L.pit && L.pit.t < SH4_PIT.rel) || !!L.grab || !!L.home || !!L.board || (SH4_DOOR.reach > 0 && SH4_DOOR.reach < 1); },
  hidePlayer(){ const G = LEVEL.grab; return !!G && G.t >= SH4_GRAB.shut; },
  downTaken: () => carryTakesDown(SH4_CARRY) || (!!LEVEL.pit && nearConch()),
  guideNext(){ const L = LEVEL; if(L.pit || L.grab || L.fly || L.home || L.follow || L.board) return null;
    const s = sh4Stone(); SH4_G.stone.x = s.x + 4;
    if(SH4_VENTS[1].on()) return SH4_DOOR.h > 0 ? SH4_G.door : SH4_G.conch;
    if(P.carry) return sh4Full(L, 0) ? SH4_G.k1 : SH4_G.k0;
    return s.socket === SH4_K[0] && !sh4Full(L, 0) ? SH4_G.k0 : SH4_G.stone; },
  tick(){
    const L = LEVEL;
    openTick(L); airTick(L); pitTick(L); grabTick(L); homeTick(L); endTick(L);
    updateAlienDoor(SH4_DOOR);                                // (she works it while he stands: held)
    if(L.air) SND.conchAir(L.air.o2, !!L.grab && L.grab.t >= SH4_GRAB.dark);
  },
  update(){
    const L = LEVEL, s = sh4Stone(), before = {held: s.held, k: s.socket, x: s.x, y: s.y};
    updateCarry(SH4_CARRY); sh4Lifted(L, before);
    updatePockets(L);
    if(!L.noScene && !L.pit && !L.fly && !L.home && !L.follow && onTongue()){ L.pit = {t: 0, mY: SH4_MOUTH.deep}; P.vx = 0; }
    if(!L.pit && !L.fly && !L.home && !L.follow && !(L.air && L.air.off)) updateAir(L);
    if(L.pit && !L.grab && L.pit.t >= SH4_PIT.rel){             // her waiting: his choice
      const d = !!(K['ArrowDown'] || K['KeyS'] || touchCrouch);
      if(d && !L.pit.prevD && nearConch()){ L.grab = {t: 0}; P.dir = P.x + P.w / 2 < SH4_CONCH.x ? 1 : -1; if(touchCrouch) setTouchCrouch(false); SND.sfx('glint', 1, kitPan(P.x), 0.6); }
      L.pit.prevD = d;
      if(!onTongue()){ if(!L.air.off) updateAir(L); } }        // (stepped back: the air runs again)
    flyUpdate(L); followTick(L);
    if(L.follow && !L.board && atBoard()){ L.board = {t: 0}; P.vx = 0; P.runT = 0; }
    kitSteps(L.steps, false);
  },
  camY(){ const Q = LEVEL.pit; return Q && Q.t >= SH4_PIT.reach && P.y + P.h > SH4_F - 30 ? P.y - 40 : P.y - VH * 0.55; },   // her waiting: he at the top, the dark below
  camX(){ const Q = LEVEL.pit; return Q && Q.t >= SH4_PIT.reach && P.x > 1700 ? SH4_CONCH.x - VW / 2 : P.x - VW / 2 + P.w / 2; },
  speed: () => (LEVEL.pit && LEVEL.pit.t >= SH4_PIT.rel && onTongue()) ? 0.6 : 1,
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy),
  drawWorld(){
    const L = LEVEL;
    drawShaft(); drawBlowhole(); drawBoard(L);
    const Q = L.pit, t = Q ? Q.t : 0;
    if(Q && t >= SH4_PIT.flee[0] && t < SH4_PIT.flee[1]){ const u = (t - SH4_PIT.flee[0]) / (SH4_PIT.flee[1] - SH4_PIT.flee[0]);
      drawFleeing(SH4_CONCH.x + 260 - u * 640, SH4_F + 58 - Math.sin(u * Math.PI) * 10); }
    if(Q) drawMother(Q.mY, L.grab ? Math.max(0, Math.min(1, (L.grab.t - SH4_GRAB.lift) / (SH4_GRAB.shut - SH4_GRAB.lift))) : 0);
    SH4_VENTS.forEach(v => drawVent(L, v));
    drawAlienDoor(SH4_DOOR);
    drawCarry(SH4_CARRY);
    for(const W of SH4_WATCHERS) drawWatcher(W);
    if(!L.grab && !L.fly && !L.home && !L.follow && !L.board) drawConch(SH4_CONCH.x, SH4_CONCH.y);
    if(L.home) SH4_WATCHERS.forEach((W, i) => { const b = sh4BirdAt(L, i);
      visGlow(b.x, b.y - 8, 8, 0.12, JELLY_COL[1]);
      if(b.sit) drawBirdRows(BIRD_SIT, b.x - 6, b.y - 15, b.face); else drawBirdRows(birdFlap(frame + i * 3), b.x - 7, b.y - 6, b.left); });
    if(L.follow) L.follow.forEach((b, i) => { visGlow(b.x, b.y - 8, 8, 0.12, JELLY_COL[1]);
      if(b.fly) drawBirdRows(birdFlap(frame + i * 3), b.x - 7, b.y - 6, b.face); else drawBirdRows(BIRD_SIT, b.x - 6, b.y - 15, b.face); });
  },
  drawWorldFront(){
    const L = LEVEL;
    if(P.carry) drawCarryStone(P.carry, SH4_CARRY);
    drawAirReach(L);
    drawAlienDoorReach(SH4_DOOR);
    const holding = (L.grab && L.grab.t >= SH4_GRAB.lift / 2) || L.fly || L.home;
    if(holding && !(L.grab && L.grab.t >= SH4_GRAB.shut)){ const c = sh4ConchAt(L); if(c) drawConch(c.x, c.y); }
    if(L.home && JELLY.away){ const J = sh4JellyAt(L), H = L.home, fl = H.t >= SH4_HOME.flare[0] && H.t < SH4_HOME.flare[1];
      const fk = fl ? Math.sin((H.t - SH4_HOME.flare[0]) / (SH4_HOME.flare[1] - SH4_HOME.flare[0]) * Math.PI) : 0;
      if(fk > 0) visGlow(J.x, J.y, 30 * fk + 10, 0.6 * fk, '#ffffff');
      visGlow(J.x, J.y, 14, 0.3, JELLY_COL[1]);
      drawCanopy(J.x, J.y - 6, 14 + 4 * fk, 7, 5, null);
      if(H.t >= SH4_HOME.take[0] - 20 && H.t < SH4_HOME.take[1]){ const u = Math.min(1, (H.t - SH4_HOME.take[0] + 20) / 20), c = {x: P.x + P.w / 2 + P.dir * 6, y: P.y + 8};   // her tentacle down to it
        line(J.x, J.y + 2, J.x + (c.x - J.x) * u, J.y + 2 + (c.y - J.y - 2) * u, JELLY_COL[0]); } }
    const E = L.board; if(E && E.t >= SH4_END.reach[0] && E.t < SH4_END.lit + 40){   // her reach to the board, to the jellyfish at its middle
      const u = Math.min(1, (E.t - SH4_END.reach[0]) / (SH4_END.reach[1] - SH4_END.reach[0]));
      drawTentacle(SH4_BOARD.x + SH4_BOARD.w / 2, SH4_BOARD.y + SH4_BOARD.h / 2, u); }
  },
  drawLight(cx, cy){ drawGrottoDark(LEVEL, cx, cy); },
  drawHUD(){ const L = LEVEL; sh4Veil(L, camX, camY); if(L.air && !L.open && !L.pit && !L.grab && !L.fly && !L.home && !L.follow && !L.board) drawAirHUD(L); },
  drawOverlay(){ const L = LEVEL; if(!(L.ping > 0)) return;     // the sonar's ping, rippling out from him (as at the landing)
    const sx = P.x + 5 - camX, sy = P.y + 8 - camY;
    for(const off of [0, 25, 50]){ const r = (L.ping - off) * 2.2; if(r <= 0 || r > 260) continue;
      ctx.strokeStyle = `rgba(120,255,200,${Math.max(0, 1 - r / 260).toFixed(2)})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(Math.round(sx), Math.round(sy), r, 0, 7); ctx.stroke(); } },
  endDelay: () => 40,
};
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
const SH4_VEIL = document.createElement('canvas'); SH4_VEIL.width = VW; SH4_VEIL.height = VH;
function sh4Veil(L, cx, cy){                                  // drawn over the water (the HUD's turn): the black of the fall, inside her
  const O = L.open;
  if(O){ const k = !O.wet ? 1 : 1 - ease(O.wet / SH4_OPEN.fade);                     // black, but her glow on the walls rushing past
    const g = SH4_VEIL.getContext('2d'), x = P.x + 5 - cx, y = P.y + 9 - cy;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, VW, VH);
    g.fillStyle = `rgba(0,0,0,${k.toFixed(3)})`; g.fillRect(0, 0, VW, VH);
    g.globalCompositeOperation = 'destination-out'; sh4Hole(g, x, y, 30, 0.85 * k);
    ctx.drawImage(SH4_VEIL, 0, 0);
    visGlow(x + (P.dir > 0 ? -5 : 5), y, 12, 0.45 * Math.min(1, k * 1.5), JELLY_COL[1]); }
  const G = L.grab;
  if(G && G.t >= SH4_GRAB.shut){                              // inside her: the dark, her glow, bubbles streaming down (rising)
    const k = Math.min(1, (G.t - SH4_GRAB.shut) / 6);
    ctx.fillStyle = `rgba(0,0,0,${k.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH);
    visGlow(VW / 2, VH / 2, 14, 0.5, JELLY_COL[1]);
    drawCanopy(VW / 2, VH / 2 - 4, 8, 4, 3, null);
    for(let i = 0; i < 14; i++){ const u = ((G.t * 3 + i * 47) % 220) / 220; plot(VW / 2 - 40 + (i * 23) % 80, -10 + u * (VH + 20), 'rgba(160,230,255,0.5)'); } }
}
SH4.play = PLAY_SH4;
// his poses: falling, arms up (as level 3 left him), sinking; landed, crouched a moment; holding the conch
defineAbility({id: 'sh4pose', pose: () => {
  if(LEVEL !== SH4) return null;
  const L = LEVEL, O = L.open;
  if(O) return !P.grnd ? 'sink' + ((O.t >> (O.wet ? 5 : 3)) & 1) : O.down < SH4_OPEN.crouch ? 'crouch0' : null;
  if((L.grab && L.grab.t >= SH4_GRAB.lift / 2) || (L.home && L.home.t < SH4_HOME.take[1]) || (L.fly && !P.chute)) return P.grnd ? 'c_idle' : 'c_jump';
  return null; }});

// the end card, after the board (the board is the area's end; this is only the way on)
function drawConchEnd(t){
  ctx.fillStyle = 'rgba(2,10,14,0.85)'; ctx.fillRect(60, 150, VW - 120, 34);
  pxc('THE SHALLOWS', 156, '#ffd84a');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 170, '#6a7498');
}

// what the reach checker (tests/reach.js) should find. Air isn't in it (tests/conch.js times the breaths): this
// checks the shapes. Every place on the bottom is in reach; past her door only once it is open; the shore above and
// the plateau never (no swimming up the well); and he can't get under the shelf into the dark
SH4.reach = {
  prepare(L){ L.open = null; L.noScene = true; L.air.off = true; },
  goals: [{name: 'the well\'s foot', x0: 92, x1: 156, y: SH4_W + 12},
          {name: 'the stone', x0: 330, x1: 350, y: SH4_F},
          {name: 'the skylight\'s dome', x0: 472, x1: 536, y: SH4_W + 12},
          {name: 'the first vent', x0: 846, x1: 870, y: SH4_F},
          {name: 'the first pocket', x0: 898, x1: 962, y: SH4_W + 12},
          {name: 'the second vent', x0: 1464, x1: 1488, y: SH4_F},
          {name: 'the second pocket', x0: 1514, x1: 1578, y: SH4_W + 12},
          {name: 'past the crawl', x0: 1712, x1: 1780, y: SH4_F},
          {name: 'the shore above', x0: SH4_CLIFF, x1: 2600, y: SH4_PT},
          {name: 'the plateau', x0: 0, x1: SH4_CLIFF, y: 0},
          {name: 'the dark under the shelf', x0: 1710, x1: 2090, y: SH4.h - 8},
          {name: 'the tongue, by the conch', x0: SH4_TONGUE.x, x1: SH4_TONGUE.x + SH4_TONGUE.w, y: SH4_TONGUE.y}],   // (last: the way on)
  states: [
    {name: 'the door shut', set: () => {},
     expect: {'the well\'s foot': true, 'the stone': true, 'the skylight\'s dome': true, 'the first vent': true, 'the first pocket': true,
              'the second vent': true, 'the second pocket': true, 'past the crawl': false, 'the shore above': false, 'the plateau': false,
              'the dark under the shelf': false, 'the tongue, by the conch': false}},
    {name: 'the door open', set(){ SH4_DOOR.h = 0; SH4_DOOR.reach = 1; },
     expect: {'the well\'s foot': true, 'the stone': true, 'the skylight\'s dome': true, 'the first vent': true, 'the first pocket': true,
              'the second vent': true, 'the second pocket': true, 'past the crawl': true, 'the shore above': false, 'the plateau': false,
              'the dark under the shelf': false, 'the tongue, by the conch': true}},
  ],
};
