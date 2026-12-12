// ═══ HOMEBOUND 2: the game's wiring ═══
// The list of areas, and GAME: the game-wide hooks the engine calls (see ARCHITECTURE.md).
// For now: the Shallows' four levels (the landing, the stacks, the spouts, the conch), the Reef's two (the crags, the coral), the Deep Run, then the test area; placeholder pickups, HUD and title.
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
  {L:DR, num:7, name:'THE DEEP RUN', password:'DEPTH', hint:'', song:'deeprun', drawEnd: t => drawDeepRunEnd(t),
   build(){ this.terrain = drTerrain(); }},
  {L:TA, num:8, name:'TEST AREA', password:'BENCH', hint:'THE WORKBENCH: A PLACE TO TRY THINGS', song:'deep',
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
  titleSong: 'shore',
  testPlay: true,                        // (the owner's, while it is being made) T on the title: any level, no password. Off for the finished game
  // picking up pearls, and reaching the way on
  tick: () => jellyTick(),                // Jelly's own state, every frame (game/jelly.js)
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
  drawBanners(){ const B = levelPlay(); if(!gameover && !(B.hidePauseBtn && B.hidePauseBtn()) && !(B.hold && B.hold())) drawEggTally(); },   // Jelly's eggs, ten dark ones lit as he finds them (game/kit.js)
  guide: () => guideTarget(),
  onReset(){ JELLY.bleach = 0; guideReset(); if(LEVEL.eggs) eggsReset(LEVEL.eggs); },
  drawEnd(t){
    if(CUR.drawEnd) return CUR.drawEnd(t);
    ctx.fillStyle = 'rgba(2,6,14,0.85)'; ctx.fillRect(60, 60, VW - 120, 70);
    pxc('TEST AREA CLEAR', 72, '#8affff');
    pxc(`PEARLS ${orbs.filter(o => o.got).length}/${orbs.length}`, 88, '#ffc060');
    pxc(`SCORE ${score}`, 100, '#ffffff');
    if(t > 60 && (blink >> 4) & 1) pxc(TOUCH ? 'TAP TO GO ON' : 'FIRE TO GO ON', 116, '#6a7498');
  },
  menuBackdrop(t){ drawTestBackground(0, 120); },
  drawTitle(t){
    drawTestBackground(t * 0.2 % 400, 120);
    pxs('HOMEBOUND', (VW - textW('HOMEBOUND') * 3) >> 1, 48, 3, ['#ffffff', '#c8f8ff', '#8affff', '#4ac8e0', '#2a8ab0']);
    pxs('2', (VW - 12) >> 1, 72, 3, ['#ffe0a0', '#ffc060', '#f09030', '#c06020', '#803010']);
    pxc('THE CALL OF THE OCEAN', 98, '#8affff');
    pxc('WORK IN PROGRESS', 112, '#4a5478');
    if((t >> 5) & 1) pxc(TOUCH ? 'TAP TO START' : 'PRESS FIRE TO START', 150, '#ffc060');
    if(TOUCH) drawBox(PASS_BTN, 'PASSWORD', false, t);                     // the way to a level's password (engine/menus.js)
    else pxc('P FOR PASSWORD', 164, '#8a94c8');
    if(GAME.testPlay){ if(TOUCH) drawBox(TEST_BTN, 'TEST PLAY', false, t); else pxc('T FOR TEST PLAY', 176, '#ffc060'); }   // while it is being made
  },
});

// start up: the title, with the first area ready behind it
loadLevel(0); reset(); mode = 'title';
startEngine();
