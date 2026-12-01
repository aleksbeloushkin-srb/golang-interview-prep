// v102: program of 17 weeks — the old week 8 splits into week 8 (transactions, idempotency) and week 9
// (outbox → Kafka); the old week 9 becomes week 10; a new week 11 is the bank pilot; the old weeks 10–15 become 12–17.
// Old → new maps for plan task IDs, practice codes and week numbers, built from the base commit (v101).
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadPlan, loadPractice, planTaskIds } from '../../../scripts/check-content.mjs';

export const BASE = 'd88926e';
export const root = fileURLToPath(new URL('../../../', import.meta.url));
export const showBase = file => execFileSync('git', ['show', `${BASE}:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });

// Week numbers: 1–7 stay; 8 is ambiguous (it splits) and must be decided by hand; 9 → 10; 10–15 → 12–17.
export function mapWeek(n) {
  if (n <= 7) return n;
  if (n === 8) throw Error('week 8 splits: decide by hand');
  if (n === 9) return 10;
  return n + 2;
}

// Tasks of the old week 8 that move to the new week 9: new IDs above every ID ever used for w9 (layout 3.2).
export const WEEK8_TO_9 = {
  'w8-wed-1': 'w9-mon-3', // transactional outbox
  'w8-wed-2': 'w9-tue-3', // relay W9-1
  'w8-thu-1': 'w9-wed-4', // idempotent consumer
  'w8-wed-3': 'w9-wed-5', // LC 621
  'w8-thu-2': 'w9-thu-5', // Kafka in Docker Compose
  'w8-sat-6': 'w9-sat-7'  // kata К3.2 fan-out, W9-2
};

export function mapTaskId(id) {
  const m = /^w(\d+)-(mon|tue|wed|thu|fri|sat|sun)-(\d+)$/.exec(id);
  if (!m) throw Error(`not a task ID: ${id}`);
  const week = Number(m[1]);
  if (week <= 7) return id;
  if (week === 8) return WEEK8_TO_9[id] || id;
  return `w${mapWeek(week)}-${m[2]}-${m[3]}`;
}

export const CODES = { 'W8-3': 'W9-1', 'W8-4': 'W9-2' };
export function mapCode(code) {
  const m = /^W(\d+)-(\d+)$/.exec(code);
  if (!m) throw Error(`not a practice code: ${code}`);
  const week = Number(m[1]);
  if (week <= 7) return code;
  if (week === 8) return CODES[code] || code;
  return `W${mapWeek(week)}-${m[2]}`;
}

export function basePlan() { return loadPlan(showBase); }
export function basePractice() { return loadPractice(showBase); }

export function idMap() {
  return Object.fromEntries(planTaskIds(basePlan()).map(id => [id, mapTaskId(id)]));
}

export function codeMap() {
  const codes = new Set(['W1-3']);
  for (const task of basePractice()) for (const code of task.code.split(/,\s*/)) codes.add(code);
  return Object.fromEntries([...codes].sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map(c => [c, mapCode(c)]));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const ids = idMap();
  const changed = Object.entries(ids).filter(([a, b]) => a !== b);
  const targets = Object.values(ids);
  if (new Set(targets).size !== targets.length) throw Error('ID map is not one-to-one');
  for (const [from, to] of Object.entries(WEEK8_TO_9)) if (!(from in ids)) throw Error(`WEEK8_TO_9: ${from} is not in the base plan`);
  console.log(JSON.stringify({ base: BASE, tasks: Object.keys(ids).length, changed: changed.length, codes: Object.fromEntries(Object.entries(codeMap()).filter(([a, b]) => a !== b)) }, null, 2));
}
