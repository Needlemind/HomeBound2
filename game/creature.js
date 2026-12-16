// ═══ The creature: Jelly-coloured, and kin to her somehow ═══
// It isn't quite a bird (two pairs of wings, beating out of step). It watches him. Perched, it blinks and now and
// then calls; if he comes close it lifts off and hangs above its perch until he's gone. Where there's a seal
// puzzle (game/kit.js) it can show him the answer from a vista: light the stones one by one, fly through the
// seal while it holds it open, then let them go dark and come back to its perch, every time he stands and looks.
// Once he opens the seal himself, it flies off for good, up and away over the sea.
//
//   const B = newCreature({perch: {x, y}, seal: Z, vista: 0, show: {path, light, open, close, fade, end}})
//   creatureReset(B) in play.start; updateCreature(B) in play.update; drawCreature(B) in play.drawWorld
//   creatureAt(B): where it is now (a vista's camera can follow it). watcherCall(kind, x, rate, v): a call, by what it means (below)
// show.path: [frame, x, y] (its feet), eased between; light: the frame it lights each stone; open, close, fade:
// [from, to] frames for the seal opening, closing, and the stones going dark; end: back on its perch.

const BIRD_PAL = {W: JELLY_COL[1], S: JELLY_COL[2], H: JELLY_COL[0], K: '#06222a', O: '#e8fffa', L: '#2a6a68'};
const BIRD_SIT = ['....HW.......', '.....WW......', '.OOKWWW......', '....WWS......', '.....WW......', '......W......',
                  '......WW.....', '.....HWWW....', '....HWWWWWS..', '...HWWWWWSSS.', '...SWWWWSSSSS', '....SSSS...SS',
                  '.....L.L.....', '.....L.L.....', '....LL.LL....'];
const BIRD_BLINK = BIRD_SIT.map(r => r.replace('K', 'S'));
const BIRD_UP = ['..H....H.......', '..WW...WW......', '...WW...WW.....', '....WW...WW..W.', 'SSSSWWWWWWWWKOO', '.....SSSSSS....'];
const BIRD_DOWN = ['...............', '...............', '...............', '.............W.', 'SSSSWWWWWWWWKOO', '....SWWSSWWS...',
                   '...WW...WW.....', '..H....H.......'];
const birdFlap = t => ((t >> 2) & 1) ? BIRD_DOWN : BIRD_UP;
function drawBirdRows(rows, x, y, flip){
  rows.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const ch = r[i]; if(ch === '.') continue;
    ctx.fillStyle = BIRD_PAL[ch]; ctx.fillRect(Math.round(x + (flip ? r.length - 1 - i : i)), Math.round(y + j), 1, 1); } });
}
// ═══ What the watchers' calls mean (the owner's, 2026-12-13). Each has its own sound (game/audio.js):
//   look (A, `call`, the warbling glide): "pay attention to me". Just before one comes into view (watchHerald), as
//        they arrive, and when one shows him something.
//   here (B, `call2`, the short two notes): "over here". Leading him on; waiting where he should go.
//   chat (C, `chirp`, two quick sweeping chirps): their everyday calling. Perched, startled, flying off, far off
//        (the ambience's far chatter is this too).
// On screen a call is clear and close; off screen a little quieter and echoing, as if from somewhere across the
// water (fading out altogether further off). ═══
const WATCH_CALL = {look: 'call', here: 'call2', chat: 'chirp'};
function watcherCall(kind, x, rate, v = 1, near = false){
  const seen = near || x > camX - 8 && x < camX + VW + 8, k = seen ? 1 : 0.7 * kitNear(x); if(k <= 0) return;
  SND.sfx(WATCH_CALL[kind], rate || 0.92 + Math.random() * 0.16, kitPan(x), v * k, seen ? 0 : 0.85);
}
// just before a watcher comes into view, its "look" call, once (until the level begins again: watchReset, from
// GAME.onReset), from the side it's coming in on. One already in view when it's first checked has arrived with
// the scene: no call. A level calls watchHerald (or watchersHerald, for a list) each frame from its tick
const WATCH_SEEN = new Set(), WATCH_M = 56;                   // (how far off screen: about a second's walk)
function watchReset(){ WATCH_SEEN.clear(); }
function watchHerald(o, x, y, rate = 1){
  if(!o || WATCH_SEEN.has(o)) return;
  if(x > camX && x < camX + VW && y > camY && y < camY + VH){ WATCH_SEEN.add(o); return; }
  if(x > camX - WATCH_M && x < camX + VW + WATCH_M && y > camY - WATCH_M && y < camY + VH + WATCH_M){
    WATCH_SEEN.add(o); watcherCall('look', x, rate, 0.9, true); }
}
// group: the list is one flock, and the first of them to call covers the rest (the owner's, 2026-12-16, for the Lost
// City's four: "Once would cover it for all these watchers"; the rule above, broken in this one case)
function watchersHerald(list, group = false){
  for(const W of list) if(!W.gone){ watchHerald(W, W.x, W.y - 8);
    if(group && WATCH_SEEN.has(W)){ for(const V of list) WATCH_SEEN.add(V); return; } } }

function newCreature(cfg){ const B = {cfg}; creatureReset(B); return B; }
function creatureReset(B){ B.mode = 'sit'; B.t = 0; B.callT = 240; }
function showPos(B, t){
  const path = B.cfg.show.path; let i = 0; while(i < path.length - 2 && t >= path[i + 1][0]) i++;
  const [t0, x0, y0] = path[i], [t1, x1, y1] = path[i + 1], u = ease((t - t0) / (t1 - t0));
  return {x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u, left: x1 < x0};
}
function showOpen(B){                                // how far open its flight holds the seal (0 shut, 1 open)
  const W = B.cfg.show; if(B.mode !== 'show') return 0; const t = B.t;
  if(t < W.open[0] || t >= W.close[1]) return 0;
  if(t < W.open[1]) return (t - W.open[0]) / (W.open[1] - W.open[0]);
  if(t < W.close[0]) return 1;
  return 1 - (t - W.close[0]) / (W.close[1] - W.close[0]);
}
function updateCreature(B){
  const C = B.cfg, Pe = C.perch, Z = C.seal, W = C.show;
  if(B.mode === 'sit') watchHerald(B, Pe.x, Pe.y - 8);
  const near = Math.abs(P.x + 5 - Pe.x) < 56 && Math.abs(P.y + P.h - Pe.y) < 50;
  if(B.mode === 'sit'){
    if(Z && Z.solved){ B.mode = 'off'; B.t = 0; watcherCall('chat', Pe.x, 1.12); }
    else if(W && VIS.cur && VIS.cur === VIS.spots[C.vista] && VIS.t === 40){ B.mode = 'show'; B.t = 0; }   // once each time he looks
    else if(near){ B.mode = 'up'; B.t = 0; watcherCall('chat', Pe.x, 1.25, 0.8); }
  } else if(B.mode === 'up'){                         // startled: it hangs above its perch until he's gone
    B.t++; const far = Math.abs(P.x + 5 - Pe.x) > 90 || P.y + P.h > LEVEL.bed - 2 && Math.abs(P.x + 5 - Pe.x) > 40;
    if(Z && Z.solved){ B.mode = 'off'; B.t = 30; }
    else if(far && B.t > 60){ B.mode = 'sit'; }
  } else if(B.mode === 'show'){
    B.t++;
    const sealX = Z.x0 + Z.w0;
    if(B.t === W.path[1][0]) watcherCall('look', Pe.x, 1);            // watch: the answer
    W.light.forEach((f, i) => { if(B.t === f){ Z.showLit = i + 1; stoneBurst(Z, i); const x = Z.stones[i].x;
      SND.sfx('chime', 1 + i * 0.26, kitPan(x), 0.7); watcherCall('look', x, 1 + i * 0.12, 0.8); } });
    if(B.t === W.open[0]) SND.sfx('grind', 1.25, kitPan(sealX), 0.6);
    if(B.t === W.close[0]) SND.sfx('grind', 1.35, kitPan(sealX), 0.5);
    if(B.t >= W.fade[1]) Z.showLit = 0;
    if(B.t >= W.end){ B.mode = 'sit'; B.t = 0; }
  } else if(B.mode === 'off' && B.t < 400) B.t++;
  if(Z){ Z.showOpen = showOpen(B);                   // what the show is doing to the seal and stones
    Z.showDim = B.mode === 'show' && B.t >= W.fade[0] ? Math.max(0, 1 - (B.t - W.fade[0]) / (W.fade[1] - W.fade[0])) : null; }
}
function creatureIdle(B){                            // now and then, a call from its perch (call from play.update)
  if(B.mode === 'sit' && --B.callT <= 0){ B.callT = 360 + Math.random() * 420; watcherCall('chat', B.cfg.perch.x, 0, 0.8); }
}
function creatureAt(B){                              // where it is now, its feet
  if(B.mode === 'show') return showPos(B, B.t);
  return {x: B.cfg.perch.x, y: B.cfg.perch.y};
}
function drawCreature(B){
  const Pe = B.cfg.perch, W = B.cfg.show, px = Pe.x - 6, py = Pe.y - 15;
  if(B.mode === 'sit'){ visGlow(Pe.x, Pe.y - 8, 9, 0.14, JELLY_COL[1]);
    drawBirdRows((frame % 150) < 6 ? BIRD_BLINK : BIRD_SIT, px, py, false); return; }                // watching; now and then a blink
  if(B.mode === 'up'){ const k = ease(B.t / 24), y = py - 30 * k + Math.sin(frame * 0.07) * 2 * k;
    visGlow(Pe.x, y + 6, 10, 0.18, JELLY_COL[1]);
    if(B.t < 6) drawBirdRows(BIRD_SIT, px, py + 1, false); else drawBirdRows(birdFlap(frame), px - 1, y + 9, true); return; }
  if(B.mode === 'show'){ const t = B.t, q = showPos(B, t), lit = W.light.some(f => t >= f - 6 && t < f + 14);
    visGlow(q.x, q.y - 6, lit ? 18 : 10, lit ? 0.4 : 0.2, JELLY_COL[1]);
    if(t < W.path[1][0] || t >= W.end){ drawBirdRows(BIRD_SIT, px, py, false); return; }
    if(t < W.path[1][0] + 6){ drawBirdRows(BIRD_SIT, px, py + 1, false); return; }                 // crouches, then springs
    drawBirdRows(birdFlap(t), q.x - 7, q.y - 6, q.left); return; }
  const f = B.t;                                      // off for good: up and away over the sea
  if(f < 10){ drawBirdRows(BIRD_SIT, px, py + (f < 6 ? 1 : 0), false); return; }
  const t = f - 10, x = px - 2 - t * 1.1, y = py + 6 - t * 0.4 - t * t * 0.0012;
  if(y < camY - 20 || x < camX - 30) return;
  visGlow(x + 7, y + 4, 9, 0.16, JELLY_COL[1]);
  drawBirdRows(birdFlap(t), x, y, true);
}

// ── watchers: the planet, watching him (DESIGN.md: the Shallows' level 2 on) ──
// Quieter than the landing's creature: they never startle and never show him anything. They sit on far rock,
// turn to follow him as he passes, blink, and now and then settle their wings. Something to notice, not
// something to use, until the Shallows' fourth level, where they're part of the puzzle.
//   const W = newWatcher({x, y, look})   x, y: its feet; look() (optional): the x it faces instead of him. drawWatcher(W) in play.drawWorld (no update needed)
function newWatcher(o){ return {...o, ph: Math.floor(Math.random() * 300)}; }
// W.react = {kind: 'yes' | 'no', t: 0}: a stone set right, it looks up, bright; set wrong, it ruffles and turns
// away a moment (watcherReact(W, kind)). Not help: a reaction, for the player who watches them
function watcherReact(W, kind){ W.react = {kind, t: 0}; }
function drawWatcher(W){
  if(W.gone) return;                                            // flown (a level's own scene draws it)
  const t = frame + W.ph, R = W.react && W.react.t < 70 ? W.react : null; if(R) R.t++;
  const lx = W.look ? W.look() : null;                          // W.look(): the x of the next thing to change, or null
  let flip = (lx !== null && lx !== undefined ? lx : P.x + 5) > W.x;   // it faces that, or him (it looks left unflipped)
  let rows = (t % 260) < 6 ? BIRD_BLINK : BIRD_SIT, bob = (t % 420) < 24 ? -1 : 0, glow = 0.08;
  if(R && R.kind === 'yes'){ bob = R.t < 30 ? -2 : -1; glow = 0.08 + 0.3 * Math.max(0, 1 - R.t / 50); rows = BIRD_SIT; }
  if(R && R.kind === 'no'){ if(R.t < 24) flip = ((R.t >> 2) & 1) ? !flip : flip; else flip = !flip; }   // a ruffle, then its back to him
  visGlow(W.x, W.y - 8, 7, glow, JELLY_COL[1]);
  drawBirdRows(rows, W.x - 6, W.y - 15 + bob, flip);
}
