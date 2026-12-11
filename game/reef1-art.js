// ═══ The Reef, level 1: how it looks (the play is in game/reef1.js; the Reef's shared look in game/reef-art.js) ═══
// The crags as the Shallows' last view promised them: dark red to burnt orange, spiked, rooted in grey silt, open water
// between. Kelp and red weed swaying with the tide (leaning back before each surge: the tell); dark fish; the
// lancers; the big fish; her door in the foot of the last crag, in a frame of the makers' stone; past it the reef's
// floor ends, and below it nothing but dark. Where the water runs fierce, pale streaks of it, racing with the tide
// (the trough, the drifters' run) or always east (the sluice): the tell that this water is different. The stones,
// sockets and spouts are the kit's. The far reef has lights in it (game/reef-art.js), for the view to blur.
//   drawR1World    behind him: kelp, the streaks, fish, the stones and sockets, the lancers, the big fish, the door and
//                  its frame, the dark past the lip
//   drawR1Front    in front of him: the weed he hides in, a few kelp stalks, the spouts, the stone in his hands
//   drawR1FG       nearer still (screen space): dark crags sliding past; and while he takes in the view, a veil of
//                  water over everything and the nest drawn again on it, sharp

reefWater(R1, {drift: () => r1Current(camX + VW / 2) * 1.6, lights: true});       // (the snow pushed by the tide; the far reef's lights)

const R1_KELP = [[110, 40], [150, 30], [236, 46], [486, 34], [580, 40], [660, 36], [722, 28], [990, 44], [1060, 36], [1520, 48],
  [1720, 30], [1950, 42], [2120, 36], [2170, 26], [2360, 40], [2470, 30], [2566, 34]];   // [x, height] behind him
const R1_KELP_FRONT = [[200, 50], [620, 44], [1500, 52], [2140, 46], [2510, 40]];      // in front, dark
const R1_FG = [[440, 90, 70, 37], [1290, 120, 96, 53], [2010, 100, 80, 71]];   // [x, w, h, seed]: near crags, dark, sliding past
// pinned to the world, nearer than he is (engine/depth.js, at the Reef's near depth): each stands at its x, rooted
// below the sea bed (R1_FG_FOOT), moving faster than the world both ways about the middle of the screen, so as he
// climbs it sinks away below; out of focus and in shadow. Low enough that on the bed it never hides him
const R1_FG_FOOT = 318;
let R1_LIFE = {t: 0, flow: {}};
function r1LifeReset(){ R1_LIFE = {t: 0, flow: {}}; }
function r1LifeTick(){ R1_LIFE.t++;                            // (each zone's streaks carried along by its water)
  for(const Z of R1_ZONES) if(Z.name !== 'first') R1_LIFE.flow[Z.name] = (R1_LIFE.flow[Z.name] || 0) + r1Current((Z.x0 + Z.x1) / 2) * 2.2; }
function r1Streaks(){                                           // the fierce water: pale streaks low over the bed
  for(const Z of R1_ZONES){ if(Z.name === 'first' || Z.x1 < camX - 10 || Z.x0 > camX + VW + 10) continue;
    const c = r1Current((Z.x0 + Z.x1) / 2), a = Math.min(0.5, Math.abs(c) * 0.5), w = Z.x1 - Z.x0, off = R1_LIFE.flow[Z.name] || 0;
    if(a < 0.03) continue;
    for(let i = 0; i < 16; i++){ const x = Z.x0 + (((hash2(i, 5) * w + off * (0.7 + hash2(i, 6) * 0.6)) % w) + w) % w;
      const y = 256 - 3 - Math.floor(hash2(i, 9) * 30), len = 3 + Math.round(Math.min(10, Math.abs(c) * 6) * (0.5 + hash2(i, 8)));
      const fade = Math.min(1, (x - Z.x0) / 12, (Z.x1 - x) / 12); if(fade <= 0) continue;
      ctx.fillStyle = `rgba(190,215,215,${(a * fade * (0.5 + hash2(i, 7) * 0.5)).toFixed(3)})`; ctx.fillRect(Math.round(x - (c > 0 ? len : 0)), y, len, 1); } }
}

function r1Kelp(x, h, ph, dark){                                // a stalk leaning with the tide, blades off it
  const bed = r1Bed(x), lean = r1TideLean(x);
  for(let j = 0; j < h; j++){ const u = j / h, sway = (Math.sin(j * 0.07 + frame * 0.02 + ph) * 3 + lean * 9) * u, xx = Math.round(x + sway), y = bed - j;
    ctx.fillStyle = dark ? '#0c1410' : '#2a3a1e'; ctx.fillRect(xx, y, 2, 1);
    if(j % 5 === 2 && j > 4){ const side = (j / 5 | 0) & 1 ? 1 : -1;
      ctx.fillStyle = dark ? '#101a14' : (j > h * 0.6 ? '#4a5a28' : '#34461e'); ctx.fillRect(xx + (side > 0 ? 2 : -3), y, 3, 1); ctx.fillRect(xx + (side > 0 ? 4 : -4), y + 1, 1, 1); } }
}
function drawReefWeed(h){                                        // red weed, thick, in front of him: crouched in it he is hidden
  const lean = r1TideLean(h.x);
  for(let i = 0; i < 14; i++){ const bx = h.x + 1 + i * (h.w - 2) / 13, tall = h.h - 2 - ((i * 7) % 9);
    for(let k = 0; k < tall; k++){ const u = k / tall, x = Math.round(bx + (Math.sin(frame * 0.04 + i * 0.8 + h.x) * 2 + lean * 4) * u * u), y = h.y + h.h - k;
      plot(x, y, k > tall - 3 ? '#e0603a' : i & 1 ? '#8a2a20' : '#6a1e1a'); }
    if(i % 3 === 0){ const tx = Math.round(bx + lean * 4), ty = h.y + h.h - tall; plot(tx - 1, ty, '#ff8a5a'); plot(tx + 1, ty + 1, '#c84a2a'); } }
}
function drawR1Door(){                                           // the makers' frame round her door: posts and a lintel of cut stone
  const D = R1_DOOR, x0 = D.x - 6, top = D.y0 - 10;
  for(let y = top; y < 256; y++) for(const [px, w] of [[x0, 6], [D.x + D.w, 4]]) for(let i = 0; i < w; i++){
    const band = (y - top) % 8 === 0, e = i === 0 ? 0.25 : i === w - 1 ? -0.25 : 0;
    ctx.fillStyle = shBand(REEF_STONE, 0.5 + e + (band ? -0.3 : 0) + (hash2(px + i, y) - 0.5) * 0.15); ctx.fillRect(px + i, y, 1, 1); }
  for(let i = 0; i < D.w + 12; i++) for(let j = 0; j < 10; j++){ const e = j === 0 ? 0.35 : j === 9 ? -0.3 : 0;
    ctx.fillStyle = shBand(REEF_STONE, 0.45 + e + (hash2(x0 + i, top + j) - 0.5) * 0.15); ctx.fillRect(x0 + i, top + j, 1, 1); }
  const g = frame % 120 < 60 ? 0.5 : 0.3; ctx.fillStyle = `rgba(120,255,230,${g})`;          // her glyph on the lintel
  for(const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [0, 2], [-1, 3], [1, 3], [0, 4]]) ctx.fillRect(D.x + D.w / 2 + dx, top + 3 + dy, 1, 1);
}
function drawR1Dark(L){                                          // behind her door: a low passage running west, darkening,
  const roof = R1_NC.roof, C = R1_CHAN;                            // its floor dropping into the channel back east, dark
  const sx = ctx.createLinearGradient(R1_DOOR.x, 0, C.x0, 0);
  sx.addColorStop(0, 'rgba(2,6,10,0.35)'); sx.addColorStop(1, 'rgba(2,6,10,0.9)'); ctx.fillStyle = sx; ctx.fillRect(C.x0, roof, R1_DOOR.x - C.x0, 256 - roof);
  drawR1Pipe(L); drawR1Silt(L);
}

// THE SILT (the owner's: the pipe "magically appears on screen once Jelly successfully opens the door. That feels a
// bit glitchy"): the pipe is there all along, under the bed, a ruin choked to its roof with grey silt (only its
// collars and the dead line of its inlay showing). When her door opens and the sea pours in down the drop, the water
// scours it out, west to east: each stretch's silt slumps and is drawn away east in a murk of grains, the pipe
// clearing its throat before the current comes. Drawn only: nothing of play changes. Its clock is the swarm's
// W.sc (r1Scour: frames since the sea rushed in, W.t 26 of 'open')
const R1_SILT = {start: 26, slope: 0.11, jit: 8, fall: 16};      // the rush's frame; frames per pixel east; a stretch's jitter; how long it slumps
function r1Scour(L){ const W = L.swarm; return W && W.sc !== undefined ? W.sc : null; }   // frames since the sea rushed in through her door (null: not yet)
function r1SiltK(x, sc){                                         // how much of the silt at x is left (1 choked, 0 scoured)
  if(sc === null) return 1;
  const tx = (x - R1_CHAN.x0) * R1_SILT.slope + hash2(x >> 2, 620) * R1_SILT.jit, u = Math.max(0, Math.min(1, (sc - tx) / R1_SILT.fall));
  return 1 - u * u * (3 - 2 * u);
}
function drawR1Silt(L){
  const C = R1_CHAN, sc = r1Scour(L), x0 = Math.max(C.x0 + 4, Math.floor(camX) - 4), x1 = Math.min(R1.w, camX + VW + 4), bot = C.floor;
  for(let x = x0; x < x1; x++){
    const k = r1SiltK(x, sc), top = x < 2420 ? 256 : C.roof; if(k <= 0.01){ if(sc !== null && sc < 200) r1SiltMurk(x, sc, top, bot); continue; }
    const s = Math.round(bot - (bot - top) * k + (k > 0.98 && hash2(x, 621) < 0.25 ? 1 + Math.floor(hash2(x, 622) * 2) : 0));   // (a pocket under the roof here and there)
    for(let y = s; y < bot; y++){ const lay = Math.floor((y + Math.sin(x * 0.07) * 1.5) / 5) & 1, n = hash2(x, y * 3 + 7);
      ctx.fillStyle = y === s ? '#3a4442' : n < 0.04 ? '#141a1a' : n > 0.97 ? '#465250' : lay ? '#252d2c' : '#2b3433'; ctx.fillRect(x, y, 1, 1); }
    if(sc !== null && k < 0.99) r1SiltMurk(x, sc, top, s); }
}
function r1SiltMurk(x, sc, top, s){                              // the grains drawn off it, east, a murk thinning as it goes
  const tx = (x - R1_CHAN.x0) * R1_SILT.slope, age = sc - tx; if(age < 0 || age > 40) return;
  const a = 0.35 * (1 - age / 40);
  ctx.fillStyle = `rgba(70,80,74,${(a * 0.5).toFixed(3)})`; ctx.fillRect(x, top, 1, Math.max(0, s - top));
  for(let i = 0; i < 2; i++){ const h = hash2(x * 2 + i, Math.floor(sc / 3)); if(h > 0.35) continue;
    const y = top + Math.floor(hash2(x + i, 623) * Math.max(1, s - top)); ctx.fillStyle = `rgba(150,160,150,${(a * 1.6).toFixed(3)})`; ctx.fillRect(x + Math.round(age * 0.6), y, 1, 1); }
}

// THE PIPE (the owner's: "an actual alien pipe, using imagery (or rather variations of imagery) from the spouts and
// the doors. Teal colouring threaded throughout"): the makers' conduit under the bed, choked with silt till her door opens.
// Its walls the dark stone of her doors, in panels; a teal inlay running its length in the roof and the floor;
// collars every 32px of the spouts' pale cut stone, a lit band in each; her glyph (a bell over three strands) on
// every third panel. At its west end, where he drops in, its mouth: a spout's carved mouth, turned on its side,
// her glyph either side of the hole. Asleep, it is dim; woken, the mouth lights and a pulse runs east along every
// band, the way the water goes
const R1_PIPE = {mouth: R1_CHAN.x0, ribs: 32, wall: 4};
const r1PipeWake = L => { const W = L.swarm; return !W || W.phase !== 'carried' ? 0 : Math.min(1, W.t / 20); };
function r1PipeGlow(x, wake){                                    // a band's light at x: dim asleep; woken, pulses run east
  const run = ((x - frame * 3.2) % 96 + 96) % 96, pulse = Math.max(0, 1 - run / 24);
  return 0.18 + wake * (0.3 + 0.5 * pulse);
}
function r1Glyph(x, y, a){                                       // her glyph, small: a bell over three strands
  ctx.fillStyle = `rgba(120,255,230,${a.toFixed(2)})`;
  ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x - 2, y + 1, 5, 1); for(const dx of [-2, 0, 2]) ctx.fillRect(x + dx, y + 2 + (dx & 1), 1, 2);
}
// Old, like everything the makers left (the owner's: "older please, the rest of the technology is beaten up and aged,
// that's intentional"): its stone chipped, stains weeping down from the roof, cracks; silt drifted along its floor
// with a little dead weed in it; stretches of the teal inlay dead, one flickering; a collar broken, its band out;
// a plaque split. Her glyph (the doors' own, as on her lintel) on a plaque of the spouts' stone every third panel
const R1_PIPE_CRACKS = [[2470, 0, 9], [2541, 1, 12], [2618, 0, 7], [2683, 1, 10], [2731, 0, 13]];   // [x, from the floor?, length]
function r1Plaque(x, y, a, split){                               // her glyph on a plaque of the spouts' pale stone, set in the wall
  for(let j = 0; j < 11; j++) for(let i = 0; i < 9; i++){ if(split && i + j * 0.4 > 7.5) continue;   // (split: its corner gone)
    const edge = i === 0 || j === 0 || i === 8 || j === 10;
    ctx.fillStyle = edge ? '#2a2630' : i === 1 || j === 1 ? '#a29eac' : hash2(x + i, y + j) < 0.12 ? '#4a4652' : '#7e7a88'; ctx.fillRect(x - 4 + i, y + j, 1, 1); }
  ctx.fillStyle = '#3a3640'; ctx.fillRect(x - 3, y + 2, 7, 7);                                     // recessed
  ctx.fillStyle = `rgba(120,255,230,${a.toFixed(2)})`;
  for(const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [0, 2], [-1, 3], [1, 3], [0, 4]]) if(!split || dx + dy < 3) ctx.fillRect(x + dx, y + 3 + dy, 1, 1);
  if(a > 0.3) visGlow(x, y + 5, 7, a * 0.35, JELLY_COL[1]);
}
function drawR1Pipe(L){
  const C = R1_CHAN, P0 = R1_PIPE, wake = r1PipeWake(L), x0 = Math.max(C.x0, Math.floor(camX) - 4), x1 = Math.min(R1.w, camX + VW + 4);
  const top = C.roof, bot = C.floor;
  ctx.fillStyle = '#081016'; ctx.fillRect(C.x0, 256, 2420 - C.x0, bot - 256);                     // the drop: a basin of the same stone
  ctx.fillStyle = '#0a141a'; ctx.fillRect(2420, top, R1.w - 2420, bot - top);                     // inside: dark, her doors' stone
  for(let x = x0; x < x1; x++){
    const k = x - 2420, seam = k >= 0 && k % 16 === 0, chipT = hash2(x, 601) < 0.14, chipB = hash2(x, 611) < 0.1;
    if(seam){ ctx.fillStyle = '#050a0e'; ctx.fillRect(x, top, 1, bot - top); }                  // its panels
    if(x >= 2420){ ctx.fillStyle = chipT ? '#101a20' : '#1a2a34'; ctx.fillRect(x, top - P0.wall, 1, P0.wall - (chipT ? 1 : 0));   // the roof, chipped
      if(!chipT){ ctx.fillStyle = '#2e5a66'; ctx.fillRect(x, top - 1, 1, 1); }
      if(hash2(x, 603) < 0.1){ const n = 2 + Math.floor(hash2(x, 604) * 12);                   // stains, weeping down from it
        ctx.fillStyle = 'rgba(34,50,38,0.7)'; ctx.fillRect(x, top, 1, n); ctx.fillStyle = 'rgba(52,62,40,0.6)'; ctx.fillRect(x, top + n, 1, 1); } }
    ctx.fillStyle = chipB ? '#101a20' : '#1a2a34'; ctx.fillRect(x, bot, 1, P0.wall); if(!chipB){ ctx.fillStyle = '#2e5a66'; ctx.fillRect(x, bot, 1, 1); }   // the floor
    const seg = x >> 3, dead = hash2(seg, 602) < 0.3, flick = !dead && hash2(seg, 605) < 0.08;
    let g = r1PipeGlow(x, wake); if(flick) g *= ((frame >> 2) + seg) % 5 < 2 ? 1 : 0.15;         // the teal thread: dead in stretches, one flickering
    ctx.fillStyle = dead ? '#14262a' : `rgba(120,255,230,${g.toFixed(2)})`; if(x >= 2420 && !chipT) ctx.fillRect(x, top - 3, 1, 1); if(!chipB) ctx.fillRect(x, bot + 2, 1, 1);
    if(x >= 2420){ const sh = Math.max(0, Math.round(1.6 + 1.6 * Math.sin(x * 0.045) + hash2(x >> 2, 606) * 1.2 - 0.6));   // silt along its floor
      if(sh > 0){ ctx.fillStyle = '#1e2a2e'; ctx.fillRect(x, bot - sh, 1, sh); ctx.fillStyle = '#2c393c'; ctx.fillRect(x, bot - sh, 1, 1); }
      if(hash2(x, 607) < 0.03) for(let j = 0; j < 3 + Math.floor(hash2(x, 608) * 3); j++) plot(x + (j & 1), bot - sh - 1 - j, '#1a2418'); } }   // dead weed in it
  for(const [cx, up, n] of R1_PIPE_CRACKS){ if(cx < x0 - 6 || cx > x1 + 6) continue; let x = cx;   // cracks in its walls
    for(let j = 0; j < n; j++){ plot(x, up ? bot - 1 - j : top + j, '#03070a'); if(hash2(cx, j) < 0.45) x += hash2(j, cx) < 0.5 ? -1 : 1; } }
  for(let x = 2420 + P0.ribs, ci = 1; x < R1.w; x += P0.ribs, ci++){ if(x < x0 - 6 || x > x1 + 6) continue;   // the collars: the spouts' pale cut stone
    const broken = ci === 5;                                                                          // (one broken: its upper half gone, its band out)
    for(let y = top - P0.wall - 2; y < bot + P0.wall + 2; y++){ if(y >= top && y < bot) continue; if(broken && y < top && y < top - 2 + Math.floor(hash2(x, y) * 3)) continue;
      const chip = hash2(x + y, 609) < 0.12;
      ctx.fillStyle = '#2a2630'; ctx.fillRect(x - 2, y, 1, 1); ctx.fillRect(x + 2, y, 1, 1);
      ctx.fillStyle = chip ? '#3a3640' : y < top ? '#a29eac' : '#7e7a88'; ctx.fillRect(x - 1, y, 1, 1); ctx.fillStyle = '#625e6c'; ctx.fillRect(x, y, 1, 1); ctx.fillStyle = chip ? '#4a4652' : '#7e7a88'; ctx.fillRect(x + 1, y, 1, 1); }
    if(hash2(ci, 610) < 0.6){ ctx.fillStyle = 'rgba(34,50,38,0.6)'; ctx.fillRect(x - 1, top - P0.wall, 3, 1); ctx.fillRect(x + (ci & 1), top, 1, 3 + ci % 4); }   // stained
    const g = broken ? 0 : r1PipeGlow(x, wake);
    if(!broken){ ctx.fillStyle = `rgba(120,255,230,${Math.min(1, g + 0.15).toFixed(2)})`; ctx.fillRect(x - 1, top - P0.wall, 3, 1); ctx.fillRect(x - 1, bot + P0.wall - 1, 3, 1); }   // a lit band in each
    ctx.fillStyle = '#121e26'; ctx.fillRect(x - 1, top, 3, bot - top);                                // its ring, inside
    if(!broken){ ctx.fillStyle = `rgba(74,224,196,${(g * 0.5).toFixed(2)})`; ctx.fillRect(x, top, 1, bot - top); }
    if(ci % 3 === 1) r1Plaque(x + 16, top + 6, ci === 7 ? 0.08 : 0.2 + g * 0.7, ci === 7); }        // her glyph, every third panel (one split, dead)
  // its mouth, at the west end: a spout's carved mouth on its side, facing east, the hole in it dark; her glyph by it
  const mx = P0.mouth - 3, my = top + 1, mh = bot - top - 2, g = 0.15 + wake * 0.85;
  for(let y = my; y < my + mh; y++) for(let i = 0; i < 7; i++){ const edge = y === my || y === my + mh - 1 || i === 0, hole = i >= 3 && y > my + 5 && y < my + mh - 6;
    if((y < my + 2 && i > 4) || (y > my + mh - 3 && i > 5)) continue;                             // (its corners chipped away)
    ctx.fillStyle = hole ? '#06080c' : edge ? '#2a2630' : i === 1 ? (hash2(i, y) < 0.2 ? '#6a6674' : '#a29eac') : hash2(i + 3, y) < 0.15 ? '#4a4652' : y < my + mh / 2 ? '#7e7a88' : '#625e6c'; ctx.fillRect(mx + i, y, 1, 1); }
  for(let j = 0; j < 7; j++) plot(mx + 2 + (j > 3 ? 1 : 0), my + 2 + j, '#2a2630');                // a crack down it
  ctx.fillStyle = 'rgba(34,50,38,0.7)'; ctx.fillRect(mx + 1, my + mh - 6, 2, 5);                    // stained at its foot
  ctx.fillStyle = `rgba(120,255,230,${g.toFixed(2)})`; ctx.fillRect(mx + 4, my + 6, 1, mh - 12);       // light down in the hole
  r1Glyph(mx + 4, my + 1, g); r1Glyph(mx + 4, my + mh - 5, g);
  if(wake > 0) visGlow(mx + 5, my + mh / 2, 10 + 6 * wake, 0.25 * wake, JELLY_COL[1]);
}

// THE CURRENT (the owner's: "this isn't the tide at work, this is something actively forcing them along. The world
// helping them out... it needs to feel purposeful. Different to the grey water of the Crags"): clear, bright blue
// water, running in lanes of light. It gathers from behind them (the west), its front sweeping past, then runs
// east with them in it: long streaks in tight parallel lanes, a bright core round him, motes riding it
const R1_CUR_COL = ['#7ad8ff', '#c8f0ff', '#2a7ac8'];             // its light, its brightest, its body
// the head: where the water has got to. It bursts from the mouth as the pipe wakes, engulfs him, and then runs just
// ahead of him all the way: foaming, churning, throwing bubbles
function r1CurrentHead(L){
  const W = L.swarm, G = R1_CURRENT, from = R1_PIPE.mouth + 4, to = P.x + P.w + 12;
  if(W.t < G.gather / 2) return null;                              // (the pipe waking: no water yet)
  if(W.t < G.gather) return from + (to - from) * ((W.t - G.gather / 2) / (G.gather / 2)) ** 0.6;
  return to + Math.sin(frame * 0.3) * 1.5;
}
function drawR1Current(L){
  const W = L.swarm; if(!W || W.phase !== 'carried') return;
  const C = R1_CHAN, gx = r1CurrentHead(L); if(gx === null){                           // waking: bubbles seep from the mouth
    for(let i = 0; i < 5; i++){ const u = ((frame * 0.8 + i * 13) % 20) / 20; plot(R1_PIPE.mouth + 4 + u * 10, C.roof + 6 + ((i * 7) % 18), '#c8f4ff'); } return; }
  const v = W.v || 0, x0 = Math.max(R1_PIPE.mouth + 4, camX - 10), x1 = Math.min(gx, camX + VW + 10), y0 = C.roof, h = C.floor - C.roof;
  if(x1 > x0){
    ctx.globalAlpha = 0.3; ctx.fillStyle = R1_CUR_COL[2]; ctx.fillRect(x0, y0, x1 - x0, h); ctx.globalAlpha = 1;   // the body: clear blue, not grey
    for(let lane = 0; lane < 7; lane++){ const y = y0 + 3 + lane * 4, sp = 2 + v * (0.9 + 0.25 * (lane % 3));   // lanes of light, all one way
      for(let i = 0; i < 10; i++){ const len = 6 + ((lane * 7 + i * 13) % 14), x = C.x0 + ((i * 53 + lane * 31 + frame * sp) % (R1.w - C.x0 + 40)) - 20;
        if(x + len < x0 || x > x1) continue;
        ctx.globalAlpha = 0.35 + 0.4 * ((i + lane) % 2); ctx.fillStyle = R1_CUR_COL[i % 3 === 0 ? 1 : 0];
        ctx.fillRect(Math.max(x, x0), y, Math.min(x + len, x1) - Math.max(x, x0), 1); } }
    ctx.globalAlpha = 1;
    for(const ph of [0, Math.PI]) for(let x = Math.floor(x0); x < x1; x++){                 // her light threaded through it: two teal
      const a = x * 0.09 - frame * (0.2 + v * 0.06) + ph, y = Math.round(y0 + h / 2 + Math.sin(a) * 5);   // strands, braided, as in a spout
      ctx.fillStyle = Math.cos(a) > 0 ? (ph ? 'rgba(255,255,255,0.55)' : 'rgba(168,255,240,0.7)') : 'rgba(74,224,196,0.3)'; ctx.fillRect(x, y, 1, 1); }
    for(let i = 0; i < 12; i++){ const x = C.x0 + ((i * 97 + frame * (1.5 + v * 1.1)) % (R1.w - C.x0)), y = y0 + 2 + ((i * 11 + (frame >> 3)) % (h - 4));   // motes
      if(x > x0 && x < x1) plot(x, y, '#ffffff'); } }
  // the head: a churning wall of foam, bulging and folding, bubbles tumbling behind it and spat out ahead
  for(let y = y0; y < y0 + h; y++){ const bulge = Math.sin(y * 0.45 + frame * 0.5) * 2 + Math.sin(y * 0.9 - frame * 0.7) * 1.2 + (hash2(y, frame >> 1) - 0.5) * 2;
    const fx = Math.round(gx + bulge), depth = 5 + Math.floor(hash2(y, frame >> 2) * 5);
    for(let k = 0; k < depth; k++){ const a = k < 2 ? 0.95 : 0.7 - k * 0.07; if(hash2(fx - k, y + frame) < 0.25 && k > 1) continue;
      ctx.fillStyle = k < 2 ? `rgba(255,255,255,${a.toFixed(2)})` : `rgba(200,245,255,${a.toFixed(2)})`; ctx.fillRect(fx - k, y, 1, 1); } }
  for(let i = 0; i < 34; i++){ const r = hash2(i, 401), age = ((frame * (0.9 + r) + i * 7) % 36) / 36;   // bubbles: some 2px rings, most specks
    const ahead = i < 5, bx = ahead ? gx + 2 + age * 8 : gx - 4 - age * (20 + r * 30), by = y0 + 1 + ((i * 5 + Math.floor(age * 6 * (r - 0.5))) % (h - 2) + h) % (h - 2);
    if(bx < x0 - 2 && !ahead) continue;
    if(r > 0.6){ ctx.strokeStyle = `rgba(230,252,255,${(0.8 * (1 - age)).toFixed(2)})`; ctx.lineWidth = 1; ctx.strokeRect(Math.round(bx) + 0.5, Math.round(by) + 0.5, 2, 2); }
    else plot(Math.round(bx), Math.round(by), r > 0.35 ? '#ffffff' : '#c8f4ff'); }
  visGlow(gx - 2, y0 + h / 2, 16, 0.3, '#c8f4ff');
  visGlow(P.x + P.w / 2, P.y + 11, 20, 0.25, R1_CUR_COL[0]);                             // round him, carried
}

function drawR1Hollow(){                                         // the crawl space under the view crag: dark, darker at
  const H = R1_HOLLOW, g = ctx.createLinearGradient(H.x0 - 4, 0, H.x1, 0);   // its back, where the egg is (game/reef1.js)
  g.addColorStop(0, 'rgba(2,6,10,0)'); g.addColorStop(0.45, 'rgba(2,6,10,0.7)'); g.addColorStop(1, 'rgba(2,6,10,0.82)');
  ctx.fillStyle = g; ctx.fillRect(H.x0 - 4, H.roof - 2, H.x1 - H.x0 + 4, 258 - H.roof);
  for(let x = H.x0; x < H.x1; x++){ const d = Math.floor(hash2(x >> 2, 71) * 3.4) + (hash2(x >> 1, 72) < 0.2 ? 1 : 0);   // its roof: lumps of the
    for(let k = 0; k < d; k++) plot(x, H.roof + k, k === d - 1 ? REEF_INK : shBand(REEF_CRAG_PAL, 0.12 + 0.2 * hash2(x, k))); }   // crag's rock hanging, inked, not a ruled line
  for(const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) plot(H.x0 + dx, H.roof + dy, REEF_INK);         // its lip, rounded off
  for(const [dx, dy, c] of [[2, 1, '#8a2a20'], [1, 2, '#c84a2a'], [0, 3, '#e0603a']]) plot(H.x0 + dx, H.roof + dy, c);   // a spike of coral at its lip
  for(const [x, h] of [[H.x0 + 3, 3], [H.x0 + 6, 2], [H.x0 + 11, 2]]) { ctx.fillStyle = '#2c3a3e'; ctx.fillRect(x, 256 - h, 3, h); ctx.fillStyle = REEF_INK; ctx.fillRect(x, 256 - h - 1, 3, 1); }   // rubble at its mouth
}

// the arch's slab over the vent (game/reef1.js, R1_SLAB): painted with the rock, then cut out of it, to be drawn on
// its own, with the hairline cracks that are its tell; it shudders as the spout hits it, and breaks into chunks
let R1_SLAB_IMG = null, R1_TERRAIN = null;
const R1_SLAB_Y = R1_ARCH.top - 3, R1_SLAB_H = 24;                // (with its ink edge above, its spikes below)
function r1Terrain(){
  const T = buildReefTerrain(R1), [x0, x1] = R1_ARCH.slab, w = x1 - x0;
  const c = document.createElement('canvas'); c.width = w; c.height = R1_SLAB_H; const g = c.getContext('2d');
  g.drawImage(T, x0, R1_SLAB_Y, w, R1_SLAB_H, 0, 0, w, R1_SLAB_H);
  const t = R1_ARCH.top - R1_SLAB_Y;                               // the cracks: two jagged hairlines through it, a branch
  for(const [cx, sk] of [[6, 1], [17, -1], [27, 1]]){ let x = cx;
    for(let y = 0; y < 12; y++){ if(hash2(cx * 3, y) < 0.45) x += sk * (hash2(y, cx) < 0.5 ? 1 : -1) || 0;
      g.fillStyle = REEF_INK; g.fillRect(x, t + y, 1, 1); g.fillStyle = '#8a4a44'; g.fillRect(x - 1, t + y, 1, 1);   // (its lit lip)
      if(y === 5){ g.fillStyle = '#2a0c10'; for(let i = 1; i < 5; i++) g.fillRect(x + sk * i, t + y + (i >> 1), 1, 1); } } }
  T.getContext('2d').clearRect(x0, R1_SLAB_Y, w, R1_SLAB_H);
  R1_SLAB_IMG = c; R1_TERRAIN = T;
  return T;
}
let R1_CHUNKS = [];
function r1ChunksReset(){ R1_CHUNKS = []; }
function r1Chunks(){ const R = rng(frame + 7), [x0, x1] = R1_ARCH.slab;
  for(let i = 0; i < 16; i++){ const sz = 2 + Math.floor(R() * 3);
    R1_CHUNKS.push({x: x0 + R() * (x1 - x0 - sz), y: R1_ARCH.top + R() * 10, sz, vx: (R() - 0.5) * 1.6, vy: -0.6 - R() * 1.4, c: shBand(REEF_CRAG_PAL, 0.25 + R() * 0.5), rest: false}); }
  for(let i = 0; i < 10; i++) burst(x0 + R() * (x1 - x0), R1_ARCH.top + 12, '#c8f4ff', 1);
}
function r1ChunksTick(){
  for(const c of R1_CHUNKS){ if(c.rest) continue; const wet = c.y > R1_W;
    c.vy = Math.min(c.vy + (wet ? 0.05 : 0.15), wet ? 1.1 : 4); c.vx *= wet ? 0.95 : 0.99; c.x += c.vx; c.y += c.vy;
    if(c.y + c.sz >= 256){ c.y = 256 - c.sz; c.rest = true; } }   // (rubble, by the vent, for good)
}
function drawR1Slab(L){
  const [x0, x1] = R1_ARCH.slab;
  if(!L.broke){ const sh = L.burstHit > 0 ? ((frame >> 1) & 1 ? 1 : -1) : 0;       // shuddering as the spout hits it
    if(R1_SLAB_IMG) ctx.drawImage(R1_SLAB_IMG, x0 + sh, R1_SLAB_Y + (sh > 0 ? 1 : 0)); }
  else for(let y = R1_ARCH.top; y < R1_ARCH.top + 12; y++){                   // the stumps: broken faces, inked
    plot(x0 - 1 - (hash2(x0, y) < 0.35 ? 1 : 0), y, REEF_INK); plot(x1 + (hash2(x1, y) < 0.35 ? 1 : 0), y, REEF_INK); }
  for(const c of R1_CHUNKS){ ctx.fillStyle = c.c; ctx.fillRect(Math.round(c.x), Math.round(c.y), c.sz, c.sz);
    ctx.fillStyle = REEF_INK; ctx.fillRect(Math.round(c.x), Math.round(c.y) + c.sz - 1, c.sz, 1); }
}

// the air seep (game/reef1.js, R1_SEEP): a crack in the bed and a stream of bubbles to the surface, wobbling; and
// the seam along the bed to it, the odd bubble escaping (the clue by her door)
function drawR1Seep(){
  const x0 = R1_SEEP.seam, x1 = R1_SEEP.x, bed = 256;
  for(let x = x0; x <= x1 + 4; x++){ const d = hash2(x, 7) < 0.3 ? 1 : 0;                       // the seam, a hairline crack
    if(hash2(x, 3) < 0.75) plot(x, bed + d, x > x1 - 6 ? '#0a1014' : '#121a1e'); }
  for(const [dx, dy, c] of [[-6, -1, '#3a4a50'], [-5, -1, '#4c5e64'], [-4, -2, '#5e7076'], [-3, -1, '#4c5e64'],   // the seep's mouth: a
      [3, -1, '#4c5e64'], [4, -2, '#5e7076'], [5, -1, '#4c5e64'], [6, -1, '#3a4a50'], [-1, 0, '#05080a'], [0, 0, '#05080a'], [1, 0, '#05080a']])   // pale lip
    plot(x1 + dx, bed + dy, c);
  carryGlowAt(x1, bed - 4, 10, 0.12 + Math.sin(frame * 0.07) * 0.03, '#c8f4ff');                  // (a faint shimmer over it)
  for(let i = 0; i < 26; i++){                                                                   // the stream
    const span = bed - R1_W, sp = 0.7 + (i % 4) * 0.22, ph = (frame * sp + i * 29) % span, y = bed - 2 - ph, u = ph / span;
    const x = x1 + Math.sin(ph * 0.11 + i * 1.7) * (1 + u * 4) + ((i * 7) % 5) - 2;
    ctx.fillStyle = `rgba(214,248,255,${(0.9 - u * 0.45).toFixed(2)})`; const r = (i % 5 === 0) ? 2 : 1;
    ctx.fillRect(Math.round(x), Math.round(y), r, r);
    if(r === 2){ ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  for(let i = 0; i < 8; i++){                                                                    // the seam's strays
    const per = 120, t = (frame + i * 61) % per, n = Math.floor((frame + i * 61) / per);
    const u = hash2(n * 7 + i, 11) ** 0.6, x = Math.round(x0 + (x1 - 8 - x0) * u);             // (more towards the seep)
    if(t > 50) continue; const y = bed - 1 - t * 0.5;
    ctx.fillStyle = `rgba(200,244,255,${(0.55 * (1 - t / 50)).toFixed(2)})`; ctx.fillRect(x + Math.round(Math.sin(t * 0.2)), Math.round(y), 1, 1); }
}

function drawR1World(L){
  for(const [x, h] of R1_KELP) if(x > camX - 20 && x < camX + VW + 20) r1Kelp(x, h, x * 0.13, false);
  r1Streaks();
  for(const S of R1_SHOALS) drawShoal(S);
  drawR1Door(); drawAlienDoor(R1_DOOR);
  drawR1Slab(L);
  drawR1Seep();
  drawR1Hollow();
  drawCarry(R1_CARRY);
  R1_LANCERS.forEach(drawLancer);
  drawR1Swarm(L);
  drawBigFish(R1_FISH);
  drawR1Dark(L);
  drawR1Current(L);
}
function drawR1Front(L){
  for(const h of R1.hides) drawReefWeed(h);
  for(const [x, h] of R1_KELP_FRONT) if(x > camX - 20 && x < camX + VW + 20) r1Kelp(x, h, x * 0.09, true);
  for(const S of R1_SPOUTS) drawSpout(S);
  if(P.carry) drawCarryStone(P.carry, R1_CARRY);
}
function drawR1FG(cx, cy){
  const z = REEF_Z.near, bot = Math.round(depthY(R1_FG_FOOT, z, cy));
  depthWarm('r1-fg', () => R1_FG.map(([x, w, h, seed]) => [reefCragImg(seed, w, h), z, {keep: 0.6}]));
  depthLayer(z, () => {                                       // (engine/depth.js: baked while the focus is still)
    for(const [x, w, h, seed] of R1_FG){ const sx = Math.round(depthX(x - w / 2, z, cx));
      if(sx > VW + 30 || sx + w + 60 < 0 || bot - h - REEF_CRAG_PAD > VH) continue;
      depthDraw(reefCragImg(seed, w, h), sx - REEF_CRAG_PAD, bot - h - REEF_CRAG_PAD); } }, {baked: true, keep: 0.6});
  r1ViewSharp(cx, cy);
}
// the view (game/reef1.js, R1_VISTAS): everything has gone soft; a veil of the water's dark over it, and the nest
// drawn again on top, sharp, fading in as the focus pulls: the vent's mouth and its socket waiting by her door (the nest empty)
function r1ViewSharp(cx, cy){
  const V = VIS.cur; if(!V || !V.boost || VIS.k <= 0) return;
  const e = VIS.k * VIS.k * (3 - 2 * VIS.k);
  ctx.fillStyle = `rgba(4,10,16,${(0.38 * e).toFixed(3)})`; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.translate(-cx, -cy); ctx.globalAlpha = e;
  drawR1Door(); drawAlienDoor(R1_DOOR);                         // her door, solid (soft, its dark melted into the water's)
  drawSpout(R1_SPOUTS[1]);                                      // the vent's mouth, sharp too (the owner's: as clear as the socket and the door)
  drawSocket(R1_CARRY, R1_K[1]); socketLit(R1_CARRY, R1_K[1]);
  for(const s of R1_CARRY.stones) if(s.socket === R1_K[1]) drawCarryStone(s, R1_CARRY);   // (the arch's stone stays soft: where, not how)
  ctx.restore(); ctx.globalAlpha = 1;
}
