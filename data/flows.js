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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
    }
   ]
  ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
    }
   ]
  ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
    }
   ]
  ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
    }
   ]
  ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
    }
   ]
  ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
    }
   ]
  ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
    }
   ]
  ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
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
     ]
    }
   ]
  ]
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
        "cap": "Выписка по карте. Складываем траты на кофе и останавливаемся, как только набралось 8 €. `range` запускает цепочку."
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
        "cap": "Источник вызывает `yield`: 🛒 42 € падает в Filter."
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
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: ☕️ 4 € падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map оставляет от покупки только сумму. Тело цикла прибавляет 4 €, всего 4 €."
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
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 🚕 12 € падает в Filter."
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
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: ☕️ 5 € падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map оставляет от покупки только сумму. Тело цикла прибавляет 5 €, всего 9 €."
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
        "ask": true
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
        "cap": "`break`: `yield` возвращает `false`, и Map сразу выходит."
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
        "cap": "Filter тоже получил `false` и вышел."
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
        "cap": "`false` дошёл до источника, и он закончил обход."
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
        "cap": "Итог: на кофе ушло 9 €. 📚 книгу никто не прочитал: лишней работы нет, это и есть «ленивая» цепочка."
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
        "cap": "Выписка по карте. Складываем траты на кофе и останавливаемся, как только набралось 8 €. `range` запускает цепочку."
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
        "cap": "Источник вызывает `yield`: 🛒 42 € падает в Filter."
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
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: ☕️ 4 € падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map оставляет от покупки только сумму. Тело цикла прибавляет 4 €, всего 4 €."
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
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 🚕 12 € падает в Filter."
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
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: ☕️ 5 € падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map оставляет от покупки только сумму. Тело цикла прибавляет 5 €, всего 9 €."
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
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 📚 20 € падает в Filter."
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
        "cap": "Не подходит: не кофе. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Покупки кончились, выписка вышла сама. На кофе ушло 9 €."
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
        "cap": "Большой файл лога. Нужны первые две ошибки, весь файл читать незачем. `range` запускает цепочку."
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
        "cap": "Источник вызывает `yield`: 💤 INFO падает в Filter."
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
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 🔥 ERROR падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map достаёт из строки текст ошибки. Тело цикла печатает «db down», это ошибка № 1."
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
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 💤 INFO падает в Filter."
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
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 🔥 ERROR падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map достаёт из строки текст ошибки. Тело цикла печатает «disk full», это ошибка № 2."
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
        "ask": true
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
        "cap": "`break`: `yield` возвращает `false`, и Map сразу выходит."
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
        "cap": "Filter тоже получил `false` и вышел."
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
        "cap": "`false` дошёл до источника, и он закончил обход."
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
        "cap": "Ни одной. `false` дошёл до источника, и остаток лога 📄 никто не разбирал."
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
        "cap": "Большой файл лога. Нужны первые две ошибки, весь файл читать незачем. `range` запускает цепочку."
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
        "cap": "Источник вызывает `yield`: 💤 INFO падает в Filter."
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
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 🔥 ERROR падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map достаёт из строки текст ошибки. Тело цикла печатает «db down», это ошибка № 1."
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
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 💤 INFO падает в Filter."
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
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 🔥 ERROR падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map достаёт из строки текст ошибки. Тело цикла печатает «disk full», это ошибка № 2."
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
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: 📄 INFO падает в Filter."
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
        "cap": "Не подходит: не ошибка. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Лог прочитан до конца, ошибок 2."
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
        "cap": "Источник бесконечный: номера 1, 2, 3… Нужно предложить гостю два свободных столика. `range` запускает цепочку."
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
        "cap": "Источник вызывает `yield`: № 1 падает в Filter."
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
        "cap": "Не подходит: занят. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: № 2 падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map делает из номера название. Тело цикла предлагает «стол 2»: 1 из 2."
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
        "cap": "Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: № 3 падает в Filter."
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
        "cap": "Не подходит: занят. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»."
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
        "cap": "Источник вызывает `yield`: № 4 падает в Filter."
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
        "cap": "Подходит. Filter вызывает свой `yield` и пропускает значение дальше."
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
        "cap": "Map делает из номера название. Тело цикла предлагает «стол 4»: 2 из 2."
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
        "ask": true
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
        "cap": "`break`: `yield` возвращает `false`, и Map сразу выходит."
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
        "cap": "Filter тоже получил `false` и вышел."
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
        "cap": "`false` дошёл до источника, и он закончил обход."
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
        "cap": "Остановил `break`: `false` поднялся до `count`, и тот вышел. Бесконечный источник в цепочке безопасен, пока кто-то внизу говорит «хватит»."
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
  ]
 }
};
