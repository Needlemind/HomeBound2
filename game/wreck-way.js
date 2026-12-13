// ═══ The Wreck: the way (the owner's, 2026-12-13, after play: "if they have no idea what they're aiming for, why, or
// where it is, then we've fundamentally missed a trick") ═══
//   THE SURVEY   at the very start, before he moves: the camera glides out of her tunnel and over the whole ship,
//                the way he'll go, to its end. The break (the first sling); the well's grabber, peeking out and
//                flashing (the threat: its holes); up the masts, the masthead's teal lamp; across the tops, the
//                mizzen's crew flashing; and the breach in her stern, the pearl's light rising out of it (the goal:
//                what Jelly wants). His thoughts, three lines. A key cuts it short. Then back to him, and the card
//                THE GANGWAY. Only on a fresh Wreck (a resumed one starts where he was)
//   THE PEARL'S LIGHT  always there, out of the breach: the beacon the whole way across the tops
//   THE ROUTE    the guide arrow's places, in order, all the way (the Wreck climbs, so "stuck" is measured by
//                getting no nearer the next place, not by going right: game/guide.js, guideProgress). A step
//                of a puzzle is skipped once it's done (the stone set, the boom out, the crate in)
// Loaded after wreck-hull.js (it uses every chapter's shapes).

// ── the survey: where the camera goes (its middle), how long it takes to get there, how long it stays; a line
// of his, the octopus shown ──
const WK_SURVEY = [
  {x: WK_CW.gap0 + 40, y: WK_CW.y - 50, go: 80, stay: 10},
  {x: WK_OCTO1.x, y: WK_OCTO1.y - 40, go: 100, stay: 80, octo: WK_OCTO1, line: 'SOMETHING LIVES IN HER. KEEP CLEAR OF ITS HOLES.'},
  {x: 2350, y: 340, go: 90, stay: 30, line: 'NO WAY ALONG HER DECK. UP THE MASTS, THEN.'},
  {x: WK_CAP.x0 + 14, y: WK_CAP.y + 10, go: 70, stay: 20},
  {x: 3380, y: 300, go: 110, stay: 50, octo: WK_OCTO6},
  {x: (WK_POOP.hole[0] + WK_POOP.hole[1]) / 2, y: WK_POOP.y + 70, go: 90, stay: 150, line: "THERE, DEEP INSIDE HER. THAT'S WHAT JELLY WANTS."},
];
const WK_SV = {start: 70, out: 36, back: 40};                    // it starts as the black lifts; the fade out, and back in on him
const WK_PEARL = {x: (WK_POOP.hole[0] + WK_POOP.hole[1]) / 2, y: WK_POOP.y + 84, s: 3};   // the pearl (the mural's, drawPearlIngr), deep in the breach

function wkSurveyStart(L){
  L.survey = {t: 0, i: -1, from: null, out: -1, back: -1, line: null, lineT: 0};
  if(L.card) L.card.t0 = 1e9;                                     // (the chapter's name after it, on him)
}
const wkSurveyOn = L => !!L.survey;
function wkSurveyCam(c){ camX = Math.max(0, Math.min(WW - VW, c.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, c.y - VH / 2)); }
function wkSurveyEnd(L){
  L.survey = null; L.octoOff = false; for(const O of WK_OCTOS) octoReset(O);
  camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55));
  if(L.card) L.card.t0 = L.t + 10;
  GUIDE.still = 0;
}
function wkSurveyTick(L){
  const S = L.survey; if(!S) return; S.t++;
  if(S.back >= 0){ if(++S.back >= WK_SV.back) wkSurveyEnd(L); return; }
  if(S.out >= 0){ if(++S.out >= WK_SV.out){ S.back = 0; S.line = null;
      camX = Math.max(0, Math.min(WW - VW, P.x - VW / 2)); camY = Math.max(0, Math.min(CAM_MAXY, P.y - VH * 0.55)); } return; }
  if(S.t < WK_SV.start) return;
  if(S.t > WK_SV.start + 30 && visMoveKey()){ S.out = 0; return; }   // (a key: cut it short)
  if(S.i < 0){ S.i = 0; S.k = 0; S.from = {x: camX + VW / 2, y: camY + VH / 2}; }
  const K = WK_SURVEY[S.i]; S.k++;
  const u = ease(Math.min(1, S.k / K.go)); wkSurveyCam({x: S.from.x + (K.x - S.from.x) * u, y: S.from.y + (K.y - S.from.y) * u});
  if(S.k === Math.round(K.go * 0.6) && K.line){ S.line = K.line; S.lineT = 0; }
  if(K.octo){ const O = K.octo, k = S.k - K.go;                    // the threat: it peeks out, flashes, and goes back in
    if(k === 0){ O.mode = 'peek'; O.t = 0; SND.sfx('gurgle', 0.8, 0, 0.5); }
    if(k === 24){ O.mode = 'flash'; O.t = 0; SND.sfx('grumble', 1.3, 0, 0.5); }
    if(k > 0 && O.mode !== 'hide') O.t++;
    if(k === K.stay - 6){ O.mode = 'hide'; O.t = 0; } }
  if(S.line) S.lineT++;
  if(S.k >= K.go + K.stay){ S.from = {x: K.x, y: K.y}; S.k = 0; S.line = null; if(++S.i >= WK_SURVEY.length){ S.out = 0; S.i = WK_SURVEY.length - 1; } }
}
const wkSurveyDark = L => { const S = L.survey; if(!S) return 0; if(S.back >= 0) return 1 - S.back / WK_SV.back; if(S.out >= 0) return S.out / WK_SV.out; return 0; };
function drawWKSurvey(L){                                         // the bars and his line (over the world, under the black)
  const S = L.survey; if(!S || S.t < WK_SV.start) return;
  const a = S.back >= 0 ? 1 - S.back / WK_SV.back : Math.min(1, (S.t - WK_SV.start) / 30);
  ctx.globalAlpha = a; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, 14); ctx.fillRect(0, VH - 22, VW, 22); ctx.globalAlpha = 1;
  if(S.line && S.back < 0){ const la = Math.min(1, S.lineT / 20); ctx.globalAlpha = la; pxc(S.line, VH - 15, '#ffd8a8'); ctx.globalAlpha = 1; }
  if(S.t > WK_SV.start + 30 && S.out < 0){ ctx.globalAlpha = 0.5; pxc(TOUCH ? 'TAP TO SKIP' : 'ANY KEY TO SKIP', 4, '#8a90a8'); ctx.globalAlpha = 1; }
}

// ── the pearl in the breach (world space, in the glow pass): the mural's own pearl, violet, its shine, hanging deep in
// the dark of the shaft and lighting it; motes rising out of it. As he drops in, it's pulled away below him into the
// dark (the makers have it: the Hull and the Hold are the chase), and from then on it's behind the hold's door, its
// violet at the seams ──
function wkPearlAt(L){                                           // where it is, how much of it, how hard it flares
  if(L.cp >= WK_CP_HULL && !(L.drop && L.drop.ph === 'down')) return null;
  const D = L.drop;
  if(D && D.ph === 'fail') return {x: WK_PEARL.x, y: WK_PEARL.y, a: 1, flare: Math.min(1, D.k / 8), line: 1};
  if(D && D.ph === 'down'){ const k = D.k; if(k > 26) return null; return {x: WK_PEARL.x, y: WK_PEARL.y + 0.7 * k * k, a: 1 - k / 26, flare: 0, line: 1 - k / 26}; }   // reeled down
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
  { ctx.fillStyle = WK_TEAL(0.25 + 0.5 * G.line); for(let y = Math.round(G.y + 12); y < WK_POOP.y + 380; y += 2) ctx.fillRect(G.x, y, 1, 1); }   // the makers' line it hangs on, from below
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
function wkWayGuide(L){ if(L.survey || L.fin || L.drop || L.caught || L.reachOn) return null; const w = wkWayNext(L); return w ? w.arrow : null; }
