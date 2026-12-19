// v107: the topic «Итераторы» in week 4 — the guide #/practice/iterators, the practice tasks W4-5 and W4-6,
// three plan items, the kata Д2.4 becomes required. Texts: tasks-iter.mjs, guide-iter.mjs; code — fixtures.
// Every file is read from the base commit, so a rerun gives the same output; data/audio.js is not written here.
// A file that already differs from the base and would change again is overwritten only with --force.
//   node docs/verification/v107/add-iter.mjs [--dry-run] [--force]
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as T from './tasks-iter.mjs';
import { GUIDE, GUIDE_LINKS_ITER } from './guide-iter.mjs';

export const BASE = 'b097826';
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

const edits = (t, file) => {
  for (const [f, from, to, where] of T.EDITS) if (f === file) t = once(t, from, to, where);
  return t;
};

const taskLine = (id, x) => {
  const parts = [`id: ${J(id)}`, `text: ${J(x.text)}`];
  if (x.links?.length) parts.push(`links: [${x.links.map(J).join(', ')}]`);
  if (x.talk) parts.push(`talk: ${J(x.talk)}`);
  if (x.optional) parts.push('optional: true');
  if (x.refs?.length) parts.push(`refs: [${x.refs.map(r => `{ t: ${J(r.t)}, u: ${J(r.u)} }`).join(', ')}]`);
  return `{ ${parts.join(', ')} }`;
};
const weekRegion = (t, w) => {
  const start = t.indexOf(`      id: "${w}",`);
  const end = t.indexOf('\n    },\n', start);
  if (start < 0 || end < 0) throw Error(`plan: week ${w}`);
  return { start, end };
};
const inWeek = (t, w, fn) => {
  const { start, end } = weekRegion(t, w);
  return t.slice(0, start) + fn(t.slice(start, end)) + t.slice(end);
};
// Inserts the line after the line that holds anchor, keeping the trailing comma where it was.
const afterLine = (t, anchor, line, where) => {
  const found = t.split('\n').filter(l => l.includes(anchor));
  if (found.length !== 1) throw Error(`${where}: expected one line with «${anchor}», found ${found.length}`);
  const [old] = found;
  const indent = old.match(/^\s*/)[0];
  return once(t, `${old}\n`, `${old.replace(/,$/, '')},\n${indent}${line}${old.endsWith(',') ? ',' : ''}\n`, where);
};

/* ------------------------------- data/plan.js ------------------------------- */

function plan() {
  const file = 'data/plan.js';
  let t = showBase(file);
  for (const [day, id, after, x] of T.PLACES) {
    if (/`/.test(x.text)) throw Error(`plan item ${id}: backticks are shown as they are in a plan item`);
    if (t.includes(`"${id}"`)) throw Error(`plan: ${id} already exists`);
    t = inWeek(t, 'w4', r => {
      const label = r.indexOf(`label: "${day}",`);
      const next = r.indexOf('label: "', label + 1);
      const dayText = r.slice(label, next < 0 ? r.length : next);
      if (!dayText.includes(`{ id: "${after}",`)) throw Error(`plan: ${after} is not on ${day}`);
      return r.slice(0, label) + afterLine(dayText, `{ id: "${after}",`, taskLine(id, x), `plan after ${after}`) + r.slice(label + dayText.length);
    });
  }
  for (const [w, day, from, to] of T.MINUTES) t = inWeek(t, w, r => once(r, `label: "${day}", minutes: ${from},`, `label: "${day}", minutes: ${to},`, `${w} ${day} minutes`));
  t = inWeek(t, 'w4', r => {
    for (const key of ['title', 'goal', 'done']) {
      const [from, to] = T.WEEK4[key];
      const line = r.split('\n').find(l => l.startsWith(`      ${key}: "`));
      if (!line?.includes(from)) throw Error(`w4 ${key}: no «${from}»`);
      r = once(r, line, line.replace(from, () => to), `w4 ${key}`);
    }
    // One question each: after generics in english, before the tests question in selfCheck — the order of the days.
    r = afterLine(r, '"When would you use generics, and when would you avoid them?",', J(T.WEEK4.english), 'w4 english');
    r = once(r, '        "Как выглядит table-driven тест и зачем t.Helper()?"', `        ${J(T.WEEK4.selfCheck)},\n        "Как выглядит table-driven тест и зачем t.Helper()?"`, 'w4 selfCheck');
    return r;
  });
  t = edits(t, file);
  // «Готово, когда»: each next to the criterion of the item it follows.
  const ACCEPT_AFTER = Object.fromEntries(T.PLACES.map(([, id, after]) => [id, after]));
  for (const [id, text] of Object.entries(T.ACCEPT)) {
    t = afterLine(t, `    "${ACCEPT_AFTER[id]}": { accept: `, `${J(id)}: { accept: ${J(text)} }`, `acceptance ${id}`);
  }
  for (const [id, after, m] of T.MODEL_ANSWERS) {
    const block = `    ${J(id)}: {\n      hook: ${J(m.hook)},\n      en: ${J(m.en)}\n    },\n`;
    const head = `    "${after}": {\n      hook: `;
    const start = t.indexOf(head);
    if (start < 0 || t.indexOf(head, start + 1) >= 0) throw Error(`modelAnswers: no single ${after}`);
    const end = t.indexOf('\n    },\n', start) + '\n    },\n'.length;
    t = t.slice(0, end) + block + t.slice(end);
  }
  {
    const [key, after, x] = T.TALK;
    if (t.includes(`    "${key}": {`)) throw Error(`talks: ${key} already exists`);
    const head = `    "${after}": {\n      title: `;
    const start = t.indexOf(head);
    if (start < 0 || t.indexOf(head, start + 1) >= 0) throw Error(`talks: no single ${after}`);
    const end = t.indexOf('\n    },\n', start) + '\n    },\n'.length;
    const block = `    ${J(key)}: {\n      title: ${J(x.title)},\n      approach: ${J(x.approach)},\n      edge: ${J(x.edge)}\n    },\n`;
    t = t.slice(0, end) + block + t.slice(end);
  }
  t = once(t, 'revision: "2026-12-03",', 'revision: "2026-12-19",', 'revision');
  outputs.set(file, t);
}

/* ------------------------------ data/practice.js ----------------------------- */

const BEFORE = 'p-workerpool'; // W5-1: the tasks of week 4 end with p-txsum (W4-4)

function practice() {
  const file = 'data/practice.js';
  let t = showBase(file);
  const entries = T.PRACTICE.map(p => {
    const code = name => read(`${p.fixture}/${name}`).replace(/\n+$/, '');
    const planTasks = T.PLACES.filter(([, , , x]) => x.links?.includes(p.id)).map(([, id]) => id);
    if (!planTasks.length) throw Error(`practice ${p.id}: no plan item links it`);
    if (t.includes(`"id": ${J(p.id)}`)) throw Error(`practice: ${p.id} already exists`);
    const task = {
      id: p.id, code: p.code, week: p.week, goMin: p.goMin, title: p.title, titleEN: p.titleEN, goalRU: p.goalRU,
      contractRU: p.contractRU, contractEN: p.contractEN, planTasks, links: p.links, refs: p.refs, hints: p.hints,
      talkEN: p.talkEN, invariantsRU: p.invariantsRU, pitfalls: p.pitfalls, followUps: p.followUps, fixture: p.fixture,
      files: {
        starter: { name: p.names.starter, code: code('starter.go.txt') },
        tests: { name: p.names.tests, code: code(p.names.tests) },
        solution: { name: p.names.solution, code: code(p.names.solution) }
      }
    };
    return JSON.stringify(task, null, 2).split('\n').map(l => `  ${l}`).join('\n');
  }).join(',\n');
  t = once(t, `  {\n    "id": ${J(BEFORE)},`, `${entries},\n  {\n    "id": ${J(BEFORE)},`, `practice before ${BEFORE}`);
  t = edits(t, file);
  outputs.set(file, t);
}

/* ---------------------------- data/tracks.js, guides ---------------------------- */

function tracks() {
  const file = 'data/tracks.js';
  outputs.set(file, edits(showBase(file), file));
}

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
  let t = showBase(file);
  const end = '\n};\n\n// Ссылки из плана: id → страница справки и раздел.';
  if (t.includes('\n  "iterators": {')) throw Error('guides: iterators already exists');
  t = once(t, end, `,\n  "iterators": ${js(GUIDE, 2)}${end}`, 'guides end');
  const lastLink = t.slice(t.lastIndexOf('\n  "g-'), t.lastIndexOf('\n};'));
  const links = Object.entries(GUIDE_LINKS_ITER).map(([id, l]) => `  ${J(id)}: { guide: ${J(l.guide)}, section: ${l.section === null ? 'null' : J(l.section)}, label: ${J(l.label)} }`).join(',\n');
  t = once(t, `${lastLink}\n};`, `${lastLink},\n${links}\n};`, 'guide links');
  outputs.set(file, t);
}

/* ------------------------------ site code, speech ----------------------------- */

function site() {
  const file = 'index.html';
  const t = showBase(file);
  if (t.split('?v=106').length !== 21) throw Error('index.html: expected 20 ?v=106');
  outputs.set(file, t.replaceAll('?v=106', '?v=107'));
}

function speech() {
  const file = 'scripts/gen-audio.mjs';
  let t = showBase(file);
  const block = Object.entries(T.SPEECH).map(([key, pairs]) => `  '${key}': [\n${pairs.map(([a, b]) => `    [${J(a)}, ${J(b)}]`).join(',\n')}\n  ],`).join('\n');
  t = once(t, 'const SPEECH_FIXES = {\n', `const SPEECH_FIXES = {\n${block}\n`, 'speech fixes');
  outputs.set(file, t);
}

plan();
practice();
tracks();
guides();
site();
speech();
const changed = [...outputs].filter(([file, text]) => { const now = read(file); return now !== text && now !== showBase(file); }).map(([file]) => file);
if (changed.length && !force && !dry) throw Error(`add-iter would overwrite edits in ${changed.join(', ')}; check them and rerun with --force`);
if (changed.length && dry) console.log(`dry run: a real run needs --force for ${changed.join(', ')}`);
for (const [file, text] of outputs) if (!dry) writeFileSync(root + file, text);
console.log(`add-iter: ${dry ? 'dry run, ' : ''}${[...outputs.keys()].join(', ')}`);
