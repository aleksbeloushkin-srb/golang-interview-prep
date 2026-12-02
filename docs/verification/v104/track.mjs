// v104: the data track page (#/practice/track-data) without its steps: the steps come from tasks-e.mjs and
// tasks-f.mjs (forks E and F). Versions are checked against api/go1.*.txt of Go 1.27.3.
export const TRACK_ID = 'track-data';

export const TRACK = {
  title: 'Трек: данные в Go',
  intro: [
    'Как Go-сервис читает и пишет данные: пустые значения и `NULL`, обход строк без утечки соединения, курсор, `context` в запросах, транзакции с повтором и outbox по ступеням. Те же каты стоят в днях плана недель 6–9; здесь они подряд, чтобы пройти тему целиком или вспомнить её перед собеседованием.',
    'Каты на `database/sql` с фейковым драйвером — задачи практикума с проверкой на сервере и запуском у себя в go-prep. Каты на PostgreSQL — только локально: `docker compose up -d` и `DATABASE_URL`. Перед первой катой — справка «`database/sql` за 10 минут», итог трека — «10 практик работы с данными».'
  ],
  rules: [
    ['Без подсказок', 'пиши с чистого листа; подсказки задачи — после своей попытки'],
    ['На время', '10–25 минут на кату'],
    ['Вслух по-английски', 'одна-две фразы: что было сломано и почему исправление верное'],
    ['Готово, когда', '`go test -race` зелёный; на вопрос «что будет с соединением и транзакцией на каждом пути выхода» есть по одному предложению'],
    ['Фейковый драйвер', 'в конце теста — блок `fakedb`, его не редактируют: он отвечает на запросы по сценарию и пишет журнал `begin/exec/query/commit/rollback`; пул из одного соединения делает незакрытые `rows` и незавершённую транзакцию видимыми сразу'],
    ['PostgreSQL локально', '`compose.yaml` лежит в кате; тесты собираются только с `-tags pgdb`, поэтому CI go-prep без базы не краснеет; с тегом и без `DATABASE_URL` тест падает с подсказкой — пропуск выглядел бы зелёным'],
    ['Вариация', 'после решения — одно изменённое условие из шага']
  ],
  versions: [
    ['`sql.Null[T]`', 'с 1.22; до него — `sql.NullString`, `sql.NullInt64` и другие типы по одному на тип'],
    ['`range` по функции, пакет `iter`', 'с 1.23: обход строк можно отдать как `iter.Seq2`'],
    ['`context.WithoutCancel`', 'с 1.21: работа переживает отмену запроса, но сохраняет его значения'],
    ['`testing/synctest`', 'с 1.25; каты с таймаутами проверяются без настоящего ожидания']
  ],
  blocks: [
    { id: 'd1', title: 'Блок 1. Чтение и пустые значения', refs: [{ t: 'Package database/sql', u: 'https://pkg.go.dev/database/sql' }, { t: 'Go: Querying for data', u: 'https://go.dev/doc/database/querying' }], steps: ['d1-1', 'd1-2', 'd1-3'] },
    { id: 'd2', title: 'Блок 2. Обход строк и курсор', refs: [{ t: 'sql.Rows', u: 'https://pkg.go.dev/database/sql#Rows' }], steps: ['d2-1', 'd2-2', 'd2-3', 'd2-4'] },
    { id: 'd3', title: 'Блок 3. Context в запросах', refs: [{ t: 'Go: Canceling in-progress operations', u: 'https://go.dev/doc/database/cancel-operations' }], steps: ['d3-1', 'd3-2'] },
    { id: 'd4', title: 'Блок 4. Транзакции', refs: [{ t: 'Go: Executing transactions', u: 'https://go.dev/doc/database/execute-transactions' }, { t: 'PostgreSQL: Serialization Failure Handling', u: 'https://www.postgresql.org/docs/16/mvcc-serialization-failure-handling.html' }], steps: ['d4-1', 'd4-2'] },
    { id: 'd5', title: 'Блок 5. Outbox по ступеням', refs: [{ t: 'PostgreSQL: SELECT … FOR UPDATE SKIP LOCKED', u: 'https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE' }], steps: ['d5-1', 'd5-2', 'd5-3', 'd5-4', 'd5-5'] }
  ]
};
