// The Wreck, area 4: its first chapter, THE GANGWAY (game/wreck.js, its look in game/wreck-art.js; the swing in
// game/swing.js, the octopuses in game/octopus.js), played with real key presses: out of her tunnel, the watchers
// changing as they fly out into the cerise; the glide down onto the causeway; the break, a jump that falls short and
// her catch (the first swing, its one line of help), pumped and leapt off to the far side; the forecastle (a saved
// checkpoint) and the snatch at the watcher perched too low; a hatch, swung; a fall into the tween deck and the crate
// back up; the cargo well's grabber: stung the first time, a drag down into the well the second (her sting resting);
// Restart back to the checkpoint; resuming a saved Wreck there; the chapter's end at the foremast's foot.
//   node tests/wreck.js     Every line PASS; last line []. Screenshots tests/out/wreck_*.png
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
    window.fresh = () => { localStorage.clear(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(1); };
    window.stand = (x, y) => { P.x = x; P.y = y - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.swing = null; P.fling = 0; P.leaveB = y; P.apexY = P.y;
      camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); };
    // run right and jump at the edge x; true once she has caught a ring
    window.jumpFor = (edge, max = 300) => { for (let i = 0; i < max; i++) { const k = ['ArrowRight']; if (P.grnd && P.x + 10 > edge) k.push('Space'); go(1, k); if (P.swing) return true; } return false; };
    // pump with the swing and leap when it's swinging east hard enough; then hold right till he lands
    window.swingOver = () => { for (let i = 0; i < 400 && P.swing; i++) { const s = P.swing, k = [s.w > 0 ? 'ArrowRight' : 'ArrowLeft']; if (s.ang > 0.6 && s.w > 0) k.push('Space'); go(1, k); }
      for (let i = 0; i < 300 && !P.grnd; i++) go(1, ['ArrowRight']); };
    window.feet = () => Math.round(P.y + P.h);
  });
  const {WK_CW, WK_LOW, WK_RUB, WK_FC, WK_DECK, WK_TW, WK_HOLES, WK_CP} = await p.evaluate(() => ({WK_CW, WK_LOW, WK_RUB, WK_FC, WK_DECK, WK_TW, WK_HOLES, WK_CP}));   // (its shapes, for the checks)
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `wreck_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 1 THE START: from black in her tunnel, Jelly white on his back (bleach 1), the shanty; the watchers fly out and change
  r = await p.evaluate(() => { fresh(); const a = {song: SND.song, bleach: JELLY.bleach, x: P.x, birds: LEVEL.birds.every(b => b.form === 0)}; go(300);
    return {...a, changed: LEVEL.birds.every(b => b.form === 1), feathers: LEVEL.feathers.length > 0}; });
  check('the start: in her tunnel, white Jelly, the shanty; the watchers leave as birds and change as they fly out into the cerise, feathers drifting',
    r.song === 'shanty' && r.bleach === 1 && r.x === 26 && r.birds && r.changed && r.feathers, r);
  await shot('start');
  r = await p.evaluate(() => { for (let i = 0; i < 1500 && !(P.grnd && feet() === WK_CW.y); i++) go(1, ['ArrowRight']); return {feet: feet(), x: Math.round(P.x), grnd: P.grnd}; });
  check('out of the tunnel, the glide down onto the causeway', r.grnd && r.feet === 600, r);

  // 2 THE BREAK: a running jump falls short; she catches the ring; the one line of help; pumped and leapt to the far side
  r = await p.evaluate(() => { stand(470, WK_CW.y); go(1); const caught = jumpFor(WK_CW.gap0 - 4); const a = {caught, ring: P.swing && WK_RINGS.indexOf(P.swing.a), toast: toastT > 0 ? toast : ''};
    go(6); return a; });
  check('the break: jumping for the far side, she catches the ring on the fallen yard; he is told how to let go', r.caught && r.ring === 0 && /LET GO/.test(r.toast), r);
  await shot('swing');
  r = await p.evaluate(() => { swingOver(); return {feet: feet(), x: Math.round(P.x)}; });
  check('pumping and leaping at the right moment carries him over to the causeway beyond the break', r.feet === WK_CW.y && r.x > WK_CW.gap1, r);
  r = await p.evaluate(() => { stand(500, WK_CW.y); go(1); jumpFor(WK_CW.gap0 - 4); go(4, ['ArrowDown']); for (let i = 0; i < 400 && !P.grnd; i++) go(1); return {feet: feet(), x: Math.round(P.x)}; });
  check('letting go straight down (Down) drops him to the ledge under the break (the rubble back up): ground, never a life', r.feet === WK_LOW.y || r.feet === WK_RUB.y, r);

  // 3 THE FORECASTLE: the checkpoint is saved; the snatch at the watcher perched too low
  r = await p.evaluate(() => { fresh(); go(1400); stand(WK_FC.x0 + 10, WK_FC.y); go(40, ['ArrowRight']); return {cp: LEVEL.cp, saved: loadProgress().extra.wreck.cp}; });
  check('the forecastle: a checkpoint, saved', r.cp === 1 && r.saved === 1, r);
  r = await p.evaluate(() => { stand(WK_FC.x0 + 160, WK_FC.y); const sat = LEVEL.birds[WK_FLOCK.low].sit; go(60, ['ArrowRight']); const on = !!LEVEL.snatch; go(WK_SNATCH.flee - 10);
    return {sat, on, mode: WK_OCTO0.mode}; });
  await shot('snatch');
  r = {...r, ...(await p.evaluate(() => { go(80); const b = LEVEL.birds[WK_FLOCK.low]; return {fled: b.flee === 1, done: LEVEL.snatched, gone: b.py < 400, held: P.grnd}; }))};
  check('the snatch: in sight of it, an octopus in the forecastle porthole reaches for the watcher on the barrel; it flees high, and never at him',
    r.sat && r.on && r.fled && r.done && r.gone, r);

  // 4 THE WAIST: a hatch swung; a fall into the tween deck costs one step and the crate takes him back up
  r = await p.evaluate(() => { stand(1440, WK_DECK.y); go(2); const caught = jumpFor(1496); const ring = P.swing && WK_RINGS.indexOf(P.swing.a); swingOver(); return {caught, ring, feet: feet(), x: Math.round(P.x)}; });
  check('the first hatch: she takes the ring on the stay and he swings over', r.caught && r.ring === 1 && r.feet === WK_DECK.y && r.x + 10 > 1582, r);   // (on the deck beyond it: his feet past its edge)
  await shot('deck');
  r = await p.evaluate(() => { stand(1530, WK_TW.y); go(2); let up = false;
    for (let i = 0; i < 400 && !up; i++) { const k = [];                          // to the crate, up onto it, straight up, then left over the deck
      if (P.swing) { swingOver(); if (P.grnd && feet() === WK_DECK.y) { up = true; break; } continue; }   // (jumping up into the hatch, she may take its ring: out by the swing)
      if (P.grnd && feet() === WK_TW.y) { k.push('ArrowLeft'); if (P.x < 1528) k.push('Space'); }
      else if (P.grnd && feet() === WK_TW.y - 30) k.push('Space');
      else if (!P.grnd && feet() < WK_DECK.y) k.push('ArrowLeft');
      go(1, k); if (P.grnd && feet() === WK_DECK.y) up = true; }
    return {up, x: Math.round(P.x), feet: feet()}; });
  check('in the tween deck under the hatch: up the crate and back onto the deck (or she takes the hatch\'s ring and he swings out)', r.up, r);
  await p.evaluate(() => stand(1560, WK_TW.y)); await shot('tween');

  // 5 THE WELL'S GRABBER: first, she stings it; the second, while her sting rests, it drags him down into the well
  r = await p.evaluate(() => { fresh(); LEVEL.snatched = true; stand(2100, WK_DECK.y); const seen = [];
    for (let i = 0; i < 400; i++) { go(1); if (seen[seen.length - 1] !== WK_OCTO1.mode) seen.push(WK_OCTO1.mode); if (WK_OCTO1.mode === 'laugh') break; }
    return {seen, feet: feet(), x: Math.round(P.x), cp: LEVEL.cp}; });
  check('the grabber: peek, the flash (its tell), reach; stung the first time; the second time her sting is resting and it drags him into the well',
    r.seen.join() === 'peek,flash,reach,stung,hide,peek,flash,reach,drag,laugh', r);
  r = await p.evaluate(() => { for (let i = 0; i < 200 && !P.grnd; i++) go(1); return {feet: feet(), x: Math.round(P.x), grnd: P.grnd}; });
  check('dragged off the lip, he lands on the well floor: ground lost, not a life', r.grnd && r.feet === WK_TW.y && r.x > WK_HOLES[2].x0 && r.x < WK_HOLES[2].x1, r);
  await shot('drag');

  // 6 RESTART AND RESUME: back to the last checkpoint; a saved Wreck resumes there
  r = await p.evaluate(() => { fresh(); stand(WK_FC.x0 + 10, WK_FC.y); go(40, ['ArrowRight']); stand(2000, WK_TW.y); levelPlay().restart(); go(2);
    const a = {x: Math.round(P.x), feet: feet()}; beginLevel(LEVELS.findIndex(l => l.L === WK)); go(2); return {...a, resumed: {x: Math.round(P.x), feet: feet(), cp: LEVEL.cp, snatched: LEVEL.snatched}}; });
  check('Restart: back at the forecastle checkpoint; starting the Wreck again resumes there (the snatch already played)',
    r.x === WK_CP[1].x && r.feet === WK_FC.y && r.resumed.x === WK_CP[1].x && r.resumed.cp === 1 && r.resumed.snatched, r);

  // 7 THE END: at the foremast's foot, held; the fade; the end card; the saved checkpoint cleared (a replay starts at the start)
  r = await p.evaluate(() => { stand(2140, WK_DECK.y); LEVEL.octoOff = true; go(40, ['ArrowRight']); const held = !!LEVEL.fin && levelPlay().hold(); go(WK_FIN.fade[1] + 10);
    return {held, over: gameover, win, cp: loadProgress().extra.wreck.cp}; });
  check('the end: at the foremast\'s foot he stops, the fade, the chapter is won; the checkpoint cleared', r.held && r.over && r.win && r.cp === 0, r);
  await p.evaluate(() => go(80)); await shot('end');

  // 8 HER WHITE: greying with progress, never with time
  r = await p.evaluate(() => { fresh(); const a = JELLY.bleach; go(600); const b = JELLY.bleach; stand(2000, WK_DECK.y); go(2); return {a, b, c: +JELLY.bleach.toFixed(3)}; });
  check('her white greys with progress (not time): 1 at the tunnel, still about 1 after waiting there, greyer by the well', r.a === 1 && r.b < 1.02 && r.c > 1.1, r);

  console.log(JSON.stringify(errs));
  await b.close();
})();
