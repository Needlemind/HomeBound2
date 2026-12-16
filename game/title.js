// ═══ The title screen: HOMEBOUND's, carried across and made the sea's ═══
// The original's Amiga build (HOMEBOUND's game/title.js): a chrome logo, raster bars sweeping behind it, a glint
// running across the letters, the spaceman drifting down under his canopy, and a sine scroller along the bottom.
// The sequel's: the logo's lower half is the sea (the original's was the earth), and a big chrome 2 beside it in
// the original's sunset colours, the first game's earth carried in its numeral; the bars in the sea's colours and
// hers; the Shallows' sky and stacks drifting behind; Barnes under Jelly's bell in the middle of the screen,
// swaying (in the first game she carried him).
// Its options: start (or the level select, once a level is reached), P the password, J the jukebox
// (game/jukebox.js), T test play while it is being made; on a phone, boxes for each.

const TITLE_SUB = 'THIS TIME, HE CARRIES HER';                 // (the owner's, 2026-12-16: the game's heart, against the picture of her carrying him)

// ── the chrome logo: painted once (again when the font arrives), each letter lit from above, outlined in ink ──
// top: the palette above the waterline, bottom: below it; S the pixel size; most: the widest it may be
const LOGO_SKY = ['#1a1050', '#2a3a9a', '#4a7ad8', '#8ac4f8', '#d8f4ff', '#ffffff'];            // as the original's
const LOGO_SEA = ['#021018', '#06344a', '#0a6478', '#1a9aa8', '#4ae0c4', '#c0fff4'];            // the sequel's: Jelly's sea
const LOGO_SUN = ['#5a1c18', '#9a3c18', '#d87028', '#f8b050', '#ffe0a0', '#ffffff'];            // the 2: above
const LOGO_EARTH = ['#2a0c14', '#5a1c18', '#9a3c18', '#d87028', '#f8b050', '#fff0b0'];          // and below: the original's earth
let TITLE_FONT = false;
function titleGlyphs(text){                         // the letters as a mask: the Press Start 2P font if loaded, else the pixel font
  if(TITLE_FONT){
    const t = document.createElement('canvas'); t.width = text.length * 8 + 4; t.height = 10;
    const g = t.getContext('2d'); g.font = '8px "Press Start 2P"'; g.textBaseline = 'top'; g.fillStyle = '#fff'; g.fillText(text, 0, 1);
    const d = g.getImageData(0, 0, t.width, t.height).data;
    return {w: t.width, h: t.height, on: (x, y) => x >= 0 && y >= 0 && x < t.width && y < t.height && d[(y * t.width + x) * 4 + 3] > 127};
  }
  const grid = {}; let x0 = 0;
  for(const ch of text){ const r = (F[ch] || F[' ']).split(',');
    r.forEach((row, ry) => { for(let rx = 0; rx < row.length; rx++) if(row[rx] === '1') grid[(x0 + rx) + ',' + ry] = 1; });
    x0 += r[0].length + 1; }
  return {w: x0, h: 7, on: (x, y) => !!grid[x + ',' + y]};
}
function buildLogo(text, top, bottom, S, most){
  const G = titleGlyphs(text);
  let minx = 1e9, maxx = -1, miny = 1e9, maxy = -1;
  for(let y = 0; y < G.h; y++) for(let x = 0; x < G.w; x++) if(G.on(x, y)){ minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
  S = Math.max(1, Math.min(S, Math.floor((most - 7) / (maxx - minx + 1))));      // never wider than the screen allows
  const LW = (maxx - minx + 1) * S, LH = (maxy - miny + 1) * S, W = LW + 7, H = LH + 7;
  const M = (X, Y) => X >= 0 && Y >= 0 && X < LW && Y < LH && G.on(minx + Math.floor(X / S), miny + Math.floor(Y / S));
  const p = new Pix(W, H);
  for(let Y = 0; Y < H; Y++) for(let X = 0; X < W; X++){
    const lx = X - 2, ly = Y - 2;
    if(M(lx, ly)){
      const v = ly / LH; let pal, t;
      if(v < 0.52){ pal = top; t = 0.95 - v * 1.5; } else { pal = bottom; t = 0.15 + (v - 0.52) * 1.6; }
      if(!M(lx, ly - 1)) t = 1; else if(!M(lx - 1, ly)) t += 0.2;              // lit from above and the left
      if(!M(lx, ly + 1)) t = Math.min(t, 0.2); else if(!M(lx + 1, ly)) t -= 0.2;
      p.set(X, Y, ramp(pal, t, X, Y));
    } else if(M(lx - 1, ly) || M(lx + 1, ly) || M(lx, ly - 1) || M(lx, ly + 1) || M(lx - 1, ly - 1) || M(lx + 1, ly + 1)) p.set(X, Y, '#06040c');
    else if(M(lx - 3, ly - 3) || M(lx - 2, ly - 3)) p.set(X, Y, '#14061c');     // its shadow, down and right
  }
  return p.done();
}
const TITLE_LOGO = {};
function titleLogos(){
  TITLE_LOGO.word = buildLogo('HOMEBOUND', LOGO_SKY, LOGO_SEA, 3, 236);
  TITLE_LOGO.two = buildLogo('2', LOGO_SUN, LOGO_EARTH, 5, 60);
  TITLE_LOGO.wordInk = titleInkOnly(TITLE_LOGO.word); TITLE_LOGO.twoInk = titleInkOnly(TITLE_LOGO.two);
}
function titleInkOnly(src){                         // the outline alone, laid back over the glint so only the faces shine
  const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
  const g = cv.getContext('2d'); g.drawImage(src, 0, 0);
  const im = g.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for(let i = 0; i < d.length; i += 4) if(!(d[i] === 6 && d[i + 1] === 4 && d[i + 2] === 12)) d[i + 3] = 0;
  g.putImageData(im, 0, 0); return cv;
}
titleLogos();
if(document.fonts && document.fonts.load)
  document.fonts.load('8px "Press Start 2P"').then(f => { if(f && f.length){ TITLE_FONT = true; titleLogos(); } }).catch(() => {});

// a glint running across a logo, white on the letters' faces only
const TITLE_SCRATCH = document.createElement('canvas');
function drawGlinted(img, ink, x, y, gx){
  ctx.drawImage(img, x, y);
  if(gx < -12 || gx > img.width + img.height) return;
  TITLE_SCRATCH.width = img.width; TITLE_SCRATCH.height = img.height;
  const g = TITLE_SCRATCH.getContext('2d');
  g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#ffffff';
  for(let r = 0; r < img.height; r++) g.fillRect(gx - r * 0.5, r, 3, 1);
  g.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.85; ctx.drawImage(TITLE_SCRATCH, x, y); ctx.globalAlpha = 1;
  ctx.drawImage(ink, x, y);
}

// ── the copper bars: hers, the deep's, the sunset's ──
const TITLE_BARS = [['#ffffff', '#a8fff0', '#4ae0c4', '#1a8a80', '#082a2c'],
                    ['#ffffff', '#80e0ff', '#2090d0', '#104880', '#081830'],
                    ['#ffffff', '#ffb060', '#d06020', '#803010', '#301008']];
function drawTitleBars(t, y0, amp){
  TITLE_BARS.forEach((b, i) => { const y = Math.round(y0 + Math.sin(t * 0.03 + i * 2.1) * amp);
    for(let k = -4; k <= 4; k++){ ctx.fillStyle = b[Math.abs(k)]; ctx.fillRect(0, y + k, VW, 1); } });
}

// ── behind it all: the Shallows' sky and stacks, drifting, and the sea ──
function drawTitleSea(t){
  drawShallowsBackground(600 + Math.sin(t * 0.0012) * 500, 250);
  const g = ctx.createLinearGradient(0, 0, 0, VH);                                 // darker at the top for the logo, and at the foot
  g.addColorStop(0, 'rgba(2,6,20,0.72)'); g.addColorStop(0.45, 'rgba(2,6,20,0.25)'); g.addColorStop(1, 'rgba(2,6,20,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
}
GAME.menuBackdrop = t => drawTitleSea(t);
GAME.menuBars = t => drawTitleBars(t, 23, 1);                     // every menu's heading: the copper under it (engine/menus.js)

// ── the scroller ──
// the story as far as the game tells it before it's played (never her eggs, which it never explains), then how to play:
// the keys on a keyboard, the buttons on a touch screen
const TITLE_STORY = '          BARNES IS BACK.  THIS TIME HE CAME DOWN ON PURPOSE, ON A WORLD OF WATER...  ' +
  'JELLY, THE JELLYFISH WHO CARRIED HIM HOME, IS SICK.  THIS IS HER WORLD, AND WHAT SHE NEEDS LIES SCATTERED ACROSS IT, ' +
  'FROM THE SHALLOWS TO THE DEEP.  IN THE FIRST GAME SHE CARRIED HIM.  NOW IT IS HIS TURN...          ';
const TITLE_SCROLL = TITLE_STORY + (TOUCH
  ? 'THE ARROWS MOVE.  JUMP JUMPS.  TAP DOWN TO CROUCH, CRAWL AND CARRY, AND TAP IT AGAIN TO STAND.          '
  : 'ARROWS OR WASD TO MOVE.  SPACE TO JUMP.  DOWN TO CROUCH, CRAWL AND CARRY.  ESC TO PAUSE.  M TURNS THE MUSIC ON AND OFF.  ' +
    'J FOR THE JUKEBOX.          ');
const TITLE_SCROLL_COLS = ['#ffffff', '#c0fff4', '#4ae0c4', '#1a9aa8', '#0a6478'];
const charW = ch => ((F[ch] || F[' ']).split(',')[0].length + 1) * 2;
const TITLE_SCROLL_W = [...TITLE_SCROLL].reduce((w, ch) => w + charW(ch), 0);
function drawTitleScroller(t, y0){
  let x = VW - (t * 1.1) % (TITLE_SCROLL_W + VW);
  for(const ch of TITLE_SCROLL){
    if(x > -10 && x < VW) pxs(ch, Math.round(x), Math.round(y0 + Math.sin((x + t * 2) * 0.045) * 6), 2, TITLE_SCROLL_COLS);
    x += charW(ch);
  }
}

// ── the buttons (phones): the jukebox left, the password right (engine/menus.js) ──
const JUKE_BTN = {x: 6, y: 150, w: 56, h: 11};   // (left, matching the password box at the right; the middle one, test play, is behind its password now)

GAME.drawTitle = t => {
  drawTitleSea(t);
  drawTitleBars(t, 44, 16);                                        // the bars stay in the logo's band, clear of the subtitle
  // the logo: the word, and the big 2 beside it, rising past its letters
  const W = TITLE_LOGO.word, T2 = TITLE_LOGO.two, gap = 4, wide = W.width + gap + T2.width;
  const lx = (VW - wide) >> 1, bob = Math.round(Math.sin(t * 0.04) * 2), ly = 30 + bob;
  const tx = lx + W.width + gap, ty = ly + ((W.height - T2.height) >> 1) - 3 + Math.round(Math.sin(t * 0.04 + 1.2) * 2);
  const gx = (t * 3) % 520 - 100;
  drawGlinted(W, TITLE_LOGO.wordInk, lx, ly, gx);
  drawGlinted(T2, TITLE_LOGO.twoInk, tx, ty, gx - (tx - lx));
  pxc(TITLE_SUB, 74, '#8ad0ff');
  // Barnes in the middle, under her bell: hanging on, swaying slowly as she drifts, the bell a beat ahead of him
  { const sway = Math.sin(t * 0.015), hx = (VW >> 1) - 5 + sway * 12, hy = 110 + Math.sin(t * 0.03) * 1.5;
    drawCanopy(hx + 5 + Math.sin(t * 0.015 + 0.5) * 2, hy - 26, 26, 11, 6, {x: hx + 5, y: hy - 1});
    ctx.drawImage(HERO.hangR, Math.round(hx) - 7, Math.round(hy) - 8); }
  // what to press
  const best = bestLevel();
  if((t >> 5) & 1) pxc(best > 0 ? (TOUCH ? 'TAP TO CHOOSE A LEVEL' : 'PRESS FIRE TO CHOOSE A LEVEL') : (TOUCH ? 'TAP TO START' : 'PRESS FIRE TO START'), 136, '#ffffff');
  if(!SND.running && !TOUCH) pxc('PRESS ANY KEY FOR SOUND', 146, '#8a94c8');
  if(TOUCH){
    drawBox(PASS_BTN, 'PASSWORD', false, t);
    drawBox(JUKE_BTN, 'JUKEBOX', false, t, '#8affe8');
    if(GAME.testPlay) drawBox(TEST_BTN, 'TEST PLAY', false, t, '#ffc060');
  } else {
    const opts = ['P PASSWORD', 'J JUKEBOX', ...(GAME.testPlay ? ['T TEST PLAY'] : [])];
    pxc(opts.join('     '), 157, '#8a94c8');
  }
  drawTitleScroller(t, 174);
};
GAME.titleKey = e => { if(e.code === 'KeyJ'){ openJukebox(); return true; } return false; };
GAME.titleTap = p => { if(inBox(p, JUKE_BTN, 4)){ openJukebox(); return true; } return false; };
