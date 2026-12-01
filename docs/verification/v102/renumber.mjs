// v102: renumbers the program to 17 weeks in the data files, audio keys and site code: the old week 9 becomes
// week 10, the old weeks 10–15 become 12–17, tasks of the old week 8 that go to the new week 9 get new IDs
// (maps.mjs). Week 8 itself, the new week 9 and the pilot week 11 are built afterwards by split-week8.mjs and
// add-week11.mjs. Every file is read from the base commit (maps.mjs, BASE), so a rerun gives the same output.
// A mention of «week 8» is ambiguous after the split: each one is decided by hand below (HAND), the rest fail.
//   node docs/verification/v102/renumber.mjs [--dry-run]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { BASE, root, showBase, idMap, codeMap, mapWeek, basePractice } from './maps.mjs';

const dry = process.argv.includes('--dry-run');
const ids = idMap();
const codes = codeMap();
const stats = {};
const count = (file, what, n = 1) => { stats[file] = stats[file] || {}; stats[file][what] = (stats[file][what] || 0) + n; };
const ambiguous = [];

function once(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw Error(`${where}: expected exactly one «${from.slice(0, 80)}», found ${n}`);
  return text.replace(from, () => to);
}

const DAYS = 'mon|tue|wed|thu|fri|sat|sun';
const mapIds = (text, file) => text.replace(new RegExp(`\\bw\\d+-(?:${DAYS})-\\d+\\b`, 'g'), id => {
  if (!(id in ids)) throw Error(`${file}: unknown task ID ${id}`);
  if (ids[id] !== id) count(file, 'task IDs');
  return ids[id];
});
const mapCodes = (text, file) => text.replace(/\bW\d+-\d+\b/g, code => {
  if (!(code in codes)) throw Error(`${file}: unknown practice code ${code}`);
  if (codes[code] !== code) count(file, 'codes');
  return codes[code];
});
const ctx = (text, offset) => text.slice(Math.max(0, offset - 50), offset + 50).replace(/\n/g, ' ');
// «неделя 9», «недели 10–12», «нед. 13»: 9 → 10, 10–15 → 12–17. Week 8 or a range through it is decided by hand.
const shiftRuWeeks = (text, file) => text.replace(/([Нн]едел[а-яё]*|нед\.)(\s?)(\d+)(?:(\s?[–-]\s?)(\d+))?/g, (m, word, sp, a, dash, b, offset) => {
  const from = Number(a), to = b === undefined ? null : Number(b);
  // A range through week 8 (it splits) or from 9 on (it would swallow the pilot week 11) is decided by hand.
  if (from === 8 || to === 8 || (to !== null && from < 8 && to > 8) || (to !== null && from === 9 && to >= 10)) { ambiguous.push(`${file}: «${m}» … ${ctx(text, offset)}`); return m; }
  if (from >= 9 || (to !== null && to >= 9)) count(file, 'week numbers');
  return `${word}${sp}${mapWeek(from)}${to === null ? '' : `${dash}${mapWeek(to)}`}`;
});
const shiftEnWeeks = (text, file) => text.replace(/\b([Ww]eeks?)(\s)(\d+)\b(\s?[–-]\s?\d+)?/g, (m, word, sp, a, range, offset) => {
  const n = Number(a);
  if (n === 8 || range) { ambiguous.push(`${file}: «${m}» … ${ctx(text, offset)}`); return m; }
  if (n >= 9) count(file, 'week numbers');
  return `${word}${sp}${mapWeek(n)}`;
});
const shiftPackages = (text, file) => text.replace(/\bweek(\d+)\b/g, (m, a, offset) => {
  const n = Number(a);
  if (n === 8) { ambiguous.push(`${file}: «${m}» … ${ctx(text, offset)}`); return m; }
  if (n >= 9) count(file, 'packages');
  return `week${mapWeek(n)}`;
});
const texts = (text, file) => shiftPackages(shiftEnWeeks(shiftRuWeeks(mapCodes(text, file), file), file), file);

// Hand decisions: text the week rule must not see, held as a token until the maps are done.
const HELD = [];
const hold = (t, from, to, where) => once(t, from, `\u0000${HELD.push(to) - 1}\u0000`, where);
const release = t => t.replace(/\u0000(\d+)\u0000/g, (m, i) => HELD[Number(i)]);
const holdAll = (t, pairs, file) => pairs.reduce((acc, [from, to]) => hold(acc, from, to, `${file} hand`), t);

const outputs = new Map();
const put = (file, text) => outputs.set(file, text);

// Hand decisions per file: [text in the base, text after v102]. Week 8 mentions are decided here (layout 3.4).
const HAND = {
  'data/plan.js': [
    ['// Программа подготовки к офферу Senior Go в EU-компании: 15 недель, ~10 ч в неделю.', '// Программа подготовки к офферу Senior Go в EU-компании: 17 недель, ~10 ч в неделю.'],
    ['// не переиспользовать старые. Исключение — перенумерации v91 и v96 (renamedTaskIds ниже): их принял пользователь.',
      '// не переиспользовать старые. Исключение — перенумерации v91, v96 и v102 (renamedTaskIds ниже): их принял пользователь.'],
    // The second wave of applications is in March now (start 07.12): «before the holidays» no longer holds.
    ['вторая волна откликов отправлена до праздников.', 'вторая волна откликов отправлена.'],
    ['"Отклики волны 2 до праздников: Topi, Bolt, Zendesk"', '"Отклики волны 2: Topi, Bolt, Zendesk"']
  ],
  // Cards of the old week 8: transactions and idempotency stay in week 8, outbox, relay and the consumer go to week 9.
  'data/cards.js': [
    ['"Неделя 8, понедельник: перевод в одной транзакции. Пара к c50', '"Неделя 8, понедельник: перевод в одной транзакции. Пара к c50'],
    ['"Неделя 8: перевод в одной транзакции и конкурентный тест на 100 переводов.', '"Неделя 8: перевод в одной транзакции и конкурентный тест на 100 переводов.'],
    ['"Неделя 8, вторник: таблица ключей с UNIQUE', '"Неделя 8, вторник: таблица ключей с UNIQUE'],
    ['"Неделя 8, среда: outbox и relay-воркер. Практикум W8-3 —', '"Неделя 9, понедельник и вторник: outbox и relay-воркер. Практикум W9-1 —'],
    ['"Неделя 8, четверг: потребитель с идемпотентной обработкой. Практикум W8-3 —', '"Неделя 9, среда: потребитель с идемпотентной обработкой. Практикум W9-1 —'],
    ['"Неделя 8, суббота: индексы и EXPLAIN ANALYZE', '"Неделя 8, четверг: индексы и EXPLAIN ANALYZE'],
    ['Неделя 8, среда: relay-воркер outbox —', 'Неделя 9, вторник: relay-воркер outbox —'],
    ['"Неделя 8, среда: outbox и relay-воркер (w8-wed-1, w8-wed-2).', '"Неделя 9, понедельник и вторник: outbox и relay-воркер (w9-mon-3, w9-tue-3).'],
    ['"Неделя 8, понедельник: перевод в одной транзакции (w8-mon-1).', '"Неделя 8, понедельник: перевод в одной транзакции (w8-mon-1).'],
    ['"Неделя 8: идемпотентность и outbox (практикумы W8-2 и W8-3)', '"Недели 8–9: идемпотентность и outbox (практикумы W8-2 и W9-1)']
  ],
  'data/practice.js': [
    ['(это тема недели 8)', '(это тема недели 8)']
  ],
  // The channel katas stand in the plan days of weeks 6–14 in the base, 6–16 now.
  'data/tracks.js': [
    ['Те же каты стоят в днях плана недель 6–14;', 'Те же каты стоят в днях плана недель 6–16;']
  ],
  // The ledger project: weeks 7–10 and 12 (11 is the pilot in the bank repository); postings and outbox — weeks 7–9.
  'data/guides.js': [
    ['"Проект недель 7–10 (ledger) — отдельный репозиторий:', '"Проект ledger (недели 7–10 и 12) — отдельный репозиторий:'],
    ['проводки ledger и outbox (недели 7–10)."', 'проводки ledger и outbox (недели 7–9)."']
  ]
};

/* ------------------------------- data/plan.js ------------------------------- */

function plan() {
  const file = 'data/plan.js';
  let t = holdAll(showBase(file), HAND[file] || [], file);
  const r = region(t, '  // Перенумерация 22.11.2026 (v96)', '  phases: [');
  t = t.slice(0, r.start - '  // Перенумерация 22.11.2026 (v96)'.length) + '\u0001RENAMED\u0001\n' + t.slice(r.end);
  t = mapIds(t, file);
  t = release(texts(t, file));
  t = t.replace(/^      id: "w(\d+)",$/gm, (m, n) => {
    const w = Number(n);
    if (w === 8) return m; // split-week8.mjs
    if (w >= 9) count(file, 'week IDs');
    return `      id: "w${mapWeek(w)}",`;
  });
  for (let w = 15; w >= 9; w--) t = once(t, `// ───────────────────────────── НЕДЕЛЯ ${w} ─────────────────────────────`, `// ───────────────────────────── НЕДЕЛЯ ${mapWeek(w)} ─────────────────────────────`, `banner ${w}`);
  t = once(t, 'revision: "2026-11-30",', 'revision: "2026-12-01",', 'revision');
  t = once(t, 'defaultStart: "2026-11-09",', 'defaultStart: "2026-12-07",', 'defaultStart');
  t = once(t, '{ id: "project", title: "Проект-портфолио: ledger-сервис", weeks: [7, 8, 9, 10] },', '{ id: "project", title: "Проект: свой ledger и пилот в банке", weeks: [7, 8, 9, 10, 11, 12] },', 'phase project');
  t = once(t, '{ id: "interview", title: "Собеседования и рынок", weeks: [11, 12, 13, 14, 15] }', '{ id: "interview", title: "Собеседования и рынок", weeks: [13, 14, 15, 16, 17] }', 'phase interview');
  t = once(t, '\u0001RENAMED\u0001\n', renamedBlock(), 'renamedTaskIds');
  put(file, t);
}

function region(t, from, to) {
  const start = t.indexOf(from), end = t.indexOf(to, start);
  if (start < 0 || end < 0) throw Error(`region ${from}`);
  return { start: start + from.length, end, body: t.slice(start + from.length, end) };
}

// The map old → new, in the data: check-content tells a renumbering from a silently lost mark by it.
function renamedBlock() {
  const changed = Object.entries(ids).filter(([a, b]) => a !== b);
  const byWeek = new Map();
  for (const [a, b] of changed) {
    const w = /^w(\d+)-/.exec(a)[1];
    byWeek.set(w, [...(byWeek.get(w) || []), `"${a}": "${b}"`]);
  }
  const rows = [...byWeek.values()].map(pairs => `    ${pairs.join(', ')}`).join(',\n');
  return `  // Перенумерация 01.12.2026 (v102): программа 17 недель. Старая неделя 8 разделена: транзакции и идемпотентность
  // остались в неделе 8, outbox и Kafka — новая неделя 9 (новые ID w9-*); старая неделя 9 — неделя 10; неделя 11 —
  // пилот в банке; старые недели 10–15 — недели 12–17. Старый ID задачи → новый. Отметки по старым ID сайт не
  // переносит (решение пользователя); запись нужна check-content. Перенумерация v96 — в истории git.
  renamedTaskIds: {
${rows}
  },

`;
}

/* ------------------------------ data/practice.js ----------------------------- */

function practice() {
  const file = 'data/practice.js';
  let src = showBase(file);
  const fixtures = [];
  // Hand decisions apply to the parsed strings: the walk below compares them with the base text.
  const used = new Set();
  const hand = value => (HAND[file] || []).reduce((acc, [from, to]) => {
    if (!acc.includes(from)) return acc;
    if (used.has(from)) throw Error(`${file} hand: «${from}» in two strings`);
    used.add(from);
    return hold(acc, from, to, `${file} hand`);
  }, value);
  const blocks = basePractice().map(task => ({ task, start: src.indexOf(`    "id": "${task.id}",`) }));
  for (let i = blocks.length - 1; i >= 0; i--) {
    const { task, start } = blocks[i];
    const end = i + 1 < blocks.length ? blocks[i + 1].start : src.length;
    let block = src.slice(start, end);
    const label = `${file} ${task.id}`;
    const week = task.id === 'p-outbox' || task.id === 'p-fanout' ? 9 : task.week === 8 ? 8 : mapWeek(task.week);
    if (week !== task.week) block = once(block, `"week": ${task.week},`, `"week": ${week},`, `${label} week`);
    const planTasks = task.planTasks.map(id => ids[id]);
    count(file, 'task IDs', task.planTasks.filter(id => ids[id] !== id).length);
    if (planTasks.join() !== task.planTasks.join()) {
      block = once(block, `"planTasks": ${JSON.stringify(task.planTasks, null, 2).replace(/\n/g, '\n    ')}`, `"planTasks": ${JSON.stringify(planTasks, null, 2).replace(/\n/g, '\n    ')}`, `${label} planTasks`);
    }
    // Every other string, except the tests: the server runs them as they are (backend task JSON).
    const leaves = [];
    const walk = (value, path) => {
      if (typeof value === 'string') leaves.push([path, value]);
      else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) walk(v, [...path, k]);
    };
    walk(task, []);
    for (const [path, value] of leaves) {
      const key = path.join('.');
      if (key === 'files.tests.code' || key === 'id' || key.startsWith('planTasks.') || key === 'fixture') continue;
      const source = key === 'files.starter.code' || key === 'files.solution.code' ? dropCode(value, task, label) : value;
      const next = key === 'code' ? value.split(/,\s*/).map(c => mapCode(c, label)).join(', ') : release(texts(hand(source), file));
      if (next === value) continue;
      block = once(block, JSON.stringify(value), JSON.stringify(next), `${label} ${key}`);
      if (key === 'files.starter.code' || key === 'files.solution.code') fixtures.push({ task, kind: key.split('.')[1], code: next });
    }
    src = src.slice(0, start) + block + src.slice(end);
  }
  for (const [from] of HAND[file] || []) if (!used.has(from)) throw Error(`${file} hand: «${from}» not found`);
  put(file, src);
  for (const { task, kind, code } of fixtures) {
    const name = kind === 'starter' ? 'starter.go.txt' : task.files.solution.name;
    const path = `${task.fixture}/${name}`;
    const next = texts(dropCode(showBase(path), task, path), path);
    if (next.replace(/\n+$/, '') !== code) throw Error(`${path}: fixture and practice.js differ after the maps`);
    put(path, next);
  }
}
// The header comment of a task whose code changes names no code any more: the next renumbering leaves it alone.
const MOVED = new Set(Object.entries(codes).filter(([a, b]) => a !== b).map(([a]) => a));
function dropCode(code, task, where) {
  if (!MOVED.has(task.code)) return code;
  const next = code
    .replace(`: practice task ${task.code}. `, ': a practice task. ')
    .replace(` is the reference solution for practice task ${task.code}:`, ' is the reference solution for the practice task:');
  if (next === code) throw Error(`${where}: no code ${task.code} in the header comment`);
  if (next.includes(task.code)) throw Error(`${where}: ${task.code} is still in the code`);
  return next;
}
const mapCode = (code, where) => {
  if (!(code in codes)) throw Error(`${where}: unknown code ${code}`);
  if (codes[code] !== code) count('data/practice.js', 'codes');
  return codes[code];
};

/* ------------------------- cards, tracks, guides, audio ---------------------- */

function plainData() {
  for (const file of ['data/cards.js', 'data/tracks.js', 'data/guides.js']) {
    put(file, release(texts(mapIds(holdAll(showBase(file), HAND[file] || [], file), file), file)));
  }
}

function audio() {
  const file = 'data/audio.js';
  const src = showBase(file);
  const manifest = JSON.parse(src.replace(/^[\s\S]*?=\s*/, '').replace(/;\s*$/, ''));
  const items = {};
  for (const [key, entry] of Object.entries(manifest.items)) {
    let next = key;
    const m = /^plan:(.+)$/.exec(key);
    if (m) {
      if (!(m[1] in ids)) throw Error(`${file}: unknown task ${m[1]}`);
      next = `plan:${ids[m[1]]}`;
      if (next !== key) count(file, 'keys');
    }
    if (items[next]) throw Error(`${file}: two entries for ${next}`);
    items[next] = entry; // files keep their names: the name has the old key, the hash is of the text
  }
  const sorted = Object.fromEntries(Object.entries(items).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })));
  const header = src.slice(0, src.indexOf('const AUDIO = '));
  put(file, `${header}const AUDIO = ${JSON.stringify({ ...manifest, items: sorted }, null, 2)};\n`);
}

/* ------------------------------ site code, scripts ---------------------------- */

function siteCode() {
  let file = 'js/plan-view.js';
  let t = showBase(file);
  t = once(t, '// Раздел #/plan: программа на 15 недель с отметками выполнения.', '// Раздел #/plan: программа на 17 недель с отметками выполнения.', 'plan-view header');
  put(file, t);
  file = 'index.html';
  t = showBase(file);
  t = once(t, '<!-- ПРОГРАММА 15 НЕДЕЛЬ: заполняется js/plan-view.js из data/plan.js -->', '<!-- ПРОГРАММА 17 НЕДЕЛЬ: заполняется js/plan-view.js из data/plan.js -->', 'plan comment');
  t = once(t, 'aria-label="План подготовки на 15 недель"', 'aria-label="План подготовки на 17 недель"', 'plan label');
  if (t.split('?v=101').length !== 21) throw Error(`index.html: expected 20 ?v=101, found ${t.split('?v=101').length - 1}`);
  put(file, t.replaceAll('?v=101', '?v=102'));
}

function fixtures() {
  for (const path of ['docs/verification/fixtures/channels/review/review.go']) put(path, texts(showBase(path), path));
}

function scripts() {
  const file = 'scripts/program-md.mjs';
  let t = showBase(file);
  t = once(t, '// Builds PROGRAM_15_WEEKS_RU.md', '// Builds PROGRAM_17_WEEKS_RU.md', 'program-md header');
  t = once(t, "const OUT = 'PROGRAM_15_WEEKS_RU.md';", "const OUT = 'PROGRAM_17_WEEKS_RU.md';", 'program-md OUT');
  put(file, t);
  for (const file of ['scripts/gen-audio.mjs', 'scripts/audio-review.mjs']) {
    const t = showBase(file).replace(/'plan:(w\d+-(?:mon|tue|wed|thu|fri|sat|sun)-\d+)'/g, (m, id) => {
      if (!(id in ids)) throw Error(`${file}: unknown task ${id}`);
      if (ids[id] !== id) count(file, 'keys');
      return `'plan:${ids[id]}'`;
    });
    put(file, t);
  }
}

plan();
practice();
plainData();
audio();
siteCode();
fixtures();
scripts();

if (ambiguous.length) {
  console.error(`Ambiguous mentions of week 8 — decide each in HAND:\n${ambiguous.join('\n')}`);
  process.exit(1);
}
// A file the maps leave as it is stays untouched: later steps (audio, speech fixes) may have changed it.
for (const [file, text] of outputs) if (text === showBase(file)) outputs.delete(file);
for (const [file, text] of outputs) {
  if (!dry) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
}
console.log(JSON.stringify({ base: BASE, written: dry ? 0 : outputs.size, files: [...outputs.keys()], stats }, null, 2));
