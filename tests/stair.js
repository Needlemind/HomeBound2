// The Stair, level 11 (game/stair.js, its look in game/stair-art.js). It plays itself (the owner's: "step down
// automatically"), so the keys do nothing. Straight from the Garden's white, her alone on it, where she was: him back
// in; he walks on and the stair takes him down into white and gold water; along the bottom to the egg; the watchers,
// seven. His air comes after a while and runs out entirely; no blackout; two beats; he collapses, her in front of him
// within reach of the egg. Her touch; the egg glows; she flashes black, grey, white, to teal and gold; his helmet gold;
// the Gold theme; she floats. He gets up; the egg bursts: the orange youngling leaps onto his pack; one more for each
// egg found; the tally's eggs go. The Landing's sealed door in the water: her touch lights its signs, it opens; she
// goes in, he follows; the white; straight on into the homecoming (no card: tests/homecoming.js).
//   node tests/stair.js     Every line PASS; last line []. Screenshots tests/out/stair_*.png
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
    window.until = (f, max, keys) => { for (let i = 0; i < max; i++){ if (f()) return i; go(1, keys); } return f() ? max : -1; };
    window.fresh = eggs => { localStorage.clear(); const X = loadProgress().extra; X.eggs = eggs; saveProgress(); ST_HANDOFF = null; beginLevel(LEVELS.findIndex(l => l.L === ST)); go(1); };
  });
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `stair_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);
  const FIVE = ['sh1:0', 'sh2:0', 'r1:0', 'dr:0', 'wk:0'];

  // 1 THE LIST: level 11, straight after the Garden; its song; the Gold theme in the jukebox; the test area after it
  r = await p.evaluate(() => { const i = LEVELS.findIndex(l => l.L === ST), gd = LEVELS.findIndex(l => l.L === GD), E = LEVELS[i];
    return {i, gd, num: E.num, name: E.name, song: E.song, also: (E.also || []).map(a => a.song), end: typeof E.drawEnd, next: LEVELS[i + 1] && LEVELS[i + 1].name}; });
  check('the list: THE STAIR is level 11, straight after the Garden; its own song; the Gold theme in the jukebox; no card; the homecoming next',
    r.i === r.gd + 1 && r.num === 11 && r.name === 'THE STAIR' && r.song === 'stair' && r.also.includes('gold') && r.end === 'undefined' && r.next === 'THE HOMECOMING', r);

  // 2 THE OPENING: from the white; no HUD; the keys do nothing; then he walks on his own
  r = await p.evaluate(FIVE => { fresh(FIVE); const a = {ph: ST.ph, song: SND.song, hud: ST.play.hideHUD()}; const x0 = P.x;
    go(150, ['ArrowLeft']); const still = P.x === x0; until(() => ST.ph === 'walk', 400, []); go(120, []);
    return {...a, still, walked: Math.round(P.x - x0)}; }, FIVE);
  check('the opening: the white; the stair song; no HUD; held while it clears (keys or not); then he walks east, no key pressed',
    r.ph === 'in' && r.song === 'stair' && r.hud && r.still && r.walked > 20, r);
  await shot('opening');

  // 3 DOWN INTO THE WATER: the stair takes him; under; along the bottom; Left changes nothing; he stops before the egg
  r = await p.evaluate(() => { const dry = P.x + 5 < ST_X0; until(() => ST.under >= 0, 2000, ['ArrowLeft']); const under = stUnder(), x1 = P.x; go(60, ['ArrowLeft', 'Space']);
    const on = P.x > x1; const t = until(() => ST.ph === 'stand', 3000, []);
    return {dry, under, on, t, x: Math.round(P.x), stop: ST_STOP, foot: Math.round(P.y + P.h), bottom: ST_FB, watchers: ST.watch.filter(w => w >= 0).length, egg: ST_EGG.x}; });
  check('into the water: down the stair on his own, under it, on along the bottom whatever is pressed; he stops before the egg; seven watchers',
    r.dry && r.under && r.on && r.t >= 0 && r.x === r.stop && r.foot === r.bottom && r.watchers === 7 && r.egg - r.x < 60, r);
  await shot('water');

  // 4 THE AIR: after a while under, the bar; it runs out entirely; no blackout; two beats before anything
  r = await p.evaluate(() => { const after = ST.air - ST.under, airAfter = ST_T.airAfter; until(() => ST.zero >= 0, 2000, []);
    const o2 = ST.o2, over = gameover; go(ST_T.beats - 5, []); const waiting = !ST.s && ST.ph === 'stand'; go(10, []);
    return {after, airAfter, o2, over, waiting, scene: !!ST.s, song: SND.song}; });
  check('the air: comes after a while under; runs out entirely; no blackout; silence; two beats; then he goes',
    r.after === r.airAfter && r.o2 === 0 && !r.over && r.waiting && r.scene && r.song === 'hush', r);

  // 5 THE FALL: face down; she slips from his arms and comes to rest in front of him, within reach of the egg
  r = await p.evaluate(() => { until(() => ST.s.t >= ST_T.fall.rest, 400, []); const H = stHerAt(ST);
    return {pose: stPose(ST), her: Math.round(H.x), him: Math.round(P.x), egg: ST_EGG.x, floor: H.floor, bottom: ST_FB}; });
  check('the fall: he lies face down; she rests on the bottom between him and the egg, within reach of it',
    r.pose === 'lie' && r.her > r.him + 10 && r.her < r.egg && r.egg - r.her <= 20 && r.floor === r.bottom, r);
  await shot('fall');

  // 6 THE TOUCH, THE FLASH, ALIVE: her tentacle to the egg; it glows; black, grey, white, to teal and gold; the Gold
  // theme; his helmet gold
  r = await p.evaluate(() => { until(() => stReach(ST) >= 1, 200, []); const reach = stReach(ST); until(() => stEggGlow(ST) >= 1, 200, []);
    const seen = new Set(); until(() => { if(ST.s.flashAt != null && ST.s.t >= ST.s.flashAt) seen.add(stFlashStage(ST.s.t - ST.s.flashAt)); return ST.s.t >= ST.s.aliveAt; }, 400, []);
    go(ST_T.alive.gold + 5, []); const H = stHerAt(ST);
    return {reach, seen: [...seen], song: SND.song, gold: stGold(ST), alive: !!H.alive}; });
  check('the touch: her tentacle reaches the egg; it glows; she flashes black, grey, white and comes to gold; alive; the Gold theme; his helmet gold',
    r.reach === 1 && ['black', 'grey', 'white', 'gold'].every(c => r.seen.includes(c)) && r.song === 'gold' && r.gold === 1 && r.alive, r);
  await shot('alive');

  // 7 HE GETS UP; THE HATCH: the orange youngling, onto his pack
  r = await p.evaluate(() => { until(() => ST.s.t >= ST.s.hatchAt, 600, []); const pose = stPose(ST); go(ST_T.hatch.pop + ST_T.hatch.leap + ST_T.hatch.nestle + 2, []);
    const k = ST.kids[0], pk = stPack(); return {pose, col: k && k.col, orange: ST_KID_COLS[0], on: k && Math.round(k.x) === pk.x && Math.round(k.y) === pk.y}; });
  check('he gets up; the egg bursts; the orange youngling leaps onto his backpack', r.pose === 'g_idle' && r.col === r.orange && r.on, r);
  await shot('pack');

  // 8 THE YOUNG: one for each egg found, each its own colour, never teal; the tally's eggs go
  r = await p.evaluate(() => { until(() => !!ST.door, 1500, []); const cols = ST.kids.map(k => k.col[1]);
    const H = stHerAt(ST), far = Math.max(...ST.kids.slice(1).map(k => Math.hypot(k.x - H.x, k.y - H.y)));
    return {n: ST.kids.length, found: eggsTaken(), unique: new Set(cols).size === cols.length, teal: cols.includes(JELLY_COL[1]), far: Math.round(far)}; });
  check('the young: the egg\'s own and one for each of the five eggs found, each its own colour, none teal; the rest round her', r.n === 6 && r.found === 5 && r.unique && !r.teal && r.far < 40, r);

  // 9 THE DOOR: the Landing's, in the water; her touch lights its signs; it opens; she goes in, he follows; the white
  r = await p.evaluate(() => { until(() => ST.door.open > 0, 800, []); const signs = ST_DOOR.needs.map((_, i) => bonusSign(ST_DOOR, i)).every(v => v === 1);
    until(() => !!ST.fin && ST.white >= 1, 2000, []); const H = stHerAt(ST);
    const a = {signs, white: ST.white, x: Math.round(P.x + 5), door: ST_DOOR.x, inDoor: H.x >= ST_DOOR.x && H.x <= ST_DOOR.x + ST_DOOR.w, kid: Math.round(ST.kids[0].x) === stPack().x};
    const H2 = stHerAt(ST), near = Math.max(...ST.kids.slice(1).map(k => Math.hypot(k.x - H2.x, k.y - H2.y)));
    const t = until(() => LEVEL !== ST, 400, []);
    return {...a, near: Math.round(near), t, over: gameover, next: LEVEL === HC, hand: !!HC_HANDOFF, ph: HC.ph}; });
  check('the door: the Landing\'s sealed door in the water; her touch lights every sign; it opens; she goes in, he follows with the youngling; the white; straight on to the homecoming, no card; the young closed in round her',
    r.near < 12 && r.signs && r.t > 0 && r.white === 1 && r.x >= r.door && r.inDoor && r.kid && !r.over && r.next && r.hand && r.ph === 'door', r);
  await shot('end');

  // 10 THE COUNT: none found, the egg's own alone; all ten found, eleven
  r = await p.evaluate(() => { fresh([]); const none = stKidCount(); const X = loadProgress().extra; X.eggs = Array.from({length: 10}, (_, i) => 'x' + i + ':0'); saveProgress();
    return {none, all: stKidCount(), taken: eggsTaken()}; });
  check('the count: no eggs found, one youngling (the egg\'s own); all ten found, eleven', r.none === 1 && r.taken === 10 && r.all === 11, r);

  console.log(JSON.stringify(errs));
  await b.close();
})();
