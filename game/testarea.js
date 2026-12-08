// ═══ The test area: a stretch of shore and shallow water to try the engine in ═══
// Not part of the story. It exists so the game runs from day one, and so new engine pieces (swimming,
// currents, the jelly, puzzle parts, the sonar map) have somewhere to be tried before a real area uses them.
// Left: the rocks where the Kestrel came down. Middle: a sheltered pool, deep enough to swim.
// Right: a reef of ledges stepping up out of the water to the way on.

const TA = newLevel(1600, 400, {x:1540, y:228});
LEVEL = TA;
TA.water = 300;                     // the surface line (engine/water.js and inLevelWater in engine/player.js)
TA.waterX = [520, 1300];            // the pool spans these x
TA.lights = [];                     // nothing glowing to reflect yet
TA.waterBubbles = true;

// the landing rocks
solid(0, 260, 520, 140);
solid(140, 236, 120, 24);
plat(300, 210, 60); plat(390, 190, 50);
// the pool's floor, with rocks and steps to climb out by. The engine's swimming is basic for now (he sinks,
// and jumps off the bottom; once out of the water a jump falls short), so every ledge is within reach of a rock
// beneath it. When full swimming comes into the engine, this pool is where to try it.
solid(520, 345, 780, 55);
solid(520, 315, 40, 30);            // a step up to the landing rocks
solid(700, 332, 120, 13);
solid(960, 322, 70, 23);
solid(1240, 315, 60, 30);           // a step up to the reef
// ledges just above the water
plat(530, 280, 40); plat(600, 286, 40);
plat(735, 286, 50); plat(955, 284, 50);
plat(1100, 286, 50); plat(1170, 284, 50); plat(1240, 282, 50);
// the reef rising out of the water on the right
solid(1300, 290, 300, 110);
solid(1380, 262, 60, 28);
solid(1460, 228, 140, 34);

orbRow(150, 236, 6, 14);
orbRow(400, 190, 4, 10);
orbRow(730, 332, 6, 12);            // on the pool floor: swim down for them
orbRow(1110, 286, 4, 12);
orbRow(1470, 228, 4, 14);

TA.colliders = [...TA.solids, ...TA.plats];
TA.spawn = {x:60, y:230};
TA.pace = {walk:1.15, run:0.8, delay:12, ramp:30};      // trying a quicker pace here, as the Deep Run might have

// ── painting it ──
const TA_ROCK = ['#0a1a20', '#12303a', '#1c4a52', '#2a6a6a', '#4a9488'];
const TA_SKY = ['#02060e', '#061424', '#0a2438', '#123a52', '#1e566a'];

function buildTestTerrain(L){
  const T = new Pix(L.w, L.h), R = rng(7), N = noise2(11, 64);
  for(const s of L.solids){
    for(let y = s.y; y < s.y + s.h; y++) for(let x = s.x; x < s.x + s.w; x++){
      const depth = (y - s.y) / 40, grain = N(x * 0.05, y * 0.05) * 0.25;
      T.set(x, y, ramp(TA_ROCK, 0.85 - depth + grain, x, y));
    }
    for(let x = s.x; x < s.x + s.w; x++){ T.set(x, s.y, '#7ac4b0'); if(R() < 0.3) T.set(x, s.y - 1, '#3a8a6a'); }   // a lit edge and a little weed
  }
  for(const p of L.plats) for(let x = p.x; x < p.x + p.w; x++){
    T.set(x, p.y, '#9ad4c0'); T.set(x, p.y + 1, '#2a6a6a'); T.set(x, p.y + 2, x & 1 ? '#12303a' : '#1c4a52');
  }
  return T.done();
}

function drawTestBackground(cx, cy){
  for(let y = 0; y < VH; y++){
    const t = (y + cy * 0.3) / 260;
    for(let x = 0; x < VW; x += 4){ ctx.fillStyle = ramp(TA_SKY, t, x >> 2, y); ctx.fillRect(x, y, 4, 1); }
  }
  const hz = Math.round(230 - cy * 0.3);                 // the far horizon of the open sea
  if(hz < VH){ ctx.fillStyle = '#0a2030'; ctx.fillRect(0, hz, VW, VH - hz);
    for(let x = 0; x < VW; x++) if(((x + (cx >> 3) + (frame >> 4)) % 7) === 0){ ctx.fillStyle = '#2a5a6a'; ctx.fillRect(x, hz + 1, 2, 1); } }
}

const PLAY_TEST = {
  drawBackground: (cx, cy) => drawTestBackground(cx, cy),
};
TA.play = PLAY_TEST;
