// The dev-test summary: development time, lines of code, bugs found and fixed.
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
const tally = (rows, col) => rows.reduce((m, r) => {
  const k = col === 1 && r[1].startsWith('test') ? 'tests' : r[col]; m[k] = (m[k] || 0) + 1; return m;
}, {});
const fmt = o => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(', ') || 'none';

const out = [];
out.push(`# Dev-test summary (${new Date().toISOString().slice(0, 10)})`, '');
out.push('## Development time', '');
const h = hours(GAP), lo = hours(45), hi = hours(90);
out.push(`About **${Math.round(h.h)} hours** (between ${Math.round(lo.h)} and ${Math.round(hi.h)} depending on how sessions are split), ` +
  `over ${days.size} days (${day(ts[0])} to ${day(ts[ts.length - 1])}), ${ts.length} commits in ${h.n} sessions. ` +
  'Worked out from the commit times: the project\'s active time, not anyone\'s timesheet.', '');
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
