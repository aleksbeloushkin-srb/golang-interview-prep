# v107: тема «Итераторы» в неделе 4

Выпуск собирается от базового коммита v106 (`b097826`); повторный прогон даёт тот же результат:

```bash
node docs/verification/v107/add-iter.mjs     # три пункта плана, минуты недель 4 и 7, 2 задачи, справка, Д2.4, ?v=107, правки речи
node scripts/program-md.mjs                  # PROGRAM_17_WEEKS_RU.md
PATH=$PWD/.tts/venv/bin:$PATH node scripts/gen-audio.mjs --week 4   # записи уже есть — только манифест
```

`add-iter.mjs` пишет `data/plan.js`, `data/practice.js`, `data/tracks.js`, `data/guides.js`, `index.html` и `scripts/gen-audio.mjs`; `data/audio.js` пишет только `gen-audio`. Файл, который уже отличается от базы и изменился бы снова, скрипт перезаписывает только с `--force`.

| Файл | Что делает |
|---|---|
| `tasks-iter.mjs` | задачи W4-5 `p-iterseq` и W4-6 `p-mergeseq`; пункты `w4-wed-5`, `w4-sat-8`, `w4-sat-9` по желанию; минуты; «Готово, когда», эталонные ответы, проговор `w4-5`; неделя 4 целиком; правки соседних текстов (Д2.4, `w6-thu-4`, `p-generics`, `p-rowsiter`); `Seq` → «seek» в речи |
| `guide-iter.mjs` | справка `#/practice/iterators`: 8 разделов, 7 вопросов; код вырезается из `fixtures/guide-iter/` побайтно |
| `add-iter.mjs` | вставка от базового коммита |
| `mutants-iter.mjs` | эталоны 50 раз под `-race`, заготовки падают, 24 мутанта пойманы |

```bash
GO_BINS=$HOME/sdk/go1.24.7/bin/go,$HOME/sdk/go1.27.3/bin/go node docs/verification/v107/mutants-iter.mjs   # 64/64
(cd docs/verification/fixtures/guide-iter && for G in ~/sdk/go1.24.7/bin/go ~/sdk/go1.27.3/bin/go; do GOTOOLCHAIN=local $G vet ./... && GOTOOLCHAIN=local $G test -race -count=1 ./...; done)
```

Фикстуры: `practice/iterseq/` и `practice/mergeseq/` — в основном модуле практикума (`go 1.24`: `strings.Lines`); `guide-iter/` — модуль `go 1.24`, каждый вывод справки — Example-тест; `stream.go` и `stream_example_test.go` (generic-методы) — под `//go:build go1.27`: на 1.24.7 их 8 Example, на 1.27.3 — 9.

Бэкенду: 2 задачи (`go run ./cmd/synctasks -site <сайт>`), прогрев `maps`; `TestSiteSolutions` находит фикстуры в модуле `practice`.
