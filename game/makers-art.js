// ═══ The makers' work, as drawn (HOMEBOUND 2) ═══
// Everything the makers left, in every area, speaks one visual language (DESIGN.md: the makers' technology is old,
// "beaten up and aged... intentional by design"): the dark stone of her doors; the pale cut stone of the spouts; teal
// light threaded through both; her glyph. Their pieces that a level builds with live here, so a later level draws a
// conduit or a plaque that is the Crags' own, not a copy of it. (Older pieces stay with their mechanics in
// game/kit.js: the alien door, a spout's mouth, the sockets, the well.)
//
//   drawMakersFrame(D, pal, ground)  posts and a lintel of cut stone round an alien door, her glyph on the lintel
//   drawMakersGlyph(x, y, a)         her glyph, as on her lintels: a column of seven lights
//   drawMakersGlyphSmall(x, y, a)    her glyph, small: a bell over three strands (beside a spout's mouth, a conduit's)
//   drawMakersPlaque(x, y, a, split) her glyph on a plaque of the spouts' stone, set in a wall (split: a corner gone)
//   drawMakersBlock(b, a)            a block (game/kit.js's newBlock) as theirs: her doors' dark stone, a cap and a plinth of
//                                    the spouts' pale stone, a teal inlay round its face, her glyph parted at its waist on a plaque (a: how lit)
//   drawMakersBlockLit(b, a)         its glyph and inlay again, through a level's dark, and a halo
//   makersPulse(x, wake)             a band of their light at x: dim asleep; woken, pulses running east
//   drawMakersConduit(c)             a conduit: panels of her doors' stone, a teal inlay, the spouts' collars, plaques;
//                                    aged (chips, stains, cracks, silt and dead weed, dead and flickering inlay)
//   drawMakersMouth(x, top, bot, g, wake)  a spout's carved mouth turned on its side, at a conduit's end, facing east

const MAKERS_TEAL = (a) => `rgba(120,255,230,${a.toFixed(2)})`;            // their light
const MAKERS_PALE = {ink: '#2a2630', lit: '#a29eac', face: '#7e7a88', shade: '#625e6c', chip: '#4a4652', deep: '#3a3640', worn: '#6a6674'};   // the spouts' cut stone
const MAKERS_DARK = {inner: '#0a141a', seam: '#050a0e', band: '#1a2a34', edge: '#2e5a66', chip: '#101a20', ring: '#121e26', dead: '#14262a'};   // her doors' stone
const MAKERS_STAIN = 'rgba(34,50,38,0.7)';
const MAKERS_GLYPH = [[0, 0], [-1, 1], [1, 1], [0, 2], [-1, 3], [1, 3], [0, 4]];   // her glyph, as on her lintels
const MAKERS_GLYPH_PARTED = [[0, 0], [-1, 1], [1, 1], [-1, 3], [1, 3], [0, 4]];   // the blocks': her glyph parted at its waist

function drawMakersGlyph(x, y, a, pts = MAKERS_GLYPH){ ctx.fillStyle = MAKERS_TEAL(a); for(const [dx, dy] of pts) ctx.fillRect(x + dx, y + dy, 1, 1); }
function drawMakersGlyphSmall(x, y, a){                         // a bell over three strands
  ctx.fillStyle = MAKERS_TEAL(a);
  ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x - 2, y + 1, 5, 1); for(const dx of [-2, 0, 2]) ctx.fillRect(x + dx, y + 2 + (dx & 1), 1, 2);
}

// the frame round an alien door (D: game/kit.js's door; pal: the area's stone, a shBand palette; ground: its foot):
// posts and a lintel of cut stone, banded, her glyph on the lintel breathing
function drawMakersFrame(D, pal, ground){
  const x0 = D.x - 6, top = D.y0 - 10;
  for(let y = top; y < ground; y++) for(const [px, w] of [[x0, 6], [D.x + D.w, 4]]) for(let i = 0; i < w; i++){
    const band = (y - top) % 8 === 0, e = i === 0 ? 0.25 : i === w - 1 ? -0.25 : 0;
    ctx.fillStyle = shBand(pal, 0.5 + e + (band ? -0.3 : 0) + (hash2(px + i, y) - 0.5) * 0.15); ctx.fillRect(px + i, y, 1, 1); }
  for(let i = 0; i < D.w + 12; i++) for(let j = 0; j < 10; j++){ const e = j === 0 ? 0.35 : j === 9 ? -0.3 : 0;
    ctx.fillStyle = shBand(pal, 0.45 + e + (hash2(x0 + i, top + j) - 0.5) * 0.15); ctx.fillRect(x0 + i, top + j, 1, 1); }
  drawMakersGlyph(D.x + D.w / 2, top + 3, frame % 120 < 60 ? 0.5 : 0.3);
}

function drawMakersPlaque(x, y, a, split){
  const S = MAKERS_PALE;
  for(let j = 0; j < 11; j++) for(let i = 0; i < 9; i++){ if(split && i + j * 0.4 > 7.5) continue;   // (split: its corner gone)
    const edge = i === 0 || j === 0 || i === 8 || j === 10;
    ctx.fillStyle = edge ? S.ink : i === 1 || j === 1 ? S.lit : hash2(x + i, y + j) < 0.12 ? S.chip : S.face; ctx.fillRect(x - 4 + i, y + j, 1, 1); }
  ctx.fillStyle = S.deep; ctx.fillRect(x - 3, y + 2, 7, 7);                                         // recessed
  ctx.fillStyle = MAKERS_TEAL(a);
  for(const [dx, dy] of MAKERS_GLYPH) if(!split || dx + dy < 3) ctx.fillRect(x + dx, y + 3 + dy, 1, 1);
  if(a > 0.3) visGlow(x, y + 5, 7, a * 0.35, JELLY_COL[1]);
}

function makersPulse(x, wake){
  const run = ((x - frame * 3.2) % 96 + 96) % 96, pulse = Math.max(0, 1 - run / 24);
  return 0.18 + wake * (0.3 + 0.5 * pulse);
}

// a conduit, its inside from x0 to x1 between top and bot (walls `wall` thick outside that), its floor band from
// floorX0 (where it runs on under a basin; x0 if not), collars every `ribs` px, a plaque every `plaqueEvery`th panel;
// wake 0-1 (asleep, woken); cracks [[x, from the floor?, length]]; broken: the collar (counted from 1) that's broken;
// split: the plaque's collar whose plaque is split and dead. Only the columns on screen are drawn
function drawMakersConduit(c){
  const {x0, x1, top, bot, wall, ribs, wake} = c, floorX0 = c.floorX0 === undefined ? x0 : c.floorX0, every = c.plaqueEvery || 3;
  const D = MAKERS_DARK, S = MAKERS_PALE, v0 = Math.max(floorX0, Math.floor(camX) - 4), v1 = Math.min(x1, camX + VW + 4);
  ctx.fillStyle = D.inner; ctx.fillRect(x0, top, x1 - x0, bot - top);                            // inside: dark, her doors' stone
  for(let x = v0; x < v1; x++){
    const k = x - x0, seam = k >= 0 && k % 16 === 0, chipT = hash2(x, 601) < 0.14, chipB = hash2(x, 611) < 0.1;
    if(seam){ ctx.fillStyle = D.seam; ctx.fillRect(x, top, 1, bot - top); }                   // its panels
    if(x >= x0){ ctx.fillStyle = chipT ? D.chip : D.band; ctx.fillRect(x, top - wall, 1, wall - (chipT ? 1 : 0));   // the roof, chipped
      if(!chipT){ ctx.fillStyle = D.edge; ctx.fillRect(x, top - 1, 1, 1); }
      if(hash2(x, 603) < 0.1){ const n = 2 + Math.floor(hash2(x, 604) * 12);                   // stains, weeping down from it
        ctx.fillStyle = MAKERS_STAIN; ctx.fillRect(x, top, 1, n); ctx.fillStyle = 'rgba(52,62,40,0.6)'; ctx.fillRect(x, top + n, 1, 1); } }
    ctx.fillStyle = chipB ? D.chip : D.band; ctx.fillRect(x, bot, 1, wall); if(!chipB){ ctx.fillStyle = D.edge; ctx.fillRect(x, bot, 1, 1); }   // the floor
    const seg = x >> 3, dead = hash2(seg, 602) < 0.3, flick = !dead && hash2(seg, 605) < 0.08;
    let g = makersPulse(x, wake); if(flick) g *= ((frame >> 2) + seg) % 5 < 2 ? 1 : 0.15;        // the teal thread: dead in stretches, one flickering
    ctx.fillStyle = dead ? D.dead : MAKERS_TEAL(g); if(x >= x0 && !chipT) ctx.fillRect(x, top - 3, 1, 1); if(!chipB) ctx.fillRect(x, bot + 2, 1, 1);
    if(x >= x0){ const sh = Math.max(0, Math.round(1.6 + 1.6 * Math.sin(x * 0.045) + hash2(x >> 2, 606) * 1.2 - 0.6));   // silt along its floor
      if(sh > 0){ ctx.fillStyle = '#1e2a2e'; ctx.fillRect(x, bot - sh, 1, sh); ctx.fillStyle = '#2c393c'; ctx.fillRect(x, bot - sh, 1, 1); }
      if(hash2(x, 607) < 0.03) for(let j = 0; j < 3 + Math.floor(hash2(x, 608) * 3); j++) plot(x + (j & 1), bot - sh - 1 - j, '#1a2418'); } }   // dead weed in it
  for(const [cx, up, n] of c.cracks || []){ if(cx < v0 - 6 || cx > v1 + 6) continue; let x = cx;   // cracks in its walls
    for(let j = 0; j < n; j++){ plot(x, up ? bot - 1 - j : top + j, '#03070a'); if(hash2(cx, j) < 0.45) x += hash2(j, cx) < 0.5 ? -1 : 1; } }
  for(let x = x0 + ribs, ci = 1; x < x1; x += ribs, ci++){ if(x < v0 - 6 || x > v1 + 6) continue;   // the collars: the spouts' pale cut stone
    const broken = ci === c.broken;                                                                   // (broken: its upper half gone, its band out)
    for(let y = top - wall - 2; y < bot + wall + 2; y++){ if(y >= top && y < bot) continue; if(broken && y < top && y < top - 2 + Math.floor(hash2(x, y) * 3)) continue;
      const chip = hash2(x + y, 609) < 0.12;
      ctx.fillStyle = S.ink; ctx.fillRect(x - 2, y, 1, 1); ctx.fillRect(x + 2, y, 1, 1);
      ctx.fillStyle = chip ? S.deep : y < top ? S.lit : S.face; ctx.fillRect(x - 1, y, 1, 1); ctx.fillStyle = S.shade; ctx.fillRect(x, y, 1, 1); ctx.fillStyle = chip ? S.chip : S.face; ctx.fillRect(x + 1, y, 1, 1); }
    if(hash2(ci, 610) < 0.6){ ctx.fillStyle = 'rgba(34,50,38,0.6)'; ctx.fillRect(x - 1, top - wall, 3, 1); ctx.fillRect(x + (ci & 1), top, 1, 3 + ci % 4); }   // stained
    const g = broken ? 0 : makersPulse(x, wake);
    if(!broken){ ctx.fillStyle = MAKERS_TEAL(Math.min(1, g + 0.15)); ctx.fillRect(x - 1, top - wall, 3, 1); ctx.fillRect(x - 1, bot + wall - 1, 3, 1); }   // a lit band in each
    ctx.fillStyle = D.ring; ctx.fillRect(x - 1, top, 3, bot - top);                                   // its ring, inside
    if(!broken){ ctx.fillStyle = `rgba(74,224,196,${(g * 0.5).toFixed(2)})`; ctx.fillRect(x, top, 1, bot - top); }
    if(ci % every === 1) drawMakersPlaque(x + 16, top + 6, ci === c.split ? 0.08 : 0.2 + g * 0.7, ci === c.split); }   // her glyph (one split, dead)
}

// a conduit's mouth: a spout's carved mouth on its side, facing east, its left edge at x; the hole in it dark, light
// down the hole (g), her glyph above and below it; chipped, cracked and stained; glowing as it wakes
function drawMakersMouth(x, top, bot, g, wake){
  const S = MAKERS_PALE, mx = x, my = top + 1, mh = bot - top - 2;
  for(let y = my; y < my + mh; y++) for(let i = 0; i < 7; i++){ const edge = y === my || y === my + mh - 1 || i === 0, hole = i >= 3 && y > my + 5 && y < my + mh - 6;
    if((y < my + 2 && i > 4) || (y > my + mh - 3 && i > 5)) continue;                             // (its corners chipped away)
    ctx.fillStyle = hole ? '#06080c' : edge ? S.ink : i === 1 ? (hash2(i, y) < 0.2 ? S.worn : S.lit) : hash2(i + 3, y) < 0.15 ? S.chip : y < my + mh / 2 ? S.face : S.shade; ctx.fillRect(mx + i, y, 1, 1); }
  for(let j = 0; j < 7; j++) plot(mx + 2 + (j > 3 ? 1 : 0), my + 2 + j, S.ink);                    // a crack down it
  ctx.fillStyle = MAKERS_STAIN; ctx.fillRect(mx + 1, my + mh - 6, 2, 5);                           // stained at its foot
  ctx.fillStyle = MAKERS_TEAL(g); ctx.fillRect(mx + 4, my + 6, 1, mh - 12);                        // light down in the hole
  drawMakersGlyphSmall(mx + 4, my + 1, g); drawMakersGlyphSmall(mx + 4, my + mh - 5, g);
  if(wake > 0) visGlow(mx + 5, my + mh / 2, 10 + 6 * wake, 0.25 * wake, JELLY_COL[1]);
}

// a block as the makers cut it (game/kit.js's newBlock, w x h, 20 square): her doors' dark stone, panelled; a cap and a
// plinth of the spouts' pale cut stone (the well mouth's standing stones'); a teal inlay round its face; her glyph on a
// plaque in its middle. Old: chipped at its corners, stained from the cap, a crack. Sinking (b.sink, the kit's), it goes
// down into the floor and comes up again at home, as the kit's blocks do. a: how lit its light is (0-1)
function makersBlockCut(b){ if(!b.sink) return 0; const s = b.sink < BLOCK_SINK ? b.sink / BLOCK_SINK : 2 - b.sink / BLOCK_SINK; return Math.round(b.h * s); }
function drawMakersBlock(b, a){
  const S = MAKERS_PALE, D = MAKERS_DARK, x = Math.round(b.x), y = Math.round(b.y), w = b.w, h = b.h, cut = makersBlockCut(b), sx = b.start.x, sy = b.start.y;
  if(cut >= h) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y + cut, w, h - cut); ctx.clip(); ctx.translate(x, y + cut);   // (sinking: its top part, lower)
  for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){
    if((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;                              // its corners worn off
    if(hash2(sx + i, j + sy) < 0.06 && (i < 2 || i > w - 3) && (j < 2 || j > h - 3)) continue;     // chipped
    const cap = j < 3, plinth = j > h - 4, edge = i === 0 || i === w - 1 || j === 0 || j === h - 1, n = hash2(sx * 7 + i, j * 3 + sy);
    let c;
    if(cap) c = edge ? S.ink : j === 1 ? (n < 0.15 ? S.worn : S.lit) : S.shade;                    // the cap
    else if(plinth) c = edge ? S.ink : j === h - 3 ? S.face : n < 0.12 ? S.chip : S.shade;          // the plinth
    else c = edge ? D.seam : i === 1 ? '#22323c' : i === w - 2 ? D.seam : n < 0.05 ? D.chip : n > 0.93 ? D.ring : D.inner;   // her doors' stone
    ctx.fillStyle = c; ctx.fillRect(i, j, 1, 1); }
  ctx.fillStyle = D.seam; ctx.fillRect(3, 3, 1, h - 6); ctx.fillRect(w - 4, 3, 1, h - 6);          // its panels' seams
  ctx.fillStyle = MAKERS_STAIN; for(let i = 2; i < w - 2; i++) if(hash2(sx + i, 77) < 0.18) ctx.fillRect(i, 3, 1, 1 + Math.floor(hash2(i, sy) * 4));   // weeping from the cap
  ctx.fillStyle = MAKERS_TEAL(0.12 + 0.35 * a); ctx.fillRect(2, 4, 1, h - 8); ctx.fillRect(w - 3, 4, 1, h - 8);   // the inlay down its sides
  const px = Math.floor(w / 2), py = 5;                                                             // the plaque, her glyph
  ctx.fillStyle = S.ink; ctx.fillRect(px - 3, py - 1, 7, 9); ctx.fillStyle = S.face; ctx.fillRect(px - 2, py - 1, 5, 1); ctx.fillStyle = S.deep; ctx.fillRect(px - 2, py, 5, 7);
  drawMakersGlyph(px, py + 1, 0.25 + 0.7 * a, MAKERS_GLYPH_PARTED);
  ctx.fillStyle = D.seam; let cx = 4 + (sx % 3); for(let j = 4; j < h - 4; j++){ if(cx < px - 3 || cx > px + 3) ctx.fillRect(cx, j, 1, 1); if(hash2(sx, j) < 0.3) cx += hash2(j, sy) < 0.5 ? -1 : 1; cx = Math.max(3, Math.min(w - 4, cx)); }   // a crack
  ctx.restore();
}
function drawMakersBlockLit(b, a){
  const x = Math.round(b.x), y = Math.round(b.y), cut = makersBlockCut(b); if(cut > b.h - 12) return;
  const px = x + Math.floor(b.w / 2), py = y + cut + 6;
  drawMakersGlyph(px, py, 0.25 + 0.6 * a, MAKERS_GLYPH_PARTED);
  ctx.fillStyle = MAKERS_TEAL(0.06 + 0.2 * a); ctx.fillRect(x + 2, y + cut + 4, 1, b.h - cut - 8); ctx.fillRect(x + b.w - 3, y + cut + 4, 1, b.h - cut - 8);
  visGlow(px, py + 2, 6 + 3 * a, 0.12 + 0.25 * a, JELLY_COL[1]);
}
// THE MAKERS' LIFT, as the Coral built it first (game/reef2-art.js) and the lost city uses it again, exactly: the
// well's shaft sunk in the back wall over the travel (top: the upper floor; bot: the lower), rings of light in it; two
// standing stones framing it, the west under the lip, the east capped; the plate, her doors' stone rimmed in the spouts'
// pale stone, her glyph in it; under it, when it's up, a braided column of her light. F: {x, w, h, y, lo, flip}; c: how
// awake it is (0-1); up(y): how lit a thing at height y is. shaft: {img}, a cache the level keeps. The Coral's upper
// floor is west of it; F.flip mirrors the stones and the stop for one whose upper floor is east (the lost city's)
function makersLiftRows(top, bot){ const r = []; for(let y = top + 6; y < bot - 2; y += 14) r.push(y); return r; }
function makersLiftPost(x, top, bot, cap, up, c){
  const P0 = MAKERS_PALE;
  ctx.fillStyle = P0.shade; ctx.fillRect(x - 1, bot - 3, 8, 3); ctx.fillStyle = P0.lit; ctx.fillRect(x - 1, bot - 3, 8, 1);   // the plinth
  for(let j = top; j < bot - 3; j++){ ctx.fillStyle = '#0c1218'; ctx.fillRect(x, j, 6, 1);
    ctx.fillStyle = '#22323c'; ctx.fillRect(x + 1, j, 1, 1);                                          // lit down its left side
    if(hash2(x + 3, j) < 0.08){ ctx.fillStyle = '#26302e'; ctx.fillRect(x + 3, j, 1, 1); } }          // stains
  for(let j = bot - 9; j > top + 3; j -= 6){ ctx.fillStyle = MAKERS_TEAL(up(j)); ctx.fillRect(x + 2, j, 3, 1); ctx.fillStyle = '#1c3a40'; ctx.fillRect(x + 2, j + 1, 3, 1); }
  if(cap){ ctx.fillStyle = P0.worn; ctx.fillRect(x - 1, top - 2, 8, 2); ctx.fillStyle = P0.lit; ctx.fillRect(x, top - 3, 6, 1); ctx.fillRect(x - 1, top - 2, 3, 1);
    ctx.fillStyle = MAKERS_TEAL(0.3 + 0.6 * c); ctx.fillRect(x + 2, top + 1, 2, 2); }                // her glyph's bell, lit
  else { ctx.fillStyle = P0.worn; ctx.fillRect(x - 1, top, 8, 2); ctx.fillStyle = P0.ink; ctx.fillRect(x - 1, top + 2, 8, 1); }   // a capital under the lip
}
function drawMakersLift(F, top, bot, c, up, shaft, rows){ const y = Math.round(F.y), P0 = MAKERS_PALE;
  if(!shaft.img) shaft.img = makersShaftImg(F.w, bot - top, false);
  ctx.drawImage(shaft.img, F.x, top);                                                              // the well's shaft
  for(const ry of rows){ ctx.fillStyle = MAKERS_TEAL(up(ry)); ctx.fillRect(F.x + 2, ry, F.w - 4, 1); }   // its rings
  ctx.fillStyle = P0.shade; ctx.fillRect(F.x + F.w / 2 - 6, bot - 1, 12, 1);                        // the socket in its floor
  ctx.fillStyle = MAKERS_TEAL(0.2 + 0.7 * c); ctx.fillRect(F.x + F.w / 2 - 2, bot - 1, 4, 1);
  if(y < F.lo - 1){ const b0 = y + F.h, mid = F.x + F.w / 2;                                        // her light, carrying it
    for(let yy = b0; yy < bot - 1; yy++){ const u = (yy - b0) / Math.max(1, bot - 1 - b0);
      ctx.fillStyle = `rgba(74,224,196,${(0.22 + 0.1 * Math.sin(yy * 0.3 - frame * 0.4)).toFixed(2)})`; ctx.fillRect(mid - 4, yy, 8, 1);
      for(const k of [0, 1, 2]){ const sx = Math.round(mid + Math.sin(yy * 0.18 + frame * 0.12 + k * 2.1) * 3);   // its braided strands
        ctx.fillStyle = MAKERS_TEAL(0.5 + 0.3 * Math.sin(yy * 0.5 + k - frame * 0.3) * (1 - u * 0.3)); ctx.fillRect(sx, yy, 1, 1); } }
    if(frame % 6 === 0) burst(mid - 2 + Math.random() * 4, bot - 4 - Math.random() * (bot - b0 - 4), '#7affe6', 1); }
  const fl = !!F.flip;
  makersLiftPost(fl ? F.x + F.w : F.x - 6, top + 8, bot, false, up, c);                            // the stone under the lip, carrying its end
  makersLiftPost(fl ? F.x - 6 : F.x + F.w, top - 10, bot, true, up, c);                            // the far stone, capped
  for(let i = 0; i < F.w; i++) for(let j = 0; j < F.h; j++){                                       // the plate
    const end = i < 2 || i >= F.w - 2, n = hash2(F.x + i, j + 40);
    ctx.fillStyle = j === 0 ? (end ? P0.lit : n < 0.15 ? P0.worn : P0.face) : j === 1 ? (end ? P0.face : P0.shade) : j === F.h - 1 ? P0.ink
      : end ? (j === 2 ? P0.shade : P0.deep) : n < 0.06 ? MAKERS_DARK.chip : '#0c1218';
    ctx.fillRect(F.x + i, y + j, 1, 1); }
  ctx.fillStyle = MAKERS_TEAL(0.2 + 0.6 * c); ctx.fillRect(F.x + 3, y + 3, F.w / 2 - 7, 1); ctx.fillRect(F.x + F.w / 2 + 4, y + 3, F.w / 2 - 7, 1);   // its inlay
  drawMakersGlyphSmall(F.x + F.w / 2, y + 1, 0.3 + 0.7 * c);
  ctx.fillStyle = P0.face; ctx.fillRect(F.x + F.w / 2 - 3, y + F.h, 6, 1); ctx.fillStyle = P0.ink; ctx.fillRect(F.x + F.w / 2 - 2, y + F.h + 1, 4, 1);   // where her light meets it
  const sx = fl ? F.x + F.w - 2 : F.x; ctx.fillStyle = P0.shade; ctx.fillRect(sx, y - 2, 2, 2); ctx.fillStyle = P0.lit; ctx.fillRect(sx, y - 2, 2, 1);   // the stop
}
function drawMakersLiftLit(F, top, bot, c, up, rows){ const mid = F.x + F.w / 2;                 // through the dark: halos
  visGlow(mid, F.y + 3, 10, 0.12 + 0.3 * c, JELLY_COL[1]);
  if(F.y < F.lo - 1) for(let yy = F.y + 16; yy < bot; yy += 16) visGlow(mid, yy, 8, 0.22, JELLY_COL[1]);
  visGlow(mid, bot - 1, 6, 0.08 + 0.25 * c, JELLY_COL[1]);
  for(const ry of rows){ const u = up(ry); if(u > 0.4) visGlow(mid, ry, 12, 0.18 * u, JELLY_COL[1]); }   // the rings as they wake
  visGlow(F.flip ? F.x - 3 : F.x + F.w + 3, top - 8, 5, 0.08 + 0.2 * c, JELLY_COL[1]); }
