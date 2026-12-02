# v103: трек `sync`

Выпуск собирается от базового коммита v102 (`057d029`); повторный прогон даёт тот же результат:

```bash
node docs/verification/v103/add-sync.mjs    # пункты плана, минуты, 8 задач, трек, карточка c74, ?v=103, правки речи
node scripts/program-md.mjs                 # PROGRAM_17_WEEKS_RU.md
PATH=$PWD/.tts/venv/bin:$PATH node scripts/gen-audio.mjs --practice p-peak,p-registry,p-rwcache,p-lazyload,p-condqueue,p-quotebook,p-poolbuf,p-singleflight --cards c74   # записи уже есть — только манифест
```

`add-sync.mjs` пишет `data/plan.js`, `data/practice.js`, `data/tracks.js`, `data/cards.js`, `index.html` и `scripts/gen-audio.mjs`; `data/audio.js` пишет только `gen-audio`. Файл, который уже отличается от базы и изменился бы снова (пересборка после правки текстов или ручная правка после прошлого прогона), скрипт перезаписывает только с `--force` — молча ничего не теряется. Повторный прогон без изменений ничего не пишет.

| Файл | Что делает |
|---|---|
| `tasks-a.mjs` | С1–С4 (`p-peak`, `p-registry`, `p-rwcache`, `p-lazyload`), шаги трека С1–С4, В1, В2, тексты пунктов плана, новая формулировка «Ловушки sync» |
| `tasks-b.mjs` | С5–С8 (`p-condqueue`, `p-quotebook`, `p-poolbuf`, `p-singleflight`), шаги С5–С8, С8+ (semaphore), В3, В4 |
| `card.mjs` | карточка c74 «Какой примитив sync выбрать» и правки её речи; код — `fixtures/c74/main.go` |
| `track.mjs` | страница трека без шагов: вступление, правила, версии Go, блоки |
| `add-sync.mjs` | вставка; у пункта плана одна ката — «Готово, когда» берётся из шага трека, как у кат каналов; у трека `katasAreTasks: true` — «решено» у шага по его задаче (у каналов ката — вариация к задаче, флага нет); `goMin` у задач на `synctest` (1.25) и у W1-5 (1.27) |
| `mutants-a.mjs`, `mutants-b.mjs` | эталоны 50 раз под `-race`, заготовки падают, мутанты пойманы; вариации: исправленный код зелёный, `wrong.go.txt` роняет тест |

```bash
GO_BINS=$HOME/sdk/go1.24.7/bin/go,$HOME/sdk/go1.27.3/bin/go node docs/verification/v103/mutants-a.mjs   # 74/74, ~6,5 мин
GO_BINS=$HOME/sdk/go1.24.7/bin/go,$HOME/sdk/go1.27.3/bin/go node docs/verification/v103/mutants-b.mjs   # 63/63, ~2 мин
```

Фикстуры: `practice/{peak,registry,rwcache,lazyload,quotebook,poolbuf}/` — общий модуль `go 1.24`; `practice/condqueue/` — свой модуль `go 1.27` (`testing/synctest`); `practice-sync/loader/` — модуль `go 1.27` с `golang.org/x/sync` v0.18.0; `sync-track/v1…v4/` — вариации, модуль `go 1.27`; `c74/` — код карточки.

Бэкенду: 8 задач (`go run ./cmd/synctasks -site <сайт>`), прогрев `testing/synctest`, `x/sync/singleflight` и `semaphore` в `runner/warm`; `TestSiteSolutions` ищет фикстуру в `practice`, `practice-errgroup` и `practice-sync`.
