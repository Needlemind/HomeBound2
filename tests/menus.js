// Menus and end cards test (engine/menus.js, game/hb2.js): what each screen says and where, read from the words it
// draws (px, wrapped). Every level that ends on a card shows its own, never the workbench's TEST AREA CLEAR (the
// Stacks and the Spouts did); the passwords list, with every level reached, fits on the screen with its hint (twelve
// rows ran off its foot); on a phone the Jump button takes a password letter up the alphabet (A to B), as its hint and
// its ▲ say, and Down back (they were the wrong way round); the level select has no row for the workbench until it's
// been reached (a LOCKED row play could never open), and test play lists it. On a desk and on an emulated phone.
//   node tests/menus.js
// Passing looks like: every line starts PASS, and a last line of [].
const path = require('path');
const { chromium, devices } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

(async () => {
  const b = await chromium.launch();
  const errs = [];
  for (const kind of ['desk', 'phone']) {
    const bc = await b.newContext(kind === 'desk' ? { viewport: { width: 960, height: 600 } } : { ...devices['iPhone 13 landscape'] });
    const p = await bc.newPage(); p.on('pageerror', e => errs.push(kind + ': ' + e.message));
    await p.addInitScript(() => { window.requestAnimationFrame = () => 0; localStorage.clear(); });
    await p.goto(GAME); await p.waitForTimeout(400);
    await p.evaluate(() => {                                   // the words a frame draws, with where
      const px0 = window.px; window.WORDS = null;
      window.px = (t, x, y, col) => { if (window.WORDS) window.WORDS.push({ t: String(t), x, y }); return px0(t, x, y, col); };
      window.said = f => { window.WORDS = []; f(); const w = window.WORDS; window.WORDS = null; return w; };
    });

    // every level's end card (forced: won, its card up, the blink on): its own words, never the workbench's
    let r = await p.evaluate(() => LEVELS.map((L, i) => { beginLevel(i); for (let k = 0; k < 5; k++) update();
      gameover = true; win = true; overAt = frame - endDelay() - 120; blink = 16;
      const w = said(() => GAME.drawEnd(120)).map(o => o.t); return { name: L.name, workbench: !!L.workbench, own: !!L.drawEnd, w }; }));
    const bad = r.filter(e => !e.workbench && e.w.some(t => /TEST AREA|PEARLS|SCORE/.test(t)));
    const plain = r.filter(e => !e.own && !e.workbench), named = plain.every(e => e.w.includes(e.name));
    check(`${kind}: no level's end card is the workbench's (TEST AREA CLEAR, PEARLS, SCORE); a level with none of its own shows its name`, !bad.length && named,
      { bad: bad.map(e => e.name), plain: plain.map(e => [e.name, e.w]) });
    check(`${kind}: the workbench's own card still says TEST AREA CLEAR`, r.some(e => e.workbench && e.w.includes('TEST AREA CLEAR')), r.filter(e => e.workbench));

    // the passwords list, every level reached: every row and the hint on the screen
    r = await p.evaluate(() => { localStorage.clear(); beginLevel(0); saveBest(LEVELS.length - 1); openPause(); choosePause(2);
      const w = said(() => drawPasswords()); paused = false; pausePw = false;
      return { n: w.filter(o => /^LEVEL /.test(o.t)).length, low: Math.max(...w.map(o => o.y)) + 5, VH, hint: w.some(o => /GO BACK/.test(o.t)),
        cols: [...new Set(w.filter(o => /^THE |^TEST /.test(o.t)).map(o => o.x))] }; });
    check(`${kind}: the passwords list, all ${r.n} levels reached, fits on the screen with its hint; the names in one column`, r.n === await p.evaluate(() => LEVELS.length) && r.hint && r.low <= r.VH - 4 && r.cols.length === 1, r);

    // the password screen on a phone's buttons: Jump up the alphabet, Down back (keys: Up and Down as ever)
    r = await p.evaluate(() => { openPass(); const out = {};
      passKey({ code: 'Space', repeat: false, touch: true }); out.jump = ABC[passSlots[0]];
      passKey({ code: 'ArrowDown', repeat: false, touch: true }); passKey({ code: 'ArrowDown', repeat: false, touch: true }); out.down = ABC[passSlots[0]];
      openPass(); passKey({ code: 'ArrowUp', repeat: false }); out.up = ABC[passSlots[0]];
      passKey({ code: 'ArrowDown', repeat: false }); passKey({ code: 'ArrowDown', repeat: false }); out.keyDown = ABC[passSlots[0]];
      out.hint = said(() => drawPass(0)).map(o => o.t).filter(t => /ALPHABET/.test(t)); mode = 'title'; return out; });
    check(`${kind}: password letters: the phone's Jump A to B, its Down B to A to Z; the keys' Up A to B, Down to Z`, r.jump === 'B' && r.down === 'Z' && r.up === 'B' && r.keyDown === 'Z', r);

    // the level select: no workbench row until it's reached; test play lists every level
    r = await p.evaluate(() => { const rows = () => said(() => drawSelect(0)).filter(o => /^LEVEL /.test(o.t)).length, out = {};
      localStorage.clear(); const wb = LEVELS.findIndex(L => L.workbench);
      saveBest(wb - 1); openSelect(false); out.played = rows(); out.locked = said(() => drawSelect(0)).some(o => o.t === 'LOCKED' || o.t === LEVELS[wb].name);
      saveBest(wb); openSelect(false); out.reached = rows();
      localStorage.clear(); openSelect(true); out.test = rows(); mode = 'title'; return { ...out, wb, n: LEVELS.length }; });
    check(`${kind}: the level select: every level to the last (${r.wb}), no workbench row; ${r.n} once it's reached, and in test play`,
      r.played === r.wb && !r.locked && r.reached === r.n && r.test === r.n, r);
    await bc.close();
  }
  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
