// v104, data track, part F: texts of the practice tasks Д4.1 «WithTx», Д4.2 «Повтор при 40001/40P01» and
// Д5.1 «Outbox на database/sql» (runner, fake driver), and the track steps of the local PostgreSQL katas
// Д2.3 keyset, Д5.2 batch relay, Д5.3 lease, of Д5.4 (now a variation of W9-3) and of the oral Д5.5.
// Code lives in fixtures: practice-data/{withtx,retrytx,outboxsql} (go 1.27, standard library only) and
// data-pg/{keyset,outboxbatch,lease} (go 1.27, pgx v5.8.0, compose.yaml with postgres:16-alpine).

const GO125 = "Нужен Go 1.25 или новее: тесты используют testing/synctest. Проверено на Go 1.27.3.";

// Practice tasks, without planTasks: the insertion script fills them from the plan items that link a task.
export const PRACTICE = [
  {
    id: "p-withtx", code: "W8-5", week: 8, goMin: "1.25",
    title: "WithTx: одна транзакция — Commit, Rollback и паника", titleEN: "WithTx: one transaction — Commit, Rollback and a panic",
    goalRU: "Написать обёртку транзакции на database/sql: успех — Commit, ошибка или паника — Rollback, ошибка Commit не теряется, а все запросы работы идут через tx, а не через пул.",
    contractRU: [
      "WithTx(ctx, db, fn) открывает транзакцию BeginTx и передаёт её в fn. fn вернула nil — Commit; если Commit не прошёл, вернуть его ошибку так, чтобы errors.Is её находил.",
      "fn вернула ошибку — Rollback, и вызывающий получает ту же ошибку: errors.Is находит её.",
      "fn запаниковала — Rollback, и паника идёт дальше к вызывающему; соединение возвращается в пул.",
      "Transfer(ctx, db, from, to, amount) — два UPDATE через WithTx: списание и зачисление; ошибка любого откатывает оба.",
      "Внутри fn — только методы tx. Запрос через db при пуле из одного соединения ждёт вечно: тест ловит это в testing/synctest, нужен Go 1.25+."
    ],
    contractEN: [
      "WithTx(ctx, db, fn) begins a transaction with BeginTx and passes it to fn. If fn returns nil, it commits; if Commit fails, it returns that error so that errors.Is finds it.",
      "If fn returns an error, it rolls back and the caller gets the same error: errors.Is finds it.",
      "If fn panics, it rolls back and the panic goes on to the caller; the connection goes back to the pool.",
      "Transfer(ctx, db, from, to, amount) runs two UPDATEs through WithTx, a debit and a credit; an error in either rolls back both.",
      "Inside fn, only tx's methods. A statement through db with a pool of one connection waits forever: the test catches it in testing/synctest, Go 1.25+ is needed."
    ],
    links: ["c47", "c67", "c50", "q18"],
    katas: ["d4-1"],
    refs: [
      { t: "database/sql: DB.BeginTx", u: "https://pkg.go.dev/database/sql#DB.BeginTx" },
      { t: "Go: Executing transactions", u: "https://go.dev/doc/database/execute-transactions" }
    ],
    hints: [
      "defer tx.Rollback() — сразу после BeginTx: после успешного Commit он ничего не делает (вернёт sql.ErrTxDone), а на любом другом пути — ошибке или панике — откатит транзакцию.",
      "Паника из fn проходит через defer сама: recover не нужен — Rollback в defer выполнится, пока паника идёт дальше.",
      "Ошибку Commit оборачивай через %w: fmt.Errorf(\"commit: %w\", err).",
      "В Transfer — tx.ExecContext(ctx, …), а не db: db возьмёт другое соединение, не увидит незакоммиченного и при пуле из одного будет ждать вечно."
    ],
    talkEN: "WithTx begins a transaction and defers Rollback right away. That one line covers every way out: if the work returns an error, the deferred Rollback undoes it; if the work panics, the deferred call runs while the panic unwinds, so the connection goes back to the pool and the panic still reaches the caller. After a successful Commit, Rollback does nothing. I check the error of Commit, because a commit can fail too, for example when the connection drops, and then the caller must not report success: the outcome is unknown and has to be read again. Inside the closure every statement uses the transaction, never the pool: a statement on the pool takes a second connection, sees none of the uncommitted changes, and with a pool of one it waits forever.",
    invariantsRU: [
      "`defer tx.Rollback()` — сразу после `BeginTx`: откат на любом пути, кроме успешного `Commit`.",
      "Ошибка `fn` и ошибка `Commit` доходят до вызывающего, `errors.Is` находит их.",
      "Внутри `fn` все запросы — через `tx`: пул не видит изменений до `Commit`."
    ],
    pitfalls: [
      "Нет defer tx.Rollback() → после ошибки или паники транзакция остаётся открытой, соединение не возвращается в пул.",
      "tx.Commit() без проверки ошибки → вызывающий считает перевод сделанным, хотя Commit не прошёл.",
      "Зачисление через db.ExecContext → запрос идёт мимо транзакции, на другом соединении; с пулом из одного — взаимная блокировка.",
      "Commit и при ошибке fn → в базе остаётся половина перевода."
    ],
    followUps: [
      "Транзакция в context, как txctx в банке Pinkponies, против замыкания: что удобнее, когда работу делают несколько репозиториев, и чем за это платим (c67)?",
      "Как передать в WithTx уровень изоляции — sql.TxOptions{Isolation: sql.LevelSerializable} — и что тогда нужно вызывающему (следующая задача)?",
      "Что вернёт Rollback после успешного Commit и почему его ошибку в defer можно не проверять?"
    ],
    note: GO125,
    fixture: "docs/verification/fixtures/practice-data/withtx",
    names: { starter: "withtx.go", tests: "withtx_test.go", solution: "withtx.go" }
  },
  {
    id: "p-retrytx", code: "W8-6", week: 8, goMin: "1.25",
    title: "Повтор транзакции при 40001 и 40P01", titleEN: "Retrying a transaction on 40001 and 40P01",
    goalRU: "Повторять транзакцию целиком, когда PostgreSQL отвечает serialization failure (40001) или deadlock (40P01), — с растущей паузой и выходом по ctx, — а остальные ошибки возвращать сразу.",
    contractRU: [
      "RetryTx(ctx, db, attempts, fn) запускает fn в новой транзакции через WithTx — его код дан в заготовке — не больше attempts раз.",
      "Повтор — только когда ошибка несёт SQLSTATE 40001 или 40P01: у неё есть метод SQLState() string, ищи его через errors.As. Код может прийти и из запроса внутри fn, и из Commit.",
      "Любая другая ошибка, например 23505, возвращается сразу и как есть: errors.As по-прежнему находит её код.",
      "Перед попыткой i+1 — пауза i×10 мс: 10, 20, 30 мс… Кончился ctx во время паузы — вернуть ошибку контекста и новую транзакцию не начинать.",
      "После последней попытки — ошибка «after N attempts: …», последняя причина обёрнута через %w.",
      "Тесты используют testing/synctest: время виртуальное, паузы проверяются точно; нужен Go 1.25+."
    ],
    contractEN: [
      "RetryTx(ctx, db, attempts, fn) runs fn in a fresh transaction through WithTx, given in the starter, at most attempts times.",
      "It retries only when the error carries SQLSTATE 40001 or 40P01: the error has a method SQLState() string, find it with errors.As. The code can come from a statement inside fn or from Commit.",
      "Any other error, for example 23505, is returned at once and as it is: errors.As still finds its code.",
      "Before attempt i+1 it waits i×10ms: 10, 20, 30ms… If ctx ends during the pause, it returns the context's error and starts no new transaction.",
      "After the last attempt it returns «after N attempts: …» with the last cause wrapped with %w.",
      "The tests use testing/synctest: time is virtual and the pauses are checked exactly; Go 1.25+ is needed."
    ],
    links: ["c49", "c50", "c47"],
    katas: ["d4-2"],
    refs: [
      { t: "PostgreSQL 16: Serialization Failure Handling", u: "https://www.postgresql.org/docs/16/mvcc-serialization-failure-handling.html" },
      { t: "PostgreSQL 16: Error Codes", u: "https://www.postgresql.org/docs/16/errcodes-appendix.html" }
    ],
    hints: [
      "Повторяется вся транзакция с новым BeginTx — так требует документация PostgreSQL: заново и запросы, и решения, которые от них зависят.",
      "Тип ошибки драйвера знать не нужно: var s interface{ SQLState() string } и errors.As(err, &s) — так работают и pgx (*pgconn.PgError), и lib/pq.",
      "Пауза с выходом по ctx — select из time.After и ctx.Done(); time.Sleep отмену не заметит.",
      "Счёт попыток: for i := range attempts, пауза перед каждой, кроме первой."
    ],
    talkEN: "Under concurrent load PostgreSQL can abort a transaction with a serialization failure, code 40001, or a deadlock, code 40P01. The documentation says to retry the whole transaction, including the logic that decides what to write, so RetryTx starts each attempt with a fresh transaction. I find the code through errors.As on an interface with a SQLState method, so the helper works with any driver that exposes it. Other errors, like a unique violation, are returned at once, because repeating them would fail again or hide a bug. Between attempts the pause grows by ten milliseconds, and the wait listens to the context, so a cancelled request stops retrying immediately. When the attempts run out, I return the last error wrapped, so the caller can still see its code.",
    invariantsRU: [
      "Каждая попытка — новая транзакция: `WithTx` заново, а не повтор одного запроса.",
      "Повтор — только при 40001 и 40P01; остальные ошибки — сразу и с кодом.",
      "Пауза растёт и слушает `ctx`; после последней попытки причина обёрнута."
    ],
    pitfalls: [
      "Повтор любой ошибки → нарушение уникальности 23505 или ошибка в коде повторяется attempts раз, и причина теряется во времени.",
      "Повтор только 40001 → взаимная блокировка 40P01 сразу уходит пользователю, хотя повтор её обычно лечит.",
      "Последняя ошибка через %v → вызывающий не найдёт её код через errors.As.",
      "time.Sleep вместо select → отменённый запрос всё равно ждёт паузу и начинает новую транзакцию.",
      "Лишняя попытка: for i := 0; i <= attempts; i++."
    ],
    followUps: [
      "Документация PostgreSQL допускает повтор и 23505, и 23P01 — например, когда приложение само выбрало новый ключ по прочитанным данным. Почему в общем помощнике их лучше не повторять?",
      "В банке Pinkponies IsTransient повторяет ещё 55P03 (lock_not_available), 57014 (query_canceled) и ошибки соединения. Какие из них безопасно повторять для перевода и при каком условии?",
      "Локально: получи настоящий 40001 двумя транзакциями SERIALIZABLE, которые читают и обновляют одни и те же строки, и проверь RetryTx на базе."
    ],
    note: GO125,
    fixture: "docs/verification/fixtures/practice-data/retrytx",
    names: { starter: "retrytx.go", tests: "retrytx_test.go", solution: "retrytx.go" }
  },
  {
    id: "p-outboxsql", code: "W9-5", week: 9,
    title: "Outbox на database/sql: событие в транзакции перевода", titleEN: "Outbox on database/sql: the event in the transfer's transaction",
    goalRU: "Записать событие перевода в outbox в той же транзакции, что и сам перевод, и сделать relay, который помечает событие опубликованным только после того, как брокер его принял.",
    contractRU: [
      "TransferWithEvent(ctx, db, from, to, amount): списание, зачисление и INSERT INTO outbox — в одной транзакции через WithTx (дан в заготовке). Перевод не прошёл — события нет.",
      "RelayOnce(ctx, db, pub): самое старое неопубликованное событие (ORDER BY id LIMIT 1) → pub.Publish → UPDATE outbox SET published_at. Пустой outbox — (false, nil).",
      "Брокер отказал — вернуть его ошибку и событие не помечать: следующий вызов отправит его снова.",
      "Пометка не прошла после Publish — вернуть (false, ошибку): событие уже ушло, но осталось непомеченным и уйдёт ещё раз — доставка at-least-once.",
      "Тексты запросов — в комментариях заготовки: тест узнаёт запросы по началу."
    ],
    contractEN: [
      "TransferWithEvent(ctx, db, from, to, amount): the debit, the credit and INSERT INTO outbox run in one transaction through WithTx, given in the starter. If the transfer fails, there is no event.",
      "RelayOnce(ctx, db, pub): the oldest unpublished event (ORDER BY id LIMIT 1) → pub.Publish → UPDATE outbox SET published_at. An empty outbox gives (false, nil).",
      "If the broker refuses, return its error and do not mark the event: the next call sends it again.",
      "If marking fails after Publish, return (false, the error): the event went out but stays unmarked and will go out again — at-least-once delivery.",
      "The statements are in the starter's comments: the test recognises them by how they begin."
    ],
    links: ["c52", "q42", "c66", "c47"],
    katas: ["d5-1"],
    refs: [
      { t: "Go: Executing transactions", u: "https://go.dev/doc/database/execute-transactions" },
      { t: "microservices.io: Transactional outbox", u: "https://microservices.io/patterns/data/transactional-outbox.html" }
    ],
    hints: [
      "INSERT INTO outbox — через tx.ExecContext в той же функции, что и два UPDATE: откат перевода откатит и событие.",
      "QueryRowContext(…).Scan на пустой таблице возвращает sql.ErrNoRows: проверь errors.Is и верни (false, nil).",
      "Порядок в relay — Publish, потом UPDATE. Наоборот — событие помечено, а брокер его не получил: потеря.",
      "Ошибки Publish и UPDATE не глотай: relay зовут в цикле, и ошибка — единственный способ узнать, что событие не ушло или уйдёт ещё раз."
    ],
    talkEN: "The transfer and its event are written in one transaction: two updates and an insert into the outbox table. If the credit fails, the whole transaction rolls back, so there is never an event about a transfer that did not happen. The relay reads the oldest unpublished event, gives it to the broker, and only then marks it published. If the broker refuses, I return its error and the event stays for the next run. If the process dies after publishing but before the update, the event goes out again later, so delivery is at least once and the consumer must deduplicate by the event ID. This is the minimal outbox: one event per run and one relay; batches with row locks for several relays and leases are the next steps.",
    invariantsRU: [
      "Перевод и событие — одна транзакция: нет события без перевода и перевода без события.",
      "Пометка — только после того, как брокер принял событие.",
      "Ошибки брокера и пометки возвращаются: событие может уйти ещё раз, но не потеряется."
    ],
    pitfalls: [
      "INSERT через db, а не tx → событие сохраняется, даже когда перевод откатился.",
      "Событие пишется отдельно, до транзакции перевода → при отказе зачисления остаётся событие о несостоявшемся переводе.",
      "UPDATE до Publish → брокер отказал, а событие уже помечено: оно потеряно.",
      "Ошибка Publish проглочена → relay помечает событие, которое никто не получил.",
      "Ошибка пометки проглочена → relay докладывает успех, а событие уйдёт повторно — потребитель должен быть к этому готов."
    ],
    followUps: [
      "Два relay на одной базе: что случится с этим кодом и как это чинит SELECT … FOR UPDATE SKIP LOCKED (ката Д5.2)?",
      "Relay держит транзакцию, пока брокер отвечает. Как обойтись арендой — claimed_until — и чем она лучше (ката Д5.3)?",
      "Событие у брокера падает всегда. Что сделать, чтобы оно не держало остальные: попытки, dead и порядок по ключу (вариация задачи W9-3)?"
    ],
    fixture: "docs/verification/fixtures/practice-data/outboxsql",
    names: { starter: "outboxsql.go", tests: "outboxsql_test.go", solution: "outboxsql.go" }
  }
];

// Plan items by track step. No backticks: plan text is shown as plain text. The links start with the step.
// d5-4 has no item of its own: it is the variation of W9-3, linked from w9-sat-9.
export const PLAN_TEXT = {
  "d4-1": { text: "Ката Д4.1 (20 мин): WithTx — Commit, Rollback на ошибке и панике, все запросы через tx; задача W8-5", links: ["d4-1", "p-withtx", "c47", "c67"] },
  "d4-2": { text: "Ката Д4.2 (20 мин): повтор всей транзакции при 40001 и 40P01 — растущая пауза и выход по ctx; задача W8-6", links: ["d4-2", "p-retrytx", "c49"] },
  "d5-1": { text: "Ката Д5.1 (25 мин): outbox на database/sql — событие в транзакции перевода, relay помечает после публикации; задача W9-5", links: ["d5-1", "p-outboxsql", "c52", "q42"] },
  "d2-3": { text: "Ката Д2.3 (25 мин, локально на PostgreSQL): keyset-курсор по истории переводов — без OFFSET, страница не повторяет и не теряет строк", links: ["d2-3", "c54"] },
  "d5-2": { text: "Ката Д5.2 (25 мин, локально на PostgreSQL): пачка outbox и два relay — SELECT … FOR UPDATE SKIP LOCKED, каждое событие один раз", links: ["d5-2", "c66", "c52"] },
  "d5-3": { text: "Ката Д5.3 (25 мин, локально на PostgreSQL): аренда вместо открытой транзакции — claimed_until, публикация вне транзакции, Release", links: ["d5-3", "c66"] },
  "d5-5": { text: "Ката Д5.5 (10 мин, устно): будильник после COMMIT, уборка опубликованного и когда переходить на CDC", links: ["d5-5", "c66", "c52"] }
};

// How to run a PostgreSQL kata from go-prep; the same text in each local step.
const PG_RUN = "запуск и база — в справке «Каты на PostgreSQL»; тесты собираются только с `-tags pgdb`";

// Track steps in the format of data/tracks.js. Blocks: d2 — rows and cursor (d2-3 here), d4 — transactions,
// d5 — outbox in steps. The local katas have no practice task: their files are in PG_FILES.
export const STEPS = [
  {
    id: "d2-3", label: "Д2.3", title: "Keyset-курсор вместо `OFFSET`", minutes: 25,
    doneWhen: `тесты каты зелёные на PostgreSQL — ${PG_RUN}; объяснено, почему \`OFFSET\` при вставке между страницами повторяет строку, а сравнение \`(created_at, id) < ($2, $3)\` — нет, и зачем \`id\` в курсоре при одинаковом \`created_at\``,
    variation: "сортировка по возрастанию; после пункта об индексах — `EXPLAIN` запроса страницы без узла `Sort` на индексе `(account_id, created_at DESC, id DESC)`",
    links: ["c54"],
    refs: [
      { t: "PostgreSQL 16: Row constructor comparison", u: "https://www.postgresql.org/docs/16/functions-comparisons.html#ROW-WISE-COMPARISON" },
      { t: "Use The Index, Luke: paging through results", u: "https://use-the-index-luke.com/no-offset" }
    ]
  },
  {
    id: "d4-1", label: "Д4.1", title: "`WithTx`: одна транзакция на работу", minutes: 20,
    doneWhen: "тесты W8-5 зелёные; объяснено, почему `defer tx.Rollback()` сразу после `BeginTx` покрывает и ошибку, и панику, и почему запрос через `db` внутри работы при пуле из одного соединения ждёт вечно",
    variation: "транзакция в `context`, как `txctx` в банке Pinkponies: вложенный вызов присоединяется к внешней транзакции — плюсы и цена по сравнению с замыканием",
    links: ["p-withtx", "c47", "c67"],
    refs: [{ t: "Go: Executing transactions", u: "https://go.dev/doc/database/execute-transactions" }]
  },
  {
    id: "d4-2", label: "Д4.2", title: "Повтор при 40001 и 40P01", minutes: 20,
    doneWhen: "тесты W8-6 зелёные; сказано, почему повторяется вся транзакция, а не один запрос, почему 23505 не повторяют в общем помощнике и почему пауза — `select` с `ctx.Done()`, а не `time.Sleep`",
    variation: "локально: настоящий 40001 — две транзакции `SERIALIZABLE` читают и обновляют одни строки; `RetryTx` доводит одну из них до конца",
    links: ["p-retrytx", "c49", "c50"],
    refs: [{ t: "PostgreSQL 16: Serialization Failure Handling", u: "https://www.postgresql.org/docs/16/mvcc-serialization-failure-handling.html" }]
  },
  {
    id: "d5-1", label: "Д5.1", title: "Outbox: минимум на `database/sql`", minutes: 25,
    doneWhen: "тесты W9-5 зелёные; сказано, почему событие — в транзакции перевода, почему пометка — после `Publish` и что значит at-least-once для потребителя",
    variation: "relay читает пачку из 10 событий одним запросом и публикует их по порядку: что делать, если брокер отказал на шестом",
    links: ["p-outboxsql", "c52", "q42"],
    refs: [{ t: "microservices.io: Transactional outbox", u: "https://microservices.io/patterns/data/transactional-outbox.html" }]
  },
  {
    id: "d5-2", label: "Д5.2", title: "Пачка и два relay: `FOR UPDATE SKIP LOCKED`", minutes: 25,
    doneWhen: `тесты каты зелёные на PostgreSQL — ${PG_RUN}; объяснено, что без \`FOR UPDATE\` два relay отправляют одни и те же события, а без \`SKIP LOCKED\` второй ждёт, пока первый не закончит пачку; почему пачка — одна транзакция и что случится с ней при отказе брокера`,
    variation: "два relay берут соседние пачки: почему события одного счёта могут уйти не по порядку и чем это лечат — ключ сообщения, один relay на ключ или порядок у потребителя",
    links: ["c66", "c52"],
    refs: [{ t: "PostgreSQL 16: The Locking Clause", u: "https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE" }]
  },
  {
    id: "d5-3", label: "Д5.3", title: "Аренда вместо открытой транзакции", minutes: 25,
    doneWhen: `тесты каты зелёные на PostgreSQL — ${PG_RUN}; объяснено, почему аренда коммитится сразу, а публикация идёт вне транзакции, что происходит с событиями упавшего relay и почему время берётся у вызывающего, а не \`now()\` базы`,
    variation: "fencing: `MarkPublished` помечает событие, только если аренда ещё своя (`claimed_until` совпадает с выданным); что без этого сломает relay, который уснул дольше аренды",
    links: ["c66"],
    refs: [{ t: "PostgreSQL 16: UPDATE … RETURNING", u: "https://www.postgresql.org/docs/16/sql-update.html" }]
  },
  {
    id: "d5-4", label: "Д5.4", title: "Попытки и ядовитое событие — вариация W9-3", minutes: 10,
    doneWhen: "вариация задачи W9-3 сделана в своём `go-prep`: у события `attempts`, после N неудачных `Publish` — `dead`, а более позднее событие того же ключа ждёт раннее; сказано, чем отличается парковка ключа у relay от парковки у потребителя",
    variation: "после `dead` продолжать ключ или держать его, как в W9-3: чем платим в каждом случае",
    links: ["p-dlq", "c66"]
  },
  {
    id: "d5-5", label: "Д5.5", title: "Будильник, уборка, CDC", minutes: 10, oral: true,
    doneWhen: "вслух по-английски: опрос раз в 200 мс грузит базу — будильник после `COMMIT` (канал на 1 или `LISTEN/NOTIFY`), опрос остаётся страховкой; опубликованное убирают пачками или партициями; на CDC (логическая репликация, Debezium) переходят, когда событий много или их читают несколько систем",
    variation: "что теряется, если `NOTIFY` послан, а relay в этот момент перезапускался, — и почему опрос всё равно нужен",
    links: ["c66", "c52"],
    refs: [{ t: "PostgreSQL 16: NOTIFY", u: "https://www.postgresql.org/docs/16/sql-notify.html" }]
  }
];

// Files of the local PostgreSQL katas for the site: the step offers them for download into go-prep/weekN/<kata>/.
export const PG_FILES = {
  "d2-3": { dir: "docs/verification/fixtures/data-pg/keyset", week: 8, files: [["starter.go.txt", "keyset.go"], ["keyset_test.go", "keyset_test.go"], ["compose.yaml", "compose.yaml"]] },
  "d5-2": { dir: "docs/verification/fixtures/data-pg/outboxbatch", week: 9, files: [["starter.go.txt", "outboxbatch.go"], ["outboxbatch_test.go", "outboxbatch_test.go"], ["compose.yaml", "compose.yaml"]] },
  "d5-3": { dir: "docs/verification/fixtures/data-pg/lease", week: 9, files: [["starter.go.txt", "lease.go"], ["lease_test.go", "lease_test.go"], ["compose.yaml", "compose.yaml"]] }
};
