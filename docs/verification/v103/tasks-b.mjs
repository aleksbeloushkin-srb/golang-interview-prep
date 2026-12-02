// v103, sync track, part B: texts of the practice tasks С5 «Cond», С6 «atomic.Pointer и OnceValue»,
// С7 «sync.Pool», С8 «singleflight», the optional step semaphore.Weighted (С8+) and the variations В3, В4.
// Code lives in fixtures: practice/condqueue (its own go 1.27 module), practice/quotebook,
// practice/poolbuf, practice-sync/loader (go 1.27, golang.org/x/sync) and sync-track/v3, v4.

// Practice tasks, without planTasks: the insertion script fills them from the plan items that link a task.
// setup and note are carried as they are, like p-parallelfetch and p-moneyjson.
export const PRACTICE = [
  {
    id: "p-condqueue", code: "W6-7", week: 6,
    title: "Очередь на sync.Cond: ждать условия в цикле", titleEN: "A queue on sync.Cond: wait for a condition in a loop",
    goalRU: "Сделать очередь, в которой Get ждёт элемента на sync.Cond: условие проверяется в цикле for, Put будит всех ждущих, а каждый элемент достаётся ровно одному Get.",
    contractRU: [
      "Queue — очередь целых чисел, FIFO: Get возвращает самый старый элемент. Put и Get безопасны из многих горутин.",
      "Get на пустой очереди ждёт на q.ready — sync.Cond на мьютексе очереди, — пока не появится элемент.",
      "Put добавляет элемент и будит всех ждущих (Broadcast); каждый проснувшийся проверяет условие заново.",
      "Каждый элемент получает ровно один Get: проснувшийся, которому элемента не хватило, засыпает снова.",
      "Тесты используют testing/synctest: нужен Go 1.25 или новее."
    ],
    contractEN: [
      "Queue is a FIFO queue of ints: Get returns the oldest item. Put and Get are safe from many goroutines.",
      "Get on an empty queue waits on q.ready, a sync.Cond on the queue's mutex, until an item appears.",
      "Put adds an item and wakes all waiters (Broadcast); each woken goroutine checks the condition again.",
      "Each item goes to exactly one Get: a woken goroutine that finds no item goes back to waiting.",
      "The tests use testing/synctest: Go 1.25 or newer is needed."
    ],
    links: ["c56", "q47", "q46", "c14"],
    katas: ["s3-1"],
    refs: [
      { t: "sync: Cond", u: "https://pkg.go.dev/sync#Cond" },
      { t: "testing/synctest", u: "https://pkg.go.dev/testing/synctest" },
      { t: "Go blog: Testing concurrent code with testing/synctest", u: "https://go.dev/blog/synctest" }
    ],
    hints: [
      "Wait сам отпускает мьютекс, пока горутина спит, и снова берёт его перед возвратом: вызывай Wait под q.mu.Lock().",
      "Между Broadcast и пробуждением элемент может забрать другой Get — поэтому for len(q.items) == 0, а не if.",
      "Broadcast можно звать после Unlock: проснувшиеся всё равно ждут мьютекс и проверяют условие под ним.",
      "Самый старый элемент — q.items[0]; сними его: q.items = q.items[1:].",
      "Как тест видит ожидание: горутина, спящая на Cond, для synctest «прочно заблокирована» — synctest.Wait возвращается, когда Get уснул."
    ],
    talkEN: "Get waits on a sync.Cond tied to the queue's mutex. Wait releases the lock while the goroutine sleeps and takes it back before returning, so the state can change in between: another consumer may already have taken the item. That is why the wait sits in a for loop that checks the queue again, never in an if. Put appends under the lock and calls Broadcast, which wakes every waiter; each one checks again, one takes the item, the rest go back to sleep. Signal would also work here, because only consumers wait, but if producers and consumers shared one condition, Signal could wake the wrong side. In tests I use synctest: a goroutine asleep on a Cond is durably blocked, so synctest.Wait tells me exactly when the consumers are waiting. In real code a buffered channel is usually simpler; a Cond is for conditions richer than an item being there.",
    invariantsRU: [
      "`Wait` — только под `q.mu` и только в цикле `for`: проснувшийся проверяет условие заново.",
      "`Put` добавляет под `Lock` и будит всех — `Broadcast`.",
      "Элемент снимается из начала среза под тем же мьютексом: FIFO, каждый элемент — ровно одному `Get`."
    ],
    pitfalls: [
      "if вместо for вокруг Wait → после Broadcast второй проснувшийся читает пустой срез: index out of range (q47).",
      "Put без Broadcast → Get спит вечно; synctest.Test сообщает о взаимной блокировке.",
      "append без мьютекса → гонка данных с Get (-race).",
      "Wait без Lock → fatal error: sync: unlock of unlocked mutex — Wait сначала отпускает мьютекс.",
      "Signal вместо Broadcast здесь не ошибка: ждут только потребители, любого из них достаточно. Когда изменение важно всем ждущим, как в q46, нужен Broadcast."
    ],
    followUps: [
      "Добавь Close: после него Get на пустой очереди возвращает (0, false), а не спит. Почему здесь нужен Broadcast, а не Signal?",
      "Ограничь длину очереди: Put ждёт свободного места. Хватит ли одного Cond на производителей и потребителей и чем тогда опасен Signal?",
      "Та же очередь на буферизованном канале: что получилось проще и чего канал не умеет — неограниченной длины и условия сложнее «есть элемент»?"
    ],
    note: "Нужен Go 1.25 или новее: тесты используют testing/synctest. Проверено на Go 1.27.3.",
    fixture: "docs/verification/fixtures/practice/condqueue",
    names: { starter: "condqueue.go", tests: "condqueue_test.go", solution: "condqueue.go" }
  },
  {
    id: "p-quotebook", code: "W8-4", week: 8,
    title: "Котировка целиком: atomic.Pointer и OnceValue", titleEN: "A quote as a whole: atomic.Pointer and OnceValue",
    goalRU: "Хранить котировку {Bid, Ask} так, чтобы читатель без блокировки видел её целиком — старую или новую, но не смесь, — не принимать перекрёстную котировку и вычислять запасную один раз, при первом обращении.",
    contractRU: [
      "Quote{Bid, Ask} — цены в минорных единицах. NewBook(q, fallback) — книга с котировкой q; Load() возвращает текущую котировку.",
      "Update(q) заменяет котировку целиком: читатель видит старую или новую, никогда Bid одной и Ask другой. Load и Update безопасны из многих горутин.",
      "Update с Bid > Ask возвращает ErrCrossed, котировка остаётся прежней; Bid == Ask — допустимая котировка.",
      "Сохранённая котировка не меняется: если вызывающий потом изменит свою переменную, книга этого не увидит.",
      "Fallback() возвращает запасную котировку: fallback вызывается один раз — при первом Fallback(), а не в NewBook, — даже если Fallback зовут много горутин сразу."
    ],
    contractEN: [
      "Quote{Bid, Ask} holds prices in minor units. NewBook(q, fallback) returns a book with the quote q; Load() returns the current quote.",
      "Update(q) replaces the quote as a whole: a reader sees the old one or the new one, never the bid of one and the ask of another. Load and Update are safe from many goroutines.",
      "Update with Bid > Ask returns ErrCrossed and keeps the old quote; Bid == Ask is a valid quote.",
      "A stored quote never changes: if the caller later changes its variable, the book does not see it.",
      "Fallback() returns the fallback quote: fallback is called once, on the first Fallback() and not in NewBook, even when many goroutines call Fallback at once."
    ],
    links: ["c20", "c2", "c22"],
    katas: ["s4-1"],
    refs: [
      { t: "sync/atomic: Pointer", u: "https://pkg.go.dev/sync/atomic#Pointer" },
      { t: "sync: OnceValue", u: "https://pkg.go.dev/sync#OnceValue" }
    ],
    hints: [
      "Два поля atomic.Int64 атомарны по отдельности, но не вместе: между чтением одного и другого может пройти Update.",
      "Неизменяемое значение и указатель на него: Update создаёт новую Quote и меняет указатель одним Store, а старую никто не трогает.",
      "atomic.Pointer[Quote] — типизированная обёртка: Load() возвращает *Quote, Store(&q) кладёт новый указатель.",
      "Параметр q в Update — уже копия со своим адресом: Store(&q) сохраняет именно её.",
      "sync.OnceValue(f) возвращает функцию, которая вызывает f один раз и дальше отдаёт тот же результат."
    ],
    talkEN: "A quote is two numbers that must stay consistent: the bid never above the ask. Two atomic integers are each safe, but a reader can load the bid of one update and the ask of the next, so the pair is not atomic. Instead I treat a quote as an immutable value: Update builds a new one, checks it, and publishes it with a single Store on an atomic.Pointer. A reader loads the pointer once and gets either the old quote or the new one, never a mix, and nobody writes to a quote after it is published. The rule that the bid must not exceed the ask is checked before the Store, so a crossed quote never becomes visible. The fallback quote is computed lazily with sync.OnceValue: the first caller runs the function, the others wait and get the same result. A mutex would also work; atomic.Pointer pays off when reads vastly outnumber writes.",
    invariantsRU: [
      "Котировка после `Store` не меняется: `Update` кладёт новое значение, а не пишет в старое.",
      "Один `Load` указателя — одна согласованная котировка; проверка `Bid > Ask` — до `Store`.",
      "`fallback` — через `sync.OnceValue`: вызывается при первом `Fallback()`, а не в `NewBook`."
    ],
    pitfalls: [
      "Два поля atomic.Int64 → читатель видит Bid одной котировки и Ask другой: каждое поле атомарно, пара — нет.",
      "Обычный указатель без atomic → гонка данных (-race).",
      "Проверка Bid > Ask с >= → отвергнута допустимая котировка с Bid == Ask.",
      "fallback() прямо в NewBook → запасная котировка считается, даже если не понадобится; без OnceValue — считается при каждом вызове."
    ],
    followUps: [
      "Читателей мало, а Update приходит редко — что проще: atomic.Pointer, RWMutex или горутина-владелец с каналом? Что выберешь и почему?",
      "Новую котировку нужно вычислить из текущей — сдвинуть обе цены на шаг. Почему Load и Store здесь снова гонка и как поможет цикл CompareAndSwap, как в С1?",
      "fallback может вернуть ошибку: sync.OnceValues запомнит её навсегда. Когда это нормально, а когда нужен повтор (В4)?"
    ],
    fixture: "docs/verification/fixtures/practice/quotebook",
    names: { starter: "quotebook.go", tests: "quotebook_test.go", solution: "quotebook.go" }
  },
  {
    id: "p-poolbuf", code: "W9-4", week: 9,
    title: "sync.Pool без утечки данных: буфер на повтор", titleEN: "sync.Pool without leaking data: a reusable buffer",
    goalRU: "Переиспользовать буферы форматирования через sync.Pool и не отдать вызывающему ни байтов чужого вызова, ни памяти буфера, который уже вернулся в пул.",
    contractRU: [
      "Render(rows) форматирует строки как \"0:a;1:b;\" — индекс, двоеточие, строка, точка с запятой — через буфер из bufs (sync.Pool).",
      "Буфер из пула очищается перед использованием: в результате нет байтов прошлого вызова.",
      "Результат — своя копия: следующий вызов, который возьмёт тот же буфер, не меняет прошлый результат.",
      "Render безопасна из многих горутин; Render(nil) — пустой результат.",
      "Отдельно, без теста: бенчмарк sync.Map против map с мьютексом при частой перезаписи одних и тех же ключей — запусти локально и посмотри сам."
    ],
    contractEN: [
      "Render(rows) formats the rows as \"0:a;1:b;\" — index, colon, row, semicolon — with a buffer from bufs (sync.Pool).",
      "A buffer from the pool is reset before use: the result has no bytes of an earlier call.",
      "The result is its own copy: a later call that takes the same buffer does not change an earlier result.",
      "Render is safe from many goroutines; Render(nil) gives an empty result.",
      "Separately, with no test: benchmark sync.Map against a map with a mutex when the same keys are overwritten often — run it locally and see for yourself."
    ],
    links: ["c24", "c15"],
    katas: ["s5-1"],
    refs: [
      { t: "sync: Pool", u: "https://pkg.go.dev/sync#Pool" },
      { t: "sync: Map", u: "https://pkg.go.dev/sync#Map" },
      { t: "bytes: Clone", u: "https://pkg.go.dev/bytes#Clone" }
    ],
    hints: [
      "Get может вернуть буфер, которым уже пользовались: Reset — первым делом.",
      "b.Bytes() смотрит во внутренний массив буфера. После Put его перепишет следующий вызов — верни bytes.Clone(b.Bytes()).",
      "defer bufs.Put(b) выполняется после того, как вычислено возвращаемое значение: копия к этому моменту уже сделана.",
      "Пул может выбросить любой объект в любой момент: New должен уметь сделать новый буфер, а хранить в пуле состояние нельзя."
    ],
    talkEN: "Render borrows a bytes.Buffer from a sync.Pool, so a busy service does not allocate a new buffer for every call. Two rules make it safe. First, a pooled buffer may still hold an earlier caller's bytes, so I reset it before writing. Second, the result must not point into the buffer: after Put, the next caller writes into the same memory and would change a result I already returned. So I return a copy made with bytes.Clone, and only then the buffer goes back. The pool may drop any object at any time, so it is a cache of spare memory, not a place to keep state. sync.Map is the other specialised type here: its documentation says it pays off when keys are written once and read many times, or when goroutines work on disjoint sets of keys. For frequent overwrites of the same keys a plain map with a mutex is the default, and I would measure before switching.",
    invariantsRU: [
      "`Reset` сразу после `Get`: буфер из пула может хранить байты прошлого вызова.",
      "Наружу — копия (`bytes.Clone`), а не `b.Bytes()`: после `Put` буфер перепишет следующий вызов.",
      "Пул — кэш свободной памяти: объект может исчезнуть в любой момент, состояние в нём не хранят."
    ],
    pitfalls: [
      "Без Reset → в результате хвост прошлого вызова.",
      "return b.Bytes() → результат меняется, когда буфер берёт следующий вызов; под -race — гонка данных.",
      "Один общий буфер на пакет вместо пула → гонка данных между горутинами.",
      "Put раньше копии → тот же буфер может взять другой вызов, пока копия ещё делается. Тесты ловят это не всегда: держи порядок — копия, потом Put.",
      "sync.Map «для скорости» при частой перезаписи одних ключей → по документации он рассчитан на другие случаи; сначала бенчмарк."
    ],
    followUps: [
      "Один огромный вызов раздул буфер до 10 МБ, и он вернулся в пул. Чем это плохо и как не возвращать слишком большие буферы?",
      "Как по профилю памяти понять, что аллокации буферов вообще заметны и пул нужен?",
      "Бенчмарк sync.Map против map с RWMutex: на чтении одних и тех же ключей и на частой перезаписи. Что показал у тебя и совпало ли с документацией?"
    ],
    fixture: "docs/verification/fixtures/practice/poolbuf",
    names: { starter: "poolbuf.go", tests: "poolbuf_test.go", solution: "poolbuf.go" }
  },
  {
    id: "p-singleflight", code: "W10-1", week: 10,
    title: "singleflight: одна загрузка на много вызывающих", titleEN: "singleflight: one load for many callers",
    goalRU: "Схлопнуть одновременные загрузки одного ключа в одну, отдать её результат и ошибку всем ждавшим, а вызывающего с отменённым ctx отпустить сразу.",
    contractRU: [
      "Loader.Get(ctx, key) загружает значение через fetch. Одновременные вызовы с одним ключом делят одну загрузку и её результат.",
      "Вызывающий, у которого закончился ctx, перестаёт ждать сразу и получает ctx.Err(); загрузка для остальных продолжается.",
      "Ошибку общей загрузки получают все, кто её ждал; следующий вызов загружает заново — ошибка не запоминается.",
      "Это не кэш: вызов после окончания загрузки загружает снова; разные ключи загружаются отдельно.",
      "Нужен модуль golang.org/x/sync и Go 1.25 или новее: тесты используют testing/synctest."
    ],
    contractEN: [
      "Loader.Get(ctx, key) loads a value with fetch. Concurrent calls with the same key share one load and its result.",
      "A caller whose ctx ends stops waiting at once and gets ctx.Err(); the load goes on for the others.",
      "Everyone who waited for a shared load gets its error; the next call loads again — the error is not remembered.",
      "This is not a cache: a call after a load has finished loads again; different keys load separately.",
      "It needs the golang.org/x/sync module and Go 1.25 or newer: the tests use testing/synctest."
    ],
    setup: [
      "# x/sync v0.18.0; тесты используют testing/synctest — нужен Go 1.25+",
      "go get golang.org/x/sync@v0.18.0"
    ],
    links: ["c69", "c72", "c22"],
    katas: ["s6-1"],
    refs: [
      { t: "golang.org/x/sync/singleflight", u: "https://pkg.go.dev/golang.org/x/sync/singleflight" },
      { t: "golang.org/x/sync/semaphore", u: "https://pkg.go.dev/golang.org/x/sync/semaphore" },
      { t: "testing/synctest", u: "https://pkg.go.dev/testing/synctest" }
    ],
    hints: [
      "singleflight.Group: DoChan(key, fn) возвращает канал с результатом; одновременные вызовы с тем же ключом получают результат одного fn.",
      "Результат и ctx.Done() жди в одном select: так уходящий вызывающий не ждёт конца загрузки.",
      "Do тоже схлопывает вызовы, но блокирует до конца загрузки — ctx он не слышит.",
      "r.Err из Result — ошибка общей загрузки: верни её, а не пустое значение.",
      "singleflight не кэширует: ключ живёт в группе, только пока идёт загрузка."
    ],
    talkEN: "When a popular key expires, a hundred requests can hit the backend at once. singleflight collapses them: the first caller starts the load, and callers with the same key that arrive while it runs wait for that one result instead of starting their own. I use DoChan rather than Do, so each caller waits in a select on the result channel and on its own context: a caller that times out leaves at once, and the load goes on for the others. The error of a shared load is returned to everyone who waited, and it is not remembered: singleflight only holds a key while the load is in flight, so the next call loads again. That also means it is not a cache; in a service it sits behind the cache, in front of the backend, to stop a stampede on a miss. Forget lets me drop a key early, so new callers start a fresh load instead of joining a slow one.",
    invariantsRU: [
      "Одновременные вызовы с одним ключом — одна загрузка: `DoChan`, а не свой `fetch` у каждого.",
      "Ожидание — в `select` по результату и `ctx.Done()`: отменённый вызывающий уходит сразу с `ctx.Err()`.",
      "Ошибка общей загрузки — всем ждавшим; после загрузки группа ключ не хранит: это не кэш."
    ],
    pitfalls: [
      "fetch без singleflight → 100 вызовов на промахе кэша — 100 походов в базу.",
      "Do вместо DoChan → вызывающий с истёкшим ctx ждёт до конца чужой загрузки.",
      "Ошибка из Result проглочена → ждавшие получают пустое значение без ошибки.",
      "Свой кэш результатов «заодно» → ошибка или устаревшее значение живут вечно; кэш и singleflight — разные слои."
    ],
    followUps: [
      "Загрузка зависла на минуту, и все новые вызовы присоединяются к ней. Когда звать Forget и что это даёт?",
      "Где ставить singleflight относительно кэша (c69) — до него, после него или вместо — и почему?",
      "semaphore.Weighted (шаг С8+): чем вес отличается от счёта в chan struct{} и что будет с запросом больше ёмкости?"
    ],
    note: "Нужен модуль golang.org/x/sync и Go 1.25 или новее: тесты используют testing/synctest. Проверено на Go 1.27.3 с x/sync v0.18.0.",
    fixture: "docs/verification/fixtures/practice-sync/loader",
    names: { starter: "loader.go", tests: "loader_test.go", solution: "loader.go" }
  }
];

// Plan items, by track step: the text and links of a day's item, like the channel katas in data/plan.js.
// s6-2 and the variations are optional or local; the insertion script assigns the plan IDs.
export const PLAN_TEXT = {
  "s3-1": { text: "Ката С5 (25 мин): очередь на sync.Cond — Get ждёт в цикле for, Put будит всех; задача W6-7, нужен Go 1.25+", links: ["s3-1", "p-condqueue", "c56"] },
  "s4-1": { text: "Ката С6 (25 мин): котировка {Bid, Ask} целиком через atomic.Pointer, запасная — через sync.OnceValue; задача W8-4", links: ["s4-1", "p-quotebook", "c20"] },
  "s5-1": { text: "Ката С7 (25 мин): sync.Pool без утечки данных — Reset до записи, копия до Put; задача W9-4. Бенчмарк sync.Map — локально", links: ["s5-1", "p-poolbuf"] },
  "s6-1": { text: "Ката С8 (25 мин): singleflight — одна загрузка на много вызывающих, уход по ctx, ошибка всем ждавшим; задача W10-1", links: ["s6-1", "p-singleflight", "c69"] },
  "s6-2": { text: "Шаг С8+ (10 мин): semaphore.Weighted рядом с К3.5 — вес вместо счёта, Acquire(ctx, n) и запрос больше ёмкости", links: ["s6-2", "k3-5"], optional: true },
  "s7-3": { text: "Вариация В3 (10 мин): найти вложенный RLock по дампу горутин — go test -timeout 5s, локально", links: ["s7-3"] },
  "s7-4": { text: "Вариация В4 (10 мин): sync.OnceValues запоминает ошибку — когда это нормально, а когда нужен повтор, локально", links: ["s7-4"] }
};

// «Готово, когда» for plan items of weeks 6, 8 and 9 (acceptance exists for weeks 1–9 and 11).
export const ACCEPTANCE = {
  "s3-1": "Тесты W6-7 на сервере зелёные; без подсказки: почему Wait стоит в цикле for, а не в if, и почему Signal в этой очереди не ошибка, а при общем Cond для производителей и потребителей может разбудить не того.",
  "s4-1": "Тесты W8-4 на сервере зелёные под -race; без подсказки: почему два атомарных поля не делают пару атомарной и почему котировку нельзя менять после Store.",
  "s5-1": "Тесты W9-4 на сервере зелёные; названы два случая, для которых sync.Map оптимизирован по документации, и что Pool может выбросить объект в любой момент; бенчмарк sync.Map против map с мьютексом запущен локально."
};

const V3_CODE = "func (r *Rates) Rate(cur string) (int64, bool) {\n\tr.mu.RLock()\n\tdefer r.mu.RUnlock()\n\tv, ok := r.m[cur]\n\treturn v, ok\n}\n\nfunc (r *Rates) Convert(amount int64, from, to string) (int64, error) {\n\tr.mu.RLock()\n\tdefer r.mu.RUnlock()\n\tf, ok1 := r.Rate(from)\n\tt, ok2 := r.Rate(to)\n\tif !ok1 || !ok2 || t == 0 {\n\t\treturn 0, fmt.Errorf(\"convert %s to %s: no rate\", from, to)\n\t}\n\treturn amount * f / t, nil\n}";
const V4_CODE = "type Currencies struct {\n\tget func() ([]string, error)\n}\n\nfunc New(load func() ([]string, error)) *Currencies {\n\treturn &Currencies{get: sync.OnceValues(load)}\n}\n\nfunc (c *Currencies) Get() ([]string, error) { return c.get() }";

// Track steps in the format of data/tracks.js. Blocks: s3 — Cond, s4 — snapshots and lazy values,
// s5 — sync.Map and Pool, s6 — collapsing and weight, s7 — variations (s7-1 and s7-2 are part A).
export const STEPS = [
  {
    id: "s3-1", label: "С5", title: "`sync.Cond`: ждать условия в цикле", minutes: 25,
    doneWhen: "тесты W6-7 зелёные; объяснено, почему `Wait` стоит в цикле `for`, и почему `Signal` здесь не ошибка — ждут только потребители, — а при общем `Cond` для производителей и потребителей может разбудить не того",
    variation: "добавь `Close`: после него `Get` на пустой очереди возвращает `(0, false)` — здесь нужен уже `Broadcast`",
    links: ["p-condqueue", "c56", "q47", "q46"],
    refs: [
      { t: "sync: Cond", u: "https://pkg.go.dev/sync#Cond" },
      { t: "testing/synctest", u: "https://pkg.go.dev/testing/synctest" }
    ]
  },
  {
    id: "s4-1", label: "С6", title: "Снимок целиком: `atomic.Pointer` и `sync.OnceValue`", minutes: 25,
    doneWhen: "тесты W8-4 зелёные под `-race`; сказано, почему два поля `atomic.Int64` не делают пару атомарной и почему котировку нельзя менять после `Store`",
    variation: "новая котировка вычисляется из текущей — сдвиг обеих цен: `Load` и `Store` снова гонка, нужен цикл `CompareAndSwap`, как в С1",
    links: ["p-quotebook", "c20", "c2"],
    refs: [
      { t: "sync/atomic: Pointer", u: "https://pkg.go.dev/sync/atomic#Pointer" },
      { t: "sync: OnceValue", u: "https://pkg.go.dev/sync#OnceValue" }
    ]
  },
  {
    id: "s5-1", label: "С7", title: "`sync.Map` и `Pool`: когда нет", minutes: 25,
    doneWhen: "тесты W9-4 зелёные; названы два случая, для которых оптимизирован `sync.Map` (по документации): ключ пишется один раз и много раз читается; горутины работают с непересекающимися наборами ключей; и сказано, что `Pool` может выбросить объект в любой момент",
    variation: "локально: бенчмарк `sync.Map` против `map` с `RWMutex` — чтение одних и тех же ключей и частая перезапись; в выводах — что быстрее у тебя и почему, без чужих чисел",
    links: ["p-poolbuf", "c24", "c15"],
    refs: [
      { t: "sync: Map", u: "https://pkg.go.dev/sync#Map" },
      { t: "sync: Pool", u: "https://pkg.go.dev/sync#Pool" }
    ]
  },
  {
    id: "s6-1", label: "С8", title: "`singleflight`: одна загрузка на много вызывающих", minutes: 25,
    doneWhen: "тесты W10-1 зелёные; устно: когда звать `Forget` — сбросить ключ раньше конца загрузки, чтобы новые вызовы не присоединялись к зависшей",
    variation: "вызов после конца загрузки загружает снова: поставь `singleflight` за кэшем (c69) и объясни, что даёт каждый слой",
    links: ["p-singleflight", "c69", "c72"],
    refs: [
      { t: "golang.org/x/sync/singleflight", u: "https://pkg.go.dev/golang.org/x/sync/singleflight" }
    ]
  },
  {
    id: "s6-2", label: "С8+", title: "`semaphore.Weighted`: вес вместо счёта", minutes: 10, optional: true,
    doneWhen: "по исходнику `x/sync/semaphore` сказано: `Acquire(ctx, n)` ждёт, пока не освободится `n`, или до отмены `ctx` — тогда возвращает `ctx.Err()` и оставляет семафор как был; запрос больше ёмкости сразу уходит ждать отмены и не держит очередь; ожидающие обслуживаются по порядку — большой запрос впереди задерживает маленькие позади, зато сам не голодает; `TryAcquire` не встаёт в очередь и не обгоняет ждущих",
    variation: "семафор на `chan struct{}` из К3.5: как взять сразу `n` слотов и не застрять с частью из них, если `ctx` отменили на середине",
    links: ["k3-5", "p-workerpool"],
    refs: [
      { t: "golang.org/x/sync/semaphore", u: "https://pkg.go.dev/golang.org/x/sync/semaphore" },
      { t: "x/sync v0.18.0: semaphore.go", u: "https://github.com/golang/sync/blob/v0.18.0/semaphore/semaphore.go" }
    ]
  },
  {
    id: "s7-3", label: "В3", title: "Найти вложенный `RLock` по дампу горутин", minutes: 10,
    doneWhen: "написан тест: `Convert` из нескольких горутин и писатель параллельно; в дампе `go test -timeout 5s` на неправильном коде найдена горутина, у которой `sync.(*RWMutex).RLock` вызван из `Rate`, а `Rate` — из `Convert`; названы строка и исправление: `Convert` читает оба курса через `rate`, который мьютекс не берёт",
    links: ["p-rwcache", "c55"],
    refs: [{ t: "sync: RWMutex", u: "https://pkg.go.dev/sync#RWMutex" }],
    review: [
      {
        title: "Курсы валют под `RWMutex`",
        question: "Читатели зовут `Convert`, писатель — `Set`. Тест завис, `go test -timeout 5s` напечатал дамп: три горутины стоят в `RLock` прямо в `Convert`, одна — в `RLock` внутри `Rate`, вызванном из `Convert`, писатель — в `Lock` внутри `Set`. Кто кого ждёт и какая строка виновата?",
        code: V3_CODE,
        answer: "Виновата горутина, у которой `RLock` вызван из `Rate`, а `Rate` — из `Convert`: `Convert` уже держит чтение и просит его второй раз. Между двумя `RLock` пришёл писатель. `Lock` ждёт, пока читатели отпустят мьютекс, а пока он ждёт, `RWMutex` не пускает новых читателей — так писатель не голодает. Второй `RLock` ждёт писателя, писатель ждёт первый `RLock` той же горутины — круг. Остальные читатели стоят в первом `RLock` за писателем. Исправление — читать оба курса под одной блокировкой через `rate`, который мьютекс не берёт. `-race` такую взаимную блокировку не видит, `synctest` — тоже: `RWMutex` для него не «прочная» блокировка; остаётся таймаут теста и его дамп."
      }
    ]
  },
  {
    id: "s7-4", label: "В4", title: "`sync.OnceValues` с ошибкой", minutes: 10,
    doneWhen: "написан тест «загрузка после ошибки»: падает на `OnceValues` и проходит на мьютексе с флагом `loaded`; сказано, когда запомненная ошибка — нормально (конфигурация при старте: без неё сервис всё равно не поднимется) и когда нет (справочник из сети, как в С4: следующий вызов должен попробовать снова)",
    links: ["p-lazyload", "p-quotebook", "c22"],
    refs: [{ t: "sync: OnceValues", u: "https://pkg.go.dev/sync#OnceValues" }],
    review: [
      {
        title: "Список валют через `OnceValues`",
        question: "Провайдер справочника был недоступен на первом вызове и поднялся ко второму. Что вернёт второй `Get` и почему?",
        code: V4_CODE,
        answer: "`sync.OnceValues` вызывает функцию один раз и дальше возвращает те же значения — вместе с ошибкой. Второй `Get` вернёт ту же ошибку «provider down», хотя провайдер уже работает, и так будет до перезапуска процесса. Для загрузки, которая может не получиться временно, нужен свой `Get` под мьютексом: флаг `loaded` ставится только после успеха, после ошибки следующий вызов загружает снова — как в С4. `OnceValues` уместен, когда ошибка окончательная: например, конфигурация при старте, без которой сервис всё равно не работает."
      }
    ]
  }
];
