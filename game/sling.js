// ═══ The sling: her tentacle as an elastic band (DESIGN.md, the Wreck) ═══
// The Wreck's power (the owner's, replacing the swing, which felt like another game's). Three beats, each with its
// owner: SHE OFFERS (a ring in her reach glints: her noticing, by herself); HE ASKS (Jump: from the ground, or a
// second press in the air, near a glinting ring, or just before one comes in reach); SHE DOES (her tentacle shoots
// out like a sticky web and sticks; it draws him in under the ring and back, stretching, building up; then ping: he
// and she are fired forward and up, the same every time, so the ring's gap is always cleared. No timing to get right:
// a joy, not a test). Down lets go before the ping, as Down lets go of the chute.
//
// A level that has the sling lists its anchors: L.anchors = [{x, y}] (a ring's middle; the ship's own fittings in the
// Wreck). Nothing else: no anchors, no sling. slingInReach(A) says whether she could take A now (a level glints it).
// P.sling while she holds a ring: {a (the anchor), t, dir (-1/1, the way he'll fly), x0, y0 (where it stuck)}.
// A ring with hold(S) is a level's own (the Wreck's heavy ring): no ping; each frame she holds it, hold(S) moves him
// (it sets P.vx, P.vy), till Down lets go.

const SLING = {reach: 80, want: 20,                 // how near (80: the owner's, too hard at 64); how long a Jump waits for a ring to come in reach
  shotV: 11, shotMiss: 24,                          // the shot: px a frame; how far past her reach before it falls short
  pull: 10, draw: 16, inX: 10, inY: 28, backX: 10, backY: 8,   // drawn in under the ring (frames, px) and back (stretching)
  vx: 4.4, vy: -7.6, flingK: 0.988, again: 24, chuteLate: 30};  // the ping; his speed kept till he lands; the chute later
const SLG = {want: 0, jumpWas: false, last: null, lastT: -999, n: 0, snap: null};
const slingPt = () => ({x: P.x + 5, y: P.y + 6});                   // where her tentacle leaves his pack
const slingJump = () => !!(K['Space'] || K['ArrowUp'] || K['KeyW']);
const slingDir = () => (K['ArrowLeft'] || K['KeyA']) ? -1 : (K['ArrowRight'] || K['KeyD']) ? 1 : 0;
function slingInReach(A, slack = 0){ const h = slingPt(), dx = A.x - h.x, dy = h.y - A.y; return dy > -36 && dx * dx + dy * dy <= (SLING.reach + slack) ** 2; }
// the ring she'd take now: in reach, the nearest, ahead of him if there's one ahead
function slingPick(){
  let best = null, bd = 1e9; const h = slingPt(), dir = P.dir || 1;
  for(const A of LEVEL.anchors || []){
    if(A.off || (A === SLG.last && frame - SLG.lastT < SLING.again) || !slingInReach(A)) continue;
    const d = Math.hypot(A.x - h.x, A.y - h.y) + ((A.x - h.x) * dir < -8 ? 200 : 0);
    if(d < bd){ bd = d; best = A; } }
  return best;
}
function slingShoot(A){ P.shot = {a: A, t: 0, d: 0}; SLG.want = 0; SND.sfx('flick', 1.25, kitPan(A.x), 0.7); }
function slingShotTick(){
  const Q = P.shot; if(!Q) return; Q.t++;
  const h = slingPt(), d = Math.hypot(Q.a.x - h.x, Q.a.y - h.y); Q.d = Math.min(d, Q.t * SLING.shotV);
  if(d > SLING.reach + SLING.shotMiss){ P.shot = null; return; }      // (gone too far meanwhile: it falls short)
  if(Q.d >= d){ P.shot = null; slingStick(Q.a); }
}
function slingStick(A){
  const h = slingPt(), dir = Math.abs(P.vx) > 0.3 ? Math.sign(P.vx) : (P.dir || 1);
  if(P.chute){ P.chute = false; P.fold = 8; P.foldX = P.x; P.foldY = P.y; }   // she closes her bell to take it
  P.fling = 0; P.runT = 0; P.dir = dir;
  P.sling = {a: A, t: 0, dir, x0: h.x, y0: h.y};
  SND.sfx('snap', 1.4, kitPan(A.x), 0.5);
  SLG.n++; TL('ev', 'sling', {x: Math.round(A.x), y: Math.round(A.y)});
  if(LEVEL.onSling) LEVEL.onSling(A, SLG.n);
}
// where he is meant to be, t frames after it stuck: drawn in under the ring, then back as it stretches
function slingTarget(S){
  const A = S.a, ix = A.x - S.dir * SLING.inX, iy = A.y + SLING.inY, ease = u => u * u * (3 - 2 * u);
  if(S.t <= SLING.pull){ const u = ease(S.t / SLING.pull); return {x: S.x0 + (ix - S.x0) * u, y: S.y0 + (iy - S.y0) * u}; }
  const u = ease(Math.min(1, (S.t - SLING.pull) / SLING.draw)), sh = S.t > SLING.pull + SLING.draw * 0.6 ? ((S.t & 1) ? 0.5 : -0.5) : 0;
  return {x: ix - S.dir * SLING.backX * u + sh, y: iy + SLING.backY * u};
}
function slingPing(){
  const S = P.sling; P.sling = null; SLG.last = S.a; SLG.lastT = frame; SLG.snap = {a: S.a, t: 0};
  P.fling = S.dir * SLING.vx; P.vx = P.fling; P.vy = SLING.vy; P.dir = S.dir;
  P.leaveB = P.y + P.h + SLING.chuteLate; P.apexY = P.y;
  if(S.next) SLG.want = SLING.want + 16;               // (the chute waits: the flight is the sling's)
  SND.sfx('chime', 2.2, kitPan(S.a.x), 0.5); SND.sfx('jump', 1.3, 0, 0.6);
  if(LEVEL.onPing) LEVEL.onPing(S.a);
}
function slingLetGo(){
  const S = P.sling; if(!S) return; P.sling = null; SLG.last = S.a; SLG.lastT = frame;
  P.fling = 0; P.vx = 0; P.vy = 0.5; P.leaveB = P.y + P.h; P.apexY = P.y; SND.sfx('drop');
}

const SLING_ABILITY = defineAbility({
  id: 'sling',
  fields: {sling: null, shot: null, fling: 0},
  has: () => !!LEVEL.anchors && !LEVEL.noSling && !P.carry && !JELLY.away,
  reset(){ P.sling = null; P.shot = null; P.fling = 0; SLG.want = 0; SLG.last = null; SLG.lastT = -999; SLG.jumpWas = slingJump(); SLG.n = 0; SLG.snap = null; },
  onInput(down){
    const j = slingJump(), fresh = j && !SLG.jumpWas; SLG.jumpWas = j;
    if(!SLING_ABILITY.has()) return;
    if(P.sling){ if(down) slingLetGo(); else if(fresh && !P.sling.a.hold) P.sling.next = true; return; }   // (a Jump while she draws back: the next ring, asked early)
    if(fresh && !P.shot) SLG.want = SLING.want;                           // he asks
  },
  onGravity(){
    const S = P.sling;
    if(S){ S.t++;
      if(S.a.hold){ S.a.hold(S); return true; }
      if(S.t > SLING.pull + SLING.draw){ slingPing(); return true; }
      const T = slingTarget(S), h = slingPt(); P.vx = T.x - h.x; P.vy = T.y - h.y;
      if(S.t > SLING.pull && (S.t - SLING.pull) % 4 === 1) SND.sfx('creak', 1.1 + (S.t - SLING.pull) * 0.06, kitPan(S.a.x), 0.35);   // stretching
      return true; }
    if(P.fling){ if(P.chute){ P.fling = 0; return false; }
      const dir = slingDir(); P.vx = P.fling + dir * 0.35; P.fling *= dir && Math.sign(dir) !== Math.sign(P.fling) ? 0.92 : SLING.flingK;
      if(Math.abs(P.fling) < 0.3) P.fling = 0; }
    return false;
  },
  onLand(){ P.sling = null; P.shot = null; P.fling = 0; },
  onAir(inWater){
    if(P.shot){ slingShotTick(); return; }
    if(P.sling || inWater || !SLING_ABILITY.has() || SLG.want <= 0) return;
    const A = slingPick(); if(A) slingShoot(A);
  },
  onTick(){
    if(SLG.want > 0) SLG.want--;
    if(SLG.snap && ++SLG.snap.t > 6) SLG.snap = null;
    if(P.shot && (P.grnd || !SLING_ABILITY.has())) P.shot = null;
  },
  pose: () => P.sling ? 'hang' : null,
  drawBack(){ if(P.sling) drawSlingLine(P.sling); else if(P.shot) drawSlingShot(P.shot); if(SLG.snap) drawSlingSnap(SLG.snap); },
});

// her tentacle: shot out like a sticky web (a bright blob at its head, two fine strands wavering behind); stuck, two
// strands to the ring and a splat of web round it; stretching, the strands drawn thin and bright, trembling; after
// the ping, a flick back to her
const slingCols = () => jellySags() ? JELLY_FLAT : JELLY.grey ? JELLY_GREY : JELLY.bleach > 0 ? jellyBleachCols(JELLY.bleach) : JELLY_COL;
const slingFrom = () => ({x: Math.round(P.x) + (P.dir > 0 ? -2 : 12), y: Math.round(P.y) + 6});
function slingStrands(from, ex, ey, sag, wob, C, gap = 0.5){
  const n = Math.max(4, Math.round(Math.hypot(ex - from.x, ey - from.y) / 4)); let a = from, b = from;
  for(let i = 1; i <= n; i++){ const v = i / n, s = Math.sin(v * Math.PI), w = wob * s * Math.sin(v * 9 + frame * 0.9);
    const x = from.x + (ex - from.x) * v, y = from.y + (ey - from.y) * v + sag * s;
    const pa = {x: x + w, y: y - gap * s}, pb = {x: x - w, y: y + gap * s};
    line(a.x, a.y, pa.x, pa.y, C[0]); line(b.x, b.y, pb.x, pb.y, C[1]); a = pa; b = pb; } }
function drawSlingShot(Q){
  const C = slingCols(), from = slingFrom(), A = Q.a, d = Math.hypot(A.x - from.x, A.y - from.y) || 1, u = Math.min(1, Q.d / d);
  const ex = from.x + (A.x - from.x) * u, ey = from.y + (A.y - from.y) * u;
  slingStrands(from, ex, ey, 2, 1.2, C);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(ex) - 1, Math.round(ey) - 1, 3, 3); ctx.fillStyle = C[0]; ctx.fillRect(Math.round(ex), Math.round(ey), 1, 1);
}
function drawSlingLine(S){
  const C = slingCols(), from = slingFrom(), A = S.a, k = Math.max(0, Math.min(1, (S.t - SLING.pull) / SLING.draw));
  const taut = k > 0 ? ['#ffffff', C[0], C[1]] : C;                    // stretching: thin, bright, trembling
  slingStrands(from, A.x, A.y + 1, k > 0 ? 0 : 2, k > 0.6 ? 0.6 : S.t < 5 ? (5 - S.t) * 0.4 : 0, taut, 0.5 - k * 0.4);
  const r = 2 + Math.round(Math.min(1, (S.t + 1) / 8) * 3);            // the splat: web spreading round the ring
  for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2 + 0.3, rr = r - (i & 1); line(A.x, A.y, A.x + Math.cos(a) * rr, A.y + Math.sin(a) * rr, i & 1 ? C[1] : C[0]); }
  if(S.t < 4){ ctx.fillStyle = '#ffffff'; ctx.fillRect(A.x - 1, A.y - 1, 3, 3); }
}
function drawSlingSnap(Q){
  const C = slingCols(), from = slingFrom(), u = 1 - Q.t / 6, A = Q.a;      // the flick back: from the ring to her, shrinking
  slingStrands(from, from.x + (A.x - from.x) * u * 0.6, from.y + (A.y - from.y) * u * 0.6, 0, 1.5, C);
}
