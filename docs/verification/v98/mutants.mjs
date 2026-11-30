// v98: the tests of W1-4 paysort, W1-5 moneyjson, W2-4 paybatch and W3-4 overflow pass on the reference solution,
// fail on the starter and catch typical wrong solutions (mutants). Each mutant is applied to a copy in a temporary module.
// Usage: GO_BINS=~/sdk/go1.24.7/bin/go,~/sdk/go1.27.3/bin/go node docs/verification/v98/mutants.mjs
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const practice = new URL('../fixtures/practice/', import.meta.url).pathname;
const bins = (process.env.GO_BINS || 'go').split(',').map(s => s.trim()).filter(Boolean);
const TASKS = ['paysort', 'moneyjson', 'paybatch', 'overflow'];
// moneyjson is its own module with go 1.27: its tests import encoding/json/v2, which Go 1.24 does not have.
const NEEDS_127 = new Set(['moneyjson']);
const minor = version => Number((/^go1\.(\d+)/.exec(version) || [])[1] || 0);
// A task with its own go.mod runs from its directory; the others from the shared module root.
const where = (tmp, task) => existsSync(join(tmp, task, 'go.mod')) ? [join(tmp, task), '.'] : [tmp, `./${task}`];

// [task, file, from, to, what it breaks]
const MUTANTS = [
  ['paysort', 'paysort.go', 'sort.Stable(ByAmount(ps))', 'sort.Sort(ByAmount(ps))', 'sort.Sort: equal payments lose their order'],
  ['paysort', 'paysort.go', '\tif a.Currency != b.Currency {\n\t\treturn a.Currency < b.Currency\n\t}\n\treturn a.Minor < b.Minor', '\treturn a.Minor < b.Minor', 'Less ignores the currency'],
  ['paysort', 'paysort.go', 'return a.Minor < b.Minor', 'return a.Minor > b.Minor', 'Less sorts amounts descending'],
  ['paysort', 'paysort.go', 'return a.Minor < b.Minor', 'return a.Minor <= b.Minor', 'Less is not strict: <='],
  ['paysort', 'paysort.go', 'return 0, fmt.Errorf("compare %s with %s: %w", m.Currency, o.Currency, ErrCurrencyMismatch)', 'return 0, ErrCurrencyMismatch', 'Cmp: no context in the error'],
  ['paysort', 'paysort.go', '\tif m.Currency != o.Currency {\n\t\treturn 0, fmt.Errorf("compare %s with %s: %w", m.Currency, o.Currency, ErrCurrencyMismatch)\n\t}\n', '\t_ = fmt.Sprint()\n', 'Cmp compares amounts of different currencies'],
  ['paysort', 'paysort.go', 'case m.Minor > o.Minor:\n\t\treturn 1, nil', 'case m.Minor > o.Minor:\n\t\treturn 0, nil', 'Cmp: greater reported as equal'],
  ['moneyjson', 'moneyjson.go', 'func (m Money) MarshalJSON()', 'func (m *Money) MarshalJSON()', 'MarshalJSON on a pointer: not called for a Money passed by value'],
  ['moneyjson', 'moneyjson.go', 'func (m *Money) UnmarshalJSON(b []byte) error {', 'func (m Money) UnmarshalJSON(b []byte) error {', 'UnmarshalJSON on a value: changes a copy'],
  ['moneyjson', 'moneyjson.go', '\tif w.Minor == nil {\n\t\treturn fmt.Errorf("money %s: minor is missing: %w", b, ErrBadMoney)\n\t}\n', '\tif w.Minor == nil {\n\t\tw.Minor = new(int64)\n\t}\n', 'a missing minor becomes 0'],
  ['moneyjson', 'moneyjson.go', '\tif !isCode(w.Currency) {\n\t\treturn fmt.Errorf("money %s: currency %q is not three capital letters: %w", b, w.Currency, ErrBadMoney)\n\t}\n', '', 'currency not checked'],
  ['moneyjson', 'moneyjson.go', 'return fmt.Errorf("money %s: %w: %v", b, ErrBadMoney, err)', 'return err', 'a JSON error is not wrapped in ErrBadMoney'],
  ['moneyjson', 'moneyjson.go', '\tvar w wire\n\tif err := json.Unmarshal(b, &w); err != nil {', '\tvar w wire\n\tw.Minor = &m.Minor\n\tif err := json.Unmarshal(b, &w); err != nil {', 'decodes into the caller value before validation: a failed decode changes it'],
  ['moneyjson', 'moneyjson.go', 'Minor    *int64 `json:"minor"`', 'Minor    *int64 `json:"Minor"`', 'wrong JSON name of the amount'],
  ['paybatch', 'paybatch.go', 'return errors.Join(errs...)', 'if len(errs) > 0 {\n\t\treturn errs[0]\n\t}\n\treturn nil', 'fail fast: only the first problem'],
  ['paybatch', 'paybatch.go', 'errs = append(errs, fmt.Errorf("payment %s: amount %d: %w", name, p.Amount.Minor, ErrNonPositive))', 'errs = append(errs, fmt.Errorf("payment %s: amount %d: %v", name, p.Amount.Minor, ErrNonPositive))', '%v instead of %w'],
  ['paybatch', 'paybatch.go', '\t\tseen[p.ID] = true\n', '', 'duplicates never found'],
  ['paybatch', 'paybatch.go', 'if p.Amount.Minor <= 0 {', 'if p.Amount.Minor < 0 {', 'a zero amount accepted'],
  ['paybatch', 'paybatch.go', '\t\t} else if seen[p.ID] {', '\t\t} else if seen[p.ID] {\n\t\t\tcontinue', 'a duplicate skips the other checks of the payment'],
  ['paybatch', 'paybatch.go', 'return errors.Join(errs...)', 'var joined *joinedErr\n\tif len(errs) > 0 {\n\t\tjoined = &joinedErr{errors.Join(errs...)}\n\t}\n\treturn joined', 'typed nil: a valid batch returns a non-nil error'],
  ['overflow', 'overflow.go', 'if (b > 0 && a > math.MaxInt64-b) || (b < 0 && a < -math.MaxInt64-b) {', 'if b > 0 && a > math.MaxInt64-b {', 'Add: negative overflow missed'],
  ['overflow', 'overflow.go', 'if (b > 0 && a > math.MaxInt64-b) || (b < 0 && a < -math.MaxInt64-b) {', 'if (b > 0 && a > math.MaxInt64-b) || (b < 0 && a < math.MinInt64-b) {', 'Add: math.MinInt64 accepted'],
  ['overflow', 'overflow.go', '\tif (b > 0 && a > math.MaxInt64-b) || (b < 0 && a < -math.MaxInt64-b) {\n\t\treturn Money{}, fmt.Errorf("add %d to %d: %w", b, a, ErrOverflow)\n\t}\n\treturn Money{Minor: a + b, Currency: m.Currency}, nil', '\ts := a + b\n\tif (a > 0 && b > 0 && s < 0) || (a < 0 && b < 0 && s >= 0) {\n\t\treturn Money{}, fmt.Errorf("add %d to %d: %w", b, a, ErrOverflow)\n\t}\n\treturn Money{Minor: s, Currency: m.Currency}, nil', 'Add: sign check after the addition lets math.MinInt64 through'],
  ['overflow', 'overflow.go', '\thi, lo := bits.Mul64(magnitude(m.Minor), magnitude(k))\n\tif hi != 0 || lo > math.MaxInt64 {\n\t\treturn Money{}, fmt.Errorf("multiply %d by %d: %w", m.Minor, k, ErrOverflow)\n\t}\n\tr := int64(lo)\n\tif (m.Minor < 0) != (k < 0) {\n\t\tr = -r\n\t}', '\t_, _ = bits.Mul64(0, 0)\n\tr := m.Minor * k\n\tif m.Minor != 0 && k != 0 && (r < 0) != ((m.Minor < 0) != (k < 0)) {\n\t\treturn Money{}, fmt.Errorf("multiply %d by %d: %w", m.Minor, k, ErrOverflow)\n\t}', 'Mul: sign check misses a product that wraps to 0 or a positive number'],
  ['overflow', 'overflow.go', '\thi, lo := bits.Mul64(magnitude(m.Minor), magnitude(k))\n\tif hi != 0 || lo > math.MaxInt64 {\n\t\treturn Money{}, fmt.Errorf("multiply %d by %d: %w", m.Minor, k, ErrOverflow)\n\t}\n\tr := int64(lo)\n\tif (m.Minor < 0) != (k < 0) {\n\t\tr = -r\n\t}', '\t_, _ = bits.Mul64(0, 0)\n\tr := m.Minor * k\n\tif m.Minor != 0 && r/m.Minor != k {\n\t\treturn Money{}, fmt.Errorf("multiply %d by %d: %w", m.Minor, k, ErrOverflow)\n\t}', 'Mul: division check lets math.MinInt64 through'],
  ['overflow', 'overflow.go', 'return Money{Minor: r, Currency: m.Currency}, nil', 'return Money{Minor: r}, nil', 'Mul: currency lost'],
  ['overflow', 'overflow.go', 'return Money{}, fmt.Errorf("multiply %d by %d: %w", m.Minor, k, ErrOverflow)', 'return Money{Minor: int64(lo), Currency: m.Currency}, fmt.Errorf("multiply %d by %d: %w", m.Minor, k, ErrOverflow)', 'Mul: garbage result together with the error'],
  ['overflow', 'overflow.go', 'return Money{}, fmt.Errorf("multiply %d by %d: %w", m.Minor, k, ErrOverflow)', 'return Money{}, ErrOverflow', 'Mul: no context in the error'],
  ['overflow', 'overflow.go', 'return Money{}, fmt.Errorf("add %s to %s: %w", o.Currency, m.Currency, ErrCurrencyMismatch)', 'return m, fmt.Errorf("add %s to %s: %w", o.Currency, m.Currency, ErrCurrencyMismatch)', 'Add: the left operand returned together with the currency error'],
  ['paybatch', 'paybatch.go', 'name = fmt.Sprintf("#%d", i)', 'name = fmt.Sprintf("#%d", i+1)', 'payment without an ID numbered from one'],
  ['moneyjson', 'moneyjson.go', '\tvar w wire\n\tif err := json.Unmarshal(b, &w); err != nil {', '\tif string(b) == "null" {\n\t\treturn nil\n\t}\n\tvar w wire\n\tif err := json.Unmarshal(b, &w); err != nil {', 'null silently accepted'],
];

// The typed-nil mutant needs a type to point to.
const EXTRA = { paybatch: 'type joinedErr struct{ err error }\n\nfunc (e *joinedErr) Error() string   { return e.err.Error() }\nfunc (e *joinedErr) Unwrap() []error { return e.err.(interface{ Unwrap() []error }).Unwrap() }\n' };

const run = (go, dir, args) => {
  const r = spawnSync(go, args, { cwd: dir, encoding: 'utf8', env: { ...process.env, GOTOOLCHAIN: 'local', GOFLAGS: '' }, timeout: 120_000 });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
};
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'} ${name}${cond ? '' : ` — ${extra.slice(-400)}`}`);

for (const go of bins) {
  const version = run(go, practice, ['version']).out.trim().split(' ')[2];
  const tmp = mkdtempSync(join(tmpdir(), 'v98m-'));
  try {
    writeFileSync(join(tmp, 'go.mod'), 'module example.com/m\n\ngo 1.24\n');
    for (const task of TASKS) {
      if (NEEDS_127.has(task) && minor(version) < 27) { results.push(`SKIP ${version} ${task}: needs Go 1.27`); continue; }
      cpSync(join(practice, task), join(tmp, task), { recursive: true });
      const [dir, pkg] = where(tmp, task);
      let r = run(go, dir, ['vet', pkg]);
      ok(`${version} ${task}: vet clean`, r.code === 0, r.out);
      r = run(go, dir, ['test', '-race', '-count=1', pkg]);
      ok(`${version} ${task}: reference passes`, r.code === 0, r.out);
      const sol = join(tmp, task, `${task}.go`);
      const ref = readFileSync(sol, 'utf8');
      copyFileSync(join(tmp, task, 'starter.go.txt'), sol);
      r = run(go, dir, ['test', '-count=1', pkg]);
      ok(`${version} ${task}: starter fails`, r.code !== 0 && /FAIL/.test(r.out), r.out);
      writeFileSync(sol, ref);
      rmSync(join(tmp, task, 'starter.go.txt'));
    }
    for (const [task, file, from, to, what] of MUTANTS) {
      if (NEEDS_127.has(task) && minor(version) < 27) continue;
      const [dir, pkg] = where(tmp, task);
      const path = join(tmp, task, file);
      const ref = readFileSync(path, 'utf8');
      if (ref.split(from).length !== 2) throw Error(`${task} mutant «${what}»: pattern not found exactly once`);
      writeFileSync(path, ref.replace(from, () => to) + (to.includes('joinedErr') ? `\n${EXTRA[task]}` : ''));
      const r = run(go, dir, ['test', '-count=1', '-timeout=60s', pkg]);
      ok(`${version} ${task}: caught — ${what}`, r.code !== 0 && /FAIL/.test(r.out), r.out);
      writeFileSync(path, ref);
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
console.log(results.join('\n'));
const failed = results.filter(r => r.startsWith('FAIL')).length;
const counted = results.filter(r => !r.startsWith('SKIP')).length;
console.log(`${counted - failed}/${counted} passed`);
process.exit(failed ? 1 : 0);
