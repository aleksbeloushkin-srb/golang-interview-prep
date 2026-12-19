// v107, the topic «Iterators» in week 4: texts of the practice tasks W4-5 (p-iterseq) and W4-6 (p-mergeseq),
// of the new plan items and of the speech. Code lives in fixtures/practice/{iterseq,mergeseq}; the insertion
// script takes the code from there and the texts from here.

const ITER = 'https://pkg.go.dev/iter@go1.27.3';
const BLOG = { t: 'Go blog: Range Over Function Types', u: 'https://go.dev/blog/range-functions' };

// Practice tasks, without planTasks: the insertion script derives them from the plan items that link a task.
export const PRACTICE = [
  {
    id: 'p-iterseq', code: 'W4-5', week: 4, goMin: '1.24',
    title: 'Итераторы: Set.All, Filter, Take, NumberedLines', titleEN: 'Iterators: Set.All, Filter, Take, NumberedLines',
    goalRU: 'Написать четыре push-итератора — обход Set из W4-2, ленивые Filter и Take, нумерованные строки через strings.Lines — так, чтобы break потребителя останавливал их сразу, а повторный range начинал сначала.',
    contractRU: [
      'Set.All() iter.Seq[T] — все элементы множества, порядок любой.',
      'Filter(seq, keep) — значения seq, для которых keep вернул true; источник читается лениво.',
      'Take(seq, n) — первые не больше n значений; за (n+1)-м источник не просят; при n ≤ 0 — пусто, источник не запускается.',
      'NumberedLines(text) iter.Seq2[int, string] — строки с номерами с 1, без завершающего \\n; текст без \\n в конце даёт последнюю строку; пустой текст — ничего.',
      'Каждый итератор останавливается по break потребителя и обходится повторно с начала.',
      'strings.Lines — Go 1.24+.'
    ],
    contractEN: [
      'Set.All() iter.Seq[T] yields every element of the set, in any order.',
      'Filter(seq, keep) yields the values of seq for which keep returns true; the source is read lazily.',
      'Take(seq, n) yields at most the first n values and never asks the source for the (n+1)-th; with n ≤ 0 it yields nothing and does not start the source.',
      'NumberedLines(text) iter.Seq2[int, string] yields the lines numbered from 1, without the trailing \\n; a text without a final \\n still gives its last line; an empty text gives nothing.',
      'Every iterator stops on the consumer\'s break and can be ranged over again from the start.',
      'strings.Lines needs Go 1.24+.'
    ],
    links: ['c37', 'c42'],
    refs: [
      { t: 'Package iter (Go 1.27.3)', u: ITER },
      { t: 'Спецификация: for с range по функции', u: 'https://go.dev/ref/spec#For_range' },
      { t: 'strings.Lines', u: 'https://pkg.go.dev/strings@go1.27.3#Lines' },
      BLOG
    ],
    hints: [
      'Filter, Take и NumberedLines возвращают func(yield …) { … }; всё, что относится к одному проходу (счётчик, strings.Lines), — внутри неё.',
      'if !yield(v) { return }: после break потребителя yield вернёт false.',
      'Set.All — готовый адаптер: maps.Keys(s.m).',
      'Take(seq, 0) — return до цикла: источник не трогай.',
      'strings.Lines (Go 1.24) отдаёт строки вместе с \\n — strings.TrimSuffix.'
    ],
    talkEN: 'The task is four small push iterators. Each returns a function that takes yield and checks what yield returns: false means the consumer left the loop, so the iterator returns at once; calling yield again would make the runtime panic. Filter and Take are lazy: they read the source only as far as the consumer goes, so Take never asks for more than n values, even from an endless source. Set.All is just maps.Keys over the inner map, in no particular order. NumberedLines wraps strings.Lines, which is a single-use iterator, so I call it inside the returned function, and every range starts from the first line.',
    invariantsRU: [
      'Ответ false от yield завершает итератор сразу.',
      'Состояние прохода живёт внутри возвращаемой функции: каждый range начинает заново.',
      'Адаптер читает источник лениво — не дальше, чем нужно для значения, которое взял потребитель.'
    ],
    pitfalls: [
      'Результат yield не проверен → после break потребителя panic: runtime error: range function continued iteration after function for loop body returned false.',
      'Filter сначала собирает источник в срез → ленивость потеряна.',
      'Take проверяет счётчик до yield → просит у источника лишнее значение.',
      'Счётчик или strings.Lines(text) вне возвращаемой функции → второй range идёт не с начала: пустой, с середины, с лишними значениями или с номерами не от 1.',
      'strings.Split вместо strings.Lines → лишняя пустая строка после завершающего \\n.'
    ],
    followUps: [
      'Чем Take по iter.Seq отличается от s[:n] у среза — что будет на бесконечном источнике?',
      'Д2.4 (неделя 7): тот же приём для строк из базы — iter.Seq2[Transfer, error]. Куда девать ошибку посреди потока и кто закроет rows после break?',
      'Напиши Map[V, U any](seq iter.Seq[V], f func(V) U) iter.Seq[U] функцией и Filter методом своего типа Stream[V] рядом с Map из справки (раздел 7): почему метод Filter собирается и на Go 1.23, а метод Map — только на 1.27?'
    ],
    fixture: 'docs/verification/fixtures/practice/iterseq',
    names: { starter: 'iterseq.go', tests: 'iterseq_test.go', solution: 'iterseq.go' }
  },
  {
    id: 'p-mergeseq', code: 'W4-6', week: 4, goMin: '1.23',
    title: 'Слияние двух отсортированных потоков: iter.Pull', titleEN: 'Merging two sorted streams with iter.Pull',
    goalRU: 'Слить две возрастающие последовательности в одну через iter.Pull так, чтобы break потребителя останавливал оба источника.',
    contractRU: [
      'Merge(a, b) — значения двух возрастающих последовательностей по возрастанию; пустой источник — значения второго.',
      'Когда один источник кончился, остаток второго идёт следом.',
      'break потребителя останавливает оба источника: их отложенные вызовы выполняются.',
      'Повторный range по тому же Merge — с начала.',
      'iter.Pull — Go 1.23+.'
    ],
    contractEN: [
      'Merge(a, b) yields the values of two ascending sequences in ascending order; an empty source gives the values of the other one.',
      'When one source ends, the rest of the other follows.',
      'A break in the consumer stops both sources: their deferred calls run.',
      'Ranging over the same Merge again starts from the beginning.',
      'iter.Pull needs Go 1.23+.'
    ],
    links: ['c37'],
    refs: [
      { t: 'iter.Pull (Go 1.27.3)', u: `${ITER}#Pull` },
      { t: 'cmp.Ordered', u: 'https://pkg.go.dev/cmp@go1.27.3#Ordered' },
      BLOG
    ],
    hints: [
      'range ведёт только один источник, а сравнивать нужно головы двух: хотя бы один источник — через iter.Pull, проще и симметричнее — оба.',
      'defer stop() сразу после каждого iter.Pull, и всё это — внутри возвращаемой функции.',
      'Держи голову и флаг ok каждой стороны: отдай меньшую голову и возьми следующее значение с той же стороны.',
      'Цикл идёт, пока жив хотя бы один источник.'
    ],
    talkEN: 'Merge compares the heads of two sorted sequences, and a range loop can drive only one source at a time, so at least one of them has to be pulled; I turn both into pull iterators with iter.Pull, which keeps the code symmetric, and defer both stop functions right away. I take the smaller head, yield it and pull the next value from the same side; when one side ends, the rest of the other side follows. If the consumer breaks, yield returns false and I return: the deferred stops let both source iterators finish, so their own cleanup runs. Without stop, a pulled iterator that was not read to the end never finishes and its goroutine stays blocked.',
    invariantsRU: [
      'Оба stop вызываются на каждом пути — через defer сразу после iter.Pull.',
      'next, stop и головы живут внутри возвращаемой функции: каждый range начинает заново.',
      'Ответ false от yield завершает Merge сразу.'
    ],
    pitfalls: [
      'Нет defer stop() → после break источник не завершился: его defer не сработал, горутина висит.',
      'iter.Pull вне возвращаемой функции → второй range пустой.',
      'Условие okA && okB → хвост длинного источника потерян.',
      'Результат yield не проверен → паника рантайма после break.'
    ],
    followUps: [
      'Нужен ли stop, если next уже вернул false?',
      'Сделай MergeFunc с cmp func(V, V) int и проверь, что при равенстве первым идёт a.',
      'Почему Merge не написать двумя вложенными range?'
    ],
    fixture: 'docs/verification/fixtures/practice/mergeseq',
    names: { starter: 'mergeseq.go', tests: 'mergeseq_test.go', solution: 'mergeseq.go' }
  }
];

// New plan items: [day, ID, after this item, task]. IDs are above every ID ever used for the prefix
// (git log -p origin/main: w4-wed 4, w4-sat 7); the talk key w4-5 was never used.
export const PLACES = [
  ['Ср', 'w4-wed-5', 'w4-wed-2', {
    text: 'Итераторы (Go 1.23+): range по функции, iter.Seq и Seq2, yield и break, defer в теле цикла; готовые slices.Values, slices.Sorted, maps.Keys, strings.Lines. Справка: разделы 1–4 и вопросы 1–3, 5, 6 раздела 8',
    links: ['g-iterators', 'c37'], refs: [BLOG]
  }],
  ['Сб', 'w4-sat-8', 'w4-sat-1', {
    text: 'W4-5 свои итераторы: Set.All, Filter, Take, NumberedLines — ленивые, останавливаются по break, обходятся повторно. Проговор (записать)',
    links: ['p-iterseq', 'g-iterators'], talk: 'w4-5'
  }],
  ['Сб', 'w4-sat-9', 'w4-sat-8', {
    text: 'Дополнительно: W4-6 слияние двух отсортированных потоков через iter.Pull — stop через defer',
    links: ['p-mergeseq', 'g-iterators-pull', 'c37'], optional: true
  }]
];

// Day budgets: Wednesday +15 (the guide right after generics), Saturday +30 (W4-5; W4-6 is optional and not
// counted) — week 4: 630 → 675; Thursday of week 7 +20 — the kata Д2.4 is required now — week 7: 675 → 695.
export const MINUTES = [['w4', 'Ср', 90, 105], ['w4', 'Сб', 240, 270], ['w7', 'Чт', 90, 110]];

export const ACCEPT = {
  'w4-wed-5': 'Без подсказки: что такое `iter.Seq` и `iter.Seq2`; что вернёт `yield` после `break` и с какой паникой упадёт итератор, который это не проверит; в каком порядке сработают `defer` итератора и `defer` из тела при `return`; почему ключи map выводят через `slices.Sorted(maps.Keys(m))`. Вопросы 1–3, 5 и 6 раздела 8 справки — ответ до раскрытия.',
  'w4-sat-8': 'W4-5 зелёный на сервере; без подсказки объяснено, почему `Take` не просит у источника лишнего значения, почему `Filter` ленивый и почему `NumberedLines` можно обойти дважды, а `strings.Lines` — нет. Проговор записан.',
  'w4-sat-9': 'W4-6 зелёный; объяснено, зачем `stop` через `defer` сразу после `iter.Pull` и что будет без него.'
};

// Model answers: [new ID, after this ID].
export const MODEL_ANSWERS = [
  ['w4-wed-5', 'w4-wed-2', {
    hook: 'Push iterator: range passes the body as yield; false means stop.',
    en: 'Since Go 1.23 a for-range loop can range over a function. An iterator such as iter.Seq of V is a function that takes yield and calls it for every value; the loop body becomes that yield function. When the body breaks or returns, yield returns false, and the iterator must return at once, which runs its deferred cleanup. If it calls yield again, the runtime panics. Standard adapters cover the common cases: slices.Values, maps.Keys, and slices.Sorted, which collects and sorts, for example to print map keys in a stable order.'
  }],
  ['w4-sat-8', 'w4-thu-2', {
    hook: 'Check yield, keep per-run state inside, read the source lazily.',
    en: 'Each adapter returns a function that takes yield. I check what yield returns and stop on false, so a break in the consumer never makes the runtime panic. I read the source only as far as the consumer goes: Take returns right after the n-th value instead of asking for one more. And I keep the state of one run, such as a counter or the strings.Lines iterator, inside the returned function, so the same iterator can be ranged over again from the start.'
  }]
];

// Two steps, as w4-1 and w4-4: the trainer with voice takes talks of three steps and more.
export const TALK = ['w4-5', 'w4-4', {
  title: 'W4-5. Iterators',
  approach: 'Each function returns a closure that takes yield. I check what yield returns and return on false, and I keep the state of one run, like the counter in Take or the strings.Lines iterator, inside that closure, so the iterator can be ranged over again.',
  edge: 'Take with zero or a negative n yields nothing and never starts the source; a text without a final newline still gives its last line, and an empty text gives no lines.'
}];

// Week 4 as a whole: title, goal, done and one more question in selfCheck and english.
export const WEEK4 = {
  title: ['Идиомы Go II: slice, map, строки, generics, тесты', 'Идиомы Go II: slice, map, строки, generics, итераторы, тесты'],
  goal: ['писать table-driven тесты и простой generic-код, объясняя всё вслух.', 'писать table-driven тесты, простой generic-код и свои итераторы, объясняя всё вслух.'],
  done: ['CLI txsum покрыт тестами; LC 3, 15, 739', 'CLI txsum покрыт тестами; W4-5 (итераторы) зелёный на сервере; LC 3, 15, 739'],
  selfCheck: 'Что вернёт yield после break и что сделает рантайм, если итератор вызовет его ещё раз?',
  english: 'How do iterators work in Go 1.23, and what happens when the loop breaks early?'
};

// Neighbouring texts. [file, from, to, where]
export const EDITS = [
  ['data/plan.js',
    '{ id: "w6-thu-4", text: "По желанию, Deep Dive: стек и регистры, work stealing, runnext, устройство каналов и selectgo, аллокатор, write barrier, weak/unique, итераторы", links: ["c3", "c4", "c5", "c6", "c9", "c11", "c16", "c17", "c19", "c25", "c28", "c36", "c37", "sim1", "sim4"], optional: true }',
    '{ id: "w6-thu-4", text: "По желанию, Deep Dive: стек и регистры, work stealing, runnext, устройство каналов и selectgo, аллокатор, write barrier, weak/unique, iter.Pull изнутри: coro", links: ["c3", "c4", "c5", "c6", "c9", "c11", "c16", "c17", "c19", "c25", "c28", "c36", "c37", "sim1", "sim4", "g-iterators-pull"], optional: true }',
    'w6-thu-4: the Deep Dive names what is left for it after week 4'],
  ['data/plan.js',
    '{ id: "w7-thu-3", text: "Ката Д2.4 (20 мин, по желанию): строки потоком через iter.Seq2 — break закрывает rows, ошибка последней парой", links: ["d2-4", "p-rowsiter", "c47"], optional: true }',
    '{ id: "w7-thu-3", text: "Ката Д2.4 (20 мин): строки потоком через iter.Seq2 — break закрывает rows, ошибка последней парой; приём — из W4-5", links: ["d2-4", "p-rowsiter", "c47", "g-iterators"] }',
    'w7-thu-3: Д2.4 is required once the topic comes before week 7'],
  ['data/tracks.js',
    'id: "d2-4", label: "Д2.4", title: "Итератор `iter.Seq2`: строки потоком", minutes: 20, optional: true,',
    'id: "d2-4", label: "Д2.4", title: "Итератор `iter.Seq2`: строки потоком", minutes: 20,',
    'd2-4: required'],
  ['data/tracks.js',
    'объяснено, что после `break` вызов `yield` возвращает `false` и запускает `defer rows.Close()` итератора",',
    'объяснено, что после `break` вызов `yield` возвращает `false`, итератор делает `return` и срабатывает его `defer rows.Close()`",',
    'd2-4: it is the iterator that returns, yield only reports false'],
  ['data/tracks.js',
    '            links: ["p-rowsiter", "c47"],\n            refs: [{ t: "iter: Seq2", u: "https://pkg.go.dev/iter@go1.27.3#Seq2" }]',
    '            links: ["p-rowsiter", "c47", "g-iterators"],\n            refs: [{ t: "iter: Seq2", u: "https://pkg.go.dev/iter@go1.27.3#Seq2" }]',
    'd2-4: the guide'],
  ['data/practice.js',
    '"Сделай Each через итератор Go 1.23: func (s *Set[T]) All() iter.Seq[T]."',
    '"Сравни Each(f func(T)) и All() iter.Seq[T] из W4-5: как остановить обход на первом найденном?"',
    'p-generics: the iterator is task W4-5 now'],
  ['data/practice.js',
    '"Результат yield проигнорирован → break потребителя даёт panic: range function continued iteration after function for loop body returned false."',
    '"Результат yield проигнорирован → break потребителя даёт panic: runtime error: range function continued iteration after function for loop body returned false."',
    'p-rowsiter: the exact panic text']
];

// «Seq» is read «seek» (src/iter/iter.go); only these keys, not the shared WORDS: c54 says «Seq Scan» of EXPLAIN.
export const SPEECH = {
  'card:c37:short': [['A push iterator, iter dot Seq, calls yield', 'A push iterator, iter dot seek, calls yield']],
  'plan:w4-wed-5': [['An iterator such as iter dot Seq of V is', 'An iterator such as iter dot seek of V is']]
};
