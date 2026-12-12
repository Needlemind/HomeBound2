// Title and jukebox test: the title draws its logo, J opens the jukebox, the jukebox lists the title's song and each
// level's own once (the workbench left out), plays the one chosen, keeps unreached songs shut when test play is off,
// scrolls a list longer than the screen, leaves the coral room's music silent after the coral song, and puts the title's song back on the way out.
// Also: quitting to the title from a Reef level still draws the title's sea. Screenshots go to tests/out/.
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
      LEVELS.forEach(E => { if (!E.noJukebox && E.song && !want.includes(E.song)) want.push(E.song); });
      return { mode, songs, want, unique: new Set(songs).size === songs.length };
    });
    line('jukeboxList', r.mode === 'jukebox' && r.unique && JSON.stringify(r.songs) === JSON.stringify(r.want), r); }
  // play the third track with the keys
  await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
  await p.waitForTimeout(700);
  { const r = await p.evaluate(() => ({ playing: JB.playing, song: SND.song, want: jukeTracks()[2].song }));
    line('jukeboxPlay', r.playing === 2 && r.song === r.want, r); }
  await p.screenshot({ path: path.join(OUT, 'title_jukebox.png') });
  // a long list scrolls: the window follows the choice, the last song in view at the end, the first at the start
  { const r = await p.evaluate(() => { const n = jukeTracks().length, keep = JB.cur; JB.cur = n - 1; const end = jbTop(n);
      JB.cur = 0; const start = jbTop(n); JB.cur = keep; return { n, vis: JB_VIS, start, end }; });
    line('jukeboxScroll', r.start === 0 && r.end === Math.max(0, r.n - r.vis) && r.end + r.vis >= r.n, r); }
  // the coral song: its room's music lit while listening, dark again after
  { const r = await p.evaluate(() => { const i = jukeTracks().findIndex(T => T.song === 'coral'); if (i < 0) return { none: true };
      jukePlay(i); const lit = SND.coralOn; jukeLeave(); return { lit, after: SND.coralOn, mode, song: SND.song, titleSong: GAME.titleSong }; });
    line('jukeboxCoral', r.none || (r.lit === 1 && r.after === 0 && r.mode === 'title' && r.song === r.titleSong), r); }
  // test play off and nothing reached: only the title's song and the first level's are open
  { const r = await p.evaluate(() => { const tp = GAME.testPlay; GAME.testPlay = false; localStorage.clear();
      const open = jukeTracks().map(T => jukeOpen(T)); openJukebox(); jukePlay(open.length - 1); const shut = SND.song !== jukeTracks()[open.length - 1].song;
      jukeLeave(); GAME.testPlay = tp; return { open, shut }; });
    line('jukeboxLocked', r.open[0] && r.open[1] && r.open.slice(2).every(o => !o) && r.shut, r); }
  // Esc leaves; the title's sea is still drawn after a Reef level
  await p.keyboard.press('KeyJ'); await p.keyboard.press('Escape');
  { const r = await p.evaluate(() => { const reef = LEVELS.findIndex(E => /crag/i.test(E.name)); beginLevel(Math.max(0, reef));
      for (let i = 0; i < 30; i++) update(); quitToTitle(); for (let i = 0; i < 10; i++) update(); draw();
      const d = ctx.getImageData(0, 0, c.width, c.height).data; let lit = 0;
      for (let i = 0; i < d.length; i += 4 * 97) if (d[i] + d[i + 1] + d[i + 2] > 60) lit++;
      return { mode, lit }; });
    line('titleAfterReef', r.mode === 'title' && r.lit > 200, r); }
  await p.waitForTimeout(100); await p.screenshot({ path: path.join(OUT, 'title_after_reef.png') });
  console.log(JSON.stringify(errs.slice(0, 5)));
  await b.close();
})();
