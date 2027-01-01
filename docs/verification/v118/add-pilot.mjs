// v118: the guide «Пилот в банке» (#/practice/pilot) — its text and the insertion into data/guides.js.
//
//   node docs/verification/v118/add-pilot.mjs            insert or replace the guide and its links
//   node docs/verification/v118/add-pilot.mjs --check    does data/guides.js still have this text
//
// Later changes go straight into data/guides.js. The assignment itself is PILOT.md in the bank (branch pilot/start);
// check-pilot.mjs compares the guide on the site with it.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const file = resolve(root, 'data/guides.js');

// Two lines: on a phone the name of the group stays on the screen.
const run = (group, extra = '-count=1') => `go test -race ${extra} -tags "integration pilot" \\\n  -run '${group}' ./test/integration/...`;
const LEVELS = ['где смотреть', 'какой приём и почему', 'решение словами'];
const kata = (id, title, minutes, { hints, ...rest }) => ({
  id, title: `${title} · ${minutes} мин`, ...rest,
  hints: hints.map((text, i) => ({ title: `Подсказка ${i + 1} · ${LEVELS[i]}`, text }))
});
const tests = (group, extra) => ({ label: 'Проверка', text: run(group, extra) });

export const PILOT = {
  title: 'Пилот в банке: две возможности в чужом коде',
  week: 11,
  intro: [
    'Pinkponies Bank — банк из трёх сервисов, и писал его не ты. За неделю в него нужно добавить две возможности: мгновенный перевод между счетами и нового клиента, о котором через Kafka узнаёт другой сервис. Работать по правилам этого кода и не сломать его гарантий.',
    'Работа разбита на каты. У каждой своя группа готовых тестов: сначала они падают, к концу каты проходят. Подсказки открываются по одной, эталон — после своих зелёных тестов. То же условие по-английски лежит в репозитории банка, в `PILOT.md`. В редакторе подсказки там видны сразу, поэтому читай их здесь.'
  ],
  sections: [
    {
      id: 'start',
      title: 'Как начать',
      paragraphs: [
        'Нужны Docker и Go 1.24 или новее. Тесты сами поднимают PostgreSQL и Redpanda — это брокер, совместимый с Kafka. Первый прогон скачивает образы, поэтому сделай его до первой правки.'
      ],
      code: {
        label: 'Команды: своя ветка и первый прогон',
        text: 'git clone https://github.com/aleksbeloushkin-srb/pinkponies-bank.git\ncd pinkponies-bank\ngit switch --no-track -c my-pilot origin/pilot/start\n\nmake test               # без Docker\nmake test-integration   # PostgreSQL и Redpanda в Docker\nmake lint'
      },
      doneWhen: 'все три проверки прошли до первой правки'
    },
    {
      id: 'how',
      title: 'Как проходить каты',
      paragraphs: [
        'Тесты ходят в ledger через настоящий gRPC и смотрят на то, что видит клиент: коды, причины отказов, повторы. Ещё они проверяют состояние базы. Имена внутри сервиса выбирай сам; те, что нужны тестам, названы в условии.',
        'Тесты пилота не меняй. Остальные тесты банка правь вместе с кодом: новый метод интерфейса или новая зависимость сервиса должны дойти до фейков и до `newLedgerEnv` в `test/integration/ledger_test.go`, иначе эти тесты сломаются.',
        'В первом пилоте каты мелкие, во втором крупнее, а последний шаг — без разбивки. Если группа следующей каты уже зелёная, ты сделал её по дороге: убедись, что можешь объяснить почему, и иди дальше. Можно и целиком: прочитай пилот и сразу включи всю его группу.'
      ],
      rows: [
        { cmd: run('TestPilot1Step3'), what: 'одна ката' },
        { cmd: run('TestPilot1'), what: 'весь пилот' },
        { cmd: 'make test && make test-integration && make lint', what: 'проверки самого банка; тесты пилота в них не входят, их включает тег `pilot`' }
      ]
    },
    {
      id: 'p1',
      title: 'Пилот 1. Мгновенный перевод',
      paragraphs: [
        'Новая операция ledger `Transfer`: сумма сразу переходит между двумя клиентскими счетами в одной валюте. Одна сбалансированная проводка, без холда и без проверки риска. Сага в transfers работает как раньше.',
        'Уже готово: RPC `Transfer`, его сообщения и вид операции `TRANSACTION_KIND_INTERNAL` в `api/proto/ledger/v1/ledger.proto`, сгенерированный код и тесты `test/integration/pilot_transfer_test.go`. Пока нет обработчика, любой вызов отвечает `Unimplemented`.'
      ],
      listTitle: 'Что проверяют тесты',
      list: [
        'Перевод идёт между двумя разными клиентскими счетами в валюте запроса, сумма больше нуля.',
        'Ошибка в запросе — `InvalidArgument`. Нет счёта — `NotFound` с причиной `ACCOUNT_NOT_FOUND`. Не хватает денег — `FailedPrecondition` с `INSUFFICIENT_FUNDS`, не та валюта — `FailedPrecondition` с `CURRENCY_MISMATCH`. Отказ не оставляет ни операции, ни изменения баланса.',
        'Повтор с тем же ключом и тем же запросом — `AlreadyExists` и исходный `TransferResponse`, даже если балансы уже другие. Тот же ключ с другим запросом или ключ, который уже заняло списание по холду, — `InvalidArgument` с `IDEMPOTENCY_KEY_REUSED`.',
        'Одновременные встречные переводы между теми же счетами завершаются без взаимной блокировки. Одновременные вызовы с одним ключом дают одну операцию.',
        'После миграции прежняя версия сервиса продолжает работать: во время выкатки обе живут рядом.'
      ]
    },
    kata('p1-1', 'П1.1. Прочитать и спланировать', 60, {
      paragraphs: [
        'Прочитай `README.md`, `docs/ARCHITECTURE.md` и `docs/EXTENDING.md`, потом в `internal/ledger` — операции с холдами, журнал и хранилище на PostgreSQL. Напиши план на полстраницы: какие файлы тронешь, в каком порядке и какая готовая функция служит образцом для каждого шага.'
      ],
      doneWhen: 'в плане у каждого шага названа функция-образец',
      hints: [
        'Рецепт — раздел «A new ledger operation» в `docs/EXTENDING.md`. Ближайшая готовая операция — списание по холду, `CaptureHold`.'
      ]
    }),
    kata('p1-2', 'П1.2. Миграция', 20, {
      paragraphs: [
        'Научи таблицу `transactions` новому виду операции и добавь в неё колонку `request_hash`: она понадобится позже, для проверки повтора.'
      ],
      code: tests('TestPilot1Step2'),
      doneWhen: 'группа зелёная, и ты можешь сказать, почему прежняя версия сервиса работает с твоей схемой',
      hints: [
        'Таблица `transactions` и её проверки — в `internal/ledger/migrations/00001_init.sql`. Правила совместимости — раздел «Versioning» в `docs/EXTENDING.md`.',
        'Расширь существующую проверку, а не ставь вместо неё более узкую. Проверку, которая связывает вид операции с холдом, оставь. Новая колонка должна принимать строки от сервиса, который о ней не знает: во время выкатки он продолжает их вставлять.',
        'Удали проверку вида и верни её с тремя значениями. Отпечаток запроса — текстовая колонка, которая допускает `NULL`. Обратная миграция пусть падает, а не теряет переводы нового вида.'
      ]
    }),
    kata('p1-3', 'П1.3. Сквозной путь', 40, {
      paragraphs: ['Проведи один перевод от начала до конца: обработчик, сценарий, проводка.'],
      code: tests('TestPilot1Step3'),
      doneWhen: 'деньги перешли, операция вернулась с видом `INTERNAL` и без холда, книги сходятся',
      hints: [
        '`CaptureHold` в `internal/ledger/grpcapi/server.go` и в `internal/ledger/app/holds.go`, `Post` в `internal/ledger/journal.go`, `internal/ledger/grpcapi/convert.go`.',
        'Обработчик разбирает id и в одном месте превращает любую ошибку в статус. Сценарий идёт в одной транзакции базы: собирает сбалансированную проводку через `Post`, сохраняет её и оба баланса. Новому виду операции нужны имя в домене и соответствие в enum протокола.',
        'Новый метод у сервиса и в интерфейсе `Service` обработчиков, новая константа вида. `Post` с двумя сторонами и без холда, затем вставить операцию и сохранить оба счёта. В ответ — преобразованная операция.'
      ]
    }),
    kata('p1-4', 'П1.4. Отказы', 25, {
      paragraphs: ['Добавь отказы из списка «Что проверяют тесты».'],
      code: tests('TestPilot1Step4'),
      doneWhen: 'у каждого отказа верные код и причина, и после него ничего не остаётся',
      hints: [
        '`checkTransferAccounts` в `internal/ledger/app/holds.go`, `NewHold` в `internal/ledger/hold.go`, `internal/ledger/money.go`, `internal/ledger/grpcapi/errors.go`.',
        'Проверь запрос до транзакции и возьми проверки холдов, чтобы одна и та же ошибка получала один и тот же код. Прежде чем добавлять строку в таблицу ошибок, посмотри, какие доменные ошибки в ней уже есть.',
        'Сумма и «два разных счёта» — ошибки запроса, их находят до чтения строк. Вид счёта и валюту проверяет функция холдов. Нехватку денег находит `Post`, неизвестный счёт — блокировка строк.'
      ]
    }),
    kata('p1-5', 'П1.5. Идемпотентность', 30, {
      paragraphs: ['Сделай повтор безопасным: клиент, который не дождался ответа, пришлёт тот же запрос ещё раз.'],
      code: tests('TestPilot1Step5'),
      doneWhen: 'повтор возвращает исходную операцию, даже если баланс изменился, а тот же ключ с другим запросом отклонён',
      hints: [
        '`PlaceHold`, `replayHold` и `CaptureHold` в `internal/ledger/app/holds.go`, `requestHash` в `internal/ledger/app/keys.go`, `replayed` в `internal/ledger/grpcapi/errors.go`.',
        'Храни отпечаток запроса вместе с операцией. Повтор не должен снова проходить проверки счетов и денег, поэтому ключ ищут до них. У всех видов операций в журнале общее пространство ключей.',
        'Отпечаток — хеш от отправителя, получателя, суммы и валюты, он лежит рядом с операцией. Ключ нашёлся — сравни отпечатки: совпали — это повтор, разошлись — конфликт. На повтор обработчик отвечает `AlreadyExists` с исходным ответом.'
      ]
    }),
    kata('p1-6', 'П1.6. Конкурентность', 30, {
      paragraphs: ['Два теста бьют по одним и тем же счетам одновременно: встречные переводы и повторы с одним ключом.'],
      code: tests('TestPilot1Step6', '-count=3'),
      doneWhen: 'оба теста зелёные три раза подряд',
      hints: [
        'Комментарий пакета в `internal/ledger/app/service.go` («Lock order»), `LockAccounts` в `internal/ledger/postgres/store.go`, комментарий к `PlaceHold` про блокировку и ключ.',
        'Два перевода, которые блокируют одни и те же строки в разном порядке, могут попасть во взаимную блокировку; при едином порядке её не бывает. Два вызова с одним ключом, которые ищут ключ до блокировки, могут оба его не найти.',
        'Первым действием транзакции заблокируй оба счёта одним вызовом: он сортирует их по id. Ключ ищи после блокировки, потом проверяй и проводи.'
      ]
    }),
    kata('p1-7', 'П1.7. Свои тесты, линтер и рассказ', 30, {
      paragraphs: [
        'Рецепт банка просит ещё две вещи: новую операцию — в случайный тест инвариантов и в тесты конкурентности ledger. Добавь к ним свои юнит-тесты сценария на фейках.',
        'Если осталось время, проверь ещё один случай: один ключ одновременно приходит с двумя разными парами счетов.'
      ],
      code: {
        label: 'Проверка',
        text: `make test\nmake test-integration\n${run('TestPilot1')}\nmake lint`
      },
      doneWhen: 'всё зелёное, и ты за две минуты рассказываешь по-английски: в каком порядке блокируются строки, где ищется ключ и почему, кто проверяет баланс — код, база или оба',
      hints: [
        '`internal/ledger/app/invariant_test.go`, `internal/ledger/app/fakes_test.go`, `test/integration/ledger_test.go`.',
        'Добавь в случайную смесь перевод и повтор прошлого перевода: книги должны сходиться после каждого шага. Тест, который смешивает списания по холдам и переводы, покажет, что порядок блокировок у них общий.'
      ]
    }),
    {
      id: 'p2',
      title: 'Пилот 2. Клиент со счётом и событием',
      paragraphs: [
        'Новая операция ledger `CreateCustomer`. В одной транзакции она создаёт клиента, открывает его первый счёт — можно сразу с депозитом из казначейства, как `OpenAccount`, — и записывает событие `customer.created` в outbox ledger.',
        'Общий relay публикует событие в `customers.events`. Сервис notifications читает этот топик своей группой и присылает клиенту ровно одно приветствие, даже если событие пришло дважды.'
      ],
      listTitle: 'Уже готово',
      list: [
        'Relay и издатель Kafka вынесены из `internal/transfers` в `internal/platform/outbox` и `internal/platform/kafkapub`. Сервис transfers уже берёт их оттуда.',
        'RPC `CreateCustomer`, сообщение `Customer` и поле `Account.customer_id` в `api/proto/ledger/v1/ledger.proto`, сгенерированный код.',
        'Топики `customers.events` и `customers.events.dlq` в `docker-compose.yml`, тесты `test/integration/pilot_customers_test.go`.',
        'Две точки, которые тесты вызывают снаружи: `NewOutbox` в `internal/ledger/postgres` с методами `Claim`, `MarkPublished`, `Release` и `Customers()` у сервиса в `internal/notifications/app`. Имена и сигнатуры сохрани, внутри всё твоё.'
      ],
      code: {
        label: 'Тело события',
        text: '{\n  "id": "…",\n  "type": "customer.created",\n  "schema_version": 1,\n  "occurred_at": "…",\n  "customer": {"id": "…", "name": "…", "account_id": "…", "currency": "…"}\n}'
      },
      rowsTitle: 'Что ещё зафиксировано тестами',
      rows: [
        { cmd: 'customers.events', what: 'ключ записи — id клиента, заголовки `event-id` и `event-type`, как у `transfers.events`' },
        { cmd: 'outbox', what: 'таблица ledger той же формы, что у transfers: `id`, `event_id`, `aggregate_id`, `type`, `payload`, `created_at`, `published_at`, `claimed_until`' },
        { cmd: 'accounts.customer_id', what: 'ссылка на клиента, допускает `NULL`' },
        { cmd: 'customer_welcome', what: 'вид уведомления' }
      ]
    },
    kata('p2-1', 'П2.1. Миграции и контракт события', 45, {
      paragraphs: [
        'Миграция ledger: таблица `customers`, ссылка на неё `accounts.customer_id` и собственная таблица `outbox`.',
        'Контракт `customers.events` — новый пакет в `api/events` с `Validate`, `Encode` и `Decode`. К нему юнит-тесты: эталонное тело, проверки полей, неизвестные поля не мешают. Группа проверяет только миграцию, контракт — твои тесты.'
      ],
      code: tests('TestPilot2Step1'),
      doneWhen: 'группа зелёная, твой тест закрепляет формат события эталонным телом, и ты одной фразой объясняешь, почему `customer_id` допускает `NULL`',
      hints: [
        'Таблица `outbox` — в конце `internal/transfers/migrations/00001_init.sql`, стиль миграции ledger — твоя миграция из пилота 1. Образец контракта — `api/events/v1/events.go` и `api/events/v1/events_test.go`: имена топиков, `SchemaVersion`, `Types`, `ErrInvalid`, `ErrUnknownType`, `TestGoldenBody`. Совместимость — раздел «Versioning» в `docs/EXTENDING.md`.',
        'Во время выкатки прежняя версия сервиса открывает счета и ничего не знает о клиентах, поэтому ссылка принимает `NULL`. Форму outbox скопируй: общий relay и его `Store` уже на ней работают. В контракте сначала реши, что значит неизвестная версия схемы, и только потом — неизвестный тип. Незнакомый тип потребитель пропускает: отправитель мог добавить его раньше. Незнакомая версия — негодное сообщение, её место в DLQ. Поэтому версию проверяют первой.'
      ]
    }),
    kata('p2-2', 'П2.2. Клиент, счёт и событие в одной транзакции', 90, {
      paragraphs: [
        'Сценарий `CreateCustomer` в `internal/ledger/app` и его обработчик gRPC. Проверь запрос, затем в одной транзакции вставь клиента, открой первый счёт логикой `OpenAccount` и запиши событие в outbox. Повтор по ключу возвращает тех же клиента и счёт и ничего не записывает; тот же ключ с другим запросом — `IDEMPOTENCY_KEY_REUSED`. Юнит-тесты — на фейках.',
        'Группа проверяет успешный путь со строкой outbox, повторы, отказы и «всё или ничего»: триггер теста не даёт записать событие, и тогда от этого клиента не должно остаться ничего.'
      ],
      code: tests('TestPilot2Step2'),
      doneWhen: 'группа и твои юнит-тесты зелёные под `-race`, `make test` зелёный вместе с архитектурными тестами банка, и ты объясняешь, почему событие пишется в той же транзакции, а не после коммита',
      hints: [
        '`OpenAccount` и `deposit` в `internal/ledger/app/accounts.go`. `InsertAccount` с `ON CONFLICT DO NOTHING` в `internal/ledger/postgres/store.go`. `Record` в `internal/transfers/postgres/outbox.go` кодирует доменное событие контрактом на границе. `pkg/txctx/txctx.go` — что делает `Run`, когда транзакция уже есть в `ctx`. `internal/ledger/app/fakes_test.go` — хранилище в памяти и его откат.',
        'Первой вставь строку клиента с `ON CONFLICT (idempotency_key) DO NOTHING`. Одновременный вызов с тем же ключом ждёт на уникальном индексе, пока первый не зафиксируется, а потом читает его строку: это повтор, без второго счёта и второго события. Счёт открывай внутри того же `Run`: он присоединится к транзакции, и сбой в любом месте откатит всё. Ключ счёта выведи из ключа клиента, а «счёт уже есть» считай конфликтом. Новый порт для outbox станет обязательным в `NewService`: передай его везде, где собирают сервис, — в бинаре, фейках и интеграционном окружении. Лишний импорт покажет `internal/archtest`.'
      ]
    }),
    kata('p2-3', 'П2.3. Хранилище outbox, relay и потребитель', 120, {
      paragraphs: [
        'Три части. Хранилище outbox ledger: `Claim`, `MarkPublished`, `Release`. Relay — необязательная роль `cmd/ledger` со своей конфигурацией, по умолчанию выключена. В notifications — обработчик `customers.events` с дедупликацией по id события в одной транзакции с уведомлением и отдельный потребитель в `cmd/notifications`: своя группа, свой топик DLQ.',
        'Приветствие не связано с переводом, а `transfer_id` объявлен `NOT NULL` и в `processed_events`, и в `notifications`, и обязателен в REST-контракте ленты. Реши, что с этим делать, и запиши решение с причиной в конец `PILOT.md`.',
        'Группа проверяет, что relay публикует событие с ключом клиента и отмечает его, а неотмеченное после аренды публикует снова под тем же id. Весь путь в одном процессе заканчивается одним приветствием. Негодное сообщение и незнакомая версия схемы уходят в DLQ, а при сбое базы сообщение повторяют: не отправляют в DLQ и не фиксируют. Сами бинари группа не запускает: как собраны `cmd/ledger` и `cmd/notifications`, впервые покажет `make e2e`.'
      ],
      code: tests('TestPilot2Step3'),
      doneWhen: 'группа зелёная под `-race`, `make test-integration` и `make lint` чистые, решение про `transfer_id` записано, и ты говоришь, в каком порядке выкатывать сервисы и почему',
      hints: [
        '`internal/transfers/postgres/outbox.go` — `Claim` одним запросом, `MarkPublished`, `Release`, `Ready`. `cmd/transfers/main.go` и `cmd/transfers/config.go` — как собрана и проверена роль relay. `internal/notifications/app/service.go` — `HandleEvent`, `decode` и транзакция с `MarkProcessed`. `internal/notifications/consumer/consumer.go` — правила в комментарии пакета. `cmd/notifications/main.go` — как собран потребитель. `test/integration/notifications_test.go` — `TestConsumerOffsetNotCommittedOnFailure`.',
        'Используй готовое, а не копируй: общие relay и потребитель уже умеют аренду, порядок, повторы и DLQ, с тебя — `Store` и `Handler`. В обработчике всё, что не так с сообщением, — `notifications.ErrInvalidEvent`. Всё, что не так вокруг, например с базой, — обычная ошибка: её повторяют, пока не получится. Дедуплицируй по id события в той же транзакции, что сохраняет уведомление: иначе сбой между ними потеряет или удвоит приветствие. Два потребителя в одном процессе регистрируют одинаковые имена метрик — дай второму префикс. Для `processed_events` сравни свою таблицу с `transfer_id`, который допускает `NULL`. Подумай, что сделает прежняя версия notifications, если во время выкатки прочитает строку приветствия, и почему relay включают, только когда обновлены все потребители.'
      ]
    }),
    kata('p2-4', 'П2.4. Сценарий make e2e', 45, {
      paragraphs: [
        'Включи relay ledger в `docker-compose.yml`. Добавь сценарий в `scripts/e2e.sh`: создать клиента через gRPC API ledger (хватит `grpcurl` в контейнере, образ `fullstorydev/grpcurl`), дождаться ровно одного `customer_welcome` в ленте нового счёта, повторить вызов и убедиться, что он отвечает `AlreadyExists` и ничего не меняет.'
      ],
      code: { label: 'Проверка', text: 'make e2e' },
      doneWhen: '`make e2e` зелёный вместе с твоим сценарием',
      hints: [
        '`scripts/e2e.sh` — `eventually`, `expect`, `sql` и чтение ленты через `curl` и `jq`. Порт gRPC у сервиса `ledger` в `docker-compose.yml` уже открыт. `books_balanced` сверяет деньги клиентов с `customer_total`: депозит нового клиента надо к ней прибавить.',
        'У ledger только gRPC, и рефлексии нет: дай `grpcurl` файл proto. Контейнер в сети хоста Docker достанет до открытого порта. Результат проверяй по публичной ленте, а не по базе: клиент видит именно её.'
      ]
    }),
    {
      id: 'compare',
      title: 'Сверка с эталоном и рассказ',
      paragraphs: [
        'Эталоны лежат в двух ветках, по одной на пилот. Открывай каждый после своих зелёных тестов и закоммить перед этим своё решение.'
      ],
      code: {
        label: 'Команды: эталон и разница с твоим решением',
        text: 'git fetch origin\n\n# пилот 1\ngit diff origin/pilot/start origin/pilot/solution-1\ngit diff my-pilot origin/pilot/solution-1 -- internal test\n\n# пилот 2\ngit diff origin/pilot/solution-1 origin/pilot/solution\ngit diff my-pilot origin/pilot/solution -- api cmd internal scripts test'
      },
      listTitle: 'Что записать и рассказать',
      list: [
        'Где ты пошёл другим путём и почему — по каждому пилоту.',
        'Три отличия банковского ledger от своего, из недель 7–10: что выбрал банк, что ты и почему.',
        'Три минуты по-английски, «Walk me through a change you made in an unfamiliar codebase»: что нашёл, что повторил, где отступил от образца и почему.'
      ]
    },
    {
      id: 'last',
      title: 'Последний шаг: одним заходом · 30–45 мин',
      paragraphs: [
        'По желанию, после пилота 2. Разреши мгновенный перевод только между счетами одного клиента. Кат здесь нет, эталона тоже: тесты пишешь сам.'
      ],
      doneWhen: 'свои тесты показывают перевод между счетами одного клиента, отказ для разных клиентов и твоё решение про счёт без клиента',
      hints: [{ title: 'Подсказка', text: 'Подумай, где этому правилу место и что значит существующий счёт без клиента.' }]
    },
    {
      id: 'trouble',
      title: 'Если не запускается',
      rows: [
        { cmd: 'Unimplemented', what: 'во всех тестах пилота — так и должно быть, пока нет обработчика' },
        { cmd: 'rootless Docker not found', what: 'тесты не нашли Docker. Проверь, что он запущен; с colima укажи сокет: `export DOCKER_HOST=unix://$HOME/.colima/default/docker.sock`' },
        { cmd: 'reaper: … could not start container', what: 'Docker работает в виртуальной машине, и сокет внутри неё другой: `export TESTCONTAINERS_DOCKER_SOCKET_OVERRIDE=/var/run/docker.sock`' },
        { cmd: 'wait for readiness: context deadline exceeded', what: 'контейнер поднялся, но тест минуту не мог до него достучаться. Docker 24 даёт одному порту разные номера для IPv4 и IPv6, и colima иногда соединяет `localhost` с чужим портом. В тестах банка это исправлено; в своих сделай так же — `ipv4Only` в `test/integration/main_test.go`' },
        { cmd: 'export data version … is greater than maximum supported version', what: 'в `make lint`: твой Go новее, чем знает закреплённый staticcheck. Запусти линтер на прежнем: `GOTOOLCHAIN=go1.27.3 make lint`' }
      ]
    }
  ]
};

const TITLES = Object.fromEntries(PILOT.sections.map(s => [s.id, s.title]));
const label = id => `Пилот · ${TITLES[id].replace(/ · \d+(–\d+)? мин$/, '')}`;
export const LINKS = {
  'g-pilot': { guide: 'pilot', section: null, label: PILOT.title },
  ...Object.fromEntries(PILOT.sections.filter(s => !['p1', 'p2', 'how', 'trouble'].includes(s.id)).map(s => [`g-pilot-${s.id}`, { guide: 'pilot', section: s.id, label: label(s.id) }])),
  'g-pilot-trouble': { guide: 'pilot', section: 'trouble', label: 'Тесты в Docker: если не запускается' } // week 10 writes such tests too
};

// The house style of data/guides.js: bare keys, double quotes, a line per item.
const quote = value => JSON.stringify(value);
const flat = value => `{ ${Object.entries(value).map(([k, v]) => `${k}: ${v === null ? 'null' : quote(v)}`).join(', ')} }`;
function print(value, indent) {
  const pad = ' '.repeat(indent), inner = ' '.repeat(indent + 2);
  if (Array.isArray(value)) return `[\n${value.map(item => `${inner}${typeof item === 'object' && !('id' in item) ? flat(item) : print(item, indent + 2)}`).join(',\n')}\n${pad}]`;
  if (value !== null && typeof value === 'object') return `{\n${Object.entries(value).map(([k, v]) => `${inner}${k}: ${print(v, indent + 2)}`).join(',\n')}\n${pad}}`;
  return typeof value === 'number' ? String(value) : quote(value);
}

// The pilot goes before the Docker guides: v115/docker.mjs keeps its own entries at the end of both objects.
export function build(source) {
  const before = (text, anchor, entry) => {
    if (text.split(anchor).length !== 2) throw Error(`data/guides.js: expected one ${anchor.trim()}`);
    return text.replace(anchor, () => `\n${entry},${anchor}`);
  };
  const without = source
    .replace(/\n {2}"pilot": \{\n[\s\S]*?\n {2}\},(?=\n {2}"docker-katas": \{)/, '')
    .replace(/\n {2}"g-pilot[^\n]*/g, '');
  const guides = before(without, '\n  "docker-katas": {', `  "pilot": ${print(PILOT, 2)}`);
  return before(guides, '\n  "g-docker": {', Object.entries(LINKS).map(([id, link]) => `  ${quote(id)}: ${flat(link)}`).join(',\n'));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const source = readFileSync(file, 'utf8'), built = build(source);
  if (process.argv[2] === '--check') {
    if (built !== source) { console.error('data/guides.js differs: run node docs/verification/v118/add-pilot.mjs'); process.exit(1); }
    console.log('data/guides.js matches');
  } else {
    writeFileSync(file, built);
    console.log(`written: ${PILOT.sections.length} sections, ${Object.keys(LINKS).length} links`);
  }
}
