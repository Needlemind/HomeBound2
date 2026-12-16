// ═══ The Wreck: how it looks (the shapes and the play: game/wreck.js) ═══
// DESIGN.md, The Wreck, the look (changed by the owner): inky blue, the makers' field's cerise only as an edge of light
// on the things in the scene (WK_RIM, wreck-paint.js), never round the screen; three exceptions: her white (never tinted), the teal of the makers' lamps and inlay and
// of the watchers (light of their own), the octopuses' white flash on their cerise. Everything is painted in its own colours (bone,
// the makers' stone, the ship's skin) and then lit: one low-resolution light map multiplied over the screen, inky blue,
// darker low down and in the hull, with a white hole cut round her, so near her things have their own colours back. What has a
// light of its own is drawn after it.
//   (the level itself, painted once: game/wreck-paint.js)
//   drawWKBack      the cavern behind, in depth: the makers' breaking yard (below); the sea overhead
//   drawWKFG        nearer than he is: chains hanging out of the dark
//   drawWKTerrain   the painted level, the part on screen
//   drawWKWorld     the octopuses
//   drawWKLight     the light map, multiplied
//   drawWKGlow      what has its own light: the makers' teal, the rings' glints, the octopuses' flash, the watchers,
//                   drips, the flakes in the air (below), her glow
//   drawWKOverlay   from black; the chapter's end

// ── the cavern behind him, in depth (engine/depth.js; WK.depth): the makers' breaking yard. What's going on back
// there: the rest of the octopuses' fleet, or what's left of it, taken apart. Far off (z 4) the makers' terraced
// wall, its windows lit; nearer (z 1.5) the yard: a slice of hull held in one of their scanning rings, a frame of
// plates hung up on chains, a tentacle mast laid in a cradle under a cutter (its beam on and off: drawWKGlow), their
// pylons; nearer still (z 0.5) their gantry towers, lamps on them, cables slung between; and (z -0.3) a few chains
// hanging out of the dark between him and the camera. All painted once and baked (depthWarm), so it costs a
// drawImage a picture. The air over it all: shafts of the field's light down from the sea overhead ──
const WK_Z = {wall: 4, yard: 1.5, towers: 0.5, near: -0.3};
const WK_FOOT = {wall: 900, yard: 770, towers: 1060};       // where each stands (world y of its foot)
const WK_YARD = [{x: 60, k: 'pylon'}, {x: 420, k: 'hull'}, {x: 760, k: 'pylon'}, {x: 1060, k: 'crane'}, {x: 1420, k: 'mast'}, {x: 1800, k: 'hullB'}, {x: 2120, k: 'pylon'}, {x: 2460, k: 'crane'}, {x: 2820, k: 'hull'},
                 {x: 3160, k: 'mast'}, {x: 3480, k: 'pylon'}, {x: 3820, k: 'hullB'}];
const WK_NEAR = [{x: 330, y: 500}, {x: 1260, y: 560}, {x: 1980, y: 500}, {x: 2620, y: 530}];   // the near chains (the y of their hooks)
const WK_BG = {};
function wkCv(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function wkBgPaint(){
  if(WK_BG.wall) return WK_BG;
  const B = WK_BG, keep = ctx;
  try {
    // the air: shafts of the field's light from the sea (drawn as it is, faintly)
    { const [c, g] = wkCv(640, 300); for(let k = 0; k < 5; k++){ const x = hash2(k, 653) * 640, w = 30 + hash2(k, 654) * 50;
        const gr = g.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + 60, 300); g.lineTo(x + 60, 300); g.fill(); } B.air = c; }
    // the far wall: their terraces stepping up either side of the yard, arched windows (some lit), great pillars
    { const [c, g] = wkCv(640, 200), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }; B.wallWin = [];
      const top = x => 14 + Math.round((70 + 90 * wkN(x * 0.008, 21) - 40 * Math.abs(Math.sin(x / 640 * Math.PI * 2))) / 19) * 19;   // their terraces' skyline, stepped
      for(let x = 0; x < 640; x++){ const t = Math.max(0, Math.min(190, top(x))); R(x, t, 1, 200 - t, '#8c889a'); R(x, t, 1, 2, '#aeaabc'); }
      g.globalCompositeOperation = 'source-atop';
      for(let y = 14, r = 0; y < 200; y += 38, r++){ R(0, y, 640, 3, '#aeaabc'); R(0, y + 3, 640, 6, '#6e6a7e'); R(0, y + 9, 640, 1, '#545066');
        for(let x = (r & 1) * 20; x < 640; x += 40){ if(hash2(x, y) < 0.3) continue; R(x + 8, y + 16, 8, 14, '#545066');
          g.fillStyle = '#545066'; g.beginPath(); g.arc(x + 12, y + 16, 4, Math.PI, 0); g.fill(); if(hash2(x, y + 1) < 0.15) B.wallWin.push([x + 12, y + 24]); } }
      for(let x = 40; x < 640; x += 128){ R(x, 0, 14, 200, '#aeaabc'); R(x + 12, 0, 2, 200, '#6e6a7e'); R(x - 1, 0, 1, 200, '#545066'); }
      g.globalCompositeOperation = 'source-over'; B.wallWin = B.wallWin.filter(([x, y]) => top(x) < y - 4); B.wall = c; }
    // the yard's floor: their dark paving, a pale edge, a cradle rail
    { const [c, g] = wkCv(320, 24); g.fillStyle = '#4a4658'; g.fillRect(0, 0, 320, 24); g.fillStyle = '#8a8698'; g.fillRect(0, 0, 320, 1);
      for(let x = 0; x < 320; x += 40){ g.fillStyle = '#5a566a'; g.fillRect(x, 1, 1, 23); } B.floor = c; }
    const S = MAKERS_PALE;
    // a slice of the octopuses' hull, held upright in a scanning ring on a plinth (its cut face showing her ribs)
    { const [c, g] = wkCv(200, 210); ctx = g; B.hullGlow = [];
      wkMakersBeam(g, 24, 192, 152, 18, {collar: 30});
      g.strokeStyle = S.shade; g.lineWidth = 9; g.beginPath(); g.ellipse(100, 104, 90, 92, 0, 0, 6.3); g.stroke();
      wkPlates(g, 36, 30, 166, 188, (x, y) => ((x - 104) / 62) ** 2 + ((y - 110) / 78) ** 2 < 1 && x > 46, 16);
      g.fillStyle = WK_S.flesh; g.beginPath(); g.ellipse(48, 110, 6, 76, 0, 0, 6.3); g.fill();
      for(let y = 44; y < 180; y += 12){ g.fillStyle = WK_S.fleshL; g.fillRect(44, y, 8, 3); }
      for(let k = 0; k < 6; k++) wkSucker(g, 140 + (k & 1) * 6, 60 + k * 20, 4);
      wkSuckerPort(g, 104, 92, 9);
      g.strokeStyle = S.face; g.lineWidth = 5; g.beginPath(); g.ellipse(100, 104, 90, 92, 0, 0, 6.3); g.stroke();
      g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.ellipse(100, 104, 93, 95, 0, 3.6, 5.6); g.stroke();
      for(let a = 0; a < 6.28; a += 0.524){ const x = 100 + Math.cos(a) * 90, y = 104 + Math.sin(a) * 92; wkMakersBeam(g, Math.round(x) - 4, Math.round(y) - 4, 8, 8); B.hullGlow.push([Math.round(x), Math.round(y)]); }
      B.hull = c; const [c2, g2] = wkCv(200, 210); g2.translate(200, 0); g2.scale(-1, 1); g2.drawImage(c, 0, 0); B.hullB = c2; B.hullBGlow = B.hullGlow.map(([x, y, k]) => [199 - x, y, k]); }
    // a frame of theirs with what they've taken off her hung on chains: plates, an arm, a cannon's port
    { const [c, g] = wkCv(190, 250); ctx = g; B.craneGlow = [];
      for(const x of [14, 164]) wkMakersBeam(g, x, 20, 12, 230, {collar: 34});
      wkMakersBeam(g, 6, 12, 178, 10, {collar: 24});
      const chain = (x, y1) => { for(let y = 22; y < y1; y += 4){ g.fillStyle = (y >> 2) & 1 ? '#7a7688' : '#56526a'; g.fillRect(x - ((y >> 2) & 1), y, 2 + ((y >> 2) & 1), 3); } };
      chain(46, 86); wkPlates(g, 30, 86, 64, 130, (x, y) => y < 128 - Math.abs(x - 47) * 0.3, 14);
      chain(96, 60); wkTent(g, [...wkBez([96, 60], [96, 110], [104, 150], [96, 180]), ...wkCurl(96, 180, Math.PI / 2, 6, 1, 1).slice(1)], 7, 1.2, {band: 8, suck: 7, side: 1});
      chain(140, 100); wkSuckerPort(g, 140, 112, 10, true);
      for(const [x, y] of [[62, 92], [112, 86], [154, 104]]){ ctx = g; drawMakersPlaque(x, y, 0.3, false); B.craneGlow.push([x, y + 3, 'glyph']); }
      B.craneGlow.push([20, 30], [170, 30], [95, 16]); B.crane = c; }
    // a tentacle mast laid in their cradles under a cutter (its beam: drawWKGlow)
    { const [c, g] = wkCv(260, 170); ctx = g;
      for(const x of [40, 180]){ wkMakersBeam(g, x, 128, 36, 42, {collar: 12}); g.fillStyle = S.shade; g.beginPath(); g.arc(x + 18, 128, 14, Math.PI, 0); g.fill(); }
      wkTent(g, [...wkBez([0, 120], [80, 112], [160, 118], [222, 110]), ...wkCurl(222, 110, -0.2, 9, 1.1, -1).slice(1)], 12, 2, {band: 10, suck: 8, side: 1});
      g.fillStyle = '#ff9ac8'; g.beginPath(); g.ellipse(2, 120, 4, 12, 0, 0, 6.3); g.fill();                         // cut off at the deck
      wkMakersBeam(g, 120, 0, 12, 20); g.strokeStyle = S.shade; g.lineWidth = 6; g.beginPath(); g.moveTo(126, 18); g.lineTo(118, 64); g.stroke();
      g.strokeStyle = S.lit; g.lineWidth = 1; g.beginPath(); g.moveTo(124, 18); g.lineTo(116, 64); g.stroke();
      wkMakersBeam(g, 108, 62, 18, 12, {collar: 6}); B.mastHead = [117, 76]; B.mastCut = [116, 104]; B.mast = c; }
    // a pylon of theirs: a pale column, plaques, its threads
    { const [c, g] = wkCv(70, 260); ctx = g; wkMakersBeam(g, 22, 20, 26, 240, {collar: 40}); wkMakersBeam(g, 14, 8, 42, 12);
      wkMakersBeam(g, 8, 250, 54, 10); B.pylonGlow = [];
      for(const y of [50, 130, 210]){ drawMakersPlaque(35, y, 0.3, false); B.pylonGlow.push([35, y + 3, 'glyph']); } B.pylonGlow.push([35, 4]); B.pylon = c; }
    // their gantry towers: lattices, platforms with lamps, cables slung between (a tile: they go on)
    { const [c, g] = wkCv(360, 520); B.towerLamps = [];
      const L = (x0, y0, x1, y1, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
      const tx = 90, tw = 26;
      L(tx, 30, tx, 520, 3, '#3e3a4c'); L(tx + tw, 30, tx + tw, 520, 3, '#3e3a4c'); L(tx + 1, 30, tx + 1, 520, 1, '#6a6680');
      for(let y = 40; y < 520; y += 24){ L(tx, y, tx + tw, y + 24, 1, '#3e3a4c'); L(tx + tw, y, tx, y + 24, 1, '#3e3a4c'); L(tx, y, tx + tw, y, 2, '#3e3a4c'); }
      for(const y of [120, 300]){ g.fillStyle = '#3e3a4c'; g.fillRect(tx - 14, y, tw + 28, 5);   // (no lit top: up the masts, a lit edge reads as a ledge he could take)
        B.towerLamps.push([tx - 10, y - 3], [tx + tw + 10, y - 3]); }
      g.fillStyle = '#3e3a4c'; g.fillRect(tx - 6, 22, tw + 12, 10); B.towerLamps.push([tx + tw / 2, 18]);
      g.strokeStyle = '#34303f'; g.lineWidth = 1.5;
      for(const [y0, sag] of [[60, 70], [126, 40]]){ g.beginPath(); g.moveTo(tx + tw, y0); g.quadraticCurveTo(tx + tw + 180, y0 + sag * 2, 360 + tx, y0); g.stroke();
        g.beginPath(); g.moveTo(tx - 360 + tw, y0); g.quadraticCurveTo(tx + tw - 180, y0 + sag * 2, tx, y0); g.stroke(); }
      B.towers = c; }
    // a near chain, hanging from the dark, a hook at its foot
    { const [c, g] = wkCv(26, 420); for(let y = 0; y < 384; y += 5){ g.fillStyle = (y / 5) & 1 ? '#262230' : '#14121c'; (y / 5) & 1 ? g.fillRect(11, y, 3, 6) : g.fillRect(9, y, 7, 6); }
      g.strokeStyle = '#1e1a26'; g.lineWidth = 3; g.beginPath(); g.moveTo(12, 382); g.lineTo(12, 398); g.arc(6, 398, 6, 0, Math.PI * 0.85); g.stroke(); B.near = c; }   // a hook
    for(const k of ['wall', 'hull', 'hullB', 'crane', 'mast', 'pylon', 'towers']){ const r = wkRimMask(B[k], 0.75, 0.3); B[k].getContext('2d').drawImage(r, 0, 0); }   // the cerise on their edges too
    for(const k of ['hull', 'hullB', 'crane', 'mast', 'pylon']) B[k] = wkShrink(B[k]);
    for(const k of ['hullGlow', 'hullBGlow', 'craneGlow', 'pylonGlow']) B[k] = B[k].map(([x, y, q]) => [Math.round(x / 2), Math.round(y / 2), q]);
    B.mastHead = B.mastHead.map(v => Math.round(v / 2)); B.mastCut = B.mastCut.map(v => Math.round(v / 2));
  } finally { ctx = keep; }
  return B;
}
// (the yard's pictures are painted large and kept at half size: things that far off are smaller)
function wkShrink(c, k = 0.5){ const [o, g] = wkCv(Math.round(c.width * k), Math.round(c.height * k)); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, o.width, o.height); return o; }
function wkYardPic(k){ const B = WK_BG; return {pylon: [B.pylon, B.pylonGlow], hull: [B.hull, B.hullGlow], hullB: [B.hullB, B.hullBGlow], crane: [B.crane, B.craneGlow], mast: [B.mast, []]}[k]; }
// (drawn at the game's own resolution, onto a canvas of its own, and put on the screen in one go: it's all far off
// and soft, and drawn at three times the size it cost twice the Deep Run's whole frame)
let WK_BGC = null;
function drawWKBack(L, cx, cy){
  if(!WK_BGC){ WK_BGC = document.createElement('canvas'); WK_BGC.width = VW; WK_BGC.height = VH; }
  const main = ctx; ctx = WK_BGC.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0);
  try { wkBackLayers(L, cx, cy); } finally { ctx = main; }
  main.save(); main.imageSmoothingEnabled = false; main.drawImage(WK_BGC, 0, 0, VW, VH); main.restore();
  drawWKMastSky(cx, cy);                                                                    // up the main mast: light falling, a shoal passing
  drawWKDeepBack(L, cx, cy);                                                                // the deep one's head, rising out of the void (wreck-end.js)
}
function wkBackLayers(L, cx, cy){
  const B = wkBgPaint(), Z = WK_Z;
  depthWarm('wreck', () => [[B.wall, Z.wall, {wrapX: true, fillBelow: '#8c889a'}], [B.floor, Z.yard, {wrapX: true, fillBelow: '#4a4658'}],
    ...['pylon', 'hull', 'hullB', 'crane', 'mast'].map(k => [wkYardPic(k)[0], Z.yard]), [B.towers, Z.towers, {wrapX: true}], [B.near, Z.near]]);
  const gr = ctx.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, '#bcb4c0'); gr.addColorStop(0.45, '#7a7484'); gr.addColorStop(1, '#3a3442'); ctx.fillStyle = gr; ctx.fillRect(0, 0, VW, VH);
  const tile = (w, k) => ((-cx * k) % w + w) % w - w;
  { const x0 = Math.round(tile(640, 0.12)); for(let x = x0; x < VW; x += 640) ctx.drawImage(B.air, x, Math.round(-20 - (cy - 450) * 0.1)); }
  const S = wkSeaCanvas(), sy = Math.round(30 - (cy - 470) * 0.22) - 44;                                     // the sea overhead, rippling
  if(sy > -44){ ctx.fillStyle = '#ece6ee'; if(sy > 0) ctx.fillRect(0, 0, VW, sy);
    const a = -Math.round(cx * 0.3 + frame * 0.12) % 320, b = -Math.round(cx * 0.3 - frame * 0.08) % 320;
    for(let x = a - 320; x < VW; x += 320) ctx.drawImage(S, x, sy);
    ctx.globalAlpha = 0.45; for(let x = b - 320; x < VW; x += 320) ctx.drawImage(S, x, sy + 3); ctx.globalAlpha = 1; }
  depthLayer(Z.wall, () => { const y = Math.round(depthY(WK_FOOT.wall, Z.wall, cy)) - 200, x0 = Math.round(tile(640, depthK(Z.wall)));
    for(let x = x0; x < VW; x += 640) depthDraw(B.wall, x, y); }, {baked: true, wrapX: true, fillBelow: '#8c889a'});
  depthLayer(Z.yard, () => { const fy = Math.round(depthY(WK_FOOT.yard, Z.yard, cy)), x0 = Math.round(tile(320, depthK(Z.yard)));
    for(let x = x0; x < VW; x += 320) depthDraw(B.floor, x, fy, {wrapX: true, fillBelow: '#4a4658'});
    for(const Y of WK_YARD){ const [cv] = wkYardPic(Y.k), x = Math.round(depthX(Y.x, Z.yard, cx) - cv.width / 2);
      if(x > VW || x + cv.width < 0) continue; depthDraw(cv, x, fy - cv.height + 2, {}); } }, {baked: true});
  depthLayer(Z.towers, () => { const y = Math.round(depthY(WK_FOOT.towers, Z.towers, cy)) - 520, x0 = Math.round(tile(360, depthK(Z.towers)));
    const u = v => Math.max(0, Math.min(1, v)), k = u((cx + VW / 2 - 1960) / 100) * u((600 - cy) / 140);   // up the masts they fade: their
    if(k >= 1) return; const ga = ctx.globalAlpha; ctx.globalAlpha = ga * (1 - k);                          // ledges read as ground he could take
    for(let x = x0; x < VW; x += 360) depthDraw(B.towers, x, y); ctx.globalAlpha = ga; }, {baked: true, wrapX: true});
}
// UP THE MAIN MAST (the owner's, 2026-12-16: "simplify the gameplay, increase the beauty witnessed by the player"): with
// nothing to do there but climb, something to look at. As he rises above the main top, shafts of light fall from the
// sea overhead, swaying slowly, and a shoal of small fish drifts across behind the mast, glinting as they turn. Both
// fade in with his height and fade out off the mast (behind everything: the play never changes)
const WK_SKY = {x0: 2380, x1: 2880, y0: 330, y1: 150, rays: 5, fish: 30};
function drawWKMastSky(cx, cy){
  const S = WK_SKY, u = v => Math.max(0, Math.min(1, v)), mx = cx + VW / 2;
  const k = u((mx - S.x0) / 80) * u((S.x1 - mx) / 80) * u((S.y0 - cy) / (S.y0 - S.y1)); if(k <= 0) return;
  const surf = Math.max(0, Math.round(30 - (cy - 470) * 0.22) - 40);                                   // (the sea's underside, as wkBackLayers puts it)
  ctx.save();
  for(let i = 0; i < S.rays; i++){                                                                       // the shafts: pale, tapering, swaying
    const ph = frame * 0.004 + i * 1.9, x = ((i * 83 + 30 - cx * 0.3 + Math.sin(ph) * 14) % (VW + 140) + VW + 140) % (VW + 140) - 70;
    const w0 = 5 + (i % 3) * 3, w1 = w0 * 4, len = VH - surf + 20, lean = 0.28 + 0.05 * Math.sin(ph * 0.7);
    const a = k * (0.12 + 0.05 * Math.sin(frame * 0.011 + i * 2.3));
    const g = ctx.createLinearGradient(0, surf, 0, surf + len); g.addColorStop(0, `rgba(252,246,250,${a.toFixed(3)})`); g.addColorStop(0.6, `rgba(240,232,244,${(a * 0.45).toFixed(3)})`); g.addColorStop(1, 'rgba(240,232,244,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w0 / 2, surf); ctx.lineTo(x + w0 / 2, surf); ctx.lineTo(x + w1 / 2 + len * lean, surf + len); ctx.lineTo(x - w1 / 2 + len * lean, surf + len); ctx.fill(); }
  const wx = mx - 260 + (frame * 0.22) % 520, wy = 230 + Math.sin(frame * 0.006) * 30;               // the shoal: across his view, every 40 seconds or so
  const sx0 = (wx - mx) * 0.7 + VW / 2, sy0 = (wy - (cy + VH / 2)) * 0.7 + VH / 2;
  for(let i = 0; i < S.fish; i++){
    const fx = Math.round(sx0 + Math.cos(i * 2.4) * (10 + i % 7 * 3) + Math.sin(frame * 0.02 + i) * 3), fy = Math.round(sy0 + Math.sin(i * 1.7) * (5 + i % 5 * 2) + Math.cos(frame * 0.027 + i * 0.6) * 2);
    if(fx < -4 || fx > VW + 4 || fy < -4 || fy > VH + 4) continue;
    const glint = Math.sin(frame * 0.05 + i * 1.3) > 0.86;
    ctx.globalAlpha = k * 0.85; ctx.fillStyle = glint ? '#fbf6fc' : '#6a6478'; ctx.fillRect(fx, fy, 3, 1); ctx.fillRect(fx - 1, fy - (i & 1), 1, 1); }   // (a body, a flick of tail)
  ctx.restore();
}
// nearer than he is: the chains (drawFG)
function drawWKFG(L, cx, cy){
  const B = WK_BG; if(!B.near) return;
  depthLayer(WK_Z.near, () => { for(const N of WK_NEAR){ const x = Math.round(depthX(N.x, WK_Z.near, cx)) - 13, y = Math.round(depthY(N.y, WK_Z.near, cy)) - 392;
    if(x > VW || x < -26 || y > VH) continue; depthDraw(B.near, x, y); } }, {baked: true});
}
// what of it has its own light (drawn in drawWKGlow, after the light): the far windows, their lamps, the yard's
// teal, the cutter's beam (on, off), its sparks
function drawWKBackGlow(L, cx, cy){
  const B = WK_BG, Z = WK_Z; if(!B.wall) return;
  { const y0 = Math.round(depthY(WK_FOOT.wall, Z.wall, cy)) - 200, x0 = Math.round(((-cx * depthK(Z.wall)) % 640 + 640) % 640 - 640);
    for(let ox = x0; ox < VW; ox += 640) for(const [x, y] of B.wallWin){ const sx = ox + x, sy = y0 + y; if(sx < 0 || sx >= VW || sy < 0 || sy >= VH) continue;
      ctx.fillStyle = WK_TEAL(0.16 + 0.1 * Math.sin(frame * 0.02 + x * 0.7)); ctx.fillRect(sx, sy, 1, 2); } }
  { const y0 = Math.round(depthY(WK_FOOT.towers, Z.towers, cy)) - 520, x0 = Math.round(((-cx * depthK(Z.towers)) % 360 + 360) % 360 - 360);
    for(let ox = x0; ox < VW; ox += 360) for(const [x, y] of B.towerLamps){ const sx = ox + x, sy = y0 + y; if(sx < -6 || sx > VW + 6 || sy < -6 || sy > VH + 6) continue;
      ctx.fillStyle = WK_TEAL(0.55); ctx.fillRect(sx - 1, sy - 1, 2, 2); visGlow(sx, sy, 6, 0.18, JELLY_COL[1]); } }
  const fy = Math.round(depthY(WK_FOOT.yard, Z.yard, cy));
  for(const Y of WK_YARD){ const [cv, pts] = wkYardPic(Y.k), ox = Math.round(depthX(Y.x, Z.yard, cx) - cv.width / 2), oy = fy - cv.height + 2;
    if(ox > VW || ox + cv.width < 0) continue;
    for(const [x, y, k] of pts){ if(k === 'glyph') drawMakersGlyph(ox + x, oy + y, 0.25); else if(k === 'cut'){ ctx.fillStyle = WK_TEAL(0.3 + 0.15 * Math.sin(frame * 0.07 + y)); ctx.fillRect(ox + x, oy + y, 1, 2); }
      else { ctx.fillStyle = WK_TEAL(0.3 + 0.2 * makersPulse(x + y, 1)); ctx.fillRect(ox + x, oy + y, 1, 1); } }
    if(Y.k === 'mast'){ const cyc = (frame + 40) % 320, on = cyc < 200, [hx, hy] = B.mastHead, [tx, ty] = B.mastCut;
      if(on){ const f = 0.6 + 0.3 * Math.sin(frame * 0.9); ctx.fillStyle = WK_TEAL(f); ctx.fillRect(ox + hx, oy + hy, 1, ty - hy);
        ctx.fillStyle = `rgba(232,255,250,${(f * 0.8).toFixed(2)})`; ctx.fillRect(ox + tx - 1, oy + ty - 1, 3, 2);
        visGlow(ox + tx, oy + ty, 10, 0.35, JELLY_COL[1]); visGlow(ox + hx, oy + hy, 5, 0.25, JELLY_COL[1]);
        L.art.sparks.push({x: ox + tx + (Math.random() - 0.5) * 3, y: oy + ty, vx: (Math.random() - 0.5) * 0.8, vy: -0.4 - Math.random() * 0.6, life: 18 + Math.random() * 14}); } } }
  for(const s of L.art.sparks){ ctx.fillStyle = s.life > 14 ? '#e8fffa' : WK_TEAL(s.life / 20); ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }
}
let WK_SEA = null;
function wkSeaCanvas(){
  if(WK_SEA) return WK_SEA; const c = document.createElement('canvas'); c.width = 320; c.height = 44; const g = c.getContext('2d');
  for(let y = 0; y < 44; y++) for(let x = 0; x < 320; x++){ const u = y / 44, s = Math.sin(x * 0.059 + Math.sin(y * 0.4) * 2 + y * 0.25) + Math.sin(x * 0.137 - y * 0.31);
    const v = 0.55 + 0.45 * (1 - u) + (s > 1.1 ? 0.25 : s < -1.2 ? -0.18 : 0); const k = Math.max(0, Math.min(255, Math.round(140 + v * 100)));
    g.fillStyle = `rgba(${k},${k - 6},${k},${(1 - u * u).toFixed(2)})`; g.fillRect(x, y, 1, 1); }
  return (WK_SEA = c); }

function drawWKTerrain(L, cx, cy, vh){ const T = CUR.terrain; if(!T || T.width < 2) return; ctx.drawImage(T, cx, cy, VW, vh, 0, 0, VW, vh); }

// ── the world: the octopuses; the Shrouds' moving parts (the makers': square, straight, black, pale and teal, at odds
// with the ship's curls) ──
function drawWKWorld(L){ drawWKTopsBack(L); drawOcto(WK_OCTO0); for(const O of WK_OCTOS) drawOcto(O); drawWKShWorld(L); drawWKTopsWorld(L); drawWKHullWorld(L); drawWKGuards(L); drawWKHoldWorld(L); drawWKGate(L); drawWKDeepWorld(L); }
function drawWKFront(L){ if(P.carry) drawCarryStone(P.carry, WK_CARRY); drawWKPostReach(L); drawWKHullFront(L); drawWKHoldFront(L); }
const WK_MK = {black: '#06090c', panel: '#0e161c', edge: '#2e5a66', teal: '#78ffe6', white: '#e8fffa'};
function drawWKShWorld(L){
  for(const S of WK_VENTS) drawWKVent(S);
  drawWKHatches(L);
  drawCarry(WK_CARRY);
  WK_POSTS.forEach(W => drawWKPost(W, wkPostLive(L, W)));
  drawWKBoom(L);
  WK_ARMS.forEach((A, i) => drawWKClaw(WK_CARRY.stones[i]));
}
// a makers' claw round a stone's home: three black fingers shut round it while it's there, splayed open once taken
const wkHome = s => !s.held && !s.socket && !s.wash && Math.abs(s.x + 4 - s.home.x) < 2 && Math.abs(s.y + 9 - s.home.y) < 2;
function drawWKClaw(s){
  const hx = s.home.x, hy = s.home.y - 16, shut = wkHome(s), R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  if(shut){ R(hx - 6, hy + 1, 2, 9, WK_MK.black); R(hx + 4, hy + 1, 2, 9, WK_MK.black); R(hx - 5, hy + 9, 2, 2, WK_MK.black); R(hx + 3, hy + 9, 2, 2, WK_MK.black);
    R(hx - 6, hy + 1, 1, 8, WK_MK.edge); R(hx + 5, hy + 1, 1, 8, WK_MK.edge); R(hx - 1, hy + 1, 2, 3, WK_MK.black); }
  else { for(const sd of [-1, 1]){ R(hx + sd * 5 - (sd < 0 ? 1 : 0), hy + 1, 2, 3, WK_MK.black); R(hx + sd * 8 - (sd < 0 ? 1 : 0), hy + 3, 2, 3, WK_MK.black); R(hx + sd * 10 - (sd < 0 ? 1 : 0), hy + 6, 2, 2, WK_MK.black); }
    R(hx - 1, hy + 1, 2, 2, WK_MK.black); }
}
// their vent: blowing, a column of pale air rising fast between two straight edges (her spouts braid and curl; theirs don't)
function drawWKVent(S){
  const k = S.k; if(k <= 0.02) return;
  const top = Math.round(Math.min(S.top, S.base - (S.base - S.top) * k)), H = S.base - top;
  ctx.fillStyle = `rgba(200,255,244,${(0.07 * k).toFixed(2)})`; ctx.fillRect(S.x + 3, top, S.w - 6, H);
  ctx.fillStyle = `rgba(120,255,230,${(0.35 * k).toFixed(2)})`; ctx.fillRect(S.x + 2, top + 4, 1, H - 4); ctx.fillRect(S.x + S.w - 3, top + 4, 1, H - 4);
  for(let i = 0; i < 16; i++){ const u = ((frame * 5 + i * 53) % H) / H, y = Math.round(S.base - u * H), x = S.x + 4 + ((i * 7) % (S.w - 8));
    ctx.fillStyle = i % 3 ? `rgba(232,255,250,${(0.55 * k * (1 - u * 0.5)).toFixed(2)})` : `rgba(120,255,230,${(0.5 * k).toFixed(2)})`; ctx.fillRect(x, y, 1, 5); }
  for(let i = 0; i < 6; i++){ const u = ((frame * 0.04 + i / 6) % 1), d = i & 1 ? 1 : -1;      // spilling out square at its top
    ctx.fillStyle = `rgba(232,255,250,${(0.5 * k * (1 - u)).toFixed(2)})`; ctx.fillRect(Math.round(S.x + S.w / 2 + d * (4 + u * 12)), top + Math.round(u * 3), 2, 1); }
}
// their hatches: a black plate that slides out of its slot under the top's floor and shuts over the hole
function drawWKHatches(L){
  WK_TOPS.forEach((T, i) => { const H = L.hatch[i], w = T.hole[1] - T.hole[0], u = H.shut ? Math.min(1, H.t / 10) : 0, pw = Math.round(w * u);
    ctx.fillStyle = WK_MK.black; ctx.fillRect(T.hole[1], T.y + 2, 6, 4);                                         // its slot
    if(pw <= 0) return; const x = T.hole[1] - pw;
    ctx.fillStyle = WK_MK.panel; ctx.fillRect(x, T.y, pw, 5); ctx.fillStyle = MAKERS_PALE.lit; ctx.fillRect(x, T.y, pw, 1);
    ctx.fillStyle = WK_MK.black; ctx.fillRect(x, T.y + 5, pw, 1); ctx.fillRect(x, T.y, 1, 6); });
}
// their posts: a square black pillar, a pale cap, a seam up its face (lit teal while touching it would do something)
function drawWKPost(W, live){
  const x = W.x - 2, y = W.y - 15;
  ctx.fillStyle = WK_MK.black; ctx.fillRect(x - 1, y, 7, 15); ctx.fillStyle = WK_MK.panel; ctx.fillRect(x, y + 2, 5, 13);
  ctx.fillStyle = WK_MK.edge; ctx.fillRect(x, y + 2, 1, 13);
  ctx.fillStyle = MAKERS_PALE.face; ctx.fillRect(x - 2, y - 2, 9, 3); ctx.fillStyle = MAKERS_PALE.lit; ctx.fillRect(x - 2, y - 2, 9, 1); ctx.fillStyle = MAKERS_PALE.ink; ctx.fillRect(x - 2, y + 1, 9, 1);
  ctx.fillStyle = live ? WK_MK.teal : '#1a2a34'; ctx.fillRect(x + 2, y + 4, 1, 9);
}
// their boom: a straight pale beam from a black block on the topmast, a collar every 12px; its ring on a short cable
function drawWKBoom(L){
  const B = WK_BOOM, E = wkBoomEnd(L.boom.k), dx = (E.x - B.px) / B.len, dy = (E.y - B.py) / B.len, S = MAKERS_PALE;
  for(let i = 4; i <= B.len; i++){ const x = Math.round(B.px + dx * i), y = Math.round(B.py + dy * i), band = i % 12 < 2;
    ctx.fillStyle = S.ink; ctx.fillRect(x, y - 2, 1, 5); ctx.fillStyle = band ? S.lit : S.face; ctx.fillRect(x, y - 1, 1, 3); ctx.fillStyle = band ? S.face : S.lit; ctx.fillRect(x, y - 1, 1, 1); ctx.fillStyle = S.shade; ctx.fillRect(x, y + 1, 1, 1); }
  ctx.fillStyle = S.ink; ctx.fillRect(Math.round(E.x) - 2, Math.round(E.y) - 2, 5, 5); ctx.fillStyle = S.face; ctx.fillRect(Math.round(E.x) - 1, Math.round(E.y) - 1, 3, 3);
  ctx.fillStyle = WK_MK.black; ctx.fillRect(B.px - 5, B.py - 5, 11, 11); ctx.fillStyle = WK_MK.panel; ctx.fillRect(B.px - 4, B.py - 4, 9, 9);   // its block
  ctx.fillStyle = S.lit; ctx.fillRect(B.px - 5, B.py - 5, 11, 1);
  const R = WK_BOOMRING; ctx.fillStyle = S.shade; ctx.fillRect(R.x, Math.round(E.y) + 2, 1, R.y - Math.round(E.y) - 5);
  wkRing(ctx, R.x, R.y);
}
// what of it glows (after the light): the vent's mouth, the posts' seams, the boom's block, the hatch's seam, the stones
function drawWKShGlow(L, cx, cy){
  ctx.save(); ctx.translate(-cx, -cy);                                                  // (world space; the stones' own pass is in screen space)
  for(const S of WK_VENTS) if(S.k > 0.1){ visGlow(S.x + S.w / 2, S.base - 3, 12, 0.35 * S.k, JELLY_COL[1]); visGlow(S.x + S.w / 2, Math.min(S.top, S.base - (S.base - S.top) * S.k) + 2, 10, 0.25 * S.k, '#e8fffa'); }
  WK_POSTS.forEach(W => { if(!wkPostLive(L, W)) return; const a = 0.5 + 0.3 * Math.sin(frame * 0.08 + W.x);
    ctx.fillStyle = WK_TEAL(a); ctx.fillRect(W.x, W.y - 11, 1, 9); visGlow(W.x, W.y - 8, 9, 0.25 * a, JELLY_COL[1]); });
  const B = WK_BOOM, moving = L.boom.k !== L.boom.to; ctx.fillStyle = WK_TEAL(moving ? 0.6 + 0.4 * ((frame >> 2) & 1) : 0.7); ctx.fillRect(B.px - 1, B.py - 1, 3, 3);
  visGlow(B.px, B.py, moving ? 12 : 7, moving ? 0.4 : 0.2, JELLY_COL[1]);
  WK_TOPS.forEach((T, i) => { const H = L.hatch[i]; if(!H.shut) return; const w = Math.round((T.hole[1] - T.hole[0]) * Math.min(1, H.t / 10));
    ctx.fillStyle = WK_TEAL(0.5); ctx.fillRect(T.hole[1] - w + 1, T.y + 3, Math.max(0, w - 2), 1); });
  WK_ARMS.forEach((A, i) => { const s = WK_CARRY.stones[i]; if(!wkHome(s)) return;   // the claw's scan on the stone it holds: teal, sweeping, seen from afar
    const hx = s.home.x, hy = s.home.y - 16, a = 0.55 + 0.25 * Math.sin(frame * 0.06 + i), sw = Math.round(Math.sin(frame * 0.05 + i * 2) * 3);
    ctx.fillStyle = WK_TEAL(0.22 * a); for(let r = 0; r < 12; r++){ const w = 2 + Math.round(r * 0.7); ctx.fillRect(hx - w + sw * r / 12, hy + 2 + r, w * 2, 1); }
    ctx.fillStyle = WK_TEAL(0.9); ctx.fillRect(hx - 1, hy, 2, 1); visGlow(hx, hy + 9, 16, 0.32 * a, JELLY_COL[1]); });
  drawWKTopsGlow(L);
  drawWKHullGlow(L);
  ctx.restore();
  drawCarryLit(WK_CARRY, cx, cy);
}

// ── the light: inky blue, darker low down and in the hull; her white cut into it (the owner's: the cerise all over was
// too much; it's an edge on things, drawn after the light, in drawWKGlow) ──
const WK_LM = document.createElement('canvas'); WK_LM.width = 80; WK_LM.height = 50; const WK_LG = WK_LM.getContext('2d');
const wkInk = y => { const u = Math.max(0, Math.min(1, (y - 250) / 750)); return [Math.round(112 - 64 * u), Math.round(132 - 72 * u), Math.round(206 - 92 * u)]; };   // inky blue by height
const wkRGB = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function wkHer(){ const H = wkHer0(); if(LEVEL.gate) H.r *= Math.max(0.05, 1 - wkGateIn(LEVEL)); return H; }   // (into their gate: her light goes in with him)
function wkHer0(){ const ash = Math.max(0, Math.min(1, JELLY.bleach - 1));
  if(jellySags()){ const Hd = LEVEL.hold, f = Hd && LEVEL.cp >= WK_CP_HOLD && Hd.dk ? Math.min(1, Hd.dk / WK_FADE) : 0;   // (sagging: small, flat grey; in the hold's black,
    return {r: 48 - (48 - WK_FADE_R) * f, c: [150 - 40 * f, 154 - 40 * f, 158 - 38 * f]}; }                                    //  failing the longer he's there)
  if(LEVEL.blaze && !LEVEL.spent) return {r: 104, c: [255, 255, 255]};                                                            // (blazing: the Hold)
  return {r: 62 - 12 * ash, c: [255 - 30 * ash, 255 - 26 * ash, 252 - 18 * ash]}; }   // her light: cooling and a little smaller as she greys
function drawWKLight(L, cx, cy){
  const g = WK_LG, k = 4;
  const gr = g.createLinearGradient(0, 0, 0, 50); gr.addColorStop(0, wkRGB(wkInk(cy), 1)); gr.addColorStop(1, wkRGB(wkInk(cy + VH), 1)); g.fillStyle = gr; g.fillRect(0, 0, 80, 50);
  const box = (x0, y0, x1, y1, col) => { g.fillStyle = col; g.fillRect((x0 - cx) / k, (y0 - cy) / k, (x1 - x0) / k, (y1 - y0) / k); };
  box(0, WK_LIP.roof, 112, WK_LIP.y, 'rgba(60,70,80,0.85)');                                                   // her tunnel: dim
  box(WK_DECK.x0, WK_DECK.y + WK_DECK.h, WK_DECK.x1, WK_TW.y + 2, 'rgba(22,30,70,0.8)');                        // the tween deck: dark
  box(WK_FC.x0, WK_FC.y + 4, WK_FC.x1, WK_H, 'rgba(30,38,84,0.6)');                                              // her side, low down:
  box(WK_DECK.x0, WK_TW.y + 4, WK_DECK.x1, WK_H, 'rgba(30,38,84,0.6)');                                            //  the bow's, the waist's
  const spot = (x, y, r, c, a) => { const sx = (x - cx) / k, sy = (y - cy) / k; if(sx < -r || sx > 80 + r || sy < -r || sy > 50 + r) return;
    const q = g.createRadialGradient(sx, sy, 0, sx, sy, r); q.addColorStop(0, wkRGB(c, a)); q.addColorStop(0.55, wkRGB(c, a * 0.55)); q.addColorStop(1, wkRGB(c, 0)); g.fillStyle = q; g.fillRect(sx - r, sy - r, r * 2, r * 2); };
  for(const [x, y] of WK_LAMPS) spot(x, y - 10, 7, [170, 255, 236], 0.7);
  for(const [x, y, w, h, kd] of WK_EMIT){ if(kd === 'lamp') spot(x, y + 6, 9, [170, 255, 236], 0.6); else if(kd === 'gland') spot(x, y, 4, [255, 110, 190], 0.4); else if(kd === 'cut' && w * h > 30) spot(x + w / 2, y + h / 2, 5, [170, 255, 236], 0.35); }
  for(const O of [WK_OCTO0, ...WK_OCTOS]) if(octoOut(O) > 0) spot(O.x + O.face * 6, O.y, 5, [255, 190, 226], 0.55);   // an octopus out of its hole: its own dim glow, so it's seen in the dark
  box(WK_HULL.x0 - 10, WK_DECK.y + WK_DECK.h, WK_HULL.x1, WK_KEEL, 'rgba(8,9,26,0.9)');                          // the Hull: dark inside
  box(WK_HOLD.x0, WK_HOLD.top, WK_HOLD.x1, WK_KEEL, 'rgba(8,9,26,0.9)');                                         // and the Hold
  if(L.inside > 0.01){ g.fillStyle = `rgba(5,6,16,${(0.84 * L.inside).toFixed(3)})`; g.fillRect(0, 0, 80, 50); }   // inside her: all dark but what has its own light   // inside her: all dark but what has its own light
  if(L.hull){ spot((WK_POOP.hole[0] + WK_POOP.hole[1]) / 2, WK_DECK.y + 14, 7, [255, 96, 184], 0.55);                 // the breach: the field's light falling in
    WK_FRIEZE.xs.forEach((X, i) => { if(i < 5 && L.frieze[i]) spot(X, WK_FRIEZE.y + 20, 7, [170, 255, 236], 0.3 * L.frieze[i]); });
    if(L.erase.t >= 0 && !L.erase.done) spot(WK_FRIEZE.xs[5], WK_FRIEZE.y + 20, 6, [170, 255, 236], 0.5);
    { const B = L.bosun, lx = B.x + B.dir * 9, ly = WK_CREW.y - 16; spot(lx, ly, 5, [255, 170, 210], 0.9); for(const [d, r, a] of [[24, 6, 0.6], [48, 7, 0.45], [72, 7, 0.3]]) spot(lx + B.dir * d, ly + 2, r, [255, 150, 200], a); }
    for(const [x, y] of WK_HULL_LAMPS) spot(x, y + 6, 8, [255, 120, 196], 0.5);
    spot(2732, 1030, 8, [255, 96, 184], 0.45); spot(2732, WK_CREW.y - 2, 6, [255, 96, 184], 0.5); wkHoldLight(L, spot, box); }
  const H = wkHer(), hid = L.hide >= 10 ? Math.min(1, (L.hide - 6) / 10) : 0; spot(P.x + 5, P.y + 9, H.r / k * (1 - 0.65 * hid), H.c, 1 - 0.5 * hid);
  if(P.sling) spot(P.sling.a.x, P.sling.a.y, 5, H.c, 0.7);                                                    // what she holds, in her light
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true; ctx.drawImage(WK_LM, 0, 0, VW, VH); ctx.restore();
}
const WK_FADE = 2700, WK_FADE_R = 30;                                                  // her light in the hold's black: from 48 to 30 over 45 seconds
const WK_LAMPS = [[250, WK_CW.y], [420, WK_CW.y], [770, WK_CW.y], [1000, WK_CW.y]];

// ── what has its own light ──
// The flakes in the air (DESIGN.md, the Wreck's look: the owner's question, what are they?): flakes of her skin. The
// makers' cutting sheds them, and their field lifts them, so they rise, turning (a glint as one catches her light),
// cerise, the pink of her suckers, inky blue. They come off the glowing cuts in her side as he passes, and the cutter in the
// yard behind sparks as it works. The drips falling are the sea's, from overhead.
const WK_FLAKE = [[214, 70, 150], [255, 196, 222], [80, 96, 190]];   // her skin's colours: cerise, sucker-pink, inky blue
function wkFlake(i, y){ return {i, x: hash2(i, 661) * VW, y, z: 0.3 + hash2(i, 663) * 0.7, ph: hash2(i, 664) * 6, spin: 0.03 + hash2(i, 665) * 0.08, c: Math.floor(hash2(i, 666) * 3)}; }
function wkDrawFlake(x, y, f, a){ const s = Math.sin(f.ph), c = WK_FLAKE[f.c], glint = s > 0.97;
  ctx.fillStyle = glint ? `rgba(255,240,228,${Math.min(1, a * 2.2).toFixed(2)})` : `rgba(${c[0]},${c[1]},${c[2]},${(a * (0.55 + 0.45 * Math.abs(s))).toFixed(2)})`;
  ctx.fillRect(Math.round(x), Math.round(y), Math.abs(s) > 0.45 ? 2 : 1, 1); }
function wkArtReset(L){ L.art = {flakes: Array.from({length: 30}, (_, i) => wkFlake(i, hash2(i, 662) * VH)), shed: [], sparks: [], drips: [], dripT: 30, her: []}; }
function wkArtTick(L){
  const A = L.art; if(!A) return;
  for(const f of A.flakes){ f.y -= 0.1 * f.z + 0.04; f.x += Math.sin((frame + f.ph * 40) * 0.013) * 0.08; f.ph += f.spin; if(f.y < -3) Object.assign(f, wkFlake(f.i + frame, VH + 2)); }
  if(frame % 7 === 0) for(const [x, y, w, h, k] of WK_EMIT) if(k === 'cut' && x + w > camX && x < camX + VW && y > camY && y < camY + VH && Math.random() < 0.35)   // shed off the cuts in her
    A.shed.push({x: x + Math.random() * w, y: y + Math.random() * h, vx: (Math.random() - 0.5) * 0.2, life: 240, ph: Math.random() * 6, spin: 0.05 + Math.random() * 0.1, c: Math.random() < 0.6 ? 0 : 1});
  for(const f of A.shed){ f.y -= 0.18; f.x += f.vx + Math.sin(f.life * 0.05) * 0.06; f.ph += f.spin; f.life--; } A.shed = A.shed.filter(f => f.life > 0);
  for(const s of A.sparks){ s.x += s.vx; s.y += s.vy; s.vy += 0.03; s.life--; } A.sparks = A.sparks.filter(s => s.life > 0).slice(-40);
  if(--A.dripT <= 0){ A.dripT = 14 + Math.floor(Math.random() * 30); A.drips.push({x: camX + Math.random() * VW, y: camY - 4, vy: 1 + Math.random(), life: 260}); }   // drips from the sea overhead, falling like slow sparks
  for(const d of A.drips){ d.vy = Math.min(5, d.vy + 0.06); d.y += d.vy; d.life--;
    for(const c of WK.colliders) if(d.x >= c.x && d.x < c.x + c.w && d.y >= c.y && d.y < c.y + 6){ d.life = 0; d.splash = 8; if(Math.abs(d.x - P.x) < 160 && Math.random() < 0.3) SND.sfx('drip', 0.9 + Math.random() * 0.4, kitPan(d.x), 0.35, 0.6); break; } }
  A.drips = A.drips.filter(d => d.life > 0 && d.y < camY + VH + 20);
  if(frame % 9 === 0 && !P.sling) A.her.push({x: P.x + 3 + Math.random() * 4, y: P.y + 8, life: 60});           // motes rising off her
  for(const m of A.her){ m.y -= 0.25; m.x += Math.sin(m.life * 0.2) * 0.15; m.life--; } A.her = A.her.filter(m => m.life > 0);
}
function drawWKGlow(L, cx, cy){
  drawWKBackGlow(L, cx, cy);
  ctx.save(); ctx.translate(-cx, -cy); drawWKHoldMural(LEVEL); ctx.restore();                                 // (the Hold's mural: under him)
  if(WK_RIM){ const vh = Math.min(VH, WK_H - cy);   // the field's cerise on the edges of things (softened with the world when the focus is pulled: the survey)
    depthLayer(0, () => ctx.drawImage(WK_RIM, cx, cy, VW, vh, 0, 0, VW, vh));
    if(!wkGateHid(L)){ ctx.save(); ctx.translate(-cx, -cy); abilities('drawBack'); drawPlayer(); abilities('drawFront'); ctx.restore(); } }   // (and him over it: it lights what's behind him)
  ctx.save(); ctx.translate(-cx, -cy);
  drawWKGuardsGlow(LEVEL); drawWKPearlGlow(cx, cy); drawWKHoldGlow(LEVEL); drawWKDeepGlow(LEVEL);                                       // the pearl's light out of the breach (wreck-way.js)
  // the makers' teal: their thread (pulses running east), their lamps, the arch's glyph, the clamp's studs
  for(const [x, y, w, h, kind] of WK_EMIT){ if(x + w < cx - 4 || x > cx + VW + 4 || y < cy - 8 || y > cy + VH + 8) continue;
    if(kind === 'thread'){ for(let i = 0; i < w; i += 2){ const a = makersPulse(x + i, 1) * 0.8; ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x + i, y, 2, 1); } }
    else if(kind === 'dot'){ ctx.fillStyle = WK_TEAL(0.35 + 0.25 * Math.sin(frame * 0.04 + x)); ctx.fillRect(x, y, 1, 1); }
    else if(kind === 'vthread'){ for(let i = 0; i < h; i += 2){ const a = makersPulse(x * 0.3 + i, 1) * 0.7; ctx.fillStyle = WK_TEAL(a); ctx.fillRect(x, y + i, 1, 2); } }
    else if(kind === 'glyph') drawMakersGlyph(x, y, 0.45 + 0.15 * Math.sin(frame * 0.05));
    else if(kind === 'rune'){ const a = 0.3 + 0.25 * Math.sin(frame * 0.03 + x * 0.7 + y * 0.3); ctx.fillStyle = WK_TEAL(a); for(const [dx, dy] of WK_RUNES[w]) ctx.fillRect(x + dx, y + dy, 1, 1); }   // their runes, breathing
    else if(kind === 'cut'){ const f = 0.5 + 0.25 * Math.sin(frame * 0.06 + x * 0.3 + y * 0.2); ctx.fillStyle = WK_TEAL(f); ctx.fillRect(x, y, Math.max(1, w), Math.max(1, h));   // where they've cut her: aglow
      if(((frame >> 2) + x + y) % 23 === 0){ ctx.fillStyle = '#e8fffa'; ctx.fillRect(x + (w > 1 ? (frame * 7) % w : 0), y + (h > 1 ? (frame * 7) % h : 0), 1, 1); }
      if(w * h > 20 || (frame + x) % 3 === 0) visGlow(x + w / 2, y + h / 2, 6, 0.12, JELLY_COL[1]); }
    else if(kind === 'lamp'){ ctx.fillStyle = WK_TEAL(0.9); ctx.fillRect(x - 2, y - 2, 4, 3); ctx.fillStyle = '#e8fffa'; ctx.fillRect(x - 1, y - 2, 2, 1); visGlow(x, y, 10, 0.3, JELLY_COL[1]); }
    else if(kind === 'tip'){ const on = (frame + x) % 90 < 50; ctx.fillStyle = WK_TEAL(on ? 0.9 : 0.3); ctx.fillRect(x - 1, y - 1, 2, 2); if(on) visGlow(x, y, 6, 0.25, JELLY_COL[1]); }
    else if(kind === 'seam'){ const a = 0.5 + 0.3 * Math.sin(frame * 0.11 + x * 0.7) + 0.2 * Math.sin(frame * 0.37 + y); ctx.fillStyle = `rgba(180,138,255,${Math.min(1, a).toFixed(2)})`; ctx.fillRect(x, y, Math.max(1, w), Math.max(1, h)); visGlow(x + w / 2, y + h / 2, w > 4 ? 16 : 5, 0.18 * a, '#b48aff'); }   // the pearl's light, at its door's seams
    else if(kind === 'gland'){ const a = 0.35 + 0.15 * Math.sin(frame * 0.03 + x); ctx.fillStyle = `rgba(255,90,176,${a.toFixed(2)})`; ctx.fillRect(x - 1, y - 1, 3, 2); visGlow(x, y, 7, a * 0.4, '#ff5ab0'); } }
  for(const [x, y] of WK_LAMPS){ if(x < cx - 20 || x > cx + VW + 20) continue; ctx.fillStyle = WK_TEAL(0.9); ctx.fillRect(x - 2, y - 17, 5, 3); ctx.fillStyle = '#e8fffa'; ctx.fillRect(x, y - 16, 1, 1); visGlow(x, y - 16, 9, 0.3, JELLY_COL[1]); }
  // the rings: a white glint on the one she could take (her light on it), steady on the one she holds
  for(const A of WK.anchors){ if(A.off || A.x < cx - 10 || A.x > cx + VW + 10) continue;
    if(P.sling && P.sling.a === A){ visGlow(A.x, A.y, 6, 0.3, '#ffffff'); continue; }
    if(slingInReach(A, 18)){ const tw = (frame >> 3) & 1; ctx.fillStyle = '#ffffff'; ctx.fillRect(A.x - 1 - tw, A.y - 4, 1, 1); ctx.fillRect(A.x + 2 + tw, A.y - 4, 1, 1);
      ctx.fillRect(A.x + 3, A.y + 1, 1, 1); visGlow(A.x, A.y, 7, 0.25 + 0.1 * tw, '#ffffff'); }
    else { const a = 0.35 + 0.25 * Math.sin(frame * 0.05 + A.x * 0.1); ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; ctx.fillRect(A.x, A.y - 4, 1, 1);   // out of reach: a faint
      visGlow(A.x, A.y, 5, a * 0.25, '#ffffff'); } }                                                                                                                      // breath, so the way reads from afar
  drawOctoGlow(WK_OCTO0); for(const O of WK_OCTOS) drawOctoGlow(O);
  ctx.restore(); drawWKShGlow(L, cx, cy); ctx.save(); ctx.translate(-cx, -cy);
  // drips (lit by the field as they fall), feathers, the watchers
  for(const d of L.art.drips){ ctx.fillStyle = 'rgba(190,210,255,0.7)'; ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 2); }
  for(const f of L.feathers){ ctx.fillStyle = (f.life >> 3) & 1 ? JELLY_COL[1] : JELLY_COL[2]; ctx.fillRect(Math.round(f.x), Math.round(f.y), 1 + (f.r > 3 ? 1 : 0), 1); }
  for(const b of L.birds) drawWKWatcher(b);
  // her: the purest light in the place, white, a little bloom, motes rising off her
  if(!P.chute && !wkGateHid(L)){ const H = wkHer(), c = `rgb(${H.c.join(',')})`; visGlow(P.x + 3 + (P.dir > 0 ? 0 : 4), P.y + 9, 9, 0.22, c);
    for(const m of L.art.her){ ctx.fillStyle = `rgba(${H.c.join(',')},${(m.life / 60 * 0.8).toFixed(2)})`; ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1); } }
  else if(P.chute) visGlow(P.x + 5, P.y - 18, 16, 0.22, '#ffffff');
  ctx.restore();
  for(const f of L.art.flakes) wkDrawFlake(((f.x - cx * 0.15 * f.z) % VW + VW) % VW, f.y, f, 0.3 * f.z);   // the flakes, rising
  for(const f of L.art.shed) wkDrawFlake(f.x - cx, f.y - cy, f, 0.5 * Math.min(1, f.life / 60));
}

// the watchers, changed: a soft canopy for wings, pulsing; three streamers trailing; a glow that breathes. Still the
// watchers (head, eye, beak; they perch and turn to follow him). Unchanged (just out of her tunnel), the birds; while
// changing, a flare and the one giving way to the other
function drawWKWatcher(b){
  const x = Math.round(b.x), y = Math.round(b.y), face = b.sit ? P.x + 5 > b.x : b.vx > 0;
  const m = b.form === 0 ? 0 : b.morph >= 99 ? 1 : Math.min(1, b.morph / 24);
  if(m < 1){ ctx.globalAlpha = 1 - m; drawBirdRows(birdFlap(frame + b.i * 3), x - 7, y - 4, face); ctx.globalAlpha = 1; }
  if(b.form === 1 && b.morph < 30) visGlow(x, y, 6 + b.morph * 0.6, 0.6 * (1 - b.morph / 30), '#e8fffa');
  if(m <= 0) return;
  ctx.globalAlpha = m;
  const ph = ((frame + b.i * 7) % WK_FLOCK.pulse) / WK_FLOCK.pulse, beat = b.sit ? 0.15 + 0.1 * Math.sin(frame * 0.05 + b.i) : ph < 0.25 ? ph / 0.25 : 1 - (ph - 0.25) / 0.75;
  const cw = b.sit ? 4 : Math.round(6 - beat * 2), ch = b.sit ? 3 : Math.round(4 + beat * 2), s = face ? 1 : -1, C = JELLY_COL;
  visGlow(x, y - 2, 8, 0.12 + 0.12 * (b.sit ? 0.5 + 0.5 * Math.sin(frame * 0.05 + b.i) : 1 - beat), C[1]);
  // its streamers: three, trailing behind (hanging down, perched)
  for(let k = 0; k < 3; k++){ let x0 = x - s * 2, y0 = y + 1; const n = 9 + k * 2;
    for(let j = 1; j <= n; j++){ const w = Math.sin(frame * 0.12 + j * 0.6 + k * 2) * (0.5 + j * 0.07);
      const x1 = b.sit ? x - s * (1 + k) + w : x - s * (2 + j * 0.9) + (k - 1) * 0.6 * j * 0.3, y1 = b.sit ? y + j : y + 1 + (k - 1) * j * 0.25 + w;
      ctx.fillStyle = j === n ? '#c0fff4' : j > n - 3 ? C[2] : C[1]; ctx.fillRect(Math.round(x1), Math.round(y1), 1, 1); x0 = x1; y0 = y1; } }
  // its body and head: teal, the eye dark, the beak pale
  ctx.fillStyle = C[1]; ctx.fillRect(x - 2, y - 2, 4, 3); ctx.fillStyle = C[2]; ctx.fillRect(x - 2, y, 4, 1);
  ctx.fillStyle = C[1]; ctx.fillRect(x + s * 2 - (s < 0 ? 1 : 0), y - 4, 2, 2); ctx.fillStyle = '#06222a'; ctx.fillRect(x + s * 3 - (s < 0 ? 0 : 0), y - 4, 1, 1);
  ctx.fillStyle = '#e8fffa'; ctx.fillRect(x + s * 4, y - 3, 1, 1); ctx.fillRect(x + s * 5, y - 3, 1, 1);
  // its canopy: a dome over its back, translucent, its rim bright
  for(let dx = -cw; dx <= cw; dx++){ const u = dx / (cw + 0.5), hh = Math.round(ch * Math.sqrt(Math.max(0, 1 - u * u))), top = y - 2 - hh, rx = x - s * 1 + dx;
    ctx.fillStyle = C[0]; ctx.fillRect(rx, top, 1, 1);
    for(let yy = top + 1; yy < y - 1; yy++) if((rx + yy) & 1){ ctx.fillStyle = yy - top < 2 ? C[1] : C[2]; ctx.fillRect(rx, yy, 1, 1); }
    if(!b.sit && Math.abs(dx) === cw) { ctx.fillStyle = '#5ae8c8'; ctx.fillRect(rx, y - 1, 1, 2); } }
  ctx.globalAlpha = 1;
}

function drawWKCaption(L){                                       // a chapter's name: the Gangway from black; the Shrouds as he starts up
  drawWKSurvey(L); drawWKHoldCaption(L);
  const C = L.card; if(!C) return; const t = L.t - C.t0; if(t < 0 || t > WK_CARD){ if(t > WK_CARD) L.card = null; return; }
  drawChapterCard(C.b, Math.min(1, t / 30, (WK_CARD - t) / 30));                     // (every card's panel: game/hb2.js)
}
function drawWKOverlay(L){
  let a = 0; if(L.t < WK_IN.fade) a = 1 - L.t / WK_IN.fade;
  if(L.fin){ const [f0, f1] = WK_FIN.fade; a = Math.max(a, Math.min(1, Math.max(0, (L.fin.t - f0) / (f1 - f0)))); }
  a = Math.max(a, wkDropDark(L), wkSurveyDark(L), wkGateDark(L));                                 // down the breach; caught by the crew
  if(L.ping > 0) drawMuralPing(L.ping);
  if(gameover && win) a = 1;
  if(a > 0){ ctx.fillStyle = `rgba(2,4,12,${a.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH); }
}

// ═══ THE TOPS: what moves (the shapes and play: game/wreck-tops.js; the rest painted in wreck-paint.js, wkPaintTops) ═══
// the crews' lines, behind the octopuses: from each ring up over its pulley and down into its holder's hole (slack
// while it sleeps; taut, trembling, while it hauls)
function drawWKTopsBack(L){
  for(const H of WK_HAUL){ const A = H.A, [px, py] = H.pulley, O = H.O, k = H.k, tr = k > 0.5 ? ((frame >> 1) & 1) * 0.5 : 0;
    ctx.strokeStyle = WK_S.pipeD; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(A.x + 0.5, A.y - 4); ctx.lineTo(px + 0.5 + tr, py + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 0.5, py); ctx.quadraticCurveTo((px + O.x) / 2, (py + O.y) / 2 + 10 * (1 - k), O.x + 0.5, O.y - 2); ctx.stroke(); }
}
function drawWKTopsWorld(L){
  const S = MAKERS_PALE, R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  // the crane's jib: a black lattice from its head to its tip (theirs: square, straight; and not pale, or it reads as a
  // ledge), slewing round, seen side on: shortening as it swings towards us or away; the ring on a pendant from its tip
  { const C = WK_CRANE, A = WK_JIB[0], tip = A.x, s = Math.sign(tip - C.px) || 1, n = Math.abs(tip - C.px);
    for(let i = 0; i <= n; i++){ const x = C.px + s * i; R(x, C.py - 3, 1, 1, WK_MK.black); R(x, C.py + 2, 1, 1, WK_MK.black); R(x, C.py - 3, 1, 1, i % 2 ? WK_MK.black : WK_MK.edge);
      const k = i % 10, d = k < 5 ? k : 9 - k; R(x, C.py - 2 + d, 1, 1, WK_MK.black); }
    R(tip - 2, C.py - 4, 5, 8, WK_MK.black); R(tip - 1, C.py - 3, 3, 1, S.lit);
    ctx.fillStyle = WK_MK.black; ctx.fillRect(C.px - 6, C.py - 6, 13, 12); ctx.fillStyle = WK_MK.panel; ctx.fillRect(C.px - 5, C.py - 5, 11, 10); ctx.fillStyle = S.lit; ctx.fillRect(C.px - 6, C.py - 6, 13, 1);   // its slewing head
    R(tip, C.py + 4, 1, A.y - C.py - 8, WK_MK.black); wkRing(ctx, Math.round(tip), A.y); }
  // the crews' rings (hauled up or hanging)
  for(const H of WK_HAUL) wkRing(ctx, H.A.x, H.A.y);
  // the car: a black cradle, its trolley on the cable, two hangers, its floor
  { const p = WK_CAR.plat, x = p.x, y = p.y, cx = x + WK_CAR.w / 2 + 2, ty = y - WK_CAR.hang;
    R(cx - 5, ty - 3, 10, 6, WK_MK.black); R(cx - 4, ty - 2, 8, 1, S.lit); R(cx - 3, ty - 4, 2, 2, S.face); R(cx + 1, ty - 4, 2, 2, S.face);   // its trolley, wheels on the cable
    R(cx - 1, ty + 3, 2, 6, WK_MK.black); R(x + 3, ty + 8, WK_CAR.w - 6, 2, WK_MK.black); R(x + 3, ty + 8, WK_CAR.w - 6, 1, WK_MK.edge);   // its trolley's yoke
    R(x + 3, ty + 10, 2, WK_CAR.hang - 10, WK_MK.black); R(x + WK_CAR.w - 5, ty + 10, 2, WK_CAR.hang - 10, WK_MK.black); R(x + 3, ty + 10, 1, WK_CAR.hang - 10, WK_MK.edge);
    R(x, y, WK_CAR.w, 4, WK_MK.panel); R(x, y, WK_CAR.w, 1, S.lit); R(x, y + 4, WK_CAR.w, 1, WK_MK.black); R(x, y - 6, 1, 6, WK_MK.black); R(x + WK_CAR.w - 1, y - 6, 1, 6, WK_MK.black); }
  // the specimen: an octopus held in their clamp. A black frame, pale jaws pressed on its sides, a bar across it; it
  // heaves against them, its arms out under the frame, curling; one reaching up to him as he goes by; its eyes on
  // him; its colour going (their scan over it: drawWKTopsGlow)
  { const X = WK_SPEC.x, Y = WK_SPEC.y, t = L.spec.t, near = L.spec.near, C = OCTO_COL, fit = Math.sin(t * 0.05) > 0.7, heave = fit ? ((t >> 1) & 1) * 2 - 1 : 0;
    for(let k = 0; k < 8; k++){ const ax = X - 9 + k * 2.6, ay = Y + 12, reachHim = k === 6 && near > 0.15; let x0 = ax, y0 = ay;
      const m = reachHim ? Math.min(1, near * 1.6) : 0;
      for(let j = 1; j <= 14; j++){ const sw = Math.sin(t * (fit ? 0.16 : 0.06) + k * 1.7 + j * 0.5) * j * 0.45, u = j / 14;
        const hx = ax + sw + (k - 3.5) * j * 0.35, hy = ay + j * 1.5 - (k === 0 || k === 7 ? j * j * 0.06 : 0);
        const tx = hx + (P.x + 5 - hx) * m * u * 0.7, ty = hy + (P.y + 10 - hy) * m * u * 0.7;
        line(x0, y0, tx, ty, j < 5 ? '#b04a84' : C.dark); if(j % 3 === 0 && j < 12) plot(tx, ty + 1, C.suck); x0 = tx; y0 = ty; } }
    const bx = X + heave, by = Y;
    for(let dy = -12; dy <= 10; dy++){ const w = dy < -8 ? 5 + (dy + 12) : dy < 5 ? 9 : 9 - (dy - 4);
      for(let dx = -w; dx <= w; dx++) plot(bx + dx, by + dy, Math.abs(dx) === w || dy === -12 ? C.ink : dy < -7 ? '#d696b8' : (hash2(dx * 3 + 40, dy) < 0.12 ? '#6a6a9a' : '#b25a8a')); }   // blanched
    const lx = Math.sign(P.x + 5 - bx), ly = P.y + 10 < by - 10 ? -1 : 0;
    for(const sd of [-1, 1]){ const ex = bx + sd * 4; ctx.fillStyle = C.eye; ctx.fillRect(ex - 2, by - 3, 4, 4); ctx.fillStyle = C.pup; ctx.fillRect(ex - 2 + (lx > 0 ? 2 : 0), by - 2 + ly, 2, 2); }
    R(X - 17, Y - 16, 35, 2, WK_MK.black); R(X - 17, Y + 11, 35, 2, WK_MK.black); R(X - 17, Y - 16, 2, 29, WK_MK.black); R(X + 16, Y - 16, 2, 29, WK_MK.black);   // the frame
    R(X - 17, Y - 16, 35, 1, S.lit); R(X - 17, Y - 16, 1, 29, WK_MK.edge);
    for(const sd of [-1, 1]){ const jx = sd < 0 ? X - 15 : X + 10; R(jx + (sd < 0 ? heave < 0 ? 1 : 0 : heave > 0 ? -1 : 0), Y - 5, 6, 10, S.face); R(jx, Y - 5, 6, 1, S.lit); R(jx, Y + 4, 6, 1, S.ink); }   // its jaws, pressed on it
    R(X - 15, Y + 6, 31, 2, S.face); R(X - 15, Y + 6, 31, 1, S.lit);                                                                                             // a bar under its eyes
    R(X - 2, Y - 21, 4, 5, WK_MK.black); }                                                                                                                       // its hanger off their arm
  // the cutter's slices of the mizzen's tip, falling, turning
  for(const c of L.cut.slices){ const a = Math.cos(c.r) > 0; R(c.x - (a ? 1 : 0), c.y, a ? 3 : 1, a ? 1 : 3, '#d85a98'); R(c.x, c.y, 1, 1, '#ffb4d4'); }
}
// what glows: the jib's lamp (its tell: blinking before it goes), the car's light, the cutter's beam and sparks,
// the scan over the specimen
function drawWKTopsGlow(L){
  const C = WK_CRANE, tell = wkJibTell(L), moving = L.jib.ph === 'slew', on = tell ? (frame >> 2) & 1 : 1;
  if(on){ ctx.fillStyle = WK_TEAL(tell || moving ? 0.95 : 0.6); ctx.fillRect(C.px - 1, C.py - 1, 3, 3); visGlow(C.px, C.py, tell || moving ? 14 : 7, tell || moving ? 0.45 : 0.2, JELLY_COL[1]); }
  { const p = WK_CAR.plat, cx = p.x + WK_CAR.w / 2 + 2, a = L.car.st === 'down' || L.car.st === 'up' ? 0.9 : 0.5 + 0.2 * Math.sin(frame * 0.08);
    ctx.fillStyle = WK_TEAL(a); ctx.fillRect(cx - 1, p.y - WK_CAR.hang - 2, 2, 1); visGlow(cx, p.y - WK_CAR.hang - 1, 8, a * 0.3, JELLY_COL[1]);
    if(L.car.st === 'wait'){ const k = Math.min(1, L.car.t / WK_CAR.wait); ctx.fillStyle = WK_TEAL(0.8); ctx.fillRect(p.x + 2, p.y + 1, Math.round((WK_CAR.w - 4) * k), 1); } }   // (stood on: it fills, then goes)
  const W = WK_CUT, t = L.cut.t % W.cycle;
  if(t < W.on){ const f = 0.6 + 0.35 * Math.sin(frame * 0.9), [hx, hy] = W.head, [ax, ay] = W.at;
    ctx.strokeStyle = WK_TEAL(f); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(hx - 4, hy + 1); ctx.lineTo(ax, ay); ctx.stroke();
    ctx.fillStyle = `rgba(232,255,250,${(f * 0.9).toFixed(2)})`; ctx.fillRect(ax - 1, ay - 1, 3, 2); visGlow(ax, ay, 12, 0.4, JELLY_COL[1]);
    if(frame % 2 === 0) L.cut.sparks.push({x: ax, y: ay, vx: (Math.random() - 0.5) * 1, vy: -0.5 - Math.random() * 0.6, life: 16 + Math.random() * 10}); }
  for(const s of L.cut.sparks){ s.x += s.vx; s.y += s.vy; s.vy += 0.04; s.life--; ctx.fillStyle = s.life > 12 ? '#e8fffa' : WK_TEAL(s.life / 16); ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }
  L.cut.sparks = L.cut.sparks.filter(s => s.life > 0).slice(-30);
  { const X = WK_SPEC.x, Y = WK_SPEC.y, u = (L.spec.t % 90) / 90, y = Math.round(Y - 14 + u * 24);
    ctx.fillStyle = WK_TEAL(0.45); ctx.fillRect(X - 14, y, 29, 1); visGlow(X, y, 10, 0.15, JELLY_COL[1]); }
}

// ═══ THE HULL: what moves (the shapes and play: game/wreck-hull.js; the rest painted in wreck-paint.js, wkPaintHull) ═══
function drawWKHullWorld(L){
  if(!L.hull) return;
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }, S = MAKERS_PALE, D = MAKERS_DARK;
  // the sixth panel of the frieze, till they've taken it: a slab, its carving too faint to read; pulled back into the
  // dark by their arm, shrinking, gone
  { const E = L.erase, F = WK_FRIEZE, X = F.xs[5], x0 = X - F.w / 2;
    const k = E.done ? 1 : E.t < WK_ERASE.cut ? 0 : Math.min(1, (E.t - WK_ERASE.cut) / WK_ERASE.pull), e = ease(k);
    const hx = E.t < 0 ? X + 30 : E.t < WK_ERASE.cut ? wkFriezeEdge(E.t / WK_ERASE.cut)[0] : X, hy = E.t < 0 ? F.y - 4 : E.t < WK_ERASE.cut ? wkFriezeEdge(E.t / WK_ERASE.cut)[1] : F.y + F.h / 2 - e * 30;
    if(!E.done){ const w = Math.round(F.w * (1 - 0.6 * e)), h = Math.round(F.h * (1 - 0.6 * e)), sx = X - w / 2, sy = F.y + (F.h - h) / 2 - e * 30;
      ctx.globalAlpha = 1 - e * 0.8; R(sx, sy, w, h, D.inner); for(let j = 2; j < h - 2; j += 5) for(let i = 2 + (j % 3); i < w - 2; i += 7) R(sx + i, sy + j, 2, 1, D.band); ctx.globalAlpha = 1; }
    if(!E.done || k < 1){ const rx = X + 34, ry = WK_GAL.top, ex = (rx + hx) / 2 + 6, ey = (ry + hy) / 2 - 2;   // their arm: in through the deckhead, a cutting head
      for(const [a, b, c, d] of [[rx, ry, ex, ey], [ex, ey, hx, hy]]){ ctx.strokeStyle = D.inner; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); ctx.strokeStyle = S.lit; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a - 1, b - 1); ctx.lineTo(c - 1, d - 1); ctx.stroke(); }
      R(ex - 2, ey - 2, 4, 4, D.inner); R(hx - 3, hy - 3, 6, 6, WK_MK.black); R(hx - 3, hy - 3, 6, 1, S.lit); } }
  drawWKIris(L);
  // the crew asleep in their pods: a bubble now and then; caught, they wake (eyes in the slits, arms out)
  const woke = L.caught && L.caught.t < 50;
  WK_PODS.forEach((x, i) => { const y = WK_CREW.top + 25;
    if(woke){ R(x - 4, y - 1, 2, 2, OCTO_COL.eye); R(x + 2, y - 1, 2, 2, OCTO_COL.eye); R(x - 3, y, 1, 1, OCTO_COL.pup); R(x + 3, y, 1, 1, OCTO_COL.pup);
      for(let k = 0; k < 3; k++){ let x0 = x - 3 + k * 3, y0 = y + 3; for(let j = 1; j < 10; j++){ const nx = x - 3 + k * 3 + Math.sin(frame * 0.4 + k + j) * j * 0.5, ny = y + 3 + j * 1.6; line(x0, y0, nx, ny, j < 4 ? OCTO_COL.body : OCTO_COL.dark); x0 = nx; y0 = ny; } } }
    else { const t = (frame + i * 97) % 240; if(t < 60){ ctx.strokeStyle = `rgba(230,220,240,${(0.6 * (1 - t / 60)).toFixed(2)})`; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(x + 4, y - 2 - t * 0.12, 1 + t / 40, 0, 6.3); ctx.stroke(); } } });
  // the bosun: squat on its curling arms, its hat, a lantern held out on an arm ahead of it
  if(L.cp >= WK_CP_CREW || Math.abs(P.x - L.bosun.x) < 400) drawWKBosun(L.bosun);
}
// the iris in the way into the hold (the opening off the crew deck's west end): open, its petals curled back into the
// rim; once he's down in the hold, they close from the rim to the middle behind him, plated, a seam of the pearl's
// violet where they meet (wreck-hold.js, wkHoldIn)
function drawWKIris(L){
  const I = WK_IRIS, k = L.iris ? ease(Math.min(1, L.iris.t / WK_IRIS_T)) : 0, h = Math.round(I.h / 2 * k);
  if(h <= 0) return;
  for(const [y, d] of [[I.y, 1], [I.y + I.h, -1]]) for(let j = 0; j < h; j++){ const yy = d > 0 ? y + j : y - 1 - j, edge = j === h - 1;
    ctx.fillStyle = edge ? WK_S.ink : (j & 2 ? WK_S.plate : WK_S.plateD); ctx.fillRect(I.x, yy, I.w, 1);
    if(edge && k < 1) for(let i = 1; i < I.w; i += 3){ ctx.fillStyle = WK_S.suck; ctx.fillRect(I.x + i, yy, 1, 1); } }   // its ragged lip, closing
  if(k >= 1){ ctx.fillStyle = '#b48aff'; ctx.fillRect(I.x + 2, I.y + Math.floor(I.h / 2), I.w - 4, 1); }   // shut: the seam
}
function drawWKBosun(B){                                         // (the crew's own body, octopus.js drawOctoBody: its hat, its scar)
  const C = OCTO_COL, f = B.dir, x = Math.round(B.x), base = WK_CREW.y, walk = B.st === 'walk', ph = B.x * 0.35;
  const by = base - 10 + (walk ? Math.round(Math.abs(Math.sin(ph)) * -1) : 0) + (B.st === 'tell' ? ((B.t >> 1) & 1) : 0);
  drawOctoBody(x, by, f, {hat: true, scar: true}, {walk: walk ? ph : frame * 0.04, ground: base, lx: P.x + 5});
  // its lantern arm, held out ahead; the lantern a brass cage round a gland (its light: drawWKHullGlow)
  const lx = x + f * 9, ly = base - 16 + (walk ? Math.round(Math.sin(ph * 0.5)) : 0);
  let x0 = x + f * 4, y0 = by + 3; for(let j = 1; j <= 6; j++){ const u = j / 6, nx = x + f * 4 + (lx - x - f * 4) * u, ny = by + 3 + (ly + 3 - by - 3) * u - Math.sin(u * Math.PI) * 3; line(x0, y0, nx, ny, C.body); x0 = nx; y0 = ny; }
  ctx.fillStyle = WK_S.brassD; ctx.fillRect(lx - 2, ly - 3, 5, 7); ctx.fillStyle = '#ff9ad0'; ctx.fillRect(lx - 1, ly - 2, 3, 5); ctx.fillStyle = '#fff0f8'; ctx.fillRect(lx, ly - 1, 1, 2);
  ctx.fillStyle = WK_S.brass; ctx.fillRect(lx - 2, ly - 4, 5, 1); ctx.fillRect(lx - 2, ly + 4, 5, 1);
}
// in front of him: the nooks' near barrels (he's behind them, half hidden)
function drawWKHullFront(L){
  if(!L.hull || P.y < WK_CREW.top || P.y > WK_CREW.y) return;
  for(const [a, b] of WK_NOOKS){ if(a < camX - 40 || a > camX + VW + 40) continue;
    for(const [x, w, h] of [[a + 2, 9, 11], [b - 9, 9, 13]]) for(let j = 0; j < h; j++){ const e = Math.abs(j - h / 2) / (h / 2), ww = Math.round(w / 2 - e * e);
      for(let i = -ww; i < ww; i++){ const u = (i + ww) / (2 * ww); ctx.fillStyle = i === -ww || i === ww - 1 ? WK_S.ink : u < 0.3 ? WK_S.plate : u < 0.7 ? WK_S.plateD : '#2a0a2a'; ctx.fillRect(x + w / 2 + i, WK_CREW.y - h + j, 1, 1); }
      if(j === 3 || j === h - 4){ ctx.fillStyle = WK_S.brassD; ctx.fillRect(x + 1, WK_CREW.y - h + j, w - 2, 1); } } }
}
// what glows in the hull (world space): the frieze waking, their cutter at the sixth panel, the bosun's lantern and
// what it shows, its tell, the hold door's seams
function drawWKHullGlow(L){
  if(!L.hull) return;
  const F = WK_FRIEZE, near = x => Math.max(0, 1 - Math.abs(P.x + 5 - x) / 90);
  WK_FRIEZE.xs.forEach((X, i) => { if(i === 5 || !L.frieze[i]) return; const a = L.frieze[i] * (0.45 + 0.5 * near(X)) * (0.9 + 0.1 * Math.sin(frame * 0.05 + i));
    ctx.globalAlpha = a; drawWKFriezePic(i, X - F.w / 2, F.y, '#d8fff6', '#c8a0ff'); ctx.globalAlpha = 1;
    if(a > 0.3) visGlow(X, F.y + F.h / 2, 26, a * 0.14, JELLY_COL[1]); });
  { const E = L.erase, X = F.xs[5], x0 = X - F.w / 2;
    if(E.t >= 0 && E.t < WK_ERASE.cut){ const [ex, ey] = wkFriezeEdge(E.t / WK_ERASE.cut), f = 0.6 + 0.4 * ((frame >> 1) & 1);
      ctx.fillStyle = `rgba(232,255,250,${f.toFixed(2)})`; ctx.fillRect(ex - 1, ey - 1, 3, 3); visGlow(ex, ey, 12, 0.45, JELLY_COL[1]);
      ctx.fillStyle = WK_TEAL(0.7); for(let u = 0; u < E.t / WK_ERASE.cut; u += 0.004){ const [px, py] = wkFriezeEdge(u); ctx.fillRect(Math.round(px), Math.round(py), 1, 1); } }
    if(E.t >= WK_ERASE.cut || E.done){ const f = 0.35 + 0.15 * Math.sin(frame * 0.06);                               // the cut round the hole, aglow
      ctx.fillStyle = WK_TEAL(f); ctx.fillRect(x0, F.y, F.w, 1); ctx.fillRect(x0, F.y + F.h - 1, F.w, 1); ctx.fillRect(x0, F.y, 1, F.h); ctx.fillRect(x0 + F.w - 1, F.y, 1, F.h); }
    for(const s of E.sparks || []){ ctx.fillStyle = s.life > 10 ? '#e8fffa' : WK_TEAL(s.life / 14); ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); } }
  // the lantern: its gland, and the reach of its light along the deck (so he can see where it shows him)
  if(L.cp >= WK_CP_CREW || Math.abs(P.x - L.bosun.x) < 400){ const B = L.bosun, f = B.dir, lx = Math.round(B.x) + f * 9, ly = WK_CREW.y - 16, fl = 0.85 + 0.15 * Math.sin(frame * 0.3);
    visGlow(lx, ly, 10, 0.45 * fl, '#ff6ab8');
    ctx.fillStyle = `rgba(255,150,200,${(0.15 * fl).toFixed(3)})`;
    for(let d = 3; d < WK_BOSUN.cone; d++){ const hh = 10 + d * 0.2; ctx.fillRect(lx + f * d, Math.round(ly - hh * 0.6), 1, Math.round(hh * 1.3)); }
    if(B.st === 'tell' && ((B.t >> 2) & 1)){ const bx = Math.round(B.x), by = WK_CREW.y - 12;                             // its tell: white bands, "harr"
      ctx.fillStyle = '#ffe4f2'; for(const [dy, w] of [[-8, 3], [-5, 6], [2, 6]]) ctx.fillRect(bx - w, by + dy, w * 2 + 1, 1); visGlow(bx, by - 2, 14, 0.45, '#ff5ab0'); }
    if(L.caught && L.caught.t < 50) for(const x of WK_PODS) visGlow(x, WK_CREW.top + 26, 10, 0.35, '#ff5ab0'); }
}
