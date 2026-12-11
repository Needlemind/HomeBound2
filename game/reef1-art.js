// ═══ The Reef, level 1: how it looks (the play is in game/reef1.js; the Reef's shared look in game/reef-art.js) ═══
// The crags as the Shallows' last view promised them: dark red to burnt orange, spiked, rooted in grey silt, open water
// between. Kelp and red weed swaying with the tide (leaning back before each surge: the tell); dark fish; the
// lancers; the big fish; her door in the foot of the last crag, in a frame of the makers' stone; past it the reef's
// floor ends, and below it nothing but dark.
//   drawR1World    behind him: kelp, fish, the lancers, the big fish, the door and its frame, the dark past the lip
//   drawR1Front    in front of him: the weed he hides in, a few kelp stalks
//   drawR1FG       nearer still (screen space): dark crags sliding past

reefWater(R1, {drift: () => r1Tide() * 1.6 * r1TideK(camX + VW / 2)});            // (the snow pushed by the tide)

const R1_KELP = [[110, 40], [150, 30], [236, 46], [500, 34], [690, 40], [716, 28], [1320, 44], [1400, 36], [1520, 48], [1720, 30],
  [1950, 42], [2130, 36], [2160, 26], [2420, 40]];                     // [x, height] behind him
const R1_KELP_FRONT = [[200, 50], [650, 44], [1480, 52], [2140, 46]];  // in front, dark
const R1_FG = [[420, 90, 70, 37], [1260, 120, 96, 53], [2000, 100, 80, 71]];   // [x, w, h, seed]: near crags, dark, sliding past
// pinned to the world, nearer than he is (engine/depth.js, at the Reef's near depth): each stands at its x, rooted
// below the sea bed (R1_FG_FOOT), moving faster than the world both ways about the middle of the screen, so as he
// climbs it sinks away below; out of focus and in shadow. Low enough that on the bed it never hides him
const R1_FG_FOOT = 318;
let R1_LIFE = {t: 0};
function r1LifeReset(){ R1_LIFE = {t: 0}; }
function r1LifeTick(){ R1_LIFE.t++; }

function r1Kelp(x, h, ph, dark){                                // a stalk leaning with the tide, blades off it
  const bed = r1Bed(x), lean = r1TideLean(x);
  for(let j = 0; j < h; j++){ const u = j / h, sway = (Math.sin(j * 0.07 + frame * 0.02 + ph) * 3 - lean * 9) * u, xx = Math.round(x + sway), y = bed - j;
    ctx.fillStyle = dark ? '#0c1410' : '#2a3a1e'; ctx.fillRect(xx, y, 2, 1);
    if(j % 5 === 2 && j > 4){ const side = (j / 5 | 0) & 1 ? 1 : -1;
      ctx.fillStyle = dark ? '#101a14' : (j > h * 0.6 ? '#4a5a28' : '#34461e'); ctx.fillRect(xx + (side > 0 ? 2 : -3), y, 3, 1); ctx.fillRect(xx + (side > 0 ? 4 : -4), y + 1, 1, 1); } }
}
function drawReefWeed(h){                                        // red weed, thick, in front of him: crouched in it he is hidden
  const lean = r1TideLean(h.x);
  for(let i = 0; i < 14; i++){ const bx = h.x + 1 + i * (h.w - 2) / 13, tall = h.h - 2 - ((i * 7) % 9);
    for(let k = 0; k < tall; k++){ const u = k / tall, x = Math.round(bx + (Math.sin(frame * 0.04 + i * 0.8 + h.x) * 2 - lean * 4) * u * u), y = h.y + h.h - k;
      plot(x, y, k > tall - 3 ? '#e0603a' : i & 1 ? '#8a2a20' : '#6a1e1a'); }
    if(i % 3 === 0){ const tx = Math.round(bx - lean * 4), ty = h.y + h.h - tall; plot(tx - 1, ty, '#ff8a5a'); plot(tx + 1, ty + 1, '#c84a2a'); } }
}
function drawR1Door(){                                           // the makers' frame round her door: posts and a lintel of cut stone
  const D = R1_DOOR, x0 = D.x - 6, top = D.y0 - 10;
  for(let y = top; y < 256; y++) for(const [px, w] of [[x0, 6], [D.x + D.w, 4]]) for(let i = 0; i < w; i++){
    const band = (y - top) % 8 === 0, e = i === 0 ? 0.25 : i === w - 1 ? -0.25 : 0;
    ctx.fillStyle = shBand(REEF_STONE, 0.5 + e + (band ? -0.3 : 0) + (hash2(px + i, y) - 0.5) * 0.15); ctx.fillRect(px + i, y, 1, 1); }
  for(let i = 0; i < D.w + 12; i++) for(let j = 0; j < 10; j++){ const e = j === 0 ? 0.35 : j === 9 ? -0.3 : 0;
    ctx.fillStyle = shBand(REEF_STONE, 0.45 + e + (hash2(x0 + i, top + j) - 0.5) * 0.15); ctx.fillRect(x0 + i, top + j, 1, 1); }
  const g = frame % 120 < 60 ? 0.5 : 0.3; ctx.fillStyle = `rgba(120,255,230,${g})`;          // her glyph on the lintel
  for(const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [0, 2], [-1, 3], [1, 3], [0, 4]]) ctx.fillRect(D.x + D.w / 2 + dx, top + 3 + dy, 1, 1);
}
function drawR1Dark(){                                           // past the lip: the floor ends, and below it the dark
  const x0 = R1_LAST.lip, g = ctx.createLinearGradient(0, 240, 0, 300);
  g.addColorStop(0, 'rgba(2,6,10,0)'); g.addColorStop(1, 'rgba(2,6,10,1)');
  ctx.fillStyle = g; ctx.fillRect(x0, 240, 100, 60); ctx.fillStyle = '#02060a'; ctx.fillRect(x0, 300, 100, R1.h - 300);
  const sx = ctx.createLinearGradient(x0 - 50, 0, x0, 0);                    // and the cave itself darkening toward it
  sx.addColorStop(0, 'rgba(2,6,10,0)'); sx.addColorStop(1, 'rgba(2,6,10,0.7)'); ctx.fillStyle = sx; ctx.fillRect(x0 - 50, R1_LAST.roof, 50, 256 - R1_LAST.roof);
  for(let x = x0; x < x0 + 4; x++) for(let y = 256; y < 268; y++) if(hash2(x, y) < 0.5) plot(x, y, '#1a2329');   // the lip's broken edge
}

function drawR1World(L){
  for(const [x, h] of R1_KELP) if(x > camX - 20 && x < camX + VW + 20) r1Kelp(x, h, x * 0.13, false);
  for(const S of R1_SHOALS) drawShoal(S);
  drawR1Door(); drawAlienDoor(R1_DOOR);
  R1_LANCERS.forEach(drawLancer);
  drawBigFish(R1_FISH);
  drawR1Dark();
}
function drawR1Front(L){
  for(const h of R1.hides) drawReefWeed(h);
  for(const [x, h] of R1_KELP_FRONT) if(x > camX - 20 && x < camX + VW + 20) r1Kelp(x, h, x * 0.09, true);
}
function drawR1FG(cx, cy){
  const z = REEF_Z.near, bot = Math.round(depthY(R1_FG_FOOT, z, cy));
  depthWarm('r1-fg', () => R1_FG.map(([x, w, h, seed]) => [reefCragImg(seed, w, h), z, {keep: 0.6}]));
  depthLayer(z, () => {                                       // (engine/depth.js: baked while the focus is still)
    for(const [x, w, h, seed] of R1_FG){ const sx = Math.round(depthX(x - w / 2, z, cx));
      if(sx > VW + 30 || sx + w + 60 < 0 || bot - h - REEF_CRAG_PAD > VH) continue;
      depthDraw(reefCragImg(seed, w, h), sx - REEF_CRAG_PAD, bot - h - REEF_CRAG_PAD); } }, {baked: true, keep: 0.6});
}
