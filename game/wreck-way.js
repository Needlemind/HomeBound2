// ═══ The Wreck: the way (the owner's, 2026-12-13, after play: "if they have no idea what they're aiming for, why, or
// where it is, then we've fundamentally missed a trick") ═══
//   THE SURVEY   at the very start, before he moves: the camera glides out over the ship the way he'll go, the
//                focus pulled off it (the earlier views' depth of field: L.look, engine/depth.js), and at each stop
//                the one thing that matters brought sharp: the ring over the gap, the well's grabber, the stone and
//                its socket, the crane's ring, the pearl in its guards' arms; his lines, then the old voice (YOU ARE
//                A WRECK!). A key cuts it short. Then back to him, and the card THE GANGWAY. Only on a fresh Wreck
//   THE PEARL'S LIGHT  always there, out of the breach: the beacon the whole way across the tops; its guards
//   THE ROUTE    the guide arrow's places, in order, all the way (the Wreck climbs, so "stuck" is measured by
//                getting no nearer the next place, not by going right: game/guide.js, guideProgress). A step
//                of a puzzle is skipped once it's done (the stone set, the boom out, the crate in)
// Loaded after wreck-hull.js (it uses every chapter's shapes).

// ── the survey: where the camera goes (its middle), how long it takes to get there, how long it stays; what it's
// there to show (see: a disc of the world brought sharp out of the softened rest, the owner's: "every stopping point
// must show something of significance... a point where Barnes has to do something"); a line of his; the octopus
// shown; and at the end the old voice (the owner's words) ──
const WK_SURVEY = [
  {x: WK_RINGS[0].x - 8, y: WK_CW.y - 40, go: 90, stay: 100, see: [{x: WK_RINGS[0].x, y: WK_RINGS[0].y + 2, r: 26}],
   line: "A RING OVER THE GAP. JUMP, AND SHE'LL CATCH IT."},
  {x: WK_OCTO1.x + 30, y: WK_OCTO1.y - 40, go: 100, stay: 100, octo: WK_OCTO1, see: [{x: WK_OCTO1.x + 4, y: WK_OCTO1.y - 8, r: 30}],
   line: 'SOMETHING LIVES IN HER. KEEP CLEAR OF ITS HOLES.'},
  {x: 2190, y: 520, go: 90, stay: 100, see: [{x: WK_CRATE.x, y: WK_CRATE.y - 8, r: 26}, {x: WK_K[0].x, y: WK_K[0].y - 8, r: 24}],
   line: "A STONE FOR THEIR SOCKET. IT'LL WAKE THE VENT."},
  {x: WK_JIB[0].x + 40, y: WK_CRANE.ry + 6, go: 100, stay: 100, see: [{x: WK_JIB[0].x + 22, y: WK_CRANE.ry - 8, r: 38}],
   line: "THEIR CRANE. CATCH ITS RING AND IT'LL CARRY ME."},
  {x: (WK_POOP.hole[0] + WK_POOP.hole[1]) / 2, y: WK_POOP.y + 64, go: 100, stay: 270, guards: true, see: [{x: (WK_POOP.hole[0] + WK_POOP.hole[1]) / 2, y: WK_POOP.y + 84, r: 46}],
   line: "THERE, DEEP INSIDE HER. THAT'S WHAT JELLY WANTS.", voice: 'YOU ARE A WRECK!'},
];
const WK_SV = {start: 70, out: 36, back: 40, ease: 40, focus: -0.3, boost: 6, veil: 0.42};   // it starts as the black lifts; the fade out, and back in on him; the pull of focus (as the earlier views: engine/depth.js)
const WK_PEARL = {x: (WK_POOP.hole[0] + WK_POOP.hole[1]) / 2, y: WK_POOP.y + 84, s: 3};   // the pearl (the mural's, drawPearlIngr), deep in the breach

function wkSurveyStart(L){
  L.survey = {t: 0, i: -1, from: null, out: -1, back: -1, line: null, lineT: 0};
  L.look = {focus: WK_SV.focus, boost: WK_SV.boost, veil: WK_SV.veil, veilRGB: '6,4,14', k: 0, sharp: () => drawWKSurveySharp(LEVEL)};   // (the focus pulled: engine/depth.js depthLook)
  if(L.card) L.card.t0 = 1e9;                                     // (the chapter's name after it, on him)
}
const wkSurveyOn = L => !!L.survey;
function wkSurveyCam(c){ camX = Math.max(0, Math.min(WW - VW, c.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, c.y - VH / 2)); }
function wkSurveyEnd(L){
  L.survey = null; L.look = null; L.octoOff = false; for(const O of WK_OCTOS) octoReset(O); wkGuardsReset();
  camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55));
  if(L.card) L.card.t0 = L.t + 10;
  GUIDE.still = 0;
}
function wkSurveyTick(L){
  const S = L.survey; if(!S) return; S.t++;
  if(L.look) L.look.k = S.back >= 0 ? 0 : S.out >= 0 ? Math.max(0, 1 - S.out / WK_SV.out) : Math.max(0, Math.min(1, (S.t - WK_SV.start) / WK_SV.ease));
  if(S.back >= 0){ if(++S.back >= WK_SV.back) wkSurveyEnd(L); return; }
  if(S.out >= 0){ if(++S.out >= WK_SV.out){ S.back = 0; S.line = null; wkGuardsReset();
      camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); } return; }
  if(S.t < WK_SV.start) return;
  if(S.t > WK_SV.start + 30 && visMoveKey()){ S.out = 0; return; }   // (a key: cut it short)
  if(S.i < 0){ S.i = 0; S.k = 0; S.from = {x: camX + VW / 2, y: camY + VH / 2}; }
  const K = WK_SURVEY[S.i]; S.k++;
  const u = ease(Math.min(1, S.k / K.go)); wkSurveyCam({x: S.from.x + (K.x - S.from.x) * u, y: S.from.y + (K.y - S.from.y) * u});
  if(S.k === Math.round(K.go * 0.8) && K.line){ S.line = {text: K.line}; S.lineT = 0; }
  if(K.voice && S.k === K.go + 130){ S.line = {text: K.voice, old: true}; S.lineT = 0; SND.sfx('hum', 0.4, 0, 0.4); }
  if(K.octo){ const O = K.octo, k = S.k - K.go;                    // the threat: it peeks out, flashes, and goes back in
    if(k === 0){ O.mode = 'peek'; O.t = 0; SND.sfx('gurgle', 0.8, 0, 0.5); }
    if(k === 24){ O.mode = 'flash'; O.t = 0; SND.sfx('grumble', 1.3, 0, 0.5); }
    if(k > 0 && O.mode !== 'hide') O.t++;
    if(k === K.stay - 6){ O.mode = 'hide'; O.t = 0; } }
  if(K.guards){ const k = S.k - K.go;                                // its guards: they see the camera, flash, and hold it closer
    if(k === 30){ for(const G of WK_GUARDS){ G.mode = 'flash'; G.t = 0; } SND.sfx('grumble', 1.1, 0, 0.55); }
    if(k === 90) for(const G of WK_GUARDS){ G.mode = 'guard'; G.t = 0; }
    for(const G of WK_GUARDS) G.t++; }
  if(S.line) S.lineT++;
  if(S.k >= K.go + K.stay){ S.from = {x: K.x, y: K.y}; S.k = 0; S.line = null; if(++S.i >= WK_SURVEY.length){ S.out = 0; S.i = WK_SURVEY.length - 1; } }
}
const wkSurveyDark = L => { const S = L.survey; if(!S) return 0; if(S.back >= 0) return 1 - S.back / WK_SV.back; if(S.out >= 0) return S.out / WK_SV.out; return 0; };
// what a stop is there to show, brought sharp out of the softened world (over the vista's veil: engine/vistas.js
// drawVistaSharp): the world's still picture and its moving things, in a disc with a soft edge, as he comes to it
const WK_SEE = new Map();                                          // each of a stop's discs of the world's still picture, baked once: soft-edged
function wkSeePic(W){
  let cv = WK_SEE.get(W); if(cv) return cv;
  const T = CUR.terrain, R = Math.round(W.r * 1.3), w = R * 2, h = Math.round(R * 1.6);
  cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  g.drawImage(T, W.x - R, W.y - h / 2, w, h, 0, 0, w, h);
  g.globalCompositeOperation = 'destination-in'; g.setTransform(1, 0, 0, 0.8, 0, h / 2 * 0.2);
  const rg = g.createRadialGradient(R, h / 2, W.r * 0.8, R, h / 2, R); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.fillRect(0, -h, w, h * 3);
  WK_SEE.set(W, cv); return cv;
}
function drawWKSurveySharp(L){
  const S = L.survey; if(!S || S.i < 0 || S.out >= 0) return;
  const K = WK_SURVEY[S.i]; if(!K.see) return;
  const f = Math.min(1, Math.max(0, (S.k - K.go * 0.55) / (K.go * 0.45)), Math.max(0, (K.go + K.stay - S.k) / 24)); if(f <= 0) return;
  const e = ctx.globalAlpha;
  ctx.globalAlpha = e * f;
  for(const W of K.see){ const cv = wkSeePic(W); ctx.drawImage(cv, Math.round(W.x - cv.width / 2), Math.round(W.y - cv.height / 2)); }
  ctx.save(); ctx.beginPath(); for(const W of K.see){ ctx.moveTo(W.x + W.r, W.y); ctx.ellipse(W.x, W.y, W.r, W.r * 0.8, 0, 0, 7); } ctx.clip(); drawWKWorld(L); ctx.restore();   // (its moving things)
  ctx.globalAlpha = e;
}
function drawWKSurveyRim(L, cx, cy){                              // (and the cerise on its edges sharp there too: drawn after, in the glow pass)
  const S = L.survey; if(!S || S.i < 0 || S.out >= 0 || !L.look) return;
  const K = WK_SURVEY[S.i]; if(!K.see) return;
  const f = Math.min(1, Math.max(0, (S.k - K.go * 0.55) / (K.go * 0.45)), Math.max(0, (K.go + K.stay - S.k) / 24)) * L.look.k; if(f <= 0) return;
  ctx.save(); ctx.translate(-cx, -cy); ctx.beginPath(); for(const W of K.see){ ctx.moveTo(W.x + W.r, W.y); ctx.ellipse(W.x, W.y, W.r, W.r * 0.8, 0, 0, 7); } ctx.clip();
  ctx.globalAlpha = f; for(const W of K.see){ const R = Math.round(W.r * 1.1), x0 = Math.max(0, W.x - R), y0 = Math.max(0, W.y - R); ctx.drawImage(WK_RIM, x0, y0, R * 2, R * 2, x0, y0, R * 2, R * 2); }
  ctx.restore(); ctx.globalAlpha = 1;
}
function drawWKSurvey(L){                                         // the bars and his line (over the world, under the black)
  const S = L.survey; if(!S || S.t < WK_SV.start) return;
  const a = S.back >= 0 ? 1 - S.back / WK_SV.back : Math.min(1, (S.t - WK_SV.start) / 30);
  ctx.globalAlpha = a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, 14); ctx.fillRect(0, VH - 22, VW, 22); ctx.globalAlpha = 1;
  if(S.line && S.back < 0){ const la = Math.min(1, S.lineT / 20) * (S.out >= 0 ? 1 - S.out / WK_SV.out : 1);
    if(S.line.old) drawOldVoice(S.line.text, VH - 15, la); else { ctx.globalAlpha = la; pxc(S.line.text, VH - 15, '#ffd8a8'); ctx.globalAlpha = 1; } }
  if(S.t > WK_SV.start + 30 && S.out < 0){ ctx.globalAlpha = 0.5; pxc(TOUCH ? 'TAP TO SKIP' : 'ANY KEY TO SKIP', 4, '#8a90a8'); ctx.globalAlpha = 1; }
}

// ── the pearl's guards (the owner's: "the pearl must be protected by octopuses. She is their prized possession, the
// thing the makers value above all else"): two of them in holes in the breach's walls, either side, their arms wound
// round it, holding it up in the dark. They grab no one (no zone): they hold it. As she fails they flash, and pull it
// down with them into the hold ──
const WK_GUARDS = [newOcto({x: WK_POOP.hole[0] + 3, y: WK_POOP.y + 74, face: 1, look: {hat: true}}),
                   newOcto({x: WK_POOP.hole[1] - 3, y: WK_POOP.y + 92, face: -1, look: {scar: true, ring: true}})];
function wkGuardsReset(){ for(const G of WK_GUARDS){ G.mode = 'guard'; G.t = 0; G.tip = null; } }
wkGuardsReset();
function drawWKGuards(L){                                         // (in the world pass, under the pearl's glow: their arms run in under it)
  const G0 = wkPearlAt(L), on = G0 && G0.a > 0.05;
  WK_GUARDS.forEach((G, i) => { const s = i ? -1 : 1, w = Math.sin(frame * 0.05 + i * 2);
    ctx.fillStyle = '#05030a'; ctx.beginPath(); ctx.ellipse(G.x - s * 2, G.y, 5, 7, 0, 0, 7); ctx.fill();   // its hole in the wall
    if(!on){ if(G.mode !== 'hide'){ G.mode = 'hide'; G.tip = null; } drawOcto(G); return; }   // (gone down with it: an eye in the dark)
    if(G.mode === 'hide') G.mode = 'guard';
    G.tip = {x: Math.round(G0.x - s * (3 - w)), y: Math.round(G0.y + 4 + i * 2 + w)};
    drawOcto(G); });
}
function drawWKGuardsGlow(L){ if(!wkPearlAt(L)) return; for(const G of WK_GUARDS) drawOctoGlow(G); }

// ── the pearl in the breach (world space, in the glow pass): the mural's own pearl, violet, its shine, held deep in
// the dark of the shaft by its guards and lighting it; motes rising out of it. As she fails, it flares and drinks her
// light; as he falls they pull it down below him into the dark of the hold (the Hull and the Hold are the chase), and
// from then on it's behind the hold's door, its violet at the seams ──
function wkPearlAt(L){                                           // where it is, how much of it, how hard it flares
  if(L.cp >= WK_CP_HULL && !(L.drop && L.drop.ph === 'down')) return null;
  const D = L.drop;
  if(D && D.ph === 'fail') return {x: WK_PEARL.x, y: WK_PEARL.y, a: 1, flare: Math.min(1, D.k / 8), line: 1};
  if(D && D.ph === 'down'){ const k = D.k; if(k > 26) return null; return {x: WK_PEARL.x, y: WK_PEARL.y + 0.7 * k * k, a: 1 - k / 26, flare: 0, line: 1 - k / 26}; }   // pulled down
  return {x: WK_PEARL.x, y: WK_PEARL.y, a: 1, flare: 0, line: 0.35};
}
function drawWKPearlGlow(cx, cy){
  const L = LEVEL, G = wkPearlAt(L); if(!G || G.x < cx - 80 || G.x > cx + VW + 80 || G.y < cy - 200 || G.y > cy + VH + 160) return;
  const p = 0.78 + 0.22 * Math.sin(frame * 0.035), [c, h] = MURAL_INGR[3];
  visGlow(G.x, G.y, 40, 0.3 * p * G.a, c); visGlow(G.x, G.y, 16, 0.3 * p * G.a, h);
  visGlow(G.x, WK_POOP.y + 2, 26, 0.16 * p * G.a, c);                  // its light at the lip: the beacon across the tops
  ctx.fillStyle = h;                                                   // motes drifting up out of it
  for(let i = 0; i < 10; i++){ const k = ((frame * 0.4 + i * 37) % 120) / 120, x = G.x - 26 + ((i * 53) % 52) + Math.sin(frame * 0.03 + i) * 3, y = G.y - 6 - k * 110;
    ctx.globalAlpha = 0.6 * Math.sin(k * Math.PI) * p * G.a; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
  ctx.globalAlpha = 1;
  if(G.flare > 0){ const f = G.flare * (0.7 + 0.3 * ((frame >> 1) & 1)); visGlow(G.x, G.y, 30, 0.5 * f, '#c8fff4'); visGlow(G.x, G.y, 12, 0.6 * f, '#ffffff'); }   // it flares their teal: it drinks her light
  drawPearlIngr(G.x, G.y + Math.round(Math.sin(frame * 0.03)), WK_PEARL.s, G.a);   // the pearl itself, slowly turning in the dark
}

// ── the route: the guide arrow's places in order (ground spots; the arrow hangs 24px over them). skip: done already.
// cp: reached when that checkpoint is (a resumed Wreck starts past it) ──
const WK_ROUTE = [
  {x: WK_CW.gap0 - 30, y: WK_CW.y},                                // the break: jump by the ring
  {x: WK_CW.gap1 + 40, y: WK_CW.y},
  {x: WK_FC.x0 + 60, y: WK_FC.y, cp: 1},
  {x: 1620, y: WK_DECK.y}, {x: 1830, y: WK_DECK.y},
  {x: 2230, y: WK_DECK.y, cp: WK_CP_FOOT},                          // the foremast's foot
  {x: 2240, y: WK_FY[0].y}, {x: 2100, y: WK_FY[1].y},
  {x: WK_CRATE.x, y: WK_FY[2].y, skip: () => !!WK_K[0].stone || P.carry === WK_CARRY.stones[0]},   // the stone in their arm
  {x: WK_K[0].x, y: WK_FY[1].y, skip: () => !!WK_K[0].stone, near: 14},                            // its socket at the vent's foot
  {x: 2250, y: WK_FT.y, cp: WK_CP_FT},
  {x: WK_POSTS[0].x, y: WK_BRK.y, skip: L => L.boom.k >= 1, near: 14},                               // their post: the boom out
  {x: (WK_RAT[2].x0 + WK_RAT[2].x1) / 2, y: WK_RAT[2].y},                                         // over the rim, the glide to the ratlines
  {x: 2650, y: WK_MT.y, cp: WK_CP_MT},
  {x: 2730, y: WK_MY[0].y},                                         // (their lift, or the ring)
  {x: 2545, y: WK_MY[1].y}, {x: 2650, y: WK_MY[2].y},
  {x: WK_CAP.x0 + 14, y: WK_CAP.y, cp: WK_CP_CAP},
  {x: 2780, y: WK_CRD.y}, {x: 3014, y: WK_STA.y},
  {x: WK_TERM.x0 + 36, y: WK_TERM.y, cp: WK_CP_TERM},
  {x: 3416, y: WK_MZY[0].y}, {x: 3320, y: WK_MZY[1].y}, {x: 3400, y: WK_NEST.y},
  {x: 3580, y: WK_POOP.y}, {x: WK_PEARL.x, y: WK_POOP.y, near: 30},   // the breach: down
  {x: WK_LAND.x, y: WK_GAL.y, cp: WK_CP_HULL},
  {x: WK_GAL.x0 + 60, y: WK_GAL.y},                                 // the gallery's west end (the frieze), then down
  {x: 3060, y: WK_TIER.y},
  {x: 2990, y: WK_TIER.y, skip: L => L.crate && L.crate.st === 'in', near: 14},                    // the ring by the crate: sling east into it
  {x: WK_TIER.lid[0] - 14, y: WK_TIER.y, near: 14},                 // the lid's hatch, up now
  {x: 3500, y: WK_CREW.y, cp: WK_CP_CREW},
  {x: WK_DOOR.to + 10, y: WK_CREW.y},                               // the hold's door
  {x: WK_HIN.x, y: WK_HOLD.y, cp: WK_CP_HOLD},                      // the Hold (wreck-hold.js): in by its door
  {x: WK_HPEARL.x, y: WK_HOARD[3].y, near: 12, skip: L => !!L.hold && L.hold.st !== 'asleep'},   // the pearl, on the hoard
  {x: (WK_PANEL.x0 + WK_PANEL.x1) / 2, y: WK_HOLD.y, near: 20},         // the panel they're cutting
  {x: WK_HOLD.x0 + 20, y: WK_SC.y, cp: WK_CP_KEEL},                 // under her keel
  {x: 2790, y: WK_SC.y}, {x: 3230, y: WK_SC.y, cp: WK_CP_GANTRY}, {x: 3600, y: WK_SC.y}, {x: 3770, y: WK_SC.y, near: 20},
  {x: WK_LEDGE.x0 + 30, y: WK_LEDGE.y}, {x: WK_HMURAL.x + 40, y: WK_LEDGE.y, near: 14},   // the last ring; the mural
];
const WK_ROUTE_CP = {};
WK_ROUTE.forEach((w, i) => { w.i = i; w.arrow = {x: w.x, y: w.y - 24}; if(w.cp != null) WK_ROUTE_CP[w.cp] = i; });   // (the arrow's place: the same object while it stands)

const wkAtWay = w => P.grnd && Math.abs(wkFeet() - w.y) < 4 && Math.abs(P.x + 5 - w.x) < (w.near || 30);
function wkWayReset(L){ L.wp = -1; for(let c = L.cp; c >= 0; c--) if(WK_ROUTE_CP[c] != null){ L.wp = WK_ROUTE_CP[c]; break; } }
function wkWayNext(L){ for(let i = L.wp + 1; i < WK_ROUTE.length; i++){ const w = WK_ROUTE[i]; if(!w.skip || !w.skip(L)) return w; } return null; }
function wkWayUpdate(L){
  if(L.wp == null) wkWayReset(L);
  for(let i = L.wp + 1; i < Math.min(WK_ROUTE.length, L.wp + 5); i++) if(wkAtWay(WK_ROUTE[i])){ L.wp = i; break; }   // (a step or two ahead counts)
  if(WK_ROUTE_CP[L.cp] != null && L.wp < WK_ROUTE_CP[L.cp]) L.wp = WK_ROUTE_CP[L.cp];
  const stone = WK_ROUTE.findIndex(w => w.x === WK_CRATE.x);       // the stone dropped (washed home): back to it
  if(L.wp >= stone && L.wp < stone + 2 && !WK_K[0].stone && P.carry !== WK_CARRY.stones[0]) L.wp = stone - 1;
}
function wkWayProgress(L){ const w = wkWayNext(L); if(!w) return 1e9; return (L.wp + 1) * 10000 - Math.hypot(P.x + 5 - w.x, wkFeet() - w.y); }
function wkWayGuide(L){ if(L.survey || L.fin || L.drop || L.caught || L.reachOn || wkHoldHolds(L) || P.sling) return null; const w = wkWayNext(L); return w ? w.arrow : null; }

// test play's choice of where to start (engine/menus.js): every checkpoint, by name
WK.testStarts = WK_CP.map((c, i) => (i >= WK_CP_HOLD ? 'HOLD' : i >= WK_CP_HULL ? 'HULL' : i >= WK_CP_CAP ? 'TOPS' : i >= WK_CP_FOOT ? 'SHROUDS' : 'GANGWAY') + ': ' + c.name.toUpperCase());
