// ═══ Jelly: on his back, as the chute, and reaching out ═══
// She rides on his backpack when no power is in use (DESIGN.md, section 3), and every power is her body.
// This file holds the chute (her bell), adapted from HOMEBOUND's game/parachute.js, the small shape of her on
// his back, and her tentacle reaching out (used for doors). Her colour will carry her health; for now she is
// at full colour.

const JELLY = { health: 1 };                          // 1 = full colour; falls as the story goes on (not yet used)

// her colours: bright edge, body, deep
const JELLY_COL = ['#a8fff0', '#4ae0c4', '#1a8a80'];

// ── The chute: her bell, opened over him after a fall ──
const CHUTE_FALL = 16;    // she opens once he has dropped this far below where he left the ground: hops between
                          // ledges at much the same height never open her, and any real drop does (HOMEBOUND
                          // counted 100 from the top of the jump)
const CHUTE_VY = 0.45;    // how fast he drifts down under her (HOMEBOUND: 0.85)
const CHUTE_DRIFT = 1.1;  // his speed across under her, against walking (HOMEBOUND: 0.75): she carries him far

function drawCanopy(cx, top, w, h, tend, hands){
  cx = Math.round(cx); top = Math.round(top);
  const half = Math.floor(w / 2), pulse = 0.55 + 0.2 * Math.sin(frame * 0.12);
  if(hands) for(const a of [-half + 1, -Math.round(half / 3), Math.round(half / 3), half - 1])
    line(cx + a, top + h + 1, hands.x + (a < 0 ? -2 : 2), hands.y, '#5aa8a4');
  for(let dx = -half; dx <= half; dx++){
    const u = dx / (half + 0.5), hh = Math.round(h * Math.sqrt(Math.max(0, 1 - u * u)));
    const x = cx + dx, y0 = top + h - hh, bottom = top + h + (((dx + 64) >> 1) & 1);
    plot(x, y0 - 1, '#07060c');
    plot(x, y0, JELLY_COL[0]);
    for(let y = y0 + 1; y < bottom; y++){
      const d = pulse * (0.35 + 0.65 * (1 - (y - y0) / (h + 1)));
      if(d > BAYER[(y & 3) * 4 + (x & 3)]) plot(x, y, (y - y0) < 3 ? JELLY_COL[1] : JELLY_COL[2]);
    }
    plot(x, bottom, '#5ae8c8');
    if(tend > 0 && ((dx + 64) % 5) === 0)
      for(let k = 1; k <= tend + ((dx + 64) % 3); k++) plot(x + Math.sin(frame * 0.1 + k * 0.7 + dx) * 0.8, bottom + k, k === tend ? '#c0fff4' : '#2ab8a0');
  }
  if(h > 5) for(const s of [-0.5, 0, 0.5]) if(Math.sin(frame * 0.15 + s * 4) > 0) plot(cx + s * half, top + Math.round(h * 0.55), '#e8fffa');
}
function drawChute(){
  if(P.chute){
    const k = 1 - Math.pow(1 - Math.min(1, P.chuteT / 10), 3);
    drawCanopy(P.x + 5 + Math.sin(frame * 0.06) * 1.5 * k, P.y - 14 - 12 * k, 6 + 20 * k, 3 + 8 * k, Math.round(6 * k), {x: P.x + 5, y: P.y - 1});
  } else if(P.fold > 0){
    const f = P.fold / 14;
    drawCanopy(P.foldX + 5, P.foldY + 21 - (1 + 9 * f), 26 * (0.55 + 0.45 * f), 1 + 9 * f, 0, null);
  }
}

// ── On his back: a small bell over the backpack, tentacles trailing ──
// A placeholder for the change to his look that DESIGN.md asks for (open question: what shows she's there).
function drawJellyOnBack(){
  if(P.chute || P.fold > 0 || JELLY.away) return;
  const body = P.crouch ? 6 : 0;                                  // the body drops when he crouches
  const bx = Math.round(P.x) + (P.dir > 0 ? -3 : 13), by = Math.round(P.y + P.h - STAND_H) + 5 + body;
  const bob = (frame >> 4) & 1;
  for(let dx = -3; dx <= 3; dx++){
    const hgt = 4 - Math.abs(dx) + (Math.abs(dx) < 2 ? 0 : 1) - 1;
    for(let y = 0; y <= hgt; y++) plot(bx + dx, by + 4 - hgt + y + bob, y === 0 ? JELLY_COL[0] : (y < 2 ? JELLY_COL[1] : JELLY_COL[2]));
  }
  for(const dx of [-2, 0, 2]) for(let k = 1; k <= 3; k++)
    plot(bx + dx + Math.round(Math.sin(frame * 0.12 + k + dx) * 0.6), by + 4 + k + bob, k === 3 ? '#c0fff4' : '#2ab8a0');
}

// ── Her tentacle reaching from his back to a point (0 ≤ t ≤ 1: how far it has reached) ──
function drawTentacle(tx, ty, t){
  const sx = Math.round(P.x) + (P.dir > 0 ? -2 : 12), sy = Math.round(P.y + P.h - STAND_H) + 10;
  const n = 24, ex = sx + (tx - sx) * t, ey = sy + (ty - sy) * t;
  let px0 = sx, py0 = sy;
  for(let i = 1; i <= n; i++){
    const u = i / n, wave = Math.sin(u * 7 - frame * 0.25) * 3 * (1 - u) * t;
    const x = sx + (ex - sx) * u, y = sy + (ey - sy) * u + wave - Math.sin(u * Math.PI) * 10 * t;
    line(px0, py0, x, y, i > n - 3 ? JELLY_COL[0] : JELLY_COL[1]);
    px0 = x; py0 = y;
  }
  if(t >= 1 && (frame >> 2) & 1) plot(ex, ey, '#ffffff');
}

const CHUTE = defineAbility({
  id: 'chute',
  fields: {chute: false, chuteT: 0, fold: 0, foldX: 0, foldY: 0, leaveB: 0},
  has: () => !LEVEL.noChute,
  reset(){ P.chute = false; P.chuteT = 0; P.fold = 0; P.leaveB = P.y + P.h; },
  walk: spd => P.chute ? spd * CHUTE_DRIFT : spd,
  onEnterWater(){ if(P.chute){ P.chute = false; P.fold = 12; P.foldX = P.x; P.foldY = P.y; } },
  onInput(down){
    if(P.chute && down && P.chuteT > 12){   // Down lets go: drop fast; she opens again after another fall
      P.chute = false; P.fold = 12; P.foldX = P.x; P.foldY = P.y; P.apexY = P.y; SND.sfx('drop');
    }
  },
  onGravity(){ if(!P.chute) return false; P.vy += (CHUTE_VY - P.vy) * 0.5; P.chuteT++; return true; },
  onLand(){ P.leaveB = P.y + P.h; if(P.chute){ P.chute = false; P.fold = 14; P.foldX = P.x; P.foldY = P.y; SND.sfx('land'); } },
  onAir(inWater){
    if(!inWater && !P.chute && CHUTE.has() && P.vy > 0 && P.y + P.h - P.leaveB > CHUTE_FALL){
      P.chute = true; P.chuteT = 0; SND.sfx('chute');
      if(JELLY.onOpen) JELLY.onOpen();
    }
  },
  onTick(){ if(P.fold > 0) P.fold--; },
  pose: () => P.chute ? 'hang' : null,
  drawBack(){ drawChute(); drawJellyOnBack(); },
});
