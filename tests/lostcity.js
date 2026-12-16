// The Lost City, area 5 (game/city.js, its look in game/city-art.js; her darkening in game/jelly.js), played with real
// key presses. Chapter 1, THE SEA GATE: from black inside their gate, the boom behind; her door; the lamp-crab hiding;
// the vent's stone carried to its socket and the vent up to the quay; the view from its spot (stood still on) up the great shaft, five times as far (its line, the old voice; a key cuts it short); off the quay's
// end she takes the ring on her own and her grip fails (no chute while he drops), into the dock: crouched, he looks at
// her, a step darker (a saved checkpoint); the pit: one block a block short, two enough, the shelf's pushed too far
// sinks and comes home; out, under the fallen piece on hands and knees, the duct's heavy block pushed through, into its slot, the back of the city waking teal, the step up to the terrace; the climb (the gloams, the jet, the second vent, the running jump), the watchers; the glide past the bells to the lower pier; their lock; down into the deep water.
// Chapter 2, THE DROWNED STREETS: her bell over his helmet (the free swim, no bar), the court's eel stung; breath failing in the crossing (the bar,
// 20 seconds); the race (the shelf's two eels, the long line), the egg there and back on one bar; the sealed hall (the stone, the dome's planted air);
// blackouts (waking in the last room; the stone always home to the bottom); the light-well's glide, their door; the watchers above the water.
// Chapter 3, THE WARREN: the swarm (every one stung, none resting her); the loss (a dud; she darkens); the chase (outrun at a
// run, caught at a walk: back to the loss, never replayed); their duct; the long glide on the void's warm air; lost in the
// void (back to its mouth); the Terraces: chapter 4 (spent on landing, the pit, the egg's hollow, the dead door, the ledges and the grate, the undercroft's loop and its wall of dead doors, the cellar, the shaft's columns, rim ledges, balcony and girder, the court, the hanging terraces, the slip and the catch, the glass lift, the white, the Black Theme, the city beyond in depth).
// Resumed at the dock; Restart back to it.
//   node tests/lostcity.js     Every line PASS; last line []. Screenshots tests/out/lostcity_*.png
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
    window.fresh = (cp = 0) => { localStorage.clear(); lcSaved().cp = cp; saveProgress(); beginLevel(LEVELS.findIndex(l => l.L === LC)); go(1); };
    window.stand = (x, y) => { P.x = x; P.y = y - STAND_H; P.vx = 0; P.vy = 0; P.grnd = true; P.chute = false; P.leaveB = y; P.apexY = P.y;
      camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); };
    window.feet = () => Math.round(P.y + P.h);
    window.until = (f, max, keys) => { for (let i = 0; i < max; i++){ if (f()) return i; go(1, typeof keys === 'function' ? keys() : keys); } return f() ? max : -1; };
    // a jump from where he stands onto a ledge T ({x0, x1, y}), as a player might: some run-up toward it, then Up (held
    // long or short) with the direction from the start or a little late; the first way that lands there (null: none)
    window.hop = (sx, sy, T, dirs = ['ArrowRight', 'ArrowLeft'], runs = [0, 4, 8, 12, 16, 20, 26, 34, 44, 55]) => {
      for (const dk of dirs) for (const run of runs) for (const late of run ? [0] : [0, 4, 8, 12, 16, 20, 26]) for (const hold of [40, 12]) {
        stand(sx, sy); go(2); let off = false; for (let r = 0; r < run; r++){ go(1, [dk]); if (!P.grnd){ off = true; break; } } if (off) continue;
        let i = 0; const keys = () => { const k = []; if (i < hold) k.push('ArrowUp'); if (i >= late) k.push(dk); i++; return k; };
        for (let f = 0; f < 160; f++){ go(1, keys()); if (f > 3 && P.grnd){ if (Math.abs(feet() - T.y) < 1 && P.x + 5 >= T.x0 && P.x + 5 <= T.x1) return {dk, run, late, hold}; break; } } }
      return null; };
  });
  const shot = async n => { await p.evaluate(() => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); }); await p.screenshot({ path: path.join(OUT, `lostcity_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  // 1 THE OPENING: from black, the boom of their gate behind; the card; Jelly sagging, not yet darkened; the grey song
  r = await p.evaluate(() => { fresh(); const a = {song: SND.song, dark: JELLY.dark, sag: JELLY.sag, x: Math.round(P.x), feet: feet()}; go(30);
    return {...a, shook: LEVEL.shake > 0 || LEVEL.t > LC_IN.boom, card: LEVEL.card && LEVEL.card.b}; });
  check('the opening: inside their gate, the boom, the card THE SEA GATE; Jelly sagging, not dark; the grey song',
    r.song === 'grey' && r.dark === 0 && r.sag && r.x === 54 && r.feet === 4200 && r.shook && r.card === 'THE SEA GATE', r);
  await p.evaluate(() => go(120)); await shot('gate');

  // 2 HER DOOR, THE LAMP-CRAB, THE LIFT
  r = await p.evaluate(() => { const t = until(() => LC_DOOR.h <= 0, 900, ['ArrowRight']); return {t, x: Math.round(P.x)}; });
  check('her door in the passage: she opens it', r.t >= 0, r);
  r = await p.evaluate(() => { stand(500, 4200); go(1); const before = LEVEL.crab.st; until(() => P.x > LEVEL.crab.x - 40, 200, ['ArrowRight']); go(4);
    return {before, after: LEVEL.crab.st}; });
  check('the lamp-crab: out, then pulled into its lamp as he comes near', r.before === 'out' && r.after === 'in', r);
  await shot('hall');
  r = await p.evaluate(() => { stand(560, 4200); go(1); const before = LC_VENT_S.k; until(() => P.x > 600, 200, ['ArrowRight']); go(60, ['ArrowRight']);
    const dead = {k: LC_VENT_S.k, feet: feet()};
    stand(470, 4200); go(1); until(() => P.x + 5 > LC_CARRY.stones[0].x + 2, 100, ['ArrowRight']); go(1, ['ArrowDown']); go(2); const took = !!P.carry;
    until(() => P.x + 5 + 9 > LC_SOCK.x - 2, 200, ['ArrowRight']); go(1, ['ArrowDown']); go(2); const seated = !!LC_SOCK.stone;
    go(30); const k = LC_VENT_S.k; until(() => P.x > LC_VENT.x + 4, 100, ['ArrowRight']); let top = feet();
    for (let i = 0; i < 160; i++){ go(1, i > 70 ? ['ArrowRight'] : []); top = Math.min(top, feet()); }
    return {before, dead, took, seated, k, top, feet: feet(), x: Math.round(P.x)}; });
  check("their vent (the Shallows' spout, dry): asleep without its stone; the stone carried to its socket, it blows, up and off onto the quay",
    r.before === 0 && r.dead.k === 0 && r.dead.feet === 4200 && r.took && r.seated && r.k > 0.9 && r.top < 4100 && r.feet === 4100 && r.x >= 640, r);

  // 3 THE VIEW: its spot on the quay (the engine's marks: the pool of light, the eye); walked over, nothing; stood still
  // on, the eye opens and the view goes up the shaft five times as far (its tall picture, built as he came, dropped after)
  // and back; his line, then the old voice; a key cuts it short
  r = await p.evaluate(() => { const mark = VIS.spots.some(s => s.lc && !s.seen);
    until(() => P.x + P.w / 2 >= LC_VISTA.x - 4, 400, ['ArrowRight']); const walked = !LEVEL.view, built = !!LC_ART.tall;
    const t = until(() => !!LEVEL.view, 200, []); const y0 = camY; let top = camY, vtop = camY, line = null, voice = null;
    for (let i = 0; i < 1400 && LEVEL.view; i++){ go(1); top = Math.min(top, camY); if (LEVEL.view) vtop = Math.min(vtop, LEVEL.view.vy);
      const l = lcViewLine(LEVEL); if (l && !l.old && !line) line = l.text; if (l && l.old && !voice) voice = l.text; }
    return {mark, walked, built, t, rise: Math.round(y0 - top), vrise: Math.round(y0 - vtop), line, voice, over: !LEVEL.view, back: Math.round(camY - y0),
      freed: !LC_ART.tall, seen: VIS.spots.find(s => s.lc).seen}; });
  check("the view: a vista's spot; stood still on (the eye's second), up the great shaft five times as far (5250; the world's camera 1050) and back; HOW IS THIS EVEN POSSIBLE?, then the old voice: THE END IS NEAR; its picture dropped",
    r.mark && r.walked && r.built && r.t >= 55 && r.t < 120 && r.vrise >= 5200 && r.rise > 1000 && r.rise <= 1050 && r.line === 'HOW IS THIS EVEN POSSIBLE?' && r.voice === 'THE END IS NEAR' && r.over && Math.abs(r.back) < 4 && r.freed && r.seen, r);
  r = await p.evaluate(() => { fresh(); stand(LC_VISTA.x - 80, 4100); LEVEL.viewed = false; go(90, ['ArrowRight']); return {view: !!LEVEL.view, viewed: LEVEL.viewed, x: Math.round(P.x)}; });
  check('the view: walked straight past, it waits (no view)', !r.view && !r.viewed && r.x > 976, r);
  r = await p.evaluate(() => { fresh(); stand(LC_VISTA.x - 5, 4100); LEVEL.viewed = false; const t0 = until(() => !!LEVEL.view, 150, []); go(60); go(2, ['ArrowRight']); const t = until(() => !LEVEL.view, 80, []);
    return {t0, t}; });
  check('the view: a key cuts it short', r.t0 > 0 && r.t >= 0 && r.t < 70, r);
  r = await p.evaluate(() => { fresh(); LEVEL.t = 400; stand(LC_VISTA.x - 40, 4100); LEVEL.viewed = false; go(30); return true; });
  await shot('vista_mark');
  r = await p.evaluate(() => { stand(LC_VISTA.x - 5, 4100); go(40, []); return true; });
  await shot('vista_eye');
  r = await p.evaluate(() => { until(() => !!LEVEL.view, 150, []); go(LC_VW.up * 0.45); return true; });
  await shot('view_rise');
  r = await p.evaluate(() => { go(LC_VW.up * 0.55 + LC_VW.line + 20); return true; });
  await shot('view_line');
  r = await p.evaluate(() => { go(LC_VW.voice - LC_VW.line); return true; });
  await shot('view');

  // 4 THE SWING FAILS: off the quay's end she takes the ring; held, trembling; slips; no chute; into the dock; he looks at her
  r = await p.evaluate(() => { fresh(); LEVEL.viewed = true; stand(1300, 4100); const ph = new Set(); let chute = false;
    until(() => !!LEVEL.loss, 200, () => P.grnd && P.x > 1360 ? ['ArrowRight', 'Space'] : ['ArrowRight']);
    for (let i = 0; i < 400 && LEVEL.loss; i++){ go(1, LEVEL.loss.ph === 'stun' ? [] : ['Space', 'ArrowRight']); if (LEVEL.loss) ph.add(LEVEL.loss.ph); if (P.chute) chute = true; }
    go(20);
    return {ph: [...ph], chute, feet: feet(), x: Math.round(P.x), cp: LEVEL.cp, saved: JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /prog|save/i.test(k)) || '{}') || '{}'), dark: JELLY.dark, noChute: LEVEL.noChute}; });
  check('the swing fails: shot, pull, draw, hold (trembling), slip; no chute as he drops; into the dock, crouched, he looks at her',
    ['shot', 'pull', 'draw', 'hold', 'hang', 'slip', 'down', 'stun'].every(k => r.ph.includes(k)) && !r.chute && r.feet === 4200 && r.x > 1380 && r.x < 1500, r);
  check('after: a checkpoint (the dock), Jelly a step darker, her chute back', r.cp === 1 && r.dark === 1 && !r.noChute, r);
  r = await p.evaluate(() => { fresh(); LEVEL.viewed = true; stand(1300, 4100); until(() => !!LEVEL.loss, 200, () => P.grnd && P.x > 1360 ? ['ArrowRight', 'Space'] : ['ArrowRight']);
    until(() => LEVEL.loss && LEVEL.loss.ph === 'hang', 100, []); const n0 = LEVEL.loss.k, x0 = P.x, y0 = P.y; let pose = 0, n = 0, moved = 0;
    while (LEVEL.loss && LEVEL.loss.ph === 'hang'){ go(1, n % 2 ? ['ArrowLeft', 'Space'] : ['ArrowRight', 'ArrowUp']); n++; if (!LEVEL.loss || LEVEL.loss.ph !== 'hang') break; if (abilityFirst('pose') === 'hang') pose++; moved = Math.max(moved, Math.abs(P.y - (LC_RING.y + 22))); }
    return {n, pose, moved, dx: Math.round(Math.abs(P.x - (LC_RING.x - 5)))}; });
  check('the dangle: before her grip gives he hangs under the ring a while (arms up), keys or not, swinging in to rest under it',
    r.n >= 60 && r.pose === r.n - 1 && r.moved <= 8.5 && r.dx <= 2, r);
  r = await p.evaluate(() => { fresh(); LEVEL.viewed = true; stand(1300, 4100); until(() => !!LEVEL.loss, 200, () => P.grnd && P.x > 1360 ? ['ArrowRight', 'Space'] : ['ArrowRight']);
    until(() => LEVEL.loss && LEVEL.loss.ph === 'hold', 100, []); go(12); return true; });
  await shot('ring');
  r = await p.evaluate(() => { until(() => LEVEL.loss && LEVEL.loss.ph === 'stun' && LEVEL.loss.k > 40, 300, []); return {spr: GAME.heroSprites() !== GAME.heroSprites.__none}; });
  await shot('dock');

  // 5 RESUMED at the dock: there, dark, the card
  r = await p.evaluate(() => { fresh(1); return {x: Math.round(P.x), feet: feet(), dark: JELLY.dark, card: LEVEL.card && LEVEL.card.b, viewed: LEVEL.viewed}; });
  check('resumed: at the dock, Jelly a step darker (no view, no ring)', r.x === 1440 && r.feet === 4200 && r.dark === 1 && r.viewed, r);

  // 6 THE PIT: the dock's block pushed under the gap; a block short; the shelf's pushed on to it: out
  r = await p.evaluate(() => { stand(1384, 4200); const t = until(() => LC_B2.x >= LC_STACK - 0.5, 400, ['ArrowRight']); go(20, ['ArrowRight']);
    return {t, x: LC_B2.x, step: lcPitStep()}; });
  check("the pit: the dock's block pushed east, against the shelf, under the gap", r.t >= 0 && Math.abs(r.x - 1480) < 0.5 && r.step === 1, r);
  r = await p.evaluate(() => { stand(1484, 4180); let best = 4200; for (let i = 0; i < 60; i++){ go(1, i < 20 ? ['ArrowLeft', 'Space'] : ['ArrowRight']); best = Math.min(best, feet()); } return {best}; });
  check('one block high: a block short of the far quay', r.best > 4100, r);
  r = await p.evaluate(() => { stand(1630, 4180); const t = until(() => LC_B1.x <= 1466, 600, ['ArrowLeft']); go(60);
    return {t, x: LC_B1.x, y: LC_B1.y, sink: LC_B1.sink}; });
  check("the shelf's block pushed too far: off the dock's, onto the floor, it sinks", r.t >= 0 && r.sink > 0, r);
  r = await p.evaluate(() => { go(80); return {x: LC_B1.x, y: LC_B1.y, sink: LC_B1.sink}; });
  check('and comes back home, on the shelf', r.x === 1600 && r.y === 4160 && !r.sink, r);
  r = await p.evaluate(() => { stand(1630, 4180); const t = until(() => LC_B1.x <= 1482, 600, ['ArrowLeft']); go(30);
    return {t, x: LC_B1.x, y: LC_B1.y, step: lcPitStep()}; });
  check("pushed onto the dock's block, two high", r.t >= 0 && r.y === 4160 && r.step === 2, r);
  await shot('pit');
  r = await p.evaluate(() => { stand(1503, 4180); go(1);
    for (let i = 0; i < 80 && feet() !== 4160; i++) go(1, i < 14 ? ['ArrowLeft', 'Space'] : ['ArrowLeft']);
    const on = feet(); go(4);
    for (let i = 0; i < 80 && !(P.grnd && feet() === 4100); i++) go(1, ['ArrowRight', 'Space']);
    return {on, feet: feet(), x: Math.round(P.x)}; });
  check('up the two and out onto the far quay', r.on === 4160 && r.feet === 4100 && r.x >= 1490, r);

  // 6b THE CRAWL: under the fallen piece only on hands and knees (walking, he stops at it; jumping can't clear it)
  r = await p.evaluate(() => { stand(1960, 4100); go(1); go(120, ['ArrowRight']); const walked = Math.round(P.x + P.w);
    stand(1960, 4100); go(1); for (let i = 0; i < 160; i++) go(1, P.grnd && i % 30 === 0 ? ['ArrowRight', 'Space'] : ['ArrowRight']); const jumped = Math.round(P.x + P.w);
    stand(1960, 4100); go(1); const t = until(() => P.x > LC_CRAWL.x1 + 2, 600, () => P.x < LC_CRAWL.x1 - 2 ? ['ArrowRight', 'ArrowDown'] : ['ArrowRight']);
    go(20, ['ArrowRight']); return {walked, jumped, t, crouch: P.crouch, feet: feet(), x0: LC_CRAWL.x0}; });
  check('the crawl: walking or jumping, he stops at the fallen piece; on hands and knees under it, out the far side, standing',
    r.walked <= r.x0 + 1 && r.jumped <= r.x0 + 1 && r.t >= 0 && !r.crouch && r.feet === 4100, r);
  await shot('crawl');

  // 7 THE DUCT: too low to jump in, its block heavy, pushed on through in heaves; into its slot: the step to the terrace
  r = await p.evaluate(() => { stand(2190, 4100); go(1); const jump = (() => { for (let i = 0; i < 60; i++) go(1, ['ArrowRight', 'Space']); return Math.round(P.x); })();
    stand(2190, 4100); go(1); let a = null; const t0 = LEVEL.t; const vs = []; let last = LC_B3.x;
    const t = until(() => lcB3Seated(), 3000, () => { vs.push(LC_B3.x - last); last = LC_B3.x; return ['ArrowRight']; });
    const moving = vs.filter(v => v > 0), avg = moving.length ? (LC_B3.x - 2226) / vs.length : 0;
    const xs = []; { let x = 2226; for (const v of vs){ x += v; xs.push(x); } }
    const pace = (a, b) => { const i = xs.findIndex(x => x >= a), j = xs.findIndex(x => x >= b); return +((b - a) / Math.max(1, j - i)).toFixed(3); };
    const early = pace(2226, 2286), late = pace(LC_SLOT.x0 - 80, LC_SLOT.x0 - 20);
    go(10); const glow0 = !!LEVEL.glow; go(160); const k = lcGlowK(LEVEL), wake = LEVEL.wake;
    return {jump, t, avg: +avg.toFixed(3), early, late, max: +Math.max(...vs).toFixed(2), glow0, k, wake, by: Math.round(LC_B3.y + 20)}; });
  check("the duct: its block heavy, pushed in heaves (well under the pit's pace at first), easier the further it goes; out, and into its slot", r.jump <= 2216 && r.early < 0.3 && r.late > 0.4 && r.late > r.early * 1.6 && r.by === 4108, r);
  check("seated: the back of the city wakes, her teal light out along it", r.glow0 && r.k === 1 && r.wake >= 3200, r);
  await shot('duct');
  r = await p.evaluate(() => { stand(2440, 4100); go(1); let terr = 0; for (let i = 0; i < 120 && !terr; i++){ go(1, ['ArrowRight', 'Space']); if (P.grnd && feet() === LC_TERR.y) terr = 1; }
    lcSet(true, true, false, false)(LEVEL); stand(2440, 4100); go(1); let without = 0; for (let i = 0; i < 160; i++){ go(1, i % 25 < 15 ? ['ArrowRight', 'Space'] : ['ArrowRight']); if (P.grnd && feet() === LC_TERR.y) without = 1; }
    lcSet(true, true, true, false)(LEVEL); return {terr, without}; });
  check('the block in its slot is the step up to the terrace (without it, out of reach)', r.terr === 1 && r.without === 0, r);

  // 8 THE CLIMB (the owner's: a tall city, all her powers used before they're taken): the first gloam, dropping on him
  // out of the crawl, stung and gone; one she's too tired to sting slaps his helmet, splats and climbs back
  r = await p.evaluate(() => { fresh(1); lcSet(true, true, false, false)(LEVEL); stand(2156, 4100); P.dir = 1; go(1); const G = () => LEVEL.gloams[0], seen = []; let push = 0, lash = 0;
    for (let i = 0; i < 400; i++){ go(1); push = Math.max(push, P.push || 0); lash = Math.max(lash, STING.lashes.length); if (seen[seen.length - 1] !== G().mode) seen.push(G().mode); if (G().mode === 'gone') break; }
    const gone = G().mode; lcGloamsReset(LEVEL, true); return {seen: seen.join(','), push, lash, gone, kept: LEVEL.gloams[0].mode}; });
  check('the first gloam: it wakes as he comes out from under the fallen dome, drops toward him; her sting: it shrinks and fades, gone (and stays gone)',
    r.seen === 'wake,drop,stung,gone' && r.push === 0 && r.lash > 0 && r.kept === 'gone', r);
  await p.evaluate(() => { fresh(1); lcSet(true, true, false, false)(LEVEL); stand(2156, 4100); P.dir = 1; go(1); const G = LEVEL.gloams[0]; until(() => G.mode === 'drop' && G.y > 4040, 200, []); });
  await shot('gloam');
  r = await p.evaluate(() => { fresh(1); lcSet(true, true, false, false)(LEVEL); stand(2156, 4100); P.dir = 1; go(1); JELLY.sting = 1.2; const G = () => LEVEL.gloams[0], seen = []; let push = 0;
    for (let i = 0; i < 500; i++){ go(1); JELLY.sting = Math.max(JELLY.sting, 1.2); push = Math.max(push, P.push || 0); if (seen[seen.length - 1] !== G().mode) seen.push(G().mode); if (seen.length > 5 && G().mode === 'hang') break; }
    return {seen: seen.join(','), push, y: G().y, roof: G().cfg.roof}; });
  check('too tired to sting: it slaps his helmet (a shove, never a life), splats, and pulls itself back up to its roof',
    r.seen === 'wake,drop,slap,splat,climb,hang' && r.push > 0 && r.y === r.roof, r);

  // the jet beside the second tier lifts a stone, never him; the stone up it onto the tier, he jumps up after it, seats it
  r = await p.evaluate(() => { fresh(1); lcSet(true, true, true, true)(LEVEL); const st = LC_CARRY.stones[1];
    stand(2505, LC_TERR.y); P.dir = 1; go(1); let top = feet(); for (let i = 0; i < 60; i++){ go(1, ['ArrowRight']); top = Math.min(top, feet()); }
    const him = top;
    stand(2560, LC_TERR.y); P.dir = 1; go(1); until(() => P.x + 5 > st.x + 2, 60, ['ArrowRight']); go(2); go(1, ['ArrowDown']); go(2); const took = !!P.carry;
    until(() => P.x <= 2512, 200, ['ArrowLeft']); go(1, ['ArrowRight']); go(2); go(1, ['ArrowDown']); go(2); const put = !P.carry;
    let sTop = 9999; for (let i = 0; i < 120; i++){ go(1); sTop = Math.min(sTop, st.y + 9); }
    const onT2 = Math.round(st.y + 9) === LC_T2.y && st.x + 8 <= LC_T2.x1 + 1;
    stand(2532, LC_TERR.y); go(1); go(1, ['ArrowLeft', 'Space']); until(() => P.grnd, 80, ['ArrowLeft']); const up = feet();
    until(() => Math.abs(P.x + 5 - st.x - 4) < 5, 200, () => [st.x + 4 < P.x + 5 ? 'ArrowLeft' : 'ArrowRight']); go(2); go(1, ['ArrowDown']); go(2); const took2 = !!P.carry;
    until(() => P.x + 5 - 7 <= LC_SOCK2.x + 1, 400, ['ArrowLeft']); go(2); go(1, ['ArrowDown']); go(30);
    return {him, took, put, sTop: Math.round(sTop), onT2, up, took2, seated: !!LC_SOCK2.stone, k: LC_V2_S.k}; });
  check('the jet lifts the stone, never him: the stone up it and tipped onto the second tier; he jumps up after it and seats it in its socket; the vent wakes',
    r.him === 4024 && r.took && r.put && r.onT2 && r.up === 3960 && r.took2 && r.seated && r.k > 0.9, r);
  await shot('jet');
  r = await p.evaluate(() => { stand(2200, LC_T2.y); go(1); let top = feet(); const t = until(() => P.grnd && feet() === LC_T3.y, 300, () => { top = Math.min(top, feet()); return ['ArrowLeft']; });
    return {t, feet: feet(), x: Math.round(P.x), top}; });
  check('the second vent: walked into, it blows him up against the third tier\'s buttress and over onto it', r.t >= 0 && r.feet === 3840 && r.x < 2150, r);
  await shot('vent2');
  r = await p.evaluate(() => { const land = keys => { stand(2450, LC_T3.y); go(1); for (let i = 0; i < 200 && !(P.grnd && P.x > 2480); i++){ go(1, keys()); if (feet() > 3900) break; } return {feet: feet(), x: Math.round(P.x)}; };
    const walk = land(() => P.x + 5 >= 2464 && P.grnd ? ['ArrowRight', 'Space'] : ['ArrowRight']);
    stand(2200, LC_T3.y); go(1); for (let i = 0; i < 400 && !(P.grnd && P.x > 2480); i++){ go(1, P.x + 5 >= 2464 && P.grnd ? ['ArrowRight', 'Space'] : ['ArrowRight']); if (feet() > 3900) break; }
    return {walk, run: {feet: feet(), x: Math.round(P.x)}}; });
  check('the gap to the high ledge: a walking jump falls short; a running jump clears it', r.walk.feet > 3840 && r.run.feet === 3840 && r.run.x >= 2512, r);
  r = await p.evaluate(() => { lcSet(true, true, true, true, true, true)(LEVEL); lcGloamsReset(LEVEL); stand(2530, LC_HIGH.y); P.dir = 1; go(1); const G = () => LEVEL.gloams[1];
    const t = until(() => G().mode === 'gone', 300, ['ArrowRight']); return {t, push: P.push || 0}; });
  check('the second gloam, under the arch on the high ledge: stung and gone', r.t >= 0, r);
  await shot('high');

  // THE WATCHERS, fully formed now: teal jellyfish waiting where he'll come, flying on ahead as he climbs (calling here
  // as they go), each perch in the open air; a sting startles them
  r = await p.evaluate(() => { const rock = (x, y) => LEVEL.colliders.some(c => c.t === 'g' && x >= c.x - 6 && x < c.x + c.w + 6 && y >= c.y - 8 && y < c.y + c.h + 14);
    const inRock = LC_PERCH.flat().filter(([x, y]) => rock(x, y));
    fresh(1); lcSet(true, true, true, true, true, true)(LEVEL); stand(1440, 4200); go(30); const st0 = LEVEL.flockSt, n = LEVEL.flock.length;
    const calls = []; const was = window.watcherCall; window.watcherCall = (k, ...a) => { calls.push(k); return was(k, ...a); };
    stand(2300, LC_T3.y); go(900); window.watcherCall = was;
    const at = LEVEL.flock.every((W, i) => Math.hypot(W.x - LC_PERCH[3][i][0], W.y - LC_PERCH[3][i][1]) < 6);
    return {inRock, st0, n, st: LEVEL.flockSt, here: calls.includes('here'), at}; });
  check('the watchers: four teal jellyfish, waiting over the dock; on ahead up the climb as he goes (calling), to perches in the open air',
    r.inRock.length === 0 && r.st0 === 1 && r.n === 4 && r.st === 3 && r.here && r.at, r);
  await shot('watchers');

  // 9 THE GLIDE past their hanging bells (sinking under the first, over the second) down onto the lower pier; fallen
  // short, the sump's steps back up
  r = await p.evaluate(() => { stand(2690, LC_HIGH.y); go(1); let under = 0; for (let i = 0; i < 600 && !(P.grnd && P.x > 2720); i++){ go(1, ['ArrowRight']); if (P.x > LC_BELL.x + LC_BELL.w && !under) under = feet(); }
    return {feet: feet(), x: Math.round(P.x), under, y1: LC_BELL.y1}; });
  check('the glide off the high ledge: under the first bell, over the second, down onto the lower pier', r.feet === 4000 && r.x >= 2880 && r.under > r.y1, r);
  await shot('bells');
  r = await p.evaluate(() => { stand(2660, LC_SUMP.y); let f = 0; for (let i = 0; i < 600 && !(P.grnd && feet() === 4000); i++){ const k = ['ArrowRight']; if (P.grnd && (f++ % 30) === 0) k.push('Space'); go(1, k); }
    return {feet: feet(), x: Math.round(P.x)}; });
  check('fallen short into the sump: its steps back up to the pier', r.feet === 4000, r);

  // 10 THEIR LOCK: she opens it; through, down their stair into the deep water; the end
  r = await p.evaluate(() => { stand(2900, 4000); const t = until(() => LC_LOCKDOOR.h <= 0, 600, ['ArrowRight']); return {t}; });
  check('their lock: she opens it', r.t >= 0, r);
  await shot('lock');
  r = await p.evaluate(() => { const t = until(() => LEVEL.cp === LC_CP_STAIR, 400, ['ArrowRight']); const card = LEVEL.card && LEVEL.card.b, saved = lcSaved().cp;
    until(() => LEVEL.helmK >= 1, 200, ['ArrowRight']); return {t, card, saved, helm: LEVEL.helmK, jh: JELLY.helm, air: !!LEVEL.air, fin: !!LEVEL.fin}; });
  check('down their stair into the deep water: THE DROWNED STREETS (a saved checkpoint, the stair); she rises off his pack over his helmet; no bar',
    r.t >= 0 && r.card === 'THE DROWNED STREETS' && r.saved === 2 && r.helm === 1 && r.jh && !r.air && !r.fin, r);
  await shot('ch2_helm');

  // ── CHAPTER 2, THE DROWNED STREETS (game/city-streets.js) ──
  // a route: legs of [direction, where his middle should get to, jump there], each waiting till he's down again
  await p.evaluate(() => { window.route = (legs, max = 3000) => { let t = 0; const log = [];
    for (const [dir, x, jump] of legs){ const key = dir > 0 ? 'ArrowRight' : 'ArrowLeft';
      while (t < max && (dir > 0 ? P.x + 5 < x : P.x + 5 > x)){ go(1, [key]); t++; }
      if (jump){ go(1, [key, 'Space']); t++; while (t < max && !P.grnd){ go(1, [key]); t++; } } else { while (t < max && !P.grnd){ go(1, []); t++; } }
      log.push([Math.round(P.x + 5), feet()]); }
    return {t, log}; };
    window.auto = (n, stop, jumpAt) => { let lx = P.x; for (let i = 0; i < n; i++){ if (stop && stop()) return i; const k = ['ArrowRight'];
      if (P.grnd && (Math.abs(P.x - lx) < 0.01 || (jumpAt && jumpAt()))) k.push('Space'); lx = P.x; go(1, k); } return -1; }; });

  // 11 THE FREE SWIM: no bar, the avenue (water-jumps over the fallen columns), the court; its eel coils, darts, and she
  // stings it from his helmet (gone)
  r = await p.evaluate(() => { fresh(2); go(60); const t = auto(3000, () => P.x + 5 > LS_COURT.x0 + 70);
    const e = LS_EELS[0], t2 = until(() => e.mode === 'stung' || e.mode === 'gone', 300, ['ArrowRight']); const lash = STING.lashes.length > 0 || STING.n > 0;
    go(200, ['ArrowRight']); return {t, t2, mode: e.mode, lash, air: !!LEVEL.air, helm: JELLY.helm, x: Math.round(P.x)}; });
  check('the free swim: no bar; over the columns, down into the court; its eel lunges and she stings it from his helmet (gone)', r.t >= 0 && r.t2 >= 0 && r.mode === 'gone' && r.lash && !r.air && r.helm, r);
  await shot('ch2_court');

  // 12 BREATH FAILS (slow), in the crossing, room 1 up the stair ahead: she slides off his glass onto his pack; he looks
  // back at her; a step darker; the AIR bar fades in, full; a checkpoint (room 1)
  r = await p.evaluate(() => { fresh(2); stand(LS_CROSS.x0 + 10, LS_CROSS.floor); go(1); const t = until(() => !!LEVEL.breath, 300, ['ArrowRight']); const x0 = P.x;
    let looked = false, moved = 0; for (let i = 0; i < LS_LOSS.end + 5; i++){ const held = !!LEVEL.breath; go(1, ['ArrowRight']); if (LEVEL.breath && P.dir !== LEVEL.breath.dir) looked = true; if (held && LEVEL.breath) moved = Math.max(moved, Math.abs(P.x - x0)); }
    return {t, looked, moved, held: moved < 0.01, dark: JELLY.dark, helm: JELLY.helm, air: LEVEL.air && LEVEL.air.o2, cp: LEVEL.cp, saved: lcSaved().cp, lost: LEVEL.breathLost}; });
  check('breath fails in the crossing: held; she slides onto his pack; he looks back at her; a step darker (2); the bar, full; a checkpoint (room 1)',
    r.t >= 0 && r.looked && r.held && r.dark === 2 && !r.helm && r.air > 0.99 && r.cp === 3 && r.saved === 3 && r.lost, r);
  await shot('ch2_bar');
  r = await p.evaluate(() => { fresh(3); stand(4300, LS_CROSS.floor); go(600); const o = LEVEL.air.o2; stand(LS_R1.x0 + 40, LS_R1.floor); go(120); return {o, full: LEVEL.air.o2}; });
  check('his own air: 20 seconds under water (half gone in 10); room 1 fills it', Math.abs(r.o - 0.5) < 0.01 && r.full === 1, r);

  // 13 THE RACE: the short line along the shelf past the eels' conduit; two together, her sting resting, one stung and
  // the other through: a shove and air lost
  r = await p.evaluate(() => { fresh(3); stand(4820, LS_SHELF.y); go(1); JELLY.sting = 0; const hits = []; const was = LEVEL.play.lancerHit;
    LEVEL.play.lancerHit = F => { hits.push(LEVEL.air.o2); was(F); }; let o = 0;
    for (let i = 0; i < 400 && !(LS_EELS[1].mode !== 'hang' && LS_EELS[1].mode !== 'coil' && hits.length); i++){ o = LEVEL.air.o2; go(1, ['ArrowRight']); }
    LEVEL.play.lancerHit = was; return {m1: LS_EELS[1].mode, m2: LS_EELS[2].mode, hits: hits.length, cost: hits.length ? +(o - LEVEL.air.o2).toFixed(2) : 0}; });
  check("the race's short line: the conduit's two eels lunge together; she stings one (it flees), her sting resting, the other gets through: a shove, air lost",
    (r.m1 === 'stung' || r.m1 === 'gone') && r.hits === 1 && r.cost >= 0.15, r);
  // THE MAKERS' CURRENT (the owner's, after the second play): room 1 to room 2 left at each moment of the tide (every
  // 30 frames through its 330): on the surge he arrives with a little of the bar; against it, the short line doesn't
  // arrive. The long line, under the shelf: swept back, he can breathe at the egg room's open water and go again
  r = await p.evaluate(() => { const runs = {short: [], long: []};
    for (const line of ['short', 'long']) for (let w = 0; w < LS_TIDE.period; w += 30){ fresh(3); for (const F of LS_EELS) F.mode = 'gone'; stand(LS_R1.x1 - 12, LS_R1.floor); go(1 + w);
      let mo = 1; const t = auto(2400, () => { mo = Math.min(mo, LEVEL.air.o2); return LEVEL.cp === LC_CP_R2 || LEVEL.air.out > 0; }, line === 'long' ? () => P.x + 5 > 4940 && feet() > LS_R2.floor : null);
      runs[line].push(LEVEL.air.out ? -1 : +mo.toFixed(2)); }
    const best = a => Math.max(...a), outs = a => a.filter(v => v < 0).length; return {short: runs.short.join(' '), long: runs.long.join(' '), sb: best(runs.short), so: outs(runs.short), lb: best(runs.long), lo: outs(runs.long)}; });
  check("the race against the makers' current, the short line: left at the right moment he arrives in room 2 with about a sixth of the bar; at the wrong one he doesn't arrive",
    r.sb >= 0.1 && r.sb <= 0.3 && r.so >= 2, r);
  check("the long line, under the shelf: on one bar at any moment (swept back, a breath at the egg room's open water)", r.lb >= 0.2 && r.lo === 0, r);
  r = await p.evaluate(() => { fresh(2); stand(LS_COURT.x0 + 60, LS_COURT.floor); go(1); let still = 0; for (let i = 0; i < LS_TIDE.period; i++){ const x = P.x; go(1); if (Math.abs(P.x - x) < 0.01) still++; }
    const lee = still; stand(LS_AVE.x0 + 200, LS_AVE.floor); go(1); let lo = 1e9, hi = -1e9; for (let i = 0; i < LS_TIDE.period; i++){ go(1); lo = Math.min(lo, P.x); hi = Math.max(hi, P.x); }
    let tells = 0; for (let i = 0; i < LS_TIDE.period; i++) if (lsTell(i) === 0) tells++;
    return {lee, swept: Math.round(hi - lo), tells}; });
  check("the current: on the avenue it sweeps him to and fro (a surge east, a draw back west); down in the sunken court he's in its lee; one tell a cycle", r.lee >= 300 && r.swept > 60 && r.tells === 1, r);

  // 14 THE EGG, under room 1: down the slabs, to it, back up them into room 1, on one bar
  r = await p.evaluate(() => { fresh(3); stand(4660, LS_R1.floor); go(5); let worst = 1;
    const a = route([[1, 4703, false], [1, 4745, false], [-1, 4740, false], [-1, 4720, false], [-1, 4690, false], [-1, LS_EGG.x, false]]); const got = LC.eggs.list[0].got;
    const b = route([[1, 4690, true], [1, 4722, true], [1, 4762, true], [-1, 4782, true], [-1, 4752, true], [-1, 4716, true]]);
    return {got, t: a.t + b.t, feet: feet(), r1: LS_R1.floor, out: LEVEL.air.out, kept: eggsKept().length}; });
  check("the egg, under room 1: there and back up into room 1 on one bar (in his pack, kept)", r.got && r.t < 1200 && r.feet === r.r1 && !r.out && r.kept >= 1, r);
  await shot('ch2_egg');

  // 15 THE SEALED HALL: too long for one breath (he blacks out, wakes in room 2); the vent's stone (on the bottom below room 2) carried to its
  // mound, seated: the dome fills with air; breathed there, the rest of the hall on one bar; room 3 (a checkpoint)
  r = await p.evaluate(() => { fresh(4); stand(LS_R2.x1 - 12, LS_R2.floor); go(1); const t = auto(2400, () => LEVEL.air.out > 0, () => P.x + 5 > 5950 && feet() > 4000);
    until(() => !LEVEL.air.out, 200, []); return {t, x: Math.round(P.x), feet: feet()}; });
  check('the sealed hall, no stone: too long for one breath; he blacks out and wakes in room 2', r.t > 0 && r.feet === 3990 && r.x > 5120, r);   // (room 2's floor)
  r = await p.evaluate(() => { fresh(4); go(1); until(() => P.x > LS_R2.x1 + 1, 300, ['ArrowRight']); go(2); until(() => P.grnd, 400, []); let mx = 0;
    for (let i = 0; i < 600; i++){ go(1, ['ArrowRight']); mx = Math.max(mx, P.x + 5); } return {mx: Math.round(mx)}; });
  check("the hall's race, without the stone: swept back, he never gets past its first stretch", r.mx < 5330, r);
  // the stone is on the bottom below room 2's east edge: stepped off (stone or not), he lands beside it
  r = await p.evaluate(() => { fresh(4); go(1); const st = {x: Math.round(LS_STONE.x + 4), feet: Math.round(LS_STONE.y + 9)};
    until(() => P.x > LS_R2.x1 + 1, 300, ['ArrowRight']); go(2); const tl = until(() => P.grnd, 400, []); const land = {x: Math.round(P.x + 5), feet: feet()};
    until(() => P.x + 5 >= LS_STONE.x + 4, 100, [LS_STONE.x + 4 > P.x + 5 ? 'ArrowRight' : 'ArrowLeft']); go(1, ['ArrowDown']); go(2);
    return {st, tl, land, took: P.carry === LS_STONE, o: +LEVEL.air.o2.toFixed(2)}; });
  check("the vent's stone on the bottom below room 2: stepped off room 2's edge he sinks and lands beside it, and takes it, the bar barely spent",
    r.st.feet === 4260 && r.land.feet === 4260 && Math.abs(r.land.x - r.st.x) < 24 && r.took && r.o > 0.85, r);
  await p.evaluate(() => { fresh(4); go(1); until(() => P.x > LS_R2.x1 + 1, 300, ['ArrowRight']); go(2); until(() => P.grnd, 400, []); go(20); });
  await shot('ch2_stone');
  r = await p.evaluate(() => { fresh(4); go(1); until(() => P.x > LS_R2.x1 + 1, 300, ['ArrowRight']); go(2); until(() => P.grnd, 400, []);
    until(() => P.x + 5 >= LS_STONE.x + 4, 100, [LS_STONE.x + 4 > P.x + 5 ? 'ArrowRight' : 'ArrowLeft']); go(1, ['ArrowDown']); go(2); const took = P.carry === LS_STONE;
    const t = auto(1200, () => P.grnd && feet() === LS_DOME.mound && P.x + 5 + 9 > LS_SOCK.x - 2); go(1, ['ArrowDown']); go(2); const seated = !!LS_SOCK.stone, o = +LEVEL.air.o2.toFixed(2);
    const tf = until(() => LEVEL.pk >= 1, 400, []); const filled = LEVEL.air.o2; go(80); const breathed = LEVEL.air.o2;
    const hole = (LC.waterHoles(0, 0)[0] || [])[3];   // (its air out of the water's tint, level 4's: the top down to its surface)
    const t2 = auto(1500, () => LEVEL.cp === LC_CP_R3 || LEVEL.air.out > 0, () => P.x + 5 > 5950 && feet() > LS_R3.floor);
    return {took, t, seated, o, tf, filled: +filled.toFixed(2), breathed, hole, t2, out: LEVEL.air.out, cp: LEVEL.cp}; });
  check('the stone carried down the hall (anchored against its race, slow: about a sixth of the bar left) and up the mound, seated: the vent drinks the dome down (about 3s; its air clear of the water), he breathes in it; on to room 3 on one bar (a checkpoint)',
    r.took && r.t > 0 && r.seated && r.o > 0.1 && r.tf > 120 && r.tf < 200 && r.breathed === 1 && r.hole === 79 && r.o < 0.3 && r.t2 > 0 && !r.out && r.cp === 5, r);
  await shot('ch2_dome');
  // a blackout always puts the stone back where it began (the owner's, 2026-12-16): carried, dropped in the hall, or left
  // anywhere on the dome's mound, from any wake (room 2, or anywhere on the mound): home, on the hall's floor, it stays
  // there, nothing in front of it, and he can walk down to it and take it up
  r = await p.evaluate(() => { const out = [], atHome = () => Math.round(LS_STONE.x + 4) === LS_STONE.home.x && Math.round(LS_STONE.y + 9) === LS_STONE.home.y && !LS_STONE.held && !LS_STONE.socket;
    fresh(4); stand(LS_STONE.x + 4 - 5, LS_HALL.floor); go(1); go(1, ['ArrowDown']); go(2); const took = P.carry === LS_STONE;
    const wakes = [[LS_R2.x1 - 12, LS_R2.floor]]; for (let x = LS_DOME.x0 + 2; x <= LS_DOME.x1 - 10; x += 4) wakes.push([x, LS_DOME.mound]);
    for (const [wx, wy] of wakes) for (const how of ['carried', 'dropped', 'mound']){
      fresh(4); LEVEL.pk = 1; stand(wx, wy); go(3);
      if (how === 'carried'){ P.carry = LS_STONE; LS_STONE.held = true; }
      else if (how === 'dropped'){ LS_STONE.x = 5440; LS_STONE.y = LS_HALL.floor - 9; }
      else { LS_STONE.x = Math.min(LS_DOME.x1 - 12, wx + 10); LS_STONE.y = LS_DOME.mound - 9; }
      stand(5800, LS_HALL.floor); LEVEL.air.o2 = 0.005; go(100); until(() => !LEVEL.air.out, 200, []);
      const home = atHome(), carry = !!P.carry; go(1500); const stays = Math.abs(LS_STONE.x + 4 - LS_STONE.home.x) < 4 && Math.round(LS_STONE.y + 9) === LS_STONE.home.y && !LS_STONE.held;   // (the race nudges it a pixel or two, no more)
      if (!home || carry || !stays) out.push({wx, wy, how, home, carry, stays, s: [LS_STONE.x, LS_STONE.y]}); }
    // from the mound's wake, down to it and take it up
    fresh(4); LEVEL.pk = 1; stand(LS_DOME.x0 + 6, LS_DOME.mound); go(3); P.carry = LS_STONE; LS_STONE.held = true; stand(5800, LS_HALL.floor); LEVEL.air.o2 = 0.005; go(100); until(() => !LEVEL.air.out, 200, []);
    const woke = feet() === LS_DOME.mound, sx = LS_STONE.x + 4;
    const t = until(() => P.grnd && feet() === LS_HALL.floor && Math.abs(P.x + 5 - sx) < 3, 900, () => [sx > P.x + 5 ? 'ArrowRight' : 'ArrowLeft']); go(1, ['ArrowDown']); go(2);
    const takes = P.carry === LS_STONE;
    const near = LS_NEAR.filter(([x, kind]) => kind === 'col' && Math.abs(x - LS_STONE.home.x) < 80).map(n => n[0]);   // (no near column standing over it)
    // past the hall (room 3 reached), a blackout with it anywhere: seated, as a Restart there leaves it
    fresh(4); P.carry = LS_STONE; LS_STONE.held = true; LEVEL.cp = LC_CP_R3; stand(5800, LS_HALL.floor); LEVEL.air.o2 = 0.005; go(100);
    return {took, out, woke, t, takes, near, r3: LS_STONE.socket === LS_SOCK}; });
  check("a blackout puts the stone back where it began (the owner's): carried, dropped, or left on the mound, waking in room 2 or anywhere on the mound, it's home on the hall's floor and stays there; he walks down to it and takes it up; past room 3, it's seated",
    r.took && !r.out.length && r.woke && r.t >= 0 && r.takes && !r.near.length && r.r3, r);

  // 16 OUT OF THE FLOOD: dry stairs up from room 3; the light-well, a glide (her chute) to the far ledge; their door (she
  // opens it); on through it: THE WARREN (chapter 3). Fallen into the well: he blacks out, wakes in room 3
  r = await p.evaluate(() => { fresh(5); stand(LS_LIP.x0 + 10, LS_LIP.y); go(1); let chute = false;
    for (let i = 0; i < 900 && !(P.grnd && P.x > LS_LIP.x1); i++){ go(1, ['ArrowRight']); if (P.chute) chute = true; } return {chute, feet: feet(), x: Math.round(P.x)}; });
  check('the light-well: off the lip she opens (her chute, still hers), across to the far ledge', r.chute && r.feet === 3930 && r.x >= 6680, r);   // (the far ledge)
  r = await p.evaluate(() => { const t = until(() => LS_DOORW.h <= 0, 600, ['ArrowRight']); return {t}; });
  check('their door on the far ledge: she opens it', r.t >= 0, r);
  await shot('ch2_door');
  r = await p.evaluate(() => { const t = until(() => !!LEVEL.ch3, 600, ['ArrowRight']); go(60); return {t, card: LEVEL.card && LEVEL.card.b, cp: lcSaved().cp, air: !!LEVEL.air, rest: LC.stingRest}; });
  check('through their door: chapter 3, THE WARREN (its card, a checkpoint); dry, no bar; her sting never rests here', r.t >= 0 && r.card === 'THE WARREN' && r.cp === 6 && !r.air && !r.rest, r);

  // 17 THE WARREN (chapter 3): the swarm out of their heaps, each met by her sting, none resting her; the loss in the
  // gallery (three dud lashes; swamped; she darkens; he breaks free, the checkpoint); the chase at his sprint (outrun at
  // a run, caught at a walk, caught: back to the loss, never replayed), flat out off the void's edge, a handful of them
  // toppling after him; the long glide on the void's warm air; lost in the void: back to its mouth; the Terraces' top tier: the end
  await p.evaluate(() => { window.runEast = (max, stopAt) => { let i = 0;     // east at a run: hop rubble and the pit
    for (; i < max; i++){ const x = P.x + 5; if (stopAt && stopAt()) break;
      const jump = P.grnd && x < LW_VOID.x0 && (LW_RUBBLE.some(([rx]) => rx - x > 6 && rx - x < 22) || (LW_PIT.x0 - x > 2 && LW_PIT.x0 - x < 14));
      go(1, jump ? ['ArrowRight', 'Space'] : ['ArrowRight']); } return i; }; });
  r = await p.evaluate(() => { fresh(6); const n0 = STING.n; let caught = false;
    const t = runEast(2400, () => { if (LEVEL.caught) caught = true; return !!LEVEL.lwLoss; });
    return {t, stings: STING.n - n0, caught, rest: LC.stingRest, x: Math.round(P.x)}; });
  check('the swarm: out of their heaps as he comes, every one met by her sting (15 or more), none rests her, none reaches him; on to the gallery',
    r.t > 0 && r.stings >= 15 && !r.caught && !r.rest && r.x > 8400, r);
  await shot('ch3_swarm');
  r = await p.evaluate(() => { const looked = [], duds = []; let pile = 0, thrown = 0;
    for (let i = 0; i < 170 && LEVEL.lwLoss; i++){ go(1); looked.push(P.dir); if (LEVEL.dud && LEVEL.dud.t === 1) duds.push(LEVEL.dud.k);
      pile = Math.max(pile, (LEVEL.lossPack || []).filter(S => S.ph === 'pile').length); thrown = Math.max(thrown, (LEVEL.thrown || []).length); }
    return {duds, pile, thrown, dark: JELLY.dark, sting: LC.sting, cp: lcSaved().cp, lookedBack: looked.includes(-1), faces: P.dir, over: !LEVEL.lwLoss, chase: !!LEVEL.chase, runT: P.runT}; });
  check('the loss: three dud lashes, each shorter; swamped (12 or more on him); she darkens (3), her sting gone; he looks back; breaks free, throwing them off (the checkpoint); away at a sprint',
    r.duds.length === 3 && r.duds[0] > r.duds[1] && r.duds[1] > r.duds[2] && r.pile >= 12 && r.thrown >= 12 && r.dark === 3 && r.sting === false && r.cp === 7 && r.lookedBack && r.faces === 1 && r.over && r.chase, r);
  r = await p.evaluate(() => { let lead = 999, top = 0; const t = runEast(1500, () => { if (LEVEL.chase && P.x + 5 < LW_VOID.x0) lead = Math.min(lead, P.x - LEVEL.chase.front);
      top = Math.max(top, P.grnd ? Math.abs(P.vx) : 0); return LEVEL.caught || P.x + 5 > LW_VOID.x0 + 6; });
    return {t, caught: !!LEVEL.caught, off: P.x + 5 > LW_VOID.x0, lead: Math.round(lead), top: +top.toFixed(2)}; });
  check('the chase: at his sprint (faster than his run), the rubble hopped, the pit cleared, off the void\'s edge ahead of them', !r.caught && r.off && r.lead > 0 && r.top > 1.9, r);
  r = await p.evaluate(() => { const fallen = new Set(); let tot = 0, teeter = 0; for (let i = 0; i < 160; i++){ go(1, ['ArrowRight']); tot = Math.max(tot, (LEVEL.fallers || []).length);
      for (const S of LEVEL.fallers || []) if (S.ph === 'fall') fallen.add(S.seed); const fell = fallen.size; if (LEVEL.chase && lwSwarmMembers(LEVEL).some(S => S.rot)) teeter++; }
    return {fell: fallen.size, tot, teeter, caught: !!LEVEL.caught, front: LEVEL.chase ? Math.round(LEVEL.chase.front) : null, chute: P.chute}; });
  check('over the edge after him: a handful of them topple into the void, the rest teeter at the lip; he glides on', r.fell >= 5 && r.teeter > 0 && !r.caught && r.chute, r);
  r = await p.evaluate(() => { fresh(7); let t = 0; for (; t < 900 && !LEVEL.caught; t++){ go(1, ['ArrowRight']); if (P.runT > 2) P.runT = 2; }
    const caughtAt = Math.round(P.x); until(() => !LEVEL.caught, 200, []);
    return {t, caughtAt, cp: LEVEL.cp, x: Math.round(P.x), replay: !!LEVEL.lwLoss, lost: LEVEL.stingLost, behind: Math.round(P.x - LEVEL.chase.front)}; });
  check('at a walk they catch him: dragged under, black, back to the loss (not replayed: the chase again, them behind)',
    r.t < 900 && r.caughtAt < 9100 && r.cp === 7 && r.x === 8446 && !r.replay && r.lost && r.behind > 50, r);
  await p.evaluate(() => { fresh(7); go(40); runEast(260); }); await shot('ch3_chase');
  // the glide
  r = await p.evaluate(() => { fresh(7); LEVEL.chase = null; stand(LW_MOUTH.x0 + 10, LW_FLOOR); go(1); let chute = 0, up = 0, t = 0;
    for (; t < 3000; t++){ const y = P.y; go(1, ['ArrowRight']); if (P.chute){ chute++; if (P.y < y - 0.05) up++; } if (P.grnd && P.x > LW_VOID.x0 + 40) break; if (LEVEL.lwFall) break; }
    return {secs: +(chute / 60).toFixed(1), up, feet: feet(), x: Math.round(P.x), fell: !!LEVEL.lwFall}; });
  check('the long glide: off their duct\'s mouth across the inner void, 24 seconds and more under her, carried up in the warm air, down on the Terraces\' tiers',
    r.secs >= 24 && r.up > 150 && !r.fell && r.x >= 11480 && [4400, 4350, 4300].includes(r.feet), r);
  r = await p.evaluate(() => { fresh(7); LEVEL.chase = null; stand(10300, 4000); P.grnd = false; go(1); const t = until(() => !!LEVEL.lwFall, 1500, ['ArrowDown']);
    until(() => !LEVEL.lwFall, 200, []); return {t, x: Math.round(P.x), feet: feet()}; });
  check('lost in the void (let go of her): black, and back on its mouth\'s ledge', r.t >= 0 && r.x === 9730 && r.feet === 3930, r);
  // chapter 4, THE TERRACES (game/city-terraces.js): spent on landing; the first edge (no chute), the pit's block, the
  // egg's hollow; the dead door, the ledges over its wall, the grate under it; the undercroft (its loop, its wall of dead
  // doors, the cellar under it); the shaft (the columns, the rim's ledges, the balcony, the girder); the court; the
  // hanging terraces; the slip, the catch, the glass lift, the white; the one watcher; the city beyond in depth
  r = await p.evaluate(() => { fresh(7); LEVEL.chase = null; stand(LW_TERR[0][0] + 20, LW_TERR[0][1]); go(2); const land = !!LEVEL.ltLand, vx = []; let looked = false;
    for (let i = 0; i < 160; i++){ go(1, ['ArrowRight']); vx.push(Math.abs(P.vx)); if (P.dir < 0) looked = true; }
    return {land, held: vx.slice(0, 100).every(v => v < 0.01), looked, dark: JELLY.dark, noChute: !!LEVEL.noChute, chute: CHUTE.has(), cp: LEVEL.cp, saved: lcSaved().cp, card: LEVEL.card && LEVEL.card.b, flock: LEVEL.flock.length}; });
  check('down on the Terraces: held, she goes black (5), he looks back at her; no chute; THE TERRACES, a checkpoint; one watcher',
    r.land && r.held && r.looked && r.dark === 5 && r.noChute && !r.chute && r.cp === 8 && r.saved === 8 && r.card === 'THE TERRACES' && r.flock === 1, r);
  await shot('ch4_land');
  r = await p.evaluate(() => { fresh(8); stand(LT_TOP.x1 - 20, LT_TOP.y); go(2); let chute = false, crouched = false, looked = false;
    const t = until(() => LEVEL.ltFell && LEVEL.ltFell.ph === 'down', 200, ['ArrowRight']); for (let i = 0; i < 100; i++){ go(1, ['ArrowRight']); if (P.chute) chute = true; if (P.crouch) crouched = true; if (P.dir < 0) looked = true; }
    const done = LEVEL.ltFell.ph === 'done', fx = Math.round(P.x);
    stand(LT_F1.x0 - 14, LT_PIT.floor); go(2); let best = 9999; for (let i = 0; i < 60; i++){ go(1, ['ArrowRight', 'ArrowUp']); best = Math.min(best, feet()); }
    return {t, chute, crouched, looked, done, fx, best}; });
  check('the first edge: stepped off, she doesn\'t open; into the pit, crouched a beat, a look back; the far quay out of a jump from its floor',
    r.t >= 0 && !r.chute && r.crouched && r.looked && r.done && r.fx > 11900 && r.best > 4368, r);
  r = await p.evaluate(() => { fresh(8); LEVEL.ltFellDone = true; stand(LT_BLK.x - 14, LT_PIT.floor); go(2); until(() => LT_BLK.x + 20 >= LT_F1.x0 - 1, 600, ['ArrowRight']);
    const bx = Math.round(LT_BLK.x); stand(LT_BLK.x - 14, LT_PIT.floor); go(2); const t = until(() => P.grnd && feet() === LT_F1.y && P.x > LT_F1.x0, 300, ['ArrowRight', 'ArrowUp']);
    return {bx, t}; });
  check('the pit\'s block, pushed under the far quay\'s face: the step up onto it', r.bx >= 12016 && r.t >= 0, r);
  r = await p.evaluate(() => { fresh(8); LEVEL.ltFellDone = true; stand(LT_CAVE.x1 + 6, LT_PIT.floor); go(2); let thrill = 0, stood = false;
    const t = until(() => LC.eggs.list[1].got, 300, () => { if (JELLY.thrill) thrill++; return ['ArrowDown', 'ArrowLeft']; });
    return {t, got: LC.eggs.list[1].got, thrill, key: LC.eggs.list[1].key}; });
  check('the hollow under the tier (a low hole, crawled): the area\'s second egg; no bright shiver from her now', r.t >= 0 && r.got && !r.thrill && r.key === 'lc1:1', r);
  await shot('ch4_egg');
  r = await p.evaluate(() => { fresh(8); stand(LT_DOOR.x - 60, LT_F1.y); go(2); const t = until(() => !!LEVEL.ltTry, 200, ['ArrowRight']); let maxK = 0, held = 0;
    for (let i = 0; i < 150; i++){ go(1, ['ArrowRight']); if (LEVEL.ltTry){ const T = LT_TRY, u = Math.min(1, LEVEL.ltTry.t / T.reach); maxK = Math.max(maxK, T.k * u); } if (Math.abs(P.vx) < 0.01) held++; }
    until(() => !LEVEL.ltTry, 200, []); const h = LT_DOORD.h, cp = LEVEL.cp; stand(LT_DOOR.x - 60, LT_F1.y); go(2); const again = until(() => !!LEVEL.ltTry, 120, ['ArrowRight']);
    return {t, maxK: +maxK.toFixed(2), held, h, cp, tried: LEVEL.ltTried, again, x: Math.round(P.x)}; });
  check('the dead door: she reaches, slower than ever, and stops short of it; it stays shut; a checkpoint; she doesn\'t try twice',
    r.t >= 0 && r.maxK < 0.7 && r.held > 100 && r.h === 60 && r.cp === 9 && r.tried && r.again < 0, r);
  r = await p.evaluate(() => { fresh(9); const L = LT_LEDGES; stand(L[0][0] - 24, LT_F1.y); go(2);
    for (const [lx] of L){ until(() => P.grnd && P.x + 5 > lx - 6, 200, ['ArrowRight']); go(1, ['ArrowUp']); until(() => P.grnd && P.vy === 0, 120, ['ArrowRight']); }
    until(() => P.x > LT_WALL.x0 + 20, 200, ['ArrowRight', 'ArrowUp']); until(() => P.grnd, 100); const over = {x: Math.round(P.x), feet: feet()};
    const t = until(() => P.grnd && feet() !== LT_U1.y, 400, ['ArrowRight']); const throat = feet();
    for (let i = 0; i < 3 && feet() !== LT_B1.y; i++){ go(3, ['ArrowDown']); until(() => P.grnd, 200, []); } return {over, t, throat, low: feet(), x: Math.round(P.x), K: {u1: LT_U1.y, l2: LT_LOOP[2][1], b1: LT_B1.y}}; });
  check('the long way: up the ledges over the door\'s wall to the terrace above; walked into its break, a ledge in its throat; Down (and down), the lower terrace',
    r.over.feet === r.K.u1 && r.over.x > 12320 && r.t >= 0 && r.throat === r.K.l2 && r.low === r.K.b1, r);
  r = await p.evaluate(() => { fresh(9); stand(LT_GRATE.x0 + 6, LT_F1.y); go(2); go(3, ['ArrowDown']); go(10); const under = feet();
    const t = until(() => P.x > LT_EXIT.x0 + 4, 500, ['ArrowDown', 'ArrowRight']); const u = until(() => feet() === LT_B1.y && P.grnd && P.x > LT_EXIT.x1, 200, ['ArrowRight', 'ArrowUp']);
    return {under, t, u, x: Math.round(P.x)}; });
  check('the hidden way: Down through the broken grate; a crawl under the door; up beyond it', r.under === 4402 && r.t >= 0 && r.u >= 0, r);
  await shot('ch4_grate');
  r = await p.evaluate(() => { fresh(9); const out = {}, LP = LT_LOOP, T = ([x, y, w]) => ({x0: x, x1: x + w, y});   // the loop: from the lower terrace up again
    out.l0 = hop(LP[0][0] - 18, LT_B1.y, T(LP[0])); out.l1 = hop(LP[0][0] + 12, LP[0][1], T(LP[1]), ['ArrowLeft']);
    out.l2 = hop(LP[1][0] + 8, LP[1][1], T(LP[2])); out.up = hop(LP[2][0] + 10, LP[2][1], {x0: LT_U1GAP.x1, x1: LT_DWALL.x0, y: LT_U1.y}, ['ArrowRight']);
    return out; });
  check('the undercroft loops: from the lower terrace, ledges under the break back up to the upper (east of it)', r.l0 && r.l1 && r.l2 && r.up, r);
  r = await p.evaluate(() => { const at = y => { fresh(9); stand(LT_DWALL.x0 - 60, y); go(2); go(160, ['ArrowRight']); return {x: Math.round(P.x + P.w), feet: feet()}; };
    return {low: at(LT_B1.y), high: at(LT_U1.y), shut: [LT_D2D.h, LT_D3D.h], tries: !!LEVEL.ltTry, K: {w: LT_DWALL.x0}}; });
  check('the wall of dead doors: one on each storey, both shut (no reach from her now); neither storey goes on',
    r.low.x <= r.K.w + 1 && r.high.x <= r.K.w + 1 && r.shut.every(h => h === 60) && !r.tries, r);
  r = await p.evaluate(() => { fresh(9); stand(LT_GRATE2.x0 + 8, LT_B1.y); go(2); go(3, ['ArrowDown']); until(() => P.grnd, 200, []); const cellar = feet();
    const t = until(() => P.x > LT_SHAFT.x0 + 10, 700, ['ArrowRight']); return {cellar, t, feet: feet(), ok: cellar === LT_CELLAR.floor && feet() === LT_SHAFT.floor}; });
  check('the hidden way on: Down through the second grate, before the doors; the cellar under them, out onto the shaft\'s floor',
    r.ok && r.t >= 0, r);
  await p.evaluate(() => { fresh(9); stand(LT_CELLAR.x0 + 40, LT_CELLAR.floor); go(30); }); await shot('ch4_cellar');
  r = await p.evaluate(() => { fresh(9); const C = LT_COLS, W = LT_COL_W, out = {}, top = LT_RIM.y, fy = LT_SHAFT.floor - 40;
    out.step = hop(C[0] - 30, LT_SHAFT.floor, {x0: C[0] - 14, x1: C[0], y: fy}, ['ArrowRight']);
    out.c0 = hop(C[0] - 12, fy, {x0: C[0], x1: C[0] + W, y: top}, ['ArrowRight']);
    out.c1 = hop(C[0], top, {x0: C[1], x1: C[1] + W, y: top}, ['ArrowRight']); out.c2 = hop(C[1], top, {x0: C[2], x1: C[2] + W, y: top}, ['ArrowRight']);
    out.f2 = hop(C[2], top, {x0: LT_F2.x0, x1: LT_F2.x1, y: LT_F2.y}, ['ArrowRight']);
    out.back = hop(C[0] + 14, top, {x0: LT_RIM.x0, x1: LT_RIM.x1, y: LT_RIM.y}, ['ArrowLeft']);
    stand(LT_F2.x1 - 20, LT_F2.y); go(2); out.ft = until(() => P.grnd && feet() === LT_FT.y, 300, () => P.grnd && feet() !== LT_FT.y ? ['ArrowRight', 'ArrowUp'] : ['ArrowRight']); go(2); out.cp = LEVEL.cp;
    return out; });
  check('the shaft: up its floor\'s fallen block onto the broken columns, across them by running jumps to the far foot, and up to the far terrace (a checkpoint); from the first, back to the rim',
    r.step && r.c0 && r.c1 && r.c2 && r.f2 && r.back && r.ft >= 0 && r.cp === 10, r);
  r = await p.evaluate(() => { fresh(9); const R = LT_RIMUP, T = ([x, y, w]) => ({x0: x, x1: x + w, y}), out = {};
    out.r0 = hop(R[0][0] - 10, LT_RIM.y, T(R[0]), ['ArrowRight']); out.r1 = hop(R[0][0] + 18, R[0][1], T(R[1]), ['ArrowLeft']);
    out.r2 = hop(R[1][0] + 10, R[1][1], T(R[2]), ['ArrowLeft']); out.hb = hop(R[2][0] + 6, R[2][1], {x0: LT_HB.x0, x1: LT_HB.x1, y: LT_HB.y}, ['ArrowRight']);
    stand(LT_HB.x1 - 20, LT_HB.y); go(2); until(() => !P.grnd, 100, ['ArrowRight']); until(() => P.grnd, 200, []); out.g = feet();
    out.t = until(() => P.x > LT_FT.x0 && P.grnd && feet() === LT_FT.y, 900, () => { const sp = LT_GIRDER.spans.find(([a, b]) => P.x + 5 >= a - 2 && P.x + 5 <= b + 2) || [0, 0];
      return P.grnd && P.x + 10 > sp[1] - 4 && sp[1] < LT_GIRDER.spans[2][1] ? ['ArrowRight', 'ArrowUp'] : ['ArrowRight']; });
    go(2); out.cp = LEVEL.cp; out.gy = out.g === LT_GIRDER.y; return out; });
  check('the hidden way over: up the rim\'s ledges to the balcony; off its lip onto the old girder, across the open shaft, down onto the far terrace (a checkpoint)',
    r.r0 && r.r1 && r.r2 && r.hb && r.gy && r.t >= 0 && r.cp === 10, r);
  await p.evaluate(() => { fresh(10); stand(13200, LT_GIRDER.y); go(20); }); await shot('ch4_girder');
  r = await p.evaluate(() => { fresh(10); stand(LT_FT.x1 - 20, LT_FT.y); go(2); until(() => !P.grnd, 100, ['ArrowRight']); until(() => P.grnd, 200, []);
    const t = until(() => feet() === LT_COURT.floor && P.grnd, 300, ['ArrowRight']); go(500, ['ArrowRight']); const end = Math.round(P.x + P.w);
    const back = hop(LT_COURT.x0 + 40, LT_COURT.floor, {x0: LT_COURT.x0, x1: LT_COURT.x0 + 16, y: LT_COURT.floor - 44}, ['ArrowLeft']);
    const up = hop(LT_COURT.x0 + 8, LT_COURT.floor - 44, {x0: LT_FT.x0, x1: LT_FT.x1, y: LT_FT.y}, ['ArrowLeft']);
    return {t, end, back, up, door: LT_CDOORD.h, shut: end <= LT_CDOOR.x + 1}; });
  check('the sunken court under the hanging terraces: down into it, along it to the crown\'s door, dead; its fallen block the way back up',
    r.t >= 0 && r.shut && r.back && r.up && r.door === 60, r);
  r = await p.evaluate(() => { fresh(10); const D = LT_DECKS, T = i => ({x0: D[i][0], x1: D[i][1], y: D[i][2]}), out = {};
    out.d0 = hop(LT_FT.x0 + 4, LT_FT.y, T(0), ['ArrowRight']);
    for (const i of [1, 2, 3]) out['d' + i] = hop(D[i - 1][0] + 2, D[i - 1][2], T(i), ['ArrowRight'], [0, 20, 40, 55, 70, 85]);
    stand(D[3][1] - 20, D[3][2]); go(2); until(() => !P.grnd, 100, ['ArrowRight']); until(() => P.grnd, 200, []); out.off = feet();
    for (const i of [5, 6]) out['d' + i] = hop(D[i - 1][0] + 2, D[i - 1][2], T(i), ['ArrowRight'], [0, 20, 40, 50, 55, 60, 70, 85]);
    out.crown = hop(D[6][0] + 2, D[6][2], {x0: LT_CROWN.x0, x1: LT_SLIP - 2, y: LT_CROWN.y}, ['ArrowRight'], [40, 50, 55, 60, 65, 70, 80]);
    out.skip = hop(D[2][0] + 2, D[2][2], T(4), ['ArrowRight'], [0, 20, 40, 60, 80, 100]);
    out.offOk = out.off === LT_DECKS[4][2]; return out; });
  check('the hanging terraces: up them to the overlook (a dead end over the light); off its end, down to the next and up again to the crown; the leap past the overlook out of reach',
    r.d0 && r.d1 && r.d2 && r.d3 && r.offOk && r.d5 && r.d6 && r.crown && !r.skip, r);
  await p.evaluate(() => { fresh(10); stand(13900, LT_DECKS[4][2]); go(40); }); await shot('ch4_decks');
  r = await p.evaluate(() => { fresh(10); stand(LT_SLIP - 30, LT_CROWN.y); go(2); const song = SND.song;
    const t = until(() => !!LEVEL.ltEnd, 300, ['ArrowRight']); let away = false, down = false, knelt = false, turned = false, held = 0;
    until(() => LEVEL.ltEnd.ph === 'walk', 400, () => { if (JELLY.away) away = true; if (LEVEL.ltHer && LEVEL.ltHer.down) down = true; if (P.crouch) knelt = true; if (P.dir < 0) turned = true; return ['ArrowRight']; });
    const carry = P.carry === LT_HER && !P.crouch; go(60, ['ArrowLeft']); go(30, ['ArrowLeft', 'ArrowUp']); const stay = P.x >= LT_CROWN.x0;
    const at = until(() => ltAtLift(), 400, ['ArrowRight']); go(2); go(1, ['ArrowUp']); const inn = LEVEL.ltEnd.ph === 'in', hid = PLAY_LC.hidePlayer();
    let rose = 0, still = true; const w = until(() => !!LEVEL.fin, 600, () => { rose = Math.min(rose, LEVEL.ltEnd.oy); const q = LEVEL.ltEnd; if (q.t < LT_RIDE.voice[1] && q.oy !== 0) still = false; return []; }); const white = ltWhite(LEVEL);
    const fin = {still: LEVEL.fin.still, white: LEVEL.fin.white, b: LEVEL.fin.b}; until(() => gameover, 500, []);
    return {song, t, away, down, knelt, turned, carry, stay, at, inn, hid, rose: Math.round(rose), w, white, fin, gameover, win, cp: lcSaved().cp, song2: SND.song, gone: rose < -VH, still, voice: LT_VOICE}; });
  check('the end: she slips off his pack to the stone; he kneels, stands with her in his arms (the crown his now); carries her to the glass lift in the back wall; Up, in; the car still while the old voice says YOU ARE ALONE; it shoots up out of sight; the white, THE GARDEN, under the Black Theme; the level won',
    r.song === 'black' && r.t >= 0 && r.away && r.down && r.knelt && r.turned && r.carry && r.stay && r.at >= 0 && r.inn && r.hid && r.gone && r.w >= 0 && r.white > 0.8
    && r.still && r.voice === 'YOU ARE ALONE' && r.fin.still && r.fin.white && r.fin.b === 'THE GARDEN' && r.gameover && r.win && r.cp === 0 && r.song2 === 'black', r);
  r = await p.evaluate(() => { fresh(10); stand(LT_SLIP - 4, LT_CROWN.y); go(2); until(() => LEVEL.ltEnd && LEVEL.ltEnd.ph === 'walk', 400, []);
    const lab = () => { draw(); return document.querySelector('#bJ span').textContent; }, away = lab();
    for (let i = 0; i < 4; i++){ go(1, ['ArrowDown']); go(3); } const kept = P.carry === LT_HER && LT_HER.held && !P.crouch;
    until(() => ltAtLift(), 400, ['ArrowRight']); go(2); const at = lab();
    for (let i = 0; i < 3; i++){ go(1, ['ArrowDown']); go(3); } const kept2 = P.carry === LT_HER; go(1, ['ArrowUp']); const inn = LEVEL.ltEnd.ph === 'in', after = lab();
    return {away, kept, at, kept2, inn, after}; });
  check('the end: Down never sets her down (she isn\'t a stone); the touch Jump button says UP at the lift\'s door, and only there',
    r.away === 'JUMP' && r.kept && r.at === 'UP' && r.kept2 && r.inn && r.after === 'JUMP', r);
  await p.evaluate(() => { fresh(10); stand(LT_SLIP - 4, LT_CROWN.y); go(2); go(LT_END.walk + 10); }); await shot('ch4_held');
  await p.evaluate(() => { fresh(10); stand(LT_SLIP - 4, LT_CROWN.y); go(2); until(() => LEVEL.ltEnd && LEVEL.ltEnd.ph === 'walk', 400, []); until(() => ltAtLift(), 400, ['ArrowRight']); until(() => (frame >> 4) & 1, 40, []); }); await shot('ch4_door');
  await p.evaluate(() => { fresh(10); stand(LT_SLIP - 4, LT_CROWN.y); go(2); until(() => LEVEL.ltEnd && LEVEL.ltEnd.ph === 'walk', 400, []); until(() => ltAtLift(), 400, ['ArrowRight']); go(2); go(1, ['ArrowUp']); go(150); }); await shot('ch4_alone');
  await p.evaluate(() => { fresh(10); stand(LT_SLIP - 4, LT_CROWN.y); go(2); until(() => LEVEL.ltEnd && LEVEL.ltEnd.ph === 'walk', 400, []); until(() => ltAtLift(), 400, ['ArrowRight']); go(2); go(1, ['ArrowUp']); go(LT_RIDE.go + 8); }); await shot('ch4_lift');
  r = await p.evaluate(() => { fresh(9); stand(12500, LT_B1.y); go(2); LEVEL.ltW.x = P.x - 100; LEVEL.ltW.y = P.y - 58; let near = 9999, far = 0;
    for (let i = 0; i < 400; i++){ go(1, ['ArrowRight']); const d = Math.hypot(LEVEL.ltW.x - P.x - 5, LEVEL.ltW.y - P.y); near = Math.min(near, d); far = Math.max(far, d); }
    return {n: LEVEL.flock.length, near: Math.round(near), far: Math.round(far)}; });
  check('the one watcher: keeps its distance, but keeps up', r.n === 1 && r.near > 60 && r.far < 260, r);
  r = await p.evaluate(() => [8, 9, 10].map(cp => { fresh(cp); go(2); return {cp, dark: JELLY.dark, chute: CHUTE.has(), chase: !!LEVEL.chase, flock: LEVEL.flock.length, card: LEVEL.card && LEVEL.card.b, x: Math.round(P.x), song: SND.song, gw: LEVEL.guideWait}; }));
  check('resumed in chapter 4 (each checkpoint): black, no chute, no chase, the one watcher, THE TERRACES, the Black Theme; the arrow only after forty seconds lost',
    r.every(c => c.dark === 5 && !c.chute && !c.chase && c.flock === 1 && c.card === 'THE TERRACES' && c.song === 'black' && c.gw === 2400), r);
  r = await p.evaluate(() => { fresh(LC_CP_TERR); go(5); let fell = false; const t = until(() => { if (LEVEL.lwFall) fell = true; return fell && !LEVEL.lwFall; }, 2500, ['ArrowLeft']); go(5);
    return {t, fell, x: Math.round(P.x), feet: feet(), want: [LC_CP[LC_CP_TERR].x, LT_TOP.y], noChute: LEVEL.noChute}; });
  check('chapter 4: walked back off the Terraces into the void (no chute), black, and back on their top tier where he landed, not stranded on the mouth', r.fell && r.t >= 0 && Math.abs(r.x - r.want[0]) < 8 && r.feet === r.want[1] && r.noChute, r);
  r = await p.evaluate(() => { fresh(7); go(2); const before = {song: SND.song, gw: LEVEL.guideWait}; LEVEL.chase = null; stand(LW_TERR[0][0] + 20, LW_TERR[0][1]); go(160, ['ArrowRight']); return {before, song: SND.song, gw: LEVEL.guideWait}; });
  check('the Black Theme comes as she goes black on landing (before it, the city\'s); the arrow\'s wait with it', r.before.song === 'city' && r.before.gw === 420 && r.song === 'black' && r.gw === 2400, r);
  r = await p.evaluate(() => { fresh(10); const Ls = LT_ART.layers, o = (cx, cy) => Ls.map(Lr => ltOrigin(Lr, cx, cy).x);
    const a = o(13000, 4100), b = o(13100, 4100), moved = a.map((x, i) => +(x - b[i]).toFixed(1));
    return {n: Ls.length, moved, shows: [ltShows(12000), ltShows(13500), ltShows(11000)]}; });
  check('the city beyond, in depth: three layers, each moving slower than the world the further it is (100 of his: under 100, falling)',
    r.n === 3 && r.moved.every(m => m > 0 && m < 100) && r.moved[0] < r.moved[1] && r.moved[1] < r.moved[2] && r.shows[0] && r.shows[1] && !r.shows[2], r);
  r = await p.evaluate(() => { fresh(5); stand(LS_LIP.x1 + 30, LS_HALL.floor); go(1); let maxX = 0, dry = 0, fast = 0, arrow = 0;
    const t = until(() => { if (!LEVEL.air.out){ maxX = Math.max(maxX, P.x + P.w); if (!inLevelWater()) dry++; if (Math.abs(P.vx) > 0.7) fast++; if (guideNext()) arrow++; }
      return LEVEL.air.out > 0; }, 1400, ['ArrowRight']); until(() => !LEVEL.air.out, 200, []);
    return {t, maxX: Math.round(maxX), dry, fast, arrow, x: Math.round(P.x), feet: feet()}; });
  check("fallen into the light-well's water (too deep to breathe, its walls too high): walking east along its bottom he stays in the water (the far ledge's face stops him, no dry pocket under it, never land speed) and no arrow; he blacks out, wakes in room 3",
    r.t > 0 && r.maxX <= 6681 && !r.dry && !r.fast && !r.arrow && r.feet === 3990 && r.x > 6110, r);
  // the arrow in chapter 2 is chapter 2's (it pointed back west to chapter 1's lock): east to the next room, the stone, the dome, the door
  r = await p.evaluate(() => { const at = (cp, x, y, carry) => { fresh(cp); if (x) stand(x, y); if (carry){ P.carry = LS_STONE; LS_STONE.held = true; } go(1); const g = guideNext(); return g ? {gx: g.x, gy: g.y, px: Math.round(P.x + 5)} : null; };
    return {stair: at(2, 3300, 4100), r1: at(3), r2: at(4, LS_R2.x1 - 30, LS_R2.floor), carry: at(4, 5320, LS_HALL.floor, true), r3: at(5), far: at(5, LS_FAR.x0 + 20, LS_FAR.y), stone: {x: LS_STONE.home.x}}; });
  check("chapter 2's arrow: from the stair, room 1 and room 3 it points on east; in room 2 at the stone on the bottom below; carrying it, at the dome; on the far ledge, at their door",
    r.stair && r.stair.gx > r.stair.px && r.r1 && r.r1.gx > r.r1.px && r.r3 && r.r3.gx > r.r3.px && r.r2 && Math.abs(r.r2.gx - r.stone.x) < 2 && r.r2.gy > 4200 &&
    r.carry && r.carry.gx === 5548 && r.far && r.far.gx >= 6778, r);   // (the dome's socket; their door)

  // the watchers in chapter 2: only ever above the water, in the open air; on ahead room to room
  r = await p.evaluate(() => { const rock = (x, y) => LEVEL.colliders.some(c => c.t === 'g' && x >= c.x - 6 && x < c.x + c.w + 6 && y >= c.y - 8 && y < c.y + c.h + 14);
    const ch2 = LC_PERCH.slice(5).flat(), wet = ch2.filter(([x, y]) => y > LC.water - 12), inRock = ch2.filter(([x, y]) => rock(x, y));
    fresh(3); stand(LS_R1.x0 + 40, LS_R1.floor); go(10); const s1 = LEVEL.flockSt; stand(LS_R2.x0 + 30, LS_R2.floor); go(10); return {wet, inRock, s1, s2: LEVEL.flockSt}; });
  check('the watchers in chapter 2: perches only above the water, in the open; room 1, then on to room 2', r.wet.length === 0 && r.inRock.length === 0 && r.s1 === 6 && r.s2 === 7, r);

  // checkpoints: resumed at room 2, the stone at home and the dome empty; at room 3, seated and full
  r = await p.evaluate(() => { fresh(4); const a = {x: Math.round(P.x), feet: feet(), home: !LS_SOCK.stone, pk: LEVEL.pk, dark: JELLY.dark, air: !!LEVEL.air};
    fresh(5); return {a, b: {feet: feet(), seated: !!LS_SOCK.stone, pk: LEVEL.pk}, starts: LC.testStarts}; });
  check('resumed: room 2 (its stone at home, the dome empty, the bar, Jelly two steps dark); room 3 (seated, full)',
    r.a.feet === 3990 && r.a.home && r.a.pk === 0 && r.a.dark === 2 && r.a.air && r.b.feet === 3990 && r.b.seated && r.b.pk === 1, r);

  // 11 RESTART back to the dock
  r = await p.evaluate(() => { fresh(1); stand(2000, 4100); LEVEL.play.restart(); return {x: Math.round(P.x), feet: feet()}; });
  check('Restart: back to the last checkpoint (the dock)', r.x === 1440 && r.feet === 4200, r);

  // the owner's (2026-12-16): the city's four watchers, coming into view one after another, call once for all of them
  // (here none: the first is in view where he's set down, arrived with the scene, and that covers the flock)
  r = await p.evaluate(() => { fresh(); const wc = window.watcherCall, looks = []; window.watcherCall = (k, x, ...a) => { if (k === 'look') looks.push(frame); return wc(k, x, ...a); };
    stand(LC_QUAY.x0 + 10, LC_QUAY.y); go(1); for (let i = 0; i < 1500 && P.x < 1300; i++) go(1, ['ArrowRight']);
    window.watcherCall = wc; return {looks: looks.length, x: Math.round(P.x), seen: LEVEL.flock.every(W => WATCH_SEEN.has(W))}; });
  check("the city's four watchers come into view one after another along the quay: one look call at most covers them all (three before; the owner's)", r.looks <= 1 && r.seen, r);
  console.log(JSON.stringify(errs));
  await b.close();
})();
