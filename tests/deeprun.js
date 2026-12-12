// The Deep Run, level 3 of the Reef: THE DEEP RUN (game/deeprun.js, its look in game/deeprun-art.js), played with
// real key presses: the drop from black, the quiet, the rumble, Mother out of the black and the music with her; the
// chase, head down, to the narrows (an autopilot that steers for the gaps and dives hard, as a player on instinct
// would): she wedges, crashes, the music cut; a plain fall loses (she gulps him: back to the last checkpoint); the egg
// in its nook; her colour draining with depth; he rights himself, the kelp from the middle of its lights, her lunge
// (caught in the open: gulped, back by the kelp; in the crawl space: her jaws slam at its mouth); the pocket; the
// mural, the old voice, white for good; she slides to his back; her door, slow; the tunnel, the Wreck's first sight.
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

  // 2 THE CHASE, on instinct: the autopilot down the whole run; she never catches him; she wedges at the narrows, crashes, the music cut; bleached to 0.85
  await p.evaluate(() => { window.RUN = null; });
  await p.evaluate(() => runBot(() => P.y > DR_ST[2].y0 + 400)); await shot('walls');
  await p.evaluate(() => runBot(() => P.y > DR_ST[3].y0 + 600)); await shot('rage');
  await p.evaluate(() => runBot(() => P.y > DR_YN - 400)); await shot('lights');
  r = await p.evaluate(() => { const s = runBot(() => false); go(40); const L = LEVEL;
    s.leadFrac = +((s.ahead || 0) / s.n).toFixed(2); s.inRock = s.inRock || 0; s.withHim = L.birds.every(b => Math.abs(b.y - P.y) < 120 && Math.abs(b.x - P.x) < 200);
    return { ...s, sec: Math.round(s.f / 60), floor: L.mode === 'floor', crash: !!L.crash, wedged: L.her.wedged, music: SND.deepRunOn, bleach: +JELLY.bleach.toFixed(2), feet: Math.round(P.y + P.h) }; });
  check('the chase: the whole run diving hard and steering for the gaps, no gulps; she wedges in the narrows and crashes, the music cut; on the floor, her colour drained to 0.85',
    r.floor && r.gulps === 0 && r.crash && r.wedged && !r.music && r.bleach === 0.85 && r.minD > 10, r);
  check('the watchers: all seven down the whole chase with him, three leading ahead (into the gaps) nearly all the time, never through rock',
    r.withHim && r.leadFrac > 0.9 && r.inRock === 0, { withHim: r.withHim, leadFrac: r.leadFrac, inRock: r.inRock });
  console.log(`      (the run: ${r.f} frames, ${r.sec}s at near-full dive; her nearest ${Math.round(r.minD)}px)`);

  // 3 A PLAIN FALL LOSES: no dive, she closes and gulps him; the dark in her, spat out at the last checkpoint, her well above
  r = await p.evaluate(() => { midChase(DR_CP[2] + 300, 90); const s = {}; let t = 0; for (; t < 900 && !LEVEL.gulp; t++) go(1); s.caught = t;
    s.dark = held(); go(DR_GULP.out + 2); s.back = P.y >= DR_CP[2] && P.y < DR_CP[2] + 10; s.above = Math.round(P.y - LEVEL.her.y); s.mode = LEVEL.mode; s.free = !held(); return s; });
  check('a plain fall loses: without the dive she closes and gulps him (held in the dark), then he is back at the last checkpoint, head down, her well above',
    r.caught < 900 && r.dark && r.back && r.above >= 120 && r.mode === 'chase' && r.free, r);

  // 4 THE EGG: in its nook in the left wall (the walls stretch); steer into it and it's his
  r = await p.evaluate(() => { midChase(DR_NOOK.y0 - 140, 160); const E = LEVEL.eggs.list[0], s = { before: E.got };
    for (let t = 0; t < 120 && !E.got; t++) go(1, ['ArrowLeft']); s.got = E.got; s.kept = eggsTaken(); return s; });
  check('the egg: in its nook in the left wall; steering hard into it, it goes into his pack and is kept', !r.before && r.got && r.kept === 1, r);
  await p.evaluate(() => { midChase(DR_NOOK.y0 - 90, 160); localStorage.clear(); eggsReset(LEVEL.eggs); go(14, ['ArrowLeft']); }); await shot('egg');

  // 5 THE FLOOR: righted over the chamber; the kelp, from the middle of its four lights (she reaches, it comes to her, its green flares through her, into his pack)
  r = await p.evaluate(() => { midChase(DR_YN - 1400, 90); window.RUN = null; runBot(() => false); const s = {}; s.mode = LEVEL.mode;
    for (let t = 0; t < 200 && !LEVEL.take; t++) go(1, [P.x + 5 < DR_KELP.x ? 'ArrowRight' : 'ArrowLeft']); s.take = !!LEVEL.take; s.held = held(); return s; });
  check('the floor: he rights himself over the chamber and lands; at the kelp, in the middle of its lights, she takes it (a held moment)', r.mode === 'floor' && r.take && r.held, r);
  await p.evaluate(() => go(DR_TAKE.reach[1])); await shot('kelp');
  await p.evaluate(() => go(DR_TAKE.flare[0] - DR_TAKE.reach[1] + 20)); await shot('flare');
  r = await p.evaluate(() => { const s = { before: SND.song }; go(DR_TAKE.end); return { ...s, got: LEVEL.kelpGot, lunge: !!LEVEL.lunge, bleach: +JELLY.bleach.toFixed(2), song: SND.song, stage: SND.whiteStage }; });
  check('the kelp: in his pack; her colour drained to 0.9; her lunge begins', r.got && r.lunge && r.bleach === 0.9, r);
  check('the music: silent from her crash until the kelp is his, then the white theme begins: glass over a drone, muffled under the water', r.before === 'deeprun' && r.song === 'white' && r.stage === 0, r);

  // 6 HER LUNGE, caught in the open: standing about, her jaws come down on him; gulped, back by the kelp, wedged again, the lunge again
  r = await p.evaluate(() => { const s = {}; for (let t = 0; t < DR_LUNGE.hit + 4 && !LEVEL.gulp; t++) go(1); s.gulp = !!LEVEL.gulp && LEVEL.gulp.floor;
    go(DR_GULP.out + 2); s.x = Math.round(P.x); s.byKelp = Math.abs(P.x - (DR_KELP.x - 30)) < 2; s.wedged = LEVEL.her.wedged; s.lunge = LEVEL.lunge && LEVEL.lunge.t < 10; return s; });
  check('her lunge, caught in the open: she breaks through and her jaws come down on him; spat out by the kelp, she is wedged again and the lunge starts over',
    r.gulp && r.byKelp && r.wedged && r.lunge, r);

  // 7 …and escaped: run for the crawl space and duck in; her jaws slam at its mouth; she rises and is gone
  await p.evaluate(() => go(DR_LUNGE.burst - 40, ['ArrowRight']));
  await shot('run');
  r = await p.evaluate(() => { const s = {}; for (let t = 0; t < 200 && LEVEL.lunge && LEVEL.lunge.t < DR_LUNGE.hit + 2; t++) go(1, P.x + 5 > DR_CRAWL.x0 - 6 ? ['ArrowRight', 'ArrowDown'] : ['ArrowRight']);
    s.gulp = !!LEVEL.gulp; s.in = P.x + P.w / 2 >= DR_CRAWL.x0 + 3; s.crouch = P.crouch; return s; });
  check('…escaped: he runs for the crawl space and ducks in; her jaws slam at its mouth, not on him', !r.gulp && r.in && r.crouch, r);
  await shot('slam');
  r = await p.evaluate(() => { for (let t = 0; t < 300 && !LEVEL.safe; t++) go(1, ['ArrowRight', 'ArrowDown']); return { safe: LEVEL.safe, gone: LEVEL.her.gone }; });
  check('…she rises back up the narrows and is gone', r.safe && r.gone, r);

  // 8 THE POCKET: through the crawl, up the shaft, onto the makers' flat floor (dry air)
  r = await p.evaluate(() => { for (let t = 0; t < 200; t++) go(1, ['ArrowRight', 'ArrowDown']);
    for (let t = 0; t < 200 && !LEVEL.inPocket; t++) go(1, t % 30 < 10 ? ['ArrowRight', 'Space'] : ['ArrowRight']); return { pocket: LEVEL.inPocket, feet: Math.round(P.y + P.h), floor: DR_PK.floor }; });
  check('the pocket: through the crawl, up out of the water, onto the makers\' flat floor', r.pocket && r.feet === r.floor, r);
  r = await p.evaluate(() => ({ song: SND.song, stage: SND.whiteStage }));
  check('the music: the white theme clear now in the air, the pads and the flute in', r.song === 'white' && r.stage === 1, r);
  await shot('pocket');

  // 9 THE MURAL: the kelp in; the ping; the old voice ("ARE YOU QUICK ENOUGH?"); white, for good; kept; she slides to his back
  r = await p.evaluate(() => { for (let t = 0; t < 400 && !LEVEL.mural; t++) go(1, ['ArrowRight']); const s = { mural: !!LEVEL.mural, held: held() };
    s.stage0 = SND.whiteStage; go(DR_END.voice[0] + 30); s.stage = SND.whiteStage; s.voice = !!LEVEL.voice && DR_VOICE.text === 'ARE YOU QUICK ENOUGH?'; s.found = muralFound(2); return s; });
  check('the mural: at it he stops (held); the kelp is found and kept; the old voice: ARE YOU QUICK ENOUGH?', r.mural && r.held && r.voice && r.found, r);
  check('the music: as she lights the mural with the last of her colour, the white theme whole (the horn, the heartbeat)', r.stage0 === 1 && r.stage === 2, r);
  r = await p.evaluate(() => { const B = LEVEL.birds; return { up: B.every(b => b.up), onFloor: B.every(b => Math.abs(b.y - DR_PK.floor) < 1 && b.x > DR_SHAFT.x1 && b.x < P.x + 5), facing: B.every(b => b.face) }; });
  check('the watchers: up out of the puddle into the pocket, all seven, on the makers\' floor behind him, watching him', r.up && r.onFloor && r.facing, r);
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

  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
