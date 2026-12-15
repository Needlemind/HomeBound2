// The Stair, level 11 (game/stair.js, its look in game/stair-art.js), played with real key presses. Straight from
// the Garden's white, her alone on it, where she was: him back in, then a white stair with gold trim, a pulsing gold
// light at the top. Held right he climbs at the Garden's pace; past halfway he slows; near the top, to his knees, and
// he crawls. The watchers come as he climbs, seven. At the glass bath at the top, the one action (Down, Up or Jump):
// she goes in, he goes in after her; his air runs out, all of it, the bar flashing red, nothing he can do; no
// blacking out. The stillness; the Gold theme; she rises, teal, lined in gold, and lifts him; his helmet gold. The
// bath's egg hatches orange; one small jelly for each egg he found; the tally's eggs go. A door from nowhere, east;
// he walks into its light; the white; the card: THE HOMECOMING: MORE TO COME.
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
    window.until = (f, max, keys) => { for (let i = 0; i < max; i++){ if (f()) return i; go(1, typeof keys === 'function' ? keys() : keys); } return f() ? max : -1; };
    window.fresh = eggs => { localStorage.clear(); const X = loadProgress().extra; X.eggs = eggs; saveProgress(); ST_HANDOFF = null; beginLevel(LEVELS.findIndex(l => l.L === ST)); go(1); };
  });
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `stair_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 1 THE LIST: level 11, straight after the Garden; the test area after it; its song, and the Gold theme in the jukebox
  r = await p.evaluate(() => { const i = LEVELS.findIndex(l => l.L === ST), gd = LEVELS.findIndex(l => l.L === GD), E = LEVELS[i];
    return {i, gd, num: E.num, name: E.name, song: E.song, also: (E.also || []).map(a => a.song), end: typeof E.drawEnd, next: LEVELS[i + 1] && LEVELS[i + 1].num}; });
  check('the list: THE STAIR is level 11, straight after the Garden; its own song; the Gold theme in the jukebox; the test area 12',
    r.i === r.gd + 1 && r.num === 11 && r.name === 'THE STAIR' && r.song === 'stair' && r.also.includes('gold') && r.end === 'function' && r.next === 12, r);

  // 2 THE OPENING: from the white; held until it clears; no tally, no HUD
  r = await p.evaluate(() => { fresh(['sh1:0', 'sh2:0', 'r1:0', 'dr:0', 'wk:0']); const a = {ph: ST.ph, song: SND.song, hud: ST.play.hideHUD(), held: ST.play.hold()};
    go(60); const x0 = P.x; go(40, ['ArrowRight']); const still = P.x === x0; until(() => ST.ph === 'climb', 400, []);
    return {...a, still, ph2: ST.ph}; });
  check('the opening: the white; the stair song; no HUD; he cannot move until it clears', r.ph === 'in' && r.song === 'stair' && r.hud && r.held && r.still && r.ph2 === 'climb', r);
  await shot('opening');

  // 3 THE CLIMB: the Garden's pace, until halfway; then slower; watchers as he goes
  r = await p.evaluate(() => { go(300, ['ArrowRight']); const v1 = P.vx; until(() => stU(P.x + 5) > 0.75, 6000, ['ArrowRight']); go(30, ['ArrowRight']); const v2 = P.vx;
    return {v1: +v1.toFixed(3), v2: +v2.toFixed(3), walk: ST_PACE.walk, watchers: ST.watch.filter(w => w >= 0).length, ph: ST.ph}; });
  check('the climb: the Garden\'s pace on the lower half; slower past halfway; the watchers come as he climbs',
    Math.abs(r.v1 - r.walk) < 0.02 && r.v2 < r.v1 * 0.7 && r.watchers >= 4 && r.watchers < 7 && r.ph === 'climb', r);
  await shot('climb');

  // 4 TO HIS KNEES, THE CRAWL, THE TOP: all seven watching
  r = await p.evaluate(() => { until(() => ST.ph === 'down', 4000, ['ArrowRight']); const down = ST.ph; until(() => ST.ph === 'crawl', 400, []);
    go(120, ['ArrowRight']); const v = P.vx; const t = until(() => P.x >= ST_STOP - 1, 6000, ['ArrowRight']); go(30, ['ArrowRight']);
    return {down, v: +v.toFixed(3), crawl: ST_PACE.crawl, t, x: Math.round(P.x), stop: ST_STOP, watchers: ST.watch.filter(w => w >= 0).length, pose: stPose(ST)}; });
  check('near the top: to his knees, then the crawl (slow); he stops at the bath; all seven watchers',
    r.down === 'down' && Math.abs(r.v - r.crawl) < 0.02 && r.t >= 0 && r.x === r.stop && r.watchers === 7 && /^crawl/.test(r.pose), r);
  await shot('top');

  // 5 THE ONE ACTION: Down. She goes in, he goes in after her; then his air, all of it, nothing he can do
  r = await p.evaluate(() => { go(1, ['ArrowDown']); const ph = ST.ph; until(() => ST.bath.t >= ST_T.bath.climb[1] + 5, 400, []);
    const inBath = P.y + P.h >= stBathFloor() - 1 && P.x > ST_BATH.x && P.x < ST_BATH.x + ST_BATH.w, song = SND.song;
    until(() => ST.bath.t >= ST_T.bath.drain[0] + 300, 800, ['ArrowLeft', 'Space']); const o2a = ST.o2, x = P.x;
    until(() => ST.bath.t >= ST_T.bath.drain[1] + 10, 1200, ['ArrowRight', 'ArrowUp']);
    return {ph, inBath, song, o2a: +o2a.toFixed(2), o2: ST.o2, still: Math.abs(P.x - x) < 0.5, over: gameover}; });
  check('the bath: Down; she goes in, he after her; silence; the air runs out entirely whatever is pressed; he does not black out',
    r.ph === 'bath' && r.inBath && r.song === 'hush' && r.o2a > 0 && r.o2a < 1 && r.o2 === 0 && r.still && !r.over, r);
  await shot('air');

  // 6 THE STILLNESS, THEN THE GOLD: she rises, teal, lined in gold; lifts him; his helmet gold
  r = await p.evaluate(() => { until(() => ST.bath.t >= ST_T.bath.still + 10, 400, []); const quiet = SND.song, y0 = P.y;
    until(() => ST.bath.t >= ST_T.bath.rise[1], 800, []);
    const H = stHerAt(ST); return {quiet, song: SND.song, gold: stHimGold(ST), alive: !!H.alive, up: Math.round(y0 - P.y), herAbove: H.y < P.y}; });
  check('the stillness, then the Gold theme; she rises, alive, above him; he is lifted out of the water; his helmet gold',
    r.quiet === 'hush' && r.song === 'gold' && r.gold === 1 && r.alive && r.up > 40 && r.herAbove, r);
  await shot('rise');

  // 7 THE SMALL JELLIES: the bath's egg first (orange), one for each egg found; the tally's eggs go
  r = await p.evaluate(() => { until(() => !!ST.exit, 1500, []); return {kids: ST.kids.length, n: stKidCount(), found: eggsTaken(), first: ST.kids[0] && ST.kids[0].col, orange: ST_KID_COLS[0],
    teal: ST.kids.some(k => JSON.stringify(k.col).includes(JELLY_COL[1]))}; });
  check('the small jellies: one from the bath\'s egg (orange) and one for each of the five eggs found; none teal',
    r.kids === 6 && r.n === 6 && r.found === 5 && r.first === r.orange && !r.teal, r);
  await shot('kids');

  // 8 THE DOOR, EAST; INTO ITS LIGHT; THE WHITE; THE CARD
  r = await p.evaluate(() => { until(() => ST.exit.t > ST_T.exit.door + 60, 600, []); const walking = !!ST.exit.walk, onFloor = Math.round(P.y + P.h) === ST_FT || P.y + P.h < ST_FT;
    const t = until(() => gameover, 3000, []); return {walking, t, win, white: ST.white, x: Math.round(P.x), door: ST_DOOR.x}; });
  check('the door from nowhere, east; he walks into its light; the white; the level ends, won', r.walking && r.t > 0 && r.win && r.white === 1 && r.x + 5 >= r.door, r);
  await p.evaluate(() => go(100)); await shot('end');

  // 9 NO EGGS FOUND: the bath's egg alone
  r = await p.evaluate(() => { fresh([]); return {n: stKidCount()}; });
  check('no eggs found: one small jelly, the bath\'s own', r.n === 1, r);

  // 10 THE ARROW: at the bath while he climbs; none once he's there
  r = await p.evaluate(() => { ST.ph = 'climb'; const a = ST.play.guideNext(); ST.ph = 'bath'; const b = ST.play.guideNext(); ST.ph = 'in'; return {a: a && a.x, mid: stBathMid(), b}; });
  check('the arrow: at the bath while he climbs; none in it', r.a === r.mid && r.b === null, r);

  console.log(JSON.stringify(errs));
  await b.close();
})();
