// The Shallows' level 2 (game/shallows2.js), played with real key presses: the door and Jelly's first flicker;
// the two climbs and their glides; the seesaw, solved the way it's meant to be; and the end.
//   node tests/stacks.js       Every line PASS; last line []. Screenshots tests/out/stacks_*.png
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
    window.go = (n, keys) => { for (let i = 0; i < n; i++) { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); } };
    window.at = (x, bot) => { P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; };
    window.fresh = () => { beginLevel(1); go(3); };
    window.walkTo = (x, max = 900) => { for (let t = 0; t < max && Math.abs(P.x - x) > 1.5; t++) go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft']); go(2); };
    window.land = () => { for (let t = 0; t < 900; t++) { go(1); if (P.grnd && t > 3) break; } };
    window.offRight = () => { for (let t = 0; t < 900; t++) { go(1, ['ArrowRight']); if (P.grnd && t > 20 && !P.chute) break; } go(4); };
  });
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `stacks_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // THE DOOR
  let r = await p.evaluate(() => { fresh(); let greys = 0, flips = 0, last = false, looked = false, held = 0;
    for (let t = 0; t < 600 && SH2_DOOR.h > 0; t++) { go(1, ['ArrowRight']); if (JELLY.grey !== last) { flips++; last = JELLY.grey; } if (JELLY.grey) greys++; if (P.dir < 0) looked = true; if (LEVEL.play.hold()) held++; }
    go(40); const after = JELLY.grey; walkTo(330); return { greys, flips, looked, held, after, open: SH2_DOOR.h, x: Math.round(P.x) }; });
  check('door: she reaches for it and flickers (grey, back, grey longer), he turns to look at her, then it opens and she is herself again', r.greys > 40 && r.flips >= 5 && r.looked && !r.after && r.open === 0 && r.x >= 328, r);
  // THE CLIMBS
  r = await p.evaluate(() => { at(560, 244); go(3); const hop = () => { go(1, ['ArrowRight', 'Space']); for (let t = 0; t < 200; t++) { go(1, ['ArrowRight']); if (P.grnd && t > 3) break; } go(2); };
    hop(); const onP1 = Math.round(P.y + P.h); walkTo(624); offRight(); const e = [Math.round(P.x), Math.round(P.y + P.h)];
    at(1060, 172); go(3); walkTo(1078); offRight(); return { onP1, e, island: [Math.round(P.x), Math.round(P.y + P.h)] }; });
  check('climbs: up onto the first tall pillar; the glide off it comes down on the stack; the glide off the second reaches the island', r.onP1 === 220 && r.e[1] === 300 && r.e[0] > 760 && r.island[1] === 320 && r.island[0] > 1400, r);
  await shot('climb');
  // THE SEESAW
  r = await p.evaluate(() => { at(1480, 320); go(3); const before = { open: SH2_PZ.open, low: SH2_PZ.gates[0].solid.h };
    walkTo(1700); const blocked = (walkTo(1850, 200), Math.round(P.x));                     // the low gate stops him
    walkTo(1655); go(60); const panned = !!LEVEL.pan; for (let t = 0; t < 300 && LEVEL.pan; t++) go(1);
    const flipped = { open: SH2_PZ.open, high: SH2_PZ.gates[1].solid.h };
    walkTo(1930); for (let i = 0; i < 8 && P.y + P.h > 165; i++) { go(1, ['Space']); land(); }     // up through the slabs
    for (let t = 0; t < 60; t++) { go(1, ['ArrowRight', ...(t < 14 ? ['Space'] : [])]); if (P.grnd && P.y + P.h <= 151 && t > 4) break; }
    const top = Math.round(P.y + P.h); walkTo(1980); go(60); const again = SH2_PZ.open;
    walkTo(1992); offRight(); return { before, blocked, panned, flipped, top, again, end: [Math.round(P.x), Math.round(P.y + P.h)] }; });
  check('seesaw: the high gate open and the low shut; the low gate stops him; the first stone flips them (the camera shows the far gate shut); up the pillar; the second flips them back; the glide lands on the far shore',
    r.before.open === 1 && r.before.low === 24 && r.blocked < 1800 && r.panned && r.flipped.open === 0 && r.flipped.high === 82 && r.top === 150 && r.again === 1 && r.end[1] === 262 && r.end[0] > 2240, r);
  await shot('far');
  r = await p.evaluate(() => { at(1992, 150); go(3); SH2_PZ.open = 0; SH2_PZ.gates.forEach((g, i) => { g.k = i === 0 ? 1 : 0; seesawPlace(g); });
    offRight(); const fell = Math.round(P.y + P.h); walkTo(2012);                        // wade back to the slabs on its far side
    for (let i = 0; i < 9 && P.y + P.h > 207; i++) { go(1, ['Space']); land(); }                   // up them
    for (let t = 0; t < 80; t++) { go(1, ['ArrowLeft', ...(t < 14 ? ['Space'] : [])]); if (P.grnd && t > 4) break; }   // and onto the top
    return { fell, back: Math.round(P.y + P.h) }; });
  check('seesaw: gliding with the high gate shut, he hits it and drops into the water, and can climb back up the pillar', r.fell === 366 && r.back === 150, r);
  r = await p.evaluate(() => { at(2300, 262); go(3); walkTo(2645); go(5); return { won: win, over: gameover }; });
  check('end: along the far shore to the way on; the level ends, won', r.won && r.over, r);
  console.log(errs); await b.close();
})();
