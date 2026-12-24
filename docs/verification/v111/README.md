# v111: наглядные схемы примитивов

36 схем в справке `#/practice/primitives`: 28 по шагам (182 шага, русский и английский) и 8 «Попробуй сам». Правила вида — `docs/DIAGRAM_STYLE_RU.md`.

| Раздел | По шагам | Попробуй сам |
|---|---|---|
| 1. Канал | `chan-hand`, `chan-buffer`, `chan-close` | `chan-lab` |
| 2. Мьютекс | `mutex-lost`, `mutex-lock`, `mutex-starve`, `mutex-forgot` (вкладки «Без defer» и «С defer») | `mutex-lab` |
| 3. select | `select-both`, `select-sleep`, `select-default` | `select-lab` |
| 4. WaitGroup | `wg-wait`, `wg-late` (вкладки «Add внутри» и «wg.Go») | — |
| 5. RWMutex | `rw-queue`, `rw-recursive` | `rw-lab` |
| 6. Once | `once-do`, `once-panic` (вкладки `sync.Once` и `sync.OnceValue`) | — |
| 7. Cond | `cond-why` (три способа ждать), `cond-wait`, `cond-for` (`if` и `for`) | `cond-lab` |
| 8. atomic | `atomic-add`, `atomic-cas` | — |
| 9. Барьеры памяти | `mem-letter`, `mem-both` (вкладки «Обычные переменные» и «atomic»), таблица гарантий, 6 вопросов «Если копнут глубже» | `mem-lab` |
| 10. context | `ctx-cancel` | `ctx-lab` (дерево) |
| 11. Семафор | `sem-park` | — |
| 12. sync.Pool | `pool-why` (стаканы и кружки), `pool-shelf`, `pool-gc` | `pool-lab` |

У каждой схемы по шагам: подписи RU, EN и режим «🎤 Расскажу сам» (подпись спрятана, читатель объясняет шаг вслух), вопрос собеседования с опорами, ответом на 90–120 слов и записью двух голосов. У каждого раздела — отличия от Kotlin и Java и «Проверь себя»: карточки, quiz и задачи.

То же получили девять схем итераторов из v109: английские подписи, «Расскажу сам», вопрос, опоры, ответ и запись. Их подписи частью собираются по шаблонам, поэтому перевод — словарь `iterators-en.mjs`: подпись без пары останавливает сборку.

Решений упражнений здесь нет: worker pool, fan-in, максимум через CAS, очередь на `Cond` и остальные задачи недель 5–10 в схемы не взяты.

## Сборка

Шаги — `primitives.mjs`, английская сторона — `primitives-en.mjs` (тот же порядок шагов; лишний или пропущенный шаг — ошибка сборки). Собирает и сверяет их генератор v109, он же пишет `data/flows.js`:

```bash
node docs/verification/v109/flows.mjs            # пишет data/flows.js
node docs/verification/v109/flows.mjs --check    # свежесть data/flows.js и код схем против фикстуры
node --test scripts/flow-labs.test.mjs           # модели пультов против записей настоящего Go
PATH=$PWD/.tts/venv/bin:$PATH node scripts/gen-audio.mjs --flows   # записи рассказов; --flows=chan-hand,pool-gc — отдельные
```

## Факты

Код схем и числа в подписях — из `fixtures/flows/`, прогон на Go 1.24.7 и 1.27.3. Слой 🔬 — по исходникам 1.27.3 (`runtime/chan.go`, `runtime/select.go`, `internal/sync/mutex.go`, `sync/*.go`, `context/context.go`); факты — в `docs/verification/go-sources.json`, поля `flows`.

```bash
cd docs/verification/fixtures/flows
for G in ~/sdk/go1.24.7/bin/go ~/sdk/go1.27.3/bin/go; do GOTOOLCHAIN=local $G vet ./... && GOTOOLCHAIN=local $G test -race -count=1 ./...; done
go test -tags racedemo -run Race .            # потерянный вклад на живой гонке; с -race — WARNING: DATA RACE
go test -tags racedemo -v -run MemoryOrder .  # что видит другое ядро; GOARCH=amd64 на Mac — по правилам x86 (Rosetta)
go test -run Trace . -update -update-mutex -update-rwmutex   # перезаписать testdata: Go 1.25+
```

| Файл | Что проверяет |
|---|---|
| `primitives_test.go` | канал: кто пришёл первым, тот ждёт; чтение из полного буфера само ставит значение спящего |
| `mutex_test.go` | `state` настоящего мьютекса: 1, 9, 2, 3, 9, 13, 1, 0; имена спящих в дампе горутин |
| `sync_test.go` | `select` честный на миллионе запусков; половины `state` у `WaitGroup`; `readerCount` и `readerWait`; `Once`, `Cond`, `atomic`, дерево контекстов, 112 байт на семафор; миллион стаканов и миллион кружек (`New` вызван один раз), чужая `private` недоступна, две сборки мусора для `Pool` |
| `*_trace_test.go`, `testdata/` | записи случайных сценариев: по 120 для канала, мьютекса, `RWMutex`, `Cond` и `Pool` (на одном P), 60 для `context` |
| `racedemo_test.go` | ошибки, которые нельзя держать в обычной сборке: гонка без замка, `wg.Add` внутри горутины, `if` вместо `for` у `Cond`; порядок памяти на ARM и x86, каждая половина барьера отдельно: один `Store` или один `Load` обман не убирает |

## Проверка текстов

Все шаги на двух языках перечитал независимый проверяющий с исходниками Go под рукой; спорное решали прогоном. Что он поправил, полезно помнить при следующих схемах:

- обман с флажком объясняли только буфером записи, а чаще виновато чтение: нужны обе половины барьера;
- две отправки в каналы без буфера стояли в одной горутине, и вторая не могла уйти раньше первой;
- «3 новые кружки» были тремя аллокациями, а `New` вызывался один раз: считать надо то, что названо в тексте;
- предмет не исчезает с картинки: взятая кружка либо в руках, либо на полке.
