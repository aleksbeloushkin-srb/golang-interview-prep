# v104: трек «Данные в Go»

Выпуск собирается от базового коммита v103 (`d074ad1`); повторный прогон даёт тот же результат:

```bash
node docs/verification/v104/add-data.mjs     # пункты плана, пятница недели 6, минуты, 11 задач, трек, три справки, ?v=104, правки речи
node scripts/program-md.mjs                  # PROGRAM_17_WEEKS_RU.md
PATH=$PWD/.tts/venv/bin:$PATH node scripts/gen-audio.mjs --practice p-querytimeout,p-getaccount,p-nullcols,p-midrows,p-earlyreturn,p-rowsiter,p-emptylist,p-detached,p-withtx,p-retrytx,p-outboxsql   # записи уже есть — только манифест
```

`add-data.mjs` пишет `data/plan.js`, `data/practice.js`, `data/tracks.js`, `data/guides.js`, `index.html` и `scripts/gen-audio.mjs`; `data/audio.js` пишет только `gen-audio`. Файл, который уже отличается от базы и изменился бы снова, скрипт перезаписывает только с `--force`.

| Файл | Что делает |
|---|---|
| `tasks-e.mjs` | блоки 1–3: Д1.1–Д1.3, Д2.1, Д2.2, Д2.4, Д3.1, Д3.2 — задачи W6-8…W9-6 (кроме блоков 4–5), шаги трека, тексты пунктов плана, правки речи |
| `tasks-f.mjs` | блоки 4–5: Д4.1, Д4.2, Д5.1 — задачи W8-5, W8-6, W9-5; каты на PostgreSQL Д2.3, Д5.2, Д5.3 (`PG_FILES`), шаги Д5.4 (вариация W9-3) и Д5.5 (устно) |
| `guides.mjs` | справки «`database/sql` за 10 минут» и «10 практик работы с данными»; код — из `fixtures/guide-data/` |
| `track.mjs` | страница трека без шагов: вступление, правила, версии Go, блоки |
| `add-data.mjs` | вставка; справка «Каты на PostgreSQL» (`data-pg`) собирается из `PG_FILES`: заготовка, тест, `compose.yaml` и ссылка на эталон; у пункта плана одна ката — «Готово, когда» из шага трека |
| `mutants-e.mjs`, `mutants-f.mjs` | эталоны 50 раз под `-race`, заготовки падают, мутанты пойманы; каты на PostgreSQL — `postgres:16-alpine` в Docker, скрипт сам поднимает и убирает базу |

```bash
GO_BINS=$HOME/sdk/go1.24.7/bin/go,$HOME/sdk/go1.27.3/bin/go node docs/verification/v104/mutants-e.mjs   # 101/101, ~1 мин
GO_BINS=$HOME/sdk/go1.24.7/bin/go,$HOME/sdk/go1.27.3/bin/go node docs/verification/v104/mutants-f.mjs   # 55/55, нужен Docker
```

Фикстуры: `practice-data/` — модуль `go 1.27`, только стандартная библиотека, фейковый драйвер в конце каждого теста одинаковый; `data-pg/{keyset,outboxbatch,lease}/` — модуль `go 1.27` с `pgx/v5` v5.8.0, у каждой каты `compose.yaml` на порту 55432, без `DATABASE_URL` тест падает с подсказкой (правило трека: пропущенный тест выглядит зелёным); `guide-data/` — код справок, `pgxmap/` — сверка pgx с настоящей базой под тегом `pgdb`.

Бэкенду: 11 задач (`go run ./cmd/synctasks -site <сайт>`), прогрев `database/sql`, `database/sql/driver`, `iter`; `TestSiteSolutions` ищет фикстуры и в `practice-data`; smoke образа — плюс `p-getaccount`.
