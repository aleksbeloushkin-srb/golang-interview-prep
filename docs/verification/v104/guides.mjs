// v104: two guides of the data track — «database/sql за 10 минут» (week 6, Friday, before kata Д1.1) and
// «10 практик работы с данными в Go» (week 6, Friday; recalled from memory on Saturday of week 9).
// Every code block is cut from a verified fixture, byte for byte:
//   docs/verification/fixtures/guide-data/sqlguide — database/sql, tests on the fake driver of the katas
//   docs/verification/fixtures/guide-data/pgxmap   — the pgx side; -tags pgdb runs it on PostgreSQL 16 (pgx v5.8.0)
// Facts are checked against Go 1.27.3 (src/database/sql, api/go1.22.txt) and pgx v5.8.0 and v5.13.0.
import { readFileSync } from 'node:fs';

const root = new URL('../fixtures/guide-data/', import.meta.url);
const source = file => readFileSync(new URL(file, root), 'utf8');

// A declaration with its doc comment: from the comment above `func name` or `type name` to the closing brace.
function decl(file, name) {
  const text = source(file);
  const head = text.search(new RegExp(`^(func|type) ${name}\\b`, 'm'));
  if (head < 0) throw Error(`${file}: no ${name}`);
  let start = head;
  while (true) {
    const prev = text.lastIndexOf('\n', start - 2);
    if (!text.slice(prev + 1, start).startsWith('//')) break;
    start = prev + 1;
  }
  const end = text.indexOf('\n}', head);
  if (end < 0) throw Error(`${file}: ${name} has no end`);
  return text.slice(start, end + 2);
}

const SQL = 'sqlguide/sqlguide.go';
const PGX = 'pgxmap/pgxmap.go';
const DOCS = {
  querying: { t: 'go.dev: Querying for data', u: 'https://go.dev/doc/database/querying' },
  nulls: { t: 'go.dev: Handling nullable column values', u: 'https://go.dev/doc/database/querying#nullable_columns' },
  connections: { t: 'go.dev: Managing connections', u: 'https://go.dev/doc/database/manage-connections' },
  cancel: { t: 'go.dev: Canceling in-progress operations', u: 'https://go.dev/doc/database/cancel-operations' },
  tx: { t: 'go.dev: Executing transactions', u: 'https://go.dev/doc/database/execute-transactions' },
  injection: { t: 'go.dev: Avoiding SQL injection risk', u: 'https://go.dev/doc/database/sql-injection' },
  pkg: { t: 'Package database/sql (Go 1.27.3)', u: 'https://pkg.go.dev/database/sql@go1.27.3' },
  pgx: { t: 'Package pgx v5', u: 'https://pkg.go.dev/github.com/jackc/pgx/v5' },
  pgxpool: { t: 'Package pgxpool', u: 'https://pkg.go.dev/github.com/jackc/pgx/v5/pgxpool' },
  pgLimit: { t: 'PostgreSQL 16: LIMIT and OFFSET', u: 'https://www.postgresql.org/docs/16/queries-limit.html' },
  pgLocking: { t: 'PostgreSQL 16: SELECT, the locking clause', u: 'https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE' },
  pgIsolation: { t: 'PostgreSQL 16: Transaction Isolation', u: 'https://www.postgresql.org/docs/16/transaction-iso.html' },
  noOffset: { t: 'Use The Index, Luke: no offset', u: 'https://use-the-index-luke.com/no-offset' },
  outbox: { t: 'microservices.io: Transactional outbox', u: 'https://microservices.io/patterns/data/transactional-outbox.html' },
  mistakes78: { t: '100 Go Mistakes: #78 Common SQL mistakes', u: 'https://100go.co/#common-sql-mistakes-78' },
  mistakes79: { t: '100 Go Mistakes: #79 Not closing transient resources', u: 'https://100go.co/#not-closing-transient-resources-http-body-sqlrows-and-osfile-79' }
};

const DATA_SQL = {
  title: 'database/sql за 10 минут',
  intro: [
    'Минимум, чтобы писать каты трека «Данные в Go». На раннере каты идут на `database/sql` с фейковым драйвером; в проекте недели 7 и в катах на PostgreSQL — pgx, соответствие — в разделе 9.',
    'Весь код ниже собран и проверен на Go 1.27.3: на фейковом драйвере кат и на PostgreSQL 16 через pgx v5.8.0.'
  ],
  sections: [
    {
      id: 'pool',
      title: '1. Пул, а не соединение',
      paragraphs: [
        '`*sql.DB` — пул соединений, безопасный для многих горутин. `sql.Open` и `sql.OpenDB` не обязаны подключаться: неверный адрес или пароль видно только на `PingContext` или первом запросе. Поэтому пул открывают один раз при старте, проверяют `PingContext` и передают дальше; на каждый запрос `sql.Open` не вызывают.',
        'Драйвер подключается импортом пакета. Без него `sql.Open("postgres", …)` вернёт `sql: unknown driver "postgres" (forgotten import?)`. У pgx имя драйвера — `pgx`: `import _ "github.com/jackc/pgx/v5/stdlib"`.',
        'Лимиты пула задают явно: по умолчанию число открытых соединений не ограничено, простаивающих держится 2. После `db.Close()` любой вызов возвращает `sql: database is closed`.'
      ],
      code: { label: 'Пул: открыть один раз и проверить', text: decl(SQL, 'OpenPool') },
      links: [DOCS.connections, DOCS.pkg]
    },
    {
      id: 'context',
      title: '2. Контекст',
      paragraphs: [
        'У каждого метода есть вариант с `Context`: `QueryContext`, `QueryRowContext`, `ExecContext`, `BeginTx`, `PingContext`. Отмена или таймаут контекста прерывают ожидание свободного соединения и сам запрос, если драйвер это поддерживает (pgx поддерживает). Методы без `Context` берут `context.Background()`: такой запрос не отменить.',
        'Таймаут ставят на запрос или операцию: `ctx, cancel := context.WithTimeout(ctx, 2*time.Second)` и сразу `defer cancel()`. Ката Д3.1.'
      ],
      links: [DOCS.cancel]
    },
    {
      id: 'row',
      title: '3. Одна строка',
      paragraphs: [
        '`QueryRowContext` всегда возвращает `*Row`; ошибка запроса откладывается до `Scan`. Нет строки — `Scan` возвращает `sql.ErrNoRows` (текст `sql: no rows in result set`). Проверяй через `errors.Is` и превращай в свою доменную ошибку, наружу не отдавай. Лишние строки `Scan` молча отбрасывает. Ката Д1.1.'
      ],
      code: { label: 'Одна строка: нет строки — своя ошибка', text: decl(SQL, 'GetAccount') },
      links: [DOCS.querying]
    },
    {
      id: 'rows',
      title: '4. Много строк',
      paragraphs: [
        '`QueryContext` → проверить ошибку → сразу `defer rows.Close()`: незакрытые `Rows` держат соединение пула. Цикл `for rows.Next()`, в нём `Scan`. После цикла — `rows.Err()`: `Next` возвращает `false` и в конце данных, и при ошибке посреди чтения.',
        'Пустой результат — решение API: здесь `[]Account{}`, чтобы JSON дал `[]`, а не `null`. Каты Д2.1, Д2.2, Д1.3.'
      ],
      code: { label: 'Много строк: Close на любом пути, Err после цикла', text: decl(SQL, 'ListAccounts') },
      links: [DOCS.querying, DOCS.mistakes79]
    },
    {
      id: 'null',
      title: '5. NULL',
      paragraphs: [
        '`NULL` не помещается в `string` или `int64`: `Scan` вернёт ошибку `converting NULL to string is unsupported`. Читай в указатель (`NULL` → `nil`) или в `sql.Null[T]` (Go 1.22; раньше — `sql.NullString` и подобные): у `NULL` поле `Valid` равно `false`. Где пустоты не бывает, ставь `NOT NULL` в схеме. Ката Д1.2.'
      ],
      code: { label: 'NULL: указатель или sql.Null[T]', text: `${decl(SQL, 'Profile')}\n\n${decl(SQL, 'GetProfile')}` },
      links: [DOCS.nulls]
    },
    {
      id: 'exec',
      title: '6. Без результата',
      paragraphs: [
        '`ExecContext` — для `INSERT`, `UPDATE`, `DELETE` без возвращаемых строк; `QueryContext` держал бы соединение до `Close`. `RowsAffected()` говорит, сколько строк изменилось: 0 — нет такой записи. `LastInsertId()` у PostgreSQL не работает (`LastInsertId is not supported by this driver`): нужен `INSERT … RETURNING id` через `QueryRowContext`.'
      ],
      code: { label: 'Без результата: RowsAffected', text: decl(SQL, 'Rename') },
      links: [DOCS.pkg]
    },
    {
      id: 'tx',
      title: '7. Транзакция',
      paragraphs: [
        '`BeginTx`, сразу `defer tx.Rollback()`, в конце `tx.Commit()` с проверкой ошибки. Отложенный `Rollback` после успешного `Commit` возвращает `sql.ErrTxDone` и ничего не меняет — его ошибку не проверяют. Отмена контекста `BeginTx` откатывает транзакцию.',
        'Внутри — только методы `tx`: запрос через `db` идёт в другом соединении, мимо транзакции, а при пуле на одно соединение ждёт вечно. `BEGIN` и `COMMIT` текстом не пишут. Ошибку сериализации (`40001`) и взаимоблокировку (`40P01`) лечат повтором всей транзакции. Каты Д4.1, Д4.2.'
      ],
      code: { label: 'Транзакция: defer Rollback, Commit в конце', text: decl(SQL, 'Move') },
      links: [DOCS.tx, DOCS.pgIsolation]
    },
    {
      id: 'params',
      title: '8. Параметры',
      paragraphs: [
        'Значения — только плейсхолдерами: у PostgreSQL `$1`, `$2`, у MySQL и SQLite `?`. Склейка через `fmt.Sprintf` открывает SQL-инъекцию. Плейсхолдер подставляет значение, но не имя таблицы или колонки — их выбирают из своего белого списка.'
      ],
      links: [DOCS.injection]
    },
    {
      id: 'pgx',
      title: '9. database/sql и pgx',
      paragraphs: [
        'В проекте и катах на PostgreSQL — pgx v5 (`pgxpool`). Правила те же, отличаются имена:'
      ],
      rows: [
        { cmd: 'sql.Open("pgx", url) + PingContext', what: 'pgxpool.New(ctx, url) и pool.Ping(ctx). Размер пула по умолчанию — max(4, число CPU), задаётся pool_max_conns в адресе или MaxConns в конфиге.' },
        { cmd: 'db.QueryRowContext(ctx, q, args...)', what: 'pool.QueryRow(ctx, q, args...): контекст — всегда первый аргумент, методов без него нет.' },
        { cmd: 'sql.ErrNoRows', what: 'pgx.ErrNoRows; с pgx 5.7.0 он оборачивает sql.ErrNoRows, так что errors.Is(err, sql.ErrNoRows) верно и здесь.' },
        { cmd: 'for rows.Next() { … } + rows.Err()', what: 'pgx.CollectRows(rows, pgx.RowToStructByName[T]) — сам закрывает rows и проверяет ошибку; пустой результат — []T{}, не nil.' },
        { cmd: 'sql.Null[T] или указатель', what: 'то же: указатель или любой sql.Scanner, в том числе sql.Null[T]; у pgx есть и свои типы pgtype.' },
        { cmd: 'db.ExecContext → RowsAffected()', what: 'pool.Exec(ctx, …) возвращает pgconn.CommandTag, у него RowsAffected().' },
        { cmd: 'db.BeginTx(ctx, nil)', what: 'pool.BeginTx(ctx, pgx.TxOptions{}) или pgx.BeginFunc(ctx, pool, fn); приём тот же: defer tx.Rollback(ctx).' },
        { cmd: 'подготовленные запросы', what: 'pgx по умолчанию готовит и кэширует запрос сам (QueryExecModeCacheStatement).' }
      ],
      code: { label: 'Те же чтения на pgx', text: `${decl(PGX, 'GetAccount')}\n\n${decl(PGX, 'ListAccounts')}` },
      links: [DOCS.pgx, DOCS.pgxpool]
    },
    {
      id: 'dont',
      title: '10. Чего не делать',
      rows: [
        { cmd: 'sql.Open на каждый запрос', what: 'пул каждый раз новый, соединения не переиспользуются; открыть один раз при старте' },
        { cmd: 'метод без Context', what: 'запрос не отменить и не ограничить по времени' },
        { cmd: 'rows без Close', what: 'соединение не вернётся в пул; при лимите следующие запросы встанут' },
        { cmd: 'цикл без rows.Err()', what: 'ошибку посреди чтения примешь за конец данных' },
        { cmd: 'fmt.Sprintf со значениями', what: 'SQL-инъекция; значения — плейсхолдерами' },
        { cmd: 'db внутри транзакции', what: 'запрос идёт мимо транзакции; при пуле на одно соединение — ожидание навсегда' },
        { cmd: 'Commit без проверки ошибки', what: 'транзакция могла не зафиксироваться' },
        { cmd: 'QueryContext для INSERT или UPDATE', what: 'соединение держится до Close; нужен ExecContext' }
      ],
      links: [DOCS.mistakes78],
      check: 'Готово, когда без подсказки: почему sql.Open не заметил недоступную базу; что вернёт Scan без строки и как это стало своей ошибкой; зачем rows.Err() после цикла; во что читать NULL; почему defer tx.Rollback() безопасен после Commit.'
    }
  ]
};

const DATA_PRACTICES = {
  title: '10 практик работы с данными в Go',
  intro: [
    'Десять правил, на которых стоят каты трека «Данные в Go». Прочитай в пятницу недели 6, а в субботу недели 9 вспомни по памяти: правило, зачем оно и какая ката его тренирует, — потом сверься.'
  ],
  sections: [
    {
      id: 'pool-once',
      title: '1. Один пул на процесс',
      paragraphs: ['`sql.Open` или `pgxpool.New` — один раз при старте, проверка — `PingContext`: `Open` не обязан подключаться. Документация `sql.Open`: «the Open function should be called just once». В катах не тренируется: пул открывает тест; в своём проекте — неделя 7.'],
      links: [DOCS.pkg, DOCS.connections]
    },
    {
      id: 'pool-limits',
      title: '2. Пул настроен',
      paragraphs: ['`SetMaxOpenConns`, `SetMaxIdleConns` (по умолчанию 2), `SetConnMaxLifetime`, `SetConnMaxIdleTime`; у `pgxpool` — `MaxConns` (по умолчанию max(4, число CPU)), `MaxConnLifetime`, `MaxConnIdleTime`. Без лимита пул под нагрузкой откроет больше соединений, чем выдержит база. В катах не тренируется: пул открывает тест; в своём проекте — неделя 7.'],
      links: [DOCS.connections, DOCS.pgxpool]
    },
    {
      id: 'context',
      title: '3. Только методы с Context',
      paragraphs: ['Таймаут на запрос и `defer cancel()`; ушёл клиент — запрос отменяется, а работа, которую нужно довести до конца, получает свой контекст. Каты Д3.1, Д3.2.'],
      links: [DOCS.cancel]
    },
    {
      id: 'params',
      title: '4. Параметры — плейсхолдерами',
      paragraphs: ['Не `fmt.Sprintf`: склейка открывает SQL-инъекцию. pgx по умолчанию ещё и готовит и кэширует запрос (`QueryExecModeCacheStatement`). Ката Д1.1.'],
      links: [DOCS.injection, DOCS.mistakes78]
    },
    {
      id: 'rows',
      title: '5. rows: Close и Err',
      paragraphs: ['`defer rows.Close()` — сразу после проверки ошибки запроса, `rows.Err()` — после цикла. Иначе соединение не вернётся в пул, а ошибка посреди чтения сойдёт за конец данных. Каты Д2.1, Д2.2, Д2.4.'],
      links: [DOCS.querying, DOCS.mistakes79]
    },
    {
      id: 'no-rows',
      title: '6. Нет строки — своя ошибка',
      paragraphs: ['`sql.ErrNoRows` (или `pgx.ErrNoRows`) через `errors.Is` превращается в доменную ошибку и наружу не уходит. Ката Д1.1.'],
      links: [DOCS.querying]
    },
    {
      id: 'null',
      title: '7. NULL — явно',
      paragraphs: ['Указатель или `sql.Null[T]`; `NOT NULL` в схеме там, где пустоты не бывает. Пустой список — тоже решение: `[]T{}` или `nil`. Каты Д1.2, Д1.3.'],
      links: [DOCS.nulls]
    },
    {
      id: 'tx',
      title: '8. Транзакция через API',
      paragraphs: ['`BeginTx`, `defer Rollback`, `Commit`; внутри — только методы `tx`, `BEGIN` и `COMMIT` текстом не пишем. Ошибка сериализации (`40001`) — повтор всей транзакции: PostgreSQL прямо требует быть к этому готовым. Каты Д4.1, Д4.2.'],
      links: [DOCS.tx, DOCS.pgIsolation]
    },
    {
      id: 'keyset',
      title: '9. Страницы — keyset, не OFFSET',
      paragraphs: ['Следующая страница — `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT n`. Строки, пропущенные `OFFSET`, сервер всё равно вычисляет, поэтому большой `OFFSET` медленный. Ката Д2.3.'],
      links: [DOCS.pgLimit, DOCS.noOffset]
    },
    {
      id: 'outbox',
      title: '10. Событие — через outbox',
      paragraphs: ['Событие пишется в таблицу outbox в той же транзакции, что и изменение; relay публикует его и может опубликовать дважды, поэтому потребитель идемпотентный. Очередь в таблице разбирают через `FOR UPDATE SKIP LOCKED`. Каты Д5.1–Д5.5.'],
      links: [DOCS.outbox, DOCS.pgLocking],
      check: 'Суббота недели 9: закрой справку и назови все десять — правило, зачем оно, какая ката его тренирует. Потом сверься и допиши то, что забыл.'
    }
  ]
};

export const GUIDES = { 'data-sql': DATA_SQL, 'data-practices': DATA_PRACTICES };

// [link id, guide, section or null, label] — the label is what a plan task shows.
export const GUIDE_LINKS = [
  ['g-data-sql', 'data-sql', null, 'database/sql за 10 минут'],
  ['g-data-sql-rows', 'data-sql', 'rows', 'database/sql: много строк — Close и Err'],
  ['g-data-sql-null', 'data-sql', 'null', 'database/sql: NULL — указатель или sql.Null[T]'],
  ['g-data-sql-tx', 'data-sql', 'tx', 'database/sql: транзакция'],
  ['g-data-sql-pgx', 'data-sql', 'pgx', 'database/sql и pgx: соответствие'],
  ['g-data-practices', 'data-practices', null, '10 практик работы с данными']
];
