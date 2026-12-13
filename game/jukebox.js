// ═══ The jukebox: every level's song, from the title, without playing the levels ═══
// J on the title (a JUKEBOX box on a phone; game/title.js). The tracks are the title's song, then each level's own,
// in the order the levels come (LEVELS, game/hb2.js: a level marked noJukebox, the workbench, is left out; a song
// two levels share is listed once). A level's song opens once the level has been reached (the save's furthest
// level), so the list never gives away what's ahead; while the game is being made (GAME.testPlay) every song is
// open. Its own mode (MODES.jukebox: the engine's full-screen modes): Up and Down choose, Enter, Space or Right
// play, Esc or Left back to the title; on a phone, tap a song, or BACK. Under the list, the music's own spectrum
// (SND.spectrum, game/audio.js): bars in the copper's colours, their peaks falling slowly.
// The songs a level scripts are set here: the coral room's lit (SND.coralMusic), his air full (SND.conchAir: the
// conch's heartbeat steady, the crags' water clear), the Deep Run's at its height (SND.deepRunMusic, once it's in), the white theme whole (SND.white(2)).
// A level's other songs (LEVELS' also) follow its own: the Deep Run's white theme.
// Leaving puts the title's song back.
// After them, while the game is being made (GAME.testPlay), each song again as its NEW version (`<song>_new`, the
// score rewritten: game/score.js), to hear against the old; and a switch (N, or its box) that has the levels play the
// new music too (SND.newMusic, kept in the save's storage), so they can be heard where they belong.

const JB = {cur: 0, playing: 0, loud: 0, scroll: 0, vel: 0, drag: null, peaks: new Float32Array(32), bins: new Uint8Array(256)};
function jukeTracks(){
  const out = [{song: GAME.titleSong, name: 'HOMEBOUND 2', note: 'THE THEME', lvl: -1}], seen = {[GAME.titleSong]: 1};
  LEVELS.forEach((E, i) => { if(E.noJukebox || !E.song || seen[E.song]) return; seen[E.song] = 1;
    out.push({song: E.song, name: E.name, note: `LEVEL ${E.num}`, lvl: i});
    (E.also || []).forEach(A => { if(seen[A.song]) return; seen[A.song] = 1;              // a level's other songs (also):
      out.push({song: A.song, name: A.name, note: `LEVEL ${E.num}`, lvl: i}); }); });     // the white theme, from the Deep Run
  if(GAME.testPlay) out.slice().forEach(T => { if(SND.songLength(T.song + '_new'))               // the new versions, on trial
    out.push({song: T.song + '_new', name: T.name, note: 'NEW', lvl: T.lvl, fx: true}); });
  return out;
}
const jukeOpen = T => !!GAME.testPlay || (!T.fx && T.lvl <= bestLevel());
function openJukebox(){ mode = 'jukebox'; titleT = 0; JB.cur = JB.playing = 0; JB.scroll = JB.vel = 0; JB.drag = null; JB.peaks.fill(0); JB.loud = 0; SND.sfx('step'); }
function jukePlay(i){
  const T = jukeTracks()[i]; if(!T || !jukeOpen(T)) return;
  const S = T.song.replace(/_new$/, '');                                    // (a new version is set as its song)
  SND.conchAir(1, false); SND.coralMusic(S === 'coral' ? 1 : 0);
  if(SND.deepRunMusic) SND.deepRunMusic(S === 'deeprun' ? 1 : 0, 4);       // the Deep Run's: at its height (once it's in)
  if(SND.white) SND.white(S === 'white' ? 2 : 0);                          // the white theme: whole, as at the mural
  if(SND.shanty) SND.shanty(S === 'shanty' ? 2 : 0);                       // the shanty: the whole crew
  if(!SND.musicOn){ SND.toggleMusic(); showToast('MUSIC ON'); }          // choosing a song is asking to hear it
  SND.setSong(T.song, true); JB.playing = i;                                // (exactly this one, old or new)
}
// the levels' music, old or new (test play): remembered between visits
const JB_NEW = () => TOUCH ? {x: VW - 110, y: 4, w: 104, h: 14} : {x: (VW >> 1) + 30, y: 160, w: 104, h: 11};
function jbNewMusic(){ SND.newMusic = !SND.newMusic; try { localStorage.setItem('hb2.newMusic', SND.newMusic ? '1' : ''); } catch(e){}
  showToast(SND.newMusic ? 'LEVELS PLAY THE NEW MUSIC' : 'LEVELS PLAY THE OLD MUSIC'); SND.sfx('step'); }
addEventListener('load', () => { try { if(GAME.testPlay && localStorage.getItem('hb2.newMusic')){   // (once the game's settings are in)
  SND.newMusic = true; if(mode === 'title') SND.setSong(GAME.titleSong); } } catch(e){} });
function jukeLeave(){ SND.coralMusic(0); if(SND.deepRunMusic) SND.deepRunMusic(0, 1); if(SND.white) SND.white(0); if(SND.shanty) SND.shanty(0); SND.setSong(GAME.titleSong); mode = 'title'; titleT = 0; }

// The list: rows on a scroll (JB.scroll, in rows). Keys move the choice and the list follows it; on a phone a finger
// drags the list (with a little momentum), a tap plays a song, and the rows are taller, for a fingertip.
const JB_L = () => TOUCH ? {top: 28, pitch: 15, h: 14, vis: 6} : {top: 32, pitch: 11, h: 10, vis: 7};
const JB_X = 48, JB_W = VW - 96;
const jbClock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;   // m:ss
const jbMax = () => Math.max(0, jukeTracks().length - JB_L().vis);
const jbClamp = v => Math.max(0, Math.min(jbMax(), v));
function jbFollow(){ const L = JB_L();                  // the choice in view, at least one row in from the edge where there is more
  if(JB.cur < JB.scroll + 1) JB.scroll = jbClamp(JB.cur - 1);
  else if(JB.cur > JB.scroll + L.vis - 2) JB.scroll = jbClamp(JB.cur - L.vis + 2);
  JB.vel = 0; }
const jbRowAt = p => { const L = JB_L();                 // the track under a point in the list, or -1
  if(p.x < JB_X - 14 || p.x > JB_X + JB_W + 14 || p.y < L.top || p.y >= L.top + L.vis * L.pitch) return -1;
  const i = Math.floor((p.y - L.top) / L.pitch + JB.scroll); return i < jukeTracks().length ? i : -1; };
const JB_BACK = () => TOUCH ? {x: 6, y: 4, w: 44, h: 14} : {x: (VW - 44) >> 1, y: 160, w: 44, h: 11};
MODES.jukebox = {
  update(){ titleT++;
    if(!JB.drag && JB.vel){ JB.scroll = jbClamp(JB.scroll + JB.vel); JB.vel *= 0.9; if(Math.abs(JB.vel) < 0.01) JB.vel = 0; } },
  key(e){
    if(e.repeat && !/Arrow/.test(e.code)) return;
    const k = e.code, n = jukeTracks().length;
    if(k === 'Escape' || k === 'ArrowLeft' || k === 'KeyJ') jukeLeave();
    else if(k === 'ArrowUp' || k === 'KeyW'){ JB.cur = (JB.cur + n - 1) % n; jbFollow(); SND.sfx('step'); }
    else if(k === 'ArrowDown' || k === 'KeyS'){ JB.cur = (JB.cur + 1) % n; jbFollow(); SND.sfx('step'); }
    else if(k === 'Enter' || k === 'Space' || k === 'ArrowRight') jukePlay(JB.cur);
    else if(k === 'KeyM') showToast(SND.toggleMusic() ? 'MUSIC ON' : 'MUSIC OFF');
    else if(k === 'KeyN' && GAME.testPlay) jbNewMusic();
  },
  down(e){                                              // a finger on the list: it may be a tap, or the start of a drag
    if(e.target !== c) return;
    const p = canvasXY(e);
    if(jbRowAt(p) >= 0) JB.drag = {y0: p.y, s0: JB.scroll, y: p.y, moved: false, v: 0};
  },
  move(e){
    const D = JB.drag; if(!D) return;
    const p = canvasXY(e), L = JB_L();
    if(Math.abs(p.y - D.y0) > 3) D.moved = true;
    if(D.moved){ const s = jbClamp(D.s0 - (p.y - D.y0) / L.pitch); D.v = s - JB.scroll; JB.scroll = s; }
  },
  tap(e){
    const D = JB.drag; JB.drag = null;
    if(D && D.moved){ JB.vel = Math.max(-0.6, Math.min(0.6, D.v)); return; }   // the end of a drag: let it run on a little
    if(e.target !== c) return;
    const p = canvasXY(e);
    if(inBox(p, JB_BACK(), 3)){ jukeLeave(); return; }
    if(GAME.testPlay && inBox(p, JB_NEW(), 3)){ jbNewMusic(); return; }
    const i = jbRowAt(p); if(i >= 0){ JB.cur = i; jukePlay(i); }
  },
  draw(){
    const t = titleT, L = JB_L();
    dimTitleBg(t);
    drawTitleBars(t, 23, 1);                                                    // the copper under the heading, never through it
    pxs('JUKEBOX', (VW - textW('JUKEBOX') * 2) >> 1, 5, 2, ['#ffffff', '#c0fff4', '#4ae0c4', '#1a9aa8', '#0a6478']);
    const tracks = jukeTracks(), listH = L.vis * L.pitch;
    ctx.save(); ctx.beginPath(); ctx.rect(0, L.top, VW, listH); ctx.clip();       // the rows scroll under the list's edges
    tracks.forEach((T, i) => {
      const y = Math.round(L.top + (i - JB.scroll) * L.pitch); if(y <= L.top - L.pitch || y >= L.top + listH) return;
      const b = {x: JB_X, y, w: JB_W, h: L.h}, ty = y + ((L.h - 5) >> 1), open = jukeOpen(T), sel = i === JB.cur, on = i === JB.playing;
      if(sel){ ctx.fillStyle = 'rgba(26,42,80,0.9)'; ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = (t >> 4) & 1 ? '#ff6ae0' : '#3a4a80'; ctx.fillRect(b.x, b.y + b.h - 1, b.w, 1); }
      else if(TOUCH){ ctx.fillStyle = 'rgba(16,24,52,0.55)'; ctx.fillRect(b.x, b.y, b.w, b.h); }   // a phone's rows read as things to tap
      px(String(i + 1).padStart(2, '0'), b.x + 4, ty, open ? '#ffc060' : '#3a4268');
      px(open ? T.name : '? ? ?', b.x + 22, ty, open ? (on ? '#8affe8' : '#ffffff') : '#3a4268');
      if(open){ const len = jbClock(SND.songLength(T.song));                      // the song's length, and the level it's from
        px(len, b.x + b.w - 4 - textW(len), ty, on ? '#8affe8' : '#8a94c8');
        px(T.note, b.x + b.w - 34 - textW(T.note), ty, on ? '#4ae0c4' : T.fx ? '#ffc060' : '#5a6898'); }
      if(on && open && SND.musicOn) for(let k = 0; k < 3; k++){                  // playing: three little bars, bouncing
        const h = 2 + Math.round(Math.abs(Math.sin(t * 0.18 + k * 1.7)) * 4);
        ctx.fillStyle = '#4ae0c4'; ctx.fillRect(b.x - 10 + k * 3, ty + 6 - h, 2, h); }
    });
    ctx.restore();
    if(tracks.length > L.vis){                                                  // where the list is: a bar at its right
      const bx = JB_X + JB_W + 6, th = Math.max(8, Math.round(listH * L.vis / tracks.length));
      const ty = L.top + Math.round((listH - th) * JB.scroll / jbMax());
      ctx.fillStyle = '#1a2448'; ctx.fillRect(bx, L.top, 2, listH);
      ctx.fillStyle = JB.drag && JB.drag.moved ? '#ffc060' : '#8a94c8'; ctx.fillRect(bx, ty, 2, th);
    }
    // now playing, and for how long
    const T = tracks[JB.playing], len = SND.songLength(T.song), at = Math.min(len, SND.songPos());
    const y0 = L.top + listH + 5;
    if(SND.musicOn) pxc(`NOW PLAYING   ${T.name}${T.fx ? ' NEW' : ''}   ${jbClock(at)} / ${jbClock(len)}`, y0, '#8affff');
    else pxc(TOUCH ? 'MUSIC OFF - TAP A SONG TO TURN IT ON' : 'MUSIC OFF - M TO TURN IT ON', y0, '#ffc060');
    // the spectrum: 32 bars over the music's bands, low to high
    const live = SND.spectrum(JB.bins), n = 32, bw = 6, gap = 2, x0 = (VW - n * (bw + gap) + gap) >> 1, hmax = TOUCH ? 28 : 30, base = y0 + 10 + hmax;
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
    drawBox(JB_BACK(), 'BACK', false, t);
    if(GAME.testPlay) drawBox(JB_NEW(), SND.newMusic ? 'LEVELS: NEW' : 'LEVELS: OLD', false, t, SND.newMusic ? '#ffc060' : undefined);
    pxc(TOUCH ? 'SWIPE TO SCROLL   TAP A SONG TO PLAY IT' : GAME.testPlay ? 'UP DOWN CHOOSE  ENTER PLAY  N LEVELS  ESC BACK' : 'UP DOWN TO CHOOSE   ENTER TO PLAY   ESC BACK', 186, '#8a94c8');
  },
};
