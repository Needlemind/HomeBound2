// Menus and end cards test (engine/menus.js, game/hb2.js): what each screen says and where, read from the words it
// draws (px, wrapped). Every level that ends on a card shows its own, never the old test area's TEST AREA CLEAR (the
// Stacks and the Spouts did); the passwords list, with every level reached, fits on the screen with its hint (twelve
// rows ran off its foot); on a phone Down takes a password letter on through the alphabet (A to B) and Jump back (A to
// Z), the owner's, as its hint says (a fix of 2026-12-15 had swapped them, reading the old hint's UP THE ALPHABET); twelve levels, no test area (it left the game 2026-12-16);
// the level select lists them all, open to the furthest reached (it once had a test area's row play could never open);
// the select is a list on a scroll (the keys
// move the choice and the list follows; a tap chooses, a second plays; a drag scrolls); a level begun shows its opening
// card (number, name, password), and a restart doesn't; every password is five letters, all different; every letter
// of the title's words has a glyph; on a desk the wheel (a trackpad) scrolls the select and the jukebox, and the title's
// boxes are clicked. On a desk and on an emulated phone.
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

    // every level's end card (forced: won, its card up, the blink on): its own words
    let r = await p.evaluate(() => LEVELS.map((L, i) => { beginLevel(i); for (let k = 0; k < 5; k++) update();
      gameover = true; win = true; overAt = frame - endDelay() - 120; blink = 16;
      const w = said(() => GAME.drawEnd(120)).map(o => o.t); return { name: L.name, own: !!L.drawEnd, w }; }));
    const bad = r.filter(e => e.w.some(t => /TEST AREA|PEARLS|SCORE/.test(t)));
    const plain = r.filter(e => !e.own), named = plain.every(e => e.w.includes(e.name));
    check(`${kind}: no end card is the old test area's (TEST AREA CLEAR, PEARLS, SCORE); a level with none of its own shows its name`, !bad.length && named,
      { bad: bad.map(e => e.name), plain: plain.map(e => [e.name, e.w]) });
    const names = await p.evaluate(() => LEVELS.map(L => L.name));
    check(`${kind}: twelve levels, the Homecoming the last; no test area`, names.length === 12 && names[11] === 'THE HOMECOMING' && !names.some(n => /TEST/.test(n)), names);

    // the passwords list, every level reached: every row and the hint on the screen
    r = await p.evaluate(() => { localStorage.clear(); beginLevel(0); saveBest(LEVELS.length - 1); openPause(); choosePause(2);
      const w = said(() => drawPasswords()); paused = false; pausePw = false;
      return { n: w.filter(o => /^LEVEL /.test(o.t)).length, low: Math.max(...w.map(o => o.y)) + 5, VH, hint: w.some(o => /GO BACK/.test(o.t)),
        cols: [...new Set(w.filter(o => /^THE |^TEST /.test(o.t)).map(o => o.x))] }; });
    check(`${kind}: the passwords list, all ${r.n} levels reached, fits on the screen with its hint; the names in one column`, r.n === await p.evaluate(() => LEVELS.length) && r.hint && r.low <= r.VH - 4 && r.cols.length === 1, r);

    // the password screen on a phone's buttons: Down on through the alphabet, Jump back (keys: Up and Down as ever)
    r = await p.evaluate(() => { openPass(); const out = {};
      passKey({ code: 'ArrowDown', repeat: false, touch: true }); out.down = ABC[passSlots[0]];
      passKey({ code: 'Space', repeat: false, touch: true }); passKey({ code: 'Space', repeat: false, touch: true }); out.jump = ABC[passSlots[0]];
      openPass(); passKey({ code: 'ArrowUp', repeat: false }); out.up = ABC[passSlots[0]];
      passKey({ code: 'ArrowDown', repeat: false }); passKey({ code: 'ArrowDown', repeat: false }); out.keyDown = ABC[passSlots[0]];
      openPass(); const x = PB.x0 + PB.bw / 2;
      const tap = y => passTap({ x, y });
      tap(PB.y + PB.h + 4); out.tapBelow = ABC[passSlots[0]]; tap(PB.y - 4); tap(PB.y - 4); out.tapAbove = ABC[passSlots[0]];
      out.hint = said(() => drawPass(0)).map(o => o.t).filter(t => /JUMP/.test(t)); mode = 'title'; return out; });
    check(`${kind}: password letters: the phone's Down A to B, its Jump B to A to Z, as its hint says; a tap under a letter (▼) on, as Down, over it (▲) back, as Jump; the keys' Up A to B, Down to Z`, r.down === 'B' && r.jump === 'Z' && r.tapBelow === 'B' && r.tapAbove === 'Z' && (kind === 'desk' || /DOWN: A TO B.*JUMP: BACK/.test(r.hint.join(' '))) && r.up === 'B' && r.keyDown === 'Z', r);

    // the level select: every level listed, open to the furthest reached; test play opens every one
    r = await p.evaluate(() => { const out = {}; localStorage.clear(); saveBest(4); openSelect(false); out.max = selMax(); out.n = selCount();
      out.locked = said(() => drawSelect(0)).filter(o => o.t === 'LOCKED').length; openSelect(true); out.test = selMax(); mode = 'title'; return { ...out, all: LEVELS.length }; });
    check(`${kind}: the level select: all ${r.all} levels listed, open to the furthest reached, the rest LOCKED; test play opens every one`,
      r.max === 4 && r.n === r.all && r.locked > 0 && r.test === r.all - 1, r);

    // the select is a list on a scroll: the keys move the choice and the list follows it, every drawn row inside the list
    r = await p.evaluate(() => { localStorage.clear(); openSelect(true); const L = SEL_L(), n = selCount(), out = { n, vis: L.vis };
      for (let i = 0; i < n + 2; i++) selKey({ code: 'ArrowDown', repeat: false });
      const w = said(() => drawSelect(0)).filter(o => /^LEVEL /.test(o.t));
      out.cur = selCur; out.last = w.some(o => o.t === `LEVEL ${LEVELS[n - 1].num}`); out.inside = w.every(o => o.y >= L.top && o.y < L.top + L.vis * L.pitch);
      out.shown = w.length; for (let i = 0; i < n + 2; i++) selKey({ code: 'ArrowUp', repeat: false }); out.top = selCur === 0 && selScroll === 0; mode = 'title'; return out; });
    check(`${kind}: the select scrolls: Down to the last level brings it into view (no more than ${r.vis} rows drawn, all inside the list); Up back to the top`,
      r.cur === r.n - 1 && r.last && r.inside && r.shown <= r.vis + 1 && r.top, r);

    // a finger: a tap chooses a level, a second tap plays it; a drag scrolls (and plays nothing)
    r = await p.evaluate(() => { localStorage.clear(); openSelect(true); selCur = 0; selScroll = 0; const out = {};
      const R = c.getBoundingClientRect(), at = (x, y) => ({ target: c, clientX: R.left + x / VW * R.width, clientY: R.top + y / VH * R.height });
      const row = i => { const b = SEL_ROW(i); return at(b.x + 20, b.y + b.h / 2); };
      selDown(row(3)); selMove(at(SEL_X + 20, SEL_ROW(3).y + 5 + 3 * SEL_L().pitch)); selMove(row(1)); selUp(row(1)); out.drag = { mode, cur: selCur, scroll: +selScroll.toFixed(2) };
      selScroll = 0; selVel = 0; selDown(row(2)); selUp(row(2)); out.first = { mode, cur: selCur };
      selDown(row(2)); selUp(row(2)); out.second = { mode, lvl: LEVELS.indexOf(LEVELS.find(L => L.L === LEVEL)) };
      mode = 'title'; return out; });
    check(`${kind}: a tap chooses a level and a second plays it; a drag scrolls and plays nothing`,
      r.drag.mode === 'select' && r.drag.cur === 0 && r.first.mode === 'select' && r.first.cur === 2 && r.second.mode === 'play' && r.second.lvl === 2, r);

    // the opening card: each level's name, number and password as it's begun, over the play; not again on a restart
    r = await p.evaluate(() => { const out = [];
      for (const i of [0, 4, 6]) { localStorage.clear(); beginLevel(i); for (let k = 0; k < OPEN_CARD.in + 10; k++) update();
        const w = said(() => GAME.drawTop()).map(o => o.t), E = LEVELS[i]; reset(); for (let k = 0; k < 5; k++) update();
        const again = said(() => GAME.drawTop()).map(o => o.t);
        out.push({ name: E.name, ok: w.includes(E.name) && w.includes(`LEVEL ${E.num}`) && w.includes(`PASSWORD ${E.password}`), again }); }
      mode = 'title'; return out; });
    check(`${kind}: the opening card: number, name and password as a level begins (${r.map(e => e.name).join(', ')}); none on a restart`,
      r.every(e => e.ok && !e.again.length), r);

    // a mouse (desk): the wheel or a trackpad's scroll moves the select's list and the jukebox's; the title's two boxes,
    // clicked, open the password screen and the jukebox
    if (kind === 'desk') {
      const toPage = await p.evaluate(() => { const R = c.getBoundingClientRect(); return { l: R.left, t: R.top, k: R.width / VW }; });
      const at = (x, y) => [toPage.l + x * toPage.k, toPage.t + y * toPage.k];
      await p.evaluate(() => { localStorage.clear(); openSelect(true); selCur = 0; selScroll = 0; });
      await p.mouse.move(...at(160, 60)); await p.mouse.wheel(0, 200); const sel = await p.evaluate(() => ({ s: selScroll, max: selScrollMax(), cur: selCur, mode }));
      await p.mouse.wheel(0, -2000); const selBack = await p.evaluate(() => selScroll);
      await p.evaluate(() => { mode = 'title'; openJukebox(); }); await p.mouse.wheel(0, 200); const juke = await p.evaluate(() => JB.scroll);
      await p.evaluate(() => { jukeLeave(); mode = 'title'; });
      const click = async (b) => { await p.mouse.click(...at(b.x + b.w / 2, b.y + b.h / 2)); return p.evaluate(() => mode); };
      const pass = await click(await p.evaluate(() => PASS_BTN)); await p.evaluate(() => { mode = 'title'; });
      const jb = await click(await p.evaluate(() => JUKE_BTN)); await p.evaluate(() => { jukeLeave(); mode = 'title'; });
      const boxes = await p.evaluate(() => said(() => GAME.drawTitle(32)).map(o => o.t).filter(t => /PASSWORD|JUKEBOX/.test(t)));
      r = { sel, selBack, juke, pass, jb, boxes };
      check('desk: the wheel (a trackpad) scrolls the select and the jukebox, choosing nothing; the title\'s boxes, P PASSWORD and J JUKEBOX, open them when clicked',
        r.sel.max > 0 && r.sel.s === r.sel.max && r.sel.cur === 0 && r.sel.mode === 'select' && r.selBack === 0 && r.juke >= 4 && r.pass === 'pass' && r.jb === 'jukebox' &&
        r.boxes.includes('P PASSWORD') && r.boxes.includes('J JUKEBOX'), r);
    }

    // pausing: Esc alone, P does nothing in play (one key, one job: P is the title's password key)
    r = await p.evaluate(() => { localStorage.clear(); beginLevel(0); update(); const key = code => document.dispatchEvent(new KeyboardEvent('keydown', { code }));
      key('KeyP'); const p1 = paused; key('Escape'); const esc = paused; key('KeyP'); const stillP = paused; key('Escape'); const back = paused;
      const hint = said(() => { paused = true; drawPause && drawPause(0); paused = false; }).map(o => o.t).join(' '); mode = 'title'; return { p1, esc, stillP, back, hint }; });
    check(`${kind}: Esc pauses and resumes; P does neither`, !r.p1 && r.esc && r.stillP && !r.back && !/P TO RESUME/.test(r.hint), r);

    // the passwords: five letters each, all different, every one typeable (A to Z); every letter of the title's
    // words has a glyph of its own (an unknown one is drawn as a space)
    r = await p.evaluate(() => { const pw = LEVELS.map(L => L.password), bad = pw.filter(w => !/^[A-Z]{5}$/.test(w));
      const text = TITLE_SUB + TITLE_SCROLL + TITLE_STORY, missing = [...new Set([...text.toUpperCase()].filter(ch => ch !== ' ' && !F[ch]))];
      return { bad, dup: pw.length - new Set(pw).size, missing, pool: LEVELS.find(L => L.num === 11).password, garden: LEVELS.find(L => L.num === 10).password }; });
    check(`${kind}: every password five letters A to Z and all different (the Garden's ${r.garden}, the Pool's ${r.pool}); every letter of the title's words drawn`,
      !r.bad.length && !r.dup && !r.missing.length && r.pool === 'STILL' && r.garden === 'ARISE', r);
    await bc.close();
  }
  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
