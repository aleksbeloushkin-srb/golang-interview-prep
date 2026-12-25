// Сгенерировано docs/verification/v109/flows.mjs — руками не править. Наглядные схемы по шагам; рисует js/flows.js.
const FLOWS = {
 "order": {
  "type": "pair",
  "title": "Обход по порядку",
  "about": "Самый простой итератор; `slices.Values` внутри устроен так же. Читаем выписку по карте, пока не встретим кофе.",
  "hook": "**`yield(p)` — это «выполни тело цикла с этой покупкой».** Дошло до конца — вернёт `true`, вышло через `break` — `false`.",
  "left": {
   "title": "func items",
   "lines": [
    [
     "f",
     "func items(yield func(string) bool) {"
    ],
    [
     "for",
     "  for _, p := range statement {"
    ],
    [
     "y",
     "    if !yield(p) {"
    ],
    [
     "ret",
     "      return"
    ],
    [
     "x1",
     "    }"
    ],
    [
     "x2",
     "  }"
    ],
    [
     "end",
     "}"
    ]
   ]
  },
  "right": {
   "title": "Твой цикл",
   "rawTitle": "Тот же цикл руками",
   "frame": [
    "if",
    "ok"
   ],
   "lines": [
    [
     "call",
     "for p := range items {"
    ],
    [
     "if",
     "  if p == \"coffee\" {"
    ],
    [
     "brk",
     "    break"
    ],
    [
     "x3",
     "  }"
    ],
    [
     "pr",
     "  fmt.Println(p)"
    ],
    [
     "ok",
     "  // end of body: true"
    ],
    [
     "done",
     "}"
    ]
   ],
   "raw": [
    [
     "call",
     "items(func(p string) bool {"
    ],
    [
     "if",
     "  if p == \"coffee\" {"
    ],
    [
     "brk",
     "    return false"
    ],
    [
     "x3",
     "  }"
    ],
    [
     "pr",
     "  fmt.Println(p)"
    ],
    [
     "ok",
     "  return true"
    ],
    [
     "done",
     "})"
    ]
   ]
  },
  "variants": [
   [
    {
     "on": "right",
     "hot": [
      "call"
     ],
     "cap": "Итератор — просто функция. Пока её не вызвали, она ничего не делает.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "An iterator is just a function. Until somebody calls it, it does nothing."
    },
    {
     "on": "left",
     "hot": [
      "call",
      "f"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` вызывает итератор и отдаёт ему тело цикла: оно в голубой рамке. Внутри итератора оно называется `yield`.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`range` calls the iterator and gives it the loop body: the part in the blue frame. Inside the iterator it is called `yield`."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Обход ведёт сам итератор. Он взял 🛒 food.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "cur"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The iterator is in charge of the walk. It takes 🛒 food."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "🛒 food"
     ],
     "cap": "`yield` — обычный вызов функции. Управление прыгает в тело цикла.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "cur"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`yield` is a plain function call. Control jumps into the loop body."
    },
    {
     "on": "right",
     "hot": [
      "pr"
     ],
     "cap": "Тело печатает значение. Итератор в это время стоит на строке с `yield` и ждёт.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "cur"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The body prints the value. Meanwhile the iterator stands on the line with `yield` and waits."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "cur"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял ☕️ coffee.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes ☕️ coffee."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "☕️ coffee"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла. Условие сработает.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body. This time the condition is true."
    },
    {
     "on": "left",
     "hot": [
      "brk",
      "y"
     ],
     "fly": [
      "brk",
      "y",
      "✕ false"
     ],
     "tone": "stop",
     "cap": "`break`: тело вышло раньше, и `yield` вернул `false`: «хватит».",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "`break`: the body left early, and `yield` returned `false`: “enough”."
    },
    {
     "on": "left",
     "hot": [
      "ret"
     ],
     "tone": "stop",
     "cap": "Итератор обязан сразу выйти. Вызовет `yield` ещё раз — `range` ответит паникой.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The iterator must return at once. If it calls `yield` one more time, `range` answers with a panic."
    },
    {
     "on": "right",
     "hot": [
      "done"
     ],
     "cap": "Напечатано только food. До 🚕 taxi итератор не дошёл.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "gone"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "Only food is printed. The iterator never got to the 🚕 taxi."
    }
   ]
  ],
  "hookEn": "**`yield(p)` means “run the loop body with this purchase”.** It returns `true` if the body ran to its end and `false` if it left through `break`.",
  "talk": {
   "q": "What is an iterator function in Go, and what does yield do?",
   "en": "An iterator in Go is a function that passes values, one by one, to a callback usually named yield. When I write a for range over such a function, the loop body becomes this callback. So the iterator is in charge: it takes a value and calls yield, and the body runs once. If the body gets to its end, yield returns true, which means give me the next one. If the body leaves with break or return, yield returns false, and the iterator must stop at once. For example, I look for coffee in a card statement and break when I find it. The taxi after the coffee is never read.",
   "keys": [
    "a function that calls yield",
    "the loop body becomes yield",
    "true — next, false — stop",
    "the rest is never read"
   ]
  }
 },
 "backward": {
  "type": "pair",
  "title": "slices.Backward: обход с конца",
  "about": "Та же выписка, но смотрим последние покупки. Отдаёт сразу два значения, номер и покупку, поэтому его тип — `iter.Seq2`.",
  "hook": "**Порядок выбирает итератор, а не твой цикл.** Тело цикла то же самое, результат другой.",
  "left": {
   "title": "back := slices.Backward(s)",
   "lines": [
    [
     "f",
     "func(yield func(int, string) bool) {"
    ],
    [
     "for",
     "  for i := len(s) - 1; i >= 0; i-- {"
    ],
    [
     "y",
     "    if !yield(i, s[i]) {"
    ],
    [
     "ret",
     "      return"
    ],
    [
     "x1",
     "    }"
    ],
    [
     "x2",
     "  }"
    ],
    [
     "end",
     "}"
    ]
   ]
  },
  "right": {
   "title": "Твой цикл",
   "rawTitle": "Тот же цикл руками",
   "frame": [
    "if",
    "ok"
   ],
   "lines": [
    [
     "call",
     "for i, p := range back {"
    ],
    [
     "if",
     "  if p == \"coffee\" {"
    ],
    [
     "brk",
     "    break"
    ],
    [
     "x3",
     "  }"
    ],
    [
     "pr",
     "  fmt.Println(i, p)"
    ],
    [
     "ok",
     "  // end of body: true"
    ],
    [
     "done",
     "}"
    ]
   ],
   "raw": [
    [
     "call",
     "back(func(i int, p string) bool {"
    ],
    [
     "if",
     "  if p == \"coffee\" {"
    ],
    [
     "brk",
     "    return false"
    ],
    [
     "x3",
     "  }"
    ],
    [
     "pr",
     "  fmt.Println(i, p)"
    ],
    [
     "ok",
     "  return true"
    ],
    [
     "done",
     "})"
    ]
   ]
  },
  "variants": [
   [
    {
     "on": "right",
     "hot": [
      "call"
     ],
     "cap": "**Угадай:** список тот же, условие то же. Что напечатает цикл теперь?",
     "ask": true,
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "**Guess:** the list is the same, and so is the condition. What will the loop print now?"
    },
    {
     "on": "left",
     "hot": [
      "call",
      "f"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` вызывает итератор и отдаёт ему тело цикла: оно в голубой рамке. Внутри итератора оно называется `yield`.",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`range` calls the iterator and gives it the loop body: the part in the blue frame. Inside the iterator it is called `yield`."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Обход ведёт сам итератор. Он взял 🚕 taxi.",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The iterator is in charge of the walk. It takes 🚕 taxi."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "2, 🚕 taxi"
     ],
     "cap": "`yield` — обычный вызов функции. Управление прыгает в тело цикла.",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`yield` is a plain function call. Control jumps into the loop body."
    },
    {
     "on": "right",
     "hot": [
      "pr"
     ],
     "cap": "Тело печатает значение. Итератор в это время стоит на строке с `yield` и ждёт.",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "2 taxi"
        ]
       ]
      }
     ],
     "en": "The body prints the value. Meanwhile the iterator stands on the line with `yield` and waits."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "2 taxi"
        ]
       ]
      }
     ],
     "en": "The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял ☕️ coffee.",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "2 taxi"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes ☕️ coffee."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "1, ☕️ coffee"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла. Условие сработает.",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "2 taxi"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body. This time the condition is true."
    },
    {
     "on": "left",
     "hot": [
      "brk",
      "y"
     ],
     "fly": [
      "brk",
      "y",
      "✕ false"
     ],
     "tone": "stop",
     "cap": "`break`: тело вышло раньше, и `yield` вернул `false`: «хватит».",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "2 taxi"
        ]
       ]
      }
     ],
     "en": "`break`: the body left early, and `yield` returned `false`: “enough”."
    },
    {
     "on": "left",
     "hot": [
      "ret"
     ],
     "tone": "stop",
     "cap": "Итератор обязан сразу выйти. Вызовет `yield` ещё раз — `range` ответит паникой.",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "2 taxi"
        ]
       ]
      }
     ],
     "en": "The iterator must return at once. If it calls `yield` one more time, `range` answers with a panic."
    },
    {
     "on": "right",
     "hot": [
      "done"
     ],
     "cap": "Напечатано `2 taxi`, а 🛒 food остался непрочитанным: шли с конца.",
     "vars": [
      {
       "label": "s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee",
         "gone"
        ],
        [
         "🚕 taxi",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "2 taxi"
        ]
       ]
      }
     ],
     "en": "It printed `2 taxi`, and the 🛒 food was never read: we walked from the end."
    }
   ]
  ],
  "hookEn": "**The iterator chooses the order, not your loop.** The loop body is the same, the result is different.",
  "talk": {
   "q": "Who decides the order of a range over an iterator?",
   "en": "The iterator does, not the loop. The loop body stays the same, and the iterator chooses which value to pass next. For example, slices.Backward starts from the last element and goes to the first. It passes two values each time, the index and the element, so its type is iter.Seq2. If I search a card statement backwards and break on coffee, I see the taxi first, and what was bought before the coffee is never read. This is why iterators are handy: the way to walk through the data is written once, and every loop just uses it. By convention the forward walk is called All and the reverse one Backward.",
   "keys": [
    "the iterator chooses the order",
    "Backward: from last to first",
    "two values — iter.Seq2",
    "All and Backward by convention"
   ]
  }
 },
 "keys": {
  "type": "pair",
  "title": "maps.Keys: порядок не обещан",
  "about": "Какие валюты есть на счёте? Здесь нет `break`, поэтому видно, как обход заканчивается сам.",
  "hook": "**Порядок ключей map меняется от запуска к запуску.** Нужен постоянный — `slices.Sorted(maps.Keys(m))`.",
  "left": {
   "title": "keys := maps.Keys(m)",
   "lines": [
    [
     "f",
     "func(yield func(string) bool) {"
    ],
    [
     "for",
     "  for k := range m {"
    ],
    [
     "y",
     "    if !yield(k) {"
    ],
    [
     "ret",
     "      return"
    ],
    [
     "x1",
     "    }"
    ],
    [
     "x2",
     "  }"
    ],
    [
     "end",
     "}"
    ]
   ]
  },
  "right": {
   "title": "Твой цикл",
   "rawTitle": "Тот же цикл руками",
   "frame": [
    "pr",
    "ok"
   ],
   "lines": [
    [
     "call",
     "for cur := range keys {"
    ],
    [
     "pr",
     "  fmt.Println(cur)"
    ],
    [
     "ok",
     "  // end of body: true"
    ],
    [
     "done",
     "}"
    ]
   ],
   "raw": [
    [
     "call",
     "keys(func(cur string) bool {"
    ],
    [
     "pr",
     "  fmt.Println(cur)"
    ],
    [
     "ok",
     "  return true"
    ],
    [
     "done",
     "})"
    ]
   ]
  },
  "next": "↻ Другой запуск",
  "variants": [
   [
    {
     "on": "right",
     "hot": [
      "call"
     ],
     "cap": "**Угадай:** в каком порядке напечатаются валюты?",
     "ask": true,
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "**Guess:** in what order will the currencies be printed?"
    },
    {
     "on": "left",
     "hot": [
      "call",
      "f"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` вызывает итератор и отдаёт ему тело цикла: оно в голубой рамке. Внутри итератора оно называется `yield`.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`range` calls the iterator and gives it the loop body: the part in the blue frame. Inside the iterator it is called `yield`."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Обход ведёт сам итератор. Он взял 💵 USD.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The iterator is in charge of the walk. It takes 💵 USD."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "pr"
     ],
     "fly": [
      "y",
      "pr",
      "💵 USD"
     ],
     "cap": "`yield` — обычный вызов функции. Управление прыгает в тело цикла.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`yield` is a plain function call. Control jumps into the loop body."
    },
    {
     "on": "right",
     "hot": [
      "pr"
     ],
     "cap": "Тело печатает значение. Итератор в это время стоит на строке с `yield` и ждёт.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "The body prints the value. Meanwhile the iterator stands on the line with `yield` and waits."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял 💷 GBP.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes 💷 GBP."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "pr"
     ],
     "fly": [
      "y",
      "pr",
      "💷 GBP"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Напечатали. Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ],
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "Printed. The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял 💶 EUR.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ],
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes 💶 EUR."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "pr"
     ],
     "fly": [
      "y",
      "pr",
      "💶 EUR"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ],
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Напечатали. Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ],
        [
         "GBP"
        ],
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "Printed. The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "end"
     ],
     "cap": "Значения кончились: функция дошла до конца и вышла сама.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ],
        [
         "GBP"
        ],
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "There are no more values: the function reached its end and returned by itself."
    },
    {
     "on": "right",
     "hot": [
      "done"
     ],
     "cap": "Напечатаны все три, но порядок никто не обещал. Нажми «Другой запуск» и сравни.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "USD"
        ],
        [
         "GBP"
        ],
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "All three are printed, but nobody promised the order. Press “Другой запуск” (another run) and compare."
    }
   ],
   [
    {
     "on": "right",
     "hot": [
      "call"
     ],
     "cap": "**Угадай:** в каком порядке напечатаются валюты?",
     "ask": true,
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "**Guess:** in what order will the currencies be printed?"
    },
    {
     "on": "left",
     "hot": [
      "call",
      "f"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` вызывает итератор и отдаёт ему тело цикла: оно в голубой рамке. Внутри итератора оно называется `yield`.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`range` calls the iterator and gives it the loop body: the part in the blue frame. Inside the iterator it is called `yield`."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Обход ведёт сам итератор. Он взял 💶 EUR.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The iterator is in charge of the walk. It takes 💶 EUR."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "pr"
     ],
     "fly": [
      "y",
      "pr",
      "💶 EUR"
     ],
     "cap": "`yield` — обычный вызов функции. Управление прыгает в тело цикла.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`yield` is a plain function call. Control jumps into the loop body."
    },
    {
     "on": "right",
     "hot": [
      "pr"
     ],
     "cap": "Тело печатает значение. Итератор в это время стоит на строке с `yield` и ждёт.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "The body prints the value. Meanwhile the iterator stands on the line with `yield` and waits."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял 💵 USD.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes 💵 USD."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "pr"
     ],
     "fly": [
      "y",
      "pr",
      "💵 USD"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Напечатали. Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ],
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "Printed. The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял 💷 GBP.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ],
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes 💷 GBP."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "pr"
     ],
     "fly": [
      "y",
      "pr",
      "💷 GBP"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ],
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Напечатали. Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ],
        [
         "USD"
        ],
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "Printed. The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "end"
     ],
     "cap": "Значения кончились: функция дошла до конца и вышла сама.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ],
        [
         "USD"
        ],
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "There are no more values: the function reached its end and returned by itself."
    },
    {
     "on": "right",
     "hot": [
      "done"
     ],
     "cap": "Напечатаны все три, но порядок никто не обещал. Нажми «Другой запуск» и сравни.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "EUR"
        ],
        [
         "USD"
        ],
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "All three are printed, but nobody promised the order. Press “Другой запуск” (another run) and compare."
    }
   ],
   [
    {
     "on": "right",
     "hot": [
      "call"
     ],
     "cap": "**Угадай:** в каком порядке напечатаются валюты?",
     "ask": true,
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "**Guess:** in what order will the currencies be printed?"
    },
    {
     "on": "left",
     "hot": [
      "call",
      "f"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` вызывает итератор и отдаёт ему тело цикла: оно в голубой рамке. Внутри итератора оно называется `yield`.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`range` calls the iterator and gives it the loop body: the part in the blue frame. Inside the iterator it is called `yield`."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Обход ведёт сам итератор. Он взял 💷 GBP.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The iterator is in charge of the walk. It takes 💷 GBP."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "pr"
     ],
     "fly": [
      "y",
      "pr",
      "💷 GBP"
     ],
     "cap": "`yield` — обычный вызов функции. Управление прыгает в тело цикла.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`yield` is a plain function call. Control jumps into the loop body."
    },
    {
     "on": "right",
     "hot": [
      "pr"
     ],
     "cap": "Тело печатает значение. Итератор в это время стоит на строке с `yield` и ждёт.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "The body prints the value. Meanwhile the iterator stands on the line with `yield` and waits."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял 💶 EUR.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes 💶 EUR."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "pr"
     ],
     "fly": [
      "y",
      "pr",
      "💶 EUR"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Напечатали. Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "cur"
        ],
        [
         "💵 USD"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ],
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "Printed. The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял 💵 USD.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ],
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes 💵 USD."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "pr"
     ],
     "fly": [
      "y",
      "pr",
      "💵 USD"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ],
        [
         "EUR"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Напечатали. Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "cur"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ],
        [
         "EUR"
        ],
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "Printed. The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "end"
     ],
     "cap": "Значения кончились: функция дошла до конца и вышла сама.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ],
        [
         "EUR"
        ],
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "There are no more values: the function reached its end and returned by itself."
    },
    {
     "on": "right",
     "hot": [
      "done"
     ],
     "cap": "Напечатаны все три, но порядок никто не обещал. Нажми «Другой запуск» и сравни.",
     "vars": [
      {
       "label": "m",
       "role": "src",
       "items": [
        [
         "💶 EUR",
         "gone"
        ],
        [
         "💵 USD",
         "gone"
        ],
        [
         "💷 GBP",
         "gone"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "GBP"
        ],
        [
         "EUR"
        ],
        [
         "USD"
        ]
       ]
      }
     ],
     "en": "All three are printed, but nobody promised the order. Press “Другой запуск” (another run) and compare."
    }
   ]
  ],
  "hookEn": "**The order of map keys changes from run to run.** If you need a stable one, use `slices.Sorted(maps.Keys(m))`.",
  "talk": {
   "q": "In what order does maps.Keys give you the keys?",
   "en": "In no order you can rely on. The order of a map in Go is not specified, and the runtime even starts the walk from a random place, so that nobody gets used to it. maps.Keys is only a thin iterator over the map, so it behaves the same way: two runs can give two different orders. Every key still comes exactly once. When I need a stable order, for a report or for a test, I sort the keys: slices.Sorted takes the iterator and returns a sorted slice in one call. A typical bug here is a test that compares the printed keys and fails from time to time.",
   "keys": [
    "the order is not specified",
    "a random start on purpose",
    "each key once",
    "stable: slices.Sorted",
    "flaky tests"
   ]
  }
 },
 "endless": {
  "type": "pair",
  "title": "Бесконечный итератор",
  "about": "Выдаём номера чеков. У цикла внутри итератора нет условия конца, и это нормально.",
  "hook": "**Бесконечный итератор делает одно значение и ждёт ответа.** Остановить его может только твой цикл: через `break` или `return`.",
  "left": {
   "title": "func count",
   "lines": [
    [
     "f",
     "func count(yield func(int) bool) {"
    ],
    [
     "for",
     "  for n := 1; ; n++ {"
    ],
    [
     "y",
     "    if !yield(n) {"
    ],
    [
     "ret",
     "      return"
    ],
    [
     "x1",
     "    }"
    ],
    [
     "x2",
     "  }"
    ],
    [
     "end",
     "}"
    ]
   ]
  },
  "right": {
   "title": "Твой цикл",
   "rawTitle": "Тот же цикл руками",
   "frame": [
    "if",
    "ok"
   ],
   "lines": [
    [
     "call",
     "for n := range count {"
    ],
    [
     "if",
     "  if n == 3 {"
    ],
    [
     "brk",
     "    break"
    ],
    [
     "x3",
     "  }"
    ],
    [
     "pr",
     "  fmt.Println(n)"
    ],
    [
     "ok",
     "  // end of body: true"
    ],
    [
     "done",
     "}"
    ]
   ],
   "raw": [
    [
     "call",
     "count(func(n int) bool {"
    ],
    [
     "if",
     "  if n == 3 {"
    ],
    [
     "brk",
     "    return false"
    ],
    [
     "x3",
     "  }"
    ],
    [
     "pr",
     "  fmt.Println(n)"
    ],
    [
     "ok",
     "  return true"
    ],
    [
     "done",
     "})"
    ]
   ]
  },
  "variants": [
   [
    {
     "on": "right",
     "hot": [
      "call"
     ],
     "cap": "**Угадай:** чисел бесконечно много. Зависнет ли программа?",
     "ask": true,
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1"
        ],
        [
         "2"
        ],
        [
         "3"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "**Guess:** there are infinitely many numbers. Will the program hang?"
    },
    {
     "on": "left",
     "hot": [
      "call",
      "f"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` вызывает итератор и отдаёт ему тело цикла: оно в голубой рамке. Внутри итератора оно называется `yield`.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1"
        ],
        [
         "2"
        ],
        [
         "3"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`range` calls the iterator and gives it the loop body: the part in the blue frame. Inside the iterator it is called `yield`."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Обход ведёт сам итератор. Он взял 1.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "cur"
        ],
        [
         "2"
        ],
        [
         "3"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The iterator is in charge of the walk. It takes 1."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "🧾 1"
     ],
     "cap": "`yield` — обычный вызов функции. Управление прыгает в тело цикла.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "cur"
        ],
        [
         "2"
        ],
        [
         "3"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`yield` is a plain function call. Control jumps into the loop body."
    },
    {
     "on": "right",
     "hot": [
      "pr"
     ],
     "cap": "Тело печатает значение. Итератор в это время стоит на строке с `yield` и ждёт.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "cur"
        ],
        [
         "2"
        ],
        [
         "3"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ]
       ]
      }
     ],
     "en": "The body prints the value. Meanwhile the iterator stands on the line with `yield` and waits."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "cur"
        ],
        [
         "2"
        ],
        [
         "3"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ]
       ]
      }
     ],
     "en": "The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял 2.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "gone"
        ],
        [
         "2",
         "cur"
        ],
        [
         "3"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes 2."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "🧾 2"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "gone"
        ],
        [
         "2",
         "cur"
        ],
        [
         "3"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Напечатали. Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "gone"
        ],
        [
         "2",
         "cur"
        ],
        [
         "3"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ],
        [
         "2"
        ]
       ]
      }
     ],
     "en": "Printed. The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "Итератор продолжает. Он взял 3.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "gone"
        ],
        [
         "2",
         "gone"
        ],
        [
         "3",
         "cur"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ],
        [
         "2"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It takes 3."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "🧾 3"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла. Условие сработает.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "gone"
        ],
        [
         "2",
         "gone"
        ],
        [
         "3",
         "cur"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ],
        [
         "2"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body. This time the condition is true."
    },
    {
     "on": "left",
     "hot": [
      "brk",
      "y"
     ],
     "fly": [
      "brk",
      "y",
      "✕ false"
     ],
     "tone": "stop",
     "cap": "`break`: тело вышло раньше, и `yield` вернул `false`: «хватит».",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "gone"
        ],
        [
         "2",
         "gone"
        ],
        [
         "3",
         "cur"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ],
        [
         "2"
        ]
       ]
      }
     ],
     "en": "`break`: the body left early, and `yield` returned `false`: “enough”."
    },
    {
     "on": "left",
     "hot": [
      "ret"
     ],
     "tone": "stop",
     "cap": "Итератор обязан сразу выйти. Вызовет `yield` ещё раз — `range` ответит паникой.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "gone"
        ],
        [
         "2",
         "gone"
        ],
        [
         "3",
         "cur"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ],
        [
         "2"
        ]
       ]
      }
     ],
     "en": "The iterator must return at once. If it calls `yield` one more time, `range` answers with a panic."
    },
    {
     "on": "right",
     "hot": [
      "done"
     ],
     "cap": "Не зависла: напечатаны 1 и 2. Числа 4, 5 и дальше даже не появились.",
     "vars": [
      {
       "label": "номера",
       "role": "src",
       "items": [
        [
         "1",
         "gone"
        ],
        [
         "2",
         "gone"
        ],
        [
         "3",
         "gone"
        ],
        [
         "4"
        ],
        [
         "5"
        ],
        [
         "… ∞"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "1"
        ],
        [
         "2"
        ]
       ]
      }
     ],
     "en": "It did not hang: it printed 1 and 2. The numbers 4, 5 and so on never even appeared."
    }
   ]
  ],
  "hookEn": "**An infinite iterator makes one value and waits for the answer.** Only your loop can stop it, with `break` or `return`.",
  "talk": {
   "q": "Can an iterator be infinite?",
   "en": "Yes, and it is quite normal. An iterator does not build a list. It makes one value, calls yield and waits for the answer. Take a generator of receipt numbers: its loop has no end condition. The program does not hang, because my loop decides when to stop. On the third number I break, yield returns false, and the iterator returns. The numbers after that never even appear. The danger is a consumer that never says stop. If I give an infinite iterator to slices.Collect, it will keep adding elements until the memory runs out. So somebody on the way has to break the loop.",
   "keys": [
    "no list, one value at a time",
    "my loop decides when to stop",
    "the rest never appears",
    "never collect an infinite one"
   ]
  }
 },
 "lines": {
  "type": "pair",
  "title": "strings.Lines: второй проход продолжает",
  "about": "Читаем текст по строкам. Прочитанное итератор отрезает от `s`, и обратно оно не возвращается.",
  "hook": "**Остаток `s` живёт между проходами, поэтому второй `range` продолжает, а не начинает заново.** Нужно сначала — вызови `strings.Lines` ещё раз.",
  "left": {
   "title": "lines := strings.Lines(s)",
   "lines": [
    [
     "f",
     "func(yield func(string) bool) {"
    ],
    [
     "for",
     "  for len(s) > 0 {"
    ],
    [
     "cut",
     "    line, s = cutLine(s) // simplified"
    ],
    [
     "y",
     "    if !yield(line) {"
    ],
    [
     "ret",
     "      return"
    ],
    [
     "x1",
     "    }"
    ],
    [
     "x2",
     "  }"
    ],
    [
     "end",
     "}"
    ]
   ]
  },
  "right": {
   "title": "Твой цикл",
   "rawTitle": "Тот же цикл руками",
   "frame": [
    "if",
    "ok"
   ],
   "lines": [
    [
     "call",
     "for l := range lines {"
    ],
    [
     "if",
     "  if l == \"coffee\\n\" {"
    ],
    [
     "brk",
     "    break"
    ],
    [
     "x3",
     "  }"
    ],
    [
     "pr",
     "  fmt.Print(l)"
    ],
    [
     "ok",
     "  // end of body: true"
    ],
    [
     "done",
     "}"
    ]
   ],
   "raw": [
    [
     "call",
     "lines(func(l string) bool {"
    ],
    [
     "if",
     "  if l == \"coffee\\n\" {"
    ],
    [
     "brk",
     "    return false"
    ],
    [
     "x3",
     "  }"
    ],
    [
     "pr",
     "  fmt.Print(l)"
    ],
    [
     "ok",
     "  return true"
    ],
    [
     "done",
     "})"
    ]
   ]
  },
  "variants": [
   [
    {
     "on": "right",
     "hot": [
      "call"
     ],
     "cap": "Первый проход: читаем строки, пока не встретим coffee.",
     "vars": [
      {
       "label": "line",
       "items": []
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The first pass: we read lines until we meet coffee."
    },
    {
     "on": "left",
     "hot": [
      "call",
      "f"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` вызывает итератор и отдаёт ему тело цикла: оно в голубой рамке. Внутри итератора оно называется `yield`.",
     "vars": [
      {
       "label": "line",
       "items": []
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`range` calls the iterator and gives it the loop body: the part in the blue frame. Inside the iterator it is called `yield`."
    },
    {
     "on": "left",
     "hot": [
      "for",
      "cut"
     ],
     "cap": "Обход ведёт сам итератор. Он отрезал от `s` 🛒 food.",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "🛒 food",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The iterator is in charge of the walk. It cuts 🛒 food off `s`."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "🛒 food"
     ],
     "cap": "`yield` — обычный вызов функции. Управление прыгает в тело цикла.",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "🛒 food",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`yield` is a plain function call. Control jumps into the loop body."
    },
    {
     "on": "right",
     "hot": [
      "pr"
     ],
     "cap": "Тело печатает значение. Итератор в это время стоит на строке с `yield` и ждёт.",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "🛒 food",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The body prints the value. Meanwhile the iterator stands on the line with `yield` and waits."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "🛒 food",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "for",
      "cut"
     ],
     "cap": "Итератор продолжает. Он отрезал от `s` ☕️ coffee.",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "☕️ coffee",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It cuts ☕️ coffee off `s`."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "☕️ coffee"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла. Условие сработает.",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "☕️ coffee",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body. This time the condition is true."
    },
    {
     "on": "left",
     "hot": [
      "brk",
      "y"
     ],
     "fly": [
      "brk",
      "y",
      "✕ false"
     ],
     "tone": "stop",
     "cap": "`break`: тело вышло раньше, и `yield` вернул `false`: «хватит».",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "☕️ coffee",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "`break`: the body left early, and `yield` returned `false`: “enough”."
    },
    {
     "on": "left",
     "hot": [
      "ret"
     ],
     "tone": "stop",
     "cap": "Итератор обязан сразу выйти. Вызовет `yield` ещё раз — `range` ответит паникой.",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "☕️ coffee",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The iterator must return at once. If it calls `yield` one more time, `range` answers with a panic."
    },
    {
     "on": "right",
     "hot": [
      "done"
     ],
     "cap": "Первый проход закончен: напечатан food. В `s` осталась только строка taxi.",
     "vars": [
      {
       "label": "line",
       "items": []
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The first pass is over: food is printed. Only the taxi line is left in `s`."
    },
    {
     "on": "right",
     "hot": [
      "call"
     ],
     "cap": "**Угадай:** запускаем тот же цикл `for l := range lines` ещё раз. Начнёт ли он сначала?",
     "ask": true,
     "vars": [
      {
       "label": "line",
       "items": []
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "**Guess:** we run the same loop `for l := range lines` once more. Will it start from the beginning?"
    },
    {
     "on": "left",
     "hot": [
      "call",
      "f"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` снова вызывает ту же функцию.",
     "vars": [
      {
       "label": "line",
       "items": []
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": [
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "`range` calls the same function again."
    },
    {
     "on": "left",
     "hot": [
      "for",
      "cut"
     ],
     "cap": "Итератор продолжает. Он отрезал от `s` 🚕 taxi.",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": []
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The iterator goes on. It cuts 🚕 taxi off `s`."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "🚕 taxi"
     ],
     "cap": "Снова `yield`, снова прыжок в тело цикла.",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": []
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "`yield` again, and one more jump into the loop body."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Напечатали. Тело дошло до конца, и `yield` вернул `true`: «давай следующее».",
     "vars": [
      {
       "label": "line",
       "items": [
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": []
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ],
        [
         "taxi"
        ]
       ]
      }
     ],
     "en": "Printed. The body ran to its end, and `yield` returned `true`: “next one, please”."
    },
    {
     "on": "left",
     "hot": [
      "end"
     ],
     "cap": "Значения кончились: функция дошла до конца и вышла сама.",
     "vars": [
      {
       "label": "line",
       "items": []
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": []
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ],
        [
         "taxi"
        ]
       ]
      }
     ],
     "en": "There are no more values: the function reached its end and returned by itself."
    },
    {
     "on": "right",
     "hot": [
      "done"
     ],
     "cap": "Второй проход напечатал только taxi. Третий не напечатает ничего: `s` пуст.",
     "vars": [
      {
       "label": "line",
       "items": []
      },
      {
       "label": "осталось в s",
       "role": "src",
       "items": []
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ],
        [
         "taxi"
        ]
       ]
      }
     ],
     "en": "The second pass printed only taxi. A third one would print nothing: `s` is empty."
    }
   ]
  ],
  "hookEn": "**What is left of `s` lives between the passes, so the second `range` goes on instead of starting over.** To start again, call `strings.Lines` once more.",
  "talk": {
   "q": "What happens if you range over the result of strings.Lines twice?",
   "en": "The second loop does not start from the beginning, it goes on from where the first one stopped. strings.Lines returns a single-use iterator. It cuts line after line off the string, and what is left stays inside the iterator. So if I break on the second line, the next range starts with the third one, and after that there is nothing left. It is easy to miss, because most iterators, for example slices.Values, start over every time. The documentation says so when an iterator is single-use. If I need the lines again, I simply call strings.Lines once more. It is cheap, because the text is not copied.",
   "keys": [
    "goes on, does not start over",
    "a single-use iterator",
    "the rest lives inside",
    "call strings.Lines again"
   ]
  }
 },
 "defer": {
  "type": "pair",
  "title": "return из цикла и три defer",
  "about": "Ищем кофе в выписке. `return` стоит в середине цикла, а `defer` — в трёх местах: в итераторе, в теле цикла и в функции.",
  "hook": "**Сначала итератор, потом тело цикла в обратном порядке, потом функция.** `defer` в теле ждёт выхода из функции, а не конца итерации.",
  "left": {
   "title": "func items",
   "lines": [
    [
     "f",
     "func items(yield func(string) bool) {"
    ],
    [
     "d",
     "  defer fmt.Println(\"file closed\")"
    ],
    [
     "for",
     "  for _, p := range statement {"
    ],
    [
     "y",
     "    if !yield(p) {"
    ],
    [
     "ret",
     "      return"
    ],
    [
     "x1",
     "    }"
    ],
    [
     "x2",
     "  }"
    ],
    [
     "end",
     "}"
    ]
   ]
  },
  "right": {
   "title": "func hasCoffee",
   "frame": [
    "bd",
    "ok"
   ],
   "lines": [
    [
     "hf",
     "func hasCoffee() bool {"
    ],
    [
     "hd",
     "  defer fmt.Println(\"func done\")"
    ],
    [
     "call",
     "  for p := range items {"
    ],
    [
     "bd",
     "    defer fmt.Println(\"body\", p)"
    ],
    [
     "if",
     "    if p == \"coffee\" {"
    ],
    [
     "brk",
     "      return true"
    ],
    [
     "ok",
     "    }"
    ],
    [
     "done",
     "  }"
    ],
    [
     "hr",
     "  return false"
    ],
    [
     "hend",
     "}"
    ]
   ]
  },
  "variants": [
   [
    {
     "on": "right",
     "hot": [
      "hd",
      "brk"
     ],
     "cap": "**Угадай:** в каком порядке сработают три `defer`, когда цикл дойдёт до `return true`?",
     "ask": true,
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": []
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": []
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "**Guess:** in what order will the three `defer`s run when the loop gets to `return true`?"
    },
    {
     "on": "right",
     "hot": [
      "hd"
     ],
     "cap": "Первый `defer` отложен: он ждёт выхода из hasCoffee.",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": []
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": [
        [
         "func done"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The first `defer` is put off: it waits until hasCoffee returns."
    },
    {
     "on": "left",
     "hot": [
      "call",
      "d"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` вызывает items. Первым делом итератор откладывает свой `defer`.",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": [
        [
         "file closed"
        ]
       ]
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": [
        [
         "func done"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`range` calls items. The first thing the iterator does is put off its own `defer`."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "bd"
     ],
     "fly": [
      "y",
      "bd",
      "🛒 food"
     ],
     "cap": "Тело откладывает «body food». Сработает он не в конце итерации, а при выходе из hasCoffee.",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": [
        [
         "file closed"
        ]
       ]
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": [
        [
         "func done"
        ],
        [
         "body food"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The body puts off “body food”. It will run not at the end of the iteration but when hasCoffee returns."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "Это не кофе. Тело дошло до конца, `yield` вернул `true`, а «body food» так и ждёт.",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": [
        [
         "file closed"
        ]
       ]
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": [
        [
         "func done"
        ],
        [
         "body food"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "This is not coffee. The body ran to its end, `yield` returned `true`, and “body food” is still waiting."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "bd"
     ],
     "fly": [
      "y",
      "bd",
      "☕️ coffee"
     ],
     "cap": "Вторая покупка — второй отложенный вызов из тела.",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": [
        [
         "file closed"
        ]
       ]
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": [
        [
         "func done"
        ],
        [
         "body food"
        ],
        [
         "body coffee"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The second purchase means a second deferred call from the body."
    },
    {
     "on": "left",
     "hot": [
      "brk",
      "y"
     ],
     "fly": [
      "brk",
      "y",
      "✕ false"
     ],
     "tone": "stop",
     "cap": "`return true` в теле: `yield` возвращает `false`. hasCoffee ещё не вышла, она ждёт итератор.",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": [
        [
         "file closed"
        ]
       ]
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": [
        [
         "func done"
        ],
        [
         "body food"
        ],
        [
         "body coffee"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`return true` in the body: `yield` returns `false`. hasCoffee has not returned yet, it waits for the iterator."
    },
    {
     "on": "left",
     "hot": [
      "ret",
      "d"
     ],
     "cap": "Итератор выходит первым, и срабатывает его `defer`.",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": []
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": [
        [
         "func done"
        ],
        [
         "body food"
        ],
        [
         "body coffee"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "file closed"
        ]
       ]
      }
     ],
     "en": "The iterator returns first, and its `defer` runs."
    },
    {
     "on": "right",
     "hot": [
      "bd"
     ],
     "cap": "Теперь выходит hasCoffee. Отложенное срабатывает с конца: сначала «body coffee»…",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": []
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": [
        [
         "func done"
        ],
        [
         "body food"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "file closed"
        ],
        [
         "body coffee"
        ]
       ]
      }
     ],
     "en": "Now hasCoffee returns. Deferred calls run from the last one: first “body coffee”…"
    },
    {
     "on": "right",
     "hot": [
      "bd"
     ],
     "cap": "…потом «body food»…",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": []
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": [
        [
         "func done"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "file closed"
        ],
        [
         "body coffee"
        ],
        [
         "body food"
        ]
       ]
      }
     ],
     "en": "…then “body food”…"
    },
    {
     "on": "right",
     "hot": [
      "hd"
     ],
     "cap": "…и последним «func done»: его отложили раньше всех.",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": []
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": []
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "file closed"
        ],
        [
         "body coffee"
        ],
        [
         "body food"
        ],
        [
         "func done"
        ]
       ]
      }
     ],
     "en": "…and “func done” comes last: it was put off before all the others."
    },
    {
     "on": "right",
     "hot": [
      "hend"
     ],
     "cap": "hasCoffee вернула `true`. Файл итератора закрылся раньше, чем сработал любой `defer` функции.",
     "vars": [
      {
       "label": "отложено в items",
       "role": "src",
       "items": []
      },
      {
       "label": "в hasCoffee",
       "role": "code",
       "items": []
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "file closed"
        ],
        [
         "body coffee"
        ],
        [
         "body food"
        ],
        [
         "func done"
        ]
       ]
      }
     ],
     "en": "hasCoffee returned `true`. The file of the iterator was closed before any `defer` of the function ran."
    }
   ]
  ],
  "hookEn": "**First the iterator, then the loop body in reverse order, then the function.** A `defer` in the body waits for the function to return, not for the end of the iteration.",
  "talk": {
   "q": "In what order do defers run if you return from inside a range over an iterator?",
   "en": "The iterator finishes first, and my function after it. When the loop body returns, yield gives false to the iterator. The iterator leaves, and its own deferred calls run, for example it closes its file. Only then does my function leave, and its deferred calls run in reverse order. A defer inside the loop body belongs to the function, not to one iteration. So after three iterations there are three deferred calls waiting for the function to return, just as in an ordinary loop. The practical side: I do not use defer in the body to free something after each step, and I can trust the iterator to clean up before my function returns.",
   "keys": [
    "the iterator leaves first",
    "then the function, in reverse",
    "defer in the body waits for the function",
    "not once per iteration"
   ]
  }
 },
 "broken": {
  "type": "pair",
  "title": "Итератор не проверил yield",
  "about": "Тот же обход выписки, но результат `yield` никто не смотрит.",
  "hook": "**Каждый `yield` проверяй: `if !yield(p) { return }`.** Ошибка видна только при `break` или `return`, поэтому тест с ранним выходом нужен всегда.",
  "left": {
   "title": "func broken",
   "lines": [
    [
     "f",
     "func broken(yield func(string) bool) {"
    ],
    [
     "for",
     "  for _, p := range statement {"
    ],
    [
     "y",
     "    yield(p) // result ignored"
    ],
    [
     "x2",
     "  }"
    ],
    [
     "end",
     "}"
    ]
   ]
  },
  "right": {
   "title": "Твой цикл",
   "frame": [
    "if",
    "ok"
   ],
   "lines": [
    [
     "call",
     "for p := range broken {"
    ],
    [
     "if",
     "  if p == \"coffee\" {"
    ],
    [
     "brk",
     "    break"
    ],
    [
     "x3",
     "  }"
    ],
    [
     "pr",
     "  fmt.Println(p)"
    ],
    [
     "ok",
     "  // end of body: true"
    ],
    [
     "done",
     "}"
    ]
   ]
  },
  "variants": [
   [
    {
     "on": "right",
     "hot": [
      "call"
     ],
     "cap": "Пока в цикле не случился `break`, такой итератор работает как обычный.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "Until there is a `break` in the loop, such an iterator works like any other."
    },
    {
     "on": "left",
     "hot": [
      "call",
      "f"
     ],
     "fly": [
      "call",
      "f",
      "тело цикла"
     ],
     "cap": "`range` отдаёт итератору тело цикла.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`range` gives the loop body to the iterator."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "🛒 food"
     ],
     "cap": "Первая покупка: не кофе, напечатали.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "cur"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The first purchase: not coffee, so it is printed."
    },
    {
     "on": "left",
     "hot": [
      "ok",
      "y"
     ],
     "fly": [
      "ok",
      "y",
      "✓ true"
     ],
     "tone": "go",
     "cap": "`yield` вернул `true`. Никто не посмотрел, но пока всё сходится.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "cur"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "`yield` returned `true`. Nobody looked, but so far everything is fine."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "if"
     ],
     "fly": [
      "y",
      "if",
      "☕️ coffee"
     ],
     "cap": "Вторая покупка — кофе. Сейчас сработает `break`.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The second purchase is coffee. Now `break` will run."
    },
    {
     "on": "left",
     "hot": [
      "brk",
      "y"
     ],
     "fly": [
      "brk",
      "y",
      "✕ false"
     ],
     "tone": "stop",
     "cap": "`yield` вернул `false`: «хватит». Но результат никто не проверил.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "`yield` returned `false`: “enough”. But nobody checked the result."
    },
    {
     "on": "left",
     "hot": [
      "for"
     ],
     "cap": "**Угадай:** итератор как ни в чём не бывало берёт 🚕 taxi и снова вызывает `yield`. Что случится?",
     "ask": true,
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "gone"
        ],
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "**Guess:** as if nothing had happened, the iterator takes the 🚕 taxi and calls `yield` again. What will happen?"
    },
    {
     "on": "left",
     "hot": [
      "y"
     ],
     "fly": [
      "y",
      "call",
      "🚕 taxi"
     ],
     "tone": "stop",
     "cap": "Цикл уже закончен, его тело вызывать нельзя. `range` следит за этим.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "gone"
        ],
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ]
       ]
      }
     ],
     "en": "The loop is over, so its body must not be called. `range` watches over that."
    },
    {
     "on": "left",
     "hot": [
      "y"
     ],
     "tone": "stop",
     "cap": "💥 `panic: runtime error: range function continued iteration after function for loop body returned false`",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "gone"
        ],
        [
         "🚕 taxi",
         "cur"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food"
        ],
        [
         "💥 panic"
        ]
       ]
      }
     ],
     "en": "💥 `panic: runtime error: range function continued iteration after function for loop body returned false`"
    }
   ]
  ],
  "hookEn": "**Check every `yield`: `if !yield(p) { return }`.** The mistake shows only on `break` or `return`, so an iterator always needs a test that leaves early.",
  "talk": {
   "q": "What happens if an iterator ignores the result of yield?",
   "en": "It works until somebody leaves the loop early. While the body runs to its end, yield returns true, and nobody notices that the check is missing. But on break yield returns false. If the iterator calls yield once more, the program panics, because the loop is over and its body must not run again. The message says that the range function continued iteration after the loop body returned false. The cure is one line: if yield returns false, return. In a review I look for it first. go vet does not report this mistake, so every iterator I write gets a test with an early break.",
   "keys": [
    "fine until an early break",
    "one more yield — panic",
    "if not yield, return",
    "vet is silent, write a test"
   ]
  }
 },
 "pull": {
  "type": "pair",
  "title": "iter.Pull: цикл ведёшь ты",
  "about": "Нужны только две первые покупки. Цикла в твоём коде нет: ты сам решаешь, когда просить следующее значение.",
  "hook": "**В `range` обход ведёт итератор, а с `iter.Pull` — твой код.** Просишь через `next()`, уходишь раньше конца — вызови `stop()`.",
  "left": {
   "title": "func items",
   "lines": [
    [
     "f",
     "func items(yield func(string) bool) {"
    ],
    [
     "for",
     "  for _, p := range statement {"
    ],
    [
     "y",
     "    if !yield(p) {"
    ],
    [
     "ret",
     "      return"
    ],
    [
     "x1",
     "    }"
    ],
    [
     "x2",
     "  }"
    ],
    [
     "end",
     "}"
    ]
   ]
  },
  "right": {
   "title": "Твой код",
   "lines": [
    [
     "hf",
     "func firstTwo() {"
    ],
    [
     "pull",
     "  next, stop := iter.Pull(items)"
    ],
    [
     "ds",
     "  defer stop()"
    ],
    [
     "n1",
     "  first, _ := next()"
    ],
    [
     "n2",
     "  second, _ := next()"
    ],
    [
     "pr",
     "  fmt.Println(first, second)"
    ],
    [
     "hend",
     "}"
    ]
   ]
  },
  "variants": [
   [
    {
     "on": "right",
     "hot": [
      "pull"
     ],
     "cap": "`iter.Pull` вернул две функции: `next` и `stop`. Сам итератор ещё не начал работать.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = —"
        ],
        [
         "second = —"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`iter.Pull` returned two functions: `next` and `stop`. The iterator itself has not started yet."
    },
    {
     "on": "right",
     "hot": [
      "ds"
     ],
     "cap": "Сразу откладываем `stop()`: он нужен, если не дочитаем до конца.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = —"
        ],
        [
         "second = —"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "We defer `stop()` right away: it is needed if we do not read to the end."
    },
    {
     "on": "left",
     "hot": [
      "n1",
      "for"
     ],
     "fly": [
      "n1",
      "f",
      "next()"
     ],
     "cap": "`next()` будит итератор, и тот работает до первого `yield`.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "cur"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = —"
        ],
        [
         "second = —"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "`next()` wakes the iterator, and it runs to its first `yield`."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "n1"
     ],
     "fly": [
      "y",
      "n1",
      "🛒 food, true"
     ],
     "rest": "⏸ замер на yield",
     "cap": "Значение пришло к тебе, а итератор замер на строке с `yield`. Можно заниматься своим делом сколько угодно.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "cur"
        ],
        [
         "☕️ coffee"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = food"
        ],
        [
         "second = —"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The value came to you, and the iterator stopped on the line with `yield`. You can do your own work for as long as you like."
    },
    {
     "on": "left",
     "hot": [
      "n2",
      "y"
     ],
     "fly": [
      "n2",
      "y",
      "next()"
     ],
     "cap": "Второй `next()`: `yield` внутри итератора возвращает `true`, и его цикл идёт дальше.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = food"
        ],
        [
         "second = —"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "The second `next()`: `yield` inside the iterator returns `true`, and its loop goes on."
    },
    {
     "on": "right",
     "hot": [
      "y",
      "n2"
     ],
     "fly": [
      "y",
      "n2",
      "☕️ coffee, true"
     ],
     "rest": "⏸ замер на yield",
     "cap": "Второе значение у тебя. Итератор снова замер.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = food"
        ],
        [
         "second = coffee"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": []
      }
     ],
     "en": "You have the second value. The iterator has stopped again."
    },
    {
     "on": "right",
     "hot": [
      "pr"
     ],
     "rest": "⏸ замер на yield",
     "cap": "Печатаем обе покупки. Больше ничего не нужно.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "cur"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = food"
        ],
        [
         "second = coffee"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food coffee"
        ]
       ]
      }
     ],
     "en": "We print both purchases. We need nothing else."
    },
    {
     "on": "right",
     "hot": [
      "hend"
     ],
     "rest": "⏸ замер на yield",
     "cap": "**Угадай:** 🚕 taxi не прочитан. Что стало бы с итератором без `defer stop()`?",
     "ask": true,
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "gone"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = food"
        ],
        [
         "second = coffee"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food coffee"
        ]
       ]
      }
     ],
     "en": "**Guess:** the 🚕 taxi has not been read. What would happen to the iterator without `defer stop()`?"
    },
    {
     "on": "left",
     "hot": [
      "ds",
      "y"
     ],
     "fly": [
      "ds",
      "y",
      "stop()"
     ],
     "tone": "stop",
     "cap": "При выходе срабатывает `stop()`: `yield` внутри итератора возвращает `false`.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "gone"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = food"
        ],
        [
         "second = coffee"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food coffee"
        ]
       ]
      }
     ],
     "en": "On the way out `stop()` runs: `yield` inside the iterator returns `false`."
    },
    {
     "on": "left",
     "hot": [
      "ret"
     ],
     "cap": "Итератор вышел и освободил всё, что держал. Без `stop()` он так и остался бы ждать на `yield`, а с ним — его горутина.",
     "vars": [
      {
       "label": "statement",
       "role": "src",
       "items": [
        [
         "🛒 food",
         "gone"
        ],
        [
         "☕️ coffee",
         "gone"
        ],
        [
         "🚕 taxi"
        ]
       ]
      },
      {
       "label": "у тебя",
       "role": "code",
       "items": [
        [
         "first = food"
        ],
        [
         "second = coffee"
        ]
       ]
      },
      {
       "label": "вывод",
       "role": "code",
       "items": [
        [
         "food coffee"
        ]
       ]
      }
     ],
     "en": "The iterator returned and released everything it held. Without `stop()` it would stay at `yield` forever, and its goroutine with it."
    }
   ]
  ],
  "hookEn": "**In a `range` the iterator is in charge, with `iter.Pull` your code is.** You ask with `next()`, and if you leave before the end, you call `stop()`.",
  "talk": {
   "q": "When do you need iter.Pull?",
   "en": "When my code has to decide when to take the next value. In a range loop the iterator is in charge. iter.Pull turns it around: it gives me two functions, next and stop. Each call of next returns one value, and false when there is nothing left. It is useful when a single loop is not enough, for example when I read two sequences side by side. The price is that between the calls the iterator waits, and it keeps a goroutine. If I leave before the end and do not call stop, it waits forever, so I write defer stop right after iter.Pull. For an ordinary walk I use range: it is simpler and faster.",
   "keys": [
    "my code asks for values",
    "next and stop",
    "two sequences side by side",
    "defer stop, or it leaks",
    "otherwise plain range"
   ]
  }
 },
 "chain": {
  "type": "chain",
  "title": "Вместе: источник → Filter → Map → цикл",
  "about": "Значения идут вниз, ответ поднимается вверх. Как написать `Filter`, — задача W4-5; здесь — как они работают вместе.",
  "hook": "**Одно значение проходит всю цепочку, и только потом берётся следующее.** Промежуточных списков нет.",
  "examples": [
   {
    "tab": "☕️ Траты на кофе",
    "lanes": [
     [
      "Выписка",
      "Выписка"
     ],
     [
      "Filter: только кофе",
      "Filter"
     ],
     [
      "Map: покупка → сумма",
      "Map"
     ],
     [
      "Тело цикла",
      "Цикл"
     ]
    ],
    "items": [
     {
      "e": "🛒"
     },
     {
      "e": "☕️",
      "pass": true
     },
     {
      "e": "🚕"
     },
     {
      "e": "☕️",
      "pass": true
     },
     {
      "e": "📚"
     }
    ],
    "code": [
     [
      "src",
      "all    := statement.All()"
     ],
     [
      "filter",
      "coffee := Filter(all, isCoffee)"
     ],
     [
      "map",
      "sums   := Map(coffee, amount)"
     ],
     [
      "",
      ""
     ],
     [
      "code",
      "for s := range sums {"
     ],
     [
      "code",
      "  total += s"
     ],
     [
      "limit",
      "  if total >= 8 { break }"
     ],
     [
      "code",
      "}"
     ]
    ],
    "toggle": "останавливаться на 8 €",
    "variants": [
     {
      "steps": [
       {
        "read": 0,
        "rows": 0,
        "state": "total = 0 € из 8",
        "bar": 0,
        "full": false,
        "at": [
         3
        ],
        "cap": "Выписка по карте. Складываем траты на кофе и останавливаемся, как только набралось 8 €. `range` запускает цепочку.",
        "en": "A card statement. We add up what was spent on coffee and stop as soon as we have 8 €. `range` starts the chain."
       },
       {
        "read": 1,
        "rows": 1,
        "state": "total = 0 € из 8",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "🛒 42 €",
        "cap": "Источник вызывает `yield`: 🛒 42 € падает в Filter.",
        "en": "The source calls `yield`: 🛒 42 € drops into Filter."
       },
       {
        "read": 1,
        "rows": 2,
        "state": "total = 0 € из 8",
        "bar": 0,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "🛒 42 €",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not coffee. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 2,
        "rows": 3,
        "state": "total = 0 € из 8",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "☕️ 4 €",
        "cap": "Источник вызывает `yield`: ☕️ 4 € падает в Filter.",
        "en": "The source calls `yield`: ☕️ 4 € drops into Filter."
       },
       {
        "read": 2,
        "rows": 4,
        "state": "total = 0 € из 8",
        "bar": 0,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "☕️ 4 €",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 2,
        "rows": 5,
        "state": "total = 4 € из 8",
        "bar": 0.5,
        "full": false,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "4 €",
        "map": "☕️ 4 € → 4 €",
        "cap": "Map оставляет от покупки только сумму. Тело цикла прибавляет 4 €, всего 4 €.",
        "en": "Map keeps only the amount. The loop body adds 4 €, the total is 4 €."
       },
       {
        "read": 2,
        "rows": 8,
        "state": "total = 4 € из 8",
        "bar": 0.5,
        "full": false,
        "at": [
         3,
         2,
         1,
         0
        ],
        "move": "up",
        "a": 3,
        "b": 0,
        "text": "✓ true",
        "tone": "go",
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее».",
        "en": "The loop body ran to its end. `true` goes up through the whole chain: “next one, please”."
       },
       {
        "read": 3,
        "rows": 9,
        "state": "total = 4 € из 8",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "🚕 12 €",
        "cap": "Источник вызывает `yield`: 🚕 12 € падает в Filter.",
        "en": "The source calls `yield`: 🚕 12 € drops into Filter."
       },
       {
        "read": 3,
        "rows": 10,
        "state": "total = 4 € из 8",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "🚕 12 €",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not coffee. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 4,
        "rows": 11,
        "state": "total = 4 € из 8",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "☕️ 5 €",
        "cap": "Источник вызывает `yield`: ☕️ 5 € падает в Filter.",
        "en": "The source calls `yield`: ☕️ 5 € drops into Filter."
       },
       {
        "read": 4,
        "rows": 12,
        "state": "total = 4 € из 8",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "☕️ 5 €",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 4,
        "rows": 13,
        "state": "total = 9 € из 8",
        "bar": 1,
        "full": true,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "5 €",
        "map": "☕️ 5 € → 5 €",
        "cap": "Map оставляет от покупки только сумму. Тело цикла прибавляет 5 €, всего 9 €.",
        "en": "Map keeps only the amount. The loop body adds 5 €, the total is 9 €."
       },
       {
        "read": 4,
        "rows": 13,
        "state": "total = 9 € из 8",
        "bar": 1,
        "full": true,
        "at": [
         3
        ],
        "cap": "**Угадай:** набралось 9 €, лимит 8 €. Что вернёт `yield`, и прочитает ли выписка 📚 книгу?",
        "ask": true,
        "en": "**Guess:** we have 9 €, and the limit is 8 €. What will `yield` return, and will the statement read the 📚 book?"
       },
       {
        "read": 4,
        "rows": 14,
        "state": "break!",
        "bar": 1,
        "full": true,
        "at": [
         3,
         2
        ],
        "move": "up",
        "a": 3,
        "b": 2,
        "text": "✕ false",
        "tone": "stop",
        "cap": "`break`: `yield` возвращает `false`, и Map сразу выходит.",
        "en": "`break`: `yield` returns `false`, and Map returns at once."
       },
       {
        "read": 4,
        "rows": 15,
        "state": "total = 9 € из 8",
        "bar": 1,
        "full": true,
        "at": [
         2,
         1
        ],
        "move": "up",
        "a": 2,
        "b": 1,
        "text": "✕ false",
        "tone": "stop",
        "cap": "Filter тоже получил `false` и вышел.",
        "en": "Filter got `false` too and returned."
       },
       {
        "read": 4,
        "rows": 16,
        "state": "total = 9 € из 8",
        "bar": 1,
        "full": true,
        "at": [
         1,
         0
        ],
        "move": "up",
        "a": 1,
        "b": 0,
        "text": "✕ false",
        "tone": "stop",
        "cap": "`false` дошёл до источника, и он закончил обход.",
        "en": "`false` reached the source, and the walk is over."
       },
       {
        "read": 4,
        "rows": 16,
        "state": "total = 9 € из 8",
        "bar": 1,
        "full": true,
        "at": [
         0
        ],
        "end": true,
        "tone": "stop",
        "cap": "Итог: на кофе ушло 9 €. 📚 книгу никто не прочитал: лишней работы нет, это и есть «ленивая» цепочка.",
        "en": "The result: 9 € went on coffee. Nobody read the 📚 book: there is no extra work, and that is what a “lazy” chain means."
       }
      ],
      "rows": [
       {
        "a": 0,
        "b": 1,
        "text": "🛒 42 €",
        "y": 0,
        "step": 1
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 1,
        "step": 2
       },
       {
        "a": 0,
        "b": 1,
        "text": "☕️ 4 €",
        "y": 2,
        "step": 3
       },
       {
        "a": 1,
        "b": 2,
        "text": "☕️ 4 €",
        "y": 3,
        "step": 4
       },
       {
        "a": 2,
        "b": 3,
        "text": "4 €",
        "y": 4,
        "step": 5
       },
       {
        "a": 3,
        "b": 2,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 2,
        "b": 1,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 0,
        "b": 1,
        "text": "🚕 12 €",
        "y": 6,
        "step": 7
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 7,
        "step": 8
       },
       {
        "a": 0,
        "b": 1,
        "text": "☕️ 5 €",
        "y": 8,
        "step": 9
       },
       {
        "a": 1,
        "b": 2,
        "text": "☕️ 5 €",
        "y": 9,
        "step": 10
       },
       {
        "a": 2,
        "b": 3,
        "text": "5 €",
        "y": 10,
        "step": 11
       },
       {
        "a": 3,
        "b": 2,
        "text": "✕ false",
        "y": 11,
        "step": 13
       },
       {
        "a": 2,
        "b": 1,
        "text": "✕ false",
        "y": 11,
        "step": 14
       },
       {
        "a": 1,
        "b": 0,
        "text": "✕ false",
        "y": 11,
        "step": 15
       }
      ],
      "groups": [
       {
        "from": 0,
        "type": "drop",
        "to": 1
       },
       {
        "from": 2,
        "type": "pass",
        "to": 5
       },
       {
        "from": 6,
        "type": "drop",
        "to": 7
       },
       {
        "from": 8,
        "type": "stop",
        "to": 11
       }
      ]
     },
     {
      "steps": [
       {
        "read": 0,
        "rows": 0,
        "state": "total = 0 €",
        "bar": 0,
        "full": false,
        "at": [
         3
        ],
        "cap": "Выписка по карте. Складываем траты на кофе и останавливаемся, как только набралось 8 €. `range` запускает цепочку.",
        "en": "A card statement. We add up what was spent on coffee and stop as soon as we have 8 €. `range` starts the chain."
       },
       {
        "read": 1,
        "rows": 1,
        "state": "total = 0 €",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "🛒 42 €",
        "cap": "Источник вызывает `yield`: 🛒 42 € падает в Filter.",
        "en": "The source calls `yield`: 🛒 42 € drops into Filter."
       },
       {
        "read": 1,
        "rows": 2,
        "state": "total = 0 €",
        "bar": 0,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "🛒 42 €",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not coffee. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 2,
        "rows": 3,
        "state": "total = 0 €",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "☕️ 4 €",
        "cap": "Источник вызывает `yield`: ☕️ 4 € падает в Filter.",
        "en": "The source calls `yield`: ☕️ 4 € drops into Filter."
       },
       {
        "read": 2,
        "rows": 4,
        "state": "total = 0 €",
        "bar": 0,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "☕️ 4 €",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 2,
        "rows": 5,
        "state": "total = 4 €",
        "bar": 0.5,
        "full": false,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "4 €",
        "map": "☕️ 4 € → 4 €",
        "cap": "Map оставляет от покупки только сумму. Тело цикла прибавляет 4 €, всего 4 €.",
        "en": "Map keeps only the amount. The loop body adds 4 €, the total is 4 €."
       },
       {
        "read": 2,
        "rows": 8,
        "state": "total = 4 €",
        "bar": 0.5,
        "full": false,
        "at": [
         3,
         2,
         1,
         0
        ],
        "move": "up",
        "a": 3,
        "b": 0,
        "text": "✓ true",
        "tone": "go",
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее».",
        "en": "The loop body ran to its end. `true` goes up through the whole chain: “next one, please”."
       },
       {
        "read": 3,
        "rows": 9,
        "state": "total = 4 €",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "🚕 12 €",
        "cap": "Источник вызывает `yield`: 🚕 12 € падает в Filter.",
        "en": "The source calls `yield`: 🚕 12 € drops into Filter."
       },
       {
        "read": 3,
        "rows": 10,
        "state": "total = 4 €",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "🚕 12 €",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not coffee. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 4,
        "rows": 11,
        "state": "total = 4 €",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "☕️ 5 €",
        "cap": "Источник вызывает `yield`: ☕️ 5 € падает в Filter.",
        "en": "The source calls `yield`: ☕️ 5 € drops into Filter."
       },
       {
        "read": 4,
        "rows": 12,
        "state": "total = 4 €",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "☕️ 5 €",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 4,
        "rows": 13,
        "state": "total = 9 €",
        "bar": 1,
        "full": false,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "5 €",
        "map": "☕️ 5 € → 5 €",
        "cap": "Map оставляет от покупки только сумму. Тело цикла прибавляет 5 €, всего 9 €.",
        "en": "Map keeps only the amount. The loop body adds 5 €, the total is 9 €."
       },
       {
        "read": 4,
        "rows": 16,
        "state": "total = 9 €",
        "bar": 1,
        "full": false,
        "at": [
         3,
         2,
         1,
         0
        ],
        "move": "up",
        "a": 3,
        "b": 0,
        "text": "✓ true",
        "tone": "go",
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее».",
        "en": "The loop body ran to its end. `true` goes up through the whole chain: “next one, please”."
       },
       {
        "read": 5,
        "rows": 17,
        "state": "total = 9 €",
        "bar": 1,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "📚 20 €",
        "cap": "Источник вызывает `yield`: 📚 20 € падает в Filter.",
        "en": "The source calls `yield`: 📚 20 € drops into Filter."
       },
       {
        "read": 5,
        "rows": 18,
        "state": "total = 9 €",
        "bar": 1,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "📚 20 €",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not coffee. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 5,
        "rows": 18,
        "state": "total = 9 €",
        "bar": 1,
        "full": false,
        "at": [
         3
        ],
        "end": true,
        "cap": "Покупки кончились, выписка вышла сама. На кофе ушло 9 €.",
        "en": "There are no more purchases, and the statement returned by itself. 9 € went on coffee."
       }
      ],
      "rows": [
       {
        "a": 0,
        "b": 1,
        "text": "🛒 42 €",
        "y": 0,
        "step": 1
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 1,
        "step": 2
       },
       {
        "a": 0,
        "b": 1,
        "text": "☕️ 4 €",
        "y": 2,
        "step": 3
       },
       {
        "a": 1,
        "b": 2,
        "text": "☕️ 4 €",
        "y": 3,
        "step": 4
       },
       {
        "a": 2,
        "b": 3,
        "text": "4 €",
        "y": 4,
        "step": 5
       },
       {
        "a": 3,
        "b": 2,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 2,
        "b": 1,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 0,
        "b": 1,
        "text": "🚕 12 €",
        "y": 6,
        "step": 7
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 7,
        "step": 8
       },
       {
        "a": 0,
        "b": 1,
        "text": "☕️ 5 €",
        "y": 8,
        "step": 9
       },
       {
        "a": 1,
        "b": 2,
        "text": "☕️ 5 €",
        "y": 9,
        "step": 10
       },
       {
        "a": 2,
        "b": 3,
        "text": "5 €",
        "y": 10,
        "step": 11
       },
       {
        "a": 3,
        "b": 2,
        "text": "✓ true",
        "y": 11,
        "step": 12
       },
       {
        "a": 2,
        "b": 1,
        "text": "✓ true",
        "y": 11,
        "step": 12
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 11,
        "step": 12
       },
       {
        "a": 0,
        "b": 1,
        "text": "📚 20 €",
        "y": 12,
        "step": 13
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 13,
        "step": 14
       }
      ],
      "groups": [
       {
        "from": 0,
        "type": "drop",
        "to": 1
       },
       {
        "from": 2,
        "type": "pass",
        "to": 5
       },
       {
        "from": 6,
        "type": "drop",
        "to": 7
       },
       {
        "from": 8,
        "type": "pass",
        "to": 11
       },
       {
        "from": 12,
        "type": "drop",
        "to": 13
       }
      ]
     }
    ]
   },
   {
    "tab": "🔥 Ошибки в логе",
    "lanes": [
     [
      "Строки лога",
      "Лог"
     ],
     [
      "Filter: только ERROR",
      "Filter"
     ],
     [
      "Map: строка → текст",
      "Map"
     ],
     [
      "Тело цикла",
      "Цикл"
     ]
    ],
    "items": [
     {
      "e": "💤"
     },
     {
      "e": "🔥",
      "pass": true
     },
     {
      "e": "💤"
     },
     {
      "e": "🔥",
      "pass": true
     },
     {
      "e": "📄"
     }
    ],
    "code": [
     [
      "src",
      "lines := strings.Lines(log)"
     ],
     [
      "filter",
      "errs  := Filter(lines, isError)"
     ],
     [
      "map",
      "msgs  := Map(errs, message)"
     ],
     [
      "",
      ""
     ],
     [
      "code",
      "for m := range msgs {"
     ],
     [
      "code",
      "  fmt.Println(m)"
     ],
     [
      "code",
      "  n++"
     ],
     [
      "limit",
      "  if n == 2 { break }"
     ],
     [
      "code",
      "}"
     ]
    ],
    "toggle": "хватит двух ошибок",
    "variants": [
     {
      "steps": [
       {
        "read": 0,
        "rows": 0,
        "state": "найдено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         3
        ],
        "cap": "Большой файл лога. Нужны первые две ошибки, весь файл читать незачем. `range` запускает цепочку.",
        "en": "A big log file. We need the first two errors, there is no point in reading it all. `range` starts the chain."
       },
       {
        "read": 1,
        "rows": 1,
        "state": "найдено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "💤 INFO",
        "cap": "Источник вызывает `yield`: 💤 INFO падает в Filter.",
        "en": "The source calls `yield`: 💤 INFO drops into Filter."
       },
       {
        "read": 1,
        "rows": 2,
        "state": "найдено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "💤 INFO",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not an error. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 2,
        "rows": 3,
        "state": "найдено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "🔥 ERROR",
        "cap": "Источник вызывает `yield`: 🔥 ERROR падает в Filter.",
        "en": "The source calls `yield`: 🔥 ERROR drops into Filter."
       },
       {
        "read": 2,
        "rows": 4,
        "state": "найдено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "🔥 ERROR",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 2,
        "rows": 5,
        "state": "найдено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "db down",
        "map": "🔥 ERROR → db down",
        "cap": "Map достаёт из строки текст ошибки. Тело цикла печатает «db down», это ошибка № 1.",
        "en": "Map takes the text of the error out of the line. The loop body prints “db down”: this is error number 1."
       },
       {
        "read": 2,
        "rows": 8,
        "state": "найдено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         3,
         2,
         1,
         0
        ],
        "move": "up",
        "a": 3,
        "b": 0,
        "text": "✓ true",
        "tone": "go",
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее».",
        "en": "The loop body ran to its end. `true` goes up through the whole chain: “next one, please”."
       },
       {
        "read": 3,
        "rows": 9,
        "state": "найдено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "💤 INFO",
        "cap": "Источник вызывает `yield`: 💤 INFO падает в Filter.",
        "en": "The source calls `yield`: 💤 INFO drops into Filter."
       },
       {
        "read": 3,
        "rows": 10,
        "state": "найдено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "💤 INFO",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not an error. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 4,
        "rows": 11,
        "state": "найдено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "🔥 ERROR",
        "cap": "Источник вызывает `yield`: 🔥 ERROR падает в Filter.",
        "en": "The source calls `yield`: 🔥 ERROR drops into Filter."
       },
       {
        "read": 4,
        "rows": 12,
        "state": "найдено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "🔥 ERROR",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 4,
        "rows": 13,
        "state": "найдено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "disk full",
        "map": "🔥 ERROR → disk full",
        "cap": "Map достаёт из строки текст ошибки. Тело цикла печатает «disk full», это ошибка № 2.",
        "en": "Map takes the text of the error out of the line. The loop body prints “disk full”: this is error number 2."
       },
       {
        "read": 4,
        "rows": 13,
        "state": "найдено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         3
        ],
        "cap": "**Угадай:** две ошибки найдены. Сколько ещё строк файла прочитает программа?",
        "ask": true,
        "en": "**Guess:** two errors are found. How many more lines will the program read?"
       },
       {
        "read": 4,
        "rows": 14,
        "state": "break!",
        "bar": 1,
        "full": true,
        "at": [
         3,
         2
        ],
        "move": "up",
        "a": 3,
        "b": 2,
        "text": "✕ false",
        "tone": "stop",
        "cap": "`break`: `yield` возвращает `false`, и Map сразу выходит.",
        "en": "`break`: `yield` returns `false`, and Map returns at once."
       },
       {
        "read": 4,
        "rows": 15,
        "state": "найдено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         2,
         1
        ],
        "move": "up",
        "a": 2,
        "b": 1,
        "text": "✕ false",
        "tone": "stop",
        "cap": "Filter тоже получил `false` и вышел.",
        "en": "Filter got `false` too and returned."
       },
       {
        "read": 4,
        "rows": 16,
        "state": "найдено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         1,
         0
        ],
        "move": "up",
        "a": 1,
        "b": 0,
        "text": "✕ false",
        "tone": "stop",
        "cap": "`false` дошёл до источника, и он закончил обход.",
        "en": "`false` reached the source, and the walk is over."
       },
       {
        "read": 4,
        "rows": 16,
        "state": "найдено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         0
        ],
        "end": true,
        "tone": "stop",
        "cap": "Ни одной. `false` дошёл до источника, и остаток лога 📄 никто не разбирал.",
        "en": "None. `false` reached the source, and nobody looked at the rest of the log 📄."
       }
      ],
      "rows": [
       {
        "a": 0,
        "b": 1,
        "text": "💤 INFO",
        "y": 0,
        "step": 1
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 1,
        "step": 2
       },
       {
        "a": 0,
        "b": 1,
        "text": "🔥 ERROR",
        "y": 2,
        "step": 3
       },
       {
        "a": 1,
        "b": 2,
        "text": "🔥 ERROR",
        "y": 3,
        "step": 4
       },
       {
        "a": 2,
        "b": 3,
        "text": "db down",
        "y": 4,
        "step": 5
       },
       {
        "a": 3,
        "b": 2,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 2,
        "b": 1,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 0,
        "b": 1,
        "text": "💤 INFO",
        "y": 6,
        "step": 7
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 7,
        "step": 8
       },
       {
        "a": 0,
        "b": 1,
        "text": "🔥 ERROR",
        "y": 8,
        "step": 9
       },
       {
        "a": 1,
        "b": 2,
        "text": "🔥 ERROR",
        "y": 9,
        "step": 10
       },
       {
        "a": 2,
        "b": 3,
        "text": "disk full",
        "y": 10,
        "step": 11
       },
       {
        "a": 3,
        "b": 2,
        "text": "✕ false",
        "y": 11,
        "step": 13
       },
       {
        "a": 2,
        "b": 1,
        "text": "✕ false",
        "y": 11,
        "step": 14
       },
       {
        "a": 1,
        "b": 0,
        "text": "✕ false",
        "y": 11,
        "step": 15
       }
      ],
      "groups": [
       {
        "from": 0,
        "type": "drop",
        "to": 1
       },
       {
        "from": 2,
        "type": "pass",
        "to": 5
       },
       {
        "from": 6,
        "type": "drop",
        "to": 7
       },
       {
        "from": 8,
        "type": "stop",
        "to": 11
       }
      ]
     },
     {
      "steps": [
       {
        "read": 0,
        "rows": 0,
        "state": "найдено 0",
        "bar": 0,
        "full": false,
        "at": [
         3
        ],
        "cap": "Большой файл лога. Нужны первые две ошибки, весь файл читать незачем. `range` запускает цепочку.",
        "en": "A big log file. We need the first two errors, there is no point in reading it all. `range` starts the chain."
       },
       {
        "read": 1,
        "rows": 1,
        "state": "найдено 0",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "💤 INFO",
        "cap": "Источник вызывает `yield`: 💤 INFO падает в Filter.",
        "en": "The source calls `yield`: 💤 INFO drops into Filter."
       },
       {
        "read": 1,
        "rows": 2,
        "state": "найдено 0",
        "bar": 0,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "💤 INFO",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not an error. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 2,
        "rows": 3,
        "state": "найдено 0",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "🔥 ERROR",
        "cap": "Источник вызывает `yield`: 🔥 ERROR падает в Filter.",
        "en": "The source calls `yield`: 🔥 ERROR drops into Filter."
       },
       {
        "read": 2,
        "rows": 4,
        "state": "найдено 0",
        "bar": 0,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "🔥 ERROR",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 2,
        "rows": 5,
        "state": "найдено 1",
        "bar": 0.5,
        "full": false,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "db down",
        "map": "🔥 ERROR → db down",
        "cap": "Map достаёт из строки текст ошибки. Тело цикла печатает «db down», это ошибка № 1.",
        "en": "Map takes the text of the error out of the line. The loop body prints “db down”: this is error number 1."
       },
       {
        "read": 2,
        "rows": 8,
        "state": "найдено 1",
        "bar": 0.5,
        "full": false,
        "at": [
         3,
         2,
         1,
         0
        ],
        "move": "up",
        "a": 3,
        "b": 0,
        "text": "✓ true",
        "tone": "go",
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее».",
        "en": "The loop body ran to its end. `true` goes up through the whole chain: “next one, please”."
       },
       {
        "read": 3,
        "rows": 9,
        "state": "найдено 1",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "💤 INFO",
        "cap": "Источник вызывает `yield`: 💤 INFO падает в Filter.",
        "en": "The source calls `yield`: 💤 INFO drops into Filter."
       },
       {
        "read": 3,
        "rows": 10,
        "state": "найдено 1",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "💤 INFO",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not an error. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 4,
        "rows": 11,
        "state": "найдено 1",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "🔥 ERROR",
        "cap": "Источник вызывает `yield`: 🔥 ERROR падает в Filter.",
        "en": "The source calls `yield`: 🔥 ERROR drops into Filter."
       },
       {
        "read": 4,
        "rows": 12,
        "state": "найдено 1",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "🔥 ERROR",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 4,
        "rows": 13,
        "state": "найдено 2",
        "bar": 1,
        "full": false,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "disk full",
        "map": "🔥 ERROR → disk full",
        "cap": "Map достаёт из строки текст ошибки. Тело цикла печатает «disk full», это ошибка № 2.",
        "en": "Map takes the text of the error out of the line. The loop body prints “disk full”: this is error number 2."
       },
       {
        "read": 4,
        "rows": 16,
        "state": "найдено 2",
        "bar": 1,
        "full": false,
        "at": [
         3,
         2,
         1,
         0
        ],
        "move": "up",
        "a": 3,
        "b": 0,
        "text": "✓ true",
        "tone": "go",
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее».",
        "en": "The loop body ran to its end. `true` goes up through the whole chain: “next one, please”."
       },
       {
        "read": 5,
        "rows": 17,
        "state": "найдено 2",
        "bar": 1,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "📄 INFO",
        "cap": "Источник вызывает `yield`: 📄 INFO падает в Filter.",
        "en": "The source calls `yield`: 📄 INFO drops into Filter."
       },
       {
        "read": 5,
        "rows": 18,
        "state": "найдено 2",
        "bar": 1,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "📄 INFO",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is not an error. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 5,
        "rows": 18,
        "state": "найдено 2",
        "bar": 1,
        "full": false,
        "at": [
         3
        ],
        "end": true,
        "cap": "Лог прочитан до конца, ошибок 2.",
        "en": "The log was read to the end, errors: 2."
       }
      ],
      "rows": [
       {
        "a": 0,
        "b": 1,
        "text": "💤 INFO",
        "y": 0,
        "step": 1
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 1,
        "step": 2
       },
       {
        "a": 0,
        "b": 1,
        "text": "🔥 ERROR",
        "y": 2,
        "step": 3
       },
       {
        "a": 1,
        "b": 2,
        "text": "🔥 ERROR",
        "y": 3,
        "step": 4
       },
       {
        "a": 2,
        "b": 3,
        "text": "db down",
        "y": 4,
        "step": 5
       },
       {
        "a": 3,
        "b": 2,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 2,
        "b": 1,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 0,
        "b": 1,
        "text": "💤 INFO",
        "y": 6,
        "step": 7
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 7,
        "step": 8
       },
       {
        "a": 0,
        "b": 1,
        "text": "🔥 ERROR",
        "y": 8,
        "step": 9
       },
       {
        "a": 1,
        "b": 2,
        "text": "🔥 ERROR",
        "y": 9,
        "step": 10
       },
       {
        "a": 2,
        "b": 3,
        "text": "disk full",
        "y": 10,
        "step": 11
       },
       {
        "a": 3,
        "b": 2,
        "text": "✓ true",
        "y": 11,
        "step": 12
       },
       {
        "a": 2,
        "b": 1,
        "text": "✓ true",
        "y": 11,
        "step": 12
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 11,
        "step": 12
       },
       {
        "a": 0,
        "b": 1,
        "text": "📄 INFO",
        "y": 12,
        "step": 13
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 13,
        "step": 14
       }
      ],
      "groups": [
       {
        "from": 0,
        "type": "drop",
        "to": 1
       },
       {
        "from": 2,
        "type": "pass",
        "to": 5
       },
       {
        "from": 6,
        "type": "drop",
        "to": 7
       },
       {
        "from": 8,
        "type": "pass",
        "to": 11
       },
       {
        "from": 12,
        "type": "drop",
        "to": 13
       }
      ]
     }
    ]
   },
   {
    "tab": "🪑 Свободные столики",
    "lanes": [
     [
      "count: 1, 2, 3 … ∞",
      "count"
     ],
     [
      "Filter: свободен?",
      "Filter"
     ],
     [
      "Map: номер → название",
      "Map"
     ],
     [
      "Тело цикла",
      "Цикл"
     ]
    ],
    "items": [
     {
      "e": "1"
     },
     {
      "e": "2",
      "pass": true
     },
     {
      "e": "3"
     },
     {
      "e": "4",
      "pass": true
     },
     {
      "e": "∞"
     }
    ],
    "code": [
     [
      "filter",
      "free  := Filter(count, isFree)"
     ],
     [
      "map",
      "names := Map(free, tableName)"
     ],
     [
      "",
      ""
     ],
     [
      "code",
      "for name := range names {"
     ],
     [
      "code",
      "  fmt.Println(name)"
     ],
     [
      "code",
      "  n++"
     ],
     [
      "limit",
      "  if n == 2 { break }"
     ],
     [
      "code",
      "}"
     ]
    ],
    "variants": [
     {
      "steps": [
       {
        "read": 0,
        "rows": 0,
        "state": "предложено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         3
        ],
        "cap": "Источник бесконечный: номера 1, 2, 3… Нужно предложить гостю два свободных столика. `range` запускает цепочку.",
        "en": "The source is infinite: numbers 1, 2, 3… We have to offer a guest two free tables. `range` starts the chain."
       },
       {
        "read": 1,
        "rows": 1,
        "state": "предложено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "№ 1",
        "cap": "Источник вызывает `yield`: № 1 падает в Filter.",
        "en": "The source calls `yield`: № 1 drops into Filter."
       },
       {
        "read": 1,
        "rows": 2,
        "state": "предложено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "№ 1",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: занят. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is taken. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 2,
        "rows": 3,
        "state": "предложено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "№ 2",
        "cap": "Источник вызывает `yield`: № 2 падает в Filter.",
        "en": "The source calls `yield`: № 2 drops into Filter."
       },
       {
        "read": 2,
        "rows": 4,
        "state": "предложено 0 из 2",
        "bar": 0,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "№ 2",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 2,
        "rows": 5,
        "state": "предложено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "стол 2",
        "map": "№ 2 → стол 2",
        "cap": "Map делает из номера название. Тело цикла предлагает «стол 2»: 1 из 2.",
        "en": "Map turns the number into a name. The loop body offers “table 2”: 1 of 2."
       },
       {
        "read": 2,
        "rows": 8,
        "state": "предложено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         3,
         2,
         1,
         0
        ],
        "move": "up",
        "a": 3,
        "b": 0,
        "text": "✓ true",
        "tone": "go",
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее».",
        "en": "The loop body ran to its end. `true` goes up through the whole chain: “next one, please”."
       },
       {
        "read": 3,
        "rows": 9,
        "state": "предложено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "№ 3",
        "cap": "Источник вызывает `yield`: № 3 падает в Filter.",
        "en": "The source calls `yield`: № 3 drops into Filter."
       },
       {
        "read": 3,
        "rows": 10,
        "state": "предложено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         0
        ],
        "move": "drop",
        "text": "№ 3",
        "answer": "✓ true",
        "tone": "go",
        "cap": "Не подходит: занят. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее».",
        "en": "No match: it is taken. Filter throws the value away and answers `true` to the step above: “next one, please”."
       },
       {
        "read": 4,
        "rows": 11,
        "state": "предложено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         0,
         1
        ],
        "move": "down",
        "a": 0,
        "text": "№ 4",
        "cap": "Источник вызывает `yield`: № 4 падает в Filter.",
        "en": "The source calls `yield`: № 4 drops into Filter."
       },
       {
        "read": 4,
        "rows": 12,
        "state": "предложено 1 из 2",
        "bar": 0.5,
        "full": false,
        "at": [
         1,
         2
        ],
        "move": "down",
        "a": 1,
        "text": "№ 4",
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше.",
        "en": "It matches. Filter calls its own `yield` and lets the value through."
       },
       {
        "read": 4,
        "rows": 13,
        "state": "предложено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         2,
         3
        ],
        "move": "down",
        "a": 2,
        "text": "стол 4",
        "map": "№ 4 → стол 4",
        "cap": "Map делает из номера название. Тело цикла предлагает «стол 4»: 2 из 2.",
        "en": "Map turns the number into a name. The loop body offers “table 4”: 2 of 2."
       },
       {
        "read": 4,
        "rows": 13,
        "state": "предложено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         3
        ],
        "cap": "**Угадай:** источник бесконечный. Что его остановит?",
        "ask": true,
        "en": "**Guess:** the source is infinite. What will stop it?"
       },
       {
        "read": 4,
        "rows": 14,
        "state": "break!",
        "bar": 1,
        "full": true,
        "at": [
         3,
         2
        ],
        "move": "up",
        "a": 3,
        "b": 2,
        "text": "✕ false",
        "tone": "stop",
        "cap": "`break`: `yield` возвращает `false`, и Map сразу выходит.",
        "en": "`break`: `yield` returns `false`, and Map returns at once."
       },
       {
        "read": 4,
        "rows": 15,
        "state": "предложено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         2,
         1
        ],
        "move": "up",
        "a": 2,
        "b": 1,
        "text": "✕ false",
        "tone": "stop",
        "cap": "Filter тоже получил `false` и вышел.",
        "en": "Filter got `false` too and returned."
       },
       {
        "read": 4,
        "rows": 16,
        "state": "предложено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         1,
         0
        ],
        "move": "up",
        "a": 1,
        "b": 0,
        "text": "✕ false",
        "tone": "stop",
        "cap": "`false` дошёл до источника, и он закончил обход.",
        "en": "`false` reached the source, and the walk is over."
       },
       {
        "read": 4,
        "rows": 16,
        "state": "предложено 2 из 2",
        "bar": 1,
        "full": true,
        "at": [
         0
        ],
        "end": true,
        "tone": "stop",
        "cap": "Остановил `break`: `false` поднялся до `count`, и тот вышел. Бесконечный источник в цепочке безопасен, пока кто-то внизу говорит «хватит».",
        "en": "`break` stopped it: `false` went up to `count`, and `count` returned. An infinite source in a chain is safe as long as somebody at the bottom says “enough”."
       }
      ],
      "rows": [
       {
        "a": 0,
        "b": 1,
        "text": "№ 1",
        "y": 0,
        "step": 1
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 1,
        "step": 2
       },
       {
        "a": 0,
        "b": 1,
        "text": "№ 2",
        "y": 2,
        "step": 3
       },
       {
        "a": 1,
        "b": 2,
        "text": "№ 2",
        "y": 3,
        "step": 4
       },
       {
        "a": 2,
        "b": 3,
        "text": "стол 2",
        "y": 4,
        "step": 5
       },
       {
        "a": 3,
        "b": 2,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 2,
        "b": 1,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 5,
        "step": 6
       },
       {
        "a": 0,
        "b": 1,
        "text": "№ 3",
        "y": 6,
        "step": 7
       },
       {
        "a": 1,
        "b": 0,
        "text": "✓ true",
        "y": 7,
        "step": 8
       },
       {
        "a": 0,
        "b": 1,
        "text": "№ 4",
        "y": 8,
        "step": 9
       },
       {
        "a": 1,
        "b": 2,
        "text": "№ 4",
        "y": 9,
        "step": 10
       },
       {
        "a": 2,
        "b": 3,
        "text": "стол 4",
        "y": 10,
        "step": 11
       },
       {
        "a": 3,
        "b": 2,
        "text": "✕ false",
        "y": 11,
        "step": 13
       },
       {
        "a": 2,
        "b": 1,
        "text": "✕ false",
        "y": 11,
        "step": 14
       },
       {
        "a": 1,
        "b": 0,
        "text": "✕ false",
        "y": 11,
        "step": 15
       }
      ],
      "groups": [
       {
        "from": 0,
        "type": "drop",
        "to": 1
       },
       {
        "from": 2,
        "type": "pass",
        "to": 5
       },
       {
        "from": 6,
        "type": "drop",
        "to": 7
       },
       {
        "from": 8,
        "type": "stop",
        "to": 11
       }
      ]
     }
    ]
   }
  ],
  "hookEn": "**One value goes through the whole chain, and only then is the next one taken.** There are no lists in between.",
  "talk": {
   "q": "What does it mean that a chain of iterators is lazy?",
   "en": "It means that one value goes through the whole chain before the next one is read, and there are no lists in between. Say I take a card statement, filter the coffee, turn each purchase into an amount and add the amounts up to eight euros. The statement passes one purchase to the filter. If it matches, it goes on to the next step and to my loop. When I break, false goes back up through every step, and the source stops. The book at the end of the statement is never read. So a lazy chain does no extra work, needs almost no memory, and even an infinite source is fine, as long as somebody says stop.",
   "keys": [
    "one value through all the steps",
    "no lists in between",
    "false goes back up",
    "no extra work",
    "infinite sources are fine"
   ]
  }
 },
 "chan-hand": {
  "type": "share",
  "title": "Канал без буфера: из рук в руки",
  "about": "Повар и официант — две горутины. Канал между ними — окно выдачи без полки: поставить блюдо некуда, его можно только отдать в руки.",
  "hook": "**Канал без буфера — встреча.** Кто пришёл первым, тот спит и ждёт второго. Значение копируется прямо из стека в стек.",
  "box": {
   "title": "Канал pass",
   "code": "make(chan string)",
   "where": "hchan в куче",
   "role": "src",
   "pipe": true,
   "cells": 0,
   "queues": [
    "sendq",
    "recvq"
   ],
   "none": "буфера нет: из стека в стек"
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🧑‍🍳 Повар · G1",
      "cell": "стек `dish`",
      "lines": [
       [
        "go",
        "go func() {"
       ],
       [
        "for",
        "  for _, dish := range menu {"
       ],
       [
        "send",
        "    pass <- dish"
       ],
       [
        "x1",
        "  }"
       ],
       [
        "close",
        "  close(pass)"
       ],
       [
        "x2",
        "}()"
       ]
      ]
     },
     {
      "title": "🛎️ Официант · G2",
      "cell": "стек `dish`",
      "list": "подал",
      "lines": [
       [
        "recv",
        "for dish := range pass {"
       ],
       [
        "serve",
        "  fmt.Println(dish)"
       ],
       [
        "end",
        "}"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Повар приготовил 🍕: блюдо лежит в его переменной `dish`, на стеке его горутины. Официант пока в зале.",
      "deep": "`make` создал в куче структуру `hchan`. Буфера в ней нет, зато есть две очереди спящих: `sendq` и `recvq`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "for"
        ],
        "value": [
         "🍕"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "The cook has a 🍕 ready: it lies in the variable `dish`, on the stack of the cook’s goroutine. The waiter is still in the hall.",
      "enDeep": "`make` created an `hchan` struct on the heap. It has no buffer, but it has two queues of sleepers: `sendq` and `recvq`."
     },
     {
      "cap": "**Угадай:** повар дошёл до `pass <- dish`, а официанта у окна нет. Что сделает повар?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "send"
        ],
        "value": [
         "🍕"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "**Guess:** the cook reaches `pass <- dish`, and there is no waiter at the window. What will the cook do?"
     },
     {
      "cap": "Заснёт: полки нет, 🍕 поставить некуда. Поток при этом не простаивает, он берёт другую горутину.",
      "deep": "`gopark`. В `sendq` встала запись `sudog`: кто спит и где на его стеке лежит `dish`. В дампе это `[chan send]`.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "send"
        ],
        "value": [
         "🍕"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "G1 🍕",
       ""
      ],
      "tag": "открыт",
      "en": "Fall asleep: there is no shelf, so the 🍕 has nowhere to go. The thread does not stand idle, it takes another goroutine.",
      "enDeep": "`gopark`. A `sudog` record goes into `sendq`: who sleeps and where `dish` is on that stack. In a dump this is `[chan send]`."
     },
     {
      "cap": "Официант дошёл до `range pass`, нашёл спящего повара и скопировал 🍕 **прямо из его стека** в свой.",
      "deep": "`recvDirect`: одна копия, мимо кучи. Потом `goready`: повар снова в очереди на запуск.",
      "fly": [
       "a",
       "b",
       "🍕"
      ],
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "send"
        ],
        "value": [
         "🍕",
         "gone"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "recv"
        ],
        "value": [
         "🍕"
        ],
        "items": []
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "The waiter reaches `range pass`, finds the sleeping cook and copies the 🍕 **straight from the cook’s stack** into their own.",
      "enDeep": "`recvDirect`: one copy, past the heap. Then `goready`: the cook is back in the run queue."
     },
     {
      "cap": "Дальше работают оба: официант подаёт 🍕, повар берётся за 🍜.",
      "deep": "Скопировался только заголовок строки: указатель и длина, 16 байт. Сами буквы остались на месте.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "for"
        ],
        "value": [
         "🍜"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "serve"
        ],
        "value": [
         "🍕"
        ],
        "items": [
         [
          "🍕"
         ]
        ]
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "Now both work: the waiter serves the 🍕, the cook starts the 🍜.",
      "enDeep": "Only the string header was copied: a pointer and a length, 16 bytes. The letters stayed where they were."
     },
     {
      "cap": "Теперь первым вернулся официант. 🍜 ещё не готов, и засыпает уже он.",
      "deep": "Он в `recvq`, и в его `sudog` — адрес его `dish`: туда блюдо и положат. В дампе это `[chan receive]`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "for"
        ],
        "value": [
         "🍜"
        ],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "recv"
        ],
        "value": [],
        "items": [
         [
          "🍕"
         ]
        ]
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       "G2"
      ],
      "tag": "открыт",
      "en": "This time the waiter comes back first. The 🍜 is not ready, so now the waiter falls asleep.",
      "enDeep": "The waiter is in `recvq`, and the `sudog` holds the address of their `dish`: the value will be put right there. In a dump this is `[chan receive]`."
     },
     {
      "cap": "Повар дошёл до `pass <- dish`, увидел спящего официанта и записал 🍜 **прямо в его стек**. Сам он не засыпал.",
      "deep": "`sendDirect`. Обмен через канал — единственное место, где одна горутина пишет в стек другой.",
      "fly": [
       "a",
       "b",
       "🍜"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "send"
        ],
        "value": [
         "🍜",
         "gone"
        ],
        "items": []
       },
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "recv"
        ],
        "value": [
         "🍜"
        ],
        "items": [
         [
          "🍕"
         ]
        ]
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "The cook reaches `pass <- dish`, sees the sleeping waiter and writes the 🍜 **straight into the waiter’s stack**. The cook does not sleep.",
      "enDeep": "`sendDirect`. An exchange over a channel is the only place where one goroutine writes to the stack of another."
     },
     {
      "cap": "Блюд больше нет. `close(pass)` значит «больше не будет».",
      "deep": "`closed = 1`. Всех, кто спит в `recvq`, `close` разбудил бы сразу.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "close"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "serve"
        ],
        "value": [
         "🍜"
        ],
        "items": [
         [
          "🍕"
         ],
         [
          "🍜"
         ]
        ]
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "No more dishes. `close(pass)` means “nothing more will come”.",
      "enDeep": "`closed = 1`. Everybody asleep in `recvq` would be woken by `close` at once."
     },
     {
      "cap": "Официант вернулся к окну, а канал закрыт. `range` заканчивает цикл сам, без `break`.",
      "deep": "Каждый круг `range` — это `dish, ok := <-pass`. Пришло `ok == false` — цикл окончен.",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [
         "end"
        ],
        "value": [],
        "items": [
         [
          "🍕"
         ],
         [
          "🍜"
         ]
        ]
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "The waiter comes back to the window, and the channel is closed. `range` ends the loop by itself, no `break` needed.",
      "enDeep": "Every round of `range` is `dish, ok := <-pass`. When `ok == false`, the loop is over."
     }
    ]
   }
  ],
  "hookEn": "**An unbuffered channel is a meeting.** Whoever comes first sleeps and waits for the other. The value is copied straight from stack to stack.",
  "talk": {
   "q": "What happens when a goroutine sends on an unbuffered channel?",
   "en": "An unbuffered channel is a meeting point of two goroutines: the send completes only when another goroutine receives. If the receiver is not there yet, the sender goes to sleep in the send queue of the channel, and its thread runs other goroutines. When the receiver comes, it copies the value straight from the stack of the sleeping sender and wakes it up. It works the other way round too: if the receiver came first, the sender writes the value directly into the stack of the receiver and does not sleep at all. So an unbuffered channel passes a value and synchronizes two goroutines at the same time.",
   "keys": [
    "a meeting point of two goroutines",
    "the first one sleeps in a queue",
    "copied from stack to stack",
    "passes a value and synchronizes"
   ]
  }
 },
 "chan-buffer": {
  "type": "share",
  "title": "Канал с буфером: полка на два места",
  "about": "Та же кухня, но в окне выдачи появилась полка на два блюда: `make(chan string, 2)`.",
  "hook": "**Буфер — это полка.** Есть место — отправитель не засыпает, полка полна — спит. Первым уходит то, что поставили первым.",
  "box": {
   "title": "Канал pass",
   "code": "make(chan string, 2)",
   "where": "hchan в куче",
   "role": "src",
   "pipe": true,
   "cells": 2,
   "queues": [
    "sendq",
    "recvq"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🧑‍🍳 Повар · G1",
      "cell": "стек `dish`",
      "lines": [
       [
        "go",
        "go func() {"
       ],
       [
        "for",
        "  for _, dish := range menu {"
       ],
       [
        "send",
        "    pass <- dish"
       ],
       [
        "x1",
        "  }"
       ],
       [
        "close",
        "  close(pass)"
       ],
       [
        "x2",
        "}()"
       ]
      ]
     },
     {
      "title": "🛎️ Официант · G2",
      "cell": "стек `dish`",
      "list": "подал",
      "lines": [
       [
        "recv",
        "for dish := range pass {"
       ],
       [
        "serve",
        "  fmt.Println(dish)"
       ],
       [
        "end",
        "}"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Повар ставит 🍕 на полку и **не засыпает**: место есть, официант пока не нужен.",
      "deep": "Копия из стека в кучу: `buf[sendx] = dish`, потом `sendx` сдвигается.",
      "fly": [
       "a",
       "cell0",
       "🍕"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "send"
        ],
        "value": [
         "🍕",
         "gone"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍕",
       ""
      ],
      "marks": [
       "recvx",
       "sendx"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "The cook puts the 🍕 on the shelf and **does not sleep**: there is room, and the waiter is not needed yet.",
      "enDeep": "A copy from the stack to the heap: `buf[sendx] = dish`, then `sendx` moves on."
     },
     {
      "cap": "🍜 — на второе место. Снова без ожидания.",
      "deep": "`buf` — кольцо: за последней ячейкой снова нулевая, поэтому `sendx` опять 0.",
      "fly": [
       "a",
       "cell1",
       "🍜"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "send"
        ],
        "value": [
         "🍜",
         "gone"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍕",
       "🍜"
      ],
      "marks": [
       "recvx sendx",
       ""
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "The 🍜 takes the second place. No waiting again.",
      "enDeep": "`buf` is a ring: after the last cell comes cell zero, so `sendx` is 0 again."
     },
     {
      "cap": "**Угадай:** готов 🥗, а полка полна. Что будет на строке `pass <- dish`?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "send"
        ],
        "value": [
         "🥗"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍕",
       "🍜"
      ],
      "marks": [
       "recvx sendx",
       ""
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "**Guess:** the 🥗 is ready, but the shelf is full. What happens at `pass <- dish`?"
     },
     {
      "cap": "Повар засыпает, 🥗 остаётся у него на стеке. Буфер не убирает ожидание, а только откладывает его.",
      "deep": "`qcount == dataqsiz`: мест нет. В `sendq` — `sudog` с адресом 🥗.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "send"
        ],
        "value": [
         "🥗"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍕",
       "🍜"
      ],
      "marks": [
       "recvx sendx",
       ""
      ],
      "queues": [
       "G1 🥗",
       ""
      ],
      "tag": "открыт",
      "en": "The cook falls asleep, and the 🥗 stays on the cook’s stack. A buffer does not remove waiting, it only puts it off.",
      "enDeep": "`qcount == dataqsiz`: no room. A `sudog` with the address of the 🥗 waits in `sendq`."
     },
     {
      "cap": "Пришёл официант и взял 🍕: первым уходит то, что поставили первым.",
      "deep": "Копия из кучи в стек: `dish = buf[recvx]`. Через буфер выходит две копии вместо одной.",
      "fly": [
       "cell0",
       "b",
       "🍕"
      ],
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "send"
        ],
        "value": [
         "🥗"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "recv"
        ],
        "value": [
         "🍕"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       "🍜"
      ],
      "marks": [
       "recvx sendx",
       ""
      ],
      "queues": [
       "G1 🥗",
       ""
      ],
      "tag": "открыт",
      "en": "The waiter comes and takes the 🍕: what was put first leaves first.",
      "enDeep": "A copy from the heap to the stack: `dish = buf[recvx]`. Through a buffer it takes two copies instead of one."
     },
     {
      "cap": "И сразу сам кладёт в эту ячейку 🥗 со стека спящего повара, а его будит. Повторять отправку повару не нужно.",
      "deep": "Это один вызов `recv` под одним `lock`. `recvx` стал 1: следующим уйдёт 🍜, порядок цел.",
      "fly": [
       "a",
       "cell0",
       "🥗"
      ],
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "send"
        ],
        "value": [
         "🥗",
         "gone"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "recv"
        ],
        "value": [
         "🍕"
        ],
        "items": []
       }
      ],
      "cells": [
       "🥗",
       "🍜"
      ],
      "marks": [
       "",
       "recvx sendx"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "And right away the waiter puts the 🥗 from the sleeping cook’s stack into this cell and wakes the cook. The cook does not have to send again.",
      "enDeep": "It is one call of `recv` under one `lock`. `recvx` is now 1: the 🍜 leaves next, so the order is safe."
     },
     {
      "cap": "Блюд больше нет: `close(pass)`. На полке ещё стоят 🍜 и 🥗.",
      "deep": "Поменялся только флаг: `closed = 1`. Буфер не тронут.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "close"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "serve"
        ],
        "value": [
         "🍕"
        ],
        "items": [
         [
          "🍕"
         ]
        ]
       }
      ],
      "cells": [
       "🥗",
       "🍜"
      ],
      "marks": [
       "",
       "recvx sendx"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "No more dishes: `close(pass)`. The 🍜 and the 🥗 are still on the shelf.",
      "enDeep": "Only the flag has changed: `closed = 1`. The buffer is untouched."
     },
     {
      "cap": "**Угадай:** канал закрыт. 🍜 и 🥗 пропадут?",
      "ask": true,
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "recv"
        ],
        "value": [],
        "items": [
         [
          "🍕"
         ]
        ]
       }
      ],
      "cells": [
       "🥗",
       "🍜"
      ],
      "marks": [
       "",
       "recvx sendx"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "**Guess:** the channel is closed. Are the 🍜 and the 🥗 lost?"
     },
     {
      "cap": "Нет: закрытый канал отдаёт всё, что в нём осталось. Официант берёт 🍜 из `buf[1]`.",
      "deep": "Конец наступает, только когда `closed == 1` и `qcount == 0` одновременно.",
      "fly": [
       "cell1",
       "b",
       "🍜"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "recv"
        ],
        "value": [
         "🍜"
        ],
        "items": [
         [
          "🍕"
         ]
        ]
       }
      ],
      "cells": [
       "🥗",
       ""
      ],
      "marks": [
       "recvx",
       "sendx"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "No: a closed channel gives away everything that is left in it. The waiter takes the 🍜 from `buf[1]`.",
      "enDeep": "It is the end only when `closed == 1` and `qcount == 0` together."
     },
     {
      "cap": "И 🥗 тоже, из `buf[0]`: чтение пошло по второму кругу.",
      "deep": "Пустую ячейку рантайм обнуляет, иначе сборщик мусора считал бы строку нужной.",
      "fly": [
       "cell0",
       "b",
       "🥗"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "recv"
        ],
        "value": [
         "🥗"
        ],
        "items": [
         [
          "🍕"
         ],
         [
          "🍜"
         ]
        ]
       }
      ],
      "cells": [
       "",
       ""
      ],
      "marks": [
       "",
       "recvx sendx"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "And the 🥗 too, from `buf[0]`: reading has gone round the ring.",
      "enDeep": "The runtime clears the empty cell, or the garbage collector would think the string is still needed."
     },
     {
      "cap": "Полка пуста, канал закрыт — и только теперь `range` заканчивает цикл.",
      "deep": "`closed == 1` и `qcount == 0`: чтение вернуло `ok == false`.",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [
         "end"
        ],
        "value": [],
        "items": [
         [
          "🍕"
         ],
         [
          "🍜"
         ],
         [
          "🥗"
         ]
        ]
       }
      ],
      "cells": [
       "",
       ""
      ],
      "marks": [
       "",
       "recvx sendx"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "The shelf is empty and the channel is closed. Only now does `range` end the loop.",
      "enDeep": "`closed == 1` and `qcount == 0`: the receive returned `ok == false`."
     }
    ]
   }
  ],
  "hookEn": "**A buffer is a shelf.** While there is room, the sender does not sleep; when the shelf is full, it does. What was put first leaves first.",
  "talk": {
   "q": "What does a channel buffer change, and what does it not change?",
   "en": "A buffer is a small queue inside the channel, so a sender does not have to wait for a receiver while there is a free slot. For example, with a buffer of two, a producer can send two values and go on working. The third send still blocks, because the buffer only delays waiting, it does not remove it. The order does not change: values come out in the order they went in. And closing the channel does not lose what is inside: the receiver first takes everything that is left in the buffer, and only then gets ok equal to false.",
   "keys": [
    "a queue inside the channel",
    "a free slot — no waiting",
    "a full buffer blocks the sender",
    "first in, first out",
    "close keeps what is left"
   ]
  }
 },
 "chan-close": {
  "type": "share",
  "title": "close: кухня закрылась",
  "about": "Что видит официант, когда блюд больше не будет, и что случится, если повар про это забудет.",
  "hook": "**`close` значит «больше не будет».** Читатель доберёт остаток и дальше сразу получает `ok == false`; отправка после `close` — паника.",
  "box": {
   "title": "Канал pass",
   "code": "make(chan string, 1)",
   "where": "hchan в куче",
   "role": "src",
   "pipe": true,
   "cells": 1,
   "queues": [
    "sendq",
    "recvq"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🧑‍🍳 Повар · G1",
      "cell": "стек `dish`",
      "lines": [
       [
        "soup",
        "pass <- \"soup\""
       ],
       [
        "close",
        "close(pass)"
       ],
       [
        "",
        ""
       ],
       [
        "cake",
        "pass <- \"cake\""
       ]
      ]
     },
     {
      "title": "🛎️ Официант · G2",
      "cell": "стек `dish`",
      "list": "вывод",
      "lines": [
       [
        "r1",
        "dish, ok := <-pass"
       ],
       [
        "p1",
        "fmt.Printf(\"%q %t\\n\", dish, ok)"
       ],
       [
        "r2",
        "dish, ok = <-pass"
       ],
       [
        "p2",
        "fmt.Printf(\"%q %t\\n\", dish, ok)"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Повар ставит на полку последнее блюдо, 🍜.",
      "deep": "Буфер на одно место: в кольце `buf` одна ячейка.",
      "fly": [
       "a",
       "cell0",
       "🍜"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "soup"
        ],
        "value": [
         "🍜",
         "gone"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍜"
      ],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "The cook puts the last dish on the shelf, a 🍜.",
      "enDeep": "A buffer for one value: the ring `buf` has a single cell."
     },
     {
      "cap": "И закрывает канал: «новых не будет». 🍜 остаётся на полке.",
      "deep": "`closed = 1`. Закрыть второй раз нельзя: паника `close of closed channel`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "close"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍜"
      ],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "And closes the channel: “nothing new will come”. The 🍜 stays on the shelf.",
      "enDeep": "`closed = 1`. You cannot close it twice: the panic is `close of closed channel`."
     },
     {
      "cap": "Официант берёт 🍜. `ok == true`: это настоящее блюдо.",
      "deep": "Канал закрыт, но `qcount == 1`: сначала отдаётся остаток.",
      "tone": "go",
      "fly": [
       "cell0",
       "b",
       "🍜"
      ],
      "lanes": [
       {
        "state": "away",
        "tag": "моет плиту",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "r1",
         "p1"
        ],
        "value": [
         "🍜"
        ],
        "items": [
         [
          "\"soup\" true"
         ]
        ]
       }
      ],
      "cells": [
       ""
      ],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "The waiter takes the 🍜. `ok == true`: this is a real dish.",
      "enDeep": "The channel is closed, but `qcount == 1`: the rest is given away first."
     },
     {
      "cap": "**Угадай:** канал закрыт, полка пуста, а официант снова делает `<-pass`. Он заснёт?",
      "ask": true,
      "lanes": [
       {
        "state": "away",
        "tag": "моет плиту",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "r2"
        ],
        "value": [],
        "items": [
         [
          "\"soup\" true"
         ]
        ]
       }
      ],
      "cells": [
       ""
      ],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "**Guess:** the channel is closed, the shelf is empty, and the waiter does `<-pass` again. Will the waiter fall asleep?"
     },
     {
      "cap": "Нет, канал ответит сразу: пустая строка и `ok == false`. Спроси хоть сто раз, ответ тот же.",
      "deep": "`closed == 1` и `qcount == 0`: рантайм обнуляет `dish` и возвращается. В `recvq` никто не встал.",
      "tone": "stop",
      "fly": [
       "cell0",
       "b",
       "\"\""
      ],
      "lanes": [
       {
        "state": "away",
        "tag": "моет плиту",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "r2",
         "p2"
        ],
        "value": [
         "\"\""
        ],
        "items": [
         [
          "\"soup\" true"
         ],
         [
          "\"\" false"
         ]
        ]
       }
      ],
      "cells": [
       ""
      ],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "No, the channel answers at once: an empty string and `ok == false`. Ask a hundred times, the answer is the same.",
      "enDeep": "`closed == 1` and `qcount == 0`: the runtime clears `dish` and returns. Nobody joins `recvq`."
     },
     {
      "cap": "**Угадай:** повар забыл, что закрыл канал, и ставит на полку 🍰: `pass <- \"cake\"`. Что будет?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "cake"
        ],
        "value": [
         "🍰"
        ],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": [
         [
          "\"soup\" true"
         ],
         [
          "\"\" false"
         ]
        ]
       }
      ],
      "cells": [
       ""
      ],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "**Guess:** the cook forgot that the channel is closed and puts a 🍰 on the shelf: `pass <- \"cake\"`. What happens?"
     },
     {
      "cap": "**Паника:** `send on closed channel`. Поэтому закрывает канал тот, кто отправляет, и только один раз.",
      "deep": "`chansend` смотрит на `closed` первым делом, раньше очередей и буфера.",
      "tone": "stop",
      "lanes": [
       {
        "state": "fail",
        "tag": "💥 паника",
        "hot": [
         "cake"
        ],
        "value": [
         "🍰"
        ],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": [
         [
          "\"soup\" true"
         ],
         [
          "\"\" false"
         ]
        ]
       }
      ],
      "cells": [
       ""
      ],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "закрыт",
      "en": "**A panic:** `send on closed channel`. So the one who sends closes the channel, and only once.",
      "enDeep": "`chansend` checks `closed` first of all, before the queues and the buffer."
     }
    ]
   }
  ],
  "hookEn": "**`close` means “nothing more will come”.** The reader takes what is left and then gets `ok == false` at once; a send after `close` panics.",
  "talk": {
   "q": "What can you do with a closed channel?",
   "en": "Closing a channel tells the receivers that no more values will come. Receiving from a closed channel is always safe. First you get the values that are left in the buffer, and after that every receive returns immediately with the zero value and ok equal to false, so a range loop ends by itself. Sending is a different story: a send on a closed channel panics, and so does a second close. That is why the rule is simple: the goroutine that sends closes the channel, and it does it only once. If there are several senders, I wait for all of them with a WaitGroup and then close the channel.",
   "keys": [
    "close means no more values",
    "receivers drain the buffer",
    "then zero value, ok is false",
    "send or second close panics",
    "the sender closes, once"
   ]
  }
 },
 "chan-lab": {
  "type": "lab",
  "model": "channel",
  "title": "Попробуй сам: усыпи, разбуди, урони",
  "about": "Каждое нажатие — новая горутина с одной операцией. Канал ответит так же, как настоящий: модель сверена с рантаймом Go.",
  "hook": "**Четыре проверки, всегда по порядку:** закрыт? кто-то спит на той стороне? есть место или блюдо в буфере? иначе — спать.",
  "hello": "Выбери размер буфера и нажимай. Слева и справа — четыре проверки, которые канал делает при каждой операции; сработавшая загорится.",
  "box": {
   "title": "Канал pass",
   "where": "hchan в куче",
   "role": "src",
   "pipe": true,
   "queues": [
    "qcount",
    "closed"
   ],
   "none": "буфера нет: из стека в стек"
  },
  "sizes": [
   0,
   1,
   2,
   3
  ],
  "size": 1,
  "ops": [
   "pass <- 🍕",
   "<-pass",
   "close(pass)"
  ],
  "left": [
   "Спят повара",
   "pass <- dish",
   [
    [
     "send-closed",
     "`closed` → паника"
    ],
    [
     "send-direct",
     "официант спит → прямо ему в стек"
    ],
    [
     "send-buffer",
     "есть место → в `buf`"
    ],
    [
     "send-park",
     "иначе → в `sendq` и спать"
    ]
   ]
  ],
  "right": [
   "Спят официанты",
   "dish, ok := <-pass",
   [
    [
     "recv-closed",
     "`closed` и пусто → `ok == false`"
    ],
    [
     "recv-direct",
     "повар спит → забрать, разбудить"
    ],
    [
     "recv-buffer",
     "есть в `buf` → взять"
    ],
    [
     "recv-park",
     "иначе → в `recvq` и спать"
    ]
   ]
  ],
  "goals": [
   {
    "text": "Усыпи повара",
    "events": [
     "send-park"
    ]
   },
   {
    "text": "Разбуди его",
    "events": [
     "recv-direct"
    ]
   },
   {
    "text": "Отдай блюдо прямо в стек спящему официанту",
    "events": [
     "send-direct"
    ]
   },
   {
    "text": "Получи `ok == false`",
    "events": [
     "recv-closed"
    ]
   },
   {
    "text": "Найди все способы уронить программу",
    "events": [
     "send-closed",
     "close-closed",
     "close-writers"
    ]
   }
  ]
 },
 "mutex-lost": {
  "type": "share",
  "title": "Без мьютекса: деньги пропали",
  "about": "Общий сейф, в нём 100 ₽. Аня кладёт 50, Борис — 30, одновременно и без замка.",
  "hook": "**`x += 1` — это три действия.** Между чтением и записью успевает влезть другая горутина, и чья-то запись пропадает.",
  "box": {
   "title": "Сейф",
   "code": "balance",
   "where": "общая память",
   "role": "src",
   "cells": 1,
   "queues": []
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "👩 Аня · G1",
      "cell": "стек `b`",
      "lines": [
       [
        "ra",
        "b := balance"
       ],
       [
        "ia",
        "b += 50"
       ],
       [
        "wa",
        "balance = b"
       ]
      ]
     },
     {
      "title": "👨 Борис · G2",
      "cell": "стек `b`",
      "lines": [
       [
        "rb",
        "b := balance"
       ],
       [
        "ib",
        "b += 30"
       ],
       [
        "wb",
        "balance = b"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Аня кладёт 50 ₽. Сначала она **читает** баланс к себе на стек: 100.",
      "deep": "`balance += 50` — не одно действие, а три: прочитать, сложить, записать.",
      "fly": [
       "cell0",
       "a",
       "100"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ra"
        ],
        "value": [
         "100"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "100 ₽"
      ],
      "marks": [],
      "queues": [],
      "tag": "без замка",
      "en": "Anna deposits 50 ₽. First she **reads** the balance onto her stack: 100.",
      "enDeep": "`balance += 50` is not one action but three: read, add, write."
     },
     {
      "cap": "Борис делает то же со своими 30 ₽ и тоже читает 100: Аня ещё ничего не записала.",
      "deep": "Горутины на разных ядрах, и порядка между ними никто не обещал.",
      "fly": [
       "cell0",
       "b",
       "100"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ra"
        ],
        "value": [
         "100"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "rb"
        ],
        "value": [
         "100"
        ],
        "items": []
       }
      ],
      "cells": [
       "100 ₽"
      ],
      "marks": [],
      "queues": [],
      "tag": "без замка",
      "en": "Boris does the same with his 30 ₽ and also reads 100: Anna has not written anything yet.",
      "enDeep": "The goroutines run on different cores, and nobody promised any order between them."
     },
     {
      "cap": "Каждый считает у себя. У Ани вышло 150, у Бориса 130.",
      "deep": "Обе суммы правильные, только посчитаны от одного и того же старого баланса.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ia"
        ],
        "value": [
         "150"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ib"
        ],
        "value": [
         "130"
        ],
        "items": []
       }
      ],
      "cells": [
       "100 ₽"
      ],
      "marks": [],
      "queues": [],
      "tag": "без замка",
      "en": "Each of them counts on their own. Anna gets 150, Boris gets 130.",
      "enDeep": "Both sums are right, but both start from the same old balance."
     },
     {
      "cap": "Аня записала 150. Пока всё хорошо.",
      "fly": [
       "a",
       "cell0",
       "150"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "wa"
        ],
        "value": [
         "150"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ib"
        ],
        "value": [
         "130"
        ],
        "items": []
       }
      ],
      "cells": [
       "150 ₽"
      ],
      "marks": [],
      "queues": [],
      "tag": "без замка",
      "en": "Anna writes 150. So far so good."
     },
     {
      "cap": "**Угадай:** теперь `balance = b` выполняет Борис. Сколько будет в сейфе: 130, 150 или 180?",
      "ask": true,
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "wb"
        ],
        "value": [
         "130"
        ],
        "items": []
       }
      ],
      "cells": [
       "150 ₽"
      ],
      "marks": [],
      "queues": [],
      "tag": "без замка",
      "en": "**Guess:** now Boris runs `balance = b`. How much will be in the safe: 130, 150 or 180?"
     },
     {
      "cap": "130. Борис затёр запись Ани, и её 50 ₽ **пропали**. Ни ошибки, ни паники.",
      "deep": "Живые прогоны: на 200 000 таких пар деньги пропадали от 21 до 112 раз. Обычный тест почти всегда зелёный, `go test -race` ловит сразу.",
      "tone": "stop",
      "fly": [
       "b",
       "cell0",
       "130"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "wb"
        ],
        "value": [
         "130"
        ],
        "items": []
       }
      ],
      "cells": [
       "130 ₽"
      ],
      "marks": [],
      "queues": [],
      "tag": "без замка",
      "en": "130. Boris overwrote Anna’s write, and her 50 ₽ **are gone**. No error, no panic.",
      "enDeep": "Real runs: out of 200,000 such pairs the money was lost from 21 to 112 times. A plain test is almost always green; `go test -race` catches it at once."
     }
    ]
   }
  ],
  "hookEn": "**`x += 1` is three actions.** Another goroutine can get in between the read and the write, and somebody’s write is lost.",
  "talk": {
   "q": "Why is a plain counter not safe when two goroutines change it?",
   "en": "Because an increment looks like one action, but it is three: read the value, add to it, write it back. Say an account holds one hundred, and two goroutines deposit fifty and thirty at the same time. Both read one hundred. The first writes one hundred and fifty, and then the second writes one hundred and thirty, so the first deposit is lost. There is no error and no panic. It is also rare: a few dozen cases in two hundred thousand runs, so ordinary tests stay green. That is why I run go test with the race flag, and protect the balance with a mutex or an atomic.",
   "keys": [
    "read, add, write back",
    "both read the old value",
    "the second write wins",
    "rare, so tests stay green",
    "race flag; mutex or atomic"
   ]
  }
 },
 "mutex-lock": {
  "type": "share",
  "title": "Мьютекс: один ключ от двери",
  "about": "Тот же сейф, но теперь за дверью. Ключ один и висит на крючке: кто его взял, тот внутри.",
  "hook": "**Мьютекс — один ключ.** Кто взял, тот внутри, остальные спят. `Unlock` будит первого в очереди, но ключ тот берёт сам.",
  "box": {
   "title": "Мьютекс mu",
   "code": "sync.Mutex",
   "where": "8 байт: state и sema",
   "role": "filter",
   "cells": 2,
   "labels": [
    "крючок",
    "balance"
   ],
   "queues": [
    "state",
    "sema"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "👩 Аня · G1",
      "cell": "в руке",
      "lines": [
       [
        "la",
        "mu.Lock()"
       ],
       [
        "ia",
        "balance += 50"
       ],
       [
        "ua",
        "mu.Unlock()"
       ]
      ]
     },
     {
      "title": "👨 Борис · G2",
      "cell": "в руке",
      "lines": [
       [
        "lb",
        "mu.Lock()"
       ],
       [
        "ib",
        "balance += 30"
       ],
       [
        "ub",
        "mu.Unlock()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Аня первой дошла до `mu.Lock()`. Ключ на месте: она забирает его и входит.",
      "deep": "Быстрый путь: одна операция `CAS`, `state` 0 → 1. Планировщик об этом даже не узнаёт.",
      "fly": [
       "cell0",
       "a",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "la"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "100 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "Anna is the first to reach `mu.Lock()`. The key is there: she takes it and goes in.",
      "enDeep": "The fast path: one `CAS`, `state` 0 → 1. The scheduler does not even know."
     },
     {
      "cap": "**Угадай:** Борис тоже дошёл до `mu.Lock()`, а ключа нет. Он сразу заснёт?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ia"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "100 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "**Guess:** Boris reaches `mu.Lock()` too, and there is no key. Does he fall asleep at once?"
     },
     {
      "cap": "Не сразу. Сначала немного покрутится у двери: вдруг Аня вот-вот выйдет.",
      "deep": "До 4 коротких пауз: на x86 по 30 инструкций `PAUSE`, на arm64 около 30 нс. Только если ядер несколько, кто-то ещё работает, а в своей очереди P пусто.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ia"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "🌀 крутится",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "100 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "Not at once. First he hangs around the door for a moment: maybe Anna is about to leave.",
      "enDeep": "Up to 4 short pauses: on x86 each is 30 `PAUSE` instructions, on arm64 about 30 ns. Only if there are several cores, somebody else is running, and the local queue of this P is empty."
     },
     {
      "cap": "Ключа всё нет, и Борис засыпает. Ядро свободно для других горутин.",
      "deep": "`state` = 9: замок закрыт (1) и один спит (8). Очередь спящих — у семафора `sema`. В дампе это `[sync.Mutex.Lock]`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ia"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "100 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "9",
       "G2"
      ],
      "tag": "закрыт",
      "en": "Still no key, and Boris falls asleep. The core is free for other goroutines.",
      "enDeep": "`state` = 9: locked (1) and one sleeper (8). The queue of sleepers belongs to the semaphore `sema`. In a dump this is `[sync.Mutex.Lock]`."
     },
     {
      "cap": "Аня у сейфа одна: прочитала 100, записала 150. Влезть между чтением и записью некому.",
      "deep": "Борис спит: ни ядра, ни потока он сейчас не занимает.",
      "fly": [
       "ia",
       "cell1",
       "150"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ia"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "9",
       "G2"
      ],
      "tag": "закрыт",
      "en": "Anna is alone at the safe: she reads 100 and writes 150. Nobody can get in between.",
      "enDeep": "Boris sleeps: right now he takes neither a core nor a thread."
     },
     {
      "cap": "Аня вышла и повесила ключ. Раз кто-то спит, `Unlock` будит первого в очереди.",
      "deep": "`state` 9 → 8 → 2: замок открыт, спящих не осталось, стоит бит «одного уже разбудили».",
      "fly": [
       "a",
       "cell0",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ua"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🔑",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "2",
       ""
      ],
      "tag": "открыт",
      "en": "Anna leaves and hangs the key back. Somebody is asleep, so `Unlock` wakes the first in the queue.",
      "enDeep": "`state` 9 → 8 → 2: the lock is open, no sleepers are left, and the bit “one has been woken” is set."
     },
     {
      "cap": "Борис проснулся и берёт ключ **сам**: в руки его не дают. Окажись рядом кто-то проворнее, ключ достался бы ему.",
      "deep": "Снова `CAS`, `state` 2 → 1. Что спасает Бориса от вечного ожидания — в следующей схеме.",
      "fly": [
       "cell0",
       "b",
       "🔑"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "lb"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "Boris wakes up and takes the key **himself**: nobody hands it to him. If somebody quicker were nearby, the key would be theirs.",
      "enDeep": "`CAS` again, `state` 2 → 1. What saves Boris from waiting forever is in the next diagram."
     },
     {
      "cap": "Борис видит уже 150 и записывает 180. Все деньги на месте.",
      "deep": "`Unlock` не только открывает дверь: всё, что Аня записала до него, обязательно увидит тот, кто войдёт следующим.",
      "tone": "go",
      "fly": [
       "ib",
       "cell1",
       "180"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ib"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       "180 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "Boris already sees 150 and writes 180. All the money is there.",
      "enDeep": "`Unlock` does more than open the door: whoever comes in next is sure to see everything Anna wrote before it."
     },
     {
      "cap": "Борис вышел. Ключ на крючке, никто не ждёт.",
      "deep": "Быстрый путь `Unlock`: вычел 1, получил 0 — будить некого.",
      "fly": [
       "b",
       "cell0",
       "🔑"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [
         "ub"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🔑",
       "180 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "0",
       ""
      ],
      "tag": "открыт",
      "en": "Boris leaves. The key is on the hook, nobody waits.",
      "enDeep": "The fast path of `Unlock`: subtract 1, get 0, nobody to wake."
     }
    ]
   }
  ],
  "hookEn": "**A mutex is one key.** Whoever has it is inside, the others sleep. `Unlock` wakes the first in the queue, but that one takes the key by itself.",
  "talk": {
   "q": "What does a goroutine do when the mutex is already locked?",
   "en": "A mutex lets one goroutine at a time into a critical section. If it is free, Lock is a single compare-and-swap and the scheduler is not involved. If it is taken, the goroutine first spins for a very short time, because the owner may be about to leave. Then it goes to sleep in a queue, and its core runs other goroutines. Unlock opens the mutex and wakes the first sleeper. An important detail: in normal mode the mutex is not handed over. The woken goroutine has to take it itself and may lose to a newcomer. Unlock also publishes data: whoever locks next sees everything written before the Unlock.",
   "keys": [
    "one goroutine at a time",
    "free: one compare-and-swap",
    "spin a little, then sleep",
    "Unlock wakes, does not hand over",
    "the next owner sees the writes"
   ]
  }
 },
 "mutex-starve": {
  "type": "share",
  "title": "Проскочил без очереди: режим голодания",
  "about": "Вера в цикле берёт ключ, считает деньги и сразу берёт его снова. Борис спит у двери. Дождётся ли он?",
  "hook": "**Обычно ключ берёт тот, кто быстрее.** Но если кто-то ждёт дольше 1 мс, ключ отдадут ему прямо в руки.",
  "box": {
   "title": "Мьютекс mu",
   "code": "sync.Mutex",
   "where": "8 байт: state и sema",
   "role": "filter",
   "cells": 2,
   "labels": [
    "крючок",
    "balance"
   ],
   "queues": [
    "state",
    "sema"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "👧 Вера · G3",
      "cell": "в руке",
      "lines": [
       [
        "f",
        "for range 1000 {"
       ],
       [
        "lv",
        "  mu.Lock()"
       ],
       [
        "cv",
        "  countMoney()"
       ],
       [
        "uv",
        "  mu.Unlock()"
       ],
       [
        "e",
        "}"
       ]
      ]
     },
     {
      "title": "👨 Борис · G2",
      "cell": "в руке",
      "lines": [
       [
        "lb",
        "mu.Lock()"
       ],
       [
        "ib",
        "balance += 30"
       ],
       [
        "ub",
        "mu.Unlock()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Вера внутри, считает деньги. Борис спит у двери.",
      "deep": "`state` = 9: закрыт (1) и один спит (8).",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "cv"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "9",
       "G2"
      ],
      "tag": "закрыт",
      "en": "Vera is inside, counting the money. Boris sleeps at the door.",
      "enDeep": "`state` = 9: locked (1) and one sleeper (8)."
     },
     {
      "cap": "Вера повесила ключ, и `Unlock` разбудил Бориса.",
      "deep": "`state` = 2. Борис пока только в очереди на запуск: до ядра ему ещё нужно добраться.",
      "fly": [
       "a",
       "cell0",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "uv"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🔑",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "2",
       ""
      ],
      "tag": "открыт",
      "en": "Vera hangs the key up, and `Unlock` wakes Boris.",
      "enDeep": "`state` = 2. Boris is only in the run queue: he still has to get to a core."
     },
     {
      "cap": "А Вера уже на ядре. Она начала новый круг и забрала ключ первой.",
      "deep": "`CAS`, `state` 2 → 3. Так задумано: отдать ключ тому, кто уже бежит, быстрее, чем ждать разбуженного.",
      "fly": [
       "cell0",
       "a",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "lv"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "3",
       ""
      ],
      "tag": "закрыт",
      "en": "But Vera is already on a core. She starts a new round and takes the key first.",
      "enDeep": "`CAS`, `state` 2 → 3. It is by design: giving the key to somebody who is already running is faster than waiting for a sleeper."
     },
     {
      "cap": "Борис добежал, а дверь закрыта. Он засыпает снова, но теперь **первым** в очереди, а не последним.",
      "deep": "`state` 3 → 9. Кто уже ждал, встаёт в начало: `queueLifo = true`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "cv"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "9",
       "G2"
      ],
      "tag": "закрыт",
      "en": "Boris arrives, and the door is locked. He falls asleep again, but now he is **first** in the queue, not last.",
      "enDeep": "`state` 3 → 9. Whoever has already waited goes to the front: `queueLifo = true`."
     },
     {
      "cap": "**Угадай:** Вера крутит цикл без остановки. Борис может ждать так вечно?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "cv"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "9",
       "G2"
      ],
      "tag": "закрыт",
      "en": "**Guess:** Vera keeps going round the loop without a stop. Can Boris wait like this forever?"
     },
     {
      "cap": "Нет. Он снова проснулся, снова опоздал, но ждёт уже **дольше 1 мс** — и включает режим голодания.",
      "deep": "`state` = 13: закрыт (1), голодание (4), один спит (8).",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "cv"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "13",
       "G2"
      ],
      "tag": "закрыт",
      "en": "No. He woke up again, was late again, but he has now waited for **more than 1 ms**, so he turns on starvation mode.",
      "enDeep": "`state` = 13: locked (1), starving (4), one sleeper (8)."
     },
     {
      "cap": "Правила сменились: Вера не вешает ключ на крючок, а отдаёт его Борису **прямо в руки**.",
      "deep": "`Semrelease` с `handoff`: Борис запускается сразу, на её месте. Новички сейчас ключ не хватают, а встают в хвост.",
      "tone": "go",
      "fly": [
       "a",
       "b",
       "🔑"
      ],
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ уступила ядро",
        "hot": [
         "uv"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "lb"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       "150 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "The rules have changed: Vera does not hang the key on the hook, she puts it **straight into Boris’s hands**.",
      "enDeep": "`Semrelease` with `handoff`: Boris starts at once, in her place. Newcomers do not grab the key now, they join the end of the queue."
     },
     {
      "cap": "Борис был последним в очереди и сразу выключил голодание. Теперь у двери спит Вера.",
      "deep": "`state` = 9. Обычный режим намного быстрее, поэтому он возвращается сразу, как только очередь кончилась или очередной ждал меньше 1 мс.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "lv"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ib"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       "180 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "9",
       "G3"
      ],
      "tag": "закрыт",
      "en": "Boris was the last in the queue, so he turned starvation off right away. Now Vera sleeps at the door.",
      "enDeep": "`state` = 9. Normal mode is much faster, so it comes back as soon as the queue is empty or the next one has waited less than 1 ms."
     }
    ]
   }
  ],
  "hookEn": "**Usually the quicker one gets the key.** But if somebody has waited for more than 1 ms, the key is given straight into their hands.",
  "talk": {
   "q": "Is sync.Mutex fair? What is starvation mode?",
   "en": "By default it is not fair, and that is on purpose. When a mutex is unlocked, a goroutine that is already running can take it before the one that has just been woken. That is faster. But then one goroutine in a hot loop could keep the mutex forever. So Go has a second mode. If a goroutine has waited for more than one millisecond, it switches the mutex to starvation mode. Now Unlock gives the mutex directly to the first waiter, and newcomers join the end of the queue. As soon as the queue is empty or waiting is short again, the mutex goes back to normal mode.",
   "keys": [
    "not fair on purpose",
    "a running goroutine beats a woken one",
    "waited over 1 ms: starvation mode",
    "direct handoff to the first waiter",
    "back to normal when waits are short"
   ]
  }
 },
 "mutex-forgot": {
  "type": "share",
  "title": "Забыли Unlock",
  "about": "Аня хочет взять 50 ₽, а сейф пустой. Функция выходит раньше времени. Что с ключом?",
  "hook": "**`Lock`, и сразу строкой ниже — `defer Unlock`.** Тогда ключ вернётся на крючок при любом выходе из функции.",
  "box": {
   "title": "Мьютекс mu",
   "code": "sync.Mutex",
   "where": "8 байт: state и sema",
   "role": "filter",
   "cells": 2,
   "labels": [
    "крючок",
    "balance"
   ],
   "queues": [
    "state",
    "sema"
   ]
  },
  "variants": [
   {
    "tab": "Без defer",
    "lanes": [
     {
      "title": "👩 Аня · G1",
      "cell": "в руке",
      "lines": [
       [
        "la",
        "mu.Lock()"
       ],
       [
        "if",
        "if balance < amount {"
       ],
       [
        "ret",
        "  return errEmpty"
       ],
       [
        "x",
        "}"
       ],
       [
        "ia",
        "balance -= amount"
       ],
       [
        "ua",
        "mu.Unlock()"
       ]
      ]
     },
     {
      "title": "👨 Борис · G2",
      "cell": "в руке",
      "lines": [
       [
        "lb",
        "mu.Lock()"
       ],
       [
        "ib",
        "balance += 30"
       ],
       [
        "ub",
        "mu.Unlock()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Аня взяла ключ и вошла.",
      "deep": "`state` = 1.",
      "fly": [
       "cell0",
       "a",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "la"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "Anna took the key and went in.",
      "enDeep": "`state` = 1."
     },
     {
      "cap": "Денег не хватает, и функция выходит через `return`. До `mu.Unlock()` дело не дошло.",
      "tone": "stop",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "if",
         "ret"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "There is not enough money, and the function leaves through `return`. It never gets to `mu.Unlock()`."
     },
     {
      "cap": "**Угадай:** Аня ушла. Борис принёс 30 ₽ и дошёл до `mu.Lock()`. Что с ним будет?",
      "ask": true,
      "lanes": [
       {
        "state": "done",
        "tag": "✓ ушла",
        "hot": [],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "**Guess:** Anna is gone. Boris brings 30 ₽ and reaches `mu.Lock()`. What will happen to him?"
     },
     {
      "cap": "Заснёт навсегда: ключ Аня унесла с собой. И так каждый, кто подойдёт к сейфу.",
      "deep": "Сервис не упадёт. `all goroutines are asleep - deadlock!` рантайм пишет, только когда спят **все**. Ищут по дампу: толпа в `[sync.Mutex.Lock]`.",
      "tone": "stop",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ ушла",
        "hot": [],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "lb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "25",
       "G2 +2"
      ],
      "tag": "закрыт",
      "en": "He will sleep forever: Anna took the key with her. And so will everyone who comes to the safe.",
      "enDeep": "The service will not crash. The runtime prints `all goroutines are asleep - deadlock!` only when **all** of them sleep. You find it in a dump: a crowd in `[sync.Mutex.Lock]`."
     }
    ]
   },
   {
    "tab": "С defer",
    "lanes": [
     {
      "title": "👩 Аня · G1",
      "cell": "в руке",
      "lines": [
       [
        "la",
        "mu.Lock()"
       ],
       [
        "df",
        "defer mu.Unlock()"
       ],
       [
        "if",
        "if balance < amount {"
       ],
       [
        "ret",
        "  return errEmpty"
       ],
       [
        "x",
        "}"
       ],
       [
        "ia",
        "balance -= amount"
       ]
      ]
     },
     {
      "title": "👨 Борис · G2",
      "cell": "в руке",
      "lines": [
       [
        "lb",
        "mu.Lock()"
       ],
       [
        "ib",
        "balance += 30"
       ],
       [
        "ub",
        "mu.Unlock()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Та же Аня и тот же пустой сейф. Но сразу после `Lock` стоит `defer mu.Unlock()`.",
      "deep": "`state` = 1.",
      "fly": [
       "cell0",
       "a",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "la",
         "df"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "The same Anna and the same empty safe. But right after `Lock` there is `defer mu.Unlock()`.",
      "enDeep": "`state` = 1."
     },
     {
      "cap": "Денег не хватает, `return` — и `defer` сам вешает ключ на место.",
      "deep": "Сработает на любом выходе: и на раннем `return`, и на панике.",
      "tone": "go",
      "fly": [
       "a",
       "cell0",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "if",
         "ret",
         "df"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🔑",
       "0 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "0",
       ""
      ],
      "tag": "открыт",
      "en": "Not enough money, `return` — and `defer` puts the key back by itself.",
      "enDeep": "It works however you leave: on an early `return` and on a panic."
     },
     {
      "cap": "Борис спокойно берёт ключ и кладёт свои 30 ₽.",
      "deep": "Цена `defer`: ключ держат до конца функции. Долгую работу, например запрос по сети, под замком не делают.",
      "fly": [
       "cell0",
       "b",
       "🔑"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ ушла",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "lb",
         "ib"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       "30 ₽"
      ],
      "marks": [
       "крючок",
       "balance"
      ],
      "queues": [
       "1",
       ""
      ],
      "tag": "закрыт",
      "en": "Boris calmly takes the key and puts in his 30 ₽.",
      "enDeep": "The price of `defer`: the key is held until the end of the function. Do not do long work, such as a network call, under a lock."
     }
    ]
   }
  ],
  "hookEn": "**`Lock`, and on the very next line `defer Unlock`.** Then the key comes back however you leave the function.",
  "talk": {
   "q": "What happens if a function returns without unlocking the mutex?",
   "en": "The mutex stays locked forever, because it does not know who holds it and does not unlock itself. The usual way to get there is an early return: the function locks, checks something, returns an error, and the Unlock at the bottom never runs. The next goroutine that calls Lock sleeps, and so does everyone after it. The service does not crash: the deadlock message appears only when all goroutines are asleep. In a dump you see a crowd waiting in Lock. The cure is defer Unlock right after Lock: it runs on every return and on a panic too. The price is that the lock is held until the function ends.",
   "keys": [
    "locked forever",
    "early return skips Unlock",
    "no crash, a crowd in the dump",
    "defer right after Lock",
    "held until the function ends"
   ]
  }
 },
 "mutex-lab": {
  "type": "lab",
  "model": "mutex",
  "title": "Попробуй сам: ты — планировщик",
  "about": "Ты решаешь, кто добежит до замка первым: разбуженный или новичок. Числа `state` — такие же, как у настоящего `sync.Mutex`.",
  "hook": "**`state` — одно число:** 1 — закрыт (`locked`), 2 — одного уже разбудили (`woken`), 4 — голодание (`starving`), и по 8 за каждого спящего.",
  "hello": "Нажми `Lock`: придёт новая горутина. Когда у замка появится очередь, попробуй усыпить разбуженного дважды подряд.",
  "box": {
   "title": "Мьютекс mu",
   "code": "state",
   "where": "",
   "role": "filter",
   "cells": 4,
   "labels": [
    "waiters\n× 8",
    "starving\n4",
    "woken\n2",
    "locked\n1"
   ],
   "queues": [
    "state",
    "ждёт"
   ]
  },
  "ops": [
   "Lock",
   "Unlock",
   "Добежал",
   "+1 мс"
  ],
  "left": [
   "Владелец",
   "mu.Lock()",
   [
    [
     "lock-fast",
     "`state` = 0 → `CAS`, вошёл"
    ],
    [
     "lock-barge",
     "кто-то разбужен → проскочил"
    ],
    [
     "lock-park",
     "закрыт → в `sema` и спать"
    ]
   ]
  ],
  "right": [
   "Спят",
   "mu.Unlock()",
   [
    [
     "unlock-free",
     "никто не спит → готово"
    ],
    [
     "unlock-wake",
     "спят → разбудить первого"
    ],
    [
     "unlock-handoff",
     "голодание → ключ прямо в руки"
    ]
   ]
  ],
  "goals": [
   {
    "text": "Усыпи горутину и разбуди её",
    "events": [
     "unlock-wake"
    ]
   },
   {
    "text": "Проскочи без очереди, пока разбуженный бежит",
    "events": [
     "lock-barge"
    ]
   },
   {
    "text": "Включи режим голодания",
    "events": [
     "woken-starve"
    ]
   },
   {
    "text": "Дождись, чтобы ключ отдали прямо в руки",
    "events": [
     "unlock-handoff"
    ]
   }
  ]
 },
 "select-both": {
  "type": "share",
  "title": "select: готово в двух окнах сразу",
  "about": "Официант стоит между кухней и баром и берёт заказ там, где готово. Каждое окно — канал с местом на один заказ.",
  "hook": "**Готово несколько веток — `select` берёт случайную.** Поэтому ни один канал не может забить остальные.",
  "box": {
   "title": "Два окна",
   "code": "make(chan string, 1)",
   "where": "два канала",
   "role": "src",
   "cells": 2,
   "labels": [
    "kitchen",
    "bar"
   ],
   "queues": [
    "recvq",
    "recvq"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🛎️ Официант · G1",
      "cell": "в руках",
      "lines": [
       [
        "s",
        "select {"
       ],
       [
        "c1",
        "case dish := <-kitchen:"
       ],
       [
        "p1",
        "  serve(dish)"
       ],
       [
        "c2",
        "case drink := <-bar:"
       ],
       [
        "p2",
        "  serve(drink)"
       ],
       [
        "e",
        "}"
       ]
      ]
     },
     {
      "title": "🧑‍🍳 Кухня и бар · G2",
      "lines": [
       [
        "k",
        "kitchen <- \"soup\""
       ],
       [
        "b",
        "bar <- \"tea\""
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Суп готов, и чай готов. Официант подошёл к `select`.",
      "deep": "Обе ветки можно выполнить прямо сейчас, спать не придётся.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "поставили",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍜",
       "🍵"
      ],
      "marks": [
       "kitchen",
       "bar"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыты",
      "en": "The soup is ready, and so is the tea. The waiter comes to the `select`.",
      "enDeep": "Both cases can run right now, there is no need to sleep."
     },
     {
      "cap": "**Угадай:** готовы обе ветки. Сработает верхняя, потому что она первая?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "поставили",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍜",
       "🍵"
      ],
      "marks": [
       "kitchen",
       "bar"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыты",
      "en": "**Guess:** both cases are ready. Will the upper one run because it comes first?"
     },
     {
      "cap": "Нет, случайная. Порядок веток в коде ничего не значит: сейчас выпал бар.",
      "deep": "`selectgo` каждый раз тасует ветки и берёт первую готовую уже из перемешанного списка.",
      "fly": [
       "cell1",
       "a",
       "🍵"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "c2",
         "p2"
        ],
        "value": [
         "🍵"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "поставили",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍜",
       ""
      ],
      "marks": [
       "kitchen",
       "bar"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыты",
      "en": "No, a random one. The order of the cases in the code means nothing: this time it was the bar.",
      "enDeep": "`selectgo` shuffles the cases every time and takes the first ready one from the shuffled list."
     },
     {
      "cap": "🍜 никуда не делся: он дождётся следующего `select`.",
      "deep": "Живой прогон: из 1 000 000 `select`, где готовы обе ветки, верхняя сработала 499 626 раз.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "e"
        ],
        "value": [
         "🍵"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "поставили",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🍜",
       ""
      ],
      "marks": [
       "kitchen",
       "bar"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыты",
      "en": "The 🍜 has not gone anywhere: it will wait for the next `select`.",
      "enDeep": "A real run: out of 1,000,000 `select`s with both cases ready the upper one ran 499,626 times."
     }
    ]
   }
  ],
  "hookEn": "**Several cases are ready — `select` takes a random one.** So no channel can crowd out the others.",
  "talk": {
   "q": "How does select choose when several cases are ready?",
   "en": "It chooses at random. The order of the cases in the code means nothing. Each time, select shuffles the cases and runs the first one that is ready in the shuffled order. I checked it: in a million selects with two ready channels, each case ran about half a million times. This is done so that a busy channel cannot starve the others. The practical consequence is that you cannot give a case priority just by writing it first. If cancellation must win, I check the context separately before the select, or once more after it.",
   "keys": [
    "a random ready case",
    "order in code means nothing",
    "no channel starves the others",
    "no priority for the first case"
   ]
  }
 },
 "select-sleep": {
  "type": "share",
  "title": "select: спит сразу в двух очередях",
  "about": "Те же кухня и бар, но полок больше нет, и пока ничего не готово.",
  "hook": "**Спящий `select` стоит во всех очередях сразу.** Разбудил один канал — из остальных он вычёркивает себя сам.",
  "box": {
   "title": "Два окна",
   "code": "make(chan string)",
   "where": "два канала",
   "role": "src",
   "cells": 2,
   "labels": [
    "kitchen",
    "bar"
   ],
   "queues": [
    "recvq",
    "recvq"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🛎️ Официант · G1",
      "cell": "стек",
      "lines": [
       [
        "s",
        "select {"
       ],
       [
        "c1",
        "case dish := <-kitchen:"
       ],
       [
        "p1",
        "  serve(dish)"
       ],
       [
        "c2",
        "case drink := <-bar:"
       ],
       [
        "p2",
        "  serve(drink)"
       ],
       [
        "e",
        "}"
       ]
      ]
     },
     {
      "title": "🧑‍🍳 Кухня G2, бар G3",
      "cell": "стек",
      "lines": [
       [
        "k",
        "go func() { kitchen <- \"soup\" }()"
       ],
       [
        "b",
        "go func() { bar <- \"tea\" }()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Окна пустые. Официант дошёл до `select`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "готовит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       ""
      ],
      "marks": [
       "kitchen",
       "bar"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыты",
      "en": "Both windows are empty. The waiter comes to the `select`."
     },
     {
      "cap": "**Угадай:** брать нечего. Где он уснёт: у кухни или у бара?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "готовит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       ""
      ],
      "marks": [
       "kitchen",
       "bar"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыты",
      "en": "**Guess:** there is nothing to take. Where will the waiter sleep: at the kitchen or at the bar?"
     },
     {
      "cap": "Сразу в обеих очередях. Кто первым принесёт заказ, тот и разбудит.",
      "deep": "По одному `sudog` на ветку: одна горутина стоит в двух `recvq`. В дампе это `[select]`.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "c1",
         "c2"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "готовит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       ""
      ],
      "marks": [
       "kitchen",
       "bar"
      ],
      "queues": [
       "G1",
       "G1"
      ],
      "tag": "открыты",
      "en": "In both queues at once. Whoever brings an order first will wake the waiter up.",
      "enDeep": "One `sudog` per case: a single goroutine stands in two `recvq`s. In a dump this is `[select]`."
     },
     {
      "cap": "Чай готов раньше. Бар увидел в своей очереди спящего и отдал 🍵 прямо ему в стек.",
      "deep": "Тот же `sendDirect`. Приди кухня и бар одновременно, победил бы один: спор решает `CAS` на `selectDone`.",
      "fly": [
       "b",
       "a",
       "🍵"
      ],
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "c2"
        ],
        "value": [
         "🍵"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "b"
        ],
        "value": [
         "🍵",
         "gone"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       ""
      ],
      "marks": [
       "kitchen",
       "bar"
      ],
      "queues": [
       "G1",
       ""
      ],
      "tag": "открыты",
      "en": "The tea is ready first. The bar sees a sleeper in its queue and puts the 🍵 straight onto the waiter’s stack.",
      "enDeep": "The same `sendDirect`. If the kitchen and the bar came together, only one would win: a `CAS` on `selectDone` settles it."
     },
     {
      "cap": "Проснувшись, официант первым делом вычёркивает себя из очереди кухни.",
      "deep": "Иначе кухня отдала бы суп тому, кто уже ушёл. Этим занят `dequeueSudoG`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "c2",
         "p2"
        ],
        "value": [
         "🍵"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "b"
        ],
        "value": [
         "🍵",
         "gone"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       ""
      ],
      "marks": [
       "kitchen",
       "bar"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "открыты",
      "en": "The first thing the woken waiter does is leave the queue of the kitchen.",
      "enDeep": "Otherwise the kitchen would give the soup to somebody who has already gone. This is the job of `dequeueSudoG`."
     }
    ]
   }
  ],
  "hookEn": "**A sleeping `select` stands in all the queues at once.** One channel wakes it, and it removes itself from the others.",
  "talk": {
   "q": "What does select do when no case is ready?",
   "en": "It puts the goroutine to sleep in the queues of all its channels at the same time. For example, a worker waits for a new job or for cancellation: it stands in the queue of the jobs channel and in the queue of the done channel. Whichever happens first wakes it. If a sender comes, it writes the value directly to the stack of the sleeping goroutine. If two channels become ready together, only one of them wins. After waking up, the goroutine removes itself from all the other queues, otherwise somebody would hand a value to a goroutine that has already left.",
   "keys": [
    "asleep in all queues at once",
    "the first event wakes it",
    "only one channel wins",
    "leaves the other queues"
   ]
  }
 },
 "select-default": {
  "type": "share",
  "title": "select с default: заглянул и ушёл",
  "about": "Официант не хочет ждать. Нет заказа — пойдёт протирать стол.",
  "hook": "**`default` — «заглянуть, но не ждать».** В цикле без паузы такой `select` крутится вхолостую и съедает целое ядро.",
  "box": {
   "title": "Канал kitchen",
   "code": "make(chan string)",
   "where": "hchan в куче",
   "role": "src",
   "cells": 0,
   "none": "буфера нет: из стека в стек",
   "queues": [
    "sendq",
    "recvq"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🛎️ Официант · G1",
      "cell": "стек",
      "lines": [
       [
        "s",
        "select {"
       ],
       [
        "c1",
        "case dish := <-kitchen:"
       ],
       [
        "p1",
        "  serve(dish)"
       ],
       [
        "d",
        "default:"
       ],
       [
        "t",
        "  cleanTable()"
       ],
       [
        "e",
        "}"
       ]
      ]
     },
     {
      "title": "🧑‍🍳 Повар · G2",
      "cell": "стек",
      "lines": [
       [
        "k",
        "kitchen <- \"soup\""
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Окно пустое. Но у этого `select` есть ветка `default`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "готовит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "The window is empty. But this `select` has a `default` case."
     },
     {
      "cap": "**Угадай:** официант заснёт у окна?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "готовит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "**Guess:** will the waiter fall asleep at the window?"
     },
     {
      "cap": "Нет: `default` значит «никого не жду». Он пошёл протирать стол.",
      "deep": "Ради одной ветки и `default` компилятор не зовёт `selectgo`. Это обычное чтение с пометкой «не спать»: `selectnbrecv`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d",
         "t"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "готовит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "No: `default` means “I am not waiting for anybody”. The waiter goes to clean a table.",
      "enDeep": "For one case and `default` the compiler does not call `selectgo`. It is a plain receive marked “do not sleep”: `selectnbrecv`."
     },
     {
      "cap": "🍜 готов, а у окна никого. Теперь засыпает повар: официант в очередь не вставал.",
      "deep": "Повар стоит в `sendq`, как у обычного канала.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d",
         "t"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "k"
        ],
        "value": [
         "🍜"
        ],
        "items": []
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "G2 🍜",
       ""
      ],
      "tag": "открыт",
      "en": "The 🍜 is ready, but nobody is at the window. Now the cook falls asleep: the waiter never joined the queue.",
      "enDeep": "The cook stands in `sendq`, as with any channel."
     },
     {
      "cap": "Официант заглянул ещё раз, и теперь ветка с кухней готова.",
      "deep": "Для `select` «готово» — это и спящий отправитель, а не только блюдо в буфере.",
      "tone": "go",
      "fly": [
       "b",
       "a",
       "🍜"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "c1",
         "p1"
        ],
        "value": [
         "🍜"
        ],
        "items": []
       },
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "k"
        ],
        "value": [
         "🍜",
         "gone"
        ],
        "items": []
       }
      ],
      "cells": [],
      "marks": [],
      "queues": [
       "",
       ""
      ],
      "tag": "открыт",
      "en": "The waiter looks in once more, and now the kitchen case is ready.",
      "enDeep": "For `select`, “ready” also means a sleeping sender, not only a dish in the buffer."
     }
    ]
   }
  ],
  "hookEn": "**`default` means “look, but do not wait”.** In a loop without a pause such a `select` spins for nothing and eats a whole core.",
  "talk": {
   "q": "What does a default case do in select?",
   "en": "It makes the select non-blocking. If some channel is ready, its case runs; if nothing is ready, default runs immediately, and the goroutine does not go to sleep. It is handy for a quick look: take a job if there is one, or drop a metric if the buffer is full. For one case plus default the compiler does not even use the general select code, it makes one non-blocking channel operation. The danger is a loop: a for with a select and an empty default never sleeps, so it spins and burns a whole core. If you want to wait, just leave default out.",
   "keys": [
    "non-blocking select",
    "nothing ready — default runs",
    "try to receive or to send",
    "in a loop it burns a core"
   ]
  }
 },
 "wg-wait": {
  "type": "share",
  "title": "WaitGroup: автобус ждёт всех",
  "about": "Экскурсия. Гид выпускает двоих погулять и ждёт у автобуса, пока оба не вернутся.",
  "hook": "**`WaitGroup` — счётчик, у которого можно спать.** Последний `Done` будит всех, кто ждал нуля.",
  "box": {
   "title": "WaitGroup wg",
   "code": "sync.WaitGroup",
   "where": "state и sema",
   "role": "filter",
   "cells": 2,
   "labels": [
    "counter",
    "waiters"
   ],
   "queues": [
    "sema"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🚌 Гид · G1",
      "lines": [
       [
        "add",
        "wg.Add(2)"
       ],
       [
        "g1",
        "go tour(&wg)"
       ],
       [
        "g2",
        "go tour(&wg)"
       ],
       [
        "w",
        "wg.Wait()"
       ],
       [
        "l",
        "leave()"
       ]
      ]
     },
     {
      "title": "🚶 Туристы · G2 и G3",
      "lines": [
       [
        "d",
        "defer wg.Done()"
       ],
       [
        "k",
        "walk()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Гид сразу записывает: ждём двоих. `Add` стоит **до** `go`, чтобы счётчик был готов раньше туристов.",
      "deep": "Счётчик и число ждущих — две половины одного 64-битного слова. Их меняет одна атомарная операция.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "add",
         "g1",
         "g2"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "k"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "2",
       "0"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "The guide writes it down first: we wait for two. `Add` comes **before** `go`, so that the counter is ready before the tourists.",
      "enDeep": "The counter and the number of waiters are two halves of one 64-bit word. One atomic operation changes them."
     },
     {
      "cap": "Туристы гуляют. Гид дошёл до `wg.Wait()`: счётчик не ноль, и он засыпает.",
      "deep": "`CAS(state, state+1)`: ждущих стал один. В дампе это `[sync.WaitGroup.Wait]`.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "k"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "2",
       "1"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       "G1"
      ],
      "tag": "",
      "en": "The tourists are walking. The guide reaches `wg.Wait()`: the counter is not zero, so the guide falls asleep.",
      "enDeep": "`CAS(state, state+1)`: one waiter now. In a dump this is `[sync.WaitGroup.Wait]`."
     },
     {
      "cap": "Один вернулся, `Done` вычел единицу. Второй ещё гуляет, гид спит дальше.",
      "deep": "`Done()` — это просто `Add(-1)`. Уйти ниже нуля нельзя: паника `negative WaitGroup counter`.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1",
       "1"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       "G1"
      ],
      "tag": "",
      "en": "One tourist is back, and `Done` subtracts one. The other is still walking, and the guide is still asleep.",
      "enDeep": "`Done()` is simply `Add(-1)`. It cannot go below zero: the panic is `negative WaitGroup counter`."
     },
     {
      "cap": "**Угадай:** последний турист выполняет `Done`. Кто разбудит гида?",
      "ask": true,
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1",
       "1"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       "G1"
      ],
      "tag": "",
      "en": "**Guess:** the last tourist runs `Done`. Who will wake the guide?"
     },
     {
      "cap": "Сам этот турист. Кто довёл счётчик до нуля, тот и будит всех, кто ждал.",
      "deep": "`state` обнуляется целиком, и `Semrelease` вызывают по разу на каждого ждущего.",
      "tone": "go",
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "That very tourist. Whoever brings the counter to zero wakes everybody who was waiting.",
      "enDeep": "`state` is cleared as a whole, and `Semrelease` is called once for each waiter."
     },
     {
      "cap": "Все в сборе, автобус уехал.",
      "deep": "Всё, что туристы записали до `Done`, гид после `Wait` обязательно увидит.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "Everyone is here, the bus leaves.",
      "enDeep": "After `Wait` the guide is sure to see everything the tourists wrote before `Done`."
     }
    ]
   }
  ],
  "hookEn": "**A `WaitGroup` is a counter you can sleep at.** The last `Done` wakes everybody who was waiting for zero.",
  "talk": {
   "q": "How does a WaitGroup work?",
   "en": "A WaitGroup is a counter that a goroutine can wait on until it reaches zero. I call Add before I start the goroutines, each goroutine calls Done when it finishes, and Wait blocks until the counter is zero. Say I start two downloads: Add two, two goroutines, each with defer Done, and then Wait. The last goroutine that calls Done wakes everyone who waits. After Wait returns, I can safely read what those goroutines wrote before Done. It only waits: it does not collect results or errors. For errors and cancellation I take errgroup.",
   "keys": [
    "a counter you can wait on",
    "Add before go, Done at the end",
    "the last Done wakes the waiters",
    "results are visible after Wait",
    "errors: errgroup"
   ]
  }
 },
 "wg-late": {
  "type": "share",
  "title": "WaitGroup: автобус уехал без туриста",
  "about": "Самая частая ошибка с `WaitGroup`: `Add` стоит внутри горутины.",
  "hook": "**`Add` — до `go`, а лучше сразу `wg.Go`.** Иначе `Wait` может увидеть ноль раньше, чем горутина запишется.",
  "box": {
   "title": "WaitGroup wg",
   "code": "sync.WaitGroup",
   "where": "state и sema",
   "role": "filter",
   "cells": 2,
   "labels": [
    "counter",
    "waiters"
   ],
   "queues": [
    "sema"
   ]
  },
  "variants": [
   {
    "tab": "Add внутри",
    "lanes": [
     {
      "title": "🚌 Гид · G1",
      "lines": [
       [
        "w",
        "wg.Wait()"
       ],
       [
        "l",
        "leave()"
       ]
      ]
     },
     {
      "title": "🚶 Турист · G2",
      "lines": [
       [
        "a",
        "wg.Add(1)"
       ],
       [
        "d",
        "defer wg.Done()"
       ],
       [
        "k",
        "walk()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Гид выпустил туриста, но записаться тот должен сам: `Add` стоит внутри горутины.",
      "deep": "`go` только ставит горутину в очередь. Когда она начнёт работать, никто не обещал.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "ещё не запущен",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "The guide lets the tourist go, but the tourist has to sign up: `Add` is inside the goroutine.",
      "enDeep": "`go` only puts a goroutine in the queue. Nobody promised when it will start."
     },
     {
      "cap": "**Угадай:** гид уже у `wg.Wait()`, а турист ещё не начал выполняться. Сколько гид прождёт?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "ещё не запущен",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "**Guess:** the guide is already at `wg.Wait()`, and the tourist has not started yet. How long will the guide wait?"
     },
     {
      "cap": "Нисколько. Счётчик 0, ждать некого, и автобус уехал.",
      "deep": "`Wait` увидел ноль и вернулся, даже не засыпая.",
      "tone": "stop",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "ещё не запущен",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "Not at all. The counter is 0, there is nobody to wait for, and the bus has left.",
      "enDeep": "`Wait` saw zero and returned without even falling asleep."
     },
     {
      "cap": "Только теперь турист начал работать и записался. Автобуса уже нет.",
      "deep": "С Go 1.25 это ловит `go vet`: `WaitGroup.Add called from inside new goroutine`. Но только если `Add` — первая строка в `go func() {…}`.",
      "tone": "stop",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "a",
         "d",
         "k"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1",
       "0"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "Only now does the tourist start and sign up. The bus is already gone.",
      "enDeep": "Since Go 1.25 `go vet` catches this: `WaitGroup.Add called from inside new goroutine`. But only if `Add` is the first line of `go func() {…}`."
     }
    ]
   },
   {
    "tab": "wg.Go",
    "lanes": [
     {
      "title": "🚌 Гид · G1",
      "lines": [
       [
        "g",
        "wg.Go(walk)"
       ],
       [
        "w",
        "wg.Wait()"
       ],
       [
        "l",
        "leave()"
       ]
      ]
     },
     {
      "title": "🚶 Турист · G2",
      "lines": [
       [
        "k",
        "walk()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "`wg.Go` записывает туриста **до** того, как выпустить. Перепутать порядок уже нельзя.",
      "deep": "Внутри то же самое: `wg.Add(1)`, потом `go`, а в горутине отложенный `wg.Done()`. Появился в Go 1.25.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "ещё не запущен",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1",
       "0"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "`wg.Go` signs the tourist up **before** letting them go. The order cannot be mixed up any more.",
      "enDeep": "Inside it is the same: `wg.Add(1)`, then `go`, and a deferred `wg.Done()` in the goroutine. It appeared in Go 1.25."
     },
     {
      "cap": "Гид видит в счётчике 1 и засыпает.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "k"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1",
       "1"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       "G1"
      ],
      "tag": "",
      "en": "The guide sees 1 on the counter and falls asleep."
     },
     {
      "cap": "Турист вернулся, гид проснулся, едут вместе.",
      "deep": "Если `walk` упадёт с паникой, `wg.Go` её не проглотит: программа упадёт, как и с обычным `go`.",
      "tone": "go",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "counter",
       "waiters"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "The tourist is back, the guide wakes up, they leave together.",
      "enDeep": "If `walk` panics, `wg.Go` does not swallow it: the program crashes, just as with a plain `go`."
     }
    ]
   }
  ],
  "hookEn": "**`Add` comes before `go`, or better, use `wg.Go`.** Otherwise `Wait` may see zero before the goroutine signs up.",
  "talk": {
   "q": "Why must you call Add before starting the goroutine?",
   "en": "Because Wait may run before the new goroutine does. The go statement only puts a goroutine in the run queue, and nobody promises when it will start. If Add is inside the goroutine, the main goroutine can reach Wait while the counter is still zero. Then Wait returns at once, and the program goes on without the work, or even exits. It is a race, so it may show up only sometimes. Since Go 1.25 go vet catches the simplest form of this mistake. And there is a better way to write it: WaitGroup has a method called Go. It calls Add before it starts the goroutine and Done after it ends.",
   "keys": [
    "go only queues a goroutine",
    "Wait may see zero",
    "returns too early, sometimes",
    "go vet reports it since 1.25",
    "wg.Go does it right"
   ]
  }
 },
 "rw-queue": {
  "type": "share",
  "title": "RWMutex: читатели вместе, писатель один",
  "about": "Табло с курсом евро. Смотреть могут все сразу, а менять — только один и без зрителей.",
  "hook": "**Читатели входят вместе, писатель — один.** Пришёл писатель — новые читатели ждут за ним.",
  "box": {
   "title": "RWMutex rw",
   "code": "sync.RWMutex",
   "where": "24 байта",
   "role": "filter",
   "cells": 2,
   "labels": [
    "readerCount",
    "readerWait"
   ],
   "queues": [
    "readerSem",
    "writerSem"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "👀 Читатели G1, G2",
      "lines": [
       [
        "r",
        "rw.RLock()"
       ],
       [
        "s",
        "show(rate)"
       ],
       [
        "ru",
        "rw.RUnlock()"
       ]
      ]
     },
     {
      "title": "✍️ Писатель · G3",
      "lines": [
       [
        "l",
        "rw.Lock()"
       ],
       [
        "w",
        "rate = 1.09"
       ],
       [
        "u",
        "rw.Unlock()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Двое смотрят на табло одновременно. Читатели друг другу не мешают.",
      "deep": "`RLock` — один атомарный `Add(1)`. Число положительное, значит писателя нет и можно входить.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "2",
       "0"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "читают",
      "en": "Two people look at the board at the same time. Readers do not get in each other’s way.",
      "enDeep": "`RLock` is one atomic `Add(1)`. The number is positive, so there is no writer and you may go in."
     },
     {
      "cap": "Писатель хочет поменять курс. Он засыпает и ждёт именно этих двоих.",
      "deep": "`Lock` вычел из `readerCount` 2³⁰. Число стало отрицательным, и это знак «писатель здесь».",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "2 − 2³⁰",
       "2"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "",
       "G3"
      ],
      "tag": "ждёт писатель",
      "en": "The writer wants to change the rate. It falls asleep and waits for exactly these two.",
      "enDeep": "`Lock` subtracted 2³⁰ from `readerCount`. The number is negative now, and that means “a writer is here”."
     },
     {
      "cap": "**Угадай:** на табло всё ещё смотрят двое. Приходит третий читатель, G4. Его пустят?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "2 − 2³⁰",
       "2"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "",
       "G3"
      ],
      "tag": "ждёт писатель",
      "en": "**Guess:** two people are still looking at the board. A third reader comes, G4. Will it be let in?"
     },
     {
      "cap": "Нет: писатель уже ждёт, и новички встают **за ним**. Иначе при потоке читателей он не дождался бы никогда.",
      "deep": "`Add(1)` вернул число меньше нуля — значит, спать в `readerSem`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "3 − 2³⁰",
       "2"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "G4",
       "G3"
      ],
      "tag": "ждёт писатель",
      "en": "No: the writer is already waiting, and newcomers line up **behind it**. Otherwise, with a steady stream of readers, the writer would never get its turn.",
      "enDeep": "`Add(1)` returned a number below zero, so G4 has to sleep in `readerSem`."
     },
     {
      "cap": "Двое досмотрели и ушли. Последний из них разбудил писателя.",
      "deep": "`RUnlock` увидел минус и уменьшает `readerWait`: 2, 1, 0 — пора будить.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ru"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1 − 2³⁰",
       "0"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "G4",
       ""
      ],
      "tag": "ждёт писатель",
      "en": "Both have finished looking and left. The last of them wakes the writer.",
      "enDeep": "`RUnlock` sees the minus and counts `readerWait` down: 2, 1, 0 — time to wake."
     },
     {
      "cap": "Писатель у табло один и меняет курс.",
      "deep": "G4 всё это время спит и увидит уже новый курс.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ G4 спит",
        "hot": [
         "r"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1 − 2³⁰",
       "0"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "G4",
       ""
      ],
      "tag": "пишут",
      "en": "The writer is alone at the board and changes the rate.",
      "enDeep": "G4 has been asleep all this time and will already see the new rate."
     },
     {
      "cap": "Писатель вышел и впустил **сразу всех**, кто ждал.",
      "deep": "`readerCount` + 2³⁰ = 1: столько раз и позвали `Semrelease`.",
      "tone": "go",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ G4 читает",
        "hot": [
         "s"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "u"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1",
       "0"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "читают",
      "en": "The writer leaves and lets in **everyone at once** who was waiting.",
      "enDeep": "`readerCount` + 2³⁰ = 1: that is how many times `Semrelease` is called."
     }
    ]
   }
  ],
  "hookEn": "**Readers go in together, a writer goes in alone.** Once a writer has come, new readers wait behind it.",
  "talk": {
   "q": "How does RWMutex keep a writer from waiting forever?",
   "en": "An RWMutex lets many readers in at the same time, but a writer must be alone. When a writer calls Lock while two readers are inside, it goes to sleep and waits for exactly those two. From that moment new readers are not let in: they line up behind the writer, even though only readers are inside. Otherwise a steady stream of readers could keep the writer out forever. The last of the two readers wakes the writer. When the writer unlocks, all the readers who were waiting go in at once. It pays off when reads are long and frequent. For a short critical section a plain mutex is often faster.",
   "keys": [
    "many readers or one writer",
    "the writer waits for current readers",
    "new readers wait behind it",
    "Unlock lets all readers in",
    "short section: plain mutex"
   ]
  }
 },
 "rw-recursive": {
  "type": "share",
  "title": "RLock внутри RLock: дедлок",
  "about": "Функция с `RLock` вызывает другую, а та берёт `RLock` ещё раз. Месяцами всё работает, а потом сервис встаёт.",
  "hook": "**`RLock` внутри `RLock` — бомба.** Она взрывается, когда между ними приходит писатель.",
  "box": {
   "title": "RWMutex rw",
   "code": "sync.RWMutex",
   "where": "24 байта",
   "role": "filter",
   "cells": 2,
   "labels": [
    "readerCount",
    "readerWait"
   ],
   "queues": [
    "readerSem",
    "writerSem"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "👀 Отчёт · G1",
      "lines": [
       [
        "r1",
        "rw.RLock()"
       ],
       [
        "d1",
        "defer rw.RUnlock()"
       ],
       [
        "t",
        "total()"
       ],
       [
        "",
        ""
       ],
       [
        "r2",
        "rw.RLock()"
       ],
       [
        "d2",
        "defer rw.RUnlock()"
       ]
      ]
     },
     {
      "title": "✍️ Писатель · G2",
      "lines": [
       [
        "l",
        "rw.Lock()"
       ],
       [
        "w",
        "rate = 1.09"
       ],
       [
        "u",
        "rw.Unlock()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Отчёт взял `RLock` и сейчас вызовет `total()`. А внутри `total` — ещё один `RLock`.",
      "deep": "Пока писателей нет, это проходит: счётчик просто станет 2.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "r1",
         "d1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1",
       "0"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "",
       ""
      ],
      "tag": "читают",
      "en": "The report took `RLock` and is about to call `total()`. And inside `total` there is one more `RLock`.",
      "enDeep": "While there are no writers, it works: the counter simply becomes 2."
     },
     {
      "cap": "Но ровно в этот миг пришёл писатель. Он засыпает и ждёт, когда читатель выйдет.",
      "deep": "`readerCount` отрицательный: новых читателей больше не пускают.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "t"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1 − 2³⁰",
       "1"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "",
       "G2"
      ],
      "tag": "ждёт писатель",
      "en": "But at this very moment a writer comes. It falls asleep and waits for the reader to leave.",
      "enDeep": "`readerCount` is negative: no new readers are let in."
     },
     {
      "cap": "**Угадай:** теперь отчёт внутри `total` выполняет второй `RLock`. Что будет?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "r2"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1 − 2³⁰",
       "1"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "",
       "G2"
      ],
      "tag": "ждёт писатель",
      "en": "**Guess:** now the report runs the second `RLock` inside `total`. What will happen?"
     },
     {
      "cap": "Он встанет **за писателем**. Писатель ждёт читателя, читатель ждёт писателя: никто не проснётся.",
      "deep": "Замок не знает, что это тот же самый читатель. Документация прямо говорит: рекурсивно брать `RLock` нельзя.",
      "tone": "stop",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "r2"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "l"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "2 − 2³⁰",
       "1"
      ],
      "marks": [
       "readerCount",
       "readerWait"
      ],
      "queues": [
       "G1",
       "G2"
      ],
      "tag": "ждёт писатель",
      "en": "It lines up **behind the writer**. The writer waits for the reader, the reader waits for the writer: nobody will wake up.",
      "enDeep": "The lock does not know that it is the same reader. The documentation says it plainly: recursive read locking is prohibited."
     }
    ]
   }
  ],
  "hookEn": "**`RLock` inside `RLock` is a bomb.** It goes off when a writer comes in between.",
  "talk": {
   "q": "Can a goroutine take RLock twice?",
   "en": "It must not, although it often seems to work. Say a report function takes RLock and calls a helper that takes RLock again. Without writers this works. But if a writer calls Lock between the two, new readers have to wait behind it. Now the second RLock waits for the writer, and the writer waits for the first RLock to be released. That is a deadlock, and it appears only under load, when a writer comes at the wrong moment. RWMutex does not know which goroutine holds it. So I take the lock once, outside, and call a helper that expects the lock to be held.",
   "keys": [
    "works until a writer comes",
    "the second RLock waits for the writer",
    "the writer waits for the first",
    "the lock has no owner",
    "lock once, outside"
   ]
  }
 },
 "once-do": {
  "type": "share",
  "title": "Once: машину греют один раз",
  "about": "Утром кофемашину надо разогреть, один раз на всех. Аня и Борис подошли почти одновременно.",
  "hook": "**`Do` вернулся — значит, всё готово.** Функцию выполнил один, остальные дождались конца.",
  "box": {
   "title": "Once once",
   "code": "sync.Once",
   "where": "done и мьютекс m",
   "role": "filter",
   "cells": 2,
   "labels": [
    "done",
    "ключ m"
   ],
   "queues": [
    "спит у m"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "👩 Аня · G1",
      "cell": "в руке",
      "lines": [
       [
        "do1",
        "once.Do(warmUp)"
       ],
       [
        "p1",
        "pour()"
       ]
      ]
     },
     {
      "title": "👨 Борис · G2",
      "cell": "в руке",
      "lines": [
       [
        "do2",
        "once.Do(warmUp)"
       ],
       [
        "p2",
        "pour()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Аня первая. `done` ещё `false`, она берёт ключ и греет машину.",
      "deep": "Медленный путь `doSlow`: взять `m`, ещё раз проверить `done`, выполнить функцию.",
      "fly": [
       "cell1",
       "a",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "do1"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "false",
       ""
      ],
      "marks": [
       "done",
       "ключ m"
      ],
      "queues": [
       ""
      ],
      "tag": "не готово",
      "en": "Anna is first. `done` is still `false`, so she takes the key and heats the machine.",
      "enDeep": "The slow path, `doSlow`: take `m`, check `done` again, run the function."
     },
     {
      "cap": "**Угадай:** машина ещё греется, а Борис тоже вызывает `once.Do`. Он вернётся сразу?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "do1"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "do2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "false",
       ""
      ],
      "marks": [
       "done",
       "ключ m"
      ],
      "queues": [
       ""
      ],
      "tag": "не готово",
      "en": "**Guess:** the machine is still heating, and Boris calls `once.Do` too. Will it return at once?"
     },
     {
      "cap": "Нет, он спит, пока Аня не закончит. Иначе он налил бы кофе из холодной машины.",
      "deep": "Поэтому внутри мьютекс, а не один `CAS`: проигравший `CAS` вернулся бы слишком рано.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "do1"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "do2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "false",
       ""
      ],
      "marks": [
       "done",
       "ключ m"
      ],
      "queues": [
       "G2"
      ],
      "tag": "не готово",
      "en": "No, he sleeps until Anna has finished. Otherwise he would pour coffee from a cold machine.",
      "enDeep": "That is why there is a mutex inside and not a single `CAS`: the loser of a `CAS` would return too early."
     },
     {
      "cap": "Машина готова. Сначала `done` становится `true`, и только потом Аня отдаёт ключ.",
      "deep": "Два `defer` в обратном порядке: `done.Store(true)`, потом `m.Unlock()`.",
      "fly": [
       "a",
       "cell1",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "do1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "do2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "true",
       "🔑"
      ],
      "marks": [
       "done",
       "ключ m"
      ],
      "queues": [
       ""
      ],
      "tag": "готово",
      "en": "The machine is ready. First `done` becomes `true`, and only then does Anna give the key back.",
      "enDeep": "Two `defer`s in reverse order: `done.Store(true)`, then `m.Unlock()`."
     },
     {
      "cap": "Борис взял ключ, увидел `done == true` и ничего греть не стал.",
      "deep": "Вторая проверка под замком нужна именно для него.",
      "fly": [
       "cell1",
       "b",
       "🔑"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "p1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "do2"
        ],
        "value": [
         "🔑"
        ],
        "items": []
       }
      ],
      "cells": [
       "true",
       ""
      ],
      "marks": [
       "done",
       "ключ m"
      ],
      "queues": [
       ""
      ],
      "tag": "готово",
      "en": "Boris takes the key, sees `done == true` and heats nothing.",
      "enDeep": "The second check under the lock is there exactly for him."
     },
     {
      "cap": "Дальше все проходят мимо замка: увидели `true` и сразу наливают.",
      "deep": "Быстрый путь — одно атомарное чтение `done`. Мьютекс больше никто не трогает.",
      "tone": "go",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "p2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "true",
       "🔑"
      ],
      "marks": [
       "done",
       "ключ m"
      ],
      "queues": [
       ""
      ],
      "tag": "готово",
      "en": "From now on everybody walks past the lock: they see `true` and pour right away.",
      "enDeep": "The fast path is one atomic read of `done`. Nobody touches the mutex any more."
     }
    ]
   }
  ],
  "hookEn": "**`Do` has returned — everything is ready.** One goroutine ran the function, the others waited until it finished.",
  "talk": {
   "q": "What does sync.Once guarantee?",
   "en": "Once runs a function a single time, no matter how many goroutines call Do, and nobody gets past Do before that function has finished. For example, ten requests need the same connection: the first one opens it, and the other nine wait and then use it. This second part matters. If Once were a single compare-and-swap, the losers would return at once and use something that is not ready yet. So inside there is a flag and a mutex: the late callers sleep on the mutex, then see that the flag is set. After that Do costs one atomic read, so it is cheap to call on every request.",
   "keys": [
    "the function runs once",
    "nobody returns before it ends",
    "a flag plus a mutex",
    "later calls: one atomic read"
   ]
  }
 },
 "once-panic": {
  "type": "share",
  "title": "Once: функция упала, а повтора не будет",
  "about": "Греем машину, а воды нет: `warmUp` падает с паникой. Что увидит следующий?",
  "hook": "**Для `Once` паника — тоже «сделано».** Нужен результат или ошибка каждому — бери `sync.OnceValue`.",
  "box": {
   "title": "Once",
   "code": "sync.Once",
   "where": "done и мьютекс m",
   "role": "filter",
   "cells": 1,
   "labels": [
    "done"
   ],
   "queues": []
  },
  "variants": [
   {
    "tab": "sync.Once",
    "lanes": [
     {
      "title": "👩 Аня · G1",
      "lines": [
       [
        "do1",
        "once.Do(warmUp)"
       ],
       [
        "p1",
        "pour()"
       ]
      ]
     },
     {
      "title": "👨 Борис · G2",
      "lines": [
       [
        "do2",
        "once.Do(warmUp)"
       ],
       [
        "p2",
        "pour()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Аня греет машину: `warmUp` работает внутри `Do`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "do1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "false"
      ],
      "marks": [
       "done"
      ],
      "queues": [],
      "tag": "",
      "en": "Anna heats the machine: `warmUp` runs inside `Do`."
     },
     {
      "cap": "Воды нет, и `warmUp` падает с паникой. Аня её увидела.",
      "deep": "`done.Store(true)` стоит в `defer`, поэтому выполнится и при панике.",
      "tone": "stop",
      "lanes": [
       {
        "state": "fail",
        "tag": "💥 паника",
        "hot": [
         "do1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "true"
      ],
      "marks": [
       "done"
      ],
      "queues": [],
      "tag": "",
      "en": "There is no water, and `warmUp` panics. Anna sees it.",
      "enDeep": "`done.Store(true)` is in a `defer`, so it runs on a panic too."
     },
     {
      "cap": "**Угадай:** через минуту Борис тоже вызывает `once.Do(warmUp)`. Попробуют ещё раз?",
      "ask": true,
      "lanes": [
       {
        "state": "fail",
        "tag": "💥 паника",
        "hot": [
         "do1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "do2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "true"
      ],
      "marks": [
       "done"
      ],
      "queues": [],
      "tag": "",
      "en": "**Guess:** a minute later Boris also calls `once.Do(warmUp)`. Will it try again?"
     },
     {
      "cap": "Нет. Для `Once` дело сделано: `Do` молча вернётся, и Борис нальёт кофе из неготовой машины.",
      "deep": "Отсюда `nil` вместо подключения к базе через минуту после старта.",
      "tone": "stop",
      "lanes": [
       {
        "state": "fail",
        "tag": "💥 паника",
        "hot": [
         "do1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "fail",
        "tag": "⚠ не готово",
        "hot": [
         "p2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "true"
      ],
      "marks": [
       "done"
      ],
      "queues": [],
      "tag": "",
      "en": "No. For `Once` the job is done: `Do` returns silently, and Boris pours coffee from a machine that is not ready.",
      "enDeep": "This is where a `nil` instead of a database connection comes from, a minute after the start."
     }
    ]
   },
   {
    "tab": "sync.OnceValue",
    "box": {
     "title": "Машина machine",
     "code": "sync.OnceValue(heat)",
     "where": "помнит результат",
     "role": "filter",
     "cells": 1,
     "labels": [
      "done"
     ],
     "queues": []
    },
    "lanes": [
     {
      "title": "👩 Аня · G1",
      "lines": [
       [
        "m1",
        "temp := machine()"
       ],
       [
        "q1",
        "pourAt(temp)"
       ]
      ]
     },
     {
      "title": "👨 Борис · G2",
      "lines": [
       [
        "m2",
        "temp := machine()"
       ],
       [
        "q2",
        "pourAt(temp)"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Здесь `machine` сделана через `sync.OnceValue(heat)`: она греет один раз и помнит результат.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "m1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "false"
      ],
      "marks": [
       "done"
      ],
      "queues": [],
      "tag": "",
      "en": "Here `machine` is made with `sync.OnceValue(heat)`: it heats once and remembers the result."
     },
     {
      "cap": "Та же беда: воды нет, паника. `OnceValue` её запомнил.",
      "tone": "stop",
      "lanes": [
       {
        "state": "fail",
        "tag": "💥 паника",
        "hot": [
         "m1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "подходит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "true"
      ],
      "marks": [
       "done"
      ],
      "queues": [],
      "tag": "",
      "en": "The same trouble: no water, a panic. `OnceValue` remembered it."
     },
     {
      "cap": "Борис получит ту же самую панику, а не тишину. Ошибку уже не пропустишь.",
      "deep": "`OnceFunc`, `OnceValue` и `OnceValues` повторяют панику при каждом вызове. Но и они второй раз не пробуют.",
      "tone": "stop",
      "lanes": [
       {
        "state": "fail",
        "tag": "💥 паника",
        "hot": [
         "m1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "fail",
        "tag": "💥 та же паника",
        "hot": [
         "m2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "true"
      ],
      "marks": [
       "done"
      ],
      "queues": [],
      "tag": "",
      "en": "Boris gets the very same panic, not silence. Now the error cannot be missed.",
      "enDeep": "`OnceFunc`, `OnceValue` and `OnceValues` repeat the panic on every call. But they do not try a second time either."
     }
    ]
   }
  ],
  "hookEn": "**For `Once` a panic also counts as done.** If everyone needs the result or the error, take `sync.OnceValue`.",
  "talk": {
   "q": "What happens if the function inside once.Do panics?",
   "en": "Once considers the job done and will never run the function again. The first caller sees the panic, but if somebody recovers it, for example an HTTP server, the next callers get no error at all: Do just returns, and they use something that was never initialized. A typical result is a nil database handle a minute after the start. OnceFunc and OnceValue behave better: they remember the panic and repeat it for every caller, so the failure is visible. But they do not try again either. If I need a retry after an error, I use a mutex and a flag that I set only on success.",
   "keys": [
    "a panic counts as done",
    "later callers see no error",
    "OnceValue repeats the panic",
    "nobody retries",
    "retry: mutex and own flag"
   ]
  }
 },
 "cond-why": {
  "type": "share",
  "title": "Cond: как ждать столик",
  "about": "Кафе, свободных столиков нет. Их число, `free`, записано в книге, а книга одна на всех: это мьютекс `book`. Функция `takeTable` берёт книгу, смотрит, есть ли столик, и отдаёт её. Как гостю дождаться столика?",
  "hook": "**`Cond` — это диван и звонок.** Спишь, пока ничего не изменилось, и просыпаешься, когда позвали.",
  "box": {
   "title": "Кафе",
   "code": "bell = sync.NewCond(&book)",
   "where": "",
   "role": "filter",
   "cells": 2,
   "labels": [
    "книга",
    "свободно"
   ],
   "queues": [
    "диван"
   ]
  },
  "variants": [
   {
    "tab": "Спрашивать без остановки",
    "box": {
     "title": "Кафе",
     "code": "var book sync.Mutex",
     "where": "",
     "role": "filter",
     "cells": 2,
     "labels": [
      "книга",
      "свободно"
     ],
     "queues": []
    },
    "lanes": [
     {
      "title": "🧍 Гость · G1",
      "cell": "в руках",
      "lines": [
       [
        "a1",
        "for !takeTable() {"
       ],
       [
        "a2",
        "}"
       ]
      ]
     },
     {
      "title": "🛎️ Официант · G2",
      "cell": "в руках",
      "lines": [
       [
        "jl",
        "book.Lock()"
       ],
       [
        "jf",
        "free++"
       ],
       [
        "ju",
        "book.Unlock()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Гость берёт книгу, видит 0, кладёт обратно — и тут же берёт снова.",
      "fly": [
       "cell0",
       "a",
       "📖"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "a1"
        ],
        "value": [
         "📖"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [],
      "tag": "",
      "en": "The guest calls `takeTable`: takes the book, sees 0, puts it back. And right away once more."
     },
     {
      "cap": "И так 32 миллиона раз в секунду. Ядро занято полностью, а столик от этого быстрее не освободится.",
      "deep": "Замер на M2 Pro. Вдобавок книга почти всё время в руках у гостя, и официанту труднее до неё добраться.",
      "tone": "stop",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "a1"
        ],
        "value": [
         "📖"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [],
      "tag": "",
      "en": "32 million times a second. A core is fully busy, and the table will not get free any sooner.",
      "enDeep": "Measured on an M2 Pro. Besides, the book is almost always in the guest’s hands, so it is harder for the waiter to get it."
     }
    ]
   },
   {
    "tab": "Спрашивать раз в секунду",
    "box": {
     "title": "Кафе",
     "code": "var book sync.Mutex",
     "where": "",
     "role": "filter",
     "cells": 2,
     "labels": [
      "книга",
      "свободно"
     ],
     "queues": []
    },
    "lanes": [
     {
      "title": "🧍 Гость · G1",
      "cell": "в руках",
      "lines": [
       [
        "b1",
        "for !takeTable() {"
       ],
       [
        "b2",
        "  time.Sleep(time.Second)"
       ],
       [
        "b3",
        "}"
       ]
      ]
     },
     {
      "title": "🛎️ Официант · G2",
      "cell": "в руках",
      "lines": [
       [
        "jl",
        "book.Lock()"
       ],
       [
        "jf",
        "free++"
       ],
       [
        "ju",
        "book.Unlock()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Гость решил не мучить книгу: посмотрел и ушёл погулять на секунду.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ гуляет",
        "hot": [
         "b2"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [],
      "tag": "",
      "en": "The guest decided to leave the book alone: a quick look, then a walk for a second."
     },
     {
      "cap": "Столик освободился сразу, но гость об этом не знает и гуляет дальше.",
      "deep": "Спрашивать чаще — тратить ядро. Реже — поздно замечать. Удачного числа здесь нет.",
      "tone": "stop",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ гуляет",
        "hot": [
         "b2"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "jl",
         "jf",
         "ju"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "1"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [],
      "tag": "",
      "en": "A table got free at once, but the guest does not know and keeps walking.",
      "enDeep": "Ask more often and you waste a core. Ask less often and you notice late. There is no good number here."
     }
    ]
   },
   {
    "tab": "Cond",
    "lanes": [
     {
      "title": "🧍 Гость · G1",
      "cell": "в руках",
      "lines": [
       [
        "l",
        "book.Lock()"
       ],
       [
        "f",
        "for free == 0 {"
       ],
       [
        "w",
        "  bell.Wait()"
       ],
       [
        "e",
        "}"
       ],
       [
        "d",
        "free--"
       ],
       [
        "u",
        "book.Unlock()"
       ]
      ]
     },
     {
      "title": "🛎️ Официант · G2",
      "cell": "в руках",
      "lines": [
       [
        "jl",
        "book.Lock()"
       ],
       [
        "jf",
        "free++"
       ],
       [
        "ju",
        "book.Unlock()"
       ],
       [
        "js",
        "bell.Signal()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Появились диван и звонок `bell` — это и есть `Cond`. Гость сел на диван и уснул: `Wait`. Пока он спит, ядро свободно и книга тоже.",
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       "G1"
      ],
      "tag": "",
      "en": "Now there are a sofa and a bell, `bell`: this is a `Cond`. The guest sat down on the sofa and fell asleep: `Wait`. While the guest sleeps, both the core and the book are free."
     },
     {
      "cap": "Столик освободился, официант позвонил: `Signal`. Гость проснулся сразу.",
      "deep": "Никто не крутится впустую и не опаздывает на секунду. Как `Wait` это делает — в следующей схеме.",
      "tone": "go",
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "js"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "1"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "A table got free, and the waiter rang the bell: `Signal`. The guest woke up at once.",
      "enDeep": "Nobody spins for nothing, and nobody is a second late. How `Wait` does it is in the next diagram."
     }
    ]
   }
  ],
  "hookEn": "**A `Cond` is a sofa and a bell.** You sleep while nothing changes and wake up when you are called.",
  "talk": {
   "q": "What problem does sync.Cond solve?",
   "en": "It lets goroutines sleep until shared data changes. Say a guest waits for a free table, and the number of free tables is protected by a mutex. Without Cond there are two bad choices: check in a tight loop and burn a whole core, or check once a second and notice the change too late. With Cond the guest sleeps in Wait, and whoever frees a table calls Signal and wakes the guest. In practice Cond is rare. For a one-time event I close a channel, and to pass a value I send it over a channel. Cond fits when the condition changes many times.",
   "keys": [
    "sleep until shared data changes",
    "a tight loop burns a core",
    "sleeping between checks is late",
    "Wait and Signal",
    "often a channel is enough"
   ]
  }
 },
 "cond-wait": {
  "type": "share",
  "title": "Что делает Wait: отдал книгу, уснул, взял снова",
  "about": "То же кафе, теперь по шагам. Книга — мьютекс `book`, число свободных столиков — переменная `free` под ним, звонок `bell` — это `Cond`.",
  "hook": "**`Wait` = отдал замок, уснул, проснулся, снова взял замок.** После него данные опять под замком.",
  "box": {
   "title": "Кафе",
   "code": "bell = sync.NewCond(&book)",
   "where": "",
   "role": "filter",
   "cells": 2,
   "labels": [
    "книга",
    "свободно"
   ],
   "queues": [
    "диван"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🧍 Гость · G1",
      "cell": "в руках",
      "lines": [
       [
        "l",
        "book.Lock()"
       ],
       [
        "f",
        "for free == 0 {"
       ],
       [
        "w",
        "  bell.Wait()"
       ],
       [
        "e",
        "}"
       ],
       [
        "d",
        "free--"
       ],
       [
        "u",
        "book.Unlock()"
       ]
      ]
     },
     {
      "title": "🛎️ Официант · G2",
      "cell": "в руках",
      "lines": [
       [
        "jl",
        "book.Lock()"
       ],
       [
        "jf",
        "free++"
       ],
       [
        "ju",
        "book.Unlock()"
       ],
       [
        "js",
        "bell.Signal()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Гость взял книгу и видит: свободных столиков 0. Надо ждать.",
      "deep": "`Cond` создают вместе с замком: `sync.NewCond(&book)`. Сам он ничего не знает о столиках.",
      "fly": [
       "cell0",
       "a",
       "📖"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "l",
         "f"
        ],
        "value": [
         "📖"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "The guest takes the book and sees 0 free tables. So the guest has to wait.",
      "enDeep": "A `Cond` is created together with a lock: `sync.NewCond(&book)`. It knows nothing about tables."
     },
     {
      "cap": "**Угадай:** гость садится ждать прямо с книгой в руках. Что пойдёт не так?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "l",
         "f"
        ],
        "value": [
         "📖"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "**Guess:** the guest sits down to wait with the book in their hands. What will go wrong?"
     },
     {
      "cap": "Официант не сможет записать, что столик освободился. Поэтому `Wait` сначала **возвращает книгу**, а уже потом усыпляет гостя.",
      "deep": "Сначала номерок, потом `book.Unlock()` и сон. Поэтому звонок, который прозвенел до сна, не потеряется.",
      "fly": [
       "a",
       "cell0",
       "📖"
      ],
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "в зале",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       "G1"
      ],
      "tag": "",
      "en": "The waiter will not be able to write down that a table is free. So `Wait` first **gives the book back**, and only then puts the guest to sleep.",
      "enDeep": "First a ticket, then `book.Unlock()` and sleep. So a ring that comes before the sleep is not lost."
     },
     {
      "cap": "Столик освободился. Официант берёт книгу и пишет: 1.",
      "deep": "Дальше он позовёт одного гостя: `Signal`. Всех сразу разбудил бы `Broadcast`.",
      "fly": [
       "cell0",
       "b",
       "📖"
      ],
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "jl",
         "jf"
        ],
        "value": [
         "📖"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       "1"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       "G1"
      ],
      "tag": "",
      "en": "A table is free. The waiter takes the book and writes: 1.",
      "enDeep": "Next the waiter will call one guest: `Signal`. `Broadcast` would wake everybody at once."
     },
     {
      "cap": "Кладёт книгу и звонит. `Signal` будит одного — того, кто ждёт дольше всех.",
      "deep": "Если номерков никто не брал, звонок пропадёт. Держать замок для `Signal`, в отличие от Java, не обязательно.",
      "fly": [
       "b",
       "cell0",
       "📖"
      ],
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ju",
         "js"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "1"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "The waiter puts the book back and rings the bell. `Signal` wakes one guest: the one who has waited longest.",
      "enDeep": "If nobody has taken a ticket, the ring is lost. Unlike in Java, you do not have to hold the lock to call `Signal`."
     },
     {
      "cap": "Гость проснулся, но `Wait` ещё не закончился: сначала он **снова берёт книгу**.",
      "deep": "Последнее действие `Wait` — `book.Lock()`. Если книга занята, гость подождёт её, как все.",
      "fly": [
       "cell0",
       "a",
       "📖"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w"
        ],
        "value": [
         "📖"
        ],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "1"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "The guest is awake, but `Wait` is not over yet: first they **take the book again**.",
      "enDeep": "The last thing `Wait` does is `book.Lock()`. If the book is taken, the guest waits for it like everyone else."
     },
     {
      "cap": "Проверил ещё раз: столик есть. Записал «0 свободных», отдал книгу и сел.",
      "deep": "Проверка и запись — под одним замком, поэтому столик никто не перехватит.",
      "tone": "go",
      "fly": [
       "a",
       "cell0",
       "📖"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "f",
         "d",
         "u"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "One more look: there is a table. The guest writes “0 free”, gives the book back and sits down.",
      "enDeep": "The check and the write are under one lock, so nobody can snatch the table."
     }
    ]
   }
  ],
  "hookEn": "**`Wait` = give the lock back, sleep, wake up, take the lock again.** After it the data are under the lock once more.",
  "talk": {
   "q": "What exactly does cond.Wait do with the mutex?",
   "en": "Wait gives the mutex back, puts the goroutine to sleep, and takes the mutex again before it returns. You call it with the mutex locked, because you have just checked the condition under it. If Wait kept the lock while sleeping, nobody could change the condition, and it would sleep forever. So another goroutine locks the mutex, changes the data, unlocks and calls Signal. The sleeper wakes up, but Wait does not return until it holds the mutex again, so after Wait the data are protected as before. Signal wakes one, in practice the one who has waited longest. Broadcast wakes all. If nobody is waiting, the signal is lost: Cond does not remember it.",
   "keys": [
    "called with the lock held",
    "unlocks and sleeps",
    "locks again before returning",
    "Signal wakes one, Broadcast all",
    "a signal is not remembered"
   ]
  }
 },
 "cond-for": {
  "type": "share",
  "title": "Почему Wait стоит в цикле for",
  "about": "Гостя разбудили, но пока он шёл к книге, в кафе вошёл новичок. Одно слово в коде решает, чем это кончится.",
  "hook": "**Звонок значит «посмотри ещё раз», а не «столик твой».** Поэтому проверка стоит в цикле.",
  "box": {
   "title": "Кафе",
   "code": "bell = sync.NewCond(&book)",
   "where": "",
   "role": "filter",
   "cells": 2,
   "labels": [
    "книга",
    "свободно"
   ],
   "queues": [
    "диван"
   ]
  },
  "variants": [
   {
    "tab": "if — ошибка",
    "lanes": [
     {
      "title": "🧍 Гость · G1",
      "cell": "в руках",
      "lines": [
       [
        "l",
        "book.Lock()"
       ],
       [
        "f",
        "if free == 0 {"
       ],
       [
        "w",
        "  bell.Wait()"
       ],
       [
        "e",
        "}"
       ],
       [
        "d",
        "free--"
       ],
       [
        "u",
        "book.Unlock()"
       ]
      ]
     },
     {
      "title": "🏃 Новичок · G3",
      "cell": "в руках",
      "lines": [
       [
        "n",
        "takeTable()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Столик освободился, звонок прозвенел. G1 разбужен, но до книги ещё не дошёл.",
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "входит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "1"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "A table got free and the bell has rung. G1 is awake but has not reached the book yet."
     },
     {
      "cap": "Тут вошёл G3. Он уже на ногах, поэтому взял книгу первым и занял столик.",
      "deep": "Разбуженный спорит за замок наравне со всеми. Никакой брони звонок не даёт.",
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "n"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "Then G3 comes in. G3 is already on their feet, so they take the book first and the table with it.",
      "enDeep": "A woken goroutine competes for the lock on equal terms. The bell does not book anything."
     },
     {
      "cap": "**Угадай:** G1 наконец взял книгу. Но проверка `if` осталась позади, до сна. Что он запишет?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w"
        ],
        "value": [
         "📖"
        ],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "**Guess:** G1 finally has the book. But the `if` check is over: it ran before the sleep. What will G1 write?"
     },
     {
      "cap": "«Свободно: −1». За одним столиком теперь двое.",
      "deep": "Прогон на живом Go это подтвердил: `free` стал −1.",
      "tone": "stop",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d"
        ],
        "value": [
         "📖"
        ],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "−1"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "“Free: −1”. There are two guests at one table now.",
      "enDeep": "A run on real Go confirmed it: `free` became −1."
     }
    ]
   },
   {
    "tab": "for — правильно",
    "lanes": [
     {
      "title": "🧍 Гость · G1",
      "cell": "в руках",
      "lines": [
       [
        "l",
        "book.Lock()"
       ],
       [
        "f",
        "for free == 0 {"
       ],
       [
        "w",
        "  bell.Wait()"
       ],
       [
        "e",
        "}"
       ],
       [
        "d",
        "free--"
       ],
       [
        "u",
        "book.Unlock()"
       ]
      ]
     },
     {
      "title": "🏃 Новичок · G3",
      "cell": "в руках",
      "lines": [
       [
        "n",
        "takeTable()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Та же история: G1 разбужен, а столик уже занял новичок.",
      "lanes": [
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "The same story: G1 is awake, but the newcomer already has the table."
     },
     {
      "cap": "G1 взял книгу, и `for` заставляет его проверить ещё раз. Столиков 0.",
      "fly": [
       "cell0",
       "a",
       "📖"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "f"
        ],
        "value": [
         "📖"
        ],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       ""
      ],
      "tag": "",
      "en": "G1 takes the book, and `for` makes them check once more. Free tables: 0."
     },
     {
      "cap": "Он снова отдаёт книгу и садится на диван. Никто никому не помешал.",
      "deep": "Поэтому документация просит вызывать `Wait` только в цикле.",
      "tone": "go",
      "fly": [
       "a",
       "cell0",
       "📖"
      ],
      "lanes": [
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "w"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "📖",
       "0"
      ],
      "marks": [
       "книга",
       "свободно"
      ],
      "queues": [
       "G1"
      ],
      "tag": "",
      "en": "G1 gives the book back and sits down on the sofa again. Nobody got in anybody’s way.",
      "enDeep": "That is why the documentation asks to call `Wait` only in a loop."
     }
    ]
   }
  ],
  "hookEn": "**The bell means “look again”, not “the table is yours”.** That is why the check stands in a loop.",
  "talk": {
   "q": "Why must cond.Wait be called in a loop?",
   "en": "Because waking up does not mean that the condition is true. A signal only says that something has changed, go and look again. Say one table gets free and a sleeping guest is woken. Before that guest takes the lock, a newcomer who is already running can take the lock first and occupy the table. If the code used if, the woken guest would go on without checking, and there would be two guests at one table. With for, the guest checks again, sees zero and goes back to sleep. The same happens after Broadcast, when everybody wakes up but there is enough only for one.",
   "keys": [
    "awake does not mean true",
    "a newcomer may be first",
    "if: two at one table",
    "for: check again, sleep again",
    "same after Broadcast"
   ]
  }
 },
 "atomic-add": {
  "type": "share",
  "title": "atomic: счётчик без замка",
  "about": "Два турникета, один счётчик посетителей. Помнишь, как без мьютекса пропали деньги? Здесь ничего не пропадёт.",
  "hook": "**`Add` читает, прибавляет и записывает одной инструкцией.** Влезть посередине невозможно, поэтому и замок не нужен.",
  "box": {
   "title": "Счётчик visits",
   "code": "atomic.Int64",
   "where": "8 байт",
   "role": "src",
   "cells": 1,
   "queues": []
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🚪 Вход А · G1",
      "lines": [
       [
        "v1",
        "visits.Add(1)"
       ]
      ]
     },
     {
      "title": "🚪 Вход Б · G2",
      "lines": [
       [
        "v2",
        "visits.Add(1)"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Оба входа одновременно прибавляют единицу.",
      "deep": "Это не три действия, как `x += 1`, а одна инструкция: `LDADDAL` на современном arm64, `LOCK XADDQ` на amd64.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "v1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "v2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "0"
      ],
      "marks": [],
      "queues": [],
      "tag": "",
      "en": "Both gates add one at the same time.",
      "enDeep": "These are not three actions, as in `x += 1`, but one instruction: `LDADDAL` on modern arm64, `LOCK XADDQ` on amd64."
     },
     {
      "cap": "**Угадай:** оба пришли в одно и то же мгновение. Чьё прибавление может пропасть?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "v1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "v2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "0"
      ],
      "marks": [],
      "queues": [],
      "tag": "",
      "en": "**Guess:** both came at the very same moment. Whose increment can be lost?"
     },
     {
      "cap": "Ничьё. Процессор пропускает их по одному: сначала вход А получает 1.",
      "deep": "Ядро забирает себе всю строку кэша со счётчиком, и второе ядро ждёт, пока её отдадут.",
      "fly": [
       "v1",
       "cell0",
       "1"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "v1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "v2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1"
      ],
      "marks": [],
      "queues": [],
      "tag": "",
      "en": "Nobody’s. The processor lets them through one by one: first gate A gets 1.",
      "enDeep": "A core takes the whole cache line with the counter for itself, and the other core waits until it is given back."
     },
     {
      "cap": "Потом вход Б получает 2. Никто не спал, планировщик не понадобился.",
      "deep": "Живой прогон: 8 горутин по 25 000 прибавлений — ровно 200 000.",
      "tone": "go",
      "fly": [
       "v2",
       "cell0",
       "2"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "v2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "2"
      ],
      "marks": [],
      "queues": [],
      "tag": "",
      "en": "Then gate B gets 2. Nobody slept, and the scheduler was not needed.",
      "enDeep": "A real run: 8 goroutines with 25,000 increments each made exactly 200,000."
     },
     {
      "cap": "Но так защищено **одно число**. Два связанных поля двумя `Add` вместе не поменять: для них обычно берут мьютекс.",
      "deep": "Между двумя атомарными операциями другая горутина может увидеть половину изменения.",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "2"
      ],
      "marks": [],
      "queues": [],
      "tag": "",
      "en": "But this protects **one number**. Two separate `Add`s cannot change two related fields together: for them you usually take a mutex.",
      "enDeep": "Between two atomic operations another goroutine can see half of the change."
     }
    ]
   }
  ],
  "hookEn": "**`Add` reads, adds and writes in one instruction.** Nobody can get in the middle, so no lock is needed.",
  "talk": {
   "q": "When is an atomic counter enough, and when do you need a mutex?",
   "en": "An atomic is enough when the whole state is one number, such as a request counter. Add reads, adds and writes in one processor instruction, so no increment can be lost, and nobody goes to sleep. If two cores do it at the same moment, the processor lets them through one by one. I checked it: eight goroutines with twenty-five thousand increments each gave exactly two hundred thousand. But if two fields have to change together, for example a balance and a list of operations, separate atomics are not enough: another goroutine can see one field changed and the other not. Then I take a mutex.",
   "keys": [
    "one number — atomic",
    "one instruction, no lost updates",
    "cores go one by one",
    "two related fields — mutex"
   ]
  }
 },
 "atomic-cas": {
  "type": "share",
  "title": "CAS: последний билет",
  "about": "Остался один билет, а покупателей двое. `CompareAndSwap` продаёт его ровно одному.",
  "hook": "**CAS: «поменяй, если там всё ещё то, что я видел».** Не совпало — ничего не записано, решай, что делать дальше.",
  "box": {
   "title": "Билеты tickets",
   "code": "atomic.Int64",
   "where": "8 байт",
   "role": "src",
   "cells": 1,
   "queues": []
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "👩 Аня · G1",
      "cell": "стек `n`",
      "lines": [
       [
        "la",
        "n := tickets.Load()"
       ],
       [
        "ia",
        "if n == 0 {"
       ],
       [
        "fa",
        "  return false"
       ],
       [
        "xa",
        "}"
       ],
       [
        "ca",
        "return tickets.CompareAndSwap(n, n-1)"
       ]
      ]
     },
     {
      "title": "👨 Борис · G2",
      "cell": "стек `n`",
      "lines": [
       [
        "lb",
        "n := tickets.Load()"
       ],
       [
        "ib",
        "if n == 0 {"
       ],
       [
        "fb",
        "  return false"
       ],
       [
        "xb",
        "}"
       ],
       [
        "cb",
        "return tickets.CompareAndSwap(n, n-1)"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Аня и Борис посмотрели одновременно: билет есть, один.",
      "deep": "`Load` — просто чтение. Каждый запомнил 1 у себя на стеке.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "la"
        ],
        "value": [
         "1"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "lb"
        ],
        "value": [
         "1"
        ],
        "items": []
       }
      ],
      "cells": [
       "1"
      ],
      "marks": [],
      "queues": [],
      "tag": "в продаже",
      "en": "Anna and Boris look at the same time: there is one ticket.",
      "enDeep": "`Load` is just a read. Each of them keeps 1 on their own stack."
     },
     {
      "cap": "Аня первой дошла до `CompareAndSwap(1, 0)`: «если там всё ещё 1, поставь 0». Совпало.",
      "deep": "Сравнить и записать — одна инструкция: `CASAL` на современном arm64, `LOCK CMPXCHGQ` на amd64.",
      "tone": "go",
      "fly": [
       "a",
       "cell0",
       "1 → 0"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ca"
        ],
        "value": [
         "1"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "lb"
        ],
        "value": [
         "1"
        ],
        "items": []
       }
      ],
      "cells": [
       "0"
      ],
      "marks": [],
      "queues": [],
      "tag": "продан",
      "en": "Anna is the first to reach `CompareAndSwap(1, 0)`: “if it is still 1, make it 0”. It matches.",
      "enDeep": "Compare and write is one instruction: `CASAL` on modern arm64, `LOCK CMPXCHGQ` on amd64."
     },
     {
      "cap": "**Угадай:** Борис всё ещё помнит 1 и тоже делает `CompareAndSwap(1, 0)`. Билет продадут дважды?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ca"
        ],
        "value": [
         "1"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "cb"
        ],
        "value": [
         "1"
        ],
        "items": []
       }
      ],
      "cells": [
       "0"
      ],
      "marks": [],
      "queues": [],
      "tag": "продан",
      "en": "**Guess:** Boris still remembers 1 and also calls `CompareAndSwap(1, 0)`. Will the ticket be sold twice?"
     },
     {
      "cap": "Нет: он ждал 1, а там уже 0. Ничего не записано, вернулся `false`.",
      "deep": "Ошибки в этом нет: `CAS` честно сказал «пока ты думал, всё изменилось».",
      "tone": "stop",
      "fly": [
       "cell0",
       "b",
       "false"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "cb"
        ],
        "value": [
         "1"
        ],
        "items": []
       }
      ],
      "cells": [
       "0"
      ],
      "marks": [],
      "queues": [],
      "tag": "продан",
      "en": "No: he expected 1, but it is already 0. Nothing is written, and the call returns `false`.",
      "enDeep": "It is not an error: `CAS` honestly says “while you were thinking, everything changed”."
     }
    ]
   }
  ],
  "hookEn": "**CAS: “change it if it is still what I saw”.** If it is not, nothing is written, and you decide what to do next.",
  "talk": {
   "q": "What does compare-and-swap do?",
   "en": "Compare-and-swap changes a value only if it is still the one I expect, and it does the check and the write as one step. Say there is one ticket left and two buyers both read the number one. The first calls compare-and-swap from one to zero and succeeds. The second makes the same call, but the value is already zero, so nothing is written and it returns false. The ticket is sold once. False is not an error, it means that the value changed while I was thinking. Usually I read the value again and retry in a loop. Many lock-free structures use this loop, and the fast path of a mutex is a single compare-and-swap.",
   "keys": [
    "change it if still as expected",
    "check and write in one step",
    "the loser gets false",
    "read again and retry",
    "one CAS locks a free mutex"
   ]
  }
 },
 "ctx-cancel": {
  "type": "share",
  "title": "context: клиент передумал",
  "about": "Клиент заказал такси, сервис ищет машину. Клиент отменяет заказ — поиск должен остановиться.",
  "hook": "**Отмена — это закрытый канал.** `close` будит всех, кто смотрит в `Done()`; кто не смотрит, тот не узнает.",
  "box": {
   "title": "Контекст ctx",
   "code": "cancelCtx",
   "where": "context",
   "role": "filter",
   "cells": 2,
   "labels": [
    "Done()",
    "Err()"
   ],
   "queues": [
    "recvq Done"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "📱 Заказ · G1",
      "lines": [
       [
        "c",
        "ctx, stop := context.WithCancel(top)"
       ],
       [
        "g",
        "go search(ctx, found)"
       ],
       [
        "m",
        "changeMind()"
       ],
       [
        "st",
        "stop()"
       ]
      ]
     },
     {
      "title": "🚕 Поиск · G2",
      "lines": [
       [
        "s",
        "select {"
       ],
       [
        "c1",
        "case car := <-found:"
       ],
       [
        "p1",
        "  serve(car)"
       ],
       [
        "r1",
        "  return nil"
       ],
       [
        "c2",
        "case <-ctx.Done():"
       ],
       [
        "r2",
        "  return ctx.Err()"
       ],
       [
        "e",
        "}"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Заказ создан, поиск запущен. `ctx` передают первым аргументом во всё, что относится к этому заказу.",
      "deep": "Канал `Done` создаётся только при первом вызове `Done()`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "c",
         "g"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "в очереди на запуск",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "ещё нет",
       "nil"
      ],
      "marks": [
       "Done()",
       "Err()"
      ],
      "queues": [
       ""
      ],
      "tag": "жив",
      "en": "The order is created, the search is started. `ctx` goes as the first argument into everything that belongs to this order.",
      "enDeep": "The `Done` channel is created only on the first call of `Done()`."
     },
     {
      "cap": "Машин пока нет. Поиск спит в `select` сразу в двух очередях: у `found` и у `Done()`.",
      "deep": "По каналу `Done` никогда ничего не присылают, его только закрывают.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "m"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "c1",
         "c2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "открыт",
       "nil"
      ],
      "marks": [
       "Done()",
       "Err()"
      ],
      "queues": [
       "G2"
      ],
      "tag": "жив",
      "en": "No cars yet. The search sleeps in `select`, in two queues at once: at `found` and at `Done()`.",
      "enDeep": "Nothing is ever sent on `Done`, it is only closed."
     },
     {
      "cap": "**Угадай:** клиент передумал и вызвал `stop()`. Как об этом узнает спящий поиск?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "st"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "c1",
         "c2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "открыт",
       "nil"
      ],
      "marks": [
       "Done()",
       "Err()"
      ],
      "queues": [
       "G2"
      ],
      "tag": "жив",
      "en": "**Guess:** the client changed their mind and called `stop()`. How will the sleeping search find out?"
     },
     {
      "cap": "`stop()` закрывает канал `Done`, а `close` будит сразу всех, кто в нём спит.",
      "deep": "Порядок внутри: записать `err`, закрыть `Done`, отменить детей. Поэтому после `Done` в `Err()` уже есть причина.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "st"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "c2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "закрыт",
       "Canceled"
      ],
      "marks": [
       "Done()",
       "Err()"
      ],
      "queues": [
       ""
      ],
      "tag": "отменён",
      "en": "`stop()` closes the `Done` channel, and `close` wakes everyone who sleeps on it at once.",
      "enDeep": "The order inside: save `err`, close `Done`, cancel the children. So after `Done` the reason is already in `Err()`."
     },
     {
      "cap": "Поиск проснулся, вернул `ctx.Err()` и освободил всё, что держал.",
      "deep": "`context canceled` — отменили, `context deadline exceeded` — вышло время.",
      "tone": "go",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "c2",
         "r2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "закрыт",
       "Canceled"
      ],
      "marks": [
       "Done()",
       "Err()"
      ],
      "queues": [
       ""
      ],
      "tag": "отменён",
      "en": "The search wakes up, returns `ctx.Err()` and releases everything it held.",
      "enDeep": "`context canceled` means somebody cancelled it, `context deadline exceeded` means time is up."
     },
     {
      "cap": "Отмена — это просьба. Горутина, которая не смотрит в `Done()`, продолжит работать как ни в чём не бывало.",
      "deep": "Остановить чужую горутину силой в Go нельзя.",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "закрыт",
       "Canceled"
      ],
      "marks": [
       "Done()",
       "Err()"
      ],
      "queues": [
       ""
      ],
      "tag": "отменён",
      "en": "Cancellation is a request. A goroutine that does not look at `Done()` goes on working as if nothing had happened.",
      "enDeep": "In Go you cannot stop another goroutine by force."
     }
    ]
   }
  ],
  "hookEn": "**Cancellation is a closed channel.** `close` wakes everyone who watches `Done()`; whoever does not watch will never know.",
  "talk": {
   "q": "How does context cancellation reach a goroutine?",
   "en": "Through a closed channel. A context has a Done channel, and nobody ever sends anything on it, it is only closed. A goroutine that does long work waits in a select for its result and for Done. When somebody calls cancel, or the timeout passes, the context saves the reason, closes Done, and does the same for all its children. A close wakes every waiting goroutine at once. Each of them returns ctx.Err(), which is canceled or deadline exceeded. The key point is that cancellation is a request, not a kill switch: a goroutine that never looks at Done keeps running. So I pass the context down to everything that can block.",
   "keys": [
    "Done is closed, never sent to",
    "select: result or Done",
    "the reason, then close, then children",
    "a request, not a kill"
   ]
  }
 },
 "sem-park": {
  "type": "share",
  "title": "Семафор: парковка на два места",
  "about": "Семафор в Go — это канал с буфером. Место в буфере — место на парковке: занял, уехал, освободил.",
  "hook": "**Семафор — канал, в котором важны места, а не значения.** Отправил — занял место, прочитал — освободил.",
  "box": {
   "title": "Канал places",
   "code": "make(chan struct{}, 2)",
   "where": "112 байт",
   "role": "src",
   "cells": 2,
   "queues": [
    "sendq"
   ]
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🚗 Первые G1, G2",
      "lines": [
       [
        "ea",
        "places <- struct{}{}"
       ],
       [
        "sa",
        "shop()"
       ],
       [
        "la",
        "<-places"
       ]
      ]
     },
     {
      "title": "🚙 Третья · G3",
      "lines": [
       [
        "eb",
        "places <- struct{}{}"
       ],
       [
        "sb",
        "shop()"
       ],
       [
        "lb",
        "<-places"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Две машины заняли оба места, водители ушли за покупками: две горутины работают.",
      "deep": "`struct{}{}` ничего не весит: буфер не занимает памяти, рантайм считает только `qcount`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ea",
         "sa"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "подъезжает",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🚗",
       "🚗"
      ],
      "marks": [
       "recvx sendx",
       ""
      ],
      "queues": [
       ""
      ],
      "tag": "мест нет",
      "en": "Two cars took both places, and the drivers went shopping: two goroutines are working.",
      "enDeep": "`struct{}{}` weighs nothing: the buffer takes no memory, the runtime only counts `qcount`."
     },
     {
      "cap": "**Угадай:** подъехала третья и выполняет `places <- struct{}{}`. Что с ней будет?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ea",
         "sa"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "eb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🚗",
       "🚗"
      ],
      "marks": [
       "recvx sendx",
       ""
      ],
      "queues": [
       ""
      ],
      "tag": "мест нет",
      "en": "**Guess:** a third car comes and runs `places <- struct{}{}`. What will happen to it?"
     },
     {
      "cap": "Заснёт у шлагбаума: полный буфер, отправитель спит. Ограничение получилось само собой.",
      "deep": "Семафор на 2 места и на миллион мест весят одинаково: 112 байт.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "ea",
         "sa"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "⏸ спит",
        "hot": [
         "eb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🚗",
       "🚗"
      ],
      "marks": [
       "recvx sendx",
       ""
      ],
      "queues": [
       "G3"
      ],
      "tag": "мест нет",
      "en": "It falls asleep at the barrier: the buffer is full, so the sender sleeps. The limit works all by itself.",
      "enDeep": "A semaphore for 2 places and one for a million weigh the same: 112 bytes."
     },
     {
      "cap": "Первая вернулась и выехала: `<-places`. Место сразу досталось третьей.",
      "deep": "Тот же `recv`, что и у обычного канала: взял из буфера, положил спящего, разбудил.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "la"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "ready",
        "tag": "⏰ разбужен",
        "hot": [
         "eb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🚙",
       "🚗"
      ],
      "marks": [
       "",
       "recvx sendx"
      ],
      "queues": [
       ""
      ],
      "tag": "мест нет",
      "en": "The first one is back and drives out: `<-places`. The place goes to the third car at once.",
      "enDeep": "The same `recv` as with any channel: take from the buffer, put the sleeper’s value in, wake it up."
     },
     {
      "cap": "Одновременно работают не больше двух, сколько бы машин ни приехало.",
      "deep": "Забудешь `<-places` на каком-нибудь выходе — место пропадёт навсегда, как ключ без `Unlock`.",
      "tone": "go",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ G2 работает",
        "hot": [
         "sa"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "sb"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "🚙",
       "🚗"
      ],
      "marks": [
       "",
       "recvx sendx"
      ],
      "queues": [
       ""
      ],
      "tag": "мест нет",
      "en": "No more than two work at the same time, however many cars come.",
      "enDeep": "Forget `<-places` on some way out, and the place is lost forever, like a key without `Unlock`."
     }
    ]
   }
  ],
  "hookEn": "**A semaphore is a channel where places matter, not values.** Send — you took a place, receive — you freed it.",
  "talk": {
   "q": "How do you limit the number of goroutines that work at the same time?",
   "en": "With a semaphore, and in Go it is usually a buffered channel of empty structs. The size of the buffer is the limit. Before the work a goroutine sends a value, so it takes a place, and after the work it receives one and frees the place. If the buffer is full, the next goroutine sleeps until somebody leaves. Only the places count, and an empty struct takes no memory. The common mistake is to forget to release the place on an early return, so I release it in a defer. If I also need errors, errgroup has SetLimit.",
   "keys": [
    "a buffered channel of empty structs",
    "buffer size is the limit",
    "send takes, receive frees",
    "full — the next one sleeps",
    "release in a defer"
   ]
  }
 },
 "pool-why": {
  "type": "share",
  "title": "sync.Pool: стаканы и кружки",
  "about": "В кафе можно подавать чай в одноразовых стаканах, а можно в кружках. Разницу чувствует не гость, а уборщик — сборщик мусора.",
  "hook": "**`Pool` — полка с многоразовыми кружками.** Он нужен, чтобы сборщик мусора приходил реже.",
  "box": {
   "title": "Полка mugs",
   "code": "sync.Pool",
   "where": "кружки",
   "role": "filter",
   "cells": 1,
   "labels": [
    "на полке"
   ],
   "queues": [
    "уборок"
   ]
  },
  "variants": [
   {
    "tab": "Одноразовые стаканы",
    "box": {
     "title": "Ведро",
     "code": "куча",
     "where": "мусор",
     "role": "src",
     "cells": 1,
     "labels": [
      "стаканов в мусоре"
     ],
     "queues": [
      "уборок"
     ]
    },
    "lanes": [
     {
      "title": "🧍 Гости",
      "cell": "в руках",
      "lines": [
       [
        "n",
        "c := new(cup)"
       ],
       [
        "d",
        "drink(c)"
       ]
      ]
     },
     {
      "title": "🧹 Сборщик мусора",
      "lines": [
       [
        "gc",
        "runtime.GC()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Каждому гостю новый стакан: `new(cup)`.",
      "deep": "`drink` оставляет стакан в общей переменной, поэтому он уходит в кучу. Почему это важно — на последнем шаге вкладки «Кружки».",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "n"
        ],
        "value": [
         "🥤"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "отдыхает",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "0"
      ],
      "marks": [
       "стаканов в мусоре"
      ],
      "queues": [
       "0"
      ],
      "tag": "",
      "en": "Every guest gets a new cup: `new(cup)`.",
      "enDeep": "`drink` keeps the cup in a shared variable, so it goes to the heap. Why it matters is on the last step of the “Кружки” tab."
     },
     {
      "cap": "Попил и выбросил. Следующему снова нужен новый.",
      "fly": [
       "a",
       "cell0",
       "🥤"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d"
        ],
        "value": [
         "🥤",
         "gone"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "отдыхает",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1"
      ],
      "marks": [
       "стаканов в мусоре"
      ],
      "queues": [
       "0"
      ],
      "tag": "",
      "en": "The guest drinks and throws it away. The next one needs a new cup again."
     },
     {
      "cap": "Ведро наполнилось, и приходит уборщик. Чем больше мусора, тем чаще он приходит и тем больше процессорного времени забирает у тебя.",
      "deep": "Живой прогон: миллион гостей — миллион стаканов по 4 КБ, 4,1 ГБ мусора и 1317 сборок.",
      "tone": "stop",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d"
        ],
        "value": [
         "🥤",
         "gone"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "gc"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1 000 000"
      ],
      "marks": [
       "стаканов в мусоре"
      ],
      "queues": [
       "1317"
      ],
      "tag": "",
      "en": "The bin is full, and the cleaner comes. The more garbage there is, the more often the cleaner comes and the more CPU time it takes from you.",
      "enDeep": "A real run: a million guests, a million cups of 4 KB, 4.1 GB of garbage and 1,317 collections."
     }
    ]
   },
   {
    "tab": "Кружки",
    "lanes": [
     {
      "title": "🧍 Гости",
      "cell": "в руках",
      "lines": [
       [
        "g",
        "c := mugs.Get().(*cup)"
       ],
       [
        "d",
        "drink(c)"
       ],
       [
        "p",
        "mugs.Put(c)"
       ]
      ]
     },
     {
      "title": "🧹 Сборщик мусора",
      "lines": [
       [
        "gc",
        "runtime.GC()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Полка пока пуста, и первому гостю делают новую кружку.",
      "deep": "`Get` ничего не нашёл и вызвал `New` — функцию, которую ты дал пулу.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "отдыхает",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       ""
      ],
      "marks": [
       "на полке"
      ],
      "queues": [
       "0"
      ],
      "tag": "",
      "en": "The shelf is still empty, so the first guest gets a new mug.",
      "enDeep": "`Get` found nothing and called `New`, the function you gave to the pool."
     },
     {
      "cap": "Попил и вернул на полку: `Put`.",
      "fly": [
       "a",
       "cell0",
       "☕️"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "p"
        ],
        "value": [
         "☕️",
         "gone"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "отдыхает",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "☕️"
      ],
      "marks": [
       "на полке"
      ],
      "queues": [
       "0"
      ],
      "tag": "",
      "en": "The guest drinks and puts it back on the shelf: `Put`."
     },
     {
      "cap": "Следующий берёт ту же кружку. Мусора нет, уборщик отдыхает.",
      "deep": "Тот же миллион гостей, один за другим: хватило одной кружки, и ни одной сборки мусора.",
      "tone": "go",
      "fly": [
       "cell0",
       "a",
       "☕️"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "отдыхает",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       ""
      ],
      "marks": [
       "на полке"
      ],
      "queues": [
       "0"
      ],
      "tag": "",
      "en": "The next one takes the same mug. There is no garbage, and the cleaner has a rest.",
      "enDeep": "The same million guests, one after another: one mug was enough, and not a single collection."
     },
     {
      "cap": "А если стакан не выходит из рук гостя, мусора нет и без пула: он живёт на стеке. `Pool` нужен, только когда объект уходит в кучу.",
      "deep": "Тот же прогон, стакан остался внутри функции: 0 аллокаций. Проверить: `go build -gcflags=-m`.",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "отдыхает",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "☕️"
      ],
      "marks": [
       "на полке"
      ],
      "queues": [
       "0"
      ],
      "tag": "",
      "en": "And if a cup never leaves the guest’s hands, there is no garbage without a pool either: it lives on the stack. A `Pool` is needed only when the object goes to the heap.",
      "enDeep": "The same run with a cup that stays inside the function: 0 allocations. To check: `go build -gcflags=-m`."
     }
    ]
   }
  ],
  "hookEn": "**A `Pool` is a shelf of reusable mugs.** It is there so that the garbage collector comes less often.",
  "talk": {
   "q": "What is sync.Pool for?",
   "en": "A pool keeps temporary objects for reuse, so that the garbage collector has less to do. Think of paper cups and mugs. A new buffer for every request is a paper cup: used once and thrown away. In my test a million of them made four gigabytes of garbage and over a thousand collections. With a pool, a request takes a buffer with Get and returns it with Put. The same million, one after another, needed one buffer and not a single collection. But first I check that the object really goes to the heap: if it stays on the stack, there is no garbage, and the pool only adds work. So I measure first.",
   "keys": [
    "reuse temporary objects",
    "less work for the collector",
    "Get, use, Put",
    "only for heap objects",
    "measure first"
   ]
  }
 },
 "pool-shelf": {
  "type": "share",
  "title": "У каждого процессора своя полка",
  "about": "Если полка одна на всё кафе, у неё соберётся очередь. Поэтому `Pool` держит по полке у каждого P — места, где выполняются горутины.",
  "hook": "**Своя полка, потом чужая, потом новая кружка.** `Put` ставит на свою.",
  "box": {
   "title": "Полки mugs",
   "code": "sync.Pool",
   "where": "полка у каждого P",
   "role": "filter",
   "cells": 2,
   "labels": [
    "полка P0",
    "полка P1"
   ],
   "queues": []
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🧍 Гость на P0",
      "cell": "в руках",
      "lines": [
       [
        "g0",
        "c := mugs.Get().(*cup)"
       ],
       [
        "d0",
        "drink(c)"
       ],
       [
        "p0",
        "mugs.Put(c)"
       ]
      ]
     },
     {
      "title": "🧍 Гость на P1",
      "cell": "в руках",
      "lines": [
       [
        "g1",
        "c := mugs.Get().(*cup)"
       ],
       [
        "d1",
        "drink(c)"
       ],
       [
        "p1",
        "mugs.Put(c)"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "На полке P0 стояли две кружки. Гость на P0 взял одну со своей полки: ни очереди, ни замка.",
      "deep": "На время `Get` рантайм закрепляет горутину за её P. Первой берут `private`: это место видит только свой P, замок не нужен. Остальные кружки — в общей части, `shared`.",
      "fly": [
       "cell0",
       "a",
       "☕️"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g0"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "входит",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "☕️",
       ""
      ],
      "marks": [
       "полка P0",
       "полка P1"
      ],
      "queues": [],
      "tag": "",
      "en": "There were two mugs on the shelf of P0. A guest on P0 takes one from their own shelf: no queue and no lock.",
      "enDeep": "For the time of `Get` the runtime pins the goroutine to its P. `private` goes first: only its own P can touch it, so no lock is needed. The other mugs are in the common part, `shared`."
     },
     {
      "cap": "**Угадай:** гость на P1 тоже вызывает `Get`, а его полка пуста. Где он возьмёт кружку?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g0"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g1"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "☕️",
       ""
      ],
      "marks": [
       "полка P0",
       "полка P1"
      ],
      "queues": [],
      "tag": "",
      "en": "**Guess:** a guest on P1 calls `Get` too, but their shelf is empty. Where will the mug come from?"
     },
     {
      "cap": "На чужой полке. Идти дальше, зато новую делать не надо.",
      "deep": "Чужой берёт только из `shared` и с другого конца, чтобы не мешать хозяину. `private` ему недоступна.",
      "fly": [
       "cell0",
       "b",
       "☕️"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g0"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g1"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       ""
      ],
      "marks": [
       "полка P0",
       "полка P1"
      ],
      "queues": [],
      "tag": "",
      "en": "From somebody else’s shelf. It is a longer walk, but there is no need to make a new one.",
      "enDeep": "Another P may take only from `shared`, and from the other end, so as not to disturb the owner. `private` is out of its reach."
     },
     {
      "cap": "Попил и вернул. Кружка встала на полку того P, где гость сейчас, а не туда, откуда её взяли.",
      "fly": [
       "b",
       "cell1",
       "☕️"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g0"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "p1"
        ],
        "value": [
         "☕️",
         "gone"
        ],
        "items": []
       }
      ],
      "cells": [
       "",
       "☕️"
      ],
      "marks": [
       "полка P0",
       "полка P1"
      ],
      "queues": [],
      "tag": "",
      "en": "The guest drinks and gives the mug back. It goes to the shelf of the P where the guest is now, not to where it came from."
     },
     {
      "cap": "Если взять нечего, `Get` сделает новую через `New`.",
      "deep": "Полный порядок: своя полка, чужие `shared`, коробка у двери (о ней дальше), `New`. Чужая `private` не в счёт, до неё не дотянуться.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d0"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "☕️"
      ],
      "marks": [
       "полка P0",
       "полка P1"
      ],
      "queues": [],
      "tag": "",
      "en": "If there is nothing to take, `Get` makes a new one with `New`.",
      "enDeep": "The full order: your own shelf, `shared` of the others, the box at the door (more on that later), `New`. Somebody else’s `private` does not count, it is out of reach."
     },
     {
      "cap": "И ещё одно: кружка возвращается такой, какой её отдали. **`Pool` ничего не моет.**",
      "deep": "В ней могут остаться чужие данные, а `Get` вернёт любую из кружек, не обязательно твою.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d0"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "☕️"
      ],
      "marks": [
       "полка P0",
       "полка P1"
      ],
      "queues": [],
      "tag": "",
      "en": "And one more thing: a mug comes back exactly as it was returned. **A `Pool` does not wash anything.**",
      "enDeep": "It may hold somebody else’s data, and `Get` returns any of the mugs, not necessarily yours."
     }
    ]
   }
  ],
  "hookEn": "**Your own shelf, then somebody else’s, then a new mug.** `Put` goes to your own.",
  "talk": {
   "q": "Why is sync.Pool fast when many goroutines use it?",
   "en": "Because every P, the place where goroutines run, has its own shelf. With a single list under a lock all the goroutines would queue at it. In a pool, Get first looks at the shelf of its own P, and it needs no lock there. If that shelf is empty, it takes an object from the shared part of another shelf, from the opposite end, to stay out of the owner’s way. If it finds nothing it may take, it calls New. One warning: the pool does not clean anything. An object comes back exactly as it was returned, with old data inside.",
   "keys": [
    "one shelf per P",
    "own shelf: no lock",
    "then steal from another P",
    "then New",
    "objects come back uncleaned"
   ]
  }
 },
 "pool-gc": {
  "type": "share",
  "title": "Уборка: что стоит без дела, выбросят",
  "about": "Гости разошлись, а кружки остались. Держать их вечно незачем, и `Pool` отдаёт их сборщику мусора, но не сразу.",
  "hook": "**`Pool` — не склад.** Две сборки без дела, и предмета нет. Храни в нём только то, что легко сделать заново.",
  "box": {
   "title": "Полка mugs",
   "code": "sync.Pool",
   "where": "",
   "role": "filter",
   "cells": 2,
   "labels": [
    "полка",
    "коробка у двери"
   ],
   "queues": []
  },
  "variants": [
   {
    "lanes": [
     {
      "title": "🧍 Гость",
      "cell": "в руках",
      "lines": [
       [
        "g",
        "c := mugs.Get().(*cup)"
       ],
       [
        "d",
        "drink(c)"
       ],
       [
        "p",
        "mugs.Put(c)"
       ]
      ]
     },
     {
      "title": "🧹 Сборщик мусора",
      "lines": [
       [
        "gc",
        "runtime.GC()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Вечер. На полке две кружки, гостей нет.",
      "lanes": [
       {
        "state": "away",
        "tag": "никого нет",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "away",
        "tag": "отдыхает",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "☕️ ☕️",
       ""
      ],
      "marks": [
       "полка",
       "коробка у двери"
      ],
      "queues": [],
      "tag": "",
      "en": "Evening. There are two mugs on the shelf and no guests."
     },
     {
      "cap": "Первая уборка. Кружки переехали с полки в коробку у двери, но их ещё не выбросили.",
      "deep": "Коробка в исходниках называется `victim`. Без неё одна сборка мусора обнуляла бы весь запас.",
      "fly": [
       "cell0",
       "cell1",
       "☕️"
      ],
      "lanes": [
       {
        "state": "away",
        "tag": "никого нет",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "gc"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "☕️ ☕️"
      ],
      "marks": [
       "полка",
       "коробка у двери"
      ],
      "queues": [],
      "tag": "",
      "en": "The first cleaning. The mugs have moved from the shelf to a box at the door, but nobody has thrown them away yet.",
      "enDeep": "In the source code this box is called `victim`. Without it a single collection would wipe out the whole stock."
     },
     {
      "cap": "Зашёл гость. Полка пуста, но в коробке есть кружка: он её спас.",
      "deep": "Вернёт через `Put` — и она снова встанет на полку.",
      "tone": "go",
      "fly": [
       "cell1",
       "a",
       "☕️"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "g"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "away",
        "tag": "отдыхает",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       "☕️"
      ],
      "marks": [
       "полка",
       "коробка у двери"
      ],
      "queues": [],
      "tag": "",
      "en": "A guest comes in. The shelf is empty, but there is a mug in the box: the guest has saved it.",
      "enDeep": "After `Put` it will stand on the shelf again."
     },
     {
      "cap": "Вторая уборка: всё, что осталось в коробке, — в мусор.",
      "deep": "Живой прогон: одну сборку мусора кружка переживает, две подряд — никогда.",
      "tone": "stop",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "d"
        ],
        "value": [
         "☕️"
        ],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "gc"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "",
       ""
      ],
      "marks": [
       "полка",
       "коробка у двери"
      ],
      "queues": [],
      "tag": "",
      "en": "The second cleaning: everything left in the box goes to the bin.",
      "enDeep": "A real run: a mug lives through one collection, but never through two in a row."
     },
     {
      "cap": "**Угадай:** а если держать в `Pool` соединения с базой?",
      "ask": true,
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "☕️",
       ""
      ],
      "marks": [
       "полка",
       "коробка у двери"
      ],
      "queues": [],
      "tag": "",
      "en": "**Guess:** what if you keep database connections in a `Pool`?"
     },
     {
      "cap": "Однажды они исчезнут без предупреждения, и никто не вызовет для них `Close`. В пул кладут то, что не жалко: буферы, кодировщики.",
      "deep": "Для соединений есть свой пул с лимитами — внутри `sql.DB`.",
      "tone": "stop",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "☕️",
       ""
      ],
      "marks": [
       "полка",
       "коробка у двери"
      ],
      "queues": [],
      "tag": "",
      "en": "One day they will vanish without a warning, and nobody will call `Close` for them. Put into a pool only what you can afford to lose: buffers, encoders.",
      "enDeep": "Connections have their own pool with limits, inside `sql.DB`."
     }
    ]
   }
  ],
  "hookEn": "**A `Pool` is not a warehouse.** Two collections without use, and the thing is gone. Keep only what is easy to make again.",
  "talk": {
   "q": "Can you keep database connections in a sync.Pool?",
   "en": "No, because a pool may drop its objects at any moment and tells nobody. The garbage collector cleans it. At the first collection the objects move to a last-chance box, where Get can still find them. At the second collection they are gone. A buffer is easy to make again, so it is fine. A connection would disappear without being closed. For connections there is a real pool with limits, the one inside sql.DB. So a sync Pool is only for things that are easy to make again.",
   "keys": [
    "objects may vanish silently",
    "first collection: last-chance box",
    "second collection: gone",
    "buffers yes, connections no",
    "sql.DB has its own pool"
   ]
  }
 },
 "mem-letter": {
  "type": "share",
  "title": "Флажок поднят, а письма нет",
  "about": "Почтальон кладёт письмо в ящик и поднимает флажок. Хозяйка видит флажок и идёт за письмом. Почему она может найти пустой ящик?",
  "hook": "**Барьер — это обещание порядка:** увидел флаг — увидишь и всё, что записали до него.",
  "box": {
   "title": "Общая память",
   "code": "letter, flag",
   "where": "",
   "role": "src",
   "cells": 2,
   "labels": [
    "письмо",
    "флажок"
   ],
   "queues": []
  },
  "variants": [
   {
    "tab": "Обычные переменные",
    "lanes": [
     {
      "title": "📮 Почтальон · ядро 1",
      "list": "буфер ядра",
      "lines": [
       [
        "w1",
        "mail.letter = 1"
       ],
       [
        "w2",
        "mail.flag = 1"
       ]
      ]
     },
     {
      "title": "🏠 Хозяйка · ядро 2",
      "list": "видит",
      "lines": [
       [
        "r1",
        "flag := mail.flag"
       ],
       [
        "r2",
        "letter := mail.letter"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Почтальон сделал обе записи. Но в общую память они попадают не сразу: сначала ложатся в буфер его ядра.",
      "deep": "Буфер записи (store buffer) есть у каждого ядра: так оно не ждёт медленную память.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w1",
         "w2"
        ],
        "value": [],
        "items": [
         [
          "✉️ письмо"
         ],
         [
          "🚩 флажок"
         ]
        ]
       },
       {
        "state": "away",
        "tag": "ждёт почту",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "—",
       "—"
      ],
      "marks": [
       "письмо",
       "флажок"
      ],
      "queues": [],
      "tag": "",
      "en": "The postman has made both writes. But they do not get into shared memory at once: first they go into the buffer of that core.",
      "enDeep": "Every core has a store buffer: this way it does not wait for the slow memory."
     },
     {
      "cap": "**Угадай:** в коде письмо идёт раньше флажка. А в каком порядке их увидит другое ядро?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w1",
         "w2"
        ],
        "value": [],
        "items": [
         [
          "✉️ письмо"
         ],
         [
          "🚩 флажок"
         ]
        ]
       },
       {
        "state": "away",
        "tag": "ждёт почту",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "—",
       "—"
      ],
      "marks": [
       "письмо",
       "флажок"
      ],
      "queues": [],
      "tag": "",
      "en": "**Guess:** in the code the letter comes before the flag. In what order will another core see them?"
     },
     {
      "cap": "В любом! Процессору разрешено выпустить флажок первым: самому почтальону это никак не мешает.",
      "deep": "И хозяйка не обязана смотреть по порядку: ARM может заглянуть в ящик заранее, раньше флажка. x86 держит порядок и записей, и чтений.",
      "fly": [
       "w2",
       "cell1",
       "🚩"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w2"
        ],
        "value": [],
        "items": [
         [
          "✉️ письмо"
         ]
        ]
       },
       {
        "state": "away",
        "tag": "ждёт почту",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "—",
       "🚩"
      ],
      "marks": [
       "письмо",
       "флажок"
      ],
      "queues": [],
      "tag": "",
      "en": "In any order! The processor may let the flag out first: for the postman it makes no difference.",
      "enDeep": "And the owner does not have to look in order either: ARM may look into the mailbox early, before the flag. x86 keeps the order of both writes and reads."
     },
     {
      "cap": "Хозяйка видит флажок, открывает ящик, а там пусто.",
      "deep": "Живые прогоны на M2 Pro, по 3 000 000 попыток: от нескольких обманов до 114 тысяч, смотря как данные лежат в памяти. По правилам x86 — ни одного.",
      "tone": "stop",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w2"
        ],
        "value": [],
        "items": [
         [
          "✉️ письмо"
         ]
        ]
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "r1",
         "r2"
        ],
        "value": [],
        "items": [
         [
          "🚩"
         ],
         [
          "письма нет"
         ]
        ]
       }
      ],
      "cells": [
       "—",
       "🚩"
      ],
      "marks": [
       "письмо",
       "флажок"
      ],
      "queues": [],
      "tag": "",
      "en": "The owner sees the flag, opens the mailbox, and it is empty.",
      "enDeep": "Real runs on an M2 Pro, 3,000,000 attempts each: from a few failures to 114 thousand, depending on how the data lie in memory. Under x86 rules, none."
     },
     {
      "cap": "Письмо дошло, но поздно: хозяйка уже ушла.",
      "deep": "Переставить операции может и компилятор, поэтому такая гонка ломается и на Intel. На ARM-сервере — просто чаще.",
      "fly": [
       "w1",
       "cell0",
       "✉️"
      ],
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": [
         [
          "🚩"
         ],
         [
          "письма нет"
         ]
        ]
       }
      ],
      "cells": [
       "✉️",
       "🚩"
      ],
      "marks": [
       "письмо",
       "флажок"
      ],
      "queues": [],
      "tag": "",
      "en": "The letter has arrived, but too late: the owner is gone.",
      "enDeep": "The compiler may change the order too, so such a race breaks on Intel as well. On an ARM server it just happens more often."
     }
    ]
   },
   {
    "tab": "atomic",
    "lanes": [
     {
      "title": "📮 Почтальон · ядро 1",
      "list": "буфер ядра",
      "lines": [
       [
        "w1",
        "mail.letter = 1"
       ],
       [
        "w2",
        "mail.flag.Store(1)"
       ]
      ]
     },
     {
      "title": "🏠 Хозяйка · ядро 2",
      "list": "видит",
      "lines": [
       [
        "r1",
        "flag := mail.flag.Load()"
       ],
       [
        "r2",
        "letter := mail.letter"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Теперь флажок — `atomic.Int32`, и поднимают его через `Store`. Он обязан ждать всё, что записали до него.",
      "deep": "На arm64 это инструкция `STLR` (store-release): она выходит в память только после всех прежних записей.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w1",
         "w2"
        ],
        "value": [],
        "items": [
         [
          "✉️ письмо"
         ],
         [
          "🚩 флажок"
         ]
        ]
       },
       {
        "state": "away",
        "tag": "ждёт почту",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "—",
       "—"
      ],
      "marks": [
       "письмо",
       "флажок"
      ],
      "queues": [],
      "tag": "",
      "en": "Now the flag is an `atomic.Int32`, and it is raised with `Store`. It has to wait for everything written before it.",
      "enDeep": "On arm64 this is the `STLR` instruction (store-release): it reaches memory only after all the earlier writes."
     },
     {
      "cap": "Письмо выходит первым, флажок — за ним. Обогнать его нельзя: это и есть **барьер памяти**.",
      "fly": [
       "w1",
       "cell0",
       "✉️"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "w2"
        ],
        "value": [],
        "items": [
         [
          "🚩 флажок"
         ]
        ]
       },
       {
        "state": "away",
        "tag": "ждёт почту",
        "hot": [],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "✉️",
       "—"
      ],
      "marks": [
       "письмо",
       "флажок"
      ],
      "queues": [],
      "tag": "",
      "en": "The letter goes out first, the flag follows. It cannot overtake the letter: this is a **memory barrier**."
     },
     {
      "cap": "Хозяйка читает флажок через `Load` и в ящик теперь смотрит строго после него. Увидела флажок — письмо на месте.",
      "deep": "`Load` — это `LDAR` (load-acquire): чтения после него не начнутся раньше. Нужны обе половины: с одним `Store` или с одним `Load` обман остаётся, с обоими — 0.",
      "tone": "go",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "r1",
         "r2"
        ],
        "value": [],
        "items": [
         [
          "🚩"
         ],
         [
          "✉️"
         ]
        ]
       }
      ],
      "cells": [
       "✉️",
       "🚩"
      ],
      "marks": [
       "письмо",
       "флажок"
      ],
      "queues": [],
      "tag": "",
      "en": "The owner reads the flag with `Load` and now looks into the mailbox strictly after it. If they see the flag, the letter is there.",
      "enDeep": "`Load` is `LDAR` (load-acquire): the reads after it cannot start earlier. Both halves are needed: with only `Store` or only `Load` the failures stay, with both there are 0."
     },
     {
      "cap": "Руками барьеры в Go не ставят. Они уже внутри `Lock` и `Unlock`, каналов, `WaitGroup`, `Once` и `sync/atomic`.",
      "deep": "И не путай с барьером записи сборщика мусора: тот следит за указателями, а не за порядком.",
      "lanes": [
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": []
       },
       {
        "state": "done",
        "tag": "✓ готово",
        "hot": [],
        "value": [],
        "items": [
         [
          "🚩"
         ],
         [
          "✉️"
         ]
        ]
       }
      ],
      "cells": [
       "✉️",
       "🚩"
      ],
      "marks": [
       "письмо",
       "флажок"
      ],
      "queues": [],
      "tag": "",
      "en": "In Go you do not place barriers by hand. They are already inside `Lock` and `Unlock`, channels, `WaitGroup`, `Once` and `sync/atomic`.",
      "enDeep": "And do not mix it up with the write barrier of the garbage collector: that one watches pointers, not order."
     }
    ]
   }
  ],
  "hookEn": "**A barrier is a promise of order:** if you see the flag, you see everything written before it.",
  "talk": {
   "q": "What is a memory barrier, and where is it in Go code?",
   "en": "A memory barrier keeps reads and writes from moving across it. Say one goroutine writes data and then sets a flag. A core puts its writes into a buffer first, and on ARM the flag may leave this buffer before the data. The reader may also read the data before the flag. Either way it sees the flag, but not the data. On my M2 laptop it really happened, up to a hundred thousand times in three million attempts. With an atomic flag on both sides it never did. In Go I do not write barriers by hand: they are inside locks, channels, WaitGroup, Once and atomics. If I see the flag, I also see everything written before it.",
   "keys": [
    "stops reordering",
    "a store buffer in every core",
    "the reader may run ahead too",
    "atomic on both sides",
    "inside locks, channels, atomics"
   ]
  }
 },
 "mem-both": {
  "type": "share",
  "title": "Узкий мост: оба посмотрели, и оба поехали",
  "about": "Мост на одну машину. Правило простое: помигай фарами, посмотри на другую сторону, никто не мигает — едь. Кажется, вдвоём на мост не попасть.",
  "hook": "**Порядок в коде — ещё не порядок в памяти.** Общий порядок для всех ядер дают только синхронизация и `atomic`.",
  "box": {
   "title": "Общая память",
   "code": "left, right",
   "where": "",
   "role": "src",
   "cells": 2,
   "labels": [
    "слева мигают",
    "справа мигают"
   ],
   "queues": []
  },
  "variants": [
   {
    "tab": "Обычные переменные",
    "lanes": [
     {
      "title": "🚗 Слева · ядро 1",
      "list": "буфер ядра",
      "lines": [
       [
        "a1",
        "bridge.left = 1"
       ],
       [
        "a2",
        "return bridge.right"
       ]
      ]
     },
     {
      "title": "🚙 Справа · ядро 2",
      "list": "буфер ядра",
      "lines": [
       [
        "b1",
        "bridge.right = 1"
       ],
       [
        "b2",
        "return bridge.left"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "Обе машины помигали одновременно. Но записи пока лежат в буферах своих ядер, в общей памяти два нуля.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "a1"
        ],
        "value": [],
        "items": [
         [
          "left = 1"
         ]
        ]
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "b1"
        ],
        "value": [],
        "items": [
         [
          "right = 1"
         ]
        ]
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "слева мигают",
       "справа мигают"
      ],
      "queues": [],
      "tag": "",
      "en": "Both cars flashed at the same time. But the writes are still in the buffers of their cores, and shared memory holds two zeros."
     },
     {
      "cap": "**Угадай:** теперь каждая смотрит на другую сторону. Что они увидят?",
      "ask": true,
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "a2"
        ],
        "value": [],
        "items": [
         [
          "left = 1"
         ]
        ]
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "b2"
        ],
        "value": [],
        "items": [
         [
          "right = 1"
         ]
        ]
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "слева мигают",
       "справа мигают"
      ],
      "queues": [],
      "tag": "",
      "en": "**Guess:** now each of them looks at the other side. What will they see?"
     },
     {
      "cap": "Обе видят 0 и обе едут. Хотя в коде каждая **сначала** помигала, а потом посмотрела.",
      "deep": "Чтение не ждёт, пока запись выйдет из буфера. Так бывает даже по правилам x86: до 9 тысяч раз на 3 000 000. По правилам ARM — иногда в половине попыток.",
      "tone": "stop",
      "lanes": [
       {
        "state": "fail",
        "tag": "💥 едет",
        "hot": [
         "a2"
        ],
        "value": [],
        "items": [
         [
          "left = 1"
         ]
        ]
       },
       {
        "state": "fail",
        "tag": "💥 едет",
        "hot": [
         "b2"
        ],
        "value": [],
        "items": [
         [
          "right = 1"
         ]
        ]
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "слева мигают",
       "справа мигают"
      ],
      "queues": [],
      "tag": "",
      "en": "Both see 0, and both go. Although in the code each of them **first** flashed and then looked.",
      "enDeep": "The read does not wait for the write to leave the buffer. It happens even under x86 rules: up to 9 thousand times out of 3,000,000. Under ARM rules, sometimes in half of the attempts."
     }
    ]
   },
   {
    "tab": "atomic",
    "lanes": [
     {
      "title": "🚗 Слева · ядро 1",
      "list": "буфер ядра",
      "lines": [
       [
        "a1",
        "bridge.left.Store(1)"
       ],
       [
        "a2",
        "return bridge.right.Load()"
       ]
      ]
     },
     {
      "title": "🚙 Справа · ядро 2",
      "list": "буфер ядра",
      "lines": [
       [
        "b1",
        "bridge.right.Store(1)"
       ],
       [
        "b2",
        "return bridge.left.Load()"
       ]
      ]
     }
    ],
    "steps": [
     {
      "cap": "То же правило, но мигают через `Store`, а смотрят через `Load`.",
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "a1"
        ],
        "value": [],
        "items": [
         [
          "left = 1"
         ]
        ]
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "b1"
        ],
        "value": [],
        "items": [
         [
          "right = 1"
         ]
        ]
       }
      ],
      "cells": [
       "0",
       "0"
      ],
      "marks": [
       "слева мигают",
       "справа мигают"
      ],
      "queues": [],
      "tag": "",
      "en": "The same rule, but they flash with `Store` and look with `Load`."
     },
     {
      "cap": "Посмотреть раньше, чем твой сигнал вышел из буфера, теперь нельзя.",
      "deep": "На x86 `Store` — это `XCHGL`: он опустошает буфер. На arm64 пару `STLR` и `LDAR` процессор не переставляет.",
      "fly": [
       "a1",
       "cell0",
       "1"
      ],
      "lanes": [
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "a1"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "run",
        "tag": "▶ работает",
        "hot": [
         "b1"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1",
       "1"
      ],
      "marks": [
       "слева мигают",
       "справа мигают"
      ],
      "queues": [],
      "tag": "",
      "en": "Now you cannot look before your own signal has left the buffer.",
      "enDeep": "On x86 `Store` is `XCHGL`: it empties the buffer. On arm64 the processor does not reorder the pair `STLR` and `LDAR`."
     },
     {
      "cap": "Хотя бы одна увидит чужой сигнал и остановится. Случаев «обе поехали» — 0.",
      "deep": "Для этого мало пары release и acquire из прошлой схемы: нужен один общий порядок для всех. Go его обещает, как `volatile` в Java.",
      "tone": "go",
      "lanes": [
       {
        "state": "wait",
        "tag": "✋ стоит",
        "hot": [
         "a2"
        ],
        "value": [],
        "items": []
       },
       {
        "state": "wait",
        "tag": "✋ стоит",
        "hot": [
         "b2"
        ],
        "value": [],
        "items": []
       }
      ],
      "cells": [
       "1",
       "1"
      ],
      "marks": [
       "слева мигают",
       "справа мигают"
      ],
      "queues": [],
      "tag": "",
      "en": "At least one of them will see the other signal and stop. Cases of “both went”: 0.",
      "enDeep": "The release and acquire pair from the last diagram is not enough for this: everybody needs one common order. Go promises it, like `volatile` in Java."
     }
    ]
   }
  ],
  "hookEn": "**The order in the code is not the order in memory.** Only synchronization and `atomic` give one order for all cores.",
  "talk": {
   "q": "Can two goroutines both miss each other’s write?",
   "en": "Yes, if they use plain variables. Imagine a narrow bridge: each driver flashes the lights and then looks at the other side. In code, each goroutine writes its own flag and then reads the flag of the other. It seems that one of them must see the other. But a write waits in the store buffer of its core, and the read does not wait for it, so both can read zero and both go. It happens even under x86 rules, which keep the order of writes. Go atomics prevent it, because they are sequentially consistent: all atomic operations behave as if they ran in one common order. Release and acquire alone would not be enough here.",
   "keys": [
    "write mine, read yours",
    "writes wait in the store buffer",
    "both read zero, even on x86",
    "Go atomics: one common order",
    "acquire-release is not enough"
   ]
  }
 },
 "select-lab": {
  "type": "lab",
  "model": "select",
  "title": "Попробуй сам: два окна",
  "about": "Ставь заказы, запускай `select` и смотри, какая ветка сработает. Потом выключи бар: `bar = nil`.",
  "hook": "**Перемешать ветки, взять первую готовую, а если готовых нет — уснуть во всех очередях.** Ветка с `nil` не готова никогда.",
  "hello": "Поставь оба заказа и нажми `select` несколько раз. А потом нажми его при пустых окнах.",
  "box": {
   "title": "Два окна",
   "code": "make(chan string, 1)",
   "where": "два канала",
   "role": "src",
   "cells": 2,
   "labels": [
    "kitchen",
    "bar"
   ],
   "queues": [
    "recvq",
    "recvq"
   ]
  },
  "ops": [
   "🍜 кухня",
   "🍵 бар",
   "select",
   "× 1000",
   "bar = nil"
  ],
  "left": [
   "Спит официант",
   "select",
   [
    [
     "select-random",
     "готовы обе → случайная"
    ],
    [
     "select-one",
     "готова одна → она"
    ],
    [
     "select-park",
     "ни одной → спать в обеих очередях"
    ],
    [
     "select-nil",
     "ветка с `nil` → её как будто нет"
    ]
   ]
  ],
  "right": [
   "Тысяча запусков",
   "готова ветка, если",
   [
    [
     "put-kitchen",
     "в `kitchen` лежит заказ"
    ],
    [
     "put-bar",
     "в `bar` лежит заказ"
    ],
    [
     "bar-off",
     "`nil` — не готова никогда"
    ]
   ]
  ],
  "goals": [
   {
    "text": "Сделай готовыми обе ветки и запусти `select`",
    "events": [
     "select-random"
    ]
   },
   {
    "text": "Усыпи официанта сразу в двух очередях",
    "events": [
     "select-park"
    ]
   },
   {
    "text": "Разбуди его",
    "events": [
     "select-woken"
    ]
   },
   {
    "text": "Запусти тысячу раз, потом выключи бар и усыпи официанта",
    "events": [
     "select-thousand",
     "bar-off",
     "select-nil"
    ]
   }
  ]
 },
 "rw-lab": {
  "type": "lab",
  "model": "rwmutex",
  "title": "Попробуй сам: пусти писателя",
  "about": "Приводи читателей и писателей. Числа `readerCount` и `readerWait` — такие же, как у настоящего `RWMutex`.",
  "hook": "**Минус в `readerCount` значит «писатель здесь».** Кто был внутри, досмотрит; кто пришёл позже, подождёт.",
  "hello": "Впусти двух читателей, потом приведи писателя и ещё одного читателя. Угадай заранее, кто уснёт.",
  "box": {
   "title": "RWMutex rw",
   "code": "sync.RWMutex",
   "where": "24 байта",
   "role": "filter",
   "cells": 2,
   "labels": [
    "readerCount",
    "readerWait"
   ],
   "queues": [
    "readerSem",
    "writerSem"
   ]
  },
  "ops": [
   "RLock",
   "RUnlock",
   "Lock",
   "Unlock"
  ],
  "left": [
   "Внутри",
   "rw.RLock()",
   [
    [
     "rlock-in",
     "`Add(1)` > 0 → вошёл"
    ],
    [
     "rlock-park",
     "`Add(1)` < 0 → спать в `readerSem`"
    ],
    [
     "runlock-wake",
     "вышел последний → будит писателя"
    ]
   ]
  ],
  "right": [
   "Спят",
   "rw.Lock()",
   [
    [
     "lock-in",
     "никого нет → вошёл"
    ],
    [
     "lock-park",
     "читают → ждать только их"
    ],
    [
     "unlock-readers",
     "`Unlock` → впустить всех сразу"
    ]
   ]
  ],
  "goals": [
   {
    "text": "Усыпи писателя",
    "events": [
     "lock-park"
    ]
   },
   {
    "text": "Усыпи читателя, хотя внутри только читатели",
    "events": [
     "rlock-park"
    ]
   },
   {
    "text": "Разбуди писателя",
    "events": [
     "runlock-wake"
    ]
   },
   {
    "text": "Впусти нескольких читателей одним `Unlock`",
    "events": [
     "unlock-readers"
    ]
   }
  ]
 },
 "cond-lab": {
  "type": "lab",
  "model": "cond",
  "title": "Попробуй сам: диван и звонок",
  "about": "Приводи гостей, освобождай столики и звони. Кто проснётся, а кто уснёт снова?",
  "hook": "**`Cond` ничего не помнит.** Звонок в пустой зал пропадает, а про свободный столик надо позвонить самому.",
  "hello": "Приведи двух гостей: столиков пока нет. Потом освободи один и попробуй не звонить.",
  "box": {
   "title": "Кафе",
   "code": "bell = sync.NewCond(&book)",
   "where": "",
   "role": "filter",
   "cells": 2,
   "labels": [
    "книга",
    "свободно"
   ],
   "queues": [
    "диван"
   ]
  },
  "ops": [
   "Гость",
   "Столик +1",
   "Signal",
   "Broadcast"
  ],
  "left": [
   "За столиками",
   "гость пришёл",
   [
    [
     "guest-seat",
     "столик есть → сел"
    ],
    [
     "guest-sleep",
     "нет → `Wait`: отдал книгу, уснул"
    ]
   ]
  ],
  "right": [
   "На диване",
   "звонок",
   [
    [
     "signal",
     "`Signal` → проснулся один"
    ],
    [
     "broadcast",
     "`Broadcast` → проснулись все"
    ],
    [
     "ring-lost",
     "диван пуст → звонок пропал"
    ]
   ]
  ],
  "goals": [
   {
    "text": "Забудь позвонить: столик свободен, а гость спит",
    "events": [
     "table-forgot"
    ]
   },
   {
    "text": "Разбуди гостя, которому не хватит столика",
    "events": [
     "signal-again"
    ]
   },
   {
    "text": "Разбуди всех ради одного столика",
    "events": [
     "broadcast-some"
    ]
   },
   {
    "text": "Позвони в пустой зал",
    "events": [
     "ring-lost"
    ]
   }
  ]
 },
 "mem-lab": {
  "type": "lab",
  "model": "memory",
  "title": "Попробуй сам: ты — процессор",
  "about": "Почтальон уже сделал обе записи, и они лежат в буфере. Ты решаешь, какая выйдет в память первой и когда посмотрит хозяйка.",
  "hook": "**Без барьера порядок выбирает процессор.** С `atomic` флажок не выйдет раньше письма.",
  "hello": "Выпусти флажок раньше письма и дай хозяйке посмотреть. Потом включи `atomic` и попробуй обмануть её ещё раз.",
  "box": {
   "title": "Общая память",
   "code": "letter, flag",
   "where": "",
   "role": "src",
   "cells": 2,
   "labels": [
    "письмо",
    "флажок"
   ],
   "queues": []
  },
  "ops": [
   "✉️ выпустить",
   "🚩 выпустить",
   "Посмотреть",
   "atomic: выкл"
  ],
  "left": [
   "Буфер ядра 1",
   "letter = 1; flag = 1",
   [
    [
     "out-letter",
     "письмо вышло в память"
    ],
    [
     "out-flag",
     "флажок вышел в память"
    ],
    [
     "flag-held",
     "`atomic` → флажок ждёт письмо"
    ]
   ]
  ],
  "right": [
   "Хозяйка видит",
   "if flag { read(letter) }",
   [
    [
     "look-early",
     "флажка нет → ждёт дальше"
    ],
    [
     "look-fooled",
     "флажок без письма → обман"
    ],
    [
     "look-ok",
     "флажок и письмо → всё честно"
    ]
   ]
  ],
  "goals": [
   {
    "text": "Обмани хозяйку: флажок есть, письма нет",
    "events": [
     "look-fooled"
    ]
   },
   {
    "text": "Доставь письмо честно",
    "events": [
     "look-ok"
    ]
   },
   {
    "text": "Включи `atomic` и попробуй выпустить флажок первым",
    "events": [
     "flag-held"
    ]
   }
  ]
 },
 "pool-lab": {
  "type": "lab",
  "model": "pool",
  "title": "Попробуй сам: полки и уборка",
  "about": "Два процессора, у каждого своя полка. Бери кружки, возвращай, зови уборщика и смотри, откуда придёт следующая.",
  "hook": "**Своя полка → чужая → коробка у двери → `New`.** Чем дальше по списку, тем дороже.",
  "hello": "Возьми две кружки на P0, верни обе, а потом возьми одну на P1. Угадай заранее, откуда она придёт.",
  "box": {
   "title": "Полки mugs",
   "code": "sync.Pool",
   "where": "private и shared",
   "role": "filter",
   "cells": 4,
   "labels": [
    "P0\nсвоя",
    "P0\nобщая",
    "P1\nсвоя",
    "P1\nобщая"
   ],
   "queues": [
    "коробка",
    "сделано"
   ]
  },
  "ops": [
   "Get P0",
   "Put P0",
   "Get P1",
   "Put P1",
   "🧹 уборка"
  ],
  "left": [
   "Кружки в руках",
   "mugs.Get()",
   [
    [
     "get-own",
     "на своей полке → сразу"
    ],
    [
     "get-steal",
     "на чужой общей → оттуда"
    ],
    [
     "get-victim",
     "в коробке → спас"
    ],
    [
     "get-new",
     "нигде → `New`"
    ]
   ]
  ],
  "right": [
   "Последняя кружка",
   "mugs.Put(c)",
   [
    [
     "put-private",
     "своё место свободно → туда"
    ],
    [
     "put-shared",
     "занято → на общую полку"
    ],
    [
     "gc-moved",
     "уборка → в коробку"
    ],
    [
     "gc-lost",
     "вторая уборка → в мусор"
    ]
   ]
  ],
  "goals": [
   {
    "text": "Возьми кружку со своей полки",
    "events": [
     "get-own"
    ]
   },
   {
    "text": "Возьми кружку с чужой полки",
    "events": [
     "get-steal"
    ]
   },
   {
    "text": "Спаси кружку из коробки после уборки",
    "events": [
     "get-victim"
    ]
   },
   {
    "text": "Потеряй кружку: две уборки подряд",
    "events": [
     "gc-lost"
    ]
   }
  ]
 },
 "ctx-lab": {
  "type": "lab",
  "model": "context",
  "title": "Попробуй сам: дерево отмены",
  "about": "Один запрос и всё, что он запустил. Нажми на любой узел, чтобы отменить его, или двигай время.",
  "hook": "**Отмена идёт вниз по дереву и никогда вверх.** Ребёнок не живёт дольше родителя, если связь не обрезал `WithoutCancel`.",
  "hello": "Нажми на `db`: что ещё остановится? А что останется жить?",
  "nodes": [
   {
    "id": "request",
    "parent": null,
    "code": "WithTimeout(top, 2s)",
    "after": 2000
   },
   {
    "id": "db",
    "parent": "request",
    "code": "WithTimeout(request, 1s)",
    "after": 1000
   },
   {
    "id": "query",
    "parent": "db",
    "code": "WithCancel(db)"
   },
   {
    "id": "cache",
    "parent": "request",
    "code": "WithCancel(request)"
   },
   {
    "id": "mail",
    "parent": "request",
    "code": "WithoutCancel(request)",
    "detached": true
   },
   {
    "id": "send",
    "parent": "mail",
    "code": "WithTimeout(mail, 3s)",
    "after": 3000
   }
  ],
  "goals": [
   {
    "text": "Отмени `db` так, чтобы `request` остался жив",
    "events": [
     "cancel-db"
    ]
   },
   {
    "text": "Дождись, чтобы сработал таймаут",
    "events": [
     "timeout"
    ]
   },
   {
    "text": "Останови почти всё одним нажатием",
    "events": [
     "cancel-request"
    ]
   },
   {
    "text": "Найди того, кто переживёт отмену запроса",
    "events": [
     "mail-lives"
    ]
   }
  ]
 }
};
