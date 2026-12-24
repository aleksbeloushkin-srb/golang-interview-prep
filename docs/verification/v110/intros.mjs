// v110: the answers of week 1 start with the answer itself (docs/ANSWER_STYLE_RU.md, «Порядок», step 1), like week 4 in v108.
// Every file is read from the base commit, so a rerun gives the same output; data/audio.js is not written here.
//   node docs/verification/v110/intros.mjs [--dry-run] [--force]
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadContent, loadPlan, loadPractice } from '../../../scripts/check-content.mjs';

export const BASE = '6f0627c';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const showBase = file => execFileSync('git', ['show', `${BASE}:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });
const read = file => readFileSync(root + file, 'utf8');
const dry = process.argv.includes('--dry-run');
const force = process.argv.includes('--force');
const J = JSON.stringify;

function once(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw Error(`${where}: expected exactly one «${from.slice(0, 80)}», found ${n}`);
  return text.replace(from, () => to);
}

// [key, new text]; the old text is the one the base commit has under this key.
export const TEXTS = [
  ["card:c33:short",
    "In an interface, a nil might not really be nil. An interface value is two words, a type word and a data word, and it is nil only when both are nil. If it holds a typed nil, the type word is set, so the interface itself is not nil. For example, if a function returns a nil *MyError as error, the caller sees err != nil, and success looks like a failure. So return a literal nil when there is no error, not a typed nil pointer."],
  ["card:c33:shortRU",
    "В интерфейсе nil может оказаться на самом деле не nil. Значение интерфейса — два слова, слово типа и слово данных, и оно равно nil, только когда nil оба. Если в нём лежит типизированный nil, слово типа заполнено, и сам интерфейс не равен nil. Например, если функция возвращает nil *MyError как error, вызывающий видит err != nil, и успех выглядит как сбой. Поэтому, когда ошибки нет, возвращай литерал nil, а не типизированный nil-указатель."],
  ["plan:w1-mon-1",
    "This part of the Tour comes down to two things: how to declare a variable, and when deferred calls run. var x T declares a variable with its zero value and also works at package level. x := expr is a short declaration inside a function: it infers the type and must declare at least one new variable on the left. Deferred calls run when the surrounding function returns, last in, first out, and their arguments are evaluated when the defer statement runs."],
  ["plan:w1-wed-1",
    "Two tools here work through interfaces: a type switch looks at the type inside an interface, and Stringer controls how a value is printed. A type switch, switch v := x.(type), runs the first case whose type matches. In a case that lists exactly one type, v already has that type; otherwise v keeps the type of x. Stringer is the fmt interface with one method, String() string; fmt uses it for %v and %s."],
  ["plan:w1-wed-2",
    "There are two interface traps here. The first is a typed nil: returning a nil *MyErr as error gives the caller a non-nil error, because an interface value holds a dynamic type and a value and is nil only when both are nil. The second is method sets: Service's method set has only its value-receiver methods; *Service's has both. So if Notify has a pointer receiver, *Service implements the interface and Service does not. Calling v.Notify() on a Service variable is only shorthand for (&v).Notify(); an element of map[K]Service or a function result of type Service cannot be called that way, while an element of map[K]*Service or a result of type *Service can."],
  ["plan:w1-sat-1",
    "A Service value does not implement the interface, because its method set does not include methods with a pointer receiver. So if Notify has a pointer receiver, var _ Notifier = Service{} fails to compile, while &Service{} works. The rule comes from the spec. The usual motivation: an interface stores a copy, and that copy is not addressable, so a pointer method would have nothing to point to and could not modify the caller's value."],
  ["plan:w1-sat-10",
    "This self-check has four parts: zero values, pointer receivers, method sets and typed nil. The zero value is 0 for int, \"\" for string, and nil for *T, []T, map[K]V, chan T and error. I use a pointer receiver when the method changes the receiver, or when the struct is large or must not be copied, for example because it holds a sync.Mutex; then I keep all methods of the type on pointers. If Notify has a pointer receiver, the method set of Service does not include it, so var _ Notifier = Service{} fails to compile, while &Service{} works. A nil *MyErr returned as error is not nil, because the interface stores the type *MyErr; it is nil only when both type and value are nil."],
  ["practice:p-account:talk",
    "The task is an account with deposits and withdrawals, where the caller can tell insufficient funds from any other error. Deposit and Withdraw change the account, so they have pointer receivers; with value receivers they would change a copy. Insufficient funds is a sentinel error, because callers only need to branch on that condition. I wrap it with %w and add the amount and the account, so the message is useful and errors.Is still finds the cause. Transfer wraps once more, and a test checks that errors.Is works through both levels and that a failed operation leaves the balances unchanged."],
  ["practice:p-paysort:talk",
    "The task is to compare two amounts of money and to sort a batch of payments. Cmp returns minus one, zero or one, like strings.Compare, but amounts in different currencies are not comparable, so it returns an error that wraps ErrCurrencyMismatch instead of a misleading answer. ByAmount is a named slice type that implements sort.Interface: Len, Less and Swap. Less orders by currency code and then by amount, because Less cannot return an error. Value receivers are enough: a copy of a slice shares the backing array, so Swap changes the caller's elements. I sort with sort.Stable, because equal payments must keep their input order."],
  ["practice:p-moneyjson:talk",
    "The task is to give Money its own JSON form, with MarshalJSON and UnmarshalJSON. MarshalJSON has a value receiver, so it is in the method set of both Money and *Money, and json.Marshal uses it even for a value that is not addressable. UnmarshalJSON has a pointer receiver, because it must change the caller's value; with a value receiver it would fill a copy. I decode into a helper struct whose minor field is a pointer, so a missing field stays nil and differs from an explicit zero. I check the currency and assign to the receiver only after every check, so a failed decode leaves the value unchanged, and the error wraps ErrBadMoney. The tests run through both encoding/json and encoding/json/v2."],
  ["talk:money-sort:approach",
    "There are two parts: Cmp compares two amounts, and ByAmount sorts the payments. Cmp checks the currencies first and returns an error that wraps ErrCurrencyMismatch for different ones, then compares minor units. ByAmount implements sort.Interface: Less orders by currency code and then by amount, because Less cannot report an error. Sort calls sort.Stable, so equal payments keep their order."],
  ["talk:money-json:approach",
    "I give Money its own MarshalJSON and UnmarshalJSON, and the main choice is the receiver of each one. MarshalJSON has a value receiver, so it is in the method set of both Money and *Money and works for values that are not addressable. UnmarshalJSON has a pointer receiver because it changes the caller's value. I decode into a helper struct with a *int64 field to tell a missing amount from zero, validate, and assign to the receiver only at the end. The same methods serve both encoding/json and encoding/json/v2."]
];
// Other strings next to the texts: [file, from, to, where].
export const EDITS = [
  // c33: the anchors follow the order of the answer.
  ['data/cards.js', `      "return a nil *MyError as error → err != nil",
      "interface = type word + data word",
      "nil only if both are nil",
`, `      "interface = type word + data word",
      "nil only if both are nil",
      "return a nil *MyError as error → err != nil",
`, 'c33 anchors']
];
// Speech fixes that change with the text: [key, old line, new line], as they stand in scripts/gen-audio.mjs.
export const SPEECH = [
  ['plan:w1-wed-1', `['switch v colon-equals x., type, runs', 'switch v colon-equals x dot type runs']`,
    `['A type switch, switch v colon-equals x., type, runs', 'A type switch, written switch v colon-equals x dot type, runs']`],
  ['plan:w1-wed-1', `['the F-M-T interface with String string', 'the F-M-T interface with a String method that returns a string']`,
    `['the F-M-T interface with one method, String string; F-M-T uses', 'the F-M-T interface with one method, String, which returns a string; F-M-T uses']`]
];
// New speech fixes: [key, [[from, to], …]]: signs the synthesizer skips or spells out («n · k», «log²», «encoding/json/v2»).
export const SPEECH_NEW = [
  ['practice:p-moneyjson:talk', [['both encoding/json and encoding/json/v2.', 'both encoding JSON and encoding JSON version two.']]],
  ['talk:money-json:approach', [['both encoding/json and encoding/json/v2.', 'both encoding JSON and encoding JSON version two.']]],
  ['talk:money-json:complexity', [['O of size of the Jason time and memory.', 'O of the size of the JSON, in time and in memory.']]],
  ['talk:money-json:edge', [['In v2 a repeated name', 'In version two a repeated name']]],
  ['talk:money-json:followUp', [
    ['so encoding/json does not call it.', 'so encoding JSON does not call it.'],
    ['The newer encoding/json/v2 calls such a method anyway; encoding/json keeps', 'The newer encoding JSON version two calls such a method anyway; encoding JSON keeps']]],
  ['talk:money-sort:complexity', [['O of n log² n calls to Swap', 'O of n log squared n calls to Swap']]],
  ['talk:lc49:approach', [['In Go a [26]int array is comparable', 'In Go an array of twenty-six ints is comparable']]],
  ['talk:lc49:complexity', [['O of n · k time, where', 'O of n times k time, where'], ['and O of n · k space', 'and O of n times k space']]],
  ['talk:lc49:followUp', [['A [26]int key no longer works', 'An array of twenty-six ints no longer works as the key']]],
  ['quiz:q28', [
    ['the call is shorthand for address of s dot Notify.', 'the call is shorthand for taking the address of s, then calling Notify.'],
    ['so you cannot call a pointer method on m[a].', 'so you cannot call a pointer method on the map element m of a.']]]
];

const base = { data: loadContent(showBase), plan: loadPlan(showBase), practice: loadPractice(showBase) };
function locate(key) {
  const [kind, id, part] = key.split(':');
  if (kind === 'card') return ['data/cards.js', base.data.cards.find(c => c.id === id)[part === 'short' ? 'shortEN' : part]];
  if (kind === 'plan') return ['data/plan.js', base.plan.modelAnswers[id].en];
  if (kind === 'talk') return ['data/plan.js', base.plan.talks[id][part]];
  return ['data/practice.js', base.practice.find(t => t.id === id).talkEN];
}

const outputs = new Map();
const get = file => outputs.get(file) ?? showBase(file);
for (const [key, to] of TEXTS) {
  const [file, from] = locate(key);
  outputs.set(file, once(get(file), J(from), J(to), key));
}
for (const [file, from, to, where] of EDITS) outputs.set(file, once(get(file), from, to, where));
{
  const t = showBase('index.html');
  if (t.split('?v=109').length !== 23) throw Error('index.html: expected 22 ?v=109');
  outputs.set('index.html', t.replaceAll('?v=109', '?v=110'));
}
{
  const file = 'scripts/gen-audio.mjs';
  const pair = ([from, to]) => `    [${J(from)}, ${J(to)}]`;
  let t = showBase(file);
  for (const [key, from, to] of SPEECH) {
    const start = t.indexOf(`  '${key}': [\n`), end = t.indexOf('\n  ],', start);
    if (start < 0) throw Error(`speech ${key}: no fixes to change`);
    t = t.slice(0, start) + once(t.slice(start, end), from, to, `speech ${key}`) + t.slice(end);
  }
  for (const [key, pairs] of SPEECH_NEW) {
    if (t.includes(`  '${key}': [`)) throw Error(`speech ${key}: already has fixes, change them in SPEECH`);
    t = once(t, 'const SPEECH_FIXES = {\n', `const SPEECH_FIXES = {\n  '${key}': [\n${pairs.map(pair).join(',\n')}\n  ],\n`, `speech ${key}`);
  }
  outputs.set(file, t);
}

const changed = [...outputs].filter(([file, text]) => { const now = read(file); return now !== text && now !== showBase(file); }).map(([file]) => file);
if (changed.length && !force && !dry) throw Error(`intros would overwrite edits in ${changed.join(', ')}; check them and rerun with --force`);
for (const [file, text] of outputs) if (!dry) writeFileSync(root + file, text);
console.log(`intros: ${dry ? 'dry run, ' : ''}${[...outputs.keys()].join(', ')}`);
