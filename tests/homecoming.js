// The homecoming, level 12, the last (game/homecoming.js). Played on the Landing itself. Straight from the Stair's
// white: the sealed door glows, its signs light, it opens from inside; Jelly floats out into the air, gold; Barnes wades
// out after her, his helmet gold, the orange youngling on his pack, the young he hatched round her; the door closes. A wipe to the Kestrel on the
// beach: she lays a tentacle on his glass, the youngling reaches for her. The one action: Up, to board. The canopy, him
// in his seat, his helmet gold in the glass; the Kestrel lifts and goes; the camera stays with her; one ping; her tune
// home on D; the title over her; the credits (FIRE skips them once her tune is home); THE END; FIRE goes to the
// teaser (the Kestrel, the youngling's ping and a far planet's answer), then the title.
//   node tests/homecoming.js     Every line PASS; last line []. Screenshots tests/out/homecoming_*.png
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
    window.youngNear = () => Math.round(Math.max(0, ...HC.kids.map(k => Math.hypot(k.x - HC.her.x, k.y - HC.her.y))));
    window.aboard = (eggs) => { fresh(eggs); until(() => HC.b && HC.b.t >= HC_T.b.prompt, 3000, []); go(1, ['Space']); };
    window.fresh = (eggs) => { localStorage.clear(); const X = loadProgress().extra; X.eggs = eggs || []; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === HC)); go(1); };
  });
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `homecoming_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 1 THE LIST: level 12, straight after the Stair; its songs; the last scene (no replay); the test area after it, 13
  r = await p.evaluate(() => { const i = LEVELS.findIndex(l => l.L === HC), st = LEVELS.findIndex(l => l.L === ST), E = LEVELS[i];
    return {i, st, num: E.num, name: E.name, song: E.song, also: (E.also || []).map(a => a.song), end: typeof E.drawEnd, final: HC.play.final,
      ta: LEVELS[i + 1] && LEVELS[i + 1].L === TA && LEVELS[i + 1].num, last: LEVELS[LEVELS.length - 1].L === TA}; });
  check('the list: THE HOMECOMING is level 12, straight after the Stair; its own song, HOME in the jukebox; the last scene; the test area 13',
    r.i === r.st + 1 && r.num === 12 && r.name === 'THE HOMECOMING' && r.song === 'homecoming' && r.also.includes('home') && r.end === 'function' && r.final && r.ta === 13 && r.last, r);

  const FIVE = ['sh1:0', 'sh2:0', 'r1:0', 'dr:0', 'wk:0'];

  // 2 THE OPENING: from the white, on the Landing at the sealed door; shut; her inside; no HUD; the keys do nothing
  r = await p.evaluate(FIVE => { fresh(FIVE); const a = {white: HC.white, song: SND.song, hud: HC.play.hideHUD(), ph: HC.ph, cam: Math.round(camX), open: HC.door.open, water: HC.water === SH1.water, terrain: CUR.terrain === LEVELS.find(l => l.L === SH1).terrain};
    const x0 = P.x; go(150, ['ArrowRight', 'ArrowUp', 'Space']); return {...a, still: P.x === x0, up: HC.up, b: HC.b}; }, FIVE);
  check('the opening: from the white, at the Landing\'s sealed door (its ground, its water); shut; the homecoming song; no HUD; the keys do nothing',
    r.white === 1 && r.song === 'homecoming' && r.hud && r.ph === 'door' && r.cam === 2218 && r.open === 0 && r.water && r.terrain && r.still && !r.up && !r.b, r);
  await shot('white');

  // 3 THE DOOR: its signs light; it opens from inside; she floats out into the air; he wades out, gold, the youngling on his pack; it closes
  r = await p.evaluate(() => { until(() => HC.door.open > 0, 400, []); const signs = HC_DOOR.needs.map((_, i) => bonusSign(HC_DOOR, i)).every(v => v === 1);
    until(() => HC.door.open >= 1, 200, []); go(HC_T.walk[1] - HC.t + 10, []);
    const a = {signs, herY: Math.round(HC.her.y), water: HC.water, x: Math.round(P.x), stand: HC_A.stand, him: hcHimA(HC), pose: hcPose(HC), gold: !!ST_GOLD.idleR};
    until(() => HC.t >= HC_T.close[1], 300, []); return {...a, shut: HC.door.open, young: HC.kids.length, near: youngNear()}; });
  check('the door: every sign lit; it opens from inside; she out into the air above the water; he wades out to her, gold helmet, the youngling; it closes; the five young out with her, round her',
    r.young === 5 && r.near < 40 && r.signs && r.herY < r.water - 20 && r.x === r.stand && r.him === 1 && r.pose === 'g_look' && r.gold && r.shut === 0, r);
  await shot('door');

  // 4 THE WIPE: to the Kestrel on the beach; him at her nose; the door scene swept away to the right
  r = await p.evaluate(() => { until(() => HC.t >= HC_T.wipe[0] - 1, 200, []); const a = {ph0: HC.ph}; draw(); go(2, []);
    const b = {ph: HC.ph, wiping: !!HC.wipe && !!HC.wipe.snap, x: Math.round(P.x), y: P.y + P.h, cam: Math.round(camX)}; until(() => !HC.wipe, 200, []); return {...a, ...b, done: !HC.wipe}; });
  check('the wipe: from the door to the Kestrel on the beach; him at her nose', r.ph0 === 'door' && r.ph === 'beach' && r.wiping && r.x === 190 && r.y === 300 && r.cam === 35 && r.done, r);
  await shot('wipe');

  // 5 THE GOODBYE: she comes to him, her tentacle on his glass; the youngling reaches; Up before the prompt does nothing; then UP waits, for ever
  r = await p.evaluate(() => { go(20, ['ArrowUp']); const early = !!HC.up; until(() => HC.b.t >= HC_T.b.prompt, 600, []);
    const hm = hcHelmet(), d = Math.hypot(HC.her.x - hm.x, HC.her.y - hm.y), label = HC.play.jumpLabel();
    go(900, ['ArrowLeft', 'ArrowRight', 'ArrowDown']); return {early, d: Math.round(d), label, waited: !HC.up, x: Math.round(P.x), over: gameover, near: youngNear()}; });
  check('the goodbye: she floats to him, a tentacle\'s reach from his glass; Up too soon does nothing; then UP (the touch button says so); it waits; nothing else moves him',
    r.near < 40 && !r.early && r.d < 26 && r.label === 'UP' && r.waited && r.x === 190 && !r.over, r);
  await shot('goodbye');

  // 6 UP: the canopy back; up and in; it shuts on him, his gold helmet in the glass; she lets go and stays
  r = await p.evaluate(() => { go(1, ['ArrowUp']); const up = !!HC.up; until(() => hcDomeOpen(HC) >= 1, 100, []); const opened = hcDomeOpen(HC);
    until(() => hcInside(HC), 100, []); const inside = hcInside(HC); until(() => HC.up.t >= HC_T.up.shut[1], 100, []);
    return {up, opened, inside, shut: hcDomeOpen(HC), him: hcHimA(HC), label: HC.play.jumpLabel()}; });
  check('Up: the canopy slides back; he climbs in; it shuts on him (his helmet in the glass); the prompt gone', r.up && r.opened === 1 && r.inside && r.shut === 0 && r.him === 0 && !r.label, r);
  await shot('aboard');

  // 7 THE LAST SHOT: the Kestrel lifts and goes; the camera stays with her; one ping; her tune home; the title over her; the end
  r = await p.evaluate(() => { until(() => HC.up.t >= HC_T.up.fly[1], 600, []); const s = {x: Math.round(HC.ship.x), y: Math.round(HC.ship.y)};
    const herIn = HC.her.x > camX && HC.her.x < camX + VW && HC.her.y > camY && HC.her.y < camY + VH, shipOut = HC_SHIP.y + HC.ship.y + SHIP_H < camY || HC_SHIP.x + HC.ship.x > camX + VW;
    until(() => HC.ping > 0, 300, []); const song = SND.song; until(() => HC.title === 1, 400, []); const title = HC.title, herUp = HC.her.y < 300 - 20, near = youngNear();
    // the credits, one card at a time; FIRE does nothing until her tune has come home
    const cards = []; until(() => { const c = hcCredit(HC.up.t); if (c && !cards.includes(c.lines.join('/'))) cards.push(c.lines.join('/')); return HC.up.t >= HC_T.up.resolve - 30; }, 1200, []);
    go(2, ['Space']); go(2, []); const early = HC.up.t < HC_T.up.resolve && !gameover;
    const n = until(() => { const c = hcCredit(HC.up.t); if (c && !cards.includes(c.lines.join('/'))) cards.push(c.lines.join('/')); return gameover; }, 3000, []);
    return {s, herIn, shipOut, song, n, win, title, herUp, near, cards, early, fin: HC_T.up.fin, all: HC_CREDITS.length}; });
  check('the last shot: the Kestrel lifts and is gone; the camera with her in the air; one ping; her tune, home; the title over her, her young round her; won',
    r.near < 40 && r.s.y < -100 && r.herIn && r.shipOut && r.song === 'home' && r.n > 0 && r.win && r.title === 1 && r.herUp, r);
  check('the credits: over the last shot, one card at a time, every one, from HOMEBOUND 2 to THANK YOU FOR PLAYING; FIRE does nothing before her tune is home',
    r.cards.length === r.all && /HOMEBOUND 2/.test(r.cards[0]) && /THANK YOU/.test(r.cards[r.cards.length - 1]) && r.early, r);
  r = await p.evaluate(FIVE => { aboard(FIVE); until(() => HC.up && HC.up.t >= HC_T.up.resolve + 5, 4000, []); const at = HC.up.t; go(1, ['Space']); go(1, []);
    return {at, over: gameover, win, fin: HC_T.up.fin}; }, FIVE);
  check('FIRE once her tune is home: straight to THE END, the credits skipped', r.over && r.win && r.at < r.fin - 100, r);
  r = await p.evaluate(FIVE => { aboard(FIVE); until(() => HC.up && HC.up.t >= HC_T.up.resolve + 5, 4000, []); HC.tapped = true; go(1, []); return {over: gameover}; }, FIVE);
  check('a tap does it too, on a phone', r.over, r);
  await p.evaluate(() => go(200)); await shot('end');

  // 8 NO EGGS FOUND: none round her (the orange alone, on his pack)
  r = await p.evaluate(() => { fresh([]); go(HC_T.her[1] + 20); return {young: HC.kids.length}; });
  check('no eggs found: no young round her, the orange alone on his pack', r.young === 0, r);
  await p.evaluate(FIVE => { fresh(FIVE); until(() => HC.b && HC.b.t >= HC_T.b.prompt, 3000, []); go(1, ['Space']); until(() => gameover, 3000, []); }, FIVE);

  // 9 THE END: no replaying it; FIRE goes to the teaser, then the title (not on to the test area)
  r = await p.evaluate(() => { go(200); const can = canReplay(); document.dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyR'})); const still = gameover && LEVEL === HC;
    document.dispatchEvent(new KeyboardEvent('keydown', {code: 'Space'})); const m1 = mode, song = SND.song;
    go(5); document.dispatchEvent(new KeyboardEvent('keydown', {code: 'Space'})); const held = mode;   // (too soon to skip)
    const n = until(() => mode !== 'teaser', 700, []); return {can, still, m1, song, held, n, mode, lvl: LEVEL === TA}; });
  check('the end: R does not replay it; FIRE goes to the teaser (hushed), which plays out to the title, not the test area',
    r.can && r.still && r.m1 === 'teaser' && r.song === 'hush' && r.held === 'teaser' && r.n > 400 && r.mode === 'title' && !r.lvl, r);
  r = await p.evaluate(() => { openTeaser(); go(TZ_T.skip + 5); document.dispatchEvent(new KeyboardEvent('keydown', {code: 'Space'})); const k = mode;
    openTeaser(); go(TZ_T.skip + 5); MODES.teaser.tap(); return {k, tap: mode}; });
  check('the teaser: FIRE or a tap skips it, to the title', r.k === 'title' && r.tap === 'title', r);

  console.log(JSON.stringify(errs));
  await b.close();
})();
