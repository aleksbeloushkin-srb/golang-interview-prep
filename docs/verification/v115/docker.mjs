// Builds the Docker track (data/tracks.js) and its guide (data/guides.js) from the texts below and the verified files in
// docs/verification/fixtures/docker, fixtures/compose and fixtures/build (verify.sh in each). Run from the repository root: node docs/verification/v115/docker.mjs
// A second run replaces what the first one wrote; --check only compares and fails when the data is out of date.
import { readFileSync, writeFileSync } from 'node:fs';

const FIXTURES = 'docs/verification/fixtures/docker', COMPOSE = 'docs/verification/fixtures/compose', BUILD = 'docs/verification/fixtures/build';
const code = (name, folder = FIXTURES) => readFileSync(`${folder}/${name}`, 'utf8').replace(/\n+$/, '');
const file = (name, from = name, folder = FIXTURES) => ({ name, code: code(from, folder) });
const WHEN = 'вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose';
const WHEN_COMPOSE = 'вне дней плана; начни перед четвергом недели 7 — там Compose с PostgreSQL стоит в плане';
const WHEN_BUILD = 'вне дней плана; после блока Compose — сервис заметок оттуда';

const DOCS = {
  multistage: { t: 'Docker: Multi-stage builds', u: 'https://docs.docker.com/build/building/multi-stage/' },
  reference: { t: 'Dockerfile reference', u: 'https://docs.docker.com/reference/dockerfile/' },
  distroless: { t: 'GoogleContainerTools/distroless', u: 'https://github.com/GoogleContainerTools/distroless' },
  context: { t: 'Docker: Build context, .dockerignore', u: 'https://docs.docker.com/build/concepts/context/#dockerignore-files' },
  secrets: { t: 'Docker: Build secrets', u: 'https://docs.docker.com/build/building/secrets/' },
  tzdata: { t: 'Package time/tzdata', u: 'https://pkg.go.dev/time/tzdata' },
  stop: { t: 'docker container stop', u: 'https://docs.docker.com/reference/cli/docker/container/stop/' },
  order: { t: 'Compose: порядок запуска', u: 'https://docs.docker.com/compose/how-tos/startup-order/' },
  services: { t: 'Compose file reference: services', u: 'https://docs.docker.com/reference/compose-file/services/' },
  composeSecrets: { t: 'Compose: секреты', u: 'https://docs.docker.com/compose/how-tos/use-secrets/' },
  postgres: { t: 'Образ postgres: том, init-скрипты, пароль из файла', u: 'https://hub.docker.com/_/postgres' },
  init: { t: 'Compose: pre_start — после своего решения', u: 'https://docs.docker.com/compose/how-tos/init-containers/' },
  cache: { t: 'Docker: Optimize cache usage in builds', u: 'https://docs.docker.com/build/cache/optimize/' },
  mounts: { t: 'Dockerfile reference: RUN --mount', u: 'https://docs.docker.com/reference/dockerfile/#run---mount' },
  target: { t: 'Docker: остановиться на нужном этапе, --target', u: 'https://docs.docker.com/build/building/multi-stage/#stop-at-a-specific-build-stage' },
  apt: { t: 'Docker: Best practices, apt-get', u: 'https://docs.docker.com/build/building/best-practices/#apt-get' },
  vendor: { t: 'Go Modules Reference: Vendoring', u: 'https://go.dev/ref/mod#vendoring' },
  privateModules: { t: 'Go Modules Reference: Private modules', u: 'https://go.dev/ref/mod#private-modules' },
  cgo: { t: 'Command cgo', u: 'https://pkg.go.dev/cmd/cgo' }
};

const TRACK = {
  title: 'Трек: Docker для Go-сервиса',
  reviewFixture: [`${FIXTURES}/review/df12-1.Dockerfile`, `${FIXTURES}/review/df12-3.Dockerfile`, `${COMPOSE}/review/dc11.compose.yaml`, `${COMPOSE}/review/dc12.compose.yaml`, `${BUILD}/review/df12-2.Dockerfile`],
  intro: [
    'Набить руку на Dockerfile для Go: написать его с чистого листа за пять минут и за столько же найти ошибки в чужом. В каждой кате один и тот же маленький сервис и одно новое требование к образу.',
    'Проверка двойная. На странице — по тексту: что не так, в какой строке и чем это кончится. У себя — `check.sh`: он собирает образ, запускает контейнер и останавливает его. Сервис, проверка и эталоны — в справке «Каты на Docker».',
    'Блок 4 — про Compose: тот же подход, но сервису нужна база. Там своя проверка, `check-compose.sh`, и своя справка — «Каты на Compose».',
    'Блоки 5 и 6 — про сборку настоящего проекта: зависимости, приватный модуль, cgo, два сервиса из одного файла. Проверка — `check-build.sh`, справка — «Каты на сборку».'
  ],
  rules: [
    ['Без подсказок', 'файл пишешь с чистого листа; эталон в справке свёрнут — открой после своей попытки'],
    ['На время', '5–15 минут на кату; когда DF1 получается за 3 минуты, круг пройден'],
    ['Готово, когда', 'скрипт блока — `check.sh`, `check-compose.sh` или `check-build.sh` — пишет «Готово: всё сошлось», а на вопрос каты есть ответ одним предложением'],
    ['Правила и сборка', 'проверка по тексту не собирает образ: она может пропустить ошибку, которую найдёт `check.sh`'],
    ['Вариация', 'после решения — одно изменённое условие из шага; несколько вариаций ломают образ нарочно, чтобы увидеть ошибку своими глазами']
  ],
  versionsTitle: 'Образы и сборщик: что проговорить',
  versions: [
    ['Сборщик', 'без плагина `buildx` команда `docker build` работает старым сборщиком и пишет `DEPRECATED`. Каты первых четырёх блоков собирает и он; `RUN --mount`, `COPY --chmod` и `<Dockerfile>.dockerignore` умеет только BuildKit'],
    ['`golang:1.27-alpine` и `golang:1.27`', 'в первом нет C-компилятора, и cgo там выключен сам: `go env CGO_ENABLED` — 0. Во втором, на Debian, — 1'],
    ['distroless', '`static-debian13:nonroot` запускает процесс под uid 65532, тот же образ без тега — под root'],
    ['Размер образа', '`docker images` в Docker 24 показывает у DF1 9 МБ, в Docker 29 — 16: новые версии хранят и считают образы иначе. Сравнивай размеры на одной версии'],
    ['`-tags timetzdata`', 'встраивает базу часовых поясов в бинарь, это около 450 КБ; то же делает `import _ "time/tzdata"`']
  ],
  blocks: [
    {
      id: 'f0', title: 'Блок 0. Окружение',
      steps: [
        {
          id: 'f0-1', label: 'D0', title: 'Docker отвечает, сервис для кат запускается', whenRU: 'один раз, перед первой катой',
          doneWhen: '`docker version` показывает и клиента, и сервер; `main.go`, `go.mod` и `check.sh` лежат в папке `docker` твоего go-prep; `go run .` отвечает на `curl localhost:8080/version` словом `dev`, а `Ctrl+C` останавливает его строкой `stopped cleanly`. С блока 5 нужен ещё плагин: `docker buildx version` печатает его версию',
          links: ['g-docker-run', 'g-docker-svc', 'g-build-run'],
          refs: [DOCS.reference]
        }
      ]
    },
    {
      id: 'f1', title: 'Блок 1. Основа', refs: [DOCS.multistage, DOCS.distroless],
      steps: [
        {
          id: 'f1-1', label: 'DF1', title: 'Многоэтапная сборка за пять минут', minutes: 10, whenRU: WHEN,
          doneWhen: '`sh check.sh df1` сходится: образ меньше 20 МБ, процесс не root, оболочки нет, `docker stop` не ждёт. Сказано, что уходит вместе с первым этапом и почему бинарь собран с `CGO_ENABLED=0`',
          variation: 'собери тот же сервис на `golang:1.27` (Debian) без `CGO_ENABLED=0`. Контейнер упадёт с `exec /svc: no such file or directory`, хотя файл на месте. Найди, какого файла не хватает на самом деле',
          sayEN: 'The first stage has the compiler and the sources. The final stage is distroless static plus the binary, so the image is about nine megabytes and has no shell. I build with CGO_ENABLED=0: the binary is static and needs no libc, which distroless static doesn’t have.',
          dockerfile: ['stages', 'tags', 'static', 'cgo', 'trim', 'user', 'exec'],
          links: ['g-docker-df1']
        },
        {
          id: 'f1-2', label: 'DF7', title: 'Версия в бинаре', minutes: 5, whenRU: WHEN,
          doneWhen: '`sh check.sh df7` сходится: `/version` отвечает тем, что пришло в `--build-arg VERSION=…`, а без аргумента — `dev`. Объяснено, почему `ARG` объявлен внутри этапа сборки, а не до первого `FROM`, и какие шаги пересоберутся при новой версии',
          variation: 'передай версию из `git describe --tags --always --dirty`: что покажет сервис, собранный с незакоммиченной правкой, и почему новый файл без `git add` версию не изменит?',
          dockerfile: ['stages', 'tags', 'static', 'cgo', 'trim', 'version', 'user', 'exec'],
          links: ['g-docker-df7'], refs: [{ t: 'Dockerfile reference: ARG и кэш сборки', u: 'https://docs.docker.com/reference/dockerfile/#impact-on-build-caching' }]
        },
        {
          id: 'f1-3', label: 'DF9', title: '`.dockerignore`', minutes: 10, whenRU: WHEN,
          doneWhen: '`sh check.sh df9` сходится: `.git`, `bin/` и файлы `.env` на любой глубине в сборку не попадают, а правка README не пересобирает сервис. Сказано, чем `*.env` отличается от `**/*.env`',
          variation: 'запиши тот же список наоборот: сначала `*`, потом `!main.go` и `!go.mod`. Когда так надёжнее и что случится с новым файлом `.go`?',
          links: ['g-docker-df9'], refs: [DOCS.context]
        },
        {
          id: 'f1-4', label: 'DF3', title: 'scratch: всё принести самому', minutes: 15, whenRU: WHEN,
          doneWhen: '`sh check.sh df3` сходится. Названы четыре вещи, которые distroless давал даром, — сертификаты, часовые пояса, `/tmp` и пользователь — и что случится без каждой',
          variation: 'допиши в сервис запрос на любой адрес по HTTPS и убери сертификаты: ошибка будет `x509: certificate signed by unknown authority`. Потом реши, что взял бы для своего сервиса — scratch или distroless — и почему',
          sayEN: 'Scratch is empty: no CA certificates, no time zone database, no /tmp and no users. I copy the certificates, embed the zones with the timetzdata tag, add a writable /tmp and run as a numeric UID. For most services distroless gives the same for about two more megabytes.',
          dockerfile: ['tags', 'scratch', 'cgo', 'trim', 'certs', 'zones', 'tmp', 'user', 'exec'],
          links: ['g-docker-df3'], refs: [DOCS.tzdata]
        }
      ]
    },
    {
      id: 'f3', title: 'Блок 2. Процесс в контейнере', refs: [DOCS.stop],
      steps: [
        {
          id: 'f3-1', label: 'DF4', title: 'Остановка без SIGKILL', minutes: 10, whenRU: WHEN,
          doneWhen: 'дано: `docker stop` ждёт 10 секунд, код выхода 137. После правки `sh check.sh df4` сходится: сервис останавливается сам, код 0. Показано через `docker top`, кто был первым процессом до правки и кто стал после',
          variation: 'убери скрипт и напиши `ENTRYPOINT /svc` строкой, сначала на `debian:13-slim`, потом на `alpine:3.22`. На Debian сигнал теряется, на Alpine нет: там оболочка заменяет себя последней командой. Почему на это нельзя полагаться?',
          sayEN: 'Docker sends SIGTERM to PID 1. If PID 1 is a shell that doesn’t exec the service, the signal stops there: after ten seconds Docker sends SIGKILL, and the exit code is 137. So I use the exec form, or I put exec on the last line of the entrypoint script.',
          links: ['g-docker-df4', 'c59', 'p-shutdown']
        },
        {
          id: 'f3-2', label: 'DF5', title: 'Healthcheck без оболочки', minutes: 10, whenRU: WHEN,
          doneWhen: '`sh check.sh df5` сходится: контейнер `healthy` за несколько секунд. Сказано, почему проверку делает сам бинарь и кто смотрит на результат: Compose ждёт его в `depends_on` с `condition: service_healthy`, а Kubernetes читает свои пробы, не `HEALTHCHECK`',
          variation: 'убери `--interval`: контейнер станет `healthy` только через полминуты. Почему, и сколько тогда простоит всё, что его ждёт?',
          dockerfile: ['stages', 'tags', 'static', 'cgo', 'user', 'exec', 'health'],
          links: ['g-docker-df5', 'c59'], refs: [{ t: 'Dockerfile reference: HEALTHCHECK', u: 'https://docs.docker.com/reference/dockerfile/#healthcheck' }]
        }
      ]
    },
    {
      id: 'f7', title: 'Блок 3. Ревью чужого Dockerfile', refs: [DOCS.secrets],
      steps: [
        {
          id: 'f7-1', label: 'DF12.1', title: 'Всё в одном образе', minutes: 15, whenRU: WHEN,
          doneWhen: 'найдены все пять проблем, у каждой названо последствие; исправленный файл проходит проверку по правилам и `sh check.sh df1`',
          variation: 'запусти файл как есть и останови: сколько ждёт `docker stop` и почему?',
          dockerfile: ['stages', 'tags', 'static', 'cgo', 'trim', 'copy', 'user', 'exec'],
          links: ['g-docker-df1'],
          review: [{
            title: 'пять проблем',
            question: 'Файл собирается, сервис отвечает. Найди пять проблем: четыре скажутся на проде, одна запутает того, кто читает файл.',
            code: code('review/df12-1.Dockerfile'),
            answer: '1) Один этап: в образе остались компилятор и исходники, он весит около гигабайта вместо 9 МБ. 2) `golang:latest`: завтра под тегом окажется другая версия Go. 3) `ADD` вместо `COPY`: здесь результат тот же, но `ADD` умеет распаковать архив, названный источником, и скачать по адресу — читатель ищет подвох. 4) Нет `USER`: сервис работает от root. 5) `CMD ./svc` строкой: образ на Debian, первым процессом остаётся `/bin/sh`, `docker stop` ждёт 10 секунд и убивает сервис с кодом 137. При переносе в distroless понадобится ещё `CGO_ENABLED=0`: здесь cgo включён.'
          }]
        },
        {
          id: 'f7-2', label: 'DF12.3', title: 'Секреты и сигналы', minutes: 15, whenRU: WHEN,
          doneWhen: 'найдены все пять проблем; показано командой, где виден каждый из двух секретов; исправленный файл проходит проверку по правилам и `sh check.sh df5`',
          variation: 'перенеси `ARG` с токеном в этап сборки: из истории финального образа он исчезнет. Где он всё равно останется и чем его передают правильно?',
          dockerfile: ['stages', 'tags', 'static', 'cgo', 'secrets', 'user', 'exec', 'health'],
          links: ['g-docker-df5', 'c71'],
          review: [{
            title: 'пять проблем, два секрета',
            question: 'Сборка многоэтапная, версии на месте, пользователь не root. Найди пять проблем; для секретов назови команду, которой их достанут из готового образа.',
            code: code('review/df12-3.Dockerfile'),
            answer: '1) `ENV DB_PASSWORD`: пароль виден в `docker inspect` и у каждого процесса контейнера; его передают при запуске. 2) `ARG CONFIG_TOKEN` в финальном этапе: значение осталось в `docker history --no-trunc`; для сборки есть `RUN --mount=type=secret`. 3) `HEALTHCHECK` через `curl`: в `debian:13-slim` его нет, контейнер навсегда `unhealthy` с ошибкой `curl: not found`. 4) `ENTRYPOINT /svc` строкой на Debian: SIGTERM не доходит, 10 секунд ожидания и код 137. 5) Финальный образ — целый Debian: больше ста мегабайт, оболочка и пакетный менеджер, которых сервису не нужно.'
          }]
        }
      ]
    },
    {
      id: 'f8', title: 'Блок 4. Compose: сервис и база', refs: [DOCS.order, DOCS.services],
      steps: [
        {
          id: 'f8-1', label: 'DC1', title: 'Сервис и PostgreSQL с чистого листа', minutes: 15, whenRU: WHEN_COMPOSE,
          doneWhen: '`sh check-compose.sh dc1` сходится: `up --wait` возвращает 0, оба сервиса здоровы, app стартует с первого раза. Сказано, чем `depends_on` списком отличается от `condition: service_healthy`',
          variation: 'оставь `depends_on: [postgres]`: app упадёт с `connection refused`. Потом добавь ему `restart: always` — и `up` станет зелёным. Почему это хуже, чем падение?',
          sayEN: 'depends_on with a list only orders the start of containers; it doesn’t wait until the database accepts connections. So the database gets a health check, and the service waits for condition: service_healthy. Both have health checks, so the exit code of docker compose up --wait tells me if the stack is ready.',
          links: ['g-compose-dc1', 'g-docker-df5']
        },
        {
          id: 'f8-2', label: 'DC3', title: 'База здорова раньше времени', minutes: 10, whenRU: WHEN_COMPOSE,
          doneWhen: 'дано: healthcheck базы зелёный, а app всё равно падает с `connection refused`, но только на чистом томе. После правки `sh check-compose.sh dc3` сходится трижды подряд. Объяснено, что делает сервер, пока выполняет скрипты из `/docker-entrypoint-initdb.d`',
          variation: 'подожди секунд десять и запусти `up` ещё раз, не делая `down`: ошибка исчезнет. Почему её обычно находят в CI, а не у себя?',
          links: ['g-compose-dc3'], refs: [DOCS.postgres]
        },
        {
          id: 'f8-3', label: 'DC4', title: 'Миграция — одноразовый сервис', minutes: 15, whenRU: WHEN_COMPOSE,
          doneWhen: '`sh check-compose.sh dc4` сходится: таблица есть до первого запроса, а при упавшей миграции `up` возвращает ошибку и app не стартует. Названо условие, на котором это держится',
          variation: 'замени своё условие для `migrate` на `service_started` и сломай миграцию: app работает, `/notes` отвечает 500, а в логе app — `relation "notes" does not exist`. С Compose 5.3 для такой подготовки есть `pre_start`: прочитай, чем он удобнее отдельного сервиса',
          sayEN: 'Migrations are a one-shot service with the same image and another command. The app depends on it with condition: service_completed_successfully, so a failed migration stops the start: I get a non-zero exit code, not a running service without tables.',
          links: ['g-compose-dc4', 'c64'], refs: [DOCS.init]
        },
        {
          id: 'f8-4', label: 'DC5', title: 'Сколько ждать остановки', minutes: 15, whenRU: WHEN_COMPOSE,
          doneWhen: '`sh check-compose.sh dc5` сходится: отчёт на 15 секунд доходит до клиента, app выходит сам с кодом 0. Срок в `stop_grace_period` посчитан, а не угадан: названо, из чего он складывается',
          variation: 'поставь 5 секунд — меньше, чем таймаут `Shutdown` в коде (20). Какой из двух сработает первым и что увидит клиент?',
          sayEN: 'By default Compose sends SIGTERM, waits ten seconds and then sends SIGKILL. A request that takes fifteen seconds is cut, and the client gets an empty reply. So the grace period must be longer than the shutdown timeout in the code, and that one longer than the slowest request.',
          links: ['g-compose-dc5', 'c59', 'p-shutdown']
        },
        {
          id: 'f8-5', label: 'DC9', title: 'Где живут данные', minutes: 15, whenRU: WHEN_COMPOSE,
          doneWhen: '`sh check-compose.sh dc9` сходится: заметка переживает `down` и `up` и исчезает после `down -v`. Сказано, куда данные девались без именованного тома',
          variation: 'поменяй образ на `postgres:18-alpine`, не трогая том: база не поднимется и сама объяснит почему. Каким стал путь тома?',
          links: ['g-compose-dc9'], refs: [DOCS.postgres]
        },
        {
          id: 'f8-6', label: 'DC8', title: 'Пароль не в environment', minutes: 15, whenRU: WHEN_COMPOSE,
          doneWhen: '`sh check-compose.sh dc8` сходится: пароля нет ни в `docker inspect`, ни в `docker compose config`, а сервис и база его знают. Показано, где он лежит внутри контейнера',
          variation: 'сравни с `environment: { PASSWORD: "${PASSWORD}" }` и файлом `.env`: в git пароля нет. А где он всё ещё виден?',
          links: ['g-compose-dc8', 'c71'], refs: [DOCS.composeSecrets]
        },
        {
          id: 'f8-7', label: 'DC11', title: 'Ревью: стек, который «работает»', minutes: 15, whenRU: WHEN_COMPOSE,
          doneWhen: 'найдены все шесть проблем, у каждой названо последствие; исправленный файл проходит `dc1` и `dc8`',
          variation: 'подними файл как есть и посмотри `docker inspect --format {{.RestartCount}}` у app. Откуда такое число и почему `up` о нём молчит?',
          links: ['g-compose-dc1', 'g-compose-dc8'],
          review: [{
            title: 'шесть проблем',
            question: '`docker compose up -d` проходит, сервис отвечает. Найди шесть проблем и скажи, чем каждая кончится.',
            code: code('review/dc11.compose.yaml', COMPOSE),
            answer: '1) `depends_on` списком: app стартует раньше, чем база готова, и падает с `connection refused`. 2) `restart: always` это прячет: в опыте app упал три раза, прежде чем база ответила, а `up` сообщил об успехе. На проде перезапуск нужен, но вдобавок к ожиданию базы, а не вместо него. 3) `postgres:latest`: раз в год тег переезжает на новую основную версию, а данные прежней она не откроет — нужен `pg_upgrade` или дамп; с 18-й сменился и путь тома. 4) Пароль в `environment`: виден в `docker inspect` и в `docker compose config`. 5) `5432:5432` открывает всей сети базу, а `8080:8080` — сам app. Базе публикация не нужна: сервис ходит к ней по внутренней сети. А app для своей машины хватит `127.0.0.1:8080:8080`. 6) Нет ни одного healthcheck: `up --wait` ждёт запуска контейнеров, а не готовности. Ещё здесь нет миграции, срока остановки и тома с именем — это каты DC4, DC5 и DC9.'
          }]
        },
        {
          id: 'f8-8', label: 'DC12', title: 'Ревью: healthcheck есть, а стек не встаёт', minutes: 15, whenRU: WHEN_COMPOSE,
          doneWhen: 'найдены все шесть проблем; сказано, какие две не дают `up --wait` закончиться успехом, а какие ждут своего часа; исправленный файл проходит `dc4` и `dc5`',
          variation: 'исправь только то, из-за чего app выходит сразу, и подними снова: какая проблема станет следующей и как её показывает `docker inspect`?',
          links: ['g-compose-dc3', 'g-compose-dc4', 'g-compose-dc5'],
          review: [{
            title: 'шесть проблем',
            question: 'Автор прочитал про healthcheck и тома, но `docker compose up --wait` возвращает ошибку. Найди шесть проблем: две видны сразу, четыре — позже.',
            code: code('review/dc12.compose.yaml', COMPOSE),
            answer: 'Сразу: 1) `localhost` в `DATABASE_URL` — это сам контейнер app, а не база; внутри сети адрес — имя сервиса, `postgres`. 2) Healthcheck через `curl` строкой: в distroless нет ни оболочки, ни `curl`, контейнер навсегда `unhealthy`. Позже: 3) `pg_isready` без `-h` спрашивает сокет и на чистом томе отвечает «готово», пока сервер ещё выполняет скрипты. С `-h` ждать дольше, поэтому нужен и `retries`: без него база станет `unhealthy` после трёх неудач. 4) Файлы из `/docker-entrypoint-initdb.d` выполняются один раз, на пустом томе. Новая миграция до живой базы не дойдёт, для неё нужен отдельный сервис, как в DC4. 5) `container_name`: `up --scale app=2` откажется запускать вторую копию. Без него помешал бы порт 8080: на машине он один. 6) Нет `stop_grace_period`: запрос дольше 10 секунд оборвётся при каждой остановке. Ещё пароль в `environment` — это ката DC8.'
          }]
        }
      ]
    },
    {
      id: 'f2', title: 'Блок 5. Кэш и зависимости', refs: [DOCS.cache, DOCS.mounts],
      steps: [
        {
          id: 'f2-1', label: 'DF2', title: 'Правка за секунду, а не за двадцать', minutes: 20, whenRU: WHEN_BUILD,
          doneWhen: '`sh check-build.sh df2` сходится: после правки `main.go` ничего не скачивается, `go build` берёт готовые пакеты из кэша, новая зависимость скачивается одна. Сказано, чем слой с `go mod download` хуже и где он всё-таки нужен',
          variation: 'подключи кэш только к `go mod download`, а `go build` не трогай: он скачает все модули ещё раз. Куда делись те, что уже скачаны?',
          sayEN: 'A separate layer with go mod download is all or nothing: add one dependency and every module is fetched again, and the compiler still starts cold. A cache mount keeps modules and compiled packages between builds on one machine, so a one-line change rebuilds in about a second. On a clean CI runner the mount is empty, and there I still want the layer.',
          dockerfile: ['stages', 'modules', 'buildcache'],
          links: ['g-build-df2']
        },
        {
          id: 'f2-2', label: 'DF13', title: 'Сборка без сети', minutes: 10, whenRU: WHEN_BUILD,
          doneWhen: '`sh check-build.sh df13` сходится: образ собирается с `--network=none`. Названа цена: зависимости лежат в репозитории, у этого сервиса — 8 МБ, и обновляются отдельной командой',
          variation: 'сделай `go get golang.org/x/time` и больше ничего: сборка остановится с `inconsistent vendoring`. Почему это лучше, чем молча собрать старый код?',
          links: ['g-build-df13'], refs: [DOCS.vendor]
        },
        {
          id: 'f2-3', label: 'DF8', title: 'Приватный модуль, а токена нигде нет', minutes: 15, whenRU: WHEN_BUILD,
          doneWhen: '`sh check-build.sh df8` сходится: модуль скачан из закрытого прокси, а токена нет ни в `docker history` этапа сборки, ни в его файлах. Сказано, почему искать надо в этапе сборки, а не в финальном образе',
          variation: 'смени токен и собери ещё раз: шаг с секретом останется `CACHED`. Почему сборщик не заметил замены?',
          sayEN: 'The token goes in as a build secret: RUN --mount=type=secret gives one step a file that exists only while the step runs. A build argument would stay in the history of the build stage, and so would any file I wrote from the secret. The final image looks clean in both cases, so I check the build stage.',
          dockerfile: ['secretmount', 'secrets'],
          links: ['g-build-df8', 'c71'], refs: [DOCS.secrets, DOCS.privateModules]
        },
        {
          id: 'f2-4', label: 'DF14', title: 'cgo: кому нужна C-библиотека', minutes: 15, whenRU: WHEN_BUILD,
          doneWhen: '`sh check-build.sh df14` сходится: контейнер печатает версию zlib, образ меньше 30 МБ. Сказано, из какого образа берётся библиотека при статической сборке и из какого — при динамической',
          variation: 'собери динамически и запусти в `alpine:3.22`: версия zlib станет другой, хотя код и этап сборки прежние. Кто её теперь выбирает?',
          dockerfile: ['stages', 'linked'],
          links: ['g-build-df14'], refs: [DOCS.cgo]
        },
        {
          id: 'f2-5', label: 'DF12.2', title: 'Ревью: сборка, которая каждый раз начинается с нуля', minutes: 15, whenRU: WHEN_BUILD,
          doneWhen: 'найдены все шесть проблем, у каждой названа цена; исправленный файл проходит `sh check-build.sh df2`',
          variation: 'собери файл как есть, поправь `main.go` и собери ещё раз с `--progress=plain`: сколько шагов осталось `CACHED`?',
          dockerfile: ['modules', 'buildcache', 'packages', 'static', 'user', 'exec'],
          links: ['g-build-df2', 'g-docker-df9'], refs: [DOCS.apt],
          review: [{
            title: 'шесть проблем',
            question: 'Dockerfile сервиса заметок. Сборка проходит, но правка одной строки стоит полминуты. Найди шесть проблем; `.dockerignore` в проекте нет.',
            code: code('review/df12-2.Dockerfile', BUILD),
            answer: '1) `COPY . .` стоит раньше всего: любая правка сбрасывает каждый шаг ниже. В опыте после правки `main.go` заново прошли `apt-get update`, установка и `go mod download`. 2) `apt-get update` отдельным `RUN`: добавишь пакет — `update` останется из кэша, и искать его будут по старому списку. 3) Нет `.dockerignore`: в сборку едет `.git`, и каждый коммит сбрасывает `COPY`, даже если код не менялся. 4) Кэш у `go vet` закрывает папку, в которую модули только что скачал слой: на пустом кэше `go vet` качает их второй раз. 5) `rm -rf` отдельным `RUN` ничего не убирает: его слой — 0 байт, прежние на месте. 6) Финальный образ — целый Debian со списками apt: 142 МБ, а с distroless было бы 13. Пользователь там не root, но обновлять придётся весь Debian.'
          }]
        }
      ]
    },
    {
      id: 'f6', title: 'Блок 6. Dockerfile в проекте', refs: [DOCS.context, DOCS.target],
      steps: [
        {
          id: 'f6-1', label: 'DF18', title: 'Где лежит Dockerfile и что видит сборка', minutes: 10, whenRU: WHEN_BUILD,
          doneWhen: '`sh check-build.sh df18` сходится: образ собирается из корня проекта, а `.git`, `.env` и `deploy/prod.env` в сборку не попадают. Сказано, что такое контекст и почему `COPY ../go.mod` не поможет',
          variation: 'положи тот же список исключений в `deploy/.dockerignore`: сборка пройдёт без единого предупреждения. Что теперь лежит в образе этапа сборки?',
          links: ['g-build-df18', 'g-docker-df9']
        },
        {
          id: 'f6-2', label: 'DF6', title: 'Два сервиса из одного файла', minutes: 15, whenRU: WHEN_BUILD,
          doneWhen: '`sh check-build.sh df6` сходится: `--target api` и `--target worker` дают по образу с одним бинарём, и второй берёт готовую сборку первого. Сказано, что соберёт `docker build` без `--target`',
          variation: 'сделай иначе: один этап и `ARG SERVICE` с `go build ./cmd/$SERVICE`. Сколько раз теперь компилируется общий код и что меняет кэш из DF2?',
          dockerfile: ['targets'],
          links: ['g-build-df6']
        }
      ]
    }
  ]
};

const reference = (name, from) => [file(name, from)];
const GUIDE = {
  title: 'Каты на Docker: сервис, проверка, эталоны',
  intro: [
    'Файлы для трека «Docker для Go-сервиса». Сервис один на все каты, Dockerfile пишешь сам. Эталоны свёрнуты: открой их после своей попытки.',
    'Все файлы проверены настоящей сборкой: каждый эталон проходит `check.sh`, а каждое неправильное решение из шагов он отвергает.'
  ],
  sections: [
    {
      id: 'run', title: 'Как запустить',
      paragraphs: ['Папка `docker` лежит в твоём go-prep отдельным модулем: `go test ./...` из корня её не видит. Проверка собирает образ, запускает контейнер на порту 18080, останавливает и убирает его. Занят порт — `PORT=18090 sh check.sh df1`.'],
      code: { label: 'Команды из корня go-prep', text: 'mkdir -p docker && cd docker\n# положи сюда main.go, go.mod и check.sh из раздела «Сервис и проверка»\ndocker version\ngo run .            # в другом окне: curl localhost:8080/version\n\n# напиши Dockerfile и проверь его\nsh check.sh df1' }
    },
    {
      id: 'svc', title: 'Сервис и проверка',
      paragraphs: ['У сервиса две пробы, версия, медленный запрос на две секунды и адрес `/image`: он говорит, что процесс получил от образа, — сертификаты, часовые пояса, `/tmp`, пользователя.'],
      files: [file('main.go'), file('go.mod'), file('check.sh')]
    },
    { id: 'df1', title: 'DF1. Многоэтапная сборка', paragraphs: ['Напиши `Dockerfile`: сборка в `golang:1.27-alpine`, финальный образ — distroless static. Проверка — `sh check.sh df1`.'], solution: reference('Dockerfile', 'df1.Dockerfile') },
    { id: 'df7', title: 'DF7. Версия в бинаре', paragraphs: ['Сервис хранит версию в `main.version`. Передай её через `--build-arg VERSION=1.4.2`; без аргумента должно остаться `dev`. Проверка — `sh check.sh df7`.'], solution: reference('Dockerfile', 'df7.Dockerfile') },
    { id: 'df9', title: 'DF9. .dockerignore', paragraphs: ['Напиши `.dockerignore`. Проверка — `sh check.sh df9`: она берёт твой файл, кладёт рядом `.git`, `bin/`, `.env`, `deploy/prod.env` и README и смотрит, что доехало до сборки.'], solution: reference('.dockerignore', 'df9.dockerignore') },
    { id: 'df3', title: 'DF3. scratch', paragraphs: ['Возьми файл из DF1 и замени distroless на `scratch`. Сначала контейнер не запустится вовсе — прочитай почему. Потом посмотри на `/image`: сервис назовёт всё, чего ему не хватает. Верни это. Проверка — `sh check.sh df3`.'], solution: reference('Dockerfile', 'df3.Dockerfile') },
    {
      id: 'df4', title: 'DF4. Остановка без SIGKILL',
      paragraphs: ['Начни с этих двух файлов: сервис работает, но `docker stop` ждёт 10 секунд. Сделай скрипт исполняемым (`chmod +x entrypoint.sh`), запусти `sh check.sh df4` и найди причину. Правка — в одно слово, но сначала объясни её.'],
      files: [file('Dockerfile', 'df4.Dockerfile'), file('entrypoint.sh', 'wrong/entrypoint.sh')],
      solution: reference('entrypoint.sh')
    },
    { id: 'df5', title: 'DF5. Healthcheck', paragraphs: ['Добавь к файлу из DF1 проверку здоровья. Сервис умеет проверять себя сам: `/svc healthcheck` ходит на `/readyz` и возвращает код 0 или 1. Проверка — `sh check.sh df5`.'], solution: reference('Dockerfile', 'df5.Dockerfile') }
  ]
};

const stack = kata => [file('compose.yaml', `${kata}.compose.yaml`, COMPOSE)];
const COMPOSE_GUIDE = {
  title: 'Каты на Compose: сервис с базой, проверка, эталоны',
  intro: [
    'Файлы для блока Compose трека «Docker для Go-сервиса». Сервис хранит заметки в PostgreSQL, Dockerfile для него уже написан. Ты пишешь `compose.yaml`; эталоны свёрнуты.',
    'Все файлы проверены на живом Docker: каждый эталон проходит `check-compose.sh`, а неправильные варианты из шагов он отвергает.'
  ],
  sections: [
    {
      id: 'run', title: 'Как запустить',
      paragraphs: [
        'Папка `compose` в твоём go-prep — отдельный модуль. Проверка поднимает стек отдельным проектом `kata-compose` и убирает его вместе с томами; остальные контейнеры не трогает. Порт 8080 должен быть свободен.',
        'Папка должна лежать внутри домашнего каталога: виртуальная машина colima видит только его, и файл из `/tmp` в контейнере окажется пустым каталогом.'
      ],
      code: { label: 'Команды из корня go-prep', text: 'mkdir -p compose/migrations && cd compose\n# положи сюда файлы из раздела «Сервис с базой», 001_notes.sql — в migrations/\n# .dockerignore браузер сохраняет без точки, верни её: mv dockerignore .dockerignore\ngo vet ./...\n\n# напиши compose.yaml: сервисы называются postgres, app, а с DC4 — ещё migrate\nsh check-compose.sh dc1' }
    },
    {
      id: 'svc', title: 'Сервис с базой',
      paragraphs: ['Один бинарь, три команды: `serve`, `migrate` и `healthcheck`. Адрес базы — в `DATABASE_URL`; пароль можно передать файлом через `DATABASE_PASSWORD_FILE`. `/report` отвечает 15 секунд, остановка в коде ждёт до 20.'],
      files: [file('main.go', 'app/main.go', COMPOSE), file('go.mod', 'app/go.mod', COMPOSE), file('go.sum', 'app/go.sum', COMPOSE), file('001_notes.sql', 'app/migrations/001_notes.sql', COMPOSE), file('Dockerfile', 'app/Dockerfile', COMPOSE), file('.dockerignore', 'app/.dockerignore', COMPOSE), file('check-compose.sh', 'check-compose.sh', COMPOSE)]
    },
    { id: 'dc1', title: 'DC1. Сервис и PostgreSQL', paragraphs: ['Напиши `compose.yaml`: `postgres:17-alpine` и `app` из этой папки, порт 8080 — на `127.0.0.1`. У обоих healthcheck, app ждёт здоровую базу. `/notes` пока отвечает ошибкой 500: таблица появится в DC4.'], solution: stack('dc1') },
    {
      id: 'dc3', title: 'DC3. База здорова раньше времени',
      paragraphs: ['Начни с этих двух файлов. Скрипт инициализации работает четыре секунды, и на чистом томе app падает, хотя база уже `healthy`. Правка — в одной строке healthcheck.'],
      files: [file('compose.yaml', 'wrong/dc3-socket.compose.yaml', COMPOSE), file('init.sql', 'app/init.sql', COMPOSE)], solution: stack('dc3')
    },
    { id: 'dc4', title: 'DC4. Миграция', paragraphs: ['Добавь к DC1 сервис `migrate`: тот же образ, команда `migrate`. app стартует, только когда миграция закончилась успешно.'], solution: stack('dc4') },
    { id: 'dc5', title: 'DC5. Остановка', paragraphs: ['Возьми DC4. Проверка просит `/report` и через секунду останавливает app. Сделай так, чтобы отчёт дошёл.'], solution: stack('dc5') },
    { id: 'dc9', title: 'DC9. Данные', paragraphs: ['Возьми DC5 и сохрани данные базы между `down` и `up`.'], solution: stack('dc9') },
    { id: 'dc8', title: 'DC8. Пароль', paragraphs: ['Возьми DC9 и убери пароль из `environment`. Придумай новый, не короче 12 знаков: слова вроде `notes` или `password` есть в файле и сами по себе, проверка их не различит. Положи его в `secrets/db_password.txt`, а `secrets/` — в `.gitignore`. Образ `postgres` умеет читать пароль из файла: `POSTGRES_PASSWORD_FILE`.', 'База запоминает пароль, когда создаёт данные. Перед своим `up` сделай `down -v`: учебные заметки сотрутся. На живой базе пароль меняют командой `ALTER ROLE`.'], solution: stack('dc8') }
  ]
};

const built = (section, name = 'Dockerfile') => file(name, `${section}.Dockerfile`, BUILD);
const BUILD_GUIDE = {
  title: 'Каты на сборку: кэш, зависимости, проект',
  intro: [
    'Файлы для блоков 5 и 6 трека «Docker для Go-сервиса». У каждой каты своя папка, Dockerfile пишешь сам. Эталоны свёрнуты: открой их после своей попытки.',
    'Все файлы проверены настоящей сборкой: каждый эталон проходит `check-build.sh`, а каждое неправильное решение из шагов он отвергает.'
  ],
  sections: [
    {
      id: 'run', title: 'Как запустить',
      paragraphs: [
        'Проверка собирает в копии папки и твои файлы не меняет. Для DF8 она поднимает контейнер с прокси модулей и потом убирает его.',
        'Нужен плагин `buildx`. Docker Desktop и пакеты Docker для Linux ставят его сами; для colima на Mac — первые три команды.'
      ],
      code: { label: 'Команды из корня go-prep', text: 'brew install docker-buildx\nmkdir -p ~/.docker/cli-plugins\nln -sfn "$(brew --prefix)/opt/docker-buildx/bin/docker-buildx" ~/.docker/cli-plugins/docker-buildx\ndocker buildx version\n\nmkdir -p build && cd build\ncp -R ../compose notes      # сервис заметок из блока Compose\nmkdir -p private/proxy zlib project/cmd/api project/cmd/worker project/deploy\n# положи сюда check-build.sh, остальные файлы — из разделов кат\nsh check-build.sh df2' },
      files: [file('check-build.sh', 'check-build.sh', BUILD)]
    },
    { id: 'df2', title: 'DF2. Кэш зависимостей', paragraphs: ['Папка `notes`, Dockerfile там уже есть: модули скачивает отдельный слой. Но правка `main.go` всё равно компилирует всё с нуля, а новая зависимость заново скачивает все остальные. Сделай так, чтобы правка собиралась около секунды, а новая зависимость скачивалась одна. Проверка — `sh check-build.sh df2`.'], solution: [built('df2')] },
    { id: 'df13', title: 'DF13. Без сети', paragraphs: ['Та же папка `notes`. Сделай так, чтобы образ собирался с `docker build --network=none`: так бывает там, где у сборки нет выхода наружу. Зависимости придётся положить в проект, командой `go` у себя на машине. Проверка — `sh check-build.sh df13`; кэш из DF2 она отключает.'], solution: [built('df13')] },
    {
      id: 'df8', title: 'DF8. Приватный модуль',
      paragraphs: [
        'Папка `private`. Сервис берёт модуль `corp.example/greeting` из закрытого прокси. Токен — часть адреса, как у облачных реестров: `http://…/<токен>`. Проверка поднимает этот прокси из `private/proxy/proxy.go` и передаёт адрес секретом `goproxy`. Отдай его Go как `GOPROXY`, и только на один шаг.',
        'Почему не логин и пароль: по `http` Go их не отправит — `refusing to pass credentials to insecure URL`. Проверка — `sh check-build.sh df8`.'
      ],
      files: [file('main.go', 'private/main.go', BUILD), file('go.mod', 'private/go.mod', BUILD), file('go.sum', 'private/go.sum', BUILD), file('proxy.go', 'private/proxy/proxy.go', BUILD)], solution: [built('df8')]
    },
    {
      id: 'df14', title: 'DF14. cgo',
      paragraphs: ['Папка `zlib`. Программа спрашивает версию у C-библиотеки. Собери её на `golang:1.27-alpine`: компилятор, заголовки и библиотеку ставит `apk add`. Финальный образ выбери сам, но компилятору в нём не место. Проверка — `sh check-build.sh df14`.'],
      files: [file('main.go', 'zlib/main.go', BUILD), file('go.mod', 'zlib/go.mod', BUILD)], solution: [built('df14')]
    },
    {
      id: 'df18', title: 'DF18. Где лежит Dockerfile',
      paragraphs: ['Папка `project`, в ней два сервиса: `cmd/api/api.go` и `cmd/worker/worker.go`. Напиши `deploy/Dockerfile` для `api` и сделай так, чтобы `.git`, `bin/` и файлы `.env` на любой глубине до сборки не доехали. Мест для списка исключений два, подойдёт любое. Проверка — `sh check-build.sh df18`.'],
      files: [file('go.mod', 'project/go.mod', BUILD), file('api.go', 'project/cmd/api/api.go', BUILD), file('worker.go', 'project/cmd/worker/worker.go', BUILD)], solution: [built('df18'), file('Dockerfile.dockerignore', 'df18.dockerignore', BUILD)]
    },
    { id: 'df6', title: 'DF6. Два сервиса', paragraphs: ['Дополни `deploy/Dockerfile` из DF18: этап `api`, этап `worker` и общая сборка для обоих. В каждом образе — только свой бинарь. Проверка — `sh check-build.sh df6`: второй сервис должен взять готовую сборку первого.'], solution: [built('df6')] }
  ]
};

const LINKS = {
  'g-docker': [null, 'Каты на Docker: сервис, проверка, эталоны'],
  'g-docker-run': ['run', 'Docker: как запустить каты'],
  'g-docker-svc': ['svc', 'Docker: сервис и check.sh'],
  'g-docker-df1': ['df1', 'DF1: задание и эталон'],
  'g-docker-df7': ['df7', 'DF7: задание и эталон'],
  'g-docker-df9': ['df9', 'DF9: задание и эталон'],
  'g-docker-df3': ['df3', 'DF3: задание и эталон'],
  'g-docker-df4': ['df4', 'DF4: файлы и эталон'],
  'g-docker-df5': ['df5', 'DF5: задание и эталон']
};
const COMPOSE_LINKS = {
  'g-compose': [null, 'Каты на Compose: сервис с базой, проверка, эталоны'],
  'g-compose-dc1': ['dc1', 'DC1: задание и эталон'],
  'g-compose-dc3': ['dc3', 'DC3: файлы и эталон'],
  'g-compose-dc4': ['dc4', 'DC4: задание и эталон'],
  'g-compose-dc5': ['dc5', 'DC5: задание и эталон'],
  'g-compose-dc9': ['dc9', 'DC9: задание и эталон'],
  'g-compose-dc8': ['dc8', 'DC8: задание и эталон']
};

const BUILD_LINKS = {
  'g-build': [null, 'Каты на сборку: кэш, зависимости, проект'],
  'g-build-run': ['run', 'Сборка: установка buildx и как запустить каты'],
  'g-build-df2': ['df2', 'DF2: задание и эталон'],
  'g-build-df13': ['df13', 'DF13: задание и эталон'],
  'g-build-df8': ['df8', 'DF8: файлы и эталон'],
  'g-build-df14': ['df14', 'DF14: файлы и эталон'],
  'g-build-df18': ['df18', 'DF18: файлы и эталон'],
  'g-build-df6': ['df6', 'DF6: задание и эталон']
};

/* --- Writing: one marked region per file, plain object literals in the style of the data --- */

const literal = (value, indent) => JSON.stringify(value, null, 2)
  .replace(/^(\s*)"(\w+)":/gm, '$1$2:')
  .split('\n').map((line, i) => (i ? indent + line : line)).join('\n');

// Puts `entry` before the closing line of an object, or replaces the entry with the same key.
function upsert(source, key, entry, opening) {
  const start = source.indexOf(opening);
  if (start < 0) throw Error(`no ${opening}`);
  const end = source.indexOf('\n};', start);
  let body = source.slice(start, end);
  const at = body.indexOf(`\n  "${key}":`);
  if (at >= 0) {
    const rest = body.slice(at + 1);
    const next = rest.slice(1).search(/\n  "[\w-]+":/);
    body = body.slice(0, at) + (next < 0 ? '' : `\n${rest.slice(next + 2)}`);
    body = body.replace(/,\s*$/, '');
  }
  return `${source.slice(0, start)}${body},\n  "${key}": ${entry}${source.slice(end)}`;
}

function build() {
  const tracks = upsert(readFileSync('data/tracks.js', 'utf8'), 'track-docker', literal(TRACK, '  '), 'const TRACKS = {');
  let guides = upsert(readFileSync('data/guides.js', 'utf8'), 'docker-katas', literal(GUIDE, '  '), 'const GUIDES = {');
  guides = upsert(guides, 'compose-katas', literal(COMPOSE_GUIDE, '  '), 'const GUIDES = {');
  guides = upsert(guides, 'build-katas', literal(BUILD_GUIDE, '  '), 'const GUIDES = {');
  for (const [guide, links] of [['docker-katas', LINKS], ['compose-katas', COMPOSE_LINKS], ['build-katas', BUILD_LINKS]]) {
    for (const [id, [section, label]] of Object.entries(links)) guides = upsert(guides, id, `{ guide: ${JSON.stringify(guide)}, section: ${JSON.stringify(section)}, label: ${JSON.stringify(label)} }`, 'const GUIDE_LINKS = {');
  }
  return { 'data/tracks.js': tracks, 'data/guides.js': guides };
}

for (const [path, text] of Object.entries(build())) {
  if (!process.argv.includes('--check')) writeFileSync(path, text);
  else if (readFileSync(path, 'utf8') !== text) {
    console.error(`${path} is out of date: run node docs/verification/v115/docker.mjs`);
    process.exitCode = 1;
  }
}
