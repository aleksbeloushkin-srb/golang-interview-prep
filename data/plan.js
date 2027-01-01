// Программа подготовки к офферу Senior Go в EU-компании: 17 недель, ~10 ч в неделю.
// Источник данных для раздела #/plan. ID недель и задач стабильны: от них зависит
// сохранённый прогресс (ключ go_prep_plan_v1). Новые задачи добавлять с новыми ID,
// не переиспользовать старые. Исключение — перенумерации v91, v96 и v102 (renamedTaskIds ниже): их принял пользователь.
// Ссылки на материалы сайта: "c12" — карточка, "q9" — задача quiz, "sim3" — диаграмма.
// Пометка optional: true — глубокий runtime, полезен, но не нужен для прохождения EU-интервью.

const PLAN = {
  revision: "2027-01-01",
  defaultStart: "2026-12-07",
  hoursPerWeek: 10,
  target: "Senior Backend Engineer (Go) · EU-компании с офисом в Сербии или remote CET",

  // Перенумерация 01.12.2026 (v102): программа 17 недель. Старая неделя 8 разделена: транзакции и идемпотентность
  // остались в неделе 8, outbox и Kafka — новая неделя 9 (новые ID w9-*); старая неделя 9 — неделя 10; неделя 11 —
  // пилот в банке; старые недели 10–15 — недели 12–17. Старый ID задачи → новый. Отметки по старым ID сайт не
  // переносит (решение пользователя); запись нужна check-content. Перенумерация v96 — в истории git.
  renamedTaskIds: {
    "w8-wed-1": "w9-mon-3", "w8-wed-2": "w9-tue-3", "w8-wed-3": "w9-wed-5", "w8-thu-1": "w9-wed-4", "w8-thu-2": "w9-thu-5", "w8-sat-6": "w9-sat-7",
    "w9-mon-1": "w10-mon-1", "w9-mon-2": "w10-mon-2", "w9-tue-1": "w10-tue-1", "w9-tue-2": "w10-tue-2", "w9-wed-1": "w10-wed-1", "w9-wed-2": "w10-wed-2", "w9-wed-3": "w10-wed-3", "w9-thu-1": "w10-thu-1", "w9-thu-2": "w10-thu-2", "w9-sat-3": "w10-sat-3", "w9-sat-1": "w10-sat-1", "w9-sat-2": "w10-sat-2", "w9-sat-4": "w10-sat-4", "w9-sat-5": "w10-sat-5",
    "w10-mon-1": "w12-mon-1", "w10-mon-2": "w12-mon-2", "w10-tue-1": "w12-tue-1", "w10-tue-2": "w12-tue-2", "w10-wed-1": "w12-wed-1", "w10-wed-2": "w12-wed-2", "w10-thu-1": "w12-thu-1", "w10-thu-2": "w12-thu-2", "w10-thu-3": "w12-thu-3", "w10-thu-4": "w12-thu-4", "w10-sat-2": "w12-sat-2", "w10-sat-1": "w12-sat-1", "w10-sat-3": "w12-sat-3", "w10-sat-4": "w12-sat-4", "w10-sat-5": "w12-sat-5", "w10-sat-6": "w12-sat-6",
    "w11-mon-1": "w13-mon-1", "w11-mon-2": "w13-mon-2", "w11-tue-1": "w13-tue-1", "w11-wed-1": "w13-wed-1", "w11-wed-2": "w13-wed-2", "w11-thu-1": "w13-thu-1", "w11-thu-2": "w13-thu-2", "w11-sat-1": "w13-sat-1", "w11-sat-2": "w13-sat-2", "w11-sat-3": "w13-sat-3", "w11-sat-4": "w13-sat-4", "w11-sat-5": "w13-sat-5",
    "w12-mon-1": "w14-mon-1", "w12-mon-2": "w14-mon-2", "w12-tue-1": "w14-tue-1", "w12-wed-1": "w14-wed-1", "w12-wed-2": "w14-wed-2", "w12-thu-1": "w14-thu-1", "w12-thu-2": "w14-thu-2", "w12-thu-3": "w14-thu-3", "w12-sat-1": "w14-sat-1", "w12-sat-2": "w14-sat-2", "w12-sat-3": "w14-sat-3",
    "w13-mon-1": "w15-mon-1", "w13-mon-2": "w15-mon-2", "w13-tue-1": "w15-tue-1", "w13-wed-1": "w15-wed-1", "w13-thu-1": "w15-thu-1", "w13-sat-1": "w15-sat-1", "w13-sat-2": "w15-sat-2", "w13-sat-3": "w15-sat-3",
    "w14-mon-1": "w16-mon-1", "w14-mon-2": "w16-mon-2", "w14-tue-1": "w16-tue-1", "w14-wed-1": "w16-wed-1", "w14-wed-2": "w16-wed-2", "w14-thu-1": "w16-thu-1", "w14-thu-2": "w16-thu-2", "w14-sat-1": "w16-sat-1", "w14-sat-2": "w16-sat-2",
    "w15-mon-1": "w17-mon-1", "w15-mon-2": "w17-mon-2", "w15-tue-1": "w17-tue-1", "w15-wed-1": "w17-wed-1", "w15-thu-1": "w17-thu-1", "w15-thu-2": "w17-thu-2", "w15-sat-1": "w17-sat-1", "w15-sat-2": "w17-sat-2", "w15-sat-3": "w17-sat-3"
  },

  phases: [
    { id: "go", title: "Go: язык и конкурентность", weeks: [1, 2, 3, 4, 5, 6] },
    { id: "project", title: "Проект: свой ledger и пилот в банке", weeks: [7, 8, 9, 10, 11, 12] },
    { id: "interview", title: "Собеседования и рынок", weeks: [13, 14, 15, 16, 17] }
  ],

  talkSteps: [
    { id: "clarify", en: "Clarify", ru: "Уточнить условие и входные данные", phrase: "Before I start, let me clarify a few things." },
    { id: "approach", en: "Approach", ru: "Идея до кода: сначала brute force, затем как улучшить", phrase: "The brute-force approach would be… We can do better with…" },
    { id: "complexity", en: "Complexity", ru: "Время и память", phrase: "This runs in O(n) time and O(n) extra space." },
    { id: "edge", en: "Edge cases & tests", ru: "Граничные случаи и как они лягут в тест", phrase: "Edge cases: an empty input, a single element… I'd turn these into a table-driven test." }
  ],

  stuckPhrases: [
    "Let me think out loud for a second.",
    "I'm not sure yet, but my first idea is…",
    "Let me step back and reconsider.",
    "Can I assume…? If not, I'd handle it by…"
  ],

  weeks: [
    // ───────────────────────────── НЕДЕЛЯ 1 ─────────────────────────────
    {
      id: "w1",
      title: "Идиомы Go I: типы, методы, интерфейсы",
      goal: "Писать простой Go без подглядывания и объяснять по-английски, чем Go отличается от Kotlin в типах, методах и интерфейсах.",
      done: "Решены LC 49 и LC 1 (на leetcode.com, на Go). W1-1, W1-2, W1-4 и W1-5 лежат в go-prep, и go test -race ./week1/... проходит; W1-3 объяснён вслух; вариации Money и typed nil сделаны; свой TestWithdraw ловит мутанта с >= в Withdraw. Самопроверка по типам и интерфейсам проговорена вслух по-английски без подсказок.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w1-mon-1", text: "Tour of Go: Basics — packages, variables, functions, flow control, defer", refs: [{ t: "Tour of Go", u: "https://go.dev/tour/" }] },
            { id: "w1-mon-2", text: "Завести свой репозиторий go-prep: один модуль на весь практикум; сегодня — week1/hello и week1/calc, дальше по пакету на задачу; тренировка команд go run, build, vet, test", links: ["g-go-prep", "c43"] },
            { id: "w1-mon-3", text: "LeetCode 49. Group Anagrams + проговор", lc: 49, talk: "lc49" }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w1-tue-1", text: "Tour: pointers, structs, arrays, slices, maps, function values, closures; что сравнимо и что может быть ключом map — справка", links: ["g-go-types"], refs: [{ t: "Tour: More types", u: "https://go.dev/tour/moretypes/1" }] },
            { id: "w1-tue-2", text: "Go by Example от Values до Closures — набрать руками, не копировать", refs: [{ t: "Go by Example", u: "https://gobyexample.com/" }] },
            { id: "w1-tue-3", text: "W1-1 Money: тип в минорных единицах (int64) + валюта, метод String() → «12.50 EUR». Проговор", links: ["p-money"], talk: "w1-1" }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w1-wed-1", text: "Tour: methods, interfaces, type assertions, type switches, Stringer, errors (упражнения Readers, rot13Reader и Images — по желанию)", links: ["c39"], refs: [{ t: "Tour: Methods and interfaces", u: "https://go.dev/tour/methods/1" }] },
            { id: "w1-wed-2", text: "Карточки c33 и c34 — «Коротко по-английски», «Как это работает» и практика без вариантов ответа; quiz q2 и q28", links: ["c34", "c33", "q2", "q28"] }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w1-wed-3", text: "W1-2 Account (Deposit/Withdraw на pointer receiver, sentinel ErrInsufficientFunds, %w, errors.Is). Проговор", links: ["p-account", "c39", "q29"], talk: "w1-2" },
            { id: "w1-thu-5", text: "W1-4 Сортировка платежей (≈25 мин): Money.Cmp с ошибкой при разной валюте и sort.Interface — Len, Less, Swap; равные платежи остаются в исходном порядке. Проговор", links: ["p-paysort", "p-money", "c34"], talk: "money-sort" }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w1-sat-1", text: "W1-3 Method sets: почему значение T не реализует интерфейс с pointer-методом", links: ["c34", "q28"], talk: "w1-3" },
            { id: "w1-sat-12", text: "W1-5 Money в JSON (≈35 мин) — сразу после W1-3: MarshalJSON и UnmarshalJSON, ресивер каждого — по правилу method sets; пропавшее поле — не 0; одинаково в encoding/json и encoding/json/v2, отличия v2 — назвать. Проговор", links: ["p-moneyjson", "c34", "q28"], talk: "money-json" },
            { id: "w1-sat-11", text: "Тесты в Go (≈40 мин): справка «Тесты в Go», разделы 1–3 — table-driven тест на двух образцах, подтесты и -run, хелпер; затем тренировка «сломай и поймай» на своём W1-2: два мутанта тесты ловят, третий нет — допиши TestWithdraw таблицей. Разделы 4–5 (методы testing.T; Example, Benchmark, Fuzz) — по желанию", links: ["g-go-testing", "g-go-testing-drill", "p-account", "c44"] },
            { id: "w1-sat-8", text: "Повторение — вариация Money (≈30 мин): Add(other Money) (Money, error) — при разных валютах ошибка, а не сложение; тест на обе ветки рядом с тестами W1-1", links: ["p-money", "g-go-testing-table"] },
            { id: "w1-sat-9", text: "Вариация typed nil (≈15 мин): своя ошибка *NotFoundError с методом Error на указателе; функция объявляет var e *NotFoundError и возвращает её как error — до запуска сказать, что даст err == nil, затем исправить возврат", links: ["c33", "q2"] },
            { id: "w1-sat-4", text: "Прочитать по ролям диалог Two Sum, затем решить LC 1 и повторить диалог своими словами", lc: 1, talk: "lc1" },
            { id: "w1-sat-5", text: "Повторный проговор LC 49 без подсказок — тренажёр «Проговорить с таймером» у задачи понедельника; почему массив [26]int годится в ключ map", links: ["g-go-types"] },
            { id: "w1-sat-10", text: "Самопроверка по типам и интерфейсам вслух по-английски: блоки «Самопроверка недели» и «Проговорить по-английски» внизу страницы" }
          ]
        }
      ],
      leetcode: [1, 49],
      english: [
        "What is a zero value and why does it matter?",
        "When do you use a pointer receiver?",
        "Why doesn't a value of type T implement an interface whose method has a pointer receiver?",
        "Why can returning a nil pointer as an error give the caller a non-nil error?"
      ],
      selfCheck: [
        "Какие нулевые значения у int, string, *T, []T, map[K]V, chan T и error?",
        "Когда метод объявлять на pointer receiver?",
        "Почему var _ Notifier = Service{} не компилируется, если Notify объявлен на *Service?",
        "Почему nil-указатель, возвращённый как error, даёт err != nil?"
      ],
      gaps: []
    },

    // ───────────────────────────── НЕДЕЛЯ 2 ─────────────────────────────
    {
      id: "w2",
      title: "Идиомы Go I: ошибки, defer и panic, повторение",
      goal: "Объяснять по-английски ошибки как значения (sentinel и typed, %w, Is и As), defer, panic и recover и проверить неделю 1 на изменённых условиях.",
      done: "W2-1…W2-4 лежат в go-prep, и go test -race ./week2/... проходит; вариации среды сделаны; решены LC 347 и LC 238, LC 1 повторена без текста. Самопроверка недели проговорена вслух по-английски без подсказок; рассказ о себе, версия 0, записан.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w2-mon-1", text: "Ошибки глубже: errors.New, fmt.Errorf(\"…: %w\"), errors.Is/As, sentinel vs typed", links: ["c39", "q29", "q30", "q20"], refs: [{ t: "Go blog: Working with Errors in Go 1.13", u: "https://go.dev/blog/go1.13-errors" }, { t: "package errors", u: "https://pkg.go.dev/errors" }] },
            { id: "w2-mon-2", text: "W2-1 ValidationError: ошибка-тип с полем, errors.As через две обёртки, для корректного пользователя — обычный nil. Проговор", links: ["p-validation"], talk: "w2-1" }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w2-tue-1", text: "defer / panic / recover: карточка c35, ловушки q3 и q5 из quiz и их вариации q31 и q32 — отвечать до просмотра вариантов ответа", links: ["c35", "q3", "q5", "q31", "q32"] },
            { id: "w2-tue-2", text: "W2-2 порядок defer и W2-3 SafeDiv (recover → error). Проговор W2-3; без текста повторить проговор W2-1 из понедельника", links: ["p-deferpanic"], talk: "w2-3" },
            { id: "w2-tue-3", text: "Дополнительно: 100 Go Mistakes — разделы Functions and Methods, Error Management", optional: true, refs: [{ t: "100go.co", u: "https://100go.co/" }] }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w2-wed-1", text: "LeetCode 347. Top K Frequent Elements + проговор (записать на телефон)", lc: 347, talk: "lc347" },
            { id: "w2-wed-2", text: "Вариация на зачёт (≈20 мин): ErrAccountClosed в W1-2 — закрытый счёт отклоняет Deposit и Withdraw; через Transfer, после двух обёрток, errors.Is отличает его от нехватки средств", links: ["p-account", "c39"] },
            { id: "w2-wed-3", text: "Вариация на зачёт (≈10 мин): typed nil — в W2-1 вернуть nil *ValidationError через error; до запуска сказать, что увидит вызывающий, затем исправить возврат", links: ["p-validation", "c33", "q2"] },
            { id: "w2-wed-4", text: "Вариация на зачёт (≈10 мин): defer — значение параметром против захвата переменной замыканием; изменить переменную после defer и предсказать вывод, затем — что вернёт return с именованным и с безымянным результатом. Если LC 347 заняла больше часа — эту вариацию перенести в резерв недели", links: ["c35", "q31", "p-deferpanic"] }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w2-thu-1", text: "Map по спецификации: порядок обхода не задан, запись в nil map — panic, адрес элемента взять нельзя, ключ должен быть сравнимым; map не потокобезопасна. Отдельно: после delete map не уменьшает свою таблицу, но удалённые значения сама больше не удерживает", links: ["c32", "c40", "q33"], refs: [{ t: "Spec: Map types", u: "https://go.dev/ref/spec#Map_types" }, { t: "Go maps in action", u: "https://go.dev/blog/maps" }] },
            { id: "w2-thu-6", text: "W2-4 Пакет платежей (≈25 мин): проверить все платежи и вернуть все проблемы одной ошибкой через errors.Join; errors.Is находит любую. Проговор", links: ["p-paybatch", "c39"], talk: "money-batch" }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w2-sat-1", text: "Шпаргалка Go vs Kotlin своими словами: nil/zero values, ошибки, struct vs data class, embedding, interfaces, видимость", links: ["c40", "c65", "q33", "q34", "q52"] },
            { id: "w2-sat-2", text: "LeetCode 238. Product of Array Except Self + проговор (записать)", lc: 238, talk: "lc238" },
            { id: "w2-sat-3", text: "Повтор LC 1 без текста (≈15 мин): решить Two Sum с чистого листа и проговорить по 4 шагам, диалог не открывать; follow-up про отсортированный массив — своими словами" },
            { id: "w2-sat-4", text: "Самопроверка недели вслух по-английски: блоки «Самопроверка недели» и «Проговорить по-английски» внизу страницы" },
            { id: "w2-sat-5", text: "Tell me about yourself, версия 0 (≈15 мин): 60–90 секунд по-английски — кто ты, чем силён, почему Go; записать", talk: "why-go" }
          ]
        }
      ],
      leetcode: [347, 238],
      english: [
        "How does error handling in Go differ from exceptions in Kotlin or Java?",
        "What is a zero value and why does it matter?",
        "When do you use a pointer receiver?",
        "Why can returning a nil pointer as an error give the caller a non-nil error?",
        "Tell me about yourself — version 0, 60–90 seconds."
      ],
      selfCheck: [
        "Какие нулевые значения у int, string, *T, []T, map[K]V, chan T и error?",
        "Чем errors.Is отличается от errors.As?",
        "Когда метод объявлять на pointer receiver?",
        "Почему nil-указатель, возвращённый как error, даёт err != nil?",
        "В каком порядке выполняются отложенные вызовы и когда вычисляются их аргументы?"
      ],
      gaps: []
    },

    // ───────────────────────────── НЕДЕЛЯ 3 ─────────────────────────────
    {
      id: "w3",
      title: "Биты и закрепление недель 1–2",
      goal: "Читать и менять биты без подсказки — операторы, сдвиги, маски, с результатом в битах до запуска — и закрепить недели 1–2 на Money, Account и двух разборах.",
      done: "W3-1…W3-4 решены на сервере; LC 191, 231, 136 и 338 — на Go, LC 268 — в среду или в резерве; вариация Account с валютой и ParseMoney лежат в go-prep с тестами; оба разбора пройдены, ошибки названы до ответа. Самопроверка недели проговорена вслух по-английски без подсказок.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w3-mon-4", text: "Биты, часть 1: справка «Биты в Go», разделы 1–3 — как читать биты, переполнение и отрицательные числа, операторы & | ^ &^; у каждой строки сначала назови биты результата, потом сверь", links: ["g-go-bits", "c73"] },
            { id: "w3-mon-5", text: "Quiz q56 и q57 — ответ до вариантов: переполнение uint8, сдвиг и деление отрицательного числа. q57 — до справки о сдвигах, для диагностики: ошибся — вернись к нему во вторник после раздела 4", links: ["q56", "q57"] },
            { id: "w3-mon-6", text: "LeetCode 191. Number of 1 Bits + проговор: два решения — x & (x-1) и bits.OnesCount32", lc: 191, talk: "lc191" }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w3-tue-6", text: "Биты, часть 2: справка, разделы 4–5 — сдвиги без маски и по маске: проверить, поставить, снять, переключить бит, вырезать и записать поле; результат каждой строки — до сверки", links: ["g-go-bits-shifts", "g-go-bits-masks"] },
            { id: "w3-tue-5", text: "Битовые операции (≈20 мин): диаграмма 9 — &, |, ^, &^, сдвиги, маски степени двойки, приоритет & и ==; ответы вслух до раскрытия", links: ["sim9"] },
            { id: "w3-tue-7", text: "W3-1 Флаги прав Perm: 1 << iota, Has, Add, Remove через &^, Toggle, String и Parse «rwx». Проговор", links: ["p-perm"], talk: "w3-1" },
            { id: "w3-tue-8", text: "LeetCode 231. Power of Two (≈10 мин): n > 0 && n&(n-1) == 0 — почему это работает, на 64 и 96 в битах", lc: 231 }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w3-wed-4", text: "Биты, часть 3: справка, разделы 6–7 — x&(x-1), x&-x, XOR и math/bits; вывод примеров из раздела «Код и тренировка» — до запуска", links: ["g-go-bits-tricks"] },
            { id: "w3-wed-5", text: "W3-2 Битовое множество на []uint64: Add, Has, Remove, Len через bits.OnesCount64, Union и Elems по возрастанию. Проговор", links: ["p-bitset"], talk: "w3-2" },
            { id: "w3-wed-6", text: "LeetCode 136. Single Number + проговор; 268. Missing Number — тем же XOR, если среда укладывается в 90 минут, иначе — в резерв недели (Пт или Вс)", lc: 136, talk: "lc136" }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w3-thu-6", text: "W3-3 Money.Allocate: раздел суммы на n частей без потери цента — вариация W1-1 на закрепление. Проговор", links: ["p-allocate", "p-money"], talk: "w3-3" },
            { id: "w3-thu-7", text: "Вариация Account на зачёт (≈40 мин): счёт хранит Money с валютой (W1-1 + W1-2); Deposit, Withdraw и Transfer в другой валюте — ErrCurrencyMismatch через %w; table-driven тест: валюта совпала, не совпала, не хватает средств", links: ["p-account", "p-money", "g-go-testing-table"] }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w3-sat-8", text: "Разбор 1 (≈45 мин): чужой код с шестью ошибками недель 1–2 — причины назвать до ответа, исправить, тесты зелёные", links: ["g-week3-review-1"] },
            { id: "w3-sat-9", text: "Разбор 2 (≈30 мин): эталон W1-2 и альтернативы — по каждому решению «так, потому что… — иначе, если…»", links: ["g-week3-review-2", "p-account"] },
            { id: "w3-sat-10", text: "Базовая задача (≈40 мин): ParseMoney(\"12.50 EUR\") → Money; ошибка-тип *ParseError с полями Input и Reason, вызывающий достаёт её через errors.As; table-driven тест: целые, центы, JPY без дробной части, отрицательные, мусор", links: ["p-money", "c33", "g-go-testing-table"] },
            { id: "w3-sat-15", text: "W3-4 Money.Add и Mul без переполнения (≈30 мин): ErrOverflow у границы int64 — проверка до операции, умножение через bits.Mul64; продолжение вариации Add недели 1. Проговор", links: ["p-overflow", "p-money", "g-go-bits-types", "g-go-bits-mathbits"], talk: "money-overflow" },
            { id: "w3-sat-11", text: "LeetCode 338. Counting Bits + проговор: dp[i] = dp[i>>1] + i&1 — почему так", lc: 338, talk: "lc338" },
            { id: "w3-sat-12", text: "Дополнительно: LeetCode 371. Sum of Two Integers — сложение через XOR и перенос", lc: 371, optional: true },
            { id: "w3-sat-13", text: "Карточка c73 — «Коротко по-английски» вслух; quiz q58 — поле из знакового байта по маске и без", links: ["c73", "q58"] },
            { id: "w3-sat-14", text: "Самопроверка недели вслух по-английски: блоки «Самопроверка недели» и «Проговорить по-английски» внизу страницы" }
          ]
        }
      ],
      leetcode: [191, 231, 136, 268, 338],
      english: [
        "What does the AND NOT operator do in Go?",
        "How do you test, set and clear a bit with a mask?",
        "How do signed and unsigned right shifts differ in Go?",
        "Why does x & (x-1) clear the lowest set bit?"
      ],
      selfCheck: [
        "Чем a &^ b отличается от a & ^b и от a ^ b?",
        "Что напечатает -7 >> 1 и почему не -3?",
        "Как одним выражением проверить, что n — степень двойки?",
        "Как вырезать биты 4–7 из uint16 и почему у знакового числа маска нужна после сдвига?",
        "Почему u += 100 для u := uint8(200) даёт 44, а var b uint8 = 300 не компилируется?"
      ],
      gaps: []
    },

    // ───────────────────────────── НЕДЕЛЯ 4 ─────────────────────────────
    {
      id: "w4",
      title: "Идиомы Go II: slice, map, строки, generics, итераторы, тесты",
      goal: "Уверенно отвечать на «что выведет код» про slice и map, писать table-driven тесты, простой generic-код и свои итераторы, объясняя всё вслух.",
      done: "10 задач «что выведет код» из плана и q1 решены с объяснением; CLI txsum покрыт тестами; W4-5 (итераторы) зелёный на сервере; LC 3, 15, 739 проговорены; CI в go-prep зелёный, тренировка с ассемблером пройдена.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w4-mon-1", text: "Slice изнутри: header (ptr, len, cap), рост при append, общий backing array, copy, s[a:b:c]", links: ["c29"], refs: [{ t: "Go Slices: usage and internals", u: "https://go.dev/blog/slices-intro" }, { t: "The mechanics of append", u: "https://go.dev/blog/slices" }] },
            { id: "w4-mon-2", text: "Ловушки aliasing и удержания памяти — сначала ответ без вариантов", links: ["q6", "q4"] },
            { id: "w4-mon-3", text: "LeetCode 3. Longest Substring Without Repeating Characters + проговор", lc: 3, talk: "lc3" }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w4-tue-2", text: "По желанию: SwissTable в Go 1.24+ — достаточно уметь сказать одну фразу, что изменилось", links: ["c30", "c31", "sim7"], optional: true },
            { id: "w4-tue-3", text: "Строки: string vs []byte vs []rune, UTF-8, strings.Builder. Дополнительно: 100 Go Mistakes — Data Types, Strings, Control Structures", links: ["c41"], refs: [{ t: "Strings, bytes, runes and characters in Go", u: "https://go.dev/blog/strings" }, { t: "100go.co", u: "https://100go.co/" }] },
            { id: "w4-tue-4", text: "W4-1 Remove(s, i) в двух версиях + тест, показывающий порчу исходного slice. Проговор (записать)", links: ["p-removeslice"], talk: "w4-1" },
          ]
        },
        {
          label: "Ср", minutes: 105, tasks: [
            { id: "w4-wed-1", text: "Generics: type parameters, any, comparable, constraints с ~, cmp.Ordered; в Go 1.27 — generic-методы (у метода свои параметры типа; у методов интерфейса — нет, и generic-метод не может реализовать метод интерфейса)", links: ["c42", "p-generics"], refs: [{ t: "Tutorial: Getting started with generics", u: "https://go.dev/doc/tutorial/generics" }] },
            { id: "w4-wed-2", text: "W4-2 Map/Filter/Reduce и Set[T comparable]; W4-3 та же функция через интерфейс — сравнить", links: ["p-generics", "c42"], talk: "w4-3" },
            { id: "w4-wed-5", text: "Итераторы (Go 1.23+): range по функции, iter.Seq и Seq2, yield и break, defer в теле цикла; готовые slices.Values, slices.Sorted, maps.Keys, strings.Lines. Справка: разделы 1–4 и вопросы 1–3, 5, 6 раздела 8", links: ["c75", "g-iterators", "c37"], refs: [{ t: "Go blog: Range Over Function Types", u: "https://go.dev/blog/range-functions" }] },
            { id: "w4-wed-3", text: "LeetCode 15. 3Sum + проговор", lc: 15, talk: "lc15" }
          ]
        },
        {
          label: "Чт", minutes: 120, tasks: [
            { id: "w4-thu-1", text: "Модули, пакеты, internal/, раскладка cmd/ + internal/; задачи недель 1–4 — пакетами в своём go-prep", links: ["c43", "g-go-prep"] },
            { id: "w4-thu-2", text: "Тесты: table-driven, t.Run, t.Helper, t.Parallel, go test -cover, golangci-lint; в go-prep — CI на GitHub Actions: vet, test -race, golangci-lint. Learn Go with Tests: 2–3 главы", links: ["c44", "q35", "g-go-prep-ci", "g-go-testing"], refs: [{ t: "package testing", u: "https://pkg.go.dev/testing" }, { t: "Learn Go with Tests", u: "https://quii.gitbook.io/learn-go-with-tests" }] },
            { id: "w4-thu-3", text: "Тесты на новых случаях: W1-2 — закрытый счёт и валюта из недель 2–3 (тренировку недели 1 не повторять) и W4-2 — в go-prep, рядом с тестами практикума", links: ["p-account", "p-generics"] },
            { id: "w4-thu-4", text: "Проговор «что выведет код» P1–P5: по одной английской фразе-объяснению", talk: "p1-p10" },
            { id: "w4-thu-5", text: "Тренировка (≈30 мин): сборка с ассемблером и без — -gcflags=-S, '-N -l', -m, go tool objdump, GOSSAFUNC, бенчмарк с -benchmem", links: ["g-go-prep-asm", "c6", "c24"] }
          ]
        },
        {
          label: "Сб", minutes: 270, tasks: [
            { id: "w4-sat-1", text: "«Что выведет код»: P1–P10 из плана и замыкание в цикле — сначала ответ, потом сверка", links: ["q1"] },
            { id: "w4-sat-8", text: "W4-5 свои итераторы: Set.All, Filter, Take, NumberedLines — ленивые, останавливаются по break, обходятся повторно. Проговор (записать)", links: ["p-iterseq", "g-iterators"], talk: "w4-5" },
            { id: "w4-sat-9", text: "Дополнительно: W4-6 слияние двух отсортированных потоков через iter.Pull — stop через defer", links: ["p-mergeseq", "g-iterators-pull", "c37"], optional: true },
            { id: "w4-sat-7", text: "Дополнительно: задачи из банков вопросов собеседований (вторичный материал, ответы сверять с документацией)", optional: true, refs: [{ t: "39 вопросов (Нияз)", u: "https://t.me/niyaz_golang/758" }, { t: "ТОП-12 Ozon", u: "https://t.me/niyaz_golang/672" }] },
            { id: "w4-sat-2", text: "W4-4 CLI txsum: CSV account,amount,currency → балансы; ошибки строк собирать; table-driven тесты парсера", links: ["p-txsum"], talk: "w4-4" },
            { id: "w4-sat-3", text: "LeetCode 739. Daily Temperatures + проговор (записать)", lc: 739, talk: "lc739" },
            { id: "w4-sat-4", text: "Дополнительно: LC 56 Merge Intervals и LC 146 LRU Cache", lc: 146, talk: "lc146", optional: true },
            { id: "w4-sat-5", text: "Дополнительно: вопросы интервьюера Senior Go с Хабра про slice, map, каналы, ошибки — ответить, потом сверить с документацией", optional: true, refs: [{ t: "Habr: «Коллеги, вы меня огорчаете»", u: "https://habr.com/ru/articles/521582" }] },
            { id: "w4-sat-6", text: "Контрольная точка: квиз по идиомам — q1–q6 в режиме «сначала ответ без вариантов». q1, q2, q3, q6 — те же ловушки, что P9, P6, P5 и P1–P2 из первой задачи дня, но в виде рабочего кода: проверка, что понял, а не запомнил ответ; q4 и q5 — новые", links: ["q1", "q2", "q3", "q4", "q5", "q6"] }
          ]
        }
      ],
      leetcode: [3, 15, 739, 56, 146],
      english: [
        "How does append work and when does it reallocate?",
        "Are Go maps safe for concurrent use?",
        "When would you use generics, and when would you avoid them?",
        "How do iterators work in Go 1.23, and what happens when the loop breaks early?",
        "How do you structure tests in Go?",
        "Tell me about yourself — version 1, with one concrete story and a number."
      ],
      selfCheck: [
        "Что происходит при append, когда len == cap? И когда len < cap?",
        "Почему нельзя написать &m[\"k\"]?",
        "Три способа безопасно использовать map из нескольких горутин?",
        "Чем []byte(s) отличается от []rune(s), что возвращает len(s)?",
        "Что вернёт yield после break и что сделает рантайм, если итератор вызовет его ещё раз?",
        "Как выглядит table-driven тест и зачем t.Helper()?"
      ],
      gaps: [
        "В quiz «Сначала свой ответ» и в «Что выведет код» ответ пишется своими словами и автоматически не сверяется."
      ]
    },

    // ───────────────────────────── НЕДЕЛЯ 5 ─────────────────────────────
    {
      id: "w5",
      title: "Конкурентность I: горутины, каналы, select, sync",
      goal: "Писать worker pool, pipeline и fan-in без гонок и утечек и объяснять по-английски, кто владеет горутиной и кто закрывает канал.",
      done: "W5-1…W5-5 работают под go test -race (в go-prep: ./week5/...); на каждый ответ «кто закрывает канал и как горутина завершится» есть одно предложение.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w5-mon-1", text: "Горутины, WaitGroup; горутина vs поток ОС; data race vs race condition", links: ["c1", "c2"], refs: [{ t: "The Go Memory Model", u: "https://go.dev/ref/mem" }, { t: "Data Race Detector", u: "https://go.dev/doc/articles/race_detector" }] },
            { id: "w5-mon-2", text: "Go blog: Pipelines and cancellation", refs: [{ t: "go.dev/blog/pipelines", u: "https://go.dev/blog/pipelines" }] },
            { id: "w5-mon-3", text: "LeetCode 155. Min Stack + проговор", lc: 155 }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w5-tue-1", text: "Каналы: буфер что меняет и чего не меняет (закон Литтла); nil/open/closed; диаграмма передачи значения", links: ["c13", "c14", "g-prim-channel", "sim3", "q45"] },
            { id: "w5-tue-2", text: "W5-1 Worker pool: N воркеров, канал задач, канал результатов, отправитель закрывает канал после всех отправок. Проговор", talk: "w5-1", links: ["p-workerpool", "c12", "q15", "c63"] },
            { id: "w5-tue-3", text: "W5-2 Pipeline generator → square → sink с остановкой через context", links: ["p-pipeline", "c63"] }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w5-wed-1", text: "select: выбор ветки, default, отмена — только Base-уровень; задача с запасной веткой — сначала ответ без вариантов", links: ["c18", "g-prim-select", "q22"] },
            { id: "w5-wed-2", text: "W5-3 Fan-in merge нескольких каналов с WaitGroup и закрытием выхода", links: ["p-fanin"] },
            { id: "w5-wed-3", text: "Code review без вариантов: на вкладке quiz включить «Сначала свой ответ», записать баг и исправление, потом открыть варианты и разбор", links: ["q12", "q15", "q21"] },
            { id: "w5-wed-4", text: "LeetCode 567. Permutation in String + проговор (записать)", lc: 567 }
          ]
        },
        {
          label: "Чт", minutes: 110, tasks: [
            { id: "w5-thu-1", text: "sync: Mutex, RWMutex, Once, WaitGroup, Cond, atomic; channel vs mutex — дерево решения (диаграмма 12); CAS — диаграммы 5 (CAS) и 8 (Mutex) с ответами вслух", links: ["c15", "c20", "c21", "c22", "c56", "c74", "g-primitives", "sim12", "sim5", "sim8"] },
            { id: "w5-thu-2", text: "W5-4 Счётчик тремя способами (Mutex, atomic, канал) + бенчмарк. W5-5 SafeCache на map + RWMutex", talk: "w5-4", links: ["p-counter", "p-safecache"] },
            { id: "w5-thu-3", text: "Ловушки sync по задачам quiz: копия WaitGroup, повторный Lock (q8), double-checked locking, указатель из защищённой map; deadlock, livelock и starvation (диаграмма 11); Cond: Signal вместо Broadcast, if вместо for. В коде повторный Lock и забытый Unlock — в кате С2", links: ["q7", "q8", "q13", "q14", "c55", "sim11", "q44", "q46", "q47"] },
            { id: "w5-thu-5", text: "Ката С1 (15 мин): максимум из многих горутин — CAS-цикл на atomic.Int64; -race молчит, ошибку ловит итог", links: ["s1-1", "p-peak", "c20", "sim5"] },
            { id: "w5-thu-6", text: "Ката С2 (20 мин): реестр под мьютексом — Unlock на пути ошибки, ресивер-указатель, ошибка с %w", links: ["s1-2", "p-registry", "c21", "q8"] }
          ]
        },
        {
          label: "Сб", minutes: 285, tasks: [
            { id: "w5-sat-1", text: "Прогнать W5-1…W5-5 в go-prep: go test -race ./week5/...; для каждой горутины записать владельца и путь завершения", links: ["p-workerpool", "p-pipeline", "p-fanin", "p-counter", "p-safecache"] },
            { id: "w5-sat-6", text: "Ката С3 (20 мин): кэш под RWMutex — без повторного RLock: ждущий писатель не пускает новых читателей", links: ["s2-1", "p-rwcache", "p-safecache", "c21"] },
            { id: "w5-sat-7", text: "Ката С4 (25 мин): ленивая загрузка — одна на всех, повтор после ошибки; почему не sync.Once", links: ["s2-2", "p-lazyload", "c22"] },
            { id: "w5-sat-2", text: "Дополнительно: 100 Go Mistakes — Concurrency Foundations", optional: true, refs: [{ t: "100go.co", u: "https://100go.co/" }] },
            { id: "w5-sat-3", text: "LeetCode 150. Evaluate Reverse Polish Notation + проговор", lc: 150 },
            { id: "w5-sat-4", text: "Проговор worker pool и «channel vs mutex» по-английски, записать", talk: "w5-1" },
            { id: "w5-sat-5", text: "Самопроверка недели вслух" }
          ]
        }
      ],
      leetcode: [155, 567, 150],
      english: [
        "How does a goroutine differ from an OS thread?",
        "Can a program have a race condition without a data race?",
        "What does a channel buffer change, and what does it not change?",
        "Who should close a channel, and why?",
        "When would you choose a mutex over a channel?"
      ],
      selfCheck: [
        "Что произойдёт при чтении/записи/закрытии nil, открытого и закрытого канала?",
        "Почему закрывает канал отправитель, а не получатель?",
        "Как ограничить число одновременно работающих горутин?",
        "Чем atomic не заменяет mutex для составного инварианта?",
        "Как бы ты проверил отсутствие гонок в CI?"
      ],
      gaps: []
    },

    // ───────────────────────────── НЕДЕЛЯ 6 ─────────────────────────────
    {
      id: "w6",
      title: "Конкурентность II и минимум рантайма",
      goal: "Писать за 20–30 минут отменяемые конкурентные решения (errgroup, rate limit, graceful shutdown) и на базовом уровне объяснять GMP, GC и escape analysis.",
      done: "6 эталонных решений пишутся за 20–30 мин; найдена утечка горутины через pprof; пройдены контрольный квиз и виртуальный live coding («финальный босс» с тестом на утечки); go test -race ./week6/... в go-prep зелёный.",
      days: [
        {
          label: "Пн", minutes: 115, tasks: [
            { id: "w6-mon-1", text: "context: отмена, таймауты, WithoutCancel; передача ctx в I/O", links: ["c22", "q9", "q10", "c72", "g-prim-context"], refs: [{ t: "package context", u: "https://pkg.go.dev/context" }] },
            { id: "w6-mon-2", text: "W6-1 ParallelFetch: errgroup.WithContext + SetLimit, первая ошибка отменяет остальных", talk: "w6-1", links: ["p-parallelfetch", "q16", "c63"], refs: [{ t: "errgroup", u: "https://pkg.go.dev/golang.org/x/sync/errgroup" }] },
            { id: "w6-mon-3", text: "LeetCode 200. Number of Islands + проговор", lc: 200 },
            { id: "w6-mon-4", text: "Справка «database/sql за 10 минут» (≈10 мин): пул, QueryRow и Scan, обход Rows, NULL, транзакция — перед первой катой трека данных", links: ["g-data-sql"] },
            { id: "w6-mon-5", text: "Ката Д3.1 (15 мин): таймаут запроса — WithTimeout от ctx вызывающего: медленная база — ровно QueryTimeout, отмена раньше — сразу Canceled", links: ["d3-1", "p-querytimeout", "c22", "q9"] }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w6-tue-1", text: "select-паттерны и ловушки: errgroup после Wait, eager evaluation, time.After в цикле", links: ["q16", "q17", "q11"] },
            { id: "w6-tue-2", text: "W6-2 Rate limiter token bucket; сравнить с golang.org/x/time/rate. Проговор", links: ["p-ratelimit"], talk: "w6-2", refs: [{ t: "x/time/rate", u: "https://pkg.go.dev/golang.org/x/time/rate" }] }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w6-wed-1", text: "Утечки горутин: как найти и предотвратить", links: ["p-leak", "c12"] },
            { id: "w6-wed-2", text: "W6-3 Graceful shutdown HTTP-сервера: signal.NotifyContext, Shutdown с таймаутом, дренаж фоновых воркеров", talk: "w6-3", links: ["p-shutdown", "c22"], refs: [{ t: "http.Server.Shutdown", u: "https://pkg.go.dev/net/http#Server.Shutdown" }, { t: "signal.NotifyContext", u: "https://pkg.go.dev/os/signal#NotifyContext" }] },
            { id: "w6-wed-3", text: "W6-4 Написать утечку намеренно и найти её goroutine-профилем pprof", links: ["p-leak"] },
            { id: "w6-wed-4", text: "LeetCode 102. Binary Tree Level Order Traversal + проговор", lc: 102 }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w6-thu-1", text: "Минимум рантайма для интервью: GMP и GOMAXPROCS, вытеснение, netpoller — короткие ответы; диаграмма 2 до шага 10 «ответ за минуту»", links: ["c7", "sim2", "c8", "c10"] },
            { id: "w6-thu-2", text: "Память: стек vs куча, escape analysis, GC на высоком уровне, GOGC/GOMEMLIMIT", links: ["p-escape", "c23", "c24", "c26", "c27", "sim6"], refs: [{ t: "A Guide to the Go Garbage Collector", u: "https://go.dev/doc/gc-guide" }] },
            { id: "w6-thu-3", text: "W6-5 Escape analysis: go build -gcflags=-m для трёх функций, объяснить каждую строку вывода", links: ["p-escape"] },
            { id: "w6-thu-4", text: "По желанию, Deep Dive: стек и регистры, work stealing, runnext, устройство каналов и selectgo, аллокатор, write barrier, weak/unique, iter.Pull изнутри: coro", links: ["c3", "c4", "c5", "c6", "c9", "c11", "c16", "c17", "c19", "c25", "c28", "c36", "c37", "g-prim-channel", "sim1", "sim4", "g-iterators-pull"], optional: true }
          ]
        },
        {
          label: "Пт", minutes: 35, tasks: [
            { id: "w6-fri-1", text: "«10 практик работы с данными» (≈5 мин): пробежать — к ним вернёшься по памяти в субботу недели 9", links: ["g-data-practices"] },
            { id: "w6-fri-2", text: "Ката Д1.1 (15 мин): GetAccount — нет строки → доменная ErrAccountNotFound с ID, другие ошибки с причиной, ID параметром $1", links: ["d1-1", "p-getaccount", "c47"] },
            { id: "w6-fri-3", text: "Ката Д1.2 (15 мин): колонки с NULL — указатели и sql.Null[T]; хранимый 0 — значение, а не отсутствие", links: ["d1-2", "p-nullcols", "c47", "g-data-sql-null"] }
          ]
        },
        {
          label: "Сб", minutes: 265, tasks: [
            { id: "w6-sat-1", text: "W6-6 Бенчмарк + CPU-профиль на txsum: go test -bench, pprof top/list", links: ["p-profile"], refs: [{ t: "Go Diagnostics", u: "https://go.dev/doc/diagnostics" }] },
            { id: "w6-sat-2", text: "Новое в 1.25+: container-aware GOMAXPROCS, testing/synctest — одна фраза на каждое", links: ["c38"] },
            { id: "w6-sat-7", text: "Ката С5 (25 мин): очередь на sync.Cond — Get ждёт в цикле for, Put будит всех; задача W6-7, нужен Go 1.25+", links: ["s3-1", "p-condqueue", "c56"] },
            { id: "w6-sat-3", text: "LeetCode 98. Validate Binary Search Tree + проговор", lc: 98 },
            { id: "w6-sat-4", text: "Контрольная точка: квиз по конкурентности в режиме «сначала ответ без вариантов»", links: ["q5", "q7", "q8", "q9", "q10", "q11", "q12", "q13", "q14", "q15", "q16", "q17", "q21", "q22"] },
            { id: "w6-sat-5", text: "Виртуальный live coding (Claude как интервьюер): «финальный босс» — processParallel(in, out, 5) за 5 с с тестом на утечки; проговор по-английски, разбор. В воскресный резерв — каты блоков 1–2 трека (К1.2, К2.2, К2.4 обязательно)", links: ["k2-6", "p-workerpool", "k1", "k2"] }
          ]
        }
      ],
      leetcode: [200, 102, 98],
      english: [
        "How do you cancel a group of goroutines when one of them fails?",
        "How would you implement a rate limiter in a single instance, and across many instances?",
        "How would you find and prevent a goroutine leak?",
        "Explain the GMP model in 30 seconds.",
        "Why might a variable escape to the heap, and how do you check it?"
      ],
      selfCheck: [
        "Что гарантирует и чего не гарантирует отмена context для уже запущенной работы?",
        "Чем errgroup.WithContext отличается от WaitGroup?",
        "Порядок действий при graceful shutdown сервиса с фоновыми воркерами?",
        "Что ограничивает GOMAXPROCS и почему потоков ОС может быть больше?",
        "Что задаёт GOGC и чего не гарантирует GOMEMLIMIT?"
      ],
      gaps: [
        "Deep Dive-карточки не помечены как «не обязательно для EU-интервью» — легко потратить на них время недель 5–6.",
        "Нет задачи на чтение trace-вывода (go tool trace); профиль pprof разбирается в «Бенчмарк и профиль» и «Утечка горутин»."
      ]
    },

    // ───────────────────────────── НЕДЕЛЯ 7 ─────────────────────────────
    {
      id: "w7",
      title: "Проект I: каркас ledger-сервиса",
      goal: "Сервис счетов и переводов работает end-to-end: REST, PostgreSQL через pgx, миграции, структурные логи, Docker Compose.",
      done: "Создание счёта и перевод работают через curl на docker compose up; есть ADR-001 на английском; каты К2.5 и К2.7 решены на время, тесты зелёные.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w7-mon-1", text: "ADR-001 (EN): scope — счета, переводы, балансы, double-entry; что вне scope" },
            { id: "w7-mon-2", text: "Раскладка: cmd/ledger, internal/http, internal/ledger, internal/store; Money в int64 минорных единицах", links: ["c57", "c58"], refs: [{ t: "Pinkponies Bank: платёжный сервис (GitHub)", u: "https://github.com/aleksbeloushkin-srb/go-payments-reference" }] },
            { id: "w7-mon-3", text: "LeetCode 230. Kth Smallest Element in a BST + проговор", lc: 230 }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w7-tue-1", text: "HTTP на net/http с шаблонами маршрутов Go 1.22+: POST /accounts, POST /transfers, GET /accounts/{id}; JSON — в Go 1.27 encoding/json работает поверх json/v2 (строже к невалидному UTF-8 и повторяющимся именам в v2)", links: ["p-accountsapi", "c45", "sim10", "q36", "q37", "c60"], refs: [{ t: "Routing enhancements (Go 1.22)", u: "https://go.dev/blog/routing-enhancements" }, { t: "Pinkponies Bank: платёжный сервис (GitHub)", u: "https://github.com/aleksbeloushkin-srb/go-payments-reference" }] },
            { id: "w7-tue-2", text: "Валидация входа и ошибки → HTTP-коды через errors.As (из W2-1)", links: ["p-httperr", "c46", "q39"] }
          ]
        },
        {
          label: "Ср", minutes: 120, tasks: [
            { id: "w7-wed-1", text: "PostgreSQL через pgx/v5 и pgxpool; миграции (goose или golang-migrate)", links: ["c64"], refs: [{ t: "pgx", u: "https://pkg.go.dev/github.com/jackc/pgx/v5" }] },
            { id: "w7-wed-2", text: "Управление ресурсами SQL: defer Rollback, rows.Close, rows.Err, пул соединений", links: ["c47", "q18", "q19"] },
            { id: "w7-wed-3", text: "LeetCode 236. Lowest Common Ancestor of a Binary Tree + проговор", lc: 236 },
            { id: "w7-wed-4", text: "Ката Д2.1 (15 мин): ошибка посреди обхода — rows.Err после цикла, частичный список не выглядит полным", links: ["d2-1", "p-midrows", "q18", "c47", "g-data-sql-rows"] },
            { id: "w7-wed-5", text: "Ката Д2.2 (15 мин): ранний return из цикла по rows — defer rows.Close, соединение возвращается в пул", links: ["d2-2", "p-earlyreturn", "q19", "c47"] }
          ]
        },
        {
          label: "Чт", minutes: 110, tasks: [
            { id: "w7-thu-1", text: "log/slog в JSON, request id в контексте; конфиг из переменных окружения", links: ["c48", "q38", "c71"], refs: [{ t: "log/slog", u: "https://pkg.go.dev/log/slog" }] },
            { id: "w7-thu-2", text: "Docker Compose: postgres + сервис; healthcheck" },
            { id: "w7-thu-3", text: "Ката Д2.4 (20 мин): строки потоком через iter.Seq2 — break закрывает rows, ошибка последней парой; приём — из W4-5", links: ["d2-4", "p-rowsiter", "c47", "g-iterators"] }
          ]
        },
        {
          label: "Пт", minutes: 45, tasks: [
            { id: "w7-sat-3", text: "LeetCode 215. Kth Largest Element in an Array (heap) + проговор", lc: 215 }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w7-sat-1", text: "Перевод end-to-end: создание счетов, перевод, проверка балансов через curl" },
            { id: "w7-sat-2", text: "Проговор по-английски: «Walk me through your project structure and why»", links: ["c57"], talk: "proj-structure" },
            { id: "w7-sat-4", text: "Ката К2.5 (20 мин): обёртка с таймаутом — три версии, утечку находит тест", links: ["k2-5", "p-timeout"] },
            { id: "w7-sat-5", text: "Ката К2.7 (20 мин): одна утечка — три детектора: goleak, профиль goroutineleak, synctest", links: ["k2-7", "p-leak"] }
          ]
        }
      ],
      leetcode: [230, 236, 215],
      english: [
        "Walk me through the structure of your service.",
        "Why int64 minor units instead of float64 for money?",
        "How do you map domain errors to HTTP status codes?"
      ],
      selfCheck: [
        "Где в коде граница транзакции и кто её открывает?",
        "Что будет с соединением, если забыть rows.Close?",
        "Почему бизнес-логика не зависит от net/http?"
      ],
      gaps: [
        "Нет шаблона ADR и примеров «как рассказать про проект» по-английски."
      ]
    },

    // ───────────────────────────── НЕДЕЛЯ 8 ─────────────────────────────
    {
      id: "w8",
      title: "Проект II-а: транзакции и идемпотентность",
      goal: "Перевод держит инвариант под конкурентной нагрузкой, повтор безопасен, а расхождение балансов с проводками находит сверка.",
      done: "Тест: 100 параллельных переводов, сумма балансов неизменна, -race чистый; повтор с тем же idempotency key возвращает исходный результат; W8-3 находит подстроенное расхождение и ничего не чинит; ката К3.1 решена на время.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w8-mon-1", text: "Уровни изоляции PostgreSQL; перевод в одной транзакции: SELECT … FOR UPDATE в стабильном порядке ID против дедлока", links: ["c49", "c50", "p-transfers", "c67"], refs: [{ t: "PostgreSQL: Transaction Isolation", u: "https://www.postgresql.org/docs/current/transaction-iso.html" }] },
            { id: "w8-mon-3", text: "Ката Д4.1 (20 мин): WithTx — Commit, Rollback на ошибке и панике, все запросы через tx; задача W8-5", links: ["d4-1", "p-withtx", "c47", "c67", "g-data-sql-tx"] },
            { id: "w8-mon-4", text: "Ката Д4.2 (20 мин): повтор всей транзакции при 40001 и 40P01 — растущая пауза и выход по ctx; задача W8-6", links: ["d4-2", "p-retrytx", "c49"] }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w8-tue-1", text: "Идемпотентность: таблица ключей с UNIQUE и сохранённым ответом; другой payload с тем же ключом → ошибка", links: ["c51", "p-idempotency", "c68"], talk: "idem" },
            { id: "w8-tue-2", text: "Гонка двух одинаковых запросов: атомарная вставка ключа, а не «проверить, потом вставить»", links: ["q40", "p-idempotency", "c2"] }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w8-sat-1", text: "Конкурентный тест: 100 параллельных переводов, инвариант суммы, go test -race", links: ["p-transfers", "q41", "c50"] },
            { id: "w8-sat-2", text: "Проговор: «How do you avoid double spending?»", links: ["c50", "c51"], talk: "idem" }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w8-sat-4", text: "Индексы PostgreSQL (≈45 мин): B-tree и составной индекс, EXPLAIN ANALYZE на запросе истории переводов счёта; найти и убрать N+1", links: ["c54"], refs: [{ t: "PostgreSQL: Indexes", u: "https://www.postgresql.org/docs/current/indexes.html" }, { t: "PostgreSQL: Using EXPLAIN", u: "https://www.postgresql.org/docs/current/using-explain.html" }] },
            { id: "w8-thu-5", text: "Ката Д2.3 (25 мин, локально на PostgreSQL): keyset-курсор по истории переводов — без OFFSET, страница не повторяет и не теряет строк", links: ["d2-3", "g-data-pg-keyset", "c54", "g-data-sql-pgx"] },
            { id: "w8-thu-6", text: "Ката Д1.3 (10 мин): пустой список — [] в JSON, а не null; ошибка — nil и причина", links: ["d1-3", "p-emptylist", "c47"] }
          ]
        },
        {
          label: "Пт", minutes: 45, tasks: [
            { id: "w8-mon-2", text: "LeetCode 973. K Closest Points to Origin + проговор", lc: 973 }
          ]
        },
        {
          label: "Сб", minutes: 180, tasks: [
            { id: "w8-sat-7", text: "W8-3 Сверка ledger (≈45 мин): Snapshot — балансы и проводки одного момента под одной блокировкой, глубокая копия; Reconcile находит счёт, чей баланс не равен сумме проводок, и перевод, чьи проводки не дают 0, — и ничего не чинит. Проговор", links: ["p-reconcile", "p-transfers", "c50", "q41"], talk: "reconcile" },
            { id: "w8-sat-3", text: "LeetCode 435. Non-overlapping Intervals + проговор", lc: 435 },
            { id: "w8-sat-5", text: "Ката К3.1 (10 мин): fan-in на время — Merge(ctx, ins...) с чистого листа", links: ["k3-1", "p-fanin"] },
            { id: "w8-sat-8", text: "Ката С6 (25 мин): котировка {Bid, Ask} целиком через atomic.Pointer, запасная — через sync.OnceValue; задача W8-4", links: ["s4-1", "p-quotebook", "c20"] },
            { id: "w8-sat-9", text: "Вариация В1 (≈10 мин, локально): свой Once на atomic.Bool — почему второй вызов не ждёт инициализацию; тест пишешь сам", links: ["s7-1", "p-lazyload"] },
            { id: "w8-sat-10", text: "Вариация В2 (≈15 мин, локально): два мьютекса и встречные переводы A→B и B→A — порядок блокировок, как в W8-1; тест пишешь сам", links: ["s7-2", "p-registry", "p-transfers"] }
          ]
        }
      ],
      leetcode: [973, 435],
      english: [
        "How do you make a payment API idempotent?",
        "How do you prevent deadlocks when two transfers lock the same accounts?",
        "How would you detect that balances drifted from the ledger entries?"
      ],
      selfCheck: [
        "Какой уровень изоляции выбран для перевода и почему?",
        "Почему сверка читает балансы и проводки одним снимком под одной блокировкой, а не по очереди?"
      ],
      gaps: [
        "Практикум недели — в памяти и на фейковом драйвере database/sql; настоящий PostgreSQL — в своём проекте и в кате Д2.3, только локально."
      ]
    },
    // ───────────────────────────── НЕДЕЛЯ 9 ─────────────────────────────
    {
      id: "w9",
      title: "Проект II-б: outbox → Kafka",
      goal: "События доходят до Kafka через outbox, потребитель идемпотентен, а сообщение, которое не обработать, уходит в DLQ без потери порядка по ключу.",
      done: "W9-1: relay и потребитель проходят тесты; W9-3: ретраи, ядовитое сообщение, парковка ключа, отказ DLQ без коммита; вариация у relay в своём go-prep — после N попыток событие dead, порядок по ключу сохранён; ката К3.2 решена на время.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w9-mon-3", text: "Transactional outbox: запись события в той же транзакции, что и перевод", links: ["c52", "q42", "p-outbox", "c66"], talk: "outbox", refs: [{ t: "Pinkponies Bank: платёжный сервис (GitHub)", u: "https://github.com/aleksbeloushkin-srb/go-payments-reference" }] },
            { id: "w9-mon-4", text: "Ката Д5.1 (25 мин): outbox на database/sql — событие в транзакции перевода, relay помечает после публикации; задача W9-5", links: ["d5-1", "p-outboxsql", "c52", "q42"] },
            { id: "w9-mon-5", text: "Ката Д5.2 (25 мин, локально на PostgreSQL): пачка outbox и два relay — SELECT … FOR UPDATE SKIP LOCKED, каждое событие один раз", links: ["d5-2", "g-data-pg-outboxbatch", "c66", "c52"] }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w9-tue-3", text: "Relay-воркер публикует в Kafka (at-least-once): владелец горутины, остановка, ретраи", links: ["p-outbox", "c52", "c12", "c22", "c63", "c66"], refs: [{ t: "Pinkponies Bank: платёжный сервис (GitHub)", u: "https://github.com/aleksbeloushkin-srb/go-payments-reference" }] },
            { id: "w9-tue-4", text: "Ката Д5.3 (25 мин, локально на PostgreSQL): аренда вместо открытой транзакции — claimed_until, публикация вне транзакции, Release", links: ["d5-3", "g-data-pg-lease", "c66"] },
            { id: "w9-tue-5", text: "Ката Д3.2 (15 мин): итог после ухода клиента — WithoutCancel и свой таймаут: статус записан, зависшая база не держит запись вечно", links: ["d3-2", "p-detached", "c68", "q10"] }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w9-wed-4", text: "Consumer с идемпотентной обработкой; consumer groups, партиции, порядок по ключу", links: ["c53", "q43", "p-outbox"], refs: [{ t: "Apache Kafka documentation", u: "https://kafka.apache.org/documentation/" }] },
            { id: "w9-wed-5", text: "LeetCode 621. Task Scheduler + проговор", lc: 621 }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w9-thu-6", text: "Kafka для собеседования (≈30 мин): порядок и партиции, consumer group и ребаланс, коммит offset, гарантии доставки, acks и реплики, DLQ, лаг, retention и compaction — сначала ответ вслух, потом сверка", links: ["g-kafka-interview", "c53"] },
            { id: "w9-thu-5", text: "Docker Compose: добавить Kafka" },
            { id: "w9-thu-7", text: "Ката Д5.5 (10 мин, устно): будильник после COMMIT, уборка опубликованного и когда переходить на CDC", links: ["d5-5", "c66", "c52"] }
          ]
        },
        {
          label: "Пт", minutes: 45, tasks: [
            { id: "w9-fri-1", text: "LeetCode 23. Merge k Sorted Lists + проговор", lc: 23 }
          ]
        },
        {
          label: "Сб", minutes: 180, tasks: [
            { id: "w9-sat-9", text: "W9-3 Потребитель с DLQ (≈45 мин): временная ошибка — повтор с паузой, постоянная — сразу в DLQ, ключ паркуется, offset — только после исхода, отказ DLQ — без коммита. Вариация (≈10 мин, в своём go-prep, без проверки на сервере): та же логика у relay W9-1 — у события attempts, после N неудачных Publish — dead, порядок по ключу сохраняется. Проговор", links: ["p-dlq", "d5-4", "p-outbox", "c53", "q43"], talk: "dlq" },
            { id: "w9-sat-7", text: "Ката К3.2 (25 мин): fan-out по ключу — как партиции Kafka этой недели", links: ["k3-2", "p-fanout"] },
            { id: "w9-sat-10", text: "Ката С7 (25 мин): sync.Pool без утечки данных — Reset до записи, копия до Put; задача W9-4. Бенчмарк sync.Map — локально", links: ["s5-1", "p-poolbuf"] },
            { id: "w9-sat-11", text: "Вариация В3 (≈10 мин, локально): найти вложенный RLock по дампу горутин после go test -timeout 5s", links: ["s7-3", "p-rwcache"] },
            { id: "w9-sat-12", text: "«10 практик работы с данными» по памяти (≈10 мин): назвать каждую практику и кату, где она тренировалась, потом сверить со справкой", links: ["g-data-practices"] },
            { id: "w9-sat-8", text: "Проговор: «Why outbox instead of publishing after commit?»", links: ["c52", "q42"], talk: "outbox" }
          ]
        }
      ],
      leetcode: [621, 23],
      english: [
        "Why use a transactional outbox?",
        "What delivery guarantee does your consumer have, and how do you handle duplicates?",
        "What do you do with a message that keeps failing?"
      ],
      selfCheck: [
        "Что произойдёт, если процесс упадёт между commit и публикацией в Kafka без outbox?",
        "Почему exactly-once на уровне бизнес-эффекта достигается идемпотентностью потребителя?",
        "Почему после ухода сообщения в DLQ следующие сообщения того же ключа тоже паркуются?"
      ],
      gaps: [
        "Нет диаграммы «перевод → outbox → Kafka → потребитель»: путь события пока только в карточках c52, c53 и задаче W9-1.",
        "Практикум недели — в памяти и на фейковом драйвере database/sql; PostgreSQL (каты Д5.2, Д5.3) и Kafka в Docker Compose — только локально.",
        "Вариация W9-3 у relay проверяется только своими тестами в go-prep: на сервере её нет."
      ]
    },
    // ───────────────────────────── НЕДЕЛЯ 10 ─────────────────────────────
    {
      id: "w10",
      title: "Проект III: gRPC, тесты, бенчмарки",
      goal: "У сервиса есть gRPC API, интеграционные тесты на настоящих PostgreSQL и Kafka, бенчмарк горячего пути.",
      done: "Интеграционные тесты на testcontainers зелёные в CI; есть один бенчмарк с объяснением результатов; каты К3.5 и К3.8 решены на время, тесты зелёные.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w10-mon-1", text: "proto + генерация (buf или protoc); gRPC Transfer и GetBalance", links: ["c61"], refs: [{ t: "gRPC Go quick start", u: "https://grpc.io/docs/languages/go/quickstart/" }] },
            { id: "w10-mon-2", text: "LeetCode 133. Clone Graph + проговор", lc: 133 }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w10-tue-1", text: "Interceptors: логирование, дедлайн, перевод ошибок в gRPC-статусы", links: ["c61"] },
            { id: "w10-tue-2", text: "Проговор: «REST vs gRPC — when would you choose which?»", links: ["c61", "c60"], talk: "grpc-rest" }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w10-wed-1", text: "Unit-тесты: table-driven, фейки на границах, без sleep для синхронизации" },
            { id: "w10-wed-2", text: "testing/synctest для кода со временем (Go 1.25)", links: ["c38"], refs: [{ t: "testing/synctest", u: "https://pkg.go.dev/testing/synctest" }] },
            { id: "w10-wed-3", text: "LeetCode 207. Course Schedule + проговор", lc: 207 }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w10-thu-1", text: "Интеграционные тесты: testcontainers-go для PostgreSQL и Kafka", links: ["g-pilot-trouble"], refs: [{ t: "testcontainers-go", u: "https://golang.testcontainers.org/" }] },
            { id: "w10-thu-2", text: "golangci-lint и go test -race в CI" }
          ]
        },
        {
          label: "Пт", minutes: 45, tasks: [
            { id: "w10-sat-3", text: "LeetCode 994. Rotting Oranges + проговор", lc: 994 }
          ]
        },
        {
          label: "Сб", minutes: 280, tasks: [
            { id: "w10-sat-1", text: "Бенчмарк горячего пути + allocs/op; если есть аллокации — escape analysis", links: ["c24"] },
            { id: "w10-sat-2", text: "Покрытие: где тестов нет намеренно и почему (записать в README)" },
            { id: "w10-sat-4", text: "Ката К3.5 (30 мин): ограничение работы в полёте — задача W5-1 пулом, семафором и errgroup.SetLimit", links: ["k3-5", "p-workerpool"] },
            { id: "w10-sat-5", text: "Ката К3.8 (25 мин): errgroup на каналах и sync.Once; сравнить с x/sync/errgroup", links: ["k3-8", "p-parallelfetch"] },
            { id: "w10-sat-7", text: "Ката С8 (25 мин): singleflight — одна загрузка на много вызывающих, уход по ctx, ошибка всем ждавшим; задача W10-1", links: ["s6-1", "p-singleflight", "c69"] },
            { id: "w10-sat-8", text: "Шаг С8+ (10 мин): semaphore.Weighted рядом с К3.5 — вес вместо счёта, Acquire(ctx, n) и запрос больше ёмкости", links: ["s6-2"], optional: true },
            { id: "w10-sat-9", text: "Вариация В4 (≈10 мин, локально): sync.OnceValues с ошибкой — повтора нет; когда это нормально, а когда нужен свой повтор (С4)", links: ["s7-4", "p-lazyload"] }
          ]
        }
      ],
      leetcode: [133, 207, 994],
      english: [
        "REST vs gRPC — when would you choose which?",
        "How do you test code that talks to a database?",
        "How do you test time-dependent concurrent code without sleeps?"
      ],
      selfCheck: [
        "Что тестируется unit-тестом, а что только интеграционным?",
        "Как дедлайн клиента gRPC доходит до запроса в PostgreSQL?",
        "Что показал бенчмарк и какой вывод ты из него сделал?"
      ],
      gaps: [
        "Нет разобранного интеграционного теста на testcontainers-go: в c64 библиотека только названа."
      ]
    },

    // ───────────────────────────── НЕДЕЛЯ 11 ─────────────────────────────
    {
      id: "w11",
      title: "Пилот в банке: изменение в чужом коде",
      goal: "Внести две новые возможности в чужой код из трёх сервисов по его правилам и не сломать его гарантий: перевод одной проводкой и клиент со счётом и событием через outbox.",
      done: "Данные и свои тесты пилотов 1 и 2 зелёные под -race; make lint и make e2e чистые; решение про дедупликацию в notifications записано в PILOT.md; три отличия банковского ledger от своего записаны.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w11-mon-4", text: "Своя ветка от pilot/start и первый прогон до правок (≈20 мин): make test, make test-integration, make lint", links: ["g-pilot-start"], refs: [{ t: "Pinkponies Bank: банк из трёх сервисов (GitHub)", u: "https://github.com/aleksbeloushkin-srb/pinkponies-bank" }] },
            { id: "w11-mon-3", text: "Ката П1.1 (60 мин): прочитать банк — README.md, docs/ARCHITECTURE.md, docs/EXTENDING.md и код ledger — и набросать план первого пилота на полстраницы", links: ["g-pilot-p1-1"] }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w11-tue-2", text: "Ката П1.2 (20 мин): миграция — новый вид операции в таблице transactions", links: ["g-pilot-p1-2"] },
            { id: "w11-tue-3", text: "Ката П1.3 (40 мин): сквозной путь — один перевод от обработчика до проводки", links: ["g-pilot-p1-3"] },
            { id: "w11-tue-4", text: "Ката П1.4 (25 мин): отказы — верный код и причина, после отказа ничего не остаётся", links: ["g-pilot-p1-4"] }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w11-wed-4", text: "Ката П1.5 (30 мин): идемпотентность — повтор и тот же ключ с другим запросом", links: ["g-pilot-p1-5", "c51"] },
            { id: "w11-wed-5", text: "Ката П1.6 (30 мин): конкурентность — встречные переводы и одновременные повторы", links: ["g-pilot-p1-6", "c50"] },
            { id: "w11-wed-3", text: "Ката П1.7 (30 мин): свои тесты, make lint и рассказ о пилоте 1 по-английски", links: ["g-pilot-p1-7"], talk: "pilot-transfer" }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w11-thu-5", text: "Сверка пилота 1 с эталоном (15 мин): где пошёл другим путём и почему", links: ["g-pilot-compare"] },
            { id: "w11-thu-4", text: "Ката П2.1 (45 мин): миграции ledger и контракт события customer.created", links: ["g-pilot-p2-1"] },
            { id: "w11-thu-6", text: "Ката П2.2, начало (30 мин из 90): сценарий CreateCustomer и юнит-тесты на фейках", links: ["g-pilot-p2-2", "c52", "c67"] }
          ]
        },
        {
          label: "Пт", minutes: 60, tasks: [
            { id: "w11-fri-1", text: "Ката П2.2, окончание (60 мин): обработчик, повторы и «всё или ничего» — группа тестов зелёная", links: ["g-pilot-p2-2"] }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w11-sat-6", text: "Ката П2.3 (120 мин): хранилище outbox, relay и потребитель в notifications; решение про transfer_id — в PILOT.md", links: ["g-pilot-p2-3", "c53", "c66"] },
            { id: "w11-sat-9", text: "Ката П2.4 (45 мин): сценарий в make e2e — новый клиент получает одно приветствие", links: ["g-pilot-p2-4"] },
            { id: "w11-sat-7", text: "Сверка пилота 2 с эталоном и проговор «Walk me through a change you made in an unfamiliar codebase» (30 мин)", links: ["g-pilot-compare"], talk: "pilot-change" },
            { id: "w11-sat-8", text: "Три отличия банковского ledger от своего — письменно (20 мин): что выбрано в банке, что у тебя и почему" },
            { id: "w11-sat-10", text: "Последний шаг (30–45 мин): перевод только между счетами одного клиента — одним заходом, без кат", links: ["g-pilot-last"], optional: true }
          ]
        }
      ],
      english: [
        "Walk me through a change you made in an unfamiliar codebase.",
        "How did you keep the migration compatible with the running version?",
        "Where does the bank check the balance — in code or in the database, and why?"
      ],
      selfCheck: [
        "Где ищется ключ идемпотентности: до блокировки счетов или после — и почему?",
        "Что произойдёт, если сервис упадёт между записью клиента и публикацией события?",
        "Почему потребитель дедуплицирует по id события в одной транзакции с уведомлением?"
      ],
      gaps: [
        "Проверки на сервере у пилота нет: данные тесты — интеграционные (testcontainers, PostgreSQL и Redpanda) и make e2e в Docker Compose, только локально."
      ]
    },
    // ───────────────────────────── НЕДЕЛЯ 12 ─────────────────────────────
    {
      id: "w12",
      title: "Проект IV: production-readiness, CV",
      goal: "Репозиторий можно показать работодателю: наблюдаемость, CI, README с решениями; есть черновик CV на английском.",
      done: "Публичный репозиторий; README объясняет архитектуру и компромиссы; пройден виртуальный Craft Deep-Dive по проекту на английском; каты К3.6 и К3.9 решены на время, тесты зелёные.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w12-mon-1", text: "OpenTelemetry: трассы и метрики для HTTP/gRPC; /healthz и /readyz", refs: [{ t: "OpenTelemetry Go", u: "https://opentelemetry.io/docs/languages/go/" }] },
            { id: "w12-mon-2", text: "LeetCode 210. Course Schedule II + проговор", lc: 210 }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w12-tue-1", text: "Graceful shutdown всего сервиса: HTTP, gRPC, relay-воркер, consumer (из W6-3)", links: ["c59", "c63", "c61"], refs: [{ t: "Pinkponies Bank: платёжный сервис (GitHub)", u: "https://github.com/aleksbeloushkin-srb/go-payments-reference" }] },
            { id: "w12-tue-2", text: "GitHub Actions: lint, test -race, build Docker-образа" }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w12-wed-1", text: "README: схема архитектуры, как запустить, 3–5 ADR, компромиссы и что бы сделал дальше", links: ["c58", "c64", "c71"] },
            { id: "w12-wed-2", text: "LeetCode 684. Redundant Connection (union-find) + проговор", lc: 684 }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w12-thu-1", text: "Черновик CV на английском: «Senior backend engineer, Go + Kotlin, fintech»; проект — отдельной строкой со стеком" },
            { id: "w12-thu-2", text: "Проверить карьерные страницы целевых компаний: открытые вакансии, требования к локации" },
            { id: "w12-thu-3", text: "Ключевые слова из 5 целевых вакансий в CV (≈20 мин): стек, домен, уровень — только то, что реально делал; так CV проходит автоматический отбор (ATS)" },
            { id: "w12-thu-4", text: "«Tell me about yourself» v1 (≈15 мин): 60–90 секунд по-английски — кто ты, чем силён, почему Go и эта компания; записать", optional: true }
          ]
        },
        {
          label: "Пт", minutes: 45, tasks: [
            { id: "w12-sat-2", text: "LeetCode 743. Network Delay Time (Dijkstra) + проговор", lc: 743 }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w12-sat-1", text: "Виртуальный Craft Deep-Dive (Claude как интервьюер): 30 минут вопросов по проекту на английском; среди них — два о каналах в эталонном коде: К4.1 и К4.2", links: ["k4-1", "k4-2"], talk: "deep-dive" },
            { id: "w12-sat-3", text: "Записать 3 вопроса, на которых запнулся, и дописать ответы в README/заметки" },
            { id: "w12-sat-4", text: "Kubernetes-минимум для Go-сервиса (≈60 мин): Deployment и Service; liveness/readiness на /healthz и /readyz; requests/limits и как лимит CPU задаёт GOMAXPROCS (Go 1.25+); SIGTERM → graceful shutdown в terminationGracePeriodSeconds", links: ["c7", "sim2", "c59"], refs: [{ t: "Kubernetes: Pod lifecycle и завершение", u: "https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" }, { t: "Kubernetes: liveness/readiness/startup probes", u: "https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/" }, { t: "Kubernetes: requests и limits", u: "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/" }] },
            { id: "w12-sat-5", text: "Ката К3.6 (25 мин): остановка — done-канал и Shutdown, повторный вызов безопасен", links: ["k3-6", "p-shutdown"] },
            { id: "w12-sat-6", text: "Ката К3.9 (25 мин): rate limiter — leaky bucket против token bucket", links: ["k3-9", "p-ratelimit"] }
          ]
        }
      ],
      leetcode: [210, 684, 743],
      english: [
        "What was the hardest design decision in this project, and what would you change?",
        "How would you observe this service in production?",
        "What are the failure modes of your service?"
      ],
      selfCheck: [
        "Какие сигналы скажут, что сервис деградирует?",
        "Что произойдёт при SIGTERM во время перевода?",
        "Какие 3 компромисса ты сознательно принял?"
      ],
      gaps: [
        "Нет тренажёра Craft Deep-Dive: вопросы интервьюера по собственному проекту с follow-up."
      ]
    },

    // ───────────────────────────── НЕДЕЛЯ 13 ─────────────────────────────
    {
      id: "w13",
      title: "Take-home, code review, первая волна откликов",
      goal: "Сделать take-home в формате EU-компаний и уверенно ревьюить чужой Go-код за 40 минут.",
      done: "Второе портфолио-репо (API-клиент) с тестами и README; чек-лист ревьюера; 3 разобранных чужих PR; 5–10 откликов волны 1.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w13-mon-1", text: "Take-home, часть 1 (≈90 мин): Go-клиент к REST API (create/fetch/delete, ошибки, ретраи, контекст) в формате задания Form3. Общий таймбокс 5–6 ч" },
            { id: "w13-mon-2", text: "Дополнительно: LeetCode 70. Climbing Stairs + проговор", lc: 70, optional: true }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w13-tue-1", text: "Take-home, часть 2 (≈90 мин): тесты, README с решениями, без лишних зависимостей" }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w13-wed-1", text: "Code review (≈80 мин): 2 чужих Go-PR по 40 минут, комментарии письменно на английском", refs: [{ t: "Google: code review practices", u: "https://google.github.io/eng-practices/review/" }, { t: "Go Code Review Comments", u: "https://go.dev/wiki/CodeReviewComments" }] },
            { id: "w13-wed-2", text: "Дополнительно: LeetCode 198. House Robber + проговор", lc: 198, optional: true }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w13-thu-1", text: "Code review по quiz сайта (≈45 мин): прочитать код задачи и написать комментарии ревьюера до вариантов ответа", links: ["q4", "q10", "q12", "q18", "q19", "q20"] },
            { id: "w13-thu-2", text: "Собрать чек-лист ревьюера Go (≈45 мин): ошибки, контекст, горутины, ресурсы, тесты, API" }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w13-sat-1", text: "Take-home, финал (≈150 мин): самоаудит по чек-листу, доработка" },
            { id: "w13-sat-2", text: "Ещё 1 чужой PR в формате 40 минут — код с каналами из трека: tee с копией внутри цикла и «быстрый» tee (К3.3), or-done без select (К3.7), «решение без утечек» финального босса (К2.6)", links: ["k3-3", "k3-7", "p-tee"] },
            { id: "w13-sat-3", text: "Отклики волны 1 (≈30 мин): Luxoft, ZeptoLab и похожие — 5–10" },
            { id: "w13-sat-4", text: "Дополнительно: LeetCode 322. Coin Change + проговор (или перенести в резерв)", lc: 322, optional: true },
            { id: "w13-sat-5", text: "Таблица воронки (≈15 мин): отклик → ответ → скрининг → техинтервью → оффер; раз в неделю смотреть, где теряешься: мало ответов — менять CV и позиционирование, а не только число откликов" }
          ]
        }
      ],
      leetcode: [70, 198, 322],
      english: [
        "Walk me through the decisions in your take-home.",
        "What would you change if you had another day?",
        "How do you give code review feedback that is direct but not harsh?"
      ],
      selfCheck: [
        "Какие 5 пунктов ты проверяешь в любом Go-PR первым делом?",
        "Как ты поступаешь, если в take-home что-то неоднозначно?"
      ],
      gaps: [
        "Нет режима code review целого PR со списком эталонных замечаний: пока есть quiz «Сначала свой ответ» и фрагменты чужого кода с закрытым разбором в треке «Каналы и context»."
      ]
    },

    // ───────────────────────────── НЕДЕЛЯ 14 ─────────────────────────────
    {
      id: "w14",
      title: "System Design I",
      goal: "По шаблону за 40 минут вести дизайн вслух на английском и в каждом дизайне объяснять, почему Go.",
      done: "3 дизайна проговорены и записаны; вторая волна откликов отправлена.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w14-mon-1", text: "Шаблон ответа: requirements → API → data model → high-level → deep dive → bottlenecks → trade-offs", talk: "sd-template" },
            { id: "w14-mon-2", text: "LeetCode 300. Longest Increasing Subsequence + проговор", lc: 300 }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w14-tue-1", text: "Дизайн 1: Rate limiter на 100K RPS (один инстанс → распределённый)", links: ["c69"], refs: [{ t: "Rate limiter 100K RPS (itvector)", u: "https://itvector.io/articles/rate-limiter-100k-rps" }] }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w14-wed-1", text: "Дизайн 2: Payments / ledger — на основе своего проекта (идемпотентность, outbox, сверка)", links: ["c62", "c68", "c70"], refs: [{ t: "Pinkponies Bank: платёжный сервис (GitHub)", u: "https://github.com/aleksbeloushkin-srb/go-payments-reference" }, { t: "Pinkponies Bank: банк из трёх сервисов (GitHub)", u: "https://github.com/aleksbeloushkin-srb/pinkponies-bank" }] },
            { id: "w14-wed-2", text: "LeetCode 139. Word Break + проговор", lc: 139 }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w14-thu-1", text: "Дизайн 3: Notification service (каналы доставки, ретраи, дедупликация, приоритеты)", links: ["c62", "c69"], refs: [{ t: "Pinkponies Bank: банк из трёх сервисов (GitHub)", u: "https://github.com/aleksbeloushkin-srb/pinkponies-bank" }] },
            { id: "w14-thu-2", text: "Отклики волны 2: Topi, Bolt, Zendesk" },
            { id: "w14-thu-3", text: "Рефералы: 3 контакта в целевых компаниях через LinkedIn и сообщества — коротко, с конкретной вакансией", optional: true }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w14-sat-1", text: "Виртуальный System Design (Claude как интервьюер) по одному из трёх дизайнов, 45 минут" },
            { id: "w14-sat-2", text: "Переслушать запись: где не назвал компромисс или не спросил требования" },
            { id: "w14-sat-3", text: "LeetCode 62. Unique Paths + проговор", lc: 62 }
          ]
        }
      ],
      leetcode: [300, 139, 62],
      english: [
        "Before I start, can I clarify the functional and non-functional requirements?",
        "Let me start with a simple design and then scale it.",
        "The main trade-off here is consistency versus availability…",
        "Why would Go be a good fit for this service?"
      ],
      selfCheck: [
        "Какие 3 вопроса по требованиям ты задаёшь всегда?",
        "Где в твоём дизайне единая точка отказа?",
        "Как бы ты оценил нагрузку на хранилище по числу запросов?"
      ],
      gaps: [
        "На сайте нет раздела System Design: шаблон, разобранные дизайны, вопросы интервьюера.",
        "Нет связки «механизм Go → архитектурное решение» (например, горутины и netpoller → почему Go для I/O-bound сервиса)."
      ]
    },

    // ───────────────────────────── НЕДЕЛЯ 15 ─────────────────────────────
    {
      id: "w15",
      title: "System Design II: event-driven и предметные дизайны",
      goal: "Уверенно вести дизайн event-driven систем и предметные задачи целевых компаний.",
      done: "Ещё 3 дизайна проговорены; на вопрос про exactly-once есть точный ответ без мифов.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w15-mon-1", text: "Event-driven: Kafka (партиции, порядок, consumer groups), outbox, sagas, ретраи и DLQ", links: ["c70", "c66"], talk: "outbox", refs: [{ t: "Pinkponies Bank: банк из трёх сервисов (GitHub)", u: "https://github.com/aleksbeloushkin-srb/pinkponies-bank" }] },
            { id: "w15-mon-2", text: "LeetCode 33. Search in Rotated Sorted Array + проговор", lc: 33 }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w15-tue-1", text: "Дизайн 4: Dispatch / delivery (назначение курьеров, гео-данные) — под Delivery Hero и Wolt" }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w15-wed-1", text: "Дизайн 5: Inventory с резервированием (Quick Commerce): гонки за остаток, TTL резерва", links: ["c69"] }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w15-thu-1", text: "Дизайн 6: Multi-tenant SaaS (тикеты, как Zendesk): изоляция арендаторов, шардирование, noisy neighbour" }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w15-sat-1", text: "Повторить один дизайн с нуля за 40 минут и записать" },
            { id: "w15-sat-2", text: "2 повторные задачи LeetCode из слабых тем с проговором" },
            { id: "w15-sat-3", text: "Проговор «Kafka vs RabbitMQ: when would you choose which?» — журнал с партициями и хранением против брокера очередей с маршрутизацией и подтверждениями", optional: true, refs: [{ t: "Apache Kafka: документация", u: "https://kafka.apache.org/documentation/" }, { t: "RabbitMQ: queues", u: "https://www.rabbitmq.com/docs/queues" }] }
          ]
        }
      ],
      leetcode: [33],
      english: [
        "How do you guarantee ordering for events of the same account?",
        "What does exactly-once really mean in Kafka-based systems?",
        "How would you isolate tenants in a shared database?"
      ],
      selfCheck: [
        "Saga: оркестрация или хореография — когда что?",
        "Что делать с сообщением, которое стабильно падает в обработке?",
        "Как избежать overselling при параллельных резервах?"
      ],
      gaps: [
        "Нет материалов по предметным дизайнам целевых компаний."
      ]
    },

    // ───────────────────────────── НЕДЕЛЯ 16 ─────────────────────────────
    {
      id: "w16",
      title: "Behavioral, легенда, CV",
      goal: "8 STAR-историй и рассказ о себе звучат естественно по-английски; CV и LinkedIn готовы.",
      done: "Истории записаны и проговорены; финальные CV и LinkedIn; список вопросов к компании.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w16-mon-1", text: "STAR-истории 1–4: инцидент в проде, конфликт/несогласие, ownership, неопределённость", talk: "star" },
            { id: "w16-mon-2", text: "LeetCode 981. Time Based Key-Value Store + проговор", lc: 981 }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w16-tue-1", text: "STAR-истории 5–8: менторство, дедлайн, кросс-командная работа, ошибка и вывод", talk: "star" }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w16-wed-1", text: "«Why Go / why move from JVM?» и «Tell me about yourself» v2", talk: "why-go" },
            { id: "w16-wed-2", text: "Deep-dive по финтех-опыту без NDA-деталей: что можно говорить, что обобщить" }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w16-thu-1", text: "Финал CV и LinkedIn; позиционирование «Go + Kotlin backend, fintech»" },
            { id: "w16-thu-2", text: "Вопросы к компании: команда, on-call, процесс релизов, рост" }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w16-sat-1", text: "Прогон всех историй вслух с записью, сократить каждую до 2 минут" },
            { id: "w16-sat-2", text: "Прогон на время, часть 1: каты К2.5 и К2.6 вслух, по 20–30 мин; остальные восемь — в воскресный резерв до мока 1", links: ["k5-1"] }
          ]
        }
      ],
      leetcode: [981],
      english: [
        "Tell me about a production incident you handled.",
        "Tell me about a time you disagreed with a technical decision.",
        "Why are you moving to Go?",
        "What would you do differently in your last project?"
      ],
      selfCheck: [
        "В каждой истории есть число или измеримый результат?",
        "Видна ли в истории твоя роль, а не только команды?",
        "Хватает ли 2 минут на историю?"
      ],
      gaps: [
        "Нет банка behavioral-вопросов с шаблоном STAR и тренировкой ответа вслух."
      ]
    },

    // ───────────────────────────── НЕДЕЛЯ 17 ─────────────────────────────
    {
      id: "w17",
      title: "Моки и пик откликов",
      goal: "Пройти полный цикл интервью в тренировочном режиме и выйти на реальные собеседования.",
      done: "3 мока пройдены; назначены реальные собеседования; после каждого интервью вопросы занесены в журнал.",
      days: [
        {
          label: "Пн", minutes: 90, tasks: [
            { id: "w17-mon-1", text: "Мок 1: live coding (Pramp, interviewing.io или знакомые)", refs: [{ t: "Pramp", u: "https://www.pramp.com/" }, { t: "interviewing.io", u: "https://interviewing.io/" }] },
            { id: "w17-mon-2", text: "LeetCode 1396. Design Underground System + проговор", lc: 1396 }
          ]
        },
        {
          label: "Вт", minutes: 90, tasks: [
            { id: "w17-tue-1", text: "Мок 2: System Design" }
          ]
        },
        {
          label: "Ср", minutes: 90, tasks: [
            { id: "w17-wed-1", text: "Полный виртуальный собес по плану Delivery Hero: coding + design + hiring manager + bar raiser" }
          ]
        },
        {
          label: "Чт", minutes: 90, tasks: [
            { id: "w17-thu-1", text: "Мок 3: behavioral + Craft Deep-Dive" },
            { id: "w17-thu-2", text: "Отклики волны 3: Delivery Hero, Wolt (с релокацией)" }
          ]
        },
        {
          label: "Сб", minutes: 240, tasks: [
            { id: "w17-sat-1", text: "Журнал интервью: после каждого реального собеса записать вопросы и где запнулся; добавить их на сайт" },
            { id: "w17-sat-2", text: "Вилки и переговоры: подготовить диапазон и ответ на вопрос о зарплатных ожиданиях" },
            { id: "w17-sat-3", text: "2 задачи LeetCode на время (45 минут, вслух)" }
          ]
        }
      ],
      leetcode: [1396],
      english: [
        "What are your salary expectations?",
        "Do you have any questions for us?",
        "Is there anything you would like to add?"
      ],
      selfCheck: [
        "Какие темы чаще всего вызывали заминку на моках?",
        "Что из этого вернуть в повторение на следующей неделе?"
      ],
      gaps: [
        "Нет журнала реальных интервью, связанного с повторением тем на сайте."
      ]
    }
  ],

  // ─────────────────────────── LEETCODE ───────────────────────────
  // key — короткая идея решения на английском, раскрывается по запросу (сначала попытаться самому).
  leetcodeIndex: {
    1: { title: "Two Sum", slug: "two-sum", pattern: "Hash map", key: "Single pass: check the complement before inserting the current value." },
    3: { title: "Longest Substring Without Repeating Characters", slug: "longest-substring-without-repeating-characters", pattern: "Sliding window", key: "Keep the last index of each character; move the left edge past a repeat." },
    15: { title: "3Sum", slug: "3sum", pattern: "Two pointers", key: "Sort, fix one element, two pointers on the rest, skip equal neighbours." },
    20: { title: "Valid Parentheses", slug: "valid-parentheses", pattern: "Stack", key: "Push openers, match closers against the top, stack must end empty." },
    23: { title: "Merge k Sorted Lists", slug: "merge-k-sorted-lists", pattern: "Heap", key: "Min-heap of the k list heads with container/heap: pop the smallest, push its next node; O(N log k)." },
    33: { title: "Search in Rotated Sorted Array", slug: "search-in-rotated-sorted-array", pattern: "Binary search", key: "At each step one half is sorted; check whether the target lies in it." },
    49: { title: "Group Anagrams", slug: "group-anagrams", pattern: "Hash map", key: "A [26]int count array is comparable, so it can be a map key directly." },
    56: { title: "Merge Intervals", slug: "merge-intervals", pattern: "Intervals", key: "Sort by start; extend the last merged interval or append a new one." },
    62: { title: "Unique Paths", slug: "unique-paths", pattern: "DP", key: "Each cell is the sum of the cell above and the cell to the left; one row is enough." },
    70: { title: "Climbing Stairs", slug: "climbing-stairs", pattern: "DP", key: "Fibonacci with two variables." },
    98: { title: "Validate Binary Search Tree", slug: "validate-binary-search-tree", pattern: "Tree DFS", key: "Pass down the allowed (low, high) range, not just compare with the parent." },
    102: { title: "Binary Tree Level Order Traversal", slug: "binary-tree-level-order-traversal", pattern: "BFS", key: "Queue; process exactly len(queue) nodes per level." },
    133: { title: "Clone Graph", slug: "clone-graph", pattern: "Graph DFS/BFS", key: "Map from original node to its clone prevents infinite loops." },
    136: { title: "Single Number", slug: "single-number", pattern: "Bit manipulation", key: "XOR everything: pairs cancel, the single value remains." },
    139: { title: "Word Break", slug: "word-break", pattern: "DP", key: "dp[i] is true if some dp[j] is true and s[j:i] is in the dictionary." },
    146: { title: "LRU Cache", slug: "lru-cache", pattern: "Design: map + list", key: "Map to list elements plus a doubly linked list for recency; container/list in Go." },
    150: { title: "Evaluate Reverse Polish Notation", slug: "evaluate-reverse-polish-notation", pattern: "Stack", key: "Push numbers; on an operator pop two, mind the operand order." },
    155: { title: "Min Stack", slug: "min-stack", pattern: "Stack", key: "Store the current minimum alongside each pushed value." },
    191: { title: "Number of 1 Bits", slug: "number-of-1-bits", pattern: "Bit manipulation", key: "x & (x-1) clears the lowest set bit; count the steps, or call bits.OnesCount32." },
    198: { title: "House Robber", slug: "house-robber", pattern: "DP", key: "best(i) = max(best(i-1), best(i-2) + nums[i]) with two variables." },
    200: { title: "Number of Islands", slug: "number-of-islands", pattern: "Grid DFS/BFS", key: "Scan the grid; on land, flood-fill and count one island." },
    207: { title: "Course Schedule", slug: "course-schedule", pattern: "Topological sort", key: "Kahn's algorithm: process nodes with zero in-degree; a cycle leaves some unprocessed." },
    210: { title: "Course Schedule II", slug: "course-schedule-ii", pattern: "Topological sort", key: "Same as 207, but record the processing order." },
    215: { title: "Kth Largest Element in an Array", slug: "kth-largest-element-in-an-array", pattern: "Heap", key: "Min-heap of size k with container/heap; or quickselect on average O(n)." },
    230: { title: "Kth Smallest Element in a BST", slug: "kth-smallest-element-in-a-bst", pattern: "Tree DFS", key: "In-order traversal visits values in sorted order; stop at the k-th." },
    231: { title: "Power of Two", slug: "power-of-two", pattern: "Bit manipulation", key: "n > 0 && n & (n-1) == 0: a power of two has exactly one set bit." },
    236: { title: "Lowest Common Ancestor of a Binary Tree", slug: "lowest-common-ancestor-of-a-binary-tree", pattern: "Tree DFS", key: "If p and q are found in different subtrees, the current node is the answer." },
    238: { title: "Product of Array Except Self", slug: "product-of-array-except-self", pattern: "Prefix/suffix", key: "Prefix products left to right, then multiply by a running suffix product." },
    268: { title: "Missing Number", slug: "missing-number", pattern: "Bit manipulation", key: "XOR the indices 0..n with the values: everything pairs up except the missing number." },
    300: { title: "Longest Increasing Subsequence", slug: "longest-increasing-subsequence", pattern: "DP / binary search", key: "Patience sorting: tails array plus binary search gives O(n log n)." },
    322: { title: "Coin Change", slug: "coin-change", pattern: "DP", key: "dp[amount] = 1 + min over coins of dp[amount - coin]." },
    338: { title: "Counting Bits", slug: "counting-bits", pattern: "DP + bits", key: "dp[i] = dp[i >> 1] + (i & 1): the shift drops the lowest bit, i & 1 is that bit." },
    347: { title: "Top K Frequent Elements", slug: "top-k-frequent-elements", pattern: "Hash map + buckets", key: "Count, then bucket by frequency and walk from the highest bucket." },
    371: { title: "Sum of Two Integers", slug: "sum-of-two-integers", pattern: "Bit manipulation", key: "sum = a ^ b, carry = (a & b) << 1; repeat until the carry is zero, on a fixed-width type." },
    435: { title: "Non-overlapping Intervals", slug: "non-overlapping-intervals", pattern: "Greedy intervals", key: "Sort by end; keep an interval if it starts after the last kept end." },
    567: { title: "Permutation in String", slug: "permutation-in-string", pattern: "Sliding window", key: "Fixed-size window with letter counts; compare count arrays." },
    621: { title: "Task Scheduler", slug: "task-scheduler", pattern: "Greedy / heap", key: "The most frequent task defines the frame: (maxCount-1)*(n+1) + number of tasks with maxCount." },
    684: { title: "Redundant Connection", slug: "redundant-connection", pattern: "Union-find", key: "The first edge whose endpoints are already connected is the answer." },
    739: { title: "Daily Temperatures", slug: "daily-temperatures", pattern: "Monotonic stack", key: "Stack of indices with decreasing temperatures; pop when today is warmer." },
    743: { title: "Network Delay Time", slug: "network-delay-time", pattern: "Dijkstra", key: "Dijkstra with container/heap; answer is the max distance if all nodes are reached." },
    973: { title: "K Closest Points to Origin", slug: "k-closest-points-to-origin", pattern: "Heap", key: "Max-heap of size k on squared distance, no square root needed." },
    981: { title: "Time Based Key-Value Store", slug: "time-based-key-value-store", pattern: "Map + binary search", key: "Per key, a slice of (timestamp, value) in increasing order; binary search for get." },
    994: { title: "Rotting Oranges", slug: "rotting-oranges", pattern: "Multi-source BFS", key: "Start BFS from all rotten oranges at once; count minutes by levels." },
    1396: { title: "Design Underground System", slug: "design-underground-system", pattern: "Design: maps", key: "One map for active check-ins, one for (from, to) → total time and count." }
  },

  // ─────────────────────────── ПРОГОВОР ───────────────────────────
  // Опорные английские тексты. Не заучивать: смотреть на скелет, говорить своими словами.
  talks: {
    lc1: {
      title: "LC 1. Two Sum — полный диалог с интервьюером",
      dialog: [
        ["Interviewer", "Given an array of integers and a target, return the indices of two numbers that add up to the target."],
        ["You", "Before I start, a few questions. Is there always exactly one solution? Can I use the same element twice? Can the numbers be negative?"],
        ["Interviewer", "Exactly one solution, no reuse, and yes, negatives are possible."],
        ["You", "The brute-force approach checks every pair, which is O(n²). We can do better with a hash map from value to index. For each number I compute the complement and check whether I've already seen it. If yes, I return both indices; if not, I store the current number."],
        ["You", "I check the complement first and only then insert the current value. That ordering is what prevents using the same element twice."],
        ["Interviewer", "What's the complexity?"],
        ["You", "O(n) time, since map lookups are O(1) on average, and O(n) extra space."],
        ["Interviewer", "How would you test it?"],
        ["You", "Small example: [2, 7, 11, 15] with target 9 returns [0, 1]. In a table-driven test I'd add negative numbers, duplicates like [3, 3] with target 6, and the pair at the very end."],
        ["Interviewer", "What if the array were sorted?"],
        ["You", "Then two pointers, one at each end, give O(1) extra space: move the left pointer if the sum is too small, the right one if too large."]
      ]
    },
    lc49: {
      title: "LC 49. Group Anagrams",
      clarify: "Are the strings lowercase English letters only? Does the output order matter?",
      approach: "Anagrams share the same letter counts, so I build a key per word and group words in a map from key to list. In Go a [26]int array is comparable, so I can use it directly as a map key — no string building needed.",
      complexity: "O(n · k) time, where k is the average word length, and O(n · k) space.",
      edge: "An empty string is a valid group of its own; a single word gives one group.",
      followUp: "What if the strings can contain any Unicode letters? — A [26]int key no longer works. I'd sort the runes of each word and use the sorted string as the key, which costs O(k log k) per word."
    },
    lc347: {
      title: "LC 347. Top K Frequent Elements",
      clarify: "Is k always valid? If two numbers have the same frequency, does the order matter?",
      approach: "First count frequencies in a map. Then bucket sort: a slice of buckets indexed by frequency, which is at most n. Walk the buckets from the highest frequency and collect k numbers. A min-heap of size k is the alternative.",
      complexity: "Buckets give O(n) time and O(n) space; the heap is O(n log k).",
      edge: "k equals the number of unique elements; all elements are the same.",
      followUp: "What if k is much smaller than the number of distinct values? — A min-heap of size k keeps only the best candidates: O(n log k) time and O(k) extra space on top of the counts."
    },
    lc238: {
      title: "LC 238. Product of Array Except Self",
      clarify: "Division isn't allowed, right? Can there be zeros?",
      approach: "Two passes. Left to right I store the product of everything before each index. Right to left I keep a running suffix product and multiply it in. Zeros are handled naturally because I never divide.",
      complexity: "O(n) time, O(1) extra space besides the output.",
      edge: "One zero; two zeros, where every result is zero; negative numbers.",
      followUp: "What if division were allowed? — Dividing the total product works only without zeros: with one zero only that index is non-zero, with two zeros everything is zero, so prefix and suffix products stay simpler."
    },
    lc191: {
      title: "LC 191. Number of 1 Bits",
      clarify: "Is n a positive int up to 2^31 − 1, as in the current problem, or any uint32? Is the function called many times?",
      approach: "x & (x-1) clears the lowest set bit, so I count how many times I can do it before x becomes zero — one step per set bit. In production Go I would call bits.OnesCount32, which the compiler turns into a machine instruction where the CPU has one.",
      complexity: "O(k) for k set bits, at most 32; bits.OnesCount32 is O(1).",
      edge: "n = 1 gives 1 and 2^31 − 1 gives 31; for a general uint32, 0 gives 0 and 0xFFFFFFFF gives 32.",
      followUp: "What if it is called millions of times? — bits.OnesCount32, or a 256-entry table indexed by each byte."
    },
    lc136: {
      title: "LC 136. Single Number",
      clarify: "Does every other number appear exactly twice? Must the extra memory be O(1)?",
      approach: "I XOR all the numbers: a ^ a is zero, a ^ 0 is a, and the order does not matter, so the pairs cancel and the single number remains.",
      complexity: "O(n) time, O(1) memory.",
      edge: "One element; negative numbers work the same way, because XOR works on bits.",
      followUp: "LC 268 Missing Number? — XOR the indices 0..n with the values; everything pairs up except the missing number."
    },
    lc338: {
      title: "LC 338. Counting Bits",
      clarify: "Return the count for every i from 0 to n — can I do it in one pass?",
      approach: "i >> 1 drops the lowest bit and i & 1 is that bit, so dp[i] = dp[i >> 1] + (i & 1), computed from small numbers to large ones.",
      complexity: "O(n) time and O(n) memory for the answer.",
      edge: "n = 0 gives [0]; every power of two has exactly one set bit.",
      followUp: "Another recurrence? — dp[i] = dp[i & (i-1)] + 1: clearing the lowest set bit removes exactly one."
    },
    lc3: {
      title: "LC 3. Longest Substring Without Repeating Characters",
      clarify: "Is the input ASCII, or should I handle Unicode runes? In Go that matters because indexing a string works on bytes.",
      approach: "Sliding window. I keep the last index of each character. When I see a repeat inside the window, I move the left edge just past its previous position, and update the best length at each step.",
      complexity: "O(n) time; space is O(min(n, alphabet size)).",
      edge: "An empty string; all characters the same; the whole string unique."
    },
    lc15: {
      title: "LC 15. 3Sum",
      clarify: "Should I return unique triplets only? Does the order matter?",
      approach: "Sort the array. Fix the first element, then run two pointers on the rest: if the sum is too small move left forward, if too large move right back. Skip equal neighbours to avoid duplicate triplets.",
      complexity: "O(n²) time; sorting is O(n log n) and doesn't change that. O(1) extra space besides the output.",
      edge: "Fewer than three elements; all zeros; many duplicates."
    },
    lc739: {
      title: "LC 739. Daily Temperatures",
      clarify: "Should days with no warmer day get 0?",
      approach: "A monotonic stack of indices with decreasing temperatures. For each day, while today is warmer than the day on top of the stack, I pop it and record the distance. Then I push today.",
      complexity: "Each index is pushed and popped once, so O(n) time and O(n) space.",
      edge: "Strictly decreasing temperatures, where every answer is zero; equal temperatures."
    },
    lc146: {
      title: "LC 146. LRU Cache",
      clarify: "Should Get and Put both be O(1)? On Put with an existing key, do I update it and mark it as most recent?",
      approach: "A hash map plus a doubly linked list. The map gives O(1) access to the node; the list keeps the usage order, most recent at the front. Get moves the node to the front; Put inserts or updates at the front and evicts the tail when over capacity. In Go, container/list gives me the list, so the map holds *list.Element.",
      complexity: "O(1) for both operations; O(capacity) space.",
      edge: "Capacity 1; Put on an existing key; Get on a missing key returns -1.",
      followUp: "How would you make it thread-safe? — A sync.Mutex. Even Get mutates the list, so an RWMutex doesn't help much. Under high contention I'd shard the cache by key hash."
    },
    "w1-1": {
      title: "W1-1. Money",
      approach: "I store money as int64 minor units, so 12.50 EUR is 1250, because float64 can't represent decimal amounts exactly and rounding errors are unacceptable in payments. String() formats whole and minor units with the number of decimals defined by the currency, plus the currency code.",
      edge: "Negative amounts, zero, amounts below one euro like 0.05."
    },
    "w1-2": {
      title: "W1-2. Account",
      approach: "Withdraw needs a pointer receiver because it mutates the balance. On insufficient funds I return a sentinel error wrapped with context using %w, so the caller can still check it with errors.Is.",
      edge: "A zero or negative amount, withdrawing exactly the balance or one unit more, and a successful transfer that keeps the total. Each is a row in a table-driven test. Rolling the money back matters only once Deposit can fail, for example on a closed account.",
      followUp: "Why not compare err == ErrInsufficientFunds? — After wrapping, err is a different value; errors.Is walks the chain and still finds the sentinel."
    },
    "w1-3": {
      title: "W1-3. Method sets",
      approach: "The method set of T contains only value-receiver methods; the method set of *T contains both. So if Notify has a pointer receiver, only *Service satisfies Notifier, and passing a Service value fails at compile time.",
      edge: "An element of map[string]Service cannot call Notify at all, and a struct that embeds *Service does satisfy Notifier.",
      followUp: "Why does the spec have this rule? — The usual rationale: the interface stores a copy that is not addressable, so a pointer method would have nothing to point to and could not change the caller's value."
    },
    "w2-1": {
      title: "W2-1. ValidationError",
      approach: "ValidationError is a struct that carries the field name; errors.As walks the wrapped chain and extracts it, so the handler can return a 400 with the exact field.",
      edge: "A valid user gets a literal nil, not a nil *ValidationError; when both fields are invalid, the email error comes first; errors.As still works through errors.Join.",
      followUp: "How do errors.Is and errors.As differ? — errors.Is compares against a specific value; errors.As matches by type and gives me the value."
    },
    "w2-3": {
      title: "W2-3. SafeDiv",
      approach: "A deferred function calls recover; if a panic happened, it converts it into an error through a named return value.",
      edge: "b equal to zero, a normal division like 7 / 2, and a panic two calls deeper, which recover still catches in the same goroutine.",
      followUp: "Would you use recover like this in production? — In Go panic is for programmer bugs, not control flow. I'd normally check for zero up front; recover belongs at boundaries like HTTP middleware, so one bad request doesn't crash the server."
    },
    "w3-1": {
      title: "W3-1. Permission flags",
      clarify: "Are the values fixed as in chmod — read 4, write 2, execute 1? Should String ignore bits beyond the three rights?",
      approach: "Each right is one bit, declared with 1 << iota, and a set of rights is a bitwise OR. Has checks p & q == q, so every right of q must be there. Remove uses AND NOT, Toggle uses XOR, and String and Parse walk one fixed order: r, w, x.",
      complexity: "Has, Add, Remove and Toggle are O(1), one bitwise instruction each; String and Parse handle three characters, also constant time.",
      edge: "Has(0) is true; removing an absent right keeps it absent; Parse rejects a wrong length, a letter in the wrong position and any other character, and wraps ErrBadPerm with the input.",
      followUp: "How would you print 0755 like chmod? — Three groups of three bits: owner shifted by six, group by three, other as is, each printed as one octal digit."
    },
    "w3-2": {
      title: "W3-2. Bit set",
      clarify: "Are the numbers non-negative and is the upper bound unknown? Must the zero value be usable?",
      approach: "Number i lives in word i >> 6 at bit i & 63. Add grows the slice and sets the bit with OR, Remove clears it with AND NOT, Has tests it and returns false beyond the slice. Len sums OnesCount64, and Elems takes TrailingZeros64 and clears the lowest bit with w &= w - 1.",
      complexity: "Has and Remove are O(1); Add is O(1) when the word exists and otherwise grows the slice to i/64 words; Len, Union and Elems are O(number of words); memory is one bit per number up to the largest one.",
      edge: "Numbers 63, 64 and 127 on word boundaries; Has far beyond the slice; removing an absent number; Union with a longer set; a negative number panics in Add.",
      followUp: "When is map[int]struct{} better? — When the numbers are sparse and large, like IDs up to a billion: a bit set would need a bit for every possible number."
    },
    "w3-3": {
      title: "W3-3. Money.Allocate",
      clarify: "Should the extra cents go to the first parts? What about a negative amount and n of zero?",
      approach: "I split in integer minor units: q and r from division and remainder. Go truncates toward zero, so r has the sign of the amount. Every part gets q, and the first |r| parts get one more unit with the sign of the amount.",
      complexity: "O(n) time and memory for n parts.",
      edge: "Fewer cents than parts gives zeros at the end; negative amounts; math.MaxInt64; n of zero or below returns an error that wraps ErrBadParts.",
      followUp: "How do you split by ratios like 70/30? — Each share is the amount times its weight divided by the total, in integers — with a 128-bit product, bits.Mul64, when amounts are large; the leftover units go out one by one so the sum stays exact."
    },
    "money-sort": {
      title: "W1-4. Sorting payments",
      clarify: "Can a batch mix currencies? Must equal payments keep their input order?",
      approach: "There are two parts: Cmp compares two amounts, and ByAmount sorts the payments. Cmp checks the currencies first and returns an error that wraps ErrCurrencyMismatch for different ones, then compares minor units. ByAmount implements sort.Interface: Less orders by currency code and then by amount, because Less cannot report an error. Sort calls sort.Stable, so equal payments keep their order.",
      complexity: "sort.Stable makes O(n log n) calls to Less and O(n log² n) calls to Swap; it works in place, with no extra buffer, only an O(log n) recursion stack.",
      edge: "An empty batch and a single payment; negative amounts; equal amounts in different currencies; Cmp of EUR and USD returns 0 together with an error.",
      followUp: "How would you write it once you know generics? — slices.SortStableFunc with a function that compares the currency and then the amount with cmp.Compare; no named slice type is needed."
    },
    "money-json": {
      title: "W1-5. Money as JSON",
      clarify: "Is the amount an integer of minor units or a decimal string? Is a missing amount an error or zero?",
      approach: "I give Money its own MarshalJSON and UnmarshalJSON, and the main choice is the receiver of each one. MarshalJSON has a value receiver, so it is in the method set of both Money and *Money and works for values that are not addressable. UnmarshalJSON has a pointer receiver because it changes the caller's value. I decode into a helper struct with a *int64 field to tell a missing amount from zero, validate, and assign to the receiver only at the end. The same methods serve both encoding/json and encoding/json/v2.",
      complexity: "O(size of the JSON) time and memory.",
      edge: "An explicit zero is valid; a missing amount, a fraction, an amount in quotes, a lower-case currency and null are errors; after an error the value is unchanged. In v2 a repeated name and invalid UTF-8 fail before my method runs, and my error arrives wrapped in a SemanticError.",
      followUp: "Why does json.Marshal skip a pointer-receiver MarshalJSON for a Money passed by value? — The value inside the interface is not addressable, and the method set of Money does not include pointer methods, so encoding/json does not call it. The newer encoding/json/v2 calls such a method anyway; encoding/json keeps the old rule for compatibility."
    },
    "money-batch": {
      title: "W2-4. Payment batch",
      clarify: "Should validation stop at the first problem or report all of them? How do I name a payment without an ID?",
      approach: "I check every payment and collect one error per problem; each wraps its sentinel with %w and names the payment. errors.Join combines them, errors.Is still finds any sentinel in the tree, and a valid batch returns nil, because Join of nothing is nil.",
      complexity: "O(n) time; O(n) memory for the seen IDs and the errors.",
      edge: "An empty batch; a duplicate ID; a payment without an ID, named by its zero-based index; one payment with several problems.",
      followUp: "How does a caller list the problems? — The joined error has Unwrap() []error, which gives the list; errors.As finds only the first match, so to read, say, a payment index from an error type, call errors.As on each element."
    },
    "money-overflow": {
      title: "W3-4. Add and Mul without overflow",
      clarify: "Is math.MinInt64 a valid amount? Should mixed currencies be an overflow or a different error?",
      approach: "I check before the operation, because signed integer overflow in Go silently wraps around. For Add I compare a with MaxInt64 minus b, or with minus MaxInt64 minus b, depending on the sign of b. For Mul I multiply the magnitudes with bits.Mul64 and reject a non-zero high word or a low word above MaxInt64, then apply the sign.",
      complexity: "O(1).",
      edge: "MaxInt64 plus one; minus MaxInt64 minus one, which is exactly MinInt64; 2 to the 62 times 4, which wraps to zero; zero times MinInt64, which is fine.",
      followUp: "How would you check Mul without math/bits? — Multiply and divide back: if a is not zero and the product divided by a is not k, it overflowed. MinInt64 needs its own check: minus one times MinInt64 wraps to MinInt64 itself."
    },
    "w4-1": {
      title: "W4-1. Remove",
      approach: "The order-preserving version is append(s[:i], s[i+1:]...). The catch is that it writes into the same backing array, so the caller's original slice changes too. The fast version swaps in the last element: O(1), but it loses the order.",
      edge: "slices.Delete also modifies the shared backing array, and since Go 1.22 it zeroes the vacated tail elements. If the caller still needs the original, I make an independent copy first, for example with slices.Clone."
    },
    "w4-3": {
      title: "W4-3. Generics vs interfaces",
      approach: "I use generics when the logic is identical for every type, like Map or a Set. I use an interface when each type behaves differently. Rule of thumb: write the concrete version first and generalize when a second use case appears."
    },
    "w4-4": {
      title: "W4-4. txsum CLI",
      approach: "I read the CSV with encoding/csv, parse each row into a transaction and aggregate balances in a map keyed by account and currency, using int64 minor units. Bad rows don't stop the run: I collect them with line numbers and report at the end, with a non-zero exit code if any failed.",
      edge: "Table-driven test for the row parser: valid row, missing column, non-numeric amount, unknown currency."
    },
    "w4-5": {
      title: "W4-5. Iterators",
      approach: "Each function returns a closure that takes yield. I check what yield returns and return on false, and I keep the state of one run, like the counter in Take or the strings.Lines iterator, inside that closure, so the iterator can be ranged over again.",
      edge: "Take with zero or a negative n yields nothing and never starts the source; a text without a final newline still gives its last line, and an empty text gives no lines."
    },
    "p1-p10": {
      title: "«Что выведет код»: как объяснять",
      lines: [
        "P1 slice append into shared array — t has capacity 3, so append writes into the shared backing array and overwrites s[2].",
        "P3 nil map — reading returns the zero value, but writing panics: assignment to entry in nil map.",
        "P4 defer order — deferred calls run in LIFO order, and their arguments are evaluated when defer executes.",
        "P5 named result — return 1 assigns to the named result first, then the deferred function increments it.",
        "P6 typed nil — the interface holds the type *E with a nil value, so the interface itself isn't nil.",
        "P9 loop variable — since Go 1.22 a variable declared by the loop (:=) is new in each iteration; before 1.22, or with for i = range over an existing variable, all closures share one."
      ]
    },
    "w5-1": {
      title: "W5-1. Worker pool",
      clarify: "How many workers? Do results need to keep the input order? What happens if one job fails?",
      approach: "I start N workers that range over a jobs channel and send to a results channel. The producer closes jobs after the last send; a separate goroutine waits on a WaitGroup for all workers and then closes results, so the consumer's range loop ends. Every goroutine has an owner and a clear exit: the channel closing or ctx.Done().",
      complexity: "Concurrency is bounded by N, so memory and connections stay predictable under load.",
      edge: "Zero jobs; cancellation in the middle; a slow consumer — that's backpressure, the workers block on send instead of buffering unboundedly."
    },
    "w5-4": {
      title: "W5-4. Mutex vs atomic vs channel",
      approach: "For a single counter an atomic operation is usually the simplest fit; whether it is faster depends on contention, so I'd compare with a benchmark rather than assume. A mutex is right when the invariant spans several fields. A channel fits when I'm transferring ownership of data or coordinating work, not just protecting a variable.",
      edge: "An atomic protects one value; it doesn't make a check-then-act sequence on two values safe."
    },
    "w6-1": {
      title: "W6-1. ParallelFetch with errgroup",
      clarify: "Should one failure cancel the rest? Is there a limit on concurrent requests?",
      approach: "errgroup.WithContext gives me a context that is cancelled on the first error. SetLimit bounds concurrency. Each fetch uses the group's context, so the other requests stop early. Wait returns the first error.",
      edge: "The derived context is cancelled after Wait returns, so it must not be used for work after Wait."
    },
    "w6-2": {
      title: "W6-2. Rate limiter",
      approach: "For a single instance, a token bucket: tokens refill at a fixed rate up to a burst size; a request takes a token or is rejected or waits. In Go I'd use golang.org/x/time/rate rather than hand-roll it. Across many instances the state must be shared — for example Redis with an atomic script — or each instance gets a share of the global limit.",
      edge: "Burst behaviour; clock skew between instances; what the client sees on rejection — 429 with Retry-After."
    },
    "w6-3": {
      title: "W6-3. Graceful shutdown",
      approach: "signal.NotifyContext gives me a context cancelled on SIGTERM. I stop accepting new requests with server.Shutdown and a timeout, cancel background workers through their context, and wait for them with a WaitGroup or errgroup before closing the database pool.",
      edge: "Shutdown order matters: stop intake first, drain in-flight work, then close dependencies. Kubernetes gives a grace period, so the timeout must fit inside it."
    },
    "proj-structure": {
      title: "Рассказ о структуре проекта",
      approach: "cmd/ledger holds the wiring: config, logger, database pool and servers. internal/ledger is the domain — accounts, transfers and the rules — with no dependency on HTTP or SQL. internal/store implements persistence with pgx, and internal/http and internal/grpc are thin adapters. That keeps the domain testable with simple fakes."
    },
    idem: {
      title: "Идемпотентность платежей",
      clarify: "Single process or several instances? How long do we keep keys? What if the same key comes with a different payload?",
      approach: "The client sends an idempotency key. In the same transaction as the transfer I insert the key with a unique constraint and store the response. A retry with the same key returns the stored response; the same key with a different payload is rejected as a client error.",
      edge: "Two identical requests arriving at once: the unique constraint makes one insert win, so check-then-insert races are avoided. Two different transfers from one account are a separate risk: the transfer locks both accounts in ID order and checks the balance under the locks, so they cannot spend the same money twice."
    },
    outbox: {
      title: "Transactional outbox",
      approach: "Publishing to Kafka after the commit can fail, and then the event is lost. With an outbox I write the event to a table in the same transaction as the business change. A relay publishes pending rows and marks them sent. Delivery becomes at-least-once, so consumers must be idempotent.",
      edge: "Ordering per account: use the account ID as the Kafka key so its events land in one partition. That alone is not enough: the relay must publish rows in order, and producer retries must not reorder messages (idempotent producer). Each of these needs its own check."
    },
    reconcile: {
      title: "W8-3. Ledger reconciliation",
      clarify: "Does reconciliation run on the live ledger or on a copy? Should it fix what it finds or only report it?",
      approach: "Snapshot copies the balances and the entries under one lock, so they are of one moment, and the copy shares no memory with the ledger. Reconcile makes one pass over the entries and sums them per account and per transfer. An account whose stored balance differs from its sum is a mismatch with both numbers; an account with entries but no balance row has a stored zero; a transfer whose lines do not add up to zero is unbalanced. The report is sorted, and nothing is fixed.",
      complexity: "Snapshot is O(A + E) under the lock; Reconcile is O(E + A log A + T log T) for E entries, A accounts and T transfers, with O(A + T) extra memory.",
      edge: "An empty ledger; an account that appears only in the entries; a transfer with a single line; a drift of plus five and minus three; reconciliation while transfers keep running.",
      followUp: "How do you get the same snapshot from PostgreSQL? — Run both queries in one REPEATABLE READ transaction, which sees one snapshot for all its statements; under READ COMMITTED each statement takes its own snapshot, which is the two-locks bug again."
    },
    dlq: {
      title: "W9-3. A consumer with a DLQ",
      clarify: "Which errors are worth a retry? Does order matter per key or across the whole topic? What happens if the DLQ itself is down?",
      approach: "Messages are processed one at a time in partition order. A temporary error is retried after Backoff, with a Sleep that listens to ctx; an error that wraps ErrPermanent goes straight to the DLQ. After a message goes to the DLQ, its key is parked: later messages of that key follow it to the DLQ instead of overtaking it, while other keys keep going. The offset is committed only after the outcome, and a DLQ failure stops Run without a commit.",
      complexity: "O(1) work per attempt besides the handler; the worst delay of one message is the sum of MaxAttempts − 1 pauses; memory is O(parked keys).",
      edge: "MaxAttempts of zero; a permanent error wrapped with %w; cancellation during a pause; a DLQ that refuses; a parked key followed by another key.",
      followUp: "Why not skip the poison message and move on? — Then a later event of the same key, say a refund, is applied before the payment it refers to. Parking keeps the order per key, and the key is replayed from the DLQ after the fix."
    },
    "grpc-rest": {
      title: "REST vs gRPC",
      approach: "gRPC suits internal service-to-service calls: a typed contract, code generation, HTTP/2 streaming and deadlines that propagate. REST with JSON is better for public APIs and browsers, where tooling and readability matter more than efficiency."
    },
    "pilot-transfer": {
      title: "Пилот 1: перевод в чужом ledger",
      clarify: "Same currency only? Between any two customer accounts or only the customer's own? What should a retry with the same key return?",
      approach: "I followed the bank's own recipe for a new ledger operation. A migration adds the operation kind and a nullable request hash, so the old binary keeps working during the rollout. The use case locks both accounts in id order, looks up the idempotency key after the locks, checks the accounts and posts one balanced entry through the existing journal.",
      edge: "Opposite transfers cannot deadlock because of the lock order, and concurrent retries of one key give one transaction because the key is looked up under the locks. The code checks the available balance; a check constraint on the account and a deferred trigger that every posting sums to zero are the database's backstop."
    },
    "pilot-change": {
      title: "Изменение в чужом коде",
      lines: [
        "Context: a bank of three services, and I had to add a feature without breaking its guarantees.",
        "How I found my way: the architecture notes, the extension recipes, the closest existing feature to copy.",
        "What I reused: the outbox relay, the event contract, the consumer and its deduplication.",
        "Where I deviated from the pattern, and why — one concrete decision with its trade-off.",
        "How I proved it: the given integration tests, my own tests, lint and an end-to-end scenario."
      ]
    },
    "deep-dive": {
      title: "Craft Deep-Dive по проекту",
      lines: [
        "Start with the problem and constraints, then the design, then one decision you'd change.",
        "For each decision: the options, why this one, what it costs.",
        "Be honest about limits: what isn't tested, what wouldn't scale and why."
      ]
    },
    "sd-template": {
      title: "Шаблон System Design",
      lines: [
        "Requirements: functional, then non-functional — scale, latency, consistency.",
        "API: main endpoints or events.",
        "Data model: entities, keys, where the data lives.",
        "High-level design: components and data flow.",
        "Deep dive: the one or two hardest parts.",
        "Bottlenecks and failures: what breaks first and how we notice.",
        "Trade-offs: what we chose and what we gave up."
      ]
    },
    star: {
      title: "STAR",
      lines: [
        "Situation — one or two sentences of context.",
        "Task — what you were responsible for.",
        "Action — what you did, in first person, with technical detail.",
        "Result — a number or a concrete outcome, plus what you learned."
      ]
    },
    "why-go": {
      title: "Why Go",
      approach: "I've built payment systems on the JVM for years. I'm moving to Go because I value its simplicity and explicitness — errors as values, a small language, fast builds — and its concurrency model fits I/O-heavy backend services. Many fintech and platform teams in Europe build in Go, and I've been practicing on a ledger service with the same problems I solve at work."
    }
  },

  // ─────────────── КРИТЕРИИ ПРИЁМКИ НЕДЕЛЬ 1–9 И 11 ───────────────
  // accept — что сделать самостоятельно и на каком изменённом условии проверить перенос.
  // exercise — упражнение, которого на сайте пока нет (план наполнения), если оно нужно.
  // Задачи LeetCode без своей записи используют lcAccept.
  lcAccept: "Решено самостоятельно за 30 минут вслух по 4 шагам; названа сложность; подсказка открыта только после попытки; follow-up или изменённое условие объяснено словами.",

  acceptance: {
    "w1-mon-1": { accept: "Пройдены уроки «Packages, variables, and functions» и «Flow control statements»; без подсказки объясняешь var и := и порядок вызова defer на примере из трёх строк." },
    "w1-mon-2": { accept: "В корне go-prep проходят go vet ./... и go test -race ./...; есть week1/hello и week1/calc с тестом. Тренировка недели 1 пройдена: без подсказки — чем go run отличается от go build, что такое ./..., откуда (cached) и зачем -count=1; чем пакет отличается от модуля (c43)." },
    "w1-tue-1": { accept: "Пройдены pointers…closures; без подсказки предсказываешь, что выведет замыкание после изменения захваченной переменной." },
    "w1-tue-2": { accept: "Примеры набраны и запускаются; по каждому — одна фраза, что он показывает." },
    "w1-tue-3": { accept: "Тесты практикума зелёные: 1250 → «12.50 EUR», 5 → «0.05 EUR», ноль, отрицательные суммы, JPY и BHD; одна фраза по-английски, почему не float64. Изменённое условие: Add(other Money) (Money, error) — при разных валютах ошибка, а не сложение." },
    "w1-wed-1": { accept: "Без подсказки: type switch по ошибке и Stringer на своём типе; для обёрнутых ошибок — errors.As, а не type switch." },
    "w1-wed-2": { accept: "c33 и c34: ответ вслух по-английски до раскрытия, затем сверка; практика карточек выполнена. q2 (nil-указатель внутри error) и q28 (T и *T: какое присваивание интерфейсу скомпилируется) — ответ до вариантов." },
    "w1-wed-3": { accept: "Тесты W1-2 зелёные: успешный перевод, нехватка средств через две обёртки, после ошибки балансы прежние. Без подсказки: почему ресивер — указатель и почему err == ErrInsufficientFunds перестаёт работать после %w, а errors.Is — нет; проговор W1-2 — вслух по шагам. Изменённое условие — в среду недели 2: ErrAccountClosed." },
    "w1-thu-5": { accept: "Тесты W1-4 на сервере зелёные, включая стабильность на 60 платежах; без подсказки: почему Swap с ресивером-значением меняет срез вызывающего и почему Less сравнивает сначала валюты, а не возвращает ошибку." },
    "w1-sat-1": { accept: "Без подсказки: почему var _ Notifier = Service{} не компилируется, а &Service{} — да; правило по спецификации и его мотивация." },
    "w1-sat-12": { accept: "Тесты W1-5 на сервере зелёные в обоих API; до запуска сказано, что с MarshalJSON на указателе encoding/json напечатает {\"Minor\":…,\"Currency\":…}, а encoding/json/v2 — нет, и это объяснено правилом W1-3; «поля нет» отличено от «поле равно 0» через *int64; без подсказки названы три отличия v2." },
    "w1-sat-11": { accept: "Мутанты 1 и 2 объяснены своими словами: какой тест упал и почему; TestWithdraw — таблица с t.Run, падает на мутанте 3 и проходит на верном решении под -race. По-английски одной фразой: что такое table-driven тест." },
    "w1-sat-8": { accept: "Add складывает суммы одной валюты, а при разных валютах возвращает ошибку и нулевую Money без сложения; table-driven тест на обе ветки и на отрицательную сумму проходит под -race. По-английски одной фразой: почему ошибка, а не молчаливое сложение." },
    "w1-sat-9": { accept: "До запуска сказано, что err == nil даёт false, и объяснено по-английски через «динамический тип и значение»: в интерфейсе тип *NotFoundError и nil-указатель. После исправления — return nil литералом — err == nil даёт true." },
    "w1-sat-4": { accept: "LC 1 решён без подсказки; диалог Two Sum повторён своими словами за 5 минут без текста; follow-up про отсортированный массив отвечен." },
    "w1-sat-5": { accept: "LC 49 проговорена без подсказок за 5 минут; запись сделана." },
    "w1-sat-10": { accept: "Все вопросы обоих блоков — ответ по-английски без подсказки, до минуты на вопрос; ошибочные отмечены для повтора." },

    "w2-mon-1": { accept: "Без подсказки по-английски: чем Is отличается от As, когда sentinel, когда typed error; q29 (%w → %v), q30 (errors.Join, Go 1.20) и q20 (ошибка Close) объяснены до вариантов." },
    "w2-mon-2": { accept: "Тесты W2-1 зелёные, включая два уровня обёртки, границу возраста и порядок полей; errors.As достаёт *ValidationError с верным Field; для корректного пользователя — обычный nil. Проговор W2-1 — вслух по шагам." },
    "w2-tue-1": { accept: "q3, q5, q31, q32: ответ до вариантов совпал с разбором и по результату, и по причине; объяснение по-английски; названо, чем q31 (безымянный результат) отличается от q3, а q32 (recover в своей горутине) — от q5." },
    "w2-tue-2": { accept: "Порядок трёх defer предсказан до запуска; SafeDiv(1, 0) возвращает 0 и ошибку без паники наружу. Изменённое условие: деление на два вызова глубже, затем в отдельной горутине — объяснено, почему в первом случае recover ловит панику, а во втором нет." },
    "w2-wed-2": { accept: "Тест: перевод с закрытого счёта и на закрытый — errors.Is(err, ErrAccountClosed) истинно, а errors.Is(err, ErrInsufficientFunds) ложно, при нехватке средств — наоборот; после отказа балансы прежние, в том числе когда Deposit отказал уже после Withdraw. По-английски: почему sentinel, а не сравнение текста ошибки." },
    "w2-wed-3": { accept: "До запуска сказано, что для корректного пользователя err != nil и почему: в интерфейсе тип *ValidationError и nil-указатель; TestValid это ловит. Исправление — return nil литералом, тесты W2-1 снова зелёные." },
    "w2-wed-4": { accept: "До запуска предсказано: аргумент defer вычисляется в момент defer, замыкание читает переменную при выходе, вызовы идут в обратном порядке; отложенное замыкание меняет именованный результат после return, а безымянный — нет. Предсказание совпало с запуском." },
    "w2-thu-1": { accept: "Без подсказки: правила map из спецификации и отличие «таблица не уменьшается» от «удалённые значения map не удерживает»; до запуска сказано, что вернёт чтение из nil map и что сделает запись в неё; q33 — до вариантов." },
    "w2-thu-6": { accept: "Тесты W2-4 на сервере зелёные: шесть проблем пакета — шесть ошибок в порядке пакета, errors.Is находит каждую, правильный пакет даёт ровно nil. По-английски одной фразой: зачем все ошибки сразу, а не первая." },
    "w2-sat-1": { accept: "Таблица своими словами; к каждой строке — пример кода, который ведёт себя иначе, чем в Kotlin. c40 и c65 — ответ до раскрытия; q33 (ключ map), q34 и q52 (встраивание) — до вариантов." },
    "w2-sat-3": { accept: "LC 1 решена заново без подсказки и проговорена за 5 минут без текста; follow-up про отсортированный массив — два указателя — объяснён; запись сделана." },
    "w2-sat-4": { accept: "Все вопросы обоих блоков, кроме Tell me about yourself (это отдельная задача), — ответ по-английски без подсказки, до минуты на вопрос; ошибочные отмечены для повтора." },
    "w2-sat-5": { accept: "Запись 60–90 секунд без чтения с листа: роль, один результат с числом, почему Go." },

    "w3-mon-4": { accept: "Без подсказки: сколько стоит бит k; 1011_0110 прочитано как 182 и как −74; почему переполнение переменной не паникует; что делает &^ — с битами результата для a = 1100_1010 и b = 1010_0110." },
    "w3-mon-5": { accept: "q56 и q57 — ответ до вариантов; объяснено, почему сдвиг вправо округляет вниз, а деление — к нулю. Ошибка в q57 до справки — не провал: это диагностика, ответ сверяется во вторник." },
    "w3-mon-6": { accept: "Два решения — через x & (x-1) и через bits.OnesCount32 — со сложностью: O(число единиц) и O(1); проговор по 4 шагам за 5 минут." },
    "w3-tue-6": { accept: "Все строки разделов 4–5 предсказаны до сверки; объяснено, почему int8(-74) >> 4 даёт −5, а с маской 0x0F — 11." },
    "w3-tue-5": { accept: "Шаги диаграммы 9 с вопросом — ответ вслух до раскрытия; объяснено, почему x&1 == 0 в Go не требует скобок." },
    "w3-tue-7": { accept: "Тесты W3-1 на сервере зелёные; без подсказки: почему Has — это p&q == q, а не != 0, и почему Remove — &^, а не ^. Проговор W3-1 — вслух по шагам." },
    "w3-tue-8": { accept: "n > 0 && n&(n-1) == 0 объяснено на 64 и 96 в битах." },
    "w3-wed-4": { accept: "x&(x-1), x&-x и сокращение пар через XOR объяснены на 1011_0110; вывод Example_tricks и Example_mathBits назван до запуска." },
    "w3-wed-5": { accept: "Тесты W3-2 на сервере зелёные; без подсказки: почему слово — i>>6, а бит — i&63, и как Elems обходит биты через TrailingZeros64 и w &= w-1. Проговор W3-2." },
    "w3-wed-6": { accept: "LC 136 решена через XOR за O(n) времени и O(1) памяти и проговорена; объяснено, почему пары сокращаются. LC 268 — в среду или в резерве недели, тем же приёмом." },
    "w3-thu-6": { accept: "Тесты W3-3 на сервере зелёные, включая отрицательные суммы и math.MaxInt64; по-английски одной фразой: почему не float64 и куда уходит остаток." },
    "w3-thu-7": { accept: "Тест: операции одной валюты проходят; для другой errors.Is(err, ErrCurrencyMismatch) истинно, а errors.Is(err, ErrInsufficientFunds) — ложно; после отказа балансы прежние; go test -race проходит." },
    "w3-sat-8": { accept: "Шесть причин названы до ответа; после шести правок go test ./week3/review зелёный; седьмое замечание — float64 для денег — названо." },
    "w3-sat-9": { accept: "По каждой из семи строк — своя фраза «так, потому что… — иначе, если…»; одна проговорена по-английски." },
    "w3-sat-10": { accept: "ParseMoney разбирает «12.50 EUR», «5 JPY», «-0.05 EUR»; на «12.5.0 EUR», «12.50», «abc EUR», а также «12.5 EUR» и «12.505 EUR» (цифр после точки столько, сколько у валюты, — W1-1) возвращает *ParseError, который достаёт errors.As; table-driven тест проходит под -race." },
    "w3-sat-15": { accept: "Тесты W3-4 на сервере зелёные, включая 2^62 × 4 и ровно math.MinInt64; до запуска названо, что дадут эти операции над int64 без проверки: 0 и math.MinInt64. По-английски одной фразой: почему проверка по знаку результата не годится." },
    "w3-sat-11": { accept: "dp[i] = dp[i>>1] + (i & 1) объяснено: сдвиг убирает младший бит, i&1 — это он сам; O(n)." },
    "w3-sat-13": { accept: "c73 — короткий ответ вслух за минуту; q58 — до вариантов." },
    "w3-sat-14": { accept: "Все вопросы обоих блоков — ответ по-английски без подсказки, до минуты на вопрос; ошибочные отмечены для повтора." },

    "w4-mon-1": { accept: "c29: ответ до раскрытия; объяснено, зачем ограничивать cap в s[a:b:c]. Изменённое условие: append после s[:1:1]. P1, P2 и P10 из блока «Что выведет код» (ниже на этой странице) решены до сверки." },
    "w4-mon-2": { accept: "q4 и q6: дефект найден до вариантов. q6 — исправление копией или ограничением cap; q4 — только копией: ограничение cap большой массив не освобождает." },
    "w4-tue-3": { accept: "P8 решена до сверки; c41 — ответ до раскрытия; по-английски: что возвращают len(s), s[i] и range по строке." },
    "w4-tue-4": { accept: "Тест показывает порчу исходного slice наивной версией и независимость версии с копией; объяснено поведение slices.Delete с Go 1.22." },
    "w4-wed-1": { accept: "Свой Set[T comparable] компилируется; объяснено, почему ключ map должен быть сравнимым." },
    "w4-wed-2": { accept: "Map/Filter/Reduce с тестами; абзац «generic или интерфейс» с одним контрпримером; практика c42 выполнена." },
    "w4-wed-5": { accept: "Без подсказки: что такое `iter.Seq` и `iter.Seq2`; что вернёт `yield` после `break` и с какой паникой упадёт итератор, который это не проверит; в каком порядке сработают `defer` итератора и `defer` из тела при `return`; почему ключи map выводят через `slices.Sorted(maps.Keys(m))`. Вопросы 1–3, 5 и 6 раздела 8 справки — ответ до раскрытия." },
    "w4-thu-1": { accept: "c43: ответ до раскрытия; объяснено, что даёт internal/ и чем пакет отличается от модуля; раскладка cmd/internal — вариант, не стандарт. В go-prep задачи недель 1–4 лежат в week1/, week2/, week3/ и week4/, go test ./... из корня проходит." },
    "w4-thu-2": { accept: "Table-driven тест с t.Run и t.Helper; один параллельный тест на изолированных данных; go test -race проходит; q35 (t.Parallel и defer) — до вариантов, исправление через t.Cleanup. CI в go-prep зелёный; намеренно сломанный тест делает его красным." },
    "w4-thu-3": { accept: "Тесты W1-2 и W4-2 покрывают ошибки и граничные случаи, а не только успешный путь: у W1-2 — закрытый счёт и чужая валюта таблицей; go test -cover ./week1/account ./week4/generics показывает покрытие." },
    "w4-thu-5": { accept: "Без подсказки: где Add держит аргументы на amd64 и arm64; что делают -N и -l и когда они нужны; почему встроенной функции может не быть в бинарнике; чем -gcflags отличается от -gcflags=all=." },
    "w4-thu-4": { accept: "P1–P5: вывод назван до сверки, объяснение — одна фраза по-английски." },
    "w4-sat-1": { accept: "10 задач и q1: вывод до сверки; для P9 объяснена зависимость от версии языка в go.mod." },
    "w4-sat-8": { accept: "W4-5 зелёный на сервере; без подсказки объяснено, почему `Take` не просит у источника лишнего значения, почему `Filter` ленивый и почему `NumberedLines` можно обойти дважды, а `strings.Lines` — нет. Проговор записан." },
    "w4-sat-9": { accept: "W4-6 зелёный; объяснено, зачем `stop` через `defer` сразу после `iter.Pull` и что будет без него." },
    "w4-sat-2": { accept: "Тесты: валидная строка, пропущенная колонка, нечисловая сумма, неизвестная валюта; ненулевой код выхода при ошибочных строках." },
    "w4-sat-6": { accept: "q1–q6: ответ до вариантов, причина названа верно не меньше чем в 5 из 6; ошибки — в повтор." },

    "w5-mon-1": { accept: "c1 и c2: ответ по-английски до раскрытия; практика c2 выполнена. Изменённое условие: свой пример логической гонки без data race." },
    "w5-mon-2": { accept: "Пересказана схема отмены пайплайна: кто сигнализирует остановку и как каждая стадия завершается." },
    "w5-tue-1": { accept: "Таблица nil/open/closed для отправки, приёма и close — по памяти; шаги sim3 предсказаны до переключения." },
    "w5-tue-2": { accept: "Тесты: не больше N одновременных задач, все результаты получены, отмена в середине завершает всех воркеров, медленный потребитель не ведёт к неограниченной памяти; -race чистый." },
    "w5-tue-3": { accept: "Тест: отмена или ранний выход потребителя останавливает все стадии; зависших горутин нет." },
    "w5-wed-1": { accept: "c18 и q22: ответ до вариантов; объяснено, почему проверка ctx перед select не даёт строгого приоритета отмены." },
    "w5-wed-2": { accept: "Выход закрывается после закрытия всех входов; отмена прерывает работу; тест на пустой набор входов." },
    "w5-wed-3": { accept: "q12, q15, q21 в режиме «Сначала свой ответ» (вкладка quiz): дефект и исправление записаны до вариантов и совпали с разбором по причине." },
    "w5-thu-1": { accept: "c15, c20, c21, c22, c56: ответы до раскрытия; объяснено, почему atomic не защищает составной инвариант и почему Wait вызывают в цикле." },
    "w5-thu-2": { accept: "Счётчик тремя способами даёт один результат под -race; SafeCache не отдаёт наружу ссылку на защищённые данные; вывод бенчмарка без «всегда быстрее»." },
    "w5-thu-3": { accept: "q7, q8, q13, q14, q44, q46, q47: дефект до вариантов; исправленный код объяснён. c55: ответ до раскрытия, названы четыре условия Коффмана и какое ломает порядок блокировок." },
    "w5-sat-1": { accept: "Для каждой горутины W5-1…W5-5 записаны владелец и условие завершения; все тесты под -race проходят." },
    "w5-sat-4": { accept: "Запись 3–5 минут: worker pool по 4 шагам и выбор mutex или channel на примере." },
    "w5-sat-5": { accept: "Вопросы самопроверки — по-английски без подсказки." },

    "w6-mon-1": { accept: "c22, q9, q10: ответ до раскрытия; объяснено, что отмена контекста не останавливает код, который ctx не проверяет." },
    "w6-mon-2": { accept: "Тесты: первая ошибка отменяет остальные; SetLimit соблюдается; к возврату все запущенные операции завершены; контекст группы не используется после Wait." },
    "w6-mon-4": { accept: "Без подсказки: чем `*sql.DB` отличается от соединения, почему `rows.Close` и `rows.Err` обязательны, что вернёт `Scan` после `QueryRow`, если строки нет, и как прочитать колонку с `NULL`." },
    "w6-tue-1": { accept: "q16, q17, q11: ответ до вариантов; для q11 названо, что изменилось в Go 1.23 и почему важна версия в go.mod." },
    "w6-tue-2": { accept: "Тесты: отказ сверх лимита, burst, восстановление после паузы; отличие от x/time/rate описано." },
    "w6-wed-1": { accept: "c12: ответ и практика без подсказки. Изменённое условие: утечка при уходе потребителя." },
    "w6-wed-2": { accept: "Тест: новые запросы не принимаются, работа в полёте завершается, зависимости закрываются после воркеров; таймаут соблюдается." },
    "w6-wed-3": { accept: "Утечка воспроизведена и найдена в goroutine-профиле; исправление подтверждено тестом завершения своих горутин, а не числом NumGoroutine." },
    "w6-thu-1": { accept: "c7, c8, c10: ответ по-английски за 30 секунд без деталей реализации; шаги sim2 предсказаны до переключения; ответ за минуту по шагу 10 — вслух, без подсказки, в его порядке; пять частых вопросов шага 11 — ответ до раскрытия." },
    "w6-thu-2": { accept: "c23, c24, c26, c27: ответы до раскрытия; объяснено, почему GOMEMLIMIT не гарантирует отсутствие OOM." },
    "w6-thu-3": { accept: "Для трёх функций объяснена каждая строка вывода -gcflags=-m; одна функция изменена так, чтобы переменная осталась на стеке, и это проверено повторно." },
    "w6-sat-1": { accept: "Профиль снят; гипотеза проверена изменением и повторным бенчмарком; вывод без обещаний конкретной скорости." },
    "w6-sat-2": { accept: "c38: по одной фразе про GOMAXPROCS в контейнерах (Linux, Go 1.25) и про synctest, с версиями." },
    "w6-sat-4": { accept: "Все 14 задач: ответ до вариантов; результат первой попытки записан; ошибки — в повтор." },
    "w6-sat-5": { accept: "«Финальный босс» решён вслух за 40 минут, тест на утечки зелёный (что это значит — в шаге К2.6); получен разбор; три слабых места записаны." },
    "w6-fri-1": { accept: "Названы практики, которые тренируют каты Д1.1 и Д1.2 этой недели, и одна практика, которой в катах нет." },

    "w7-mon-1": { accept: "ADR на английском: контекст, решение, альтернативы, последствия; что в scope и вне его." },
    "w7-mon-2": { accept: "Пакет ledger не импортирует net/http и драйвер БД; Money в int64 покрыт тестами." },
    "w7-tue-1": { accept: "Три маршрута работают; тесты через httptest на успешный ответ, 404 и 405. c45 и диаграмма 10 — ответ до раскрытия; q36 и q37 — до вариантов." },
    "w7-tue-2": { accept: "Ошибка валидации → 400 с полем; нехватка средств → выбранный код с записанным обоснованием; неизвестная ошибка → 500 без деталей наружу; тест на каждый случай. c46 — ответ до раскрытия; q39 — до вариантов." },
    "w7-wed-1": { accept: "Миграции применяются на чистой БД; у пула заданы лимиты и таймаут подключения." },
    "w7-wed-2": { accept: "q18 и q19: ответ до вариантов; в коде проверяются rows.Close и rows.Err, Rollback безопасен после Commit; тест на ошибку посреди итерации. c47 — ответ до раскрытия." },
    "w7-thu-1": { accept: "JSON-логи с request id; секреты не логируются; конфиг из окружения с понятной ошибкой при отсутствии значения. c48 — ответ до раскрытия; q38 — до вариантов." },
    "w7-thu-2": { accept: "docker compose up поднимает сервис после healthcheck БД." },
    "w7-sat-1": { accept: "Сценарий end-to-end и тесты отказов: нехватка средств, несуществующий счёт, повтор запроса; сумма балансов сходится." },
    "w7-sat-2": { accept: "Запись 3 минуты по-английски: структура, одно решение и его цена, что бы изменил." },

    "w8-mon-1": { accept: "Перевод — одна транзакция: обе строки блокируются SELECT … FOR UPDATE по возрастанию ID, баланс проверяется под блокировкой, 40001 и 40P01 повторяются с BEGIN. c49 и c50 — ответ до раскрытия; W8-1 проходит go test -race." },
    "w8-tue-1": { accept: "Таблица idempotency_keys: ключ с UNIQUE, отпечаток запроса, сохранённые статус и тело; повтор возвращает сохранённый ответ, другой payload с тем же ключом — 422. c51 — ответ до раскрытия; W8-2 проходит go test -race." },
    "w8-tue-2": { accept: "Тест: два одинаковых запроса одновременно — один перевод. Ключ занимается INSERT … ON CONFLICT DO NOTHING в транзакции перевода; объяснено, почему -race молчит при «проверить, потом вставить». q40 — до вариантов." },
    "w8-sat-1": { accept: "100 параллельных переводов: сумма балансов неизменна, отрицательных балансов нет, -race чистый, встречные переводы не дают дедлока. q41 — до вариантов." },
    "w8-sat-2": { accept: "Запись 2 минуты по-английски: двойное списание — блокировки счетов в порядке ID и проверка баланса под ними, ключ идемпотентности с атомарным захватом и отпечатком запроса." },
    "w8-sat-4": { accept: "Для запроса истории счёта — EXPLAIN ANALYZE до и после составного индекса (account_id, created_at); найден и убран N+1. c54 — ответ до раскрытия." },
    "w8-sat-7": { accept: "Тесты W8-3 на сервере зелёные, включая параллельный под -race; без подсказки: почему Snapshot берёт балансы и проводки под одной блокировкой и какое расхождение покажет сверка, если взять их по очереди. По-английски одной фразой: почему расхождение исправляют корректирующей проводкой, а не перезаписью баланса." },
    "w9-mon-3": { accept: "Событие пишется в outbox в той же транзакции, что и перевод; при откате нет ни перевода, ни события. c52 — ответ до раскрытия; q42 — до вариантов." },
    "w9-tue-3": { accept: "Relay — одна горутина с владельцем: останавливается по ctx, после ошибки повторяет то же событие, отправленным помечает только после подтверждения; при остановке сервиса её дожидаются. W9-1 проходит go test -race." },
    "w9-wed-4": { accept: "Потребитель фиксирует offset после обработки; ID события и результат — в одной транзакции; дубликат не меняет данные (тест); ключ сообщения — ID счёта. c53 — ответ до раскрытия; q43 — до вариантов." },
    "w9-thu-5": { accept: "docker compose up поднимает Kafka и сервис; relay публикует событие перевода, потребитель его читает." },
    "w9-thu-6": { accept: "Десять вопросов справки — ответ вслух по-английски до раскрытия, по 20–30 секунд; где ответ разошёлся со справкой, разница названа одной фразой." },
    "w9-sat-9": { accept: "Тесты W9-3 на сервере зелёные: ретраи, ядовитое сообщение, парковка ключа, отказ DLQ без коммита; до запуска сказано, почему K#2 уходит в DLQ, хотя сам по себе обработался бы; вариация у relay — в своём go-prep: после N попыток событие dead, порядок по ключу сохранён. По-английски одной фразой: почему offset фиксируют после исхода, а не при чтении." },
    "w9-sat-8": { accept: "Запись 2 минуты по-английски: outbox — двойная запись и почему она теряет событие, событие в той же транзакции, relay, at-least-once и дедупликация у потребителя." },
    "w9-sat-12": { accept: "Восемь практик из десяти названы по памяти вместе с катой; по каждой забытой — одна фраза, почему она важна." },
    "w11-mon-4": { accept: "`make test`, `make test-integration` и `make lint` зелёные на ветке `pilot/start` до первой правки." },
    "w11-mon-3": { accept: "В плане у каждого шага названа функция-образец из кода банка; видно, какие файлы тронешь и в каком порядке." },
    "w11-tue-2": { accept: "Группа `TestPilot1Step2` зелёная; сказано, почему прежняя версия сервиса работает с новой схемой." },
    "w11-tue-3": { accept: "Группа `TestPilot1Step3` зелёная: деньги перешли, вид операции — `INTERNAL`, холда нет, книги сходятся." },
    "w11-tue-4": { accept: "Группа `TestPilot1Step4` зелёная: у каждого отказа верные код и причина, после него не остаётся ни операции, ни изменения баланса." },
    "w11-wed-4": { accept: "Группа `TestPilot1Step5` зелёная: повтор возвращает исходную операцию, даже если баланс изменился; тот же ключ с другим запросом отклонён." },
    "w11-wed-5": { accept: "Оба теста группы `TestPilot1Step6` зелёные три раза подряд (`-count=3`)." },
    "w11-wed-3": { accept: "`make test`, `make test-integration`, вся группа `TestPilot1` и `make lint` зелёные; запись 2 минуты по-английски: порядок блокировок, где ищется ключ и почему, кто проверяет баланс." },
    "w11-thu-5": { accept: "Записано, где пошёл другим путём и почему, и что из эталона взял бы себе." },
    "w11-thu-4": { accept: "Группа `TestPilot2Step1` и свои тесты контракта зелёные, эталонное тело события закреплено; одной фразой сказано, почему `customer_id` допускает `NULL`." },
    "w11-thu-6": { accept: "Юнит-тесты сценария на фейках зелёные: клиент, счёт и событие появляются вместе, повтор ничего не добавляет." },
    "w11-fri-1": { accept: "Группа `TestPilot2Step2` и `make test` зелёные; сказано, почему событие пишется в той же транзакции, а не после коммита." },
    "w11-sat-6": { accept: "Группа `TestPilot2Step3`, `make test-integration` и `make lint` зелёные; решение про `transfer_id` записано в `PILOT.md`; сказано, в каком порядке выкатывать сервисы и почему." },
    "w11-sat-9": { accept: "`make e2e` зелёный вместе с твоим сценарием." },
    "w11-sat-7": { accept: "Запись 3 минуты по-английски: что нашёл в чужом коде, что повторил, где отступил от образца и почему." },
    "w11-sat-8": { accept: "Три отличия записаны: по каждому — как в банке, как у тебя и что выбрал бы сейчас." },
    "w11-sat-10": { accept: "Свои тесты зелёные: перевод между счетами одного клиента проходит, между счетами разных — отказ; решение про счёт без клиента записано." }
  },

  // ─────────────── ОБРАЗЦЫ ОТВЕТОВ НА АНГЛИЙСКОМ (НЕДЕЛИ 1–5, 7–9) ───────────────
  // hook — одна строка для запоминания; en — короткий ответ для интервью.
  // Открывать после своей попытки вслух; сверять смысл, а не заучивать дословно.
  modelAnswers: {
    "w8-mon-1": {
      hook: "Read Committed + FOR UPDATE in ID order; retry 40001 and 40P01 from BEGIN.",
      en: "PostgreSQL defaults to Read Committed, where each statement sees its own snapshot. For a transfer I open one transaction, lock both account rows with SELECT FOR UPDATE in ascending ID order, check the balance under the lock and update both rows. A stable lock order means opposite transfers cannot deadlock. Repeatable Read or Serializable would also work, but then I must retry the whole transaction on serialization failures, SQLSTATE 40001; deadlocks, 40P01, are retried too."
    },
    "w8-tue-1": {
      hook: "Key + request fingerprint + stored response; same key, other body → 422.",
      en: "A client may retry a payment, so it sends an Idempotency-Key that makes the retry safe. I store the key in a table with a unique constraint, together with a hash of the request and the response I returned. A repeat with the same key and the same request gets the stored response, and no money moves again. The same key with a different body is rejected with 422. Business outcomes like insufficient funds are stored too; infrastructure failures are rolled back, so the client can retry."
    },
    "w8-tue-2": {
      hook: "Claim the key atomically: INSERT … ON CONFLICT DO NOTHING in the transfer's transaction.",
      en: "Check-then-insert fails under concurrency: both requests check, find nothing and both transfer. There is no data race, so the race detector stays silent. I claim the key with INSERT ON CONFLICT DO NOTHING on a unique column, in the same transaction as the transfer. A concurrent duplicate blocks on the unique index until the first transaction ends; in Read Committed it then sees the conflict and returns the stored response, or claims the key if the first one rolled back."
    },
    "w8-sat-1": {
      hook: "Per-account locks in ID order; check under the lock; 100 goroutines under -race.",
      en: "Each account has its own lock, and a transfer takes both locks in ascending ID order, so opposite transfers cannot deadlock. The balance is checked under the locks, so two transfers cannot spend the same money. The test starts a hundred goroutines doing random transfers under the race detector, checks that the total never changes and that no balance goes negative, and fails by timeout if something hangs."
    },
    "w8-sat-4": {
      hook: "EXPLAIN ANALYZE; composite index (account_id, created_at); N+1 → one query.",
      en: "I run EXPLAIN ANALYZE on the real query: it shows the plan with actual times and row counts. For an account's history, newest first, a sequential scan over all transfers points to a missing index, so I add a B-tree index on account_id and created_at, and the plan becomes an index scan without a sort. N+1 is one query per row of a list; I replace it with a join or one query with id = ANY of an array."
    },
    "w9-mon-3": {
      hook: "Event row in the same transaction; a relay publishes; at-least-once.",
      en: "Publishing after commit is a dual write: if the process dies between the commit and the send, the event is lost, and sending first can announce a transfer that then rolls back. So I insert the event into an outbox table in the same transaction as the transfer: either both are committed or neither is. A relay publishes the rows later, so delivery is at-least-once, and consumers must deduplicate."
    },
    "w9-tue-3": {
      hook: "One owned goroutine: poll, publish in order, mark after the ack, stop on ctx.",
      en: "The relay moves events from the outbox table to Kafka; it is one goroutine started and stopped by main. It polls unsent rows in ID order, publishes each with the account ID as the key, and marks a row sent only after the broker acknowledged it. On an error it stops the batch and retries the same row after a pause, which keeps per-account order. It returns when its context is cancelled, and shutdown waits for it. A lost acknowledgement means a duplicate, which the consumer handles."
    },
    "w9-wed-4": {
      hook: "Commit the offset after the effect; dedupe by event ID; order per partition.",
      en: "My consumer is at-least-once: it commits the offset only after the effect is committed in the database. A crash or a rebalance in between replays messages, so the handler stores the event ID in the same transaction as the effect and skips IDs it has seen. Ordering is per partition: events are keyed by account ID and the producer hashes the key, so one account's events stay in one partition, and within a group each partition is read by one consumer at a time."
    },
    "w7-tue-1": {
      hook: "One goroutine per connection; r.Context() ends when the client leaves or the handler returns; four timeouts, zero means none.",
      en: "net/http serves each connection in its own goroutine and runs the handler there; Go 1.22 patterns match method and path, give 405 with Allow, and r.PathValue reads the id. I pass r.Context() to every downstream call, because it is cancelled when the client disconnects and after the handler returns. On http.Server I set ReadHeaderTimeout and IdleTimeout, usually ReadTimeout and WriteTimeout, since zero means no limit. Tests go through httptest against the real handler."
    },
    "w7-tue-2": {
      hook: "Domain errors in, status codes out — in one function; 500 hides the cause and logs it once.",
      en: "The domain returns sentinel and typed errors and doesn't import net/http. One function at the HTTP boundary maps them with errors.Is and errors.As, so wrapped errors still match: validation to 400 with the field, not found to 404, insufficient funds to 409. Anything else is a 500 with a generic body, and the real error is logged once with the request id. errors.As needs a pointer to the type that implements error."
    },
    "w7-wed-2": {
      hook: "*sql.DB is a pool: defer rows.Close, check rows.Err, defer tx.Rollback, everything on tx.",
      en: "*sql.DB is a connection pool, not one connection: I get it once from sql.Open, with limits on open and idle connections. Every Rows holds a connection until it is closed, so after checking the query error I defer rows.Close() and check rows.Err() after the loop. A transaction pins one connection: I begin it with the request context, defer Rollback, which is a no-op after Commit, and run every statement on tx, not on db."
    },
    "w7-thu-1": {
      hook: "One JSON logger, request_id via With in middleware, LogValue for secrets, log errors once.",
      en: "I create one slog logger with a JSON handler at startup, and a middleware adds request_id with With and puts that logger into the request context. I log key-value attributes, not formatted strings. Types with secrets get a LogValue method, so passwords and tokens never reach the log, and each error is logged once, where it is handled."
    },
    "w1-mon-1": {
      hook: "var x T gives the zero value; := declares and infers; defer runs LIFO.",
      en: "This part of the Tour comes down to two things: how to declare a variable, and when deferred calls run. var x T declares a variable with its zero value and also works at package level. x := expr is a short declaration inside a function: it infers the type and must declare at least one new variable on the left. Deferred calls run when the surrounding function returns, last in, first out, and their arguments are evaluated when the defer statement runs."
    },
    "w1-tue-1": {
      hook: "A closure captures the variable, not a copy of its value.",
      en: "A closure captures a variable, not a copy of its value. So if closures created in a loop all print the same final value, they share one variable, and a later change is visible inside each of them. Since Go 1.22, in modules declaring go 1.22 or later, a variable declared by the loop, as in for i := range, is new in each iteration, so those closures no longer share it. A variable declared before the loop and assigned with for i = range is still one variable shared by all iterations."
    },
    "w1-tue-3": {
      hook: "Money is integer minor units plus a currency, never float64.",
      en: "I store money as int64 minor units with a currency code, so 12.50 EUR is 1250. float64 cannot represent most decimal fractions exactly, and rounding errors accumulate in sums. String() splits major and minor units: 1250 becomes \"12.50 EUR\" and 5 becomes \"0.05 EUR\". I format the absolute value and prepend the sign, so -5 is \"-0.05 EUR\". The number of minor digits belongs to the currency: JPY has none and some currencies have three, so I don't hard-code 100."
    },
    "w1-wed-1": {
      hook: "A type switch branches on the dynamic type inside an interface.",
      en: "Two tools here work through interfaces: a type switch looks at the type inside an interface, and Stringer controls how a value is printed. A type switch, switch v := x.(type), runs the first case whose type matches. In a case that lists exactly one type, v already has that type; otherwise v keeps the type of x. Stringer is the fmt interface with one method, String() string; fmt uses it for %v and %s."
    },
    "w1-wed-2": {
      hook: "Interface = type + value; nil only if both are nil. Service has value methods, *Service has both.",
      en: "There are two interface traps here. The first is a typed nil: returning a nil *MyErr as error gives the caller a non-nil error, because an interface value holds a dynamic type and a value and is nil only when both are nil. The second is method sets: Service's method set has only its value-receiver methods; *Service's has both. So if Notify has a pointer receiver, *Service implements the interface and Service does not. Calling v.Notify() on a Service variable is only shorthand for (&v).Notify(); an element of map[K]Service or a function result of type Service cannot be called that way, while an element of map[K]*Service or a result of type *Service can."
    },
    "w1-sat-1": {
      hook: "Service lacks pointer-receiver methods in its method set; &Service{} has them.",
      en: "A Service value does not implement the interface, because its method set does not include methods with a pointer receiver. So if Notify has a pointer receiver, var _ Notifier = Service{} fails to compile, while &Service{} works. The rule comes from the spec. The usual motivation: an interface stores a copy, and that copy is not addressable, so a pointer method would have nothing to point to and could not modify the caller's value."
    },
    "w1-sat-10": {
      hook: "Zero values are usable; pointer receiver to mutate or avoid copies; T lacks pointer methods; typed nil is not nil.",
      en: "This self-check has four parts: zero values, pointer receivers, method sets and typed nil. The zero value is 0 for int, \"\" for string, and nil for *T, []T, map[K]V, chan T and error. I use a pointer receiver when the method changes the receiver, or when the struct is large or must not be copied, for example because it holds a sync.Mutex; then I keep all methods of the type on pointers. If Notify has a pointer receiver, the method set of Service does not include it, so var _ Notifier = Service{} fails to compile, while &Service{} works. A nil *MyErr returned as error is not nil, because the interface stores the type *MyErr; it is nil only when both type and value are nil."
    },

    "w2-mon-1": {
      hook: "Sentinel for a condition, typed error for data; %v breaks the chain.",
      en: "I use a sentinel error when callers only branch on a fixed condition, and a typed error when they need details such as the invalid field. With %w the cause stays in the chain; with %v it becomes plain text, so errors.Is and errors.As stop matching. errors.Join, since Go 1.20, combines several errors, and Is and As check each of them."
    },
    "w2-mon-2": {
      hook: "Wrap with %w; Is compares, As extracts.",
      en: "I wrap errors with fmt.Errorf(\"withdraw: %w\", err) to add context while keeping the cause. errors.Is walks the chain and compares with a sentinel such as ErrInsufficientFunds; errors.As finds the first error of the target type, such as *ValidationError, and lets me read its fields. A test should check both after one and after two levels of wrapping."
    },
    "w2-tue-1": {
      hook: "Defer arguments are evaluated immediately; deferred closures can change named results.",
      en: "defer schedules cleanup for when the function returns; deferred calls run in last-in-first-out order, but their arguments are evaluated when the defer statement executes. A deferred closure can read and change named results after the return statement has set them; with unnamed results it cannot change the returned value."
    },
    "w2-tue-2": {
      hook: "recover works only in a deferred call of the panicking goroutine.",
      en: "A panic unwinds the stack and runs deferred calls, and recover stops it only when it is called directly by a deferred function in the goroutine that is panicking. SafeDiv defers a function that recovers and turns the panic into an error by assigning to the named err result. A panic in another goroutine is not caught here and crashes the program unless that goroutine recovers it. For expected failures I return errors; panic is for programmer errors."
    },
    "w2-thu-1": {
      hook: "Map order is unspecified; reading nil is fine, writing nil panics.",
      en: "A Go map is a built-in hash table with a few rules worth knowing. Iteration order is not specified, so code must not depend on it. Reading a missing key returns the zero value; v, ok tells absence from a stored zero. A nil map can be read but not written. Map elements are not addressable, so m[k].f = 1 does not compile for struct values. Any concurrent access where at least one goroutine writes needs synchronization; the runtime may detect it and stop with a fatal error. Deleting entries does not shrink the table, but deleted values are no longer kept reachable."
    },
    "w2-sat-1": {
      hook: "For the zero-values row: var x T is ready — 0, \"\", false or nil; nil map writes panic, nil channels block.",
      en: "Every declared variable starts at its zero value: var n int is 0, var s string is \"\", var ok bool is false, and a pointer, slice, map, channel, func or interface declared without a value is nil; struct fields are zeroed too. A nil slice works with len, append and range. Reading a nil map returns the zero value, but m[k] = v panics. Sending to or receiving from a nil channel blocks forever. Map keys must be comparable, so slices, maps and functions cannot be keys."
    },
    "w2-sat-4": {
      hook: "Zero values are usable; Is compares, As extracts; pointer receiver to mutate or avoid copies; defer is LIFO.",
      en: "Zero values: 0 for int, \"\" for string, and nil for *T, []T, map[K]V, chan T and error. errors.Is checks whether the chain contains a specific value, such as a sentinel; errors.As finds the first error of a given type and lets me read its fields. I use a pointer receiver when the method changes the receiver, or when the struct is large or must not be copied, for example because it holds a sync.Mutex; then I keep all methods of the type on pointers. A nil *MyErr returned as error is not nil, because the interface stores the type *MyErr; it is nil only when both type and value are nil. Deferred calls run last in, first out when the function returns, and their arguments are evaluated when the defer statement runs."
    },

    "w3-mon-4": {
      hook: "Bits from the right; two's complement; variables wrap; &^ clears.",
      en: "An integer is a row of bits numbered from the right, and bit k is worth two to the power k. Negative numbers use two's complement: minus x is x with every bit flipped, plus one, so minus one has every bit set, and the byte 1011_0110 reads as 182 unsigned and minus 74 signed. Arithmetic on variables wraps around instead of panicking: a uint8 holding 200 plus 100 is 44. AND keeps common bits, OR merges them, XOR keeps differing bits, and Go's AND NOT clears the bits of the right operand."
    },
    "w3-tue-6": {
      hook: "Left shift multiplies; signed right shift copies the sign; shift then mask cuts a field.",
      en: "A left shift moves bits up and multiplies by two per step until bits fall off the top. A right shift divides by two and rounds down: an unsigned value gets zeros from the left, a signed one gets copies of the sign bit, so minus seven shifted right by one is minus four. A mask selects positions: OR sets a bit, AND NOT clears it, XOR toggles it, and AND tests it. To cut a field from a signed value I shift and then mask, because the shift alone drags the sign bits along."
    },
    "w3-sat-14": {
      hook: "&^ clears; signed >> rounds down; n&(n-1) == 0; shift then mask; constants are checked, variables wrap.",
      en: "a &^ b clears in a the bits set in b; it equals a & ^b, while a ^ b would also set the bits a did not have. Minus seven shifted right by one is minus four, because a signed right shift copies the sign bit and rounds down, while division truncates toward zero. A positive n is a power of two when n & (n-1) is zero. To cut bits four to seven, I shift right by four and mask with 0x0F; for a signed value the mask removes the copied sign bits. A variable wraps: 200 plus 100 in a uint8 is 44, but the constant 300 does not fit a uint8, so the compiler rejects it."
    },

    "w4-mon-1": {
      hook: "A slice is pointer, len, cap over a shared array.",
      en: "A slice is only a view onto an underlying array: a descriptor with a pointer, a length and a capacity. So s[1:3] copies no elements, and because re-slicing shares the array, a write through one slice is visible through the other. append writes in place when the resulting length fits in the capacity and otherwise allocates a new array and copies. s[a:b:c] limits capacity to c-a; s[a:b:b] leaves no spare capacity, so appending to it must copy into a new array and cannot overwrite s[b:]; copy or slices.Clone gives an independent slice."
    },
    "w4-mon-2": {
      hook: "Aliasing: limit cap or copy. Retention: only a copy frees the array.",
      en: "Both traps come from slices sharing one array. The first is aliasing: two appends to the same slice with spare capacity write into the same slot, so the second overwrites the first; limit the capacity with a[:len(a):len(a)] so append must allocate, or copy. The second is retention: a 16-byte slice keeps the whole 100 MiB array reachable, and only a copy, such as bytes.Clone or make plus copy, lets the array be collected."
    },
    "w4-tue-3": {
      hook: "len counts bytes; range decodes runes.",
      en: "Strings are bytes, not characters: len(\"héllo\") is 6, not 5, because a string is an immutable sequence of bytes, usually UTF-8, and é takes two of them. len(s) counts bytes and s[i] returns a byte, not a character. range over a string decodes runes and gives the byte offset of each. To count runes (code points) I use utf8.RuneCountInString, and I convert to []rune only when I really need to index by code point."
    },
    "w4-tue-4": {
      hook: "Removing in place changes the caller's array; copy first for independence.",
      en: "Removing in place changes the caller's data: append(s[:i], s[i+1:]...) shifts elements inside the shared array, so the caller's slice sees the change. slices.Delete also modifies the array and, since Go 1.22, zeroes the elements after the new length. If the caller's data must stay intact, I copy first with slices.Clone or build a new slice."
    },
    "w4-wed-1": {
      hook: "Set[T comparable] because map keys must be comparable.",
      en: "Generics let one type work for many element types: a generic Set[T comparable] is a map[T]struct{} with Add, Has and Len. The comparable constraint is required because only comparable types can be map keys. The empty struct value takes no space, so the map stores only keys."
    },
    "w4-wed-2": {
      hook: "Generics for same algorithm over types; interfaces for different behaviour.",
      en: "Generics and interfaces both let code work with many types, but differently. I use generics when the algorithm is the same for many types and the caller needs the concrete type back, as in Map, Filter or Reduce. I use an interface when behaviour differs per type and callers depend on methods, for example different storage backends. I don't add type parameters just to avoid writing a small function twice."
    },
    "w4-wed-5": {
      hook: "Push iterator: range passes the body as yield; false means stop.",
      en: "In Go an iterator is just a function, and since Go 1.23 a for-range loop can call it: the loop body is passed in as yield, and a break makes yield return false. Its standard type is iter.Seq[V]: a function that takes yield and calls it once for each value, where V is the type of the values, for example int. When yield returns false, because the body broke out or returned, the iterator must return at once, which runs its deferred cleanup; if it calls yield again, the runtime panics. Standard adapters cover the common cases: slices.Values, maps.Keys, and slices.Sorted, which collects and sorts, for example to print map keys in a stable order."
    },
    "w4-thu-1": {
      hook: "Module = versioned set of packages; internal/ limits importers.",
      en: "A module is the unit of versioning and a package the unit of compilation: go.mod declares the module path, such as module example.com/shop, and a package is one directory compiled together. Code under internal/ can be imported only by packages in the tree rooted at the parent of that internal directory. cmd/ for binaries and internal/ for private code is a common layout, not a language rule."
    },
    "w4-thu-2": {
      hook: "Named cases with t.Run; t.Helper fixes line numbers; t.Parallel only with isolated data.",
      en: "A table-driven test is the usual Go way to check many inputs with one test function: it lists named cases and runs each in t.Run, so a failure shows the case name and one case can be run with -run. t.Helper marks a helper so failures point to the caller's line. t.Parallel runs a test alongside others, so I use it only when cases don't share mutable data. CI runs go test -race."
    },
    "w4-sat-8": {
      hook: "Check yield, read the source lazily, keep per-run state inside.",
      en: "To write my own iterator adapter, such as Filter or Take, I return a function that takes yield, and three rules keep it correct. First, I check what yield returns and stop on false, so a break in the consumer never makes the runtime panic. Second, I read the source only as far as the consumer goes: Take returns right after the n-th value instead of asking for one more. Third, I keep the state of one run, such as a counter or the strings.Lines iterator, inside the returned function, so the same iterator can be ranged over again from the start."
    },
    "w4-sat-2": {
      hook: "Validate each line, report all errors, exit non-zero on failure.",
      en: "txsum is a small CLI that totals transactions from a CSV file: it reads the lines, validates every field and sums amounts per account and currency in minor units. Invalid lines are reported with their line numbers instead of stopping at the first one, and the program exits with a non-zero code if any line failed. Tests cover a valid line, a missing column, a non-numeric amount and an unknown currency."
    },

    "w5-mon-1": {
      hook: "Data race: unsynchronized access with a write. Race condition: timing-dependent logic.",
      en: "In Go, concurrent work runs in goroutines, which the Go runtime schedules onto a few OS threads. go f() starts one with a small growable stack, so a program can run many; a WaitGroup lets the caller wait for them. Running them together can cause two different bugs. A data race is unsynchronized access to the same memory from two goroutines, at least one writing; the race detector reports it when a run hits it. A race condition is a timing-dependent logic bug, possible without a data race: a check and an update in two separate critical sections."
    },
    "w5-tue-1": {
      hook: "nil blocks forever; a buffer only absorbs bursts; closed: send panics, receive drains, then zero, false.",
      en: "A channel behaves differently depending on its state: nil, open or closed. A goroutine that sends to or receives from a nil channel blocks forever. On an open unbuffered channel, a sender waits for a receiver; with a buffer, it waits only when the buffer is full. A buffer only absorbs bursts: if receivers are slower on average, it fills up anyway. Sending on a closed channel panics; receiving drains the buffered values, then returns the zero value with ok false. Closing a nil or closed channel panics, so the sending side closes it, once, after the last send."
    },
    "w5-tue-2": {
      hook: "Producer closes jobs; WaitGroup closes results; every blocking step watches ctx.",
      en: "A worker pool keeps concurrency bounded: N workers read jobs from one channel and write results to another. The producer closes jobs after the last send. A separate goroutine waits for all workers with a WaitGroup and then closes results, so the consumer's range loop ends. Workers and the producer select on ctx.Done at every send and receive, so cancelling ctx releases all of them; a consumer that stops early must cancel."
    },
    "w5-tue-3": {
      hook: "Each stage owns and closes its output; every send selects on ctx.Done.",
      en: "The pipeline has three stages, generator, square and sink, and stops through a context. Generator and square each own their output and close it when they return. Every send sits in a select with ctx.Done, so if the consumer stops early and cancels, all stages return and no goroutine stays blocked. A test cancels in the middle and checks that every stage has exited."
    },
    "w5-wed-1": {
      hook: "Random among ready cases; checking ctx first is not priority.",
      en: "In Go, select lets one goroutine wait on several channel operations at once. If several cases are ready, it picks one pseudo-randomly, so there is no priority between them. A default case makes the select non-blocking. Checking ctx.Err() before the select doesn't give cancellation priority either, because once inside, a ready data case can still win. The channel operands and send values are evaluated once, before a case is chosen."
    },
    "w5-wed-2": {
      hook: "One forwarder per input; close output after all forwarders finish.",
      en: "Fan-in merges several channels into one: one goroutine per input forwards its values to a shared output. A WaitGroup tracks the forwarders, and one more goroutine closes the output after all of them return. Each forwarder selects on ctx.Done, so cancellation stops everything, and with no inputs the output closes immediately. Fan-out is the other half: I run several copies of a stage only when it is slow and the order of its results does not matter, because merging loses the order."
    },
    "w5-thu-1": {
      hook: "Atomics protect one variable; invariants across fields need a mutex; Cond.Wait goes in a for loop.",
      en: "The sync packages cover shared memory, and the choice depends on how much state must stay consistent. An atomic makes one operation on one variable indivisible, such as atomic.AddInt64 on a counter, and one balance can also use a CompareAndSwap loop. But a transfer between two accounts touches two balances: with two separate atomic adds, another goroutine can see the money missing in between. That invariant needs a lock around the whole check and update. With Cond, a goroutine calls Wait in a for loop, because the condition may no longer hold when Wait returns."
    },
    "w5-mon-2": {
      hook: "Close outputs when done; a done channel or ctx stops every stage.",
      en: "A pipeline is a chain of stages connected by channels, such as gen → square → print. The first stage only sends, the last only receives, and each middle stage is a goroutine that receives from upstream, processes the value and sends it downstream. A stage closes its output when it has sent everything, so the next stage's range loop ends. If the consumer stops early, upstream stages would block forever on their sends, so every send sits in a select with done or ctx.Done; closing done or cancelling ctx frees them all."
    },
    "w5-thu-3": {
      hook: "One WaitGroup by pointer; no re-lock; recheck under Lock; copy, don't leak pointers.",
      en: "Most sync bugs come from a few traps, and each has a simple fix. Calling Done on a copy of a WaitGroup leaves the original counter unchanged, so Wait blocks; pass a pointer, or use wg.Go in Go 1.25+. A goroutine that locks a Mutex it already holds deadlocks, because Go mutexes are not reentrant. A check under RLock is stale after RUnlock, so check-then-insert must recheck under Lock. A pointer returned from a protected map lets callers change the value after unlock, so I copy the value while holding the lock."
    },
    "w5-sat-1": {
      hook: "For every goroutine: who starts it, who stops it, how it ends.",
      en: "Before I call concurrent code done, I check every goroutine's lifecycle. For each one I name its owner and its exit path. It returns when its input channel is closed, when ctx is cancelled, or when its single task is done, and someone waits for it with a WaitGroup or errgroup. If I can't name the exit path, the goroutine can leak. go test -race finds data races only in the paths the tests run; it does not find deadlocks or logic errors."
    },
    "w5-sat-4": {
      hook: "Channels transfer ownership; mutexes protect shared state.",
      en: "Channels and mutexes solve different problems, so I choose by who owns the data. I use a channel when work or data moves between goroutines and ownership passes with the value, as in a worker pool. I use a mutex when several goroutines read and update the same state in place, such as a cache or a counter. Either way the goal is clear ownership; I measure before claiming either is faster."
    },
    "w5-thu-2": {
      hook: "Same result three ways; choose by clarity and measured contention; never leak internal state.",
      en: "A counter and a cache both hold shared state, but the cache adds an aliasing trap. A counter built with a Mutex, with atomic.Int64 or with one owner goroutine gives the same result under -race. So I choose by clarity and measured contention, not by a general rule. A cache guarded by an RWMutex must not return its internal map or slices, because callers would then change shared data outside the lock; it returns copies instead."
    }
  },

  // ─────────────────────── «ЧТО ВЫВЕДЕТ КОД» ───────────────────────
  // Для недели 4. Фрагменты: для запуска нужны package main, import "fmt" и func main (у P5/P6 main уже есть).
  // output — вывод на Go 1.22+ с версией языка модуля ≥ 1.22; why/whyRU — объяснение EN/RU; version — где вывод зависит от версии.
  predict: [
    { id: "p1", code: "s := []int{1, 2, 3}\nt := s[:2]\nt = append(t, 99)\nfmt.Println(s)", output: "[1 2 99]", why: "t has capacity 3, so append writes into the shared backing array and overwrites s[2].", whyRU: "У t ёмкость 3, поэтому append пишет в общий массив и перезаписывает s[2]." },
    { id: "p2", code: "s := make([]int, 0, 1)\na := append(s, 1)\nb := append(s, 2)\nfmt.Println(a[0], b[0])", output: "2 2", why: "Both appends reuse the same array of capacity 1, so the second write overwrites the first.", whyRU: "Оба append используют один массив ёмкостью 1; вторая запись перезаписывает первую." },
    { id: "p3", code: "var m map[string]int\nfmt.Println(m[\"x\"], len(m))\nm[\"x\"] = 1", output: "0 0, then panic", why: "Reading a nil map returns the zero value, but writing to it panics: assignment to entry in nil map.", whyRU: "Чтение из nil map возвращает нулевое значение, а запись вызывает panic: assignment to entry in nil map." },
    { id: "p4", code: "for i := 0; i < 3; i++ {\n    defer fmt.Print(i)\n}", output: "210", why: "Deferred calls run in LIFO order, and their arguments are evaluated when defer executes.", whyRU: "Отложенные вызовы выполняются в обратном порядке, а их аргументы вычисляются в момент выполнения defer." },
    { id: "p5", code: "func f() (x int) {\n    defer func() { x++ }()\n    return 1\n}\n\nfunc main() {\n    fmt.Println(f())\n}", output: "2", why: "return 1 assigns to the named result x first, then the deferred function increments it.", whyRU: "return 1 сначала присваивает значение именованному результату x, затем отложенная функция его увеличивает." },
    { id: "p6", code: "type E struct{}\n\nfunc (*E) Error() string { return \"e\" }\n\nfunc g() error {\n    var p *E\n    return p\n}\n\nfunc main() {\n    fmt.Println(g() == nil)\n}", output: "false", why: "The interface holds the type *E with a nil value, so the interface itself isn't nil.", whyRU: "В интерфейсе лежит тип *E с нулевым указателем, поэтому сам интерфейс не равен nil." },
    { id: "p7", code: "type P struct{ v int }\nps := []P{{1}, {2}}\nfor _, p := range ps {\n    p.v = 10\n}\nfmt.Println(ps)", output: "[{1} {2}]", why: "The range variable is a copy of each element; to modify the slice, use the index.", whyRU: "Переменная range — копия элемента; чтобы изменить срез, нужно обращаться по индексу." },
    { id: "p8", code: "s := \"héllo\"\nfmt.Println(len(s), s[1], len([]rune(s)))", output: "6 195 5", why: "len counts bytes; the precomposed é (U+00E9) takes two bytes in UTF-8, s[1] is its first byte 0xC3 = 195; there are five runes.", whyRU: "len считает байты; é (готовый, предкомпонованный символ U+00E9) занимает в UTF-8 два байта, s[1] — первый из них, 0xC3 = 195; рун пять." },
    { id: "p9", code: "var fs []func()\nfor i := 0; i < 3; i++ {\n    fs = append(fs, func() { fmt.Print(i) })\n}\nfor _, f := range fs {\n    f()\n}", output: "012", why: "Since Go 1.22 each loop iteration has its own variable. With language version below 1.22 in go.mod (or -lang=go1.21) all closures share one variable and print 333.", whyRU: "С Go 1.22 у каждой итерации своя переменная. Если версия языка в go.mod ниже 1.22 (или сборка с -gcflags=-lang=go1.21), все замыкания разделяют одну переменную и печатают 333.", version: "Зависит от версии языка модуля, а не только от установленного toolchain" },
    { id: "p10", code: "a := [3]int{1, 2, 3}\nb := a\nb[0] = 100\nfmt.Println(a[0])", output: "1", why: "Arrays are values in Go, so assignment copies the whole array, unlike a slice.", whyRU: "Массивы в Go — значения: присваивание копирует весь массив, в отличие от среза." }
  ]
};
