# v119: Docker, часть 2 — кэш, зависимости и Dockerfile в проекте

1 января 2027. Блоки 5 и 6 трека `#/practice/track-docker`, справка `#/practice/build-katas`. Тексты строит `docs/verification/v115/docker.mjs`, файлы — `docs/verification/fixtures/build/`.

```bash
sh docs/verification/fixtures/build/verify.sh            # эталоны проходят check-build.sh, неверные отвергаются; нужны Docker с buildx и сеть
node docs/verification/v115/docker.mjs --check           # данные собраны из этих файлов
node --test scripts/dockerfile-check.test.mjs            # правила страницы на тех же файлах
```

Машина: Docker 24.0.7 (BuildKit 0.11.7) в colima, buildx 0.39.1, `linux/arm64`, 2 CPU. Секунды — на ней; важны отношения, а не числа.

## DF2. Кэш зависимостей, сервис заметок, 6 модулей

| Dockerfile | Первая сборка | После правки `main.go` | После новой зависимости |
|---|---|---|---|
| `COPY . .`, потом `go build` | 18 с, 6 `go: downloading` | 18 с, снова 6 | — |
| слой `go.mod` и `go.sum` с `go mod download` | 18 с | 13 с: ничего не скачано, но компиляция с нуля | 45 с, заново все 7 архивов |
| `--mount=type=cache` на модули и на `/root/.cache/go-build` | 19 с | 1 с | 2 с, скачан один модуль |
| кэш только у `go mod download` | — | `go build` качает все 6 снова | — |

`go mod download` сам ничего не печатает, поэтому проверка смотрит на `CACHED` у его шага, а не на строки.

## DF13. Без сети

| Опыт | Итог |
|---|---|
| `--network=none` без `vendor/` | `dial tcp: lookup proxy.golang.org … network is unreachable` |
| `vendor/` на месте, в Dockerfile остался `go mod download` | та же ошибка: он идёт в сеть и при `vendor/` |
| `vendor/` и только `go build` | собирается и с `--no-cache`; папка 7,9 МБ |
| `go get` без `go mod vendor` | `go: inconsistent vendoring in /src` |

## DF8. Приватный модуль

| Опыт | Итог |
|---|---|
| логин и пароль в адресе прокси по `http` | `refusing to pass credentials to insecure URL` — поэтому токен в пути адреса |
| `--secret`, `RUN --mount=type=secret` | в `docker history --no-trunc` и в слоях этапа сборки токена нет |
| `ARG GOPROXY` | токен в истории этапа сборки: `RUN \|1 GOPROXY=http://…`; в финальном образе его нет |
| `go env -w GOPROXY="$(cat …)"` | в истории нет, но файл с токеном лежит в слое |
| содержимое секрета сменилось | шаг остаётся `CACHED`: секрет не входит в ключ кэша |

## DF14. cgo, `zlibVersion()`

| Сборка | Финальный образ | Итог |
|---|---|---|
| `CGO_ENABLED=0` | — | `build constraints exclude all Go files` |
| alpine без gcc | — | `cgo: C compiler "gcc" not found` |
| динамическая | distroless static | `exec /svc: no such file or directory`: нет загрузчика |
| динамическая | `alpine:3.22` | `zlib 1.3.2` — версия из образа запуска |
| статическая | distroless static | `zlib 1.4` — версия из образа сборки, 3,9 МБ |
| на Debian | `alpine:3.22` | `exec /svc: no such file or directory`: нет загрузчика glibc |

## DF18 и DF6. Dockerfile в проекте

| Опыт | Итог |
|---|---|
| контекст `deploy/`, `COPY ../go.mod` | `"/go.mod": not found`: `..` обрезается до корня контекста |
| исключения в `deploy/.dockerignore`, сборка из корня | файл не читается, `.env` и `.git` в образе сборки |
| `deploy/Dockerfile.dockerignore` | читается и побеждает корневой `.dockerignore`; старый сборщик его не знает |
| `--target api`, потом `--target worker` | у второго `go build` — `CACHED`, 0 с; с `ARG SERVICE` — 4 с на каждый |
| без `--target` | собирается последний этап |
| `.git` в контексте на `golang:1.27` (Debian) | `go build` пишет в бинарь ревизию; сломанный `.git` — `error obtaining VCS status: exit status 128`. В alpine-образе git нет |

## DF12.2. Шесть проблем файла для ревью

Каждая снята опытом: после правки `main.go` заново идут `apt-get update`, `install` и `go mod download`, всего 34 с; при смене строки `install` шаг `update` остаётся `CACHED`; `.git` лежит в `/src`; слой `rm -rf` — 0 байт, прежние 53 и 134 МБ на месте; финальный образ 142 МБ против 13; на пустом кэше `go vet` качает 6 модулей второй раз.

## Прогон ученика

Агент решил DF2, DF13, DF8 и DF14, имея только страницу, и искал, где проверка ошибается. До DF12.2, DF18 и DF6 не дошёл: кончился диск виртуальной машины.

| Что нашёл | Что сделано |
|---|---|
| верное решение с `ENV GOCACHE=/gocache` отвергалось | проверка и правила страницы берут папки из `GOCACHE` и `GOMODCACHE` |
| неверное решение проходило со второго запуска: слой с новым `go.mod` остался от первого | в копии файлов попадает метка запуска; в `verify.sh` такие случаи идут дважды подряд |
| `vendor/` от DF13 ломал DF2 в той же папке | DF2 убирает `vendor/` из копии |
| `bin/` назван в условии DF18, но не проверялся | проверяется |

## Крупный текст на телефоне

Имя файла без пробелов, `Dockerfile.dockerignore`, при 200 % текста раздвигало страницу на 21 px: заголовки файлов в справках теперь переносятся. Нашёл `check-v119`.
