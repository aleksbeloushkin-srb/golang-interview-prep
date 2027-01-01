// v118: the pilot guide against its source, the bank repository on the branch pilot/start, and against the plan.
//
//   node docs/verification/v118/check-pilot.mjs <folder of pinkponies-bank on pilot/start>
//
// PILOT.md ↔ guide: the same katas in the same order, minutes, test groups and number of hints. Guide ↔ bank: every
// file and every name in backticks exists there. Guide ↔ plan: the minutes of the days add up to those of the kata.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const bank = process.argv[2] && resolve(process.argv[2]);
if (!bank || !existsSync(join(bank, 'PILOT.md'))) { console.error('usage: check-pilot.mjs <pinkponies-bank on pilot/start>'); process.exit(2); }

const context = createContext({});
for (const name of ['guides', 'plan']) runInContext(readFileSync(join(site, `data/${name}.js`), 'utf8'), context);
const { pilot: PILOT, week } = JSON.parse(runInContext('JSON.stringify({ pilot: GUIDES.pilot, week: PLAN.weeks[10] })', context));

const problems = [];
const same = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(`${what}: guide ${JSON.stringify(got)}, source ${JSON.stringify(want)}`); };

// --- PILOT.md: «### П1.2 The migration (≈ 20 min)», its tests and its folded hints
const md = readFileSync(join(bank, 'PILOT.md'), 'utf8');
const source = md.split(/^### (?=П\d)/m).slice(1).map(part => {
  const body = part.split(/^## /m)[0];
  const [, label, minutes] = body.match(/^(П\d\.\d) .*\(≈ (\d+) min/);
  return { label, minutes: Number(minutes), group: (body.match(/TestPilot\dStep\d/) || [''])[0], hints: (body.match(/<summary>Hint, level \d<\/summary>/g) || []).length };
});
const katas = PILOT.sections.filter(s => /^p\d-\d$/.test(s.id)).map(s => {
  const [, label, minutes] = s.title.match(/^(П\d\.\d)\. .* · (\d+) мин$/);
  return { label, minutes: Number(minutes), group: (s.code?.text.match(/TestPilot\dStep\d/) || [''])[0], hints: s.hints.length };
});
same('katas', katas, source);

// --- The bank: paths exist, names occur
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'bin') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path); else files.push(path);
  }
})(bank);
const tree = files.filter(f => !f.endsWith('PILOT.md')).map(f => readFileSync(f, 'utf8')).join('\n');
// What the reader writes or runs, and words that are not names of the bank.
const own = new Set(['CreateCustomer', 'customer.created', 'customer_welcome', 'grpcurl', 'fullstorydev/grpcurl', 'pilot', 'PILOT.md', 'docs/verification', 'git',
  'export DOCKER_HOST=unix://$HOME/.colima/default/docker.sock', 'GOTOOLCHAIN=go1.27.3 make lint', 'accounts.customer_id', 'ON CONFLICT DO NOTHING',
  'make test', 'make test-integration', 'make lint', 'make e2e']);
let paths = 0, names = 0;
for (const section of PILOT.sections) {
  const texts = [...(section.paragraphs || []), ...(section.list || []), section.doneWhen || '', ...(section.hints || []).map(h => h.text), ...(section.rows || []).map(r => r.what)];
  for (const token of texts.flatMap(t => t.split('`').filter((_, i) => i % 2))) {
    if (own.has(token)) continue;
    if (/^[\w.-]+(\/[\w.-]+)+$/.test(token) || /^[\w-]+\.(md|yml|sh)$/.test(token)) {
      paths++;
      if (!existsSync(join(bank, token))) problems.push(`${section.id}: no ${token} in the bank`);
    } else {
      names++;
      if (!tree.includes(token.replace(/\(\)$/, '').split('.').pop())) problems.push(`${section.id}: «${token}» is nowhere in the bank`);
    }
  }
}

// --- The plan: days of week 11
const spent = {};
for (const day of week.days) {
  let total = 0;
  for (const task of day.tasks) {
    const own = Number((task.text.match(/\((?:≈|30–)?(\d+) мин/) || [])[1] || 0);
    if (!own) problems.push(`plan ${task.id}: no minutes in «${task.text}»`);
    if (!task.optional) total += own;
    const label = (task.text.match(/^Ката (П\d\.\d)/) || [])[1];
    if (label) spent[label] = (spent[label] || 0) + own;
  }
  if (total > day.minutes || total < day.minutes - 25) problems.push(`plan ${day.label}: tasks take ${total} of ${day.minutes} minutes`);
}
same('minutes in the plan', Object.fromEntries(katas.map(k => [k.label, k.minutes])), Object.fromEntries(Object.entries(spent).sort()));

console.log(JSON.stringify({ ok: !problems.length, katas: katas.length, hints: katas.reduce((n, k) => n + k.hints, 0), paths, names, problems }, null, 2));
process.exitCode = problems.length ? 1 : 0;
