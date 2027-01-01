// Треки (#/practice/<трек>[/<ката>]): тема целиком, шаг за шагом — чтобы пройти её подряд
// или быстро вспомнить перед собеседованием. Ката описана только здесь: день плана ссылается
// на неё (links: ["k2-5"]), полные задачи с фикстурами — в data/practice.js. Отметки — у задач
// плана; шаг показывает ✓, если отмечена задача плана, которая на него ссылается. Шаг, которого
// нет в днях плана, называет свой резерв (whenRU). Ссылка на блок ("k1") только ведёт к нему. Код review — дословно из
// проверенной фикстуры трека (reviewFixture); там же тесты, которые показывают ошибку. Шаги: k — каналы, s — sync, d — данные.
const TRACKS = {
  "track-channels": {
    title: "Трек: каналы и context",
    reviewFixture: "docs/verification/fixtures/channels/review/review.go",
    intro: [
      "Каналы, `select`, `context` и утечки горутин — от аксиом до крупных паттернов, в том порядке, в котором их удобно строить: каждый следующий шаг собирается из предыдущих. Те же каты стоят в днях плана недель 6–16; здесь они подряд, чтобы пройти тему целиком или быстро вспомнить её перед собеседованием.",
      "Видео — после своей попытки. Материал: skill issue, «Полный разбор каналов» и серия роликов после него; В. Балун, «Паттерны использования каналов в Go». Где видео ошибается, ката говорит, как на самом деле."
    ],
    rules: [
      ["Без подсказок", "пиши с чистого листа; видео и конспект — после"],
      ["На время", "20–30 минут; fan-in — 10 минут"],
      ["Вслух по-английски", "Clarify → Approach → Complexity → Edge cases & tests"],
      ["Готово, когда", "`go test -race` зелёный; таймауты и отмена проверены в `testing/synctest` (Go 1.25+); на вопрос «кто закрывает канал и как завершится каждая горутина» есть по одному предложению"],
      ["Утечки в synctest", "`synctest.Test` роняет тест, если горутина пузыря зависла навсегда на канале пузыря, `select`, `sync.Cond`, `WaitGroup` или `time.Sleep`; зависшая на `sync.Mutex`, вводе-выводе или чужом канале тест не роняет, а вешает до `-timeout`. Время в пузыре идёт, только пока жива его главная горутина: если работа ещё спит, в конце теста досыпай дольше неё (`time.Sleep`; в Go 1.27 — `synctest.Sleep`, он ещё и ждёт, пока все уснут)"],
      ["Вариация", "после решения — одно изменённое условие из шага"]
    ],
    versions: [
      ["Профиль `goroutineleak`", "в 1.26 — эксперимент (`GOEXPERIMENT=goroutineleakprofile`), в 1.27 — по умолчанию"],
      ["`testing/synctest`", "в 1.24 — эксперимент, с 1.25 — стабильный пакет; в 1.27 — `synctest.Sleep`: досыпает и ждёт, пока все в пузыре уснут"],
      ["`sync.WaitGroup.Go`", "с 1.25; на 1.24 — `Add(1)` и `defer Done()`"],
      ["`time.After` и `Timer` в цикле", "с 1.23 при `go 1.23`+ в go.mod таймер без ссылок собирает GC и без `Stop`, а канал таймера синхронный: совет «не вызывай `time.After` в цикле» больше не про утечку; на 1.23–1.26 модуль со старой директивой живёт по-старому, в 1.27 настройку `asynctimerchan` удалили — новое поведение у всех"],
      ["Переменная цикла", "при `go 1.22`+ в go.mod своя на каждую итерацию: копия `v := v` перед `go` не нужна; модуль с `go 1.21` и на новом тулчейне живёт по-старому"],
      ["Генератор", "с 1.23 вместо горутины с каналом часто лучше итератор `iter.Seq` — без горутины и без утечки"]
    ],
    blocks: [
      {
        id: "k1",
        title: "Блок 1. Микропаттерны",
        refs: [
          { t: "Cheney: Channel Axioms", u: "https://dave.cheney.net/2014/03/19/channel-axioms" },
          { t: "Kennedy: The Behavior Of Channels", u: "https://www.ardanlabs.com/blog/2017/10/the-behavior-of-channels.html" }
        ],
        steps: [
          {
            id: "k1-1", label: "К1.1", title: "Таблица аксиом по памяти: 3 состояния × 3 операции", minutes: 5, optional: true,
            whenRU: "резерв недели 6 (вс), если недели 5–6 дались с трудом",
            doneWhen: "9 клеток без ошибок; сказано, что компилятор и `go vet` молчат про отправку в nil-канал, а рантайм сообщает deadlock, только когда спят все горутины: в сервисе такая отправка молча висит навсегда — это утечка",
            variation: "буферизованный канал после `close`: сначала оставшиеся значения, потом нулевое и `ok == false`",
            links: ["c14", "sim3"],
            refs: [{ t: "skill issue: аксиомы, 24:30", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=1470s" }]
          },
          {
            id: "k1-2", label: "К1.2", title: "Буфер: когда он нужен. Задача squares и `signal.Notify`", minutes: 15,
            whenRU: "резерв недели 6 (вс), обязательно",
            doneWhen: "объяснено, что буфер не ускоряет медленного потребителя — устойчивую скорость задаёт самая медленная сторона, буфер лишь сглаживает всплески — и прячет ошибки синхронизации, пока не заполнится; у буфера 0, 1 и N — каждому своя причина",
            variation: "`signal.Notify` с буфером 1 против `signal.NotifyContext`: при полном буфере сигнал теряется, а не ждёт",
            links: ["c13", "q45", "c59"],
            refs: [{ t: "skill issue: канал с буфером", u: "https://www.youtube.com/watch?v=schHoROb21g" }]
          },
          {
            id: "k1-3", label: "К1.3", title: "Генератор `writer() <-chan int`", minutes: 5, optional: true,
            whenRU: "резерв недели 6 (вс), если недели 5–6 дались с трудом",
            doneWhen: "между `make` и `return` нет ничего блокирующего; канал закрывает сам генератор",
            variation: "вернуть `chan int` — теперь читатель может закрыть канал",
            refs: [{ t: "skill issue: генератор, 39:30", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=2370s" }]
          },
          {
            id: "k1-4", label: "К1.4", title: "Два писателя в один канал", minutes: 10, optional: true,
            whenRU: "резерв недели 6 (вс), если недели 5–6 дались с трудом",
            doneWhen: "закрывает только горутина-закрыватель после `wg.Wait()`; `-race -count=100` зелёный",
            variation: "ноль писателей: канал всё равно закрывается",
            refs: [{ t: "skill issue: несколько писателей, 40:30", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=2430s" }]
          },
          {
            id: "k1-5", label: "К1.5", title: "Writer → Doubler → Reader", minutes: 15, optional: true,
            whenRU: "резерв недели 6 (вс), если недели 5–6 дались с трудом",
            doneWhen: "в `synctest` 10 значений по 500 мс проходят ровно за 5 с виртуального времени; стадия закрывает свой выход, а не вход",
            variation: "Doubler в 3 горутинах — порядок теряется",
            links: ["p-pipeline"],
            refs: [{ t: "skill issue: pipeline, 48:00", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=2880s" }]
          },
          {
            id: "k1-6", label: "К1.6", title: "M писателей и N читателей на одном канале", minutes: 10, optional: true,
            whenRU: "резерв недели 6 (вс), если недели 5–6 дались с трудом",
            doneWhen: "сумма у читателей равна отправленному; объяснено, почему это не широковещание: каждое значение достаётся одному читателю",
            variation: "широковещание через `close`",
            refs: [{ t: "skill issue: M:N, 51:00", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=3060s" }]
          }
        ]
      },
      {
        id: "k2",
        title: "Блок 2. select, context, утечки",
        refs: [
          { t: "Ajmani: Pipelines and cancellation", u: "https://go.dev/blog/pipelines" },
          { t: "Cheney: Never start a goroutine without knowing how it will stop", u: "https://dave.cheney.net/2016/12/22/never-start-a-goroutine-without-knowing-how-it-will-stop" },
          { t: "testing/synctest", u: "https://pkg.go.dev/testing/synctest" },
          { t: "go.uber.org/goleak", u: "https://pkg.go.dev/go.uber.org/goleak" }
        ],
        steps: [
          {
            id: "k2-1", label: "К2.1", title: "`select` с двумя готовыми каналами и `default`", minutes: 10, optional: true,
            whenRU: "резерв недели 6 (вс), если недели 5–6 дались с трудом",
            doneWhen: "на 1000 прогонах встречаются обе ветки: среди готовых выбор случаен, порядок в коде приоритета не даёт",
            variation: "`default` в цикле без паузы — busy loop",
            links: ["c18", "q22", "sim4"]
          },
          {
            id: "k2-2", label: "К2.2", title: "Таймаут тремя способами: `time.After`, `Timer`, `context.WithTimeout`", minutes: 10,
            whenRU: "резерв недели 6 (вс), обязательно",
            doneWhen: "в `synctest` выход ровно в срок; объяснено, что `ctx.Done()` закрывается и будит всех ждущих, а `Timer.C` отправляет одно значение одному получателю и не закрывается",
            variation: "пять горутин ждут один `Timer.C` — просыпается одна",
            links: ["c18", "q11"],
            refs: [{ t: "skill issue: After, Timer, context, 57:00", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=3420s" }]
          },
          {
            id: "k2-3", label: "К2.3", title: "`for-select` читателя: до закрытия или отмены", minutes: 10, optional: true,
            whenRU: "резерв недели 6 (вс), если недели 5–6 дались с трудом",
            doneWhen: "выходит в обоих случаях; без проверки `ok` после закрытия — бесконечный цикл на нулевых значениях",
            variation: "приоритет отмены: проверка `ctx.Err()` до `select` сужает окно, но строгого приоритета не даёт",
            links: ["c18"],
            refs: [{ t: "skill issue: for-select, 62:30", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=3750s" }]
          },
          {
            id: "k2-4", label: "К2.4", title: "Писатель с отменой и три правила против утечек", minutes: 15,
            whenRU: "резерв недели 6 (вс), обязательно",
            doneWhen: "получил результат — выйди; неисправимая ошибка — выйди; отменили — выйди; `defer close(out)`; в `synctest` нет зависших горутин; объяснено, почему пустая ветка `case <-ctx.Done():` без `return` писателя не останавливает (в видео так)",
            variation: "забытый писатель (не закрыл канал) и забытый читатель (ушёл раньше)",
            links: ["c22", "c12"],
            refs: [
              { t: "skill issue: писатель в select, 64:00", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=3840s" },
              { t: "skill issue: утечки горутин", u: "https://www.youtube.com/watch?v=yZrGRU4mmBE" }
            ]
          },
          {
            id: "k2-5", label: "К2.5", title: "Обёртка с таймаутом: три версии", minutes: 20,
            doneWhen: "три версии: `close(done)` и `time.After` перестают ждать, но работу не прерывают; небуферизованный канал результата — горутина висит навсегда; `ctx` и буфер 1 — без утечек",
            variation: "функция принимает `ctx`: кооперативная работа останавливается сама",
            links: ["p-timeout", "c22", "c12"],
            refs: [{ t: "skill issue: обёртка с таймаутом, 65:30", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=3930s" }]
          },
          {
            id: "k2-6", label: "К2.6", title: "«Финальный босс»: `processParallel(in, out, 5)` за 5 с", minutes: 30,
            doneWhen: "`processParallel` сразу возвращается и сама закрывает `out`; прогон укладывается в 5 с при любом рандоме; тест на утечки зелёный: `synctest.Test`, в конце досыпать дольше самой долгой работы (`time.Sleep(10 * time.Second)`) — тогда зависшие навсегда горутины роняют тест, а спящие успевают доспать; или профиль `goroutineleak` показывает `total 0`. Отправитель `in` в тесте тоже должен завершиться: после дедлайна `processParallel` его не читает — дочитай `in` (`for range in {}`) или пусть отправитель слушает `ctx`",
            variation: "`goleak.VerifyNone(t)` годится, только если `processData` принимает `ctx`: иначе горутины, которые ещё спят (до 9 с), он посчитает утечкой",
            links: ["p-workerpool", "c12", "c22"],
            refs: [
              { t: "skill issue: условие, 68:00", u: "https://www.youtube.com/watch?v=k-1OEYl7N8Q&t=4080s" },
              { t: "skill issue: «Самая сложная задача» — разбор", u: "https://www.youtube.com/watch?v=wZCLVt_5-4c" }
            ],
            review: [
              {
                title: "«Решение без утечек»: processData и воркер",
                question: "Воркер ждёт в одном `select` результат `<-processData(ctx, v)` и `<-ctx.Done()`. Таймаут 5 с, пять воркеров. Что останется висеть после прогона и почему? Как исправить одной строкой?",
                answer: "По таймауту воркер может уйти по своей ветке `ctx.Done()`, а вторая горутина `processData` в это время шлёт результат — обычно `outVal{err: errTimeout}` — в небуферизованный `out`, который больше никто не прочитает. Висит до пяти горутин, по одной на воркер: кто успеет первым в момент дедлайна, не задано. Исправление одной строкой — `make(chan outVal, 1)`: отправка тогда не блокируется ни в одной ветке. Убрать отправку из ветки `ctx.Done()` мало: если работа кончилась одновременно с дедлайном, горутина выберет `<-done` и повиснет на `out <- outVal{val: v * 2}`. Попутно: `errTimeout` подменяет причину — вернуть `ctx.Err()`.",
                code: "func processData(ctx context.Context, v int) chan outVal {\n\tdone := make(chan struct{})\n\tout := make(chan outVal)\n\tgo func() {\n\t\ttime.Sleep(time.Duration(rand.IntN(10)) * time.Second)\n\t\tclose(done)\n\t}()\n\tgo func() {\n\t\tselect {\n\t\tcase <-done:\n\t\t\tout <- outVal{val: v * 2}\n\t\tcase <-ctx.Done():\n\t\t\tout <- outVal{err: errTimeout}\n\t\t}\n\t}()\n\treturn out\n}"
              }
            ]
          },
          {
            id: "k2-7", label: "К2.7", title: "Одна утечка — три детектора", minutes: 20,
            doneWhen: "одна и та же утечка поймана `goleak.VerifyNone`, профилем `goroutineleak` и `synctest`; названо, чего каждый не видит: goleak — только горутины, живые в конце теста, и ложно ловит ещё спящие; `goroutineleak` — не видит горутин на канале, достижимом из глобальной переменной; `synctest` — только горутины своего пузыря и только на операциях, которые он считает «прочной» блокировкой (не мьютекс и не ввод-вывод)",
            variation: "`-race` молчит: утечка — не гонка данных",
            links: ["p-leak", "c12", "c38"],
            refs: [{ t: "skill issue: goleak, 16:00", u: "https://www.youtube.com/watch?v=yZrGRU4mmBE&t=960s" }]
          }
        ]
      },
      {
        id: "k3",
        title: "Блок 3. Крупные паттерны",
        refs: [
          { t: "Mills: Rethinking Classical Concurrency Patterns", u: "https://www.youtube.com/watch?v=5zXAHh5tJqQ" },
          { t: "golang.org/x/sync/errgroup", u: "https://pkg.go.dev/golang.org/x/sync/errgroup" },
          { t: "golang.org/x/sync/semaphore", u: "https://pkg.go.dev/golang.org/x/sync/semaphore" },
          { t: "Cox-Buday: Concurrency in Go, код книги", u: "https://github.com/kat-co/concurrency-in-go-src" }
        ],
        steps: [
          {
            id: "k3-1", label: "К3.1", title: "Fan-in на время", minutes: 10,
            doneWhen: "`Merge(ctx, ins...)` с чистого листа за 10 минут; пустой список закрывает выход сразу; отмена завершает все горутины",
            variation: "когда fan-in не нужен: продюсеры свои — пусть пишут в один канал, а закроет его закрыватель",
            links: ["p-fanin", "sim3"],
            refs: [
              { t: "Балун: fan-in, 00:00", u: "https://www.youtube.com/watch?v=luQlkud-jKE" },
              { t: "skill issue: fan-in за 3:40, 01:30", u: "https://www.youtube.com/watch?v=vMGCm0HvBgI&t=90s" }
            ]
          },
          {
            id: "k3-2", label: "К3.2", title: "Fan-out по ключу", minutes: 25,
            doneWhen: "значения с одним ключом всегда идут в один выход и в порядке поступления (как партиции Kafka); медленный получатель тормозит всех — или отбрасывается, по выбору. Термин: у Балуна fan-out — маршрутизация в один из N каналов, у skill issue и Cox-Buday — N стадий читают один вход; на собеседовании уточни, о каком смысле речь",
            variation: "медленный получатель отбрасывается: `select` с `default` и счётчик потерь",
            links: ["p-fanout"],
            refs: [
              { t: "Балун: fan-out, 03:30", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=210s" },
              { t: "skill issue: fan-out, 14:30", u: "https://www.youtube.com/watch?v=vMGCm0HvBgI&t=870s" }
            ]
          },
          {
            id: "k3-o1", label: "устно", title: "Fan-out/fan-in против пула", oral: true,
            whenRU: "устно, в ту же субботу, что К3.2",
            doneWhen: "для однородной стадии связка сводится к пулу с лишними N горутинами и каналами; оправдана при привязке к ключу, воркере с состоянием, разных стадиях. Замер в видео — без бенчмарка",
            variation: "проверить цифрами: Exercism, Parallel Letter Frequency",
            refs: [{ t: "skill issue: «самый переоценённый паттерн», 06:30", u: "https://www.youtube.com/watch?v=vMGCm0HvBgI&t=390s" }]
          },
          {
            id: "k3-3", label: "К3.3", title: "Tee", minutes: 25,
            doneWhen: "три версии: книжная на nil-каналах (2 выхода), N выходов с горутиной на выход и WaitGroup на значение, с отменой; объяснено, почему «быстрый» tee теряет порядок",
            variation: "когда tee не нужен: потребители — функции, хватит одного `range` и двух вызовов",
            links: ["p-tee"],
            refs: [
              { t: "Балун: tee, 07:30", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=450s" },
              { t: "skill issue: tee", u: "https://www.youtube.com/watch?v=73PNUwxShoQ" }
            ],
            review: [
              {
                title: "Tee на nil-каналах, копия внутри цикла",
                question: "Это книжный трюк с nil-каналами, но строка с копией стоит не там. Что получат читатели?",
                answer: "Копия живёт одну итерацию внутреннего цикла, поэтому `out1 = nil` теряется: на втором проходе тот же выход снова может получить то же значение, а другой — не получить его вовсе. Быстрый читатель видит повторы, медленный — пропуски. Копия должна стоять до внутреннего цикла, один раз на значение.",
                code: "func TeeShadow(ctx context.Context, in <-chan int) (<-chan int, <-chan int) {\n\tout1, out2 := make(chan int), make(chan int)\n\tgo func() {\n\t\tdefer close(out1)\n\t\tdefer close(out2)\n\t\tfor v := range in {\n\t\t\tfor range 2 {\n\t\t\t\tout1, out2 := out1, out2\n\t\t\t\tselect {\n\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\treturn\n\t\t\t\tcase out1 <- v:\n\t\t\t\t\tout1 = nil\n\t\t\t\tcase out2 <- v:\n\t\t\t\t\tout2 = nil\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}()\n\treturn out1, out2\n}"
              },
              {
                title: "«Быстрый» tee: горутина на значение",
                question: "Медленный читатель больше не тормозит быстрого. Что сломалось?",
                answer: "Порядок: на один выход отправку ждут несколько горутин, и какая отправит первой, не задано. Ещё две вещи: читатель ушёл — его горутины висят навсегда (отмены нет), и число горутин не ограничено. Если потребителям нужна независимая скорость, это уже pub/sub с буфером и политикой переполнения, а не tee.",
                code: "func TeeFast(in <-chan int, n int) []chan int {\n\touts := make([]chan int, n)\n\twgs := make([]sync.WaitGroup, n)\n\tfor i := range outs {\n\t\touts[i] = make(chan int)\n\t}\n\tgo func() {\n\t\tdefer func() {\n\t\t\tfor i := range outs {\n\t\t\t\tgo func() {\n\t\t\t\t\twgs[i].Wait()\n\t\t\t\t\tclose(outs[i])\n\t\t\t\t}()\n\t\t\t}\n\t\t}()\n\t\tfor v := range in {\n\t\t\tfor i := range outs {\n\t\t\t\twgs[i].Add(1)\n\t\t\t\tgo func() {\n\t\t\t\t\tdefer wgs[i].Done()\n\t\t\t\t\touts[i] <- v\n\t\t\t\t}()\n\t\t\t}\n\t\t}\n\t}()\n\treturn outs\n}"
              }
            ]
          },
          {
            id: "k3-o2", label: "устно", title: "Transformer, filter, generator", oral: true,
            whenRU: "устно, вместе с К3.4 в прогоне блока 5",
            doneWhen: "каждый — генератор с входом: создать выход, вернуть, обрабатывать и закрыть в горутине; генератор с Go 1.23 — часто итератор `iter.Seq`",
            refs: [{ t: "Балун: transformer и filter, 10:30", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=630s" }]
          },
          {
            id: "k3-4", label: "К3.4", title: "Pipeline с отменой", minutes: 25,
            whenRU: "только в прогоне блока 5: это повтор W5-2",
            doneWhen: "ранний уход потребителя останавливает все стадии",
            links: ["p-pipeline"],
            refs: [{ t: "Балун: pipeline, 15:00", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=900s" }]
          },
          {
            id: "k3-5", label: "К3.5", title: "Ограничение работы в полёте: пул, семафор, `SetLimit`", minutes: 30,
            doneWhen: "одна задача W5-1 в трёх формах — классический пул; семафор на `chan struct{}` со слотом до `go`; `errgroup.SetLimit` — и все три проходят тесты W5-1. Названа позиция Mills: работу ограничивают семафором, а не пулом простаивающих воркеров (сегодня то же даёт `errgroup.SetLimit`); стадия, которая живёт до закрытия входа, — нормальна",
            variation: "пропуск вместо ожидания: `select` с `default`, `TryGo`, `TryAcquire`; пул ресурсов с идентичностью — канал ресурсов",
            sayEN: "Here's a classic worker pool: N goroutines range over one jobs channel, the producer closes it, and a goroutine closes the results after `wg.Wait()`. In production I'd usually bound in-flight work instead of keeping idle workers: a semaphore — a buffered `chan struct{}` acquired before `go` — or `errgroup.WithContext` with `SetLimit`: `Wait` returns the first error, and the group's context is cancelled so the other tasks can stop if they watch it. A fixed pool still makes sense when each worker owns something, like a connection.",
            links: ["p-workerpool", "p-parallelfetch"],
            refs: [
              { t: "Балун: семафор, 34:00", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=2040s" },
              { t: "skill issue: worker pool и семафор", u: "https://www.youtube.com/watch?v=aS9YV6JpZTc" }
            ]
          },
          {
            id: "k3-6", label: "К3.6", title: "Остановка: done-канал и `Shutdown`", minutes: 25,
            doneWhen: "`Shutdown` отменяет и дожидается; повторный вызов безопасен (`sync.Once`)",
            variation: "сравнить с `ctx` и `WaitGroup`",
            links: ["p-shutdown", "c59"],
            refs: [{ t: "Балун: done channel, 23:00", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=1380s" }]
          },
          {
            id: "k3-7", label: "К3.7", title: "Or-done: разбор чужого кода", minutes: 15,
            doneWhen: "найдена ошибка: отправка без `select` с отменой; своя версия проходит `go test -race -run OrDone` задачи «Tee и or-done»",
            links: ["p-tee"],
            refs: [{ t: "Балун: or-done, 26:00", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=1560s" }],
            review: [
              {
                title: "Or-done",
                question: "Читатель отменил контекст и ушёл. Что станет с горутиной?",
                answer: "Если она уже взяла значение, то висит на `out <- v` навсегда: отправка ждёт читателя, а его нет. Отправка тоже должна стоять в `select` с `<-ctx.Done()`.",
                code: "func OrDone(ctx context.Context, in <-chan int) <-chan int {\n\tout := make(chan int)\n\tgo func() {\n\t\tdefer close(out)\n\t\tfor {\n\t\t\tselect {\n\t\t\tcase <-ctx.Done():\n\t\t\t\treturn\n\t\t\tcase v, ok := <-in:\n\t\t\t\tif !ok {\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tout <- v\n\t\t\t}\n\t\t}\n\t}()\n\treturn out\n}"
              }
            ]
          },
          {
            id: "k3-o3", label: "устно", title: "Or-channel, bridge, barrier, promise/future, singleflight", oral: true,
            whenRU: "устно, рядом с К3.7 (неделя 13)",
            doneWhen: "для каждого — когда нужен и чем заменить: or-channel — `context` с отменой; future — горутина и канал с буфером 1 или `errgroup`; singleflight — `golang.org/x/sync/singleflight`; barrier — `sync.WaitGroup` или `errgroup.Wait`; bridge обычно не нужен — читатель сам делает вложенный `range`",
            refs: [{ t: "Балун: or-channel и дальше, 28:00", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=1680s" }]
          },
          {
            id: "k3-8", label: "К3.8", title: "Errgroup на каналах", minutes: 25,
            doneWhen: "свой `Group` на каналах и `sync.Once`: `Go`, `Wait`, первая ошибка, отмена остальных через `ctx`; сравнить с `x/sync/errgroup`",
            variation: "паника в задаче: `errgroup` её не ловит и в `Wait` не передаёт — процесс падает; своя версия — решить и сказать почему",
            links: ["p-parallelfetch", "q16"],
            refs: [{ t: "Балун: errgroup, 45:00", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=2700s" }]
          },
          {
            id: "k3-9", label: "К3.9", title: "Rate limiter: leaky bucket против token bucket", minutes: 25,
            doneWhen: "leaky и token bucket на каналах; отказ против ожидания; сказано, что лимитер на каналах работает только в одном процессе",
            variation: "сравнить с W6-2 и `golang.org/x/time/rate`",
            links: ["p-ratelimit"],
            refs: [{ t: "Балун: rate limiter, 50:30", u: "https://www.youtube.com/watch?v=luQlkud-jKE&t=3030s" }]
          }
        ]
      },
      {
        id: "k4",
        title: "Блок 4. Приёмы из эталонного кода",
        refs: [{ t: "Cheney: Curious channels", u: "https://dave.cheney.net/2013/04/30/curious-channels" }],
        steps: [
          {
            id: "k4-1", label: "К4.1", title: "nil-канал выключает ветку `select`", oral: true,
            doneWhen: "по коду `Worker.Run` объяснено, зачем `stopClaim = nil` и чем это лучше флага: закрытый канал готов всегда, nil — никогда",
            refs: [{ t: "Pinkponies Bank: taskqueue/worker.go, Run", u: "https://github.com/aleksbeloushkin-srb/pinkponies-bank/blob/v1/internal/platform/taskqueue/worker.go#L109-L171" }]
          },
          {
            id: "k4-2", label: "К4.2", title: "Схлопывающийся сигнал: `make(chan struct{}, 1)` и неблокирующая отправка", oral: true,
            doneWhen: "тест: 100 сигналов, отправленных, пока воркер занят, будят его один раз; отправители не блокируются",
            refs: [{ t: "Pinkponies Bank: taskqueue/postgres.go, signal", u: "https://github.com/aleksbeloushkin-srb/pinkponies-bank/blob/v1/internal/platform/taskqueue/postgres.go#L35-L50" }]
          }
        ]
      },
      {
        id: "k5",
        title: "Блок 5. Прогон на время",
        refs: [{ t: "loong/go-concurrency-exercises", u: "https://github.com/loong/go-concurrency-exercises" }],
        steps: [
          {
            id: "k5-1", label: "К5", title: "Обязательные каты подряд, вслух",
            doneWhen: "К2.5, К2.6, К3.1, К3.2, К3.3, К3.4, К3.5, К3.6, К3.8, К3.9 — по 20–30 минут (К3.1 — 10), вслух по-английски, без подсказок; две первые — в субботу недели 16, остальные — в воскресный резерв до мока 1",
            variation: "тренажёр с готовыми тестами — loong/go-concurrency-exercises"
          }
        ]
      }
    ]
  },
  "track-sync": {
    title: "Трек: sync",
    katasAreTasks: true,
    reviewFixture: ["docs/verification/fixtures/sync-track/v1/wrong.go.txt", "docs/verification/fixtures/sync-track/v2/wrong.go.txt", "docs/verification/fixtures/sync-track/v3/wrong.go.txt", "docs/verification/fixtures/sync-track/v4/wrong.go.txt"],
    intro: [
      "Пакет `sync`, `sync/atomic` и `golang.org/x/sync` — по одному примитиву на кату: неправильный код, тест, который делает его последствие воспроизводимым, исправление. Те же каты стоят в днях плана недель 5–10; здесь они подряд, чтобы пройти тему целиком или вспомнить её перед собеседованием.",
      "Каждая ката С1–С8 — задача практикума с проверкой на сервере и запуском у себя в go-prep. Вариации В1–В4 — только локально: в шаге — неправильный код, тест, который его ловит, пишешь сам. Какой примитив когда выбирать — карточка C74."
    ],
    rules: [
      ["Без подсказок", "пиши с чистого листа; подсказки задачи — после своей попытки"],
      ["На время", "15–25 минут на кату, 10–15 — на вариацию"],
      ["Вслух по-английски", "Clarify → Approach → Complexity → Edge cases & tests"],
      ["Готово, когда", "`go test -race` зелёный; на вопрос «что защищает этот примитив и что он не защищает» есть по одному предложению"],
      ["`-race` молчит", "гонка данных — не всё: потерянное обновление на атомиках и неатомарную группу операций ловит только итог теста, взаимную блокировку — таймаут"],
      ["synctest и мьютекс", "`synctest` видит сон на `Cond`, на канале и `select` — если канал создан в пузыре, на `WaitGroup` — если `Add` вызван в пузыре; на `sync.Mutex` — нет: взаимную блокировку мьютексов ловит таймаут теста (`-timeout`)"],
      ["Вариация", "после решения — одно изменённое условие из шага"]
    ],
    versions: [
      ["`Mutex.TryLock`", "с 1.18; нужен редко — чаще это признак, что блокировку держат слишком долго"],
      ["Типы `atomic.Int64`, `atomic.Bool`, `atomic.Pointer[T]`", "с 1.19; до них — функции `atomic.AddInt64` и `atomic.Value` без типа"],
      ["`sync.OnceFunc`, `OnceValue`, `OnceValues`", "с 1.21"],
      ["`sync.Map.Clear`, `atomic.AndInt32`…`OrUintptr` и методы `And`/`Or` у целочисленных типов", "с 1.23"],
      ["`sync.WaitGroup.Go`, `testing/synctest`", "с 1.25; на 1.24 — `Add(1)` и `defer Done()`, `synctest` — только как эксперимент"],
      ["`golang.org/x/sync`", "не стандартная библиотека: `singleflight` и `semaphore` — модуль `x/sync`, версия в `go.mod` (в катах — v0.18.0)"]
    ],
    blocks: [
      {
        id: "s1",
        title: "Блок 1. atomic и Mutex",
        refs: [
          { t: "Package sync/atomic", u: "https://pkg.go.dev/sync/atomic" },
          { t: "The Go Memory Model", u: "https://go.dev/ref/mem" }
        ],
        steps: [
          {
            id: "s1-1", label: "С1", title: "atomic: максимум через CAS-цикл", minutes: 15,
            doneWhen: "тест зелёный под `-race`; объяснено, почему `Load`, сравнение и `Store` теряют обновление, а `-race` молчит: гонки данных нет, есть потерянное обновление; сказано, что atomic делает неделимой операцию над одной переменной и даёт happens-before, но несколько переменных вместе не меняет — это С6",
            variation: "счётчик событий на обычном `int64`: `n++` из 100 горутин — `-race` показывает DATA RACE; `atomic.Int64.Add` обходится без цикла, потому что прибавить можно к любому текущему значению",
            links: ["p-peak", "c20", "c2", "sim5", "c74"],
            refs: [{ t: "The Go Memory Model: Atomic Values", u: "https://go.dev/ref/mem#atomic" }]
          },
          {
            id: "s1-2", label: "С2", title: "Mutex: Unlock на каждом пути, ресивер-указатель", minutes: 20,
            doneWhen: "тесты зелёные под `-race`, `Add` после ошибки не висит; сказано, что копию мьютекса ловит `go vet` (copylocks), а `go test` этой проверки не делает; устно — почему ввод-вывод и внешние вызовы под блокировкой плохи",
            variation: "`Add` проверяет лимит через `Len()` под той же блокировкой — второй `Lock` в той же горутине: `sync.Mutex` не реентерабельный, всё стоит",
            links: ["p-registry", "c21", "c55", "q8", "c74"],
            refs: [{ t: "sync: Mutex", u: "https://pkg.go.dev/sync@go1.27.3#Mutex" }]
          }
        ]
      },
      {
        id: "s2",
        title: "Блок 2. RWMutex и Once",
        refs: [
          { t: "Package sync", u: "https://pkg.go.dev/sync" }
        ],
        steps: [
          {
            id: "s2-1", label: "С3", title: "RWMutex: кэш без повторного RLock", minutes: 20,
            doneWhen: "тесты зелёные: читатели и писатель не встают; объяснено по документации `RWMutex`, почему повторный `RLock` блокирует при ждущем писателе; бенчмарк Mutex против RWMutex при 90% чтений — локально, без вывода «всегда быстрее»",
            variation: "верни в `GetOrDefault` вызов `Get`, запусти тест с `-timeout 5s` и найди в дампе горутин читателя, который ждёт второй `RLock`",
            links: ["p-rwcache", "p-safecache", "c21", "c55", "c74"],
            refs: [{ t: "sync: RWMutex", u: "https://pkg.go.dev/sync@go1.27.3#RWMutex" }]
          },
          {
            id: "s2-2", label: "С4", title: "Once и ленивая загрузка с повтором после ошибки", minutes: 25,
            doneWhen: "тесты зелёные: одна загрузка на 50 вызовов, повтор после ошибки; одной фразой — почему `sync.Once` здесь не подходит; названо, как он устроен: быстрый путь на `atomic.Bool`, медленный — под мьютексом (В1)",
            variation: "то же на `sync.OnceValues` — тест «повтор после ошибки» падает: ошибка запомнена навсегда",
            links: ["p-lazyload", "c22", "q13", "c74"],
            refs: [{ t: "sync: Once", u: "https://pkg.go.dev/sync@go1.27.3#Once" }]
          }
        ]
      },
      {
        id: "s3",
        title: "Блок 3. Cond: ждать условия в цикле",
        refs: [
          { t: "sync.Cond", u: "https://pkg.go.dev/sync#Cond" },
          { t: "Package testing/synctest", u: "https://pkg.go.dev/testing/synctest" }
        ],
        steps: [
          {
            id: "s3-1", label: "С5", title: "`sync.Cond`: ждать условия в цикле", minutes: 25,
            doneWhen: "тесты W6-7 зелёные; объяснено, почему `Wait` стоит в цикле `for`, и почему `Signal` здесь не ошибка — ждут только потребители, — а при общем `Cond` для производителей и потребителей может разбудить не того",
            variation: "добавь `Close`: после него `Get` на пустой очереди возвращает `(0, false)` — здесь нужен уже `Broadcast`",
            links: ["p-condqueue", "c56", "q47", "q46", "c74"],
            refs: [{ t: "sync: Cond", u: "https://pkg.go.dev/sync#Cond" }, { t: "testing/synctest", u: "https://pkg.go.dev/testing/synctest" }]
          }
        ]
      },
      {
        id: "s4",
        title: "Блок 4. Снимки и ленивые значения",
        refs: [
          { t: "atomic.Pointer", u: "https://pkg.go.dev/sync/atomic#Pointer" },
          { t: "sync.OnceValue", u: "https://pkg.go.dev/sync#OnceValue" }
        ],
        steps: [
          {
            id: "s4-1", label: "С6", title: "Снимок целиком: `atomic.Pointer` и `sync.OnceValue`", minutes: 25,
            doneWhen: "тесты W8-4 зелёные под `-race`; сказано, почему два поля `atomic.Int64` не делают пару атомарной и почему котировку нельзя менять после `Store`",
            variation: "новая котировка вычисляется из текущей — сдвиг обеих цен: `Load` и `Store` снова гонка, нужен цикл `CompareAndSwap`, как в С1",
            links: ["p-quotebook", "c20", "c2", "c74"],
            refs: [{ t: "sync/atomic: Pointer", u: "https://pkg.go.dev/sync/atomic#Pointer" }, { t: "sync: OnceValue", u: "https://pkg.go.dev/sync#OnceValue" }]
          }
        ]
      },
      {
        id: "s5",
        title: "Блок 5. sync.Map и Pool: когда нет",
        refs: [
          { t: "sync.Map", u: "https://pkg.go.dev/sync#Map" },
          { t: "sync.Pool", u: "https://pkg.go.dev/sync#Pool" }
        ],
        steps: [
          {
            id: "s5-1", label: "С7", title: "`sync.Map` и `Pool`: когда нет", minutes: 25,
            doneWhen: "тесты W9-4 зелёные; названы два случая, для которых оптимизирован `sync.Map` (по документации): ключ пишется один раз и много раз читается; горутины работают с непересекающимися наборами ключей; и сказано, что `Pool` может выбросить объект в любой момент",
            variation: "локально: бенчмарк `sync.Map` против `map` с `RWMutex` — чтение одних и тех же ключей и частая перезапись; в выводах — что быстрее у тебя и почему, без чужих чисел",
            links: ["p-poolbuf", "c24", "c15", "c74"],
            refs: [{ t: "sync: Map", u: "https://pkg.go.dev/sync#Map" }, { t: "sync: Pool", u: "https://pkg.go.dev/sync#Pool" }]
          }
        ]
      },
      {
        id: "s6",
        title: "Блок 6. Схлопывание запросов и вес",
        refs: [
          { t: "Package singleflight", u: "https://pkg.go.dev/golang.org/x/sync/singleflight" },
          { t: "Package semaphore", u: "https://pkg.go.dev/golang.org/x/sync/semaphore" }
        ],
        steps: [
          {
            id: "s6-1", label: "С8", title: "`singleflight`: одна загрузка на много вызывающих", minutes: 25,
            doneWhen: "тесты W10-1 зелёные; устно: когда звать `Forget` — сбросить ключ раньше конца загрузки, чтобы новые вызовы не присоединялись к зависшей",
            variation: "вызов после конца загрузки загружает снова: поставь `singleflight` за кэшем (c69) и объясни, что даёт каждый слой",
            links: ["p-singleflight", "c69", "c72", "c74"],
            refs: [{ t: "golang.org/x/sync/singleflight", u: "https://pkg.go.dev/golang.org/x/sync/singleflight" }]
          },
          {
            id: "s6-2", label: "С8+", title: "`semaphore.Weighted`: вес вместо счёта", minutes: 10, optional: true,
            doneWhen: "по исходнику `x/sync/semaphore` сказано: `Acquire(ctx, n)` ждёт, пока не освободится `n`, или до отмены `ctx` — тогда возвращает `ctx.Err()` и оставляет семафор как был; запрос больше ёмкости сразу уходит ждать отмены и не держит очередь; ожидающие обслуживаются по порядку — большой запрос впереди задерживает маленькие позади, зато сам не голодает; `TryAcquire` не встаёт в очередь и не обгоняет ждущих",
            variation: "семафор на `chan struct{}` из К3.5: как взять сразу `n` слотов и не застрять с частью из них, если `ctx` отменили на середине",
            links: ["p-workerpool"],
            refs: [{ t: "golang.org/x/sync/semaphore", u: "https://pkg.go.dev/golang.org/x/sync/semaphore" }, { t: "x/sync v0.18.0: semaphore.go", u: "https://github.com/golang/sync/blob/v0.18.0/semaphore/semaphore.go" }]
          }
        ]
      },
      {
        id: "s7",
        title: "Блок 7. Повторение: вариации",
        steps: [
          {
            id: "s7-1", label: "В1", title: "Свой Once на atomic.Bool", minutes: 10,
            doneWhen: "написан тест «второй вызов ждёт конца `f`» — медленная `f` и два вызова параллельно: на неправильном коде он падает, на своём `Once` зелёный; объяснено, зачем в `sync.Once` медленный путь под мьютексом и почему флаг ставится только после `f`",
            variation: "флаг через `CompareAndSwap(false, true)` и вызов `f` — именно такую реализацию комментарий в `sync/once.go` называет неверной: второй вызов не ждёт конца `f`",
            links: ["p-lazyload", "c22", "c20"],
            refs: [{ t: "Go 1.27.3: src/sync/once.go", u: "https://go.googlesource.com/go/+/refs/tags/go1.27.3/src/sync/once.go" }],
            review: [
              {
                title: "Once на одном флаге",
                question: "Две горутины вызывают `Do(f)` одновременно; `f` готовит значение, которым пользуются после `Do`. Что увидит вторая горутина и как это исправить?",
                code: "// Once runs f once.\ntype Once struct {\n\tdone atomic.Bool\n\tmu   sync.Mutex\n}\n\n// Do calls f if no call of Do has run it yet. The flag is set before f runs,\n// so a second caller sees it and returns while f is still working.\nfunc (o *Once) Do(f func()) {\n\tif !o.done.Load() {\n\t\to.done.Store(true)\n\t\tf()\n\t}\n}",
                answer: "Флаг ставится до `f`: вторая горутина видит `done == true` и возвращается сразу, пока первая ещё внутри `f`, — значение не готово. К тому же между `Load` и `Store` обе могут увидеть `false` и вызвать `f` дважды. Исправление — как в `sync.Once`: быстрый путь `if o.done.Load() { return }`, медленный под `o.mu`: снова проверить флаг, вызвать `f` и только потом `o.done.Store(true)` (через `defer`, чтобы флаг встал и при панике)."
              }
            ]
          },
          {
            id: "s7-2", label: "В2", title: "Два мьютекса: перевод A→B и B→A", minutes: 15,
            doneWhen: "написан тест: 5000 встречных переводов в каждую сторону под `-race` с таймаутом 2 с — на неправильном коде виснет до таймаута, после исправления зелёный, сумма балансов прежняя; блокировки берутся по возрастанию ID, как в W8-1",
            variation: "перевод самому себе: с порядком по ID второй `Lock` того же мьютекса — взаимная блокировка; проверка `from == to` в начале",
            links: ["p-transfers", "c55", "q41"],
            review: [
              {
                title: "Встречные переводы",
                question: "Одна горутина переводит A→B, другая B→A, тысячи раз. Почему тест виснет, и почему `-race` ничего не сообщает?",
                code: "func Transfer(from, to *Account, amount int64) {\n\tfrom.mu.Lock()\n\tdefer from.mu.Unlock()\n\tto.mu.Lock()\n\tdefer to.mu.Unlock()\n\tfrom.balance -= amount\n\tto.balance += amount\n}",
                answer: "Первая горутина держит A и ждёт B, вторая держит B и ждёт A — взаимная блокировка: порядок захвата зависит от направления перевода. Гонки данных нет — все обращения под мьютексами, поэтому `-race` молчит; виснет тест, ожидание на `sync.Mutex` synctest не видит, его ловит таймаут. Исправление — брать мьютексы в одном порядке для любой пары: сначала счёт с меньшим ID."
              }
            ]
          },
          {
            id: "s7-3", label: "В3", title: "Найти вложенный `RLock` по дампу горутин", minutes: 10,
            doneWhen: "написан тест: `Convert` из нескольких горутин и писатель параллельно; в дампе `go test -timeout 5s` на неправильном коде найдена горутина, у которой `sync.(*RWMutex).RLock` вызван из `Rate`, а `Rate` — из `Convert`; названы строка и исправление: `Convert` читает оба курса через `rate`, который мьютекс не берёт",
            links: ["p-rwcache", "c55"],
            refs: [{ t: "sync: RWMutex", u: "https://pkg.go.dev/sync#RWMutex" }],
            review: [
              {
                title: "Курсы валют под `RWMutex`",
                question: "Читатели зовут `Convert`, писатель — `Set`. Тест завис, `go test -timeout 5s` напечатал дамп: три горутины стоят в `RLock` прямо в `Convert`, одна — в `RLock` внутри `Rate`, вызванном из `Convert`, писатель — в `Lock` внутри `Set`. Кто кого ждёт и какая строка виновата?",
                code: "func (r *Rates) Rate(cur string) (int64, bool) {\n\tr.mu.RLock()\n\tdefer r.mu.RUnlock()\n\tv, ok := r.m[cur]\n\treturn v, ok\n}\n\nfunc (r *Rates) Convert(amount int64, from, to string) (int64, error) {\n\tr.mu.RLock()\n\tdefer r.mu.RUnlock()\n\tf, ok1 := r.Rate(from)\n\tt, ok2 := r.Rate(to)\n\tif !ok1 || !ok2 || t == 0 {\n\t\treturn 0, fmt.Errorf(\"convert %s to %s: no rate\", from, to)\n\t}\n\treturn amount * f / t, nil\n}",
                answer: "Виновата горутина, у которой `RLock` вызван из `Rate`, а `Rate` — из `Convert`: `Convert` уже держит чтение и просит его второй раз. Между двумя `RLock` пришёл писатель. `Lock` ждёт, пока читатели отпустят мьютекс, а пока он ждёт, `RWMutex` не пускает новых читателей — так писатель не голодает. Второй `RLock` ждёт писателя, писатель ждёт первый `RLock` той же горутины — круг. Остальные читатели стоят в первом `RLock` за писателем. Исправление — читать оба курса под одной блокировкой через `rate`, который мьютекс не берёт. `-race` такую взаимную блокировку не видит, `synctest` — тоже: `RWMutex` для него не «прочная» блокировка; остаётся таймаут теста и его дамп."
              }
            ]
          },
          {
            id: "s7-4", label: "В4", title: "`sync.OnceValues` с ошибкой", minutes: 10,
            doneWhen: "написан тест «загрузка после ошибки»: падает на `OnceValues` и проходит на мьютексе с флагом `loaded`; сказано, когда запомненная ошибка — нормально (конфигурация при старте: без неё сервис всё равно не поднимется) и когда нет (справочник из сети, как в С4: следующий вызов должен попробовать снова)",
            links: ["p-lazyload", "p-quotebook", "c22"],
            refs: [{ t: "sync: OnceValues", u: "https://pkg.go.dev/sync#OnceValues" }],
            review: [
              {
                title: "Список валют через `OnceValues`",
                question: "Провайдер справочника был недоступен на первом вызове и поднялся ко второму. Что вернёт второй `Get` и почему?",
                code: "type Currencies struct {\n\tget func() ([]string, error)\n}\n\nfunc New(load func() ([]string, error)) *Currencies {\n\treturn &Currencies{get: sync.OnceValues(load)}\n}\n\nfunc (c *Currencies) Get() ([]string, error) { return c.get() }",
                answer: "`sync.OnceValues` вызывает функцию один раз и дальше возвращает те же значения — вместе с ошибкой. Второй `Get` вернёт ту же ошибку «provider down», хотя провайдер уже работает, и так будет до перезапуска процесса. Для загрузки, которая может не получиться временно, нужен свой `Get` под мьютексом: флаг `loaded` ставится только после успеха, после ошибки следующий вызов загружает снова — как в С4. `OnceValues` уместен, когда ошибка окончательная: например, конфигурация при старте, без которой сервис всё равно не работает."
              }
            ]
          }
        ]
      }
    ]
  },
  "track-data": {
    title: "Трек: данные в Go",
    katasAreTasks: true,
    intro: [
      "Как Go-сервис читает и пишет данные: пустые значения и `NULL`, обход строк без утечки соединения, курсор, `context` в запросах, транзакции с повтором и outbox по ступеням. Те же каты стоят в днях плана недель 6–9; здесь они подряд, чтобы пройти тему целиком или вспомнить её перед собеседованием.",
      "Каты на `database/sql` с фейковым драйвером — задачи практикума с проверкой на сервере и запуском у себя в go-prep. Каты на PostgreSQL — только локально: `docker compose up -d` и `DATABASE_URL`. Перед первой катой — справка «`database/sql` за 10 минут», итог трека — «10 практик работы с данными»."
    ],
    rules: [
      ["Без подсказок", "пиши с чистого листа; подсказки задачи — после своей попытки"],
      ["На время", "10–25 минут на кату"],
      ["Вслух по-английски", "одна-две фразы: что было сломано и почему исправление верное"],
      ["Готово, когда", "`go test -race` зелёный; на вопрос «что будет с соединением и транзакцией на каждом пути выхода» есть по одному предложению"],
      ["Фейковый драйвер", "в конце теста — блок `fakedb`, его не редактируют: он отвечает на запросы по сценарию и пишет журнал `begin/exec/query/commit/rollback`; пул из одного соединения делает незакрытые `rows` и незавершённую транзакцию видимыми сразу"],
      ["PostgreSQL локально", "`compose.yaml` лежит в кате; тесты собираются только с `-tags pgdb`, поэтому CI go-prep без базы не краснеет; с тегом и без `DATABASE_URL` тест падает с подсказкой — пропуск выглядел бы зелёным"],
      ["Вариация", "после решения — одно изменённое условие из шага"]
    ],
    versions: [
      ["`sql.Null[T]`", "с 1.22; до него — `sql.NullString`, `sql.NullInt64` и другие типы по одному на тип"],
      ["`range` по функции, пакет `iter`", "с 1.23: обход строк можно отдать как `iter.Seq2`"],
      ["`context.WithoutCancel`", "с 1.21: работа переживает отмену запроса, но сохраняет его значения"],
      ["`testing/synctest`", "с 1.25; каты с таймаутами проверяются без настоящего ожидания"]
    ],
    blocks: [
      {
        id: "d1",
        title: "Блок 1. Чтение и пустые значения",
        refs: [
          { t: "Package database/sql", u: "https://pkg.go.dev/database/sql" },
          { t: "Go: Querying for data", u: "https://go.dev/doc/database/querying" }
        ],
        steps: [
          {
            id: "d1-1", label: "Д1.1", title: "`GetAccount`: строки нет — доменная ошибка", minutes: 15,
            doneWhen: "тесты задачи зелёные; по-английски одной фразой: почему наверх уходит доменная `ErrAccountNotFound`, а не `sql.ErrNoRows`, — обработчик отвечает 404, не зная о базе; обрыв соединения при этом остаётся сбоем, а не «не найдено»",
            variation: "pgx: `pgx.ErrNoRows` оборачивает `sql.ErrNoRows` — `errors.Is(err, sql.ErrNoRows)` находит его, а `err == sql.ErrNoRows` — нет",
            links: ["p-getaccount", "c47", "c60"],
            refs: [{ t: "database/sql: ErrNoRows", u: "https://pkg.go.dev/database/sql@go1.27.3#ErrNoRows" }]
          },
          {
            id: "d1-2", label: "Д1.2", title: "Колонки с `NULL`: указатели и `sql.Null[T]`", minutes: 15,
            doneWhen: "тесты зелёные; названо, что выбрать для JSON-ответа: указатель даёт `null`, а `sql.Null[int64]` без своего `MarshalJSON` — объект `{\"V\":0,\"Valid\":false}`",
            variation: "`COALESCE(nickname, '')` в SQL — когда допустимо и что теряется: пустая строка становится неотличимой от отсутствия",
            links: ["p-nullcols", "c47"],
            refs: [{ t: "database/sql: Null[T]", u: "https://pkg.go.dev/database/sql@go1.27.3#Null" }]
          },
          {
            id: "d1-3", label: "Д1.3", title: "Пустой список: `[]` в JSON, а не `null`", minutes: 10,
            doneWhen: "тесты зелёные; объяснено, почему пустой результат — `[]Transfer{}`, а ошибка — `nil` и ошибка, и чем «нет счёта» (404) отличается от «нет переводов» (200 и `[]`)",
            variation: "«нет счёта» против «нет переводов»: 404 против `[]` — в каком слое это различие",
            links: ["p-emptylist", "c47", "c60"],
            refs: [{ t: "Go wiki: Declaring empty slices", u: "https://go.dev/wiki/CodeReviewComments#declaring-empty-slices" }]
          }
        ]
      },
      {
        id: "d2",
        title: "Блок 2. Обход строк и курсор",
        refs: [
          { t: "sql.Rows", u: "https://pkg.go.dev/database/sql#Rows" }
        ],
        steps: [
          {
            id: "d2-1", label: "Д2.1", title: "Ошибка посреди обхода: `rows.Err()` после цикла", minutes: 15,
            doneWhen: "тесты зелёные, в том числе обрыв на 3-й строке и `InUse == 0` после него; сказано, почему без `rows.Err()` обрыв выглядит как короткий, но полный список",
            variation: "соединение рвётся на первой строке: без `rows.Err()` функция вернула бы пустой список — «переводов нет» вместо сбоя",
            links: ["p-midrows", "q18", "c47"],
            refs: [{ t: "database/sql: Rows.Err", u: "https://pkg.go.dev/database/sql@go1.27.3#Rows.Err" }]
          },
          {
            id: "d2-2", label: "Д2.2", title: "Ранний `return` из цикла по `rows`", minutes: 15,
            doneWhen: "тесты зелёные при пуле из одного соединения: после трёх ранних выходов подряд `InUse == 0`; объяснено, почему `rows.Close()` после цикла не спасает",
            variation: "`QueryRow`: почему там закрывать нечего — `Scan` закрывает строки сам",
            links: ["p-earlyreturn", "q19", "c47"],
            refs: [{ t: "database/sql: Rows.Close", u: "https://pkg.go.dev/database/sql@go1.27.3#Rows.Close" }]
          },
          {
            id: "d2-3", label: "Д2.3", title: "Keyset-курсор вместо `OFFSET`", minutes: 25,
            doneWhen: "тесты каты зелёные на PostgreSQL — запуск и база — в справке «Каты на PostgreSQL»; тесты собираются только с `-tags pgdb`; объяснено, почему `OFFSET` при вставке между страницами повторяет строку, а сравнение `(created_at, id) < ($2, $3)` — нет, и зачем `id` в курсоре при одинаковом `created_at`",
            variation: "сортировка по возрастанию; после пункта об индексах — `EXPLAIN` запроса страницы без узла `Sort` на индексе `(account_id, created_at DESC, id DESC)`",
            links: ["g-data-pg-keyset", "c54"],
            refs: [{ t: "PostgreSQL 16: Row constructor comparison", u: "https://www.postgresql.org/docs/16/functions-comparisons.html#ROW-WISE-COMPARISON" }, { t: "Use The Index, Luke: paging through results", u: "https://use-the-index-luke.com/no-offset" }]
          },
          {
            id: "d2-4", label: "Д2.4", title: "Итератор `iter.Seq2`: строки потоком", minutes: 20,
            doneWhen: "тесты зелёные: `break` после первой строки освобождает соединение, обрыв на 2-й даёт `[t1]` и ошибку последней парой; объяснено, что после `break` вызов `yield` возвращает `false`, итератор делает `return` и срабатывает его `defer rows.Close()`",
            variation: "против `pgx.CollectRows`: когда грузить всё в срез, а когда идти потоком — и что дольше держит соединение",
            links: ["p-rowsiter", "c47", "g-iterators"],
            refs: [{ t: "iter: Seq2", u: "https://pkg.go.dev/iter@go1.27.3#Seq2" }]
          }
        ]
      },
      {
        id: "d3",
        title: "Блок 3. Context в запросах",
        refs: [
          { t: "Go: Canceling in-progress operations", u: "https://go.dev/doc/database/cancel-operations" }
        ],
        steps: [
          {
            id: "d3-1", label: "Д3.1", title: "Таймаут запроса от `ctx` вызывающего", minutes: 15,
            doneWhen: "тесты зелёные: медленная база — ровно `QueryTimeout`, отмена вызывающим через 500 мс — ровно 500 мс и `context.Canceled`; сказано, почему таймаут выводится из `ctx` вызывающего, а не из `context.Background()`",
            variation: "та же функция с `db.QueryRow` без `ctx`: `synctest` сообщает, что все горутины пузыря заблокированы, — в обычном тесте это был бы зависший тест до `-timeout`",
            links: ["p-querytimeout", "c22", "c72", "q9"],
            refs: [{ t: "Go: Canceling in-progress database operations", u: "https://go.dev/doc/database/cancel-operations" }]
          },
          {
            id: "d3-2", label: "Д3.2", title: "Итог после ухода клиента: `WithoutCancel` и свой таймаут", minutes: 15,
            doneWhen: "тесты зелёные: при отменённом `ctx` статус записан и у записи есть дедлайн, зависшая база — `DeadlineExceeded` ровно через `SettleTimeout`; объяснено, что `context.WithoutCancel` оставляет значения и убирает отмену, а `context.Background()` теряет и значения",
            variation: "запись из горутины после ответа: чем `go FinishPayment(...)` хуже синхронной записи с `WithoutCancel` — кто дождётся её при остановке сервиса",
            links: ["p-detached", "c22", "c68", "q10"],
            refs: [{ t: "context: WithoutCancel", u: "https://pkg.go.dev/context@go1.27.3#WithoutCancel" }]
          }
        ]
      },
      {
        id: "d4",
        title: "Блок 4. Транзакции",
        refs: [
          { t: "Go: Executing transactions", u: "https://go.dev/doc/database/execute-transactions" },
          { t: "PostgreSQL: Serialization Failure Handling", u: "https://www.postgresql.org/docs/16/mvcc-serialization-failure-handling.html" }
        ],
        steps: [
          {
            id: "d4-1", label: "Д4.1", title: "`WithTx`: одна транзакция на работу", minutes: 20,
            doneWhen: "тесты W8-5 зелёные; объяснено, почему `defer tx.Rollback()` сразу после `BeginTx` покрывает и ошибку, и панику, и почему запрос через `db` внутри работы при пуле из одного соединения ждёт вечно",
            variation: "транзакция в `context`, как `txctx` в банке Pinkponies: вложенный вызов присоединяется к внешней транзакции — плюсы и цена по сравнению с замыканием",
            links: ["p-withtx", "c47", "c67"],
            refs: [{ t: "Go: Executing transactions", u: "https://go.dev/doc/database/execute-transactions" }]
          },
          {
            id: "d4-2", label: "Д4.2", title: "Повтор при 40001 и 40P01", minutes: 20,
            doneWhen: "тесты W8-6 зелёные; сказано, почему повторяется вся транзакция, а не один запрос, почему 23505 не повторяют в общем помощнике и почему пауза — `select` с `ctx.Done()`, а не `time.Sleep`",
            variation: "локально: настоящий 40001 — две транзакции `SERIALIZABLE` читают и обновляют одни строки; `RetryTx` доводит одну из них до конца",
            links: ["p-retrytx", "c49", "c50"],
            refs: [{ t: "PostgreSQL 16: Serialization Failure Handling", u: "https://www.postgresql.org/docs/16/mvcc-serialization-failure-handling.html" }]
          }
        ]
      },
      {
        id: "d5",
        title: "Блок 5. Outbox по ступеням",
        refs: [
          { t: "PostgreSQL: SELECT … FOR UPDATE SKIP LOCKED", u: "https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE" }
        ],
        steps: [
          {
            id: "d5-1", label: "Д5.1", title: "Outbox: минимум на `database/sql`", minutes: 25,
            doneWhen: "тесты W9-5 зелёные; сказано, почему событие — в транзакции перевода, почему пометка — после `Publish` и что значит at-least-once для потребителя",
            variation: "relay читает пачку из 10 событий одним запросом и публикует их по порядку: что делать, если брокер отказал на шестом",
            links: ["p-outboxsql", "c52", "q42"],
            refs: [{ t: "microservices.io: Transactional outbox", u: "https://microservices.io/patterns/data/transactional-outbox.html" }]
          },
          {
            id: "d5-2", label: "Д5.2", title: "Пачка и два relay: `FOR UPDATE SKIP LOCKED`", minutes: 25,
            doneWhen: "тесты каты зелёные на PostgreSQL — запуск и база — в справке «Каты на PostgreSQL»; тесты собираются только с `-tags pgdb`; объяснено, что без `FOR UPDATE` два relay отправляют одни и те же события, а без `SKIP LOCKED` второй ждёт, пока первый не закончит пачку; почему пачка — одна транзакция и что случится с ней при отказе брокера",
            variation: "два relay берут соседние пачки: почему события одного счёта могут уйти не по порядку и чем это лечат — ключ сообщения, один relay на ключ или порядок у потребителя",
            links: ["g-data-pg-outboxbatch", "c66", "c52"],
            refs: [{ t: "PostgreSQL 16: The Locking Clause", u: "https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE" }]
          },
          {
            id: "d5-3", label: "Д5.3", title: "Аренда вместо открытой транзакции", minutes: 25,
            doneWhen: "тесты каты зелёные на PostgreSQL — запуск и база — в справке «Каты на PostgreSQL»; тесты собираются только с `-tags pgdb`; объяснено, почему аренда коммитится сразу, а публикация идёт вне транзакции, что происходит с событиями упавшего relay и почему время берётся у вызывающего, а не `now()` базы",
            variation: "fencing: `MarkPublished` помечает событие, только если аренда ещё своя (`claimed_until` совпадает с выданным); что без этого сломает relay, который уснул дольше аренды",
            links: ["g-data-pg-lease", "c66"],
            refs: [{ t: "PostgreSQL 16: UPDATE … RETURNING", u: "https://www.postgresql.org/docs/16/sql-update.html" }]
          },
          {
            id: "d5-4", label: "Д5.4", title: "Попытки и ядовитое событие — вариация W9-3", minutes: 10,
            doneWhen: "вариация задачи W9-3 сделана в своём `go-prep`: у события `attempts`, после N неудачных `Publish` — `dead`, а более позднее событие того же ключа ждёт раннее; сказано, чем отличается парковка ключа у relay от парковки у потребителя",
            variation: "после `dead` продолжать ключ или держать его, как в W9-3: чем платим в каждом случае",
            links: ["p-dlq", "c66"]
          },
          {
            id: "d5-5", label: "Д5.5", title: "Будильник, уборка, CDC", minutes: 10, oral: true,
            doneWhen: "вслух по-английски: опрос раз в 200 мс грузит базу — будильник после `COMMIT` (канал на 1 или `LISTEN/NOTIFY`), опрос остаётся страховкой; опубликованное убирают пачками или партициями; на CDC (логическая репликация, Debezium) переходят, когда событий много или их читают несколько систем",
            variation: "что теряется, если `NOTIFY` послан, а relay в этот момент перезапускался, — и почему опрос всё равно нужен",
            links: ["c66", "c52"],
            refs: [{ t: "PostgreSQL 16: NOTIFY", u: "https://www.postgresql.org/docs/16/sql-notify.html" }]
          }
        ]
      }
    ]
  },
  "track-docker": {
    title: "Трек: Docker для Go-сервиса",
    reviewFixture: [
      "docs/verification/fixtures/docker/review/df12-1.Dockerfile",
      "docs/verification/fixtures/docker/review/df12-3.Dockerfile",
      "docs/verification/fixtures/compose/review/dc11.compose.yaml",
      "docs/verification/fixtures/compose/review/dc12.compose.yaml",
      "docs/verification/fixtures/build/review/df12-2.Dockerfile"
    ],
    intro: [
      "Набить руку на Dockerfile для Go: написать его с чистого листа за пять минут и за столько же найти ошибки в чужом. В каждой кате один и тот же маленький сервис и одно новое требование к образу.",
      "Проверка двойная. На странице — по тексту: что не так, в какой строке и чем это кончится. У себя — `check.sh`: он собирает образ, запускает контейнер и останавливает его. Сервис, проверка и эталоны — в справке «Каты на Docker».",
      "Блок 4 — про Compose: тот же подход, но сервису нужна база. Там своя проверка, `check-compose.sh`, и своя справка — «Каты на Compose».",
      "Блоки 5 и 6 — про сборку настоящего проекта: зависимости, приватный модуль, cgo, два сервиса из одного файла. Проверка — `check-build.sh`, справка — «Каты на сборку»."
    ],
    rules: [
      [
        "Без подсказок",
        "файл пишешь с чистого листа; эталон в справке свёрнут — открой после своей попытки"
      ],
      [
        "На время",
        "5–15 минут на кату; когда DF1 получается за 3 минуты, круг пройден"
      ],
      [
        "Готово, когда",
        "скрипт блока — `check.sh`, `check-compose.sh` или `check-build.sh` — пишет «Готово: всё сошлось», а на вопрос каты есть ответ одним предложением"
      ],
      [
        "Правила и сборка",
        "проверка по тексту не собирает образ: она может пропустить ошибку, которую найдёт `check.sh`"
      ],
      [
        "Вариация",
        "после решения — одно изменённое условие из шага; несколько вариаций ломают образ нарочно, чтобы увидеть ошибку своими глазами"
      ]
    ],
    versionsTitle: "Образы и сборщик: что проговорить",
    versions: [
      [
        "Сборщик",
        "без плагина `buildx` команда `docker build` работает старым сборщиком и пишет `DEPRECATED`. Каты первых четырёх блоков собирает и он; `RUN --mount`, `COPY --chmod` и `<Dockerfile>.dockerignore` умеет только BuildKit"
      ],
      [
        "`golang:1.27-alpine` и `golang:1.27`",
        "в первом нет C-компилятора, и cgo там выключен сам: `go env CGO_ENABLED` — 0. Во втором, на Debian, — 1"
      ],
      [
        "distroless",
        "`static-debian13:nonroot` запускает процесс под uid 65532, тот же образ без тега — под root"
      ],
      [
        "Размер образа",
        "`docker images` в Docker 24 показывает у DF1 9 МБ, в Docker 29 — 16: новые версии хранят и считают образы иначе. Сравнивай размеры на одной версии"
      ],
      [
        "`-tags timetzdata`",
        "встраивает базу часовых поясов в бинарь, это около 450 КБ; то же делает `import _ \"time/tzdata\"`"
      ]
    ],
    blocks: [
      {
        id: "f0",
        title: "Блок 0. Окружение",
        steps: [
          {
            id: "f0-1",
            label: "D0",
            title: "Docker отвечает, сервис для кат запускается",
            whenRU: "один раз, перед первой катой",
            doneWhen: "`docker version` показывает и клиента, и сервер; `main.go`, `go.mod` и `check.sh` лежат в папке `docker` твоего go-prep; `go run .` отвечает на `curl localhost:8080/version` словом `dev`, а `Ctrl+C` останавливает его строкой `stopped cleanly`. С блока 5 нужен ещё плагин: `docker buildx version` печатает его версию",
            links: [
              "g-docker-run",
              "g-docker-svc",
              "g-build-run"
            ],
            refs: [
              {
                t: "Dockerfile reference",
                u: "https://docs.docker.com/reference/dockerfile/"
              }
            ]
          }
        ]
      },
      {
        id: "f1",
        title: "Блок 1. Основа",
        refs: [
          {
            t: "Docker: Multi-stage builds",
            u: "https://docs.docker.com/build/building/multi-stage/"
          },
          {
            t: "GoogleContainerTools/distroless",
            u: "https://github.com/GoogleContainerTools/distroless"
          }
        ],
        steps: [
          {
            id: "f1-1",
            label: "DF1",
            title: "Многоэтапная сборка за пять минут",
            minutes: 10,
            whenRU: "вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose",
            doneWhen: "`sh check.sh df1` сходится: образ меньше 20 МБ, процесс не root, оболочки нет, `docker stop` не ждёт. Сказано, что уходит вместе с первым этапом и почему бинарь собран с `CGO_ENABLED=0`",
            variation: "собери тот же сервис на `golang:1.27` (Debian) без `CGO_ENABLED=0`. Контейнер упадёт с `exec /svc: no such file or directory`, хотя файл на месте. Найди, какого файла не хватает на самом деле",
            sayEN: "The first stage has the compiler and the sources. The final stage is distroless static plus the binary, so the image is about nine megabytes and has no shell. I build with CGO_ENABLED=0: the binary is static and needs no libc, which distroless static doesn’t have.",
            dockerfile: [
              "stages",
              "tags",
              "static",
              "cgo",
              "trim",
              "user",
              "exec"
            ],
            links: [
              "g-docker-df1"
            ]
          },
          {
            id: "f1-2",
            label: "DF7",
            title: "Версия в бинаре",
            minutes: 5,
            whenRU: "вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose",
            doneWhen: "`sh check.sh df7` сходится: `/version` отвечает тем, что пришло в `--build-arg VERSION=…`, а без аргумента — `dev`. Объяснено, почему `ARG` объявлен внутри этапа сборки, а не до первого `FROM`, и какие шаги пересоберутся при новой версии",
            variation: "передай версию из `git describe --tags --always --dirty`: что покажет сервис, собранный с незакоммиченной правкой, и почему новый файл без `git add` версию не изменит?",
            dockerfile: [
              "stages",
              "tags",
              "static",
              "cgo",
              "trim",
              "version",
              "user",
              "exec"
            ],
            links: [
              "g-docker-df7"
            ],
            refs: [
              {
                t: "Dockerfile reference: ARG и кэш сборки",
                u: "https://docs.docker.com/reference/dockerfile/#impact-on-build-caching"
              }
            ]
          },
          {
            id: "f1-3",
            label: "DF9",
            title: "`.dockerignore`",
            minutes: 10,
            whenRU: "вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose",
            doneWhen: "`sh check.sh df9` сходится: `.git`, `bin/` и файлы `.env` на любой глубине в сборку не попадают, а правка README не пересобирает сервис. Сказано, чем `*.env` отличается от `**/*.env`",
            variation: "запиши тот же список наоборот: сначала `*`, потом `!main.go` и `!go.mod`. Когда так надёжнее и что случится с новым файлом `.go`?",
            links: [
              "g-docker-df9"
            ],
            refs: [
              {
                t: "Docker: Build context, .dockerignore",
                u: "https://docs.docker.com/build/concepts/context/#dockerignore-files"
              }
            ]
          },
          {
            id: "f1-4",
            label: "DF3",
            title: "scratch: всё принести самому",
            minutes: 15,
            whenRU: "вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose",
            doneWhen: "`sh check.sh df3` сходится. Названы четыре вещи, которые distroless давал даром, — сертификаты, часовые пояса, `/tmp` и пользователь — и что случится без каждой",
            variation: "допиши в сервис запрос на любой адрес по HTTPS и убери сертификаты: ошибка будет `x509: certificate signed by unknown authority`. Потом реши, что взял бы для своего сервиса — scratch или distroless — и почему",
            sayEN: "Scratch is empty: no CA certificates, no time zone database, no /tmp and no users. I copy the certificates, embed the zones with the timetzdata tag, add a writable /tmp and run as a numeric UID. For most services distroless gives the same for about two more megabytes.",
            dockerfile: [
              "tags",
              "scratch",
              "cgo",
              "trim",
              "certs",
              "zones",
              "tmp",
              "user",
              "exec"
            ],
            links: [
              "g-docker-df3"
            ],
            refs: [
              {
                t: "Package time/tzdata",
                u: "https://pkg.go.dev/time/tzdata"
              }
            ]
          }
        ]
      },
      {
        id: "f3",
        title: "Блок 2. Процесс в контейнере",
        refs: [
          {
            t: "docker container stop",
            u: "https://docs.docker.com/reference/cli/docker/container/stop/"
          }
        ],
        steps: [
          {
            id: "f3-1",
            label: "DF4",
            title: "Остановка без SIGKILL",
            minutes: 10,
            whenRU: "вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose",
            doneWhen: "дано: `docker stop` ждёт 10 секунд, код выхода 137. После правки `sh check.sh df4` сходится: сервис останавливается сам, код 0. Показано через `docker top`, кто был первым процессом до правки и кто стал после",
            variation: "убери скрипт и напиши `ENTRYPOINT /svc` строкой, сначала на `debian:13-slim`, потом на `alpine:3.22`. На Debian сигнал теряется, на Alpine нет: там оболочка заменяет себя последней командой. Почему на это нельзя полагаться?",
            sayEN: "Docker sends SIGTERM to PID 1. If PID 1 is a shell that doesn’t exec the service, the signal stops there: after ten seconds Docker sends SIGKILL, and the exit code is 137. So I use the exec form, or I put exec on the last line of the entrypoint script.",
            links: [
              "g-docker-df4",
              "c59",
              "p-shutdown"
            ]
          },
          {
            id: "f3-2",
            label: "DF5",
            title: "Healthcheck без оболочки",
            minutes: 10,
            whenRU: "вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose",
            doneWhen: "`sh check.sh df5` сходится: контейнер `healthy` за несколько секунд. Сказано, почему проверку делает сам бинарь и кто смотрит на результат: Compose ждёт его в `depends_on` с `condition: service_healthy`, а Kubernetes читает свои пробы, не `HEALTHCHECK`",
            variation: "убери `--interval`: контейнер станет `healthy` только через полминуты. Почему, и сколько тогда простоит всё, что его ждёт?",
            dockerfile: [
              "stages",
              "tags",
              "static",
              "cgo",
              "user",
              "exec",
              "health"
            ],
            links: [
              "g-docker-df5",
              "c59"
            ],
            refs: [
              {
                t: "Dockerfile reference: HEALTHCHECK",
                u: "https://docs.docker.com/reference/dockerfile/#healthcheck"
              }
            ]
          }
        ]
      },
      {
        id: "f7",
        title: "Блок 3. Ревью чужого Dockerfile",
        refs: [
          {
            t: "Docker: Build secrets",
            u: "https://docs.docker.com/build/building/secrets/"
          }
        ],
        steps: [
          {
            id: "f7-1",
            label: "DF12.1",
            title: "Всё в одном образе",
            minutes: 15,
            whenRU: "вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose",
            doneWhen: "найдены все пять проблем, у каждой названо последствие; исправленный файл проходит проверку по правилам и `sh check.sh df1`",
            variation: "запусти файл как есть и останови: сколько ждёт `docker stop` и почему?",
            dockerfile: [
              "stages",
              "tags",
              "static",
              "cgo",
              "trim",
              "copy",
              "user",
              "exec"
            ],
            links: [
              "g-docker-df1"
            ],
            review: [
              {
                title: "пять проблем",
                question: "Файл собирается, сервис отвечает. Найди пять проблем: четыре скажутся на проде, одна запутает того, кто читает файл.",
                code: "FROM golang:latest\nWORKDIR /app\nADD . .\nRUN go build -o svc .\nEXPOSE 8080\nCMD ./svc",
                answer: "1) Один этап: в образе остались компилятор и исходники, он весит около гигабайта вместо 9 МБ. 2) `golang:latest`: завтра под тегом окажется другая версия Go. 3) `ADD` вместо `COPY`: здесь результат тот же, но `ADD` умеет распаковать архив, названный источником, и скачать по адресу — читатель ищет подвох. 4) Нет `USER`: сервис работает от root. 5) `CMD ./svc` строкой: образ на Debian, первым процессом остаётся `/bin/sh`, `docker stop` ждёт 10 секунд и убивает сервис с кодом 137. При переносе в distroless понадобится ещё `CGO_ENABLED=0`: здесь cgo включён."
              }
            ]
          },
          {
            id: "f7-2",
            label: "DF12.3",
            title: "Секреты и сигналы",
            minutes: 15,
            whenRU: "вне дней плана; пригодится к неделе 7, где сервис впервые едет в Compose",
            doneWhen: "найдены все пять проблем; показано командой, где виден каждый из двух секретов; исправленный файл проходит проверку по правилам и `sh check.sh df5`",
            variation: "перенеси `ARG` с токеном в этап сборки: из истории финального образа он исчезнет. Где он всё равно останется и чем его передают правильно?",
            dockerfile: [
              "stages",
              "tags",
              "static",
              "cgo",
              "secrets",
              "user",
              "exec",
              "health"
            ],
            links: [
              "g-docker-df5",
              "c71"
            ],
            review: [
              {
                title: "пять проблем, два секрета",
                question: "Сборка многоэтапная, версии на месте, пользователь не root. Найди пять проблем; для секретов назови команду, которой их достанут из готового образа.",
                code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/svc .\n\nFROM debian:13-slim\nENV DB_PASSWORD=not-a-real-password\nARG CONFIG_TOKEN\nRUN echo \"config for ${CONFIG_TOKEN:+token}\" > /etc/katasvc.conf\nCOPY --from=build /out/svc /svc\nUSER 65532:65532\nEXPOSE 8080\nHEALTHCHECK --interval=2s --timeout=3s --retries=3 CMD curl -f http://localhost:8080/healthz\nENTRYPOINT /svc",
                answer: "1) `ENV DB_PASSWORD`: пароль виден в `docker inspect` и у каждого процесса контейнера; его передают при запуске. 2) `ARG CONFIG_TOKEN` в финальном этапе: значение осталось в `docker history --no-trunc`; для сборки есть `RUN --mount=type=secret`. 3) `HEALTHCHECK` через `curl`: в `debian:13-slim` его нет, контейнер навсегда `unhealthy` с ошибкой `curl: not found`. 4) `ENTRYPOINT /svc` строкой на Debian: SIGTERM не доходит, 10 секунд ожидания и код 137. 5) Финальный образ — целый Debian: больше ста мегабайт, оболочка и пакетный менеджер, которых сервису не нужно."
              }
            ]
          }
        ]
      },
      {
        id: "f8",
        title: "Блок 4. Compose: сервис и база",
        refs: [
          {
            t: "Compose: порядок запуска",
            u: "https://docs.docker.com/compose/how-tos/startup-order/"
          },
          {
            t: "Compose file reference: services",
            u: "https://docs.docker.com/reference/compose-file/services/"
          }
        ],
        steps: [
          {
            id: "f8-1",
            label: "DC1",
            title: "Сервис и PostgreSQL с чистого листа",
            minutes: 15,
            whenRU: "вне дней плана; начни перед четвергом недели 7 — там Compose с PostgreSQL стоит в плане",
            doneWhen: "`sh check-compose.sh dc1` сходится: `up --wait` возвращает 0, оба сервиса здоровы, app стартует с первого раза. Сказано, чем `depends_on` списком отличается от `condition: service_healthy`",
            variation: "оставь `depends_on: [postgres]`: app упадёт с `connection refused`. Потом добавь ему `restart: always` — и `up` станет зелёным. Почему это хуже, чем падение?",
            sayEN: "depends_on with a list only orders the start of containers; it doesn’t wait until the database accepts connections. So the database gets a health check, and the service waits for condition: service_healthy. Both have health checks, so the exit code of docker compose up --wait tells me if the stack is ready.",
            links: [
              "g-compose-dc1",
              "g-docker-df5"
            ]
          },
          {
            id: "f8-2",
            label: "DC3",
            title: "База здорова раньше времени",
            minutes: 10,
            whenRU: "вне дней плана; начни перед четвергом недели 7 — там Compose с PostgreSQL стоит в плане",
            doneWhen: "дано: healthcheck базы зелёный, а app всё равно падает с `connection refused`, но только на чистом томе. После правки `sh check-compose.sh dc3` сходится трижды подряд. Объяснено, что делает сервер, пока выполняет скрипты из `/docker-entrypoint-initdb.d`",
            variation: "подожди секунд десять и запусти `up` ещё раз, не делая `down`: ошибка исчезнет. Почему её обычно находят в CI, а не у себя?",
            links: [
              "g-compose-dc3"
            ],
            refs: [
              {
                t: "Образ postgres: том, init-скрипты, пароль из файла",
                u: "https://hub.docker.com/_/postgres"
              }
            ]
          },
          {
            id: "f8-3",
            label: "DC4",
            title: "Миграция — одноразовый сервис",
            minutes: 15,
            whenRU: "вне дней плана; начни перед четвергом недели 7 — там Compose с PostgreSQL стоит в плане",
            doneWhen: "`sh check-compose.sh dc4` сходится: таблица есть до первого запроса, а при упавшей миграции `up` возвращает ошибку и app не стартует. Названо условие, на котором это держится",
            variation: "замени своё условие для `migrate` на `service_started` и сломай миграцию: app работает, `/notes` отвечает 500, а в логе app — `relation \"notes\" does not exist`. С Compose 5.3 для такой подготовки есть `pre_start`: прочитай, чем он удобнее отдельного сервиса",
            sayEN: "Migrations are a one-shot service with the same image and another command. The app depends on it with condition: service_completed_successfully, so a failed migration stops the start: I get a non-zero exit code, not a running service without tables.",
            links: [
              "g-compose-dc4",
              "c64"
            ],
            refs: [
              {
                t: "Compose: pre_start — после своего решения",
                u: "https://docs.docker.com/compose/how-tos/init-containers/"
              }
            ]
          },
          {
            id: "f8-4",
            label: "DC5",
            title: "Сколько ждать остановки",
            minutes: 15,
            whenRU: "вне дней плана; начни перед четвергом недели 7 — там Compose с PostgreSQL стоит в плане",
            doneWhen: "`sh check-compose.sh dc5` сходится: отчёт на 15 секунд доходит до клиента, app выходит сам с кодом 0. Срок в `stop_grace_period` посчитан, а не угадан: названо, из чего он складывается",
            variation: "поставь 5 секунд — меньше, чем таймаут `Shutdown` в коде (20). Какой из двух сработает первым и что увидит клиент?",
            sayEN: "By default Compose sends SIGTERM, waits ten seconds and then sends SIGKILL. A request that takes fifteen seconds is cut, and the client gets an empty reply. So the grace period must be longer than the shutdown timeout in the code, and that one longer than the slowest request.",
            links: [
              "g-compose-dc5",
              "c59",
              "p-shutdown"
            ]
          },
          {
            id: "f8-5",
            label: "DC9",
            title: "Где живут данные",
            minutes: 15,
            whenRU: "вне дней плана; начни перед четвергом недели 7 — там Compose с PostgreSQL стоит в плане",
            doneWhen: "`sh check-compose.sh dc9` сходится: заметка переживает `down` и `up` и исчезает после `down -v`. Сказано, куда данные девались без именованного тома",
            variation: "поменяй образ на `postgres:18-alpine`, не трогая том: база не поднимется и сама объяснит почему. Каким стал путь тома?",
            links: [
              "g-compose-dc9"
            ],
            refs: [
              {
                t: "Образ postgres: том, init-скрипты, пароль из файла",
                u: "https://hub.docker.com/_/postgres"
              }
            ]
          },
          {
            id: "f8-6",
            label: "DC8",
            title: "Пароль не в environment",
            minutes: 15,
            whenRU: "вне дней плана; начни перед четвергом недели 7 — там Compose с PostgreSQL стоит в плане",
            doneWhen: "`sh check-compose.sh dc8` сходится: пароля нет ни в `docker inspect`, ни в `docker compose config`, а сервис и база его знают. Показано, где он лежит внутри контейнера",
            variation: "сравни с `environment: { PASSWORD: \"${PASSWORD}\" }` и файлом `.env`: в git пароля нет. А где он всё ещё виден?",
            links: [
              "g-compose-dc8",
              "c71"
            ],
            refs: [
              {
                t: "Compose: секреты",
                u: "https://docs.docker.com/compose/how-tos/use-secrets/"
              }
            ]
          },
          {
            id: "f8-7",
            label: "DC11",
            title: "Ревью: стек, который «работает»",
            minutes: 15,
            whenRU: "вне дней плана; начни перед четвергом недели 7 — там Compose с PostgreSQL стоит в плане",
            doneWhen: "найдены все шесть проблем, у каждой названо последствие; исправленный файл проходит `dc1` и `dc8`",
            variation: "подними файл как есть и посмотри `docker inspect --format {{.RestartCount}}` у app. Откуда такое число и почему `up` о нём молчит?",
            links: [
              "g-compose-dc1",
              "g-compose-dc8"
            ],
            review: [
              {
                title: "шесть проблем",
                question: "`docker compose up -d` проходит, сервис отвечает. Найди шесть проблем и скажи, чем каждая кончится.",
                code: "services:\n  postgres:\n    image: postgres:latest\n    restart: always\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD: notes\n      POSTGRES_DB: notes\n    ports:\n      - \"5432:5432\"\n\n  app:\n    build: .\n    restart: always\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    ports:\n      - \"8080:8080\"\n    depends_on:\n      - postgres",
                answer: "1) `depends_on` списком: app стартует раньше, чем база готова, и падает с `connection refused`. 2) `restart: always` это прячет: в опыте app упал три раза, прежде чем база ответила, а `up` сообщил об успехе. На проде перезапуск нужен, но вдобавок к ожиданию базы, а не вместо него. 3) `postgres:latest`: раз в год тег переезжает на новую основную версию, а данные прежней она не откроет — нужен `pg_upgrade` или дамп; с 18-й сменился и путь тома. 4) Пароль в `environment`: виден в `docker inspect` и в `docker compose config`. 5) `5432:5432` открывает всей сети базу, а `8080:8080` — сам app. Базе публикация не нужна: сервис ходит к ней по внутренней сети. А app для своей машины хватит `127.0.0.1:8080:8080`. 6) Нет ни одного healthcheck: `up --wait` ждёт запуска контейнеров, а не готовности. Ещё здесь нет миграции, срока остановки и тома с именем — это каты DC4, DC5 и DC9."
              }
            ]
          },
          {
            id: "f8-8",
            label: "DC12",
            title: "Ревью: healthcheck есть, а стек не встаёт",
            minutes: 15,
            whenRU: "вне дней плана; начни перед четвергом недели 7 — там Compose с PostgreSQL стоит в плане",
            doneWhen: "найдены все шесть проблем; сказано, какие две не дают `up --wait` закончиться успехом, а какие ждут своего часа; исправленный файл проходит `dc4` и `dc5`",
            variation: "исправь только то, из-за чего app выходит сразу, и подними снова: какая проблема станет следующей и как её показывает `docker inspect`?",
            links: [
              "g-compose-dc3",
              "g-compose-dc4",
              "g-compose-dc5"
            ],
            review: [
              {
                title: "шесть проблем",
                question: "Автор прочитал про healthcheck и тома, но `docker compose up --wait` возвращает ошибку. Найди шесть проблем: две видны сразу, четыре — позже.",
                code: "services:\n  postgres:\n    image: postgres:17-alpine\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD: notes\n      POSTGRES_DB: notes\n    volumes:\n      - notes-data:/var/lib/postgresql/data\n      - ./migrations:/docker-entrypoint-initdb.d:ro\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U notes\"]\n      interval: 1s\n\n  app:\n    build: .\n    container_name: notes\n    environment:\n      DATABASE_URL: postgres://notes:notes@localhost:5432/notes\n    ports:\n      - \"127.0.0.1:8080:8080\"\n    healthcheck:\n      test: curl -f http://localhost:8080/readyz\n      interval: 2s\n    depends_on:\n      postgres:\n        condition: service_healthy\n\nvolumes:\n  notes-data:",
                answer: "Сразу: 1) `localhost` в `DATABASE_URL` — это сам контейнер app, а не база; внутри сети адрес — имя сервиса, `postgres`. 2) Healthcheck через `curl` строкой: в distroless нет ни оболочки, ни `curl`, контейнер навсегда `unhealthy`. Позже: 3) `pg_isready` без `-h` спрашивает сокет и на чистом томе отвечает «готово», пока сервер ещё выполняет скрипты. С `-h` ждать дольше, поэтому нужен и `retries`: без него база станет `unhealthy` после трёх неудач. 4) Файлы из `/docker-entrypoint-initdb.d` выполняются один раз, на пустом томе. Новая миграция до живой базы не дойдёт, для неё нужен отдельный сервис, как в DC4. 5) `container_name`: `up --scale app=2` откажется запускать вторую копию. Без него помешал бы порт 8080: на машине он один. 6) Нет `stop_grace_period`: запрос дольше 10 секунд оборвётся при каждой остановке. Ещё пароль в `environment` — это ката DC8."
              }
            ]
          }
        ]
      },
      {
        id: "f2",
        title: "Блок 5. Кэш и зависимости",
        refs: [
          {
            t: "Docker: Optimize cache usage in builds",
            u: "https://docs.docker.com/build/cache/optimize/"
          },
          {
            t: "Dockerfile reference: RUN --mount",
            u: "https://docs.docker.com/reference/dockerfile/#run---mount"
          }
        ],
        steps: [
          {
            id: "f2-1",
            label: "DF2",
            title: "Правка за секунду, а не за двадцать",
            minutes: 20,
            whenRU: "вне дней плана; после блока Compose — сервис заметок оттуда",
            doneWhen: "`sh check-build.sh df2` сходится: после правки `main.go` ничего не скачивается, `go build` берёт готовые пакеты из кэша, новая зависимость скачивается одна. Сказано, чем слой с `go mod download` хуже и где он всё-таки нужен",
            variation: "подключи кэш только к `go mod download`, а `go build` не трогай: он скачает все модули ещё раз. Куда делись те, что уже скачаны?",
            sayEN: "A separate layer with go mod download is all or nothing: add one dependency and every module is fetched again, and the compiler still starts cold. A cache mount keeps modules and compiled packages between builds on one machine, so a one-line change rebuilds in about a second. On a clean CI runner the mount is empty, and there I still want the layer.",
            dockerfile: [
              "stages",
              "modules",
              "buildcache"
            ],
            links: [
              "g-build-df2"
            ]
          },
          {
            id: "f2-2",
            label: "DF13",
            title: "Сборка без сети",
            minutes: 10,
            whenRU: "вне дней плана; после блока Compose — сервис заметок оттуда",
            doneWhen: "`sh check-build.sh df13` сходится: образ собирается с `--network=none`. Названа цена: зависимости лежат в репозитории, у этого сервиса — 8 МБ, и обновляются отдельной командой",
            variation: "сделай `go get golang.org/x/time` и больше ничего: сборка остановится с `inconsistent vendoring`. Почему это лучше, чем молча собрать старый код?",
            links: [
              "g-build-df13"
            ],
            refs: [
              {
                t: "Go Modules Reference: Vendoring",
                u: "https://go.dev/ref/mod#vendoring"
              }
            ]
          },
          {
            id: "f2-3",
            label: "DF8",
            title: "Приватный модуль, а токена нигде нет",
            minutes: 15,
            whenRU: "вне дней плана; после блока Compose — сервис заметок оттуда",
            doneWhen: "`sh check-build.sh df8` сходится: модуль скачан из закрытого прокси, а токена нет ни в `docker history` этапа сборки, ни в его файлах. Сказано, почему искать надо в этапе сборки, а не в финальном образе",
            variation: "смени токен и собери ещё раз: шаг с секретом останется `CACHED`. Почему сборщик не заметил замены?",
            sayEN: "The token goes in as a build secret: RUN --mount=type=secret gives one step a file that exists only while the step runs. A build argument would stay in the history of the build stage, and so would any file I wrote from the secret. The final image looks clean in both cases, so I check the build stage.",
            dockerfile: [
              "secretmount",
              "secrets"
            ],
            links: [
              "g-build-df8",
              "c71"
            ],
            refs: [
              {
                t: "Docker: Build secrets",
                u: "https://docs.docker.com/build/building/secrets/"
              },
              {
                t: "Go Modules Reference: Private modules",
                u: "https://go.dev/ref/mod#private-modules"
              }
            ]
          },
          {
            id: "f2-4",
            label: "DF14",
            title: "cgo: кому нужна C-библиотека",
            minutes: 15,
            whenRU: "вне дней плана; после блока Compose — сервис заметок оттуда",
            doneWhen: "`sh check-build.sh df14` сходится: контейнер печатает версию zlib, образ меньше 30 МБ. Сказано, из какого образа берётся библиотека при статической сборке и из какого — при динамической",
            variation: "собери динамически и запусти в `alpine:3.22`: версия zlib станет другой, хотя код и этап сборки прежние. Кто её теперь выбирает?",
            dockerfile: [
              "stages",
              "linked"
            ],
            links: [
              "g-build-df14"
            ],
            refs: [
              {
                t: "Command cgo",
                u: "https://pkg.go.dev/cmd/cgo"
              }
            ]
          },
          {
            id: "f2-5",
            label: "DF12.2",
            title: "Ревью: сборка, которая каждый раз начинается с нуля",
            minutes: 15,
            whenRU: "вне дней плана; после блока Compose — сервис заметок оттуда",
            doneWhen: "найдены все шесть проблем, у каждой названа цена; исправленный файл проходит `sh check-build.sh df2`",
            variation: "собери файл как есть, поправь `main.go` и собери ещё раз с `--progress=plain`: сколько шагов осталось `CACHED`?",
            dockerfile: [
              "modules",
              "buildcache",
              "packages",
              "static",
              "user",
              "exec"
            ],
            links: [
              "g-build-df2",
              "g-docker-df9"
            ],
            refs: [
              {
                t: "Docker: Best practices, apt-get",
                u: "https://docs.docker.com/build/building/best-practices/#apt-get"
              }
            ],
            review: [
              {
                title: "шесть проблем",
                question: "Dockerfile сервиса заметок. Сборка проходит, но правка одной строки стоит полминуты. Найди шесть проблем; `.dockerignore` в проекте нет.",
                code: "FROM golang:1.27 AS build\nWORKDIR /src\nCOPY . .\nRUN apt-get update\nRUN apt-get install -y zip\nRUN go mod download\nRUN --mount=type=cache,target=/go/pkg/mod go vet ./...\nRUN CGO_ENABLED=0 go build -o /out/notes .\nRUN rm -rf /go/pkg/mod /var/lib/apt/lists/*\n\nFROM debian:13-slim\nRUN apt-get update && apt-get install -y ca-certificates\nCOPY --from=build /out/notes /notes\nUSER nobody\nENTRYPOINT [\"/notes\"]",
                answer: "1) `COPY . .` стоит раньше всего: любая правка сбрасывает каждый шаг ниже. В опыте после правки `main.go` заново прошли `apt-get update`, установка и `go mod download`. 2) `apt-get update` отдельным `RUN`: добавишь пакет — `update` останется из кэша, и искать его будут по старому списку. 3) Нет `.dockerignore`: в сборку едет `.git`, и каждый коммит сбрасывает `COPY`, даже если код не менялся. 4) Кэш у `go vet` закрывает папку, в которую модули только что скачал слой: на пустом кэше `go vet` качает их второй раз. 5) `rm -rf` отдельным `RUN` ничего не убирает: его слой — 0 байт, прежние на месте. 6) Финальный образ — целый Debian со списками apt: 142 МБ, а с distroless было бы 13. Пользователь там не root, но обновлять придётся весь Debian."
              }
            ]
          }
        ]
      },
      {
        id: "f6",
        title: "Блок 6. Dockerfile в проекте",
        refs: [
          {
            t: "Docker: Build context, .dockerignore",
            u: "https://docs.docker.com/build/concepts/context/#dockerignore-files"
          },
          {
            t: "Docker: остановиться на нужном этапе, --target",
            u: "https://docs.docker.com/build/building/multi-stage/#stop-at-a-specific-build-stage"
          }
        ],
        steps: [
          {
            id: "f6-1",
            label: "DF18",
            title: "Где лежит Dockerfile и что видит сборка",
            minutes: 10,
            whenRU: "вне дней плана; после блока Compose — сервис заметок оттуда",
            doneWhen: "`sh check-build.sh df18` сходится: образ собирается из корня проекта, а `.git`, `.env` и `deploy/prod.env` в сборку не попадают. Сказано, что такое контекст и почему `COPY ../go.mod` не поможет",
            variation: "положи тот же список исключений в `deploy/.dockerignore`: сборка пройдёт без единого предупреждения. Что теперь лежит в образе этапа сборки?",
            links: [
              "g-build-df18",
              "g-docker-df9"
            ]
          },
          {
            id: "f6-2",
            label: "DF6",
            title: "Два сервиса из одного файла",
            minutes: 15,
            whenRU: "вне дней плана; после блока Compose — сервис заметок оттуда",
            doneWhen: "`sh check-build.sh df6` сходится: `--target api` и `--target worker` дают по образу с одним бинарём, и второй берёт готовую сборку первого. Сказано, что соберёт `docker build` без `--target`",
            variation: "сделай иначе: один этап и `ARG SERVICE` с `go build ./cmd/$SERVICE`. Сколько раз теперь компилируется общий код и что меняет кэш из DF2?",
            dockerfile: [
              "targets"
            ],
            links: [
              "g-build-df6"
            ]
          }
        ]
      }
    ]
  }
};
