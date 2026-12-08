// ═══ Hints and the guide arrow: the same rules in every level ═══
// The engine draws them (showToast, drawGuideArrow: shared with HOMEBOUND); this file decides when, so every
// HOMEBOUND 2 level behaves alike. A level only lists them:
//   L.hints  = [{x, text}]  each shown once, as he first passes x (left to right)
//   L.guides = [{x, y}]     places to head for, in order; y is ~24px above the ground, where the arrow hangs.
//   L.play.guideNext()      optional: returns a place (keep the same object while it stands), null, or undefined for the list
// The arrow is HOMEBOUND's yellow one. It points at the next place he hasn't reached, but only once he seems
// stuck: no new ground for GUIDE_WAIT frames. A player finding the way never sees it, so it never gives away a
// puzzle; a player who's lost gets a nudge. Once shown it stays until he gets there (stepping towards it used
// to count as new ground and switch it straight off).

const GUIDE_WAIT = 600;                     // 10 seconds without new ground
const GUIDE = {hinted: 0, best: 0, still: 0, shown: null};

function guideReset(){ GUIDE.hinted = 0; GUIDE.best = SPAWN ? SPAWN.x : 0; GUIDE.still = 0; GUIDE.shown = null; }

function guideNext(){                       // the first place to head for that he hasn't reached
  const own = LEVEL.play && LEVEL.play.guideNext ? LEVEL.play.guideNext() : undefined;   // a level can steer it (a puzzle's
  if(own !== undefined) return own;                                                       // next step); undefined: the list
  return (LEVEL.guides || []).find(g => GUIDE.best + 5 < g.x - 12) || null;
}

function guideUpdate(){                     // every frame of play
  const h = (LEVEL.hints || [])[GUIDE.hinted];
  if(h && P.x > h.x){ showToast(h.text, 200); GUIDE.hinted++; }
  if(P.x > GUIDE.best + 8){ GUIDE.best = P.x; GUIDE.still = 0; }   // new ground (a little at a time doesn't count as stuck)
  else GUIDE.still++;
}

function guideTarget(){                     // for GAME.guide: where the arrow points, or nothing
  if(gameover || paused || (typeof VIS !== 'undefined' && VIS.k > 0)) return null;
  const g = guideNext();
  if(GUIDE.shown && GUIDE.shown !== g){ GUIDE.shown = null; GUIDE.still = 0; }   // he got there: off, until he's stuck again
  if(!GUIDE.shown && GUIDE.still >= GUIDE_WAIT) GUIDE.shown = g;
  return GUIDE.shown ? {x: GUIDE.shown.x, y: GUIDE.shown.y} : null;
}
