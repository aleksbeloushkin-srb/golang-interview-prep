// v109: step-by-step diagrams of the iterator guide. Writes data/flows.js: every step is spelled out there,
// js/flows.js only draws it. Text markup: `code`, **bold**. Rules of the style: docs/DIAGRAM_STYLE_RU.md.
//   node docs/verification/v109/flows.mjs [--check]     --check compares the code on the diagrams with fixtures/flows
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PRIMITIVES } from '../v111/primitives.mjs';
import { TALK, captionEn } from '../v111/iterators-en.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const YES = '✓ true', NO = '✕ false';
const BUY = ['🛒 food', '☕️ coffee', '🚕 taxi'], word = s => s.split(' ')[1];
const ask = cap => ({ cap, ask: true });

/* ---------- One iterator and one loop: the steps follow from the values and from where the loop stops ---------- */
const loop = (vars, name, sig, cond, print) => {
  const body = exit => [...(cond ? [['if', `  if ${cond} {`], ['brk', `    ${exit}`], ['x3', '  }']] : []), ['pr', `  ${print}`]];
  return {
    title: 'Твой цикл', rawTitle: 'Тот же цикл руками', frame: [cond ? 'if' : 'pr', 'ok'],
    lines: [['call', `for ${vars} := range ${name} {`], ...body('break'), ['ok', '  // end of body: true'], ['done', '}']],
    raw: [['call', `${name}(func(${sig}) bool {`], ...body('return false'), ['ok', '  return true'], ['done', '})']]
  };
};
const tail = [['ret', '      return'], ['x1', '    }'], ['x2', '  }'], ['end', '}']];

function rangeSteps(d, runs) {
  const steps = [], seen = new Set(), out = [], first = d.stop >= 0 || d.cond ? 'if' : 'pr';
  let fresh = true;
  const vars = cur => {
    const left = d.chips.filter((x, i) => i !== cur && !seen.has(i));
    const source = d.cut
      ? [{ label: 'line', items: cur < 0 ? [] : [[d.chips[cur], 'cur']] }, { label: 'осталось в s', role: 'src', items: left.map(x => [x]) }]
      : [{ label: d.label, role: 'src', items: d.chips.map((x, i) => (i === cur ? [x, 'cur'] : seen.has(i) ? [x, 'gone'] : [x])) }];
    return [...source, { label: 'вывод', role: 'code', items: out.map(x => [x]) }];
  };
  const add = ({ cur = -1, ...s }) => steps.push({ ...s, vars: vars(cur) });
  add({ on: 'right', hot: ['call'], ...(typeof d.start === 'string' ? { cap: d.start } : d.start) });
  runs.forEach((run, r) => {
    if (r) add({ on: 'right', hot: ['call'], ...d.again });
    add({ on: 'left', hot: ['call', 'f'], fly: ['call', 'f', 'тело цикла'], cap: r ? '`range` снова вызывает ту же функцию.' : '`range` вызывает итератор и отдаёт ему тело цикла: оно в голубой рамке. Внутри итератора оно называется `yield`.' });
    let stopped = false;
    for (const i of run) {
      const next = fresh ? 'Обход ведёт сам итератор.' : 'Итератор продолжает.';
      add({ cur: i, on: 'left', hot: d.cut ? ['for', 'cut'] : ['for'], cap: `${next} Он ${d.cut ? 'отрезал от `s`' : 'взял'} ${d.chips[i]}.` });
      seen.add(i);
      add({ cur: i, on: 'right', hot: ['y', first], fly: ['y', first, d.fly ? d.fly(i) : d.chips[i]], cap: fresh ? '`yield` — обычный вызов функции. Управление прыгает в тело цикла.' : `Снова \`yield\`, снова прыжок в тело цикла.${i === d.stop ? ' Условие сработает.' : ''}` });
      if (i === d.stop) {
        add({ cur: i, on: 'left', hot: ['brk', 'y'], fly: ['brk', 'y', NO], tone: 'stop', cap: '`break`: тело вышло раньше, и `yield` вернул `false`: «хватит».' });
        add({ cur: i, on: 'left', hot: ['ret'], tone: 'stop', cap: 'Итератор обязан сразу выйти. Вызовет `yield` ещё раз — `range` ответит паникой.' });
        stopped = true;
        break;
      }
      out.push(d.print(i));
      if (fresh) add({ cur: i, on: 'right', hot: ['pr'], cap: 'Тело печатает значение. Итератор в это время стоит на строке с `yield` и ждёт.' });
      add({ cur: i, on: 'left', hot: ['ok', 'y'], fly: ['ok', 'y', YES], tone: 'go', cap: `${fresh ? '' : 'Напечатали. '}Тело дошло до конца, и \`yield\` вернул \`true\`: «давай следующее».` });
      fresh = false;
    }
    if (!stopped) add({ on: 'left', hot: ['end'], cap: 'Значения кончились: функция дошла до конца и вышла сама.' });
    add({ on: 'right', hot: ['done'], cap: d.done[r] });
  });
  return steps;
}
const ranged = d => ({ type: 'pair', title: d.title, about: d.about, hook: d.hook, left: { title: d.head, lines: [...d.it, ...tail] }, right: d.loop, ...(d.rotate ? { next: '↻ Другой запуск' } : {}), variants: (d.rotate || [d.runs]).map(runs => rangeSteps(d, runs)) });

const FLOWS = {
  order: ranged({
    title: 'Обход по порядку', about: 'Самый простой итератор; `slices.Values` внутри устроен так же. Читаем выписку по карте, пока не встретим кофе.',
    head: 'func items', label: 'statement', chips: BUY, runs: [[0, 1]], stop: 1, print: i => word(BUY[i]),
    it: [['f', 'func items(yield func(string) bool) {'], ['for', '  for _, p := range statement {'], ['y', '    if !yield(p) {']],
    loop: loop('p', 'items', 'p string', 'p == "coffee"', 'fmt.Println(p)'),
    start: 'Итератор — просто функция. Пока её не вызвали, она ничего не делает.',
    done: ['Напечатано только food. До 🚕 taxi итератор не дошёл.'],
    hook: '**`yield(p)` — это «выполни тело цикла с этой покупкой».** Дошло до конца — вернёт `true`, вышло через `break` — `false`.'
  }),
  backward: ranged({
    title: 'slices.Backward: обход с конца', about: 'Та же выписка, но смотрим последние покупки. Отдаёт сразу два значения, номер и покупку, поэтому его тип — `iter.Seq2`.',
    head: 'back := slices.Backward(s)', label: 's', chips: BUY, runs: [[2, 1]], stop: 1, fly: i => `${i}, ${BUY[i]}`, print: i => `${i} ${word(BUY[i])}`,
    it: [['f', 'func(yield func(int, string) bool) {'], ['for', '  for i := len(s) - 1; i >= 0; i-- {'], ['y', '    if !yield(i, s[i]) {']],
    loop: loop('i, p', 'back', 'i int, p string', 'p == "coffee"', 'fmt.Println(i, p)'),
    start: ask('**Угадай:** список тот же, условие то же. Что напечатает цикл теперь?'),
    done: ['Напечатано `2 taxi`, а 🛒 food остался непрочитанным: шли с конца.'],
    hook: '**Порядок выбирает итератор, а не твой цикл.** Тело цикла то же самое, результат другой.'
  }),
  keys: ranged({
    title: 'maps.Keys: порядок не обещан', about: 'Какие валюты есть на счёте? Здесь нет `break`, поэтому видно, как обход заканчивается сам.',
    head: 'keys := maps.Keys(m)', label: 'm', chips: ['💶 EUR', '💵 USD', '💷 GBP'], stop: -1, print: i => ['EUR', 'USD', 'GBP'][i],
    // Go starts a small map at a random slot, so the runs differ by rotation.
    rotate: [[[1, 2, 0]], [[0, 1, 2]], [[2, 0, 1]]],
    it: [['f', 'func(yield func(string) bool) {'], ['for', '  for k := range m {'], ['y', '    if !yield(k) {']],
    loop: loop('cur', 'keys', 'cur string', null, 'fmt.Println(cur)'),
    start: ask('**Угадай:** в каком порядке напечатаются валюты?'),
    done: ['Напечатаны все три, но порядок никто не обещал. Нажми «Другой запуск» и сравни.'],
    hook: '**Порядок ключей map меняется от запуска к запуску.** Нужен постоянный — `slices.Sorted(maps.Keys(m))`.'
  }),
  endless: ranged({
    title: 'Бесконечный итератор', about: 'Выдаём номера чеков. У цикла внутри итератора нет условия конца, и это нормально.',
    head: 'func count', label: 'номера', chips: ['1', '2', '3', '4', '5', '… ∞'], runs: [[0, 1, 2]], stop: 2, fly: i => `🧾 ${i + 1}`, print: i => String(i + 1),
    it: [['f', 'func count(yield func(int) bool) {'], ['for', '  for n := 1; ; n++ {'], ['y', '    if !yield(n) {']],
    loop: loop('n', 'count', 'n int', 'n == 3', 'fmt.Println(n)'),
    start: ask('**Угадай:** чисел бесконечно много. Зависнет ли программа?'),
    done: ['Не зависла: напечатаны 1 и 2. Числа 4, 5 и дальше даже не появились.'],
    hook: '**Бесконечный итератор делает одно значение и ждёт ответа.** Остановить его может только твой цикл: через `break` или `return`.'
  }),
  lines: ranged({
    title: 'strings.Lines: второй проход продолжает', about: 'Читаем текст по строкам. Прочитанное итератор отрезает от `s`, и обратно оно не возвращается.',
    head: 'lines := strings.Lines(s)', chips: BUY, cut: true, runs: [[0, 1], [2]], stop: 1, print: i => word(BUY[i]),
    it: [['f', 'func(yield func(string) bool) {'], ['for', '  for len(s) > 0 {'], ['cut', '    line, s = cutLine(s) // simplified'], ['y', '    if !yield(line) {']],
    loop: loop('l', 'lines', 'l string', 'l == "coffee\\n"', 'fmt.Print(l)'),
    start: 'Первый проход: читаем строки, пока не встретим coffee.',
    again: ask('**Угадай:** запускаем тот же цикл `for l := range lines` ещё раз. Начнёт ли он сначала?'),
    done: ['Первый проход закончен: напечатан food. В `s` осталась только строка taxi.', 'Второй проход напечатал только taxi. Третий не напечатает ничего: `s` пуст.'],
    hook: '**Остаток `s` живёт между проходами, поэтому второй `range` продолжает, а не начинает заново.** Нужно сначала — вызови `strings.Lines` ещё раз.'
  })
};

/* ---------- Pairs whose steps do not follow from the values: written by hand ---------- */
const bought = (cur, seen = []) => ({ label: 'statement', role: 'src', items: BUY.map((x, i) => (i === cur ? [x, 'cur'] : seen.includes(i) ? [x, 'gone'] : [x])) });
const printed = (...items) => ({ label: 'вывод', role: 'code', items: items.map(x => [x]) });
{
  const waits = (left, right, ...out) => [{ label: 'отложено в items', role: 'src', items: left.map(x => [x]) }, { label: 'в hasCoffee', role: 'code', items: right.map(x => [x]) }, printed(...out)];
  FLOWS.defer = {
    type: 'pair', title: 'return из цикла и три defer', about: 'Ищем кофе в выписке. `return` стоит в середине цикла, а `defer` — в трёх местах: в итераторе, в теле цикла и в функции.',
    hook: '**Сначала итератор, потом тело цикла в обратном порядке, потом функция.** `defer` в теле ждёт выхода из функции, а не конца итерации.',
    left: { title: 'func items', lines: [['f', 'func items(yield func(string) bool) {'], ['d', '  defer fmt.Println("file closed")'], ['for', '  for _, p := range statement {'], ['y', '    if !yield(p) {'], ...tail] },
    right: { title: 'func hasCoffee', frame: ['bd', 'ok'], lines: [['hf', 'func hasCoffee() bool {'], ['hd', '  defer fmt.Println("func done")'], ['call', '  for p := range items {'], ['bd', '    defer fmt.Println("body", p)'], ['if', '    if p == "coffee" {'], ['brk', '      return true'], ['ok', '    }'], ['done', '  }'], ['hr', '  return false'], ['hend', '}']] },
    variants: [[
      { on: 'right', hot: ['hd', 'brk'], ...ask('**Угадай:** в каком порядке сработают три `defer`, когда цикл дойдёт до `return true`?'), vars: waits([], []) },
      { on: 'right', hot: ['hd'], cap: 'Первый `defer` отложен: он ждёт выхода из hasCoffee.', vars: waits([], ['func done']) },
      { on: 'left', hot: ['call', 'd'], fly: ['call', 'f', 'тело цикла'], cap: '`range` вызывает items. Первым делом итератор откладывает свой `defer`.', vars: waits(['file closed'], ['func done']) },
      { on: 'right', hot: ['y', 'bd'], fly: ['y', 'bd', BUY[0]], cap: 'Тело откладывает «body food». Сработает он не в конце итерации, а при выходе из hasCoffee.', vars: waits(['file closed'], ['func done', 'body food']) },
      { on: 'left', hot: ['ok', 'y'], fly: ['ok', 'y', YES], tone: 'go', cap: 'Это не кофе. Тело дошло до конца, `yield` вернул `true`, а «body food» так и ждёт.', vars: waits(['file closed'], ['func done', 'body food']) },
      { on: 'right', hot: ['y', 'bd'], fly: ['y', 'bd', BUY[1]], cap: 'Вторая покупка — второй отложенный вызов из тела.', vars: waits(['file closed'], ['func done', 'body food', 'body coffee']) },
      { on: 'left', hot: ['brk', 'y'], fly: ['brk', 'y', NO], tone: 'stop', cap: '`return true` в теле: `yield` возвращает `false`. hasCoffee ещё не вышла, она ждёт итератор.', vars: waits(['file closed'], ['func done', 'body food', 'body coffee']) },
      { on: 'left', hot: ['ret', 'd'], cap: 'Итератор выходит первым, и срабатывает его `defer`.', vars: waits([], ['func done', 'body food', 'body coffee'], 'file closed') },
      { on: 'right', hot: ['bd'], cap: 'Теперь выходит hasCoffee. Отложенное срабатывает с конца: сначала «body coffee»…', vars: waits([], ['func done', 'body food'], 'file closed', 'body coffee') },
      { on: 'right', hot: ['bd'], cap: '…потом «body food»…', vars: waits([], ['func done'], 'file closed', 'body coffee', 'body food') },
      { on: 'right', hot: ['hd'], cap: '…и последним «func done»: его отложили раньше всех.', vars: waits([], [], 'file closed', 'body coffee', 'body food', 'func done') },
      { on: 'right', hot: ['hend'], cap: 'hasCoffee вернула `true`. Файл итератора закрылся раньше, чем сработал любой `defer` функции.', vars: waits([], [], 'file closed', 'body coffee', 'body food', 'func done') }
    ]]
  };
  FLOWS.broken = {
    type: 'pair', title: 'Итератор не проверил yield', about: 'Тот же обход выписки, но результат `yield` никто не смотрит.',
    hook: '**Каждый `yield` проверяй: `if !yield(p) { return }`.** Ошибка видна только при `break` или `return`, поэтому тест с ранним выходом нужен всегда.',
    left: { title: 'func broken', lines: [['f', 'func broken(yield func(string) bool) {'], ['for', '  for _, p := range statement {'], ['y', '    yield(p) // result ignored'], ['x2', '  }'], ['end', '}']] },
    // No «by hand» view: the check belongs to range, the same loop written by hand does not panic (Example_brokenByHand).
    right: (({ raw, rawTitle, ...rest }) => rest)(loop('p', 'broken', 'p string', 'p == "coffee"', 'fmt.Println(p)')),
    variants: [[
      { on: 'right', hot: ['call'], cap: 'Пока в цикле не случился `break`, такой итератор работает как обычный.', vars: [bought(-1), printed()] },
      { on: 'left', hot: ['call', 'f'], fly: ['call', 'f', 'тело цикла'], cap: '`range` отдаёт итератору тело цикла.', vars: [bought(-1), printed()] },
      { on: 'right', hot: ['y', 'if'], fly: ['y', 'if', BUY[0]], cap: 'Первая покупка: не кофе, напечатали.', vars: [bought(0), printed('food')] },
      { on: 'left', hot: ['ok', 'y'], fly: ['ok', 'y', YES], tone: 'go', cap: '`yield` вернул `true`. Никто не посмотрел, но пока всё сходится.', vars: [bought(0), printed('food')] },
      { on: 'right', hot: ['y', 'if'], fly: ['y', 'if', BUY[1]], cap: 'Вторая покупка — кофе. Сейчас сработает `break`.', vars: [bought(1, [0]), printed('food')] },
      { on: 'left', hot: ['brk', 'y'], fly: ['brk', 'y', NO], tone: 'stop', cap: '`yield` вернул `false`: «хватит». Но результат никто не проверил.', vars: [bought(1, [0]), printed('food')] },
      { on: 'left', hot: ['for'], ...ask('**Угадай:** итератор как ни в чём не бывало берёт 🚕 taxi и снова вызывает `yield`. Что случится?'), vars: [bought(2, [0, 1]), printed('food')] },
      { on: 'left', hot: ['y'], fly: ['y', 'call', BUY[2]], tone: 'stop', cap: 'Цикл уже закончен, его тело вызывать нельзя. `range` следит за этим.', vars: [bought(2, [0, 1]), printed('food')] },
      { on: 'left', hot: ['y'], tone: 'stop', cap: '💥 `panic: runtime error: range function continued iteration after function for loop body returned false`', vars: [bought(2, [0, 1]), printed('food', '💥 panic')] }
    ]]
  };
  const asked = (first, second) => ({ label: 'у тебя', role: 'code', items: [[`first = ${first}`], [`second = ${second}`]] });
  FLOWS.pull = {
    type: 'pair', title: 'iter.Pull: цикл ведёшь ты', about: 'Нужны только две первые покупки. Цикла в твоём коде нет: ты сам решаешь, когда просить следующее значение.',
    hook: '**В `range` обход ведёт итератор, а с `iter.Pull` — твой код.** Просишь через `next()`, уходишь раньше конца — вызови `stop()`.',
    left: { title: 'func items', lines: [['f', 'func items(yield func(string) bool) {'], ['for', '  for _, p := range statement {'], ['y', '    if !yield(p) {'], ...tail] },
    right: { title: 'Твой код', lines: [['hf', 'func firstTwo() {'], ['pull', '  next, stop := iter.Pull(items)'], ['ds', '  defer stop()'], ['n1', '  first, _ := next()'], ['n2', '  second, _ := next()'], ['pr', '  fmt.Println(first, second)'], ['hend', '}']] },
    variants: [[
      { on: 'right', hot: ['pull'], cap: '`iter.Pull` вернул две функции: `next` и `stop`. Сам итератор ещё не начал работать.', vars: [bought(-1), asked('—', '—'), printed()] },
      { on: 'right', hot: ['ds'], cap: 'Сразу откладываем `stop()`: он нужен, если не дочитаем до конца.', vars: [bought(-1), asked('—', '—'), printed()] },
      { on: 'left', hot: ['n1', 'for'], fly: ['n1', 'f', 'next()'], cap: '`next()` будит итератор, и тот работает до первого `yield`.', vars: [bought(0), asked('—', '—'), printed()] },
      { on: 'right', hot: ['y', 'n1'], fly: ['y', 'n1', `${BUY[0]}, true`], rest: '⏸ замер на yield', cap: 'Значение пришло к тебе, а итератор замер на строке с `yield`. Можно заниматься своим делом сколько угодно.', vars: [bought(0), asked('food', '—'), printed()] },
      { on: 'left', hot: ['n2', 'y'], fly: ['n2', 'y', 'next()'], cap: 'Второй `next()`: `yield` внутри итератора возвращает `true`, и его цикл идёт дальше.', vars: [bought(1, [0]), asked('food', '—'), printed()] },
      { on: 'right', hot: ['y', 'n2'], fly: ['y', 'n2', `${BUY[1]}, true`], rest: '⏸ замер на yield', cap: 'Второе значение у тебя. Итератор снова замер.', vars: [bought(1, [0]), asked('food', 'coffee'), printed()] },
      { on: 'right', hot: ['pr'], rest: '⏸ замер на yield', cap: 'Печатаем обе покупки. Больше ничего не нужно.', vars: [bought(1, [0]), asked('food', 'coffee'), printed('food coffee')] },
      { on: 'right', hot: ['hend'], rest: '⏸ замер на yield', ...ask('**Угадай:** 🚕 taxi не прочитан. Что стало бы с итератором без `defer stop()`?'), vars: [bought(-1, [0, 1]), asked('food', 'coffee'), printed('food coffee')] },
      { on: 'left', hot: ['ds', 'y'], fly: ['ds', 'y', 'stop()'], tone: 'stop', cap: 'При выходе срабатывает `stop()`: `yield` внутри итератора возвращает `false`.', vars: [bought(-1, [0, 1]), asked('food', 'coffee'), printed('food coffee')] },
      { on: 'left', hot: ['ret'], cap: 'Итератор вышел и освободил всё, что держал. Без `stop()` он так и остался бы ждать на `yield`, а с ним — его горутина.', vars: [bought(-1, [0, 1]), asked('food', 'coffee'), printed('food coffee')] }
    ]]
  };
}

/* ---------- The chain: source → Filter → Map → loop body ---------- */
function chain(d, limited) {
  const steps = [], rows = [], groups = [];
  let n = 0, read = 0, y = -1;
  const step = s => steps.push({ read, rows: rows.length, state: d.state(n, limited), bar: Math.min(1, n / d.limit), full: limited && n >= d.limit, ...s });
  const row = (a, b, text, same) => { if (!same) y++; rows.push({ a, b, text, y, step: steps.length }); };
  step({ at: [3], cap: `${d.goal} \`range\` запускает цепочку.` });
  for (const it of d.items) {
    read++;
    const g = { from: y + 1 }; groups.push(g);
    row(0, 1, it.full);
    step({ at: [0, 1], move: 'down', a: 0, text: it.full, cap: `Источник вызывает \`yield\`: ${it.full} падает в Filter.` });
    if (!it.out) {
      row(1, 0, YES); g.type = 'drop'; g.to = y;
      step({ at: [1, 0], move: 'drop', text: it.full, answer: YES, tone: 'go', cap: `Не подходит: ${d.no}. Filter выбрасывает значение, а наверх отвечает \`true\`: «давай следующее».` });
      continue;
    }
    row(1, 2, it.full);
    step({ at: [1, 2], move: 'down', a: 1, text: it.full, cap: 'Подходит. Filter вызывает свой `yield` и пропускает значение дальше.' });
    n += it.add; row(2, 3, it.out);
    step({ at: [2, 3], move: 'down', a: 2, text: it.out, map: `${it.full} → ${it.out}`, cap: d.mapCap(it, n) });
    if (limited && n >= d.limit) {
      step({ at: [3], ...ask(d.ask) });
      g.type = 'stop';
      row(3, 2, NO); step({ at: [3, 2], move: 'up', a: 3, b: 2, text: NO, tone: 'stop', state: 'break!', cap: '`break`: `yield` возвращает `false`, и Map сразу выходит.' });
      row(2, 1, NO, true); step({ at: [2, 1], move: 'up', a: 2, b: 1, text: NO, tone: 'stop', cap: 'Filter тоже получил `false` и вышел.' });
      row(1, 0, NO, true); g.to = y; step({ at: [1, 0], move: 'up', a: 1, b: 0, text: NO, tone: 'stop', cap: '`false` дошёл до источника, и он закончил обход.' });
      step({ at: [0], end: true, tone: 'stop', cap: d.end(n) });
      return { steps, rows, groups };
    }
    for (const a of [3, 2, 1]) row(a, a - 1, YES, a < 3);
    g.type = 'pass'; g.to = y;
    step({ at: [3, 2, 1, 0], move: 'up', a: 3, b: 0, text: YES, tone: 'go', cap: 'Тело цикла дошло до конца. `true` поднимается через всю цепочку: «давай следующее».' });
  }
  step({ at: [3], end: true, cap: d.all(n) });
  return { steps, rows, groups };
}
const CHAINS = [
  {
    tab: '☕️ Траты на кофе', goal: 'Выписка по карте. Складываем траты на кофе и останавливаемся, как только набралось 8 €.', toggle: 'останавливаться на 8 €',
    lanes: [['Выписка', 'Выписка'], ['Filter: только кофе', 'Filter'], ['Map: покупка → сумма', 'Map'], ['Тело цикла', 'Цикл']],
    items: [{ e: '🛒', full: '🛒 42 €' }, { e: '☕️', full: '☕️ 4 €', out: '4 €', add: 4 }, { e: '🚕', full: '🚕 12 €' }, { e: '☕️', full: '☕️ 5 €', out: '5 €', add: 5 }, { e: '📚', full: '📚 20 €' }],
    limit: 8, state: (n, lim) => `total = ${n} €${lim ? ' из 8' : ''}`, no: 'не кофе',
    mapCap: (it, n) => `Map оставляет от покупки только сумму. Тело цикла прибавляет ${it.out}, всего ${n} €.`,
    ask: '**Угадай:** набралось 9 €, лимит 8 €. Что вернёт `yield`, и прочитает ли выписка 📚 книгу?',
    end: n => `Итог: на кофе ушло ${n} €. 📚 книгу никто не прочитал: лишней работы нет, это и есть «ленивая» цепочка.`, all: n => `Покупки кончились, выписка вышла сама. На кофе ушло ${n} €.`,
    code: [['src', 'all    := statement.All()'], ['filter', 'coffee := Filter(all, isCoffee)'], ['map', 'sums   := Map(coffee, amount)'], ['', ''], ['code', 'for s := range sums {'], ['code', '  total += s'], ['limit', '  if total >= 8 { break }'], ['code', '}']]
  },
  {
    tab: '🔥 Ошибки в логе', goal: 'Большой файл лога. Нужны первые две ошибки, весь файл читать незачем.', toggle: 'хватит двух ошибок',
    lanes: [['Строки лога', 'Лог'], ['Filter: только ERROR', 'Filter'], ['Map: строка → текст', 'Map'], ['Тело цикла', 'Цикл']],
    items: [{ e: '💤', full: '💤 INFO' }, { e: '🔥', full: '🔥 ERROR', out: 'db down', add: 1 }, { e: '💤', full: '💤 INFO' }, { e: '🔥', full: '🔥 ERROR', out: 'disk full', add: 1 }, { e: '📄', full: '📄 INFO' }],
    limit: 2, state: (n, lim) => `найдено ${n}${lim ? ' из 2' : ''}`, no: 'не ошибка',
    mapCap: (it, n) => `Map достаёт из строки текст ошибки. Тело цикла печатает «${it.out}», это ошибка № ${n}.`,
    ask: '**Угадай:** две ошибки найдены. Сколько ещё строк файла прочитает программа?',
    end: () => 'Ни одной. `false` дошёл до источника, и остаток лога 📄 никто не разбирал.', all: n => `Лог прочитан до конца, ошибок ${n}.`,
    code: [['src', 'lines := strings.Lines(log)'], ['filter', 'errs  := Filter(lines, isError)'], ['map', 'msgs  := Map(errs, message)'], ['', ''], ['code', 'for m := range msgs {'], ['code', '  fmt.Println(m)'], ['code', '  n++'], ['limit', '  if n == 2 { break }'], ['code', '}']]
  },
  {
    tab: '🪑 Свободные столики', goal: 'Источник бесконечный: номера 1, 2, 3… Нужно предложить гостю два свободных столика.',
    lanes: [['count: 1, 2, 3 … ∞', 'count'], ['Filter: свободен?', 'Filter'], ['Map: номер → название', 'Map'], ['Тело цикла', 'Цикл']],
    items: [{ e: '1', full: '№ 1' }, { e: '2', full: '№ 2', out: 'стол 2', add: 1 }, { e: '3', full: '№ 3' }, { e: '4', full: '№ 4', out: 'стол 4', add: 1 }, { e: '∞', full: '' }],
    limit: 2, state: n => `предложено ${n} из 2`, no: 'занят',
    mapCap: (it, n) => `Map делает из номера название. Тело цикла предлагает «${it.out}»: ${n} из 2.`,
    ask: '**Угадай:** источник бесконечный. Что его остановит?',
    end: () => 'Остановил `break`: `false` поднялся до `count`, и тот вышел. Бесконечный источник в цепочке безопасен, пока кто-то внизу говорит «хватит».',
    code: [['filter', 'free  := Filter(count, isFree)'], ['map', 'names := Map(free, tableName)'], ['', ''], ['code', 'for name := range names {'], ['code', '  fmt.Println(name)'], ['code', '  n++'], ['limit', '  if n == 2 { break }'], ['code', '}']]
  }
];
FLOWS.chain = {
  type: 'chain', title: 'Вместе: источник → Filter → Map → цикл', about: 'Значения идут вниз, ответ поднимается вверх. Как написать `Filter`, — задача W4-5; здесь — как они работают вместе.',
  hook: '**Одно значение проходит всю цепочку, и только потом берётся следующее.** Промежуточных списков нет.',
  examples: CHAINS.map(d => ({ tab: d.tab, lanes: d.lanes, items: d.items.map(it => ({ e: it.e, ...(it.out ? { pass: true } : {}) })), code: d.code, ...(d.toggle ? { toggle: d.toggle } : {}), variants: [chain(d, true), ...(d.toggle ? [chain(d, false)] : [])] }))
};

// v111: the English side of the iterator diagrams; the primitives bring their own.
for (const [id, f] of Object.entries(FLOWS)) {
  const lists = f.type === 'chain' ? f.examples.flatMap(e => e.variants.map(v => v.steps)) : f.variants;
  for (const s of lists.flat()) s.en = captionEn(s.cap);
  f.hookEn = TALK[id].hook;
  f.talk = TALK[id].talk;
}

Object.assign(FLOWS, PRIMITIVES);

/* ---------- Checks: ids, and the code on the diagrams against the Go fixture ---------- */
const errors = [], fixture = ['flows_test.go', 'deferorder/defer_test.go', 'primitives_test.go', 'mutex_test.go', 'racedemo_test.go', 'sync_test.go', 'chan_trace_test.go'].flatMap(f => readFileSync(`${root}docs/verification/fixtures/flows/${f}`, 'utf8').split('\n')).map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
const inFixture = (lines, where) => {
  const want = lines.map(s => s.trim().replace(/\s+/g, ' ')).filter(s => s && !s.startsWith('// end of body'));
  const at = fixture.some((_, i) => want.every((s, j) => (j === 0 ? fixture[i].endsWith(s) || (want.length === 1 && fixture[i].includes(s)) : fixture[i + j] === s)));
  if (!at) errors.push(`${where}: this code is not in fixtures/flows:\n${want.join('\n')}`);
};
for (const [id, f] of Object.entries(FLOWS)) {
  if (f.type === 'pair') {
    const ids = new Set([...f.left.lines, ...f.right.lines].map(l => l[0]));
    f.variants.flat().forEach((s, i) => [...s.hot, ...(s.fly || []).slice(0, 2)].forEach(l => ids.has(l) || errors.push(`${id}, step ${i + 1}: no line ${l}`)));
    if (!f.left.lines.some(l => l[1].includes('// simplified'))) inFixture(f.left.lines.map(l => l[1].replace(' // result ignored', '')), `${id}: left`);
    inFixture(f.right.lines.map(l => l[1]), `${id}: right`);
    if (f.right.raw) inFixture(f.right.raw.map(l => l[1]), `${id}: raw`);
  } else if (f.type === 'share') {
    // An empty line on the panel stands for the code between two parts of the example.
    for (const v of f.variants) {
      const box = v.box || f.box, cells = ['a', 'b', ...Array.from({ length: box.cells }, (_, i) => `cell${i}`)];
      if (/^(make\(|bell = |sync\.OnceValue\()/.test(box.code)) inFixture([box.code], `${id}: box`);
      const ids = new Set([...v.lanes.flatMap(l => l.lines.map(x => x[0])), ...cells]);
      v.steps.forEach((s, i) => [...s.lanes.flatMap(l => l.hot), ...(s.fly || []).slice(0, 2)].forEach(l => ids.has(l) || errors.push(`${id}, step ${i + 1}: no line ${l}`)));
      v.lanes.forEach(l => l.lines.map(x => x[1]).join('\n').split('\n\n').forEach(part => inFixture(part.split('\n'), `${id}: ${l.title}`)));
    }
  } else if (f.type === 'chain') for (const e of f.examples) {
    // gofmt keeps `{ break }` on three lines; the narrow panel shows it on one.
    inFixture(e.code.filter(l => l[0]).flatMap(l => (l[0] === 'limit' ? [l[1].replace(' break }', ''), 'break', '}'] : [l[1]])), `${id}: ${e.tab}`);
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const text = `// Сгенерировано docs/verification/v109/flows.mjs — руками не править. Наглядные схемы по шагам; рисует js/flows.js.\nconst FLOWS = ${JSON.stringify(FLOWS, null, 1)};\n`;
if (process.argv.includes('--check')) {
  if (readFileSync(root + 'data/flows.js', 'utf8') !== text) { console.error('data/flows.js is stale: run flows.mjs'); process.exit(1); }
} else writeFileSync(root + 'data/flows.js', text);
console.log(`flows: ${Object.keys(FLOWS).join(', ')}; ${text.length} bytes`);
