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
//   bonus        newBonusDoor: the landing's sealed door (the nursery), opened at the homecoming (all her powers)
//   eggs         newEggs: Jelly's eggs, a handful in each area; picked up and kept (the engine's GAME hooks run them)
//   the well     makersShaftImg, drawShaftRings, drawMakersWellMouth: the makers' shaft and its mouth (level 3's well;
//                level 4 falls out of its foot, and is spat up a blowhole made the same way)
//   blocks       newBlock: a square of old stone he leans into and pushes (the Reef's skill, from its level 2): it
//                slides, falls off edges, and a block pushed where it can't be brought back sinks and rises at home
//   (the mural is game/mural.js)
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
// o (optional): {v, wet, echo, echoV}: louder or softer, more reverb, and an echo off far walls (echo: its delay in
// frames, echoV its volume): a big empty room (the Reef's level 2)
function kitSteps(S, quiet, o){
  if(S.q) S.q = S.q.filter(e => { if(frame < e.at) return true; SND.sfx(e.name, e.rate, e.pan, e.v, 1); return false; });   // echoes due
  if(!P.grnd || Math.abs(P.vx) < 0.3 || quiet){ S.d = 6; return; }
  const wet = LEVEL.water !== undefined && P.y + P.h > LEVEL.water + 2;
  S.d += Math.abs(P.vx); if(S.d < (wet ? 16 : P.crouch ? 13 : 10)) return; S.d = 0;
  if(wet){ SND.sfx('wade', 0, kitPan(P.x + 5) * 0.4); return; }
  const g = LEVEL.colliders.find(c => Math.abs(c.y - (P.y + P.h)) < 1.5 && P.x + P.w > c.x && P.x < c.x + c.w);
  const soft = g && (g.mat === 'dune' || g.mat === 'sand');
  const v = (P.crouch ? 0.6 : 1) * (o && o.v !== undefined ? o.v : 1), name = soft ? 'sand' : 'stone', rate = o ? 0.85 + Math.random() * 0.3 : 0, pan = kitPan(P.x + 5) * 0.4;
  SND.sfx(name, rate, pan, v, o ? o.wet || 0 : 0);
  if(o && o.echo) (S.q || (S.q = [])).push({at: frame + o.echo, name, rate: rate * 0.97 || 0.97, pan: -pan, v: v * (o.echoV || 0.3)});
}
// water lapping at stone: xs, the edges of rock standing in the water. Louder the nearer he is, from its side
function kitLap(xs){
  if(frame % 10) return; let v = 0, pan = 0; const x = P.x + 5;
  for(const ex of xs){ const k = Math.max(0, 1 - Math.abs(ex - x) / 200) ** 2; if(k > v){ v = k; pan = (ex - x) / 160; } }
  SND.lap(v, pan);
}

// ── shoals: small bright fish that crowd him in the water and push him back (DESIGN.md: drawn to her glow) ──
// rest: frames after a shove before they come again (40 is relentless: wading never gets past). calm: decoration
// only, they never come for him: they swim to and fro near the surface (depth: how far under) and scatter as he passes
const FISH_COLS = ['#ff8a3a', '#ffd84a', '#ff6ab0', '#6affc8', '#ffb86a'];
function newShoal(x0, x1, n, seed, rest = 110, calm = false, depth = 6){
  const R = rng(seed), fish = [];
  for(let i = 0; i < n; i++) fish.push({x: x0 + R() * 30, y: LEVEL.water + 4 + R() * 6, ox: (R() - 0.5) * 22, oy: (R() - 0.5) * 6, ph: R() * 6, col: FISH_COLS[i % FISH_COLS.length], vx: 0, vy: 0});
  return {x0, x1, cx: (x0 + x1) / 2, dir: 1, chase: false, cool: 0, rest, fish, calm, depth};
}
function updateShoal(S){
  const W = LEVEL.water, Bd = LEVEL.bed;
  const inWater = P.y + P.h > W + 2, near = Math.abs(P.x + 5 - S.cx) < 64;
  const ahead = S.cx > P.x + 5 - 6;                          // they only come at him from in front (his right): once
                                                             // he's past them, they let him go
  S.chase = !S.calm && S.cool <= 0 && inWater && near && ahead && !isHidden() && P.x + 5 > S.x0 - 20 && P.x + 5 < S.x1 + 20;
  if(S.cool > 0) S.cool--;
  if(S.chase) S.cx += Math.sign(P.x + 5 - S.cx) * 1.5;
  else { S.cx += S.dir * 0.6; if(S.cx > S.x1){ S.cx = S.x1; S.dir = -1; } if(S.cx < S.x0){ S.cx = S.x0; S.dir = 1; } }
  const ty = S.chase ? Math.min(Bd - 3, Math.max(W + 3, P.y + P.h - 8)) : W + S.depth;
  let touched = false;
  for(const f of S.fish){
    const tx = S.cx + f.ox + Math.sin(frame * 0.05 + f.ph) * 6, tyy = ty + f.oy + Math.sin(frame * 0.09 + f.ph) * 1.5;
    f.vx += (tx - f.x) * 0.02; f.vy += (tyy - f.y) * 0.03; f.vx *= 0.9; f.vy *= 0.85;
    if(S.calm){ const dx = f.x - (P.x + 5), dy = f.y - (P.y + P.h / 2);                 // he's close: they dart out of his way
      if(dx * dx + dy * dy < 400){ f.vx += Math.sign(dx || 1) * 0.6; f.vy += Math.sign(dy || 1) * 0.3; } }
    f.x += f.vx; f.y = Math.max(W + 2, Math.min(Bd - 2, f.y + f.vy));
    if(ov(P.x, P.y, P.w, P.h, f.x - 2, f.y - 1, 4, 3)) touched = true;
  }
  if(touched && S.chase && !S.calm && P.push <= 0){                     // a buzzing shove back along the way he came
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

// ── the eggs: Jelly's, a handful in each area ──
// DESIGN.md, "Jelly's eggs". She asked him to gather them (telepathically: it is never shown). The story never
// mentions them: he picks them up, they go into his backpack, unseen, and are kept for good (the save). At the
// homecoming, the game's last level, however many he has hatch behind the landing's sealed door (the nursery). Each sits on the ground: a translucent egg,
// her colour curled inside it, pulsing like her bell.
//   L.eggs = newEggs('sh1', [{x, y}…])   x its middle, y the ground it sits on. game/hb2.js picks them up and
//   draws them for every level (GAME.goal, GAME.drawPickups, GAME.onReset); eggsTaken() counts them all.
// As each reaches his pack, Jelly shivers and flashes bright (JELLY.thrill, game/jelly.js), and one of the ten
// dark eggs by the pause button lights a little (drawEggTally): how many there are, never what they're for.
// Ten in the whole game: three in the Shallows, none in the final level
const EGG_W = 7, EGG_H = 9, EGGS_IN_GAME = 10;
let eggLitAt = -999;                                 // when the last one lit in the tally (frame)
function newEggs(id, list){ return {id, list: list.map((e, i) => ({...e, key: id + ':' + i, got: false}))}; }
function eggsKept(){ const X = loadProgress().extra; return X.eggs || (X.eggs = []); }
function eggsTaken(){ return eggsKept().length; }
function eggsReset(E){ const K = eggsKept(); eggLitAt = -999; JELLY.thrill = 0; for(const e of E.list){ e.got = K.includes(e.key); e.fly = 0; } }
function updateEggs(E){
  for(const e of E.list){
    if(e.fly > 0 && ++e.fly > 16){ e.fly = 0; JELLY.thrill = 30; eggLitAt = frame; }   // in his pack: she shivers; the tally lights
    if(e.got) continue;
    if(ov(P.x, P.y, P.w, P.h, e.x - 5, e.y - EGG_H - 2, 10, EGG_H + 2)){
      e.got = true; e.fly = 1; const K = eggsKept(); if(!K.includes(e.key)){ K.push(e.key); saveProgress(); }
      SND.sfx('egg', 1, kitPan(e.x), 0.9, 0.3);
    }
  }
}
function drawEgg(x, y, k = 1){                       // x its middle, y its foot; k its size (1 whole)
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.07 + x), w = Math.max(1, Math.round(EGG_W * k)), h = Math.max(1, Math.round(EGG_H * k));
  const X = Math.round(x - w / 2), Y = Math.round(y - h);
  const rows = k === 1 ? ['..###..', '.#####.', '#######', '#######', '#######', '#######', '#######', '.#####.', '..###..'] : null;
  if(!rows){ ctx.fillStyle = 'rgba(200,250,240,0.8)'; ctx.fillRect(X, Y, w, h); return; }
  rows.forEach((r, j) => { for(let i = 0; i < 7; i++) if(r[i] === '#'){
    const edge = r[i - 1] !== '#' || r[i + 1] !== '#' || !rows[j - 1] || rows[j - 1][i] !== '#' || !rows[j + 1] || rows[j + 1][i] !== '#';
    ctx.fillStyle = edge ? 'rgba(190,236,226,0.95)' : 'rgba(150,214,210,0.55)'; ctx.fillRect(X + i, Y + j, 1, 1); } });
  ctx.fillStyle = JELLY_COL[pulse > 0.6 ? 0 : 1]; ctx.fillRect(X + 2, Y + 4, 3, 2); ctx.fillRect(X + 3, Y + 3, 1, 1);   // her colour, curled inside
  ctx.fillStyle = JELLY_COL[2]; ctx.fillRect(X + 2, Y + 6, 1, 1); ctx.fillRect(X + 4, Y + 6, 1, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(X + 2, Y + 1, 1, 2);                     // the shine
  visGlow(x, Y + 5, 9, 0.12 + 0.12 * pulse, JELLY_COL[1]);
}
// the tally, in screen space, left of the pause button: ten small dark eggs, one lit (softly) for each he has.
// The newest brightens a little as it lights, then settles
function drawEggTally(){
  const n = Math.min(EGGS_IN_GAME, eggsTaken()), x0 = PAUSE_BTN.x - 1 - EGGS_IN_GAME * 5, y = 2;
  for(let i = 0; i < EGGS_IN_GAME; i++){
    const x = x0 + i * 5, lit = i < n, fresh = lit && i === n - 1 ? Math.max(0, 1 - (frame - eggLitAt) / 90) : 0;
    const k = i === n - 1 && frame - eggLitAt < 20 ? (frame - eggLitAt) / 20 : 1;   // fading up as it lights
    ctx.fillStyle = lit && k >= 1 ? (fresh > 0.3 ? '#7ae8d4' : '#3a9c8e') : lit ? `rgba(58,156,142,${(0.4 + 0.6 * k).toFixed(2)})` : 'rgba(16,58,58,0.75)';
    ctx.fillRect(x + 1, y, 2, 1); ctx.fillRect(x, y + 1, 4, 3); ctx.fillRect(x + 1, y + 4, 2, 1);   // an egg, 4 by 5
    if(lit){ ctx.fillStyle = fresh > 0.3 ? '#e8fffa' : '#6ad0c0'; ctx.fillRect(x + 1, y + 1, 1, 1); }   // a glint
    if(fresh > 0) visGlow(x + 2, y + 2.5, 5, 0.3 * fresh, JELLY_COL[1]);
  }
}
function drawEggs(E){
  for(const e of E.list){
    if(!e.got){ drawEgg(e.x, e.y + (LEVEL.water && e.y > LEVEL.water ? Math.round(Math.sin(frame * 0.04 + e.x) * 0.6) : 0)); continue; }
    if(e.fly > 0){ const u = e.fly / 16, tx = P.x + (P.dir > 0 ? 1 : P.w - 1), ty = P.y + 10;   // into his backpack
      const x = e.x + (tx - e.x) * u * u, y = e.y - 5 + (ty - e.y + 5) * u - Math.sin(u * Math.PI) * 10;
      ctx.globalAlpha = 1 - u * 0.6; ctx.fillStyle = 'rgba(200,250,240,0.9)'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 2, 3, 4);
      ctx.fillStyle = JELLY_COL[0]; ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 2); ctx.globalAlpha = 1;
      visGlow(x, y, 6, 0.3 * (1 - u), JELLY_COL[1]); }
  }
}

// ── the bonus door: carved, sealed, one sign on it for each power it needs ──
// DESIGN.md section 5, "The nursery": only the landing has one (no other area has a bonus section). It's in
// plain sight. In the story it answers "not yet": stop beside it and she reaches out, its signs light one by one,
// flicker and die, and she draws back (once each time he comes to it). At the homecoming, Jelly restored, it opens
// and her eggs hatch behind it: that comes with the homecoming.
//   newBonusDoor({x, y, w, h, needs: ['chute', 'sting', 'breath', 'swing', 'climb'], mark}): x, y its top left;
//   mark: 'eggs' carves a clutch of her eggs over it (the landing's: the nursery, where they hatch at the homecoming)
const POWER_SIGNS = {
  chute:  ['.###.', '#####', '#.#.#', '#.#.#', '.....'],   // her bell
  sting:  ['#.#.#', '.###.', '#####', '.###.', '#.#.#'],   // stinging cells
  breath: ['.###.', '#...#', '#.#.#', '#...#', '.###.'],   // a bubble
  swing:  ['.###.', '#...#', '....#', '...#.', '..#..'],   // a tentacle, thrown
  climb:  ['#...#', '#####', '#...#', '#####', '#...#'],   // a wall's rungs
};
const BONUS_MARKS = {
  eggs: ['.....#.....', '.#..###..#.', '###.###.###', '###..#..###', '.#.......#.'],   // a clutch of her eggs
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
  if(D.mark && t === BONUS_REACH + D.needs.length * BONUS_STEP) SND.sfx('egg', 0.75, kitPan(cx) * 0.5, 0.7, 0.4);   // the mark, last (the eggs' own note, lower)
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
  const M = BONUS_MARKS[D.mark]; if(!M) return;                               // carved in the rock over it: lit last, out with the rest
  const mx = Math.round(cx - M[0].length / 2), my = y - M.length - 3, on = D.t > 0 ? bonusSign(D, n) : 0;
  M.forEach((r, j) => { for(let k = 0; k < r.length; k++) if(r[k] === '#'){
    ctx.fillStyle = on > 0.5 ? JELLY_COL[0] : on > 0 ? JELLY_COL[2] : '#24222a'; ctx.fillRect(mx + k, my + j, 1, 1);
    if(!on && !(M[j + 1] && M[j + 1][k] === '#')){ ctx.fillStyle = '#56525e'; ctx.fillRect(mx + k, my + j + 1, 1, 1); } } });   // the carving's lower lip catching the light
  if(on > 0) visGlow(cx, my + 2, 10, 0.4 * on, JELLY_COL[1]);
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
// {x, w, base, top, on, out, stonesOnly, sputter, dry}. dry: a vent in a dry place (the lost city): the same column, of
// her light and the air it stirs, not spray
function newSpout(o){ return {w: 24, ...o, k: 0}; }
const inSpout = (S) => !S.stonesOnly && S.k > 0.6 && P.x + P.w > S.x + 3 && P.x < S.x + S.w - 3 && P.y + P.h > S.top && P.y < S.base;
function updateSpout(S){
  const was = S.k; S.k = Math.max(0, Math.min(1, S.k + (S.on() ? 0.08 : -0.06)));
  if(was <= 0 && S.k > 0){ if(S.dry){ SND.sfx('hum', 0.9, kitPan(S.x), 0.5 * kitNear(S.x)); SND.sfx('flick', 0.6, kitPan(S.x), 0.3 * kitNear(S.x)); }
    else SND.sfx('splash', 0.7 + Math.random() * 0.1, kitPan(S.x), 0.5 * kitNear(S.x)); }
  if(inSpout(S) && P.y + P.h > S.top + 2){ P.chute = false; P.vy = -3.2 * S.k; P.grnd = false; P.leaveB = P.y + P.h; }
}
const spoutSlows = (spouts) => spouts.some(S => inSpout(S) && P.y + P.h > S.top + 10) ? 0.35 : 1;   // (a level's speed())
// how a spout looks (the art pass: slightly mythic). The makers' work, like her keys: a carved stone mouth with her
// glyph on it (a bell over three strands), breathing faintly while it waits, a few lazy bubbles rising from it. On,
// a column of spray with a braided core of her light twisting up through it, her glyph rising inside in motes, and
// a plume at the crown throwing droplets out and back down. Coughing (a shared pipe), short spurts, the glyph red.
const SPOUT_MOUTH = ['....dddddddddd....', '..ddllllmmmmmmdd..', '.dlmmmmmmmmmmmmmd.', 'dlmmmhhhhhhhhmmmmd', 'dmmmhhhhhhhhhhmmmd', 'dddddddddddddddddd'];   // h: the hole
function spoutWet(S){ return LEVEL.water && S.base > LEVEL.water + 4 && (!LEVEL.waterX || (S.x + S.w / 2 > LEVEL.waterX[0] && S.x + S.w / 2 < LEVEL.waterX[1])); }
function drawSpoutMouth(S, glow, bad){
  const cx = Math.round(S.x + S.w / 2), x0 = cx - 9, y0 = S.base - 5;
  SPOUT_MOUTH.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const c = r[i]; if(c === '.') continue;
    ctx.fillStyle = c === 'd' ? '#2a2630' : c === 'l' ? '#a29eac' : c === 'h' ? '#06080c' : (i < 8 ? '#7e7a88' : '#625e6c'); ctx.fillRect(x0 + i, y0 + j, 1, 1); } });
  const col = bad ? (((frame >> 2) & 1) ? '#ff9a7a' : '#5a2a2a') : glow > 0.5 ? JELLY_COL[0] : glow > 0.25 ? JELLY_COL[1] : glow > 0.12 ? JELLY_COL[2] : '#34484e';
  ctx.fillStyle = col;                                                           // her glyph, carved on its face, both sides
  for(const sx of [x0 + 2, x0 + 14]){ ctx.fillRect(sx, y0 + 2, 2, 1); ctx.fillRect(sx - 1, y0 + 3, 1, 2); ctx.fillRect(sx + 1, y0 + 3, 1, 2); ctx.fillRect(sx + 2, y0 + 3, 1, 1); }
  if(glow > 0.12 && !bad){ ctx.fillStyle = col; ctx.globalAlpha = Math.min(1, glow * 1.5); ctx.fillRect(cx - 4, y0 + 3, 8, 1); ctx.globalAlpha = 1; }   // light down in the hole
  if(glow > 0.15 && !bad) visGlow(cx, S.base - 2, 8 + glow * 6, 0.18 + glow * 0.2, JELLY_COL[1]);
}
// a vent drinking a sealed dome's water down (the Shallows' level 4, the owner's: it drinks the water, not blows air
// in; the Lost City's dome too): specks in the water drawn in and down to its mouth, spiralling, faster as they near
// it; the mouth dark, drinking; the surface drawn down over it, ripples running in. top: the water's surface over it.
// C: the colours of the specks and ripples (level 4's if not given)
const DRINK_LOOK = {speck: [200, 236, 240], speck2: [150, 210, 190], ripple: [230, 250, 255], dip: 'rgba(10,30,40,0.5)'};
function drawDrinkingVent(v, top, on, C){
  C = C || DRINK_LOOK; const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(2)})`;
  const cx = v.x + v.w / 2, mouth = v.base - 5, n = on ? 44 : 2, H = mouth - top - 2;
  for(let i = 0; i < n; i++){                                   // specks in the water, drawn in and down, spiralling, faster as they near it
    const u = ((frame * (on ? 0.7 : 0.25) + i * 29) % 60) / 60, e = u * u, r = (1 - e) * (on ? 24 : 3) * (0.5 + hash2(i, 3) * 0.7);
    const a = frame * 0.06 + i * 2.3 + e * 6, x = cx + Math.cos(a) * r, y = mouth - 1 - (1 - e) * H * (0.25 + hash2(i, 5) * 0.75);
    const al = Math.min(1, u * 3) * (1 - Math.max(0, u - 0.9) * 10);   // fading in out in the water, gone into the mouth
    ctx.fillStyle = i % 3 ? rgba(C.speck, 0.85 * al) : rgba(C.speck2, 0.75 * al);
    const big = i % 5 === 0; ctx.fillRect(Math.round(x), Math.round(y), big ? 2 : 1, big || (u > 0.65 && i % 2) ? 2 : 1);   // (streaked as they rush in)
    if(u > 0.55){ const pa = a - 0.35, pr = r * 1.25, px = cx + Math.cos(pa) * pr, py = y - 2 - (1 - u) * 3; ctx.fillStyle = rgba(C.speck, 0.3 * al); ctx.fillRect(Math.round(px), Math.round(py), 1, 1); } }   // a trail behind it
  if(on){ const g = ctx.createRadialGradient(cx, mouth, 0, cx, mouth, 10); g.addColorStop(0, 'rgba(0,6,10,0.7)'); g.addColorStop(1, 'rgba(0,6,10,0)');   // the mouth dark: drinking
    ctx.fillStyle = g; ctx.fillRect(cx - 10, mouth - 10, 20, 12); }
  if(on){ const sy = top;                                        // the water's surface drawn down over it: a dip, ripples running in to it
    for(let k = 0; k < 4; k++){ const ph = ((frame * 0.6 + k * 9) % 36) / 36, half = Math.round(4 + (1 - ph) * 14);
      ctx.fillStyle = rgba(C.ripple, 0.45 * ph); ctx.fillRect(Math.round(cx - half), sy + 1, 2, 1); ctx.fillRect(Math.round(cx + half - 2), sy + 1, 2, 1); }
    ctx.fillStyle = C.dip; ctx.fillRect(Math.round(cx - 3), sy, 6, 1); ctx.fillRect(Math.round(cx - 1), sy + 1, 2, 1); }
}
const SPOUT_WET = {sheath: 'rgba(170,235,255,0.22)', mid: 'rgba(225,252,255,0.22)', edge: 'rgba(240,255,255,0.7)', edge2: 'rgba(200,245,255,0.5)',
  drop: 'rgba(230,252,255,0.7)', drop2: 'rgba(140,225,255,0.55)', crown: 'rgba(255,255,255,0.9)', crown2: 'rgba(200,245,255,0.6)'};
const SPOUT_DRY = {sheath: 'rgba(74,224,196,0.13)', mid: 'rgba(168,255,240,0.16)', edge: 'rgba(168,255,240,0.55)', edge2: 'rgba(74,224,196,0.4)',   // (a dry vent: her
  drop: 'rgba(200,255,244,0.75)', drop2: 'rgba(74,224,196,0.6)', crown: 'rgba(232,255,250,0.85)', crown2: 'rgba(120,255,230,0.5)'};               //  light, motes)
function drawSpout(S){
  const h = S.base - S.top, cx = S.x + S.w / 2, wet = spoutWet(S);
  if(S.sputter && S.sputter()){                      // coughing: short, broken spurts
    drawSpoutMouth(S, 0, true);
    const u = (frame % 34) / 34, hh = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) * 16 : 0;
    for(let i = 0; i < 9; i++){ const y = S.base - 4 - ((i * 5 + frame) % Math.max(2, hh + 2)); plot(cx - 4 + ((i * 7) % 9), y, i % 3 ? 'rgba(220,250,255,0.75)' : 'rgba(255,170,150,0.6)'); }
    return; }
  if(!S.on() && S.k <= 0){                           // waiting: the glyph breathes, a few bubbles (or a wisp) rise
    const br = 0.5 + 0.5 * Math.sin(frame * 0.05 + S.x);
    drawSpoutMouth(S, 0.1 + br * 0.3, false);
    for(let i = 0; i < 3; i++){ const u = ((frame * 0.5 + i * 23) % 40) / 40;
      plot(cx - 1 + Math.round(Math.sin(frame * 0.06 + i * 2) * 1.5), S.base - 5 - u * (wet ? 26 : 8), wet ? 'rgba(200,245,255,0.7)' : `rgba(220,250,255,${(0.5 * (1 - u)).toFixed(2)})`); }
    if(S.warn && S.warn()) for(let i = 0; i < 3; i++) plot(S.x + 6 + ((frame * 3 + i * 7) % (S.w - 12)), S.base - 5 - ((frame + i * 5) % 4), '#c8f4ff');
    return; }
  const top = S.base - h * S.k, H = S.base - 3 - top, C = S.dry ? SPOUT_DRY : SPOUT_WET;
  drawSpoutMouth(S, S.k, false);
  for(let y = Math.round(top) + 2; y < S.base - 3; y += 2){                       // the sheath: spray, shimmering at its edges
    const e = Math.sin(y * 0.17 + frame * 0.22) * 1.5, f = Math.sin(y * 0.11 - frame * 0.17) * 1.2;
    const l = Math.round(S.x + 4 + e), w = Math.round(S.w - 8 - e + f);
    ctx.fillStyle = C.sheath; ctx.fillRect(l, y, w, 2);
    ctx.fillStyle = C.mid; ctx.fillRect(Math.round(cx - 4 + f), y, 8, 2);
    if((y + (frame >> 1)) % 6 < 4){ ctx.fillStyle = C.edge; ctx.fillRect(l, y, 1, 2); }          // its bright edges, running
    if((y + 3 + (frame >> 1)) % 6 < 4){ ctx.fillStyle = C.edge2; ctx.fillRect(l + w - 1, y, 1, 2); } }
  for(const ph of [0, Math.PI]){                                                  // the core: two strands of her light, braided
    for(let y = Math.round(top) + 3; y < S.base - 3; y++){ const a = y * 0.13 - frame * 0.24 + ph, x = Math.round(cx + Math.sin(a) * 3.5 - 0.5);
      const front = Math.cos(a) > 0; ctx.fillStyle = front ? (ph ? 'rgba(255,255,255,0.7)' : 'rgba(168,255,240,0.75)') : 'rgba(74,224,196,0.35)';
      ctx.fillRect(x, y, 1, 1); } }
  for(let i = 0; i < 22; i++){                                                    // droplets, rising
    const u = ((frame * 2.2 + i * 37) % h) / h, y = S.base - 4 - u * h; if(y < top + 2) continue;
    const wob = Math.sin(i * 1.7 + frame * 0.2) * (S.w / 2 - 4) * (0.4 + u * 0.6);
    ctx.fillStyle = i % 3 ? C.drop : C.drop2; ctx.fillRect(Math.round(cx + wob), Math.round(y), 1, S.dry ? 1 : 2); }
  for(let i = 0; i < 4; i++){                                                     // her glyph, rising in motes
    const u = ((frame * 0.9 + i * 61) % H) / H, y = Math.round(S.base - 6 - u * H), x = Math.round(cx + Math.sin(frame * 0.05 + i * 2.1) * 5);
    ctx.globalAlpha = Math.min(1, (1 - u) * 1.6) * S.k; ctx.fillStyle = JELLY_COL[0];
    ctx.fillRect(x, y, 2, 1); ctx.fillRect(x - 1, y + 1, 1, 1); ctx.fillRect(x + 2, y + 1, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1); ctx.globalAlpha = 1; }
  for(let i = 0; i < 20; i++){                                                    // the crown: a plume, droplets thrown out and falling back
    const u = ((frame * 0.022 + i / 20) % 1), d = i & 1 ? 1 : -1, sp = 8 + (i * 5) % 11;
    const x = cx + d * u * sp, y = top + 1 - Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * 9 + Math.max(0, u - 0.6) * 36;
    ctx.fillStyle = u < 0.5 ? C.crown : C.crown2; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
  visGlow(cx, top + 2, 10, 0.25 * S.k, JELLY_COL[0]);
}

// ── the big fish: lumpy, grumpy, bright blue (DESIGN.md). She swims to and fro over her stretch of the deep; when
// he comes into her water she comes for him (weed doesn't hide him; she comes from either side), lunging with her
// mouth wide, and gulps him: her lips shut round the middle of him, the rest of him sticking out, kicking (he's in his suit:
// no fear, just stuck). He's too big to swallow: she spits him out, ptoo, and he shoots away. Then she sinks to
// the bottom where she is to get over it, coughing and gaping, ignoring him, for cfg.recover frames; a head-shake
// and a snap of her jaw near the end are the warning; then she swims again. Lying on the bottom she pins whatever is
// under her: bigFishPins(F, stone) (a stone can't be lifted from under her: C.pinned), and bigFishGrumble(F) is her
// answer to being disturbed: one eye open, bubbles, a grumble, and she stays put. F.spat is set (frames) the moment
// she spits, so a level can spit out a stone she caught him carrying, too.
// cfg.shy(): while true she won't come for him (e.g. he's in a spout: she won't go into it).
// {x0, x1, x, recover, shy(), once (one gulp, then away for good)}
// ── the big fish, painted at true pixel size: one canvas per pose, cached (DESIGN.md: lumpy, grumpy, bright blue) ──
// Built like a grouper: a huge blunt head with a bulging brow, a heavy-lidded eye, thick lips turned down at the
// corner and an underbite; a fat body tapering to a ragged tail; mottled, warty back, pale belly. Clean bands, no
// dither (the Shallows' rule). Faces right; drawBigFish mirrors it. Canvas BF_W by BF_H, the body box (F.w by F.h)
// at BF_OX, BF_OY inside it.
// pose {eye: open|narrow|wide|squeeze|shut|one, mouth: frown|open|grit|slack|grumble|gape (the lunge, the spit)|full
//       (lips tight round him)|cough, cheeks: 0|1 (bulging), tail: 0..3, fin: 0|1,
//       squash: -1 (stretched: the shove) .. 1 (pressed flat: the hold), breath: 0|1 (asleep, breathing)}
const BF_W = 72, BF_H = 48, BF_OX = 10, BF_OY = 6;
const BF_COL = {
  ink: '#08142e', deep: '#10306c', body: ['#173f8c', '#2056b4', '#2d70d4', '#3f8ae8', '#62a8f6', '#8cc4fa'],
  belly: ['#6aa6dc', '#8cc4ec', '#b2e0f6'], lip: ['#9c3c52', '#d8686a', '#ff9a84'], eye: '#ffffff', pupil: '#0a0e1c',
  lid: ['#1c4c9e', '#2c66c4'], fin: ['#10306c', '#1a4a9c', '#2c66c4', '#4a8ee6'], tooth: '#f4f0dc'};
const bfBand = (pal, t) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * pal.length)))];
const bfBump = (s, at, w) => Math.exp(-((s - at) ** 2) / (w * w));
const BF_CACHE = {};
function bigFishArt(p){
  const key = [p.eye, p.mouth, p.tail, p.fin, p.squash || 0, p.breath || 0, p.cheeks || 0].join();
  if(BF_CACHE[key]) return BF_CACHE[key];
  const X = new Pix(BF_W, BF_H), C = BF_COL, sq = p.squash || 0, br = p.breath ? 1 : 0;
  const hk = 1 - sq * 0.2 + br * 0.04, len = 54 * (1 + sq * 0.08), x0 = BF_OX + 56 - len, cy = BF_OY + 16 + sq * 2;
  const S = x => (x + 0.5 - x0) / len;                                     // 0 at the tail's root, 1 at the snout
  // the outline: top and bottom of each column
  const topH = s => { let h = 3.5 + 9.5 * Math.min(1, s / 0.5) ** 0.7;
    h += 1.6 * bfBump(s, 0.5, 0.14) + 2.2 * bfBump(s, 0.8, 0.07);         // the hump, the bulging brow
    if(s > 0.25 && s < 0.75) h += 0.7 * Math.sin(s * 40);                  // lumps along the back
    h += (p.cheeks || 0) * 2.6 * bfBump(s, 0.78, 0.11);                       // cheeks full
    if(s > 0.86) h *= Math.sqrt(Math.max(0, 1 - ((s - 0.86) / 0.14) ** 2)); // blunt forehead
    return h * hk; };
  const botH = s => { let h = 3.5 + 8.5 * Math.min(1, s / 0.55) ** 0.8 + 1.2 * bfBump(s, 0.72, 0.12);   // a heavy jowl
    h += (p.cheeks || 0) * 5 * bfBump(s, 0.82, 0.11);                         // cheeks full of him
    if(p.mouth === 'gape') h += 10 * Math.max(0, Math.min(1, (s - 0.64) / 0.32)) ** 0.8;   // the jaw dropped
    if(s > 0.9) h *= Math.sqrt(Math.max(0, 1 - ((s - 0.9) / 0.135) ** 2)); // the lower jaw juts past the snout
    return h * hk; };
  const body = new Uint8Array(BF_W * BF_H), top = [], bot = [];
  for(let x = 0; x < BF_W; x++){ const s = S(x); if(s < 0 || s > 1.035){ top[x] = bot[x] = null; continue; }
    const t = Math.round(cy - topH(s)), b = Math.round(cy + botH(s)); if(b - t < 1){ top[x] = bot[x] = null; continue; }
    top[x] = t; bot[x] = b; for(let y = Math.max(0, t); y <= Math.min(BF_H - 1, b); y++) body[y * BF_W + x] = 1; }
  const B = (x, y) => x >= 0 && y >= 0 && x < BF_W && y < BF_H && body[y * BF_W + x];
  // behind: the tail (a ragged fan, flicking) and the dorsal spines
  const tl = [0, 2.5, 0, -2.5][p.tail & 3] * (sq < 0 ? 1.6 : 1), troot = Math.round(x0) + 1;
  const back = (x, y, c) => { if(!B(x, y)) X.set(x, y, c); };
  for(let d = 0; d <= 11; d++){ const x = troot - d, mid = cy + tl * d / 11, half = 2.5 + d * 0.9;
    for(let y = Math.floor(mid - half); y <= Math.ceil(mid + half); y++){ const o = Math.abs(y - mid);
      if(o > half || (d > 7 && o < (d - 7) * 1.1) ) continue;   // forked, ragged edge
      back(x, y, bfBand(C.fin, 0.9 - d * 0.06 - (o > half - 1.5 ? 0.3 : 0))); } }
  for(let x = Math.round(x0 + len * 0.3); x < Math.round(x0 + len * 0.66); x++){ const k = x - Math.round(x0 + len * 0.3); if(top[x] === null) continue;
    const h = k % 4 === 3 ? 1 : 3 + ((k * 7) % 3) - (k > 14 ? 1 : 0);      // spines, uneven
    for(let y = top[x] - h; y < top[x]; y++) back(x, y, bfBand(C.fin, 0.55 + (y - top[x]) * 0.08)); }
  // the far pectoral, a sliver under the belly
  // the body, lit from above in clean bands: back, flank, pale belly, shade at the rim
  const mott = noise2(7, 64);
  for(let x = 0; x < BF_W; x++){ if(top[x] === null) continue; const s = S(x);
    for(let y = top[x]; y <= bot[x]; y++){ if(!B(x, y)) continue;
      const v = (y - top[x]) / Math.max(1, bot[x] - top[x]);
      const belly = 0.6 + 0.07 * Math.sin(s * 9) - (s > 0.7 ? (s - 0.7) * 0.35 : 0);
      let c;
      if(v > belly) c = bfBand(C.belly, 1 - (v - belly) / (1 - belly) * 0.9 - (y >= bot[x] - 1 ? 0.6 : 0));
      else { let t = 0.82 - v * 0.75 - (s < 0.18 ? (0.18 - s) * 1.6 : 0);
        if(y <= top[x]) t += 0.3;                                             // the lit back
        else if(y === top[x] + 1) t += 0.12;
        if(mott(x * 0.22, y * 0.3) > 0.62 && v < belly - 0.06) t -= 0.22;     // mottled
        c = bfBand(C.body, t); }
      X.set(x, y, c); } }
  // warts and lumps on the head and back: a dark pit with a lit rim on top
  const wart = (s, v, big) => { const x = Math.round(x0 + s * len); if(top[x] === null) return; const y = Math.round(top[x] + v * (bot[x] - top[x]));
    if(!B(x, y) || !B(x + big, y + 1)) return;
    for(let i = 0; i <= big; i++){ X.set(x + i, y - 1, C.body[5]); X.set(x + i, y, C.body[1]); } X.set(x, y + 1, C.deep); if(big) X.set(x + 1, y + 1, C.body[0]); };
  [[0.38, 0.18, 1], [0.47, 0.32, 0], [0.56, 0.14, 1], [0.62, 0.36, 0], [0.71, 0.12, 0], [0.27, 0.3, 0], [0.86, 0.1, 0], [0.5, 0.48, 0]].forEach(w => wart(...w));
  // the gill cover: a curved flap behind the head, lit on its edge
  const gs = 0.66;
  for(let y = -8; y <= 9; y++){ const yy = Math.round(cy + y * hk); const x = Math.round(x0 + len * gs + 2.2 - (y / 9) ** 2 * 3 + (y > 0 ? 0.6 : 0));
    if(B(x, yy) && B(x + 1, yy)){ X.set(x, yy, C.deep); X.set(x + 1, yy, y < 3 ? C.body[4] : C.belly[2]); } }
  // the pectoral fin, a rounded fan behind the gill, flapping
  const px = Math.round(x0 + len * 0.6), py = Math.round(cy + 4 * hk);
  for(let d = 0; d <= 6; d++){ const ang = p.fin ? 0.75 : 0.25, m = py + d * ang, half = 0.6 + Math.sin(d / 6 * 2.6) * 1.8;
    for(let y = Math.round(m - half); y <= Math.round(m + half); y++){ const x = px - d; const edge = Math.abs(y - m) > half - 1 || d === 6;
      X.set(x, y, edge ? C.fin[0] : bfBand(C.fin, 0.95 - d * 0.07)); } }
  // the face: one big eye high on the head, under a heavy lid and a scowling brow
  const es = 0.82, exx = Math.round(x0 + len * es), ey = Math.round(top[exx] + 6 * hk + (sq > 0 ? 1 : 0));
  const inEye = (i, j) => i * i + j * j <= 8.5;
  const ball = () => { for(let j = -3; j <= 3; j++) for(let i = -3; i <= 3; i++) if(inEye(i, j)) X.set(exx + i, ey + j, inEye(i, j) && i * i + j * j > 6 ? C.ink : C.eye); };
  const lid = row => { for(let j = -3; j <= row; j++) for(let i = -3; i <= 3; i++) if(inEye(i, j)) X.set(exx + i, ey + j, j === row ? C.ink : bfBand(C.lid, (j + 3) / 4)); };
  const pupil = (dx, dy) => { for(const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) X.set(exx + dx + i, ey + dy + j, C.pupil); };
  const slit = (sag) => { for(let i = -3; i <= 3; i++) X.set(exx + i, ey + Math.round(sag * (1 - (i * i) / 9)), C.ink);
    for(let i = -2; i <= 2; i++) for(let j = -2; j <= 0; j++) X.set(exx + i, ey + j + Math.round(sag * (1 - (i * i) / 9)) - 1, bfBand(C.lid, 0.7)); };
  if(p.eye === 'open' || p.eye === 'one'){ ball(); pupil(0, 0); lid(-1); }       // half-lidded: always fed up
  else if(p.eye === 'narrow'){ ball(); pupil(1, 0); lid(0); }                    // fixed on him
  else if(p.eye === 'wide'){ ball(); pupil(1, -1); lid(-3); }                    // the shove: a flash of white
  else if(p.eye === 'squeeze'){ for(let i = -3; i <= 3; i++){ X.set(exx + i, ey + Math.round(Math.abs(i) * 0.4), C.ink); X.set(exx + i, ey - 1 + Math.round(Math.abs(i) * 0.4), bfBand(C.lid, 0.6)); } }
  else slit(1.4);                                                                 // shut: a curve, lids heavy
  // the brow: a thick fold sloping down towards the snout, the scowl (raised for the shove's flash)
  const bd = p.eye === 'wide' ? -1.5 : p.eye === 'shut' ? 0.3 : 1;
  for(let i = -5; i <= 4; i++){ const y = Math.round(ey - 3 - (4 - i) * 0.22 + (i > -2 ? bd * (i + 2) * 0.3 : 0));
    const put = (yy, c) => { if(B(exx + i, yy)) X.set(exx + i, yy, c); };
    put(y + 1, C.ink); put(y, C.deep); put(y - 1, C.body[5]); }
  // the mouth: thick lips, a line drooping hard at the corner (the frown), the lower jaw jutting with two teeth
  const mx1 = (() => { let x = BF_W - 1; while(x > 0 && (top[x] === null || bot[x] - cy < 2)) x--; return x; })();
  const mx0 = Math.round(x0 + len * 0.7), my1 = Math.round(cy + 2.5 * hk);
  const droop = p.mouth === 'slack' ? 1.5 : p.mouth === 'open' || p.mouth === 'cough' ? 3 : p.mouth === 'gape' || p.mouth === 'full' ? 2 : 5;
  const mY = x => { const t = (mx1 - x) / (mx1 - mx0); let y = my1 + t * 1.2 + droop * t ** 3;
    if(p.mouth === 'grumble' && t > 0.3 && t < 0.7) y -= 1; return Math.round(y); };
  const gap = p.mouth === 'gape' ? 12 : p.mouth === 'open' ? 3 : p.mouth === 'grit' ? 2 : p.mouth === 'slack' ? 1 : 0;
  const gapAt = t => p.mouth === 'cough' ? (t < 0.35 ? 2 : 0) : p.mouth === 'gape' ? Math.round(gap * Math.pow(1 - t, 0.55)) : Math.round(gap * (1 - t * 0.8));
  for(let x = mx0; x <= mx1; x++){ const t = (mx1 - x) / (mx1 - mx0), y = mY(x), g = gapAt(t);
    if(top[x] === null) continue;
    X.set(x, y - 1, bfBand(C.lip, p.mouth === 'full' ? 0.95 : 0.7)); X.set(x, y, C.ink);
    for(let k = 1; k <= g; k++) X.set(x, y + k, k === g ? C.ink : p.mouth === 'grit' ? C.tooth : p.mouth === 'gape' ? (k >= g - 2 ? '#c0606a' : k === 1 ? '#5a1a2a' : '#24081a') : C.ink);   // gaping: down her throat, her tongue
    if(p.mouth === 'gape' && g > 3 && (mx1 - x) % 3 === 1){ X.set(x, y + 1, C.tooth); if(g > 5) X.set(x, y + g - 3, C.tooth); }   // teeth, top and bottom
    X.set(x, y + g + 1, bfBand(C.lip, 0.95)); X.set(x, y + g + 2, bfBand(C.lip, 0.55)); if(t < 0.6) X.set(x, y + g + 3, bfBand(C.lip, 0.1)); }
  for(let k = 0; k < 2; k++){ const x = mx0 - k; X.set(x, mY(mx0) + 1 + k, C.deep); }   // the crease at the corner: a jowl
  const jy = mY(mx1 - 2) + gapAt(2 / (mx1 - mx0));                                    // the underbite's teeth
  if(p.mouth !== 'slack' && p.mouth !== 'gape'){ X.set(mx1 - 1, jy, C.tooth); X.set(mx1 - 4, jy, C.tooth); if(p.mouth !== 'frown'){ X.set(mx1 - 1, jy - 1, C.tooth); X.set(mx1 - 4, jy - 1, C.tooth); } }
  X.set(mx1 + 1, mY(mx1) + gapAt(0) + 1, bfBand(C.lip, 0.6));                            // the lower lip, out past the snout
  // the outline: ink all round
  const has = (x, y) => x >= 0 && y >= 0 && x < BF_W && y < BF_H && (X.d[y * BF_W + x] >>> 24) > 0;
  const rim = [];
  for(let y = 0; y < BF_H; y++) for(let x = 0; x < BF_W; x++) if(!has(x, y) && (has(x + 1, y) || has(x - 1, y) || has(x, y + 1) || has(x, y - 1))) rim.push([x, y]);
  for(const [x, y] of rim) X.set(x, y, C.ink);
  return BF_CACHE[key] = X.done();
}
function newBigFish(o){ return {cfg: o, w: 56, h: 28}; }
function bigFishReset(F){
  Object.assign(F, {x: F.cfg.x, y: LEVEL.water + 20, dir: -1, mode: 'patrol', t: 0, cool: 0, a: 1, grum: 0, spat: 0, cough: 0, passed: false}); }
const bigFishDown = F => F.y + F.h >= LEVEL.bed - 4 && F.mode === 'recover';
const bigFishPins = (F, s) => F.a > 0 && bigFishDown(F) && s.x + 8 > F.x + 6 && s.x < F.x + F.w - 6 && s.y + 9 > LEVEL.bed - 4;
const bigFishMouth = F => ({x: F.dir > 0 ? F.x + F.w - 2 : F.x + 2, y: F.y + 18});
function bigFishGrumble(F){ if(F.grum > 20) return; F.grum = 50; SND.sfx('grind', 0.4, kitPan(F.x + F.w / 2), 0.6);
  const m = bigFishMouth(F); for(let k = 0; k < 3; k++) burst(m.x, m.y - 4, '#c8f4ff', 1); }
const BIGFISH_GULP = 44, BIGFISH_TELL = 50;           // frames in her mouth; frames of warning before she's over it
function updateBigFish(F){
  if(F.mode === 'gone'){ F.a = Math.max(0, F.a - 0.01); F.x += F.dir * 1.2; F.y = Math.min(LEVEL.bed - 8, F.y + 0.4); return; }
  if(F.mode === 'stung'){                                    // (the Reef) her sting met her: a jolt back, then she flees, hurt, for good
    F.t++; if(F.t < 16) F.x += F.dir * 2.4 * (1 - F.t / 16); else { F.x += F.dir * 2.2; F.y += (LEVEL.water + 10 - F.y) * 0.02; }
    if(F.t % 20 === 6 && F.t < 80){ const m = bigFishMouth(F); burst(m.x, m.y, '#c8f4ff', 2); }
    if(F.t === 20) SND.sfx('grind', 0.35, kitPan(F.x + F.w / 2), 0.5);   // a hurt, low groan
    if(F.t > 50) F.a = Math.max(0, F.a - 0.008);
    if(F.a <= 0){ F.mode = 'gone'; F.a = 0; }
    return; }
  const W = LEVEL.water, Bd = LEVEL.bed, inW = P.y + P.h > W + 6 && P.x + 5 > F.cfg.x0 && P.x + 5 < F.cfg.x1;
  const cx = F.x + F.w / 2, cy = F.y + F.h / 2, px = P.x + P.w / 2, py = P.y + P.h / 2;
  if(F.cool > 0) F.cool--;
  if(F.grum > 0) F.grum--;
  if(F.spat > 0) F.spat--;
  if(F.cough > 0) F.cough--;
  if(F.mode === 'recover'){                                  // too big to swallow: on the bottom, getting over it
    F.t++; F.y += (Bd - F.h - 1 - F.y) * 0.05;
    const m = bigFishMouth(F), end = F.cfg.recover || 360;
    if(F.t % 46 === 30 && F.t < end - BIGFISH_TELL){ F.cough = 10; SND.sfx('drop', 1.4, kitPan(cx), 0.35); for(let k = 0; k < 3; k++) burst(m.x, m.y, '#c8f4ff', 1); }   // coughing
    if(F.t === end - BIGFISH_TELL) SND.sfx('grind', 0.6, kitPan(cx), 0.5);                       // the warning: a shake, a snap
    if(F.t >= end){ F.mode = 'patrol'; F.cool = 40; SND.sfx('grind', 0.45, kitPan(cx), 0.4); }
    return; }
  if(F.mode === 'gulp'){                                     // half of him in her mouth, the rest sticking out, kicking
    F.t++; P.push = 2; P.pushV = 0; P.y = Math.max(P.y, Math.min(Bd - P.h, F.holdY + F.t * 0.8)); P.vy = Math.max(P.vy, 0);
    const shake = Math.sin(F.t * 0.6) * (F.t > BIGFISH_GULP - 14 ? 2.5 : 1);                   // she tries; he won't go down
    F.x = (F.dir > 0 ? P.x + 3 - F.w : P.x + 7) + shake; F.y = Math.min(Bd - F.h - 1, P.y - 7);   // her snout shut round the middle of him
    if(F.t % 14 === 0) burst(bigFishMouth(F).x, F.y + 10, '#c8f4ff', 1);
    if(F.t >= BIGFISH_GULP){                                 // ptoo: he shoots out of her mouth
      F.mode = F.cfg.once ? 'gone' : 'recover'; F.cool = 150; F.t = 0; F.spat = 16; P.push = 34; P.pushV = F.dir * 2.8; P.vy = -2;
      SND.sfx('splash', 1.5, kitPan(cx), 0.7); SND.sfx('drop', 0.7);
      const m = bigFishMouth(F); for(let k = 0; k < 8; k++) burst(m.x, m.y, '#c8f4ff', 1); if(F.cfg.once) F.dir = -1; }
    return; }
  const hid = !!F.cfg.hides && isHidden();                  // (the Reef: hidden in weed, she doesn't see him, and grumbles past)
  if(hid && !F.passed && Math.abs(px - cx) < 40){ F.passed = true; bigFishGrumble(F); }
  if(F.passed && Math.abs(px - cx) > 120) F.passed = false;
  const wants = inW && !hid && F.cool <= 0 && !JELLY.away && !(F.cfg.shy && F.cfg.shy()) && Math.abs(px - cx) < 150;   // she's coming for him
  if(wants){ F.mode = 'hunt'; F.dir = Math.sign(px - cx) || F.dir; F.x += F.dir * 1.05; F.y += Math.max(-0.8, Math.min(0.8, py - 6 - cy)); }
  else { F.mode = 'patrol'; F.x += F.dir * 0.45; if(F.x < F.cfg.x0){ F.x = F.cfg.x0; F.dir = 1; } if(F.x + F.w > F.cfg.x1){ F.x = F.cfg.x1 - F.w; F.dir = -1; }
    F.y += (W + 14 + Math.sin(frame * 0.02) * 6 - F.y) * 0.02; }
  F.y = Math.max(W + 2, Math.min(Bd - F.h - 1, F.y));
  if(wants && F.cfg.sting && stingReady() && ov(P.x - 6, P.y, P.w + 12, P.h, F.x + 2, F.y + 2, F.w - 4, F.h - 4) && P.push <= 0){
    const m = bigFishMouth(F); stingAt(m.x, m.y); F.mode = 'stung'; F.t = 0; F.dir = Math.sign(cx - px) || -F.dir; return; }   // her sting, before the gulp
  if(wants && ov(P.x, P.y, P.w, P.h, F.x + 2, F.y + 2, F.w - 4, F.h - 4) && P.push <= 0){
    F.mode = 'gulp'; F.t = 0; F.holdY = P.y; SND.sfx('land', 0.6, kitPan(cx)); SND.sfx('grind', 0.5, kitPan(cx), 0.5); TL('ev', 'gulp', {x: Math.round(cx), carrying: P.carry ? true : undefined}); }   // (carrying: the stone goes too, and washes home)
}
function bigFishPose(F){                             // her performance: which face for what she's doing
  const tail = (frame >> 3) & 3, fin = (frame >> 4) & 1;
  if(F.mode === 'stung') return {eye: F.t < 24 ? 'squeeze' : 'wide', mouth: F.t < 24 ? 'cough' : 'frown', tail: (frame >> 1) & 3, fin: (frame >> 2) & 1};   // stung: eyes shut tight, then fleeing
  if(F.spat > 0) return {eye: 'wide', mouth: 'gape', tail: (frame >> 1) & 3, fin: 1, squash: F.spat > 8 ? -1 : 0};   // ptoo
  if(F.mode === 'gulp') return {eye: 'squeeze', mouth: 'full', tail: (frame >> 2) & 3, fin: (frame >> 2) & 1, cheeks: 1, squash: (F.t >> 3) & 1 ? 1 : 0};   // cheeks full of him
  if(F.grum > 0) return {eye: 'one', mouth: 'grumble', tail: 0, fin: (frame >> 3) & 1};          // one eye open: go away
  if(F.mode === 'recover'){
    if(F.t > (F.cfg.recover || 360) - BIGFISH_TELL) return {eye: 'narrow', mouth: (F.t >> 3) & 1 ? 'grit' : 'frown', tail: (frame >> 2) & 3, fin: 1};   // a shake, a snap: nearly ready
    return {eye: F.cough > 0 ? 'squeeze' : 'shut', mouth: F.cough > 0 ? 'cough' : (F.t >> 4) & 1 ? 'slack' : 'frown', tail: 0, fin: 0, breath: (frame >> 5) & 1}; }   // coughing, gaping
  if(F.mode === 'hunt'){ const near = Math.abs(P.x + 5 - (F.dir > 0 ? F.x + F.w : F.x)) < 34;
    return {eye: near ? 'wide' : 'narrow', mouth: near ? 'gape' : 'open', tail: (frame >> 2) & 3, fin: (frame >> 3) & 1}; }   // the lunge: mouth wide
  return {eye: 'open', mouth: 'frown', tail, fin};
}
function drawBigFish(F){
  if(F.a <= 0) return;
  const img = bigFishArt(bigFishPose(F)), still = F.mode === 'gulp' || F.mode === 'recover';
  const shake = F.mode === 'recover' && F.t > (F.cfg.recover || 360) - BIGFISH_TELL ? ((F.t >> 2) & 1 ? 1 : -1) : 0;   // the head-shake
  const y = Math.round(F.y - BF_OY + (still ? 0 : Math.sin(frame * 0.06)));
  F = {...F, x: F.x + shake};
  ctx.globalAlpha = F.a;
  if(F.dir > 0) ctx.drawImage(img, Math.round(F.x) - BF_OX, y);
  else { ctx.save(); ctx.translate(Math.round(F.x) + F.w + BF_OX, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); ctx.restore(); }
  ctx.globalAlpha = 1;
}

// ── stones he carries, and the sockets they fit (DESIGN.md: the Shallows' level 3; each rule tried by tests/stones.js) ──
// Down beside a stone picks it up; Down again sets it down in front of him, or into a socket there. Carrying, he
// walks slower and jumps lower, and Jelly can't open the chute (she can't hold him and it: jelly.js). A spout
// still lifts him; a stone dropped into a blowing spout rides it up and is tipped off at the top (spout.out).
// A socket makes its spout blow while a stone sits in it. Sockets on one pipe share their water: two stones on a
// pipe and every spout on it sputters (a clear "no", no harm: lift one out). A stone can never be lost: one
// that falls out of reach (C.lost(stone), or out of the level) is washed back home.
// C = {stones: [newCarryStone], sockets: [newSocket], spouts, lost(stone), onSeat(socket, ok), onSputter(pipe),
//      pinned(stone) (it can't be lifted now), onPinned(stone) (he tried)}
// The tide (the Reef): a level's C.current(x) (px a frame, + east) rolls a loose stone along the bottom once it's
// stronger than CARRY_GRIP; a stone rolling over an empty socket drops into it. Carrying one, he's anchored: a level
// whose tide pushes him leaves him be while P.carry (the Reef's level 1)
const CARRY_GRIP = 0.15, CARRY_ROLL = 2.2;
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
  for(const s of C.stones){ Object.assign(s, {x: s.home.x - 4, y: s.home.y - 9, vx: 0, vy: 0, held: false, socket: null, wash: 0, gulp: false, spatT: 0});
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
function carrySeat(C, s, k, quiet){ k.stone = s; s.socket = k; s.x = k.x - 4; s.y = k.y - 9;
  const ok = !socketSputters(C, k); SND.sfx(ok ? 'chime' : 'hum', ok ? 1.1 : 0.5, kitPan(k.x), 0.7);
  if(!quiet) TL('ev', 'seat', {i: C.sockets.indexOf(k), stone: C.stones.indexOf(s), ok});   // (the play log: a stone set, and whether it works)
  if(C.onSeat) C.onSeat(k, ok); }
function carryPutDown(C){                            // set it down: into a socket in front of him, or on the ground
  const s = P.carry; if(!s || s.keep) return;                   // (a level can call it too: he puts it down to watch a scene)
  const fx = P.x + P.w / 2 + P.dir * 9, feet = P.y + P.h;
  const k = C.sockets.find(k => !k.stone && Math.abs(k.x - fx) < 11 && Math.abs(k.y - feet) < 3);
  s.held = false; P.carry = null; s.vx = 0; s.vy = 0;
  if(k) carrySeat(C, s, k);
  else { TL('ev', 'drop', {stone: C.stones.indexOf(s)});   // (the play log: put down, not in a socket)
    s.x = P.dir > 0 ? P.x + P.w + 1 : P.x - 9; s.y = feet - 9;
    if(LEVEL.colliders.some(c => c.t === 'g' && ov(s.x, s.y, 8, 8, c.x, c.y, c.w, c.h))) s.x = P.x + 1;   // against a wall: at his feet
    SND.sfx('land', 1.3, kitPan(s.x), 0.5); }
}
function updateCarry(C){
  const d = !!(K['ArrowDown'] || K['KeyS'] || touchCrouch), edge = d && !C.prev; C.prev = d;
  if(edge && P.grnd && carryTakesDown(C)){            // (only then: away from stones, Down crouches as ever)
    if(P.carry){ if(!P.carry.keep) carryPutDown(C); }   // (keep: not a stone, never set down, e.g. the Terraces' end: her, in his arms)
    else if(!stoneNear(C)){ const s = stoneNear(C, true); if(s){ TL('ev', 'pinned', {stone: C.stones.indexOf(s)}); if(C.onPinned) C.onPinned(s); } }   // he tries, and it won't come
    else { const s = stoneNear(C);
      if(s){ TL('ev', 'lift', {stone: C.stones.indexOf(s), from: s.socket ? C.sockets.indexOf(s.socket) : undefined});   // (the play log: from a socket, which)
        if(s.socket){ s.socket.stone = null; s.socket = null; } s.held = true; P.carry = s; P.vx = 0; SND.sfx('grind', 1.6, kitPan(s.x), 0.4); } }
    if(touchCrouch) setTouchCrouch(false);            // a touch screen's Down is a toggle: let it go after the lift
  }
  for(const s of C.stones){
    if(s.held){ s.x = P.x + P.w / 2 - 4 + P.dir * 7; s.y = P.y + 2; continue; }   // in his hands, in front of his chest
    if(s.socket || s.gulp) continue;                  // (gulp: inside something, e.g. a fish's mouth: a level handles it)
    if(s.wash){ if(++s.wash === 30){ s.x = s.home.x - 4; s.y = s.home.y - 9; s.vx = s.vy = 0; SND.sfx('splash', 1.2, kitPan(s.x), 0.4); }
      if(s.wash >= 60) s.wash = 0; continue; }
    const wet = LEVEL.water && s.y + 9 > LEVEL.water && (!LEVEL.waterX || (s.x > LEVEL.waterX[0] && s.x < LEVEL.waterX[1]));
    s.vy = Math.min(s.vy + G, wet ? 1.6 : MAXFALL);
    if(C.current && wet){ const c = C.current(s.x + 4); s.roll = Math.abs(c) > CARRY_GRIP ? c * CARRY_ROLL : 0; s.vx = s.roll; }   // the tide rolls it
    for(const S of C.spouts || []) if(S.k > 0.6 && s.x + 8 > S.x + 3 && s.x < S.x + S.w - 3 && s.y + 9 > S.top - 6 && s.y < S.base){
      if(s.y + 9 > S.top + 4) s.vy = -2.6; else { s.vy = Math.min(s.vy, 0); s.vx = (S.out || 1) * 1.2; } }   // up, and tipped off at the top
    const r = step({x: s.x, y: s.y, w: 8, h: 9, vx: s.vx, vy: s.vy});
    s.x = r.x; s.y = r.y; s.vy = r.vy; s.vx = r.grnd ? 0 : r.vx;
    if(s.roll && r.grnd){ const k = C.sockets.find(k => !k.stone && Math.abs(s.x + 4 - k.x) < 3 && Math.abs(s.y + 9 - k.y) < 2);   // rolled over an
      if(k){ s.roll = 0; carrySeat(C, s, k); continue; } }                                                                         // empty socket: in it drops
    if(r.grnd){ const mid = s.x + 4, c = LEVEL.colliders.find(c => Math.abs(c.y - (s.y + 9)) < 1 && s.x + 8 > c.x && s.x < c.x + c.w);   // over an edge, its
      if(c && (mid < c.x || mid > c.x + c.w)) s.x += mid < c.x ? -0.6 : 0.6; }                                                    // middle unheld: it topples off
    if(s.y > LEVEL.h || (C.lost && C.lost(s))){ s.wash = 1; SND.sfx('drop', 0.8, kitPan(s.x), 0.4); }
  }
  for(const k of C.sockets) if(k.stone && socketSputters(C, k)){ if(k.sput++ % 34 === 0) SND.sfx('drop', 0.55, kitPan(k.x), 0.5); } else k.sput = 0;
}
// How they look (made to read on a phone): her glyph on a stone is always lit, breathing, with a soft glow round it;
// carried, brighter; seated in a socket that blows, brightest. A socket is a carved cradle in the ground with a lit
// post at each end, and while it's empty the outline of a stone hangs over it in her light with motes rising from
// it (stronger while he carries one): here it goes.
const carryGlowAt = (x, y, r, a, col) => { const ga = ctx.globalAlpha; visGlow(x, y, r, a * ga, col); ctx.globalAlpha = ga; };
const carryBreath = (x, sp) => 0.5 + 0.5 * Math.sin(frame * sp + x * 0.1);
function carryStoneAt(s, C){ const sput = s.socket && socketSputters(C, s.socket), jit = sput ? ((frame >> 1) & 1) : 0;
  return {x: Math.round(s.x), y: Math.round(s.y) - jit, sput, on: s.socket && !sput, br: carryBreath(s.home.x, 0.06)}; }
function carryStoneLit(s, C, over){                   // her glyph and its glow (over: drawn again over a level's dark)
  const {x, y, sput, on, br} = carryStoneAt(s, C);
  const glow = sput ? 0 : on ? 0.55 + 0.15 * br : s.held ? 0.38 : 0.2 + 0.1 * br;
  if(glow && !over) carryGlowAt(x + 3.5, y + 4.5, on ? 13 : 10, glow, JELLY_COL[1]);                 // (behind the stone)
  if(glow && over) carryGlowAt(x + 3.5, y + 4.5, on ? 11 : 8, glow * 0.6, JELLY_COL[1]);
  const ga = ctx.globalAlpha;
  ctx.fillStyle = sput ? ((frame >> 2) & 1 ? '#ff9a7a' : '#a04a3a') : on || s.held ? '#e8fffa' : JELLY_COL[0];
  if(!sput && !on && !s.held) ctx.globalAlpha = ga * (0.75 + 0.25 * br);
  for(const [gx, gy] of STONE_GLYPH) ctx.fillRect(x + gx, y + gy, 1, 1);
  ctx.globalAlpha = ga;
  if(on) carryGlowAt(x + 3.5, y + 4.5, 6, 0.35 + 0.2 * br, JELLY_COL[0]);                            // and over its face, seated
}
function drawCarryStone(s, C){
  if(s.wash){ ctx.globalAlpha = s.wash < 30 ? 1 - s.wash / 30 : (s.wash - 30) / 30; }
  const {x, y} = carryStoneAt(s, C);
  STONE_ROWS.forEach((r, j) => { for(let k = 0; k < 7; k++){ const c = r[k]; if(c === '.') continue;
    ctx.fillStyle = c === 'd' ? '#3a3a44' : (k < 3 ? '#8a8694' : '#6a6674'); ctx.fillRect(x + k, y + j, 1, 1); } });
  carryStoneLit(s, C);
  if(s.held){                                         // his hands round it: the near one on the side by him, the far
    const d = P.dir, nx = d > 0 ? x - 1 : x + 7, fx = d > 0 ? x + 6 : x;   // fingers over the front
    const hand = (hx, hy, c, hi) => { ctx.fillStyle = HERO_PAL.k; ctx.fillRect(hx - 1, hy - 1, 3, 4); ctx.fillStyle = c; ctx.fillRect(hx, hy, 1, 2); ctx.fillStyle = hi; ctx.fillRect(hx, hy, 1, 1); };
    hand(fx, y + 3, HERO_PAL.r, HERO_PAL.R); hand(nx, y + 5, HERO_PAL.O, HERO_PAL.y);
  }
  ctx.globalAlpha = 1;
}
function socketLit(C, k){                             // a socket's lights: its posts' tips; empty, the stone's outline and motes
  const on = socketOn(C, k), sput = socketSputters(C, k), x = k.x, y = k.y, br = carryBreath(x, 0.07) ;
  ctx.fillStyle = sput ? ((frame >> 2) & 1 ? '#ff9a7a' : '#7a3a30') : on ? '#e8fffa' : JELLY_COL[0];
  for(const px of [x - 8, x + 6]){ ctx.fillRect(px, y - 6, 2, 1); ctx.fillRect(px + (px < x ? 1 : 0), y - 4, 1, 2); }
  if(k.stone){ if(on) carryGlowAt(x, y - 2, 9, 0.3 + 0.15 * br, JELLY_COL[1]); return; }
  const want = !!P.carry, a = (want ? 0.65 : 0.45) + (want ? 0.3 : 0.25) * br;                        // empty: waiting for one
  carryGlowAt(x, y - 4, want ? 14 : 10, want ? 0.4 : 0.22, JELLY_COL[1]);
  const ga = ctx.globalAlpha; ctx.globalAlpha = ga * a; ctx.fillStyle = JELLY_COL[0];
  const x0 = x - 4, y0 = y - 9;
  STONE_ROWS.forEach((r, j) => { for(let i = 0; i < 7; i++){ if(r[i] === '.') continue;             // the stone's outline, in her light
    const edge = j === 0 || j === STONE_ROWS.length - 1 || i === 0 || i === 6 || r[i - 1] === '.' || r[i + 1] === '.' || (STONE_ROWS[j - 1] || '')[i] === '.';
    if(edge) ctx.fillRect(x0 + i, y0 + j, 1, 1); } });
  ctx.globalAlpha = ga * a * 0.7; for(const [gx, gy] of STONE_GLYPH) ctx.fillRect(x0 + gx, y0 + gy, 1, 1);
  for(let i = 0; i < 3; i++){ const u = ((frame * (want ? 0.012 : 0.008) + i / 3 + x * 0.013) % 1);   // motes rising off it
    ctx.globalAlpha = ga * (1 - u) * (want ? 0.9 : 0.6); ctx.fillRect(Math.round(x - 3 + i * 3 + Math.sin(u * 6 + i) * 1.5), Math.round(y - 4 - u * 18), 1, 1); }
  ctx.globalAlpha = ga;
}
function drawSocket(C, k){                            // a carved cradle cut in the ground, a post at each end
  const x = k.x, y = k.y;
  ctx.fillStyle = '#1a1820'; ctx.fillRect(x - 7, y - 2, 14, 3);
  ctx.fillStyle = '#3a3a44'; ctx.fillRect(x - 6, y - 1, 12, 1);
  for(const px of [x - 8, x + 6]){ ctx.fillStyle = '#3a3a44'; ctx.fillRect(px, y - 5, 2, 5); ctx.fillStyle = '#6a6674'; ctx.fillRect(px, y - 5, 1, 4); }
  socketLit(C, k);
}
// In a dark level, call this after its darkness (its drawGlow, in screen space): the lights come through it
function drawCarryLit(C, cx, cy){
  ctx.save(); ctx.translate(-cx, -cy);
  for(const k of C.sockets) socketLit(C, k);
  for(const s of C.stones) if(!s.wash && !s.gulp) carryStoneLit(s, C, true);
  ctx.restore();
}
function drawCarry(C){                                // sockets, pipes, homes, and the stones not in his hands
  const byPipe = {};
  for(const k of C.sockets) if(k.pipe !== undefined) (byPipe[k.pipe] = byPipe[k.pipe] || []).push(k);
  for(const p in byPipe){ const ks = byPipe[p], bad = ks.filter(k => k.stone).length > 1;    // the pipe: a lit crack under the ground
    for(let i = 1; i < ks.length; i++){ const a = ks[i - 1], b = ks[i];
      for(let x = a.x; x <= b.x; x += 2){ const on = bad ? ((frame >> 2) & 1) : ks.some(k => k.stone);
        ctx.fillStyle = on ? (bad ? '#ff9a7a' : JELLY_COL[1]) : '#2e4a52'; ctx.fillRect(x, a.y + 3 + ((x >> 3) & 1), 1, 1); } } }
  for(const k of C.sockets) drawSocket(C, k);
  for(const s of C.stones){ if(s.held || s.gulp) continue;
    const away = s.socket || Math.abs(s.x + 4 - s.home.x) > 2 || Math.abs(s.y + 9 - s.home.y) > 2;
    if(away){ ctx.fillStyle = 'rgba(138,255,232,0.25)'; ctx.fillRect(s.home.x - 4, s.home.y, 8, 1); }   // where it came from
    drawCarryStone(s, C); }
}

// ── the alien door (DESIGN.md: her keys, in every area; first seen at the landing's end). A slab of dark stone with
// lit bands, set in rock. When he comes near it on the ground she reaches out from his back (drawAlienDoorReach)
// and touches its lock; it lights, and slides up into the rock. It is itself a solid: push it into L.solids.
//   const D = newAlienDoor({x, y, w, h, near})   alienDoorReset(D) in play.start; updateAlienDoor(D) in play.update;
//   drawAlienDoor(D) in drawWorld; drawAlienDoorReach(D) in drawWorldFront. D.reach (0..1), D.open (frames), D.h
//   from: 1 if he comes at it from the east (its right); the default, from the west. Only when he stands beside it,
//   on its floor (not on rock above it)
function newAlienDoor(o){ return {w: 12, h: 60, near: 30, ...o, t: 'g', mat: 'door', y0: o.y, h0: o.h || 60, reach: 0, open: 0}; }
function alienDoorReset(D){ D.y = D.y0; D.h = D.h0; D.reach = 0; D.open = 0; }
function updateAlienDoor(D){
  if(D.reach === 0 && P.grnd && !JELLY.away && P.x + P.w > D.x - (D.from > 0 ? 0 : D.near) && P.x < D.x + D.w + (D.from > 0 ? D.near : 0)
     && P.y + P.h > D.y0 - 4 && P.y < D.y0 + D.h0){ D.reach = 0.001; P.vx = 0; }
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
  const ly = Math.max(D.y + 4, D.y + D.h - 34);                                  // the lock: where her tentacle touches
  ctx.fillStyle = glow > 0 || (frame >> 4) & 1 ? '#8affe8' : '#3a7a84'; ctx.fillRect(D.x + 4, ly, 4, 4);
  if(glow > 0) visGlow(D.x + 6, ly + 2, 12, 0.3 * glow, JELLY_COL[1]);
}
function drawAlienDoorReach(D){
  if(D.reach > 0 && D.h > 0 && (D.reach < 1 || D.open < 40)) drawTentacle(D.x + 6, Math.max(D.y + 6, D.y + D.h - 32), D.reach);
}

// ── the makers' well (level 3's well; level 4 begins falling out of its foot). One drawing, so the two can't drift apart.
// A shaft lined with the dark stone of her doors, cracked and stained, rings of faint light set into it going down
// into the dark. makersShaftImg(w, h, lip): its walls, painted once (lip: its top, with the moss and the cracks; level
// 4 sees only the deep, where it is all the same). drawShaftRings(x, w, top, bottom, per): the rings, a pulse running
// down them every per frames (faster once the conch has fallen: it's calling)
function makersShaftImg(w, h, lip){
  const T = new Pix(w, h);
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    const deep = lip ? Math.min(1, y / 140) : 1, panel = x % 8 === 0, ring = (y - 6) % 14 === 0 || (y - 6) % 14 === 1;
    let c = shBand(['#0c1218', '#121a22', '#18242e', '#1e2e38'], 0.85 - deep * 0.7 - (x < 2 || x > w - 3 ? 0.3 : 0) + (x === 2 ? 0.2 : 0));
    if(panel && !ring) c = '#0a0e14';                                                     // the seams between its panels
    if(ring) c = (y - 6) % 14 === 0 ? '#1c3a40' : '#0e1a20';                              // a ring channel (lit per frame)
    if(hash2(x, y * 3) < 0.05 && deep < 0.6) c = '#26302e';                               // stains, dripping from the rim
    T.set(x, y, c); }
  if(lip){
    for(const [x0, y0, len] of [[5, 3, 9], [17, 22, 7], [10, 40, 8], [3, 52, 5]]){        // cracks, wandering down
      let x = x0; for(let j = 0; j < len; j++){ T.set(x, y0 + j, '#05080c'); if(hash2(x0, j) < 0.4) x += hash2(j, x0) < 0.5 ? -1 : 1; } }
    for(let x = 0; x < w; x++) for(let j = 0; j < 1 + Math.floor(hash2(x, 99) * 5); j++) T.set(x, j, hash2(x, j) < 0.5 ? '#2e4a30' : '#1e3424'); }   // moss over the lip
  return T.done();
}
// drawMakersWellMouth(W, lit): round its mouth worn paving, a weathered lip, and two standing stones of her doors'
// dark stone with lit bands, one broken off long ago (lit: brighter, the conch calling)
function drawMakersWellMouth(W, lit0){                  // W {x, w, y}: the paving, the lip and the standing stones round its mouth
  const y = W.y, lit = 0.35 + 0.25 * Math.sin(frame * 0.04) + (lit0 ? 0.4 : 0);
  for(let x = W.x - 16; x < W.x + W.w + 16; x++){ if(x >= W.x && x < W.x + W.w) continue;   // worn paving, flush with the rock
    const seam = (x - W.x + 64) % 8 === 0, wear = hash2(x, 7);
    ctx.fillStyle = seam ? '#2a2630' : wear < 0.2 ? '#5a5662' : x < W.x ? '#76727e' : '#6a6672'; ctx.fillRect(x, y, 1, 2);
    if(!seam && wear > 0.85){ ctx.fillStyle = '#3a8a7a'; ctx.fillRect(x, y + 1, 1, 1); } }   // a fleck of old inlay
  for(const x of [W.x - 3, W.x + W.w]){ ctx.fillStyle = '#8a8694'; ctx.fillRect(x, y - 2, 3, 2); ctx.fillStyle = '#4a4652'; ctx.fillRect(x, y - 1, 3, 1);   // the lip
    ctx.fillStyle = `rgba(120,255,230,${(lit * 0.7).toFixed(2)})`; ctx.fillRect(x + 1, y - 2, 1, 1); }
  const pylon = (px, h, broken) => {                     // dark stone of her doors on a weathered plinth, a carved cap, bands of light
    const top = y - h;
    ctx.fillStyle = '#5e5a68'; ctx.fillRect(px - 1, y - 3, 8, 3); ctx.fillStyle = '#7a7684'; ctx.fillRect(px - 1, y - 3, 8, 1);   // the plinth
    for(let j = top; j < y - 3; j++){ const jag = broken && j < top + 3 ? Math.floor(hash2(px, j) * 3) : 0;
      ctx.fillStyle = '#0c1218'; ctx.fillRect(px + jag, j, 6 - jag, 1);
      ctx.fillStyle = '#22323c'; if(!jag) ctx.fillRect(px + 1, j, 1, 1);                     // lit down its left side
      if(hash2(px + 3, j) < 0.08){ ctx.fillStyle = '#26302e'; ctx.fillRect(px + 3, j, 1, 1); } }   // stains
    for(let j = top + (broken ? 5 : 6); j < y - 5; j += 5){ ctx.fillStyle = `rgba(120,255,230,${lit.toFixed(2)})`; ctx.fillRect(px + 2, j, 3, 1); ctx.fillStyle = '#1c3a40'; ctx.fillRect(px + 2, j + 1, 3, 1); }
    if(!broken){ ctx.fillStyle = '#6a6674'; ctx.fillRect(px - 1, top - 2, 8, 2); ctx.fillStyle = '#8a8694'; ctx.fillRect(px, top - 3, 6, 1); ctx.fillRect(px - 1, top - 2, 3, 1);   // the cap
      ctx.fillStyle = `rgba(120,255,230,${(lit * 0.9).toFixed(2)})`; ctx.fillRect(px + 2, top + 2, 2, 2); }                                    // her glyph's bell, lit
    else { ctx.fillStyle = '#6a6674'; ctx.fillRect(px + 9, y - 3, 7, 3); ctx.fillStyle = '#8a8694'; ctx.fillRect(px + 9, y - 3, 7, 1);   // the cap, fallen beside it
      ctx.fillStyle = '#0c1218'; ctx.fillRect(px + 10, y - 5, 4, 2); } };
  pylon(W.x - 14, 26, false);                                                            // whole
  pylon(W.x + W.w + 7, 16, true);                                                        // broken off, long ago
  visGlow(W.x - 11, y - 22, 7, 0.16 * lit, JELLY_COL[1]); visGlow(W.x + W.w + 10, y - 10, 5, 0.1 * lit, JELLY_COL[1]);
}
function drawShaftRings(x, w, top, bottom, per, a0 = 0.18){
  const run = (frame % per) / per;
  for(let ry = top + 6, i = 0; ry < bottom; ry += 14, i++){
    const u = i / 12, near = Math.max(0, 1 - Math.abs(run * 1.4 - u) * 4), a = a0 + near * 0.7;
    ctx.fillStyle = `rgba(120,255,230,${a.toFixed(2)})`; ctx.fillRect(x + 2, ry, w - 4, 1);
    if(near > 0.3) visGlow(x + w / 2, ry, 8, 0.2 * near, JELLY_COL[1]); }
}


// ── his air (HOMEBOUND's, game/level4.js there, rebuilt for the Shallows' level 4; the Reef's too): it drains while
// his head is under the water and fills where the level says (fill(L): how much a frame, 0 for none), and where he
// stood filling is remembered. Under a quarter, the helmet's chirp (faster under a tenth). The first time it runs low
// Jelly reaches for his helmet and draws back: she can't, not yet (breath is the Deep Run's); with touch, her tentacle
// reaches his helmet's glass and rests there a moment before she draws it back (the Reef: nearer to it). At nothing he
// blacks out (onOut(L): what the level puts right, e.g. a stone sent home), and wakes at the last air he breathed.
// A level runs updateAir(L) in its update, airTick(L) in its tick (held while out), drawAirHUD(L), drawAirReach(L).
// airOff(L) switches it off for a scene where he mustn't run out (the Crags' rush, the owner's: "I don't want him to"
// suffocate, nor "the game to break"): it stops draining, its warning and her reach go, the bar fades out over half
// a second; airLevel(L) is what the heartbeat should hear (full, while off). airOff(L, false) switches it back on.
// newAir({check: {x, y} (where he wakes if he never breathed), secs (a breath; 25), fill(L), headOut(L) (no bubbles
// then), onOut(L), touch})
function newAir(o){ return {o2: 1, out: 0, beep: 0, low: false, reach: null, check: o.check, secs: o.secs || 25, fill: o.fill, headOut: o.headOut, onOut: o.onOut, touch: !!o.touch}; }
function airOff(L, on = true){
  const A = L.air; if(!A) return; A.off = on;
  if(on){ A.offAt = frame; A.reach = null; if(toastT > 0 && toast === 'LOW ON AIR!') showToast(null); }
}
const airLevel = L => !L.air || L.air.off ? 1 : L.air.o2;
function updateAir(L){
  const A = L.air;
  if(A.out > 0 || A.off) return;                              // (blacked out: the held frames run it, airTick; off: nothing)                                       // (blacked out: the held frames run it, airTick)
  const fill = A.fill(L);
  if(fill){ A.o2 = Math.min(1, A.o2 + fill); A.beep = 0;
    if(P.grnd) A.check = {x: P.x, y: P.y + P.h}; }
  else A.o2 -= 1 / (A.secs * 60);
  if(A.o2 < 0.25 && !fill && ++A.beep >= (A.o2 < 0.1 ? 24 : 48)){ A.beep = 0; SND.sfx('o2'); }
  if(A.o2 < 0.3 && !A.low){ A.low = true; A.reach = {t: 0}; showToast('LOW ON AIR!', 160); }
  if(A.reach && ++A.reach.t > (A.touch ? 120 : 90)) A.reach = null;
  if(A.o2 <= 0){ A.o2 = 0; A.out = 1; A.reach = null; TL('reset', 'blackout'); SND.sfx('drop');
    if(A.onOut) A.onOut(L); }
  if(frame % (fill ? 40 : 14) === 0 && !(A.headOut && A.headOut(L))) burst(P.x + 5 + P.dir * 3, P.y + 4, '#c8f4ff', 1);   // his bubbles
}
function airTick(L){                                          // blacked out: fade, wake at the last air, fade back
  const A = L.air; if(!A || !A.out) return;
  A.out++; P.vx = 0;
  if(A.out === 70){ P.x = A.check.x; P.y = A.check.y - P.h; P.vy = 0; P.grnd = true; A.o2 = 1;
    camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); }
  if(A.out >= 130) A.out = 0;
}
function airReachK(A){                                        // how far her tentacle is out to his helmet (0-1)
  const R = A.reach; if(!R) return 0; const t = R.t;
  if(A.touch) return t < 30 ? ease(t / 30) : t < 80 ? 1 : 1 - ease((t - 80) / 40);                  // to the glass, resting there, back
  return t < 30 ? ease(t / 30) * 0.85 : t < 55 ? 0.85 + Math.sin(t * 0.8) * 0.04 : 0.85 * (1 - ease((t - 55) / 35));   // trembling short of it
}
function drawAirReach(L){                                     // her tentacle towards his helmet, and back
  const A = L.air; if(!A || !A.reach) return;
  const k = airReachK(A);
  if(A.touch && A.reach.t === 30) SND.sfx('glint', 0.6, 0, 0.5);   // (a tap on the glass)
  if(k > 0.02) drawTentacle(P.x + 5 + P.dir * 2, P.y + 2, k, 4);
}
function drawAirHUD(L){                                       // the bar, HOMEBOUND's, top left (off: fading out)
  const A = L.air, fade = A.off ? 1 - (frame - (A.offAt === undefined ? -1e9 : A.offAt)) / 30 : 1; if(fade <= 0) return;
  if(fade < 1){ ctx.globalAlpha = fade; drawAirHUDBar(A); ctx.globalAlpha = 1; } else drawAirHUDBar(A);
}
function drawAirHUDBar(A){
  const x = 26, y = 6, w = 80, lo = A.o2 < 0.25, fl = lo && (frame >> 3) & 1;
  ctx.fillStyle = 'rgba(4,8,18,0.75)'; ctx.fillRect(x - 22, y - 1, w + 26, 8);
  px('AIR', x - 20, y, lo ? (fl ? '#ff5a4a' : '#ffb0a0') : '#8adfff');
  ctx.fillStyle = '#0a1a2a'; ctx.fillRect(x, y, w, 5);
  ctx.fillStyle = lo ? (fl ? '#ff3a2a' : '#c84a3a') : '#4ac8ff'; ctx.fillRect(x, y, Math.round(w * A.o2), 5);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y, Math.round(w * A.o2), 1);
  if(A.out > 0){ const a = A.out < 60 ? A.out / 60 : A.out < 80 ? 1 : Math.max(0, (130 - A.out) / 50);
    ctx.fillStyle = `rgba(0,0,0,${a.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH);
    if(A.out > 20 && A.out < 80) pxc('YOU BLACK OUT...', 96, '#8adfff'); }
}

// ── lancers (the Reef): long dark fish, barracuda-thin, that hang still in the water facing one way. When he is in
// their line (in front of them, at their height, in reach, in the water, not hidden, nothing between) they curl back
// into an S, the tell: fins flaring orange, a rising tick; then they dart straight along that line. Step out of the
// line while one curls and the dart misses; it glides back to where it hung and waits a while before it will curl
// again. A dart that would reach him is met by her sting (game/sting.js): it jolts and flees, for good.
// newLancer({x (its nose), y (its middle), dir (-1 faces left), range (how far it darts; 110), band (how far above
// and below its line it sees; 6)}); lancerReset, updateLancer, drawLancer
const LANCER_COIL = 36, LANCER_SPEED = 4.2, LANCER_LEN = 18;
const LANCER_MEET = 22;                                         // px short of him that her sting meets a dart
const LANCER_KNOCK = {t: 7, v: 1.6};                            // her sting's jolt: a step back (about 11px), no more
const LANCER_TURN = 16, LANCER_BACK = 0.6;                     // frames to turn about (the tell); how far behind it senses him (of its range)
const LANCER_SWEPT = 0.55, LANCER_HOME = 0.45;                 // a tide past this sweeps a drifting lancer; how slowly it swims home
// Either side: behind one (nearer than along its gaze) it turns about (the turn its tell), then coils as ever; one
// that misses swims home nose first, then faces where he was.
// cfg.drift(x): the level's tide where it hangs (px a frame): past LANCER_SWEPT it's swept along, tumbling and blind,
// then swims home slowly, blind, and turns to face its way again. lancerScatter(F): something drives it off (not her)
function newLancer(o){ return {cfg: {range: 110, band: 6, ...o}}; }
function lancerScatter(F){ if(F.mode === 'gone' || F.mode === 'stung' || F.mode === 'scatter') return; F.mode = 'scatter'; F.t = 0; F.dir = F.cfg.dir; }
function lancerReset(F){ Object.assign(F, {x: F.cfg.x, y: F.cfg.y, dir: F.cfg.dir, mode: 'hang', t: 0, cool: 0, a: 1, from: F.cfg.x, slow: false, idle: 0, to: F.cfg.dir, face: F.cfg.dir}); }
// lancerSees: 'ahead' (along its gaze), 'behind' (it senses him at its tail, nearer: it turns about first, the
// turn its tell), or false
function lancerSees(F){
  const W = LEVEL.water, dx = (P.x + P.w / 2 - F.x) * F.dir, b = F.cfg.band;
  if(P.y + P.h <= W + 4 || isHidden() || dx > F.cfg.range || dx < -F.cfg.range * LANCER_BACK) return false;
  if(!(P.y < F.y + b && P.y + P.h > F.y - b)) return false;
  const x0 = Math.min(F.x, P.x + P.w / 2), x1 = Math.max(F.x, P.x + P.w / 2);           // nothing in the way
  if(LEVEL.colliders.some(c => c.x < x1 && c.x + c.w > x0 && c.y < F.y + 1 && c.y + c.h > F.y - 1)) return false;
  return dx >= -2 ? 'ahead' : 'behind';
}
function lancerTurn(F, to){ F.mode = 'turn'; F.t = 0; F.to = to; SND.sfx('flick', 0.4, kitPan(F.x), 0.4); }
function updateLancer(F){
  if(F.mode === 'gone') return;
  if(F.cool > 0) F.cool--;
  const cur = F.cfg.drift ? F.cfg.drift(F.x) : 0;                                         // the tide, where it carries them
  if(F.cfg.drift && (F.mode === 'hang' || F.mode === 'back' || F.mode === 'swept') && Math.abs(cur) > LANCER_SWEPT){
    if(F.mode !== 'swept'){ F.mode = 'swept'; F.t = 0; } F.t++; F.x += cur * 1.25; F.y = F.cfg.y + Math.sin(F.t * 0.21) * 2; return; }
  if(F.mode === 'swept'){ F.mode = 'back'; F.t = 0; F.slow = true; }                       // the surge past: it swims home, slowly
  if(F.mode === 'hang'){ F.y = F.cfg.y + Math.sin(frame * 0.05 + F.cfg.x) * 0.6;
    const s = F.cool <= 0 ? lancerSees(F) : false;
    if(s === 'ahead'){ F.mode = 'coil'; F.t = 0; F.idle = 0; SND.sfx('flick', 0.5, kitPan(F.x), 0.5); }
    else if(s === 'behind'){ F.idle = 0; lancerTurn(F, -F.dir); }
    else if(F.dir !== F.cfg.dir && ++F.idle > 120){ F.idle = 0; lancerTurn(F, F.cfg.dir); }   // nothing there: back to its watch
    return; }
  if(F.mode === 'turn'){ F.t++; if(F.t === (LANCER_TURN >> 1)) F.dir = F.to;                // about, nose through its tail
    if(F.t >= LANCER_TURN){ F.mode = 'hang'; F.t = 0; F.cool = 0; } return; }
  if(F.mode === 'coil'){ F.t++; if(F.t % 9 === 0) SND.sfx('flick', 0.5 + F.t / 60, kitPan(F.x), 0.4);   // the tick, rising
    if(F.t >= LANCER_COIL){ F.mode = 'dart'; F.t = 0; F.from = F.x; SND.sfx('swim', 1.6, kitPan(F.x), 0.8); } return; }
  if(F.mode === 'dart'){ F.t++; F.x += F.dir * LANCER_SPEED;
    const nose = F.x, hit = P.y < F.y + 4 && P.y + P.h > F.y - 3 && (F.dir > 0 ? nose >= P.x - 4 && nose <= P.x + P.w : nose <= P.x + P.w + 4 && nose >= P.x);
    const wetP = LEVEL.water !== undefined && P.y + P.h > LEVEL.water + 4;
    const gap = F.dir > 0 ? P.x - nose : nose - (P.x + P.w);                            // (how far its nose is from him)
    if(wetP && stingReady() && P.y < F.y + 4 && P.y + P.h > F.y - 3 && gap < LANCER_MEET && gap > -P.w){   // she meets it short of him:
      stingAt(nose, F.y); F.mode = 'stung'; F.t = 0;                                    // the lash seen reaching out;
      if(P.push <= 0){ P.push = LANCER_KNOCK.t; P.pushV = F.dir * LANCER_KNOCK.v; } return; }   // the jolt stagger him back a step
    if(hit && wetP){
      if(P.push <= 0){ P.push = 22; P.pushV = F.dir * 2.4; SND.sfx('drop');              // (no sting: a shove, as a shoal's;
        if(LEVEL.play.lancerHit) LEVEL.play.lancerHit(F); } }                            //  and what else it costs is the level's)
    const blocked = LEVEL.colliders.some(c => nose > c.x && nose < c.x + c.w && F.y > c.y && F.y < c.y + c.h);
    if(Math.abs(F.x - F.from) >= F.cfg.range || blocked){ F.mode = 'back'; F.t = 0; } return; }
  if(F.mode === 'back'){ const sp = F.slow ? LANCER_HOME : 0.9;                           // missed (or swept): back to where it hung,
    if(F.t++ === 0) F.face = F.dir;                                                      // nose first (blind while it swims)
    F.dir = Math.sign(F.cfg.x - F.x) || F.dir;
    F.x += Math.sign(F.cfg.x - F.x) * Math.min(sp, Math.abs(F.cfg.x - F.x)); F.y += (F.cfg.y - F.y) * 0.1;
    if(Math.abs(F.x - F.cfg.x) < 0.5){ F.x = F.cfg.x; F.mode = 'hang'; F.idle = 0;
      F.dir = F.slow ? F.cfg.dir : F.face;                                                // (a miss: facing where he was, and soon at him again)
      F.cool = F.slow ? 20 : 30; F.slow = false; } return; }
  if(F.mode === 'scatter'){ F.t++; F.x -= F.dir * 1.8; F.y -= 0.9; F.a = Math.max(0, F.a - 0.015); if(F.a <= 0) F.mode = 'gone'; return; }
  if(F.mode === 'stung'){ F.t++;                                                         // jolted, then away, fading
    if(F.t > 10){ F.x -= F.dir * 2.6; F.y += Math.sin(F.t * 0.3) * 0.6; F.a = Math.max(0, F.a - 0.02); }
    if(F.a <= 0) F.mode = 'gone'; }
}
// How a lancer looks: hand-placed at the game's own pixel (the owner's: finer than everything round it jarred; the
// detail kept where it counts): a long fish, its body seven pixels deep at most: an ink outline, the back catching
// the light, a dark scaled back, a rust stripe down its flank (burning orange as it coils), a silver flank, a pale
// belly; a jutting jaw, a red eye (gold, coiling), a gill mark; a raked dorsal fin, a small second one, a pelvic fin,
// a forked tail. Three paintings (calm, coiling, stung). Drawn in slices a pixel wide, each moved by the animation
// (the swim, the coil's S, the turn, the tumble), as the first lancers were.
const LANCER_RES = 1, LANCER_ART = {};
// each body column from the nose: [top, bottom] about the middle (0); then the tail's lobes
const LANCER_COLS = [[0, 0], [-1, 1], [-2, 1], [-2, 2], [-3, 3], [-3, 3], [-3, 3], [-3, 3], [-3, 3], [-3, 3], [-3, 3], [-3, 3], [-2, 2], [-2, 2], [-1, 1], [-1, 1], [-1, 1], [0, 0]];
function lancerArt(kind){
  if(LANCER_ART[kind]) return LANCER_ART[kind];
  const W = LANCER_COLS.length + 3, H = 10, cy = 5;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.cy = cy; const g = cv.getContext('2d');
  const stung = kind === 'stung', hot = kind === 'flare';
  const col = c => { if(!stung) return c; const n = parseInt(c.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, m = (r + gg + b) / 3;
    return '#' + [r, gg, b].map(v => Math.min(255, Math.round(v * 0.35 + m * 0.65 + 20)).toString(16).padStart(2, '0')).join(''); };
  const px = (x, y, c) => { g.fillStyle = col(c); g.fillRect(x, y + cy, 1, 1); };
  const INK = '#0a0e16', LIT = '#8a9cb2', BACK = ['#26324a', '#3a4a62'], STRIPE = hot ? ['#ff8a3a', '#ffb060'] : ['#a8482a', '#7a3a2a'],
    SILVER = '#8a9cb2', BELLY = '#c8d4de', FIN = hot ? '#ff6a2a' : '#8a3a22', FIN2 = hot ? '#ffa060' : '#a8482a', TAIL = '#3a4658';
  // fins: the dorsal raked back (its leading edge lit), a small second, the pelvic below
  [[7, 1, FIN2], [8, 2, FIN], [9, 2, FIN], [10, 1, FIN]].forEach(([x, h, c]) => { for(let k = 1; k <= h; k++) px(x, LANCER_COLS[x][0] - k, k === h && x === 8 ? FIN2 : c); });
  px(13, LANCER_COLS[13][0] - 1, FIN);
  px(11, LANCER_COLS[11][1] + 1, TAIL); px(12, LANCER_COLS[12][1] + 1, TAIL);
  // the body
  LANCER_COLS.forEach(([t, b], x) => {
    if(t === b){ px(x, t, x === 0 ? '#5a6c84' : TAIL); return; }                            // (the jaw's tip, the tail's root)
    px(x, t, INK); px(x, b, INK);
    const rows = b - t - 1, band = rows === 1 ? [STRIPE[x & 1]] : rows === 2 ? [LIT, SILVER] : rows === 3 ? [LIT, STRIPE[x & 1], BELLY] : [LIT, BACK[x % 3 === 0 ? 1 : 0], STRIPE[x & 1], SILVER, BELLY];
    band.forEach((c, k) => px(x, t + 1 + k, c)); });
  px(1, 1, INK); px(2, 2, INK);                                                              // the jaw jutting below
  px(3, -1, hot ? '#ffe0a0' : '#ff4a2a'); px(4, -1, INK);                                     // the eye, and its dark behind
  for(let y = -1; y <= 1; y++) px(6, y, '#1a2232');                                         // the gill mark
  // the tail: a fork, the tips burning as it coils
  const x0 = LANCER_COLS.length;
  [[0, 1], [1, 2], [2, 3]].forEach(([dx, s]) => { const tip = dx === 2 && hot ? '#ff8a3a' : TAIL; px(x0 + dx, -s, tip); px(x0 + dx, s, tip); });
  return LANCER_ART[kind] = cv;
}
function drawLancer(F){
  if(F.mode === 'gone' || F.a <= 0) return;
  const coil = F.mode === 'coil' ? Math.min(1, F.t / 14) : 0, jolt = F.mode === 'stung' && F.t < 10 ? ((F.t >> 1) & 1 ? 1 : -1) : 0;
  const flare = F.mode === 'coil' && (F.t > 8 || (F.t >> 1) & 1), back = coil * 4;
  const sq = F.mode === 'turn' ? Math.max(0.2, Math.abs(Math.cos(Math.PI * F.t / LANCER_TURN))) : 1;   // (turning: end-on, then about)
  const art = lancerArt(F.mode === 'stung' ? 'stung' : flare ? 'flare' : 'calm'), R = LANCER_RES, cy = art.cy;
  const snap = v => Math.round(v * R) / R, was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = F.a;
  for(let c = 0; c < art.width; c++){                                     // nose at c = 0, the tail fork past the body
    const i = c / R, u = Math.min(1, i / (LANCER_LEN - 1));
    const wig = F.mode === 'dart' ? Math.sin(i * 0.9 + frame * 1.2) * 0.6 * u : F.mode === 'back' ? Math.sin(i * 0.5 + frame * 0.3) * 1.1 * u : F.mode === 'hang' || F.mode === 'turn' ? Math.sin(i * 0.5 + frame * 0.12) * 0.4 * u
      : F.mode === 'swept' || F.mode === 'scatter' ? Math.sin(i * 0.4 + F.t * 0.35) * 2.2 * (u - 0.3) : 0;   // (tumbling in the surge, thrashing off)
    const x = snap(F.x - F.dir * (i * sq + back) + jolt), y = snap(F.y + coil * Math.sin(u * Math.PI * 2) * 3 + wig);
    ctx.drawImage(art, c, 0, 1, art.height, x, y - cy, 1, art.height); }
  ctx.imageSmoothingEnabled = was;
  if(F.mode === 'dart') for(let k = 1; k < 4; k++){ ctx.fillStyle = `rgba(200,240,255,${(0.35 - k * 0.08).toFixed(2)})`; ctx.fillRect(Math.round(F.x - F.dir * (LANCER_LEN + 4 + k * 5)), Math.round(F.y) + (k & 1 ? -2 : 2), 4, 1); }   // its wake
  ctx.globalAlpha = 1;
}

// ── blocks (the Reef's level 2: Barnes's third skill, pushing). A square of old stone standing in the level as a solid.
// Walk into one and keep walking: he leans in (B.lean frames: the first time, half a beat), then it gives and slides,
// slower than he walks; let go and it stops. He can't pull, and not with his hands full (a stone), nor one with
// anything on it. Pushed past an edge (its middle over nothing) it tips off and falls, landing heavily: blocks fall
// onto blocks. Nothing is lost: the level's lost(b) says when one is where it can't be brought back, and then it sinks
// into the floor and rises again at its home (b.home: set it when its home changes, e.g. where it first landed).
//   const K = newBlock({x, y (its top), w, h, pal})   push it into L.solids (K.push: its own pace, if heavier); blocksReset(Ks) in play.start;
//   updateBlocks(Ks, {lost(b), lean(b), onPush(b), onLand(b), canPush(b, dir)}) in play.update; drawBlock(b) in drawWorld
const BLOCK_PUSH = 0.55, BLOCK_LEAN = 14, BLOCK_SINK = 34;
function newBlock(o){ return {w: 20, h: 20, ...o, t: 'g', mat: 'stone', start: {x: o.x, y: o.y}}; }
function blocksReset(Ks){ for(const b of Ks) Object.assign(b, {x: b.start.x, y: b.start.y, home: {x: b.start.x, y: b.start.y}, vy: 0, lean: 0, tip: 0, fall: false, sink: 0, moved: false}); P.pushing = 0; P.pushMove = false; }
const blockUnder = (b, x) => LEVEL.colliders.find(c => c !== b && c.t === 'g' && c.h > 0 && Math.abs(c.y - (b.y + b.h)) < 0.6 && c.x <= x && c.x + c.w >= x);
const blockHit = (b, x, y) => LEVEL.colliders.some(c => c !== b && c.t === 'g' && c.h > 0 && ov(x, y, b.w, b.h, c.x, c.y, c.w, c.h));
const blockLoaded = b => LEVEL.colliders.some(c => c !== b && c.t === 'g' && Math.abs(c.y + c.h - b.y) < 0.6 && c.x < b.x + b.w && c.x + c.w > b.x)
  || (P.grnd && Math.abs(P.y + P.h - b.y) < 0.6 && P.x < b.x + b.w && P.x + P.w > b.x);
const blockWet = () => (LEVEL.stepWet || 0) * 0.7;                              // (in the level's room: its reverb)
function updateBlocks(Ks, o = {}){
  P.pushing = 0; P.pushMove = false; let dragged = null;
  const dir = (K['ArrowLeft'] || K['KeyA']) ? -1 : (K['ArrowRight'] || K['KeyD']) ? 1 : 0;
  for(const b of Ks){
    if(b.sink){ b.sink++;                                                    // sinking into the floor, and rising at home
      if(b.sink !== BLOCK_SINK) dragged = dragged || b;                              // grinding down, and up (the drag's scrape)
      if(b.sink === BLOCK_SINK){ if(ov(P.x, P.y, P.w, P.h, b.home.x, b.home.y, b.w, b.h) || Ks.some(c => c !== b && ov(c.x, c.y, c.w, c.h, b.home.x, b.home.y, b.w, b.h))) b.sink--; else { b.x = b.home.x; b.y = b.home.y; } }   // (home taken: it waits)
      if(b.sink >= BLOCK_SINK * 2) b.sink = 0; continue; }
    // falling, or tipping off an edge
    const mid = b.x + b.w / 2, under = blockUnder(b, mid);
    if(!under){ const any = LEVEL.colliders.find(c => c !== b && c.t === 'g' && c.h > 0 && Math.abs(c.y - (b.y + b.h)) < 0.6 && c.x < b.x + b.w && c.x + c.w > b.x);
      const away = any && !b.fall ? (mid < any.x + any.w / 2 ? -1 : 1) : 0;         // over the edge: it tips off (unless a wall's
      if(away && !blockHit(b, b.x + away * 1.2, b.y)){ b.x += away * 1.2; b.tip = away; continue; }   // there: wedged, it stays, pushable)
      if(!away){ b.fall = true; b.vy = Math.min(b.vy + G, 6);
      let y = b.y + b.vy; const land = LEVEL.colliders.filter(c => c !== b && c.t === 'g' && c.h > 0 && c.x < b.x + b.w && c.x + c.w > b.x && c.y >= b.y + b.h - 0.6 && c.y < y + b.h + 0.01);
      if(land.length){ y = Math.min(...land.map(c => c.y)) - b.h; b.fall = false; b.vy = 0; b.tip = 0;
        SND.sfx('land', 0.5, kitPan(b.x), 1.2); SND.sfx('give', 0.7, kitPan(b.x), 1, blockWet()); for(let k = 0; k < 6; k++) burst(b.x + Math.random() * b.w, y + b.h, LEVEL.dust || '#8a8478', 1);
        b.y = y; if(o.onLand) o.onLand(b); }
      else b.y = y;
      if(b.y > LEVEL.h){ b.sink = 1; } continue; } }
    b.fall = false; b.tip = 0;
    if(o.lost && o.lost(b)){ b.sink = 1; continue; }
    // pushing: on its floor, against its face, walking into it
    const feet = P.y + P.h, touching = dir && P.grnd && !P.carry && Math.abs(feet - (b.y + b.h)) < 3 && P.y < b.y + b.h
      && (dir > 0 ? Math.abs(P.x + P.w - b.x) < 0.8 : Math.abs(P.x - (b.x + b.w)) < 0.8);
    if(!touching){ b.lean = Math.max(0, b.lean - 2); continue; }
    P.pushing = dir;
    const need = o.lean ? o.lean(b) : BLOCK_LEAN;
    if(b.lean < need){ if(b.lean === 0 && o.onLean) o.onLean(b); b.lean++; if(b.lean === need) SND.sfx('give', 1, kitPan(b.x), 0.8, blockWet()); continue; }
    if(blockLoaded(b)) continue;                                                  // (something on it: too heavy)
    if(o.canPush && !o.canPush(b, dir)) continue;                                // (the level's say: it won't go that way)
    const nx = b.x + dir * (b.push === undefined ? BLOCK_PUSH : b.push);            // (b.push: a heavier one, slower)
    if(blockHit(b, nx, b.y)) continue;                                            // against a wall: it won't go
    b.x = nx; b.moved = true; P.pushMove = true; if(o.onPush) o.onPush(b);
    dragged = b;
    if(frame % 6 === 0) burst(dir > 0 ? b.x : b.x + b.w, b.y + b.h - 1, LEVEL.dust || '#8a8478', 1);
  }
  SND.drag && SND.drag(dragged ? 1 : 0, dragged ? kitPan(dragged.x) : 0, blockWet());   // one smooth scrape while one moves, easing out as it stops
}
// how it looks: old cut stone of the level's palette (pal: dark to light), chipped at its corners, a crack, worn;
// sinking, it goes down into the floor and comes up again at home
function drawBlock(b){
  const pal = b.pal || ['#1a0e12', '#2e1a1e', '#46282a', '#5e3836', '#7a4a42', '#94604e'];
  let x = Math.round(b.x), y = Math.round(b.y), h = b.h, cut = 0;
  if(b.sink){ const s = b.sink < BLOCK_SINK ? b.sink / BLOCK_SINK : 2 - b.sink / BLOCK_SINK; cut = Math.round(b.h * s); }
  for(let j = 0; j < h - cut; j++) for(let i = 0; i < b.w; i++){
    if((i === 0 || i === b.w - 1) && (j === 0 || j === h - 1)) continue;                      // its corners worn off
    if(hash2(b.start.x + i, j) < 0.05 && (i < 2 || j < 2)) continue;                            // chipped
    const edge = i === 0 || j === 0 || i === b.w - 1 || j === h - 1, lit = j === 1 || i === 1, n = hash2(b.start.x * 7 + i, j * 3 + b.start.y);
    let k = edge ? 0 : lit ? 4 : 2 + (n < 0.3 ? -1 : n > 0.85 ? 1 : 0) + (j > h * 0.6 ? -1 : 0) + (i > b.w * 0.7 ? -1 : 0);
    ctx.fillStyle = pal[Math.max(0, Math.min(pal.length - 1, k))]; ctx.fillRect(x + i, y + cut + j, 1, 1); }
  if(cut < h - 4){ ctx.fillStyle = pal[0]; let cx = x + 6 + (b.start.x % 7); for(let j = 3; j < Math.min(h - 3, h - cut - 1); j++){ ctx.fillRect(cx, y + cut + j, 1, 1); if(hash2(b.start.x, j) < 0.4) cx += hash2(j, b.start.y) < 0.5 ? -1 : 1; } }   // a crack down it
}
// his pose leaning into one: arms out, as if carrying (engine/hero.js: the c_ poses); still while he leans
const PUSH = defineAbility({id: 'push', fields: {pushing: 0, pushMove: false},
  reset(){ P.pushing = 0; P.pushMove = false; },
  pose: () => P.pushing && P.grnd ? (P.pushMove ? 'c_run' + P.anim : 'c_idle') : null});

// ── her light round him in the dark (the Shallows' level 4 first; every dark level the same look). Where it comes
// from (the middle of her body on his back, measured off the hero's sprites); its strength; a smooth teal glow,
// pulsing gently, drawn additive in screen space; and the hole it makes in a level's darkness (JELLY_LIGHT.hole)
const JELLY_LIGHT = {r: 40, hole: 0.6, core: 0.24, mid: 0.09};
const JELLY_LIGHT_TEAL = ['74,224,196', '40,170,150', '26,138,128'];
function jellyLightAt(){ return {x: P.x + (P.dir > 0 ? -1 : 11), y: P.y + P.h - 17}; }
const jellyLightPulse = () => 0.85 + 0.15 * Math.sin(frame * 0.07);
function drawJellyLight(gx, gy, p, m, cols){            // p the pulse, m how strong (0-1), cols three rgb triples (centre to edge)
  const R = JELLY_LIGHT.r, c = cols || JELLY_LIGHT_TEAL, gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, R);
  gr.addColorStop(0, `rgba(${c[0]},${(JELLY_LIGHT.core * p * m).toFixed(3)})`);
  gr.addColorStop(0.4, `rgba(${c[1]},${(JELLY_LIGHT.mid * p * m).toFixed(3)})`); gr.addColorStop(1, `rgba(${c[2]},0)`);
  ctx.fillStyle = gr; ctx.fillRect(gx - R, gy - R, R * 2, R * 2);
}
