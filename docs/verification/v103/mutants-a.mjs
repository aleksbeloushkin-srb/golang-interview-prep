// v103: the tests of the sync katas С1–С4 (peak, registry, rwcache, lazyload) pass on the reference
// solution, fail on the starter and catch typical wrong solutions (mutants); the variations В1 and В2
// of the track pass on the fixed code and fail on the wrong code shown in the track (wrong.go.txt).
// Each mutant is applied to a copy in a temporary module; every test run uses -race. A mutant counts
// only if `go test` builds it: the runner runs go test, so go vet checks outside its default set
// (copylocks) do not stop a wrong solution there.
// Usage: GO_BINS=~/sdk/go1.24.7/bin/go,~/sdk/go1.27.3/bin/go node docs/verification/v103/mutants-a.mjs
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const practice = new URL('../fixtures/practice/', import.meta.url).pathname;
const variations = new URL('../fixtures/sync-track/', import.meta.url).pathname;
const bins = (process.env.GO_BINS || 'go').split(',').map(s => s.trim().replace(/^~(?=\/)/, homedir())).filter(Boolean);
const TASKS = ['peak', 'registry', 'rwcache', 'lazyload'];
// [directory, file with the fixed code]: wrong.go.txt replaces it and must fail the tests.
const VARIATIONS = [['v1', 'once.go'], ['v2', 'lockorder.go']];
// The reference must pass this many times in a row: the concurrent tests must not flake.
const REFERENCE_COUNT = Number(process.env.REFERENCE_COUNT || 50);

const CAS = '\tfor {\n\t\tcur := p.v.Load()\n\t\tif x <= cur || p.v.CompareAndSwap(cur, x) {\n\t\t\treturn\n\t\t}\n\t}';
const ADD = '\tr.mu.Lock()\n\tdefer r.mu.Unlock()\n\tif _, ok := r.names[name]; ok {\n\t\treturn fmt.Errorf("add %q: %w", name, ErrExists)\n\t}\n\tr.names[name] = id\n\treturn nil';
const LOAD = '\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n\tif l.loaded {\n\t\treturn l.cfg, nil\n\t}\n\tcfg, err := l.load()\n\tif err != nil {\n\t\treturn Config{}, err\n\t}\n\tl.cfg, l.loaded = cfg, true\n\treturn cfg, nil';

// [task, from, to, what it breaks, runs]: a mutant is caught if any of its runs fails. runs > 1 only for
// the nested read lock: the deadlock needs a writer to wait between the two RLock calls.
const MUTANTS = [
  ['peak', CAS, '\tif x > p.v.Load() {\n\t\tp.v.Store(x)\n\t}', 'Load, compare and Store instead of CAS'],
  ['peak', CAS, '\tcur := p.v.Load()\n\tif x > cur {\n\t\tp.v.CompareAndSwap(cur, x)\n\t}', 'one CAS attempt without a loop'],
  ['peak', 'if x <= cur ||', 'if x >= cur ||', 'the comparison turned around'],
  ['registry', ADD, '\tr.mu.Lock()\n\tif _, ok := r.names[name]; ok {\n\t\treturn fmt.Errorf("add %q: %w", name, ErrExists)\n\t}\n\tr.names[name] = id\n\tr.mu.Unlock()\n\treturn nil', 'no Unlock on the error path'],
  ['registry', 'func (r *Registry) Add(', 'func (r Registry) Add(', 'a value receiver: the mutex is copied'],
  ['registry', ADD, ADD.replace('\tr.mu.Lock()\n\tdefer r.mu.Unlock()\n', ''), 'Add without the lock'],
  ['registry', '\tr.mu.Lock()\n\tdefer r.mu.Unlock()\n\treturn len(r.names)', '\treturn len(r.names)', 'Len without the lock'],
  ['registry', '"add %q: %w"', '"add %q: %v"', 'the error does not wrap ErrExists'],
  ['registry', '\tif _, ok := r.names[name]; ok {\n\t\treturn fmt.Errorf("add %q: %w", name, ErrExists)\n\t}\n', '\t_ = fmt.Errorf\n', 'a repeated name overwrites the old ID'],
  ['rwcache', '\tif v, ok := c.get(k); ok {', '\tif v, ok := c.Get(k); ok {', 'GetOrDefault takes RLock again through Get', 3],
  ['rwcache', 'func (c *Cache) Set(k string, v int) {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()', 'func (c *Cache) Set(k string, v int) {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()', 'Set under RLock'],
  ['rwcache', 'func (c *Cache) Get(k string) (int, bool) {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\treturn c.get(k)', 'func (c *Cache) Get(k string) (int, bool) {\n\treturn c.get(k)', 'Get without the lock'],
  ['rwcache', '\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\treturn len(c.m)', '\treturn len(c.m)', 'Len without the lock'],
  ['rwcache', '\treturn d\n', '\treturn 0\n', 'GetOrDefault ignores the default'],
  ['lazyload', LOAD, LOAD.replace('\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n', ''), 'the check without the lock'],
  ['lazyload', '\tcfg, err := l.load()\n\tif err != nil {\n\t\treturn Config{}, err\n\t}\n\tl.cfg, l.loaded = cfg, true', '\tcfg, err := l.load()\n\tl.loaded = true\n\tif err != nil {\n\t\treturn Config{}, err\n\t}\n\tl.cfg = cfg', 'a failed load is remembered: no retry'],
  ['lazyload', LOAD, '\tl.mu.Lock()\n\tif l.loaded {\n\t\tcfg := l.cfg\n\t\tl.mu.Unlock()\n\t\treturn cfg, nil\n\t}\n\tl.mu.Unlock()\n\tcfg, err := l.load()\n\tif err != nil {\n\t\treturn Config{}, err\n\t}\n\tl.mu.Lock()\n\tl.cfg, l.loaded = cfg, true\n\tl.mu.Unlock()\n\treturn cfg, nil', 'the load runs outside the lock: several loads']
];

const run = (go, dir, args) => {
  const r = spawnSync(go, args, { cwd: dir, encoding: 'utf8', env: { ...process.env, GOTOOLCHAIN: 'local', GOFLAGS: '' }, timeout: 300_000 });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const failed = out => /--- FAIL|WARNING: DATA RACE|fatal error|panic:/.test(out);
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${extra.slice(-400)}`}`);

for (const go of bins) {
  const version = run(go, practice, ['version']).out.trim().split(' ')[2];
  const minor = Number(/^go1\.(\d+)/.exec(version)?.[1] || 0);
  const tmp = mkdtempSync(join(tmpdir(), 'v103a-'));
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
      // go test with no tests run: the mutant builds and passes the vet checks go test applies.
      const build = run(go, tmp, ['test', '-count=1', '-run', '^$', `./${task}`]);
      let caught = 0;
      let out = '';
      for (let i = 0; i < runs && !caught && build.code === 0; i++) {
        const r = run(go, tmp, ['test', '-race', '-count=1', '-timeout=60s', `./${task}`]);
        out = r.out;
        if (r.code !== 0 && failed(r.out)) caught = i + 1;
      }
      ok(`${version} ${task}: caught — ${what}${runs > 1 && caught ? ` (run ${caught} of ${runs})` : ''}`, build.code === 0 && caught > 0, build.code === 0 ? out : build.out);
      writeFileSync(path, ref);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  // Variations: a module with go 1.27 — only toolchains that can build it.
  if (minor < 27) continue;
  const vtmp = mkdtempSync(join(tmpdir(), 'v103v-'));
  try {
    cpSync(variations, vtmp, { recursive: true });
    for (const [dir, file] of VARIATIONS) {
      const pkg = `./${dir}`;
      let r = run(go, vtmp, ['vet', pkg]);
      ok(`${version} ${dir}: vet clean`, r.code === 0, r.out);
      r = run(go, vtmp, ['test', '-race', `-count=${REFERENCE_COUNT}`, pkg]);
      ok(`${version} ${dir}: fixed code passes ${REFERENCE_COUNT} times`, r.code === 0, r.out);
      const path = join(vtmp, dir, file);
      const fixed = readFileSync(path, 'utf8');
      copyFileSync(join(vtmp, dir, 'wrong.go.txt'), path);
      r = run(go, vtmp, ['test', '-count=1', '-run', '^$', pkg]);
      ok(`${version} ${dir}: wrong code builds`, r.code === 0, r.out);
      r = run(go, vtmp, ['test', '-race', '-count=1', '-timeout=60s', pkg]);
      ok(`${version} ${dir}: wrong code fails the test`, r.code !== 0 && failed(r.out), r.out);
      writeFileSync(path, fixed);
    }
  } finally {
    rmSync(vtmp, { recursive: true, force: true });
  }
}
console.log(results.join('\n'));
const failedCount = results.filter(r => r.startsWith('FAIL')).length;
console.log(`${results.length - failedCount}/${results.length} passed`);
process.exit(failedCount ? 1 : 0);
