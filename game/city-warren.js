// ═══ The Lost City, chapter 3: THE WARREN (the play; the shapes: game/city.js; how it looks: city-art.js) ═══
// DESIGN.md, chapter 3 (decided 2026-12-14; the owner's shape). Their door shuts behind them: dry, low, dark; the
// city's vermin live here, scuttlers, in heaps of the makers' broken things. THE SWARM: out of their heaps as her light
// passes, one, then two and three from both sides, rushing him; each met by her sting (no rest: her at her strongest),
// each fleeing. He pushes on. THE LOSS (the gallery, LW_LOSS): a great wave; one leaps at his back; her lash goes out
// short and dull, no crackle; it flinches a beat and comes on. She darkens. He looks back at her, then turns his back
// on them and runs. THE CHASE: they're slower than his run and faster than his walk; low rubble hopped at a run, a
// pit cleared at a run; caught, dragged under (black), back to the loss's checkpoint (rule 3: she never fails twice).
// Their crawl duct (too small for them): their legs claw at its mouth. Its mouth over the inner void: the longest glide
// of all, the city's warm air rising in three columns to carry him, to the Terraces' first tiers (THE TERRACES next).

const LW_CHASE = {v: 1.4, v1: 1.8, gather: 50, lead: 72, claw: 8};   // the swarm's pace (his walk 1.1, his run 1.65), at the loss and at the duct (more
                                                                  //  pour in as it goes: by the end it's faster than his run, and closing); frames it gathers; how far behind it starts; how far into the duct's mouth its legs reach
const LW_SC = {rush: 2.1, reach: 16, stung: 12, flee: 2.6};       // a scuttler: rushing pace; her lash's reach; frames jolted; fleeing pace
const LW_LOSS_T = {wave: 20, leap: 54, dud: 62, flinch: [64, 96], dark: 70, look: [104, 150], turn: 150, end: 168};   // the loss, in frames
const LW_CAUGHT = {black: 50, end: 90};
const LW_FALL = {black: 30, end: 60};                             // lost in the void: back to its mouth
// the heaps (x, side: their holes in the back wall at the floor; 'roof': dropping from it), and the waves out of them:
// [his x to wake it, how many, from: 1 ahead, -1 behind, 0 both]
const LW_HEAPS = [7140, 7290, 7480, 7600, 7700, 7880, 7990, 8120, 8260, 8380, 8520, 8640];
const LW_WAVES = [[7120, 1, 1], [7300, 1, 1], [7430, 1, -1], [7560, 2, 1], [7700, 2, 0], [7820, 2, 0], [7950, 3, 1], [8080, 3, 0], [8240, 3, 0], [8340, 4, 0]];
const LW_THERM_LIFT = -0.32;                                      // how fast the warm air carries him up, gliding (her fall: CHUTE_VY)

const lwOn = L => L.cp >= LC_CP_WARREN || !!L.ch3;              // in chapter 3
const lwInDuct = () => P.x + P.w > LW_DUCT.x0 + 2 && P.x < LW_DUCT.x1;
const lwInVoid = () => P.x + 5 > LW_VOID.x0 && P.x + 5 < LW_VOID.x1;
const lwHolds = L => !!L.lwLoss || !!L.caught || !!L.lwFall;

function lwReset(L){
  L.ch3 = L.cp >= LC_CP_WARREN; L.stingLost = L.cp >= LC_CP_LOSS;
  L.lwLoss = null; L.caught = null; L.lwFall = null; L.dud = null;
  L.scut = []; L.wave = 0; L.threat = 0; lwGlimpsesReset(L); if(SND.lostCityThreat) SND.lostCityThreat(0);
  if(L.ch3){ L.air = null; LC.sting = !L.stingLost; LC.stingRest = 0; }                       // (dry: no bar; her sting never rests here)
  else { LC.sting = true; LC.stingRest = 0.5; }
  L.chase = L.stingLost ? {front: LC_CP[LC_CP_LOSS].x - LW_CHASE.lead, t: 0} : null;
  if(L.stingLost) L.wave = LW_WAVES.length;                                                     // (past the swarm)
}
function lwStart(L){
  if(L.cp >= LC_CP_WARREN){ L.card = {t0: 40, b: 'THE WARREN'}; LS_DOORW.h = 0; }
  lwReset(L);
}
// through their door: the chapter's card; a checkpoint (the threshold)
function lwChapterStart(L){
  L.ch3 = true; L.air = null; LC.stingRest = 0; L.card = {t0: L.t + 20, b: 'THE WARREN'};
  lsCheckpoint(L, LC_CP_WARREN); SND.sfx('grind', 0.7, 0, 0.5); SND.lostCity(2, 0.3);
}

// the music's tension (game/score.js's city theme): up as they come on screen, a run's pitch in the chase; it drops
// out at her dud lash (the held breath before he runs), and eases back down when they're gone
function lwThreatWant(L){
  if(L.reachOn || !lwOn(L)) return 0;
  if(L.caught) return 1;
  if(L.lwLoss){ const t = L.lwLoss.t, T = LW_LOSS_T; return t < T.dud ? 0.8 : t < T.turn ? 0 : 1; }
  if(L.chase) return 1;
  const n = (L.scut || []).filter(S => (S.mode === 'rush' || S.mode === 'out') && S.x > camX - 20 && S.x < camX + VW + 20).length;
  return n ? Math.min(0.85, 0.45 + 0.1 * n) : 0;
}
function lwThreat(L){
  const w = lwThreatWant(L), k = L.threat || 0, dud = L.lwLoss && L.lwLoss.t >= LW_LOSS_T.dud && L.lwLoss.t < LW_LOSS_T.turn;
  L.threat = dud ? 0 : w > k ? Math.min(w, k + 1 / 50) : Math.max(w, k - 1 / 200);             // (in over a second, out over three; cut dead at the dud)
  if(SND.lostCityThreat) SND.lostCityThreat(L.threat);
}
function lwTick(L){
  if(lwHolds(L)){ for(const Ls of STING.lashes) Ls.t++; STING.lashes = STING.lashes.filter(Ls => Ls.t < STING_LASH);   // (her last lashes play out through a held
    if(JELLY.sting > 0) JELLY.sting = Math.max(0, JELLY.sting - 1 / STING_BACK); }                                       //  moment: sting.js's tick doesn't run in one)
  if(L.lwLoss) lwLossTick(L);
  if(L.caught) lwCaughtTick(L);
  if(L.lwFall) lwFallTick(L);
  if(L.dud && ++L.dud.t >= 30) L.dud = null;
  lwThreat(L); lwGlimpsesTick(L);
  for(const S of L.scut || []) if(S.mode === 'stung' || S.mode === 'flee') lwScutMove(S);   // (they go on fleeing through a held moment)
}
function lwUpdate(L){
  if(L.reachOn){ if(lwInVoid() && lcFeet() > LW_VOID.dark) lwToMouth(); return; }             // (reach: lost in the void, at once back on its mouth)
  if(!lwOn(L)){ if(LS_DOORW.h <= 0 && P.x + 5 > LS_END && lsOn(L)) lwChapterStart(L); else return; }
  const x = P.x + 5;
  // THE SWARM: the waves out of their heaps as he comes
  while(!L.stingLost && L.wave < LW_WAVES.length && x > LW_WAVES[L.wave][0]){ const [, n, from] = LW_WAVES[L.wave++];
    for(let i = 0; i < n; i++){ const side = from || (i & 1 ? -1 : 1); lwEmerge(L, side, i); } }
  for(const S of L.scut) lwScutTick(L, S);
  L.scut = L.scut.filter(S => S.mode !== 'gone');
  // THE LOSS, in the gallery
  if(!L.stingLost && !L.lwLoss && x > LW_LOSS && P.grnd) lwLossStart(L);
  // THE CHASE
  if(L.chase) lwChaseTick(L);
  // the void: its warm air (PLAY_LC.chuteVy); lost in it, back to its mouth
  if(!L.lwFall && lwInVoid() && lcFeet() > LW_VOID.dark) lwFallStart(L);
  // the end: up on the Terraces' top tier, on
  if(!L.fin && P.grnd && x > LW_END) lcFinStart(L);
}

// ── a scuttler: out of the nearest heap on its side, a rush at him; met by her lash, it jolts, greys and flees ──
function lwEmerge(L, side, i){
  const x0 = P.x + 5 + side * (110 + i * 26);
  const hx = LW_HEAPS.reduce((b, h) => Math.abs(h - x0) < Math.abs(b - x0) ? h : b, LW_HEAPS[0]);
  const x = Math.abs(hx - x0) < 60 ? hx : x0;
  L.scut.push({x, y: LW_FLOOR, dir: x > P.x + 5 ? -1 : 1, mode: 'out', t: -i * 9, seed: (L.scut.length * 37 + i * 11 + Math.round(x)) & 255, leg: 0});
  if(i === 0) SND.sfx('scrap', 1.6, kitPan(x), 0.5);
}
function lwScutTick(L, S){
  S.t++; S.leg++;
  if(S.mode === 'out'){ if(S.t >= 14){ S.mode = 'rush'; S.t = 0; SND.sfx('snap', 1.8 + Math.random() * 0.4, kitPan(S.x), 0.35); } return; }
  if(S.mode === 'rush'){
    S.dir = S.x < P.x + 5 ? 1 : -1; S.x += S.dir * LW_SC.rush; S.y = LW_FLOOR - lwHop(S);
    if(Math.abs(S.x - (P.x + 5)) < LW_SC.reach){
      if(stingReady()){ stingAt(S.x, S.y - 7); S.mode = 'stung'; S.t = 0; }
      else { S.mode = 'flee'; S.t = 0; } }                                                     // (her sting gone: the loss takes over)
    return; }
}
function lwScutMove(S){
  S.t++; S.leg++;
  if(S.mode === 'stung'){ S.x -= S.dir * 0.6; S.y = LW_FLOOR; if(S.t >= LW_SC.stung){ S.mode = 'flee'; S.t = 0; SND.sfx('pinch', 2.2, kitPan(S.x), 0.3); } return; }
  if(S.mode === 'flee'){ S.x -= S.dir * LW_SC.flee; S.y = LW_FLOOR - lwHop(S); if(Math.abs(S.x - camX - VW / 2) > VW) S.mode = 'gone'; }
}
const lwHop = S => (S.leg >> 2) & 1;                              // (a scurry: up a pixel every other step)

// ── THE LOSS: a great wave out of the gallery's walls; one leaps at his back; her lash goes out short and dull; it
// flinches a beat. She darkens. He looks back at her, at them; turns his back and runs ──
function lwLossStart(L){
  L.lwLoss = {t: 0, dir: P.dir}; P.vx = 0; P.runT = 0;
  for(const S of L.scut) if(S.mode === 'rush' || S.mode === 'out'){ S.mode = 'flee'; S.t = 0; }
  L.lossPack = [];                                                                             // the wave, behind him (west): they gather
  for(let i = 0; i < 9; i++) L.lossPack.push({x: P.x + 5 - 150 - i * 14 - (i & 1) * 5, y: LW_FLOOR, dir: 1, t: 0, seed: 100 + i * 13, leg: i * 3, mode: 'rush'});
  SND.sfx('rush', 0.8, -0.4, 0.6);
}
function lwLossTick(L){
  const Q = L.lwLoss, t = ++Q.t, T = LW_LOSS_T, px = P.x + 5; P.vx = 0;
  // the wave pours in behind him and stops short; the first leaps
  L.lossPack.forEach((S, i) => { S.leg++;
    const stop = px - (i === 0 ? 12 : 36 + i * 9);
    if(i === 0 && t >= T.leap && t < T.dud){ S.x += (px - 8 - S.x) * 0.35; S.y = LW_FLOOR - Math.sin(Math.PI * (t - T.leap) / (T.dud - T.leap)) * 10; }
    else if(i === 0 && t >= T.flinch[0] && t < T.flinch[1]){ S.x = Math.max(S.x - 0.8, px - 30); S.y = LW_FLOOR; S.fl = 1; }
    else if(S.x < stop){ S.x = Math.min(stop, S.x + 2.4); S.y = LW_FLOOR - lwHop(S); }
    else { S.y = LW_FLOOR; S.fl = 0; } });
  if(t === T.dud){ lwDud(L); }
  if(t > T.dud && t < T.dark + 10) JELLY.dark = (t >> 1) & 1 ? 3 : 2;
  if(t === T.dark + 10){ JELLY.dark = 3; L.stingLost = true; LC.sting = false; SND.lostCity(3, 0.5); SND.sfx('heart', 0.7, 0, 0.6); }
  P.dir = t >= T.look[0] && t < T.look[1] ? -Q.dir : 1;                                        // he looks back over his shoulder; then away
  if(t === T.look[0] + 6) SND.sfx('heart', 0.7, 0, 0.45);
  if(t === T.turn){ lsCheckpoint(L, LC_CP_LOSS); SND.sfx('rush', 1.1, -0.3, 0.7); }
  if(t >= T.end){ L.lwLoss = null; L.chase = {front: L.lossPack[0].x - 20, t: 0}; }
}
// her dud: three tentacles out half way, dull, no spark, no crackle
function lwDud(L){ const S = L.lossPack[0]; L.dud = {x: S.x, y: S.y - 3, t: 0}; SND.sfx('flick', 0.45, kitPan(S.x), 0.35); }

// ── THE CHASE: the swarm's front, coming on at its pace (ramped up as it gathers), over everything; at the duct's
// mouth it stops, clawing in. Caught: under them, black, back to the loss's checkpoint ──
function lwChaseTick(L){
  const C = L.chase; C.t++;
  const k = Math.min(1, C.t / LW_CHASE.gather), stop = LW_DUCT.x0 - 4;
  const u = Math.max(0, Math.min(1, (C.front - LW_LOSS) / (LW_DUCT.x0 - LW_LOSS)));
  C.front = Math.min(stop, C.front + (LW_CHASE.v + (LW_CHASE.v1 - LW_CHASE.v) * u) * k);
  if((C.t & 15) === 0) SND.sfx('scrap', 1.3 + Math.random() * 0.4, kitPan(C.front), 0.35);
  if(lwInDuct() && P.crouch){ if(!C.safe){ C.safe = true; SND.sfx('snap', 1.4, kitPan(C.front), 0.4); } return; }
  if(!L.caught && C.front >= P.x + 2) lwCaughtStart(L);
}
function lwCaughtStart(L){ L.caught = {t: 0}; P.vx = 0; SND.sfx('rush', 0.7, 0, 0.8); SND.sfx('stomp', 0.6, 0, 0.4); }
function lwCaughtTick(L){
  const Q = L.caught, t = ++Q.t; P.vx = 0;
  if(t === LW_CAUGHT.black){ L.cp = LC_CP_LOSS; lcToCheckpoint(L); }
  if(t >= LW_CAUGHT.end) L.caught = null;
}
// lost in the void (fallen below its warm air): black, and back on its mouth's ledge
function lwToMouth(){ P.x = LW_MOUTH.x0 + 10; P.y = LW_FLOOR - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.fold = 0; P.leaveB = LW_FLOOR; P.apexY = P.y; P.dir = 1; }
function lwFallStart(L){ L.lwFall = {t: 0}; SND.sfx('drop', 0.6, 0, 0.4); }
function lwFallTick(L){
  const Q = L.lwFall, t = ++Q.t;
  if(t === LW_FALL.black){ lwToMouth(); camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.58)); }
  if(t >= LW_FALL.end) L.lwFall = null;
}

// ── the void's warm air: three columns rising; gliding in one, he's carried up (eased at its sides) ──
const lwThermK = x => { let k = 0; for(const T of LW_THERM){ const e = 30, d = Math.min(x - T.x, T.x + T.w - x); if(d > -e) k = Math.max(k, Math.min(1, (d + e) / (2 * e))); } return k; };
PLAY_LC.chuteVy = () => { const L = LEVEL; if(!lwOn(L) && !L.reachOn) return null; if(!lwInVoid()) return null;
  const k = lwThermK(P.x + 5); return k > 0 ? CHUTE_VY + (LW_THERM_LIFT - CHUTE_VY) * k : null; };

// ── the way ──
const LW_WAY = [{x: LW_HALL.x1, y: LW_FLOOR - 24}, {x: LW_LOSS + 20, y: LW_FLOOR - 24}, {x: LW_DUCT.x0 - 6, y: LW_FLOOR - 12}, {x: LW_MOUTH.x1 - 10, y: LW_FLOOR - 24}];
const lwProgress = L => 20000 + P.x + 5;
function lwGuide(L){
  const x = P.x + 5;
  if(lwInVoid() && !P.grnd) return null;                                                       // (gliding: the view's his)
  if(x >= LW_VOID.x1 - 10) return {x: LW_END + 10, y: LW_TERR[2][1] - 24};
  return LW_WAY.find(g => x < g.x - 12) || {x: LW_TERR[0][0] + 30, y: LW_TERR[0][1] - 24};
}

// ── how they look: dog-sized scuttlers, low and long. A segmented shell, a blunt head, mandibles working, antennae
// feeling ahead; six jointed legs in a tripod gait. Scavengers of the makers' city (the owner's): each carries a shard
// of their pale stone on its back, as a hermit crab does (a piece of a lamp ring, a carved slab with a dead rune, a
// spike, a piece of a bell's dome; a few go bare), picked from the heaps they nest in. The shard catches her light,
// so they read in the dark by the city's own stone; their eyes amber (warm is danger here: the gloams are gold).
// Stung: grey, legs curled.
// Body space: origin at the feet's centre, dx forward, dy up (negative); flipped for those hanging from the roof
const LW_SHELL = ['#0e0b0e', '#241c22', '#3a2e36', '#5e4c56', '#8a7280'];
const LW_GREY = ['#2a2c30', '#4a4e54', '#6a6e74', '#90949a', '#b4b8bc'];
function lwScutMap(S){
  const x = Math.round(S.x), y = Math.round(S.y), d = S.dir, roof = !!S.roof;
  const sink = S.mode === 'out' ? Math.max(0, 11 - Math.max(0, S.t)) : 0;                    // (out of the heap: rising from it)
  const X = (dx, w = 1) => d > 0 ? x + dx : x - dx - w + 1, Y = (dy, h = 1) => roof ? y - dy - h + 1 : y + dy + sink;
  const px = (dx, dy, w, h, c) => { let yy = Y(dy, h), hh = h; if(sink && yy + hh - 1 > y) hh = y - yy + 1; if(hh <= 0) return; ctx.fillStyle = c; ctx.fillRect(X(dx, w), yy, w, hh); };
  const ln = (ax, ay, bx, by, c) => { if(sink && Math.max(Y(ay), Y(by)) > y) return; line(X(ax), Y(ay), X(bx), Y(by), c); };
  return {x, y, d, roof, sink, X, Y, px, ln};
}
// the shard on its back, by its seed: 0 a lamp ring's arc, 1 a carved slab (a dead rune cut in it), 2 a spike leaning
// back, 3 a piece of a bell's dome, 4 none
const lwShardKind = S => S.shard ?? ((S.seed || 0) * 7 + 3) % 5;
const LW_SHARD_WARM = {lit: '#f2dcb4', face: '#cfb08a', shade: '#8e7458', chip: '#6a5444', ink: '#3a2e28'};   // (where her light hits it)
function lwShard(M, kind, grey, warm){
  const {px} = M, K = warm ? LW_SHARD_WARM : MAKERS_PALE, L = grey ? K.face : K.lit, F = grey ? K.shade : K.face, D = grey ? K.chip : K.shade;
  if(kind === 0){ px(-6, -12, 2, 1, D); px(3, -12, 2, 1, D); px(-5, -13, 2, 1, F); px(2, -13, 2, 1, F); px(-4, -14, 7, 1, F); px(-3, -15, 5, 1, L); px(-4, -14, 1, 1, L); }
  else if(kind === 1){ px(-6, -12, 9, 1, D); px(-5, -13, 9, 1, F); px(-4, -14, 8, 1, L); px(-1, -13, 2, 1, K.chip); }
  else if(kind === 2){ px(-4, -12, 6, 1, D); px(-5, -13, 5, 1, F); px(-6, -14, 3, 1, F); px(-7, -15, 2, 1, L); px(-8, -16, 1, 1, L); px(-5, -13, 1, 1, L); px(-4, -12, 1, 1, F); }
  else if(kind === 3){ px(-5, -12, 9, 1, D); px(-4, -13, 7, 1, F); px(-2, -14, 4, 1, L); px(-4, -13, 1, 1, L); px(3, -12, 1, 1, K.ink); }
}
function lwDrawScut(S, k = 1){
  if(S.mode === 'out' && S.t < 0) return;
  const M = lwScutMap(S); if(M.sink >= 11) return;
  const grey = S.mode === 'stung' || (S.mode === 'flee' && S.t < 30), C = grey ? LW_GREY : LW_SHELL, {px, ln} = M;
  const g = S.leg || 0, sway = Math.sin((g + (S.seed || 0)) * 0.21);
  ctx.globalAlpha = k;
  // legs: a far three (darker, behind), a near three (over the belly); tripod gait, the lifted foot swinging forward
  const leg = (hx, out, side, c) => { const ph = ((g >> 2) + side + (hx > 0 ? 1 : 0) + (hx < -2 ? 1 : 0)) & 1, lift = grey ? 0 : ph, sw = grey ? 0 : (ph ? 1 : -1);
    if(grey){ ln(hx, -4, hx + out, -6, c); ln(hx + out, -6, hx + out * 2, -5, c); return; }       // (curled up)
    const kx = hx + out * 2 + sw, fx = hx + out * 3 + sw * 2;
    ln(hx, -4, kx, -6 - lift, c); ln(kx, -6 - lift, fx, -lift, c); };
  leg(4, 1, 0, C[0]); leg(0, 0, 1, C[0]); leg(-4, -1, 0, C[0]);
  // the shell: three plates, a hard top catching light, a dark belly; a spiked tail
  px(-3, -11, 6, 1, C[2]); px(-5, -10, 10, 1, C[2]); px(-7, -9, 13, 4, C[1]); px(-6, -5, 11, 1, C[0]);
  px(-2, -10, 3, 1, C[4]); px(-5, -9, 2, 1, C[3]); px(-1, -9, 3, 1, C[3]); px(3, -9, 2, 1, C[3]);     // (her light on each plate)
  px(-3, -10, 1, 5, C[0]); px(1, -10, 1, 5, C[0]);                                              // the seams
  px(-8, -8, 1, 2, C[1]); px(-9, -7, 1, 1, C[0]); px(-10, -7, 1, 1, C[0]);                       // the tail
  lwShard(M, lwShardKind(S), grey);                                                              // the makers' stone it carries
  // the head: blunt, low, mandibles working
  px(6, -9, 3, 4, C[1]); px(6, -9, 2, 1, C[2]); px(8, -6, 1, 1, C[0]);
  const open = !grey && ((g >> 1) & 1);
  if(open){ px(9, -9, 1, 1, C[2]); px(10, -10, 1, 1, C[2]); px(9, -5, 1, 1, C[2]); px(10, -4, 1, 1, C[2]); }
  else { px(9, -8, 1, 1, C[2]); px(10, -7, 1, 1, C[2]); px(9, -6, 1, 1, C[2]); px(10, -7, 1, 1, C[2]); }
  // antennae: feeling ahead, swaying (laid back when stung)
  if(grey){ ln(6, -9, 1, -13, C[2]); }
  else { ln(7, -10, 10 + Math.round(sway), -14, C[2]); ln(10 + Math.round(sway), -14, 14 + Math.round(sway * 2), -12, C[3]);
         ln(6, -10, 8 - Math.round(sway), -15, C[1]); }
  leg(5, 1, 1, C[2]); leg(1, 0, 0, C[2]); leg(-3, -1, 1, C[2]);                                 // (the near three)
  ctx.globalAlpha = 1;
}
// what shows in the dark, drawn after the light map: the body and its shard as her light catches them; amber eyes
function lwScutGlow(S, a, i){
  if(a <= 0 || (S.mode === 'out' && S.t < 0)) return;
  const grey = S.mode === 'stung' || (S.mode === 'flee' && S.t < 30); if(grey) return;
  const M = lwScutMap(S); if(M.sink >= 11) return;
  const d = Math.hypot(S.x - (P.x + 5), S.y - (P.y + 12)), near = Math.max(0, 1 - d / 110);   // her light, catching them
  const wr = 110 * lcHer().r / LC_HER_R[0], warm = wr > 0 ? Math.max(0, 1 - d / wr) : 0;          // (its warmth: shrinking with her light, a step a loss)
  lwDrawScut(S, a * (0.28 + 0.5 * near));
  const {px} = M, kind = lwShardKind(S), lit = a * (0.5 + 0.5 * near);                         // the shard: pale stone, catching her light
  if(kind < 4){ ctx.globalAlpha = lit; lwShard(M, kind, false); const w = warm * warm;             // and warmed where her light hits it
    if(w > 0.02){ ctx.globalAlpha = a * Math.min(1, w * 1.3); lwShard(M, kind, false, true); } ctx.globalAlpha = 1; }
  if(kind === 1 && ((frame + i * 53) % 220) < 40) px(-1, -13, 2, 1, `rgba(90,220,200,${(0.35 * a * Math.sin(((frame + i * 53) % 220) / 40 * Math.PI)).toFixed(2)})`);   // (its rune: a flicker, nearly gone)
  const blink = ((frame + i * 37) % 160) < 6; if(blink) return;                                  // (now and then one blinks)
  const e = S.fl ? '255,255,255' : '255,176,64';
  px(7, -8, 1, 1, `rgba(${e},${(0.95 * a).toFixed(2)})`); px(8, -8, 1, 1, `rgba(${e},${(0.6 * a).toFixed(2)})`);
}
// the swarm in the chase: a mass pouring along the floor, riding over each other's backs, hanging from the roof,
// densest at its front. One list, for the body and the glow alike
function lwSwarmMembers(L){
  const C = L.chase, out = []; if(!C || L.lwLoss || !(C.front > camX - 40)) return out;
  const f = C.front, n = 34;
  for(let i = 0; i < n; i++){
    const back = (i * 9 + hash2(i, 1) * 8) * (0.4 + i / n), x = f - back + Math.sin(frame * 0.3 + i) * 1.5;
    if(x < camX - 16 || x > camX + VW + 16) continue;
    const roof = i % 5 === 3, rider = !roof && i % 4 === 1;
    const y = roof ? lwRoofAt(x) : lwFloorAt(x) - (rider ? 7 + Math.round(Math.abs(Math.sin(frame * 0.2 + i)) * 2) : 0);
    out.push({x, y, dir: 1, roof, mode: 'rush', leg: frame + i * 3, t: 99, seed: i * 7, k: 0.75 + 0.25 * (1 - i / n), i});
  }
  return out;
}
function lwDrawSwarm(L){
  const C = L.chase; if(!C || !(C.front > camX - 40)) return;
  for(const S of lwSwarmMembers(L)) lwDrawScut(S, S.k);
  if(C.front >= LW_DUCT.x0 - 6) for(let j = 0; j < 4; j++){ const reach = LW_CHASE.claw * (0.5 + 0.5 * Math.sin(frame * 0.4 + j * 1.7));   // their legs, clawing into the mouth
    ctx.fillStyle = '#2a2026'; const yy = LW_FLOOR - 3 - j * 4; for(let i = 0; i < reach; i++) ctx.fillRect(Math.round(LW_DUCT.x0 - 4 + i), yy + ((i + j) & 1), 1, 1); }
}
const lwFloorAt = x => x > LW_PIT.x0 && x < LW_PIT.x1 ? LW_FLOOR : LW_FLOOR - (LW_RUBBLE.find(([rx, h, w]) => x >= rx && x < rx + w) || [0, 0])[1];
const lwRoofAt = x => { for(const R of [LW_PASS, LW_HALL, LW_GAL, LW_RUN, LW_DUCT]) if(x >= R.x0 && x < R.x1) return R.roof; return 3640; };

// ── glimpses of them before the warren (the owner's): a few scuttlers through chapters 1 and 2, only to be seen. They
// never touch him or her: idle, they pick about in stop-start shuffles, antennae working; when he comes near they
// bolt (in bursts, freezing between) to a crack and are gone into it. Each: home x, its floor (or roof, hanging), the
// crack it runs for. Every one carries a shard (the look, established). Reset with the checkpoints; drawn with the warren's own (lwDrawScut, lwScutGlow)
const LW_GLIMPSES = [
  {x: 300, y: LC_PASS.roof, roof: true, tx: 470},                      // the passage in: one on its roof, into the hall's dark
  {x: 1250, y: LC_QUAY.y, tx: 1372},                                   // the quay's end, picking at it
  {x: 2330, y: LC_T3.y, tx: 2190}, {x: 2352, y: LC_T3.y, tx: 2190},  // a pair on the third tier
  {x: 2640, y: LC_HIGH.y, tx: 2694},                                   // the high ledge
  {x: 4640, y: LS_R1.roof, roof: true, tx: 4696},                      // room of air 1: on its roof
  {x: 6200, y: LS_R3.floor, tx: 6252},                                 // room of air 3
  {x: 6780, y: LS_FAR.y, tx: 6884}, {x: 6800, y: LS_FAR.y, tx: 6884},  // two at their door: the way they go
];
function lwGlimpsesReset(L){ L.glimpse = LW_GLIMPSES.map((G, i) => ({...G, shard: i % 4, hx: G.x, dir: G.tx > G.x ? 1 : -1, mode: 'rush', t: 11, seed: 40 + i * 17, leg: 0, k: 1, act: 'idle', pause: 0, burst: 0, gone: false})); }
function lwGlimpsesTick(L){
  if(L.reachOn || lwOn(L)) return; if(!L.glimpse) lwGlimpsesReset(L);
  const hx = P.x + 5, hy = P.y + P.h;
  for(const S of L.glimpse){ if(S.gone) continue;
    if(S.act === 'in'){ if(--S.t < 0) S.gone = true; continue; }                                       // (into its crack)
    if(S.act === 'idle'){
      if(Math.abs(hx - S.x) < 110 && Math.abs(hy - S.y) < 90){ S.act = 'bolt'; S.dir = S.tx > S.x ? 1 : -1; S.burst = 0; S.pause = 4;
        SND.sfx('snap', 2.4 + Math.random() * 0.5, kitPan(S.x), 0.15); continue; }
      if(S.pause > 0){ S.pause--; continue; }                                                         // frozen, antennae working
      if(S.burst > 0){ S.burst--; S.x += S.dir * 0.9; S.leg++; continue; }
      const back = S.x - S.hx; S.dir = Math.abs(back) > 8 ? -Math.sign(back) : (Math.random() < 0.5 ? 1 : -1);   // a shuffle, near home
      S.burst = 4 + Math.floor(Math.random() * 8); S.pause = 20 + Math.floor(Math.random() * 60); continue; }
    // bolting: in bursts, freezing between, for its crack
    if(S.pause > 0){ S.pause--; continue; }
    if(S.burst <= 0){ S.burst = 10 + Math.floor(Math.random() * 12); continue; }
    S.burst--; S.x += S.dir * 2.4; S.leg += 2;
    if(S.burst === 0) S.pause = 3 + Math.floor(Math.random() * 8);
    if((S.tx - S.x) * S.dir <= 0){ S.x = S.tx; S.act = 'in'; S.mode = 'out'; S.t = 11; }
  }
}
const lwGlimpsesSeen = L => (L.glimpse || []).filter(S => !S.gone && S.x > camX - 20 && S.x < camX + VW + 20);
function lwDrawGlimpses(L){ if(lwOn(L)) return; for(const S of lwGlimpsesSeen(L)){ if(S.roof && S.act === 'in'){ lwDrawScut(S, Math.max(0, S.t / 11)); continue; } lwDrawScut(S); } }
function lwGlimpsesGlow(L){ if(lwOn(L)) return; for(const [i, S] of lwGlimpsesSeen(L).entries()) lwScutGlow(S, S.roof && S.act === 'in' ? Math.max(0, S.t / 11) * 0.85 : 0.85, i + 3); }
function drawLWWorld(L){
  lwDrawGlimpses(L);
  if(!lwOn(L) && !(camX + VW > LW_X0)) return;
  for(const S of L.scut || []) lwDrawScut(S);
  if(L.lwLoss) for(const S of L.lossPack) lwDrawScut(S);
  if(L.chase && !L.lwLoss) lwDrawSwarm(L);
}
function drawLWFront(L){
  if(L.caught && L.caught.t < LW_CAUGHT.black){ const t = L.caught.t;                       // under them
    for(let i = 0; i < 14; i++){ const r = 12 * (1 - Math.min(1, t / 40)) + 2; lwDrawScut({x: P.x + 5 + Math.cos(i * 1.9 + t * 0.2) * r, y: P.y + 22 - (i % 4) * 5 + Math.sin(i + t * 0.3), dir: i & 1 ? 1 : -1, mode: 'rush', leg: frame + i, t: 99}); } }
}
// the black (city-art.js's overlay): caught, dragged under; lost in the void
function lwBlack(L){
  if(L.caught){ const t = L.caught.t; return t < LW_CAUGHT.black ? Math.min(1, t / 36) : Math.max(0, 1 - (t - LW_CAUGHT.black) / (LW_CAUGHT.end - LW_CAUGHT.black)); }
  if(L.lwFall){ const t = L.lwFall.t; return Math.max(0, t < LW_FALL.black ? t / LW_FALL.black : 1 - (t - LW_FALL.black) / (LW_FALL.end - LW_FALL.black)); }
  return 0;
}

// ── what the warren is painted with (city-art.js's bake calls these) ──
// Their service ways, taken over: the back walls darker and rougher than the streets', scored, burrows chewed through
// them at the floor; heaps of the makers' broken things (lamp rings, shards of their pale stone) where the scuttlers
// nest; their lamps dead. The gallery: tall alcoves, a run of pilasters. The duct: ribbed, as their crawl spaces are
const LW_WALL = [[LW_X0, '#0d161d'], [7200, '#141c22'], [8200, '#232b31'], [8760, '#30383e'], [9480, '#40464b'], [LW_MOUTH.x0, '#4a4f54']];
function lwPaintBack(g){
  const room = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, 0, x1, 0);              // (paler east: the streets' blue-black to their pale stone)
    for(const [x, c] of LW_WALL) q.addColorStop(Math.max(0, Math.min(1, (x - x0) / (x1 - x0))), c); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const v = g.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, 'rgba(0,0,0,0.25)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = v; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for(let x = lcBakeFrom(x0, 3); x < Math.min(x1, LC_BAKE.x1); x += 3) for(let y = y0; y < y1; y += 3){ const n = lcNoise(x, y, 26); if(n > 0.64){ g.fillStyle = `rgba(30,34,40,${((n - 0.64) * 0.8).toFixed(2)})`; g.fillRect(x, y, 3, 3); } } };
  room(LW_X0, 3640, LW_MOUTH.x0, LC_H);
  // scored: claw-marks in threes, down the walls
  for(let x = lcBakeFrom(LW_X0 + 40, 37); x < Math.min(LW_DUCT.x0, LC_BAKE.x1); x += 37){ if(hash2(x, 5) > 0.45) continue;
    const y = lwRoofAt(x) + 12 + hash2(x, 6) * 40, h = 10 + hash2(x, 7) * 14; g.fillStyle = 'rgba(4,6,8,0.7)';
    for(let k = 0; k < 3; k++) for(let j = 0; j < h; j++) g.fillRect(x + k * 3 + Math.round(j * 0.25), y + j, 1, 1); }
  // the gallery's tall alcoves and pilasters
  for(let x = LW_GAL.x0 + 30; x < LW_GAL.x1 - 30; x += 70){ lcAlcove(g, x, LW_GAL.roof + 18, 22, LW_FLOOR - LW_GAL.roof - 18, x + 3);
    g.fillStyle = '#0c1218'; g.fillRect(x + 42, LW_GAL.roof, 8, LW_FLOOR - LW_GAL.roof); g.fillStyle = '#18222a'; g.fillRect(x + 43, LW_GAL.roof, 1, LW_FLOOR - LW_GAL.roof); }
  for(let x = LW_HALL.x0 + 90; x < LW_HALL.x1 - 40; x += 230) lcAlcove(g, x, LW_HALL.roof + 26, 20, LW_FLOOR - LW_HALL.roof - 26, x + 7);
  // the heaps: mounds of their broken things against the walls, shards catching her light, a burrow in each
  for(const x of LW_HEAPS){ const w = 38 + Math.round(hash2(x, 1) * 18), h = 10 + Math.round(hash2(x, 2) * 6), cx = x + 14, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    for(let i = 0; i < w; i++){ const u = i / (w - 1), top = Math.round(LW_FLOOR - h * Math.sin(Math.PI * u) - (hash2(x + i, 3) - 0.5) * 3), px = cx - w / 2 + i;
      R(px, top, 1, LW_FLOOR - top, hash2(px, top) < 0.5 ? '#16141a' : '#1c1a20'); R(px, top, 1, 1, '#34303a'); }
    for(let k = 0; k < 7; k++){ const sx = Math.round(cx - w / 2 + 4 + hash2(x, k + 10) * (w - 8)), sy = Math.round(LW_FLOOR - 2 - hash2(x, k + 20) * (h - 3)); R(sx, sy, 2, 1, hash2(x, k + 30) < 0.5 ? MAKERS_PALE.lit : MAKERS_PALE.worn); }
    if(hash2(x, 4) < 0.5){ g.strokeStyle = MAKERS_PALE.shade; g.lineWidth = 1; g.beginPath(); g.arc(cx + 9, LW_FLOOR - h + 2, 4, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }   // a lamp ring of theirs, broken
    g.fillStyle = '#020304'; g.beginPath(); g.ellipse(cx, LW_FLOOR - 3, 6, 5, 0, Math.PI, 0); g.fill(); g.fillRect(cx - 6, LW_FLOOR - 3, 12, 3); }   // its burrow
  // the duct: ribbed, dark
  for(let x = LW_DUCT.x0; x < LW_DUCT.x1; x++){ const r = (x - LW_DUCT.x0) % 22; g.fillStyle = r === 0 ? MAKERS_DARK.seam : r === 1 ? MAKERS_DARK.ring : MAKERS_DARK.inner; g.fillRect(x, LW_DUCT.roof, 1, LW_FLOOR - LW_DUCT.roof); }
}
function lwPaintThings(g){
  const S = MAKERS_PALE, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // their lamps, still lit along the hall and the run (their machines still turning); two broken
  for(const x of [7020, 7350, 7840, 8150, 8700, 9120, 9330]) lcPylon(g, x, LW_FLOOR, 22 + Math.round(hash2(x, 9) * 16), x === 7840 || x === 9120);
  // the duct's mouths: a pale lip round each, her glyph over the far one (their way on)
  for(const x of [LW_DUCT.x0, LW_DUCT.x1]){ R(x - 2, LW_DUCT.roof - 3, 4, 3, S.lit); R(x - 1, LW_DUCT.roof, 2, LW_FLOOR - LW_DUCT.roof, S.face); }
  // the mouth over the void: a broken balustrade of theirs, a standing stone
  R(LW_MOUTH.x1 - 6, LW_FLOOR - 10, 5, 10, S.face); R(LW_MOUTH.x1 - 6, LW_FLOOR - 10, 5, 1, S.lit); R(LW_MOUTH.x1 - 5, LW_FLOOR - 13, 3, 3, S.worn);
  lcPylon(g, LW_MOUTH.x0 + 18, LW_FLOOR, 34, false);
  // the Terraces' first tiers: their pale lips (the edge painter's), lamps lit (their light, alive again)
  for(const [x, y] of LW_TERR) lcPylon(g, x + 36, y, 30, false);
}
// the warren's light, rising east: at their door the far ledge's (city-art.js's lsLight), the hall dim and cool, paler through
// the gallery and the run, near white by their duct, into the void's white (DESIGN.md: wet to dry, dark to light; as
// she darkens the world lightens round her)
const LW_AMB = [[LW_X0, 70, 84, 96, 1], [LW_X0 + 320, 92, 106, 116, 1], [8200, 124, 132, 142, 1], [8760, 154, 160, 170, 1], [9480, 186, 190, 198, 1], [LW_MOUTH.x0, 206, 208, 216, 1]];
function lwAmb(x){ let i = 0; while(i < LW_AMB.length - 2 && x > LW_AMB[i + 1][0]) i++;
  const A = LW_AMB[i], B = LW_AMB[i + 1], u = Math.max(0, Math.min(1, (x - A[0]) / (B[0] - A[0])));
  return [1, 2, 3, 4].map(j => j < 4 ? Math.round(A[j] + (B[j] - A[j]) * u) : A[j] + (B[j] - A[j]) * u); }
function lwLight(L, box, spot){
  for(const S of lwOn(L) ? [] : lwGlimpsesSeen(L)) spot(S.x, S.roof ? S.y + 9 : S.y - 9, 5, [200, 200, 210], 0.16);
  if(camX + VW < LW_X0) return;
  for(let x = Math.max(LW_X0, Math.floor((camX - 40) / 16) * 16); x < Math.min(LW_MOUTH.x0, camX + VW + 40); x += 16){ const [r, gg, b, a] = lwAmb(x + 8);
    box(x, 3640, x + 16, LC_H, `rgba(${r},${gg},${b},${a.toFixed(2)})`); }
  box(LW_DUCT.x0, LW_DUCT.roof, LW_DUCT.x1, LW_FLOOR, 'rgba(40,44,52,0.35)');                       // (the duct: closer)
  box(LW_MOUTH.x0, 3640, LC_W, LC_H, 'rgb(228,228,236)');
  for(const T of LW_THERM) box(T.x - 10, 3640, T.x + T.w + 10, LC_H, 'rgb(255,244,232)');
  for(const S of L.scut || []) if(S.mode === 'rush') spot(S.x, S.y - 9, 6, [200, 200, 210], 0.22);
  if(L.chase && !L.lwLoss) spot(L.chase.front - 20, LW_FLOOR - 10, 12, [120, 130, 110], 0.25);
  for(const [x, y] of LW_TERR) spot(x + 39, y - 30, 10, [150, 255, 230], 0.5);
}
// what shows through the dark (city-art.js's glow, after the light): their own light (lwScutGlow); her dud lash
function lwGlow(L){
  lwGlimpsesGlow(L);
  if(camX + VW < LW_X0) return;
  for(const [i, S] of (L.scut || []).entries()) if(S.mode === 'rush' || S.mode === 'out' || S.mode === 'flee') lwScutGlow(S, 0.85, i);
  if(L.lwLoss) L.lossPack.forEach((S, i) => lwScutGlow(S, S.fl ? 1 : 0.8, i));
  for(const S of lwSwarmMembers(L)) lwScutGlow(S, 0.95 - 0.5 * S.i / 34, S.i);
  const D = L.dud; if(D){ const from = stingFrom(), u = D.t < 10 ? D.t / 10 : 1 - (D.t - 10) / 20;
    for(let j = 0; j < 3; j++){ const ex = from.x + (D.x - from.x) * 0.5 * u, ey = from.y + (D.y + (j - 1) * 4 - from.y) * 0.5 * u;
      line(from.x, from.y, ex, ey + Math.sin(j + D.t * 0.2), j === 1 ? '#8a9096' : '#5a6068'); }
    if(D.t < 8) lcBloom(from.x + (D.x - from.x) * 0.5, D.y, 6, 0.12, [160, 170, 175]); }                  // (a dull spark: no more)
}
