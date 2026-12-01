// v102: inserts week 11 «Пилот в банке: изменение в чужом коде» between week 10 (gRPC, tests) and week 12
// (production-readiness, CV). Days and texts — pinkponies-bank/PILOT-CONTRACT.md («Неделя пилота») and
// PROGRAM-17-LAYOUT.md, section 2. IDs are above every w11-* ever used. The pilot has no server check: its tests
// run locally (testcontainers, Docker Compose). A rerun on changed files refuses.
//   node docs/verification/v102/renumber.mjs && node docs/verification/v102/split-week8.mjs && node docs/verification/v102/add-week11.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { root } from './maps.mjs';

const read = p => readFileSync(root + p, 'utf8');
const write = (p, t) => writeFileSync(root + p, t);
const J = JSON.stringify;

function once(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw Error(`${where}: expected exactly one «${from.slice(0, 80)}», found ${n}`);
  return text.replace(from, () => to);
}

const BANK = { t: 'Pinkponies Bank: банк из трёх сервисов (GitHub)', u: 'https://github.com/aleksbeloushkin-srb/pinkponies-bank' };

const WEEK11 = {
  id: 'w11',
  title: 'Пилот в банке: изменение в чужом коде',
  goal: 'Внести две новые возможности в чужой код из трёх сервисов по его правилам и не сломать его гарантий: перевод одной проводкой и клиент со счётом и событием через outbox.',
  done: 'Данные и свои тесты пилотов 1 и 2 зелёные под -race; make lint и make e2e чистые; решение про дедупликацию в notifications записано в PILOT.md; три отличия банковского ledger от своего записаны.',
  days: [
    ['Пн', 90, [
      { id: 'w11-mon-3', text: 'Чтение банка (≈90 мин): README.md, docs/ARCHITECTURE.md, docs/EXTENDING.md; в ledger — app/holds.go, journal.go, postgres/store.go. Письменный план изменений обоих пилотов на полстраницы. make test-integration на main до правок: первый прогон скачивает образы PostgreSQL и Redpanda', refs: [BANK] }
    ]],
    ['Вт', 90, [
      { id: 'w11-tue-2', text: 'Пилот 1 — мгновенный перевод между счетами в ledger: миграция (вид операции internal, request_hash допускает NULL — старый бинарь работает во время выкатки), use case — блокировка обоих счетов по id, поиск ключа после блокировки, одна проводка через ledger.Post; метод хранилища; юнит-тесты use case на фейках', links: ['c50', 'c51'] }
    ]],
    ['Ср', 90, [
      { id: 'w11-wed-3', text: 'Пилот 1: gRPC-обработчик и строка в таблице ошибок, новая операция в случайном инварианте; данные тесты зелёные под -race, make lint чистый; сравнение с эталоном pilot/solution и проговор', talk: 'pilot-transfer' }
    ]],
    ['Чт', 90, [
      { id: 'w11-thu-4', text: 'Пилот 2 — клиент и счёт с событием через outbox: миграции ledger (customers, ссылка счёта на клиента, outbox по образцу transfers); контракт события customer.created в api/events (Validate, Encode, Decode); CreateCustomer — клиент, счёт и событие в одной транзакции через txctx, тесты use case на фейках', links: ['c52', 'c67'] }
    ]],
    ['Пт', 45, [
      { id: 'w11-fri-1', text: 'Пилот 2: хранилище outbox ledger (Record, Claim, MarkPublished) по образцу transfers и роль relay в cmd/ledger с конфигурацией', links: ['c66'] }
    ]],
    ['Сб', 240, [
      { id: 'w11-sat-6', text: 'Пилот 2: потребитель в notifications со своей группой и дедупликацией по id события в одной транзакции с уведомлением; решение про processed_events — в PILOT.md; данные тесты зелёные, сценарий make e2e «создать клиента → одно приветствие»', links: ['c53'] },
      { id: 'w11-sat-7', text: 'Сравнение пилота 2 с эталоном pilot/solution и проговор «Walk me through a change you made in an unfamiliar codebase»', talk: 'pilot-change' },
      { id: 'w11-sat-8', text: 'Три отличия банковского ledger от своего — письменно: что выбрано в банке, что у тебя и почему' }
    ]]
  ],
  english: [
    'Walk me through a change you made in an unfamiliar codebase.',
    'How did you keep the migration compatible with the running version?',
    'Where does the bank check the balance — in code or in the database, and why?'
  ],
  selfCheck: [
    'Почему ключ идемпотентности ищется после блокировки счетов?',
    'Что произойдёт, если сервис упадёт между записью клиента и публикацией события?',
    'Почему потребитель дедуплицирует по id события в одной транзакции с уведомлением?'
  ],
  gaps: [
    'Справки пилота на сайте пока нет: условия, ветки pilot/start и pilot/solution и PILOT.md в репозитории банка появятся до начала недели.',
    'Проверки на сервере у пилота нет: данные тесты — интеграционные (testcontainers, PostgreSQL и Redpanda) и make e2e в Docker Compose, только локально.'
  ]
};

const TALKS = {
  'pilot-transfer': {
    title: 'Пилот 1: перевод в чужом ledger',
    clarify: 'Same currency only? Between any two customer accounts or only the customer\'s own? What should a retry with the same key return?',
    approach: 'I followed the bank\'s own recipe for a new ledger operation. A migration adds the operation kind and a nullable request hash, so the old binary keeps working during the rollout. The use case locks both accounts in id order, looks up the idempotency key after the locks, checks the accounts and posts one balanced entry through the existing journal.',
    edge: 'Opposite transfers cannot deadlock because of the lock order, and concurrent retries of one key give one transaction because the key is looked up under the locks. The code checks the available balance; a check constraint on the account and a deferred trigger that every posting sums to zero are the database\'s backstop.'
  },
  'pilot-change': {
    title: 'Изменение в чужом коде',
    lines: [
      'Context: a bank of three services, and I had to add a feature without breaking its guarantees.',
      'How I found my way: the architecture notes, the extension recipes, the closest existing feature to copy.',
      'What I reused: the outbox relay, the event contract, the consumer and its deduplication.',
      'Where I deviated from the pattern, and why — one concrete decision with its trade-off.',
      'How I proved it: the given integration tests, my own tests, lint and an end-to-end scenario.'
    ]
  }
};

const ACCEPT = {
  'w11-mon-3': 'План изменений обоих пилотов на полстраницы: какие файлы, какие миграции, где решения банка повторяются; make test-integration на main зелёный до первой правки.',
  'w11-tue-2': 'Миграция применяется поверх main, и старый бинарь с ней работает: request_hash допускает NULL. Свои тесты use case на фейках зелёные: перевод, нехватка средств, повтор с тем же ключом.',
  'w11-wed-3': 'Пилот 1: данные тесты и свои зелёные под -race, make lint чистый; сказано, почему request_hash допускает NULL; запись 2 минуты по-английски — порядок блокировок, где ищется ключ и почему, кто проверяет баланс.',
  'w11-thu-4': 'Контракт события проходит свои тесты: известный и неизвестный тип, версия схемы. Тест use case на фейках: клиент, счёт и событие пишутся вместе, а при сбое внутри транзакции — например, неизвестной валюте счёта — нет ни клиента, ни счёта, ни события.',
  'w11-fri-1': 'Данные интеграционные тесты ledger зелёные: повтор CreateCustomer с тем же ключом — тот же клиент и одно событие; relay публикует customer.created в customers.events с ключом — id клиента; событие, не отмеченное опубликованным, публикуется снова.',
  'w11-sat-6': 'Пилот 2: данные тесты и свои зелёные под -race, make lint и make e2e чистые; в PILOT.md записано решение про дедупликацию в notifications с обоснованием.',
  'w11-sat-7': 'Запись 3 минуты по-английски: что нашёл в чужом коде, что повторил, где отступил от образца и почему.',
  'w11-sat-8': 'Три отличия записаны: по каждому — как в банке, как у тебя и что выбрал бы сейчас.'
};

const taskLine = t => {
  const parts = [`id: ${J(t.id)}`, `text: ${J(t.text)}`];
  if (t.links) parts.push(`links: [${t.links.map(J).join(', ')}]`);
  if (t.talk) parts.push(`talk: ${J(t.talk)}`);
  if (t.refs) parts.push(`refs: [${t.refs.map(r => `{ t: ${J(r.t)}, u: ${J(r.u)} }`).join(', ')}]`);
  return `{ ${parts.join(', ')} }`;
};

const talkBlock = (key, talk) => `    ${J(key)}: {\n${Object.entries(talk).map(([k, v]) => Array.isArray(v)
  ? `      ${k}: [\n${v.map(x => `        ${J(x)}`).join(',\n')}\n      ]`
  : `      ${k}: ${J(v)}`).join(',\n')}\n    },\n`;

function plan() {
  const file = 'data/plan.js';
  let t = read(file);
  if (t.includes('id: "w11"')) throw Error('plan: week 11 is already there');
  const w = WEEK11;
  const days = w.days.map(([label, minutes, tasks]) => `        {
          label: ${J(label)}, minutes: ${minutes}, tasks: [
${tasks.map(x => `            ${taskLine(x)}`).join(',\n')}
          ]
        }`).join(',\n');
  const list = (key, values) => `      ${key}: [\n${values.map(v => `        ${J(v)}`).join(',\n')}\n      ]`;
  const week = `    // ───────────────────────────── НЕДЕЛЯ 11 ─────────────────────────────
    {
      id: ${J(w.id)},
      title: ${J(w.title)},
      goal: ${J(w.goal)},
      done: ${J(w.done)},
      days: [
${days}
      ],
${list('english', w.english)},
${list('selfCheck', w.selfCheck)},
${list('gaps', w.gaps)}
    },
`;
  t = once(t, '    // ───────────────────────────── НЕДЕЛЯ 12 ─────────────────────────────', `${week}    // ───────────────────────────── НЕДЕЛЯ 12 ─────────────────────────────`, 'week 11');
  t = once(t, '    "deep-dive": {', `${Object.entries(TALKS).map(([k, v]) => talkBlock(k, v)).join('')}    "deep-dive": {`, 'talks');
  // Acceptance of the pilot after week 9.
  t = once(t, '  // ─────────────── КРИТЕРИИ ПРИЁМКИ НЕДЕЛЬ 1–9 ───────────────', '  // ─────────────── КРИТЕРИИ ПРИЁМКИ НЕДЕЛЬ 1–9 И 11 ───────────────', 'acceptance banner');
  const last = /^    "w9-sat-8": \{ accept: .*\}(,?)$/m.exec(t);
  if (!last) throw Error('acceptance: no w9-sat-8');
  const entries = Object.entries(ACCEPT).map(([id, accept]) => `    ${J(id)}: { accept: ${J(accept)} }`).join(',\n');
  t = once(t, last[0], `${last[0].replace(/,$/, '')},\n${entries}${last[1]}`, 'acceptance w11');
  write(file, t);
}

plan();
console.log('add-week11: the pilot week, two talks, acceptance');
