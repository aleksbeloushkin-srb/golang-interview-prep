// v103, sync track С5–С8 and variations В3–В4: the tests pass on the reference solution, fail on the
// starter and catch typical wrong solutions (mutants); a variation's wrong.go.txt fails its test.
// Each check runs in a copy in a temporary directory; every test run uses -race.
// С5, С8 and the variations need testing/synctest or go 1.27 modules: they run on Go 1.25+ only.
// Usage: GO_BINS=~/sdk/go1.24.7/bin/go,~/sdk/go1.27.3/bin/go node docs/verification/v103/mutants-b.mjs
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const fixtures = new URL('../fixtures/', import.meta.url).pathname;
const bins = (process.env.GO_BINS || 'go').split(',').map(s => s.trim().replace(/^~(?=\/)/, homedir())).filter(Boolean);
const REFERENCE_COUNT = Number(process.env.REFERENCE_COUNT || 50);

// module: a directory copied as the module root; pkg: a package inside it. Without module, the package
// directory goes into a generated go 1.24 module, like the shared practice module.
const TASKS = [
  { name: 'condqueue', module: 'practice/condqueue', pkg: '.', file: 'condqueue.go', minor: 25 },
  { name: 'quotebook', dir: 'practice/quotebook', file: 'quotebook.go', minor: 24 },
  { name: 'poolbuf', dir: 'practice/poolbuf', file: 'poolbuf.go', minor: 24 },
  { name: 'loader', module: 'practice-sync', pkg: 'loader', file: 'loader.go', minor: 25 }
];
const VARIATIONS = [
  { name: 'v3', file: 'rates.go', timeout: '10s', expect: /sync\.\(\*RWMutex\)\.RLock[\s\S]*\(\*Rates\)\.Rate\(/ },
  { name: 'v4', file: 'currencies.go', timeout: '60s', expect: /remembered/ }
];

const BOOK_POINTER = 'b.cur.Store(&q)\n\treturn nil';
// [task, [[from, to], ...], what it breaks, runs]; runs > 1 for a race that shows with a probability below 1.
// Not here: Put before the copy in poolbuf. sync.Pool keeps a buffer per P, so another goroutine rarely
// gets it in time, and the race detector misses it — the tests cannot catch it reliably.
const MUTANTS = [
  ['condqueue', [['\tfor len(q.items) == 0 {', '\tif len(q.items) == 0 {']], 'Get: if instead of for around Wait'],
  ['condqueue', [['\tq.mu.Unlock()\n\tq.ready.Broadcast()', '\tq.mu.Unlock()']], 'Put wakes nobody'],
  ['condqueue', [['\tv := q.items[0]\n\tq.items = q.items[1:]', '\tv := q.items[len(q.items)-1]\n\tq.items = q.items[:len(q.items)-1]']], 'Get takes the newest item: LIFO'],
  ['condqueue', [['\tq.items = q.items[1:]\n', '']], 'Get does not remove the item'],
  ['condqueue', [['\tq.mu.Lock()\n\tq.items = append(q.items, v)\n\tq.mu.Unlock()', '\tq.items = append(q.items, v)']], 'Put appends without the lock: a data race'],
  ['quotebook', [
    ['\tcur      atomic.Pointer[Quote]', '\tbid, ask atomic.Int64'],
    ['\tb.cur.Store(&q)\n\treturn b', '\tb.bid.Store(q.Bid)\n\tb.ask.Store(q.Ask)\n\treturn b'],
    ['return *b.cur.Load() }', 'return Quote{b.bid.Load(), b.ask.Load()} }'],
    [BOOK_POINTER, 'b.bid.Store(q.Bid)\n\tb.ask.Store(q.Ask)\n\treturn nil']
  ], 'two atomic fields: a reader sees a mix'],
  ['quotebook', [
    ['\tcur      atomic.Pointer[Quote]', '\tcur      *Quote'],
    ['\tb.cur.Store(&q)\n\treturn b', '\tb.cur = &q\n\treturn b'],
    ['return *b.cur.Load() }', 'return *b.cur }'],
    [BOOK_POINTER, 'b.cur = &q\n\treturn nil'],
    ['var ErrCrossed', 'var _ atomic.Int64\n\nvar ErrCrossed']
  ], 'a plain pointer without atomic: a data race'],
  ['quotebook', [[BOOK_POINTER, '*b.cur.Load() = q\n\treturn nil']], 'Update writes into the stored quote: a data race and a mix'],
  ['quotebook', [['\tif q.Bid > q.Ask {\n\t\treturn ErrCrossed\n\t}\n', '']], 'Update accepts a crossed quote'],
  ['quotebook', [['if q.Bid > q.Ask {', 'if q.Bid >= q.Ask {']], 'Update rejects a bid equal to the ask'],
  ['quotebook', [['\tb := &Book{fallback: sync.OnceValue(fallback)}', '\tfb := sync.OnceValue(fallback)\n\tfb()\n\tb := &Book{fallback: fb}']], 'the fallback is computed in NewBook, not on first use'],
  ['quotebook', [['\tb := &Book{fallback: sync.OnceValue(fallback)}', '\tb := &Book{fallback: fallback}'], ['import (\n\t"errors"\n\t"sync"\n', 'import (\n\t"errors"\n']], 'the fallback is computed on every call'],
  ['poolbuf', [['\tb.Reset()\n', '']], 'no Reset: leftovers of an earlier call'],
  ['poolbuf', [['return bytes.Clone(b.Bytes())', 'return b.Bytes()']], 'returns the bytes of the pooled buffer'],
  ['poolbuf', [['\tb := bufs.Get().(*bytes.Buffer)', '\tb := &shared'], ['\tdefer bufs.Put(b)\n', ''], ['func Render(', 'var shared bytes.Buffer\n\nfunc Render(']], 'one shared buffer instead of the pool: a data race'],
  ['loader', [['\tch := l.g.DoChan(key, func() (any, error) {\n\t\treturn l.fetch(key)\n\t})\n\tselect {\n\tcase r := <-ch:\n\t\tif r.Err != nil {\n\t\t\treturn "", r.Err\n\t\t}\n\t\treturn r.Val.(string), nil\n\tcase <-ctx.Done():\n\t\treturn "", ctx.Err()\n\t}', '\t_ = &l.g\n\treturn l.fetch(key)']], 'no singleflight: one fetch per caller'],
  ['loader', [['\tch := l.g.DoChan(key, func() (any, error) {\n\t\treturn l.fetch(key)\n\t})\n\tselect {\n\tcase r := <-ch:\n\t\tif r.Err != nil {\n\t\t\treturn "", r.Err\n\t\t}\n\t\treturn r.Val.(string), nil\n\tcase <-ctx.Done():\n\t\treturn "", ctx.Err()\n\t}', '\tv, err, _ := l.g.Do(key, func() (any, error) {\n\t\treturn l.fetch(key)\n\t})\n\tif err != nil {\n\t\treturn "", err\n\t}\n\treturn v.(string), nil']], 'Do instead of DoChan: a cancelled caller keeps waiting'],
  ['loader', [['\t\t\treturn "", r.Err\n', '\t\t\treturn "", nil\n']], 'the shared error is swallowed'],
  ['loader', [['\t\treturn "", ctx.Err()\n', '\t\treturn "", nil\n']], 'a cancelled caller gets no error'],
  ['loader', [
    ['\tfetch Fetch\n}', '\tfetch Fetch\n\tcache sync.Map\n}'],
    ['import (\n\t"context"\n', 'import (\n\t"context"\n\t"sync"\n'],
    ['\tch := l.g.DoChan(', '\tif v, ok := l.cache.Load(key); ok {\n\t\treturn v.(string), nil\n\t}\n\tch := l.g.DoChan('],
    ['\t\treturn r.Val.(string), nil', '\t\tl.cache.Store(key, r.Val)\n\t\treturn r.Val.(string), nil']
  ], 'results are cached forever: a later call does not load again']
];
// Not a bug in this queue: only consumers wait, so waking one of them is enough. The tests must pass.
const CONTROLS = [
  ['condqueue', [['\tq.mu.Unlock()\n\tq.ready.Broadcast()', '\tq.mu.Unlock()\n\tq.ready.Signal()']], 'Signal instead of Broadcast passes: not a bug here']
];

const env = { ...process.env, GOTOOLCHAIN: 'local', GOFLAGS: '-mod=mod', GOPROXY: 'off' };
const run = (go, dir, args) => {
  const r = spawnSync(go, args, { cwd: dir, encoding: 'utf8', env, timeout: 300_000 });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${extra.slice(-400)}`}`);

// A temporary module with the task: returns the module root and the package path inside it.
function prepare(task) {
  const tmp = mkdtempSync(join(tmpdir(), 'v103b-'));
  if (task.module) {
    cpSync(join(fixtures, task.module), tmp, { recursive: true });
    return { tmp, pkg: task.pkg === '.' ? '.' : `./${task.pkg}`, dir: join(tmp, task.pkg) };
  }
  writeFileSync(join(tmp, 'go.mod'), 'module example.com/m\n\ngo 1.24\n');
  cpSync(join(fixtures, task.dir), join(tmp, task.name), { recursive: true });
  return { tmp, pkg: `./${task.name}`, dir: join(tmp, task.name) };
}
const mutate = (path, pairs, what) => {
  let s = readFileSync(path, 'utf8');
  for (const [from, to] of pairs) {
    if (s.split(from).length !== 2) throw Error(`mutant «${what}»: pattern not found exactly once: ${from.slice(0, 60)}`);
    s = s.replace(from, () => to);
  }
  writeFileSync(path, s);
};

for (const go of bins) {
  const version = run(go, tmpdir(), ['version']).out.trim().split(' ')[2];
  const minor = Number(/^go1\.(\d+)/.exec(version)[1]);
  for (const task of TASKS) {
    if (minor < task.minor) { results.push(`SKIP ${version} ${task.name}: needs Go 1.${task.minor}+`); continue; }
    const { tmp, pkg, dir } = prepare(task);
    try {
      let r = run(go, tmp, ['vet', pkg]);
      ok(`${version} ${task.name}: go vet`, r.code === 0, r.out);
      r = run(go, tmp, ['test', '-race', `-count=${REFERENCE_COUNT}`, pkg]);
      ok(`${version} ${task.name}: the reference passes ${REFERENCE_COUNT} times`, r.code === 0, r.out);
      const sol = join(dir, task.file);
      const ref = readFileSync(sol, 'utf8');
      copyFileSync(join(dir, 'starter.go.txt'), sol);
      r = run(go, tmp, ['vet', pkg]);
      ok(`${version} ${task.name}: the starter compiles and is vet clean`, r.code === 0, r.out);
      r = run(go, tmp, ['test', '-count=1', pkg]);
      ok(`${version} ${task.name}: the starter fails`, r.code !== 0 && /FAIL/.test(r.out), r.out);
      writeFileSync(sol, ref);
      for (const [name, pairs, what, runs = 1] of [...MUTANTS, ...CONTROLS.map(c => [...c, 1, true])].filter(m => m[0] === task.name)) {
        const control = CONTROLS.some(c => c[2] === what);
        mutate(sol, pairs, what);
        const vet = run(go, tmp, ['vet', pkg]);
        let caught = 0, out = '';
        for (let i = 0; i < runs && !caught; i++) {
          r = run(go, tmp, ['test', '-race', '-count=1', '-timeout=60s', pkg]);
          out = r.out;
          if (r.code !== 0 && /--- FAIL|WARNING: DATA RACE|panic:/.test(r.out)) caught = i + 1;
        }
        if (control) ok(`${version} ${task.name}: control — ${what}`, vet.code === 0 && !caught, vet.code === 0 ? out : vet.out);
        // A mutant that does not compile proves nothing about the tests.
        else ok(`${version} ${task.name}: caught — ${what}${runs > 1 && caught ? ` (run ${caught} of ${runs})` : ''}`, vet.code === 0 && caught > 0, vet.code === 0 ? out : vet.out);
        writeFileSync(sol, ref);
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }
  for (const v of VARIATIONS) {
    if (minor < 25) { results.push(`SKIP ${version} ${v.name}: the sync-track module is go 1.27`); continue; }
    const tmp = mkdtempSync(join(tmpdir(), 'v103b-'));
    try {
      cpSync(join(fixtures, 'sync-track', 'go.mod'), join(tmp, 'go.mod'));
      cpSync(join(fixtures, 'sync-track', v.name), join(tmp, v.name), { recursive: true });
      const pkg = `./${v.name}`;
      let r = run(go, tmp, ['vet', pkg]);
      ok(`${version} ${v.name}: go vet`, r.code === 0, r.out);
      r = run(go, tmp, ['test', '-race', '-count=10', pkg]);
      ok(`${version} ${v.name}: the fixed code passes 10 times`, r.code === 0, r.out);
      copyFileSync(join(tmp, v.name, 'wrong.go.txt'), join(tmp, v.name, v.file));
      r = run(go, tmp, ['vet', pkg]);
      ok(`${version} ${v.name}: wrong.go.txt compiles and is vet clean`, r.code === 0, r.out);
      r = run(go, tmp, ['test', '-count=1', `-timeout=${v.timeout}`, pkg]);
      ok(`${version} ${v.name}: wrong.go.txt fails the test as the step says`, r.code !== 0 && v.expect.test(r.out), r.out);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }
}
console.log(results.join('\n'));
const failed = results.filter(r => r.startsWith('FAIL')).length;
console.log(`${results.filter(r => r.startsWith('PASS')).length}/${results.length - results.filter(r => r.startsWith('SKIP')).length} passed`);
process.exit(failed ? 1 : 0);
