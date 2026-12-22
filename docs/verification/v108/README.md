# v108: ответы недели 4 начинаются с ответа, карточка c75

Выпуск собирается от базового коммита v107 (`58c0aba`); повторный прогон даёт тот же результат:

```bash
node docs/verification/v108/intros.mjs --force                       # тексты, c75, ссылка w4-wed-5, правки речи, ?v=108
node scripts/program-md.mjs                                          # PROGRAM_17_WEEKS_RU.md
PATH=$PWD/.tts/venv/bin:$PATH node scripts/gen-audio.mjs --week 4    # записи уже есть — только манифест
node scripts/audio-review.mjs                                        # чек-лист приёмки; отметки — из audio-accepted.json
```

| Файл | Что делает |
|---|---|
| `intros.mjs` | вставка от базового коммита: 11 строк текста (`TEXTS`), опоры, `hook` и ссылки (`EDITS`), чтение терминов (`SPEECH`, `SPEECH_NEW`) |
| `card-c75.mjs` | карточка c75; её код — `fixtures/c75/main.go` побайтно |

```bash
(cd docs/verification/fixtures/c75 && for G in ~/sdk/go1.24.7/bin/go ~/sdk/go1.27.3/bin/go; do GOTOOLCHAIN=local $G vet ./... && GOTOOLCHAIN=local $G test -race -count=1 ./...; done)
```
