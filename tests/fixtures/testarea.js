// ═══ The test area: a stretch of shore and shallow water to try the engine in (a test fixture) ═══
// Not part of the game: it was the game's workbench while it was made, and left it (the owner's, 2026-12-16). It lives
// on here for tests/stones.js alone, which loads it into the running page and adds it to LEVELS, to try the stone kit's
// rules each on a station of its own.
// Left: the rocks where the Kestrel came down. Middle: a sheltered pool, deep enough to swim.
// Right: a reef of ledges stepping up out of the water. Beyond it, THE STONES: stations for carrying stones and
// setting them in sockets that work spouts (kit.js; for the Shallows' level 3), one rule each, then the way on.

const TA = newLevel(2900, 400, {x:2860, y:260});
LEVEL = TA;                         // (the builders below add to LEVEL)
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


// ── THE STONES ── (each station's rule is written over it)
// 1 CARRY: a stone, a socket, its spout up to a ledge
solid(1600, 260, 180, 140);
solid(1780, 150, 120, 250);                         // the ledge: no jump reaches it
// 2 UP WITH IT: two stones, two sockets, a spout to a step and one from the step to a high ledge. The stone that
// works the first spout stays below; take the other up with you (or drop it in the spout: it rides up alone)
solid(1900, 260, 160, 140);
solid(2060, 170, 60, 230);                          // the step
solid(2120, 60, 130, 340);                          // the high ledge
// 3 ONE PIPE: two sockets on one pipe; stones in both and both spouts sputter
solid(2250, 260, 190, 140);
plat(2324, 190, 30);                                // where the first spout leads: nowhere much
solid(2440, 120, 160, 280);                         // where the second leads
// 4 NOTHING IS LOST: a crack a stone fits down and he doesn't; drop it in and it's washed back home
solid(2600, 260, 60, 140);
solid(2669, 260, 231, 140);                         // (the crack: 2660 to 2669)
const TA_SOCKETS = [newSocket({x: 1740, y: 260}), newSocket({x: 2020, y: 260}), newSocket({x: 2080, y: 170}),
  newSocket({x: 2288, y: 260, pipe: 'a'}), newSocket({x: 2400, y: 260, pipe: 'a'})];
const TA_SPOUTS = [[1756, 260, 130], [2036, 260, 150], [2096, 170, 40], [2300, 260, 170], [2416, 260, 100]].map(([x, base, top], i) =>
  newSpout({x, base, top, out: 1, on: () => socketOn(TA_CARRY, TA_SOCKETS[i]), sputter: () => !!TA_SOCKETS[i].stone && socketSputters(TA_CARRY, TA_SOCKETS[i])}));
const TA_CARRY = {
  stones: [{x: 1650, y: 260}, {x: 1925, y: 260}, {x: 1950, y: 260}, {x: 2260, y: 260}, {x: 2272, y: 260}, {x: 2630, y: 260}].map(newCarryStone),
  sockets: TA_SOCKETS, spouts: TA_SPOUTS,
  lost: s => s.x > 2652 && s.x < 2672 && s.y > 262,
  onSeat(k, ok){ if(k.pipe) watcherReact(TA_WATCHER, ok ? 'yes' : 'no'); },
};
const TA_WATCHER = newWatcher({x: 2372, y: 214});
TA.backs = [];
const TA_SIGNS = [[1606, 'CARRY: DOWN BY A STONE'], [1906, 'UP WITH IT'], [2256, 'ONE PIPE'], [2606, 'NOTHING IS LOST']];

TA.colliders = [...TA.solids, ...TA.plats];
TA.spawn = {x:60, y:230};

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
  start(){ carryReset(TA_CARRY); TA_SPOUTS.forEach(S => S.k = 0); },
  drawBackground: (cx, cy) => drawTestBackground(cx, cy),
  downTaken: () => carryTakesDown(TA_CARRY),
  speed: () => spoutSlows(TA_SPOUTS),
  update(){ watchersHerald([TA_WATCHER]); updateCarry(TA_CARRY); for(const S of TA_SPOUTS) updateSpout(S); },
  drawWorld(){
    for(const [x, t] of TA_SIGNS) px(t, x, 236, '#7ac4b0');
    ctx.fillStyle = '#12303a'; ctx.fillRect(2365, 214, 14, 46);               // the watcher's post (in view of both sockets)
    drawWatcher(TA_WATCHER);
    drawCarry(TA_CARRY);
  },
  drawWorldFront(){ for(const S of TA_SPOUTS) drawSpout(S); if(P.carry) drawCarryStone(P.carry, TA_CARRY); },
};
TA.play = PLAY_TEST;

// its entry, last in LEVELS while a test runs (never in the game)
LEVELS.push({L: TA, num: LEVELS.length + 1, name: 'TEST AREA', password: 'BENCH', hint: '', song: 'crags', noJukebox: true,
  build(){ this.terrain = buildTestTerrain(TA); }});
