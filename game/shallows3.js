// ═══ The Shallows, level 3: the spouts (rebuilt around moving stones: the shapes and the play; the look comes later) ═══
// DESIGN.md, section 8. Short and tough: three beats, each adding one idea to the last, then the well. Built on
// one limit: carrying a stone, Jelly can't open the chute. The water carries the stone; she carries him.
//   1 THE LIFT     the bird flies over with the conch. The deep, and the big fish in it (she holds him down and
//                  shoves him back). A stone on the shore, a socket at the water's edge: set it and light runs out
//                  along the sea bed to a blowhole in the deep, which blows. The fish sulks. Up it to the shelf
//   2 UP WITH IT   the shelf: a socket, a spout to the ridge, no stone. The first stone has to stay (it keeps the
//                  spout blowing and the fish sulking); a second lies on the sea floor. Ride up holding it
//   3 THE THROAT   a floor, two stones. A socket by the throat, a crack too narrow for him whose thin jet lifts a
//                  stone up to the ledge; on the ledge a socket for the big spout up to the plateau. One pipe for
//                  both. He can't climb or glide carrying: send a stone up alone, glide after it, and take the
//                  first stone out. The second flicker is on that glide
//   4 THE WELL     on the plateau the bird drops the conch into a well; he jumps in after it
// Watchers: one per beat, facing the next thing to change, turning away from a mistake (DESIGN.md).
// Heights: everything sits 60px lower than the first blockout (the plateau needs sky above it); Y() adds it.

const Y = v => v + 60;
const SH3_BOTTOM = Y(440);                           // rock all the way down to here (the camera can see her bed past the vista's bars)
const SH3 = newLevel(1600, SH3_BOTTOM, {x: 1560, y: Y(100)});
LEVEL = SH3;
SH3.noExit = true;                                   // it ends when he jumps into the well
const SH3_WATER = Y(300), SH3_BED = Y(390);          // over his head: the sea floor 90px down
SH3.water = SH3_WATER; SH3.bed = SH3_BED;
SH3.waterX = [200, 544];
SH3.waterLook = {deep: '#2a7ab4', tint: 'rgba(50,150,200,0.40)', surf: ['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH3.dust = '#e0c070';

// 1 THE LIFT. The shore; steps down into the deep (and back up: the way home from the sea floor); the deep; the
// first spout against the shelf's wall
kitSolid(0, Y(260), 200, SH3_BOTTOM - Y(260), 'rock');           // the shore
kitSolid(200, Y(280), 30, SH3_BOTTOM - Y(280), 'stone');         // steps: 20, 36, 36 and 38 down (each climbable from below,
kitSolid(230, Y(316), 30, SH3_BOTTOM - Y(316), 'stone');          // on the sea floor he jumps 42)
kitSolid(260, Y(352), 30, SH3_BOTTOM - Y(352), 'stone');
kitSolid(290, SH3_BED, 254, SH3_BOTTOM - SH3_BED, 'sand');            // the sea floor
// 2 UP WITH IT. The shelf (only the first spout reaches it); the ridge (only the second)
const SH3_S = {x: 544, y: Y(180), w: 136};
kitSolid(SH3_S.x, SH3_S.y, SH3_S.w, SH3_BOTTOM - SH3_S.y, 'rock');
const SH3_R = {x: 680, y: Y(70), w: 140};
kitSolid(SH3_R.x, SH3_R.y, SH3_R.w, SH3_BOTTOM - SH3_R.y, 'rock');
// 3 THE THROAT. The floor; slabs up to the stack (60 up first: he can't climb it carrying, he jumps ~46 then);
// the throat, a crack 9px wide (a stone is 8, he is 10) down to a pit; the ledge; the plateau, a shelf over the
// ledge, and the rock beyond with the well in it
const SH3_F = {x: 820, y: Y(280), w: 410};
kitSolid(SH3_F.x, SH3_F.y, SH3_F.w, SH3_BOTTOM - SH3_F.y, 'rock');
plat(1000, Y(220), 40);                             // floating slabs (one-way, as in the landing), so the floor runs on
plat(1040, Y(165), 35);                             // under them: the first 60 up (carrying, he jumps ~46), then 55
const SH3_ST = {x: 1075, y: Y(125), w: 45};
plat(SH3_ST.x, SH3_ST.y, SH3_ST.w);                 // the stack (40 up): the glide to the ledge starts here
const SH3_CRACK = {x: 1230, w: 9, pit: Y(330)};
kitSolid(SH3_CRACK.x, SH3_CRACK.pit, SH3_CRACK.w, SH3_BOTTOM - SH3_CRACK.pit, 'rock');   // the throat's floor
const SH3_H = {x: 1239, y: Y(200), w: 101};
kitSolid(SH3_H.x, SH3_H.y, SH3_H.w, SH3_BOTTOM - SH3_H.y, 'rock');   // the ledge (80 over the floor: no jump reaches it)
const SH3_T = {x: 1180, y: Y(40)};
kitSolid(1180, SH3_T.y, 160, 50, 'rock');           // the plateau's near end, a shelf over the ledge
const SH3_WELL = {x: 1500, w: 24, y: SH3_T.y, water: SH3_T.y + 70};   // water in it, 70 down (far enough for her to open)
kitSolid(1340, SH3_T.y, 160, SH3_BOTTOM - SH3_T.y, 'rock');           // the plateau, to the well
kitSolid(1524, SH3_T.y, 76, SH3_BOTTOM - SH3_T.y, 'rock');            // and beyond it
// the door: an alien door (kit.js) in the foot of a rock arch, up to the sky, so the only way on is through it.
// Beyond, a short passage under the arch, then the well
const SH3_ARCH = {x: 1390, w: 56, h: 62};            // the passage under it: 62 high
kitSolid(SH3_ARCH.x, 0, SH3_ARCH.w, SH3_T.y - SH3_ARCH.h, 'rock');
const SH3_DOOR = newAlienDoor({x: SH3_ARCH.x, y: SH3_T.y - 60});
SH3.solids.push(SH3_DOOR);

// the stones, the sockets, the spouts. Sockets 2 and 3 (the throat's and the ledge's) share one pipe
const SH3_K = [newSocket({x: 186, y: Y(260)}), newSocket({x: 636, y: SH3_S.y}),
  newSocket({x: 1206, y: SH3_F.y, pipe: 'p'}), newSocket({x: 1300, y: SH3_H.y, pipe: 'p'})];
const sh3On = i => () => socketOn(SH3_CARRY, SH3_K[i]);
const sh3Sput = i => () => !!SH3_K[i].stone && socketSputters(SH3_CARRY, SH3_K[i]);
const SH3_SPOUTS = [
  newSpout({x: 520, base: SH3_BED, top: Y(160), out: 1, on: sh3On(0)}),                   // the deep, up to the shelf
  newSpout({x: 656, base: SH3_S.y, top: Y(50), out: 1, on: sh3On(1)}),                    // the shelf, up to the ridge
  newSpout({x: SH3_CRACK.x, w: SH3_CRACK.w, base: SH3_CRACK.pit, top: Y(186), out: 1, stonesOnly: true, thin: true,
            on: sh3On(2), sputter: sh3Sput(2)}),                                          // the throat: a stone, never him
  newSpout({x: 1150, base: SH3_F.y, top: Y(20), out: 1, on: sh3On(3), sputter: sh3Sput(3)}),   // the big spout, up to the plateau
];
const SH3_DEN = 455;                                 // where the second stone lies on the sea floor, by the spout (the stone at +40)
const sh3InCrack = s => s.x > SH3_CRACK.x - 4 && s.x < SH3_CRACK.x + SH3_CRACK.w && s.y + 9 > SH3_F.y + 4;
const SH3_CARRY = {
  stones: [{x: 120, y: Y(260)}, {x: SH3_DEN + 40, y: SH3_BED}, {x: 850, y: SH3_F.y}, {x: 866, y: SH3_F.y}].map(newCarryStone),
  sockets: SH3_K, spouts: SH3_SPOUTS,
  lost: s => sh3InCrack(s) && SH3_SPOUTS[2].k <= 0.6,  // down the throat while it's still: washed home
  pinned: s => bigFishPins(SH3_FISH, s),             // she's lying on it
  onPinned: () => bigFishGrumble(SH3_FISH),           // he tries while she lies on it: one eye opens, a grumble, she stays put
  onSeat(k, ok){ const W = SH3_WATCHERS[k === SH3_K[0] ? 0 : k === SH3_K[1] ? 1 : 2]; watcherReact(W, ok ? 'yes' : 'no'); },
};
const sh3Stone = i => SH3_CARRY.stones[i];

// the big fish: awake from the start, swimming to and fro over the deep and the second stone on the sea floor.
// Step into her water and she comes for him, whatever the spout is doing, and gulps him; he's too big to swallow,
// so she spits him out, and sinks to the bottom where she is to get over it (about six seconds, coughing; a
// head-shake and a snap at the end). While she recovers he walks past her, and can carry the stone (catch him
// carrying it and she gulps that too, and spits it out after him: it washes home). If she spat him out by the
// stone she recovers lying on it: lead her away. She won't follow him into the spout
const SH3_FISH = newBigFish({x0: 290, x1: 518, x: 420, recover: 360,
  shy: () => inSpout(SH3_SPOUTS[0]) || (SH3_SPOUTS[0].k > 0.6 && Math.abs(P.x + P.w / 2 - 532) < 16)});

// watchers, each facing the next thing to change (null: nothing waits, it watches him)
const sh3Free = () => SH3_CARRY.stones.find(s => !s.socket && !s.held);
const SH3_RIM = [newWatcher({x: SH3_WELL.x - 18, y: SH3_WELL.y, look: () => SH3_WELL.x + 12}),
  newWatcher({x: SH3_WELL.x + 54, y: SH3_WELL.y, look: () => SH3_WELL.x + 12})];   // two of the three round the well
const SH3_WATCHERS = [
  newWatcher({x: 560, y: SH3_S.y, look: () => SH3_K[0].stone ? (SH3_K[1].stone ? null : SH3_DEN + 40) : SH3_K[0].x}),   // on the shelf's lip
  newWatcher({x: 800, y: SH3_R.y, look: () => SH3_K[1].stone ? null : SH3_K[1].x}),                           // on the ridge
  newWatcher({x: 1196, y: SH3_T.y, look: () => {                                                            // on the plateau's edge
    if(SH3_SPOUTS[3].k > 0.6) return 1162;                                          // solved: the big spout
    if(SH3_K[2].stone && SH3_K[3].stone) return SH3_K[2].x;                         // sputtering: the stone to take out
    if(!SH3_K[2].stone) return SH3_K[2].x;                                          // the throat's socket, empty
    return SH3_CRACK.x + 4; }}),                                                    // the throat
];

// the vista, on the shore before the socket: out over the deep to her, asleep in her bed on the stone, by the blowhole
const SH3_VISTAS = [{x: 150, y: Y(260), face: 1, look: [300, 150], lines: ["I DON'T LIKE THE LOOK OF THIS!", {text: 'CAN YOU CARRY THE BURDEN?', voice: 'old'}]}];
SH3.backs = [{x: SH3_ARCH.x, y: SH3_T.y - SH3_ARCH.h, w: SH3_ARCH.w, h: SH3_ARCH.h}];   // the passage's back wall
// the art: the rock as one mass, then the level's own touches (painted once, into the terrain). A sea cliff's
// zones, top to bottom: turf and thrift, orange lichen, rain stains, a black band just over the water, mussels
// and weed at the waterline, and under it the wall going blue into the deep. The throat stained by her old light;
// the plateau's overhang ragged underneath
const SH3_TOPS = [[0, 200, 'flowers'], [544, 680], [680, 820, 'flowers'], [820, 1230], [1239, 1340], [1180, 1600, 'flowers']];
SH3.art = {mass: true, dress(T, N, O){
  const {solidAt, isSand, mul, mix, clear, has, get, W} = O, h = hash2;
  const rockTop = (x, y) => solidAt(x, y) && !solidAt(x, y - 1);
  const topAt = (x, from) => { for(let y = from; y < SH3.h; y++) if(rockTop(x, y)) return y; return -1; };
  // 1 turf: a dark band of soil under the grass, roots into the rock, grass hanging over the edges; thrift and trefoil
  for(const [x0, x1, fl] of SH3_TOPS) for(let x = x0; x < x1; x++){
    const y = topAt(x, 0); if(y < 0 || y > W) continue;
    if(h(x, 401) < 0.85) mix(x, y + 1, '#4a3828', 0.75);
    if(h(x, 402) < 0.55) mix(x, y + 2, '#30241a', 0.6);
    if(h(x, 403) < 0.06){ const n = 2 + Math.floor(h(x, 404) * 5); for(let k = 0; k < n; k++) mix(x + (k > 2 && h(x, 405) < 0.5 ? 1 : 0), y + 2 + k, '#2a2018', 0.7); }
    for(const side of [-1, 1]) if(!solidAt(x + side, y) && h(x, 406 + side) < 0.8){                        // over the edge
      const n = 1 + Math.floor(h(x, 408) * 5); for(let k = 0; k < n; k++){ const c = k < 2 ? SH_MAT.grass[1] : SH_MAT.grass[0];
        T.set(x + side * (k < 2 ? 1 : 0), y + k, c); } }
    if(fl && h(x, 409) < 0.07){ const yel = h(x, 410) < 0.25, st = 2 + Math.floor(h(x, 411) * 2);
      for(let k = 1; k < st; k++) T.set(x, y - k, SH_MAT.grass[1]);
      T.set(x, y - st, yel ? '#f4d24a' : '#f4a8c8'); if(h(x, 412) < 0.5) T.set(x + 1, y - st, yel ? '#d8a830' : '#d8709e'); }
  }
  // 2 the cliff faces: orange lichen near the tops, grey-green discs lower down, and rain stains running down
  for(const [x0, x1] of SH3_TOPS) for(let x = x0; x < x1; x++){
    const y0 = topAt(x, 0); if(y0 < 0 || y0 > W) continue;
    for(let d = 3; d < 60; d++){ const y = y0 + d; if(!solidAt(x, y) || y > W - 18) break;
      const n = N(x * 0.21, y * 0.24 + 7), lim = 0.74 + d / 40 * 0.2;
      if(n > lim && h(x, y) < 0.55) mix(x, y, n > lim + 0.04 ? '#d49a52' : '#a87440', 0.6);
      else if(N(x * 0.3 + 40, y * 0.3) > 0.86 && h(x, y + 1) < 0.6) mix(x, y, '#9aa88c', 0.55); }
    if(h(x, 420) < 0.035){ const len = 20 + Math.floor(h(x, 421) * 70); let sx = x;             // a rain stain
      for(let d = 2; d < len; d++){ const y = y0 + d; if(y > W - 2) break; if(h(x, 422 + d) < 0.08) sx += h(x, 423 + d) < 0.5 ? -1 : 1;
        const k = 0.78 + 0.22 * d / len; mul(sx, y, k); if(h(x, 424) < 0.5) mul(sx + 1, y, (1 + k) / 2); } }
  }
  // 3 the deep's far wall (the shelf, its foot in the water). Its edge broken up a little where it meets the water,
  // then the black band of the splash zone, mussels, barnacles and weed at the waterline; under the water the
  // rock takes the water's colour, going into it, so there's no hard edge where the water stops
  const WX = SH3.waterX[1];
  for(let y = W - 30; y < SH3.h; y++){ const n = N(y * 0.07, 51) * 0.7 + N(y * 0.3, 52) * 0.3, w = y > SH3_BED ? 0 : Math.max(0, Math.round((n - 0.45) * 12));   // knuckles of rock into the water
    for(let k = 1; k <= w; k++){ const c = get(WX + k - 1, y); T.set(WX - k, y, c); } }
  for(let x = WX - 4; x < WX + 44; x++) for(let y = W - 18; y <= W; y++){ if(!has(x, y)) continue;
    const n = N(x * 0.22, y * 0.3 + 9), lim = 0.2 + (W - y) / 18 * 0.5 + Math.max(0, x - WX - 10) / 34 * 0.5;
    if(n > lim) mix(x, y, '#1a1817', 0.9); }
  for(let x = WX - 4; x < WX + 9; x++) for(let y = W - 3; y < W + 6; y++){ if(!has(x, y)) continue; const r = h(x * 3, y * 5);
    if(r < 0.22 && y > W - 2){ T.set(x, y, '#1e2432'); if(has(x + 1, y)) T.set(x + 1, y, '#141824'); T.set(x, y - 1, '#4c5c80'); }   // mussels
    else if(r < 0.3) T.set(x, y, '#dcd6c6'); }                                                                                    // barnacles
  for(let i = 0; i < 9; i++){ const y = W - 2 + Math.floor(h(i, 430) * 4), x = WX - 2 + Math.floor(h(i, 431) * 6), n = 4 + Math.floor(h(i, 432) * 7);   // wrack, hanging
    for(let k = 0; k < n; k++){ const xx = x + Math.round(Math.sin(k * 0.7 + i) * 0.8) - (k > n / 2 ? 1 : 0);
      T.set(xx, y + k, k === n - 1 ? '#8c9a3c' : k % 3 === 2 ? '#7a8a34' : '#4c5a22'); if(k % 3 === 2) T.set(xx - 1, y + k, '#6a7a2e'); } }
  for(let i = 0; i < 7; i++){ const x = WX + 1 + Math.floor(h(i, 440) * 16), y = W + 14 + Math.floor(h(i, 441) * (SH3_BED - W - 18)), n = 6 + Math.floor(h(i, 442) * 8);   // weed in its cracks
    for(let k = 0; k < n; k++){ const xx = x - Math.round(k * 0.35 + Math.sin(k * 0.6 + i) * 0.7);
      T.set(xx, y - k, k > n - 3 ? '#86d088' : k > n / 3 ? '#46a46c' : '#2a7c5a');
      if(k % 3 === 1 && k > 1) T.set(xx + ((k >> 1) & 1 ? 1 : -1), y - k + 1, '#46a46c'); } }
  for(const [ax, ay] of [[WX + 4, SH3_BED - 1], [WX + 11, SH3_BED - 22], [WX + 2, SH3_BED - 41], [WX - 2, SH3_BED - 1]]){   // anemones, on the wall and at its foot
    for(const [dx, dy, c] of [[0, 0, '#8c2e26'], [1, 0, '#a83a2c'], [2, 0, '#8c2e26'], [0, -1, '#c84c34'], [1, -1, '#d85a3c'], [2, -1, '#c84c34'],
      [-1, -2, '#f09a72'], [0, -2, '#e8785a'], [1, -3, '#f6b48a'], [2, -2, '#e8785a'], [3, -2, '#f09a72'], [0, -3, '#e8785a'], [2, -3, '#e8785a']]) T.set(ax + dx, ay + dy, c); }
  for(let x = WX; x < WX + 20; x++){                                              // the wall's foot, flaring out under the sand in a curve
    const yb = SH3_BED + 1 + Math.round(Math.pow((x - WX) / 20, 1.7) * 48 + (N(x * 0.3, 9) - 0.5) * 4);
    for(let y = SH3_BED; y < SH3.h; y++){ const i = y * T.w + x;
      if(y >= yb && !T.sm[i]){ const c = get(WX - 1 - (y * 7 + x) % 6, y); T.set(x, y, shTinted('#' + c.map(v => v.toString(16).padStart(2, '0')).join(''))); T.sm[i] = 1; }
      else if(y < yb && T.sm[i]){ T.set(x, y, get(x + 22, y)); T.sm[i] = 0; } } }
  for(let x = WX; x < WX + 20; x++) for(let y = SH3_BED + 1; y < SH3.h; y++)       // and a dark line where they meet
    if(!T.sm[y * T.w + x] && (T.sm[(y + 1) * T.w + x] || T.sm[y * T.w + x - 1])) mul(x, y, 0.7);
  const tint = (SH3.waterLook.tint.match(/[\d.]+/g) || []).map(Number);
  for(let y = W + 1; y < SH3.h; y++){ const dark = Math.min(0.22, Math.max(0, (y - W - 30) / 110 * 0.22));
    for(let x = WX - 8; x < SH3_R.x; x++){ if(!has(x, y)) continue;
      if(x < WX){ continue; }                                                      // (in the water: the water tints it)
      if(isSand(x, y)){ if(dark > 0) mix(x, y, [8, 30, 70], dark); continue; }      // the sea floor's sand, already the water's colour
      const u = (x - WX) / (SH3_R.x - WX), f = Math.pow(1 - u, 1.6);
      mix(x, y, tint, tint[3] * f); if(dark > 0) mix(x, y, [8, 30, 70], dark * f); } }
  // 4 the throat: the rock round its mouth darkened by her water, scoured pale at the lip, and veined with her
  // colour where it ran down for ages; spray crusted white-teal on the lip
  const C0 = SH3_CRACK.x, C1 = SH3_CRACK.x + SH3_CRACK.w, FY = SH3_F.y;
  for(let y = FY - 80; y < SH3_CRACK.pit + 20; y++) for(let x = C0 - 16; x < C1 + 16; x++){ if(!has(x, y)) continue;
    const dx = x < C0 ? C0 - 1 - x : x >= C1 ? x - C1 : 0, up = Math.max(0, FY - y);
    if(dx < 14 && up < 70){ const k = (1 - dx / 14) * (1 - up / 70); mul(x, y, 1 - 0.28 * k); }
    if(dx < 3 && y >= FY && y < FY + 30 && h(x, y) < 0.5) mix(x, y, '#b4aa96', 0.35); }
  for(let i = 0; i < 9; i++){ const side = i & 1 ? 1 : -1; let x = side < 0 ? C0 - 1 : C1, y = FY + 2 + Math.floor(h(i, 450) * 40);
    const n = 8 + Math.floor(h(i, 451) * 18);
    for(let k = 0; k < n; k++){ if(!has(x, y)) break; mix(x, y, k % 5 === 0 ? '#6a9c8c' : '#4a6e66', 0.5);
      x += side * (h(i, 452 + k) < 0.55 ? 1 : 0); y += h(i, 470 + k) < 0.7 ? 1 : 0; } }
  for(let x = C0 - 7; x < C1 + 7; x++){ if(h(x, 480) < 0.55) for(let y = FY - 1; y < FY + 3; y++) if(has(x, y) && h(x, y + 481) < 0.45) mix(x, y, '#c8f0e4', 0.7); }
  for(let y = SH3_H.y + 4; y < FY; y++) for(let x = C1; x < C1 + 5; x++) if(has(x, y) && ((x + Math.floor(y / 5)) % 4 === 0)) mix(x, y, '#4a6e66', 0.3 * (y - SH3_H.y) / (FY - SH3_H.y));   // her colour where the spray ran down the ledge
  // 5 the plateau's overhang over the ledge: ragged and dark underneath, roots and drips hanging
  const OB = SH3_T.y + 50;
  for(let x = SH3_T.x; x < SH3_H.x + SH3_H.w; x++){ if(!solidAt(x, OB - 1) || solidAt(x, OB)) continue;
    const r = Math.round(N(x * 0.15, 3) * 3 + h(x, 490) * 1.4) + (x - SH3_T.x < 5 ? 5 - (x - SH3_T.x) : 0);
    for(let k = 0; k < r; k++) clear(x, OB - 1 - k);
    for(let k = r; k < r + 7; k++) mul(x, OB - 1 - k, 0.62 + 0.38 * (k - r) / 7);
    if(h(x, 491) < 0.12) mix(x, OB - r - 1, '#4e7a3a', 0.8);
    if(h(x, 492) < 0.06){ const n = 2 + Math.floor(h(x, 493) * 6); for(let k = 0; k < n; k++) T.set(x + (k > 3 ? 1 : 0), OB - r + k, k === n - 1 ? '#4a3a2a' : '#33281e');
      if(h(x, 494) < 0.5) T.set(x, OB - r + n + 1, '#bfe8f4'); } }
  // 6 scree at the feet of the walls
  for(const [x0, y0, dir] of [[SH3_F.x, SH3_F.y, 1], [SH3_R.x - 1, SH3_S.y, -1], [SH3_ARCH.x - 1, SH3_T.y, -1], [SH3_H.x + SH3_H.w - 1, SH3_H.y, -1]])
    for(let i = 0; i < 7; i++){ const x = x0 + dir * Math.floor(Math.pow(h(i, x0), 1.6) * 16), w = 1 + Math.floor(h(i, x0 + 1) * (4 - i * 0.3)), hh = Math.max(1, Math.round(w * 0.6));
      for(let a = 0; a < w; a++) for(let b = 0; b < hh; b++){ if(b === hh - 1 && (a === 0 || a === w - 1) && w > 2) continue;
        T.set(x + dir * a, y0 - 1 - b, b === hh - 1 ? SH_MAT.rock[5] : a === 0 ? SH_MAT.rock[4] : SH_MAT.rock[3]); } }
}};
// Jelly's eggs (game/kit.js; DESIGN.md): one in the dark under the overhang, at the far end of the ledge
SH3.eggs = newEggs('sh3', [{x: 1330, y: SH3_H.y}]);
SH3.hides = [];
SH3.colliders = [...SH3.solids, ...SH3.plats];
SH3.spawn = {x: 40, y: Y(260) - STAND_H};
SH3.hints = [{x: 70, text: TOUCH ? 'TAP DOWN BY A STONE TO LIFT IT' : 'DOWN BY A STONE TO LIFT IT'}];
SH3.guides = [
  {x: 180, y: Y(244)},         // the socket at the water's edge
  {x: SH3_DEN + 40, y: Y(366)},   // her bed, and the stone in it
  {x: 532, y: Y(372)},         // the spout in the deep
  {x: 640, y: Y(164)},         // the shelf
  {x: 740, y: Y(54)},          // the ridge
  {x: 858, y: Y(264)},         // the floor's stones
  {x: 1100, y: Y(108)},        // the stack
  {x: 1290, y: Y(184)},        // the ledge
  {x: 1300, y: Y(24)},         // the plateau
  {x: 1384, y: Y(24)},         // the door
];

// the pipes, as seams of light: the first socket to its spout, out along the sea bed; the throat's and the
// ledge's sockets to their spouts, and to each other (one pipe: red and flickering when both are filled)
function drawSeam(pts, lit, bad){
  ctx.fillStyle = bad ? (((frame >> 2) & 1) ? '#ff9a7a' : '#5a2a2a') : lit ? JELLY_COL[1] : '#2e4a52';
  for(let i = 1; i < pts.length; i++){ const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for(let j = 0; j <= n; j += 2) ctx.fillRect(Math.round(ax + (bx - ax) * j / n), Math.round(ay + (by - ay) * j / n), 1, 1); }
}
function drawPipes(){
  const on = i => socketOn(SH3_CARRY, SH3_K[i]), bad = SH3_K[2].stone && SH3_K[3].stone;
  drawSeam([[186, Y(262)], [198, Y(262)], [198, Y(283)], [228, Y(283)], [228, Y(319)], [258, Y(319)], [258, Y(355)], [288, Y(355)], [288, Y(392)], [532, Y(392)]], on(0));
  drawSeam([[636, Y(182)], [668, Y(182)]], on(1));
  drawSeam([[1206, Y(282)], [1228, Y(282)], [1228, Y(332)], [1234, Y(332)]], on(2), bad);       // to the throat's foot
  drawSeam([[1300, Y(202)], [1242, Y(202)], [1242, Y(300)], [1228, Y(300)]], on(3), bad);       // the ledge's, down to the pipe
  drawSeam([[1206, Y(282)], [1162, Y(282)]], on(3), bad);                                       // and on to the big spout
}
// the throat's jet: thin and hard, a stone's width (the spouts' look, drawn tight: one strand of her light,
// a sheath of spray, her glyph rising; red motes when it coughs)
function drawThroat(S){
  ctx.fillStyle = '#141820'; ctx.fillRect(S.x, SH3_F.y, S.w, S.base - SH3_F.y);                 // the crack, dark
  const cx = S.x + S.w / 2;
  ctx.fillStyle = S.k > 0.5 ? JELLY_COL[2] : '#24343a'; for(const y of [SH3_F.y + 6, SH3_F.y + 18, SH3_F.y + 30]){ ctx.fillRect(S.x, y, 1, 2); ctx.fillRect(S.x + S.w - 1, y, 1, 2); }   // old marks down its sides
  if(S.sputter()){ for(let i = 0; i < 5; i++) plot(S.x + 2 + (i * 3) % 6, S.base - 2 - ((frame + i * 5) % 12), i % 2 ? 'rgba(220,250,255,0.7)' : 'rgba(255,170,150,0.7)'); return; }
  if(S.k <= 0){ for(let i = 0; i < 2; i++) plot(cx + Math.sin(frame * 0.05 + i) * 1, S.base - 3 - ((frame * 0.4 + i * 9) % 14), 'rgba(200,245,255,0.5)'); return; }
  const top = S.base - (S.base - S.top) * S.k;
  for(let y = Math.round(top); y < S.base; y++){ const w = (y + frame * 3) % 7 < 3;
    ctx.fillStyle = w ? 'rgba(230,252,255,0.55)' : 'rgba(140,225,255,0.4)'; ctx.fillRect(S.x + 2, y, S.w - 4, 1);
    const x = Math.round(cx + Math.sin(y * 0.2 - frame * 0.3) * 1.5 - 0.5);
    ctx.fillStyle = 'rgba(168,255,240,0.9)'; ctx.fillRect(x, y, 1, 1); }
  for(let i = 0; i < 2; i++){ const H = S.base - top, u = ((frame * 1.2 + i * 40) % H) / H, y = Math.round(S.base - u * H);
    ctx.globalAlpha = 1 - u; ctx.fillStyle = JELLY_COL[0]; ctx.fillRect(Math.round(cx) - 1, y, 2, 1); ctx.fillRect(Math.round(cx) - 2, y + 1, 1, 1); ctx.fillRect(Math.round(cx) + 1, y + 1, 1, 1); ctx.globalAlpha = 1; }
  for(let i = 0; i < 6; i++){ const a = frame * 0.3 + i * 1.05; plot(cx + Math.cos(a) * 5, top + Math.sin(a) * 2, '#ffffff'); }
  visGlow(cx, top + 1, 7, 0.22 * S.k, JELLY_COL[0]);
}
// the pebble lying in the throat's mouth: the first time it blows, it spits it up and onto the ledge (the planet
// showing him, as the birds do)
function updatePebble(L){
  const Pb = L.pebble, S = SH3_SPOUTS[2];
  if(Pb.mode === 'rest'){ if(S.k > 0.6){ Pb.mode = 'up'; Pb.vy = -2.8; } return; }
  if(Pb.mode !== 'up') return;
  if(Pb.y > S.top + 2 && Pb.x < SH3_H.x){ Pb.y += Pb.vy; return; }
  Pb.vy += 0.25; Pb.x += 1.1; Pb.y += Pb.vy;                                                       // tipped out, onto the ledge
  if(Pb.y >= SH3_H.y - 2 && Pb.x > SH3_H.x){ Pb.y = SH3_H.y - 2; Pb.mode = 'down'; SND.sfx('land', 1.8, kitPan(Pb.x), 0.4); }
}
function drawPebble(L){ const Pb = L.pebble; ctx.fillStyle = '#9a96a4'; ctx.fillRect(Math.round(Pb.x), Math.round(Pb.y), 3, 2);
  ctx.fillStyle = '#5e5a68'; ctx.fillRect(Math.round(Pb.x), Math.round(Pb.y) + 1, 3, 1); }

// THE OPENING: the bird with the conch, flying over, on ahead
function drawFlyover(L){
  const t = L.fly; if(t <= 0 || t > 360) return;
  const x = -30 + t * 2.6, y = Y(104) + Math.sin(t * 0.05) * 6; if(x > camX + VW + 30) return;
  drawConch(x, y + 11); visGlow(x, y - 2, 9, 0.12, JELLY_COL[1]); drawBirdRows(birdFlap(frame), x - 7, y - 6, false);
}

// THE WELL: the scene (frames, held)
const SH3_E = {at: SH3_ARCH.x + SH3_ARCH.w + 4, lift: 12, over: 52, drop: 72, sit: 104, end: 136};
const SH3_BIRD = {x: SH3_WELL.x + 66, y: SH3_WELL.y};    // where it waits, beyond the well
function sh3BirdAt(t){
  const W = SH3_WELL, over = {x: W.x + 12, y: W.y - 50}, rim = {x: W.x + 36, y: W.y};
  if(t < SH3_E.lift) return {...SH3_BIRD, sit: true};
  if(t < SH3_E.over) return sh2Bez({x: SH3_BIRD.x, y: SH3_BIRD.y - 8}, {x: W.x + 50, y: W.y - 70}, over, ease((t - SH3_E.lift) / (SH3_E.over - SH3_E.lift)));
  if(t < SH3_E.drop + 8) return {x: over.x, y: over.y + Math.sin(t * 0.3) * 1.5};
  if(t < SH3_E.sit) return sh2Bez(over, {x: W.x + 40, y: W.y - 54}, {x: rim.x, y: rim.y - 8}, ease((t - SH3_E.drop - 8) / (SH3_E.sit - SH3_E.drop - 8)));
  return {...rim, sit: true};
}
// the well (the art pass: sci-fi, but ancient). The makers' work, older than anything here: a shaft lined with the
// dark stone of her doors, cracked and stained, rings of faint light set into it going down into the dark, a
// pulse running down them now and then (faster once the conch falls: it's calling). Round its mouth worn paving,
// a weathered lip, and two standing stones with lit bands, one broken off. Light rises from the water.
let SH3_SHAFT_IMG = null;
function shaftImg(){
  if(SH3_SHAFT_IMG) return SH3_SHAFT_IMG;
  const W = SH3_WELL, h = W.water - W.y, T = new Pix(W.w, h);
  for(let y = 0; y < h; y++) for(let x = 0; x < W.w; x++){
    const deep = y / h, panel = x % 8 === 0, ring = (y - 6) % 14 === 0 || (y - 6) % 14 === 1;
    let c = shBand(['#0c1218', '#121a22', '#18242e', '#1e2e38'], 0.85 - deep * 0.7 - (x < 2 || x > W.w - 3 ? 0.3 : 0) + (x === 2 ? 0.2 : 0));
    if(panel && !ring) c = '#0a0e14';                                                     // the seams between its panels
    if(ring) c = (y - 6) % 14 === 0 ? '#1c3a40' : '#0e1a20';                              // a ring channel (lit per frame)
    if(hash2(x, y * 3) < 0.05 && deep < 0.6) c = '#26302e';                               // stains, dripping from the rim
    T.set(x, y, c); }
  for(const [x0, y0, len] of [[5, 3, 9], [17, 22, 7], [10, 40, 8], [3, 52, 5]]){          // cracks, wandering down
    let x = x0; for(let j = 0; j < len; j++){ T.set(x, y0 + j, '#05080c'); if(hash2(x0, j) < 0.4) x += hash2(j, x0) < 0.5 ? -1 : 1; } }
  for(let x = 0; x < W.w; x++) for(let j = 0; j < 1 + Math.floor(hash2(x, 99) * 5); j++) T.set(x, j, hash2(x, j) < 0.5 ? '#2e4a30' : '#1e3424');   // moss over the lip
  return SH3_SHAFT_IMG = T.done();
}
function drawWellStones(t){                             // the paving, the lip and the standing stones round its mouth
  const W = SH3_WELL, y = W.y, lit = 0.35 + 0.25 * Math.sin(frame * 0.04) + (t > 0 ? 0.4 : 0);
  for(let x = W.x - 16; x < W.x + W.w + 16; x++){ if(x >= W.x && x < W.x + W.w) continue;   // worn paving, flush with the rock
    const seam = (x - W.x + 64) % 8 === 0, wear = hash2(x, 7);
    ctx.fillStyle = seam ? '#2a2630' : wear < 0.2 ? '#5a5662' : x < W.x ? '#76727e' : '#6a6672'; ctx.fillRect(x, y, 1, 2);
    if(!seam && wear > 0.85){ ctx.fillStyle = '#3a8a7a'; ctx.fillRect(x, y + 1, 1, 1); } }   // a fleck of old inlay
  for(const x of [W.x - 3, W.x + W.w]){ ctx.fillStyle = '#8a8694'; ctx.fillRect(x, y - 2, 3, 2); ctx.fillStyle = '#4a4652'; ctx.fillRect(x, y - 1, 3, 1);   // the lip
    ctx.fillStyle = `rgba(120,255,230,${(lit * 0.7).toFixed(2)})`; ctx.fillRect(x + 1, y - 2, 1, 1); }
  const pylon = (px, h, broken) => {                     // dark stone of her doors on a weathered plinth, a carved cap, bands of light
    const top = y - h;
    ctx.fillStyle = '#5e5a68'; ctx.fillRect(px - 1, y - 3, 8, 3); ctx.fillStyle = '#7a7684'; ctx.fillRect(px - 1, y - 3, 8, 1);   // the plinth
    for(let j = top; j < y - 3; j++){ const jag = broken && j < top + 3 ? Math.floor(hash2(px, j) * 3) : 0;
      ctx.fillStyle = '#0c1218'; ctx.fillRect(px + jag, j, 6 - jag, 1);
      ctx.fillStyle = '#22323c'; if(!jag) ctx.fillRect(px + 1, j, 1, 1);                     // lit down its left side
      if(hash2(px + 3, j) < 0.08){ ctx.fillStyle = '#26302e'; ctx.fillRect(px + 3, j, 1, 1); } }   // stains
    for(let j = top + (broken ? 5 : 6); j < y - 5; j += 5){ ctx.fillStyle = `rgba(120,255,230,${lit.toFixed(2)})`; ctx.fillRect(px + 2, j, 3, 1); ctx.fillStyle = '#1c3a40'; ctx.fillRect(px + 2, j + 1, 3, 1); }
    if(!broken){ ctx.fillStyle = '#6a6674'; ctx.fillRect(px - 1, top - 2, 8, 2); ctx.fillStyle = '#8a8694'; ctx.fillRect(px, top - 3, 6, 1); ctx.fillRect(px - 1, top - 2, 3, 1);   // the cap
      ctx.fillStyle = `rgba(120,255,230,${(lit * 0.9).toFixed(2)})`; ctx.fillRect(px + 2, top + 2, 2, 2); }                                    // her glyph's bell, lit
    else { ctx.fillStyle = '#6a6674'; ctx.fillRect(px + 9, y - 3, 7, 3); ctx.fillStyle = '#8a8694'; ctx.fillRect(px + 9, y - 3, 7, 1);   // the cap, fallen beside it
      ctx.fillStyle = '#0c1218'; ctx.fillRect(px + 10, y - 5, 4, 2); } };
  pylon(W.x - 14, 26, false);                                                            // whole
  pylon(W.x + W.w + 7, 16, true);                                                        // broken off, long ago
  visGlow(W.x - 11, y - 22, 7, 0.16 * lit, JELLY_COL[1]); visGlow(W.x + W.w + 10, y - 10, 5, 0.1 * lit, JELLY_COL[1]);
}
function drawWellScene(L){
  const W = SH3_WELL, E0 = L.end, t0 = E0 ? E0.t : 0;
  ctx.drawImage(shaftImg(), W.x, W.y);                                                // the shaft
  const fast = (E0 && t0 >= SH3_E.drop) || L.dive, per = fast ? 40 : 200, run = (frame % per) / per;   // a pulse running down the rings
  for(let ry = W.y + 6, i = 0; ry < W.water; ry += 14, i++){
    const u = i / 5, near = Math.max(0, 1 - Math.abs(run * 1.4 - u) * 4), a = 0.18 + near * 0.7;
    ctx.fillStyle = `rgba(120,255,230,${a.toFixed(2)})`; ctx.fillRect(W.x + 2, ry, W.w - 4, 1);
    if(near > 0.3) visGlow(W.x + W.w / 2, ry, 8, 0.2 * near, JELLY_COL[1]); }
  ctx.drawImage(wellImg(), W.x, W.water + 1);                                         // the water, dithered to black
  for(let x = W.x; x < W.x + W.w; x++) plot(x, W.water + (((x + (frame >> 3)) % 5) === 0 ? 1 : 0), '#9ae8f4');   // the surface, catching the light
  visGlow(W.x + W.w / 2, W.water + 2, 12, 0.18 + 0.06 * Math.sin(frame * 0.03), JELLY_COL[1]);   // light rising from the water
  const E = L.end, t = E ? E.t : 0, b = sh3BirdAt(Math.max(0, t));
  if(E && E.cy !== undefined && E.cy < SH3.h){ const k = Math.max(0, 1 - Math.max(0, E.cy - W.water) / 80);   // falling in, sinking, fading
    ctx.globalAlpha = Math.min(1, k + 0.15); drawConch(W.x + 12, E.cy); ctx.globalAlpha = 1; }
  if(b.sit){ visGlow(b.x, b.y - 8, 9, 0.12, JELLY_COL[1]); drawBirdRows(BIRD_SIT, b.x - 6, b.y - 15, P.x + 5 > b.x);
    if(!E || t < SH3_E.lift) drawConch(b.x - 9, b.y); return; }
  if(t < SH3_E.drop) drawConch(b.x, b.y + 11);
  visGlow(b.x, b.y - 2, 9, 0.12, JELLY_COL[1]); drawBirdRows(birdFlap(frame), b.x - 7, b.y - 6, t >= SH3_E.drop + 8);
}

// the second flicker: the glide from the stack to the ledge, once a stone waits there (the one moment he has
// trusted the stone to the water and himself to her). She drains, the chute sags; she holds
const sh3StoneOnLedge = () => SH3_CARRY.stones.some(s => !s.held && s.x > SH3_H.x - 2 && Math.abs(s.y + 9 - SH3_H.y) < 2);
function updateFlicker(L){
  const F = L.flick;
  if(F.t === 0){ if(P.chute && !L.noScene && P.x > SH3_ST.x + SH3_ST.w && P.x < SH3_H.x && P.y + P.h < SH3_H.y - 20 && sh3StoneOnLedge()){
      F.t = 1; SND.sfx('hum', 0.4, 0, 0.6, 0.5); } return; }
  if(F.t < 0) return;
  F.t++; JELLY.grey = true;
  if(P.chute) P.vy = Math.max(P.vy, 0.95);                      // sagging: dropping twice as fast
  if(F.t > 46 || !P.chute){ JELLY.grey = false; F.t = -1; SND.sfx('chime', 0.9, 0, 0.6); }
}

// INTO THE WELL. (Then it all fades to black, her glow last, and the music to silence and a heartbeat.)
// He steps in after the conch. The well is too narrow for her bell: she stays wrapped on his back,
// and he drops into the water (a short fall into deep water: safe). Under it she glows teal in the dark, he turns
// to look at her, and he floats slowly down into the depths. The level ends down there. (No flicker here: her
// next is kept for level 4.)
const SH3_DIVE = {back: 40, hush: 60, dark: [90, 290], glow: [250, 340], end: 400};   // (frames into the sink)
const inWell = () => P.x + P.w / 2 > SH3_WELL.x && P.x + P.w / 2 < SH3_WELL.x + SH3_WELL.w && P.y + P.h > SH3_WELL.y + 4;
function updateDive(L){
  if(L.noScene || gameover) return;
  if(!L.dive){ if(inWell()) L.dive = {t: 0}; else return;
    if(P.carry){ const s = P.carry; s.held = false; P.carry = null; s.wash = 1; } }   // (a stone with him: washed home)
  const D = L.dive; D.t++;
  L.noChute = true; P.chute = false; P.fold = 0;                                      // no room for her bell in the shaft
  P.x += (SH3_WELL.x + (SH3_WELL.w - P.w) / 2 - P.x) * 0.2;                         // down the middle of the shaft
  if(!D.sink && P.y + P.h > SH3_WELL.water){ D.sink = {t: 0}; P.vx = 0; P.vy = 0;
    SND.sfx('splash', 0.8, kitPan(P.x), 0.8); for(let k = 0; k < 8; k++) burst(P.x + 5, SH3_WELL.water, '#c8f4ff', 1); }
}
function sinkTick(L){                                   // (held: run from play.tick)
  const D = L.dive; if(!D || !D.sink || gameover) return;
  const t = ++D.sink.t;
  P.y += Math.max(0.3, 1.4 - t * 0.02); P.vx = 0; P.grnd = false;
  P.x = SH3_WELL.x + (SH3_WELL.w - P.w) / 2 + Math.sin(t * 0.045) * 1.5;          // drifting, a little side to side
  P.dir = t >= SH3_DIVE.back + 6 && t < SH3_DIVE.back + 60 ? -1 : 1;               // he turns to look at her, glowing
  if(t === SH3_DIVE.back) SND.sfx('chime', 0.8, kitPan(P.x), 0.6, 0.6);           // under, she glows
  if(t === SH3_DIVE.hush) SND.wellMood(true);                                       // the music falls away: only a heartbeat
  if(t % 26 === 0) burst(P.x + 4, P.y + 2, '#c8f4ff', 1);                              // his bubbles, rising
  camY = Math.max(0, Math.min(CAM_MAXY, Math.round(P.y - VH * 0.45)));
  if(t >= SH3_DIVE.end){ gameover = true; win = true; overAt = frame; }            // (no fanfare: the heartbeat goes on, in the dark)
}
// his pose sinking: a moment's start (the jump pose, arms flung up), then floating down, swaying between two frames
defineAbility({id: 'sh3sink', pose: () => {
  const D = LEVEL === SH3 && LEVEL.dive; if(!D || !D.sink) return null;
  return D.sink.t < 18 ? 'jump' : 'sink' + ((D.sink.t >> 5) & 1); }});
// the well's water, painted once: teal at the top, dithered down through the blues to black (BAYER, as the art)
const SH3_WELL_PAL = ['#2a8aa4', '#1e6e8c', '#185a76', '#12465e', '#0c3246', '#081e2e', '#040e18', '#02060c'];
let SH3_WELL_IMG = null;
function wellImg(){
  if(SH3_WELL_IMG) return SH3_WELL_IMG;
  const W = SH3_WELL, h = SH3.h - W.water, T = new Pix(W.w, h);
  for(let y = 0; y < h; y++) for(let x = 0; x < W.w; x++) T.set(x, y, ramp(SH3_WELL_PAL, y / 170, x + W.x, y + W.water));
  return SH3_WELL_IMG = T.done();
}
function drawWellWater(L){                              // the water over him as he sinks; her glow, teal, on his back
  const W = SH3_WELL, D = L.dive;
  if(D && D.sink){ ctx.fillStyle = 'rgba(20,90,120,0.35)'; ctx.fillRect(W.x, W.water + 1, W.w, SH3.h - W.water); }   // over him, once he's in
  if(D && D.sink && D.sink.t >= SH3_DIVE.back){ const k = Math.min(1, (D.sink.t - SH3_DIVE.back) / 30);
    visGlow(P.x + (P.dir > 0 ? 0 : 10), P.y + P.h - STAND_H + 8, 16, 0.4 * k, JELLY_COL[1]); }
  if(D && D.sink){ const k = Math.min(0.9, D.sink.t / SH3_DIVE.end), y0 = Math.round(P.y + P.h + 2);   // the deep below him, closing in:
    ctx.fillStyle = '#02060c';                                                                         // dithered, thickening with depth
    for(let y = Math.max(y0, camY); y < Math.min(SH3.h, camY + VH); y++){ const t = k * Math.min(1, (y - y0) / 50);
      for(let x = W.x; x < W.x + W.w; x++) if(bay(x, y) < t) ctx.fillRect(x, y, 1, 1); } }
}

// the depths (game/shallows-art.js): haze, far ridges, kelp, shafts of light, caustics, specks, weed on the floor
// (kept clear of her bed and the blowhole)
const SH3_SEALIFE = shDeepWater(SH3, {grad: [[0, '#5ab4e0'], [0.3, '#3f98cc'], [0.7, '#2c78b0'], [1, '#1e5c94']], span: 150,
  haze: ['#3a8cc0', '#2e76ac', '#56a6d4', '#245f84', '#3b84a6'], kelp: [52, 63, 77, 200, 214, 330, 342, 351, 470, 560, 571], clear: [[SH3_DEN - 4, SH3_DEN + 60], [508, 536]]});

const PLAY_SH3 = {
  start(L){
    bigFishReset(SH3_FISH); carryReset(SH3_CARRY); SH3_SPOUTS.forEach(S => S.k = 0);
    L.t = 0; L.fly = 0; L.end = null; L.noScene = false; L.flick = {t: 0}; JELLY.grey = false; L.reachCarry = false;
    L.pebble = {x: SH3_CRACK.x + 3, y: SH3_CRACK.pit - 2, mode: 'rest', vy: 0};
    L.steps = {d: 6}; L.dive = null; L.noChute = false; alienDoorReset(SH3_DOOR); SND.wellMood(false);
    L.shoals = [newShoal(214, 330, 6, 31, 0, true, 5), newShoal(360, 520, 7, 32, 0, true, 13)];   // little fish near the surface: life only
  },
  hideHUD: () => true,
  hold(){ const L = LEVEL; return (!!L.end && L.end.t < SH3_E.end) || !!(L.dive && L.dive.sink); },
  speed: () => spoutSlows(SH3_SPOUTS),
  downTaken: () => carryTakesDown(SH3_CARRY),
  tick(){
    const L = LEVEL; L.fly++;
    if(L.fly === 30) SND.sfx('call', 1, 0.6, 0.5, 0.6);
    sinkTick(L);
    const E = L.end; if(!E) return;
    if(E.cy !== undefined && E.cy < SH3.h + 20){ E.cv = (E.cv || 0) + 0.15; E.cy += E.cv;
      if(E.cy > SH3_WELL.water && !E.plop){ E.plop = true; E.cv = 0.4; SND.sfx('splash', 0.7, kitPan(SH3_WELL.x), 0.4, 0.8);
        for(let k = 0; k < 4; k++) burst(SH3_WELL.x + 12, SH3_WELL.water, '#c8f4ff', 1); }
      if(E.plop) E.cv = Math.min(E.cv, 0.4); }                  // sinking slowly once it's in
    if(E.t >= SH3_E.end) return;
    const t = ++E.t;
    if(t === SH3_E.lift) SND.sfx('call', 1, kitPan(SH3_BIRD.x), 0.7);
    if(t === SH3_E.drop){ E.cy = SH3_WELL.y - 39; E.cv = 0; SND.sfx('glint', 1.2, kitPan(SH3_WELL.x), 0.6); }
    if(t === SH3_E.sit + 10) SND.sfx('call2', 1.1, kitPan(SH3_WELL.x), 0.6);
    P.dir = 1; P.vx = 0;
  },
  update(){
    const L = LEVEL; L.t++;
    for(const S of L.shoals) updateShoal(S);
    updateBigFish(SH3_FISH);
    if(SH3_FISH.mode === 'gulp' && P.carry){                    // she gulps the stone with him
      const s = P.carry; s.held = false; P.carry = null; s.gulp = true; }
    const gs = SH3_CARRY.stones.find(s => s.gulp);
    if(gs && SH3_FISH.spat > 0 && SH3_FISH.spat < 12){           // and spits it out after him, ptoo: it washes home
      const m = bigFishMouth(SH3_FISH); Object.assign(gs, {gulp: false, x: m.x - 4, y: m.y - 4, vx: SH3_FISH.dir * 2.2, vy: -1.5, spatT: 40});
      SND.sfx('drop', 1.2, kitPan(m.x), 0.5); }
    for(const s of SH3_CARRY.stones) if(s.spatT > 0 && --s.spatT === 0 && !s.held && !s.socket) s.wash = 1;
    updateCarry(SH3_CARRY);
    if(L.reachCarry && !P.carry){ const s = sh3Free(); if(s){ s.held = true; P.carry = s; } }   // (the reach checker: always carrying)
    for(const S of SH3_SPOUTS) updateSpout(S);
    updatePebble(L);
    updateFlicker(L);
    kitSteps(L.steps, false);
    if(!L.end && !L.noScene && P.grnd && P.x > SH3_E.at && P.x < SH3_WELL.x && Math.abs(P.y + P.h - SH3_T.y) < 1.5){ L.end = {t: 0}; P.vx = 0; P.runT = 0;
      if(P.carry){ P.dir = -1; carryPutDown(SH3_CARRY); P.dir = 1; } }   // still holding a stone: he puts it down (behind him) to watch
    updateAlienDoor(SH3_DOOR);
    updateDive(L);
  },
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy),
  drawFG(cx, cy){                                         // sinking: everything fades to black, her glow the last to go
    const D = LEVEL.dive; if(!D || !D.sink) return;
    const t = D.sink.t, [d0, d1] = SH3_DIVE.dark, k = Math.max(0, Math.min(1, (t - d0) / (d1 - d0)));
    if(k <= 0) return;
    ctx.fillStyle = `rgba(0,0,0,${(k * k * (3 - 2 * k)).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH);
    const [g0, g1] = SH3_DIVE.glow, ga = k * Math.max(0, Math.min(1, 1 - (t - g0) / (g1 - g0)));
    if(ga > 0) visGlow(P.x - cx + (P.dir > 0 ? 0 : 10), P.y - cy + P.h - STAND_H + 8, 12, 0.5 * ga, JELLY_COL[1]);
  },
  drawWorld(){
    const L = LEVEL;
    SH3_SEALIFE();
    drawPipes();
    drawThroat(SH3_SPOUTS[2]);
    drawPebble(L);
    for(const W of SH3_WATCHERS) drawWatcher(W);
    drawAlienDoor(SH3_DOOR);
    drawWellStones(L.end ? L.end.t : 0);
    for(const W of SH3_RIM) drawWatcher(W);
    drawWellScene(L);
    drawCarry(SH3_CARRY);
    for(const S of L.shoals) drawShoal(S);
    if(SH3_FISH.mode !== 'gulp') drawBigFish(SH3_FISH);
    for(const st of SH3_CARRY.stones) if(!st.held && bigFishPins(SH3_FISH, st)) drawCarryStone(st, SH3_CARRY);   // peeking out from under her
  },
  drawWorldFront(){
    const L = LEVEL;
    if(SH3_FISH.mode === 'gulp') drawBigFish(SH3_FISH);        // her snout shut round him, the rest of him sticking out
    drawWellWater(L);
    for(const S of SH3_SPOUTS) if(!S.thin) drawSpout(S);
    drawAlienDoorReach(SH3_DOOR);
    if(P.carry) drawCarryStone(P.carry, SH3_CARRY);
    drawFlyover(L);
  },
};
SH3.play = PLAY_SH3;

// what the reach checker (tests/reach.js) should find, socket by socket (the fish away; no scenes). Each spout
// blows while its socket holds a stone; the throat's and the ledge's sockets sputter if both are filled
const sh3Set = (filled, carrying) => L => { SH3_K.forEach((k, i) => { k.stone = null; });
  filled.forEach(i => { const s = sh3Stone(i); SH3_K[i].stone = s; s.socket = SH3_K[i]; s.x = SH3_K[i].x - 4; s.y = SH3_K[i].y - 9; });
  SH3_SPOUTS.forEach(S => S.k = S.on() ? 1 : 0); L.reachCarry = !!carrying; };
const SH3_FLOOR = {x: 900, y: SH3_F.y};
SH3.reach = {
  prepare(L){ SH3_DOOR.h = 0; SH3_DOOR.reach = 1; L.noScene = true; L.flick.t = -1; SH3_FISH.mode = 'gone'; SH3_FISH.a = 0; SH3_FISH.x = -999; },
  goals: [{name: 'the shelf', x0: SH3_S.x, x1: SH3_S.x + SH3_S.w, y: SH3_S.y},
          {name: 'the ridge', x0: SH3_R.x, x1: SH3_R.x + SH3_R.w, y: SH3_R.y},
          {name: 'the throat\'s socket', x0: 1188, x1: SH3_CRACK.x, y: SH3_F.y},
          {name: 'the ledge', x0: SH3_H.x, x1: SH3_H.x + SH3_H.w, y: SH3_H.y},
          {name: 'the egg under the overhang', x0: 1324, x1: 1336, y: SH3_H.y},
          {name: 'the plateau', x0: 1180, x1: 1600, y: SH3_T.y}],   // (last: the way on, for the trap check)
  states: [
    {name: 'as he finds it: no stone set', set: sh3Set([]),
     expect: {'the shelf': false, 'the ridge': false, 'the ledge': false, 'the plateau': false}},
    {name: 'the shore socket filled', set: sh3Set([0]),
     expect: {'the shelf': true, 'the ridge': false, 'the ledge': false, 'the plateau': false}},
    {name: 'and the shelf socket', set: sh3Set([0, 1]),
     expect: {'the shelf': true, 'the ridge': true, 'the ledge': true, 'the plateau': false, 'the egg under the overhang': true}},
    {name: 'the throat: on the floor, carrying (no glide, no climb)', set: sh3Set([2], true), start: SH3_FLOOR,
     expect: {'the throat\'s socket': true, 'the ledge': false, 'the plateau': false}},
    {name: 'the throat: on the floor, empty-handed', set: sh3Set([2]), start: SH3_FLOOR,
     expect: {'the ledge': true, 'the plateau': false}},
    {name: 'the throat: both sockets filled (sputtering)', set: sh3Set([2, 3]), start: SH3_FLOOR,
     expect: {'the ledge': true, 'the plateau': false}},
    {name: 'the throat: only the ledge socket filled', set: sh3Set([3]), start: SH3_FLOOR,
     expect: {'the plateau': true}},
    {name: 'all open, from the start (traps anywhere)', set: sh3Set([0, 1, 3]),
     expect: {'the shelf': true, 'the ridge': true, 'the plateau': true}},   // (the ledge: the big spout now catches the glide to it)
  ],
};
