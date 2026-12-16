// The stone kit's rules (game/kit.js), each on a station of the old test area (tests/fixtures/testarea.js, loaded
// into the page here: no longer part of the game), played with real key
// presses: carrying and sockets; taking a stone up a spout; one pipe; nothing is lost.
//   node tests/stones.js     Every line PASS; last line []. Screenshots tests/out/stones_*.png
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
  await p.addScriptTag({ path: path.join(__dirname, 'fixtures', 'testarea.js') });
  await p.evaluate(() => {
    window.go = (n, keys) => { for (let i = 0; i < n; i++) { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); } };
    window.at = (x, bot) => { P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; };
    window.fresh = () => { beginLevel(LEVELS.findIndex(l => l.L === TA)); go(3); };
    window.walkTo = (x, max = 900) => { for (let t = 0; t < max && Math.abs(P.x - x) > 1; t++) go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft']); go(3); };
    window.face = d => { go(1, [d > 0 ? 'ArrowRight' : 'ArrowLeft']); go(3); };
    window.down = () => { go(1, ['ArrowDown']); go(2); };
    window.feet = () => Math.round(P.y + P.h);
    window.ride = (max = 400) => { let t = 0; for (; t < max && P.grnd; t++) go(1, ['ArrowRight']); for (; t < max; t++) { go(1, ['ArrowRight']); if (P.grnd) break; } go(3); };
    window.S = i => TA_CARRY.stones[i];
  });
  const shot = async n => { await p.evaluate(() => { camX = Math.max(0, Math.min(WW - VW, P.x - 150)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - 110)); ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `stones_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 1 CARRY
  r = await p.evaluate(() => { fresh(); at(1630, 260); face(1); const before = P.h; down(); const lifted = P.carry === S(0), crouched = P.h < before;
    const x0 = P.x; go(30, ['ArrowRight']); const slow = (P.x - x0) / 30;
    walkTo(1726); face(1); down(); const seated = TA_SOCKETS[0].stone === S(0) && !P.carry; go(20); const blows = TA_SPOUTS[0].k > 0.9;
    ride(); return { lifted, crouched, slow: +slow.toFixed(2), seated, blows, on: [Math.round(P.x), feet()] }; });
  check('carry: Down beside a stone lifts it (no crouch); carrying he walks slower; Down by the socket seats it; its spout blows and carries him onto the ledge',
    r.lifted && !r.crouched && r.slow < 1 && r.seated && r.blows && r.on[1] === 150, r);
  r = await p.evaluate(() => { fresh(); at(1880, 150); go(2); S(1).x = 1882; S(1).y = 141; go(2); face(-1); down(); const has = !!P.carry;
    face(1); let chute = false; for (let t = 0; t < 160; t++) { go(1, ['ArrowRight']); if (P.chute) chute = true; if (P.grnd && P.x > 1902) break; }
    return { has, chute, landed: feet() }; });
  check('carry: carrying, Jelly can\'t open the chute: off the ledge he drops, unharmed', r.has && !r.chute && r.landed === 260, r);
  await p.evaluate(() => { fresh(); at(1716, 260); face(1); S(0).x = 1716 + 12; S(0).y = 251; go(2); down(); go(10); });
  await shot('carry');
  // on a touch screen Down is a toggle (one tap on, one off): by a stone, each tap is one lift or set-down, and the
  // toggle is let go at once (he never stays crouched); away from stones it crouches and stands as ever
  r = await p.evaluate(() => { fresh(); at(1630, 260); face(1); const tap = () => { setTouchCrouch(!touchCrouch); go(3); };
    tap(); const lifted = P.carry === S(0), off1 = !touchCrouch, tall = P.h === STAND_H;
    go(10, ['ArrowRight']); tap(); const set = !P.carry, off2 = !touchCrouch;
    at(1700, 260); go(3); tap(); const crouched = P.crouch; tap(); const stood = !P.crouch;
    return { lifted, off1, tall, set, off2, crouched, stood }; });
  check('touch: a tap of Down by a stone lifts it, another sets it down (the toggle let go each time); away from stones a tap crouches and the next stands',
    r.lifted && r.off1 && r.tall && r.set && r.off2 && r.crouched && r.stood, r);
  r = await p.evaluate(() => { fresh(); at(1630, 260); face(1); down(); const w0 = P.x; go(40, ['ArrowRight']); const carrying = (P.x - w0) / 40;
    down(); at(1630, 260); go(3); const x0 = P.x; go(40, ['ArrowRight']); const free = (P.x - x0) / 40; return { ratio: +(carrying / free).toFixed(2) }; });
  check('carry: he walks a tenth slower carrying (whatever the level\'s pace)', Math.abs(r.ratio - 0.9) < 0.02, r);
  // 2 UP WITH IT: one stone in the first socket, the other carried up the spout, into the step's socket, up again
  r = await p.evaluate(() => { fresh(); at(1912, 260); face(1); down(); walkTo(2004); face(1); down(); const one = TA_SOCKETS[1].stone === S(1);
    walkTo(1942); face(1); down(); const has = P.carry === S(2); walkTo(2010); ride(); const step = [Math.round(P.x), feet(), P.carry === S(2)];
    walkTo(2066); face(1); down(); const two = TA_SOCKETS[2].stone === S(2); go(20); ride(); return { one, has, step, two, top: [Math.round(P.x), feet()] }; });
  check('up with it: a stone in the first socket; the other carried up its spout to the step, into the step\'s socket; up onto the high ledge',
    r.one && r.has && r.step[1] === 170 && r.step[2] && r.two && r.top[1] === 60, r);
  r = await p.evaluate(() => { fresh(); at(1912, 260); face(1); down(); walkTo(2004); face(1); down(); walkTo(1942); face(1); down();
    walkTo(2022); face(1); down(); go(160); return { stone: [Math.round(S(2).x), Math.round(S(2).y + 9)] }; });
  check('up with it: a stone dropped into a blowing spout rides it up and is tipped off onto the step', r.stone[1] === 170 && r.stone[0] > 2058, r);
  await shot('up');
  // 3 ONE PIPE
  r = await p.evaluate(() => { fresh(); at(2280, 260); face(-1); down(); walkTo(2386); face(1); down(); go(20); const first = socketOn(TA_CARRY, TA_SOCKETS[4]);
    walkTo(2250); face(1); down(); walkTo(2274); face(1); down(); go(20); const both = !!(TA_SOCKETS[3].stone && TA_SOCKETS[4].stone);
    const sput = socketSputters(TA_CARRY, TA_SOCKETS[4]), dead = TA_SPOUTS[3].k < 0.1 && TA_SPOUTS[4].k < 0.1, sulk = TA_WATCHER.react && TA_WATCHER.react.kind;
    walkTo(2276); face(1); down(); go(30); const fixed = socketOn(TA_CARRY, TA_SOCKETS[4]) && TA_SPOUTS[4].k > 0.9, yes = TA_WATCHER.react.kind;
    walkTo(2402); ride(); return { first, both, sput, dead, sulk, fixed, yes, top: feet() }; });
  check('one pipe: a stone in the far socket works its spout; stones in both and both sputter (the watcher turns away); lift one out and the other blows; up onto the ledge',
    r.first && r.both && r.sput && r.dead && r.sulk === 'no' && r.fixed && r.top === 120, r);
  await p.evaluate(() => { fresh(); at(2280, 260); face(-1); down(); walkTo(2386); face(1); down(); walkTo(2250); face(1); down(); walkTo(2274); face(1); down(); go(24); });
  await shot('pipe');
  // 4 NOTHING IS LOST
  r = await p.evaluate(() => { fresh(); at(2610, 260); face(1); down(); walkTo(2647); face(1); down(); let washed = false;
    for (let t = 0; t < 200; t++) { go(1); if (S(5).wash) washed = true; } return { washed, home: [Math.round(S(5).x + 4), Math.round(S(5).y + 9)] }; });
  check('nothing is lost: a stone dropped down the crack (he can\'t follow) is washed back home', r.washed && r.home[0] === 2630 && r.home[1] === 260, r);
  r = await p.evaluate(() => { fresh(); at(2700, 260); go(2); walkTo(2860, 300); return { won: win }; });
  check('the way on, at the end', r.won, r);
  // 5 HOW THEY READ (on a phone): her glyph always lit, even in the grotto's dark; an empty socket shows where a stone goes
  r = await p.evaluate(() => {
    const px = (wx, wy) => { const d = c.getContext('2d').getImageData(Math.round((wx - camX) * 3 + 1), Math.round((wy - camY) * 3 + 1), 1, 1).data; return [d[0], d[1], d[2]]; };
    const teal = q => q[1] > q[0] + 50 && q[2] > q[0] + 30 && q[1] > 120;
    const view = (x, y) => { camX = Math.max(0, Math.min(WW - VW, x - 160)); camY = Math.max(0, Math.min(CAM_MAXY, y - 120)); ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); };
    beginLevel(LEVELS.findIndex(l => l.L === SH4)); go(1); VIS.spots.forEach(q => q.seen = true); LEVEL.open = null;
    const st = SH4_CARRY.stones[0], k = SH4_K[0]; at(st.x - 40, SH4_F); go(20);
    view(st.x, st.y); const glyph = px(st.x + 3, st.y + 4);
    at(k.x - 40, SH4_F); go(20); view(k.x, k.y); const ghost = [[-4, -6], [2, -6], [-2, -9], [0, -9]].map(([dx, dy]) => px(k.x + dx, k.y + dy)).filter(teal).length + [px(k.x - 8, k.y - 6), px(k.x + 6, k.y - 6)].filter(teal).length;
    carrySeat(SH4_CARRY, st, k); go(2); view(k.x, k.y); const seated = px(st.x + 3, st.y + 4);
    return { glyph, ghost, seated }; });
  check('how they read: in the grotto\'s dark her glyph on a stone is lit teal; an empty socket\'s posts and the outline of a stone over it are lit; seated, the glyph is brightest', (r.glyph[1] > r.glyph[0] + 50 && r.glyph[1] > 120) && r.ghost >= 4 && r.seated[0] > 150 && r.seated[1] > 200 && r.seated[1] > r.glyph[1], r);
  await p.evaluate(() => { camX = Math.max(0, SH4_K[0].x - 160); ctx.setTransform(3, 0, 0, 3, 0, 0); draw(); }); await p.screenshot({ path: path.join(OUT, 'stones_read.png') });
  console.log(errs); await b.close();
})();
