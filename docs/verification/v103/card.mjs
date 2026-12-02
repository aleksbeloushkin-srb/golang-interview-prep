// v103: card c74 «Какой примитив sync выбрать» (module m3). One table-like choice for the primitives the sync track
// trains; versions checked against api/go1.*.txt and the sources of Go 1.27.3 and golang.org/x/sync v0.18.0.
// The code field is docs/verification/fixtures/c74/main.go, byte for byte.
import { readFileSync } from 'node:fs';

const code = readFileSync(new URL('../fixtures/c74/main.go', import.meta.url), 'utf8').replace(/\n+$/, '');

export const CARD = {
  id: 'c74',
  mod: 'm3',
  modName: '3. Channels, Select & Sync',
  level: 'senior',
  levelLabel: '🟡 Senior (Runtime)',
  simId: null,
  qEN: 'Mutex, RWMutex, atomic, Once, Cond, sync.Map, Pool, singleflight or a channel — how do you choose a sync primitive?',
  qRU: 'Mutex, RWMutex, atomic, Once, Cond, sync.Map, Pool, singleflight или канал — как выбрать примитив синхронизации?',
  shortEN: 'Goroutines in a service share state, and Go gives one tool per shape of that sharing. Start with who owns the data. If one goroutine owns it and others send it work, use a channel. If several goroutines update a few fields together, use a Mutex; an RWMutex helps only when long reads dominate. A single counter or a pointer to an immutable snapshot fits atomic. Once or OnceValue runs initialization once, Cond waits for state that keeps changing, Pool reuses temporary buffers, and singleflight collapses duplicate loads. A plain map with a Mutex stays the default: sync.Map wins only in two narrow cases.',
  anchorsEN: [
    'Who owns the data? One owner — a channel',
    'Fields changed together — Mutex; read-heavy — RWMutex',
    'One value or immutable snapshot — atomic',
    'Once, Cond, Pool, singleflight — one narrow job each',
    'Default: plain map plus Mutex; sync.Map — two cases'
  ],
  jvmEN: 'The Java toolbox maps closely: synchronized or ReentrantLock for Mutex, ReentrantReadWriteLock for RWMutex, AtomicLong and AtomicReference for atomic, a lazy holder for Once, Condition for Cond, Semaphore for semaphore.Weighted, and ConcurrentHashMap.computeIfAbsent for one load per key, though the value then stays in the map as a cache. Two differences bite Java developers. Go\'s Mutex is not reentrant, so a method that holds the lock must not call another method that takes it again. And sync.Map is a specialized type, not Go\'s ConcurrentHashMap: a plain map with a Mutex is the usual choice.',
  shortRU: 'Горутины сервиса делят состояние, и у Go на каждую форму такого разделения свой инструмент. Начни с вопроса, кто владеет данными. Если владеет одна горутина, а остальные присылают ей работу, — канал. Если несколько горутин вместе меняют несколько полей — Mutex; RWMutex помогает, только когда преобладают долгие чтения. Один счётчик или указатель на неизменяемый снимок — atomic. Once или OnceValue выполняет инициализацию один раз, Cond ждёт состояния, которое меняется снова и снова, Pool переиспользует временные буферы, а singleflight схлопывает одинаковые загрузки. Обычная map с Mutex — выбор по умолчанию: sync.Map выигрывает только в двух узких случаях.',
  jvmRU: 'Инструменты Java соответствуют почти один в один: synchronized или ReentrantLock — Mutex, ReentrantReadWriteLock — RWMutex, AtomicLong и AtomicReference — atomic, ленивый holder — Once, Condition — Cond, Semaphore — semaphore.Weighted, ConcurrentHashMap.computeIfAbsent — одна загрузка на ключ, только значение потом остаётся в map как кэш. Два отличия ловят джавистов. Mutex в Go не реентерабелен: метод, который держит блокировку, не может вызвать другой метод, берущий её снова. А sync.Map — специализированный тип, а не ConcurrentHashMap для Go: обычный выбор — map с Mutex.',
  detailsEN: [
    'Channel or Mutex: a channel hands over ownership — one goroutine owns the state, others send it requests, and the order of events is explicit (c15). A Mutex guards state that several goroutines change in place. Choose by the shape of the code, not by speed: a counter under a mutex is simpler than a goroutine that owns it, and a pipeline reads better with channels.',
    'Mutex is the default for a few fields that change together: the invariant lives inside one critical section. Under heavy contention a waiter that waited over 1 ms switches the mutex to starvation mode, and the lock is handed over in queue order. Traps: it is not reentrant, so a second Lock in the same goroutine deadlocks (q8); it must not be copied after first use (go vet copylocks); Unlock must run on every path, so use defer. TryLock exists since Go 1.18, and its documentation says correct uses are rare.',
    'RWMutex lets many readers or one writer hold the lock. It pays off when reads dominate and the read section is long enough for readers to really wait on each other; for a short map lookup measure before choosing it over a Mutex. Trap: once a writer waits in Lock, new RLock calls block, so a goroutine that takes RLock twice can deadlock with that writer — the documentation prohibits recursive read locking, and RLock cannot be upgraded to Lock. Data read under RLock is valid only until RUnlock (q13, q14).',
    'atomic changes one word without a lock: a counter, a flag, a pointer. The types atomic.Int64, atomic.Bool and atomic.Pointer[T] arrived in Go 1.19; the integer types got And and Or methods in Go 1.23. Each call is atomic on its own: load, compare and store as three calls can lose an update, so a maximum needs a CompareAndSwap loop. To change several fields together, build a new immutable snapshot and publish it through atomic.Pointer.',
    'Once runs initialization exactly once, and other callers wait until it returns; OnceFunc (Go 1.21) wraps it in a function, and OnceValue and OnceValues return the value, or the value and an error. None of them retries: after a failed first call OnceValues returns the same error forever, and a panic in f is repeated on every call, while Once.Do treats a panic as done. When failures must be retried, keep a Mutex and a done flag instead.',
    'Cond is for many goroutines that wait for state that changes again and again under one lock: a bounded queue, a resource pool. Wait sits in a for loop, Signal wakes one waiter and Broadcast all of them; Cond has no select and no timeout. A one-time event is simpler as a closed channel (c56, q46).',
    'sync.Map is specialized: its documentation recommends it for keys written once and read many times, or for goroutines working on disjoint sets of keys, and says most code should use a plain map with a lock. It stores any, so type safety is gone, and Clear arrived only in Go 1.23. Pool caches temporary objects to relieve the garbage collector: an item may be removed at any time without notice, so Pool is not a store for data you need back, nor a connection pool, and an object must be reset before it is used again.',
    'golang.org/x/sync adds two more. singleflight.Group runs one load per key at a time and gives its result to every caller waiting on the same key — protection from a stampede on a cache miss (c69); Forget makes the next call start a fresh load. semaphore.Weighted limits work in flight by weight: Acquire returns early when ctx is done, and waiters are served in order, so a large request is not starved by small ones. For a fixed number of slots a buffered channel or errgroup.SetLimit is often enough.'
  ],
  detailsRU: [
    'Канал или Mutex: канал передаёт владение — состоянием владеет одна горутина, остальные присылают ей запросы, и порядок событий виден явно (c15). Mutex защищает состояние, которое несколько горутин меняют на месте. Выбирай по форме кода, а не по скорости: счётчик под мьютексом проще горутины-владельца, а конвейер понятнее на каналах.',
    'Mutex — выбор по умолчанию для нескольких полей, которые меняются вместе: инвариант живёт внутри одной критической секции. При сильной конкуренции ожидающий, который ждал больше 1 мс, переводит мьютекс в режим голодания, и блокировка передаётся по очереди. Ловушки: он не реентерабелен — второй Lock в той же горутине даёт взаимную блокировку (q8); после первого использования его нельзя копировать (go vet copylocks); Unlock нужен на каждом пути — отсюда defer. TryLock есть с Go 1.18, и в его документации сказано, что верные применения редки.',
    'RWMutex пускает многих читателей или одного писателя. Он окупается, когда чтений намного больше и секция чтения достаточно длинная, чтобы читатели реально ждали друг друга; для короткого поиска в map сначала измерь, прежде чем менять им Mutex. Ловушка: как только писатель ждёт в Lock, новые RLock блокируются, поэтому горутина, взявшая RLock дважды, может встать насмерть вместе с этим писателем — документация запрещает рекурсивную блокировку на чтение, а RLock нельзя повысить до Lock. Прочитанное под RLock верно только до RUnlock (q13, q14).',
    'atomic меняет одно слово без блокировки: счётчик, флаг, указатель. Типы atomic.Int64, atomic.Bool и atomic.Pointer[T] появились в Go 1.19; у целочисленных типов методы And и Or — с Go 1.23. Атомарен каждый вызов по отдельности: чтение, сравнение и запись тремя вызовами могут потерять обновление, поэтому для максимума нужен цикл CompareAndSwap. Чтобы менять несколько полей вместе, собери новый неизменяемый снимок и опубликуй его через atomic.Pointer.',
    'Once выполняет инициализацию ровно один раз, остальные вызывающие ждут её конца; OnceFunc (Go 1.21) оборачивает его в функцию, а OnceValue и OnceValues ещё и возвращают значение или значение и ошибку. Ни один не повторяет: после неудачного первого вызова OnceValues вечно возвращает ту же ошибку, паника в f повторяется при каждом вызове, а Once.Do считает панику выполнением. Когда ошибку надо повторять, держи Mutex и флаг готовности сам.',
    'Cond — для многих горутин, которые ждут состояния, меняющегося снова и снова под одной блокировкой: ограниченная очередь, пул ресурсов. Wait стоит в цикле for, Signal будит одного ждущего, Broadcast — всех; у Cond нет select и таймаута. Одноразовое событие проще сделать закрытием канала (c56, q46).',
    'sync.Map — специализированный тип: документация советует его для ключей, которые записывают один раз и читают много, или для горутин, работающих с непересекающимися наборами ключей, и говорит, что большинству кода нужна обычная map с блокировкой. Он хранит any, так что типобезопасность теряется, а Clear появился только в Go 1.23. Pool кэширует временные объекты, чтобы разгрузить сборщик мусора: элемент может исчезнуть в любой момент без предупреждения, поэтому Pool — не хранилище данных, которые нужны снова, и не пул соединений, а объект перед повторным использованием нужно сбросить.',
    'golang.org/x/sync добавляет ещё два. singleflight.Group выполняет одну загрузку на ключ за раз и отдаёт её результат всем, кто ждёт тот же ключ, — защита от лавины запросов при промахе кэша (c69); Forget заставляет следующий вызов начать загрузку заново. semaphore.Weighted ограничивает работу в полёте по весу: Acquire возвращается раньше, если ctx отменён, а ждущие обслуживаются по очереди, так что маленькие запросы не морят голодом большой. Для фиксированного числа слотов часто хватает буферизованного канала или errgroup.SetLimit.'
  ],
  practicalRU: 'Неделя 5, четверг: каты С1 atomic (W5-6) и С2 Mutex (W5-7); суббота: С3 RWMutex (W5-8) и С4 Once (W5-9). Неделя 6, суббота: С5 Cond (W6-7). Неделя 8, суббота: С6 atomic.Pointer и OnceValue (W8-4). Неделя 9, суббота: С7 sync.Map и Pool (W9-4). Неделя 10, суббота: С8 singleflight и semaphore (W10-1). Все каты подряд — трек sync в практикуме; перед каждой назови по этой карточке, чей это случай и чем платишь.',
  code,
  versionNote: 'Пример: Go 1.25+ (WaitGroup.Go); for range по числу — Go 1.22+. atomic.Int64, atomic.Bool и atomic.Pointer — Go 1.19; OnceFunc, OnceValue и OnceValues — 1.21; Mutex.TryLock — 1.18; sync.Map.Clear и методы And/Or атомарных типов — 1.23; WaitGroup.Go — 1.25. singleflight и semaphore — golang.org/x/sync v0.18.0. Версии сверены по api/go1.*.txt и исходникам Go 1.27.3; пример выполнен на Go 1.27.3 с -race и go vet.',
  sources: [
    { title: 'sync — Go 1.27.3', url: 'https://pkg.go.dev/sync@go1.27.3' },
    { title: 'sync/atomic — Go 1.27.3', url: 'https://pkg.go.dev/sync/atomic@go1.27.3' },
    { title: 'sync/rwmutex.go — Go 1.27.3', url: 'https://github.com/golang/go/blob/go1.27.3/src/sync/rwmutex.go' },
    { title: 'golang.org/x/sync/singleflight v0.18.0', url: 'https://pkg.go.dev/golang.org/x/sync@v0.18.0/singleflight' },
    { title: 'golang.org/x/sync/semaphore v0.18.0', url: 'https://pkg.go.dev/golang.org/x/sync@v0.18.0/semaphore' },
    { title: 'The Go Memory Model', url: 'https://go.dev/ref/mem' }
  ],
  practice: {
    kind: 'Выбор примитива',
    promptEN: 'Name the primitive and one reason for each case: a request counter for metrics; exchange rates read on every request and replaced once a minute; a lazily created client for a payment provider that must be created again if the first attempt fails; a hundred requests for the same missing cache key at once.',
    promptRU: 'Назови примитив и одну причину для каждого случая: счётчик запросов для метрик; курсы валют, которые читают при каждом запросе и заменяют раз в минуту; лениво создаваемый клиент платёжного провайдера, который надо создать заново, если первая попытка не удалась; сто одновременных запросов к одному отсутствующему ключу кэша.',
    pointsEN: [
      'Counter: atomic.Int64 — one number with no invariant shared with other fields.',
      'Rates: an immutable snapshot behind atomic.Pointer — readers never lock, the writer builds a new snapshot and swaps it in.',
      'Client with retry: a Mutex and a stored client, not Once — Once and OnceValues never retry after a failure.',
      'A hundred identical misses: singleflight per key — one load, the others share its result, and the result still goes into the cache.'
    ],
    pointsRU: [
      'Счётчик: atomic.Int64 — одно число без инварианта с другими полями.',
      'Курсы: неизменяемый снимок за atomic.Pointer — читатели не блокируются, писатель собирает новый снимок и подменяет его целиком.',
      'Клиент с повтором: Mutex и сохранённый клиент, а не Once — Once и OnceValues не повторяют после неудачи.',
      'Сто одинаковых промахов: singleflight по ключу — одна загрузка, остальные получают её результат, а результат всё равно кладётся в кэш.'
    ],
    followUpEN: 'When would you replace a Mutex-protected map of account balances with sync.Map, and why is that usually a mistake?',
    followUpRU: 'Когда стоило бы заменить map балансов под Mutex на sync.Map и почему обычно это ошибка?'
  },
  quizIds: ['q8', 'q13', 'q14', 'q46']
};

// Speech fixes for the recordings (scripts/gen-audio.mjs, SPEECH_FIXES): from → to after toSpeech.
export const SPEECH = {
  'card:c74:short': [
    ['an RW Mutex helps only', 'a read-write mutex helps only'],
    ['and singleflight collapses', 'and single flight collapses']
  ],
  'card:c74:jvm': [['for RW Mutex', 'for the read-write mutex']]
};
