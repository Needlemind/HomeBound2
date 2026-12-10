// ═══ The Shallows: how they look (shared by all four Shallows levels) ═══
// A bright day: a copper-style sky (one colour per scanline, blended smoothly: no dithering), banded fluffy
// clouds, three layers of sea stacks and islands at different depths, and natural rock, stone and sand.
// Colours are picked in clean bands, never dithered (the owner's call: smooth, not busy).
//
//   buildShallowsTerrain(L)          paints L's solids, floating slabs (plats) and dim back rock, once
//   drawShallowsBackground(cx, cy[, onItem])   the sky, sun, clouds, stacks and glints, every frame

// ── helpers ──
const shBand = (pal, t) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * pal.length)))];   // a clean band, no dither
const shMix = (a, b, u) => { const A = hex(a), B = hex(b); return [0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * u)); };
function shGrad(stops, u){                         // a colour along [[pos, '#hex'], ...], pos 0..1
  u = Math.max(0, Math.min(1, u));
  for(let i = 1; i < stops.length; i++) if(u <= stops[i][0]){
    const [p0, c0] = stops[i - 1], [p1, c1] = stops[i]; return shMix(c0, c1, (u - p0) / Math.max(1e-6, p1 - p0)); }
  return hex(stops[stops.length - 1][1]);
}
// cellular noise: distance to the nearest and second-nearest scattered point (cells sx by sy pixels)
function shCells(x, y, sx, sy, seed){
  const cx = Math.floor(x / sx), cy = Math.floor(y / sy); let f1 = 9, f2 = 9;
  for(let j = cy - 1; j <= cy + 1; j++) for(let i = cx - 1; i <= cx + 1; i++){
    const px = (i + 0.15 + 0.7 * hash2(i * 31 + seed, j)) * sx, py = (j + 0.15 + 0.7 * hash2(i, j * 17 + seed)) * sy;
    const d = Math.hypot((x - px) / sx, (y - py) / sy);
    if(d < f1){ f2 = f1; f1 = d; } else if(d < f2) f2 = d;
  }
  return [f1, f2];
}

// ── materials ──
const SH_MAT = {
  rock:  ['#26221f', '#3a3430', '#4f4740', '#665c52', '#7e7264', '#988a78', '#b4a690'],
  stone: ['#3a322c', '#544a40', '#6e6254', '#8a7c6a', '#a69882', '#c2b49c', '#dcd0b6'],
  sand:  ['#a07c48', '#b89058', '#cca468', '#dcb878', '#e8c888', '#f2d89c'],
  wet:   ['#7a6040', '#8c704c', '#9e8058'],
  back:  ['#14110f', '#1c1815', '#24201c', '#2e2924'],
  grass: ['#3e7a32', '#5e9a3e', '#8cc45a'],
};

// rock: bedded cliff (the Shallows are old sea cliffs). Beds of uneven thickness that wander a little, split
// into blocks by upright joints; each block lit on its top and left, shaded underneath; pitted by the sea.
// Returns a tone 0..1 for shBand. cs scales it (bigger beds on big, far-back rock).
const SH_BEDS = (() => { const top = [0], idx = new Uint16Array(2400);                // the beds of one mass, from the top down
  for(let b = 0; top[b] < 2400; b++) top.push(top[b] + Math.round(5 + Math.pow(hash2(b, 41), 1.5) * 16));
  for(let y = 0, b = 0; y < 2400; y++){ while(top[b + 1] <= y) b++; idx[y] = b; } return {top, idx}; })();
// m (optional, one mass of rock): {top}, the smoothed top of the rock here; beds then run on from block to block
function shRockTone(x, y, s, N, cs = 14, m){
  const k = cs / 14, warp = (N(x * 0.015 / k, y * 0.01) - 0.5) * 26 * k + (N(x * 0.07, y * 0.04) - 0.5) * 7;
  const yy = y - (m ? 0 : s.y) + 3 + warp;
  // beds: walk down summing uneven thicknesses (7..16px) so they're not a ruled grid
  let b = 0, top = 0, th = 0;
  const seed = m ? 41 : 41 + s.x % 7;
  if(m && yy >= 0 && k === 1){ const B = SH_BEDS; b = B.idx[Math.floor(yy)]; top = B.top[b]; th = B.top[b + 1] - top; }   // (one mass: the beds looked up)
  else for(;; b++){ th = Math.round((5 + Math.pow(hash2(b, seed), 1.5) * 16) * k); if(top + th > yy) break; top += th; }
  const v = (yy - top) / th;                                          // 0 at a bed's top, 1 at its foot
  // joints: upright cracks, a different rhythm in each bed, leaning slightly
  const gap = Math.round((22 + hash2(b, 3) * 30) * k), xx = x + b * 37 + Math.round((yy - top) * (hash2(b, 9) - 0.5) * 1.2);
  const j = Math.floor(xx / gap), u = ((xx % gap) + gap) % gap, broken = hash2(j, b * 7 + 1) < 0.45;
  let t = 0.56 + (hash2(b, 5) - 0.5) * 0.16 + (hash2(j, b + 11) - 0.5) * 0.18;   // each bed, each block, its own shade
  t += (0.5 - v) * 0.12 - (u / gap) * 0.06;                                    // faces lit from the upper left
  t += (N(x * 0.25, y * 0.25) - 0.5) * 0.16;                                   // weathering
  t -= Math.min(1, Math.max(0, y - (m ? m.top : s.y)) / 140) * 0.18;                                    // darker the lower it goes
  const lip = hash2(Math.floor(x / 9), b) < 0.3 ? 2.2 : 1.2;                   // ledges worn back in places
  if(v * th < lip) t += 0.18;                                                  // the lit ledge on top of a bed
  else if(th - v * th < 1.5) t -= 0.34;                                        // the shadow under the bed above
  else if(!broken && u < 1) t -= 0.36;                                         // a joint
  else if(!broken && u < 2) t += 0.12;                                         // and the lit edge beside it
  if(N(x * 0.7, y * 0.9) > 0.8 && hash2(x, y) < 0.5) t -= 0.2;                 // pits
  return t;
}
// stone (the floating slabs): one thick bed, worn smooth, a few cracks; pale and warm
function shStoneTone(x, y, s, N){
  let t = 0.6 + (N(x * 0.08, y * 0.2) - 0.5) * 0.22 + (N(x * 0.4, y * 0.4) - 0.5) * 0.1 - Math.min(1, (y - s.y) / 140) * 0.2;
  const u = ((x + 7) % 23 + 23) % 23;
  if(u < 1 && hash2(Math.floor((x + 7) / 23), 5) < 0.5) t -= 0.3;
  return t;
}

// one pixel of sand: grains, ripples (wind above the water, the sea's long combing below), pebbles, and damp
// where the shore dips into the sea. ey: depth below the surface; top: the surface here; lean: the slope (lit
// facing left)
function shSand(T, x, y, ey, top, W, N, lean){
  const under = y > W, d = y - W;
  let t = 0.84 - Math.min(1, ey / 50) * 0.4 + (hash2(x, y) - 0.5) * 0.2 + lean * Math.max(0, 1 - ey / 10);
  if(under){ const r = Math.sin(x * 0.32 + N(x * 0.03, y * 0.1) * 5 - d * 0.55); t += r > 0.6 ? 0.14 : r < -0.75 ? -0.14 : 0; }
  else t -= Math.max(0, Math.sin(x * 0.45 + N(x * 0.05, y * 0.2) * 6 + y * 0.9)) > 0.93 ? 0.18 : 0;
  const n = N(x * 0.15, y * 0.3);
  if(n > 0.78 && hash2(x, y) < 0.35) t -= 0.3;
  if(n > 0.78 && hash2(x + 1, y - 1) < 0.15) t += 0.25;
  const edge = W - 3 - N(x * 0.08, 1) * 5;
  const wet = edge + Math.max(0, W - 10 - top) * 0.6;            // the damp band thins away as the sand stands higher (no hard cut)
  const c = !under && y > wet ? shBand(SH_MAT.wet, t + 0.1) : shBand(SH_MAT.sand, t);
  T.set(x, y, under && SH_DRY(x) ? shTinted(c) : c);
  if(T.sm) T.sm[Math.round(y) * T.w + Math.round(x)] = 1;               // (marked as sand, for a level's own touches)
}
// below the waterline but outside the water's span (the buried foot of a beach): give it the water's tint in the
// paint, so there's no seam where the water starts
let SH_DRY = () => false, shTinted = c => c;
function shTintFor(L){
  const m = /rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)/.exec((L.waterLook || {}).tint || ''), X = L.waterX;
  SH_DRY = X && m ? x => x < X[0] || x >= X[1] : () => false;
  if(m){ const k = +m[4], w = [+m[1], +m[2], +m[3]];
    shTinted = c => { const a = hex(c); return '#' + a.map((v, i) => Math.round(v + (w[i] - v) * k).toString(16).padStart(2, '0')).join(''); }; }
}
// a dune: sand following a smooth line through points [[x, y], ...]. Makes the level's ground as columns 1px
// apart in height (marked slope, so he walks up and down them smoothly) and keeps the line to paint it.
function shDune(L, pts, h = L.h){
  const x0 = pts[0][0], x1 = pts[pts.length - 1][0], tops = [];
  for(let x = x0, i = 0; x < x1; x++){
    while(x >= pts[i + 1][0]) i++;
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], u = (x - ax) / (bx - ax), e = (1 - Math.cos(u * Math.PI)) / 2;
    let y = Math.round(ay + (by - ay) * e);
    if(tops.length) y = Math.max(tops[tops.length - 1] - 1, Math.min(tops[tops.length - 1] + 1, y));   // never more than 1px a step
    tops.push(y);
  }
  for(let i = 0; i < tops.length;){ let j = i; while(j < tops.length && tops[j] === tops[i]) j++;
    solid(x0 + i, tops[i], j - i, h - tops[i]); const c = L.solids[L.solids.length - 1]; c.mat = 'dune'; c.slope = true; i = j; }
  (L.dunes = L.dunes || []).push({x0, tops});
  return x => tops[Math.max(0, Math.min(tops.length - 1, Math.round(x) - x0))];
}

// L.art (optional): {mass: true} paints rock that touches as one mass (no seams between blocks, the beds running
// on, only faces open to the air lit and shaded); {dress(T, N, O)} paints a level's own touches over the result
// (O: solidAt, top, mul, mix, clear, has; see shPixOps)
// pixel touches over a painted Pix: mul (darken or lighten an existing pixel), mix (blend a colour over it),
// clear (make it empty), has (is something painted here)
function shPixOps(T){
  const at = (x, y) => (x = Math.round(x), y = Math.round(y), x < 0 || y < 0 || x >= T.w || y >= T.h ? -1 : y * T.w + x);
  const put = (i, r, g, b) => { T.d[i] = (255 << 24) | (Math.max(0, Math.min(255, Math.round(b))) << 16) | (Math.max(0, Math.min(255, Math.round(g))) << 8) | Math.max(0, Math.min(255, Math.round(r))); };
  return {
    has: (x, y) => { const i = at(x, y); return i >= 0 && (T.d[i] >>> 24) > 0; },
    get: (x, y) => { const i = at(x, y), v = i < 0 ? 0 : T.d[i]; return [v & 255, (v >> 8) & 255, (v >> 16) & 255]; },
    mul: (x, y, k) => { const i = at(x, y); if(i < 0 || !(T.d[i] >>> 24)) return; const v = T.d[i]; put(i, (v & 255) * k, ((v >> 8) & 255) * k, ((v >> 16) & 255) * k); },
    mix: (x, y, c, a) => { const i = at(x, y); if(i < 0 || !(T.d[i] >>> 24)) return; const v = T.d[i], C = typeof c === 'string' ? hex(c) : c;
      put(i, (v & 255) + (C[0] - (v & 255)) * a, ((v >> 8) & 255) + (C[1] - ((v >> 8) & 255)) * a, ((v >> 16) & 255) + (C[2] - ((v >> 16) & 255)) * a); },
    clear: (x, y) => { const i = at(x, y); if(i >= 0) T.d[i] = 0; },
  };
}
function buildShallowsTerrain(L){
  const T = new Pix(L.w, L.h), N = noise2(23, 256), W = L.water || 9999, A = L.art || {};
  shTintFor(L);
  if(A.dress) T.sm = new Uint8Array(L.w * L.h);
  let occ = null, mtop = null;
  if(A.mass){
    occ = new Uint8Array(L.w * L.h);
    for(const s of L.solids){ if(s.mat === 'door' || s.mat === 'live') continue;
      for(let y = Math.max(0, s.y); y < Math.min(L.h, s.y + s.h); y++) occ.fill(1, y * L.w + Math.max(0, s.x), y * L.w + Math.min(L.w, s.x + s.w)); }
    const ct = new Float32Array(L.w);
    for(let x = 0; x < L.w; x++){ let y = 0; while(y < L.h && !occ[y * L.w + x]) y++; ct[x] = y; }
    mtop = new Float32Array(L.w);                                  // the rock's top, smoothed: darkening with depth runs on across blocks
    for(let x = 0; x < L.w; x++){ let a = 0, n = 0; for(let i = Math.max(0, x - 24); i <= Math.min(L.w - 1, x + 24); i++){ a += ct[i]; n++; } mtop[x] = a / n; }
  }
  const solidAt = (x, y) => x < 0 || x >= L.w || y >= L.h ? true : y < 0 ? false : occ ? !!occ[y * L.w + x] : false;
  // the sand's surface at each x: rock standing in sand is buried below it, and the sand drifts over its foot
  const ground = new Int16Array(L.w).fill(32767);
  for(const s of L.solids) if(s.mat === 'sand' || s.mat === 'dune') for(let x = Math.max(0, s.x); x < Math.min(L.w, s.x + s.w); x++) ground[x] = Math.min(ground[x], s.y);
  const buried = (x, y, s) => { const g = ground[x]; return g > s.y + 3 && g < 32767 && y >= g; };
  // rock further back: dim, never stood on
  for(const b of L.backs || []) for(let y = b.y; y < b.y + b.h; y++) for(let x = b.x; x < b.x + b.w; x++){
    const ex = Math.min(x - b.x, b.x + b.w - 1 - x), ey = y - b.y;
    if(ex < 7 && ey < 7 && Math.hypot(7 - ex, 7 - ey) > 7) continue;    // rounded off at the top
    if(buried(x, y, b)) continue;
    T.set(x, y, shBand(SH_MAT.back, shRockTone(x, y, b, N, 22) * 0.9));
  }
  // dunes: sand along their line, marram grass on the dry crests, shells on top
  for(const D of L.dunes || []) D.tops.forEach((top, i) => {
    const x = D.x0 + i, lean = ((D.tops[i - 1] ?? top) - (D.tops[i + 1] ?? top)) * 0.06;
    for(let y = top; y < L.h; y++) shSand(T, x, y, y - top, top, W, N, lean);
    if(top < W - 6 && hash2(x, 5) < 0.05) T.set(x, top, hash2(x, 6) < 0.5 ? '#f8f0e0' : '#e8a8a0');
    if(top < W - 24 && N(x * 0.05, 4) > 0.55 && hash2(x, 8) < 0.45){ const g = 2 + Math.floor(hash2(x, 9) * 5);
      for(let k = 1; k <= g; k++) T.set(x + (k > 3 && hash2(x, 10) < 0.5 ? 1 : 0), top - k, ['#8a9a4a', '#a8b45a', '#c8c878'][Math.min(2, Math.floor(k / 2))]); }
  });
  for(const s of L.solids){
    if(s.mat === 'door' || s.mat === 'live' || s.mat === 'dune') continue;               // doors drawn live; dunes below                                    // drawn live: it opens
    const m = s.mat || 'rock', top = Math.max(0, s.y), bot = Math.min(L.h, s.y + s.h);
    for(let y = top; y < bot; y++) for(let x = s.x; x < s.x + s.w; x++){
      let exL = x - s.x, exR = s.x + s.w - 1 - x, ey = y - s.y;
      if(m === 'sand'){ shSand(T, x, y, ey, s.y, W, N, 0); continue; }
      if(occ){ exL = 0; while(exL < 8 && solidAt(x - exL - 1, y)) exL++;                         // one mass: only faces open to the air
        exR = 0; while(exR < 8 && solidAt(x + exR + 1, y)) exR++;
        ey = 0; while(ey < 6 && solidAt(x, y - ey - 1)) ey++; }
      const ex = Math.min(exL, exR);
      if(m === 'rock' && ey < 4 && ex < 4 && Math.hypot(4 - ex, 4 - ey) > 4) continue;            // rounded top corners
      if(m !== 'sand' && buried(x, y, s)) continue;
      let t = shRockTone(x, y, s, N, m === 'rock' ? 14 : 18, occ && m === 'rock' ? {top: mtop[x]} : null);
      if(ex < 2) t += exL < 2 ? 0.14 : -0.18;                                                      // lit left, shaded right
      if(ex < 6 && y > W - 5 && y < W + 2) t -= 0.25;                                                        // the wet line
      T.set(x, y, shBand(SH_MAT[m] || SH_MAT.rock, t));
      if(ex < 6 && y > W - 4 && y < W + 1 && hash2(x, y * 3) < 0.08) T.set(x, y, '#d8d4c8');                  // barnacles
    }
    // the top: a lit lip, and grass tufts on rock and stone; shells and pebbles on sand
    for(let x = s.x; x < s.x + s.w; x++){
      const ex = Math.min(x - s.x, s.x + s.w - 1 - x);
      if(s.mat === 'sand'){ if(hash2(x, 5) < 0.04) T.set(x, s.y, hash2(x, 6) < 0.5 ? '#f8f0e0' : '#e8a8a0'); continue; }
      if(s.mat === 'rock' && ex < 2 && !(occ && solidAt(x - 1, s.y) && solidAt(x + 1, s.y))) continue;
      if(occ && solidAt(x, s.y - 1)) continue;                                                     // (covered by the block above)
      T.set(x, s.y, (SH_MAT[s.mat] || SH_MAT.rock)[6]);
      const r = hash2(x, s.y);
      if(r < 0.3 && s.y > 2 && ex > 1){ const h = 1 + Math.floor(hash2(x, 9) * 3);
        for(let k = 1; k <= h; k++) T.set(x, s.y - k, SH_MAT.grass[k === h ? 2 : k === 1 ? 0 : 1]); }
    }
  }
  // where rock or stone stands in sand, the sand drifts up over its foot in a wavy line (never at its very edges,
  // where he walks up to it, so what he stands on and what he sees agree)
  for(const s of [...L.solids, ...(L.backs || [])]){
    if(s.mat !== 'rock' && s.mat !== 'stone' && s.mat) continue;
    for(let x = s.x; x < s.x + s.w; x++){
      const g = ground[x]; if(g > s.y + s.h + 8 || g <= s.y + 3) continue;   // (on over a dip just below its foot too)
      const ex = Math.min(x - s.x, s.x + s.w - 1 - x); let d = Math.round((1 + N(x * 0.06, s.y * 0.1) * 6 + (hash2(x, 3) < 0.2 ? 1 : 0)) * Math.min(1, ex / 7));
      if(g > s.y + s.h - 2 && ex > 0) d = Math.max(d, g - (s.y + s.h) + 2 + Math.round(N(x * 0.2, 7) * 2));   // never a gap under its foot
      for(let y = g - d; y < g; y++) shSand(T, x, y, y - (g - d), g - d, W, N, 0);
      if(d > 0 && g - d < W - 4) T.set(x, g - d, SH_MAT.sand[5]);
    }
  }
  // and where sand meets the side of a rock it doesn't run under (the end of the sea floor), it banks up against
  // it below the sand's surface, deeper further down, in a ragged line, instead of stopping dead at a hard edge
  for(const s of [...L.solids, ...(L.backs || [])]){
    if(s.mat !== 'rock' && s.mat !== 'stone' && s.mat) continue;
    for(const side of [-1, 1]){
      const out = side < 0 ? s.x - 1 : s.x + s.w, g = ground[out];
      if(out < 0 || out >= L.w || g >= 32767 || g >= s.y + s.h || g < s.y) continue;   // (sand level with its top too)
      for(let k = 0; k < 14; k++){
        const x = side < 0 ? s.x + k : s.x + s.w - 1 - k; if(ground[x] < 32767 && ground[x] > s.y + 3) break;   // buried here already (sand over it shows)
        const from = g + (g === s.y ? 2 : 0) + Math.round(k * 1.7 + N(x * 0.15, s.y * 0.1 + side) * 4 + hash2(x, 11) * 1.5);   // level: its top stays rock
        for(let y = Math.max(g, from); y < L.h; y++) shSand(T, x, y, y - g, g, W, N, 0);
      }
    }
  }
  // floating slabs: stone, lit on top, ragged and dripping underneath
  for(const pl of L.plats){
    for(let y = pl.y; y < pl.y + 9; y++) for(let x = pl.x; x < pl.x + pl.w; x++){
      const ey = y - pl.y, ex = Math.min(x - pl.x, pl.x + pl.w - 1 - x);
      if(ey >= 6 && (hash2(x, 77) * 4 + ex * 1.2 < ey - 4.5 || ex < ey - 5)) continue;             // ragged underside
      if(ey < 2 && ex < 2 - ey) continue;                                                          // rounded ends
      let t = shStoneTone(x, y + 3, {y: pl.y}, N) + 0.08 - ey * 0.04;
      if(ex < 2) t += x - pl.x < 2 ? 0.12 : -0.16;
      T.set(x, y, shBand(SH_MAT.stone, t));
    }
    for(let x = pl.x + 1; x < pl.x + pl.w - 1; x++){ T.set(x, pl.y, SH_MAT.stone[6]); if(hash2(x, pl.y) < 0.25) T.set(x, pl.y - 1, SH_MAT.grass[1]); }
  }
  if(A.dress) A.dress(T, N, {...shPixOps(T), solidAt, isSand: (x, y) => x >= 0 && y >= 0 && x < L.w && y < L.h && !!T.sm[y * L.w + x], top: x => mtop ? mtop[x] : 0, W});
  return T.done();
}

// ── the sky and sea: one colour per scanline (as the Amiga's copper did), so smooth, with no dithering ──
const SH_HZ = 170;                                 // the horizon, in the sky picture
const SH_SKY = (() => {
  const H = VH + 120, T = new Pix(VW, H);
  const sky = [[0, '#2e64c4'], [0.45, '#4c90dc'], [0.8, '#8cc4ee'], [1, '#d8f0fa']];
  const sea = [[0, '#8cd0e4'], [0.08, '#5cb4d6'], [0.4, '#3a94c4'], [1, '#22709e']];
  for(let y = 0; y < H; y++){
    const c = y < SH_HZ ? shGrad(sky, y / SH_HZ) : shGrad(sea, (y - SH_HZ) / (H - SH_HZ));
    for(let x = 0; x < VW; x++) T.set(x, y, c);
  }
  for(let x = 0; x < VW; x++) T.set(x, SH_HZ, '#eefaff');                                         // the bright horizon line
  return T.done();
})();
const SH_SUN = (() => {                            // a clean disc with two rings of glow
  const R = 16, T = new Pix(R * 2 + 1, R * 2 + 1);
  for(let y = -R; y <= R; y++) for(let x = -R; x <= R; x++){ const d = Math.hypot(x, y);
    if(d <= 8) T.set(x + R, y + R, d <= 6.5 ? '#fffbe8' : '#fff2c0');
    else if(d <= 11) T.set(x + R, y + R, '#c8e8f8'); else if(d <= 15) T.set(x + R, y + R, '#b0dcf4'); }
  const cv = T.done(), g = cv.getContext('2d'), img = g.getImageData(0, 0, cv.width, cv.height);
  for(let i = 0; i < img.data.length; i += 4){ const x = (i / 4) % cv.width - R, y = Math.floor(i / 4 / cv.width) - R, d = Math.hypot(x, y);
    if(d > 15) img.data[i + 3] = 0; else if(d > 8) img.data[i + 3] = d > 11 ? 70 : 130; }
  g.putImageData(img, 0, 0); return cv;
})();

// fluffy clouds: round puffs, lit from above, shaded in three clean bands
function shCloud(seed, w){
  const R = rng(seed), h = Math.round(w * 0.45), T = new Pix(w, h), puffs = [];
  for(let i = 0; i < 6; i++){ const r = h * (0.3 + R() * 0.25); puffs.push({x: r + R() * (w - 2 * r), y: h - r - R() * h * 0.25, r}); }
  const cv = T.cv, inside = new Uint8Array(w * h);
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    let top = 1, any = false;
    for(const p of puffs){ const d = Math.hypot(x - p.x, y - p.y); if(d < p.r){ any = true; top = Math.min(top, (y - (p.y - p.r)) / (2 * p.r)); } }
    if(any){ inside[y * w + x] = 1; T.set(x, y, shBand(['#ffffff', '#eef4fa', '#d4e2f0', '#b8cce2'], top * 1.05 + (y / h) * 0.35)); }
  }
  T.done(); const g = cv.getContext('2d'), img = g.getImageData(0, 0, w, h);
  for(let i = 0; i < w * h; i++) if(!inside[i]) img.data[i * 4 + 3] = 0;
  g.putImageData(img, 0, 0); return cv;
}
const SH_CLOUDS = [
  {cv: shCloud(3, 70), x: 30, y: 26, k: 0.06}, {cv: shCloud(8, 48), x: 190, y: 50, k: 0.06}, {cv: shCloud(12, 90), x: 340, y: 16, k: 0.06},
  {cv: shCloud(17, 40), x: 120, y: 84, k: 0.1}, {cv: shCloud(21, 56), x: 300, y: 96, k: 0.1}, {cv: shCloud(29, 34), x: 470, y: 74, k: 0.1},
];

// sea stacks and islands: natural silhouettes (tapering, wobbling, some low and wide), lit on the left
function shStack(seed, w, h, look){
  const T = new Pix(w, h), N = noise2(seed, 64), R = rng(seed), p = look.flat ? 1.6 : 2.6 + R() * 2.5;
  const lean = (R() - 0.5) * 0.3, tops = [];
  for(let x = 0; x < w; x++){
    const u = (x / (w - 1)) * 2 - 1 - lean, shape = Math.max(0, 1 - Math.pow(Math.abs(u), p));
    tops.push(Math.round(h - shape * h * (0.85 + N(x * 0.15, 3) * 0.15) - (N(x * 0.4, 9) - 0.5) * 3));
  }
  for(let x = 0; x < w; x++) for(let y = Math.max(0, tops[x]); y < h; y++){
    const fromLeft = x - tops.findIndex(t => t <= y), fromRight = tops.length - 1 - tops.slice().reverse().findIndex(t => t <= y) - x;
    let c = look.body;
    if(fromLeft < 2) c = look.light; else if(fromRight < 3) c = look.shade;
    else if(Math.sin(y * 0.7 + N(x * 0.1, y * 0.1) * 4) > 0.92) c = look.shade;                   // faint strata
    if(look.cap && y - tops[x] < 2 && Math.abs(tops[x] - (tops[x - 1] ?? tops[x])) < 2) c = look.cap;   // green where it's level
    T.set(x, y, c);
  }
  const cv = T.done(), g = cv.getContext('2d'), img = g.getImageData(0, 0, w, h);
  for(let x = 0; x < w; x++) for(let y = 0; y < Math.max(0, tops[x]); y++) img.data[(y * w + x) * 4 + 3] = 0;
  g.putImageData(img, 0, 0); return cv;
}
// three layers: far (small, hazy, on the horizon), middle, near (big, darker, lower, with surf at the foot).
// k: how fast it slides with the camera (nearer, faster); off: how far below the horizon its foot sits.
const SH_LAYERS = [
  {k: 0.08, off: 1, span: 620, look: {body: '#a6c8dc', light: '#b8d6e6', shade: '#98bed4'},
   items: [[20, 26, 14], [120, 60, 7, 1], [260, 18, 20], [300, 14, 11], [430, 70, 9, 1], [540, 22, 16]]},
  {k: 0.18, off: 6, span: 760, look: {body: '#7ea8c2', light: '#98bcd2', shade: '#6c96b2', cap: '#82a898'},
   items: [[40, 30, 30], [190, 80, 12, 1], [330, 22, 40], [360, 16, 22], [520, 36, 26], [640, 90, 14, 1]], surf: '#cfeaf4'},
  {k: 0.34, off: 16, span: 980, look: {body: '#557f9c', light: '#7098b2', shade: '#456c88', cap: '#5c8a66'},
   items: [[60, 40, 52], [104, 26, 30], [380, 110, 20, 1], [700, 34, 64], [740, 22, 36]], surf: '#eafaff'},
];
// the Shallows' depths (engine/depth.js), for blur and haze where a level sets LEVEL.depth (their pace is still their k)
const SH_Z = {far: 8, stacks: 1.9, ridges: 1.2, near: -0.2};
SH_LAYERS.forEach((Ly, li) => Ly.items = Ly.items.map(([x, w, h, flat], i) => ({x, cv: shStack(101 + li * 17 + i * 5, w, h, {...Ly.look, flat})})));

function drawShallowsBackground(cx, cy, onItem){                   // onItem(layer, i, x, foot, cv): a level's own touch on a stack
  const sy = -Math.round(cy * 0.3), hz = SH_HZ + sy;               // at sea level the horizon sits a little above the middle
  ctx.drawImage(SH_SKY, 0, sy);
  ctx.drawImage(SH_SUN, Math.round(234 - cx * 0.01), Math.round(18 + sy * 0.2));
  const layer = Ly => {                                              // far to near: nearer slides faster, its foot always
    const foot = hz + Math.round(Ly.off + Math.max(0, 260 - cy) * Ly.k * 0.3);   // and drops further below the horizon as he climbs
    for(const it of Ly.items){
      const x = Math.round(((it.x - cx * Ly.k) % Ly.span + Ly.span) % Ly.span - 120);
      if(x > VW || x + it.cv.width < 0) continue;
      ctx.drawImage(it.cv, x, foot - it.cv.height);
      if(onItem) onItem(SH_LAYERS.indexOf(Ly), Ly.items.indexOf(it), x, foot, it.cv);
      if(Ly.surf) for(let i = 0; i < it.cv.width + 4; i++) if(((i + (frame >> 4)) % 5) < 3){ ctx.fillStyle = Ly.surf; ctx.fillRect(x - 2 + i, foot, 1, 1); }
    }
  };
  depthLayer(SH_Z.far, () => {                                       // the clouds and the far and middle stacks (engine/depth.js)
    for(const c of SH_CLOUDS){
      const span = VW + c.cv.width + 200, x = ((c.x - cx * c.k + frame * 0.03 * (c.k * 6)) % span + span) % span - c.cv.width;
      ctx.drawImage(c.cv, Math.round(x), Math.round(c.y + sy * 0.4));
    }
    layer(SH_LAYERS[0]); layer(SH_LAYERS[1]); });
  depthLayer(SH_Z.stacks, () => layer(SH_LAYERS[2]));               // the near stacks
  // glints on the sea: nearer rows (lower) slide faster
  for(let r = 0; r < 14; r++){
    const d = 4 + r * 4, k = 0.1 + r * 0.04, y = hz + d;
    if(y < 0 || y >= VH) continue;
    for(let j = 0; j < 4; j++){
      const x = Math.round((((r * 97 + j * 83) - cx * k + Math.sin(frame * 0.02 + r + j) * 3) % 360 + 360) % 360 - 20);
      if(((frame >> 3) + r + j) % 6 === 0) continue;
      ctx.fillStyle = r < 4 ? '#e8f8ff' : '#d0f0fa'; ctx.fillRect(x, y, 1 + (r > 6 ? 1 : 0), 1);
    }
  }
}

// ── under the water: depth and life (the art pass). A level opts in with shDeepWater(L, opts), which hangs the
// back and front layers on L.waterLook (engine/water.js calls them) and returns a world-space drawer for the sea
// floor's weed, for the level's drawWorld (behind him). Smooth colour by depth, no dither, like the sky:
//   back   a copper gradient, lighter under the surface and darker with depth; a far ridge and a nearer one in
//          the haze, slower than the world; kelp swaying on the nearer one
//   front  the surface's underside catching the light; slanting shafts of light that drift; caustics on the
//          sand and stone tops; specks drifting; the water darkening a little with depth (him too)
// opts {grad: [[depth 0..1, '#hex'], ...], span (the depth the gradient covers), haze: [far, near], kelp, grass}
function shDeepWater(L, o){
  const span = o.span || 140, cols = [];
  for(let d = 0; d <= span; d++) cols.push('#' + shGrad(o.grad, d / span).map(v => v.toString(16).padStart(2, '0')).join(''));
  const ridge = (seed, w, h, lo, hi, col, lit) => {                 // a tiling strip of rock, its top lit
    const X = new Pix(w, h), N = noise2(seed, w);
    const top = x => Math.round(h - lo - (hi - lo) * (0.65 * N(x * 0.012 * 1, 1) + 0.35 * N(x * 0.05, 4)));
    for(let x = 0; x < w; x++){ const t = top(x); for(let y = Math.max(0, t); y < h; y++) X.set(x, y, y === t ? lit : col); }
    return X.done(); };
  const far = ridge(41, 512, 70, 18, 62, o.haze[0], o.haze[2] || o.haze[0]), near = ridge(57, 640, 50, 8, 40, o.haze[1], o.haze[0]);
  const kelp = (o.kelp || []).map((x, i) => ({x, h: 26 + (i * 17) % 38, ph: i * 1.7}));
  const W = L.waterLook, bed = L.bed || L.water + 100;
  W.back = (cx, cy, x0, x1, wy) => {
    for(let y = Math.max(0, wy + 1); y < VH; y++){ ctx.fillStyle = cols[Math.min(span, y - wy)]; ctx.fillRect(x0, y, x1 - x0, 1); }
    ctx.save(); ctx.beginPath(); ctx.rect(x0, wy + 1, x1 - x0, VH); ctx.clip();
    depthLayer(SH_Z.ridges, () => {                                 // the ridges in the haze, and the kelp on them (engine/depth.js)
    const fy = Math.round(wy + (bed - L.water) * 0.72), ny = Math.round(wy + (bed - L.water) * 0.9);
    const fx = ((-cx * 0.35) % 512 + 512) % 512 - 512;
    for(let r = 0; fx + r * 512 < VW; r++) ctx.drawImage(far, Math.round(fx + r * 512), fy - 70);
    const nx = ((-cx * 0.6) % 640 + 640) % 640 - 640;
    ctx.fillStyle = o.haze[0]; ctx.fillRect(x0, fy, x1 - x0, VH);   // the ridges go on down
    for(let r = 0; nx + r * 640 < VW; r++) ctx.drawImage(near, Math.round(nx + r * 640), ny - 50);
    ctx.fillStyle = o.haze[1]; ctx.fillRect(x0, ny, x1 - x0, VH);
    const kc = o.haze[3] || o.haze[1], kl = o.haze[4] || kc;
    for(const K of kelp){                                            // kelp on the nearer ridge, swaying: a stalk, blades off it
      const sx = ((K.x - cx * 0.6) % 640 + 640) % 640 - 20; if(sx < -12 || sx > VW + 12) continue;
      for(let j = 0; j < K.h; j++){ const u = j / K.h, sway = Math.sin(j * 0.08 + frame * 0.018 + K.ph) * u * 6, x = Math.round(sx + sway), y = ny - 4 - j;
        ctx.fillStyle = kc; ctx.fillRect(x, y, 2, 1);
        if(j % 4 === 1 && j > 3){ const side = (j >> 2) & 1 ? 1 : -1, len = Math.round(4 - u * 2);   // blades, drooping with the current
          for(let q = 1; q <= len; q++){ ctx.fillStyle = q === len ? kl : kc; ctx.fillRect(x + (side > 0 ? 1 + q : -q), y + (q > 2 ? 1 : 0), 1, 2); } } }
      ctx.fillStyle = kl; ctx.fillRect(Math.round(sx + Math.sin(K.h * 0.08 + frame * 0.018 + K.ph) * 6), ny - 4 - K.h, 2, 2); }
    }); ctx.restore(); };
  const specks = Array.from({length: 26}, (_, i) => ({x: hash2(i, 3) * 400, y: hash2(i, 7) * 200, k: 0.7 + hash2(i, 9) * 0.5, s: 0.05 + hash2(i, 11) * 0.08}));
  const tops = L.solids.filter(s => s.y > L.water && s.y < bed + 2 && (!L.waterX || (s.x + s.w > L.waterX[0] && s.x < L.waterX[1])));
  W.front = (cx, cy, x0, x1, wy) => {
    for(let y = wy + 2; y < VH; y += 2){ const d = y - wy, a = Math.min(0.22, Math.max(0, (d - 30) / 110 * 0.22));   // darker with depth
      if(a > 0){ ctx.fillStyle = `rgba(8,30,70,${(Math.round(a * 25) / 25).toFixed(2)})`; ctx.fillRect(x0, y, x1 - x0, 2); } }
    for(let x = x0; x < x1; x++){ const s = Math.sin((x + cx) * 0.21 + frame * 0.06) + Math.sin((x + cx) * 0.09 - frame * 0.04);   // the surface from below
      if(s > 0.6){ ctx.fillStyle = s > 1.4 ? 'rgba(240,255,255,0.55)' : 'rgba(200,245,255,0.28)'; ctx.fillRect(x, wy + 1 + (s > 1.4 ? 1 : 0), 1, 1); }
      if(s > 1.1){ ctx.fillStyle = 'rgba(200,245,255,0.14)'; ctx.fillRect(x, wy + 3, 1, 1); } }
    for(let i = 0; i < 5; i++){                                     // shafts of light, slanting down from the sun
      const base = ((i * 113 + 40 - cx * 0.85 + Math.sin(frame * 0.004 + i * 2) * 14) % 420 + 420) % 420 - 50, w = 5 + (i * 7) % 9;
      const flick = 0.75 + 0.25 * Math.sin(frame * 0.013 + i * 1.9);
      for(let d = 1; d < 120; d += 2){ const a = 0.11 * flick * (1 - d / 120); if(a < 0.015) break;
        const x = Math.round(base - d * 0.38); if(x + w < x0 || x > x1) continue;
        ctx.fillStyle = `rgba(210,250,255,${(Math.round(a * 40) / 40).toFixed(3)})`; ctx.fillRect(Math.max(x0, x), wy + d, Math.min(x1, x + w) - Math.max(x0, x), 2); } }
    for(const s of tops){ const y = s.y - cy; if(y < wy || y > VH) continue;   // caustics on the tops under the water
      const a = Math.max(0.3, 0.85 - (s.y - L.water) / 300);
      for(let x = Math.max(s.x, L.waterX ? L.waterX[0] : 0); x < s.x + s.w; x++){ const sx = x - cx; if(sx < 0 || sx >= VW) continue;
        const c = Math.sin(x * 0.31 + frame * 0.05) + Math.sin(x * 0.13 - frame * 0.035 + s.y) + Math.sin(x * 0.07 + frame * 0.02);
        if(c > 1.2){ ctx.fillStyle = `rgba(250,255,225,${(c > 1.9 ? a : a * 0.45).toFixed(2)})`; ctx.fillRect(sx, y, 1, c > 1.9 ? 3 : 2); }
        const c2 = Math.sin(x * 0.23 - frame * 0.04 + 2) + Math.sin(x * 0.11 + frame * 0.03 + s.y);   // a pool of light a little way into the sand
        if(c2 > 1.6){ ctx.fillStyle = `rgba(220,255,255,${(a * 0.35).toFixed(2)})`; ctx.fillRect(sx, y + 4, 1, 2); } } }
    for(const p of specks){                                          // specks in the water, drifting
      const sx = ((p.x - cx * p.k + Math.sin(frame * 0.01 + p.y) * 6) % 400 + 400) % 400 - 40, sy = wy + 4 + ((p.y + frame * p.s) % 160);
      if(sx < x0 || sx >= x1 || sy >= VH) continue;
      ctx.fillStyle = p.k > 1 ? 'rgba(230,250,255,0.6)' : 'rgba(200,235,250,0.35)'; ctx.fillRect(Math.round(sx), Math.round(sy), 1, 1); } };
  // weed on the sea floor and the steps, swaying (world space: drawn behind him)
  const tufts = [];
  for(const s of tops) for(let x = s.x + 3; x < s.x + s.w - 3; x += 5 + Math.floor(hash2(x, s.y) * 9)){
    if(L.waterX && x < L.waterX[0] + 2) continue; if((o.clear || []).some(([a, b]) => x > a && x < b)) continue;
    tufts.push({x, y: s.y, h: 3 + Math.floor(hash2(x, 5) * 6), n: 2 + Math.floor(hash2(x, 6) * 3), ph: hash2(x, 8) * 6}); }
  const g = o.grass || ['#2a7c5a', '#46a46c', '#86d088'];
  return () => { for(const T of tufts){
    for(let b = 0; b < T.n; b++){ const lean = (b - (T.n - 1) / 2) * 0.35, hh = T.h - (b & 1) * 2;
      let px = null;
      for(let j = 0; j < hh; j++){ const sw = Math.sin(frame * 0.03 + T.ph + j * 0.25) * (j / hh) * 1.5, x = Math.round(T.x + b * 2 - T.n + lean * j + sw);
        ctx.fillStyle = j > hh - 3 ? g[2] : j > hh / 3 ? g[1] : g[0]; ctx.fillRect(x, T.y - 1 - j, 1, 1);
        if(px !== null && Math.abs(x - px) > 0) ctx.fillRect(Math.min(x, px), T.y - 1 - j, Math.abs(x - px) + 1, 1);   // no gaps in the blade
        px = x; } } } };
}

// ═══ The near layer: things between the camera and him (engine/depth.js, at SH_Z.near) ═══
// Pretty, never in the way. Each piece stands in the world at its x, rooted well below the floor there, so on
// the ground it frames the bottom of the screen under his feet and as he climbs it sinks away; sparse; soft and a
// little in shadow (the level's LEVEL.depth). Anything it would cross (him, an egg) shows through: it fades to a
// ghost while they overlap. It belongs at the foot of the frame: rooted on a ledge above him, it fades away. Grass and kelp sway; rocks are painted once.
//   SH_DEPTH                 the Shallows' focus: deep (clear water, daylight): the far a touch soft, the near soft
//   shNear(L, o)             places a level's pieces: o = {kinds: {land: [...], wet: [...]}, every, from, to, seed,
//                            skip: [[x0, x1]…], pal, wetPal, rim, below(x): in a cave, the floor is the first ground
//                            below this height}; on the ground he walks (where it's level), on land or under the water (wet)
//   drawShallowsNear(L)      draws them; a level calls it first thing in its drawFG
const SH_DEPTH = {focus: 0, range: 0.05, near: {blur: 5, cap: 1.2, haze: 0.8, max: 0.15, col: '#0a1e2c'}, far: {blur: 0.9}};
const SH_NEAR_DEEP = 60;                                           // how far below the floor a piece is rooted (its tips stay below his feet)
const SH_NEAR_PAL = {
  sand:  ['#5a5446', '#7a725e', '#9c927a', '#bcb298', '#d8d0b6'],   // pale beach stone
  stack: ['#2a2622', '#3e3830', '#57504a', '#726a60', '#8e867a'],   // the stacks' dark rock
  wet:   ['#163440', '#1f4652', '#2a5a66', '#3a707a', '#4e8890'],   // stone under the water
  cave:  ['#05090c', '#0a1216', '#121c22', '#1c2a30', '#2a3c42'],   // the grotto's rock
};
function shLowestTop(L, x){ let t = -1; for(const c of L.colliders) if(c.t === 'g' && x >= c.x && x < c.x + c.w && c.y > t && c.h > 4) t = c.y; return t < 0 ? L.h : t; }
function shSurface(L, x, min = 0){ let t = L.h; for(const c of L.colliders) if(c.t === 'g' && x >= c.x && x < c.x + c.w && c.h > 4 && c.y < t && c.y >= min && c.w > 3) t = c.y; return t; }   // the ground he walks on at x (below min: a cave's floor, not the ground over it)
const shNearFloor = (L, x, min = 0) => { const t = shSurface(L, x, min);   // ...if it's level for a stretch (not by a cliff's edge): else none
  for(let d = -60; d <= 60; d += 10) if(Math.abs(shSurface(L, x + d, min) - t) > 14) return null; return t; };
function shNear(L, o){
  const R = rng(o.seed || 7), out = [], every = o.every || 440;
  for(let x = (o.from ?? 160) + R() * 120; x < (o.to ?? L.w - 80); x += every * (0.75 + R() * 0.5)){
    if((o.skip || []).some(([a, b]) => x > a && x < b)) continue;
    let floor = null; for(let k = 0; k < 5 && floor === null; k++){ floor = shNearFloor(L, x, o.below ? o.below(x) : 0); if(floor === null) x += 50; }
    if(floor === null || floor >= L.h) continue;
    const wet = L.water !== undefined && floor > L.water + 6 && (!L.waterX || (x > L.waterX[0] && x < L.waterX[1]));
    const kinds = wet ? o.kinds.wet : o.kinds.land; if(!kinds || !kinds.length) continue;
    const kind = kinds[Math.floor(R() * kinds.length)], seed = Math.floor(R() * 9999);
    const p = {x: Math.round(x), foot: floor + SH_NEAR_DEEP, kind, seed, wet, h: 0, w: 0, a: 1};
    if(kind === 'rock' || kind === 'rocks'){ p.w = 56 + Math.floor(R() * 30); p.h = 34 + Math.floor(R() * 16);
      p.pal = SH_NEAR_PAL[wet ? (o.wetPal || 'wet') : (o.pal || 'sand')];
      p.cv = shNearRock(seed, p.w, p.h, p.pal, {grass: !wet && o.pal !== 'cave' && o.pal !== 'stack', weed: wet, rim: o.rim}); }
    else if(kind === 'grass'){ p.w = 44 + Math.floor(R() * 18); p.h = 56 + Math.floor(R() * 18); }
    else if(kind === 'kelp'){ p.w = 20; p.h = 66 + Math.floor(R() * 20); }
    out.push(p); }
  L.near = out; return out;
}
// a rounded rock, lit from the upper left, with cracks and specks; grass on top on land, weed and an anemone under water
function shNearRock(seed, w, h, pal, o = {}){
  const X = new Pix(w + 8, h + 8), N = noise2(seed, w + 8), R = rng(seed), top = new Array(w + 8).fill(h + 8);
  const lumps = [[w * (0.3 + R() * 0.15), w * 0.34, h * (0.75 + R() * 0.25)], [w * (0.62 + R() * 0.15), w * 0.3, h * (0.55 + R() * 0.35)]];
  for(let x = 0; x < w + 8; x++){ let t = h + 8;
    for(const [cx, hw, hh] of lumps){ const u = (x - 4 - cx) / hw; if(Math.abs(u) < 1) t = Math.min(t, Math.round(h + 8 - hh * Math.sqrt(1 - u * u) - (N(x * 0.3, 1) - 0.5) * 3)); }
    top[x] = t; }
  for(let x = 0; x < w + 8; x++) for(let y = top[x]; y < h + 8; y++){
    const d = y - top[x], side = (top[x + 1] ?? 99) - (top[x - 1] ?? 99);
    let t = 0.55 - d * 0.018 + (N(x * 0.12, y * 0.12) - 0.5) * 0.35 + (side > 0 ? 0.12 : side < 0 ? -0.12 : 0);
    if(d < 2) t += 0.3; if(hash2(x * 3, y * 7) < 0.05) t -= 0.25;
    if(Math.sin(x * 0.2 + y * 0.9 + N(x * 0.05, 3) * 6) > 0.97 && d > 3) t -= 0.35;   // a crack
    X.set(x, y, pal[Math.max(0, Math.min(4, Math.round(t * 4)))]); }
  for(let x = 1; x < w + 7; x++){ const t = top[x]; if(t >= h + 6) continue;
    if(o.grass && hash2(x, seed) < 0.45) for(let k = 1; k < 2 + Math.floor(hash2(x, seed + 1) * 4); k++) X.set(x + (k > 2 ? (x & 1 ? 1 : -1) : 0), t - k, k > 2 ? '#a6b872' : '#6e8a4a');
    if(o.weed && hash2(x, seed + 2) < 0.3) for(let k = 1; k < 2 + Math.floor(hash2(x, seed + 3) * 5); k++) X.set(x + Math.round(Math.sin(k * 0.8) * 0.6), t - k, k > 3 ? '#4a9a6a' : '#2e6e52');
    if(o.rim && hash2(x, seed + 4) < 0.7) X.set(x, t, o.rim); }
  if(o.weed){ const ax = 4 + Math.floor(w * (0.3 + R() * 0.4)), at = top[ax];                 // an anemone
    for(let k = -2; k <= 2; k++) for(let j = 1; j < 4 - Math.abs(k) + 1; j++) X.set(ax + k, at - j, j > 2 ? '#ffb8c8' : '#e07a96'); }
  return X.done();
}
function shNearGrass(p, sx, by){                                   // dune grass: blades curving up and over, swaying
  const n = 22;
  for(let i = 0; i < n; i++){ const r = hash2(p.seed, i), bx = sx + (i / (n - 1) - 0.5) * p.w * 0.8, hh = p.h * (0.55 + r * 0.45);
    const lean = (i / (n - 1) - 0.5) * 1.6 + (r - 0.5) * 0.6, ph = r * 6;
    for(let j = 0; j < hh; j++){ const u = j / hh, sway = Math.sin(frame * 0.025 + ph + u * 1.5) * 3 * u * u;
      const x = Math.round(bx + lean * u * u * 14 + sway), y = Math.round(by - j);
      ctx.fillStyle = u > 0.82 ? '#d8cc8e' : u > 0.5 ? '#9cb064' : u > 0.2 ? '#6c8c46' : '#4c6a34';
      ctx.fillRect(x, y, u < 0.35 ? 2 : 1, 1); } }
}
function shNearKelp(p, sx, by){                                    // a kelp frond, tall, broad blades, drifting
  const ph = hash2(p.seed, 3) * 6;
  for(let j = 0; j < p.h; j++){ const u = j / p.h, sway = Math.sin(frame * 0.016 + ph + u * 2.2) * 7 * u * u, x = Math.round(sx + sway), y = by - j;
    ctx.fillStyle = '#2c5a3a'; ctx.fillRect(x, y, 2, 1);
    if(j % 5 === 2 && j > 6){ const side = (j / 5 | 0) & 1 ? 1 : -1, len = Math.round(7 - u * 3);
      for(let q = 1; q <= len; q++){ ctx.fillStyle = q > len - 2 ? '#7ab26a' : q > 2 ? '#4e8a52' : '#3a7046';
        ctx.fillRect(x + (side > 0 ? 1 + q : -q), y + Math.round(q * q * 0.08), 1, 2); } } }
  ctx.fillStyle = '#86c070'; ctx.fillRect(Math.round(sx + Math.sin(frame * 0.016 + ph + 2.2) * 7), by - p.h, 2, 2);
}
function drawShallowsNear(L, cx, cy){
  if(!L.near || !L.near.length) return;
  const z = SH_Z.near, guards = [{x: P.x - cx, y: P.y - cy, w: P.w, h: P.h}];   // (screen space) what must show through
  if(L.eggs) for(const e of L.eggs.list) if(!e.got) guards.push({x: e.x - 6 - cx, y: e.y - 12 - cy, w: 12, h: 12});
  const vis = [];   // pick out what's in frame first: with nothing there, the layer costs nothing
  for(const p of L.near){
    const sx = Math.round(depthX(p.x, z, cx)), by = Math.round(depthY(p.foot, z, cy)), hw = p.w / 2 + 14;
    if(sx + hw < -10 || sx - hw > VW + 10 || by - p.h > VH + 4) continue;
    const low = Math.max(0, Math.min(1, (by - VH * 0.8) / (VH * 0.06)));   // it belongs at the frame's foot: rooted higher (seen from below), it fades
    if(low > 0) vis.push({p, sx, by, hw, low}); }
  if(!vis.length) return;
  depthLayer(z, () => {
    for(const {p, sx, by, hw, low} of vis){
      const box = {x: sx - hw, y: by - p.h - 4, w: hw * 2, h: p.h + 4}, hit = guards.some(g => g.x < box.x + box.w && g.x + g.w > box.x && g.y < box.y + box.h && g.y + g.h > box.y);
      p.a = frame - (p.seen ?? -9) > 2 ? (hit ? 0.25 : 1) : p.a + ((hit ? 0.25 : 1) - p.a) * 0.12;   // (a ghost while it's over him or an egg)
      p.seen = frame;
      ctx.globalAlpha = p.a * low;
      if(p.cv) ctx.drawImage(p.cv, Math.round(sx - p.w / 2 - 4), by - p.h - 8);
      else if(p.kind === 'grass') shNearGrass(p, sx, by);
      else if(p.kind === 'kelp') shNearKelp(p, sx, by);
      ctx.globalAlpha = 1; } }, {keep: 0.35});
}
