// The Reef, level 2: THE CORAL (game/reef2.js, its look in game/reef2-art.js), played with real key presses:
// the wake in the dark (theirs, not the player's: no music, the drips; her glow grey for a beat, then out; the orange,
// becoming the coral); he walks to it himself in the black, she comes round and takes it; her door and the music;
// the stair; the block in the passage (the lean, the old voice as he first leans in, it gives); off the lip, the
// room; the blocks as steps (and what can't be done: pulling, pushing with the stone, the shelf's block lost); the
// egg; the stone to the pad (the camera goes to the door as it opens); the glide to the door's ledge; the crown;
// the crown, the way back sealing; the mural; the watchers along the ridge to the cliff top; the leap, the dive, the
// sea; the end.
//   node tests/coral.js     Every line PASS; last line []. Screenshots tests/out/coral_*.png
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
    window.at = (x, bot) => { if (P.crouch) setCrouch(false); P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.carry = null; };
    // fresh: the level from its start; skip: past the wake and the take, her door open (the music on)
    window.fresh = (o = {}) => { localStorage.clear(); beginLevel(LEVELS.findIndex(l => l.L === R2)); go(1);
      if (o.skip) { const L = LEVEL; L.wake = null; L.take = null; L.coralGot = true; JELLY.dim = 0; JELLY.grey = false;
        R2_DOOR.reach = 1; R2_DOOR.open = 99; R2_DOOR.h = 0; GUIDE.hinted = 99; } };
    window.feet = () => Math.round(P.y + P.h);
    window.walk = (dir, until, max = 900) => { const k = dir > 0 ? 'ArrowRight' : 'ArrowLeft'; for (let t = 0; t < max && !until(); t++) go(1, [k]); return until(); };
    window.held = () => levelPlay().hold && levelPlay().hold();
  });
  const { R2_C, R2_D, R2_L1, R2_L2, R2_E, R2_LEAP } = await p.evaluate(() => ({ R2_C, R2_D, R2_L1, R2_L2, R2_E, R2_LEAP }));   // (the shapes, for the checks)
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `coral_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 1 THE WAKE: theirs. Out of the puddle on hands and knees; the keys do nothing; no music (the coral's song
  //   silent), the drips; her glow, grey for a beat, then out; the black; the orange, then the coral
  r = await p.evaluate(() => { fresh(); const T = R2_WAKE, s = {};
    go(T.crawl - 2, ['ArrowLeft', 'Space']); s.still = Math.round(P.x); s.music = SND.coralOn;
    go(T.out - T.crawl); s.out = Math.round(P.x) > R2_POOL.x1; s.crouch = P.crouch;
    go(T.grey + 10 - frame); s.grey = JELLY.grey;
    go(T.black + 10 - frame); s.dim = JELLY.dim; s.greyAfter = JELLY.grey;
    go(T.coral + 10 - frame); s.coral = r2CoralLight(LEVEL) === 1;
    go(T.free + 2 - frame); s.free = !held(); s.stand = !P.crouch;
    return s; });
  check('the wake: in the puddle the keys do nothing; they crawl out of it; her glow grey for a beat, then out (black); the orange becomes the coral; then his to walk, standing',
    r.still === 24 && !r.music && r.out && r.crouch && r.grey && r.dim === 1 && !r.greyAfter && r.coral && r.free && r.stand, r);
  await p.evaluate(() => { fresh(); go(R2_WAKE.grey + 8); }); await shot('grey');
  await p.evaluate(() => { go(R2_WAKE.coral + 30 - frame); }); await shot('coral');

  // 2 THE TAKE: he walks to the coral himself in the black; there she comes round, reaches, flares, packs it
  r = await p.evaluate(() => { fresh(); go(R2_WAKE.free + 2); const s = {};
    s.walked = walk(1, () => !!LEVEL.take, 600); s.x = Math.round(P.x + 5 - R2_CORAL.x); s.darkThen = JELLY.dim;
    go(R2_TAKE.flare[0] + 2); s.thrill = JELLY.thrill > 0;
    go(R2_TAKE.end); s.got = LEVEL.coralGot; s.lit = JELLY.dim === 0; s.free = !held();
    return s; });
  check('the take: walking to the coral in the dark, he stops by it; she comes round (from dark), reaches, shivers with it; in his pack, his again',
    r.walked && Math.abs(r.x) < 40 && r.darkThen === 1 && r.thrill && r.got && r.lit && r.free, r);

  // 3 HER DOOR: shut till the coral's his; then she opens it as he comes to it; the coral's song starts with it
  r = await p.evaluate(() => { fresh({skip: true}); R2_DOOR.reach = 0; R2_DOOR.open = 0; R2_DOOR.h = R2_DOOR.h0; LEVEL.coralGot = false; R2_DOOR.near = -999;
    at(R2_DOOR.x - 14, R2_A.floor); go(60, ['ArrowRight']); const before = {reach: R2_DOOR.reach, x: Math.round(P.x)};
    LEVEL.coralGot = true; at(R2_DOOR.x - 60, R2_A.floor); walk(1, () => R2_DOOR.reach > 0, 200); const C0 = SND.coralOn;
    go(120); return {before, open: R2_DOOR.h === 0, music: SND.coralOn, musicBefore: C0, through: walk(1, () => P.x > R2_STAIR.x0 + 20, 200)}; });
  check('her door: shut before the coral (no reach); after, she opens it as he comes; the coral\'s song only from then; he walks through', r.before.reach === 0 && r.open && r.music && !r.musicBefore && r.through, r);

  // 4 THE STAIR: run up it (no jumping), grey daylight through its cracks; into the passage
  r = await p.evaluate(() => { fresh({skip: true}); at(R2_STAIR.x0 - 10, R2_A.floor); const ok = walk(1, () => P.x > R2_C.x0 + 4, 700);
    return {ok, feet: feet(), frames: frame}; });
  check('the stair: walked up from the bottom to the passage with no jump', r.ok && r.feet === R2_C.floor, r);
  await p.evaluate(() => { fresh({skip: true}); at(470, r2StairY(480)); go(30, ['ArrowRight']); }); await shot('stair');

  // 5 THE BLOCK IN THE PASSAGE: he walks into it; leans (half a beat); the old voice as he first leans in, before it
  //   moves; it gives, slower than he walks; let go and it stops; he can't pull it; with the stone in his hands, no
  r = await p.evaluate(() => { fresh({skip: true}); at(R2_C.x0 + 4, R2_C.floor); const s = {}, x0 = R2_K0.x;
    walk(1, () => P.pushing > 0, 300); s.voiceAtLean = !!LEVEL.voice; s.movedAtLean = R2_K0.x !== x0;
    let t = 0; while (R2_K0.x === x0 && t < 100) { go(1, ['ArrowRight']); t++; } s.leanFrames = t;
    s.pose = P.pose || ''; const a = R2_K0.x; go(60, ['ArrowRight']); s.speed = +((R2_K0.x - a) / 60).toFixed(2);
    const c = R2_K0.x; go(30); s.stops = R2_K0.x === c;
    go(30, ['ArrowLeft']); s.noPull = R2_K0.x === c;
    s.voice = R2_VOICE.text; return s; });
  check('the passage\'s block: he leans in, and the old voice comes as he first leans (before it gives); half a beat, then it slides slower than he walks; let go, it stops; walking away it stays (no pulling)',
    r.voiceAtLean && !r.movedAtLean && r.leanFrames >= 28 && r.leanFrames < 40 && r.speed > 0.4 && r.speed < 0.8 && r.stops && r.noPull && r.voice === 'HAVE YOU GOT THE STRENGTH?', r);
  await p.evaluate(() => { fresh({skip: true}); at(R2_K0.x - 10, R2_C.floor); go(40, ['ArrowRight']); }); await shot('voice');
  r = await p.evaluate(() => { fresh({skip: true}); at(R2_K0.x - 10, R2_C.floor); go(120, ['ArrowRight']); const v1 = LEVEL.voice && LEVEL.voice.t;
    go(40); at(R2_K0.x - 10, R2_C.floor); go(10, ['ArrowRight']); return {once: LEVEL.voice && LEVEL.voice.t > v1, len: R2_VOICE.len}; });
  check('the old voice: once (leaning in again doesn\'t start it over)', r.once, r);

  // 6 THE LIFT: pushed to the lip's end, the passage's block tips off onto the makers' lift, resting on the room's
  //   floor; it hums, waits, and rises with it to the lip; pushed on, off its far edge it falls to the first shelf's
  //   foot; the lift, empty, goes down again (him on it) and stays
  r = await p.evaluate(() => { fresh({skip: true}); at(R2_K0.x - 10, R2_C.floor); const s = {}, F = R2_LIFT, T = R2_LIFT_T;
    walk(1, () => R2_K0.fall || R2_K0.y > R2_C.floor, 900); go(30); s.onLift = r2OnLift(R2_K0) && F.y === F.lo;
    go(T.hum - 10); s.waits = F.y === F.lo; go(120); s.up = F.y === F.hi && R2_K0.y + R2_K0.h === R2_C.floor;
    s.pushed = walk(1, () => R2_K0.fall, 400); go(60); s.foot = R2_K0.y + R2_K0.h === R2_D.floor && R2_K0.x + R2_K0.w >= R2_L1.x0 - 4;
    go(T.empty + 120); s.rode = F.y === F.lo && feet() === R2_D.floor && LEVEL.lift.m === 'low';
    go(200); s.stays = F.y === F.lo; return s; });
  check('the lift: the passage\'s block tips off the lip onto the lift on the room\'s floor; it hums, and rises with it to the lip; pushed on, it falls off its far edge to the first shelf\'s foot; the lift, empty, takes him down and stays',
    r.onLift && r.waits && r.up && r.pushed && r.foot && r.rode && r.stays, r);
  await shot('room');

  // 7 THE STACK: one block isn't enough for the first shelf; the room's block pushed onto the lift (it stops against
  //   the first); he on it with it, it rises; pushed off the edge it lands on the first, two high; up them to the
  //   shelf. Then the shelf's block to the second's foot, up; the top shelf; the egg. The other order too
  const helpers = () => {
    window.climb = () => {            // from the room's floor up the stack onto the first shelf
      walk(-1, () => P.x < R2_L1.x0 - 60, 200); go(10);
      walk(1, () => P.x + P.w > R2_L1.x0 - 24, 100); go(1, ['ArrowRight', 'Space']); go(30, ['ArrowRight']); const on = feet();
      go(1, ['ArrowRight', 'Space']); go(40, ['ArrowRight']); return {on, l1: feet()}; };
    window.toFoot = () => { R2_K0.x = R2_L1.x0 - 20; R2_K0.y = R2_D.floor - 20; };
  };
  await p.evaluate(helpers);
  r = await p.evaluate(() => { fresh({skip: true}); toFoot(); at(R2_K0.x - 40, R2_D.floor); const s = {}, F = R2_LIFT;
    walk(-1, () => P.x < R2_L1.x0 - 50, 200); go(10); walk(1, () => P.x + P.w > R2_K0.x - 4, 100);       // one high: not enough
    go(1, ['ArrowRight', 'Space']); go(30, ['ArrowRight']); s.onOne = feet(); go(1, ['ArrowRight', 'Space']); go(40, ['ArrowRight']); s.short = feet() !== R2_L1.top;
    walk(-1, () => feet() === R2_D.floor, 100); go(20);
    at(R2_K2.x - 12, R2_D.floor); s.k2 = walk(1, () => R2_K2.x + R2_K2.w >= R2_K0.x - 0.5, 300);       // the room's onto the lift
    let held = 0; for (let t = 0; t < 60; t++){ go(1, ['ArrowRight']); if (F.y === F.lo) held++; } s.held = held;   // (leaning on it: it waits)
    go(200); s.rode = F.y === F.hi && feet() === R2_C.floor;
    s.pushed = walk(1, () => R2_K2.fall || R2_K2.y + R2_K2.h > R2_C.floor + 2, 400); go(60); s.stacked = r2Stacked();
    go(300); walk(1, () => feet() === R2_D.floor && P.grnd, 300); Object.assign(s, climb());
    s.pushed1 = walk(1, () => R2_K1.x + R2_K1.w >= R2_L2.x0 - 1, 600);
    walk(-1, () => P.x < R2_K1.x - 22, 100); go(10);
    walk(1, () => P.x + P.w > R2_K1.x - 2, 100); go(1, ['ArrowRight', 'Space']); go(30, ['ArrowRight']); s.onK1 = feet();
    go(1, ['ArrowRight', 'Space']); go(40, ['ArrowRight']); s.l2 = feet();
    walk(1, () => P.x + P.w > R2_E.x0 - 2, 100); go(1, ['ArrowRight', 'Space']); go(40, ['ArrowRight']); s.e = feet();
    const n0 = R2.eggs.list.filter(e => e.got).length; walk(1, () => P.x > R2_NOOK.x1 - 20, 300); go(1, ['ArrowDown']);
    for (let t = 0; t < 200 && !R2.eggs.list[0].got; t++) go(1, ['ArrowRight', 'ArrowDown']);
    s.egg = R2.eggs.list[0].got && n0 === 0; return s; });
  check('the stack: one block isn\'t enough for the first shelf; the room\'s block onto the lift (it waits while he leans), he rides up with it; pushed off, it lands on the first, two high; up them to the shelf; the shelf\'s block to the second\'s foot, up; the top shelf; the egg',
    r.onOne === R2_D.floor - 20 && r.short && r.k2 && r.held === 60 && r.rode && r.pushed && r.stacked && r.on === R2_D.floor - 40 && r.l1 === R2_L1.top
      && r.pushed1 && r.onK1 === R2_L1.top - 20 && r.l2 === R2_L2.top && r.e === R2_E.top && r.egg, r);
  await shot('top');
  r = await p.evaluate(() => { fresh({skip: true}); const s = {}, F = R2_LIFT;
    at(R2_K0.x - 10, R2_C.floor); walk(1, () => R2_K0.fall || R2_K0.y > R2_C.floor, 900); go(40);   // the passage's onto the lift; down after it
    walk(1, () => P.grnd && feet() >= R2_D.floor - 20, 100); go(250); s.up = F.y === F.hi;
    at(R2_K2.x - 12, R2_D.floor); s.k2 = walk(1, () => R2_K2.x + R2_K2.w >= R2_L1.x0 - 2, 300);          // the room's under it, to the foot
    walk(-1, () => P.x < F.x - 16, 200); for (let t = 0; t < 600 && F.y !== F.lo; t++) go(1);              // the lift comes down with the first
    s.down = F.y === F.lo && r2OnLift(R2_K0); s.k0 = walk(1, () => R2_K0.x + R2_K0.w >= R2_K2.x - 0.5, 200);   // pushed on to the other
    go(220); s.rode = F.y === F.hi && feet() === R2_C.floor;
    s.pushed = walk(1, () => R2_K0.fall || R2_K0.y + R2_K0.h > R2_C.floor + 2, 300); go(60); s.stacked = r2Stacked(); return s; });
  check('the other order: the passage\'s rides up; the room\'s pushed under it to the foot; the lift brings the first down, he pushes it along to the other and rides up with it; off, two high',
    r.up && r.k2 && r.down && r.k0 && r.rode && r.pushed && r.stacked, r);

  // 8 WHAT CAN'T BE DONE: the shelf's block pushed off its west edge comes back home; up top, a block on the lift
  //   won't be pushed west into the passage (its stop); riding on a block on it he isn't crushed under the door's
  //   ledge (it waits); the lip's low roof: no jump from it (or the lift) to the first shelf; one against the room's
  //   west wall rises under the lip; nothing pushed with the stone in his hands; a block on the pad keeps the stone out
  r = await p.evaluate(() => { fresh({skip: true}); const s = {}, F = R2_LIFT;
    R2_K1.x = R2_L1.x0 + 2; at(R2_K1.x + R2_K1.w + 4, R2_L1.top); go(200, ['ArrowLeft']); go(200); s.k1Home = R2_K1.x === R2_K1.start.x && R2_K1.y === R2_K1.start.y;
    fresh({skip: true}); F.y = F.hi; LEVEL.lift.m = 'high'; R2_K2.x = F.x + 12; R2_K2.y = F.hi - 20; at(F.x + F.w - 10, F.hi); go(2);
    const x2 = R2_K2.x; go(80, ['ArrowLeft']); s.stop = R2_K2.x === x2;
    fresh({skip: true}); R2_K2.x = F.x - 6; at(R2_K2.x - 12, R2_D.floor); go(200); s.overhang = F.y === F.lo;   // half on, over the lip's side: it doesn't go
    walk(1, () => R2_K2.x >= F.x, 100); let mid = 0; for (let t = 0; t < 900; t++){ go(1); if (F.y !== F.lo && F.y !== F.hi && LEVEL.lift.m !== 'up' && LEVEL.lift.m !== 'down') mid++; } s.neverStuck = mid === 0;
    fresh({skip: true}); F.y = F.lo; LEVEL.lift.m = 'up'; R2_K2.x = F.x - 6; R2_K2.y = F.y - 20; go(300); s.backDown = F.y === F.lo;   // (forced up with it so: back down)
    fresh({skip: true}); R2_K2.x = F.x + 4; at(R2_K2.x + 4, R2_K2.y); go(300); s.noCrush = P.y >= R2_DL.top + R2_DL.h - 0.5 && R2_K2.y + R2_K2.h === F.y && F.y > F.hi;
    fresh({skip: true}); toFoot(); R2_K0.x = R2_L2.x0; R2_K0.y = R2_L1.top - 20; F.y = F.hi; LEVEL.lift.m = 'high'; LEVEL.lift.frozen = true; at(R2_C.x0 + 70, R2_C.floor); let best = 999;
    for (let t = 0; t < 200; t++){ go(1, P.x + P.w > F.x + F.w - 2 && P.grnd ? ['ArrowRight', 'Space'] : ['ArrowRight']); best = Math.min(best, feet()); if (feet() === R2_L1.top && P.x > R2_L1.x0 - 6) s.made = true; if (feet() > R2_D.floor - 2) break; }
    s.lipRoof = !s.made && best > R2_L1.top;
    fresh({skip: true}); R2_K2.x = R2_L1.x0 - 20; R2_K0.x = R2_D.x0 + 20; R2_K0.y = R2_D.floor - 20; at(R2_K0.x + 24, R2_D.floor); walk(-1, () => R2_K0.sink > 0, 300); at(R2_L1.x0 - 12, R2_D.floor); go(150);
    s.wall = R2_K0.x === R2_RISE.x && R2_K0.y === R2_RISE.y && R2_K0.y + R2_K0.h === R2_D.floor;
    fresh({skip: true}); R2_K2.x = R2_L1.x0 - 40; at(R2_K2.x - 20, R2_D.floor); P.carry = R2_CARRY.stones[0]; R2_CARRY.stones[0].held = true;
    const x0 = R2_K2.x; go(120, ['ArrowRight']); s.noCarryPush = R2_K2.x === x0;
    fresh({skip: true}); R2_K2.x = R2_PAD.x - 10; go(2); s.padHidden = R2_CARRY.sockets.length === 0;
    return s; });
  check('what can\'t be done: the shelf\'s block pushed off its west edge comes back home; up top a block on the lift won\'t go west (its stop); a block half on it over the lip\'s side doesn\'t send it up, and it never sticks half way; on a block on it he isn\'t crushed (it waits); from the lip or the lift (the low roof) no jump reaches the first shelf; one against the room\'s west wall rises on its floor; no pushing with the stone; the pad under a block takes no stone',
    r.k1Home && r.stop && r.overhang && r.neverStuck && r.backDown && r.noCrush && r.lipRoof && r.wall && r.noCarryPush && r.padHidden, r);

  // 9 THE STONE AND THE PAD: the stone from the top shelf (lifting it holds nothing: no glance, the stones are known by
  //   now) carried down to the pad; it seats (no spout); the camera goes to the upper door as it opens, holds, comes back; his again
  r = await p.evaluate(() => { fresh({skip: true}); const s = {}, S = R2_CARRY.stones[0];
    at(S.x - 1, R2_E.top); go(1); go(1, ['ArrowDown']); s.lifted = P.carry === S; go(1); s.noGlance = !held(); const px = P.x; go(10, ['ArrowLeft']); s.walks = P.x < px - 3;
    R2_K2.x = R2_L1.x0 - 20; at(R2_PAD.x + 30, R2_D.floor); P.carry = S; go(2); walk(-1, () => Math.abs(P.x + 5 - R2_PAD.x) < 6, 200); go(1, ['ArrowDown']); go(4);
    s.seated = !!LEVEL.trip; let cam = 0; const cx0 = camX;
    for (let t = 0; t < R2_TRIP.back + 10; t++){ go(1); if (t === 30) s.chanMid = LEVEL.chan > 0.4 && LEVEL.chan < 0.8; if (Math.abs(camX + VW / 2 - R2_UPDOOR.x) < 60 && camY < R2_D.floor - VH * 0.6) cam++; }
    s.cam = cam; s.chan = LEVEL.chan; s.open = R2_UPDOOR.h === 0 || R2_UPDOOR.reach >= 1; go(80); s.open2 = R2_UPDOOR.h === 0; s.free = !held(); return s; });
  check('the stone and the pad: lifted on the top shelf, nothing holds him (no glance); set on the pad it seats; the light runs up the channel to the upper door, the camera with it, and it opens; a beat; back; his again',
    r.lifted && r.noGlance && r.walks && r.chanMid && r.chan === 1 && r.seated && r.cam > 40 && r.open2 && r.free, r);

  // 9b HIS STEPS: the stone tap, soft, with an echo in the big rooms (none outside); the engine's scuff softened
  r = await p.evaluate(() => { const heard = []; const o = SND.sfx; SND.sfx = (n, r, pan, v, wet) => heard.push({n, v: +(v || 1).toFixed(2), wet: +(wet || 0).toFixed(2), f: frame});
    const run = (x, bot, k) => { heard.length = 0; at(x, bot); go(70, [k]); go(30); return heard.filter(h => h.n === 'stone' || h.n === 'step'); };
    fresh({skip: true}); R2_K2.x = R2_L1.x0 - 20; const room = run(R2_L1.x0 - 34, R2_D.floor, 'ArrowLeft'); LEVEL.upOpen = true; LEVEL.sealed = true; const out = run(290, R2_TOP.ground, 'ArrowRight'); SND.sfx = o;
    const st = room.filter(h => h.n === 'stone'), echoes = st.filter(h => h.wet === 1), scuff = room.find(h => h.n === 'step');
    return {taps: st.length - echoes.length, echoes: echoes.length, wet: st[0] && st[0].wet, scuff: scuff && scuff.v, outEchoes: out.filter(h => h.n === 'stone' && h.wet === 1).length, outTaps: out.filter(h => h.n === 'stone').length}; });
  check('his steps: the stone tap (as in his other levels), soft; in the puzzle room in its reverb with an echo each; outside, no echo; the scuff softened',
    r.taps > 5 && r.echoes === r.taps && r.wet > 0.5 && r.scuff < 0.5 && r.outTaps > 5 && r.outEchoes === 0, r);

  await p.evaluate(() => { fresh({skip: true}); R2_K0.x = R2_L1.x0 - 20; R2_K0.y = R2_D.floor - 20; R2_K2.x = R2_L1.x0 - 20; R2_K2.y = R2_D.floor - 40; at(R2_L1.x0 + 4, R2_L1.top); go(2, ['ArrowLeft']); go(20); }); await shot('ledge');
  await p.evaluate(() => { fresh({skip: true}); R2_K2.x = R2_L1.x0 - 20; at(R2_PAD.x + 30, R2_D.floor); P.carry = R2_CARRY.stones[0]; R2_CARRY.stones[0].held = true; go(2);
    walk(-1, () => Math.abs(P.x + 5 - R2_PAD.x) < 6, 200); go(1, ['ArrowDown']); go(R2_TRIP.to - 22); }); await shot('trip');

  // 10 THE GLIDE: from the top shelf's west edge, her chute carries him to the door's ledge; on through, the upper
  //    passage, the ramp, out onto the crown in the daylight
  r = await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; R2_UPDOOR.reach = 1; R2_UPDOOR.h = 0; const s = {};
    at(R2_E.x0 + 4, R2_E.top); walk(-1, () => P.chute, 200); s.chute = P.chute; walk(-1, () => P.grnd, 400); s.ledge = feet() === R2_DL.top && P.x < R2_DL.x1;
    s.up = walk(-1, () => P.x < R2_RAMP.x1 - 10, 400); s.crown = walk(-1, () => feet() === R2_TOP.ground && P.x < R2_TOP.edge - 10, 600); return s; });
  check('the glide: off the top shelf\'s west edge her chute opens and carries him to the door\'s ledge; through, up the ramp, out onto the crown', r.chute && r.ledge && r.up && r.crown, r);
  await shot('crown');

  // 11 THE SEAL: out on the crown, he turns at the sound; a slab rises in the ramp's mouth behind him and the way back
  //    down is gone (solid: walking back east he stops at it)
  r = await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; R2_UPDOOR.h = 0; const s = {};
    at(R2_RAMP.x1 - 20, r2RampY(R2_RAMP.x1 - 20)); s.out = walk(-1, () => !!LEVEL.seal, 600); s.inMouth = P.x + P.w > R2_TOP.x1 - 15;
    let held = 0, turned = false; for (let t = 0; t < 200 && LEVEL.seal; t++){ const x = P.x; go(1, ['ArrowLeft']); if (P.x === x) held++; if (P.dir > 0) turned = true; }
    s.held = held; s.turned = turned; s.sealed = LEVEL.sealed && R2_SEAL.h === R2_SEAL.bot - R2_SEAL.top;
    walk(1, () => false, 120); s.stopped = Math.round(P.x + P.w) <= R2_SEAL.x + 1; return s; });
  check('the seal: out on the crown he turns at the sound; the slab rises in the ramp\'s mouth behind him; the way down is gone (he stops at it)',
    r.out && !r.inMouth && r.held > 80 && r.turned && r.sealed && r.stopped, r);
  await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; at(R2_TOP.x1 - 30, R2_TOP.ground); go(R2_SEAL_T.thud - 4); }); await shot('seal');

  // 12 THE MURAL: he walks to it; she lights the coral on it (found, kept), the ping, the Deep Run's hint flashes and
  //    goes dark; then the watchers swoop in over him from the west and on east, to the ridge's first rock
  r = await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; LEVEL.sealed = true; at(R2_MURAL.x0 + 80, R2_TOP.ground); const s = {};
    s.conchBefore = !muralFound(0) && muralLit(0, R2_MURAL_END.before);   // a save without the conch (test play): lit all the same
    s.started = walk(-1, () => !!LEVEL.mural, 300);
    s.conchDuring = [0, R2_END.lit, R2_END.kelp + 40].every(t => muralEndCol(t, R2_MURAL_END)(0, 0) === MURAL_INGR[0][0]);
    go(R2_END.lit + 2); s.found = muralFound(1);
    let ping = false; for (let t = 0; t < 600 && LEVEL.mural; t++){ go(1); if (LEVEL.ping > 0) ping = true; } s.ping = ping;
    const F = LEVEL.flock; s.flock = !!F && F.birds.length; s.fromWest = F && F.birds.every(b => b.x < camX);
    let over = 0; for (let t = 0; t < 320; t++){ go(1); if (F.birds.some(b => Math.abs(b.x - P.x) < 40 && b.y < P.y)) over++; }
    s.over = over; s.perched = F.birds.every(b => b.sit && Math.abs(b.x - R2_PERCH[0]) < 30); s.free = !held(); s.kept = JSON.stringify(localStorage).includes('reef'); return s; });
  check('the mural: the conch lit on it already (the Shallows done, whatever the save says); she lights the coral on it (found), the ping; then the watchers swoop in from the west, over him, on east to the ridge\'s first rock; his again',
    r.conchBefore && r.conchDuring && r.started && r.found && r.ping && r.flock === 7 && r.fromWest && r.over > 5 && r.perched && r.free, r);
  await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; LEVEL.sealed = true; at(R2_MURAL.x0 + 30, R2_TOP.ground); walk(-1, () => !!LEVEL.mural, 300); camX = Math.max(0, P.x - VW / 2); camY = R2_TOP.ground - VH * 0.6; go(R2_END.lit + 20); }); await shot('mural');
  await p.evaluate(() => { for (let t = 0; t < 600 && LEVEL.mural; t++) go(1); go(50); }); await shot('watchers');

  // 13 THE RIDGE: the birds wait on its rocks, a hop further east each time he comes near, never more than a hop
  //    ahead; he climbs its steps (his jumps) to the cliff top. Off its edge too soon (no birds yet), he's back on top
  const ridge = () => p.evaluate(() => { const s = {ks: []};
    for (let t = 0; t < 2400 && !LEVEL.leap; t++){ const up = r2RidgeY(P.x + P.w + 6) < P.y + P.h - 2;
      go(1, up && P.grnd ? ['ArrowRight', 'Space'] : ['ArrowRight']); if (LEVEL.flock && s.ks[s.ks.length - 1] !== LEVEL.flock.k) s.ks.push(LEVEL.flock.k);
      if (LEVEL.flock && LEVEL.flock.birds.some(b => b.sit && b.x > R2_PERCH[LEVEL.flock.k] + 40)) s.ahead = true; }
    s.leap = !!LEVEL.leap; s.top = feet() === r2RidgeY(P.x + 5) && P.x + 5 > R2_CLIFF.x - 70; return s; });
  await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; LEVEL.sealed = true; LEVEL.muralDone = true; at(380, R2_TOP.ground); r2FlockStart(LEVEL); go(150); });
  r = await ridge();
  check('the ridge: the birds wait on its rocks, a hop on each time he comes near (every rock, in turn, never further); he climbs its steps to the cliff top, and the leap begins there',
    JSON.stringify(r.ks) === '[0,1,2,3,4]' && !r.ahead && r.leap && r.top, r);
  r = await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; LEVEL.sealed = true; at(R2_CLIFF.x - 30, R2_CLIFF.top); walk(1, () => P.y > R2.h - 50, 900);
    for (let t = 0; t < 900 && P.y + P.h > R2_CLIFF.top + 2; t++) go(1); return {back: feet() === R2_CLIFF.top && P.x < R2_CLIFF.x, leap: !!LEVEL.leap}; });
  check('off the cliff too soon (before the mural): back on its top, no leap', r.back && !r.leap, r);

  // 14 THE LEAP: at the cliff top the birds dive off it first, one by one; Jelly peels off his pack, loops his head, out
  //    over the drop (held), and waits, beckoning (his again; no chute: she's off him). He jumps (his): she swoops to him
  //    and wraps round his helmet, no chute; over the top of his jump he tips head down; the drop, the cliff run past,
  //    the sea up to meet his head and the horizon; in (the splash, the birds in first); under, his line held, her light
  //    round his head steady teal, bubbles after him; black, her light last; the level won
  await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; LEVEL.sealed = true; LEVEL.muralDone = true; at(R2_PERCH[4] - 36, r2RidgeY(R2_PERCH[4] - 36)); r2FlockStart(LEVEL); LEVEL.flock.k = 4;
    LEVEL.flock.birds.forEach((b, i) => { const q = r2PerchAt(4, i); b.x = q.x; b.y = q.y; b.go = false; b.sit = true; }); go(2); });
  r = await p.evaluate(() => { const s = {}; walk(1, () => !!LEVEL.leap, 200); s.away = JELLY.away; s.hero = GAME.heroSprites() === HERO;
    let heldN = 0, dove = 0; for (let t = 0; t < R2_LEAP.wake + 5; t++){ if (held()) heldN++; go(1, ['ArrowRight']); dove = LEVEL.flock.birds.filter(b => b.plunge || b.gone).length; }
    s.held = heldN; s.dove = dove; const J = LEVEL.leap.j; s.over = J.x > R2_CLIFF.x + 10 && J.y < R2_CLIFF.top; s.free = !held() && LEVEL.leap.stage === 2;
    go(60); s.noChute = !CHUTE.has(); return s; });
  check('the leap: the birds dive off the cliff first; she peels off his pack and out over the drop (held), then waits there, beckoning; his again, no chute',
    r.away && r.hero && r.held >= R2_LEAP.wake - 2 && r.dove === 7 && r.over && r.free && r.noChute, r);
  await shot('coax');
  r = await p.evaluate(() => { const s = {}; walk(1, () => P.x + 5 > R2_CLIFF.x - 8, 200); go(1, ['ArrowRight', 'Space']); const Q = LEVEL.leap;
    s.off = false; let wrapAt = -1, chute = false, tipped = -1, minY = 1e9;
    for (let t = 0; t < 120 && Q.stage < 4; t++){ go(1, ['ArrowRight']); if (Q.stage === 3) s.off = true; if (P.chute) chute = true; minY = Math.min(minY, P.y);
      if (Q.wrap >= 1 && wrapAt < 0) wrapAt = t; }
    s.wrapAt = wrapAt; s.chute = chute; s.tipped = +Q.a.toFixed(2); s.jumped = minY < R2_CLIFF.top - 40; s.hidden = levelPlay().hidePlayer();
    let pass = 0, surfAtHead = false, s0 = Q.s; for (let t = 0; t < 400 && Q.stage === 4; t++){ go(1); pass++; } s.drop = pass; s.ran = Math.round(Q.s - s0); s.len = R2_DIVE.len - 30;
    s.horizon = Math.abs((R2_TOP.ground - 6 - camY) - (Q.py + 12)) < 2; s.in = Q.stage === 5; s.splash = Q.spray.length > 20; s.birdsIn = Q.wing.every(w => w.in);
    let lit = 0, bub = 0; for (let t = 0; t < 120; t++){ go(1); bub = Math.max(bub, Q.bubbles.length); } s.bubbles = bub; s.line = Math.abs(Q.a - Math.PI) < 0.01;
    for (let t = 0; t < 400 && !gameover; t++) go(1); s.won = gameover && win; return s; });
  check('the jump, his: off the edge, she swoops to him and wraps round his helmet (no chute); over the top he tips head down; the long drop, the cliff run past; the sea meets his head at the horizon; in, the splash, the birds in first; under, his line, bubbles after him; the level won',
    r.off && r.wrapAt > 0 && r.wrapAt < 40 && !r.chute && r.tipped > 1.5 && r.jumped && r.hidden && r.drop > 100 && r.ran >= r.len && r.horizon && r.in && r.splash && r.birdsIn && r.bubbles >= 8 && r.line && r.won, r);
  const leapShots = async () => { await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; LEVEL.sealed = true; LEVEL.muralDone = true; at(R2_CLIFF.x - 40, R2_CLIFF.top); r2FlockStart(LEVEL); LEVEL.flock.k = 4;
      LEVEL.flock.birds.forEach(b => { b.gone = true; }); r2LeapStart(LEVEL); go(R2_LEAP.wake + 2); walk(1, () => P.x + 5 > R2_CLIFF.x - 8, 200); go(1, ['ArrowRight', 'Space']); go(10, ['ArrowRight']); }); };
  await leapShots(); await shot('jump');
  await p.evaluate(() => { for (let t = 0; t < 200 && LEVEL.leap.stage < 4; t++) go(1); go(50); }); await shot('drop');
  await p.evaluate(() => { for (let t = 0; t < 300 && LEVEL.leap.stage < 5; t++) go(1); go(3); }); await shot('splash');
  await p.evaluate(() => go(80)); await shot('under');
  await p.evaluate(() => go(110)); await shot('last');

  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
