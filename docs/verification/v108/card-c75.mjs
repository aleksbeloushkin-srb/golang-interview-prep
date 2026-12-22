// v108: card c75, the introduction to iterators; it goes right before c37 (push iterators versus iter.Pull).
// The code is the fixture docs/verification/fixtures/c75/main.go, so the card cannot drift from what the test runs.
import { readFileSync } from 'node:fs';

export const CARD = {
  id: 'c75',
  mod: 'm5',
  modName: '5. Maps, Interfaces & Go 1.25+',
  level: 'base',
  levelLabel: '🟢 Base (Entry/Mid)',
  simId: null,
  qEN: 'What is an iterator in Go, and what are push and pull iterators?',
  qRU: 'Что такое итератор в Go и что такое push- и pull-итераторы?',
  shortEN: 'An iterator in Go is a function that passes the values of a sequence, one by one, to a callback named yield; since Go 1.23 a for-range loop can range over it. The standard iterators, iter.Seq and iter.Seq2, are push iterators: they push each value to yield and stop as soon as yield returns false, which is what a break in the loop does. A pull iterator works the other way round: iter.Pull turns a push iterator into next and stop, so you pull one value at a time, and you call stop if you quit before the end.',
  anchorsEN: [
    'a function that passes values to yield',
    'push: iter.Seq, iter.Seq2; false → stop',
    'pull: iter.Pull → next, stop',
    'quit early → call stop'
  ],
  detailsEN: [
    'iter.Seq[V] is func(yield func(V) bool); iter.Seq2[K, V] passes two values, usually key and value or index and value. yield returns true to go on and false to stop; calling it again after false panics.',
    'Push and pull say who drives. With a push iterator, the iterator runs the loop and calls your code; with a pull iterator, your code asks for the next value. One range loop walks one sequence, so pull helps when you read two sequences side by side.',
    'Most iterators start from the beginning each time you range over them. A single-use iterator, such as strings.Lines, does not; the type does not show this, so read the doc comment.',
    'By convention, the method that walks the whole collection is called All. Other names say which values or which order: maps.Keys, slices.Values, slices.Backward.'
  ],
  practicalRU: 'Опора: итератор — функция с yield; push — «мне отдают», pull — «я беру через next». Чем они отличаются в работе и когда обязателен stop — следующая карточка, про iter.Pull.',
  code: readFileSync(new URL('../fixtures/c75/main.go', import.meta.url), 'utf8').trimEnd(),
  shortRU: 'Итератор в Go — это функция, которая по одному передаёт значения последовательности в callback с именем yield; с Go 1.23 её умеет обходить цикл for range. Стандартные итераторы, iter.Seq и iter.Seq2, — push-итераторы: они сами отдают каждое значение в yield и останавливаются, как только yield вернёт false, — именно это делает break в цикле. Pull-итератор работает наоборот: iter.Pull превращает push-итератор в пару next и stop, значения берёшь по одному, а если бросаешь раньше конца, вызываешь stop.',
  detailsRU: [
    'iter.Seq[V] — это func(yield func(V) bool); iter.Seq2[K, V] передаёт по два значения, обычно ключ и значение или индекс и значение. yield возвращает true, если продолжать, и false, если пора остановиться; вызов yield после false — panic.',
    'Push и pull — это про то, кто ведёт обход. В push-итераторе цикл крутит сам итератор и вызывает твой код; в pull-итераторе твой код просит следующее значение. Один range обходит одну последовательность, поэтому pull нужен, когда читаешь две последовательности рядом.',
    'Большинство итераторов при каждом обходе начинают сначала. Одноразовый итератор, например strings.Lines, — нет; по типу этого не видно, поэтому читай комментарий к функции.',
    'По соглашению метод, который обходит всю коллекцию, называется All. Другие имена говорят, какие значения или какой порядок: maps.Keys, slices.Values, slices.Backward.'
  ],
  versionNote: 'iter и range по функции доступны с Go 1.23. Пример проверен на Go 1.24.7 и 1.27.3.',
  sources: [
    { title: 'Package iter', url: 'https://pkg.go.dev/iter' },
    { title: 'Go blog: Range Over Function Types', url: 'https://go.dev/blog/range-functions' },
    { title: 'API additions — Go 1.23', url: 'https://github.com/golang/go/blob/go1.23.0/api/go1.23.txt' }
  ],
  practice: {
    kind: 'Кто ведёт обход?',
    promptEN: 'Predict the output. Why does the range loop print only a, and why does Pull start from a again?',
    promptRU: 'Предскажи вывод. Почему цикл range печатает только a и почему Pull снова начинает с a?',
    pointsEN: [
      'The output is push: a, then pull: a true.',
      'break makes yield return false, so slices.Values stops; b is not printed because break comes before Println.',
      'iter.Pull starts its own run of the sequence, and slices.Values begins from the first element each time.'
    ],
    pointsRU: [
      'Вывод: push: a, затем pull: a true.',
      'break приводит к false из yield, и slices.Values останавливается; b не печатается, потому что break стоит до Println.',
      'iter.Pull запускает свой обход, а slices.Values каждый раз начинает с первого элемента.'
    ],
    followUpEN: 'You need to compare two iterators value by value. Why is one range loop not enough?',
    followUpRU: 'Нужно сравнить два итератора значение за значением. Почему одного range мало?'
  }
};
