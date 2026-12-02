// v104: the tests of the data katas on the runner — Д1.1–Д1.3, Д2.1, Д2.2, Д2.4, Д3.1, Д3.2 (getaccount,
// nullcols, emptylist, midrows, earlyreturn, rowsiter, querytimeout, detached) — pass on the reference
// solution, fail on the starter and catch typical wrong solutions (mutants). The fake driver lives at
// the end of each test file. Each mutant is applied to a copy in a temporary module; every run uses -race.
// A mutant counts only if `go test` builds it. The fixture module is go 1.27; on an older toolchain the
// katas that need nothing newer than it (sql.Null[T] is 1.22) run in a go 1.24 module, and the ones on
// iter (1.23) or testing/synctest (1.25) are skipped explicitly.
// Usage: GO_BINS=~/sdk/go1.24.7/bin/go,~/sdk/go1.27.3/bin/go node docs/verification/v104/mutants-e.mjs
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const fixtures = new URL('../fixtures/practice-data/', import.meta.url).pathname;
const bins = (process.env.GO_BINS || 'go').split(',').map(s => s.trim().replace(/^~(?=\/)/, homedir())).filter(Boolean);
const TASKS = ['getaccount', 'nullcols', 'emptylist', 'midrows', 'earlyreturn', 'rowsiter', 'querytimeout', 'detached'];
// Minimum Go minor version a kata's tests need; the rest need 1.22 (sql.Null[T], range over int).
const MIN_MINOR = { rowsiter: 23, querytimeout: 25, detached: 25 };
// The reference must pass this many times in a row: the tests must not flake.
const REFERENCE_COUNT = Number(process.env.REFERENCE_COUNT || 50);

const GET_SQL = 'db.QueryRowContext(ctx, `SELECT id, owner, balance FROM accounts WHERE id = $1`, id)';
const NOT_FOUND = '\tif errors.Is(err, sql.ErrNoRows) {\n\t\treturn Account{}, fmt.Errorf("get account %s: %w", id, ErrAccountNotFound)\n\t}\n';
const CUSTOMER = '\tvar c Customer\n\terr := db.QueryRowContext(ctx, `SELECT id, nickname, closed_at, score FROM customers WHERE id = $1`, id).\n\t\tScan(&c.ID, &c.Nickname, &c.ClosedAt, &c.Score)';
const ROWS_ERR = '\tif err := rows.Err(); err != nil {\n\t\treturn nil, fmt.Errorf("list transfers of %s: %w", accountID, err)\n\t}\n';
const EARLY_LOOP = '\tdefer rows.Close()\n\tfor rows.Next() {';
const EARLY_AFTER = '\tif err := rows.Err(); err != nil {\n\t\treturn Transfer{}, false, fmt.Errorf("first large transfer: %w", err)\n\t}';

// [task, from, to, what it breaks]
const MUTANTS = [
  ['getaccount', NOT_FOUND, '', 'no mapping of sql.ErrNoRows to ErrAccountNotFound'],
  ['getaccount', GET_SQL, 'db.QueryRowContext(ctx, fmt.Sprintf("SELECT id, owner, balance FROM accounts WHERE id = \'%s\'", id))', 'the ID glued into the SQL text'],
  ['getaccount', 'if errors.Is(err, sql.ErrNoRows) {', 'if err != nil {', 'every error becomes «not found»'],
  ['getaccount', 'fmt.Errorf("get account %s: %w", id, ErrAccountNotFound)', 'ErrAccountNotFound', 'the bare sentinel without the ID'],
  ['getaccount', 'return Account{}, fmt.Errorf("get account %s: %w", id, err)', 'return Account{}, fmt.Errorf("get account %s: %v", id, err)', 'the cause formatted with %v, not wrapped'],
  ['nullcols', CUSTOMER, '\tvar c Customer\n\tvar nick string\n\terr := db.QueryRowContext(ctx, `SELECT id, nickname, closed_at, score FROM customers WHERE id = $1`, id).\n\t\tScan(&c.ID, &nick, &c.ClosedAt, &c.Score)\n\tc.Nickname = &nick', 'nickname scanned into string'],
  ['nullcols', CUSTOMER, '\tvar c Customer\n\tvar closed time.Time\n\terr := db.QueryRowContext(ctx, `SELECT id, nickname, closed_at, score FROM customers WHERE id = $1`, id).\n\t\tScan(&c.ID, &c.Nickname, &closed, &c.Score)\n\tc.ClosedAt = &closed', 'closed_at scanned into time.Time'],
  ['nullcols', '&c.Score)', '&c.Score.V)', 'score scanned into int64'],
  ['nullcols', 'return Customer{}, fmt.Errorf("get customer %s: %w", id, err)', 'return Customer{}, fmt.Errorf("get customer %s: %v", id, err)', 'the cause formatted with %v, not wrapped'],
  ['emptylist', 'out := []Transfer{}', 'var out []Transfer', 'var out []Transfer — JSON null'],
  ['emptylist', 'accountID)\n\tif err != nil {\n\t\treturn nil,', 'accountID)\n\tif err != nil {\n\t\treturn []Transfer{},', 'an empty slice together with the error'],
  ['midrows', ROWS_ERR, '', 'no rows.Err after the loop'],
  ['midrows', ROWS_ERR, ROWS_ERR.replace('return nil,', 'return out,'), 'the partial list returned with the error'],
  ['midrows', '\tdefer rows.Close()\n', '', 'no defer rows.Close: a Scan error leaks the connection'],
  ['earlyreturn', '\tdefer rows.Close()\n', '', 'no defer rows.Close'],
  ['earlyreturn', EARLY_LOOP, '\tfor rows.Next() {', 'Close only after the loop', [EARLY_AFTER, `\trows.Close()\n${EARLY_AFTER}`]],
  ['rowsiter', '\t\tdefer rows.Close()\n', '', 'no defer rows.Close in the iterator'],
  ['rowsiter', '\t\t\tif !yield(t, nil) {\n\t\t\t\treturn\n\t\t\t}', '\t\t\tyield(t, nil)', 'the result of yield ignored'],
  ['rowsiter', '\t\tif err := rows.Err(); err != nil {\n\t\t\tyield(Transfer{}, fmt.Errorf("all transfers: %w", err))\n\t\t}\n', '', 'rows.Err not yielded'],
  ['rowsiter', '\t\t\tyield(Transfer{}, fmt.Errorf("all transfers: %w", err))\n\t\t\treturn\n\t\t}\n\t\tdefer', '\t\t\treturn\n\t\t}\n\t\tdefer', 'a query error ends the loop silently'],
  ['querytimeout', 'db.QueryRowContext(ctx, `SELECT', 'db.QueryRow(`SELECT', 'the query without ctx'],
  ['querytimeout', 'context.WithTimeout(ctx, QueryTimeout)', 'context.WithTimeout(context.Background(), QueryTimeout)', 'the timeout not derived from the caller'],
  ['querytimeout', '\tctx, cancel := context.WithTimeout(ctx, QueryTimeout)\n\tdefer cancel()\n', '', 'no timeout at all'],
  ['querytimeout', '"balance of %s: %w"', '"balance of %s: %v"', 'the context error formatted with %v'],
  ['detached', 'context.WithTimeout(context.WithoutCancel(ctx), SettleTimeout)', 'context.WithTimeout(ctx, SettleTimeout)', 'the outcome written with the request ctx'],
  ['detached', '\tctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), SettleTimeout)\n\tdefer cancel()\n', '\tctx = context.WithoutCancel(ctx)\n', 'WithoutCancel without a timeout'],
  ['detached', '"finish payment %s: %w"', '"finish payment %s: %v"', 'the error formatted with %v']
];

const run = (go, dir, args) => {
  const r = spawnSync(go, args, { cwd: dir, encoding: 'utf8', env: { ...process.env, GOTOOLCHAIN: 'local', GOFLAGS: '' }, timeout: 300_000 });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const failed = out => /--- FAIL|WARNING: DATA RACE|fatal error|panic:/.test(out);
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${extra.slice(-400)}`}`);
const replaceOnce = (text, from, to, where) => {
  if (text.split(from).length !== 2) throw Error(`${where}: pattern not found exactly once`);
  return text.replace(from, () => to);
};

for (const go of bins) {
  const version = run(go, fixtures, ['version']).out.trim().split(' ')[2];
  const minor = Number(/^go1\.(\d+)/.exec(version)?.[1] || 0);
  const tasks = TASKS.filter(task => minor >= (MIN_MINOR[task] || 22));
  for (const task of TASKS.filter(task => !tasks.includes(task))) results.push(`SKIP ${version} ${task}: needs Go 1.${MIN_MINOR[task]}`);
  const tmp = mkdtempSync(join(tmpdir(), 'v104e-'));
  try {
    writeFileSync(join(tmp, 'go.mod'), `module example.com/m\n\ngo 1.${Math.min(minor, 27)}\n`);
    for (const task of tasks) {
      cpSync(join(fixtures, task), join(tmp, task), { recursive: true });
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
    for (const [task, from, to, what, also] of MUTANTS.filter(([task]) => tasks.includes(task))) {
      const path = join(tmp, task, `${task}.go`);
      const ref = readFileSync(path, 'utf8');
      let src = replaceOnce(ref, from, to, `${task} mutant «${what}»`);
      if (also) src = replaceOnce(src, also[0], also[1], `${task} mutant «${what}» (second part)`);
      writeFileSync(path, src);
      // go test with no tests run: the mutant builds and passes the vet checks go test applies.
      const build = run(go, tmp, ['test', '-count=1', '-run', '^$', `./${task}`]);
      const r = build.code === 0 ? run(go, tmp, ['test', '-race', '-count=1', '-timeout=60s', `./${task}`]) : build;
      ok(`${version} ${task}: caught — ${what}`, build.code === 0 && r.code !== 0 && failed(r.out), build.code === 0 ? r.out : build.out);
      writeFileSync(path, ref);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
console.log(results.join('\n'));
const failedCount = results.filter(r => r.startsWith('FAIL')).length;
const counted = results.filter(r => !r.startsWith('SKIP')).length;
console.log(`${counted - failedCount}/${counted} passed`);
process.exit(failedCount ? 1 : 0);
