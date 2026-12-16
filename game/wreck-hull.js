// ═══ The Wreck, chapter 4: THE HULL (the shapes and the play; painted in wreck-paint.js, wkPaintHull; what moves,
// wreck-art.js, drawWKHullWorld) ═══
// The owner's outline (DESIGN.md): the mystery, the makers' frieze; the swing as a tool; hiding; an egg. Lonely (no
// watchers: they wait outside the breach), dark (the cerise dimmed, her light carrying it), the shanty close and
// muffled, the crew's answer louder near them. Agreed plan (2026-12-13): from the breach's foot west and down, deck
// by deck, to the hold's door at the main mast's foot.
//   THE GALLERY    the tween deck under the poop, going west: the makers' frieze along its wall, carved in the
//                  mural's style, each panel woken by her light as he passes (a light falling from the sky into the
//                  sea; the makers gathering round it; raising it; building the dome; setting a pearl beneath its
//                  mast). The last panel isn't broken away: their cutter is in the wall, slicing it out as he comes,
//                  and it's gone before he can see it (the owner's agreed addition: they are erasing their own story)
//   THE CABLE TIER the deck below: east along it to its hatch, open, and down (the owner's, 2026-12-16: the heavy ring
//                  that lifted its lid, and the crate, were the only sling-pulled platform in the game and not
//                  intuitive: gone, the hole left open)
//   THE CREW DECK  the bottom deck: the crew asleep in their pods, the bosun walking it with a lantern. Seen in its
//                  light (a tell: it stops, flashes, "harr"), the crew wakes and they drag him back to the deck's
//                  start (a checkpoint). Standing still in a nook between the barrels he's hidden: Jelly dims to
//                  nothing, by herself. The egg in the bosun's cabin, under the deck. The end: the hold's door
// Checkpoints: the breach's foot (the chapter's start, from the Tops by a drop into the dark: the breach is one way),
// the crew deck's start (the tier's hatch: he can't climb back). The crew deck's west end opens into the Hold: off its
// end, a drop, and the iris shuts behind him (the owner's, 2026-12-16: walked, not a door that fades him into it).
LEVEL = WK;

// ── the decks (inside the stern half, WK_HULL; the main deck over the gallery) ──
const WK_GAL = {y: WK_TW.y, top: WK_DECK.y + WK_DECK.h, x0: WK_HULL.x0, x1: WK_HULL.x1, hatch: [2730, 2760]};   // the gallery (the tween deck): its hatch down at its west end
const WK_TIER = {y: 950, top: WK_GAL.y + 10, x0: WK_HULL.x0, x1: 3560, lid: [3480, 3520]};                     // the cable tier: its hatch at its east end, open (its lid gone)
const WK_CREW = {y: 1070, top: WK_TIER.y + 10, x0: WK_HULL.x0, x1: WK_TIER.x1, hatch: [3190, 3210]};           // the crew deck: the hatch down to the bosun's cabin
const WK_CABIN = {x0: 3150, x1: 3250, y: 1120, crate: {x0: 3214, x1: 3230, top: 1096}};                       // the bosun's cabin, under it (a crate to climb out by)
const WK_LAND = {x: 3690};                                                                                     // where the drop sets him down (under the breach)
const WK_DOOR = {x: WK_HULL.x0, to: 2770, top: 1036};                                                          // the way into the hold: an opening in the crew deck's west bulkhead (its top)

{ const S = kitSolid, Pl = (x, y, w, mat) => { plat(x, y, w); const p = WK.plats[WK.plats.length - 1]; p.mat = mat; return p; }, K = WK_KEEL;
  S(WK_HULL.x0 - 10, WK_GAL.top, 10, WK_GAL.y - WK_GAL.top, 'bulk');                                        // the gallery's west bulkhead (below it, the hull's)
  S(WK_HULL.x1, WK_GAL.top, WK_STERN - WK_HULL.x1, K - WK_GAL.top, 'stern');                                     // the stern
  S(WK_HULL.x0, WK_GAL.y, WK_GAL.hatch[0] - WK_HULL.x0, 10, 'deck'); S(WK_GAL.hatch[1], WK_GAL.y, WK_HULL.x1 - WK_GAL.hatch[1], 10, 'deck');
  S(WK_TIER.x1, WK_TIER.top, WK_HULL.x1 - WK_TIER.x1, K - WK_TIER.top, 'bulk');                             // under the gallery's east end: the steering flat, shut
  S(WK_HULL.x0, WK_TIER.y, WK_TIER.lid[0] - WK_HULL.x0, 10, 'deck'); S(WK_TIER.lid[1], WK_TIER.y, WK_TIER.x1 - WK_TIER.lid[1], 10, 'deck');
  S(WK_HULL.x0, WK_CREW.y, WK_CREW.hatch[0] - WK_HULL.x0, 10, 'deck'); S(WK_CREW.hatch[1], WK_CREW.y, WK_CREW.x1 - WK_CREW.hatch[1], 10, 'deck');
  const C = WK_CABIN;
  S(WK_HULL.x0, WK_CREW.y + 10, C.x0 - WK_HULL.x0, K - WK_CREW.y - 10, 'hold'); S(C.x1, WK_CREW.y + 10, WK_CREW.x1 - C.x1, K - WK_CREW.y - 10, 'hold');
  S(C.x0, C.y, C.x1 - C.x0, K - C.y, 'hold');
  S(C.crate.x0, C.crate.top, C.crate.x1 - C.crate.x0, C.y - C.crate.top, 'crate');
  }
WK.colliders = [...WK.solids, ...WK.plats];
// no chute inside: under the deckheads there's no room for her bell (a drop down a hatch is quick, not a slow float)
Object.defineProperty(WK, 'noChute', {get: () => (P.x > WK_HOLD.x0 - 10 && P.x < WK_HULL.x1 && P.y > WK_GAL.top - 4 && P.y < WK_KEEL) || wkDropFalling(WK), configurable: true});   // (and in the Hold)

// ── the crew deck: the bosun's walk, the nooks, the pods ──
const WK_BOSUN = {x0: 2880, x1: 3300, v: 0.7, turn: 70, cone: 84, tell: 34, start: 3000};
const WK_NOOKS = [[2938, 2964], [3068, 3094], [3238, 3264]];                       // (his middle, P.x + 5, between): still there, he's hidden
const WK_PODS = [2912, 3008, 3136, 3290, 3384];                                    // the crew's pods, hung from the deckhead
const WK_HULL_LAMPS = [[3500, 860], [2800, 852], [3420, 976], [3560, 790]];       // her own lamps, glands on stalks, dim: the tier's hatch, the tier's way in, the crew deck's start, the gallery's

// ── the frieze: six panels along the gallery's wall, east to west (the order he walks); the sixth theirs to cut out ──
const WK_FRIEZE = {y: 778, h: 42, w: 84, xs: [3560, 3460, 3360, 3260, 3160, 3040], near: 56, erase: 3330};
const WK_ERASE = {cut: 120, pull: 60};

// ── the checkpoints: the breach's foot (set by the drop: the chapter's start), the crew deck's start ──
WK_CP.push({x: WK_LAND.x, y: WK_GAL.y, name: "the breach's foot", at: 3600, to: WK_HULL.x1},
           {x: 3500, y: WK_CREW.y, name: 'the crew deck', at: 3460, to: WK_CREW.x1});
const WK_CP_HULL = 7, WK_CP_CREW = 8;

// Jelly's eggs: the Wreck's second, in the bosun's cabin
WK.eggs.list.push({x: 3172, y: WK_CABIN.y, key: 'wk:1', got: false});   // (one list, the Wreck's: its key the next)

// ── the state, as he left it at a checkpoint ──
function wkHullReset(L){
  const past = L.cp >= WK_CP_CREW;
  L.hull = true;                                                   // (set up: the art draws the Hull)
  L.frieze = L.frieze && L.frieze.length ? L.frieze : WK_FRIEZE.xs.map(() => 0);
  if(past) L.frieze = L.frieze.map(() => 1);
  L.erase = past || (L.erase && L.erase.done) ? {t: 999, done: true} : {t: -1, done: false, sparks: []};
  L.bosun = {x: WK_BOSUN.start, dir: -1, st: 'walk', t: 0}; L.hide = 0; L.caught = null; L.drop = null;
  wkHoldReset(L);                                                  // (the Hold: wreck-hold.js)
}
const wkHullHolds = L => (!!L.drop && L.drop.ph === 'stun') || !!L.caught;   // (the drop holds him only once he's down)
const wkOnDeckOf = (D, slack = 2) => Math.abs(P.y + P.h - D.y) < slack && P.x + 5 > D.x0 && P.x + 5 < (D.x1 || WK_HULL.x1);

// the frieze: each panel woken as he passes along the gallery (it stays lit, dimmer); the sixth, their cutter's
function wkFriezeTick(L){
  const onGal = Math.abs(P.y + P.h - WK_GAL.y) < 30 && P.x > WK_HULL.x0;
  WK_FRIEZE.xs.forEach((x, i) => { if(i === 5) return; const near = onGal && Math.abs(P.x + 5 - x) < WK_FRIEZE.near;
    if(near && L.frieze[i] < 1){ if(L.frieze[i] === 0) SND.sfx('chime', 0.9 + i * 0.08, kitPan(x), 0.35, 0.6); L.frieze[i] = Math.min(1, L.frieze[i] + 0.04); } });
  const E = L.erase; if(E.done) return;
  if(E.t < 0){ if(onGal && P.x + 5 < WK_FRIEZE.erase) E.t = 0; return; }
  E.t++; const X = WK_FRIEZE.xs[5];
  if(E.t === 1) SND.sfx('hum', 1.4, kitPan(X), 0.6);
  if(E.t < WK_ERASE.cut){ if(E.t % 6 === 0) SND.sfx('snap', 0.5 + Math.random() * 0.2, kitPan(X), 0.3);
    const u = E.t / WK_ERASE.cut, pr = wkFriezeEdge(u); E.sparks.push({x: pr[0], y: pr[1], vx: (Math.random() - 0.5) * 1.4, vy: -Math.random() * 1.2, life: 14 + Math.random() * 10}); }
  if(E.t === WK_ERASE.cut){ SND.sfx('grind', 0.6, kitPan(X), 0.7); }
  if(E.t >= WK_ERASE.cut + WK_ERASE.pull){ E.done = true; SND.sfx('stomp', 0.5, kitPan(X), 0.5); }
  for(const s of E.sparks){ s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life--; }
  E.sparks = E.sparks.filter(s => s.life > 0);
}
const wkFriezeEdge = u => { const F = WK_FRIEZE, x0 = F.xs[5] - F.w / 2, y0 = F.y, d = u * 2 * (F.w + F.h);   // round its edge, from its top left
  return d < F.w ? [x0 + d, y0] : d < F.w + F.h ? [x0 + F.w, y0 + d - F.w] : d < 2 * F.w + F.h ? [x0 + F.w - (d - F.w - F.h), y0 + F.h] : [x0, y0 + F.h - (d - 2 * F.w - F.h)]; };

// hidden: standing still in a nook, on the crew deck (Jelly dims herself, in a moment)
const wkInNook = () => WK_NOOKS.some(([a, b]) => P.x + 5 > a && P.x + 5 < b);
function wkHideTick(L){
  const still = P.grnd && Math.abs(P.vx) < 0.05 && !P.sling && wkOnDeckOf(WK_CREW) && wkInNook();
  L.hide = still ? L.hide + 1 : 0;
  if(L.hide === 10) SND.sfx('chime', 0.5, kitPan(P.x), 0.15, 0.4);
  if(L.cp >= WK_CP_HULL && !L.reachOn) JELLY.dim = L.hide > 0 ? Math.min(0.9, L.hide / 12) : Math.max(0, (JELLY.dim || 0) - 0.08);
}
const wkHidden = L => L.hide >= 10;
// the bosun's lantern: what it shows (ahead of it, on the crew deck, widening as it goes)
function wkInLight(L){
  const B = L.bosun, lx = B.x + B.dir * 7, ly = WK_CREW.y - 14, dx = (P.x + 5 - lx) * B.dir;
  return dx > -4 && dx < WK_BOSUN.cone && Math.abs(P.y + P.h / 2 - ly) < 14 + dx * 0.2 && P.y + P.h < WK_CREW.y + 4 && P.y + P.h > WK_CREW.top + 30;
}
function wkBosunTick(L){
  const B = L.bosun, Q = WK_BOSUN; B.t++;
  const seen = wkInLight(L) && !wkHidden(L);
  if(B.st === 'walk'){ B.x += B.dir * Q.v;
    if(frame % 30 === 0) SND.sfx('gurgle', 0.6 + Math.random() * 0.1, kitPan(B.x), 0.2 * kitNear(B.x));
    if((B.dir < 0 && B.x <= Q.x0) || (B.dir > 0 && B.x >= Q.x1)){ B.st = 'turn'; B.t = 0; } }
  else if(B.st === 'turn'){ if(B.t >= Q.turn){ B.dir = -B.dir; B.st = 'walk'; B.t = 0; } }
  else if(B.st === 'tell'){ if(B.t % 8 === 4) SND.sfx('snap', 0.55, kitPan(B.x), 0.4);
    if(B.t >= Q.tell){ if(seen){ L.caught = {t: 0}; B.st = 'grab'; B.t = 0; SND.sfx('grumble', 0.9, kitPan(B.x), 0.9); SND.sfx('grumble', 1.3, kitPan(B.x + 40), 0.7); SND.sfx('stomp', 1.2, kitPan(B.x), 0.8); TL('ev', 'caught', {x: Math.round(B.x)}); }
      else { B.st = B.was; B.t = B.wasT; } }
    return; }
  if(seen && B.st !== 'grab'){ B.was = B.st; B.wasT = B.t; B.st = 'tell'; B.t = 0; SND.sfx('grumble', 1.35, kitPan(B.x), 0.7); }   // "harr"
}
// caught: the crew piles on; dark; back at the crew deck's start
function wkCaughtTick(L){
  const Q = L.caught, t = ++Q.t; P.vx = 0;
  if(t === 50){ wkToCheckpoint(L); L.caught = {t: 50}; }
  if(t >= 90) L.caught = null;
}

// ── THE DROP: down the breach (the Tops' end). Her failing (the owner's, 2026-12-13: "this is where Jelly should fail.
// She starts as the chute then collapses causing Barnes to fall hard. It doesn't kill him, but it should shock the
// player. Vibrate the screen for a fraction to emphasise the impact"). She opens as ever and he drifts down the
// shaft towards the pearl, held there in the arms of its two guards, the octopuses' prize. Near it, it flares and
// drinks her light: her bell flickers, greys and folds; the guards flash. He falls, the rest of the shaft, onto the
// gallery's floor: a hard landing, the screen shaken, him down on one knee; the guards pull the pearl down into the
// dark of the hold. Then THE HULL, a checkpoint; her white doesn't come back: she sags on his back, a flat dull grey,
// barely stirring (JELLY.sag), till the Hold ──
const WK_DROP = {near: 20, fail: 34, shake: 18, amp: 3, stun: 80};
function wkDropStart(L){ L.drop = {t: 0, ph: 'fall', k: 0}; SND.sfx('creak', 0.7, kitPan(P.x), 0.6, 0.4); }
function wkDropTick(L){
  const Q = L.drop; Q.t++; Q.k++;
  if(Q.ph === 'fall'){                                            // drifting down under her, towards it
    if(wkFeet() > WK_PEARL.y - WK_DROP.near || Q.t > 240){ Q.ph = 'fail'; Q.k = 0; for(const G of WK_GUARDS){ G.mode = 'flash'; G.t = 0; } SND.sfx('hum', 0.5, kitPan(WK_PEARL.x), 0.7); SND.sfx('chime', 0.45, kitPan(WK_PEARL.x), 0.5, 0.6); } }
  else if(Q.ph === 'fail'){                                       // it flares; her light drains into it; she gutters; its guards flash
    for(const G of WK_GUARDS) G.t++;
    P.vy = Math.min(P.vy, 0.2); JELLY.grey = Q.k >= WK_DROP.fail - 8 || !!((Q.k >> 2) & 1);   // her white guttering to grey
    if(Q.k % 6 === 0) SND.sfx('snap', 0.5 + Q.k * 0.01, kitPan(P.x), 0.35);
    if(Q.k >= WK_DROP.fail){ Q.ph = 'down'; Q.k = 0; JELLY.grey = true; JELLY.dim = 0;      // she folds
      if(P.chute){ P.chute = false; P.fold = 12; P.foldX = P.x; P.foldY = P.y; } P.apexY = P.y;
      SND.sfx('drop'); SND.sfx('grumble', 0.6, kitPan(P.x), 0.5); } }
  else if(Q.ph === 'down'){                                       // falling, nothing holding him
    if(P.grnd){ Q.ph = 'stun'; Q.k = 0; P.vx = 0;
      if(L.cp < WK_CP_HULL) TL('ev', 'checkpoint', {i: WK_CP_HULL});   // (once: the checkpoints' own loop may have logged it as he landed)
      L.cp = WK_CP_HULL; wkSaved().cp = L.cp; saveProgress(); wkFlockReset(L);
      SND.sfx('stomp', 0.55, kitPan(P.x), 1); SND.sfx('land', 0.6, kitPan(P.x), 0.9); SND.shanty(1, 1);
      if(!P.crouch) setCrouch(true); JELLY.grey = false; JELLY.sag = true;   // (sagging on his back now: game/jelly.js)
      camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2 + P.w / 2)); camY = Math.max(0, Math.min(CAM_MAXY, PLAY_WK.camY()));
      Q.cam = {x: camX, y: camY}; } }
  else if(Q.ph === 'stun'){                                       // the impact: the screen shaken; down a beat
    if(Q.k <= WK_DROP.shake){ const a = WK_DROP.amp * (1 - Q.k / WK_DROP.shake);
      camX = Q.cam.x + Math.round((Math.random() * 2 - 1) * a); camY = Q.cam.y + Math.round((Math.random() * 2 - 1) * a * 1.4); }
    if(Q.k === WK_DROP.shake + 1){ camX = Q.cam.x; camY = Q.cam.y; }
    if(Q.k === 40) SND.sfx('gurgle', 0.5, kitPan(P.x), 0.25);
    if(Q.k >= WK_DROP.stun){ L.drop = null; if(P.crouch && canStand()) setCrouch(false);
      L.card = {t0: L.t + 10, b: 'THE HULL'}; } }
}
const wkDropFalling = L => !!L.drop && (L.drop.ph === 'fail' || L.drop.ph === 'down');   // (no chute: she's failed)
const wkDropDark = L => { const D = L.caught; if(!D) return 0; const t = D.t;
  return t < 50 ? Math.min(1, Math.max(0, (t - 14) / 30)) : Math.max(0, 1 - (t - 50) / 40); };

function wkHullUpdate(L){
  const ins = (P.x > WK_HULL.x0 - 20 && P.y > WK_DECK.y - 6 && P.x < WK_HULL.x1) || wkInHold() ? 1 : 0; L.inside = (L.inside || 0) + (ins - (L.inside || 0)) * 0.08;   // (the dark: wreck-art.js)
  if(L.reachOn) return;
  wkFriezeTick(L);
  wkHideTick(L);
  if(!L.caught && L.cp >= WK_CP_CREW) wkBosunTick(L);
  // the shanty, through the hull: the crew's answer louder near them
  if(L.cp >= WK_CP_HULL){ const near = wkOnDeckOf(WK_CREW, 40) ? 1 - Math.min(1, Math.abs(P.x - L.bosun.x) / 300) : P.y > WK_TIER.top ? 0.25 : 0;
    SND.shanty(P.x + 5 < WK_DOOR.to + 60 && wkOnDeckOf(WK_CREW, 40) ? 2 : 1, 1, near); }
  // off the crew deck's west end, down into the Hold: landed, it's his (wreck-hold.js, wkHoldIn)
  if(L.cp < WK_CP_HOLD && wkInHold() && P.grnd) wkHoldIn(L);
}
function wkHullTick(L){
  if(L.drop) wkDropTick(L);
  if(L.caught) wkCaughtTick(L);
}

// where the watchers wait: outside, on the poop round the breach (they never go down into the hull)
const WK_PERCH_HULL = [[3600, 326], [3616, 326], [3626, 326], [3736, 326], [3752, 326], [3770, 326], [3590, 326]];

// ── the reach checker: the Hull's ground (appended: wreck-tops.js). The breach is a drop, not a way: the Hull's
// states start at its foot. The tier's hatch is open: down it, no way back up ──
{ const R = WK.reach;
  const hull = L => { wkShSet(true, true)(L); L.reachJib = 'both'; wkJibPlace(L); };
  R.states[R.states.length - 1].traps = 'the poop, by the breach';    // (the ship above: its traps judged against the breach)
  R.goals.push({name: "the breach's foot", x0: 3600, x1: WK_HULL.x1, y: WK_GAL.y},
               {name: "the gallery's end", x0: WK_HULL.x0, x1: WK_GAL.hatch[1], y: WK_GAL.y},
               {name: 'the cable tier', x0: WK_HULL.x0, x1: WK_TIER.lid[0], y: WK_TIER.y},
               {name: 'the crew deck', x0: 3460, x1: WK_CREW.x1, y: WK_CREW.y},
               {name: "the bosun's cabin", x0: WK_CABIN.x0, x1: WK_CABIN.crate.x0, y: WK_CABIN.y},
               {name: "the hold's door", x0: WK_HULL.x0, x1: WK_DOOR.to, y: WK_CREW.y});   // (last: the way on)
  const H0 = {x: WK_LAND.x, y: WK_GAL.y};
  R.states.push(
    {name: 'the Hull: from the breach\'s foot (the tier\'s hatch open)', set: hull, start: H0,
     expect: {"the gallery's end": true, 'the cable tier': true, 'the crew deck': true, "the bosun's cabin": true, "the hold's door": true, 'the poop, by the breach': false}},
    {name: 'from the crew deck: no way back up', set: hull, start: {x: 3500, y: WK_CREW.y},
     expect: {'the cable tier': false, "the bosun's cabin": true, "the hold's door": true}});
}
