// The Reef, level 2: THE CORAL (game/reef2.js, its look in game/reef2-art.js), played with real key presses:
// the wake in the dark (theirs, not the player's: no music, the drips; her glow grey for a beat, then out; the orange,
// becoming the coral); he walks to it himself in the black, she comes round and takes it; her door and the music;
// the stair; the block in the passage (the lean, the old voice as he first leans in, it gives); off the lip, the
// room; the blocks as steps (and what can't be done: pulling, pushing with the stone, the shelf's block lost); the
// egg; the stone to the pad (the camera goes to the door as it opens); the glide to the door's ledge; the crown;
// the mural; the tilt, the black water, her glow the last colour; the end.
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
  const { R2_C, R2_D, R2_L1, R2_L2, R2_E } = await p.evaluate(() => ({ R2_C, R2_D, R2_L1, R2_L2, R2_E }));   // (the shapes, for the checks)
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

  // 6 OFF THE LIP: pushed to the passage's end it tips off and falls into the room, landing heavily; he can follow
  r = await p.evaluate(() => { fresh({skip: true}); at(R2_K0.x - 10, R2_C.floor); const s = {};
    walk(1, () => R2_K0.fall || R2_K0.y > R2_C.floor, 900); go(60); s.k0 = [Math.round(R2_K0.x), Math.round(R2_K0.y + R2_K0.h)]; s.landed = LEVEL.k0Landed;
    s.down = walk(1, () => P.grnd && feet() === R2_D.floor, 300); s.x = Math.round(P.x); return s; });
  check('off the lip: pushed to the passage\'s end it tips off into the room (lands on its floor, there its new home); he drops after it',
    r.k0[1] === R2_D.floor && r.landed && r.down, r);
  await shot('room');

  // 7 THE STEPS: the passage's block to the first shelf's foot, up; the shelf's block to the second's foot, up; the top
  //   shelf by a jump; the egg in the crawl space at its back
  r = await p.evaluate(() => { fresh({skip: true}); at(R2_K0.x - 10, R2_C.floor); walk(1, () => R2_K0.y > R2_C.floor, 900); go(60);
    walk(1, () => feet() === R2_D.floor && P.grnd, 300); const s = {};
    s.landedEast = P.x > R2_K0.x;                                              // his glide carries him past it: he can't get behind it
    if (s.landedEast){ walk(-1, () => R2_K0.sink > 0, 400); go(80);   // so: pushed west to the wall, it comes back with room behind it,
      s.back = Math.round(R2_K0.x); walk(-1, () => P.x + P.w > R2_K0.x + R2_K0.w + 14 && P.x < R2_K0.x + R2_K0.w + 20, 100);
      go(1, ['ArrowLeft', 'Space']); go(50, ['ArrowLeft']); s.over = P.x + P.w <= R2_K0.x; }   // and he hops over it
    if (P.x > R2_K0.x) return {err: 'past it', x: P.x, k: R2_K0.x, s};
    s.pushed = walk(1, () => R2_K0.x + R2_K0.w >= R2_L1.x0 - 1, 900); go(10);
    walk(-1, () => P.x < R2_K0.x - 30, 100); go(10);
    walk(1, () => P.x + P.w > R2_K0.x - 2, 100);                               // onto the block, then the shelf
    go(1, ['ArrowRight', 'Space']); go(30, ['ArrowRight']); s.onK0 = feet();
    go(1, ['ArrowRight', 'Space']); go(40, ['ArrowRight']); s.l1 = feet();
    s.pushed1 = walk(1, () => R2_K1.x + R2_K1.w >= R2_L2.x0 - 1, 600);
    walk(-1, () => P.x < R2_K1.x - 22, 100); go(10);
    walk(1, () => P.x + P.w > R2_K1.x - 2, 100); go(1, ['ArrowRight', 'Space']); go(30, ['ArrowRight']); s.onK1 = feet();
    go(1, ['ArrowRight', 'Space']); go(40, ['ArrowRight']); s.l2 = feet();
    walk(1, () => P.x + P.w > R2_E.x0 - 2, 100); go(1, ['ArrowRight', 'Space']); go(40, ['ArrowRight']); s.e = feet();
    const n0 = R2.eggs.list.filter(e => e.got).length; walk(1, () => P.x > R2_NOOK.x1 - 20, 300); go(1, ['ArrowDown']); walk(1, () => R2.eggs.list[0].got, 200, true);
    for (let t = 0; t < 200 && !R2.eggs.list[0].got; t++) go(1, ['ArrowRight', 'ArrowDown']);
    s.egg = R2.eggs.list[0].got && n0 === 0; return s; });
  check('the steps: his glide off the lip lands him past the passage\'s block; pushed west to the wall it comes back with room behind it, he hops over it; pushed to the first shelf\'s foot; onto it, onto the shelf; the shelf\'s block pushed to the second\'s foot, up it; a jump to the top shelf; the egg at the back of its crawl space',
    r.landedEast && r.back === R2_D.x0 + 40 && r.over && r.pushed && r.onK0 === R2_D.floor - 20 && r.l1 === R2_L1.top && r.pushed1 && r.onK1 === R2_L1.top - 20 && r.l2 === R2_L2.top && r.e === R2_E.top && r.egg, r);
  await shot('top');

  // 7b WHERE THE BLOCKS GO: an outline in her light at each shelf's foot, gone once a block stands there
  r = await p.evaluate(() => { fresh({skip: true}); const [m0, m1] = R2_STEP_MARKS(), s = {before: [r2StepFilled(m0), r2StepFilled(m1)]};
    R2_K0.x = m0.x; R2_K0.y = m0.y; R2_K1.x = m1.x; s.after = [r2StepFilled(m0), r2StepFilled(m1)]; return s; });
  check('where the blocks go: a block\'s outline in her light at the foot of each shelf\'s wall; gone once a block stands there', !r.before[0] && !r.before[1] && r.after[0] && r.after[1], r);
  await p.evaluate(() => { fresh({skip: true}); at(R2_L1.x0 - 60, R2_D.floor); camX = R2_L1.x0 - 150; camY = R2_D.floor - 160; go(1); }); await shot('marks');

  // 8 WHAT CAN'T BE DONE: the shelf's block pushed off its shelf sinks and comes back; the passage's block against the
  //   room's west wall the same; nothing pushed with the stone in his hands; a block on the pad keeps the stone out
  r = await p.evaluate(() => { fresh({skip: true}); const s = {};
    R2_K1.x = R2_L1.x0 + 2; at(R2_K1.x + R2_K1.w + 4, R2_L1.top); walk(-1, () => R2_K1.fall, 400); go(200); s.k1Home = R2_K1.x === R2_K1.start.x && R2_K1.y === R2_K1.start.y;
    fresh({skip: true}); LEVEL.k0Landed = true; R2_K0.x = R2_D.x0 + 40; R2_K0.y = R2_D.floor - 20; R2_K0.home = {x: R2_D.x0 + 40, y: R2_D.floor - 20};
    at(R2_K0.x + 24, R2_D.floor); walk(-1, () => R2_K0.sink > 0, 300); go(120); s.k0Back = Math.round(R2_K0.x) === R2_D.x0 + 40;
    fresh({skip: true}); R2_K0.x = 820; R2_K0.y = R2_D.floor - 20; at(800, R2_D.floor); P.carry = R2_CARRY.stones[0]; R2_CARRY.stones[0].held = true;
    const x0 = R2_K0.x; go(120, ['ArrowRight']); s.noCarryPush = R2_K0.x === x0;
    fresh({skip: true}); R2_K0.x = R2_PAD.x - 10; R2_K0.y = R2_D.floor - 20; go(2); s.padHidden = R2_CARRY.sockets.length === 0;
    return s; });
  check('what can\'t be done: the shelf\'s block pushed off its shelf comes back; the passage\'s block against the room\'s west wall comes back to where it landed; no pushing with the stone in his hands; the pad under a block takes no stone',
    r.k1Home && r.k0Back && r.noCarryPush && r.padHidden, r);

  // 9 THE STONE AND THE PAD: the stone from the top shelf carried down to the pad; it seats (no spout); the camera
  //   goes to the upper door as it opens, holds, comes back; his again
  r = await p.evaluate(() => { fresh({skip: true}); const s = {}, S = R2_CARRY.stones[0];
    at(S.x - 1, R2_E.top); go(1); go(1, ['ArrowDown']); s.lifted = P.carry === S; go(1); s.glance = !!LEVEL.glance; let onPad = 0; const px = P.x;
    for (let t = 0; t < R2_GLANCE.back + 5; t++){ if (t === R2_GLANCE.back - 3) s.stayed = Math.abs(P.x - px) < 0.5; go(1, ['ArrowLeft']); if (Math.abs(camX + VW / 2 - R2_PAD.x) < 60 && camY + VH > R2_D.floor) onPad++; }
    s.onPad = onPad; s.after = !held();
    go(1, ['ArrowDown']); go(4); go(1, ['ArrowDown']); go(2); s.once = !LEVEL.glance;   // set down and lifted again: no second glance
    at(R2_PAD.x - 30, R2_D.floor); P.carry = S; go(2); walk(1, () => Math.abs(P.x + 5 - R2_PAD.x) < 6, 200); go(1, ['ArrowDown']); go(4);
    s.seated = !!LEVEL.trip; let cam = 0; const cx0 = camX;
    for (let t = 0; t < R2_TRIP.back + 10; t++){ go(1); if (t === 30) s.chanMid = LEVEL.chan > 0.4 && LEVEL.chan < 0.8; if (Math.abs(camX + VW / 2 - R2_UPDOOR.x) < 60 && camY < R2_D.floor - VH * 0.6) cam++; }
    s.cam = cam; s.chan = LEVEL.chan; s.open = R2_UPDOOR.h === 0 || R2_UPDOOR.reach >= 1; go(80); s.open2 = R2_UPDOOR.h === 0; s.free = !held(); return s; });
  check('the stone and the pad: lifted on the top shelf, the camera glances down at the pad (calling) and back, him held, once only; set on the pad it seats; the light runs up the channel to the upper door, the camera with it, and it opens; back; his again',
    r.lifted && r.glance && r.onPad > 50 && r.stayed && r.after && r.once && r.chanMid && r.chan === 1 && r.seated && r.cam > 40 && r.open2 && r.free, r);

  // 9b HIS STEPS: the stone tap, soft, with an echo in the big rooms (none outside); the engine's scuff softened
  r = await p.evaluate(() => { const heard = []; const o = SND.sfx; SND.sfx = (n, r, pan, v, wet) => heard.push({n, v: +(v || 1).toFixed(2), wet: +(wet || 0).toFixed(2), f: frame});
    const run = (x, bot, k) => { heard.length = 0; at(x, bot); go(70, [k]); go(30); return heard.filter(h => h.n === 'stone' || h.n === 'step'); };
    fresh({skip: true}); const room = run(R2_L1.x0 - 12, R2_D.floor, 'ArrowLeft'); LEVEL.upOpen = true; const out = run(290, R2_TOP.ground, 'ArrowRight'); SND.sfx = o;
    const st = room.filter(h => h.n === 'stone'), echoes = st.filter(h => h.wet === 1), scuff = room.find(h => h.n === 'step');
    return {taps: st.length - echoes.length, echoes: echoes.length, wet: st[0] && st[0].wet, scuff: scuff && scuff.v, outEchoes: out.filter(h => h.n === 'stone' && h.wet === 1).length, outTaps: out.filter(h => h.n === 'stone').length}; });
  check('his steps: the stone tap (as in his other levels), soft; in the puzzle room in its reverb with an echo each; outside, no echo; the scuff softened',
    r.taps > 5 && r.echoes === r.taps && r.wet > 0.5 && r.scuff < 0.5 && r.outTaps > 5 && r.outEchoes === 0, r);

  await p.evaluate(() => { fresh({skip: true}); const S = R2_CARRY.stones[0]; at(S.x - 1, R2_E.top); go(1); go(1, ['ArrowDown']); go(R2_GLANCE.to + 30); }); await shot('glance');
  await p.evaluate(() => { fresh({skip: true}); at(R2_PAD.x - 30, R2_D.floor); P.carry = R2_CARRY.stones[0]; R2_CARRY.stones[0].held = true; LEVEL.lifted = true; go(2);
    walk(1, () => Math.abs(P.x + 5 - R2_PAD.x) < 6, 200); go(1, ['ArrowDown']); go(R2_TRIP.to - 22); }); await shot('trip');
  await p.evaluate(() => { go(40); }); await shot('trip2');

  // 10 THE GLIDE: from the top shelf's west edge, her chute carries him to the door's ledge; on through, the upper
  //    passage, the ramp, out onto the crown in the daylight
  r = await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; R2_UPDOOR.reach = 1; R2_UPDOOR.h = 0; const s = {};
    at(R2_E.x0 + 4, R2_E.top); walk(-1, () => P.chute, 200); s.chute = P.chute; walk(-1, () => P.grnd, 400); s.ledge = feet() === R2_DL.top && P.x < R2_DL.x1;
    s.up = walk(-1, () => P.x < R2_RAMP.x1 - 10, 400); s.crown = walk(-1, () => feet() === R2_TOP.ground && P.x < R2_TOP.edge - 10, 600); return s; });
  check('the glide: off the top shelf\'s west edge her chute opens and carries him to the door\'s ledge; through, up the ramp, out onto the crown', r.chute && r.ledge && r.up && r.crown, r);
  await shot('crown');

  // 11 THE MURAL: he walks to it; she lights the coral on it (found, kept), the ping, the Deep Run's hint flashes and
  //    goes dark; then the land tilts and they slide off into the black water; her glow the last colour (teal, deep
  //    green, navy, black); the end, the level won
  r = await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; at(R2_MURAL.x0 + 80, R2_TOP.ground); const s = {};
    s.conchBefore = !muralFound(0) && muralLit(0, R2_MURAL_END.before);   // a save without the conch (test play): lit all the same
    s.started = walk(-1, () => !!LEVEL.mural, 300);
    s.conchDuring = [0, R2_END.lit, R2_END.kelp + 40].every(t => muralEndCol(t, R2_MURAL_END)(0, 0) === MURAL_INGR[0][0]);
    go(R2_END.lit + 2); s.found = muralFound(1);
    let ping = false, tilt = false, sink = false, cols = new Set(), won = false;
    for (let t = 0; t < 1200 && !gameover; t++){ go(1); if (LEVEL.ping > 0) ping = true; if (LEVEL.tilt) tilt = true;
      if (LEVEL.tilt && LEVEL.tilt.phase === 'sink'){ sink = true; cols.add(r2SwallowCol(r2Swallow(LEVEL))); } }
    s.ping = ping; s.tilt = tilt; s.sink = sink; s.cols = [...cols]; s.won = gameover && win; s.kept = JSON.stringify(localStorage).includes('reef'); return s; });
  check('the mural: the conch lit on it already (the Shallows done, whatever the save says); she lights the coral on it (found), the ping; the land tilts, they slide into the black water; her glow swallowed, teal to black; the level won',
    r.conchBefore && r.conchDuring && r.started && r.found && r.ping && r.tilt && r.sink && r.cols.length >= 3 && r.won, r);
  await p.evaluate(() => { fresh({skip: true}); LEVEL.upOpen = true; at(R2_MURAL.x0 + 30, R2_TOP.ground); walk(-1, () => !!LEVEL.mural, 300); camX = Math.max(0, P.x - VW / 2); camY = R2_TOP.ground - VH * 0.6; go(R2_END.lit + 20); }); await shot('mural');
  await p.evaluate(() => { for (let t = 0; t < 900 && !(LEVEL.tilt && LEVEL.tilt.phase === 'slide'); t++) go(1); go(20); }); await shot('tilt');
  await p.evaluate(() => { for (let t = 0; t < 900 && !(LEVEL.tilt && LEVEL.tilt.phase === 'sink'); t++) go(1); go(60); }); await shot('sink');

  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
