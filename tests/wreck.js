// The Wreck, area 4: its five chapters, THE GANGWAY, THE SHROUDS, THE TOPS, THE HULL and THE HOLD (game/wreck.js,
// game/wreck-shrouds.js, game/wreck-tops.js, game/wreck-hull.js, game/wreck-hold.js, its look
// in game/wreck-art.js and game/wreck-paint.js; the sling in
// game/sling.js, the octopuses in game/octopus.js), played with real key presses: out of her tunnel, the watchers
// changing as they fly out; the glide down onto the causeway; the break (the one line of help as he nears it; a
// running jump by the ring and she slings him over; Down lets go before the ping); the forecastle (a saved
// checkpoint) and the snatch at the watcher perched too low; a hatch, slung; the well's chain of two (Jump asked
// mid-sling, or after the ping); a fall into the tween deck and the crate back up; the cargo well's grabber: stung the first time, a drag down into the well the second (her sting resting);
// Restart back to the checkpoint; resuming a saved Wreck there (the snatch plays again); the foremast's foot (no end: the
// chapter card, a checkpoint). The Shrouds: the vent and its stone (carrying, no sling); up the vent through the fore top;
// its hatch (a checkpoint); the let-go onto the makers' bracket; their post and the boom; the glide to the main mast; the
// main top's hatch; the main mast's yards, a climb alone (ring, ring, ring, a hop); the masthead (a checkpoint, THE TOPS); resumed at either top. The Tops: the
// crane's jib (its west ring, timed; taken late it swings away and she lets go; its east ring); their lift; the car
// (stood on, it goes; the terminus a checkpoint; it goes back); a crew hauling its ring out of her reach; the ring
// to the nest flickering once; the egg's leap; resumed at the terminus. The Hull: the breach, the drop to its foot
// (a checkpoint, THE HULL); the frieze woken by her light, its last panel erased; the cable tier, its hatch open (no
// heavy ring, lid or crate); the crew deck (a checkpoint); the bosun's lantern (caught, dragged back);
// hiding in a nook (she dims); the egg in his cabin; resumed on the crew deck. The Hold: walked into off the crew deck (a checkpoint,
// THE HOLD; the iris shut behind him); the pearl taken, the waking, her blaze and her defence (never moved); the cut, the panel falling; down
// onto the gantry under her keel (a checkpoint), the crew after him on her keel (stung off); a ring; a fall into the
// void (back to the checkpoint); the last rings, the last holding him longest onto their ledge, her white spent; the
// mural (the pearl found), up their wall, the end; resumed under her keel.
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
    window.fresh = () => { localStorage.clear(); wkSaved().cp = 0; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); wkSurveyEnd(LEVEL); go(1); };
    window.stand = (x, y) => { P.x = x; P.y = y - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.sling = null; P.shot = null; P.fling = 0; P.leaveB = y; P.apexY = P.y;
      camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); };
    // run right and jump at the edge x; true once her tentacle has stuck to a ring
    window.jumpFor = (edge, max = 300) => { for (let i = 0; i < max; i++) { const k = ['ArrowRight']; if (P.grnd && P.x + 10 > edge) k.push('Space'); go(1, k); if (P.sling) return true; } return false; };
    // hold right through the sling and the flight till he lands (again: frames after the ping to ask for the next ring)
    window.slingOver = (again) => { let t = 0; for (let i = 0; i < 400 && P.sling; i++) go(1, ['ArrowRight']);
      for (let i = 0; i < 400 && !P.grnd; i++, t++) go(1, again !== undefined && t === again ? ['ArrowRight', 'Space'] : ['ArrowRight']); };
    window.feet = () => Math.round(P.y + P.h);
  });
  const {WK_CP_HOLD, WK_CP_KEEL, WK_HOLD, WK_SC, WK_LEDGE, WK_CRATE, WK_K, WK_CW, WK_LOW, WK_RUB, WK_FC, WK_DECK, WK_TW, WK_HOLES, WK_CP, WK_CP_FOOT, WK_CP_FT, WK_CP_MT, WK_CP_CAP, WK_CP_TERM, WK_FY, WK_FT, WK_MT, WK_VENT, WK_BRK, WK_SHR, WK_MM, WK_RAT, WK_MY, WK_CRD, WK_STA, WK_CAR, WK_NEST, WK_TERM, WK_CAP, WK_CP_HULL, WK_CP_CREW, WK_GAL, WK_CREW, WK_CABIN} = await p.evaluate(() =>
    ({WK_CP_HOLD, WK_CP_KEEL, WK_HOLD: {y: WK_HOLD.y}, WK_SC: {y: WK_SC.y}, WK_LEDGE: {y: WK_LEDGE.y}, WK_CRATE, WK_K, WK_CW, WK_LOW, WK_RUB, WK_FC, WK_DECK, WK_TW, WK_HOLES, WK_CP, WK_CP_FOOT, WK_CP_FT, WK_CP_MT, WK_CP_CAP, WK_CP_TERM, WK_FY, WK_FT, WK_MT, WK_VENT, WK_BRK, WK_SHR, WK_MM, WK_RAT, WK_MY, WK_CRD, WK_STA, WK_CAR, WK_NEST, WK_TERM, WK_CAP, WK_CP_HULL, WK_CP_CREW, WK_GAL, WK_CREW, WK_CABIN}));   // (its shapes, for the checks)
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
        go(1, rings.length < 2 && (again < 0 ? P.sling && P.sling.t === 8 : !P.sling && SLG.snap === null && SLG.lastT === frame - again) ? ['ArrowRight', 'Space'] : ['ArrowRight']); }   // (once: asked again, the foremast's first ring carries him on up)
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

  // 6b THE FOREMAST'S FOOT: walking on from the far lip, no end: the chapter card, THE SHROUDS, and a checkpoint saved
  r = await p.evaluate(() => { fresh(); LEVEL.snatched = true; LEVEL.octoOff = true; stand(2104, WK_DECK.y); go(110, ['ArrowRight']);
    return {cp: LEVEL.cp, saved: loadProgress().extra.wreck.cp, card: LEVEL.card && LEVEL.card.b, fin: !!LEVEL.fin, over: gameover, x: Math.round(P.x)}; });
  check('the foremast\'s foot: no end now; the card THE SHROUDS, a checkpoint saved', r.cp === WK_CP_FOOT && r.saved === WK_CP_FOOT && r.card === 'THE SHROUDS' && !r.fin && !r.over, r);
  await p.evaluate(() => go(30)); await shot('shrouds');

  // 7 THE SHROUDS. The vent: dead till its stone is set; the stone in the makers' crate on the third yard; carried, no
  // sling and no chute; set in its socket on the second yard, the vent wakes; up it (the duct guiding him up the middle)
  // through the fore top's hole; the hatch slides shut under him: a saved checkpoint, the hole ground now
  r = await p.evaluate(() => { fresh(); LEVEL.octoOff = true; stand(2100, WK_FY[1].y); go(60); const dead = feet() === WK_FY[1].y && WK_VENTS[0].k === 0;
    stand(2258, WK_FY[2].y); P.dir = -1; go(1, ['ArrowDown']); go(4); const carry = !!P.carry;
    go(12, ['ArrowRight']); const near = WK_RINGS.find(A => Math.hypot(A.x - P.x, A.y - P.y) < 90); go(1, ['ArrowRight', 'Space']); let slung = false;
    for (let i = 0; i < 60; i++) { go(1, ['ArrowRight']); if (P.sling) slung = true; }
    stand(2258, WK_FY[2].y); for (let i = 0; i < 300 && !(P.grnd && feet() === WK_FY[1].y && P.x < 2080); i++) go(1, ['ArrowLeft']);
    const down = feet() === WK_FY[1].y && !!P.carry; for (let i = 0; i < 200 && P.x + 5 < WK_K[0].x - 1; i++) go(1, ['ArrowRight']);
    go(2); go(1, ['ArrowDown']); go(40); const seated = !!WK_K[0].stone, k = WK_VENTS[0].k;
    go(6, ['ArrowLeft']); let top = 999; for (let i = 0; i < 160; i++) { go(1); top = Math.min(top, feet()); }
    for (let i = 0; i < 200 && !(P.grnd && feet() === WK_FT.y); i++) go(1, ['ArrowRight']); go(30);
    const shut = LEVEL.hatch[0].shut, cp = LEVEL.cp, saved = loadProgress().extra.wreck.cp;
    stand(WK_FT.hole[0] - 12, WK_FT.y); go(40, ['ArrowRight']);
    return {dead, carry, slung, down, seated, k, top, shut, cp, saved, held: feet() === WK_FT.y && P.grnd}; });
  check('the vent: dead till its stone is set; the stone lifted from the makers\' crate; carrying it, she takes no ring', r.dead && r.carry && !r.slung, r);
  check('carried off the third yard, down onto the second; set in its socket, the vent wakes; up it, through the fore top\'s hole',
    r.down && r.seated && r.k === 1 && r.top < WK_VENT.top + 10, r);
  check('the hatch slides shut under him on the fore top: a checkpoint saved, and the hole is ground', r.shut && r.cp === WK_CP_FT && r.saved === WK_CP_FT && r.held, r);
  await p.evaluate(() => stand(2240, WK_FT.y)); await shot('foretop');

  // 7b THE BOOM: from the cup floor she takes the folded boom's ring; Down lets go onto the makers' bracket. Standing still
  // by their post, she reaches out and touches it: the boom swings out, its ring off while it moves. From the bracket, the
  // sling over the rim and the glide across to the main mast's ratlines
  r = await p.evaluate(() => { stand(2160, WK_FT.y); go(1, ['Space']); let let_ = false;
    for (let i = 0; i < 200 && !(i > 4 && P.grnd); i++) { const k = []; if (P.sling && P.sling.t >= 14 && !let_) { k.push('ArrowDown'); let_ = true; } go(1, k); }
    const onBrk = feet() === WK_BRK.y; stand(WK_POSTS[0].x - 8, WK_BRK.y); let reached = false, off = false;
    for (let i = 0; i < 160; i++) { go(1); if (LEVEL.posts[0].t > REACH_WAIT) reached = true; if (WK_BOOMRING.off) off = true; }
    const out = LEVEL.boom.k === 1 && !WK_BOOMRING.off;
    stand(2196, WK_BRK.y); go(14, ['ArrowRight']); go(1, ['ArrowRight', 'Space']); let ring = null;
    for (let i = 0; i < 400 && !(i > 4 && P.grnd); i++) { go(1, ['ArrowRight']); if (P.sling) ring = P.sling.a.from; }
    return {onBrk, reached, off, out, ring, x: Math.round(P.x), feet: feet()}; });
  check('the let-go: from the cup floor she takes the folded boom\'s ring, and Down lets go onto the makers\' bracket', r.onBrk, r);
  check('their post: standing by it, she reaches and touches it; the boom swings out (its ring off while it moves)', r.reached && r.off && r.out, r);
  check('from the bracket: the boom\'s ring, over the rim, the glide across to the main mast\'s ratlines', r.ring === 'boom' && r.x > WK_SHR.l[1] - 40 && r.x < WK_MM.x && WK_RAT.some(R => R.y === r.feet), r);
  await shot('ratlines');
  r = await p.evaluate(() => { const out = []; for (const keys of [[], ['ArrowRight']]) { LEVEL.boom.k = LEVEL.boom.to = 0; wkBoomPlace(LEVEL);
      stand(2160, WK_FT.y); P.dir = 1; go(1, ['Space', ...keys]); for (let i = 0; i < 200 && !(i > 4 && P.grnd); i++) go(1, keys); out.push(feet()); } return out; });
  check('or no let-go: facing east, the sling off the folded boom lands him on the bracket (standing, or holding Right)', r.every(f => f === WK_BRK.y), r);

  // 7c THE MAIN MAST: its top's hatch (a checkpoint); then a climb and nothing else (the owner's, 2026-12-16: no octopus,
  // no plug stone, no lift): the sling east, west, east, a yard each, and a hop onto the masthead (a checkpoint, no end)
  r = await p.evaluate(() => { stand(2600, WK_MT.y); go(20); const cp = LEVEL.cp; LEVEL.octoOff = false;
    const sl = (x, y, dir) => { stand(x, y); P.dir = dir; go(2); go(1, ['Space']); let ring = null;
      for (let i = 0; i < 400 && !(i > 4 && P.grnd); i++){ go(1); if (P.sling) ring = P.sling.a; } return {ring: ring && ring.x, feet: feet(), over: gameover}; };
    const legs = [sl(2600, WK_MT.y, 1), sl(2700, WK_MY[0].y, -1), sl(2500, WK_MY[1].y, 1)];
    const onMast = o => o.x > 2340 && o.x < 2880 && o.y < WK_MT.y + 10;
    const clear = {octos: WK_OCTOS.filter(onMast).length, stones: WK_CARRY.stones.filter(t => onMast(t.home)).length, lifts: WK_LIFTS.filter(f => f.x > 2340 && f.x < 2780).length};
    stand(2600, WK_MY[2].y); for (let i = 0; i < 80; i++) go(1, i < 30 ? ['ArrowUp', 'ArrowRight'] : []); const hop = feet();
    go(40);
    return {cp, legs, clear, hop, fin: !!LEVEL.fin, over: gameover, cap: LEVEL.cp, card: LEVEL.card && LEVEL.card.b, saved: loadProgress().extra.wreck.cp}; });
  check('the main top: its hatch shuts under him, a checkpoint', r.cp === WK_CP_MT, r);
  check('the main mast, a climb alone: the sling east onto its first yard, west onto the long yard, east onto the crosstrees, and a hop onto the masthead; no octopus, stone or lift on it',
    r.legs[0].ring === 2574 && r.legs[0].feet === WK_MY[0].y && r.legs[1].ring === 2650 && r.legs[1].feet === WK_MY[1].y && r.legs[2].ring === 2500 && r.legs[2].feet === WK_MY[2].y
    && r.hop === WK_CAP.y && !r.clear.octos && !r.clear.stones && !r.clear.lifts, r);
  check('the masthead: no end now; the card THE TOPS, a checkpoint saved', !r.fin && !r.over && r.cap === WK_CP_CAP && r.saved === WK_CP_CAP && r.card === 'THE TOPS', r);
  await p.evaluate(() => go(80)); await shot('masthead');

  // 7e THE TOPS. The crane: its jib's west ring, waited for, slings him onto its deck; taken late, it swings away and
  // she lets go (the crosstrees catch him); its east ring on to their station. Their lift up from the deck
  r = await p.evaluate(() => { fresh(); wkSaved().cp = WK_CP_CAP; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(2); LEVEL.octoOff = true;
    const J = LEVEL.jib, wait = () => { for (let i = 0; i < 600 && !(J.ph === 'dwell' && J.k === 0 && J.t > 4 && J.t < 30); i++) go(1); };
    stand(WK_CAP.x1 - 12, WK_CAP.y); P.dir = 1; wait(); const t0 = J.t; go(1, ['Space']); let ring = null; for (let i = 0; i < 300 && !(i > 4 && P.grnd); i++){ go(1, ['ArrowRight']); if (P.sling) ring = P.sling.a; }
    const onDeck = feet() === WK_CRD.y; const a = {ring: ring === WK_JIB[0], onDeck, t0};
    stand(WK_CAP.x1 - 12, WK_CAP.y); P.dir = 1; J.ph = 'dwell'; J.k = 0; J.t = WK_CRANE.dwell - 10; wkJibPlace(LEVEL); go(1, ['Space']);
    let stuck = false; for (let i = 0; i < 300 && !(i > 4 && P.grnd); i++){ go(1); if (P.sling) stuck = true; }
    const b = {stuck, feet: feet(), x: Math.round(P.x)};
    stand(WK_CRD.x1 - 8, WK_CRD.y); P.dir = 1; J.ph = 'dwell'; J.k = 1; J.t = 10; wkJibPlace(LEVEL); go(1, ['Space']); ring = null;
    for (let i = 0; i < 300 && !(i > 4 && P.grnd); i++){ go(1, ['ArrowRight']); if (P.sling) ring = P.sling.a; }
    const c = {ring: ring === WK_JIB[0], feet: feet(), x: Math.round(P.x)};
    stand(WK_LIFT.x + 4, WK_DECK.y); let top = 999; for (let i = 0; i < 400; i++){ go(1, i > 260 && i < 290 ? ['ArrowLeft'] : []); top = Math.min(top, feet()); }
    return {a, b, c, d: {top, feet: feet()}}; });
  check('the crane: waited for, the jib\'s west ring slings him from the masthead onto its deck', r.a.ring && r.a.onDeck, r.a);
  check('taken late, the jib swings away and she lets go: back on the masthead or down on the crosstrees, not over', r.b.stuck && (r.b.feet === WK_MY[2].y || r.b.feet === WK_CAP.y), r.b);
  check('the jib east: its ring from the crane\'s deck on to their station', r.c.ring && r.c.feet === WK_STA.y, r.c);
  check('their lift: from the deck up through the crane\'s deck, and off onto it', r.d.top < WK_CRD.y - 10 && r.d.feet === WK_CRD.y, r.d);
  await shot('crane');
  // the car: stood on, it goes, carrying him down past the specimen; the terminus a checkpoint; empty, it goes back
  r = await p.evaluate(() => { stand(WK_CAR.x0 + 9, WK_CAR.y0); let left = -1;
    for (let i = 0; i < 400 && LEVEL.car.st !== 'at'; i++){ go(1); if (left < 0 && LEVEL.car.st === 'down') left = i; }
    const onIt = Math.abs(feet() - WK_CAR.y1) < 1.5 && P.grnd; go(30, ['ArrowRight']); go(10); const cp = LEVEL.cp;
    for (let i = 0; i < 400 && LEVEL.car.st !== 'wait'; i++) go(1);
    return {left, onIt, cp, saved: loadProgress().extra.wreck.cp, back: LEVEL.car.st, x: WK_CAR.plat.x}; });
  check('the car: stood on a moment it goes, carrying him down to the terminus', r.left >= WK_CAR.wait - 1 && r.left < WK_CAR.wait + 3 && r.onIt, r);
  check('the terminus: a checkpoint; the car, empty, goes back up (one way)', r.cp === WK_CP_TERM && r.saved === WK_CP_TERM && r.back === 'wait' && r.x === WK_CAR.x0, r);
  await shot('terminus');
  // the crew (one now: the owner's, fewer octopuses): awake, it hauls its ring up tight (she can't take it); asleep, it hangs again.
  // The terminus's is sealed in: its ring hangs free
  r = await p.evaluate(() => { const free = !WK_R1.off; LEVEL.octoOff = false; JELLY.sting = 0; stand(WK_MZY[0].x0 + 30, WK_MZY[0].y); P.dir = 1; go(20);
    const awake = WK_OCTO6.mode !== 'hide', off = WK_R2.off, y = WK_R2.y; go(1, ['Space']); let took = false; for (let i = 0; i < 30; i++){ go(1); if (P.sling && P.sling.a === WK_R2) took = true; }
    LEVEL.octoOff = true; WK_OCTO6.mode = 'hide'; for (let i = 0; i < 80; i++) go(1);
    return {free, awake, off, up: WK_HAUL[0].y0 - y, took, back: !WK_R2.off && WK_R2.y === WK_HAUL[0].y0}; });
  check('a crew: awake, it hauls its ring up tight (she can\'t take it); asleep, it hangs again', r.free && r.awake && r.off && r.up > 10 && !r.took && r.back, r);
  // the ring to the nest: the first time it comes in her reach it flickers and she dims, then offers it
  r = await p.evaluate(() => { stand(WK_MZY[1].x0 + 8, WK_MZY[1].y); P.dir = 1; LEVEL.flick = {t: -1, done: false}; go(1, ['Space']);
    let off = 0, dim = 0, ring = null; for (let i = 0; i < 300 && !(i > 4 && P.grnd); i++){ go(1, ['ArrowRight']); if (WK_R3.off) off++; if (JELLY.dim > 0.3) dim++; if (P.sling) ring = P.sling.a; }
    return {off, dim, ring: ring === WK_R3, feet: feet(), done: LEVEL.flick.done}; });
  check('the ring to the nest flickers once (she dims), then she offers it: up into the crow\'s nest', r.off > 10 && r.dim > 3 && r.ring && r.feet === WK_NEST.y && r.done, r);
  // every fixed ring is drawn (the owner's, after play: a glint with no ring, the terminus's, gone with its crew); and
  // the view from the nest is gone (the owner's: "it adds no value")
  r = await p.evaluate(() => { const T = CUR.terrain.getContext('2d'), moving = new Set([WK_BOOMRING, ...WK_JIB, ...WK_HAUL.map(H => H.A)]);
    const bare = WK.anchors.filter(A => !moving.has(A)).filter(A => { const d = T.getImageData(A.x - 3, A.y - 3, 7, 7).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++; return n < 6; }).map(A => [A.x, A.y]);
    return {bare, vistas: (CUR.vistas || []).length}; });
  check('every fixed ring is painted (the ring up to the first yard, its crew gone, on its pendant); no view from the nest', r.bare.length === 0 && r.vistas === 0, r);
  await shot('nest');
  // the egg: a running leap off the jaw's very edge onto the cut yardarm's stump
  r = await p.evaluate(() => { const E = LEVEL.eggs.list[0]; E.got = false; stand(WK_NEST.x0 + 20, WK_NEST.y); P.dir = 1;
    for (let i = 0; i < 300 && !E.got; i++) go(1, P.grnd && P.x + 5 >= WK_JAW.x + WK_JAW.w - 4 ? ['ArrowRight', 'Space'] : ['ArrowRight']);
    return {got: E.got, kept: eggsKept().includes(E.key)}; });
  check('the egg: a running leap off the jaw\'s edge to the stump at the yardarm\'s end', r.got && r.kept, r);
  // the breach: off the poop into the hole; she opens, drifts him down towards the pearl; it flares and drinks her light;
  // she gutters grey and folds; he falls hard to the gallery floor (the screen shaken, him down a beat); THE HULL, a checkpoint
  r = await p.evaluate(() => { stand(WK_POOP.hole[0] - 20, WK_POOP.y); const ph = []; let chute = false, grey = false, shook = false, held = 0, crouch = false, pearlGone = false;
    for (let i = 0; i < 600; i++) { go(1, LEVEL.drop ? [] : ['ArrowRight']); const D = LEVEL.drop;
      if (D && ph[ph.length - 1] !== D.ph) ph.push(D.ph);
      if (D && D.ph === 'fall' && P.chute) chute = true; if (D && D.ph === 'down' && JELLY.grey && !P.chute) grey = true;
      if (D && D.ph === 'stun') { if (D.k > 0 && D.k < 10 && (camX !== D.cam.x || camY !== D.cam.y)) shook = true; if (P.crouch) crouch = true; const x = P.x; go(1, ['ArrowRight']); if (P.x === x) held++; i++; }
      if (ph.length && !LEVEL.drop) break; }
    go(40); pearlGone = !wkPearlAt(LEVEL);
    return {sag: jellySags() && HERO_JELLY_SAG.includes(GAME.heroSprites()), ph: ph.join(','), chute, grey, shook, crouch, held, pearlGone, jellyBack: !JELLY.grey, fin: !!LEVEL.fin, cp: LEVEL.cp, saved: loadProgress().extra.wreck.cp, feet: feet(), card: LEVEL.card && LEVEL.card.b, inside: LEVEL.inside > 0.5}; });
  check('the breach: she opens, drifts him to the pearl; it drinks her light, she greys and folds; he falls hard (shaken, down a beat) to the hull\'s floor: THE HULL, a checkpoint',
    r.ph === 'fall,fail,down,stun' && r.chute && r.grey && r.sag && r.shook && r.crouch && r.held > 20 && r.pearlGone && r.jellyBack && !r.fin && r.cp === WK_CP_HULL && r.saved === WK_CP_HULL && r.feet === WK_GAL.y && r.card === 'THE HULL' && r.inside, r);
  await shot('breach');

  // 9 THE HULL. The gallery: her light wakes the frieze panel by panel; at the last one the makers' cutter takes it away
  r = await p.evaluate(() => { for (let i = 0; i < 700 && P.x > WK_GAL.x0 + 80; i++) go(1, ['ArrowLeft']);
    return {lit: LEVEL.frieze.slice(0, 5).every(v => v > 0.5), erase: LEVEL.erase.done, noChute: !!WK.noChute}; });
  check('the gallery: the frieze wakes panel by panel in her light; the makers\' cutter erases the last as he comes; no chute inside', r.lit && r.erase && r.noChute, r);
  await shot('gallery');
  // the cable tier: its hatch at the east end open (the owner's, 2026-12-16: the heavy ring, its crate and the lid gone; the
  // only sling-pulled platform): nothing over the hole, no ring to take, east along the tier and down
  r = await p.evaluate(() => { const over = WK.colliders.some(c => c.x < WK_TIER.lid[1] && c.x + c.w > WK_TIER.lid[0] && Math.abs(c.y - WK_TIER.y) < 4);
    const rings = WK.anchors.filter(a => a.x > WK_HULL.x0 && a.x < WK_HULL.x1 && a.y > WK_GAL.y && a.y < WK_CREW.y).length;
    stand((WK_GAL.hatch[0] + WK_GAL.hatch[1]) / 2 - 5, WK_GAL.y); P.grnd = false; go(60); const onTier = feet() === WK_TIER.y;
    for (let i = 0; i < 900 && feet() === WK_TIER.y; i++) go(1, ['ArrowRight']); go(120); return {over, rings, onTier, feet: feet()}; });
  check("the cable tier: down the gallery's hatch, then east along it and down through its open hatch (no lid, no heavy ring, no crate)", !r.over && r.rings === 0 && r.onTier && r.feet === WK_CREW.y, r);
  // through the tier's hatch to the crew deck: a checkpoint
  r = await p.evaluate(() => { stand(WK_TIER.lid[0] - 10, WK_TIER.y); go(30, ['ArrowRight']); go(200); return {cp: LEVEL.cp, saved: wkSaved().cp, feet: feet()}; });
  check('down through the open hatch onto the crew deck: a checkpoint, saved', r.cp === WK_CP_CREW && r.saved === WK_CP_CREW && r.feet === WK_CREW.y, r);
  // the bosun: in his lantern's light, the tell, and the crew drags him back to the checkpoint
  r = await p.evaluate(() => { stand(3000, WK_CREW.y); LEVEL.bosun = {x: 3090, dir: -1, st: 'walk', t: 0}; let tell = false, caught = false;
    for (let i = 0; i < 200 && !caught; i++) { go(1); tell = tell || LEVEL.bosun.st === 'tell'; caught = !!LEVEL.caught; } go(120);
    return {tell, caught, x: Math.round(P.x), feet: feet(), cp: LEVEL.cp}; });
  check('the bosun: seen in his lantern\'s light, a tell, then the crew drags him back to the crew deck\'s checkpoint (no life lost)', r.tell && r.caught && r.cp === WK_CP_CREW && r.x > 3440 && r.feet === WK_CREW.y, r);
  await shot('caught');
  // hiding: still in a nook, she dims herself, and the lantern passes him by
  r = await p.evaluate(() => { stand(WK_NOOKS[1][0] + 10, WK_CREW.y); LEVEL.caught = null; LEVEL.bosun = {x: 3250, dir: -1, st: 'walk', t: 0}; let caught = false, dim = 0;
    for (let i = 0; i < 400 && !caught; i++) { go(1); caught = !!LEVEL.caught; dim = Math.max(dim, JELLY.dim); } return {caught, dim: +dim.toFixed(2), passed: LEVEL.bosun.x < WK_NOOKS[1][0]}; });
  check('hiding: standing still in a nook she dims herself, and the bosun walks past', !r.caught && r.dim > 0.8 && r.passed, r);
  await shot('hide');
  // the egg in his cabin, below the deck
  r = await p.evaluate(() => { LEVEL.bosun = {x: 2900, dir: -1, st: 'walk', t: 0}; const E = LEVEL.eggs.list.find(e => e.key === 'wk:1'); E.got = false;
    stand(WK_CREW.hatch[0] + 4, WK_CREW.y); P.grnd = false; go(60); for (let i = 0; i < 60 && !E.got; i++) go(1, ['ArrowLeft']); return {got: E.got, kept: eggsKept().includes('wk:1'), feet: feet()}; });
  check('the egg: down the hatch into the bosun\'s cabin', r.got && r.kept && r.feet === WK_CABIN.y, r);
  // THE HOLD (game/wreck-hold.js). In (the owner's, 2026-12-16: walked, not a door that faded him through): off the crew
  // deck's west end and down into the hold, no fade, never out of sight: a checkpoint, THE HOLD; the iris shuts behind him
  r = await p.evaluate(() => { LEVEL.bosun = {x: 3300, dir: 1, st: 'walk', t: 0}; stand(WK_DOOR.to + 30, WK_CREW.y); let jump = 0, px = P.x, py = P.y;
    for (let i = 0; i < 300 && LEVEL.cp < WK_CP_HOLD; i++){ go(1, ['ArrowLeft']); jump = Math.max(jump, Math.hypot(P.x - px, P.y - py)); px = P.x; py = P.y; }
    go(40); const inHold = wkInHold(), x = Math.round(P.x + 5);
    stand(WK_HIN.x, WK_HOLD.y); P.dir = 1; for (let i = 0; i < 60; i++) go(1, i < 20 ? ['Space', 'ArrowRight'] : ['ArrowRight']);
    return {fin: !!LEVEL.fin, cp: LEVEL.cp, saved: wkSaved().cp, feet: feet(), inHold, x, card: LEVEL.card && LEVEL.card.b, sag: jellySags(), jump: +jump.toFixed(1), shut: WK.colliders.includes(WK_IRIS), back: feet() < WK_HOLD.y - 20}; });
  check("into the hold: walked off the crew deck's west end and down (no fade, no jump in his place), a checkpoint, saved, THE HOLD; the iris shut behind him, no way back up; she still sags",
    !r.fin && r.cp === WK_CP_HOLD && r.saved === WK_CP_HOLD && r.feet === WK_HOLD.y && r.inHold && r.x > 2600 && r.card === 'THE HOLD' && r.sag && r.jump < 12 && r.shut && !r.back, r);
  await shot('hold');
  // the block (the owner's: "block pushing in the hold, to further utilise the skills gained in the Coral level"): the hoard's
  // east face is sheer, too tall to jump; their block, pushed to its foot, is the step up. Lost by the door, it comes home
  r = await p.evaluate(() => { const top = () => feet() <= WK_HOARD[1].y; const jumpAt = x => { stand(x, WK_HOLD.y); P.dir = -1; let best = 1e9; go(1, ['Space', 'ArrowLeft']);
      for (let i = 0; i < 80; i++) go(1, ['ArrowLeft']); go(20); return feet(); };
    blocksReset([WK_HBLOCK]); const bare = jumpAt(WK_HFACE + 30); blocksReset([WK_HBLOCK]); const home = WK_HBLOCK.x;
    stand(WK_HBLOCK.x + WK_HBLOCK.w + 2, WK_HOLD.y); P.dir = -1; let stir = 0; for (let i = 0; i < 200; i++) { go(1, ['ArrowLeft']); stir = Math.max(stir, LEVEL.hold.stir); } const at = WK_HBLOCK.x;
    go(14, ['ArrowLeft', 'Space']); go(20, ['ArrowLeft']); go(20, ['ArrowLeft', 'Space']); go(30, ['ArrowLeft']); go(10); const up = feet();
    WK_HBLOCK.x = WK_HOLD.x1 - 8; stand(2600, WK_HOLD.y); go(BLOCK_SINK * 2 + 4); const back = WK_HBLOCK.x === home;
    blocksReset([WK_HBLOCK]); wkHoldReset(LEVEL); return {bare, top: WK_HOARD[1].y, at, face: WK_HFACE, stir, up, back, floor: WK_HOLD.y, mid: WK_HOARD[2].y}; });
  check("their block: the hoard's east face can't be jumped; pushed to its foot it's the step up to the summit (the hold stirs at the scrape); lost by the door, it comes home",
    r.bare === r.floor && Math.abs(r.at - r.face) < 1 && r.stir > 0 && r.up <= r.mid && r.back, r);
  // the dark (the owner's: "fully black, and only show what's viewable in the dull glow from Jelly ... especially if
  // that glow fades"): the hold black in the light; her glow shrinks with the time spent asleep in it
  r = await p.evaluate(() => { stand(2640, WK_HOLD.y); LEVEL.hold.dk = 0; const r0 = wkHer().r; go(WK_FADE + 10); const r1 = wkHer().r;
    const boxes = []; wkHoldLight(LEVEL, () => {}, (...a) => boxes.push(a)); const black = boxes.some(b => b[4] === '#000' && b[0] <= WK_HOLD.x0 && b[2] >= WK_HOLD.x1);
    LEVEL.hold.dk = 0; return {r0, r1, black}; });
  check("the hold is black but for her glow, and her glow fades the longer he's in it (48 to 30)", r.black && r.r0 === 48 && r.r1 === 30, r);
  // the way, lit (the owner's, after play: "a Maker style lit path that pulses and shows the way"): asleep, along the
  // floor and up the hoard's east steps to the pearl; it pulses (studs bright and dim, moving); then (below) to the panel
  r = await p.evaluate(() => { const leg = wkPathLeg(LEVEL), S = WK_PATH.pearlS, end = S[S.length - 1]; const hot = () => S.map(q => { const d = ((frame * WK_PATH.run - q.s) % WK_PATH.every + WK_PATH.every) % WK_PATH.every; return d < WK_PATH.head; });
    const a = hot(); go(10); const b = hot(); return {leg, n: S.length, start: S[0].x > 2660, end: Math.abs(end.x - WK_HPEARL.x) < 16 && end.y === WK_HOARD[3].y, lit: a.filter(Boolean).length, moved: a.some((v, i) => v !== b[i]), steps: S.filter(q => q.up).length}; });
  check("the way, lit: the makers' thread in the hold, from the door along the floor and up the hoard's steps to the pearl, pulsing towards it", r.leg === 'pearl' && r.n > 40 && r.start && r.end && r.lit > 2 && r.lit < r.n / 2 && r.moved && r.steps >= 15, r);
  // the pearl: up the hoard, and it's his; the hold wakes (held a beat); she blazes white and stings every arm that
  // reaches, wave after wave; he is never moved, never shoved, never dragged
  r = await p.evaluate(() => { stand(WK_HOARD[3].x0 + 6, WK_HOARD[3].y); let held = 0; for (let i = 0; i < 60 && LEVEL.hold.st === 'asleep'; i++) go(1, ['ArrowRight']);
    const taken = LEVEL.hold.st === 'taken' && LEVEL.hold.pearl; for (let i = 0; i < 200 && LEVEL.hold.st !== 'defend'; i++){ if (PLAY_WK.hold()) held++; go(1); }
    const x0 = P.x, y0 = P.y, n0 = STING.n; let moved = 0, pushed = 0, dragged = 0, out = 0;
    for (let i = 0; i < 300; i++){ go(1); moved = Math.max(moved, Math.abs(P.x - x0), Math.abs(P.y - y0)); if (P.push > 0) pushed++; if ([...WK_ATT, ...WK_HG].some(O => O.mode === 'drag')) dragged++; out = Math.max(out, WK_ATT.filter(O => O.tip).length); }
    return {taken, held, st: LEVEL.hold.st, blaze: !!LEVEL.blaze, sag: jellySags(), grey: JELLY.grey, bleach: JELLY.bleach, her: wkHer().r, lashes: STING.n - n0, moved: +moved.toFixed(2), pushed, dragged, out}; });
  check('the pearl: up the hoard, it goes into his pack; the hold wakes (held a beat); she blazes white, no longer sagging, and stings every arm (wave after wave); he is never moved, shoved or dragged',
    r.taken && r.held >= 60 && r.st === 'defend' && r.blaze && !r.sag && !r.grey && r.bleach === 1 && r.her > 90 && r.lashes >= 10 && r.moved === 0 && r.pushed === 0 && r.dragged === 0 && r.out >= 2, r);
  await shot('defend');
  r = await p.evaluate(() => ({grey: !!SND.greyOn}));
  check('the grey theme (the owner\'s: "once the pearl is collected ... Jelly drawing her last breath"): on from the pearl taken', r.grey === true, r);
  // her, defending him (the owner's: "some visual to show she's trying, even if it's just a little wiggle"): each lash
  // a shiver; her lash meets the arm away from him (seen), not at him
  r = await p.evaluate(() => { let th = 0, n0 = STING.n; for (let i = 0; i < 120; i++) { go(1); th = Math.max(th, JELLY.thrill); }
    const m = wkMeet(P.x + 100, P.y, 0); const d = Math.hypot(m.x - (P.x + P.w / 2), m.y - (P.y + P.h / 2)); return {th, lashes: STING.n - n0, d: Math.round(d)}; });
  check('her lashes: she shivers with each; they meet the arms out from him', r.th >= 14 && r.lashes > 0 && r.d > 20, r);
  r = await p.evaluate(() => { const S = WK_PATH.panelS, end = S[S.length - 1]; return {leg: wkPathLeg(LEVEL), end: end.x >= WK_PANEL.x1 && end.x < WK_PANEL.x1 + 6 && end.y === WK_HOLD.y}; });
  check('the way, lit: once she blazes, down the hoard\'s west steps to their panel', r.leg === 'panel' && r.end, r);
  // he can walk while she defends him (and still nothing touches him); the makers' cutter, woken by her, cuts the
  // panel out of her bottom; it falls, and the field's cerise pours in
  r = await p.evaluate(() => { const x0 = P.x; go(40, ['ArrowLeft']); const walked = x0 - P.x; let panelIn = WK.colliders.includes(WK_HOLD.panel);
    for (let i = 0; i < 900 && LEVEL.hold.st === 'defend'; i++) go(1); return {walked: Math.round(walked), panelIn, st: LEVEL.hold.st, gone: !WK.colliders.includes(WK_HOLD.panel), cut: LEVEL.hold.cut, t: LEVEL.hold.t}; });
  check('walking while she defends him; the cutter goes round the panel (about ten seconds of her defence) and it falls: the way out', r.walked > 30 && r.panelIn && r.st === 'open' && r.gone && r.cut === 1 && r.t > 500 && r.t < 620, r);
  await shot('cut');
  // down through the hole onto their gantry: a checkpoint; the crew pour out after him along her keel
  r = await p.evaluate(() => { for (let i = 0; i < 400 && !(P.grnd && feet() === WK_SC.y); i++) go(1, ['ArrowLeft']); go(60);
    return {feet: feet(), cp: LEVEL.cp, saved: wkSaved().cp, chase: !!LEVEL.chase, st: LEVEL.hold.st, crew: LEVEL.chase ? wkChasers(LEVEL.chase).length : 0, path: wkPathLeg(LEVEL)}; });
  check('down through the hole onto the makers\' gantry under her keel: a checkpoint; the crew pour out of the hole after him; the hold\'s lit way gone', r.feet === WK_SC.y && r.cp === WK_CP_KEEL && r.saved === WK_CP_KEEL && r.chase && r.st === 'gone' && r.crew >= 2 && r.path === null, r);
  // standing still, the front one reaches down for him: she stings it off; never moved
  r = await p.evaluate(() => { const x0 = P.x, n0 = STING.n; let arm = false; for (let i = 0; i < 400 && STING.n === n0; i++){ go(1); arm = arm || !!LEVEL.chase.arm; }
    go(30); return {arm, stung: STING.n > n0, moved: Math.abs(P.x - x0), push: P.push}; });
  check('the crew on her keel: standing still, the front one reaches down; she stings it off; he is not moved', r.arm && r.stung && r.moved === 0 && !r.push, r);
  await shot('keel');
  // a ring under her keel: over the first gap
  r = await p.evaluate(() => { LEVEL.chase.x = WK_HOLD.x0; stand(2560, WK_SC.y); const caught = jumpFor(2634); slingOver(); return {caught, feet: feet(), x: Math.round(P.x)}; });
  check('the first gap: a running jump by the ring on her keel; she slings him over', r.caught && r.feet === WK_SC.y && r.x > 2750, r);
  // a fall off the gantry: lost, back to the checkpoint (never a life)
  r = await p.evaluate(() => { stand(2985, WK_SC.y); for (let i = 0; i < 200 && !LEVEL.caught; i++) go(1, ['ArrowRight']); const lost = !!LEVEL.caught; go(120);
    return {lost, cp: LEVEL.cp, x: Math.round(P.x), feet: feet(), over: gameover}; });
  check('off the gantry into the void: lost, back to the checkpoint under her keel (never a life)', r.lost && r.cp === WK_CP_KEEL && r.feet === WK_SC.y && r.x < 2400 && !r.over, r);
  // the last three rings: over the void past her stern; the last holds him longest and swings him onto their ledge;
  // then she lets go, slowly, grey again
  r = await p.evaluate(() => { LEVEL.chase.x = 3500; stand(3720, WK_SC.y); const caught = jumpFor(3784); let last = false, t = 0, i = 0;
    for (; i < 600 && !(P.grnd && feet() === WK_LEDGE.y); i++){ go(1, ['ArrowRight'].concat(!P.sling && !P.grnd && (i % 6 === 0) ? ['Space'] : [])); if (wkLastHeld()){ last = true; t++; } }
    const a = {caught, last, held: t, feet: feet(), spent: !!LEVEL.spent}; go(WK_SPENT + 5); return {...a, grey: JELLY.grey, sag: jellySags()}; });
  check('the last rings, over the void: the last holds him longest (about two seconds) and swings him onto their ledge; she lets go, slowly, grey again',
    r.caught && r.last && r.held > 100 && r.feet === WK_LEDGE.y && r.spent && r.grey && r.sag, r);
  await shot('ledge');
  // the mural: the pearl lights in it (kept), the sonar, the flower next; then their gate (the owner's: "Barnes and
  // Jelly entering the Lost City through a big sci-fi equivalent of a portcullis ... the Maker architecture and perhaps
  // some Octopus ship structures collapse behind them ... a big octopus creature could pull the structures down ...
  // fade to black and let the Grey Theme play for a beat or two")
  await p.evaluate(() => { for (let i = 0; i < 200 && !LEVEL.mural; i++) go(1, ['ArrowRight']); const mural = !!LEVEL.mural; go(WK_ME.lit + 2); const found = muralFound(3);
    go(WK_ME.ping - WK_ME.lit); const ping = LEVEL.ping > 0; let jump = 0;
    for (let i = 0; i < WK_ME.end && !(LEVEL.gate && LEVEL.gate.t > WK_GCAM.settle + 10); i++){ const x = camX, y = camY; go(1); if (LEVEL.gate) jump = Math.max(jump, Math.hypot(camX - x, camY - y)); }
    window._wkUp = {mural, found, ping, gate: !!LEVEL.gate, jump: Math.round(jump * 10) / 10, onGate: Math.abs(camX - WK_GCAM.gate.x) < 6 && Math.abs(camY - WK_GCAM.gate.y) < 6}; });
  check("their gate: the camera glides from where it was onto the gate (no jump: the owner's), and is on it before the first heave",
    (await p.evaluate(() => _wkUp.jump < 6 && _wkUp.onGate)), await p.evaluate(() => _wkUp));
  r = await p.evaluate(() => { const T = WK_GT, G = LEVEL.gate, out = {..._wkUp}; const to = n => { while (G.t < n && !gameover) go(1); };
    to(T.lift[1] + 1); out.lift = G.lift; out.held = PLAY_WK.hold();
    to(T.hide - 1); out.atGate = Math.abs(P.x + 5 - WK_GATE.x) < 3; out.herIn = wkHer().r; to(T.hide + 1); out.hid = PLAY_WK.hidePlayer();
    to(T.pan[1] + 1); out.west = camX < WK_GCAM.gate.x - 200; out.cut = !!WK_TORN && [WK_KRINGS[4], WK_KRINGS[5], WK_LAST].every(a => a.off);
    to(T.eye[1] + 1); out.eye = G.eye; out.arms = G.arms.every(a => a.g === 1); const at = wkPiecePt(G, 'beam', 0, 0);
    to(T.pull + 90); const at2 = wkPiecePt(G, 'beam', 0, 0); out.fell = Math.round(at2.y - at.y); out.towerFell = Math.round(G.fall.tower.dy);
    to(T.back[1] + 1); out.back = Math.abs(camX - WK_GCAM.gate.x) < 6;
    to(T.slam + 12); out.shut = G.lift === 0; to(T.dark[1] + 1); out.dark = wkGateDark(LEVEL); out.grey = !!SND.greyOn; out.saved = loadProgress().extra.wreck.cp; out.overEarly = gameover;
    to(T.end + 2); out.over = gameover; out.win = win; return out; });
  await shot('gate');
  check("the mural: the pearl lights in it (kept in the save), the sonar; then their gate: it heaves open, he walks in, into the dark (her light going in with him); the deep one rises, its arms round their tower, its arm and her stern, its eyes open, and pulls them down; back to the gate, slammed shut; black, the grey theme alone a beat; the Wreck won, the checkpoint cleared",
    r.mural && r.found && r.ping && r.gate && r.lift === 1 && r.held && r.atGate && r.herIn < 10 && r.hid && r.west && r.cut && r.eye === 1 && r.arms && r.fell > 60 && r.towerFell > 60 && r.back && r.shut && r.dark === 1 && r.grey && r.saved === 0 && !r.overEarly && r.over && r.win, r);
  // played again: the pieces put back, the gate shut, the rings there
  r = await p.evaluate(() => { fresh(); wkSaved().cp = WK_CP_GANTRY; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(5);
    const d = CUR.terrain.getContext('2d').getImageData(3808, 600, 1, 1).data[3]; return {torn: !!WK_TORN, gate: !!LEVEL.gate, rings: [WK_KRINGS[4], WK_KRINGS[5], WK_LAST].every(a => !a.off), tower: d}; });
  check('played again: what fell is back (their tower painted, the rings there), the gate shut', !r.torn && !r.gate && r.rings && r.tower > 200, r);
  // resumed under her keel: there; the panel gone, the pearl in his pack; she is white (blazing still), not sagging
  r = await p.evaluate(() => { fresh(); wkSaved().cp = WK_CP_KEEL; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(30);
    return {cp: LEVEL.cp, feet: feet(), panel: WK.colliders.includes(WK_HOLD.panel), pearl: LEVEL.hold.pearl, sag: jellySags(), white: JELLY.bleach === 1 && !JELLY.grey, card: LEVEL.card && LEVEL.card.b, chase: !!LEVEL.chase, grey: !!SND.greyOn,
      starts: WK.testStarts.slice(WK_CP_HOLD)}; });
  check('resumed under her keel: there, the panel gone, the pearl in his pack, the crew after him; she is white, not sagging; the grey theme; THE HOLD; test play lists the Hold\'s checkpoints',
    r.cp === WK_CP_KEEL && r.feet === WK_SC.y && !r.panel && r.pearl && !r.sag && r.white && r.card === 'THE HOLD' && r.chase && r.grey && r.starts[0] === 'HOLD: THE HOLD', r);
  // resumed on the crew deck
  r = await p.evaluate(() => { fresh(); wkSaved().cp = WK_CP_CREW; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(30);
    const sag = jellySags(); wkSaved().cp = WK_CP_TERM; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(5); const before = jellySags();
    beginLevel(LEVELS.findIndex(l => l.L === R1)); go(5); const elsewhere = jellySags() || HERO_JELLY_SAG.includes(GAME.heroSprites());
    wkSaved().cp = WK_CP_CREW; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(30);
    return {sag, before, elsewhere, cp: LEVEL.cp, feet: feet(), card: LEVEL.card && LEVEL.card.b, grey: !!SND.greyOn}; });
  check('resumed on the crew deck: there, the card THE HULL; Jelly sagging (she failed in the breach), not before it, never in another level; no grey theme yet', r.cp === WK_CP_CREW && r.feet === WK_CREW.y && r.card === 'THE HULL' && r.sag && !r.before && !r.elsewhere && !r.grey, r);
  // resumed at the terminus: there, the car back at the station
  r = await p.evaluate(() => { fresh(); wkSaved().cp = WK_CP_TERM; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(30);
    return {cp: LEVEL.cp, feet: feet(), x: Math.round(P.x), car: LEVEL.car.st, card: LEVEL.card && LEVEL.card.b}; });
  check('resumed at the terminus: there, the car back at the station, the card THE TOPS', r.cp === WK_CP_TERM && r.feet === WK_TERM.y && r.car === 'wait' && r.card === 'THE TOPS', r);
  r = await p.evaluate(() => { const out = []; for (const carry of [false, true]) { fresh(); LEVEL.octoOff = false; LEVEL.snatched = true; JELLY.sting = 0;
      const O = WK_OCTO6; stand(O.x - 24, WK_MZY[0].y); P.dir = 1; if (carry) { const s = WK_CARRY.stones[0]; s.held = true; P.carry = s; } const x0 = P.x;
      let stung = false; for (let i = 0; i < 300 && !stung; i++) { go(1); stung = O.mode === 'stung'; } for (let i = 0; i < 120 && !(P.grnd && P.push <= 0); i++) go(1);
      out.push({stung, dx: Math.round(x0 - P.x), carry: !!P.carry, held: WK_CARRY.stones[0].held, feet: feet()}); } return out; });
  check('stung, an octopus swats back: he is shoved away from its hole (and a stone in his hands knocked out of them)',
    r[0].stung && r[1].stung && r[0].dx >= 30 && r[1].dx >= 30 && !r[1].carry && !r[1].held, r);

  // 7d RESUMED up the masts: the fore top (the stone set, the vent awake, its hatch shut); the main top (the boom out too)
  r = await p.evaluate(() => { const out = []; for (const c of [WK_CP_FT, WK_CP_MT]) { fresh(); wkSaved().cp = c; saveProgress();
      beginLevel(LEVELS.findIndex(l => l.L === WK)); go(30);
      out.push({cp: LEVEL.cp, x: Math.round(P.x), feet: feet(), seated: !!WK_K[0].stone, vent: WK_VENTS[0].k, h: LEVEL.hatch.map(H => H.shut), boom: LEVEL.boom.k}); } return out; });
  check('resumed at the fore top: the stone set, the vent awake, the hatch shut; at the main top, the boom out too',
    r[0].cp === WK_CP_FT && r[0].feet === WK_FT.y && r[0].seated && r[0].vent === 1 && r[0].h[0] && !r[0].h[1] && r[0].boom === 0 &&
    r[1].cp === WK_CP_MT && r[1].feet === WK_MT.y && r[1].h[1] && r[1].boom === 1, r);

  // where a Wreck starts (the owner's): played on into from the Deep Run, from the beginning (an old checkpoint cleared);
  // chosen again later, from the checkpoint; test play: any checkpoint, chosen on its row, the real one untouched
  r = await p.evaluate(() => { const iW = LEVELS.findIndex(l => l.L === WK), iD = LEVELS.findIndex(l => l.L === DR);
    localStorage.clear(); testRun = false; wkSaved().cp = WK_CP_MT; saveProgress();
    beginLevel(iD); advance(); let n = 0; while (mode !== 'play' && n < 2000) { update(); n++; }
    const arrived = {lv: lv === iW, cp: LEVEL.cp, saved: wkSaved().cp, survey: !!LEVEL.survey};
    wkSurveyEnd(LEVEL); wkSaved().cp = WK_CP_MT; saveProgress(); mode = 'title'; startAt(iW); const chosen = {cp: LEVEL.cp};
    mode = 'title'; openSelect(true); selCur = iW; for (let i = 0; i < WK_CP_HULL; i++) selKey({code: 'ArrowRight'});
    const label = WK.testStarts[selStart]; selKey({code: 'Enter'}); const test = {cp: LEVEL.cp, feet: feet(), real: (loadProgress().extra.wreck || {}).cp, label};
    selKey({code: 'ArrowLeft'}); testRun = false; mode = 'play';
    return {arrived, chosen, test}; });
  check('where a Wreck starts: played on into from the Deep Run, from the very start (the survey; the old checkpoint cleared); chosen later, its checkpoint; test play, the checkpoint picked (the breach\'s foot), the real save untouched',
    r.arrived.lv && r.arrived.cp === 0 && r.arrived.saved === 0 && r.arrived.survey && r.chosen.cp === WK_CP_MT && r.test.cp === WK_CP_HULL && r.test.feet === WK_GAL.y && r.test.real === WK_CP_MT && /BREACH/.test(r.test.label), r);
  // 9 THE WAY (the owner's: show the goal, the threats, the way). The survey: a fresh Wreck opens on the whole ship
  r = await p.evaluate(() => { localStorage.clear(); wkSaved().cp = 0; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); const on = !!LEVEL.survey, x0 = P.x;
    const stops = [], lines = []; let mid = null, n = 0, voice = null, guards = false;
    while (LEVEL.survey && n < 1600) { go(1); n++; const S = LEVEL.survey; if (!S) break;
      if (S.line && lines[lines.length - 1] !== S.line.text) lines.push(S.line.text); if (S.line && S.line.old) voice = S.line.text;
      const K = S.i >= 0 && WK_SURVEY[S.i];
      if (K && S.k === K.go + 60) { stops.push({i: S.i, blur: depthBlur(0), look: !!depthLook()});
        if (S.i === 1) mid = {line: S.line && S.line.text, cam: camX, octo: WK_OCTO1.mode};
        if (K.guards){ const G = wkPearlAt(LEVEL); draw(); guards = WK_GUARDS.every(O => O.mode !== 'hide' && O.tip && Math.abs(O.tip.x - G.x) < 8 && Math.abs(O.tip.y - G.y) < 10); } } }
    return {on, mid, stops, lines, voice, guards, held: P.x === x0, frames: n, blurAfter: depthBlur(0), look: !!LEVEL.look, card: LEVEL.card && LEVEL.card.b, cardSoon: LEVEL.card && LEVEL.card.t0 - LEVEL.t < 20, camBack: Math.abs(camX - Math.max(0, Math.min(WW - VW, P.x - VW / 2))) < 40}; });
  check('the survey: a fresh Wreck opens on the whole ship (him held), five stops, each a thing to do or to fear, the ship never softened (its depth of field taken out after play): the ring over the gap, the well\'s grabber (a line about its holes), the stone and its socket, the crane\'s ring, the pearl in its guards\' arms; the old voice: YOU ARE A WRECK!; back to him, the focus his again, then THE GANGWAY',
    r.on && r.stops.length === 5 && r.stops.every(q => q.blur === 0 && !q.look) && r.mid && /HOLES/.test(r.mid.line || '') && r.mid.cam > 1500 && /RING/.test(r.lines[0]) && /STONE/.test(r.lines[2]) && /CRANE/.test(r.lines[3])
    && r.voice === 'YOU ARE A WRECK!' && r.guards && r.held && r.frames < 1400 && r.blurAfter === 0 && !r.look && r.card === 'THE GANGWAY' && r.cardSoon && r.camBack, r);
  r = await p.evaluate(() => { localStorage.clear(); wkSaved().cp = 0; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(140); go(1, ['Space']); let n = 0; while (LEVEL.survey && n < 500) { go(1); n++; }
    const resumed = (() => { wkSaved().cp = WK_CP_MT; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); return !!LEVEL.survey; })(); return {n, resumed}; });
  check('a key cuts the survey short (about a second and a half); a resumed Wreck has none', r.n < 100 && !r.resumed, r);
  // the arrow: stuck six seconds (no nearer the next place), it points there: up the masts too, and to the stone and its socket
  r = await p.evaluate(() => { const at = (cp, x, y, set) => { fresh(); if (cp) { wkSaved().cp = cp; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); wkSurveyEnd(LEVEL); }
      if (set) set(); stand(x, y); go(5); const early = GAME.guide(); go(380); const g = GAME.guide(); return {early: !!early, g: g && [Math.round(g.x), Math.round(g.y)]}; };
    return {start: at(0, 300, WK_CW.y), stone: at(WK_CP_FOOT, 2100, WK_FY[1].y),
      socket: at(WK_CP_FOOT, 2100, WK_FY[1].y, () => { const s = WK_CARRY.stones[0]; s.held = true; P.carry = s; }),
      mainTop: at(WK_CP_MT, 2600, WK_MT.y), hull: at(WK_CP_CREW, 3500, WK_CREW.y)}; });
  check('the arrow: not at once; stuck, to the break; on the second yard, to the stone in their arm, carrying it to its socket; on the main top, up; on the crew deck, to the hold\'s door',
    !r.start.early && r.start.g && r.start.g[0] === WK_CW.gap0 - 30 && r.stone.g && r.stone.g[0] === WK_CRATE.x && r.socket.g && r.socket.g[0] === WK_K[0].x &&
    r.mainTop.g && r.mainTop.g[1] < WK_MT.y - 30 && r.hull.g && r.hull.g[0] < 2800, r);

  // 8 HER WHITE: greying with progress, never with time
  r = await p.evaluate(() => { fresh(); const a = JELLY.bleach; go(600); const b = JELLY.bleach; stand(2000, WK_DECK.y); go(2); return {a, b, c: +JELLY.bleach.toFixed(3)}; });
  check('her white greys with progress (not time): 1 at the tunnel, still about 1 after waiting there, greyer by the well', r.a === 1 && r.b < 1.02 && r.c > 1.1, r);

  // the music: the Wreck's Caribbean rhythm section (SND.pirate) comes in across the Tops (progress, never time, never back)
  r = await p.evaluate(() => { fresh(); const atStart = SND.pirateK; wkSaved().cp = WK_CP_CAP; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(1);
    const mast = SND.pirateK, k = []; const tk = x => { P.x = x; levelPlay().tick(); return +SND.pirateK.toFixed(2); };
    for (const x of [2900, 3200, 3466]) k.push(tk(x)); const back = tk(2700), wait = (go(200), +SND.pirateK.toFixed(2)), end = tk(WK_POOP.hole[0] + 4);
    fresh(); return { atStart, mast: +mast.toFixed(2), k, back, wait, end, again: SND.pirateK }; });
  check('the Wreck\'s rhythm section: none on the Gangway or at the masthead; rising as he crosses the Tops; never back (walking west, waiting); whole at the breach; begun again, none',
    r.atStart === 0 && r.mast < 0.05 && r.k[0] > r.mast && r.k[1] > r.k[0] && r.k[2] > r.k[1] && r.back === r.k[2] && r.wait >= r.k[2] && r.end === 1 && r.again === 0, r);
  r = await p.evaluate(() => { fresh(); wkSaved().cp = WK_CP_HULL; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === WK)); go(30);
    const o = { k: SND.pirateK, muffle: SND.state.SHM.muffle }; fresh(); return o; });
  check('in the Hull the rhythm section is whole (heard through the timbers): begun on its checkpoints, pirate 1 and the music muffled', r.k === 1 && r.muffle === 1, r);

  console.log(JSON.stringify(errs));
  await b.close();
})();
