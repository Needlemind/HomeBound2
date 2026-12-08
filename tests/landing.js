// The landing, section by section: checks each thing it teaches still works, and that the chute gaps really
// need the chute. Screenshots of each section go to tests/out/landing_*.png.
//   node tests/landing.js
// Passing looks like: every line starts PASS, then a last line of [] (no page errors).
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto(GAME); await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.go = (n, keys) => { for (let t = 0; t < n; t++) { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); }
      return { x: Math.round(P.x), bot: Math.round(P.y + P.h), g: P.grnd, crouch: P.crouch, chute: P.chute, push: P.push, hid: isHidden() }; };
    window.at = (x, bot) => { P.push = 0; if (P.crouch) setCrouch(false); P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.apexY = P.y; P.leaveB = bot;
      camX = Math.max(0, Math.min(WW - VW, x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); };
    window.edge = () => { const g = LEVEL.colliders.find(c => c.t === 'g' && P.x + P.w > c.x && P.x < c.x + c.w && Math.abs(c.y - (P.y + P.h)) < 1); return g ? g.x + g.w : 0; };
    window.hop = () => { for (let t = 0; t < 200 && P.x + P.w < edge() - 1; t++) go(1, ['ArrowRight']); go(1, ['ArrowRight', 'Space']);
      for (let t = 0; t < 260; t++) { const r = go(1, ['ArrowRight']); if (r.g && t > 3) break; } return go(4); };
    window.snap = () => { ctx.setTransform(3, 0, 0, 3, 0, 0); ctx.globalAlpha = 1; draw(); };
    beginLevel(0); let opens = 0; window.opens = () => opens; const was = JELLY.onOpen; JELLY.onOpen = () => { opens++; if (was) was(); };
  });
  const shot = async n => { await p.evaluate(() => snap()); await p.screenshot({ path: path.join(OUT, `landing_${n}.png`) }); };
  const check = (name, ok, detail) => console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ' + JSON.stringify(detail)}`);

  let r = await p.evaluate(() => { at(200, 300); for (let t = 0; t < 300 && P.x < 330; t++) go(1, ['ArrowRight']); return { opens: opens(), ...go(20) }; });
  check('beach: walks down into the water without the chute opening', r.opens === 0 && r.bot === 346, r); await shot('beach');
  r = await p.evaluate(() => { const out = []; for (let i = 0; i < 7; i++) out.push(hop()); return { last: out[6], opens: opens() }; });
  check('pillars: hops along all six onto the sandbar, chute never opening', r.last.bot === 340 && r.opens === 0, r); await shot('pillars');
  r = await p.evaluate(() => { at(760, 340); const stand = go(80, ['ArrowRight']); go(200, ['ArrowRight', 'ArrowDown']); const out = go(30, ['ArrowRight']); return { stand, out }; });
  check('crawl: standing, the rock stops him; crouched, he crawls under and stands up beyond', r.stand.x < 792 && r.out.x > 892 && !r.out.crouch, r);
  await p.evaluate(() => { at(800, 340); go(30, ['ArrowRight', 'ArrowDown']); }); await shot('crawl');
  r = await p.evaluate(() => { at(1114, 360); let pushed = 0, hid = 0; for (let t = 0; t < 600; t++) { const q = go(1, ['ArrowDown']); if (q.push > 0) pushed++; if (q.hid) hid++; } return { pushed, hid }; });
  check('hide: crouched in the weed, the shoal never finds him', r.pushed === 0 && r.hid === 600, r);
  await p.evaluate(() => { at(1114, 360); go(2, ['ArrowDown']); LEVEL.shoals[1].cx = 1140; go(30, ['ArrowDown']); }); await shot('hide');
  r = await p.evaluate(() => { at(1180, 360); const S = LEVEL.shoals[1]; S.cx = 1240; S.cool = 0; let pushed = 0; for (let t = 0; t < 300; t++) if (go(1).push > 0) pushed++; return { pushed, x: Math.round(P.x) }; });
  check('fish: in the open, the shoal finds him and pushes him back', r.pushed > 0 && r.x < 1180, r);
  r = await p.evaluate(() => { at(1405, 336); go(3); const out = []; for (let i = 0; i < 4; i++) out.push(hop().bot); return out; });
  check('steps: climbs to the tall pillar', r[3] === 198, r);
  r = await p.evaluate(() => { const o0 = opens(); at(1588, 198); go(3); const a = hop(); at(1682, 240); go(3); const b2 = hop(); at(1771, 280); go(3); const c = hop(); const d = hop(); return { a: a.bot, b: b2.bot, c: c.bot, d: d.bot, opened: opens() - o0 }; });
  check('glides: three glides down to the shore, then a hop onto it', r.a === 240 && r.b === 280 && r.c === 322 && r.d === 300 && r.opened >= 3, r);
  await p.evaluate(() => { at(1588, 198); go(3); go(1, ['ArrowRight', 'Space']); go(50, ['ArrowRight']); }); await shot('glide');
  r = await p.evaluate(() => { const saved = CHUTE.has; CHUTE.has = () => false; at(1588, 198); go(3); const q = hop(); CHUTE.has = saved; return q; });
  check('without the chute, the first gap can\'t be crossed', r.bot === 360, r);
  r = await p.evaluate(() => { at(1900, 300); go(20, ['ArrowRight']); go(40); const reach = LEVEL.door.reach; go(120); const open = SH1_DOOR.h; go(200, ['ArrowRight']); return { reach, open, mural: LEVEL.mural }; });
  check('door: Jelly reaches for it and it opens; the mural starts', r.reach === 1 && r.open === 0 && r.mural > 0, r);
  await p.evaluate(() => go(60)); await shot('mural');
  r = await p.evaluate(() => { go(200); return { gameover, win }; });
  check('end: the level ends, won, after the mural and the ping', r.gameover && r.win, r); await shot('end');
  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
