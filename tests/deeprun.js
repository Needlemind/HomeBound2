// The Deep Run, level 3 of the Reef: THE DEEP RUN (game/deeprun.js, its look in game/deeprun-art.js), played with
// real key presses: the drop from black, the quiet, the rumble, Mother out of the black and the music with her (from
// its first bar, on an impact); the
// chase, head down (an autopilot that steers for the gaps and dives hard, as a player on instinct would): through
// their collar at the top of the narrowing, where she wedges and crashes on screen (the camera holds on her), the
// music cut, and fails (gone up into the black); a plain fall loses (she gulps him: back to the last checkpoint); the
// egg in its nook; her colour draining with depth; he rights himself, the kelp in peace from the middle of its lights;
// their hatch wakes; the lock (sealed, drained, the hatch over him open); the pocket; the mural, the old voice, white
// for good; she slides to his back; her door, slow, the Wreck's colours round it; the tunnel, the Wreck's first sight.
//   node tests/deeprun.js     Every line PASS; last line []. Screenshots tests/out/deeprun_*.png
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
    window.fresh = () => { localStorage.clear(); beginLevel(LEVELS.findIndex(l => l.L === DR)); go(1); };
    // mid-chase: she's on, d behind him, at y
    window.midChase = (y, d) => { fresh(); const L = LEVEL; L.t = DR_IN.her + 1; P.x = 155; P.y = y; L.deepest = y; L.her.on = true; L.her.y = y - d; SND.deepRunMusic(1, 4); drFlockReset(L); };
    window.held = () => levelPlay().hold && levelPlay().hold();
    // the autopilot: steer for the nearest gap under the next rock; dive hard unless the gap is too far across
    window.drBot = () => {
      const cx = P.x + 5; let next = null;
      for (const k of DR_ROCKS) { if (k.y >= P.y + P.h - 1 && k.y < P.y + 260) { next = k; break; } }
      let tx = 160;
      if (next) { const y = next.y, row = DR_ROCKS.filter(k => Math.abs(k.y - y) < 30 && k.y >= P.y + P.h - 1);
        const l = drWL(y) + 2, rr = drWR(y) - 2, iv = []; let a = l;
        row.sort((u, v) => u.x - v.x).forEach(k => { if (k.x > a) iv.push([a, Math.min(k.x, rr)]); a = Math.max(a, k.x + k.w); }); if (a < rr) iv.push([a, rr]);
        let best = null, bd = 1e9; for (const [x0, x1] of iv) { if (x1 - x0 < P.w + 6) continue; const c = Math.max(x0 + 8, Math.min(x1 - 8, cx)); if (Math.abs(c - cx) < bd) { bd = Math.abs(c - cx); best = c; } }
        if (best != null) tx = best; }
      else tx = (drWL(P.y + 60) + drWR(P.y + 60)) / 2;
      const keys = []; if (tx < cx - 2) keys.push('ArrowLeft'); if (tx > cx + 2) keys.push('ArrowRight');
      const far = next ? Math.abs(tx - cx) / DR_FALL.steer > (next.y - P.y - P.h) / DR_FALL.boost : false; if (!far) keys.push('Space');
      return keys; };
    // run the autopilot until done() (or the floor), counting gulps and her nearest
    window.runBot = (done, max = 12000) => { const L = LEVEL, s = window.RUN || (window.RUN = { gulps: 0, minD: 1e9, f: 0 });
      for (let f = 0; f < max && L.mode !== 'floor' && !done(); f++) { const g0 = !!L.gulp; go(1, L.gulp ? [] : drBot()); s.f++;
        if (!g0 && L.gulp) s.gulps++; if (L.her.on && !L.her.wedged && !L.gulp) s.minD = Math.min(s.minD, P.y - L.her.y);
        if (L.mode === 'chase' && !L.gulp) { s.n = (s.n || 0) + 1; if (L.birds.slice(0, DR_FLOCK.lead).every(b => b.y > P.y + P.h)) s.ahead = (s.ahead || 0) + 1;
          for (const b of L.birds) for (const k of DR_ROCKS) if (!k.slab && b.x > k.x + 1 && b.x < k.x + k.w - 1 && b.y > k.y + 1 && b.y < k.y + k.h - 1) s.inRock = (s.inRock || 0) + 1; } }
      return s; };
  });
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `deeprun_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 1 THE DROP: from black, head down; the quiet (no music, no her); the rumble; she comes out of the black, the music with her
  r = await p.evaluate(() => { fresh(); const s = {}; s.mode = LEVEL.mode; s.y0 = P.y;
    go(DR_IN.her - 5, ['Space']); s.quiet = !LEVEL.her.on && !SND.deepRunOn; s.fell = Math.round(P.y - s.y0);
    go(10, ['Space']); s.on = LEVEL.her.on; s.music = SND.deepRunOn && SND.song === 'deeprun'; s.d = Math.round(P.y - LEVEL.her.y); s.bleach = +JELLY.bleach.toFixed(3); return s; });
  check('the drop: head down from the start, falling; the quiet (no music, no Mother) till the rumble; she comes, the music with her, out of the black above',
    r.mode === 'chase' && r.fell > 300 && r.quiet && r.on && r.music && r.d > 200 && r.bleach > 0, r);
  await p.evaluate(() => { go(60, ['Space']); }); await shot('drop');

  // 2 THE CHASE, on instinct: the autopilot down the whole run; she never catches him; she wedges in the collar, crashes, the music cut; bleached to 0.85
  await p.evaluate(() => { window.RUN = null; });
  await p.evaluate(() => runBot(() => P.y > DR_ST[2].y0 + 400)); await shot('walls');
  await p.evaluate(() => runBot(() => P.y > DR_ST[3].y0 + 600)); await shot('rage');
  await p.evaluate(() => runBot(() => P.y > DR_YN - 400)); await shot('lights');
  r = await p.evaluate(() => { const s = runBot(() => false); go(40); const L = LEVEL;
    s.leadFrac = +((s.ahead || 0) / s.n).toFixed(2); s.inRock = s.inRock || 0; s.withHim = L.birds.every(b => Math.abs(b.y - P.y) < 120 && Math.abs(b.x - P.x) < 200);
    return { ...s, sec: Math.round(s.f / 60), floor: L.mode === 'floor', crash: !!L.crash, wedged: L.her.wedged, gone: L.her.gone, music: SND.deepRunOn, bleach: +JELLY.bleach.toFixed(2), feet: Math.round(P.y + P.h) }; });
  check('the chase: the whole run diving hard and steering for the gaps, no gulps; she wedges in their collar and crashes, the music cut; she is gone; on the floor, her colour drained to 0.85',
    r.floor && r.gulps === 0 && r.crash && r.wedged && r.gone && !r.music && r.bleach === 0.85 && r.minD > 10, r);
  check('the watchers: all seven down the whole chase with him, three leading ahead (into the gaps) nearly all the time, never through rock',
    r.withHim && r.leadFrac > 0.9 && r.inRock === 0, { withHim: r.withHim, leadFrac: r.leadFrac, inRock: r.inRock });
  console.log(`      (the run: ${r.f} frames, ${r.sec}s at near-full dive; her nearest ${Math.round(r.minD)}px)`);

  // 3 A PLAIN FALL LOSES: no dive, she closes and gulps him; the dark in her, spat out at the last checkpoint, her well above
  r = await p.evaluate(() => { midChase(DR_CP[2] + 300, 90); const s = {}; let t = 0; for (; t < 900 && !LEVEL.gulp; t++) go(1); s.caught = t;
    s.dark = held(); go(DR_GULP.out + 2); s.back = P.y >= DR_CP[2] && P.y < DR_CP[2] + 10; s.above = Math.round(P.y - LEVEL.her.y); s.mode = LEVEL.mode; s.free = !held(); return s; });
  check('a plain fall loses: without the dive she closes and gulps him (held in the dark), then he is back at the last checkpoint, head down, her well above',
    r.caught < 900 && r.dark && r.back && r.above >= 120 && r.mode === 'chase' && r.free, r);

  // 3b FAST: the touch Jump button says FAST while he dives; holding it, the speed's signs race (streaks quicker, longer)
  r = await p.evaluate(() => { midChase(7000, 150); const L = LEVEL; draw(); const s = { label: document.querySelector('#bJ span').textContent };
    go(30); const y0 = L.art.specks[5].y; go(1); s.slow = y0 - L.art.specks[5].y; go(40, ['Space']); const y1 = L.art.specks[5].y; go(1, ['Space']); s.fast = y1 - L.art.specks[5].y;
    s.rush = +L.art.rush.toFixed(2); L.mode = 'floor'; draw(); s.floor = document.querySelector('#bJ span').textContent; return s; });
  check('FAST: the touch Jump button says FAST in the chase (JUMP on the floor); held, the streaks race by much faster than the dive alone',
    r.label === 'FAST' && r.floor === 'JUMP' && r.rush > 0.9 && r.fast > r.slow * 2.5, r);

  // 4 THE EGG: in its nook in the left wall (the walls stretch); steer into it and it's his
  r = await p.evaluate(() => { midChase(DR_NOOK.y0 - 140, 160); const E = LEVEL.eggs.list[0], s = { before: E.got };
    for (let t = 0; t < 120 && !E.got; t++) go(1, ['ArrowLeft']); s.got = E.got; s.kept = eggsTaken(); return s; });
  check('the egg: in its nook in the left wall; steering hard into it, it goes into his pack and is kept', !r.before && r.got && r.kept === 1, r);
  await p.evaluate(() => { midChase(DR_NOOK.y0 - 90, 160); localStorage.clear(); eggsReset(LEVEL.eggs); go(14, ['ArrowLeft']); }); await shot('egg');

  // 4b HER CRASH, SEEN: a quick player well ahead of her; through the collar she charges blind, slams in at the top of
  // the narrowing, on screen, and the camera holds on her; she wrenches free and goes up into the black
  r = await p.evaluate(() => { midChase(DR_JAM.y - 300, 150); const L = LEVEL, s = { seen: 0, her: 0 };
    for (let t = 0; t < 400 && !L.crash; t++) go(1, ['Space', ...(P.x + 5 < 158 ? ['ArrowRight'] : P.x + 5 > 162 ? ['ArrowLeft'] : [])]);
    s.crash = !!L.crash; s.y = Math.round(L.her.y); s.jamY = DR_JAM.y; s.free = DR_CRASH.free; s.gulp = !!L.gulp;
    for (let t = 0; t < DR_CRASH.hold; t++){ go(1, ['Space']); const cy = DR_JAM.y - camY; if (cy > 10 && cy < VH - 30) s.seen++; if (L.her.y + 14 - camY > 0) s.her++; if (t === 20) window.SHOT = true; }
    go(DR_CRASH.gone - DR_CRASH.hold + 5, ['Space']); s.gone = L.her.gone; return s; });
  check('her crash, seen: well behind him, she charges blind into their collar at the top of the narrowing and wedges there on screen, the camera holding on her (he drifts in the quiet) for well over a second and a half; then she is gone',
    r.crash && !r.gulp && r.y === r.jamY - 2 && r.seen > 100 && r.her > r.free + 10 && r.gone, r);
  await p.evaluate(() => { midChase(DR_JAM.y - 300, 150); const L = LEVEL; for (let t = 0; t < 400 && !L.crash; t++) go(1, ['Space']); go(24, ['Space']); }); await shot('crash');

  // 5 THE FLOOR: righted over the chamber; the kelp, in peace, from the middle of its four lights (she reaches, it comes to her, its green flares through her, into his pack)
  r = await p.evaluate(() => { midChase(DR_YN - 1400, 90); window.RUN = null; runBot(() => false); const s = {}; s.mode = LEVEL.mode;
    for (let t = 0; t < 200 && !LEVEL.take; t++) go(1, [P.x + 5 < DR_KELP.x ? 'ArrowRight' : 'ArrowLeft']); s.take = !!LEVEL.take; s.held = held(); return s; });
  check('the floor: he rights himself over the chamber and lands; at the kelp, in the middle of its lights, she takes it (a held moment)', r.mode === 'floor' && r.take && r.held, r);
  await p.evaluate(() => go(DR_TAKE.reach[1])); await shot('kelp');
  await p.evaluate(() => go(DR_TAKE.flare[0] - DR_TAKE.reach[1] + 20)); await shot('flare');
  r = await p.evaluate(() => { const s = { before: SND.song }; go(DR_TAKE.end); return { ...s, got: LEVEL.kelpGot, bleach: +JELLY.bleach.toFixed(2), song: SND.song, stage: SND.whiteStage }; });
  check('the kelp: in his pack; her colour drained to 0.9', r.got && r.bleach === 0.9, r);
  check('the music: silent from her crash until the kelp is his, then the white theme begins: glass over a drone, muffled under the water', r.before === 'deeprun' && r.song === 'white' && r.stage === 0, r);

  // 6 IN PEACE: no Mother on the floor; standing about, nothing comes; their hatch in the east wall wakes and opens
  r = await p.evaluate(() => { const s = {}; go(400); s.gulp = !!LEVEL.gulp; s.free = !held(); s.mother = LEVEL.her.gone; s.open = DR_HATCH.open; s.mode = LEVEL.mode; return s; });
  check('in peace: standing about by the kelp, nothing comes for him (Mother gone); their hatch has woken and slid open', !r.gulp && r.free && r.mother && r.open === 1 && r.mode === 'floor', r);
  await p.evaluate(() => go(1)); await shot('hatch');

  // 7 THE LOCK: in through the hatch (crouched); it seals behind him; the water drains; the hatch over him opens; dry
  r = await p.evaluate(() => { const s = {}; for (let t = 0; t < 300 && !LEVEL.lock; t++) go(1, P.x + 5 > DR_CRAWL.x0 - 8 ? ['ArrowRight', 'ArrowDown'] : ['ArrowRight']);
    s.lock = !!LEVEL.lock; s.held = held(); s.wet0 = inLevelWater(); go(DR_LOCK.shut[1] + 2); s.shut = DR_HATCH.open === 0; s.birdsIn = LEVEL.birds.every(b => b.x > DR_HATCH.x0 + 5);
    go(DR_LOCK.drain[0] + 40 - DR_LOCK.shut[1] - 2); window.SHOT = 1; return s; });
  await shot('drain');
  r = { ...r, ...(await p.evaluate(() => { go(DR_LOCK.end); return { dry: !inLevelWater(), done: LEVEL.lockDone, open2: DR_HATCH2.open === 1, free: !held(), song: SND.song, stage: SND.whiteStage }; })) };
  check('the lock: all the way in, the hatch seals behind him (held), the watchers in with him; the water drains away; the hatch over him slides open; dry air; the white theme clear',
    r.lock && r.held && r.wet0 && r.shut && r.birdsIn && r.dry && r.done && r.open2 && r.free && r.song === 'white' && r.stage === 1, r);

  // 8 THE POCKET: up the shaft, onto the makers' flat floor
  r = await p.evaluate(() => { for (let t = 0; t < 300 && !LEVEL.inPocket; t++) go(1, t % 30 < 10 ? ['ArrowRight', 'Space'] : ['ArrowRight']); return { pocket: LEVEL.inPocket, feet: Math.round(P.y + P.h), floor: DR_PK.floor }; });
  check('the pocket: up the shaft through the open hatch, onto the makers\' flat floor', r.pocket && r.feet === r.floor, r);
  await shot('pocket');

  // 9 THE MURAL: the kelp in; the ping; the old voice ("ARE YOU QUICK ENOUGH?"); white, for good; kept; she slides to his back
  r = await p.evaluate(() => { for (let t = 0; t < 400 && !LEVEL.mural; t++) go(1, ['ArrowRight']); const s = { mural: !!LEVEL.mural, held: held() };
    s.stage0 = SND.whiteStage; go(DR_END.voice[0] + 30); s.stage = SND.whiteStage; s.voice = !!LEVEL.voice && DR_VOICE.text === 'ARE YOU QUICK ENOUGH?'; s.found = muralFound(2); return s; });
  check('the mural: at it he stops (held); the kelp is found and kept; the old voice: ARE YOU QUICK ENOUGH?', r.mural && r.held && r.voice && r.found, r);
  check('the music: as she lights the mural with the last of her colour, the white theme whole (the horn, the heartbeat)', r.stage0 === 1 && r.stage === 2, r);
  r = await p.evaluate(() => { const B = LEVEL.birds; return { up: B.every(b => b.up), onFloor: B.every(b => Math.abs(b.y - DR_PK.floor) < 1 && b.x > DR_SHAFT.x1 && b.x < P.x + 5), facing: B.every(b => b.face) }; });
  check('the watchers: up out of the shaft into the pocket, all seven, on the makers\' floor behind him, watching him', r.up && r.onFloor && r.facing, r);
  await shot('mural');
  r = await p.evaluate(() => { go(DR_END.end - DR_END.voice[0] - 30 + 2); const s = { bleach: JELLY.bleach, slide: !!LEVEL.slide };
    go(DR_SLIDE + 2); s.helm = LEVEL.helm; s.away = JELLY.away; s.free = !held(); return s; });
  check('…white for good; she slides off his helmet onto his back, and he is free to go', r.bleach === 1 && r.slide && r.helm === false && !r.away && r.free, r);

  // 10 HER DOOR, slow (half her speed): held while she reaches; then it opens
  r = await p.evaluate(() => { const s = {}; for (let t = 0; t < 400 && !(DR_DOOR.reach > 0); t++) go(1, ['ArrowRight']); let t = 0;
    for (; t < 300 && DR_DOOR.reach < 1; t++){ go(1); if (t === 20) s.held = held(); } s.reachT = t; go(30); return s; });
  await shot('door');
  r = { ...r, ...(await p.evaluate(() => { let t = 0; for (; t < 200 && DR_DOOR.h > 0; t++) go(1); return { open: DR_DOOR.h <= 0 }; })) };
  check('her door: she reaches slowly (held still), and it opens', r.held && r.reachT > 60 && r.open, r);

  // 11 THE TUNNEL, the lip: the camera goes out to the Wreck's first sight; the level won
  r = await p.evaluate(() => { const s = {}; let t = 0; for (; t < 600 && !LEVEL.end; t++) go(1, ['ArrowRight']); s.end = !!LEVEL.end; const c0 = camX;
    go(DR_VIEW.pan + 10); s.panned = Math.round(camX - c0); return s; });
  await shot('wreck');
  r = { ...r, ...(await p.evaluate(() => { const song = SND.song; go(DR_VIEW.fade[1]); return { won: gameover && win, song }; })) };
  check('the tunnel to the lip: the camera goes out to the Wreck\'s first sight, the white theme still playing; the level won', r.end && r.panned > 40 && r.won && r.song === 'white', r);
  r = await p.evaluate(() => ({ ahead: LEVEL.birds.every(b => b.x > P.x + 40) }));
  check('the watchers fly on ahead of him, out of the tunnel', r.ahead, r);

  // 12 THE DOOR\'S PACE, measured: her reach at half speed (about 80 frames)
  r = await p.evaluate(() => { fresh(); const L = LEVEL; L.mode = 'floor'; L.kelpGot = true; L.inPocket = true; L.muralDone = true; L.helm = false; L.safe = true; L.her.gone = true; JELLY.away = false; DR_DOOR.near = 30;
    P.x = 640; P.y = DR_PK.floor - P.h; P.grnd = true; let t = 0; for (; t < 200 && !(DR_DOOR.reach > 0); t++) go(1, ['ArrowRight']);
    let n = 0; for (; n < 300 && DR_DOOR.reach < 1; n++) go(1); return { n }; });
  check('her door is slow now: her reach takes about twice as long as before (70–90 frames)', r.n >= 70 && r.n <= 90, r);

  // the music, heard (a real audio clock): her song runs silent from the level's start; as she comes it starts again
  // from its first bar (it woke mid-phrase, at bar 3 on a first play, anywhere after a restart), and on a restart too
  { const b2 = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const q = await b2.newPage();
    q.on('pageerror', e => errs.push('audio: ' + e.message));
    await q.addInitScript(() => { window.requestAnimationFrame = () => 0; }); await q.goto(GAME); await q.waitForTimeout(300);
    await q.evaluate(() => { SND.start(); localStorage.clear(); beginLevel(LEVELS.findIndex(l => l.L === DR)); update(); });
    const arrive = () => q.evaluate(() => { const before = SND.songPos(); LEVEL.t = DR_IN.her - 1; update(); update(); return { before: +before.toFixed(2), at: +SND.songPos().toFixed(2), on: SND.deepRunOn, song: SND.song }; });
    await q.waitForTimeout(2600); const first = await arrive();
    await q.evaluate(() => reset()); await q.waitForTimeout(3700); const again = await arrive();
    await b2.close();
    check('the music: the silent run had gone on (over 2 s), and as she comes her song starts again from its first bar; after a restart too',
      first.before > 2 && first.at < 0.4 && first.on && first.song === 'deeprun' && again.before > 3 && again.at < 0.4 && again.on, { first, again }); }

  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
