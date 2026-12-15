// ═══ Her, still, in his arms (DESIGN.md section 9: the Garden, and the Stair to come) ═══
// After the Lost City's lift she is black, her light out, and never moves of her own accord. The Terraces drew her in
// his arms with the chute's canopy (`drawCanopy`), which breathes and stirs on the clock: right while she still lived on
// his pack, wrong now. Here she is drawn still: her bell never pulses, and her tentacles swing only with him: a pendulum
// driven by his steps and his stopping (`herSwing`), so when he stops they swing on and settle. Dead weight, felt.
//
//   HER_BLACK                  her rim, tendrils, tips and line, spent (shiny black); the Terraces' LT_BLACK is this
//   herSwingReset()            the pendulum at rest
//   herSwing(vx, step)         each frame: his speed (its change kicks her), step true on a footfall
//   drawHerHeld(cx, top, dir, o)  her bell (its middle cx, its top) and her tentacles hanging from it; o.flower: the
//                              flower lying on her bell; o.lift: her bell lifted a pixel (the hitch); o.floor: the
//                              ground (her tentacles lie along it rather than through it)

const HER_BLACK = {rim: '#5a606c', tend: '#1a1c22', tip: '#8a90a0', line: '#1a1c22'};
const HER_SW = {a: 0, v: 0, vx: 0};
function herSwingReset(){ HER_SW.a = 0; HER_SW.v = 0; HER_SW.vx = 0; }
function herSwing(vx, step){
  const S = HER_SW, dv = vx - S.vx; S.vx = vx;
  S.v -= dv * 1.6;                                         // (he slows: they swing on ahead of him; he sets off: they trail)
  if(step) S.v += 0.09 * Math.sign(vx || 1);               // (each footfall: a small push)
  S.v -= S.a * 0.018; S.v *= 0.965; S.a += S.v;            // (a slow pendulum, losing a little each swing)
  S.a = Math.max(-3.5, Math.min(3.5, S.a));
}
// the tentacles: [x from her middle, length]; the outer ones short, curling under, the middle ones long
const HER_TENDS = [[-4, 7], [-2, 11], [0, 9], [2, 12], [4, 6]];
function drawHerHeld(cx, top, dir, o = {}){
  cx = Math.round(cx); top = Math.round(top) - (o.lift ? 1 : 0);
  const C = jellyDarkCols(5), A = HER_BLACK, w = 11, h = 5, half = 5, R = (x, y, c) => plot(x, y, c);
  const bottom = top + h;
  // tentacles first (behind the bell's rim): each a chain of pixels hanging, the pendulum's swing growing to the tip
  HER_TENDS.forEach(([dx, len], i) => {
    const lag = 1 - i * 0.06;
    let lie = 0;
    for(let k = 1; k <= len; k++){ const u = k / len, sx = HER_SW.a * lag * Math.pow(u, 1.4) * -dir, y = bottom + k;
      if(o.floor != null && y >= o.floor) lie++;                                                      // (on the ground: it lies along it)
      R(cx + dx * dir + Math.round(sx + Math.sin(i * 1.7 + k * 0.5) * 0.35) + lie * (dx < 0 ? -1 : 1), Math.min(y, o.floor != null ? o.floor - 1 : y), k === len ? A.tip : k > len - 3 ? '#2a2c34' : A.tend); } });
  // the bell: a dome, dark, still (no pulse), dithered from her mid black to her deepest
  for(let dx = -half; dx <= half; dx++){
    const u = dx / (half + 0.5), hh = Math.round(h * Math.sqrt(Math.max(0, 1 - u * u))), x = cx + dx, y0 = bottom - hh;
    R(x, y0 - 1, '#07060c');
    R(x, y0, C[0]);
    for(let y = y0 + 1; y < bottom; y++) R(x, y, (y - y0) < 2 ? C[1] : (BAYER[(y & 3) * 4 + (x & 3)] > 0.5 ? C[2] : C[1]));
    R(x, bottom, A.rim);
  }
  // her sheen: a hard white highlight along her bell's top, a smaller one below it (the white world in her; never gold)
  for(const d of [-2, -1, 0]) R(cx + d * dir - dir, top + 1, '#e8eef2');
  R(cx - 3 * dir, top + 2, '#9aa2ae'); R(cx + 2 * dir, top + 3, '#4a505c');
  if(o.flower){ const fx = cx + dir, fy = top - 1, P = MURAL_INGR[4][0];   // the flower, lying on her: its pink on her black
    R(fx - 2, fy, '#ffffff'); R(fx + 2, fy, '#c8b070');                    // (its stem's ends, white and gold)
    R(fx - 1, fy - 1, P); R(fx, fy - 1, MURAL_INGR[4][1]); R(fx + 1, fy - 1, P); R(fx, fy - 2, P); R(fx, fy, P); R(fx - 1, fy + 1, '#4a2a3a'); R(fx + 1, fy + 1, '#4a2a3a'); }   // (and its colour, a little, on her)
}
