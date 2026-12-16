// ═══ The Lost City: what lives in it (the shapes and play: game/city.js; its look: game/city-art.js) ═══
// DESIGN.md, the Lost City, after the owner's fourth look. Two kinds:
//   THE GLOAMS (a name to come): jelly-like, not a Jelly. A soft lump of translucent jelly, oily violet, a sick yellow
//   light inside, clinging under roofs. When he comes under one its light brightens and it sags (the tell, as the
//   lancer's coil), then it drops, drifting toward him. Her sting meets it: it jolts, shrinks and fades to nothing as
//   it falls (the Reef's first stung lancer: gone for good). He is never harmed: if she can't sting (resting), it
//   slaps his helmet, shoves him a step and slides off; one that misses splats, then pulls itself back up to its roof.
//   THE WATCHERS, fully formed now (the owner's): teal jellyfish, healthy, a bell that pulses and four trailing
//   tentacles, hovering where they wait and flying ahead to the next place as he goes, calling as ever (game/creature.js:
//   look as one comes into view, here as they lead on, chat now and then), startled by a sting. Beside her, darkening:
//   the contrast is the point.

// ── the gloams ──
// roof: the underside it clings to; trig: how near (his middle to its x, ahead of it) wakes it
const LC_GLOAMS = [{x: 2176, roof: LC_T2.y + LC_T2.h, trig: 54},          // under the second tier, as he comes out of the crawl
                   {x: 2606, roof: LC_ARCH.y + LC_ARCH.h, trig: 60}];     // under the arch on the high ledge, as he lands
const GLOAM = {wake: 36, w: 12, h: 8, fall: 0.34, home: 1.6, gone: 54, splat: 50, climb: 90};
function lcGloamsReset(L, keep){
  const was = L.gloams || [];
  L.gloams = LC_GLOAMS.map((c, i) => keep && was[i] && was[i].mode === 'gone' ? was[i] : {cfg: c, x: c.x, y: c.roof, vx: 0, vy: 0, mode: 'hang', t: 0, k: 0, s: 1, a: 1});
}
const lcGloamNear = G => { const d = P.x + 5 - G.x, f = P.y + P.h; return Math.abs(d) < G.cfg.trig && f > G.cfg.roof && f < G.cfg.roof + 120; };
const lcRock = (x, y) => LEVEL.colliders.some(c => c.t === 'g' && x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h);
function lcGloamsUpdate(L){
  for(const G of L.gloams){ G.t++;
    if(G.mode === 'hang'){ G.k = Math.max(0, G.k - 0.05); if(lcGloamNear(G)){ G.mode = 'wake'; G.t = 0; SND.sfx('gurgle', 0.55, kitPan(G.x), 0.5); } }
    else if(G.mode === 'wake'){ G.k = Math.min(1, G.t / GLOAM.wake);                 // its light brightening, sagging
      if(G.t >= GLOAM.wake){ G.mode = 'drop'; G.t = 0; G.vy = 0.5; SND.sfx('drip', 0.5, kitPan(G.x), 0.8); } }
    else if(G.mode === 'drop'){ const was = G.y + GLOAM.h; G.vy = Math.min(5, G.vy + GLOAM.fall); G.y += G.vy;
      const want = P.x + 5 - G.x; G.vx = Math.max(-GLOAM.home, Math.min(GLOAM.home, want * 0.2));
      if(!lcRock(G.x + G.vx + Math.sign(G.vx) * 6, G.y + GLOAM.h / 2)) G.x += G.vx;                // drifting toward him (never into the rock)
      const bot = G.y + GLOAM.h + 4, head = P.y + 2;
      if(bot >= head && Math.abs(want) < 10 && G.y < P.y + P.h){
        if(stingReady()){ stingAt(G.x, bot - 3); G.mode = 'stung'; G.t = 0; G.vy = -2.2; G.vx = -Math.sign(want || 1) * 0.6; lcWatchStartle(L, G.x);
          SND.sfx('gurgle', 1.6, kitPan(G.x), 0.6); }
        else { G.mode = 'slap'; G.t = 0; G.vy = -1; G.vx = Math.sign(want || 1) * -0.8;             // (she's resting: it slaps his helmet)
          P.push = 18; P.pushV = Math.sign(want || 1) * 1.6; P.vy = Math.min(P.vy, -1.5); SND.sfx('land', 1.4, kitPan(G.x), 0.6); lcWatchStartle(L, G.x); } }
      else { const g = LEVEL.colliders.find(c => c.t === 'g' && G.x >= c.x && G.x < c.x + c.w && bot - 4 >= c.y && was <= c.y + 1);   // (landed on it from above)
        if(g){ G.y = g.y - GLOAM.h; G.mode = 'splat'; G.t = 0; SND.sfx('land', 0.6, kitPan(G.x), 0.5); } } }
    else if(G.mode === 'stung'){ G.vy = Math.min(1.2, G.vy + 0.12); G.y += G.vy; G.x += G.vx;   // a jolt, then falling, shrinking, fading
      const u = G.t / GLOAM.gone; G.s = Math.max(0, 1 - u); G.a = Math.max(0, 1 - u * u); G.k = Math.max(0, 1 - u * 2);
      if(G.t >= GLOAM.gone){ G.mode = 'gone'; G.a = 0; } }
    else if(G.mode === 'slap'){ G.vy = Math.min(3, G.vy + 0.3); G.y += G.vy; G.x += G.vx; if(G.t > 20){ G.mode = 'splat'; G.t = 0; G.y = Math.min(G.y, P.y + P.h - GLOAM.h); } }
    else if(G.mode === 'splat'){ G.k = Math.max(0, G.k - 0.04);                         // spread on the ground, quivering; then it pulls itself
      if(G.t > GLOAM.splat){ G.mode = 'climb'; G.t = 0; G.y0 = G.y; G.x0 = G.x; } }     //  back up to its roof
    else if(G.mode === 'climb'){ const u = ease(G.t / GLOAM.climb); G.y = G.y0 + (G.cfg.roof - G.y0) * u; G.x = G.x0 + (G.cfg.x - G.x0) * u;
      if(G.t >= GLOAM.climb){ G.mode = 'hang'; G.t = 0; G.y = G.cfg.roof; G.x = G.cfg.x; } }
  }
}
// how it looks: a hanging lump of jelly, an oily violet skin, translucent, a darker core and a sick yellow light in it;
// a thread of slime to its roof while it hangs. Waking, it sags (stretches down) and its light swells. Falling, round;
// stung, white-hot a moment, then shrinking and fading. Splatted, spread flat, quivering
const GLOAM_C = {skin: [120, 70, 150], rim: [190, 150, 220], core: [52, 24, 70], lite: [230, 210, 90]};
function lcGloamShape(G){
  const m = G.mode, k = G.k, q = Math.sin(frame * 0.3 + G.cfg.x) * (m === 'splat' ? 1 : 0.4);
  if(m === 'splat') return {w: 16 + q, h: 4, top: G.y + GLOAM.h - 4, neck: 0};
  if(m === 'hang' || m === 'wake') return {w: GLOAM.w - k * 2 + q * 0.5, h: GLOAM.h + k * 5, top: G.cfg.roof + 1 + k * 3, neck: 1 + k * 3};
  return {w: GLOAM.w * G.s, h: GLOAM.h * G.s + 1, top: G.y, neck: 0};
}
function lcDrawGloam(G, lit){                              // lit: the glow pass (its light through the dark)
  if(G.mode === 'gone') return;
  const S = lcGloamShape(G), cx = G.x, ga = ctx.globalAlpha, a = G.a;
  if(S.w < 1) return;
  if(!lit){
    if(S.neck > 0){ ctx.fillStyle = `rgba(${GLOAM_C.rim},0.55)`; ctx.fillRect(Math.round(cx), Math.round(G.cfg.roof), 1, Math.round(S.neck + 1)); }
    ctx.globalAlpha = 0.72 * a;                                                              // its skin: a teardrop, round below
    ctx.fillStyle = `rgb(${GLOAM_C.skin})`; ctx.beginPath(); ctx.moveTo(cx - S.w * 0.3, S.top); ctx.quadraticCurveTo(cx - S.w * 0.6, S.top + S.h * 0.55, cx, S.top + S.h);
    ctx.quadraticCurveTo(cx + S.w * 0.6, S.top + S.h * 0.55, cx + S.w * 0.3, S.top); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.9 * a; ctx.fillStyle = `rgb(${GLOAM_C.core})`; ctx.beginPath(); ctx.ellipse(cx, S.top + S.h * 0.6, S.w * 0.22, S.h * 0.22, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.8 * a; ctx.fillStyle = `rgb(${GLOAM_C.rim})`;                      // a wet highlight
    ctx.fillRect(Math.round(cx - S.w * 0.25), Math.round(S.top + S.h * 0.35), 1, 2); ctx.fillRect(Math.round(cx - S.w * 0.18), Math.round(S.top + S.h * 0.25), 1, 1);
    const L = 0.45 + 0.55 * G.k + 0.15 * Math.sin(frame * 0.12 + cx);                       // its light
    ctx.globalAlpha = Math.min(1, L) * a; ctx.fillStyle = `rgb(${GLOAM_C.lite})`; ctx.fillRect(Math.round(cx), Math.round(S.top + S.h * 0.6), 1, 1);
    ctx.globalAlpha = ga; return; }
  const L = (0.25 + 0.6 * G.k + 0.1 * Math.sin(frame * 0.12 + cx)) * a, white = G.mode === 'stung' && G.t < 8;
  lcBloom(cx, S.top + S.h * 0.6, 8 + 10 * G.k, L * 0.7, white ? [255, 255, 255] : GLOAM_C.lite);
  lcBloom(cx, S.top + S.h * 0.5, 14, 0.12 * a, GLOAM_C.skin);
  ctx.globalAlpha = Math.min(1, L * 1.4); ctx.fillStyle = white ? '#ffffff' : `rgb(${GLOAM_C.lite})`; ctx.fillRect(Math.round(cx), Math.round(S.top + S.h * 0.6), 1, 1); ctx.globalAlpha = ga;
}

// ── the watchers, jellyfish now ──
// where they wait, by how far he has come: the quay (watching the view), the dock (looking down at him in the pit), the
// climb, the high ledge and the glide, the lower pier by the lock
const LC_PERCH = [
  [[784, 4046], [902, 4018], [1064, 4044], [1206, 4028]],
  [[1488, 4072], [1626, 4060], [1772, 4078], [1902, 4054]],
  [[2100, 3800], [2306, 3924], [2470, 3900], [2590, 3930]],
  [[2420, 3798], [2602, 3734], [2726, 3800], [2866, 3930]],
  [[2900, 3942], [2942, 3908], [2862, 3930], [2966, 3952]],
  // chapter 2: above the water only (the owner's), in the lock's air over the stair, then the rooms of air ahead of him
  [[3070, 3990], [3170, 3972], [3280, 3996], [3370, 3978]],
  [[4570, 3972], [4632, 3958], [4706, 3984], [4762, 3968]],
  [[5132, 3950], [5188, 3940], [5240, 3962], [5284, 3986]],
  [[6130, 3925], [6196, 3906], [6306, 3812], [6420, 3768]],
  [[6560, 3830], [6700, 3896], [6630, 3850], [6860, 3900]]];
function lcWatchStage(L){
  if(L.cp >= LC_CP_STAIR){ const x = P.x + 5;                                           // chapter 2: the room of air ahead of him
    return x < LS_CROSS.x0 && !L.breathLost ? 5 : x < LS_R1.x1 + 30 ? 6 : x < LS_DOME.x1 ? 7 : x < LS_LIP.x1 ? 8 : 9; }
  if(L.cp < LC_CP_DOCK) return 0;
  const T = lcTier(); if(T === 5) return 4; if(T >= 3) return 3;
  if(T >= 1 || (P.x + 5 > LC_SLAB.x1 && !lcInDock())) return 2;
  return 1;
}
function lcLifeReset(L, keep){
  lcGloamsReset(L, keep);
  if(ltOn(L)){ L.flock = [L.ltW]; L.flockSt = 99; return; }                          // chapter 4: the one (game/city-terraces.js)
  const st = lcWatchStage(L);
  L.flock = LC_PERCH[st].map(([x, y], i) => ({i, x, y, fx: x, fy: y, tx: x, ty: y, t: 999, dur: 1, lag: 0, ph: i * 37, jolt: 0, callT: 300 + i * 170}));
  L.flockSt = st;
}
function lcLifeTick(L){
  if(ltOn(L)){ if(!L.reachOn) watchersHerald(L.flock); return; }                      // chapter 4: the one, keeping its distance (ltWatchTick)
  const st = lcWatchStage(L);
  if(st > L.flockSt){ L.flockSt = st;                                                   // on ahead to the next place, one after another
    L.flock.forEach((W, i) => { const [x, y] = LC_PERCH[st][i]; W.fx = W.x; W.fy = W.y; W.tx = x; W.ty = y; W.t = 0; W.lag = i * 16 + Math.floor(Math.random() * 10);
      W.dur = Math.max(70, Math.hypot(x - W.x, y - W.y) / 1.5); });
    watcherCall('here', L.flock[0].x, 1.05, 0.8); }
  for(const W of L.flock){
    W.t++; W.jolt *= 0.93;
    const u = W.t < W.lag ? 0 : Math.min(1, (W.t - W.lag) / W.dur), e = ease(u), arc = Math.sin(u * Math.PI) * Math.min(40, W.dur * 0.25);
    W.fly = u > 0 && u < 1;
    const bob = Math.sin((frame + W.ph) * 0.04) * 2, sway = Math.sin((frame + W.ph) * 0.017) * 3;
    W.x = W.fx + (W.tx - W.fx) * e + (W.fly ? 0 : sway); W.y = W.fy + (W.ty - W.fy) * e - arc + (W.fly ? 0 : bob) - W.jolt;
    W.vx = W.tx - W.fx;
    if(u >= 1 && W.t > W.lag + W.dur + 1){ W.fx = W.tx; W.fy = W.ty; }
    if(!W.fly && --W.callT <= 0){ W.callT = 420 + Math.random() * 600; watcherCall('chat', W.x, 0, 0.6); }
  }
  if(!L.reachOn) watchersHerald(L.flock, true);                                       // (one call for the four: the owner's)
}
function lcWatchStartle(L, x){ for(const W of L.flock || []) if(Math.abs(W.x - x) < 260){ W.jolt = 10; } watcherCall('chat', x, 1.3, 0.7); }
// a watcher: a bell, translucent teal, its rim bright, a glow breathing in it; four tentacles trailing. Pulsing: the bell
// squeezes and opens (flying, harder and quicker; the tentacles streaming behind)
function lcDrawWatcher(W, lit){
  const x = Math.round(W.x), y = Math.round(W.y), C = JELLY_COL, rate = W.fly ? 0.16 : 0.07, p = (Math.sin((frame + W.ph) * rate) + 1) / 2;
  const bw = Math.round(5 + p * 1.5), bh = Math.round(5 - p), s = W.fly ? Math.sign(W.vx) || 1 : 0;
  if(lit){ lcBloom(x, y + 1, 16 + 4 * p, 0.32 + 0.1 * p, [74, 224, 196]); lcBloom(x, y, 6, 0.35, [168, 255, 240]); return; }
  for(let k = 0; k < 4; k++){ const ox = -3 + k * 2, n = 9 + (k % 2) * 4;               // its tentacles
    for(let j = 1; j <= n; j++){ const w = Math.sin((frame + W.ph) * 0.1 + j * 0.5 + k * 1.7) * (0.4 + j * 0.06);
      const tx = x + ox * (1 - j / (n + 6)) - s * j * 0.8 + w, ty = y + 1 + j * (W.fly ? 0.55 : 0.9);
      ctx.fillStyle = j === n ? '#c0fff4' : j > n - 3 ? C[2] : C[1]; ctx.globalAlpha = 0.85; ctx.fillRect(Math.round(tx), Math.round(ty), 1, 1); } }
  ctx.globalAlpha = 1;
  for(let dx = -bw; dx <= bw; dx++){ const u = dx / (bw + 0.5), hh = Math.round(bh * Math.sqrt(Math.max(0, 1 - u * u))), top = y + 1 - hh;   // its bell
    ctx.fillStyle = C[0]; ctx.fillRect(x + dx, top, 1, 1);
    for(let yy = top + 1; yy <= y; yy++){ ctx.fillStyle = yy - top < 2 ? C[1] : ((x + dx + yy) & 1 ? C[2] : C[1]); ctx.globalAlpha = yy - top < 2 ? 0.95 : 0.6; ctx.fillRect(x + dx, yy, 1, 1); }
    ctx.globalAlpha = 1; }
  ctx.fillStyle = '#5ae8c8'; ctx.fillRect(x - bw, y + 1, 2 * bw + 1, 1);                 // its rim
  ctx.fillStyle = '#e8fffa'; ctx.fillRect(x - 1, y - bh + 2, 2, 1);                       // the glow in it
}
function drawLCLife(L, lit){
  for(const G of L.gloams || []) lcDrawGloam(G, lit);
  for(const W of L.flock || []) if(W.x > camX - 30 && W.x < camX + VW + 30 && W.y > camY - 40 && W.y < camY + VH + 40) lcDrawWatcher(W, lit);
}
