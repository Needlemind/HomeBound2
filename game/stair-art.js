// ═══ THE STAIR, how it looks (DESIGN.md section 9; play: game/stair.js) ═══
// The owner's: "nothing but a white stair with gold trim. No honey light. Not set dressing. Just a pulsing golden
// light inviting him to walk up carrying Jelly." So: white, and the stair in the game's pixels, crisp (not the
// Garden's soft lens): each step's edge a line of gold, its riser a shade of ivory, a gold line along its underside;
// it floats in the white. At its top the light, a golden glow that breathes, seen from the foot as a warmth at the
// screen's top right. The watchers (vast jellies, their final form) come as he climbs: drawn smooth, faded almost into
// the white, edged in gold, a light in each that turns to him. The bath: a white plinth, glass sides, teal water, the
// egg with its crack in gold. Her, risen: teal, lined in gold. The small jellies: their own colours.

const ST_ART = {stair: null};
let ST_GOLD = null, ST_HERO = null;                                  // his sprites: as he is; and his helmet golden (the rising)
// the watchers: where each is at the bath (screen, as the camera frames it there), its size; they drift with the
// camera a little (ST_WK), so as he climbs they come in round where he's going
const ST_WATCHERS = [[56, 70, 40], [268, 60, 46], [112, 26, 34], [214, 18, 38], [18, 140, 30], [304, 128, 34], [162, -8, 52]];
const ST_WK = {x: 0.1, y: 0.06};
const ST_BATH_CAM = () => ({x: stBathMid() - VW / 2, y: ST_FT - VH * 0.66});

// ── the bake: the stair, the landing, the top floor; him (and him golden) ──
function stBake(){
  const cv = document.createElement('canvas'); cv.width = ST_W; cv.height = ST_H; const g = cv.getContext('2d');
  const put = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const GOLD = '#d4aa52', GOLD_D = '#b88a34', TOP = '#ffffff', BODY = '#f8f6f1', BODY2 = '#f1ede4', RISER = '#e9e3d6', UNDER = '#e6dfd0';
  const under = x => Math.round(x < ST_X0 ? ST_F0 + 18 : x >= ST_X1 ? ST_FT + 18 : ST_F0 + 18 - (x - ST_X0) * ST_RS / ST_TR);   // its underside: level, then the slope
  for(let x = 0; x < ST_W; x++){
    const top = stFloor(x), bot = under(x);
    put(x, top, GOLD); put(x, top + 1, TOP);                                         // each step's edge, gold; the tread's lip white
    for(let y = top + 2; y < bot - 3; y++) put(x, y, BAYER[(y & 3) * 4 + (x & 3)] > 0.82 ? BODY2 : BODY);
    put(x, bot - 3, UNDER); put(x, bot - 2, GOLD_D); put(x, bot - 1, UNDER); put(x, bot, GOLD);   // its underside: an inlay, and gold
  }
  for(let k = 0; k < ST_N; k++){ const x = ST_X0 + k * ST_TR, y0 = stFloor(x), y1 = k ? stFloor(x - 1) : ST_F0;   // each riser: ivory, its nose gold
    for(let y = y0 + 1; y <= y1; y++){ put(x, y, RISER); put(x + 1, y, '#f0ebe0'); }
    put(x, y0, GOLD_D); put(x, y0 + 1, GOLD); }
  // the landing out of the white: it begins in nothing (its far end fades)
  g.globalCompositeOperation = 'destination-out';
  const q = g.createLinearGradient(0, 0, 150, 0); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, ST_F0 - 4, 150, 40);
  const r = g.createLinearGradient(ST_W - 40, 0, ST_W, 0); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = r; g.fillRect(ST_W - 40, ST_FT - 4, 40, 40);
  g.globalCompositeOperation = 'source-over';
  ST_ART.stair = cv;
  ST_HERO = buildHeroSprites();
  { const keep = {...HERO_PAL}, G = {2: mixHex('#143656', '#c89030', 0.3), 3: '#c89030', 4: '#f2cc6a', x: '#ffe7a8', w: '#fffaf0'};   // the helmet only: its shell gold, its glass kept dark; his suit as it is
    for(const k in G) HERO_PAL[k] = G[k];
    ST_GOLD = buildHeroSprites(); Object.assign(HERO_PAL, keep); }
}

// ── the background: white, the light, the watchers ──
function drawSTBack(L, cx, cy){
  const q = ctx.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, '#fdfcf9'); q.addColorStop(1, '#f6f3ec'); ctx.fillStyle = q; ctx.fillRect(0, 0, VW, VH);
  stDrawLight(L, cx, cy);
  stDrawWatchers(L, cx, cy);
}
// the golden light: over the bath; seen from far below as a warmth at the screen's edge. Breathing; dim in the
// stillness; at the Gold theme, full
function stLightK(L){ const B = L.bath; if(!B) return 1; const t = B.t, T = ST_T.bath;
  if(t < T.drain[0]) return 1; if(t < T.gold) return Math.max(0.25, 1 - (t - T.drain[0]) / (T.still - T.drain[0]) * 0.75); return Math.min(1.8, 0.25 + (t - T.gold) / 60); }
function stDrawLight(L, cx, cy){
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  const k = stLightK(L), pulse = 0.78 + 0.22 * Math.sin(frame * 0.045), x = Math.max(-30, Math.min(VW + 30, ST_LIGHT.x - cx)), y = Math.max(-30, Math.min(VH + 30, ST_LIGHT.y - cy));
  const R = 150 + 30 * pulse * k;
  let g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(255,214,120,${(0.5 * pulse * Math.min(1, k)).toFixed(3)})`); g.addColorStop(0.3, `rgba(255,222,150,${(0.22 * pulse * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,230,170,0)');
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
  const ox = ST_LIGHT.x - cx, oy = ST_LIGHT.y - cy;                                                  // its heart, when in sight
  if(ox > -20 && ox < VW + 20 && oy > -20 && oy < VH + 20){ const r = 9 + 3 * pulse;
    g = ctx.createRadialGradient(ox, oy, 0, ox, oy, r); g.addColorStop(0, `rgba(255,252,236,${Math.min(1, 0.95 * k).toFixed(3)})`); g.addColorStop(0.5, `rgba(255,220,140,${(0.6 * Math.min(1, k)).toFixed(3)})`); g.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g; ctx.fillRect(ox - r, oy - r, r * 2, r * 2); }
  ctx.imageSmoothingEnabled = sm;
}
// the watchers: vast jellies, almost the white itself, edged in gold; each come in slowly as he passes its mark; a
// light in each, turning to him
function stDrawWatchers(L, cx, cy){
  const C = ST_BATH_CAM(), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  const hx = P.x + 5 - cx, hy = P.y + 8 - cy, glow = L.bath && L.bath.t >= ST_T.bath.gold ? Math.min(1, (L.bath.t - ST_T.bath.gold) / 90) : 0;
  ST_WATCHERS.forEach(([sx, sy, s], i) => { const at = L.watch[i]; if(at < 0) return;
    const a = Math.min(1, (L.t - at) / 150) * (0.9 + 0.1 * glow);
    const x = sx + (C.x - cx) * ST_WK.x + Math.sin(frame * 0.006 + i * 2) * 4, y = sy + (C.y - cy) * ST_WK.y + Math.sin(frame * 0.009 + i) * 3;
    stWatcher(x, y, s, a, hx, hy, i, glow); });
  ctx.imageSmoothingEnabled = sm;
}
function stWatcher(x, y, s, a, hx, hy, i, glow){
  const breathe = 1 + 0.04 * Math.sin(frame * 0.02 + i * 1.3), w = s * breathe, h = s * 0.52 / breathe, rim = y + h * 0.15;
  ctx.save(); ctx.globalAlpha = a;
  // its tentacles: long, slow, gold-edged threads, fading down
  for(let k = 0; k < 7; k++){ const bx = x + (k - 3) * w * 0.12, len = s * (1.3 + 0.35 * Math.sin(k * 2.1 + i));
    const grd = ctx.createLinearGradient(0, rim, 0, rim + len); grd.addColorStop(0, 'rgba(206,164,74,0.55)'); grd.addColorStop(1, 'rgba(206,164,74,0)');
    ctx.strokeStyle = grd; ctx.lineWidth = k % 3 === 1 ? 1 : 0.6; ctx.beginPath(); ctx.moveTo(bx, rim);
    for(let j = 1; j <= 6; j++){ const u = j / 6; ctx.lineTo(bx + Math.sin(frame * 0.012 + j * 0.8 + k + i) * 4 * u + (k - 3) * u * 2, rim + len * u); }
    ctx.stroke(); }
  // its bell: almost the white, a little warmer at its crown; gold along its edge and its rim
  ctx.beginPath(); ctx.ellipse(x, rim, w / 2, h, 0, Math.PI, 0); ctx.closePath();
  const bg = ctx.createLinearGradient(0, rim - h, 0, rim); bg.addColorStop(0, 'rgba(255,252,244,0.9)'); bg.addColorStop(1, 'rgba(246,240,228,0.75)');
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = `rgba(208,166,76,${(0.8 + 0.2 * glow).toFixed(2)})`; ctx.lineWidth = 1; ctx.stroke();
  for(let k = 1; k < 5; k++){ const u = k / 5 - 0.5; ctx.strokeStyle = 'rgba(214,180,100,0.28)'; ctx.lineWidth = 0.6;   // its ribs
    ctx.beginPath(); ctx.moveTo(x + u * w * 0.3, rim - h * 0.92); ctx.quadraticCurveTo(x + u * w * 0.85, rim - h * 0.4, x + u * w, rim); ctx.stroke(); }
  // the frilled rim
  ctx.strokeStyle = 'rgba(200,156,64,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath();
  for(let k = 0; k <= 16; k++){ const u = k / 16, px0 = x - w / 2 + w * u; ctx.lineTo(px0, rim + 1.2 + Math.sin(u * 20 + frame * 0.05 + i) * 0.8); } ctx.stroke();
  // the light in it, turned to him (they watch)
  const dx = hx - x, dy = hy - (rim - h * 0.45), d = Math.hypot(dx, dy) || 1, lx = x + dx / d * w * 0.16, ly = rim - h * 0.45 + dy / d * h * 0.18, r = s * 0.16 * (1 + glow * 0.6);
  const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, r); lg.addColorStop(0, `rgba(255,236,180,${(0.85).toFixed(2)})`); lg.addColorStop(0.4, `rgba(240,196,100,${(0.45 + 0.3 * glow).toFixed(2)})`); lg.addColorStop(1, 'rgba(240,196,100,0)');
  ctx.fillStyle = lg; ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
  ctx.restore();
}

// ── the stair (his plane), crisp ──
function drawSTStair(cx, cy){ ctx.drawImage(ST_ART.stair, cx, cy, VW, VH, 0, 0, VW, VH); }

// ── the bath, back and front ──
function stBathBack(L){
  const B = ST_BATH, x = B.x, fl = stBathFloor(), top = fl - B.h, sur = stWater() + Math.round(Math.sin(frame * 0.05) * 0.5);
  ctx.fillStyle = '#fbf9f4'; ctx.fillRect(x - 2, fl, B.w + 4, B.base); ctx.fillStyle = '#d4aa52'; ctx.fillRect(x - 2, fl, B.w + 4, 1); ctx.fillRect(x - 2, ST_FT - 1, B.w + 4, 1);   // the plinth
  ctx.fillStyle = 'rgba(214,240,236,0.35)'; ctx.fillRect(x + 2, top, B.w - 4, fl - top);                           // the back glass
  const q = ctx.createLinearGradient(0, sur, 0, fl); q.addColorStop(0, '#6ad8c8'); q.addColorStop(1, '#2a9a90');      // the water, teal
  ctx.fillStyle = q; ctx.fillRect(x + 2, sur, B.w - 4, fl - sur);
  for(let i = 0; i < 6; i++){ const gx = x + 6 + ((i * 13 + frame * 0.1) % (B.w - 12)); ctx.fillStyle = 'rgba(200,250,240,0.25)'; ctx.fillRect(Math.round(gx), sur + 4 + (i * 7) % (fl - sur - 6), 1, 3); }   // its light in it
  // the egg, on the bottom: the mural's cracked sixth, its crack in gold; hatched, its shell open
  const ex = x + B.w - 16, hatched = L.bath && L.bath.t >= ST_T.bath.hatch;
  if(!hatched) drawEgg(ex, fl);                                                                                       // its crack is drawn over the water, in stBathFront
  else { ctx.fillStyle = 'rgba(200,250,240,0.85)'; ctx.fillRect(ex - 4, fl - 3, 3, 3); ctx.fillRect(ex + 2, fl - 3, 3, 3); ctx.fillStyle = '#e0b04a'; ctx.fillRect(ex - 2, fl - 3, 1, 1); ctx.fillRect(ex + 2, fl - 3, 1, 1); }
}
function stBathFront(L){
  const B = ST_BATH, x = B.x, fl = stBathFloor(), top = fl - B.h, sur = stWater() + Math.round(Math.sin(frame * 0.05) * 0.5);
  ctx.fillStyle = 'rgba(42,170,158,0.38)'; ctx.fillRect(x + 2, sur, B.w - 4, fl - sur);                             // the water over what's in it
  if(!(L && L.bath && L.bath.t >= ST_T.bath.hatch)){                                                                // the egg's crack, in gold, bright through the water
    const ex = x + B.w - 16; ctx.fillStyle = '#ffd25a';
    for(const [dx, dy] of [[-3, -7], [-2, -6], [-1, -7], [0, -6], [0, -5], [1, -4], [2, -5], [3, -4]]) ctx.fillRect(ex + dx, fl + dy, 1, 1); }
  ctx.fillStyle = '#c8f6ee'; ctx.fillRect(x + 2, sur, B.w - 4, 1);                                                  // its surface
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 2, top, B.w - 4, fl - top);                            // the front glass
  for(const gx of [x, x + B.w - 2]){ ctx.fillStyle = '#dff4f2'; ctx.fillRect(gx, top, 2, fl - top); ctx.fillStyle = '#ffffff'; ctx.fillRect(gx, top, 1, fl - top); }   // its sides
  ctx.fillStyle = '#d4aa52'; ctx.fillRect(x - 1, top - 1, 4, 1); ctx.fillRect(x + B.w - 3, top - 1, 4, 1);                 // gold on their tops
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; for(let i = 0; i < 10; i++) ctx.fillRect(x + 10 + i, top + 4 + i, 1, 1);   // a glint
}

// ── a jelly, alive: her risen, and the small ones. cols [light, mid, deep]; rim: its edge (hers gold) ──
function stJelly(cx, top, w, h, cols, rim, t, tend){
  cx = Math.round(cx); top = Math.round(top); const half = Math.floor(w / 2), pulse = Math.sin(t * 0.09), hh0 = h + (pulse > 0.3 ? 1 : 0);
  for(let k = -half + 1; k < half; k += 2){ const len = tend + ((k + half) % 3);
    for(let j = 1; j <= len; j++) plot(cx + k + Math.round(Math.sin(t * 0.08 + j * 0.6 + k) * 0.7 * j / len), top + hh0 + j, j === len ? cols[0] : j > len - 2 ? cols[2] : cols[1]); }
  for(let dx = -half; dx <= half; dx++){ const u = dx / (half + 0.5), hh = Math.round(hh0 * Math.sqrt(Math.max(0, 1 - u * u))), x = cx + dx, y0 = top + hh0 - hh;
    plot(x, y0, cols[0]);
    for(let y = y0 + 1; y < top + hh0; y++) plot(x, y, (y - y0) < 2 ? cols[1] : BAYER[(y & 3) * 4 + (x & 3)] > 0.45 ? cols[2] : cols[1]);
    plot(x, top + hh0, rim); }
  plot(cx - 1, top + 1, '#ffffff');
}
// her, risen: from her black to her teal, lined in gold
function stDrawHerRisen(L, H){
  const T = ST_T.bath, t = L.bath.t, k = Math.max(0, Math.min(1, (t - T.colour[0]) / (T.colour[1] - T.colour[0]))), D = jellyDarkCols(5);
  const cols = [0, 1, 2].map(i => mixHex(D[i], JELLY_COL[i], k)), rim = mixHex('#5a606c', '#f2c24a', k);
  if(k > 0) visGlow(H.x, H.y + 3, 16, 0.35 * k * (0.8 + 0.2 * Math.sin(frame * 0.06)), '#7af0dc');
  stJelly(H.x, H.y - 2, 13, 6, cols, rim, k > 0 ? frame : 0, 9);
  if(k >= 1){ plot(Math.round(H.x) - 6, Math.round(H.y) + 4, '#f2c24a'); plot(Math.round(H.x) + 6, Math.round(H.y) + 4, '#f2c24a'); }
}

// ── the world: the bath behind, her in the water, him, the water over them ──
function stDrawHim(L, a, set){
  const pose = stPose(L), S = set || ST_HERO || HERO, im = S[pose + (P.dir > 0 ? 'R' : 'L')] || S['idle' + (P.dir > 0 ? 'R' : 'L')];
  if(a > 0){ ctx.globalAlpha = a; ctx.drawImage(im, Math.round(P.x) - (P.dir > 0 ? 7 : 8), Math.round(P.y + P.h - STAND_H) - 8); ctx.globalAlpha = 1; }
}
function stHimGold(L){ const B = L.bath; return B ? Math.max(0, Math.min(1, (B.t - ST_T.bath.colour[0]) / (ST_T.bath.colour[1] - ST_T.bath.colour[0]))) : 0; }
function stHerInWater(L){ const B = L.bath; return B && B.t >= ST_T.bath.drop[0] && B.t < ST_T.bath.rise[0]; }
function drawSTWorld(L){
  stBathBack(L);
  if(stHerInWater(L)){ const H = stHerAt(L); if(L.bath.t >= ST_T.bath.colour[0]) stDrawHerRisen(L, H); else drawHerHeld(H.x, H.y, 1, {floor: H.floor}); }
  if(L.ph !== 'in' || L.t >= ST_T.himIn[1]){ const gk = stHimGold(L); stDrawHim(L, 1); if(gk > 0) stDrawHim(L, gk, ST_GOLD); }
  for(const b of L.bubbles){ ctx.fillStyle = 'rgba(220,252,248,0.85)'; ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1); }
  stBathFront(L);
  stDrawDoor(L);
}
// the door from nowhere, east: a white doorway, gold-framed, light spilling from it
function stDrawDoor(L){
  const X = L.exit; if(!X) return; const a = Math.min(1, X.t / ST_T.exit.door), D = ST_DOOR, y = ST_FT - D.h;
  ctx.globalAlpha = a; visGlow(D.x + D.w / 2, y + D.h / 2, 40, 0.5, '#ffe7a8');
  ctx.fillStyle = '#fffdf6'; ctx.fillRect(D.x, y, D.w, D.h); ctx.fillStyle = '#d4aa52'; ctx.fillRect(D.x - 1, y - 1, D.w + 2, 1); ctx.fillRect(D.x - 1, y, 1, D.h); ctx.fillRect(D.x + D.w, y, 1, D.h);
  ctx.fillStyle = 'rgba(255,226,150,0.5)'; ctx.fillRect(D.x + 2, y + 2, D.w - 4, D.h - 2); ctx.globalAlpha = 1;
}
// in front: her in his arms (or under him, or lifted, or risen), the small jellies
function drawSTFront(L, cx, cy){
  ctx.save(); ctx.translate(-cx, -cy);
  const H = stHerAt(L), opening = L.ph === 'in' && L.t < ST_T.white[1];
  if(!stHerInWater(L) && !opening){ if(H.alive) stDrawHerRisen(L, H); else drawHerHeld(H.x, H.y, P.dir, {floor: H.floor}); }
  for(const k of L.kids){ visGlow(k.x, k.y + 2, 6, 0.25, k.col[1]); stJelly(k.x, k.y, k.i === 0 ? 7 : 5, k.i === 0 ? 4 : 3, k.col, k.col[0], frame + k.i * 9, k.i === 0 ? 5 : 4); }
  ctx.restore();
}
// over it all: the white he came out of; the white he goes into; Down's chevron; the air bar; the tally; the voice
function drawSTOverlay(L){
  const cx = camX, cy = camY, W = 'rgb(252,251,248)';
  if(L.ph === 'in' || L.t < ST_T.white[1]){ const [w0, w1] = ST_T.white, u = Math.max(0, Math.min(1, (L.t - w0) / (w1 - w0))), a = 1 - u * u * (3 - 2 * u);
    const [h0, h1] = ST_T.himIn, ha = Math.max(0, Math.min(1, (L.t - h0) / (h1 - h0)));
    if(a > 0){ ctx.globalAlpha = a; ctx.fillStyle = W; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
    ctx.save(); ctx.translate(-Math.round(cx), -Math.round(cy)); if(a > 0) stDrawHim(L, ha * a);
    const H = stHerAt(L); drawHerHeld(H.x, H.y, P.dir, {floor: H.floor}); ctx.restore(); }                        // (her black, first and throughout)
  if(L.atStop > ST_T.chevron && (frame >> 4) & 1){ const x = Math.round(stBathMid() - cx), y = Math.round(ST_FT - ST_BATH.h - 22 - cy);
    ctx.fillStyle = '#c9973a'; ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x - 1, y + 1, 3, 1); ctx.fillRect(x, y + 2, 1, 1);
    if(!TOUCH) px('DOWN', x - 7, y - 8, '#c9973a'); }
  const B = L.bath;
  if(B && B.t >= ST_T.bath.air){ const T = ST_T.bath, a = Math.min(1, (B.t - T.air) / 30) * (B.t < T.barOut[0] ? 1 : Math.max(0, 1 - (B.t - T.barOut[0]) / (T.barOut[1] - T.barOut[0])));
    if(a > 0){ ctx.globalAlpha = a; drawAirHUDBar({o2: L.o2, out: 0}); ctx.globalAlpha = 1; } }
  if(B && B.t >= ST_T.bath.gold) stDrawTally(L);
  if(L.white > 0){ ctx.globalAlpha = L.white; ctx.fillStyle = W; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
  drawHeaven();
}
// the tally: his eggs, going out one by one as their jellies rise (the bath's egg isn't on it)
function stDrawTally(L){
  const found = Math.min(stKidCount() - 1, eggsTaken()), gone = Math.max(0, L.kids.length - 1), left = Math.max(0, found - gone), T = ST_T.bath;
  const a = Math.min(1, (L.bath.t - T.gold) / 60) * (L.exit ? Math.max(0, 1 - L.exit.t / 60) : 1); if(a <= 0 || found <= 0) return;
  const x0 = PAUSE_BTN.x - 1 - EGGS_IN_GAME * 5, y = 2; ctx.globalAlpha = a;
  for(let i = 0; i < EGGS_IN_GAME; i++){ const x = x0 + i * 5, lit = i < left;
    ctx.fillStyle = lit ? '#3a9c8e' : 'rgba(16,58,58,0.35)'; ctx.fillRect(x + 1, y, 2, 1); ctx.fillRect(x, y + 1, 4, 3); ctx.fillRect(x + 1, y + 4, 2, 1);
    if(lit){ ctx.fillStyle = '#6ad0c0'; ctx.fillRect(x + 1, y + 1, 1, 1); } }
  ctx.globalAlpha = 1;
}
