// The Shallows' level 3 (game/shallows3.js), played with real key presses: the lift (the big fish: strike once and
// sleep; the first stone, the spout out of the deep); up with it (the second stone from her empty bed, carried up;
// the stone she knocks loose); the
// throat (a stone sent up alone, the pebble, the glide and the flicker, the sputter, the first stone taken out,
// the big spout); the well.   node tests/spouts.js     Every line PASS; last line []. Screenshots tests/out/spouts_*.png
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let r; const Yv = v => v + 60;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.go = (n, keys) => { for (let i = 0; i < n; i++) { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); } };
    window.at = (x, bot) => { P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; };
    window.fresh = () => { beginLevel(LEVELS.findIndex(l => l.L === SH3)); go(3); };
    window.walkTo = (x, max = 1500) => { for (let t = 0; t < max && Math.abs(P.x - x) > 1; t++) { const lx = P.x; go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft']); if (P.grnd && Math.abs(P.x - lx) < 0.01 && !P.push) go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft', 'Space']); } go(3); };
    window.face = d => { go(1, [d > 0 ? 'ArrowRight' : 'ArrowLeft']); go(3); };
    window.down = () => { go(1, ['ArrowDown']); go(3); };
    window.feet = () => Math.round(P.y + P.h);
    window.ride = (dir = 'ArrowRight', max = 500) => { let t = 0; for (; t < max && P.grnd; t++) go(1, [dir]); for (; t < max; t++) { go(1, [dir]); if (P.grnd) break; } go(3); };
    window.hop = (keys) => { go(1, [...keys, 'Space']); for (let t = 0; t < 120; t++) { go(1, keys); if (P.grnd) break; } go(3); };
    window.climbStack = () => { walkTo(1012); hop([]); walkTo(1030); hop(['ArrowRight']); walkTo(1062); hop(['ArrowRight']); walkTo(1110); };   // up the slabs
    window.S = i => SH3_CARRY.stones[i];
    window.K_ = i => SH3_K[i];
    window.Yv = v => v + 60;
  });
  const shot = async n => { await p.evaluate(() => { camX = Math.max(0, Math.min(WW - VW, P.x - 150)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - 110)); ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `spouts_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // THE VISTA, on the shore before the socket: out over the deep to her, asleep in her bed on the stone
  r = await p.evaluate(() => { fresh(); at(145, Yv(260)); go(300); const F = SH3_FISH, s = S(1);
    const inView = (x, y) => x > camX && x < camX + VW && y > camY + 26 && y < camY + VH - 26;   // clear of the bars
    return { on: !!VIS.cur, fish: inView(F.x + F.w / 2, F.y + F.h / 2), stone: inView(s.x + 4, s.y + 5), mode: F.mode, pinned: bigFishPins(F, s) }; });
  check('vista: standing on the shore, the view drifts out over the deep to her, awake, swimming over the second stone on the sea floor, both in view',
    r.on && r.fish && r.stone && r.mode === 'patrol' && !r.pinned, r);
  await shot('vista');
  // she is never asleep before she has struck; the little fish near the surface are only life: they never push him
  r = await p.evaluate(() => { fresh(); at(60, Yv(260)); let slept = false; for (let t = 0; t < 1500; t++) { go(1); if (SH3_FISH.mode === 'recover') slept = true; }
    const calm = LEVEL.shoals.length === 2 && LEVEL.shoals.every(S => S.calm);
    SH3_FISH.mode = 'gone'; SH3_FISH.x = -999; at(300, Yv(390)); go(2); let pushed = false;
    for (let t = 0; t < 400; t++) { go(1, [t < 200 ? 'ArrowRight' : 'ArrowLeft']); if (P.push > 0) pushed = true; }
    return { slept, calm, pushed }; });
  check('fish: awake from the start, she never rests before she has struck; the two shoals near the surface are decoration and never push him', !r.slept && r.calm && !r.pushed, r);
  // 1 THE LIFT. Into the deep with no spout: she holds him on the bottom and shoves him back
  r = await p.evaluate(() => { fresh(); let held = 0, caughtX = null, bottom = 0;
    for (let t = 0; t < 1500 && held < 44; t++) { if (SH3_FISH.mode === 'gulp') { held++; if (caughtX === null) caughtX = P.x; bottom = Math.max(bottom, feet()); go(1); } else go(1, ['ArrowRight']); }
    let minX = 1e9; for (let t = 0; t < 60; t++) { go(1); minX = Math.min(minX, P.x); }
    return { held, caughtX: Math.round(caughtX), sentBack: Math.round(caughtX - minX), bottom }; });
  check('lift: into the deep with no spout, the big fish gulps him (his head and shoulders in her mouth, on the bottom) and, too big to swallow, spits him out',
    r.held >= 40 && r.sentBack >= 5 && r.bottom === Yv(390), r);
  // grumpy, not relentless: after the shove she sleeps where she struck; he walks the sea floor right past her
  r = await p.evaluate(() => { fresh(); for (let t = 0; t < 1500 && SH3_FISH.mode !== 'recover'; t++) go(1, ['ArrowRight']);
    const dozing = SH3_FISH.mode === 'recover'; let again = false, t = 0;
    for (; t < 400; t++) { go(1, ['ArrowRight']); if (SH3_FISH.mode === 'gulp') again = true; }
    const far = Math.round(P.x); let woke = 0; for (let u = 0; u < 400 && SH3_FISH.mode === 'recover'; u++) { go(1); woke = u; }
    return { dozing, again, far, wokeAfter: t + woke, mode: SH3_FISH.mode }; });
  check('fish: after spitting him out she sinks to the bottom where she is to recover, and he can walk the sea floor past her; she swims again after about six seconds',
    r.dozing && !r.again && r.far > 480 && r.wokeAfter > 300 && r.wokeAfter < 420 && r.mode !== 'recover', r);
  await p.evaluate(() => { fresh(); at(400, Yv(390)); go(1); SH3_FISH.x = 410; SH3_FISH.y = Yv(340); for (let t = 0; t < 90 && SH3_FISH.mode !== 'gulp'; t++) go(1); go(20); });
  await shot('fish');
  // the first stone into the shore's socket: the spout in the deep blows. She wakes for him all the same (no getting
  // past her but one), strikes once, and sleeps where she struck, away from her bed: he walks on past her and rides
  // up. Her bed is empty: the second stone, up the spout holding it, into the shelf's socket, the ridge
  r = await p.evaluate(() => { fresh(); walkTo(122); face(-1); go(1); walkTo(S(0).x - 6); face(1); down(); const lifted = P.carry === S(0);
    walkTo(170); face(1); down(); const seated = K_(0).stone === S(0); go(40);
    const blows = SH3_SPOUTS[0].k > 0.9, awake = SH3_FISH.mode === 'patrol';
    let held = false; for (let t = 0; t < 1500 && SH3_FISH.mode !== 'recover'; t++) { go(1, ['ArrowRight']); if (SH3_FISH.mode === 'gulp') held = true; }
    const dozeX = Math.round(SH3_FISH.x), bedFree = !bigFishPins(SH3_FISH, S(1));
    walkTo(S(1).x - 6, 3000); face(1); down(); const lifted2 = P.carry === S(1);
    let caught = false, t = 0; for (; t < 600 && !(P.grnd && P.x > 546); t++) { go(1, ['ArrowRight']); if (SH3_FISH.mode === 'gulp') caught = true; }
    const upWith = P.carry === S(1) && feet() === Yv(180);
    walkTo(620); face(1); down(); const seated2 = K_(1).stone === S(1); go(30);
    walkTo(650); ride(); return { lifted, seated, blows, awake, held, dozeX, bedFree, lifted2, caught, upWith, seated2, on: [Math.round(P.x), feet()] }; });
  check('lift: the stone into the socket at the water\'s edge; the spout in the deep blows; he walks in and she comes for him all the same, gulps him, spits him out, and recovers where she spat him, away from the second stone',
    r.lifted && r.seated && r.blows && r.awake && r.held && r.dozeX < 455 - 30 && r.bedFree, r);
  check('up with it: while she recovers he lifts the second stone, rides the first spout up holding it, sets it in the shelf\'s socket, and the second spout carries him up to the ridge',
    r.lifted2 && !r.caught && r.upWith && r.seated2 && r.on[1] === Yv(70), r);
  await p.evaluate(() => { fresh(); K_(0).stone = S(0); S(0).socket = K_(0); S(0).x = K_(0).x - 4; S(0).y = K_(0).y - 9; at(500, Yv(390)); go(60, ['ArrowRight']); });
  await shot('lift');
  // she won't follow him into the spout
  r = await p.evaluate(() => { fresh(); K_(0).stone = S(0); S(0).socket = K_(0); S(0).x = K_(0).x - 4; S(0).y = K_(0).y - 9; go(60);
    at(522, Yv(390)); go(2); let caught = false; for (let t = 0; t < 200; t++){ go(1); if (SH3_FISH.mode === 'gulp') caught = true; }
    return { caught, up: feet() < Yv(300) }; });
  check('up with it: she won\'t follow him into the spout', !r.caught && r.up, r);

  // 2 UP WITH IT. Caught by her bed, she sleeps on the second stone again: Down beside it, she grumbles and stays put
  r = await p.evaluate(() => { fresh(); at(S(1).x + 12, Yv(390)); go(2);
    for (let t = 0; t < 400 && SH3_FISH.mode !== 'recover'; t++) go(1);
    go(120); walkTo(S(1).x - 6); face(1); down();
    return { pinned: bigFishPins(SH3_FISH, S(1)), lifted: !!P.carry, grum: SH3_FISH.grum > 0, mode: SH3_FISH.mode, crouched: P.crouch }; });
  check('up with it: spat out beside the second stone, she recovers lying on it; he tries to lift it, and she grumbles and stays put',
    r.pinned && !r.lifted && r.grum && r.mode === 'recover' && !r.crouched, r);
  await p.evaluate(() => { go(10); });
  await shot('bed');
  // carrying a stone in her water while she's awake: she knocks it from his hands (it washes home)
  r = await p.evaluate(() => { fresh(); K_(0).stone = S(0); S(0).socket = K_(0); S(0).x = K_(0).x - 4; S(0).y = K_(0).y - 9; go(60);
    at(176, Yv(260)); face(1); down(); const took = P.carry === S(0); go(30); const stopped = SH3_SPOUTS[0].k === 0;
    let knocked = false; for (let t = 0; t < 1500 && !knocked; t++) { go(1, ['ArrowRight']); knocked = !P.carry && SH3_FISH.mode === 'gulp' && S(0).gulp; }
    let spat = false, flew = 0; for (let t = 0; t < 80; t++) { go(1); if (!S(0).gulp && S(0).spatT > 0) { spat = true; flew = Math.max(flew, Math.abs(S(0).vx)); } }
    go(160); const home = Math.abs(S(0).x + 4 - S(0).home.x) < 2 && !S(0).wash;
    return { took, stopped, knocked, spat, home }; });
  check('up with it: carrying the first stone into her water, she gulps it with him, then spits it out after him; it washes home', r.took && r.stopped && r.knocked && r.spat && r.home, r);
  await shot('ridge');

  // 3 THE THROAT. Carrying, he can't climb the step
  r = await p.evaluate(() => { fresh(); at(900, Yv(280)); go(2); walkTo(S(2).x - 6); face(1); down();
    walkTo(1015); for (let t = 0; t < 60; t++) go(1, t % 20 === 0 ? ['Space'] : []); go(20);
    return { has: P.carry === S(2), feet: feet() }; });
  check('throat: carrying, he can\'t climb the first slab up to the stack', r.has && r.feet === Yv(280), r);
  // he can't ride the throat himself
  r = await p.evaluate(() => { fresh(); K_(2).stone = S(2); S(2).socket = K_(2); S(2).x = K_(2).x - 4; S(2).y = K_(2).y - 9; go(40);
    at(1215, Yv(280)); go(2); let top = 999; for (let t = 0; t < 120; t++) { go(1, t % 30 === 0 ? ['ArrowRight', 'Space'] : ['ArrowRight']); top = Math.min(top, feet()); }
    return { blows: SH3_SPOUTS[2].k > 0.9, top, pebble: LEVEL.pebble.mode, pebbleOnLedge: LEVEL.pebble.x > SH3_H.x }; });
  check('throat: the first stone in its socket makes it blow; it spits the pebble out onto the ledge; it never lifts him',
    r.blows && r.top > Yv(205) && r.pebble === 'down' && r.pebbleOnLedge, r);
  await p.evaluate(() => { fresh(); K_(2).stone = S(2); S(2).socket = K_(2); S(2).x = K_(2).x - 4; S(2).y = K_(2).y - 9; at(1190, Yv(280)); go(55, ['ArrowRight']); });
  await shot('throat');
  // the way: stone A in the socket; B dropped into the throat rides up alone; climb, glide (the flicker); B into
  // the ledge's socket (sputter, the watcher turns away); down, A out; the big spout carries him to the plateau
  r = await p.evaluate(() => { fresh(); at(900, Yv(280)); go(2);
    walkTo(S(2).x - 6); face(1); down(); walkTo(1188); face(1); down(); const a = K_(2).stone === S(2); go(30);
    walkTo(S(3).x - 6); face(1); down(); walkTo(1229); face(1); down(); let rode = false;
    for (let t = 0; t < 200; t++) { go(1); if (S(3).y < Yv(240)) rode = true; }
    const bOnLedge = S(3).x > SH3_H.x - 2 && Math.abs(S(3).y + 9 - Yv(200)) < 2;
    climbStack(); const onStack = feet();
    let grey = 0, sag = 0; for (let t = 0; t < 400; t++) { go(1, ['ArrowRight']); if (JELLY.grey) grey++; if (P.chute && P.vy > 0.8) sag++; if (P.grnd && t > 10) break; }
    const ledge = [Math.round(P.x), feet()], back = !JELLY.grey;
    walkTo(S(3).x - 6); face(1); down(); walkTo(1284); face(1); down(); go(40);
    const sput = socketSputters(SH3_CARRY, K_(3)) && SH3_SPOUTS[3].k === 0, turned = SH3_WATCHERS[2].react && SH3_WATCHERS[2].react.kind === 'no';
    return { a, rode, bOnLedge, onStack, grey, sag, ledge, back, sput, turned }; });
  check('throat: A in the socket; B dropped into the throat rides up alone and lands on the ledge', r.a && r.rode && r.bOnLedge, r);
  check('throat: empty-handed he climbs the stack and glides to the ledge; mid-glide she greys and the chute sags, and she holds',
    r.onStack === Yv(125) && r.ledge[1] === Yv(200) && r.grey > 20 && r.sag > 10 && r.back, r);
  check('throat: B into the ledge\'s socket: one pipe, both sputter, the big spout stays still, the watcher turns away', r.sput && r.turned, r);
  await shot('sputter');
  r = await p.evaluate(() => { at(1250, Yv(200)); go(2); for (let t = 0; t < 200 && !(P.grnd && feet() === Yv(280)); t++) go(1, ['ArrowLeft']); go(3);
    walkTo(1192); face(1); down(); const out = P.carry === S(2); go(40); const blows = SH3_SPOUTS[3].k > 0.9;
    walkTo(1158); let t = 0; for (; t < 500 && !(P.grnd && feet() === Yv(40) && t > 20); t++) go(1, t < 140 ? [] : ['ArrowRight']);
    return { out, blows, on: [Math.round(P.x), feet()] }; });
  check('throat: down, A taken out: the big spout blows and carries him (still holding A) up to the plateau', r.out && r.blows && r.on[1] === Yv(40), r);
  await shot('plateau');
  // still holding the first stone, on through the door: he puts it down to watch the bird, and ends with empty hands
  r = await p.evaluate(() => { const had = !!P.carry; for (let t = 0; t < 600 && !LEVEL.end; t++) go(1, ['ArrowRight']);
    go(2); const putDown = !P.carry, s = S(2), onGround = !s.held && Math.abs(s.y + 9 - SH3_T.y) < 1.5;
    go(SH3_E.end + 5); for (let t = 0; t < 900 && !gameover; t++) go(1, ['ArrowRight']);
    return { had, putDown, onGround, won: win && gameover, handsEmpty: !P.carry && !SH3_CARRY.stones.some(q => q.held) }; });
  check('well: still holding a stone, he puts it down when the bird\'s scene starts, and goes into the well empty-handed',
    r.had && r.putDown && r.onGround && r.won && r.handsEmpty, r);

  // THE DOOR, before the well: it stops him; she reaches out and it slides up
  r = await p.evaluate(() => { fresh(); at(1300, Yv(40)); go(2); for (let t = 0; t < 200 && SH3_DOOR.reach === 0; t++) go(1, ['ArrowRight']);
    let stopped = true; for (let t = 0; t < 40; t++) { go(1, ['ArrowRight']); if (P.x + P.w > SH3_DOOR.x + 0.5) stopped = false; }
    const reach = SH3_DOOR.reach; go(80); const open = SH3_DOOR.h; for (let t = 0; t < 200 && !LEVEL.end; t++) go(1, ['ArrowRight']);
    return { stopped, reach, open, through: !!LEVEL.end }; });
  check('door: an alien door in the arch stops him; Jelly reaches out to it, it slides up into the rock, and he goes through to the well', r.stopped && r.reach === 1 && r.open === 0 && r.through, r);
  await p.evaluate(() => { fresh(); at(1330, Yv(40)); go(2); for (let t = 0; t < 90; t++) go(1, ['ArrowRight']); });
  await shot('door');
  // 4 THE WELL: the bird drops the conch into the well, dry and deep; it falls away into the dark without a sound;
  // he steps in after it and falls, her teal on his back; the level ends in the fall
  r = await p.evaluate(() => { fresh(); SH3_DOOR.h = 0; SH3_DOOR.reach = 1; at(1450, Yv(40)); go(2);
    for (let t = 0; t < 300 && !LEVEL.end; t++) go(1, ['ArrowRight']); const held = LEVEL.play.hold();
    const sfx = SND.sfx, heard = []; SND.sfx = (n, ...a) => { heard.push(n); return sfx(n, ...a); };
    go(SH3_E.drop + 40); SND.sfx = sfx; const fell = LEVEL.end.cy > SH3_WELL.y + 30, silent = !heard.includes('splash');
    return { held, fell, silent }; });
  await shot('well');
  r = Object.assign(r, await p.evaluate(() => { go(SH3_E.end); const free = !LEVEL.play.hold();
    let chute = false, grey = false, under = false, teal = false, hush = false, lit = -1, dark = -1, glowLast = false;
    const wm = SND.wellMood; SND.wellMood = on => { if (on) hush = true; wm(on); };
    const bright = () => { draw(); const d = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data; let sum = 0, tealPx = 0;
      for (let i = 0; i < d.length; i += 16) { sum += d[i] + d[i + 1] + d[i + 2]; if (d[i + 1] > d[i] + 20 && d[i + 2] > d[i] + 10) tealPx++; } return [sum / (d.length / 16) / 3, tealPx]; };
    const sfx = SND.sfx; let splash = false; SND.sfx = (n, ...a) => { if (n === 'splash') splash = true; return sfx(n, ...a); };
    for (let t = 0; t < 900 && !gameover; t++) { go(1, ['ArrowRight']);
      const st = LEVEL.dive && LEVEL.dive.sink ? LEVEL.dive.sink.t : 0;
      if (st === 50) lit = bright()[0];
      if (st === SH3_DIVE.dark[1] - 30) glowLast = bright()[1] > 0;
      if (st === SH3_DIVE.end - 10) dark = bright()[0];
      if (P.chute) chute = true; if (JELLY.grey) grey = true;
      if (LEVEL.dive && LEVEL.dive.sink) { under = true; if (LEVEL.dive.sink.t > SH3_DIVE.back + 5 && !JELLY.grey) teal = true; }
      if (LEVEL.dive && LEVEL.dive.sink && LEVEL.dive.sink.t > 40 && /^sink/.test(abilityFirst('pose') || '')) window.__sinkPose = true; }
    SND.wellMood = wm; SND.sfx = sfx;
    return { splashed: splash, free, chute, grey, under, teal, pose: !!window.__sinkPose, won: win && gameover, deep: Math.round(P.y - SH3_WELL.y), splash: false, hush, lit: Math.round(lit), dark: Math.round(dark), glowLast }; }));
  check('well: the bird lets the conch fall into the well: dry, it falls away into the dark, no splash; he steps in after it; the well is too narrow for her bell, so she stays on his back (no chute, no flicker), and he falls, no water anywhere',
    r.held && r.fell && r.silent && r.free && !r.chute && !r.grey && r.under && !r.splashed, r);
  check('well: falling in the dark of the shaft she glows teal on his back, and he falls on, arms up, into the black; the level is won', r.teal && r.pose && r.won && r.deep > 200, r);
  check('well: as he falls it all fades to black, her glow the last thing seen, and the music falls away to a heartbeat', r.hush && r.lit > 20 && r.dark < 3 && r.glowLast, r);
  // the guide, stuck at the first beats (the owner's: it used to skip the shore stone once he'd waded out, and point up at
  // the shelf before the spout could blow): having been out to the spout, stuck back on the shore, the shore stone; carrying
  // it, its socket; set, the deep's stone; carrying that, the spout
  r = await p.evaluate(() => { fresh(); VIS.spots.forEach(q => q.seen = true); const arrow = () => { let g = null; for (let t = 0; t < 620; t++){ go(1); g = GAME.guide(); } return g ? Math.round(g.x) : null; };   // (asked every frame, as drawing does)
    at(150, Yv(260)); GUIDE.best = 534; GUIDE.still = 0; const stone = arrow();
    at(S(0).x + 4 - P.w / 2, Yv(260)); down(); const held = P.carry === S(0), socket = arrow();
    at(K_(0).x - 9 - P.w / 2, Yv(260)); face(1); down(); const set = !!K_(0).stone, deep = arrow();
    const s1 = S(1); s1.held = true; P.carry = s1; at(150, Yv(260)); const spout = arrow();
    return {stone, held, socket, set, deep, spout, s0: Math.round(S(0).home.x), s1: Math.round(s1.home.x)}; });
  check('guide: stuck after wading out, the arrow points to the shore stone (not on up to the shelf); carrying it, to its socket; set, to the stone in her bed; carrying that, to the spout',
    r.stone === r.s0 && r.held && r.socket === 180 && r.set && r.deep === r.s1 && r.spout === 532, r);
  await p.evaluate(() => { fresh(); SH3_DOOR.h = 0; SH3_DOOR.reach = 1; LEVEL.end = {t: SH3_E.end}; at(1503, Yv(40) + 2); P.grnd = false;
    for (let t = 0; t < 600 && !(LEVEL.dive && LEVEL.dive.sink && LEVEL.dive.sink.t >= 110); t++) go(1); });
  await shot('sink');
  console.log(errs); await b.close();
})();
