// Builds the Docker track (data/tracks.js) and its guide (data/guides.js) from the texts below and the verified files in
// docs/verification/fixtures/docker (verify.sh). Run from the repository root: node docs/verification/v115/docker.mjs
// A second run replaces what the first one wrote; --check only compares and fails when the data is out of date.
import { readFileSync, writeFileSync } from 'node:fs';

const FIXTURES = 'docs/verification/fixtures/docker';
const code = name => readFileSync(`${FIXTURES}/${name}`, 'utf8').replace(/\n+$/, '');
const file = (name, from = name) => ({ name, code: code(from) });
const WHEN = 'вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose';

const DOCS = {
  multistage: { t: 'Docker: Multi-stage builds', u: 'https://docs.docker.com/build/building/multi-stage/' },
  reference: { t: 'Dockerfile reference', u: 'https://docs.docker.com/reference/dockerfile/' },
  distroless: { t: 'GoogleContainerTools/distroless', u: 'https://github.com/GoogleContainerTools/distroless' },
  context: { t: 'Docker: Build context, .dockerignore', u: 'https://docs.docker.com/build/concepts/context/#dockerignore-files' },
  secrets: { t: 'Docker: Build secrets', u: 'https://docs.docker.com/build/building/secrets/' },
  tzdata: { t: 'Package time/tzdata', u: 'https://pkg.go.dev/time/tzdata' },
  stop: { t: 'docker container stop', u: 'https://docs.docker.com/reference/cli/docker/container/stop/' }
};

const TRACK = {
  title: 'Трек: Docker для Go-сервиса',
  reviewFixture: [`${FIXTURES}/review/df12-1.Dockerfile`, `${FIXTURES}/review/df12-3.Dockerfile`],
  intro: [
    'Набить руку на Dockerfile для Go: написать его с чистого листа за пять минут и за столько же найти ошибки в чужом. В каждой кате один и тот же маленький сервис и одно новое требование к образу.',
    'Проверка двойная. На странице — по тексту: что не так, в какой строке и чем это кончится. У себя — `check.sh`: он собирает образ, запускает контейнер и останавливает его. Сервис, проверка и эталоны — в справке «Каты на Docker».'
  ],
  rules: [
    ['Без подсказок', 'файл пишешь с чистого листа; эталон в справке свёрнут — открой после своей попытки'],
    ['На время', '5–15 минут на кату; когда DF1 получается за 3 минуты, круг пройден'],
    ['Готово, когда', '`sh check.sh <ката>` пишет «Готово: всё сошлось», а на вопрос каты есть ответ одним предложением'],
    ['Правила и сборка', 'проверка по тексту не собирает образ: она может пропустить ошибку, которую найдёт `check.sh`'],
    ['Вариация', 'после решения — одно изменённое условие из шага; несколько вариаций ломают образ нарочно, чтобы увидеть ошибку своими глазами']
  ],
  versionsTitle: 'Образы и сборщик: что проговорить',
  versions: [
    ['Сборщик', 'без плагина `buildx` команда `docker build` работает старым сборщиком и пишет `DEPRECATED`. Каты этой части собирает и он, и BuildKit; `COPY --chmod` и `RUN --mount` умеет только BuildKit'],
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
          doneWhen: '`docker version` показывает и клиента, и сервер; `main.go`, `go.mod` и `check.sh` лежат в папке `docker` твоего go-prep; `go run .` отвечает на `curl localhost:8080/version` словом `dev`, а `Ctrl+C` останавливает его строкой `stopped cleanly`',
          links: ['g-docker-run', 'g-docker-svc'],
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
          variation: 'передай версию из `git describe --tags --always --dirty`: что покажет сервис, собранный с незакоммиченной правкой, и почему новый файл без `git add` версию не изменит',
          dockerfile: ['stages', 'tags', 'static', 'cgo', 'trim', 'version', 'user', 'exec'],
          links: ['g-docker-df7'], refs: [{ t: 'Dockerfile reference: ARG и кэш сборки', u: 'https://docs.docker.com/reference/dockerfile/#impact-on-build-caching' }]
        },
        {
          id: 'f1-3', label: 'DF9', title: '`.dockerignore`', minutes: 10, whenRU: WHEN,
          doneWhen: '`sh check.sh df9` сходится: `.git`, `bin/` и файлы `.env` на любой глубине в сборку не попадают, а правка README не пересобирает сервис. Сказано, чем `*.env` отличается от `**/*.env`',
          variation: 'запиши тот же список наоборот: сначала `*`, потом `!main.go` и `!go.mod`. Когда так надёжнее и что случится с новым файлом `.go`',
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
          variation: 'убери скрипт и напиши `ENTRYPOINT /svc` строкой, сначала на `debian:13-slim`, потом на `alpine:3.22`. На Debian сигнал теряется, на Alpine нет: там оболочка заменяет себя последней командой. Почему на это нельзя полагаться',
          sayEN: 'Docker sends SIGTERM to PID 1. If PID 1 is a shell that doesn’t exec the service, the signal stops there: after ten seconds Docker sends SIGKILL, and the exit code is 137. So I use the exec form, or I put exec on the last line of the entrypoint script.',
          links: ['g-docker-df4', 'c59', 'p-shutdown']
        },
        {
          id: 'f3-2', label: 'DF5', title: 'Healthcheck без оболочки', minutes: 10, whenRU: WHEN,
          doneWhen: '`sh check.sh df5` сходится: контейнер `healthy` за несколько секунд. Сказано, почему проверку делает сам бинарь и кто смотрит на результат: Compose ждёт его в `depends_on` с `condition: service_healthy`, а Kubernetes читает свои пробы, не `HEALTHCHECK`',
          variation: 'убери `--interval`: контейнер станет `healthy` только через полминуты. Почему, и сколько тогда простоит всё, что его ждёт',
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
          variation: 'запусти файл как есть и останови: сколько ждёт `docker stop` и почему, если `CMD` тоже умеет exec-форму',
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
          variation: 'перенеси `ARG` с токеном в этап сборки: из истории финального образа он исчезнет. Где он всё равно останется и чем его передают правильно',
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
  for (const [id, [section, label]] of Object.entries(LINKS)) guides = upsert(guides, id, `{ guide: "docker-katas", section: ${JSON.stringify(section)}, label: ${JSON.stringify(label)} }`, 'const GUIDE_LINKS = {');
  return { 'data/tracks.js': tracks, 'data/guides.js': guides };
}

for (const [path, text] of Object.entries(build())) {
  if (!process.argv.includes('--check')) writeFileSync(path, text);
  else if (readFileSync(path, 'utf8') !== text) {
    console.error(`${path} is out of date: run node docs/verification/v115/docker.mjs`);
    process.exitCode = 1;
  }
}
