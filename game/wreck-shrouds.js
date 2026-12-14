// ═══ The Wreck, chapter 2: THE SHROUDS (the shapes and the play; painted in wreck-paint.js, wkPaintShrouds) ═══
// DESIGN.md, The Wreck: the swing learned (now the sling): chains, letting go high for a higher ledge, the sling into a
// glide; the octopuses met on the yards. The owner's additions (2026-12-13): the makers' switches, stones to carry and
// vents, to vary how he travels, every makers' piece a little at odds with the octopuses' (straight where theirs curl,
// square where theirs are round, black and teal on cerise); no sling while he carries a stone (as no chute); the
// makers' switch a post Jelly touches, not a lever; and no hurry: it may run long.
//   THE YARDS      up the foremast from its foot: three yard-arms off alternate sides, a ring under each. The sling
//                  fires the way he faces, so turning is how he climbs
//   THE VENT       on the second yard, the makers' vent strapped to the mast, dead: an empty socket at its foot. The
//                  stone is in their crate on the third yard, above it. Carrying it (no sling, no chute) he drops a
//                  tier, sets it, and the vent lifts him up through the fore top's floor (a checkpoint): their hatch
//                  slides shut under him (the ratchet). The fore top is an octopus's sucker cup, its rims tall
//   LET GO         a ring over the cup, hung from the makers' boom, their bracket on the mast under it: ping, and
//                  he's flown past it and back down into the cup; Down before the ping and he drops onto the bracket
//   THE SWITCH     their post on the bracket: she touches it and their boom swings across, the ring with it, out over
//                  the cup's rim. The sling over the rim, and the long glide across the waist to the main mast's
//                  shroud (the showpiece). A post on the cup's floor swings it back (a fall back into the cup is
//                  never a trap); each post lit only when touching it would do something
//   THE RATLINES   rungs up the shroud: the quiet stretch, the view back over the ship. Up through the main top's
//                  hatch (a checkpoint; it shuts under him)
//   THE CREWS      the main mast's yards: a lone grabber (she stings it), then a pair (the first draws her sting, the
//                  next, while she's grey, drags him a tier down). A second stone on that yard plugs the pair's
//                  porthole if he thinks to (no need to)
//   THE MASTHEAD   a hop up from the last yard: the whole Wreck below, the tops stretching away. The chapter's end
LEVEL = WK;

// ── the foremast: its trunk is WK_MAST (not solid: he passes in front of it) ──
const WK_FY = [                                                   // its lower yards: arms off alternate sides
  {x0: WK_MAST.x, x1: 2292, y: 676, side: 1},
  {x0: 2060, x1: 2146, y: 590, side: -1},                        // (short of the first's ring: out of her reach from it)
  {x0: 2130, x1: 2292, y: 510, side: 1},                         // (through the mast and over the second's end: carrying, he drops onto it)
];
const WK_FT = {x0: 2068, x1: 2302, y: 430, h: 8, rim: 300, rw: 10, hole: [2096, 2120]};   // the fore top: a sucker cup, its rims 130 tall
const WK_STRUT = {x: 2292, w: 10, top: 268};                      // its east rim runs on down to the deck: the makers' strut under the top
                                                                  // (its top over the rim's: neither a jump off the bracket nor a sling off the folded boom clears it)
const WK_BRK = {x0: 2146, x1: WK_STRUT.x, y: 352};                 // the makers' bracket, clamped round the topmast, out to the strut (a sling east off the folded boom lands on it)
const WK_POSTS = [{x: 2266, y: WK_BRK.y, to: 1}, {x: 2252, y: WK_FT.y, to: 0}];   // their switches, posts she touches: out (on the bracket), back (on the floor)
const WK_BOOM = {px: 2200, py: 240, len: 60, a0: Math.atan2(52, -28), a1: Math.atan2(8, 58), swing: 64, drop: 6};   // their boom, pivoted on the topmast: in, its ring over the
                                                                  // cup (the let-go); out, over the cup's east rim. Swung through the bottom, like a pendulum
const WK_VENT = {x: 2096, w: 24, base: WK_FY[1].y, top: WK_FT.y - 26};               // their vent, up from the second yard through the top's floor
// ── the main mast (its trunk at x 2630): the shroud's ratlines, the main top, its yards, its head ──
const WK_MM = {x: 2630, w: 12};
// the main shroud: a fan of cables from the top's rim down to the ship's side; its ratlines, battens across it, wide
// low down, narrowing up to the top's hatch (he jumps up through them: one-way)
const WK_SHR = {top: 470, foot: WK_DECK.y, l: [2530, 2400], r: [2580, 2540]};   // its edges, at the top rung and at the deck
const wkShrX = (y, e) => Math.round(e[0] + (e[1] - e[0]) * (y - WK_SHR.top) / (WK_SHR.foot - WK_SHR.top));
const WK_RAT = Array.from({length: 7}, (_, i) => { const y = 716 - (6 - i) * 0 - i * 41; return {x0: wkShrX(y, WK_SHR.l), x1: wkShrX(y, WK_SHR.r), y}; });
const WK_MT = {x0: 2540, x1: 2730, y: 420, h: 8, rim: 340, rw: 8, hole: [2556, 2580]};
// (the rule for a ring: he lands about 85px from it, the way he faces; the yard he lands on keeps 69px clear of it,
// out of her reach from there, so she never takes it again by mistake)
const WK_MY = [
  {x0: 2627, x1: 2776, y: 340, side: 1},                         // the lone grabber's (out over the top's rim: a sling the wrong way lands on it)
  {x0: 2366, x1: 2576, y: 262, side: -1},                        // the pair's (out over the shroud, the same)
  {x0: 2572, x1: 2716, y: 186, side: 1},                         // the crosstrees
];
const WK_CAP = {x0: 2616, x1: 2646, y: 130};                      // the masthead
const WK_TOPS = [WK_FT, WK_MT];
const WK_HATCH = [];                                              // their hatches' ground (none till shut: an open hole is a hole)

{ const S = kitSolid, Pl = (x, y, w, mat) => { plat(x, y, w); WK.plats[WK.plats.length - 1].mat = mat; };
  for(const Y of [...WK_FY, ...WK_MY]) Pl(Y.x0, Y.y, Y.x1 - Y.x0, 'yard');
  for(const T of WK_TOPS){                                                                    // the tops: a floor with a hole, a hatch over it, rims
    S(T.x0 + T.rw, T.y, T.hole[0] - T.x0 - T.rw, T.h, 'top'); S(T.hole[1], T.y, T.x1 - T.rw - T.hole[1], T.h, 'top');
    Pl(T.hole[0], T.y, T.hole[1] - T.hole[0], 'hatch'); const H = WK.plats[WK.plats.length - 1]; H.w0 = H.w; H.w = 0; WK_HATCH.push(H);
    S(T.x0, T.rim, T.rw, T.y + T.h - T.rim, 'rim'); if(T !== WK_FT) S(T.x1 - T.rw, T.rim, T.rw, T.y + T.h - T.rim, 'rim'); }
  S(WK_STRUT.x, WK_STRUT.top, WK_STRUT.w, WK_DECK.y - WK_STRUT.top, 'strut');                     // the fore top's east rim, on down to the deck
  S(WK_MT.hole[1], WK_MT.y + WK_MT.h, WK_MT.x1 - WK_MT.hole[1], WK_SHR.top - WK_MT.y - WK_MT.h, 'bowl');   // the main top's bowl under it (a glide in under it meets it, and the shroud)
  Pl(WK_BRK.x0, WK_BRK.y, WK_BRK.x1 - WK_BRK.x0, 'bracket');
  for(const R of WK_RAT) Pl(R.x0, R.y, R.x1 - R.x0, 'rung');
  Pl(WK_CAP.x0, WK_CAP.y, WK_CAP.x1 - WK_CAP.x0, 'cap'); }
WK.colliders = [...WK.solids, ...WK.plats];

// the rings: under each yard, on a cable from the yard above (top: where the cable hangs from)
WK_RINGS.push(
  {x: 2140, y: 658, top: 596, from: 'yard'},                     // the deck to the first yard (east)
  {x: 2216, y: 572, top: 516, from: 'yard'},                     // the first to the second (west)
  {x: 2172, y: 492, top: WK_FT.y + WK_FT.h, from: 'top'},        // the second to the third (east)
  {x: 2574, y: 322, top: 268, from: 'yard'},                     // the main top to the first yard (east; clear of the west lip: her pull mustn't drag him into it)
  {x: 2650, y: 246, top: 192, from: 'yard'},                     // the first to the pair's (west: he has to turn)
  {x: 2500, y: 170, top: 118, from: 'stay'});                    // the pair's far end to the crosstrees (east)
const WK_BOOMRING = {x: 0, y: 0, from: 'boom', off: false};      // the boom's (it moves: drawn, not painted). In: the let-go (pinged, either
                                                                  // way he faces, he's flown on into the cup); out: over the rim
WK.anchors = [...WK_RINGS, WK_BOOMRING];
const wkBoomEnd = k => { const B = WK_BOOM, a = B.a0 + (B.a1 - B.a0) * ease(k); return {x: B.px + Math.cos(a) * B.len, y: B.py + Math.sin(a) * B.len, a}; };
const wkPostLive = (L, Q) => L.boom.to !== Q.to && L.boom.k === L.boom.to;   // (lit: touching it would do something)

// the stones: the vent's, in the makers' crate on the third yard; the plug, on the pair's yard. Sockets: the vent's
// foot, and the pair's porthole (a stone in it and that octopus can't get out). One fallen below its yard washes home
const WK_K = [newSocket({x: 2128, y: WK_FY[1].y}), newSocket({x: 2496, y: WK_MY[1].y})];
const WK_CRATE = {x: 2264, y: WK_FY[2].y};
// the makers' arms that hold the stones out (the owner's: the first stone, in a crate, read as a coral-level box, not a
// thing to take): each a jointed arm from its root, down to a claw round the stone's home; open once it's taken
const WK_ARMS = [{root: [2264, 462], elbow: [2280, 482]}, {root: [2622, 212], elbow: [2580, 222]}];
const WK_CARRY = {stones: [newCarryStone({x: WK_CRATE.x, y: WK_CRATE.y}), newCarryStone({x: 2552, y: WK_MY[1].y})], sockets: WK_K,
  lost: s => s === WK_CARRY.stones[0] ? s.y + 9 > WK_FY[1].y + 6 : s.y + 9 > WK_MY[1].y + 6};
const WK_VENTS = [newSpout({x: WK_VENT.x, w: WK_VENT.w, base: WK_VENT.base, top: WK_VENT.top, out: 1, on: () => socketOn(WK_CARRY, WK_K[0])})];
WK_CARRY.spouts = WK_VENTS;

// the main mast's crews: the lone grabber in its trunk, over the first yard; the pair in two pods lashed to the second,
// one at the end he lands on, one at the far end, under the ring on: he has to go past both
// (the owner's, after play, 2026-12-13: too many octopuses, maddening. The lone grabber and the pair's near one are
// gone: their holes are there, sealed with the makers' plates. The far one stays, and the stone still plugs it)
const WK_SEALED = [{x: 2640, y: 328, port: 6}, {x: 2574, y: 252, pod: true}];
const WK_OCTO4 = newOcto({x: 2482, y: 252, face: 1, zone: {x0: 2480, x1: 2530, y: WK_MY[1].y}, lip: {x: 2500, y: WK_MY[1].y}, drop: {x: 2568, y: WK_MT.y}, look: {ring: true, hat: true}});
WK_OCTOS.push(WK_OCTO4);
// their lift on the main top (the owner's: a backup for every sling): from its floor east of the mast up through the
// lone grabber's yard; a miss anywhere on the yards and he's back up in seconds, never a climb
const WK_LIFT_MT = {x: 2694, w: 22, base: WK_MT.y, top: WK_MY[0].y - 26};

// the checkpoints: the foremast's foot (the chapter's start), the fore top and the main top (each once its hatch is shut)
WK_CP.push({x: 2244, y: WK_DECK.y, name: "the foremast's foot", at: 2200, to: WK_STRUT.x},
           {x: 2250, y: WK_FT.y, name: 'the fore top', at: WK_FT.x0, to: WK_FT.x1, ok: L => L.hatch[0].shut},
           {x: 2650, y: WK_MT.y, name: 'the main top', at: WK_MT.x0, to: WK_MT.x1, ok: L => L.hatch[1].shut});
const WK_CP_FOOT = 2, WK_CP_FT = 3, WK_CP_MT = 4;

// ── the state of it, as he left it at a checkpoint (Restart, or resuming a saved Wreck) ──
function wkShReset(L){
  carryReset(WK_CARRY); for(const S of WK_VENTS) S.k = 0;
  L.hatch = WK_TOPS.map(() => ({shut: false, t: 0}));
  L.posts = WK_POSTS.map(() => ({t: 0, at: -1})); L.boom = {k: 0, to: 0}; L.swung = 0;
  L.reachCarry = false; L.reachPosts = false;
  if(L.cp >= WK_CP_FT){ carrySeat0(WK_CARRY.stones[0], WK_K[0]); WK_VENTS[0].k = 1; L.hatch[0] = {shut: true, t: 99}; }
  if(L.cp >= WK_CP_MT){ L.boom.k = L.boom.to = 1; L.swung = 1; L.hatch[1] = {shut: true, t: 99}; }
  wkBoomPlace(L); wkHatchPlace(L);
  wkTopsReset(L);                                                 // (the Tops: wreck-tops.js)
}
function wkHatchPlace(L){ WK_HATCH.forEach((H, i) => H.w = L.hatch[i].shut ? H.w0 : 0); }
function carrySeat0(s, k){ k.stone = s; s.socket = k; s.x = k.x - 4; s.y = k.y - 9; }   // (seated quietly)

function wkShUpdate(L){
  updateCarry(WK_CARRY);
  if(L.reachCarry && !P.carry){ const s = WK_CARRY.stones[0]; if(!s.socket){ s.held = true; P.carry = s; } }   // (the reach checker: carrying)
  const V = WK_VENTS[0]; V.top = L.hatch[0].shut ? WK_FT.y : WK_VENT.top;   // (shut, the hatch caps it: he pops up onto it)
  for(const S of WK_VENTS) updateSpout(S);
  if(V.k > 0 && inSpout(V) && P.y + P.h > WK_FT.y && P.y < WK_VENT.base){ const want = V.x + V.w / 2 - P.w / 2;   // the duct guides him up the middle
    P.x += Math.max(-0.8, Math.min(0.8, want - P.x)); }                                                         // (off it, the floor's edge catches his head)
  WK_OCTO4.plug = !!WK_K[1].stone;
  if(WK_OCTO4.plug && WK_OCTO4.mode !== 'hide'){ if(WK_OCTO4.mode === 'drag') P.vy = 1; WK_OCTO4.mode = 'hide'; WK_OCTO4.t = 0; WK_OCTO4.tip = null; SND.sfx('grumble', 0.7, kitPan(WK_OCTO4.x), 0.6); }
  // the hatches: once he stands on the top's floor, clear of the hole, it slides shut under him (the ratchet)
  WK_TOPS.forEach((T, i) => { const H = L.hatch[i];
    if(H.shut){ if(H.t < 99) H.t++; return; }
    if(P.grnd && Math.abs(P.y + P.h - T.y) < 1.5 && P.x + 5 > T.x0 && P.x + 5 < T.x1 && (P.x + P.w < T.hole[0] - 2 || P.x > T.hole[1] + 2)){
      H.shut = true; H.t = 0; SND.sfx('grind', 1.4, kitPan(T.hole[0]), 0.6); SND.sfx('land', 0.7, kitPan(T.hole[0]), 0.5); TL('ev', 'hatch', {i}); } });
  wkHatchPlace(L);
  // their posts: he stands still beside one, she reaches out and touches it; their boom swings across (lit, a post
  // would do something; dark, she doesn't reach for it)
  const B = L.boom;
  WK_POSTS.forEach((W, i) => { const Q = L.posts[i]; if(Q.at >= 0) Q.at++;
    const by = wkPostLive(L, W) && P.grnd && Math.abs(P.y + P.h - W.y) < 1.5 && Math.abs(P.x + 5 - W.x) < 16 && !P.carry && !JELLY.away && Math.abs(P.vx) < 0.05 && !visMoveKey() && !P.sling;
    Q.t = by ? Q.t + 1 : 0;
    if(Q.t === REACH_WAIT + REACH_GROW){ Q.t = 0; Q.at = 0; B.to = W.to; B.wait = 14; SND.sfx('hum', 1.2, kitPan(W.x), 0.8); TL('ev', 'post', {i}); } });
  if(L.reachPosts && (P.grnd || P.pb === P.leaveB)){ const on = W => Math.abs((P.grnd ? P.y + P.h : P.pb) - W.y) < 1.5 && (W.to ? P.x + 5 > WK_BRK.x0 && P.x + 5 < WK_BRK.x1 : P.x + 5 > WK_FT.x0 && P.x + 5 < WK_FT.x1);   // (the reach checker: the
    for(const W of WK_POSTS) if(on(W) && B.to !== W.to){ B.to = B.k = W.to; } }                                                                   //  posts, as if touched)
  if(B.wait > 0) B.wait--;
  else if(B.k !== B.to){ const was = B.k; B.k = B.to > B.k ? Math.min(1, B.k + 1 / WK_BOOM.swing) : Math.max(0, B.k - 1 / WK_BOOM.swing);
    if(was === 0 || was === 1){ SND.sfx('grind', 0.8, kitPan(WK_BOOM.px), 0.7); if(P.sling && P.sling.a === WK_BOOMRING) slingLetGo(); }   // (holding it as it goes: she lets go)
    if(B.k === B.to){ SND.sfx('stomp', 0.8, kitPan(WK_BOOMRING.x), 0.8); SND.sfx('chime', B.to ? 1.6 : 1.3, kitPan(WK_BOOMRING.x), 0.4); if(B.to) L.swung = 1; } }
  wkBoomPlace(L);
}
function wkBoomPlace(L){ const E = wkBoomEnd(L.boom.k); WK_BOOMRING.x = Math.round(E.x); WK_BOOMRING.y = Math.round(E.y) + WK_BOOM.drop; WK_BOOMRING.off = L.boom.k !== L.boom.to || (L.boom.k > 0 && L.boom.k < 1); }
const wkShDown = () => carryTakesDown(WK_CARRY);
// how far up the masts he is (0 on the deck, 1 once off it): the camera frames him lower as he climbs (wreck.js, camY)
const wkShLook = () => Math.max(0, Math.min(1, (P.x - 2010) / 60)) * Math.max(0, Math.min(1, (WK_DECK.y - P.y - P.h - 10) / 50));
const wkShSpeed = () => spoutSlows(WK_VENTS);

// her reach for a post (drawn with the world's front)
function drawWKPostReach(L){
  WK_POSTS.forEach((W, i) => { const Q = L.posts[i]; let k = 0;
    if(Q.t > REACH_WAIT) k = Math.min(1, (Q.t - REACH_WAIT) / REACH_GROW);
    else if(Q.at >= 0 && Q.at < 24) k = Math.max(0, 1 - Q.at / 24);
    if(k > 0) drawTentacle(W.x, W.y - 14, k, 12); });
}

// where the watchers keep, as he goes: high on the foremast while he climbs it; on the main mast's head once he's across
const WK_PERCH_FORE = [[2073, 298], [2297, 266], [2196, 116], [2700, 182], [2188, 124], [2604, 110], [2660, 112]];
const WK_PERCH_MAIN = [[2604, 108], [2660, 110], [2630, 60], [2760, 150], [2500, 156], [2297, 266], [2188, 124]];
const wkShStage = L => L.cp >= WK_CP_HULL || (P.x > WK_HULL.x0 && P.y > WK_GAL.top) ? 5 : L.cp >= WK_CP_TERM || P.x > WK_TERM.x0 - 40 ? 4 : L.cp >= WK_CP_CAP || (P.x > 2600 && P.y < 160) ? 3 : L.cp >= WK_CP_MT || (P.x > WK_STRUT.x + 20 && P.y < WK_DECK.y - 30) ? 2 : L.cp >= WK_CP_FOOT || P.x > 2100 ? 1 : 0;

// what the reach checker (tests/reach.js) should find, the whole level: the Gangway from her tunnel to the foremast's
// foot (the slings with it: it asks for each ring at many moments), then the Shrouds, stone by stone, switch by
// switch. The octopuses left out (they cost ground, never a way); no scenes
const wkShSet = (seated, posts, carrying) => L => {
  if(seated){ carrySeat0(WK_CARRY.stones[0], WK_K[0]); WK_VENTS[0].k = 1; }
  L.reachPosts = !!posts; L.reachCarry = !!carrying; };
const WK_SH_FOOT = {x: 2244, y: WK_DECK.y};
WK.reach = {
  start: {x: 26, y: WK_LIP.y},
  prepare(L){ L.survey = null; if(L.cp){ wkSaved().cp = 0; L.cp = 0; wkShReset(L); }   // (a checkpoint saved on an earlier move: not this one's)
    L.octoOff = true; L.snatched = true; L.snatch = null; L.fin = null; for(const O of WK_OCTOS) octoReset(O); JELLY.away = false; },
  goals: [{name: 'the causeway', x0: WK_CW.x0, x1: WK_CW.gap0, y: WK_CW.y},
          {name: 'past the break', x0: WK_CW.gap1, x1: WK_CW.x1, y: WK_CW.y},
          {name: 'the forecastle', x0: WK_FC.x0, x1: WK_FC.x1, y: WK_FC.y},
          {name: 'past the first hatch', x0: 1580, x1: 1660, y: WK_DECK.y},
          {name: 'past the second', x0: 1780, x1: 1880, y: WK_DECK.y},
          {name: 'past the well', x0: 2100, x1: WK_STRUT.x, y: WK_DECK.y},
          {name: 'the first yard', x0: WK_FY[0].x0, x1: WK_FY[0].x1, y: WK_FY[0].y},
          {name: 'the second yard', x0: WK_FY[1].x0, x1: WK_FY[1].x1, y: WK_FY[1].y},
          {name: "the vent's socket", x0: WK_K[0].x - 14, x1: WK_K[0].x + 14, y: WK_FY[1].y},
          {name: 'the third yard', x0: WK_FY[2].x0, x1: WK_FY[2].x1, y: WK_FY[2].y},
          {name: 'the fore top', x0: WK_FT.x0, x1: WK_FT.x1, y: WK_FT.y},
          {name: 'the bracket', x0: WK_BRK.x0, x1: WK_BRK.x1, y: WK_BRK.y},
          {name: 'the main deck', x0: WK_STRUT.x + WK_STRUT.w, x1: WK_STERN, y: WK_DECK.y},
          {name: 'the ratlines', x0: WK_RAT[3].x0, x1: WK_RAT[6].x1, y: WK_RAT[5].y},
          {name: 'the main top', x0: WK_MT.x0, x1: WK_MT.x1, y: WK_MT.y},
          {name: "the lone grabber's yard", x0: WK_MY[0].x0, x1: WK_MY[0].x1, y: WK_MY[0].y},
          {name: "the pair's yard", x0: WK_MY[1].x0, x1: WK_MY[1].x1, y: WK_MY[1].y},
          {name: 'the crosstrees', x0: WK_MY[2].x0, x1: WK_MY[2].x1, y: WK_MY[2].y},
          {name: 'the masthead', x0: WK_CAP.x0, x1: WK_CAP.x1, y: WK_CAP.y}],   // (last: the way on, for the trap check)
  states: [
    {name: 'as he finds it: the vent dead, the boom folded', set: wkShSet(false, false),
     expect: {'the causeway': true, 'past the break': true, 'the forecastle': true, 'past the first hatch': true, 'past the second': true, 'past the well': true,
              'the first yard': true, 'the second yard': true, 'the third yard': true, 'the fore top': false, 'the bracket': false, 'the main deck': false, 'the masthead': false}},
    {name: 'carrying the vent\'s stone (no sling, no chute), from the third yard', set: wkShSet(false, false, true), start: {x: 2250, y: WK_FY[2].y},
     expect: {"the vent's socket": true, 'the main deck': false}},
    {name: 'the stone set: the vent blows', set: wkShSet(true, false), start: WK_SH_FOOT,
     expect: {'the fore top': true, 'the bracket': true, 'the main deck': false, 'the ratlines': false, 'the masthead': false}},
    {name: 'the posts too (everything open)', set: wkShSet(true, true), start: WK_SH_FOOT,
     expect: {'the fore top': true, 'the bracket': true, 'the main deck': true, 'the ratlines': true, 'the main top': true,
              "the lone grabber's yard": true, "the pair's yard": true, 'the crosstrees': true, 'the masthead': true}},
  ],
};
