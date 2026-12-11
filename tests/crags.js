// The Reef, level 1: THE CRAGS (game/reef1.js, its look in game/reef1-art.js), played with real key presses:
// the way in (his to walk); the tide; the air (breathing on a crag's top, blacking out); the hint; her sting (the
// first a beat, the guard's unavoidable, a small knock back; it tires her); the trough and its stone; the drifters;
// the big fish and the weed; the view of the nest (the focus pulled hard); the nest and its stone; the door; the dark.
//   node tests/crags.js     Every line PASS; last line []. Screenshots tests/out/crags_*.png
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let r;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.go = (n, keys) => { for (let i = 0; i < n; i++) { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); } };
    window.at = (x, bot) => { P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.push = 0; P.carry = null; };
    window.waitPhase = ph => { while (frame % R1_TIDE.period !== ph) go(1); };
    window.hits = () => { const o = PLAY_R1.lancerHit, H = { n: 0 }; LEVEL.play.lancerHit = F => { H.n++; o(F); }; return H; };
    // fresh: the level from its start; skip: past the way in; calm: no tide (for the timed creature checks)
    window.fresh = (o = {}) => { beginLevel(LEVELS.findIndex(l => l.L === R1)); go(1);
      if (o.skip !== false) { LEVEL.open = null; VIS.spots.forEach(s => s.seen = true); GUIDE.hinted = 99; }
      LEVEL.calm = !!o.calm; };
    window.feet = () => Math.round(P.y + P.h);
    window.L = () => LANCERS();
    window.LANCERS = () => R1_LANCERS;
  });
  const shot = async (n, f) => { await p.evaluate(() => { VIS.k = 0; camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, levelPlay().camY()));
    ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `crags_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 1 THE WAY IN: from black, and his to walk: he stands where he is until the player moves him
  r = await p.evaluate(() => { fresh({ skip: false, calm: true }); const x0 = P.x, black = !!LEVEL.open; go(120); return { black, moved: +(P.x - x0).toFixed(2), open: !!LEVEL.open }; });
  check('the way in: it opens from black, and he walks on only when the player does (no walking by himself)', r.black && Math.abs(r.moved) < 0.5 && !r.open, r);
  r = await p.evaluate(() => { fresh({ skip: false }); go(10); let hint = false; for (let t = 0; t < 400 && !hint; t++) { go(1, ['ArrowRight']); hint = GUIDE.hinted > 0; } return { hint, x: Math.round(P.x) }; });
  check('the hint: THE CRAGS REACH THE AIR, as he first comes off the stair', r.hint && r.x < 120, r);
  await p.evaluate(() => { fresh({ skip: false }); go(30); });
  await shot('open');

  // 2 THE TIDE: under the water, standing on the bed, it pushes him back west each surge (noticeable, never much);
  //   on a crag's top in the air, nothing
  r = await p.evaluate(() => { fresh(); R1_GUARD.mode = 'gone'; at(1000, 244); let lo = 0, hi = 0; const x0 = P.x;
    for (let t = 0; t < 300; t++) { go(1); lo = Math.min(lo, P.x - x0); hi = Math.max(hi, P.x - x0); }
    at(385, 32); go(3); const x2 = P.x; go(300); return { back: +lo.toFixed(1), fwd: +hi.toFixed(1), dry: +(P.x - x2).toFixed(2) }; });
  check('the tide: each surge pushes him back west (noticeably, under 40px) and the wash brings him a little way back; on the first crag\'s top, still',
    r.back < -10 && r.back > -40 && Math.abs(r.dry) < 0.01, r);
  r = await p.evaluate(() => { const run = calm => { fresh({ calm }); R1_GUARD.mode = 'gone'; at(960, 244); go(2); const x0 = P.x; go(200, ['ArrowRight']); return P.x - x0; };
    const tide = run(false), still = run(true); return { tide: Math.round(tide), calm: Math.round(still), k: +(tide / still).toFixed(2) }; });
  check('the tide: walking into it he still gets on (it slows him, never stops him: over 0.6 of his calm pace)', r.k > 0.6 && r.k < 0.97, r);
  r = await p.evaluate(() => { const push = x => { fresh(); R1_LANCERS.forEach(F => F.mode = 'gone'); at(x, r1Bed(x)); go(2); let lo = 0; const x0 = P.x;
      for (let t = 0; t < 300; t++) { go(1); lo = Math.min(lo, P.x - x0); } return lo; };
    fresh(); at(60, 236); go(2); let back = 0, prev = P.x; for (let t = 0; t < 300; t++) { go(1, ['ArrowRight']); if (P.x < prev - 0.01) back++; prev = P.x; }
    return { first: +push(150).toFixed(1), later: +push(1000).toFixed(1), slidBack: back }; });
  check('the tide: stronger in the first stretch of water (to set the idea): a surge there stops him walking a moment',
    r.first < r.later * 1.8 && r.slidBack > 5 && r.later > -40, r);
  await p.evaluate(() => { fresh(); at(150, 236); go(R1_TIDE.period - (frame % R1_TIDE.period) - 10); });
  await shot('tide');

  // 3 THE AIR: on the bed it runs down; standing on a crag's top in the air it fills; run out and he blacks out,
  //   waking where he last breathed
  r = await p.evaluate(() => { fresh(); R1_GUARD.mode = 'gone'; at(1000, 244); go(600); const after10 = LEVEL.air.o2; at(385, 32); go(60); const top = LEVEL.air.o2;
    const chk = { ...LEVEL.air.check }; return { after10: +after10.toFixed(2), top: +top.toFixed(2), chk: [Math.round(chk.x), Math.round(chk.y)] }; });
  check('the air: ten seconds under the water uses about 0.4; on the first crag\'s top it fills, and that\'s where he\'ll wake',
    Math.abs(r.after10 - 0.6) < 0.03 && r.top === 1 && r.chk[1] === 32, r);
  r = await p.evaluate(() => { fresh({ calm: true }); at(385, 32); go(10); R1_GUARD.mode = 'gone'; at(1000, 244); LEVEL.air.o2 = 0.31; let reach = false, out = false;
    for (let t = 0; t < 1200 && !out; t++) { go(1); if (LEVEL.air.reach) reach = true; out = LEVEL.air.out > 0; }
    go(140); return { reach, out, back: [Math.round(P.x), feet()], o2: LEVEL.air.o2 }; });
  check('the air: low, she reaches to his glass; out, he blacks out and wakes on the last crag he breathed on, full', r.reach && r.out && r.back[1] === 32 && r.o2 > 0.95, r);
  await p.evaluate(() => { fresh({ calm: true }); R1_GUARD.mode = 'gone'; at(1000, 244); LEVEL.air.o2 = 0.31; go(32); });
  await shot('reach');

  // 4 THE TROUGH: the water races west through it; he can't walk it. Its stone anchors him: carried, he walks
  //   through, seats it in the lee, and its spout carries him up the sheer crag
  r = await p.evaluate(() => { fresh(); LEVEL.air.off = true; at(524, 256); let mx = 0; for (let t = 0; t < 2400; t++) { go(1, ['ArrowRight']); mx = Math.max(mx, P.x); } return { furthest: Math.round(mx) }; });
  check('the trough: without the stone, forty seconds walking into it and he never gets far in (the race throws him back)', r.furthest < 580, r);
  r = await p.evaluate(() => { fresh(); LEVEL.air.off = true; at(492, 236); P.dir = 1; go(2); go(1, ['ArrowDown']); go(1); const lifted = !!P.carry;
    at(600, 256); P.carry = R1_CARRY.stones[0]; P.carry.held = true; const x0 = P.x; go(300); const stood = +(P.x - x0).toFixed(2);   // (anchored: standing in the race)
    let t0 = 0; for (; t0 < 1200 && P.x + P.w / 2 + 9 < R1_K[0].x - 4; t0++) go(1, ['ArrowRight']);
    go(1, ['ArrowDown']); go(30); const seated = !!R1_K[0].stone, spout = R1_SPOUTS[0].k;
    let top = 999; for (let t = 0; t < 300; t++) { go(1, t > 60 ? ['ArrowRight'] : []); top = Math.min(top, feet()); }
    for (let t = 0; t < 60; t++) go(1, [P.grnd && feet() > 120 ? 'Space' : 'ArrowRight', 'ArrowRight']); go(30);
    return { lifted, stood, secs: +(t0 / 60).toFixed(1), seated, spout, top, on: [Math.round(P.x), feet()] }; });
  check('the trough: carrying its stone he\'s anchored (the race doesn\'t move him), walks through, seats it in the lee; the spout blows and carries him up onto the sheer crag',
    r.lifted && Math.abs(r.stood) < 0.01 && r.seated && r.spout === 1 && r.top < 100 && r.on[1] <= 140 && r.on[0] >= 800, r);
  r = await p.evaluate(() => { fresh(); const s = R1_CARRY.stones[0]; s.x = 650; s.y = 247; go(400); return { x: Math.round(s.x) }; });
  check('the trough: a stone set down in the race rolls back west to its mouth', r.x < 540, r);
  await p.evaluate(() => { fresh(); at(600, 256); P.carry = R1_CARRY.stones[0]; P.carry.held = true; P.dir = 1; waitPhase(40); });
  await shot('trough');

  // 5 HER STING. The guard, in the tunnel: there's no way past it that she doesn't sting (walking or crawling);
  //   the first sting is a beat (held; he looks back at her); its jolt knocks him back a step, no more
  for (const crawl of [false, true]) {
    r = await p.evaluate(crawl => { fresh({ calm: true }); at(1070, 244); go(2); const keys = crawl ? ['ArrowRight', 'ArrowDown'] : ['ArrowRight'];
      let held = 0, looked = false;
      for (let t = 0; t < 900 && P.x < 1280; t++) { go(1, keys); if (stingHolds()) held++; if (stingHolds() && P.dir < 0) looked = true; }
      return { n: STING.n, guard: R1_GUARD.mode, through: Math.round(P.x), held, looked, grey: JELLY.sting > 0 }; }, crawl);
    check(`the guard: ${crawl ? 'crawling' : 'walking'} through the tunnel, the guard darts and she has to sting it (the first sting: a beat, he looks back)`,
      r.n >= 1 && (r.guard === 'stung' || r.guard === 'gone') && r.through >= 1270 && r.held >= 40 && r.looked, r);
  }
  r = await p.evaluate(() => { fresh({ calm: true }); at(1070, 244); go(2); for (let t = 0; t < 600 && STING.n === 0; t++) go(1, ['ArrowRight']);
    const x0 = P.x; let back = 0; for (let t = 0; t < 90; t++) { go(1); back = Math.min(back, P.x - x0); } return { back: +back.toFixed(1) }; });
  check('the sting: its jolt knocks him back a step (more than 6px, under 20)', r.back < -6 && r.back > -20, r);
  await p.evaluate(() => { fresh({ calm: true }); at(1070, 244); go(2); for (let t = 0; t < 400 && STING.n === 0; t++) go(1, ['ArrowRight']); go(14); });
  await shot('sting');
  r = await p.evaluate(() => { fresh({ calm: true }); JELLY.sting = 1.15; go(120); const half = JELLY.sting; go(200); return { half: +half.toFixed(2), back: JELLY.sting }; });
  check('the sting: her colour comes back over about four seconds', Math.abs(r.half - 0.65) < 0.05 && r.back === 0, r);
  r = await p.evaluate(() => { fresh({ calm: true }); JELLY.sting = 0.8; const tired = stingReady(); JELLY.sting = 0.4; return { tired, ready: stingReady() }; });
  check('the sting tires her: till she\'s half back she can\'t sting again', !r.tired && r.ready, r);

  // the lancers strike from either side: behind one (nearer than ahead), it turns about (the tell) and comes for him
  r = await p.evaluate(() => { fresh({ calm: true }); LEVEL.air.off = true; const F = R1_DRIFTERS[0]; R1_DRIFTERS[1].mode = 'gone';
    at(F.x + 22, 256); go(1); const seen = []; for (let t = 0; t < 200 && STING.n === 0; t++) { go(1); if (seen[seen.length - 1] !== F.mode) seen.push(F.mode); }
    return { modes: seen, dir: F.dir, n: STING.n }; });
  check('the lancers: behind one, it turns about (the tell), coils and darts the other way; she stings it',
    r.modes[0] === 'turn' && r.modes.includes('coil') && r.modes.includes('dart') && r.dir === 1 && r.n === 1, r);
  r = await p.evaluate(() => { fresh({ calm: true }); LEVEL.air.off = true; const F = R1_DRIFTERS[0]; R1_DRIFTERS[1].mode = 'gone';
    at(F.x - 60, 256); go(1); for (let t = 0; t < 100 && F.mode !== 'coil'; t++) go(1);
    for (let t = 0; t < LANCER_COIL - 8; t++) go(1); go(1, ['Space']); for (let t = 0; t < 30; t++) go(1, ['Space']);
    let noseFirst = true, sawBack = false, home = null, after = [];
    for (let t = 0; t < 400; t++) { go(1); if (F.mode === 'back' && F.t > 2) { sawBack = true; if (F.dir !== Math.sign(F.cfg.x - F.x) && Math.abs(F.cfg.x - F.x) > 1) noseFirst = false; }
      if (sawBack && F.mode !== 'back' && home === null) home = F.dir; if (sawBack && after[after.length - 1] !== F.mode) after.push(F.mode); }
    return { n: STING.n, sawBack, noseFirst, home, after }; });
  check('the lancers: one that misses swims home nose first (not gliding backwards), then faces where he was, and comes for him again',
    r.n <= 1 && r.sawBack && r.noseFirst && r.home === -1 && r.after.includes('coil'), r);
  await p.evaluate(() => { fresh({ calm: true }); const F = R1_DRIFTERS[0]; R1_DRIFTERS[1].mode = 'gone'; at(F.x + 22, 256); go(1); go(LANCER_TURN >> 1); });
  await shot('turn');

  // 6 THE DRIFTERS: each surge sweeps them off their places, tumbling and blind; they swim home slowly. Leave the
  //   rock as the surge comes and he follows them through clean; leave in the calm and they see him
  r = await p.evaluate(() => { fresh(); LEVEL.air.off = true; at(2000, 256); const D = R1_DRIFTERS, lo = [9999, 9999], seen = new Set();
    for (let t = 0; t < 600; t++) { go(1); D.forEach((F, i) => { lo[i] = Math.min(lo[i], F.x); seen.add(F.mode); }); }
    return { lo: lo.map(Math.round), modes: [...seen], swept: D.map(F => F.cfg.x) }; });
  check('the drifters: a surge sweeps them west off their places (over 40px), tumbling; then they swim home', r.lo[0] < 2150 - 40 && r.lo[1] < 2200 - 40 && r.modes.includes('swept') && r.modes.includes('back'), r);
  const drift = ph => p.evaluate(ph => { fresh(); LEVEL.air.off = true; at(2020, 256); go(2); waitPhase(ph); const H = hits(), n0 = STING.n; let t = 0;
    for (; t < 700 && !(P.x > 2238 && P.grnd && feet() <= 228); t++) { const k = ['ArrowRight'];
      if (P.grnd && ((P.x > 2016 && P.x < 2030) || (P.x + P.w > 2234 && P.x < 2240))) k.push('Space'); go(1, k); }
    return { stings: STING.n - n0, hits: H.n, made: t < 700, secs: +(t / 60).toFixed(1) }; }, ph);
  r = { asItComes: await drift(270), withIt: await drift(0), inTheCalm: await drift(120) };
  check('the drifters: leaving the rock as the surge comes, he follows them through to the breath crag unseen; leaving in the calm, they see him',
    r.asItComes.made && r.asItComes.stings === 0 && r.asItComes.hits === 0 && r.withIt.stings === 0 && r.withIt.hits === 0 && r.inTheCalm.stings + r.inTheCalm.hits > 0, r);
  await p.evaluate(() => { fresh(); at(2020, 256); waitPhase(50); });
  await shot('drift');

  // 7 THE BIG FISH: out in the open she comes for him and Jelly stings her (she flees); crouched in the weed, she
  //   grumbles past and he's spared
  r = await p.evaluate(() => { fresh({ calm: true }); at(1494, 256); go(2); let hunted = false;
    for (let t = 0; t < 900 && STING.n === 0; t++) { go(1, ['ArrowRight']); if (R1_FISH.mode === 'hunt') hunted = true; } go(40);
    return { hunted, n: STING.n, fish: R1_FISH.mode }; });
  check('the big fish: in the open she comes for him, and Jelly stings her before the gulp (she flees for good)', r.hunted && r.n === 1 && (r.fish === 'stung' || r.fish === 'gone'), r);
  r = await p.evaluate(() => { fresh({ calm: true }); const h = R1.hides[1]; at(h.x + 8, 256); go(1, ['ArrowDown']); go(1, ['ArrowDown']);
    R1_FISH.x = h.x + 120; R1_FISH.dir = -1; let grumbled = false;
    for (let t = 0; t < 600; t++) { go(1, ['ArrowDown']); if (R1_FISH.grum > 0) grumbled = true; }
    return { hidden: isHidden(), grumbled, n: STING.n, fish: R1_FISH.mode }; });
  check('the big fish: crouched in the weed he\'s hidden: she grumbles past and never strikes', r.hidden && r.grumbled && r.n === 0 && r.fish === 'patrol', r);
  await p.evaluate(() => { fresh({ calm: true }); const h = R1.hides[1]; at(h.x + 8, 256); go(1, ['ArrowDown']); R1_FISH.x = h.x - 10; R1_FISH.dir = 1; go(30, ['ArrowDown']); });
  await shot('weed');

  // 8 THE VIEW: on the last tall crag's top, the view: the camera goes to the nest (the socket, the lancers and her
  //   door, the bed on screen, not grey water; the arch's stone above, out of it: where, not how), its eye kept on screen; the focus pulled hard: the far reef very soft,
  //   the reef itself soft; let go when he moves
  r = await p.evaluate(() => { fresh({ calm: true }); const top = r1Top('c4'); at(top.x - 4, 42); go(3);
    const normFar = depthBlur(REEF_Z.hazeRows[0]), eye0 = camY;
    VIS.spots.forEach(s => s.seen = false); for (let t = 0; t < 300; t++) go(1);
    const sx = x => x - camX, on = x => sx(x) > 4 && sx(x) < VW - 4;
    const out = { cur: !!VIS.cur, camX: Math.round(camX), camY: Math.round(camY), stone: on(R1_CARRY.stones[1].x + 4) && R1_CARRY.stones[1].y + 9 > camY,
      socket: on(R1_K[1].x), door: on(R1_DOOR.x), bed: 256 - camY, focus: +depthFocusNow().toFixed(2), boost: +depthBoost().toFixed(1),
      far: +(depthBlur(REEF_Z.hazeRows[0]) / normFar).toFixed(1), world: +depthBlur(0).toFixed(2) };
    go(60, ['ArrowLeft']); go(60); out.after = [+depthFocusNow().toFixed(2), depthBoost()]; return out; });
  check('the view: from the last tall crag the camera goes to the nest: the vent and the door on screen, the bed in view, the arch\'s stone not (where, not how); focus pulled (the far reef over six times as soft, the reef itself soft); let go after',
    r.cur && !r.stone && r.socket && r.door && r.bed > 100 && r.bed < 190 && r.focus === -0.12 && r.boost === 6 && r.far > 6 && r.world > 0.3 && r.after[0] === 0 && r.after[1] === 1, r);
  r = await p.evaluate(() => { fresh({ calm: true }); const top = r1Top('c4'); at(top.x - 4, 42); go(3); VIS.spots.forEach(s => s.seen = false); go(20);
    camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, levelPlay().camY()));
    const ys = [], fr = ctx.fillRect; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(-Math.round(camX), -Math.round(camY));
    ctx.fillRect = function (x, y, w, h) { ys.push(y - Math.round(camY)); return fr.call(this, x, y, w, h); };   // (what the marks draw, on screen)
    try { drawVistaMarks(); } finally { ctx.fillRect = fr; ctx.setTransform(3, 0, 0, 3, 0, 0); }
    return { drawn: ys.length, top: Math.min(...ys) }; });
  check('the view: its eye marker drawn on screen (the spot is near the level\'s top)', r.drawn > 10 && r.top >= 0, r);
  await p.evaluate(() => { fresh({ calm: true }); const top = r1Top('c4'); at(top.x - 4, 42); go(3); VIS.spots.forEach(s => s.seen = false); for (let t = 0; t < 300; t++) go(1);
    ctx.setTransform(3, 0, 0, 3, 0, 0); draw(); });
  await p.screenshot({ path: path.join(OUT, 'crags_focus.png') });

  // 9 THE NEST, from above: no way down off the arch. The stone waits at its far end, with no socket near. Set down
  //   over the crack (too narrow for him), it falls into the water and the tide (west, as everywhere) rolls it under
  //   the lancers (they never see him) into the vent; the spout bursts up into the arch and breaks the cracked slab
  //   out of it, and they scatter; it dies down; he drops through the hole, walks to her door and it opens
  const fromArch = () => { at(2700, R1_ARCH.top); P.dir = 1; go(2);
    for (let t = 0; t < 100 && P.x + P.w / 2 < R1_CARRY.stones[1].x + 4; t++) go(1, ['ArrowRight']); go(3); go(1, ['ArrowDown']); go(1); const held = !!P.carry;
    for (let t = 0; t < 300 && P.x > R1_ARCH.crack[0] + 6; t++) go(1, ['ArrowLeft']); go(3); go(1, ['ArrowDown']); go(1); return held; };
  r = await p.evaluate(fromArch => { fresh({ calm: true }); LEVEL.air.off = true; carrySeat(R1_CARRY, R1_CARRY.stones[0], R1_K[0]);
    const held = eval(fromArch)(), dropped = !P.carry, empty = R1_SWARM.every(F => F.mode === 'gone'); let seatedAt = -1, burst = false, broke = -1;
    for (let t = 0; t < 500; t++) { go(1); if (seatedAt < 0 && R1_K[1].stone) seatedAt = t; if (R1_SPOUTS[1].k > 0.6) burst = true; if (broke < 0 && LEVEL.broke) broke = t; }
    const quiet = R1_SPOUTS[1].k === 0, rubble = R1_CHUNKS.length > 8 && R1_CHUNKS.every(c => c.rest); let opened = false, down = false;
    for (let t = 0; t < 1200 && !LEVEL.swarm; t++) { go(1, ['ArrowLeft']); if (P.y + P.h > 250) down = true; opened = R1_DOOR.reach >= 1; }
    return { held, dropped, empty, seatedAt, burst, broke, quiet, rubble, down, opened, swarm: !!LEVEL.swarm }; }, `(${fromArch})`);
  check('the nest: empty. The stone from the arch\'s far end, set down over the crack, falls through into the water and rolls west into the vent; the spout bursts up into the arch and breaks the slab out; it dies down, the rubble on the bed; he drops through the hole, walks to her door and she opens it',
    r.held && r.dropped && r.empty && r.seatedAt > 0 && r.seatedAt < 300 && r.burst && r.broke > r.seatedAt && r.broke < r.seatedAt + 60 && r.quiet && r.rubble && r.down && r.opened && r.swarm, r);
  r = await p.evaluate(() => { fresh(); STING.n = 1; R1_SPOUTS[1].k = 0; LEVEL.broke = {t: 0}; R1_SLAB.y = -999;
    at(2480, 256); LEVEL.air.o2 = 0.3; go(2); for (let t = 0; t < 300 && !LEVEL.swarm; t++) go(1, ['ArrowLeft']);
    const x0 = P.x, s0 = STING.n; let east = 0, t = 0, endAt = -1, greyAt = -1, shoves = 0, p0 = 0;
    for (; t < 600 && !(gameover && win); t++) { go(1, ['ArrowRight', 'Space']); east = Math.max(east, P.x - x0);
      if (greyAt < 0 && JELLY.grey) greyAt = t; if (P.push > p0) shoves++; p0 = P.push; if (endAt < 0 && LEVEL.end) endAt = t; }
    return { n: R1_SWARM.length, came: R1_SWARM.filter(F => F.mode !== 'gone').length, stings: STING.n - s0, greyAt, shoves, east: Math.round(east), endAt, won: gameover && win, out: !!LEVEL.air.out }; });
  check('the shoal: as she opens her door, lancers stream in from the east (over ten); his hands are off it (he can\'t walk or jump away); she stings two and goes grey; the rest shove him back through the doorway and over the pit\'s lip, in under four seconds; the level is won, never blacked out',
    r.n > 10 && r.came > 10 && r.stings === 2 && r.greyAt > 0 && r.shoves >= 2 && r.east <= 0 && r.endAt > 0 && r.endAt < 240 && r.won && !r.out, r);
  r = await p.evaluate(() => { fresh({ calm: true }); LEVEL.air.off = true; const c = R1_ARCH.crack, out = {};
    at((c[0] + c[1]) / 2 - 5, R1_ARCH.top); go(120); out.overCrack = P.grnd && P.y + P.h === R1_ARCH.top;
    at((R1_ARCH.slab[0] + R1_ARCH.slab[1]) / 2 - 5, R1_ARCH.top); go(120); out.onSlab = P.grnd && P.y + P.h === R1_ARCH.top;
    out.noSocket = !R1_K.some(q => Math.abs(q.y - R1_ARCH.top) < 20 || Math.abs(q.y - 60) < 20);
    out.under = R1_SPOUTS[1].x >= R1_ARCH.slab[0] && R1_SPOUTS[1].x + R1_SPOUTS[1].w <= R1_ARCH.slab[1];
    out.zones = [2480, 2560, 2620, 2700].map(x => +r1Roll(x).toFixed(2)); return out; });
  check('the arch: no way down off it: over the crack he stands (it\'s narrower than him), and the cracked slab holds him till the spout breaks it; no socket up there; the slab right over the vent; the water rolls stones west from under the crack to the vent',
    r.overCrack && r.onSlab && r.noSocket && r.under && r.zones.every(v => v <= -0.5), r);
  r = await p.evaluate(() => { fresh({ calm: true }); carrySeat(R1_CARRY, R1_CARRY.stones[1], R1_K[1]); LEVEL.burst = 0;
    const S = R1_SPOUTS[1]; at(S.x + S.w / 2 - 5, 256); const chk0 = { ...LEVEL.air.check }; LEVEL.air.o2 = 0.4; let lifted = 999;
    for (let t = 0; t < 400; t++) { go(1); lifted = Math.min(lifted, P.y); }
    const o2 = LEVEL.air.o2, held = S.k === 1, sameCheck = LEVEL.air.check.x === chk0.x && LEVEL.air.check.y === chk0.y;
    for (let t = 0; t < 120 && inSpout(S); t++) go(1, ['ArrowRight']); go(30, ['ArrowRight']); let quiet = -1;
    for (let t = 0; t < 400 && quiet < 0; t++) { go(1); if (S.k === 0) quiet = t; }
    return { o2: +o2.toFixed(2), lifted: Math.round(lifted), held, quiet, broke: !!LEVEL.broke, sameCheck, onArch: P.grnd && P.y + P.h === R1_ARCH.top }; });
  check('the nest\'s spout: held up in it through the hole he breathes till his air is full (it keeps blowing while he rides it; riding it, he still wakes where he last stood); steered out he steps onto the arch, and it dies down',
    r.o2 === 1 && r.lifted + 7 < 70 && r.held && r.broke && r.quiet >= 0 && r.quiet < 200 && r.sameCheck && r.onArch, r);
  r = await p.evaluate(() => { fresh(); LEVEL.air.off = true; at(2440, 60); go(2);
    for (let t = 0; t < 120; t++) go(1, ['ArrowRight']); const onArch = P.grnd && Math.abs(P.y + P.h - R1_ARCH.top) < 1;
    return { onArch }; });
  check('the arch: from the nest crag\'s top he walks out onto it', r.onArch, r);
  r = await p.evaluate(() => { fresh(); const s = R1_CARRY.stones[1]; s.held = false; s.x = 2300; s.y = 200; let washed = false;
    for (let t = 0; t < 120 && !washed; t++){ go(1); washed = s.wash > 0; } go(80); return { washed, x: Math.round(s.x + 4), y: Math.round(s.y + 9) }; });
  check('the arch\'s stone, carried back off the crag and dropped in the sea, washes home to the arch', r.washed && r.x === 2726 && r.y === 70, r);
  await p.evaluate(fromArch => { fresh({ calm: true }); carrySeat(R1_CARRY, R1_CARRY.stones[0], R1_K[0]); eval(fromArch)(); go(170); }, `(${fromArch})`);
  await shot('nest');

  // 10 THE DOOR, and the way out: past it a low passage runs west under the crag; its floor ends, he sinks into the
  //   dark; the level is won
  r = await p.evaluate(() => { fresh({ calm: true }); R1_LANCERS.forEach(F => F.mode = 'gone'); at(2540, 256); go(2); let shut = R1_DOOR.h > 0;
    for (let t = 0; t < 900 && R1_DOOR.h > 0; t++) go(1, ['ArrowLeft']); const opened = R1_DOOR.h <= 0;
    let ended = false; for (let t = 0; t < 900 && !ended; t++) { go(1, ['ArrowLeft']); ended = !!LEVEL.end; }
    let won = false; for (let t = 0; t < 400 && !won; t++) { go(1); won = gameover && win; }
    return { shut, opened, ended, won, x: Math.round(P.x) }; });
  check('the door: shut until he reaches it, then she opens it; the shoal drives him through and off the lip, and he sinks into the dark; the level is won',
    r.shut && r.opened && r.ended && r.won, r);
  r = await p.evaluate(() => { fresh({ calm: true }); R1_LANCERS.forEach(F => F.mode = 'gone'); at(2440, 60); go(200); return { reach: R1_DOOR.reach, shut: R1_DOOR.h > 0 }; });
  check('the door: standing on the crag above it, she doesn\'t reach for it', r.reach === 0 && r.shut, r);
  await p.evaluate(() => { fresh({ calm: true }); R1_DOOR.h = 0; R1_DOOR.reach = 1; at(2440, 256); go(2); for (let t = 0; t < 300 && !LEVEL.end; t++) go(1, ['ArrowLeft']); go(50); });
  await shot('dark');
  await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH); drawCragsEnd(90); });
  await p.screenshot({ path: path.join(OUT, 'crags_end.png') });

  // 11 DEPTH, baked: while the focus is still the softened layers cost no pass; while the view pulls focus they're
  //   drawn live; after, baked again; nothing is baked mid-play
  r = await p.evaluate(() => { fresh({ calm: true }); const frameDraw = () => { ctx.setTransform(3, 0, 0, 3, 0, 0); const p0 = DEPTH.passes; draw(); return DEPTH.passes - p0; };
    R1_GUARD.mode = 'gone'; at(960, 244); go(5); frameDraw(); const b0 = DEPTH.bakes; let still = 0;   // (the first frame baked them all)
    for (let t = 0; t < 40; t++) { go(5, ['ArrowRight']); still += frameDraw(); }
    const top = r1Top('c4'); at(top.x - 4, 42); VIS.spots.forEach(s => s.seen = false); let pulling = 0; for (let t = 0; t < 40; t++) { go(5); pulling += frameDraw(); }
    go(60, ['ArrowLeft']); go(60); const after = frameDraw();
    return { still, pulling, after, newBakes: DEPTH.bakes - b0 }; });
  check('depth, baked: while the focus is still the softened layers cost no pass; while the view pulls focus they\'re drawn live; after, baked again; nothing is baked mid-play', r.still === 0 && r.pulling > 0 && r.after === 0 && r.newBakes === 0, r);
  r = await p.evaluate(() => { fresh({ calm: true }); const k = [depthK(-0.2), depthK(1)].map(v => +v.toFixed(3)); return { k, sharp: depthBlur(0), near: +depthBlur(REEF_Z.near).toFixed(2), far: +depthBlur(REEF_Z.haze).toFixed(2) }; });
  check('depth: z gives pace (-0.2: 1.25 times; 1: half); his plane sharp, the near crags soft, the far haze a little soft', r.k[0] === 1.25 && r.k[1] === 0.5 && r.sharp === 0 && r.near > 1 && r.far > 0 && r.far < r.near, r);

  // and the view from the first crag's top
  await p.evaluate(() => { fresh({ calm: true }); at(385, 32); go(3); });
  await shot('top');
  console.log(JSON.stringify(errs));
  await b.close();
})();
