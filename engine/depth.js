// ═══ Depth: where a thing is between the camera and the far distance, and what that does to how it's drawn ═══
// One number, z, places a layer. 0 is his plane (the world as it is); above 0 is further off (1 is twice as far,
// 3 four times); below 0 is nearer the camera (-0.2: a fifth of the way to it). From z come three things:
//   depthK(z)                how fast it moves with the camera: 1 / (1 + z) (z = 1: half as fast; z = -0.2: 1.25x)
//   depthX(wx, z, cx) / depthY(wy, z, cy)   where a point of it lands on screen, about the screen's middle
//                            (so a near thing pinned to the world sinks away as the camera climbs, and a far one lags)
//   depthLayer(z, fn)        draws what fn draws, softened (out of focus) and hazed for its depth
// What's in focus, and how strongly the rest blurs and fades, is the level's: LEVEL.depth =
//   {focus: 0, range: 0.05, near: {blur, haze, col}, far: {blur, haze, col}}
//   focus  the z in focus (0: his plane). range: how far either side of it stays sharp (in 1/(1+z) terms)
//   blur   game pixels of blur, a full step off focus (near: at the camera's own plane; far: at infinity); cap: the most
//   (so a pull of focus far away softens the world without losing him in it)
//   haze   how much of col is laid over it, a full step off focus (far: the water or air between; near: shadow)
// Without LEVEL.depth (or in focus) depthLayer just calls fn: nothing is drawn differently or costs anything.
// depthFocus(z, frames) eases the focus to another depth (pull focus: the far reef while he looks; him alone in a
// beat); depthFocusNow() is where it is this frame. A vista spot with `focus: z` pulls focus there as it eases in. It runs off `frame`, so a level needs no tick for it.
// The engine draws the world (his plane, z 0) as a depth layer, and him sharp whatever the focus (engine/core.js draw).
// Blur: the layer is drawn straight onto a small canvas (1/f of the full resolution, smoothed) and scaled back up
// smooth, so it costs less than drawing it sharp, can be finer than one game pixel, and works in every browser (no
// canvas filters). One pass per depthLayer call:
// draw everything at one depth inside one call.

const depthK = z => 1 / (1 + Math.max(-0.9, z));
const depthX = (wx, z, cx) => (wx - cx - VW / 2) * depthK(z) + VW / 2;
const depthY = (wy, z, cy) => (wy - cy - VH / 2) * depthK(z) + VH / 2;

const DEPTH = {pull: null, small: {}};
function depthFocus(z, frames = 60){ DEPTH.pull = {from: depthFocusNow(), to: z, t0: frame, dur: Math.max(1, frames)}; }
function depthFocusReset(){ DEPTH.pull = null; }
function depthFocusNow(){
  const D = LEVEL && LEVEL.depth, P0 = DEPTH.pull; let f = D ? D.focus || 0 : 0;
  if(P0){ const u = Math.max(0, Math.min(1, (frame - P0.t0) / P0.dur)), e = u * u * (3 - 2 * u); f = P0.from + (P0.to - P0.from) * e; }
  const V = typeof VIS !== 'undefined' ? VIS.cur : null;    // a vista with a focus pulls it there while he looks (engine/vistas.js)
  if(V && V.focus !== undefined){ const e = VIS.k * VIS.k * (3 - 2 * VIS.k); f += (V.focus - f) * e; }
  return f;
}
// how far z is from the focus, and which side: a step of 1 is a full step (the camera's plane, or infinity)
function depthOff(z){ const D = LEVEL && LEVEL.depth; if(!D) return {d: 0, near: false};
  const k = depthK(z), kf = depthK(depthFocusNow()), d = Math.max(0, Math.abs(k - kf) - (D.range ?? 0.05));
  return {d, near: k > kf}; }
function depthBlur(z){ const D = LEVEL && LEVEL.depth; if(!D) return 0; const o = depthOff(z), S = (o.near ? D.near : D.far) || {};
  return Math.min(S.cap ?? Infinity, o.d * (S.blur || 0)); }
function depthHaze(z){ const D = LEVEL && LEVEL.depth; if(!D) return null; const o = depthOff(z), S = (o.near ? D.near : D.far) || {};
  const a = Math.min(S.max ?? 0.9, o.d * (S.haze || 0)); return a > 0.004 && S.col ? {a, col: S.col} : null; }

function depthCanvas(w, h){ const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
// o: {blur, haze} to override what the depth says (e.g. a layer the level wants sharper); o.keep (0-1) lays the
// softened layer over itself again, so a dark thing out of focus keeps its weight instead of fading as it spreads
function depthLayer(z, fn, o = {}){
  const b = o.blur ?? depthBlur(z), hz = o.haze !== undefined ? o.haze : depthHaze(z), px = b * SCALE;
  if(px < 1 && !hz){ fn(); return; }                       // in focus: drawn as ever
  const W = c.width, H = c.height, f = px >= 1 ? Math.max(1.5, px) : 1;   // softened: drawn small (1/f), then scaled up smooth
  const sw = Math.max(1, Math.round(W / f)), sh = Math.max(1, Math.round(H / f)), key = sw + 'x' + sh;
  const lay = DEPTH.small[key] || (DEPTH.small[key] = depthCanvas(sw, sh)), g = lay.getContext('2d'), main = ctx;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sw, sh);
  const m = main.getTransform(), kx = sw / W, ky = sh / H;
  g.setTransform(m.a * kx, m.b * ky, m.c * kx, m.d * ky, m.e * kx, m.f * ky);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = f > 1; g.imageSmoothingQuality = 'low';
  ctx = g;                                                  // (everything fn draws goes to the layer)
  try { fn(); } finally { ctx = main; }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if(hz){ g.globalCompositeOperation = 'source-atop'; g.globalAlpha = hz.a; g.fillStyle = hz.col; g.fillRect(0, 0, sw, sh);   // hazed where it's drawn only
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.imageSmoothingEnabled = f > 1; main.imageSmoothingQuality = 'low';
  main.drawImage(lay, 0, 0, W, H);
  if(o.keep && f > 1){ main.globalAlpha = o.keep; main.drawImage(lay, 0, 0, W, H); }
  main.restore();
}
