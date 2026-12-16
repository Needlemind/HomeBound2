// Title and jukebox test: the title draws its logo, J opens the jukebox, the jukebox lists the title's song and each
// level's own once (any marked noJukebox left out), plays the one chosen, opens every song to everyone,
// shows each song's length and the playing one's place in it, keeps the choice in view as the keys move it, turns the music on when a song is chosen with it off, leaves the coral
// room's music silent after the coral song, and puts the title's song back on the way out. Quitting to the title from
// a Reef level still draws the title's sea. On an emulated phone: a swipe scrolls the list, a tap plays the song under
// the finger, BACK leaves. Screenshots go to tests/out/.
//   node tests/title.js
// Passing looks like: every line ends "PASS", and a last line of [].
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const GAME = 'file://' + path.resolve(__dirname, '..', 'index.html');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const line = (name, ok, r) => console.log(JSON.stringify({ [name]: ok ? 'PASS' : 'FAIL', ...r }));

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e.message)));
  await p.goto(GAME); await p.waitForTimeout(600);
  await p.evaluate(() => localStorage.clear());
  await p.keyboard.press('KeyX');                                   // a key on the title: the sound starts
  await p.waitForTimeout(300);
  { const r = await p.evaluate(() => ({ mode, logo: !!TITLE_LOGO.word && !!TITLE_LOGO.two, song: SND.song }));
    line('title', r.mode === 'title' && r.logo, r); }
  await p.screenshot({ path: path.join(OUT, 'title.png') });

  await p.keyboard.press('KeyJ'); await p.waitForTimeout(200);
  { const r = await p.evaluate(() => {
      const songs = jukeTracks().map(T => T.song), want = [GAME.titleSong];
      LEVELS.forEach(E => { if (E.noJukebox || !E.song) return; [E.song, ...(E.also || []).map(A => A.song)].forEach(s => { if (!want.includes(s)) want.push(s); }); });
      return { mode, songs, want, unique: new Set(songs).size === songs.length };
    });
    line('jukeboxList', r.mode === 'jukebox' && r.unique && JSON.stringify(r.songs) === JSON.stringify(r.want), r); }
  // play the third track with the keys
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
  await p.waitForTimeout(700);
  { const r = await p.evaluate(() => ({ playing: JB.playing, song: SND.song, want: jukeTracks()[2].song }));
    line('jukeboxPlay', r.playing === 2 && r.song === r.want, r); }
  await p.screenshot({ path: path.join(OUT, 'title_jukebox.png') });
  // the keys keep the choice in view: every song, going down and coming back up
  { const r = await p.evaluate(() => { const n = jukeTracks().length, L = JB_L(), keep = JB.cur, bad = [];
      const seen = () => { if (JB.cur < JB.scroll - 1e-6 || JB.cur > JB.scroll + L.vis - 1 + 1e-6) bad.push(JB.cur); };
      JB.cur = 0; JB.scroll = 0; for (let k = 0; k < n - 1; k++){ MODES.jukebox.key({code: 'ArrowDown'}); seen(); }
      const end = JB.scroll; for (let k = 0; k < n - 1; k++){ MODES.jukebox.key({code: 'ArrowUp'}); seen(); }
      const start = JB.scroll; JB.cur = keep; jbFollow(); return { n, vis: L.vis, end, start, bad }; });
    line('jukeboxFollow', r.bad.length === 0 && r.start === 0 && r.end === Math.max(0, r.n - r.vis), r); }
  // track lengths: one pass of each song, from its tempo and sections; the clock runs with the music and stays within it
  { await p.evaluate(() => jukePlay(1)); await p.waitForTimeout(1600);
    const r = await p.evaluate(() => ({ lens: jukeTracks().map(T => +SND.songLength(T.song).toFixed(1)), pos: +SND.songPos().toFixed(2),
      len: SND.songLength(jukeTracks()[1].song), stacks: SND.songLength('stacks') }));
    line('jukeboxLength', r.lens.every(l => l > 10 && l < 600) && r.pos > 0.8 && r.pos < 2.5 && r.pos <= r.len, r); }
  // music off (M, or the phone's note button): choosing a song turns it back on
  { const r = await p.evaluate(() => { if (SND.musicOn) SND.toggleMusic(); const off = !SND.musicOn; jukePlay(1);
      return { off, on: SND.musicOn, song: SND.song }; });
    line('jukeboxMusicOn', r.off && r.on && r.song === 'shallows', r); }
  // the coral song: its room's music lit while listening, dark again after
  { const r = await p.evaluate(() => { const i = jukeTracks().findIndex(T => T.song === 'coral'); if (i < 0) return { none: true };
      jukePlay(i); const lit = SND.coralOn; jukeLeave(); return { lit, after: SND.coralOn, mode, song: SND.song, titleSong: GAME.titleSong }; });
    line('jukeboxCoral', r.none || (r.lit === 1 && r.after === 0 && r.mode === 'title' && r.song === r.titleSong), r); }
  // the white theme: listed after the Deep Run's song, plays whole (stage 2), and leaving puts it back to its start (0)
  { const r = await p.evaluate(() => { const ts = jukeTracks(), i = ts.findIndex(T => T.song === 'white'), d = ts.findIndex(T => T.song === 'deeprun');
      if (i < 0) return { none: true }; jukePlay(i); const song = SND.song, stage = SND.whiteStage; jukeLeave();
      return { i, d, song, stage, after: SND.whiteStage, name: ts[i].name }; });
    line('jukeboxWhite', !r.none && r.i === r.d + 1 && r.song === 'white' && r.stage === 2 && r.after === 0, r); }
  // the Wreck's song: whole (stage 2, its rhythm section in); then the grey theme, its own row after it (the grey
  // control off: the Wreck's own row never turns grey); leaving puts both back
  { const r = await p.evaluate(() => { const ts = jukeTracks(), i = ts.findIndex(T => T.song === 'shanty'), j = ts.findIndex(T => T.song === 'grey'); if (i < 0 || j < 0) return { none: true };
      jukePlay(i); const a = [SND.song, SND.shantyStage, SND.pirateK, SND.greyOn]; jukePlay(j); const b = [SND.song, SND.shantyStage, SND.pirateK, SND.greyOn];
      jukeLeave(); return { a, b, next: j === i + 1, name: ts[j].name, after: [SND.shantyStage, SND.pirateK, SND.greyOn, SND.song === GAME.titleSong] }; });
    line('jukeboxWreck', !r.none && r.a.join() === 'shanty,2,1,0' && r.b.join() === 'grey,0,0,0' && r.next && r.after.join() === '0,0,0,true', r); }
  // the grey theme in the Wreck (SND.grey): on, the Wreck's song gives way at its next bar line (about 3.4 seconds at
  // most), not at once; asked for the Wreck's song again, the grey theme; off, the Wreck's song back; another song forgets it
  { await p.evaluate(() => { SND.grey(0); SND.shanty(1); SND.pirate(0); SND.setSong('shanty'); }); await p.waitForTimeout(1200);
    const a = await p.evaluate(() => { SND.grey(1); return { song: SND.song, on: SND.greyOn }; });
    await p.waitForTimeout(3700);
    const b = await p.evaluate(() => { const song = SND.song; SND.setSong('shanty'); const again = SND.song; SND.grey(0); const off = SND.song;
      SND.grey(1); SND.setSong(GAME.titleSong); const other = [SND.song, SND.greyOn]; SND.shanty(0); return { song, again, off, other }; });
    line('greyTheme', a.song === 'shanty' && a.on === 1 && b.song === 'grey' && b.again === 'grey' && b.off === 'shanty' && b.other[1] === 0 && b.other[0] !== 'grey', { a, b }); }
  // nothing locked: a new player (nothing reached, test play off) sees every song's name and can play the last
  { const r = await p.evaluate(() => { const tp = GAME.testPlay; GAME.testPlay = false; localStorage.clear(); openJukebox();
      const T = jukeTracks(), words = []; const px0 = window.px; window.px = (t, ...a) => { words.push(String(t)); return px0(t, ...a); };
      JB.cur = T.length - 1; JB.scroll = Math.max(0, T.length - 6); MODES.jukebox.draw(0); window.px = px0;
      jukePlay(T.length - 1); const plays = SND.song === T[T.length - 1].song;
      jukeLeave(); GAME.testPlay = tp; return { n: T.length, last: T[T.length - 1].name, shown: words.includes(T[T.length - 1].name), hidden: words.includes('? ? ?'), plays }; });
    line('jukeboxOpen', r.shown && !r.hidden && r.plays, r); }
  // Esc leaves; the title's sea is still drawn after a Reef level
  await p.keyboard.press('KeyJ'); await p.keyboard.press('Escape');
  { const r = await p.evaluate(() => { const reef = LEVELS.findIndex(E => /crag/i.test(E.name)); beginLevel(Math.max(0, reef));
      for (let i = 0; i < 30; i++) update(); quitToTitle(); for (let i = 0; i < 10; i++) update(); draw();
      const d = ctx.getImageData(0, 0, c.width, c.height).data; let lit = 0;
      for (let i = 0; i < d.length; i += 4 * 97) if (d[i] + d[i + 1] + d[i + 2] > 60) lit++;
      return { mode, lit }; });
    line('titleAfterReef', r.mode === 'title' && r.lit > 200, r); }
  await p.waitForTimeout(100); await p.screenshot({ path: path.join(OUT, 'title_after_reef.png') });

  // a phone: taller rows, a swipe scrolls, a tap plays the song under the finger, BACK in the corner
  { const { devices } = require('playwright');
    const pc = await b.newContext({ ...devices['iPhone 13 landscape'] }); const q = await pc.newPage();
    q.on('pageerror', e => errs.push(String(e.message)));
    await q.goto(GAME); await q.waitForTimeout(600);
    await q.evaluate(() => { localStorage.clear(); openJukebox(); });
    const at = async (gx, gy) => q.evaluate(([gx, gy]) => { const r = c.getBoundingClientRect();
      return [r.left + gx * r.width / VW, r.top + gy * r.height / VH]; }, [gx, gy]);
    const L = await q.evaluate(() => ({ ...JB_L(), n: jukeTracks().length, max: jbMax(), touch: TOUCH }));
    const [x, y1] = await at(160, L.top + L.pitch * (L.vis - 1) + 4);
    const [, y2] = await at(160, L.top + 4);
    await q.mouse.move(x, y1); await q.mouse.down();
    for (let k = 1; k <= 8; k++) await q.mouse.move(x, y1 + (y2 - y1) * k / 8);
    await q.mouse.up(); await q.waitForTimeout(600);
    const sw = await q.evaluate(() => ({ scroll: JB.scroll, playing: JB.playing }));
    line('phoneSwipe', L.touch && L.max > 0 && sw.scroll > 0.5 && sw.playing === 0, { ...L, ...sw });
    await q.screenshot({ path: path.join(OUT, 'title_jukebox_phone.png') });
    const want = await q.evaluate(() => Math.min(jukeTracks().length - 1, Math.floor(JB.scroll) + 2));
    const [tx, ty] = await at(160, await q.evaluate(i => { const L = JB_L(); return L.top + (i - JB.scroll) * L.pitch + L.h / 2; }, want));
    await q.touchscreen.tap(tx, ty); await q.waitForTimeout(300);
    const tp = await q.evaluate(i => ({ playing: JB.playing, song: SND.song, wantSong: jukeTracks()[i].song, mode }), want);
    const [bx, by] = await at(28, 11); await q.touchscreen.tap(bx, by); await q.waitForTimeout(200);
    const left = await q.evaluate(() => mode);
    line('phoneTap', tp.playing === want && tp.song === tp.wantSong && tp.mode === 'jukebox' && left === 'title', { want, ...tp, left });
    await pc.close(); }
  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
