// v98: inserts four Money practice tasks (W1-4, W1-5, W2-4, W3-4) into the data files.
// Texts — money-content.mjs; code — fixtures/practice/{paysort,moneyjson,paybatch,overflow}, byte for byte.
// Every insertion point must match exactly once; a rerun on already changed files refuses.
//   node docs/verification/v98/add-money.mjs && node scripts/program-md.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { PLAN_TASKS, ACCEPTANCE, TALKS, PRACTICE, PLAN_TASKS_ADD, GUIDE_LINKS_ADD, WEEK_DONE } from './money-content.mjs';

const root = new URL('../../../', import.meta.url);
const path = p => new URL(p, root);
const read = p => readFileSync(path(p), 'utf8');
const write = (p, t) => writeFileSync(path(p), t);
const J = JSON.stringify;

function once(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw Error(`${where}: expected exactly one «${from.slice(0, 80)}», found ${n}`);
  return text.replace(from, () => to);
}

const taskLine = t => {
  const parts = [`id: ${J(t.id)}`, `text: ${J(t.text)}`];
  if (t.links) parts.push(`links: [${t.links.map(J).join(', ')}]`);
  if (t.talk) parts.push(`talk: ${J(t.talk)}`);
  return `{ ${parts.join(', ')} }`;
};

function plan() {
  const file = 'data/plan.js';
  let t = read(file);
  if (t.includes('id: "w1-thu-5"')) throw Error('plan: v98 tasks are already there');
  for (const [after, task] of PLAN_TASKS) {
    // The anchor line is the whole task line; it ends with "}" (last in its day) or "},".
    const start = t.indexOf(`{ id: ${J(after)},`);
    if (start < 0 || t.indexOf(`{ id: ${J(after)},`, start + 1) >= 0) throw Error(`plan: anchor ${after} not found exactly once`);
    const end = t.indexOf('\n', start);
    const line = t.slice(start, end);
    const last = !line.endsWith(',');
    const indent = t.slice(t.lastIndexOf('\n', start) + 1, start);
    const replaced = last ? `${line},\n${indent}${taskLine(task)}` : `${line}\n${indent}${taskLine(task)},`;
    t = t.slice(0, start) + replaced + t.slice(end);
  }
  const talk = (key, x) => `    ${J(key)}: {
${Object.entries(x).map(([k, v]) => `      ${k}: ${J(v)}`).join(',\n')}
    },
`;
  t = once(t, '    "w4-1": {', Object.entries(TALKS).map(([k, x]) => talk(k, x)).join('') + '    "w4-1": {', 'talks');
  for (const [id, accept] of Object.entries(ACCEPTANCE)) {
    const after = PLAN_TASKS.find(([, task]) => task.id === id)[0];
    const anchor = `    ${J(after)}: { accept: `;
    const start = t.indexOf(anchor);
    if (start < 0 || t.indexOf(anchor, start + 1) >= 0) throw Error(`acceptance: anchor ${after} not found exactly once`);
    const end = t.indexOf('\n', start);
    t = t.slice(0, end + 1) + `    ${J(id)}: { accept: ${J(accept)} },\n` + t.slice(end + 1);
  }
  for (const [from, to] of WEEK_DONE) t = once(t, from, to, 'week done');
  t = once(t, 'revision: "2026-11-22"', 'revision: "2026-11-30"', 'revision');
  write(file, t);
}

function practice() {
  const file = 'data/practice.js';
  let t = read(file);
  if (t.includes('"id": "p-paysort"')) throw Error('practice: v98 tasks are already there');
  for (const [before, list] of PRACTICE) {
    const entries = list.map(p => {
      const code = name => read(`${p.fixture}/${name}`).replace(/\n+$/, '');
      const planTasks = PLAN_TASKS.filter(([, task]) => task.links.includes(p.id)).map(([, task]) => task.id);
      const task = {
        id: p.id, code: p.code, week: p.week, title: p.title, titleEN: p.titleEN, goalRU: p.goalRU,
        contractRU: p.contractRU, contractEN: p.contractEN, planTasks, links: p.links, hints: p.hints,
        talkEN: p.talkEN, pitfalls: p.pitfalls, followUps: p.followUps, fixture: p.fixture,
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

function guides() {
  const file = 'data/guides.js';
  let t = read(file);
  if (t.includes('"g-go-bits-types"')) throw Error('guides: v98 links are already there');
  const lastLink = t.slice(t.lastIndexOf('\n  "g-'), t.lastIndexOf('\n};'));
  const links = GUIDE_LINKS_ADD.map(([id, guide, section, label]) => `  ${J(id)}: { guide: ${J(guide)}, section: ${J(section)}, label: ${J(label)} }`).join(',\n');
  t = once(t, `${lastLink}\n};`, `${lastLink},\n${links}\n};`, 'guide links');
  write(file, t);
}

plan();
practice();
guides();
console.log('v98: Money tasks added');
