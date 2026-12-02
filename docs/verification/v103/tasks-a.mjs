// v103, the sync track: texts of the katas С1–С4 (practice tasks W5-6…W5-9) and the variations В1–В2.
// Code lives in fixtures/practice/{peak,registry,rwcache,lazyload} and fixtures/sync-track/{v1,v2};
// the insertion script takes the code from there and the texts from here.

// Practice tasks, without planTasks: the insertion script derives them from the plan items that link a task.
export const PRACTICE = [
  {
    id: 'p-peak', code: 'W5-6', week: 5,
    title: 'Максимум из многих горутин: CAS-цикл на atomic.Int64', titleEN: 'A peak from many goroutines: a CAS loop on atomic.Int64',
    goalRU: 'Хранить наибольшее из значений, которые присылают многие горутины, только средствами sync/atomic и не терять ни одного обновления — и увидеть, почему «прочитать, сравнить, записать» — три шага, а не одна атомарная операция.',
    contractRU: [
      'Peak хранит наибольшее из значений, переданных в Observe; значения неотрицательные, нулевой Peak готов к работе и хранит 0.',
      'Observe(x) и Load() безопасны из многих горутин; только sync/atomic — тип atomic.Int64 (Go 1.19+), без мьютекса.',
      'После всех Observe значение точно равно максимуму: ни одно обновление не теряется.',
      'Тест: 8 горутин по 2000 значений, 50 раундов; итог сравнивается с известным максимумом.'
    ],
    contractEN: [
      'Peak keeps the largest value passed to Observe; values are non-negative, and the zero Peak is ready to use and holds 0.',
      'Observe(x) and Load() are safe from many goroutines; only sync/atomic — the atomic.Int64 type (Go 1.19+), no mutex.',
      'After all Observe calls the value is exactly the maximum: no update is lost.',
      'The test runs 8 goroutines with 2000 values each, 50 rounds, and compares the result with the known maximum.'
    ],
    links: ['c20', 'c2', 'sim5'],
    katas: ['s1-1'],
    refs: [
      { t: 'sync/atomic: Int64.CompareAndSwap', u: 'https://pkg.go.dev/sync/atomic@go1.27.3#Int64.CompareAndSwap' },
      { t: 'The Go Memory Model: Atomic Values', u: 'https://go.dev/ref/mem#atomic' }
    ],
    hints: [
      'Load, сравнение и Store по отдельности атомарны, а вместе — нет: между Load и Store другая горутина успевает записать большее значение, и Store его затрёт.',
      'CompareAndSwap(old, new) записывает new, только если значение всё ещё old, и сообщает, получилось ли. Не получилось — значение изменили: прочитай снова и повтори.',
      'Выход из цикла — когда x не больше текущего значения (записывать нечего) или CAS удался.',
      '-race эту ошибку не видит: все обращения атомарные, гонки данных нет. Это race condition без data race (c2) — ловит только итог теста.'
    ],
    talkEN: 'Observe raises a shared maximum from many goroutines without a mutex. Loading the value, comparing and storing are three separate steps: two goroutines can both read five, one stores nine, the other stores seven, and nine is lost. The race detector stays silent, because every access is atomic; the bug is a lost update, not a data race. A compare-and-swap loop fixes it: read the current value, return if x is not larger, otherwise swap only if the value is still the one I read. If another goroutine got there first, I read again. An atomic operation is indivisible on one variable and orders memory like a lock, but it cannot make several variables change together; for that I need a mutex, or one atomic pointer to an immutable value.',
    invariantsRU: [
      'Значение меняется только через `CompareAndSwap`: запись проходит, лишь если с момента чтения его никто не изменил.',
      'Цикл повторяется, пока `x` больше текущего значения и CAS не удался; меньшее значение не пишется никогда.',
      'Мьютекса нет: всё состояние — одно `atomic.Int64`.'
    ],
    pitfalls: [
      'if x > p.v.Load() { p.v.Store(x) } — две горутины читают 5, одна пишет 9, другая 7: максимум 7, а -race молчит.',
      'Одна попытка CompareAndSwap без цикла — проигравшая горутина молча теряет своё значение.',
      'Перевёрнутое сравнение в условии выхода — максимум не растёт, а меньшие значения перезаписывают большие.',
      'Копия Peak после первого использования — независимое значение: atomic-типы, как и мьютекс, не копируют.'
    ],
    followUps: [
      'Минимум и максимум вместе, согласованной парой: хватит ли двух atomic.Int64 или нужен atomic.Pointer к неизменяемой паре (С6)?',
      'Вариация: счётчик событий на обычном int64 — n++ из 100 горутин, -race показывает DATA RACE. Почему для счётчика хватает atomic.Int64.Add без цикла, а для максимума — нет?',
      'Когда горутина-владелец с каналом (как в W5-4) удобнее CAS-цикла?'
    ],
    fixture: 'docs/verification/fixtures/practice/peak',
    names: { starter: 'peak.go', tests: 'peak_test.go', solution: 'peak.go' }
  },
  {
    id: 'p-registry', code: 'W5-7', week: 5,
    title: 'Реестр под мьютексом: Unlock на каждом пути', titleEN: 'A registry under a mutex: Unlock on every path',
    goalRU: 'Защитить map мьютексом так, чтобы ни ошибка, ни копия значения, ни забытая блокировка не оставили реестр сломанным: Lock и сразу defer Unlock, ресивер-указатель, ошибка с %w.',
    contractRU: [
      'Registry — имена с ID; Add(name, id) и Len() безопасны из многих горутин.',
      'Повторное имя — ошибка, которая оборачивает ErrExists (проверка errors.Is); реестр работает дальше.',
      'Методы — на указателе: Registry с мьютексом не копируется.',
      'Unlock — на каждом пути выхода, в том числе с ошибкой: следующий Add не должен ждать вечно.'
    ],
    contractEN: [
      'Registry maps names to IDs; Add(name, id) and Len() are safe from many goroutines.',
      'A repeated name is an error that wraps ErrExists (checked with errors.Is), and the registry keeps working.',
      'Pointer receivers: a Registry with a mutex is not copied.',
      'Unlock on every return path, including the error: the next Add must not wait forever.'
    ],
    links: ['c21', 'c55', 'c15', 'q8'],
    katas: ['s1-2'],
    refs: [
      { t: 'sync: Mutex', u: 'https://pkg.go.dev/sync@go1.27.3#Mutex' },
      { t: 'Effective Go: Defer', u: 'https://go.dev/doc/effective_go#defer' }
    ],
    hints: [
      'r.mu.Lock() и сразу defer r.mu.Unlock() — тогда return с ошибкой не оставит мьютекс запертым.',
      'Ресивер-значение копирует всю структуру вместе с мьютексом: каждый вызов запирает свою копию, а map у копий общая — защиты нет. go vet (copylocks) это видит, но go test этой проверки не запускает.',
      'Len — тоже под мьютексом: чтение map во время записи — гонка данных.',
      'Ошибку собери через fmt.Errorf с %w и ErrExists: вызывающий проверит её errors.Is, а текст назовёт имя.'
    ],
    talkEN: 'The registry is a map guarded by one mutex. Add locks and immediately defers the unlock, so the early return for a duplicate name cannot leave the mutex locked; otherwise the next caller waits forever. The methods have pointer receivers: a value receiver copies the struct with its mutex, every call locks its own copy, and the map underneath is still shared, so the protection is gone. The race detector shows it at run time, and go vet catches the copy before that. A duplicate is an error that wraps a sentinel, so callers can branch with errors dot Is. Under the lock I only touch the map: no logging, no network calls, nothing slow.',
    invariantsRU: [
      '`Lock` и сразу `defer Unlock` — в `Add` и `Len`: ни один путь выхода не оставляет мьютекс запертым.',
      'Все методы — на `*Registry`: мьютекс не копируется.',
      'Повторное имя не меняет старый ID и возвращает ошибку с `%w` на `ErrExists`.'
    ],
    pitfalls: [
      'return с ошибкой до Unlock без defer → следующий Add ждёт вечно.',
      'func (r Registry) Add — копия мьютекса: блокировка ничего не защищает, -race видит гонку на map.',
      'Add без блокировки → fatal error: concurrent map writes или DATA RACE.',
      'Повторный Lock в той же горутине — например, Add вызывает Len под той же блокировкой → взаимная блокировка: sync.Mutex не реентерабельный.'
    ],
    followUps: [
      'Добавь лимит размера: Add проверяет Len() — что сломается и как разделить на публичный метод с блокировкой и внутренний без неё (как в С3)?',
      'Реестр у горутины-владельца с каналом запросов — когда это проще мьютекса?',
      'Почему запись в лог или внешний вызов под блокировкой — плохая идея?'
    ],
    fixture: 'docs/verification/fixtures/practice/registry',
    names: { starter: 'registry.go', tests: 'registry_test.go', solution: 'registry.go' }
  },
  {
    id: 'p-rwcache', code: 'W5-8', week: 5,
    title: 'Кэш под RWMutex: без повторного RLock', titleEN: 'A cache under RWMutex: no second RLock',
    goalRU: 'Сделать кэш на sync.RWMutex, который читают многие горутины и изредка пишет одна, — и не попасть во взаимную блокировку, когда метод под RLock зовёт другой метод, который берёт RLock ещё раз.',
    contractRU: [
      'Cache с Get, GetOrDefault, Set и Len безопасен из многих горутин: чтения — под RLock, запись — под Lock.',
      'Set и Get даны; GetOrDefault и Len — твои.',
      'Метод, который уже держит RLock, не берёт его повторно: ждущий Lock не пускает новых читателей, и второй RLock ждёт писателя, а писатель — первый RLock.',
      'Продолжение W5-5: там инвариант под RWMutex, здесь — блокировка без повторного захвата.'
    ],
    contractEN: [
      'Cache with Get, GetOrDefault, Set and Len is safe from many goroutines: reads under RLock, writes under Lock.',
      'Set and Get are given; GetOrDefault and Len are yours.',
      'A method that already holds RLock does not take it again: a waiting Lock keeps new readers out, so the second RLock waits for the writer, and the writer waits for the first RLock.',
      'Continues W5-5: there the invariant is under RWMutex, here the lock is never taken twice.'
    ],
    links: ['c21', 'c55', 'q8'],
    katas: ['s2-1'],
    refs: [
      { t: 'sync: RWMutex', u: 'https://pkg.go.dev/sync@go1.27.3#RWMutex' }
    ],
    hints: [
      'Соблазн — вызвать Get внутри GetOrDefault. Get берёт RLock, а GetOrDefault уже держит его: второй RLock встанет за ждущим писателем.',
      'Выход — неэкспортируемый get без блокировки: он ожидает, что блокировку держит вызывающий. Публичные методы блокируют, внутренние — нет.',
      'Len — тоже чтение map: под RLock.',
      'Тест гоняет читателей и писателя одновременно: взаимная блокировка срабатывает, когда писатель встаёт в очередь между двумя RLock одного читателя. Ожидание на sync.RWMutex synctest не видит, поэтому тест ждёт 5 с.'
    ],
    talkEN: 'A read-write mutex lets many readers in at once and gives a writer exclusive access. Its documentation forbids recursive read locking: once a writer is waiting, new read locks wait for it, so that writers are not starved. If GetOrDefault holds a read lock and calls Get, which takes another one, and a writer arrives between the two, the reader waits for the writer and the writer waits for the reader. So I keep an unexported get that expects the caller to hold the lock: public methods lock, internal ones do not. A read-write mutex is not always faster than a plain one; with short critical sections its extra bookkeeping can cost more, so I measure before choosing it.',
    invariantsRU: [
      'Каждый публичный метод берёт блокировку один раз: `Set` — `Lock`, остальные — `RLock`.',
      '`GetOrDefault` читает через внутренний `get` под своим `RLock`, а не через `Get`.',
      'map читается и пишется только под блокировкой, в том числе в `Len`.'
    ],
    pitfalls: [
      'GetOrDefault под RLock зовёт Get → второй RLock за ждущим писателем: стоят все.',
      'Set под RLock → запись идёт параллельно с читателями: DATA RACE.',
      'Get или Len без блокировки → гонка с Set.',
      'Считать, что RWMutex всегда быстрее Mutex: при коротких секциях он может проиграть — замерь у себя.'
    ],
    followUps: [
      'Бенчмарк Mutex против RWMutex при 90% чтений с разным -cpu: где RWMutex выигрывает, а где нет? Цифры — только свои.',
      'Вариация: верни в GetOrDefault вызов Get, запусти тест с -timeout 5s и найди в дампе горутин строку, где читатель ждёт второй RLock.',
      'Когда sync.Map лучше map под RWMutex (С7)?'
    ],
    fixture: 'docs/verification/fixtures/practice/rwcache',
    names: { starter: 'rwcache.go', tests: 'rwcache_test.go', solution: 'rwcache.go' }
  },
  {
    id: 'p-lazyload', code: 'W5-9', week: 5,
    title: 'Ленивая загрузка: одна на всех и повтор после ошибки', titleEN: 'Lazy loading: one load for all callers, a retry after an error',
    goalRU: 'Загрузить конфиг при первом обращении так, чтобы одновременные вызовы ждали одну загрузку, а неудачная загрузка не запоминалась навсегда, — и понять, почему sync.Once здесь не подходит как есть.',
    contractRU: [
      'Lazy.Get() загружает конфиг при первом вызове; одновременные вызовы ждут одну загрузку: загрузчик вызывается один раз на успех.',
      'Если загрузка вернула ошибку, её получает вызвавший, а следующий Get пробует снова.',
      'После успеха Get возвращает сохранённый конфиг и загрузчик больше не вызывает.',
      'Одной фразой: почему sync.Once здесь не подходит как есть.'
    ],
    contractEN: [
      'Lazy.Get() loads the config on the first call; concurrent calls wait for one load: the loader runs once per success.',
      'If the load returns an error, the caller gets it, and the next Get tries again.',
      'After a success Get returns the stored config and does not call the loader again.',
      'In one sentence: why sync.Once alone does not fit here.'
    ],
    links: ['c22', 'q13'],
    katas: ['s2-2'],
    refs: [
      { t: 'sync: Once', u: 'https://pkg.go.dev/sync@go1.27.3#Once' },
      { t: 'sync: OnceValues', u: 'https://pkg.go.dev/sync@go1.27.3#OnceValues' }
    ],
    hints: [
      'Мьютекс и флаг loaded: проверка флага, загрузка и запись результата — под одной блокировкой.',
      'Флаг ставь только после успеха: тогда ошибка не запоминается и следующий Get загрузит снова.',
      'sync.Once считает работу сделанной, даже если функция вернула ошибку или запаниковала, — повтора не будет. OnceValues (Go 1.21+) тоже запоминает ошибку навсегда.',
      'Проверять обычный bool без блокировки («double-checked locking») нельзя — это гонка данных. Быстрый путь sync.Once — atomic.Bool, а не bool (В1).'
    ],
    talkEN: 'Get loads the config on first use, and concurrent callers share that one load. I hold a mutex across the check, the load and the store, so while one goroutine loads, the others wait and then read the stored result. The loaded flag is set only after a successful load: a failed load is not remembered, and the next call tries again. sync dot Once would not fit as it is: once Do has run, it never runs again, even if the function failed, so a config server that was down for a minute would break the service until a restart. Holding the lock during the load is fine at startup; for a slow load under traffic I would let callers stop waiting, with a single-flight group.',
    invariantsRU: [
      'Проверка `loaded`, загрузка и запись результата — под одним `l.mu`.',
      '`loaded` ставится только после успешной загрузки.',
      'После успеха загрузчик больше не вызывается.'
    ],
    pitfalls: [
      'if l.loaded { … } без блокировки → гонка и двойная загрузка.',
      'sync.Once или флаг, поставленный до проверки ошибки, запоминают неудачу: сервер конфигов поднялся, а Get до перезапуска возвращает старую ошибку.',
      'Загрузка вне блокировки — проверил, отпустил, загрузил → несколько загрузок одновременно.',
      'Под блокировкой ждут все: если загрузка долгая, а вызывающих много, им нужна возможность перестать ждать — singleflight с DoChan (С8).'
    ],
    followUps: [
      'Нужен ли повтор, если это конфиг при старте сервиса? Когда OnceValues с запомненной ошибкой — правильное поведение (В4)?',
      'Вызывающий отменил ctx, а загрузка идёт: как не держать его до конца — DoChan у singleflight (С8).',
      'Загрузчик паникует: что станет с мьютексом и с теми, кто ждёт, — и почему defer Unlock здесь обязателен?'
    ],
    fixture: 'docs/verification/fixtures/practice/lazyload',
    names: { starter: 'lazyload.go', tests: 'lazyload_test.go', solution: 'lazyload.go' }
  }
];

// Plan items by track step: the insertion script adds the ID and the day. С1 and С2 stand on Thursday of
// week 5, С3 and С4 on Saturday of week 5.
export const PLAN_TEXT = {
  's1-1': { text: 'Ката С1 (15 мин): максимум из многих горутин — CAS-цикл на atomic.Int64; -race молчит, ошибку ловит итог', links: ['s1-1', 'p-peak', 'c20', 'sim5'] },
  's1-2': { text: 'Ката С2 (20 мин): реестр под мьютексом — Unlock на пути ошибки, ресивер-указатель, ошибка с %w', links: ['s1-2', 'p-registry', 'c21', 'q8'] },
  's2-1': { text: 'Ката С3 (20 мин): кэш под RWMutex — без повторного RLock: ждущий писатель не пускает новых читателей', links: ['s2-1', 'p-rwcache', 'p-safecache', 'c21'] },
  's2-2': { text: 'Ката С4 (25 мин): ленивая загрузка — одна на всех, повтор после ошибки; почему не sync.Once', links: ['s2-2', 'p-lazyload', 'c22'] }
};

// С1 and С2 take 35 minutes on Thursday of week 5, 15 of them from the item «Ловушки sync»: the repeated Lock
// and the forgotten Unlock are now in С2. The links stay as they are.
export const THURSDAY_NOTE = {
  id: 'w5-thu-3',
  from: 'Ловушки sync: копия WaitGroup, повторный Lock, double-checked locking, указатель из защищённой map; deadlock, livelock и starvation (диаграмма 11); Cond: Signal вместо Broadcast, if вместо for',
  text: 'Ловушки sync по задачам quiz: копия WaitGroup, повторный Lock (q8), double-checked locking, указатель из защищённой map; deadlock, livelock и starvation (диаграмма 11); Cond: Signal вместо Broadcast, if вместо for. В коде повторный Lock и забытый Unlock — в кате С2',
  minutesSaved: 15
};

// «Готово, когда» for the plan items. Without an entry the plan shows doneWhen of the track step.
export const ACCEPTANCE = {
  's1-1': 'Тесты на сервере зелёные под -race; до запуска объяснено, почему Load и Store по отдельности теряют обновление, а -race молчит; одной фразой — почему atomic упорядочивает доступ к одной переменной, но не делает атомарной группу переменных (С6).',
  's1-2': 'Тесты на сервере зелёные под -race, включая Add после ошибки; сказано, что копию мьютекса ловит go vet (copylocks), а go test этой проверки не делает; устно — почему внешний вызов под блокировкой плох.',
  's2-1': 'Тесты на сервере зелёные: читатели и писатель не встают; по документации RWMutex объяснено, почему повторный RLock блокирует при ждущем писателе; бенчмарк Mutex против RWMutex — локально, вывод без «всегда быстрее».',
  's2-2': 'Тесты на сервере зелёные: одна загрузка на 50 вызовов и повтор после ошибки; одной фразой — почему sync.Once здесь не подходит и как он устроен: быстрый путь на atomic.Bool, медленный — под мьютексом.'
};

// Steps of the track (data/tracks.js): С1–С4 in blocks s1 and s2, the variations В1 and В2 in block s7.
export const STEPS = [
  {
    id: 's1-1', label: 'С1', title: 'atomic: максимум через CAS-цикл', minutes: 15,
    whenRU: 'неделя 5, четверг',
    doneWhen: 'тест зелёный под `-race`; объяснено, почему `Load`, сравнение и `Store` теряют обновление, а `-race` молчит: гонки данных нет, есть потерянное обновление; сказано, что atomic делает неделимой операцию над одной переменной и даёт happens-before, но несколько переменных вместе не меняет — это С6',
    variation: 'счётчик событий на обычном `int64`: `n++` из 100 горутин — `-race` показывает DATA RACE; `atomic.Int64.Add` обходится без цикла, потому что прибавить можно к любому текущему значению',
    links: ['p-peak', 'c20', 'c2', 'sim5'],
    refs: [{ t: 'The Go Memory Model: Atomic Values', u: 'https://go.dev/ref/mem#atomic' }]
  },
  {
    id: 's1-2', label: 'С2', title: 'Mutex: Unlock на каждом пути, ресивер-указатель', minutes: 20,
    whenRU: 'неделя 5, четверг',
    doneWhen: 'тесты зелёные под `-race`, `Add` после ошибки не висит; сказано, что копию мьютекса ловит `go vet` (copylocks), а `go test` этой проверки не делает; устно — почему ввод-вывод и внешние вызовы под блокировкой плохи',
    variation: '`Add` проверяет лимит через `Len()` под той же блокировкой — второй `Lock` в той же горутине: `sync.Mutex` не реентерабельный, всё стоит',
    links: ['p-registry', 'c21', 'c55', 'q8'],
    refs: [{ t: 'sync: Mutex', u: 'https://pkg.go.dev/sync@go1.27.3#Mutex' }]
  },
  {
    id: 's2-1', label: 'С3', title: 'RWMutex: кэш без повторного RLock', minutes: 20,
    whenRU: 'неделя 5, суббота',
    doneWhen: 'тесты зелёные: читатели и писатель не встают; объяснено по документации `RWMutex`, почему повторный `RLock` блокирует при ждущем писателе; бенчмарк Mutex против RWMutex при 90% чтений — локально, без вывода «всегда быстрее»',
    variation: 'верни в `GetOrDefault` вызов `Get`, запусти тест с `-timeout 5s` и найди в дампе горутин читателя, который ждёт второй `RLock`',
    links: ['p-rwcache', 'p-safecache', 'c21', 'c55'],
    refs: [{ t: 'sync: RWMutex', u: 'https://pkg.go.dev/sync@go1.27.3#RWMutex' }]
  },
  {
    id: 's2-2', label: 'С4', title: 'Once и ленивая загрузка с повтором после ошибки', minutes: 25,
    whenRU: 'неделя 5, суббота',
    doneWhen: 'тесты зелёные: одна загрузка на 50 вызовов, повтор после ошибки; одной фразой — почему `sync.Once` здесь не подходит; названо, как он устроен: быстрый путь на `atomic.Bool`, медленный — под мьютексом (В1)',
    variation: 'то же на `sync.OnceValues` — тест «повтор после ошибки» падает: ошибка запомнена навсегда',
    links: ['p-lazyload', 'c22', 'q13'],
    refs: [{ t: 'sync: Once', u: 'https://pkg.go.dev/sync@go1.27.3#Once' }]
  },
  {
    id: 's7-1', label: 'В1', title: 'Свой Once на atomic.Bool', minutes: 10,
    whenRU: 'неделя 8, суббота',
    doneWhen: 'написан тест «второй вызов ждёт конца `f`» — медленная `f` и два вызова параллельно: на неправильном коде он падает, на своём `Once` зелёный; объяснено, зачем в `sync.Once` медленный путь под мьютексом и почему флаг ставится только после `f`',
    variation: 'флаг через `CompareAndSwap(false, true)` и вызов `f` — именно такую реализацию комментарий в `sync/once.go` называет неверной: второй вызов не ждёт конца `f`',
    links: ['p-lazyload', 'c22', 'c20'],
    refs: [{ t: 'Go 1.27.3: src/sync/once.go', u: 'https://go.googlesource.com/go/+/refs/tags/go1.27.3/src/sync/once.go' }],
    review: [
      {
        title: 'Once на одном флаге',
        question: 'Две горутины вызывают `Do(f)` одновременно; `f` готовит значение, которым пользуются после `Do`. Что увидит вторая горутина и как это исправить?',
        code: '// Once runs f once.\ntype Once struct {\n\tdone atomic.Bool\n\tmu   sync.Mutex\n}\n\n// Do calls f if no call of Do has run it yet. The flag is set before f runs,\n// so a second caller sees it and returns while f is still working.\nfunc (o *Once) Do(f func()) {\n\tif !o.done.Load() {\n\t\to.done.Store(true)\n\t\tf()\n\t}\n}',
        answer: 'Флаг ставится до `f`: вторая горутина видит `done == true` и возвращается сразу, пока первая ещё внутри `f`, — значение не готово. К тому же между `Load` и `Store` обе могут увидеть `false` и вызвать `f` дважды. Исправление — как в `sync.Once`: быстрый путь `if o.done.Load() { return }`, медленный под `o.mu`: снова проверить флаг, вызвать `f` и только потом `o.done.Store(true)` (через `defer`, чтобы флаг встал и при панике).'
      }
    ]
  },
  {
    id: 's7-2', label: 'В2', title: 'Два мьютекса: перевод A→B и B→A', minutes: 15,
    whenRU: 'неделя 8, суббота',
    doneWhen: 'написан тест: 5000 встречных переводов в каждую сторону под `-race` с таймаутом 2 с — на неправильном коде виснет до таймаута, после исправления зелёный, сумма балансов прежняя; блокировки берутся по возрастанию ID, как в W8-1',
    variation: 'перевод самому себе: с порядком по ID второй `Lock` того же мьютекса — взаимная блокировка; проверка `from == to` в начале',
    links: ['p-transfers', 'c55', 'q41'],
    review: [
      {
        title: 'Встречные переводы',
        question: 'Одна горутина переводит A→B, другая B→A, тысячи раз. Почему тест виснет, и почему `-race` ничего не сообщает?',
        code: 'func Transfer(from, to *Account, amount int64) {\n\tfrom.mu.Lock()\n\tdefer from.mu.Unlock()\n\tto.mu.Lock()\n\tdefer to.mu.Unlock()\n\tfrom.balance -= amount\n\tto.balance += amount\n}',
        answer: 'Первая горутина держит A и ждёт B, вторая держит B и ждёт A — взаимная блокировка: порядок захвата зависит от направления перевода. Гонки данных нет — все обращения под мьютексами, поэтому `-race` молчит; виснет тест, ожидание на `sync.Mutex` synctest не видит, его ловит таймаут. Исправление — брать мьютексы в одном порядке для любой пары: сначала счёт с меньшим ID.'
      }
    ]
  }
];
