// v102: browser check sets follow the 17-week numbering — task IDs, routes #/plan/wN, DOM ids plan-wN-<day>,
// practice codes, go-prep packages and «Неделя N» by the maps (old 9 → 10, old 10–15 → 12–17; tasks of the old
// week 8 that moved get their w9-* IDs). Week 8 itself splits, so its routes and mentions are listed for a hand
// edit, as are counts (weeks, tasks, practice tasks). Reads each set from the base commit.
//   node docs/verification/v102/map-browser-checks.mjs [--dry-run]
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, showBase, idMap, codeMap, mapWeek } from './maps.mjs';

const ids = idMap(), codes = codeMap();
const dir = 'docs/verification/browser';
const report = {}, review = [];
// check-v100 tests the calendar: w15 there is the 15th week by date, not the old week 15 (layout 3.5).
const KEEP = new Set(['check-v100.js']);
for (const name of readdirSync(join(root, dir)).filter(f => /^check-.*\.js$/.test(f))) {
  let base;
  try { base = showBase(`${dir}/${name}`); } catch { continue; } // new in v102
  if (KEEP.has(name)) { review.push(`${name}: kept as it is — check by hand`); continue; }
  // A set already edited by hand after the first run is left alone: a rerun must not undo those edits.
  if (readFileSync(join(root, dir, name), 'utf8') !== base) { review.push(`${name}: already changed — not rewritten`); continue; }
  const n = {};
  const hit = what => { n[what] = (n[what] || 0) + 1; };
  const week = (w, m) => {
    if (w === 8) { review.push(`${name}: «${m}» — week 8 splits`); return 8; }
    if (w >= 9) hit('routes');
    return mapWeek(w);
  };
  const t = base
    .replace(/\bw\d+-(?:mon|tue|wed|thu|fri|sat|sun)-\d+\b/g, id => { if (!(id in ids)) return id; if (ids[id] !== id) hit('task IDs'); return ids[id]; })
    .replace(/(#\/plan\/w|plan-w|data-plan-week="w|weekId: 'w|weekId: "w|weekDates\(p, "w)(\d+)\b/g, (m, p, w) => `${p}${week(+w, m)}`)
    .replace(/(["'])w(\d+)\/(mon|tue|wed|thu|fri|sat|sun)\b/g, (m, q, w, d) => `${q}w${week(+w, m)}/${d}`)
    .replace(/\bW\d+-\d+\b/g, c => { if (!(c in codes)) return c; if (codes[c] !== c) hit('codes'); return codes[c]; })
    .replace(/\bweek(\d+)\b/g, (m, w) => `week${week(+w, m)}`)
    .replace(/([Нн]едел[а-яё]*)(\s)(\d+)(?:([–-])(\d+))?/g, (m, word, sp, a, dash, b) => {
      const from = +a, to = b === undefined ? null : +b;
      if (from === 8 || to === 8 || (to !== null && from < 8 && to > 8) || (to !== null && from === 9 && to >= 10)) { review.push(`${name}: «${m}»`); return m; }
      if (from >= 9) hit('week numbers');
      return `${word}${sp}${mapWeek(from)}${to === null ? '' : `${dash}${mapWeek(to)}`}`;
    });
  for (const m of t.matchAll(/(\b15\b|\b33\b|\b216\b|\b220\b|"w8"|'w8'|\bw(?:9|1\d)\b(?!-))/g)) review.push(`${name}: ${m[0]}`);
  if (t !== base) {
    report[name] = n;
    if (!process.argv.includes('--dry-run')) writeFileSync(join(root, dir, name), t);
  }
}
console.log(JSON.stringify({ report, review: [...new Set(review)] }, null, 1));
