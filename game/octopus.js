// ═══ The octopuses: pirates (DESIGN.md, the Wreck) ═══
// "Pull 'im down, lads!", not "kill!". Each lives in a hole (a porthole, a gap under a ledge) and watches a stretch of
// ground. When he stands in it (on his feet: never in the air, never while she slings him) it shows itself, then
// flushes white bands and taps its tentacle on the hull (the tell, about a second), then reaches: its tentacle
// stretches to a fixed reach, a rubbery sagging chain. If he's still there, on his feet, it has him:
//   her sting first (her reflex, if she's ready: game/sting.js): it lets go with a swat that shoves him away from its
//   hole (octoShove: off his ledge, near its end), snaps back and sulks a moment;
//   tired (her colour not back past the level's L.stingRest) she can't, and it drags him: round the ankle, over the
//   edge, stretching like elastic down to the deck below, where it lets him go just above it, on his backside. It
//   laughs and rests. One tier lost, never more (the level puts the drop where the climb back is short).
// A miss (he's moved on, or jumped) and it rests a moment, blowing a bubble, then watches again.
//
//   const O = newOcto({x, y, face, zone: {x0, x1, y}, lip: {x, y}, drop: {x, y}, look: {scar, hat, ring}})
//     x, y: its eye, at the mouth of its hole; face: 1 it looks east (out of a west wall), -1 west
//     zone: the ground it grabs on (feet at y); lip: the edge it hauls him over; drop: where it lets him go (feet)
//   octoReset(O) in play.start; octoTick(O) in play.tick (it runs while he's held); octoHolds(O) in play.hold;
//   drawOcto(O) in play.drawWorld; drawOctoGlow(O) after the level's light (its flash is its own light)

const OCTO = {near: 40, peek: 24, flash: 32, reach: 12, len: 118, sulk: 40, rest: 60, again: 8, drag: 54, laugh: 70};
// their colours (the owner's): cerise, inky blue, bruise-purple in the shadows
const OCTO_COL = {ink: '#1c0826', dark: '#5a2a72', body: '#c43a84', lit: '#f06cb0', spot: '#2c3a8c', suck: '#ffc4de', eye: '#f4f0ff', pup: '#0c0a24'};

function newOcto(o){ const O = {face: 1, look: {}, ...o}; octoReset(O); return O; }
function octoReset(O){ O.mode = 'hide'; O.t = 0; O.tip = null; O.cool = 0; O.bub = 0; O.got = 0; }
const octoHolds = O => O.mode === 'drag';
const octoFeet = () => ({x: P.x + (P.dir > 0 ? 3 : 7), y: P.y + P.h - 2});
function octoInZone(O){ const Z = O.zone; return P.grnd && !P.sling && Math.abs(P.y + P.h - Z.y) < 2 && P.x + 5 > Z.x0 && P.x + 5 < Z.x1; }
function octoNear(O){ const Z = O.zone; return Math.abs(P.y + P.h - Z.y) < 30 && P.x + 5 > Z.x0 - OCTO.near && P.x + 5 < Z.x1 + OCTO.near; }

// stung, it lets go, but not quietly (the owner's: they should push back): a swat as it recoils, knocking him away
// from its hole with a hop; near the end of his ledge, off it (a tier lost, never a life). A stone in his hands is
// knocked out of them
const OCTO_SHOVE = {v: 2.6, t: 16, hop: -3};
function octoShove(O){
  const away = Math.sign(P.x + 5 - O.x) || O.face;
  P.push = OCTO_SHOVE.t; P.pushV = away * OCTO_SHOVE.v; P.vy = OCTO_SHOVE.hop; P.grnd = false; P.runT = 0; P.dir = -away;
  P.apexY = P.y; P.leaveB = P.y + P.h; if(P.crouch) setCrouch(false);
  if(P.carry){ const s = P.carry; s.held = false; P.carry = null; s.vx = away * 1.6; s.vy = -2.4; SND.sfx('drop', 0.9, kitPan(s.x), 0.5); }
  SND.sfx('stomp', 1.3, kitPan(O.x), 0.6); TL('ev', 'octo shove', {x: Math.round(O.x)});
}
function octoTick(O){
  const t = ++O.t;
  if(O.cool > 0) O.cool--;
  switch(O.mode){
    case 'hide': if(O.cool <= 0 && octoNear(O) && octoInZone(O)){ O.mode = 'peek'; O.t = 0; SND.sfx('gurgle', 0.7, kitPan(O.x), 0.6); } break;
    case 'peek': if(t >= OCTO.peek){ O.mode = 'flash'; O.t = 0; SND.sfx('grumble', 1.35, kitPan(O.x), 0.5); } break;   // "harr"
    case 'flash':
      if(t % 8 === 4) SND.sfx('snap', 0.55, kitPan(O.x), 0.35);                                        // tap, tap on the wood
      if(t >= OCTO.flash){ O.mode = 'reach'; O.t = 0; O.aim = octoFeet(); SND.sfx('flick', 0.5, kitPan(O.x), 0.6); } break;
    case 'reach': {
      const F = octoFeet(), d = Math.hypot(F.x - O.x, F.y - O.y), tx = d > OCTO.len ? O.x + (F.x - O.x) * OCTO.len / d : F.x, ty = d > OCTO.len ? O.y + (F.y - O.y) * OCTO.len / d : F.y;
      O.aim = {x: O.aim.x + (tx - O.aim.x) * 0.35, y: O.aim.y + (ty - O.aim.y) * 0.35};
      if(t >= OCTO.reach){
        const near = Math.hypot(F.x - O.aim.x, F.y - O.aim.y) < 9;
        if(near && octoInZone(O) && d <= OCTO.len + 4){
          O.got++;
          if(stingReady()){ stingAt(O.aim.x, O.aim.y); O.mode = 'stung'; O.t = 0; SND.sfx('grumble', 0.8, kitPan(O.x), 0.7); octoShove(O); }
          else { O.mode = 'drag'; O.t = 0; O.from = {x: P.x, y: P.y}; P.vx = 0; P.vy = 0; P.runT = 0; if(P.crouch) setCrouch(false);
            SND.sfx('flick', 0.8, kitPan(O.x), 0.8); SND.sfx('grumble', 1.1, kitPan(O.x), 0.8); TL('ev', 'octo drag', {x: Math.round(O.x)}); }
        } else { O.mode = 'rest'; O.t = 0; O.bub = 1; SND.sfx('gurgle', 1.1, kitPan(O.x), 0.4); } }
      break; }
    case 'stung': if(t >= OCTO.sulk){ O.mode = 'hide'; O.t = 0; O.cool = OCTO.again; } break;
    case 'drag': {                                                                                      // round the ankle, over the edge, down
      const u = Math.min(1, t / OCTO.drag), L = O.lip, D = O.drop, f = O.from;
      const k1 = Math.min(1, u / 0.35), k2 = Math.max(0, (u - 0.35) / 0.65), e2 = k2 * k2;
      let x, y;
      if(u < 0.35){ x = f.x + (L.x - 5 - f.x) * ease(k1); y = f.y - Math.sin(k1 * Math.PI) * 6; }
      else { x = L.x - 5 + (D.x - 5 - (L.x - 5)) * ease(k2); y = L.y - P.h + (D.y - P.h - 6 - (L.y - P.h)) * e2 - Math.sin(k2 * Math.PI) * 4; }
      P.x = x; P.y = y; P.vx = 0; P.vy = 0; P.grnd = false; P.dir = O.face;
      O.aim = {x: P.x + 5, y: P.y + P.h - 2};
      if(t === 8) SND.sfx('stomp', 0.7, kitPan(O.x), 0.5);
      if(t >= OCTO.drag){ O.mode = 'laugh'; O.t = 0; P.vy = 1; P.apexY = P.y; P.leaveB = P.y + P.h;
        SND.sfx('grumble', 1.5, kitPan(O.x), 0.7); if(O.onDrag) O.onDrag(O); }
      break; }
    case 'laugh': if(t === 12 || t === 30) SND.sfx('grumble', 1.6 + (t > 20 ? 0.15 : 0), kitPan(O.x), 0.5);
      if(t >= OCTO.laugh){ O.mode = 'rest'; O.t = 0; O.bub = 1; } break;
    case 'rest': if(O.bub > 0 && ++O.bub > 50) O.bub = 0; if(t >= OCTO.rest){ O.mode = 'hide'; O.t = 0; O.cool = OCTO.again; } break;
  }
  if(O.mode === 'reach' || O.mode === 'drag') O.tip = O.aim;
  else if(O.tip){ O.tip = {x: O.tip.x + (O.x - O.tip.x) * 0.3, y: O.tip.y + (O.y + 4 - O.tip.y) * 0.3}; if(Math.hypot(O.tip.x - O.x, O.tip.y - O.y - 4) < 2) O.tip = null; }   // snapping back
}

// how far out of its hole it is (0 hidden, 1 out)
function octoOut(O){
  if(O.mode === 'hide') return 0;
  if(O.mode === 'peek') return Math.min(1, O.t / 10) * 0.6;
  if(O.mode === 'stung') return O.t < 10 ? 1 : Math.max(0.25, 1 - (O.t - 10) / 40);
  if(O.mode === 'rest') return Math.max(0.3, 1 - O.t / 50);
  return 1;
}
function drawOcto(O){
  const out = octoOut(O), f = O.face;
  // its eye in the dark of the hole, even hidden
  if(out <= 0){ if((frame + O.x) % 200 > 8){ plot(O.x + f, O.y, '#c04a8c'); plot(O.x + f * 3, O.y, '#c04a8c'); } return; }
  const bx = Math.round(O.x + f * 6 * out), by = Math.round(O.y + 1 + (O.mode === 'stung' && O.t < 10 ? (O.t & 2) - 1 : 0) + (O.mode === 'laugh' ? Math.round(Math.sin(O.t * 0.8)) : 0));
  drawOctoBody(bx, by, f, O.look, {lx: O.tip ? O.tip.x : null, bub: O.mode === 'rest' ? O.bub : 0});
  if(O.tip) drawOctoArm(O, bx, by);
}
// one of them, its body: the same for every octopus in the Wreck (the owner's, 2026-12-14: the bosun, the captain and
// the crew on her keel had been drawn their own ways). bx, by its middle; f which way it faces; look {hat, scar, ring};
// o: lx where its eyes look (an x; else ahead), shut (its eyes shut: asleep), walk (a phase: its arms walking, their
// tips on the ground at o.ground), bub (a bubble rising, 0 to 50)
function drawOctoBody(bx, by, f, look, o = {}){
  const C = OCTO_COL;
  // arms, curling below it (walking: stepping, their tips on the ground)
  for(let k = 0; k < 5; k++){ const ax = bx - 4 + k * 2; let x0 = ax, y0 = by + 4;
    for(let j = 1; j <= 5; j++){ const sw = o.walk !== undefined ? Math.sin(o.walk + k * 1.1 + j * 0.4) * 1.4 + (k - 2) * j * 0.3 : Math.sin(frame * 0.08 + k * 1.3 + j * 0.7) * j * 0.6;
      const x = ax + sw, y = o.ground !== undefined ? Math.min(o.ground - 1, by + 4 + j) : by + 4 + j; line(x0, y0, x, y, j < 3 ? C.body : C.dark); x0 = x; y0 = y; } }
  // its mantle: a squat dome, the tip bent like a tricorn if it wears one; spots
  for(let dy = -7; dy <= 4; dy++){ const w = dy < -4 ? 3 + (dy + 7) : dy < 2 ? 6 : 6 - (dy - 1);
    for(let dx = -w; dx <= w; dx++){ const edge = Math.abs(dx) === w || dy === -7; plot(bx + dx, by + dy, edge ? C.ink : dy < -3 ? C.lit : (hash2(bx + dx * 3, dy + 40) < 0.12 ? C.spot : C.body)); } }
  if(look.hat){ plot(bx - f * 4, by - 8, C.ink); plot(bx - f * 5, by - 8, C.body); plot(bx - f * 6, by - 9, C.ink); plot(bx - f * 5, by - 9, C.ink); }
  // its eyes: big, a bar for a pupil; one shut by an old scar
  const ey = by - 1;
  for(const s of [-1, 1]){ const ex = bx + s * 3 + f; const scarred = look.scar && s === -f;
    if(scarred){ line(ex - 1, ey, ex + 1, ey, C.ink); plot(ex, ey - 1, C.ink); plot(ex + 1, ey + 1, C.ink); continue; }
    if(o.shut){ line(ex - 1, ey, ex + 1, ey, C.ink); continue; }
    ctx.fillStyle = C.eye; ctx.fillRect(ex - 1, ey - 1, 3, 3);
    ctx.fillStyle = C.pup; const lx = o.lx !== null && o.lx !== undefined ? Math.sign(o.lx - ex) : f; ctx.fillRect(ex - 1 + (lx > 0 ? 1 : 0), ey, 2, 1); }
  if(look.ring){ plot(bx - f * 7, by + 1, '#f4eeff'); plot(bx - f * 7, by + 2, '#b48aff'); }   // a pearl earring
  if(o.bub > 0){ const u = o.bub / 50; ctx.strokeStyle = 'rgba(230,220,200,0.8)'; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.arc(bx + f * 7, by - 3 - u * 6, 1 + u * 2.5, 0, 6.3); ctx.stroke(); }
}
// its reaching arm: a rubbery chain from its body to the tip, sagging, thick at the root, suckers along its underside
function drawOctoArm(O, bx, by){
  const C = OCTO_COL, s = {x: bx + O.face * 4, y: by + 3}, e = O.tip, n = 20, d = Math.hypot(e.x - s.x, e.y - s.y);
  const sag = Math.min(14, d * 0.12) * (O.mode === 'drag' ? 0.4 : 1);
  let x0 = s.x, y0 = s.y;
  for(let i = 1; i <= n; i++){ const u = i / n, w = Math.sin(u * 9 - frame * 0.3) * 1.2 * (1 - u);
    const x = s.x + (e.x - s.x) * u, y = s.y + (e.y - s.y) * u + Math.sin(u * Math.PI) * sag + w;
    const th = u < 0.4 ? 2 : u < 0.8 ? 1 : 0;
    line(x0, y0, x, y, C.body); if(th >= 1) line(x0, y0 + 1, x, y + 1, C.dark); if(th >= 2) line(x0, y0 - 1, x, y - 1, C.lit);
    if(i % 3 === 0 && u < 0.9) plot(x, y + th, C.suck);
    x0 = x; y0 = y; }
  if(O.mode === 'drag' || (O.mode === 'reach' && O.t >= OCTO.reach - 2)){ plot(e.x - 2, e.y - 1, C.body); plot(e.x + 2, e.y - 1, C.body); plot(e.x - 2, e.y + 1, C.dark); plot(e.x + 2, e.y + 1, C.dark); }   // round his ankle
}
// its tell: white bands flashing across its mantle (its own light: drawn after the level's)
function drawOctoGlow(O){
  if(O.mode !== 'flash' && !(O.mode === 'reach' && O.t < 6)) return;
  const on = O.mode === 'reach' || ((O.t >> 2) & 1), bx = Math.round(O.x + O.face * 6), by = Math.round(O.y + 1);
  if(!on) return;
  // its warning: bands of white across its mantle, over its eyes and under them, never on them (the owner saw three
  // bars across its eyes: the eyes stay its own, the whites watching through the flash)
  // (white on its cerise: the one thing on it brighter than itself, so the tell reads)
  ctx.fillStyle = '#ffe4f2'; for(const [dy, w] of [[-6, 2], [-4, 5], [2, 5]]) ctx.fillRect(bx - w, by + dy, w * 2 + 1, 1);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - 1, by - 6, 2, 1); ctx.fillRect(bx - 4, by + 2, 2, 1); ctx.fillRect(bx + 3, by - 4, 2, 1);
  visGlow(bx, by - 2, 10, 0.4, '#ff5ab0');
}
