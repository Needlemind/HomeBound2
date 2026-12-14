// The reach checker: what can he get to, from where?
// Finds every spot in a level he can stand on (or crouch in, for crawlspaces), tries every move from each (walk
// and walk off an edge, jump, a running jump, crawl, drop through a slab, each left and right; glides happen by
// themselves when he falls far enough with Jelly, and he lets go of some part way; a wade goes on until he's out
// of the water, against the level's real shoals; where a level has anchors, he asks her for one (Jump) at many
// moments and she slings him), and joins the spots into a map of what reaches what. Then,
// for each of the level's states (a gate shut, a gate open…), it says which of its goals can be reached from
// the start, and finds traps: places he can reach but never get on from (judged with everything open). When a
// goal is reached that shouldn't be, it prints the way. It runs the real game code, so what it says is what plays.
//
//   node tests/reach.js [level number, default 0]
// It writes a picture of the map to tests/out/reach_<n>.png: green, reachable with everything shut; blue, only
// once a gate is open; grey, never; red, a trap. Exit code 1 if any of the level's expectations fail.
//
// A level describes itself in L.reach (game/landing.js is the example):
//   start:   {x, y}            where he begins (default: the level's spawn)
//   prepare(L)                 called before every move tried: put the level as it is mid-play (Jelly awake…)
//   goals:   [{name, x0, x1, y}]   ground to reach (y: its top)
//   everyStateSpots: true      find the spots in every state, not just the first (game/reef2.js: its blocks)
//   spotStates: [state]        or in these states too (the Wreck: the hold's block, pushed)
//   states:  [{name, set(L), start, expect: {goal name: true/false}}]   e.g. the seal shut, then open; start
//            ({x, y}: ground) begins that state somewhere else, e.g. past the first step of a puzzle; rides: true
//            takes the level's rides; traps: '<goal name>' judges that state's traps too, against that goal (a
//            level in parts joined one way, e.g. the Wreck's breach: the ship above, then the hull)
//   simFrames: n               the longest a move may take, in frames (default 600; the Lost City's glide is longer)
//   rides:   [{name, from: {x0, x1, y}, to: {x, y}}]   moving ground (the Wreck's car): any spot on it reaches to
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?nolog';
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const LV = +(process.argv[2] || 0);

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto(GAME); await p.waitForTimeout(300);
  const t0 = Date.now();
  const res = await p.evaluate(LV => {
    beginLevel(LV); for (const k in K) K[k] = false; update();
    const L = LEVEL, R = L.reach; if (!R) return { error: 'this level has no L.reach' };
    const go = keys => { for (const k in K) K[k] = false; (keys || []).forEach(k => K[k] = true); update(); };
    const place = (x, bot) => { P.push = 0; if (window.setTouchCrouch) setTouchCrouch(false); if (P.crouch) setCrouch(false);
      P.x = x; P.y = bot - P.h; P.vx = 0; P.vy = 0; P.apexY = P.y; P.leaveB = bot; P.chute = false; P.fold = 0; P.runT = 0; P.grnd = true;
      if (window.SLG) { P.sling = null; P.shot = null; P.fling = 0; SLG.last = null; SLG.want = 0; } };
    const fresh = st => { L.play.start(L); if (R.prepare) R.prepare(L); if (st) st.set(L); gameover = false; VIS.cur = null; VIS.k = 0; VIS.spots.forEach(s => s.seen = true); };

    // 1. every spot he can stand on, every 6px, on every surface: in the first state, or with everyStateSpots in
    //    every state (a block moved is new ground)
    const STEP = 6, nodes = [], rows = {}, had = new Set();
    for (const st of R.everyStateSpots ? R.states : [R.states[0], ...(R.spotStates || [])]) { fresh(st);
      for (let x = 0; x <= WW - P.w; x += STEP) {
        const tops = new Set(L.colliders.filter(c => c.x < x + P.w - 1 && c.x + c.w > x + 1).map(c => Math.round(c.y)));
        for (const y of tops) { if (had.has(x + ',' + y)) continue;
          for (const crouch of [false, true]) {   // standing, or else on hands and knees (a crawlspace)
            place(x, y); if (crouch) { setCrouch(true); go(['ArrowDown']); go(['ArrowDown']); } else { go(); go(); }
            const inRock = !crouch && L.colliders.some(c => c.t === 'g' && P.x < c.x + c.w && P.x + P.w > c.x && P.y < c.y + c.h - 0.5 && P.y + P.h > c.y + 0.5);   // (standing where he can't: not a spot)
            if (P.grnd && !inRock && Math.abs(P.y + P.h - y) < 1.5 && Math.abs(P.x - x) < 1) { const n = { id: nodes.length, x, y, crouch }; nodes.push(n); had.add(x + ',' + y); (rows[y] = rows[y] || []).push(n); break; } } }
      }
    }
    const nearest = (x, bot) => { let best = null, bd = 1e9;
      for (const y in rows) { if (Math.abs(+y - bot) > 2) continue; for (const n of rows[y]) { const d = Math.abs(n.x - x); if (d < bd) { bd = d; best = n; } } }
      return bd <= STEP ? best : null; };

    // 2. every move from every spot, in each state: where does he end up?
    const PLANS = [];
    for (const d of ['ArrowLeft', 'ArrowRight']) {
      const dir = d === 'ArrowLeft' ? 'left' : 'right';
      PLANS.push({ name: 'walk', dir, keys: () => [d], walk: true });
      PLANS.push({ name: 'jump', dir, keys: t => t === 0 ? [d, 'Space'] : [d] });
      PLANS.push({ name: 'run-jump', dir, keys: t => t === 0 ? [d, 'Space'] : [d], run: d });
      PLANS.push({ name: 'crawl', dir, keys: () => [d, 'ArrowDown'], walk: true });
      for (const at of [13, 40, 80, 140])   // off an edge, or a running jump, and let go of the glide part way (Down)
        for (const [name, k0, run] of [['walk', [d], null], ['run-jump', [d, 'Space'], d]])
          PLANS.push({ name: `${name}, let go at ${at}`, dir, keys: t => t === 0 ? k0 : P.chute && P.chuteT >= at ? [d, 'ArrowDown'] : [d], run });
    }
    // the sling (a level with anchors: the Wreck): a jump near a ring asks her for it, and so does a fresh Jump in the
    // air; she does the rest. Off an edge or a jump, he asks (again) at one of many moments, holding the way he's going;
    // or asks, and lets go (Down) once she's drawn him in. Only from spots near an anchor
    if (L.anchors) for (const d of ['ArrowLeft', 'ArrowRight']) {
      const dir = d === 'ArrowLeft' ? 'left' : 'right', near = n => L.anchors.some(A => Math.abs(A.x - n.x) < 160 && n.y - A.y > -40 && n.y - A.y < 220);
      for (const at of [4, 8, 12, 18, 24, 30, 38, 46, 56, 68])
        for (const [name, k0, run] of [['walk', [d], null], ['jump', [d, 'Space'], null], ['run-jump', [d, 'Space'], d]])
          PLANS.push({ name: `${name}, ask at ${at}`, dir, only: near, run, keys: t => t === 0 ? k0 : (t === at || t === at + 30) ? [d, 'Space'] : [d] });
      for (const at of [4, 12, 24])   // and let go before the ping (Down, once she's drawn him in under the ring)
        for (const [name, k0] of [['walk', [d]], ['jump', [d, 'Space']]])
          PLANS.push({ name: `${name}, ask at ${at}, let go`, dir, only: near, keys: t => P.sling && P.sling.t >= 14 ? ['ArrowDown'] : t === 0 ? k0 : t === at ? [d, 'Space'] : [d] });
    }
    PLANS.push({ name: 'jump up', keys: t => t === 0 ? ['Space'] : [] });
    PLANS.push({ name: 'drop', keys: t => t < 4 ? ['ArrowDown'] : [] });
    const wet = () => L.water !== undefined && P.y + P.h > L.water + 2;
    // shoals: the real fish, each starting every move at the near (left) end of its water, his best case: they
    // hold him back only if they truly can (a relentless one stops wading across; land beyond it and he's away)
    const shoalsBest = () => (L.shoals || []).forEach(S => { S.cx = S.x0; S.dir = 1; S.cool = 0; S.chase = false;
      S.fish.forEach(f => { f.x = S.x0 + f.ox; f.vx = 0; f.vy = 0; }); });
    const sim = (n, pl) => {
      place(n.x, n.y); if (n.crouch) setCrouch(true); if (pl.run) { P.runDir = pl.run === 'ArrowLeft' ? -1 : 1; P.runT = 999; }
      shoalsBest(); const wade = wet();
      let air = false, still = 0, lastX = P.x;
      for (let t = 0; t < (R.simFrames || 600); t++) {   // (R.simFrames: a level with a long glide, the Lost City's void)
        go(pl.keys(t));
        if (gameover || (L.play.hold && L.play.hold())) return null;
        if (!P.grnd) air = true;
        if (air && P.grnd) break;
        if (!air && pl.walk && Math.abs(P.x - n.x) >= STEP * 2 && !(wade && wet())) break;   // wading goes on till he's out
        if (P.grnd && Math.abs(P.x - lastX) < 0.01) { if (++still > 20) break; } else still = 0; lastX = P.x;
      }
      if (!P.grnd) return null;
      const m = nearest(P.x, P.y + P.h); return m && m !== n ? m.id : null;
    };
    const states = R.states.map(st => {
      const adj = nodes.map(() => new Set()), how = {};
      for (const n of nodes) for (const pl of PLANS) { if (pl.only && !pl.only(n)) continue; fresh(st); const m = sim(n, pl); if (m !== null && !adj[n.id].has(m)) { adj[n.id].add(m); how[n.id + '>' + m] = pl.name + (pl.dir ? ' ' + pl.dir : ''); } }
      // rides (a level's moving ground, e.g. the Wreck's car): from any spot on its ground to where it sets him down
      if (st.rides) for (const rd of R.rides || []) { const to = nearest(rd.to.x, rd.to.y); if (!to) continue;
        for (const n of nodes) if (Math.abs(n.y - rd.from.y) < 2 && n.x + P.w > rd.from.x0 && n.x < rd.from.x1) { adj[n.id].add(to.id); how[n.id + '>' + to.id] = 'ride ' + rd.name; } }
      return { st, adj, how };
    });

    // 3. what each state reaches; goals; traps (reached, but no way on to the last goal or back to the start).
    //    Traps are judged in the last state only, with everything open: shut in behind a gate mid-puzzle is the puzzle.
    //    (A state with traps: '<a goal's name>' is judged too, against that goal: a level in parts joined one way.)
    const start = R.start || L.spawn, S0 = nearest(start.x, start.y + (R.start ? 0 : P.h));
    const bfs = (adj, from) => { const seen = new Set([from]), q = [from]; seen.from = {}; while (q.length) { const a = q.shift(); for (const c of adj[a]) if (!seen.has(c)) { seen.add(c); seen.from[c] = a; q.push(c); } } return seen; };
    const route = (reach, how, to, s0) => { const r = []; for (let c = to; c !== s0.id; c = reach.from[c]) { const a = reach.from[c]; r.unshift(`${how[a + '>' + c]} to ${nodes[c].x},${nodes[c].y}`); } return r; };
    const onGoal = (n, g) => Math.abs(n.y - g.y) < 2 && n.x + P.w > g.x0 && n.x < g.x1;
    const out = states.map(({ st, adj, how }) => {
      const s0 = st.start ? nearest(st.start.x, st.start.y) : S0;   // a state can start somewhere else (past a step of a puzzle)
      const reach = bfs(adj, s0.id), goals = {};
      for (const g of R.goals) goals[g.name] = [...reach].some(i => onGoal(nodes[i], g));
      const rev = nodes.map(() => []); adj.forEach((s, a) => s.forEach(c => rev[c].push(a)));
      const last = typeof st.traps === 'string' ? R.goals.find(g => g.name === st.traps) : R.goals[R.goals.length - 1], back = new Set();
      const q = []; nodes.forEach(n => { if (onGoal(n, last) || n.id === s0.id) { back.add(n.id); q.push(n.id); } });
      while (q.length) { const a = q.shift(); for (const c of rev[a]) if (!back.has(c)) { back.add(c); q.push(c); } }
      const traps = st !== R.states[R.states.length - 1] && !st.traps ? [] : [...reach].filter(i => !back.has(i)).map(i => [nodes[i].x, nodes[i].y]);
      const fails = Object.entries(st.expect || {}).filter(([k, v]) => goals[k] !== v).map(([k, v]) => { const g = R.goals.find(q => q.name === k);
        const at = !v && [...reach].find(i => onGoal(nodes[i], g));   // reached when it shouldn't be: show the way, from the drop-off onward
        return `${k}: expected ${v ? 'reachable' : 'unreachable'}` + (at !== false && at !== undefined ? '\n        the way: ' + route(reach, how, at, s0).slice(-8).join('\n                 ') : ''); });
      return { name: st.name, reach: [...reach], goals, traps, fails };
    });

    // 4. the picture: the level's ground in outline, every spot coloured
    const S = 1, cv = document.createElement('canvas'); cv.width = WW * S; cv.height = (WH || 400) * S; const g = cv.getContext('2d');
    g.fillStyle = '#0c1420'; g.fillRect(0, 0, cv.width, cv.height);
    if (L.water !== undefined) { g.fillStyle = '#123a5a'; g.fillRect(0, L.water * S, cv.width, cv.height); }
    g.fillStyle = '#3a4250'; for (const c of L.colliders) g.fillRect(c.x * S, c.y * S, Math.max(1, c.w * S), Math.max(1, Math.min(c.h, 400) * S));
    for (const gl of R.goals) { g.strokeStyle = '#ffd84a'; g.strokeRect(gl.x0 * S, (gl.y - 30) * S, (gl.x1 - gl.x0) * S, 30 * S); g.fillStyle = '#ffd84a'; g.font = '10px monospace'; g.fillText(gl.name, gl.x0 * S, (gl.y - 33) * S); }
    const first = new Set(out[0].reach), any = new Set(out.flatMap(o => o.reach)), trap = new Set(out.flatMap(o => o.traps.map(([x, y]) => x + ',' + y)));
    for (const n of nodes) { g.fillStyle = trap.has(n.x + ',' + n.y) ? '#ff3a3a' : first.has(n.id) ? '#4ae07a' : any.has(n.id) ? '#4aa8ff' : '#6a6a72'; g.fillRect(n.x * S + 2, (n.y - 4) * S, 3, 3); }
    g.fillStyle = '#ffffff'; g.fillRect(S0.x * S, (S0.y - 10) * S, 4, 6);
    return { n: nodes.length, out: out.map(o => ({ name: o.name, reached: o.reach.length, goals: o.goals, traps: o.traps.slice(0, 20), nTraps: o.traps.length, fails: o.fails })), png: cv.toDataURL('image/png') };
  }, LV);
  if (res.error) { console.log(res.error); process.exit(1); }
  fs.writeFileSync(path.join(OUT, `reach_${LV}.png`), Buffer.from(res.png.split(',')[1], 'base64'));
  console.log(`${res.n} spots he can stand on; ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  let bad = 0;
  for (const o of res.out) {
    console.log(`\n${o.name}: reaches ${o.reached} spots`);
    for (const [k, v] of Object.entries(o.goals)) console.log(`  ${v ? 'REACHED  ' : 'not      '} ${k}`);
    if (o.nTraps) console.log(`  TRAPS: ${o.nTraps} spots with no way on or back, e.g. ${JSON.stringify(o.traps.slice(0, 8))}`);
    for (const f of o.fails) { console.log(`  FAIL  ${f}`); bad++; }
    bad += o.nTraps ? 1 : 0;
  }
  console.log(`\npicture: tests/out/reach_${LV}.png`); if (errs.length) console.log(errs.slice(0, 5));
  await b.close(); process.exit(bad ? 1 : 0);
})();
