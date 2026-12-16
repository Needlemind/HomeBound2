// ═══ HOMEBOUND 2: the game's wiring ═══
// The list of areas, and GAME: the game-wide hooks the engine calls (see ARCHITECTURE.md).
// For now: the Shallows' four levels (the landing, the stacks, the spouts, the conch), the Reef's two (the crags, the coral), the Deep Run, the Wreck (its first chapter), then the test area; placeholder pickups and HUD. The title: game/title.js.
// Everything here is the sequel's to change; nothing in engine/ needs to.

// ── The cards: one panel, one place, every level's (the owner's, 2026-12-16) ──
// The lower band of the screen, clear of the action, edged and titled in the area's colour. A level opens on one (LEVEL n,
// its name, its password), as it's arrived at, never on a restart; the Wreck's and the Lost City's open on their first
// chapter's card instead, the password under it; their chapter cards are this panel too. A level that ends on a card
// ends on its name. The Garden, the Pool and the Homecoming have none: the white runs straight on.
const CARD_COL = {SHALLOWS: '#ffd84a', REEF: '#ff9a5a', DEEP: '#8affb4', WRECK: '#b4c8ff', CITY: '#b4e8e0'};
const CARD_BOX = {x: 60, y: 150, w: VW - 120};
// lines: [{t, col}], from the top; a: its opacity; white: drawn on the white (the Lost City's last)
function drawPlaceCard(lines, col, a = 1, white = false){
  const h = 7 + 9 * lines.length, B = CARD_BOX; ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.fillStyle = white ? 'rgba(236,238,240,0.7)' : 'rgba(2,6,14,0.85)'; ctx.fillRect(B.x, B.y, B.w, h);
  ctx.fillStyle = white ? '#c4ccd0' : col; ctx.fillRect(B.x, B.y, B.w, 1); ctx.fillRect(B.x, B.y + h - 1, B.w, 1);
  lines.forEach((L, i) => { if(L && L.t) pxc(L.t, B.y + 4 + 9 * i, L.col); });
  ctx.globalAlpha = 1;
}
const cardGoOn = (t, white) => ({t: t > 60 && (blink >> 4) & 1 ? (TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON') : '', col: white ? '#8a969c' : '#6a7498'});
// the end card: the level's name
function drawEndCard(t, white = false){ drawPlaceCard([{t: CUR.name, col: white ? '#56686e' : CUR.card}, cardGoOn(t, white)], CUR.card, 1, white); }
// the opening card: set as a level is begun (GAME.onBeginLevel), kept through that begin's reset and cleared by any
// later one (a restart); the hint a level begins with waits until it has gone
const OPEN_CARD = {in: 60, hold: 180, fade: 30};
let openCard = null;
const openCardA = () => { if(!openCard) return 0; const t = openCard.t - OPEN_CARD.in, T = OPEN_CARD;
  return t < 0 ? 0 : Math.min(1, t / T.fade, (T.fade * 2 + T.hold - t) / T.fade); };
function openCardTick(){
  const O = openCard; if(!O) return;
  if(CUR.chapters){ if(O.seen && !LEVEL.card) openCard = null; return; }         // (the Wreck's, the Lost City's: until their first chapter's card is done, after any tour)
  if(O.t === 0 && toastT > 0){ O.hint = toast; toastT = 0; }                       // (the Landing's: after the card)
  if(++O.t > OPEN_CARD.in + OPEN_CARD.hold + OPEN_CARD.fade * 2){ if(O.hint) showToast(O.hint, 240); openCard = null; }
}
function drawOpenCard(){ if(!openCard || CUR.chapters || !CUR.card) return;
  drawPlaceCard([{t: `LEVEL ${CUR.num}`, col: '#8a94c8'}, {t: CUR.name, col: CUR.card}, {t: `PASSWORD ${CUR.password}`, col: '#ffc060'}], CUR.card, openCardA()); }
// a chapter's card (the Wreck's, the Lost City's: their own timing), and on the level's opening its password under it
function drawChapterCard(chapter, a){
  const pw = openCard && CUR.chapters ? {t: `PASSWORD ${CUR.password}`, col: '#ffc060'} : null; if(pw) openCard.seen = true;
  drawPlaceCard([{t: CUR.name, col: CUR.card}, {t: chapter, col: '#e8e4ec'}, ...(pw ? [pw] : [])], CUR.card, a);
}

LEVELS.push(
  {L:SH1, card: CARD_COL.SHALLOWS, num:1, name:'THE LANDING', password:'BEACH', hint:'ARROWS MOVE. UP OR SPACE JUMPS', song:'shallows',
   build(){ this.terrain = buildShallowsTerrain(SH1); }, vistas: SH1_VISTAS},
  {L:SH2, card: CARD_COL.SHALLOWS, num:2, name:'THE STACKS', password:'WATCH', hint:'', song:'stacks',
   build(){ this.terrain = buildShallowsTerrain(SH2); }},
  {L:SH3, card: CARD_COL.SHALLOWS, num:3, name:'THE SPOUTS', password:'SPOUT', hint:'', song:'spouts', vistas: SH3_VISTAS,
   build(){ this.terrain = buildShallowsTerrain(SH3); }},
  {L:SH4, card: CARD_COL.SHALLOWS, num:4, name:'THE CONCH', password:'CONCH', hint:'', song:'conch',
   build(){ this.terrain = buildShallowsTerrain(SH4); }},
  {L:R1, card: CARD_COL.REEF, num:5, name:'THE CRAGS', password:'SWELL', hint:'', song:'crags', vistas: R1_VISTAS,
   build(){ this.terrain = r1Terrain(); }},
  {L:R2, card: CARD_COL.REEF, num:6, name:'THE CORAL', password:'CORAL', hint:'', song:'coral',
   build(){ this.terrain = r2Terrain(); }},
  {L:DR, card: CARD_COL.DEEP, num:7, name:'THE DEEP RUN', password:'DEPTH', hint:'', song:'deeprun', also:[{song:'white', name:'THE WHITE THEME'}],
   build(){ this.terrain = drTerrain(); }},
  {L:WK, card: CARD_COL.WRECK, chapters: true, num:8, name:'THE WRECK', password:'WRECK', hint:'', song:'shanty', also:[{song:'grey', name:'THE GREY THEME'}],
   build(){ this.terrain = wkTerrain(); for(let k = 0; k <= 5; k++) heroJellyAsh(1 + k / 5); }},   // (her greys, built now, not mid-play)
  {L:LC, card: CARD_COL.CITY, chapters: true, num:9, name:'THE LOST CITY', password:'VISTA', hint:'', song:'city', also:[{song:'black', name:'THE BLACK THEME'}], drawEnd: t => drawLostCityEnd(t), vistas: LC_VISTAS,
   build(){ this.terrain = lcTerrain(); for(let k = 0; k <= 5; k++){ heroJellyDark(k, 0); heroJellyDark(k, 1); } }},   // (her darks, built now, not mid-play)
  {L:GD, num:10, name:'THE GARDEN', password:'PETAL', hint:'', song:'garden', also:[{song:'flowerjb', name:'THE FLOWER THEME'}],   // (the password a stand-in: the owner's to choose)
   build(){ gdBake(); this.terrain = GD_ART.ground; }},
  {L:ST, num:11, name:'THE POOL', password:'STILL', hint:'', song:'stair', also:[{song:'gold', name:'THE GOLD THEME'}],   // (the password the owner's)
    build(){ stBake(); this.terrain = ST_ART.stair; }},
  {L:HC, num:12, name:'THE HOMECOMING', password:'JELLY', hint:'', song:'homecoming', also:[{song:'home', name:'HOME'}], drawEnd: t => drawHomecomingEnd(t),   // (the password the owner's)
   build(){ hcBake(); const E = LEVELS.find(l => l.L === SH1); if(!E.terrain) E.build(); this.terrain = E.terrain; }},
  {L:TA, num:13, name:'TEST AREA', password:'BENCH', hint:'THE WORKBENCH: A PLACE TO TRY THINGS', song:'crags', noJukebox: true, workbench: true,   // (workbench: off the level select till reached; its own end card)
   build(){ this.terrain = buildTestTerrain(TA); }},
);

function drawPearl(o){
  if(o.got) return;
  const bob = Math.round(Math.sin((frame + o.x) * 0.06) * 1.5), x = o.x, y = o.y + 4 + bob;
  ctx.fillStyle = '#04101a'; ctx.fillRect(x, y, 6, 6);
  ctx.fillStyle = '#8affff'; ctx.fillRect(x + 1, y + 1, 4, 4);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 1, y + 1, 2, 2);
}

Object.assign(GAME, {
  id: 'homebound2',                      // save keys: homebound2-best, homebound2-progress
  titleSong: 'title',
  testPlay: true,                        // (the owner's, while it is being made) T on the title: any level, no password. Off for the finished game
  // picking up pearls, and reaching the way on
  tick: () => { jellyTick(); heavenTick(); openCardTick(); },   // Jelly's own state, every frame (game/jelly.js); the old voice, heavenly (engine/vistas.js)
  goal(){
    orbs.forEach(o => {
      if(!o.got && ov(P.x, P.y, P.w, P.h, o.x - 1, o.y, 8, 11)){
        o.got = true; score += 100; burst(o.x + 3, o.y + 5, '#8affff', 6); SND.sfx('scrap');
      }
    });
    if(LEVEL.eggs) updateEggs(LEVEL.eggs);                   // Jelly's eggs (game/kit.js)
    guideUpdate();                                           // hints and the arrow (game/guide.js)
    const ex = LEVEL.exit;
    if(LEVEL.noExit) return;                                 // this level ends its own way
    if(ov(P.x, P.y, P.w, P.h, ex.x - 9, ex.y - 16, 18, 16)){
      gameover = true; win = true; overAt = frame; P.vx = 0;
      burst(ex.x, ex.y - 8, '#8affff', 24); SND.sfx('win');
    }
  },
  drawPickups(){
    orbs.forEach(drawPearl);
    if(LEVEL.eggs) drawEggs(LEVEL.eggs);
    if(LEVEL.noExit) return;
    const ex = LEVEL.exit;                                   // the way on: a marker post
    ctx.fillStyle = '#ffc060'; ctx.fillRect(ex.x - 1, ex.y - 16, 2, 16);
    if((frame >> 4) & 1){ ctx.fillStyle = '#fff0c0'; ctx.fillRect(ex.x - 2, ex.y - 18, 4, 3); }
  },
  drawHUD(){
    const got = orbs.filter(o => o.got).length;
    px(`PEARLS ${got}/${orbs.length}`, 6, 6, '#8affff');
    px(`SCORE ${score}`, 6, 14, '#c8d0ff');
  },
  drawBanners(){ const B = levelPlay(); if(!LEVEL.noTally && !gameover && !(B.hidePauseBtn && B.hidePauseBtn()) && !(B.hold && B.hold())) drawEggTally(); },   // Jelly's eggs, ten dark ones lit as he finds them (game/kit.js)
  drawTop(){ if(!paused && !gameover) drawOpenCard(); },   // the opening card: over the level's own fades and dark
  guide: () => guideTarget(),
  onBeginLevel(){ openCard = {t: 0, fresh: true}; },
  onReset(){ if(openCard && openCard.fresh) openCard.fresh = false; else openCard = null; JELLY.bleach = 0; JELLY.dark = 0; JELLY.helm = false; if(SND.lostCity){ SND.lostCity(0, 0); SND.lostCityThreat(0); if(SND.lostCityGlide) SND.lostCityGlide(0); } guideReset(); watchReset(); if(LEVEL.eggs) eggsReset(LEVEL.eggs); },
  drawEnd(t){
    if(CUR.drawEnd) return CUR.drawEnd(t);
    if(!CUR.workbench) return drawEndCard(t);                // every level's: its name (the Stacks and the Spouts showed TEST AREA CLEAR)
    ctx.fillStyle = 'rgba(2,6,14,0.85)'; ctx.fillRect(60, 60, VW - 120, 70);
    pxc('TEST AREA CLEAR', 72, '#8affff');
    pxc(`PEARLS ${orbs.filter(o => o.got).length}/${orbs.length}`, 88, '#ffc060');
    pxc(`SCORE ${score}`, 100, '#ffffff');
    if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 116, '#6a7498');
  },
  // the title, its backdrop and its options: game/title.js; the jukebox: game/jukebox.js
});

// start up: the title, with the first area ready behind it
loadLevel(0); reset(); mode = 'title';
startEngine();
