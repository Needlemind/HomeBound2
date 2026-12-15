// ═══ THE POOL (the Stair in the code), how it looks (DESIGN.md section 9; play: game/stair.js) ═══
// The white and gold of the first Stair, kept (the owner's: "Keep the colouring as is"; the final-form watchers "the
// best background in the whole game"), and no bath: a few white steps down, gold on every edge, into still water,
// white and gold. Things in the game's pixels, crisp: the steps, him, her, the egg, the door, the young. Light smooth,
// at the screen's resolution: the water's warmth and its caustics, the glow over the egg, the watchers, and his
// helmet's gold, an anamorphic lens flare (the owner's: "pure anamorphic lens flare light").

const ST_ART = {stair: null};
let ST_GOLD = null, ST_HERO = null;                                  // his sprites: as he is; and his helmet golden
const ST_LIE = {im: null, gold: null, bot: 0, hx: 0, hy: 0};         // face down: his idle turned a quarter (head east, pack up); its lowest row; its helmet
// the watchers: where each is (screen, as the camera frames the egg and the door), its size; they drift with the
// camera a little (ST_WK)
const ST_WATCHERS = [[56, 52, 40], [268, 44, 46], [112, 12, 34], [214, 6, 38], [18, 118, 30], [304, 108, 34], [162, -14, 52]];
const ST_WK = {x: 0.1, y: 0.06};
const ST_REF_CAM = () => ({x: (ST_STOP + ST_DOOR.x) / 2 - VW / 2 + 10, y: ST_H - VH});
const ST_EGG_ROWS = ['...###...', '..#####..', '.#######.', '.#######.', '#########', '#########', '#########', '#########', '.#######.', '.#######.', '..#####..'];   // a little bigger than his (7 by 9)
const ST_CRACK = [[0, 2], [1, 3], [0, 4], [1, 5], [2, 5], [3, 6], [2, 7], [3, 8]];            // the mural's cracked sixth: its crack, in gold (x from the egg's left + 2)

// ── the bake: the dry floor, the stair down, the pool's bottom; him (and him golden; and both face down) ──
function stBake(){
  const cv = document.createElement('canvas'); cv.width = ST_W; cv.height = ST_H; const g = cv.getContext('2d');
  const put = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const GOLD = '#d4aa52', GOLD_D = '#b88a34', TOP = '#ffffff', BODY = '#f8f6f1', BODY2 = '#f1ede4', RISER = '#e9e3d6';
  for(let x = 0; x < ST_W; x++){ const top = stFloor(x);
    put(x, top, GOLD); put(x, top + 1, TOP);                                         // each edge, gold; the lip white
    for(let y = top + 2; y < ST_H; y++) put(x, y, BAYER[(y & 3) * 4 + (x & 3)] > 0.82 ? BODY2 : BODY);
    if(x >= ST_X1){ put(x, top + 5, '#eee6d4'); put(x, top + 6, GOLD_D); put(x, top + 7, '#eee6d4'); } }   // the pool's floor: an inlay
  for(let k = 0; k < ST_N; k++){ const x = ST_X0 + k * ST_TR, y0 = stFloor(x), y1 = k ? stFloor(x - 1) : ST_F0;   // each riser: ivory, its nose gold
    for(let y = y1 + 1; y <= y0; y++){ put(x, y, RISER); put(x + 1, y, '#f0ebe0'); }
    put(x, y1, GOLD_D); put(x, y1 + 1, GOLD); }
  g.globalCompositeOperation = 'destination-out';                                     // it begins in the white; its far end goes back into it
  const q = g.createLinearGradient(0, 0, 150, 0); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, ST_F0 - 4, 150, ST_H);
  const r = g.createLinearGradient(ST_W - 120, 0, ST_W, 0); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = r; g.fillRect(ST_W - 120, ST_FB - 4, 120, ST_H);
  g.globalCompositeOperation = 'source-over';
  ST_ART.stair = cv;
  ST_HERO = buildHeroSprites();
  { const keep = {...HERO_PAL}, G = {2: mixHex('#143656', '#c89030', 0.3), 3: '#c89030', 4: '#f2cc6a', x: '#ffe7a8', w: '#fffaf0'};   // the helmet only: its shell gold, its glass kept dark; his suit as it is
    for(const k in G) HERO_PAL[k] = G[k];
    ST_GOLD = buildHeroSprites(); Object.assign(HERO_PAL, keep); }
  ST_LIE.im = stTurn(ST_HERO.idleR); ST_LIE.gold = stTurn(ST_GOLD.idleR);
  { const im = ST_LIE.im, d = im.getContext('2d').getImageData(0, 0, im.width, im.height).data; let bot = 0;
    for(let y = 0; y < im.height; y++) for(let x = 0; x < im.width; x++) if(d[(y * im.width + x) * 4 + 3] > 0) bot = y;
    ST_LIE.bot = bot; ST_LIE.hx = HH - 9; ST_LIE.hy = BODY_X + 7; }                   // (the helmet's middle, BODY's rows 0 to 7 and columns 3 to 12, turned)
}
function stTurn(im){ const c = document.createElement('canvas'); c.width = im.height; c.height = im.width; const g = c.getContext('2d');   // a quarter turn, clockwise: pixels stay pixels
  g.imageSmoothingEnabled = false; g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(im, 0, 0); return c; }

// ── smooth light (at the screen's resolution) ──
function stSoft(x, y, r, a, rgb){ if(a <= 0 || r <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`); g.addColorStop(0.35, `rgba(${rgb},${(a * 0.45).toFixed(3)})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
// an anamorphic flare: a hot core, a long thin horizontal streak (and a fainter one in her teal), ghosts across the frame
function stFlare(x, y, k, cx, cy){
  if(k <= 0) return; const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const sh = 0.9 + 0.1 * Math.sin(frame * 0.11) + 0.05 * Math.sin(frame * 0.37);
  stSoft(x, y, 11 * k, 0.3 * k * sh, '255,214,130'); stSoft(x, y, 3.5 * k, 0.75 * Math.min(1, k) * sh, '255,250,232');
  for(const [len, th, a, rgb] of [[150, 0.03, 0.2, '255,206,120'], [90, 0.012, 0.42, '255,244,214'], [120, 0.05, 0.07, '120,240,220']]){
    ctx.save(); ctx.translate(x, y); ctx.scale(1, th); stSoft(0, 0, len * k, a * Math.min(1, k) * sh, rgb); ctx.restore(); }
  const mx = cx + VW / 2, my = cy + VH / 2;                                            // ghosts along the line through the frame's middle
  for(const [u, r, a] of [[0.55, 5, 0.06], [1.25, 9, 0.04], [1.7, 3, 0.08]]){ const gx = x + (mx - x) * u * 2 - (mx - x) * 0.4, gy = y + (my - y) * u * 2 - (my - y) * 0.4;
    stSoft(gx, gy, r * k, a * Math.min(1, k), '255,220,150'); }
  ctx.restore(); ctx.imageSmoothingEnabled = sm;
}

// ── the background: white, the light, the watchers ──
function drawSTBack(L, cx, cy){
  const q = ctx.createLinearGradient(0, 0, 0, VH); q.addColorStop(0, '#fdfcf9'); q.addColorStop(1, '#f6f3ec'); ctx.fillStyle = q; ctx.fillRect(0, 0, VW, VH);
  stDrawLight(L, cx, cy);
  stDrawWatchers(L, cx, cy);
}
// the golden light: over the egg; breathing; dimming as his air goes; full when she lives
function stLightK(L){ const S = L.s;
  if(S && S.aliveAt != null && S.t >= S.aliveAt) return Math.min(1.8, 0.3 + (S.t - S.aliveAt) / 60);
  if(L.air < 0) return 1; return Math.max(0.3, L.zero >= 0 ? 0.3 : 0.3 + 0.7 * L.o2); }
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
// the watchers: vast jellies, almost the white itself, edged in gold; each come in slowly; a light in each, turned to him
function stDrawWatchers(L, cx, cy){
  const C = ST_REF_CAM(), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  const hx = P.x + 5 - cx, hy = P.y + 8 - cy, S = L.s, glow = S && S.aliveAt != null && S.t >= S.aliveAt ? Math.min(1, (S.t - S.aliveAt) / 90) : 0;
  ST_WATCHERS.forEach(([sx, sy, s], i) => { const at = L.watch[i]; if(at < 0) return;
    const a = Math.min(1, (L.t - at) / 150) * (0.9 + 0.1 * glow);
    const x = sx + (C.x - cx) * ST_WK.x + Math.sin(frame * 0.006 + i * 2) * 4, y = sy + (C.y - cy) * ST_WK.y + Math.sin(frame * 0.009 + i) * 3;
    stWatcher(x, y, s, a, hx, hy, i, glow); });
  ctx.imageSmoothingEnabled = sm;
}
function stWatcher(x, y, s, a, hx, hy, i, glow){
  const breathe = 1 + 0.04 * Math.sin(frame * 0.02 + i * 1.3), w = s * breathe, h = s * 0.52 / breathe, rim = y + h * 0.15;
  ctx.save(); ctx.globalAlpha = a;
  for(let k = 0; k < 7; k++){ const bx = x + (k - 3) * w * 0.12, len = s * (1.3 + 0.35 * Math.sin(k * 2.1 + i));   // its tentacles: long, slow, gold-edged threads, fading down
    const grd = ctx.createLinearGradient(0, rim, 0, rim + len); grd.addColorStop(0, 'rgba(206,164,74,0.55)'); grd.addColorStop(1, 'rgba(206,164,74,0)');
    ctx.strokeStyle = grd; ctx.lineWidth = k % 3 === 1 ? 1 : 0.6; ctx.beginPath(); ctx.moveTo(bx, rim);
    for(let j = 1; j <= 6; j++){ const u = j / 6; ctx.lineTo(bx + Math.sin(frame * 0.012 + j * 0.8 + k + i) * 4 * u + (k - 3) * u * 2, rim + len * u); }
    ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(x, rim, w / 2, h, 0, Math.PI, 0); ctx.closePath();                       // its bell: almost the white; gold along its edge
  const bg = ctx.createLinearGradient(0, rim - h, 0, rim); bg.addColorStop(0, 'rgba(255,252,244,0.9)'); bg.addColorStop(1, 'rgba(246,240,228,0.75)');
  ctx.fillStyle = bg; ctx.fill();
  ctx.strokeStyle = `rgba(208,166,76,${(0.8 + 0.2 * glow).toFixed(2)})`; ctx.lineWidth = 1; ctx.stroke();
  for(let k = 1; k < 5; k++){ const u = k / 5 - 0.5; ctx.strokeStyle = 'rgba(214,180,100,0.28)'; ctx.lineWidth = 0.6;   // its ribs
    ctx.beginPath(); ctx.moveTo(x + u * w * 0.3, rim - h * 0.92); ctx.quadraticCurveTo(x + u * w * 0.85, rim - h * 0.4, x + u * w, rim); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(200,156,64,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath();                      // the frilled rim
  for(let k = 0; k <= 16; k++){ const u = k / 16, px0 = x - w / 2 + w * u; ctx.lineTo(px0, rim + 1.2 + Math.sin(u * 20 + frame * 0.05 + i) * 0.8); } ctx.stroke();
  const dx = hx - x, dy = hy - (rim - h * 0.45), d = Math.hypot(dx, dy) || 1, lx = x + dx / d * w * 0.16, ly = rim - h * 0.45 + dy / d * h * 0.18, r = s * 0.16 * (1 + glow * 0.6);   // the light in it, turned to him
  const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, r); lg.addColorStop(0, 'rgba(255,236,180,0.85)'); lg.addColorStop(0.4, `rgba(240,196,100,${(0.45 + 0.3 * glow).toFixed(2)})`); lg.addColorStop(1, 'rgba(240,196,100,0)');
  ctx.fillStyle = lg; ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
  ctx.restore();
}
function drawSTStair(cx, cy){ ctx.drawImage(ST_ART.stair, cx, cy, VW, VH, 0, 0, VW, VH); }

// ── things in the water ──
// the egg: a little bigger than his, its crack in gold; touched, it glows; hatched, its shell in two
function stDrawEgg(L){
  const S = L.s, hatched = S && S.hatchAt != null && S.t >= S.hatchAt, w = 9, h = ST_EGG_ROWS.length, X = ST_EGG.x - 4, Y = ST_FB - h;
  if(hatched){ for(const s of L.shell){ ctx.fillStyle = 'rgba(214,244,236,0.9)'; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.w, s.h); ctx.fillStyle = '#e8b84a'; ctx.fillRect(Math.round(s.x) + 1, Math.round(s.y), 1, 1); } return; }
  const g = stEggGlow(L), pulse = 0.5 + 0.5 * Math.sin(frame * 0.07);
  ST_EGG_ROWS.forEach((r, j) => { for(let i = 0; i < w; i++) if(r[i] === '#'){
    const edge = r[i - 1] !== '#' || r[i + 1] !== '#' || !ST_EGG_ROWS[j - 1] || ST_EGG_ROWS[j - 1][i] !== '#' || !ST_EGG_ROWS[j + 1] || ST_EGG_ROWS[j + 1][i] !== '#';
    ctx.fillStyle = mixHex(edge ? '#bee8de' : '#92cec8', '#f6e6b0', g * 0.6); ctx.fillRect(X + i, Y + j, 1, 1); } });
  ctx.fillStyle = mixHex('#d88a48', '#ffd0a0', pulse * 0.4 + g * 0.5); ctx.fillRect(X + 3, Y + 5, 3, 2); ctx.fillRect(X + 4, Y + 4, 1, 1);   // what's curled inside: warm
  ctx.fillStyle = g > 0 ? '#fff0b0' : '#ffd25a'; for(const [dx, dy] of ST_CRACK) ctx.fillRect(X + 2 + dx, Y + dy, 1, 1);
}
// her, alive or flashing: a live bell (cols [light, mid, deep]; rim, her edge)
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
const ST_HER_COLS = {black: () => [...jellyDarkCols(5), '#5a606c'], grey: () => [...JELLY_GREY, '#868c92'], white: () => ['#ffffff', '#e4e2dc', '#bcb8ae', '#a89868'], gold: () => [...JELLY_COL, '#f2c24a']};
function stDrawHer(L){
  const S = L.s, H = stHerAt(L);
  if(!S || S.t < S.flashAt){                                                              // black, his burden: held, falling, lying
    drawHerHeld(H.x, H.y, P.dir, {floor: H.floor});
    const k = stReach(L); if(k > 0){ const x0 = Math.round(H.x) + 5, x1 = ST_EGG.x - 5, y = ST_FB - 1, n = Math.round((x1 - x0) * k);   // her tentacle, drifting to the egg
      for(let i = 0; i <= n; i++) plot(x0 + i, y - (i > n - 2 ? 1 : 0), i === n ? HER_BLACK.tip : HER_BLACK.tend); }
    return; }
  const stage = S.t >= S.aliveAt ? 'gold' : stFlashStage(S.t - S.flashAt), C = ST_HER_COLS[stage](), top = H.y - 2, alive = S.t >= S.aliveAt;
  const tend = alive ? 9 : Math.max(1, Math.min(9, ST_FB - 1 - (Math.round(top) + 7)));
  stJelly(H.x, top, 11, 5, C, C[3], alive ? frame : 0, tend);
  if(stage === 'gold'){ plot(Math.round(H.x) - 5, Math.round(top) + 5, '#f2c24a'); plot(Math.round(H.x) + 5, Math.round(top) + 5, '#f2c24a'); }
}
function stDrawHim(L, a, set){
  if(a <= 0) return; const pose = stPose(L), S = set || ST_HERO || HERO; ctx.globalAlpha = a;
  if(pose === 'lie') ctx.drawImage(set === ST_GOLD ? ST_LIE.gold : ST_LIE.im, Math.round(P.x) - 7, ST_FB - ST_LIE.bot - 1);
  else { const im = S[pose + (P.dir > 0 ? 'R' : 'L')] || S['idle' + (P.dir > 0 ? 'R' : 'L')]; ctx.drawImage(im, Math.round(P.x) - (P.dir > 0 ? 7 : 8), Math.round(P.y + P.h - STAND_H) - 8); }
  ctx.globalAlpha = 1;
}
const stGold = L => L.s ? L.s.gold || 0 : 0;
// the door: the Landing's sealed door, come out of nowhere; its signs light at her touch; it opens on light
function stDrawDoor(L){
  const Dd = L.door; if(!Dd) return; const D = ST_DOOR, T = ST_T.door, a = Math.min(1, Dd.t / T.show);
  ctx.globalAlpha = a;
  if(Dd.open <= 0) drawBonusDoor(D);
  else { const {x, y, w, h} = D, hw = Math.round(w / 2 * (1 - Dd.open));
    ctx.fillStyle = '#2a2830'; ctx.fillRect(x - 1, y - 1, w + 2, h + 1);
    ctx.fillStyle = '#f4fffc'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#4a4652'; ctx.fillRect(x, y, hw, h); ctx.fillRect(x + w - hw, y, hw, h);
    ctx.fillStyle = '#5c5866'; ctx.fillRect(x, y, hw ? 1 : 0, h); }
  ctx.globalAlpha = 1;
}
// the world: the egg, him (gold over him), her, the young, his bubbles, the door
function drawSTWorld(L){
  stDrawEgg(L);
  stDrawDoor(L);
  for(const k of L.kids) if(k.i > 0) stDrawKid(k);
  const opening = L.ph === 'in' && L.t < ST_T.himIn[1];
  if(!opening){ stDrawHim(L, 1); const gk = stGold(L); if(gk > 0) stDrawHim(L, gk, ST_GOLD); }
  for(const k of L.kids) if(k.i === 0) stDrawKid(k);
  if(!(L.ph === 'in' && L.t < ST_T.white[1])) stDrawHer(L);
  for(const b of L.bubbles){ ctx.fillStyle = 'rgba(255,252,240,0.9)'; ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1); }
}
function stDrawKid(k){ stJelly(k.x, k.y, k.i === 0 ? 7 : 5, k.i === 0 ? 4 : 3, k.col, k.col[0], frame + k.i * 9, k.i === 0 ? 4 : 4); }
function stWaterPath(cx, cy){ ctx.beginPath(); ctx.moveTo(ST_X0 - cx, ST_SURF - cy); ctx.lineTo(ST_W - cx, ST_SURF - cy); ctx.lineTo(ST_W - cx, ST_FB - cy); ctx.lineTo(ST_X1 - cx, ST_FB - cy);
  for(let k = ST_N - 1; k >= 0; k--){ const y = ST_F0 + (k + 1) * ST_RS - cy; ctx.lineTo(ST_X0 + (k + 1) * ST_TR - cx, y); ctx.lineTo(ST_X0 + k * ST_TR - cx, y); }
  ctx.closePath(); }
// in front: the water over it all, white and gold; then light: the egg's glow, hers, the young's, his helmet's flare
function drawSTFront(L, cx, cy){
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  const sx = ST_X0 - cx, sy = ST_SURF - cy;
  if(sy < VH){ const x0 = Math.max(0, sx), q = ctx.createLinearGradient(0, sy, 0, ST_FB - cy);
    ctx.save(); stWaterPath(cx, cy); ctx.clip();                                             // (only the water: never the steps or the floor)
    q.addColorStop(0, 'rgba(255,246,222,0.26)'); q.addColorStop(1, 'rgba(240,200,120,0.24)'); ctx.fillStyle = q; ctx.fillRect(x0, sy, VW - x0, VH - sy);
    ctx.globalCompositeOperation = 'lighter';
    for(let i = 0; i < 7; i++){ const wx = ((i * 137 + frame * 0.12) % (VW + 120)) - 60, a = 0.05 + 0.03 * Math.sin(frame * 0.03 + i);   // shafts from the surface
      const g = ctx.createLinearGradient(0, sy, 0, sy + 70); g.addColorStop(0, `rgba(255,236,180,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(255,236,180,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(wx, sy); ctx.lineTo(wx + 10, sy); ctx.lineTo(wx + 34, sy + 70); ctx.lineTo(wx + 20, sy + 70); ctx.fill(); }
    for(let i = 0; i < 9; i++){ const wx = ((i * 71 - cx * 0.9 + Math.sin(frame * 0.013 + i) * 10) % (VW + 40) + VW + 40) % (VW + 40) - 20;   // caustics on the bottom
      ctx.save(); ctx.translate(wx, ST_FB - cy + 1); ctx.scale(1, 0.18); stSoft(0, 0, 14 + (i % 3) * 5, 0.12, '255,236,170'); ctx.restore(); }
    ctx.restore();
    ctx.imageSmoothingEnabled = false;                                                     // its surface, in pixels: white, a gold line under it, glints
    ctx.fillStyle = '#fffcf2'; ctx.fillRect(x0, Math.round(sy), VW - x0, 1);
    ctx.fillStyle = 'rgba(226,184,96,0.55)'; ctx.fillRect(x0, Math.round(sy) + 1, VW - x0, 1);
    ctx.fillStyle = '#ffffff'; for(let i = 0; i < 12; i++){ const gx = Math.round(((i * 53 + frame * 0.2) % (WW)) - cx); if(gx >= x0 && gx < VW && ((frame >> 3) + i) % 3) ctx.fillRect(gx, Math.round(sy), 2, 1); }
    ctx.imageSmoothingEnabled = true; }
  ctx.save(); ctx.translate(-cx, -cy); ctx.globalCompositeOperation = 'lighter';
  const S = L.s, g = stEggGlow(L);
  if(g > 0) stSoft(ST_EGG.x, ST_FB - 6, 16 + 6 * g, 0.16 * g, '255,210,120');
  if(S && S.flashAt != null && S.t >= S.flashAt){ const H = stHerAt(L), alive = S.t >= S.aliveAt, st = alive ? 'gold' : stFlashStage(S.t - S.flashAt);
    const a = alive ? 0.3 + 0.08 * Math.sin(frame * 0.06) : st === 'white' ? 0.7 : st === 'grey' ? 0.35 : st === 'gold' ? 0.55 : 0.15;
    stSoft(H.x, H.y + 2, alive ? 16 : 18, a * (alive ? 0.7 : 0.22), alive ? '122,240,220' : '255,250,236');
    if(alive) stSoft(H.x, H.y, 12, 0.22, '255,206,110'); }                                   // (her golden sheen)
  for(const k of L.kids) stSoft(k.x, k.y + 2, 7, 0.22, parseInt(k.col[1].slice(1, 3), 16) + ',' + parseInt(k.col[1].slice(3, 5), 16) + ',' + parseInt(k.col[1].slice(5, 7), 16));
  if(L.door && L.door.open > 0){ const D = ST_DOOR; stSoft(D.x + D.w / 2, D.y + D.h / 2, 18 + 18 * L.door.open, 0.28 * L.door.open, '180,250,232'); }
  ctx.restore();
  if(S && S.aliveAt != null && S.t >= S.aliveAt){ const H = stHelmet(L), u = (S.t - S.aliveAt) / 60, burst = u < 1 ? 1 + 0.35 * Math.sin(u * Math.PI) : 1;   // his helmet's gold: a lens's light
    stFlare(H.x - cx, H.y - cy, Math.min(1, u * 1.5) * burst * (L.fin ? 1 + L.white : 1), cx - cx, cy - cy); }
  ctx.imageSmoothingEnabled = sm;
}
// over it all: the white he came out of; the air bar; the tally; the white he goes into; the voice
function drawSTOverlay(L){
  const cx = camX, cy = camY, W = 'rgb(252,251,248)';
  if(L.ph === 'in' || L.t < ST_T.white[1]){ const [w0, w1] = ST_T.white, u = Math.max(0, Math.min(1, (L.t - w0) / (w1 - w0))), a = 1 - u * u * (3 - 2 * u);
    const [h0, h1] = ST_T.himIn, ha = Math.max(0, Math.min(1, (L.t - h0) / (h1 - h0)));
    if(a > 0){ ctx.globalAlpha = a; ctx.fillStyle = W; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
    ctx.save(); ctx.translate(-Math.round(cx), -Math.round(cy)); if(a > 0) stDrawHim(L, ha * a);
    const H = stHerAt(L); drawHerHeld(H.x, H.y, P.dir, {floor: H.floor}); ctx.restore(); }                        // (her black, first and throughout)
  if(L.air >= 0){ const a = Math.min(1, (L.t - L.air) / 30) * (L.zero < 0 ? 1 : Math.max(0, 1 - (L.t - L.zero - 30) / 60));
    if(a > 0){ ctx.globalAlpha = a; drawAirHUDBar({o2: L.o2, out: 0}); ctx.globalAlpha = 1; } }
  if(L.s && L.s.hatchAt != null && L.s.t >= L.s.hatchAt) stDrawTally(L);
  if(L.white > 0){ ctx.globalAlpha = L.white; ctx.fillStyle = W; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
  drawHeaven();
}
// the tally: his eggs, going out one by one as their young rise (the egg in the water isn't on it)
function stDrawTally(L){
  const found = Math.min(stKidCount() - 1, eggsTaken()), gone = Math.max(0, L.kids.length - 1), left = Math.max(0, found - gone);
  const a = Math.min(1, (L.s.t - L.s.hatchAt) / 60) * (L.door && L.door.walk ? Math.max(0, 1 - L.door.walk.t / 60) : 1); if(a <= 0 || found <= 0) return;
  const x0 = PAUSE_BTN.x - 1 - EGGS_IN_GAME * 5, y = 2; ctx.globalAlpha = a;
  for(let i = 0; i < EGGS_IN_GAME; i++){ const x = x0 + i * 5, lit = i < left;
    ctx.fillStyle = lit ? '#3a9c8e' : 'rgba(16,58,58,0.35)'; ctx.fillRect(x + 1, y, 2, 1); ctx.fillRect(x, y + 1, 4, 3); ctx.fillRect(x + 1, y + 4, 2, 1);
    if(lit){ ctx.fillStyle = '#6ad0c0'; ctx.fillRect(x + 1, y + 1, 1, 1); } }
  ctx.globalAlpha = 1;
}
