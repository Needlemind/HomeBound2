// ═══ THE WRECK'S END: their gate into the Lost City (DESIGN.md, the Wreck, the end) ═══
// The owner's: "animate Barnes and Jelly entering the Lost City through a big sci-fi equivalent of a portcullis here at
// the end of the Wreck. Then having the Maker architecture and perhaps some Octopus ship structures collapse behind
// them... a big octopus creature could pull the structures down... Then we fade to black and let the Grey Theme play
// for a beat or two."
// After the mural: their gate at the ledge's east end wakes (its runes, pillar by pillar) and its portcullis heaves up;
// he walks in, into the dark, her dull light going with him. The camera stays out. Below, the void stirs: the deep one
// (the crew's own kind, the size of the ship, in the ship's colours) puts its arms up round their tower, its arm with
// the last rings, the last span of their gantry and the stern's end, lifts its head, opens its eyes, and pulls them all
// down. The camera goes back to the gate; one arm lunges for it; the portcullis slams. Black; the grey theme, alone;
// the end card. The pieces that fall are cut out of the painted level (and put back on a restart).

const WK_GATE = {x: 4278, y: 1196, w: 60, h: 76};                 // (WK_LEDGE.y) the opening's middle, its sill; its size
const WK_GT = {wake: 40, lift: [50, 190], heave: [50, 100, 150], walk: 196, in: [292, 352], hide: 352,
  pan: [360, 470], rise: [400, 440, 470, 500], head: [450, 610], eye: [596, 630], grip: [620, 700], pull: 700, sink: 790,
  back: [870, 930], lunge: [896, 938], slam: 930, dark: [954, 1014], end: 1254};
const WK_GCAM = {gate: {x: 4080, y: 1086}, deep: {x: 3700, y: 1066}, settle: 45};   // settle: frames to glide from where the camera was onto the gate (the owner's: it jumped there in one frame)
// the deep one: its head's middle and its rise; its arms (from below the void, each to a piece: a point on the piece,
// the wrap's size and turns, how thick, which side its suckers)
const WK_DEEP = {x: 3940, y0: 1480, y1: 1272, sink: 1500,
  arms: [{bx: 3880, piece: 'tower', at: [38, 1090], R: 22, turns: 2.2, pitch: 9, axis: 'v', r0: 8, side: 1, grow: 0},
         {bx: 4010, piece: 'beam', at: [150, 10], R: 9, turns: 2, pitch: 10, axis: 'h', r0: 7, side: -1, grow: 1},
         {bx: 3760, piece: 'stern', at: [62, 26], R: 14, turns: 1.6, pitch: 8, axis: 'h', r0: 7, side: 1, grow: 2},
         {bx: 3716, piece: 'span', at: [150, 20], R: 7, turns: 1.6, pitch: 9, axis: 'h', r0: 6, side: -1, grow: 3}],
  lunge: {bx: 4150, r0: 9}};
// what falls: each a shape cut out of the painted level (its outline; jagged where it's torn out of her), the point it
// turns about, the way it goes (turning, sliding), when it lets go
const WK_FALL = {
  tower: {poly: [[3780, 0], [3836, 0], [3836, 1144], [3780, 1144]], pivot: [3816, 1144], turn: 0.0003, delay: 30},
  beam: {poly: [[3836, 1090], [4094, 1090], [4094, 1180], [3836, 1180]], pivot: [3836, 1100], turn: 0.004, delay: 0},
  stern: {poly: [[3686, 1104], [3712, 1096], [3740, 1102], [3766, 1094], [3800, 1098], [3800, 1150], [3770, 1154], [3742, 1148], [3714, 1156], [3690, 1146]], pivot: [3760, 1150], turn: -0.003, delay: 14},
  span: {poly: [[3556, 1222], [3796, 1222], [3796, 1360], [3556, 1360]], pivot: [3740, 1240], turn: 0.0012, delay: 40}};

// ── its state ──
function wkGateNew(){ return {t: 0, lift: 0, walk: false, inside: 0, shake: 0, cam: {x: camX, y: camY}, from: {x: camX, y: camY}, head: WK_DEEP.y0, eye: 0, look: 1,
  arms: WK_DEEP.arms.map(() => ({g: 0})), lunge: {g: 0, back: 0}, bits: [], bubbles: [], cut: false}; }
const wkGateHid = L => !!L.gate && L.gate.t >= WK_GT.hide;
const wkGateIn = L => L.gate ? Math.max(0, Math.min(1, (L.gate.t - WK_GT.in[0]) / (WK_GT.in[1] - WK_GT.in[0]))) : 0;
function wkGateDark(L){ const G = L.gate; if(!G) return 0; const [a, b] = WK_GT.dark; return Math.max(0, Math.min(1, (G.t - a) / (b - a))); }

// the pieces: cut out of the painted level (its picture and its cerise rim), their glows and rings taken off; put back
let WK_TORN = null;
function wkCutPieces(){
  if(WK_TORN) return; WK_TORN = {};
  const T = CUR.terrain, Rm = WK_RIM;
  for(const k in WK_FALL){ const F = WK_FALL[k], xs = F.poly.map(p => p[0]), ys = F.poly.map(p => p[1]);
    const x0 = Math.min(...xs) - 2, y0 = Math.min(...ys) - 2, w = Math.max(...xs) - x0 + 4, h = Math.max(...ys) - y0 + 4;
    const pic = (src) => { if(!src) return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
      g.beginPath(); F.poly.forEach(([x, y], i) => i ? g.lineTo(x - x0, y - y0) : g.moveTo(x - x0, y - y0)); g.closePath(); g.clip();
      g.drawImage(src, x0, y0, w, h, 0, 0, w, h); return c; };
    const keep = (src) => { if(!src) return null; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, x0, y0, w, h, 0, 0, w, h); return c; };
    const P0 = {x0, y0, w, h, pic: pic(T), rim: pic(Rm), was: keep(T), wasRim: keep(Rm), emit: []};
    for(const src of [T, Rm]){ if(!src) continue; const g = src.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-out';
      g.beginPath(); F.poly.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.restore(); }
    for(let i = WK_EMIT.length - 1; i >= 0; i--){ const [x, y] = WK_EMIT[i]; if(wkInPoly(x, y, F.poly)){ P0.emit.push(WK_EMIT[i]); WK_EMIT.splice(i, 1); } }
    WK_TORN[k] = P0; }
  for(const A of [WK_KRINGS[4], WK_KRINGS[5], WK_LAST]) A.off = true;
}
function wkPutBack(){
  if(!WK_TORN) return; const T = CUR.terrain, Rm = WK_RIM;
  for(const k in WK_TORN){ const C = WK_TORN[k];
    if(T && C.was){ const g = T.getContext('2d'); g.clearRect(C.x0, C.y0, C.w, C.h); g.drawImage(C.was, C.x0, C.y0); }
    if(Rm && C.wasRim){ const g = Rm.getContext('2d'); g.clearRect(C.x0, C.y0, C.w, C.h); g.drawImage(C.wasRim, C.x0, C.y0); }
    WK_EMIT.push(...C.emit); }
  for(const A of [WK_KRINGS[4], WK_KRINGS[5], WK_LAST]) A.off = false;
  WK_TORN = null;
}
function wkInPoly(x, y, poly){ let inside = false; for(let i = 0, j = poly.length - 1; i < poly.length; j = i++){ const [xi, yi] = poly[i], [xj, yj] = poly[j];
  if((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside; } return inside; }
// where a piece is now: its turn about its pivot, its slide down
function wkPieceAt(G, k){ const S = G.fall && G.fall[k]; return S || {a: 0, dx: 0, dy: 0}; }
function wkPiecePt(G, k, lx, ly){ const F = WK_FALL[k], C = WK_TORN && WK_TORN[k], S = wkPieceAt(G, k);
  const wx = (C ? C.x0 : 0) + lx, wy = (C ? C.y0 : 0) + ly, [px, py] = F.pivot, c = Math.cos(S.a), s = Math.sin(S.a);
  return {x: px + (wx - px) * c - (wy - py) * s + S.dx, y: py + (wx - px) * s + (wy - py) * c + S.dy}; }

// ── each frame (from wkHoldTick) ──
function wkGateTick(L){
  const G = L.gate, t = ++G.t, T = WK_GT, gx = WK_GATE.x, pan = kitPan(gx);
  P.vx = 0;
  // the gate wakes; heaves up
  if(t === 1){ STING.lashes.length = 0; SND.sfx('hum', 0.7, pan, 0.8, 0.6); SND.sfx('chime', 0.8, pan, 0.4, 0.8); }
  if(T.heave.includes(t)){ SND.sfx('grind', 0.6, pan, 0.8, 0.5); SND.sfx('stomp', 0.45, pan, 0.6, 0.5); G.shake = Math.max(G.shake, 1.2); }
  if(t >= T.lift[0] && t <= T.lift[1]){ const u = (t - T.lift[0]) / (T.lift[1] - T.lift[0]), step = Math.min(2, Math.floor(u * 3)), f = u * 3 - step;
    G.lift = (step + ease(Math.min(1, f * 1.6))) / 3;
    if(t % 9 === 0 && f < 0.6){ const x = gx - WK_GATE.w / 2 + Math.random() * WK_GATE.w; G.bits.push({x, y: WK_GATE.y - WK_GATE.h, vx: 0, vy: 0.2, a: 0, col: '#4a5a60', life: 80}); } }
  // he walks in; her light goes in with him
  if(t >= T.walk && t < T.hide){ const to = gx - 5;
    if(P.x < to - 0.5){ P.dir = 1; P.x = Math.min(to, P.x + 0.75); P.vx = 0.75; if(t % 6 === 0){ P.anim = (P.anim + 1) % 8; if(P.anim === 0 || P.anim === 4) SND.sfx('step', 0, 0, 0.7, 0.3); } }
    else if(P.x > to + 0.5){ P.dir = -1; P.x = Math.max(to, P.x - 0.75); P.vx = -0.75; if(t % 6 === 0) P.anim = (P.anim + 1) % 8; }
    else { P.anim = 0; } }
  G.inside = wkGateIn(L);
  if(t === T.in[0] + 20){ SND.sfx('rumble', 0.4, -0.3, 0.6, 0.6); G.shake = Math.max(G.shake, 0.8); }
  // the camera: out, west over the void; back to the gate
  const C0 = WK_GCAM.gate, C1 = WK_GCAM.deep;
  if(t <= WK_GCAM.settle){ const u = ease(t / WK_GCAM.settle), F = G.from; G.cam = {x: F.x + (C0.x - F.x) * u, y: F.y + (C0.y - F.y) * u}; }   // (from where he left it, before the first heave)
  if(t >= T.pan[0] && t <= T.pan[1]){ const u = ease((t - T.pan[0]) / (T.pan[1] - T.pan[0])); G.cam = {x: C0.x + (C1.x - C0.x) * u, y: C0.y + (C1.y - C0.y) * u}; }
  if(t >= T.back[0] && t <= T.back[1]){ const u = ease((t - T.back[0]) / (T.back[1] - T.back[0])); G.cam = {x: C1.x + (C0.x - C1.x) * u, y: C1.y + (C0.y - C1.y) * u}; }
  // the deep one: the pieces cut out as the camera leaves him (nothing seen to change), its arms up, its head, its eyes
  if(t === T.pan[0]){ wkCutPieces(); G.fall = {}; for(const k in WK_FALL) G.fall[k] = {a: 0, dx: 0, dy: 0, va: 0, vy: 0}; }
  if(t === T.rise[0]){ SND.sfx('surge', 0.5, -0.2, 0.7, 0.7); SND.sfx('rumble', 0.3, 0, 0.8, 0.6); G.shake = Math.max(G.shake, 1.5); }
  WK_DEEP.arms.forEach((A, i) => { const s = T.rise[A.grow], g = G.arms[i]; if(t >= s) g.g = Math.min(1, g.g + 1 / 70);
    if(t === s + 60) SND.sfx('creak', 0.5 + i * 0.1, kitPan(A.bx), 0.6, 0.5); });
  if(t >= T.head[0] && t <= T.head[1]) G.head = WK_DEEP.y0 + (WK_DEEP.y1 - WK_DEEP.y0) * ease((t - T.head[0]) / (T.head[1] - T.head[0]));
  if(t === T.head[0] + 40) SND.sfx('grumble', 0.45, -0.1, 0.9, 0.7);
  if(t >= T.eye[0]) G.eye = Math.min(1, (t - T.eye[0]) / (T.eye[1] - T.eye[0]));
  if(t === T.eye[0]){ SND.sfx('grumble', 0.32, 0, 1, 0.8); SND.sfx('heart', 0.5, 0, 0.5, 0.6); }
  if(t >= T.grip[0] && t < T.pull && t % 14 === 0){ SND.sfx('creak', 0.35 + Math.random() * 0.15, kitPan(3800), 0.7, 0.5); G.shake = Math.max(G.shake, 0.7); }
  // the pull: each piece lets go in turn, turns and goes down into the void with its arm; the head goes with them
  if(t >= T.pull && G.fall){ for(const k in WK_FALL){ const F = WK_FALL[k], S = G.fall[k], d = t - T.pull - F.delay; if(d < 0) continue;
      if(d === 0){ SND.sfx('crash', 0.5 + Math.random() * 0.2, kitPan(F.pivot[0]), 0.9, 0.6); SND.sfx('grind', 0.4, kitPan(F.pivot[0]), 0.7, 0.5); G.shake = Math.max(G.shake, 3);
        for(let i = 0; i < 14; i++) G.bits.push({x: F.pivot[0] + (Math.random() - 0.5) * 40, y: F.pivot[1] + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.5) * 1.2, vy: Math.random() * 0.6, a: 0, col: Math.random() < 0.5 ? '#2e5a66' : WK_S.plate, life: 120}); }
      S.va += F.turn; S.va *= 0.985; S.a += S.va; S.vy = Math.min(3.2, S.vy + 0.07); S.dy += S.vy; }
    if(t > T.sink) G.head = Math.min(WK_DEEP.sink, G.head + Math.min(2.6, (t - T.sink) * 0.03)); else G.head += 0.12;
    if(t === T.pull + 30) SND.sfx('rush', 0.5, 0, 0.6, 0.7); }
  if(t > T.rise[0] && t < T.sink + 60 && Math.random() < (t > T.pull ? 0.35 : 0.12)) G.bubbles.push({x: 3800 + Math.random() * 280, y: 1290, r: 0.5 + Math.random() * 1.6, vy: -0.4 - Math.random() * 0.6, life: 160});
  // the lunge at the gate; the slam
  if(t >= T.lunge[0] && t < T.slam + 4) G.lunge.g = Math.min(1, ease((t - T.lunge[0]) / (T.lunge[1] - T.lunge[0])) * 1.02);
  if(t === T.lunge[0]){ SND.sfx('surge', 0.7, kitPan(4150), 0.9, 0.6); SND.sfx('grumble', 0.5, kitPan(4150), 0.8, 0.6); }
  if(t >= T.slam && G.lift > 0){ G.lift = Math.max(0, G.lift - 0.2);
    if(G.lift === 0){ SND.sfx('crash', 0.35, pan, 1, 0.5); SND.sfx('stomp', 0.3, pan, 1, 0.4); SND.sfx('land', 0.5, pan, 0.8, 0.4); G.shake = 5;
      for(let i = 0; i < 22; i++) G.bits.push({x: gx + (Math.random() - 0.5) * WK_GATE.w, y: WK_GATE.y - 2, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 1.4, a: 0, col: Math.random() < 0.5 ? '#8a9aa0' : '#2e5a66', life: 70}); } }
  if(t > T.slam + 6) G.lunge.back = Math.min(1, G.lunge.back + 0.03);
  // black, the grey theme alone; the end
  if(t === T.dark[1]){ wkSaved().cp = 0; saveProgress(); }                                                       // (a replay starts at the beginning)
  if(t >= T.end && !gameover){ gameover = true; win = true; overAt = frame; }
  // what drifts
  for(const b of G.bits){ b.x += b.vx; b.y += b.vy; b.vy = Math.min(1.4, b.vy + 0.04); b.vx *= 0.98; b.life--; }
  G.bits = G.bits.filter(b => b.life > 0);
  for(const b of G.bubbles){ b.y += b.vy; b.x += Math.sin((b.life + b.r * 9) * 0.08) * 0.2; b.life--; }
  G.bubbles = G.bubbles.filter(b => b.life > 0);
  G.shake *= 0.93; if(G.shake < 0.05) G.shake = 0;
  camX = Math.round(G.cam.x + (G.shake ? (Math.random() - 0.5) * G.shake * 2 : 0));
  camY = Math.round(G.cam.y + (G.shake ? (Math.random() - 0.5) * G.shake * 2 : 0));
}
function wkGateReset(L){ L.gate = null; wkPutBack(); }

// ── drawing ──
// the gate: its frame and the passage are painted (wkPaintGate); the portcullis moves: heavy bars, two crossbars with
// their thread, teeth; raised up behind the lintel
const WK_GBAR = {black: '#06090c', core: '#46565e', side: '#2e5a66', lit: '#b8d0d4', white: '#e8fffa'};
function wkPaintGate(g, R){
  const G = WK_GATE, x0 = G.x - G.w / 2, x1 = G.x + G.w / 2, y0 = G.y - G.h, y1 = G.y;
  R(x0, y0, G.w, G.h, '#020507');                                                                                  // the passage: dark
  for(let k = 1; k <= 5; k++){ const i = k * 4, a = (0.5 - k * 0.08).toFixed(2);                                    // its frames, going away
    g.strokeStyle = `rgba(46,90,102,${a})`; g.lineWidth = 1; g.strokeRect(x0 + i + 0.5, y0 + i * 0.8 + 0.5, G.w - i * 2 - 1, G.h - i * 0.8 - 1);
    WK_EMIT.push([x0 + i + 1, y0 + i * 0.8 + 2, 0, 0, 'dot'], [x1 - i - 2, y0 + i * 0.8 + 2, 0, 0, 'dot']); }
  R(x0, y1 - 2, G.w, 2, '#0e161c');
  wkMakersBeam(g, x0 - 12, y0 - 6, 12, G.h + 6, {bare: true}); wkMakersBeam(g, x1, y0 - 6, 12, G.h + 6, {bare: true});   // its pillars
  wkMakersBeam(g, x0 - 16, y0 - 18, G.w + 32, 12, {bare: true, collar: 24});                                         // its lintel
  wkMakersBeam(g, x0 - 16, y1 - 3, G.w + 32, 3, {bare: true});                                                       // its sill
  const keep = ctx; ctx = g; drawMakersPlaque(G.x, y0 - 30, 0.5, true); ctx = keep; WK_EMIT.push([G.x, y0 - 27, 0, 0, 'glyph']);
}
function drawWKGate(L){
  const G = WK_GATE, Q = L.gate, lift = Q ? Q.lift : 0, x0 = G.x - G.w / 2, y0 = G.y - G.h;
  if(G.x + 40 < camX || G.x - 40 > camX + VW) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, G.w, G.h); ctx.clip();
  const oy = Math.round(y0 - lift * (G.h + 6)), B = WK_GBAR;
  for(let i = 0; i < 8; i++){ const x = x0 + 3 + i * 7.5 | 0;
    ctx.fillStyle = B.black; ctx.fillRect(x - 1, oy, 5, G.h - 3); ctx.fillStyle = B.core; ctx.fillRect(x, oy, 3, G.h - 4);
    ctx.fillStyle = B.side; ctx.fillRect(x + 2, oy, 1, G.h - 4); ctx.fillStyle = B.lit; ctx.fillRect(x, oy, 1, G.h - 4);
    ctx.fillStyle = B.black; ctx.fillRect(x - 1, oy + G.h - 4, 5, 2); ctx.fillStyle = B.lit; ctx.fillRect(x + 1, oy + G.h - 3, 1, 3); }   // its teeth
  for(const cy of [12, 44]){ ctx.fillStyle = B.black; ctx.fillRect(x0, oy + cy - 1, G.w, 6); ctx.fillStyle = B.core; ctx.fillRect(x0, oy + cy, G.w, 4); ctx.fillStyle = B.lit; ctx.fillRect(x0, oy + cy, G.w, 1);
    for(let i = 3; i < G.w; i += 7){ ctx.fillStyle = B.side; ctx.fillRect(x0 + i, oy + cy + 2, 1, 1); } }
  ctx.restore();
}
// the deep one's head, painted once: a great dome in the ship's own colours, mottled, its rim lit cerise from above;
// glands along it (drawn lit, in its own light)
let WK_DEEP_PIC = null;
const WK_DEEP_SIZE = {w: 170, h: 130};
function wkDeepPic(){
  if(WK_DEEP_PIC) return WK_DEEP_PIC;
  const {w, h} = WK_DEEP_SIZE, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), id = g.createImageData(w, h), D = id.data;
  const S = WK_S, cols = [S.ink, S.flesh, S.plateD, S.fleshL, S.plate, S.plateL, S.plateH].map(wkHex), rx = w / 2 - 2, ry = h - 4, cx = w / 2;
  for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){
    const nx = (x - cx) / rx, ny = (h - 1 - y) / ry, r = nx * nx + ny * ny * (ny > 0 ? 1 : 0);
    if(ny > 1 || r > 1) continue;
    const edge = r > 0.93, top = ny > Math.sqrt(Math.max(0, 1 - nx * nx)) - 0.06;
    const lit = Math.max(0, -nx * 0.35 + ny * 0.9), m = wkN(x * 0.09, y * 0.09) * 0.5 + wkN(x * 0.23 + 40, y * 0.23) * 0.25;
    let k = edge ? 0 : Math.round(1 + lit * 3.2 + m * 1.6 - (1 - ny) * 0.8); if(top && !edge) k = 6;
    if(!edge && hash2(x * 3 + 7, y * 5) < 0.018) k = 2;                                                         // its pits
    k = Math.max(0, Math.min(6, k)); const o = (y * w + x) * 4, [rr, gg, bb] = cols[k]; D[o] = rr; D[o + 1] = gg; D[o + 2] = bb; D[o + 3] = 255; }
  g.putImageData(id, 0, 0); WK_DEEP_PIC = c; return c;
}
const WK_DEEP_GLANDS = [[-62, -30], [-48, -64], [-22, -92], [8, -104], [36, -88], [58, -58], [70, -26], [-30, -40], [26, -46]];
// an arm: up out of the void to its piece, round it (a wrap, a coil over the top), its suckers out; grown by g
function wkArmPts(bx, by, T, A, g, wob){
  const pts = [], R = A.R, side = A.side, ex = T.x - side * R, ey = T.y + (A.axis === 'v' ? A.pitch * A.turns * 0.5 : 0), cx = bx + side * 30, cy = (by + ey) / 2;
  for(let i = 0; i <= 60; i++){ const u = i / 60, x = (1 - u) * (1 - u) * bx + 2 * (1 - u) * u * cx + u * u * ex, y = (1 - u) * (1 - u) * by + 2 * (1 - u) * u * cy + u * u * ey;
    const w = Math.sin(u * 7 - frame * 0.05) * wob * Math.sin(u * Math.PI); pts.push([x + w, y, 1]); }
  // the wrap: a coil round the piece (an upright: across it, climbing; a beam: over and under it, along it); the
  // turns behind the piece hidden (depth < 0), so it reads as wrapped
  const n = Math.round(30 * A.turns);
  for(let i = 1; i <= n; i++){ const u = i / 30, th = Math.PI + u * Math.PI * 2, r = R * (1 - u / A.turns * 0.3);
    if(A.axis === 'v') pts.push([T.x + side * Math.cos(th) * r, ey - u * A.pitch + Math.sin(th) * r * 0.22, Math.sin(th) * side <= 0.15 ? 1 : 0]);
    else pts.push([T.x - side * R + side * u * A.pitch + side * (Math.cos(th) + 1) * r * 0.25, T.y + Math.sin(th) * r * 0.6 * -side, Math.cos(th) >= -0.2 ? 1 : 0]); }
  const k = Math.max(2, Math.round(pts.length * g)); return pts.slice(0, k);
}
const WK_DEEP_COL = {ink: WK_S.ink, d: WK_S.plateD, b: WK_S.plate, l: WK_S.plateL};
function wkDrawArm(pts, r0, side){ if(pts.length < 2) return; const n = pts.length, rad = i => r0 + (1.4 - r0) * (i / Math.max(1, n - 1));
  let run = []; const flush = (i) => { if(run.length > 1) wkTent(ctx, run, rad(i - run.length), rad(i - 1), {col: WK_DEEP_COL, suck: 6, side}); run = []; };   // (each visible run: its own thickness along the arm)
  for(let i = 0; i < n; i++){ if(pts[i][2] === 0){ flush(i); continue; } run.push(pts[i]); } flush(n); }
// in the background (behind the painted level): its head, rising out of the void
function drawWKDeepBack(L, cx, cy){
  const G = L.gate; if(!G || G.head >= WK_DEEP.sink - 4 || G.t < WK_GT.head[0]) return;
  const pic = wkDeepPic(), x = Math.round(WK_DEEP.x - pic.width / 2 - cx), y = Math.round(G.head - pic.height - cy);
  ctx.drawImage(pic, x, y);
}
// in the world (over the painted level): what falls, then its arms
let WK_DEEP_CV = null;
function drawWKDeepWorld(L){
  const G = L.gate; if(!G || !G.fall || !WK_TORN) return;
  if(!WK_DEEP_CV){ WK_DEEP_CV = document.createElement('canvas'); WK_DEEP_CV.width = VW; WK_DEEP_CV.height = VH; }
  const g = WK_DEEP_CV.getContext('2d'), main = ctx, cx = Math.round(camX), cy = Math.round(camY);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, VW, VH); g.setTransform(1, 0, 0, 1, -cx, -cy); ctx = g;
  try { wkDeepWorldAt(G); } finally { ctx = main; }
  main.save(); main.imageSmoothingEnabled = false; main.drawImage(WK_DEEP_CV, cx, cy); main.restore();      // (at the level's own scale: its pixels)
}
function wkDeepWorldAt(G){
  for(const k in WK_TORN){ const C = WK_TORN[k], S = G.fall[k], F = WK_FALL[k]; if(S.dy > 400 || !C.pic) continue;
    ctx.save(); ctx.translate(F.pivot[0] + S.dx, F.pivot[1] + S.dy); ctx.rotate(S.a); ctx.drawImage(C.pic, C.x0 - F.pivot[0], C.y0 - F.pivot[1]); ctx.restore(); }
  const by = Math.max(G.head + 40, 1300);
  WK_DEEP.arms.forEach((A, i) => { const g = G.arms[i].g; if(g <= 0) return; const T = wkPiecePt(G, A.piece, A.at[0], A.at[1]);
    wkDrawArm(wkArmPts(A.bx, by + 60, T, A, g, G.t < WK_GT.grip[0] ? 6 : 2), A.r0, A.side); });
  if(G.lunge.g > 0){ const g = G.lunge.g * (1 - G.lunge.back * 0.9), tip = {x: WK_GATE.x - 30 + 26 * g, y: WK_GATE.y - 24 - 10 * g};
    const pts = []; for(let i = 0; i <= 60; i++){ const u = i / 60 * g, x = WK_DEEP.lunge.bx + (tip.x - WK_DEEP.lunge.bx) * u + Math.sin(u * 6 - frame * 0.2) * 5 * (1 - u),
      y = 1330 + (tip.y - 1330) * u - Math.sin(u * Math.PI) * 30; pts.push([x, y, 1]); }
    wkDrawArm(pts, WK_DEEP.lunge.r0, -1); }
}
// in its own light: the rim of what falls, its eyes, its glands, the arms' photophores; the gate's runes; the bits, the
// bubbles; the dark of the passage as he goes in
function drawWKDeepGlow(L){
  const G = L.gate; if(!G) return;
  // the gate's runes, waking up its pillars; the thread on the crossbars while it heaves
  { const Gt = WK_GATE, x0 = Gt.x - Gt.w / 2, x1 = Gt.x + Gt.w / 2, y0 = Gt.y - Gt.h, n = 8;
    for(let i = 0; i < n; i++){ const on = Math.max(0, Math.min(1, (G.t - i * 4) / 10)), a = on * (0.55 + 0.25 * Math.sin(frame * 0.07 + i)) * (G.t > WK_GT.slam ? 0.5 : 1);
      if(a <= 0) continue; ctx.fillStyle = WK_TEAL(a); const y = Gt.y - 8 - i * 7, w = WK_RUNES[i % WK_RUNES.length];
      for(const [dx, dy] of w){ ctx.fillRect(x0 - 8 + dx, y + dy, 1, 1); ctx.fillRect(x1 + 5 + dx, y + dy, 1, 1); }
      visGlow(x0 - 6, y + 2, 4, 0.12 * a, JELLY_COL[1]); visGlow(x1 + 7, y + 2, 4, 0.12 * a, JELLY_COL[1]); }
    if(G.t < WK_GT.lift[1] + 20) visGlow(Gt.x, y0 + 4, 26, 0.18 * Math.min(1, G.t / 30), JELLY_COL[1]);
    const ia = G.inside * (G.t < WK_GT.hide ? 1 : 0);
    if(ia > 0){ ctx.fillStyle = `rgba(2,5,7,${ia.toFixed(2)})`; ctx.fillRect(x0, y0, Gt.w, Gt.h); } }
  // what falls: its cerise rim with it
  if(G.fall && WK_TORN) for(const k in WK_TORN){ const C = WK_TORN[k], S = G.fall[k], F = WK_FALL[k]; if(S.dy > 400 || !C.rim) continue;
    ctx.save(); ctx.translate(F.pivot[0] + S.dx, F.pivot[1] + S.dy); ctx.rotate(S.a); ctx.drawImage(C.rim, C.x0 - F.pivot[0], C.y0 - F.pivot[1]); ctx.restore(); }
  // its glands, its eyes
  if(G.t >= WK_GT.head[0] && G.head < WK_DEEP.sink - 4){ const hx = WK_DEEP.x, hy = G.head;
    WK_DEEP_GLANDS.forEach(([dx, dy], i) => { const a = 0.4 + 0.3 * Math.sin(frame * 0.05 + i * 1.7); ctx.fillStyle = `rgba(255,90,176,${a.toFixed(2)})`; ctx.fillRect(hx + dx - 1, hy + dy - 1, 3, 2); visGlow(hx + dx, hy + dy, 8, a * 0.35, '#ff5ab0'); });
    for(const s of [-1, 1]){ const ex = hx + s * 34, ey = hy - 44, o = ease(G.eye);
      const half = x => Math.round(7 * Math.sqrt(Math.max(0, 1 - (x / 12) ** 2)) * (x * s > 0 ? 0.8 : 1));          // an almond, its outer corner lower
      for(let x = -12; x <= 12; x++){ const hh = half(x); if(hh <= 0) continue; ctx.fillStyle = '#0a0206'; ctx.fillRect(ex + x, ey - hh - 1, 1, hh * 2 + 2);   // its socket
        const oh = Math.round(hh * o); if(oh <= 0) continue; const top = ey + hh - oh * 2 + 1;
        ctx.fillStyle = '#ff9a3c'; ctx.fillRect(ex + x, top, 1, oh * 2 - 1); ctx.fillStyle = '#ffd27a'; ctx.fillRect(ex + x, top, 1, Math.max(1, Math.round(oh * 0.5)));
        ctx.fillStyle = '#e0306e'; ctx.fillRect(ex + x, top + oh * 2 - 2, 1, 1); }
      if(o > 0.15){ const lx = Math.round(G.look * 3); ctx.fillStyle = '#060104'; ctx.fillRect(ex - 6 + lx, ey - 1, 13, Math.min(3, Math.max(1, Math.round(7 * o) - 2)));   // its bar of a pupil
        ctx.fillStyle = '#ffffff'; ctx.fillRect(ex - 6, ey - Math.round(5 * o), 2, 1); visGlow(ex, ey, 22, 0.32 * o, '#ff8a3c'); }
      ctx.fillStyle = WK_S.plateD; for(let x = -12; x <= 12; x++){ const hh = half(x); if(hh > 0) ctx.fillRect(ex + x, ey - hh - 2, 1, 1); } } }   // its heavy lid's edge                                    // its heavy lid's edge
  // its arms' photophores (a few, pulsing up them)
  const by = Math.max(G.head + 40, 1300);
  WK_DEEP.arms.forEach((A, i) => { const g = G.arms[i].g; if(g <= 0 || !G.fall) return; const T = wkPiecePt(G, A.piece, A.at[0], A.at[1]), pts = wkArmPts(A.bx, by + 60, T, A, g, 2);
    for(let j = 6; j < pts.length; j += 11){ if(!pts[j][2]) continue; const a = 0.3 + 0.3 * Math.sin(frame * 0.12 - j * 0.3 + i); ctx.fillStyle = `rgba(255,120,196,${a.toFixed(2)})`; ctx.fillRect(Math.round(pts[j][0]), Math.round(pts[j][1]), 1, 1); visGlow(pts[j][0], pts[j][1], 5, a * 0.25, '#ff5ab0'); } });
  for(const b of G.bits){ ctx.fillStyle = b.col; ctx.fillRect(Math.round(b.x), Math.round(b.y), 1 + (b.life & 1), 1); }
  ctx.strokeStyle = 'rgba(200,220,255,0.45)'; ctx.lineWidth = 0.5;
  for(const b of G.bubbles){ ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.3); ctx.stroke(); }
}
// its light in the light map: its eyes, its glands, round its arms
function wkGateLight(L, spot){
  const G = L.gate; if(!G) return;
  if(G.t < WK_GT.hide) spot(WK_GATE.x, WK_GATE.y - 30, 9, [170, 255, 236], 0.35 * Math.min(1, G.t / 40));
  if(G.t >= WK_GT.head[0] && G.head < WK_DEEP.sink - 4){ spot(WK_DEEP.x, G.head - 50, 22, [255, 110, 170], 0.55); spot(WK_DEEP.x, G.head - 44, 10, [255, 160, 90], 0.6 * G.eye); }
  const by = Math.max(G.head + 40, 1300);
  if(G.fall) WK_DEEP.arms.forEach((A, i) => { if(G.arms[i].g <= 0) return; const T = wkPiecePt(G, A.piece, A.at[0], A.at[1]); spot(T.x, T.y, 9, [255, 110, 190], 0.45 * G.arms[i].g); spot((A.bx + T.x) / 2, (by + T.y) / 2, 9, [255, 110, 190], 0.3 * G.arms[i].g); });
  if(G.lunge.g > 0) spot(WK_GATE.x - 20, WK_GATE.y - 20, 10, [255, 110, 190], 0.5 * G.lunge.g * (1 - G.lunge.back));
}
