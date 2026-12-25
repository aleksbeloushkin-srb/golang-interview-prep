# v109: наглядные схемы итераторов

Девять схем по шагам в справке `#/practice/iterators`. Данные собирает один скрипт, правила вида — `docs/DIAGRAM_STYLE_RU.md`:

```bash
node docs/verification/v109/flows.mjs            # пишет data/flows.js
node docs/verification/v109/flows.mjs --check    # только сверка: свежесть data/flows.js и код схем против фикстуры
```

| Раздел справки | Схемы |
|---|---|
| 1. Итератор — функция с yield | `order` |
| 2. break, return, defer и паника | `defer`, `broken` |
| 3. Готовые итераторы | `backward`, `keys` |
| 4. Ленивость и одноразовые итераторы | `endless`, `lines`, `chain` (три примера) |
| 5. iter.Pull | `pull` |

У `order`, `backward`, `keys`, `endless`, `lines` шаги выводятся из значений и места остановки (`rangeSteps`), у цепочки — из списка значений (`chain`); `defer`, `broken`, `pull` записаны по шагам руками.

С v111 у каждой схемы есть английские подписи, режим «🎤 Расскажу сам», вопрос собеседования и ответ с записью: `docs/verification/v111/iterators-en.mjs`.

Код на схемах — часть `fixtures/flows/`, его вывод проверяют Example-тесты:

```bash
(cd docs/verification/fixtures/flows && for G in ~/sdk/go1.24.7/bin/go ~/sdk/go1.27.3/bin/go; do GOTOOLCHAIN=local $G vet ./... && GOTOOLCHAIN=local $G test -race -count=1 ./...; done)
```

У `broken` нет переключателя «цикл без магии range»: тот же цикл, записанный руками, не паникует (`Example_brokenByHand`) — проверку добавляет сам `range`.
