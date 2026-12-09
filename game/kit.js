// ═══ The kit: parts any HOMEBOUND 2 level can use ═══
// Drawn out of the landing so the levels after it are mostly a list of where things go. Each part keeps its own
// state; a level makes its parts once (when its file loads), resets them in its play.start(), and calls their
// update and draw from its play hooks. The landing (game/landing.js) is the worked example.
//
//   building     kitSolid, kitPillar (rock standing on the sea floor: L.bed)
//   water        newShoal / updateShoal / drawShoal (fish that push him back; L.water, L.bed); drawWeed (hides)
//   sound        kitPan, kitNear (where a thing is, for panning and fading), kitSteps (footsteps by ground),
//                kitLap (water lapping at stone)
//   puzzle       newSeal: standing stones Jelly touches, in order, to open a seal (game/creature.js can show it)
//                newSeesaw: two gates linked, every stone flips them (whenever one opens, the other shuts)
//   bonus        newBonusDoor: the sealed door every area has, for after the story (all her powers)
//
// A level sets L.water (the surface) and L.bed (the sea floor) if it has water.

const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

// ── building ──
const kitSolid = (x, y, w, h, mat) => { solid(x, y, w, h); LEVEL.solids[LEVEL.solids.length - 1].mat = mat; };
const kitPillar = (x, top, w, mat) => kitSolid(x, top, w, LEVEL.bed - top + 2, mat || 'stone');

// ── sound: where a thing is, as a pan (-1 left of the view, 1 right), and how loud (fading off screen) ──
const kitPan = x => Math.max(-1, Math.min(1, ((x - camX) / VW) * 2 - 1));
const kitNear = x => { const d = Math.max(0, camX - x, x - (camX + VW)); return Math.max(0, 1 - d / 320); };
// footsteps by what's underfoot: sand (mat 'dune' or 'sand'), stone (anything else), or a slosh in the water.
// S: {d} kept by the level (reset it to {d: 6}); quiet: no steps (a held scene)
function kitSteps(S, quiet){
  if(!P.grnd || Math.abs(P.vx) < 0.3 || quiet){ S.d = 6; return; }
  const wet = LEVEL.water !== undefined && P.y + P.h > LEVEL.water + 2;
  S.d += Math.abs(P.vx); if(S.d < (wet ? 16 : P.crouch ? 13 : 10)) return; S.d = 0;
  if(wet){ SND.sfx('wade', 0, kitPan(P.x + 5) * 0.4); return; }
  const g = LEVEL.colliders.find(c => Math.abs(c.y - (P.y + P.h)) < 1.5 && P.x + P.w > c.x && P.x < c.x + c.w);
  const soft = g && (g.mat === 'dune' || g.mat === 'sand');
  SND.sfx(soft ? 'sand' : 'stone', 0, kitPan(P.x + 5) * 0.4, P.crouch ? 0.6 : 1);
}
// water lapping at stone: xs, the edges of rock standing in the water. Louder the nearer he is, from its side
function kitLap(xs){
  if(frame % 10) return; let v = 0, pan = 0; const x = P.x + 5;
  for(const ex of xs){ const k = Math.max(0, 1 - Math.abs(ex - x) / 200) ** 2; if(k > v){ v = k; pan = (ex - x) / 160; } }
  SND.lap(v, pan);
}

// ── shoals: small bright fish that crowd him in the water and push him back (DESIGN.md: drawn to her glow) ──
// rest: frames after a shove before they come again (40 is relentless: wading never gets past)
const FISH_COLS = ['#ff8a3a', '#ffd84a', '#ff6ab0', '#6affc8', '#ffb86a'];
function newShoal(x0, x1, n, seed, rest = 110){
  const R = rng(seed), fish = [];
  for(let i = 0; i < n; i++) fish.push({x: x0 + R() * 30, y: LEVEL.water + 4 + R() * 6, ox: (R() - 0.5) * 22, oy: (R() - 0.5) * 6, ph: R() * 6, col: FISH_COLS[i % FISH_COLS.length], vx: 0, vy: 0});
  return {x0, x1, cx: (x0 + x1) / 2, dir: 1, chase: false, cool: 0, rest, fish};
}
function updateShoal(S){
  const W = LEVEL.water, Bd = LEVEL.bed;
  const inWater = P.y + P.h > W + 2, near = Math.abs(P.x + 5 - S.cx) < 64;
  const ahead = S.cx > P.x + 5 - 6;                          // they only come at him from in front (his right): once
                                                             // he's past them, they let him go
  S.chase = S.cool <= 0 && inWater && near && ahead && !isHidden() && P.x + 5 > S.x0 - 20 && P.x + 5 < S.x1 + 20;
  if(S.cool > 0) S.cool--;
  if(S.chase) S.cx += Math.sign(P.x + 5 - S.cx) * 1.5;
  else { S.cx += S.dir * 0.6; if(S.cx > S.x1){ S.cx = S.x1; S.dir = -1; } if(S.cx < S.x0){ S.cx = S.x0; S.dir = 1; } }
  const ty = S.chase ? Math.min(Bd - 3, Math.max(W + 3, P.y + P.h - 8)) : W + 6;
  let touched = false;
  for(const f of S.fish){
    const tx = S.cx + f.ox + Math.sin(frame * 0.05 + f.ph) * 6, tyy = ty + f.oy + Math.sin(frame * 0.09 + f.ph) * 1.5;
    f.vx += (tx - f.x) * 0.02; f.vy += (tyy - f.y) * 0.03; f.vx *= 0.9; f.vy *= 0.85;
    f.x += f.vx; f.y = Math.max(W + 2, Math.min(Bd - 2, f.y + f.vy));
    if(ov(P.x, P.y, P.w, P.h, f.x - 2, f.y - 1, 4, 3)) touched = true;
  }
  if(touched && S.chase && P.push <= 0){                     // a buzzing shove back along the way he came
    P.push = 26; P.pushV = -2.2; S.cool = S.rest; S.dir = 1; SND.sfx('drop');
    for(const f of S.fish) f.vx += (Math.random() - 0.5) * 4;
  }
}
function drawShoal(S){
  for(const f of S.fish){
    const x = Math.round(f.x), y = Math.round(f.y), d = f.vx >= 0 ? 1 : -1;
    ctx.fillStyle = f.col; ctx.fillRect(x - 2, y - 1, 4, 3);
    ctx.fillRect(x - 3 * d, y - ((frame >> 3) & 1), 1, 2);                                     // tail
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x + d, y - 1, 1, 1);                               // eye
  }
}

// weed: drawn in front of him, so crouching inside it hides him from view as well (list them in L.hides)
function drawWeed(h){
  for(let i = 0; i < 13; i++){
    const bx = h.x + 1 + i * 1.9, tall = h.h - 2 - ((i * 7) % 9), sway = Math.sin(frame * 0.04 + i * 0.8 + h.x) * 2;
    for(let k = 0; k < tall; k++){
      const u = k / tall, x = Math.round(bx + sway * u * u), y = h.y + h.h - k;
      plot(x, y, k > tall - 3 ? '#9aea6a' : (i & 1 ? '#3a9a4a' : '#2a7a3a'));
    }
  }
}

// ── the seal puzzle: standing stones carved with her shape, and a seal they open ──
// Stop anywhere on the ledge a stone stands on and Jelly reaches out from his back and touches it: it lights.
// The next in order stays lit; any other flickers and puts out the ones already lit. All lit, the seal slides
// away to the right. newSeal(L, {stones: [{x, y}…] in order, seal: {x, y, w, h}, onSolved(), onWrong()}) adds
// the seal to L's solids and returns the puzzle Z (its state: Z.lit, Z.solved, Z.open…). A show (the creature,
// game/creature.js) can light stones for a while (Z.showLit, dimmed by Z.showDim) and hold the seal open
// (Z.showOpen) without touching his progress.
const REACH_WAIT = 18, REACH_GROW = 18;              // frames standing still before she reaches; frames her reach takes
function newSeal(L, cfg){
  const S = cfg.seal, Z = {cfg, stones: cfg.stones.map(s => ({...s})), seal: {x: S.x, y: S.y, w: S.w, h: S.h, t: 'g', mat: 'door'}, x0: S.x, w0: S.w};
  L.solids.push(Z.seal); sealReset(Z); return Z;
}
function sealReset(Z){
  Object.assign(Z, {lit: 0, showLit: 0, showDim: null, showOpen: 0, fade: 0, outs: [], reach: {i: -1, t: 0}, solved: false, open: 0});
  Z.seal.x = Z.x0; Z.seal.w = Z.w0;
}
const stoneGround = st => LEVEL.colliders.find(c => Math.abs(c.y - st.y) < 1 && st.x >= c.x && st.x < c.x + c.w);
function stoneBeside(Z){
  if(!P.grnd || P.chute || P.fold > 0 || JELLY.away || Math.abs(P.vx) > 0.05 || visMoveKey()) return -1;
  return Z.stones.findIndex(st => { if(Math.abs(P.y + P.h - st.y) >= 2) return false;
    if(Z.near) return Math.abs(P.x + P.w / 2 - st.x) < Z.near;   // right beside it (a seesaw's stones stand on wide ground)
    const g = st.ground || (st.ground = stoneGround(st));
    return P.x + P.w > g.x + 1 && P.x < g.x + g.w - 1; });
}
function stoneBurst(Z, i){ const st = Z.stones[i]; for(let k = 0; k < 6; k++) burst(st.x - 2 + Math.random() * 4, st.y - 6, k & 1 ? JELLY_COL[0] : JELLY_COL[1], 1); }
function updateStones(Z){
  const n = Z.stones.length;
  if(Z.solved){ if(Z.open < 1) Z.open = Math.min(1, Z.open + 1 / 40); }
  if(Z.fade > 0) Z.fade--;
  const R = Z.reach, i = Z.solved && R.t === 0 ? -1 : stoneBeside(Z);
  if(i < 0 || i !== R.i || Z.lit > i && R.t === 0){ R.i = i >= 0 && Z.lit <= i ? i : -1; R.t = 0; return; }
  R.t++;
  if(R.t !== REACH_WAIT + REACH_GROW || Z.solved) return;   // her tentacle touches it
  if(i === Z.lit){ Z.lit++; stoneBurst(Z, i); SND.sfx('chime', 1 + i * 0.26); GUIDE.still = 0;
    if(Z.lit === n){ Z.solved = true; SND.sfx('grind', 1.15); if(Z.cfg.onSolved) Z.cfg.onSolved(); } }
  else { Z.outs = [...Array(Z.lit).keys(), i]; Z.lit = 0; Z.fade = 40; SND.sfx('drop', 0.6); if(Z.cfg.onWrong) Z.cfg.onWrong(); }
}
function updateSeal(Z){                              // how far open: his doing, or the show's; it never shuts on him
  const S = Z.seal; let o = Math.max(Z.open, Z.showOpen);
  if(o < 1 - S.w / Z.w0 - 0.001 && ov(P.x, P.y, P.w, P.h, Z.x0, S.y, Z.w0, S.h)) o = 1 - S.w / Z.w0;
  S.x = Z.x0 + Z.w0 * o; S.w = Z.w0 * (1 - o);
}
function drawReach(Z){                               // her tentacle, out to the stone and back
  const R = Z.reach; if(R.i < 0 || R.t <= REACH_WAIT) return;
  const t = R.t - REACH_WAIT, k = t < REACH_GROW ? t / REACH_GROW : Math.max(0, 1 - (t - REACH_GROW - 10) / 14);
  if(k > 0){ const st = Z.stones[R.i]; drawTentacle(st.x, st.y - 6, k, 18); }   // up and over, onto its carving
}
const STONE_ROWS = ['..ddd..', '.drrrd.', 'drrrrrd', 'drrrrrd', 'drrrrrd', 'drrrrrd', 'drrrrrd', 'ddrrrdd', 'ddddddd'];
const STONE_GLYPH = [[3, 2], [2, 3], [4, 3], [3, 4], [2, 5], [4, 5], [3, 6]];   // a carved bell over three strands: her shape
function drawStones(Z){
  Z.stones.forEach((st, i) => {
    const x0 = st.x - 3, y0 = st.y - 9;
    STONE_ROWS.forEach((r, j) => { for(let k = 0; k < 7; k++){ const c = r[k]; if(c === '.') continue;
      ctx.fillStyle = c === 'd' ? '#3a3a44' : (k < 3 ? '#7a7684' : '#5e5a68'); ctx.fillRect(x0 + k, y0 + j, 1, 1); } });
    let on = Z.lit > i || Z.showLit > i ? 1 : 0;
    if(!on && Z.fade > 0 && Z.outs.includes(i)) on = (Z.fade >> 2) & 1 ? Z.fade / 40 : 0;   // going out, flickering
    if(Z.showLit > i && Z.showDim !== null) on = Z.showDim;
    ctx.fillStyle = on > 0.5 ? JELLY_COL[0] : on > 0 ? JELLY_COL[2] : '#4a5058';
    for(const [gx, gy] of STONE_GLYPH) ctx.fillRect(x0 + gx, y0 + gy, 1, 1);
    if(on > 0) visGlow(st.x, st.y - 5, 10, (0.3 + 0.08 * Math.sin(frame * 0.12)) * on, JELLY_COL[1]);
  });
}
function drawSeal(Z){                                // carved stone, sliding into the rock on its right; a socket per stone
  const S = Z.seal; if(S.w <= 0.5) return;
  const x1 = Z.x0 + Z.w0, x0 = Math.round(S.x), w = x1 - x0;
  ctx.fillStyle = '#4a4652'; ctx.fillRect(x0, S.y, w, S.h);
  ctx.fillStyle = '#6a6674'; ctx.fillRect(x0, S.y, w, 1); ctx.fillStyle = '#2e2c36'; ctx.fillRect(x0, S.y + S.h - 1, w, 1);
  for(let i = 0; i < Z.stones.length; i++){ const lx = x0 + 3 + i * 6; if(lx + 3 > x1) break;
    const on = Z.lit > i || Z.showLit > i; ctx.fillStyle = on ? JELLY_COL[0] : '#26242c'; ctx.fillRect(lx, S.y + Math.floor(S.h / 2) - 1, 3, 2); }
}

// ── the bonus door: carved, sealed, one sign on it for each power it needs ──
// DESIGN.md section 10: every area holds a place only Jelly restored, with every power, can open, after the
// story. It's in plain sight. In the story it answers "not yet": stop beside it and she reaches out, its signs light
// one by one, flicker and die, and she draws back (once each time he comes to it). The way it opens, and what's
// behind it, come with the bonus areas.
//   newBonusDoor({x, y, w, h, needs: ['chute', 'sting', 'breath', 'swing', 'climb']}): x, y its top left
const POWER_SIGNS = {
  chute:  ['.###.', '#####', '#.#.#', '#.#.#', '.....'],   // her bell
  sting:  ['#.#.#', '.###.', '#####', '.###.', '#.#.#'],   // stinging cells
  breath: ['.###.', '#...#', '#.#.#', '#...#', '.###.'],   // a bubble
  swing:  ['.###.', '#...#', '....#', '...#.', '..#..'],   // a tentacle, thrown
  climb:  ['#...#', '#####', '#...#', '#####', '#...#'],   // a wall's rungs
};
const BONUS_REACH = 18, BONUS_STEP = 9;
function newBonusDoor(o){ const D = {w: 20, h: 30, ...o}; bonusReset(D); return D; }
function bonusReset(D){ D.t = 0; D.done = false; }
const bonusFail = D => BONUS_REACH + D.needs.length * BONUS_STEP + 12;   // when the signs give out
function updateBonusDoor(D){
  const near = P.grnd && P.x + P.w > D.x - 16 && P.x < D.x + D.w + 16 && !JELLY.away;   // beside it
  const still = near && Math.abs(P.vx) < 0.05;                                          // and stopped, as at the stones
  if(D.t === 0){ if(still && !D.done) D.t = 1; else if(!near) D.done = false; return; }
  const t = ++D.t, f = bonusFail(D), cx = D.x + D.w / 2;
  const i = (t - BONUS_REACH) / BONUS_STEP;
  if(t >= BONUS_REACH && Number.isInteger(i) && i < D.needs.length) SND.sfx('glint', 0.7 + i * 0.12, kitPan(cx) * 0.5, 0.8);
  if(t === f) SND.sfx('hum', 0.45, kitPan(cx) * 0.5, 0.6, 0.5);              // a low note that dies: not yet
  if(t > f + 40){ D.t = 0; D.done = true; }
}
// how lit sign i is: on in turn, then flickering out together
function bonusSign(D, i){
  const t = D.t, f = bonusFail(D); if(t < BONUS_REACH + i * BONUS_STEP) return 0;
  if(t < f) return 1;
  const k = 1 - (t - f) / 18; return k > 0 && ((t >> 1) & 1) ? k : 0;
}
function drawBonusDoor(D){
  const {x, y, w, h} = D, cx = x + w / 2, pulse = 0.5 + 0.5 * Math.sin(frame * 0.05);
  visGlow(cx, y + h - 4, 26, 0.10 + 0.06 * pulse, JELLY_COL[1]);              // light seeping out, seen from far off
  ctx.fillStyle = '#2a2830'; ctx.fillRect(x - 1, y - 1, w + 2, h + 1);
  ctx.fillStyle = '#4a4652'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#5c5866'; ctx.fillRect(x, y, 1, h); ctx.fillRect(x, y, w, 1);
  ctx.fillStyle = '#34323c'; ctx.fillRect(x + w / 2, y + 1, 1, h - 1);          // where its halves meet
  ctx.fillStyle = `rgba(120,255,220,${(0.25 + 0.3 * pulse).toFixed(2)})`;       // the seam, glowing from within
  ctx.fillRect(x + w / 2, y + h - 10 - Math.round(pulse * 4), 1, 10 + Math.round(pulse * 4));
  const n = D.needs.length, top = Math.ceil(n / 2);
  D.needs.forEach((p, i) => {
    const row = i < top ? 0 : 1, inRow = row ? n - top : top, col = row ? i - top : i;
    const sx = Math.round(cx - (inRow * 6 - 1) / 2) + col * 6, sy = y + 4 + row * 8, on = bonusSign(D, i);
    ctx.fillStyle = on > 0.5 ? JELLY_COL[0] : on > 0 ? JELLY_COL[2] : '#2e2c36';
    POWER_SIGNS[p].forEach((r, j) => { for(let k = 0; k < 5; k++) if(r[k] === '#') ctx.fillRect(sx + k, sy + j, 1, 1); });
    if(on > 0) visGlow(sx + 2, sy + 2, 7, 0.35 * on, JELLY_COL[1]);
  });
}
function drawBonusReach(D){                          // her tentacle: out to it, a pause, and back, slowly
  if(D.t <= 0) return; const t = D.t, f = bonusFail(D);
  const k = t < BONUS_REACH ? t / BONUS_REACH : t < f ? 1 : Math.max(0, 1 - (t - f) / 26);
  if(k > 0) drawTentacle(D.x + D.w / 2, D.y + 10, k, 6);
}

// ── the seesaw: two gates, linked; whenever one opens, the other shuts. Every stone flips them both ──
// A logic puzzle, not a sequence: nothing to remember, a rule to work out by watching (DESIGN.md, the Shallows'
// level 2). The gates and stones carry the same sign, a circle half lit, so the link can be read: the open
// gate's half is the bright one. Stop beside a stone and Jelly reaches out and touches it, as at the landing's
// stones; once each time he comes to it. A gate never shuts on him: it waits until he's clear.
//   const Z = newSeesaw(L, {gates: [{x, y, w, h}, {x, y, w, h}], stones: [{x, y}…], open: 1})
//   gates slide down into their foot to open; open: which gate starts open (0 or 1); stones: x their middle,
//   y the ground they stand on (he must stop within near, default 16px, of one). seesawReset(Z) in play.start; updateSeesaw(Z) in play.update;
//   drawSeesaw(Z) in play.drawWorld, drawReach(Z) in play.drawWorldFront. Z.wait = n holds the gates n frames
//   (set it in cfg.onFlip while a camera goes to show one)
function newSeesaw(L, cfg){
  const Z = {cfg, near: cfg.near || 16, stones: cfg.stones.map(s => ({...s})),
    gates: cfg.gates.map(g => ({...g, solid: {x: g.x, y: g.y, w: g.w, h: g.h, t: 'g', mat: 'door'}, k: 0}))};
  Z.gates.forEach(g => L.solids.push(g.solid)); seesawReset(Z); return Z;
}
function seesawReset(Z){
  Z.open = Z.cfg.open || 0; Z.reach = {i: -1, t: 0}; Z.flips = 0; Z.flash = 0; Z.frozen = false; Z.wait = 0;
  Z.gates.forEach((g, i) => { g.k = i === Z.open ? 1 : 0; seesawPlace(g); });
}
function seesawPlace(g){ const o = Math.round(g.h * g.k); g.solid.y = g.y + o; g.solid.h = g.h - o; }
function updateSeesaw(Z){
  if(Z.frozen) return;                                           // (held as set, for tests/reach.js)
  const R = Z.reach, i = stoneBeside(Z);
  if(i !== R.i){ R.i = i; R.t = 0; } else if(i >= 0) R.t++;
  if(i >= 0 && R.t === REACH_WAIT + REACH_GROW){                 // her tentacle touches it: flip
    Z.open = 1 - Z.open; Z.flips++; Z.flash = 90; stoneBurst(Z, i); GUIDE.still = 0;
    SND.sfx('chime', 0.9 + Z.open * 0.2); SND.sfx('grind', 1.3, 0, 0.7);
    if(Z.cfg.onFlip) Z.cfg.onFlip(Z.open);
  }
  seesawGates(Z);
}
function seesawGates(Z){                             // the gates moving (a level can run this alone, in a held moment)
  if(Z.flash > 0) Z.flash--;
  if(Z.wait > 0){ Z.wait--; return; }                // held (a level's camera on its way to show one move)
  Z.gates.forEach((g, gi) => {
    const want = gi === Z.open ? 1 : 0;
    if(want > g.k) g.k = Math.min(1, g.k + 1 / 48);
    else if(want < g.k && !ov(P.x, P.y, P.w, P.h, g.x, g.y, g.w, g.h)) g.k = Math.max(0, g.k - 1 / 48);   // never onto him
    seesawPlace(g);
  });
}
// the sign: a circle, its left half lit for gate 0, right for gate 1 (on a stone: the half that's open now)
function drawSeesawSign(cx, cy, half, dim){
  const rows = ['.###.', '#####', '#####', '#####', '.###.'];
  rows.forEach((r, j) => { for(let k = 0; k < 5; k++){ if(r[k] !== '#') continue;
    const lit = half === 0 ? k < 2 : half === 1 ? k > 2 : half === 2;   // (2: all of it, flashing)
    ctx.fillStyle = lit ? (dim ? JELLY_COL[2] : JELLY_COL[0]) : '#2e2c36'; ctx.fillRect(cx - 2 + k, cy - 2 + j, 1, 1); } });
}
function drawSeesaw(Z){
  Z.gates.forEach((g, gi) => {
    const S = g.solid; if(S.h <= 0.5) return;
    ctx.fillStyle = '#4a4652'; ctx.fillRect(S.x, S.y, S.w, S.h);
    ctx.fillStyle = '#6a6674'; ctx.fillRect(S.x, S.y, 1, S.h); ctx.fillRect(S.x, S.y, S.w, 1);
    ctx.fillStyle = '#2e2c36'; ctx.fillRect(S.x + S.w - 1, S.y, 1, S.h);
    for(let y = S.y + 10; y < S.y + S.h - 2; y += 10){ ctx.fillStyle = '#3a3842'; ctx.fillRect(S.x + 2, y, S.w - 4, 1); }   // courses
    if(S.h > 8){ const fl = Z.flash > 0 && ((Z.flash >> 2) & 1);            // after a flip: flashing, both gates
      drawSeesawSign(S.x + S.w / 2, S.y + 5, fl ? 2 : gi, !fl && Z.open !== gi);
      if(Z.flash > 0) visGlow(S.x + S.w / 2, S.y + 5, 14, (fl ? 0.55 : 0.2) * Math.min(1, Z.flash / 30), JELLY_COL[1]); }
  });
  Z.stones.forEach(st => {
    const x0 = st.x - 3, y0 = st.y - 9;
    STONE_ROWS.forEach((r, j) => { for(let k = 0; k < 7; k++){ const c = r[k]; if(c === '.') continue;
      ctx.fillStyle = c === 'd' ? '#3a3a44' : (k < 3 ? '#7a7684' : '#5e5a68'); ctx.fillRect(x0 + k, y0 + j, 1, 1); } });
    drawSeesawSign(st.x, st.y - 5, Z.open, false);
    if(Z.flash > 60) visGlow(st.x, st.y - 5, 12, 0.4 * (Z.flash - 60) / 30, JELLY_COL[1]);
  });
}
