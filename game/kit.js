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
//   doors        newAlienDoor: an alien door in rock; stop near it and Jelly reaches out and it slides up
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
  Z.gates.forEach((g, i) => { g.k = (g.group ?? i) === Z.open ? 1 : 0; seesawPlace(g); });
}
function seesawPlace(g){ const o = Math.round(g.h * g.k); g.solid.y = g.y + o; g.solid.h = g.h - o; }
function updateSeesaw(Z){
  if(Z.frozen) return;                                           // (held as set, for tests/reach.js)
  const R = Z.reach, i = stoneBeside(Z);
  if(i !== R.i){ R.i = i; R.t = 0; } else if(i >= 0) R.t++;
  if(i >= 0 && R.t === REACH_WAIT + REACH_GROW){                 // her tentacle touches it: flip
    Z.open = (Z.open + 1) % (Z.cfg.states || 2); Z.flips++;   // (a ring of three: on round, one way) Z.flash = 90; stoneBurst(Z, i); GUIDE.still = 0;
    SND.sfx('chime', 0.9 + Z.open * 0.2); SND.sfx('grind', 1.3, 0, 0.7);
    if(Z.cfg.onFlip) Z.cfg.onFlip(Z.open);
  }
  seesawGates(Z);
}
function seesawGates(Z){                             // the gates moving (a level can run this alone, in a held moment)
  if(Z.flash > 0) Z.flash--;
  if(Z.wait > 0){ Z.wait--; return; }                // held (a level's camera on its way to show one move)
  Z.gates.forEach((g, gi) => {
    const want = (g.group ?? gi) === Z.open ? 1 : 0;   // (a gate in a group opens with the group)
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

// ── spouts: blowholes in the rock (DESIGN.md, the Shallows' level 3). A column of spray from its base up to its
// top; while it blows, anything in it is carried up (her chute folds; she opens again after he drops out of it),
// and his steering is weak in it, so walking or gliding in he's lifted before he's through. The top: he bobs
// there and can steer off. A spout's on() says whether it blows (a beat, a ring's lid, always). stonesOnly: a
// thin jet that lifts a stone and never him (the throat, the Shallows' level 3).
// {x, w, base, top, on, out, stonesOnly, sputter}
function newSpout(o){ return {w: 24, ...o, k: 0}; }
const inSpout = (S) => !S.stonesOnly && S.k > 0.6 && P.x + P.w > S.x + 3 && P.x < S.x + S.w - 3 && P.y + P.h > S.top && P.y < S.base;
function updateSpout(S){
  const was = S.k; S.k = Math.max(0, Math.min(1, S.k + (S.on() ? 0.08 : -0.06)));
  if(was <= 0 && S.k > 0) SND.sfx('splash', 0.7 + Math.random() * 0.1, kitPan(S.x), 0.5 * kitNear(S.x));
  if(inSpout(S) && P.y + P.h > S.top + 2){ P.chute = false; P.vy = -3.2 * S.k; P.grnd = false; P.leaveB = P.y + P.h; }
}
const spoutSlows = (spouts) => spouts.some(S => inSpout(S) && P.y + P.h > S.top + 10) ? 0.35 : 1;   // (a level's speed())
function drawSpout(S){
  const h = S.base - S.top;
  if(S.sputter && S.sputter()){                      // coughing: short, broken spurts
    ctx.fillStyle = '#1e2430'; ctx.fillRect(S.x + 4, S.base - 1, S.w - 8, 2);
    const u = (frame % 34) / 34, hh = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) * 14 : 0;
    for(let i = 0; i < 8; i++){ const y = S.base - 2 - ((i * 5 + frame) % Math.max(2, hh + 2)); plot(S.x + 6 + ((i * 7) % (S.w - 12)), y, 'rgba(220,250,255,0.7)'); }
    return; }
  ctx.fillStyle = '#1e2430'; ctx.fillRect(S.x + 4, S.base - 1, S.w - 8, 2);                       // the hole
  if(!S.on() && S.k <= 0){ if(S.warn && S.warn()) for(let i = 0; i < 3; i++) plot(S.x + 6 + ((frame * 3 + i * 7) % (S.w - 12)), S.base - 2 - ((frame + i * 5) % 4), '#c8f4ff'); return; }
  const top = S.base - h * S.k;
  for(let i = 0; i < 40; i++){                                                                      // spray, rising
    const u = ((frame * 2.4 + i * 37) % h) / h, y = S.base - u * h; if(y < top) continue;
    const wob = Math.sin(i * 1.7 + frame * 0.2) * (S.w / 2 - 4) * (0.5 + u * 0.5);
    ctx.fillStyle = i % 3 ? 'rgba(220,250,255,0.75)' : 'rgba(120,220,255,0.6)'; ctx.fillRect(Math.round(S.x + S.w / 2 + wob), Math.round(y), i % 2 + 1, 3);
  }
  ctx.fillStyle = 'rgba(200,245,255,0.14)'; ctx.fillRect(S.x + 4, top, S.w - 8, S.base - top);
  for(let i = 0; i < 6; i++){ const a = frame * 0.15 + i; plot(S.x + S.w / 2 + Math.cos(a) * (S.w / 2), top + Math.sin(a * 1.3) * 3, '#ffffff'); }   // the crown
}

// ── the big fish: lumpy, grumpy, bright blue (DESIGN.md). Comes for her glow like the shoals, but weed doesn't
// hide him from it, it comes from either side, and when it reaches him it holds him down on the bottom a
// moment (he's in his suit: no fear of drowning, just stuck), then shoves him well away. It hates the spouts:
// while cfg.scared() it sinks to the bottom and sulks, eyes shut, and for a second after. Grumpy, not relentless:
// with cfg.doze, once it has shoved him it has had its say: it settles on the bottom where it is and dozes that
// many frames, ignoring him, stirring for the last second (a warning). Strike once, and sleep.
// With cfg.den (an x) it has a bed there on the sea floor: it starts asleep in it, wakes when he comes into its
// water, and goes home to it when it's done (dozing, sulking, or he's left the water). Lying on the bottom it pins
// whatever is under it: bigFishPins(F, stone) (a carried stone can't be lifted from under it: C.pinned), and
// bigFishGrumble(F) is its answer to being disturbed: one eye open, bubbles, a grumble, and it stays put.
// {x0, x1, x, once (one shove, then away for good), scared(), doze, den}
const BIGFISH_PAL = {D: '#163a7a', B: '#2f78d8', L: '#4f9af0', K: '#0c2050', W: '#ffffff', E: '#0c1020', R: '#ff8a6a', P: '#8ad0ff', F: '#1f5ab0'};
const BIGFISH = ['..........DDDDDDD...........', '.......DDDBBBBBBBDDD........', 'DD...DDBBBBBLBBBBBBBDD......',
  'DBD.DBBBBBBBBBBBBBKKKKD.....', 'DBBDBBBBLLBBBBBBBBWEWBBD....', 'DBBBBBBBBBBBBBBBBBWWWBBBD...', 'DBBBBBBBBBBBBLLBBBBBBBBBBD..',
  'DBBBBBBBBBBBBBBBBBBBBBBRRRD.', 'DBBBBPPPPPPPPPPPPPPPPPRRRRRD', 'DBBDPPPPPPPPPPPPPPPPPPPRRRD.', 'DBD.DPPPPPPPPPPPPPPPPPPPD...',
  'DD...DDPPPPPPPPPPPPPPDD.....', '.......DDDPPPPPPPDDD........', '..........DDFFDDD...........'];
const BIGFISH_SC = 2;                                // drawn at twice the pixel size: big beside him
function newBigFish(o){ return {cfg: o, w: 28 * BIGFISH_SC, h: 14 * BIGFISH_SC}; }
function bigFishReset(F){
  const den = F.cfg.den !== undefined;
  Object.assign(F, {x: den ? F.cfg.den : F.cfg.x, y: den ? LEVEL.bed - F.h - 1 : LEVEL.water + 20, dir: -1, mode: den ? 'den' : 'patrol',
    t: 0, cool: 0, sulk: 0, a: 1, grum: 0}); }
const bigFishDown = F => F.y + F.h >= LEVEL.bed - 4 && (F.mode === 'den' || F.mode === 'sulk' || F.mode === 'doze');
const bigFishPins = (F, s) => F.a > 0 && bigFishDown(F) && s.x + 8 > F.x + 6 && s.x < F.x + F.w - 6;
function bigFishGrumble(F){ if(F.grum > 20) return; F.grum = 50; SND.sfx('grind', 0.4, kitPan(F.x + F.w / 2), 0.6);
  for(let k = 0; k < 3; k++) burst(F.x + (F.dir > 0 ? F.w - 4 : 4), F.y + 8, '#c8f4ff', 1); }
function updateBigFish(F){
  if(F.mode === 'gone'){ F.a = Math.max(0, F.a - 0.01); F.x += F.dir * 1.2; F.y = Math.min(LEVEL.bed - 8, F.y + 0.4); return; }
  const W = LEVEL.water, Bd = LEVEL.bed, inW = P.y + P.h > W + 6 && P.x + 5 > F.cfg.x0 && P.x + 5 < F.cfg.x1;
  const cx = F.x + F.w / 2, cy = F.y + F.h / 2, px = P.x + P.w / 2, py = P.y + P.h / 2, hasDen = F.cfg.den !== undefined;
  const settle = k => { F.y += (Bd - F.h - 1 - F.y) * k; };
  const snore = () => { if(frame % 50 === 25) burst(F.x + (F.dir > 0 ? F.w - 6 : 6), F.y + 6, '#c8f4ff', 1); };   // slow bubbles: asleep
  if(F.cool > 0) F.cool--;
  if(F.grum > 0) F.grum--;
  const scared = !!(F.cfg.scared && F.cfg.scared());
  const wants = inW && F.cool <= 0 && !JELLY.away && !scared && Math.abs(px - cx) < 150;   // she's coming for him
  if(F.mode === 'doze'){                                     // had her say: asleep where she struck
    F.t++; settle(0.04); snore();
    if(F.t >= F.cfg.doze){ F.mode = hasDen ? 'home' : 'patrol'; F.cool = 40; SND.sfx('grind', 0.45, kitPan(cx), 0.4); }
    return; }
  if(F.mode === 'den'){                                      // asleep in her bed (on whatever lies there)
    settle(0.05); snore(); F.sulk = 0;
    if(!wants) return; }
  if(scared) F.sulk = 60; else if(F.sulk > 0) F.sulk--;
  if(F.sulk > 0 && F.mode !== 'hold' && F.mode !== 'den'){   // sulking on the bottom, turned away
    if(F.mode !== 'sulk'){ F.mode = 'sulk'; SND.sfx('drop', 0.5, kitPan(cx), 0.6); }
    settle(0.05); return; }
  if(F.mode === 'sulk') F.mode = hasDen ? 'home' : 'patrol';
  if(F.mode === 'hold'){                                     // on top of him, pressing him to the bottom
    F.t++; P.push = 2; P.pushV = 0; P.y = Math.max(P.y, Math.min(Bd - P.h, F.holdY + F.t * 0.8)); P.vy = Math.max(P.vy, 0);
    F.x = P.x + P.w / 2 - F.w / 2 + Math.sin(F.t * 0.5) * 2; F.y = P.y - F.h + 14;   // its belly on him
    if(F.t % 12 === 0) burst(F.x + (F.dir > 0 ? F.w : 0), F.y + 8, '#c8f4ff', 1);       // grumbling bubbles, from it
    if(F.t >= 46){ F.mode = F.cfg.once ? 'gone' : F.cfg.doze ? 'doze' : hasDen ? 'home' : 'patrol'; F.cool = 150; F.t = 0; P.push = 34; P.pushV = F.dir * 2.6; P.vy = -2;
      SND.sfx('drop', 0.7); for(let k = 0; k < 6; k++) burst(px, py, '#c8f4ff', 1); if(F.cfg.once) F.dir = -1; }
    return; }
  const hunt = wants;
  if(hunt){ F.mode = 'hunt'; F.dir = Math.sign(px - cx) || F.dir; F.x += F.dir * 1.05; F.y += Math.max(-0.8, Math.min(0.8, py - cy)); }
  else if(hasDen){                                           // home to bed
    F.mode = 'home';
    if(Math.abs(F.x - F.cfg.den) > 1){ F.dir = Math.sign(F.cfg.den - F.x); F.x += F.dir * 0.7; F.y += (W + 30 - F.y) * 0.02; }
    else { F.x = F.cfg.den; F.mode = 'den'; } }
  else { F.mode = 'patrol'; F.x += F.dir * 0.45; if(F.x < F.cfg.x0){ F.x = F.cfg.x0; F.dir = 1; } if(F.x + F.w > F.cfg.x1){ F.x = F.cfg.x1 - F.w; F.dir = -1; }
    F.y += (W + 14 + Math.sin(frame * 0.02) * 6 - F.y) * 0.02; }
  F.y = Math.max(W + 2, Math.min(Bd - F.h - 1, F.y));
  if(hunt && ov(P.x, P.y, P.w, P.h, F.x + 2, F.y + 2, F.w - 4, F.h - 4) && P.push <= 0){
    F.mode = 'hold'; F.t = 0; F.holdY = P.y; SND.sfx('land', 0.6, kitPan(cx)); SND.sfx('grind', 0.5, kitPan(cx), 0.5); }
}
function drawBigFish(F){
  if(F.a <= 0) return;
  const stir = F.mode === 'doze' && F.t > F.cfg.doze - 60 && ((F.t >> 3) & 1);   // waking: an eye flickers open
  const shut = (F.mode === 'sulk' || F.mode === 'den' || (F.mode === 'doze' && !stir)) && F.grum <= 0, d = F.dir, bob = F.mode === 'hold' ? 0 : Math.round(Math.sin(frame * 0.06));
  ctx.globalAlpha = F.a;
  BIGFISH.forEach((r, j) => { for(let i = 0; i < r.length; i++){ let c = r[i]; if(c === '.') continue;
    if(shut && (c === 'W' || c === 'E')) c = j === 5 ? 'K' : 'B';                     // eyes shut, sulking
    if(c === 'F' && (frame >> 3) & 1) continue;
    ctx.fillStyle = BIGFISH_PAL[c]; ctx.fillRect(Math.round(F.x + (d > 0 ? i : r.length - 1 - i) * BIGFISH_SC), Math.round(F.y + j * BIGFISH_SC + bob), BIGFISH_SC, BIGFISH_SC); } });
  const tx = d > 0 ? F.x - 1 : F.x + F.w, w = ((frame >> 3) & 1) ? 1 : 0;            // the tail flicking
  ctx.fillStyle = BIGFISH_PAL.D; ctx.fillRect(Math.round(d > 0 ? tx - BIGFISH_SC : tx), Math.round(F.y + (3 + w) * BIGFISH_SC + bob), BIGFISH_SC, 7 * BIGFISH_SC);
  ctx.globalAlpha = 1;
}

// ── stones he carries, and the sockets they fit (DESIGN.md: the Shallows' level 3; tried in the workbench) ──
// Down beside a stone picks it up; Down again sets it down in front of him, or into a socket there. Carrying, he
// walks slower and jumps lower, and Jelly can't open the chute (she can't hold him and it: jelly.js). A spout
// still lifts him; a stone dropped into a blowing spout rides it up and is tipped off at the top (spout.out).
// A socket makes its spout blow while a stone sits in it. Sockets on one pipe share their water: two stones on a
// pipe and every spout on it sputters (a clear "no", no harm: lift one out). A stone can never be lost: one
// that falls out of reach (C.lost(stone), or out of the level) is washed back home.
// C = {stones: [newCarryStone], sockets: [newSocket], spouts, lost(stone), onSeat(socket, ok), onSputter(pipe),
//      pinned(stone) (it can't be lifted now), onPinned(stone) (he tried)}
function newCarryStone(o){ return {home: {x: o.x, y: o.y}, w: 8, h: 9, at: o.socket}; }
function newSocket(o){ return {...o}; }               // {x, y (the ground), pipe}
const CARRY = defineAbility({
  id: 'carry', fields: {carry: null},
  reset(){ P.carry = null; },
  walk: spd => P.carry ? spd * 0.9 : spd,           // a tenth slower, whatever the level's pace
  pose(){ if(!P.carry) return null;                   // held in both hands (engine/hero.js: the c_ poses)
    return 'c_' + (!P.grnd ? (P.vy < 0 ? 'jump' : 'fall') : P.vx !== 0 ? 'run' + P.anim : 'idle'); },
  onInput(){ if(P.carry && (P.vy === JUMP || P.vy === -6.5)) P.vy *= 0.8; },   // a lower jump with it
});
function carryReset(C){
  for(const k of C.sockets){ k.stone = null; k.sput = 0; }
  for(const s of C.stones){ Object.assign(s, {x: s.home.x - 4, y: s.home.y - 9, vx: 0, vy: 0, held: false, socket: null, wash: 0});
    if(s.at !== undefined){ const k = C.sockets[s.at]; k.stone = s; s.socket = k; } }
  C.prev = false; P.carry = null;
}
const socketSputters = (C, k) => k.pipe !== undefined && C.sockets.filter(o => o.pipe === k.pipe && o.stone).length > 1;
const socketOn = (C, k) => !!k.stone && !socketSputters(C, k);
function stoneNear(C, pinned){                        // (pinned: the nearest one he can't lift, e.g. a fish lying on it)
  if(!P.grnd || P.carry) return null;
  const cx = P.x + P.w / 2, feet = P.y + P.h;
  let best = null, bd = 13;
  for(const s of C.stones){ if(s.held || s.wash) continue;
    if(!!(C.pinned && C.pinned(s)) !== !!pinned) continue;
    const d = Math.abs(s.x + 4 - cx); if(d < bd && Math.abs(s.y + 9 - feet) < 4){ best = s; bd = d; } }
  return best;
}
const carryTakesDown = C => !!P.carry || !!stoneNear(C) || !!stoneNear(C, true);    // (a level's downTaken: Down lifts, not crouches)
function carrySeat(C, s, k){ k.stone = s; s.socket = k; s.x = k.x - 4; s.y = k.y - 9;
  const ok = !socketSputters(C, k); SND.sfx(ok ? 'chime' : 'hum', ok ? 1.1 : 0.5, kitPan(k.x), 0.7);
  if(C.onSeat) C.onSeat(k, ok); }
function carryPutDown(C){                            // set it down: into a socket in front of him, or on the ground
  const s = P.carry; if(!s) return;                   // (a level can call it too: he puts it down to watch a scene)
  const fx = P.x + P.w / 2 + P.dir * 9, feet = P.y + P.h;
  const k = C.sockets.find(k => !k.stone && Math.abs(k.x - fx) < 11 && Math.abs(k.y - feet) < 3);
  s.held = false; P.carry = null; s.vx = 0; s.vy = 0;
  if(k) carrySeat(C, s, k);
  else { s.x = P.dir > 0 ? P.x + P.w + 1 : P.x - 9; s.y = feet - 9;
    if(LEVEL.colliders.some(c => c.t === 'g' && ov(s.x, s.y, 8, 8, c.x, c.y, c.w, c.h))) s.x = P.x + 1;   // against a wall: at his feet
    SND.sfx('land', 1.3, kitPan(s.x), 0.5); }
}
function updateCarry(C){
  const d = !!(K['ArrowDown'] || K['KeyS'] || touchCrouch), edge = d && !C.prev; C.prev = d;
  if(edge && P.grnd && carryTakesDown(C)){            // (only then: away from stones, Down crouches as ever)
    if(P.carry) carryPutDown(C);
    else if(!stoneNear(C)){ const s = stoneNear(C, true); if(s && C.onPinned) C.onPinned(s); }   // he tries, and it won't come
    else { const s = stoneNear(C);
      if(s){ if(s.socket){ s.socket.stone = null; s.socket = null; } s.held = true; P.carry = s; P.vx = 0; SND.sfx('grind', 1.6, kitPan(s.x), 0.4); } }
    if(touchCrouch) setTouchCrouch(false);            // a touch screen's Down is a toggle: let it go after the lift
  }
  for(const s of C.stones){
    if(s.held){ s.x = P.x + P.w / 2 - 4 + P.dir * 7; s.y = P.y + 2; continue; }   // in his hands, in front of his chest
    if(s.socket) continue;
    if(s.wash){ if(++s.wash === 30){ s.x = s.home.x - 4; s.y = s.home.y - 9; s.vx = s.vy = 0; SND.sfx('splash', 1.2, kitPan(s.x), 0.4); }
      if(s.wash >= 60) s.wash = 0; continue; }
    const wet = LEVEL.water && s.y + 9 > LEVEL.water && (!LEVEL.waterX || (s.x > LEVEL.waterX[0] && s.x < LEVEL.waterX[1]));
    s.vy = Math.min(s.vy + G, wet ? 1.6 : MAXFALL);
    for(const S of C.spouts || []) if(S.k > 0.6 && s.x + 8 > S.x + 3 && s.x < S.x + S.w - 3 && s.y + 9 > S.top - 6 && s.y < S.base){
      if(s.y + 9 > S.top + 4) s.vy = -2.6; else { s.vy = Math.min(s.vy, 0); s.vx = (S.out || 1) * 1.2; } }   // up, and tipped off at the top
    const r = step({x: s.x, y: s.y, w: 8, h: 9, vx: s.vx, vy: s.vy});
    s.x = r.x; s.y = r.y; s.vy = r.vy; s.vx = r.grnd ? 0 : r.vx;
    if(r.grnd){ const mid = s.x + 4, c = LEVEL.colliders.find(c => Math.abs(c.y - (s.y + 9)) < 1 && s.x + 8 > c.x && s.x < c.x + c.w);   // over an edge, its
      if(c && (mid < c.x || mid > c.x + c.w)) s.x += mid < c.x ? -0.6 : 0.6; }                                                    // middle unheld: it topples off
    if(s.y > LEVEL.h || (C.lost && C.lost(s))){ s.wash = 1; SND.sfx('drop', 0.8, kitPan(s.x), 0.4); }
  }
  for(const k of C.sockets) if(k.stone && socketSputters(C, k)){ if(k.sput++ % 34 === 0) SND.sfx('drop', 0.55, kitPan(k.x), 0.5); } else k.sput = 0;
}
function drawCarryStone(s, C){
  if(s.wash){ ctx.globalAlpha = s.wash < 30 ? 1 - s.wash / 30 : (s.wash - 30) / 30; }
  const jit = s.socket && socketSputters(C, s.socket) ? ((frame >> 1) & 1) : 0;           // rattling, on a sputtering pipe
  STONE_ROWS.forEach((r, j) => { for(let k = 0; k < 7; k++){ const c = r[k]; if(c === '.') continue;
    ctx.fillStyle = c === 'd' ? '#3a3a44' : (k < 3 ? '#8a8694' : '#6a6674'); ctx.fillRect(Math.round(s.x) + k, Math.round(s.y) + j - jit, 1, 1); } });
  const lit = s.socket && !socketSputters(C, s.socket);
  for(const [gx, gy] of STONE_GLYPH){ ctx.fillStyle = lit ? JELLY_COL[0] : '#4a4a56'; ctx.fillRect(Math.round(s.x) + gx, Math.round(s.y) + gy - jit, 1, 1); }
  if(lit) visGlow(s.x + 3, s.y + 4, 8, 0.25, JELLY_COL[1]);
  if(s.held){                                         // his hands round it: the near one on the side by him, the far
    const x = Math.round(s.x), y = Math.round(s.y), d = P.dir, nx = d > 0 ? x - 1 : x + 7, fx = d > 0 ? x + 6 : x;   // fingers over the front
    const hand = (hx, hy, c, hi) => { ctx.fillStyle = HERO_PAL.k; ctx.fillRect(hx - 1, hy - 1, 3, 4); ctx.fillStyle = c; ctx.fillRect(hx, hy, 1, 2); ctx.fillStyle = hi; ctx.fillRect(hx, hy, 1, 1); };
    hand(fx, y + 3, HERO_PAL.r, HERO_PAL.R); hand(nx, y + 5, HERO_PAL.O, HERO_PAL.y);
  }
  ctx.globalAlpha = 1;
}
function drawCarry(C){                                // sockets, pipes, homes, and the stones not in his hands
  const byPipe = {};
  for(const k of C.sockets) if(k.pipe !== undefined) (byPipe[k.pipe] = byPipe[k.pipe] || []).push(k);
  for(const p in byPipe){ const ks = byPipe[p], bad = ks.filter(k => k.stone).length > 1;    // the pipe: a lit crack under the ground
    for(let i = 1; i < ks.length; i++){ const a = ks[i - 1], b = ks[i];
      for(let x = a.x; x <= b.x; x += 2){ const on = bad ? ((frame >> 2) & 1) : ks.some(k => k.stone);
        ctx.fillStyle = on ? (bad ? '#ff9a7a' : JELLY_COL[1]) : '#2e4a52'; ctx.fillRect(x, a.y + 3 + ((x >> 3) & 1), 1, 1); } } }
  for(const k of C.sockets){ const on = socketOn(C, k);
    ctx.fillStyle = '#22202a'; ctx.fillRect(k.x - 5, k.y - 1, 10, 2);
    ctx.fillStyle = on ? JELLY_COL[0] : socketSputters(C, k) ? '#ff9a7a' : '#4a6a72'; ctx.fillRect(k.x - 6, k.y - 1, 1, 1); ctx.fillRect(k.x + 5, k.y - 1, 1, 1); }
  for(const s of C.stones){ if(s.held) continue;
    const away = s.socket || Math.abs(s.x + 4 - s.home.x) > 2 || Math.abs(s.y + 9 - s.home.y) > 2;
    if(away){ ctx.fillStyle = 'rgba(138,255,232,0.25)'; ctx.fillRect(s.home.x - 4, s.home.y, 8, 1); }   // where it came from
    drawCarryStone(s, C); }
}

// ── the alien door (DESIGN.md: her keys, in every area; first seen at the landing's end). A slab of dark stone with
// lit bands, set in rock. When he comes near it on the ground she reaches out from his back (drawAlienDoorReach)
// and touches its lock; it lights, and slides up into the rock. It is itself a solid: push it into L.solids.
//   const D = newAlienDoor({x, y, w, h, near})   alienDoorReset(D) in play.start; updateAlienDoor(D) in play.update;
//   drawAlienDoor(D) in drawWorld; drawAlienDoorReach(D) in drawWorldFront. D.reach (0..1), D.open (frames), D.h
function newAlienDoor(o){ return {w: 12, h: 60, near: 30, ...o, t: 'g', mat: 'door', y0: o.y, h0: o.h || 60, reach: 0, open: 0}; }
function alienDoorReset(D){ D.y = D.y0; D.h = D.h0; D.reach = 0; D.open = 0; }
function updateAlienDoor(D){
  if(D.reach === 0 && P.grnd && !JELLY.away && P.x + P.w > D.x - D.near && P.x < D.x + D.w){ D.reach = 0.001; P.vx = 0; }
  if(D.reach > 0 && D.reach < 1){ D.reach = Math.min(1, D.reach + 0.025); if(D.reach >= 1) SND.sfx('hum', 1, kitPan(D.x), 0.8); }
  if(D.reach >= 1 && D.h > 0){ D.open++;
    if(D.open === 21) SND.sfx('grind', 1.25, kitPan(D.x), 0.6);
    if(D.open > 20) D.h = Math.max(0, D.h - 1.5); }
}
function drawAlienDoor(D){
  const glow = D.reach >= 1 ? Math.min(1, D.open / 20) : 0;
  if(D.h <= 0) return;
  ctx.fillStyle = '#1a2a34'; ctx.fillRect(D.x, D.y, D.w, D.h);
  ctx.fillStyle = '#2e5a66'; ctx.fillRect(D.x + 1, D.y, 2, D.h);
  for(let y = D.y + 6; y < D.y + D.h; y += 10){ ctx.fillStyle = glow > 0 ? `rgba(120,255,230,${0.4 + glow * 0.6})` : '#3a7a84'; ctx.fillRect(D.x + 3, y, 6, 2); }
  const ly = D.y + D.h - 34;                                  // the lock: where her tentacle touches
  ctx.fillStyle = glow > 0 || (frame >> 4) & 1 ? '#8affe8' : '#3a7a84'; ctx.fillRect(D.x + 4, ly, 4, 4);
  if(glow > 0) visGlow(D.x + 6, ly + 2, 12, 0.3 * glow, JELLY_COL[1]);
}
function drawAlienDoorReach(D){
  if(D.reach > 0 && D.h > 0 && (D.reach < 1 || D.open < 40)) drawTentacle(D.x + 6, D.y + D.h - 32, D.reach);
}
