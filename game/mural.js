// ═══ The mural (HOMEBOUND 2) ═══
// The makers' carving that ends every area, and the landing's: five natural things round a jellyfish, and a sixth
// picture cracked away (the device that combines them). Central to the game (the owner's, 2026-12-10): it is where
// the player sees what has been found and where to go next. One drawing and one choreography for every area, here;
// what stands round it (a ruin, a wreck) is each level's own.
//
//   drawMuralPanel(M, her, col, wash)   the panel itself (M {x, y, w, h}); col(i, hi) each picture's colour
//   muralFound(i) / muralFind(i)        has ingredient i ever been found (kept in the save); find it. The
//                                        panels don't read it: they light by the area (muralLit)
//   muralEndCol(t, S)                    the end of an area, as a col(i, hi) for drawMuralPanel: what was found
//                                        before is lit; S.light (the one just found) flashes in at S.at and stays;
//                                        S.hint (where next: one, or several at once) flashes in at S.hintAt, holds,
//                                        and drains back to stone. One next, always (the order is fixed): the
//                                        Shallows {light: 0, hint: [1]}, the Reef {light: 1, hint: [2]}, and so on
//   muralEndSound(t, S, pan)             its sounds, called every frame of the scene
//   drawMuralPing(t)                     the sonar's ping (t frames since it sounded), rippling out from him: the
//                                        ping that ends every area's mural (screen space, in a level's drawOverlay)
//   MURAL_AREAS                          which area each picture belongs to
// The order of the game (DESIGN.md section 4): the Shallows, then the Reef, then the Deep Run, the Wreck and the Lost
// City in any order, then the final level.

function mixHex(a, b, u){
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join('');
}

// ── the mural: the ingredients as the makers carved them, round a jellyfish (the landing's; level 4's, the first of
// the murals that end each area). In the order he finds them: [colour, highlight]
const MURAL_INGR = [
  ['#ffd84a', '#fff6c0'],   // the Shallows: a conch shell, yellow
  ['#ff7a3a', '#ffc08a'],   // the Reef: coral, orange
  ['#5ad07a', '#b4f0a0'],   // the Deep Run: kelp, green
  ['#b48aff', '#f4eeff'],   // the Wreck: a pearl, violet sheen
  ['#ff8ad0', '#fff0a0'],   // the Lost City: a flower, pink
];
// drawMuralPanel(M, her, col, wash): the mural itself, as at the landing, one drawing for every area's: its frame,
// the jellyfish (her colours once she has touched it, else stone), the six round her (col(i, hi): each one's colour,
// or 0 for the sixth), and her light washing over it (wash 0..1). Whatever surrounds it is the level's own
// pal (optional): the stone it's carved in, {frame, face, stone, crack, chip}; the Garden's is ivory and gold (game/garden.js)
const MURAL_STONE = '#6a625a', MURAL_EMPTY = '#958e84';
let MURAL_PAL = null;
function drawMuralPanel(M, her, col, wash, pal){
  MURAL_PAL = pal || null; const stone = pal ? pal.stone : MURAL_STONE;
  ctx.fillStyle = pal ? pal.frame : '#3a3634'; ctx.fillRect(M.x - 2, M.y - 2, M.w + 4, M.h + 4);
  ctx.fillStyle = pal ? pal.face : '#4e4844'; ctx.fillRect(M.x, M.y, M.w, M.h);
  const jc = c => her ? c : stone, cx = M.x + M.w / 2, cy = M.y + M.h / 2;
  ctx.fillStyle = jc(JELLY_COL[1]); for(let dx = -5; dx <= 5; dx++){ const hh = Math.round(4 * Math.sqrt(1 - (dx / 5.5) ** 2)); ctx.fillRect(cx + dx, cy - hh, 1, hh); }
  for(const dx of [-3, -1, 1, 3]) for(let k = 0; k < 6; k++) plot(cx + dx + Math.round(Math.sin(k + dx) * 0.6), cy + 1 + k, jc(JELLY_COL[0]));
  MURAL_SPOTS.forEach(([dx, dy], i) => drawMuralIcon(i, Math.round(cx + dx), Math.round(cy + dy), col(i, 0), col(i, 1)));
  if(wash > 0){ ctx.fillStyle = `rgba(120,255,230,${(0.15 * wash * (0.7 + 0.3 * Math.sin(frame * 0.1))).toFixed(2)})`; ctx.fillRect(M.x - 6, M.y - 6, M.w + 12, M.h + 12); }
}
// THE CORAL: one drawing, the mural's and the world's (the owner's: "the coral needs to look exactly like the coral
// strand from the Mural, they have to be identifiably the same thing"). [dx, dy, lit] from its middle: a stem, a
// branch up each side, a short twig, their tips lit. The mural carves it at 1; the world draws it at 2 (drawCoral)
const MURAL_CORAL = [[0, -1, 0], [0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 3, 0], [-1, 0, 0], [-2, -1, 0], [-3, -2, 1], [1, -1, 0], [2, -2, 0], [3, -3, 1],
  [-1, -3, 0], [-1, -4, 1], [0, -2, 0]];
function drawCoral(x, y, s = 2){                             // the coral itself, in the world: x its middle, y its foot; the mural's
  const [c, h] = MURAL_INGR[1], top = y - 8 * s, X = dx => x + dx * s - (s >> 1), Y = dy => top + (dy + 4) * s;   // drawing at s
  ctx.fillStyle = '#2a0c08'; for(const [dx, dy] of MURAL_CORAL) ctx.fillRect(X(dx) - 1, Y(dy) - 1, s + 2, s + 2);   // ink round it
  for(const [dx, dy, k] of MURAL_CORAL){ ctx.fillStyle = k ? h : c; ctx.fillRect(X(dx), Y(dy), s, s); }
  ctx.fillStyle = mixHex(c, '#2a0c08', 0.45); for(const [dx, dy] of MURAL_CORAL) if(dy >= 2) ctx.fillRect(X(dx), Y(dy) + s - 1, s, 1);   // shade at its foot
}
// THE KELP: one drawing, the mural's and the world's (the owner's: the kelp he picks up must match its picture on the
// mural), as the coral is. [dx, dy, lit] from its middle: one long wavy strand, a leaf off each side, its tip lit.
// The mural carves it at 1; the world draws it at 2 (drawKelpStrand)
const MURAL_KELP = (() => { const p = []; for(let i = 0; i < 10; i++) p.push([Math.round(Math.sin(i * 0.8) * 1.5), 4 - i, i > 7 ? 1 : 0]);
  p.push([2, 0, 0], [-2, -3, 0]); return p; })();
function drawKelpStrand(x, y, s = 2, lit = 0){                // the kelp itself, in the world: x its middle, y its foot; lit: all of it bright
  const [c, h] = MURAL_INGR[2], X = dx => x + dx * s - (s >> 1), Y = dy => y - (5 - dy) * s;
  ctx.fillStyle = '#04140a'; for(const [dx, dy] of MURAL_KELP) ctx.fillRect(X(dx) - 1, Y(dy) - 1, s + 2, s + 2);   // ink round it
  for(const [dx, dy, k] of MURAL_KELP){ ctx.fillStyle = k || lit ? h : c; ctx.fillRect(X(dx), Y(dy), s, s); }
  if(!lit){ ctx.fillStyle = mixHex(c, '#04140a', 0.45); for(const [dx, dy] of MURAL_KELP) if(dy >= 3) ctx.fillRect(X(dx), Y(dy) + s - 1, s, 1); }   // shade at its foot
}
// THE PEARL: one drawing, the mural's and the world's (the owner's: "the pearl must visually match the graphic (and
// colour) on the mural... the biggest ingredient"), as the coral and the kelp are. [dx, dy, lit] from its middle: big
// and round, its shine up on the left. The mural carves it at 1; the world draws it bigger (drawPearlIngr)
const MURAL_PEARL = (() => { const p = [], lit = (dx, dy) => (dy === -2 && (dx === -1 || dx === 0)) || (dy === -1 && dx === -2);
  for(let dy = -3; dy <= 3; dy++) for(let dx = -3; dx <= 3; dx++){ const inA = dx >= -2 && dx <= 2, inB = dy >= -2 && dy <= 2;
    if((inA && dy >= -3 && dy <= 3) || (inB && dx >= -3 && dx <= 3)) p.push([dx, dy, lit(dx, dy) ? 1 : 0]); }
  return p; })();
function drawPearlIngr(x, y, s = 3, a = 1){                    // the pearl itself, in the world: x, y its middle; s its cells' size; a: how much of it shows
  const [c, h] = MURAL_INGR[3];
  if(s >= 1.3){ ctx.globalAlpha = a; drawPearlSheen(x, y, Math.round(7 * s)); ctx.globalAlpha = 1; return; }
  const X = dx => Math.round(x + dx * s - s / 2), Y = dy => Math.round(y + dy * s - s / 2);
  ctx.globalAlpha = a; ctx.fillStyle = '#140a24'; for(const [dx, dy] of MURAL_PEARL) ctx.fillRect(X(dx) - 1, Y(dy) - 1, s + 2, s + 2);   // ink round it
  for(const [dx, dy, k] of MURAL_PEARL){ ctx.fillStyle = k ? h : c; ctx.fillRect(X(dx), Y(dy), s, s); }
  ctx.fillStyle = mixHex(c, '#140a24', 0.4); for(const [dx, dy] of MURAL_PEARL) if(dy >= 2 || (dx >= 2 && dy >= 1)) ctx.fillRect(X(dx), Y(dy) + s - 1, s, 1);   // its underside
  ctx.globalAlpha = 1;
}
// big enough to shade (the owner's, 2026-12-14: "more interesting and pearlescent"; then "at least 2 x too big": 11
// pixels across in the world, not 21): the mural's silhouette, sampled onto n by n pixels (its 7 by 7 cells, the
// cut corners kept), inked round, filled pixel by pixel. Its violet lit from the upper left, in steps (pixel art),
// from a deep violet on its dark side up to milk at the top; in its middle tones a nacre of pink, aqua and gold
// drifting slowly round it; the sea's cool light caught on its dark rim; the mural's shine, white
const PEARL_RAMP = [[50, 24, 100], [96, 56, 184], [150, 108, 240], [196, 160, 255], [228, 210, 255], [248, 242, 255]];
const PEARL_TINT = [[255, 150, 214], [130, 236, 255], [255, 226, 150]];
const PEARL_CELL = (() => { const m = {}; for(const [dx, dy, k] of MURAL_PEARL) m[(dx + 3) + ',' + (dy + 3)] = k ? 2 : 1; return m; })();
function drawPearlSheen(x, y, n){
  const x0 = Math.round(x - n / 2), y0 = Math.round(y - n / 2), t = frame * 0.02, top = PEARL_RAMP.length - 1;
  const cell = (i, j) => (i < 0 || j < 0 || i >= n || j >= n) ? 0 : PEARL_CELL[Math.floor((i + 0.5) * 7 / n) + ',' + Math.floor((j + 0.5) * 7 / n)] || 0;
  ctx.fillStyle = '#140a24';                                                                     // ink round it
  for(let j = -1; j <= n; j++) for(let i = -1; i <= n; i++) if(!cell(i, j) && (cell(i - 1, j) || cell(i + 1, j) || cell(i, j - 1) || cell(i, j + 1))) ctx.fillRect(x0 + i, y0 + j, 1, 1);
  for(let j = 0; j < n; j++) for(let i = 0; i < n; i++){ const k = cell(i, j); if(!k) continue;
    const u = (i + 0.5 - n / 2) / (n / 2), v = (j + 0.5 - n / 2) / (n / 2), d = Math.min(1, Math.hypot(u, v));
    let r, g, b;
    if(k === 2 && d < 0.75){ r = 255; g = 252; b = 255; }                                          // the shine
    else { const lit = Math.max(0, Math.min(1, 0.52 - 0.34 * u - 0.38 * v - 0.3 * d * d)), q = Math.min(top - 1, Math.round(lit * top));   // stepped
      [r, g, b] = PEARL_RAMP[q];
      const mid = q >= 2 && q <= 4 ? 1 : q === 1 ? 0.4 : 0, ang = Math.atan2(v, u) * 1.5 + t + d * 2;   // the nacre: in the middle tones
      for(let c = 0; c < 3; c++){ const m = Math.max(0, Math.cos(ang - c * 2.1)) ** 2 * 0.42 * mid, T = PEARL_TINT[c]; r += (T[0] - r) * m; g += (T[1] - g) * m; b += (T[2] - b) * m; }
      if(d > 0.84 && u + v > 0.6){ const e = Math.min(1, (d - 0.84) / 0.16) * 0.4; r += (120 - r) * e; g += (210 - g) * e; b += (255 - b) * e; } }   // the sea's light on its dark rim
    ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`; ctx.fillRect(x0 + i, y0 + j, 1, 1); }
}
function drawMuralIcon(i, x, y, c, h){                 // i: 0 the conch .. 4 the flower, 5 cracked away (what combines them)
  const px1 = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
  const icons = [
    (x, y, c, h) => {                                                                   // a conch: pointed spire, wide body, flared lip
      ['...c...', '..chc..', '.chccc.', 'cccchcc', '.ccccch', '..chccc', '....cc.'].forEach((row, r) => {
        for(let k = 0; k < 7; k++) if(row[k] !== '.') px1(x - 3 + k, y - 3 + r, row[k] === 'h' ? h : c); }); },
    (x, y, c, h) => { for(const [dx, dy, k] of MURAL_CORAL) px1(x + dx, y + dy, k ? h : c); },   // coral: sharp branches (MURAL_CORAL)
    (x, y, c, h) => { for(const [dx, dy, k] of MURAL_KELP) px1(x + dx, y + dy, k ? h : c); },   // kelp: one long wavy strand (MURAL_KELP)
    (x, y, c, h) => {                                                                   // a pearl: big and round, with a shine
      for(const [dx, dy, k] of MURAL_PEARL) px1(x + dx, y + dy, k ? h : c); },                // (MURAL_PEARL)
    (x, y, c, h) => { ctx.fillStyle = c; ctx.fillRect(x - 2, y - 1, 5, 3); ctx.fillRect(x - 1, y - 2, 3, 5); px1(x, y, h); },      // a flower
    (x, y) => { ctx.fillStyle = MURAL_PAL ? MURAL_PAL.crack : '#3a3634'; ctx.fillRect(x - 3, y - 3, 7, 7); ctx.fillStyle = MURAL_PAL ? MURAL_PAL.chip : '#5a524c'; ctx.fillRect(x - 2, y - 1, 2, 1); ctx.fillRect(x + 1, y + 1, 2, 1); },   // cracked away: what combines them
  ];
  icons[i](x, y, c, h);
}

const MURAL_AREAS = ['shallows', 'reef', 'deeprun', 'wreck', 'city'];
function muralFound(i){ const F = loadProgress().extra.found; return !!(F && F[i]); }   // (kept in the save; the panels don't read it)
// lit on the panel: an earlier area's, and only those. One road (the order is fixed), so by this mural every area before
// it is done and none after it, whatever the save says. The save remembers every ingredient ever found, and nothing
// clears it: read here, a replay after reaching the Garden lit all five at the end of the Shallows (the owner's bug,
// 2026-12-16). before: how many areas come before this mural's (the Reef's: 1, the conch)
const muralLit = (i, before) => i < (before || 0);
function muralFind(i){ const X = loadProgress().extra; (X.found || (X.found = []))[i] = true; saveProgress(); }

// the end of an area: the timings, in frames from S.at (the new one) and S.hintAt (where next)
const MURAL_FLASH = 28, MURAL_HOLD = 76, MURAL_DRAIN = 50;
function muralEndCol(t, S){                                                    // (S.before: see muralLit)
  return (i, hi) => {
    if(i > 4) return 0;
    const c = MURAL_INGR[i][hi ? 1 : 0];
    if(i === S.light){ const s = t - S.at;                                       // found here: flashes in, and stays
      if(s < 0) return MURAL_STONE;
      return s < MURAL_FLASH && ((s >> 2) & 1) ? MURAL_STONE : c; }
    if(S.hint && S.hint.includes(i)){ const s = t - S.hintAt;                    // where next: flashes in (white-hot first),
      if(s < 0) return muralLit(i, S.before) ? c : MURAL_STONE;                  // holds, and drains back to stone
      if(s < MURAL_FLASH) return ((s >> 2) & 1) ? MURAL_STONE : (s < 8 ? '#fff4e0' : c);
      if(s < MURAL_HOLD) return c;
      return mixHex(c, MURAL_STONE, Math.min(1, (s - MURAL_HOLD) / MURAL_DRAIN)); }
    return muralLit(i, S.before) ? c : MURAL_STONE;                              // found before (or an earlier area's): lit; the rest: stone
  };
}
// where next is flaring: 0..1 (for a glow round each picture S.hint names)
function muralHintGlow(t, S){ const s = t - S.hintAt; if(s < 0 || s >= MURAL_HOLD + MURAL_DRAIN) return 0;
  return s < 8 ? 1 : s < MURAL_HOLD ? 0.5 + 0.15 * Math.sin(s * 0.2) : 0.5 * (1 - (s - MURAL_HOLD) / MURAL_DRAIN); }
// the pictures' places on the panel (as drawMuralPanel lays them out)
const MURAL_SPOTS = [[-26, -12], [0, -16], [26, -12], [-26, 12], [0, 18], [26, 12]];
function muralEndSound(t, S, pan){
  if(t === S.at){ SND.sfx('glint', 1, pan, 0.8); SND.sfx('chime', 1.2, 0, 0.6); }
  if(S.hint && t === S.hintAt){ SND.sfx('glint', 0.75, pan, 0.8); SND.sfx('chime', S.hint.length > 1 ? 0.8 : 0.9, pan, 0.5); }   // a lower note: not yet
  if(S.hint && t === S.hintAt + MURAL_HOLD) SND.sfx('hum', 0.5, pan, 0.35, 0.6);
}
function drawMuralPing(t){
  const sx = P.x + 5 - camX, sy = P.y + 8 - camY;
  for(const off of [0, 25, 50]){ const r = (t - off) * 2.2; if(r <= 0 || r > 260) continue;
    ctx.strokeStyle = `rgba(120,255,200,${Math.max(0, 1 - r / 260).toFixed(2)})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(Math.round(sx), Math.round(sy), r, 0, 7); ctx.stroke(); }
}
