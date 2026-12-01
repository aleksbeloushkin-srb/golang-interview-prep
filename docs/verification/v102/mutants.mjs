// v102: the tests of the practice tasks reconcile and dlq pass on the reference solution, fail on the starter
// and catch typical wrong solutions (mutants). Each mutant is applied to a copy in a temporary module.
// Every test run uses -race: two reconcile mutants are data races or a snapshot under two locks.
// Usage: GO_BINS=~/sdk/go1.24.7/bin/go,~/sdk/go1.27.3/bin/go node docs/verification/v102/mutants.mjs
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const practice = new URL('../fixtures/practice/', import.meta.url).pathname;
const bins = (process.env.GO_BINS || 'go').split(',').map(s => s.trim().replace(/^~(?=\/)/, homedir())).filter(Boolean);
const TASKS = ['reconcile', 'dlq'];
// The reference must pass this many times in a row: the concurrent reconcile test must not give false mismatches.
const REFERENCE_COUNT = Number(process.env.REFERENCE_COUNT || 100);

const SNAPSHOT = '\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n\treturn Snapshot{Balances: maps.Clone(l.balances), Entries: slices.Clone(l.entries)}';
const DEAD_LETTER = 'return c.deadLetter(ctx, m, fmt.Errorf("attempt %d of %d: %w", attempt, attempts, err), parked)';
const RETRY = `\t\tif errors.Is(err, ErrPermanent) || attempt == attempts {\n\t\t\t${DEAD_LETTER}\n\t\t}\n\t\tif err := c.Sleep(ctx, c.Backoff(attempt)); err != nil {\n\t\t\treturn err\n\t\t}`;

// [task, from, to, what it breaks, runs]: a mutant is caught if any of its runs fails; runs > 1 only for
// the snapshot under two locks, which the concurrent test catches with a probability below 1.
const MUTANTS = [
  ['reconcile', 'r.Mismatches = append(r.Mismatches, Mismatch{Account: a, Stored: stored, FromEntries: sum})', 'r.Mismatches = append(r.Mismatches, Mismatch{Account: a, Stored: stored, FromEntries: sum})\n\t\t\ts.Balances[a] = sum', 'Reconcile fixes the balances'],
  ['reconcile', 'stored != sum {', 'stored > sum {', 'a mismatch only when stored is greater'],
  ['reconcile', 'r.Unbalanced = append(r.Unbalanced, id)', '_ = id', 'no check of the sum of a transfer'],
  ['reconcile', '\taccounts := slices.Collect(maps.Keys(fromEntries))\n\tfor a := range s.Balances {\n\t\tif _, ok := fromEntries[a]; !ok {\n\t\t\taccounts = append(accounts, a)\n\t\t}\n\t}', '\taccounts := slices.Collect(maps.Keys(s.Balances))', 'an account without a balance row is skipped'],
  ['reconcile', '\tslices.Sort(accounts)\n', '', 'mismatches not sorted'],
  ['reconcile', '_, id := range slices.Sorted(maps.Keys(perTransfer))', 'id := range maps.Keys(perTransfer)', 'unbalanced transfers not sorted'],
  ['reconcile', 'Balances: maps.Clone(l.balances)', 'Balances: l.balances', 'Snapshot returns the internal map'],
  ['reconcile', 'Entries: slices.Clone(l.entries)', 'Entries: l.entries', 'Snapshot returns the internal slice'],
  ['reconcile', SNAPSHOT, '\tl.mu.Lock()\n\tb := maps.Clone(l.balances)\n\tl.mu.Unlock()\n\treturn Snapshot{Balances: b, Entries: slices.Clone(l.entries)}', 'Snapshot copies the entries after Unlock: a data race'],
  ['reconcile', SNAPSHOT, '\tl.mu.Lock()\n\tb := maps.Clone(l.balances)\n\tl.mu.Unlock()\n\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n\treturn Snapshot{Balances: b, Entries: slices.Clone(l.entries)}', 'balances and entries under two separate locks', 3],
  ['reconcile', '\tvar r Report\n', '\tr := Report{Mismatches: make([]Mismatch, len(accounts))}\n', 'make with a length: a clean ledger gives empty items'],
  ['dlq', '\t\t\tif err := c.process(ctx, m, parked); err != nil {\n\t\t\t\treturn err\n\t\t\t}\n\t\t\tc.Commit(m.Offset)', '\t\t\tc.Commit(m.Offset)\n\t\t\tif err := c.process(ctx, m, parked); err != nil {\n\t\t\t\treturn err\n\t\t\t}', 'commit before the message has an outcome'],
  ['dlq', 'if errors.Is(err, ErrPermanent) || attempt == attempts {', 'if attempt == attempts {', 'a permanent error is retried'],
  ['dlq', 'if errors.Is(err, ErrPermanent) || attempt == attempts {', 'if err == ErrPermanent || attempt == attempts {', 'err == ErrPermanent instead of errors.Is'],
  ['dlq', '\tparked[m.Key] = true\n', '', 'no parking of the key'],
  ['dlq', 'if parked[m.Key] {', 'if len(parked) > 0 {', 'parking stops every key'],
  ['dlq', '\tif err := c.PublishDLQ(ctx, m, reason); err != nil {\n\t\treturn fmt.Errorf("offset %d: publish to DLQ: %w", m.Offset, err)\n\t}', '\t_ = c.PublishDLQ(ctx, m, reason)', 'a DLQ error ignored: the offset is committed'],
  ['dlq', '|| attempt == attempts {', '|| attempt > attempts {', 'one attempt more than MaxAttempts'],
  ['dlq', '\t\tif err := c.Sleep(ctx, c.Backoff(attempt)); err != nil {\n\t\t\treturn err\n\t\t}', '\t\t_ = c.Sleep(ctx, c.Backoff(attempt))', 'the error of Sleep ignored'],
  ['dlq', '%d: %w", attempt, attempts, err)', '%d: %v", attempt, attempts, err)', 'the DLQ reason loses the error chain'],
  ['dlq', RETRY, `\t\tif errors.Is(err, ErrPermanent) {\n\t\t\t${DEAD_LETTER}\n\t\t}\n\t\tif err := c.Sleep(ctx, c.Backoff(attempt)); err != nil {\n\t\t\treturn err\n\t\t}\n\t\tif attempt == attempts {\n\t\t\t${DEAD_LETTER}\n\t\t}`, 'a pause after the last attempt'],
  ['dlq', 'c.Backoff(attempt)', 'c.Backoff(attempt - 1)', 'Backoff counts attempts from zero']
];

const run = (go, dir, args) => {
  const r = spawnSync(go, args, { cwd: dir, encoding: 'utf8', env: { ...process.env, GOTOOLCHAIN: 'local', GOFLAGS: '' }, timeout: 300_000 });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${extra.slice(-400)}`}`);

for (const go of bins) {
  const version = run(go, practice, ['version']).out.trim().split(' ')[2];
  const tmp = mkdtempSync(join(tmpdir(), 'v102m-'));
  try {
    writeFileSync(join(tmp, 'go.mod'), 'module example.com/m\n\ngo 1.24\n');
    for (const task of TASKS) {
      cpSync(join(practice, task), join(tmp, task), { recursive: true });
      const pkg = `./${task}`;
      let r = run(go, tmp, ['vet', pkg]);
      ok(`${version} ${task}: vet clean`, r.code === 0, r.out);
      r = run(go, tmp, ['test', '-race', `-count=${REFERENCE_COUNT}`, pkg]);
      ok(`${version} ${task}: reference passes ${REFERENCE_COUNT} times`, r.code === 0, r.out);
      const sol = join(tmp, task, `${task}.go`);
      const ref = readFileSync(sol, 'utf8');
      copyFileSync(join(tmp, task, 'starter.go.txt'), sol);
      r = run(go, tmp, ['vet', pkg]);
      ok(`${version} ${task}: starter compiles and is vet clean`, r.code === 0, r.out);
      r = run(go, tmp, ['test', '-count=1', pkg]);
      ok(`${version} ${task}: starter fails`, r.code !== 0 && /FAIL/.test(r.out), r.out);
      writeFileSync(sol, ref);
      rmSync(join(tmp, task, 'starter.go.txt'));
    }
    for (const [task, from, to, what, runs = 1] of MUTANTS) {
      const path = join(tmp, task, `${task}.go`);
      const ref = readFileSync(path, 'utf8');
      if (ref.split(from).length !== 2) throw Error(`${task} mutant «${what}»: pattern not found exactly once`);
      writeFileSync(path, ref.replace(from, () => to));
      const vet = run(go, tmp, ['vet', `./${task}`]);
      let caught = 0;
      let out = '';
      for (let i = 0; i < runs && !caught; i++) {
        const r = run(go, tmp, ['test', '-race', '-count=1', '-timeout=60s', `./${task}`]);
        out = r.out;
        if (r.code !== 0 && /--- FAIL|WARNING: DATA RACE/.test(r.out)) caught = i + 1;
      }
      // A mutant that does not compile proves nothing about the tests.
      ok(`${version} ${task}: caught — ${what}${runs > 1 && caught ? ` (run ${caught} of ${runs})` : ''}`, vet.code === 0 && caught > 0, vet.code === 0 ? out : vet.out);
      writeFileSync(path, ref);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
console.log(results.join('\n'));
const failed = results.filter(r => r.startsWith('FAIL')).length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
