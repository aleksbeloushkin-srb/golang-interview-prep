// v103: the sync track page (#/practice/track-sync) without its steps: the steps come from tasks-a.mjs and
// tasks-b.mjs (forks A and B). Versions are checked against api/go1.*.txt of Go 1.27.3.
export const TRACK_ID = 'track-sync';

export const TRACK = {
  title: 'Трек: sync',
  intro: [
    'Пакет `sync`, `sync/atomic` и `golang.org/x/sync` — по одному примитиву на кату: неправильный код, тест, который делает его последствие воспроизводимым, исправление. Те же каты стоят в днях плана недель 5–10; здесь они подряд, чтобы пройти тему целиком или вспомнить её перед собеседованием.',
    'Каждая ката С1–С8 — задача практикума с проверкой на сервере и запуском у себя в go-prep. Вариации В1–В4 — только локально: в шаге — неправильный код, тест, который его ловит, пишешь сам. Какой примитив когда выбирать — карточка C74.'
  ],
  rules: [
    ['Без подсказок', 'пиши с чистого листа; подсказки задачи — после своей попытки'],
    ['На время', '15–25 минут на кату, 10–15 — на вариацию'],
    ['Вслух по-английски', 'Clarify → Approach → Complexity → Edge cases & tests'],
    ['Готово, когда', '`go test -race` зелёный; на вопрос «что защищает этот примитив и что он не защищает» есть по одному предложению'],
    ['`-race` молчит', 'гонка данных — не всё: потерянное обновление на атомиках и неатомарную группу операций ловит только итог теста, взаимную блокировку — таймаут'],
    ['synctest и мьютекс', '`synctest` видит сон на `Cond`, на канале и `select` — если канал создан в пузыре, на `WaitGroup` — если `Add` вызван в пузыре; на `sync.Mutex` — нет: взаимную блокировку мьютексов ловит таймаут теста (`-timeout`)'],
    ['Вариация', 'после решения — одно изменённое условие из шага']
  ],
  versions: [
    ['`Mutex.TryLock`', 'с 1.18; нужен редко — чаще это признак, что блокировку держат слишком долго'],
    ['Типы `atomic.Int64`, `atomic.Bool`, `atomic.Pointer[T]`', 'с 1.19; до них — функции `atomic.AddInt64` и `atomic.Value` без типа'],
    ['`sync.OnceFunc`, `OnceValue`, `OnceValues`', 'с 1.21'],
    ['`sync.Map.Clear`, `atomic.AndInt32`…`OrUintptr` и методы `And`/`Or` у целочисленных типов', 'с 1.23'],
    ['`sync.WaitGroup.Go`, `testing/synctest`', 'с 1.25; на 1.24 — `Add(1)` и `defer Done()`, `synctest` — только как эксперимент'],
    ['`golang.org/x/sync`', 'не стандартная библиотека: `singleflight` и `semaphore` — модуль `x/sync`, версия в `go.mod` (в катах — v0.18.0)']
  ],
  blocks: [
    { id: 's1', title: 'Блок 1. atomic и Mutex', refs: [{ t: 'Package sync/atomic', u: 'https://pkg.go.dev/sync/atomic' }, { t: 'The Go Memory Model', u: 'https://go.dev/ref/mem' }], steps: ['s1-1', 's1-2'] },
    { id: 's2', title: 'Блок 2. RWMutex и Once', refs: [{ t: 'Package sync', u: 'https://pkg.go.dev/sync' }], steps: ['s2-1', 's2-2'] },
    { id: 's3', title: 'Блок 3. Cond: ждать условия в цикле', refs: [{ t: 'sync.Cond', u: 'https://pkg.go.dev/sync#Cond' }, { t: 'Package testing/synctest', u: 'https://pkg.go.dev/testing/synctest' }], steps: ['s3-1'] },
    { id: 's4', title: 'Блок 4. Снимки и ленивые значения', refs: [{ t: 'atomic.Pointer', u: 'https://pkg.go.dev/sync/atomic#Pointer' }, { t: 'sync.OnceValue', u: 'https://pkg.go.dev/sync#OnceValue' }], steps: ['s4-1'] },
    { id: 's5', title: 'Блок 5. sync.Map и Pool: когда нет', refs: [{ t: 'sync.Map', u: 'https://pkg.go.dev/sync#Map' }, { t: 'sync.Pool', u: 'https://pkg.go.dev/sync#Pool' }], steps: ['s5-1'] },
    { id: 's6', title: 'Блок 6. Схлопывание запросов и вес', refs: [{ t: 'Package singleflight', u: 'https://pkg.go.dev/golang.org/x/sync/singleflight' }, { t: 'Package semaphore', u: 'https://pkg.go.dev/golang.org/x/sync/semaphore' }], steps: ['s6-1', 's6-2'] },
    { id: 's7', title: 'Блок 7. Повторение: вариации', steps: ['s7-1', 's7-2', 's7-3', 's7-4'] }
  ]
};

// Short name for the track tag in the practice index is the title; review code is verbatim from these files.
export const REVIEW_FIXTURES = ['v1', 'v2', 'v3', 'v4'].map(v => `docs/verification/fixtures/sync-track/${v}/wrong.go.txt`);
