// ═══ The Deep Run: how it looks (the shapes and the play: game/deeprun.js) ═══
// A blockout's look, made to read at speed (DESIGN.md: everything must read at a glance): the trench's walls and its
// rocks bold and dark with a lit rim; her light thrown ahead of him; Mother from above (the Shallows' level 4 drawing,
// turned jaws down), vibrating; the water smearing past; the kelp's four lamps below. The makers' work, more of it the
// deeper he goes (the section at the end of this file).
//   drawDRBack      the water's dark by depth; the chamber's and the pocket's back walls; her, wedged (behind the collar)
//   drawDRTerrain   the walls row by row in the chase (drawDRWalls: rock, their lining growing in with depth); their
//                   collar at the top of the narrowing; the bottom; the hatches and the lock's water
//   drawDRWorld     the rocks, the kelp and its lights, the mural, her door, the watchers
//   drawDRFront     him head down (and Jelly over his helmet), or her bell on his helmet; Mother; tentacles
//   drawDRDark      the dark, holed by her light and the kelp's
//   drawDRGlow      her light, the kelp's lights, the speed; the Wreck's colours creeping in (drawDRWreckLight)
//   drawDROverlay   from black, a gulp's dark, the ping, the Wreck's first sight, the fade

const DR_ROCK = {body: '#121a22', face: '#1a2630', rim: '#4e6274', rim2: '#2e3c4a', ink: '#05080c'};
const DR_MILK_RGB = '226,234,230';
const DR_DARK_CV = document.createElement('canvas'); DR_DARK_CV.width = VW; DR_DARK_CV.height = VH;
const DR_DARK_G = DR_DARK_CV.getContext('2d');

function drTerrain(){ const c = document.createElement('canvas'); c.width = 1; c.height = 1; return c; }
function drArtReset(L){ L.art = {specks: Array.from({length: 70}, (_, i) => ({x: hash2(i, 81) * VW, y: hash2(i, 82) * VH, z: 0.4 + hash2(i, 83) * 0.8})),
  rush: 0, near: Array.from({length: 14}, (_, i) => ({x: hash2(i, 91) * VW, y: hash2(i, 92) * VH, z: -0.35 - hash2(i, 93) * 0.3, w: 1 + (i % 3 === 0 ? 1 : 0)})), warm: 0, bub: []}; }
// the streaks nearest the camera: between it and him, soft (out of the focus: engine/depth.js), fast, long
const DR_NEAR = {blur: 1.4, z: -0.5};
const DR_RUSH = {speed: 1.1, near: 1.5, len: 0.9, a: 0.6};      // FAST held: how much quicker, longer and brighter the streaks go
function drArtTick(L){
  const A = L.art; if(!A) return;
  if(A.warm < 4){ const keys = [6, 7, 2, 9]; const k = keys[A.warm]; if(!MO_CACHE[k]) MO_CACHE[k] = motherArt(k / 10); A.warm++; }   // (her pictures, one a frame)
  const v = drHeadDown(L) ? L.v : 0;
  A.rush += ((drHeadDown(L) && L.boost && !L.on ? 1 : 0) - A.rush) * 0.12;                 // FAST held: the speed's signs race (the owner's)
  const rk = 1 + DR_RUSH.speed * A.rush;
  for(const s of A.specks){ s.y -= v * (1 + s.z) * rk + 0.15; s.x += Math.sin((s.y + s.x) * 0.02) * 0.1; if(s.y < -12){ s.y += VH + 24; s.x = Math.random() * VW; } }
  for(const s of A.near){ s.y -= v * 1.6 * depthK(s.z) * (1 + DR_RUSH.near * A.rush) + 0.2; s.x -= (L.vx || 0) * 0.6 * depthK(s.z); if(s.x < -4) s.x += VW + 8; if(s.x > VW + 4) s.x -= VW + 8;
    if(s.y < -60){ s.y += VH + 120; s.x = Math.random() * VW; } }
  if(drHeadDown(L) && frame % (A.rush > 0.5 ? 2 : 3) === 0) A.bub.push({x: P.x + 3 + Math.random() * 4, y: P.y + 2, life: 50});   // bubbles off his boots, left behind
  for(const b of A.bub){ b.y -= 0.4 + 1.2 * A.rush; b.x += Math.sin(b.life * 0.3) * 0.2; b.life--; } A.bub = A.bub.filter(b => b.life > 0);
}
// where her light is: his helmet (head down: the bottom of him)
function drHelm(){ const L = LEVEL;
  if(drHeadDown(L)) return {x: P.x + 5, y: P.y + P.h - 1};
  const F = playerFrame(), H = drHelmIn(F.img);                                            // upright: his helmet's middle, in the frame he's
  return {x: F.x + H.x, y: F.y + H.y}; }                                                    // drawn with (so she bobs with his walk)
const DR_HELM_AT = new WeakMap();
function drHelmIn(img){                                          // his helmet's middle in a frame: 5 under its top, between its sides there
  let H = DR_HELM_AT.get(img); if(H) return H;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data, op = (x, y) => d[(y * c.width + x) * 4 + 3] > 0;
  let top = 0; find: for(; top < c.height; top++) for(let x = 0; x < c.width; x++) if(op(x, top)) break find;
  let x0 = c.width, x1 = -1; for(let y = top + 1; y < Math.min(c.height, top + 7); y++) for(let x = 0; x < c.width; x++) if(op(x, y)){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  H = {x: Math.round((x0 + x1 + 1) / 2), y: top + 5}; DR_HELM_AT.set(img, H); return H; }
const drCols = () => jellyBleachCols(JELLY.bleach);
function drLightRGB(){ const b = JELLY.bleach, mix = (a, c) => a.split(',').map((v, i) => Math.round(+v + (+c.split(',')[i] - v) * b)).join(',');
  return [mix('180,255,240', DR_MILK_RGB), mix('80,230,200', DR_MILK_RGB), mix('30,140,130', '150,160,158')]; }

// ── the back: the water's dark, deeper and inkier the further down; the chamber's and the pocket's walls ──
function drawDRBack(L, cx, cy){
  const k = Math.min(1, cy / DR_YN), top = mixHex('#0a1c26', '#03080c', k), bot = mixHex('#061218', '#010406', k);
  const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  // far walls of the trench in the haze, slower than the world (parallax)
  ctx.fillStyle = mixHex('#0c1a22', '#040a0e', k);
  const far = ctx.fillStyle;
  for(let sy = 0; sy < VH; sy += 2){ const y = cy * 0.5 + sy, l = 40 + 18 * Math.sin(y * 0.006) + 10 * Math.sin(y * 0.017), r = 40 + 18 * Math.sin(y * 0.007 + 2) + 10 * Math.sin(y * 0.019 + 1);
    ctx.fillStyle = far; ctx.fillRect(0, sy, l, 2); ctx.fillRect(VW - r, sy, r, 2);
    const m = drMade(cy + sy), fy = Math.floor(y);                                            // their work far off in the haze, more of it deeper
    if(m > 0.2 && fy % 26 < 2){ ctx.fillStyle = `rgba(2,6,9,${(0.6 * m).toFixed(2)})`; ctx.fillRect(0, sy, l - 2, 1); ctx.fillRect(VW - r + 2, sy, r, 1); }
    if(m > 0.35 && fy % 78 < 2){ ctx.fillStyle = `rgba(120,255,230,${(0.1 * m).toFixed(3)})`; ctx.fillRect(l - 5, sy, 1, 1); ctx.fillRect(VW - r + 4, sy, 1, 1); } }
  { const m = drMade(cy + VH / 2); if(m > 0.5) for(const [fx, fw] of [[86, 9], [236, 12]]){ const a = (m - 0.5) * 0.5;   // far pillars of theirs, standing in the deep
      ctx.fillStyle = `rgba(14,26,32,${a.toFixed(2)})`; ctx.fillRect(fx, 0, fw, VH);
      for(let sy = -((cy * 0.4) % 240); sy < VH; sy += 240){ ctx.fillRect(fx - 4, sy, fw + 8, 6); } } }
  // the kelp's lights from far below, in the lights stretch: a glow rising out of the black
  const near = (cy - (DR_YN - 2600)) / 2600;
  if(near > 0 && cy < DR_YN + 100){ const a = Math.min(1, near) * 0.5, gy = VH + (DR_YN + 150 - cy - VH) * 0.15;
    DR_LIGHTS.forEach((Lt, i) => { const gr = ctx.createRadialGradient(Lt.x * 0.4 + 96, gy, 0, Lt.x * 0.4 + 96, gy, 140);
      gr.addColorStop(0, `rgba(${Lt.c.join(',')},${(a * 0.35).toFixed(3)})`); gr.addColorStop(1, `rgba(${Lt.c.join(',')},0)`); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH); }); }
  ctx.save(); ctx.translate(-cx, -cy);
  if(cy + VH > DR_YN){                                                                     // the chamber's back wall, the pocket's makers' stone
    drawDRHall(); drawDRWreck(L); }                                                       // their hall, the crawl space's duct, the pocket
  if(L.her.on && !L.her.gone && L.her.wedged) drDrawMother(L, L.her.y + 14);             // wedged in their collar: its stone over her lips
  ctx.restore();
}
// THE WRECK'S FIRST SIGHT, beyond the tunnel's mouth: a great dark hull lying on the bottom, a mast leaning out of it
// (a placeholder: the Wreck's own look comes with the Wreck)
function drawDRWreck(L){
  const x0 = DR_LIP, fl = DR_PK.floor, C = DR_WRECK_COL;
  { const g = ctx.createLinearGradient(0, DR_PK.roof - 200, 0, fl + 60);                    // its air: deep purple over, the blue under, cerise low
    g.addColorStop(0, '#07040e'); g.addColorStop(0.45, drRGB(drMix([7, 4, 14], C.purple, 0.32), 1)); g.addColorStop(0.75, drRGB(drMix([7, 4, 14], C.blue, 0.26), 1)); g.addColorStop(1, drRGB(drMix([7, 4, 14], C.cerise, 0.2), 1));
    ctx.fillStyle = g; ctx.fillRect(x0, DR_PK.roof - 200, DR_W - x0, 400); }
  ctx.fillStyle = '#100a18';
  ctx.beginPath(); ctx.moveTo(x0 + 40, fl + 60); ctx.quadraticCurveTo(x0 + 60, fl - 20, x0 + 150, fl - 30); ctx.lineTo(x0 + 300, fl - 24); ctx.lineTo(x0 + 320, fl + 60); ctx.fill();
  ctx.fillStyle = drRGB(drMix([16, 10, 24], C.cerise, 0.45), 1); ctx.fillRect(x0 + 60, fl - 22, 250, 1);   // her deck's edge, lit cerise from within
  ctx.fillStyle = '#1a1226'; ctx.fillRect(x0 + 60, fl - 21, 250, 2);
  ctx.save(); ctx.translate(x0 + 170, fl - 28); ctx.rotate(-0.25); ctx.fillStyle = '#140e1e'; ctx.fillRect(-2, -150, 4, 150); ctx.fillRect(-40, -110, 80, 3); ctx.fillRect(-28, -70, 56, 3);
  ctx.fillStyle = drRGB(drMix([20, 14, 30], C.cerise, 0.35), 1); ctx.fillRect(1, -150, 1, 150); ctx.restore();   // the mast, rimmed in it
  for(let i = 0; i < 6; i++){ ctx.fillStyle = drRGB(C.cerise, 0.35 + 0.2 * Math.sin(frame * 0.03 + i)); ctx.fillRect(x0 + 80 + i * 36, fl - 26, 2, 2); }   // her ports: the glow inside
}

// ── the terrain: the trench's walls row by row (the chase); the bottom's rock ──
function drawDRTerrain(L, cx, cy){
  if(cy < DR_YN + DR_NARROW.h){ drawDRWalls(cx, cy);
    if(cy < DR_JAM.y + DR_JAM.h + 8 && cy + VH > DR_JAM.y - 8){ ctx.save(); ctx.translate(-cx, -cy);   // their collar at the top of the narrowing
      for(const k of DR_ROCKS) if(k.jam) drawDRThroat(k, false); ctx.restore(); } }
  if(cy + VH > DR_YN){ ctx.save(); ctx.translate(-cx, -cy); const S = MAKERS_PALE, D = MAKERS_DARK, pat = drRockFill(0, 0);
    for(const s of DR.solids){ if(s === DR_DOOR || s.y > cy + VH || s.y + s.h < cy) continue;
      if(s.mat === 'stone'){ ctx.fillStyle = D.inner; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.fillStyle = S.face; ctx.fillRect(s.x, s.y, s.w, 2);
        ctx.fillStyle = S.lit; ctx.fillRect(s.x, s.y, s.w, 1); for(let x = s.x; x < s.x + s.w; x += 24){ ctx.fillStyle = D.seam; ctx.fillRect(x, s.y + 2, 1, 8); }
        for(let x = s.x; x < s.x + s.w; x++) if(hash2(x, 560) < 0.08){ ctx.fillStyle = S.chip; ctx.fillRect(x, s.y, 1 + (x & 1), 1); }
        if(s.h > 20){ ctx.fillStyle = MAKERS_TEAL(0.25 + 0.1 * Math.sin(frame * 0.05)); ctx.fillRect(s.x, s.y + 6, s.w, 1); } }   // her inlay, faint
      else if(s.mat === 'hatch') continue;
      else if(s.narrows){ drawDRThroat(s, false); }
      else {
        ctx.fillStyle = pat; ctx.fillRect(s.x, s.y, s.w, s.h);
        if(s.y === DR_CH.floor){ for(let x = s.x; x < s.x + s.w; x++){ const kx = x % 24;          // their paving
            ctx.fillStyle = kx === 0 ? S.ink : hash2(x, 561) < 0.08 ? S.chip : S.lit; ctx.fillRect(x, s.y, 1, 1); ctx.fillStyle = kx === 0 ? S.ink : S.shade; ctx.fillRect(x, s.y + 1, 1, 2);
            ctx.fillStyle = S.ink; ctx.fillRect(x, s.y + 3, 1, 1); ctx.fillStyle = D.inner; ctx.fillRect(x, s.y + 4, 1, 6); ctx.fillStyle = D.band; ctx.fillRect(x, s.y + 10, 1, 1); } }
        else { ctx.fillStyle = DR_ROCK.rim2; ctx.fillRect(s.x, s.y + s.h - 1, s.w, 1); ctx.fillStyle = DR_ROCK.ink; ctx.fillRect(s.x, s.y + s.h - 2, s.w, 1); } } }   // (a ceiling: its underside)
    drawDRLock(L);
    ctx.restore(); }
}

// the narrows as their throat: a collar of the spouts' pale stone the trench pinches into; broken through, its stumps
function drawDRThroat(s, broken){
  const S = MAKERS_PALE, D = MAKERS_DARK, left = s.x < 100, lane = left ? s.x + s.w : s.x;
  let x0 = s.x, x1 = s.x + s.w; if(broken){ if(left) x1 = s.x + 40; else x0 = s.x + s.w - 40; }
  for(let x = x0; x < x1; x++){ const end = broken && (left ? x > x1 - 7 : x < x0 + 6), d = end ? (left ? x - (x1 - 7) : x0 + 6 - x) : 0, c = end ? Math.floor(hash2(x, 562) * 3 + d * 1.2) : 0;
    const t = s.y + c, b = s.y + s.h - (end ? Math.floor(c * 0.6) : 0);
    ctx.fillStyle = S.ink; ctx.fillRect(x, t - 1, 1, b - t + 1);
    ctx.fillStyle = D.inner; ctx.fillRect(x, t + 4, 1, Math.max(0, b - t - 7));
    if(!c){ ctx.fillStyle = S.lit; ctx.fillRect(x, t, 1, 1); ctx.fillStyle = hash2(x, 563) < 0.1 ? S.chip : S.face; ctx.fillRect(x, t + 1, 1, 2); ctx.fillStyle = S.shade; ctx.fillRect(x, t + 3, 1, 1); }
    else { ctx.fillStyle = '#2a3a44'; ctx.fillRect(x, t, 1, 3); }
    ctx.fillStyle = S.shade; ctx.fillRect(x, b - 3, 1, 2); ctx.fillStyle = S.ink; ctx.fillRect(x, b - 1, 1, 1);
    if(!end){ ctx.fillStyle = broken || hash2(x >> 3, 564) < 0.2 ? D.dead : MAKERS_TEAL(0.2 + 0.25 * Math.max(0, Math.sin(frame * 0.06 - x * 0.08))); ctx.fillRect(x, s.y + 11, 1, 1); }
    if((x - s.x) % 20 === 0 && !end){ ctx.fillStyle = S.ink; ctx.fillRect(x, t + 4, 1, b - t - 7); } }
  if(!broken){ const ex = left ? lane - 5 : lane;                                                // its lip, facing the gap: pale, her glyph
    for(let i = 0; i < 5; i++){ ctx.fillStyle = S.ink; ctx.fillRect(ex + i, s.y - 1, 1, s.h); ctx.fillStyle = i === (left ? 4 : 0) ? S.ink : i === (left ? 3 : 1) ? S.lit : S.face; ctx.fillRect(ex + i, s.y, 1, s.h - 1); }
    drawMakersGlyph(left ? lane - 10 : lane + 9, s.y + 8, 0.3 + 0.2 * Math.sin(frame * 0.05)); }
}

// THE HATCHES AND THE LOCK (the owner's: how the wet becomes dry). The outer hatch at the crawl's mouth, their dark
// stone in a pale frame, her glyph on its lintel, its thread waking as the kelp's taken; the inner one over the shaft;
// their grates in the lock's floor; the water draining away, its surface falling, swirling over the grates
function drawDRLock(L){
  const S = MAKERS_PALE, D = MAKERS_DARK, F = DR_CH.floor, H = DR_HATCH, H2 = DR_HATCH2;
  const wake = L.kelpGot ? Math.min(1, (L.hatchT || 999) / 40) : 0, g = L.lockDone ? 0.25 : wake * (0.55 + 0.25 * Math.sin(frame * 0.08));
  // the lock's water, draining
  const lv = drLockWater(L);
  if(lv != null){ const a = Math.min(0.32, (L.lock.t - DR_LOCK.drain[0]) / 30 * 0.32);
    ctx.fillStyle = `rgba(30,84,104,${a.toFixed(3)})`;
    const dy = Math.max(lv, DR_CRAWL.roof); if(dy < F) ctx.fillRect(H.x0 + H.w, dy, DR_SHAFT.x0 - H.x0 - H.w, F - dy); ctx.fillRect(DR_SHAFT.x0, lv, DR_SHAFT.x1 - DR_SHAFT.x0, F - lv);
    for(let x = lv >= DR_CRAWL.roof ? H.x0 + H.w : DR_SHAFT.x0; x < DR_SHAFT.x1; x++){ const w = Math.sin(x * 0.45 + frame * 0.12); ctx.fillStyle = w > 0.5 ? 'rgba(160,210,220,0.7)' : 'rgba(70,130,150,0.5)'; ctx.fillRect(x, Math.round(lv), 1, 1); } }
  // their grates in its floor
  for(const gx of [DR_CRAWL.x0 + 26, DR_CRAWL.x0 + 58]){ ctx.fillStyle = S.ink; ctx.fillRect(gx - 1, F, 10, 2); ctx.fillStyle = D.seam; for(let i = 0; i < 8; i += 2) ctx.fillRect(gx + i, F, 1, 2);
    if(lv != null) for(let k = 0; k < 3; k++){ const a = frame * 0.3 + k * 2.1; ctx.fillStyle = 'rgba(150,200,210,0.5)'; ctx.fillRect(Math.round(gx + 4 + Math.cos(a) * 4), F - 1 - (k & 1), 1, 1); } }
  // the outer hatch: a heavy slab of their dark stone in a pale frame, her glyph on it; it slides up into the rock
  const R0 = DR_CRAWL.roof, fx = H.x0 - 4;
  ctx.fillStyle = S.ink; ctx.fillRect(fx - 1, R0 - 7, 4, F - R0 + 7); ctx.fillRect(fx - 1, R0 - 8, H.w + 7, 1);          // its frame: a jamb, a lintel
  ctx.fillStyle = S.face; ctx.fillRect(fx, R0 - 7, 3, F - R0 + 7); ctx.fillStyle = S.lit; ctx.fillRect(fx, R0 - 7, 1, F - R0 + 7);
  ctx.fillStyle = S.shade; ctx.fillRect(fx + 3, R0 - 7, H.w + 3, 6); ctx.fillStyle = S.lit; ctx.fillRect(fx, R0 - 7, H.w + 6, 1); ctx.fillStyle = S.ink; ctx.fillRect(fx + 3, R0 - 1, H.w + 3, 1);
  for(let y = R0 + 3; y < F; y += 6){ ctx.fillStyle = S.chip; ctx.fillRect(fx + 1, y, 1, 1); }                                // its rivets
  drawMakersGlyphSmall(H.x0 + 4, R0 - 6, 0.25 + 0.65 * wake);
  const hh = Math.round(H.h0 * (1 - H.open));
  if(hh > 0){ const y0 = R0, x = H.x0, w = H.w;
    ctx.fillStyle = S.ink; ctx.fillRect(x, y0, w, hh); ctx.fillStyle = D.inner; ctx.fillRect(x + 1, y0, w - 2, hh - 1);
    ctx.fillStyle = D.edge; ctx.fillRect(x + 1, y0, 1, hh - 1);
    for(let y = y0 + hh - 7; y > y0; y -= 7){ ctx.fillStyle = D.band; ctx.fillRect(x + 1, y, w - 2, 1); }                   // its bands
    ctx.fillStyle = S.lit; ctx.fillRect(x, y0 + hh - 2, w, 1); ctx.fillStyle = S.shade; ctx.fillRect(x, y0 + hh - 1, w, 1); // its pale foot
    const gy = y0 + hh - 13; if(gy > y0) drawMakersGlyphSmall(x + 4, gy, g > 0.05 ? g : 0.12);                               // her glyph on it, lit as it wakes
    ctx.fillStyle = g > 0.05 ? MAKERS_TEAL(g * 0.8) : D.dead; ctx.fillRect(x + w - 2, y0, 1, Math.max(0, hh - 3)); }          // its seam's thread
  // the inner hatch over the shaft: the pale stone, sliding west into the wall
  const ww = Math.round(H2.w0 * (1 - H2.open));
  if(ww > 0){ const y0 = DR_PK.floor;
    ctx.fillStyle = S.ink; ctx.fillRect(H2.x0, y0 - 1, ww, 4); ctx.fillStyle = S.face; ctx.fillRect(H2.x0, y0, ww, 2); ctx.fillStyle = S.lit; ctx.fillRect(H2.x0, y0, ww, 1);
    ctx.fillStyle = L.lock && L.lock.t > DR_LOCK.drain[1] ? MAKERS_TEAL(0.6 + 0.3 * Math.sin(frame * 0.2)) : D.dead; ctx.fillRect(H2.x0 + 2, y0 + 2, Math.max(0, ww - 4), 1); }
}

// ── the world: the rocks, the kelp and its lights, the mural, her door, the watchers ──
function drawDRRock(k){
  if(k.slab) return drawDRRock0(k);
  const l = Math.min(drWL(k.y), drWL(k.y + k.h)), r = Math.max(drWR(k.y), drWR(k.y + k.h));   // in the lane only: the rest is in the wall
  if(k.x + k.w < l - 2 || k.x > r + 2) return;
  ctx.save(); ctx.beginPath(); ctx.rect(l - 3, k.y - 2, r - l + 6, k.h + 4); ctx.clip(); drawDRRock0(k); ctx.restore();
}
function drawDRRock0(k){
  if(k.sp){ drawDRMade(k, k.loose < 0 ? 1 : -1, false, k.go === 1 ? 1 : 0);                 // their sliding slab (lit as it slides)
    if(k.go === 1 && frame % 3 === 0) burst(k.loose < 0 ? Math.round(k.x) + 2 : Math.round(k.x + k.w) - 2, k.y + Math.random() * k.h, '#3a4a58', 1); return; }
  if(k.wall) return drawDRMade(k, k.wall < 0 ? 1 : -1, true, 0);                              // a beam of theirs, broken off
  if(k.loose) return drawDRRaw(k, k.loose);                                                   // her rage's rock, out of the wall
  if(k.y >= DR_ST[4].y0) return drawDRMade(k, 0, true, 0);                                    // a fallen block of theirs
  drawDRRaw(k, 0);                                                                            // a boulder
}
function drawDRWorld(L){
  const cy = camY;
  for(const k of DR_ROCKS){ if(k.y > cy + VH + 4) break; if(k.y + k.h < cy - 4 || k.slab) continue; drawDRRock(k); }
  if(cy + VH > DR_YN){
    // the kelp's four lights, on stones round it; the kelp in the middle
    { const fl = L.take && L.take.t >= DR_TAKE.flare[0] && L.take.t < DR_TAKE.flare[1] ? Math.sin((L.take.t - DR_TAKE.flare[0]) / (DR_TAKE.flare[1] - DR_TAKE.flare[0]) * Math.PI) : 0;
      const a = 0.14 + 0.06 * Math.sin(frame * 0.03) + 0.7 * fl;                               // her glyph, great, high over the shrine
      ctx.fillStyle = MAKERS_TEAL(a); for(const [dx, dy] of MAKERS_GLYPH) ctx.fillRect(DR_KELP.x + dx * 4 - 1, DR_CH.floor - 104 + dy * 4, 3, 3);
      if(fl > 0) visGlow(DR_KELP.x, DR_CH.floor - 96, 22, 0.5 * fl, JELLY_COL[1]); }
    drawDRBasin(); DR_LIGHTS.forEach((Lt, i) => drawDRLamp(Lt, i));
    // the mural, in a makers' frame on the pocket's back wall
    const M = DR_MURAL, t = L.mural ? L.mural.t : L.muralDone ? 9999 : 0;
    ctx.fillStyle = MAKERS_PALE.ink; ctx.fillRect(M.x - 1, M.y - 1, M.w + 2, M.h + 2);            // (its stone: drawn once with the hall)
    drawMuralPanel(M, L.muralDone || (L.mural && t >= DR_END.reach[1]), muralEndCol(t, DR_MURAL_END), L.mural && t >= DR_END.reach[1] && t < DR_END.drain[1] ? 0.7 : 0);
    if(L.mural){ const g = muralHintGlow(t, DR_MURAL_END); if(g > 0){ const [dx, dy] = MURAL_SPOTS[3]; visGlow(M.x + M.w / 2 + dx, M.y + M.h / 2 + dy, 9, 0.5 * g, MURAL_INGR[3][0]); }   // the pearl, where next (as the Reef's kelp)
      if(t >= DR_END.lit && t < DR_END.lit + 40){ const [dx, dy] = MURAL_SPOTS[2]; visGlow(M.x + M.w / 2 + dx, M.y + M.h / 2 + dy, 10, 0.5 * (1 - (t - DR_END.lit) / 40), MURAL_INGR[2][0]); } }   // the kelp, locked in
    drawDRWrack(L);
    drawMakersConduit({x0: DR_TUN.x0, x1: DR_TUN.x1, top: DR_TUN.roof, bot: DR_PK.floor, wall: 4, ribs: 42, wake: Math.min(1, DR_DOOR.open / 60), plaqueEvery: 2, broken: 3, split: 1,
      cracks: [[DR_TUN.x0 + 30, false, 8], [DR_TUN.x0 + 110, true, 6]]});                   // the tunnel: their conduit, waking as her door opens
    drawMakersFrame(DR_DOOR, REEF_STONE, DR_PK.floor); drawAlienDoor(DR_DOOR); }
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
const DR_BELL = {w: 13, h: 9, up: 5, tend: 1};                  // her bell sealed over his helmet, upright: its crown just over his, its rim at the helmet's foot
function drHelmBell(){ const h = drHelm(); CANOPY_COL = drCols(); ctx.globalAlpha = 0.8; drawCanopy(h.x, h.y - DR_BELL.up, DR_BELL.w, DR_BELL.h, DR_BELL.tend, null); ctx.globalAlpha = 1; CANOPY_COL = JELLY_COL; }
function drTentacle(s, e, t){
  const C = drCols(), n = 20, ex = s.x + (e.x - s.x) * t, ey = s.y + (e.y - s.y) * t; let x0 = s.x, y0 = s.y;
  for(let i = 1; i <= n; i++){ const u = i / n, x = s.x + (ex - s.x) * u + Math.sin(u * 7 - frame * 0.25) * 2 * (1 - u) * t, y = s.y + (ey - s.y) * u - Math.sin(u * Math.PI) * 8 * t;
    line(x0, y0, x, y, i > n - 3 ? C[0] : C[1]); x0 = x; y0 = y; } }
function drawDRFront(L){
  if(camY + VH > DR_YN){ const kp = drKelpAt(L); if(kp){ drawKelpStrand(Math.round(kp.x), Math.round(kp.y) - 5, 2); } }   // in front: he lands on it
  if(drHeadDown(L) && !(L.gulp && L.gulp.t >= DR_GULP.shut && L.gulp.t < DR_GULP.out)){
    for(const b of L.art.bub){ ctx.fillStyle = b.life > 25 ? '#8abac2' : '#4a7a84'; ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1); }
    const flip = L.mode === 'flip' ? Math.PI * (1 - ease(L.flip / DR_FLIP)) : Math.PI - L.vx * 0.24;
    drDrawDiver(P.x + 5, P.y + 11, flip, 4 + L.v * 1.5 + 2 * L.art.rush); }   // (her tentacles streaming back harder, FAST held)
  else if(L.helm && !(L.gulp && L.gulp.t >= DR_GULP.shut && L.gulp.t < DR_GULP.out) && !L.slide) drHelmBell();
  if(L.slide){ const u = ease(L.slide.t / DR_SLIDE), h = drHelm(), pk = {x: P.x + 5 - P.dir * 5, y: P.y + P.h - 12};   // off his helmet, down onto his back
    CANOPY_COL = drCols(); drawCanopy(h.x + (pk.x - h.x) * u, h.y - DR_BELL.up + (pk.y - h.y) * u, DR_BELL.w - 4 * u, DR_BELL.h - 3 * u, DR_BELL.tend + Math.round(u), null); CANOPY_COL = JELLY_COL; }
  if(L.take){ const t = L.take.t, T = DR_TAKE, r = t < T.reach[1] ? (t - T.reach[0]) / (T.reach[1] - T.reach[0]) : t < T.pull[1] ? 1 : Math.max(0, 1 - (t - T.pull[1]) / 30);
    if(r > 0) drTentacle(drHelm(), {x: DR_KELP.x, y: DR_KELP.y - 16}, Math.min(1, r)); }
  if(L.mural){ const t = L.mural.t, T = DR_END, r = t < T.reach[0] ? 0 : t < T.reach[1] ? (t - T.reach[0]) / (T.reach[1] - T.reach[0]) : t < T.drain[1] ? 1 : Math.max(0, 1 - (t - T.drain[1]) / 30);
    if(r > 0) drTentacle(drHelm(), {x: DR_MURAL.x + DR_MURAL.w / 2, y: DR_MURAL.y + DR_MURAL.h / 2}, r); }
  drawAlienDoorReach(DR_DOOR);
  if(L.her.on && !L.her.gone && !L.her.wedged) drDrawMother(L, L.her.y);
}
// HER, from above: the Shallows' level 4's mother, turned jaws down, vibrating with rage; her eyes squeezed shut
function drDrawMother(L, tipsY){
  const Q = L.gulp, C = L.crash;
  let key = L.her.wedged ? (C && C.t < DR_CRASH.free && (C.t >> 3) & 1 ? 9 : 2) : (frame >> 1) & 1 ? 6 : 7;      // wedged: snapping at the gap she can't pass
  if(Q && Q.t < DR_GULP.black) key = 2;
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
  if(cy + VH > DR_YN){ DR_LIGHTS.forEach((Lt, i) => { hole(Lt.x - cx, drLampTop(i) + 5 - cy, 64, 0.85); hole(Lt.x - cx, DR_CH.floor - cy, 30, 0.5); });
    if(!L.kelpGot) hole(DR_KELP.x - cx, DR_KELP.y - 20 - cy, 40, 0.7);
    if(L.kelpGot) hole(DR_HATCH.x0 + 3 - cx, DR_CRAWL.roof + 6 - cy, L.lockDone ? 20 : 28, 0.55);   // the hatch, woken
    if(L.lock || L.lockDone) hole(DR_SHAFT.x0 + 12 - cx, DR_CH.floor - 12 - cy, 34, 0.5);
    if(DR_DOOR.h <= 0) hole(DR_LIP + 120 - cx, DR_PK.floor - 50 - cy, 200, 0.7);          // the Wreck's light beyond the tunnel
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
  if(cy + VH > DR_YN){ drawDRLampLight(cx, cy); drawDRWreckLight(L, cx, cy); }
  if(L.take && L.take.t >= DR_TAKE.flare[0] && L.take.t < DR_TAKE.flare[1]){ const h = drHelm(), a = Math.sin((L.take.t - DR_TAKE.flare[0]) / (DR_TAKE.flare[1] - DR_TAKE.flare[0]) * Math.PI);   // its green flaring through her
    const gr = ctx.createRadialGradient(h.x - cx, h.y - cy, 0, h.x - cx, h.y - cy, 50); gr.addColorStop(0, `rgba(110,240,130,${(0.6 * a).toFixed(3)})`); gr.addColorStop(1, 'rgba(110,240,130,0)');
    ctx.fillStyle = gr; ctx.fillRect(h.x - cx - 50, h.y - cy - 50, 100, 100); }
  if(cy < DR_YN && !inHer) drawDRWallLight(cx, cy);
  ctx.restore();
  if(L.birds && !inHer) for(const b of L.birds){ const x = b.x - cx, y = b.y - cy - (b.up ? 8 : 0); if(x < -10 || x > VW + 10 || y < -10 || y > VH + 10 || (L.inPocket && !b.up)) continue;
    visGlow(x, y, 7, 0.14, JELLY_COL[1]); }                                                   // the watchers: a faint glow of her colour
  if(drHeadDown(L)){ const v = L.v, R = L.art.rush, lk = 1 + DR_RUSH.len * R, ak = 1 + DR_RUSH.a * R;
    for(const s of L.art.specks){ const len = Math.max(1, Math.round(v * 2.4 * s.z * lk));   // the water smearing past
    ctx.fillStyle = `rgba(150,190,200,${((0.08 + 0.1 * s.z) * ak).toFixed(2)})`; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, len); }
    const a = Math.max(0, Math.min(1, (v - 0.8) / 1.5));                                     // the near ones, soft, only at speed
    if(a > 0) depthLayer(DR_NEAR.z, () => { for(const s of L.art.near){ const k = depthK(s.z), len = Math.round(v * 7 * k * lk);
      ctx.fillStyle = `rgba(170,210,220,${(0.16 * a * k * ak).toFixed(3)})`; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.w + 1, len); } }, {blur: DR_NEAR.blur, haze: null}); }
}
// ── THE WRECK'S COLOURS, creeping in (the owner's, 2026-12-13): cerise, deep purple, blue, ahead of the Wreck in
// full. Faint at the mural (its light falling across it from the east), leaking round her door's edges, the tunnel
// filling with it as she opens the door, stronger at the lip. Never on her: her white stays pure ──
const DR_WRECK_COL = {cerise: [236, 52, 128], purple: [78, 26, 120], blue: [40, 72, 176]};
function drawDRWreckLight(L, cx, cy){
  if(cx + VW < DR_MURAL.x - 60) return;
  const C = DR_WRECK_COL, D = DR_DOOR, fl = DR_PK.floor - cy, open = Math.min(1, D.open / 60), br = 0.85 + 0.15 * Math.sin(frame * 0.021);
  const rad = (x, y, r, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, drRGB(c, a)); g.addColorStop(1, drRGB(c, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  const dx = D.x + 6 - cx;
  rad(dx, DR_PK.roof + 14 - cy, 240, C.purple, 0.12 * br);                                 // the pocket's east, a deep purple under its roof
  rad(dx + 20, fl - 50, 200, C.blue, 0.06 * br);                                           // the blue, low
  rad(dx, fl - 16, 230 + 60 * open, C.cerise, (0.07 + 0.08 * open) * br);                  // cerise across the floor, as far as the mural
  if(D.h > 0){ const a = (0.32 + 0.12 * Math.sin(frame * 0.05)) * br;                      // her door's edges: the light leaking round it
    ctx.fillStyle = drRGB(C.cerise, a); ctx.fillRect(D.x - cx - 1, D.y0 - cy, 1, D.h0); ctx.fillRect(D.x + D.w - cx, D.y0 - cy, 1, D.h0); ctx.fillRect(D.x - cx, D.y0 - cy - 1, D.w, 1);
    ctx.fillStyle = drRGB(C.cerise, a * 0.6); ctx.fillRect(D.x - cx - 3, fl - 1, D.w + 6, 1); }
  { const mx = DR_MURAL.x + DR_MURAL.w - cx, my = DR_MURAL.y + DR_MURAL.h / 2 - cy;       // on the mural: just creeping in, from its east side
    rad(mx + 10, my + 4, 64, C.cerise, 0.16 * br); rad(mx - 22, my - 26, 56, C.purple, 0.16 * br); rad(mx - 54, my + 20, 48, C.blue, 0.1 * br);
    ctx.fillStyle = drRGB(C.cerise, 0.45 * br); ctx.fillRect(mx + 6, DR_MURAL.y + 1 - cy, 1, DR_PK.floor - DR_MURAL.y - 1); }   // its stone's east edge, catching it
  if(open > 0){ const x0 = DR_TUN.x0 - cx, x1 = DR_LIP - cx, g = ctx.createLinearGradient(x0, 0, x1, 0);   // the tunnel filling with it
    g.addColorStop(0, drRGB(C.cerise, 0.04 * open)); g.addColorStop(0.7, drRGB(C.cerise, 0.14 * open)); g.addColorStop(1, drRGB(C.cerise, 0.18 * open));
    ctx.fillStyle = g; ctx.fillRect(x0, DR_PK.roof - cy, x1 - x0, DR_PK.floor - DR_PK.roof);
    rad(DR_LIP - cx, fl - 20, 90, C.cerise, 0.22 * open * br); rad(DR_LIP + 140 - cx, fl - 30, 160, C.blue, 0.12 * open); }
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

// ═══ THE MAKERS' WORK in the Deep Run (the owner's, 2026-12-12: the level in their visual language, game/makers-art.js;
// more of it the deeper he goes). Raw rock at the top, with only their sliding slabs in it; then a buried piece of
// their wall here and there; then their lining showing through the walls in runs, collared in the spouts' pale stone,
// a teal thread down it, pulses running down the way he's going; at the bottom their hall, whole: the kelp's shrine
// under its four lamps, the pocket, the tunnel. Aged, as all their work is: chipped, stained, cracked, dead and
// flickering inlay, dead weed; the mural draped in wrack, a tide line where the sea once stood in the pocket ──
const DR_MADE = [[1600, 0], [5600, 0.28], [10000, 0.62], [14400, 0.92], [DR_YN, 1]];
function drMade(y){ if(y <= DR_MADE[0][0]) return 0;
  for(let i = 1; i < DR_MADE.length; i++){ const [y1, m1] = DR_MADE[i], [y0, m0] = DR_MADE[i - 1]; if(y < y1) return m0 + (m1 - m0) * (y - y0) / (y1 - y0); }
  return 1; }
const DR_SEG = 44, DR_LW = 12;                                  // their lining: panels DR_SEG tall, DR_LW deep into the wall
const DR_LINED = new Map();                                       // (worked out once a panel)
function drLined(seg, side){ const key = seg * 2 + (side > 0 ? 1 : 0); let v = DR_LINED.get(key); if(v !== undefined) return v;
  const m = drMade(seg * DR_SEG + DR_SEG / 2);
  v = m > 0 && hash2(seg >> 2, side * 13 + 401) * 0.55 + hash2(seg, side * 13 + 402) * 0.45 < m * 1.08 - 0.04;   // (in runs)
  DR_LINED.set(key, v); return v; }
const DR_TEALS = Array.from({length: 41}, (_, i) => MAKERS_TEAL(i / 40)), drTeal = g => DR_TEALS[Math.max(0, Math.min(40, Math.round(g * 40)))];
const DR_GLOWS = Array.from({length: 41}, (_, i) => [`rgba(120,255,230,${(i / 40 * 0.75).toFixed(2)})`, `rgba(60,200,180,${(i / 40 * 0.22).toFixed(3)})`]);
function drRelic(seg, side){ const m = drMade(seg * DR_SEG); return m > 0 && m < 0.7 && !drLined(seg, side) && hash2(seg, side * 7 + 411) < 0.14 + m * 0.25; }
function drInlayG(y, seg, side, m){                              // their thread: dead in stretches (-1), one flickering, pulses running down
  if(hash2(seg, side * 5 + 440) < 0.3) return -1;
  const run = ((y - frame * 2.4) % 160 + 160) % 160; let g = 0.22 + 0.7 * Math.max(0, 1 - run / 30) * (0.4 + 0.6 * m);
  if(hash2(seg, side * 5 + 441) < 0.1) g *= ((frame >> 2) + seg) % 5 < 2 ? 1 : 0.2;
  return g; }
function drInlay(y, seg, side, m){ const g = drInlayG(y, seg, side, m); return g < 0 ? MAKERS_DARK.dead : drTeal(g); }
// their thread's light, through the dark (drawDRGlow, added): the same rows as drawDRWalls
function drawDRWallLight(cx, cy){
  for(let sy = 0; sy < VH; sy++){ const y = cy + sy; if(y >= DR_YN) break;
    const seg = Math.floor(y / DR_SEG), k = y - seg * DR_SEG; if(k < 9 || k > DR_SEG - 9) continue;
    const m = drMade(y), nook = y >= DR_NOOK.y0 - 10 && y < DR_NOOK.y1 + 10;
    for(const side of [-1, 1]){ if(!drLined(seg, side) || (side < 0 && nook)) continue;
      const g = drInlayG(y, seg, side, m); if(g < 0.2) continue;
      const x = side < 0 ? Math.round(drWL(y)) - cx - 7 : Math.round(drWR(y)) - cx + 6;
      const G = DR_GLOWS[Math.min(40, Math.round(g * 40))];
      ctx.fillStyle = G[0]; ctx.fillRect(x, sy, 1, 1); ctx.fillStyle = G[1]; ctx.fillRect(x - 2, sy, 2, 1); ctx.fillRect(x + 1, sy, 2, 1); } }
}

// the rock, a texture anchored to the world (so it streams past him)
let DR_ROCK_PAT = null;
function drRockPat(){
  if(DR_ROCK_PAT) return DR_ROCK_PAT;
  const N = 64, c = document.createElement('canvas'); c.width = N; c.height = N; const g = c.getContext('2d');
  const vn = (x, y, s, k) => { const gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy, m = N / s,
    h = (i, j) => hash2(((gx + i) % m + m) % m + k, ((gy + j) % m + m) % m + k * 3), sm = u => u * u * (3 - 2 * u);
    const a = h(0, 0) + (h(1, 0) - h(0, 0)) * sm(fx), b = h(0, 1) + (h(1, 1) - h(0, 1)) * sm(fx); return a + (b - a) * sm(fy); };
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){ const n = vn(x, y, 16, 700) * 0.6 + vn(x, y, 8, 710) * 0.3 + hash2(x, y + 720) * 0.1;
    g.fillStyle = n < 0.36 ? '#0c131a' : n < 0.55 ? '#111921' : n < 0.7 ? '#151e27' : '#19232d'; g.fillRect(x, y, 1, 1); }
  g.fillStyle = '#070b10';
  for(let k = 0; k < 7; k++){ let x = Math.floor(hash2(k, 730) * N), y = Math.floor(hash2(k, 731) * N);   // cracks
    for(let j = 0; j < 9 + k % 4 * 3; j++){ g.fillRect((x + N) % N, (y + N) % N, 1, 1); y++; if(hash2(k, j + 732) < 0.5) x += hash2(j, k + 733) < 0.5 ? -1 : 1; } }
  g.fillStyle = '#233140'; for(let k = 0; k < 18; k++) g.fillRect(Math.floor(hash2(k, 740) * N), Math.floor(hash2(k, 741) * N), 1, 1);   // glints
  return DR_ROCK_PAT = ctx.createPattern(c, 'repeat'); }
function drRockFill(ox, oy){ const p = drRockPat(); p.setTransform(new DOMMatrix([1, 0, 0, 1, -ox, -oy])); return p; }

// the walls in the chase, row by row: rock, or their lining set into it (screen coordinates; cx, cy the camera)
function drawDRWalls(cx, cy){
  const pat = drRockFill(cx, cy), S = MAKERS_PALE, D = MAKERS_DARK, segs = new Set(), rows = [];
  for(let sy = 0; sy < VH; sy++){ const y = cy + sy; if(y >= DR_YN + DR_NARROW.h) break;     // first, each row's edges and its lining's depth
    const l = Math.round(drWL(y)) - cx, r = Math.round(drWR(y)) - cx, seg = Math.floor(y / DR_SEG), k = y - seg * DR_SEG, nook = y >= DR_NOOK.y0 - 10 && y < DR_NOOK.y1 + 10, w = [0, 0];
    for(const side of [-1, 1]) if(drLined(seg, side) && !(side < 0 && nook)){ let v = DR_LW; segs.add(seg * 2 + (side > 0 ? 1 : 0));
      if(!drLined(seg - 1, side) && k < 8) v -= Math.floor(hash2(y, side + 420) * (8 - k) * 1.6);   // ragged where it broke off
      if(!drLined(seg + 1, side) && k > DR_SEG - 9) v -= Math.floor(hash2(y, side + 421) * (k - DR_SEG + 9) * 1.6);
      w[side < 0 ? 0 : 1] = Math.max(0, v); }
    rows.push({y, l, r, seg, k, w}); }
  ctx.fillStyle = pat;                                                                         // the rock: one shape a side
  for(const side of [0, 1]){ if(!rows.length) break; const edge = side ? VW : 0;
    ctx.beginPath(); ctx.moveTo(edge, 0);
    rows.forEach((R, sy) => { const x = side ? Math.min(VW, R.r + R.w[1]) : Math.max(0, R.l - R.w[0]); ctx.lineTo(x, sy); ctx.lineTo(x, sy + 1); });
    ctx.lineTo(edge, rows.length); ctx.closePath(); ctx.fill(); }
  rows.forEach((R, sy) => { const {y, l, r, seg, k} = R, m = drMade(y), dl = sy ? rows[sy - 1].l : Math.round(drWL(y - 1)) - cx, dr = sy ? rows[sy - 1].r : Math.round(drWR(y - 1)) - cx;
    for(const side of [-1, 1]){
      const w = R.w[side < 0 ? 0 : 1];
      if(w < 4){                                                                               // the rock's lit rim
        if(side < 0){ ctx.fillStyle = DR_ROCK.rim; ctx.fillRect(l - 1, sy, 1 + Math.max(0, l - dl), 1); ctx.fillStyle = DR_ROCK.rim2; ctx.fillRect(l - 3, sy, 2, 1); }
        else { ctx.fillStyle = DR_ROCK.rim; ctx.fillRect(r, sy, 1 + Math.max(0, dr - r), 1); ctx.fillStyle = DR_ROCK.rim2; ctx.fillRect(r + 1, sy, 2, 1); }
        continue; }
      const x0 = side < 0 ? l - w : r, at = i => side < 0 ? l - 1 - i : r + i;              // at(i): i in from the lane's edge
      if(k < 2){ ctx.fillStyle = k ? S.shade : S.lit; ctx.fillRect(x0, sy, w, 1); ctx.fillStyle = S.ink; ctx.fillRect(at(w), sy, 1, 1);   // a collar of pale stone
        if(hash2(seg, side + 431) < 0.35){ ctx.fillStyle = S.chip; ctx.fillRect(at(1 + Math.floor(hash2(seg, side + 432) * (w - 3))), sy, 2, 1); }
        continue; }
      ctx.fillStyle = D.seam; ctx.fillRect(at(w), sy, 1, 1);                                   // where it meets the rock
      ctx.fillStyle = k % 11 === 2 ? D.ring : D.inner; side < 0 ? ctx.fillRect(x0, sy, w - 3, 1) : ctx.fillRect(r + 3, sy, w - 3, 1);
      ctx.fillStyle = D.band; side < 0 ? ctx.fillRect(l - 3, sy, 2, 1) : ctx.fillRect(r + 1, sy, 2, 1);
      ctx.fillStyle = drInlay(y, seg, side, m); ctx.fillRect(at(6), sy, 1, 1);               // her thread
      const chip = hash2(y, side + 430) < 0.07;
      ctx.fillStyle = chip ? D.chip : D.edge;
      if(side < 0) ctx.fillRect(l - 1, sy, 1 + Math.max(0, l - dl), 1); else ctx.fillRect(r, sy, 1 + Math.max(0, dr - r), 1); } });
  // per panel: stains from its collar, a plaque now and then, dead weed hanging into the lane; buried pieces in the rock
  const s0 = Math.floor((cy - 20) / DR_SEG), s1 = Math.floor((cy + VH) / DR_SEG);
  for(let seg = s0; seg <= s1; seg++) for(const side of [-1, 1]){
    const y = seg * DR_SEG, sy = y - cy, ym = y + DR_SEG / 2; if(y >= DR_YN - 10) continue;
    const e = side < 0 ? Math.round(drWL(ym)) - cx : Math.round(drWR(ym)) - cx, at = i => side < 0 ? e - 1 - i : e + i;
    if(segs.has(seg * 2 + (side > 0 ? 1 : 0))){
      for(let s = 0; s < 3; s++){ if(hash2(seg * 3 + s, side + 450) > 0.55) continue; const n = 3 + Math.floor(hash2(seg + s, side + 451) * 12);
        ctx.fillStyle = MAKERS_STAIN; ctx.fillRect(at(2 + Math.floor(hash2(seg, s + side + 452) * 8)), sy + 2, 1, n); }
      if(hash2(seg, side + 453) < 0.16){ const dead = hash2(seg, side + 454) < 0.4;
        drawMakersPlaque(at(6), sy + 14, dead ? 0.1 : 0.45 + 0.4 * Math.max(0, Math.sin(frame * 0.04 + seg)), dead); }
      if(hash2(seg, side + 455) < 0.4){ const n = 5 + Math.floor(hash2(seg, side + 456) * 9), ph = seg * 1.3;   // weed off the collar, swaying into the water
        for(let j = 0; j < n; j++){ const u = j / n, sw = Math.round((1.5 + Math.sin(frame * 0.05 + ph + u * 2)) * u * 2);
          ctx.fillStyle = j > n - 3 ? '#2e4a26' : j & 1 ? '#1a2c18' : '#20361e'; ctx.fillRect(at(-1 - sw), sy + 2 + j, 1, 1); } } }
    else if(drRelic(seg, side)){                                                             // a piece of their wall, buried in the rock
      const bx = side < 0 ? e - 30 : e + 18, by = sy + 8 + Math.floor(hash2(seg, side + 460) * 14), bw = 12, bh = 14;
      ctx.fillStyle = S.ink; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2); ctx.fillStyle = D.inner; ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = S.shade; ctx.fillRect(bx, by, bw, 2); ctx.fillStyle = S.lit; ctx.fillRect(bx, by, bw - 3, 1);
      ctx.fillStyle = D.dead; ctx.fillRect(bx + 3, by + 3, 1, bh - 5); ctx.fillStyle = D.seam; ctx.fillRect(bx + 8, by + 2, 1, bh - 2);
      ctx.fillStyle = drRockFill(cx, cy);                                                     // the rock grown back over a corner of it
      for(let j = 0; j < 6; j++) ctx.fillRect(side < 0 ? bx - 1 : bx + bw - 5 + j, by + bh - 6 + j, 6 - (side < 0 ? 0 : j), 1);
      if(hash2(seg, side + 461) < 0.5) drawMakersGlyph(bx + 6, by + 5, 0.06 + 0.06 * Math.sin(frame * 0.03 + seg)); } }
}

// their sliding slab, a beam broken off, a fallen block: her doors' dark stone, a cap of the spouts' pale stone, a teal
// thread; aged. lane: which end faces the lane (-1 left, 1 right, 0 both: a fallen block); broken: that end broken off
function drawDRMade(k, lane, broken, lit){
  const x = Math.round(k.x), y = k.y, w = k.w, h = k.h, S = MAKERS_PALE, D = MAKERS_DARK;
  const cut = i => { if(!broken) return 0; let d = 0; if(lane >= 0 && i > w - 7) d = i - (w - 7); if(lane <= 0 && i < 6) d = Math.max(d, 6 - i);
    return d ? Math.min(h - 3, Math.floor(hash2(x + i, y + 470) * 3 + d * 0.8)) : 0; };
  for(let i = 0; i < w; i++){ const c = cut(i), cb = broken ? Math.floor(cut(i) * 0.7) : 0, top = y + c, bot = y + h - cb;
    ctx.fillStyle = S.ink; ctx.fillRect(x + i, top - 1, 1, bot - top + 2);
    ctx.fillStyle = D.inner; ctx.fillRect(x + i, top + 2, 1, Math.max(0, bot - top - 3));
    if(!c){ ctx.fillStyle = hash2(x + i, 471) < 0.1 ? S.chip : S.lit; ctx.fillRect(x + i, y, 1, 1); ctx.fillStyle = S.face; ctx.fillRect(x + i, y + 1, 1, 1); ctx.fillStyle = S.shade; ctx.fillRect(x + i, y + 2, 1, 1); }
    else { ctx.fillStyle = '#2a3a44'; ctx.fillRect(x + i, top, 1, 2); }                       // broken: the stone's raw inside
    if(!cb){ ctx.fillStyle = D.band; ctx.fillRect(x + i, y + h - 2, 1, 1); ctx.fillStyle = D.edge; ctx.fillRect(x + i, y + h - 1, 1, 1); }
    const seam = (lane > 0 ? i : w - 1 - i) % 16 === 15;
    if(seam){ ctx.fillStyle = D.seam; ctx.fillRect(x + i, y + 3, 1, h - 5); }
    else if(h >= 12 && !c){ const iy = y + 3 + Math.floor((h - 5) / 2), g = lit > 0 ? 0.2 + 0.6 * lit * Math.max(0, 1 - (((lane > 0 ? -i : i) + frame * 3) % 48 + 48) % 48 / 14) : 0;
      ctx.fillStyle = hash2((x + i) >> 3, y + 472) < 0.25 ? D.dead : lit > 0 ? MAKERS_TEAL(g) : MAKERS_TEAL(0.14); ctx.fillRect(x + i, iy, 1, 1); }
    if(hash2(x + i, y + 473) < 0.09 && !c){ ctx.fillStyle = MAKERS_STAIN; ctx.fillRect(x + i, y + 3, 1, 2 + Math.floor(hash2(i, y + 474) * (h - 6))); } }
  if(!broken && lane !== 0){ const ex = lane > 0 ? x + w - 4 : x;                            // the end that slides out: a pale end-cap, her glyph by it
    for(let i = 0; i < 4; i++){ ctx.fillStyle = S.ink; ctx.fillRect(ex + i, y - 1, 1, h + 2); ctx.fillStyle = i === (lane > 0 ? 3 : 0) ? S.ink : i === 1 ? S.lit : S.face; ctx.fillRect(ex + i, y, 1, h); }
    if(h >= 12) drawMakersGlyphSmall(lane > 0 ? x + w - 9 : x + 8, y + Math.floor(h / 2) - 2, lit > 0 ? 0.3 + 0.5 * lit : 0.18); }
  { let cx = x + Math.floor(w * (0.3 + hash2(x, y + 475) * 0.4));                            // a crack down it
    for(let j = 3; j < h - 1; j++){ plot(cx, y + j, '#03070a'); if(hash2(cx, j + y) < 0.4) cx += hash2(j, cx) < 0.5 ? -1 : 1; } }
}
// raw rock: a boulder, or her rage's rock broken out of the wall (wallEnd: which end was in it; a scrap of their
// lining torn away with it, deep enough down)
function drawDRRaw(k, wallEnd){
  const x = Math.round(k.x), y = k.y, w = k.w, h = k.h, pat = drRockFill(0, 0);
  const tc = i => { const e = Math.min(i, w - 1 - i); return (e < 3 ? 3 - e : 0) + Math.floor(hash2((x + i) >> 2, y + 480) * 2.4); };
  const bc = i => { const e = Math.min(i, w - 1 - i); return (e < 2 ? 2 - e : 0) + Math.floor(hash2((x + i) >> 2, y + 481) * 2); };
  for(let i = 0; i < w; i++){ const t = y + tc(i), b = y + h - bc(i);
    ctx.fillStyle = DR_ROCK.ink; ctx.fillRect(x + i, t - 1, 1, b - t + 2);
    ctx.fillStyle = pat; ctx.fillRect(x + i, t + 2, 1, Math.max(0, b - t - 2));
    ctx.fillStyle = DR_ROCK.rim; ctx.fillRect(x + i, t, 1, 1); ctx.fillStyle = DR_ROCK.rim2; ctx.fillRect(x + i, t + 1, 1, 1);
    if(hash2(x + i, y + 482) < 0.12){ ctx.fillStyle = DR_ROCK.face; ctx.fillRect(x + i, t + 2, 1, 2); } }
  if(wallEnd && drMade(y) > 0.45){ const ex = wallEnd < 0 ? x : x + w - 10, S = MAKERS_PALE;   // torn from their wall: a scrap of its lining
    ctx.fillStyle = S.ink; ctx.fillRect(ex - 1, y + 1, 12, h - 1); ctx.fillStyle = MAKERS_DARK.inner; ctx.fillRect(ex, y + 2, 10, h - 3);
    ctx.fillStyle = S.lit; ctx.fillRect(ex, y + 2, 10, 1); ctx.fillStyle = S.shade; ctx.fillRect(ex, y + 3, 10, 1);
    ctx.fillStyle = MAKERS_DARK.dead; ctx.fillRect(wallEnd < 0 ? ex + 4 : ex + 5, y + 5, 1, h - 7); }
  if(k.loose && k.go === 1 && frame % 3 === 0) burst(k.loose < 0 ? x + w : x, y + Math.random() * h, '#3a4a58', 1);
}

// ── the bottom, drawn once: the hall round the kelp, the crawl space's duct, the pocket's wall (a canvas, world-placed) ──
const DR_BACK = {x: 0, y: DR_YN, w: DR_W, h: 260, cv: null};
const DR_TIDE = DR_PK.floor - 38;                                // where the sea once stood in the pocket
function drBackCanvas(){
  if(DR_BACK.cv) return DR_BACK.cv;
  const c = document.createElement('canvas'); c.width = DR_BACK.w; c.height = DR_BACK.h; const g = c.getContext('2d'), oy = DR_BACK.y;
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y - oy, 1, 1); }, rect = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y - oy, w, h); };
  const S = MAKERS_PALE, D = MAKERS_DARK, F = DR_CH.floor;
  // THE HALL: their panels under the trench's broken rock; two pillars framing the shrine (one broken); a dado; a thread
  const top = DR_CH.top;
  for(let x = DR_CH.x0; x < DR_CH.x1; x++){
    const rb = top + 14 + Math.round(10 * Math.sin(x * 0.05) + 8 * hash2(x >> 3, 490) + (x < 60 || x > 268 ? 22 : 0));
    for(let y = top; y < F; y++){
      if(y < rb){ const n = hash2(x >> 1, (y >> 1) + 491); px(x, y, n < 0.4 ? '#0c131a' : n < 0.8 ? '#111921' : '#151e27'); continue; }
      if(y === rb){ px(x, y, S.ink); continue; } if(y === rb + 1){ px(x, y, hash2(x, 492) < 0.3 ? S.chip : S.shade); continue; }
      const course = Math.floor((F - y) / 30), ox = (x - DR_CH.x0 + (course & 1) * 12), kx = ox % 24, ky = (F - y) % 30, pid = Math.floor(ox / 24) * 31 + course;
      if(hash2(pid, 489) < 0.07 && course > 0){ const n = hash2(x >> 1, (y >> 1) + 491); px(x, y, n < 0.5 ? '#0a1016' : '#0e151c'); continue; }   // a panel fallen out: the rock behind
      const tone = hash2(pid, 488) < 0.3 ? '#0c1820' : hash2(pid, 487) < 0.2 ? '#08121a' : D.inner;
      px(x, y, kx === 0 || ky === 0 ? D.seam : kx === 1 || ky === 29 ? '#0f1d25' : hash2(x, y + 493) < 0.04 ? D.chip : tone); }
    if(hash2(x, 494) < 0.12){ const n = 4 + Math.floor(hash2(x, 495) * 30); rect(x, rb + 2, 1, n, MAKERS_STAIN); } }
  rect(DR_CH.x0, F - 7, DR_CH.x1 - DR_CH.x0, 1, D.edge); rect(DR_CH.x0, F - 6, DR_CH.x1 - DR_CH.x0, 6, D.band);   // its plinth course, their dark stone
  for(let x = DR_CH.x0; x < DR_CH.x1; x++){ if(hash2(x, 496) < 0.1) px(x, F - 7, D.chip); px(x, F - 4, hash2(x >> 3, 497) < 0.3 ? D.dead : 'rgba(120,255,230,0.16)'); }
  for(const [cx, brk] of [[64, 0], [256, 1]]){                                                 // the pillars: fluted, a base and a capital
    const capY = F - 132, ty = brk ? F - 90 : capY;
    for(let y = ty; y < F - 12; y++) for(let i = -6; i <= 6; i++){ if(brk && y < ty + 8 && hash2(i, y + 498) * 8 > y - ty) continue;
      const a = Math.abs(i), n = hash2(cx + i, y);
      px(cx + i, y, a === 6 ? S.ink : i === -5 ? S.lit : i === 5 ? S.deep : a === 2 ? S.shade : i === 4 ? S.shade : n < 0.06 ? S.chip : n < 0.12 ? S.worn : S.face); }
    for(let i = -8; i <= 8; i++) for(let j = 0; j < 5; j++) px(cx + i, F - 12 + j, Math.abs(i) === 8 || j === 4 ? S.ink : j === 0 ? S.lit : i > 5 ? S.shade : hash2(i, j + 499) < 0.1 ? S.chip : S.face);
    if(!brk){ for(let i = -9; i <= 9; i++) for(let j = 0; j < 7; j++) px(cx + i, capY - 7 + j, Math.abs(i) === 9 || j === 0 || j === 6 ? S.ink : j === 1 ? S.lit : j === 5 ? S.shade : i > 6 ? S.shade : S.face);
      rect(cx - 9, capY - 8, 19, 1, '#0c131a'); for(let k = 0; k < 9; k++) px(cx - 8 + k * 2, capY - 4, MAKERS_TEAL(k % 3 ? 0.08 : 0.2)); }
    else for(let k = 0; k < 8; k++){ const bx = cx - 18 + Math.floor(hash2(k, 499) * 36), w = 2 + (k % 3);   // what fell of it, at its foot
      rect(bx, F - 7 - w, w + 1, w, S.shade); rect(bx, F - 7 - w, w + 1, 1, S.lit); rect(bx, F - 7, w + 1, 1, S.ink); }
    rect(cx - 3, ty + 20, 1, 30, MAKERS_STAIN); rect(cx + 3, ty + 34, 1, 18, MAKERS_STAIN);
    for(let k = 0; k < 6; k++){ const wy = F - 13 - k, wx = cx - 7 + Math.floor(hash2(k, cx) * 14); px(wx, wy, '#20361e'); } }   // weed at its base
  for(let x = DR_CH.x0; x < DR_CH.x1; x += 1) if(hash2(x, 500) < 0.18){ const n = 2 + Math.floor(hash2(x, 501) * 5);   // dead weed at its foot
    for(let j = 0; j < n; j++) px(x + (j > 2 && x & 1 ? 1 : 0), F - 1 - j, j === n - 1 ? '#2a4024' : '#18261a'); }
  // THE CRAWL SPACE: a low duct of theirs, ribbed
  for(let x = DR_CRAWL.x0; x < DR_CRAWL.x1; x++) for(let y = DR_CRAWL.roof; y < F; y++){ const r = (x - DR_CRAWL.x0) % 22;
    px(x, y, r === 0 ? D.seam : r === 1 ? D.ring : y === DR_CRAWL.roof ? D.band : D.inner); }
  // THE SHAFT up from the lock: their duct stood on end, rungs up its side
  for(let x = DR_SHAFT.x0; x < DR_SHAFT.x1; x++) for(let y = DR_PK.floor; y < F; y++){ const r = (F - y) % 7, i = x - DR_SHAFT.x0;
    px(x, y, i === 0 || i === DR_SHAFT.x1 - DR_SHAFT.x0 - 1 ? D.seam : (i === 3 || i === 9) && r === 0 ? S.shade : (i === 3 || i === 9) && r === 1 ? S.ink : i > 3 && i < 9 && r === 0 ? S.face : i > 3 && i < 9 && r === 1 ? S.ink : r === 4 && i > 14 ? D.ring : D.inner); }
  // THE POCKET: their wall, panelled, pilasters, two threads (dead), the tide line, barnacles under it, stains from its roof
  const pT = DR_PK.roof, pF = DR_PK.floor;
  for(let x = DR_SHAFT.x0; x < DR_LIP; x++){
    for(let y = pT; y < pF; y++){ const kx = (x - DR_SHAFT.x1) % 24, ky = (pF - y) % 24, wet = y > DR_TIDE;
      let col = kx === 0 || ky === 0 ? D.seam : kx === 1 || ky === 23 ? '#0f1d25' : hash2(x, y + 502) < 0.04 ? D.chip : wet ? '#0b161c' : '#0e1a21';
      px(x, y, col); }
    if(hash2(x, 503) < 0.05){ const n = 3 + Math.floor(hash2(x, 504) * 24); rect(x, pT, 1, n, MAKERS_STAIN); }
    px(x, pT + 10, hash2(x >> 3, 505) < 0.35 ? D.dead : 'rgba(120,255,230,0.14)');
    rect(x, pF - 7, 1, 1, hash2(x, 514) < 0.1 ? D.chip : D.edge); rect(x, pF - 6, 1, 6, D.band); px(x, pF - 4, hash2(x >> 3, 515) < 0.4 ? D.dead : 'rgba(120,255,230,0.14)');
    const tw = Math.round(Math.sin(x * 0.07) * 0.6 + hash2(x >> 2, 506));                       // the tide line: a crust of salt and silt
    px(x, DR_TIDE + tw, '#5a5e54'); px(x, DR_TIDE + tw + 1, '#2a302c'); if(hash2(x, 507) < 0.3) px(x, DR_TIDE + tw - 1, '#3e423c');
    if(hash2(x, 508) < 0.08){ const by = DR_TIDE + 4 + Math.floor(hash2(x, 509) * 16); px(x, by, '#8a8678'); px(x + 1, by, '#5a5650'); px(x, by + 1, '#3a3640'); }   // barnacles
  }
  for(let x = DR_SHAFT.x1 + 96; x < DR_LIP; x += 120){ if(Math.abs(x - (DR_MURAL.x + DR_MURAL.w / 2)) < 60 || Math.abs(x - DR_DOOR.x) < 30 || (x > DR_TUN.x0 - 8 && x < DR_TUN.x1 + 8)) continue;
    for(let y = pT; y < pF - 7; y++) for(let i = -3; i <= 3; i++) px(x + i, y, Math.abs(i) === 3 ? S.ink : i === -2 ? S.lit : i === 2 ? S.shade : y === DR_TIDE ? '#5a5e54' : hash2(x + i, y) < 0.08 ? S.chip : S.face); }
  // the mural's stone, standing on the floor: cut, worn, darker below the tide line, barnacled
  { const M = DR_MURAL, sx = M.x - 7, sw = M.w + 14, sy = M.y - 7;
    for(let y = sy; y < pF; y++) for(let i = 0; i < sw; i++){ if(i > sw - 14 && y - sy < (i - (sw - 14)) * 0.6) continue;   // (its top right corner gone)
      const n = hash2(sx + i, y * 3 + 510), e = i === 0 ? 0.22 : i === sw - 1 || y === pF - 1 ? -0.22 : y === sy ? 0.15 : 0, wet = y > DR_TIDE ? -0.14 : 0;
      px(sx + i, y, shBand(R2_CUT, 0.52 + e + wet + (n - 0.5) * 0.16 - ((y - sy) / (pF - sy)) * 0.1)); }
    for(let i = 0; i < sw; i++){ px(sx + i, DR_TIDE, '#6a6e62'); if(hash2(i, 511) < 0.5) px(sx + i, DR_TIDE + 1, '#30363a'); }
    for(let k = 0; k < 14; k++){ const bx = sx + 2 + Math.floor(hash2(k, 512) * (sw - 4)), by = DR_TIDE + 3 + Math.floor(hash2(k, 513) * (pF - DR_TIDE - 6));
      if(bx > M.x - 1 && bx < M.x + M.w + 1 && by < M.y + M.h + 1) continue; px(bx, by, '#9a968a'); px(bx + 1, by, '#5a5650'); px(bx, by + 1, '#46424a'); } }
  return DR_BACK.cv = c;
}
function drawDRHall(){ ctx.drawImage(drBackCanvas(), DR_BACK.x, DR_BACK.y); }

// ── the kelp's shrine: a basin of their pale stone, and four lamps round it, each a crystal of its colour in a cage
// of the pale stone on a slender post (the outer two taller); the light pooled on the floor under each; one lamp's
// cage broken. Breathing, each in its own time ──
const DR_LAMP = {tall: 34, short: 24};
const drLampTop = i => DR_CH.floor - (i === 0 || i === 3 ? DR_LAMP.tall : DR_LAMP.short);
const drLampBr = i => 0.82 + 0.18 * Math.sin(frame * 0.045 + i * 1.7);
function drRGB(c, a){ return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`; }
function drMix(c, d, u){ return [0, 1, 2].map(i => Math.round(c[i] + (d[i] - c[i]) * u)); }
function drawDRBasin(){
  const S = MAKERS_PALE, F = DR_CH.floor, x0 = DR_KELP.x - 11, w = 23;
  for(let i = 0; i < w; i++){ const e = i === 0 || i === w - 1;
    for(let j = 0; j < 6; j++){ const y = F - 6 + j; if((i < 2 || i > w - 3) && j === 0) continue;
      ctx.fillStyle = e || j === 5 ? S.ink : j === 0 ? S.lit : j === 1 ? S.face : hash2(i, j + 520) < 0.1 ? S.chip : S.shade; ctx.fillRect(x0 + i, y, 1, 1); } }
  ctx.fillStyle = S.ink; ctx.fillRect(x0 + 2, F - 7, w - 4, 1);
  ctx.fillStyle = '#16301e'; ctx.fillRect(x0 + 3, F - 6, w - 6, 1);                           // its earth, green-black
  drawMakersGlyphSmall(DR_KELP.x, F - 4, 0.25 + 0.15 * Math.sin(frame * 0.05));
}
function drawDRLamp(Lt, i){
  const S = MAKERS_PALE, D = MAKERS_DARK, F = DR_CH.floor, x = Lt.x, top = drLampTop(i), c = Lt.c, br = drLampBr(i), broken = i === 2;
  const tint = (col, u) => { const h = col.replace('#', ''), a = [0, 2, 4].map(k => parseInt(h.substr(k, 2), 16)); return `rgb(${drMix(a, c, u).join(',')})`; };
  // the plinth
  for(let j = 0; j < 4; j++) for(let k = -4; k <= 4; k++){ const e = Math.abs(k) === 4 || j === 0 && Math.abs(k) > 2;
    ctx.fillStyle = e ? S.ink : j === 1 ? S.lit : j === 3 ? S.ink : hash2(x + k, j + 521) < 0.15 ? S.chip : S.face; if(!(j === 0 && Math.abs(k) === 4)) ctx.fillRect(x + k, F - 4 + j, 1, 1); }
  // the post: slender, banded, lit on its inner side by its own crystal
  for(let y = top + 11; y < F - 4; y++){ const band = (y - top) % 6 === 0;
    ctx.fillStyle = S.ink; ctx.fillRect(x - 2, y, 1, 1); ctx.fillRect(x + 2, y, 1, 1);
    ctx.fillStyle = band ? D.band : S.lit; ctx.fillRect(x - 1, y, 1, 1);
    ctx.fillStyle = band ? drRGB(c, 0.5 * br) : tint(S.face, 0.25 * (1 - (y - top) / 40)); ctx.fillRect(x, y, 1, 1);
    ctx.fillStyle = band ? D.band : S.shade; ctx.fillRect(x + 1, y, 1, 1); }
  if(hash2(i, 522) < 0.5){ ctx.fillStyle = MAKERS_STAIN; ctx.fillRect(x - 1, top + 14, 1, 6 + i * 2); }
  // the cage: a plate, two side posts (one gone on the broken lamp), a peaked cap
  ctx.fillStyle = S.ink; ctx.fillRect(x - 4, top + 10, 9, 2); ctx.fillStyle = tint(S.lit, 0.35); ctx.fillRect(x - 3, top + 10, 7, 1);
  for(const s of [-1, 1]){ if(broken && s > 0) continue;
    for(let y = top + 2; y < top + 10; y++){ ctx.fillStyle = S.ink; ctx.fillRect(x + s * 4, y, 1, 1); ctx.fillStyle = tint(s < 0 ? S.lit : S.face, 0.45); ctx.fillRect(x + s * 3, y, 1, 1); } }
  if(broken){ ctx.fillStyle = S.ink; ctx.fillRect(x + 3, top + 7, 2, 3); ctx.fillStyle = tint(S.face, 0.4); ctx.fillRect(x + 3, top + 8, 1, 2); }   // its stub
  ctx.fillStyle = S.ink; ctx.fillRect(x - 4, top, 9, 2); ctx.fillRect(x - 2, top - 2, 5, 2); ctx.fillRect(x, top - 3, 1, 1);
  ctx.fillStyle = tint(S.lit, 0.2); ctx.fillRect(x - 3, top + 1, 7, 1); ctx.fillRect(x - 1, top - 1, 3, 1);
  if(broken){ ctx.fillStyle = '#05080c'; ctx.fillRect(x + 2, top - 1, 3, 2); }               // a chip out of its cap
  // the crystal: its colour, a bright core, breathing
  const lo = drRGB(drMix(c, [0, 0, 0], 0.35), 1), mid = drRGB(c, 1), hi = drRGB(drMix(c, [255, 255, 255], 0.55 * br), 1);
  for(const [dy, w0, col] of [[2, 1, mid], [3, 3, lo], [4, 3, mid], [5, 3, mid], [6, 3, mid], [7, 3, lo], [8, 1, lo]]){ ctx.fillStyle = col; ctx.fillRect(x - (w0 >> 1), top + dy, w0, 1); }
  ctx.fillStyle = hi; ctx.fillRect(x, top + 4, 1, 3); ctx.fillStyle = `rgba(255,255,255,${(0.6 * br).toFixed(2)})`; ctx.fillRect(x, top + 5, 1, 1);
}
// their light, added (in drawDRGlow): a halo round each crystal, a pool on the floor under it, motes rising off it
function drawDRLampLight(cx, cy){
  const F = DR_CH.floor;
  DR_LIGHTS.forEach((Lt, i) => { const x = Lt.x - cx, top = drLampTop(i) - cy, cyy = top + 5, br = drLampBr(i), c = Lt.c;
    let gr = ctx.createRadialGradient(x, cyy, 0, x, cyy, 30); gr.addColorStop(0, drRGB(c, 0.32 * br)); gr.addColorStop(0.35, drRGB(c, 0.1 * br)); gr.addColorStop(1, drRGB(c, 0));
    ctx.fillStyle = gr; ctx.fillRect(x - 30, cyy - 30, 60, 60);
    ctx.save(); ctx.translate(x, F - cy); ctx.scale(1, 0.28); gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, drRGB(c, 0.4 * br)); gr.addColorStop(1, drRGB(c, 0));
    ctx.fillStyle = gr; ctx.fillRect(-30, -30, 60, 60); ctx.restore();
    ctx.fillStyle = drRGB(c, 0.18 * br); ctx.fillRect(x - 2, top + 2, 5, 9);                    // the cage's inside, glowing
    for(let k = 0; k < 4; k++){ const u = ((frame * 0.006 + k * 0.25 + i * 0.13) % 1), mx = x + Math.sin(u * 9 + k * 2 + i) * 3 * u, my = cyy - 4 - u * 40;
      ctx.fillStyle = drRGB(drMix(c, [255, 255, 255], 0.3), 0.6 * (1 - u)); ctx.fillRect(Math.round(mx), Math.round(my), 1, 1); } });
}

// ── the mural, aged as only this one is: draped in wrack from the sea that once filled the pocket, strands hanging
// down its stone and over the edges of its panel (never its pictures), dripping; a heap of it at its foot ──
const DR_WRACK = (() => { const M = DR_MURAL, sx = M.x - 7, top = M.y - 7, out = [];   // [x from its stone's left, length, width]
  for(const [dx, n, w] of [[-2, 44, 3], [2, 36, 3], [8, 27, 2], [12, 7, 2], [19, 12, 2], [25, 16, 3], [33, 8, 2], [40, 9, 2], [50, 12, 2], [57, 6, 2], [M.w + 9, 30, 2], [M.w + 12, 42, 3]])
    out.push({x: sx + dx, y: top - 2, n, w, ph: (dx + 7) * 0.37}); return out; })();
const DR_WEED = {ink: '#1c180c', dark: '#3a3216', body: '#56481e', rib: '#7a6a2e', wet: '#b0a262', green: '#3c4a22', green2: '#56663a'};
function drawDRBlade(x, y, n, w, ph, green){                    // a blade of wrack hanging: a ribbon, a lighter rib, wet glints
  const W = DR_WEED, sway = Math.sin(frame * 0.02 + ph) * 0.7;
  for(let j = 0; j < n; j++){ const u = j / n, bx = Math.round(x + Math.sin(j * 0.33 + ph) * 1.1 + sway * u), bw = j > n - 3 ? Math.max(1, w - 1) : w;
    ctx.fillStyle = W.ink; ctx.fillRect(bx - 1, y + j, bw + 2, 1);
    ctx.fillStyle = green ? W.green : W.body; ctx.fillRect(bx, y + j, bw, 1);
    if(bw > 1){ ctx.fillStyle = green ? W.green2 : W.rib; ctx.fillRect(bx + (bw >> 1), y + j, 1, 1); }
    if(hash2(Math.round(x) + j, 539) < 0.07){ ctx.fillStyle = W.wet; ctx.fillRect(bx, y + j, 1, 1); }
    if(w > 2 && j % 9 === 6){ ctx.fillStyle = W.rib; ctx.fillRect(bx + bw, y + j, 2, 2); ctx.fillStyle = W.wet; ctx.fillRect(bx + bw, y + j, 1, 1); } }   // its bladders
  return {x: Math.round(x + Math.sin((n - 1) * 0.33 + ph) * 1.1 + sway), y: y + n};
}
function drawDRWrack(L){
  const M = DR_MURAL, sx = M.x - 7, top = M.y - 7, sw = M.w + 14, F = DR_PK.floor, W = DR_WEED;
  for(const s of DR_WRACK){ const tip = drawDRBlade(s.x, s.y, s.n, s.w, s.ph, hash2(s.x, 540) < 0.25);   // the blades, hanging, limp in the air
    if(s.n > 20){ const per = 80 + Math.floor(s.ph * 37) % 50, t = (frame + Math.floor(s.ph * 100)) % per;   // a drip off the tip
      if(t < 8){ ctx.fillStyle = '#9ac8d4'; ctx.fillRect(tip.x, tip.y, 1, 1 + (t >> 2)); }
      else { const fy = tip.y + (t - 8) * (t - 8) * 0.09; if(fy < F - 1){ ctx.fillStyle = '#8ab8c8'; ctx.fillRect(tip.x, Math.round(fy), 1, 2); }
        else if(fy < F + 10){ ctx.fillStyle = 'rgba(150,200,210,0.6)'; ctx.fillRect(tip.x - 1, F - 1, 3, 1); } } } }
  for(let i = -4; i < 62; i++){ const th = Math.round(3 + 1.8 * Math.sin(i * 0.37) + hash2(i, 530) * 2 - (i > 50 ? (i - 50) * 0.35 : 0) - (i < 0 ? -i * 0.6 : 0));   // the mass over its top
    if(th <= 0) continue;
    for(let j = 0; j < th; j++){ const y = top - th + 2 + j; ctx.fillStyle = j === 0 ? W.ink : j === th - 1 ? W.dark : hash2(i, j + 531) < 0.35 ? W.dark : hash2(i, j + 532) < 0.7 ? W.body : W.rib; ctx.fillRect(sx + i, y, 1, 1); }
    if(hash2(i, 533) < 0.16){ ctx.fillStyle = W.wet; ctx.fillRect(sx + i, top - th + 3, 1, 1); } }
  for(let i = sw - 8; i < sw + 2; i++){ const th = 2 + ((i * 7) % 3), y0 = top + Math.max(0, Math.floor((i - sw + 14) * 0.6));   // a clump caught on the broken corner
    for(let j = 0; j < th; j++){ ctx.fillStyle = j === 0 ? W.ink : j === th - 1 ? W.dark : W.body; ctx.fillRect(sx + i, y0 + j, 1, 1); } }
  for(let i = -9; i < sw + 9; i++){ const th = Math.max(0, Math.round(3 + 2 * Math.sin(i * 0.21 + 1) + hash2(i, 536) * 2 - (i < 0 ? -i * 0.5 : i > sw ? (i - sw) * 0.55 : 0)));   // the heap at its foot
    for(let j = 0; j < th; j++){ ctx.fillStyle = j === th - 1 ? (hash2(i, 537) < 0.2 ? W.wet : W.rib) : hash2(i, j + 538) < 0.4 ? W.dark : W.body; ctx.fillRect(sx + i, F - 1 - j, 1, 1); } }
  for(const [dx, n] of [[-14, 9], [sw + 4, 11]]){ ctx.fillStyle = W.body; ctx.fillRect(sx + dx, F - 1, n, 1); ctx.fillStyle = W.ink; ctx.fillRect(sx + dx, F - 2, n, 1); }   // a blade or two strewn out across the floor
}
