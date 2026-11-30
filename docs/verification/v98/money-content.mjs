// v98: texts of four Money practice tasks — W1-4 sorting, W1-5 JSON, W2-4 batch with errors.Join, W3-4 overflow.
// Code of the tasks lives in fixtures/practice/{paysort,moneyjson,paybatch,overflow}; add-money.mjs inserts both.

// Plan tasks: [anchor task ID it goes after, task].
export const PLAN_TASKS = [
  ['w1-wed-3', { id: 'w1-thu-5', text: 'W1-4 Сортировка платежей (≈25 мин): Money.Cmp с ошибкой при разной валюте и sort.Interface — Len, Less, Swap; равные платежи остаются в исходном порядке. Проговор', links: ['p-paysort', 'p-money', 'c34'], talk: 'money-sort' }],
  ['w1-sat-1', { id: 'w1-sat-12', text: 'W1-5 Money в JSON (≈35 мин) — сразу после W1-3: MarshalJSON и UnmarshalJSON, ресивер каждого — по правилу method sets; пропавшее поле — не 0; одинаково в encoding/json и encoding/json/v2, отличия v2 — назвать. Проговор', links: ['p-moneyjson', 'c34', 'q28'], talk: 'money-json' }],
  ['w2-thu-1', { id: 'w2-thu-6', text: 'W2-4 Пакет платежей (≈25 мин): проверить все платежи и вернуть все проблемы одной ошибкой через errors.Join; errors.Is находит любую. Проговор', links: ['p-paybatch', 'c39'], talk: 'money-batch' }],
  ['w3-sat-10', { id: 'w3-sat-15', text: 'W3-4 Money.Add и Mul без переполнения (≈30 мин): ErrOverflow у границы int64 — проверка до операции, умножение через bits.Mul64; продолжение вариации Add недели 1. Проговор', links: ['p-overflow', 'p-money', 'g-go-bits-types', 'g-go-bits-mathbits'], talk: 'money-overflow' }]
];

export const ACCEPTANCE = {
  'w1-thu-5': 'Тесты W1-4 на сервере зелёные, включая стабильность на 60 платежах; без подсказки: почему Swap с ресивером-значением меняет срез вызывающего и почему Less сравнивает сначала валюты, а не возвращает ошибку.',
  'w1-sat-12': 'Тесты W1-5 на сервере зелёные в обоих API; до запуска сказано, что с MarshalJSON на указателе encoding/json напечатает {"Minor":…,"Currency":…}, а encoding/json/v2 — нет, и это объяснено правилом W1-3; «поля нет» отличено от «поле равно 0» через *int64; без подсказки названы три отличия v2.',
  'w2-thu-6': 'Тесты W2-4 на сервере зелёные: шесть проблем пакета — шесть ошибок в порядке пакета, errors.Is находит каждую, правильный пакет даёт ровно nil. По-английски одной фразой: зачем все ошибки сразу, а не первая.',
  'w3-sat-15': 'Тесты W3-4 на сервере зелёные, включая 2^62 × 4 и ровно math.MinInt64; до запуска названо, что дадут эти операции над int64 без проверки: 0 и math.MinInt64. По-английски одной фразой: почему проверка по знаку результата не годится.'
};

// Talk keys are new on purpose: talk results are stored by key in go_prep_talk_v1, and the keys w1-5, w2-4 and
// w3-4 were used by tasks of older versions — reusing them could bring back old results.
export const TALKS = {
  'money-sort': {
    title: 'W1-4. Sorting payments',
    clarify: 'Can a batch mix currencies? Must equal payments keep their input order?',
    approach: 'Cmp checks the currencies first and returns an error that wraps ErrCurrencyMismatch for different ones, then compares minor units. ByAmount implements sort.Interface: Less orders by currency code and then by amount, because Less cannot report an error. Sort calls sort.Stable, so equal payments keep their order.',
    complexity: 'sort.Stable makes O(n log n) calls to Less and O(n log² n) calls to Swap; it works in place, with no extra buffer, only an O(log n) recursion stack.',
    edge: 'An empty batch and a single payment; negative amounts; equal amounts in different currencies; Cmp of EUR and USD returns 0 together with an error.',
    followUp: 'How would you write it once you know generics? — slices.SortStableFunc with a function that compares the currency and then the amount with cmp.Compare; no named slice type is needed.'
  },
  'money-json': {
    title: 'W1-5. Money as JSON',
    clarify: 'Is the amount an integer of minor units or a decimal string? Is a missing amount an error or zero?',
    approach: 'MarshalJSON has a value receiver, so it is in the method set of both Money and *Money and works for values that are not addressable. UnmarshalJSON has a pointer receiver because it changes the caller. I decode into a helper struct with a *int64 field to tell a missing amount from zero, validate, and assign to the receiver only at the end. The same methods serve both encoding/json and encoding/json/v2.',
    complexity: 'O(size of the JSON) time and memory.',
    edge: 'An explicit zero is valid; a missing amount, a fraction, an amount in quotes, a lower-case currency and null are errors; after an error the value is unchanged. In v2 a repeated name and invalid UTF-8 fail before my method runs, and my error arrives wrapped in a SemanticError.',
    followUp: 'Why does json.Marshal skip a pointer-receiver MarshalJSON for a Money passed by value? — The value inside the interface is not addressable, and the method set of Money does not include pointer methods, so encoding/json does not call it. The newer encoding/json/v2 calls such a method anyway; encoding/json keeps the old rule for compatibility.'
  },
  'money-batch': {
    title: 'W2-4. Payment batch',
    clarify: 'Should validation stop at the first problem or report all of them? How do I name a payment without an ID?',
    approach: 'I check every payment and collect one error per problem; each wraps its sentinel with %w and names the payment. errors.Join combines them, errors.Is still finds any sentinel in the tree, and a valid batch returns nil, because Join of nothing is nil.',
    complexity: 'O(n) time; O(n) memory for the seen IDs and the errors.',
    edge: 'An empty batch; a duplicate ID; a payment without an ID, named by its zero-based index; one payment with several problems.',
    followUp: 'How does a caller list the problems? — The joined error has Unwrap() []error, which gives the list; errors.As finds only the first match, so to read, say, a payment index from an error type, call errors.As on each element.'
  },
  'money-overflow': {
    title: 'W3-4. Add and Mul without overflow',
    clarify: 'Is math.MinInt64 a valid amount? Should mixed currencies be an overflow or a different error?',
    approach: 'I check before the operation, because signed integer overflow in Go silently wraps around. For Add I compare a with MaxInt64 minus b, or with minus MaxInt64 minus b, depending on the sign of b. For Mul I multiply the magnitudes with bits.Mul64 and reject a non-zero high word or a low word above MaxInt64, then apply the sign.',
    complexity: 'O(1).',
    edge: 'MaxInt64 plus one; minus MaxInt64 minus one, which is exactly MinInt64; 2 to the 62 times 4, which wraps to zero; zero times MinInt64, which is fine.',
    followUp: 'How would you check Mul without math/bits? — Multiply and divide back: if a is not zero and the product divided by a is not k, it overflowed. MinInt64 needs its own check: minus one times MinInt64 wraps to MinInt64 itself.'
  }
};

// Practice tasks: [ID of the entry they go before, entries].
export const PRACTICE = [
  ['p-validation', [
    {
      id: 'p-paysort', code: 'W1-4', week: 1,
      title: 'Сортировка платежей: Cmp и sort.Interface', titleEN: 'Sorting payments with sort.Interface',
      goalRU: 'Сравнивать суммы так, чтобы разные валюты давали ошибку, а не ответ, и сортировать платежи через sort.Interface: сначала валюта, потом сумма, равные — в исходном порядке.',
      contractRU: [
        'Money{Minor int64, Currency string}, как в W1-1; Payment{ID string, Amount Money}.',
        'Cmp(o) возвращает −1, 0 или +1, как strings.Compare: 1.00 EUR против 2.50 EUR — −1, −0.05 EUR против 0.00 EUR — −1.',
        'Разные валюты не сравниваются: 0 и ошибка, которая оборачивает ErrCurrencyMismatch через %w и называет обе валюты.',
        'ByAmount []Payment реализует sort.Interface — Len, Less, Swap: сначала код валюты по алфавиту, потом сумма по возрастанию.',
        'Sort(ps) сортирует ps на месте; платежи с одной валютой и суммой остаются в исходном порядке.'
      ],
      contractEN: [
        'Money{Minor int64, Currency string}, as in W1-1; Payment{ID string, Amount Money}.',
        'Cmp(o) returns −1, 0 or +1, like strings.Compare: 1.00 EUR against 2.50 EUR is −1, −0.05 EUR against 0.00 EUR is −1.',
        'Different currencies are not comparable: 0 and an error that wraps ErrCurrencyMismatch with %w and names both currencies.',
        'ByAmount []Payment implements sort.Interface — Len, Less, Swap: currency code alphabetically first, then the amount ascending.',
        'Sort(ps) sorts ps in place; payments with the same currency and amount keep their input order.'
      ],
      links: ['c34', 'c39'],
      hints: [
        'Cmp: сначала сравни валюты, потом суммы; switch без выражения читается лучше цепочки if.',
        'Less не может вернуть ошибку, поэтому валюты он сравнивает как строки: "BHD" < "EUR" < "USD"; суммы — только при равной валюте.',
        'sort.Sort не обещает сохранить порядок равных элементов — для этого есть sort.Stable.'
      ],
      talkEN: 'Cmp returns minus one, zero or one, like strings.Compare, but amounts in different currencies are not comparable, so it returns an error that wraps ErrCurrencyMismatch instead of a misleading answer. ByAmount is a named slice type that implements sort.Interface: Len, Less and Swap. Less orders by currency code and then by amount, because Less cannot return an error. Value receivers are enough: a copy of a slice shares the backing array, so Swap changes the caller\'s elements. I sort with sort.Stable, because equal payments must keep their input order.',
      pitfalls: [
        'Cmp сравнивает суммы в разных валютах → 1.00 EUR «меньше» 101 JPY (100 < 101 минорных единиц), хотя евро дороже в разы, — ответ ничего не значит.',
        'Less с <= вместо < → нарушен контракт sort.Interface: равные элементы «меньше» друг друга.',
        'sort.Sort вместо sort.Stable → на 60 платежах равные суммы меняются местами.',
        'Less только по сумме → валюты перемешаны.'
      ],
      followUps: [
        'После недели 4: то же через slices.SortStableFunc и cmp.Compare — что короче и что проверяет компилятор?',
        'Как упорядочить платежи в разных валютах по сумме: нужен курс — где ему место?',
        'Почему у ByAmount методы на значении, а у Account из W1-2 — на указателе?'
      ],
      fixture: 'docs/verification/fixtures/practice/paysort',
      names: { starter: 'paysort.go', tests: 'paysort_test.go', solution: 'paysort.go' }
    },
    {
      id: 'p-moneyjson', code: 'W1-5', week: 1,
      title: 'Money в JSON: MarshalJSON и UnmarshalJSON', titleEN: 'Money as JSON',
      goalRU: 'Научить Money писать и читать JSON вида {"minor":1250,"currency":"EUR"} через интерфейсы json.Marshaler и json.Unmarshaler, выбрать ресивер каждого метода по правилу W1-3 и добиться одинакового поведения в обоих JSON-API Go 1.27 — encoding/json и encoding/json/v2.',
      contractRU: [
        'MarshalJSON пишет {"minor":1250,"currency":"EUR"} — и для Money, и для *Money, и для поля структуры, переданной по значению.',
        'UnmarshalJSON читает ту же форму, порядок полей любой; для []Money работает поэлементно.',
        'Пропавшее поле minor — ошибка, а явный 0 — нормальная сумма; minor строкой или дробью — ошибка.',
        'currency — ровно три заглавные латинские буквы, иначе ошибка.',
        'Любая ошибка, которую возвращает UnmarshalJSON, оборачивает ErrBadMoney через %w, и после неё значение не меняется; null — тоже ошибка. Синтаксически битый JSON json.Unmarshal отклоняет раньше, до вызова метода, — *json.SyntaxError.',
        'Нужен Go 1.27: тесты гоняют каждый случай и через encoding/json, и через encoding/json/v2 — Money должна вести себя одинаково. Методы пишешь на encoding/json, v2 находит и вызывает их сам. JSON подробно — в неделе 7; здесь хватит json.Marshal, json.Unmarshal и тегов полей json:"minor".',
        'Важно — чем v2 отличается от encoding/json: повтор имени в объекте — v1 берёт последнее значение, v2 отказывает ещё до вызова метода; неверный UTF-8 — v1 заменяет на U+FFFD, v2 отказывает; nil-срез — v1 пишет null, v2 — []; имена полей v2 по умолчанию сравнивает с учётом регистра; ошибку метода v2 оборачивает в *json.SemanticError; MarshalJSON на указателе v2 вызывает всегда, а encoding/json — только у адресуемого значения. Первые два и nil-срез показывает отдельный тест TestV2IsStricter.'
      ],
      contractEN: [
        'MarshalJSON writes {"minor":1250,"currency":"EUR"} — for Money, for *Money and for a field of a struct passed by value.',
        'UnmarshalJSON reads the same shape in any field order; for []Money it works element by element.',
        'A missing minor field is an error, while an explicit 0 is a valid amount; minor as a string or a fraction is an error.',
        'currency is exactly three capital Latin letters, otherwise an error.',
        'Every error UnmarshalJSON returns wraps ErrBadMoney with %w, and after it the value is unchanged; null is an error too. Syntactically broken JSON is rejected by json.Unmarshal earlier, before the method is called — *json.SyntaxError.',
        'Go 1.27 is required: the tests run every case through both encoding/json and encoding/json/v2, and Money must behave the same. You write the methods with encoding/json; v2 finds and calls them itself. JSON in depth comes in week 7; json.Marshal, json.Unmarshal and field tags like json:"minor" are enough here.',
        'Important — how v2 differs from encoding/json: a repeated name in an object — v1 takes the last value, v2 rejects it before the method is called; invalid UTF-8 — v1 replaces it with U+FFFD, v2 rejects it; a nil slice — v1 writes null, v2 writes []; v2 matches field names case-sensitively by default; v2 wraps the method\'s error in *json.SemanticError; v2 always calls a pointer-receiver MarshalJSON, while encoding/json calls it only for an addressable value. A separate test, TestV2IsStricter, shows the first two and the nil slice.'
      ],
      links: ['c34', 'q28', 'c33'],
      hints: [
        'Вспомогательная структура с тегами json:"minor" и json:"currency" — пусть её кодирует и разбирает сам encoding/json.',
        'Как отличить «поля нет» от «поле равно 0»? Поле-указатель *int64: если minor не пришло, указатель остаётся nil.',
        'Ресивер: json.Marshal(Money{…}) получает значение, которое нельзя адресовать, — метод на указателе encoding/json не вызовет (новый encoding/json/v2 вызывает его всегда, но мы пишем на encoding/json). UnmarshalJSON должен изменить значение вызывающего — ему нужен указатель.',
        'Разбирай во вспомогательную переменную и присваивай *m только после всех проверок.',
        'Ошибку сравнивай через errors.Is, а не ==: encoding/json/v2 оборачивает ошибку метода в *json.SemanticError.'
      ],
      talkEN: 'MarshalJSON gets a value receiver: then it is in the method set of both Money and *Money, so json.Marshal uses it even for a Money passed by value or kept in a field of a struct passed by value, which is not addressable. UnmarshalJSON gets a pointer receiver, because it must change the caller\'s value; with a value receiver it would fill a copy. I decode into a helper struct whose minor field is a pointer, so a missing field stays nil and differs from an explicit zero. I check the currency and assign to the receiver only after every check, so a failed decode leaves the value unchanged, and the error wraps ErrBadMoney. The tests run through both encoding/json and encoding/json/v2. The new API is stricter about the JSON text: it rejects repeated names and invalid UTF-8 before my method runs, and it wraps my error, so callers check it with errors.Is. It also calls a pointer-receiver MarshalJSON even for values that are not addressable, so a receiver mistake only shows up in encoding/json, and I choose the receivers for that one.',
      pitfalls: [
        'MarshalJSON на указателе → json.Marshal(Money{…}) и поле структуры, переданной по значению, печатаются как {"Minor":1250,"Currency":"EUR"} — метод не вызван.',
        'UnmarshalJSON на значении → заполняется копия, у вызывающего — прежняя Money, и ошибки нет.',
        'Minor int64 вместо *int64 → пропавшее поле молча превращается в 0.',
        'Запись в поля *m по ходу разбора (например, w.Minor = &m.Minor) → после ошибки значение уже наполовину изменено.',
        'json.Unmarshal(b, m) внутри UnmarshalJSON → метод вызывает сам себя: бесконечная рекурсия и stack overflow; поэтому — вспомогательный тип без методов.',
        'Сравнение err == ErrBadMoney → в encoding/json/v2 ошибка обёрнута в *json.SemanticError, и сравнение ложно.',
        'Проверка только в encoding/json/v2 → MarshalJSON на указателе там работает, и ошибка ресивера проявится у клиентов на encoding/json.'
      ],
      followUps: [
        'Сервис переходит с encoding/json на v2: что изменится для клиентов — nil-срезы, регистр имён, повторы, неверный UTF-8 — и как выкатить это без сюрпризов?',
        'Многие платёжные API пишут сумму строкой «12.50» — что для этого понадобится из недели 3 (ParseMoney)?',
        'Проверять валюту по справочнику ISO 4217 или по форме — что выбрать и где хранить справочник?',
        'Какие ещё интерфейсы стандартной библиотеки Money стоит реализовать: fmt.Stringer уже есть, а encoding.TextMarshaler?'
      ],
      fixture: 'docs/verification/fixtures/practice/moneyjson',
      names: { starter: 'moneyjson.go', tests: 'moneyjson_test.go', solution: 'moneyjson.go' }
    }
  ]],
  ['p-perm', [
    {
      id: 'p-paybatch', code: 'W2-4', week: 2,
      title: 'Пакет платежей: все ошибки сразу через errors.Join', titleEN: 'A payment batch with errors.Join',
      goalRU: 'Проверить пакет платежей целиком и вернуть все проблемы одной ошибкой: каждую — с контекстом через %w, вместе — через errors.Join, чтобы вызывающий нашёл любую через errors.Is.',
      contractRU: [
        'Validate(batch, currency) проверяет каждый платёж: пустой или повторный ID, сумма 0 или меньше, другая валюта.',
        'Одна ошибка на проблему, в порядке пакета, внутри платежа — в порядке проверок; текст начинается с «payment <ID>: », платёж без ID называется по индексу в пакете с нуля: пятый платёж — «payment #4: ».',
        'Все ошибки — одной через errors.Join; у неё есть метод Unwrap() []error, тест по нему считает проблемы.',
        'Каждая оборачивает свой sentinel через %w — ErrEmptyID, ErrDuplicateID, ErrNonPositive, ErrCurrencyMismatch, и errors.Is находит любую.',
        'Пакет без проблем, в том числе пустой, — ровно nil.'
      ],
      contractEN: [
        'Validate(batch, currency) checks every payment: an empty or repeated ID, an amount of 0 or less, another currency.',
        'One error per problem, in batch order, and within a payment in the order of the checks; each starts with "payment <ID>: ", and a payment without an ID is named by its zero-based index in the batch: the fifth payment is "payment #4: ".',
        'All errors become one with errors.Join; it has the method Unwrap() []error, and the test counts the problems with it.',
        'Each wraps its sentinel with %w — ErrEmptyID, ErrDuplicateID, ErrNonPositive, ErrCurrencyMismatch — so errors.Is finds any of them.',
        'A batch without problems, including an empty one, gives exactly nil.'
      ],
      links: ['c39', 'c33'],
      hints: [
        'Собирай ошибки в []error и в конце верни errors.Join(errs...): для пустого среза он сам вернёт nil.',
        'Повторы ID — через map[string]bool: первая встреча — не ошибка, вторая — ошибка.',
        'Не возвращай свой тип ошибки nil-указателем через error: интерфейс с nil-указателем внутри — не nil (typed nil, неделя 1).'
      ],
      talkEN: 'Validate checks the whole batch and reports every problem, because a client fixing a file wants all errors at once, not one per attempt. Each problem is its own error that wraps a sentinel with %w and names the payment, and errors.Join puts them together. errors.Is walks the joined errors, so the caller can still ask whether there is a currency mismatch anywhere, and Unwrap, which returns a slice of errors, gives the list. A valid batch returns a plain nil: errors.Join of an empty list is nil, so there is no typed-nil trap.',
      pitfalls: [
        'Возврат на первой ошибке → клиент правит файл пять раз вместо одного.',
        '%v вместо %w → текст есть, а errors.Is уже ничего не находит.',
        'Склейка текстов через strings.Join → одна ошибка без цепочки, sentinels потеряны.',
        'Свой тип ошибки, возвращённый nil-указателем, → у вызывающего err != nil на правильном пакете.'
      ],
      followUps: [
        'Как вернуть ещё и индекс платежа так, чтобы вызывающий достал его через errors.As?',
        'Когда fail-fast всё-таки правильнее, чем «все ошибки сразу»?',
        'Что изменится, если проверок станет двадцать: таблица правил вместо цепочки if?'
      ],
      fixture: 'docs/verification/fixtures/practice/paybatch',
      names: { starter: 'paybatch.go', tests: 'paybatch_test.go', solution: 'paybatch.go' }
    }
  ]],
  ['p-removeslice', [
    {
      id: 'p-overflow', code: 'W3-4', week: 3,
      title: 'Money.Add и Mul без переполнения', titleEN: 'Money.Add and Mul without overflow',
      goalRU: 'Складывать и умножать суммы в int64 так, чтобы переполнение давало ошибку ErrOverflow, а не тихо перевёрнутое число: проверка — до операции, умножение — через полный 128-битный результат.',
      contractRU: [
        'Money{Minor int64, Currency string}, как в W1-1; допустимые суммы — от −math.MaxInt64 до math.MaxInt64: у math.MinInt64 нет положительной пары, поэтому результат, равный ему, — тоже переполнение. Операнды считаются допустимыми и не проверяются.',
        'Add(o) складывает суммы одной валюты; разные валюты — нулевая Money и ошибка с ErrCurrencyMismatch, а не ErrOverflow.',
        'Результат вне диапазона — нулевая Money и ошибка, которая оборачивает ErrOverflow через %w и называет операнды.',
        'Mul(k) умножает на целое k; знак — по правилам умножения, 0 на что угодно — 0.',
        'Проверка по знаку результата не годится: 2^62 × 4 после переполнения даёт 0, а 5 × (2^62 + 1) — положительное число.'
      ],
      contractEN: [
        'Money{Minor int64, Currency string}, as in W1-1; valid amounts run from −math.MaxInt64 to math.MaxInt64: math.MinInt64 has no positive counterpart, so a result equal to it is an overflow too. The operands are assumed valid and are not checked.',
        'Add(o) adds amounts of one currency; different currencies give the zero Money and an error with ErrCurrencyMismatch, not ErrOverflow.',
        'A result out of range gives the zero Money and an error that wraps ErrOverflow with %w and names the operands.',
        'Mul(k) multiplies by an integer k; the sign follows the rules of multiplication, and 0 times anything is 0.',
        'Checking the sign of the result is not enough: after overflow 2^62 × 4 is 0, and 5 × (2^62 + 1) is positive.'
      ],
      links: ['q56', 'q57', 'c39'],
      hints: [
        'Сложение проверь до операции: при b > 0 переполнение, если a > MaxInt64 − b; при b < 0 — если a < −MaxInt64 − b. Эти выражения сами не переполняются.',
        'Умножение: перемножь модули через bits.Mul64 — старшее слово hi ≠ 0 или младшее lo > MaxInt64 означает переполнение; знак поставь потом.',
        'Модуль math.MinInt64 как uint64 — это 1<<63: uint64(-x) даёт его верно, хотя −x в int64 переполняется.'
      ],
      talkEN: 'Signed overflow in Go is not an error: the result silently wraps around, so I check before the operation. For Add, with b positive the sum overflows when a is greater than MaxInt64 minus b, and with b negative when a is less than minus MaxInt64 minus b; neither expression can overflow itself. For Mul I multiply the magnitudes with bits.Mul64, which returns the full 128-bit product: a non-zero high word or a low word above MaxInt64 is an overflow. Checking the sign of the result is not enough, because a wrapped product can be zero or positive. I keep amounts symmetric and treat MinInt64 as out of range, as in W1-1.',
      pitfalls: [
        'Проверка после операции по знаку → 2^62 × 4 = 0 и 5 × (2^62 + 1) > 0 проходят как верные.',
        'Проверка r/a == k → не видит math.MinInt64: −2^62 × 2 даёт ровно его.',
        'Граница math.MinInt64 вместо −math.MaxInt64 → результат, который нельзя напечатать (W1-1) и у которого нет модуля в int64.',
        'Ошибка без %w → errors.Is(err, ErrOverflow) ложно.'
      ],
      followUps: [
        'Как проверить умножение без math/bits — делением, и где там ловушка с −1 и math.MinInt64?',
        'Почему бы не хранить все деньги в math/big — сколько это стоит?',
        'Как сделать Allocate из W3-3 с весами 70/30 без переполнения — bits.Mul64 и bits.Div64.'
      ],
      fixture: 'docs/verification/fixtures/practice/overflow',
      names: { starter: 'overflow.go', tests: 'overflow_test.go', solution: 'overflow.go' }
    }
  ]]
];

// Plan tasks that now also use a practice task: practice ID → plan task IDs to add to its planTasks.
export const PLAN_TASKS_ADD = { 'p-money': ['w1-thu-5', 'w3-sat-15'] };

// New guide links for W3-4.
export const GUIDE_LINKS_ADD = [
  ['g-go-bits-types', 'go-bits', 'types', 'Биты в Go: типы, переполнение и отрицательные числа'],
  ['g-go-bits-mathbits', 'go-bits', 'mathbits', 'Биты в Go: пакет math/bits']
];

// «Готово, когда» of weeks 1–3 now name the new tasks.
export const WEEK_DONE = [
  ['W1-1 и W1-2 лежат в go-prep, и go test -race ./week1/... проходит;', 'W1-1, W1-2, W1-4 и W1-5 лежат в go-prep, и go test -race ./week1/... проходит;'],
  ['W2-1…W2-3 лежат в go-prep, и go test -race ./week2/... проходит;', 'W2-1…W2-4 лежат в go-prep, и go test -race ./week2/... проходит;'],
  ['W3-1…W3-3 решены на сервере;', 'W3-1…W3-4 решены на сервере;']
];
