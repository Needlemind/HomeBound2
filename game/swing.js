// ═══ The swing: her tentacle thrown and caught (DESIGN.md, the Wreck) ═══
// The Wreck's power. Like every power of hers it is her act, not a button: when he is in the air, below an anchor,
// in reach of it and moving towards it (not still rising hard), she shoots a tentacle from his pack like a sticky web
// (`P.shot`, a few frames in flight; he falls on meanwhile); it sticks to the ring, and he swings beneath it. The line
// is never short (`SWING.minR`: shorter, she pays it out as he takes it), so every swing is long, slow and easy: a joy,
// not a test (the owner's). Left and Right pump; Jump (a fresh press) leaps off with the swing's speed, so when to
// let go is the skill; Down drops straight, as Down lets go of the chute. Landing on something ends it too, so an arc
// that sweeps his feet onto a ledge sets him down there. If she is the chute when an anchor comes in reach she closes
// her bell to take it (glide, catch, swing, leap, glide). The leap's speed is his until the chute opens: the chute
// takes it (every glide is the same length: DESIGN.md, section 3).
//
// A level that has the swing lists its anchors: L.anchors = [{x, y}] (the middle of a ring; the ship's own fittings in
// the Wreck). Nothing else: no anchors, no swing. swingInReach(A) says whether she could take A from where he is now
// (a level glints it). P.swing while swinging: {a (the anchor), r, ang (from straight down, + to the east), w, t}.

const SWING = {reach: 58, g: 0.32, pump: 0.05, damp: 0.996, maxA: 1.5, offVy: -1.8, flingMax: 3.4, flingK: 0.985,
  again: 40, rise: -1.5, minR: 40, payOut: 1.2, hy: 6,
  shotV: 11, shotMiss: 22, stickT: 14};     // the shot: px a frame; how far past her reach before it falls short; the splat's frames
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
// the shot: her tentacle flying out to A; it sticks when it gets there (swingCatch), unless he has landed or gone far
function swingShoot(A){ P.shot = {a: A, t: 0, d: 0}; SND.sfx('flick', 1.25, kitPan(A.x), 0.7); }
function swingShotTick(){
  const Q = P.shot; if(!Q) return; Q.t++;
  const h = swingPt(), d = Math.hypot(Q.a.x - h.x, Q.a.y - h.y); Q.d = Math.min(d, Q.t * SWING.shotV);
  if(d > SWING.reach + SWING.shotMiss){ P.shot = null; return; }        // (gone too far meanwhile: it falls short)
  if(Q.d >= d){ P.shot = null; swingCatch(Q.a); }
}
function swingCatch(A){
  const h = swingPt(), d = Math.hypot(h.x - A.x, h.y - A.y), r = Math.max(8, d), ang = Math.atan2(h.x - A.x, h.y - A.y);
  const vt = P.vx * Math.cos(ang) - P.vy * Math.sin(ang);
  if(P.chute){ P.chute = false; P.fold = 8; P.foldX = P.x; P.foldY = P.y; }   // she closes her bell to take it
  P.fling = 0; P.runT = 0;
  P.swing = {a: A, r, len: Math.max(SWING.minR, d), ang, w: vt / r, t: 0};   // (len: the line's length; shorter, paid out)
  SND.sfx('snap', 1.4, kitPan(A.x), 0.5); SND.sfx('chute', 1.6, kitPan(A.x), 0.25);   // it sticks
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
  if(S.r < S.len) S.r = Math.min(S.len, S.r + SWING.payOut);              // paying out the line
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
  fields: {swing: null, fling: 0, shot: null},
  has: () => !!LEVEL.anchors && !LEVEL.noSwing && !P.carry && !JELLY.away,
  reset(){ P.swing = null; P.fling = 0; P.shot = null; SWG.last = null; SWG.lastT = -999; SWG.jumpWas = swingJump(); SWG.n = 0; },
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
  onLand(){ if(P.swing){ P.swing = null; SWG.last = null; } P.fling = 0; P.shot = null; },
  onAir(inWater){
    if(P.shot){ swingShotTick(); return; }
    if(P.swing || inWater || !SWING_ABILITY.has() || P.vy < SWING.rise) return;
    const A = swingPick(); if(A) swingShoot(A);
  },
  onTick(){
    if(P.shot && (P.grnd || !SWING_ABILITY.has())) P.shot = null;
    const S = P.swing; if(!S) return; S.t++;
    const h = swingPt(), dx = h.x - S.a.x, dy = h.y - S.a.y, d = Math.hypot(dx, dy);   // where the step really put him
    if(d > S.r + 6 + SWING.payOut || d < S.r * 0.5){ swingLetGo(false); return; }      // (knocked off the arc: she lets go)
    const real = Math.atan2(dx, dy); if(Math.abs(real - S.ang) > 0.02){ S.w *= -0.25; S.ang = real; }   // a wall: a bump, back
  },
  pose: () => P.swing ? 'hang' : null,
  drawBack(){ if(P.swing) drawSwingLine(P.swing); else if(P.shot) drawSwingShot(P.shot); },
});

// her tentacle: shot out like a sticky web (a bright blob at its head, two fine strands wavering behind it); stuck,
// two strands taut to the ring and a splat of web round it, spreading as it sticks, then holding
const swingCols = () => JELLY.grey ? JELLY_GREY : JELLY.bleach > 0 ? jellyBleachCols(JELLY.bleach) : JELLY_COL;
const swingFrom = () => ({x: Math.round(P.x) + (P.dir > 0 ? -2 : 12), y: Math.round(P.y) + 6});
function swingStrands(from, ex, ey, sag, wob, C){
  const n = Math.max(4, Math.round(Math.hypot(ex - from.x, ey - from.y) / 4)); let a = from, b = from;
  for(let i = 1; i <= n; i++){ const v = i / n, s = Math.sin(v * Math.PI), w = wob * s * Math.sin(v * 9 + frame * 0.9);
    const x = from.x + (ex - from.x) * v, y = from.y + (ey - from.y) * v + sag * s;
    const pa = {x: x + w, y: y - 0.5}, pb = {x: x - w, y: y + 0.5};
    line(a.x, a.y, pa.x, pa.y, C[0]); line(b.x, b.y, pb.x, pb.y, C[1]); a = pa; b = pb; } }
function drawSwingShot(Q){
  const C = swingCols(), from = swingFrom(), A = Q.a, d = Math.hypot(A.x - from.x, A.y - from.y) || 1, u = Math.min(1, Q.d / d);
  const ex = from.x + (A.x - from.x) * u, ey = from.y + (A.y - from.y) * u;
  swingStrands(from, ex, ey, 2, 1.2, C);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(ex) - 1, Math.round(ey) - 1, 3, 3); ctx.fillStyle = C[0]; ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1);
}
function drawSwingLine(S){
  const C = swingCols(), from = swingFrom(), A = S.a;
  swingStrands(from, A.x, A.y + 1, 1, S.t < 6 ? (6 - S.t) * 0.4 : 0, C);
  const k = Math.min(1, (S.t + 1) / SWING.stickT), r = 2 + Math.round(k * 3);       // the splat: strands spreading round the ring
  for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2 + 0.3, rr = r - (i & 1);
    line(A.x, A.y, A.x + Math.cos(a) * rr, A.y + Math.sin(a) * rr, i & 1 ? C[1] : C[0]); }
  if(k < 1){ ctx.fillStyle = '#ffffff'; ctx.fillRect(A.x - 1, A.y - 1, 3, 3); }
}
