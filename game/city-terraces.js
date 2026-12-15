// ═══ The Lost City, chapter 4: THE TERRACES (the play and the look; the shapes: game/city.js, LT_) ═══
// DESIGN.md, chapter 4 (decided 2026-12-15, the owner's). Down out of the long glide onto the Terraces' first tiers,
// she's spent: her colour runs to black, her light goes out, her tentacles hang (5: her chute and her keys gone at
// once). No enemies: the scuttlers were the last. The way climbs from under the tiers above (dark) to the crown's
// threshold (white). THE FIRST EDGE: the obvious glide over a pit to the far quay; stepped off, nothing, and he drops
// into the pit (a beat: crouched, a look back at her). A block in it, pushed under the quay's face, is the step up; a low
// hole in its west wall, crawled, is the egg. THE DEAD DOOR: she reaches, slower than ever, and stops short; the long
// way is up ledges over its wall; the hidden way is a broken grate before it (Down), a crawl under it. THE SHAFT: the
// balcony's obvious glide across; the way across the broken columns at the bottom by running jumps; the hidden way an
// old girder just under the balcony's lip, the best view in the city. THE STAIR into the light, walked, slow; at the
// top she slips off his pack like a raindrop off a leaf; he turns, kneels, gathers her up, and stands. One watcher,
// keeping its distance, mournful.


const LT_LAND = {sink: 20, black: [24, 84], stir: 70, look: [96, 140], card: 120, end: 150};   // spent, on landing (frames)
const LT_FELL = {crouch: 34, look: [34, 74], end: 80};             // the first fall: nothing; crouched a beat, a look back
const LT_TRY = {reach: 90, k: 0.62, hold: 24, fall: 26};          // the dead door: her reach, slower than ever, short
const LT_END = {slide: [50, 110], drop: 118, land: 126, turn: 136, kneel: [148, 210], up: 226, call: 240, white: [260, 380], fin: 300};
const LT_HER = {her: true, held: true};                           // (P.carry while he holds her: his arms, the kit's c_ poses)
const LT_BLACK = {rim: '#5a606c', tend: '#1a1c22', tip: '#8a90a0', line: '#1a1c22'};   // her, spent: shiny black (rim and tips: the sheen)

const ltOn = L => L.cp >= LC_CP_TERR || !!L.ch4;
const ltHolds = L => !!L.ltLand || !!L.ltFell && L.ltFell.ph === 'down' || !!L.ltTry && L.ltTry.t < LT_TRY.reach + LT_TRY.hold + LT_TRY.fall || !!L.ltEnd;
const ltInStair = () => P.x + 5 > LT_STAIR.x0 && P.x + 5 < LT_STAIR.x1;
PLAY_LC.ltSpeed = () => ltOn(LEVEL) && P.grnd && ltInStair() ? 0.8 : 1;   // (the stair: slow, every step)

function ltReset(L){
  L.ch4 = L.cp >= LC_CP_TERR; L.ltLand = null; L.ltTry = null; L.ltEnd = null;
  if(L.cp < LC_CP_TERR){ L.ltFellDone = false; L.ltFell = null; } else if(L.cp >= LC_CP_DEAD) L.ltFellDone = true; else if(L.ltFell && L.ltFell.ph !== 'done') L.ltFell = null;
  L.ltTried = L.cp >= LC_CP_DEAD;
  if(L.ch4){ L.noChute = true; JELLY.dark = 5; LC.sting = false; }
  L.ltW = {i: 0, x: P.x - 100, y: P.y - 70, ph: 11, fly: false, vx: 0, q: []};
  if(L.ch4) L.flock = [L.ltW];
  LT_HER.held = true; if(P.carry === LT_HER) P.carry = null; JELLY.away = false;
}
function ltStart(L){ if(L.cp >= LC_CP_TERR) L.card = {t0: 40, b: 'THE TERRACES'}; ltReset(L); }

// ── spent, on landing: she sinks on his pack, a last stir; her colour runs to black, her light out ──
function ltLandStart(L){
  L.ch4 = true; L.ltLand = {t: 0}; P.vx = 0; L.noChute = true; LC.sting = false;
  L.ltW.x = P.x - 140; L.ltW.y = P.y - 110; L.flock = [L.ltW];
  SND.sfx('land', 0.7, 0, 0.4);
}
function ltLandTick(L){
  const Q = L.ltLand, t = ++Q.t, T = LT_LAND; P.vx = 0;
  if(t >= T.black[0] && t < T.black[1]){ const u = (t - T.black[0]) / (T.black[1] - T.black[0]), k = 3 + 2 * u;   // (stepping down: guttering between)
    JELLY.dark = Math.min(5, (t >> 2) & 1 ? Math.ceil(k) : Math.floor(k)); }
  if(t === T.black[0]) SND.sfx('heart', 0.6, 0, 0.5);
  if(t === T.black[1]){ JELLY.dark = 5; SND.lostCity(5, 0.9); SND.sfx('heart', 0.55, 0, 0.35); }
  if(t === T.stir) SND.sfx('chute', 0.42, -0.1, 0.12);                                          // (a last stir: her chute's sound, barely)
  P.dir = t >= T.look[0] && t < T.look[1] ? -1 : 1;
  if(t === T.look[0] + 10) ltMourn(L);
  if(t === T.card){ L.card = {t0: L.t + 4, b: 'THE TERRACES'}; lsCheckpoint(L, LC_CP_TERR); }
  if(t >= T.end) L.ltLand = null;
}

// ── the first fall: she doesn't open. Her bell stirs on his pack and sinks; he lands, crouched a beat, looks back ──
function ltFallTick(L){
  if(L.ltFellDone || L.reachOn) return;
  if(!L.ltFell){ if(!P.grnd && P.vy > 0 && P.y + P.h - P.leaveB > CHUTE_FALL + 2){ L.ltFell = {ph: 'air', t: 0}; SND.sfx('chute', 0.5, 0, 0.14); } return; }
  const Q = L.ltFell; Q.t++;
  if(Q.ph === 'air' && P.grnd){ Q.ph = 'down'; Q.t = 0; setCrouch(true); SND.sfx('land', 0.8, 0, 0.5); }
  if(Q.ph === 'down'){ P.vx = 0; P.dir = Q.t >= LT_FELL.look[0] && Q.t < LT_FELL.look[1] ? -1 : 1;
    if(Q.t === LT_FELL.crouch && canStand()) setCrouch(false);
    if(Q.t >= LT_FELL.end){ Q.ph = 'done'; L.ltFellDone = true; P.dir = 1; } }
}

// ── the dead door: he stops by it, as ever; she reaches, slower than ever; her tentacle stops short of the plate,
// trembles, and falls. Nothing. (Once: after that she doesn't stir for a door.) ──
function ltDoorTick(L){
  const D = LT_DOORD;
  if(!L.ltTried && !L.ltTry && P.grnd && Math.abs(lcFeet() - LT_F1.y) < 2 && P.x + P.w > D.x - D.near && P.x < D.x){ L.ltTry = {t: 0}; P.vx = 0; P.dir = 1; }
  const Q = L.ltTry; if(!Q) return;
  const t = ++Q.t, T = LT_TRY; if(t < T.reach + T.hold + T.fall) P.vx = 0;
  if(t === 12) SND.sfx('hum', 0.55, kitPan(D.x), 0.25);
  if(t === T.reach + T.hold){ SND.sfx('flick', 0.4, kitPan(D.x), 0.3); ltMourn(L); }
  if(t === T.reach + T.hold + T.fall){ L.ltTried = true; lsCheckpoint(L, LC_CP_DEAD); }
  if(t > T.reach + T.hold + T.fall + 30) L.ltTry = null;
}
function ltDrawTry(L){
  const Q = L.ltTry; if(!Q) return; const D = LT_DOORD, T = LT_TRY, t = Q.t;
  const ly = Math.max(D.y + 6, D.y + D.h - 32);
  if(t < T.reach + T.hold){ const u = Math.min(1, t / T.reach), k = T.k * (u * u * (3 - 2 * u)), tr = t >= T.reach ? ((t >> 1) & 1) * 0.6 : 0;
    drawTentacle(D.x + 6, ly + tr, k); return; }
  const f = Math.min(1, (t - T.reach - T.hold) / T.fall);                                      // falling: limp, hanging from her
  if(f >= 1 && t > T.reach + T.hold + T.fall + 24) return;
  const sx = Math.round(P.x) + (P.dir > 0 ? -4 : 14), sy = Math.round(P.y + P.h - STAND_H) + 7, C = jellyDarkCols(5);
  const ex = sx + (D.x + 6 - sx) * T.k * (1 - f * 0.8), ey = sy + (ly - sy) * T.k * (1 - f) + f * 14;
  let x0 = sx, y0 = sy; for(let i = 1; i <= 14; i++){ const v = i / 14, x = sx + (ex - sx) * v, y = sy + (ey - sy) * v + v * v * f * 6;
    line(x0, y0, x, y, i > 11 ? C[0] : C[1]); x0 = x; y0 = y; }
}

// ── the one watcher: never near; about a hundred behind and above them, drifting after, still when they're still.
// Its call the look call slowed and falling, twice over: mourning ──
const ltInRock = (x, y) => LC.solids.some(c => x > c.x - 6 && x < c.x + c.w + 6 && y > c.y - 8 && y < c.y + c.h + 14);
function ltMourn(L){ const W = L.ltW; if(!W) return; W.q.push(1, 26); }
function ltWatchTick(L){
  const W = L.ltW; if(!W) return;
  const tx = P.x + 5 - 104; let ty = P.y - 58; for(let i = 0; i < 12 && ltInRock(tx, ty); i++) ty -= 12;   // (never in the stone: up out of it)
  const dx = tx - W.x, dy = ty - W.y, d = Math.hypot(dx, dy);
  const v = Math.min(2.2, d * 0.025); W.fly = v > 0.35; W.vx = dx;
  if(d > 0.5){ W.x += dx / d * v; W.y += dy / d * v; }
  if(!W.fly){ W.x += Math.sin((frame + W.ph) * 0.017) * 0.05; W.y += Math.sin((frame + W.ph) * 0.04) * 0.08; }
  if(W.q.length){ if(W.q[0] === 1){ watcherCall('look', W.x, 0.7, 0.7); W.q[0] = 0; W.at = frame; }
    else if(frame - W.at >= W.q[1]){ watcherCall('look', W.x, 0.58, 0.6); W.q.splice(0, 2); } }
}

// ── the end: the crown's threshold, in the white. She slides down his pack, slowly, then all at once, and hangs a
// moment at its foot like a drop at a leaf's tip; falls to the stone. He turns, kneels, gathers her up and stands
// with her lifeless in his arms. The white; THE GARDEN next ──
function ltEndStart(L){ L.ltEnd = {t: 0}; P.vx = 0; P.dir = 1; L.ltHer = null; }
function ltEndTick(L){
  const Q = L.ltEnd, t = ++Q.t, T = LT_END; P.vx = 0;
  if(t === T.slide[0]){ JELLY.away = true; L.ltHer = {u: 0, x: P.x + 5 - P.dir * 5}; }   // (where she slides: his back, as he faces now)
  if(L.ltHer && t < T.drop) L.ltHer.u = Math.min(1, (t - T.slide[0]) / (T.slide[1] - T.slide[0]));
  if(t === T.drop){ L.ltHer.fall = {y: 0, vy: 0}; SND.sfx('drip', 0.7, 0, 0.6); }
  if(L.ltHer && L.ltHer.fall && !L.ltHer.down){ const F = L.ltHer.fall; F.vy += 0.3; F.y += F.vy; if(t >= T.land){ L.ltHer.down = true; SND.sfx('drop', 0.5, 0, 0.35); } }
  if(t === T.turn) P.dir = -1;
  if(t === T.kneel[0]) setCrouch(true);
  if(t === T.kneel[1]){ if(canStand()) setCrouch(false); P.carry = LT_HER; L.ltHer = null; SND.sfx('grind', 0.5, 0, 0.12); }
  if(t === T.call) ltMourn(L);
  if(t === T.fin && !L.fin){ L.fin = {t: 0, still: true, white: true, b: 'THE GARDEN'}; lcSaved().cp = 0; saveProgress(); }
}
// her, drawn off his pack: sliding down it (stretching, as a drop does), hanging, falling; on the stone; in his arms
function ltDrawHer(L){
  const draw = (x, y, w, h, tend) => { CANOPY_COL = jellyDarkCols(5); CANOPY_ACC = LT_BLACK; drawCanopy(Math.round(x), Math.round(y), w, h, tend, null); CANOPY_COL = JELLY_COL; CANOPY_ACC = null; };
  const H = L.ltHer, back = H ? H.x : 0;
  if(H){ const u = H.u, e = u < 0.7 ? u * 0.3 / 0.7 : 0.3 + (u - 0.7) / 0.3 * 0.7, y0 = P.y + P.h - 12, y1 = P.y + P.h - 3;   // (slow, then all at once)
    const x = back - 2 * e, y = y0 + (y1 - y0) * e + (H.fall ? H.fall.y : 0);
    if(H.down){ draw(back - 3, P.y + P.h - 3, 10, 3, 1); return; }                     // on the stone: flat, spilled
    draw(x, y, Math.round(11 - 3 * e), Math.round(6 + 3 * e), 3); return; }
  if(P.carry === LT_HER){ const x = P.x + P.w / 2 + P.dir * 7, y = P.y + 6;                 // in his arms, hanging over them
    draw(x, y, 9, 4, 4); }
}

// ── the play, each frame (from lwUpdate's end: city-warren.js) ──
function ltUpdate(L){
  if(L.reachOn) return;
  if(!ltOn(L)){ if(lwOn(L) && P.grnd && P.x + 5 > LW_TERR[0][0] && lcFeet() <= LW_TERR[0][1] + 1) ltLandStart(L); return; }
  if(P.grnd && Math.abs(lcFeet() - LT_FT.y) < 1 && P.x > LT_FT.x0 && P.x < LT_FT.x1) lsCheckpoint(L, LC_CP_FAR);   // (over the shaft: the far terrace)
  if(JELLY.thrill) JELLY.thrill = 0;                                                            // (an egg: no bright shiver from her now)
  if(!L.ltEnd && !L.fin && P.grnd && P.x + 5 > LT_SLIP && lcFeet() <= LT_CROWN.y + 1) ltEndStart(L);
}
function ltTick(L){
  if(L.ltLand) ltLandTick(L);
  if(L.ltEnd) ltEndTick(L);
  if(ltOn(L) && !L.reachOn){ ltFallTick(L); ltDoorTick(L); ltWatchTick(L); }   // (here, not in ltUpdate: their beats hold play, and a held frame runs only the tick)
}
// the guide (the way on)
const LT_WAY = [{x: LT_TOP.x1 - 10, y: LT_TOP.y - 24}, {x: LT_F1.x0 + 20, y: LT_F1.y - 24}, {x: LT_DOOR.x - 20, y: LT_F1.y - 24},
  {x: LT_B1.x1 - 10, y: LT_B1.y - 24}, {x: LT_F2.x0 + 20, y: LT_F2.y - 24}, {x: LT_FT.x1, y: LT_FT.y - 24}, {x: LT_SLIP, y: LT_CROWN.y - 24}];
function ltGuide(L){ if(L.ltEnd) return null; const x = P.x + 5;
  if(lcFeet() > LT_F1.y + 20 && x < LT_F1.x0) return {x: LT_BLK.x + 10, y: LT_PIT.floor - 30};   // (in the pit: the block)
  if(!L.ltTried) return LT_WAY.slice(0, 3).find(g => x < g.x - 12) || LT_WAY[2];
  return LT_WAY.find(g => x < g.x - 12) || LT_WAY[LT_WAY.length - 1]; }
const ltProgress = L => 30000 + P.x + 5;

// ── how it looks ──
// The back walls: under the tiers above, the warren's blue-black; paling step by step to their pale stone at the crown.
// Alcoves of runes, a lamp now and then (their light, alive, and the only light now hers is out). Over the shaft, open:
// tier on tier of the city across it, lit, hazy, paler the higher
const LT_WALL_C = [[LT_OVER.x0, '#0c141a'], [12300, '#10181e'], [12600, '#1e262c'], [13100, '#363e44'], [13760, '#585e64'], [LT_STAIR.x1, '#7a7e84'], [LC_W, '#8a8e94']];
function ltPaintBack(g){
  const x0 = LT_OVER.x0, x1 = LC_W, y0 = 3640, y1 = LC_H; if(x1 < lcBakeFrom(x0, 1) || LC_BAKE.x1 < x0) return;
  const q = g.createLinearGradient(x0, 0, x1, 0); for(const [x, c] of LT_WALL_C) q.addColorStop((x - x0) / (x1 - x0), c); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const v = g.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, 'rgba(0,0,0,0.2)'); v.addColorStop(0.6, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = v; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  for(let x = lcBakeFrom(x0, 3); x < Math.min(x1, LC_BAKE.x1); x += 3) for(let y = y0; y < y1; y += 3){ const n = lcNoise(x, y, 30); if(n > 0.66){ g.fillStyle = `rgba(20,26,32,${((n - 0.66) * 0.6).toFixed(2)})`; g.fillRect(x, y, 3, 3); } }
  // the shaft, open: the city across it, tier on tier, three deep, paler and hazier the further; their windows lit
  { const x0 = LT_SHAFT.x0 - 20, x1 = LT_FT.x0 + 30, top = 3900, sky = g.createLinearGradient(0, top, 0, LC_H);
    sky.addColorStop(0, '#c4c8cc'); sky.addColorStop(0.55, '#8e959b'); sky.addColorStop(1, '#4a5258'); g.fillStyle = sky; g.fillRect(x0, top, x1 - x0, LC_H - top);
    g.save(); g.beginPath(); g.rect(x0, top, x1 - x0, LC_H - top); g.clip();
    for(const [d, base, col, win] of [[0, 4150, [150, 156, 162], 0.25], [1, 4260, [104, 112, 118], 0.45], [2, 4370, [62, 70, 78], 0.7]]){
      let x = x0 - 10 - d * 17; while(x < x1){ const w = 34 + Math.round(hash2(x, 40 + d) * 40), h = 60 + Math.round(hash2(x, 50 + d) * 110), y = base - h;
        g.fillStyle = `rgb(${col.join(',')})`; g.fillRect(x, y, w - 3, LC_H - y);
        g.fillStyle = `rgb(${col.map(c => Math.min(255, c + 26)).join(',')})`; g.fillRect(x, y, w - 3, 1);                         // (each tier's lip, lit)
        for(let wy = y + 8; wy < Math.min(LC_H, y + h + 120); wy += 14) for(let wx = x + 4; wx < x + w - 8; wx += 7){ const q = hash2(wx, wy);
          if(q < 0.55){ g.fillStyle = q < 0.12 ? `rgba(150,255,230,${win})` : `rgba(${col.map(c => c - 18).join(',')},1)`; g.beginPath(); g.roundRect(wx, wy, 3, 5, [1.5, 1.5, 0, 0]); g.fill(); } }
        x += w; }
      const hz = g.createLinearGradient(0, base - 200, 0, base + 60); hz.addColorStop(0, 'rgba(200,204,208,0)'); hz.addColorStop(1, `rgba(200,204,208,${0.18 - d * 0.05})`);
      g.fillStyle = hz; g.fillRect(x0, base - 200, x1 - x0, 260); }
    g.restore();
    for(const [x, dir] of [[x0, 1], [x1, -1]]){ const q = g.createLinearGradient(x, 0, x + dir * 14, 0); q.addColorStop(0, 'rgba(20,26,32,0.6)'); q.addColorStop(1, 'rgba(20,26,32,0)');   // (the opening's sides: in shadow, a lip lit)
      g.fillStyle = q; g.fillRect(Math.min(x, x + dir * 14), top, 14, LC_H - top); g.fillStyle = 'rgba(220,224,228,0.7)'; g.fillRect(x - (dir > 0 ? 1 : 0), top, 1, LC_H - top); }
    g.fillStyle = 'rgba(220,224,228,0.7)'; g.fillRect(x0, top, x1 - x0, 1); g.fillStyle = 'rgba(20,26,32,0.5)'; g.fillRect(x0, top + 1, x1 - x0, 6); }
  for(let x = LT_B1.x0 + 70; x < LT_B1.x1 - 60; x += 180) lcAlcove(g, x, LT_U1.y + LT_U1.h + 20, 20, LT_B1.y - LT_U1.y - LT_U1.h - 20, x + 3);
  for(let x = LT_FT.x0 + 60; x < LT_FT.x1 - 40; x += 150) lcAlcove(g, x, LT_FT.y - 96, 22, 96, x + 7);
  for(let x = LT_CROWN.x0 + 20; x < LT_CDOOR.x - 30; x += 70) lcAlcove(g, x, LT_CROWN.y - 110, 22, 110, x + 11);
}
function ltPaintThings(g){
  const S = MAKERS_PALE, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  for(const [x, y] of [[LT_TOP.x0 + 150, LT_TOP.y], [LT_F1.x0 + 60, LT_F1.y], [LT_B1.x0 + 180, LT_B1.y], [LT_B1.x0 + 480, LT_B1.y], [LT_F2.x0 + 20, LT_F2.y], [LT_FT.x0 + 120, LT_FT.y], [LT_FT.x1 - 30, LT_FT.y]])
    lcPylon(g, x, y, 24 + Math.round(hash2(x, 3) * 12), false);
  // the pit's hole, under the tier: a pale lip round its mouth
  R(LT_CAVE.x0 + 2, LT_CAVE.roof - 2, LT_CAVE.x1 - LT_CAVE.x0 - 2, 2, S.shade);
  // the stair: its treads, the lip of each lit
  { const n = Math.round((LT_FT.y - LT_STAIR.y1) / 4), run = LT_STAIR.x1 - LT_STAIR.x0;
    for(let i = 0; i < n; i++){ const x = LT_STAIR.x0 + Math.round(i * run / n), y = LT_FT.y - Math.round(i * (LT_FT.y - LT_STAIR.y1) / n);
      R(x, y - 4, 1, 4, S.shade); R(x, y - 4, Math.round(run / n), 1, S.lit); } }
  // the crown's threshold: tall standing stones, banded at their heads, either side
  for(const x of [LT_CROWN.x0 + 6, LT_CDOOR.x - 16]){ R(x, LT_CROWN.y - 54, 6, 54, S.face); R(x, LT_CROWN.y - 54, 6, 1, S.lit); R(x + 1, LT_CROWN.y - 50, 4, 2, '#8affe8'); }
  // the dead doors' frames, pale
  for(const D of [LT_DOORD, LT_CDOORD]){ R(D.x - 2, D.y0 - 3, D.w + 4, 3, S.lit); R(D.x - 2, D.y0, 2, D.h0, S.face); }
}
// drawn each frame: the ledges up the door's wall (thin slabs) and the grate; the dead doors (her keys gone: their bands
// unlit, the lock dark); her reach that falls short; her, off his pack
function drawLTWorld(L){
  if(camX + VW < LT_TOP.x0) return;
  const S = MAKERS_PALE, R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  for(const [x, y] of LT_LEDGES){ R(x, y, 22, 6, '#1a2026'); R(x, y, 22, 1, S.lit); R(x + 1, y + 5, 20, 1, '#0c1014');        // thin slabs of their stone, an inlay
    for(let i = 3; i < 20; i += 4) R(x + i, y + 3, 2, 1, LC_TEAL_DIM); }
  { const x0 = LT_GRATE.x0, w = LT_GRATE.x1 - x0, y = LT_F1.y; R(x0, y, w, 4, '#0a0d10');
    for(let x = x0 + 1; x < x0 + w; x += 3) R(x, y, 1, 4, x === x0 + 10 ? '#0a0d10' : S.shade); R(x0, y, w, 1, S.worn); }   // (one bar gone)
  for(const D of [LT_DOORD, LT_CDOORD]){ R(D.x, D.y, D.w, D.h, '#161c22'); R(D.x + 1, D.y, 2, D.h, '#26343c');
    for(let y = D.y + 6; y < D.y + D.h; y += 10) R(D.x + 3, y, 6, 2, '#243a40');
    R(D.x + 4, Math.max(D.y + 4, D.y + D.h - 34), 4, 4, '#1c2a30'); }
}
function drawLTFront(L){ ltDrawTry(L); ltDrawHer(L); }
// the light: dark under the tiers above (the void's white falling away behind him), paling to the crown's white
const LT_AMB = [[11400, 228, 228, 236], [11690, 120, 128, 140], [11790, 58, 68, 82], [12300, 64, 74, 88], [12560, 104, 112, 124], [13100, 160, 166, 176], [13760, 208, 210, 218], [14160, 238, 238, 242], [LC_W, 246, 246, 248]];
function ltAmb(x){ let i = 0; while(i < LT_AMB.length - 2 && x > LT_AMB[i + 1][0]) i++;
  const A = LT_AMB[i], B = LT_AMB[i + 1], u = Math.max(0, Math.min(1, (x - A[0]) / (B[0] - A[0]))); return [1, 2, 3].map(j => Math.round(A[j] + (B[j] - A[j]) * u)); }
function ltLight(L, box, spot){
  if(camX + VW < 11400) return;
  for(let x = Math.max(11400, Math.floor((camX - 40) / 16) * 16); x < Math.min(LC_W, camX + VW + 40); x += 16){ const [r, g, b] = ltAmb(x + 8);
    box(x, 3640, x + 16, LC_H, `rgb(${r},${g},${b})`); }
  box(LT_GRATE.x0 - 4, LT_F1.y, LT_EXIT.x1 + 4, LT_DUCT.floor, 'rgb(40,48,56)');                // (under the quay: darker still)
  spot((LT_GRATE.x0 + LT_GRATE.x1) / 2, LT_F1.y + 2, 9, [150, 220, 210], 0.35);               // (a draught of light up through the grate: the duct's far end lit)
  spot(LT_EXIT.x0 + 13, LT_DUCT.floor - 8, 12, [150, 220, 210], 0.4);
  spot(LT_CAVE.x0 + 4, LT_PIT.floor - 8, 8, [150, 220, 210], 0.25);
  for(const [x, y] of LT_LEDGES) spot(x + 11, y + 2, 13, [150, 230, 215], 0.4);                  // (the ledges' inlays: the long way, seen)                             // (the hole: something in there)
  for(const [x, y] of [[LT_TOP.x0 + 150, LT_TOP.y], [LT_F1.x0 + 60, LT_F1.y], [LT_B1.x0 + 180, LT_B1.y], [LT_B1.x0 + 480, LT_B1.y], [LT_F2.x0 + 20, LT_F2.y]]) spot(x + 3, y - 30, 14, [150, 255, 230], 0.55);
}
function ltGlow(L){ }
// the white at the end (city-art.js's overlay): rising after he stands with her
function ltWhite(L){ const Q = L.ltEnd; if(!Q) return 0; const [a, b] = LT_END.white; return Math.max(0, Math.min(1, (Q.t - a) / (b - a))) * 0.85; }
