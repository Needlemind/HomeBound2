// The play log (game/telemetry.js): off in the tests and with ?nolog, on with ?log; its rows, posted to a stand-in for
// the sheet (the network is intercepted: nothing reaches the real one). A session; a level begun (chosen), its
// restart, a blackout and a fall, a checkpoint, stings counted not sent; cleared with its seconds and active seconds;
// the next level begun on from it; a pause; a quit to the title with its time; test play marked; and the game finished
// (the Homecoming cleared); levels handed straight on, a scripted move, a level that plays itself; hidden mid-level, the path so far sent, once; the puzzles' stones and the fish.   node tests/log.js    Every line PASS; last line [].
const path = require('path');
const { chromium } = require('playwright');
const FILE = 'file://' + path.resolve(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);
  async function page(q){
    const p = await b.newPage(), posts = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.route('https://script.google.com/**', (route, req) => { posts.push(JSON.parse(req.postData() || '{}')); route.fulfill({status: 200, body: 'ok'}); });
    await p.addInitScript(() => { window.requestAnimationFrame = () => 0; localStorage.clear(); });
    await p.goto(FILE + q); await p.waitForTimeout(300);
    return {p, posts};
  }
  let {p} = await page('');
  check('off in an automated browser (every test)', (await p.evaluate(() => TELE.on)) === false);
  await p.close(); ({p} = await page('?log&nolog'));
  check('off with ?nolog', (await p.evaluate(() => TELE.on)) === false);
  await p.close();

  let posts; ({p, posts} = await page('?log'));
  const V = await p.evaluate(() => HB2_VERSION);
  check('on with ?log, version set (a release: digits and dots)', (await p.evaluate(() => TELE.on)) === true && /^\d+\.\d+\.\d+$/.test(V), V);
  await p.evaluate(() => {
    const run = n => { for(let i = 0; i < n; i++) update(); };
    run(2);                                                         // the title: the session row
    beginLevel(0); run(200);                                        // the Landing, chosen
    reset(); run(30);                                               // restarted (the pause menu's Restart)
    TL('reset', 'blackout'); run(5); TL('reset', 'pit'); run(5);   // put back twice
    TL('ev', 'checkpoint', {i: 1}); TL('ev', 'sting', {x: 10}); TL('ev', 'sting', {x: 12}); TL('ev', 'sling', {x: 1, y: 2});
    run(60); gameover = true; win = true; overAt = frame; run(3);   // cleared
    beginLevel(1); run(60);                                         // on into the Stacks, straight from it
    paused = true; run(2); paused = false; run(2);                  // a pause
    quitToTitle(); run(2);                                          // quit
    testRun = true; beginLevel(2); run(10); quitToTitle(); run(2); testRun = false;   // test play
    beginLevel(LEVELS.length - 1); run(10); gameover = true; win = true; run(3);      // the Homecoming cleared: the game finished
    TELE.flush();
  });
  await p.waitForTimeout(300);
  const rows = posts.flatMap(x => (x.ev || []).map(e => Object.assign({pid: x.pid, v: x.v}, e)));
  const of = e => rows.filter(r => r.e === e), one = e => of(e)[0] || {};
  check('posted: a random player code, the version, rows in order of time', rows.length > 0 && rows.every(r => /^[a-z0-9]{4,}$/.test(r.pid) && r.v === V) && rows.every((r, i) => !i || r.t >= rows[i - 1].t), rows.slice(0, 3));
  const S = one('session');
  check('session: touch, screen size, best level reached', S.touch === false && S.w > 0 && S.h > 0 && S.best >= 1, S);
  const lv = of('level');
  check('level begun: the Landing chosen, the Stacks on from it, test play marked, the Homecoming', lv.length === 4 && lv[0].lv === 1 && lv[0].how === 'chosen' && lv[0].name === 'THE LANDING'
    && lv[1].lv === 2 && lv[1].how === 'on' && lv[2].how === 'test' && lv[2].test === true && lv[3].name === 'THE HOMECOMING', lv);
  check('restart: counted and sent', of('restart').length === 1 && of('restart')[0].lv === 1, of('restart'));
  const rs = of('reset');
  check('put back: the blackout and the fall, with why (no false "other" from them)', rs.length === 2 && rs[0].why === 'blackout' && rs[1].why === 'pit', rs);
  check('checkpoint: sent', of('checkpoint').length === 1 && of('checkpoint')[0].i === 1, of('checkpoint'));
  check('stings and slings: counted into the clear, no row each', !of('sting').length && !of('sling').length);
  const C = of('clear')[0] || {};
  check('clear: the Landing, its seconds and active seconds, restarts, resets, stings, slings, eggs', C.lv === 1 && C.secs >= 0 && C.active >= 4 && C.active <= 6
    && C.restarts === 1 && C.resets === 2 && C.stings === 2 && C.slings === 1 && C.eggs === 0, C);
  check('pause: sent', of('pause').length === 1 && of('pause')[0].lv === 2, of('pause'));
  const Q = of('quit');
  check('quit: the Stacks and the test play, with their time', Q.length === 2 && Q[0].lv === 2 && Q[0].active >= 1 && Q[1].lv === 3, Q);
  check('complete: the game finished once (not in test play)', of('complete').length === 1, of('complete'));
  check('nothing personal: only the game\'s own fields', rows.every(r => Object.keys(r).every(k => ['pid', 'v', 't', 'e', 'lv', 'st', 'touch', 'w', 'h', 'best', 'how', 'name', 'test', 'eggs',
    'secs', 'active', 'resets', 'restarts', 'stings', 'slings', 'x', 'y', 'tox', 'toy', 'why', 'i', 'pts', 'by', 'stone', 'from', 'ok', 'carrying'].includes(k))), [...new Set(rows.flatMap(Object.keys))]);
  await p.close();

  // straight on with no end card (the Garden into the Pool into the Homecoming): each logged cleared, the next "on";
  // a scripted move (TL('moved')) not a reset; the Homecoming, which plays itself, with no active time and no idling
  ({p, posts} = await page('?log'));
  await p.evaluate(() => {
    const run = n => { for(let i = 0; i < n; i++) update(); };
    const gd = LEVELS.findIndex(l => l.L === GD), st = LEVELS.findIndex(l => l.L === ST);
    run(2); beginLevel(gd); run(120);
    beginLevel(st); run(120);                                       // (the Garden's hand-off: advance() with no gameover)
    beginLevel(st + 1); run(5); TL('moved'); P.x += 400; run(5);   // the Homecoming; its wipe to the beach
    for(const k in K) K[k] = false; run(2400);                      // forty seconds, nothing pressed: watched, not idle
    gameover = true; win = true; overAt = frame; run(3); TELE.flush();
  });
  await p.waitForTimeout(300);
  const rows2 = posts.flatMap(x => x.ev || []), of2 = e => rows2.filter(r => r.e === e);
  const lv2 = of2('level'), cl2 = of2('clear');
  check('handed straight on: the Garden and the Pool logged cleared (their time), the Pool and the Homecoming "on"',
    lv2.length === 3 && lv2[1].how === 'on' && lv2[2].how === 'on' && cl2.length === 3 && cl2[0].lv === 10 && cl2[1].lv === 11 && cl2[2].lv === 12 && cl2[0].active >= 1, {lv2, cl2});
  check('a scripted move (the Homecoming\'s wipe): no reset', !of2('reset').length, of2('reset'));
  check('the Homecoming plays itself: no idle row, no active time in its clear', !of2('idle').length && cl2[2] && cl2[2].active === undefined && cl2[2].secs >= 0, {idle: of2('idle'), clear: cl2[2]});
  await p.close();

  // hidden mid-level (a phone locked): the path so far is sent with it, before the hidden row
  ({p, posts} = await page('?log'));
  await p.evaluate(() => {
    const run = n => { for(let i = 0; i < n; i++) update(); };
    run(2); beginLevel(1); run(600);                                // the Stacks, ten seconds: three points on the path
    navigator.sendBeacon = () => false;                             // (a beacon isn't caught by the stand-in: post it the ordinary way)
    Object.defineProperty(document, 'hidden', {configurable: true, get: () => true});
    document.dispatchEvent(new Event('visibilitychange', {bubbles: true}));   // (the real one bubbles up to window)
    document.dispatchEvent(new Event('visibilitychange', {bubbles: true}));   // (and again: some browsers report it twice)
  });
  await p.waitForTimeout(300);
  const rows3 = posts.flatMap(x => x.ev || []), hi = rows3.findIndex(r => r.e === 'hidden'), tr = rows3.findIndex(r => r.e === 'trail');
  check('hidden, reported twice: one hidden row', rows3.filter(r => r.e === 'hidden').length === 1, rows3.map(r => r.e));
  check('hidden mid-level: the path so far sent, before the hidden row', hi > 0 && tr >= 0 && tr < hi && rows3[tr].lv === 2 && rows3[tr].pts.split(';').length >= 2, rows3.map(r => r.e));
  await p.close();

  // the puzzles (game/kit.js), in the Spouts' first beat, with real key presses: the stone on the shore lifted, set in
  // its socket (it works: the spout blows); into the deep, gulped by the fish
  ({p, posts} = await page('?log'));
  await p.evaluate(() => {
    const run = (n, keys) => { for(let i = 0; i < n; i++){ for(const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); } };
    const at = (x, y, dir) => { P.x = x; P.y = y - P.h; P.vx = 0; P.vy = 0; P.grnd = true; P.dir = dir; };
    run(2); beginLevel(LEVELS.findIndex(l => l.L === SH3)); run(5);
    const s = sh3Stone(0); at(s.x + 4 - P.w / 2, s.y + 9, 1); run(2); run(1, ['ArrowDown']); run(2);   // lift it
    at(60, SH3_K[0].y, 1); run(2); run(1, ['ArrowDown']); run(2);                                     // put it down on the shore
    at(s.x + 4 - P.w / 2, s.y + 9, 1); run(2); run(1, ['ArrowDown']); run(2);                         // and up again
    at(SH3_K[0].x - 9 - P.w / 2, SH3_K[0].y, 1); run(2); run(1, ['ArrowDown']); run(2);                  // set it
    window._spout = SH3_SPOUTS[0].k;
    const F = SH3_FISH; at(F.x + F.w / 2, SH3_BED, -1); P.grnd = false; run(120);                       // in her water, by her
    F.mode = 'patrol'; F.cool = 0; F.t = 0; run(1);                                                     // (over it: hungry again)
    const s1 = sh3Stone(1); s1.held = true; P.carry = s1; at(F.x + F.w / 2, SH3_BED, -1); P.grnd = false; run(120);   // carrying the deep's stone
    TELE.flush();
  });
  await p.waitForTimeout(300);
  const rows4 = posts.flatMap(x => x.ev || []), of4 = e => rows4.filter(r => r.e === e);
  check('the puzzles: a stone lifted (which), put down on the ground, lifted again, set in a socket (which; it works), a gulp; a gulp carrying a stone',
    of4('lift').length === 2 && of4('lift')[0].stone === 0 && of4('lift')[0].from === undefined && of4('drop').length === 1 && of4('drop')[0].stone === 0
    && of4('gulp').some(g => !g.carrying) && of4('gulp').some(g => g.carrying === true)
    && of4('seat').length === 1 && of4('seat')[0].i === 0 && of4('seat')[0].stone === 0 && of4('seat')[0].ok === true && of4('gulp').length >= 1,
    {lift: of4('lift'), drop: of4('drop'), seat: of4('seat'), gulp: of4('gulp'), events: [...new Set(rows4.map(r => r.e))]});
  await b.close();
  console.log(JSON.stringify(errs));
})();
