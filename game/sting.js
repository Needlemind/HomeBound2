// ═══ The sting: her stinging cells (DESIGN.md, section 6 and The Reef) ═══
// The Reef's power. Not a button: her reflex. When a creature commits to a strike at him, her tentacles whip out
// from his pack to meet it, sparking at their tips, with a crackle; it jolts and flees. Nothing dies, he never
// fights, and he is never harmed. It costs her colour, in looks only: she drains to grey, greyer than she has ever
// been, and her colour seeps back from her bell outward over about four seconds; stings close together stack, and
// she stays grey longer. (Players spare her because they care: nothing in play changes.)
//
// A creature asks for her with stingAt(x, y) at the moment its strike would land (game/kit.js: lancers, the big
// fish), if stingReady(). The first sting in a level is a beat: the lash held a moment, and Barnes turns to look at
// her (as at level 2's door); a level adds stingHolds() to its hold().
// A level that has her sting sets L.sting = true (for now: the save's powers will say so once there is a map).

const STING_BACK = 240;          // frames for her colour to come back from fully grey
const STING_LASH = 26;           // frames a lash is out
const STING_BEAT = 44;           // the first sting in a level: frames held
const STING = {lashes: [], n: 0, beat: null};

const stingReady = () => !!LEVEL.sting && !JELLY.away && !(LEVEL.stingRest && JELLY.sting > LEVEL.stingRest);
// (LEVEL.stingRest: a level where a sting tires her: until her colour is back past that much grey she can't sting
// again, and what she'd have met gets through: the Reef's level 1)
const stingHolds = () => !!STING.beat && STING.beat.t < STING_BEAT;
// her colour, 0 (grey) to 1 (her own), and how many rows of her it has come back to, from her bell down
const stingColour = () => 1 - Math.max(0, Math.min(1, JELLY.sting || 0));

function stingAt(x, y){
  const from = stingFrom();
  STING.lashes.push({x, y, t: 0, fx: from.x, fy: from.y, seed: STING.n * 7 + 3});
  JELLY.sting = Math.min(2.2, Math.max(0, JELLY.sting || 0) + 1.15);                 // (stacked: grey for longer)
  SND.sfx('sting', 1, kitPan(x), 1); SND.sfx('flick', 0.6, kitPan(x), 0.6);
  for(let k = 0; k < 10; k++) burst(x, y, k & 1 ? '#ffffff' : JELLY_COL[0], 1);
  if(STING.n === 0) STING.beat = {t: 0, dir: P.dir};
  STING.n++; TL('ev', 'sting', {x: Math.round(x)});
  return true;
}
function stingFrom(){ const f = LEVEL.play && LEVEL.play.stingFrom && LEVEL.play.stingFrom(); if(f) return f;   // (a level can say where she is: the Lost City, her bell on his helmet)
  return {x: Math.round(P.x) + (P.dir > 0 ? -4 : 14), y: Math.round(P.y + P.h - STAND_H) + 7}; }   // her, on his pack

// the lash: three tentacles whipping out to the creature, white-hot at the tips, sparks crackling round them; they
// stay out a moment, then draw back, grey (it is her colour they cost)
function drawStingLash(Ls){
  const u = Ls.t / STING_LASH, out = u < 0.25 ? ease(u / 0.25) : u < 0.55 ? 1 : 1 - ease((u - 0.55) / 0.45);
  const from = stingFrom(), R = rng(Ls.seed + Ls.t);
  for(let j = 0; j < 3; j++){
    const spread = (j - 1) * 6, ex = from.x + (Ls.x - from.x) * out, ey = from.y + (Ls.y + spread - from.y) * out;
    let px0 = from.x, py0 = from.y; const n = 16;
    for(let i = 1; i <= n; i++){ const v = i / n, wave = Math.sin(v * 9 - Ls.t * 0.9 + j * 2) * 3 * (1 - v) * out;
      const x = from.x + (ex - from.x) * v, y = from.y + (ey - from.y) * v + wave - Math.sin(v * Math.PI) * (4 + j * 2) * out;
      const hot = u < 0.55;
      line(px0, py0, x, y, i > n - 3 ? (hot ? '#ffffff' : '#c4c8cc') : hot ? JELLY_COL[0] : JELLY_GREY[1]);
      px0 = x; py0 = y; }
    if(u < 0.6) for(let k = 0; k < 3; k++) plot(ex + Math.round((R() - 0.5) * 8), ey + Math.round((R() - 0.5) * 8), R() < 0.5 ? '#ffffff' : '#a8fff0');   // sparks
  }
  if(u < 0.4) visGlow(Ls.x, Ls.y, 14, 0.5 * (1 - u / 0.4), '#c8fff6');
}

defineAbility({
  id: 'sting',
  has: () => stingReady(),
  reset(){ JELLY.sting = 0; STING.lashes = []; STING.n = 0; STING.beat = null; },
  onTick(){
    if(JELLY.sting > 0) JELLY.sting = Math.max(0, JELLY.sting - 1 / STING_BACK);
    for(const Ls of STING.lashes) Ls.t++;
    STING.lashes = STING.lashes.filter(Ls => Ls.t < STING_LASH);
  },
  drawFront(){ for(const Ls of STING.lashes) drawStingLash(Ls); },
});
// the first sting's beat, run by a level's tick while it holds (onTick doesn't run in a held frame): the lash held out,
// and he turns to look over his shoulder at her
function stingBeatTick(){
  const B = STING.beat; if(!B || B.t >= STING_BEAT) return;
  B.t++; P.vx = 0;
  if(JELLY.sting > 0) JELLY.sting = Math.max(0, JELLY.sting - 1 / STING_BACK);
  for(const Ls of STING.lashes) if(Ls.t < STING_LASH * 0.5 || B.t > STING_BEAT - 14) Ls.t++;
  STING.lashes = STING.lashes.filter(Ls => Ls.t < STING_LASH);
  P.dir = B.t >= 12 && B.t < STING_BEAT - 6 ? -B.dir : B.dir;
}
