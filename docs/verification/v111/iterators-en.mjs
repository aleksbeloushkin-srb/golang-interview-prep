// v111: the English side of the nine iterator diagrams (docs/verification/v109/flows.mjs). Their Russian captions are
// partly built from templates, so the translation is a dictionary: an exact caption or a pattern with $1, $2 in the answer.
// A caption without a pair stops the build. TALK — the line to remember, the interview question, the answer and its anchors.
const NO = { 'не кофе': 'it is not coffee', 'не ошибка': 'it is not an error', 'занят': 'it is taken' };

const CAPTIONS = [
  // the walk itself
  ['Итератор — просто функция. Пока её не вызвали, она ничего не делает.', 'An iterator is just a function. Until somebody calls it, it does nothing.'],
  ['`range` вызывает итератор и отдаёт ему тело цикла: оно в голубой рамке. Внутри итератора оно называется `yield`.', '`range` calls the iterator and gives it the loop body: the part in the blue frame. Inside the iterator it is called `yield`.'],
  ['`range` снова вызывает ту же функцию.', '`range` calls the same function again.'],
  [/^Обход ведёт сам итератор\. Он взял (.+)\.$/, 'The iterator is in charge of the walk. It takes $1.'],
  [/^Обход ведёт сам итератор\. Он отрезал от `s` (.+)\.$/, 'The iterator is in charge of the walk. It cuts $1 off `s`.'],
  [/^Итератор продолжает\. Он взял (.+)\.$/, 'The iterator goes on. It takes $1.'],
  [/^Итератор продолжает\. Он отрезал от `s` (.+)\.$/, 'The iterator goes on. It cuts $1 off `s`.'],
  ['`yield` — обычный вызов функции. Управление прыгает в тело цикла.', '`yield` is a plain function call. Control jumps into the loop body.'],
  ['Снова `yield`, снова прыжок в тело цикла.', '`yield` again, and one more jump into the loop body.'],
  ['Снова `yield`, снова прыжок в тело цикла. Условие сработает.', '`yield` again, and one more jump into the loop body. This time the condition is true.'],
  ['`break`: тело вышло раньше, и `yield` вернул `false`: «хватит».', '`break`: the body left early, and `yield` returned `false`: “enough”.'],
  ['Итератор обязан сразу выйти. Вызовет `yield` ещё раз — `range` ответит паникой.', 'The iterator must return at once. If it calls `yield` one more time, `range` answers with a panic.'],
  ['Тело печатает значение. Итератор в это время стоит на строке с `yield` и ждёт.', 'The body prints the value. Meanwhile the iterator stands on the line with `yield` and waits.'],
  ['Тело дошло до конца, и `yield` вернул `true`: «давай следующее».', 'The body ran to its end, and `yield` returned `true`: “next one, please”.'],
  ['Напечатали. Тело дошло до конца, и `yield` вернул `true`: «давай следующее».', 'Printed. The body ran to its end, and `yield` returned `true`: “next one, please”.'],
  ['Значения кончились: функция дошла до конца и вышла сама.', 'There are no more values: the function reached its end and returned by itself.'],
  ['Напечатано только food. До 🚕 taxi итератор не дошёл.', 'Only food is printed. The iterator never got to the 🚕 taxi.'],
  ['**Угадай:** список тот же, условие то же. Что напечатает цикл теперь?', '**Guess:** the list is the same, and so is the condition. What will the loop print now?'],
  ['Напечатано `2 taxi`, а 🛒 food остался непрочитанным: шли с конца.', 'It printed `2 taxi`, and the 🛒 food was never read: we walked from the end.'],
  ['**Угадай:** в каком порядке напечатаются валюты?', '**Guess:** in what order will the currencies be printed?'],
  ['Напечатаны все три, но порядок никто не обещал. Нажми «Другой запуск» и сравни.', 'All three are printed, but nobody promised the order. Press “Другой запуск” (another run) and compare.'],
  ['**Угадай:** чисел бесконечно много. Зависнет ли программа?', '**Guess:** there are infinitely many numbers. Will the program hang?'],
  ['Не зависла: напечатаны 1 и 2. Числа 4, 5 и дальше даже не появились.', 'It did not hang: it printed 1 and 2. The numbers 4, 5 and so on never even appeared.'],
  ['Первый проход: читаем строки, пока не встретим coffee.', 'The first pass: we read lines until we meet coffee.'],
  ['Первый проход закончен: напечатан food. В `s` осталась только строка taxi.', 'The first pass is over: food is printed. Only the taxi line is left in `s`.'],
  ['**Угадай:** запускаем тот же цикл `for l := range lines` ещё раз. Начнёт ли он сначала?', '**Guess:** we run the same loop `for l := range lines` once more. Will it start from the beginning?'],
  ['Второй проход напечатал только taxi. Третий не напечатает ничего: `s` пуст.', 'The second pass printed only taxi. A third one would print nothing: `s` is empty.'],
  // defer
  ['**Угадай:** в каком порядке сработают три `defer`, когда цикл дойдёт до `return true`?', '**Guess:** in what order will the three `defer`s run when the loop gets to `return true`?'],
  ['Первый `defer` отложен: он ждёт выхода из hasCoffee.', 'The first `defer` is put off: it waits until hasCoffee returns.'],
  ['`range` вызывает items. Первым делом итератор откладывает свой `defer`.', '`range` calls items. The first thing the iterator does is put off its own `defer`.'],
  ['Тело откладывает «body food». Сработает он не в конце итерации, а при выходе из hasCoffee.', 'The body puts off “body food”. It will run not at the end of the iteration but when hasCoffee returns.'],
  ['Это не кофе. Тело дошло до конца, `yield` вернул `true`, а «body food» так и ждёт.', 'This is not coffee. The body ran to its end, `yield` returned `true`, and “body food” is still waiting.'],
  ['Вторая покупка — второй отложенный вызов из тела.', 'The second purchase means a second deferred call from the body.'],
  ['`return true` в теле: `yield` возвращает `false`. hasCoffee ещё не вышла, она ждёт итератор.', '`return true` in the body: `yield` returns `false`. hasCoffee has not returned yet, it waits for the iterator.'],
  ['Итератор выходит первым, и срабатывает его `defer`.', 'The iterator returns first, and its `defer` runs.'],
  ['Теперь выходит hasCoffee. Отложенное срабатывает с конца: сначала «body coffee»…', 'Now hasCoffee returns. Deferred calls run from the last one: first “body coffee”…'],
  ['…потом «body food»…', '…then “body food”…'],
  ['…и последним «func done»: его отложили раньше всех.', '…and “func done” comes last: it was put off before all the others.'],
  ['hasCoffee вернула `true`. Файл итератора закрылся раньше, чем сработал любой `defer` функции.', 'hasCoffee returned `true`. The file of the iterator was closed before any `defer` of the function ran.'],
  // an iterator that ignores yield
  ['Пока в цикле не случился `break`, такой итератор работает как обычный.', 'Until there is a `break` in the loop, such an iterator works like any other.'],
  ['`range` отдаёт итератору тело цикла.', '`range` gives the loop body to the iterator.'],
  ['Первая покупка: не кофе, напечатали.', 'The first purchase: not coffee, so it is printed.'],
  ['`yield` вернул `true`. Никто не посмотрел, но пока всё сходится.', '`yield` returned `true`. Nobody looked, but so far everything is fine.'],
  ['Вторая покупка — кофе. Сейчас сработает `break`.', 'The second purchase is coffee. Now `break` will run.'],
  ['`yield` вернул `false`: «хватит». Но результат никто не проверил.', '`yield` returned `false`: “enough”. But nobody checked the result.'],
  ['**Угадай:** итератор как ни в чём не бывало берёт 🚕 taxi и снова вызывает `yield`. Что случится?', '**Guess:** as if nothing had happened, the iterator takes the 🚕 taxi and calls `yield` again. What will happen?'],
  ['Цикл уже закончен, его тело вызывать нельзя. `range` следит за этим.', 'The loop is over, so its body must not be called. `range` watches over that.'],
  ['💥 `panic: runtime error: range function continued iteration after function for loop body returned false`', '💥 `panic: runtime error: range function continued iteration after function for loop body returned false`'],
  // iter.Pull
  ['`iter.Pull` вернул две функции: `next` и `stop`. Сам итератор ещё не начал работать.', '`iter.Pull` returned two functions: `next` and `stop`. The iterator itself has not started yet.'],
  ['Сразу откладываем `stop()`: он нужен, если не дочитаем до конца.', 'We defer `stop()` right away: it is needed if we do not read to the end.'],
  ['`next()` будит итератор, и тот работает до первого `yield`.', '`next()` wakes the iterator, and it runs to its first `yield`.'],
  ['Значение пришло к тебе, а итератор замер на строке с `yield`. Можно заниматься своим делом сколько угодно.', 'The value came to you, and the iterator stopped on the line with `yield`. You can do your own work for as long as you like.'],
  ['Второй `next()`: `yield` внутри итератора возвращает `true`, и его цикл идёт дальше.', 'The second `next()`: `yield` inside the iterator returns `true`, and its loop goes on.'],
  ['Второе значение у тебя. Итератор снова замер.', 'You have the second value. The iterator has stopped again.'],
  ['Печатаем обе покупки. Больше ничего не нужно.', 'We print both purchases. We need nothing else.'],
  ['**Угадай:** 🚕 taxi не прочитан. Что стало бы с итератором без `defer stop()`?', '**Guess:** the 🚕 taxi has not been read. What would happen to the iterator without `defer stop()`?'],
  ['При выходе срабатывает `stop()`: `yield` внутри итератора возвращает `false`.', 'On the way out `stop()` runs: `yield` inside the iterator returns `false`.'],
  ['Итератор вышел и освободил всё, что держал. Без `stop()` он так и остался бы ждать на `yield`, а с ним — его горутина.', 'The iterator returned and released everything it held. Without `stop()` it would stay at `yield` forever, and its goroutine with it.'],
  // the chain
  ['Выписка по карте. Складываем траты на кофе и останавливаемся, как только набралось 8 €. `range` запускает цепочку.', 'A card statement. We add up what was spent on coffee and stop as soon as we have 8 €. `range` starts the chain.'],
  ['Большой файл лога. Нужны первые две ошибки, весь файл читать незачем. `range` запускает цепочку.', 'A big log file. We need the first two errors, there is no point in reading it all. `range` starts the chain.'],
  ['Источник бесконечный: номера 1, 2, 3… Нужно предложить гостю два свободных столика. `range` запускает цепочку.', 'The source is infinite: numbers 1, 2, 3… We have to offer a guest two free tables. `range` starts the chain.'],
  [/^Источник вызывает `yield`: (.+) падает в Filter\.$/, 'The source calls `yield`: $1 drops into Filter.'],
  [/^Не подходит: (.+)\. Filter выбрасывает значение, а наверх отвечает `true`: «давай следующее»\.$/, (_, why) => `No match: ${NO[why]}. Filter throws the value away and answers \`true\` to the step above: “next one, please”.`],
  ['Подходит. Filter вызывает свой `yield` и пропускает значение дальше.', 'It matches. Filter calls its own `yield` and lets the value through.'],
  [/^Map оставляет от покупки только сумму\. Тело цикла прибавляет (.+), всего (.+)\.$/, 'Map keeps only the amount. The loop body adds $1, the total is $2.'],
  [/^Map достаёт из строки текст ошибки\. Тело цикла печатает «(.+)», это ошибка № (\d+)\.$/, 'Map takes the text of the error out of the line. The loop body prints “$1”: this is error number $2.'],
  [/^Map делает из номера название\. Тело цикла предлагает «стол (\d+)»: (\d) из 2\.$/, 'Map turns the number into a name. The loop body offers “table $1”: $2 of 2.'],
  ['**Угадай:** набралось 9 €, лимит 8 €. Что вернёт `yield`, и прочитает ли выписка 📚 книгу?', '**Guess:** we have 9 €, and the limit is 8 €. What will `yield` return, and will the statement read the 📚 book?'],
  ['**Угадай:** две ошибки найдены. Сколько ещё строк файла прочитает программа?', '**Guess:** two errors are found. How many more lines will the program read?'],
  ['**Угадай:** источник бесконечный. Что его остановит?', '**Guess:** the source is infinite. What will stop it?'],
  ['`break`: `yield` возвращает `false`, и Map сразу выходит.', '`break`: `yield` returns `false`, and Map returns at once.'],
  ['Filter тоже получил `false` и вышел.', 'Filter got `false` too and returned.'],
  ['`false` дошёл до источника, и он закончил обход.', '`false` reached the source, and the walk is over.'],
  ['Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее».', 'The loop body ran to its end. `true` goes up through the whole chain: “next one, please”.'],
  [/^Итог: на кофе ушло (.+) €\. 📚 книгу никто не прочитал: лишней работы нет, это и есть «ленивая» цепочка\.$/, 'The result: $1 € went on coffee. Nobody read the 📚 book: there is no extra work, and that is what a “lazy” chain means.'],
  [/^Покупки кончились, выписка вышла сама\. На кофе ушло (.+) €\.$/, 'There are no more purchases, and the statement returned by itself. $1 € went on coffee.'],
  ['Ни одной. `false` дошёл до источника, и остаток лога 📄 никто не разбирал.', 'None. `false` reached the source, and nobody looked at the rest of the log 📄.'],
  [/^Лог прочитан до конца, ошибок (\d+)\.$/, 'The log was read to the end, errors: $1.'],
  ['Остановил `break`: `false` поднялся до `count`, и тот вышел. Бесконечный источник в цепочке безопасен, пока кто-то внизу говорит «хватит».', '`break` stopped it: `false` went up to `count`, and `count` returned. An infinite source in a chain is safe as long as somebody at the bottom says “enough”.']
];

export function captionEn(ru) {
  for (const [from, to] of CAPTIONS) {
    if (typeof from === 'string') { if (from === ru) return to; } else if (from.test(ru)) return ru.replace(from, to);
  }
  throw Error(`no English for the caption: ${ru}`);
}

export const TALK = {
  order: {
    hook: '**`yield(p)` means “run the loop body with this purchase”.** It returns `true` if the body ran to its end and `false` if it left through `break`.',
    talk: {
      q: 'What is an iterator function in Go, and what does yield do?',
      en: 'An iterator in Go is a function that passes values, one by one, to a callback usually named yield. When I write a for range over such a function, the loop body becomes this callback. So the iterator is in charge: it takes a value and calls yield, and the body runs once. If the body gets to its end, yield returns true, which means give me the next one. If the body leaves with break or return, yield returns false, and the iterator must stop at once. For example, I look for coffee in a card statement and break when I find it. The taxi after the coffee is never read.',
      keys: ['a function that calls yield', 'the loop body becomes yield', 'true — next, false — stop', 'the rest is never read']
    }
  },
  backward: {
    hook: '**The iterator chooses the order, not your loop.** The loop body is the same, the result is different.',
    talk: {
      q: 'Who decides the order of a range over an iterator?',
      en: 'The iterator does, not the loop. The loop body stays the same, and the iterator chooses which value to pass next. For example, slices.Backward starts from the last element and goes to the first. It passes two values each time, the index and the element, so its type is iter.Seq2. If I search a card statement backwards and break on coffee, I see the taxi first, and what was bought before the coffee is never read. This is why iterators are handy: the way to walk through the data is written once, and every loop just uses it. By convention the forward walk is called All and the reverse one Backward.',
      keys: ['the iterator chooses the order', 'Backward: from last to first', 'two values — iter.Seq2', 'All and Backward by convention']
    }
  },
  keys: {
    hook: '**The order of map keys changes from run to run.** If you need a stable one, use `slices.Sorted(maps.Keys(m))`.',
    talk: {
      q: 'In what order does maps.Keys give you the keys?',
      en: 'In no order you can rely on. The order of a map in Go is not specified, and the runtime even starts the walk from a random place, so that nobody gets used to it. maps.Keys is only a thin iterator over the map, so it behaves the same way: two runs can give two different orders. Every key still comes exactly once. When I need a stable order, for a report or for a test, I sort the keys: slices.Sorted takes the iterator and returns a sorted slice in one call. A typical bug here is a test that compares the printed keys and fails from time to time.',
      keys: ['the order is not specified', 'a random start on purpose', 'each key once', 'stable: slices.Sorted', 'flaky tests']
    }
  },
  endless: {
    hook: '**An infinite iterator makes one value and waits for the answer.** Only your loop can stop it, with `break` or `return`.',
    talk: {
      q: 'Can an iterator be infinite?',
      en: 'Yes, and it is quite normal. An iterator does not build a list. It makes one value, calls yield and waits for the answer. Take a generator of receipt numbers: its loop has no end condition. The program does not hang, because my loop decides when to stop. On the third number I break, yield returns false, and the iterator returns. The numbers after that never even appear. The danger is a consumer that never says stop. If I give an infinite iterator to slices.Collect, it will keep adding elements until the memory runs out. So somebody on the way has to break the loop.',
      keys: ['no list, one value at a time', 'my loop decides when to stop', 'the rest never appears', 'never collect an infinite one']
    }
  },
  lines: {
    hook: '**What is left of `s` lives between the passes, so the second `range` goes on instead of starting over.** To start again, call `strings.Lines` once more.',
    talk: {
      q: 'What happens if you range over the result of strings.Lines twice?',
      en: 'The second loop does not start from the beginning, it goes on from where the first one stopped. strings.Lines returns a single-use iterator. It cuts line after line off the string, and what is left stays inside the iterator. So if I break on the second line, the next range starts with the third one, and after that there is nothing left. It is easy to miss, because most iterators, for example slices.Values, start over every time. The documentation says so when an iterator is single-use. If I need the lines again, I simply call strings.Lines once more. It is cheap, because the text is not copied.',
      keys: ['goes on, does not start over', 'a single-use iterator', 'the rest lives inside', 'call strings.Lines again']
    }
  },
  defer: {
    hook: '**First the iterator, then the loop body in reverse order, then the function.** A `defer` in the body waits for the function to return, not for the end of the iteration.',
    talk: {
      q: 'In what order do defers run if you return from inside a range over an iterator?',
      en: 'The iterator finishes first, and my function after it. When the loop body returns, yield gives false to the iterator. The iterator leaves, and its own deferred calls run, for example it closes its file. Only then does my function leave, and its deferred calls run in reverse order. A defer inside the loop body belongs to the function, not to one iteration. So after three iterations there are three deferred calls waiting for the function to return, just as in an ordinary loop. The practical side: I do not use defer in the body to free something after each step, and I can trust the iterator to clean up before my function returns.',
      keys: ['the iterator leaves first', 'then the function, in reverse', 'defer in the body waits for the function', 'not once per iteration']
    }
  },
  broken: {
    hook: '**Check every `yield`: `if !yield(p) { return }`.** The mistake shows only on `break` or `return`, so an iterator always needs a test that leaves early.',
    talk: {
      q: 'What happens if an iterator ignores the result of yield?',
      en: 'It works until somebody leaves the loop early. While the body runs to its end, yield returns true, and nobody notices that the check is missing. But on break yield returns false. If the iterator calls yield once more, the program panics, because the loop is over and its body must not run again. The message says that the range function continued iteration after the loop body returned false. The cure is one line: if yield returns false, return. In a review I look for it first. go vet does not report this mistake, so every iterator I write gets a test with an early break.',
      keys: ['fine until an early break', 'one more yield — panic', 'if not yield, return', 'vet is silent, write a test']
    }
  },
  pull: {
    hook: '**In a `range` the iterator is in charge, with `iter.Pull` your code is.** You ask with `next()`, and if you leave before the end, you call `stop()`.',
    talk: {
      q: 'When do you need iter.Pull?',
      en: 'When my code has to decide when to take the next value. In a range loop the iterator is in charge. iter.Pull turns it around: it gives me two functions, next and stop. Each call of next returns one value, and false when there is nothing left. It is useful when a single loop is not enough, for example when I read two sequences side by side. The price is that between the calls the iterator waits, and it keeps a goroutine. If I leave before the end and do not call stop, it waits forever, so I write defer stop right after iter.Pull. For an ordinary walk I use range: it is simpler and faster.',
      keys: ['my code asks for values', 'next and stop', 'two sequences side by side', 'defer stop, or it leaks', 'otherwise plain range']
    }
  },
  chain: {
    hook: '**One value goes through the whole chain, and only then is the next one taken.** There are no lists in between.',
    talk: {
      q: 'What does it mean that a chain of iterators is lazy?',
      en: 'It means that one value goes through the whole chain before the next one is read, and there are no lists in between. Say I take a card statement, filter the coffee, turn each purchase into an amount and add the amounts up to eight euros. The statement passes one purchase to the filter. If it matches, it goes on to the next step and to my loop. When I break, false goes back up through every step, and the source stops. The book at the end of the statement is never read. So a lazy chain does no extra work, needs almost no memory, and even an infinite source is fine, as long as somebody says stop.',
      keys: ['one value through all the steps', 'no lists in between', 'false goes back up', 'no extra work', 'infinite sources are fine']
    }
  }
};
