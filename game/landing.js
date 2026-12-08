// ═══ The Shallows, level 1: the landing (the tutorial) ═══
// DESIGN.md, section 8. Barnes steps from the Kestrel onto a dusty-yellow beach and into waist-deep water.
// It meets each thing it teaches on its own, in turn (climbing, the chute, the fish, the crawl), then asks
// for them together, then ends at the mural that sets up the ingredients. A rough first version.
//
// Left to right: the beach and the Kestrel · CLIMB: floating stone slabs rising out of the water to a
// headland · CHUTE: Jelly wakes as he steps off it, and carries him to an island · FISH: open water, a shoal,
// weed to hide in · CRAWL: a sandbar and a low rock · TOGETHER: steps up, a lagoon too full of fish to wade,
// glide to an island, drop into the weed, crawl through the arch · the shore, the alien door, the mural.
//
// The rule for anything standing in the water: from the sea floor he jumps 42px (68 on land), so a top more
// than ~38px above the floor is a wall he can't get back up. Over water, use floating slabs (he wades under
// them and climbs back on from the low end), or keep tops low.

const SH1 = newLevel(2800, 400, {x:-999, y:-999});
LEVEL = SH1;
const SH1_WATER = 349, SH1_BED = 360;                // the surface, and the sea floor: waist-deep on Barnes
SH1.water = SH1_WATER;
SH1.waterX = [330, 2440];                            // from where the dunes meet the water
SH1.waterLook = {deep:'#3a9ccc', tint:'rgba(70,190,220,0.30)', surf:['#f4ffff', '#a8e8f4', '#5ac4e0']};
SH1.dust = '#e0c070';                                // sand kicked up when he runs
SH1.noExit = true;                                   // it ends at the mural, not at a post

const sh1Solid = (x, y, w, h, mat) => { solid(x, y, w, h); LEVEL.solids[LEVEL.solids.length - 1].mat = mat; };
const sh1Pillar = (x, top, w, mat) => sh1Solid(x, top, w, SH1_BED - top + 2, mat || 'stone');

// the beach: flat under the Kestrel, then dunes rolling down into the water (slopes: he walks straight in)
const SH1_BEACH = shDune(SH1, [[0, 300], [176, 300], [206, 293], [238, 303], [264, 298], [298, 324], [334, 349], [376, 360]]);
// the sea floor all along
sh1Solid(360, SH1_BED, 2080, 40, 'sand');

// CLIMB: floating slabs, each a hop up from the last (36 wide, 20 apart, 24 up). The first is low enough to
// reach from the sea floor, so a fall only means wading back to it. Jelly sleeps until the headland.
[[380, 322], [436, 298], [492, 274], [548, 250], [604, 226]].forEach(([x, y]) => { plat(x, y, 36); });
// CHUTE: the headland, and an island far out (low: a fall short of it is a wade, not a trap)
const SH1_HEAD = {x:660, y:204, w:140};
sh1Pillar(SH1_HEAD.x, SH1_HEAD.y, SH1_HEAD.w, 'rock');
shDune(SH1, [[946, 360], [992, 331], [1002, 330], [1158, 330], [1168, 331], [1212, 360]]);   // the island: a low hump of sand
// FISH: open water with weed (the shoal is set up in start())
// CRAWL: a sandbar, and the rock (its underside 20px above the sand: room on hands and knees, not standing)
shDune(SH1, [[1518, 360], [1562, 340], [1760, 340], [1786, 343], [1806, 340], [1980, 340]]);
const SH1_ROCK = {x:1650, y:250, w:90, h:70};
sh1Solid(SH1_ROCK.x, SH1_ROCK.y, SH1_ROCK.w, SH1_ROCK.h, 'rock');
// TOGETHER: steps up off the sandbar (34 each: a climb, and a fall is onto sand), the top one over the lagoon
sh1Solid(1820, 306, 40, 34, 'stone'); sh1Solid(1860, 272, 40, 68, 'stone'); sh1Solid(1900, 238, 40, 102, 'stone');
sh1Pillar(1940, 204, 40);
const SH1_ISLE = {x:2236, y:326, w:56};             // where the glide from the top step comes down
sh1Pillar(SH1_ISLE.x, SH1_ISLE.y, SH1_ISLE.w, 'rock');
const SH1_ARCH = {x:2324, y:160, w:60, h:180};      // underside 20px above the sea floor: crawl through
sh1Solid(SH1_ARCH.x, SH1_ARCH.y, SH1_ARCH.w, SH1_ARCH.h, 'rock');
shDune(SH1, [[2384, 360], [2392, 357], [2418, 336], [2440, 336]]);   // sand rising out of the water (room to stand up first)
SH1.hides = [{x:1210, y:328, w:26, h:32}, {x:1310, y:328, w:26, h:32}, {x:1410, y:328, w:26, h:32}, {x:1500, y:328, w:26, h:32},
             {x:2292, y:328, w:32, h:32}];           // the last: under the island's lee, at the arch's mouth
// the shore rock, the alien door, the chamber
sh1Solid(2440, 300, 360, 100, 'rock');                // on past the chamber: outside, where he leaves
sh1Solid(2530, 160, 150, 80, 'rock');                // the chamber's roof
const SH1_WALL = {x:2664, y:240, w:16, h:60, t:'g', mat:'live'};   // its back wall: it sinks into the floor once the mural greys
SH1.solids.push(SH1_WALL);
const SH1_DOOR = {x:2540, y:240, w:12, h:60, t:'g', mat:'door'};
SH1.solids.push(SH1_DOOR);
const SH1_MURAL = {x:2584, y:246, w:74, h:46};
// rock further back: painted dim behind him, never stood on (the masses the crawl rock and the arch jut from; the chamber's walls)
SH1.backs = [{x:1626, y:226, w:140, h:114}, {x:2306, y:140, w:100, h:222}, {x:2552, y:240, w:112, h:60}];

SH1.colliders = [...SH1.solids, ...SH1.plats];
SH1.spawn = {x:200, y:SH1_BEACH(205) - STAND_H};

// ── how it looks: game/shallows-art.js (shared by the Shallows' levels) ──

// ── the Kestrel on the beach (a placeholder silhouette) ──
function drawKestrel(){
  const x = 36, y = 300;
  ctx.fillStyle = '#3a4456'; ctx.fillRect(x + 20, y - 8, 8, 8); ctx.fillRect(x + 92, y - 8, 8, 8);          // legs
  ctx.fillStyle = '#c8d0dc'; ctx.fillRect(x, y - 34, 128, 26);                                               // hull
  ctx.fillStyle = '#e8eef6'; ctx.fillRect(x + 4, y - 34, 120, 4);
  ctx.fillStyle = '#8a94a8'; ctx.fillRect(x, y - 12, 128, 4);
  ctx.fillStyle = '#c8d0dc'; ctx.fillRect(x + 128, y - 30, 14, 18); ctx.fillRect(x + 142, y - 26, 8, 10);      // nose
  ctx.fillStyle = '#4ac8e0'; ctx.fillRect(x + 130, y - 28, 10, 6);                                           // canopy glass
  ctx.fillStyle = '#a8b0c0'; ctx.fillRect(x - 10, y - 46, 30, 14); ctx.fillRect(x - 14, y - 52, 12, 8);      // tail fin
  ctx.fillStyle = '#f0842a'; ctx.fillRect(x + 40, y - 26, 36, 3);                                            // stripe
  ctx.fillStyle = '#2a3242'; ctx.fillRect(x + 100, y - 30, 16, 22);                                          // open hatch
  ctx.fillStyle = '#5a6478'; for(let i = 0; i < 4; i++) ctx.fillRect(x + 116 + i * 6, y - 8 + i * 2, 6, 2);   // ramp
}


// ── the white bird on the island rock: it watches him from the vista, and flies off halfway through it ──
// (or when he comes near, if he never stopped to look). It faces left, towards him, and flies off that way, up over the sea.
const BIRD_PAL = {W: '#f4f8fa', S: '#b4c4d2', K: '#1a2230', O: '#e89a78', L: '#6a7480'};
const BIRD_SIT = ['....SW.......', '.....WW......', '.OOKWWW......', '....WWS......', '.....WW......', '......W......',
                  '......WW.....', '.....WWWW....', '....WWWWWWS..', '...WWWWWWSSS.', '...SWWWWSSSSS', '....SSSS...SS',
                  '.....L.L.....', '.....L.L.....', '....LL.LL....'];
const BIRD_BLINK = BIRD_SIT.map(r => r.replace('K', 'S'));
// in flight: two pairs of wings (it isn't quite a bird), beating out of step
const BIRD_UP = ['..W....W.......', '..WW...WW......', '...WW...WW.....', '....WW...WW..W.', 'SSSSWWWWWWWWKOO', '.....SSSSSS....'];
const BIRD_DOWN = ['...............', '...............', '...............', '.............W.', 'SSSSWWWWWWWWKOO', '....SWWSSWWS...',
                   '...WW...WW.....', '..W....W.......'];
const BIRD_PERCH = {x: SH1_ISLE.x + 30, y: SH1_ISLE.y};
function drawBirdRows(rows, x, y, flip){
  rows.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const ch = r[i]; if(ch === '.') continue;
    ctx.fillStyle = BIRD_PAL[ch]; ctx.fillRect(Math.round(x + (flip ? r.length - 1 - i : i)), Math.round(y + j), 1, 1); } });
}
function updateBird(B){
  if(B.flying === 0){
    const v = VIS.cur, half = v && v === VIS.spots[0] && VIS.t >= visEnd(v) / 2;
    const near = Math.abs(P.x - BIRD_PERCH.x) < 70 && Math.abs(P.y - BIRD_PERCH.y) < 60;
    if(half || near){ B.flying = 1; SND.sfx('step'); }
  } else if(B.flying < 400) B.flying++;
}
function drawBird(B){
  const f = B.flying, px = BIRD_PERCH.x - 6, py = BIRD_PERCH.y - 15;
  if(f === 0){ drawBirdRows((frame % 150) < 6 ? BIRD_BLINK : BIRD_SIT, px, py, false); return; }   // watching; now and then a blink
  if(f < 10){ drawBirdRows(BIRD_SIT, px, py + (f < 6 ? 1 : 0), false); return; }                   // crouches, then springs
  const t = f - 10, x = px - 2 - t * 1.1, y = py + 6 - t * 0.4 - t * t * 0.0012;                  // up and away over the sea
  if(y < camY - 20 || x < camX - 30) return;
  drawBirdRows(((t >> 2) & 1) ? BIRD_DOWN : BIRD_UP, x, y, true);
}

// ── shoals: small bright fish that crowd him in the water and push him back (DESIGN.md: drawn to her glow) ──
const FISH_COLS = ['#ff8a3a', '#ffd84a', '#ff6ab0', '#6affc8', '#ffb86a'];
function newShoal(x0, x1, n, seed){
  const R = rng(seed), fish = [];
  for(let i = 0; i < n; i++) fish.push({x: x0 + R() * 30, y: SH1_WATER + 4 + R() * 6, ox: (R() - 0.5) * 22, oy: (R() - 0.5) * 6, ph: R() * 6, col: FISH_COLS[i % FISH_COLS.length], vx: 0, vy: 0});
  return {x0, x1, cx: (x0 + x1) / 2, dir: 1, chase: false, cool: 0, fish};
}
function updateShoal(S){
  const inWater = P.y + P.h > SH1_WATER + 2, near = Math.abs(P.x + 5 - S.cx) < 64;
  const ahead = S.cx > P.x + 5 - 6;                          // they only come at him from in front (his right): once
                                                             // he's past them, they let him go
  S.chase = S.cool <= 0 && inWater && near && ahead && !isHidden() && P.x + 5 > S.x0 - 20 && P.x + 5 < S.x1 + 20;
  if(S.cool > 0) S.cool--;
  if(S.chase) S.cx += Math.sign(P.x + 5 - S.cx) * 1.5;
  else { S.cx += S.dir * 0.6; if(S.cx > S.x1){ S.cx = S.x1; S.dir = -1; } if(S.cx < S.x0){ S.cx = S.x0; S.dir = 1; } }
  const ty = S.chase ? Math.min(SH1_BED - 3, Math.max(SH1_WATER + 3, P.y + P.h - 8)) : SH1_WATER + 6;
  let touched = false;
  for(const f of S.fish){
    const tx = S.cx + f.ox + Math.sin(frame * 0.05 + f.ph) * 6, tyy = ty + f.oy + Math.sin(frame * 0.09 + f.ph) * 1.5;
    f.vx += (tx - f.x) * 0.02; f.vy += (tyy - f.y) * 0.03; f.vx *= 0.9; f.vy *= 0.85;
    f.x += f.vx; f.y = Math.max(SH1_WATER + 2, Math.min(SH1_BED - 2, f.y + f.vy));
    if(ov(P.x, P.y, P.w, P.h, f.x - 2, f.y - 1, 4, 3)) touched = true;
  }
  if(touched && S.chase && P.push <= 0){                     // a buzzing shove back along the way he came
    P.push = 26; P.pushV = -2.2; S.cool = 110; S.dir = 1; SND.sfx('drop');
    for(const f of S.fish) f.vx += (Math.random() - 0.5) * 4;
  }
}
function drawShoal(S){
  for(const f of S.fish){
    const x = Math.round(f.x), y = Math.round(f.y), d = f.vx >= 0 ? 1 : -1;
    ctx.fillStyle = f.col; ctx.fillRect(x - 2, y - 1, 4, 3);
    ctx.fillRect(x - 3 * d - (d < 0 ? 0 : 0), y - ((frame >> 3) & 1), 1, 2);                  // tail
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + d, y - 1, 1, 1);                               // eye
  }
}

// weed: drawn in front of him, so crouching inside it hides him from view as well
function drawWeed(h){
  for(let i = 0; i < 13; i++){
    const bx = h.x + 1 + i * 1.9, tall = h.h - 2 - ((i * 7) % 9), sway = Math.sin(frame * 0.04 + i * 0.8 + h.x) * 2;
    for(let k = 0; k < tall; k++){
      const u = k / tall, x = Math.round(bx + sway * u * u), y = h.y + h.h - k;
      plot(x, y, k > tall - 3 ? '#9aea6a' : (i & 1 ? '#3a9a4a' : '#2a7a3a'));
    }
  }
}

// the chamber's back wall, drawn live (it sinks): painted once like the rock around it, shown down to the floor
const SH1_SHAKE = [250, 352], SH1_SINK = [270, 350], SH1_OUT = 2770;   // mural frames: the rumble, the sinking; where he's gone
const SH1_WALL_IMG = (() => { const W = SH1_WALL, T = new Pix(W.w, W.h), N = noise2(23, 256);
  for(let y = 0; y < W.h; y++) for(let x = 0; x < W.w; x++){
    let t = shRockTone(W.x + x, W.y + y, W, N, 14); if(x < 2) t += 0.14; else if(x > W.w - 3) t -= 0.18;
    T.set(x, y, shBand(SH_MAT.rock, t)); }
  for(let x = 0; x < W.w; x++) T.set(x, 0, SH_MAT.rock[6]);
  return T.done(); })();
function drawWall(){ const W = SH1_WALL; if(W.h > 0) ctx.drawImage(SH1_WALL_IMG, 0, 0, W.w, W.h, W.x, W.y, W.w, W.h); }

// ── the door and the mural ──
function drawDoor(L){
  const D = SH1_DOOR, glow = L.door.reach >= 1 ? Math.min(1, L.door.open / 20) : 0;
  if(D.h <= 0) return;
  ctx.fillStyle = '#1a2a34'; ctx.fillRect(D.x, D.y, D.w, D.h);
  ctx.fillStyle = '#2e5a66'; ctx.fillRect(D.x + 1, D.y, 2, D.h);
  for(let y = D.y + 6; y < D.y + D.h; y += 10){ ctx.fillStyle = glow > 0 ? `rgba(120,255,230,${0.4 + glow * 0.6})` : '#3a7a84'; ctx.fillRect(D.x + 3, y, 6, 2); }
  const ly = D.y + D.h - 34;                                  // the lock: where her tentacle touches
  ctx.fillStyle = glow > 0 || (frame >> 4) & 1 ? '#8affe8' : '#3a7a84'; ctx.fillRect(D.x + 4, ly, 4, 4);
}
// five natural things around a jellyfish, carved, and a sixth picture cracked away (the device that combines them). t: frames since he reached it (0: not
// yet). She lights first; then each ingredient flashes in its own colour, in turn, and then all of them drain to
// colourless: none has been found yet.
const MURAL_INGR = [                                         // [colour, highlight] each, in the order he finds them
  ['#ffd84a', '#fff6c0'],   // the Shallows: a conch shell, yellow
  ['#ff7a3a', '#ffc08a'],   // the Reef: coral, orange
  ['#5ad07a', '#b4f0a0'],   // the Deep Run: kelp, green
  ['#b48aff', '#f4eeff'],   // the Wreck: a pearl, violet sheen
  ['#ff8ad0', '#fff0a0'],   // the Lost City: a flower, pink
];
const MURAL_STONE = '#6a625a', MURAL_EMPTY = '#958e84';
function mixHex(a, b, u){
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join('');
}
function muralColour(i, t, hi){
  const start = 70 + i * 14, c = MURAL_INGR[i][hi ? 1 : 0];
  if(t < start) return MURAL_STONE;
  if(t < start + 28) return (((t - start) >> 2) & 1) ? MURAL_STONE : c;      // flashing
  if(t < 170) return c;                                                       // all lit together, briefly
  return mixHex(c, MURAL_EMPTY, Math.min(1, (t - 170) / 40));                 // draining away
}
function drawMural(t){
  const M = SH1_MURAL, k = Math.min(1, t / 80);
  ctx.fillStyle = '#3a3634'; ctx.fillRect(M.x - 2, M.y - 2, M.w + 4, M.h + 4);
  ctx.fillStyle = '#4e4844'; ctx.fillRect(M.x, M.y, M.w, M.h);
  const her = c => t > 0 ? c : MURAL_STONE;
  const cx = M.x + M.w / 2, cy = M.y + M.h / 2;
  // the jellyfish at the centre
  ctx.fillStyle = her(JELLY_COL[1]); for(let dx = -5; dx <= 5; dx++){ const hh = Math.round(4 * Math.sqrt(1 - (dx / 5.5) ** 2)); ctx.fillRect(cx + dx, cy - hh, 1, hh); }
  for(const dx of [-3, -1, 1, 3]) for(let k2 = 0; k2 < 6; k2++) plot(cx + dx + Math.round(Math.sin(k2 + dx) * 0.6), cy + 1 + k2, her(JELLY_COL[0]));
  // the six around her
  const spots = [[-26, -12], [0, -16], [26, -12], [-26, 12], [0, 18], [26, 12]];
  const px1 = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
  const icons = [
    (x, y, c, h) => {                                                                   // a conch: pointed spire, wide body, flared lip
      ['...c...', '..chc..', '.chccc.', 'cccchcc', '.ccccch', '..chccc', '....cc.'].forEach((row, r) => {
        for(let k = 0; k < 7; k++) if(row[k] !== '.') px1(x - 3 + k, y - 3 + r, row[k] === 'h' ? h : c); }); },
    (x, y, c, h) => {                                                                   // coral: sharp branches
      ctx.fillStyle = c; ctx.fillRect(x, y - 1, 1, 5);
      for(let k = 1; k <= 3; k++){ px1(x - k, y + 1 - k, c); px1(x + k, y - k, c); }
      px1(x - 1, y - 3, c); px1(x - 1, y - 4, c); px1(x, y - 2, c);
      px1(x - 3, y - 2, h); px1(x + 3, y - 3, h); px1(x - 1, y - 4, h); },
    (x, y, c, h) => {                                                                   // kelp: one long wavy strand
      for(let i = 0; i < 10; i++) px1(x + Math.round(Math.sin(i * 0.8) * 1.5), y + 4 - i, i > 7 ? h : c);
      px1(x + 2, y, c); px1(x - 2, y - 3, c); },
    (x, y, c, h) => {                                                                   // a pearl: big and round, with a shine
      ctx.fillStyle = c; ctx.fillRect(x - 2, y - 3, 5, 7); ctx.fillRect(x - 3, y - 2, 7, 5);
      ctx.fillStyle = h; ctx.fillRect(x - 1, y - 2, 2, 1); px1(x - 2, y - 1, h); },
    (x, y, c, h) => { ctx.fillStyle = c; ctx.fillRect(x - 2, y - 1, 5, 3); ctx.fillRect(x - 1, y - 2, 3, 5); px1(x, y, h); },      // a flower
    (x, y) => { ctx.fillStyle = '#3a3634'; ctx.fillRect(x - 3, y - 3, 7, 7); ctx.fillStyle = '#5a524c'; ctx.fillRect(x - 2, y - 1, 2, 1); ctx.fillRect(x + 1, y + 1, 2, 1); },   // cracked away: what combines them
  ];
  spots.forEach(([dx, dy], i) => icons[i](Math.round(cx + dx), Math.round(cy + dy), i < 5 ? muralColour(i, t, 0) : 0, i < 5 ? muralColour(i, t, 1) : 0));
  if(k > 0){ ctx.fillStyle = `rgba(120,255,230,${(0.15 * k * (0.7 + 0.3 * Math.sin(frame * 0.1))).toFixed(2)})`; ctx.fillRect(M.x - 6, M.y - 6, M.w + 12, M.h + 12); }
}

// ── what the level teaches, and where to head (game/guide.js shows them, the same in every level) ──
// (no hint for putting them together: that part is for working out; the arrow only comes if he's stuck)
SH1.hints = [
  {x: 340, text: 'JUMP FROM STONE TO STONE'},
  {x: 680, text: 'STEP OFF THE EDGE'},
  {x: 1172, text: 'FISH! CROUCH IN THE WEED TO HIDE'},
  {x: 1590, text: TOUCH ? 'TAP DOWN TO CROUCH. CRAWL UNDER' : 'HOLD DOWN TO CROUCH. CRAWL UNDER'},
];
// places to stop and look (engine/vistas.js): the top step, where the camera drifts out over the lagoon to
// the island, so a patient player can see the way before the arrow ever comes. His thoughts: placeholders.
const SH1_VISTAS = [
  {x: 1966, y: 204, face: 1, look: [235, 115], lines: ['THEY ARE WATCHING', {text: 'YOU WILL CRAWL IN THE END', voice: 'old'}]}   // his thought; then not his,
];
SH1.guides = [
  {x: 398, y: 298},            // the first slab
  {x: 790, y: 180},            // the headland's edge
  {x: 1080, y: 306},           // the island
  {x: 1580, y: 316},           // the sandbar, past the fish
  {x: 1760, y: 316},           // beyond the crawl rock
  {x: 1960, y: 180},           // the top step
  {x: 2264, y: 302},           // the island in the lagoon
  {x: 2422, y: 312},           // out of the arch
  {x: 2546, y: 216},           // the door
];

const PLAY_LANDING = {
  start(L){
    L.shoals = [newShoal(1190, 1540, 8, 2),          // FISH
                newShoal(2000, 2300, 10, 3)];        // the lagoon: too wide to wade, so glide
    L.reunited = false;
    L.door = {reach: 0, open: 0}; L.mural = 0; L.ping = 0; L.bird = {flying: 0};
    SH1_DOOR.y = 240; SH1_DOOR.h = 60; SH1_WALL.y = 240; SH1_WALL.h = 60; L.exit = false; L.camBase = null;
    L.noChute = true;                                // she sleeps on his back until he stands on the headland
    JELLY.onOpen = () => { if(LEVEL === SH1) L.reunited = true; };
  },
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy),
  hideHUD: () => true,
  hold(){                                            // the mural scene: he stands still while it plays (until the wall is down)
    return LEVEL.mural > 0 && !LEVEL.exit;
  },
  tick(){
    const L = LEVEL;
    if(L.mural > 0 && !gameover){
      L.mural++;
      const m = L.mural;
      if(m === 2){ P.vx = 0; SND.sfx('orb'); }
      if(m === 225){ L.ping = 1; SND.sfx('chute'); }
      if(L.ping > 0) L.ping++;
      // the back wall: a rumble, then it sinks into the floor, shaking, throwing up grit
      if(m >= SH1_SHAKE[0] && m < SH1_SHAKE[1]){
        if(L.camBase === null) L.camBase = [camX, camY];
        const a = m < SH1_SINK[0] ? 0.6 : 1.4;
        camX = L.camBase[0] + Math.round((Math.random() - 0.5) * 2 * a); camY = L.camBase[1] + Math.round((Math.random() - 0.5) * 2 * a);
        if(m % 9 === 0) SND.sfx('land');
      } else if(m === SH1_SHAKE[1]){ camX = L.camBase[0]; camY = L.camBase[1]; }
      if(m >= SH1_SINK[0] && SH1_WALL.h > 0){
        const sunk = Math.min(60, (m - SH1_SINK[0]) * 60 / (SH1_SINK[1] - SH1_SINK[0]));
        SH1_WALL.y = 240 + sunk; SH1_WALL.h = 60 - sunk;
        if(m % 3 === 0) burst(SH1_WALL.x + 2 + Math.random() * 12, 299, Math.random() < 0.5 ? '#8a7c6a' : '#c2b49c', 1);
      }
      if(m === SH1_SINK[1] + 10){ L.exit = true; P.dir = 1; }
      // then he walks out through the gap, into the daylight
      if(L.exit){ for(const k in K) K[k] = false; K.ArrowRight = true; P.runT = 0;
        if(P.x > SH1_OUT){ gameover = true; win = true; overAt = frame; K.ArrowRight = false; SND.sfx('win'); } }
    }
  },
  update(){
    const L = LEVEL;
    for(const S of L.shoals) updateShoal(S);
    updateBird(L.bird);
    if(L.noChute && P.grnd && P.x >= SH1_HEAD.x && P.x < SH1_HEAD.x + SH1_HEAD.w) L.noChute = false;
    // the door: near it on the ground, she reaches out; then it slides up into the rock
    const D = L.door;
    if(D.reach === 0 && P.grnd && P.x + P.w > SH1_DOOR.x - 30){ D.reach = 0.001; P.vx = 0; }
    if(D.reach > 0 && D.reach < 1){ D.reach = Math.min(1, D.reach + 0.025); if(D.reach >= 1) SND.sfx('orb'); }
    if(D.reach >= 1 && SH1_DOOR.h > 0){ D.open++; if(D.open > 20){ SH1_DOOR.h = Math.max(0, SH1_DOOR.h - 1.5); } }
    // the mural: inside the chamber, walk up to it
    if(L.mural === 0 && SH1_DOOR.h <= 0 && P.x > SH1_MURAL.x - 6){ L.mural = 1; }
  },
  drawWorld(){
    const L = LEVEL;
    drawKestrel();
    for(const S of L.shoals) drawShoal(S);
    drawBird(L.bird);
    drawDoor(L);
    drawMural(L.mural);
    drawWall();
  },
  drawWorldFront(){
    const L = LEVEL;
    for(const h of SH1.hides) drawWeed(h);
    if(L.door.reach > 0 && (L.door.reach < 1 || L.door.open < 40)) drawTentacle(SH1_DOOR.x + 6, SH1_DOOR.y + SH1_DOOR.h - 32, L.door.reach);
    if(L.mural > 30 && L.mural < 100) drawTentacle(SH1_MURAL.x + SH1_MURAL.w / 2, SH1_MURAL.y + SH1_MURAL.h / 2, Math.min(1, (L.mural - 30) / 40));
  },
  drawOverlay(){
    const L = LEVEL;
    if(L.ping > 0){                                  // the sonar's ping, rippling out from him
      const sx = P.x + 5 - camX, sy = P.y + 8 - camY;
      for(const off of [0, 25, 50]){
        const r = (L.ping - off) * 2.2; if(r <= 0 || r > 260) continue;
        ctx.strokeStyle = `rgba(120,255,200,${Math.max(0, 1 - r / 260).toFixed(2)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(Math.round(sx), Math.round(sy), r, 0, 7); ctx.stroke();
      }
    }
  },
  endDelay: () => 30,
};
SH1.play = PLAY_LANDING;

// its end: the sonar has found two places (the map that will show them is still to come)
function drawLandingEnd(t){
  ctx.fillStyle = 'rgba(2,10,14,0.88)'; ctx.fillRect(40, 56, VW - 80, 84);
  ctx.fillStyle = '#4ae0c4'; ctx.fillRect(40, 56, VW - 80, 1); ctx.fillRect(40, 139, VW - 80, 1);
  pxc('THE SONAR HAS FOUND TWO PLACES', 68, '#8affe8');
  pxc('THE SHALLOWS', 86, '#ffd84a');
  pxc('THE REEF', 98, '#ff9ad8');
  pxc('THE MAP IS STILL TO COME', 116, '#4a6a78');
  if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 128, '#6a7498');
}
