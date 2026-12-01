// v102: splits the old week 8 into week 8 «Проект II-а: транзакции и идемпотентность» and week 9 «Проект II-б:
// outbox → Kafka» (layout: PROGRAM-16-LAYOUT.md, section 2, and PROGRAM-17-LAYOUT.md, section 2). Runs after
// renumber.mjs: the task lines are taken from the renumbered week 8 as they are and laid out by the new days.
// New items: W8-3 «Сверка ledger» (w8-sat-7), W9-3 «Потребитель с DLQ» (w9-sat-9) with their practice tasks
// (texts — tasks-content.mjs, code — fixtures), the outbox talk on its own (w9-sat-8), the Kafka theory (w9-thu-6)
// with its guide, LC 23 (w9-fri-1). A rerun on changed files refuses.
//   node docs/verification/v102/renumber.mjs && node docs/verification/v102/split-week8.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { root } from './maps.mjs';
import { KAFKA_GUIDE, KAFKA_GUIDE_LINKS } from './kafka-guide.mjs';
import { PLAN_TASKS_BEFORE, ACCEPTANCE, TALKS, PRACTICE, PLAN_TASKS_ADD } from './tasks-content.mjs';

const read = p => readFileSync(root + p, 'utf8');
const write = (p, t) => writeFileSync(root + p, t);
const J = JSON.stringify;

function once(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw Error(`${where}: expected exactly one «${from.slice(0, 80)}», found ${n}`);
  return text.replace(from, () => to);
}

const taskLine = t => {
  const parts = [`id: ${J(t.id)}`, `text: ${J(t.text)}`];
  if (t.links) parts.push(`links: [${t.links.map(J).join(', ')}]`);
  if (t.lc) parts.push(`lc: ${t.lc}`);
  if (t.talk) parts.push(`talk: ${J(t.talk)}`);
  if (t.refs) parts.push(`refs: [${t.refs.map(r => `{ t: ${J(r.t)}, u: ${J(r.u)} }`).join(', ')}]`);
  return `{ ${parts.join(', ')} }`;
};

// Items of the old week 8 that change; the rest are moved as they are.
const W8_SAT_2 = { id: 'w8-sat-2', text: 'Проговор: «How do you avoid double spending?»', links: ['c50', 'c51'], talk: 'idem' };
const fromTasks = id => {
  const found = PLAN_TASKS_BEFORE.find(([, task]) => task.id === id);
  if (!found) throw Error(`tasks-content: no plan task ${id}`);
  return found[1];
};
const NEW = {
  'w8-sat-7': fromTasks('w8-sat-7'),
  'w9-sat-9': fromTasks('w9-sat-9'),
  'w9-sat-8': { id: 'w9-sat-8', text: 'Проговор: «Why outbox instead of publishing after commit?»', links: ['c52', 'q42'], talk: 'outbox' },
  'w9-thu-6': { id: 'w9-thu-6', text: 'Kafka для собеседования (≈30 мин): порядок и партиции, consumer group и ребаланс, коммит offset, гарантии доставки, acks и реплики, DLQ, лаг, retention и compaction — сначала ответ вслух, потом сверка', links: ['g-kafka-interview', 'c53'] },
  'w9-fri-1': { id: 'w9-fri-1', text: 'LeetCode 23. Merge k Sorted Lists + проговор', lc: 23 }
};

const WEEK8 = {
  id: 'w8',
  title: 'Проект II-а: транзакции и идемпотентность',
  goal: 'Перевод держит инвариант под конкурентной нагрузкой, повтор безопасен, а расхождение балансов с проводками находит сверка.',
  done: 'Тест: 100 параллельных переводов, сумма балансов неизменна, -race чистый; повтор с тем же idempotency key возвращает исходный результат; W8-3 находит подстроенное расхождение и ничего не чинит; ката К3.1 решена на время.',
  days: [
    ['Пн', 90, ['w8-mon-1']],
    ['Вт', 90, ['w8-tue-1', 'w8-tue-2']],
    ['Ср', 90, ['w8-sat-1', 'w8-sat-2']],
    ['Чт', 90, ['w8-sat-4']],
    ['Пт', 45, ['w8-mon-2']],
    ['Сб', 180, ['w8-sat-7', 'w8-sat-3', 'w8-sat-5']]
  ],
  leetcode: [973, 435],
  english: [
    'How do you make a payment API idempotent?',
    'How do you prevent deadlocks when two transfers lock the same accounts?',
    'How would you detect that balances drifted from the ledger entries?'
  ],
  selfCheck: [
    'Какой уровень изоляции выбран для перевода и почему?',
    'Почему сверка читает балансы и проводки одним снимком под одной блокировкой, а не по очереди?'
  ],
  gaps: [
    'Практикум недели работает в памяти; PostgreSQL проверяется только в своём проекте.'
  ]
};

const WEEK9 = {
  id: 'w9',
  title: 'Проект II-б: outbox → Kafka',
  goal: 'События доходят до Kafka через outbox, потребитель идемпотентен, а сообщение, которое не обработать, уходит в DLQ без потери порядка по ключу.',
  done: 'W9-1: relay и потребитель проходят тесты; W9-3: ретраи, ядовитое сообщение, парковка ключа, отказ DLQ без коммита; вариация у relay в своём go-prep — после N попыток событие dead, порядок по ключу сохранён; ката К3.2 решена на время.',
  days: [
    ['Пн', 90, ['w9-mon-3']],
    ['Вт', 90, ['w9-tue-3']],
    ['Ср', 90, ['w9-wed-4', 'w9-wed-5']],
    ['Чт', 90, ['w9-thu-6', 'w9-thu-5']],
    ['Пт', 45, ['w9-fri-1']],
    ['Сб', 180, ['w9-sat-9', 'w9-sat-7', 'w9-sat-8']]
  ],
  leetcode: [621, 23],
  english: [
    'Why use a transactional outbox?',
    'What delivery guarantee does your consumer have, and how do you handle duplicates?',
    'What do you do with a message that keeps failing?'
  ],
  selfCheck: [
    'Что произойдёт, если процесс упадёт между commit и публикацией в Kafka без outbox?',
    'Почему exactly-once на уровне бизнес-эффекта достигается идемпотентностью потребителя?',
    'Почему после ухода сообщения в DLQ следующие сообщения того же ключа тоже паркуются?'
  ],
  gaps: [
    'Нет диаграммы «перевод → outbox → Kafka → потребитель»: путь события пока только в карточках c52, c53 и задаче W9-1.',
    'Практикум недели работает в памяти; PostgreSQL и Kafka в Docker Compose проверяются только в своём проекте.',
    'Вариация W9-3 у relay проверяется только своими тестами в go-prep: на сервере её нет.'
  ]
};

const LC23 = { title: 'Merge k Sorted Lists', slug: 'merge-k-sorted-lists', pattern: 'Heap', key: 'Min-heap of the k list heads with container/heap: pop the smallest, push its next node; O(N log k).' };

// Acceptance of the moved and new items; the others keep their text.
const ACCEPT = {
  'w8-sat-2': 'Запись 2 минуты по-английски: двойное списание — блокировки счетов в порядке ID и проверка баланса под ними, ключ идемпотентности с атомарным захватом и отпечатком запроса.',
  'w9-sat-8': 'Запись 2 минуты по-английски: outbox — двойная запись и почему она теряет событие, событие в той же транзакции, relay, at-least-once и дедупликация у потребителя.',
  'w9-thu-6': 'Десять вопросов справки — ответ вслух по-английски до раскрытия, по 20–30 секунд; где ответ разошёлся со справкой, разница названа одной фразой.',
  'w8-sat-7': ACCEPTANCE['w8-sat-7'],
  'w9-sat-9': ACCEPTANCE['w9-sat-9']
};
const ACCEPT_ORDER = [
  'w8-mon-1', 'w8-tue-1', 'w8-tue-2', 'w8-sat-1', 'w8-sat-2', 'w8-sat-4', 'w8-sat-7',
  'w9-mon-3', 'w9-tue-3', 'w9-wed-4', 'w9-thu-5', 'w9-thu-6', 'w9-sat-9', 'w9-sat-8'
];

/* ------------------------------- data/plan.js ------------------------------- */

function plan() {
  const file = 'data/plan.js';
  let t = read(file);
  if (t.includes('id: "w9-sat-9"')) throw Error('plan: week 9 is already there');
  // tasks-content.mjs names the item each new task stands before; the days of WEEK8 and WEEK9 must agree.
  for (const [before, task] of PLAN_TASKS_BEFORE) {
    const day = [...WEEK8.days, ...WEEK9.days].map(d => d[2]).find(ids => ids.includes(task.id)) || [];
    if (day[day.indexOf(task.id) + 1] !== before) throw Error(`tasks-content: ${task.id} must stand before ${before}`);
  }
  const start = t.indexOf('    // ───────────────────────────── НЕДЕЛЯ 8 ─────────────────────────────');
  const end = t.indexOf('    // ───────────────────────────── НЕДЕЛЯ 10 ─────────────────────────────');
  if (start < 0 || end < start) throw Error('plan: week 8 region');
  const old = t.slice(start, end);
  const lines = new Map();
  for (const line of old.split('\n')) {
    const m = /^\s+(\{ id: "(w\d+-[a-z]+-\d+)",.*\})(,?)$/.exec(line);
    if (m) lines.set(m[2], m[1]);
  }
  if (lines.size !== 15) throw Error(`plan: old week 8 has ${lines.size} tasks, expected 15`);
  lines.set('w8-sat-2', taskLine(W8_SAT_2));
  for (const [id, item] of Object.entries(NEW)) {
    if (item.id !== id) throw Error(`plan: new item ${id}`);
    lines.set(id, taskLine(item));
  }
  const used = new Set();
  const week = w => {
    const days = w.days.map(([label, minutes, ids]) => `        {
          label: ${J(label)}, minutes: ${minutes}, tasks: [
${ids.map(id => { if (!lines.has(id) || used.has(id)) throw Error(`plan: ${id}`); used.add(id); return `            ${lines.get(id)}`; }).join(',\n')}
          ]
        }`).join(',\n');
    const list = (key, values) => `      ${key}: [\n${values.map(v => `        ${J(v)}`).join(',\n')}\n      ]`;
    return `    // ───────────────────────────── НЕДЕЛЯ ${w.id.slice(1)} ─────────────────────────────
    {
      id: ${J(w.id)},
      title: ${J(w.title)},
      goal: ${J(w.goal)},
      done: ${J(w.done)},
      days: [
${days}
      ],
      leetcode: [${w.leetcode.join(', ')}],
${list('english', w.english)},
${list('selfCheck', w.selfCheck)},
${list('gaps', w.gaps)}
    },
`;
  };
  const next = week(WEEK8) + week(WEEK9);
  if (used.size !== lines.size) throw Error(`plan: not placed — ${[...lines.keys()].filter(id => !used.has(id)).join(', ')}`);
  t = t.slice(0, start) + next + t.slice(end);

  // The idem talk now also answers «How do you avoid double spending?» (w8-sat-2): the locks are part of the answer.
  t = once(t, 'edge: "Two identical requests arriving at once: the unique constraint makes one insert win, so check-then-insert races are avoided."',
    'edge: "Two identical requests arriving at once: the unique constraint makes one insert win, so check-then-insert races are avoided. Two different transfers from one account are a separate risk: the transfer locks both accounts in ID order and checks the balance under the locks, so they cannot spend the same money twice."', 'idem edge');

  // LeetCode 23, in key order.
  t = once(t, '    33: { title: "Search in Rotated Sorted Array"', `    23: { title: ${J(LC23.title)}, slug: ${J(LC23.slug)}, pattern: ${J(LC23.pattern)}, key: ${J(LC23.key)} },\n    33: { title: "Search in Rotated Sorted Array"`, 'leetcodeIndex 23');

  // Talks of the new practice tasks, after the outbox talk.
  const talks = Object.entries(TALKS).map(([key, talk]) => `    ${/^[a-z]+$/.test(key) ? key : J(key)}: {\n${Object.entries(talk).map(([k, v]) => `      ${k}: ${J(v)}`).join(',\n')}\n    },\n`).join('');
  t = once(t, '    "grpc-rest": {', `${talks}    "grpc-rest": {`, 'talks');

  // Acceptance of weeks 8 and 9: one block in day order.
  t = once(t, '  // ─────────────── КРИТЕРИИ ПРИЁМКИ НЕДЕЛЬ 1–8 ───────────────', '  // ─────────────── КРИТЕРИИ ПРИЁМКИ НЕДЕЛЬ 1–9 ───────────────', 'acceptance banner');
  const acc = {};
  for (const id of ACCEPT_ORDER) {
    if (ACCEPT[id]) { acc[id] = `    ${J(id)}: { accept: ${J(ACCEPT[id])} }`; continue; }
    const m = new RegExp(`^    "${id}": \\{ accept: .*\\},?$`, 'm').exec(t);
    if (!m) throw Error(`acceptance ${id}`);
    acc[id] = m[0].replace(/,$/, '');
  }
  const accLines = t.split('\n').filter(l => /^    "w[89]-[a-z]+-\d+": \{ accept: /.test(l));
  if (accLines.length !== 10) throw Error(`acceptance: ${accLines.length} lines of weeks 8–9, expected 10`);
  const firstAcc = t.indexOf(accLines[0]);
  const lastAcc = t.indexOf(accLines.at(-1)) + accLines.at(-1).length;
  if (t.slice(firstAcc, lastAcc).split('\n').length !== accLines.length) throw Error('acceptance: weeks 8–9 are not one block');
  const tail = /,$/.test(accLines.at(-1)) ? ',' : '';
  t = t.slice(0, firstAcc) + ACCEPT_ORDER.map(id => acc[id]).join(',\n') + tail + t.slice(lastAcc);

  // Model answers: week 8 before week 9.
  t = once(t, '  // ─────────────── ОБРАЗЦЫ ОТВЕТОВ НА АНГЛИЙСКОМ (НЕДЕЛИ 1–5, 7–8) ───────────────', '  // ─────────────── ОБРАЗЦЫ ОТВЕТОВ НА АНГЛИЙСКОМ (НЕДЕЛИ 1–5, 7–9) ───────────────', 'modelAnswers banner');
  const block = id => {
    const s = t.indexOf(`    "${id}": {\n      hook:`);
    const e = t.indexOf('\n    },\n', s) + '\n    },\n'.length;
    if (s < 0 || e < s) throw Error(`modelAnswers ${id}`);
    return t.slice(s, e);
  };
  const moved = ['w8-sat-1', 'w8-sat-4'].map(block).join('');
  for (const id of ['w8-sat-1', 'w8-sat-4']) t = once(t, block(id), '', `modelAnswers ${id} out`);
  t = once(t, '    "w9-mon-3": {\n      hook:', `${moved}    "w9-mon-3": {\n      hook:`, 'modelAnswers order');
  write(file, t);
}

/* ------------------------------ data/practice.js ----------------------------- */

function practice() {
  const file = 'data/practice.js';
  let t = read(file);
  if (t.includes('"id": "p-reconcile"')) throw Error('practice: v102 tasks are already there');
  const planTasks = PLAN_TASKS_BEFORE.map(([, task]) => task);
  for (const [before, list] of PRACTICE) {
    const entries = list.map(p => {
      const code = name => read(`${p.fixture}/${name}`).replace(/\n+$/, '');
      const task = {
        id: p.id, code: p.code, week: p.week, title: p.title, titleEN: p.titleEN, goalRU: p.goalRU,
        contractRU: p.contractRU, contractEN: p.contractEN,
        planTasks: planTasks.filter(x => x.links.includes(p.id)).map(x => x.id),
        links: p.links, ...(p.katas ? { katas: p.katas } : {}), ...(p.refs ? { refs: p.refs } : {}),
        hints: p.hints, talkEN: p.talkEN, invariantsRU: p.invariantsRU, pitfalls: p.pitfalls, followUps: p.followUps,
        fixture: p.fixture,
        files: {
          starter: { name: p.names.starter, code: code('starter.go.txt') },
          tests: { name: p.names.tests, code: code(p.names.tests) },
          solution: { name: p.names.solution, code: code(p.names.solution) }
        }
      };
      if (!task.planTasks.length) throw Error(`practice ${p.id}: no plan task links it`);
      return JSON.stringify(task, null, 2).split('\n').map(l => `  ${l}`).join('\n');
    }).join(',\n');
    t = once(t, `  {\n    "id": ${J(before)},`, `${entries},\n  {\n    "id": ${J(before)},`, `practice before ${before}`);
  }
  for (const [id, add] of Object.entries(PLAN_TASKS_ADD)) {
    const start = t.indexOf(`    "id": "${id}",`);
    const m = /"planTasks": \[\n((?:      "[^"]+",?\n)+)    \]/.exec(t.slice(start));
    if (start < 0 || !m) throw Error(`planTasks of ${id}`);
    const ids = [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
    const next = `"planTasks": [\n${[...ids, ...add].map(x => `      "${x}"`).join(',\n')}\n    ]`;
    t = t.slice(0, start) + t.slice(start).replace(m[0], () => next);
  }
  write(file, t);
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

function guides() {
  const file = 'data/guides.js';
  let t = read(file);
  if (t.includes('"kafka-interview"')) throw Error('guides: already there');
  const end = '\n};\n\n// Ссылки из плана: id → страница справки и раздел.';
  // A qa item is one line per field: the object form of js() would put the three long strings on one line.
  const guide = js(KAFKA_GUIDE, 2).replace(/\{ q: ("(?:[^"\\]|\\.)*"), ru: ("(?:[^"\\]|\\.)*"), en: ("(?:[^"\\]|\\.)*") \}/g,
    (m, q, ru, en, offset, all) => {
      const indent = all.slice(all.lastIndexOf('\n', offset) + 1, offset);
      return `{\n${indent}  q: ${q},\n${indent}  ru: ${ru},\n${indent}  en: ${en}\n${indent}}`;
    });
  t = once(t, end, `,\n  "kafka-interview": ${guide}${end}`, 'guides end');
  const lastLink = t.slice(t.lastIndexOf('\n  "g-'), t.lastIndexOf('\n};'));
  const links = KAFKA_GUIDE_LINKS.map(([id, g, section, label]) => `  ${J(id)}: { guide: ${J(g)}, section: ${section === null ? 'null' : J(section)}, label: ${J(label)} }`).join(',\n');
  t = once(t, `${lastLink}\n};`, `${lastLink},\n${links}\n};`, 'guide links');
  write(file, t);
}

plan();
practice();
guides();
console.log('split-week8: weeks 8 and 9, LC 23, talks, acceptance, model answers, W8-3 and W9-3, Kafka guide');
