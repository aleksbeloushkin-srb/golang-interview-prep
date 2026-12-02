// v104: the data track — eleven practice tasks on database/sql with a fake driver (server check), three katas on
// PostgreSQL (locally), the oral Д5.5, two guides, the page #/practice/track-data, plan days of weeks 6–9.
// Texts: tasks-e.mjs (blocks 1–3), tasks-f.mjs (blocks 4–5, local katas), guides.mjs, track.mjs; code — fixtures.
// Every file is read from the base commit, so a rerun gives the same output; data/audio.js is not written here.
// A file that already differs from the base and would change again is overwritten only with --force.
//   node docs/verification/v104/add-data.mjs [--dry-run] [--force]
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as E from './tasks-e.mjs';
import * as F from './tasks-f.mjs';
import { GUIDES, GUIDE_LINKS } from './guides.mjs';
import { TRACK_ID, TRACK } from './track.mjs';

export const BASE = 'd074ad1';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const showBase = file => execFileSync('git', ['show', `${BASE}:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });
const read = file => readFileSync(root + file, 'utf8');
const dry = process.argv.includes('--dry-run');
const force = process.argv.includes('--force');
const outputs = new Map();
const J = JSON.stringify;

function once(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw Error(`${where}: expected exactly one «${from.slice(0, 80)}», found ${n}`);
  return text.replace(from, () => to);
}

const PRACTICE = [...E.PRACTICE, ...F.PRACTICE];
// The katas on PostgreSQL have no practice task: their files are a guide page (one section per kata), and the
// step and the plan item link that section.
const PG_SECTION = { 'd2-3': 'keyset', 'd5-2': 'outboxbatch', 'd5-3': 'lease' };
const pgLink = step => `g-data-pg-${PG_SECTION[step]}`;
const STEPS = Object.fromEntries([...E.STEPS, ...F.STEPS].map(s => [s.id, PG_SECTION[s.id] ? { ...s, links: [pgLink(s.id), ...(s.links || [])] } : s]));
const PLAN_TEXT = Object.fromEntries(Object.entries({ ...E.PLAN_TEXT, ...F.PLAN_TEXT }).map(([id, x]) => [id, PG_SECTION[id] ? { ...x, links: [id, pgLink(id), ...x.links.filter(l => l !== id)] } : x]));

// Items that are not a kata: the guides before the first kata and «10 практик» from memory.
const OWN_TEXT = {
  'w6-mon-4': { text: 'Справка «database/sql за 10 минут» (≈10 мин): пул, QueryRow и Scan, обход Rows, NULL, транзакция — перед первой катой трека данных', links: ['g-data-sql'] },
  'w6-fri-1': { text: '«10 практик работы с данными» (≈5 мин): пробежать — к ним вернёшься по памяти в субботу недели 9', links: ['g-data-practices'] },
  'w9-sat-12': { text: '«10 практик работы с данными» по памяти (≈10 мин): назвать каждую практику и кату, где она тренировалась, потом сверить со справкой', links: ['g-data-practices'] }
};
const OWN_ACCEPT = {
  'w6-mon-4': 'Без подсказки: чем `*sql.DB` отличается от соединения, почему `rows.Close` и `rows.Err` обязательны, что вернёт `Scan` после `QueryRow`, если строки нет, и как прочитать колонку с `NULL`.',
  'w6-fri-1': 'Названы практики, которые тренируют каты Д1.1 и Д1.2 этой недели, и одна практика, которой в катах нет.',
  'w9-sat-12': 'Восемь практик из десяти названы по памяти вместе с катой; по каждой забытой — одна фраза, почему она важна.'
};

// New plan items: [week, day, ID, after this item, source]. IDs are above every ID ever used for the prefix
// (git log -p origin/main: w6-mon 3, w6-fri — never, w7-wed 3, w7-thu 2, w8-mon 2, w8-thu 4, w9-mon 3,
// w9-tue 3, w9-thu 6, w9-sat 11). Friday of week 6 is a new day.
const PLACES = [
  ['w6', 'Пн', 'w6-mon-4', 'w6-mon-3', 'w6-mon-4'],
  ['w6', 'Пн', 'w6-mon-5', 'w6-mon-4', 'd3-1'],
  ['w6', 'Пт', 'w6-fri-1', null, 'w6-fri-1'],
  ['w6', 'Пт', 'w6-fri-2', 'w6-fri-1', 'd1-1'],
  ['w6', 'Пт', 'w6-fri-3', 'w6-fri-2', 'd1-2'],
  ['w7', 'Ср', 'w7-wed-4', 'w7-wed-3', 'd2-1'],
  ['w7', 'Ср', 'w7-wed-5', 'w7-wed-4', 'd2-2'],
  ['w7', 'Чт', 'w7-thu-3', 'w7-thu-2', 'd2-4'],
  ['w8', 'Пн', 'w8-mon-3', 'w8-mon-1', 'd4-1'],
  ['w8', 'Пн', 'w8-mon-4', 'w8-mon-3', 'd4-2'],
  ['w8', 'Чт', 'w8-thu-5', 'w8-sat-4', 'd2-3'],
  ['w8', 'Чт', 'w8-thu-6', 'w8-thu-5', 'd1-3'],
  ['w9', 'Пн', 'w9-mon-4', 'w9-mon-3', 'd5-1'],
  ['w9', 'Пн', 'w9-mon-5', 'w9-mon-4', 'd5-2'],
  ['w9', 'Вт', 'w9-tue-4', 'w9-tue-3', 'd5-3'],
  ['w9', 'Вт', 'w9-tue-5', 'w9-tue-4', 'd3-2'],
  ['w9', 'Чт', 'w9-thu-7', 'w9-thu-5', 'd5-5'],
  ['w9', 'Сб', 'w9-sat-12', 'w9-sat-11', 'w9-sat-12']
];
// Day budgets: week 6 — 685 (Monday +25: the database/sql guide before the first kata Д3.1; a new Friday of 35),
// week 7 — 675 (Wednesday +30); weeks 8 and 9 kept the time for these katas in v102.
const MINUTES = [['w6', 'Пн', 90, 115], ['w7', 'Ср', 90, 120]];
// A kata item also links the guide section it leans on.
const GUIDE_SECTION = { 'd1-2': 'g-data-sql-null', 'd2-1': 'g-data-sql-rows', 'd4-1': 'g-data-sql-tx', 'd2-3': 'g-data-sql-pgx' };
// «Чего на сайте нет» (plain text, no inline code): the katas on the fake driver and the local PostgreSQL ones change it.
const GAPS = [
  ['Практикум недели работает в памяти; PostgreSQL проверяется только в своём проекте.', 'Практикум недели — в памяти и на фейковом драйвере database/sql; настоящий PostgreSQL — в своём проекте и в кате Д2.3, только локально.'],
  ['Практикум недели работает в памяти; PostgreSQL и Kafka в Docker Compose проверяются только в своём проекте.', 'Практикум недели — в памяти и на фейковом драйвере database/sql; PostgreSQL (каты Д5.2, Д5.3) и Kafka в Docker Compose — только локально.']
];

const item = (id, src) => {
  const own = OWN_TEXT[src];
  if (own) return { id, text: own.text, links: own.links };
  const t = PLAN_TEXT[src];
  if (!t) throw Error(`no plan text for ${src}`);
  if (!t.links.includes(src)) throw Error(`plan item ${id}: does not link its step ${src}`);
  // Only its own step: «Готово, когда» comes from that step (planKataDoneWhen), as for the other katas.
  const links = [...t.links.filter(l => l === src || !/^[ksd]\d+-/.test(l)), ...(GUIDE_SECTION[src] ? [GUIDE_SECTION[src]] : [])];
  if (/`/.test(t.text)) throw Error(`plan item ${id}: backticks are shown as they are in a plan item`);
  return { id, text: t.text, links, optional: STEPS[src]?.optional || t.optional || undefined };
};
const taskLine = t => {
  const parts = [`id: ${J(t.id)}`, `text: ${J(t.text)}`];
  if (t.links?.length) parts.push(`links: [${t.links.map(J).join(', ')}]`);
  if (t.optional) parts.push('optional: true');
  return `{ ${parts.join(', ')} }`;
};
const weekRegion = (t, w) => {
  const start = t.indexOf(`      id: "${w}",`);
  const end = t.indexOf('\n    },\n', start);
  if (start < 0 || end < 0) throw Error(`plan: week ${w}`);
  return { start, end };
};

/* ------------------------------- data/plan.js ------------------------------- */

function plan() {
  const file = 'data/plan.js';
  let t = showBase(file);
  const items = PLACES.map(([w, day, id, after, src]) => ({ w, day, id, after, src, item: item(id, src) }));
  // Week 6 gets a Friday, before Saturday.
  {
    const { start, end } = weekRegion(t, 'w6');
    const region = t.slice(start, end);
    const first = items.find(x => x.after === null);
    const friday = `        {\n          label: "Пт", minutes: 35, tasks: [\n            ${taskLine(first.item)}\n          ]\n        },\n`;
    const sat = region.indexOf('        {\n          label: "Сб",');
    if (sat < 0) throw Error('plan: no Saturday in w6');
    t = t.slice(0, start) + region.slice(0, sat) + friday + region.slice(sat) + t.slice(end);
  }
  for (const { id, after, item: it } of items.filter(x => x.after !== null)) {
    const line = t.split('\n').find(l => l.includes(`{ id: "${after}",`));
    if (!line) throw Error(`plan: no ${after}`);
    const indent = line.match(/^\s*/)[0];
    const bare = line.replace(/,$/, '');
    t = once(t, `${line}\n`, `${bare},\n${indent}${taskLine(it)}${line.endsWith(',') ? ',' : ''}\n`, `plan after ${after}`);
    if (!t.includes(`{ id: "${id}", text:`)) throw Error(`plan: ${id} not placed`);
  }
  // Д5.4 is the relay variation of W9-3: its step is reached from the W9-3 item, which keeps its own criterion.
  const dlq = t.split('\n').find(l => l.includes('{ id: "w9-sat-9",'));
  t = once(t, dlq, dlq.replace('links: ["p-dlq",', 'links: ["p-dlq", "d5-4",'), 'w9-sat-9 links');
  for (const [w, day, from, to] of MINUTES) {
    const { start, end } = weekRegion(t, w);
    const next = once(t.slice(start, end), `label: "${day}", minutes: ${from},`, `label: "${day}", minutes: ${to},`, `${w} ${day} minutes`);
    t = t.slice(0, start) + next + t.slice(end);
  }
  for (const [from, to] of GAPS) t = once(t, J(from), J(to), 'gaps');
  // Criteria of the two items without a kata, next to the other criteria of their day.
  for (const [id, text] of Object.entries(OWN_ACCEPT)) {
    const prefix = id.replace(/-\d+$/, '');
    const week = prefix.split('-')[0];
    const sameDay = [...t.matchAll(new RegExp(`^    "${prefix}-\\d+": \\{ accept: .*\\},?$`, 'gm'))].pop()
      || [...t.matchAll(new RegExp(`^    "${week}-[a-z]+-\\d+": \\{ accept: .*\\},?$`, 'gm'))].pop();
    if (!sameDay) throw Error(`acceptance: no place for ${id}`);
    const line = sameDay[0];
    t = once(t, line, `${line.replace(/,$/, '')},\n    ${J(id)}: { accept: ${J(text)} }${line.endsWith(',') ? ',' : ''}`, `acceptance ${id}`);
  }
  t = once(t, 'revision: "2026-12-02",', 'revision: "2026-12-03",', 'revision');
  outputs.set(file, t);
  return items;
}

/* ------------------------------ data/practice.js ----------------------------- */

const BEFORE = { 6: 'p-accountsapi', 7: 'p-transfers', 8: 'p-outbox', 9: 'p-singleflight' };

function practice(items) {
  const file = 'data/practice.js';
  let t = showBase(file);
  const groups = new Map();
  for (const p of PRACTICE) {
    const before = BEFORE[p.week];
    if (!before) throw Error(`practice: no place for ${p.id} (week ${p.week})`);
    groups.set(before, [...(groups.get(before) || []), p]);
  }
  for (const [before, list] of groups) {
    list.sort((a, b) => Number(a.code.split('-')[1]) - Number(b.code.split('-')[1]));
    const entries = list.map(p => {
      const code = name => read(`${p.fixture}/${name}`).replace(/\n+$/, '');
      const planTasks = items.filter(x => x.item.links?.includes(p.id)).map(x => x.id);
      if (!planTasks.length) throw Error(`practice ${p.id}: no plan item links it`);
      const task = {
        id: p.id, code: p.code, week: p.week, ...(p.goMin ? { goMin: p.goMin } : {}), title: p.title, titleEN: p.titleEN, goalRU: p.goalRU,
        contractRU: p.contractRU, contractEN: p.contractEN, ...(p.setup ? { setup: p.setup } : {}), planTasks,
        links: p.links, ...(p.refs ? { refs: p.refs } : {}), hints: p.hints, talkEN: p.talkEN,
        ...(p.invariantsRU ? { invariantsRU: p.invariantsRU } : {}), pitfalls: p.pitfalls, followUps: p.followUps,
        ...(p.katas ? { katas: p.katas } : {}), ...(p.note ? { note: p.note } : {}), fixture: p.fixture,
        files: {
          starter: { name: p.names.starter, code: code('starter.go.txt') },
          tests: { name: p.names.tests, code: code(p.names.tests) },
          solution: { name: p.names.solution, code: code(p.names.solution) }
        }
      };
      return JSON.stringify(task, null, 2).split('\n').map(l => `  ${l}`).join('\n');
    }).join(',\n');
    t = once(t, `  {\n    "id": ${J(before)},`, `${entries},\n  {\n    "id": ${J(before)},`, `practice before ${before}`);
  }
  outputs.set(file, t);
}

/* ------------------------------- data/tracks.js ------------------------------ */

function stepJs(step, pad) {
  const p = ' '.repeat(pad);
  const head = [`id: ${J(step.id)}`, `label: ${J(step.label)}`, `title: ${J(step.title)}`];
  if (step.minutes) head.push(`minutes: ${step.minutes}`);
  if (step.optional) head.push('optional: true');
  if (step.oral) head.push('oral: true');
  const lines = [head.join(', ')];
  for (const key of ['doneWhen', 'variation', 'sayEN']) if (step[key]) lines.push(`${key}: ${J(step[key])}`);
  if (step.links?.length) lines.push(`links: [${step.links.map(J).join(', ')}]`);
  if (step.refs?.length) lines.push(`refs: [${step.refs.map(r => `{ t: ${J(r.t)}, u: ${J(r.u)} }`).join(', ')}]`);
  return `${p}{\n${lines.map(l => `${p}  ${l}`).join(',\n')}\n${p}}`;
}

function tracks() {
  const file = 'data/tracks.js';
  let t = showBase(file);
  const used = new Set();
  const blocks = TRACK.blocks.map(block => {
    const steps = block.steps.map(id => {
      if (!STEPS[id]) throw Error(`track: no step ${id}`);
      const step = { ...STEPS[id] };
      delete step.whenRU; // every step stands in a plan day: the plan says when
      step.links = (step.links || []).filter(l => !/^[ksd]\d+-/.test(l));
      used.add(id);
      return stepJs(step, 10);
    }).join(',\n');
    const refs = block.refs ? `\n        refs: [\n${block.refs.map(r => `          { t: ${J(r.t)}, u: ${J(r.u)} }`).join(',\n')}\n        ],` : '';
    return `      {\n        id: ${J(block.id)},\n        title: ${J(block.title)},${refs}\n        steps: [\n${steps}\n        ]\n      }`;
  }).join(',\n');
  const extra = Object.keys(STEPS).filter(id => !used.has(id));
  if (extra.length) throw Error(`track: steps without a block: ${extra.join(', ')}`);
  const pairs = rows => `[\n${rows.map(([a, b]) => `      [${J(a)}, ${J(b)}]`).join(',\n')}\n    ]`;
  const track = `  ${J(TRACK_ID)}: {
    title: ${J(TRACK.title)},
    katasAreTasks: true,
    intro: [
${TRACK.intro.map(s => `      ${J(s)}`).join(',\n')}
    ],
    rules: ${pairs(TRACK.rules)},
    versions: ${pairs(TRACK.versions)},
    blocks: [
${blocks}
    ]
  }`;
  t = once(t, '\n  }\n};\n', `\n  },\n${track}\n};\n`, 'tracks end');
  t = once(t, 'Шаги: k — каналы, s — sync.', 'Шаги: k — каналы, s — sync, d — данные.', 'tracks header');
  outputs.set(file, t);
}

/* ------------------------------- data/guides.js ------------------------------ */

const js = (value, indent) => {
  const pad = ' '.repeat(indent);
  if (Array.isArray(value)) {
    if (value.every(v => typeof v === 'string')) return `[\n${value.map(v => `${pad}  ${J(v)}`).join(',\n')}\n${pad}]`;
    return `[\n${value.map(v => `${pad}  ${js(v, indent + 2)}`).join(',\n')}\n${pad}]`;
  }
  if (value && typeof value === 'object') {
    if (Object.values(value).every(v => typeof v === 'string')) return `{ ${Object.entries(value).map(([k, v]) => `${k}: ${J(v)}`).join(', ')} }`;
    return `{\n${Object.entries(value).map(([k, v]) => `${pad}  ${k}: ${js(v, indent + 2)}`).join(',\n')}\n${pad}}`;
  }
  return J(value);
};

const REPO = 'https://github.com/aleksbeloushkin-srb/golang-interview-prep/blob/main/';
function pgGuide() {
  const sections = Object.entries(PG_SECTION).map(([stepId, id]) => {
    const step = STEPS[stepId], files = F.PG_FILES[stepId], text = PLAN_TEXT[stepId].text.replace(/^Ката [^:]+: /, '');
    const solution = files.files.find(([from]) => from === 'starter.go.txt')[1];
    return {
      id,
      title: `${step.label}. ${step.title.replace(/`/g, '')} — неделя ${files.week}`,
      paragraphs: [
        `${text[0].toUpperCase()}${text.slice(1)}. Положи файлы в \`week${files.week}/${id}\` своего go-prep, подними базу и запусти тест: он падает на заготовке.`,
        `Вариация: ${step.variation}`
      ],
      files: files.files.map(([from, name]) => ({ name, code: read(`${files.dir}/${from}`).replace(/\n+$/, '') })),
      links: [{ t: `Эталон ${solution} — после своей попытки (GitHub)`, u: `${REPO}${files.dir}/${solution}` }]
    };
  });
  return {
    title: 'Каты на PostgreSQL: Д2.3, Д5.2, Д5.3',
    intro: [
      'Три каты трека «Данные в Go», которым нужна настоящая база: keyset-курсор, пачка outbox с двумя relay и аренда вместо открытой транзакции. Проверки на сервере у них нет — заготовка, тест и `compose.yaml` ниже, запуск у себя.',
      'Тесты — под тегом `pgdb`: без базы и без тега они не запускаются, с тегом и без `DATABASE_URL` падают с подсказкой — незапущенная ката не выглядит решённой.'
    ],
    sections: [
      {
        id: 'run',
        title: 'Как запустить',
        paragraphs: ['Один раз в go-prep добавь драйвер, потом для каждой каты: поднять PostgreSQL из её `compose.yaml`, запустить тест с `DATABASE_URL`, убрать базу. Порт 55432 не мешает локальному PostgreSQL.', 'Тесты этих кат собираются только с тегом `pgdb`: обычный `go test ./...` и CI go-prep их не видят и не краснеют без базы. С тегом и без `DATABASE_URL` тест падает с подсказкой — пропуск выглядел бы зелёным.'],
        code: { label: 'Команды из корня go-prep', text: [
          'go get github.com/jackc/pgx/v5@v5.8.0',
          'docker compose -f week8/keyset/compose.yaml up -d --wait',
          "DATABASE_URL='postgres://prep:prep@localhost:55432/prep?sslmode=disable' go test -tags pgdb -race -count=1 ./week8/keyset/",
          'docker compose -f week8/keyset/compose.yaml down -v'
        ].join('\n') }
      },
      ...sections
    ]
  };
}

function guides() {
  const file = 'data/guides.js';
  let t = showBase(file);
  const end = '\n};\n\n// Ссылки из плана: id → страница справки и раздел.';
  const all = { ...GUIDES, 'data-pg': pgGuide() };
  const allLinks = [...GUIDE_LINKS,
    ...Object.entries(PG_SECTION).map(([stepId, id]) => [pgLink(stepId), 'data-pg', id, `${STEPS[stepId].label} на PostgreSQL: файлы и запуск`])];
  const body = Object.entries(all).map(([id, g]) => `  ${J(id)}: ${js(g, 2)}`).join(',\n');
  t = once(t, end, `,\n${body}${end}`, 'guides end');
  const lastLink = t.slice(t.lastIndexOf('\n  "g-'), t.lastIndexOf('\n};'));
  const links = allLinks.map(([id, g, section, label]) => `  ${J(id)}: { guide: ${J(g)}, section: ${section === null ? 'null' : J(section)}, label: ${J(label)} }`).join(',\n');
  t = once(t, `${lastLink}\n};`, `${lastLink},\n${links}\n};`, 'guide links');
  outputs.set(file, t);
}

/* ------------------------------ site code, speech ----------------------------- */

function site() {
  const file = 'index.html';
  const t = showBase(file);
  if (t.split('?v=103').length !== 21) throw Error('index.html: expected 20 ?v=103');
  outputs.set(file, t.replaceAll('?v=103', '?v=104'));
}

// Symbols read badly aloud: the page keeps them, the recording says them in words.
const SPEECH = { ...(E.SPEECH || {}), ...(F.SPEECH || {}),
  'practice:p-retrytx:talk': [['Under concurrent load Postgre SQL can abort a transaction with a serialization failure, code 40001, or a deadlock, code 40P01.', 'Under concurrent load Postgres can abort a transaction with a serialization failure, code four zero zero zero one, or a deadlock, code four zero P zero one.']]
};
function speech() {
  const file = 'scripts/gen-audio.mjs';
  const entries = Object.entries(SPEECH).filter(([, pairs]) => pairs.length);
  if (!entries.length) return;
  let t = showBase(file);
  const block = entries.map(([key, pairs]) => `  '${key}': [\n${pairs.map(([a, b]) => `    [${J(a)}, ${J(b)}]`).join(',\n')}\n  ],`).join('\n');
  t = once(t, 'const SPEECH_FIXES = {\n', `const SPEECH_FIXES = {\n${block}\n`, 'speech fixes');
  outputs.set(file, t);
}

const items = plan();
practice(items);
tracks();
guides();
site();
speech();
const changed = [...outputs].filter(([file, text]) => { const now = read(file); return now !== text && now !== showBase(file); }).map(([file]) => file);
if (changed.length && !force && !dry) throw Error(`add-data would overwrite edits in ${changed.join(', ')}; check them and rerun with --force`);
if (changed.length && dry) console.log(`dry run: a real run needs --force for ${changed.join(', ')}`);
for (const [file, text] of outputs) if (!dry) writeFileSync(root + file, text);
console.log(`add-data: ${dry ? 'dry run, ' : ''}${[...outputs.keys()].join(', ')}`);
