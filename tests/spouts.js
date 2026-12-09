// The Shallows' level 3 (game/shallows3.js), played with real key presses: the big fish's first shove; the spout
// on a beat; the ring solved the way it's meant to be (and the flicker on the way down); the pool and the fish;
// the well.   node tests/spouts.js     Every line PASS; last line []. Screenshots tests/out/spouts_*.png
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
    window.at = (x, bot) => { P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; };
    window.fresh = () => { beginLevel(2); go(3); };
    window.walkTo = (x, max = 1200) => { for (let t = 0; t < max && Math.abs(P.x - x) > 1.5; t++) { const lx = P.x; go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft']); if (P.grnd && P.x === lx && !P.push) go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft', 'Space']); } go(2); };   // (jumping up a step in the way)
    // through shoaled water as a player would: when one is ahead and coming, wait crouched in weed till it has passed over him
    window.wadeTo = (x, max = 4000) => { for (let t = 0; t < max && !(P.x >= x && P.grnd); t++) {
      const S = LEVEL.shoals.find(S => S.cool <= 0 && S.cx > P.x - 1 && S.cx - P.x < 90 && P.x + 5 > S.x0 - 20 && P.x + 5 < S.x1 + 20);
      const hide = LEVEL.hides.find(h => h.x + 15 > P.x - 70 && h.x + 15 < P.x + 100);
      if (S && hide && !P.push) { const hx = hide.x + 10; if (Math.abs(P.x - hx) > 2 && !isHidden()) go(1, [P.x < hx ? 'ArrowRight' : 'ArrowLeft']); else go(1, ['ArrowDown']); }
      else { const lx = P.x; go(1, ['ArrowRight']); if (P.grnd && P.x === lx && !P.push && !P.crouch) go(1, ['ArrowRight', 'Space']); } } };
    window.feet = () => Math.round(P.y + P.h);
    window.untilGround = (keys, max = 900) => { let t = 0; for (; t < max && P.grnd; t++) go(1, keys); for (; t < max; t++) { go(1, keys); if (P.grnd) break; } };
    window.turn = () => { const n = SH3_RING.flips; for (let t = 0; t < 120 && SH3_RING.flips === n; t++) go(1); go(60); return SH3_RING.open; };
  });
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `spouts_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // THE OPENING: off the shore into the deep; the fish holds him down and sends him back, once
  r = await p.evaluate(() => { fresh(); go(60); let held = 0, minX = 1e9, maxHoldY = 0, caughtX = null;
    for (let t = 0; t < 900 && SH3_FISH[0].mode !== 'gone'; t++) { go(1, ['ArrowRight']);
      const F = SH3_FISH[0]; if (F.mode === 'hold') { held++; if (caughtX === null) caughtX = P.x; maxHoldY = Math.max(maxHoldY, feet()); } }
    for (let t = 0; t < 40; t++) { go(1); minX = Math.min(minX, P.x); }
    wadeTo(600);
    return { held, caughtX: Math.round(caughtX), sentBack: Math.round(caughtX - minX), gone: SH3_FISH[0].mode, bottom: maxHoldY, out: [Math.round(P.x), feet()], fly: LEVEL.fly }; });
  check('opening: in the deep the big fish catches him, holds him on the bottom, and shoves him back the way he came; then it is gone, and he climbs out',
    r.held > 30 && r.sentBack > 40 && r.gone === 'gone' && r.bottom >= 380 && r.out[0] > 560, r);
  await p.evaluate(() => { fresh(); at(380, 390); go(1); SH3_FISH[0].x = 400; SH3_FISH[0].y = 360; for (let t = 0; t < 60 && SH3_FISH[0].mode !== 'hold'; t++) go(1); go(20); });
  await shot('fish');
  // the spout on a beat: shut, it doesn't lift him; blowing, it carries him up onto the ledge
  r = await p.evaluate(() => { fresh(); at(700, 290); go(2); while ((LEVEL.t % 240) < 160) go(1);   // wait till it's off
    walkTo(766, 60); go(20); const offFeet = feet(); while ((LEVEL.t % 240) !== 0) go(1);
    let top = 999; for (let t = 0; t < 200; t++) { go(1, ['ArrowRight']); top = Math.min(top, feet()); if (P.grnd && P.x > 780) break; }
    return { offFeet, top, on: [Math.round(P.x), feet()] }; });
  check('spout: shut, standing in it does nothing; when it blows it carries him up, and he steps off onto the ledge', r.offFeet === 290 && r.on[1] === 170 && r.on[0] > 780, r);
  await p.evaluate(() => { at(740, 290); go(2); while ((LEVEL.t % 240) !== 30) go(1); go(18, ['ArrowRight']); });
  await shot('spout');
  // THE RING: the glide down (the flicker); the floor stone to A; up A onto the pillar; its stone to B; up B
  r = await p.evaluate(() => { at(860, 170); go(2); let grey = 0, sag = 0;
    for (let t = 0; t < 400; t++) { go(1, ['ArrowRight']); if (JELLY.grey) grey++; if (P.chute && P.vy > 1.2) sag++; if (P.grnd && P.x > 882) break; }
    const floor = feet(), back = !JELLY.grey; walkTo(905); const o1 = turn();
    walkTo(970); untilGround(['ArrowRight']); const m = [Math.round(P.x), feet()];
    walkTo(1036); const o2 = turn(); walkTo(1090); untilGround(['ArrowRight']); const h = [Math.round(P.x), feet()];
    return { grey, sag, floor, back, o1, m, o2, h }; });
  check('ring: gliding down into the basin she drains to grey and the chute sags, and she comes back before he lands', r.grey > 10 && r.sag > 5 && r.floor >= 276 && r.back, r);
  check('ring: the floor stone turns it C to A; A carries him onto the middle pillar; its stone turns it to B; B carries him onto the high shelf',
    r.o1 === 0 && r.m[1] === 160 && r.o2 === 1 && r.h[1] === 70, r);
  await shot('ring');
  r = await p.evaluate(() => { fresh(); SH3_RING.open = 1; SH3_RING.gates.forEach(g => { g.k = g.group === 1 ? 1 : 0; seesawPlace(g); });
    at(905, 280); go(2); const o = turn(); walkTo(970); go(80); return { o, stuck: feet() }; });
  check('ring: turned one step too far (B to C), A stays shut and he stays on the floor', r.o === 2 && r.stuck === 280, r);
  // THE POOL: down the shaft; without C the fish has him; the stone to C; it sulks; across; to A; up and out
  r = await p.evaluate(() => { fresh(); SH3_RING.open = 1; SH3_RING.gates.forEach(g => { g.k = g.group === 1 ? 1 : 0; seesawPlace(g); });
    at(1280, 70); go(2); untilGround(['ArrowRight']); const landed = [Math.round(P.x), feet()];
    walkTo(1420, 300); let caught = false; for (let t = 0; t < 400 && !caught; t++) { go(1, ['ArrowRight']); caught = SH3_FISH[1].mode === 'hold'; }
    go(120); walkTo(1336); const o = turn(); go(30); const sulk = SH3_FISH[1].mode;
    walkTo(1590, 900); const crossed = Math.round(P.x), sulking = SH3_FISH[1].mode === 'sulk'; const o2 = turn();
    for (let t = 0; t < 90 && !SH3_SPOUTS[4].on(); t++) go(1);
    untilGround(['ArrowRight'], 400); return { landed, caught, o, sulk, crossed, sulking, o2, out: [Math.round(P.x), feet()] }; });
  check('pool: down the shaft onto the stone\'s step; the big fish has him while C is shut; the stone turns it to C and the fish sulks on the bottom; he crosses; the far stone turns it to A, and A carries him out onto the plateau',
    r.landed[1] === 350 && r.landed[0] < 1390 && r.caught && r.o === 2 && r.sulk === 'sulk' && r.crossed > 1580 && r.sulking && r.o2 === 0 && r.out[1] === 150 && r.out[0] > 1640, r);
  await p.evaluate(() => { fresh(); at(1440, 390); SH3_RING.open = 2; SH3_RING.gates.forEach(g => { g.k = g.group === 2 ? 1 : 0; seesawPlace(g); }); go(90); });
  await shot('pool');
  // THE WELL
  r = await p.evaluate(() => { fresh(); at(1700, 150); go(2); for (let t = 0; t < 300 && !LEVEL.end; t++) go(1, ['ArrowRight']); const held = LEVEL.play.hold();
    go(SH3_E.drop + 20); const falling = LEVEL.end.cy > 120; return { held, falling }; });
  await shot('well');
  r = Object.assign(r, await p.evaluate(() => { go(SH3_E.end); const free = !LEVEL.play.hold(), notYet = !gameover;
    for (let t = 0; t < 400 && !gameover; t++) go(1, ['ArrowRight']);
    return { free, notYet, won: win && gameover }; }));
  check('well: the bird flies up over the well and lets the conch fall in; it sits on the rim; he jumps in after it, and the level is won', r.held && r.falling && r.free && r.notYet && r.won, r);
  console.log(errs); await b.close();
})();
