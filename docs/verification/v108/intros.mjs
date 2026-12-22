// v108: the answers start with one or two sentences that answer the question and lead into the rest
// (docs/ANSWER_STYLE_RU.md, «Порядок», step 1). Only the openings change; the facts stay as they were.
// Every file is read from the base commit, so a rerun gives the same output; data/audio.js is not written here.
//   node docs/verification/v108/intros.mjs [--dry-run] [--force]
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CARD } from './card-c75.mjs';

export const BASE = '58c0aba';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const showBase = file => execFileSync('git', ['show', `${BASE}:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 64 << 20 });
const read = file => readFileSync(root + file, 'utf8');
const dry = process.argv.includes('--dry-run');
const force = process.argv.includes('--force');
const J = JSON.stringify;
const cardText = card => J(card, null, 2).replace(/^/gm, '  ') + ',\n';

function once(text, from, to, where) {
  const n = text.split(from).length - 1;
  if (n !== 1) throw Error(`${where}: expected exactly one «${from.slice(0, 80)}», found ${n}`);
  return text.replace(from, () => to);
}

// [file, key, old text, new text]: whole strings, matched in their JSON form.
export const TEXTS = [
  ['data/plan.js', 'plan:w4-wed-5',
    'Since Go 1.23 a for-range loop can range over a function. An iterator such as iter.Seq of V is a function that takes yield and calls it for every value; the loop body becomes that yield function. When the body breaks or returns, yield returns false, and the iterator must return at once, which runs its deferred cleanup. If it calls yield again, the runtime panics. Standard adapters cover the common cases: slices.Values, maps.Keys, and slices.Sorted, which collects and sorts, for example to print map keys in a stable order.',
    'In Go an iterator is just a function, and since Go 1.23 a for-range loop can call it: the loop body is passed in as yield, and a break makes yield return false. Its standard type is iter.Seq[V]: a function that takes yield and calls it once for each value, where V is the type of the values, for example int. When yield returns false, because the body broke out or returned, the iterator must return at once, which runs its deferred cleanup; if it calls yield again, the runtime panics. Standard adapters cover the common cases: slices.Values, maps.Keys, and slices.Sorted, which collects and sorts, for example to print map keys in a stable order.'],
  ['data/plan.js', 'plan:w4-sat-8',
    'Each adapter returns a function that takes yield. I check what yield returns and stop on false, so a break in the consumer never makes the runtime panic. I read the source only as far as the consumer goes: Take returns right after the n-th value instead of asking for one more. And I keep the state of one run, such as a counter or the strings.Lines iterator, inside the returned function, so the same iterator can be ranged over again from the start.',
    'To write my own iterator adapter, such as Filter or Take, I return a function that takes yield, and three rules keep it correct. First, I check what yield returns and stop on false, so a break in the consumer never makes the runtime panic. Second, I read the source only as far as the consumer goes: Take returns right after the n-th value instead of asking for one more. Third, I keep the state of one run, such as a counter or the strings.Lines iterator, inside the returned function, so the same iterator can be ranged over again from the start.'],
  ['data/practice.js', 'practice:p-iterseq:talk',
    'The task is four small push iterators. Each returns a function that takes yield and checks what yield returns: false means the consumer left the loop, so the iterator returns at once; calling yield again would make the runtime panic. Filter and Take are lazy: they read the source only as far as the consumer goes, so Take never asks for more than n values, even from an endless source. Set.All is just maps.Keys over the inner map, in no particular order. NumberedLines wraps strings.Lines, which is a single-use iterator, so I call it inside the returned function, and every range starts from the first line.',
    'The task is four small push iterators: the elements of a set, a lazy filter, the first n values and the numbered lines of a text, and each must stop as soon as the consumer breaks. Each one checks what yield returns: false means the consumer left the loop, so the iterator returns at once; calling yield again would make the runtime panic. Filter and Take read the source only as far as the consumer goes, so Take never asks for more than n values, even from an endless source. Set.All is just maps.Keys over the inner map. NumberedLines calls the single-use strings.Lines inside the returned function, so every range starts from the first line.'],
  ['data/practice.js', 'practice:p-mergeseq:talk',
    'Merge compares the heads of two sorted sequences, and a range loop can drive only one source at a time, so at least one of them has to be pulled; I turn both into pull iterators with iter.Pull, which keeps the code symmetric, and defer both stop functions right away. I take the smaller head, yield it and pull the next value from the same side; when one side ends, the rest of the other side follows. If the consumer breaks, yield returns false and I return: the deferred stops let both source iterators finish, so their own cleanup runs. Without stop, a pulled iterator that was not read to the end never finishes and its goroutine stays blocked.',
    'If we need to merge two sorted sequences, one range loop is not enough: it walks only one sequence, while merging has to compare the next value of each. So I turn both into pull iterators with iter.Pull, which gives me a next function for each, and I defer both stop functions right away. I yield the smaller of the two values and pull the next one from the same side; when one side ends, the rest of the other follows. If the consumer breaks, I return, and the deferred stops let both sources finish their own cleanup. Without stop, a pulled iterator that was not read to the end never finishes and its goroutine stays blocked.'],
  ['data/cards.js', 'card:c37:short',
    'Since Go 1.23 you can range over functions, which is how custom iterators work. A push iterator, iter.Seq, calls yield for each value; range passes the loop body as yield, and when the loop breaks, yield returns false and the iterator must stop. iter.Pull turns it into next and stop, for when you need values one at a time, for example to merge two sequences. If you quit before next reports the end, call stop, usually with defer, or the iterator’s goroutine leaks.',
    'A push iterator hands each value to the loop body itself, while iter.Pull turns it around: you ask for values one at a time, and you call stop if you quit before the end. Since Go 1.23 a push iterator, iter.Seq, is a function that range calls with the loop body as yield; when the loop breaks, yield returns false and the iterator must stop. iter.Pull gives you next and stop, for example to merge two sequences. If you quit before next reports the end, call stop, usually with defer, or the iterator’s goroutine leaks.'],
  ['data/cards.js', 'card:c37 shortRU',
    'С Go 1.23 range умеет обходить функции — так работают собственные итераторы. Push-итератор, iter.Seq, вызывает yield для каждого значения; range передаёт тело цикла как yield, а когда цикл прерывается, yield возвращает false, и итератор должен остановиться. iter.Pull превращает его в next и stop — когда значения нужны по одному, например чтобы слить две последовательности. Если бросаешь раньше, чем next сообщит о конце, вызови stop, обычно через defer, иначе горутина итератора утечёт.',
    'Push-итератор сам отдаёт каждое значение телу цикла, а iter.Pull переворачивает это: значения просишь по одному и вызываешь stop, если бросаешь раньше конца. С Go 1.23 push-итератор, iter.Seq, — это функция, которую range вызывает, передавая тело цикла как yield; когда цикл прерывается, yield возвращает false, и итератор должен остановиться. iter.Pull даёт next и stop — например, чтобы слить две последовательности. Если бросаешь раньше, чем next сообщит о конце, вызови stop, обычно через defer, иначе горутина итератора утечёт.'],
  // c37 Java comparison: the last sentence sounded blurred; it now ends on a clear «defer stop()» and names the Java idiom.
  ['data/cards.js', 'card:c37:jvm',
    'A push iterator is like Iterable.forEach with a way to break out, and iter.Pull gives you a Java-style Iterator, with hasNext and next folded into one next. stop plays the role of closing a Stream that holds resources.',
    'A push iterator is like Iterable.forEach with a way to break out, and iter.Pull gives you a Java-style Iterator, with hasNext and next folded into one next. Calling stop is like closing a Stream that holds a resource, such as the one from Files.lines: Java closes it with try-with-resources, and in Go you call iter.Pull and then defer stop().'],
  ['data/cards.js', 'card:c37 jvmRU',
    'Push-итератор похож на Iterable.forEach с возможностью выйти, а iter.Pull даёт Iterator в стиле Java, где hasNext и next слиты в одну next. stop играет роль закрытия Stream, который держит ресурсы.',
    'Push-итератор похож на Iterable.forEach с возможностью выйти, а iter.Pull даёт Iterator в стиле Java, где hasNext и next слиты в одну next. Вызов stop — как закрытие Stream, который держит ресурс, например из Files.lines: в Java его закрывают через try-with-resources, а в Go после iter.Pull пишут defer stop().'],
  // c6: the first sentence now answers what the runtime restores; registers are named in full.
  ['data/cards.js', 'card:c6:short',
    'Switching goroutines happens in user space and restores only a little state: which goroutine is current, where its stack is, and where to continue. They are saved in g.sched, and on amd64 gogo puts the G into R14, restores RSP and jumps to the saved PC. Every switch goes through g0, the thread’s system stack: mcall saves the running goroutine and calls the scheduler there, and gogo loads the next one.',
    'To resume a goroutine, the runtime restores only a little state, in user space: which goroutine is current, where its stack is, and where to continue. They are saved in the goroutine’s sched field, and gogo, a short assembly routine that switches to a goroutine, new or paused, loads them: on amd64 it puts the G into register R14, restores the stack pointer, RSP, and jumps to the saved program counter, PC. Goroutines don’t switch directly to each other. When one blocks, mcall saves it and moves the thread to g0, a special goroutine that runs on the thread’s system stack. The scheduler runs there and picks the next goroutine, and gogo switches to it.'],
  ['data/cards.js', 'card:c6 shortRU',
    'Переключение горутин идёт в пространстве пользователя и восстанавливает немного состояния: какая горутина текущая, где её стек и откуда продолжить. Они хранятся в g.sched, а на amd64 gogo кладёт G в R14, восстанавливает RSP и прыгает на сохранённый PC. Каждое переключение идёт через g0 — системный стек потока: mcall сохраняет текущую горутину и вызывает там планировщик, а gogo загружает следующую.',
    'Чтобы продолжить горутину, рантайм восстанавливает немного состояния, и всё в пространстве пользователя: какая горутина текущая, где её стек и откуда продолжить. Они хранятся в поле горутины g.sched, а загружает их gogo — короткая ассемблерная функция, которая переключает на горутину, новую или остановленную: на amd64 она кладёт G в регистр R14, восстанавливает указатель стека RSP и прыгает на сохранённый счётчик команд PC. Горутины не переключаются друг на друга напрямую. Когда одна блокируется, mcall сохраняет её и переводит поток на g0 — особую горутину, которая работает на системном стеке потока. Там планировщик выбирает следующую горутину, а gogo переключает на неё.'],
  // c6 Java comparison: «g dot sched» sounded unnatural.
  ['data/cards.js', 'card:c6:jvm',
    'A Java platform thread switch is done by the kernel; a goroutine switch is a user-space jump that saves a few values in g.sched, with no system call. That is why blocking a goroutine on a channel is cheap.',
    'A Java platform thread switch is done by the kernel; a goroutine switch is a user-space jump that saves a few values in the goroutine’s sched field, with no system call. That is why blocking a goroutine on a channel is cheap.']
];
// Other strings next to the texts: [file, from, to, where].
export const EDITS = [
  ['data/plan.js', 'hook: "Check yield, keep per-run state inside, read the source lazily.",', 'hook: "Check yield, read the source lazily, keep per-run state inside.",', 'w4-sat-8 hook: the order of the answer'],
  // c75, the introduction, right before c37 and first among the links of the day's task.
  ['data/cards.js', '  {\n    "id": "c37",\n', cardText(CARD) + '  {\n    "id": "c37",\n', 'c75 before c37'],
  ['data/plan.js', 'вопросы 1–3, 5, 6 раздела 8", links: ["g-iterators", "c37"]', 'вопросы 1–3, 5, 6 раздела 8", links: ["c75", "g-iterators", "c37"]', 'w4-wed-5 links'],
  // c37: the first anchor is the new opening; anchors follow the order of the answer.
  ['data/cards.js', '    "anchorsEN": [\n      "iter.Seq calls yield; false → stop",', '    "anchorsEN": [\n      "push: the iterator calls the body; Pull: you ask",\n      "iter.Seq calls yield; false → stop",', 'c37 anchors']
];
// Speech fixes that change with the text: [key, old pair, new pair]; «Seq» is read «seek».
export const SPEECH = [
  ['plan:w4-wed-5', ['An iterator such as iter dot Seq of V is', 'An iterator such as iter dot seek of V is'], ['Its standard type is iter dot Seq[V]:', 'Its standard type is iter dot seek of V:']],
  ['card:c37:short', ['A push iterator, iter dot Seq, calls yield', 'A push iterator, iter dot seek, calls yield'], ['a push iterator, iter dot Seq, is a function', 'a push iterator, iter dot seek, is a function']]
];
// New speech fixes: [key, [[from, to], …]]; «Iterable dot for Each» sounded blurred.
export const SPEECH_NEW = [
  ['card:c37:jvm', [['like Iterable dot for Each with a way to break out', 'like for-each on a Java Iterable, with a way to break out']]],
  ['card:c75:short', [['iter dot Seq and iter dot Seq2, are push', 'iter dot seek and iter dot seek two, are push']]],
  // c6: runtime names that read as one blurred word.
  ['card:c6:short', [['on amd64 it puts', 'on A-M-D sixty-four it puts'], ['blocks, mcall saves', 'blocks, m-call saves'], ['the thread to g0, a special', 'the thread to g-zero, a special']]]
];

const outputs = new Map();
const get = file => outputs.get(file) ?? showBase(file);
for (const [file, key, from, to] of TEXTS) outputs.set(file, once(get(file), J(from), J(to), key));
for (const [file, from, to, where] of EDITS) outputs.set(file, once(get(file), from, to, where));
{
  const file = 'index.html';
  const t = showBase(file);
  if (t.split('?v=107').length !== 21) throw Error('index.html: expected 20 ?v=107');
  outputs.set(file, t.replaceAll('?v=107', '?v=108'));
}
{
  const file = 'scripts/gen-audio.mjs';
  let t = showBase(file);
  for (const [key, [oldFrom, oldTo], [from, to]] of SPEECH) {
    t = once(t, `  '${key}': [\n    [${J(oldFrom)}, ${J(oldTo)}]\n  ],`, `  '${key}': [\n    [${J(from)}, ${J(to)}]\n  ],`, `speech ${key}`);
  }
  for (const [key, pairs] of SPEECH_NEW) {
    if (t.includes(`  '${key}': [`)) throw Error(`speech ${key}: already has fixes, extend them instead`);
    const body = pairs.map(([from, to]) => `    [${J(from)}, ${J(to)}]`).join(',\n');
    t = once(t, 'const SPEECH_FIXES = {\n', `const SPEECH_FIXES = {\n  '${key}': [\n${body}\n  ],\n`, `speech ${key}`);
  }
  outputs.set(file, t);
}

const changed = [...outputs].filter(([file, text]) => { const now = read(file); return now !== text && now !== showBase(file); }).map(([file]) => file);
if (changed.length && !force && !dry) throw Error(`intros would overwrite edits in ${changed.join(', ')}; check them and rerun with --force`);
for (const [file, text] of outputs) if (!dry) writeFileSync(root + file, text);
console.log(`intros: ${dry ? 'dry run, ' : ''}${[...outputs.keys()].join(', ')}`);
