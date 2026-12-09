// The Shallows' level 4 (game/shallows4.js), played with real key presses: the dark (he falls down the dry well
// and the grotto fades up); the air (25 seconds a breath, filling in a dome, the chirp, Jelly reaching for his
// helmet once, blacking out and waking at the last air, a carried stone left where he fell); the watchers (facing the
// stone, then the vent; one turning away from a mistake); the long dark stretch, more than one breath without the
// vent; the stone carried to the vent, which breathes and remembers him; the crawl; the conch (her flicker); her
// (the camera sinks, the big fish flees, her mouth rises and waits; step back and she sinks, come back and she rises);
// he takes it; the dark inside her; up the well; she opens; he steers down; the birds; Jelly takes the conch and puts
// it in his pack; the end of the area.   node tests/conch.js     Every line PASS; last line []. Screenshots tests/out/conch_*.png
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
    window.at = (x, bot) => { P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; };
    window.N = () => LEVELS.findIndex(l => l.L === SH4);
    window.fresh = (skip = true) => { beginLevel(N()); go(1); if (skip) { for (let t = 0; t < 400 && LEVEL.open; t++) go(1); } };
    window.walkTo = (x, max = 3000, extra = []) => { for (let t = 0; t < max && Math.abs(P.x - x) > 1; t++) { if (LEVEL.air.out) { go(1); continue; } const lx = P.x; go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft', ...extra]); if (P.grnd && Math.abs(P.x - lx) < 0.01 && !P.push) go(1, [P.x < x ? 'ArrowRight' : 'ArrowLeft', 'Space']); } go(3); };
    window.face = d => { go(1, [d > 0 ? 'ArrowRight' : 'ArrowLeft']); go(3); };
    window.down = () => { go(1, ['ArrowDown']); go(3); };
    window.feet = () => Math.round(P.y + P.h);
    window.domeA = () => (SH4_DOMES[1].x0 + SH4_DOMES[1].x1) / 2 - 5;
    window.climbA = () => { walkTo(domeA()); for (let t = 0; t < 40 && feet() !== SH4_W + 12; t++) { go(1, ['Space']); go(30); } };
    window.toVent = () => { walkTo(SH4_K[0].x - 14); face(1); };
    window.crawlPast = () => { walkTo(SH4_CRAWL.x - 12); for (let t = 0; t < 800 && P.x < SH4_CRAWL.x + SH4_CRAWL.w + 4; t++) go(1, ['ArrowRight', 'ArrowDown']); go(10); };
    window.intoHole = () => { walkTo(1548); for (let t = 0; t < 200 && !LEVEL.pit; t++) go(1, ['ArrowRight']); };
  });
  const shot = async (n, follow = true) => { await p.evaluate(f => { if (f) { camX = Math.max(0, Math.min(WW - VW, P.x - 150)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - 110)); } ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }, follow); await p.screenshot({ path: path.join(OUT, `conch_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 0 THE DARK: held, falling down the dry well into the grotto's water, black lifting, her glow; then he stands on the sand
  r = await p.evaluate(() => { fresh(false); const y0 = feet(), held = levelPlay().hold(); let t = 0; for (; t < 400 && LEVEL.open; t++) go(1, ['ArrowRight']);
    return { y0, held, t, feet: feet(), x: Math.round(P.x), air: LEVEL.air.o2, toast }; });
  check('the dark: he sinks out of the well\'s foot (held, the keys do nothing), the black lifts, and he falls down the dry well, plunges into the grotto\'s water and sinks onto the sand under it; the hint about the light',
    r.held && r.y0 < 370 && r.t > 160 && r.t < 300 && r.feet === 440 && Math.abs(r.x - 727) < 2 && r.air > 0.99 && /LIGHT/.test(r.toast), r);
  await p.evaluate(() => { fresh(false); go(60); }); await shot('dark', false);

  // THE AIR: 25 seconds a breath under the water; a dome fills it, and is remembered
  r = await p.evaluate(() => { fresh(); go(300); const after = LEVEL.air.o2; climbA(); go(80); const head = headInAir(); return { after, head, full: LEVEL.air.o2, check: LEVEL.air.check, feet: feet() }; });
  check('air: it drains under the water (25 seconds a breath); up the mound into the dome his head is out, it fills, and the dome is remembered',
    Math.abs(r.after - (1 - 300 / 1500)) < 0.01 && r.head && r.full === 1 && r.check.y === 382, r);
  await shot('dome');
  r = await p.evaluate(() => { fresh(); const sfx = SND.sfx, heard = []; SND.sfx = (n, ...a) => { heard.push(n); return sfx(n, ...a); };
    let reached = 0, chirp0 = -1; for (let t = 0; t < 1300; t++) { go(1); if (LEVEL.air.reach) reached++; if (chirp0 < 0 && heard.includes('o2')) chirp0 = t; }
    const chirps = heard.filter(n => n === 'o2').length; SND.sfx = sfx; return { o2: LEVEL.air.o2, reached, chirp0, chirps }; });
  check('air: under a quarter the helmet chirps (faster under a tenth); the first time it runs low Jelly reaches for his helmet and draws back, once',
    r.chirp0 > 1120 && r.chirp0 < 1180 && r.chirps >= 3 && r.reached > 80 && r.reached <= 92, r);
  r = await p.evaluate(() => { fresh(); climbA(); go(60); walkTo(800); let out = 0, x = null; for (let t = 0; t < 2400 && !out; t++) { go(1); if (LEVEL.air.out) { out = t; x = Math.round(P.x); } }
    const said = []; for (let t = 0; t < 140 && LEVEL.air.out; t++) go(1);
    return { out: !!out, x, back: [Math.round(P.x), feet()], o2: LEVEL.air.o2, ok: !LEVEL.air.out, dome: Math.round(domeA()) }; });
  check('air: at nothing he blacks out, and wakes at the last air he breathed (the dome), full', r.out && r.ok && r.back[1] === 382 && Math.abs(r.back[0] - r.dome) < 40 && r.o2 === 1, r);

  // THE WATCHERS: the bird over the start faces the stone (west); off east into the dark without it, it turns away
  r = await p.evaluate(() => { fresh(); const W = SH4_WATCHERS[1], look0 = W.look(); const west = look0 < W.x;
    walkTo(800); const no = W.react && W.react.kind === 'no'; return { look0, west, no }; });
  check('watchers: the bird over the start dome faces the stone, west; heading east into the dark with the vent dead and no stone, it turns away', r.west && r.no, r);

  // THE LONG DARK: with the vent dead, from the start dome to the conch is more than one breath
  r = await p.evaluate(() => { fresh(); climbA(); go(60); LEVEL.noScene = true; let out = false;
    for (let t = 0; t < 4000 && P.x < 1548 && !out; t++) { const lx = P.x; go(1, [P.x > SH4_CRAWL.x - 12 && P.x < SH4_CRAWL.x + SH4_CRAWL.w + 4 ? 'ArrowDown' : '', 'ArrowRight'].filter(Boolean)); if (P.grnd && Math.abs(P.x - lx) < 0.01 && !P.crouch) go(1, ['ArrowRight', 'Space']); if (LEVEL.air.out) out = Math.round(P.x); }
    return { out }; });
  check('the long dark: with the vent dead he can\'t reach the conch on one breath from the start dome (he blacks out on the way)', r.out && r.out < 1548, r);

  // THE STONE, carried to the vent: the watchers turn to the vent; it breathes; it remembers him
  r = await p.evaluate(() => { fresh(); walkTo(sh4Stone().x - 12); face(1); down(); const lifted = P.carry === sh4Stone();
    const look = SH4_WATCHERS[1].look(); climbA(); go(60); const carried = P.carry === sh4Stone();
    toVent(); const o2 = LEVEL.air.o2; down(); const on = sh4VentOn(), yes = SH4_WATCHERS[1].react && SH4_WATCHERS[1].react.kind === 'yes';
    walkTo(SH4_VENT.x + 7); go(200); const breathes = LEVEL.air.o2, check = LEVEL.air.check, lookOn = SH4_WATCHERS[0].look();
    return { lifted, look, carried, o2: +o2.toFixed(2), on, yes, breathes, check, lookOn }; });
  check('the stone: he lifts it in the west; the watchers turn to face the vent; he carries it back, breathes in the start dome on the way, and sets it in the vent\'s socket on one breath',
    r.lifted && r.look === 1108 && r.carried && r.o2 > 0 && r.on && r.yes, r);
  check('the vent: it breathes; standing in its bubbles fills his air, and it is remembered (where he wakes); the watchers now face the conch',
    r.breathes === 1 && Math.abs(r.check.x - (1108 + 7)) < 2 && r.check.y === 440 && r.lookOn === 1614, r);
  await shot('vent');
  r = await p.evaluate(() => { fresh(); walkTo(sh4Stone().x - 12); face(1); down(); walkTo(800); for (let t = 0; t < 3000 && !LEVEL.air.out; t++) go(1);
    const x = Math.round(P.x); go(140); const s = sh4Stone(); return { x, sx: Math.round(s.x), held: s.held, carry: !!P.carry, home: Math.abs(s.x + 4 - s.home.x) < 2 }; });
  check('blacking out carrying the stone: it lies where he fell (nothing lost but the walk)', !r.held && !r.carry && Math.abs(r.sx - r.x) < 10 && !r.home, r);

  // THE CONCH: from the vent on one breath, under the low roof on hands and knees, down into the hole: her flicker
  r = await p.evaluate(() => { fresh(); const s = sh4Stone(); s.socket = SH4_K[0]; SH4_K[0].stone = s; s.x = SH4_K[0].x - 4; s.y = SH4_F - 9;
    walkTo(SH4_VENT.x + 7); go(100); crawlPast(); const crawled = P.x > SH4_CRAWL.x + SH4_CRAWL.w; intoHole(); const o2 = LEVEL.air.o2, pit = !!LEVEL.pit;
    LEVEL.pit.y0 = camY; let grey = 0; for (let t = 0; t < 120; t++) { go(1, ['ArrowLeft']); if (JELLY.grey) grey++; }
    return { crawled, pit, o2: +o2.toFixed(2), grey, frozen: LEVEL.air.o2 === o2, feet: feet() }; });
  check('the conch: from the vent, under the low roof on hands and knees, and down onto the tongue with air to spare; there she flickers (grey, then back), held; the air stops',
    r.crawled && r.pit && r.o2 > 0.1 && r.grey >= 45 && r.grey <= 52 && r.frozen && r.feet === 464, r);
  await p.evaluate(() => { go(30); }); await shot('flicker', false);
  // HER: the camera sinks past him; the big fish bolts by beneath; the mouth rises out of the black and waits
  r = await p.evaluate(() => { const y0 = LEVEL.pit.y0; for (let t = 0; t < 100; t++) go(1); const sank = camY - y0;
    const before = LEVEL.pit.mY; for (let t = 0; t < 60; t++) go(1); const rose = before - LEVEL.pit.mY;
    for (let t = 0; t < 200 && levelPlay().hold(); t++) go(1);
    const rest = Math.round(LEVEL.pit.mY), free = !levelPlay().hold();
    const onScreen = (P.y - camY) < 70 && (rest - camY) > 60 && (rest - camY) < 140;
    return { sank, rose: Math.round(rose), rest, free, onScreen }; });
  check('her: the camera sinks past him (he at the top, the dark below), her mouth rises out of the black and stops just under the tongue; then he has control back',
    r.sank > 20 && r.rose > 20 && Math.abs(r.rest - 480) < 4 && r.free && r.onScreen, r);
  await shot('mouth', false);
  r = await p.evaluate(() => { for (let t = 0; t < 60 && onTongue(); t++) go(1, ['ArrowLeft', 'Space']); go(30, ['ArrowLeft']); const off = !onTongue(), fy = feet(); go(80); const sunk = LEVEL.pit.mY - SH4_MOUTH.rest;
    walkTo(1548); for (let t = 0; t < 100 && !onTongue(); t++) go(1, ['ArrowRight']); go(120); const back = Math.round(LEVEL.pit.mY - SH4_MOUTH.rest);
    return { off, fy, sunk: Math.round(sunk), back, grab: !!LEVEL.grab }; });
  check('her: he steps back out of the hole and she sinks into the black; back on the tongue, she rises again and waits; nothing happens until he takes it',
    r.sunk > 60 && Math.abs(r.back) < 4 && !r.grab, r);
  // HE TAKES IT; she swallows him; the dark; up the well
  r = await p.evaluate(() => { walkTo(SH4_CONCH.x - 14); face(1); down(); const grab = !!LEVEL.grab;
    let hid = 0, dark = 0; for (let t = 0; t < 300 && LEVEL.grab; t++) { go(1); if (levelPlay().hidePlayer()) hid++; }
    return { grab, hid, fly: !!LEVEL.fly, x: Math.round(P.x), vy: P.vy, y: feet() }; });
  check('he takes the conch (Down); she swallows him (he is gone: the dark, her glow); then she spits him up the well, out into the sky',
    r.grab && r.hid > 100 && r.fly && r.x > 720 && r.x < 744 && r.vy < -10, r);
  await p.evaluate(() => { fresh(); LEVEL.pit = {t: SH4_PIT.rel, mY: SH4_MOUTH.rest}; at(1598, SH4_TONGUE.y); LEVEL.grab = {t: SH4_GRAB.shut + 30}; }); await shot('inside', false);
  r = await p.evaluate(() => { fresh(); LEVEL.pit = {t: SH4_PIT.rel, mY: SH4_MOUTH.rest}; at(1598, SH4_TONGUE.y); LEVEL.grab = {t: SH4_GRAB.spit - 1};
    const songs = [], ss = SND.setSong; SND.setSong = n => { songs.push(n); return ss(n); };
    go(2); let apex = 1e9, opened = null; for (let t = 0; t < 600 && LEVEL.fly; t++) { go(1, t > 40 ? ['ArrowRight'] : []); apex = Math.min(apex, feet()); if (P.chute && opened === null) opened = feet(); }
    SND.setSong = ss; return { apex, opened, songs, home: !!LEVEL.home, feet: feet(), x: Math.round(P.x), lid: !!LEVEL.lid }; });
  check('out: high over the plateau, falling, Jelly opens (the Shallows\' own song comes back); he steers down and lands on the plateau, past the well',
    r.apex < 110 && r.opened !== null && r.opened < 160 && r.songs.includes('shallows') && r.home && (r.feet === 300 || r.feet === 200) && r.lid, r);
  await p.evaluate(() => { go(40); }); await shot('birds');
  // HOME: the birds come down round his feet; Jelly floats off his back, takes the conch, flares, puts it in his pack
  r = await p.evaluate(() => { let away = 0, flare = false, around = 0; for (let t = 0; t < 400 && !gameover; t++) { go(1);
      if (JELLY.away) away++; const H = LEVEL.home; if (H && H.t === SH4_HOME.off) around = SH4_BIRDS().map((W, i) => sh4BirdAt(LEVEL, i)).filter(b => b.sit && Math.abs(b.x - P.x) < 50).length;
      if (H && H.t === SH4_HOME.flare[0] + 25) { flare = true; } }
    return { around, away, packed: LEVEL.packed, win, gameover, back: !JELLY.away }; });
  check('home: every bird comes down and stands round his feet; Jelly floats off his back, takes the conch, flares and puts it in his pack, and is back on his back; the level ends',
    r.around === 5 && r.away > 100 && r.packed && r.win && r.gameover && r.back, r);
  await p.evaluate(() => { go(60); }); await shot('end', false);
  r = await p.evaluate(() => { const n = N(); return { password: LEVELS[n].password, name: LEVELS[n].name, next: LEVELS[n + 1].L === TA }; });
  check('the level: THE CONCH, password CONCH, after the spouts', r.password === 'CONCH' && r.name === 'THE CONCH' && r.next, r);

  console.log(JSON.stringify(errs));
  await b.close();
})();
