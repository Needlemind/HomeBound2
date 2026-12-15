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

const LW_CHASE = {v: 1.95, v1: 2.3, gather: 50, lead: 72};        // the swarm's pace (his walk 1.1, his run 1.65, his sprint here 2.06), at the loss and at the
                                                                  //  void's edge (more pour in as it goes: by the end it's faster than his sprint, and closing); frames it gathers; how far behind it starts
const LW_SPRINT = 1.25;                                           // his pace in the chase, broken free: a sprint, all he's worth (the owner's)
const LW_SC = {rush: 2.1, reach: 16, stung: 12, flee: 2.6};       // a scuttler: rushing pace; her lash's reach; frames jolted; fleeing pace
const LW_LOSS_T = {leap: 36, duds: [42, 64, 86], dark: 100, look: [38, 84], brk: 124, end: 128};   // the loss, in frames: the leap; her three dud
                                                                  //  lashes; dark; he looks back at her; he breaks free; runs
const LW_TOPPLE = {n: 6, every: 7};                               // at the void's edge: how many go over, how far apart
const LW_CAUGHT = {black: 50, end: 90};
const LW_FALL = {black: 30, end: 60};                             // lost in the void: back to its mouth
// the heaps (x, side: their holes in the back wall at the floor; 'roof': dropping from it), and the waves out of them:
// [his x to wake it, how many, from: 1 ahead, -1 behind, 0 both]
const LW_HEAPS = [7140, 7290, 7480, 7600, 7700, 7880, 7990, 8120, 8260, 8380, 8520, 8640];
const LW_WAVES = [[7120, 1, 1], [7300, 1, 1], [7430, 1, -1], [7560, 2, 1], [7700, 2, 0], [7820, 2, 0], [7950, 3, 1], [8080, 3, 0], [8240, 3, 0], [8340, 4, 0]];
const LW_THERM_LIFT = -0.32;                                      // how fast the warm air carries him up, gliding (her fall: CHUTE_VY)

const lwOn = L => L.cp >= LC_CP_WARREN || !!L.ch3;              // in chapter 3
const lwInVoid = () => P.x + 5 > LW_VOID.x0 && P.x + 5 < LW_VOID.x1;
const lwHolds = L => !!L.lwLoss || !!L.caught || !!L.lwFall;
const lwSpeed = L => {                                            // (PLAY_LC.speed: his sprint in the chase, easing off over the void's edge)
  if(!L.chase || !L.stingLost || L.reachOn) return 1; const x = P.x + 5; return 1 + (LW_SPRINT - 1) * Math.max(0, Math.min(1, 1 - (x - LW_VOID.x0) / 60)); };

function lwReset(L){
  L.ch3 = L.cp >= LC_CP_WARREN; L.stingLost = L.cp >= LC_CP_LOSS;
  L.lwLoss = null; L.caught = null; L.lwFall = null; L.dud = null;
  L.scut = []; L.wave = 0; L.threat = 0; L.thrown = []; L.fallers = []; lwGlimpsesReset(L); if(SND.lostCityThreat) SND.lostCityThreat(0);
  if(L.ch3){ L.air = null; LC.sting = !L.stingLost; LC.stingRest = 0; }                       // (dry: no bar; her sting never rests here)
  else { LC.sting = true; LC.stingRest = 0.5; }
  L.chase = L.cp === LC_CP_LOSS ? {front: LC_CP[LC_CP_LOSS].x - LW_CHASE.lead, t: 0} : null;
  if(L.stingLost) L.wave = LW_WAVES.length;                                                     // (past the swarm)
}
function lwStart(L){
  if(L.cp >= LC_CP_WARREN){ LS_DOORW.h = 0; if(L.cp < LC_CP_TERR) L.card = {t0: 40, b: 'THE WARREN'}; }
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
  if(L.lwLoss){ const t = L.lwLoss.t, T = LW_LOSS_T; return t < T.duds[0] ? 0.8 : t < T.brk ? 0 : 1; }
  if(L.chase) return P.x + 5 > LW_VOID.x0 ? 0 : 1;                                             // (off the edge: free; the drums go)
  const n = (L.scut || []).filter(S => (S.mode === 'rush' || S.mode === 'out') && S.x > camX - 20 && S.x < camX + VW + 20).length;
  return n ? Math.min(0.85, 0.45 + 0.1 * n) : 0;
}
function lwThreat(L){
  const w = lwThreatWant(L), k = L.threat || 0, Q = L.lwLoss, T = LW_LOSS_T;
  const dud = Q && Q.t >= T.duds[0] && Q.t < T.brk, brk = Q && Q.t >= T.brk;
  L.threat = dud ? 0 : brk ? 1 : w > k ? Math.min(w, k + 1 / 50) : Math.max(w, k - 1 / 200);   // (in over a second, out over three; cut dead at her first dud,
                                                                                                //  under them; all in at once as he breaks free)
  if(SND.lostCityThreat) SND.lostCityThreat(L.threat);
}
function lwTick(L){
  if(lwHolds(L)){ for(const Ls of STING.lashes) Ls.t++; STING.lashes = STING.lashes.filter(Ls => Ls.t < STING_LASH);   // (her last lashes play out through a held
    if(JELLY.sting > 0) JELLY.sting = Math.max(0, JELLY.sting - 1 / STING_BACK); }                                       //  moment: sting.js's tick doesn't run in one)
  if(L.lwLoss) lwLossTick(L);
  if(L.caught) lwCaughtTick(L);
  if(L.lwFall) lwFallTick(L);
  if(L.dud && ++L.dud.t >= 22) L.dud = null;
  lwThreat(L); lwGlimpsesTick(L);
  if(SND.lostCityGlide) SND.lostCityGlide(lwOn(L) && !L.reachOn && P.x + 5 > LW_VOID.x0);       // (from the mouth's edge on: the glide's music, no box)
  for(const S of L.scut || []) if(S.mode === 'stung' || S.mode === 'flee') lwScutMove(S);   // (they go on fleeing through a held moment)
  lwThrownTick(L); lwFallersTick(L);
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
  if(lwInVoid() && !P.grnd && P.runT > 0) P.runT--;                                             // (off the edge at a sprint: easing to her glide's pace)
  if(!L.lwFall && lwInVoid() && lcFeet() > LW_VOID.dark) lwFallStart(L);
  // down on the Terraces' first tier: chapter 4 (game/city-terraces.js)
  ltUpdate(L);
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

// ── THE LOSS (rebuilt, the owner's, 2026-12-15: make it obvious her sting's gone, swamp him for a beat, then a break
// for freedom): the last wave pours in behind him, three more along the roof; one leaps at his back; her lash goes out
// short and dull, no spark; it flinches and comes on. Twice more, each shorter: nothing. They pile on him, over each
// other and dropping from the roof, until he's under them; she darkens. The pile heaves; he bursts out of it, throwing
// them off, and runs ──
const LW_PILE = [[-6, -14], [5, -19], [-11, -3], [9, -5], [-1, -26], [-15, -12], [13, -15], [1, -7], [-8, -23], [7, -31], [-4, -36], [11, -27], [-13, -30]];
function lwLossStart(L){
  L.lwLoss = {t: 0, dir: P.dir}; P.vx = 0; P.runT = 0;
  for(const S of L.scut) if(S.mode === 'rush' || S.mode === 'out'){ S.mode = 'flee'; S.t = 0; }
  const px = P.x + 5; L.lossPack = [];
  for(let i = 0; i < 13; i++){ const roof = i >= 10;
    L.lossPack.push({x: roof ? px - 60 - (i - 10) * 26 : px - 60 - i * 13 - (i & 1) * 5, y: roof ? LW_GAL.roof : LW_FLOOR, roof, dir: 1, t: 0,
      seed: 100 + i * 13, leg: i * 3, mode: 'rush', ph: 'in', jt: i === 0 ? LW_LOSS_T.leap : roof ? 56 + (i - 10) * 14 : 48 + (i - 1) * 7, slot: LW_PILE[i], rot: 0}); }
  SND.sfx('rush', 0.8, -0.4, 0.6);
}
function lwLossTick(L){
  const Q = L.lwLoss, t = ++Q.t, T = LW_LOSS_T, px = P.x + 5; P.vx = 0;
  L.lossPack.forEach((S, i) => { S.leg++; S.t++;
    if(S.ph === 'in'){                                                                         // pouring in, along the floor or the roof, to just behind him
      const stop = px - 18 - i * 6; if(S.x < stop) S.x = Math.min(stop, S.x + 3); S.y = S.roof ? LW_GAL.roof : LW_FLOOR - lwHop(S);
      if(t >= S.jt){ S.ph = 'jump'; S.j = {x: S.x, y: S.y, t: 0, n: 8 + Math.round(Math.abs(px + S.slot[0] - S.x) / 10)}; S.roof = false; S.dir = S.slot[0] < 0 ? 1 : -1; } }
    else if(S.ph === 'jump'){ const J = S.j, u = ++J.t / J.n, tx = px + S.slot[0], ty = LW_FLOOR + S.slot[1];   // a leap (from the roof, a drop) onto him
      S.x = J.x + (tx - J.x) * u; S.y = J.y + (ty - J.y) * u - (J.y < ty - 20 ? 0 : Math.sin(Math.PI * u) * 12);
      if(J.t >= J.n){ S.ph = 'pile'; L.shake = Math.max(L.shake || 0, 4); SND.sfx('stomp', 1.6 + Math.random() * 0.4, kitPan(S.x), 0.25); } }
    else if(S.ph === 'pile'){ const heave = t > 98 ? Math.max(0, Math.sin((t - 98) * 0.45)) * 2 : 0;           // on him, writhing; then it heaves
      S.x = px + S.slot[0] + Math.sin(t * 0.3 + i) * 1.2; S.y = LW_FLOOR + S.slot[1] + Math.sin(t * 0.25 + i * 2) - heave; S.rot = Math.sin(t * 0.2 + i) * 0.25; }
    if(S.fl && t > T.duds[0] + 14) S.fl = 0; });
  T.duds.forEach((d, k) => { if(t === d) lwDud(L, k); });
  if(t > T.duds[0] && t < T.dark){ const near = T.duds.some(d => t >= d && t < d + 8); JELLY.dark = near ? ((t >> 1) & 1 ? 3 : 2) : 2; }   // (each dud: she gutters)
  if(t === T.dark){ JELLY.dark = 3; L.stingLost = true; LC.sting = false; SND.lostCity(3, 0.5); SND.sfx('heart', 0.7, 0, 0.6); }
  P.dir = t >= T.look[0] && t < T.look[1] ? -Q.dir : 1;                                        // he looks back at her, at them; then they're on him
  if(t === T.look[0] + 6) SND.sfx('heart', 0.7, 0, 0.45);
  if(t === 104 || t === 114) SND.sfx('stomp', 0.9, 0, 0.35);                                  // (he heaves)
  if(t === T.brk) lwBreakFree(L);
  if(t >= T.end){ L.lwLoss = null; L.chase = {front: px - 40, t: 0};                          // and he's away, at a sprint (his run already built)
    P.dir = 1; P.runDir = 1; P.runT = RUN_DELAY + RUN_RAMP; }
}
// he bursts out of them: thrown off back and up, tumbling; they land on their backs, right themselves, and come on as
// the swarm's front
function lwBreakFree(L){
  const px = P.x + 5; L.thrown = [];
  for(const S of L.lossPack){ const out = S.slot[0] / 15;
    L.thrown.push(Object.assign(S, {ph: 'thrown', vx: -1.2 - Math.random() * 3 + out * 1.2, vy: -2.5 - Math.random() * 3 + S.slot[1] * 0.04,
      spin: (Math.random() < 0.5 ? -1 : 1) * (0.15 + Math.random() * 0.2), t: 0, fl: 0})); }
  L.lossPack = []; L.shake = 12; lsCheckpoint(L, LC_CP_LOSS);
  SND.sfx('rush', 1.1, -0.3, 0.7); SND.sfx('stomp', 0.5, 0, 0.6); SND.sfx('snap', 1.2, -0.2, 0.5);
  burst(px, LW_FLOOR - 12, '#6a6670', 10); burst(px, LW_FLOOR - 4, '#3a3640', 8);
}
function lwThrownTick(L){
  if(!L.thrown || !L.thrown.length) return;
  const f = L.chase ? L.chase.front : null;
  for(const S of L.thrown){ S.t++; S.leg++;
    if(S.ph === 'thrown'){ S.vy += 0.32; S.x += S.vx; S.y += S.vy; S.rot = (S.rot || 0) + S.spin;
      if(S.y >= LW_FLOOR && S.vy > 0){ S.y = LW_FLOOR; S.ph = 'down'; S.t = 0; S.rot = 0; S.mode = 'stung'; } }      // (down, legs curled)
    else if(S.ph === 'down'){ if(S.t > 8 + (S.seed % 9)){ S.ph = 'on'; S.mode = 'rush'; S.dir = 1; S.t = 0; } }      // righted
    else if(S.ph === 'on'){ const cap = f != null ? f - 2 - (S.seed % 23) : S.x + 3; S.x = Math.min(cap, S.x + 3); S.y = lwFloorAt(S.x) - lwHop(S); S.dir = 1; } }   // into the swarm
  L.thrown = L.thrown.filter(S => !(S.ph === 'on' && S.t > 90));
}
// her dud: three tentacles out, dull, no spark, no crackle; each shorter than the last (k: 0, 1, 2), a grey puff where
// they give out
function lwDud(L, k = 0){
  const S = L.lossPack.filter(S => S.ph === 'jump' || S.ph === 'in').sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0] || L.lossPack[0];
  L.dud = {x: S.x, y: S.y - 3, t: 0, k: [1, 0.55, 0.25][k] || 0.25}; if(k === 0) S.fl = 1;    // (the first: it flinches, a beat; then nothing)
  SND.sfx('sting', 0.62 - k * 0.1, kitPan(S.x), 0.42 - k * 0.1); SND.sfx('flick', 0.45 - k * 0.08, kitPan(S.x), 0.35 - k * 0.1);   // (her sting's sound, low and weak)
  const from = stingFrom(); burst(from.x + (S.x - from.x) * L.dud.k, S.y - 3, '#5a6068', 3);
}

// ── THE CHASE: the swarm's front, coming on at its pace (ramped up as it gathers), over everything, flat out to the
// void's edge. Caught: under them, black, back to the loss's checkpoint. Off the edge he's free: they can't stop, and the
// first of them pour over it after him, tumbling into the void; the rest teeter at the lip, then go ──
function lwChaseTick(L){
  const C = L.chase; C.t++;
  const edge = LW_VOID.x0 - 3, gone = P.x + 5 > LW_VOID.x0;
  if(C.back){ C.front -= 1.6; if(C.front < camX - 80 || C.front < LW_LOSS) L.chase = null; return; }   // (they've given up: back into the dark)
  const k = Math.min(1, C.t / LW_CHASE.gather);
  const u = Math.max(0, Math.min(1, (C.front - LW_LOSS) / (LW_VOID.x0 - LW_LOSS)));
  C.front = Math.min(edge, C.front + (LW_CHASE.v + (LW_CHASE.v1 - LW_CHASE.v) * u) * k);
  if((C.t & 15) === 0) SND.sfx('scrap', 1.3 + Math.random() * 0.4, kitPan(C.front), 0.35);
  if(C.front >= edge && !C.edge){ C.edge = C.t; if(gone) lwTopple(L); }
  if(C.edge && C.t - C.edge > 150 && gone) C.back = true;
  if(!L.caught && !gone && C.front >= P.x + 2) lwCaughtStart(L);
}
// over the edge, as lemmings go: the front ones can't stop, the ones behind pushing; they tumble away into the void
function lwTopple(L){
  L.fallers = [];
  for(let i = 0; i < LW_TOPPLE.n; i++) L.fallers.push({x: LW_VOID.x0 - 6 - i * 5, y: LW_FLOOR, dir: 1, mode: 'rush', seed: 200 + i * 17, leg: i * 5,
    t: -i * LW_TOPPLE.every - (i > 3 ? 10 : 0), vx: 1.1 + Math.random() * 0.9, vy: 0, rot: 0, spin: 0.08 + Math.random() * 0.14, ph: 'edge'});
  SND.sfx('scrap', 1.7, 0.4, 0.5);
}
function lwFallersTick(L){
  if(!L.fallers || !L.fallers.length) return;
  for(const S of L.fallers){ S.t++; S.leg += 2; if(S.t < 0) continue;
    if(S.ph === 'edge'){ S.x += S.vx; S.y = LW_FLOOR - lwHop(S);
      if(S.x > LW_VOID.x0 + 2){ S.ph = 'fall'; S.vy = -0.6 - Math.random() * 0.8; if(S.seed % 3 === 0) SND.sfx('pinch', 1.6 + Math.random() * 0.6, kitPan(S.x), 0.22); } }
    else { S.vy = Math.min(5, S.vy + 0.22); S.x += S.vx * 0.6; S.y += S.vy; S.rot += S.spin; } }
  L.fallers = L.fallers.filter(S => S.y < Math.max(camY + VH + 60, LW_FLOOR + 40));
}
function lwCaughtStart(L){ L.caught = {t: 0}; P.vx = 0; SND.sfx('rush', 0.7, 0, 0.8); SND.sfx('stomp', 0.6, 0, 0.4); }
function lwCaughtTick(L){
  const Q = L.caught, t = ++Q.t; P.vx = 0;
  if(t === LW_CAUGHT.black){ L.cp = LC_CP_LOSS; lcToCheckpoint(L); }
  if(t >= LW_CAUGHT.end) L.caught = null;
}
// lost in the void (fallen below its warm air): black, and back on its mouth's ledge
function lwToMouth(){ const L = LEVEL; if(L && L.chase){ L.chase = null; L.fallers = []; L.thrown = []; }
  if(L && L.noChute){ const C = LC_CP[LC_CP_TERR];                 // chapter 4 (her chute spent): back on the Terraces' top tier, where
    P.x = C.x; P.y = C.y - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.fold = 0; P.leaveB = C.y; P.apexY = P.y; P.dir = 1; return; }   // he landed (the mouth: stranded)
  P.x = LW_MOUTH.x0 + 10; P.y = LW_FLOOR - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.fold = 0; P.leaveB = LW_FLOOR; P.apexY = P.y; P.dir = 1; }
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
const LW_WAY = [{x: LW_HALL.x1, y: LW_FLOOR - 24}, {x: LW_LOSS + 20, y: LW_FLOOR - 24}, {x: LW_MOUTH.x1 - 10, y: LW_FLOOR - 24}];
const lwProgress = L => ltOn(L) ? ltProgress(L) : 20000 + P.x + 5;
function lwGuide(L){
  if(ltOn(L)) return ltGuide(L);                                                               // chapter 4's (game/city-terraces.js)
  const x = P.x + 5;
  if(lwInVoid() && !P.grnd) return null;                                                       // (gliding: the view's his)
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
    const tt = lwTeeter(L, x, i), rot = tt ? 0.25 + 0.2 * Math.sin(frame * 0.35 + i * 2) : 0;      // (at the lip: leaning out over it, rocking)
    out.push({x, y, dir: C.back ? -1 : 1, roof, mode: 'rush', leg: frame * (tt ? 2 : 1) + i * 3, t: 99, seed: i * 7, k: 0.75 + 0.25 * (1 - i / n), i, rot});
  }
  return out;
}
function lwDrawSwarm(L){
  const C = L.chase; if(!C || !(C.front > camX - 40)) return;
  for(const S of lwSwarmMembers(L)) lwRot(S, () => lwDrawScut(S, S.k));
}
const lwFloorAt = x => x > LW_PIT.x0 && x < LW_PIT.x1 ? LW_FLOOR : LW_FLOOR - (LW_RUBBLE.find(([rx, h, w]) => x >= rx && x < rx + w) || [0, 0])[1];
const lwRoofAt = x => { for(const R of [LW_PASS, LW_HALL, LW_GAL, LW_RUN]) if(x >= R.x0 && x < R.x1) return R.roof; return 3640; };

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
  if(L.lwLoss) for(const S of L.lossPack) if(S.ph === 'in') lwDrawScut(S);
  if(L.chase && !L.lwLoss) lwDrawSwarm(L);
  for(const S of L.thrown || []) lwRot(S, () => lwDrawScut(S));
  for(const S of L.fallers || []) if(S.t >= 0) lwRot(S, () => lwDrawScut(S));
}
// (a tumbling one: turned about its middle)
function lwRot(S, fn){ if(!S.rot){ fn(); return; } const cx = Math.round(S.x), cy = Math.round(S.y) - 6;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(S.rot); ctx.translate(-cx, -cy); fn(); ctx.restore(); }
function drawLWFront(L){
  if(L.lwLoss) for(const S of L.lossPack) if(S.ph !== 'in') lwRot(S, () => lwDrawScut(S));     // on him: over him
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
// nest; their lamps dead. The gallery: tall alcoves, a run of pilasters. The run: flat out to the void's edge
const LW_WALL = [[LW_X0, '#0d161d'], [7200, '#141c22'], [8200, '#232b31'], [8760, '#30383e'], [9480, '#40464b'], [LW_MOUTH.x0, '#4a4f54']];
function lwPaintBack(g){
  const room = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, 0, x1, 0);              // (paler east: the streets' blue-black to their pale stone)
    for(const [x, c] of LW_WALL) q.addColorStop(Math.max(0, Math.min(1, (x - x0) / (x1 - x0))), c); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const v = g.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, 'rgba(0,0,0,0.25)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = v; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for(let x = lcBakeFrom(x0, 3); x < Math.min(x1, LC_BAKE.x1); x += 3) for(let y = y0; y < y1; y += 3){ const n = lcNoise(x, y, 26); if(n > 0.64){ g.fillStyle = `rgba(30,34,40,${((n - 0.64) * 0.8).toFixed(2)})`; g.fillRect(x, y, 3, 3); } } };
  room(LW_X0, 3640, LW_MOUTH.x0, LC_H);
  // scored: claw-marks in threes, down the walls
  for(let x = lcBakeFrom(LW_X0 + 40, 37); x < Math.min(LW_MOUTH.x0 - 30, LC_BAKE.x1); x += 37){ if(hash2(x, 5) > 0.45) continue;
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
}
function lwPaintThings(g){
  const S = MAKERS_PALE, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // their lamps, still lit along the hall and the run (their machines still turning); two broken
  for(const x of [7020, 7350, 7840, 8150, 8700, 9120, 9330, 9560]) lcPylon(g, x, LW_FLOOR, 22 + Math.round(hash2(x, 9) * 16), x === 7840 || x === 9120);
  // the run's end: a pale lip round its opening onto the void
  R(LW_RUN.x1 - 2, LW_RUN.roof - 3, 4, 3, S.lit); R(LW_RUN.x1 - 1, LW_RUN.roof, 2, 8, S.face);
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
  box(LW_MOUTH.x0, 3640, 11400, LC_H, 'rgb(228,228,236)');                                    // (on, the Terraces' own: game/city-terraces.js)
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
  if(L.lwLoss) L.lossPack.forEach((S, i) => lwRot(S, () => lwScutGlow(S, S.fl ? 1 : 0.8, i)));
  (L.thrown || []).forEach((S, i) => lwRot(S, () => lwScutGlow(S, 0.8, i)));
  (L.fallers || []).forEach((S, i) => { if(S.t >= 0) lwRot(S, () => lwScutGlow(S, 0.85, i + 20)); });
  for(const S of lwSwarmMembers(L)) lwRot(S, () => lwScutGlow(S, 0.95 - 0.5 * S.i / 34, S.i));
  const D = L.dud; if(D) lwDrawDud(D);
}
// her dud (the owner's: make it obvious): her tentacles whip out in her own colour, as a sting does, so it reads as one
// coming; and at their tips, nothing: no white heat, no crackle, one dull spark; they go grey and droop, sagging, and draw
// back. The first reaches it (and it flinches, then comes on); the second gets half way; the third barely leaves her
function lwDrawDud(D){
  const from = stingFrom(), k = D.k || 1, t = D.t, out = t < 6 ? ease(t / 6) : t < 12 ? 1 : Math.max(0, 1 - (t - 12) / 10);
  const sag = t < 6 ? 0 : Math.min(1, (t - 6) / 8), grey = sag > 0.3;
  for(let j = 0; j < 3; j++){
    const ex = from.x + (D.x - from.x) * k * out, ey = from.y + (D.y + (j - 1) * 5 - from.y) * k * out; let x0 = from.x, y0 = from.y; const n = 12;
    for(let i = 1; i <= n; i++){ const v = i / n, wave = Math.sin(v * 8 - t * 0.7 + j * 2) * 2.5 * (1 - v) * (1 - sag);
      const x = from.x + (ex - from.x) * v, y = from.y + (ey - from.y) * v + wave - Math.sin(v * Math.PI) * (3 + j * 2) * out * (1 - sag) + v * v * sag * (8 + j * 3);   // (limp: hanging)
      line(x0, y0, x, y, grey ? (i > n - 3 ? '#9aa0a6' : JELLY_GREY[1]) : (i > n - 3 ? JELLY_COL[0] : JELLY_COL[1])); x0 = x; y0 = y; } }
  if(t >= 5 && t < 9){ const tx = from.x + (D.x - from.x) * k, ty = from.y + (D.y - from.y) * k; plot(Math.round(tx), Math.round(ty), '#c4c8cc');   // one dull spark
    lcBloom(tx, ty, 5, 0.1 * k, [150, 160, 165]); }
}

// at the lip, the ones that stopped: the front few teetering, leaning out over it
const lwTeeter = (L, x, i) => !!(L.chase && L.chase.edge && !L.chase.back && x > LW_VOID.x0 - 16 && i < 4);
