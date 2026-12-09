// Jelly's eggs (game/kit.js, newEggs; DESIGN.md "Jelly's eggs"), played with real key presses: in each level he walks
// into each egg and it goes into his pack (saved at once); begun again, the level remembers it; the count goes up
// by one each; a new save starts with none. The landing's bonus door carries the clutch, lit last.
//   node tests/eggs.js     Every line PASS; last line [].   (Reachability: tests/reach.js, each level's egg goals)
const path = require('path');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto(GAME); await p.waitForTimeout(300);
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);
  let r = await p.evaluate(() => { localStorage.clear(); PROGRESS.loaded = false;
    const go = (n, keys) => { for (let i = 0; i < n; i++) { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); } };
    const out = [];
    for (const lv of [0, 1, 2]) { beginLevel(lv); go(3); if (LEVEL.reach.prepare) LEVEL.reach.prepare(LEVEL); const E = LEVEL.eggs;   // (as mid-play: the door open, the fish away)
      for (const e of E.list) { const before = eggsTaken();
        P.x = e.x - 24; P.y = e.y - P.h; P.vx = 0; P.vy = 0; P.grnd = true; go(2);
        let t = 0; for (; t < 120 && !e.got; t++) go(1, ['ArrowRight']);
        out.push({ key: e.key, got: e.got, plus1: eggsTaken() === before + 1 }); } }
    const saved = JSON.parse(localStorage.getItem('homebound2-progress') || '{}').extra?.eggs || [];
    beginLevel(1); go(3); const kept = LEVEL.eggs.list.every(e => e.got);
    return { out, saved, kept, total: eggsTaken() }; });
  check('eggs: in each Shallows level he walks into each egg and it goes into his pack, one more each time',
    r.out.length === 3 && r.out.every(o => o.got && o.plus1), r.out);
  check('eggs: kept in the save at once, and a level begun again remembers them (three in the Shallows)',
    r.saved.length === 3 && r.kept && r.total === 3, r);
  r = await p.evaluate(() => { clearProgress(); beginLevel(1); update(); LEVEL.reach.prepare(LEVEL);
    const go = (n, keys) => { for (let i = 0; i < n; i++) { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); } };
    const e = LEVEL.eggs.list[0]; P.x = e.x + 20; P.y = e.y - P.h; P.vx = 0; P.vy = 0; P.grnd = true; go(2);
    for (let t = 0; t < 120 && !e.got; t++) go(1, ['ArrowLeft']);
    go(16); const thrill = JELLY.thrill, bright = GAME.heroSprites() === HERO_JELLY_BRIGHT[0] || GAME.heroSprites() === HERO_JELLY_BRIGHT[1];
    go(40); const after = JELLY.thrill, calm = HERO_JELLY.includes(GAME.heroSprites());
    let drawn = 0; const orig = window.drawEggTally; window.drawEggTally = () => { drawn++; orig(); };
    draw(); const inPlay = drawn; LEVEL.noScene = false; gameover = true; draw(); const atEnd = drawn - inPlay; gameover = false; window.drawEggTally = orig;
    return { thrill, bright, after, calm, inPlay, atEnd, total: EGGS_IN_GAME }; });
  check('eggs: as one reaches his pack Jelly shivers, bright, then settles; the tally of ten shows in play, not on the end screen',
    r.thrill > 0 && r.bright && r.after === 0 && r.calm && r.inPlay === 1 && r.atEnd === 0 && r.total === 10, r);
  r = await p.evaluate(() => { clearProgress(); beginLevel(0); update(); return { total: eggsTaken(), there: LEVEL.eggs.list.every(e => !e.got) }; });
  check('eggs: a cleared save starts with none, and they are all back in place', r.total === 0 && r.there, r);
  r = await p.evaluate(() => { beginLevel(0); update(); const D = SH1_BONUS; D.t = 1; let lit = -1;
    for (let t = 1; t < 140; t++) { updateBonusDoor(D); if (lit < 0 && D.t > 0 && bonusSign(D, D.needs.length) > 0.5) lit = D.t; }
    return { mark: D.mark, lit, last: BONUS_REACH + D.needs.length * BONUS_STEP }; });
  check('bonus door: the landing\'s carries the clutch of eggs, lit after the five power signs, then out with them',
    r.mark === 'eggs' && r.lit === r.last, r);
  await b.close(); console.log(JSON.stringify(errs));
})();
