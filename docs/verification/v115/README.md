# v115: трек «Docker для Go-сервиса», часть 1

Тексты трека и справки — в `docker.mjs`, файлы — в `docs/verification/fixtures/docker`. Генератор собирает из них `data/tracks.js` и `data/guides.js`:

```bash
node docs/verification/v115/docker.mjs          # записать
node docs/verification/v115/docker.mjs --check  # только сравнить
sh docs/verification/fixtures/docker/verify.sh  # эталоны и неправильные решения на живом Docker, около двух минут
```

## Что снято с живых контейнеров

Docker 24.0.7 в colima, `linux/arm64`, 30 декабря 2026. Образы: `golang:1.27-alpine` (Go 1.27.5), `golang:1.27`, `gcr.io/distroless/static-debian13`, `alpine:3.22`, `debian:13-slim`.

| Утверждение в тексте | Как снято |
|---|---|
| Образ «всё в одном» — 1 ГБ, многоэтапный — 9 МБ | `docker image inspect`: 1 005 144 853 и 8 993 869 байт |
| `-trimpath -s -w` убирают около трети | 9 827 907 → 6 619 296 байт |
| `ENTRYPOINT /svc` строкой: на Debian сигнал теряется, на Alpine нет | Debian: первый процесс `/bin/sh -c /svc`, остановка 10,2 с, код 137. Alpine: первый процесс `/svc`, 0,5 с, код 0 — BusyBox заменяет себя последней командой, даже после `echo … &&` |
| Скрипт без `exec` теряет сигнал везде | первый процесс `/bin/sh /entrypoint.sh`, 10–11 с, код 137 на обоих; с `exec` — 0,7 с, код 0 |
| Shell-форма в distroless | контейнер не создаётся: `exec: "/bin/sh": stat /bin/sh: no such file or directory` |
| scratch без сертификатов, поясов и `/tmp` | адрес `/image`: `unknown time zone Asia/Tokyo`, `open /tmp/…: no such file or directory`; HTTPS: `x509: certificate signed by unknown authority` |
| cgo на Debian-образе Go | бинарь динамический (`ldd`: `libc.so.6`), в distroless static — `exec /svc: no such file or directory` |
| Healthcheck через `curl` | distroless: `unhealthy`, нет `/bin/sh`; `debian:13-slim`: `/bin/sh: 1: curl: not found` |
| Секрет в `ARG` финального этапа | `docker history --no-trunc`: `RUN |1 CONFIG_TOKEN=…`; `ENV` — в `docker inspect` |
| `COPY --chmod` | старый сборщик: `the --chmod option requires BuildKit` |

Эталоны собраны и старым сборщиком, и BuildKit (через `docker compose build`): размер, пользователь и точка входа одинаковы.

## Независимая проверка

Тексты, правила и файлы перепроверил второй проверяющий на Docker 24.0.7 и на Docker 29.10.2 с `buildx` 0.39.1 (arm64): 45 Dockerfile через правила, опыты на контейнерах. Исправлено по его находкам:

| Было | Стало |
|---|---|
| Эталон DF9 не проходил на Docker 29: `docker build -q` печатает ID вместе со сведениями о сборке, а в них её время | `check.sh` собирает без них: `BUILDX_NO_DEFAULT_ATTESTATIONS=1` |
| «`ADD . .` распакует архив из папки» | распаковывается только архив, названный источником; `ADD . .` ведёт себя как `COPY` |
| DF3 после DF1: «посмотри на `/image`» | контейнер с `USER nonroot` в scratch не запускается: `unable to find user nonroot: no matching entries in passwd file` |
| Вариация DF5 про `/readyz` при остановке | разницы нет: `Shutdown` сразу закрывает порт, проверка получает `connection refused`. Новая вариация — про `--interval`: без него `healthy` через 31 с |
| Правила ругались на допустимое | `ENV` и `ARG` этапа-основы, несколько имён в строке, `-s` без `-w`, `CMD` в exec-форме, `DB_PASSWORD_FILE`, `/etc/ssl` целиком, `wget` в Alpine, `distroless/base` |
| Правила пропускали | имя пользователя в scratch, `golang:alpine`, пароль внутри адреса и во втором имени строки, версию в одинарных кавычках и без значения по умолчанию, `/tmp` без владельца, `["sh", "-c", …]` |

Отличие от плана: он повторял справочник Docker — «shell-форма не передаёт сигналы». На Alpine это не так, поэтому ката DF4 построена на скрипте без `exec`, а разница Debian и Alpine стала вариацией.

Не проверялось: Docker Desktop, запуск на amd64, установка `buildx` на этой машине.
