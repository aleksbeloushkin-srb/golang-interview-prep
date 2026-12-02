// v104, data track part F: Д4.1 WithTx, Д4.2 RetryTx, Д5.1 outbox on database/sql (runner tasks with the
// fake driver) and Д2.3 keyset, Д5.2 batch relay, Д5.3 lease (local, on PostgreSQL). The tests pass on the
// reference solution, fail on the starter and catch typical wrong solutions (mutants).
// Each check runs in a copy in a temporary directory; every test run uses -race.
// The practice-data module is go 1.27; the PostgreSQL katas need DATABASE_URL — without it the script starts
// postgres:16-alpine with the kata's compose.yaml and removes it, with its volume, at the end.
// Usage: GO_BINS=~/sdk/go1.27.3/bin/go node docs/verification/v104/mutants-f.mjs
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const fixtures = new URL('../fixtures/', import.meta.url).pathname;
const bins = (process.env.GO_BINS || 'go').split(',').map(s => s.trim().replace(/^~(?=\/)/, homedir())).filter(Boolean);
const REFERENCE_COUNT = Number(process.env.REFERENCE_COUNT || 50);
const PG_REFERENCE_COUNT = Number(process.env.PG_REFERENCE_COUNT || 5);

const TASKS = [
  { name: 'withtx', module: 'practice-data', minor: 27, runs: REFERENCE_COUNT },
  { name: 'retrytx', module: 'practice-data', minor: 27, runs: REFERENCE_COUNT },
  { name: 'outboxsql', module: 'practice-data', minor: 27, runs: REFERENCE_COUNT },
  { name: 'keyset', module: 'data-pg', minor: 27, runs: PG_REFERENCE_COUNT, pg: true },
  { name: 'outboxbatch', module: 'data-pg', minor: 27, runs: PG_REFERENCE_COUNT, pg: true },
  { name: 'lease', module: 'data-pg', minor: 27, runs: PG_REFERENCE_COUNT, pg: true }
];

const RETRY_PAUSE = '\t\t\tcase <-time.After(time.Duration(i) * 10 * time.Millisecond):\n\t\t\tcase <-ctx.Done():\n\t\t\t\treturn fmt.Errorf("retry: %w", ctx.Err())\n\t\t\t}';
const PUBLISH = '\tif err := pub.Publish(ctx, id, payload); err != nil {\n\t\treturn false, fmt.Errorf("publish event %d: %w", id, err)\n\t}';
const MARK = '\tif _, err := db.ExecContext(ctx, `UPDATE outbox SET published_at = now() WHERE id = $1`, id); err != nil {\n\t\treturn false, fmt.Errorf("mark event %d: %w", id, err)\n\t}';
// OFFSET instead of a keyset: the cursor carries how many rows were already shown.
const KEYSET_OFFSET = `func Page(ctx context.Context, pool *pgxpool.Pool, accountID, cursor string, limit int) ([]Transfer, string, error) {
\toffset := 0
\tif cursor != "" {
\t\traw, err := base64.RawURLEncoding.DecodeString(cursor)
\t\tif err != nil {
\t\t\treturn nil, "", fmt.Errorf("%w: %v", ErrBadCursor, err)
\t\t}
\t\tif offset, err = strconv.Atoi(string(raw)); err != nil {
\t\t\treturn nil, "", ErrBadCursor
\t\t}
\t}
\trows, _ := pool.Query(ctx, \`SELECT id::text, account_id, amount, created_at FROM transfers WHERE account_id = $1
\t\tORDER BY created_at DESC, id DESC LIMIT $2 OFFSET $3\`, accountID, limit+1, offset)
\titems, err := pgx.CollectRows(rows, pgx.RowToStructByPos[Transfer])
\tif err != nil {
\t\treturn nil, "", err
\t}
\tif len(items) <= limit {
\t\treturn items, "", nil
\t}
\treturn items[:limit], base64.RawURLEncoding.EncodeToString([]byte(strconv.Itoa(offset + limit))), nil
}`;
// Replaces the whole Page function of the reference.
const replacePage = src => {
  const start = src.indexOf('func Page(');
  const end = src.indexOf('\n}\n', start) + 2;
  if (start < 0 || end < 2) throw Error('keyset: no Page function');
  return src.slice(0, start) + KEYSET_OFFSET + src.slice(end);
};

// [task, [[from, to], ...], what it breaks]
const MUTANTS = [
  ['withtx', [['\tdefer tx.Rollback() // after Commit it does nothing\n', '']], 'no deferred Rollback: an error or a panic leaves the transaction open'],
  ['withtx', [['\tif err := tx.Commit(); err != nil {\n\t\treturn fmt.Errorf("commit: %w", err)\n\t}\n\treturn nil\n}', '\ttx.Commit()\n\treturn nil\n}']], 'a failed Commit is swallowed'],
  ['withtx', [['tx.ExecContext(ctx, `UPDATE accounts SET balance = balance + $2', 'db.ExecContext(ctx, `UPDATE accounts SET balance = balance + $2']], 'the credit goes through db, outside the transaction'],
  ['withtx', [['\tif err := fn(tx); err != nil {\n\t\treturn err\n\t}\n\tif err := tx.Commit(); err != nil {\n\t\treturn fmt.Errorf("commit: %w", err)\n\t}\n\treturn nil', '\tfnErr := fn(tx)\n\tif err := tx.Commit(); err != nil {\n\t\treturn fmt.Errorf("commit: %w", err)\n\t}\n\treturn fnErr']], 'commits even when fn failed'],
  ['retrytx', [['err == nil || !isRetryable(err) {', 'err == nil {']], 'retries any error'],
  ['retrytx', [['map[string]bool{"40001": true, "40P01": true}', 'map[string]bool{"40001": true}']], 'a deadlock, 40P01, is not retried'],
  ['retrytx', [['return fmt.Errorf("after %d attempts: %w", attempts, err)', 'return fmt.Errorf("after %d attempts: %v", attempts, err)']], 'the last error is not wrapped'],
  ['retrytx', [['for i := range attempts {', 'for i := range attempts + 1 {']], 'one attempt too many'],
  ['retrytx', [['time.Duration(i) * 10 * time.Millisecond', '10 * time.Millisecond']], 'the pause does not grow'],
  ['retrytx', [['\t\tif i > 0 {', '\t\tif false {']], 'no pause between attempts'],
  ['retrytx', [[`\t\t\tselect {\n${RETRY_PAUSE}`, '\t\t\ttime.Sleep(time.Duration(i) * 10 * time.Millisecond)\n\t\t\tif false {\n\t\t\t\treturn ctx.Err()\n\t\t\t}']], 'the pause ignores ctx'],
  ['outboxsql', [['tx.ExecContext(ctx, `INSERT INTO outbox', 'db.ExecContext(ctx, `INSERT INTO outbox']], 'the outbox insert runs outside the transaction'],
  ['outboxsql', [['\treturn WithTx(ctx, db, func(tx *sql.Tx) error {\n\t\tif _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance - $2', '\tif _, err := db.ExecContext(ctx, `INSERT INTO outbox (topic, payload) VALUES ($1, $2)`, "transfers", "early"); err != nil {\n\t\treturn err\n\t}\n\treturn WithTx(ctx, db, func(tx *sql.Tx) error {\n\t\tif _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance - $2']], 'the event is written before the transfer, on its own'],
  ['outboxsql', [[`${PUBLISH}\n${MARK}`, `${MARK}\n${PUBLISH}`]], 'the event is marked before publishing'],
  ['outboxsql', [[PUBLISH, '\tpub.Publish(ctx, id, payload)']], 'the broker error is swallowed'],
  ['outboxsql', [[MARK, '\tdb.ExecContext(ctx, `UPDATE outbox SET published_at = now() WHERE id = $1`, id)']], 'a failed mark is reported as success'],
  ['keyset', replacePage, 'OFFSET instead of a keyset cursor'],
  ['keyset', [['AND (created_at, id) < ($2, $3::uuid)', 'AND created_at < $2 AND $3::uuid IS NOT NULL']], 'the cursor compares only created_at: rows with the same time are lost'],
  ['keyset', [['ORDER BY created_at DESC, id DESC LIMIT $2`, accountID, limit+1)', 'ORDER BY created_at DESC, id DESC LIMIT $2`, accountID, limit)'], ['ORDER BY created_at DESC, id DESC LIMIT $4`, accountID, at, id, limit+1)', 'ORDER BY created_at DESC, id DESC LIMIT $4`, accountID, at, id, limit)'], ['\tif len(items) <= limit {\n\t\treturn items, "", nil\n\t}\n\titems = items[:limit]', '\tif len(items) < limit {\n\t\treturn items, "", nil\n\t}']], 'limit instead of limit+1: an extra empty page'],
  ['keyset', [['\tif !ok || err != nil || len(id) != 36 {\n\t\treturn time.Time{}, "", ErrBadCursor\n\t}', '\t_, _ = ok, err']], 'the cursor is not checked'],
  ['outboxbatch', [['ORDER BY id LIMIT $1 FOR UPDATE SKIP LOCKED`', 'ORDER BY id LIMIT $1`']], 'no FOR UPDATE: two relays send the same events'],
  ['outboxbatch', [['ORDER BY id LIMIT $1 FOR UPDATE SKIP LOCKED`', 'ORDER BY id LIMIT $1 FOR UPDATE`']], 'no SKIP LOCKED: the second relay waits for the first'],
  ['outboxbatch', [['\tif _, err := tx.Exec(ctx, `UPDATE outbox SET published_at = now() WHERE id = ANY($1)`, ids); err != nil {', '\tif _, err := pool.Exec(ctx, `UPDATE outbox SET published_at = now() WHERE id = ANY($1)`, ids); err != nil {']], 'the batch is marked outside its transaction'],
  ['lease', [['`UPDATE outbox SET claimed_until = $1', '`UPDATE outbox SET claimed_until = now() + ($1::timestamptz - $2::timestamptz)'], ['(claimed_until IS NULL OR claimed_until <= $2)', '(claimed_until IS NULL OR claimed_until <= now())']], "the database's now() instead of the caller's clock"],
  ['lease', [['AND (claimed_until IS NULL OR claimed_until <= $2)', 'AND $2::timestamptz IS NOT NULL']], 'a leased event is claimed again before its lease runs out']
];

const PG_URL = 'postgres://prep:prep@localhost:55432/prep?sslmode=disable';
let databaseURL = process.env.DATABASE_URL || '';
let compose = null;
const env = () => ({ ...process.env, GOTOOLCHAIN: 'local', GOFLAGS: '-mod=mod', ...(databaseURL ? { DATABASE_URL: databaseURL } : {}) });
const run = (cmd, dir, args, timeout = 600_000) => {
  const r = spawnSync(cmd, args, { cwd: dir, encoding: 'utf8', env: env(), timeout });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${extra.slice(-400)}`}`);

function startPostgres() {
  if (databaseURL) return true;
  const dir = join(fixtures, 'data-pg', 'keyset');
  const r = run('docker', dir, ['compose', '-p', 'v104-mutants-f', 'up', '-d', '--wait']);
  if (r.code !== 0) { results.push(`SKIP PostgreSQL katas: docker compose up failed — ${r.out.slice(-300)}`); return false; }
  compose = dir;
  databaseURL = PG_URL;
  return true;
}
function stopPostgres() {
  if (compose) run('docker', compose, ['compose', '-p', 'v104-mutants-f', 'down', '-v']);
}

// A temporary module with only this task's package, so other packages of the module do not interfere.
function prepare(task) {
  const tmp = mkdtempSync(join(tmpdir(), 'v104f-'));
  for (const f of ['go.mod', 'go.sum']) if (existsSync(join(fixtures, task.module, f))) copyFileSync(join(fixtures, task.module, f), join(tmp, f));
  cpSync(join(fixtures, task.module, task.name), join(tmp, task.name), { recursive: true });
  return { tmp, pkg: `./${task.name}`, dir: join(tmp, task.name) };
}
// pairs: [[from, to], ...] with each from found exactly once, or a function of the whole source.
const mutate = (path, pairs, what) => {
  let s = readFileSync(path, 'utf8');
  if (typeof pairs === 'function') { writeFileSync(path, pairs(s)); return; }
  for (const [from, to] of pairs) {
    if (s.split(from).length !== 2) throw Error(`mutant «${what}»: pattern not found exactly once: ${from.slice(0, 60)}`);
    s = s.replace(from, () => to);
  }
  writeFileSync(path, s);
};

let pgReady = null;
try {
  for (const go of bins) {
    const version = run(go, tmpdir(), ['version']).out.trim().split(' ')[2];
    const minor = Number(/^go1\.(\d+)/.exec(version)[1]);
    for (const task of TASKS) {
      if (minor < task.minor) { results.push(`SKIP ${version} ${task.name}: the module is go 1.${task.minor}`); continue; }
      if (task.pg && pgReady === null) pgReady = startPostgres();
      if (task.pg && !pgReady) continue;
      const { tmp, pkg, dir } = prepare(task);
      // PostgreSQL katas build their tests only with -tags pgdb: without it go-prep's CI has no tests there, not a red run.
      const tags = task.pg ? ['-tags=pgdb'] : [];
      try {
        let r = run(go, tmp, ['vet', ...tags, pkg]);
        ok(`${version} ${task.name}: go vet`, r.code === 0, r.out);
        r = run(go, tmp, ['test', ...tags, '-race', `-count=${task.runs}`, pkg]);
        ok(`${version} ${task.name}: the reference passes ${task.runs} times`, r.code === 0 && !/SKIP/.test(r.out), r.out);
        const sol = join(dir, `${task.name}.go`);
        const ref = readFileSync(sol, 'utf8');
        copyFileSync(join(dir, 'starter.go.txt'), sol);
        r = run(go, tmp, ['vet', ...tags, pkg]);
        ok(`${version} ${task.name}: the starter compiles and is vet clean`, r.code === 0, r.out);
        r = run(go, tmp, ['test', ...tags, '-count=1', pkg]);
        ok(`${version} ${task.name}: the starter fails`, r.code !== 0 && /FAIL/.test(r.out), r.out);
        writeFileSync(sol, ref);
        for (const [, pairs, what] of MUTANTS.filter(m => m[0] === task.name)) {
          mutate(sol, pairs, what);
          const vet = run(go, tmp, ['vet', ...tags, pkg]);
          r = run(go, tmp, ['test', ...tags, '-race', '-count=1', '-timeout=180s', pkg]);
          const caught = r.code !== 0 && /--- FAIL|WARNING: DATA RACE|panic:/.test(r.out);
          // A mutant that does not compile proves nothing about the tests.
          ok(`${version} ${task.name}: caught — ${what}`, vet.code === 0 && caught, vet.code === 0 ? r.out : vet.out);
          writeFileSync(sol, ref);
        }
      } finally {
        rmSync(tmp, { recursive: true, force: true });
      }
    }
  }
} finally {
  stopPostgres();
}
console.log(results.join('\n'));
const failed = results.filter(r => r.startsWith('FAIL')).length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
