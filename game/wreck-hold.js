// ═══ The Wreck, chapter 5: THE HOLD (the shapes and the play; painted here too, wkPaintHold, and what moves, at the end) ═══
// The owner's brief (2026-12-14): "Barnes collects the pearl and ends up in the hold... We have to get him out of the
// hold (through a hole in the ship) and into the lost city... He must pass the mural as well, and update it", and
// "When Barnes gets to the pearl and is surrounded by octopuses he will not be harmed. Jelly will successfully defend
// him from all attacks. He will not get pushed back. This is one of her last, strongest, moments." The plan agreed
// (DESIGN.md, chapter 5):
//   THE DOOR       the hold's door dilates; through it (a fade), the card THE HOLD, a checkpoint
//   THE HOARD      the octopuses' treasure heaped round the main mast's root, the pearl on top in its guards' arms, the
//                  captain asleep under it, its violet the only colour. He climbs it and takes the pearl (into his pack)
//   THE WAKING     the hold wakes: octopuses out of every hole, the captain rising behind the hoard, all reaching
//   HER DEFENCE    Jelly blazes white again, brighter than since the Deep Run, and stings every arm, wave after wave.
//                  No rest, no shove: he is never moved (he can walk; nothing touches him). About ten seconds
//   THE CUT        her blaze wakes the makers' cutter under the keel: it cuts a panel out of her bottom, round its edge,
//                  through the defence; the panel falls and the field's cerise pours up into the hold
//   THE KEEL       down through the hole onto the makers' gantry under her keel (a checkpoint); the octopuses pour out
//                  after him and crawl along her keel overhead, reaching down (she stings them off); east, over the
//                  gantry's gaps by the rings on their chains (the sling's hardest run), past the stern
//   THE LAST RING  the last of three over the void, on their crane's arm: she holds him longest, and swings him onto
//                  the ledge of their wall. She lets go slowly, grey again (spent)
//   THE MURAL      on the ledge: the pearl lights in violet; the sonar; the flower next; the old voice (the owner's
//                  words, to come). Then up the wall, towards the Lost City: the Wreck's end
// Her arc through the Wreck: white, failing, sagging, blazing, spent.
// Failure costs ground, never life: a fall off the gantry goes back to its checkpoint.
LEVEL = WK;

// ── the hold (WK_HOLD, wreck.js): its floor and deckhead, the hoard (stepped: four tiers, each a jump up), the panel
// they cut. Under the keel: their gantry, its gaps, the rings on chains; past the stern their tower and its arm; the
// void; their wall and the ledge with the mural ──
const WK_PANEL = {x0: 2298, x1: 2352};                                              // the panel, in her bottom at the hold's west end
const WK_HOARD = [{x0: 2380, x1: 2562, y: 1096}, {x0: 2410, x1: 2562, y: 1070}, {x0: 2440, x1: 2562, y: 1044}, {x0: 2470, x1: 2534, y: 1022}];   // (its east face sheer, too high to jump: the block)
// the block (the owner's, 2026-12-14: "we need some block pushing in the hold, to further utilise the skills gained in
// the Coral level"): one of the makers' blocks (game/kit.js newBlock, drawn as theirs), part of the crew's loot, on the
// floor by the door. Pushed west to the hoard's face, it's the step up; its scrape stirs the sleepers (their eyes open)
const WK_HBLOCK = newBlock({x: 2630, y: 1100});
const WK_HFACE = 2562;                                                             // the hoard's east face: the block's place, against it
const WK_HPEARL = {x: 2502, y: 1016, s: 1.6};                                       // on the summit, in the crook of the captain's arm
const WK_HIN = {x: 2664};                                                          // where the door sets him down, inside
const WK_SC = {y: 1236, h: 8, spans: [[WK_HOLD.x0, 2640], [2750, 3000], [3200, 3430], [3560, 3790]]};   // the makers' gantry under her keel
const WK_TOWER = {x0: WK_STERN, x1: WK_STERN + 32, y: WK_KEEL, arm: 1098};       // their tower aft of her stern (its arm out east over the void)
const WK_LEDGE = {x0: 4100, x1: 4250, y: 1196};                                   // their wall's ledge: the mural
const WK_MWALL = {x0: WK_LEDGE.x1};                                               // their wall (solid east of here)
const WK_VOID = WK_SC.y + 56;                                                      // fallen this far: lost (back to the checkpoint)
const WK_KRINGS = [{x: 2695, y: 1168, from: 'keel'}, {x: 3048, y: 1168, from: 'keel'}, {x: 3152, y: 1168, from: 'keel'}, {x: 3495, y: 1168, from: 'keel'},
                   {x: 3848, y: 1168, from: 'arm'}, {x: 3952, y: 1164, from: 'arm'}];
const WK_LAST = {x: 4050, y: 1150, from: 'arm', last: true};                       // the last: she holds him longest
WK.anchors.push(...WK_KRINGS, WK_LAST);
const WK_HMURAL = {x: 4150, y: WK_LEDGE.y - 62, w: 74, h: 46};
const WK_UPDOOR = {x: 4232, y: WK_LEDGE.y};                                        // the way up: their door at the ledge's end

{ const S = kitSolid, K = WK_KEEL, H = WK_HOLD;
  S(H.x0, WK_TW.y, WK_HULL.x0 - H.x0, H.top - WK_TW.y, 'wood');                    // the hold's deckhead (the tween deck's floor)
  S(H.x1, H.top, WK_HULL.x0 - H.x1, K - H.top, 'bulk');                            // its east bulkhead (the door: a scene)
  S(H.x0, H.y, WK_PANEL.x0 - H.x0, K + 4 - H.y, 'hold'); S(WK_PANEL.x1, H.y, H.x1 - WK_PANEL.x1, K + 4 - H.y, 'hold');   // her bottom
  for(const T of WK_HOARD) S(T.x0, T.y, T.x1 - T.x0, H.y - T.y, 'hoard');
  WK.solids.push(WK_HBLOCK);
  S(WK_PANEL.x0, H.y, WK_PANEL.x1 - WK_PANEL.x0, K + 4 - H.y, 'hold'); WK_HOLD.panel = WK.solids[WK.solids.length - 1];
  for(const [a, b] of WK_SC.spans) S(a, WK_SC.y, b - a, WK_SC.h, 'gantry');
  S(WK_TOWER.x0, 0, WK_TOWER.x1 - WK_TOWER.x0, WK_TOWER.y, 'tower');              // (it closes the ship off from the void: no gliding off the poop)
  S(WK_LEDGE.x0, WK_LEDGE.y, WK_LEDGE.x1 - WK_LEDGE.x0, 14, 'stone');
  S(WK_MWALL.x0, 0, WK_W - WK_MWALL.x0, WK_H, 'stone'); }
WK.colliders = [...WK.solids, ...WK.plats];
// the panel: in her bottom, or cut out and gone
function wkPanel(on){ const p = WK_HOLD.panel, has = WK.colliders.includes(p); if(on && !has) WK.colliders.push(p); if(!on && has) WK.colliders = WK.colliders.filter(c => c !== p); }

// ── the checkpoints: the hold (the door sets it), under her keel, their gantry's middle ──
WK_CP.push({x: WK_HIN.x, y: WK_HOLD.y, name: 'the hold', at: 1e9, to: 0},
           {x: WK_HOLD.x0 + 20, y: WK_SC.y, name: 'under her keel', at: WK_HOLD.x0, to: 2640},
           {x: 3230, y: WK_SC.y, name: "the makers' gantry", at: 3200, to: 3430});
const WK_CP_HOLD = 9, WK_CP_KEEL = 10, WK_CP_GANTRY = 11;

// ── the octopuses of the hold: in holes round its walls and deckhead, asleep; the pearl's two guards on the summit;
// the captain under it. The chase's crew, crawling along her keel after him ──
const WK_HHOLES = [[2296, 900, 1], [2296, 1004, 1], [2676, 886, -1], [2676, 986, -1], [2340, 858, 1], [2420, 862, 1], [2590, 862, -1], [2660, 1060, -1],
                   [2330, 1060, 1], [2470, 954, 1], [2556, 944, -1]];
const WK_ATT = WK_HHOLES.map(([x, y, f], i) => newOcto({x, y, face: f, look: {hat: i % 4 === 1, scar: i % 3 === 2, ring: i % 5 === 3}}));
const WK_HG = [newOcto({x: WK_HPEARL.x - 20, y: WK_HPEARL.y + 2, face: 1, look: {hat: true}}), newOcto({x: WK_HPEARL.x + 22, y: WK_HPEARL.y + 3, face: -1, look: {scar: true, ring: true}})];
const WK_CAPT = {x: 2466, y: 1006, rise: 40};                                      // asleep across the summit's west side; woken, it rears up behind the hoard
const WK_DEF = {meet: 32, wake: 80, out: 6, reach: 16, back: 12, cutAt: 60, cut: 480, most: 4, far: 190};   // the waking (held); her defence; the cut
const WK_DOOR_T = {open: 40, black: 70, end: 110};
const WK_CHASE = {n: 8, v: 1.3, gap: 22, near: 44, reach: 14, cool: 56, back: 18, every: 16};   // (one more out of the hole every 16 frames)
const WK_LASTR = {in: 10, hang: 46, swing: 70, to: {x: WK_LEDGE.x0 + 26, y: WK_LEDGE.y}};
const WK_SPENT = 150;
const WK_ME = {reach: [16, 50], lit: 56, ping: 100, voice: [120, 330], hint: 180, drain: [40, 150], end: 345};   // the mural (the Deep Run's timings)
const WK_MURAL_END = {light: 3, before: 3, at: WK_ME.lit, hint: [4], hintAt: WK_ME.hint};
const WK_VOICE = null;                                                            // the old voice at the mural: the owner's words, to come
const WK_UP = {pan: 170, rise: 300, fin: 100};                       // up their wall: the camera's climb; the fade (WK_FIN) begins

// ── the state, as he left it at a checkpoint (called from wkHullReset) ──
function wkHoldReset(L){
  const out = L.cp >= WK_CP_KEEL;
  L.hold = {st: out ? 'gone' : 'asleep', t: 0, pearl: out, cut: out ? 1 : 0, panel: null, dk: 0, stir: 0};
  blocksReset([WK_HBLOCK]); if(out){ WK_HBLOCK.x = WK_HFACE - WK_HBLOCK.w; WK_HBLOCK.home = {x: WK_HBLOCK.x, y: WK_HBLOCK.y}; }
  wkPanel(!out);
  L.door = null; L.blaze = out ? {t: 99} : null; L.chase = null; L.lastR = null; L.spent = null; L.mural = null; L.muralDone = false; L.up = null; L.ping = 0; L.voice = null;
  for(const O of WK_ATT) octoReset(O);
  for(const O of WK_HG){ octoReset(O); O.mode = 'guard'; }
  WK_CAPT.wake = 0; WK_CAPT.arms = [null, null]; WK_CAPT.k = [0, 0];
  if(out) L.chase = wkChaseNew(L.cp >= WK_CP_GANTRY ? 3040 : WK_PANEL.x0 + 26, L.cp >= WK_CP_GANTRY ? WK_CHASE.n : 1);
}
const wkFeetOn = (y, x0, x1) => P.grnd && Math.abs(P.y + P.h - y) < 1.5 && P.x + 5 > x0 && P.x + 5 < x1;
const wkInHold = () => P.x + 5 > WK_HOLD.x0 && P.x + 5 < WK_HOLD.x1 && P.y + P.h <= WK_HOLD.y + 2 && P.y > WK_HOLD.top - 4;
const wkInVoid = () => P.x > WK_HOLD.x0 && P.y + P.h > WK_VOID;
const wkHoldHolds = L => !!L.door || (!!L.hold && (L.hold.st === 'taken' || L.hold.st === 'wake')) || !!L.mural || !!L.up || (!!L.reachOn && wkInVoid());
const wkLastHeld = () => !!P.sling && P.sling.a === WK_LAST;

// ── THE DOOR: the iris dilates; through it, into the dark; the hold ──
function wkDoorTick(L){
  const Q = L.door, t = ++Q.t; P.vx = 0;
  if(t === 1){ SND.sfx('creak', 0.5, kitPan(P.x), 0.7, 0.4); SND.sfx('grind', 0.5, kitPan(P.x), 0.5); }
  if(t === WK_DOOR_T.black){ L.cp = WK_CP_HOLD; wkSaved().cp = L.cp; saveProgress(); TL('ev', 'checkpoint', {i: L.cp});
    P.x = WK_HIN.x - 5; P.y = WK_HOLD.y - STAND_H; P.vy = 0; P.dir = -1; P.grnd = true; SPAWN = {x: P.x, y: P.y};
    camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55));
    L.card = {t0: L.t + 20, b: 'THE HOLD'}; SND.shanty(1, 1, 0.3); SND.sfx('stomp', 0.4, 0, 0.4); }
  if(t >= WK_DOOR_T.end) L.door = null;
}
const wkDoorDark = L => { const Q = L.door; if(!Q) return 0; const t = Q.t, T = WK_DOOR_T;
  return t < T.open ? 0 : t < T.black ? (t - T.open) / (T.black - T.open) : Math.max(0, 1 - (t - T.black) / (T.end - T.black)); };

// ── THE HOARD, THE WAKING, HER DEFENCE, THE CUT ──
function wkHoldTick(L){
  if(L.door) wkDoorTick(L);
  const Hd = L.hold; if(!Hd) return;
  if(Hd.st === 'taken'){ Hd.t++; P.vx = 0;
    if(Hd.t === 30){ Hd.st = 'wake'; Hd.t = 0; SND.sfx('grumble', 0.6, kitPan(WK_CAPT.x), 0.9); SND.sfx('gurgle', 0.5, kitPan(WK_CAPT.x), 0.7); } }
  else if(Hd.st === 'wake'){ Hd.t++; P.vx = 0;
    WK_CAPT.wake = Math.min(1, Hd.t / 50);
    WK_ATT.forEach((O, i) => { if(Hd.t === 8 + i * 5){ O.mode = 'peek'; O.t = 0; if(i % 3 === 0) SND.sfx('gurgle', 0.7 + i * 0.04, kitPan(O.x), 0.5); }
      if(O.mode === 'peek'){ O.t++; if(O.t > 10){ O.mode = 'flash'; O.t = 0; } } else if(O.mode === 'flash') O.t++; });
    for(const G of WK_HG){ if(Hd.t === 4){ G.mode = 'flash'; G.t = 0; } if(G.mode === 'flash') G.t++; }
    if(Hd.t === 30){ SND.sfx('grumble', 1.3, kitPan(WK_CAPT.x), 0.8); SND.sfx('grumble', 0.9, kitPan(WK_CAPT.x - 60), 0.7); SND.pirate(1); SND.shanty(2, 0, 1); }
    if(Hd.t >= WK_DEF.wake){ Hd.st = 'defend'; Hd.t = 0; L.blaze = {t: 0};                         // she blazes
      for(const O of [...WK_ATT, ...WK_HG]){ O.mode = 'watch'; O.t = 0; O.cool = 4 + Math.floor(Math.random() * 30); }
      JELLY.sag = false; JELLY.grey = false; JELLY.dim = 0; JELLY.sting = 0;
      SND.sfx('chime', 1.6, 0, 0.8, 0.8); SND.sfx('hum', 1.2, 0, 0.6); SND.sfx('sting', 0.8, 0, 0.9); TL('ev', 'her blaze', {}); } }
  if(Hd.st === 'defend' || Hd.st === 'open'){ Hd.t++;
    if(P.y + P.h <= WK_HOLD.y + 4) wkDefendTick(L);
    if(Hd.st === 'defend' && Hd.t >= WK_DEF.cutAt){                                                     // the makers' cutter, woken by her light
      if(Hd.t === WK_DEF.cutAt) SND.sfx('hum', 1.5, kitPan(WK_PANEL.x0), 0.7);
      Hd.cut = Math.min(1, Hd.cut + 1 / WK_DEF.cut);
      if(Hd.t % 6 === 0) SND.sfx('snap', 0.5 + Math.random() * 0.2, kitPan(WK_PANEL.x0), 0.3);
      if(Hd.cut >= 1){ Hd.st = 'open'; Hd.panel = {y: 0, vy: 0.5}; wkPanel(false); SND.sfx('grind', 0.7, kitPan(WK_PANEL.x0), 0.9); SND.sfx('stomp', 0.6, kitPan(WK_PANEL.x0), 0.8); TL('ev', 'the cut', {}); } }
    if(Hd.panel && Hd.panel.y < 400){ Hd.panel.vy = Math.min(8, Hd.panel.vy + 0.3); Hd.panel.y += Hd.panel.vy; }
    if(P.y > WK_KEEL){ Hd.st = 'gone'; for(const O of WK_ATT) if(O.tip) O.tip = null; } }
  if(L.cp >= WK_CP_HOLD && !L.door && (Hd.st === 'asleep' || Hd.st === 'taken' || Hd.st === 'wake')) Hd.dk++;   // (in the dark: her light failing)
  if(Hd.stir > 0) Hd.stir--;
  if(L.blaze){ L.blaze.t++; if(!L.lastR && !L.spent){ JELLY.bleach = 1; JELLY.sting = 0; } }
  if(L.chase) wkChaseTick(L);
  if(L.spent) wkSpentTick(L);
  if(L.mural) wkMuralTick(L);
  if(L.up) wkUpTick(L);
  if(L.ping > 0) L.ping++;
  if(L.voice) L.voice.t++;
}
// her defence: every arm that reaches for him she meets, with a lash; it jerks back into its hole and comes again.
// At most a few at once (so each sting reads); none further than its arm will go. He is never moved
function wkDefendTick(L){
  const all = [...WK_ATT, ...WK_HG], out = all.filter(O => O.mode === 'reach').length;
  for(const O of all){
    if(O.mode === 'watch'){ if(--O.cool > 0) continue;
      const d = Math.hypot(P.x + 5 - O.x, P.y + 10 - O.y);
      if(d > WK_DEF.far || out >= WK_DEF.most){ O.cool = 10; continue; }
      O.mode = 'reach'; O.t = 0; O.off = (Math.random() - 0.5) * 10; O.aim = wkMeet(O.x + O.face * 6, O.y + 3, O.off); O.tip = {x: O.x + O.face * 6, y: O.y + 3};
      if(Math.random() < 0.4) SND.sfx('flick', 0.6 + Math.random() * 0.3, kitPan(O.x), 0.4); }
    else if(O.mode === 'reach'){ O.t++; const u = ease(O.t / WK_DEF.reach), bx = O.x + O.face * 6, by = O.y + 3;
      const m = wkMeet(bx, by, O.off); O.aim.x += (m.x - O.aim.x) * 0.2; O.aim.y += (m.y - O.aim.y) * 0.2;   // (it follows him; she meets it out there)
      O.tip = {x: bx + (O.aim.x - bx) * u, y: by + (O.aim.y - by) * u};
      if(O.t >= WK_DEF.reach){ wkLash(O.tip.x, O.tip.y); O.mode = 'stung'; O.t = 0; O.from = {...O.tip}; } }
    else if(O.mode === 'stung'){ O.t++; const u = ease(O.t / WK_DEF.back), bx = O.x + O.face * 6, by = O.y + 3;
      if(O.from) O.tip = {x: O.from.x + (bx - O.from.x) * u, y: O.from.y + (by - O.from.y) * u};
      if(O.t >= WK_DEF.back){ O.tip = null; O.from = null; }
      if(O.t >= 34){ O.mode = 'watch'; O.cool = 10 + Math.floor(Math.random() * 50); } } }
  // the captain's two great arms, from behind the hoard, in turn
  for(let i = 0; i < 2; i++){ const C = WK_CAPT, sx = C.x - 8 + (i ? 4 : -4), sy = C.y - C.rise + 2;
    if(!C.arms[i]){ if(L.hold.t > 20 + i * 70 && (L.hold.t + i * 50) % 120 === 0) C.arms[i] = {t: 0, x: sx, y: sy}; continue; }
    const A = C.arms[i]; A.t++;
    if(A.t <= 24){ const u = ease(A.t / 24), m = wkMeet(sx, sy, 0); A.x = sx + (m.x - sx) * u; A.y = sy + (m.y - sy) * u; if(A.t === 24){ wkLash(A.x, A.y, true); A.from = {x: A.x, y: A.y}; } }
    else { const u = ease((A.t - 24) / 18); A.x = A.from.x + (sx - A.from.x) * u; A.y = A.from.y + (sy - A.from.y) * u; if(A.t >= 42) C.arms[i] = null; } }
}
// where she meets an arm (the owner's: "no visual clue that it's Jelly protecting him"): out in the air between it and
// her, about thirty pixels off (nearer if it's closer), so her lash is seen leaving his back and crossing to it
function wkMeet(fx, fy, off){ const F = stingFrom(), dx = fx - F.x, dy = fy - F.y, d = Math.hypot(dx, dy) || 1, r = Math.min(WK_DEF.meet, d * 0.6);
  return {x: F.x + dx / d * r - dy / d * off, y: F.y + dy / d * r + dx / d * off}; }
// her lash, at an arm's tip: no cost (she's blazing), no shove
function wkLash(x, y, big){
  JELLY.thrill = Math.max(JELLY.thrill || 0, big ? 22 : 14);            // her flinch: a shiver, bright, on his back (the owner's: "some visual to show she's trying")
  STING.lashes.push({x, y, t: 0, fx: 0, fy: 0, seed: (STING.n++) * 7 + 3});
  SND.sfx('sting', big ? 0.8 : 1 + Math.random() * 0.2, kitPan(x), big ? 1 : 0.7); SND.sfx('snap', 0.7, kitPan(x), 0.4);
  if(Math.random() < 0.5) SND.sfx('grumble', 1.1 + Math.random() * 0.4, kitPan(x), 0.4);
  for(let k = 0; k < (big ? 14 : 8); k++) burst(x, y, k & 1 ? '#ffffff' : '#c8fff6', 1);
}

// ── THE KEEL: the crew pouring out of the hole after him, crawling along her keel overhead; the front one reaching
// down when it's close (she stings it off). They never pass him, and stop at her stern ──
function wkChaseNew(x, n = 1){ return {x, t: 0, cool: 30, arm: null, n}; }
function wkChaseTick(L){
  const C = L.chase; C.t++;
  const hole = (WK_PANEL.x0 + WK_PANEL.x1) / 2, want = Math.max(hole, Math.min(P.x + 5 - 16, WK_STERN - 16));
  if(!C.arm) C.x += Math.max(-WK_CHASE.v, Math.min(WK_CHASE.v, want - C.x));
  if(C.t % WK_CHASE.every === 0 && C.n < WK_CHASE.n) C.n++;
  if(C.t % 40 === 0) SND.sfx('gurgle', 0.6 + Math.random() * 0.2, kitPan(C.x), 0.35 * kitNear(C.x));
  if(C.cool > 0) C.cool--;
  const under = P.y > WK_KEEL && P.x + 5 < WK_STERN + 10;
  if(!C.arm && C.cool <= 0 && under && Math.abs(P.x + 5 - C.x) < WK_CHASE.near){ C.arm = {t: 0, x: C.x, y: WK_KEEL + 10}; SND.sfx('flick', 0.7, kitPan(C.x), 0.5); }
  const A = C.arm;
  if(A){ A.t++; const sx = C.x, sy = WK_KEEL + 10;
    if(A.t <= WK_CHASE.reach){ const u = ease(A.t / WK_CHASE.reach); A.x = sx + (P.x + 5 - sx) * u; A.y = sy + (P.y + 6 - sy) * u;
      if(A.t === WK_CHASE.reach){ wkLash(A.x, A.y); A.from = {x: A.x, y: A.y}; } }
    else { const u = ease((A.t - WK_CHASE.reach) / WK_CHASE.back); A.x = A.from.x + (sx - A.from.x) * u; A.y = A.from.y + (sy - A.from.y) * u;
      if(A.t >= WK_CHASE.reach + WK_CHASE.back){ C.arm = null; C.cool = WK_CHASE.cool; C.x -= 14; } } }
}
// where each of the crew hangs (the front first), pouring out of the hole one by one
const wkChasers = C => { const out = [], hole = (WK_PANEL.x0 + WK_PANEL.x1) / 2; for(let i = 0; i < C.n; i++) out.push(Math.max(hole - 8 + (i % 3) * 8, C.x - i * WK_CHASE.gap)); return out; };   // (still at the hole: crowding out of it)

// ── THE LAST RING: she holds him longest; drawn in under it, he hangs a moment, and she swings him over onto the
// ledge. Then she lets go of the ring, slowly, and her white goes (spent) ──
WK_LAST.hold = S => {
  const h = slingPt(), A = WK_LAST, T = WK_LASTR;
  let tx, ty;
  if(S.t <= T.in){ const u = ease(S.t / T.in); tx = S.x0 + (A.x - 4 - S.x0) * u; ty = S.y0 + (A.y + SLING.inY - S.y0) * u; }
  else if(S.t <= T.in + T.hang){ const k = S.t - T.in; tx = A.x - 4 + Math.sin(k * 0.12) * 3; ty = A.y + SLING.inY + Math.sin(k * 0.24) * 0.6;
    if(k === 1) SND.sfx('creak', 0.6, kitPan(A.x), 0.6); }
  else { const u = ease((S.t - T.in - T.hang) / T.swing), x0 = A.x - 4, y0 = A.y + SLING.inY, x1 = T.to.x + 5, y1 = T.to.y - P.h + 4;
    tx = x0 + (x1 - x0) * u; ty = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 26;
    if(S.t === T.in + T.hang + 1) SND.sfx('chime', 1.4, kitPan(A.x), 0.5, 0.8); }
  P.vx = tx - h.x; P.vy = ty - h.y; P.dir = 1;
  if(S.t >= T.in + T.hang + T.swing){ P.sling = null; P.fling = 0; P.vx = 0; P.vy = 0.5; SLG.last = A; SLG.lastT = frame; P.leaveB = P.y + P.h; P.apexY = P.y;
    if(!LEVEL.reachOn && !LEVEL.spent){ LEVEL.spent = {t: 0}; LEVEL.lastR = true; } }
};
function wkSpentTick(L){
  const Q = L.spent, t = ++Q.t;
  if(t === 1){ SND.sfx('chute', 0.6, kitPan(P.x), 0.4); SND.shanty(1, 1, 0); SND.pirate(0.4); }
  JELLY.bleach = 1 + Math.min(1, t / WK_SPENT);
  if(t === WK_SPENT){ JELLY.grey = true; JELLY.sag = true; L.blaze = null; SND.sfx('hum', 0.5, 0, 0.35, 0.6); }
}

// ── THE MURAL: the pearl in; the sonar; the flower next ──
const wkAtMural = () => wkFeetOn(WK_LEDGE.y, WK_HMURAL.x + 24, WK_HMURAL.x + WK_HMURAL.w);
function wkMuralTick(L){
  const E = L.mural, t = ++E.t, T = WK_ME; P.vx = 0;
  if(t === 1) WK_MURAL_END.had = muralFound(3);
  if(t === T.reach[1]) SND.sfx('hum', 1, kitPan(WK_HMURAL.x), 0.7);
  muralEndSound(t, WK_MURAL_END, kitPan(WK_HMURAL.x));
  if(t === T.lit){ muralFind(3); L.hold.pearl = false; }                                  // the pearl: found (kept); out of his pack, into the mural
  if(t === T.ping){ L.ping = 1; SND.sfx('ping'); }
  if(t === T.voice[0] && WK_VOICE) L.voice = {t: 0};
  if(t >= T.end){ L.mural = null; L.muralDone = true; L.ping = 0; L.up = {t: 0, cy: camY}; }
}
// UP THE WALL: their door at the ledge's end opens; the camera goes up their wall, towards the city; the end
function wkUpTick(L){
  const Q = L.up, t = ++Q.t; P.vx = 0;
  if(t === 1){ SND.sfx('grind', 0.8, kitPan(WK_UPDOOR.x), 0.6); SND.sfx('chime', 0.9, kitPan(WK_UPDOOR.x), 0.4, 0.8); }
  camY = Math.max(0, Q.cy - WK_UP.rise * ease(t / WK_UP.pan));
  if(t === WK_UP.fin && !L.fin) L.fin = {t: 0};
}

// ── each frame (from PLAY_WK.update): the door, the pearl, the drop through the hole, the void, the mural ──
function wkHoldUpdate(L){
  const Hd = L.hold; if(!Hd || L.reachOn) return;
  if(Hd.st === 'asleep' && L.cp >= WK_CP_HOLD && wkFeetOn(WK_HOARD[3].y, WK_HPEARL.x - 12, WK_HPEARL.x + 12)){
    Hd.st = 'taken'; Hd.t = 0; Hd.pearl = true; P.vx = 0; P.runT = 0; for(const G of WK_HG) G.tip = null; SND.grey(true);   // the grey theme (the owner's: 'once the pearl is collected ... Jelly drawing her last breath'), to the end
    SND.sfx('glint', 1, kitPan(WK_HPEARL.x), 0.8); SND.sfx('chime', 1.1, kitPan(WK_HPEARL.x), 0.6); TL('ev', 'the pearl', {}); }
  if(L.cp === WK_CP_HOLD && !L.door && Hd.st !== 'gone')                     // the block: pushed (the kit's), lost against the door's wall: home again
    updateBlocks([WK_HBLOCK], {lost: b => b.x + b.w > WK_HOLD.x1 - 6, onPush: b => { if(Hd.st === 'asleep' && frame % 50 === 0){ Hd.stir = 70; SND.sfx('gurgle', 0.6 + Math.random() * 0.2, kitPan(b.x), 0.35); } }});
  if(L.cp >= WK_CP_HOLD && !L.chase && P.y > WK_KEEL && P.x + 5 < WK_STERN){ L.chase = wkChaseNew(WK_PANEL.x0 + 26); SND.sfx('grumble', 1, kitPan(WK_PANEL.x0), 0.8); }
  if(!L.caught && wkInVoid() && !P.sling){ L.caught = {t: 14}; SND.sfx('drop'); }
  if(L.spent && !L.mural && !L.muralDone && wkAtMural()){ L.mural = {t: 0}; P.vx = 0; P.runT = 0; }
  if(L.cp >= WK_CP_HOLD) SND.shanty(Hd.st === 'asleep' ? 1 : 2, Hd.st === 'asleep' ? 1 : 0, Hd.st === 'asleep' ? 0.3 : L.spent ? 0.2 : 1);
}


// ── the reach checker: the Hold's ground (appended: wreck-hull.js). The door is a scene: its states start inside.
// With the panel in, the hoard and the hold's floor, nothing under her; cut, out and east to the ledge, no way back ──
{ const R = WK.reach, prep = R.prepare;
  R.prepare = L => { prep(L); L.door = null; L.mural = null; L.up = null; L.spent = null; L.chase = null; if(L.hold){ L.hold.st = 'asleep'; } wkPanel(true); blocksReset([WK_HBLOCK]); };
  const panel = (on, face) => L => { wkShSet(true, true)(L); L.reachJib = 'both'; wkJibPlace(L); L.reachLid = true; L.yoke = {k: 1}; wkYokePlace(L); wkPanel(on);
    if(face) WK_HBLOCK.x = WK_HFACE - WK_HBLOCK.w; };   // (the block: where it lies, or pushed against the hoard's face)
  R.goals.push({name: "the hold's floor", x0: 2620, x1: WK_HOLD.x1, y: WK_HOLD.y},
               {name: "the hoard's top", x0: WK_HOARD[3].x0, x1: WK_HOARD[3].x1, y: WK_HOARD[3].y},
               {name: 'by the panel', x0: WK_HOLD.x0, x1: WK_HOARD[0].x0, y: WK_HOLD.y},
               {name: 'under her keel', x0: WK_HOLD.x0, x1: 2640, y: WK_SC.y},
               {name: "the makers' gantry", x0: 3200, x1: 3430, y: WK_SC.y},
               {name: 'the last span', x0: 3560, x1: 3790, y: WK_SC.y},
               {name: "the mural's ledge", x0: WK_LEDGE.x0, x1: WK_LEDGE.x1, y: WK_LEDGE.y});   // (last: the way on)
  const H0 = {x: WK_HIN.x, y: WK_HOLD.y};
  for(const st of R.states) for(const g of ["the hold's floor", "the hoard's top", 'under her keel', "the mural's ledge"]) if(!(g in (st.expect || {}))) (st.expect = st.expect || {})[g] = false;   // (the ship above and the Hull: none of it)
  R.states.find(s => s.name.startsWith('from the crew deck')).traps = "the hold's door";   // (the Hull, judged against its own end)
  R.states.push(
    {name: 'the Hold: in by its door, the block where it lies (the hoard too high)', set: panel(true), start: H0,
     expect: {"the hold's floor": true, "the hoard's top": false, 'by the panel': false, 'under her keel': false, "the mural's ledge": false, "the hold's door": false}},
    {name: "the block pushed against the hoard's face: up it, over it", set: panel(true, true), start: H0,
     expect: {"the hold's floor": true, "the hoard's top": true, 'by the panel': true, 'under her keel': false, "the mural's ledge": false, "the hold's door": false}},
    {name: 'the panel cut: out under her keel, east to the ledge', set: panel(false, true), start: H0, traps: "the mural's ledge",
     expect: {"the hoard's top": true, 'under her keel': true, "the makers' gantry": true, 'the last span': true, "the mural's ledge": true, "the hold's door": false}},
    {name: 'from under her keel: no way back up', set: panel(false, true), start: {x: WK_HOLD.x0 + 20, y: WK_SC.y},
     expect: {"the hold's floor": false, "the hoard's top": false, "the makers' gantry": true, "the mural's ledge": true}});
  R.spotStates = [R.states.find(s => s.name.startsWith('the block pushed'))];   // (its top, against the face: new ground)
}

// ═══ HOW IT LOOKS ═══
// ── painted once (from wkPaint, after the Hull): the hold's inside (her flesh, ribbed, the holes the crew sleep in),
// the main mast's root coming down through the deckhead into the hoard, the hoard (their loot: blue-brass plate,
// pale shell and bone, pink sucker-pearls, chests), her bottom and the panel's faint outline; under her keel, the
// makers' gantry and the chains of its rings; past her stern, their tower and its arm, their wall, its ledge, the
// mural's frame and the door up ──
function wkPaintHold(g){
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, S = MAKERS_PALE, D = MAKERS_DARK, H = WK_HOLD, K = WK_KEEL;
  // the room: her flesh, great ribs arching up to the deckhead, veins; dim glands
  R(H.x0, H.top, H.x1 - H.x0, H.y - H.top, WK_S.flesh);
  for(let x = H.x0 + 4; x < H.x1; x += 58){ g.strokeStyle = WK_S.fleshL; g.lineWidth = 6; g.beginPath(); g.moveTo(x, H.y); g.quadraticCurveTo(x + 29, H.top - 30, x + 58, H.y); g.stroke();
    g.strokeStyle = '#5a2a66'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 3, H.y); g.quadraticCurveTo(x + 29, H.top - 26, x + 55, H.y); g.stroke();
    if(hash2(x, 1201) > 0.5) WK_EMIT.push([x + 29, H.top + 16, 0, 0, 'gland']); }
  for(let k = 0; k < 40; k++){ const x = H.x0 + hash2(k, 1203) * (H.x1 - H.x0), y = H.top + hash2(k, 1204) * (H.y - H.top - 40);
    g.strokeStyle = '#2e1038'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + 10, x + 3 + hash2(k, 1205) * 10, y + 22); g.stroke(); }
  for(const [x, y, f] of WK_HHOLES) wkSuckerPort(g, x - f * 2, y, 6);                                                  // the holes they sleep in
  // the deckhead and the bulkheads either end
  R(H.x0, WK_TW.y, H.x1 - H.x0, H.top - WK_TW.y, WK_S.plateD); R(H.x0, H.top - 1, H.x1 - H.x0, 1, WK_S.ink);
  R(H.x1, H.top, 10, K - H.top, '#2e1238'); for(let y = H.top + 4; y < H.y; y += 5) R(H.x1 + 2, y, 6, 1, WK_S.fleshL);
  R(H.x0 - 6, H.top, 6, H.y - H.top, '#2e1238');
  // the door, inside: its iris, shut behind him (the pearl's light no longer at its seams)
  { const cx = H.x1 - 22, cy = H.y - 22, r = 21; g.fillStyle = WK_S.ink; g.beginPath(); g.arc(cx, cy, r + 2, 0, 6.3); g.fill();
    for(let k = 0; k < 8; k++){ const a0 = k / 8 * Math.PI * 2; g.fillStyle = k & 1 ? WK_S.plate : WK_S.plateD; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a0, a0 + Math.PI / 4 + 0.05); g.fill(); }
    for(let a = 0; a < 6.28; a += 0.3) wkSucker(g, cx + Math.cos(a) * (r + 1), cy + Math.sin(a) * (r + 1), 1.3); }
  // the main mast's root: down through the deckhead, curling into the hoard's summit
  wkTent(g, wkBez([2632, H.top - 2], [2640, 920], [2560, 960], [WK_HPEARL.x + 10, WK_HOARD[3].y + 4]), 12, 7, {band: 10, suck: 9, side: -1});
  // the hoard: tier on tier of their loot, its top lines level (he walks them)
  const loot = (x0, x1, top, bot, seed) => {
    for(let y = top; y < bot; y++) for(let x = x0; x < x1; x++){ const n = wkN(x * 0.21, y * 0.27), h = hash2(x * 3 + seed, y);
      R(x, y, 1, 1, y === top ? WK_S.brassL : n > 0.62 ? WK_S.brass : n > 0.4 ? WK_S.brassD : h < 0.5 ? '#14183a' : '#1a1030'); }
    for(let k = 0; k < (x1 - x0) * (bot - top) / 60; k++){ const x = x0 + 2 + hash2(k, seed) * (x1 - x0 - 4), y = top + 2 + hash2(k, seed + 1) * (bot - top - 4), kind = hash2(k, seed + 2);
      if(kind < 0.3){ R(x - 2, y, 4, 2, WK_S.brassL); R(x - 2, y + 1, 4, 1, WK_S.brass); }                               // a coin, edge on
      else if(kind < 0.45){ R(x, y, 2, 2, '#e8dcf0'); R(x, y, 1, 1, '#ffffff'); }                                        // a pale pearl (not the pearl: white)
      else if(kind < 0.6){ R(x - 1, y, 3, 2, WK_S.suck); R(x - 1, y, 1, 1, WK_S.suckL); }                               // a sucker-pearl, pink
      else if(kind < 0.7){ R(x - 3, y - 1, 7, 4, WK_S.plateD); R(x - 3, y - 1, 7, 1, WK_S.plateL); R(x, y, 1, 2, WK_S.brassL); }   // a little chest
      else if(kind < 0.78){ g.strokeStyle = '#c8c0d0'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 3, y + 2); g.lineTo(x + 3, y - 1); g.stroke(); }   // a bone
      else if(kind < 0.84){ g.fillStyle = WK_S.brassL; g.beginPath(); g.arc(x, y, 2.5, Math.PI, 0); g.fill(); } } };            // a bell's lip
  for(let i = 0; i < WK_HOARD.length; i++){ const T = WK_HOARD[i], bot = i ? WK_HOARD[i - 1].y : H.y; loot(T.x0, T.x1, T.y, H.y, 1210 + i * 7);
    for(let x = T.x0; x < T.x1; x += 2) if(hash2(x, 1220 + i) < 0.3) R(x, T.y - 1, 2, 1, WK_S.brassL); }                   // (coins on its lip)
  // spilled at the hoard's feet: coins, a bell, a sword (their pirate kind: a hook)
  { const y = H.y;
    for(let k = 0; k < 9; k++) R(2618 + hash2(k, 1231) * 34, y - 1 - (k & 1), 2, 1, WK_S.brassL);
    g.fillStyle = WK_S.brassD; g.beginPath(); g.arc(2364, y - 6, 6, Math.PI, 0); g.fill(); R(2358, y - 6, 12, 6, WK_S.brass); R(2363, y - 1, 2, 1, WK_S.ink);
    g.strokeStyle = '#a8b4e8'; g.lineWidth = 1; g.beginPath(); g.moveTo(2600, y - 14); g.lineTo(2614, y - 1); g.stroke(); g.beginPath(); g.arc(2598, y - 16, 3, 0.5, 3.6); g.stroke(); }
  // her bottom, the floor of the hold: plated; the panel's line, faint (their marks, made before: the cutter's job)
  R(H.x0, H.y, H.x1 - H.x0, 10, WK_S.plateD); R(H.x0, H.y, H.x1 - H.x0, 1, WK_S.plateH); R(H.x0, H.y + 1, H.x1 - H.x0, 2, WK_S.plateL); R(H.x0, H.y + 9, H.x1 - H.x0, 1, WK_S.ink);
  for(let x = H.x0 + 4; x < H.x1 - 2; x += 7) wkSucker(g, x, H.y + 5, 1.1);
  R(H.x0, H.y + 10, H.x1 - H.x0, K - H.y - 10, '#12061a');
  for(let x = H.x0; x < H.x1; x++){ R(x, K, 1, 3, WK_S.ink); R(x, K - 1, 1, 1, WK_S.plateD); }
  for(const x of [WK_PANEL.x0, WK_PANEL.x1 - 1]) for(let y = H.y; y < K + 4; y += 3) R(x, y, 1, 1, D.edge);
  for(let x = WK_PANEL.x0; x < WK_PANEL.x1; x += 3){ R(x, H.y, 1, 1, D.edge); R(x, K + 3, 1, 1, D.edge); }
  wkEmblem(g, (WK_PANEL.x0 + WK_PANEL.x1) / 2, H.y + 16, 0.5);                                                                  // (her mark on it: the octopuses')

  // ═══ UNDER HER KEEL: the makers' gantry, slung from their cradle; the chains of their rings ═══
  { const gr = g.createLinearGradient(0, K, 0, WK_H); gr.addColorStop(0, 'rgba(14,10,30,0.85)'); gr.addColorStop(1, 'rgba(4,4,12,0.85)'); g.fillStyle = gr;   // the dark under her: the yard's pit (see-through enough
    g.fillRect(H.x0, K + 4, WK_STERN + 20 - H.x0, WK_H - K - 4);                                                               //  that what's in front keeps its rim)
    for(let x = H.x0 + 60; x < WK_STERN; x += 170){ g.fillStyle = 'rgba(30,26,44,0.85)'; g.fillRect(x, K + 4, 40, WK_H - K - 4); g.fillStyle = 'rgba(54,50,70,0.85)'; g.fillRect(x, K + 4, 1, WK_H - K - 4); } }   // the next row of their cradles, behind
  wkMakersWall(g, 2190, K + 4, H.x0, WK_H, 41); R(H.x0 - 2, K + 4, 2, WK_H - K - 4, S.lit);                                  // their cradle's block, where the gantry starts
  for(const [a, b] of WK_SC.spans){ wkMakersBeam(g, a, WK_SC.y, b - a, WK_SC.h, {collar: 30, thread: true});
    for(const x of [a + 6, b - 10]) wkMakersBeam(g, x, WK_SC.y + WK_SC.h, 4, WK_H - WK_SC.y - WK_SC.h);                 // its legs, down into the dark
    for(let x = a + 4; x < b - 2; x += 20){ R(x, WK_SC.y - 10, 1, 10, S.shade); R(x - 1, WK_SC.y - 11, 3, 1, S.lit); }    // its rail posts
    R(a + 2, WK_SC.y - 7, b - a - 4, 1, S.shade); }
  for(const A of WK_KRINGS.slice(0, 4)){ const pend = []; for(let y = K + 4; y <= A.y - 4; y++) pend.push([A.x + 0.5, y]); wkTent(g, pend, 0.8, 0.8); wkRing(g, A.x, A.y);
    wkMakersBeam(g, A.x - 4, K + 2, 9, 3); }                                                                                 // (their clamp on her keel)
  // ═══ PAST HER STERN: their tower, its arm out over the void, the last rings on its chains ═══
  { const T = WK_TOWER; wkMakersBeam(g, T.x0, 0, T.x1 - T.x0, T.y, {collar: 44, thread: true});
    for(let y = 120; y < T.y; y += 160){ wkMakersBeam(g, T.x0 - 18, y, 18, 6); g.strokeStyle = S.shade; g.lineWidth = 2; g.beginPath(); g.moveTo(T.x0 - 18, y + 6); g.lineTo(T.x0 - 2, y + 30); g.stroke(); }   // its clamps on her stern
    wkMakersBeam(g, T.x0, T.arm, WK_LAST.x + 30 - T.x0, 7, {collar: 36, thread: true});
    g.strokeStyle = S.shade; g.lineWidth = 2; g.beginPath(); g.moveTo(T.x1, T.arm + 40); g.lineTo(T.x1 + 60, T.arm + 7); g.stroke();
    for(const A of [WK_KRINGS[4], WK_KRINGS[5], WK_LAST]){ const pend = []; for(let y = T.arm + 7; y <= A.y - 4; y++) pend.push([A.x + 0.5, y]); wkTent(g, pend, 0.8, 0.8); wkRing(g, A.x, A.y); } }
  // ═══ THEIR WALL: terraces, windows; the ledge; the mural's frame; the door up ═══
  wkMakersWall(g, WK_LEDGE.x0 - 20, 760, WK_MWALL.x0, WK_LEDGE.y, 31);                                                       // its face behind the ledge (set back)
  wkMakersWall(g, WK_MWALL.x0, 0, WK_W, WK_H, 33); R(WK_MWALL.x0, 0, 2, WK_H, S.lit);
  for(const [x, y] of [[4130, 1040], [4196, 980], [4120, 900], [4210, 840], [4150, 790]]){ R(x - 5, y - 8, 10, 16, '#040a0e'); g.fillStyle = '#040a0e'; g.beginPath(); g.arc(x, y - 8, 5, Math.PI, 0); g.fill();   // their windows, lit: the city's
    wkMakersBeam(g, x - 7, y + 8, 14, 2); WK_EMIT.push([x, y, 0, 0, 'lamp']); }
  for(let y = 140; y < WK_LEDGE.y - 40; y += 116){ wkMakersBeam(g, WK_MWALL.x0 - 30, y, 30, 8, {thread: true}); }             // its terraces' lips, stepping up
  wkMakersBeam(g, WK_LEDGE.x0, WK_LEDGE.y, WK_LEDGE.x1 - WK_LEDGE.x0, 14, {collar: 30, thread: true});
  wkMakersBeam(g, WK_LEDGE.x0 + 14, WK_LEDGE.y + 14, 8, 60); g.strokeStyle = S.shade; g.lineWidth = 3; g.beginPath(); g.moveTo(WK_LEDGE.x0 + 22, WK_LEDGE.y + 70); g.lineTo(WK_MWALL.x0, WK_LEDGE.y + 110); g.stroke();
  { const M = WK_HMURAL, n = WK_EMIT.length;                                                                                  // (none of their threads across the mural)
    for(let i = n - 1; i >= 0; i--){ const [x, y, w, h] = WK_EMIT[i]; if(x + w >= M.x - 10 && x <= M.x + M.w + 10 && y + h >= M.y - 10 && y <= M.y + M.h + 10) WK_EMIT.splice(i, 1); }
    wkMakersBeam(g, M.x - 8, M.y - 8, M.w + 16, 6); wkMakersBeam(g, M.x - 8, M.y + M.h + 2, M.w + 16, 6); wkMakersBeam(g, M.x - 8, M.y - 2, 6, M.h + 4); wkMakersBeam(g, M.x + M.w + 2, M.y - 2, 6, M.h + 4);
    R(M.x - 2, M.y - 2, M.w + 4, M.h + 4, '#3a3634'); const keep = ctx; ctx = g; drawMakersPlaque(M.x + M.w / 2, M.y - 18, 0.4, true); ctx = keep; WK_EMIT.push([M.x + M.w / 2, M.y - 15, 0, 0, 'glyph']); }
  { const x = WK_UPDOOR.x, y = WK_UPDOOR.y; R(x - 9, y - 30, 18, 30, D.inner); g.fillStyle = D.inner; g.beginPath(); g.arc(x, y - 30, 9, Math.PI, 0); g.fill();
    wkMakersBeam(g, x - 12, y - 30, 3, 30); wkMakersBeam(g, x + 9, y - 30, 3, 30); WK_EMIT.push([x, y - 38, 0, 0, 'glyph']); }
}

// ── what moves ──
// the hold's octopuses, the captain, the guards, the pearl on the hoard (world pass); the panel falling; the crew on
// her keel and their reaching arm
function drawWKHoldWorld(L){
  const Hd = L.hold; if(!Hd) return;
  const inView = (x0, x1, y0, y1) => x1 > camX - 40 && x0 < camX + VW + 40 && y1 > camY - 40 && y0 < camY + VH + 40;
  if(inView(WK_HOLD.x0, WK_HOLD.x1, WK_HOLD.top, WK_KEEL)){
    drawWKCaptain(L);
    drawMakersBlock(WK_HBLOCK, wkBlockLit(L));
    for(const O of WK_ATT){ if(Hd.st === 'asleep' || Hd.st === 'taken'){
        if(Hd.stir > 0 && hash2(O.x, O.y) < 0.7){ const lx = Math.sign(P.x + 5 - O.x); for(const e of [1, 3]){ ctx.fillStyle = OCTO_COL.eye; ctx.fillRect(O.x + O.face * e - 1, O.y - 1, 2, 2); ctx.fillStyle = OCTO_COL.pup; ctx.fillRect(O.x + O.face * e - (lx < 0 ? 1 : 0), O.y, 1, 1); } continue; }   // stirred: eyes open, on him
        if((frame + O.x) % 260 > 10){ plot(O.x + O.face, O.y, '#7a2a5c'); plot(O.x + O.face * 3, O.y, '#7a2a5c'); } continue; }   // their eyes in their holes, shut, now and then opening
      ctx.fillStyle = '#05030a'; ctx.beginPath(); ctx.ellipse(O.x - O.face * 2, O.y, 5, 7, 0, 0, 7); ctx.fill(); drawOcto(O); }
    WK_HG.forEach((G, i) => { if(Hd.st === 'asleep'){ const s = i ? -1 : 1, w = Math.sin(frame * 0.03 + i * 2); G.tip = {x: Math.round(WK_HPEARL.x - s * (4 - w)), y: Math.round(WK_HPEARL.y + 4 + w)}; }
      drawOcto(G); if(Hd.st === 'asleep') for(const s of [-1, 1]) line(G.x + G.face * 6 + s * 3 + G.face - 1, G.y, G.x + G.face * 6 + s * 3 + G.face + 1, G.y, OCTO_COL.ink); });   // (asleep: its eyes shut)
    if(Hd.panel){ const y = WK_HOLD.y + Hd.panel.y, w = WK_PANEL.x1 - WK_PANEL.x0; ctx.fillStyle = WK_S.plateD; ctx.fillRect(WK_PANEL.x0, y, w, 24); ctx.fillStyle = WK_S.plateL; ctx.fillRect(WK_PANEL.x0, y, w, 2); ctx.fillStyle = '#12061a'; ctx.fillRect(WK_PANEL.x0, y + 10, w, 14); }
    else if(Hd.st === 'gone' || Hd.st === 'open'){} }
  if(Hd.cut >= 1){ ctx.fillStyle = '#06030a'; ctx.fillRect(WK_PANEL.x0, WK_HOLD.y, WK_PANEL.x1 - WK_PANEL.x0, WK_KEEL + 4 - WK_HOLD.y); }   // the hole
  const C = L.chase; if(C){ const xs = wkChasers(C); xs.forEach((x, i) => drawWKHanger(x, i, i === 0 && C.arm));
    if(C.arm){ const O = {x: C.x, y: WK_KEEL + 6, face: 1, mode: 'reach', t: 99, tip: {x: Math.round(C.arm.x), y: Math.round(C.arm.y)}}; drawOctoArm(O, Math.round(C.x), WK_KEEL + 8); } }
}
// a crewman hanging from her keel, upside down (the crew's own body, octopus.js drawOctoBody, turned over): its arms
// up, holding on and crawling along her; its eyes on him; the front one's tell, a white band
function drawWKHanger(x, i, reaching){
  const bx = Math.round(x), by = WK_KEEL + 11 + Math.round(Math.sin(frame * 0.1 + i) * 1.5);
  ctx.save(); ctx.translate(0, by * 2 + 1); ctx.scale(1, -1);                                    // (turned over about by)
  drawOctoBody(bx, by, P.x + 5 > bx ? 1 : -1, WK_HANG_LOOK[i % WK_HANG_LOOK.length], {walk: frame * 0.3 + i * 1.7, ground: by + 7, lx: P.x + 5});
  ctx.restore();
  if(i === 0 && reaching){ ctx.fillStyle = '#ffe4f2'; ctx.fillRect(bx - 5, by + 3, 11, 1); ctx.fillRect(bx - 3, by - 2, 7, 1); }
}
const WK_HANG_LOOK = [{hat: true}, {}, {scar: true}, {ring: true}, {}, {hat: true, scar: true}, {}, {ring: true}];
// the captain: the crew's own body (drawOctoBody), its hat, its scar and its pearl earring; asleep across the summit
// behind the pearl, its eyes shut, a slow bubble; woken, it rises behind the hoard and its two arms reach for him
function drawWKCaptain(L){
  const C = WK_CAPT, wk = ease(C.wake || 0), bx = Math.round(C.x - 8 * wk), by = Math.round(C.y - C.rise * wk + (wk ? Math.sin(frame * 0.07) * 1.5 : 0));
  const f = P.x + 5 > bx ? 1 : -1, bub = wk < 0.3 ? Math.max(0, (frame % 200) - 150) : 0;
  drawOctoBody(bx, by, f, {hat: true, scar: true, ring: true}, {shut: wk < 0.3, lx: P.x + 5, bub, ground: wk < 0.3 ? WK_HOARD[3].y : undefined});
  for(let i = 0; i < 2; i++){ const A = C.arms && C.arms[i]; if(!A) continue;
    const O = {x: bx + (i ? 4 : -4), y: by - 2, face: i ? 1 : -1, mode: 'reach', t: 99, tip: {x: Math.round(A.x), y: Math.round(A.y)}};
    drawOctoArm(O, bx, by); }
}
// in front of him: the pearl in his pack (a violet glint at his back, under her)
function drawWKHoldFront(L){
  const Hd = L.hold; if(!Hd || !Hd.pearl || L.cp < WK_CP_HOLD) return;
  if(Hd.st === 'taken'){ const u = ease(Hd.t / 30), x = WK_HPEARL.x + (P.x + 5 - WK_HPEARL.x) * u, y = WK_HPEARL.y + (P.y + 12 - WK_HPEARL.y) * u - Math.sin(u * Math.PI) * 14;
    drawPearlIngr(x, y, WK_HPEARL.s * (1 - u * 0.5), 1); return; }
}
// what glows: the pearl on the hoard; its glint in his pack; her blaze; the cutter going round the panel; the field's
// cerise pouring up through the hole; the crew's flash; the mural's lights
function drawWKHoldGlow(L){
  const Hd = L.hold; if(!Hd) return;
  drawWKHoldPath(L);
  if(L.cp === WK_CP_HOLD && Math.abs(WK_HBLOCK.x - camX - VW / 2) < VW) drawMakersBlockLit(WK_HBLOCK, wkBlockLit(L));   // (its glyph, through the dark)
  const [pc, ph] = MURAL_INGR[3], p = 0.78 + 0.22 * Math.sin(frame * 0.035);
  if(Hd.st === 'asleep' && Math.abs(WK_HPEARL.x - camX - VW / 2) < VW){ visGlow(WK_HPEARL.x, WK_HPEARL.y, 30, 0.3 * p, pc); visGlow(WK_HPEARL.x, WK_HPEARL.y, 10, 0.3 * p, ph);
    ctx.fillStyle = ph; for(let i = 0; i < 8; i++){ const k = ((frame * 0.4 + i * 37) % 120) / 120, x = WK_HPEARL.x - 20 + ((i * 53) % 40) + Math.sin(frame * 0.03 + i) * 3, y = WK_HPEARL.y - 6 - k * 80;
      ctx.globalAlpha = 0.5 * Math.sin(k * Math.PI) * p; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } ctx.globalAlpha = 1;
    drawPearlIngr(WK_HPEARL.x, WK_HPEARL.y + Math.round(Math.sin(frame * 0.03)), WK_HPEARL.s, 1);
    for(const G of WK_HG) drawOctoGlow(G); }
  if(Hd.pearl && Hd.st !== 'taken'){ const x = P.x + (P.dir > 0 ? 2 : 8), y = P.y + 13; visGlow(x, y, 8, 0.25 * p, pc); ctx.fillStyle = pc; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); ctx.fillStyle = ph; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 1, 1); }
  for(const O of WK_ATT) drawOctoGlow(O);
  if(L.blaze && !L.spent){ const b = L.blaze.t, f = Math.min(1, b / 12) * (0.85 + 0.15 * Math.sin(frame * 0.3)), x = P.x + 3 + (P.dir > 0 ? 0 : 4), y = P.y + 9;   // her blaze
    visGlow(x, y, 40, 0.1 * f, '#ffffff');                                                                 // (not so bright she's lost in it: she must be seen trying)
    const th = JELLY.thrill || 0; if(th > 0){ const F = stingFrom(); visGlow(F.x, F.y, 5 + th * 0.25, 0.22 * th / 22, '#ffffff'); }   // each lash: she flares
    for(let k = 0; k < 2; k++){ const r = 16 + ((frame * 0.6 + k * 20) % 40); ctx.strokeStyle = `rgba(255,255,255,${(0.35 * (1 - (r - 16) / 40) * f).toFixed(2)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), r, 0, 7); ctx.stroke(); }   // her light, beating out
    if(b < 20){ visGlow(x, y, 120 * (b / 20), 0.4 * (1 - b / 20), '#e8fffa'); } }
  if(Hd.st === 'defend' && Hd.t >= WK_DEF.cutAt && Hd.cut < 1){ const e = wkCutEdge(Hd.cut), fl = 0.6 + 0.4 * ((frame >> 1) & 1);   // the cutter's point, going round
    ctx.fillStyle = `rgba(232,255,250,${fl.toFixed(2)})`; ctx.fillRect(e[0] - 1, e[1] - 1, 3, 3); visGlow(e[0], e[1], 12, 0.5, JELLY_COL[1]);
    ctx.fillStyle = WK_TEAL(0.75); for(let u = 0; u < Hd.cut; u += 0.006){ const [x, y] = wkCutEdge(u); ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
    if(frame % 2 === 0) L.art.sparks.push({x: e[0], y: e[1], vx: (Math.random() - 0.5) * 1.2, vy: -Math.random() * 1.4, life: 12 + Math.random() * 10}); }
  if(Hd.cut >= 1){ const k = Hd.panel ? Math.min(1, Hd.panel.y / 60) : 1, m = (WK_PANEL.x0 + WK_PANEL.x1) / 2;               // the field's light, pouring up through the hole
    visGlow(m, WK_HOLD.y, 30, 0.45 * k, '#ff60b8'); visGlow(m, WK_HOLD.y - 40, 40, 0.2 * k, '#ff60b8');
    ctx.fillStyle = `rgba(255,96,184,${(0.12 * k).toFixed(2)})`; for(let y = WK_HOLD.y - 90; y < WK_HOLD.y; y += 2){ const w = (WK_PANEL.x1 - WK_PANEL.x0) * (0.6 + 0.4 * (y - WK_HOLD.y + 90) / 90); ctx.fillRect(Math.round(m - w / 2), y, Math.round(w), 1); }
    ctx.fillStyle = WK_TEAL(0.4 + 0.2 * Math.sin(frame * 0.07)); ctx.fillRect(WK_PANEL.x0, WK_HOLD.y, 1, WK_KEEL + 4 - WK_HOLD.y); ctx.fillRect(WK_PANEL.x1 - 1, WK_HOLD.y, 1, WK_KEEL + 4 - WK_HOLD.y); }
  const C = L.chase; if(C){ const xs = wkChasers(C); if(xs.length) visGlow(xs[0], WK_KEEL + 10, 10, 0.25, '#ff5ab0');
    if(C.arm && C.arm.t < 8){ const bx = Math.round(C.x), by = WK_KEEL + 9; ctx.fillStyle = '#ffe4f2'; for(const [dy, w] of [[-2, 4], [2, 3]]) ctx.fillRect(bx - w, by + dy, w * 2 + 1, 1); visGlow(bx, by, 10, 0.4, '#ff5ab0'); } }
}
// the mural (drawn before him, in the glow pass: he stands in front of it, as at every mural; the owner saw it
// over him, only his legs showing): its panel, the pearl lighting in it; her reach to it
function drawWKHoldMural(L){
  if(!L.hold) return;
  const [pc] = MURAL_INGR[3];
  { const M = WK_HMURAL; if(Math.abs(M.x - camX - VW / 2) < VW){ const t = L.mural ? L.mural.t : L.muralDone ? 9999 : 0;
      drawMuralPanel(M, L.muralDone || (L.mural && t >= WK_ME.reach[1]), muralEndCol(t, WK_MURAL_END), L.mural && t >= WK_ME.reach[1] && t < WK_ME.drain[1] ? 0.5 : 0);
      if(L.mural){ const g = muralHintGlow(t, WK_MURAL_END); if(g > 0){ const [dx, dy] = MURAL_SPOTS[4]; visGlow(M.x + M.w / 2 + dx, M.y + M.h / 2 + dy, 9, 0.5 * g, MURAL_INGR[4][0]); }   // the flower, where next
        if(t >= WK_ME.lit && t < WK_ME.lit + 50){ const [dx, dy] = MURAL_SPOTS[3]; visGlow(M.x + M.w / 2 + dx, M.y + M.h / 2 + dy, 12, 0.6 * (1 - (t - WK_ME.lit) / 50), pc); }   // the pearl, locked in
        const r = t < WK_ME.reach[0] ? 0 : t < WK_ME.reach[1] ? (t - WK_ME.reach[0]) / (WK_ME.reach[1] - WK_ME.reach[0]) : t < WK_ME.drain[1] ? 1 : Math.max(0, 1 - (t - WK_ME.drain[1]) / 30);
        if(r > 0){ const s = {x: P.x + (P.dir > 0 ? 2 : 8), y: P.y + 10}, e = {x: M.x + M.w / 2 + MURAL_SPOTS[3][0], y: M.y + M.h / 2 + MURAL_SPOTS[3][1]}, n = 18;   // her tentacle, grey, carrying it
          let x0 = s.x, y0 = s.y; for(let i = 1; i <= n; i++){ const u = i / n * r, x = s.x + (e.x - s.x) * u + Math.sin(u * 7 - frame * 0.2) * 2 * (1 - u), y = s.y + (e.y - s.y) * u - Math.sin(u * Math.PI) * 8;
            line(x0, y0, x, y, i > n - 3 ? JELLY_GREY[0] : JELLY_GREY[1]); x0 = x; y0 = y; }
          if(t < WK_ME.lit) drawPearlIngr(x0, y0, 1, 1); } }
      if(L.up){ const u = Math.min(1, L.up.t / 40); visGlow(WK_UPDOOR.x, WK_UPDOOR.y - 20, 22, 0.4 * u, JELLY_COL[1]); ctx.fillStyle = WK_TEAL(0.5 * u); ctx.fillRect(WK_UPDOOR.x - 8, WK_UPDOOR.y - 30, 16, 30); } } }
}
// the way, lit (the owner's, 2026-12-14, after play: "a Maker style lit path that pulses and shows the way to go... I
// don't want people to be stuck in the hold"): the makers' thread, run in through her seams to what they want, studs
// set in what he walks on, pulses running along it to where he must go. In by the door, along the floor and up the
// hoard's east steps to the pearl; once she blazes, down its west steps to their panel; cut, a chevron beating over
// the hole. Gone once he's through (the gantry has its own threads)
const WK_PATH = {
  pearl: [[2684, 1120], [WK_HFACE - 1, 1120], [WK_HFACE - 1, 1044], [2533, 1044], [2533, 1022], [2514, 1022]],   // (up the face: where the block goes)
  panel: [[2490, 1022], [2470, 1022], [2470, 1044], [2440, 1044], [2440, 1070], [2410, 1070], [2410, 1096], [2380, 1096], [2380, 1120], [2354, 1120]],
  gap: 5, every: 80, run: 1.3, head: 20, base: 0.3};
for(const k of ['pearl', 'panel']){ const out = []; let d = 0; const pts = WK_PATH[k];   // studs along it: x, y, along, upright
  for(let i = 1; i < pts.length; i++){ const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / WK_PATH.gap));
    for(let j = i === 1 ? 0 : 1; j <= n; j++){ const u = j / n; out.push({x: Math.round(x0 + (x1 - x0) * u), y: Math.round(y0 + (y1 - y0) * u), s: d + Math.hypot(x1 - x0, y1 - y0) * u, up: x0 === x1}); }
    d += Math.hypot(x1 - x0, y1 - y0); }
  WK_PATH[k + 'S'] = out; }
const wkPathLeg = L => { const Hd = L.hold; if(!Hd || L.cp < WK_CP_HOLD || L.door) return null;
  return Hd.st === 'asleep' ? 'pearl' : Hd.st === 'defend' || Hd.st === 'open' ? 'panel' : null; };
function drawWKHoldPath(L){
  const leg = wkPathLeg(L); if(!leg || Math.abs(2500 - camX - VW / 2) > VW) return;
  const T = WK_PATH, ph = frame * T.run;
  for(const q of T[leg + 'S']){ const d = ((ph - q.s) % T.every + T.every) % T.every, hot = d < T.head ? 1 - d / T.head : 0, b = T.base + 0.8 * hot;
    ctx.fillStyle = '#05140f'; if(q.up) ctx.fillRect(q.x - 1, q.y - 1, 3, 4); else ctx.fillRect(q.x - 1, q.y - 1, 4, 3);   // its socket
    ctx.fillStyle = hot > 0.6 ? '#e8fffa' : WK_TEAL(b); if(q.up) ctx.fillRect(q.x, q.y, 1, 2); else ctx.fillRect(q.x, q.y, 2, 1);
    if(hot > 0.3) visGlow(q.x + 1, q.y, 6, 0.3 * hot, JELLY_COL[1]); }
  if(leg === 'panel'){ const m = (WK_PANEL.x0 + WK_PANEL.x1) / 2, open = L.hold.st === 'open', k = ((frame * 0.8) % 30) / 30;   // the hole: a chevron, beating down into it
    const y = WK_HOLD.y - 16 + (open ? k * 10 : 0), a = open ? Math.sin(k * Math.PI) : 0.35 + 0.15 * Math.sin(frame * 0.08);
    ctx.fillStyle = WK_TEAL(a); for(let i = 0; i < 5; i++){ ctx.fillRect(m - 5 + i, y + i, 2, 1); ctx.fillRect(m + 4 - i, y + i, 2, 1); }
    if(open) visGlow(m, y + 3, 10, 0.4 * a, JELLY_COL[1]); }
}
const wkBlockLit = L => L.hold && L.hold.st === 'asleep' ? 0.55 + 0.25 * Math.sin(frame * 0.05) : 0.3;   // (a beacon in the dark till the pearl's taken)
const wkCutEdge = u => { const x0 = WK_PANEL.x0, x1 = WK_PANEL.x1, y0 = WK_HOLD.y, y1 = WK_KEEL + 3, w = x1 - x0, h = y1 - y0, d = u * 2 * (w + h);   // round the panel's edge
  return d < w ? [x0 + d, y0] : d < w + h ? [x1, y0 + d - w] : d < 2 * w + h ? [x1 - (d - w - h), y1] : [x0, y1 - (d - 2 * w - h)]; };
// the light map's own (drawWKLight): the hold dark but the pearl's violet; the cerise through the hole; the gantry's lamps
function wkHoldLight(L, spot, box){
  box(WK_FC.x0, WK_KEEL + 4, WK_STERN + 40, WK_H, 'rgba(12,12,34,0.7)');                                          // under her: her shadow
  const Hd = L.hold; if(!Hd) return;
  box(WK_HOLD.x0 - 8, WK_HOLD.top - 8, WK_HOLD.x1 + 10, WK_KEEL + 4, '#000');                                     // the hold: black (the owner's: only what her dull glow shows)
  if(Hd.st === 'asleep') spot(WK_HPEARL.x, WK_HPEARL.y, 14, [180, 138, 255], 0.75);
  if(Hd.cut >= 1) spot((WK_PANEL.x0 + WK_PANEL.x1) / 2, WK_HOLD.y, 10, [255, 96, 184], 0.6);
  if(L.mural || L.muralDone) spot(WK_HMURAL.x + 37, WK_HMURAL.y + 23, 12, [170, 255, 236], 0.4);
}
// the old voice and the hold's card (drawCaption: wreck-art.js)
function drawWKHoldCaption(L){
  const V = L.voice; if(!V || !WK_VOICE || V.t > 200) return;
  const a = Math.min(1, V.t / 30, (200 - V.t) / 30); ctx.fillStyle = `rgba(0,0,0,${(0.55 * a).toFixed(2)})`; ctx.fillRect(0, VH - 22, VW, 14);
  drawOldVoice(WK_VOICE, VH - 18, a);
}
