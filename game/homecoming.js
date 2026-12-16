// ═══ THE HOMECOMING (level 12, the last; DESIGN.md section 9, "The homecoming", the owner's, 2026-12-15: "I agree with
// all of those points. Please build it") ═══
// Played on the Landing itself (its ground, water, sky and sealed door: game/landing.js, game/shallows-art.js), as it
// was when he left. From the Stair's white, straight on.
//   THE DOOR       the sealed door, glowing as it always did; its signs light, and it opens, for the first time, from
//                  inside. Jelly floats out into the air (she doesn't need the water now), gold, the young he hatched
//                  coming out after her one by one, to float round her wherever she goes. Barnes wades out after
//                  her, his helmet gold, the orange youngling on his pack, and looks up at her. The door closes. No
//                  watcher birds: their work is done
//   THE WIPE       a wipe across (the owner's "Star Wars style"), to the Kestrel on the beach where he set her down
//   THE GOODBYE    she floats to him and lays one tentacle on his helmet's glass: the reach that gave him air all game,
//                  the last time. The youngling reaches for her too. Wordless
//   UP             the one thing the player does, and the last: Up, to board (the word over the cockpit; a touch
//                  screen's Jump button says UP). He turns, the canopy slides back, he climbs in, it closes: his gold
//                  helmet in the glass
//   THE LAST SHOT  the Kestrel lifts and goes. The camera stays with her, floating in the air, gold, her young round her, watching it
//                  go. The sonar's ping, once: her goodbye. Her tune resolves, home on D. The title over her. The end
// Nothing in it can go wrong; the keys do nothing but Up, and only at the end.

const HC = newLevel(SH1.w, SH1.h, {x: -999, y: -999});
LEVEL = HC;
Object.assign(HC, {water: SH1.water, bed: SH1.bed, waterX: SH1.waterX, waterLook: SH1.waterLook, dust: SH1.dust, depth: SH1.depth});
HC.solids = SH1.solids; HC.plats = SH1.plats; HC.colliders = SH1.colliders;
HC.spawn = {x: 2363, y: SH1_BED - STAND_H};
HC.noExit = true; HC.noCrouch = true; HC.noTally = true;

let HC_HANDOFF = null;                                               // set by the Stair as it hands over (game/stair.js)
const HC_DOOR = SH1_BONUS;                                           // the sealed door, where it stands
const HC_SHIP = {x: 36, y: 300 - SHIP_H};                            // the Kestrel, as she landed (drawKestrel's place)
const HC_PIT = {x: 112, y: 20};                                      // her cockpit's middle (ship's own pixels): the dome's centre
const HC_A = {stand: 2396, cam: {x: 2218, y: 200}};                  // the door: where he stops; the camera
const HC_B = {stand: 190, her: {x: 228, y: 262}, cam: {x: 35, y: 160}, after: {x: 300, y: 246}};   // the beach: him, her; after, her place
const HC_T = {
  white: [20, 150], signs: 120, open: [200, 240], her: [230, 330], him: [300, 330], walk: [330, 430], close: [470, 530], wipe: [570, 640],
  b: {come: [60, 150], reach: [150, 200], kid: [230, 300], prompt: 300},
  up: {let: 20, turn: 10, dome: [10, 40], jump: [40, 80], shut: [90, 120], fire: 150, rise: [180, 330], fly: [330, 480], ping: 560, title: [640, 760], credits: 800, resolve: 1450},   // (fin: after the credits, HC_T.up.fin below)
};
// ── the credits (the owner's, 2026-12-16): over her in the last shot, on HOME's held D, a card at a time in the lower
// band under her; then THE END. FIRE skips them, but only once her tune has come home (resolve: HOME's four bars after
// the ping), so nobody cuts it off. The owner's own card waits for the owner's name (HC_CREDIT_BY) ──
const HC_CREDIT_BY = null;                                           // (the owner's name, as it should read: to come)
const HC_CARD = {in: 40, hold: 200, out: 40};
const HC_CREDITS = [
  [['HOMEBOUND 2', '#ffffff']],
  [['BARNES', '#ffe0a0'], ['JELLY', '#8affe8'], ['AND THE YOUNGLING', '#ffa040']],
  [['MOTHER, THE EVEN BIGGER FISH', '#ff9a5a'], ['THE WATCHERS', '#c8d0ff'], ['THE OLD VOICE', '#f2c24a']],
  ...(HC_CREDIT_BY ? [[['DESIGN, STORY AND DIRECTION', '#a8b4d8'], [HC_CREDIT_BY, '#ffffff']]] : []),
  [['MADE WITH CLAUDE CODE', '#ffffff']],
  [['TITLE TYPE', '#a8b4d8'], ['PRESS START 2P BY CODEMAN38', '#ffffff']],
  [['FOR ANYONE WHO HAS CARRIED SOMEONE HOME', '#ffe0a0']],
  [['THANK YOU FOR PLAYING', '#ffffff']],
];
HC_T.up.fin = HC_T.up.credits + HC_CREDITS.length * (HC_CARD.in + HC_CARD.hold + HC_CARD.out) + 40;
const HC_FLY = (u) => ({x: u * u * 420, y: -u * 140 - u * u * 60});  // the Kestrel's way off, east and up (u 0 to 1)

// the Kestrel's canopy, cut from her picture once, and the cockpit under it
const HC_ART = {dome: null, pit: null};
function hcBake(){
  if(!ST_GOLD) stBake();                                            // (his gold helmet: game/stair-art.js)
  const src = KESTREL.getContext('2d').getImageData(0, 0, SHIP_W, SHIP_H).data;
  const dome = document.createElement('canvas'); dome.width = SHIP_W; dome.height = SHIP_H; const g = dome.getContext('2d');
  const pit = document.createElement('canvas'); pit.width = SHIP_W; pit.height = SHIP_H; const q = pit.getContext('2d');
  for(let y = 0; y < 24; y++) for(let x = 88; x < 136; x++){ if(!DOME(x, y)) continue; const i = (y * SHIP_W + x) * 4;
    g.fillStyle = `rgba(${src[i]},${src[i + 1]},${src[i + 2]},${src[i + 3] / 255})`; g.fillRect(x, y, 1, 1);
    q.fillStyle = y > 15 ? '#1a2232' : '#0a0e18'; q.fillRect(x, y, 1, 1); }
  for(let x = 104; x < 122; x++){ q.fillStyle = '#3a4458'; q.fillRect(x, 17, 1, 1); }   // the seat's back
  HC_ART.dome = dome; HC_ART.pit = pit;
}

// ── the state ──
function hcReset(L){
  L.t = 0; L.ph = 'door'; L.wipe = null; L.b = null; L.up = null; L.white = 1; L.her = {x: HC_DOOR.x + 10, y: HC_DOOR.y + 14}; L.ship = {x: 0, y: 0, k: 0};
  L.door = {open: 0, a: 1}; L.snap = null; L.ping = 0; L.title = 0; L.him = 0; L.dust = 0; L.skipHeld = true; L.tapped = false;
  HC_DOOR.t = 0; heavenClear();
  L.kids = []; for(let i = 1; i < stKidCount(); i++) L.kids.push({i, col: ST_KID_COLS[i % ST_KID_COLS.length], ph: i * 1.7, x: HC_DOOR.x + 10, y: HC_DOOR.y + 14, t: 0});   // the young: one per egg found
}
// the young (all but the orange, on his pack): out of the door with her, then round her, wherever she goes (the owner's, 2026-12-15)
function hcKids(L, snap){
  const H = L.her;
  for(const k of L.kids){ const ang = frame * 0.014 + k.ph, rx = 14 + (k.i % 3) * 7, ry = 6 + (k.i % 2) * 4, tx = H.x + Math.cos(ang) * rx, ty = H.y - 2 + Math.sin(ang * 1.3) * ry;
    if(snap){ k.x = tx; k.y = ty; continue; }
    if(L.ph === 'door' && L.t < HC_T.her[0] + k.i * 6){ k.x = HC_DOOR.x + 10; k.y = HC_DOOR.y + 14; continue; }   // (inside until she's out; then one by one)
    k.t++; const sp = Math.min(0.05, 0.012 + k.t * 0.0005); k.x += (tx - k.x) * sp; k.y += (ty - k.y) * sp; }
}
function hcDrawKids(L){
  const out = L.kids.filter(k => L.ph !== 'door' || L.t >= HC_T.her[0] + k.i * 6); if(!out.length) return;
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for(const k of out) stSoft(k.x, k.y + 2, 7, 0.22, parseInt(k.col[1].slice(1, 3), 16) + ',' + parseInt(k.col[1].slice(3, 5), 16) + ',' + parseInt(k.col[1].slice(5, 7), 16));
  ctx.restore(); ctx.imageSmoothingEnabled = sm;
  for(const k of out) stDrawKid(k);
}
function hcPlace(){ P.dir = 1; P.anim = 0; P.at = 0; P.vx = 0; P.x = HC_DOOR.x + 5; P.y = SH1_BED - P.h; camX = HC_A.cam.x; camY = HC_A.cam.y; }   // (after the engine's reset has placed him)
const hcEase = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const hcLerp = (a, b, u) => { const e = hcEase(u); return {x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e}; };
const hcHelmet = () => ({x: P.x + 9, y: P.y + P.h - STAND_H - 3});   // the glass, facing right

function hcTick(){
  const L = HC; L.t++; if(L.t === 1) hcPlace();
  if(L.ph === 'door') hcDoor(L);
  if(L.ph === 'beach') hcBeach(L);
  hcKids(L);
}
// the door: it opens from inside; she, then he; it closes; the wipe
function hcDoor(L){
  const t = L.t, T = HC_T;
  L.white = 1 - hcEase((t - T.white[0]) / (T.white[1] - T.white[0]));
  if(t >= T.signs && t < T.open[0]) HC_DOOR.t = Math.min(bonusFail(HC_DOOR) - 1, HC_DOOR.t + 1);   // her signs, lit from within, one by one
  if(t === T.signs) SND.sfx('chime', 0.9, 0, 0.5);
  if(t === T.open[0]) SND.sfx('hum', 0.7, 0, 0.5, 0.8);
  L.door.open = t < T.close[0] ? hcEase((t - T.open[0]) / (T.open[1] - T.open[0])) : 1 - hcEase((t - T.close[0]) / (T.close[1] - T.close[0]));
  if(t === T.close[1]) SND.sfx('land', 0.5, 0, 0.3);
  const D = HC_DOOR, mouth = {x: D.x + D.w / 2, y: D.y + 12}, over = {x: HC_A.stand + 20, y: 300};
  if(t >= T.her[0]) L.her = hcLerp(mouth, over, (t - T.her[0]) / (T.her[1] - T.her[0]));
  if(t >= T.her[1]) L.her = {x: over.x + Math.sin(frame * 0.02) * 2, y: over.y + Math.sin(frame * 0.035) * 2};
  if(t === T.her[0] + 20) SND.sfx('orb', 1.1, 0, 0.5);
  L.him = Math.max(0, Math.min(1, (t - T.him[0]) / (T.him[1] - T.him[0])));
  if(t === T.him[0]) SND.sfx('splash', 0.9, 0, 0.4);
  if(t >= T.walk[0] && P.x < HC_A.stand){ P.vx += (0.35 - P.vx) * 0.08; P.x = Math.min(HC_A.stand, P.x + P.vx);
    if(++P.at >= 9){ P.at = 0; P.anim = (P.anim + 1) % 8; if(P.anim % 4 === 0) SND.sfx('wade', 0.9 + Math.random() * 0.1, 0, 0.5); } }
  else if(t >= T.walk[0]){ P.vx = 0; P.anim = 0; }
  if(t === T.wipe[0]){ L.wipe = {t: 0, snap: L.snap || null}; hcToBeach(L); }   // (the door's last frame, kept as it was drawn: drawHCOverlay)
}
// the wipe's far side: the beach, the Kestrel; him at her nose, facing the sea; her by him
function hcToBeach(L){
  L.ph = 'beach'; L.b = {t: 0};
  P.x = HC_B.stand; P.y = 300 - P.h; P.dir = 1; P.anim = 0; P.vx = 0;
  L.her = {...HC_B.her}; camX = HC_B.cam.x; camY = HC_B.cam.y; hcKids(L, true);
}
function hcBeach(L){
  const W = L.wipe; if(W){ W.t++; if(W.t >= HC_T.wipe[1] - HC_T.wipe[0]) L.wipe = null; }
  const B = L.b, t = ++B.t, T = HC_T.b, hm = hcHelmet(), near = {x: hm.x + 16, y: hm.y - 16};
  if(!L.up){
    if(t < T.come[0]) L.her = {x: HC_B.her.x + Math.sin(frame * 0.02) * 2, y: HC_B.her.y + Math.sin(frame * 0.035) * 2};
    else L.her = hcLerp(HC_B.her, near, (t - T.come[0]) / (T.come[1] - T.come[0]));
    if(t >= T.come[1]) L.her = {x: near.x + Math.sin(frame * 0.02) * 0.6, y: near.y + Math.sin(frame * 0.035) * 0.6};
    if(t === T.reach[1]) SND.sfx('chime', 0.7, 0, 0.35);
    const act = K['ArrowUp'] || K['KeyW'] || K['Space'];
    if(t >= T.prompt && act && !L.actHeld){ L.up = {t: 0, from: {...L.her}}; SND.sfx('orb', 0.9, 0, 0.4); }
    L.actHeld = !!act; return; }
  const U = L.up, Tu = HC_T.up; let u = ++U.t;
  L.her = hcLerp(U.from, HC_B.after, u / 160);                                                // she lets go, drifts back over the shore
  if(u >= 160) L.her = {x: HC_B.after.x + Math.sin(frame * 0.02) * 2, y: HC_B.after.y + Math.sin(frame * 0.035) * 2};
  if(u === Tu.turn) P.dir = -1;
  if(u === Tu.dome[0]) SND.sfx('lever', 1.2, 0, 0.4);
  if(u >= Tu.jump[0] && u <= Tu.jump[1]){ const k = (u - Tu.jump[0]) / (Tu.jump[1] - Tu.jump[0]), pit = {x: HC_SHIP.x + HC_PIT.x - 4, y: HC_SHIP.y + HC_PIT.y - P.h};   // up onto her rim
    if(u === Tu.jump[0]) SND.sfx('jump', 1, 0, 0.5);
    P.x = HC_B.stand + (pit.x - HC_B.stand) * k; P.y = (300 - P.h) + (pit.y - (300 - P.h)) * k - Math.sin(k * Math.PI) * 18; }
  if(u === Tu.jump[1]) SND.sfx('step', 0.8, 0, 0.4);
  if(u === Tu.shut[1]) SND.sfx('lever', 0.8, 0, 0.4);
  if(u === Tu.fire){ SND.sfx('rumble', 0.8, 0, 0.6); }
  if(u >= Tu.fire && u < Tu.fly[0] + 40 && u % 3 === 0){ const fx = HC_SHIP.x + 60 + Math.random() * 80; parts.push({x: fx, y: 299, vx: (Math.random() - 0.5) * 2.4, vy: -0.6 - Math.random() * 1.2, life: 24 + Math.random() * 16 | 0, col: Math.random() < 0.5 ? '#e0c070' : '#f4e4b0'}); }
  L.ship.k = Math.max(0, Math.min(1, (u - Tu.fire) / 30));
  if(u >= Tu.rise[0]){ const r = hcEase((u - Tu.rise[0]) / (Tu.rise[1] - Tu.rise[0])); L.ship.y = -r * 36; L.ship.x = 0; }
  if(u === Tu.fly[0]) SND.sfx('rush', 0.8, 0, 0.6);
  if(u >= Tu.fly[0]){ const f = HC_FLY(Math.min(1.4, (u - Tu.fly[0]) / (Tu.fly[1] - Tu.fly[0]))); L.ship.x = f.x; L.ship.y = -36 + f.y; }
  if(u >= Tu.fly[0]){ const tx = L.her.x - VW / 2, ty = L.her.y - VH * 0.55; camX += (tx - camX) * 0.02; camY += (Math.max(0, Math.min(CAM_MAXY, ty)) - camY) * 0.02; }   // (it stays with her)
  if(u === Tu.ping){ L.ping = 1; SND.sfx('ping'); SND.setSong('home'); }
  if(L.ping > 0) L.ping++;
  L.title = Math.max(0, Math.min(1, (u - Tu.title[0]) / (Tu.title[1] - Tu.title[0])));
  { const k = !!(K['Space'] || K['Enter']), fresh = (k && !L.skipHeld) || L.tapped; L.skipHeld = k; L.tapped = false;   // (FIRE, once her tune is home: on to THE END)
    if(fresh && u >= Tu.resolve && u < Tu.fin - 1) U.t = u = Tu.fin; }
  if(u === Tu.fin){ gameover = true; win = true; overAt = frame; }
}
function hcPose(L){
  if(L.ph === 'door') return P.vx > 0 ? 'g_walk' + P.anim : L.t > HC_T.walk[1] ? 'g_look' : 'g_idle';
  const U = L.up; if(!U) return L.b.t > HC_T.b.come[0] ? 'g_look' : 'g_idle';
  const Tu = HC_T.up; return U.t < Tu.jump[0] ? 'g_idle' : 'jump';
}
// how much of him shows (fading in out of the door; dropping into the cockpit)
function hcHimA(L){ if(L.ph === 'door') return L.him; return hcInside(L) ? 0 : 1; }
const hcInside = L => !!(L.up && L.up.t > HC_T.up.jump[1]);          // in her cockpit (drawn with her: hcDrawShip)
const hcDomeOpen = L => { const U = L.up; if(!U) return 0; const Tu = HC_T.up; return U.t < Tu.shut[0] ? hcEase((U.t - Tu.dome[0]) / (Tu.dome[1] - Tu.dome[0])) : 1 - hcEase((U.t - Tu.shut[0]) / (Tu.shut[1] - Tu.shut[0])); };

// ── how it looks: the Landing's own sky, ground and water; the door; the Kestrel; him; her ──
function hcDrawShip(L){
  const s = L.ship, x = Math.round(HC_SHIP.x + s.x), y = Math.round(HC_SHIP.y + s.y), k = hcDomeOpen(L);
  if(s.k > 0){ const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.save(); ctx.globalCompositeOperation = 'lighter';   // her thruster: light
    const fx = x + 31, fy = y + 36, fl = 0.85 + 0.15 * Math.sin(frame * 0.7);
    stSoft(fx, fy, 14 * s.k * fl, 0.55 * s.k, '255,170,80'); stSoft(fx, fy, 5 * s.k, 0.9 * s.k, '255,240,200');
    ctx.save(); ctx.translate(fx - 10 * s.k, fy); ctx.scale(1, 0.18); stSoft(0, 0, 30 * s.k * fl, 0.5 * s.k, '140,230,255'); ctx.restore();
    ctx.restore(); ctx.imageSmoothingEnabled = sm; }
  ctx.drawImage(KESTREL, x, y);
  const inside = hcInside(L); if(k <= 0 && !inside) return;
  ctx.drawImage(HC_ART.pit, x, y);                                                     // the cockpit, open
  if(inside){ const s = Math.min(1, (L.up.t - HC_T.up.jump[1]) / 16), top = Math.round(-10 + 17 * hcEase(s));   // he drops into his seat, facing her nose
    ctx.drawImage(ST_GOLD.idleR, x + HC_PIT.x - 12, y + top);
    stJelly(x + HC_PIT.x - 8, y + top + 11, 7, 4, ST_KID_COLS[0], ST_KID_COLS[0][0], frame, 4);   // the youngling, still on his pack, peeping over the sill
    ctx.drawImage(KESTREL, 0, 21, SHIP_W, SHIP_H - 21, x, y + 21, SHIP_W, SHIP_H - 21); }   // (her hull, in front of all but his head)
  ctx.globalAlpha = inside && k < 1 ? 0.45 : 1;                                         // her canopy: glass, his gold helmet through it
  ctx.drawImage(HC_ART.dome, x - Math.round(14 * k), y - Math.round(2 * k)); ctx.globalAlpha = 1;
}
function hcDrawDoor(L){
  const D = HC_DOOR, o = L.door.open;
  if(o <= 0){ drawBonusDoor(D); return; }
  const hw = Math.round(D.w / 2 * (1 - o));
  ctx.fillStyle = '#2a2830'; ctx.fillRect(D.x - 1, D.y - 1, D.w + 2, D.h + 1);
  for(let y = 0; y < D.h; y++){ ctx.fillStyle = mixHex('#7ae8d4', '#f4fffc', Math.min(1, 0.35 + y / D.h)); ctx.fillRect(D.x, D.y + y, D.w, 1); }   // the light inside: her teal, whiter at its foot
  ctx.fillStyle = '#4a4652'; ctx.fillRect(D.x, D.y, hw, D.h); ctx.fillRect(D.x + D.w - hw, D.y, hw, D.h);
}
function hcDrawHer(L){
  if(L.ph === 'door' && L.t < HC_T.her[0]) return;                    // (inside, until the door opens)
  const H = L.her, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; stSoft(H.x, H.y + 2, 18, 0.32, '122,240,220'); stSoft(H.x, H.y, 10, 0.2, '255,206,110'); ctx.restore(); ctx.imageSmoothingEnabled = sm;
  stJelly(H.x, H.y - 2, 11, 5, JELLY_COL, '#f2c24a', frame, 9);
  plot(Math.round(H.x) - 5, Math.round(H.y) + 3, '#f2c24a'); plot(Math.round(H.x) + 5, Math.round(H.y) + 3, '#f2c24a');
}
function hcDrawHim(L){
  const a = hcHimA(L); if(a <= 0) return; const pose = hcPose(L), S = ST_GOLD, im = S[pose + (P.dir > 0 ? 'R' : 'L')] || S['idle' + (P.dir > 0 ? 'R' : 'L')];
  ctx.globalAlpha = a; ctx.drawImage(im, Math.round(P.x) - (P.dir > 0 ? 7 : 8), Math.round(P.y + P.h - STAND_H) - 8);
  const pk = stPack(); stJelly(pk.x, pk.y, 7, 4, ST_KID_COLS[0], ST_KID_COLS[0][0], frame, 4); ctx.globalAlpha = 1;   // the orange youngling, on his pack
}
// the touch: her tentacle laid on his glass; the youngling's, reaching for her
function hcDrawTouch(L){
  const B = L.b; if(!B || L.up) return; const T = HC_T.b, hm = hcHelmet(), H = L.her;
  const k = Math.max(0, Math.min(1, (B.t - T.reach[0]) / (T.reach[1] - T.reach[0]))); if(k <= 0) return;
  const x0 = Math.round(H.x) - 2, y0 = Math.round(H.y) + 4, x1 = hm.x, y1 = hm.y, n = 14;
  for(let i = 0; i <= Math.round(n * k); i++){ const u = i / n; plot(Math.round(x0 + (x1 - x0) * u - Math.sin(u * Math.PI) * 3), Math.round(y0 + (y1 - y0) * u), i === Math.round(n * k) ? '#f2c24a' : JELLY_COL[1]); }
  if(k >= 1){ const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    stSoft(x1, y1, 7, 0.35 + 0.1 * Math.sin(frame * 0.06), '255,214,120'); ctx.restore(); ctx.imageSmoothingEnabled = sm; }
  const j = Math.max(0, Math.min(1, (B.t - T.kid[0]) / (T.kid[1] - T.kid[0]))), pk = stPack(), c = ST_KID_COLS[0];
  for(let i = 1; i <= Math.round(5 * j); i++) plot(pk.x + 1 + i, pk.y - 1 - i, i === Math.round(5 * j) ? c[0] : c[1]);
}
function drawHCWorld(L){
  hcDrawShip(L);
  drawFissure(); hcDrawDoor(L);
  if(L.door.open > 0){ const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    stSoft(HC_DOOR.x + HC_DOOR.w / 2, HC_DOOR.y + HC_DOOR.h / 2, 16 + 16 * L.door.open, 0.4 * L.door.open, '160,255,230'); ctx.restore(); ctx.imageSmoothingEnabled = sm; }
  hcDrawHim(L);
}
function drawHCFront(L, cx, cy){
  ctx.save(); ctx.translate(-cx, -cy);
  drawWeed(SH1_WEED);
  hcDrawKids(L); hcDrawHer(L); hcDrawTouch(L);
  ctx.restore();
}
function drawHCOverlay(L){
  const cx = camX, cy = camY;
  if(L.b && L.b.t >= HC_T.b.prompt && !L.up){ ctx.globalAlpha = Math.min(1, (L.b.t - HC_T.b.prompt) / 40) * (0.7 + 0.3 * Math.sin(frame * 0.08));                                   // UP: over the cockpit
    const x = Math.round(HC_SHIP.x + HC_PIT.x - cx), y = Math.round(HC_SHIP.y - 6 - cy);
    ctx.fillStyle = '#8affe8'; ctx.fillRect(x - 2, y + 2, 5, 1); ctx.fillRect(x - 1, y + 1, 3, 1); ctx.fillRect(x, y, 1, 1);
    if(!TOUCH){ for(const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px('UP', x - 3 + a, y - 8 + b, '#0a1a1e'); px('UP', x - 3, y - 8, '#8affe8'); } ctx.globalAlpha = 1; }
  if(L.ping > 0){ const sx = L.her.x - cx, sy = L.her.y - cy;                                         // the sonar's ping, once: from her
    for(const off of [0, 25, 50]){ const r = (L.ping - off) * 2.2; if(r <= 0 || r > 260) continue;
      ctx.strokeStyle = `rgba(${off === 25 ? '242,194,74' : '120,255,200'},${Math.max(0, 1 - r / 260).toFixed(2)})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(Math.round(sx), Math.round(sy), r, 0, 7); ctx.stroke(); } }
  if(L.title > 0) hcDrawTitle(L.title);
  if(L.up) hcDrawCredits(L.up.t);
  if(L.ph === 'door' && L.t >= HC_T.wipe[0] - 12){                                                 // the door's last frames, kept for the wipe
    const c = L.snap || (L.snap = document.createElement('canvas')); c.width = ctx.canvas.width; c.height = ctx.canvas.height; c.getContext('2d').drawImage(ctx.canvas, 0, 0); }
  const W = L.wipe; if(W && W.snap){                                                               // the wipe: the door's last frame, swept away to the right
    { const k = hcEase(W.t / (HC_T.wipe[1] - HC_T.wipe[0])), s = ctx.canvas.width / VW, ex = Math.round(VW * k * s);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(W.snap, ex, 0, W.snap.width - ex, W.snap.height, ex, 0, W.snap.width - ex, W.snap.height); ctx.restore(); } }
  if(L.white > 0){ ctx.globalAlpha = L.white; ctx.fillStyle = 'rgb(252,251,248)'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
}
// the credits: a card at a time, fading, outlined against the sky and the sand
function hcCredit(u){ const k = u - HC_T.up.credits, n = HC_CARD.in + HC_CARD.hold + HC_CARD.out; if(k < 0) return null;
  const i = Math.floor(k / n); if(i >= HC_CREDITS.length) return null; const t = k - i * n;
  return {i, lines: HC_CREDITS[i], a: Math.min(1, t / HC_CARD.in, (n - t) / HC_CARD.out)}; }
function hcDrawCredits(u){
  const C = hcCredit(u); if(!C || gameover) return; const y0 = 166 - C.lines.length * 5;
  ctx.globalAlpha = Math.max(0, C.a);
  C.lines.forEach(([text, col], j) => hcOutlined(text, y0 + j * 10, col));
  ctx.globalAlpha = 1;
}
// the title, over her: the word and its 2, as on the title screen
function hcDrawTitle(a){
  const W = TITLE_LOGO.word, T2 = TITLE_LOGO.two, gap = 4, wide = W.width + gap + T2.width, lx = (VW - wide) >> 1, ly = 26, tx = lx + W.width + gap, ty = ly + ((W.height - T2.height) >> 1) - 3;
  ctx.globalAlpha = a; ctx.drawImage(W, lx, ly); ctx.drawImage(T2, tx, ty); ctx.globalAlpha = 1;
}

HC.play = {
  start: L => hcReset(L),
  tick: () => hcTick(),
  hold: () => true,                                                 // (it plays itself; Up, at the end, is read in hcBeach)
  hidePlayer: () => true,
  hideHUD: () => true,
  hideToast: () => true,
  final: true,                                                      // (no replaying the very last scene: engine/input.js)
  jumpLabel: () => { const L = HC; return L.b && L.b.t >= HC_T.b.prompt && !L.up ? 'UP' : null; },
  endDelay: () => 30,
  drawBackground: (cx, cy) => drawShallowsBackground(cx, cy),
  drawWorld: () => drawHCWorld(HC),
  drawFG: (cx, cy) => drawHCFront(HC, cx, cy),
  drawOverlay: () => drawHCOverlay(HC),
};

// the end: the title stays over her; then the title screen (game/hb2.js: the last level's FIRE goes to the title)
function drawHomecomingEnd(t){
  hcOutlined('THE END', 70, '#ffffff');                                       // (outlined, as the credits: it sat white on the cloud)
  if(t > 90 && (blink >> 4) & 1) hcOutlined(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 184, '#e8f4ff');
}
function hcOutlined(text, y, col){ const x = (VW - textW(text)) >> 1;
  for(const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) px(text, x + a, y + b, '#06101c'); px(text, x, y, col); }

// a tap on the screen in the credits: as FIRE (once her tune is home)
c.addEventListener('pointerup', e => { if(mode === 'play' && LEVEL === HC && HC.up && !paused && e.target === c) HC.tapped = true; });

// ═══ THE TEASER (the owner's, 2026-12-16): after THE END, one wordless shot, then the title. The Kestrel among the stars,
// his gold helmet in the glass and the orange youngling on his pack; she pings, in orange rings, the first time we've
// seen her do it, and far ahead something pings back. No "3": a promise, not a contract. FIRE or a tap skips it ═══
const TZ_T = {ping: 100, reply: 250, fade: [420, 480], end: 490, skip: 20};
const TZ = {t: 0, stars: null};
function tzStars(){ let s = 91; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({length: 90}, () => ({x: r() * VW, y: r() * VH, z: r() < 0.25 ? 2 : 1, b: 0.3 + r() * 0.7})); }
const TZ_PLANET = {x: VW - 46, y: 62, r: 13};
function tzLeave(){ mode = 'title'; titleT = 0; SND.setSong(GAME.titleSong); }
function tzShip(t){ return {x: Math.round(-40 + t * 0.16), y: 96 + Math.round(Math.sin(t * 0.02) * 2)}; }
function tzKid(t){ const s = tzShip(t); return {x: s.x + HC_PIT.x - 8, y: s.y + 18}; }
function tzRings(x, y, k, rgb){ for(const off of [0, 22, 44]){ const r = (k - off) * 1.6; if(r <= 0 || r > 200) continue;
  ctx.strokeStyle = `rgba(${rgb},${Math.max(0, 1 - r / 200).toFixed(2)})`; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), r, 0, 7); ctx.stroke(); } }
MODES.teaser = {
  update(){ const t = ++TZ.t;
    if(t === TZ_T.ping) SND.sfx('ping', 1.25, 0, 0.8);                                     // hers: higher, a child's
    if(t === TZ_T.reply) SND.sfx('ping', 0.75, 0.6, 0.45, 0.8);                            // the answer: lower, far off, to the right
    if(t >= TZ_T.end) tzLeave(); },
  key(e){ if(!e.repeat && TZ.t > TZ_T.skip && ['Space', 'Enter', 'Escape'].includes(e.code)) tzLeave(); },
  tap(){ if(TZ.t > TZ_T.skip) tzLeave(); },
  draw(){
    const t = TZ.t; ctx.fillStyle = '#02030a'; ctx.fillRect(0, 0, VW, VH);
    for(const S of TZ.stars){ const x = ((S.x - t * 0.06 * S.z) % VW + VW) % VW;            // the stars: two depths, drifting by
      ctx.globalAlpha = S.b * (S.z > 1 ? 1 : 0.6); ctx.fillStyle = S.z > 1 ? '#ffffff' : '#a8b4d8'; ctx.fillRect(Math.round(x), Math.round(S.y), 1, 1); }
    ctx.globalAlpha = 1;
    { const P0 = TZ_PLANET, sm0 = ctx.imageSmoothingEnabled;                             // far ahead: a world, lit from the upper left
      ctx.imageSmoothingEnabled = true; ctx.save(); ctx.globalCompositeOperation = 'lighter'; stSoft(P0.x - 2, P0.y - 2, P0.r + 9, 0.22, '90,150,255'); ctx.restore(); ctx.imageSmoothingEnabled = sm0;   // (its air: light, smooth)
      const SH = ['#0a0f2a', '#141c50', '#2a3a9a', '#3a5ac0', '#4a7ad8', '#8ac4f8', '#d8f4ff'];
      for(let y = -P0.r; y <= P0.r; y++) for(let x = -P0.r; x <= P0.r; x++){ const d = (x * x + y * y) / (P0.r * P0.r); if(d > 1) continue;
        const nz = Math.sqrt(1 - d), lit = (-0.62 * x / P0.r) + (-0.5 * y / P0.r) + 0.6 * nz;        // a sphere's light
        const k = Math.max(0, Math.min(SH.length - 1, Math.floor((lit + 0.35) * 4.2 + ((x + y) & 1) * 0.5)));   // (a dither on the bands' edges)
        ctx.fillStyle = SH[k]; ctx.fillRect(P0.x + x, P0.y + y, 1, 1); } }
    const s = tzShip(t), sm = ctx.imageSmoothingEnabled;                                  // the Kestrel, east, her thruster lit
    ctx.imageSmoothingEnabled = true; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    stSoft(s.x + 31, s.y + 36, 10, 0.5, '255,170,80'); stSoft(s.x + 31, s.y + 36, 4, 0.9, '255,240,200'); ctx.restore(); ctx.imageSmoothingEnabled = sm;
    ctx.drawImage(KESTREL, s.x, s.y); ctx.drawImage(HC_ART.pit, s.x, s.y);
    ctx.drawImage(ST_GOLD.idleR, s.x + HC_PIT.x - 12, s.y + 7);                           // him in his seat, his gold helmet
    const k = tzKid(t); stJelly(k.x, k.y, 7, 4, ST_KID_COLS[0], ST_KID_COLS[0][0], frame, 4);   // the youngling on his pack, peeping over the sill
    ctx.drawImage(KESTREL, 0, 21, SHIP_W, SHIP_H - 21, s.x, s.y + 21, SHIP_W, SHIP_H - 21);
    ctx.globalAlpha = 0.45; ctx.drawImage(HC_ART.dome, s.x, s.y); ctx.globalAlpha = 1;
    if(t >= TZ_T.ping){ const k0 = tzKid(TZ_T.ping); tzRings(k0.x, k0.y, t - TZ_T.ping, '255,150,60'); }       // hers: orange
    if(t >= TZ_T.reply) tzRings(TZ_PLANET.x, TZ_PLANET.y, t - TZ_T.reply, '220,240,255');                     // the answer
    const f = Math.max(0, Math.min(1, (t - TZ_T.fade[0]) / (TZ_T.fade[1] - TZ_T.fade[0])));
    const a = Math.max(f, Math.max(0, 1 - t / 40));                                       // (in from black, and out to it)
    if(a > 0){ ctx.fillStyle = `rgba(0,0,0,${a.toFixed(2)})`; ctx.fillRect(0, 0, VW, VH); }
  },
};
function openTeaser(){ mode = 'teaser'; TZ.t = 0; TZ.stars = TZ.stars || tzStars(); SND.setSong('hush'); }

// after the last scene, FIRE goes to the teaser, then the title (not on to the test area, which sits after it in LEVELS)
{ const on = advance; advance = function(){ if(LEVEL === HC && gameover && win){ openTeaser(); return; } on(); }; }
