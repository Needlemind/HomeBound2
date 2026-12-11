// The Reef, level 1: THE CRAGS (game/reef1.js, its look in game/reef1-art.js), played with real key presses:
// the way in; the tide; the air (breathing on a crag's top, blacking out); the hint; her sting (the first one a beat,
// the guard's unavoidable, the others his to spare her); the big fish and the weed; the door; the way out, into the dark.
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
    window.at = (x, bot) => { P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.push = 0; };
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

  // 1 THE WAY IN: from black, he walks on by himself (as the Shallows ended), then it's the player's
  r = await p.evaluate(() => { fresh({ skip: false }); const x0 = P.x, black = !!LEVEL.open; go(60); const walked = P.x - x0; LEVEL.calm = true;
    go(40); const x1 = P.x; go(30); return { black, walked: +walked.toFixed(1), open: !!LEVEL.open, still: P.x <= x1 + 0.5 }; });
  check('the way in: it opens from black and he walks on by himself, then stops for the player (the tide may push him back; he walks no further)', r.black && r.walked > 20 && !r.open && r.still, r);
  r = await p.evaluate(() => { fresh({ skip: false }); go(10); let hint = false; for (let t = 0; t < 400 && !hint; t++) { go(1, ['ArrowRight']); hint = GUIDE.hinted > 0; } return { hint, x: Math.round(P.x) }; });
  check('the hint: THE CRAGS REACH THE AIR, as he first comes off the stair', r.hint && r.x < 120, r);
  await p.evaluate(() => { fresh({ skip: false }); go(30); });
  await shot('open');

  // 2 THE TIDE: under the water, standing on the bed, it pushes him back west each surge (noticeable, never much);
  //   on a crag's top in the air, nothing
  r = await p.evaluate(() => { fresh(); at(640, 236); let lo = 0, hi = 0; const x0 = P.x;
    for (let t = 0; t < 300; t++) { go(1); lo = Math.min(lo, P.x - x0); hi = Math.max(hi, P.x - x0); }
    const wet = P.x; at(385, 32); go(3); const x2 = P.x; go(300); return { back: +lo.toFixed(1), fwd: +hi.toFixed(1), dry: +(P.x - x2).toFixed(2) }; });
  check('the tide: each surge pushes him back west (noticeably, under 40px) and the wash brings him a little way back; on the first crag\'s top, still',
    r.back < -10 && r.back > -40 && Math.abs(r.dry) < 0.01, r);
  r = await p.evaluate(() => { const run = calm => { fresh({ calm }); R1_FISH.mode = 'gone'; at(1300, 256); go(2); const x0 = P.x; go(250, ['ArrowRight']); return P.x - x0; };
    const tide = run(false), still = run(true); return { tide: Math.round(tide), calm: Math.round(still), k: +(tide / still).toFixed(2) }; });
  check('the tide: walking into it he still gets on (it slows him, never stops him: over 0.6 of his calm pace)', r.k > 0.6 && r.k < 0.97, r);
  r = await p.evaluate(() => { const push = x => { fresh(); R1_LANCERS.forEach(F => F.mode = 'gone'); at(x, r1Bed(x)); go(2); let lo = 0; const x0 = P.x;
      for (let t = 0; t < 300; t++) { go(1); lo = Math.min(lo, P.x - x0); } return lo; };
    fresh(); at(60, 236); go(2); let back = 0, prev = P.x; for (let t = 0; t < 300; t++) { go(1, ['ArrowRight']); if (P.x < prev - 0.01) back++; prev = P.x; }
    return { first: +push(150).toFixed(1), later: +push(640).toFixed(1), slidBack: back }; });
  check('the tide: stronger in the first stretch of water only (to set the idea): a surge there stops him walking a moment, then it eases to the rest of the level\'s',
    r.first < r.later * 1.8 && r.slidBack > 5 && r.later > -40, r);
  await p.evaluate(() => { fresh(); at(150, 236); go(R1_TIDE.period - (frame % R1_TIDE.period) - 10); });
  await shot('tide');

  // 3 THE AIR: on the bed it runs down; standing on a crag's top in the air it fills; run out and he blacks out,
  //   waking where he last breathed
  r = await p.evaluate(() => { fresh(); at(640, 236); go(600); const after10 = LEVEL.air.o2; at(385, 32); go(60); const top = LEVEL.air.o2;
    const chk = { ...LEVEL.air.check }; return { after10: +after10.toFixed(2), top: +top.toFixed(2), chk: [Math.round(chk.x), Math.round(chk.y)] }; });
  check('the air: ten seconds under the water uses about 0.4; on the first crag\'s top it fills, and that\'s where he\'ll wake',
    Math.abs(r.after10 - 0.6) < 0.03 && r.top === 1 && r.chk[1] === 32, r);
  r = await p.evaluate(() => { fresh({ calm: true }); at(385, 32); go(10); at(640, 236); LEVEL.air.o2 = 0.31; let reach = false, out = false;
    for (let t = 0; t < 1200 && !out; t++) { go(1); if (LEVEL.air.reach) reach = true; out = LEVEL.air.out > 0; }
    go(140); return { reach, out, back: [Math.round(P.x), feet()], o2: LEVEL.air.o2 }; });
  check('the air: low, she reaches to his glass; out, he blacks out and wakes on the last crag he breathed on, full', r.reach && r.out && r.back[1] === 32 && r.o2 > 0.95, r);
  await p.evaluate(() => { fresh({ calm: true }); at(650, 236); LEVEL.air.o2 = 0.31; go(32); });
  await shot('reach');

  // 4 HER STING. The first two lancers, low by the first crag: walk into their line and it coils, darts, and she
  //   meets it: the first sting is a beat (held; he turns to look back at her), and she goes grey
  r = await p.evaluate(() => { fresh({ calm: true }); at(470, 236); go(2); const F = LANCERS()[0]; let coiled = false, held = 0, looked = false, d0 = 1;
    for (let t = 0; t < 400 && STING.n === 0; t++) { go(1, ['ArrowRight']); if (F.mode === 'coil') coiled = true; }
    const grey = JELLY.sting > 0.9;
    for (let t = 0; t < 60; t++) { if (stingHolds()) held++; if (P.dir < 0) looked = true; go(1, ['ArrowRight']); }
    return { coiled, n: STING.n, grey, held, looked, mode: F.mode }; });
  check('the sting: a lancer sees him, coils, darts; she meets it (it flees, stung); the first sting holds a beat and he looks back at her; she goes grey',
    r.coiled && r.n === 1 && r.grey && r.held >= 40 && r.looked && (r.mode === 'stung' || r.mode === 'gone'), r);
  await p.evaluate(() => { fresh({ calm: true }); at(470, 236); go(2); for (let t = 0; t < 400 && STING.n === 0; t++) go(1, ['ArrowRight']); go(14); });
  await shot('sting');
  r = await p.evaluate(() => { fresh({ calm: true }); JELLY.sting = 1.15; go(120); const half = JELLY.sting; go(200); return { half: +half.toFixed(2), back: JELLY.sting }; });
  check('the sting: her colour comes back over about four seconds; nothing else about her changes', Math.abs(r.half - 0.65) < 0.05 && r.back === 0, r);
  // the first pair can be spared: over the low crag (c2 is past them) he can't go, but a jump as one coils takes him over the dart
  r = await p.evaluate(() => { fresh({ calm: true }); at(470, 236); go(2); const F = LANCERS()[0];
    for (let t = 0; t < 400 && F.mode !== 'coil'; t++) go(1, ['ArrowRight']);
    for (let t = 0; t < LANCER_COIL - 8; t++) go(1); go(1, ['Space']); for (let t = 0; t < 40; t++) go(1, ['Space']);
    return { n: STING.n, mode: F.mode }; });
  check('the sting spared: a jump as the lancer darts takes him over it (it misses, and goes back)', r.n === 0 && (r.mode === 'dart' || r.mode === 'back' || r.mode === 'hang'), r);

  // 5 THE GUARD, in the tunnel: there's no way past it that she doesn't sting (walking or crawling)
  for (const crawl of [false, true]) {
    r = await p.evaluate(crawl => { fresh({ calm: true }); at(1060 - 170, 244); go(2); const keys = crawl ? ['ArrowRight', 'ArrowDown'] : ['ArrowRight'];
      for (let t = 0; t < 900 && P.x < 1080; t++) go(1, keys); return { n: STING.n, guard: R1_GUARD.mode, through: Math.round(P.x) }; }, crawl);
    check(`the guard: ${crawl ? 'crawling' : 'walking'} through the tunnel, the guard darts and she has to sting it`, r.n >= 1 && (r.guard === 'stung' || r.guard === 'gone') && r.through >= 1070, r);
  }

  // 6 THE FIELD: one lancer low under the shelf (walk over it), one high (walk under it), one low in the open (bait it)
  r = await p.evaluate(() => { fresh({ calm: true }); at(1660, 256); go(2); const F = LANCERS()[3];
    for (let t = 0; t < 900 && P.x < 1950; t++) go(1, [P.grnd && P.x > 1664 && P.x < 1690 ? 'Space' : 'ArrowRight', 'ArrowRight']);
    return { n: STING.n, mode: F.mode, x: Math.round(P.x) }; });
  check('the field: over the shelf he walks above the low lancer\'s line, and it never stirs', r.n === 0 && r.mode === 'hang' && r.x >= 1950, r);
  r = await p.evaluate(() => { fresh({ calm: true }); at(1950, 256); go(2); const F = LANCERS()[4];
    for (let t = 0; t < 600 && P.x < 2100; t++) go(1, ['ArrowRight']); return { n: STING.n, mode: F.mode }; });
  check('the field: along the bed he walks under the high lancer\'s line', r.n === 0 && r.mode === 'hang', r);
  r = await p.evaluate(() => { fresh({ calm: true }); at(2100, 256); go(2); const F = LANCERS()[5]; let coiled = false;
    for (let t = 0; t < 400 && F.mode !== 'coil'; t++) go(1, ['ArrowRight']); coiled = F.mode === 'coil';
    for (let t = 0; t < LANCER_COIL - 8; t++) go(1); for (let t = 0; t < 30; t++) go(1, ['Space']);
    for (let t = 0; t < 700 && P.x < 2200; t++) go(1, ['ArrowRight']); go(120, ['ArrowRight']); return { coiled, n: STING.n, x: Math.round(P.x) }; });
  check('the field: the open lancer can be baited, its dart jumped, and walked past to the last crag\'s foot while it swims back', r.coiled && r.n === 0 && r.x >= 2200, r);
  await p.evaluate(() => { fresh({ calm: true }); at(2100, 256); go(2); const F = LANCERS()[5]; for (let t = 0; t < 400 && F.mode !== 'coil'; t++) go(1, ['ArrowRight']); go(20); });
  await shot('coil');

  // 7 THE BIG FISH: out in the open she comes for him and Jelly stings her (she flees); crouched in the weed, she
  //   grumbles past and he's spared
  r = await p.evaluate(() => { fresh({ calm: true }); at(1300, 256); go(2); let hunted = false;
    for (let t = 0; t < 900 && STING.n === 0; t++) { go(1, ['ArrowRight']); if (R1_FISH.mode === 'hunt') hunted = true; } go(40);
    return { hunted, n: STING.n, fish: R1_FISH.mode, gulped: false }; });
  check('the big fish: in the open she comes for him, and Jelly stings her before the gulp (she flees for good)', r.hunted && r.n === 1 && (r.fish === 'stung' || r.fish === 'gone'), r);
  r = await p.evaluate(() => { fresh({ calm: true }); const h = R1.hides[1]; at(h.x + 8, 256); go(1, ['ArrowDown']); go(1, ['ArrowDown']);
    R1_FISH.x = h.x + 120; R1_FISH.dir = -1; let grumbled = false;
    for (let t = 0; t < 600; t++) { go(1, ['ArrowDown']); if (R1_FISH.grum > 0) grumbled = true; }
    return { hidden: isHidden(), grumbled, n: STING.n, fish: R1_FISH.mode }; });
  check('the big fish: crouched in the weed he\'s hidden: she grumbles past and never strikes', r.hidden && r.grumbled && r.n === 0 && r.fish === 'patrol', r);
  await p.evaluate(() => { fresh({ calm: true }); const h = R1.hides[1]; at(h.x + 8, 256); go(1, ['ArrowDown']); R1_FISH.x = h.x - 10; R1_FISH.dir = 1; go(30, ['ArrowDown']); });
  await shot('weed');

  // 8 THE DOOR, and the way out: by the door she reaches and it opens; past it the floor ends, he sinks into the dark
  r = await p.evaluate(() => { fresh({ calm: true }); R1_LANCERS.forEach(F => F.mode = 'gone'); at(2400, 256); go(2); let shut = R1_DOOR.h > 0;
    for (let t = 0; t < 900 && R1_DOOR.h > 0; t++) go(1, ['ArrowRight']); const opened = R1_DOOR.h <= 0;
    let ended = false; for (let t = 0; t < 900 && !ended; t++) { go(1, ['ArrowRight']); ended = !!LEVEL.end; }
    let won = false; for (let t = 0; t < 400 && !won; t++) { go(1); won = gameover && win; }
    return { shut, opened, ended, won, x: Math.round(P.x) }; });
  check('the door: shut until he reaches it, then she opens it; past it he walks off the lip and sinks into the dark; the level is won',
    r.shut && r.opened && r.ended && r.won, r);
  await p.evaluate(() => { fresh({ calm: true }); R1_DOOR.h = 0; at(2560, 256); go(2); for (let t = 0; t < 300 && !LEVEL.end; t++) go(1, ['ArrowRight']); go(50); });
  await shot('dark');
  await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH); drawCragsEnd(90); });
  await p.screenshot({ path: path.join(OUT, 'crags_end.png') });

  // 9 DEPTH (engine/depth.js): one number per layer gives its pace, blur and haze; the world in focus at his plane;
  //   the near crags soft; the vista on the first crag pulls focus to the far reef, and lets it go when he moves
  r = await p.evaluate(() => { fresh({ calm: true }); const k = [depthK(-0.2), depthK(1)].map(v => +v.toFixed(3));
    const sharp = depthBlur(0), near = depthBlur(REEF_Z.near), far = depthBlur(REEF_Z.haze);
    at(380, 32); VIS.spots.forEach(s => s.seen = false); go(200); const pulled = +depthFocusNow().toFixed(2), worldSoft = depthBlur(0), farSharp = depthBlur(REEF_Z.haze);
    go(60, ['ArrowLeft']); go(60); const back = +depthFocusNow().toFixed(2);
    return { k, sharp, near: +near.toFixed(2), far: +far.toFixed(2), pulled, worldSoft: +worldSoft.toFixed(2), farSharp, back }; });
  check('depth: z gives pace (-0.2: 1.25 times; 1: half); his plane sharp, the near crags soft, the far haze a little soft; the vista pulls focus to the far reef (the world soft, the far sharp) and lets it go',
    r.k[0] === 1.25 && r.k[1] === 0.5 && r.sharp === 0 && r.near > 1 && r.far > 0 && r.far < r.near && Math.abs(r.pulled - 1.2) < 0.05 && r.worldSoft > 1 && r.farSharp === 0 && r.back === 0, r);
  r = await p.evaluate(() => { fresh({ calm: true }); const frameDraw = () => { ctx.setTransform(3, 0, 0, 3, 0, 0); const p0 = DEPTH.passes; draw(); return DEPTH.passes - p0; };
    at(700, R1.water + 40); go(5); frameDraw(); const b0 = DEPTH.bakes; let still = 0;   // (the first frame baked them all)
    for (let t = 0; t < 40; t++) { go(15, ['ArrowRight']); still += frameDraw(); }
    at(380, 32); VIS.spots.forEach(s => s.seen = false); let pulling = 0; for (let t = 0; t < 40; t++) { go(5); pulling += frameDraw(); }
    go(60, ['ArrowLeft']); go(60); const after = frameDraw();
    return { still, pulling, after, newBakes: DEPTH.bakes - b0 }; });
  check('depth, baked: while the focus is still the softened layers cost no pass (their pictures were softened once, on the first frame); while the vista pulls focus they\'re drawn live; after, baked again; nothing is baked mid-play', r.still === 0 && r.pulling > 0 && r.after === 0 && r.newBakes === 0, r);
  await p.evaluate(() => { fresh({ calm: true }); at(380, 32); VIS.spots.forEach(s => s.seen = false); go(200); });
  await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); draw(); });
  await p.screenshot({ path: path.join(OUT, 'crags_focus.png') });

  // and the view from the first crag's top
  await p.evaluate(() => { fresh({ calm: true }); at(385, 32); go(3); });
  await shot('top');
  console.log(JSON.stringify(errs));
  await b.close();
})();
