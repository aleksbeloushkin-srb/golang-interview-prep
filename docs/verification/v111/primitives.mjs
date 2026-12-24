import { EN } from './primitives-en.mjs';

// v111: step-by-step diagrams of the synchronization primitives; v109/flows.mjs checks them and writes data/flows.js.
// Two goroutines (a, b) and the thing they share (box). A step names only what changes; the rest stays as it was.
//   a, b: [state, hot lines, value of the variable on the stack, printed chips]
//         state — a key of STATE or [state, own words]; a value or a chip — text or [text, 'cur' | 'gone' | …]
//   box:  cells — what lies in it; sendx, recvx — indexes of the ring; queues — named fields below; tag — its state
//   cap — the story, deep — what the runtime does at this moment (checked against runtime/chan.go and
//          internal/sync/mutex.go of Go 1.27.3; the values of state are read from a real mutex by TestMutexStates)
const STATE = { run: '▶ работает', wait: '⏸ спит', ready: '⏰ разбужен', away: 'занят другим', done: '✓ готово' };
const chip = x => (Array.isArray(x) ? x : [x]);
const lane = ([state, hot = [], value = '', items = []]) => {
  const [key, words] = Array.isArray(state) ? state : [state, STATE[state]];
  return { state: key, tag: words, hot, value: value ? chip(value) : [], items: items.map(chip) };
};
const steps = (box, start, list) => {
  let now = start;
  return list.map(({ cap, deep, ask, tone, fly, ...change }) => {
    now = { ...now, ...change };
    const marks = box.labels || Array.from({ length: box.cells > 1 ? box.cells : 0 }, (_, i) => ['recvx', 'sendx'].filter(x => now[x] === i).join(' '));
    return { cap, ...(deep ? { deep } : {}), ...(ask ? { ask } : {}), ...(tone ? { tone } : {}), ...(fly ? { fly } : {}), lanes: [lane(now.a), lane(now.b)], cells: now.cells, marks, queues: box.queues.map(q => now[q.split('|').pop()] || ''), tag: now.tag || '' };
  });
};
const shown = box => ({ ...box, queues: box.queues.map(q => q.split('|')[0]) });
// tabs — the same scene with other code, sometimes with another box; a scene without tabs is a single variant.
const share = ({ box, lanes, start, list, tabs, ...flow }) => ({ type: 'share', ...flow, box: shown(box), variants: (tabs || [{ lanes, start, list }]).map(v => ({ ...(v.tab ? { tab: v.tab } : {}), ...(v.box ? { box: shown(v.box) } : {}), lanes: v.lanes, steps: steps(v.box || box, v.start, v.list) })) });

/* ---------- Channel: a cook, a waiter and the pass between them ---------- */
const gone = x => [x, 'gone'];
const cook = [['go', 'go func() {'], ['for', '  for _, dish := range menu {'], ['send', '    pass <- dish'], ['x1', '  }'], ['close', '  close(pass)'], ['x2', '}()']];
const waiter = [['recv', 'for dish := range pass {'], ['serve', '  fmt.Println(dish)'], ['end', '}']];
const lanes = (a, b, list) => [{ title: '🧑‍🍳 Повар · G1', cell: 'стек `dish`', lines: a }, { title: '🛎️ Официант · G2', cell: 'стек `dish`', list, lines: b }];
const channel = (code, cells) => ({ title: 'Канал pass', code, where: 'hchan в куче', role: 'src', pipe: true, cells, queues: ['sendq', 'recvq'], ...(cells ? {} : { none: 'буфера нет: из стека в стек' }) });

/* ---------- Mutex: Anna and Boris, one safe and one key ---------- */
const KEY = '🔑';
const person = { a: '👩 Аня · G1', b: '👨 Борис · G2', v: '👧 Вера · G3' };
const deposit = (id, sum) => [[`l${id}`, 'mu.Lock()'], [`i${id}`, `balance += ${sum}`], [`u${id}`, 'mu.Unlock()']];
const raw = (id, sum) => [[`r${id}`, 'b := balance'], [`i${id}`, `b += ${sum}`], [`w${id}`, 'balance = b']];
const hand = 'в руке';
const mutex = { title: 'Мьютекс mu', code: 'sync.Mutex', where: '8 байт: state и sema', role: 'filter', cells: 2, labels: ['крючок', 'balance'], queues: ['state', 'sema'] };

/* ---------- The rest: one everyday example for each primitive ---------- */
const windows = (code, cells) => ({ title: 'Два окна', code, where: 'два канала', role: 'src', cells, labels: ['kitchen', 'bar'], queues: ['recvq|kitchen', 'recvq|bar'] });
const selectBoth = [['s', 'select {'], ['c1', 'case dish := <-kitchen:'], ['p1', '  serve(dish)'], ['c2', 'case drink := <-bar:'], ['p2', '  serve(drink)'], ['e', '}']];
const orders = [['k', 'kitchen <- "soup"'], ['b', 'bar <- "tea"']];
const guide = '🚌 Гид · G1';
const group = { title: 'WaitGroup wg', code: 'sync.WaitGroup', where: 'state и sema', role: 'filter', cells: 2, labels: ['counter', 'waiters'], queues: ['sema'] };
const board = { title: 'RWMutex rw', code: 'sync.RWMutex', where: '24 байта', role: 'filter', cells: 2, labels: ['readerCount', 'readerWait'], queues: ['readerSem', 'writerSem'] };
const rateWriter = [['l', 'rw.Lock()'], ['w', 'rate = 1.09'], ['u', 'rw.Unlock()']];
const buying = id => [[`l${id}`, 'n := tickets.Load()'], [`i${id}`, 'if n == 0 {'], [`f${id}`, '  return false'], [`x${id}`, '}'], [`c${id}`, 'return tickets.CompareAndSwap(n, n-1)']];
const parking = id => [[`e${id}`, 'places <- struct{}{}'], [`s${id}`, 'shop()'], [`l${id}`, '<-places']];
const cafe = { title: 'Кафе', code: 'bell = sync.NewCond(&book)', where: '', role: 'filter', cells: 2, labels: ['книга', 'свободно'], queues: ['диван|sofa'] };
const cafeWithoutBell = { ...cafe, code: 'var book sync.Mutex', queues: [] };
const BOOK = '📖';
const guest = '🧍 Гость · G1', clearing = [['jl', 'book.Lock()'], ['jf', 'free++'], ['ju', 'book.Unlock()'], ['js', 'bell.Signal()']];
const sitting = word => [['l', 'book.Lock()'], ['f', `${word} free == 0 {`], ['w', '  bell.Wait()'], ['e', '}'], ['d', 'free--'], ['u', 'book.Unlock()']];
const mugging = id => [[`g${id}`, 'c := mugs.Get().(*cup)'], [`d${id}`, 'drink(c)'], [`p${id}`, 'mugs.Put(c)']];
const cleaner = { title: '🧹 Сборщик мусора', lines: [['gc', 'runtime.GC()']] };

export const PRIMITIVES = {
  'chan-hand': share({
    title: 'Канал без буфера: из рук в руки', about: 'Повар и официант — две горутины. Канал между ними — окно выдачи без полки: поставить блюдо некуда, его можно только отдать в руки.',
    hook: '**Канал без буфера — встреча.** Кто пришёл первым, тот спит и ждёт второго. Значение копируется прямо из стека в стек.',
    box: channel('make(chan string)', 0), lanes: lanes(cook, waiter, 'подал'),
    start: { a: ['run', ['for'], '🍕'], b: [['away', 'в зале']], cells: [], tag: 'открыт' },
    list: [
      { cap: 'Повар приготовил 🍕: блюдо лежит в его переменной `dish`, на стеке его горутины. Официант пока в зале.', deep: '`make` создал в куче структуру `hchan`. Буфера в ней нет, зато есть две очереди спящих: `sendq` и `recvq`.' },
      { cap: '**Угадай:** повар дошёл до `pass <- dish`, а официанта у окна нет. Что сделает повар?', ask: true, a: ['run', ['send'], '🍕'] },
      { cap: 'Заснёт: полки нет, 🍕 поставить некуда. Поток при этом не простаивает, он берёт другую горутину.', deep: '`gopark`. В `sendq` встала запись `sudog`: кто спит и где на его стеке лежит `dish`. В дампе это `[chan send]`.', a: ['wait', ['send'], '🍕'], sendq: 'G1 🍕' },
      { cap: 'Официант дошёл до `range pass`, нашёл спящего повара и скопировал 🍕 **прямо из его стека** в свой.', deep: '`recvDirect`: одна копия, мимо кучи. Потом `goready`: повар снова в очереди на запуск.', a: ['ready', ['send'], gone('🍕')], b: ['run', ['recv'], '🍕'], sendq: '', fly: ['a', 'b', '🍕'] },
      { cap: 'Дальше работают оба: официант подаёт 🍕, повар берётся за 🍜.', deep: 'Скопировался только заголовок строки: указатель и длина, 16 байт. Сами буквы остались на месте.', a: ['run', ['for'], '🍜'], b: ['run', ['serve'], '🍕', ['🍕']] },
      { cap: 'Теперь первым вернулся официант. 🍜 ещё не готов, и засыпает уже он.', deep: 'Он в `recvq`, и в его `sudog` — адрес его `dish`: туда блюдо и положат. В дампе это `[chan receive]`.', b: ['wait', ['recv'], '', ['🍕']], recvq: 'G2' },
      { cap: 'Повар дошёл до `pass <- dish`, увидел спящего официанта и записал 🍜 **прямо в его стек**. Сам он не засыпал.', deep: '`sendDirect`. Обмен через канал — единственное место, где одна горутина пишет в стек другой.', a: ['run', ['send'], gone('🍜')], b: ['ready', ['recv'], '🍜', ['🍕']], recvq: '', fly: ['a', 'b', '🍜'] },
      { cap: 'Блюд больше нет. `close(pass)` значит «больше не будет».', deep: '`closed = 1`. Всех, кто спит в `recvq`, `close` разбудил бы сразу.', a: ['run', ['close']], b: ['run', ['serve'], '🍜', ['🍕', '🍜']], tag: 'закрыт' },
      { cap: 'Официант вернулся к окну, а канал закрыт. `range` заканчивает цикл сам, без `break`.', deep: 'Каждый круг `range` — это `dish, ok := <-pass`. Пришло `ok == false` — цикл окончен.', a: ['done'], b: ['done', ['end'], '', ['🍕', '🍜']] }
    ]
  }),
  'chan-buffer': share({
    title: 'Канал с буфером: полка на два места', about: 'Та же кухня, но в окне выдачи появилась полка на два блюда: `make(chan string, 2)`.',
    hook: '**Буфер — это полка.** Есть место — отправитель не засыпает, полка полна — спит. Первым уходит то, что поставили первым.',
    box: channel('make(chan string, 2)', 2), lanes: lanes(cook, waiter, 'подал'),
    start: { a: ['run', ['send'], gone('🍕')], b: [['away', 'в зале']], cells: ['🍕', ''], sendx: 1, recvx: 0, tag: 'открыт' },
    list: [
      { cap: 'Повар ставит 🍕 на полку и **не засыпает**: место есть, официант пока не нужен.', deep: 'Копия из стека в кучу: `buf[sendx] = dish`, потом `sendx` сдвигается.', fly: ['a', 'cell0', '🍕'] },
      { cap: '🍜 — на второе место. Снова без ожидания.', deep: '`buf` — кольцо: за последней ячейкой снова нулевая, поэтому `sendx` опять 0.', a: ['run', ['send'], gone('🍜')], cells: ['🍕', '🍜'], sendx: 0, fly: ['a', 'cell1', '🍜'] },
      { cap: '**Угадай:** готов 🥗, а полка полна. Что будет на строке `pass <- dish`?', ask: true, a: ['run', ['send'], '🥗'] },
      { cap: 'Повар засыпает, 🥗 остаётся у него на стеке. Буфер не убирает ожидание, а только откладывает его.', deep: '`qcount == dataqsiz`: мест нет. В `sendq` — `sudog` с адресом 🥗.', a: ['wait', ['send'], '🥗'], sendq: 'G1 🥗' },
      { cap: 'Пришёл официант и взял 🍕: первым уходит то, что поставили первым.', deep: 'Копия из кучи в стек: `dish = buf[recvx]`. Через буфер выходит две копии вместо одной.', b: ['run', ['recv'], '🍕'], cells: ['', '🍜'], fly: ['cell0', 'b', '🍕'] },
      { cap: 'И сразу сам кладёт в эту ячейку 🥗 со стека спящего повара, а его будит. Повторять отправку повару не нужно.', deep: 'Это один вызов `recv` под одним `lock`. `recvx` стал 1: следующим уйдёт 🍜, порядок цел.', a: ['ready', ['send'], gone('🥗')], cells: ['🥗', '🍜'], sendx: 1, recvx: 1, sendq: '', fly: ['a', 'cell0', '🥗'] },
      { cap: 'Блюд больше нет: `close(pass)`. На полке ещё стоят 🍜 и 🥗.', deep: 'Поменялся только флаг: `closed = 1`. Буфер не тронут.', a: ['run', ['close']], b: ['run', ['serve'], '🍕', ['🍕']], tag: 'закрыт' },
      { cap: '**Угадай:** канал закрыт. 🍜 и 🥗 пропадут?', ask: true, a: ['done'], b: ['run', ['recv'], '', ['🍕']] },
      { cap: 'Нет: закрытый канал отдаёт всё, что в нём осталось. Официант берёт 🍜 из `buf[1]`.', deep: 'Конец наступает, только когда `closed == 1` и `qcount == 0` одновременно.', b: ['run', ['recv'], '🍜', ['🍕']], cells: ['🥗', ''], recvx: 0, fly: ['cell1', 'b', '🍜'] },
      { cap: 'И 🥗 тоже, из `buf[0]`: чтение пошло по второму кругу.', deep: 'Пустую ячейку рантайм обнуляет, иначе сборщик мусора считал бы строку нужной.', b: ['run', ['recv'], '🥗', ['🍕', '🍜']], cells: ['', ''], recvx: 1, fly: ['cell0', 'b', '🥗'] },
      { cap: 'Полка пуста, канал закрыт — и только теперь `range` заканчивает цикл.', deep: '`closed == 1` и `qcount == 0`: чтение вернуло `ok == false`.', b: ['done', ['end'], '', ['🍕', '🍜', '🥗']] }
    ]
  }),
  'chan-close': share({
    title: 'close: кухня закрылась', about: 'Что видит официант, когда блюд больше не будет, и что случится, если повар про это забудет.',
    hook: '**`close` значит «больше не будет».** Читатель доберёт остаток и дальше сразу получает `ok == false`; отправка после `close` — паника.',
    box: channel('make(chan string, 1)', 1),
    lanes: lanes([['soup', 'pass <- "soup"'], ['close', 'close(pass)'], ['', ''], ['cake', 'pass <- "cake"']], [['r1', 'dish, ok := <-pass'], ['p1', 'fmt.Printf("%q %t\\n", dish, ok)'], ['r2', 'dish, ok = <-pass'], ['p2', 'fmt.Printf("%q %t\\n", dish, ok)']], 'вывод'),
    start: { a: ['run', ['soup'], gone('🍜')], b: [['away', 'в зале']], cells: ['🍜'], tag: 'открыт' },
    list: [
      { cap: 'Повар ставит на полку последнее блюдо, 🍜.', deep: 'Буфер на одно место: в кольце `buf` одна ячейка.', fly: ['a', 'cell0', '🍜'] },
      { cap: 'И закрывает канал: «новых не будет». 🍜 остаётся на полке.', deep: '`closed = 1`. Закрыть второй раз нельзя: паника `close of closed channel`.', a: ['run', ['close']], tag: 'закрыт' },
      { cap: 'Официант берёт 🍜. `ok == true`: это настоящее блюдо.', deep: 'Канал закрыт, но `qcount == 1`: сначала отдаётся остаток.', a: [['away', 'моет плиту']], b: ['run', ['r1', 'p1'], '🍜', ['"soup" true']], cells: [''], fly: ['cell0', 'b', '🍜'], tone: 'go' },
      { cap: '**Угадай:** канал закрыт, полка пуста, а официант снова делает `<-pass`. Он заснёт?', ask: true, b: ['run', ['r2'], '', ['"soup" true']] },
      { cap: 'Нет, канал ответит сразу: пустая строка и `ok == false`. Спроси хоть сто раз, ответ тот же.', deep: '`closed == 1` и `qcount == 0`: рантайм обнуляет `dish` и возвращается. В `recvq` никто не встал.', b: ['run', ['r2', 'p2'], '""', ['"soup" true', '"" false']], fly: ['cell0', 'b', '""'], tone: 'stop' },
      { cap: '**Угадай:** повар забыл, что закрыл канал, и ставит на полку 🍰: `pass <- "cake"`. Что будет?', ask: true, a: ['run', ['cake'], '🍰'], b: ['done', [], '', ['"soup" true', '"" false']] },
      { cap: '**Паника:** `send on closed channel`. Поэтому закрывает канал тот, кто отправляет, и только один раз.', deep: '`chansend` смотрит на `closed` первым делом, раньше очередей и буфера.', a: [['fail', '💥 паника'], ['cake'], '🍰'], tone: 'stop' }
    ]
  }),
  'chan-lab': {
    type: 'lab', model: 'channel', title: 'Попробуй сам: усыпи, разбуди, урони', about: 'Каждое нажатие — новая горутина с одной операцией. Канал ответит так же, как настоящий: модель сверена с рантаймом Go.',
    hook: '**Четыре проверки, всегда по порядку:** закрыт? кто-то спит на той стороне? есть место или блюдо в буфере? иначе — спать.',
    hello: 'Выбери размер буфера и нажимай. Слева и справа — четыре проверки, которые канал делает при каждой операции; сработавшая загорится.',
    box: { title: 'Канал pass', where: 'hchan в куче', role: 'src', pipe: true, queues: ['qcount', 'closed'], none: 'буфера нет: из стека в стек' }, sizes: [0, 1, 2, 3], size: 1,
    ops: ['pass <- 🍕', '<-pass', 'close(pass)'],
    left: ['Спят повара', 'pass <- dish', [['send-closed', '`closed` → паника'], ['send-direct', 'официант спит → прямо ему в стек'], ['send-buffer', 'есть место → в `buf`'], ['send-park', 'иначе → в `sendq` и спать']]],
    right: ['Спят официанты', 'dish, ok := <-pass', [['recv-closed', '`closed` и пусто → `ok == false`'], ['recv-direct', 'повар спит → забрать, разбудить'], ['recv-buffer', 'есть в `buf` → взять'], ['recv-park', 'иначе → в `recvq` и спать']]],
    goals: [
      { text: 'Усыпи повара', events: ['send-park'] },
      { text: 'Разбуди его', events: ['recv-direct'] },
      { text: 'Отдай блюдо прямо в стек спящему официанту', events: ['send-direct'] },
      { text: 'Получи `ok == false`', events: ['recv-closed'] },
      { text: 'Найди все способы уронить программу', events: ['send-closed', 'close-closed', 'close-writers'] }
    ]
  },
  'mutex-lost': share({
    title: 'Без мьютекса: деньги пропали', about: 'Общий сейф, в нём 100 ₽. Аня кладёт 50, Борис — 30, одновременно и без замка.',
    hook: '**`x += 1` — это три действия.** Между чтением и записью успевает влезть другая горутина, и чья-то запись пропадает.',
    box: { title: 'Сейф', code: 'balance', where: 'общая память', role: 'src', cells: 1, queues: [] },
    lanes: [{ title: person.a, cell: 'стек `b`', lines: raw('a', 50) }, { title: person.b, cell: 'стек `b`', lines: raw('b', 30) }],
    start: { a: ['run', ['ra'], '100'], b: [['away', 'подходит']], cells: ['100 ₽'], tag: 'без замка' },
    list: [
      { cap: 'Аня кладёт 50 ₽. Сначала она **читает** баланс к себе на стек: 100.', deep: '`balance += 50` — не одно действие, а три: прочитать, сложить, записать.', fly: ['cell0', 'a', '100'] },
      { cap: 'Борис делает то же со своими 30 ₽ и тоже читает 100: Аня ещё ничего не записала.', deep: 'Горутины на разных ядрах, и порядка между ними никто не обещал.', b: ['run', ['rb'], '100'], fly: ['cell0', 'b', '100'] },
      { cap: 'Каждый считает у себя. У Ани вышло 150, у Бориса 130.', deep: 'Обе суммы правильные, только посчитаны от одного и того же старого баланса.', a: ['run', ['ia'], '150'], b: ['run', ['ib'], '130'] },
      { cap: 'Аня записала 150. Пока всё хорошо.', a: ['run', ['wa'], '150'], cells: ['150 ₽'], fly: ['a', 'cell0', '150'] },
      { cap: '**Угадай:** теперь `balance = b` выполняет Борис. Сколько будет в сейфе: 130, 150 или 180?', ask: true, a: ['done'], b: ['run', ['wb'], '130'] },
      { cap: '130. Борис затёр запись Ани, и её 50 ₽ **пропали**. Ни ошибки, ни паники.', deep: 'Живые прогоны: на 200 000 таких пар деньги пропадали от 21 до 112 раз. Обычный тест почти всегда зелёный, `go test -race` ловит сразу.', cells: ['130 ₽'], fly: ['b', 'cell0', '130'], tone: 'stop' }
    ]
  }),
  'mutex-lock': share({
    title: 'Мьютекс: один ключ от двери', about: 'Тот же сейф, но теперь за дверью. Ключ один и висит на крючке: кто его взял, тот внутри.',
    hook: '**Мьютекс — один ключ.** Кто взял, тот внутри, остальные спят. `Unlock` будит первого в очереди, но ключ тот берёт сам.',
    box: mutex, lanes: [{ title: person.a, cell: hand, lines: deposit('a', 50) }, { title: person.b, cell: hand, lines: deposit('b', 30) }],
    start: { a: ['run', ['la'], KEY], b: [['away', 'подходит']], cells: ['', '100 ₽'], state: '1', sema: '', tag: 'закрыт' },
    list: [
      { cap: 'Аня первой дошла до `mu.Lock()`. Ключ на месте: она забирает его и входит.', deep: 'Быстрый путь: одна операция `CAS`, `state` 0 → 1. Планировщик об этом даже не узнаёт.', fly: ['cell0', 'a', KEY] },
      { cap: '**Угадай:** Борис тоже дошёл до `mu.Lock()`, а ключа нет. Он сразу заснёт?', ask: true, a: ['run', ['ia'], KEY], b: ['run', ['lb']] },
      { cap: 'Не сразу. Сначала немного покрутится у двери: вдруг Аня вот-вот выйдет.', deep: 'До 4 коротких пауз: на x86 по 30 инструкций `PAUSE`, на arm64 около 30 нс. Только если ядер несколько, кто-то ещё работает, а в своей очереди P пусто.', b: [['run', '🌀 крутится'], ['lb']] },
      { cap: 'Ключа всё нет, и Борис засыпает. Ядро свободно для других горутин.', deep: '`state` = 9: замок закрыт (1) и один спит (8). Очередь спящих — у семафора `sema`. В дампе это `[sync.Mutex.Lock]`.', b: ['wait', ['lb']], state: '9', sema: 'G2' },
      { cap: 'Аня у сейфа одна: прочитала 100, записала 150. Влезть между чтением и записью некому.', deep: 'Борис спит: ни ядра, ни потока он сейчас не занимает.', cells: ['', '150 ₽'], fly: ['ia', 'cell1', '150'] },
      { cap: 'Аня вышла и повесила ключ. Раз кто-то спит, `Unlock` будит первого в очереди.', deep: '`state` 9 → 8 → 2: замок открыт, спящих не осталось, стоит бит «одного уже разбудили».', a: ['run', ['ua']], b: ['ready', ['lb']], cells: [KEY, '150 ₽'], state: '2', sema: '', tag: 'открыт', fly: ['a', 'cell0', KEY] },
      { cap: 'Борис проснулся и берёт ключ **сам**: в руки его не дают. Окажись рядом кто-то проворнее, ключ достался бы ему.', deep: 'Снова `CAS`, `state` 2 → 1. Что спасает Бориса от вечного ожидания — в следующей схеме.', a: ['done'], b: ['run', ['lb'], KEY], cells: ['', '150 ₽'], state: '1', tag: 'закрыт', fly: ['cell0', 'b', KEY] },
      { cap: 'Борис видит уже 150 и записывает 180. Все деньги на месте.', deep: '`Unlock` не только открывает дверь: всё, что Аня записала до него, обязательно увидит тот, кто войдёт следующим.', b: ['run', ['ib'], KEY], cells: ['', '180 ₽'], fly: ['ib', 'cell1', '180'], tone: 'go' },
      { cap: 'Борис вышел. Ключ на крючке, никто не ждёт.', deep: 'Быстрый путь `Unlock`: вычел 1, получил 0 — будить некого.', b: ['done', ['ub']], cells: [KEY, '180 ₽'], state: '0', tag: 'открыт', fly: ['b', 'cell0', KEY] }
    ]
  }),
  'mutex-starve': share({
    title: 'Проскочил без очереди: режим голодания', about: 'Вера в цикле берёт ключ, считает деньги и сразу берёт его снова. Борис спит у двери. Дождётся ли он?',
    hook: '**Обычно ключ берёт тот, кто быстрее.** Но если кто-то ждёт дольше 1 мс, ключ отдадут ему прямо в руки.',
    box: mutex, lanes: [{ title: person.v, cell: hand, lines: [['f', 'for range 1000 {'], ['lv', '  mu.Lock()'], ['cv', '  countMoney()'], ['uv', '  mu.Unlock()'], ['e', '}']] }, { title: person.b, cell: hand, lines: deposit('b', 30) }],
    start: { a: ['run', ['cv'], KEY], b: ['wait', ['lb']], cells: ['', '150 ₽'], state: '9', sema: 'G2', tag: 'закрыт' },
    list: [
      { cap: 'Вера внутри, считает деньги. Борис спит у двери.', deep: '`state` = 9: закрыт (1) и один спит (8).' },
      { cap: 'Вера повесила ключ, и `Unlock` разбудил Бориса.', deep: '`state` = 2. Борис пока только в очереди на запуск: до ядра ему ещё нужно добраться.', a: ['run', ['uv']], b: ['ready', ['lb']], cells: [KEY, '150 ₽'], state: '2', sema: '', tag: 'открыт', fly: ['a', 'cell0', KEY] },
      { cap: 'А Вера уже на ядре. Она начала новый круг и забрала ключ первой.', deep: '`CAS`, `state` 2 → 3. Так задумано: отдать ключ тому, кто уже бежит, быстрее, чем ждать разбуженного.', a: ['run', ['lv'], KEY], cells: ['', '150 ₽'], state: '3', tag: 'закрыт', fly: ['cell0', 'a', KEY] },
      { cap: 'Борис добежал, а дверь закрыта. Он засыпает снова, но теперь **первым** в очереди, а не последним.', deep: '`state` 3 → 9. Кто уже ждал, встаёт в начало: `queueLifo = true`.', a: ['run', ['cv'], KEY], b: ['wait', ['lb']], state: '9', sema: 'G2' },
      { cap: '**Угадай:** Вера крутит цикл без остановки. Борис может ждать так вечно?', ask: true },
      { cap: 'Нет. Он снова проснулся, снова опоздал, но ждёт уже **дольше 1 мс** — и включает режим голодания.', deep: '`state` = 13: закрыт (1), голодание (4), один спит (8).', state: '13' },
      { cap: 'Правила сменились: Вера не вешает ключ на крючок, а отдаёт его Борису **прямо в руки**.', deep: '`Semrelease` с `handoff`: Борис запускается сразу, на её месте. Новички сейчас ключ не хватают, а встают в хвост.', a: [['ready', '⏰ уступила ядро'], ['uv']], b: ['run', ['lb'], KEY], state: '1', sema: '', fly: ['a', 'b', KEY], tone: 'go' },
      { cap: 'Борис был последним в очереди и сразу выключил голодание. Теперь у двери спит Вера.', deep: '`state` = 9. Обычный режим намного быстрее, поэтому он возвращается сразу, как только очередь кончилась или очередной ждал меньше 1 мс.', a: ['wait', ['lv']], b: ['run', ['ib'], KEY], state: '9', sema: 'G3', cells: ['', '180 ₽'] }
    ]
  }),
  'mutex-forgot': share({
    title: 'Забыли Unlock', about: 'Аня хочет взять 50 ₽, а сейф пустой. Функция выходит раньше времени. Что с ключом?',
    hook: '**`Lock`, и сразу строкой ниже — `defer Unlock`.** Тогда ключ вернётся на крючок при любом выходе из функции.',
    box: mutex,
    tabs: [
      {
        tab: 'Без defer',
        lanes: [{ title: person.a, cell: hand, lines: [['la', 'mu.Lock()'], ['if', 'if balance < amount {'], ['ret', '  return errEmpty'], ['x', '}'], ['ia', 'balance -= amount'], ['ua', 'mu.Unlock()']] }, { title: person.b, cell: hand, lines: deposit('b', 30) }],
        start: { a: ['run', ['la'], KEY], b: [['away', 'подходит']], cells: ['', '0 ₽'], state: '1', sema: '', tag: 'закрыт' },
        list: [
          { cap: 'Аня взяла ключ и вошла.', deep: '`state` = 1.', fly: ['cell0', 'a', KEY] },
          { cap: 'Денег не хватает, и функция выходит через `return`. До `mu.Unlock()` дело не дошло.', a: ['run', ['if', 'ret'], KEY], tone: 'stop' },
          { cap: '**Угадай:** Аня ушла. Борис принёс 30 ₽ и дошёл до `mu.Lock()`. Что с ним будет?', ask: true, a: [['done', '✓ ушла'], [], KEY], b: ['run', ['lb']] },
          { cap: 'Заснёт навсегда: ключ Аня унесла с собой. И так каждый, кто подойдёт к сейфу.', deep: 'Сервис не упадёт. `all goroutines are asleep - deadlock!` рантайм пишет, только когда спят **все**. Ищут по дампу: толпа в `[sync.Mutex.Lock]`.', b: ['wait', ['lb']], state: '25', sema: 'G2 +2', tone: 'stop' }
        ]
      },
      {
        tab: 'С defer',
        lanes: [{ title: person.a, cell: hand, lines: [['la', 'mu.Lock()'], ['df', 'defer mu.Unlock()'], ['if', 'if balance < amount {'], ['ret', '  return errEmpty'], ['x', '}'], ['ia', 'balance -= amount']] }, { title: person.b, cell: hand, lines: deposit('b', 30) }],
        start: { a: ['run', ['la', 'df'], KEY], b: [['away', 'подходит']], cells: ['', '0 ₽'], state: '1', sema: '', tag: 'закрыт' },
        list: [
          { cap: 'Та же Аня и тот же пустой сейф. Но сразу после `Lock` стоит `defer mu.Unlock()`.', deep: '`state` = 1.', fly: ['cell0', 'a', KEY] },
          { cap: 'Денег не хватает, `return` — и `defer` сам вешает ключ на место.', deep: 'Сработает на любом выходе: и на раннем `return`, и на панике.', a: ['run', ['if', 'ret', 'df']], cells: [KEY, '0 ₽'], state: '0', tag: 'открыт', fly: ['a', 'cell0', KEY], tone: 'go' },
          { cap: 'Борис спокойно берёт ключ и кладёт свои 30 ₽.', deep: 'Цена `defer`: ключ держат до конца функции. Долгую работу, например запрос по сети, под замком не делают.', a: [['done', '✓ ушла']], b: ['run', ['lb', 'ib'], KEY], cells: ['', '30 ₽'], state: '1', tag: 'закрыт', fly: ['cell0', 'b', KEY] }
        ]
      }
    ]
  }),
  'mutex-lab': {
    type: 'lab', model: 'mutex', title: 'Попробуй сам: ты — планировщик', about: 'Ты решаешь, кто добежит до замка первым: разбуженный или новичок. Числа `state` — такие же, как у настоящего `sync.Mutex`.',
    hook: '**`state` — одно число:** 1 — закрыт (`locked`), 2 — одного уже разбудили (`woken`), 4 — голодание (`starving`), и по 8 за каждого спящего.',
    hello: 'Нажми `Lock`: придёт новая горутина. Когда у замка появится очередь, попробуй усыпить разбуженного дважды подряд.',
    box: { title: 'Мьютекс mu', code: 'state', where: '', role: 'filter', cells: 4, labels: ['waiters\n× 8', 'starving\n4', 'woken\n2', 'locked\n1'], queues: ['state', 'ждёт'] },
    ops: ['Lock', 'Unlock', 'Добежал', '+1 мс'],
    left: ['Владелец', 'mu.Lock()', [['lock-fast', '`state` = 0 → `CAS`, вошёл'], ['lock-barge', 'кто-то разбужен → проскочил'], ['lock-park', 'закрыт → в `sema` и спать']]],
    right: ['Спят', 'mu.Unlock()', [['unlock-free', 'никто не спит → готово'], ['unlock-wake', 'спят → разбудить первого'], ['unlock-handoff', 'голодание → ключ прямо в руки']]],
    goals: [
      { text: 'Усыпи горутину и разбуди её', events: ['unlock-wake'] },
      { text: 'Проскочи без очереди, пока разбуженный бежит', events: ['lock-barge'] },
      { text: 'Включи режим голодания', events: ['woken-starve'] },
      { text: 'Дождись, чтобы ключ отдали прямо в руки', events: ['unlock-handoff'] }
    ]
  },

  /* ---------- select: a waiter between the kitchen and the bar ---------- */
  'select-both': share({
    title: 'select: готово в двух окнах сразу', about: 'Официант стоит между кухней и баром и берёт заказ там, где готово. Каждое окно — канал с местом на один заказ.',
    hook: '**Готово несколько веток — `select` берёт случайную.** Поэтому ни один канал не может забить остальные.',
    box: windows('make(chan string, 1)', 2), lanes: [{ title: '🛎️ Официант · G1', cell: 'в руках', lines: selectBoth }, { title: '🧑‍🍳 Кухня и бар · G2', lines: orders }],
    start: { a: ['run', ['s']], b: [['away', 'поставили']], cells: ['🍜', '🍵'], tag: 'открыты' },
    list: [
      { cap: 'Суп готов, и чай готов. Официант подошёл к `select`.', deep: 'Обе ветки можно выполнить прямо сейчас, спать не придётся.' },
      { cap: '**Угадай:** готовы обе ветки. Сработает верхняя, потому что она первая?', ask: true },
      { cap: 'Нет, случайная. Порядок веток в коде ничего не значит: сейчас выпал бар.', deep: '`selectgo` каждый раз тасует ветки и берёт первую готовую уже из перемешанного списка.', a: ['run', ['c2', 'p2'], '🍵'], cells: ['🍜', ''], fly: ['cell1', 'a', '🍵'] },
      { cap: '🍜 никуда не делся: он дождётся следующего `select`.', deep: 'Живой прогон: из 1 000 000 `select`, где готовы обе ветки, верхняя сработала 499 626 раз.', a: ['run', ['e'], '🍵'] }
    ]
  }),
  'select-sleep': share({
    title: 'select: спит сразу в двух очередях', about: 'Те же кухня и бар, но полок больше нет, и пока ничего не готово.',
    hook: '**Спящий `select` стоит во всех очередях сразу.** Разбудил один канал — из остальных он вычёркивает себя сам.',
    box: windows('make(chan string)', 2), lanes: [{ title: '🛎️ Официант · G1', cell: 'стек', lines: selectBoth }, { title: '🧑‍🍳 Кухня G2, бар G3', cell: 'стек', lines: [['k', 'go func() { kitchen <- "soup" }()'], ['b', 'go func() { bar <- "tea" }()']] }],
    start: { a: ['run', ['s']], b: [['away', 'готовит']], cells: ['', ''], tag: 'открыты' },
    list: [
      { cap: 'Окна пустые. Официант дошёл до `select`.' },
      { cap: '**Угадай:** брать нечего. Где он уснёт: у кухни или у бара?', ask: true },
      { cap: 'Сразу в обеих очередях. Кто первым принесёт заказ, тот и разбудит.', deep: 'По одному `sudog` на ветку: одна горутина стоит в двух `recvq`. В дампе это `[select]`.', a: ['wait', ['c1', 'c2']], kitchen: 'G1', bar: 'G1' },
      { cap: 'Чай готов раньше. Бар увидел в своей очереди спящего и отдал 🍵 прямо ему в стек.', deep: 'Тот же `sendDirect`. Приди кухня и бар одновременно, победил бы один: спор решает `CAS` на `selectDone`.', a: ['ready', ['c2'], '🍵'], b: ['run', ['b'], gone('🍵')], bar: '', fly: ['b', 'a', '🍵'] },
      { cap: 'Проснувшись, официант первым делом вычёркивает себя из очереди кухни.', deep: 'Иначе кухня отдала бы суп тому, кто уже ушёл. Этим занят `dequeueSudoG`.', a: ['run', ['c2', 'p2'], '🍵'], kitchen: '' }
    ]
  }),
  'select-default': share({
    title: 'select с default: заглянул и ушёл', about: 'Официант не хочет ждать. Нет заказа — пойдёт протирать стол.',
    hook: '**`default` — «заглянуть, но не ждать».** В цикле без паузы такой `select` крутится вхолостую и съедает целое ядро.',
    box: { title: 'Канал kitchen', code: 'make(chan string)', where: 'hchan в куче', role: 'src', cells: 0, none: 'буфера нет: из стека в стек', queues: ['sendq', 'recvq'] },
    lanes: [{ title: '🛎️ Официант · G1', cell: 'стек', lines: [['s', 'select {'], ['c1', 'case dish := <-kitchen:'], ['p1', '  serve(dish)'], ['d', 'default:'], ['t', '  cleanTable()'], ['e', '}']] }, { title: '🧑‍🍳 Повар · G2', cell: 'стек', lines: [['k', 'kitchen <- "soup"']] }],
    start: { a: ['run', ['s']], b: [['away', 'готовит']], cells: [], tag: 'открыт' },
    list: [
      { cap: 'Окно пустое. Но у этого `select` есть ветка `default`.' },
      { cap: '**Угадай:** официант заснёт у окна?', ask: true },
      { cap: 'Нет: `default` значит «никого не жду». Он пошёл протирать стол.', deep: 'Ради одной ветки и `default` компилятор не зовёт `selectgo`. Это обычное чтение с пометкой «не спать»: `selectnbrecv`.', a: ['run', ['d', 't']] },
      { cap: '🍜 готов, а у окна никого. Теперь засыпает повар: официант в очередь не вставал.', deep: 'Повар стоит в `sendq`, как у обычного канала.', b: ['wait', ['k'], '🍜'], sendq: 'G2 🍜' },
      { cap: 'Официант заглянул ещё раз, и теперь ветка с кухней готова.', deep: 'Для `select` «готово» — это и спящий отправитель, а не только блюдо в буфере.', a: ['run', ['c1', 'p1'], '🍜'], b: ['ready', ['k'], gone('🍜')], sendq: '', fly: ['b', 'a', '🍜'], tone: 'go' }
    ]
  }),

  /* ---------- WaitGroup: a guide, a bus and two tourists ---------- */
  'wg-wait': share({
    title: 'WaitGroup: автобус ждёт всех', about: 'Экскурсия. Гид выпускает двоих погулять и ждёт у автобуса, пока оба не вернутся.',
    hook: '**`WaitGroup` — счётчик, у которого можно спать.** Последний `Done` будит всех, кто ждал нуля.',
    box: group, lanes: [{ title: guide, lines: [['add', 'wg.Add(2)'], ['g1', 'go tour(&wg)'], ['g2', 'go tour(&wg)'], ['w', 'wg.Wait()'], ['l', 'leave()']] }, { title: '🚶 Туристы · G2 и G3', lines: [['d', 'defer wg.Done()'], ['k', 'walk()']] }],
    start: { a: ['run', ['add', 'g1', 'g2']], b: ['run', ['k']], cells: ['2', '0'], sema: '' },
    list: [
      { cap: 'Гид сразу записывает: ждём двоих. `Add` стоит **до** `go`, чтобы счётчик был готов раньше туристов.', deep: 'Счётчик и число ждущих — две половины одного 64-битного слова. Их меняет одна атомарная операция.' },
      { cap: 'Туристы гуляют. Гид дошёл до `wg.Wait()`: счётчик не ноль, и он засыпает.', deep: '`CAS(state, state+1)`: ждущих стал один. В дампе это `[sync.WaitGroup.Wait]`.', a: ['wait', ['w']], cells: ['2', '1'], sema: 'G1' },
      { cap: 'Один вернулся, `Done` вычел единицу. Второй ещё гуляет, гид спит дальше.', deep: '`Done()` — это просто `Add(-1)`. Уйти ниже нуля нельзя: паника `negative WaitGroup counter`.', b: ['run', ['d']], cells: ['1', '1'] },
      { cap: '**Угадай:** последний турист выполняет `Done`. Кто разбудит гида?', ask: true },
      { cap: 'Сам этот турист. Кто довёл счётчик до нуля, тот и будит всех, кто ждал.', deep: '`state` обнуляется целиком, и `Semrelease` вызывают по разу на каждого ждущего.', a: ['ready', ['w']], cells: ['0', '0'], sema: '', tone: 'go' },
      { cap: 'Все в сборе, автобус уехал.', deep: 'Всё, что туристы записали до `Done`, гид после `Wait` обязательно увидит.', a: ['run', ['l']], b: ['done'] }
    ]
  }),
  'wg-late': share({
    title: 'WaitGroup: автобус уехал без туриста', about: 'Самая частая ошибка с `WaitGroup`: `Add` стоит внутри горутины.',
    hook: '**`Add` — до `go`, а лучше сразу `wg.Go`.** Иначе `Wait` может увидеть ноль раньше, чем горутина запишется.',
    box: group,
    tabs: [
      {
        tab: 'Add внутри',
        lanes: [{ title: guide, lines: [['w', 'wg.Wait()'], ['l', 'leave()']] }, { title: '🚶 Турист · G2', lines: [['a', 'wg.Add(1)'], ['d', 'defer wg.Done()'], ['k', 'walk()']] }],
        start: { a: ['run', ['w']], b: [['away', 'ещё не запущен']], cells: ['0', '0'], sema: '' },
        list: [
          { cap: 'Гид выпустил туриста, но записаться тот должен сам: `Add` стоит внутри горутины.', deep: '`go` только ставит горутину в очередь. Когда она начнёт работать, никто не обещал.' },
          { cap: '**Угадай:** гид уже у `wg.Wait()`, а турист ещё не начал выполняться. Сколько гид прождёт?', ask: true },
          { cap: 'Нисколько. Счётчик 0, ждать некого, и автобус уехал.', deep: '`Wait` увидел ноль и вернулся, даже не засыпая.', a: ['run', ['l']], tone: 'stop' },
          { cap: 'Только теперь турист начал работать и записался. Автобуса уже нет.', deep: 'С Go 1.25 это ловит `go vet`: `WaitGroup.Add called from inside new goroutine`. Но только если `Add` — первая строка в `go func() {…}`.', a: ['done'], b: ['run', ['a', 'd', 'k']], cells: ['1', '0'], tone: 'stop' }
        ]
      },
      {
        tab: 'wg.Go',
        lanes: [{ title: guide, lines: [['g', 'wg.Go(walk)'], ['w', 'wg.Wait()'], ['l', 'leave()']] }, { title: '🚶 Турист · G2', lines: [['k', 'walk()']] }],
        start: { a: ['run', ['g']], b: [['away', 'ещё не запущен']], cells: ['1', '0'], sema: '' },
        list: [
          { cap: '`wg.Go` записывает туриста **до** того, как выпустить. Перепутать порядок уже нельзя.', deep: 'Внутри то же самое: `wg.Add(1)`, потом `go`, а в горутине отложенный `wg.Done()`. Появился в Go 1.25.' },
          { cap: 'Гид видит в счётчике 1 и засыпает.', a: ['wait', ['w']], b: ['run', ['k']], cells: ['1', '1'], sema: 'G1' },
          { cap: 'Турист вернулся, гид проснулся, едут вместе.', deep: 'Если `walk` упадёт с паникой, `wg.Go` её не проглотит: программа упадёт, как и с обычным `go`.', a: ['run', ['l']], b: ['done'], cells: ['0', '0'], sema: '', tone: 'go' }
        ]
      }
    ]
  }),

  /* ---------- RWMutex: a rate board ---------- */
  'rw-queue': share({
    title: 'RWMutex: читатели вместе, писатель один', about: 'Табло с курсом евро. Смотреть могут все сразу, а менять — только один и без зрителей.',
    hook: '**Читатели входят вместе, писатель — один.** Пришёл писатель — новые читатели ждут за ним.',
    box: board, lanes: [{ title: '👀 Читатели G1, G2', lines: [['r', 'rw.RLock()'], ['s', 'show(rate)'], ['ru', 'rw.RUnlock()']] }, { title: '✍️ Писатель · G3', lines: rateWriter }],
    start: { a: ['run', ['s']], b: [['away', 'подходит']], cells: ['2', '0'], tag: 'читают' },
    list: [
      { cap: 'Двое смотрят на табло одновременно. Читатели друг другу не мешают.', deep: '`RLock` — один атомарный `Add(1)`. Число положительное, значит писателя нет и можно входить.' },
      { cap: 'Писатель хочет поменять курс. Он засыпает и ждёт именно этих двоих.', deep: '`Lock` вычел из `readerCount` 2³⁰. Число стало отрицательным, и это знак «писатель здесь».', b: ['wait', ['l']], cells: ['2 − 2³⁰', '2'], writerSem: 'G3', tag: 'ждёт писатель' },
      { cap: '**Угадай:** на табло всё ещё смотрят двое. Приходит третий читатель, G4. Его пустят?', ask: true },
      { cap: 'Нет: писатель уже ждёт, и новички встают **за ним**. Иначе при потоке читателей он не дождался бы никогда.', deep: '`Add(1)` вернул число меньше нуля — значит, спать в `readerSem`.', cells: ['3 − 2³⁰', '2'], readerSem: 'G4' },
      { cap: 'Двое досмотрели и ушли. Последний из них разбудил писателя.', deep: '`RUnlock` увидел минус и уменьшает `readerWait`: 2, 1, 0 — пора будить.', a: ['run', ['ru']], b: ['ready', ['l']], cells: ['1 − 2³⁰', '0'], writerSem: '' },
      { cap: 'Писатель у табло один и меняет курс.', deep: 'G4 всё это время спит и увидит уже новый курс.', a: [['wait', '⏸ G4 спит'], ['r']], b: ['run', ['w']], tag: 'пишут' },
      { cap: 'Писатель вышел и впустил **сразу всех**, кто ждал.', deep: '`readerCount` + 2³⁰ = 1: столько раз и позвали `Semrelease`.', a: [['run', '▶ G4 читает'], ['s']], b: ['run', ['u']], cells: ['1', '0'], readerSem: '', tag: 'читают', tone: 'go' }
    ]
  }),
  'rw-recursive': share({
    title: 'RLock внутри RLock: дедлок', about: 'Функция с `RLock` вызывает другую, а та берёт `RLock` ещё раз. Месяцами всё работает, а потом сервис встаёт.',
    hook: '**`RLock` внутри `RLock` — бомба.** Она взрывается, когда между ними приходит писатель.',
    box: board, lanes: [{ title: '👀 Отчёт · G1', lines: [['r1', 'rw.RLock()'], ['d1', 'defer rw.RUnlock()'], ['t', 'total()'], ['', ''], ['r2', 'rw.RLock()'], ['d2', 'defer rw.RUnlock()']] }, { title: '✍️ Писатель · G2', lines: rateWriter }],
    start: { a: ['run', ['r1', 'd1']], b: [['away', 'подходит']], cells: ['1', '0'], tag: 'читают' },
    list: [
      { cap: 'Отчёт взял `RLock` и сейчас вызовет `total()`. А внутри `total` — ещё один `RLock`.', deep: 'Пока писателей нет, это проходит: счётчик просто станет 2.' },
      { cap: 'Но ровно в этот миг пришёл писатель. Он засыпает и ждёт, когда читатель выйдет.', deep: '`readerCount` отрицательный: новых читателей больше не пускают.', a: ['run', ['t']], b: ['wait', ['l']], cells: ['1 − 2³⁰', '1'], writerSem: 'G2', tag: 'ждёт писатель' },
      { cap: '**Угадай:** теперь отчёт внутри `total` выполняет второй `RLock`. Что будет?', ask: true, a: ['run', ['r2']] },
      { cap: 'Он встанет **за писателем**. Писатель ждёт читателя, читатель ждёт писателя: никто не проснётся.', deep: 'Замок не знает, что это тот же самый читатель. Документация прямо говорит: рекурсивно брать `RLock` нельзя.', a: ['wait', ['r2']], cells: ['2 − 2³⁰', '1'], readerSem: 'G1', tone: 'stop' }
    ]
  }),

  /* ---------- Once: a coffee machine ---------- */
  'once-do': share({
    title: 'Once: машину греют один раз', about: 'Утром кофемашину надо разогреть, один раз на всех. Аня и Борис подошли почти одновременно.',
    hook: '**`Do` вернулся — значит, всё готово.** Функцию выполнил один, остальные дождались конца.',
    box: { title: 'Once once', code: 'sync.Once', where: 'done и мьютекс m', role: 'filter', cells: 2, labels: ['done', 'ключ m'], queues: ['спит у m|lock'] },
    lanes: [{ title: person.a, cell: hand, lines: [['do1', 'once.Do(warmUp)'], ['p1', 'pour()']] }, { title: person.b, cell: hand, lines: [['do2', 'once.Do(warmUp)'], ['p2', 'pour()']] }],
    start: { a: ['run', ['do1'], KEY], b: [['away', 'подходит']], cells: ['false', ''], tag: 'не готово' },
    list: [
      { cap: 'Аня первая. `done` ещё `false`, она берёт ключ и греет машину.', deep: 'Медленный путь `doSlow`: взять `m`, ещё раз проверить `done`, выполнить функцию.', fly: ['cell1', 'a', KEY] },
      { cap: '**Угадай:** машина ещё греется, а Борис тоже вызывает `once.Do`. Он вернётся сразу?', ask: true, b: ['run', ['do2']] },
      { cap: 'Нет, он спит, пока Аня не закончит. Иначе он налил бы кофе из холодной машины.', deep: 'Поэтому внутри мьютекс, а не один `CAS`: проигравший `CAS` вернулся бы слишком рано.', b: ['wait', ['do2']], lock: 'G2' },
      { cap: 'Машина готова. Сначала `done` становится `true`, и только потом Аня отдаёт ключ.', deep: 'Два `defer` в обратном порядке: `done.Store(true)`, потом `m.Unlock()`.', a: ['run', ['do1']], b: ['ready', ['do2']], cells: ['true', KEY], lock: '', tag: 'готово', fly: ['a', 'cell1', KEY] },
      { cap: 'Борис взял ключ, увидел `done == true` и ничего греть не стал.', deep: 'Вторая проверка под замком нужна именно для него.', a: ['run', ['p1']], b: ['run', ['do2'], KEY], cells: ['true', ''], fly: ['cell1', 'b', KEY] },
      { cap: 'Дальше все проходят мимо замка: увидели `true` и сразу наливают.', deep: 'Быстрый путь — одно атомарное чтение `done`. Мьютекс больше никто не трогает.', a: ['done'], b: ['run', ['p2']], cells: ['true', KEY], tone: 'go' }
    ]
  }),
  'once-panic': share({
    title: 'Once: функция упала, а повтора не будет', about: 'Греем машину, а воды нет: `warmUp` падает с паникой. Что увидит следующий?',
    hook: '**Для `Once` паника — тоже «сделано».** Нужен результат или ошибка каждому — бери `sync.OnceValue`.',
    box: { title: 'Once', code: 'sync.Once', where: 'done и мьютекс m', role: 'filter', cells: 1, labels: ['done'], queues: [] },
    tabs: [
      {
        tab: 'sync.Once',
        lanes: [{ title: person.a, lines: [['do1', 'once.Do(warmUp)'], ['p1', 'pour()']] }, { title: person.b, lines: [['do2', 'once.Do(warmUp)'], ['p2', 'pour()']] }],
        start: { a: ['run', ['do1']], b: [['away', 'подходит']], cells: ['false'] },
        list: [
          { cap: 'Аня греет машину: `warmUp` работает внутри `Do`.' },
          { cap: 'Воды нет, и `warmUp` падает с паникой. Аня её увидела.', deep: '`done.Store(true)` стоит в `defer`, поэтому выполнится и при панике.', a: [['fail', '💥 паника'], ['do1']], cells: ['true'], tone: 'stop' },
          { cap: '**Угадай:** через минуту Борис тоже вызывает `once.Do(warmUp)`. Попробуют ещё раз?', ask: true, b: ['run', ['do2']] },
          { cap: 'Нет. Для `Once` дело сделано: `Do` молча вернётся, и Борис нальёт кофе из неготовой машины.', deep: 'Отсюда `nil` вместо подключения к базе через минуту после старта.', b: [['fail', '⚠ не готово'], ['p2']], tone: 'stop' }
        ]
      },
      {
        tab: 'sync.OnceValue', box: { title: 'Машина machine', code: 'sync.OnceValue(heat)', where: 'помнит результат', role: 'filter', cells: 1, labels: ['done'], queues: [] },
        lanes: [{ title: person.a, lines: [['m1', 'temp := machine()'], ['q1', 'pourAt(temp)']] }, { title: person.b, lines: [['m2', 'temp := machine()'], ['q2', 'pourAt(temp)']] }],
        start: { a: ['run', ['m1']], b: [['away', 'подходит']], cells: ['false'] },
        list: [
          { cap: 'Здесь `machine` сделана через `sync.OnceValue(heat)`: она греет один раз и помнит результат.' },
          { cap: 'Та же беда: воды нет, паника. `OnceValue` её запомнил.', a: [['fail', '💥 паника'], ['m1']], cells: ['true'], tone: 'stop' },
          { cap: 'Борис получит ту же самую панику, а не тишину. Ошибку уже не пропустишь.', deep: '`OnceFunc`, `OnceValue` и `OnceValues` повторяют панику при каждом вызове. Но и они второй раз не пробуют.', b: [['fail', '💥 та же паника'], ['m2']], tone: 'stop' }
        ]
      }
    ]
  }),

  /* ---------- Cond: a cafe, one book of tables, a sofa and a bell ---------- */
  'cond-why': share({
    title: 'Cond: как ждать столик', about: 'Кафе, свободных столиков нет. Их число, `free`, записано в книге, а книга одна на всех: это мьютекс `book`. Функция `takeTable` берёт книгу, смотрит, есть ли столик, и отдаёт её. Как гостю дождаться столика?',
    hook: '**`Cond` — это диван и звонок.** Спишь, пока ничего не изменилось, и просыпаешься, когда позвали.',
    box: cafe,
    tabs: [
      {
        tab: 'Спрашивать без остановки', box: cafeWithoutBell,
        lanes: [{ title: guest, cell: 'в руках', lines: [['a1', 'for !takeTable() {'], ['a2', '}']] }, { title: '🛎️ Официант · G2', cell: 'в руках', lines: clearing.slice(0, 3) }],
        start: { a: ['run', ['a1'], BOOK], b: [['away', 'в зале']], cells: ['', '0'], sofa: '' },
        list: [
          { cap: 'Гость берёт книгу, видит 0, кладёт обратно — и тут же берёт снова.', fly: ['cell0', 'a', BOOK] },
          { cap: 'И так 32 миллиона раз в секунду. Ядро занято полностью, а столик от этого быстрее не освободится.', deep: 'Замер на M2 Pro. Вдобавок книга почти всё время в руках у гостя, и официанту труднее до неё добраться.', tone: 'stop' }
        ]
      },
      {
        tab: 'Спрашивать раз в секунду', box: cafeWithoutBell,
        lanes: [{ title: guest, cell: 'в руках', lines: [['b1', 'for !takeTable() {'], ['b2', '  time.Sleep(time.Second)'], ['b3', '}']] }, { title: '🛎️ Официант · G2', cell: 'в руках', lines: clearing.slice(0, 3) }],
        start: { a: [['wait', '⏸ гуляет'], ['b2']], b: [['away', 'в зале']], cells: [BOOK, '0'], sofa: '' },
        list: [
          { cap: 'Гость решил не мучить книгу: посмотрел и ушёл погулять на секунду.' },
          { cap: 'Столик освободился сразу, но гость об этом не знает и гуляет дальше.', deep: 'Спрашивать чаще — тратить ядро. Реже — поздно замечать. Удачного числа здесь нет.', b: ['run', ['jl', 'jf', 'ju']], cells: [BOOK, '1'], tone: 'stop' }
        ]
      },
      {
        tab: 'Cond',
        lanes: [{ title: guest, cell: 'в руках', lines: sitting('for') }, { title: '🛎️ Официант · G2', cell: 'в руках', lines: clearing }],
        start: { a: ['wait', ['w']], b: [['away', 'в зале']], cells: [BOOK, '0'], sofa: 'G1' },
        list: [
          { cap: 'Появились диван и звонок `bell` — это и есть `Cond`. Гость сел на диван и уснул: `Wait`. Пока он спит, ядро свободно и книга тоже.' },
          { cap: 'Столик освободился, официант позвонил: `Signal`. Гость проснулся сразу.', deep: 'Никто не крутится впустую и не опаздывает на секунду. Как `Wait` это делает — в следующей схеме.', a: ['ready', ['w']], b: ['run', ['js']], cells: [BOOK, '1'], sofa: '', tone: 'go' }
        ]
      }
    ]
  }),
  'cond-wait': share({
    title: 'Что делает Wait: отдал книгу, уснул, взял снова', about: 'То же кафе, теперь по шагам. Книга — мьютекс `book`, число свободных столиков — переменная `free` под ним, звонок `bell` — это `Cond`.',
    hook: '**`Wait` = отдал замок, уснул, проснулся, снова взял замок.** После него данные опять под замком.',
    box: cafe, lanes: [{ title: guest, cell: 'в руках', lines: sitting('for') }, { title: '🛎️ Официант · G2', cell: 'в руках', lines: clearing }],
    start: { a: ['run', ['l', 'f'], BOOK], b: [['away', 'в зале']], cells: ['', '0'], sofa: '' },
    list: [
      { cap: 'Гость взял книгу и видит: свободных столиков 0. Надо ждать.', deep: '`Cond` создают вместе с замком: `sync.NewCond(&book)`. Сам он ничего не знает о столиках.', fly: ['cell0', 'a', BOOK] },
      { cap: '**Угадай:** гость садится ждать прямо с книгой в руках. Что пойдёт не так?', ask: true },
      { cap: 'Официант не сможет записать, что столик освободился. Поэтому `Wait` сначала **возвращает книгу**, а уже потом усыпляет гостя.', deep: 'Сначала номерок, потом `book.Unlock()` и сон. Поэтому звонок, который прозвенел до сна, не потеряется.', a: ['wait', ['w']], cells: [BOOK, '0'], sofa: 'G1', fly: ['a', 'cell0', BOOK] },
      { cap: 'Столик освободился. Официант берёт книгу и пишет: 1.', deep: 'Дальше он позовёт одного гостя: `Signal`. Всех сразу разбудил бы `Broadcast`.', b: ['run', ['jl', 'jf'], BOOK], cells: ['', '1'], fly: ['cell0', 'b', BOOK] },
      { cap: 'Кладёт книгу и звонит. `Signal` будит одного — того, кто ждёт дольше всех.', deep: 'Если номерков никто не брал, звонок пропадёт. Держать замок для `Signal`, в отличие от Java, не обязательно.', a: ['ready', ['w']], b: ['run', ['ju', 'js']], cells: [BOOK, '1'], sofa: '', fly: ['b', 'cell0', BOOK] },
      { cap: 'Гость проснулся, но `Wait` ещё не закончился: сначала он **снова берёт книгу**.', deep: 'Последнее действие `Wait` — `book.Lock()`. Если книга занята, гость подождёт её, как все.', a: ['run', ['w'], BOOK], b: ['done'], cells: ['', '1'], fly: ['cell0', 'a', BOOK] },
      { cap: 'Проверил ещё раз: столик есть. Записал «0 свободных», отдал книгу и сел.', deep: 'Проверка и запись — под одним замком, поэтому столик никто не перехватит.', a: ['run', ['f', 'd', 'u']], cells: [BOOK, '0'], fly: ['a', 'cell0', BOOK], tone: 'go' }
    ]
  }),
  'cond-for': share({
    title: 'Почему Wait стоит в цикле for', about: 'Гостя разбудили, но пока он шёл к книге, в кафе вошёл новичок. Одно слово в коде решает, чем это кончится.',
    hook: '**Звонок значит «посмотри ещё раз», а не «столик твой».** Поэтому проверка стоит в цикле.',
    box: cafe,
    tabs: [
      {
        tab: 'if — ошибка',
        lanes: [{ title: guest, cell: 'в руках', lines: sitting('if') }, { title: '🏃 Новичок · G3', cell: 'в руках', lines: [['n', 'takeTable()']] }],
        start: { a: ['ready', ['w']], b: [['away', 'входит']], cells: [BOOK, '1'], sofa: '' },
        list: [
          { cap: 'Столик освободился, звонок прозвенел. G1 разбужен, но до книги ещё не дошёл.' },
          { cap: 'Тут вошёл G3. Он уже на ногах, поэтому взял книгу первым и занял столик.', deep: 'Разбуженный спорит за замок наравне со всеми. Никакой брони звонок не даёт.', b: ['run', ['n']], cells: [BOOK, '0'] },
          { cap: '**Угадай:** G1 наконец взял книгу. Но проверка `if` осталась позади, до сна. Что он запишет?', ask: true, a: ['run', ['w'], BOOK], b: ['done'], cells: ['', '0'] },
          { cap: '«Свободно: −1». За одним столиком теперь двое.', deep: 'Прогон на живом Go это подтвердил: `free` стал −1.', a: ['run', ['d'], BOOK], cells: ['', '−1'], tone: 'stop' }
        ]
      },
      {
        tab: 'for — правильно',
        lanes: [{ title: guest, cell: 'в руках', lines: sitting('for') }, { title: '🏃 Новичок · G3', cell: 'в руках', lines: [['n', 'takeTable()']] }],
        start: { a: ['ready', ['w']], b: ['done'], cells: [BOOK, '0'], sofa: '' },
        list: [
          { cap: 'Та же история: G1 разбужен, а столик уже занял новичок.' },
          { cap: 'G1 взял книгу, и `for` заставляет его проверить ещё раз. Столиков 0.', a: ['run', ['f'], BOOK], cells: ['', '0'], fly: ['cell0', 'a', BOOK] },
          { cap: 'Он снова отдаёт книгу и садится на диван. Никто никому не помешал.', deep: 'Поэтому документация просит вызывать `Wait` только в цикле.', a: ['wait', ['w']], cells: [BOOK, '0'], sofa: 'G1', fly: ['a', 'cell0', BOOK], tone: 'go' }
        ]
      }
    ]
  }),

  /* ---------- atomic: visitors and the last ticket ---------- */
  'atomic-add': share({
    title: 'atomic: счётчик без замка', about: 'Два турникета, один счётчик посетителей. Помнишь, как без мьютекса пропали деньги? Здесь ничего не пропадёт.',
    hook: '**`Add` читает, прибавляет и записывает одной инструкцией.** Влезть посередине невозможно, поэтому и замок не нужен.',
    box: { title: 'Счётчик visits', code: 'atomic.Int64', where: '8 байт', role: 'src', cells: 1, queues: [] },
    lanes: [{ title: '🚪 Вход А · G1', lines: [['v1', 'visits.Add(1)']] }, { title: '🚪 Вход Б · G2', lines: [['v2', 'visits.Add(1)']] }],
    start: { a: ['run', ['v1']], b: ['run', ['v2']], cells: ['0'] },
    list: [
      { cap: 'Оба входа одновременно прибавляют единицу.', deep: 'Это не три действия, как `x += 1`, а одна инструкция: `LDADDAL` на современном arm64, `LOCK XADDQ` на amd64.' },
      { cap: '**Угадай:** оба пришли в одно и то же мгновение. Чьё прибавление может пропасть?', ask: true },
      { cap: 'Ничьё. Процессор пропускает их по одному: сначала вход А получает 1.', deep: 'Ядро забирает себе всю строку кэша со счётчиком, и второе ядро ждёт, пока её отдадут.', cells: ['1'], fly: ['v1', 'cell0', '1'] },
      { cap: 'Потом вход Б получает 2. Никто не спал, планировщик не понадобился.', deep: 'Живой прогон: 8 горутин по 25 000 прибавлений — ровно 200 000.', a: ['done'], cells: ['2'], fly: ['v2', 'cell0', '2'], tone: 'go' },
      { cap: 'Но так защищено **одно число**. Два связанных поля двумя `Add` вместе не поменять: для них обычно берут мьютекс.', deep: 'Между двумя атомарными операциями другая горутина может увидеть половину изменения.', b: ['done'] }
    ]
  }),
  'atomic-cas': share({
    title: 'CAS: последний билет', about: 'Остался один билет, а покупателей двое. `CompareAndSwap` продаёт его ровно одному.',
    hook: '**CAS: «поменяй, если там всё ещё то, что я видел».** Не совпало — ничего не записано, решай, что делать дальше.',
    box: { title: 'Билеты tickets', code: 'atomic.Int64', where: '8 байт', role: 'src', cells: 1, queues: [] },
    lanes: [{ title: person.a, cell: 'стек `n`', lines: buying('a') }, { title: person.b, cell: 'стек `n`', lines: buying('b') }],
    start: { a: ['run', ['la'], '1'], b: ['run', ['lb'], '1'], cells: ['1'], tag: 'в продаже' },
    list: [
      { cap: 'Аня и Борис посмотрели одновременно: билет есть, один.', deep: '`Load` — просто чтение. Каждый запомнил 1 у себя на стеке.' },
      { cap: 'Аня первой дошла до `CompareAndSwap(1, 0)`: «если там всё ещё 1, поставь 0». Совпало.', deep: 'Сравнить и записать — одна инструкция: `CASAL` на современном arm64, `LOCK CMPXCHGQ` на amd64.', a: ['run', ['ca'], '1'], cells: ['0'], fly: ['a', 'cell0', '1 → 0'], tone: 'go', tag: 'продан' },
      { cap: '**Угадай:** Борис всё ещё помнит 1 и тоже делает `CompareAndSwap(1, 0)`. Билет продадут дважды?', ask: true, b: ['run', ['cb'], '1'] },
      { cap: 'Нет: он ждал 1, а там уже 0. Ничего не записано, вернулся `false`.', deep: 'Ошибки в этом нет: `CAS` честно сказал «пока ты думал, всё изменилось».', a: ['done'], b: ['run', ['cb'], '1'], fly: ['cell0', 'b', 'false'], tone: 'stop' }
    ]
  }),

  /* ---------- context: a taxi order ---------- */
  'ctx-cancel': share({
    title: 'context: клиент передумал', about: 'Клиент заказал такси, сервис ищет машину. Клиент отменяет заказ — поиск должен остановиться.',
    hook: '**Отмена — это закрытый канал.** `close` будит всех, кто смотрит в `Done()`; кто не смотрит, тот не узнает.',
    box: { title: 'Контекст ctx', code: 'cancelCtx', where: 'context', role: 'filter', cells: 2, labels: ['Done()', 'Err()'], queues: ['recvq Done|done'] },
    lanes: [{ title: '📱 Заказ · G1', lines: [['c', 'ctx, stop := context.WithCancel(top)'], ['g', 'go search(ctx, found)'], ['m', 'changeMind()'], ['st', 'stop()']] }, { title: '🚕 Поиск · G2', lines: [['s', 'select {'], ['c1', 'case car := <-found:'], ['p1', '  serve(car)'], ['r1', '  return nil'], ['c2', 'case <-ctx.Done():'], ['r2', '  return ctx.Err()'], ['e', '}']] }],
    start: { a: ['run', ['c', 'g']], b: [['away', 'в очереди на запуск']], cells: ['ещё нет', 'nil'], done: '', tag: 'жив' },
    list: [
      { cap: 'Заказ создан, поиск запущен. `ctx` передают первым аргументом во всё, что относится к этому заказу.', deep: 'Канал `Done` создаётся только при первом вызове `Done()`.' },
      { cap: 'Машин пока нет. Поиск спит в `select` сразу в двух очередях: у `found` и у `Done()`.', deep: 'По каналу `Done` никогда ничего не присылают, его только закрывают.', a: ['run', ['m']], b: ['wait', ['c1', 'c2']], cells: ['открыт', 'nil'], done: 'G2' },
      { cap: '**Угадай:** клиент передумал и вызвал `stop()`. Как об этом узнает спящий поиск?', ask: true, a: ['run', ['st']] },
      { cap: '`stop()` закрывает канал `Done`, а `close` будит сразу всех, кто в нём спит.', deep: 'Порядок внутри: записать `err`, закрыть `Done`, отменить детей. Поэтому после `Done` в `Err()` уже есть причина.', b: ['ready', ['c2']], cells: ['закрыт', 'Canceled'], done: '', tag: 'отменён' },
      { cap: 'Поиск проснулся, вернул `ctx.Err()` и освободил всё, что держал.', deep: '`context canceled` — отменили, `context deadline exceeded` — вышло время.', a: ['done'], b: ['run', ['c2', 'r2']], tone: 'go' },
      { cap: 'Отмена — это просьба. Горутина, которая не смотрит в `Done()`, продолжит работать как ни в чём не бывало.', deep: 'Остановить чужую горутину силой в Go нельзя.', b: ['done'] }
    ]
  }),

  /* ---------- Semaphore: a car park ---------- */
  'sem-park': share({
    title: 'Семафор: парковка на два места', about: 'Семафор в Go — это канал с буфером. Место в буфере — место на парковке: занял, уехал, освободил.',
    hook: '**Семафор — канал, в котором важны места, а не значения.** Отправил — занял место, прочитал — освободил.',
    box: { title: 'Канал places', code: 'make(chan struct{}, 2)', where: '112 байт', role: 'src', cells: 2, queues: ['sendq'] },
    lanes: [{ title: '🚗 Первые G1, G2', lines: parking('a') }, { title: '🚙 Третья · G3', lines: parking('b') }],
    start: { a: ['run', ['ea', 'sa']], b: [['away', 'подъезжает']], cells: ['🚗', '🚗'], sendx: 0, recvx: 0, tag: 'мест нет' },
    list: [
      { cap: 'Две машины заняли оба места, водители ушли за покупками: две горутины работают.', deep: '`struct{}{}` ничего не весит: буфер не занимает памяти, рантайм считает только `qcount`.' },
      { cap: '**Угадай:** подъехала третья и выполняет `places <- struct{}{}`. Что с ней будет?', ask: true, b: ['run', ['eb']] },
      { cap: 'Заснёт у шлагбаума: полный буфер, отправитель спит. Ограничение получилось само собой.', deep: 'Семафор на 2 места и на миллион мест весят одинаково: 112 байт.', b: ['wait', ['eb']], sendq: 'G3' },
      { cap: 'Первая вернулась и выехала: `<-places`. Место сразу досталось третьей.', deep: 'Тот же `recv`, что и у обычного канала: взял из буфера, положил спящего, разбудил.', a: ['run', ['la']], b: ['ready', ['eb']], cells: ['🚙', '🚗'], sendx: 1, recvx: 1, sendq: '' },
      { cap: 'Одновременно работают не больше двух, сколько бы машин ни приехало.', deep: 'Забудешь `<-places` на каком-нибудь выходе — место пропадёт навсегда, как ключ без `Unlock`.', a: [['run', '▶ G2 работает'], ['sa']], b: ['run', ['sb']], tone: 'go' }
    ]
  }),

  /* ---------- sync.Pool: paper cups and mugs ---------- */
  'pool-why': share({
    title: 'sync.Pool: стаканы и кружки', about: 'В кафе можно подавать чай в одноразовых стаканах, а можно в кружках. Разницу чувствует не гость, а уборщик — сборщик мусора.',
    hook: '**`Pool` — полка с многоразовыми кружками.** Он нужен, чтобы сборщик мусора приходил реже.',
    box: { title: 'Полка mugs', code: 'sync.Pool', where: 'кружки', role: 'filter', cells: 1, labels: ['на полке'], queues: ['уборок|gcs'] },
    tabs: [
      {
        tab: 'Одноразовые стаканы', box: { title: 'Ведро', code: 'куча', where: 'мусор', role: 'src', cells: 1, labels: ['стаканов в мусоре'], queues: ['уборок|gcs'] },
        lanes: [{ title: '🧍 Гости', cell: 'в руках', lines: [['n', 'c := new(cup)'], ['d', 'drink(c)']] }, cleaner],
        start: { a: ['run', ['n'], '🥤'], b: [['away', 'отдыхает']], cells: ['0'], gcs: '0' },
        list: [
          { cap: 'Каждому гостю новый стакан: `new(cup)`.', deep: '`drink` оставляет стакан в общей переменной, поэтому он уходит в кучу. Почему это важно — на последнем шаге вкладки «Кружки».' },
          { cap: 'Попил и выбросил. Следующему снова нужен новый.', a: ['run', ['d'], ['🥤', 'gone']], cells: ['1'], fly: ['a', 'cell0', '🥤'] },
          { cap: 'Ведро наполнилось, и приходит уборщик. Чем больше мусора, тем чаще он приходит и тем больше процессорного времени забирает у тебя.', deep: 'Живой прогон: миллион гостей — миллион стаканов по 4 КБ, 4,1 ГБ мусора и 1317 сборок.', b: ['run', ['gc']], cells: ['1 000 000'], gcs: '1317', tone: 'stop' }
        ]
      },
      {
        tab: 'Кружки',
        lanes: [{ title: '🧍 Гости', cell: 'в руках', lines: mugging('') }, cleaner],
        start: { a: ['run', ['g'], '☕️'], b: [['away', 'отдыхает']], cells: [''], gcs: '0' },
        list: [
          { cap: 'Полка пока пуста, и первому гостю делают новую кружку.', deep: '`Get` ничего не нашёл и вызвал `New` — функцию, которую ты дал пулу.' },
          { cap: 'Попил и вернул на полку: `Put`.', a: ['run', ['p'], ['☕️', 'gone']], cells: ['☕️'], fly: ['a', 'cell0', '☕️'] },
          { cap: 'Следующий берёт ту же кружку. Мусора нет, уборщик отдыхает.', deep: 'Тот же миллион гостей, один за другим: хватило одной кружки, и ни одной сборки мусора.', a: ['run', ['g'], '☕️'], cells: [''], fly: ['cell0', 'a', '☕️'], tone: 'go' },
          { cap: 'А если стакан не выходит из рук гостя, мусора нет и без пула: он живёт на стеке. `Pool` нужен, только когда объект уходит в кучу.', deep: 'Тот же прогон, стакан остался внутри функции: 0 аллокаций. Проверить: `go build -gcflags=-m`.', a: ['done'], cells: ['☕️'] }
        ]
      }
    ]
  }),
  'pool-shelf': share({
    title: 'У каждого процессора своя полка', about: 'Если полка одна на всё кафе, у неё соберётся очередь. Поэтому `Pool` держит по полке у каждого P — места, где выполняются горутины.',
    hook: '**Своя полка, потом чужая, потом новая кружка.** `Put` ставит на свою.',
    box: { title: 'Полки mugs', code: 'sync.Pool', where: 'полка у каждого P', role: 'filter', cells: 2, labels: ['полка P0', 'полка P1'], queues: [] },
    lanes: [{ title: '🧍 Гость на P0', cell: 'в руках', lines: mugging('0') }, { title: '🧍 Гость на P1', cell: 'в руках', lines: mugging('1') }],
    start: { a: ['run', ['g0'], '☕️'], b: [['away', 'входит']], cells: ['☕️', ''] },
    list: [
      { cap: 'На полке P0 стояли две кружки. Гость на P0 взял одну со своей полки: ни очереди, ни замка.', deep: 'На время `Get` рантайм закрепляет горутину за её P. Первой берут `private`: это место видит только свой P, замок не нужен. Остальные кружки — в общей части, `shared`.', fly: ['cell0', 'a', '☕️'] },
      { cap: '**Угадай:** гость на P1 тоже вызывает `Get`, а его полка пуста. Где он возьмёт кружку?', ask: true, b: ['run', ['g1']] },
      { cap: 'На чужой полке. Идти дальше, зато новую делать не надо.', deep: 'Чужой берёт только из `shared` и с другого конца, чтобы не мешать хозяину. `private` ему недоступна.', b: ['run', ['g1'], '☕️'], cells: ['', ''], fly: ['cell0', 'b', '☕️'] },
      { cap: 'Попил и вернул. Кружка встала на полку того P, где гость сейчас, а не туда, откуда её взяли.', b: ['run', ['p1'], ['☕️', 'gone']], cells: ['', '☕️'], fly: ['b', 'cell1', '☕️'] },
      { cap: 'Если взять нечего, `Get` сделает новую через `New`.', deep: 'Полный порядок: своя полка, чужие `shared`, коробка у двери (о ней дальше), `New`. Чужая `private` не в счёт, до неё не дотянуться.', a: ['run', ['d0'], '☕️'], b: ['done'] },
      { cap: 'И ещё одно: кружка возвращается такой, какой её отдали. **`Pool` ничего не моет.**', deep: 'В ней могут остаться чужие данные, а `Get` вернёт любую из кружек, не обязательно твою.' }
    ]
  }),
  'pool-gc': share({
    title: 'Уборка: что стоит без дела, выбросят', about: 'Гости разошлись, а кружки остались. Держать их вечно незачем, и `Pool` отдаёт их сборщику мусора, но не сразу.',
    hook: '**`Pool` — не склад.** Две сборки без дела, и предмета нет. Храни в нём только то, что легко сделать заново.',
    box: { title: 'Полка mugs', code: 'sync.Pool', where: '', role: 'filter', cells: 2, labels: ['полка', 'коробка у двери'], queues: [] },
    lanes: [{ title: '🧍 Гость', cell: 'в руках', lines: mugging('') }, cleaner],
    start: { a: [['away', 'никого нет']], b: [['away', 'отдыхает']], cells: ['☕️ ☕️', ''] },
    list: [
      { cap: 'Вечер. На полке две кружки, гостей нет.' },
      { cap: 'Первая уборка. Кружки переехали с полки в коробку у двери, но их ещё не выбросили.', deep: 'Коробка в исходниках называется `victim`. Без неё одна сборка мусора обнуляла бы весь запас.', b: ['run', ['gc']], cells: ['', '☕️ ☕️'], fly: ['cell0', 'cell1', '☕️'] },
      { cap: 'Зашёл гость. Полка пуста, но в коробке есть кружка: он её спас.', deep: 'Вернёт через `Put` — и она снова встанет на полку.', a: ['run', ['g'], '☕️'], b: [['away', 'отдыхает']], cells: ['', '☕️'], fly: ['cell1', 'a', '☕️'], tone: 'go' },
      { cap: 'Вторая уборка: всё, что осталось в коробке, — в мусор.', deep: 'Живой прогон: одну сборку мусора кружка переживает, две подряд — никогда.', a: ['run', ['d'], '☕️'], b: ['run', ['gc']], cells: ['', ''], tone: 'stop' },
      { cap: '**Угадай:** а если держать в `Pool` соединения с базой?', ask: true, a: ['done'], b: ['done'], cells: ['☕️', ''] },
      { cap: 'Однажды они исчезнут без предупреждения, и никто не вызовет для них `Close`. В пул кладут то, что не жалко: буферы, кодировщики.', deep: 'Для соединений есть свой пул с лимитами — внутри `sql.DB`.', tone: 'stop' }
    ]
  }),

  /* ---------- Memory order: a mailbox with a flag, and a narrow bridge ---------- */
  'mem-letter': share({
    title: 'Флажок поднят, а письма нет', about: 'Почтальон кладёт письмо в ящик и поднимает флажок. Хозяйка видит флажок и идёт за письмом. Почему она может найти пустой ящик?',
    hook: '**Барьер — это обещание порядка:** увидел флаг — увидишь и всё, что записали до него.',
    box: { title: 'Общая память', code: 'letter, flag', where: '', role: 'src', cells: 2, labels: ['письмо', 'флажок'], queues: [] },
    tabs: [
      {
        tab: 'Обычные переменные',
        lanes: [{ title: '📮 Почтальон · ядро 1', list: 'буфер ядра', lines: [['w1', 'mail.letter = 1'], ['w2', 'mail.flag = 1']] }, { title: '🏠 Хозяйка · ядро 2', list: 'видит', lines: [['r1', 'flag := mail.flag'], ['r2', 'letter := mail.letter']] }],
        start: { a: ['run', ['w1', 'w2'], '', ['✉️ письмо', '🚩 флажок']], b: [['away', 'ждёт почту']], cells: ['—', '—'] },
        list: [
          { cap: 'Почтальон сделал обе записи. Но в общую память они попадают не сразу: сначала ложатся в буфер его ядра.', deep: 'Буфер записи (store buffer) есть у каждого ядра: так оно не ждёт медленную память.' },
          { cap: '**Угадай:** в коде письмо идёт раньше флажка. А в каком порядке их увидит другое ядро?', ask: true },
          { cap: 'В любом! Процессору разрешено выпустить флажок первым: самому почтальону это никак не мешает.', deep: 'И хозяйка не обязана смотреть по порядку: ARM может заглянуть в ящик заранее, раньше флажка. x86 держит порядок и записей, и чтений.', a: ['run', ['w2'], '', ['✉️ письмо']], cells: ['—', '🚩'], fly: ['w2', 'cell1', '🚩'] },
          { cap: 'Хозяйка видит флажок, открывает ящик, а там пусто.', deep: 'Живые прогоны на M2 Pro, по 3 000 000 попыток: от нескольких обманов до 114 тысяч, смотря как данные лежат в памяти. По правилам x86 — ни одного.', b: ['run', ['r1', 'r2'], '', ['🚩', 'письма нет']], tone: 'stop' },
          { cap: 'Письмо дошло, но поздно: хозяйка уже ушла.', deep: 'Переставить операции может и компилятор, поэтому такая гонка ломается и на Intel. На ARM-сервере — просто чаще.', a: ['done'], b: ['done', [], '', ['🚩', 'письма нет']], cells: ['✉️', '🚩'], fly: ['w1', 'cell0', '✉️'] }
        ]
      },
      {
        tab: 'atomic',
        lanes: [{ title: '📮 Почтальон · ядро 1', list: 'буфер ядра', lines: [['w1', 'mail.letter = 1'], ['w2', 'mail.flag.Store(1)']] }, { title: '🏠 Хозяйка · ядро 2', list: 'видит', lines: [['r1', 'flag := mail.flag.Load()'], ['r2', 'letter := mail.letter']] }],
        start: { a: ['run', ['w1', 'w2'], '', ['✉️ письмо', '🚩 флажок']], b: [['away', 'ждёт почту']], cells: ['—', '—'] },
        list: [
          { cap: 'Теперь флажок — `atomic.Int32`, и поднимают его через `Store`. Он обязан ждать всё, что записали до него.', deep: 'На arm64 это инструкция `STLR` (store-release): она выходит в память только после всех прежних записей.' },
          { cap: 'Письмо выходит первым, флажок — за ним. Обогнать его нельзя: это и есть **барьер памяти**.', a: ['run', ['w2'], '', ['🚩 флажок']], cells: ['✉️', '—'], fly: ['w1', 'cell0', '✉️'] },
          { cap: 'Хозяйка читает флажок через `Load` и в ящик теперь смотрит строго после него. Увидела флажок — письмо на месте.', deep: '`Load` — это `LDAR` (load-acquire): чтения после него не начнутся раньше. Нужны обе половины: с одним `Store` или с одним `Load` обман остаётся, с обоими — 0.', a: ['done'], b: ['run', ['r1', 'r2'], '', ['🚩', '✉️']], cells: ['✉️', '🚩'], tone: 'go' },
          { cap: 'Руками барьеры в Go не ставят. Они уже внутри `Lock` и `Unlock`, каналов, `WaitGroup`, `Once` и `sync/atomic`.', deep: 'И не путай с барьером записи сборщика мусора: тот следит за указателями, а не за порядком.', b: ['done', [], '', ['🚩', '✉️']] }
        ]
      }
    ]
  }),
  'mem-both': share({
    title: 'Узкий мост: оба посмотрели, и оба поехали', about: 'Мост на одну машину. Правило простое: помигай фарами, посмотри на другую сторону, никто не мигает — едь. Кажется, вдвоём на мост не попасть.',
    hook: '**Порядок в коде — ещё не порядок в памяти.** Общий порядок для всех ядер дают только синхронизация и `atomic`.',
    box: { title: 'Общая память', code: 'left, right', where: '', role: 'src', cells: 2, labels: ['слева мигают', 'справа мигают'], queues: [] },
    tabs: [
      {
        tab: 'Обычные переменные',
        lanes: [{ title: '🚗 Слева · ядро 1', list: 'буфер ядра', lines: [['a1', 'bridge.left = 1'], ['a2', 'return bridge.right']] }, { title: '🚙 Справа · ядро 2', list: 'буфер ядра', lines: [['b1', 'bridge.right = 1'], ['b2', 'return bridge.left']] }],
        start: { a: ['run', ['a1'], '', ['left = 1']], b: ['run', ['b1'], '', ['right = 1']], cells: ['0', '0'] },
        list: [
          { cap: 'Обе машины помигали одновременно. Но записи пока лежат в буферах своих ядер, в общей памяти два нуля.' },
          { cap: '**Угадай:** теперь каждая смотрит на другую сторону. Что они увидят?', ask: true, a: ['run', ['a2'], '', ['left = 1']], b: ['run', ['b2'], '', ['right = 1']] },
          { cap: 'Обе видят 0 и обе едут. Хотя в коде каждая **сначала** помигала, а потом посмотрела.', deep: 'Чтение не ждёт, пока запись выйдет из буфера. Так бывает даже по правилам x86: до 9 тысяч раз на 3 000 000. По правилам ARM — иногда в половине попыток.', a: [['fail', '💥 едет'], ['a2'], '', ['left = 1']], b: [['fail', '💥 едет'], ['b2'], '', ['right = 1']], tone: 'stop' }
        ]
      },
      {
        tab: 'atomic',
        lanes: [{ title: '🚗 Слева · ядро 1', list: 'буфер ядра', lines: [['a1', 'bridge.left.Store(1)'], ['a2', 'return bridge.right.Load()']] }, { title: '🚙 Справа · ядро 2', list: 'буфер ядра', lines: [['b1', 'bridge.right.Store(1)'], ['b2', 'return bridge.left.Load()']] }],
        start: { a: ['run', ['a1'], '', ['left = 1']], b: ['run', ['b1'], '', ['right = 1']], cells: ['0', '0'] },
        list: [
          { cap: 'То же правило, но мигают через `Store`, а смотрят через `Load`.' },
          { cap: 'Посмотреть раньше, чем твой сигнал вышел из буфера, теперь нельзя.', deep: 'На x86 `Store` — это `XCHGL`: он опустошает буфер. На arm64 пару `STLR` и `LDAR` процессор не переставляет.', a: ['run', ['a1']], b: ['run', ['b1']], cells: ['1', '1'], fly: ['a1', 'cell0', '1'] },
          { cap: 'Хотя бы одна увидит чужой сигнал и остановится. Случаев «обе поехали» — 0.', deep: 'Для этого мало пары release и acquire из прошлой схемы: нужен один общий порядок для всех. Go его обещает, как `volatile` в Java.', a: [['wait', '✋ стоит'], ['a2']], b: [['wait', '✋ стоит'], ['b2']], tone: 'go' }
        ]
      }
    ]
  }),

  'select-lab': {
    type: 'lab', model: 'select', title: 'Попробуй сам: два окна', about: 'Ставь заказы, запускай `select` и смотри, какая ветка сработает. Потом выключи бар: `bar = nil`.',
    hook: '**Перемешать ветки, взять первую готовую, а если готовых нет — уснуть во всех очередях.** Ветка с `nil` не готова никогда.',
    hello: 'Поставь оба заказа и нажми `select` несколько раз. А потом нажми его при пустых окнах.',
    box: windows('make(chan string, 1)', 2), ops: ['🍜 кухня', '🍵 бар', 'select', '× 1000', 'bar = nil'],
    left: ['Спит официант', 'select', [['select-random', 'готовы обе → случайная'], ['select-one', 'готова одна → она'], ['select-park', 'ни одной → спать в обеих очередях'], ['select-nil', 'ветка с `nil` → её как будто нет']]],
    right: ['Тысяча запусков', 'готова ветка, если', [['put-kitchen', 'в `kitchen` лежит заказ'], ['put-bar', 'в `bar` лежит заказ'], ['bar-off', '`nil` — не готова никогда']]],
    goals: [
      { text: 'Сделай готовыми обе ветки и запусти `select`', events: ['select-random'] },
      { text: 'Усыпи официанта сразу в двух очередях', events: ['select-park'] },
      { text: 'Разбуди его', events: ['select-woken'] },
      { text: 'Запусти тысячу раз, потом выключи бар и усыпи официанта', events: ['select-thousand', 'bar-off', 'select-nil'] }
    ]
  },
  'rw-lab': {
    type: 'lab', model: 'rwmutex', title: 'Попробуй сам: пусти писателя', about: 'Приводи читателей и писателей. Числа `readerCount` и `readerWait` — такие же, как у настоящего `RWMutex`.',
    hook: '**Минус в `readerCount` значит «писатель здесь».** Кто был внутри, досмотрит; кто пришёл позже, подождёт.',
    hello: 'Впусти двух читателей, потом приведи писателя и ещё одного читателя. Угадай заранее, кто уснёт.',
    box: board, ops: ['RLock', 'RUnlock', 'Lock', 'Unlock'],
    left: ['Внутри', 'rw.RLock()', [['rlock-in', '`Add(1)` > 0 → вошёл'], ['rlock-park', '`Add(1)` < 0 → спать в `readerSem`'], ['runlock-wake', 'вышел последний → будит писателя']]],
    right: ['Спят', 'rw.Lock()', [['lock-in', 'никого нет → вошёл'], ['lock-park', 'читают → ждать только их'], ['unlock-readers', '`Unlock` → впустить всех сразу']]],
    goals: [
      { text: 'Усыпи писателя', events: ['lock-park'] },
      { text: 'Усыпи читателя, хотя внутри только читатели', events: ['rlock-park'] },
      { text: 'Разбуди писателя', events: ['runlock-wake'] },
      { text: 'Впусти нескольких читателей одним `Unlock`', events: ['unlock-readers'] }
    ]
  },
  'cond-lab': {
    type: 'lab', model: 'cond', title: 'Попробуй сам: диван и звонок', about: 'Приводи гостей, освобождай столики и звони. Кто проснётся, а кто уснёт снова?',
    hook: '**`Cond` ничего не помнит.** Звонок в пустой зал пропадает, а про свободный столик надо позвонить самому.',
    hello: 'Приведи двух гостей: столиков пока нет. Потом освободи один и попробуй не звонить.',
    box: cafe, ops: ['Гость', 'Столик +1', 'Signal', 'Broadcast'],
    left: ['За столиками', 'гость пришёл', [['guest-seat', 'столик есть → сел'], ['guest-sleep', 'нет → `Wait`: отдал книгу, уснул']]],
    right: ['На диване', 'звонок', [['signal', '`Signal` → проснулся один'], ['broadcast', '`Broadcast` → проснулись все'], ['ring-lost', 'диван пуст → звонок пропал']]],
    goals: [
      { text: 'Забудь позвонить: столик свободен, а гость спит', events: ['table-forgot'] },
      { text: 'Разбуди гостя, которому не хватит столика', events: ['signal-again'] },
      { text: 'Разбуди всех ради одного столика', events: ['broadcast-some'] },
      { text: 'Позвони в пустой зал', events: ['ring-lost'] }
    ]
  },
  'mem-lab': {
    type: 'lab', model: 'memory', title: 'Попробуй сам: ты — процессор', about: 'Почтальон уже сделал обе записи, и они лежат в буфере. Ты решаешь, какая выйдет в память первой и когда посмотрит хозяйка.',
    hook: '**Без барьера порядок выбирает процессор.** С `atomic` флажок не выйдет раньше письма.',
    hello: 'Выпусти флажок раньше письма и дай хозяйке посмотреть. Потом включи `atomic` и попробуй обмануть её ещё раз.',
    box: { title: 'Общая память', code: 'letter, flag', where: '', role: 'src', cells: 2, labels: ['письмо', 'флажок'], queues: [] }, ops: ['✉️ выпустить', '🚩 выпустить', 'Посмотреть', 'atomic: выкл'],
    left: ['Буфер ядра 1', 'letter = 1; flag = 1', [['out-letter', 'письмо вышло в память'], ['out-flag', 'флажок вышел в память'], ['flag-held', '`atomic` → флажок ждёт письмо']]],
    right: ['Хозяйка видит', 'if flag { read(letter) }', [['look-early', 'флажка нет → ждёт дальше'], ['look-fooled', 'флажок без письма → обман'], ['look-ok', 'флажок и письмо → всё честно']]],
    goals: [
      { text: 'Обмани хозяйку: флажок есть, письма нет', events: ['look-fooled'] },
      { text: 'Доставь письмо честно', events: ['look-ok'] },
      { text: 'Включи `atomic` и попробуй выпустить флажок первым', events: ['flag-held'] }
    ]
  },
  'pool-lab': {
    type: 'lab', model: 'pool', title: 'Попробуй сам: полки и уборка', about: 'Два процессора, у каждого своя полка. Бери кружки, возвращай, зови уборщика и смотри, откуда придёт следующая.',
    hook: '**Своя полка → чужая → коробка у двери → `New`.** Чем дальше по списку, тем дороже.',
    hello: 'Возьми две кружки на P0, верни обе, а потом возьми одну на P1. Угадай заранее, откуда она придёт.',
    box: { title: 'Полки mugs', code: 'sync.Pool', where: 'private и shared', role: 'filter', cells: 4, labels: ['P0\nсвоя', 'P0\nобщая', 'P1\nсвоя', 'P1\nобщая'], queues: ['коробка', 'сделано'] },
    ops: ['Get P0', 'Put P0', 'Get P1', 'Put P1', '🧹 уборка'],
    left: ['Кружки в руках', 'mugs.Get()', [['get-own', 'на своей полке → сразу'], ['get-steal', 'на чужой общей → оттуда'], ['get-victim', 'в коробке → спас'], ['get-new', 'нигде → `New`']]],
    right: ['Последняя кружка', 'mugs.Put(c)', [['put-private', 'своё место свободно → туда'], ['put-shared', 'занято → на общую полку'], ['gc-moved', 'уборка → в коробку'], ['gc-lost', 'вторая уборка → в мусор']]],
    goals: [
      { text: 'Возьми кружку со своей полки', events: ['get-own'] },
      { text: 'Возьми кружку с чужой полки', events: ['get-steal'] },
      { text: 'Спаси кружку из коробки после уборки', events: ['get-victim'] },
      { text: 'Потеряй кружку: две уборки подряд', events: ['gc-lost'] }
    ]
  },
  'ctx-lab': {
    type: 'lab', model: 'context', title: 'Попробуй сам: дерево отмены', about: 'Один запрос и всё, что он запустил. Нажми на любой узел, чтобы отменить его, или двигай время.',
    hook: '**Отмена идёт вниз по дереву и никогда вверх.** Ребёнок не живёт дольше родителя, если связь не обрезал `WithoutCancel`.',
    hello: 'Нажми на `db`: что ещё остановится? А что останется жить?',
    nodes: [
      { id: 'request', parent: null, code: 'WithTimeout(top, 2s)', after: 2000 },
      { id: 'db', parent: 'request', code: 'WithTimeout(request, 1s)', after: 1000 },
      { id: 'query', parent: 'db', code: 'WithCancel(db)' },
      { id: 'cache', parent: 'request', code: 'WithCancel(request)' },
      { id: 'mail', parent: 'request', code: 'WithoutCancel(request)', detached: true },
      { id: 'send', parent: 'mail', code: 'WithTimeout(mail, 3s)', after: 3000 }
    ],
    goals: [
      { text: 'Отмени `db` так, чтобы `request` остался жив', events: ['cancel-db'] },
      { text: 'Дождись, чтобы сработал таймаут', events: ['timeout'] },
      { text: 'Останови почти всё одним нажатием', events: ['cancel-request'] },
      { text: 'Найди того, кто переживёт отмену запроса', events: ['mail-lives'] }
    ]
  }
};
for (const flow of Object.values(PRIMITIVES)) if (flow.type === 'lab' && flow.box) flow.box = { ...flow.box, queues: flow.box.queues.map(q => q.split('|')[0]) };

// The English side: every step, the line to remember and the answer to say aloud. A missing or extra step is an error.
for (const [id, flow] of Object.entries(PRIMITIVES)) {
  const en = EN[id];
  if (flow.type !== 'share') { if (en) throw Error(`${id}: English text for a lab is not supported`); continue; }
  if (en?.steps.length !== flow.variants.length) throw Error(`${id}: English text needs ${flow.variants.length} list(s) of steps`);
  flow.hookEn = en.hook;
  flow.talk = en.talk;
  flow.variants.forEach((variant, v) => {
    if (en.steps[v].length !== variant.steps.length) throw Error(`${id}, tab ${v + 1}: ${variant.steps.length} steps in Russian, ${en.steps[v].length} in English`);
    variant.steps.forEach((step, k) => { [step.en, step.enDeep] = [en.steps[v][k]].flat(); if (!step.enDeep) delete step.enDeep; });
  });
}
for (const id of Object.keys(EN)) if (!PRIMITIVES[id]) throw Error(`${id}: English text without a diagram`);
