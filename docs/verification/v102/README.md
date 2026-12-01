# v102: программа 17 недель

Выпуск собирается скриптами от базового коммита v101 (`d88926e`), повторный прогон даёт тот же результат:

```bash
node docs/verification/v102/renumber.mjs      # старая 9 → 10, старые 10–15 → 12–17: ID, коды, «неделя N», фазы, старт 07.12
node docs/verification/v102/split-week8.mjs   # недели 8 и 9 по дням, W8-3 и W9-3, LC 23, справка Kafka
node docs/verification/v102/add-week11.mjs    # неделя 11 — пилот в банке
node scripts/program-md.mjs                   # PROGRAM_17_WEEKS_RU.md
node docs/verification/v102/map-browser-checks.mjs   # один раз; дальше наборы правились руками
PATH=$PWD/.tts/venv/bin:$PATH node scripts/gen-audio.mjs --practice p-reconcile,p-dlq   # записи уже есть — только манифест
```

`renumber.mjs` не пишет файлы, которые карты оставляют как в базе: `data/audio.js` и `scripts/gen-audio.mjs` после озвучки не затираются.

| Файл | Что делает |
|---|---|
| `maps.mjs` | Карты «старый → новый»: недели (8 — только вручную), ID задач (`w8-wed-1` → `w9-mon-3` и ещё пять — явной таблицей, остальное по неделям), коды W8-3 → W9-1, W8-4 → W9-2, W11-1 → W13-1 |
| `renumber.mjs` | Механическая часть по картам. Упоминание «недели 8» скрипт сам не правит — каждое решено в `HAND` (карточки c52, c53, c63, c66 → неделя 9, c54 → четверг недели 8, c68 → «Недели 8–9»). Коды убраны из заголовков фикстур outbox, fanout и tee; `renamedTaskIds` — карта v102 |
| `split-week8.mjs` | Недели 8 и 9 из строк старой недели 8; `w8-sat-2` — только double spending, проговор про outbox — новый `w9-sat-8`; критерии и эталоны по порядку недель; задачи практикума из `tasks-content.mjs` и фикстур; справка из `kafka-guide.mjs` |
| `add-week11.mjs` | Неделя пилота: дни, критерии, проговоры `pilot-transfer` и `pilot-change`; проверки на сервере у пилота нет |
| `tasks-content.mjs` | Тексты W8-3 «Сверка ledger» и W9-3 «Потребитель с DLQ», их пункты плана, критерии и проговоры |
| `kafka-guide.mjs` | Справка «Kafka на собеседовании»: 10 вопросов, у каждого суть по-русски и ответ вслух по-английски; факты сверены с документацией Kafka 4.4 и исходниками Go-клиентов |
| `map-browser-checks.mjs` | Перенумерация браузерных наборов; ссылки на старую неделю 8, счётчики и даты — руками после него |
| `mutants.mjs` | W8-3 и W9-3: эталон проходит 100 раз под `-race`, заготовка падает, 22 мутанта пойманы |

```bash
GO_BINS=$HOME/sdk/go1.24.7/bin/go,$HOME/sdk/go1.27.3/bin/go node docs/verification/v102/mutants.mjs   # 60/60
```

Фикстуры: `fixtures/practice/{reconcile,dlq}/`. Бэкенду нужны две новые задачи (`go run ./cmd/synctasks -site <сайт>`), тесты прежних задач не менялись.
