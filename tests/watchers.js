// The watchers' calls (game/creature.js): what each means, and the "look" call just before one comes into view.
// The camera is swept across each level that has watchers perched (the Stacks, the Spouts, the Conch, the
// workbench) with SND.sfx listened to, and the calls checked against where each watcher was.
//   node tests/watchers.js     Every line PASS; last line []
const path = require('path');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto(GAME); await p.waitForTimeout(300);
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);
  await p.evaluate(() => {
    window.heard = []; SND.sfx = (name, r, pan, v, wet) => heard.push({ name, pan, frame });
    window.looks = []; const wc = window.watcherCall; window.watcherCall = (kind, x, ...a) => { if (kind === 'look') looks.push({ x, camX }); return wc(kind, x, ...a); };
    // for each watcher in turn, the level begun afresh and the camera swept along at its height, one step a frame,
    // the level's tick (or update) run: where the camera was when its look call came, and when it came into view
    window.sweep = (song, list) => { const n = LEVELS.findIndex(l => l.song === song);
      return list().map((w, i) => { beginLevel(n); for (let k = 0; k < 400; k++) update(); watchReset();   // (an opening played out first)
        const W = list()[i], B = levelPlay(), o = { call: null, inView: null };
        for (let x = 0; x <= WW - VW; x += 3) { frame++; camX = x; camY = Math.max(0, Math.min(CAM_MAXY, W.y - VH * 0.6));
          const was = heard.length, lw = looks.length; if (B.tick) B.tick(); else if (B.update) B.update();
          const mine = looks.slice(lw).findIndex(l => l.x === W.x);
          if (mine >= 0) { const h = heard.slice(was).filter(h => h.name === 'call')[mine];
            o.call = o.call ? { twice: true } : { x, side: W.x < camX ? -1 : W.x > camX + VW ? 1 : 0, pan: h && h.pan }; }
          if (o.inView === null && W.x > camX && W.x < camX + VW) o.inView = x; }
        return o; }); };
  });
  // the meanings: each kind its own sound
  let r = await p.evaluate(() => { const got = []; heard.length = 0; camX = 0;
    for (const k of ['look', 'here', 'chat']) { watcherCall(k, camX + 100, 1); got.push(heard[heard.length - 1].name); } return got; });
  check('meanings: look (pay attention to me) is the warbling call, here (over here) the two notes, chat their chirps', r.join() === 'call,call2,chirp', r);

  // the look call just before each comes into view, from its side, once; none for one already in view
  for (const [song, list, name] of [['stacks', 'SH2_WATCHERS', 'the Stacks'], ['spouts', 'SH3_WATCHERS', 'the Spouts'], ['conch', 'SH4_WATCHERS', 'the Conch']]) {
    r = await p.evaluate(([song, list]) => sweep(song, () => window.eval(list).filter(w => !w.gone)), [song, list]);
    const ok = r.every(o => o.inView === 0 ? !o.call : o.call && o.call.x <= o.inView && o.inView - o.call.x <= 72 && o.call.side === 1 && o.call.pan > 0);
    check(`${name}: each watcher calls "look" from the right just before it comes into view (about a second, the camera walking), none already in view`, ok, r);
  }
  r = await p.evaluate(() => { const pass = () => { const was = heard.filter(h => h.name === 'call').length;
      for (let x = 0; x <= WW - VW; x += 3) { camX = x; camY = Math.max(0, Math.min(CAM_MAXY, SH2_WATCHERS[0].y - VH * 0.6)); levelPlay().tick(); }
      return heard.filter(h => h.name === 'call').length - was; };
    beginLevel(LEVELS.findIndex(l => l.song === 'stacks')); camX = 0; const n1 = pass(), again = pass();
    beginLevel(LEVELS.findIndex(l => l.song === 'stacks')); camX = 0; const fresh = pass(); return { n1, again, fresh }; });
  check('once: a second pass over the same watchers is silent; begun again, they call again', r.n1 > 0 && r.again === 0 && r.fresh === r.n1, r);
  console.log(JSON.stringify(errs));
  await b.close();
})();
