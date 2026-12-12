// ═══ The Deep Run: how it looks (the shapes and the play: game/deeprun.js) ═══
// A blockout's look, made to read at speed (DESIGN.md: everything must read at a glance): the trench's walls and its
// rocks bold and dark with a lit rim; her light thrown ahead of him; Mother from above (the Shallows' level 4 drawing,
// turned jaws down), vibrating; the water smearing past; the kelp's four lights below; the pocket in the makers' stone.
//   drawDRBack      the water's dark by depth; the chamber's and the pocket's back walls; her, wedged (behind the slab)
//   drawDRTerrain   the walls row by row in the chase; the bottom's rock and the makers' floor
//   drawDRWorld     the rocks, the kelp and its lights, the mural, her door, the watchers
//   drawDRFront     him head down (and Jelly over his helmet), or her bell on his helmet; Mother; tentacles
//   drawDRDark      the dark, holed by her light and the kelp's
//   drawDRGlow      her light, the kelp's lights, the speed
//   drawDROverlay   from black, a gulp's dark, the ping, the Wreck's first sight, the fade

const DR_ROCK = {body: '#121a22', face: '#1a2630', rim: '#4e6274', rim2: '#2e3c4a', ink: '#05080c'};
const DR_MILK_RGB = '226,234,230';
const DR_DARK_CV = document.createElement('canvas'); DR_DARK_CV.width = VW; DR_DARK_CV.height = VH;
const DR_DARK_G = DR_DARK_CV.getContext('2d');

function drTerrain(){ const c = document.createElement('canvas'); c.width = 1; c.height = 1; return c; }
function drArtReset(L){ L.art = {specks: Array.from({length: 70}, (_, i) => ({x: hash2(i, 81) * VW, y: hash2(i, 82) * VH, z: 0.4 + hash2(i, 83) * 0.8})),
  near: Array.from({length: 14}, (_, i) => ({x: hash2(i, 91) * VW, y: hash2(i, 92) * VH, z: -0.35 - hash2(i, 93) * 0.3, w: 1 + (i % 3 === 0 ? 1 : 0)})), warm: 0, bub: []}; }
// the streaks nearest the camera: between it and him, soft (out of the focus: engine/depth.js), fast, long
const DR_NEAR = {blur: 1.4, z: -0.5};
function drArtTick(L){
  const A = L.art; if(!A) return;
  if(A.warm < 4){ const keys = [6, 7, 2, 9]; const k = keys[A.warm]; if(!MO_CACHE[k]) MO_CACHE[k] = motherArt(k / 10); A.warm++; }   // (her pictures, one a frame)
  const v = drHeadDown(L) ? L.v : 0;
  for(const s of A.specks){ s.y -= v * (1 + s.z) + 0.15; s.x += Math.sin((s.y + s.x) * 0.02) * 0.1; if(s.y < -12){ s.y += VH + 24; s.x = Math.random() * VW; } }
  for(const s of A.near){ s.y -= v * 1.6 * depthK(s.z) + 0.2; s.x -= (L.vx || 0) * 0.6 * depthK(s.z); if(s.x < -4) s.x += VW + 8; if(s.x > VW + 4) s.x -= VW + 8;
    if(s.y < -60){ s.y += VH + 120; s.x = Math.random() * VW; } }
  if(drHeadDown(L) && frame % 3 === 0) A.bub.push({x: P.x + 3 + Math.random() * 4, y: P.y + 2, life: 50});   // bubbles off his boots, left behind
  for(const b of A.bub){ b.y -= 0.4; b.x += Math.sin(b.life * 0.3) * 0.2; b.life--; } A.bub = A.bub.filter(b => b.life > 0);
}
// where her light is: his helmet (head down: the bottom of him)
function drHelm(){ const L = LEVEL;
  if(drHeadDown(L)) return {x: P.x + 5, y: P.y + P.h - 1};
  return {x: P.x + 5 + (P.dir > 0 ? 1 : -1), y: P.y + P.h - (P.crouch ? 15 : 19)}; }
const drCols = () => jellyBleachCols(JELLY.bleach);
function drLightRGB(){ const b = JELLY.bleach, mix = (a, c) => a.split(',').map((v, i) => Math.round(+v + (+c.split(',')[i] - v) * b)).join(',');
  return [mix('180,255,240', DR_MILK_RGB), mix('80,230,200', DR_MILK_RGB), mix('30,140,130', '150,160,158')]; }

// ── the back: the water's dark, deeper and inkier the further down; the chamber's and the pocket's walls ──
function drawDRBack(L, cx, cy){
  const k = Math.min(1, cy / DR_YN), top = mixHex('#0a1c26', '#03080c', k), bot = mixHex('#061218', '#010406', k);
  const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  // far walls of the trench in the haze, slower than the world (parallax)
  ctx.fillStyle = mixHex('#0c1a22', '#040a0e', k);
  for(let sy = 0; sy < VH; sy += 2){ const y = cy * 0.5 + sy, l = 40 + 18 * Math.sin(y * 0.006) + 10 * Math.sin(y * 0.017), r = 40 + 18 * Math.sin(y * 0.007 + 2) + 10 * Math.sin(y * 0.019 + 1);
    ctx.fillRect(0, sy, l, 2); ctx.fillRect(VW - r, sy, r, 2); }
  // the kelp's lights from far below, in the lights stretch: a glow rising out of the black
  const near = (cy - (DR_YN - 2600)) / 2600;
  if(near > 0 && cy < DR_YN + 100){ const a = Math.min(1, near) * 0.5, gy = VH + (DR_YN + 150 - cy - VH) * 0.15;
    DR_LIGHTS.forEach((Lt, i) => { const gr = ctx.createRadialGradient(Lt.x * 0.4 + 96, gy, 0, Lt.x * 0.4 + 96, gy, 140);
      gr.addColorStop(0, `rgba(${Lt.c.join(',')},${(a * 0.35).toFixed(3)})`); gr.addColorStop(1, `rgba(${Lt.c.join(',')},0)`); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH); }); }
  ctx.save(); ctx.translate(-cx, -cy);
  if(cy + VH > DR_YN){                                                                     // the chamber's back wall, the pocket's makers' stone
    ctx.fillStyle = '#0a1218'; ctx.fillRect(DR_CH.x0, DR_YN + DR_NARROW.h, DR_CH.x1 - DR_CH.x0, DR_CH.floor - DR_YN - DR_NARROW.h);
    for(let i = 0; i < 40; i++){ ctx.fillStyle = '#0e1820'; ctx.fillRect(DR_CH.x0 + hash2(i, 91) * 280, DR_YN + 30 + hash2(i, 92) * 150, 6 + hash2(i, 93) * 20, 2); }
    ctx.fillStyle = '#121c24'; ctx.fillRect(DR_PK.x0, DR_PK.roof, DR_W - DR_PK.x0, DR_PK.floor - DR_PK.roof);
    for(let x = DR_SHAFT.x1; x < DR_LIP; x += 24){ ctx.fillStyle = MAKERS_DARK.seam; ctx.fillRect(x, DR_PK.roof, 1, DR_PK.floor - DR_PK.roof);   // the makers' panels
      ctx.fillStyle = MAKERS_DARK.band; ctx.fillRect(x + 1, DR_PK.floor - 14, 23, 2); }
    drawDRWreck(L); }
  if(L.her.on && !L.her.gone && L.her.wedged) drDrawMother(L, DR_YN + 12);                // wedged in the narrows: the slab over her lips
  ctx.restore();
}
// THE WRECK'S FIRST SIGHT, beyond the tunnel's mouth: a great dark hull lying on the bottom, a mast leaning out of it
// (a placeholder: the Wreck's own look comes with the Wreck)
function drawDRWreck(L){
  const x0 = DR_LIP, fl = DR_PK.floor;
  ctx.fillStyle = '#081016'; ctx.fillRect(x0, DR_PK.roof - 200, DR_W - x0, 400);
  ctx.fillStyle = '#0e1a22';
  ctx.beginPath(); ctx.moveTo(x0 + 40, fl + 60); ctx.quadraticCurveTo(x0 + 60, fl - 20, x0 + 150, fl - 30); ctx.lineTo(x0 + 300, fl - 24); ctx.lineTo(x0 + 320, fl + 60); ctx.fill();
  ctx.fillStyle = '#132430'; ctx.fillRect(x0 + 60, fl - 22, 250, 3);
  ctx.save(); ctx.translate(x0 + 170, fl - 28); ctx.rotate(-0.25); ctx.fillStyle = '#122028'; ctx.fillRect(-2, -150, 4, 150); ctx.fillRect(-40, -110, 80, 3); ctx.fillRect(-28, -70, 56, 3); ctx.restore();
  for(let i = 0; i < 6; i++){ ctx.fillStyle = `rgba(120,140,160,${(0.15 + 0.1 * Math.sin(frame * 0.03 + i)).toFixed(2)})`; ctx.fillRect(x0 + 80 + i * 36, fl - 26, 2, 2); }   // something glinting on her deck
}

// ── the terrain: the trench's walls row by row (the chase); the bottom's rock ──
function drawDRTerrain(L, cx, cy){
  if(cy < DR_YN + DR_NARROW.h){
    for(let sy = 0; sy < VH; sy++){ const y = cy + sy; if(y >= DR_YN + DR_NARROW.h) break;
      const l = Math.round(drWL(y)) - cx, r = Math.round(drWR(y)) - cx, dl = Math.round(drWL(y - 1)) - cx, dr = Math.round(drWR(y - 1)) - cx;
      ctx.fillStyle = DR_ROCK.body; ctx.fillRect(0, sy, Math.max(0, l), 1); ctx.fillRect(r, sy, VW - r, 1);
      ctx.fillStyle = DR_ROCK.rim; ctx.fillRect(l - 1, sy, 1 + Math.max(0, l - dl), 1); ctx.fillRect(r, sy, 1 + Math.max(0, dr - r), 1);   // the lit rim
      ctx.fillStyle = DR_ROCK.rim2; ctx.fillRect(l - 3, sy, 2, 1); ctx.fillRect(r + 1, sy, 2, 1);
      if(((y >> 3) + (y >> 5)) % 7 === 0){ ctx.fillStyle = DR_ROCK.face; ctx.fillRect(l - 14 - (y % 9), sy, 8, 1); ctx.fillRect(r + 6 + (y % 7), sy, 8, 1); } } }
  if(cy + VH > DR_YN){ ctx.save(); ctx.translate(-cx, -cy);
    for(const s of DR.solids){ if(s === DR_DOOR || s.y > cy + VH || s.y + s.h < cy) continue;
      if(s.mat === 'stone'){ ctx.fillStyle = MAKERS_DARK.inner; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.fillStyle = MAKERS_PALE.face; ctx.fillRect(s.x, s.y, s.w, 2);
        ctx.fillStyle = MAKERS_PALE.lit; ctx.fillRect(s.x, s.y, s.w, 1); for(let x = s.x; x < s.x + s.w; x += 24){ ctx.fillStyle = MAKERS_DARK.seam; ctx.fillRect(x, s.y + 2, 1, 8); }
        if(s.h > 20){ ctx.fillStyle = MAKERS_TEAL(0.25 + 0.1 * Math.sin(frame * 0.05)); ctx.fillRect(s.x, s.y + 6, s.w, 1); } }   // her inlay, faint
      else {
        if(L.broken && s.narrows){ ctx.fillStyle = DR_ROCK.body; const keep = s.x < 100 ? [s.x, 40] : [s.x + s.w - 40, 40]; ctx.fillRect(keep[0], s.y, keep[1], s.h); continue; }   // broken through
        ctx.fillStyle = DR_ROCK.body; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.fillStyle = DR_ROCK.rim; ctx.fillRect(s.x, s.y, s.w, 1); ctx.fillStyle = DR_ROCK.rim2; ctx.fillRect(s.x, s.y + 1, s.w, 1); } }
    // the puddle at the shaft's top: the water's surface, seen from the pocket's air
    const sy = DR_PK.floor + 2; ctx.fillStyle = 'rgba(20,60,80,0.8)'; ctx.fillRect(DR_SHAFT.x0, sy, DR_SHAFT.x1 - DR_SHAFT.x0, DR_CH.floor - sy);
    for(let x = DR_SHAFT.x0; x < DR_SHAFT.x1; x++){ const s = Math.sin(x * 0.5 + frame * 0.08); ctx.fillStyle = s > 0.6 ? '#8ab8c8' : '#3a6a7a'; ctx.fillRect(x, sy, 1, 1); }
    ctx.restore(); }
}

// ── the world: the rocks, the kelp and its lights, the mural, her door, the watchers ──
function drawDRRock(k){
  if(k.slab) return drawDRRock0(k);
  const l = Math.min(drWL(k.y), drWL(k.y + k.h)), r = Math.max(drWR(k.y), drWR(k.y + k.h));   // in the lane only: the rest is in the wall
  if(k.x + k.w < l - 2 || k.x > r + 2) return;
  ctx.save(); ctx.beginPath(); ctx.rect(l - 3, k.y - 2, r - l + 6, k.h + 4); ctx.clip(); drawDRRock0(k); ctx.restore();
}
function drawDRRock0(k){
  const x = Math.round(k.x), y = k.y, w = k.w, h = k.h;
  ctx.fillStyle = DR_ROCK.ink; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = DR_ROCK.body; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = DR_ROCK.face; ctx.fillRect(x + 2, y + 3, w - 4, h - 5);
  ctx.fillStyle = DR_ROCK.rim; ctx.fillRect(x, y, w, 1); ctx.fillStyle = DR_ROCK.rim2; ctx.fillRect(x, y + 1, w, 1);
  for(let i = 0; i < w / 10; i++){ ctx.fillStyle = DR_ROCK.ink; ctx.fillRect(x + 4 + Math.floor(hash2(i, y) * (w - 8)), y + 3 + Math.floor(hash2(y, i) * (h - 5)), 2, 1); }
  if(k.loose && k.go === 1 && frame % 3 === 0) burst(k.loose < 0 ? x + w : x, y + Math.random() * h, '#3a4a58', 1);
}
function drKelpPts(x, y, s, sway){                               // the mural's kelp, at s (one drawing: the mural's and the world's)
  const pts = []; for(let i = 0; i < 10; i++) pts.push([x + Math.round((Math.sin(i * 0.8) * 1.5 + sway * i / 9) * s), y - (i + 1) * s, i > 7]);
  pts.push([x + 2 * s, y - 5 * s, false]); pts.push([x - 2 * s, y - 8 * s, false]); return pts; }
function drawKelp(x, y, s, glow){
  const [c, h] = MURAL_INGR[2], sway = Math.sin(frame * 0.04) * 1.2;
  ctx.fillStyle = '#04140a'; for(const [px, py] of drKelpPts(x, y, s, sway)) ctx.fillRect(px - 1, py - 1, s + 2, s + 2);
  for(const [px, py, lit] of drKelpPts(x, y, s, sway)){ ctx.fillStyle = lit || glow > 0.5 ? h : c; ctx.fillRect(px, py, s, s); }
}
function drawKelpBed(x, y){                                      // the kelp in its lights: three fronds, deep green to a bright tip
  const fr = [[-3, 26, 0], [0, 34, 1.7], [3, 22, 3.1]];
  for(const [dx, h, ph] of fr){
    for(let i = 0; i < h; i++){ const u = i / h, sw = Math.sin(frame * 0.045 + ph + u * 2.2) * 3 * u, px = Math.round(x + dx + sw), py = Math.round(y - 1 - i);
      ctx.fillStyle = '#03110a'; ctx.fillRect(px - 1, py, 4, 1);
      ctx.fillStyle = u > 0.8 ? '#c8ffb0' : u > 0.45 ? '#5ad07a' : '#1f7a44'; ctx.fillRect(px, py, 2, 1);
      if(i % 7 === 4){ ctx.fillStyle = '#2f9a56'; ctx.fillRect(px + (i % 14 === 4 ? 2 : -2), py, 2, 1); } } }   // its little leaves
}
function drawDRWorld(L){
  const cy = camY;
  for(const k of DR_ROCKS){ if(k.y > cy + VH + 4) break; if(k.y + k.h < cy - 4 || k.slab) continue; drawDRRock(k); }
  if(cy + VH > DR_YN){
    // the kelp's four lights, on stones round it; the kelp in the middle
    DR_LIGHTS.forEach((Lt, i) => { const y = DR_CH.floor; ctx.fillStyle = '#1a2228'; ctx.fillRect(Lt.x - 4, y - 4, 8, 4);
      ctx.fillStyle = `rgb(${Lt.c.join(',')})`; ctx.fillRect(Lt.x - 2, y - 7 + Math.round(Math.sin(frame * 0.05 + i) * 0.6), 4, 3);
      visGlow(Lt.x, y - 6, 7, 0.5, `rgb(${Lt.c.join(',')})`); });
    // the crawl space's mouth: a makers' lintel, her light faint in it (the way, for the eye)
    ctx.fillStyle = MAKERS_PALE.shade; ctx.fillRect(DR_CRAWL.x0 - 2, DR_CRAWL.roof - 4, 10, 4); ctx.fillStyle = MAKERS_TEAL(0.35 + 0.2 * Math.sin(frame * 0.06)); ctx.fillRect(DR_CRAWL.x0, DR_CRAWL.roof - 2, 6, 1);
    // the mural, in a makers' frame on the pocket's back wall
    const M = DR_MURAL, t = L.mural ? L.mural.t : L.muralDone ? 9999 : 0;
    ctx.fillStyle = MAKERS_PALE.shade; ctx.fillRect(M.x - 6, M.y - 6, M.w + 12, M.h + 12); ctx.fillStyle = MAKERS_PALE.ink; ctx.fillRect(M.x - 5, M.y - 5, M.w + 10, M.h + 10);
    drawMuralPanel(M, L.muralDone || (L.mural && t >= DR_END.reach[1]), muralEndCol(t, DR_MURAL_END), L.mural && t >= DR_END.reach[1] && t < DR_END.drain[1] ? 0.7 : 0);
    if(L.mural){ const g = muralHintGlow(t, DR_MURAL_END); if(g > 0){ const [dx, dy] = MURAL_SPOTS[3]; visGlow(M.x + M.w / 2 + dx, M.y + M.h / 2 + dy, 10, 0.4 * g, MURAL_INGR[3][0]); } }
    drawAlienDoor(DR_DOOR); }
  for(const e of DR.eggs.list) if(!e.got && Math.abs(e.y - camY - VH / 2) < VH) visGlow(e.x, e.y - 4, 6, 0.18 + 0.06 * Math.sin(frame * 0.05), JELLY_COL[1]);
  drawDRFlock(L);
}
function drawDRFlock(L){                                         // the watchers (game/creature.js's pictures; diving: the Reef's)
  if(!L.birds || (L.gulp && L.gulp.t > DR_GULP.shut && L.gulp.t < DR_GULP.black)) return;
  for(const b of L.birds){ const x = Math.round(b.x), y = Math.round(b.y);
    if(b.up){ if(b.sit && !b.hop) drawBirdRows(b.peck ? BIRD_BLINK : BIRD_SIT, x - 6, y - 15, b.face); else if(L.end && b.flyT > b.i * 6) drawBirdRows(birdFlap(frame + b.i * 3), x - 7, y - 8, !b.face); else drawBirdRows(BIRD_SIT, x - 6, y - 15, b.face); continue; }
    if(L.inPocket && !b.up) continue;                                                        // (under the puddle, waiting their turn)
    if(drHeadDown(L) || Math.abs(b.vy) > Math.abs(b.vx) * 1.5) drawBirdRows(R2_BIRD_DIVE, x - 2, y - 5, false);   // head down, wings back
    else drawBirdRows(birdFlap(frame + b.i * 3), x - 7, y - 4, !b.face); }                   // swimming across: wings beating
}

// ── in front: him (head down, her over his helmet), or her bell on his helmet; Mother; her reaches ──
function drDrawDiver(cx, cy, a, tend){
  const q = Math.round(a / (Math.PI / 8)) * (Math.PI / 8), cv = HERO[(Math.abs(q) > 0.3 ? 'dive' : 'jump') + 'R'];
  ctx.save(); ctx.translate(Math.round(cx), Math.round(cy)); ctx.rotate(q); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, -13, -16);
  CANOPY_COL = drCols(); ctx.globalAlpha = 0.85; drawCanopy(R2_HELM.x, R2_HELM.y - 6, 13, 10, Math.round(tend), null); ctx.globalAlpha = 1; CANOPY_COL = JELLY_COL;
  ctx.restore();
}
function drHelmBell(){ const h = drHelm(); CANOPY_COL = drCols(); ctx.globalAlpha = 0.8; drawCanopy(h.x, h.y - 6, 13, 10, 2, null); ctx.globalAlpha = 1; CANOPY_COL = JELLY_COL; }
function drTentacle(s, e, t){
  const C = drCols(), n = 20, ex = s.x + (e.x - s.x) * t, ey = s.y + (e.y - s.y) * t; let x0 = s.x, y0 = s.y;
  for(let i = 1; i <= n; i++){ const u = i / n, x = s.x + (ex - s.x) * u + Math.sin(u * 7 - frame * 0.25) * 2 * (1 - u) * t, y = s.y + (ey - s.y) * u - Math.sin(u * Math.PI) * 8 * t;
    line(x0, y0, x, y, i > n - 3 ? C[0] : C[1]); x0 = x; y0 = y; } }
function drawDRFront(L){
  if(camY + VH > DR_YN){ const kp = drKelpAt(L); if(kp){ if(L.take && L.take.t >= DR_TAKE.pull[0]) drawKelp(Math.round(kp.x), Math.round(kp.y), 2, 0); else drawKelpBed(kp.x, kp.y); } }   // in front: he lands on it
  if(drHeadDown(L) && !(L.gulp && L.gulp.t >= DR_GULP.shut && L.gulp.t < DR_GULP.out)){
    for(const b of L.art.bub){ ctx.fillStyle = b.life > 25 ? '#8abac2' : '#4a7a84'; ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1); }
    const flip = L.mode === 'flip' ? Math.PI * (1 - ease(L.flip / DR_FLIP)) : Math.PI - L.vx * 0.24;
    drDrawDiver(P.x + 5, P.y + 11, flip, 4 + L.v * 1.5); }
  else if(L.helm && !(L.gulp && L.gulp.t >= DR_GULP.shut && L.gulp.t < DR_GULP.out) && !L.slide) drHelmBell();
  if(L.slide){ const u = ease(L.slide.t / DR_SLIDE), h = drHelm(), pk = {x: P.x + 5 - P.dir * 5, y: P.y + P.h - 12};   // off his helmet, down onto his back
    CANOPY_COL = drCols(); drawCanopy(h.x + (pk.x - h.x) * u, h.y - 6 + (pk.y - h.y) * u, 13 - 4 * u, 10 - 4 * u, 2, null); CANOPY_COL = JELLY_COL; }
  if(L.take){ const t = L.take.t, T = DR_TAKE, r = t < T.reach[1] ? (t - T.reach[0]) / (T.reach[1] - T.reach[0]) : t < T.pull[1] ? 1 : Math.max(0, 1 - (t - T.pull[1]) / 30);
    if(r > 0) drTentacle(drHelm(), {x: DR_KELP.x, y: DR_KELP.y - 16}, Math.min(1, r)); }
  if(L.mural){ const t = L.mural.t, T = DR_END, r = t < T.reach[0] ? 0 : t < T.reach[1] ? (t - T.reach[0]) / (T.reach[1] - T.reach[0]) : t < T.drain[1] ? 1 : Math.max(0, 1 - (t - T.drain[1]) / 30);
    if(r > 0) drTentacle(drHelm(), {x: DR_MURAL.x + DR_MURAL.w / 2, y: DR_MURAL.y + DR_MURAL.h / 2}, r); }
  drawAlienDoorReach(DR_DOOR);
  if(L.her.on && !L.her.gone && !L.her.wedged) drDrawMother(L, L.her.y);
}
// HER, from above: the Shallows' level 4's mother, turned jaws down, vibrating with rage; her eyes squeezed shut
function drDrawMother(L, tipsY){
  const Q = L.gulp, lunging = L.lunge && L.lunge.t > DR_LUNGE.burst && L.lunge.t < DR_LUNGE.rise;
  let key = L.her.wedged ? 2 : lunging ? 9 : (frame >> 1) & 1 ? 6 : 7;
  if(Q && !Q.floor && Q.t < DR_GULP.black) key = 2; if(Q && Q.floor && Q.t < DR_GULP.black) key = 2;
  if(!MO_CACHE[key]) MO_CACHE[key] = motherArt(key / 10);
  const img = MO_CACHE[key], tp = moTips(key / 10), top = Math.min(tp.L[1], tp.R[1]), mx = (tp.L[0] + tp.R[0]) / 2;
  const jx = ((frame * 7) % 3) - 1, jy = ((frame * 5) % 3) - 1;                             // she vibrates
  const x = Math.round(160 - mx + jx), y = Math.round(tipsY + top + jy);
  ctx.save(); ctx.translate(x, y); ctx.scale(1, -1); ctx.drawImage(img, 0, 0);
  // her eye, squeezed shut: the lid down over it, a crease (on the upper jaw, by the drawing's own measure)
  const {aL} = moAng(key / 10), dL = [-Math.sin(aL), Math.cos(aL)], nL = [-Math.cos(aL), -Math.sin(aL)];
  const ex = MO_AX + dL[0] * 0.64 * MO_JAW + nL[0] * 36, ey = MO_AY - (dL[1] * 0.64 * MO_JAW + nL[1] * 36);
  ctx.fillStyle = MO_COL.body[3]; ctx.beginPath(); ctx.arc(ex, ey, 14, 0, 7); ctx.fill();
  ctx.fillStyle = MO_COL.body[1]; for(let k = -12; k <= 12; k++){ const yy = Math.round(ey + Math.abs(k) * 0.25); ctx.fillRect(Math.round(ex + k), yy, 1, 2); }
  ctx.fillStyle = MO_COL.ink; for(let k = -12; k <= 12; k++) ctx.fillRect(Math.round(ex + k), Math.round(ey + Math.abs(k) * 0.25), 1, 1);
  for(const k of [-8, 0, 8]){ ctx.fillRect(Math.round(ex + k), Math.round(ey - 4), 1, 3); }   // the creases of a hard squeeze
  ctx.restore();
  if(!L.her.wedged && drHeadDown(L)){ for(let i = 0; i < 18; i++){ const bx = (i * 37 + frame * 3) % 300 + 10, by = tipsY + 4 + ((i * 13 + frame) % 10);   // her bow wave
    ctx.fillStyle = i % 3 ? 'rgba(200,220,230,0.35)' : 'rgba(255,255,255,0.5)'; ctx.fillRect(bx, by, 1, 2); } }
}

// ── the dark: holed by her light (thrown ahead of him, in the chase) and the kelp's ──
function drawDRDark(L, cx, cy){
  const g = DR_DARK_G; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, VW, VH);
  const pocket = !drHeadDown(L) && P.x > DR_SHAFT.x0 - 20;
  g.fillStyle = pocket ? 'rgba(2,4,6,0.5)' : 'rgba(0,3,6,0.64)'; g.fillRect(0, 0, VW, VH);
  g.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const h = drHelm(), inHer = L.gulp && L.gulp.t >= DR_GULP.shut && L.gulp.t < DR_GULP.out;
  if(!inHer){ if(drHeadDown(L)) hole(h.x - cx, h.y - cy + 30, 96, 0.95); hole(h.x - cx, h.y - cy, 56, 1); }
  for(const e of DR.eggs.list) if(!e.got) hole(e.x - cx, e.y - 4 - cy, 12, 0.45);   // the egg in its nook: a glint at the edge of her light
  if(cy + VH > DR_YN){ DR_LIGHTS.forEach(Lt => hole(Lt.x - cx, DR_CH.floor - 10 - cy, 70, 0.8));
    if(!L.kelpGot) hole(DR_KELP.x - cx, DR_KELP.y - 20 - cy, 40, 0.7);
    hole(DR_CRAWL.x0 + 3 - cx, DR_CRAWL.roof - cy, 22, 0.5);
    if(DR_DOOR.reach >= 1) hole(DR_DOOR.x + 6 - cx, DR_DOOR.y0 + 10 - cy, 40, 0.6);
    hole(DR_MURAL.x + DR_MURAL.w / 2 - cx, DR_MURAL.y + DR_MURAL.h / 2 - cy, L.mural || L.muralDone ? 70 : 34, 0.7); }
  ctx.drawImage(DR_DARK_CV, 0, 0);
}
// ── the glow: her light (bleaching), the kelp's lights, the speed smearing past ──
function drawDRGlow(L, cx, cy){
  const inHer = L.gulp && L.gulp.t >= DR_GULP.shut && L.gulp.t < DR_GULP.out;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if(!inHer){ const h = drHelm(), p = 0.85 + 0.15 * Math.sin(frame * 0.09);
    drawJellyLight(h.x - cx, h.y - cy + (drHeadDown(L) ? 6 : 0), p, 1, drLightRGB()); }
  if(cy + VH > DR_YN) DR_LIGHTS.forEach((Lt, i) => { const x = Lt.x - cx, y = DR_CH.floor - 8 - cy, gr = ctx.createRadialGradient(x, y, 0, x, y, 40);
    gr.addColorStop(0, `rgba(${Lt.c.join(',')},${(0.2 + 0.06 * Math.sin(frame * 0.05 + i)).toFixed(3)})`); gr.addColorStop(1, `rgba(${Lt.c.join(',')},0)`); ctx.fillStyle = gr; ctx.fillRect(x - 40, y - 40, 80, 80); });
  if(L.take && L.take.t >= DR_TAKE.flare[0] && L.take.t < DR_TAKE.flare[1]){ const h = drHelm(), a = Math.sin((L.take.t - DR_TAKE.flare[0]) / (DR_TAKE.flare[1] - DR_TAKE.flare[0]) * Math.PI);   // its green flaring through her
    const gr = ctx.createRadialGradient(h.x - cx, h.y - cy, 0, h.x - cx, h.y - cy, 50); gr.addColorStop(0, `rgba(110,240,130,${(0.6 * a).toFixed(3)})`); gr.addColorStop(1, 'rgba(110,240,130,0)');
    ctx.fillStyle = gr; ctx.fillRect(h.x - cx - 50, h.y - cy - 50, 100, 100); }
  ctx.restore();
  if(L.birds && !inHer) for(const b of L.birds){ const x = b.x - cx, y = b.y - cy - (b.up ? 8 : 0); if(x < -10 || x > VW + 10 || y < -10 || y > VH + 10 || (L.inPocket && !b.up)) continue;
    visGlow(x, y, 7, 0.14, JELLY_COL[1]); }                                                   // the watchers: a faint glow of her colour
  if(drHeadDown(L)){ const v = L.v; for(const s of L.art.specks){ const len = Math.max(1, Math.round(v * 2.4 * s.z));   // the water smearing past
    ctx.fillStyle = `rgba(150,190,200,${(0.08 + 0.1 * s.z).toFixed(2)})`; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, len); }
    const a = Math.max(0, Math.min(1, (v - 0.8) / 1.5));                                     // the near ones, soft, only at speed
    if(a > 0) depthLayer(DR_NEAR.z, () => { for(const s of L.art.near){ const k = depthK(s.z), len = Math.round(v * 7 * k);
      ctx.fillStyle = `rgba(170,210,220,${(0.16 * a * k).toFixed(3)})`; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.w + 1, len); } }, {blur: DR_NEAR.blur, haze: null}); }
}
// ── the overlay: from black; a gulp's dark (her light in it, the heartbeat); spat out; the ping; the fade ──
function drawDROverlay(L){
  if(L.t < DR_IN.fade){ ctx.fillStyle = `rgba(0,0,0,${(1 - L.t / DR_IN.fade).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH); }
  if(L.gulp){ const t = L.gulp.t, T = DR_GULP;
    const a = t < T.shut ? t / T.shut : t < T.black ? 1 : Math.max(0, 1 - (t - T.black) / (T.out - T.black));
    ctx.fillStyle = `rgba(0,0,0,${a.toFixed(3)})`; ctx.fillRect(0, 0, VW, VH);
    if(t >= T.shut && t < T.black){ const p = 0.5 + 0.5 * Math.sin(t * 0.25); ctx.save(); ctx.globalCompositeOperation = 'lighter';   // in her: only Jelly's light
      drawJellyLight(VW / 2, VH / 2, p, 0.8, drLightRGB()); ctx.restore(); CANOPY_COL = drCols(); drawCanopy(VW / 2, VH / 2 - 6, 13, 10, 3, null); CANOPY_COL = JELLY_COL; } }
  if(L.flash > 0){ ctx.fillStyle = `rgba(200,240,235,${(L.flash / 20 * 0.4).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH); }
  if(L.ping > 0) drawMuralPing(L.ping);
  if(L.end && L.end.t > DR_VIEW.fade[0]){ ctx.fillStyle = `rgba(0,0,0,${Math.min(1, (L.end.t - DR_VIEW.fade[0]) / (DR_VIEW.fade[1] - DR_VIEW.fade[0])).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH); }
}
