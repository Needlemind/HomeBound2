// The Shallows' level 4 (game/shallows4.js), played with real key presses: the fall (mid-fall in the black, down level
// 3's shaft, the plunge, he lands and rises); his torch (on as he falls, failing in the water, dead); the air (25 seconds a breath, filling in a dome, the chirp, Jelly reaching
// for his helmet once, blacking out and waking at the last air); air you can plant (a sealed dome stays empty until a
// vent breathes into it; the air stays when the stone comes out; out too soon, half a dome, and the birds turn away);
// the second vent too far for one breath without the first pocket, and in reach with it; a stone in his hands when he
// blacks out goes back where he took it; the conch too far without the second vent; her door (held, she opens it);
// the crawl; the conch (he pauses; her light stays on); no sign of her until he takes it; then the big fish darts in under him, looks round
// in a panic and zooms away; a beat; and she slams up through the rock round him; the dark inside her; up the blowhole; she opens;
// he steers down; the birds; the conch into his pack; the crag that stops him going back west; he walks to the mural,
// the birds following (facing the way they hop); she lights the conch on it; the ping; the end.
//   node tests/conch.js     Every line PASS; last line []. Screenshots tests/out/conch_*.png
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
let r; const M = {S: 146, N: 504, P1: 930, P2: 1546}; let SH4_GRAB_BURST;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto(GAME); await p.waitForTimeout(300);
  SH4_GRAB_BURST = await p.evaluate(() => SH4_GRAB.burst);
  await p.evaluate(() => {
    window.go = (n, keys) => { for (let i = 0; i < n; i++) { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); } };
    window.at = (x, bot) => { P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; };
    window.N = () => LEVELS.findIndex(l => l.L === SH4);
    window.fresh = (skip = true) => { beginLevel(N()); go(1); if (skip) { for (let t = 0; t < 700 && LEVEL.open; t++) go(1); } };
    window.walkTo = (x, max = 4000, extra = [], quit) => { for (let t = 0; t < max && Math.abs(P.x - x) > 1; t++) { if (quit && quit()) return; if (LEVEL.air.out || levelPlay().hold()) { go(1); continue; } const lx = P.x;
      const under = P.x > SH4_CRAWL.x - 12 && P.x < SH4_CRAWL.x + SH4_CRAWL.w + 2;
      go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft', ...(under && !P.carry ? ['ArrowDown'] : []), ...extra]);
      if (P.grnd && Math.abs(P.x - lx) < 0.01 && !P.push && !P.crouch) go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft', 'Space']); } go(3); };
    window.face = d => { go(1, [d > 0 ? 'ArrowRight' : 'ArrowLeft']); go(3); };
    window.down = () => { go(1, ['ArrowDown']); go(3); };
    window.feet = () => Math.round(P.y + P.h);
    window.climb = m => { walkTo(m - 5); for (let t = 0; t < 40 && feet() !== SH4_W + 12; t++) { go(1, ['Space']); go(30); } };
    window.M = {S: 146, N: 504, P1: 930, P2: 1546};
    window.lift = () => { const s = sh4Stone(); walkTo(s.x - 12); face(1); down(); return P.carry === s; };
    window.setIn = i => { walkTo(SH4_K[i].x - 14); face(1); down(); };
    window.stoneIn = i => { const s = sh4Stone(), k = SH4_K[i]; if (s.socket) s.socket.stone = null; s.socket = k; k.stone = s; s.x = k.x - 4; s.y = SH4_F - 9; s.held = false; P.carry = null; };
    window.intoHole = () => { walkTo(1788); for (let t = 0; t < 200 && !LEVEL.pit; t++) go(1, ['ArrowRight']); };
  });
  const shot = async (n, follow = true) => { await p.evaluate(f => { if (f) { camX = Math.max(0, Math.min(WW - VW, P.x - 150)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - 110)); } ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }, follow); await p.screenshot({ path: path.join(OUT, `conch_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 0 THE FALL: held, mid-fall in the black down the shaft; the plunge; he sinks, lands crouched, and rises
  r = await p.evaluate(() => { fresh(false); go(1); const y0 = feet(), held = levelPlay().hold(), pose = ABILITIES.find(a => a.id === 'sh4pose').pose;
    let t = 0, crouched = 0, splashAt = -1;
    for (; t < 700 && LEVEL.open; t++) { go(1, ['ArrowRight']); if (splashAt < 0 && LEVEL.open && LEVEL.open.wet) splashAt = t; if (LEVEL.open && pose() === 'crouch0') crouched++; }
    return { y0, held, t, splashAt, crouched, feet: feet(), x: Math.round(P.x), air: LEVEL.air.o2, toast }; });
  check('the fall: it opens mid-fall at the top of the shaft (held, the keys do nothing), plunges into the pool at its foot, sinks onto the sand, lands crouched and rises; the hint about the light',
    r.held && r.y0 < 40 && r.splashAt > 40 && r.splashAt < 90 && r.t > 300 && r.t < 480 && r.crouched > 20 && r.feet === 440 && Math.abs(r.x - 55) < 2 && r.air > 0.99 && /LIGHT/.test(r.toast), r);
  // HIS TORCH: on as he falls; the water gets into it: it stutters, comes back, flickers as he stands, and dies for good
  r = await p.evaluate(() => { fresh(false); go(1); const sfx = SND.sfx, heard = []; SND.sfx = (n, ...a) => { heard.push(n); return sfx(n, ...a); };
    let onFalling = 0, falling = 0, offs = 0, prev = 1, look = '', litLooking = true, deadFor = 0; for (let t = 0; t < 700 && LEVEL.open; t++) { const k = sh4Torch(LEVEL.open); if (!LEVEL.open.wet) { falling++; if (k > 0) onFalling++; }
      if (prev > 0 && k === 0) offs++; prev = k;
      const d = LEVEL.open.down || 0; if (d >= SH4_OPEN.crouch) { const c = P.dir > 0 ? 'R' : 'L'; if (look.slice(-1) !== c && k > 0) look += c; if (d < SH4_LOOK.fail && k === 0) litLooking = false; }
      if (d >= SH4_LOOK.dead) deadFor++; go(1, ['ArrowLeft']); }
    SND.sfx = sfx; return { onFalling, falling, offs, look, litLooking, deadFor, flicks: heard.filter(n => n === 'flick').length, after: sh4Torch(LEVEL.open) }; });
  check('his torch: on all the way down the shaft; in the water it stutters and comes back; standing, he looks round with it, right, left and right again (the keys do nothing); then it flickers and dies before he has control, a beat in her light (and never comes back)',
    r.falling > 20 && r.onFalling === r.falling && r.look === 'RLR' && r.litLooking && r.offs >= 4 && r.flicks >= 4 && r.deadFor > 30 && r.after === 0, r);
  await p.evaluate(() => { fresh(false); go(30); }); await shot('fall', false);
  await p.evaluate(() => { fresh(false); go(100); }); await shot('plunge', false);

  // THE AIR: 25 seconds a breath under the water; a dome fills it, and is remembered
  r = await p.evaluate(() => { fresh(); go(300); const after = LEVEL.air.o2; climb(M.S); go(80); return { after, head: headInAir(LEVEL), full: LEVEL.air.o2, check: LEVEL.air.check, feet: feet() }; });
  check('air: it drains under the water (25 seconds a breath); up the mound under the well his head is out, it fills, and the place is remembered',
    Math.abs(r.after - (1 - 300 / 1500)) < 0.01 && r.head && r.full === 1 && r.check.y === 382, r);
  await shot('foot');
  r = await p.evaluate(() => { fresh(); const sfx = SND.sfx, heard = []; SND.sfx = (n, ...a) => { heard.push(n); return sfx(n, ...a); };
    let reached = 0, chirp0 = -1; for (let t = 0; t < 1300; t++) { go(1); if (LEVEL.air.reach) reached++; if (chirp0 < 0 && heard.includes('o2')) chirp0 = t; }
    const chirps = heard.filter(n => n === 'o2').length; SND.sfx = sfx; return { reached, chirp0, chirps }; });
  check('air: under a quarter the helmet chirps (faster under a tenth); the first time it runs low Jelly reaches for his helmet and draws back, once',
    r.chirp0 > 1120 && r.chirp0 < 1180 && r.chirps >= 3 && r.reached > 80 && r.reached <= 92, r);
  r = await p.evaluate(() => { fresh(); climb(M.N); go(60); walkTo(1100); let out = 0; for (let t = 0; t < 2400 && !out; t++) { go(1); if (LEVEL.air.out) out = t; }
    for (let t = 0; t < 140 && LEVEL.air.out; t++) go(1);
    return { out: !!out, back: [Math.round(P.x), feet()], o2: LEVEL.air.o2, ok: !LEVEL.air.out }; });
  check('air: at nothing he blacks out, and wakes at the last air he breathed (the skylight\'s dome), full', r.out && r.ok && r.back[1] === 382 && r.back[0] >= M.N - 37 && r.back[0] <= M.N + 33 && r.o2 === 1, r);
  await p.evaluate(() => { climb(M.N); go(30); }); await shot('skylight');

  // AIR YOU CAN PLANT: a sealed dome is water to its top; the birds face the stone
  r = await p.evaluate(() => { fresh(); const look = SH4_WATCHERS[0].look(); climb(M.P1); go(5); return { look, sx: sh4Stone().x, head: headInAir(LEVEL), feet: feet(), pk: LEVEL.pk[0] }; });
  check('the sealed dome: no skylight, water to its top: on its mound his head is still under; the birds face the stone', r.feet === 382 && !r.head && r.pk === 0 && r.look === r.sx, r);
  r = await p.evaluate(() => { fresh(); const lifted = lift(); const look = SH4_WATCHERS[0].look(); climb(M.N); go(60); setIn(0);
    const on = SH4_VENTS[0].on(), o2 = +LEVEL.air.o2.toFixed(2), watch = SH4_WATCHERS[0].look(); let filled = 0; for (; filled < 600 && LEVEL.pk[0] < 1; filled++) go(1);
    const yes = SH4_WATCHERS[0].react && SH4_WATCHERS[0].react.kind === 'yes', after = SH4_WATCHERS[0].look();
    return { lifted, look, on, o2, watch, filled, yes, after, sx: sh4Stone().x }; });
  check('the first vent: he lifts the stone (the birds turn to the vent), breathes in the skylight\'s dome on the way, and sets it: the vent breathes and fills its dome in five seconds, the birds watching it; full, the bird looks up bright, then faces the stone again',
    r.lifted && r.look === 846 && r.on && r.o2 > 0.3 && r.watch === 846 && r.filled > 280 && r.filled < 310 && r.yes && r.after === r.sx, r);
  r = await p.evaluate(() => { walkTo(SH4_K[0].x - 14); face(1); down(); const carry = !!P.carry, kept = LEVEL.pk[0]; climb(M.P1); go(40); return { carry, kept, head: headInAir(LEVEL), o2: LEVEL.air.o2, check: LEVEL.air.check }; });
  check('planted: he takes the stone back out and the air stays; up into the dome, his head is out; it breathes, and is remembered',
    r.carry && r.kept === 1 && r.head && r.o2 === 1 && r.check.y === 382, r);
  await shot('pocket');
  await p.evaluate(() => { fresh(); at(SH4_K[0].x - 40, SH4_F); stoneIn(0); go(100); }); await shot('vent');   // (it drinks the water down)
  r = await p.evaluate(() => { fresh(); at(SH4_K[0].x - 14, SH4_F); stoneIn(0); go(150); const half = LEVEL.pk[0]; walkTo(SH4_K[0].x - 14); face(1); down();
    const no = SH4_WATCHERS[0].react && SH4_WATCHERS[0].react.kind === 'no'; go(120); const kept = LEVEL.pk[0]; climb(M.P1); go(5);
    return { half: +half.toFixed(2), no, kept: +kept.toFixed(2), head: headInAir(LEVEL) }; });
  check('the mistake: taken out half way, the air stays (half a dome, not enough to breathe in) and the birds turn away', r.half > 0.4 && r.half < 0.6 && r.no && Math.abs(r.kept - r.half) < 0.04 && !r.head, r);
  await shot('half');

  // THE SECOND VENT: too far carrying from the skylight; in reach from the planted pocket. A blackout carrying puts it back
  r = await p.evaluate(() => { fresh(); lift(); climb(M.N); go(60); walkTo(SH4_K[1].x - 14, 4000, [], () => LEVEL.air.out > 0); const out = LEVEL.air.out > 0 && P.x < SH4_K[1].x - 20;
    for (let t = 0; t < 3000 && LEVEL.air.out; t++) go(1); go(10); const s = sh4Stone();
    return { out, carry: !!P.carry, sx: Math.round(s.x), home: Math.round(s.home.x - 4), x: Math.round(P.x), feet: feet() }; });
  check('too far: carrying the stone from the skylight\'s dome he blacks out before the second vent; the stone goes back where he took it; he wakes in the skylight\'s dome',
    r.out && !r.carry && r.sx === r.home && r.feet === 382 && r.x >= M.N - 37 && r.x <= M.N + 33, r);
  r = await p.evaluate(() => { fresh(); LEVEL.pk[0] = 1; stoneIn(0); walkTo(SH4_K[0].x - 14); face(1); down(); climb(M.P1); go(60); setIn(1);
    const o2 = +LEVEL.air.o2.toFixed(2), on = SH4_VENTS[1].on(), yes = SH4_WATCHERS[1].react && SH4_WATCHERS[1].react.kind === 'yes';
    go(320); const pk = LEVEL.pk[1], look = SH4_WATCHERS[1].look(); return { o2, on, yes, pk, look }; });
  check('in reach: from the planted pocket he carries it to the second vent on one breath and sets it; the bird looks up bright; its dome fills; the birds face the door',
    r.o2 > 0.15 && r.on && r.yes && r.pk === 1 && r.look === 1604, r);
  r = await p.evaluate(() => { fresh(); LEVEL.pk[0] = 1; SH4_DOOR.h = 0; SH4_DOOR.reach = 1; climb(M.P1); go(60); LEVEL.noScene = true;
    walkTo(1830, 4000, [], () => LEVEL.air.out > 0); return { out: LEVEL.air.out > 0 && P.x < 1820, x: Math.round(P.x) }; });
  check('the conch too far: from the first pocket, with the second vent dead, he can\'t reach the conch on one breath', r.out, r);

  // HER DOOR: by the second vent; she opens it while he stands (held: the air waits)
  r = await p.evaluate(() => { fresh(); LEVEL.pk = [1, 1]; stoneIn(1); climb(M.P2); go(10); let held = 0;
    for (let t = 0; t < 600 && SH4_DOOR.h > 0; t++) { if (levelPlay().hold()) held++; go(1, ['ArrowRight']); }
    return { held, open: SH4_DOOR.h <= 0, o2: LEVEL.air.o2 }; });
  check('her door: stopping by it she reaches out from his back (held) and it slides up into the rock', r.held > 30 && r.open && r.o2 > 0.9, r);

  // THE CONCH: from the second vent, through the door, under the low roof on hands and knees, down onto the tongue: he pauses, her light on
  r = await p.evaluate(() => { fresh(); LEVEL.pk = [1, 1]; stoneIn(1); SH4_DOOR.h = 0; SH4_DOOR.reach = 1; walkTo(SH4_VENTS[1].x + 7); go(100);
    walkTo(1730); const crawled = P.x > SH4_CRAWL.x + SH4_CRAWL.w; intoHole(); const o2 = LEVEL.air.o2, pit = !!LEVEL.pit;
    LEVEL.pit.y0 = camY; let grey = 0, held = 0; for (let t = 0; t < 120; t++) { go(1, ['ArrowLeft']); if (JELLY.grey) grey++; if (t < SH4_PIT.rel - 2 && levelPlay().hold()) held++; }
    return { crawled, pit, o2: +o2.toFixed(2), grey, held, frozen: LEVEL.air.o2 === o2, feet: feet() }; });
  check('the conch: from the second vent, through the door, under the low roof on hands and knees, and down onto the tongue with air to spare; there he pauses, held, and her light stays on (no flicker); the air stops',
    r.crawled && r.pit && r.o2 > 0.3 && r.grey === 0 && r.held > 50 && r.frozen && r.feet === 464, r);
  await p.evaluate(() => { go(30); }); await shot('pause', false);
  // NOTHING YET: after the flicker he has control; she is nowhere; nothing happens however long he waits
  r = await p.evaluate(() => { for (let t = 0; t < 200 && levelPlay().hold(); t++) go(1); const free = !levelPlay().hold();
    let seen = 0; for (let t = 0; t < 600; t++) { go(1); if (LEVEL.pit.mY < SH4.h) seen++; } return { free, seen, grab: !!LEVEL.grab }; });
  check('after the pause he has control back; there is no sign of her, however long he waits, until he takes it', r.free && r.seen === 0 && !r.grab, r);
  // HE TAKES IT: he holds it up; quiet; the rumble, the big fish bolting beneath, the rock cracking and shaking; then she
  // bursts up through it round him (shockingly, after), and swallows him; the dark; up the blowhole
  r = await p.evaluate(() => { walkTo(SH4_CONCH.x - 14); face(1); down(); const grab = !!LEVEL.grab;
    let greyed = 0, dimEarly = 0, darkBefore = 0, before = 0, look = 0, turns = new Set(), gone = true, shook = 0, upAt = -1, hid = 0; const tr = ctx.translate.bind(ctx); ctx.translate = (x, y) => { if (x || y) shook++; return tr(x, y); };
    for (let t = 0; t < 600 && LEVEL.grab; t++) { const g = LEVEL.grab.t; go(1);
      if (LEVEL.grab && LEVEL.grab.t < SH4_GRAB.burst && LEVEL.pit.mY < SH4.h) before++;
      if (LEVEL.grab) { const F = sh4FishAt(LEVEL.grab.t); if (F && F.look) { look++; turns.add(F.right); } if (LEVEL.grab.t > SH4_GRAB.fish[3] && LEVEL.grab.t < SH4_GRAB.burst && F && F.x > camX - 60) gone = false; }
      if (LEVEL.grab && LEVEL.grab.t >= SH4_GRAB.burst && LEVEL.grab.t < SH4_GRAB.shut) { levelPlay().preDraw(); }
      if (upAt < 0 && LEVEL.grab && LEVEL.pit.mY < P.y) upAt = LEVEL.grab.t;
      if (levelPlay().hidePlayer()) hid++;
      if (LEVEL.grab) { const g2 = LEVEL.grab.t; if (JELLY.grey) greyed++;
        if (g2 <= SH4_GRAB.fish[3] + 20 && JELLY.dim > 0) dimEarly++;                     // lit while the big fish panics and goes
        if (g2 >= SH4_GRAB.fade[1] && g2 < SH4_GRAB.burst && JELLY.dim === 1 && GAME.heroSprites() === HERO_JELLY_DIM[1][(frame >> 4) & 1]) darkBefore++; } }
    ctx.translate = tr; const back = JELLY.dim === 0;
    return { greyed, dimEarly, darkBefore, back, grab, before, look, turns: turns.size, gone, beat: SH4_GRAB.burst - SH4_GRAB.fish[3], shook, upAt, hid, fly: !!LEVEL.fly, x: Math.round(P.x), vy: P.vy }; });
  check('her light: on while the big fish panics and goes; then, moments before the slam, it fades out (her own teal, darker: never grey) and the place sinks into black; back as he is spat out',
    r.greyed === 0 && r.dimEarly === 0 && r.darkBefore >= 8 && r.back, r);
  check('he takes the conch (Down); the big fish darts in under him, stops and looks round in a panic (turning), and zooms away; a beat of nothing; her light fades; then she slams up through the rock round him at once (the screen shakes), swallows him (the dark, her glow), and spits him up the blowhole on the shore',
    r.grab && r.before === 0 && r.look > 50 && r.turns === 2 && r.gone && r.beat >= 60 && r.shook > 8 && r.upAt > SH4_GRAB_BURST && r.upAt < SH4_GRAB_BURST + 12 && r.hid > 100 && r.fly && r.x > 2232 && r.x < 2256 && r.vy < -10, r);
  r = await p.evaluate(() => { const calls = []; const dc = drawCanopy; window.drawCanopy = (x, y, w, h, tend, hands) => { calls.push({w, h, tend}); return dc(x, y, w, h, tend, hands); };
    const at = t => { calls.length = 0; drawSh4Inside(t); return calls[0]; };
    const dark = at(SH4_GRAB.shut + 40), sky = at(SH4_GRAB.whoosh - 10 + 0), start = at(SH4_GRAB.whoosh), end = at(SH4_GRAB.spit - 4);
    window.drawCanopy = dc; return { dark, sky, start, end, bell: { w: 26, h: 11 } }; });
  check('inside her only Jelly, drawn as her bell in the sky (open wide round him); up the blowhole she folds tight, tentacles streaming',
    r.dark && r.dark.w === 26 && r.dark.h === 11 && r.start.w === 26 && r.end.w < 16 && r.end.tend > 12, r);
  await p.evaluate(() => { fresh(); LEVEL.pit = {t: SH4_PIT.rel, mY: SH4.h + 60}; at(1838, SH4_TONGUE.y); LEVEL.grab = {t: 120}; }); await shot('panic', false);
  await p.evaluate(() => { go(14); }); await shot('burst', false);
  await p.evaluate(() => { fresh(); LEVEL.pit = {t: SH4_PIT.rel, mY: SH4_MOUTH.rest}; at(1838, SH4_TONGUE.y); LEVEL.grab = {t: SH4_GRAB.shut + 30}; }); await shot('inside', false);
  r = await p.evaluate(() => { fresh(); LEVEL.pit = {t: SH4_PIT.rel, mY: SH4_MOUTH.rest}; at(1838, SH4_TONGUE.y); LEVEL.grab = {t: SH4_GRAB.spit - 1};
    const songs = [], ss = SND.setSong; SND.setSong = n => { songs.push(n); return ss(n); };
    go(2); let apex = 1e9, opened = null; for (let t = 0; t < 600 && LEVEL.fly; t++) { go(1, t > 40 ? ['ArrowRight'] : []); apex = Math.min(apex, feet()); if (P.chute && opened === null) opened = feet(); }
    SND.setSong = ss; return { apex, opened, songs, home: !!LEVEL.home, feet: feet(), x: Math.round(P.x) }; });
  check('out: high over the shore, falling, Jelly opens (the Shallows\' own song comes back); he steers down and lands on the shore, short of the mural',
    r.apex < 160 && r.opened !== null && r.opened < 260 && r.songs.includes('shallows') && r.home && r.feet === 300 && r.x < 2520, r);
  await p.evaluate(() => { go(40); }); await shot('birds');
  // HOME: the birds come down round his feet; Jelly floats off his back, takes the conch, flares, puts it in his pack
  r = await p.evaluate(() => { let away = 0, around = 0; for (let t = 0; t < 400 && LEVEL.home; t++) { const H = LEVEL.home; go(1);
      if (JELLY.away) away++; if (H.t === SH4_HOME.off) around = SH4_WATCHERS.map((W, i) => sh4BirdAt(LEVEL, i)).filter(b => b.sit && Math.abs(b.x - P.x) < 40).length; }
    go(60); const teal = !JELLY.thrill && !JELLY.grey && HERO_JELLY.includes(GAME.heroSprites());
    return { around, away, packed: LEVEL.packed, follow: !!LEVEL.follow, free: !levelPlay().hold(), back: !JELLY.away, teal, over: gameover }; });
  check('home: every bird comes down and stands round his feet; Jelly floats off his back, takes the conch, flares and puts it in his pack, and is back on his back, her own teal again after her shiver; then he can walk',
    r.around === 3 && r.away > 100 && r.packed && r.follow && r.free && r.back && r.teal && !r.over, r);
  // THE WALL: west of the blowhole a crag he can't pass; the birds, hopping after him, face the way they go, and him when still
  r = await p.evaluate(() => { const x0 = P.x, y0 = P.y; let wrong = 0, n = 0;
    for (let t = 0; t < 700; t++) { go(1, ['ArrowLeft'], ); if (t % 120 === 100) go(1, ['ArrowLeft', 'Space']);
      LEVEL.follow.forEach(b => { if (b.hop && Math.abs(b.tx - b.x) > 1) { n++; if (b.face !== (b.tx > b.x)) wrong++; } }); }
    const minX = Math.round(P.x); go(120); const wallR = 2164; const still = LEVEL.follow.every(b => b.face === (b.x < P.x + P.w / 2) || (b.act && b.act.kind === 'look'));
    for (let t = 0; t < 200; t++) { go(1, ['ArrowRight']); LEVEL.follow.forEach(b => { if (b.hop && Math.abs(b.tx - b.x) > 1) { n++; if (b.face !== (b.tx > b.x)) wrong++; } }); }
    P.x = x0; P.y = y0; P.vx = 0; go(60); return { minX, wall: wallR, wrong, n, still }; });
  check('the wall: out of the well he can\'t go back west past the crag by the blowhole; the birds hopping after him face the way they hop, and face him when he stops (unless looking round)',
    r.minX >= r.wall && r.minX < r.wall + 4 && r.n > 50 && r.wrong === 0 && r.still, r);
  // THE BIRDS ARE BIRDS: with him, but not magnets: stood still they each potter (peck, look away, wander, flutter),
  // never wandering off or out in front; walking, they don't move in lockstep
  r = await p.evaluate(() => { const kinds = new Set(), cx = () => P.x + P.w / 2; let maxOff = 0, front = 0;
    for (let t = 0; t < 900; t++) { go(1); LEVEL.follow.forEach(b => { if (b.act) kinds.add(b.act.kind); maxOff = Math.max(maxOff, Math.abs(b.x - cx())); if (b.x > cx() + 2) front++; }); }
    let apart = 0, frames = 0; const prev = LEVEL.follow.map(b => b.x);
    for (let t = 0; t < 240; t++) { go(1, ['ArrowLeft']); const mv = LEVEL.follow.map((b, i) => Math.abs(b.x - prev[i]) > 0.05); LEVEL.follow.forEach((b, i) => prev[i] = b.x);
      frames++; if (new Set(mv).size > 1) apart++; }
    for (let t = 0; t < 120; t++) go(1, ['ArrowRight']); go(60);
    return { kinds: [...kinds], maxOff: Math.round(maxOff), front, apart: +(apart / frames).toFixed(2) }; });
  check('the birds are birds: stood still, each potters (pecking, looking round, wandering a step, fluttering up) but stays by him, never out in front; walking, they don\'t hop in lockstep',
    r.kinds.length >= 3 && r.maxOff < 70 && r.front === 0 && r.apart > 0.2, r);
  // THE BOARD: he walks to it, the birds following behind him; she reaches out; the conch lights; the ping; the end
  r = await p.evaluate(() => { let behind = 0, frames = 0, inWay = 0; const sfx = SND.sfx, heard = []; SND.sfx = (n, ...a) => { heard.push(n); return sfx(n, ...a); };
    for (let t = 0; t < 3000 && !LEVEL.mural; t++) { go(1, ['ArrowRight']); if (t > 60) { frames++; const cx = P.x + 5; if (LEVEL.follow.every(b => b.x < cx && cx - b.x < 70)) behind++; if (LEVEL.follow.some(b => b.x > cx + 2 && !b.fly)) inWay++; } }
    const at = !!LEVEL.mural, held = levelPlay().hold(); let coral = '', pingGone = true;
    for (let t = 0; t < 700 && LEVEL.mural; t++) { go(1); if (!LEVEL.mural) continue; const c = muralEndCol(LEVEL.mural.t, SH4_MURAL_END)(1, 0), st = c === MURAL_STONE ? 's' : c === MURAL_INGR[1][0] ? 'o' : '';
      if (st && coral.slice(-1) !== st) coral += st; if (c !== MURAL_STONE && LEVEL.ping > 0 && LEVEL.ping < 60) pingGone = false; } SND.sfx = sfx;
    return { coral, pingGone, behind: frames ? +(behind / frames).toFixed(2) : 0, inWay, at, held, ping: heard.includes('ping'), done: !!LEVEL.muralDone, free: !levelPlay().hold(), found: muralFound(0), over: gameover }; });
  check('the mural: he walks to it and the birds follow, behind him, never in his way; she reaches out, the conch lights on it (found, and kept), the sonar pings; then he is free to go on',
    r.behind > 0.9 && r.inWay === 0 && r.at && r.held && r.ping && r.done && r.free && r.found && !r.over, r);
  check('the Reef next: as the sonar\'s rings fade (not before they have spread), the coral flashes into colour on the mural, holds, and drains back to stone',
    /^so(so)+s$/.test(r.coral) && r.pingGone, r);
  // the owner's bug (2026-12-16): a save that has found all five (a run to the Garden before), replayed from the start:
  // every area's mural lights only the areas up to its own, not what the save remembers
  r = await p.evaluate(() => { const X = loadProgress().extra, was = X.found; X.found = [true, true, true, true, true]; const bad = [];
    for (const [n, S] of [['shallows', SH4_MURAL_END], ['reef', R2_MURAL_END], ['deep', DR_MURAL_END], ['wreck', WK_MURAL_END], ['garden', GD_MURAL_END]])
      for (const t of [0, S.at - 1, S.at + 40, S.hintAt + 400]) for (let i = 0; i < 5; i++){ const lit = muralEndCol(t, S)(i, 0) !== MURAL_STONE,
        want = i < (S.before || 0) || (i === S.light && t >= S.at + 28); if (lit !== want) bad.push({n, t, i, lit}); }
    X.found = was; return {bad: bad.slice(0, 6), n: bad.length}; });
  check("every area's mural, on a save that's found all five (replayed from the start): lit only up to its own area, the one just found flashing in",
    r.n === 0, r);
  // THE WAY ON (the owner's): past the mural the birds stop at the edge of their shore; he walks on, the sky clouding
  // over, the reef on the horizon; a wall rises behind him; Jelly tries it, drains grey, gives up; the birds go up on
  // it, watching him; he can't go back; her colour returns as he walks on; down the beach into the sea; under, it ends
  r = await p.evaluate(() => { const m0 = sh4Mood(camX); let t = 0, birdsPast = 0;
    for (; t < 600 && !LEVEL.gate; t++) { go(1, ['ArrowRight']); if (LEVEL.follow.some(b => b.x > SH4_GATE.x - 2)) birdsPast++; }
    const gate = !!LEVEL.gate, held = levelPlay().hold(), x0 = P.x; let xHeld = -1, grey = 0, reached = false, looked = false;
    for (let k = 0; k < SH4_GATE_T.free + 4; k++) { go(1, ['ArrowLeft']); if (LEVEL.gate.t === SH4_GATE_T.free - 1) xHeld = P.x; if (JELLY.grey) grey++; if (P.dir < 0) looked = true; if (LEVEL.gate.t > SH4_GATE_T.reach[1] && LEVEL.gate.t < SH4_GATE_T.back[0] && sh4GateTent(LEVEL.gate.t)[0] > 0.7) reached = true; }
    const up = SH4_GATE.h, frozen = Math.abs(xHeld - x0) < 0.5, greyFree = JELLY.grey;
    for (let k = 0; k < 120; k++) go(1, ['ArrowLeft', ...(k % 30 === 10 ? ['Space'] : [])]);
    const minX = Math.round(P.x), stillGrey = JELLY.grey; go(60);
    const perched = LEVEL.follow.every(b => b.y === SH4_PT - SH4_GATE.H && b.x >= SH4_GATE.x && b.x <= SH4_GATE.x + SH4_GATE.w && !b.fly);
    const watch = LEVEL.follow.every(b => b.face === (P.x + P.w / 2 > b.x));
    let colourAt = -1; for (let k = 0; k < 200 && colourAt < 0; k++) { go(1, ['ArrowRight']); if (!JELLY.grey) colourAt = Math.round(P.x - SH4_GATE.x - SH4_GATE.w); }
    for (let k = 0; k < 900 && !LEVEL.sea; k++) go(1, ['ArrowRight']); const m1 = sh4Mood(camX);
    const vx0 = Math.abs(P.vx), sea = !!LEVEL.sea, under = P.y + P.h > SH4_W && P.y < SH4_W; go(2); const pace = Math.abs(P.vx) / vx0;
    for (let k = 0; k < 200 && !gameover; k++) go(1);
    for (let k = 0; k < 60; k++) { go(1); frame++; } draw(); const D = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height).data; let lum = 0; for (let i = 0; i < D.length; i += 4) lum += D[i] + D[i + 1] + D[i + 2]; lum = Math.round(lum / (D.length / 4) / 3);
    return { H: SH4_GATE.H, colour: SH4_GATE_T.colour, m0: +m0.toFixed(2), m1: +m1.toFixed(2), birdsPast, gate, held, looked, reached, grey, up, frozen, greyFree, minX, wallR: SH4_GATE.x + SH4_GATE.w, stillGrey, perched, watch, colourAt, sea, under, pace: +pace.toFixed(2), lum, win, over: gameover }; });
  check('the way on: past the mural the birds stop at the edge of their shore; once he is past it a wall rises behind him (held: he turns to look)',
    r.birdsPast === 0 && r.gate && r.held && r.looked && r.up === r.H && r.frozen, r);
  check('Jelly reaches back to the wall, strains, drains grey and gives up; she stays grey; he can\'t get back past it; the birds go up on it and watch him',
    r.reached && r.grey > 40 && r.greyFree && r.minX >= r.wallR && r.minX < r.wallR + 2 && r.stillGrey && r.perched && r.watch, r);
  check('her colour returns as he walks on, the sky clouding over the reef; down the makers\' stair, and as he wades into the sea (walking on, no stall) it fades to black, staying black under the end card',
    r.colourAt >= r.colour && r.colourAt < r.colour + 4 && r.m0 < 0.3 && r.m1 > 0.9 && r.sea && r.under && r.pace > 0.9 && r.lum < 20 && r.win && r.over, r);
  await p.evaluate(() => { fresh(); LEVEL.follow = SH4_WATCHERS.map((W, i) => ({x: 2460 + i * 12, y: SH4_PT})); at(2500, SH4_PT); LEVEL.mural = {t: SH4_END.lit + 40}; LEVEL.packed = true; }); await shot("mural");
  await p.evaluate(() => { fresh(); LEVEL.follow = SH4_WATCHERS.map((W, i) => ({x: 2600 + i * 12, y: SH4_PT})); LEVEL.muralDone = true; LEVEL.packed = true; at(2740, SH4_PT); LEVEL.gate = {t: SH4_GATE_T.grey + 20}; SH4_GATE.h = SH4_GATE.H; SH4_GATE.y = SH4_PT - SH4_GATE.H; JELLY.grey = true; go(1); }); await shot('wall');
  await p.evaluate(() => { at(3080, SH4_REEF.bed); LEVEL.gate = {t: 999}; JELLY.grey = false; go(1); }); await shot('reef');
  r = await p.evaluate(() => { const n = N(); return { password: LEVELS[n].password, name: LEVELS[n].name, next: LEVELS[n + 1].L === R1 }; });
  check('the level: THE CONCH, password CONCH, after the spouts; the Reef\'s first level after it', r.password === 'CONCH' && r.name === 'THE CONCH' && r.next, r);

  console.log(JSON.stringify(errs));
  await b.close();
})();
