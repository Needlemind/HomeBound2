// ═══ The swing: her tentacle thrown and caught (DESIGN.md, the Wreck) ═══
// The Wreck's power. Like every power of hers it is her act, not a button: when he is in the air, below an anchor,
// in reach of it and moving towards it (not still rising hard), she throws a tentacle from his pack and catches it,
// and he swings beneath it. Left and Right pump; Jump (a fresh press) leaps off with the swing's speed, so when to
// let go is the skill; Down drops straight, as Down lets go of the chute. Landing on something ends it too, so an arc
// that sweeps his feet onto a ledge sets him down there. If she is the chute when an anchor comes in reach she closes
// her bell to take it (glide, catch, swing, leap, glide). The leap's speed is his until the chute opens: the chute
// takes it (every glide is the same length: DESIGN.md, section 3).
//
// A level that has the swing lists its anchors: L.anchors = [{x, y}] (the middle of a ring; the ship's own fittings in
// the Wreck). Nothing else: no anchors, no swing. swingInReach(A) says whether she could take A from where he is now
// (a level glints it). P.swing while swinging: {a (the anchor), r, ang (from straight down, + to the east), w, t}.

const SWING = {reach: 58, g: 0.32, pump: 0.05, damp: 0.996, maxA: 1.5, offVy: -1.8, flingMax: 3.4, flingK: 0.985,
  again: 40, rise: -1.5, throwT: 6, minR: 16, hy: 6};
const SWG = {last: null, lastT: -999, jumpWas: false, n: 0};
const swingPt = () => ({x: P.x + 5, y: P.y + SWING.hy});                 // where her tentacle leaves his pack (the pendulum's bob)
const swingJump = () => !!(K['Space'] || K['ArrowUp'] || K['KeyW']);
const swingDir = () => (K['ArrowLeft'] || K['KeyA']) ? -1 : (K['ArrowRight'] || K['KeyD']) ? 1 : 0;
// could she take A now? (above him, in reach)
function swingInReach(A, slack = 0){ const h = swingPt(), dx = A.x - h.x, dy = h.y - A.y; return dy > 6 && dx * dx + dy * dy <= (SWING.reach + slack) ** 2; }
// the anchor she would take this frame, if any
function swingPick(){
  const h = swingPt(); let best = null, bd = 1e9;
  for(const A of LEVEL.anchors || []){
    if(A === SWG.last && frame - SWG.lastT < SWING.again) continue;   // (not straight back onto the one he has just left)
    if(A.off) continue;
    const dx = A.x - h.x, dy = h.y - A.y; if(dy < 8) continue;
    const d = Math.hypot(dx, dy); if(d > SWING.reach) continue;
    if(dx * P.vx < -6 && Math.abs(dx) > 10) continue;                   // moving away from it
    if(d < bd){ bd = d; best = A; } }
  return best;
}
function swingCatch(A){
  const h = swingPt(), r = Math.max(SWING.minR, Math.hypot(h.x - A.x, h.y - A.y)), ang = Math.atan2(h.x - A.x, h.y - A.y);
  const vt = P.vx * Math.cos(ang) - P.vy * Math.sin(ang);
  if(P.chute){ P.chute = false; P.fold = 8; P.foldX = P.x; P.foldY = P.y; }   // she closes her bell to take it
  P.fling = 0; P.runT = 0;
  P.swing = {a: A, r, ang, w: vt / r, t: 0};
  SND.sfx('flick', 0.7, kitPan(A.x), 0.7); SND.sfx('chute', 1.6, kitPan(A.x), 0.25);
  SWG.n++; TL('ev', 'swing', {x: Math.round(A.x), y: Math.round(A.y)});
  if(LEVEL.onSwing) LEVEL.onSwing(A, SWG.n);
}
function swingLetGo(leap){
  const S = P.swing; if(!S) return;
  P.swing = null; SWG.last = S.a; SWG.lastT = frame;
  if(leap){ P.fling = Math.max(-SWING.flingMax, Math.min(SWING.flingMax, P.vx)); P.vy = Math.max(-7, Math.min(3, P.vy + SWING.offVy)); SND.sfx('jump', 0, 0, 0.6); }
  else { P.fling = 0; P.vx = 0; P.vy = Math.max(P.vy, 0.5); SND.sfx('drop'); }
  P.leaveB = P.y + P.h; P.apexY = P.y;                                   // (the chute opens after a fall from here, as off a ledge)
  if(LEVEL.onLetGo) LEVEL.onLetGo(S.a, leap);
}
// one frame of the pendulum: set his speed so the engine's step carries him along the arc (and stops him at a wall)
function swingStep(){
  const S = P.swing, A = S.a, dir = swingDir();
  const acc = (-SWING.g * Math.sin(S.ang) + dir * SWING.pump * Math.cos(S.ang)) / S.r;
  S.w = (S.w + acc) * SWING.damp;
  let ang = S.ang + S.w;
  if(ang > SWING.maxA){ ang = SWING.maxA; S.w = Math.min(S.w, 0) * 0.5; }
  if(ang < -SWING.maxA){ ang = -SWING.maxA; S.w = Math.max(S.w, 0) * 0.5; }
  const h = swingPt(), tx = A.x + S.r * Math.sin(ang), ty = A.y + S.r * Math.cos(ang);
  P.vx = tx - h.x; P.vy = ty - h.y; S.ang = ang;
  if(Math.abs(S.w) > 0.004) P.dir = S.w > 0 ? 1 : -1; else if(dir) P.dir = dir;
}

const SWING_ABILITY = defineAbility({
  id: 'swing',
  fields: {swing: null, fling: 0},
  has: () => !!LEVEL.anchors && !LEVEL.noSwing && !P.carry && !JELLY.away,
  reset(){ P.swing = null; P.fling = 0; SWG.last = null; SWG.lastT = -999; SWG.jumpWas = swingJump(); SWG.n = 0; },
  onInput(down){
    const j = swingJump();
    if(P.swing){ if(j && !SWG.jumpWas) swingLetGo(true); else if(down) swingLetGo(false); }
    SWG.jumpWas = j;
  },
  onGravity(){
    if(P.swing){ swingStep(); return true; }
    if(P.fling){ if(P.chute){ P.fling = 0; return false; }                // the chute takes his speed
      const dir = swingDir(); P.vx = P.fling + dir * 0.35; P.fling *= dir && Math.sign(dir) !== Math.sign(P.fling) ? 0.9 : SWING.flingK;
      if(Math.abs(P.fling) < 0.3) P.fling = 0; }
    return false;
  },
  onLand(){ if(P.swing){ P.swing = null; SWG.last = null; } P.fling = 0; },
  onAir(inWater){
    if(P.swing || inWater || !SWING_ABILITY.has() || P.vy < SWING.rise) return;
    const A = swingPick(); if(A) swingCatch(A);
  },
  onTick(){
    const S = P.swing; if(!S) return; S.t++;
    const h = swingPt(), dx = h.x - S.a.x, dy = h.y - S.a.y, d = Math.hypot(dx, dy);   // where the step really put him
    if(d > S.r + 6 || d < S.r * 0.5){ swingLetGo(false); return; }      // (knocked off the arc: she lets go)
    const real = Math.atan2(dx, dy); if(Math.abs(real - S.ang) > 0.02){ S.w *= -0.25; S.ang = real; }   // a wall: a bump, back
  },
  pose: () => P.swing ? 'hang' : null,
  drawBack(){ if(P.swing) drawSwingLine(P.swing); },
});

// her tentacle, from his pack to the ring, taut (a little sag), her colour (bleached in the Wreck); flung out over its
// first frames; wrapped twice round the ring
function drawSwingLine(S){
  const from = {x: Math.round(P.x) + (P.dir > 0 ? -2 : 12), y: Math.round(P.y) + 6}, A = S.a, u = Math.min(1, (S.t + 1) / SWING.throwT);
  const C = JELLY.grey ? JELLY_GREY : JELLY.bleach > 0 ? jellyBleachCols(JELLY.bleach) : JELLY_COL;
  const ex = from.x + (A.x - from.x) * u, ey = from.y + (A.y + 2 - from.y) * u, n = 14;
  let x0 = from.x, y0 = from.y;
  for(let i = 1; i <= n; i++){ const v = i / n, sag = Math.sin(v * Math.PI) * (u < 1 ? 4 : 1.5);
    const x = from.x + (ex - from.x) * v, y = from.y + (ey - from.y) * v + sag;
    line(x0, y0, x, y, C[1]); line(x0 + 1, y0, x + 1, y, i & 1 ? C[0] : C[2]); x0 = x; y0 = y; }
  if(u >= 1){ plot(A.x - 2, A.y + 1, C[0]); plot(A.x + 2, A.y + 1, C[0]); plot(A.x - 1, A.y + 3, C[1]); plot(A.x + 1, A.y + 3, C[1]); }
}
