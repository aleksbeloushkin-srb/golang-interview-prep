// v103: the sync track — eight practice tasks С1–С8 with a server check, variations В1–В4 as track steps,
// the page #/practice/track-sync, card c74 «Какой примитив sync выбрать», plan days of weeks 5, 6, 8, 9, 10.
// Texts: tasks-a.mjs (С1–С4, В1, В2), tasks-b.mjs (С5–С8, В3, В4), card.mjs, track.mjs; code — fixtures, byte for byte.
// Every file is read from the base commit, so a rerun gives the same output; data/audio.js is not written here.
//   node docs/verification/v103/add-sync.mjs [--dry-run]
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as A from './tasks-a.mjs';
import * as B from './tasks-b.mjs';
import { CARD, SPEECH as CARD_SPEECH } from './card.mjs';
import { TRACK_ID, TRACK, REVIEW_FIXTURES } from './track.mjs';

export const BASE = '057d029';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const showBase = file => execFileSync('git', ['show', `${BASE}:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });
const read = file => readFileSync(root + file, 'utf8');
const dry = process.argv.includes('--dry-run');
const outputs = new Map();
const J = JSON.stringify;

function once(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw Error(`${where}: expected exactly one «${from.slice(0, 80)}», found ${n}`);
  return text.replace(from, () => to);
}

// Card c74 «Какой примитив sync выбрать» is the map of the whole track: every kata and its task link it.
const withCard = links => (links || []).includes('c74') ? links : [...(links || []), 'c74'];
// Minimum Go of a task when it is above 1.22: tests on testing/synctest need 1.25, encoding/json/v2 — 1.27.
const GO_MIN = { 'p-condqueue': '1.25', 'p-singleflight': '1.25', 'p-moneyjson': '1.27' };
const PRACTICE = [...A.PRACTICE, ...B.PRACTICE].map(p => ({ ...p, links: withCard(p.links), ...(GO_MIN[p.id] ? { goMin: GO_MIN[p.id] } : {}) }));
const KATA_STEPS = new Set(PRACTICE.flatMap(p => p.katas || []));
const STEPS = Object.fromEntries([...A.STEPS, ...B.STEPS].map(s => [s.id, KATA_STEPS.has(s.id) ? { ...s, links: withCard(s.links) } : s]));
const PLAN_TEXT = { ...A.PLAN_TEXT, ...B.PLAN_TEXT };
// A plan item links exactly one step of the track: its «Готово, когда» is the step's doneWhen (plan-view,
// planKataDoneWhen), as for the channel katas — the kata is described once, in data/tracks.js.
// One wording for the four variations (fork B's texts for В3 and В4 are replaced on purpose):
const VARIATION_TEXT = {
  's7-1': { text: 'Вариация В1 (≈10 мин, локально): свой Once на atomic.Bool — почему второй вызов не ждёт инициализацию; тест пишешь сам', links: ['s7-1', 'p-lazyload'] },
  's7-2': { text: 'Вариация В2 (≈15 мин, локально): два мьютекса и встречные переводы A→B и B→A — порядок блокировок, как в W8-1; тест пишешь сам', links: ['s7-2', 'p-registry', 'p-transfers'] },
  's7-3': { text: 'Вариация В3 (≈10 мин, локально): найти вложенный RLock по дампу горутин после go test -timeout 5s', links: ['s7-3', 'p-rwcache'] },
  's7-4': { text: 'Вариация В4 (≈10 мин, локально): sync.OnceValues с ошибкой — повтора нет; когда это нормально, а когда нужен свой повтор (С4)', links: ['s7-4', 'p-lazyload'] }
};

// New plan items: [week, day, ID, after this item]. IDs are above every ID ever used for the prefix
// (git log -p origin/main: w5-thu 4, w5-sat 5, w6-sat 6, w8-sat 7, w9-sat 9, w10-sat 6).
const PLACES = [
  ['w5', 'Чт', 'w5-thu-5', 'w5-thu-3', 's1-1'],
  ['w5', 'Чт', 'w5-thu-6', 'w5-thu-5', 's1-2'],
  ['w5', 'Сб', 'w5-sat-6', 'w5-sat-1', 's2-1'],
  ['w5', 'Сб', 'w5-sat-7', 'w5-sat-6', 's2-2'],
  ['w6', 'Сб', 'w6-sat-7', 'w6-sat-2', 's3-1'],
  ['w8', 'Сб', 'w8-sat-8', 'w8-sat-5', 's4-1'],
  ['w8', 'Сб', 'w8-sat-9', 'w8-sat-8', 's7-1'],
  ['w8', 'Сб', 'w8-sat-10', 'w8-sat-9', 's7-2'],
  ['w9', 'Сб', 'w9-sat-10', 'w9-sat-7', 's5-1'],
  ['w9', 'Сб', 'w9-sat-11', 'w9-sat-10', 's7-3'],
  ['w10', 'Сб', 'w10-sat-7', 'w10-sat-5', 's6-1'],
  ['w10', 'Сб', 'w10-sat-8', 'w10-sat-7', 's6-2'],
  ['w10', 'Сб', 'w10-sat-9', 'w10-sat-8', 's7-4']
];
// Day budgets: week 5 — 665 (Thursday +35, of it 15 from the shorter «Ловушки sync»), week 6 — 625, week 10 — 685;
// weeks 8 and 9 kept the time in v102.
const MINUTES = [['w5', 'Чт', 90, 110], ['w5', 'Сб', 240, 285], ['w6', 'Сб', 240, 265], ['w10', 'Сб', 240, 280]];

const item = (id, src) => {
  const t = VARIATION_TEXT[src] || PLAN_TEXT[src]; // variations: one wording for all four
  if (!t) throw Error(`no plan text for ${src}`);
  if (!t.links.includes(src)) throw Error(`plan item ${id}: does not link its step ${src}`);
  // Only its own step: another kata link (С8+ → К3.5) would leave the item without «Готово, когда».
  const links = t.links.filter(l => l === src || !/^[ksd]\d+-/.test(l));
  return { id, text: t.text, links, optional: STEPS[src]?.optional || t.optional || undefined };
};
const taskLine = t => {
  const parts = [`id: ${J(t.id)}`, `text: ${J(t.text)}`];
  if (t.links?.length) parts.push(`links: [${t.links.map(J).join(', ')}]`);
  if (t.optional) parts.push('optional: true');
  return `{ ${parts.join(', ')} }`;
};

/* ------------------------------- data/plan.js ------------------------------- */

function plan() {
  const file = 'data/plan.js';
  let t = showBase(file);
  const items = PLACES.map(([w, day, id, after, src]) => ({ w, day, id, after, item: item(id, src), src }));
  for (const { id, after, item: it } of items) {
    const line = t.split('\n').find(l => l.includes(`{ id: "${after}",`));
    if (!line) throw Error(`plan: no ${after}`);
    const indent = line.match(/^\s*/)[0];
    const bare = line.replace(/,$/, '');
    // The new item goes right after its anchor; a trailing comma moves to the anchor if it was the last one.
    t = once(t, `${line}\n`, `${bare},\n${indent}${taskLine(it)}${line.endsWith(',') ? ',' : ''}\n`, `plan after ${after}`);
    if (t.includes(`{ id: "${id}", text:`) === false) throw Error(`plan: ${id} not placed`);
  }
  // The sync theory of week 5 links the card that maps the primitives.
  const thu1 = t.split('\n').find(l => l.includes('{ id: "w5-thu-1",'));
  t = once(t, thu1, thu1.replace('links: ["c15", "c20", "c21", "c22", "c56",', 'links: ["c15", "c20", "c21", "c22", "c56", "c74",'), 'w5-thu-1 links');
  // «Ловушки sync» gives 15 minutes to С1 and С2: the same traps, but in code.
  t = once(t, `{ id: "${A.THURSDAY_NOTE.id}", text: ${J(A.THURSDAY_NOTE.from)}`, `{ id: "${A.THURSDAY_NOTE.id}", text: ${J(A.THURSDAY_NOTE.text)}`, 'w5-thu-3 text');
  for (const [w, day, from, to] of MINUTES) {
    const start = t.indexOf(`      id: "${w}",`);
    const end = t.indexOf('\n    },\n', start);
    const region = t.slice(start, end);
    const next = once(region, `label: "${day}", minutes: ${from},`, `label: "${day}", minutes: ${to},`, `${w} ${day} minutes`);
    t = t.slice(0, start) + next + t.slice(end);
  }
  t = once(t, 'revision: "2026-12-01",', 'revision: "2026-12-02",', 'revision');
  outputs.set(file, t);
  return items;
}

/* ------------------------------ data/practice.js ----------------------------- */

const BEFORE = { 'p-peak': 'p-parallelfetch', 'p-registry': 'p-parallelfetch', 'p-rwcache': 'p-parallelfetch', 'p-lazyload': 'p-parallelfetch', 'p-condqueue': 'p-accountsapi', 'p-quotebook': 'p-outbox', 'p-poolbuf': 'p-tee', 'p-singleflight': 'p-tee' };

function practice(items) {
  const file = 'data/practice.js';
  let t = showBase(file);
  const groups = new Map();
  for (const p of PRACTICE) {
    if (!BEFORE[p.id]) throw Error(`practice: no place for ${p.id}`);
    groups.set(BEFORE[p.id], [...(groups.get(BEFORE[p.id]) || []), p]);
  }
  for (const [before, list] of groups) {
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
  for (const [id, goMin] of Object.entries(GO_MIN)) {
    if (PRACTICE.some(p => p.id === id)) continue;
    const start = t.indexOf(`    "id": ${J(id)},`);
    const week = t.indexOf('\n    "week": ', start);
    const end = t.indexOf('\n', week + 1);
    if (start < 0 || week < 0) throw Error(`goMin: no task ${id}`);
    t = t.slice(0, end) + `\n    "goMin": ${J(goMin)},` + t.slice(end);
  }
  outputs.set(file, t);
}

/* ------------------------------- data/tracks.js ------------------------------ */

const str = (v, pad) => Array.isArray(v) ? `[${v.map(x => str(x, pad)).join(', ')}]` : J(v);
function stepJs(step, pad) {
  const p = ' '.repeat(pad);
  const head = [`id: ${J(step.id)}`, `label: ${J(step.label)}`, `title: ${J(step.title)}`];
  if (step.minutes) head.push(`minutes: ${step.minutes}`);
  if (step.optional) head.push('optional: true');
  if (step.oral) head.push('oral: true');
  const lines = [head.join(', ')];
  for (const key of ['doneWhen', 'variation', 'sayEN']) if (step[key]) lines.push(`${key}: ${J(step[key])}`);
  if (step.links?.length) lines.push(`links: ${str(step.links)}`);
  if (step.refs?.length) lines.push(`refs: [${step.refs.map(r => `{ t: ${J(r.t)}, u: ${J(r.u)} }`).join(', ')}]`);
  if (step.review?.length) {
    lines.push(`review: [\n${step.review.map(r => `${p}    {\n${p}      title: ${J(r.title)},\n${p}      question: ${J(r.question)},\n${p}      code: ${J(r.code)},\n${p}      answer: ${J(r.answer)}\n${p}    }`).join(',\n')}\n${p}  ]`);
  }
  return `${p}{\n${lines.map(l => `${p}  ${l}`).join(',\n')}\n${p}}`;
}

function tracks() {
  const file = 'data/tracks.js';
  let t = showBase(file);
  const used = new Set();
  const blocks = TRACK.blocks.map(block => {
    const steps = block.steps.map(id => {
      const step = { ...STEPS[id] };
      if (!STEPS[id]) throw Error(`track: no step ${id}`);
      delete step.whenRU; // every step stands in a plan day: the plan says when
      step.links = (step.links || []).filter(l => !/^[ksd]\d+-/.test(l)); // a step links site material, not other katas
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
    reviewFixture: [${REVIEW_FIXTURES.map(J).join(', ')}],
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
  t = once(t, '// нет в днях плана, называет свой резерв (whenRU). Ссылка на блок ("k1") только ведёт к нему. Код review — дословно из\n// docs/verification/fixtures/channels/review/review.go; там же тесты, которые показывают ошибку.',
    '// нет в днях плана, называет свой резерв (whenRU). Ссылка на блок ("k1") только ведёт к нему. Код review — дословно из\n// проверенной фикстуры трека (reviewFixture); там же тесты, которые показывают ошибку. Шаги: k — каналы, s — sync.', 'tracks header');
  outputs.set(file, t);
}

/* ------------------------------- data/cards.js ------------------------------- */

function cards() {
  const file = 'data/cards.js';
  let t = showBase(file);
  const entry = JSON.stringify(CARD, null, 2).split('\n').map(l => `  ${l}`).join('\n');
  // Module 3 keeps its cards together: c74 after c56, before c23.
  t = once(t, '  {\n    "id": "c23",', `${entry},\n  {\n    "id": "c23",`, 'cards order');
  outputs.set(file, t);
}

/* ------------------------------ site code, speech ----------------------------- */

function site() {
  const file = 'index.html';
  let t = showBase(file);
  t = once(t, `onclick="setFilter('m3')">3. Каналы, Select и Sync (12)</button>`, `onclick="setFilter('m3')">3. Каналы, Select и Sync (13)</button>`, 'm3 chip');
  if (t.split('?v=102').length !== 21) throw Error('index.html: expected 20 ?v=102');
  outputs.set(file, t.replaceAll('?v=102', '?v=103'));
}

// Symbols read badly aloud: the page keeps them, the recording says them in words.
const SPEECH_TALKS = {
  'practice:p-singleflight:talk': [['singleflight collapses them', 'single flight collapses them'], ['singleflight only holds a key', 'single flight only holds a key']],
  'practice:p-condqueue:talk': [['In tests I use synctest:', 'In tests I use sync test:'], ['so synctest dot Wait tells me', 'so sync test dot Wait tells me']]
};
const SPEECH = { ...(A.SPEECH || {}), ...(B.SPEECH || {}), ...(CARD_SPEECH || {}), ...SPEECH_TALKS };
function speech() {
  const file = 'scripts/gen-audio.mjs';
  let t = showBase(file);
  const entries = Object.entries(SPEECH).filter(([, pairs]) => pairs.length);
  if (!entries.length) return;
  const block = entries.map(([key, pairs]) => `  ${J(key).replace(/^"|"$/g, "'")}: [\n${pairs.map(([a, b]) => `    [${J(a)}, ${J(b)}]`).join(',\n')}\n  ],`).join('\n');
  t = once(t, 'const SPEECH_FIXES = {\n', `const SPEECH_FIXES = {\n${block}\n`, 'speech fixes');
  outputs.set(file, t);
}

const items = plan();
practice(items);
tracks();
cards();
site();
speech();
// A file that already differs from the base and would change again — a rebuild after text edits, or a hand edit
// after the last run (speech fixes after listening, a rebase) — is overwritten only with --force: nothing is lost silently.
const force = process.argv.includes('--force');
const changed = [...outputs].filter(([file, text]) => { const now = read(file); return now !== text && now !== showBase(file); }).map(([file]) => file);
if (changed.length && !force && !dry) throw Error(`add-sync would overwrite edits in ${changed.join(', ')}; check them and rerun with --force`);
for (const [file, text] of outputs) if (!dry) writeFileSync(root + file, text);
console.log(`add-sync: ${dry ? 'dry run, ' : ''}${[...outputs.keys()].join(', ')}`);
