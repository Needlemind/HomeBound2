// The landing, section by section: checks each thing it teaches still works, that the lagoon really needs the
// glide, and that nowhere in the water is a trap he can't climb out of. Screenshots of each section go to tests/out/landing_*.png.
//   node tests/landing.js
// Passing looks like: every line starts PASS, then a last line of [] (no page errors).
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.go = (n, keys) => { for (let t = 0; t < n; t++) { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); }
      return { x: Math.round(P.x), bot: Math.round(P.y + P.h), g: P.grnd, crouch: P.crouch, chute: P.chute, push: P.push, hid: isHidden() }; };
    window.at = (x, bot) => { P.push = 0; setTouchCrouch(false); if (P.crouch) setCrouch(false); P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.apexY = P.y; P.leaveB = bot;
      camX = Math.max(0, Math.min(WW - VW, x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); };
    window.edge = () => { const g = LEVEL.colliders.find(c => P.x + P.w > c.x && P.x < c.x + c.w && Math.abs(c.y - (P.y + P.h)) < 1); return g ? g.x + g.w : 0; };
    window.hop = () => { for (let t = 0; t < 200 && P.x + P.w < edge() - 1; t++) go(1, ['ArrowRight']); go(1, ['ArrowRight', 'Space']);
      for (let t = 0; t < 260; t++) { const r = go(1, ['ArrowRight']); if (r.g && t > 3) break; } return go(4); };
    window.walkOff = dir => { for (let t = 0; t < 300; t++) { go(1, [dir]); if (!P.grnd) break; } for (let t = 0; t < 300; t++) { if (go(1).g && t > 2) break; } return go(2); };
    window.fresh = () => { beginLevel(0); go(3); LEVEL.wake = 4; LEVEL.noChute = false; };
    window.snap = () => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); };
    beginLevel(0); let opens = 0; window.opens = () => opens; const was = JELLY.onOpen; JELLY.onOpen = () => { opens++; if (was) was(); };
  });
  const shot = async n => { await p.evaluate(() => snap()); await p.screenshot({ path: path.join(OUT, `landing_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // ACT 1: the beach
  let r = await p.evaluate(() => { at(200, SH1_BEACH(205)); let top = 0; for (let t = 0; t < 400 && P.x < 480; t++) { go(1, ['ArrowRight']); top = Math.max(top, runAmount()); } return { opens: opens(), top: +top.toFixed(2), ...go(20) }; });
  check('beach: running down the long dune slope he builds to a run, and walks into the water', r.opens === 0 && r.top > 0.9 && r.bot >= 346 && r.g, r); await shot('beach');
  r = await p.evaluate(() => { for (let t = 0; t < 200 && P.x < 512; t++) go(1, ['ArrowRight']); const out = []; for (let i = 0; i < 6; i++) out.push(hop().bot); return { out, opens: opens(), asleep: LEVEL.wake }; });
  check('climb: hops up the five slabs onto the headland', r.out.join() === '322,298,274,250,226,204' && r.opens === 0, r); await shot('climb');
  r = await p.evaluate(() => { at(710, 250); go(3); const fell = go(120, ['ArrowRight']); at(542, 360); go(3); go(1, ['Space']); const back = go(80); return { fell: fell.bot, back: back.bot, opens: opens() }; });
  check('climb: a fall is into the water, and the low slab is in reach from the sea floor', r.fell === 360 && r.back === 322 && r.opens === 0, r);
  // ACT 2: Jelly wakes, and catches him
  r = await p.evaluate(() => { beginLevel(0); go(3); at(830, 204); go(2); for (let t = 0; t < 60 && LEVEL.wake === 0; t++) go(1, ['ArrowRight']);
    const woke = LEVEL.wake === 1, away = JELLY.away, x0 = P.x; go(60, ['ArrowRight']); const held = Math.abs(P.x - x0) < 0.5; go(70); const waiting = LEVEL.wake === 2, msg = toast;
    const j = { x: Math.round(LEVEL.jelly.x), y: Math.round(LEVEL.jelly.y) }; go(400); const still = LEVEL.wake === 2 && P.grnd; return { woke, away, held, waiting, msg, j, still }; });
  check('Jelly wakes: on the headland she leaves his back (he\'s held), flutters out over the drop and waits', r.woke && r.away && r.held && r.waiting && r.msg === 'STEP OFF THE EDGE' && r.j.x > 950 && r.still, r); await shot('wake');
  r = await p.evaluate(() => { const o0 = opens(); for (let t = 0; t < 200 && !P.chute; t++) go(1, ['ArrowRight']); const caught = P.chute, back = !JELLY.away;
    for (let t = 0; t < 600; t++) { const q = go(1, ['ArrowRight']); if (q.g) break; } return { caught, back, opened: opens() - o0, bot: Math.round(P.y + P.h), x: Math.round(P.x) }; });
  check('Jelly catches him: he steps off, she swoops in as the chute, and carries him to the island', r.caught && r.back && r.bot <= 334 && r.x > 1096, r);
  r = await p.evaluate(() => { beginLevel(0); go(3); at(900, 204); go(2); go(1, ['ArrowRight']); go(130); go(1, ['ArrowRight', 'Space']); let caught = false; for (let t = 0; t < 120; t++) { go(1, ['ArrowRight']); if (P.chute) caught = true; } return { caught }; });
  check('Jelly catches him if he jumps off, too', r.caught, r);
  await p.evaluate(() => { beginLevel(0); go(3); at(900, 204); go(2); go(1, ['ArrowRight']); go(96); }); await shot('waking');
  r = await p.evaluate(() => { beginLevel(0); go(3); const s0 = LEVEL.speck; at(530, 360); go(100); return { s0, s1: LEVEL.speck }; });
  check('the creature, a speck on a far stack, lifts off as he wades in, and flies away', r.s0 === 0 && r.s1 === 80, r);
  r = await p.evaluate(() => { beginLevel(0); go(3); const fly0 = LEVEL.flyT; at(1200, 330); go(4); const fly1 = LEVEL.flyT; return { fly0, fly1 }; });
  check('the creature flies over as he reaches the island', r.fly0 === 0 && r.fly1 > 0, r);
  r = await p.evaluate(() => { LEVEL.wake = 4; LEVEL.noChute = false; const saved = CHUTE.has; CHUTE.has = () => false; at(930, 204); go(3); const q = hop(); CHUTE.has = saved;
    for (let t = 0; t < 900 && P.x < 1125; t++) go(1, ['ArrowRight']); const w = go(40, ['ArrowRight']); return { fell: q.bot, waded: w.bot }; });
  check('without her he falls short into the water, and wades up onto the island', r.fell === 360 && r.waded <= 334, r);
  // fish
  r = await p.evaluate(() => { at(1390, 360); let pushed = 0, hid = 0; for (let t = 0; t < 600; t++) { const q = go(1, ['ArrowDown']); if (q.push > 0) pushed++; if (q.hid) hid++; } return { pushed, hid }; });
  check('fish: crouched in the weed, the shoal never finds him', r.pushed === 0 && r.hid === 600, r);
  await p.evaluate(() => { at(1390, 360); go(2, ['ArrowDown']); LEVEL.shoals[0].cx = 1420; go(30, ['ArrowDown']); }); await shot('hide');
  r = await p.evaluate(() => { at(1440, 360); const S = LEVEL.shoals[0]; S.cx = 1490; S.cool = 0; let pushed = 0; for (let t = 0; t < 300; t++) if (go(1).push > 0) pushed++; return { pushed, x: Math.round(P.x) }; });
  check('fish: in the open, the shoal finds him and pushes him back', r.pushed > 0 && r.x < 1440, r);
  r = await p.evaluate(() => { at(1460, 360); const S = LEVEL.shoals[0]; S.cx = 1430; S.dir = 1; S.cool = 0; let pushed = 0, chased = 0;
    for (let t = 0; t < 200; t++) { if (go(1, ['ArrowRight']).push > 0) pushed++; if (S.chase) chased++; } return { pushed, chased }; });
  check('fish: once he\'s past a shoal, it lets him go (they only come from in front)', r.pushed === 0 && r.chased === 0, r);
  // crawl
  r = await p.evaluate(() => { at(1660, 340); const stand = go(80, ['ArrowRight']); go(300, ['ArrowRight', 'ArrowDown']); const out = go(30, ['ArrowRight']); return { stand, out }; });
  check('crawl: standing, the crag stops him; on hands and knees he goes under and stands up beyond', r.stand.x < 1692 && r.out.x > 1792 && !r.out.crouch, r);
  r = await p.evaluate(() => { const bD = document.getElementById('bD'), tap = () => { bD.dispatchEvent(new Event('pointerdown')); bD.dispatchEvent(new Event('pointerup')); };
    at(1660, 340); go(2); tap(); go(2); const down = P.crouch; go(330, ['ArrowRight']); const under = P.crouch && P.x > 1792;
    tap(); go(2); const up = !P.crouch; tap(); go(2); const again = P.crouch; go(1, ['Space']); go(3); const jumpUp = !P.crouch && P.grnd;
    tap(); go(2); const blocked = (() => { at(1740, 340); go(2); tap(); go(2); tap(); go(5); return P.crouch; })();   // under the rock he stays down
    return { down, under, up, again, jumpUp, blocked };
  });
  check('crawl on a phone: tap Down and he stays down, crawling with Right alone; tap again or Jump to stand (not under the rock)', r.down && r.under && r.up && r.again && r.jumpUp && r.blocked, r);
  await p.evaluate(() => { at(1710, 340); go(30, ['ArrowRight', 'ArrowDown']); }); await shot('crawl');
  // ACT 3: the lagoon
  r = await p.evaluate(() => { at(1840, 340); go(3); const out = []; for (let i = 0; i < 3; i++) out.push(hop().bot); return out; });
  check('puzzle: the steps climb out of the sandbar', r[0] === 306 && r[1] === 272 && (r[2] === 238 || r[2] === 214), r);
  r = await p.evaluate(() => { at(1970, 238); go(3); const q = hop(); return { bot: q.bot, x: q.x }; });
  check('puzzle: the glide from the top step falls short, onto the lagoon rock', r.bot === 326 && r.x < 2300, r);
  r = await p.evaluate(() => { fresh(); at(1840, 340); go(3); for (let i = 0; i < 3; i++) hop(); at(1975, 238); go(30); at(1915, 184); go(80); at(1880, 306); go(3); go(40, ['ArrowRight']);
    return { lit: SH1_PZ.lit, fade: SH1_PZ.fade }; });
  check('stones: climbing past them, or stopping away from one, lights nothing', r.lit === 0 && r.fade === 0, r);
  r = await p.evaluate(() => { fresh(); const q = [], reached = []; const toward = x => { for (let t = 0; t < 200 && Math.abs(P.x + 5 - x) > 6; t++) go(1, [P.x + 5 < x ? 'ArrowRight' : 'ArrowLeft']); };
    const stop = () => { let k = 0; for (let t = 0; t < 70; t++) { go(1); if (SH1_PZ.reach.t > REACH_WAIT) k = Math.max(k, 1); } reached.push(k); q.push(SH1_PZ.lit); };
    at(1970, 238); go(3); hop(); toward(2196); stop();                                         // the glide, onto the lagoon rock
    at(1930, 272); go(3); walkOff('ArrowLeft'); toward(1896); stop();                          // the low step
    at(1885, 162); go(3); const shut = (() => { go(1, ['ArrowRight', 'Space']); for (let t = 0; t < 200; t++) { if (go(1, ['ArrowRight']).g && t > 3) break; } return Math.round(P.y + P.h); })();
    at(1940, 214); go(3); go(1, ['Space']); for (let t = 0; t < 100; t++) { if (go(1).g && t > 3) break; } toward(1952); stop();   // up onto the slab under the lip
    const solved = SH1_PZ.solved; go(60);
    at(1885, 162); go(3); go(1, ['ArrowRight', 'Space']); for (let t = 0; t < 200; t++) { if (go(1, ['ArrowRight']).g && t > 3) break; }
    return { q, reached, shut, solved, open: SH1_SEAL.w, top: Math.round(P.y + P.h) }; });
  check('stones: stopping beside each, Jelly reaches out and lights it: the far one (after the glide), the low one, the high one; the seal opens, and he climbs up through', r.q.join() === '1,2,3' && r.reached.join() === '1,1,1' && r.shut === 162 && r.solved && r.open === 0 && r.top === 118, r);
  await shot('seal');
  r = await p.evaluate(() => { fresh(); VIS.spots[0].seen = true; at(1891, 306); go(70); const first = SH1_PZ.lit, again = !VIS.spots[0].seen;
    at(2191, 326); go(70); const one = SH1_PZ.lit; go(50); at(1947, 184); go(70); return { first, again, one, after: SH1_PZ.lit, solved: SH1_PZ.solved, seal: SH1_SEAL.w }; });
  check('stones: out of order, the lit ones go out (and the view from the top step can be watched again)', r.first === 0 && r.again && r.one === 1 && r.after === 0 && !r.solved && r.seal === 20, r);
  r = await p.evaluate(() => { const miss = [];
    SH1_STONES.forEach((st, i) => { const g = SH1.colliders.find(c => Math.abs(c.y - st.y) < 1 && st.x >= c.x && st.x < c.x + c.w);
      for (let x = g.x; x <= g.x + g.w - P.w; x += 2) { fresh(); VIS.spots[0].seen = true; SH1_PZ.lit = i; at(x, st.y); go(50); if (SH1_PZ.lit !== i + 1) miss.push([i, x]); } });
    return { miss: miss.slice(0, 10), n: miss.length }; });
  check('stones: standing still anywhere on a stone\'s ledge (the rock, the step, the slab) lights it', r.n === 0, r);
  r = await p.evaluate(() => { const far = []; const starts = [];
    for (const c of LEVEL.colliders) { if (c.y <= SH1_CRAG.y + 1 || c.x + c.w < 1840 || c.x > 2240 || c.y >= 349) continue; for (let x = c.x; x < c.x + c.w - 6; x += 8) starts.push([x, c.y]); }
    for (const [x, y] of starts) for (const plan of ['walk', 'jump', 'jumpLate']) { fresh(); at(x, y); go(3); let air = false;
      for (let t = 0; t < 900; t++) { const k = plan === 'walk' || t > 0 ? ['ArrowRight'] : ['ArrowRight', 'Space']; if (plan === 'jumpLate' && !P.grnd && !air) { air = true; } go(1, plan === 'jumpLate' && P.grnd && air === false && P.x + P.w >= (LEVEL.colliders.find(q => Math.abs(q.y - (P.y + P.h)) < 1 && P.x + P.w > q.x && P.x < q.x + q.w) || {x: 0, w: 0}).x + 0 ? ['ArrowRight', 'Space'] : k);
        if (P.y + P.h > 349 || (t > 5 && P.grnd && P.x > x + 20)) break; }
      if (P.x > 2330) far.push([x, y, plan, Math.round(P.x)]); }
    return { n: starts.length, far }; });
  check('puzzle: from nowhere below the crag\'s top does a glide reach the arch (the sea stack stops it)', r.n > 10 && r.far.length === 0, r);
  r = await p.evaluate(() => { const jump = (x, bot, dir) => { at(x, bot); go(3); go(1, dir ? [dir, 'Space'] : ['Space']); for (let t = 0; t < 200; t++) { if (go(1, dir ? [dir] : []).g && t > 3) break; } return Math.round(P.y + P.h); };
    fresh(); return [jump(1962, 238, 'ArrowLeft'), jump(1950, 214, null), jump(1940, 184, 'ArrowLeft'), jump(1885, 162, 'ArrowRight')]; });
  check('puzzle: under the crag\'s lip, slabs lead up and back from the top step, to the gap: sealed', r.join() === '184,184,162,162', r);
  r = await p.evaluate(() => { at(1960, 118); go(3); for (let t = 0; t < 300 && P.x + P.w < 2009; t++) go(1, ['ArrowRight']); go(1, ['ArrowRight', 'Space']);
    for (let t = 0; t < 700; t++) { const q = go(1, ['ArrowRight']); if (q.g || P.y + P.h > 351) break; } go(2, ['ArrowDown']); return { x: Math.round(P.x), hid: isHidden(), in: P.x >= SH1_WEED.x && P.x + P.w <= SH1_WEED.x + SH1_WEED.w + 2 }; });
  check('puzzle: from the crag\'s lip the glide clears the shoal and comes down against the arch, by the weed at its mouth', r.x > 2400 && r.x < 2450, r);
  r = await p.evaluate(() => { at(2420, 360); go(2, ['ArrowDown']); const hid = isHidden(); const S = LEVEL.shoals[1]; S.cx = 2380; S.cool = 0; let pushed = 0;
    for (let t = 0; t < 300; t++) if (go(1, ['ArrowDown']).push > 0) pushed++;
    for (let t = 0; t < 500 && P.x < 2506; t++) { if (go(1, ['ArrowDown', 'ArrowRight']).push > 0) pushed++; }
    go(20, ['ArrowRight']); for (let t = 0; t < 80 && P.x < 2540; t++) go(1, ['ArrowRight']); const a = go(2); const b2 = hop(); return { hid, pushed, a: a.bot, b: b2.bot };
  });
  check('puzzle: hidden in the weed, then crawl through the arch, walk up the sand, up onto the shore', r.hid && r.pushed === 0 && r.a === 336 && r.b === 300, r);
  await p.evaluate(() => { at(2420, 360); go(2, ['ArrowDown']); go(50, ['ArrowDown', 'ArrowRight']); }); await shot('arch');
  r = await p.evaluate(() => { const saved = LEVEL.shoals; LEVEL.shoals = []; const stuck = [];
    for (let x = 470; x < 2560; x += 8) {
      if (LEVEL.colliders.some(c => c.t === 'g' && x + P.w > c.x && x < c.x + c.w && 360 - STAND_H < c.y + c.h && 360 > c.y)) continue;   // inside rock
      at(x, 360); go(2); let out = false;
      for (const dir of ['ArrowLeft', 'ArrowRight']) for (const crawl of [false, true]) { if (out) break;          // walking and hopping; or crawling first (through the arch, from as far back as the stack)
        for (let t = 0; t < 900 && !out; t++) { go(1, crawl && t < 700 ? [dir, 'ArrowDown'] : t % 24 < 2 ? [dir, 'Space'] : [dir]); if (P.grnd && P.y + P.h < 349) out = true; } if (!out) { at(x, 360); go(2); } }
      if (!out) stuck.push(x);
    }
    LEVEL.shoals = saved; return { stuck: stuck.slice(0, 12), n: stuck.length }; });
  check('no traps: from anywhere on the sea floor he can climb out of the water', r.n === 0, r);
  r = await p.evaluate(() => { fresh(); at(2430, 360); go(5);
    for (let t = 0; t < 200 && P.x > 2330; t++) go(1, ['ArrowLeft']); const walkedPast = SH1_BONUS.t;   // wading past: nothing
    at(2392, 360); go(3); let lit = 0, most = 0; for (let t = 0; t < 160; t++) { go(1); lit = SH1_BONUS.needs.filter((_, i) => bonusSign(SH1_BONUS, i) === 1).length; most = Math.max(most, lit); }
    const after = SH1_BONUS.t, again = (go(60), SH1_BONUS.t);                                 // once: not again while he stays
    for (let t = 0; t < 80; t++) go(1, ['ArrowRight']); for (let t = 0; t < 80; t++) go(1, ['ArrowLeft']); go(10); const back = SH1_BONUS.t;
    return { walkedPast, most, after, again, back, shut: LEVEL.colliders.length === SH1.colliders.length }; });
  await shot('bonus');
  check('bonus door: stopping beside it, Jelly reaches out, all five signs light and die (not yet); once each time he comes to it; wading past does nothing', r.walkedPast === 0 && r.most === 5 && r.after === 0 && r.again === 0 && r.back > 0, r);
  r = await p.evaluate(() => { const keep = LEVEL.colliders; LEVEL.colliders = keep.filter(c => !(c.x >= 1650 && c.x < 2010 && c.y < 340));   // a clear run of sand
    const jump = pre => { at(1620, 340); go(5); go(pre, ['ArrowRight']); const x0 = P.x; go(1, ['ArrowRight', 'Space']); for (let t = 0; t < 120; t++) { go(1, ['ArrowRight']); if (P.grnd) break; } return Math.round(P.x - x0); };
    at(1620, 340); go(5); go(80, ['ArrowRight']); const x = P.x; go(1, ['ArrowRight']); const top = +(P.x - x).toFixed(2);
    const walk = jump(4), run = jump(80); go(1, ['ArrowLeft']); const turned = P.runT; LEVEL.colliders = keep; return { top, walk, run, turned }; });
  check('run: keeping on across open sand he builds to a run, and a running jump goes further; turning resets it', r.top > 1.6 && r.run > r.walk * 1.4 && r.turned === 0, r);
  r = await p.evaluate(() => { const keep = LEVEL.colliders; LEVEL.colliders = keep.filter(c => !(c.x >= 1650 && c.x < 2010 && c.y < 340)); const out = {};
    for (const [name, pc] of [['quick', { walk: 1.15, run: 0.8, delay: 12, ramp: 30 }], ['slow', { walk: 0.6, run: 0 }]]) {
      LEVEL.pace = pc; at(1620, 340); go(5); go(80, ['ArrowRight']); const x = P.x; go(1, ['ArrowRight']); out[name] = +(P.x - x).toFixed(2); }
    LEVEL.pace = undefined; LEVEL.colliders = keep; return out; });
  check('pace: a level can set its own (quicker, or slow with no run at all)', r.quick > 2.2 && Math.abs(r.slow - 0.66) < 0.01, r);
  r = await p.evaluate(() => { fresh(); at(1975, 238); go(30); const before = !!VIS.cur; go(60); const started = !!VIS.cur; let L0 = 1e9, R0 = 0, T0 = 1e9, B0 = 0;
    const lit = [], seal = []; for (let t = 0; t < 560; t++) { go(1); if (SH1_PZ.showLit > (lit[lit.length - 1] || 0)) lit.push(SH1_PZ.showLit); seal.push(SH1_SEAL.w);
      L0 = Math.min(L0, camX); R0 = Math.max(R0, camX + VW); T0 = Math.min(T0, camY); B0 = Math.max(B0, camY + VH); }
    const arrow = GAME.guide(); go(200); return { before, started, lit, opened: Math.min(...seal), closed: SH1_SEAL.w, view: [L0, R0, T0, B0].map(Math.round), back: SH1_BIRD.mode, mine: SH1_PZ.lit, arrow }; });
  check('vista: standing still on the top step, the creature lights the stones in order, the seal opens for it and closes behind it; the camera follows it (the rock, the steps, the gap)', !r.before && r.started && r.lit.join() === '1,2,3' && r.opened === 0 && r.closed === 20 && r.view[0] < 1880 && r.view[1] > 2236 && r.view[2] < 118 && r.back === 'sit' && r.mine === 0 && r.arrow === null, r);
  await p.evaluate(() => { fresh(); at(1975, 238); go(60 + 40 + 150); }); await shot('vista');
  r = await p.evaluate(() => { fresh(); at(1975, 238); go(90); const on = !!VIS.cur; go(560); const at10 = VIS.k; go(80); const after = VIS.k; go(200); return { on, at10, after, again: VIS.k, seen: VIS.spots[0].seen, bird: SH1_BIRD.mode }; });
  check('vista: standing still, the view comes back to him after 10 seconds, and doesn\'t start again', r.on && r.at10 > 0.9 && r.after === 0 && r.again === 0 && r.seen && r.bird === 'sit', r);
  r = await p.evaluate(() => { fresh(); VIS.spots[0].seen = true; at(2200, 326); go(40); const up = SH1_BIRD.mode; at(1975, 238); go(120); const sat = SH1_BIRD.mode; SH1_PZ.lit = 2; at(1947, 184); go(80); go(30); return { up, sat, off: SH1_BIRD.mode }; });
  check('the creature lifts off its rock when he comes close and settles again when he\'s gone; once he opens the seal it flies off', r.up === 'up' && r.sat === 'sit' && r.off === 'off', r);
  r = await p.evaluate(() => { beginLevel(0); go(5); const t0 = toast; for (let t = 0; t < 600 && P.x < 495; t++) go(1, ['ArrowRight']); const hint = toast;
    LEVEL.wake = 4; LEVEL.noChute = false; VIS.spots.forEach(q => q.seen = true); at(1975, 238); GUIDE.best = 1975; GUIDE.still = 0; go(300); const early = GAME.guide(); go(320); const late = GAME.guide();
    go(12, ['ArrowRight']); const stepped = GAME.guide(); hop(); for (let t = 0; t < 100 && Math.abs(P.x + 5 - 2196) > 6; t++) go(1, [P.x + 5 < 2196 ? 'ArrowRight' : 'ArrowLeft']); go(70); const lit = SH1_PZ.lit, arrived = GAME.guide(); go(620); const next = GAME.guide();
    SH1_PZ.lit = 3; SH1_PZ.solved = true; GAME.guide(); go(620); const gap = GAME.guide(); LEVEL.top = true; at(2010, 118); GUIDE.best = 2010; GUIDE.still = 0; GAME.guide(); go(620); const weed = GAME.guide();
    return { hint, early, late, stepped, lit, arrived, next, gap, weed }; });
  check('guide: hints show as he passes; stuck at the puzzle, the arrow points to the next stone (then the gap, then the weed), stays as he heads for it, goes when he gets there', r.hint === 'JUMP FROM STONE TO STONE' && r.early === null && r.late && r.late.x === 2196 && r.stepped && r.stepped.x === 2196 && r.lit === 1 && r.arrived === null && r.next && r.next.x === 1896 && r.gap && r.gap.x === 1890 && r.weed && r.weed.x === 2428, r);
  r = await p.evaluate(() => { at(2600, 300); go(20, ['ArrowRight']); go(40); const reach = LEVEL.door.reach; go(120); const open = SH1_DOOR.h; go(200, ['ArrowRight']); return { reach, open, mural: LEVEL.mural, wall: SH1_WALL.h }; });
  check('door: Jelly reaches for it and it opens; the mural starts', r.reach === 1 && r.open === 0 && r.mural > 0 && r.wall === 60, r);
  await p.evaluate(() => go(60)); await shot('mural');
  r = await p.evaluate(() => { const before = LEVEL.mural; go(280); const sunk = SH1_WALL.h; let t = 0; for (; t < 400 && !gameover; t++) go(1); return { before, sunk, gameover, win, x: Math.round(P.x), t }; });
  check('end: the mural greys, the back wall sinks into the floor, and he walks out through the gap; the level ends, won', r.before < 270 && r.sunk === 0 && r.gameover && r.win && r.x > 2880, r); await shot('end');
  r = await p.evaluate(() => { const lv = [SH1, SH2, SH3, SH4].map(L => ({ depth: !!L.depth && L.depth.focus === 0, n: L.near.length, kinds: [...new Set(L.near.map(q => q.kind))].join() }));
    let covered = [], seen = 0;   // walk every level's ground, the camera as it follows him: no near piece is ever over him
    for (const lvi of [0, 1, 2, 3]) { beginLevel(lvi); go(1); VIS.spots.forEach(q => q.seen = true); LEVEL.open = null;
      for (let x = 40; x < LEVEL.w - 40; x += 24) { at(x, shSurface(LEVEL, x + 5)); go(1); snap(); go(1); snap();
        for (const q of LEVEL.near) if (q.seen === frame) { seen++; if (q.a < 1) covered.push([lvi, x, q.kind + q.x]); } } }
    return { lv, seen, covered: covered.slice(0, 5) }; });
  check('near layer: all four Shallows levels have depth and a few near pieces (grass, rock, kelp) at the frame\'s foot; walking their ground, one is in view often and never over him', r.lv.every(l => l.depth && l.n >= 3) && r.seen > 40 && !r.covered.length, r);
  r = await p.evaluate(() => { beginLevel(1); go(1); VIS.spots.forEach(q => q.seen = true); const q = LEVEL.near.find(n => n.kind === 'grass'); at(q.x - 60, shSurface(LEVEL, q.x)); go(30); return 0; });
  await shot('near');
  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
