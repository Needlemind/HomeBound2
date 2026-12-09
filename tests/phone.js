// The page on a phone (engine/input.js, lockPage and the pad's release), on an emulated iPhone with touch:
// nothing can be selected, no long-press menu, no pinch or double-tap zoom; a pad button whose lift was lost is
// released as soon as no finger is on the screen; and no key is ever carried from one level into the next
// (the bug: Barnes ran on by himself after the landing).   node tests/phone.js    Every line PASS; last line [].
const path = require('path');
const { chromium, devices } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; localStorage.clear(); });
  await p.goto(GAME); await p.waitForTimeout(300);
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);
  let r = await p.evaluate(() => {
    const cs = el => getComputedStyle(el), cv = document.querySelector('canvas'), bR = document.getElementById('bR');
    const blocked = type => { const e = new Event(type, { cancelable: true, bubbles: true }); cv.dispatchEvent(e); return e.defaultPrevented; };
    const vp = document.querySelector('meta[name=viewport]').content;
    return { vp, sel: [cs(document.body).webkitUserSelect || cs(document.body).userSelect, cs(cv).webkitUserSelect || cs(cv).userSelect, cs(bR).webkitUserSelect || cs(bR).userSelect],
      touch: [cs(document.documentElement).touchAction, cs(document.body).touchAction, cs(cv).touchAction],
      callout: cs(cv).webkitTouchCallout, blocked: ['selectstart', 'contextmenu', 'dblclick', 'gesturestart'].map(blocked) }; });
  check('page: no selecting or highlighting, no long-press menu, no pinch or double-tap zoom (set by the engine)',
    /user-scalable=no/.test(r.vp) && /maximum-scale=1/.test(r.vp) && r.sel.every(v => v === 'none') && r.touch.every(v => v === 'none') && r.blocked.every(Boolean), r);
  r = await p.evaluate(() => { startAt(0); for (let i = 0; i < 3; i++) update(); const bR = document.getElementById('bR');
    bR.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); const held = K.ArrowRight;   // pressed, and its lift lost (no pointerup)
    const t = new Touch({ identifier: 1, target: bR, clientX: 10, clientY: 10 });
    document.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [t] }));
    return { held, after: K.ArrowRight }; });
  check('pad: a press whose lift was lost is let go as soon as no finger is on the screen', r.held === true && r.after === false, r);
  r = await p.evaluate(() => { beginLevel(0); update(); P.x = 2760; P.y = 300 - P.h; LEVEL.mural = SH1_SINK[1] + 5;
    const bR = document.getElementById('bR'); bR.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));   // holding Right through the walk out
    let t = 0; while (!gameover && t < 600) { update(); t++; }
    bR.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));   // and pressed again on the end screen, never lifted
    advance(); const x0 = P.x; for (let i = 0; i < 120; i++) update();
    const lv1 = { lv, moved: Math.round(P.x - x0), right: !!K.ArrowRight };
    beginLevel(1); update(); K.ArrowRight = true; LEVEL.auto = true; LEVEL.door.t = 9999; P.x = WW - P.w - 2; for (let i = 0; i < 30 && !gameover; i++) update();
    const end2 = !!K.ArrowRight; advance(); const x1 = P.x; for (let i = 0; i < 60; i++) update();
    return { lv1, end2, lv2: { lv, moved: Math.round(P.x - x1) } }; });
  check('levels: no key carried into the next level: after the landing\'s walk out (held Right), and after level 2\'s run off stage',
    r.lv1.lv === 1 && r.lv1.moved === 0 && !r.lv1.right && !r.end2 && r.lv2.lv === 2 && r.lv2.moved === 0, r);
  await b.close(); console.log(JSON.stringify(errs));
})();
