// The dev-test summary: development time, history, the design, the game's levels and music, lines of code, bugs.
// Run from the repository: node tools/stats.js  (prints markdown)
// Game-agnostic: it reads engine/, game/, tests/, BUGS.md and the git history, nothing else.
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const sh = c => execSync(c, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });

// Lines of code: non-blank lines of .js, per folder and per file.
function lines(dir) {
  const d = path.join(ROOT, dir);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => ({
    file: f, n: fs.readFileSync(path.join(d, f), 'utf8').split('\n').filter(l => l.trim()).length,
  })).sort((a, b) => b.n - a.n);
}
const parts = ['engine', 'game', 'tests'].map(p => ({ p, files: lines(p) }));
parts.forEach(x => x.n = x.files.reduce((s, f) => s + f.n, 0));

// Development time: commits grouped into sessions (a gap over GAP minutes starts a new one),
// each session's span plus LEAD minutes before its first commit. Near enough, not a timesheet:
// it's the project's active time, and overlapping sessions count once.
const GAP = 60, LEAD = 30;
const ts = [...new Set(sh('git log --all --format=%at').split('\n').filter(Boolean).map(Number))].sort((a, b) => a - b);
function hours(gap) {
  let tot = 0, start = ts[0], prev = ts[0], n = 1;
  for (const t of ts.slice(1)) {
    if (t - prev > gap * 60) { tot += prev - start + LEAD * 60; start = t; n++; }
    prev = t;
  }
  return { h: (tot + prev - start + LEAD * 60) / 3600, n };
}
const day = t => new Date(t * 1000).toISOString().slice(0, 10);
const days = new Set(ts.map(day));

// Bugs: the rows of BUGS.md's two tables.
function table(md, heading) {
  const i = md.indexOf('## ' + heading);
  if (i < 0) return [];
  const rest = md.slice(i).split('\n').slice(1), j = rest.findIndex(l => l.startsWith('## '));
  return (j < 0 ? rest : rest.slice(0, j)).filter(l => l.startsWith('|')).slice(2)
    .map(l => l.split('|').slice(1, -1).map(c => c.trim())).filter(r => r.length >= 4);
}
const md = fs.existsSync(path.join(ROOT, 'BUGS.md')) ? fs.readFileSync(path.join(ROOT, 'BUGS.md'), 'utf8') : '';
const logged = table(md, 'The log'), recovered = table(md, 'Recovered from history');
// Sessions write the same thing different ways ("the owner", "Claude (reach)", "reach", "test"), so group them.
// A test or the reach checker that found it counts as a test, whoever ran it.
const finder = v => { const x = v.toLowerCase();
  if(/test|reach|parity|smoke/.test(x)) return 'a test';
  if(/owner/.test(x)) return 'the owner';
  if(/claude/.test(x)) return 'Claude';
  return v || '?'; };
const part = v => { const x = v.toLowerCase(); return x.startsWith('test') ? 'tests' : x.startsWith('eng') ? 'engine' : x.startsWith('game') ? 'game' : v || '?'; };
const tally = (rows, col) => rows.reduce((m, r) => {
  const k = col === 1 ? finder(r[1]) : part(r[col]); m[k] = (m[k] || 0) + 1; return m;
}, {});
const fmt = o => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(', ') || 'none';

// History: commits, merges, pull requests, and the conversations (each Claude session signs its commits).
const count = c => Number(sh(c).trim());
const main = (() => { try { sh('git rev-parse --verify -q origin/main'); return 'origin/main'; } catch(e){ return 'HEAD'; } })();
const hist = {
  all: count('git rev-list --count --all'), main: count(`git rev-list --count ${main}`),
  merges: count(`git rev-list --count --merges ${main}`),
  prs: sh(`git log ${main} --merges --format=%s`).split('\n').filter(l => /^Merge pull request/.test(l)).length,
  sessions: new Set((sh('git log --all --format=%B').match(/Claude-Session: \S+/g) || [])).size,
};

// The design: decisions (rows of DESIGN.md's change log) and words written, in every .md at the top and in tests/.
const mdFiles = fs.readdirSync(ROOT).filter(f => f.endsWith('.md')).concat(
  fs.existsSync(path.join(ROOT, 'tests')) ? fs.readdirSync(path.join(ROOT, 'tests')).filter(f => f.endsWith('.md')).map(f => 'tests/' + f) : []);
const words = mdFiles.map(f => ({f, n: fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\s+/).filter(Boolean).length})).sort((a, b) => b.n - a.n);
const design = fs.existsSync(path.join(ROOT, 'DESIGN.md')) ? fs.readFileSync(path.join(ROOT, 'DESIGN.md'), 'utf8') : '';
const cl = design.search(/^##[^\n]*change log/im);
const decisions = cl < 0 ? 0 : design.slice(cl).split('\n').filter(l => /^\| \d{4}-\d\d-\d\d \|/.test(l)).length;

// The game itself, read from the running page if Playwright is here (optional): its levels (a workbench, marked noJukebox, left out), and its music, from the
// game's own jukebox list (jukeTracks) and SND.songLength. A game without them just skips this part.
function fromGame() {
  try { require.resolve('playwright'); } catch(e){ return null; }
  const src = `(async () => { const b = await require('playwright').chromium.launch(); const p = await b.newPage();
    await p.goto('file://' + ${JSON.stringify(path.join(ROOT, 'index.html'))}); await p.waitForTimeout(800);
    const r = await p.evaluate(() => ({
      levels: typeof LEVELS !== 'undefined' ? LEVELS.filter(E => E.num !== undefined && !E.noJukebox).length : null,
      tracks: (typeof jukeTracks === 'function' && typeof SND !== 'undefined' && SND.songLength)
        ? jukeTracks().map(t => ({name: t.name, s: SND.songLength(t.song)})) : null }));
    console.log(JSON.stringify(r)); await b.close(); })();`;
  const r = require('child_process').spawnSync(process.execPath, ['-e', src], {cwd: ROOT, encoding: 'utf8', timeout: 60000});
  try { return JSON.parse(r.stdout.trim().split('\n').pop()); } catch(e){ return null; }
}
const G = fromGame();
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

const out = [];
out.push(`# Dev-test summary (${new Date().toISOString().slice(0, 10)})`, '');
out.push('## Development time', '');
const h = hours(GAP), lo = hours(45), hi = hours(90);
out.push(`About **${Math.round(h.h)} hours** (between ${Math.round(lo.h)} and ${Math.round(hi.h)} depending on how sessions are split), ` +
  `over ${days.size} days (${day(ts[0])} to ${day(ts[ts.length - 1])}), ${ts.length} commits in ${h.n} sessions. ` +
  'Worked out from the commit times: the project\'s active time, not anyone\'s timesheet.', '');
out.push('## History', '', `- Commits: ${hist.all} in all, ${hist.main} on main`,
  `- Merges into main: ${hist.merges}, ${hist.prs} of them pull requests`,
  `- Conversations: ${hist.sessions} (Claude sessions that committed; a conversation that never committed isn't counted)`, '');
out.push('## The design', '', `- Decisions recorded: ${decisions} (rows of DESIGN.md's change log)`,
  `- Words written: ${words.reduce((s, w) => s + w.n, 0).toLocaleString('en-GB')} (${words.map(w => `${w.f} ${w.n.toLocaleString('en-GB')}`).join(' · ')})`, '');
if(G){
  out.push('## The game', '');
  if(G.levels !== null) out.push(`- Levels: ${G.levels}`);
  if(G.tracks){ const tot = G.tracks.reduce((s, t) => s + t.s, 0);
    out.push(`- Music: ${G.tracks.length} tracks, ${mmss(tot)} in all (one pass of each)`, '', '| Track | Length |', '|---|---|');
    G.tracks.forEach(t => out.push(`| ${t.name} | ${mmss(t.s)} |`)); }
  out.push('');
}
out.push('## Lines of code (non-blank)', '', '| Part | Files | Lines |', '|---|---|---|');
parts.forEach(x => out.push(`| ${x.p} | ${x.files.length} | ${x.n.toLocaleString('en-GB')} |`));
const code = parts[0].n + parts[1].n;
out.push('', `The engine is ${Math.round(100 * parts[0].n / code)}% of the game's code (tests aside).`, '');
parts.forEach(x => {
  out.push(`### ${x.p}`, '', x.files.map(f => `${f.file} ${f.n.toLocaleString('en-GB')}`).join(' · '), '');
});
out.push('## Bugs found and fixed', '');
const fixed = r => r[0] !== 'open';
out.push(`**${logged.filter(fixed).length}** logged as they happened (since the log began), ` +
  `**${recovered.length}** recovered from history; ${logged.filter(r => !fixed(r)).length} open.`, '');
out.push(`- Found by: ${fmt(tally(logged.concat(recovered), 1))}`);
out.push(`- Fixed in: ${fmt(tally(logged.concat(recovered).filter(fixed), 2))}`);
console.log(out.join('\n'));
