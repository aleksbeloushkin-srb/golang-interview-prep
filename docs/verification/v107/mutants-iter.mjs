// v107: the tests of W4-5 (iterseq) and W4-6 (mergeseq) pass on the reference solution, fail on the starter
// and catch typical wrong iterators (mutants): the result of yield ignored, eager reading of the source,
// one value too many, state of a run outside the returned function (for each iterator), iter.Pull without stop. Each mutant is
// applied to a copy in a temporary go 1.24 module; every run uses -race. A mutant counts only if it builds.
// Usage: GO_BINS=~/sdk/go1.24.7/bin/go,~/sdk/go1.27.3/bin/go node docs/verification/v107/mutants-iter.mjs
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const fixtures = new URL('../fixtures/practice/', import.meta.url).pathname;
const bins = (process.env.GO_BINS || 'go').split(',').map(s => s.trim().replace(/^~(?=\/)/, homedir())).filter(Boolean);
const TASKS = ['iterseq', 'mergeseq'];
// The reference must pass this many times in a row: the tests must not flake.
const REFERENCE_COUNT = Number(process.env.REFERENCE_COUNT || 50);

const ALL_KEYS = 'func (s *Set[T]) All() iter.Seq[T] {\n\treturn maps.Keys(s.m)\n}';
const allByHand = body => `func (s *Set[T]) All() iter.Seq[T] {\n\treturn func(yield func(T) bool) {\n\t\tfor v := range s.m {\n\t\t\t${body}\n\t\t}\n\t}\n}`;
const TAKE_LOOP = '\t\tfor v := range seq {\n\t\t\tif !yield(v) {\n\t\t\t\treturn\n\t\t\t}\n\t\t\ttaken++\n\t\t\tif taken == n {\n\t\t\t\treturn\n\t\t\t}\n\t\t}';
const LINE_YIELD = '\t\t\tif !yield(n, strings.TrimSuffix(line, "\\n")) {\n\t\t\t\treturn\n\t\t\t}';

// [task, [[from, to], ...], what it breaks]
const MUTANTS = [
  ['iterseq', [[ALL_KEYS, allByHand('yield(v)')]], 'All: the result of yield ignored'],
  ['iterseq', [[ALL_KEYS, allByHand('yield(v)\n\t\t\treturn')]], 'All: only one value'],
  ['iterseq', [[ALL_KEYS, 'func (s *Set[T]) All() iter.Seq[T] {\n\tch := make(chan T, len(s.m))\n\tfor v := range s.m {\n\t\tch <- v\n\t}\n\tclose(ch)\n\treturn func(yield func(T) bool) {\n\t\tfor v := range ch {\n\t\t\tif !yield(v) {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}\n}']], 'All: a channel filled once, single-use'],
  ['iterseq', [['\t\t\tif keep(v) && !yield(v) {\n\t\t\t\treturn\n\t\t\t}', '\t\t\tif keep(v) {\n\t\t\t\tyield(v)\n\t\t\t}']], 'Filter: the result of yield ignored'],
  ['iterseq', [['\t\tfor v := range seq {\n\t\t\tif keep(v) && !yield(v) {', '\t\tfor _, v := range slices.Collect(seq) {\n\t\t\tif keep(v) && !yield(v) {']], 'Filter: eager, collects the source first'],
  ['iterseq', [['if keep(v) && !yield(v)', 'if !keep(v) && !yield(v)']], 'Filter: keeps the wrong values'],
  ['iterseq', [['\treturn func(yield func(V) bool) {\n\t\tfor v := range seq {\n\t\t\tif keep(v) && !yield(v) {', '\tnext, stop := iter.Pull(seq)\n\treturn func(yield func(V) bool) {\n\t\tdefer stop()\n\t\tfor v, ok := next(); ok; v, ok = next() {\n\t\t\tif keep(v) && !yield(v) {']], 'Filter: iter.Pull outside the returned function, single-use'],
  ['iterseq', [[TAKE_LOOP, '\t\tfor v := range seq {\n\t\t\tif taken == n {\n\t\t\t\treturn\n\t\t\t}\n\t\t\tif !yield(v) {\n\t\t\t\treturn\n\t\t\t}\n\t\t\ttaken++\n\t\t}']], 'Take: checks the count before yield and asks for one value too many'],
  ['iterseq', [['\t\tif n <= 0 {\n\t\t\treturn\n\t\t}\n', '']], 'Take: no guard for n <= 0'],
  ['iterseq', [['\treturn func(yield func(V) bool) {\n\t\tif n <= 0 {\n\t\t\treturn\n\t\t}\n\t\ttaken := 0\n', '\ttaken := 0\n\treturn func(yield func(V) bool) {\n\t\tif n <= 0 || taken >= n {\n\t\t\treturn\n\t\t}\n']], 'Take: the counter outside the returned function, single-use'],
  ['iterseq', [['\t\t\tif !yield(v) {\n\t\t\t\treturn\n\t\t\t}\n\t\t\ttaken++', '\t\t\tyield(v)\n\t\t\ttaken++']], 'Take: the result of yield ignored'],
  ['iterseq', [[`\t\t\tn++\n${LINE_YIELD}\n`, `${LINE_YIELD}\n\t\t\tn++\n`]], 'NumberedLines: numbered from 0'],
  ['iterseq', [['strings.TrimSuffix(line, "\\n")', 'line']], 'NumberedLines: keeps the newline'],
  ['iterseq', [['for line := range strings.Lines(text) {', 'for _, line := range strings.Split(text, "\\n") {']], 'NumberedLines: strings.Split instead of strings.Lines'],
  ['iterseq', [['\treturn func(yield func(int, string) bool) {\n\t\tn := 0\n\t\tfor line := range strings.Lines(text) {', '\tlines := strings.Lines(text)\n\treturn func(yield func(int, string) bool) {\n\t\tn := 0\n\t\tfor line := range lines {']], 'NumberedLines: strings.Lines outside the returned function, single-use'],
  ['iterseq', [[LINE_YIELD, '\t\t\tyield(n, strings.TrimSuffix(line, "\\n"))']], 'NumberedLines: the result of yield ignored'],
  ['mergeseq', [['\t\tnextA, stopA := iter.Pull(a)\n\t\tdefer stopA()\n', '\t\tnextA, _ := iter.Pull(a)\n']], 'no deferred stop for a'],
  ['mergeseq', [['\t\tnextB, stopB := iter.Pull(b)\n\t\tdefer stopB()\n', '\t\tnextB, _ := iter.Pull(b)\n']], 'no deferred stop for b'],
  ['mergeseq', [['\t\t\t\tif !yield(vb) {\n\t\t\t\t\treturn\n\t\t\t\t}\n', '\t\t\t\tyield(vb)\n']], 'the result of yield ignored for b'],
  ['mergeseq', [['\t\tdefer stopA()\n', ''], ['\t\tdefer stopB()\n', ''], ['\t\t\t\tvb, okB = nextB()\n\t\t\t}\n\t\t}\n', '\t\t\t\tvb, okB = nextB()\n\t\t\t}\n\t\t}\n\t\tstopA()\n\t\tstopB()\n']], 'stop only after the loop'],
  ['mergeseq', [['\t\t\t\tif !yield(va) {\n\t\t\t\t\treturn\n\t\t\t\t}\n', '\t\t\t\tyield(va)\n']], 'the result of yield ignored for a'],
  ['mergeseq', [['for okA || okB {', 'for okA && okB {']], 'the tail of the longer sequence lost'],
  ['mergeseq', [['\treturn func(yield func(V) bool) {\n\t\tnextA, stopA := iter.Pull(a)\n\t\tdefer stopA()\n\t\tnextB, stopB := iter.Pull(b)\n', '\tnextA, stopA := iter.Pull(a)\n\tnextB, stopB := iter.Pull(b)\n\treturn func(yield func(V) bool) {\n\t\tdefer stopA()\n']], 'Pull outside the returned function, single-use'],
  ['mergeseq', [['va <= vb', 'va >= vb']], 'descending comparison']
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
// A mutant may start or stop using a package; keep the import list compilable.
const fixImports = src => {
  if (src.includes('slices.') && !src.includes('"slices"')) src = src.replace('\t"maps"\n', '\t"maps"\n\t"slices"\n');
  if (!src.includes('maps.')) src = src.replace('\t"maps"\n', '');
  return src;
};

for (const go of bins) {
  const version = run(go, fixtures, ['version']).out.trim().split(' ')[2];
  const tmp = mkdtempSync(join(tmpdir(), 'v107-'));
  try {
    writeFileSync(join(tmp, 'go.mod'), 'module example.com/go-prep/practice\n\ngo 1.24\n');
    for (const task of TASKS) {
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
      r = run(go, tmp, ['test', '-race', '-count=1', '-timeout=60s', pkg]);
      ok(`${version} ${task}: starter fails`, r.code !== 0 && failed(r.out), r.out);
      writeFileSync(sol, ref);
      rmSync(join(tmp, task, 'starter.go.txt'));
    }
    for (const [task, edits, what] of MUTANTS) {
      const path = join(tmp, task, `${task}.go`);
      const ref = readFileSync(path, 'utf8');
      let src = ref;
      edits.forEach(([from, to], i) => { src = replaceOnce(src, from, to, `${task} mutant «${what}» (part ${i + 1})`); });
      writeFileSync(path, fixImports(src));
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
console.log(`${results.length - failedCount}/${results.length} passed`);
process.exit(failedCount ? 1 : 0);
