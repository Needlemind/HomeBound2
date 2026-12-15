// ═══ HOMEBOUND 2: the game's wiring ═══
// The list of areas, and GAME: the game-wide hooks the engine calls (see ARCHITECTURE.md).
// For now: the Shallows' four levels (the landing, the stacks, the spouts, the conch), the Reef's two (the crags, the coral), the Deep Run, the Wreck (its first chapter), then the test area; placeholder pickups and HUD. The title: game/title.js.
// Everything here is the sequel's to change; nothing in engine/ needs to.

LEVELS.push(
  {L:SH1, num:1, name:'THE LANDING', password:'BEACH', hint:'ARROWS MOVE. UP OR SPACE JUMPS', song:'shallows',
   build(){ this.terrain = buildShallowsTerrain(SH1); }, drawEnd: t => drawLandingEnd(t), vistas: SH1_VISTAS},
  {L:SH2, num:2, name:'THE STACKS', password:'WATCH', hint:'', song:'stacks',
   build(){ this.terrain = buildShallowsTerrain(SH2); }},
  {L:SH3, num:3, name:'THE SPOUTS', password:'SPOUT', hint:'', song:'spouts', vistas: SH3_VISTAS,
   build(){ this.terrain = buildShallowsTerrain(SH3); }},
  {L:SH4, num:4, name:'THE CONCH', password:'CONCH', hint:'', song:'conch', drawEnd: t => drawConchEnd(t),
   build(){ this.terrain = buildShallowsTerrain(SH4); }},
  {L:R1, num:5, name:'THE CRAGS', password:'SWELL', hint:'', song:'crags', drawEnd: t => drawCragsEnd(t), vistas: R1_VISTAS,
   build(){ this.terrain = r1Terrain(); }},
  {L:R2, num:6, name:'THE CORAL', password:'CORAL', hint:'', song:'coral', drawEnd: t => drawReefEnd(t),
   build(){ this.terrain = r2Terrain(); }},
  {L:DR, num:7, name:'THE DEEP RUN', password:'DEPTH', hint:'', song:'deeprun', also:[{song:'white', name:'THE WHITE THEME'}], drawEnd: t => drawDeepRunEnd(t),
   build(){ this.terrain = drTerrain(); }},
  {L:WK, num:8, name:'THE WRECK', password:'WRECK', hint:'', song:'shanty', also:[{song:'grey', name:'THE GREY THEME'}], drawEnd: t => drawWreckEnd(t),
   build(){ this.terrain = wkTerrain(); for(let k = 0; k <= 5; k++) heroJellyAsh(1 + k / 5); }},   // (her greys, built now, not mid-play)
  {L:LC, num:9, name:'THE LOST CITY', password:'VISTA', hint:'', song:'city', also:[{song:'black', name:'THE BLACK THEME'}], drawEnd: t => drawLostCityEnd(t), vistas: LC_VISTAS,
   build(){ this.terrain = lcTerrain(); for(let k = 0; k <= 5; k++){ heroJellyDark(k, 0); heroJellyDark(k, 1); } }},   // (her darks, built now, not mid-play)
  {L:GD, num:10, name:'THE GARDEN', password:'PETAL', hint:'', song:'garden', also:[{song:'flowerjb', name:'THE FLOWER THEME'}],   // (the password a stand-in: the owner's to choose)
   build(){ gdBake(); this.terrain = GD_ART.ground; }},
  {L:ST, num:11, name:'THE POOL', password:'ASCEND', hint:'', song:'stair', also:[{song:'gold', name:'THE GOLD THEME'}],   // (the password a stand-in: the owner's to choose)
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
  tick: () => { jellyTick(); heavenTick(); },   // Jelly's own state, every frame (game/jelly.js); the old voice, heavenly (engine/vistas.js)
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
  guide: () => guideTarget(),
  onReset(){ JELLY.bleach = 0; JELLY.dark = 0; JELLY.helm = false; if(SND.lostCity){ SND.lostCity(0, 0); SND.lostCityThreat(0); if(SND.lostCityGlide) SND.lostCityGlide(0); } guideReset(); watchReset(); if(LEVEL.eggs) eggsReset(LEVEL.eggs); },
  drawEnd(t){
    if(CUR.drawEnd) return CUR.drawEnd(t);
    if(!CUR.workbench){                                      // a level with no card of its own: its name, as the Crags' and the Deep Run's
      ctx.fillStyle = 'rgba(2,6,14,0.85)'; ctx.fillRect(60, 150, VW - 120, 34);   // (the Stacks and the Spouts showed TEST AREA CLEAR)
      pxc(CUR.name, 156, '#8affff');
      if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 170, '#6a7498');
      return; }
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
