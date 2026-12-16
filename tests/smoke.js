// Smoke test: loads the game, checks the title draws, then plays every area for a while with random input
// and with steady running, and reports any page errors. Screenshots go to tests/out/.
//   node tests/smoke.js
// Passing looks like: one line per area with "errors":0, and a last line of [].
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e.message)));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });   // the test drives every frame itself
  await p.goto(GAME); await p.waitForTimeout(300);
  const frame = () => p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); });
  await p.evaluate(() => { for (let i = 0; i < 60; i++) update(); }); await frame();
  await p.screenshot({ path: path.join(OUT, 'smoke_title.png') });
  // test play, behind the password TESTP: T on the title does nothing; the password opens the level select with every
  // level open; playing one unlocks nothing; TESTP is on no passwords list
  await p.keyboard.press('KeyT'); const tKey = await p.evaluate(() => mode);
  await p.evaluate(() => { mode = 'title'; openPass(); passSlots = [...'TESTP'].map(ch => ABC.indexOf(ch)); tryPass(); });
  await frame(); await p.screenshot({ path: path.join(OUT, 'smoke_testplay.png') });
  { const r = await p.evaluate(() => { localStorage.clear(); const open = mode === 'select' && selAll && selMax() === LEVELS.length - 1; startAt(3); const best = bestLevel();
      mode = 'title'; startGame(); const after = testRun; mode = 'title';
      const words = []; const px0 = window.px; window.px = (t, ...a) => { words.push(String(t)); return px0(t, ...a); };
      saveBest(LEVELS.length - 1); drawPasswords(0); GAME.drawTitle(200); window.px = px0; localStorage.clear();
      return { open, best, after, off: !GAME.testPlay, listed: words.some(w => /TESTP|TEST PLAY/.test(w)) }; });
    r.tKey = tKey; console.log(JSON.stringify({ testPlay: r.tKey === 'title' && r.off && r.open && r.best === 0 && r.after === false && !r.listed ? 'PASS' : 'FAIL', ...r })); }
  const n = await p.evaluate(() => LEVELS.length);
  for (let lvl = 0; lvl < n; lvl++) {
    for (const input of ['random', 'right']) {
      const r = await p.evaluate(([lvl, input]) => {
        localStorage.clear(); beginLevel(lvl);
        let s = 777; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const held = {};
        let minY = 1e9, maxX = 0, wet = 0, err = '';
        for (let t = 0; t < 2400 && !gameover; t++) {
          for (const k in K) K[k] = false;
          if (input === 'random') {
            if (t % 18 === 0) { for (const k of ['ArrowLeft', 'ArrowRight', 'Space', 'ArrowDown']) held[k] = false;
              const v = rnd(); if (v < 0.55) held.ArrowRight = true; else if (v < 0.8) held.ArrowLeft = true;
              if (rnd() < 0.4) held.Space = true; if (rnd() < 0.1) held.ArrowDown = true; }
            Object.assign(K, held);
          } else { K.ArrowRight = true; if (t % 40 < 8) K.Space = true; }
          update(); if (P.wet) wet++; minY = Math.min(minY, P.y); maxX = Math.max(maxX, P.x);
          if (t % 30 === 0) { try { draw(); } catch (e) { err = e.message; break; } }
        }
        return { area: CUR.name, input, frames: frame, maxX: Math.round(maxX), framesInWater: wet, pearls: orbs.filter(o => o.got).length + '/' + orbs.length, won: win, drawError: err };
      }, [lvl, input]);
      await frame(); await p.screenshot({ path: path.join(OUT, `smoke_${lvl}_${input}.png`) });
      console.log(JSON.stringify({ ...r, errors: errs.length }));
    }
  }
  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
