// ═══ Jelly: on his back, as the chute, and reaching out ═══
// She rides on his backpack when no power is in use (DESIGN.md, section 3), and every power is her body.
// This file holds the chute (her bell), adapted from HOMEBOUND's game/parachute.js, her wrapped over his
// backpack (his sprites, dressed), and her tentacle reaching out (used for doors). Her colour will carry her health; for now she is
// at full colour.

const JELLY = { health: 1, grey: false, dim: 0, sting: 0, bleach: 0, sag: false };   // sag: the Wreck after she fails (flat grey, slumped)   // bleach: 0..1, her colour drained for good (the Deep Run on: milky white at 1)   // sting: her cost after a sting (game/sting.js), 0 none, 1 grey, more stacked   // dim: 0..1, her light going out (not grey: still her colours, darker)            // health: 1 = full colour; falls as the story goes on (not yet used)
// grey: true for the frames she flickers (her sickness showing: drained to grey, then back), set by a level

// her colours: bright edge, body, deep
const JELLY_COL = ['#a8fff0', '#4ae0c4', '#1a8a80'];

// ── The chute: her bell, opened over him after a fall ──
const CHUTE_FALL = 16;    // she opens once he has dropped this far below where he left the ground: hops between
                          // ledges at much the same height never open her, and any real drop does (HOMEBOUND
                          // counted 100 from the top of the jump)
const CHUTE_VY = 0.45;    // how fast he drifts down under her (HOMEBOUND: 0.85)
const CHUTE_DRIFT = 1.1;  // his speed across under her, against walking (HOMEBOUND: 0.75): she carries him far

let CANOPY_COL = JELLY_COL;                     // her colours as the canopy draws them (greyed while stung: drawChute)
let CANOPY_ACC = null;                          // and its rim, tendrils, tips and lines when she's bleached (drawChute sets it; null: as before)
function drawCanopy(cx, top, w, h, tend, hands){
  cx = Math.round(cx); top = Math.round(top); const JELLY_COL = CANOPY_COL, gr = CANOPY_COL === JELLY_GREY;
  const half = Math.floor(w / 2), pulse = 0.55 + 0.2 * Math.sin(frame * 0.12), A = CANOPY_ACC;
  if(hands) for(const a of [-half + 1, -Math.round(half / 3), Math.round(half / 3), half - 1])
    line(cx + a, top + h + 1, hands.x + (a < 0 ? -2 : 2), hands.y, A ? A.line : '#5aa8a4');
  for(let dx = -half; dx <= half; dx++){
    const u = dx / (half + 0.5), hh = Math.round(h * Math.sqrt(Math.max(0, 1 - u * u)));
    const x = cx + dx, y0 = top + h - hh, bottom = top + h + (((dx + 64) >> 1) & 1);
    plot(x, y0 - 1, '#07060c');
    plot(x, y0, JELLY_COL[0]);
    for(let y = y0 + 1; y < bottom; y++){
      const d = pulse * (0.35 + 0.65 * (1 - (y - y0) / (h + 1)));
      if(d > BAYER[(y & 3) * 4 + (x & 3)]) plot(x, y, (y - y0) < 3 ? JELLY_COL[1] : JELLY_COL[2]);
    }
    plot(x, bottom, A ? A.rim : gr ? '#a4a8ac' : '#5ae8c8');
    if(tend > 0 && ((dx + 64) % 5) === 0)
      for(let k = 1; k <= tend + ((dx + 64) % 3); k++) plot(x + Math.sin(frame * 0.1 + k * 0.7 + dx) * 0.8, bottom + k, k === tend ? (A ? A.tip : gr ? '#dcdee0' : '#c0fff4') : A ? A.tend : gr ? '#62686e' : '#2ab8a0');
  }
  if(h > 5) for(const s of [-0.5, 0, 0.5]) if(Math.sin(frame * 0.15 + s * 4) > 0) plot(cx + s * half, top + Math.round(h * 0.55), A ? A.tip : gr ? '#dcdee0' : '#e8fffa');
}
function drawChute(){
  CANOPY_COL = JELLY.sting > 0 && stingColour() < 0.75 ? JELLY_GREY : JELLY_COL;   // stung: her bell grey too
  if(JELLY.bleach > 0 && CANOPY_COL === JELLY_COL){ const C = jellyBleachCols(JELLY.bleach), k = Math.min(1, JELLY.bleach);   // bleached (the Wreck): white, then greying
    CANOPY_COL = C; CANOPY_ACC = {rim: jMix('#5ae8c8', C[1], k), tend: jMix('#2ab8a0', C[2], k), tip: jMix('#c0fff4', C[0], k), line: jMix('#5aa8a4', C[2], k)}; }
  if(P.chute){
    const k = 1 - Math.pow(1 - Math.min(1, P.chuteT / 10), 3);
    drawCanopy(P.x + 5 + Math.sin(frame * 0.06) * 1.5 * k, P.y - 14 - 12 * k, 6 + 20 * k, 3 + 8 * k, Math.round(6 * k), {x: P.x + 5, y: P.y - 1});
  } else if(P.fold > 0){
    const f = P.fold / 14;
    drawCanopy(P.foldX + 5, P.foldY + 21 - (1 + 9 * f), 26 * (0.55 + 0.45 * f), 1 + 9 * f, 0, null);
  }
}

// ── On his back: wrapped over his backpack, so she is the pack ──
// Laid over BODY in engine/hero.js (rows from row 8; cols 0-4 are the pack): her bell over the top, her body
// down its length with the pack's light glowing through, her tentacles hanging below. Two of each sprite, her
// glow and tentacles in two beats, so she breathes. While the chute is open she is the canopy and the pack is
// bare again.
Object.assign(HERO_PAL, {h: JELLY_COL[0], j: JELLY_COL[1], J: JELLY_COL[2], t: '#2ab8a0', g: '#e8fffa', G: '#7af0d8'});
const JELLY_PACK = [
  {r0: 8, rows: ['..hh', '.hjjh', 'hjjgj', 'hjjjJ', 'hjjjJ', 'hjjJJ', '.jJJ', '.t.t', '.t..t', '..t']},
  {r0: 8, rows: ['..hh', '.hjjh', 'hjjGj', 'hjjjJ', 'hjjjJ', 'hjjJJ', '.jJJ', '.t.t', '..t.t', '.t']},
];
const HERO_JELLY = JELLY_PACK.map(buildHeroSprites);
// and drained to grey, for her flicker (DESIGN.md section 7: grey, never her warning purple)
const JELLY_GREY = ['#c4c8cc', '#868c92', '#4a5056'];
const HERO_JELLY_GREY = (() => { const keep = {...HERO_PAL};
  Object.assign(HERO_PAL, {h: JELLY_GREY[0], j: JELLY_GREY[1], J: JELLY_GREY[2], t: '#62686e', g: '#dcdee0', G: '#a4a8ac'});
  const out = JELLY_PACK.map(buildHeroSprites); Object.assign(HERO_PAL, keep); return out; })();
// and dimmed, her light going out (JELLY.dim; level 4, before the slam): her own teal, darker, in two steps
const JELLY_DIM = [{h: '#5ab8a8', j: '#2a8a7c', J: '#145a54', t: '#1c7a6c', g: '#7ab8b0', G: '#4a9a8c'},
                   {h: '#2a5a54', j: '#1a4a44', J: '#0e302c', t: '#123e38', g: '#3a6460', G: '#24504a'}];
const HERO_JELLY_DIM = JELLY_DIM.map(pal => { const keep = {...HERO_PAL}; Object.assign(HERO_PAL, pal);
  const out = JELLY_PACK.map(buildHeroSprites); Object.assign(HERO_PAL, keep); return out; });
// and sagging (JELLY.sag: the Wreck, after she fails in the breach, the owner's: "a very dull, flat grey... move
// slightly less... as though she's sagging"): slumped two rows down his pack (its top showing above her), her bell
// spread at the base, her tentacles crumpled; one flat grey with no shine; she stirs a quarter as often
const JELLY_FLAT = ['#7c8084', '#6c7074', '#5c6064'];
const JELLY_SAG_PACK = [
  {r0: 8, rows: ['....', '....', '..hh', '.hjjh', 'hjjjj', 'hjjjJ', 'hjjJJ', 'jjJJJ', '.t.t', '.t.t']},
  {r0: 8, rows: ['....', '....', '..hh', '.hjjh', 'hjjjj', 'hjjjJ', 'hjjJJ', 'jjJJJ', '.t.t', '..tt']},
];
const jellySags = () => !!JELLY.sag && typeof LEVEL !== 'undefined' && !!LEVEL && !!LEVEL.sags;   // (only where a level allows it: LEVEL.sags)
const HERO_JELLY_SAG = (() => { const keep = {...HERO_PAL};
  Object.assign(HERO_PAL, {h: JELLY_FLAT[0], j: JELLY_FLAT[1], J: JELLY_FLAT[2], t: '#565a5e', g: JELLY_FLAT[1], G: JELLY_FLAT[1]});
  const out = JELLY_SAG_PACK.map(buildHeroSprites); Object.assign(HERO_PAL, keep); return out; })();
// and darkening (JELLY.dark, 0 to 5: the Lost City, DESIGN.md: one step a loss, only where a level allows it:
// LEVEL.darkens). Her Wreck grey deepening to slate, charcoal, near black; from step 2 glossy, wet, like oil: a hard
// white highlight on her bell that moves as she stirs, and a thin oily sheen at her rim (violet, then green). A row
// lower each two steps, her tentacles hanging longer, stirring less (the owner's: grey to a shiny black, slumping
// further as each power goes; never flat)
const JELLY_DARK_END = ['#3c4048', '#17191f', '#0a0b0f'];
const jellyDarkK = () => Math.max(0, Math.min(5, JELLY.dark || 0));
const jellyDarkens = () => typeof LEVEL !== 'undefined' && !!LEVEL && !!LEVEL.darkens;
const JELLY_DARK_COLS = new Map();
function jellyDarkCols(k){ let C = JELLY_DARK_COLS.get(k); if(!C){ const u = Math.min(1, k / 5) ** 0.8; C = JELLY_FLAT.map((c, i) => jMix(c, JELLY_DARK_END[i], u)); JELLY_DARK_COLS.set(k, C); } return C; }
const JELLY_DARK_PACK = [
  [{r0: 8, rows: ['....', '....', '..hh', '.hjjh', 'hjjjj', 'hjjjJ', 'hjjJJ', 'jjJJJ', '.t.t', '.t.t']},
   {r0: 8, rows: ['....', '....', '..hh', '.hjjh', 'hjjjj', 'hjjjJ', 'hjjJJ', 'jjJJJ', '.t.t', '..tt']}],
  [{r0: 8, rows: ['....', '....', '..hh', '.hgjh', 'hjjjj', 'hjjjJ', 'GjjJJ', 'jjJJJ', '.t.t', '.t.t', '..t']},
   {r0: 8, rows: ['....', '....', '..hh', '.hjgh', 'hjjjj', 'hjjjJ', 'hjjJG', 'jjJJJ', '.t.t', '..tt', '.t']}],
  [{r0: 8, rows: ['....', '....', '....', '.hgh', 'hjjjh', 'hjjjJ', 'GjjJJ', 'jjJJJ', '.jJJ', '.t.t', '.t.t', '..t']},
   {r0: 8, rows: ['....', '....', '....', '.hhg', 'hjjjh', 'hjjjJ', 'hjjJG', 'jjJJJ', '.jJJ', '.t.t', '..t.', '.t']}],
];
const HERO_JELLY_DARK = new Map();
function heroJellyDark(k, sheen){ k = Math.round(k); const key = k + ':' + sheen; let out = HERO_JELLY_DARK.get(key); if(out) return out;
  const C = jellyDarkCols(k), keep = {...HERO_PAL}, gloss = k >= 2;
  Object.assign(HERO_PAL, {h: C[0], j: C[1], J: C[2], t: jMix('#565a5e', '#101116', Math.min(1, k / 5)),
    g: gloss ? jMix('#c8ccd4', '#f4f6fa', (k - 2) / 3) : C[1], G: gloss ? (sheen ? '#4e3a78' : '#2e5e56') : C[1]});
  out = JELLY_DARK_PACK[k >= 4 ? 2 : k >= 2 ? 1 : 0].map(buildHeroSprites); Object.assign(HERO_PAL, keep); HERO_JELLY_DARK.set(key, out); return out; }

// and bright, for the shiver she gives when something goes into his pack (JELLY.thrill: frames left, set by whatever
// went in: an egg, game/kit.js; the conch, level 4). It fades back here, and only here, every frame in any level
function jellyTick(){ if(JELLY.thrill > 0) JELLY.thrill--; }
// (her bright sprites)
const HERO_JELLY_BRIGHT = (() => { const keep = {...HERO_PAL};
  Object.assign(HERO_PAL, {h: '#ffffff', j: '#c8fff6', J: '#5af0d8', t: '#8affea', g: '#ffffff', G: '#e8fffa'});
  const out = JELLY_PACK.map(buildHeroSprites); Object.assign(HERO_PAL, keep); return out; })();
// and stung (game/sting.js): her colour coming back from her bell outward after a sting. Steps 1-3 of 4 (0 is her grey,
// 4 her own): the bell's rows coloured first, then her body, then her tentacles
const HERO_JELLY_STUNG = [2, 5, 7].map(cut => { const keep = {...HERO_PAL};
  const grey = {h: 'Q', j: 'V', J: 'X', t: 'Y', g: 'Z', G: 'U'};
  Object.assign(HERO_PAL, {Q: JELLY_GREY[0], V: JELLY_GREY[1], X: JELLY_GREY[2], Y: '#62686e', Z: '#dcdee0', U: '#a4a8ac'});
  const packs = JELLY_PACK.map(p => ({r0: p.r0, rows: p.rows.map((r, i) => i < cut ? r : r.replace(/[hjJtgG]/g, c => grey[c]))}));
  const out = packs.map(buildHeroSprites);
  for(const k of Object.keys(HERO_PAL)) if(!(k in keep)) delete HERO_PAL[k];
  Object.assign(HERO_PAL, keep); return out; });
// and bleached (JELLY.bleach, 0..1: the Deep Run drains her, and from its mural on she is white for good; DESIGN.md
// section 7): her teal giving way to a milky, clouded white, as sick coral bleaches, never white-hot. Five steps
const JELLY_MILK = ['#eef1ec', '#c7cfcb', '#8e9a97'];
const jMix = (a, b, u) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
function jellyBleachCols(b){ if(b > 1) return JELLY_MILK.map((c, i) => jMix(c, JELLY_GREY[i], Math.min(1, b - 1)));   // (past 1: the Wreck's, white to grey)
  return JELLY_COL.map((c, i) => jMix(c, JELLY_MILK[i], Math.max(0, Math.min(1, b)))); }
// her pack in any colours, built when first asked for and kept (the Wreck's grey, and a sting on her white): C her
// three colours, then her tentacles', her glints'
const HERO_JELLY_ANY = new Map();
function heroJellyIn(C, t, g, G){ const key = [...C, t, g, G].join(); let out = HERO_JELLY_ANY.get(key); if(out) return out;
  const keep = {...HERO_PAL}; Object.assign(HERO_PAL, {h: C[0], j: C[1], J: C[2], t, g, G});
  out = JELLY_PACK.map(buildHeroSprites); Object.assign(HERO_PAL, keep); HERO_JELLY_ANY.set(key, out); return out; }
// her colours as the hero draws them past white (bleach 1 to 2: the Wreck's white to grey, in five steps), or white
// stung (grey, her white seeping back in four)
function heroJellyAsh(b){ const k = Math.round(Math.min(1, b - 1) * 5) / 5, C = jellyBleachCols(1 + k);
  return heroJellyIn(C, jMix('#a4aeab', '#62686e', k), jMix('#f6f8f4', '#dcdee0', k), jMix('#d2dad6', '#a4a8ac', k)); }
function heroJellyStungWhite(u){ const k = Math.round(u * 4) / 4, W = jellyBleachCols(Math.round(JELLY.bleach * 5) / 5), C = W.map((c, i) => jMix(JELLY_GREY[i], c, k));   // (her white in steps: each built once)
  return heroJellyIn(C, jMix('#62686e', '#a4aeab', k), jMix('#dcdee0', '#f6f8f4', k), jMix('#a4a8ac', '#d2dad6', k)); }
const HERO_JELLY_BLEACH = [0.2, 0.4, 0.6, 0.8, 1].map(b => { const keep = {...HERO_PAL}, C = jellyBleachCols(b);
  Object.assign(HERO_PAL, {h: C[0], j: C[1], J: C[2], t: jMix('#2ab8a0', '#a4aeab', b), g: jMix('#e8fffa', '#f6f8f4', b), G: jMix('#7af0d8', '#d2dad6', b)});
  const out = JELLY_PACK.map(buildHeroSprites); Object.assign(HERO_PAL, keep); return out; });
const jellyBleachStep = () => Math.min(5, Math.round((JELLY.bleach || 0) * 5));   // 0 her own colour, 5 white
GAME.heroSprites = () => {
  if(P.chute || P.fold > 0 || JELLY.away || JELLY.helm) return HERO;   // (JELLY.helm: on his helmet, the Lost City draws her there)
  const th = JELLY.thrill || 0;
  if(th > 0) return (th > 16 || (th >> 2) & 1 ? HERO_JELLY_BRIGHT : HERO_JELLY)[(th >> 1) & 1];   // a quick shiver (her two beats, fast), bright, then fading back
  if(jellyDarkens() && !JELLY.grey){ const k = jellyDarkK(); return heroJellyDark(k, (frame >> 7) & 1)[(frame >> (k >= 4 ? 7 : 6)) & 1]; }   // darkening (the Lost City)
  if(jellySags() && !JELLY.grey) return HERO_JELLY_SAG[(frame >> 6) & 1];                                   // sagging: flat grey, slumped, barely stirring
  if(JELLY.sting > 0 && !JELLY.grey && JELLY.bleach > 0) return heroJellyStungWhite(stingColour())[(frame >> 4) & 1];   // white, stung: grey, her white seeping back
  if(JELLY.bleach > 1 && !JELLY.grey) return heroJellyAsh(JELLY.bleach)[(frame >> 4) & 1];                          // the Wreck: white to grey
  if(JELLY.sting > 0 && !JELLY.grey){ const step = Math.floor(stingColour() * 4);   // stung: grey, her colour seeping back
    return (step <= 0 ? HERO_JELLY_GREY : step >= 4 ? HERO_JELLY : HERO_JELLY_STUNG[step - 1])[(frame >> 4) & 1]; }
  const dim = JELLY.dim || 0;
  if(jellyBleachStep() > 0 && !JELLY.grey && dim <= 0.3) return HERO_JELLY_BLEACH[jellyBleachStep() - 1][(frame >> 4) & 1];
  return (JELLY.grey ? HERO_JELLY_GREY : dim > 0.75 ? HERO_JELLY_DIM[1] : dim > 0.3 ? HERO_JELLY_DIM[0] : HERO_JELLY)[(frame >> 4) & 1];
};

// ── Her tentacle reaching from his back to a point (0 ≤ t ≤ 1: how far it has reached; arc: how high it
// curves up on the way, so a reach to something close beside him still shows) ──
function drawTentacle(tx, ty, t, arc = 10){
  const sx = Math.round(P.x) + (P.dir > 0 ? -4 : 14), sy = Math.round(P.y + P.h - STAND_H) + 7;   // from her, on the pack
  const n = 24, ex = sx + (tx - sx) * t, ey = sy + (ty - sy) * t;
  let px0 = sx, py0 = sy;
  for(let i = 1; i <= n; i++){
    const u = i / n, wave = Math.sin(u * 7 - frame * 0.25) * 3 * (1 - u) * t;
    const x = sx + (ex - sx) * u, y = sy + (ey - sy) * u + wave - Math.sin(u * Math.PI) * arc * t;
    const C = jellyDarkens() ? jellyDarkCols(jellyDarkK()) : jellySags() ? JELLY_FLAT : JELLY.grey ? JELLY_GREY : JELLY.bleach > 0 ? jellyBleachCols(JELLY.bleach) : JELLY_COL; line(px0, py0, x, y, i > n - 3 ? C[0] : C[1]);
    px0 = x; py0 = y;
  }
  if(t >= 1 && (frame >> 2) & 1) plot(ex, ey, '#ffffff');
}

const CHUTE = defineAbility({
  id: 'chute',
  fields: {chute: false, chuteT: 0, fold: 0, foldX: 0, foldY: 0, leaveB: 0},
  has: () => !LEVEL.noChute && !P.carry && !P.sling,   // (carrying a stone, she can't hold him too: kit.js; holding a ring, she's the sling)
  reset(){ P.chute = false; P.chuteT = 0; P.fold = 0; P.leaveB = P.y + P.h; JELLY.dim = 0; },
  walk: spd => P.chute ? spd * CHUTE_DRIFT : spd,
  onEnterWater(){ if(P.chute){ P.chute = false; P.fold = 12; P.foldX = P.x; P.foldY = P.y; } },
  onInput(down){
    if(P.chute && down && P.chuteT > 12){   // Down lets go: drop fast; she opens again after another fall
      P.chute = false; P.fold = 12; P.foldX = P.x; P.foldY = P.y; P.apexY = P.y; SND.sfx('drop');
    }
  },
  onGravity(){ if(!P.chute) return false; const B = LEVEL.play, v = B && B.chuteVy ? B.chuteVy() : null;   // (a level's rising air: B.chuteVy, the fall it eases to)
    P.vy += ((v ?? CHUTE_VY) - P.vy) * 0.5; P.chuteT++; return true; },
  onLand(){ P.leaveB = P.y + P.h; if(P.chute){ P.chute = false; P.fold = 14; P.foldX = P.x; P.foldY = P.y; SND.sfx('land'); } },
  onAir(inWater){
    if(!inWater && !P.chute && CHUTE.has() && P.vy > 0 && P.y + P.h - P.leaveB > CHUTE_FALL){
      P.chute = true; P.chuteT = 0; P.runT = 0; SND.sfx('chute');   // her catch takes his run: every glide is the same
      if(JELLY.onOpen) JELLY.onOpen();
    }
  },
  onTick(){ if(P.fold > 0) P.fold--; },
  pose: () => P.chute ? 'hang' : null,
  drawBack(){ drawChute(); CANOPY_COL = JELLY_COL; CANOPY_ACC = null; },
});
