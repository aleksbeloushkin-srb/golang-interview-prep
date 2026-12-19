// v107: the guide «Итераторы» (week 4, Wednesday, right after generics; W4-5 on Saturday, W4-6 optional).
// Every code block is cut from a verified fixture, byte for byte:
//   docs/verification/fixtures/guide-iter — module go 1.24; each output is an Example test, run with -race
//   on Go 1.24.7 and 1.27.3; stream.go and stream_example_test.go are under //go:build go1.27.
// Facts are checked against Go 1.27.3 (src/iter, src/slices/iter.go, src/maps/iter.go, src/strings/iter.go,
// src/runtime/panic.go, doc/go_spec.html, api/go1.23.txt…go1.27.txt) and Kotlin 2.1.21 with
// kotlinx-coroutines 1.6.4. The guide shows no code of the practice tasks W4-5 and W4-6.
import { readFileSync } from 'node:fs';

const root = new URL('../fixtures/guide-iter/', import.meta.url);
const source = file => readFileSync(new URL(file, root), 'utf8');

// Lines of doc comment directly above position head.
function withComment(text, head) {
  let start = head;
  while (true) {
    const prev = text.lastIndexOf('\n', start - 2);
    if (!text.slice(prev + 1, start).startsWith('//')) break;
    start = prev + 1;
  }
  return start;
}

// A function (or Example test) with its doc comment: from the comment above `func name` to the closing brace.
function decl(file, name) {
  const text = source(file);
  const head = text.search(new RegExp(`^func ${name}\\b`, 'm'));
  if (head < 0) throw Error(`${file}: no ${name}`);
  const end = text.indexOf('\n}', head);
  if (end < 0) throw Error(`${file}: ${name} has no end`);
  return text.slice(withComment(text, head), end + 2);
}

// A method of a named type, without a doc comment of its own: `func (s Type[V]) name…` to the closing brace.
function method(file, type, name) {
  const text = source(file);
  const head = text.search(new RegExp(`^func \\(\\w+ \\*?${type}\\[\\w+\\]\\) ${name}\\b`, 'm'));
  if (head < 0) throw Error(`${file}: no ${type}.${name}`);
  const end = text.indexOf('\n}', head);
  return text.slice(withComment(text, head), end + 2);
}

// A one-line type declaration with its doc comment.
function typeLine(file, name) {
  const text = source(file);
  const head = text.search(new RegExp(`^type ${name}\\b`, 'm'));
  if (head < 0) throw Error(`${file}: no type ${name}`);
  return text.slice(withComment(text, head), text.indexOf('\n', head) + 1).trimEnd();
}

const join = (...parts) => parts.join('\n\n');
const file = name => ({ name, code: source(name) });

const LINKS = {
  spec: { t: 'Спецификация Go: For statements with range clause', u: 'https://go.dev/ref/spec#For_range' },
  blog: { t: 'Go blog: Range Over Function Types', u: 'https://go.dev/blog/range-functions' },
  iter: { t: 'Package iter (Go 1.27.3)', u: 'https://pkg.go.dev/iter@go1.27.3' },
  pull: { t: 'iter.Pull (Go 1.27.3)', u: 'https://pkg.go.dev/iter@go1.27.3#Pull' },
  slices: { t: 'Package slices (Go 1.27.3)', u: 'https://pkg.go.dev/slices@go1.27.3' },
  maps: { t: 'Package maps (Go 1.27.3)', u: 'https://pkg.go.dev/maps@go1.27.3' },
  strings: { t: 'Package strings (Go 1.27.3)', u: 'https://pkg.go.dev/strings@go1.27.3' },
  go123: { t: 'Go 1.23 Release Notes', u: 'https://go.dev/doc/go1.23' },
  go124: { t: 'Go 1.24 Release Notes', u: 'https://go.dev/doc/go1.24' },
  ktSequences: { t: 'Kotlin: Sequences', u: 'https://kotlinlang.org/docs/sequences.html' },
  ktFlow: { t: 'Kotlin: Asynchronous Flow', u: 'https://kotlinlang.org/docs/flow.html' }
};

export const GUIDE = {
  title: 'Итераторы: range по функции, iter.Seq, slices и maps',
  intro: [
    'Тема недели 4 сразу после generics. С Go 1.23 `for range` обходит функцию, и свои коллекции и потоки отдают значения через `iter.Seq`. На собеседовании спрашивают три вещи: как цикл останавливает итератор, что будет, если итератор этого не заметит, и когда нужен `iter.Pull`.',
    'Код справки проверен на Go 1.24.7 и 1.27.3 (раздел 7 — только 1.27.3): каждый вывод ниже — Example-тест. Задачи — W4-5 в субботу и W4-6 по желанию; дальше итератор нужен в кате Д2.4 недели 7.'
  ],
  sections: [
    {
      id: 'seq',
      title: '1. Итератор — функция с yield',
      paragraphs: [
        '`iter.Seq[V]` — это `func(yield func(V) bool)`, `iter.Seq2[K, V]` — `func(yield func(K, V) bool)`. `for range` вызывает такую функцию и передаёт ей `yield`, собранный из тела цикла: каждый вызов `yield(v)` — одно выполнение тела со значением `v`.',
        'Когда тело делает `break` или `return`, `yield` возвращает `false`. `break` не прерывает итератор — итератор должен заметить `false` и вернуться сам; вызывать `yield` после этого нельзя.',
        'Форм три: `func(yield func() bool)` — цикл `for range f` без переменных, `func(yield func(V) bool)` и `func(yield func(K, V) bool)`. `Seq` читается «seek» — первый слог sequence. По соглашению пакета `iter` метод, который отдаёт все элементы коллекции, называют `All`, обход с конца — `Backward`.',
        'Нужен `go 1.23` или новее в go.mod. С `go 1.22` компилятор ответит: `cannot range over slices.Values([]int{…}) (value of func type iter.Seq[int]): requires go1.23 or later (-lang was set to go1.22; check go.mod)`.'
      ],
      files: [file('seq.go')],
      code: { label: 'ExampleCountdown: break и Seq2', text: decl('example_test.go', 'ExampleCountdown') },
      links: [LINKS.spec, LINKS.blog, LINKS.iter]
    },
    {
      id: 'stop',
      title: '2. break, return, defer и паника',
      paragraphs: [
        '`yield` вернул `false` — итератор делает `return`, и срабатывают его `defer`. Код итератора между `yield` и `return` выполняется: в `ExampleFind` это строка «iterator: yield returned false».',
        '`defer` в теле цикла срабатывает при выходе из функции, где стоит цикл, — как в обычном цикле, а не в конце итерации. При `return` из тела порядок такой: итератор видит `false` и выполняет свои `defer`, затем `defer` тела в обратном порядке, затем `defer` функции. Функция возвращает значение из `return` в теле.',
        'Итератор не проверил результат `yield` и вызвал его снова после `break` — паника рантайма `runtime error: range function continued iteration after function for loop body returned false` (`ExampleBroken`). Ещё три паники того же семейства: итератор сохранил `yield` и вызвал его после выхода из цикла — `runtime error: range function continued iteration after whole loop exit`; поймал панику тела через `recover` и не паникует дальше — `runtime error: range function recovered a loop body panic and did not resume panicking`; поймал панику тела и снова вызвал `yield` — `runtime error: range function continued iteration after loop body panic`.',
        '`go vet` непроверенный `yield` не ловит: в его наборе анализаторов в Go 1.27.3 такого нет. В редакторе его подсвечивает анализатор `yield` в gopls, а в CI ловит только тест с ранним `break` — поэтому он нужен в каждом тесте итератора.',
        '`continue` с меткой работает и из `range` по функции: `continue outer` переходит к следующей итерации внешнего цикла.'
      ],
      files: [file('stop.go')],
      code: { label: 'ExampleFind и ExampleBroken', text: join(decl('example_test.go', 'ExampleFind'), decl('example_test.go', 'ExampleBroken')) },
      check: 'Не глядя: все шесть строк вывода ExampleFind по порядку и почему body: defer b идёт раньше body: defer a.'
    },
    {
      id: 'std',
      title: '3. Готовые итераторы: slices, maps, strings',
      paragraphs: [
        'Адаптеры `slices` и `maps` появились в Go 1.23, строковые `strings` и `bytes` — в Go 1.24. Порядок `maps.Keys`, `maps.Values` и `maps.All` не задан и может меняться от вызова к вызову, поэтому для вывода и тестов ключи собирают и сортируют: `slices.Sorted(maps.Keys(m))` — канон из документации `iter`. Так же это сделано в эталонах W8-1 и W8-3.',
        '`slices.Collect` пустой последовательности даёт `nil`, в JSON это `null` — как в кате Д1.3 «пустой список». `maps.Collect` пустой даёт пустую map, не `nil`.',
        '`Map` и `Filter` для `iter.Seq` в стандартной библиотеке нет ни в Go 1.23, ни в 1.27 — такие адаптеры пишут сами: это задача W4-5 в субботу.'
      ],
      code: { label: 'Example_standardIterators и Example_strings', text: join(decl('example_test.go', 'Example_standardIterators'), decl('example_test.go', 'Example_strings')) },
      rows: [
        { cmd: 'slices.All(s)', what: 'пары индекс, значение по порядку; Go 1.23' },
        { cmd: 'slices.Values(s)', what: 'только значения по порядку; Go 1.23' },
        { cmd: 'slices.Backward(s)', what: 'пары индекс, значение с конца; Go 1.23' },
        { cmd: 'slices.Collect(seq)', what: 'собрать в новый срез; пустая последовательность даёт nil; Go 1.23' },
        { cmd: 'slices.Sorted(seq)', what: 'собрать и отсортировать; свой порядок — SortedFunc, стабильный — SortedStableFunc; Go 1.23' },
        { cmd: 'slices.Chunk(s, n)', what: 'куски по n: окна в исходный массив с обрезанной ёмкостью, append в кусок исходный срез не портит; n меньше 1 — паника; Go 1.23' },
        { cmd: 'maps.Keys(m), maps.Values(m), maps.All(m)', what: 'ключи, значения или пары; порядок не задан; Go 1.23' },
        { cmd: 'maps.Insert(m, seq)', what: 'добавить пары в map, совпавший ключ перезаписать; Go 1.23' },
        { cmd: 'maps.Collect(seq)', what: 'собрать пары в новую map; пустая — пустая map, не nil; Go 1.23' },
        { cmd: 'strings.Lines(s)', what: 'строки вместе с переводом строки; одноразовый; Go 1.24' },
        { cmd: 'strings.SplitSeq(s, sep)', what: 'те же куски, что Split, без среза; одноразовый; Go 1.24' },
        { cmd: 'strings.FieldsSeq(s)', what: 'те же поля, что Fields, без среза; Go 1.24' },
        { cmd: 'bytes.Lines(b), bytes.SplitSeq(b, sep)', what: 'то же для []byte; Go 1.24' }
      ],
      links: [LINKS.slices, LINKS.maps, LINKS.strings]
    },
    {
      id: 'lazy',
      title: '4. Ленивость и одноразовые итераторы',
      paragraphs: [
        'Итератор ничего не делает до `range`: создать итератор — значит только вернуть функцию. Каждый `range` вызывает её заново: в `Example_lazy` счётчик вызовов до циклов 0, после двух циклов — 2.',
        'Поэтому состояние одного прохода — счётчик, позицию — держат внутри возвращаемой функции: тогда каждый `range` начинает сначала. Состояние снаружи делает свой итератор одноразовым.',
        'Некоторые итераторы стандартной библиотеки одноразовые по документации. `strings.Lines` после `break` продолжает со следующей строки, а после полного прохода отдаёт пусто — `Example_singleUse`. `strings.SplitSeq` тоже одноразовый: на повторный обход не полагайся. `strings.FieldsSeq` после `break` начинает сначала.',
        '`slices.Values` читает срез по ходу обхода: запись в элемент во время обхода видна, а `append` — нет.'
      ],
      code: { label: 'Example_singleUse и Example_lazy', text: join(decl('example_test.go', 'Example_singleUse'), decl('example_test.go', 'Example_lazy')) }
    },
    {
      id: 'pull',
      title: '5. iter.Pull: значения по одному',
      paragraphs: [
        'В `range` значения отдаёт итератор, и цикл ведёт только один источник. Когда значения нужны по одному из двух источников сразу — слияние, `Zip`, — итератор превращают в пару функций: `next, stop := iter.Pull(seq)`. `next()` возвращает значение и `true`; после конца или после `stop` — нулевое значение и `false`.',
        '`stop` обязателен, если не дочитал до конца: без него итератор не завершится, его `defer` не выполнится, а горутина останется ждать. Пиши `defer stop()` сразу после `Pull`; повторный `stop` допустим.',
        '`next` и `stop` нельзя вызывать из нескольких горутин одновременно; паника итератора выходит из `next` или `stop`.',
        'Push-итератор горутин не создаёт: тело цикла и итератор работают на одной горутине. Горутина есть только у `Pull` — под капотом корутина рантайма (`runtime.newcoro`, `coroswitch`); глубже — карточка c37. Задача W4-6 по желанию — слияние двух потоков через `iter.Pull`.'
      ],
      files: [file('pull.go')],
      code: { label: 'ExampleZip', text: decl('example_test.go', 'ExampleZip') },
      links: [LINKS.pull]
    },
    {
      id: 'kotlin',
      title: '6. Если пришёл из Kotlin',
      paragraphs: [
        '`Sequence` в Kotlin — pull: потребитель зовёт `iterator().next()`, а `yield` в билдере `sequence {}` приостанавливает корутину. `iter.Seq` — push: итератор сам вызывает тело цикла, `yield` — обычный вызов функции.',
        'Ранний выход: в Go `break` → `yield` возвращает `false` → итератор делает `return`, и его `defer` срабатывает. Последовательность из `sequence {}`, брошенная после `first()`, свой `finally` не выполняет. Ближе к Go по очистке `Flow`: `take(2)` отменяет поток исключением `AbortFlowException`, и `finally` выполняется.',
        'Pull-сторона: `next` из `iter.Pull` отдаёт пару `(V, bool)` — `hasNext` и `next` в одном вызове — и к нему есть `stop`; у Kotlin `Iterator` закрытия нет.',
        'Повторный обход: в Go функция вызывается заново, одноразовость — только в документации. Последовательность из `sequence {}` выполняется заново на каждую терминальную операцию, а `constrainOnce()` делает её одноразовой: `IllegalStateException: This sequence can be consumed only once.`',
        'Адаптеры `map`, `filter`, `take` у Kotlin встроены и ленивые; для `iter.Seq` их в стандартной библиотеке нет — пишут свои функции или методы своего типа: `Filter` и `Take` методами можно и с Go 1.23, а `Map`, меняющий тип элемента, — только с Go 1.27 (раздел 7). И `forEach { return@forEach }` в Kotlin — это `continue`, а в теле `range` по функции в Go работают обычные `break`, `continue` и `return`.'
      ],
      links: [LINKS.ktSequences, LINKS.ktFlow]
    },
    {
      id: 'versions',
      title: '7. Что менялось: Go 1.22–1.27',
      paragraphs: [
        'Go 1.22 — `range` по функции только с `GOEXPERIMENT=rangefunc`; без него — `cannot range over count (value of type func(yield func(int) bool))`.',
        'Go 1.23 — `range` по функции в языке; пакет `iter`: `Seq`, `Seq2`, `Pull`, `Pull2`; в `slices` — `All`, `Values`, `Backward`, `Collect`, `AppendSeq`, `Sorted`, `SortedFunc`, `SortedStableFunc`, `Chunk`; в `maps` — `All`, `Keys`, `Values`, `Insert`, `Collect`; ещё `go/ast.Preorder` и `reflect.Value.Seq`, `Seq2`.',
        'Go 1.24 — в `strings` и `bytes`: `Lines`, `SplitSeq`, `SplitAfterSeq`, `FieldsSeq`, `FieldsFuncSeq`; итераторы в `go/types`.',
        'Go 1.25 — новых итераторов в API нет; в документацию `slices.Collect` и `Sorted*` добавлено, что пустая последовательность даёт `nil` (так было и раньше).',
        'Go 1.26 — в `reflect`: `Type.Fields`, `Type.Methods`, `Type.Ins`, `Type.Outs`, `Value.Fields`, `Value.Methods`; в документации `iter` появилась строка «Yield panics if called after it returns false.» — само поведение с Go 1.23.',
        'Go 1.27 — generic-методы: у метода свои параметры типа, поэтому в цепочку методов своего типа встаёт и `Map`, меняющий тип элемента, как у `Stream` ниже; `jsontext.Pointer.Tokens()` возвращает `iter.Seq[string]`.',
        'Код раздела — в файле под `//go:build go1.27`: на Go 1.24 файл пропускается, а строка тега поднимает версию языка файла до 1.27. Без этой строки с `go 1.26` в go.mod метод `Map` не соберётся: `generic method requires go1.27 or later (-lang was set to go1.26; check go.mod)`. На границе со стандартной библиотекой свой тип преобразуют обратно: `slices.Collect(iter.Seq[string](evens))` — без преобразования не соберётся: `Stream[string]` и `iter.Seq[string]` — разные именованные типы, не поможет и явный `slices.Collect[string]`. Метод `Filter` у `Stream` допиши сам после W4-5: тело то же, что у функции `Filter` из задачи.'
      ],
      code: { label: 'Stream и Map (Go 1.27), ExampleStream', text: join(typeLine('stream.go', 'Stream'), method('stream.go', 'Stream', 'Map'), decl('stream_example_test.go', 'ExampleStream')) },
      links: [LINKS.go123, LINKS.go124]
    },
    {
      id: 'interview',
      title: '8. Вопросы собеседования',
      qa: [
        {
          q: 'How does a for-range loop over a function work?',
          ru: '`range` вызывает функцию-итератор и передаёт ей `yield`, собранный из тела цикла: каждый вызов `yield` — одно выполнение тела. После `break` или `return` в теле `yield` возвращает `false`, и итератор должен вернуться.',
          en: 'The loop calls the iterator with a yield function made from the loop body, and each yield call runs the body once. When the body breaks or returns, yield returns false and the iterator must return.'
        },
        {
          q: 'What happens if an iterator ignores the result of yield?',
          ru: 'Пока потребитель дочитывает до конца — ничего. После `break` следующий `yield` — паника рантайма `range function continued iteration after function for loop body returned false`. Поэтому в тестах итератора всегда есть ранний выход.',
          en: 'Nothing while the consumer reads to the end. After a break, the next yield call panics with range function continued iteration after function for loop body returned false. So I always test an early break.'
        },
        {
          q: 'When does a defer inside the loop body run?',
          ru: 'При выходе из функции, где стоит цикл, — не в конце итерации. При `return` из тела: итератор видит `false` и выполняет свои `defer`, затем `defer` тела в обратном порядке, затем `defer` функции.',
          en: 'When the enclosing function returns, as with an ordinary loop. On a return from the body the iterator sees false and runs its own defers first, then the body\'s defers run in reverse order, then the function\'s.'
        },
        {
          q: 'When do you need iter.Pull?',
          ru: 'Когда значения нужны по одному из двух источников сразу: слияние, `Zip`. `stop` — через `defer` сразу после `Pull`: если не дочитал до конца, без него итератор не завершится, его `defer` не выполнится, а горутина останется ждать.',
          en: 'When I need values one at a time, usually from two sequences at once, as in a merge or a zip. I defer stop right after Pull: if I stop reading early, without it the iterator never finishes and its goroutine stays blocked.'
        },
        {
          q: 'How do you print map keys in a stable order?',
          ru: '`slices.Sorted(maps.Keys(m))`: порядок обхода map не задан. `maps.Keys` ленивый, `slices.Sorted` собирает и сортирует.',
          en: 'With slices.Sorted over maps.Keys: map order is unspecified, so I collect the keys and sort them.'
        },
        {
          q: 'Can you range over the same iterator twice?',
          ru: 'Обычно да: каждый `range` вызывает функцию заново. Но `strings.Lines` и `strings.SplitSeq` одноразовые: после `break` второй `range` по `Lines` продолжит со следующей строки, а после полного прохода не отдаст ничего. Свой итератор делай повторяемым — состояние прохода внутри возвращаемой функции.',
          en: 'Usually yes, because each range calls the function again. Some are single-use, like strings.Lines: a second range continues where the first one stopped. In my own iterators I keep the state of one run inside the returned function.'
        },
        {
          q: 'How is a Go iterator different from a Kotlin Sequence?',
          ru: '`Sequence` — pull: потребитель зовёт `next`, а `yield` билдера `sequence {}` приостанавливает корутину. `iter.Seq` — push: итератор сам вызывает тело. Поэтому после `break` в Go `defer` итератора выполняется, а брошенная Kotlin-последовательность свой `finally` не выполняет.',
          en: 'A Kotlin Sequence is pull-based: the consumer calls next, and yield in a sequence builder suspends a coroutine. A Go iterator is push-based: it calls the loop body itself. That is why a break in Go still runs the iterator\'s defer, while an abandoned Kotlin sequence never runs its finally block.'
        }
      ]
    }
  ]
};

export const GUIDE_LINKS_ITER = {
  'g-iterators': { guide: 'iterators', section: null, label: 'Итераторы: range по функции, iter.Seq, slices и maps' },
  'g-iterators-pull': { guide: 'iterators', section: 'pull', label: 'Итераторы: iter.Pull и stop' }
};
