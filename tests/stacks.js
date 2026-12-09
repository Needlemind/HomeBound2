// The Shallows' level 2 (game/shallows2.js), played with real key presses: the door and Jelly's first flicker;
// the two climbs and their glides; the seesaw, solved the way it's meant to be; and the end.
//   node tests/stacks.js       Every line PASS; last line []. Screenshots tests/out/stacks_*.png
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

let r, r2, r3, r4, r5;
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
  r = await p.evaluate(() => { fresh(); let lifted = 60, slammed = false, greyRun = 0, run = 0, looked = false, shutWhileGrey = true;
    for (let t = 0; t < 700 && SH2_DOOR.h > 0; t++) { go(1, ['ArrowRight']); const d = LEVEL.door;
      if (d.t > 0 && d.t < SH2_D.slam) lifted = Math.min(lifted, SH2_DOOR.h);
      if (d.t === SH2_D.slam + 1) slammed = SH2_DOOR.h === 60;
      if (JELLY.grey) { run++; greyRun = Math.max(greyRun, run); if (SH2_DOOR.h < 60) shutWhileGrey = false; } else run = 0;
      if (P.dir < 0) looked = true; }
    go(40); const after = JELLY.grey; walkTo(330); return { lifted, slammed, greyRun, looked, shutWhileGrey, after, open: SH2_DOOR.h, x: Math.round(P.x) }; });
  check('door: she reaches (teal) and it lifts, then slams down; she drains to grey and nothing happens (he turns to look at her); her colour comes back and it opens',
    r.lifted < 40 && r.slammed && r.greyRun > 60 && r.shutWhileGrey && r.looked && !r.after && r.open === 0 && r.x >= 328, r);
  await shot('door');
  // THE CLIMBS: the columns, moving (jumping right whenever he's on one), then the glides
  r = await p.evaluate(() => { at(340, 330); go(3); let tops = new Set(), rode = 0;
    for (let t = 0; t < 1500; t++) { const on = P.grnd && SH2_COLS.find(c => Math.abs(c.y - (P.y + P.h)) < 1.5 && P.x + P.w > c.x && P.x < c.x + c.w);
      if (on) { tops.add(on.i); if (on.dy) rode++; }
      go(1, P.grnd && t % 30 < 2 ? ['ArrowRight', 'Space'] : ['ArrowRight']);
      if (P.grnd && Math.abs(P.y + P.h - SH2_P1.y) < 1.5 && P.x > SH2_P1.x) break; }
    const onP1 = Math.round(P.y + P.h); walkTo(624); offRight(); const e = [Math.round(P.x), Math.round(P.y + P.h)];
    at(1060, 172); go(3); walkTo(1078); offRight(); return { cols: tops.size, rode, onP1, e, island: [Math.round(P.x), Math.round(P.y + P.h)] }; });
  check('climbs: up the moving columns (riding them as they rise and fall) onto the tall pillar; the glide off it comes down on the stack; the glide off the second reaches the island',
    r.cols >= 4 && r.rode > 10 && r.onP1 === 220 && r.e[1] === 300 && r.e[0] > 760 && r.island[1] === 320 && r.island[0] > 1400, r);
  await shot('climb');
  // THE SEESAW
  r = await p.evaluate(() => { at(1480, 320); go(3); const before = { open: SH2_PZ.open, low: SH2_PZ.gates[0].solid.h };
    walkTo(1700); const blocked = (walkTo(1850, 200), Math.round(P.x));                     // the low gate stops him
    walkTo(1655); go(60); const panned = !!LEVEL.pan; for (let t = 0; t < 300 && LEVEL.pan; t++) go(1);
    const flipped = { open: SH2_PZ.open, high: SH2_PZ.gates[1].solid.h };
    walkTo(1930); for (let i = 0; i < 8 && P.y + P.h > 165; i++) { go(1, ['Space']); land(); }     // up through the slabs
    for (let t = 0; t < 60; t++) { go(1, ['ArrowRight', ...(t < 14 ? ['Space'] : [])]); if (P.grnd && P.y + P.h <= 151 && t > 4) break; }
    const top = Math.round(P.y + P.h); walkTo(1980); go(60); const again = SH2_PZ.open, panned2 = !!LEVEL.pan; for (let t = 0; t < 300 && LEVEL.pan; t++) go(1);
    walkTo(1992); offRight(); return { before, blocked, panned, flipped, top, again, panned2, end: [Math.round(P.x), Math.round(P.y + P.h)] }; });
  check('seesaw: the high gate open and the low shut; the low gate stops him; the first stone flips them (the camera shows the far gate shut); up the pillar; the second flips them back (and the camera shows it open); the glide lands on the far shore',
    r.before.open === 1 && r.before.low === 24 && r.blocked < 1800 && r.panned && r.flipped.open === 0 && r.flipped.high === 82 && r.top === 150 && r.again === 1 && r.panned2 && r.end[1] === 262 && r.end[0] > 2240, r);
  await shot('far');
  r = await p.evaluate(() => { at(1992, 150); go(3); SH2_PZ.open = 0; SH2_PZ.gates.forEach((g, i) => { g.k = i === 0 ? 1 : 0; seesawPlace(g); });
    offRight(); const fell = Math.round(P.y + P.h); walkTo(2012);                        // wade back to the slabs on its far side
    for (let i = 0; i < 9 && P.y + P.h > 207; i++) { go(1, ['Space']); land(); }                   // up them
    for (let t = 0; t < 80; t++) { go(1, ['ArrowLeft', ...(t < 14 ? ['Space'] : [])]); if (P.grnd && t > 4) break; }   // and onto the top
    return { fell, back: Math.round(P.y + P.h) }; });
  check('seesaw: gliding with the high gate shut, he hits it and drops into the water, and can climb back up the pillar', r.fell === 366 && r.back === 150, r);
  r = await p.evaluate(() => { at(2300, 262); go(3); walkTo(2390); const before = !LEVEL.end;
    for (let t = 0; t < 30 && !LEVEL.end; t++) go(1, ['ArrowRight']);
    const held = !!LEVEL.end, x0 = P.x; go(SH2_E2.grab - 4, ['ArrowRight']); const still = Math.abs(P.x - x0) < 0.5, reaching = sh2Reach(LEVEL.end.t);
    return { before, held, still, reaching, bird: !!birdNow(LEVEL), perched: !SH2_WATCHERS[2].gone }; });
  await shot('reach');
  r2 = await p.evaluate(() => { go(10, ['ArrowRight']); return { taken: LEVEL.end.t >= SH2_E2.grab, recoil: sh2Reach(LEVEL.end.t) < 0.82 }; });
  await shot('swipe');
  r3 = await p.evaluate(() => { go(SH2_E2.end - SH2_E2.grab + 10); const b = birdNow(LEVEL);
    return { waiting: !!b && b.sit && LEVEL.bird && LEVEL.bird.perch === 0, seen: b && b.x > camX && b.x < camX + VW, free: !LEVEL.play.hold() }; });
  await shot('waits');
  // THE CHASE: off the far shore onto the stack; up the moving columns to the tall stack; down to the last shore
  r4 = await p.evaluate(() => { walkTo(2520); go(60); const b = birdNow(LEVEL), ahead = LEVEL.bird.perch === 1 && b.x > camX && b.x < camX + VW;
    walkTo(2553); for (let t = 0; t < 900; t++) { go(1, t < 12 ? ['ArrowRight', 'Space'] : ['ArrowRight']); if (P.grnd && t > 20) break; }
    const s1 = [Math.round(P.x), Math.round(P.y + P.h)], moved = !!(LEVEL.bird.fly || LEVEL.bird.perch === 2);
    for (let t = 0; t < 1500; t++) { go(1, P.grnd && t % 30 < 2 ? ['ArrowRight', 'Space'] : ['ArrowRight']); if (P.grnd && Math.abs(P.y + P.h - SH2_S2.y) < 1.5 && P.x > SH2_S2.x) break; }
    const s2 = [Math.round(P.x), Math.round(P.y + P.h)]; go(70); const perch2 = LEVEL.bird.perch === 3;
    walkTo(SH2_S2.x + 28); offRight(); const last = [Math.round(P.x), Math.round(P.y + P.h)], auto = LEVEL.auto;
    return { ahead, s1, moved, s2, perch2, last, auto }; });
  await shot('chase');
  r5 = await p.evaluate(() => { let t = 0; for (; t < 600 && !gameover; t++) go(1, ['ArrowLeft']); return { won: win, over: gameover, t }; });   // (keys ignored: he runs)
  check('end: the conch glows on the far shore; walking up holds him while Jelly reaches; the last watcher swoops, takes it, and waits at the lip ahead, in view',
    r.before && r.held && r.still && r.reaching > 0.5 && r.bird && !r.perched && r2.taken && r2.recoil && r3.waiting && r3.seen && r3.free, { r, r2, r3 });
  check('chase: near the lip it flies on to the stack (still in view); a running jump and glide to the stack (it moves on); up the moving columns to the tall stack (it moves on); the glide down to the last shore, where it goes for good',
    r4.ahead && r4.s1[1] === 318 && r4.moved && r4.s2[1] === 236 && r4.perch2 && r4.last[1] === 300 && r4.auto, r4);
  check('end: he runs after it by himself (holding Left does nothing) and off stage right; the level is won', r5.won && r5.over, r5);
  console.log(errs); await b.close();
})();
