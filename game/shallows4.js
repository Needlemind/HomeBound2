// ═══ The Shallows, level 4: the conch (the shapes and the play; how it looks: game/shallows4-art.js) ═══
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
//                  the makers' mural, the birds following; she reaches out, and the conch's picture lights
// Watchers: one at each skylight's rim, facing the next thing to change; they turn away from a mistake.

const SH4_PT = 300, SH4_W = 370, SH4_R = 388, SH4_F = 440;      // the low shore over the grotto, the waterline, the
                                                               // grotto's roof (its underside) and floor
const SH4_DT = SH4_W - 26;                                     // a dome's top
const SH4_CLIFF = 148;                                         // west of here level 3's plateau (its top far above:
                                                               // never seen); east, the low shore
const SH4 = newLevel(3400, 660, {x: 3360, y: SH4_PT});
LEVEL = SH4;
SH4.noExit = true;                                             // it ends in the sea, past the mural (the way on to the Reef)
SH4.water = SH4_W; SH4.bed = SH4_F;
SH4.waterLook = {deep: '#0e3c56', tint: 'rgba(40,140,180,0.14)', surf: ['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH4.dust = '#e0c070';
SH4.pace = {run: 0};                                           // (under water he never runs anyway; on the shore, the end)

// THE ROOF: the domes (air above the waterline), the shaft (level 3's well: the same width), the skylight's fissure
// and two too narrow to breathe at (beams). S: the well's foot, where he lands. N: under the skylight, a bird at its
// rim. P1, P2: sealed, each over a dead vent; their air is what he plants. The domes are vaults, worn round by the
// sea (flat-topped in the middle, curving down to the waterline at their ends and on into the roof); the fissures
// wander down through the rock, flaring at the lip and where they open into the grotto, never wide enough for him
const SH4_SHAFT = {x: 48, w: 24};
const SH4_DOMES = [
  {id: 'S', x0: 40, x1: 184},
  {id: 'N', x0: 440, x1: 568, crack: 500},
  {id: 'P1', x0: 820, x1: 980, sealed: 0},
  {id: 'P2', x0: 1440, x1: 1590, sealed: 1},
];
const SH4_CRACKS = [{c: 503, w: 3.1, sky: true}, {c: 1201.5, w: 1.5}, {c: 1852.5, w: 1.5}];   // the skylight; the middle bird's; the conch's
const SH4_VAULT_EDGE = 12;
function sh4Vault(x){                                          // the roof's underside over column x: a vault's, or the roof's
  for(const d of SH4_DOMES){ const mid = (d.x0 + d.x1) / 2, half = (d.x1 - d.x0) / 2, e = Math.abs(x + 0.5 - mid);
    if(e <= half){ const k = Math.max(0, (e / half - 0.6) / 0.4); return SH4_DT + Math.round(SH4_VAULT_EDGE * k * k / 2) * 2; }   // (never low enough at its ends
    if(e < half + 14 && x >= 32){ const k = (e - half) / 14; return SH4_DT + SH4_VAULT_EDGE + Math.round((SH4_R - SH4_DT - SH4_VAULT_EDGE) * Math.sqrt(k) / 2) * 2; } }   // to knock his head stepping off a mound)
  return SH4_R;
}
function sh4CrackAt(k, y){                                     // a fissure at row y: its middle and half-width
  const t = y - SH4_PT, bot = sh4Vault(Math.floor(k.c));
  const cx = k.c + Math.sin(t * 0.085 + k.c) * 2.2 + Math.sin(t * 0.23 + k.c * 0.3) * 0.8;
  const hw = k.w + (t < 4 ? (4 - t) * 0.4 : 0) + (bot - y < 14 ? (14 - (bot - y)) * (k.sky ? 0.45 : 0.25) : 0);
  return {cx, hw, bot};
}
{ const top = x => x < SH4_CLIFF ? 0 : SH4_PT;
  const column = x => {                                        // the solid runs of rock over column x, top to the roof's underside
    const t = top(x), v = sh4Vault(x);
    if(x >= SH4_SHAFT.x && x < SH4_SHAFT.x + SH4_SHAFT.w) return [];
    let runs = [[t, v]];
    for(const k of SH4_CRACKS){ const out = []; for(const [a, b] of runs){ let y0 = null;
        for(let y = a; y <= b; y++){ const C = y < b ? sh4CrackAt(k, y) : null, open = C && y >= SH4_PT && Math.abs(x + 0.5 - C.cx) < C.hw;
          if(!open && y < b){ if(y0 === null) y0 = y; } else if(y0 !== null){ out.push([y0, y]); y0 = null; } } }
      runs = out; }
    return runs.filter(([a, b]) => b > a); };
  let x0 = 0, cur = JSON.stringify(column(0));
  for(let x = 1; x <= 2100; x++){ const k = x < 2100 ? JSON.stringify(column(x)) : 'end';
    if(k === cur) continue;
    for(const [a, b] of JSON.parse(cur)) kitSolid(x0, a, x - x0, b - a, 'rock');
    x0 = x; cur = k; } }
kitSolid(0, SH4_R, 32, SH4.h - SH4_R, 'rock');                 // the grotto's west wall
const SH4_BLOW = {x: 2232, w: 24, floor: SH4_PT + 40};           // the blowhole she spits him up: the makers' work, like the well
kitSolid(2100, SH4_PT, SH4_BLOW.x - 2100, SH4.h - SH4_PT, 'rock');   // the grotto's east end: the low shore, to the mural
kitSolid(SH4_BLOW.x + SH4_BLOW.w, SH4_PT, 2790 - SH4_BLOW.x - SH4_BLOW.w, SH4.h - SH4_PT, 'rock');   // (on past the mural, to the beach)
kitSolid(SH4_BLOW.x, SH4_BLOW.floor, SH4_BLOW.w, SH4.h - SH4_BLOW.floor, 'rock');   // (its throat, under the dark)
// it breathes with the sea, a beat on and a beat off: step into it and it throws him up, and she opens (never a trap)
const SH4_SPOUT = newSpout({x: SH4_BLOW.x, w: SH4_BLOW.w, base: SH4_BLOW.floor, top: SH4_PT - 46, on: () => (frame % 300) < 150});
// and a crag west of the blowhole, sky-high: out of the well he can't wander back along the empty shore (the owner's).
// A sea stack, broad at its foot, stepping in as it rises (every step taller than his jump), ragged at its top
const SH4_WALL = {x: 2124, w: 40};
for(const [y0, y1, l, r] of [[SH4_PT - 72, SH4_PT, 2100, 2164], [SH4_PT - 140, SH4_PT - 72, 2110, 2158], [SH4_PT - 214, SH4_PT - 140, 2118, 2152],
  [SH4_PT - 262, SH4_PT - 214, 2126, 2148], [0, SH4_PT - 262, 2130, 2144]]) kitSolid(l, y0, r - l, y1 - y0, 'rock');

// ── 8 THE WAY ON (the owner's, 2026-12-10): past the mural the shore goes on, the sky clouding over (no rain), and a
// reef rises out of the sea ahead, sharp and angry, dark fish in its water. Once he is past it a wall rises behind him,
// a makers' door (as at level 2's start): Jelly tries it, drains grey, and gives up: there is no going back. The birds
// stay (they are the Shallows'): up on the wall, watching him go. Her colour comes back as he walks on, down the beach
// into the sea; as he wades in it fades, and the area ends. (The Reef is under the water: its first level opens with
// the surface at the top of the screen.) Kept quick (2026-12-10): the wall close behind the mural, the sky turning
// fast, the fade starting as he wades in (he walks on into it), the Shallows' song cut dead at the slam
const SH4_REEF = {x: 2790, end: 3400, bed: 474, wade: 6, sunk: 10};   // the beach's top; the level's end; the sea bed; how deep
                                                               // his feet go before it starts to fade; how far the coral sits sunk in the bed
// the makers' stair down into the sea (the owner's, 2026-12-10: steps, built, not sand): cut stone, a riser of 12 and
// a tread of 24 (each step a drop he walks off), from the shore's edge down to the sea bed
const SH4_STAIR = {rise: 12, tread: 24};
const SH4_BEACH = [];                                          // [x, w, top]: the steps
for(let x = SH4_REEF.x, top = SH4_PT + SH4_STAIR.rise; top < SH4_REEF.bed; top += SH4_STAIR.rise){ SH4_BEACH.push([x, SH4_STAIR.tread, top]); x += SH4_STAIR.tread; }
for(const [x, w, top] of SH4_BEACH) kitSolid(x, top, w, SH4.h - top, 'stone');
{ const [x, w] = SH4_BEACH[SH4_BEACH.length - 1]; kitSolid(x + w, SH4_REEF.bed, SH4_REEF.end - x - w, SH4.h - SH4_REEF.bed, 'sand'); }
const sh4BeachTop = x => { for(const [bx, w, top] of SH4_BEACH) if(x >= bx && x < bx + w) return top; return x < SH4_REEF.x ? SH4_PT : SH4_REEF.bed; };
// the wall: a makers' door (level 2's, 60 high) in the foot of a stone wall, between two posts, all rising out of the
// ground (a solid, 0 high until it rises)
const SH4_GATE = {x: 2626, y: SH4_PT, w: 32, h: 0, t: 'g', mat: 'door', H: 100};   // (taller than any jump: his reaches 67)
SH4.solids.push(SH4_GATE);
// it rises; he turns; she reaches back and strains at it (it shudders, she can't move it), drains grey, her tentacle
// hangs, and she draws it back. Frames from the moment he is past it; then his. Her colour comes back once he has
// walked on (colour px east of the wall)
const SH4_GATE_T = {rise: 8, look: [22, 150], reach: [34, 64], strain: [64, 98], grey: 102, droop: [102, 114], back: [138, 160], free: 166, colour: 64};

// THE FLOOR: sand, the mounds up into the domes (head out of the water on top), boulders to hop
kitSolid(32, SH4_F, 1668, SH4.h - SH4_F, 'sand');
// (the first, under the well's foot, stands well east of where he lands: room in front of him for his torch to sweep
// the water before it dies; its top kept clear of the vault's end, so he never knocks his head stepping off it)
const SH4_MOUNDS = [{m: 152, top: [122, 170]}, {m: 504}, {m: 930}, {m: 1546}];
for(const {m, top} of SH4_MOUNDS){
  kitSolid(m - 54, SH4_F - 28, 108, 28, 'rock');               // 28 up (from the floor he jumps 42; carrying, ~28)
  const [a, b] = top || [m - 32, m + 32];
  kitSolid(a, SH4_W + 12, b - a, SH4_F - 28 - SH4_W - 12, 'rock'); }   // and 30 more: feet 12 under the water, head out
const SH4_BOULDERS = [{x: 300, w: 18, h: 14}, {x: 700, w: 20, h: 16}, {x: 1110, w: 22, h: 12}, {x: 1320, w: 18, h: 16}];   // boulders (low enough
for(const b of SH4_BOULDERS) kitSolid(b.x, SH4_F - b.h, b.w, b.h, 'rock');                                                  // to hop carrying)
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
const SH4_MURAL = {x: 2514, y: SH4_PT - 62, w: 74, h: 46, x0: 2486};   // the mural, the area's end, in the makers' ruin (x0: its
                                                               // left upright, where he stops)

// the back of the grotto (painted as back rock), the shaft's air above the water
SH4.backs = [{x: 32, y: SH4_DT, w: 2068, h: SH4_F + SH4_SHELF - SH4_DT}, {x: SH4_SHAFT.x, y: 0, w: SH4_SHAFT.w, h: SH4_DT}];
SH4.surfX = SH4_DOMES.filter(d => d.sealed === undefined).map(d => [d.x0, d.x1]);   // (the sealed domes draw their own)
SH4.surfX.push([SH4_REEF.x, SH4_REEF.end]);                    // and the open sea, past the mural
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
  newWatcher({x: SH4_CRACKS[0].c - 12, y: SH4_PT, look: sh4Next}),             // over the skylight
  newWatcher({x: SH4_CRACKS[1].c - 9, y: SH4_PT, look: sh4Next}),              // over the middle crack
  newWatcher({x: SH4_CRACKS[2].c - 9, y: SH4_PT, look: () => SH4_CONCH.x}),    // over the conch, looking down at it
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
const SH4_OPEN = {fade: 90, crouch: 34, settle: 236};
// standing, before he has control (the owner's: take your time, it adds to the drama of the air): he looks round with
// his torch, right, then left, then right again; it fails, an ember, dead; a beat in her light, then it's his.
// Frames from landing (O.down)
const SH4_LOOK = {left: 80, right: 134, fail: 156, ember: 190, dead: 198};
function sh4LookDir(d){ return d >= SH4_LOOK.left && d < SH4_LOOK.right ? -1 : 1; }
// his head torch (HOMEBOUND's): on as he falls; the water gets into it: it stutters as he sinks, comes back, and as he
// stands it flickers and dies for good (the owner's: no torch in this game; the light is hers). 0..1, how bright
function sh4Torch(O){
  if(!O) return 0;
  if(!O.wet) return 1;
  const w = O.wet, d = O.down || 0;
  if(!d) return w < 5 ? 0 : w < 9 ? 1 : w < 13 ? 0 : w < 58 ? 0.85 : w < 62 ? 0 : 0.8;              // the splash: it stutters
  const K = SH4_LOOK;
  if(d < K.fail) return 0.75;                                                                      // looking round with it
  if(d < K.ember) return hash2(d >> 1, 9) < 0.45 ? 0 : 0.35 + hash2(d, 3) * 0.4;                   // flickering, failing
  if(d < K.dead) return 0.18;                                                                      // a last orange ember
  return 0;
}
function openTick(L){
  const O = L.open; if(!O) return;
  const t = ++O.t;
  { const k = sh4Torch(O); if(O.tk > 0 && k === 0){ const dead = (O.down || 0) >= SH4_LOOK.dead; SND.sfx('flick', dead ? 0.7 : 1.3 + Math.random() * 0.3, 0, dead ? 0.7 : 0.4);
      if(dead) for(let i = 0; i < 4; i++) burst(P.x + 5 + P.dir * 4, P.y + 4, '#c8f4ff', 1); }   // dead: a fizz of bubbles from it
    O.tk = k; }
  if(t === 1){ P.y = 0; P.grnd = false; O.vy = 4; O.wet = 0; O.down = 0; }   // (reset put him on the floor)
  if(!O.wet){ O.vy = Math.min(6, O.vy + 0.08); P.y += O.vy;                        // still falling, down the shaft
    if(P.y + P.h > SH4_W){ O.wet = 1; O.vy = 1.8; SND.sfx('splash', 0.7, 0, 0.9); for(let k = 0; k < 12; k++) burst(P.x + 5, SH4_W, '#c8f4ff', 2); } }
  else { O.wet++;
    if(P.y + P.h < SH4_F){ O.vy = Math.max(0.4, O.vy * 0.97); P.y = Math.min(SH4_F - P.h, P.y + O.vy); } }   // under: slowing, sinking
  P.grnd = P.y + P.h >= SH4_F; if(P.grnd){ if(!O.down) SND.sfx('land', 0.8, 0, 0.6); O.down++; }
  P.x = SH4_SHAFT.x + 7 + (O.wet && !P.grnd ? Math.sin(t * 0.045) * 1.2 : 0); P.vx = 0; P.vy = 0;
  { const dir = O.down ? sh4LookDir(O.down) : 1; if(dir !== P.dir && O.down) SND.sfx('flick', 0.5, 0, 0.12); P.dir = dir; }   // (a scuff as he turns)
  if(O.wet && t % 30 === 0) burst(P.x + 4, P.y + 2, '#c8f4ff', 1);
  camX = Math.max(0, Math.min(WW - VW, Math.round(SH4_SHAFT.x + 12 - VW / 2))); camY = Math.max(0, Math.min(CAM_MAXY, Math.round(P.y - VH * 0.5)));
  if(O.down >= SH4_OPEN.settle && O.wet >= SH4_OPEN.fade){ L.open = null; P.y = SH4_F - P.h; P.grnd = true; showToast('WHERE THE LIGHT FALLS THERE IS AIR', 220); }
}

// ── 4-7 THE CONCH, HER, OUT, HOME: the scenes (frames). The pit: held until he has control back (rel), then his
// choice. The grab: held, through the dark, to the spit. Home: held, on the shore; then he walks; the mural: held
const SH4_PIT = {see: 14, rel: 72, nudge: 900};
// the take (the owner's): he lifts it and holds it; quiet. The big fish darts in under him and stops, looking round in
// a panic, turning and turning; then zooms away. A beat: nothing (the player: "huh?"). Then she slams up through
// the rock he stands on, the jaws round him, and shuts
const SH4_GRAB = {lift: 22, fish: [64, 82, 146, 162], fade: [194, 222], burst: 232, shut: 246, dark: 252, whoosh: 344, spit: 408};
// (inside her, only Jelly: open wide round him in the dark, her bell as it is in the sky; then the whoosh, up the
// blowhole's shaft, the makers' walls rushing down past her as she folds tight; daylight; out)
// (fade, the owner's: after the big fish has gone and the player has had a moment to wonder, Jelly's light fades out,
// not grey, only her light: she knows; a breath of black; then the slam)
function sh4HerLight(L){ const G = L.grab; if(!G) return 1; const [a, b] = SH4_GRAB.fade;
  return G.t < a ? 1 : G.t >= b ? 0 : 1 - ease((G.t - a) / (b - a)); }
const SH4_FISH_TURNS = [94, 106, 114, 121, 127, 132, 137, 141];   // her looking round, quicker and quicker
function sh4FishAt(t){                                         // the big fish under him: {x (her middle), y, right (facing), pose}
  const [a, b, c, d] = SH4_GRAB.fish, x0 = SH4_CONCH.x + 4, y = SH4_F + 50;
  if(t < a || t >= d + 20) return null;
  if(t < b){ const u = (t - a) / (b - a); return {x: x0 + 230 * (1 - u) ** 2.2, y, right: false, eye: 'wide', fast: true}; }   // darting in, braking
  if(t < c){ const n = SH4_FISH_TURNS.filter(k => t >= k).length;   // stopped: looking round, trembling
    return {x: x0 + Math.sin(t * 1.7) * 0.8, y: y + Math.sin(t * 0.3) * 1.5, right: n % 2 === 1, eye: 'wide', look: true}; }
  const u = (t - c) / (d - c); return {x: x0 - 420 * u * u, y: y - 6 * u, right: false, eye: 'wide', fast: true};   // and off, flat out
}
const SH4_HOME = {birds: 70, off: 90, take: [130, 160], flare: [165, 215], pack: [215, 255], end: 280};
const SH4_END = {reach: [16, 50], lit: 56, ping: 100, coral: 180, end: 316};
// (coral, the owner's: once the sonar's rings have gone, the Reef's coral flashes into colour on the mural, holds,
// and drains back to stone: where next. The choreography is the mural's own, game/mural.js, the same for every area)
const SH4_MURAL_END = {light: 0, at: SH4_END.lit, hint: [1], hintAt: SH4_END.coral};
const SH4_MOUTH = {x: SH4_CONCH.x - 6, rest: SH4_TONGUE.y + 16, deep: SH4.h + 60, w: 250};   // her mouth's top, middle
const onTongue = () => P.grnd && Math.abs(P.y + P.h - SH4_TONGUE.y) < 1.5 && P.x + P.w > SH4_TONGUE.x;
const nearConch = () => onTongue() && Math.abs(P.x + P.w / 2 - SH4_CONCH.x) < 14;
function pitTick(L){                                          // held part of the pit (and the mouth's motion after)
  const Q = L.pit; if(!Q) return;
  const t = ++Q.t;
  if(t < SH4_PIT.rel){ P.vx = 0; P.dir = P.x + P.w / 2 < SH4_CONCH.x ? 1 : -1;
    if(t === SH4_PIT.see) SND.sfx('glint', 0.8, kitPan(SH4_CONCH.x), 0.5);   // he sees it: a glint (her light stays on: the owner's)
  }
  if(!L.grab || L.grab.t < SH4_GRAB.burst) Q.mY = SH4_MOUTH.deep;   // she is nowhere to be seen
  if(t === SH4_PIT.nudge && !L.grab) showToast(TOUCH ? 'TAP DOWN TO TAKE IT' : 'DOWN TO TAKE IT', 200);
}
function grabTick(L){
  const G = L.grab; if(!G) return;
  const t = ++G.t, Q = L.pit;
  P.vx = 0;
  JELLY.dim = t < SH4_GRAB.spit - 1 ? 1 - sh4HerLight(L) : 0;   // her light going, before the slam (back as he's spat out)
  if(t < SH4_GRAB.lift) return;
  const [fa, fb, fc] = SH4_GRAB.fish;
  if(t === fa) SND.sfx('splash', 1.5, 0.5, 0.55);                // she darts in
  if(t === fb) SND.sfx('drop', 1.6, 0, 0.35);
  if(SH4_FISH_TURNS.includes(t)) SND.sfx('glint', 1.8 + Math.random() * 0.3, 0, 0.18);   // little panicked turns
  if(t === SH4_GRAB.fade[0]) SND.sfx('hum', 0.3, 0, 0.35, 0.6);   // her light going: a low note sinking away
  if(t === fc){ SND.sfx('splash', 1.8, -0.5, 0.6); for(let k = 0; k < 10; k++) burst(SH4_CONCH.x + 4, SH4_F + 70, '#c8f4ff', 1); }   // and gone
  if(t === SH4_GRAB.burst){ SND.sfx('land', 0.4, 0, 1); SND.sfx('splash', 0.5, 0, 1); SND.sfx('grind', 0.3, 0, 0.9);
    Q.mY = SH4_TONGUE.y + 34;                                  // up through the rock: it shatters
    for(let k = 0; k < 46; k++) burst(SH4_TONGUE.x + Math.random() * SH4_TONGUE.w, SH4_TONGUE.y + Math.random() * 8, ['#2b4b4b', '#385a55', '#486c61', '#193035'][k % 4], 1); }
  if(t < SH4_GRAB.burst) return;
  if(t < SH4_GRAB.shut){ Q.mY -= (Q.mY - (P.y - 30)) * 0.32; return; }   // she surges up round him
  if(t === SH4_GRAB.shut){ SND.sfx('land', 0.5, 0, 0.9); SND.sfx('splash', 0.6, 0, 0.8); }
  if(t === SH4_GRAB.dark) SND.conchAir(1, true);
  if(t > SH4_GRAB.dark && t < SH4_GRAB.whoosh && t % 40 === 0) SND.sfx('rumble', 0.6, 0, 0.35);
  if(t === SH4_GRAB.whoosh){ SND.sfx('gurgle', 0.7, 0, 0.7); SND.sfx('wind', 0.6, 0, 0.5); }
  if(t === SH4_GRAB.whoosh + 30) SND.sfx('wind', 1.1, 0, 0.7);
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
  const t = ++H.t; P.vx = 0;
  if(P.fold > 0) P.fold--;                                       // her bell folds back onto his pack as he lands (held: the chute's own tick doesn't run)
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
// they stick with him, but each its own bird (the owner's: not magnets): the first keeps close and quick, the second
// lags and dawdles, the third hangs back and catches up in bigger rushes. Walking, they hop in bursts behind him, their
// places drifting; stopped, each potters: pecks, looks away, wanders a step or two (never out in front of him),
// flutters up. Always back to him
const SH4_FOLLOW = [{gap: 15, react: 3, run: 34, rest: 6, speed: 1.15},
                    {gap: 29, react: 15, run: 22, rest: 14, speed: 0.95},
                    {gap: 44, react: 28, run: 46, rest: 10, speed: 1.25}];
function followTick(L){
  const B = L.follow; if(!B) return;
  const moving = Math.abs(P.vx) > 0.1, cx = P.x + P.w / 2;
  if(moving) L.followDir = P.dir; const back = -(L.followDir || P.dir);   // (which side is behind him)
  B.forEach((b, i) => { const C = SH4_FOLLOW[i];
    if(L.gate && L.gate.t >= SH4_GATE_T.rise){                   // the wall up: they stay (the Shallows' birds), up on it, watching him go
      if(!b.perch) b.perch = {x0: b.x, y0: b.y, n: 0, x: SH4_GATE.x + 6 + i * 10, y: SH4_PT - SH4_GATE.H};
      const R = b.perch, u = Math.min(1, ++R.n / (34 + i * 9)); b.hop = false; b.peck = false; b.flut = false;
      if(u < 1){ const q = sh2Bez({x: R.x0, y: R.y0}, {x: (R.x0 + R.x) / 2, y: R.y - 40}, {x: R.x, y: R.y}, ease(u)); b.x = q.x; b.y = q.y; b.fly = true; b.face = R.x > R.x0; }
      else { b.x = R.x; b.y = R.y; b.fly = false; b.face = P.x + P.w / 2 > b.x; }
      return; }
    b.mv = moving ? (b.mv || 0) + 1 : 0; b.n = (b.n || 0) + 1;
    if(b.mv > C.react){ b.tx = cx + back * (C.gap + Math.sin(frame * 0.011 + i * 2.1) * 5); b.act = null; }   // after him, its place drifting
    if(L.muralDone && b.tx !== undefined) b.tx = Math.min(b.tx, SH4_GATE.x - 8 - i * 11);   // past the mural they go no further: the edge of their shore
    else if(!moving && b.tx !== undefined && Math.abs(b.tx - b.x) <= 1){                          // stopped and settled: its own business
      if(!b.act || b.n >= b.act.end){ const r = hash2(i * 31 + (b.k = (b.k || 0) + 1), 7), len = 40 + Math.floor(hash2(b.k, i + 3) * 90);
        const kind = r < 0.32 ? 'peck' : r < 0.55 ? 'look' : r < 0.8 ? 'wander' : r < 0.9 ? 'flutter' : 'sit';
        b.act = {kind, t0: b.n, end: b.n + (kind === 'flutter' ? 18 : len)};
        if(kind === 'wander'){ const dx = (hash2(b.k, i + 9) - 0.5) * 24;                       // a step or two, never out in front
          const off = Math.max(8, Math.min(60, C.gap + dx)); b.tx = cx + back * off; if(L.muralDone) b.tx = Math.min(b.tx, SH4_GATE.x - 8 - i * 11); } } }
    if(b.tx === undefined) return;
    const d = b.tx - b.x, far = Math.abs(d) > 20 || Math.abs(b.x - cx) < 6;
    const going = Math.abs(d) > 1 && (far || ((b.n + i * 13) % (C.run + C.rest)) < C.run);       // hops in bursts; a pause
    if(going) b.x += Math.sign(d) * Math.min(Math.abs(d), (far ? 1.9 : 1.1) * C.speed);
    b.fly = going && far; b.hop = going;
    const A = b.act, fl = A && A.kind === 'flutter';
    b.peck = A && A.kind === 'peck' && ((b.n - A.t0) % 22) < 6; b.flut = fl;
    b.face = going ? d > 0 : A && A.kind === 'look' ? b.x > cx : b.x < cx;   // (face: facing right) the way it hops; still, towards him (or away, looking round)
    b.y = SH4_PT - (b.fly ? 10 : fl ? Math.sin((b.n - A.t0) / 18 * Math.PI) * 9 : going ? Math.abs(Math.sin(frame * 0.3 + i)) * 3 : 0); });
}
const atMural = () => P.grnd && Math.abs(P.y + P.h - SH4_PT) < 1.5 && P.x + P.w > SH4_MURAL.x0 - 4;
function endTick(L){                                          // at the mural: she reaches out; the conch's picture lights
  const E = L.mural; if(!E) return;
  const t = ++E.t; P.vx = 0; P.dir = 1;
  if(t === SH4_END.reach[1]) SND.sfx('hum', 1, kitPan(SH4_MURAL.x), 0.7);
  muralEndSound(t, SH4_MURAL_END, kitPan(SH4_MURAL.x));
  if(t === SH4_END.lit) muralFind(0);                          // the conch: found (kept)
  if(t === SH4_END.ping){ L.ping = 1; SND.sfx('ping'); }
  if(L.ping > 0) L.ping++;
  if(t >= SH4_END.end){ L.mural = null; L.muralDone = true; L.ping = 0; }   // and he is free to go on, past it
}
// the wall rising behind him, and her trying it
function gateTick(L){
  const G = L.gate, D = SH4_GATE, T = SH4_GATE_T; if(!G) return;
  if(G.t >= T.free){                                           // his again: her colour back once he walks on
    if(JELLY.grey && P.x > D.x + D.w + T.colour){ JELLY.grey = false; SND.sfx('chime', 0.9, kitPan(P.x), 0.6); }
    return; }
  const t = ++G.t, px = kitPan(D.x); P.vx = 0;
  if(t === 1){ SND.sfx('grind', 0.5, px, 0.9); SND.sfx('rumble', 0.7, px, 0.5); }
  if(t <= T.rise) D.h = Math.round(D.H * t / T.rise);
  if(t === T.rise){ SND.sfx('land', 0.5, px, 1); SND.sfx('grind', 0.4, px, 0.7); SND.duck(1);   // the song cut dead: wind and sea
    for(let k = 0; k < 14; k++) burst(D.x + Math.random() * D.w, SH4_PT - 1, Math.random() < 0.5 ? '#8a7c6a' : '#c2b49c', 1); }
  P.dir = t >= T.look[0] && t < T.look[1] ? -1 : 1;           // he turns to look
  if(t === T.reach[1]) SND.sfx('hum', 0.8, px, 0.7);
  if(t >= T.strain[0] && t < T.strain[1]) D.h = D.H - ((t >> 1) & 1) - (t % 9 < 3 ? 2 : 0);   // she strains at it: it shudders, no more
  if(t === T.strain[1]){ D.h = D.H; SND.sfx('land', 0.7, px, 0.5); }
  if(t === T.grey){ JELLY.grey = true; SND.sfx('hum', 0.4, px, 0.5, 0.5); }   // and drains: a note that sags
  D.y = SH4_PT - D.h;
}
function sh4GateTent(t){                                       // her tentacle to it: how far out, and how it hangs (as level 2's)
  const T = SH4_GATE_T;
  if(t < T.reach[0]) return [0, 10];
  if(t < T.reach[1]) return [(t - T.reach[0]) / (T.reach[1] - T.reach[0]), 10];
  if(t < T.droop[0]) return [1, 10];
  if(t < T.droop[1]){ const u = (t - T.droop[0]) / (T.droop[1] - T.droop[0]); return [1 - 0.25 * u, 10 - 16 * u]; }
  if(t < T.back[0]) return [0.75, -6 + Math.sin(t * 0.08)];
  if(t < T.back[1]) return [0.75 * (1 - (t - T.back[0]) / (T.back[1] - T.back[0])), -6];
  return [0, 0];
}
// into the sea: wading in, he walks on by himself, and it fades as he goes
const SH4_SEA = {fade: 110, over: 120, ease: 70};
function seaTick(L){
  const S = L.sea; if(!S) return;
  S.t++; if(!gameover){ for(const k in K) K[k] = false; K.ArrowRight = true; }
  if(S.t >= SH4_SEA.over && !gameover){ gameover = true; win = true; overAt = frame; }
}

const PLAY_SH4 = {
  start(L){
    carryReset(SH4_CARRY); sh4Stone().from = null; alienDoorReset(SH4_DOOR);
    L.air = newAir(); L.pk = [0, 0]; L.open = {t: 0}; L.pit = null; L.grab = null; L.fly = null; L.home = null; L.follow = null; L.mural = null; L.ping = 0; L.muralDone = false; L.gate = null; L.sea = null; L.shake = 0;
    SH4_GATE.h = 0; SH4_GATE.y = SH4_PT; sh4ReefReset();
    L.packed = false; L.noScene = false; L.steps = {d: 6}; JELLY.grey = false; JELLY.away = false; JELLY.dim = 0;
    L.noChute = true;                                         // (under the water she can't open; she does, at the end)
    SH4_WATCHERS.forEach(W => { W.gone = false; W.react = null; });
    SND.wellMood(true); SND.conchAir(1, false); SND.duck(0); sh4LifeReset();
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return !!L.open || (L.air && L.air.out > 0) || (!!L.pit && L.pit.t < SH4_PIT.rel) || !!L.grab || !!L.home || !!L.mural || (SH4_DOOR.reach > 0 && SH4_DOOR.reach < 1) || (!!L.gate && L.gate.t < SH4_GATE_T.free); },
  hidePlayer(){ const G = LEVEL.grab; return !!G && G.t >= SH4_GRAB.shut; },
  preDraw(){ const Gt = LEVEL.gate;                            // the wall slamming up: a jolt
    if(Gt && Gt.t >= SH4_GATE_T.rise && Gt.t < SH4_GATE_T.rise + 12){ const a = 3 * (1 - (Gt.t - SH4_GATE_T.rise) / 12); ctx.translate(Math.round((Math.random() - 0.5) * 2 * a), Math.round((Math.random() - 0.5) * 2 * a)); return; }
    const G = LEVEL.grab; if(!G || G.t < SH4_GRAB.burst || G.t >= SH4_GRAB.shut + 10) return;   // her hitting: the screen shakes
    const a = 5 * Math.max(0, 1 - (G.t - SH4_GRAB.burst) / 24);
    ctx.translate(Math.round((Math.random() - 0.5) * 2 * a), Math.round((Math.random() - 0.5) * 2 * a)); },
  downTaken: () => carryTakesDown(SH4_CARRY) || (!!LEVEL.pit && nearConch()),
  guideNext(){ const L = LEVEL; if(L.pit || L.grab || L.fly || L.home || L.follow || L.mural) return null;
    const s = sh4Stone(); SH4_G.stone.x = s.x + 4;
    if(SH4_VENTS[1].on()) return SH4_DOOR.h > 0 ? SH4_G.door : SH4_G.conch;
    if(P.carry) return sh4Full(L, 0) ? SH4_G.k1 : SH4_G.k0;
    return s.socket === SH4_K[0] && !sh4Full(L, 0) ? SH4_G.k0 : SH4_G.stone; },
  tick(){
    const L = LEVEL;
    openTick(L); airTick(L); pitTick(L); grabTick(L); homeTick(L); endTick(L); gateTick(L); seaTick(L);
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
      if(!onTongue()){ if(!L.air.off) updateAir(L); } }        // (stepped off the tongue: the air runs again)
    if(!L.fly) updateSpout(SH4_SPOUT);                           // (not while he flies out of it: it would catch him)
    sh4LifeTick(); flyUpdate(L); followTick(L);
    if(L.follow && !L.mural && !L.muralDone && atMural()){ L.mural = {t: 0}; P.vx = 0; P.runT = 0; }
    if(L.muralDone && !L.gate && !L.noScene && P.grnd && P.x > SH4_GATE.x + SH4_GATE.w + 6 && L.follow.every(b => b.x < SH4_GATE.x - 2)){ L.gate = {t: 0}; P.vx = 0; P.runT = 0; }
    if(L.gate && L.gate.t >= SH4_GATE_T.free && !L.sea && P.x > SH4_REEF.x && P.y + P.h > SH4_W + SH4_REEF.wade) L.sea = {t: 0};
    sh4ReefTick();
    kitSteps(L.steps, false);
  },
  camY(){ const G = LEVEL.grab; return G && G.t >= SH4_GRAB.fish[0] - 20 ? P.y - VH * 0.4 : P.y - VH * 0.55; },   // (as it comes, the dark under him in view)
  camX(){ return LEVEL.pit && P.x > 1700 ? SH4_CONCH.x - VW / 2 : P.x - VW / 2 + P.w / 2; },
  speed: () => spoutSlows([SH4_SPOUT]) * (LEVEL.sea ? 1 + Math.max(0, 1 - LEVEL.sea.t / SH4_SEA.ease) : 1),   // (wading halves his pace: eased into, walking on, not a stall)
  drawBackground: (cx, cy) => { drawShallowsBackground(cx, cy); drawSh4Weather(cx, cy); },
  drawWorld(){
    const L = LEVEL;
    drawShaft(); drawBlowhole(); drawSh4Mural(L); drawWaterLife(L, false); drawSh4Reef(false); drawSh4Gate(L);
    const Q = L.pit, t = Q ? Q.t : 0;
    const gt = L.grab ? L.grab.t : 0;
    const fish = Q && L.grab ? sh4FishAt(gt) : null; if(fish) drawFleeing(fish);
    if(Q && gt >= SH4_GRAB.burst) drawMother(Q.mY, Math.max(0, Math.min(1, (gt - SH4_GRAB.burst - 8) / (SH4_GRAB.shut - SH4_GRAB.burst - 8))));
    SH4_VENTS.forEach(v => drawVent(L, v));
    drawSpout(SH4_SPOUT); drawBlowholeMouth();
    drawAlienDoor(SH4_DOOR);
    drawCarry(SH4_CARRY);
    for(const W of SH4_WATCHERS) drawWatcher(W);
    if(!L.grab && !L.fly && !L.home && !L.follow && !L.mural) drawConch(SH4_CONCH.x, SH4_CONCH.y);
    if(L.home) SH4_WATCHERS.forEach((W, i) => { const b = sh4BirdAt(L, i);
      visGlow(b.x, b.y - 8, 8, 0.12, JELLY_COL[1]);
      if(b.sit) drawBirdRows(BIRD_SIT, b.x - 6, b.y - 15, b.face); else drawBirdRows(birdFlap(frame + i * 3), b.x - 7, b.y - 6, b.left); });
    if(L.follow) L.follow.forEach((b, i) => { visGlow(b.x, b.y - 8, 8, 0.12, JELLY_COL[1]);
      if(b.fly || b.flut) drawBirdRows(birdFlap(frame + i * 3), b.x - 7, b.y - 6, !b.face); else drawBirdRows(b.peck ? BIRD_BLINK : BIRD_SIT, b.x - 6, b.y - 15 + (b.peck ? 2 : 0), b.face); });   // (pecking: head down)   // (the flying picture faces the other way)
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
    if(L.gate && L.gate.t < SH4_GATE_T.free){ const [k, arc] = sh4GateTent(L.gate.t); if(k > 0) drawTentacle(SH4_GATE.x + SH4_GATE.w - 4, SH4_PT - 30, k, arc); }
    const E = L.mural; if(E && E.t >= SH4_END.reach[0] && E.t < SH4_END.lit + 40){   // her reach to the mural, to the jellyfish at its middle
      const u = Math.min(1, (E.t - SH4_END.reach[0]) / (SH4_END.reach[1] - SH4_END.reach[0]));
      drawTentacle(SH4_MURAL.x + SH4_MURAL.w / 2, SH4_MURAL.y + SH4_MURAL.h / 2, u); }
  },
  drawFG(cx, cy){ drawWaterLife(LEVEL, true, cx, cy); drawSh4Reef(true); },
  drawLight(cx, cy){ drawGrottoDark(LEVEL, cx, cy); },
  drawGlow(cx, cy){ drawGrottoLight(LEVEL, cx, cy); },
  drawHUD(){ const L = LEVEL; sh4Veil(L, camX, camY);
    if(L.air && !L.open && !L.pit && !L.grab && !L.fly && !L.home && !L.follow && !L.mural) drawAirHUD(L); },
  drawOverlay(){ const L = LEVEL;
    if(L.sea){ ctx.fillStyle = `rgba(2,8,14,${Math.min(1, L.sea.t / SH4_SEA.fade).toFixed(2)})`; ctx.fillRect(0, 0, VW, VH); }   // wading in: the area ends (here, not drawHUD: that stops at gameover, and the black sprang back)
    if(!(L.ping > 0)) return;                                    // the sonar's ping, rippling out from him (as at the landing)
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
    const tk = sh4Torch(O); if(tk > 0) sh4TorchCut(g, cx, cy, tk * k);
    ctx.drawImage(SH4_VEIL, 0, 0);
    if(tk > 0) sh4TorchTint(cx, cy, tk);
    visGlow(x + (P.dir > 0 ? -5 : 5), y, 12, 0.45 * Math.min(1, k * 1.5), JELLY_COL[1]); }
  const G = L.grab;
  if(G && G.t >= SH4_GRAB.shut) drawSh4Inside(G.t);
}
SH4.play = PLAY_SH4;
// his poses: falling, arms up (as level 3 left him), sinking; landed, crouched a moment; holding the conch
defineAbility({id: 'sh4pose', pose: () => {
  if(LEVEL !== SH4) return null;
  const L = LEVEL, O = L.open;
  if(O) return !P.grnd ? 'sink' + ((O.t >> (O.wet ? 5 : 3)) & 1) : O.down < SH4_OPEN.crouch ? 'crouch0' : null;
  if((L.grab && L.grab.t >= SH4_GRAB.lift / 2) || (L.home && L.home.t < SH4_HOME.take[1]) || (L.fly && !P.chute)) return P.grnd ? 'c_idle' : 'c_jump';
  return null; }});

// the end card, after the mural (the mural is the area's end; this is only the way on)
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
