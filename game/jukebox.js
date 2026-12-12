// ═══ The jukebox: every level's song, from the title, without playing the levels ═══
// J on the title (a JUKEBOX box on a phone; game/title.js). The tracks are the title's song, then each level's own,
// in the order the levels come (LEVELS, game/hb2.js: a level marked noJukebox, the workbench, is left out; a song
// two levels share is listed once). A level's song opens once the level has been reached (the save's furthest
// level), so the list never gives away what's ahead; while the game is being made (GAME.testPlay) every song is
// open. Its own mode (MODES.jukebox: the engine's full-screen modes): Up and Down choose, Enter, Space or Right
// play, Esc or Left back to the title; on a phone, tap a song, or BACK. Under the list, the music's own spectrum
// (SND.spectrum, game/audio.js): bars in the copper's colours, their peaks falling slowly.
// The songs a level scripts are set here: the coral room's lit (SND.coralMusic), his air full (SND.conchAir: the
// conch's heartbeat steady, the crags' water clear), the Deep Run's at its height (SND.deepRunMusic, once it's in).
// Leaving puts the title's song back.

const JB = {cur: 0, playing: 0, at: 0, loud: 0, peaks: new Float32Array(32), bins: new Uint8Array(256)};
function jukeTracks(){
  const out = [{song: GAME.titleSong, name: 'THE TITLE', note: 'FROM HOMEBOUND', lvl: -1}], seen = {[GAME.titleSong]: 1};
  LEVELS.forEach((E, i) => { if(E.noJukebox || !E.song || seen[E.song]) return; seen[E.song] = 1;
    out.push({song: E.song, name: E.name, note: `LEVEL ${E.num}`, lvl: i}); });
  return out;
}
const jukeOpen = T => !!GAME.testPlay || T.lvl <= bestLevel();
function openJukebox(){ mode = 'jukebox'; titleT = 0; JB.cur = JB.playing = 0; JB.at = frame; JB.peaks.fill(0); JB.loud = 0; SND.sfx('step'); }
function jukePlay(i){
  const T = jukeTracks()[i]; if(!T || !jukeOpen(T)) return;
  SND.conchAir(1, false); SND.coralMusic(T.song === 'coral' ? 1 : 0);
  if(SND.deepRunMusic) SND.deepRunMusic(T.song === 'deeprun' ? 1 : 0, 4);   // the Deep Run's: at its height (once it's in)
  SND.setSong(T.song); JB.playing = i; JB.at = frame;
}
function jukeLeave(){ SND.coralMusic(0); if(SND.deepRunMusic) SND.deepRunMusic(0, 1); SND.setSong(GAME.titleSong); mode = 'title'; titleT = 0; }

const JB_VIS = 7;                                       // rows shown; more scroll, the window following the choice
const jbTop = n => Math.max(0, Math.min(JB.cur - 3, n - JB_VIS));
const JB_ROW = slot => ({x: 48, y: 32 + slot * 11, w: VW - 96, h: 10});
const JB_BACK = {x: (VW - 44) >> 1, y: 160, w: 44, h: 11};
MODES.jukebox = {
  update(){ titleT++; },
  key(e){
    if(e.repeat && !/Arrow/.test(e.code)) return;
    const k = e.code, n = jukeTracks().length;
    if(k === 'Escape' || k === 'ArrowLeft' || k === 'KeyJ') jukeLeave();
    else if(k === 'ArrowUp' || k === 'KeyW'){ JB.cur = (JB.cur + n - 1) % n; SND.sfx('step'); }
    else if(k === 'ArrowDown' || k === 'KeyS'){ JB.cur = (JB.cur + 1) % n; SND.sfx('step'); }
    else if(k === 'Enter' || k === 'Space' || k === 'ArrowRight') jukePlay(JB.cur);
    else if(k === 'KeyM') showToast(SND.toggleMusic() ? 'MUSIC ON' : 'MUSIC OFF');
  },
  tap(e){
    if(e.target !== c) return;
    const p = canvasXY(e);
    if(inBox(p, JB_BACK, 3)){ jukeLeave(); return; }
    const n = jukeTracks().length, top = jbTop(n);
    for(let s = 0; s < Math.min(JB_VIS, n); s++) if(inBox(p, JB_ROW(s), 1)){ JB.cur = top + s; jukePlay(top + s); return; }
  },
  draw(){
    const t = titleT;
    dimTitleBg(t);
    drawTitleBars(t, 23, 1);                                                    // the copper under the heading, never through it
    pxs('JUKEBOX', (VW - textW('JUKEBOX') * 2) >> 1, 5, 2, ['#ffffff', '#c0fff4', '#4ae0c4', '#1a9aa8', '#0a6478']);
    const tracks = jukeTracks();
    const top = jbTop(tracks.length);
    tracks.forEach((T, i) => {
      if(i < top || i >= top + JB_VIS) return;
      const b = JB_ROW(i - top), open = jukeOpen(T), sel = i === JB.cur, on = i === JB.playing;
      if(sel){ ctx.fillStyle = 'rgba(26,42,80,0.9)'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = (t >> 4) & 1 ? '#ff6ae0' : '#3a4a80'; ctx.fillRect(b.x, b.y + b.h - 1, b.w, 1); }
      px(String(i + 1).padStart(2, '0'), b.x + 4, b.y + 3, open ? '#ffc060' : '#3a4268');
      px(open ? T.name : '? ? ?', b.x + 22, b.y + 3, open ? (on ? '#8affe8' : '#ffffff') : '#3a4268');
      if(open) px(T.note, b.x + b.w - 4 - textW(T.note), b.y + 3, on ? '#4ae0c4' : '#5a6898');
      if(on && open) for(let k = 0; k < 3; k++){                                   // playing: three little bars, bouncing
        const h = 2 + Math.round(Math.abs(Math.sin(t * 0.18 + k * 1.7)) * 4);
        ctx.fillStyle = '#4ae0c4'; ctx.fillRect(b.x - 10 + k * 3, b.y + 8 - h, 2, h); }
    });
    const arrow = (y, dir) => { ctx.fillStyle = (t >> 4) & 1 ? '#ffc060' : '#8a6030';    // more above, or below
      for(let k = 0; k < 3; k++) ctx.fillRect(VW - 44 - k, y + (dir < 0 ? k : 2 - k), 1 + 2 * k, 1); };
    if(top > 0) arrow(29, -1);
    if(top + JB_VIS < tracks.length) arrow(32 + JB_VIS * 11, 1);
    // now playing, and for how long
    const T = tracks[JB.playing], secs = Math.floor((frame - JB.at) / 60);
    const y0 = 32 + JB_VIS * 11 + 6;
    pxc(`NOW PLAYING   ${T.name}   ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, y0, '#8affff');
    // the spectrum: 32 bars over the music's bands, low to high
    const live = SND.spectrum(JB.bins), n = 32, bw = 6, gap = 2, x0 = (VW - n * (bw + gap) + gap) >> 1, base = y0 + 40, hmax = 30;
    const band = i => { const lo = Math.round(Math.pow(100, i / n)), hi = Math.max(lo, Math.round(Math.pow(100, (i + 1) / n)) - 1);
      let m = 0; if(live) for(let k = lo; k <= hi; k++) m = Math.max(m, JB.bins[k]); return m; };   // bands on a log scale, about 90Hz to 9kHz
    const bands = Array.from({length: n}, (_, i) => band(i));
    JB.loud = Math.max(Math.max(...bands), JB.loud * 0.997);                     // a slow gain: the loudest band lately fills its bar,
    const full = Math.max(150, JB.loud * 1.08);                                  // so a quiet song and a loud one both move
    for(let i = 0; i < n; i++){
      const v = Math.min(1, bands[i] / full);
      const h = Math.round(v * hmax); JB.peaks[i] = Math.max(h, JB.peaks[i] - 0.35);
      for(let y = 0; y < h; y++){ const k = y / hmax;                               // the copper's colours, bottom to top
        ctx.fillStyle = k < 0.35 ? '#1a8a80' : k < 0.6 ? '#4ae0c4' : k < 0.85 ? '#a8fff0' : '#ffffff';
        ctx.fillRect(x0 + i * (bw + gap), base - 1 - y, bw, 1); }
      ctx.fillStyle = '#ffb060'; ctx.fillRect(x0 + i * (bw + gap), base - 2 - Math.round(JB.peaks[i]), bw, 1);
      ctx.fillStyle = '#0a2a34'; ctx.fillRect(x0 + i * (bw + gap), base, bw, 1);
    }
    if(!live) pxc(TOUCH ? 'TAP A SONG FOR SOUND' : 'PRESS ANY KEY FOR SOUND', base - 14, '#5a6898');
    drawBox(JB_BACK, 'BACK', false, t);
    pxc(TOUCH ? 'TAP A SONG TO PLAY IT' : 'UP DOWN TO CHOOSE   ENTER TO PLAY   ESC BACK', 186, '#8a94c8');
  },
};
