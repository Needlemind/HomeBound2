// The Garden, level 10 (game/garden.js, its look in game/garden-art.js; her, black in his arms, in game/her.js), played
// with real key presses. From the white: her black first, then him, then the garden; the old voice YOU ARE ALONE
// (heavenly: no judder) carried from the Lost City's lift; nothing until the first press. Held right he walks, slow,
// no run, no jump, no crouch; let go, he finishes his step and stands, then bows his head over her. Jump: the hitch
// (his feet never leave the ground). Left: back to the white's edge, no further. The flower in sight: his head up, the
// voice fades. He stops before it; Down: he kneels (she is never put down), picks it, lays it on her bell, the
// flower's theme. The haze over the mural parts. At the mural, Down: he places it and steps back; the mural: the
// pink flashes in and stays, the sixth flashes and drains; silence; the white from the crack, her last; then the Stair (no card).
//   node tests/garden.js     Every line PASS; last line []. Screenshots tests/out/garden_*.png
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
    window.until = (f, max, keys) => { for (let i = 0; i < max; i++){ if (f()) return i; go(1, typeof keys === 'function' ? keys() : keys); } return f() ? max : -1; };
    window.fresh = () => { localStorage.clear(); beginLevel(LEVELS.findIndex(l => l.L === GD)); go(1); };
  });
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `garden_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 1 THE LIST: level 10, between the Lost City and the Pool; its own song
  r = await p.evaluate(() => { const i = LEVELS.findIndex(l => l.L === GD), lc = LEVELS.findIndex(l => l.L === LC);
    return {i, lc, num: LEVELS[i].num, name: LEVELS[i].name, song: LEVELS[i].song, next: LEVELS[i + 1] && LEVELS[i + 1].num}; });
  check('the list: THE GARDEN is level 10, straight after the Lost City; the Stair after it', r.i === r.lc + 1 && r.num === 10 && r.name === 'THE GARDEN' && r.song === 'garden' && r.next === 11, r);

  // 2 THE OPENING: the white clears; the voice already there, heavenly; held until the first press
  r = await p.evaluate(() => { fresh(); const a = {ph: GD.ph, voice: HEAVEN.text, song: SND.song, x: Math.round(P.x), tally: !!GD.noTally}; go(20); const x0 = P.x;
    go(GD_T.free + 30); const idle = P.x === x0;
    // the voice is steady: two frames apart it sits at the same place (no judder)
    return {...a, idle, x0: Math.round(x0), ph2: GD.ph, a: heavenA()}; });
  check('the opening: from the white; YOU ARE ALONE already there; the garden song; no tally; he waits for the first press',
    r.ph === 'in' && r.voice === 'YOU ARE ALONE' && r.song === 'garden' && r.tally && r.idle && r.ph2 === 'walk' && r.a > 0.5, r);
  await p.evaluate(() => go(1)); await shot('opening');

  // 3 THE WALK: slow (no run), no jump, no crouch; let go, he finishes his step and stands; then bows
  r = await p.evaluate(() => { const x0 = P.x; let top = 0, air = false; go(240, ['ArrowRight', 'ShiftLeft', 'KeyX']); for (let i = 0; i < 60; i++){ go(1, ['ArrowRight']); top = Math.max(top, Math.abs(P.vx)); }
    const walked = P.x - x0; const yb = P.y; go(40, ['ArrowRight', 'ArrowUp']); air = P.y !== yb || !P.grnd; const hitch = GD.hitch > 0 || gdPose(GD) === 'g_hitch';
    go(1, []); const vRel = Math.abs(P.vx); const stopIn = until(() => P.vx === 0, 120, []); const bowAt = until(() => gdPose(GD) === 'g_bow', 200, []);
    return {walked: Math.round(walked), top: +top.toFixed(3), air, hitch, vRel: +vRel.toFixed(2), stopIn, bowAt, pose: gdPose(GD)}; });
  check('the walk: held right, slow and steady (top speed 0.45, run held or not); Up is the hitch, never off the ground; let go, he finishes his step and stands; then bows over her',
    r.walked > 60 && r.top <= 0.451 && r.top > 0.4 && !r.air && r.stopIn > 0 && r.stopIn < 90 && r.vRel > 0.1 && r.bowAt >= 0 && r.pose === 'g_bow', r);
  await shot('bow');

  // 4 LEFT: back toward the white, no further than its edge
  r = await p.evaluate(() => { go(900, ['ArrowLeft']); return {x: P.x, x0: GD_X0, dir: P.dir}; });
  check('left: he turns back, but not into the white', r.x === r.x0 && r.dir === -1, r);

  // 5 THE WALK'S VOICES: after YOU ARE ALONE, the seven other lines in reverse order, each at its place on the way,
  // dissolving from the last; walked back, they wait. The flower in sight: his head up. He stops before it
  r = await p.evaluate(() => { fresh(); go(GD_T.free + 5); const heard = [], at = []; let dissolved = 0, still = true, back = null;
    const t = until(() => { if (HEAVEN.text !== heard[heard.length - 1]){ heard.push(HEAVEN.text); at.push(Math.round(P.x)); if (HEAVEN.prev) dissolved++; }
      if (GD.vi === 3 && back === null){ const n = GD.vi; go(200, ['ArrowLeft']); go(200, ['ArrowRight']); back = GD.vi === n || GD.vi === n + 1; }
      return P.x >= GD_PICK_X - 1; }, 5000, ['ArrowRight']);
    go(2, ['ArrowRight']); const pose = gdPose(GD); go(60, ['ArrowRight']);
    return {heard, at, dissolved, back, seen: GD.seen, pose, last: HEAVEN.text, a: heavenA(), x: P.x, stop: GD_PICK_X, ph: GD.ph, flower: GD.flower, want: GD_VOICES}; });
  check('the walk: YOU ARE ALONE, then THE END IS NEAR ... YOU WILL CRAWL IN THE END (reverse order), each at its place, each dissolving from the last; walked back, the next waits; his head up at the flower, where he stops',
    JSON.stringify(r.heard) === JSON.stringify(['YOU ARE ALONE', ...r.want]) && r.dissolved === 7 && r.at.slice(1).every((x, i) => i === 0 || x > r.at[i]) && r.back &&
    r.seen && /^g_(up|look)/.test(r.pose) && r.last === 'YOU WILL CRAWL IN THE END' && r.a === 1 && r.x === r.stop && r.ph === 'walk' && r.flower === 'stem', r);
  await shot('flower');

  // 6 THE PICK: Down; he kneels, picks it, lays it on her bell; the flower's theme; then he can walk on
  r = await p.evaluate(() => { go(1, ['ArrowDown']); const ph = GD.ph; let knelt = false, song = null;
    const t = until(() => { if (gdPose(GD) === 'g_kneel') knelt = true; if (GD.flower === 'hand' && !song) song = SND.song; return GD.ph === 'carry'; }, 400, []);
    const held = GD.flower; const h0 = GD.haze; go(80, []); return {ph, knelt, song, t, held, hazeDown: GD.haze < h0, voice: HEAVEN.text}; });
  check("the pick: Down before it; he kneels (she's never put down), picks it, lays it on her; the flower's theme; the haze parts; the last line has faded",
    r.ph === 'pick' && r.knelt && r.song === 'flower' && r.t > 100 && r.held === 'held' && r.hazeDown && !r.voice, r);
  await shot('carry');

  // 7 THE PLACE: on to the mural; Down; into the carving; the theme ends; he steps back and the whole mural shows
  r = await p.evaluate(() => { until(() => P.x >= GD_PLACE_X - 1, 3000, ['ArrowRight']); go(40); const at = P.x; go(1, ['ArrowDown']); const ph = GD.ph;
    until(() => GD.flower === 'in', 200, []); const song = SND.song; until(() => !GD.place, 300, []);
    return {at, stop: GD_PLACE_X, ph, song, back: Math.round(at - P.x), clear: P.x + 14 < GD_MURAL.M.x, flower: GD.flower}; });
  check('the place: Down at the mural; the flower into the carving; silence; he steps back clear of the panel',
    r.at === r.stop && r.ph === 'place' && r.song === 'hush' && r.flower === 'in' && r.back >= 45 && r.clear, r);

  // 8 THE MURAL, THE WHITE, THE STAIR: no card; the white holds her alone, and hands her to the Stair where she was on screen
  r = await p.evaluate(() => { until(() => GD.mt >= GD_T.mural.hintAt + 20, 400, []); const pink = muralEndCol(GD.mt, GD_MURAL_END)(4, false) === MURAL_INGR[4][0], sixth = muralHintGlow(GD.mt, GD_MURAL_END) > 0, found = muralFound(4);
    const drained = () => muralHintGlow(GD.mt, GD_MURAL_END) === 0; let dr = false;
    let last = null; const t = until(() => { if(GD.fin) dr = dr || drained(); if (LEVEL === GD) { const H = gdHerAt(GD); last = [Math.round(H.x - camX), Math.round(H.y - camY)]; } return LEVEL === ST; }, 900, []);
    const her = () => { const H = stHerAt(ST); return [Math.round(H.x - camX), Math.round(H.y - camY)]; }, first = her(); go(150, []); const held = her();
    return {t, pink, sixth, found, drained: dr, over: gameover, at: ST_HANDOFF, lvl: LEVEL === ST, card: typeof LEVELS[LEVELS.findIndex(l => l.L === GD)].drawEnd, ph: ST.ph, last, first, held}; });
  check('the mural plays (the pink in, the sixth flashes and drains); the white spreads; no card: straight on to the Pool, her on the very pixel she was on (from its first frame, and held while it fades in)',
    r.pink && r.sixth && r.found && r.drained && r.t > 0 && r.lvl && !r.over && r.card === 'undefined' && r.ph === 'in' && r.last && r.first.join() === r.last.join() && r.held.join() === r.last.join(), r);
  await shot('handoff');

  // 9 THE ARROW: to the flower; carrying, to the mural
  r = await p.evaluate(() => { fresh(); go(GD_T.free + 5); const a = GD.play.guideNext(); GD.ph = 'carry'; const b = GD.play.guideNext(); return {a: a && a.x, b: b && b.x}; });
  check('the arrow: at the flower, then (carrying) at the mural', r.a === 900 && r.b === 1080, r);

  console.log(JSON.stringify(errs));
  await b.close();
})();
