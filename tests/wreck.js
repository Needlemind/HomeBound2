// The Wreck, area 4: its first chapter, THE GANGWAY (game/wreck.js, its look in game/wreck-art.js; the sling in
// game/sling.js, the octopuses in game/octopus.js), played with real key presses: out of her tunnel, the watchers
// changing as they fly out; the glide down onto the causeway; the break (the one line of help as he nears it; a
// running jump by the ring and she slings him over; Down lets go before the ping); the forecastle (a saved
// checkpoint) and the snatch at the watcher perched too low; a hatch, slung; the well's chain of two (Jump asked
// mid-sling, or after the ping); a fall into the tween deck and the crate back up; the cargo well's grabber: stung the first time, a drag down into the well the second (her sting resting);
// Restart back to the checkpoint; resuming a saved Wreck there (the snatch plays again); the end waiting for the grabber's
// first go; the chapter's end at the foremast's foot.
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
    window.stand = (x, y) => { P.x = x; P.y = y - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.sling = null; P.shot = null; P.fling = 0; P.leaveB = y; P.apexY = P.y;
      camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); };
    // run right and jump at the edge x; true once her tentacle has stuck to a ring
    window.jumpFor = (edge, max = 300) => { for (let i = 0; i < max; i++) { const k = ['ArrowRight']; if (P.grnd && P.x + 10 > edge) k.push('Space'); go(1, k); if (P.sling) return true; } return false; };
    // hold right through the sling and the flight till he lands (again: frames after the ping to ask for the next ring)
    window.slingOver = (again) => { let t = 0; for (let i = 0; i < 400 && P.sling; i++) go(1, ['ArrowRight']);
      for (let i = 0; i < 400 && !P.grnd; i++, t++) go(1, again !== undefined && t === again ? ['ArrowRight', 'Space'] : ['ArrowRight']); };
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

  // 2 THE BREAK: told as he nears it; a running jump by the ring; she shoots, it sticks, draws back, and pings him over
  r = await p.evaluate(() => { fresh(); go(200); stand(420, WK_CW.y); go(1); for (let i = 0; i < 200 && P.x + 5 < WK_CW.gap0 - 60; i++) go(1, ['ArrowRight']); const told = toastT > 0 ? toast : ''; const caught = jumpFor(WK_CW.gap0 - 4);
    const a = {told, caught, ring: P.sling && WK_RINGS.indexOf(P.sling.a)}; go(14, ['ArrowRight']); return a; });
  check('the break: as he nears it he is told to jump by a ring; jumping, her tentacle shoots out and sticks to the ring on the fallen yard', /JUMP BY A RING/.test(r.told) && r.caught && r.ring === 0, r);
  await shot('sling');
  r = await p.evaluate(() => { slingOver(); return {feet: feet(), x: Math.round(P.x)}; });
  check('she draws back and pings him forward: over the break, onto the causeway beyond', r.feet === WK_CW.y && r.x > WK_CW.gap1, r);
  r = await p.evaluate(() => { stand(500, WK_CW.y); go(1); jumpFor(WK_CW.gap0 - 4); go(4); go(1, ['ArrowDown']); for (let i = 0; i < 400 && !P.grnd; i++) go(1); return {feet: feet(), x: Math.round(P.x)}; });
  check('Down before the ping lets go: he drops to the ledge under the break (the rubble back up): ground, never a life', r.feet === WK_LOW.y || r.feet === WK_RUB.y, r);

  // 3 THE FORECASTLE: the checkpoint is saved; the snatch at the watcher perched too low
  r = await p.evaluate(() => { fresh(); go(1400); stand(WK_FC.x0 + 10, WK_FC.y); go(40, ['ArrowRight']); return {cp: LEVEL.cp, saved: loadProgress().extra.wreck.cp}; });
  check('the forecastle: a checkpoint, saved', r.cp === 1 && r.saved === 1, r);
  r = await p.evaluate(() => { stand(WK_FC.x0 + 160, WK_FC.y); const sat = LEVEL.birds[WK_FLOCK.low].sit; go(60, ['ArrowRight']); const on = !!LEVEL.snatch; go(WK_SNATCH.flee - 10);
    return {sat, on, mode: WK_OCTO0.mode}; });
  await shot('snatch');
  r = {...r, ...(await p.evaluate(() => { go(80); const b = LEVEL.birds[WK_FLOCK.low]; return {fled: b.flee === 1, done: LEVEL.snatched, gone: b.py < 400, held: P.grnd}; }))};
  check('the snatch: in sight of it, an octopus in the forecastle porthole reaches for the watcher on the cargo pod; it flees high, and never at him',
    r.sat && r.on && r.fled && r.done && r.gone, r);

  // 4 THE WAIST: a hatch slung; the well's chain of two; a fall into the tween deck costs one step, the crate back up
  r = await p.evaluate(() => { stand(1440, WK_DECK.y); go(2); const caught = jumpFor(1496); const ring = P.sling && WK_RINGS.indexOf(P.sling.a); slingOver(); return {caught, ring, feet: feet(), x: Math.round(P.x)}; });
  check('the first hatch: she takes the ring on the stay and slings him over', r.caught && r.ring === 1 && r.feet === WK_DECK.y && r.x > 1580, r);
  r = await p.evaluate(() => { const out = []; for (const again of [-1, 6, 20]) { fresh(); LEVEL.octoOff = true; stand(1800, WK_DECK.y); go(2); jumpFor(1876); const rings = [];
      for (let i = 0; i < 400 && !(P.grnd && i > 3); i++) { if (P.sling && !rings.includes(WK_RINGS.indexOf(P.sling.a))) rings.push(WK_RINGS.indexOf(P.sling.a));
        go(1, (again < 0 ? P.sling && P.sling.t === 8 : !P.sling && SLG.snap === null && SLG.lastT === frame - again) ? ['ArrowRight', 'Space'] : ['ArrowRight']); }
      out.push({rings: rings.join(), feet: feet(), x: Math.round(P.x)}); } return out; });
  check('the cargo well: a chain of two, asked for mid-sling or just after the ping, carries him to its far lip', r.every(o => o.rings === '3,4' && o.feet === WK_DECK.y && o.x > 2100), r);
  await shot('deck');
  r = await p.evaluate(() => { stand(1530, WK_TW.y); go(2); let up = false;
    for (let i = 0; i < 400 && !up; i++) { const k = [];                          // to the crate, up onto it, straight up, then left over the deck
      if (P.sling) { slingOver(); if (P.grnd && feet() === WK_DECK.y) { up = true; break; } continue; }   // (jumping up into the hatch, she may take its ring: out by the sling)
      if (P.grnd && feet() === WK_TW.y) { k.push('ArrowLeft'); if (P.x < 1528) k.push('Space'); }
      else if (P.grnd && feet() === WK_TW.y - 30) k.push('Space');
      else if (!P.grnd && feet() < WK_DECK.y) k.push('ArrowLeft');
      go(1, k); if (P.grnd && feet() === WK_DECK.y) up = true; }
    return {up, x: Math.round(P.x), feet: feet()}; });
  check('in the tween deck under the hatch: up the crate and back onto the deck (or she takes the hatch\'s ring and slings him out)', r.up, r);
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
    const a = {x: Math.round(P.x), feet: feet(), snatchedAfterRestart: LEVEL.snatched}; beginLevel(LEVELS.findIndex(l => l.L === WK)); go(2);
    const resumed = {x: Math.round(P.x), feet: feet(), cp: LEVEL.cp, snatched: LEVEL.snatched, lowSat: LEVEL.birds[WK_FLOCK.low].sit};
    go(150, ['ArrowRight']); for (let i = 0; i < 120 && !LEVEL.snatch; i++) go(1); resumed.snatch = !!LEVEL.snatch || LEVEL.snatched; return {...a, resumed}; });
  check('Restart: back at the forecastle checkpoint (the snatch not replayed); starting the Wreck again resumes there, and the snatch plays again as he walks on',
    r.x === WK_CP[1].x && r.feet === WK_FC.y && r.snatchedAfterRestart && r.resumed.x === WK_CP[1].x && r.resumed.cp === 1 && !r.resumed.snatched && r.resumed.lowSat && r.resumed.snatch, r);

  // 6b THE GRABBER BEFORE THE END: landing on the far lip and walking on, the chapter waits for its first go (stung)
  r = await p.evaluate(() => { fresh(); LEVEL.snatched = true; stand(2104, WK_DECK.y); const seen = [];
    for (let i = 0; i < 400 && !LEVEL.fin; i++) { go(1, ['ArrowRight']); if (seen[seen.length - 1] !== WK_OCTO1.mode) seen.push(WK_OCTO1.mode); }
    return {seen, fin: !!LEVEL.fin}; });
  check('the end waits for the grabber: walking on from the far lip, it peeks, flashes, reaches, is stung and sulks, then the chapter ends',
    r.fin && r.seen.join().startsWith('peek,flash,reach,stung,hide'), r);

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
