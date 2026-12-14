// ═══ The Wreck: the level painted once (its shapes and play: game/wreck.js; its light, glow and back: wreck-art.js) ═══
// DESIGN.md, The Wreck, the art pass (the owner's): the makers' aesthetic strong from the first frame and through the
// whole Wreck: they are pulling this ship apart to inspect it, so their work is bolted awkwardly onto it (a clamp round
// its bow, a gantry over its waist, probes in its hull, cut-lines glowing where they've opened it, a plate peeled off
// and hung up, inventory tags). The ship itself is the octopuses': pirate-coded, sci-fi, not wooden: bulging plates
// like a mantle's skin, rows of suckers, tentacle pipes, tentacle masts and yards, torn black membrane sails with
// their emblem (a skull over curling arms), an octopus figurehead, ink cannons, cargo pods of inky blue, banded,
// dim cerise glands for lamps (their colours, the owner's: cerise and inky blue, bruise-purple shadows). Painted in their own colours; the level's light tints them.
//   wkTerrain()      the whole level, once (3800 by 1200), and WK_EMIT, what glows
// Its primitives: wkTent (a tentacle or tentacle pipe along points: shaded tube, bands, suckers along one side),
// wkBez/wkCurl (points along a curve, a curl), wkSucker, wkPlates (the hull's plates, pixel by pixel), wkPod,
// wkSuckerPort, wkEmblem, wkMembrane (a torn sail), wkMakersPanel (their wall), wkMakersBeam (their pale stone).

const WK_C = {ink: '#16121a'};
// the octopuses' colours (the owner's): cerise and inky blue, bruise-purple in the shadows. Their skin cerise, patched
// with inky blue where it shifts colour; their pipes and tubes bruise-purple; suckers pale pink; their cargo and the
// bands on it inky blue; their inks a deep purple (not black: the makers' black is theirs, and the edge light tells
// the two apart by it, wkRimMask)
const WK_S = {ink: '#1c0826', plateD: '#3e1038', plate: '#7a2058', plateL: '#b63680', plateH: '#e85aa4', rust: '#2c3a7c', spot: '#1e2458',
  suck: '#ffbcd8', suckL: '#fff0f6', suckD: '#b4628e', suckIn: '#2c0a26', brass: '#3a4a9a', brassL: '#7e94e0', brassD: '#1c2456',
  pipe: '#56286e', pipeL: '#8a4aa8', pipeD: '#2e1242', flesh: '#220a26', fleshL: '#3e1a48', mem: 'rgba(14,12,38,0.82)', memL: 'rgba(70,40,100,0.7)'};
const WK_TEAL = (a) => `rgba(120,255,230,${a.toFixed(2)})`;
const WK_EMIT = [];                                             // what glows: [x, y, w, h, kind] (drawn in its own light: wreck-art.js)
const wkN = noise2(71, 256);                                    // value noise (engine/paint.js), period 256
const wkHex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ── curves ──
function wkBez(p0, p1, p2, p3, step = 1.2){
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) + Math.hypot(p3[0] - p2[0], p3[1] - p2[1]);
  const n = Math.max(2, Math.ceil(len / step)), out = [];
  for(let i = 0; i <= n; i++){ const t = i / n, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, d = t ** 3;
    out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]); }
  return out;
}
// a curl: from (x, y), heading at angle a0, winding `turns` times (dir 1 clockwise on screen), tightening
function wkCurl(x, y, a0, R, turns, dir = 1){
  const out = [], n = Math.ceil(turns * 40); let px = x, py = y;
  for(let i = 0; i <= n; i++){ const u = i / n, r = R * (1 - u * 0.85), a = a0 + dir * u * turns * Math.PI * 2;
    out.push([px, py]); px += Math.cos(a) * r * Math.PI * 2 * turns / n; py += Math.sin(a) * r * Math.PI * 2 * turns / n; }
  return out;
}
// ── a tentacle (or a tentacle pipe) along pts: a shaded tube r0 to r1 thick, banded every `band` px, suckers along
// one side every `suck` px; colours: {ink, d, b, l} (defaults the ship's pipe) ──
function wkTent(g, pts, r0, r1, o = {}){
  const C = o.col || {ink: WK_S.ink, d: WK_S.pipeD, b: WK_S.pipe, l: WK_S.pipeL}, n = pts.length, rad = i => r0 + (r1 - r0) * (i / (n - 1));
  const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, Math.max(0.5, r), 0, 6.3); g.fill(); };
  for(let i = 0; i < n; i++) disc(pts[i][0], pts[i][1], rad(i) + 1, C.ink);
  for(let i = 0; i < n; i++) disc(pts[i][0], pts[i][1], rad(i), C.d);
  for(let i = 0; i < n; i++){ const r = rad(i); disc(pts[i][0] - r * 0.18, pts[i][1] - r * 0.28, r * 0.72, C.b); }
  for(let i = 0; i < n; i++){ const r = rad(i); if(r >= 1.5) disc(pts[i][0] - r * 0.35, pts[i][1] - r * 0.5, r * 0.3, C.l); }
  let run = 0;
  for(let i = 1; i < n; i++){ const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], d = Math.hypot(dx, dy) || 1; run += d;
    const nx = -dy / d, ny = dx / d, r = rad(i);
    if(o.band && run % o.band < d && r > 2){ g.strokeStyle = C.d; g.lineWidth = 1; g.beginPath(); g.moveTo(pts[i][0] + nx * r * 0.9, pts[i][1] + ny * r * 0.9); g.lineTo(pts[i][0] - nx * r * 0.9, pts[i][1] - ny * r * 0.9); g.stroke(); }
    if(o.suck && (run + o.suck / 2) % o.suck < d && r > 1.6){ const s = o.side || 1; wkSucker(g, pts[i][0] + nx * s * r * 0.7, pts[i][1] + ny * s * r * 0.7, Math.max(0.9, r * 0.42)); } }
}
function wkSucker(g, x, y, r){
  g.fillStyle = WK_S.suckD; g.beginPath(); g.arc(x, y, r + 0.6, 0, 6.3); g.fill();
  g.fillStyle = WK_S.suck; g.beginPath(); g.arc(x - r * 0.15, y - r * 0.2, r, 0, 6.3); g.fill();
  if(r > 1.2){ g.fillStyle = WK_S.suckIn; g.beginPath(); g.arc(x, y, r * 0.45, 0, 6.3); g.fill(); g.fillStyle = WK_S.suckL; g.fillRect(Math.round(x - r * 0.7), Math.round(y - r * 0.7), 1, 1); }
}
// a port with a sucker's rim (portholes; the octopuses' holes; the ink cannons, with a brass muzzle)
function wkSuckerPort(g, x, y, r, gun){
  g.fillStyle = WK_S.ink; g.beginPath(); g.arc(x, y, r + 2, 0, 6.3); g.fill();
  g.fillStyle = WK_S.suckD; g.beginPath(); g.arc(x, y, r + 1, 0, 6.3); g.fill();
  g.fillStyle = WK_S.suck; g.beginPath(); g.arc(x - 0.5, y - 0.7, r, 0, 6.3); g.fill();
  for(let k = 0; k < 10; k++){ const a = k / 10 * 6.283; g.fillStyle = WK_S.suckD; g.fillRect(Math.round(x + Math.cos(a) * (r - 0.5)), Math.round(y + Math.sin(a) * (r - 0.5)), 1, 1); }   // its ribbed rim
  g.fillStyle = WK_S.suckIn; g.beginPath(); g.arc(x, y, r - 2, 0, 6.3); g.fill();
  if(gun){ g.strokeStyle = WK_S.brassD; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r - 2.5, 0, 6.3); g.stroke(); g.strokeStyle = WK_S.brassL; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r - 2.5, 3.6, 5.2); g.stroke();
    g.fillStyle = '#000'; g.beginPath(); g.arc(x, y, r - 4, 0, 6.3); g.fill(); }
}
// a cargo pod: a rounded capsule of inky blue, banded (the crates: their box is the ground; the pod fills it)
function wkPod(g, x, y, w, h){
  const r = Math.min(5, w / 2 - 1);
  for(let j = 0; j < h; j++){ const e = j < r ? r - Math.sqrt(r * r - (r - j) ** 2) : j > h - 2 ? 1 : 0;
    for(let i = Math.ceil(e); i < w - Math.ceil(e); i++){ const u = i / (w - 1), k = 1 - Math.abs(u - 0.38) * 2.2 - j / h * 0.3;
      g.fillStyle = i === Math.ceil(e) || i === w - 1 - Math.ceil(e) ? WK_S.ink : k > 0.75 ? '#5a70c8' : k > 0.3 ? WK_S.rust : '#18204a'; g.fillRect(x + i, y + j, 1, 1); } }
  for(const by of [Math.round(h * 0.28), Math.round(h * 0.7)]){ g.fillStyle = WK_S.brassD; g.fillRect(x + 1, y + by, w - 2, 2); g.fillStyle = WK_S.brass; g.fillRect(x + 2, y + by, w - 4, 1); g.fillStyle = WK_S.brassL; g.fillRect(x + 3, y + by, 2, 1); }
  g.fillStyle = WK_S.brassL; g.fillRect(x + Math.floor(w / 2) - 1, y, 2, 1);
}
// their emblem: a skull over curling arms (the octopuses' jolly roger), in bone on black
function wkEmblem(g, x, y, s){
  const B = '#ffe8f2', D = '#c87aa4';
  for(const k of [-1.5, -0.5, 0.5, 1.5]) wkTent(g, wkCurl(x + k * 3 * s, y + 5 * s, Math.PI / 2 + k * 0.4, 2.2 * s, 0.8, k < 0 ? 1 : -1), 1.3 * s, 0.4, {col: {ink: '#120a10', d: D, b: B, l: '#fff6e0'}});
  g.fillStyle = B; g.beginPath(); g.ellipse(x, y, 5 * s, 4.6 * s, 0, 0, 6.3); g.fill(); g.fillRect(x - 3 * s, y + 2 * s, 6 * s, 3 * s);
  g.fillStyle = '#120a10'; g.beginPath(); g.ellipse(x - 2 * s, y, 1.5 * s, 1.7 * s, 0, 0, 6.3); g.ellipse(x + 2 * s, y, 1.5 * s, 1.7 * s, 0, 0, 6.3); g.fill();
  g.fillRect(x - 0.5, y + 2 * s, 1, 1.5 * s); for(let i = -2; i <= 2; i += 2) g.fillRect(x + i * s * 0.7, y + 4 * s, 1, 1.2 * s);
}
// a torn sail: black membrane hung from a yard (x0 to x1 at y), webbed with veins, holed and ragged at its foot
function wkMembrane(g, x0, x1, y, h, emblem){
  const w = x1 - x0;
  for(let i = 0; i < w; i++){ const u = i / w, foot = h * (0.62 + 0.38 * Math.sin(u * Math.PI)) * (0.7 + 0.3 * wkN((x0 + i) * 0.09, y * 0.1));
    for(let j = 0; j < foot; j++){ if(j > foot - 4 && hash2(x0 + i, y + j) < 0.5) continue;
      if(wkN((x0 + i) * 0.04, (y + j) * 0.05) > 0.78) continue;                                                   // holes, torn
      g.fillStyle = j > foot - 2 ? WK_S.memL : WK_S.mem; g.fillRect(x0 + i, y + j, 1, 1); } }
  g.strokeStyle = WK_S.memL; g.lineWidth = 1;                                                                      // its veins, from the yard
  for(let k = 1; k < 6; k++){ const sx = x0 + w * k / 6; g.beginPath(); g.moveTo(sx, y); g.quadraticCurveTo(sx + (k - 3) * 2, y + h * 0.4, sx + (k - 3) * 5, y + h * 0.75); g.stroke(); }
  if(emblem) wkEmblem(g, Math.round((x0 + x1) / 2), Math.round(y + h * 0.36), emblem);
}
// ── the hull's plates: overlapping scales of armour like a mantle's skin, each bulging, its lower edge rounded, rows
// hanging over the rows below; mottled, patched inky blue where the skin shifts colour, a spot here and there. Pixel by pixel (an ImageData: fast) ──
// inside(x, y): whether that pixel is hull. R: a scale's radius (its rows R * 0.75 apart)
function wkPlates(g, x0, y0, x1, y1, inside, R = 13){
  const W = x1 - x0, H = y1 - y0, img = g.createImageData(W, H), d = img.data, ph = Math.round(R * 0.75), pw = R * 2 - 2;
  const P = [WK_S.ink, WK_S.plateD, WK_S.plate, WK_S.plateL, WK_S.plateH].map(wkHex), Rr = wkHex(WK_S.rust), Sp = wkHex(WK_S.spot), Su = wkHex(WK_S.suckD);
  const bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ const wx = x + x0, wy = y + y0; if(!inside(wx, wy)) continue;
    let c = null;
    for(let r = Math.floor(y / ph) - 2; r <= Math.floor(y / ph); r++){         // the uppermost row whose scale covers it (rows hang over those below)
      const off = (r & 1) * (pw >> 1), k = Math.round((wx - off) / pw), sx = k * pw + off, sy = r * ph, dx = wx - sx, dy = (y - sy), dd = Math.hypot(dx, dy);
      if(dd >= R || dy < -2) continue;
      const u = dd / R, th = bay[(wy & 3) * 4 + (wx & 3)] / 16 - 0.5;
      if(u > 0.9) c = P[0]; else if(u > 0.8) c = P[1];
      else { const b = 3.4 - u * 2.2 - (dx + dy) / R * 0.6; c = P[Math.max(1, Math.min(4, Math.round(b + th * 0.8)))];
        const m = wkN(wx * 0.05, wy * 0.07); if(m > 0.7 && th + 0.5 < (m - 0.7) * 4) c = Rr;
        if(hash2(k * 7 + 3, r) < 0.18 && Math.hypot(dx, dy - R * 0.5) < 1.6) c = Su;              // a sucker-rivet
        if(hash2(wx >> 2, wy >> 2) < 0.02) c = Sp; }
      break; }
    if(!c) c = P[0];
    const q = (y * W + x) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; }
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; tmp.getContext('2d').putImageData(img, 0, 0); g.drawImage(tmp, x0, y0);
}
// ── the makers' work: their pale cut stone (a beam, a block), their wall of panels ──
// ── the makers' work in the Wreck (the owner's, 2026-12-14: "the Maker aesthetic appears to have become very simplified
// throughout this level... look at the well... the piping there... the details in the doors, switches, vents, and even
// the little stone holder pieces. Where have the teal runes and little mechanical doodats gone?"). Their one language
// (game/makers-art.js): the pale cut stone of the spouts, the dark stone of her doors, panelled, seamed and riveted,
// teal inlay and her runes cut into it, old: chipped, stained, cracked, a light dead here and there. And their small
// machinery hung off it: clamps, boxes with a blinking light, valve wheels, cables in loops ──
const WK_RUNES = [                                                // their runes, 3 by 5 (her glyph's kin), cut into their stone
  [[1, 0], [0, 1], [2, 1], [1, 2], [1, 3], [0, 4], [2, 4]], [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [0, 3], [2, 3], [1, 4]],
  [[1, 0], [1, 1], [0, 2], [1, 2], [2, 2], [1, 3], [1, 4]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2], [1, 3], [0, 4], [2, 4]],
  [[1, 0], [0, 1], [2, 1], [0, 2], [2, 2], [1, 3], [1, 4]], [[0, 0], [1, 0], [2, 1], [1, 2], [0, 3], [1, 4], [2, 4]]];
function wkRune(g, x, y, k, lit = true){                          // a rune cut into their stone: a recess, its strokes dim teal; lit, it glows (WK_EMIT 'rune')
  g.fillStyle = MAKERS_DARK.seam; g.fillRect(x - 1, y - 1, 5, 7); g.fillStyle = MAKERS_DARK.edge; g.fillRect(x - 1, y + 5, 5, 1);
  g.fillStyle = '#16403c'; for(const [dx, dy] of WK_RUNES[k % WK_RUNES.length]) g.fillRect(x + dx, y + dy, 1, 1);
  if(lit) WK_EMIT.push([x, y, k % WK_RUNES.length, 0, 'rune']);
}
function wkBolt(g, x, y){ g.fillStyle = MAKERS_PALE.ink; g.fillRect(x, y, 2, 2); g.fillStyle = MAKERS_PALE.lit; g.fillRect(x, y, 1, 1); }
// their machinery, hung under a beam (never on top: what he walks on stays clear): k picks which
function wkGadget(g, x, y, k){
  const S = MAKERS_PALE, D = MAKERS_DARK;
  if(k === 0){ g.fillStyle = S.ink; g.fillRect(x - 4, y, 9, 7); g.fillStyle = D.band; g.fillRect(x - 3, y, 7, 6); g.fillStyle = D.edge; g.fillRect(x - 3, y, 7, 1);   // a box: two lights
    g.fillStyle = S.face; g.fillRect(x - 3, y + 5, 7, 1); WK_EMIT.push([x - 1, y + 2, 0, 0, 'tip'], [x + 2, y + 2, 0, 0, 'tip']); }
  else if(k === 1){ g.fillStyle = S.shade; g.fillRect(x, y, 1, 4); g.strokeStyle = S.ink; g.lineWidth = 2; g.beginPath(); g.arc(x + 0.5, y + 7, 3, 0, 6.3); g.stroke();   // a valve wheel
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.arc(x + 0.5, y + 7, 3, 3.6, 5.6); g.stroke(); g.fillStyle = S.lit; g.fillRect(x, y + 6, 1, 2); }
  else if(k === 2){ g.strokeStyle = S.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 8, y); g.quadraticCurveTo(x, y + 12, x + 9, y); g.stroke();   // a cable, sagging in a loop
    g.strokeStyle = '#3a3640'; g.beginPath(); g.moveTo(x - 8, y + 1); g.quadraticCurveTo(x, y + 12, x + 9, y + 1); g.stroke(); wkBolt(g, x - 9, y - 1); wkBolt(g, x + 8, y - 1); }
  else { g.fillStyle = S.ink; g.fillRect(x - 3, y, 7, 4); g.fillStyle = S.face; g.fillRect(x - 2, y, 5, 3); g.fillStyle = S.lit; g.fillRect(x - 2, y, 5, 1);   // a clamp and a lamp-eye
    g.fillStyle = D.seam; g.fillRect(x, y + 4, 1, 2); WK_EMIT.push([x, y + 6, 0, 0, 'dot']); }
}
function wkMakersBeam(g, x, y, w, h, o = {}){
  const S = MAKERS_PALE, D = MAKERS_DARK, hz = w >= h, L = hz ? w : h, T = hz ? h : w, R = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(a, b, c, d); };
  const at = (k, j, c, d, col) => hz ? R(x + k, y + j, c, d, col) : R(x + j, y + k, d, c, col);   // (along k, across j: either way round)
  R(x - 1, y - 1, w + 2, h + 2, S.ink);
  if(T >= 6){                                                      // a girder: pale cut-stone lips, a dark panelled core
    at(0, 0, L, T, D.band); at(0, 0, L, 1, S.lit); at(0, 1, L, 1, S.face); at(0, T - 2, L, 1, S.face); at(0, T - 1, L, 1, S.shade);
    at(0, 2, L, 1, D.edge);
    for(let k = 0; k < L; k++){ const n = hash2(x + k * (hz ? 1 : 0), y + k * (hz ? 0 : 1));
      if(n < 0.05) at(k, 0, 1, 1, S.chip); else if(n > 0.97) at(k, T - 1, 1, 1, S.deep);           // chipped lips
      if(n > 0.9 && n < 0.93) at(k, 2, 1, 2 + Math.floor(hash2(k, y) * (T - 3)), MAKERS_STAIN); }  // weeping stains
    for(let k = 12; k < L - 4; k += 16){ at(k, 2, 1, T - 4, D.seam); if(T >= 8){ hz ? wkBolt(g, x + k + 1, y + 2) : wkBolt(g, x + 2, y + k + 1); } }   // its panels, seams riveted
    if(!o.thread && T >= 7) for(let k = 3; k < L - 3; k++) if(hash2((x + k) >> 3, y + 917) > 0.35) at(k, T >> 1, 1, 1, hash2((x + k) >> 4, 918) < 0.25 ? D.dead : '#1c5a52');   // a dim inlay, dead in stretches
    for(let k = 20; k < L - 10; k += 40 + Math.floor(hash2(x, y + k) * 24)) if(T >= 8 && hash2(x + k, y) < 0.55){   // its runes
      const rx = hz ? x + k : x + ((T - 3) >> 1), ry = hz ? y + ((T - 5) >> 1) : y + k; wkRune(g, rx, ry, Math.floor(hash2(rx, ry) * 6), hash2(ry, rx) < 0.75); }
    if(hz && !o.bare && L >= 40) for(let k = 18; k < L - 12; k += 50 + Math.floor(hash2(x + k, 919) * 40)) if(hash2(x + k, y + 920) < 0.5) wkGadget(g, x + k, y + h + 1, Math.floor(hash2(k, x) * 4));   // their machinery, hung under
  } else {                                                         // a rail, a strut, a post: pale cut stone, seamed, a bolt
    R(x, y, w, h, S.face); at(0, 0, L, 1, S.lit); if(T > 2) at(0, T - 1, L, 1, S.shade);
    for(let k = 0; k < L; k++) if(hash2(x + k, y + 3) < 0.06) at(k, (k & 1) ? 0 : T - 1, 1, 1, S.chip);
    for(let k = 10; k < L - 3; k += 12) at(k, 0, 1, T, S.shade);
    if(T >= 4) for(let k = 5; k < L - 3; k += 24) at(k, 1, 1, 1, S.ink);
    if(L >= 30 && hash2(x, y + 921) < 0.3) WK_EMIT.push(hz ? [x + (L >> 1), y + (T >> 1), 0, 0, 'tip'] : [x + (T >> 1), y + (L >> 1), 0, 0, 'tip']);   // now and then a light set in it
  }
  const every = o.collar || 0;                                     // collars: the spouts' cut stone, a teal band lit in each
  if(every) for(let k = every; k < L - 3; k += every){ if(hz){ R(x + k, y - 1, 3, h + 2, S.lit); R(x + k + 2, y - 1, 1, h + 2, S.ink); R(x + k + 1, y - 1, 1, h + 2, S.shade); WK_EMIT.push([x + k + 1, y, 0, 0, 'dot']); }
    else { R(x - 1, y + k, w + 2, 2, S.lit); R(x - 1, y + k + 2, w + 2, 1, S.ink); WK_EMIT.push([x, y + k + 1, 0, 0, 'dot']); } }
  if(o.thread){ if(hz) WK_EMIT.push([x + 2, y + (h >> 1), w - 4, 1, 'thread']); else WK_EMIT.push([x + (w >> 1), y + 2, 1, h - 4, 'vthread']); }
}
function wkMakersWall(g, x0, y0, x1, y1, seed){
  const S = MAKERS_PALE, D = MAKERS_DARK, pw = 34, ph = 58, R = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(a, b, c, d); };
  R(x0, y0, x1 - x0, y1 - y0, D.inner);
  for(let y = y0; y < y1; y += ph) for(let x = x0; x < x1; x += pw){ const w = Math.min(pw, x1 - x), h = Math.min(ph, y1 - y), k = hash2(x + seed, y), kind = hash2(y + seed, x);
    if(w < 12 || h < 12) continue;
    R(x + 4, y + 4, w - 8, h - 8, k < 0.5 ? D.band : D.ring);                                        // the panel, recessed, bevelled
    R(x + 4, y + 4, w - 8, 1, D.edge); R(x + 4, y + 4, 1, h - 8, '#24404a'); R(x + 4, y + h - 5, w - 8, 1, D.seam); R(x + w - 5, y + 4, 1, h - 8, D.seam);
    for(const [bx, by] of [[x + 6, y + 6], [x + w - 8, y + 6], [x + 6, y + h - 8], [x + w - 8, y + h - 8]]) if(w > 20 && h > 20) wkBolt(g, bx, by);
    if(w < 22 || h < 30) continue;
    const cx = x + (w >> 1);
    if(kind < 0.2){ for(let j = y + 10; j < y + h - 10; j += 3){ R(x + 8, j, w - 16, 1, D.seam); R(x + 8, j + 1, w - 16, 1, S.deep); } R(x + 7, y + 9, w - 14, 1, S.lit); }   // a vent: slats
    else if(kind < 0.42){ for(let j = y + 10; j < y + h - 14; j += 9) wkRune(g, cx - 1, j, Math.floor(hash2(cx, j) * 6), hash2(j, cx) < 0.8); }   // a column of runes
    else if(kind < 0.58){ const py = y + (h >> 1); R(x - 1, py - 2, w + 2, 5, S.ink); R(x - 1, py - 1, w + 2, 3, S.face); R(x - 1, py - 1, w + 2, 1, S.lit);   // a pipe across it, clamped
      R(cx - 2, py - 3, 4, 7, S.lit); R(cx + 1, py - 3, 1, 7, S.ink); WK_EMIT.push([cx - 1, py, 0, 0, 'dot']); }
    else if(kind < 0.7){ R(cx - 6, y + 14, 12, 16, S.ink); R(cx - 5, y + 15, 10, 14, D.inner); R(cx - 5, y + 15, 10, 1, D.edge);   // a switch box: its lights, a lever
      WK_EMIT.push([cx - 3, y + 18, 0, 0, 'tip'], [cx, y + 18, 0, 0, 'tip'], [cx + 3, y + 18, 0, 0, 'dot']); R(cx - 3, y + 22, 1, 5, S.lit); R(cx - 4, y + 21, 3, 1, S.face); }
    else if(kind < 0.8){ let lx = x + 8 + Math.floor(hash2(x, 931) * (w - 16)); for(let j = y + 6; j < y + h - 6; j++){ g.fillStyle = '#03070a'; g.fillRect(lx, j, 1, 1); if(hash2(lx, j) < 0.35) lx += hash2(j, lx) < 0.5 ? -1 : 1; } }   // cracked
    if(k > 0.55) WK_EMIT.push([cx, y + 6, 1, h - 12, 'vthread']);                                    // their thread down it
    else if(hash2(x, y + 933) < 0.4) for(let j = y + 6; j < y + h - 6; j++) R(cx, j, 1, 1, hash2(j >> 3, x) < 0.3 ? D.dead : '#1c5a52');   // or its inlay, dead
    if(hash2(x + 3, y) < 0.1) for(let i = 0; i < 4; i++) R(x + 6 + i * 3, y + 4, 1, 3 + Math.floor(hash2(i, x) * 10), MAKERS_STAIN);   // stained from above
    if(k > 0.9 && h > 40){ const keep = ctx; ctx = g; drawMakersPlaque(cx, y + h - 22, 0.35, k > 0.96); ctx = keep; WK_EMIT.push([cx, y + h - 19, 0, 0, 'glyph']); } }
  for(let x = x0; x < x1; x += pw) wkMakersBeam(g, x, y0, 4, y1 - y0);                                                     // the frame: pale ribs
  for(let y = y0; y < y1; y += ph) wkMakersBeam(g, x0, y, x1 - x0, 4);
}

function wkTerrain(){
  const c = document.createElement('canvas'); c.width = WK_W; c.height = WK_H; const g = c.getContext('2d');
  const keep = ctx; ctx = g; WK_EMIT.length = 0;
  try { wkPaint(g); } finally { ctx = keep; }
  WK_RIM = wkRimMask(c, 0.9, 0.35);
  return c;
}
// ── the cerise: the makers' field lighting the edges of things (the owner's: "an edge on the objects in the scene,
// not around the rim of the camera view"). The field holds the sea up overhead, so it lights from above: a bright
// edge along the top of everything (two pixels), a fainter one down its sides; and underneath, the lowlight (the
// owner's): bruise-purple, three pixels fading, so the shapes read round. On the makers' work (told by its colour: their
// greys and teal-blacks, the ship's are saturated) the edge is theirs: white-teal on top, teal down the sides, black under. Worked out
// once from a picture's own shape (its opaque pixels against the clear), as a picture of its own: WK_RIM for the
// level (drawn after the light, so it glows), and painted into the far pictures behind (lit with them: dimmer, hazed) ──
const WK_CERISE = [255, 96, 184];
const WK_BRUISE = [126, 62, 158], WK_LOW_A = [0.85, 0.55, 0.25];
const WK_MK_HI = [214, 255, 246], WK_TEAL_C = [120, 255, 230], WK_BLACK = [0, 0, 0];   // the makers' (the owner's: teal, white, black): a white-teal edge on top, teal down the sides, black under   // the lowlight (the owner's): bruise-purple under things, three pixels deep, so they read round
let WK_RIM = null;
function wkRimMask(src, a1, a2){
  const W = src.width, H = src.height, s = src.getContext('2d').getImageData(0, 0, W, H).data, out = new ImageData(W, H), d = out.data;
  const op = (x, y) => x < 0 || y < 0 || x >= W || y >= H || s[(y * W + x) * 4 + 3] > 220;   // (the picture's own borders aren't edges; see-through things, sails and webbing, have none)
  for(let y = 0; y < H; y++) for(let x = 0; x < W; x++){ if(s[(y * W + x) * 4 + 3] <= 220) continue;
    let a = !op(x, y - 1) ? a1 : !op(x, y - 2) ? a2 : 0;
    if(!op(x - 1, y) || !op(x + 1, y)) a = Math.max(a, a1 * 0.55); else if(a < a2 && (!op(x - 2, y) || !op(x + 2, y))) a = Math.max(a, a2 * 0.5);
    const p = (y * W + x) * 4, r = s[p], gg = s[p + 1], bb = s[p + 2], mk = Math.max(r, gg, bb) - Math.min(r, gg, bb) < 22 || (gg >= r && gg + 16 >= bb);
    const top = !op(x, y - 1) || !op(x, y - 2);                                                                      // (the makers': grey, white, black and teal)
    let col = mk ? (top ? WK_MK_HI : WK_TEAL_C) : WK_CERISE;
    if(a < a1){ const db = !op(x, y + 1) ? 1 : !op(x, y + 2) ? 2 : !op(x, y + 3) ? 3 : 0;      // underneath: the lowlight, bruise-purple (the makers': black)
      if(db){ const b = WK_LOW_A[db - 1] * (a1 / 0.9); if(b > a){ a = b; col = mk ? WK_BLACK : WK_BRUISE; } } }
    if(mk && col !== WK_BLACK) a *= 0.8;
    if(!a) continue; const q = (y * W + x) * 4; d[q] = col[0]; d[q + 1] = col[1]; d[q + 2] = col[2]; d[q + 3] = Math.round(a * 255); }
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(out, 0, 0); return c;
}

function wkPaint(g){
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, S = MAKERS_PALE, D = MAKERS_DARK;

  // ═══ THE OPENING: all the makers' ═══
  // the cliff over her tunnel and the wall under its mouth, faced with their panelling
  wkMakersWall(g, 0, 0, 110, WK_LIP.roof, 1); wkMakersWall(g, 0, WK_LIP.y, WK_LIP.x1, WK_H, 2);
  R(108, 0, 2, WK_LIP.roof, S.lit); R(WK_LIP.x1 - 2, WK_LIP.y, 2, WK_H - WK_LIP.y, S.lit);
  // her tunnel: their conduit, dark panels and pale collars, its thread
  { const t0 = WK_LIP.roof, t1 = WK_LIP.y; R(0, t0, 110, t1 - t0, D.inner);
    for(let x = 0; x < 110; x += 28){ R(x, t0, 4, t1 - t0, S.face); R(x, t0, 1, t1 - t0, S.lit); R(x + 3, t0, 1, t1 - t0, S.ink); }
    R(0, t0, 110, 3, S.shade); R(0, t1 - 3, 110, 3, S.face); R(0, t1 - 3, 110, 1, S.lit);
    WK_EMIT.push([0, t0 + 12, 104, 1, 'thread']); }
  // its mouth: their portal, a great stepped frame, its lintel carrying her glyph large; the sill out to the drop
  { const t0 = WK_LIP.roof, t1 = WK_LIP.y;
    wkMakersBeam(g, 100, t0 - 44, 26, 44, {collar: 11}); wkMakersBeam(g, 94, t0 - 54, 38, 10); wkMakersBeam(g, 88, t0 - 60, 50, 6);
    wkMakersBeam(g, 104, t1, 46, 8, {thread: true}); wkMakersBeam(g, 100, t1 + 8, 30, 10);
    const keep = ctx; ctx = g; drawMakersPlaque(113, t0 - 38, 0.5, false); ctx = keep; WK_EMIT.push([113, t0 - 35, 0, 0, 'glyph']);
    for(const y of [t0 - 52, t0 - 8]) WK_EMIT.push([96, y, 34, 1, 'thread']); }

  // ── the causeway: their pale cut stone over their dark, a collar every 48, its thread; piers and arches below; lamps ──
  const piers = [[300, 20], [450, 20], [800, 22], [960, 20]];
  for(const [px, pw] of piers){ wkMakersBeam(g, px, WK_CW.y + WK_CW.h, pw, 440, {collar: 46, thread: pw > 20}); }
  const arch = (x0, x1) => { const cx = (x0 + x1) / 2, rw = (x1 - x0) / 2; g.strokeStyle = S.shade; g.lineWidth = 6;
    g.beginPath(); g.ellipse(cx, WK_CW.y + WK_CW.h, rw, 40, 0, 0, Math.PI); g.stroke(); g.strokeStyle = S.lit; g.lineWidth = 1;
    g.beginPath(); g.ellipse(cx, WK_CW.y + WK_CW.h - 2, rw + 3, 43, 0, 0.1, Math.PI - 0.1); g.stroke();
    g.strokeStyle = S.ink; g.beginPath(); g.ellipse(cx, WK_CW.y + WK_CW.h + 2, rw - 3, 37, 0, 0.1, Math.PI - 0.1); g.stroke(); };
  arch(170, 300); arch(320, 450); arch(822, 960); arch(980, 1110);
  for(const [a, b] of [[WK_CW.x0, WK_CW.gap0], [WK_CW.gap1, WK_CW.x1]]){
    R(a, WK_CW.y, b - a, WK_CW.h, D.inner); R(a, WK_CW.y + 9, b - a, 1, D.band);
    for(let x = a; x < b; x++){ const ch = hash2(x, 601) < 0.07; R(x, WK_CW.y, 1, 1, ch ? S.chip : S.lit); R(x, WK_CW.y + 1, 1, 3, ch ? S.chip : S.face); R(x, WK_CW.y + 4, 1, 1, S.ink); }
    for(let x = a + 24; x < b - 4; x += 48){ R(x, WK_CW.y, 5, WK_CW.h, S.face); R(x, WK_CW.y, 1, WK_CW.h, S.lit); R(x + 4, WK_CW.y, 1, WK_CW.h, S.ink); }
    R(a, WK_CW.y + WK_CW.h - 1, b - a, 1, WK_C.ink);
    for(let x = a; x < b; x += 16) if(hash2(x, 602) > 0.22) WK_EMIT.push([x + 1, WK_CW.y + 7, 14, 1, 'thread']); }
  for(const [x] of WK_LAMPS){ wkMakersBeam(g, x - 1, WK_CW.y - 14, 3, 14); wkMakersBeam(g, x - 3, WK_CW.y - 17, 7, 3); }   // their lamp posts
  // the break: jagged ends, cracks, rubble on the ledge below it
  for(const [ex, s] of [[WK_CW.gap0, -1], [WK_CW.gap1, 1]]) for(let k = 0; k < 7; k++){ const d = Math.floor(hash2(ex, k + 610) * 4);
    g.clearRect(s < 0 ? ex - d : ex, WK_CW.y + k * 2, d, 2); R(s < 0 ? ex - d - 1 : ex + d, WK_CW.y + k * 2, 1, 2, S.chip); }
  g.strokeStyle = D.seam; g.lineWidth = 1; g.beginPath(); g.moveTo(WK_CW.gap0 - 30, WK_CW.y + 2); g.lineTo(WK_CW.gap0 - 18, WK_CW.y + 8); g.lineTo(WK_CW.gap0 - 6, WK_CW.y + 5); g.stroke();
  R(WK_LOW.x0, WK_LOW.y, WK_LOW.x1 - WK_LOW.x0, 16, D.inner); R(WK_LOW.x0, WK_LOW.y, WK_LOW.x1 - WK_LOW.x0, 2, S.face); R(WK_LOW.x0, WK_LOW.y, WK_LOW.x1 - WK_LOW.x0, 1, S.lit);
  for(let k = 0; k < 14; k++){ const x = WK_LOW.x0 + 20 + hash2(k, 620) * 290, w = 4 + hash2(k, 621) * 8, h = 2 + hash2(k, 622) * 4;
    if(x + w > WK_RUB.x0 - 2 && x < WK_RUB.x1 + 2) continue; R(x, WK_LOW.y - h, w, h, S.shade); R(x, WK_LOW.y - h, w, 1, S.lit); }
  R(WK_RUB.x0, WK_RUB.y, WK_RUB.x1 - WK_RUB.x0, WK_LOW.y - WK_RUB.y, S.shade);
  for(let y = WK_RUB.y; y < WK_LOW.y; y += 6) for(let x = WK_RUB.x0; x < WK_RUB.x1; x += 7) R(x + ((y >> 1) & 3), y, 6, 1, S.ink);
  R(WK_RUB.x0, WK_RUB.y, WK_RUB.x1 - WK_RUB.x0, 1, S.lit);
  // their arch over the break, and the ship's yard they cut away lodged on it (what broke the span): a severed
  // tentacle arm, its cut end glowing where their blade went through
  { const ax0 = 538, ax1 = 702, top = 516;
    for(const px of [ax0, ax1 - 10]) wkMakersBeam(g, px, top, 10, WK_CW.y - top, {collar: 12});
    g.strokeStyle = S.face; g.lineWidth = 9; g.beginPath(); g.ellipse((ax0 + ax1) / 2, top, (ax1 - ax0) / 2 - 5, 30, 0, Math.PI, 2 * Math.PI); g.stroke();
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.ellipse((ax0 + ax1) / 2, top, (ax1 - ax0) / 2 - 1, 34, 0, Math.PI, 2 * Math.PI); g.stroke();
    g.strokeStyle = S.ink; g.beginPath(); g.ellipse((ax0 + ax1) / 2, top, (ax1 - ax0) / 2 - 9, 26, 0, Math.PI, 2 * Math.PI); g.stroke();
    const keep = ctx; ctx = g; drawMakersPlaque((ax0 + ax1) / 2, top - 38, 0.4, true); ctx = keep; WK_EMIT.push([(ax0 + ax1) / 2, top - 35, 0, 0, 'glyph']); }
  { const yard = wkBez([488, 470], [580, 480], [700, 500], [800, 520]);
    wkTent(g, yard, 6, 2.5, {band: 9, suck: 7, side: 1});
    g.fillStyle = '#ff9ac8'; g.beginPath(); g.ellipse(487, 470, 2.5, 6, 0.15, 0, 6.3); g.fill();                     // its cut end: the flesh, the rim aglow
    g.fillStyle = '#a02a6a'; g.beginPath(); g.ellipse(488, 470, 1.2, 3.5, 0.15, 0, 6.3); g.fill();
    WK_EMIT.push([486, 464, 2, 12, 'cut']); }

  // ═══ THE SHIP: the octopuses' (and the makers' inspection bolted onto it) ═══
  // behind it: their gantry over the waist, rising from the cavern floor (its feet hidden by the hull)
  for(const x of [1592, 1900]) wkMakersBeam(g, x, 516, 14, WK_H - 516, {collar: 40, thread: true});   // (it stops short of the foremast:
  wkMakersBeam(g, 1580, 506, 334, 12, {collar: 38, thread: true});                                      //  from its yards it read as a ledge)
  { const keep = ctx; ctx = g; drawMakersPlaque(1862, 492, 0.45, false); ctx = keep; WK_EMIT.push([1862, 495, 0, 0, 'glyph']);
    for(const [x, len] of [[1680, 70], [1880, 56]]){ g.strokeStyle = S.shade; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 518); g.lineTo(x, 518 + len); g.stroke();   // their lamps, on chains
      wkMakersBeam(g, x - 3, 518 + len, 7, 4); WK_EMIT.push([x, 518 + len + 6, 0, 0, 'lamp']); }
    // a plate of the hull, peeled off and hung on their hook for looking at
    g.strokeStyle = S.shade; g.beginPath(); g.moveTo(1866, 518); g.lineTo(1866, 548); g.stroke(); wkMakersBeam(g, 1862, 546, 8, 3);
    wkPlates(g, 1846, 552, 1888, 592, (x, y) => Math.hypot((x - 1867) / 21, (y - 571) / 19) < 1);
    g.strokeStyle = WK_S.ink; g.lineWidth = 1; g.beginPath(); g.ellipse(1867, 571, 21, 19, 0, 0, 6.3); g.stroke();
    { const keep2 = ctx; ctx = g; drawMakersPlaque(1880, 560, 0.3, false); ctx = keep2; WK_EMIT.push([1880, 563, 0, 0, 'glyph']); } }   // tagged

  // the hull: its side from the forecastle's deck and the tween deck's floor down to the keel, the bow's stem curving in
  const keel = WK_KEEL, stem = y => WK_FC.x0 + Math.pow(Math.max(0, (y - WK_FC.y) / (keel - WK_FC.y)), 1.8) * 90;
  const sideTop = x => x < WK_FC.x1 ? WK_FC.y + 3 : WK_TW.y + 4;
  wkPlates(g, WK_FC.x0, WK_FC.y + 3, WK_STERN, keel, (x, y) => y >= sideTop(x) && x >= stem(y));
  for(let y = WK_FC.y + 3; y < keel; y++){ const x0 = Math.round(stem(y)); R(x0, y, 2, 1, WK_S.ink); R(x0 + 2, y, 1, 1, WK_S.plateL); }
  for(let x = WK_FC.x0 + 40; x < WK_STERN; x++){ R(x, keel, 1, 3, WK_S.ink); R(x, keel - 1, 1, 1, WK_S.plateD); }
  // along her side: a gun deck of ink cannons in sucker-rimmed ports; rows of great suckers lower down; her pipes
  for(let x = 1470; x < WK_STERN - 20; x += 108) wkSuckerPort(g, x, 872, 7, true);
  for(let x = 1240; x < 1400; x += 70) wkSuckerPort(g, x, 760, 6, true);
  for(let x = 1180; x < WK_STERN; x += 26) if(x + 8 > stem(980)) wkSucker(g, x + ((x / 26) & 1) * 13, 980 + ((x / 26) & 1) * 10, 4);
  wkTent(g, wkBez([1160, 840], [1500, 900], [1900, 830], [2300, 905]), 3, 3, {band: 7}); wkTent(g, wkBez([2300, 905], [2500, 950], [2650, 880], [2800, 920]), 3, 3, {band: 7}); wkTent(g, wkBez([2800, 920], [3000, 890], [3200, 960], [WK_STERN, 900]), 3, 3, {band: 7});
  wkTent(g, wkBez([1250, 1030], [1700, 1000], [2200, 1050], [2800, 1010]), 4, 4, {band: 8}); wkTent(g, wkBez([2800, 1010], [3100, 990], [3400, 1040], [WK_STERN, 1000]), 4, 4, {band: 8});
  wkTent(g, wkBez([1420, 790], [1418, 830], [1380, 850], [1340, 835]), 2.5, 1, {band: 5, suck: 6, side: -1});        // a pipe curling out of the forecastle's step
  // the makers' inspection, bolted on: a probe into her side (their pale spike, its tip aglow, a conduit trailing away)
  for(const [x, y, a] of [[1520, 940, -0.5], [2250, 925, -2.7]]){ const ex = x + Math.cos(a) * 46, ey = y + Math.sin(a) * 46 + 40;
    g.strokeStyle = D.band; g.lineWidth = 3; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex, ey + 60, ex + 30, WK_H); g.stroke();
    g.strokeStyle = S.shade; g.lineWidth = 5; g.beginPath(); g.moveTo(ex, ey); g.lineTo(x, y); g.stroke(); g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.moveTo(ex, ey - 2); g.lineTo(x, y - 2); g.stroke();
    wkMakersBeam(g, Math.round(ex) - 5, Math.round(ey) - 4, 10, 8); WK_EMIT.push([x, y, 0, 0, 'tip']); }
  // a panel cut out of her side: her inner ribs showing, the cut aglow
  { const x0 = 1960, y0 = 862, w = 64, h = 46; R(x0, y0, w, h, WK_S.flesh);
    for(let x = x0 + 6; x < x0 + w; x += 12){ g.strokeStyle = WK_S.fleshL; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 6, y0 + h / 2, x, y0 + h); g.stroke(); }
    R(x0, y0, w, 1, WK_S.ink); R(x0, y0 + h - 1, w, 1, WK_S.ink); R(x0, y0, 1, h, WK_S.ink); R(x0 + w - 1, y0, 1, h, WK_S.ink);
    WK_EMIT.push([x0, y0, w, 1, 'cut'], [x0, y0 + h - 1, w, 1, 'cut'], [x0, y0, 1, h, 'cut'], [x0 + w - 1, y0, 1, h, 'cut']); }
  // their cradle under her keel: pale blocks, their thread
  for(const cx of [1300, 1700, 2100, 2500, 2900, 3300, 3700]){ wkMakersBeam(g, cx, keel + 4, 90, WK_H - keel - 4, {collar: 30}); WK_EMIT.push([cx + 6, keel + 12, 78, 1, 'thread']); }

  // the figurehead: an octopus's head under the bowsprit, its arms curling down the stem (and their inventory tag on it)
  { const hx = 1090, hy = 724;
    for(const [dx, a, dir] of [[-6, 2.2, 1], [2, 1.8, -1], [10, 1.4, -1]]) wkTent(g, [...wkBez([hx + dx, hy + 8], [hx + dx - 4, hy + 30], [hx + dx + 10, hy + 50], [hx + dx + 6, hy + 66]), ...wkCurl(hx + dx + 6, hy + 66, a, 4, 0.9, dir).slice(1)], 4.5, 1, {band: 6, suck: 5, side: dir});
    g.fillStyle = WK_S.ink; g.beginPath(); g.ellipse(hx, hy - 4, 16, 14, -0.35, 0, 6.3); g.fill();
    const gr = g.createRadialGradient(hx - 6, hy - 10, 2, hx, hy - 4, 16); gr.addColorStop(0, WK_S.plateH); gr.addColorStop(0.5, WK_S.plate); gr.addColorStop(1, WK_S.plateD);
    g.fillStyle = gr; g.beginPath(); g.ellipse(hx, hy - 4, 15, 13, -0.35, 0, 6.3); g.fill();
    g.fillStyle = WK_S.suck; g.beginPath(); g.ellipse(hx - 9, hy + 1, 4, 3, 0, 0, 6.3); g.fill(); g.fillStyle = '#000'; g.fillRect(hx - 12, hy + 1, 6, 1);   // its eye, a bar
    g.fillStyle = WK_S.brass; g.fillRect(hx - 2, hy - 18, 10, 2); g.fillStyle = WK_S.brassL; g.fillRect(hx, hy - 18, 4, 1);   // a brass band round its crown
    const keep = ctx; ctx = g; drawMakersPlaque(hx + 4, hy - 8, 0.3, false); ctx = keep; WK_EMIT.push([hx + 4, hy - 5, 0, 0, 'glyph']); }

  // the waist: the tween deck's dark inside (her flesh, cartilage ribs arching, tubes, dim glands); its floor
  { const Dk = WK_DECK, T = WK_TW.y;
    R(Dk.x0, Dk.y + Dk.h, Dk.x1 - Dk.x0, T - Dk.y - Dk.h, WK_S.flesh);
    for(let x = Dk.x0 + 10; x < Dk.x1; x += 52){ g.strokeStyle = WK_S.fleshL; g.lineWidth = 4; g.beginPath(); g.moveTo(x, T); g.quadraticCurveTo(x + 26, Dk.y + Dk.h - 12, x + 52, T); g.stroke();
      g.strokeStyle = '#5a2a66'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 2, T); g.quadraticCurveTo(x + 26, Dk.y + Dk.h - 10, x + 50, T); g.stroke();
      if(hash2(x, 700) > 0.5) WK_EMIT.push([x + 26, Dk.y + Dk.h + 14, 0, 0, 'gland']); }
    for(let x = Dk.x0 + 30; x < Dk.x1; x += 97) wkTent(g, wkBez([x, Dk.y + Dk.h], [x + 6, Dk.y + Dk.h + 16], [x - 8, Dk.y + Dk.h + 22], [x + 4, Dk.y + Dk.h + 30]), 1.5, 0.8, {band: 4});   // tubes hanging
    R(Dk.x0, T, Dk.x1 - Dk.x0, 1, WK_S.plateH); R(Dk.x0, T + 1, Dk.x1 - Dk.x0, 2, WK_S.plateL); R(Dk.x0, T + 3, Dk.x1 - Dk.x0, 1, WK_S.ink);
    for(let x = Dk.x0; x < Dk.x1; x += 6) wkSucker(g, x + 3, T + 2, 0.9);
    // its bulkheads: membrane walls on cartilage ribs
    for(const [b, w] of [...WK_BULK.map(b => [b, 10]), [2080, 20]]){ R(b, Dk.y + Dk.h, w, T - Dk.y - Dk.h, '#2e1238');
      for(let x = b + 2; x < b + w; x += 4) R(x, Dk.y + Dk.h, 1, T - Dk.y - Dk.h, WK_S.fleshL); R(b, Dk.y + Dk.h, 1, T - Dk.y - Dk.h, WK_S.ink); R(b + w - 1, Dk.y + Dk.h, 1, T - Dk.y - Dk.h, WK_S.ink); }
    wkSuckerPort(g, 2092, 796, 6);                                                                                   // the grabber's hole
    for(const C of WK_CRATES) wkPod(g, C.x0, T - 30, C.x1 - C.x0, 30);
    wkPod(g, 1940, T - 16, 18, 16); wkPod(g, 1556, T - 12, 14, 12);
    // the decks: plated, a tread of small suckers; at each hatch a curled lip, ragged petals of its iris hanging
    const deck = (a, b, y) => { R(a, y, b - a, 10, WK_S.plateD); R(a, y, b - a, 1, WK_S.plateH); R(a, y + 1, b - a, 2, WK_S.plateL); R(a, y + 9, b - a, 1, WK_S.ink);
      for(let x = a; x < b; x += 14) R(x, y + 1, 1, 8, WK_S.ink);
      for(let x = a + 4; x < b - 2; x += 7) wkSucker(g, x, y + 5, 1.1); };
    let x = Dk.x0; for(const H of WK_HOLES){ deck(x, H.x0, Dk.y); x = H.x1; } deck(x, Dk.x1, Dk.y);
    for(const H of WK_HOLES){
      for(const [ex, s] of [[H.x0, -1], [H.x1, 1]]){ wkTent(g, wkCurl(ex - s * 2, Dk.y - 1, s < 0 ? -0.3 : Math.PI + 0.3, 2.2, 0.8, s < 0 ? -1 : 1), 2.2, 0.8);
        for(let k = 0; k < 3; k++){ const px = ex + s * (2 + k * 5); g.fillStyle = WK_S.pipeD; g.beginPath(); g.moveTo(px, Dk.y + Dk.h); g.lineTo(px + s * 4, Dk.y + Dk.h); g.lineTo(px + s * 1, Dk.y + Dk.h + 5 + (k & 1) * 2); g.fill(); } } }
    wkPod(g, 1446, Dk.y - 16, 14, 16); }                                                                           // a pod lashed on deck (the low watcher's perch)
  // the forecastle: its deck, its step down to the waist, the porthole the snatching octopus lives in
  { const F = WK_FC; R(F.x0, F.y, F.x1 - F.x0, 3, WK_S.plateD); R(F.x0, F.y, F.x1 - F.x0, 1, WK_S.plateH); R(F.x0, F.y + 1, F.x1 - F.x0, 1, WK_S.plateL);
    for(let x = F.x0 + 6; x < F.x1 - 2; x += 7) wkSucker(g, x, F.y + 2, 1);
    wkPlates(g, F.x1 - 8, F.y + 3, F.x1, WK_DECK.y, () => true, 6); R(F.x1 - 1, F.y, 1, WK_DECK.y - F.y, WK_S.ink);
    wkSuckerPort(g, 1416, 730, 6); }
  // rails: curled tentacle tips standing up along the decks, a sagging cable strung between them
  const rail = (a, b, y) => { const tips = []; for(let x = a + 4; x < b - 4; x += 26) tips.push(x);
    g.strokeStyle = WK_S.pipeD; g.lineWidth = 1; for(let i = 0; i + 1 < tips.length; i++){ g.beginPath(); g.moveTo(tips[i], y - 7); g.quadraticCurveTo(tips[i] + 13, y - 3, tips[i + 1], y - 7); g.stroke(); }
    for(const x of tips) wkTent(g, [...wkBez([x, y], [x, y - 4], [x + 1, y - 7], [x, y - 9]), ...wkCurl(x, y - 9, -Math.PI / 2, 1.6, 0.75, (x >> 3) & 1 ? 1 : -1).slice(1)], 1.8, 0.6); };
  rail(WK_FC.x0 + 12, WK_FC.x1 - 10, WK_FC.y);
  { let x = WK_DECK.x0; for(const H of WK_HOLES){ rail(x, H.x0 - 6, WK_DECK.y); x = H.x1 + 6; } rail(x, WK_MAST.x - 30, WK_DECK.y); rail(WK_MAST.x + 40, WK_CLAMP.x0 - 4, WK_DECK.y); }
  // a dim gland on a stalk at the forecastle's head and the waist's end: the ship's own lamps (out, all but glowing)
  for(const [x, y] of [[1150, WK_FC.y], [1400, WK_FC.y], [2140, WK_DECK.y]]){ wkTent(g, wkBez([x, y], [x - 2, y - 8], [x + 3, y - 14], [x + 2, y - 18]), 1.6, 1.2); WK_EMIT.push([x + 2, y - 20, 0, 0, 'gland']); }

  // ── the masts: tentacles reaching up (the foremast, his way up next; the main mast beyond); their yards are arms,
  // torn black membranes hung from them; cables for shrouds and stays, beaded with suckers ──
  wkPaintShrouds(g);
  wkPaintTops(g);
  wkPaintHull(g);
  wkPaintHold(g);
  const cable = (pts, r) => wkTent(g, pts, r, r, {band: 6, col: {ink: WK_S.ink, d: WK_S.pipeD, b: WK_S.pipe, l: WK_S.pipeL}});
  cable(wkBez([WK_STAY.x0, WK_STAY.y0], [1500, 640], [1900, 580], [WK_STAY.x1 - 6, WK_STAY.y1]).map(([x]) => [x, wkStayY(x)]), 1.6);   // the low stay
  cable(wkBez([1100, 640], [1500, 420], [1900, 200], [WK_MAST.x + 4, WK_MAST.top + 22]), 1.2);                          // the forestay
  cable(wkBez([WK_MAST.x + 12, WK_MAST.top + 8], [2300, 40], [2500, 50], [2624, 70]), 1.2);
  // the makers' clamp round the bow: a great arc of their pale stone, biting into her plates, the cuts aglow
  { const cx = 1130, cy = 612, r = 148, a0 = Math.PI * 0.98, a1 = Math.PI * 2.12; g.lineCap = 'butt';
    g.strokeStyle = S.ink; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
    g.strokeStyle = S.shade; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke();
    g.strokeStyle = S.face; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, r + 1, a0, a1); g.stroke();
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r + 6, a0 + 0.01, a1 - 0.01); g.stroke();
    for(let a = a0 + 0.12; a < a1 - 0.05; a += 0.13){ const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; R(x - 2, y - 2, 4, 4, D.band); R(x - 1, y - 1, 2, 2, S.ink); if(hash2(a * 100, 630) > 0.3) WK_EMIT.push([x, y, 1, 1, 'dot']); }
    for(const a of [a0, a1]){ const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; wkMakersBeam(g, Math.round(x) - 9, Math.round(y) - 6, 18, 12, {collar: 6}); }
    const ex = cx + Math.cos(a1) * r, ey = cy + Math.sin(a1) * r; WK_EMIT.push([Math.round(ex) - 14, Math.round(ey) + 8, 28, 1, 'cut']); }
  // the rings: brass sucker-rings on short cables (from the cut yard, the stay, the course yard)
  for(const A of WK_RINGS){ const top = A.top || (A.from === 'spar' ? 494 : A.from === 'stay' ? wkStayY(A.x) : 600);
    const pend = []; for(let y = top; y <= A.y - 4; y++) pend.push([A.x + 0.5, y]); if(pend.length > 1) wkTent(g, pend, 0.8, 0.8); wkRing(g, A.x, A.y); }   // (a pendant: dense points, or it draws only its ends)
}
function wkRing(g, x, y){
  g.strokeStyle = WK_S.ink; g.lineWidth = 4; g.beginPath(); g.arc(x + 0.5, y + 0.5, 3.6, 0, 6.3); g.stroke();
  g.strokeStyle = WK_S.brassD; g.lineWidth = 2.5; g.beginPath(); g.arc(x + 0.5, y + 0.5, 3.6, 0, 6.3); g.stroke();
  g.strokeStyle = WK_S.brassL; g.lineWidth = 1; g.beginPath(); g.arc(x + 0.5, y + 0.5, 3.6, Math.PI * 0.95, Math.PI * 1.75); g.stroke();
  g.fillStyle = WK_S.suck; g.fillRect(x - 1, y + 3, 3, 1);                                                          // its sucker's lip
}
// a mast: a tentacle reaching up from the deck, tapering, curling over at its tip; its yards arms branching off,
// drooping at their ends, suckers beneath; a torn membrane under each; shroud cables to the rails
function wkMast(g, cx, top, foot, r, yards, s){
  for(const sd of [-1, 1]) for(const k of [0, 1]) wkTent(g, [[cx + sd * 2, top + 40 + k * 10], [cx + sd * (66 + k * 22), foot - 6]], 0.9, 0.9, {band: 5});   // shrouds
  for(const sd of [-1, 1]) for(let y = top + 70; y < foot - 20; y += 16){ const u = (y - top - 40) / (foot - 6 - top - 40);       // webbing between
    g.strokeStyle = 'rgba(60,30,80,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx + sd * (2 + u * 64), y); g.quadraticCurveTo(cx + sd * (2 + u * 75), y + 3, cx + sd * (2 + u * 86), y); g.stroke(); }
  const spine = [];
  for(let y = foot; y >= top; y -= 1){ const u = (foot - y) / (foot - top); spine.push([cx + Math.sin(u * 5) * 1.5, y]); }
  const curl = wkCurl(cx, top, -Math.PI / 2, 9 * s, 1.1, 1).slice(1);
  wkTent(g, [...spine, ...curl], r, 1.2, {band: 11, suck: 9, side: -1});
  for(const [y, half] of yards){ const big = half > 120;
    wkMembrane(g, Math.round(cx - half + 10), Math.round(cx + half - 10), y + 3, 40 + (half % 30), big ? s : 0);
    for(const sd of [-1, 1]) wkTent(g, [...wkBez([cx, y], [cx + sd * half * 0.4, y - 3], [cx + sd * half * 0.8, y], [cx + sd * half, y + 8]), ...wkCurl(cx + sd * half, y + 8, Math.PI / 2, 3, 0.7, sd > 0 ? 1 : -1).slice(1)],
      3.2 * s, 0.8, {band: 8, suck: 7, side: sd > 0 ? 1 : -1}); }
  { const keep = ctx; ctx = g; drawMakersPlaque(Math.round(cx), foot - 40, 0.3, false); ctx = keep; WK_EMIT.push([Math.round(cx), foot - 37, 0, 0, 'glyph']); }   // tagged
}

// ═══ THE SHROUDS: the two masts as he climbs them (their shapes and play: game/wreck-shrouds.js) ═══
// The ship's: tentacle masts and yard-arms (suckers beneath, the free ends curling), sucker cups for tops (inside, the
// ridges of a sucker; underneath, a bowl), shroud cables, torn membranes, pods swelling on the yards with portholes.
// The makers', at odds with it: their straight pale strut where the fore top's east lip was cut away, a bracket clamped
// square round the round topmast, an open-faced duct for their vent, a crate, a survey platform on the main masthead
// with a teal lamp (the way)
// an arm along a yard's ground (its top at y), from x0 to x1; tip: which end curls down (-1 west, 1 east, 0 neither);
// root: where it leaves the trunk, if not along the ground (it rises to it)
function wkArm(g, x0, x1, y, tip, s = 1, root){
  const r = 3.4 * s, cy = y + r, pts = [];
  if(root){ const [rx, ry] = root, ex = root[0] < x0 ? x0 : x1; pts.push(...wkBez([rx, ry], [rx + (ex - rx) * 0.35, ry], [ex - (ex - rx) * 0.3, cy], [ex, cy])); }
  const a = tip < 0 ? x1 : x0, b = tip < 0 ? x0 : x1;
  if(root && root[0] < x0) pts.push(...wkBez([x0, cy], [x0 + 10, cy], [x1 - 10, cy], [x1, cy]).slice(1));
  else if(root) pts.push(...wkBez([x1, cy], [x1 - 10, cy], [x0 + 10, cy], [x0, cy]).slice(1));
  else pts.push(...wkBez([a, cy], [a + (b - a) * 0.3, cy], [a + (b - a) * 0.7, cy], [b, cy]));
  if(tip) pts.push(...wkCurl(tip < 0 ? x0 : x1, cy, Math.PI / 2, 2.6 * s, 0.8, tip < 0 ? 1 : -1).slice(1));
  wkTent(g, pts, r, tip ? 1.2 : r, {band: 8, suck: 7, side: 1});
}
// a top: a sucker cup. Its inside (the back of the cup) ridged like a sucker's; its floor with a tread of small
// suckers and the hole, ringed; its rims fleshy lips curling out at the top (the fore top's east one cut away: the
// makers' strut instead); a bowl under it
function wkCup(g, T, bowlTo){
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, cx = (T.x0 + T.x1) / 2, w = T.x1 - T.x0, ih = T.y - T.rim;
  // underneath: the bowl, ribbed, hanging below the floor
  { const by = bowlTo || T.y + 34, bx0 = T.hole[1] + 2, bx1 = T.x1 - 2;
    g.fillStyle = WK_S.ink; g.beginPath(); g.moveTo(T.x0 + 4, T.y + T.h); g.lineTo(T.x1 - 2, T.y + T.h);
    g.quadraticCurveTo(T.x1 - 6, by + 2, (bx0 + bx1) / 2 + 20, by + 1); g.quadraticCurveTo(bx0 - 4, by, bx0 - 2, T.y + T.h); g.closePath(); g.fill();
    g.fillStyle = WK_S.plateD; g.beginPath(); g.moveTo(T.x0 + 6, T.y + T.h); g.lineTo(T.x1 - 4, T.y + T.h);
    g.quadraticCurveTo(T.x1 - 8, by - 1, (bx0 + bx1) / 2 + 20, by - 2); g.quadraticCurveTo(bx0, by - 3, bx0, T.y + T.h); g.closePath(); g.fill();
    for(let x = bx0 + 8; x < bx1 - 6; x += 11){ g.strokeStyle = WK_S.plate; g.lineWidth = 1; g.beginPath(); g.moveTo(x, T.y + T.h + 1); g.quadraticCurveTo(x + 3, T.y + T.h + (by - T.y) * 0.5, x + 2, by - 4); g.stroke(); }
    wkSucker(g, (bx0 + bx1) / 2 + 20, by - 4, 2.2); }
  // its inside: dark flesh, the ridges of a sucker in rings round its middle
  // (opaque, and low: the edge pass rings partial alpha in cerise; above it the sky shows between the tall lips)
  { const dh = Math.round(ih * 0.55), rx = w / 2 - T.rw; g.fillStyle = WK_S.flesh; g.beginPath(); g.ellipse(cx, T.y + 2, rx, dh, 0, Math.PI, 2 * Math.PI); g.closePath(); g.fill();
    for(let k = 1; k < 7; k++){ g.strokeStyle = k & 1 ? WK_S.fleshL : '#2e1238'; g.lineWidth = 1; g.beginPath();
      g.ellipse(cx, T.y + 4, rx * k / 7 + 2, (dh - 4) * k / 7, 0, Math.PI, 2 * Math.PI); g.stroke(); } }
  wkSucker(g, cx, T.y - 6, 3);
  // its floor: a tread of small suckers; the hole, ringed with a lip
  const floor = (a, b) => { R(a, T.y, b - a, T.h, WK_S.plateD); R(a, T.y, b - a, 1, WK_S.plateH); R(a, T.y + 1, b - a, 2, WK_S.plateL); R(a, T.y + T.h - 1, b - a, 1, WK_S.ink);
    for(let x = a + 3; x < b - 2; x += 6) wkSucker(g, x, T.y + 5, 0.9); };
  floor(T.x0 + T.rw, T.hole[0]); floor(T.hole[1], T.x1 - (T === WK_FT ? 0 : T.rw));
  for(const [ex, sd] of [[T.hole[0], -1], [T.hole[1], 1]]) wkTent(g, wkCurl(ex + sd * 1, T.y + 2, sd < 0 ? 0.2 : Math.PI - 0.2, 2, 0.7, sd < 0 ? 1 : -1), 2, 0.8);
  // its rims: fleshy lips, ribbed, curling out at the top
  const lip = (x, sd) => { const pts = wkBez([x, T.y + T.h], [x, T.y - ih * 0.4], [x - sd * 1, T.rim + 14], [x, T.rim + 5]);
    pts.push(...wkCurl(x, T.rim + 5, -Math.PI / 2, 4, 0.75, sd > 0 ? 1 : -1).slice(1)); wkTent(g, pts, T.rw / 2, 2.2, {band: 6, suck: 8, side: sd}); };
  lip(T.x0 + T.rw / 2, -1); if(T !== WK_FT) lip(T.x1 - T.rw / 2, 1);
}
function wkPaintShrouds(g){
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, S = MAKERS_PALE, D = MAKERS_DARK, plaque = (x, y, a) => { const keep = ctx; ctx = g; drawMakersPlaque(x, y, a, false); ctx = keep; WK_EMIT.push([x, y + 3, 0, 0, 'glyph']); };
  const cable = ([[x0, y0], [x1, y1]], r) => { const pts = [], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for(let i = 0; i <= n; i++){ const u = i / n; pts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 3]); }
    wkTent(g, pts, r, r, {band: 6}); };   // (a little sag)
  // ══ THE FOREMAST ══
  { const cx = WK_MAST.x + WK_MAST.w / 2, top = WK_MAST.top, foot = WK_DECK.y, T = WK_FT;
    // the lower shrouds, from the top's rims down to her sides; the topmast's, from its head down to the rims
    for(const [x0, x1] of [[T.x0 + 4, 1990], [T.x0 + 16, 2026], [T.x1 - 4, 2384], [T.x1 - 16, 2350]]) cable([[x0, T.y + 6], [x1, foot - 6]], 0.9);
    for(const x of [T.x0 + 5, T.x0 + 40, T.x1 - 40, T.x1 - 5]) cable([[cx + (x < cx ? -3 : 3), top + 36], [x, T.rim + 2]], 0.8);
    // (no yards on the topmast: over the cup, anything like a yard reads as the next tier, and none is)
    // sails under the lower arms, small and torn (low enough not to hide the way)
    wkMembrane(g, WK_FY[0].x0 + 18, WK_FY[0].x1 - 10, WK_FY[0].y + 8, 30, 0);
    wkMembrane(g, WK_FY[1].x0 + 6, WK_FY[1].x1 - 14, WK_FY[1].y + 8, 24, 0);
    wkMembrane(g, cx + 14, WK_FY[2].x1 - 14, WK_FY[2].y + 8, 26, 0.8);
    // the trunk: a tentacle up from the deck, curling over at its head
    const spine = []; for(let y = foot; y >= top; y--){ const u = (foot - y) / (foot - top); spine.push([cx + Math.sin(u * 5) * 1.2, y]); }
    wkTent(g, [...spine, ...wkCurl(cx, top, -Math.PI / 2, 11, 1.1, 1).slice(1)], 9, 1.2, {band: 11, suck: 9, side: -1});
    plaque(Math.round(cx), foot - 40, 0.3);
    // its lower arms: off alternate sides (the third through it); the second's root rising to the trunk
    wkArm(g, WK_FY[0].x0 + 4, WK_FY[0].x1 - 2, WK_FY[0].y, 1);
    wkArm(g, WK_FY[1].x0, WK_FY[1].x1, WK_FY[1].y, -1, 1, [cx - 4, WK_FY[1].y - 22]);
    wkArm(g, WK_FY[2].x0, WK_FY[2].x1 - 2, WK_FY[2].y, -1, 1.1);
    // the fore top, and the makers' strut where its east lip was cut away: their straight pale beam from the deck to the
    // rim, a square clamp biting into the cup, the cut aglow
    wkCup(g, T);
    wkTent(g, [...spine.filter(([, y]) => y <= T.y + 2), ...wkCurl(cx, top, -Math.PI / 2, 11, 1.1, 1).slice(1)], 9, 1.2, {band: 11, suck: 9, side: -1});   // (the topmast rises from its floor)
    wkMakersBeam(g, WK_STRUT.x, WK_STRUT.top, WK_STRUT.w, foot - WK_STRUT.top, {collar: 30, thread: true});
    wkMakersBeam(g, WK_STRUT.x - 8, T.y - 4, 20, 14, {collar: 5}); R(WK_STRUT.x - 7, T.y, 4, 4, D.band); WK_EMIT.push([WK_STRUT.x - 12, T.y - 6, 1, 18, 'cut']);
    plaque(WK_STRUT.x + 5, T.rim + 40, 0.35);
    // their vent: an open-faced duct (a black channel, pale rails, teal seams) strapped up from the second yard to the
    // top's hole, its square mouth on the yard; the stone's socket beside it
    { const V = WK_VENT, x0 = V.x, x1 = V.x + V.w, y0 = T.y + T.h, y1 = V.base;
      R(x0 + 2, y0, V.w - 4, y1 - y0, D.inner);
      for(let y = y0 + 6; y < y1 - 4; y += 22){ R(x0 + 3, y, V.w - 6, 1, D.seam); R(x0 + 3, y + 1, V.w - 6, 1, D.band); }
      wkMakersBeam(g, x0 - 1, y0, 4, y1 - y0); wkMakersBeam(g, x1 - 3, y0, 4, y1 - y0);
      for(const y of [y0 + 20, y0 + 70, y0 + 120]){ R(x0 - 2, y, 2, 6, D.band); R(x1, y, 2, 6, D.band); R(x0 - 2, y, 2, 1, S.lit); R(x1, y, 2, 1, S.lit); }   // straps: clamps on its rails (bars across read as rungs)
      WK_EMIT.push([x0 + 4, y0 + 2, 1, y1 - y0 - 8, 'vthread'], [x1 - 5, y0 + 2, 1, y1 - y0 - 8, 'vthread']);
      wkMakersBeam(g, x0 - 4, y1 - 6, V.w + 8, 6, {collar: 8}); R(x0 + 1, y1 - 5, V.w - 2, 3, '#000');          // its mouth: a square frame on the yard
      for(let x = x0 + 2; x < x1 - 2; x += 3) R(x, y1 - 5, 1, 3, D.band);
      plaque(x0 + V.w / 2, y1 - 30, 0.35); }
    // their bracket, clamped square round the round topmast: a pale beam, a black block each side of the trunk, bolts;
    // a brace down to the trunk
    { const B = WK_BRK;
      g.strokeStyle = S.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(B.x1 - 6, B.y + 5); g.lineTo(cx + 6, B.y + 40); g.stroke();
      g.strokeStyle = S.face; g.lineWidth = 2; g.beginPath(); g.moveTo(B.x1 - 6, B.y + 5); g.lineTo(cx + 6, B.y + 40); g.stroke();
      wkMakersBeam(g, B.x0, B.y, B.x1 - B.x0, 5, {thread: true});
      for(const bx of [cx - 13, cx + 6]){ R(bx, B.y - 4, 8, 14, D.inner); R(bx, B.y - 4, 8, 1, S.lit); R(bx + 3, B.y, 2, 2, S.face); R(bx + 3, B.y + 6, 2, 2, S.face); } }
    // (the stones' arms: after the main mast, below)
  }
  // ══ THE MAIN MAST ══
  { const cx = WK_MM.x, top = 60, foot = WK_DECK.y, T = WK_MT, SH = WK_SHR;
    // the topmast's shrouds, from its head down to the top's rims; the lower shrouds, east, to her side
    for(const x of [T.x0 + 4, T.x0 + 46, T.x1 - 46, T.x1 - 4]) cable([[cx + (x < cx ? -3 : 3), top + 50], [x, T.rim + 2]], 0.8);
    for(const [x0, x1] of [[T.x1 - 4, 2796], [T.x1 - 20, 2760]]) cable([[x0, T.y + 6], [x1, foot - 6]], 0.9);
    // sails, torn, under the yards
    wkMembrane(g, WK_MY[0].x0 + 20, WK_MY[0].x1 - 14, WK_MY[0].y + 8, 36, 0);
    wkMembrane(g, WK_MY[1].x0 + 10, 2470, WK_MY[1].y + 8, 44, 1.2);
    wkMembrane(g, WK_MY[2].x0 + 20, WK_MY[2].x1 - 10, WK_MY[2].y + 8, 30, 0);
    // the trunk, from the deck to its head, curling over
    const spine = []; for(let y = foot; y >= top; y--){ const u = (foot - y) / (foot - top); spine.push([cx + Math.sin(u * 4) * 1.5, y]); }
    wkTent(g, [...spine, ...wkCurl(cx, top, -Math.PI / 2, 14, 1.1, 1).slice(1)], 11, 1.4, {band: 12, suck: 10, side: -1});
    plaque(cx, foot - 44, 0.3);
    // the main shroud, west: a fan of cables from the top down to her side, the ratlines across it (his way up)
    for(let k = 0; k < 4; k++){ const u = k / 3; cable([[SH.l[0] + (SH.r[0] - SH.l[0]) * u, SH.top - 40 * (1 - u)], [SH.l[1] + (SH.r[1] - SH.l[1]) * u, SH.foot - 6]], 1); }
    for(const Rg of WK_RAT){ const pts = wkBez([Rg.x0, Rg.y + 2], [Rg.x0 + 20, Rg.y + 3], [Rg.x1 - 20, Rg.y + 3], [Rg.x1, Rg.y + 2]);
      wkTent(g, pts, 1.6, 1.6, {band: 5, col: {ink: WK_S.ink, d: WK_S.plateD, b: WK_S.plate, l: WK_S.plateH}}); }
    for(const x of [SH.l[1], SH.r[1]]) WK_EMIT.push([x, foot - 10, 0, 0, 'gland']);
    // the yards: the first and the crosstrees off the trunk; the pair's long arm, its root rising to the trunk
    wkArm(g, WK_MY[0].x0, WK_MY[0].x1, WK_MY[0].y, 1, 1.1);
    wkArm(g, WK_MY[1].x0, WK_MY[1].x1, WK_MY[1].y, -1, 1.2, [cx - 6, WK_MY[1].y - 26]);
    wkArm(g, WK_MY[2].x0, WK_MY[2].x1, WK_MY[2].y, 1, 1);
    // the main top (its bowl solid under it: the shroud meets it)
    wkCup(g, T, WK_SHR.top);
    wkTent(g, [...spine.filter(([, y]) => y <= T.y + 2), ...wkCurl(cx, top, -Math.PI / 2, 14, 1.1, 1).slice(1)], 11, 1.4, {band: 12, suck: 10, side: -1});
    // the crews' holes: the lone grabber's in the trunk; the pair's, portholes in swellings on the long arm
    wkSuckerPort(g, WK_SEALED[0].x, WK_SEALED[0].y, 6);
    for(const O of [WK_SEALED[1], WK_OCTO4]){ g.fillStyle = WK_S.ink; g.beginPath(); g.ellipse(O.x, O.y + 4, 9, 6, 0, 0, 6.3); g.fill();
      const gr = g.createRadialGradient(O.x - 3, O.y + 1, 1, O.x, O.y + 4, 9); gr.addColorStop(0, WK_S.plateL); gr.addColorStop(1, WK_S.plateD);
      g.fillStyle = gr; g.beginPath(); g.ellipse(O.x, O.y + 4, 8, 5, 0, 0, 6.3); g.fill(); wkSuckerPort(g, O.x, O.y + 2, 4); }
    // the masthead: the makers' survey platform clamped on its tip, a teal lamp (the way)
    { const C = WK_CAP; R(cx - 7, C.y + 4, 14, 10, D.inner); R(cx - 7, C.y + 4, 14, 1, S.lit);
      wkMakersBeam(g, C.x0, C.y, C.x1 - C.x0, 4, {thread: true}); wkMakersBeam(g, C.x1 - 4, C.y - 16, 3, 16); wkMakersBeam(g, C.x1 - 8, C.y - 18, 11, 3);
      WK_EMIT.push([C.x1 - 3, C.y - 14, 0, 0, 'lamp']); }
  }
  // ══ THE MAKERS' ARMS, holding the stones out: a black jointed arm, pale-edged, square collars at the root and the
  // elbow, its root a block bolted onto the ship (the claw itself, open or shut: wreck-art.js) ══
  WK_ARMS.forEach((A, i) => { const s = WK_CARRY.stones[i], hx = s.home.x, hy = s.home.y - 16, [rx, ry] = A.root, [ex, ey] = A.elbow;
    for(const [a, b] of [[[rx, ry], [ex, ey]], [[ex, ey], [hx, hy]]]){
      g.strokeStyle = D.inner; g.lineWidth = 4; g.lineCap = 'square'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0] - 1, a[1] - 1); g.lineTo(b[0] - 1, b[1] - 1); g.stroke(); }
    g.lineCap = 'butt';
    R(rx - 6, ry - 4, 12, 8, D.inner); R(rx - 6, ry - 4, 12, 1, S.lit); R(rx - 4, ry - 2, 2, 2, S.face); R(rx + 2, ry - 2, 2, 2, S.face);   // its root, bolted on
    R(ex - 3, ey - 3, 6, 6, D.inner); R(ex - 3, ey - 3, 6, 1, S.lit); R(ex - 1, ey - 1, 2, 2, D.seam);                                    // the elbow
    R(hx - 4, hy - 3, 8, 4, D.inner); R(hx - 4, hy - 3, 8, 1, S.lit);                                                                      // the wrist
    WK_EMIT.push([hx, hy - 1, 0, 0, 'dot']); });
}

// ═══ THE TOPS: between the masts and up the mizzen (their shapes and play: game/wreck-tops.js; what moves, wreck-art.js) ═══
// The makers' machines taking the ship over: their crane on the deck between the masts (a pale tower, its deck, their
// lift up through it), their station on its tower, the car's cable, the terminus bolted to the mizzen top. Their great
// clamp round the mizzen's foot, its jaw standing up the top's east side to the nest, bitten into her; the cutter on
// its arm at the mizzen's head; their arm holding a specimen. The ship's: the mizzen (a tentacle, its tip cut back),
// its cup, its yards, the crow's nest, the stern castle; the hole they've cut in it, its edges aglow
function wkPaintTops(g){
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, S = MAKERS_PALE, D = MAKERS_DARK;
  const plaque = (x, y, a) => { const keep = ctx; ctx = g; drawMakersPlaque(x, y, a, false); ctx = keep; WK_EMIT.push([x, y + 3, 0, 0, 'glyph']); };
  const cable = (pts, r) => wkTent(g, pts, r, r, {band: 6});
  const line = ([x0, y0], [x1, y1], sag = 3) => { const pts = [], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for(let i = 0; i <= n; i++){ const u = i / n; pts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag]); } return pts; };
  const black = (x0, y0, x1, y1, w = 3) => { g.strokeStyle = D.inner; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();   // a makers' rod: black, its lit edge
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 - 1, y0 - 1); g.lineTo(x1 - 1, y1 - 1); g.stroke(); };
  // the stay between the mastheads (the nest's ring hangs from it)
  { const pts = []; for(let x = WK_STAY2.x0; x <= WK_STAY2.x1; x++) pts.push([x, wkStay2Y(x)]); cable(pts, 1.1); }

  // ══ THE STERN CASTLE: her poop, high and plated, rows of stern lights; the breach they've cut in it ══
  { const P = WK_POOP, keel = WK_KEEL, [h0, h1] = P.hole;
    wkPlates(g, P.x0, P.y + 3, WK_STERN, keel, (x, y) => (x < h0 || x >= h1) && y < keel, 15);
    R(P.x0, P.y, WK_STERN - P.x0, 10, WK_S.plateD); R(P.x0, P.y, WK_STERN - P.x0, 1, WK_S.plateH); R(P.x0, P.y + 1, WK_STERN - P.x0, 2, WK_S.plateL); R(P.x0, P.y + 9, WK_STERN - P.x0, 1, WK_S.ink);
    for(let x = P.x0 + 4; x < WK_STERN - 2; x += 7) if(x < h0 - 2 || x > h1 + 2) wkSucker(g, x, P.y + 5, 1.1);
    for(let y = P.y + 50; y < 700; y += 64) for(let x = P.x0 + 40 + ((y >> 6) & 1) * 30; x < WK_STERN - 20; x += 62) if(x < h0 - 16 || x > h1 + 16) wkSuckerPort(g, x, y, 6, y > 600);
    wkTent(g, wkBez([P.x0, P.y + 30], [3560, P.y + 40], [3620, P.y + 20], [h0 - 6, P.y + 34]), 2.5, 2, {band: 6});
    wkTent(g, wkBez([h1 + 6, P.y + 34], [3740, P.y + 22], [3780, P.y + 44], [WK_STERN, P.y + 30]), 2.5, 2, {band: 6});
    const tips = []; for(let x = P.x0 + 10; x < WK_STERN - 6; x += 26) if(x < h0 - 8 || x > h1 + 8) tips.push(x);       // her rail: curled tips
    for(const x of tips) wkTent(g, [...wkBez([x, P.y], [x, P.y - 4], [x + 1, P.y - 7], [x, P.y - 9]), ...wkCurl(x, P.y - 9, -Math.PI / 2, 1.6, 0.75, (x >> 3) & 1 ? 1 : -1).slice(1)], 1.8, 0.6);
    // the breach: a square hole through her, straight down into the dark of her hold; their black frame bolted round
    // its lip, the cut glowing down its sides; their thread on the frame
    R(h0, P.y, h1 - h0, P.floor - P.y, '#07040c');
    for(let y = P.y + 20; y < P.floor; y += 34){ R(h0 + 2, y, 4, 2, WK_S.fleshL); R(h1 - 6, y + 12, 4, 2, WK_S.fleshL); }   // her ribs, cut through
    R(h0, P.floor, h1 - h0, WK_DECK.y + WK_DECK.h - P.floor, '#0c0612');   // (on down through the deck: the Hull's gallery under it)
    for(const x of [h0 - 6, h1]){ R(x, P.y - 3, 6, 18, D.inner); R(x, P.y - 3, 6, 1, S.lit); R(x + 2, P.y + 2, 2, 2, S.face); R(x + 2, P.y + 9, 2, 2, S.face); }
    WK_EMIT.push([h0, P.y + 12, 1, 300, 'cut'], [h1 - 1, P.y + 12, 1, 300, 'cut'], [h0 - 5, P.y - 2, h1 - h0 + 10, 1, 'thread']);
    plaque(h1 + 30, P.y + 24, 0.35); }

  // ══ THE CRANE: their tower from the deck, its deck (a gap for their lift), the lift's duct, a post up to its head ══
  { const C = WK_CRANE, Dk = WK_CRD, top = Dk.y;
    wkMakersBeam(g, C.tower, top, C.tw, WK_DECK.y - top, {collar: 34, thread: true});
    { const x0 = WK_LIFT.x, x1 = x0 + WK_LIFT.w; R(x0 + 2, top + 4, WK_LIFT.w - 4, WK_DECK.y - top - 4, D.inner);     // the lift: an open-faced duct
      for(let y = top + 10; y < WK_DECK.y - 4; y += 22){ R(x0 + 3, y, WK_LIFT.w - 6, 1, D.seam); R(x0 + 3, y + 1, WK_LIFT.w - 6, 1, D.band); }
      wkMakersBeam(g, x0 - 1, top, 4, WK_DECK.y - top); WK_EMIT.push([x0 + 4, top + 6, 1, WK_DECK.y - top - 12, 'vthread'], [x1 - 5, top + 6, 1, WK_DECK.y - top - 12, 'vthread']);
      wkMakersBeam(g, x0 - 4, WK_DECK.y - 6, WK_LIFT.w + 8, 6, {collar: 8}); R(x0 + 1, WK_DECK.y - 5, WK_LIFT.w - 2, 3, '#000'); }
    wkMakersBeam(g, Dk.x0, top, Dk.gap[0] - Dk.x0, 5, {thread: true}); wkMakersBeam(g, Dk.gap[1], top, Dk.x1 - Dk.gap[1], 5, {thread: true});
    black(Dk.x0 + 6, top + 5, C.tower, top + 50, 3); black(Dk.x1 - 6, top + 5, C.tower + C.tw, top + 50, 3);          // braces
    wkMakersBeam(g, C.tower + 2, C.py + 2, 6, top - C.py - 2);                                                    // the post up to its head
    wkMakersBeam(g, C.px - 2, C.py - 3, C.tower + 8 - C.px + 2, 5, {collar: 6});
    plaque(C.tower + 6, 260, 0.35); plaque(C.tower + 6, 520, 0.3); }

  // ══ THE STATION: their platform on a tower (solid to its foot, legs under it); the car's cable down to the mizzen ══
  { const T = WK_STA, [t0, t1] = T.tower;
    wkMakersBeam(g, t0, T.y + 4, t1 - t0, T.foot - T.y - 4, {collar: 30, thread: true});
    for(const x of [t0 + 2, t1 - 6]) wkMakersBeam(g, x, T.foot, 4, WK_DECK.y - T.foot);
    black(t0 + 3, T.foot, t1 - 3, WK_DECK.y - 4, 2); black(t1 - 3, T.foot, t0 + 3, WK_DECK.y - 4, 2);
    wkMakersBeam(g, T.x0, T.y, T.x1 - T.x0, 5, {thread: true});
    wkMakersBeam(g, T.x1 - 6, T.y - 42, 5, 42); wkMakersBeam(g, T.x1 - 10, T.y - 45, 22, 4);                        // the cable's head
    plaque(Math.round((t0 + t1) / 2), 300, 0.4); WK_EMIT.push([T.x1 - 8, T.y - 50, 0, 0, 'lamp']);
    const C = WK_CAR, a = [C.x0 + C.w / 2 + 2, C.y0 - C.hang], b = [C.x1 + C.w / 2 + 2, C.y1 - C.hang];
    g.strokeStyle = S.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();      // their cable: straight, taut (theirs don't sag)
    g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1] - 1); g.lineTo(b[0], b[1] - 1); g.stroke(); }

  // ══ THE MIZZEN: its trunk (its tip cut back by their cutter), its yards, the crow's nest; its top a cup ══
  { const cx = WK_MZ.x, foot = WK_DECK.y, top = 70, T = WK_MZT, N = WK_NEST;
    // sails, torn, under its yards
    wkMembrane(g, WK_MZY[1].x0 + 6, WK_MZY[1].x1 - 8, WK_MZY[1].y + 8, 30, 0.9);
    // the trunk, from the deck to its head: no curl (they've cut it back, a slice at a time)
    const spine = []; for(let y = foot; y >= top; y--){ const u = (foot - y) / (foot - top); spine.push([cx + Math.sin(u * 4.5) * 1.4, y]); }
    wkTent(g, spine, 10, 3.2, {band: 11, suck: 9, side: -1});
    g.fillStyle = '#ff9ac8'; g.beginPath(); g.ellipse(cx, top, 3.4, 1.6, 0, 0, 6.3); g.fill(); WK_EMIT.push([cx - 3, top - 1, 7, 1, 'cut']);   // its cut tip
    // its yards: the first east (its root rising to the trunk), the second west
    wkArm(g, WK_MZY[0].x0, WK_MZY[0].x1 - 2, WK_MZY[0].y, 0, 1, [cx + 4, WK_MZY[0].y - 20]);
    wkArm(g, WK_MZY[1].x0, WK_MZY[1].x1, WK_MZY[1].y, -1, 1.1, [cx - 4, WK_MZY[1].y - 18]);
    // its top: a cup (its east lip the makers' jaw)
    { const cxT = (T.x0 + T.x1) / 2, w = T.x1 - T.x0, ih = T.y - T.rim, dh = Math.round(ih * 0.6), rx = w / 2 - T.rw;
      g.fillStyle = WK_S.ink; g.beginPath(); g.moveTo(T.x0 + 4, T.y + T.h); g.lineTo(T.x1, T.y + T.h); g.quadraticCurveTo(T.x1 - 20, T.y + 40, cxT, T.y + 42); g.quadraticCurveTo(T.x0 + 20, T.y + 40, T.x0 + 4, T.y + T.h); g.fill();
      g.fillStyle = WK_S.plateD; g.beginPath(); g.moveTo(T.x0 + 6, T.y + T.h); g.lineTo(T.x1 - 2, T.y + T.h); g.quadraticCurveTo(T.x1 - 22, T.y + 37, cxT, T.y + 39); g.quadraticCurveTo(T.x0 + 22, T.y + 37, T.x0 + 6, T.y + T.h); g.fill();
      for(let x = T.x0 + 20; x < T.x1 - 14; x += 13){ g.strokeStyle = WK_S.plate; g.lineWidth = 1; g.beginPath(); g.moveTo(x, T.y + T.h + 1); g.quadraticCurveTo(x + 3, T.y + 22, x + 2, T.y + 32); g.stroke(); }
      g.fillStyle = WK_S.flesh; g.beginPath(); g.ellipse(cxT, T.y + 2, rx, dh, 0, Math.PI, 2 * Math.PI); g.closePath(); g.fill();
      for(let k = 1; k < 7; k++){ g.strokeStyle = k & 1 ? WK_S.fleshL : '#2e1238'; g.lineWidth = 1; g.beginPath(); g.ellipse(cxT, T.y + 4, rx * k / 7 + 2, (dh - 4) * k / 7, 0, Math.PI, 2 * Math.PI); g.stroke(); }
      R(T.x0 + T.rw, T.y, T.x1 - T.x0 - 2 * T.rw, T.h, WK_S.plateD); R(T.x0 + T.rw, T.y, T.x1 - T.x0 - 2 * T.rw, 1, WK_S.plateH); R(T.x0 + T.rw, T.y + 1, T.x1 - T.x0 - 2 * T.rw, 2, WK_S.plateL); R(T.x0 + T.rw, T.y + T.h - 1, T.x1 - T.x0 - 2 * T.rw, 1, WK_S.ink);
      for(let x = T.x0 + T.rw + 3; x < T.x1 - T.rw - 2; x += 6) wkSucker(g, x, T.y + 5, 0.9);
      const pts = wkBez([T.x0 + T.rw / 2, T.y + T.h], [T.x0 + T.rw / 2, T.y - ih * 0.4], [T.x0 + T.rw / 2 + 1, T.rim + 14], [T.x0 + T.rw / 2, T.rim + 5]);
      pts.push(...wkCurl(T.x0 + T.rw / 2, T.rim + 5, -Math.PI / 2, 4, 0.75, -1).slice(1)); wkTent(g, pts, T.rw / 2, 2.2, {band: 6, suck: 8, side: -1}); }
    wkTent(g, [...spine.filter(([, y]) => y <= T.y + 2)], 10 * 0.72, 3.2, {band: 11, suck: 9, side: -1});              // (the trunk rises from its floor)
    // the crew's holes: the first's porthole in the top's west lip, inside; the second's pod at the first yard's end
    wkSuckerPort(g, WK_SEALED_MZ.x, WK_SEALED_MZ.y, 5);
    // the sealed holes (the owner's: fewer octopuses): a makers' plate bolted over each, a teal thread across it
    for(const [x, y, w] of [[WK_SEALED[0].x, WK_SEALED[0].y, 16], [WK_SEALED[1].x, WK_SEALED[1].y + 2, 14], [WK_SEALED_MZ.x, WK_SEALED_MZ.y, 14]]){
      wkMakersBeam(g, x - w / 2, y - 4, w, 8, {collar: 3}); WK_EMIT.push([x - w / 2 + 2, y, w - 4, 1, 'thread']); }
    // the backup lifts (the owner's: too hard): an open-faced duct of theirs from the top's floor up through the yard
    for(const Lf of WK_LIFTS){ const x0 = Lf.x, x1 = x0 + Lf.w, top = Lf.top + 26 - 6;
      R(x0 + 2, top, Lf.w - 4, Lf.base - top, D.inner);
      for(let y = top + 8; y < Lf.base - 4; y += 22){ R(x0 + 3, y, Lf.w - 6, 1, D.seam); R(x0 + 3, y + 1, Lf.w - 6, 1, D.band); }
      wkMakersBeam(g, x0 - 1, top, 4, Lf.base - top); wkMakersBeam(g, x1 - 3, top, 4, Lf.base - top);
      WK_EMIT.push([x0 + 4, top + 4, 1, Lf.base - top - 8, 'vthread'], [x1 - 5, top + 4, 1, Lf.base - top - 8, 'vthread']);
      wkMakersBeam(g, x0 - 4, Lf.base - 6, Lf.w + 8, 6, {collar: 8}); R(x0 + 1, Lf.base - 5, Lf.w - 2, 3, '#000'); }
    { const O = WK_OCTO6; g.fillStyle = WK_S.ink; g.beginPath(); g.ellipse(O.x, O.y + 4, 9, 7, 0, 0, 6.3); g.fill();
      const gr = g.createRadialGradient(O.x - 3, O.y + 1, 1, O.x, O.y + 4, 9); gr.addColorStop(0, WK_S.plateL); gr.addColorStop(1, WK_S.plateD);
      g.fillStyle = gr; g.beginPath(); g.ellipse(O.x, O.y + 4, 8, 6, 0, 0, 6.3); g.fill(); wkSuckerPort(g, O.x, O.y + 2, 4); }
    // the pulleys the crews' lines run over: sucker-blocks under the yard and the nest
    for(const H of WK_HAUL){ const [x, y] = H.pulley; g.fillStyle = WK_S.ink; g.beginPath(); g.arc(x, y, 3.5, 0, 6.3); g.fill(); g.fillStyle = WK_S.brass; g.beginPath(); g.arc(x - 0.5, y - 0.5, 2.5, 0, 6.3); g.fill(); g.fillStyle = WK_S.brassL; g.fillRect(x - 2, y - 2, 1, 1); }
    // the ring up to the first yard (its crew gone, 2026-12-13): it hangs free on a pendant from a block under the
    // second yard (it went unpainted with its crew, 2026-12-14: the owner saw a glint with no ring)
    { const A = WK_R1, top = WK_MZY[1].y + 4, pend = []; for(let y = top; y <= A.y - 4; y++) pend.push([A.x + 0.5, y]); wkTent(g, pend, 0.8, 0.8); wkRing(g, A.x, A.y);
      g.fillStyle = WK_S.ink; g.beginPath(); g.arc(A.x, top, 3.5, 0, 6.3); g.fill(); g.fillStyle = WK_S.brass; g.beginPath(); g.arc(A.x - 0.5, top - 0.5, 2.5, 0, 6.3); g.fill(); }
    // the crow's nest: a small cup at its head (its east side the jaw)
    { const w = N.x1 - N.x0, cxN = (N.x0 + N.x1) / 2;
      g.fillStyle = WK_S.ink; g.beginPath(); g.moveTo(N.x0 + 2, N.y + N.h); g.lineTo(N.x1, N.y + N.h); g.quadraticCurveTo(N.x1 - 12, N.y + 28, cxN, N.y + 30); g.quadraticCurveTo(N.x0 + 12, N.y + 28, N.x0 + 2, N.y + N.h); g.fill();
      g.fillStyle = WK_S.plateD; g.beginPath(); g.moveTo(N.x0 + 4, N.y + N.h); g.lineTo(N.x1 - 2, N.y + N.h); g.quadraticCurveTo(N.x1 - 14, N.y + 25, cxN, N.y + 27); g.quadraticCurveTo(N.x0 + 14, N.y + 25, N.x0 + 4, N.y + N.h); g.fill();
      for(let x = N.x0 + 16; x < N.x1 - 10; x += 11){ g.strokeStyle = WK_S.plate; g.lineWidth = 1; g.beginPath(); g.moveTo(x, N.y + N.h + 1); g.quadraticCurveTo(x + 2, N.y + 16, x + 1, N.y + 22); g.stroke(); }
      R(N.x0 + N.rw, N.y, w - N.rw, N.h, WK_S.plateD); R(N.x0 + N.rw, N.y, w - N.rw, 1, WK_S.plateH); R(N.x0 + N.rw, N.y + 1, w - N.rw, 2, WK_S.plateL); R(N.x0 + N.rw, N.y + N.h - 1, w - N.rw, 1, WK_S.ink);
      for(let x = N.x0 + N.rw + 3; x < N.x1 - 2; x += 6) wkSucker(g, x, N.y + 4, 0.8);
      const pts = wkBez([N.x0 + 5, N.y + N.h], [N.x0 + 5, N.y - 4], [N.x0 + 6, N.rim + 4], [N.x0 + 5, N.rim + 2]); pts.push(...wkCurl(N.x0 + 5, N.rim + 2, -Math.PI / 2, 3, 0.75, -1).slice(1));
      wkTent(g, pts, 5, 2, {band: 5, suck: 6, side: -1}); }
    // the mizzen's shrouds, down from the nest to the top's lips
    for(const x of [T.x0 + 6, T.x0 + 40]) cable(line([cx - 4, N.y + 20], [x, T.rim + 4]), 0.8);
  }
  // ══ THE TERMINUS: their bracket bolted onto the top's west lip; a buffer where the car stops ══
  { const T = WK_TERM; black(T.x0 + 10, T.y + 5, WK_MZT.x0, T.y + 50, 3); black(T.x0 + 50, T.y + 5, WK_MZT.x0, T.y + 30, 2);
    wkMakersBeam(g, T.x0, T.y, T.x1 - T.x0, 5, {thread: true}); R(WK_MZT.x0 - 2, T.y - 2, 12, 14, D.inner); R(WK_MZT.x0 - 2, T.y - 2, 12, 1, S.lit);   // its clamp on the lip
    WK_EMIT.push([WK_MZT.x0 + 9, T.y - 2, 1, 14, 'cut']);
    wkMakersBeam(g, T.x0 - 2, T.y - 12, 5, 12); R(T.x0 - 3, T.y - 13, 7, 2, D.inner); }
  // ══ THEIR GREAT CLAMP round the mizzen's foot (no way aft along the deck), its jaw up the top's east side to the
  // nest, teeth bitten into the cup's lip and the nest's; the cuts aglow. Their arm off it, holding the specimen; the
  // cutter's arm off the jaw's head ══
  { const C = WK_CLAMP, J = WK_JAW;
    R(C.x0, C.top, C.x1 - C.x0, WK_DECK.y - C.top, D.inner);
    for(let y = C.top + 8; y < WK_DECK.y - 8; y += 46) for(let x = C.x0 + 6; x < C.x1 - 20; x += 46){ R(x, y, 40, 40, D.band); R(x, y, 40, 1, D.edge); R(x, y + 39, 40, 1, D.seam); }
    wkMakersBeam(g, C.x0, C.top, C.x1 - C.x0, 8, {collar: 30, thread: true}); wkMakersBeam(g, C.x0, WK_DECK.y - 12, C.x1 - C.x0, 12, {collar: 30});
    wkMakersBeam(g, C.x0, C.top, 8, WK_DECK.y - C.top, {collar: 40}); wkMakersBeam(g, C.x1 - 8, C.top, 8, WK_DECK.y - C.top, {collar: 40});
    // its jaws on the trunk: two pale blocks closing on it, biting; the trunk's skin pinched, the cut glowing
    for(const y of [C.top + 70, C.top + 200]){ wkMakersBeam(g, WK_MZ.x - 34, y, 22, 26, {collar: 7}); wkMakersBeam(g, WK_MZ.x + 12, y, 22, 26, {collar: 7});
      R(WK_MZ.x - 12, y + 4, 24, 18, WK_S.plateD); for(let k = 0; k < 4; k++) R(WK_MZ.x - 10 + k * 6, y + 6, 2, 14, WK_S.plate); WK_EMIT.push([WK_MZ.x - 12, y + 3, 24, 1, 'cut'], [WK_MZ.x - 12, y + 22, 24, 1, 'cut']); }
    plaque(C.x0 + 40, C.top + 120, 0.5); plaque(C.x1 - 40, C.top + 230, 0.4);
    // the jaw: their pale slab up the top's east side to the nest, teeth over each lip
    wkMakersBeam(g, J.x, J.top, J.w, WK_MZT.y + WK_MZT.h - J.top, {collar: 26, thread: true});
    for(const [y, n] of [[WK_MZT.rim + 6, 3], [J.top + 2, 2]]) for(let k = 0; k < n; k++){ R(J.x - 6, y + k * 9, 7, 5, S.face); R(J.x - 6, y + k * 9, 7, 1, S.lit); R(J.x - 6, y + k * 9 + 4, 7, 1, S.ink); WK_EMIT.push([J.x - 8, y + k * 9 + 2, 2, 1, 'cut']); }
    wkMakersBeam(g, J.x - 2, J.top - 3, J.w + 4, 4);
    // the specimen's arm: from the clamp up under the car's way (the frame, and what's in it, move: wreck-art.js)
    const [a, b, c] = WK_SPEC.arm; for(const [p, q] of [[a, b], [b, c]]) black(p[0], p[1], q[0], q[1], 5);
    for(const [x, y] of [a, b]){ R(x - 4, y - 4, 8, 8, D.inner); R(x - 4, y - 4, 8, 1, S.lit); R(x - 1, y - 1, 2, 2, D.edge); }
    // the cutter's arm: off the jaw's head, up to the mizzen's cut tip
    const W = WK_CUT; black(W.root[0], W.root[1], W.elbow[0], W.elbow[1], 4); black(W.elbow[0], W.elbow[1], W.head[0], W.head[1], 3);
    R(W.elbow[0] - 3, W.elbow[1] - 3, 6, 6, D.inner); R(W.elbow[0] - 3, W.elbow[1] - 3, 6, 1, S.lit);
    R(W.head[0] - 5, W.head[1] - 4, 10, 8, D.inner); R(W.head[0] - 5, W.head[1] - 4, 10, 1, S.lit); WK_EMIT.push([W.head[0] - 4, W.head[1] + 1, 1, 1, 'dot']);
    for(let k = 0; k < 6; k++){ const x = WK_MZ.x - 14 + hash2(k, 671) * 28, y = WK_MZT.y - 1 - (hash2(k, 672) > 0.7 ? 1 : 0); R(Math.round(x), Math.round(y), 2, 1, '#c84a8c'); }   // slices fallen into the cup
  }
  // the egg's stump: the end of a yardarm they cut away, sticking out past the jaw, its cut end aglow
  { const T = WK_TIP; wkTent(g, wkBez([WK_JAW.x + WK_JAW.w, T.y + 20], [T.x0 - 20, T.y + 14], [T.x0, T.y + 4], [T.x1, T.y + 3]), 3.4, 3, {band: 7, suck: 6, side: 1});
    g.fillStyle = '#ff9ac8'; g.beginPath(); g.ellipse(T.x1 + 1, T.y + 3, 1.5, 3.4, 0, 0, 6.3); g.fill(); WK_EMIT.push([T.x1 + 1, T.y, 1, 6, 'cut']); }
}

// ═══ THE HULL: inside her stern half, deck by deck (its shapes and play: game/wreck-hull.js; what moves, wreck-art.js) ═══
// Seen cut away, like the tween deck under the waist: her flesh for walls, cartilage ribs arching deck to deckhead, her
// tubes. The gallery under the poop with the makers' frieze set into her wall (pale frames, the carving dark till her
// light wakes it: wreck-art.js); the cable tier, coiled lines and stores, the heavy ring's pulleys; the crew deck, their
// pods hung from the deckhead, barrels in stacks with gaps between (the nooks); the bosun's cabin under it; the hold's
// door in the west bulkhead, its light leaking. The solid parts her thick dark body, ribbed
function wkPaintHull(g){
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, S = MAKERS_PALE, D = MAKERS_DARK, K = WK_KEEL, H = WK_HULL;
  // her body where it's solid: dark, ribbed, veined
  const body = (x0, y0, x1, y1) => { R(x0, y0, x1 - x0, y1 - y0, '#12061a');
    for(let x = x0 + 8; x < x1; x += 30){ g.strokeStyle = '#1e0c28'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 12, (y0 + y1) / 2, x - 4, y1); g.stroke(); }
    for(let k = 0; k < (x1 - x0) * (y1 - y0) / 900; k++){ const x = x0 + hash2(k, x0 + 811) * (x1 - x0), y = y0 + hash2(k, y0 + 812) * (y1 - y0); R(Math.round(x), Math.round(y), 2, 1, '#2a1236'); } };
  // a room's back wall: her flesh, ribs arching from floor to deckhead, a tube or two hanging, dim glands
  const wall = (x0, x1, top, y, seed) => { R(x0, top, x1 - x0, y - top, WK_S.flesh);
    for(let x = x0 + 6; x < x1; x += 46){ g.strokeStyle = WK_S.fleshL; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 23, top - 8, x + 46, y); g.stroke();
      g.strokeStyle = '#5a2a66'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 2, y); g.quadraticCurveTo(x + 23, top - 6, x + 44, y); g.stroke();
      if(hash2(x, seed) > 0.6) WK_EMIT.push([x + 23, top + 10, 0, 0, 'gland']); }
    for(let x = x0 + 30; x < x1; x += 89 + (seed % 7)) wkTent(g, wkBez([x, top], [x + 6, top + 12], [x - 6, top + 18], [x + 3, top + 24]), 1.4, 0.7, {band: 4}); };
  // a deck: plated, a tread of small suckers; holes (hatches) left open
  const deck = (y, holes) => { let a = H.x0; for(const [h0, h1] of [...holes, [H.x1, H.x1]]){ const b = h0;
      if(b > a){ R(a, y, b - a, 10, WK_S.plateD); R(a, y, b - a, 1, WK_S.plateH); R(a, y + 1, b - a, 2, WK_S.plateL); R(a, y + 9, b - a, 1, WK_S.ink);
        for(let x = a; x < b; x += 14) R(x, y + 1, 1, 8, WK_S.ink); for(let x = a + 4; x < b - 2; x += 7) wkSucker(g, x, y + 5, 1.1); }
      a = h1; }
    for(const [h0, h1] of holes){ R(h0, y, h1 - h0, 10, '#06030a'); for(const [ex, s] of [[h0, -1], [h1, 1]]) wkTent(g, wkCurl(ex - s * 2, y - 1, s < 0 ? -0.3 : Math.PI + 0.3, 2.2, 0.8, s < 0 ? -1 : 1), 2.2, 0.8); } };

  // the solid parts first: under the crew deck (the hold's roof, for now), the steering flat, the stern, the bulkheads
  body(H.x0 - 10, WK_GAL.top, H.x0, WK_GAL.y); body(H.x0 - 120, WK_GAL.y + 10, H.x0, K);                          // (west of the decks: her thick body round the mainmast's foot)
  body(WK_TIER.x1, WK_TIER.top, H.x1, K);
  body(H.x1, WK_GAL.top, WK_STERN, K);
  body(H.x0, WK_CREW.y + 10, WK_CABIN.x0, K); body(WK_CABIN.x1, WK_CREW.y + 10, WK_CREW.x1, K); body(WK_CABIN.x0, WK_CABIN.y, WK_CABIN.x1, K);
  // the steering flat: her rudder's great stock, a tentacle down through it, banded
  wkTent(g, wkBez([3680, WK_TIER.top + 4], [3700, 960], [3660, 1050], [3690, K - 4]), 9, 7, {band: 8, suck: 9, side: 1});
  // the stern's inside face: her stern lights from within (dark glass)
  for(let y = WK_GAL.top + 14; y < WK_GAL.y - 10; y += 28) wkSuckerPort(g, H.x1 + 10, y, 5);

  // ══ THE GALLERY: the tween deck under the poop; the frieze along it ══
  wall(H.x0, H.x1, WK_GAL.top, WK_GAL.y, 901);
  for(const [x, y] of WK_HULL_LAMPS){ const top = y < WK_GAL.y ? WK_GAL.top : y < WK_TIER.y ? WK_TIER.top : WK_CREW.top;   // her lamps: glands on stalks from the deckheads
    wkTent(g, wkBez([x, top], [x - 2, top + (y - top) * 0.4], [x + 2, top + (y - top) * 0.7], [x, y - 2]), 1.2, 1); WK_EMIT.push([x, y, 0, 0, 'gland']); }
  { const F = WK_FRIEZE;
    F.xs.forEach((cx, i) => { const x0 = cx - F.w / 2, y0 = F.y;
      wkMakersBeam(g, x0 - 4, y0 - 4, F.w + 8, 3); wkMakersBeam(g, x0 - 4, y0 + F.h + 1, F.w + 8, 3);          // their pale frame, bolted into her
      wkMakersBeam(g, x0 - 4, y0 - 1, 3, F.h + 2); wkMakersBeam(g, x0 + F.w + 1, y0 - 1, 3, F.h + 2);
      if(i === 5){ R(x0, y0, F.w, F.h, '#040208');                                                                    // the sixth: a hole once they've cut it out
        for(let x = x0 + 8; x < x0 + F.w; x += 14){ g.strokeStyle = '#2a1034'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 7, y0 + F.h / 2, x, y0 + F.h); g.stroke(); }
        return; }
      R(x0, y0, F.w, F.h, D.inner);                                                                                    // the slab: dark till her light wakes it
      for(let k = 0; k < 60; k++){ const x = x0 + 2 + hash2(k, i * 31 + 7) * (F.w - 4), y = y0 + 2 + hash2(k, i * 31 + 9) * (F.h - 4); R(Math.round(x), Math.round(y), 1, 1, D.band); }
      const keep = ctx; ctx = g; ctx.globalAlpha = 0.22; drawWKFriezePic(i, x0, y0, D.edge); ctx.globalAlpha = 1; ctx = keep; });   // its carving, faint, in the dark
    WK_EMIT.push([F.xs[0] - F.w / 2 - 4, F.y - 6, F.xs[0] - F.xs[4] + F.w + 8, 1, 'thread']); }
  // the breach's foot: the hole in the deckhead, a heap of what fell with it (cut plates, a slab of theirs, her ribs)
  { const [h0, h1] = WK_POOP.hole; R(h0, WK_DECK.y, h1 - h0, WK_DECK.h, '#07040c');
    for(const x of [h0, h1 - 1]) WK_EMIT.push([x, WK_DECK.y, 1, WK_DECK.h, 'cut']);
    for(let k = 0; k < 9; k++){ const x = h0 - 20 + hash2(k, 951) * (h1 - h0 + 40), w = 6 + hash2(k, 952) * 10, h = 3 + hash2(k, 953) * 5;
      g.fillStyle = k % 3 ? WK_S.plateD : WK_S.plate; g.beginPath(); g.moveTo(x, WK_GAL.y); g.lineTo(x + w * 0.3, WK_GAL.y - h); g.lineTo(x + w, WK_GAL.y - h * 0.4); g.lineTo(x + w, WK_GAL.y); g.fill(); }
    wkMakersBeam(g, h0 + 18, WK_GAL.y - 6, 22, 5); }
  deck(WK_GAL.y, [WK_GAL.hatch]);

  // ══ THE CABLE TIER: coils of her line, stores, the heavy ring's pulleys and line along the deckhead ══
  wall(H.x0, WK_TIER.x1, WK_TIER.top, WK_TIER.y, 917);
  const coil = (cx, y, r) => { for(let k = 0; k < 4; k++){ const rr = r - k * 2.2; g.strokeStyle = k & 1 ? WK_S.pipe : WK_S.pipeL; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, y - 3, rr, 3 + rr * 0.15, 0, Math.PI, 0); g.stroke(); }
    R(cx - r, y - 3, r * 2, 3, WK_S.pipeD); g.strokeStyle = WK_S.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - r, y); g.lineTo(cx + r, y); g.stroke(); };
  for(const [x, r] of [[2790, 14], [2830, 10], [2930, 16], [3250, 12], [3290, 16], [3400, 13]]) coil(x, WK_TIER.y, r);
  for(const [x, w, h] of [[2860, 16, 16], [2878, 14, 22], [3330, 18, 18], [3350, 14, 12], [3440, 14, 20]]) wkPod(g, x, WK_TIER.y - h, w, h);
  { const Y = WK_YOKE, top = WK_TIER.top, lx = WK_TIER.lid[0] + 20, ly = top + 6;
    const pulley = (x, y) => { R(x - 1, top, 2, y - top - 3, WK_S.ink); g.fillStyle = WK_S.ink; g.beginPath(); g.arc(x, y, 4.5, 0, 6.3); g.fill();
      g.fillStyle = WK_S.brass; g.beginPath(); g.arc(x, y, 3.5, 0, 6.3); g.fill(); g.fillStyle = WK_S.brassL; g.fillRect(x - 2, y - 3, 2, 1); R(x - 1, y - 1, 2, 2, WK_S.brassD); };
    g.strokeStyle = WK_S.pipeD; g.lineWidth = 2; g.beginPath(); g.moveTo(Y.line + 4, ly); g.lineTo(lx - 4, ly); g.stroke();   // the line, along under the deckhead
    g.strokeStyle = WK_S.pipeL; g.lineWidth = 1; g.beginPath(); g.moveTo(Y.line + 4, ly - 1); g.lineTo(lx - 4, ly - 1); g.stroke();
    for(let x = Y.line + 30; x < lx - 10; x += 60){ R(x, top, 1, 4, WK_S.ink); R(x - 2, ly + 1, 5, 1, WK_S.ink); }            // its fairleads
    pulley(Y.line, ly); pulley(lx, ly);
    R(WK_CRATE_H.x + 6, top, 2, 2, WK_S.brass);                                                                             // the crate's hook's eye
    { const A = WK_RK, pend = []; for(let y = A.top; y <= A.y - 4; y++) pend.push([A.x + 0.5, y]); wkTent(g, pend, 0.8, 0.8); wkRing(g, A.x, A.y); }
    // the lid's hatch: its lip, rimmed, open below (the lid itself moves: wreck-art.js)
    for(const x of WK_TIER.lid) wkTent(g, wkBez([x, WK_TIER.y + 1], [x, WK_TIER.y + 4], [x, WK_TIER.y + 7], [x, WK_TIER.y + 10]), 2, 2); }
  deck(WK_TIER.y, [WK_TIER.lid]);

  // ══ THE CREW DECK: the pods hung from the deckhead, the barrel stacks (the gaps the nooks), lanterns' hooks ══
  wall(H.x0, WK_CREW.x1, WK_CREW.top, WK_CREW.y, 933);
  for(const x of WK_PODS){ const top = WK_CREW.top, h = 30, w = 22;
    for(const dx of [-7, 7]) wkTent(g, wkBez([x + dx, top], [x + dx * 0.6, top + 6], [x + dx * 0.4, top + 10], [x + dx * 0.3, top + 14]), 1, 1);
    wkPod(g, x - w / 2, top + 12, w, h);
    R(x - 6, top + 22, 12, 6, '#0c0418'); R(x - 6, top + 22, 12, 1, WK_S.ink); }                                          // its slit: an octopus asleep inside
  const barrel = (x, y, w, h) => { for(let j = 0; j < h; j++){ const e = Math.abs(j - h / 2) / (h / 2), ww = Math.round(w / 2 - e * e * 1.5);
      for(let i = -ww; i < ww; i++){ const u = (i + ww) / (2 * ww); R(x + i, y - h + j, 1, 1, i === -ww || i === ww - 1 ? WK_S.ink : u < 0.3 ? WK_S.plateL : u < 0.7 ? WK_S.plate : WK_S.plateD); } }
    for(const by of [Math.round(h * 0.25), Math.round(h * 0.72)]){ R(x - w / 2, y - h + by, w, 1, WK_S.brassD); R(x - w / 2 + 1, y - h + by, w - 2, 1, WK_S.brass); } };
  for(const [a, b] of WK_NOOKS){ barrel(a - 9, WK_CREW.y, 16, 20); barrel(a - 9, WK_CREW.y - 20, 14, 16); barrel(a - 24, WK_CREW.y, 14, 18);
    barrel(b + 9, WK_CREW.y, 16, 22); barrel(b + 22, WK_CREW.y, 12, 14); barrel(b + 9, WK_CREW.y - 22, 14, 14);
    R(a + 1, WK_CREW.y - 34, b - a - 2, 34, 'rgba(4,2,8,0.55)'); }                                                        // the nook: a shadow between the stacks
  for(let x = 2930; x < 3400; x += 116){ R(x, WK_CREW.top, 1, 8, WK_S.ink); R(x - 2, WK_CREW.top + 8, 5, 2, WK_S.brassD); }   // lantern hooks, empty (the bosun has the lantern)
  // the hold's door: a great iris in the west bulkhead, its petals shut; the pearl's violet leaking at its seams
  { const cx = 2732, cy = 1030, r = 30;
    g.fillStyle = WK_S.ink; g.beginPath(); g.arc(cx, cy, r + 3, 0, 6.3); g.fill();
    for(let k = 0; k < 8; k++){ const a0 = k / 8 * Math.PI * 2, a1 = a0 + Math.PI / 4 + 0.05;
      g.fillStyle = k & 1 ? WK_S.plate : WK_S.plateD; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a0, a1); g.fill();
      g.strokeStyle = WK_S.ink; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r); g.stroke();
      WK_EMIT.push([cx + Math.cos(a0 + 0.2) * r * 0.5, cy + Math.sin(a0 + 0.2) * r * 0.5, 1, 1, 'seam']); }
    for(let a = 0; a < 6.28; a += 0.21) wkSucker(g, cx + Math.cos(a) * (r + 1), cy + Math.sin(a) * (r + 1), 1.6);
    g.fillStyle = WK_S.brass; g.beginPath(); g.arc(cx, cy, 5, 0, 6.3); g.fill(); g.fillStyle = WK_S.brassL; g.fillRect(cx - 2, cy - 3, 2, 1);
    wkEmblem(g, cx, cy - 16, 0.8);
    R(cx - r, WK_CREW.y - 2, 2 * r, 2, '#b48aff'); WK_EMIT.push([cx - r, WK_CREW.y - 2, 2 * r, 2, 'seam']); }               // light under it
  deck(WK_CREW.y, [WK_CREW.hatch]);

  // ══ THE BOSUN'S CABIN: under the crew deck; his cot (a pod on its side), his chart pinned up, his crate ══
  { const C = WK_CABIN; wall(C.x0, C.x1, WK_CREW.y + 10, C.y, 947);
    wkPod(g, C.x1 - 30, C.y - 12, 26, 12); R(C.x1 - 28, C.y - 13, 22, 2, '#5a70c8');
    R(C.x0 + 30, WK_CREW.y + 16, 18, 13, '#cdb8a8'); R(C.x0 + 30, WK_CREW.y + 16, 18, 1, '#f4e8dc'); R(C.x0 + 31, WK_CREW.y + 28, 17, 1, '#7a6458');   // a chart
    for(let k = 0; k < 6; k++) R(C.x0 + 32 + k * 3, WK_CREW.y + 19 + (k * 5 % 7), 2, 1, '#6a3a5a');
    R(C.x0 + 38, WK_CREW.y + 21, 2, 2, '#b48aff');                                                                          // on it, a mark: violet (the pearl)
    wkPod(g, C.crate.x0, C.crate.top, C.crate.x1 - C.crate.x0, C.y - C.crate.top);
    R(C.x0, C.y, C.x1 - C.x0, 1, WK_S.plateH); R(C.x0, C.y + 1, C.x1 - C.x0, 2, WK_S.plateL); R(C.x0, C.y + 3, C.x1 - C.x0, 1, WK_S.ink); }
  // the keel along the bottom, the hull's outer line round the stern
  for(let x = H.x0 - 10; x < WK_STERN; x++){ R(x, K, 1, 3, WK_S.ink); R(x, K - 1, 1, 1, WK_S.plateD); }
}
// the frieze's pictures (the makers' carving, in the mural's style: a few lines, figures tall and faceless: how the
// makers look is the owner's to settle). Drawn faint into the stone, and bright as her light wakes them (wreck-art.js)
//   0 a light falling from the sky into the sea; 1 the makers gathering round it; 2 raising it; 3 building the dome;
//   4 setting a pearl beneath a ship's mast
function drawWKFriezePic(i, x0, y0, col, pearl){
  const W = WK_FRIEZE.w, Hh = WK_FRIEZE.h, P = (x, y, w = 1, h = 1, c = col) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x0 + x), Math.round(y0 + y), w, h); };
  const L = (ax, ay, bx, by, c = col) => { const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) | 0; for(let k = 0; k <= n; k++) P(ax + (bx - ax) * k / (n || 1), ay + (by - ay) * k / (n || 1), 1, 1, c); };
  const sea = y => { for(let x = 3; x < W - 3; x++) P(x, y + Math.round(Math.sin(x * 0.5) * 0.8)); };
  const maker = (x, y, arms) => { P(x - 1, y - 18, 3, 1); P(x - 2, y - 17, 1, 2); P(x + 2, y - 17, 1, 2); P(x - 1, y - 15, 3, 1);   // tall, robed, a round head, no face
    L(x - 1, y - 13, x - 4, y); L(x + 1, y - 13, x + 4, y); L(x - 4, y, x + 4, y); P(x - 1, y - 14, 3, 1);
    if(arms === 'up'){ L(x - 1, y - 12, x - 4, y - 19); L(x + 1, y - 12, x + 4, y - 19); } else if(arms === 'out'){ L(x - 1, y - 12, x - 6, y - 10); L(x + 1, y - 12, x + 6, y - 10); } else { L(x - 1, y - 12, x - 3, y - 6); L(x + 1, y - 12, x + 3, y - 6); } };
  const orb = (x, y, r) => { for(let a = 0; a < 6.28; a += 0.35) P(x + Math.cos(a) * r, y + Math.sin(a) * r); for(let k = 0; k < 8; k++){ const a = k / 8 * 6.28; L(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1), x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3)); } };
  if(i === 0){ sea(30); orb(62, 8, 2); for(let k = 0; k < 22; k++) P(60 - k * 1.3, 10 + k * 0.9); for(let k = -3; k <= 3; k++) P(30 + k * 2, 28 - Math.abs(k)); }
  else if(i === 1){ sea(34); orb(42, 26, 4); for(const [x, a] of [[16, 'out'], [26, 'out'], [58, 'out'], [68, 'out']]) maker(x, 36, a); }
  else if(i === 2){ sea(36); orb(42, 10, 4); L(42, 16, 42, 30); for(const x of [28, 36, 48, 56]) maker(x, 38, 'up'); }
  else if(i === 3){ sea(36); for(let a = Math.PI; a <= Math.PI * 2; a += 0.05) P(42 + Math.cos(a) * 32, 34 + Math.sin(a) * 28); orb(42, 14, 3); maker(18, 34, 'up'); maker(66, 34, 'up'); for(let k = 0; k < 5; k++) P(28 + k * 7, 34 - 6 - (k & 1) * 3, 4, 2); }
  else if(i === 4){ for(let a = Math.PI; a <= Math.PI * 2; a += 0.05) P(42 + Math.cos(a) * 36, 38 + Math.sin(a) * 34); L(20, 30, 64, 30); L(24, 34, 60, 34); L(20, 30, 24, 34); L(64, 30, 60, 34);   // a ship under the dome
    L(42, 8, 42, 30); L(42, 10, 52, 16); maker(58, 34, 'out'); P(42, 31, 2, 2, pearl || col); }
}
