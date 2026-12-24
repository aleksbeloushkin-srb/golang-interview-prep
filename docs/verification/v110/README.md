# v110: ответы недели 1 начинаются с ответа

Выпуск собирается от базового коммита v109 (`6f0627c`); повторный прогон даёт тот же результат:

```bash
node docs/verification/v110/intros.mjs --force                                     # 11 текстов, опоры c33, правки речи, ?v=110
node scripts/program-md.mjs                                                        # PROGRAM_17_WEEKS_RU.md
PATH=$PWD/.tts/venv/bin:$PATH node scripts/gen-audio.mjs --week 1 --talk-week 1    # записи уже есть — только манифест
node scripts/audio-review.mjs                                                      # чек-лист приёмки; отметки — из audio-accepted.json
```

`intros.mjs`: `TEXTS` — новые тексты целиком по ключам (старый берётся из базового коммита), `EDITS` — опоры c33, `SPEECH` и `SPEECH_NEW` — чтение знаков, которые синтезатор пропускает или читает по буквам: `n · k`, `log²`, `[26]int`, `encoding/json/v2`.
