// v102: texts of two new practice tasks — W8-3 «Сверка ledger» and W9-3 «Потребитель с DLQ».
// Code of the tasks lives in fixtures/practice/{reconcile,dlq}; the insertion script takes both from here.

// Plan tasks: [ID of the plan task they go BEFORE, task]. Both open their Saturday: W8-3 before LC 435,
// W9-3 before kata К3.2 (W9-2).
export const PLAN_TASKS_BEFORE = [
  ['w8-sat-3', { id: 'w8-sat-7', text: 'W8-3 Сверка ledger (≈45 мин): Snapshot — балансы и проводки одного момента под одной блокировкой, глубокая копия; Reconcile находит счёт, чей баланс не равен сумме проводок, и перевод, чьи проводки не дают 0, — и ничего не чинит. Проговор', links: ['p-reconcile', 'p-transfers', 'c50', 'q41'], talk: 'reconcile' }],
  ['w9-sat-7', { id: 'w9-sat-9', text: 'W9-3 Потребитель с DLQ (≈45 мин): временная ошибка — повтор с паузой, постоянная — сразу в DLQ, ключ паркуется, offset — только после исхода, отказ DLQ — без коммита. Вариация (≈10 мин, в своём go-prep, без проверки на сервере): та же логика у relay W9-1 — у события attempts, после N неудачных Publish — dead, порядок по ключу сохраняется. Проговор', links: ['p-dlq', 'p-outbox', 'c53', 'q43'], talk: 'dlq' }]
];

// Strings, as in v98: the insertion script wraps each into { accept }.
export const ACCEPTANCE = {
  'w8-sat-7': 'Тесты W8-3 на сервере зелёные, включая параллельный под -race; без подсказки: почему Snapshot берёт балансы и проводки под одной блокировкой и какое расхождение покажет сверка, если взять их по очереди. По-английски одной фразой: почему расхождение исправляют корректирующей проводкой, а не перезаписью баланса.',
  'w9-sat-9': 'Тесты W9-3 на сервере зелёные: ретраи, ядовитое сообщение, парковка ключа, отказ DLQ без коммита; до запуска сказано, почему K#2 уходит в DLQ, хотя сам по себе обработался бы; вариация у relay — в своём go-prep: после N попыток событие dead, порядок по ключу сохранён. По-английски одной фразой: почему offset фиксируют после исхода, а не при чтении.'
};

// Talk keys are new: never used by earlier versions, so go_prep_talk_v1 holds no old results for them.
export const TALKS = {
  reconcile: {
    title: 'W8-3. Ledger reconciliation',
    clarify: 'Does reconciliation run on the live ledger or on a copy? Should it fix what it finds or only report it?',
    approach: 'Snapshot copies the balances and the entries under one lock, so they are of one moment, and the copy shares no memory with the ledger. Reconcile makes one pass over the entries and sums them per account and per transfer. An account whose stored balance differs from its sum is a mismatch with both numbers; an account with entries but no balance row has a stored zero; a transfer whose lines do not add up to zero is unbalanced. The report is sorted, and nothing is fixed.',
    complexity: 'Snapshot is O(A + E) under the lock; Reconcile is O(E + A log A + T log T) for E entries, A accounts and T transfers, with O(A + T) extra memory.',
    edge: 'An empty ledger; an account that appears only in the entries; a transfer with a single line; a drift of plus five and minus three; reconciliation while transfers keep running.',
    followUp: 'How do you get the same snapshot from PostgreSQL? — Run both queries in one REPEATABLE READ transaction, which sees one snapshot for all its statements; under READ COMMITTED each statement takes its own snapshot, which is the two-locks bug again.'
  },
  dlq: {
    title: 'W9-3. A consumer with a DLQ',
    clarify: 'Which errors are worth a retry? Does order matter per key or across the whole topic? What happens if the DLQ itself is down?',
    approach: 'Messages are processed one at a time in partition order. A temporary error is retried after Backoff, with a Sleep that listens to ctx; an error that wraps ErrPermanent goes straight to the DLQ. After a message goes to the DLQ, its key is parked: later messages of that key follow it to the DLQ instead of overtaking it, while other keys keep going. The offset is committed only after the outcome, and a DLQ failure stops Run without a commit.',
    complexity: 'O(1) work per attempt besides the handler; the worst delay of one message is the sum of MaxAttempts − 1 pauses; memory is O(parked keys).',
    edge: 'MaxAttempts of zero; a permanent error wrapped with %w; cancellation during a pause; a DLQ that refuses; a parked key followed by another key.',
    followUp: 'Why not skip the poison message and move on? — Then a later event of the same key, say a refund, is applied before the payment it refers to. Parking keeps the order per key, and the key is replayed from the DLQ after the fix.'
  }
};

// Practice tasks: [ID of the entry they go before, entries]. Codes and weeks are already the v102 ones.
export const PRACTICE = [
  ['p-outbox', [
    {
      id: 'p-reconcile', code: 'W8-3', week: 8,
      title: 'Сверка ledger: снимок одного момента и отчёт о расхождениях', titleEN: 'Ledger reconciliation: a consistent snapshot and a report',
      goalRU: 'Найти расхождения между хранимыми балансами и проводками двойной записи по снимку одного момента и ничего не исправить: сверка только сообщает, а исправляет человек или корректирующая проводка.',
      contractRU: [
        'Entry{TransferID, Account string; Amount int64} — одна проводка. Transfer дан в заготовке: пишет −amount на счёт списания и +amount на счёт зачисления и меняет хранимые балансы под одной блокировкой.',
        'Snapshot() — балансы и проводки одного момента: копия под одной блокировкой, глубокая — изменение map или среза снимка не меняет журнал.',
        'Reconcile(s) находит счёт, у которого хранимый баланс не равен сумме его проводок, — Mismatch с обоими числами; счёт с проводками, но без строки баланса, — расхождение со Stored = 0.',
        'Перевод, чьи проводки в сумме не дают 0, — его ID в Unbalanced.',
        'Сверка только сообщает: не меняет ни снимок, ни журнал. Mismatches — по возрастанию счёта, Unbalanced — по возрастанию ID; чистый журнал — отчёт без элементов.',
        'Тест гоняет переводы в 8 горутинах и сверку параллельно под -race: ни одного ложного расхождения.'
      ],
      contractEN: [
        'Entry{TransferID, Account string; Amount int64} is one line. Transfer is given in the starter: it writes −amount to the debited account and +amount to the credited one and updates the stored balances under one lock.',
        'Snapshot() returns balances and entries of one moment: a copy made under one lock, and a deep one — changing the snapshot\'s map or slice does not change the ledger.',
        'Reconcile(s) finds an account whose stored balance differs from the sum of its entries — a Mismatch with both numbers; an account with entries but no balance row is a mismatch with Stored = 0.',
        'A transfer whose entries do not add up to 0 — its ID goes to Unbalanced.',
        'Reconciliation only reports: it changes neither the snapshot nor the ledger. Mismatches are sorted by account, Unbalanced by ID; a clean ledger gives a report without items.',
        'The test runs transfers in 8 goroutines and reconciliation alongside them under -race: not a single false mismatch.'
      ],
      links: ['c50', 'c49', 'q41'],
      refs: [
        { t: 'PostgreSQL: Transaction Isolation', u: 'https://www.postgresql.org/docs/current/transaction-iso.html' },
        { t: 'maps: Clone', u: 'https://pkg.go.dev/maps#Clone' }
      ],
      hints: [
        'Snapshot: одна пара Lock/Unlock на обе копии. maps.Clone и slices.Clone дают копии, которые не делят память с журналом; в Entry нет указателей, поэтому копии элементов достаточно.',
        'Reconcile: один проход по проводкам и две map — сумма по счёту и сумма по переводу.',
        'Счета для сравнения — объединение ключей обеих map: иначе счёт без строки баланса потеряется. Отсутствующий ключ map даёт 0 — это и есть Stored = 0.',
        'Порядок обхода map не определён: собери ключи и отсортируй — slices.Sorted(maps.Keys(m)).',
        'Отчёт собирай через append в nil-срезы: make с длиной вместо ёмкости даёт пустые элементы в начале.'
      ],
      talkEN: 'Reconciliation compares two records of the same money: the stored balances and the double-entry lines. It works on a snapshot that copies both under one lock, so no transfer falls between them; two separate reads would show a transfer in the entries but not in the balances and report a mismatch that does not exist. The copy is deep, so nobody changes the ledger through it. One pass over the entries sums them per account and per transfer: an account whose stored balance differs from its sum is a mismatch, and a transfer whose lines do not add up to zero is unbalanced. An account with lines but no balance row counts as stored zero. The report is sorted, and reconciliation never fixes anything: a mismatch is corrected by a person or a correcting entry, not by a silent overwrite. In PostgreSQL the same rule means one REPEATABLE READ transaction, not two queries under READ COMMITTED.',
      invariantsRU: [
        'Балансы и проводки копируются под одним `l.mu` — одна пара `Lock`/`Unlock`.',
        'Снимок не делит память с журналом: `maps.Clone` и `slices.Clone`.',
        '`Reconcile` только сообщает: счета — объединение ключей, отчёт отсортирован, чистый журнал — без элементов.'
      ],
      pitfalls: [
        'Балансы и проводки под двумя отдельными Lock → перевод проскакивает между ними, и сверка сообщает расхождение, которого нет.',
        'Копия проводок после Unlock → гонка с append в Transfer; -race её видит.',
        'Snapshot отдаёт внутренние map или срез → вызывающий меняет журнал через снимок.',
        'Счета только из балансов → счёт с проводками без строки баланса не попадает в отчёт.',
        'Reconcile «чинит» баланс → расхождение исчезает вместе с уликой.',
        'Проверка только stored > sum → лишние деньги на балансе видны, недостача — нет.'
      ],
      followUps: [
        'Журнал в PostgreSQL: как получить согласованный снимок — одна транзакция REPEATABLE READ против двух запросов в READ COMMITTED (c49)?',
        'Миллионы проводок: сверять всё каждый раз или считать обороты за день и сверять только счета, которые менялись?',
        'Расхождение найдено — почему его исправляют корректирующей проводкой, а не UPDATE баланса?',
        'Snapshot держит блокировку, пока копирует: чем это мешает переводам на большом журнале и что с этим делать?'
      ],
      fixture: 'docs/verification/fixtures/practice/reconcile',
      names: { starter: 'reconcile.go', tests: 'reconcile_test.go', solution: 'reconcile.go' }
    }
  ]],
  ['p-tee', [
    {
      id: 'p-dlq', code: 'W9-3', week: 9,
      title: 'Потребитель с DLQ: ретраи, ядовитое сообщение, парковка ключа', titleEN: 'A consumer with a DLQ: retries, a poison message, a parked key',
      goalRU: 'Потребитель повторяет временные ошибки и не повторяет постоянные, отправляет ядовитое сообщение в DLQ, не нарушая порядок по ключу, и фиксирует offset только после исхода — ни одно сообщение не теряется.',
      contractRU: [
        'Run(ctx, in) читает сообщения по порядку и отдаёт каждое Handle; закрытый in — return nil, отменённый ctx — его ошибка.',
        'Временная ошибка — повтор после Sleep(ctx, Backoff(attempt)), attempt считается с 1; всего не больше MaxAttempts попыток (меньше 1 — как 1), после последней паузы нет.',
        'Ошибка, которая оборачивает ErrPermanent (проверка errors.Is), — без повторов. Постоянная ошибка или кончились попытки — PublishDLQ с причиной, которая оборачивает ошибку обработчика.',
        'После ухода сообщения в DLQ его ключ паркуется: следующие сообщения ключа идут в DLQ с причиной, которая оборачивает ErrKeyParked, без вызова Handle; другие ключи обрабатываются дальше.',
        'Commit(offset) — только после исхода: обработано или опубликовано в DLQ; offset растут, каждый один раз. Настоящий Kafka-клиент фиксирует offset + 1 — следующий для чтения; здесь Commit получает offset самого сообщения.',
        'Отказ PublishDLQ — Run возвращает ошибку, которая его оборачивает, и не коммитит: после перезапуска сообщение прочитают снова. Ошибка Sleep — Run сразу её возвращает.'
      ],
      contractEN: [
        'Run(ctx, in) reads messages in order and passes each to Handle; a closed in gives return nil, a cancelled ctx gives its error.',
        'A temporary error is retried after Sleep(ctx, Backoff(attempt)), with attempt counted from 1; at most MaxAttempts attempts in all (below 1 means 1), and no pause after the last one.',
        'An error that wraps ErrPermanent (checked with errors.Is) is not retried. A permanent error or the last attempt sends the message to PublishDLQ with a reason that wraps the handler\'s error.',
        'Once a message goes to the DLQ, its key is parked: later messages of the key go to the DLQ with a reason that wraps ErrKeyParked, without calling Handle; other keys keep being processed.',
        'Commit(offset) only after the outcome: handled or published to the DLQ; offsets grow, each once. A real Kafka client commits offset + 1, the next one to read; here Commit gets the offset of the message itself.',
        'A PublishDLQ failure makes Run return an error that wraps it, without a commit: after a restart the message is read again. A Sleep error is returned by Run at once.'
      ],
      links: ['c53', 'q43', 'c39', 'c52'],
      katas: ['k3-2'],
      refs: [
        { t: 'Apache Kafka: Message Delivery Semantics', u: 'https://kafka.apache.org/documentation/#semantics' },
        { t: 'errors: Is', u: 'https://pkg.go.dev/errors#Is' }
      ],
      hints: [
        'Цикл Run — for с select по <-ctx.Done() и чтению из in. Обработку сообщения вынеси в метод, который возвращает ошибку, только если сообщение осталось без исхода.',
        'Попытки — for attempt := 1; ; attempt++: после ошибки сначала реши, конец ли это (постоянная или attempt == max(MaxAttempts, 1)), и только потом спи.',
        'Постоянную ошибку обработчик оборачивает — fmt.Errorf("…: %w", ErrPermanent), поэтому errors.Is, а не ==.',
        'Запаркованные ключи — map[string]bool; ключ паркуется после успешной публикации в DLQ.',
        'Причину для DLQ оборачивай через %w — тест проверяет её через errors.Is.'
      ],
      talkEN: 'The consumer reads a partition in order and commits an offset only after the message has an outcome: handled, or published to the dead-letter queue. A temporary error is retried with a growing pause, and the pause listens to ctx, so a shutdown does not wait for it. An error that wraps ErrPermanent is not retried, because a retry cannot fix bad data. When the attempts run out or the error is permanent, the message goes to the DLQ with its reason, and its key is parked: later messages of that key go to the DLQ too, because processing them would apply events out of order. Other keys keep flowing. If the DLQ itself fails, I return without a commit, so the message is read again after a restart: at least once, never lost. Duplicates are the job of the idempotent consumer, as in W9-1.',
      invariantsRU: [
        '`Commit` — только после исхода: обработано или опубликовано в DLQ; отказ DLQ — `return` без коммита.',
        'Постоянная ошибка — `errors.Is(err, ErrPermanent)`, без повторов; пауза — только между попытками и через `Sleep(ctx, …)`.',
        'Ключ паркуется после ухода в DLQ: следующие сообщения ключа — в DLQ с `ErrKeyParked`, остальные ключи идут дальше.'
      ],
      pitfalls: [
        'Коммит до обработки → падение посреди обработки теряет сообщение (q43).',
        'err == ErrPermanent → обёрнутая ошибка не распознана, ядовитое сообщение повторяется MaxAttempts раз.',
        'Без парковки → K#2 применяется раньше K#1, который лежит в DLQ: порядок по ключу сломан.',
        'Парковка всех ключей → одно ядовитое сообщение останавливает всю партицию.',
        'Ошибка PublishDLQ проигнорирована → offset закоммичен, а сообщение не обработано и не в DLQ — потеряно.',
        'time.Sleep вместо Sleep(ctx, …) → остановка сервиса ждёт всю паузу.'
      ],
      followUps: [
        'Вариация (≈10 мин): та же логика у relay W9-1 — у события attempts, после N неудачных Publish — dead, более позднее событие того же ключа ждёт раннее. После dead продолжать ключ или парковать, как здесь, — чем платим в каждом случае?',
        'Парковка живёт в памяти: после перезапуска ключ снова обрабатывается. Где хранить запаркованные ключи и кто их разбирает?',
        'Пауза между попытками держит всю партицию: что будет, если суммарная пауза больше max.poll.interval.ms (в Java-клиенте по умолчанию 5 минут)? Когда нужны retry-топики и что они делают с порядком?',
        'Обработчик вернул ошибку из-за отмены ctx на последней попытке: что сделает твой Run и как не отправлять сообщение в DLQ при остановке сервиса?'
      ],
      fixture: 'docs/verification/fixtures/practice/dlq',
      names: { starter: 'dlq.go', tests: 'dlq_test.go', solution: 'dlq.go' }
    }
  ]]
];

// Plan tasks that now also use an existing practice task: practice ID → plan task IDs to add to its planTasks.
export const PLAN_TASKS_ADD = { 'p-transfers': ['w8-sat-7'], 'p-outbox': ['w9-sat-9'] };
