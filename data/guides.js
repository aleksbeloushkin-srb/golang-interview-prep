// Справочные страницы практикума (#/practice/<guide>[/<section>]) и ссылки на них из плана (links: "g-…").
// Команды и выводы проверены на Go 1.24.7 и 1.27.3 (linux/amd64; arm64 — кросс-компиляцией);
// код тренировки — docs/verification/fixtures/go-prep/.
const GUIDES = {
  "go-prep": {
    title: "Свой репозиторий go-prep: раскладка, команды, CI",
    intro: [
      "Весь код практикума живёт в одном модуле `go-prep`: каждая задача — свой пакет `weekN/<задача>`, рядом — учебные пакеты недель 1, 3 и 4. Так неделя прогоняется одной командой (`go test -race ./week5/...`), свои тесты лежат рядом с тестами практикума, а CI проверяет всё на каждый push.",
      "Проект ledger (недели 7–10 и 12) — отдельный репозиторий: его раскладку задаёт неделя 7. Сайт твой репозиторий не видит: «Проверить на сервере» проверяет код, вставленный на странице задачи."
    ],
    sections: [
      {
        id: "setup",
        title: "1. Завести (неделя 1, понедельник)",
        paragraphs: [
          "Нужен Go 1.27: `brew install go` или установщик с https://go.dev/dl/. Проверка — `go version`, ожидается `go version go1.27.x darwin/arm64` (на Intel — `darwin/amd64`). Редактор — с gopls: VS Code с расширением Go или GoLand.",
          "Путь модуля — будущий адрес на GitHub. `go mod init` записывает в go.mod версию твоего Go (например, `go 1.27.3`): это минимальная версия для сборки, и от неё зависят возможности языка. Эталоны практикума проверены на Go 1.24.7 и 1.27.3. Где лежат сам Go, кэши и установленные команды — раздел 7.",
          "Команды ниже — по порядку. Замени `<ник>` на свой ник на GitHub: в zsh угловые скобки без замены дают «no such file or directory». Между `mkdir -p week1/hello week1/calc` и `go vet` положи файлы ниже: main.go — в week1/hello, calc.go и calc_test.go — в week1/calc."
        ],
        code: {
          label: "Команды: завести go-prep",
          text: "mkdir go-prep && cd go-prep\ngit init\ngo mod init github.com/<ник>/go-prep\nmkdir -p week1/hello week1/calc\nprintf 'bin/\\n' > .gitignore\ngo vet ./...\ngo test ./...\ngit add . && git commit -m \"go-prep: week1 hello and calc\""
        },
        files: [
          { name: "main.go", code: "// Command hello — первая программа модуля go-prep.\npackage main\n\nimport \"fmt\"\n\nfunc main() {\n\tfmt.Println(\"hello, go-prep\")\n}\n" },
          { name: "calc.go", code: "// Package calc — первый пакет с тестом в go-prep.\npackage calc\n\n// Add возвращает сумму a и b.\nfunc Add(a, b int) int {\n\treturn a + b\n}\n" },
          { name: "calc_test.go", code: "package calc\n\nimport \"testing\"\n\nfunc TestAdd(t *testing.T) {\n\tif got := Add(2, 3); got != 5 {\n\t\tt.Fatalf(\"Add(2, 3) = %d, want 5\", got)\n\t}\n}\n" }
        ]
      },
      {
        id: "layout",
        title: "2. Раскладка: по пакету на задачу",
        paragraphs: [
          "Задачу практикума кладёшь в её папку и запускаешь там же; файлы заготовки и тестов — со страницы задачи, имя пакета в них уже совпадает с папкой. Зависимость (`go get`) добавляется в общий go.mod один раз.",
          "Свои тесты — рядом с тестами практикума, в том же пакете (неделя 4: «Покрыть тестами W1-2 и W4-2»).",
          "В командах ниже: перед первым `go test` положи в папку money.go и money_test.go со страницы задачи. `./week1/...` — вся неделя, `./...` — весь go-prep, то же делает CI."
        ],
        tree: true,
        code: {
          label: "Команды: задача практикума в go-prep",
          text: "cd go-prep\nmkdir -p week1/money && cd week1/money\ngo test -race -count=1 .\ncd ../..\ngo test -race ./week1/...\ngo test -race ./..."
        }
      },
      {
        id: "drill1",
        title: "3. Тренировка недели 1: запуск, сборка, тесты",
        paragraphs: ["Из корня go-prep. Сначала скажи, что увидишь, потом запусти; ответ на вопрос — после своей попытки."],
        steps: [
          { cmd: "go run ./week1/hello", expect: "hello, go-prep", q: "Где бинарник после go run?", a: "Не рядом с кодом: go run собирает во временный каталог и запускает, а с Go 1.24 ещё и хранит исполняемый файл в кэше сборки, чтобы повторный запуск был быстрее. Свой файл — go build -o." },
          { cmd: "go build -o bin/hello ./week1/hello && ./bin/hello", expect: "hello, go-prep; файл bin/hello остаётся (bin/ — в .gitignore).", q: "Что даст go build ./week1/calc — пакет без main?", a: "Скомпилирует пакет и выбросит результат: это только проверка, что пакет собирается. Файла не будет." },
          { cmd: "go vet ./...", expect: "Ничего не печатает, если всё чисто.", q: "Что ловит vet, чего не ловит компилятор?", a: "Код, который компилируется, но почти наверняка ошибочен: неверные глаголы Printf (printf), мьютекс, скопированный по значению (copylocks), невызванный cancel от context.WithCancel (lostcancel), недостижимый код (unreachable)." },
          { cmd: "go test ./...", expect: "ok  github.com/<ник>/go-prep/week1/calc  0.002s (время — твоё)\n?   github.com/<ник>/go-prep/week1/hello  [no test files]", q: "Запусти ещё раз: откуда (cached) и как его обойти?", a: "Ни код, ни тесты не менялись, поэтому go test показывает прошлый результат из кэша. Заново — go test -count=1." },
          { cmd: "go test -v -run TestAdd ./week1/calc", expect: "=== RUN   TestAdd\n--- PASS: TestAdd (0.00s)", q: "-run принимает имя или шаблон?", a: "Регулярное выражение по имени теста; подтест выбирается через /: -run 'TestAdd/negative'." },
          { cmd: "go test -race -count=1 ./...", expect: "Те же ok, без WARNING: DATA RACE.", q: "Почему -race — в тестах и CI, а не в проде?", a: "Детектор заметно замедляет программу и увеличивает память, и находит гонки только на путях, которые реально выполнились. Поэтому его гоняют на тестах конкурентного кода и в CI." },
          { cmd: "go test -cover ./week1/calc", expect: "ok  …/week1/calc  0.003s  coverage: 100.0% of statements (время — твоё)", q: "Что значит 100%?", a: "Каждый оператор выполнился хотя бы раз. Это не значит, что проверены граничные случаи: покрытие — не качество тестов." },
          { cmd: "go list ./...", expect: "github.com/<ник>/go-prep/week1/calc\ngithub.com/<ник>/go-prep/week1/hello", q: "Что значит ./...?", a: "Текущий каталог и все пакеты под ним. Пропускаются testdata, vendor, каталоги на _ и . и вложенные модули (свой go.mod)." }
        ],
        check: "Готово, когда без подсказки: чем go run отличается от go build; что такое ./...; откуда (cached) и зачем -count=1; чем пакет отличается от модуля (c43)."
      },
      {
        id: "ci",
        title: "4. CI на GitHub Actions (неделя 4, четверг)",
        paragraphs: [
          "Положи файл в `.github/workflows/ci.yml` и запушь на GitHub: на каждый push и pull request проверка запускается на той версии Go, что записана в go.mod. Результат — зелёная или красная отметка у коммита.",
          "Версии действий — как в их README на ноябрь 2026. Если линтер пишет, что собран более старой версией Go, чем в go.mod, закрепи более новую `version` или временно убери шаг линтера."
        ],
        files: [
          { name: "ci.yml", code: "name: ci\n\non:\n  push:\n  pull_request:\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v6\n      - uses: actions/setup-go@v6\n        with:\n          go-version-file: go.mod\n      - run: go vet ./...\n      - run: go test -race -count=1 ./...\n      - uses: golangci/golangci-lint-action@v9\n        with:\n          version: latest\n" }
        ],
        check: "Готово, когда: в go-prep на GitHub у последнего коммита зелёная отметка; намеренно сломанный тест делает её красной."
      },
      {
        id: "asm",
        title: "5. Тренировка недели 4: сборка с ассемблером и без",
        paragraphs: [
          "Пакет `week4/asm` и программа `week4/cmd/sumdemo` — файлы ниже. Ассемблер показан для amd64 и arm64 (Mac на Apple Silicon); сборка под чужую архитектуру работает с любого компьютера: `GOARCH=arm64` или `GOARCH=amd64` перед командой.",
          "Флаги компилятора идут через `-gcflags`: без `all=` — только пакетам из командной строки, с `all=` — всем, включая зависимости."
        ],
        files: [
          { name: "asm.go", code: "// Package asm — функции, на которых смотрят ассемблер, встраивание и escape analysis.\npackage asm\n\n// Add складывает два числа: маленькая функция, компилятор её встраивает.\nfunc Add(a, b int) int {\n\treturn a + b\n}\n\n// Sum складывает элементы слайса в цикле.\nfunc Sum(xs []int) int {\n\ttotal := 0\n\tfor _, x := range xs {\n\t\ttotal += x\n\t}\n\treturn total\n}\n\n// NewCounter возвращает указатель на локальную переменную: она уходит в кучу.\nfunc NewCounter() *int {\n\tn := 0\n\treturn &n\n}\n" },
          { name: "asm_test.go", code: "package asm\n\nimport \"testing\"\n\nfunc TestSum(t *testing.T) {\n\tif got := Sum([]int{1, 2, 3}); got != 6 {\n\t\tt.Fatalf(\"Sum = %d, want 6\", got)\n\t}\n\tif got := Add(2, 3); got != 5 {\n\t\tt.Fatalf(\"Add = %d, want 5\", got)\n\t}\n}\n\nfunc BenchmarkSum(b *testing.B) {\n\txs := make([]int, 1000)\n\tfor i := range xs {\n\t\txs[i] = i\n\t}\n\tfor b.Loop() {\n\t\tSum(xs)\n\t}\n}\n" },
          { name: "main.go", code: "// Command sumdemo вызывает asm.Add и asm.Sum: на нём смотрят objdump и встраивание.\npackage main\n\nimport (\n\t\"fmt\"\n\t\"os\"\n\n\t\"github.com/<ник>/go-prep/week4/asm\"\n)\n\nfunc main() {\n\tn := len(os.Args)\n\tfmt.Println(asm.Add(n, 40), asm.Sum([]int{n, 2, 3}))\n}\n" }
        ],
        steps: [
          { cmd: "go build -gcflags=-S ./week4/asm 2>&1 | grep -A3 'asm.Add STEXT'", expect: "amd64: ADDQ BX, AX и RET; arm64: ADD R1, R0, R0 и RET (R30). В заголовке TEXT — NOSPLIT|NOFRAME|ABIInternal.", q: "Где лежат a, b и результат?", a: "В регистрах по внутреннему ABI Go: на amd64 a — AX, b — BX, результат — AX; на arm64 — R0, R1 и R0. Кадр стека не нужен — отсюда NOFRAME (c6 — какие регистры рантайм восстанавливает при переключении горутин)." },
          { cmd: "go build -gcflags='-S -N -l' ./week4/asm 2>&1 | grep -A16 'asm.Add STEXT'", expect: "Пролог PUSHQ BP / MOVQ SP, BP, аргументы сохраняются в кадр (MOVQ AX, a+24(SP)), то же ADDQ BX, AX, результат тоже записывается в кадр, затем эпилог.", q: "Что делают -N и -l и кто так собирает?", a: "-N отключает оптимизации, -l — встраивание: каждая переменная живёт в кадре, и отладчик может её показать. Так собирают для Delve: -gcflags=all='-N -l'." },
          { cmd: "go build -gcflags=-m ./week4/asm", expect: "can inline Add, can inline Sum, can inline NewCounter, xs does not escape, moved to heap: n", q: "Почему n попала в кучу, а xs — нет?", a: "Указатель на n возвращается и переживает функцию — escape analysis переносит n в кучу. Sum только читает xs и не сохраняет её — слайс не убегает (c24)." },
          { cmd: "go build -gcflags=-m ./week4/cmd/sumdemo", expect: "inlining call to asm.Add, inlining call to asm.Sum", q: "Где решается встраивание — в пакете asm или в main?", a: "При компиляции вызывающего пакета: компилятор main подставляет тело Add в место вызова." },
          { cmd: "go build -o bin/sumdemo ./week4/cmd/sumdemo && go tool objdump -s 'asm\\.Add$' bin/sumdemo", expect: "Пусто.", q: "Почему Add нет в бинарнике?", a: "Все вызовы встроены, отдельная функция никому не нужна, и линкер её выбросил." },
          { cmd: "go build -gcflags=-l -o bin/sumdemo ./week4/cmd/sumdemo && go tool objdump -s 'asm\\.Add$' bin/sumdemo", expect: "TEXT …/week4/asm.Add(SB) с ADDQ BX, AX и RET; в main.main — CALL …/asm.Add(SB).", q: "-l без all= действует только на main — почему Add всё равно не встроилась?", a: "Встраивание решает компилятор вызывающего пакета, а это main: ему и запретили. all= нужен, когда флаг должен дойти до всех пакетов — например, -N -l для отладчика." },
          { cmd: "cd week4/asm && GOSSAFUNC=Add go build && cd ../..", expect: "dumped SSA for Add,1 to ./ssa.html — открой файл в браузере.", q: "Что в ssa.html?", a: "Функция на каждом проходе компилятора: от исходника через SSA до машинных инструкций; последний столбец — тот же ассемблер, что дал -S." },
          { cmd: "go test -bench=. -benchmem -run='^$' ./week4/asm", expect: "BenchmarkSum-8  …  ns/op  0 B/op  0 allocs/op (число и суффикс — твои).", q: "Зачем -run='^$'?", a: "Шаблон, которому не подходит ни одно имя: обычные тесты не запускаются, работают только бенчмарки. b.Loop — с Go 1.24." }
        ],
        check: "Готово, когда без подсказки: где Add держит аргументы на amd64 и arm64; что делают -N и -l и когда они нужны; почему встроенной функции может не быть в бинарнике; чем -gcflags отличается от -gcflags=all=."
      },
      {
        id: "ref",
        title: "6. Справка: команды",
        rows: [
          { cmd: "go mod init <путь>", what: "создать модуль: go.mod с путём и версией Go" },
          { cmd: "go get <модуль>@<версия>", what: "добавить или обновить зависимость (go.mod и go.sum)" },
          { cmd: "go mod tidy", what: "привести go.mod и go.sum к импортам: добавить нужное, убрать лишнее" },
          { cmd: "go run ./путь", what: "собрать и запустить, без файла рядом с кодом" },
          { cmd: "go build ./... · go build -o bin/x ./cmd/x", what: "проверить сборку · сохранить бинарник" },
          { cmd: "go vet ./...", what: "найти подозрительный, но компилируемый код" },
          { cmd: "go test ./...", what: "тесты; -v — подробно, -run <regexp> — выбрать, -count=1 — без кэша, -race — детектор гонок, -cover — покрытие" },
          { cmd: "go test -bench=. -benchmem -run='^$'", what: "только бенчмарки, с аллокациями" },
          { cmd: "go test -cpuprofile cpu.out · go tool pprof -top cpu.out", what: "снять CPU-профиль бенчмарка и посмотреть горячие функции (неделя 6, W6-6)" },
          { cmd: "go build -gcflags=-S | -m | '-N -l'", what: "ассемблер · решения о встраивании и куче · без оптимизаций и встраивания" },
          { cmd: "go tool objdump -s <regexp> <бинарник>", what: "дизассемблировать функции из готового бинарника" },
          { cmd: "GOSSAFUNC=<функция> go build", what: "ssa.html — функция на каждом проходе компилятора" },
          { cmd: "GOOS=linux GOARCH=arm64 go build", what: "собрать под другую систему или архитектуру" },
          { cmd: "go env GOVERSION GOOS GOARCH", what: "версия Go и платформа по умолчанию" },
          { cmd: "go version -m <бинарник>", what: "с какой версией Go и какими модулями собран бинарник" }
        ],
        links: [
          { t: "Tutorial: Create a Go module", u: "https://go.dev/doc/tutorial/create-module" },
          { t: "Organizing a Go module (раскладка)", u: "https://go.dev/doc/modules/layout" },
          { t: "Go Modules Reference", u: "https://go.dev/ref/mod" },
          { t: "cmd/go: все команды и флаги тестов", u: "https://pkg.go.dev/cmd/go" },
          { t: "cmd/compile: флаги компилятора", u: "https://pkg.go.dev/cmd/compile" },
          { t: "Data Race Detector", u: "https://go.dev/doc/articles/race_detector" },
          { t: "Diagnostics: профили и трассировка", u: "https://go.dev/doc/diagnostics" },
          { t: "A Quick Guide to Go's Assembler", u: "https://go.dev/doc/asm" },
          { t: "GitHub Actions: Building and testing Go", u: "https://docs.github.com/en/actions/tutorials/build-and-test-code/go" },
          { t: "golangci-lint", u: "https://golangci-lint.run/" }
        ]
      },
      {
        id: "env",
        title: "7. Где живёт Go: GOROOT, GOPATH и кэши",
        paragraphs: [
          "GOROOT — установленный Go: компилятор, команда `go` и исходники стандартной библиотеки. `go` находит его сам по своему расположению, задавать вручную не нужно. Несколько версий рядом — нормально: запускается та, чья `bin` стоит в PATH первой (например, `~/sdk/go1.27.3/bin`).",
          "GOPATH с модулями — не место для кода: модуль лежит где угодно (модули по умолчанию с Go 1.16). По умолчанию это `~/go`, и в нём два каталога: `pkg/mod` — кэш скачанных модулей (только для чтения) и `bin` — сюда `go install` кладёт команды, если не задан GOBIN. Добавь `$(go env GOPATH)/bin` в PATH, чтобы установленные утилиты запускались по имени.",
          "Кэш сборки — отдельно: `go env GOCACHE` (на macOS `~/Library/Caches/go-build`), отсюда `(cached)` в выводе `go test`. Нужную модулю версию Go задаёт строка `go` в go.mod: при `GOTOOLCHAIN=auto` (по умолчанию, с Go 1.21) более старый `go` сам скачает нужный тулчейн.",
          "Версии: с Go 1.27 `go env GOBIN` показывает, куда `go install` положит команду, даже если GOBIN не задан; до 1.27 — пустую строку. Для интервью: GOPATH mode включается только при `GO111MODULE=off` или при `auto` вне модуля; кэш модулей — не vendor: vendor лежит в репозитории, кэш — на машине."
        ],
        rows: [
          { cmd: "go env GOROOT GOPATH", what: "где установлен Go и где GOPATH" },
          { cmd: "go env GOMODCACHE GOCACHE", what: "кэш модулей и кэш сборки" },
          { cmd: "go env GOBIN", what: "куда go install кладёт команды (с 1.27 — и без заданного GOBIN)" },
          { cmd: "go install <модуль>/cmd/<имя>@latest", what: "собрать и установить утилиту в GOPATH/bin или GOBIN" },
          { cmd: "go clean -modcache · go clean -cache", what: "очистить кэш модулей · кэш сборки" },
          { cmd: "go env -w GOBIN=<путь> · go env -u GOBIN", what: "записать настройку · сбросить её (файл — go env GOENV)" }
        ],
        links: [
          { t: "How to Write Go Code", u: "https://go.dev/doc/code" },
          { t: "Go toolchains (GOTOOLCHAIN)", u: "https://go.dev/doc/toolchain" },
          { t: "Managing Go installations", u: "https://go.dev/doc/manage-install" },
          { t: "cmd/go: GOPATH environment variable", u: "https://pkg.go.dev/cmd/go#hdr-GOPATH_environment_variable" }
        ]
      }
    ]
  },
  "go-types": {
    title: "Типы Go: что сравнимо и что может быть ключом map",
    intro: [
      "Сводка к неделе 1: какие типы сравниваются через ==, что может быть ключом map и где сравнение компилируется, но падает при выполнении. Каждое утверждение проверено запуском на Go 1.24.7 и 1.27.3."
    ],
    sections: [
      {
        id: "kinds",
        title: "1. Сравнимые и несравнимые типы",
        paragraphs: [
          "Сравнимость — свойство типа, а не значения: компилятор решает, разрешён ли ==. Составной тип сравним, только если сравнимо всё, из чего он состоит."
        ],
        rows: [
          { cmd: "bool, числа, string", what: "сравнимы; < и > есть у целых и вещественных чисел и у строк (cmp.Ordered), у complex и bool — нет: operator < not defined on complex128" },
          { cmd: "*T, chan T", what: "сравнимы по идентичности: равны, если указывают на одну и ту же переменную или созданы одним make, а также если оба nil. Указатели на разные переменные нулевого размера (struct{}, [0]int) могут оказаться и равны, и не равны — спецификация этого не задаёт" },
          { cmd: "интерфейсы (any, error)", what: "сравнимы: равны, если совпадают динамический тип и значение; any(1) == any(1.0) — false, типы разные" },
          { cmd: "[N]T", what: "сравним, если сравним T; сравнение поэлементное" },
          { cmd: "struct", what: "сравнима, если сравнимы все поля, включая неэкспортированные: struct containing []int cannot be compared" },
          { cmd: "[]T, map[K]V, func", what: "несравнимы, == только с nil: slice can only be compared to nil; содержимое сравнивают slices.Equal, maps.Equal, bytes.Equal" }
        ]
      },
      {
        id: "keys",
        title: "2. Ключи map",
        paragraphs: [
          "Ключом может быть только сравнимый тип: map[[]int]int не компилируется — invalid map key type []int. Составные ключи — массив и структура: счётчик букв [26]int в LC 49 и struct{ From, To string } вместо склейки строк через разделитель.",
          "Ключ-интерфейс компилируется всегда, но запись значения несравнимого динамического типа роняет программу: m[any([]int{1})] = 1 даёт panic: runtime error: hash of unhashable type []int.",
          "Ключ-указатель различает адреса, а не содержимое: одинаковые значения по разным указателям — разные ключи. У float-ключей NaN != NaN: каждая запись с NaN создаёт новый элемент, найти его по ключу нельзя; +0 и -0 — один ключ."
        ],
        code: {
          label: "Ключ-массив: группировка анаграмм (LC 49)",
          text: "groups := map[[26]int][]string{}\nfor _, word := range words {\n\tvar count [26]int\n\tfor _, r := range word {\n\t\tcount[r-'a']++\n\t}\n\tgroups[count] = append(groups[count], word)\n}"
        }
      },
      {
        id: "runtime",
        title: "3. Компилируется, но падает или удивляет",
        paragraphs: [
          "Интерфейсы сравниваются по динамическим значениям: any([]int{1}) == any([]int{1}) компилируется и паникует — comparing uncomparable type []int.",
          "Typed nil: var p *int; var i any = p — i == nil даёт false, потому что у интерфейса есть тип *int (карточка C33).",
          "time.Time сравнивают методом Equal, а не ==: == учитывает зону и показания монотонных часов. У времени с ними, например t := time.Now(), t == t.Round(0) — false, потому что Round(0) их убирает; t.Equal(t.Round(0)) — true."
        ]
      },
      {
        id: "generics",
        title: "4. comparable в generics",
        paragraphs: [
          "Ограничение comparable разрешает == в generic-коде: func Index[T comparable](xs []T, x T) int. С Go 1.20 ему удовлетворяют и интерфейсы, например any: Eq[any](a, b) компилируется, но при несравнимом динамическом значении паникует так же, как обычное сравнение интерфейсов. Для < и > нужен cmp.Ordered (с Go 1.21)."
        ]
      },
      {
        id: "say",
        title: "5. Сказать на интервью",
        paragraphs: [
          "Slices, maps and functions are not comparable, so they can't be map keys; arrays and structs are comparable when their elements or fields are. An interface key compiles, but panics at run time if the dynamic value isn't comparable. NaN never equals itself, so it's a useless key, and time values are compared with Equal, not with ==."
        ],
        links: [
          { t: "Spec: Comparison operators", u: "https://go.dev/ref/spec#Comparison_operators" },
          { t: "Spec: Map types", u: "https://go.dev/ref/spec#Map_types" },
          { t: "Go blog: All your comparable types (Go 1.20)", u: "https://go.dev/blog/comparable" },
          { t: "slices.Equal", u: "https://pkg.go.dev/slices#Equal" },
          { t: "maps.Equal", u: "https://pkg.go.dev/maps#Equal" },
          { t: "time.Time.Equal", u: "https://pkg.go.dev/time#Time.Equal" }
        ]
      }
    ]
  },
  "go-testing": {
    title: "Тесты в Go: table-driven, подтесты, тренировка",
    intro: [
      "Справка к неделе 1 (суббота) и неделе 4: как устроен тест в Go, table-driven тест на двух образцах, подтесты и хелперы, ещё три вида тестов и тренировка «сломай и поймай» на своём W1-2. Ответ для интервью коротко — карточка c44, ловушка с `defer` — quiz q35.",
      "Образцы — пакет `week1/calc` твоего go-prep, рядом с `calc.go` и `calc_test.go` из понедельника. Код и выводы проверены на Go 1.24.7 и 1.27.3; время и числа бенчмарка у тебя будут свои."
    ],
    sections: [
      {
        id: "basics",
        title: "1. Как устроен тест",
        paragraphs: [
          "Тест — функция `func TestXxx(t *testing.T)` в файле `_test.go` рядом с кодом. Такие файлы собирает только `go test`, в обычную сборку они не попадают. После `Test` — не строчная буква: `Testdiv` `go test` не соберёт, встроенная в него проверка vet ответит «malformed name» (с Go 1.24; раньше такая функция молча не запускалась).",
          "Библиотеки утверждений в стандартной библиотеке нет: проверка — обычный `if`, а сообщение строят по шаблону «вызов = что получили, want что ждали»: `Div(-7, 2) = -4, want -3`. По такой строке ошибку понятно, не открывая тест. В JUnit порядок обратный: `assertEquals(expected, actual)`.",
          "`t.Errorf` отмечает провал и идёт дальше — видно все расхождения за один прогон. `t.Fatalf` останавливает тест — когда дальше проверять бессмысленно, например функция вернула ошибку вместо значения. `Fatal` вызывают только из горутины самого теста; вызов из горутины, которую тест запустил, ловит полный `go vet`, а встроенный в `go test` — нет.",
          "Тест в `package calc` видит неэкспортированное. Файл в той же папке с `package calc_test` — внешний пакет: видит только экспортированное, как пользователь пакета (так написан `example_test.go` в разделе 5).",
          "Сравнение: `==` — для сравнимых типов; срезы и map — `slices.Equal` и `maps.Equal` (справка «Типы Go»), вложенные структуры — `reflect.DeepEqual`. Ошибки — через `errors.Is` и `errors.As`, не по тексту: текст бывает одинаковым, а цепочка — разной (раздел 6, мутант 1).",
          "Если сравнивать с JUnit: `@ParameterizedTest` — table-driven тест, `@BeforeEach` и `@AfterEach` — хелпер и `t.Cleanup`, `@Disabled` и `assumeTrue` — `t.Skip`: пропуск решается во время выполнения."
        ]
      },
      {
        id: "table",
        title: "2. Table-driven тест. Образец 1: значения и ошибки",
        paragraphs: [
          "Table-driven тест — один тест на много случаев. Случаи — срез структур: имя, вход, ожидание; цикл запускает каждый случай подтестом через `t.Run`. Новый случай — одна строка таблицы, в провале видно его имя, а `-run` перезапускает один случай.",
          "Ожидаемая ошибка — поле `wantErr error`. `errors.Is(nil, nil)` возвращает true, поэтому одна проверка покрывает и «ошибки нет», и «ждём `ErrDivByZero`». Сначала ошибка через `Fatalf` — при неверной ошибке значение смотреть незачем, потом значение через `Errorf`. Если у ошибки нет sentinel — поле `wantErr bool`, как в тестах W4-4.",
          "Положи `div.go` и `div_test.go` в `week1/calc`. Шаг 3 — с поломкой: в `div.go` замени `a / b` на `int(math.Floor(float64(a) / float64(b)))` и добавь импорт `math`; после шага верни как было."
        ],
        files: [
          { name: "div.go", code: "package calc\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n)\n\n// ErrDivByZero — sentinel: вызывающий проверяет его через errors.Is.\nvar ErrDivByZero = errors.New(\"division by zero\")\n\n// Div делит a на b с отбрасыванием дробной части к нулю, как оператор / в Go.\nfunc Div(a, b int) (int, error) {\n\tif b == 0 {\n\t\treturn 0, fmt.Errorf(\"div %d by %d: %w\", a, b, ErrDivByZero)\n\t}\n\treturn a / b, nil\n}\n" },
          { name: "div_test.go", code: "package calc\n\nimport (\n\t\"errors\"\n\t\"testing\"\n)\n\nfunc TestDiv(t *testing.T) {\n\ttests := []struct {\n\t\tname    string\n\t\ta, b    int\n\t\twant    int\n\t\twantErr error\n\t}{\n\t\t{name: \"exact\", a: 10, b: 2, want: 5},\n\t\t{name: \"drops the fraction\", a: 7, b: 2, want: 3},\n\t\t{name: \"negative rounds toward zero\", a: -7, b: 2, want: -3},\n\t\t{name: \"by zero\", a: 1, b: 0, wantErr: ErrDivByZero},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tgot, err := Div(tt.a, tt.b)\n\t\t\tif !errors.Is(err, tt.wantErr) {\n\t\t\t\tt.Fatalf(\"Div(%d, %d) error = %v, want %v\", tt.a, tt.b, err, tt.wantErr)\n\t\t\t}\n\t\t\tif got != tt.want {\n\t\t\t\tt.Errorf(\"Div(%d, %d) = %d, want %d\", tt.a, tt.b, got, tt.want)\n\t\t\t}\n\t\t})\n\t}\n}\n" }
        ],
        steps: [
          { cmd: "go test -v -run TestDiv ./week1/calc", expect: "=== RUN   TestDiv\n=== RUN   TestDiv/exact\n=== RUN   TestDiv/drops_the_fraction\n=== RUN   TestDiv/negative_rounds_toward_zero\n=== RUN   TestDiv/by_zero\n--- PASS: TestDiv (0.00s) и под ним четыре --- PASS по случаям", q: "Откуда подчёркивания в именах подтестов?", a: "t.Run заменяет пробелы в имени на _. В -run имя подтеста пишут с подчёркиваниями; пробел тоже сработает — шаблон проходит ту же замену." },
          { cmd: "go test -v -run 'TestDiv/by_zero' ./week1/calc", expect: "=== RUN   TestDiv\n=== RUN   TestDiv/by_zero\n--- PASS: TestDiv (0.00s)\n    --- PASS: TestDiv/by_zero (0.00s)", q: "Как -run выбирает подтест и что запустит -run Div?", a: "Шаблон делится по / на уровни: первая часть — регулярное выражение для имени теста, вторая — для подтеста. Без ^ и $ совпадение ищется в любом месте имени, а -run выбирает и тесты, и примеры, и fuzz-тесты: -run Div запустит TestDiv, ExampleDiv и затравки FuzzDiv из раздела 5." },
          { cmd: "go test -run TestDiv ./week1/calc", expect: "--- FAIL: TestDiv (0.00s)\n    --- FAIL: TestDiv/negative_rounds_toward_zero (0.00s)\n        div_test.go:27: Div(-7, 2) = -4, want -3\nFAIL", q: "Почему упал только отрицательный случай?", a: "Оператор / в Go отбрасывает дробь к нулю: -7 / 2 = -3, как в Java и Kotlin. Floor округляет вниз, до -4; на положительных числах разницы нет. Отрицательные и граничные случаи в таблице для этого и нужны. Верни a / b." }
        ]
      },
      {
        id: "subtests",
        title: "3. Образец 2: таблица-map, t.Parallel и хелпер",
        paragraphs: [
          "Таблица бывает и map: имя случая — ключ, повторить имя нельзя. Порядок обхода map меняется от запуска к запуску, поэтому скрытая зависимость случаев друг от друга рано или поздно проявится — не в каждом прогоне.",
          "`t.Parallel()` ставит подтест на паузу (`PAUSE` в выводе `-v`) до конца функции родителя, потом подтесты идут одновременно (`CONT`). Каждому подтесту — только свои данные: с Go 1.22 у каждой итерации цикла своя `tt`, копия `tt := tt` нужна при директиве `go` ниже 1.22 в go.mod.",
          "`defer` в родителе срабатывает раньше параллельных подтестов, `t.Cleanup` — после них: общий ресурс закрывают через `t.Cleanup` (quiz q35).",
          "`checkClamp` — хелпер: принимает `t` первым параметром и сам сообщает о провале. `t.Helper()` переносит строку в сообщении на место вызова: провал указывает на код теста, а не внутрь хелпера. Какой случай упал, говорит имя подтеста — `TestClamp/above`. `clamp.go` использует встроенные `min` и `max` (Go 1.21).",
          "Шаг 2 — с поломкой: у случая `\"above\"` поставь `want: 11`, прогони, затем удали строку `t.Helper()` и прогони ещё раз; после шага верни как было."
        ],
        files: [
          { name: "clamp.go", code: "package calc\n\n// Clamp возвращает x, прижатое к отрезку [lo, hi]; ожидается lo <= hi.\nfunc Clamp(x, lo, hi int) int {\n\treturn min(max(x, lo), hi)\n}\n" },
          { name: "clamp_test.go", code: "package calc\n\nimport \"testing\"\n\nfunc TestClamp(t *testing.T) {\n\ttests := map[string]struct {\n\t\tx, lo, hi, want int\n\t}{\n\t\t\"inside\":        {x: 5, lo: 0, hi: 10, want: 5},\n\t\t\"below\":         {x: -3, lo: 0, hi: 10, want: 0},\n\t\t\"above\":         {x: 42, lo: 0, hi: 10, want: 10},\n\t\t\"on the edge\":   {x: 10, lo: 0, hi: 10, want: 10},\n\t\t\"empty segment\": {x: 7, lo: 3, hi: 3, want: 3},\n\t}\n\tfor name, tt := range tests {\n\t\tt.Run(name, func(t *testing.T) {\n\t\t\tt.Parallel()\n\t\t\tcheckClamp(t, tt.x, tt.lo, tt.hi, tt.want)\n\t\t})\n\t}\n}\n\n// checkClamp — хелпер: t.Helper переносит строку падения в место вызова.\nfunc checkClamp(t *testing.T, x, lo, hi, want int) {\n\tt.Helper()\n\tif got := Clamp(x, lo, hi); got != want {\n\t\tt.Errorf(\"Clamp(%d, %d, %d) = %d, want %d\", x, lo, hi, got, want)\n\t}\n}\n" }
        ],
        steps: [
          { cmd: "go test -v -run TestClamp ./week1/calc", expect: "=== RUN и === PAUSE по каждому случаю, затем === CONT по каждому, --- PASS: TestClamp (0.00s) и под ним пять --- PASS; порядок случаев от запуска к запуску разный", q: "Почему порядок подтестов меняется?", a: "Порядок обхода map не задан, а параллельные подтесты выполняются одновременно и заканчиваются в любом порядке. Тест не должен зависеть от порядка случаев." },
          { cmd: "go test -run TestClamp ./week1/calc", expect: "С t.Helper(): --- FAIL: TestClamp/above и clamp_test.go:18: Clamp(42, 0, 10) = 10, want 11 — строка вызова checkClamp в теле подтеста. Без него: clamp_test.go:26 — строка t.Errorf внутри checkClamp.", q: "Какая строка полезнее и почему?", a: "Строка вызова: она в коде теста. Если хелпер зовут из нескольких мест — несколько проверок подряд или разные тесты, как newAccount в разделе 7, — она показывает, какой вызов упал; строка внутри хелпера одна на все вызовы. В таблице вызов один на все случаи, и случай называет имя подтеста." }
        ]
      },
      {
        id: "helpers",
        title: "4. Что ещё даёт testing.T",
        paragraphs: [
          "Самое нужное на каждый день; в скобках — версия Go, с которой метод есть."
        ],
        rows: [
          { cmd: "t.Helper()", what: "строка провала — у вызывающего, а не внутри хелпера (1.9)" },
          { cmd: "t.Cleanup(f)", what: "f выполнится после теста и всех его подтестов; несколько функций — в обратном порядке, последняя добавленная первой (1.14)" },
          { cmd: "t.TempDir()", what: "свой временный каталог, удаляется после теста и его подтестов (1.15)" },
          { cmd: "t.Setenv(k, v)", what: "переменная окружения на время теста; с t.Parallel несовместим — тест падает с паникой (1.17)" },
          { cmd: "t.Context()", what: "контекст теста, отменяется перед функциями t.Cleanup (1.24)" },
          { cmd: "t.Chdir(dir)", what: "рабочий каталог на время теста; с t.Parallel тоже несовместим (1.24)" },
          { cmd: "t.Skip(\"причина\")", what: "пропустить тест: нет внешней зависимости или testing.Short() при go test -short" },
          { cmd: "t.Log(…)", what: "печатается при -v или если тест упал" },
          { cmd: "func TestMain(m *testing.M)", what: "общая подготовка всего пакета; m.Run() запускает тесты. С Go 1.15 os.Exit(m.Run()) писать не нужно" },
          { cmd: "go test -shuffle=on ./...", what: "тесты верхнего уровня в случайном порядке: ловит зависимость от порядка (1.17)" }
        ]
      },
      {
        id: "kinds",
        title: "5. Ещё три вида: Example, Benchmark, Fuzz",
        paragraphs: [
          "`ExampleDiv` — пример и тест сразу. `go test` запускает его и сравнивает напечатанное с комментарием `// Output:` (пробелы по краям не важны); без комментария пример только компилируется. На pkg.go.dev он попадает в документацию `Div`. Имя связывает пример с идентификатором: на `ExampleDvi` встроенный vet ответит «refers to unknown identifier» (тоже с Go 1.24). Файл — во внешнем пакете `calc_test`, в импорте — твой путь модуля.",
          "`BenchmarkDiv` с циклом `for b.Loop()` (Go 1.24): подготовка до цикла в замер не входит, а вызовы внутри цикла компилятор не выбросит. До 1.24 писали `for i := 0; i < b.N; i++`, и о том, чтобы результат не выбросили, заботился автор. Бенчмарки идут только с флагом `-bench`.",
          "`FuzzDiv` проверяет свойство на входах, которые подбирает Go (с 1.18). Затравки из `f.Add` идут подтестами при каждом `go test` (`FuzzDiv/seed#1`). С `-fuzz` Go генерирует новые входы, найденный провал сохраняет в `testdata/fuzz/FuzzDiv/` и дальше прогоняет его в каждом `go test`. Фаззер находит быстро, но не всё: `Div` как `int(float64(a) / float64(b))` верна до 2^53 и ошибается дальше, например на `Div(1<<53+1, 1)`; за 30 с наш прогон такой вход не нашёл — целые фаззер меняет небольшими шагами от затравок. Такие границы пишут в таблицу руками.",
          "Шаг 3 — с поломкой: в `Div` перед делением добавь `if b < 0 { b = -b }` (потерян знак делителя). Таблица и затравки отрицательный делитель не проверяют, обычный `go test` останется зелёным. После шага верни как было."
        ],
        files: [
          { name: "example_test.go", code: "package calc_test\n\nimport (\n\t\"fmt\"\n\n\t\"github.com/<ник>/go-prep/week1/calc\"\n)\n\nfunc ExampleDiv() {\n\tq, err := calc.Div(7, 2)\n\tfmt.Println(q, err)\n\t_, err = calc.Div(1, 0)\n\tfmt.Println(err)\n\t// Output:\n\t// 3 <nil>\n\t// div 1 by 0: division by zero\n}\n" },
          { name: "bench_test.go", code: "package calc\n\nimport \"testing\"\n\nfunc BenchmarkDiv(b *testing.B) {\n\tfor b.Loop() {\n\t\tDiv(1_000_003, 7)\n\t}\n}\n" },
          { name: "fuzz_test.go", code: "package calc\n\nimport (\n\t\"errors\"\n\t\"testing\"\n)\n\n// FuzzDiv проверяет свойство, а не пример: q*b + a%b == a для любых a и b != 0.\nfunc FuzzDiv(f *testing.F) {\n\tf.Add(7, 2)\n\tf.Add(-7, 2)\n\tf.Add(1, 0)\n\tf.Fuzz(func(t *testing.T, a, b int) {\n\t\tq, err := Div(a, b)\n\t\tif b == 0 {\n\t\t\tif !errors.Is(err, ErrDivByZero) {\n\t\t\t\tt.Fatalf(\"Div(%d, 0) error = %v, want ErrDivByZero\", a, err)\n\t\t\t}\n\t\t\treturn\n\t\t}\n\t\tif err != nil || q*b+a%b != a {\n\t\t\tt.Fatalf(\"Div(%d, %d) = %d, %v\", a, b, q, err)\n\t\t}\n\t})\n}\n" }
        ],
        steps: [
          { cmd: "go test -v -run ExampleDiv ./week1/calc", expect: "=== RUN   ExampleDiv\n--- PASS: ExampleDiv (0.00s)", q: "Что будет, если в // Output: заменить 3 на 3.5?", a: "--- FAIL: ExampleDiv и два блока, got: и want:, — напечатанное и ожидаемое. Пример проверяет документацию: она не устареет молча." },
          { cmd: "go test -bench=Div -benchmem -run='^$' ./week1/calc", expect: "BenchmarkDiv-12   604828929   2.035 ns/op   0 B/op   0 allocs/op (числа — твои)", q: "Зачем -run='^$' и что значит -12?", a: "-run выбирает тесты; ^$ не совпадает ни с одним именем, поэтому идут только бенчмарки. -12 — GOMAXPROCS на время прогона, сколько потоков одновременно выполняют Go-код (при 1 суффикса нет). По умолчанию — число логических процессоров, доступных процессу; с Go 1.25 на Linux учитывается и лимит CPU в cgroup (карточка c7)." },
          { cmd: "go test -run '^$' -fuzz=FuzzDiv -fuzztime=30s ./week1/calc", expect: "--- FAIL: FuzzDiv (0.02s)\n    --- FAIL: FuzzDiv (0.00s)\n        fuzz_test.go:22: Div(80, -43) = 1, <nil>\n    Failing input written to testdata/fuzz/FuzzDiv/0191a6f2fffab736\n    To re-run:\n    go test -run=FuzzDiv/0191a6f2fffab736\nFAIL — вход и имя файла у тебя свои; у нас нашлось меньше чем за секунду", q: "Что изменилось для обычного go test?", a: "Найденный вход лежит в testdata/fuzz/FuzzDiv/ и идёт в каждом go test подтестом FuzzDiv/<имя файла>: тест красный, пока не вернёшь знак. Файл коммитят вместе с исправлением. -fuzz работает только на одном пакете: с ./... Go ответит cannot use -fuzz flag with multiple packages." }
        ]
      },
      {
        id: "drill",
        title: "6. Тренировка: сломай и поймай (W1-2)",
        paragraphs: [
          "Тест хорош, если падает на неверном коде. Проверь это на своём W1-2: в `week1/account` go-prep — твоё решение и `account_test.go` со страницы задачи. Мутанты 1 и 2 — ошибки из «Частых ошибок» на странице задачи, мутант 3 — ошибка на границе. Каждый внеси, прогони тесты, верни как было.",
          "Мутант 1 — в `Withdraw` `%w` заменить на `%v`. Мутант 2 — `Deposit` на ресивере-значении: `func (a Account) Deposit`. Мутант 3 — в `Withdraw` условие нехватки `amount > a.balance` заменить на `amount >= a.balance`; если условие у тебя записано иначе — сломай так, чтобы снять ровно весь баланс стало нельзя.",
          "Первые два мутанта тесты ловят. Третий — нет: напиши на него `TestWithdraw` таблицей сам, образец — в разделе 7."
        ],
        steps: [
          { cmd: "go test ./week1/account", expect: "Мутант 1:\n--- FAIL: TestInsufficientFundsIsWrapped (0.00s)\n    account_test.go:40: errors.Is(withdraw 500 from A (balance 100): insufficient funds, ErrInsufficientFunds) = false\n--- FAIL: TestTwoLevelsOfWrapping (0.00s)", q: "Текст ошибки прежний. Почему упали два теста?", a: "%v вставляет в сообщение только текст: в цепочке Unwrap больше нет ErrInsufficientFunds, и errors.Is её не находит — ни у Withdraw, ни через обёртку Transfer. Поэтому ошибки проверяют через errors.Is, а не по тексту." },
          { cmd: "go vet ./week1/account && go test ./week1/account", expect: "Мутант 2: vet молчит; FAIL у пяти тестов, первый — TestDepositWithdraw: account_test.go:16: withdraw 300 from A (balance 0): insufficient funds", q: "Почему не возразили ни компилятор, ни vet?", a: "Метод на ресивере-значении — законный Go: Deposit пополняет копию и возвращает nil. Ошибку видно только по балансу после вызова — его и проверяют тесты." },
          { cmd: "go test -cover ./week1/account", expect: "Мутант 3: ok и то же покрытие, что без мутанта (у эталона — coverage: 88.2% of statements).", q: "Тесты зелёные, покрытие прежнее. Мутант безобиден?", a: "Нет: снять ровно весь баланс теперь нельзя. Строка с условием выполняется, но ни один тест не снимает ровно баланс. Покрытие считает выполненные операторы (statements), а не проверенные случаи. Нужен случай на границе — таблица TestWithdraw." },
          { cmd: "go test -race -run TestWithdraw ./week1/account", expect: "С мутантом 3:\n--- FAIL: TestWithdraw (0.00s)\n    --- FAIL: TestWithdraw/whole_balance (0.00s)\n        withdraw_test.go:35: Withdraw(100) with balance 100: error = withdraw 100 from A (balance 100): insufficient funds, want <nil>\nНомер строки в твоём файле — свой. Без мутанта — ok.", q: "Ловит ли TestWithdraw мутанты 1 и 2?", a: "Да: с мутантом 1 падает случай one_more_than_the_balance — ошибка есть, но errors.Is её не находит; с мутантом 2 — все три: счёт из хелпера остаётся пустым. Проверь сам." }
        ],
        check: "Готово, когда без подсказки: какой тест ловит каждый мутант и почему; почему зелёные тесты и прежнее покрытие не доказывают, что код верен; что такое table-driven тест — по-английски одной фразой."
      },
      {
        id: "withdraw",
        title: "7. Образец 3: TestWithdraw и хелпер newAccount",
        paragraphs: [
          "Открывай после своей попытки. Таблица — границы: часть баланса, ровно баланс, на единицу больше. Нулевую и отрицательную сумму уже проверяет `TestInvalidAmounts`. Хелпер `newAccount` создаёт счёт с балансом и при сбое останавливает тест через `t.Fatalf`; с `t.Helper()` строка провала укажет на вызов.",
          "Файл — `week1/account/withdraw_test.go`, рядом с тестами практикума."
        ],
        files: [
          { name: "withdraw_test.go", code: "package account\n\nimport (\n\t\"errors\"\n\t\"testing\"\n)\n\n// newAccount — хелпер: счёт A с начальным балансом; падение покажет строку вызова.\nfunc newAccount(t *testing.T, balance int64) *Account {\n\tt.Helper()\n\ta := &Account{ID: \"A\"}\n\tif err := a.Deposit(balance); err != nil {\n\t\tt.Fatalf(\"Deposit(%d): %v\", balance, err)\n\t}\n\treturn a\n}\n\nfunc TestWithdraw(t *testing.T) {\n\ttests := []struct {\n\t\tname        string\n\t\tbalance     int64\n\t\tamount      int64\n\t\twantErr     error\n\t\twantBalance int64\n\t}{\n\t\t{name: \"part of the balance\", balance: 100, amount: 30, wantBalance: 70},\n\t\t{name: \"whole balance\", balance: 100, amount: 100, wantBalance: 0},\n\t\t{name: \"one more than the balance\", balance: 100, amount: 101, wantErr: ErrInsufficientFunds, wantBalance: 100},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\ta := newAccount(t, tt.balance)\n\t\t\terr := a.Withdraw(tt.amount)\n\t\t\tif !errors.Is(err, tt.wantErr) {\n\t\t\t\tt.Fatalf(\"Withdraw(%d) with balance %d: error = %v, want %v\", tt.amount, tt.balance, err, tt.wantErr)\n\t\t\t}\n\t\t\tif got := a.Balance(); got != tt.wantBalance {\n\t\t\t\tt.Errorf(\"balance after Withdraw(%d) = %d, want %d\", tt.amount, got, tt.wantBalance)\n\t\t\t}\n\t\t})\n\t}\n}\n" }
        ]
      },
      {
        id: "say",
        title: "8. Сказать на интервью",
        paragraphs: [
          "In Go I write table-driven tests: a slice of named cases with inputs and expected results, and a loop that runs each case as a subtest with t.Run. Adding a case is one line, a failure names the case, and go test -run reruns just that case. I use t.Errorf to report and continue, t.Fatalf when the test cannot go on, t.Helper in helpers and t.Cleanup for shared teardown. I check errors with errors.Is, not by their text, and I make sure a test fails on a broken implementation."
        ],
        links: [
          { t: "Go wiki: TableDrivenTests", u: "https://go.dev/wiki/TableDrivenTests" },
          { t: "Package testing", u: "https://pkg.go.dev/testing" },
          { t: "Go blog: Using Subtests and Sub-benchmarks", u: "https://go.dev/blog/subtests" },
          { t: "Code Review Comments: Useful Test Failures", u: "https://go.dev/wiki/CodeReviewComments#useful-test-failures" },
          { t: "cmd/go: флаги тестов", u: "https://pkg.go.dev/cmd/go#hdr-Testing_flags" },
          { t: "Go blog: Testable Examples", u: "https://go.dev/blog/examples" },
          { t: "Go blog: More predictable benchmarking with testing.B.Loop", u: "https://go.dev/blog/testing-b-loop" },
          { t: "Tutorial: Getting started with fuzzing", u: "https://go.dev/doc/tutorial/fuzz" }
        ]
      }
    ]
  },
  "go-bits": {
    title: "Биты в Go: операторы, сдвиги, маски",
    intro: [
      "Справка к неделе 3: как читать биты, что делают операторы `& | ^ &^` и сдвиги, как маской проверить, поставить, снять и вырезать биты. У каждой строки — биты результата; все результаты — вывод Example-тестов, проверены на Go 1.24.7 и 1.27.3. Диаграмма 9 показывает те же операции по шагам.",
      "Код — пакет `week3/bitops` твоего go-prep, файлы в разделе 8. `go test -v ./week3/bitops` прогоняет примеры и сверяет вывод с комментариями `// Output:`. Читая строку, сначала назови биты результата сам, потом сверь."
    ],
    sections: [
      {
        id: "binary",
        title: "1. Как читать биты",
        paragraphs: [
          "Целое число в памяти — ряд битов. Биты нумеруют справа налево с нуля: у байта (`uint8`) их восемь, от 7 до 0. Бит k стоит 2^k, а число — сумма стоимостей единичных битов: `1011_0110` = 128 + 32 + 16 + 4 + 2 = 182.",
          "Печать: `%b` — двоичная запись, `%08b` — с ведущими нулями до восьми знаков, `%x` и `%o` — шестнадцатеричная и восьмеричная. Литералы: `0b1011_0110`, `0xB6`, `0o266`; подчёркивания между цифрами — с Go 1.13, они только для чтения глазами. В справке биты печатает функция `Bin` — по четыре через подчёркивание."
        ],
        rows: [
          { cmd: "x := uint8(0b1011_0110)", what: "182; Bin(x) = 1011_0110" },
          { cmd: "fmt.Printf(\"%08b %x %o\", x, x, x)", what: "10110110 b6 266" },
          { cmd: "1 << 3", what: "0000_1000 = 8: единица в бите 3" }
        ]
      },
      {
        id: "types",
        title: "2. Типы, переполнение и отрицательные числа",
        paragraphs: [
          "Знаковые `int8`…`int64` и беззнаковые `uint8`…`uint64`; `int` и `uint` — 64 бита на amd64 и arm64; `byte` — это `uint8`, `rune` — `int32`. Беззнаковый байт хранит 0…255, знаковый — −128…127.",
          "Переполнение во время работы не паникует: результат берётся по модулю 2^n, лишние старшие биты отбрасываются. `u := uint8(200); u += 100` даёт 44 (300 − 256), `s := int8(127); s++` — −128. Константы проверяет компилятор: `var b uint8 = 256` не скомпилируется — «overflows», и `uint8(200) + 100` тоже: это константное выражение, а не вычисление над переменной.",
          "Отрицательные числа хранятся в дополнительном коде: −x — это `^x + 1`, все биты наоборот и плюс единица. Поэтому у −1 все биты единичные, а у отрицательного числа старший бит — 1. Одни и те же биты `1011_0110` — это 182 для `uint8` и −74 для `int8`: как их читать, решает тип."
        ],
        rows: [
          { cmd: "u := uint8(200); u += 100", what: "44: 300 не помещается, остаётся 300 − 256" },
          { cmd: "s := int8(127); s++", what: "−128: из максимума — в минимум" },
          { cmd: "int8(-1) как биты", what: "1111_1111" },
          { cmd: "int8(-74) как биты", what: "1011_0110 = ^74 + 1 — те же биты, что у uint8(182)" }
        ]
      },
      {
        id: "operators",
        title: "3. Операторы & | ^ &^ и ^x",
        paragraphs: [
          "Побитовые операторы работают с каждой позицией отдельно. В строках ниже `a = 1100_1010`, `b = 1010_0110`.",
          "`&^` (AND NOT) — оператор Go, которого нет в Java: `a &^ b` снимает в `a` биты, которые стоят в `b`, то есть это `a & ^b`. Унарный `^a` переворачивает все биты; в Java это `~a`, в Kotlin — `a.inv()`.",
          "Приоритет: `&`, `&^`, `<<` и `>>` связывают сильнее, чем `==` и `!=`, поэтому `x&1 == 0` в Go значит `(x&1) == 0`. В C это ловушка — там `&` слабее `==`, а в Java такое выражение без скобок не компилируется. `|` и `^` стоят на уровне `+` и `-`."
        ],
        rows: [
          { cmd: "a & b", what: "1000_0010: единица там, где она в обоих (AND)" },
          { cmd: "a | b", what: "1110_1110: единица там, где она хотя бы в одном (OR)" },
          { cmd: "a ^ b", what: "0110_1100: единица там, где биты разные (XOR)" },
          { cmd: "a &^ b", what: "0100_1000: из a убраны биты b (AND NOT)" },
          { cmd: "^a", what: "0011_0101: все биты a наоборот (NOT)" }
        ]
      },
      {
        id: "shifts",
        title: "4. Сдвиги без маски",
        paragraphs: [
          "`x << n` сдвигает биты влево на n позиций: справа приходят нули, слева биты уходят за край. Пока ничего не ушло, это умножение на 2^n: для `x = uint8(22)` `x << 1` = 44, а `x << 4` = 96, а не 352 — единица бита 4 ушла за край байта. У констант ширины нет: `22 << 4` в константе — 352.",
          "`x >> n` сдвигает вправо — это деление на 2^n с округлением вниз. Слева у беззнакового приходят нули (логический сдвиг), у знакового — копии знакового бита (арифметический): `int8(-74) >> 1` = −37, `>> 4` = −5. Поэтому `-7 >> 1` = −4, а `-7 / 2` = −3: сдвиг округляет вниз, а деление — к нулю.",
          "Сдвиг на ширину типа и больше не паникует: все биты уходят за край, и остаётся 0; только отрицательное знаковое при сдвиге вправо даёт −1. Счётчик сдвига может быть знаковым (с Go 1.13), но отрицательный счётчик во время работы — паника «negative shift amount». Логического `>>>` из Java в Go нет: нужен логический сдвиг знакового — приведи его к беззнаковому, `uint8(s) >> 4`."
        ],
        rows: [
          { cmd: "x := uint8(0b0001_0110)", what: "22" },
          { cmd: "x << 1", what: "0010_1100 = 44: ×2" },
          { cmd: "x << 4", what: "0110_0000 = 96: бит 4 ушёл за край" },
          { cmd: "x >> 1", what: "0000_1011 = 11: ÷2" },
          { cmd: "x >> 3", what: "0000_0010 = 2: остаток отброшен" },
          { cmd: "s := int8(-74); s >> 1", what: "1101_1011 = −37: слева пришла копия знака" },
          { cmd: "s >> 4", what: "1111_1011 = −5" },
          { cmd: "uint8(s) >> 4", what: "0000_1011 = 11: у беззнакового слева нули" },
          { cmd: "-7 >> 1 и -7 / 2", what: "−4 и −3" },
          { cmd: "k := uint(8); x << k, s >> k", what: "0 и −1" }
        ]
      },
      {
        id: "masks",
        title: "5. Маски: сдвиг по маске",
        paragraphs: [
          "Маска — число, в котором единицы стоят ровно в нужных позициях: `1 << k` — один бит k, `0x0F` — младшие четыре, `0xF0` — старшие четыре, `1<<w - 1` — w единиц справа. Маска и оператор дают четыре действия над битом: проверить — `&`, поставить — `|`, снять — `&^`, переключить — `^`. В строках ниже `x = 1011_0110`.",
          "Вырезать поле — сдвиг и маска. «Сначала сдвиг, потом маска»: `(x >> 4) & 0x0F`; «сначала маска, потом сдвиг»: `(x & 0xF0) >> 4`. У беззнакового результат один. У знакового — нет: маску `0xF0` к `int8` даже не применить (240 не помещается в `int8`), а `int8(-74) >> 4` = −5, потому что слева пришли копии знака, и только маска после сдвига оставляет одно поле: `(s >> 4) & 0x0F` = 11. В этом и разница между сдвигом без маски и по маске.",
          "Записать поле: снять старое значение маской и поставить новое — `x &^ m | (v << k) & m`, где `m = (1<<w - 1) << k`. Маска на `v << k` не даёт лишним битам `v` испортить соседние."
        ],
        rows: [
          { cmd: "x & (1 << 2) != 0", what: "true: бит 2 стоит — проверить (Has)" },
          { cmd: "x & (1 << 3) != 0", what: "false: бита 3 нет" },
          { cmd: "x | (1 << 3)", what: "1011_1110: бит 3 поставлен (Set)" },
          { cmd: "x &^ (1 << 2)", what: "1011_0010: бит 2 снят (Clear)" },
          { cmd: "x ^ (1 << 0)", what: "1011_0111: бит 0 переключён (Toggle)" },
          { cmd: "(x >> 4) & 0x0F", what: "0000_1011 = 11: старшие четыре бита — сдвиг, потом маска (Field)" },
          { cmd: "(x & 0xF0) >> 4", what: "0000_1011 = 11: то же — маска, потом сдвиг" },
          { cmd: "SetField(x, 4, 4, 0b0101)", what: "0101_0110: в старшие четыре бита записано 0101" },
          { cmd: "int8(-74) >> 4", what: "1111_1011 = −5: без маски знак размножился" },
          { cmd: "(int8(-74) >> 4) & 0x0F", what: "0000_1011 = 11: по маске — только поле" }
        ]
      },
      {
        id: "tricks",
        title: "6. Приёмы с собеседований",
        paragraphs: [
          "`x & (x-1)` снимает младший единичный бит: вычитание единицы превращает младшую единицу в 0, а нули под ней — в единицы, и AND их убирает. Отсюда подсчёт единиц — по шагу на каждую (LC 191) — и проверка степени двойки `n&(n-1) == 0`: для беззнакового — вместе с `n != 0`, для знакового, как в LC 231, — с `n > 0`, иначе пройдёт и минимальное отрицательное число.",
          "`x & -x` оставляет только младший единичный бит: −x — это `^x + 1`. Получается значение этого бита (2 для x из таблицы), а его номер даёт `bits.TrailingZeros`.",
          "XOR: `a ^ a == 0`, `a ^ 0 == a`, порядок не важен. Пары взаимно уничтожаются, поэтому XOR всех чисел, где каждое встречается дважды, кроме одного, даёт это одно (LC 136); так же ищут пропущенное число (LC 268). Обмен через XOR в Go не нужен: `a, b = b, a`."
        ],
        rows: [
          { cmd: "x & (x-1)", what: "1011_0100: снят младший единичный бит (бит 1)" },
          { cmd: "x & -x", what: "0000_0010: остался только он" },
          { cmd: "x&1 == 0", what: "true: x чётное" },
          { cmd: "isPow2(64), isPow2(96)", what: "true, false: у 64 одна единица, у 96 — две" },
          { cmd: "4 ^ 1 ^ 2 ^ 1 ^ 2", what: "4: пары 1 и 2 сократились" }
        ]
      },
      {
        id: "mathbits",
        title: "7. Пакет math/bits",
        paragraphs: [
          "Не пиши руками то, что есть в `math/bits`. Основные функции — `OnesCount32` и `OnesCount64`, `LeadingZeros`, `TrailingZeros`, `Len`, `RotateLeft` — компилятор заменяет машинными инструкциями: на amd64 — POPCNT (при GOAMD64=v1 с проверкой процессора), BSR или LZCNT, BSF или TZCNT; на arm64 — VCNT и CLZ. 8-битные `OnesCount8`, `Len8` и `Reverse8` на amd64 — поиск по таблице, тоже быстрый. У большинства функций есть варианты для 8, 16, 32 и 64 бит и без числа — для `uint`.",
          "`RotateLeft` с отрицательным k вращает вправо. Для длинной арифметики — `Add64` с переносом, `Sub64` с заёмом и `Mul64`, который возвращает полное 128-битное произведение двумя словами. В строках ниже `x = 1011_0110`; `Reverse8(x)` здесь случайно совпал с `RotateLeft8(x, 1)` — для другого x они разные."
        ],
        rows: [
          { cmd: "bits.OnesCount8(x)", what: "5: столько единиц в x" },
          { cmd: "bits.LeadingZeros8(x)", what: "0: старший бит стоит" },
          { cmd: "bits.TrailingZeros8(x)", what: "1: младшая единица — в бите 1" },
          { cmd: "bits.Len8(x)", what: "8: значащих битов" },
          { cmd: "bits.RotateLeft8(x, 1)", what: "0110_1101: бит 7 переехал в бит 0" },
          { cmd: "bits.RotateLeft8(x, -1)", what: "0101_1011: вращение вправо" },
          { cmd: "bits.Reverse8(x)", what: "0110_1101: биты в обратном порядке" }
        ]
      },
      {
        id: "code",
        title: "8. Код и тренировка",
        paragraphs: [
          "Положи оба файла в `week3/bitops` своего go-prep. Каждый пример заканчивается комментарием `// Output:` — `go test` запускает пример и сравнивает напечатанное с ним построчно."
        ],
        files: [
          { name: "bitops.go", code: "// Package bitops — примеры справки «Биты в Go»: печать битов и маски на байте.\npackage bitops\n\nimport \"fmt\"\n\n// Bin печатает байт группами по четыре бита: 182 → \"1011_0110\".\nfunc Bin(x uint8) string {\n\ts := fmt.Sprintf(\"%08b\", x)\n\treturn s[:4] + \"_\" + s[4:]\n}\n\n// Has сообщает, стоит ли бит k (биты нумеруются справа, с нуля).\nfunc Has(x uint8, k uint) bool { return x&(1<<k) != 0 }\n\n// Set ставит бит k.\nfunc Set(x uint8, k uint) uint8 { return x | (1 << k) }\n\n// Clear снимает бит k.\nfunc Clear(x uint8, k uint) uint8 { return x &^ (1 << k) }\n\n// Toggle переключает бит k.\nfunc Toggle(x uint8, k uint) uint8 { return x ^ (1 << k) }\n\n// Field вырезает w битов, начиная с бита k: сначала сдвиг, потом маска.\nfunc Field(x uint8, k, w uint) uint8 { return (x >> k) & (1<<w - 1) }\n\n// SetField записывает v в w битов, начиная с бита k; остальные биты не меняются.\nfunc SetField(x uint8, k, w uint, v uint8) uint8 {\n\tm := uint8(1<<w-1) << k\n\treturn (x &^ m) | ((v << k) & m)\n}\n" },
          { name: "example_test.go", code: "package bitops\n\nimport (\n\t\"fmt\"\n\t\"math/bits\"\n)\n\nfunc Example_binary() {\n\tx := uint8(0b1011_0110)\n\tfmt.Println(x, Bin(x))\n\tfmt.Printf(\"%08b %x %o\\n\", x, x, x)\n\tfmt.Println(Bin(1 << 3))\n\t// Output:\n\t// 182 1011_0110\n\t// 10110110 b6 266\n\t// 0000_1000\n}\n\nfunc Example_overflow() {\n\tvar u uint8 = 200\n\tu += 100\n\tfmt.Println(\"uint8 200 + 100 =\", u)\n\tvar s int8 = 127\n\ts++\n\tfmt.Println(\"int8 127 + 1 =\", s)\n\tm := int8(-1)\n\tfmt.Println(\"int8 -1 =\", Bin(uint8(m)))\n\tn := int8(-74)\n\tfmt.Println(\"int8 -74 =\", Bin(uint8(n)), \"= ^74 + 1 =\", Bin(^uint8(74)+1))\n\t// Output:\n\t// uint8 200 + 100 = 44\n\t// int8 127 + 1 = -128\n\t// int8 -1 = 1111_1111\n\t// int8 -74 = 1011_0110 = ^74 + 1 = 1011_0110\n}\n\nfunc Example_operators() {\n\ta, b := uint8(0b1100_1010), uint8(0b1010_0110)\n\tfmt.Println(\"a      =\", Bin(a))\n\tfmt.Println(\"b      =\", Bin(b))\n\tfmt.Println(\"a & b  =\", Bin(a&b))\n\tfmt.Println(\"a | b  =\", Bin(a|b))\n\tfmt.Println(\"a ^ b  =\", Bin(a^b))\n\tfmt.Println(\"a &^ b =\", Bin(a&^b))\n\tfmt.Println(\"^a     =\", Bin(^a))\n\t// Output:\n\t// a      = 1100_1010\n\t// b      = 1010_0110\n\t// a & b  = 1000_0010\n\t// a | b  = 1110_1110\n\t// a ^ b  = 0110_1100\n\t// a &^ b = 0100_1000\n\t// ^a     = 0011_0101\n}\n\nfunc Example_shifts() {\n\tx := uint8(0b0001_0110)\n\tfmt.Println(\"x      =\", Bin(x), x)\n\tfmt.Println(\"x << 1 =\", Bin(x<<1), x<<1)\n\tfmt.Println(\"x << 4 =\", Bin(x<<4), x<<4)\n\tfmt.Println(\"x >> 1 =\", Bin(x>>1), x>>1)\n\tfmt.Println(\"x >> 3 =\", Bin(x>>3), x>>3)\n\ts := int8(-74)\n\tfmt.Println(\"s      =\", Bin(uint8(s)), s)\n\tfmt.Println(\"s >> 1 =\", Bin(uint8(s>>1)), s>>1)\n\tfmt.Println(\"s >> 4 =\", Bin(uint8(s>>4)), s>>4)\n\tfmt.Println(\"uint8(s) >> 4 =\", Bin(uint8(s)>>4), uint8(s)>>4)\n\tv := -7\n\tfmt.Println(\"-7 >> 1 =\", v>>1, \"  -7 / 2 =\", v/2)\n\tvar k uint = 8\n\tfmt.Println(\"x << 8 =\", x<<k, \"  s >> 8 =\", s>>k)\n\t// Output:\n\t// x      = 0001_0110 22\n\t// x << 1 = 0010_1100 44\n\t// x << 4 = 0110_0000 96\n\t// x >> 1 = 0000_1011 11\n\t// x >> 3 = 0000_0010 2\n\t// s      = 1011_0110 -74\n\t// s >> 1 = 1101_1011 -37\n\t// s >> 4 = 1111_1011 -5\n\t// uint8(s) >> 4 = 0000_1011 11\n\t// -7 >> 1 = -4   -7 / 2 = -3\n\t// x << 8 = 0   s >> 8 = -1\n}\n\nfunc Example_masks() {\n\tx := uint8(0b1011_0110)\n\tfmt.Println(\"x                =\", Bin(x))\n\tfmt.Println(\"Has(x, 2)        =\", Has(x, 2))\n\tfmt.Println(\"Has(x, 3)        =\", Has(x, 3))\n\tfmt.Println(\"Set(x, 3)        =\", Bin(Set(x, 3)))\n\tfmt.Println(\"Clear(x, 2)      =\", Bin(Clear(x, 2)))\n\tfmt.Println(\"Toggle(x, 0)     =\", Bin(Toggle(x, 0)))\n\tfmt.Println(\"Field(x, 4, 4)   =\", Bin(Field(x, 4, 4)))\n\tfmt.Println(\"(x & 0xF0) >> 4  =\", Bin((x&0xF0)>>4))\n\tfmt.Println(\"SetField(x, 4, 4, 0b0101) =\", Bin(SetField(x, 4, 4, 0b0101)))\n\ts := int8(-74)\n\tfmt.Println(\"s >> 4           =\", Bin(uint8(s>>4)), s>>4)\n\tfmt.Println(\"(s >> 4) & 0x0F  =\", Bin(uint8((s>>4)&0x0F)), (s>>4)&0x0F)\n\t// Output:\n\t// x                = 1011_0110\n\t// Has(x, 2)        = true\n\t// Has(x, 3)        = false\n\t// Set(x, 3)        = 1011_1110\n\t// Clear(x, 2)      = 1011_0010\n\t// Toggle(x, 0)     = 1011_0111\n\t// Field(x, 4, 4)   = 0000_1011\n\t// (x & 0xF0) >> 4  = 0000_1011\n\t// SetField(x, 4, 4, 0b0101) = 0101_0110\n\t// s >> 4           = 1111_1011 -5\n\t// (s >> 4) & 0x0F  = 0000_1011 11\n}\n\nfunc Example_tricks() {\n\tx := uint8(0b1011_0110)\n\tfmt.Println(\"x & (x-1) =\", Bin(x&(x-1)))\n\tfmt.Println(\"x & -x    =\", Bin(x&-x))\n\tfmt.Println(\"x&1 == 0  =\", x&1 == 0)\n\tisPow2 := func(n uint) bool { return n != 0 && n&(n-1) == 0 }\n\tfmt.Println(\"isPow2(64), isPow2(96) =\", isPow2(64), isPow2(96))\n\tsingle := 0\n\tfor _, v := range []int{4, 1, 2, 1, 2} {\n\t\tsingle ^= v\n\t}\n\tfmt.Println(\"4^1^2^1^2 =\", single)\n\t// Output:\n\t// x & (x-1) = 1011_0100\n\t// x & -x    = 0000_0010\n\t// x&1 == 0  = true\n\t// isPow2(64), isPow2(96) = true false\n\t// 4^1^2^1^2 = 4\n}\n\nfunc Example_mathBits() {\n\tx := uint8(0b1011_0110)\n\tfmt.Println(\"OnesCount8     =\", bits.OnesCount8(x))\n\tfmt.Println(\"LeadingZeros8  =\", bits.LeadingZeros8(x))\n\tfmt.Println(\"TrailingZeros8 =\", bits.TrailingZeros8(x))\n\tfmt.Println(\"Len8           =\", bits.Len8(x))\n\tfmt.Println(\"RotateLeft8(x, 1)  =\", Bin(bits.RotateLeft8(x, 1)))\n\tfmt.Println(\"RotateLeft8(x, -1) =\", Bin(bits.RotateLeft8(x, -1)))\n\tfmt.Println(\"Reverse8(x)        =\", Bin(bits.Reverse8(x)))\n\t// Output:\n\t// OnesCount8     = 5\n\t// LeadingZeros8  = 0\n\t// TrailingZeros8 = 1\n\t// Len8           = 8\n\t// RotateLeft8(x, 1)  = 0110_1101\n\t// RotateLeft8(x, -1) = 0101_1011\n\t// Reverse8(x)        = 0110_1101\n}\n" }
        ],
        steps: [
          { cmd: "go test -v ./week3/bitops", expect: "=== RUN   Example_binary\n--- PASS: Example_binary (0.00s)\n… семь примеров, все PASS\nok  github.com/<ник>/go-prep/week3/bitops", q: "Как пример проверяет вывод и что будет, если ты ошибся в ожидании?", a: "go test сравнивает напечатанное с комментарием // Output: построчно. Не совпало — FAIL и два блока, got: и want:. Так каждая строка справки проверена запуском." },
          { cmd: "go test -v -run 'Example_masks' ./week3/bitops", expect: "--- PASS: Example_masks — после того как ты заменишь x на 0b0110_1001 и впишешь в // Output: свои ожидания", q: "Замени в Example_masks x на 0b0110_1001 и до запуска перепиши Output по памяти. Сколько строк угадал?", a: "Для 0110_1001: Has(x, 2) — false, Has(x, 3) — true, Set(x, 3) — 0110_1001, Clear(x, 2) — 0110_1001, Toggle(x, 0) — 0110_1000, Field(x, 4, 4) и (x & 0xF0) >> 4 — 0000_0110, SetField(x, 4, 4, 0b0101) — 0101_1001. Типичные ошибки — забыть, что биты нумеруются справа с нуля, и что Set уже стоящего бита ничего не меняет." }
        ]
      },
      {
        id: "jvm",
        title: "9. Если сравнивать с Java и Kotlin",
        rows: [
          { cmd: "^x", what: "Java ~x, Kotlin x.inv()" },
          { cmd: "a &^ b", what: "Java a & ~b, Kotlin a and b.inv()" },
          { cmd: "x >> n у знакового", what: "Java >>, Kotlin shr — тоже арифметический" },
          { cmd: "uint32(x) >> n", what: "Java >>>, Kotlin ushr — логический; в Go для него нужен беззнаковый тип" },
          { cmd: "uint8 … uint64", what: "в Java нет беззнаковых byte, short, int и long — byte от −128 до 127, беззнаковый только 16-битный char; в Kotlin есть UByte … ULong" },
          { cmd: "x&1 == 0", what: "в Java x & 1 == 0 не компилируется: == связывает сильнее, нужны скобки" }
        ]
      },
      {
        id: "say",
        title: "10. Сказать на интервью",
        paragraphs: [
          "Bitwise operators work on each bit position: AND keeps common bits, OR merges them, XOR keeps the differing ones, and Go adds AND NOT, which clears the bits of the right operand. A mask selects positions: OR sets a bit, AND NOT clears it, XOR toggles it, and AND tests it. A right shift of a signed value copies the sign bit, so I convert to an unsigned type when I need a logical shift. Overflow wraps around instead of panicking."
        ],
        links: [
          { t: "Spec: Arithmetic operators", u: "https://go.dev/ref/spec#Arithmetic_operators" },
          { t: "Spec: Operator precedence", u: "https://go.dev/ref/spec#Operator_precedence" },
          { t: "Spec: Integer overflow", u: "https://go.dev/ref/spec#Integer_overflow" },
          { t: "Spec: Integer literals", u: "https://go.dev/ref/spec#Integer_literals" },
          { t: "Package math/bits", u: "https://pkg.go.dev/math/bits" }
        ]
      }
    ]
  },
  "week3-reviews": {
    title: "Разборы недели 3: чужой код и эталон W1-2",
    intro: [
      "Два разбора на закрепление недель 1–2. Первый — чужой код: он компилируется и проходит `go vet`, но шесть тестов падают; найди ошибки до ответа. Второй — эталон W1-2 и альтернативы: какие решения в нём приняты и когда выбрать другое."
    ],
    sections: [
      {
        id: "code",
        title: "1. Разбор 1: чужой код",
        paragraphs: [
          "Положи `review.go` и `review_test.go` в `week3/review` своего go-prep и запусти тесты. Падают все шесть, а `go vet` молчит: такие ошибки ловят тест и ревью, а не инструменты. Пока разбор не закончен, `go test ./...` в go-prep красный — так и задумано.",
          "Порядок: прочитай код и выпиши подозрения до запуска. Потом бери по одному падающему тесту, называй причину вслух, исправляй и запускай снова: с каждой правкой красных тестов на один меньше. Ответ к шагу открывай после своей попытки."
        ],
        files: [
          { name: "review.go", code: "// Package review — чужой код на разбор недели 3: он компилируется, тесты в review_test.go падают.\n// В нём шесть ошибок из недель 1–2; найди каждую до того, как открыть ответ.\npackage review\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n)\n\n// ErrInsufficient — средств на кошельке меньше, чем просят.\nvar ErrInsufficient = errors.New(\"insufficient funds\")\n\n// Wallet — кошелёк с балансом.\ntype Wallet struct {\n\tID      string\n\tBalance float64\n}\n\n// Withdraw снимает amount, если баланс позволяет.\nfunc (w Wallet) Withdraw(amount float64) error {\n\tif amount > w.Balance {\n\t\treturn fmt.Errorf(\"withdraw %.2f from %s: %v\", amount, w.ID, ErrInsufficient)\n\t}\n\tw.Balance -= amount\n\treturn nil\n}\n\n// IsInsufficient сообщает, что операция отказала из-за нехватки средств.\nfunc IsInsufficient(err error) bool {\n\treturn err == ErrInsufficient\n}\n\n// NotFoundError — кошелька с таким ID нет.\ntype NotFoundError struct{ ID string }\n\nfunc (e *NotFoundError) Error() string { return \"wallet \" + e.ID + \" not found\" }\n\n// Store хранит кошельки по ID.\ntype Store struct {\n\twallets map[string]*Wallet\n}\n\n// NewStore возвращает пустое хранилище.\nfunc NewStore() *Store {\n\treturn &Store{}\n}\n\n// Put сохраняет кошелёк.\nfunc (s *Store) Put(w *Wallet) {\n\ts.wallets[w.ID] = w\n}\n\n// Get возвращает кошелёк или *NotFoundError.\nfunc (s *Store) Get(id string) (*Wallet, error) {\n\tvar nf *NotFoundError\n\tw, ok := s.wallets[id]\n\tif !ok {\n\t\tnf = &NotFoundError{ID: id}\n\t}\n\treturn w, nf\n}\n\n// Safe выполняет f и превращает её панику в ошибку.\nfunc Safe(f func()) (err error) {\n\tdefer func() {\n\t\ttoError(&err)\n\t}()\n\tf()\n\treturn nil\n}\n\nfunc toError(err *error) {\n\tif r := recover(); r != nil {\n\t\t*err = fmt.Errorf(\"recovered: %v\", r)\n\t}\n}\n" },
          { name: "review_test.go", code: "package review\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"testing\"\n)\n\nfunc TestWithdrawChangesBalance(t *testing.T) {\n\tw := &Wallet{ID: \"A\", Balance: 100}\n\tif err := w.Withdraw(30); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tif w.Balance != 70 {\n\t\tt.Fatalf(\"after Withdraw(30) Balance = %v, want 70\", w.Balance)\n\t}\n}\n\nfunc TestWithdrawErrorWraps(t *testing.T) {\n\tw := &Wallet{ID: \"A\", Balance: 10}\n\tif err := w.Withdraw(30); !errors.Is(err, ErrInsufficient) {\n\t\tt.Fatalf(\"errors.Is(%v, ErrInsufficient) = false\", err)\n\t}\n}\n\nfunc TestIsInsufficientAfterWrapping(t *testing.T) {\n\terr := fmt.Errorf(\"transfer A→B: %w\", ErrInsufficient)\n\tif !IsInsufficient(err) {\n\t\tt.Fatalf(\"IsInsufficient(%v) = false\", err)\n\t}\n}\n\nfunc TestPut(t *testing.T) {\n\tdefer func() {\n\t\tif r := recover(); r != nil {\n\t\t\tt.Fatalf(\"Put panicked: %v\", r)\n\t\t}\n\t}()\n\tNewStore().Put(&Wallet{ID: \"A\"})\n}\n\nfunc TestGetFound(t *testing.T) {\n\ts := &Store{wallets: map[string]*Wallet{\"A\": {ID: \"A\"}}}\n\tw, err := s.Get(\"A\")\n\tif err != nil || w == nil {\n\t\tt.Fatalf(\"Get(A) = %v, %v, want the wallet and a nil error\", w, err)\n\t}\n}\n\nfunc TestSafeRecovers(t *testing.T) {\n\tdefer func() {\n\t\tif r := recover(); r != nil {\n\t\t\tt.Fatalf(\"the panic escaped Safe: %v\", r)\n\t\t}\n\t}()\n\tif err := Safe(func() { panic(\"boom\") }); err == nil {\n\t\tt.Fatal(\"Safe returned nil after a panic\")\n\t}\n}\n" }
        ],
        steps: [
          { cmd: "go test -run TestWithdrawChangesBalance ./week3/review", expect: "review_test.go:15: after Withdraw(30) Balance = 100, want 70", q: "Почему баланс не изменился?", a: "Withdraw объявлен на ресивере-значении: метод уменьшает копию кошелька, а не сам кошелёк. Исправление — func (w *Wallet) Withdraw. Метод, который меняет состояние, — на указателе (неделя 1, W1-2)." },
          { cmd: "go test -run TestWithdrawErrorWraps ./week3/review", expect: "review_test.go:22: errors.Is(withdraw 30.00 from A: insufficient funds, ErrInsufficient) = false", q: "Текст ErrInsufficient в ошибке есть — почему errors.Is его не находит?", a: "%v вставляет только текст: в цепочке Unwrap ErrInsufficient нет. Нужен %w (неделя 2)." },
          { cmd: "go test -run TestIsInsufficientAfterWrapping ./week3/review", expect: "review_test.go:29: IsInsufficient(transfer A→B: insufficient funds) = false", q: "IsInsufficient сравнивает с sentinel — что не так?", a: "err == ErrInsufficient ломается после первой обёртки: обёрнутая ошибка — другое значение. Нужен errors.Is(err, ErrInsufficient), он проходит по цепочке (неделя 2)." },
          { cmd: "go test -run TestPut ./week3/review", expect: "review_test.go:36: Put panicked: assignment to entry in nil map", q: "Почему Put паникует?", a: "NewStore возвращает Store с нулевой map: читать из nil map можно, писать — паника. Исправление — wallets: make(map[string]*Wallet) в NewStore (неделя 2, map по спецификации)." },
          { cmd: "go test -run TestGetFound ./week3/review", expect: "review_test.go:46: Get(A) = &{A 0}, <nil>, want the wallet and a nil error", q: "Ошибка печатается как <nil>, но тест считает её не nil. Почему?", a: "Get возвращает переменную типа *NotFoundError: в интерфейсе error лежат тип *NotFoundError и nil-указатель, а такой интерфейс не равен nil (неделя 1, typed nil). fmt вызывает Error() на nil-указателе, метод паникует на e.ID, а fmt перехватывает панику и печатает <nil> — это и сбивает. Исправление: когда кошелёк найден — return w, nil, когда нет — return nil, &NotFoundError{ID: id}." },
          { cmd: "go test -run TestSafeRecovers ./week3/review", expect: "review_test.go:53: the panic escaped Safe: boom", q: "recover в коде есть — почему паника прошла?", a: "recover останавливает панику, только если его вызывает сама отложенная функция. Здесь его вызывает toError, которую вызывает отложенная функция, и recover возвращает nil. Исправление — вызвать recover прямо в отложенной функции: defer func() { if r := recover(); r != nil { err = fmt.Errorf(\"recovered: %v\", r) } }() (неделя 2). Можно и короче: defer toError(&err) — тогда отложенная функция сама toError, и recover в ней работает." }
        ],
        check: "Готово, когда шесть причин названы до ответа, а после шести правок go test ./week3/review зелёный. И седьмое — без теста: Balance float64. Тесты проходят на круглых суммах, но у float64 0.1 + 0.2 = 0.30000000000000004: с Balance 0.30 после Withdraw(0.10) остаётся 0.19999999999999998, и Withdraw(0.20) уже отказывает. Деньги хранят целым числом минорных единиц (W1-1)."
      },
      {
        id: "reference",
        title: "2. Разбор 2: эталон W1-2 и альтернативы",
        paragraphs: [
          "Открой эталон W1-2 (страница задачи, «Эталонное решение») и по каждой строке ниже скажи вслух: почему так и когда выбрал бы другое. На интервью это частый вопрос после задачи: «а если…»."
        ],
        rows: [
          { cmd: "func (a *Account) Deposit(…)", what: "Указатель: метод меняет баланс. Альтернатива — неизменяемый счёт, Deposit возвращает новый Account. Это честно для значений, но Transfer тогда возвращает два новых счёта, и вызывающий может забыть сохранить один." },
          { cmd: "ErrInsufficientFunds — sentinel", what: "Вызывающему достаточно ветвиться по причине. Нужны числа — сколько не хватило — тогда тип *InsufficientFundsError{Need, Have} и errors.As (W2-1); sentinel и тип можно совместить методом Is у типа." },
          { cmd: "fmt.Errorf(\"withdraw %d from %s (balance %d): %w\", …)", what: "Контекст плюс причина в цепочке. Одна обёртка на уровень и лог один раз наверху: если каждый уровень и логирует, и оборачивает, одна ошибка попадёт в лог несколько раз." },
          { cmd: "Transfer: Withdraw, потом Deposit и откат", what: "Откат вручную работает, пока всё в памяти и в одной горутине. В базе — одна транзакция на перевод; в распределённой системе — проводки ledger и outbox (недели 7–9)." },
          { cmd: "Мьютекса нет", what: "Счёт не потокобезопасен. Мьютекс на счёт, а перевод между двумя счетами — блокировки в порядке ID, иначе взаимная блокировка (W8-1)." },
          { cmd: "int64 в минорных единицах", what: "Точно и быстро для сумм одной валюты. Деление и проценты — отдельной функцией с явным правилом остатка (W3-3 Allocate) или десятичным типом." },
          { cmd: "Повтор запроса клиентом", what: "Transfer не идемпотентен: повтор после таймаута спишет деньги дважды. Ключ идемпотентности и сохранённый ответ — W8-2." }
        ],
        check: "Готово, когда по каждой строке есть своя фраза «так, потому что… — иначе, если…» и одна из них проговорена по-английски."
      },
      {
        id: "say",
        title: "3. Как разбирать чужой код на интервью",
        paragraphs: [
          "Сначала контракт: что код обещает вызывающему. Потом изменения состояния — ресиверы, map, общие данные; потом ошибки — оборачивание, сравнение, typed nil; потом паники и ресурсы — defer, recover, закрытие. Каждое замечание — с последствием: «баланс не меняется», «errors.Is перестанет находить причину».",
          "I start with the contract, then look at state changes, error handling and panics. For each finding I name the consequence and a fix: this method has a value receiver, so the balance never changes; this error is formatted with %v, so callers cannot match it with errors.Is."
        ]
      }
    ]
  },
  "kafka-interview": {
    title: "Kafka на собеседовании: 10 вопросов",
    intro: [
      "Полчаса теории перед тем, как поднять Kafka в Docker Compose: вопросы, которые бэкендеру задают про Kafka чаще всего. На каждый сначала ответь вслух сам, потом открой ответ — суть по-русски и формулировку по-английски секунд на 30."
    ],
    sections: [
      {
        id: "order",
        title: "1. Порядок, партиции, группы",
        qa: [
          {
            q: "Does Kafka guarantee message order?",
            ru: "Только внутри партиции. Продюсер выбирает партицию по хешу ключа, поэтому все сообщения одного ключа — например, ID счёта — попадают в одну партицию и читаются по порядку. Между партициями порядка нет. Повтор отправки переставит сообщения, только если идемпотентность выключена и в полёте больше одного запроса; идемпотентный продюсер держит порядок до 5 запросов в полёте. В Go проверь партиционер: `Writer` из segmentio/kafka-go по умолчанию раскладывает по кругу и ключ не смотрит, а librdkafka хеширует иначе, чем Java, — один ключ от двух продюсеров попадёт в разные партиции.",
            en: "Only within a partition. The producer hashes the message key to pick a partition, so all events with the same key — say, one account — land in one partition and are consumed in order. There is no order across partitions. Retries can reorder messages only with idempotence off and more than one request in flight, so I keep the producer idempotent and check that my client really partitions by key."
          },
          {
            q: "What is a consumer group?",
            ru: "Потребители одной группы делят партиции топика: каждую партицию в группе читает ровно один потребитель. Поэтому параллелизм группы не больше числа партиций, лишние потребители простаивают. Разные группы читают один топик независимо, у каждой свои offset.",
            en: "A consumer group shares the partitions of a topic: each partition is read by exactly one consumer of the group. So the group's parallelism is capped by the number of partitions, and extra consumers sit idle. Different groups read the same topic independently, each with its own committed offsets."
          },
          {
            q: "What happens during a rebalance?",
            ru: "Потребитель вошёл в группу, вышел, не присылал heartbeat дольше `session.timeout.ms` или не вызывал `poll` дольше `max.poll.interval.ms` — группа перераспределяет партиции. Партиция может уйти к другому потребителю раньше, чем прежний закоммитил offset, и новый прочитает часть сообщений повторно: ещё одна причина делать обработку идемпотентной, а offset коммитить и при отзыве партиции. Классический ребаланс по умолчанию останавливает всю группу; кооперативный (`cooperative-sticky`, новый протокол групп в Kafka 4) забирает только переезжающие партиции.",
            en: "When a consumer joins, leaves, stops heartbeating for the session timeout or doesn't poll within max.poll.interval.ms, the group reassigns partitions. A partition can move before its old owner committed the offset, so the new owner replays some messages — one more reason for idempotent handling and for committing when partitions are revoked. The classic eager rebalance stops the whole group; cooperative rebalancing moves only the partitions that change owner."
          }
        ],
        links: [
          { t: "Apache Kafka: Introduction — main concepts", u: "https://kafka.apache.org/intro/#main-concepts-and-terminology" },
          { t: "Apache Kafka: Design — The Consumer", u: "https://kafka.apache.org/44/design/design/#the-consumer" },
          { t: "Apache Kafka: consumer configs — max.poll.interval.ms", u: "https://kafka.apache.org/44/configuration/consumer-configs/#consumerconfigs_max.poll.interval.ms" }
        ]
      },
      {
        id: "delivery",
        title: "2. Доставка: offset, гарантии, outbox",
        qa: [
          {
            q: "When do you commit the offset?",
            ru: "После того как эффект обработки сохранён, например в базе. Коммит до обработки при падении теряет сообщение — at-most-once; коммит после даёт повтор — at-least-once, а повтор гасит идемпотентность. Автокоммит коммитит то, что клиент уже выдал: в Java — сообщения прошлого `poll`, это безопасно, только если обработка закончилась до следующего; в librdkafka — в фоне по таймеру, поэтому `enable.auto.offset.store=false` и offset сохраняют после эффекта. В segmentio/kafka-go `ReadMessage` в группе коммитит при чтении — для платежей `FetchMessage` и `CommitMessages`.",
            en: "After the effect is durable, for example committed in the database. Committing before processing loses the message on a crash — at-most-once; committing after may replay it — at-least-once, and idempotent handling makes the replay harmless. Auto-commit commits whatever the client already handed out, so for payments I commit explicitly, after the effect."
          },
          {
            q: "At-least-once or exactly-once?",
            ru: "Exactly-once внутри Kafka есть: идемпотентный продюсер и транзакции, а потребитель с `isolation.level=read_committed` не видит незафиксированного. Это покрывает цепочку «прочитал из топика → записал в топик», если offset входного топика коммитится в той же транзакции (`sendOffsetsToTransaction`). Как только есть внешний эффект — база, платёжный шлюз, письмо, — доставка снова at-least-once, и эффект ровно один раз даёт идемпотентность: ID события в той же транзакции, что и эффект.",
            en: "Kafka has exactly-once inside Kafka: an idempotent producer plus transactions, read with isolation level read_committed, with the input offsets committed in the same transaction. That covers read-process-write from topic to topic. Once there is an external side effect — a database, a payment gateway, an email — delivery is at-least-once again, and I get the effect exactly once by deduplicating on the event ID in the same transaction as the effect."
          },
          {
            q: "What do acks=all and min.insync.replicas give you?",
            ru: "С `acks=all` лидер подтверждает запись, когда её получили все реплики из ISR — списка синхронных реплик. `min.insync.replicas` задаёт, сколько их нужно минимум, считая лидера: если меньше, запись отклоняется, а не принимается с риском потери. Обычная настройка — фактор репликации 3, `min.insync.replicas=2`, `acks=all`: потеря одного брокера не теряет подтверждённых записей, потеря двух останавливает запись. Java-продюсер с Kafka 3.2 по умолчанию — `acks=all` и идемпотентный. У Go-клиентов умолчания другие: librdkafka — `acks=all` без идемпотентности, Sarama — `acks=1`, `Writer` из segmentio/kafka-go — без подтверждений.",
            en: "With acks=all the leader acknowledges a write only after all in-sync replicas have it. min.insync.replicas sets how many replicas, the leader included, must be in sync; below that the write is rejected instead of being accepted at risk. A common setup is replication factor 3, min.insync.replicas 2 and acks=all: losing one broker loses no acknowledged write. Client defaults differ, so I set acks and idempotence explicitly."
          },
          {
            q: "Why a transactional outbox instead of publishing after commit?",
            ru: "Записать в базу и отправить в Kafka атомарно нельзя — это двойная запись. Упал между commit и отправкой — событие потеряно; отправил до commit, а транзакция откатилась — событие о переводе, которого нет. Outbox пишет событие строкой в той же транзакции, relay публикует его позже: доставка at-least-once, потребитель дедуплицирует. Подробно — c52 и W9-1.",
            en: "Writing to the database and publishing to Kafka cannot be atomic — it's a dual write. Crash between the commit and the send and the event is lost; send before the commit and a rollback announces a transfer that never happened. With an outbox the event is a row in the same transaction, and a relay publishes it later: at-least-once delivery, with idempotent consumers."
          }
        ],
        links: [
          { t: "Apache Kafka: Design — Message Delivery Semantics", u: "https://kafka.apache.org/44/design/design/#message-delivery-semantics" },
          { t: "Apache Kafka: Design — Replication", u: "https://kafka.apache.org/44/design/design/#replication" },
          { t: "Apache Kafka: producer configs — enable.idempotence", u: "https://kafka.apache.org/44/configuration/producer-configs/#producerconfigs_enable.idempotence" }
        ]
      },
      {
        id: "operations",
        title: "3. Ошибки, лаг, хранение",
        qa: [
          {
            q: "What do you do with a message that keeps failing?",
            ru: "Отделяю временную ошибку от постоянной. Временную повторяю с паузой и пределом попыток; постоянную — битый формат, нарушенное правило — сразу отправляю в DLQ, отдельный топик с причиной, иначе одно сообщение остановит всю партицию. Если важен порядок по ключу, после ухода сообщения в DLQ следующие сообщения того же ключа тоже паркуются. Коммит — только когда сообщение обработано или уже лежит в DLQ. Пауза в цикле держит всю партицию и может превысить `max.poll.interval.ms`, поэтому долгие повторы уводят в отдельный retry-топик. Это задача W9-3.",
            en: "I separate transient errors from permanent ones. Transient ones are retried with backoff and a limit; permanent ones — a malformed payload, a broken business rule — go straight to a dead-letter topic with the reason, so one bad message doesn't block the partition. If per-key order matters, later messages with the same key are parked too. The offset is committed only once the message is processed or safely in the DLQ, and long retries go to a retry topic so they don't stall the partition."
          },
          {
            q: "What is consumer lag, and how do you scale consumers?",
            ru: "Лаг — разница между концом лога партиции (log-end offset) и закоммиченным offset группы: сколько сообщений ждёт обработки. Растущий лаг — главный алерт потребителя. Масштабируют, добавляя потребителей в группу, но не больше числа партиций. Дальше — больше партиций (ключи переедут в другие партиции, и на переходе порядок по ключу нарушится) или быстрее обработка, например пачками.",
            en: "Lag is the gap between a partition's latest offset and the group's committed offset — how far behind we are. Growing lag is the main consumer alert. I scale by adding consumers, but only up to the number of partitions; beyond that I add partitions — which remaps keys, so per-key order breaks during the switch — or make processing faster, for example in batches."
          },
          {
            q: "Retention or log compaction?",
            ru: "Retention удаляет старые сегменты по времени или размеру — `retention.ms`, `retention.bytes`; по умолчанию 7 дней. Compaction (`cleanup.policy=compact`) хранит для каждого ключа как минимум последнее значение: топик становится таблицей «ключ → текущее состояние», а запись с пустым значением — tombstone — удаляет ключ. События переводов — retention; текущий статус или настройки — compaction.",
            en: "Retention deletes old log segments by time or size — seven days by default. Compaction keeps at least the latest value for every key, so the topic works like a table of current state; a record with a null value, a tombstone, deletes the key. Transfer events use retention; current status or settings use compaction."
          }
        ],
        links: [
          { t: "Apache Kafka: Design — Log Compaction", u: "https://kafka.apache.org/44/design/design/#log-compaction" },
          { t: "Apache Kafka: topic configs — retention.ms", u: "https://kafka.apache.org/44/configuration/topic-configs/#topicconfigs_retention.ms" }
        ]
      }
    ]
  },
  "data-sql": {
    title: "database/sql за 10 минут",
    intro: [
      "Минимум, чтобы писать каты трека «Данные в Go». На раннере каты идут на `database/sql` с фейковым драйвером; в проекте недели 7 и в катах на PostgreSQL — pgx, соответствие — в разделе 9.",
      "Весь код ниже собран и проверен на Go 1.27.3: на фейковом драйвере кат и на PostgreSQL 16 через pgx v5.8.0."
    ],
    sections: [
      {
        id: "pool",
        title: "1. Пул, а не соединение",
        paragraphs: [
          "`*sql.DB` — пул соединений, безопасный для многих горутин. `sql.Open` и `sql.OpenDB` не обязаны подключаться: неверный адрес или пароль видно только на `PingContext` или первом запросе. Поэтому пул открывают один раз при старте, проверяют `PingContext` и передают дальше; на каждый запрос `sql.Open` не вызывают.",
          "Драйвер подключается импортом пакета. Без него `sql.Open(\"postgres\", …)` вернёт `sql: unknown driver \"postgres\" (forgotten import?)`. У pgx имя драйвера — `pgx`: `import _ \"github.com/jackc/pgx/v5/stdlib\"`.",
          "Лимиты пула задают явно: по умолчанию число открытых соединений не ограничено, простаивающих держится 2. После `db.Close()` любой вызов возвращает `sql: database is closed`."
        ],
        code: { label: "Пул: открыть один раз и проверить", text: "// OpenPool opens the pool once at start-up and checks it: Open itself may not connect.\nfunc OpenPool(ctx context.Context, driverName, dsn string) (*sql.DB, error) {\n\tdb, err := sql.Open(driverName, dsn)\n\tif err != nil {\n\t\treturn nil, fmt.Errorf(\"open: %w\", err)\n\t}\n\tdb.SetMaxOpenConns(20) // example values: size them to the database\n\tdb.SetMaxIdleConns(20)\n\tdb.SetConnMaxLifetime(30 * time.Minute)\n\n\tctx, cancel := context.WithTimeout(ctx, 5*time.Second)\n\tdefer cancel()\n\tif err := db.PingContext(ctx); err != nil {\n\t\tdb.Close()\n\t\treturn nil, fmt.Errorf(\"ping: %w\", err)\n\t}\n\treturn db, nil\n}" },
        links: [
          { t: "go.dev: Managing connections", u: "https://go.dev/doc/database/manage-connections" },
          { t: "Package database/sql (Go 1.27.3)", u: "https://pkg.go.dev/database/sql@go1.27.3" }
        ]
      },
      {
        id: "context",
        title: "2. Контекст",
        paragraphs: [
          "У каждого метода есть вариант с `Context`: `QueryContext`, `QueryRowContext`, `ExecContext`, `BeginTx`, `PingContext`. Отмена или таймаут контекста прерывают ожидание свободного соединения и сам запрос, если драйвер это поддерживает (pgx поддерживает). Методы без `Context` берут `context.Background()`: такой запрос не отменить.",
          "Таймаут ставят на запрос или операцию: `ctx, cancel := context.WithTimeout(ctx, 2*time.Second)` и сразу `defer cancel()`. Ката Д3.1."
        ],
        links: [
          { t: "go.dev: Canceling in-progress operations", u: "https://go.dev/doc/database/cancel-operations" }
        ]
      },
      {
        id: "row",
        title: "3. Одна строка",
        paragraphs: [
          "`QueryRowContext` всегда возвращает `*Row`; ошибка запроса откладывается до `Scan`. Нет строки — `Scan` возвращает `sql.ErrNoRows` (текст `sql: no rows in result set`). Проверяй через `errors.Is` и превращай в свою доменную ошибку, наружу не отдавай. Лишние строки `Scan` молча отбрасывает. Ката Д1.1."
        ],
        code: { label: "Одна строка: нет строки — своя ошибка", text: "// GetAccount reads one row; no row becomes the domain error.\nfunc GetAccount(ctx context.Context, db *sql.DB, id string) (Account, error) {\n\tvar a Account\n\terr := db.QueryRowContext(ctx,\n\t\t`SELECT id, owner, balance FROM accounts WHERE id = $1`, id,\n\t).Scan(&a.ID, &a.Owner, &a.Balance)\n\tif errors.Is(err, sql.ErrNoRows) {\n\t\treturn Account{}, fmt.Errorf(\"account %s: %w\", id, ErrAccountNotFound)\n\t}\n\tif err != nil {\n\t\treturn Account{}, fmt.Errorf(\"get account %s: %w\", id, err)\n\t}\n\treturn a, nil\n}" },
        links: [
          { t: "go.dev: Querying for data", u: "https://go.dev/doc/database/querying" }
        ]
      },
      {
        id: "rows",
        title: "4. Много строк",
        paragraphs: [
          "`QueryContext` → проверить ошибку → сразу `defer rows.Close()`: незакрытые `Rows` держат соединение пула. Цикл `for rows.Next()`, в нём `Scan`. После цикла — `rows.Err()`: `Next` возвращает `false` и в конце данных, и при ошибке посреди чтения.",
          "Пустой результат — решение API: здесь `[]Account{}`, чтобы JSON дал `[]`, а не `null`. Каты Д2.1, Д2.2, Д1.3."
        ],
        code: { label: "Много строк: Close на любом пути, Err после цикла", text: "// ListAccounts reads many rows: Close on every path, Err after the loop.\nfunc ListAccounts(ctx context.Context, db *sql.DB, owner string) ([]Account, error) {\n\trows, err := db.QueryContext(ctx,\n\t\t`SELECT id, owner, balance FROM accounts WHERE owner = $1 ORDER BY id`, owner)\n\tif err != nil {\n\t\treturn nil, fmt.Errorf(\"list accounts: %w\", err)\n\t}\n\tdefer rows.Close()\n\n\taccounts := []Account{}\n\tfor rows.Next() {\n\t\tvar a Account\n\t\tif err := rows.Scan(&a.ID, &a.Owner, &a.Balance); err != nil {\n\t\t\treturn nil, fmt.Errorf(\"scan account: %w\", err)\n\t\t}\n\t\taccounts = append(accounts, a)\n\t}\n\tif err := rows.Err(); err != nil {\n\t\treturn nil, fmt.Errorf(\"list accounts: %w\", err)\n\t}\n\treturn accounts, nil\n}" },
        links: [
          { t: "go.dev: Querying for data", u: "https://go.dev/doc/database/querying" },
          { t: "100 Go Mistakes: #79 Not closing transient resources", u: "https://100go.co/#not-closing-transient-resources-http-body-sqlrows-and-osfile-79" }
        ]
      },
      {
        id: "null",
        title: "5. NULL",
        paragraphs: [
          "`NULL` не помещается в `string` или `int64`: `Scan` вернёт ошибку `converting NULL to string is unsupported`. Читай в указатель (`NULL` → `nil`) или в `sql.Null[T]` (Go 1.22; раньше — `sql.NullString` и подобные): у `NULL` поле `Valid` равно `false`. Где пустоты не бывает, ставь `NOT NULL` в схеме. Ката Д1.2."
        ],
        code: { label: "NULL: указатель или sql.Null[T]", text: "// Profile has columns that may be NULL.\ntype Profile struct {\n\tID       string\n\tNickname sql.Null[string] // NULL → Valid == false\n\tClosedAt *time.Time       // NULL → nil\n}\n\n// GetProfile scans nullable columns.\nfunc GetProfile(ctx context.Context, db *sql.DB, id string) (Profile, error) {\n\tvar p Profile\n\terr := db.QueryRowContext(ctx,\n\t\t`SELECT id, nickname, closed_at FROM profiles WHERE id = $1`, id,\n\t).Scan(&p.ID, &p.Nickname, &p.ClosedAt)\n\tif err != nil {\n\t\treturn Profile{}, fmt.Errorf(\"get profile %s: %w\", id, err)\n\t}\n\treturn p, nil\n}" },
        links: [
          { t: "go.dev: Handling nullable column values", u: "https://go.dev/doc/database/querying#nullable_columns" }
        ]
      },
      {
        id: "exec",
        title: "6. Без результата",
        paragraphs: [
          "`ExecContext` — для `INSERT`, `UPDATE`, `DELETE` без возвращаемых строк; `QueryContext` держал бы соединение до `Close`. `RowsAffected()` говорит, сколько строк изменилось: 0 — нет такой записи. `LastInsertId()` у PostgreSQL не работает (`LastInsertId is not supported by this driver`): нужен `INSERT … RETURNING id` через `QueryRowContext`."
        ],
        code: { label: "Без результата: RowsAffected", text: "// Rename changes a row; zero affected rows means there was no such account.\nfunc Rename(ctx context.Context, db *sql.DB, id, owner string) error {\n\tres, err := db.ExecContext(ctx, `UPDATE accounts SET owner = $1 WHERE id = $2`, owner, id)\n\tif err != nil {\n\t\treturn fmt.Errorf(\"rename %s: %w\", id, err)\n\t}\n\tn, err := res.RowsAffected()\n\tif err != nil {\n\t\treturn fmt.Errorf(\"rename %s: %w\", id, err)\n\t}\n\tif n == 0 {\n\t\treturn fmt.Errorf(\"account %s: %w\", id, ErrAccountNotFound)\n\t}\n\treturn nil\n}" },
        links: [
          { t: "Package database/sql (Go 1.27.3)", u: "https://pkg.go.dev/database/sql@go1.27.3" }
        ]
      },
      {
        id: "tx",
        title: "7. Транзакция",
        paragraphs: [
          "`BeginTx`, сразу `defer tx.Rollback()`, в конце `tx.Commit()` с проверкой ошибки. Отложенный `Rollback` после успешного `Commit` возвращает `sql.ErrTxDone` и ничего не меняет — его ошибку не проверяют. Отмена контекста `BeginTx` откатывает транзакцию.",
          "Внутри — только методы `tx`: запрос через `db` идёт в другом соединении, мимо транзакции, а при пуле на одно соединение ждёт вечно. `BEGIN` и `COMMIT` текстом не пишут. Ошибку сериализации (`40001`) и взаимоблокировку (`40P01`) лечат повтором всей транзакции. Каты Д4.1, Д4.2."
        ],
        code: { label: "Транзакция: defer Rollback, Commit в конце", text: "// Move shows the transaction API only: balance checks and lock order are week 8.\nfunc Move(ctx context.Context, db *sql.DB, from, to string, amount int64) error {\n\ttx, err := db.BeginTx(ctx, nil)\n\tif err != nil {\n\t\treturn fmt.Errorf(\"begin: %w\", err)\n\t}\n\tdefer tx.Rollback() // after Commit it returns sql.ErrTxDone and changes nothing\n\n\tif _, err := tx.ExecContext(ctx,\n\t\t`UPDATE accounts SET balance = balance - $1 WHERE id = $2`, amount, from); err != nil {\n\t\treturn fmt.Errorf(\"debit %s: %w\", from, err)\n\t}\n\tif _, err := tx.ExecContext(ctx,\n\t\t`UPDATE accounts SET balance = balance + $1 WHERE id = $2`, amount, to); err != nil {\n\t\treturn fmt.Errorf(\"credit %s: %w\", to, err)\n\t}\n\tif err := tx.Commit(); err != nil {\n\t\treturn fmt.Errorf(\"commit: %w\", err)\n\t}\n\treturn nil\n}" },
        links: [
          { t: "go.dev: Executing transactions", u: "https://go.dev/doc/database/execute-transactions" },
          { t: "PostgreSQL 16: Transaction Isolation", u: "https://www.postgresql.org/docs/16/transaction-iso.html" }
        ]
      },
      {
        id: "params",
        title: "8. Параметры",
        paragraphs: [
          "Значения — только плейсхолдерами: у PostgreSQL `$1`, `$2`, у MySQL и SQLite `?`. Склейка через `fmt.Sprintf` открывает SQL-инъекцию. Плейсхолдер подставляет значение, но не имя таблицы или колонки — их выбирают из своего белого списка."
        ],
        links: [
          { t: "go.dev: Avoiding SQL injection risk", u: "https://go.dev/doc/database/sql-injection" }
        ]
      },
      {
        id: "pgx",
        title: "9. database/sql и pgx",
        paragraphs: [
          "В проекте и катах на PostgreSQL — pgx v5 (`pgxpool`). Правила те же, отличаются имена:"
        ],
        rows: [
          { cmd: "sql.Open(\"pgx\", url) + PingContext", what: "pgxpool.New(ctx, url) и pool.Ping(ctx). Размер пула по умолчанию — max(4, число CPU), задаётся pool_max_conns в адресе или MaxConns в конфиге." },
          { cmd: "db.QueryRowContext(ctx, q, args...)", what: "pool.QueryRow(ctx, q, args...): контекст — всегда первый аргумент, методов без него нет." },
          { cmd: "sql.ErrNoRows", what: "pgx.ErrNoRows; с pgx 5.7.0 он оборачивает sql.ErrNoRows, так что errors.Is(err, sql.ErrNoRows) верно и здесь." },
          { cmd: "for rows.Next() { … } + rows.Err()", what: "pgx.CollectRows(rows, pgx.RowToStructByName[T]) — сам закрывает rows и проверяет ошибку; пустой результат — []T{}, не nil." },
          { cmd: "sql.Null[T] или указатель", what: "то же: указатель или любой sql.Scanner, в том числе sql.Null[T]; у pgx есть и свои типы pgtype." },
          { cmd: "db.ExecContext → RowsAffected()", what: "pool.Exec(ctx, …) возвращает pgconn.CommandTag, у него RowsAffected()." },
          { cmd: "db.BeginTx(ctx, nil)", what: "pool.BeginTx(ctx, pgx.TxOptions{}) или pgx.BeginFunc(ctx, pool, fn); приём тот же: defer tx.Rollback(ctx)." },
          { cmd: "подготовленные запросы", what: "pgx по умолчанию готовит и кэширует запрос сам (QueryExecModeCacheStatement)." }
        ],
        code: { label: "Те же чтения на pgx", text: "// GetAccount: the same QueryRow and Scan; pgx.ErrNoRows also matches sql.ErrNoRows.\nfunc GetAccount(ctx context.Context, pool *pgxpool.Pool, id string) (Account, error) {\n\tvar a Account\n\terr := pool.QueryRow(ctx,\n\t\t`SELECT id, owner, balance FROM accounts WHERE id = $1`, id,\n\t).Scan(&a.ID, &a.Owner, &a.Balance)\n\tif errors.Is(err, pgx.ErrNoRows) {\n\t\treturn Account{}, fmt.Errorf(\"account %s: %w\", id, ErrAccountNotFound)\n\t}\n\tif err != nil {\n\t\treturn Account{}, fmt.Errorf(\"get account %s: %w\", id, err)\n\t}\n\treturn a, nil\n}\n\n// ListAccounts: CollectRows closes rows and checks their error itself; an empty result is []Account{}.\nfunc ListAccounts(ctx context.Context, pool *pgxpool.Pool, owner string) ([]Account, error) {\n\trows, err := pool.Query(ctx,\n\t\t`SELECT id, owner, balance FROM accounts WHERE owner = $1 ORDER BY id`, owner)\n\tif err != nil {\n\t\treturn nil, fmt.Errorf(\"list accounts: %w\", err)\n\t}\n\treturn pgx.CollectRows(rows, pgx.RowToStructByName[Account])\n}" },
        links: [
          { t: "Package pgx v5", u: "https://pkg.go.dev/github.com/jackc/pgx/v5" },
          { t: "Package pgxpool", u: "https://pkg.go.dev/github.com/jackc/pgx/v5/pgxpool" }
        ]
      },
      {
        id: "dont",
        title: "10. Чего не делать",
        rows: [
          { cmd: "sql.Open на каждый запрос", what: "пул каждый раз новый, соединения не переиспользуются; открыть один раз при старте" },
          { cmd: "метод без Context", what: "запрос не отменить и не ограничить по времени" },
          { cmd: "rows без Close", what: "соединение не вернётся в пул; при лимите следующие запросы встанут" },
          { cmd: "цикл без rows.Err()", what: "ошибку посреди чтения примешь за конец данных" },
          { cmd: "fmt.Sprintf со значениями", what: "SQL-инъекция; значения — плейсхолдерами" },
          { cmd: "db внутри транзакции", what: "запрос идёт мимо транзакции; при пуле на одно соединение — ожидание навсегда" },
          { cmd: "Commit без проверки ошибки", what: "транзакция могла не зафиксироваться" },
          { cmd: "QueryContext для INSERT или UPDATE", what: "соединение держится до Close; нужен ExecContext" }
        ],
        links: [
          { t: "100 Go Mistakes: #78 Common SQL mistakes", u: "https://100go.co/#common-sql-mistakes-78" }
        ],
        check: "Готово, когда без подсказки: почему sql.Open не заметил недоступную базу; что вернёт Scan без строки и как это стало своей ошибкой; зачем rows.Err() после цикла; во что читать NULL; почему defer tx.Rollback() безопасен после Commit."
      }
    ]
  },
  "data-practices": {
    title: "10 практик работы с данными в Go",
    intro: [
      "Десять правил, на которых стоят каты трека «Данные в Go». Прочитай в пятницу недели 6, а в субботу недели 9 вспомни по памяти: правило, зачем оно и какая ката его тренирует, — потом сверься."
    ],
    sections: [
      {
        id: "pool-once",
        title: "1. Один пул на процесс",
        paragraphs: [
          "`sql.Open` или `pgxpool.New` — один раз при старте, проверка — `PingContext`: `Open` не обязан подключаться. Документация `sql.Open`: «the Open function should be called just once». В катах не тренируется: пул открывает тест; в своём проекте — неделя 7."
        ],
        links: [
          { t: "Package database/sql (Go 1.27.3)", u: "https://pkg.go.dev/database/sql@go1.27.3" },
          { t: "go.dev: Managing connections", u: "https://go.dev/doc/database/manage-connections" }
        ]
      },
      {
        id: "pool-limits",
        title: "2. Пул настроен",
        paragraphs: [
          "`SetMaxOpenConns`, `SetMaxIdleConns` (по умолчанию 2), `SetConnMaxLifetime`, `SetConnMaxIdleTime`; у `pgxpool` — `MaxConns` (по умолчанию max(4, число CPU)), `MaxConnLifetime`, `MaxConnIdleTime`. Без лимита пул под нагрузкой откроет больше соединений, чем выдержит база. В катах не тренируется: пул открывает тест; в своём проекте — неделя 7."
        ],
        links: [
          { t: "go.dev: Managing connections", u: "https://go.dev/doc/database/manage-connections" },
          { t: "Package pgxpool", u: "https://pkg.go.dev/github.com/jackc/pgx/v5/pgxpool" }
        ]
      },
      {
        id: "context",
        title: "3. Только методы с Context",
        paragraphs: [
          "Таймаут на запрос и `defer cancel()`; ушёл клиент — запрос отменяется, а работа, которую нужно довести до конца, получает свой контекст. Каты Д3.1, Д3.2."
        ],
        links: [
          { t: "go.dev: Canceling in-progress operations", u: "https://go.dev/doc/database/cancel-operations" }
        ]
      },
      {
        id: "params",
        title: "4. Параметры — плейсхолдерами",
        paragraphs: [
          "Не `fmt.Sprintf`: склейка открывает SQL-инъекцию. pgx по умолчанию ещё и готовит и кэширует запрос (`QueryExecModeCacheStatement`). Ката Д1.1."
        ],
        links: [
          { t: "go.dev: Avoiding SQL injection risk", u: "https://go.dev/doc/database/sql-injection" },
          { t: "100 Go Mistakes: #78 Common SQL mistakes", u: "https://100go.co/#common-sql-mistakes-78" }
        ]
      },
      {
        id: "rows",
        title: "5. rows: Close и Err",
        paragraphs: [
          "`defer rows.Close()` — сразу после проверки ошибки запроса, `rows.Err()` — после цикла. Иначе соединение не вернётся в пул, а ошибка посреди чтения сойдёт за конец данных. Каты Д2.1, Д2.2, Д2.4."
        ],
        links: [
          { t: "go.dev: Querying for data", u: "https://go.dev/doc/database/querying" },
          { t: "100 Go Mistakes: #79 Not closing transient resources", u: "https://100go.co/#not-closing-transient-resources-http-body-sqlrows-and-osfile-79" }
        ]
      },
      {
        id: "no-rows",
        title: "6. Нет строки — своя ошибка",
        paragraphs: [
          "`sql.ErrNoRows` (или `pgx.ErrNoRows`) через `errors.Is` превращается в доменную ошибку и наружу не уходит. Ката Д1.1."
        ],
        links: [
          { t: "go.dev: Querying for data", u: "https://go.dev/doc/database/querying" }
        ]
      },
      {
        id: "null",
        title: "7. NULL — явно",
        paragraphs: [
          "Указатель или `sql.Null[T]`; `NOT NULL` в схеме там, где пустоты не бывает. Пустой список — тоже решение: `[]T{}` или `nil`. Каты Д1.2, Д1.3."
        ],
        links: [
          { t: "go.dev: Handling nullable column values", u: "https://go.dev/doc/database/querying#nullable_columns" }
        ]
      },
      {
        id: "tx",
        title: "8. Транзакция через API",
        paragraphs: [
          "`BeginTx`, `defer Rollback`, `Commit`; внутри — только методы `tx`, `BEGIN` и `COMMIT` текстом не пишем. Ошибка сериализации (`40001`) — повтор всей транзакции: PostgreSQL прямо требует быть к этому готовым. Каты Д4.1, Д4.2."
        ],
        links: [
          { t: "go.dev: Executing transactions", u: "https://go.dev/doc/database/execute-transactions" },
          { t: "PostgreSQL 16: Transaction Isolation", u: "https://www.postgresql.org/docs/16/transaction-iso.html" }
        ]
      },
      {
        id: "keyset",
        title: "9. Страницы — keyset, не OFFSET",
        paragraphs: [
          "Следующая страница — `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT n`. Строки, пропущенные `OFFSET`, сервер всё равно вычисляет, поэтому большой `OFFSET` медленный. Ката Д2.3."
        ],
        links: [
          { t: "PostgreSQL 16: LIMIT and OFFSET", u: "https://www.postgresql.org/docs/16/queries-limit.html" },
          { t: "Use The Index, Luke: no offset", u: "https://use-the-index-luke.com/no-offset" }
        ]
      },
      {
        id: "outbox",
        title: "10. Событие — через outbox",
        paragraphs: [
          "Событие пишется в таблицу outbox в той же транзакции, что и изменение; relay публикует его и может опубликовать дважды, поэтому потребитель идемпотентный. Очередь в таблице разбирают через `FOR UPDATE SKIP LOCKED`. Каты Д5.1–Д5.5."
        ],
        links: [
          { t: "microservices.io: Transactional outbox", u: "https://microservices.io/patterns/data/transactional-outbox.html" },
          { t: "PostgreSQL 16: SELECT, the locking clause", u: "https://www.postgresql.org/docs/16/sql-select.html#SQL-FOR-UPDATE-SHARE" }
        ],
        check: "Суббота недели 9: закрой справку и назови все десять — правило, зачем оно, какая ката его тренирует. Потом сверься и допиши то, что забыл."
      }
    ]
  },
  "data-pg": {
    title: "Каты на PostgreSQL: Д2.3, Д5.2, Д5.3",
    intro: [
      "Три каты трека «Данные в Go», которым нужна настоящая база: keyset-курсор, пачка outbox с двумя relay и аренда вместо открытой транзакции. Проверки на сервере у них нет — заготовка, тест и `compose.yaml` ниже, запуск у себя.",
      "Тесты — под тегом `pgdb`: без базы и без тега они не запускаются, с тегом и без `DATABASE_URL` падают с подсказкой — незапущенная ката не выглядит решённой."
    ],
    sections: [
      {
        id: "run",
        title: "Как запустить",
        paragraphs: [
          "Один раз в go-prep добавь драйвер, потом для каждой каты: поднять PostgreSQL из её `compose.yaml`, запустить тест с `DATABASE_URL`, убрать базу. Порт 55432 не мешает локальному PostgreSQL.",
          "Тесты этих кат собираются только с тегом `pgdb`: обычный `go test ./...` и CI go-prep их не видят и не краснеют без базы. С тегом и без `DATABASE_URL` тест падает с подсказкой — пропуск выглядел бы зелёным."
        ],
        code: { label: "Команды из корня go-prep", text: "go get github.com/jackc/pgx/v5@v5.8.0\ndocker compose -f week8/keyset/compose.yaml up -d --wait\nDATABASE_URL='postgres://prep:prep@localhost:55432/prep?sslmode=disable' go test -tags pgdb -race -count=1 ./week8/keyset/\ndocker compose -f week8/keyset/compose.yaml down -v" }
      },
      {
        id: "keyset",
        title: "Д2.3. Keyset-курсор вместо OFFSET — неделя 8",
        paragraphs: [
          "Keyset-курсор по истории переводов — без OFFSET, страница не повторяет и не теряет строк. Положи файлы в `week8/keyset` своего go-prep, подними базу и запусти тест: он падает на заготовке.",
          "Вариация: сортировка по возрастанию; после пункта об индексах — `EXPLAIN` запроса страницы без узла `Sort` на индексе `(account_id, created_at DESC, id DESC)`"
        ],
        files: [
          { name: "keyset.go", code: "// Package keyset: a practice task. Replace each TODO with your solution.\npackage keyset\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"time\"\n\n\t\"github.com/jackc/pgx/v5/pgxpool\"\n)\n\n// Transfer is one row of the account's history.\n//\n//\ttransfers(id uuid, account_id text, amount bigint, created_at timestamptz),\n//\tindex (account_id, created_at DESC, id DESC)\ntype Transfer struct {\n\tID        string\n\tAccountID string\n\tAmount    int64\n\tCreatedAt time.Time\n}\n\n// ErrBadCursor means the cursor was not made by Page.\nvar ErrBadCursor = errors.New(\"bad cursor\")\n\n// Page returns up to limit transfers of the account, newest first: by created_at, then by id,\n// both descending. An empty cursor starts at the newest; next is the cursor of the following\n// page, empty when there are no more rows. The cursor is opaque to the caller; a cursor Page\n// did not make returns an error that wraps ErrBadCursor. A row inserted between two pages\n// must not make the second page repeat or skip a row — no OFFSET.\nfunc Page(ctx context.Context, pool *pgxpool.Pool, accountID, cursor string, limit int) ([]Transfer, string, error) {\n\t// TODO\n\tpanic(\"not implemented\")\n}" },
          { name: "keyset_test.go", code: "//go:build pgdb\n\npackage keyset\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"fmt\"\n\t\"os\"\n\t\"slices\"\n\t\"testing\"\n\t\"time\"\n\n\t\"github.com/jackc/pgx/v5\"\n\t\"github.com/jackc/pgx/v5/pgxpool\"\n)\n\n// testPool gives the test its own schema in the database from DATABASE_URL; the schema is dropped\n// at the end. The tests build only with -tags pgdb, so go-prep's CI without a database skips the package;\n// with the tag and without DATABASE_URL the test fails with a hint: see compose.yaml.\nfunc testPool(t *testing.T) *pgxpool.Pool {\n\tt.Helper()\n\turl := os.Getenv(\"DATABASE_URL\")\n\tif url == \"\" {\n\t\tt.Fatal(\"DATABASE_URL is not set, the test needs PostgreSQL: docker compose -f <this kata>/compose.yaml up -d --wait, \" +\n\t\t\t\"then DATABASE_URL='postgres://prep:prep@localhost:55432/prep?sslmode=disable' go test -tags pgdb -race ./<this kata>/\")\n\t}\n\tctx := context.Background()\n\tadmin, err := pgx.Connect(ctx, url)\n\tif err != nil {\n\t\tt.Fatalf(\"connect: %v\", err)\n\t}\n\tschema := fmt.Sprintf(\"kata_%d\", time.Now().UnixNano())\n\tif _, err := admin.Exec(ctx, \"CREATE SCHEMA \"+schema); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tcfg, err := pgxpool.ParseConfig(url)\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tcfg.ConnConfig.RuntimeParams[\"search_path\"] = schema\n\tpool, err := pgxpool.NewWithConfig(ctx, cfg)\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tt.Cleanup(func() {\n\t\tpool.Close()\n\t\tadmin.Exec(ctx, \"DROP SCHEMA \"+schema+\" CASCADE\")\n\t\tadmin.Close(ctx)\n\t})\n\tif _, err := pool.Exec(ctx, `CREATE TABLE transfers (\n\t\tid uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n\t\taccount_id text NOT NULL,\n\t\tamount bigint NOT NULL,\n\t\tcreated_at timestamptz NOT NULL\n\t);\n\tCREATE INDEX transfers_account_time ON transfers (account_id, created_at DESC, id DESC)`); err != nil {\n\t\tt.Fatal(err)\n\t}\n\treturn pool\n}\n\nvar base = time.Date(2026, 12, 1, 10, 0, 0, 0, time.UTC)\n\n// insert adds n transfers of the account: the i-th at base + step·i; amount is i.\nfunc insert(t *testing.T, pool *pgxpool.Pool, account string, n int, step time.Duration) {\n\tt.Helper()\n\tfor i := range n {\n\t\tif _, err := pool.Exec(context.Background(), `INSERT INTO transfers (account_id, amount, created_at) VALUES ($1, $2, $3)`,\n\t\t\taccount, i, base.Add(step*time.Duration(i))); err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\t}\n}\n\n// all reads every page and returns the ids in order and the page sizes.\nfunc all(t *testing.T, pool *pgxpool.Pool, account string, limit int) ([]string, []int) {\n\tt.Helper()\n\tvar ids []string\n\tvar sizes []int\n\tcursor := \"\"\n\tfor range 100 {\n\t\titems, next, err := Page(context.Background(), pool, account, cursor, limit)\n\t\tif err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\t\tsizes = append(sizes, len(items))\n\t\tfor _, it := range items {\n\t\t\tids = append(ids, it.ID)\n\t\t}\n\t\tif next == \"\" {\n\t\t\treturn ids, sizes\n\t\t}\n\t\tcursor = next\n\t}\n\tt.Fatal(\"more than 100 pages: the cursor does not move\")\n\treturn nil, nil\n}\n\n// want returns the account's ids in the expected order, read straight from the table.\nfunc want(t *testing.T, pool *pgxpool.Pool, account string) []string {\n\tt.Helper()\n\trows, _ := pool.Query(context.Background(), `SELECT id::text FROM transfers WHERE account_id = $1 ORDER BY created_at DESC, id DESC`, account)\n\tids, err := pgx.CollectRows(rows, pgx.RowTo[string])\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\treturn ids\n}\n\nfunc TestPages(t *testing.T) {\n\tpool := testPool(t)\n\tinsert(t, pool, \"A\", 25, time.Minute)\n\tinsert(t, pool, \"B\", 7, time.Minute)\n\tids, sizes := all(t, pool, \"A\", 10)\n\tif fmt.Sprint(sizes) != \"[10 10 5]\" || !slices.Equal(ids, want(t, pool, \"A\")) {\n\t\tt.Fatalf(\"25 rows by 10: pages %v; want [10 10 5], every row of A once, newest first\", sizes)\n\t}\n}\n\nfunc TestExactMultipleHasNoEmptyPage(t *testing.T) {\n\tpool := testPool(t)\n\tinsert(t, pool, \"A\", 20, time.Minute)\n\t_, sizes := all(t, pool, \"A\", 10)\n\tif fmt.Sprint(sizes) != \"[10 10]\" {\n\t\tt.Fatalf(\"20 rows by 10: pages %v; want [10 10] — the second page already says there is no next\", sizes)\n\t}\n}\n\nfunc TestInsertBetweenPages(t *testing.T) {\n\tpool := testPool(t)\n\tinsert(t, pool, \"A\", 25, time.Minute)\n\torder := want(t, pool, \"A\")\n\tfirst, next, err := Page(context.Background(), pool, \"A\", \"\", 10)\n\tif err != nil || len(first) != 10 {\n\t\tt.Fatalf(\"first page: %d rows, %v\", len(first), err)\n\t}\n\t// A new transfer arrives while the user reads the first page.\n\tif _, err := pool.Exec(context.Background(), `INSERT INTO transfers (account_id, amount, created_at) VALUES ('A', 999, $1)`, base.Add(time.Hour)); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tsecond, _, err := Page(context.Background(), pool, \"A\", next, 10)\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tvar got []string\n\tfor _, it := range second {\n\t\tgot = append(got, it.ID)\n\t}\n\tif !slices.Equal(got, order[10:20]) {\n\t\tt.Fatalf(\"after an insert the second page must go on exactly after the first: no repeat and no skip\")\n\t}\n}\n\nfunc TestSameTimeGoesOnByID(t *testing.T) {\n\tpool := testPool(t)\n\tinsert(t, pool, \"A\", 12, 0) // twelve transfers in the same microsecond\n\tids, sizes := all(t, pool, \"A\", 5)\n\tif fmt.Sprint(sizes) != \"[5 5 2]\" || !slices.Equal(ids, want(t, pool, \"A\")) {\n\t\tt.Fatalf(\"12 rows with one created_at by 5: pages %v; want [5 5 2] and nothing lost — ties go on by id\", sizes)\n\t}\n}\n\nfunc TestBadCursor(t *testing.T) {\n\tpool := testPool(t)\n\tinsert(t, pool, \"A\", 3, time.Minute)\n\tfor _, c := range []string{\"not-a-cursor\", \"MTIzfGFiYw\"} { // garbage; base64 of \"123|abc\"\n\t\tif _, _, err := Page(context.Background(), pool, \"A\", c, 10); !errors.Is(err, ErrBadCursor) {\n\t\t\tt.Fatalf(\"cursor %q: %v, want an error that wraps ErrBadCursor\", c, err)\n\t\t}\n\t}\n}" },
          { name: "compose.yaml", code: "# PostgreSQL for this kata, on port 55432 so that it does not clash with a local one. From go-prep:\n#   docker compose -f weekN/<kata>/compose.yaml up -d --wait\n#   DATABASE_URL='postgres://prep:prep@localhost:55432/prep?sslmode=disable' go test -tags pgdb -race -count=1 ./weekN/<kata>/\n#   docker compose -f weekN/<kata>/compose.yaml down -v\nservices:\n  postgres:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_USER: prep\n      POSTGRES_PASSWORD: prep\n      POSTGRES_DB: prep\n    ports:\n      - \"55432:5432\"\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U prep -d prep\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30" }
        ],
        links: [
          { t: "Эталон keyset.go — после своей попытки (GitHub)", u: "https://github.com/aleksbeloushkin-srb/golang-interview-prep/blob/main/docs/verification/fixtures/data-pg/keyset/keyset.go" }
        ]
      },
      {
        id: "outboxbatch",
        title: "Д5.2. Пачка и два relay: FOR UPDATE SKIP LOCKED — неделя 9",
        paragraphs: [
          "Пачка outbox и два relay — SELECT … FOR UPDATE SKIP LOCKED, каждое событие один раз. Положи файлы в `week9/outboxbatch` своего go-prep, подними базу и запусти тест: он падает на заготовке.",
          "Вариация: два relay берут соседние пачки: почему события одного счёта могут уйти не по порядку и чем это лечат — ключ сообщения, один relay на ключ или порядок у потребителя"
        ],
        files: [
          { name: "outboxbatch.go", code: "// Package outboxbatch: a practice task. Replace the TODO with your solution.\npackage outboxbatch\n\nimport (\n\t\"context\"\n\n\t\"github.com/jackc/pgx/v5/pgxpool\"\n)\n\n// Publisher sends one event to the broker.\ntype Publisher interface {\n\tPublish(ctx context.Context, id int64, payload string) error\n}\n\n// RelayBatch publishes up to limit of the oldest unpublished events, in id order, and marks\n// them published, all in one transaction; it returns how many it sent, 0 when there is nothing.\n//\n//\toutbox(id bigserial PRIMARY KEY, payload text, published_at timestamptz)\n//\n// Two relays run at once: each event must go out once, and a relay must not wait for the other\n// one's batch — take the batch with SELECT … FOR UPDATE SKIP LOCKED. If the broker fails, return\n// the error: nothing of the batch is marked, and the events go out again later.\nfunc RelayBatch(ctx context.Context, pool *pgxpool.Pool, pub Publisher, limit int) (int, error) {\n\t// TODO\n\tpanic(\"not implemented\")\n}" },
          { name: "outboxbatch_test.go", code: "//go:build pgdb\n\npackage outboxbatch\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"fmt\"\n\t\"os\"\n\t\"sort\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n\n\t\"github.com/jackc/pgx/v5\"\n\t\"github.com/jackc/pgx/v5/pgxpool\"\n)\n\n// testPool gives the test its own schema in the database from DATABASE_URL; the schema is dropped\n// at the end. The tests build only with -tags pgdb, so go-prep's CI without a database skips the package;\n// with the tag and without DATABASE_URL the test fails with a hint: see compose.yaml.\nfunc testPool(t *testing.T) *pgxpool.Pool {\n\tt.Helper()\n\turl := os.Getenv(\"DATABASE_URL\")\n\tif url == \"\" {\n\t\tt.Fatal(\"DATABASE_URL is not set, the test needs PostgreSQL: docker compose -f <this kata>/compose.yaml up -d --wait, \" +\n\t\t\t\"then DATABASE_URL='postgres://prep:prep@localhost:55432/prep?sslmode=disable' go test -tags pgdb -race ./<this kata>/\")\n\t}\n\tctx := context.Background()\n\tadmin, err := pgx.Connect(ctx, url)\n\tif err != nil {\n\t\tt.Fatalf(\"connect: %v\", err)\n\t}\n\tschema := fmt.Sprintf(\"kata_%d\", time.Now().UnixNano())\n\tif _, err := admin.Exec(ctx, \"CREATE SCHEMA \"+schema); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tcfg, err := pgxpool.ParseConfig(url)\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tcfg.ConnConfig.RuntimeParams[\"search_path\"] = schema\n\tpool, err := pgxpool.NewWithConfig(ctx, cfg)\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tt.Cleanup(func() {\n\t\tpool.Close()\n\t\tadmin.Exec(ctx, \"DROP SCHEMA \"+schema+\" CASCADE\")\n\t\tadmin.Close(ctx)\n\t})\n\tif _, err := pool.Exec(ctx, `CREATE TABLE outbox (\n\t\tid bigserial PRIMARY KEY,\n\t\tpayload text NOT NULL,\n\t\tpublished_at timestamptz\n\t)`); err != nil {\n\t\tt.Fatal(err)\n\t}\n\treturn pool\n}\n\nfunc fill(t *testing.T, pool *pgxpool.Pool, n int) {\n\tt.Helper()\n\tif _, err := pool.Exec(context.Background(), `INSERT INTO outbox (payload) SELECT 'event ' || g FROM generate_series(1, $1) g`, n); err != nil {\n\t\tt.Fatal(err)\n\t}\n}\n\n// broker records what it got; a slow Publish widens the window in which two relays meet.\ntype broker struct {\n\tmu   sync.Mutex\n\tgot  []int64\n\tslow time.Duration\n\tfail map[int64]bool\n}\n\nfunc (b *broker) Publish(_ context.Context, id int64, _ string) error {\n\ttime.Sleep(b.slow)\n\tb.mu.Lock()\n\tdefer b.mu.Unlock()\n\tif b.fail[id] {\n\t\tdelete(b.fail, id) // fails once\n\t\treturn errors.New(\"broker unavailable\")\n\t}\n\tb.got = append(b.got, id)\n\treturn nil\n}\n\n// drain runs RelayBatch until the outbox is empty.\nfunc drain(ctx context.Context, pool *pgxpool.Pool, pub Publisher, limit int) error {\n\tfor {\n\t\tn, err := RelayBatch(ctx, pool, pub, limit)\n\t\tif err != nil || n == 0 {\n\t\t\treturn err\n\t\t}\n\t}\n}\n\nfunc TestTwoRelaysSendEachEventOnce(t *testing.T) {\n\tpool := testPool(t)\n\tfill(t, pool, 100)\n\tb := &broker{slow: time.Millisecond}\n\tctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)\n\tdefer cancel()\n\tvar wg sync.WaitGroup\n\terrs := make([]error, 2)\n\tfor i := range 2 {\n\t\twg.Go(func() { errs[i] = drain(ctx, pool, b, 10) })\n\t}\n\twg.Wait()\n\tif err := errors.Join(errs...); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tsort.Slice(b.got, func(i, j int) bool { return b.got[i] < b.got[j] })\n\tfor i, id := range b.got {\n\t\tif id != int64(i+1) {\n\t\t\tt.Fatalf(\"the broker got %d events, want ids 1…100 once each; first wrong at position %d: %d\", len(b.got), i, id)\n\t\t}\n\t}\n\tif len(b.got) != 100 {\n\t\tt.Fatalf(\"the broker got %d events, want 100\", len(b.got))\n\t}\n}\n\n// meeting holds each relay's first Publish, up to 3 s, until the other relay publishes too:\n// both are inside a batch at once only if the second one did not wait for the first one's locks.\ntype meeting struct {\n\tmu   sync.Mutex\n\tn    int\n\tboth chan struct{}\n}\n\nfunc (m *meeting) arrive() {\n\tm.mu.Lock()\n\tm.n++\n\tif m.n == 2 {\n\t\tclose(m.both)\n\t}\n\tm.mu.Unlock()\n\tselect {\n\tcase <-m.both:\n\tcase <-time.After(3 * time.Second):\n\t}\n}\n\ntype relay struct {\n\tm     *meeting\n\tfirst sync.Once\n\tb     *broker\n}\n\nfunc (r *relay) Publish(ctx context.Context, id int64, payload string) error {\n\tr.first.Do(r.m.arrive)\n\treturn r.b.Publish(ctx, id, payload)\n}\n\nfunc TestRelaysDoNotWaitForEachOther(t *testing.T) {\n\tpool := testPool(t)\n\tfill(t, pool, 20)\n\tb := &broker{}\n\tm := &meeting{both: make(chan struct{})}\n\tctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)\n\tdefer cancel()\n\tstart := time.Now()\n\tvar wg sync.WaitGroup\n\tfor range 2 {\n\t\tr := &relay{m: m, b: b}\n\t\twg.Go(func() {\n\t\t\tif _, err := RelayBatch(ctx, pool, r, 10); err != nil {\n\t\t\t\tt.Error(err)\n\t\t\t}\n\t\t})\n\t}\n\twg.Wait()\n\tif took := time.Since(start); took > 2*time.Second {\n\t\tt.Fatalf(\"two batches of 10 took %v: the second relay waited for the first one's locked rows\", took)\n\t}\n\tif len(b.got) != 20 {\n\t\tt.Fatalf(\"the broker got %d events, want 20 from two batches\", len(b.got))\n\t}\n}\n\nfunc TestBrokerFailureMarksNothing(t *testing.T) {\n\tpool := testPool(t)\n\tfill(t, pool, 5)\n\tb := &broker{fail: map[int64]bool{3: true}}\n\tctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)\n\tdefer cancel()\n\tif _, err := RelayBatch(ctx, pool, b, 10); err == nil {\n\t\tt.Fatal(\"the broker failed on event 3: want an error\")\n\t}\n\tvar marked int\n\tpool.QueryRow(ctx, `SELECT count(*) FROM outbox WHERE published_at IS NOT NULL`).Scan(&marked)\n\tif marked != 0 {\n\t\tt.Fatalf(\"%d events marked after a failed batch, want 0: the batch is one transaction\", marked)\n\t}\n\t// The next run sends everything: 1 and 2 again — at-least-once.\n\tif err := drain(ctx, pool, b, 10); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tif fmt.Sprint(b.got) != \"[1 2 1 2 3 4 5]\" {\n\t\tt.Fatalf(\"published %v, want [1 2 1 2 3 4 5]: the first batch stopped at 3, the second sent all in id order\", b.got)\n\t}\n}" },
          { name: "compose.yaml", code: "# PostgreSQL for this kata, on port 55432 so that it does not clash with a local one. From go-prep:\n#   docker compose -f weekN/<kata>/compose.yaml up -d --wait\n#   DATABASE_URL='postgres://prep:prep@localhost:55432/prep?sslmode=disable' go test -tags pgdb -race -count=1 ./weekN/<kata>/\n#   docker compose -f weekN/<kata>/compose.yaml down -v\nservices:\n  postgres:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_USER: prep\n      POSTGRES_PASSWORD: prep\n      POSTGRES_DB: prep\n    ports:\n      - \"55432:5432\"\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U prep -d prep\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30" }
        ],
        links: [
          { t: "Эталон outboxbatch.go — после своей попытки (GitHub)", u: "https://github.com/aleksbeloushkin-srb/golang-interview-prep/blob/main/docs/verification/fixtures/data-pg/outboxbatch/outboxbatch.go" }
        ]
      },
      {
        id: "lease",
        title: "Д5.3. Аренда вместо открытой транзакции — неделя 9",
        paragraphs: [
          "Аренда вместо открытой транзакции — claimed_until, публикация вне транзакции, Release. Положи файлы в `week9/lease` своего go-prep, подними базу и запусти тест: он падает на заготовке.",
          "Вариация: fencing: `MarkPublished` помечает событие, только если аренда ещё своя (`claimed_until` совпадает с выданным); что без этого сломает relay, который уснул дольше аренды"
        ],
        files: [
          { name: "lease.go", code: "// Package lease: a practice task. Replace each TODO with your solution.\npackage lease\n\nimport (\n\t\"context\"\n\t\"time\"\n\n\t\"github.com/jackc/pgx/v5/pgxpool\"\n)\n\n// Event is one outbox row handed to a relay.\n//\n//\toutbox(id bigserial PRIMARY KEY, payload text, published_at timestamptz, claimed_until timestamptz)\ntype Event struct {\n\tID      int64\n\tPayload string\n}\n\n// Claim leases up to limit of the oldest unpublished events that nobody holds at now — never\n// leased, or the lease ran out — until now+lease, and returns them in id order. Do it with one\n// UPDATE … WHERE id IN (SELECT … FOR UPDATE SKIP LOCKED) RETURNING: the lease is committed at once,\n// and the relay publishes outside any transaction. Time comes from the caller (now), not from the\n// database's now().\nfunc Claim(ctx context.Context, pool *pgxpool.Pool, now time.Time, limit int, lease time.Duration) ([]Event, error) {\n\t// TODO\n\tpanic(\"not implemented\")\n}\n\n// MarkPublished records that the broker accepted the event at the caller's time at.\nfunc MarkPublished(ctx context.Context, pool *pgxpool.Pool, id int64, at time.Time) error {\n\t// TODO\n\tpanic(\"not implemented\")\n}\n\n// Release gives an unpublished event back at once, without waiting for its lease to run out.\nfunc Release(ctx context.Context, pool *pgxpool.Pool, id int64) error {\n\t// TODO\n\tpanic(\"not implemented\")\n}" },
          { name: "lease_test.go", code: "//go:build pgdb\n\npackage lease\n\nimport (\n\t\"context\"\n\t\"fmt\"\n\t\"os\"\n\t\"sort\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n\n\t\"github.com/jackc/pgx/v5\"\n\t\"github.com/jackc/pgx/v5/pgxpool\"\n)\n\n// testPool gives the test its own schema in the database from DATABASE_URL; the schema is dropped\n// at the end. The tests build only with -tags pgdb, so go-prep's CI without a database skips the package;\n// with the tag and without DATABASE_URL the test fails with a hint: see compose.yaml.\nfunc testPool(t *testing.T) *pgxpool.Pool {\n\tt.Helper()\n\turl := os.Getenv(\"DATABASE_URL\")\n\tif url == \"\" {\n\t\tt.Fatal(\"DATABASE_URL is not set, the test needs PostgreSQL: docker compose -f <this kata>/compose.yaml up -d --wait, \" +\n\t\t\t\"then DATABASE_URL='postgres://prep:prep@localhost:55432/prep?sslmode=disable' go test -tags pgdb -race ./<this kata>/\")\n\t}\n\tctx := context.Background()\n\tadmin, err := pgx.Connect(ctx, url)\n\tif err != nil {\n\t\tt.Fatalf(\"connect: %v\", err)\n\t}\n\tschema := fmt.Sprintf(\"kata_%d\", time.Now().UnixNano())\n\tif _, err := admin.Exec(ctx, \"CREATE SCHEMA \"+schema); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tcfg, err := pgxpool.ParseConfig(url)\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tcfg.ConnConfig.RuntimeParams[\"search_path\"] = schema\n\tpool, err := pgxpool.NewWithConfig(ctx, cfg)\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tt.Cleanup(func() {\n\t\tpool.Close()\n\t\tadmin.Exec(ctx, \"DROP SCHEMA \"+schema+\" CASCADE\")\n\t\tadmin.Close(ctx)\n\t})\n\tif _, err := pool.Exec(ctx, `CREATE TABLE outbox (\n\t\tid bigserial PRIMARY KEY,\n\t\tpayload text NOT NULL,\n\t\tpublished_at timestamptz,\n\t\tclaimed_until timestamptz\n\t)`); err != nil {\n\t\tt.Fatal(err)\n\t}\n\treturn pool\n}\n\nfunc fill(t *testing.T, pool *pgxpool.Pool, n int) {\n\tt.Helper()\n\tif _, err := pool.Exec(context.Background(), `INSERT INTO outbox (payload) SELECT 'event ' || g FROM generate_series(1, $1) g`, n); err != nil {\n\t\tt.Fatal(err)\n\t}\n}\n\n// The caller's clock is far from the database's: a lease computed with now() of the database\n// would look long expired.\nvar t0 = time.Date(2030, 1, 1, 12, 0, 0, 0, time.UTC)\n\n// idsOf returns a function that lists the IDs of a Claim result and fails the test on its error.\nfunc idsOf(t *testing.T) func([]Event, error) string {\n\treturn func(events []Event, err error) string {\n\t\tt.Helper()\n\t\tif err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\t\tout := make([]int64, len(events))\n\t\tfor i, e := range events {\n\t\t\tout[i] = e.ID\n\t\t}\n\t\treturn fmt.Sprint(out)\n\t}\n}\n\nfunc TestLeaseHidesEventsUntilItRunsOut(t *testing.T) {\n\tpool := testPool(t)\n\tids := idsOf(t)\n\tfill(t, pool, 5)\n\tctx := context.Background()\n\tif got := ids(Claim(ctx, pool, t0, 3, time.Minute)); got != \"[1 2 3]\" {\n\t\tt.Fatalf(\"first relay claimed %s, want [1 2 3]\", got)\n\t}\n\tif got := ids(Claim(ctx, pool, t0.Add(30*time.Second), 10, time.Minute)); got != \"[4 5]\" {\n\t\tt.Fatalf(\"second relay 30s later claimed %s, want [4 5]: 1–3 are leased for a minute\", got)\n\t}\n\tif got := ids(Claim(ctx, pool, t0.Add(61*time.Second), 10, time.Minute)); got != \"[1 2 3]\" {\n\t\tt.Fatalf(\"61s later claimed %s, want [1 2 3]: the first relay's lease ran out and nobody published them\", got)\n\t}\n}\n\nfunc TestPublishedEventsAreNotClaimedAgain(t *testing.T) {\n\tpool := testPool(t)\n\tids := idsOf(t)\n\tfill(t, pool, 5)\n\tctx := context.Background()\n\tids(Claim(ctx, pool, t0, 3, time.Minute))\n\tfor _, id := range []int64{1, 2} {\n\t\tif err := MarkPublished(ctx, pool, id, t0.Add(time.Second)); err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\t}\n\tif got := ids(Claim(ctx, pool, t0.Add(2*time.Minute), 10, time.Minute)); got != \"[3 4 5]\" {\n\t\tt.Fatalf(\"after 1 and 2 were published and the leases ran out, claimed %s, want [3 4 5]\", got)\n\t}\n}\n\nfunc TestReleaseGivesTheEventBackAtOnce(t *testing.T) {\n\tpool := testPool(t)\n\tids := idsOf(t)\n\tfill(t, pool, 3)\n\tctx := context.Background()\n\tids(Claim(ctx, pool, t0, 2, time.Minute))\n\tif err := Release(ctx, pool, 2); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tif got := ids(Claim(ctx, pool, t0, 10, time.Minute)); got != \"[2 3]\" {\n\t\tt.Fatalf(\"after Release(2) claimed %s, want [2 3] without waiting for the lease\", got)\n\t}\n}\n\nfunc TestTwoRelaysGetDisjointBatches(t *testing.T) {\n\tpool := testPool(t)\n\tfill(t, pool, 100)\n\tctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)\n\tdefer cancel()\n\tvar mu sync.Mutex\n\tvar got []int64\n\tvar wg sync.WaitGroup\n\tfor range 2 {\n\t\twg.Go(func() {\n\t\t\tfor {\n\t\t\t\tevents, err := Claim(ctx, pool, t0, 7, time.Minute)\n\t\t\t\tif err != nil {\n\t\t\t\t\tt.Error(err)\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tif len(events) == 0 {\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tmu.Lock()\n\t\t\t\tfor _, e := range events {\n\t\t\t\t\tgot = append(got, e.ID)\n\t\t\t\t}\n\t\t\t\tmu.Unlock()\n\t\t\t}\n\t\t})\n\t}\n\twg.Wait()\n\tsort.Slice(got, func(i, j int) bool { return got[i] < got[j] })\n\tfor i, id := range got {\n\t\tif id != int64(i+1) {\n\t\t\tt.Fatalf(\"two relays claimed %d events, want 1…100 once each; first wrong at position %d: %d\", len(got), i, id)\n\t\t}\n\t}\n\tif len(got) != 100 {\n\t\tt.Fatalf(\"two relays claimed %d events, want 100\", len(got))\n\t}\n}" },
          { name: "compose.yaml", code: "# PostgreSQL for this kata, on port 55432 so that it does not clash with a local one. From go-prep:\n#   docker compose -f weekN/<kata>/compose.yaml up -d --wait\n#   DATABASE_URL='postgres://prep:prep@localhost:55432/prep?sslmode=disable' go test -tags pgdb -race -count=1 ./weekN/<kata>/\n#   docker compose -f weekN/<kata>/compose.yaml down -v\nservices:\n  postgres:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_USER: prep\n      POSTGRES_PASSWORD: prep\n      POSTGRES_DB: prep\n    ports:\n      - \"55432:5432\"\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U prep -d prep\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30" }
        ],
        links: [
          { t: "Эталон lease.go — после своей попытки (GitHub)", u: "https://github.com/aleksbeloushkin-srb/golang-interview-prep/blob/main/docs/verification/fixtures/data-pg/lease/lease.go" }
        ]
      }
    ]
  },
  "primitives": {
    title: "Примитивы по шагам: канал, мьютекс и остальные",
    intro: [
      "Наглядные схемы: как горутины договариваются между собой. Каждая схема — один предмет и один пример из жизни, рядом код, который выполняется прямо сейчас. Строка 🔬 — что в этот момент делает рантайм.",
      "Как заниматься: пройди схему на RU, потом нажми «🎤 Расскажу сам» и объясни каждый шаг вслух по-английски, сверяясь с образцом. Дальше ответь на вопрос собеседования под схемой и поиграй с пультом 🎮.",
      "Порядок событий, вывод и числа сняты с живого Go 1.24.7 и 1.27.3; слой 🔬 — по исходникам 1.27.3."
    ],
    sections: [
      {
        id: "channel",
        title: "1. Канал",
        flows: ["chan-hand", "chan-buffer", "chan-close", "chan-lab"],
        paragraphs: [
          "Канал передаёт значение от одной горутины другой и заодно заставляет их подождать друг друга. Сколько ждать, решает буфер."
        ],
        kotlin: "В Kotlin это `Channel(RENDEZVOUS)` и `Channel(2)`, в Java — `SynchronousQueue` и `ArrayBlockingQueue`. Отличий два. Канал Go копирует само значение, а не ссылку. И чтение из закрытого канала не бросает исключение, а возвращает `ok == false`.",
        related: ["c13", "c14", "c16", "c17", "p-workerpool", "p-pipeline", "p-fanin"],
        links: [
          { t: "Спецификация Go: Channel types", u: "https://go.dev/ref/spec#Channel_types" },
          { t: "Исходники: runtime/chan.go (Go 1.27.3)", u: "https://github.com/golang/go/blob/go1.27.3/src/runtime/chan.go" }
        ]
      },
      {
        id: "mutex",
        title: "2. Мьютекс",
        flows: ["mutex-lost", "mutex-lock", "mutex-starve", "mutex-forgot", "mutex-lab"],
        paragraphs: [
          "Мьютекс пускает к общим данным по одному. Он ничего не передаёт, только решает, чья сейчас очередь."
        ],
        kotlin: "Это не `ReentrantLock`: повторный `Lock` в той же горутине — дедлок, и владельца у замка нет. Ближе всего `Mutex` из kotlinx.coroutines, он тоже не пускает своего дважды.",
        related: ["c21", "q8", "p-counter", "p-registry"],
        links: [
          { t: "Package sync: Mutex (Go 1.27.3)", u: "https://pkg.go.dev/sync@go1.27.3#Mutex" },
          { t: "Исходники: internal/sync/mutex.go (Go 1.27.3)", u: "https://github.com/golang/go/blob/go1.27.3/src/internal/sync/mutex.go" },
          { t: "Модель памяти Go: Locks", u: "https://go.dev/ref/mem#locks" }
        ]
      },
      {
        id: "select",
        title: "3. select",
        flows: ["select-both", "select-sleep", "select-default", "select-lab"],
        paragraphs: [
          "`select` ждёт сразу несколько каналов и берёт тот, что готов."
        ],
        kotlin: "В Kotlin для корутин есть свой `select`, но он отдаёт предпочтение первой готовой ветке, а случайный выбор там — `selectUnbiased`. В Go случайный выбор — единственный вариант.",
        related: ["c18", "c19", "q22"],
        links: [
          { t: "Спецификация Go: Select statements", u: "https://go.dev/ref/spec#Select_statements" },
          { t: "Исходники: runtime/select.go (Go 1.27.3)", u: "https://github.com/golang/go/blob/go1.27.3/src/runtime/select.go" }
        ]
      },
      {
        id: "waitgroup",
        title: "4. WaitGroup",
        flows: ["wg-wait", "wg-late"],
        paragraphs: [
          "`WaitGroup` ждёт, пока закончат все. Он не передаёт результатов, только считает."
        ],
        kotlin: "Ближе всего `CountDownLatch`, у которого счётчик можно увеличивать. А `coroutineScope` в Kotlin умеет больше: сам передаёт ошибку и отменяет остальных. В Go для этого берут `errgroup`.",
        related: ["c22", "q7"],
        links: [
          { t: "Package sync: WaitGroup (Go 1.27.3)", u: "https://pkg.go.dev/sync@go1.27.3#WaitGroup" },
          { t: "Исходники: sync/waitgroup.go (Go 1.27.3)", u: "https://github.com/golang/go/blob/go1.27.3/src/sync/waitgroup.go" }
        ]
      },
      {
        id: "rwmutex",
        title: "5. RWMutex",
        flows: ["rw-queue", "rw-recursive", "rw-lab"],
        paragraphs: [
          "`RWMutex` различает, кто пришёл смотреть, а кто менять."
        ],
        kotlin: "Здесь легко обжечься: `ReentrantReadWriteLock` разрешает читателю взять замок ещё раз, а `RWMutex` — нет.",
        related: ["c55", "p-safecache", "p-rwcache"],
        links: [
          { t: "Package sync: RWMutex (Go 1.27.3)", u: "https://pkg.go.dev/sync@go1.27.3#RWMutex" },
          { t: "Исходники: sync/rwmutex.go (Go 1.27.3)", u: "https://github.com/golang/go/blob/go1.27.3/src/sync/rwmutex.go" }
        ]
      },
      {
        id: "once",
        title: "6. Once",
        flows: ["once-do", "once-panic"],
        paragraphs: [
          "`Once` выполняет дело один раз, сколько бы горутин ни пришло."
        ],
        kotlin: "`by lazy` в Kotlin после исключения попробует ещё раз при следующем обращении, а `Once` — нет: упало — значит, сделано.",
        related: ["c22", "p-lazyload", "p-quotebook"],
        links: [
          { t: "Package sync: Once (Go 1.27.3)", u: "https://pkg.go.dev/sync@go1.27.3#Once" },
          { t: "Исходники: sync/once.go (Go 1.27.3)", u: "https://github.com/golang/go/blob/go1.27.3/src/sync/once.go" }
        ]
      },
      {
        id: "cond",
        title: "7. Cond",
        flows: ["cond-why", "cond-wait", "cond-for", "cond-lab"],
        paragraphs: [
          "`Cond` нужен, когда горутины ждут не значения и не конца работы, а перемены в общих данных: появился столик, в очереди есть место, пришёл новый снимок.",
          "На деле он встречается редко. Если событие случается один раз, хватает `close` канала; если надо передать значение — самого канала. `Cond` остаётся там, где условие меняется много раз и ждут его многие."
        ],
        kotlin: "Это `Condition` из `lock.newCondition()` или `wait` и `notify`. Правило цикла то же. Но в Java поток может проснуться и сам по себе, а в Go `Wait` возвращается только по звонку. И ожидания с таймаутом у него нет.",
        related: ["c56", "p-condqueue"],
        links: [
          { t: "Package sync: Cond (Go 1.27.3)", u: "https://pkg.go.dev/sync@go1.27.3#Cond" },
          { t: "Исходники: runtime/sema.go, notifyList (Go 1.27.3)", u: "https://github.com/golang/go/blob/go1.27.3/src/runtime/sema.go" }
        ]
      },
      {
        id: "atomic",
        title: "8. atomic",
        flows: ["atomic-add", "atomic-cas"],
        paragraphs: [
          "`atomic` меняет одно число без замка: одной инструкцией процессора."
        ],
        kotlin: "Это `AtomicLong` и `compareAndSet`. Атомарные операции Go всегда ведут себя как `volatile`; ослабленных режимов вроде `lazySet` в Go нет.",
        related: ["c20", "p-counter", "p-peak"],
        links: [
          { t: "Package sync/atomic (Go 1.27.3)", u: "https://pkg.go.dev/sync/atomic@go1.27.3" },
          { t: "Модель памяти Go: Atomic Values", u: "https://go.dev/ref/mem#atomic" }
        ]
      },
      {
        id: "memory",
        title: "9. Барьеры памяти",
        flows: ["mem-letter", "mem-both", "mem-lab"],
        paragraphs: [
          "Все примитивы выше решают две задачи сразу: кто идёт первым и что увидит следующий. Второе и держится на барьерах памяти. Обычно о них не думают, но на собеседовании сюда копают часто.",
          "Само правило называется happens-before: если одно событие произошло раньше другого в этом смысле, второе видит всё, что было записано до первого. Таблица ниже — это и есть список таких пар в Go. Барьер — то, чем процессор это правило выполняет."
        ],
        rowsTitle: "Кто обещает порядок: слева — кто записал, справа — кто увидит",
        rows: [
          { cmd: "ch <- v   →   v = <-ch", what: "Получатель видит всё, что отправитель записал до отправки." },
          { cmd: "close(ch)   →   v, ok := <-ch", what: "Чтение вернуло `ok == false` — видно всё, что было до закрытия." },
          { cmd: "mu.Unlock()   →   mu.Lock()", what: "Кто вошёл следующим, видит всё, что сделали под замком до него." },
          { cmd: "wg.Done()   →   wg.Wait()", what: "После `Wait` видно всё, что горутины записали до `Done`." },
          { cmd: "f()   →   once.Do(f)", what: "Функция закончилась — её результат видят все, кто вернулся из `Do`." },
          { cmd: "x.Store(v)   →   x.Load()", what: "Прочитал `v` — видишь всё, что было записано до `Store`. Так работает флажок из первой схемы." },
          { cmd: "go f()   →   f()", what: "Горутина видит всё, что было до `go`. А вот конец горутины не обещает ничего: её записи увидят только через канал, замок или `WaitGroup`." }
        ],
        qaTitle: "Если копнут глубже",
        qa: [
          { q: "What is a memory barrier?", ru: "Барьер не даёт переставлять через него чтения и записи. Обычные переставлять можно: запись ждёт в буфере ядра, чтение может выполниться раньше, порядок меняет и компилятор. Барьер нужен с обеих сторон, и у того, кто пишет, и у того, кто читает: тогда увидел флаг — увидишь всё, что записали до него.", en: "A memory barrier keeps reads and writes from moving across it. Ordinary ones may move: a write waits in the store buffer, a read may run early, and the compiler may change the order too. With a barrier on both sides, whoever sees the flag also sees everything written before it." },
          { q: "What does happens-before mean in Go?", ru: "Это отношение из модели памяти: если запись happens before чтения, чтение обязано её увидеть. Внутри одной горутины его даёт порядок в коде, а между горутинами — только синхронизация: канал, замок, `WaitGroup`, `Once`, `atomic`. Нет такой связи и хотя бы одна из сторон пишет — это гонка.", en: "It is the relation the memory model is built on: if a write happens before a read, the read is sure to see it. Inside one goroutine the order of the code gives it. Between goroutines only synchronization does: a channel, a lock, a WaitGroup, Once or an atomic. If there is no such link and at least one side writes, it is a data race." },
          { q: "Do you write memory barriers by hand in Go?", ru: "Нет, в языке их нет. Они уже внутри замков, каналов, `WaitGroup`, `Once` и `sync/atomic`. Если барьер захотелось поставить руками, значит, в программе гонка и нужна синхронизация.", en: "No, Go has no such operation. The barriers are already inside locks, channels, WaitGroup, Once and sync/atomic. If I feel I need a barrier, it means two goroutines share data without synchronization, and the fix is a lock, a channel or an atomic." },
          { q: "Are Go atomics acquire-release or sequentially consistent?", ru: "Последовательно согласованные: все атомарные операции программы выстраиваются в один общий порядок, как `volatile` в Java. Acquire/release слабее: он закрывает случай с письмом, но не случай с мостом.", en: "They are sequentially consistent, like volatile in Java: all atomic operations in the program behave as if they ran in one total order. Acquire-release would be weaker. It is enough to publish data behind a flag, but not enough when two cores write their own flags and then read each other's." },
          { q: "A racy program works on an Intel laptop but fails on an ARM server. Why?", ru: "x86 держит порядок записей и чтений, поэтому часть ошибок на нём не видна. ARM порядок не держит. Но виноват не процессор: переставить мог и компилятор, гонка была и раньше, и `go test -race` нашёл бы её на любой машине.", en: "x86 keeps the order of writes and of reads, so some races never show up there. ARM may reorder both, and the same code breaks. The processor is not to blame: the compiler could have changed the order too, the data race was always there, and go test with the race flag would have found it on either machine." },
          { q: "Is a race on a single int harmless if any value is fine?", ru: "Нет. Одно машинное слово прочитается целым, но про порядок остальных данных это ничего не говорит, а Go вправе просто остановить программу с гонкой. Со строкой, срезом или интерфейсом хуже: они занимают несколько слов, и можно получить указатель от одного значения и длину от другого.", en: "No. A single word is read whole, but that says nothing about the order of the other data around it, and Go is allowed to stop a program that has a race. With a string, a slice or an interface it is worse: they take several words, so a reader can get the pointer of one value and the length of another. In Go there are no harmless races." },
          { q: "How is a memory barrier different from the GC write barrier?", ru: "Общее только слово. Барьер памяти — про порядок записей между ядрами. Барьер записи сборщика мусора — это код, который компилятор вставляет при записи указателя, чтобы сборщик не потерял живой объект.", en: "They only share the word. A memory barrier is about the order in which cores see writes. The GC write barrier is a piece of code the compiler adds to pointer writes, so that the garbage collector does not lose a live object while it is marking." }
        ],
        kotlin: "`volatile` в Java и `@Volatile` в Kotlin — это `atomic.Bool` или `atomic.Int64` в Go. Самого слова `volatile` в языке нет, поэтому обычный флаг `done` на две горутины — гонка.",
        related: ["c2", "c20", "c28"],
        links: [
          { t: "Модель памяти Go", u: "https://go.dev/ref/mem" },
          { t: "Russ Cox: Hardware Memory Models", u: "https://research.swtch.com/hwmm" },
          { t: "Package sync/atomic (Go 1.27.3)", u: "https://pkg.go.dev/sync/atomic@go1.27.3" }
        ]
      },
      {
        id: "context",
        title: "10. context",
        flows: ["ctx-cancel", "ctx-lab"],
        paragraphs: [
          "`context` сообщает всем, кто работает над запросом, что пора остановиться."
        ],
        kotlin: "Ближайший родственник — `Job` в `CoroutineContext`: отмена так же идёт к детям, а `withTimeout` вкладывается. Но в Go контекст передают явно, первым аргументом, и в `Done()` приходится смотреть самому.",
        related: ["c22", "c72", "p-timeout", "p-querytimeout", "p-detached"],
        links: [
          { t: "Package context (Go 1.27.3)", u: "https://pkg.go.dev/context@go1.27.3" },
          { t: "Исходники: context/context.go (Go 1.27.3)", u: "https://github.com/golang/go/blob/go1.27.3/src/context/context.go" }
        ]
      },
      {
        id: "semaphore",
        title: "11. Семафор",
        flows: ["sem-park"],
        paragraphs: [
          "Семафор пускает не одного, как мьютекс, а не больше N сразу."
        ],
        kotlin: "Это `Semaphore(2)` и `withPermit` из kotlinx.coroutines. В Go вместо отдельного класса обычно берут канал.",
        related: ["c74", "p-parallelfetch"],
        links: [
          { t: "Package golang.org/x/sync/semaphore", u: "https://pkg.go.dev/golang.org/x/sync/semaphore" }
        ]
      },
      {
        id: "pool",
        title: "12. sync.Pool",
        flows: ["pool-why", "pool-shelf", "pool-gc", "pool-lab"],
        paragraphs: [
          "`sync.Pool` даёт использовать временные объекты повторно и разгружает сборщик мусора. Берутся за него после замера: если сборщик мусора не занимает заметного времени, пул только усложнит код."
        ],
        kotlin: "В стандартной библиотеке Java такого нет; ближе всего `Recycler` из Netty. С пулом соединений вроде HikariCP общее только слово.",
        related: ["c24", "c74", "p-poolbuf"],
        links: [
          { t: "Package sync: Pool (Go 1.27.3)", u: "https://pkg.go.dev/sync@go1.27.3#Pool" },
          { t: "Исходники: sync/pool.go (Go 1.27.3)", u: "https://github.com/golang/go/blob/go1.27.3/src/sync/pool.go" }
        ]
      }
    ]
  },
  "iterators": {
    title: "Итераторы: range по функции, iter.Seq, slices и maps",
    intro: [
      "Тема недели 4 сразу после generics. С Go 1.23 `for range` обходит функцию, и свои коллекции и потоки отдают значения через `iter.Seq`. На собеседовании спрашивают три вещи: как цикл останавливает итератор, что будет, если итератор этого не заметит, и когда нужен `iter.Pull`.",
      "У каждой схемы три режима подписи: RU, EN и «🎤 Расскажу сам» — смотришь на картинку и объясняешь шаг вслух по-английски; под схемой вопрос собеседования и ответ. Код справки проверен на Go 1.24.7 и 1.27.3 (раздел 7 — только 1.27.3): каждый вывод ниже — Example-тест. Задачи — W4-5 в субботу и W4-6 по желанию; дальше итератор нужен в кате Д2.4 недели 7."
    ],
    sections: [
      {
        id: "seq",
        title: "1. Итератор — функция с yield",
        flows: ["order"],
        paragraphs: [
          "`iter.Seq[V]` — это `func(yield func(V) bool)`, `iter.Seq2[K, V]` — `func(yield func(K, V) bool)`. `for range` вызывает такую функцию и передаёт ей `yield`, собранный из тела цикла: каждый вызов `yield(v)` — одно выполнение тела со значением `v`.",
          "Когда тело делает `break` или `return`, `yield` возвращает `false`. `break` не прерывает итератор — итератор должен заметить `false` и вернуться сам; вызывать `yield` после этого нельзя.",
          "Форм три: `func(yield func() bool)` — цикл `for range f` без переменных, `func(yield func(V) bool)` и `func(yield func(K, V) bool)`. `Seq` читается «seek» — первый слог sequence. По соглашению пакета `iter` метод, который отдаёт все элементы коллекции, называют `All`, обход с конца — `Backward`.",
          "Нужен `go 1.23` или новее в go.mod. С `go 1.22` компилятор ответит: `cannot range over slices.Values([]int{…}) (value of func type iter.Seq[int]): requires go1.23 or later (-lang was set to go1.22; check go.mod)`."
        ],
        files: [
          { name: "seq.go", code: "// Package guideiter holds the code of the guide \"Iterators\"; example_test.go checks every output.\npackage guideiter\n\nimport \"iter\"\n\n// Countdown yields n, n-1, …, 1 and stops as soon as the loop leaves early.\nfunc Countdown(n int) iter.Seq[int] {\n\treturn func(yield func(int) bool) {\n\t\tfor i := n; i > 0; i-- {\n\t\t\tif !yield(i) {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}\n}\n\n// Enumerate pairs every value of seq with its position, starting at 0.\nfunc Enumerate[V any](seq iter.Seq[V]) iter.Seq2[int, V] {\n\treturn func(yield func(int, V) bool) {\n\t\ti := 0\n\t\tfor v := range seq {\n\t\t\tif !yield(i, v) {\n\t\t\t\treturn\n\t\t\t}\n\t\t\ti++\n\t\t}\n\t}\n}\n" }
        ],
        code: { label: "ExampleCountdown: break и Seq2", text: "func ExampleCountdown() {\n\tvar got []int\n\tfor v := range Countdown(5) {\n\t\tif v == 2 {\n\t\t\tbreak\n\t\t}\n\t\tgot = append(got, v)\n\t}\n\tfmt.Println(got)\n\tfor i, v := range Enumerate(Countdown(2)) {\n\t\tfmt.Println(i, v)\n\t}\n\t// Output:\n\t// [5 4 3]\n\t// 0 2\n\t// 1 1\n}" },
        links: [
          { t: "Спецификация Go: For statements with range clause", u: "https://go.dev/ref/spec#For_range" },
          { t: "Go blog: Range Over Function Types", u: "https://go.dev/blog/range-functions" },
          { t: "Package iter (Go 1.27.3)", u: "https://pkg.go.dev/iter@go1.27.3" }
        ]
      },
      {
        id: "stop",
        title: "2. break, return, defer и паника",
        flows: ["defer", "broken"],
        paragraphs: [
          "`yield` вернул `false` — итератор делает `return`, и срабатывают его `defer`. Код итератора между `yield` и `return` выполняется: в `ExampleFind` это строка «iterator: yield returned false».",
          "`defer` в теле цикла срабатывает при выходе из функции, где стоит цикл, — как в обычном цикле, а не в конце итерации. При `return` из тела порядок такой: итератор видит `false` и выполняет свои `defer`, затем `defer` тела в обратном порядке, затем `defer` функции. Функция возвращает значение из `return` в теле.",
          "Итератор не проверил результат `yield` и вызвал его снова после `break` — паника рантайма `runtime error: range function continued iteration after function for loop body returned false` (`ExampleBroken`). Ещё три паники того же семейства: итератор сохранил `yield` и вызвал его после выхода из цикла — `runtime error: range function continued iteration after whole loop exit`; поймал панику тела через `recover` и не паникует дальше — `runtime error: range function recovered a loop body panic and did not resume panicking`; поймал панику тела и снова вызвал `yield` — `runtime error: range function continued iteration after loop body panic`.",
          "`go vet` непроверенный `yield` не ловит: в его наборе анализаторов в Go 1.27.3 такого нет. В редакторе его подсвечивает анализатор `yield` в gopls, а в CI ловит только тест с ранним `break` — поэтому он нужен в каждом тесте итератора.",
          "`continue` с меткой работает и из `range` по функции: `continue outer` переходит к следующей итерации внешнего цикла."
        ],
        files: [
          { name: "stop.go", code: "package guideiter\n\nimport (\n\t\"fmt\"\n\t\"iter\"\n)\n\n// Logged yields ids and prints what happens when the loop stops.\nfunc Logged(ids []string) iter.Seq[string] {\n\treturn func(yield func(string) bool) {\n\t\tdefer fmt.Println(\"iterator: defer\")\n\t\tfor _, id := range ids {\n\t\t\tif !yield(id) {\n\t\t\t\tfmt.Println(\"iterator: yield returned false\")\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}\n}\n\n// Find reports whether want is in seq; its loop body has a defer and returns early.\nfunc Find(seq iter.Seq[string], want string) bool {\n\tdefer fmt.Println(\"Find: defer\")\n\tfor id := range seq {\n\t\tdefer fmt.Println(\"body: defer\", id)\n\t\tif id == want {\n\t\t\treturn true\n\t\t}\n\t}\n\treturn false\n}\n\n// Broken ignores the result of yield: a break in the consumer makes the runtime panic.\nfunc Broken(yield func(int) bool) {\n\tfor i := range 3 {\n\t\tyield(i)\n\t}\n}\n" }
        ],
        code: { label: "ExampleFind и ExampleBroken", text: "func ExampleFind() {\n\tfmt.Println(Find(Logged([]string{\"a\", \"b\", \"c\"}), \"b\"))\n\t// Output:\n\t// iterator: yield returned false\n\t// iterator: defer\n\t// body: defer b\n\t// body: defer a\n\t// Find: defer\n\t// true\n}\n\nfunc ExampleBroken() {\n\tdefer func() { fmt.Println(recover()) }()\n\tfor range Broken {\n\t\tbreak\n\t}\n\t// Output:\n\t// runtime error: range function continued iteration after function for loop body returned false\n}" },
        check: "Не глядя: все шесть строк вывода ExampleFind по порядку и почему body: defer b идёт раньше body: defer a."
      },
      {
        id: "std",
        title: "3. Готовые итераторы: slices, maps, strings",
        flows: ["backward", "keys"],
        paragraphs: [
          "Адаптеры `slices` и `maps` появились в Go 1.23, строковые `strings` и `bytes` — в Go 1.24. Порядок `maps.Keys`, `maps.Values` и `maps.All` не задан и может меняться от вызова к вызову, поэтому для вывода и тестов ключи собирают и сортируют: `slices.Sorted(maps.Keys(m))` — канон из документации `iter`. Так же это сделано в эталонах W8-1 и W8-3.",
          "`slices.Collect` пустой последовательности даёт `nil`, в JSON это `null` — как в кате Д1.3 «пустой список». `maps.Collect` пустой даёт пустую map, не `nil`.",
          "`Map` и `Filter` для `iter.Seq` в стандартной библиотеке нет ни в Go 1.23, ни в 1.27 — такие адаптеры пишут сами: это задача W4-5 в субботу."
        ],
        code: { label: "Example_standardIterators и Example_strings", text: "func Example_standardIterators() {\n\tbalances := map[string]int64{\"USD\": 300, \"EUR\": 1250, \"RSD\": 9000}\n\tfor _, cur := range slices.Sorted(maps.Keys(balances)) {\n\t\tfmt.Println(cur, balances[cur])\n\t}\n\tfmt.Println(slices.Collect(maps.Values(map[string]int{\"only\": 1})))\n\tfor i, v := range slices.Backward([]string{\"a\", \"b\", \"c\"}) {\n\t\tfmt.Println(i, v)\n\t}\n\tfor c := range slices.Chunk([]int{1, 2, 3, 4, 5}, 2) {\n\t\tfmt.Println(c, len(c), cap(c))\n\t}\n\tbyIndex := maps.Collect(Enumerate(slices.Values([]string{\"EUR\", \"USD\"})))\n\tfmt.Println(byIndex)\n\tfmt.Println(slices.Collect(slices.Values([]int{})) == nil)\n\t// Output:\n\t// EUR 1250\n\t// RSD 9000\n\t// USD 300\n\t// [1]\n\t// 2 c\n\t// 1 b\n\t// 0 a\n\t// [1 2] 2 2\n\t// [3 4] 2 2\n\t// [5] 1 1\n\t// map[0:EUR 1:USD]\n\t// true\n}\n\nfunc Example_strings() {\n\tfor line := range strings.Lines(\"EUR 12.50\\nUSD 3\\n\") {\n\t\tfmt.Printf(\"%q\\n\", line)\n\t}\n\tfor f := range strings.FieldsSeq(\"  EUR   12.50 \") {\n\t\tfmt.Printf(\"%q\\n\", f)\n\t}\n\tfor p := range strings.SplitSeq(\"a,,b\", \",\") {\n\t\tfmt.Printf(\"%q\\n\", p)\n\t}\n\t// Output:\n\t// \"EUR 12.50\\n\"\n\t// \"USD 3\\n\"\n\t// \"EUR\"\n\t// \"12.50\"\n\t// \"a\"\n\t// \"\"\n\t// \"b\"\n}" },
        rows: [
          { cmd: "slices.All(s)", what: "пары индекс, значение по порядку; Go 1.23" },
          { cmd: "slices.Values(s)", what: "только значения по порядку; Go 1.23" },
          { cmd: "slices.Backward(s)", what: "пары индекс, значение с конца; Go 1.23" },
          { cmd: "slices.Collect(seq)", what: "собрать в новый срез; пустая последовательность даёт nil; Go 1.23" },
          { cmd: "slices.Sorted(seq)", what: "собрать и отсортировать; свой порядок — SortedFunc, стабильный — SortedStableFunc; Go 1.23" },
          { cmd: "slices.Chunk(s, n)", what: "куски по n: окна в исходный массив с обрезанной ёмкостью, append в кусок исходный срез не портит; n меньше 1 — паника; Go 1.23" },
          { cmd: "maps.Keys(m), maps.Values(m), maps.All(m)", what: "ключи, значения или пары; порядок не задан; Go 1.23" },
          { cmd: "maps.Insert(m, seq)", what: "добавить пары в map, совпавший ключ перезаписать; Go 1.23" },
          { cmd: "maps.Collect(seq)", what: "собрать пары в новую map; пустая — пустая map, не nil; Go 1.23" },
          { cmd: "strings.Lines(s)", what: "строки вместе с переводом строки; одноразовый; Go 1.24" },
          { cmd: "strings.SplitSeq(s, sep)", what: "те же куски, что Split, без среза; одноразовый; Go 1.24" },
          { cmd: "strings.FieldsSeq(s)", what: "те же поля, что Fields, без среза; Go 1.24" },
          { cmd: "bytes.Lines(b), bytes.SplitSeq(b, sep)", what: "то же для []byte; Go 1.24" }
        ],
        links: [
          { t: "Package slices (Go 1.27.3)", u: "https://pkg.go.dev/slices@go1.27.3" },
          { t: "Package maps (Go 1.27.3)", u: "https://pkg.go.dev/maps@go1.27.3" },
          { t: "Package strings (Go 1.27.3)", u: "https://pkg.go.dev/strings@go1.27.3" }
        ]
      },
      {
        id: "lazy",
        title: "4. Ленивость и одноразовые итераторы",
        flows: ["endless", "lines", "chain"],
        paragraphs: [
          "Итератор ничего не делает до `range`: создать итератор — значит только вернуть функцию. Каждый `range` вызывает её заново: в `Example_lazy` счётчик вызовов до циклов 0, после двух циклов — 2.",
          "Поэтому состояние одного прохода — счётчик, позицию — держат внутри возвращаемой функции: тогда каждый `range` начинает сначала. Состояние снаружи делает свой итератор одноразовым.",
          "Некоторые итераторы стандартной библиотеки одноразовые по документации. `strings.Lines` после `break` продолжает со следующей строки, а после полного прохода отдаёт пусто — `Example_singleUse`. `strings.SplitSeq` тоже одноразовый: на повторный обход не полагайся. `strings.FieldsSeq` после `break` начинает сначала.",
          "`slices.Values` читает срез по ходу обхода: запись в элемент во время обхода видна, а `append` — нет."
        ],
        code: { label: "Example_singleUse и Example_lazy", text: "func Example_singleUse() {\n\tlines := strings.Lines(\"first\\nsecond\\nthird\\n\")\n\tfor l := range lines {\n\t\tfmt.Printf(\"1: %q\\n\", l)\n\t\tbreak\n\t}\n\tfor l := range lines {\n\t\tfmt.Printf(\"2: %q\\n\", l)\n\t}\n\tfor l := range lines {\n\t\tfmt.Printf(\"3: %q\\n\", l)\n\t}\n\t// Output:\n\t// 1: \"first\\n\"\n\t// 2: \"second\\n\"\n\t// 2: \"third\\n\"\n}\n\nfunc Example_lazy() {\n\tcalls := 0\n\tvar seq iter.Seq[int] = func(yield func(int) bool) {\n\t\tcalls++\n\t\tyield(1)\n\t}\n\tfmt.Println(calls)\n\tfor range seq {\n\t}\n\tfor range seq {\n\t}\n\tfmt.Println(calls)\n\t// Output:\n\t// 0\n\t// 2\n}" }
      },
      {
        id: "pull",
        title: "5. iter.Pull: значения по одному",
        flows: ["pull"],
        paragraphs: [
          "В `range` значения отдаёт итератор, и цикл ведёт только один источник. Когда значения нужны по одному из двух источников сразу — слияние, `Zip`, — итератор превращают в пару функций: `next, stop := iter.Pull(seq)`. `next()` возвращает значение и `true`; после конца или после `stop` — нулевое значение и `false`.",
          "`stop` обязателен, если не дочитал до конца: без него итератор не завершится, его `defer` не выполнится, а горутина останется ждать. Пиши `defer stop()` сразу после `Pull`; повторный `stop` допустим.",
          "`next` и `stop` нельзя вызывать из нескольких горутин одновременно; паника итератора выходит из `next` или `stop`.",
          "Push-итератор горутин не создаёт: тело цикла и итератор работают на одной горутине. Горутина есть только у `Pull` — под капотом корутина рантайма (`runtime.newcoro`, `coroswitch`); глубже — карточка c37. Задача W4-6 по желанию — слияние двух потоков через `iter.Pull`."
        ],
        files: [
          { name: "pull.go", code: "package guideiter\n\nimport \"iter\"\n\n// Zip pairs the values of two sequences until the shorter one ends:\n// as is ranged over, bs is pulled one value at a time.\nfunc Zip[A, B any](as iter.Seq[A], bs iter.Seq[B]) iter.Seq2[A, B] {\n\treturn func(yield func(A, B) bool) {\n\t\tnext, stop := iter.Pull(bs)\n\t\tdefer stop()\n\t\tfor a := range as {\n\t\t\tb, ok := next()\n\t\t\tif !ok || !yield(a, b) {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}\n}\n" }
        ],
        code: { label: "ExampleZip", text: "func ExampleZip() {\n\tfor cur, n := range Zip(slices.Values([]string{\"EUR\", \"USD\", \"RSD\"}), Countdown(2)) {\n\t\tfmt.Println(cur, n)\n\t}\n\t// Output:\n\t// EUR 2\n\t// USD 1\n}" },
        links: [
          { t: "iter.Pull (Go 1.27.3)", u: "https://pkg.go.dev/iter@go1.27.3#Pull" }
        ]
      },
      {
        id: "kotlin",
        title: "6. Если пришёл из Kotlin",
        paragraphs: [
          "`Sequence` в Kotlin — pull: потребитель зовёт `iterator().next()`, а `yield` в билдере `sequence {}` приостанавливает корутину. `iter.Seq` — push: итератор сам вызывает тело цикла, `yield` — обычный вызов функции.",
          "Ранний выход: в Go `break` → `yield` возвращает `false` → итератор делает `return`, и его `defer` срабатывает. Последовательность из `sequence {}`, брошенная после `first()`, свой `finally` не выполняет. Ближе к Go по очистке `Flow`: `take(2)` отменяет поток исключением `AbortFlowException`, и `finally` выполняется.",
          "Pull-сторона: `next` из `iter.Pull` отдаёт пару `(V, bool)` — `hasNext` и `next` в одном вызове — и к нему есть `stop`; у Kotlin `Iterator` закрытия нет.",
          "Повторный обход: в Go функция вызывается заново, одноразовость — только в документации. Последовательность из `sequence {}` выполняется заново на каждую терминальную операцию, а `constrainOnce()` делает её одноразовой: `IllegalStateException: This sequence can be consumed only once.`",
          "Адаптеры `map`, `filter`, `take` у Kotlin встроены и ленивые; для `iter.Seq` их в стандартной библиотеке нет — пишут свои функции или методы своего типа: `Filter` и `Take` методами можно и с Go 1.23, а `Map`, меняющий тип элемента, — только с Go 1.27 (раздел 7). И `forEach { return@forEach }` в Kotlin — это `continue`, а в теле `range` по функции в Go работают обычные `break`, `continue` и `return`."
        ],
        links: [
          { t: "Kotlin: Sequences", u: "https://kotlinlang.org/docs/sequences.html" },
          { t: "Kotlin: Asynchronous Flow", u: "https://kotlinlang.org/docs/flow.html" }
        ]
      },
      {
        id: "versions",
        title: "7. Что менялось: Go 1.22–1.27",
        paragraphs: [
          "Go 1.22 — `range` по функции только с `GOEXPERIMENT=rangefunc`; без него — `cannot range over count (value of type func(yield func(int) bool))`.",
          "Go 1.23 — `range` по функции в языке; пакет `iter`: `Seq`, `Seq2`, `Pull`, `Pull2`; в `slices` — `All`, `Values`, `Backward`, `Collect`, `AppendSeq`, `Sorted`, `SortedFunc`, `SortedStableFunc`, `Chunk`; в `maps` — `All`, `Keys`, `Values`, `Insert`, `Collect`; ещё `go/ast.Preorder` и `reflect.Value.Seq`, `Seq2`.",
          "Go 1.24 — в `strings` и `bytes`: `Lines`, `SplitSeq`, `SplitAfterSeq`, `FieldsSeq`, `FieldsFuncSeq`; итераторы в `go/types`.",
          "Go 1.25 — новых итераторов в API нет; в документацию `slices.Collect` и `Sorted*` добавлено, что пустая последовательность даёт `nil` (так было и раньше).",
          "Go 1.26 — в `reflect`: `Type.Fields`, `Type.Methods`, `Type.Ins`, `Type.Outs`, `Value.Fields`, `Value.Methods`; в документации `iter` появилась строка «Yield panics if called after it returns false.» — само поведение с Go 1.23.",
          "Go 1.27 — generic-методы: у метода свои параметры типа, поэтому в цепочку методов своего типа встаёт и `Map`, меняющий тип элемента, как у `Stream` ниже; `jsontext.Pointer.Tokens()` возвращает `iter.Seq[string]`.",
          "Код раздела — в файле под `//go:build go1.27`: на Go 1.24 файл пропускается, а строка тега поднимает версию языка файла до 1.27. Без этой строки с `go 1.26` в go.mod метод `Map` не соберётся: `generic method requires go1.27 or later (-lang was set to go1.26; check go.mod)`. На границе со стандартной библиотекой свой тип преобразуют обратно: `slices.Collect(iter.Seq[string](evens))` — без преобразования не соберётся: `Stream[string]` и `iter.Seq[string]` — разные именованные типы, не поможет и явный `slices.Collect[string]`. Метод `Filter` у `Stream` допиши сам после W4-5: тело то же, что у функции `Filter` из задачи."
        ],
        code: { label: "Stream и Map (Go 1.27), ExampleStream", text: "// Stream is a sequence with chainable adapters. Map has its own type parameter U:\n// a generic method needs Go 1.27.\ntype Stream[V any] iter.Seq[V]\n\nfunc (s Stream[V]) Map[U any](f func(V) U) Stream[U] {\n\treturn func(yield func(U) bool) {\n\t\tfor v := range s {\n\t\t\tif !yield(f(v)) {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}\n}\n\nfunc ExampleStream() {\n\tevens := Stream[int](slices.Values([]int{1, 2, 3, 4})).\n\t\tFilter(func(n int) bool { return n%2 == 0 }).\n\t\tMap(func(n int) string { return fmt.Sprint(\"#\", n) })\n\tfmt.Println(slices.Collect(iter.Seq[string](evens)))\n\t// Output:\n\t// [#2 #4]\n}" },
        links: [
          { t: "Go 1.23 Release Notes", u: "https://go.dev/doc/go1.23" },
          { t: "Go 1.24 Release Notes", u: "https://go.dev/doc/go1.24" }
        ]
      },
      {
        id: "interview",
        title: "8. Вопросы собеседования",
        qa: [
          { q: "How does a for-range loop over a function work?", ru: "`range` вызывает функцию-итератор и передаёт ей `yield`, собранный из тела цикла: каждый вызов `yield` — одно выполнение тела. После `break` или `return` в теле `yield` возвращает `false`, и итератор должен вернуться.", en: "The loop calls the iterator with a yield function made from the loop body, and each yield call runs the body once. When the body breaks or returns, yield returns false and the iterator must return." },
          { q: "What happens if an iterator ignores the result of yield?", ru: "Пока потребитель дочитывает до конца — ничего. После `break` следующий `yield` — паника рантайма `range function continued iteration after function for loop body returned false`. Поэтому в тестах итератора всегда есть ранний выход.", en: "Nothing while the consumer reads to the end. After a break, the next yield call panics with range function continued iteration after function for loop body returned false. So I always test an early break." },
          { q: "When does a defer inside the loop body run?", ru: "При выходе из функции, где стоит цикл, — не в конце итерации. При `return` из тела: итератор видит `false` и выполняет свои `defer`, затем `defer` тела в обратном порядке, затем `defer` функции.", en: "When the enclosing function returns, as with an ordinary loop. On a return from the body the iterator sees false and runs its own defers first, then the body's defers run in reverse order, then the function's." },
          { q: "When do you need iter.Pull?", ru: "Когда значения нужны по одному из двух источников сразу: слияние, `Zip`. `stop` — через `defer` сразу после `Pull`: если не дочитал до конца, без него итератор не завершится, его `defer` не выполнится, а горутина останется ждать.", en: "When I need values one at a time, usually from two sequences at once, as in a merge or a zip. I defer stop right after Pull: if I stop reading early, without it the iterator never finishes and its goroutine stays blocked." },
          { q: "How do you print map keys in a stable order?", ru: "`slices.Sorted(maps.Keys(m))`: порядок обхода map не задан. `maps.Keys` ленивый, `slices.Sorted` собирает и сортирует.", en: "With slices.Sorted over maps.Keys: map order is unspecified, so I collect the keys and sort them." },
          { q: "Can you range over the same iterator twice?", ru: "Обычно да: каждый `range` вызывает функцию заново. Но `strings.Lines` и `strings.SplitSeq` одноразовые: после `break` второй `range` по `Lines` продолжит со следующей строки, а после полного прохода не отдаст ничего. Свой итератор делай повторяемым — состояние прохода внутри возвращаемой функции.", en: "Usually yes, because each range calls the function again. Some are single-use, like strings.Lines: a second range continues where the first one stopped. In my own iterators I keep the state of one run inside the returned function." },
          { q: "How is a Go iterator different from a Kotlin Sequence?", ru: "`Sequence` — pull: потребитель зовёт `next`, а `yield` билдера `sequence {}` приостанавливает корутину. `iter.Seq` — push: итератор сам вызывает тело. Поэтому после `break` в Go `defer` итератора выполняется, а брошенная Kotlin-последовательность свой `finally` не выполняет.", en: "A Kotlin Sequence is pull-based: the consumer calls next, and yield in a sequence builder suspends a coroutine. A Go iterator is push-based: it calls the loop body itself. That is why a break in Go still runs the iterator's defer, while an abandoned Kotlin sequence never runs its finally block." }
        ]
      }
    ]
  },
  "pilot": {
    title: "Пилот в банке: две возможности в чужом коде",
    week: 11,
    intro: [
      "Pinkponies Bank — банк из трёх сервисов, и писал его не ты. За неделю в него нужно добавить две возможности: мгновенный перевод между счетами и нового клиента, о котором через Kafka узнаёт другой сервис. Работать по правилам этого кода и не сломать его гарантий.",
      "Работа разбита на каты. У каждой своя группа готовых тестов: сначала они падают, к концу каты проходят. Подсказки открываются по одной, эталон — после своих зелёных тестов. То же условие по-английски лежит в репозитории банка, в `PILOT.md`. В редакторе подсказки там видны сразу, поэтому читай их здесь."
    ],
    sections: [
      {
        id: "start",
        title: "Как начать",
        paragraphs: [
          "Нужны Docker и Go 1.24 или новее. Тесты сами поднимают PostgreSQL и Redpanda — это брокер, совместимый с Kafka. Первый прогон скачивает образы, поэтому сделай его до первой правки."
        ],
        code: {
          label: "Команды: своя ветка и первый прогон",
          text: "git clone https://github.com/aleksbeloushkin-srb/pinkponies-bank.git\ncd pinkponies-bank\ngit switch --no-track -c my-pilot origin/pilot/start\n\nmake test               # без Docker\nmake test-integration   # PostgreSQL и Redpanda в Docker\nmake lint"
        },
        doneWhen: "все три проверки прошли до первой правки"
      },
      {
        id: "how",
        title: "Как проходить каты",
        paragraphs: [
          "Тесты ходят в ledger через настоящий gRPC и смотрят на то, что видит клиент: коды, причины отказов, повторы. Ещё они проверяют состояние базы. Имена внутри сервиса выбирай сам; те, что нужны тестам, названы в условии.",
          "Тесты пилота не меняй. Остальные тесты банка правь вместе с кодом: новый метод интерфейса или новая зависимость сервиса должны дойти до фейков и до `newLedgerEnv` в `test/integration/ledger_test.go`, иначе эти тесты сломаются.",
          "В первом пилоте каты мелкие, во втором крупнее, а последний шаг — без разбивки. Если группа следующей каты уже зелёная, ты сделал её по дороге: убедись, что можешь объяснить почему, и иди дальше. Можно и целиком: прочитай пилот и сразу включи всю его группу."
        ],
        rows: [
          { cmd: "go test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot1Step3' ./test/integration/...", what: "одна ката" },
          { cmd: "go test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot1' ./test/integration/...", what: "весь пилот" },
          { cmd: "make test && make test-integration && make lint", what: "проверки самого банка; тесты пилота в них не входят, их включает тег `pilot`" }
        ]
      },
      {
        id: "p1",
        title: "Пилот 1. Мгновенный перевод",
        paragraphs: [
          "Новая операция ledger `Transfer`: сумма сразу переходит между двумя клиентскими счетами в одной валюте. Одна сбалансированная проводка, без холда и без проверки риска. Сага в transfers работает как раньше.",
          "Уже готово: RPC `Transfer`, его сообщения и вид операции `TRANSACTION_KIND_INTERNAL` в `api/proto/ledger/v1/ledger.proto`, сгенерированный код и тесты `test/integration/pilot_transfer_test.go`. Пока нет обработчика, любой вызов отвечает `Unimplemented`."
        ],
        listTitle: "Что проверяют тесты",
        list: [
          "Перевод идёт между двумя разными клиентскими счетами в валюте запроса, сумма больше нуля.",
          "Ошибка в запросе — `InvalidArgument`. Нет счёта — `NotFound` с причиной `ACCOUNT_NOT_FOUND`. Не хватает денег — `FailedPrecondition` с `INSUFFICIENT_FUNDS`, не та валюта — `FailedPrecondition` с `CURRENCY_MISMATCH`. Отказ не оставляет ни операции, ни изменения баланса.",
          "Повтор с тем же ключом и тем же запросом — `AlreadyExists` и исходный `TransferResponse`, даже если балансы уже другие. Тот же ключ с другим запросом или ключ, который уже заняло списание по холду, — `InvalidArgument` с `IDEMPOTENCY_KEY_REUSED`.",
          "Одновременные встречные переводы между теми же счетами завершаются без взаимной блокировки. Одновременные вызовы с одним ключом дают одну операцию.",
          "После миграции прежняя версия сервиса продолжает работать: во время выкатки обе живут рядом."
        ]
      },
      {
        id: "p1-1",
        title: "П1.1. Прочитать и спланировать · 60 мин",
        paragraphs: [
          "Прочитай `README.md`, `docs/ARCHITECTURE.md` и `docs/EXTENDING.md`, потом в `internal/ledger` — операции с холдами, журнал и хранилище на PostgreSQL. Напиши план на полстраницы: какие файлы тронешь, в каком порядке и какая готовая функция служит образцом для каждого шага."
        ],
        doneWhen: "в плане у каждого шага названа функция-образец",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "Рецепт — раздел «A new ledger operation» в `docs/EXTENDING.md`. Ближайшая готовая операция — списание по холду, `CaptureHold`." }
        ]
      },
      {
        id: "p1-2",
        title: "П1.2. Миграция · 20 мин",
        paragraphs: [
          "Научи таблицу `transactions` новому виду операции и добавь в неё колонку `request_hash`: она понадобится позже, для проверки повтора."
        ],
        code: {
          label: "Проверка",
          text: "go test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot1Step2' ./test/integration/..."
        },
        doneWhen: "группа зелёная, и ты можешь сказать, почему прежняя версия сервиса работает с твоей схемой",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "Таблица `transactions` и её проверки — в `internal/ledger/migrations/00001_init.sql`. Правила совместимости — раздел «Versioning» в `docs/EXTENDING.md`." },
          { title: "Подсказка 2 · какой приём и почему", text: "Расширь существующую проверку, а не ставь вместо неё более узкую. Проверку, которая связывает вид операции с холдом, оставь. Новая колонка должна принимать строки от сервиса, который о ней не знает: во время выкатки он продолжает их вставлять." },
          { title: "Подсказка 3 · решение словами", text: "Удали проверку вида и верни её с тремя значениями. Отпечаток запроса — текстовая колонка, которая допускает `NULL`. Обратная миграция пусть падает, а не теряет переводы нового вида." }
        ]
      },
      {
        id: "p1-3",
        title: "П1.3. Сквозной путь · 40 мин",
        paragraphs: [
          "Проведи один перевод от начала до конца: обработчик, сценарий, проводка."
        ],
        code: {
          label: "Проверка",
          text: "go test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot1Step3' ./test/integration/..."
        },
        doneWhen: "деньги перешли, операция вернулась с видом `INTERNAL` и без холда, книги сходятся",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "`CaptureHold` в `internal/ledger/grpcapi/server.go` и в `internal/ledger/app/holds.go`, `Post` в `internal/ledger/journal.go`, `internal/ledger/grpcapi/convert.go`." },
          { title: "Подсказка 2 · какой приём и почему", text: "Обработчик разбирает id и в одном месте превращает любую ошибку в статус. Сценарий идёт в одной транзакции базы: собирает сбалансированную проводку через `Post`, сохраняет её и оба баланса. Новому виду операции нужны имя в домене и соответствие в enum протокола." },
          { title: "Подсказка 3 · решение словами", text: "Новый метод у сервиса и в интерфейсе `Service` обработчиков, новая константа вида. `Post` с двумя сторонами и без холда, затем вставить операцию и сохранить оба счёта. В ответ — преобразованная операция." }
        ]
      },
      {
        id: "p1-4",
        title: "П1.4. Отказы · 25 мин",
        paragraphs: [
          "Добавь отказы из списка «Что проверяют тесты»."
        ],
        code: {
          label: "Проверка",
          text: "go test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot1Step4' ./test/integration/..."
        },
        doneWhen: "у каждого отказа верные код и причина, и после него ничего не остаётся",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "`checkTransferAccounts` в `internal/ledger/app/holds.go`, `NewHold` в `internal/ledger/hold.go`, `internal/ledger/money.go`, `internal/ledger/grpcapi/errors.go`." },
          { title: "Подсказка 2 · какой приём и почему", text: "Проверь запрос до транзакции и возьми проверки холдов, чтобы одна и та же ошибка получала один и тот же код. Прежде чем добавлять строку в таблицу ошибок, посмотри, какие доменные ошибки в ней уже есть." },
          { title: "Подсказка 3 · решение словами", text: "Сумма и «два разных счёта» — ошибки запроса, их находят до чтения строк. Вид счёта и валюту проверяет функция холдов. Нехватку денег находит `Post`, неизвестный счёт — блокировка строк." }
        ]
      },
      {
        id: "p1-5",
        title: "П1.5. Идемпотентность · 30 мин",
        paragraphs: [
          "Сделай повтор безопасным: клиент, который не дождался ответа, пришлёт тот же запрос ещё раз."
        ],
        code: {
          label: "Проверка",
          text: "go test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot1Step5' ./test/integration/..."
        },
        doneWhen: "повтор возвращает исходную операцию, даже если баланс изменился, а тот же ключ с другим запросом отклонён",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "`PlaceHold`, `replayHold` и `CaptureHold` в `internal/ledger/app/holds.go`, `requestHash` в `internal/ledger/app/keys.go`, `replayed` в `internal/ledger/grpcapi/errors.go`." },
          { title: "Подсказка 2 · какой приём и почему", text: "Храни отпечаток запроса вместе с операцией. Повтор не должен снова проходить проверки счетов и денег, поэтому ключ ищут до них. У всех видов операций в журнале общее пространство ключей." },
          { title: "Подсказка 3 · решение словами", text: "Отпечаток — хеш от отправителя, получателя, суммы и валюты, он лежит рядом с операцией. Ключ нашёлся — сравни отпечатки: совпали — это повтор, разошлись — конфликт. На повтор обработчик отвечает `AlreadyExists` с исходным ответом." }
        ]
      },
      {
        id: "p1-6",
        title: "П1.6. Конкурентность · 30 мин",
        paragraphs: [
          "Два теста бьют по одним и тем же счетам одновременно: встречные переводы и повторы с одним ключом."
        ],
        code: {
          label: "Проверка",
          text: "go test -race -count=3 -tags \"integration pilot\" \\\n  -run 'TestPilot1Step6' ./test/integration/..."
        },
        doneWhen: "оба теста зелёные три раза подряд",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "Комментарий пакета в `internal/ledger/app/service.go` («Lock order»), `LockAccounts` в `internal/ledger/postgres/store.go`, комментарий к `PlaceHold` про блокировку и ключ." },
          { title: "Подсказка 2 · какой приём и почему", text: "Два перевода, которые блокируют одни и те же строки в разном порядке, могут попасть во взаимную блокировку; при едином порядке её не бывает. Два вызова с одним ключом, которые ищут ключ до блокировки, могут оба его не найти." },
          { title: "Подсказка 3 · решение словами", text: "Первым действием транзакции заблокируй оба счёта одним вызовом: он сортирует их по id. Ключ ищи после блокировки, потом проверяй и проводи." }
        ]
      },
      {
        id: "p1-7",
        title: "П1.7. Свои тесты, линтер и рассказ · 30 мин",
        paragraphs: [
          "Рецепт банка просит ещё две вещи: новую операцию — в случайный тест инвариантов и в тесты конкурентности ledger. Добавь к ним свои юнит-тесты сценария на фейках.",
          "Если осталось время, проверь ещё один случай: один ключ одновременно приходит с двумя разными парами счетов."
        ],
        code: {
          label: "Проверка",
          text: "make test\nmake test-integration\ngo test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot1' ./test/integration/...\nmake lint"
        },
        doneWhen: "всё зелёное, и ты за две минуты рассказываешь по-английски: в каком порядке блокируются строки, где ищется ключ и почему, кто проверяет баланс — код, база или оба",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "`internal/ledger/app/invariant_test.go`, `internal/ledger/app/fakes_test.go`, `test/integration/ledger_test.go`." },
          { title: "Подсказка 2 · какой приём и почему", text: "Добавь в случайную смесь перевод и повтор прошлого перевода: книги должны сходиться после каждого шага. Тест, который смешивает списания по холдам и переводы, покажет, что порядок блокировок у них общий." }
        ]
      },
      {
        id: "p2",
        title: "Пилот 2. Клиент со счётом и событием",
        paragraphs: [
          "Новая операция ledger `CreateCustomer`. В одной транзакции она создаёт клиента, открывает его первый счёт — можно сразу с депозитом из казначейства, как `OpenAccount`, — и записывает событие `customer.created` в outbox ledger.",
          "Общий relay публикует событие в `customers.events`. Сервис notifications читает этот топик своей группой и присылает клиенту ровно одно приветствие, даже если событие пришло дважды."
        ],
        listTitle: "Уже готово",
        list: [
          "Relay и издатель Kafka вынесены из `internal/transfers` в `internal/platform/outbox` и `internal/platform/kafkapub`. Сервис transfers уже берёт их оттуда.",
          "RPC `CreateCustomer`, сообщение `Customer` и поле `Account.customer_id` в `api/proto/ledger/v1/ledger.proto`, сгенерированный код.",
          "Топики `customers.events` и `customers.events.dlq` в `docker-compose.yml`, тесты `test/integration/pilot_customers_test.go`.",
          "Две точки, которые тесты вызывают снаружи: `NewOutbox` в `internal/ledger/postgres` с методами `Claim`, `MarkPublished`, `Release` и `Customers()` у сервиса в `internal/notifications/app`. Имена и сигнатуры сохрани, внутри всё твоё."
        ],
        code: {
          label: "Тело события",
          text: "{\n  \"id\": \"…\",\n  \"type\": \"customer.created\",\n  \"schema_version\": 1,\n  \"occurred_at\": \"…\",\n  \"customer\": {\"id\": \"…\", \"name\": \"…\", \"account_id\": \"…\", \"currency\": \"…\"}\n}"
        },
        rowsTitle: "Что ещё зафиксировано тестами",
        rows: [
          { cmd: "customers.events", what: "ключ записи — id клиента, заголовки `event-id` и `event-type`, как у `transfers.events`" },
          { cmd: "outbox", what: "таблица ledger той же формы, что у transfers: `id`, `event_id`, `aggregate_id`, `type`, `payload`, `created_at`, `published_at`, `claimed_until`" },
          { cmd: "accounts.customer_id", what: "ссылка на клиента, допускает `NULL`" },
          { cmd: "customer_welcome", what: "вид уведомления" }
        ]
      },
      {
        id: "p2-1",
        title: "П2.1. Миграции и контракт события · 45 мин",
        paragraphs: [
          "Миграция ledger: таблица `customers`, ссылка на неё `accounts.customer_id` и собственная таблица `outbox`.",
          "Контракт `customers.events` — новый пакет в `api/events` с `Validate`, `Encode` и `Decode`. К нему юнит-тесты: эталонное тело, проверки полей, неизвестные поля не мешают. Группа проверяет только миграцию, контракт — твои тесты."
        ],
        code: {
          label: "Проверка",
          text: "go test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot2Step1' ./test/integration/..."
        },
        doneWhen: "группа зелёная, твой тест закрепляет формат события эталонным телом, и ты одной фразой объясняешь, почему `customer_id` допускает `NULL`",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "Таблица `outbox` — в конце `internal/transfers/migrations/00001_init.sql`, стиль миграции ledger — твоя миграция из пилота 1. Образец контракта — `api/events/v1/events.go` и `api/events/v1/events_test.go`: имена топиков, `SchemaVersion`, `Types`, `ErrInvalid`, `ErrUnknownType`, `TestGoldenBody`. Совместимость — раздел «Versioning» в `docs/EXTENDING.md`." },
          { title: "Подсказка 2 · какой приём и почему", text: "Во время выкатки прежняя версия сервиса открывает счета и ничего не знает о клиентах, поэтому ссылка принимает `NULL`. Форму outbox скопируй: общий relay и его `Store` уже на ней работают. В контракте сначала реши, что значит неизвестная версия схемы, и только потом — неизвестный тип. Незнакомый тип потребитель пропускает: отправитель мог добавить его раньше. Незнакомая версия — негодное сообщение, её место в DLQ. Поэтому версию проверяют первой." }
        ]
      },
      {
        id: "p2-2",
        title: "П2.2. Клиент, счёт и событие в одной транзакции · 90 мин",
        paragraphs: [
          "Сценарий `CreateCustomer` в `internal/ledger/app` и его обработчик gRPC. Проверь запрос, затем в одной транзакции вставь клиента, открой первый счёт логикой `OpenAccount` и запиши событие в outbox. Повтор по ключу возвращает тех же клиента и счёт и ничего не записывает; тот же ключ с другим запросом — `IDEMPOTENCY_KEY_REUSED`. Юнит-тесты — на фейках.",
          "Группа проверяет успешный путь со строкой outbox, повторы, отказы и «всё или ничего»: триггер теста не даёт записать событие, и тогда от этого клиента не должно остаться ничего."
        ],
        code: {
          label: "Проверка",
          text: "go test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot2Step2' ./test/integration/..."
        },
        doneWhen: "группа и твои юнит-тесты зелёные под `-race`, `make test` зелёный вместе с архитектурными тестами банка, и ты объясняешь, почему событие пишется в той же транзакции, а не после коммита",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "`OpenAccount` и `deposit` в `internal/ledger/app/accounts.go`. `InsertAccount` с `ON CONFLICT DO NOTHING` в `internal/ledger/postgres/store.go`. `Record` в `internal/transfers/postgres/outbox.go` кодирует доменное событие контрактом на границе. `pkg/txctx/txctx.go` — что делает `Run`, когда транзакция уже есть в `ctx`. `internal/ledger/app/fakes_test.go` — хранилище в памяти и его откат." },
          { title: "Подсказка 2 · какой приём и почему", text: "Первой вставь строку клиента с `ON CONFLICT (idempotency_key) DO NOTHING`. Одновременный вызов с тем же ключом ждёт на уникальном индексе, пока первый не зафиксируется, а потом читает его строку: это повтор, без второго счёта и второго события. Счёт открывай внутри того же `Run`: он присоединится к транзакции, и сбой в любом месте откатит всё. Ключ счёта выведи из ключа клиента, а «счёт уже есть» считай конфликтом. Новый порт для outbox станет обязательным в `NewService`: передай его везде, где собирают сервис, — в бинаре, фейках и интеграционном окружении. Лишний импорт покажет `internal/archtest`." }
        ]
      },
      {
        id: "p2-3",
        title: "П2.3. Хранилище outbox, relay и потребитель · 120 мин",
        paragraphs: [
          "Три части. Хранилище outbox ledger: `Claim`, `MarkPublished`, `Release`. Relay — необязательная роль `cmd/ledger` со своей конфигурацией, по умолчанию выключена. В notifications — обработчик `customers.events` с дедупликацией по id события в одной транзакции с уведомлением и отдельный потребитель в `cmd/notifications`: своя группа, свой топик DLQ.",
          "Приветствие не связано с переводом, а `transfer_id` объявлен `NOT NULL` и в `processed_events`, и в `notifications`, и обязателен в REST-контракте ленты. Реши, что с этим делать, и запиши решение с причиной в конец `PILOT.md`.",
          "Группа проверяет, что relay публикует событие с ключом клиента и отмечает его, а неотмеченное после аренды публикует снова под тем же id. Весь путь в одном процессе заканчивается одним приветствием. Негодное сообщение и незнакомая версия схемы уходят в DLQ, а при сбое базы сообщение повторяют: не отправляют в DLQ и не фиксируют. Сами бинари группа не запускает: как собраны `cmd/ledger` и `cmd/notifications`, впервые покажет `make e2e`."
        ],
        code: {
          label: "Проверка",
          text: "go test -race -count=1 -tags \"integration pilot\" \\\n  -run 'TestPilot2Step3' ./test/integration/..."
        },
        doneWhen: "группа зелёная под `-race`, `make test-integration` и `make lint` чистые, решение про `transfer_id` записано, и ты говоришь, в каком порядке выкатывать сервисы и почему",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "`internal/transfers/postgres/outbox.go` — `Claim` одним запросом, `MarkPublished`, `Release`, `Ready`. `cmd/transfers/main.go` и `cmd/transfers/config.go` — как собрана и проверена роль relay. `internal/notifications/app/service.go` — `HandleEvent`, `decode` и транзакция с `MarkProcessed`. `internal/notifications/consumer/consumer.go` — правила в комментарии пакета. `cmd/notifications/main.go` — как собран потребитель. `test/integration/notifications_test.go` — `TestConsumerOffsetNotCommittedOnFailure`." },
          { title: "Подсказка 2 · какой приём и почему", text: "Используй готовое, а не копируй: общие relay и потребитель уже умеют аренду, порядок, повторы и DLQ, с тебя — `Store` и `Handler`. В обработчике всё, что не так с сообщением, — `notifications.ErrInvalidEvent`. Всё, что не так вокруг, например с базой, — обычная ошибка: её повторяют, пока не получится. Дедуплицируй по id события в той же транзакции, что сохраняет уведомление: иначе сбой между ними потеряет или удвоит приветствие. Два потребителя в одном процессе регистрируют одинаковые имена метрик — дай второму префикс. Для `processed_events` сравни свою таблицу с `transfer_id`, который допускает `NULL`. Подумай, что сделает прежняя версия notifications, если во время выкатки прочитает строку приветствия, и почему relay включают, только когда обновлены все потребители." }
        ]
      },
      {
        id: "p2-4",
        title: "П2.4. Сценарий make e2e · 45 мин",
        paragraphs: [
          "Включи relay ledger в `docker-compose.yml`. Добавь сценарий в `scripts/e2e.sh`: создать клиента через gRPC API ledger (хватит `grpcurl` в контейнере, образ `fullstorydev/grpcurl`), дождаться ровно одного `customer_welcome` в ленте нового счёта, повторить вызов и убедиться, что он отвечает `AlreadyExists` и ничего не меняет."
        ],
        code: {
          label: "Проверка",
          text: "make e2e"
        },
        doneWhen: "`make e2e` зелёный вместе с твоим сценарием",
        hints: [
          { title: "Подсказка 1 · где смотреть", text: "`scripts/e2e.sh` — `eventually`, `expect`, `sql` и чтение ленты через `curl` и `jq`. Порт gRPC у сервиса `ledger` в `docker-compose.yml` уже открыт. `books_balanced` сверяет деньги клиентов с `customer_total`: депозит нового клиента надо к ней прибавить." },
          { title: "Подсказка 2 · какой приём и почему", text: "У ledger только gRPC, и рефлексии нет: дай `grpcurl` файл proto. Контейнер в сети хоста Docker достанет до открытого порта. Результат проверяй по публичной ленте, а не по базе: клиент видит именно её." }
        ]
      },
      {
        id: "compare",
        title: "Сверка с эталоном и рассказ",
        paragraphs: [
          "Эталоны лежат в двух ветках, по одной на пилот. Открывай каждый после своих зелёных тестов и закоммить перед этим своё решение."
        ],
        code: {
          label: "Команды: эталон и разница с твоим решением",
          text: "git fetch origin\n\n# пилот 1\ngit diff origin/pilot/start origin/pilot/solution-1\ngit diff my-pilot origin/pilot/solution-1 -- internal test\n\n# пилот 2\ngit diff origin/pilot/solution-1 origin/pilot/solution\ngit diff my-pilot origin/pilot/solution -- api cmd internal scripts test"
        },
        listTitle: "Что записать и рассказать",
        list: [
          "Где ты пошёл другим путём и почему — по каждому пилоту.",
          "Три отличия банковского ledger от своего, из недель 7–10: что выбрал банк, что ты и почему.",
          "Три минуты по-английски, «Walk me through a change you made in an unfamiliar codebase»: что нашёл, что повторил, где отступил от образца и почему."
        ]
      },
      {
        id: "last",
        title: "Последний шаг: одним заходом · 30–45 мин",
        paragraphs: [
          "По желанию, после пилота 2. Разреши мгновенный перевод только между счетами одного клиента. Кат здесь нет, эталона тоже: тесты пишешь сам."
        ],
        doneWhen: "свои тесты показывают перевод между счетами одного клиента, отказ для разных клиентов и твоё решение про счёт без клиента",
        hints: [
          { title: "Подсказка", text: "Подумай, где этому правилу место и что значит существующий счёт без клиента." }
        ]
      },
      {
        id: "trouble",
        title: "Если не запускается",
        rows: [
          { cmd: "Unimplemented", what: "во всех тестах пилота — так и должно быть, пока нет обработчика" },
          { cmd: "rootless Docker not found", what: "тесты не нашли Docker. Проверь, что он запущен; с colima укажи сокет: `export DOCKER_HOST=unix://$HOME/.colima/default/docker.sock`" },
          { cmd: "reaper: … could not start container", what: "Docker работает в виртуальной машине, и сокет внутри неё другой: `export TESTCONTAINERS_DOCKER_SOCKET_OVERRIDE=/var/run/docker.sock`" },
          { cmd: "wait for readiness: context deadline exceeded", what: "контейнер поднялся, но тест минуту не мог до него достучаться. Docker 24 даёт одному порту разные номера для IPv4 и IPv6, и colima иногда соединяет `localhost` с чужим портом. В тестах банка это исправлено; в своих сделай так же — `ipv4Only` в `test/integration/main_test.go`" },
          { cmd: "export data version … is greater than maximum supported version", what: "в `make lint`: твой Go новее, чем знает закреплённый staticcheck. Запусти линтер на прежнем: `GOTOOLCHAIN=go1.27.3 make lint`" }
        ]
      }
    ]
  },
  "docker-katas": {
    title: "Каты на Docker: сервис, проверка, эталоны",
    intro: [
      "Файлы для трека «Docker для Go-сервиса». Сервис один на все каты, Dockerfile пишешь сам. Эталоны свёрнуты: открой их после своей попытки.",
      "Все файлы проверены настоящей сборкой: каждый эталон проходит `check.sh`, а каждое неправильное решение из шагов он отвергает."
    ],
    sections: [
      {
        id: "run",
        title: "Как запустить",
        paragraphs: [
          "Папка `docker` лежит в твоём go-prep отдельным модулем: `go test ./...` из корня её не видит. Проверка собирает образ, запускает контейнер на порту 18080, останавливает и убирает его. Занят порт — `PORT=18090 sh check.sh df1`."
        ],
        code: {
          label: "Команды из корня go-prep",
          text: "mkdir -p docker && cd docker\n# положи сюда main.go, go.mod и check.sh из раздела «Сервис и проверка»\ndocker version\ngo run .            # в другом окне: curl localhost:8080/version\n\n# напиши Dockerfile и проверь его\nsh check.sh df1"
        }
      },
      {
        id: "svc",
        title: "Сервис и проверка",
        paragraphs: [
          "У сервиса две пробы, версия, медленный запрос на две секунды и адрес `/image`: он говорит, что процесс получил от образа, — сертификаты, часовые пояса, `/tmp`, пользователя."
        ],
        files: [
          {
            name: "main.go",
            code: "// The service of the Docker katas: two probes, its version, a report on what the image gives to the process,\n// a slow request, a health check of its own and a graceful stop.\npackage main\n\nimport (\n\t\"context\"\n\t\"crypto/x509\"\n\t\"encoding/json\"\n\t\"errors\"\n\t\"fmt\"\n\t\"log\"\n\t\"net/http\"\n\t\"os\"\n\t\"os/signal\"\n\t\"syscall\"\n\t\"time\"\n)\n\nvar version = \"dev\" // set by -ldflags \"-X main.version=1.2.3\"\n\nfunc main() {\n\tif len(os.Args) > 1 && os.Args[1] == \"healthcheck\" {\n\t\tif err := healthcheck(); err != nil {\n\t\t\tfmt.Fprintln(os.Stderr, err)\n\t\t\tos.Exit(1)\n\t\t}\n\t\treturn\n\t}\n\tif err := serve(); err != nil {\n\t\tlog.Fatal(err)\n\t}\n}\n\nfunc serve() error {\n\tctx, stop := signal.NotifyContext(context.Background(), syscall.SIGTERM, os.Interrupt)\n\tdefer stop()\n\n\tmux := http.NewServeMux()\n\tmux.HandleFunc(\"GET /healthz\", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, \"ok\") })\n\tmux.HandleFunc(\"GET /readyz\", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, \"ready\") })\n\tmux.HandleFunc(\"GET /version\", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, version) })\n\tmux.HandleFunc(\"GET /slow\", func(w http.ResponseWriter, _ *http.Request) {\n\t\ttime.Sleep(2 * time.Second)\n\t\tfmt.Fprintln(w, \"done\")\n\t})\n\tmux.HandleFunc(\"GET /image\", imageReport)\n\n\tserver := &http.Server{Addr: \":8080\", Handler: mux, ReadHeaderTimeout: 5 * time.Second}\n\tfailed := make(chan error, 1)\n\tgo func() { failed <- server.ListenAndServe() }()\n\tlog.Printf(\"version %s, pid %d, listening on %s\", version, os.Getpid(), server.Addr)\n\n\tselect {\n\tcase err := <-failed:\n\t\treturn err\n\tcase <-ctx.Done():\n\t}\n\tlog.Print(\"SIGTERM: finishing current requests\")\n\ttimeout, cancel := context.WithTimeout(context.Background(), 8*time.Second)\n\tdefer cancel()\n\tif err := server.Shutdown(timeout); err != nil {\n\t\treturn fmt.Errorf(\"shutdown: %w\", err)\n\t}\n\tlog.Print(\"stopped cleanly\")\n\treturn nil\n}\n\n// healthcheck is what HEALTHCHECK runs: the image has neither a shell nor curl.\nfunc healthcheck() error {\n\tclient := http.Client{Timeout: 2 * time.Second}\n\tresp, err := client.Get(\"http://127.0.0.1:8080/readyz\")\n\tif err != nil {\n\t\treturn err\n\t}\n\tdefer resp.Body.Close()\n\tif resp.StatusCode != http.StatusOK {\n\t\treturn fmt.Errorf(\"readyz: %s\", resp.Status)\n\t}\n\treturn nil\n}\n\n// imageReport says what the process gets from the image: \"ok\" or the error it would meet in production.\nfunc imageReport(w http.ResponseWriter, _ *http.Request) {\n\treport := map[string]string{\n\t\t\"time zones\":        result(timeZones()),\n\t\t\"CA certificates\":   result(certificates()),\n\t\t\"temporary files\":   result(temporaryFile()),\n\t\t\"runs without root\": result(notRoot()),\n\t}\n\tw.Header().Set(\"Content-Type\", \"application/json\")\n\tencoder := json.NewEncoder(w)\n\tencoder.SetIndent(\"\", \"  \")\n\t_ = encoder.Encode(report)\n}\n\nfunc result(err error) string {\n\tif err != nil {\n\t\treturn err.Error()\n\t}\n\treturn \"ok\"\n}\n\nfunc timeZones() error {\n\t_, err := time.LoadLocation(\"Asia/Tokyo\")\n\treturn err\n}\n\nfunc certificates() error {\n\tpool, err := x509.SystemCertPool()\n\tif err != nil {\n\t\treturn err\n\t}\n\tif pool.Equal(x509.NewCertPool()) {\n\t\treturn errors.New(\"no certificates: every HTTPS request will fail\")\n\t}\n\treturn nil\n}\n\nfunc temporaryFile() error {\n\tfile, err := os.CreateTemp(\"\", \"kata\")\n\tif err != nil {\n\t\treturn err\n\t}\n\tdefer os.Remove(file.Name())\n\treturn file.Close()\n}\n\nfunc notRoot() error {\n\tif uid := os.Getuid(); uid == 0 {\n\t\treturn errors.New(\"the process is root (uid 0)\")\n\t}\n\treturn nil\n}"
          },
          {
            name: "go.mod",
            code: "module example.com/katasvc\n\ngo 1.24"
          },
          {
            name: "check.sh",
            code: "#!/bin/sh\n# Проверка кат Docker: sh check.sh <ката> [файл]\n#   каты: df1 df7 df9 df5 df4 df3\n#   файл: твой Dockerfile, у df9 — твой .dockerignore; без него берутся ./Dockerfile и ./.dockerignore\n# Собирает образ, смотрит в него, запускает контейнер и останавливает. Контейнер и временную папку убирает за собой,\n# образ katasvc-check:<ката> остаётся: в него полезно заглянуть.\nset -u\n# Новый Docker кладёт в образ сведения о сборке с её временем. Без них одинаковая сборка даёт один и тот же ID — его сверяет df9.\nexport BUILDX_NO_DEFAULT_ATTESTATIONS=1\n\nkata=${1:-}\nimage=katasvc-check:$kata\nbox=katasvc-check\nport=${PORT:-18080}\nfailed=0\ntmp=\n\nok() { printf '  ✓ %s\\n' \"$1\"; }\nno() { printf '  ✗ %s\\n' \"$1\"; failed=$((failed + 1)); }\nstop_here() { printf '  ✗ %s\\n' \"$1\"; exit 1; }\n\ncleanup() {\n  docker rm -f \"$box\" >/dev/null 2>&1\n  if [ -n \"$tmp\" ]; then rm -r \"$tmp\"; fi\n}\ntrap cleanup EXIT\n\nbuild() { # build [аргументы docker build]\n  log=$(docker build -q -f \"$file\" -t \"$image\" \"$@\" . 2>&1) || { printf '%s\\n' \"$log\" | tail -15; stop_here \"образ не собрался\"; }\n  ok \"образ собрался\"\n}\n\nfield() { docker image inspect \"$image\" --format \"$1\"; }\n\nsmall() { # small <МБ>\n  size=$(($(field '{{.Size}}') / 1000000))\n  if [ \"$size\" -lt \"$1\" ]; then ok \"образ $size МБ\"; else no \"образ $size МБ: для одного бинаря это много — в нём остался компилятор или целая система\"; fi\n}\n\nnot_root() {\n  case \"$(field '{{.Config.User}}')\" in\n    '' | 0 | 0:* | root | root:*) no \"процесс работает от root\" ;;\n    *) ok \"процесс работает не от root\" ;;\n  esac\n}\n\nexec_form() {\n  start=$(field '{{json .Config.Entrypoint}}')\n  if [ \"$start\" = null ]; then start=$(field '{{json .Config.Cmd}}'); fi\n  case \"$start\" in\n    null) no \"нет ни ENTRYPOINT, ни CMD\" ;;\n    '[\"/bin/sh\",\"-c\"'*) no \"сервис запускает строка для оболочки: первым процессом может стать /bin/sh\" ;;\n    *) ok \"сервис запускается в exec-форме\" ;;\n  esac\n}\n\nno_shell() {\n  if docker run --rm --entrypoint /bin/sh \"$image\" -c true >/dev/null 2>&1; then no \"в образе есть /bin/sh: взломавшему сервис будет чем пользоваться\"; else ok \"в образе нет оболочки\"; fi\n}\n\nget() { curl -fsS -m 5 \"http://127.0.0.1:$port$1\"; }\n\nstart() {\n  docker rm -f \"$box\" >/dev/null 2>&1\n  docker run -d --name \"$box\" -p \"127.0.0.1:$port:8080\" \"$image\" >/dev/null || stop_here \"контейнер не запустился\"\n  tries=0\n  until get /healthz >/dev/null 2>&1; do\n    tries=$((tries + 1))\n    if [ \"$tries\" -gt 50 ]; then docker logs \"$box\" 2>&1 | tail -5; stop_here \"сервис не ответил на /healthz за 10 секунд\"; fi\n    sleep 0.2\n  done\n  ok \"сервис отвечает на /healthz\"\n}\n\nfrom_image() { # что процесс получил от образа: сертификаты, часовые пояса, /tmp, пользователь\n  report=$(get /image) || stop_here \"сервис не ответил на /image\"\n  bad=$(printf '%s\\n' \"$report\" | grep '\": \"' | grep -v '\": \"ok\"' | tr -d '\"' | sed 's/^ *//; s/,$//')\n  if [ -z \"$bad\" ]; then ok \"сертификаты, часовые пояса, /tmp и пользователь на месте\"; return; fi\n  while IFS= read -r line; do no \"$line\"; done <<EOF\n$bad\nEOF\n}\n\nstops() {\n  began=$(date +%s)\n  docker stop \"$box\" >/dev/null\n  took=$(($(date +%s) - began))\n  code=$(docker inspect \"$box\" --format '{{.State.ExitCode}}')\n  if [ \"$took\" -lt 6 ] && [ \"$code\" = 0 ] && docker logs \"$box\" 2>&1 | grep -q 'stopped cleanly'; then ok \"остановился сам за $took с, код выхода 0\"; return; fi\n  no \"docker stop занял $took с, код выхода $code (137 — убит SIGKILL): SIGTERM до сервиса не дошёл\"\n}\n\ndockerfile() { file=${1:-Dockerfile}; if [ ! -f \"$file\" ]; then stop_here \"нет файла $file\"; fi; }\n\necho \"Ката $kata\"\ncase \"$kata\" in\n  df1)\n    dockerfile \"${2:-}\"; build; small 20; not_root; exec_form; no_shell; start; from_image; stops ;;\n  df7)\n    dockerfile \"${2:-}\"; build --build-arg VERSION=1.4.2; start\n    got=$(get /version); if [ \"$got\" = 1.4.2 ]; then ok \"версия из --build-arg попала в бинарь\"; else no \"сервис называет себя «${got}», а собирали 1.4.2\"; fi\n    build; start; got=$(get /version); if [ \"$got\" = dev ]; then ok \"без --build-arg версия — dev\"; else no \"без --build-arg сервис называет себя «${got}», а не dev\"; fi ;;\n  df9)\n    file=${2:-.dockerignore}; if [ ! -f \"$file\" ]; then stop_here \"нет файла $file\"; fi\n    tmp=$(mktemp -d); mkdir -p \"$tmp/.git\" \"$tmp/bin\" \"$tmp/deploy\"\n    cp main.go go.mod \"$tmp/\"; cp \"$file\" \"$tmp/.dockerignore\"\n    echo ref >\"$tmp/.git/HEAD\"; echo old >\"$tmp/bin/katasvc\"; echo PASSWORD=x >\"$tmp/.env\"; echo PASSWORD=x >\"$tmp/deploy/prod.env\"; echo text >\"$tmp/README.md\"\n    printf 'FROM alpine:3.22\\nCOPY . /context\\nCMD [\"find\", \"/context\", \"-type\", \"f\"]\\n' >\"$tmp/probe.Dockerfile\"\n    probe() { docker build -q -t \"$image\" -f \"$tmp/probe.Dockerfile\" \"$tmp\" 2>/dev/null | tail -1; }\n    first=$(probe); if [ -z \"$first\" ]; then stop_here \"контекст не собрался\"; fi\n    files=$(docker run --rm \"$image\")\n    for part in .git/ bin/ .env deploy/prod.env; do\n      if printf '%s\\n' \"$files\" | grep -q \"^/context/$part\"; then no \"в сборку попадает $part\"; else ok \"$part в сборку не попадает\"; fi\n    done\n    for part in main.go go.mod; do\n      if printf '%s\\n' \"$files\" | grep -q \"^/context/$part\\$\"; then ok \"$part на месте\"; else no \"$part не попал в сборку: собирать нечего\"; fi\n    done\n    echo changed >\"$tmp/README.md\"; echo PASSWORD=y >\"$tmp/.env\"\n    if [ \"$(probe)\" = \"$first\" ]; then ok \"правка README и .env не сбрасывает кэш COPY . .\"; else no \"правка README или .env пересобирает всё после COPY . .\"; fi ;;\n  df5)\n    dockerfile \"${2:-}\"; build\n    case \"$(field '{{json .Config.Healthcheck}}')\" in\n      null) stop_here \"HEALTHCHECK не задан\" ;;\n      *'\"CMD-SHELL\"'*) no \"HEALTHCHECK в shell-форме, а /bin/sh в образе нет\" ;;\n      *) ok \"HEALTHCHECK в exec-форме\" ;;\n    esac\n    no_shell; start; tries=0; health=starting\n    while [ \"$health\" = starting ] && [ \"$tries\" -lt 60 ]; do sleep 1; tries=$((tries + 1)); health=$(docker inspect \"$box\" --format '{{.State.Health.Status}}'); done\n    if [ \"$health\" = healthy ]; then ok \"healthy через $tries с\"; else no \"состояние $health: $(docker inspect \"$box\" --format '{{(index .State.Health.Log 0).Output}}' | tr '\\n' ' ' | cut -c1-160)\"; fi ;;\n  df4)\n    dockerfile \"${2:-}\"; build; start; stops ;;\n  df3)\n    dockerfile \"${2:-}\"\n    if grep -i '^ *FROM ' \"$file\" | tail -1 | grep -q -i -E 'FROM +scratch( +AS +[^ ]+)? *$'; then ok \"финальный этап — scratch\"; else no \"финальный этап — не scratch\"; fi\n    build; small 12; no_shell; start; from_image; stops ;;\n  *)\n    echo \"какая ката? df1 df7 df9 df5 df4 df3\"; exit 2 ;;\nesac\n\nif [ \"$failed\" -eq 0 ]; then echo \"Готово: всё сошлось\"; else echo \"Не сошлось: $failed\"; exit 1; fi"
          }
        ]
      },
      {
        id: "df1",
        title: "DF1. Многоэтапная сборка",
        paragraphs: [
          "Напиши `Dockerfile`: сборка в `golang:1.27-alpine`, финальный образ — distroless static. Проверка — `sh check.sh df1`."
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/svc .\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/svc /svc\nUSER nonroot:nonroot\nEXPOSE 8080\nENTRYPOINT [\"/svc\"]"
          }
        ]
      },
      {
        id: "df7",
        title: "DF7. Версия в бинаре",
        paragraphs: [
          "Сервис хранит версию в `main.version`. Передай её через `--build-arg VERSION=1.4.2`; без аргумента должно остаться `dev`. Проверка — `sh check.sh df7`."
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nARG VERSION=dev\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w -X main.version=$VERSION\" -o /out/svc .\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/svc /svc\nUSER nonroot:nonroot\nEXPOSE 8080\nENTRYPOINT [\"/svc\"]"
          }
        ]
      },
      {
        id: "df9",
        title: "DF9. .dockerignore",
        paragraphs: [
          "Напиши `.dockerignore`. Проверка — `sh check.sh df9`: она берёт твой файл, кладёт рядом `.git`, `bin/`, `.env`, `deploy/prod.env` и README и смотрит, что доехало до сборки."
        ],
        solution: [
          {
            name: ".dockerignore",
            code: ".git\nbin/\n**/*.env\n*.md\n*.Dockerfile\nDockerfile"
          }
        ]
      },
      {
        id: "df3",
        title: "DF3. scratch",
        paragraphs: [
          "Возьми файл из DF1 и замени distroless на `scratch`. Сначала контейнер не запустится вовсе — прочитай почему. Потом посмотри на `/image`: сервис назовёт всё, чего ему не хватает. Верни это. Проверка — `sh check.sh df3`."
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -tags timetzdata -trimpath -ldflags=\"-s -w\" -o /out/svc . \\\n && mkdir /out/tmp\n\nFROM scratch\nCOPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt\nCOPY --from=build --chown=65532:65532 /out/tmp /tmp\nCOPY --from=build /out/svc /svc\nUSER 65532:65532\nEXPOSE 8080\nENTRYPOINT [\"/svc\"]"
          }
        ]
      },
      {
        id: "df4",
        title: "DF4. Остановка без SIGKILL",
        paragraphs: [
          "Начни с этих двух файлов: сервис работает, но `docker stop` ждёт 10 секунд. Сделай скрипт исполняемым (`chmod +x entrypoint.sh`), запусти `sh check.sh df4` и найди причину. Правка — в одно слово, но сначала объясни её."
        ],
        files: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/svc .\n\nFROM alpine:3.22\nCOPY --from=build /out/svc /svc\nCOPY entrypoint.sh /entrypoint.sh\nUSER 65532:65532\nEXPOSE 8080\nENTRYPOINT [\"/entrypoint.sh\"]"
          },
          {
            name: "entrypoint.sh",
            code: "#!/bin/sh\necho \"starting katasvc as $(id -u)\"\n/svc \"$@\""
          }
        ],
        solution: [
          {
            name: "entrypoint.sh",
            code: "#!/bin/sh\necho \"starting katasvc as $(id -u)\"\nexec /svc \"$@\""
          }
        ]
      },
      {
        id: "df5",
        title: "DF5. Healthcheck",
        paragraphs: [
          "Добавь к файлу из DF1 проверку здоровья. Сервис умеет проверять себя сам: `/svc healthcheck` ходит на `/readyz` и возвращает код 0 или 1. Проверка — `sh check.sh df5`."
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/svc .\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/svc /svc\nUSER nonroot:nonroot\nEXPOSE 8080\nHEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=3 CMD [\"/svc\", \"healthcheck\"]\nENTRYPOINT [\"/svc\"]"
          }
        ]
      }
    ]
  },
  "compose-katas": {
    title: "Каты на Compose: сервис с базой, проверка, эталоны",
    intro: [
      "Файлы для блока Compose трека «Docker для Go-сервиса». Сервис хранит заметки в PostgreSQL, Dockerfile для него уже написан. Ты пишешь `compose.yaml`; эталоны свёрнуты.",
      "Все файлы проверены на живом Docker: каждый эталон проходит `check-compose.sh`, а неправильные варианты из шагов он отвергает."
    ],
    sections: [
      {
        id: "run",
        title: "Как запустить",
        paragraphs: [
          "Папка `compose` в твоём go-prep — отдельный модуль. Проверка поднимает стек отдельным проектом `kata-compose` и убирает его вместе с томами; остальные контейнеры не трогает. Порт 8080 должен быть свободен.",
          "Папка должна лежать внутри домашнего каталога: виртуальная машина colima видит только его, и файл из `/tmp` в контейнере окажется пустым каталогом."
        ],
        code: {
          label: "Команды из корня go-prep",
          text: "mkdir -p compose/migrations && cd compose\n# положи сюда файлы из раздела «Сервис с базой», 001_notes.sql — в migrations/\n# .dockerignore браузер сохраняет без точки, верни её: mv dockerignore .dockerignore\ngo vet ./...\n\n# напиши compose.yaml: сервисы называются postgres, app, а с DC4 — ещё migrate\nsh check-compose.sh dc1"
        }
      },
      {
        id: "svc",
        title: "Сервис с базой",
        paragraphs: [
          "Один бинарь, три команды: `serve`, `migrate` и `healthcheck`. Адрес базы — в `DATABASE_URL`; пароль можно передать файлом через `DATABASE_PASSWORD_FILE`. `/report` отвечает 15 секунд, остановка в коде ждёт до 20."
        ],
        files: [
          {
            name: "main.go",
            code: "// The service of the Compose katas: notes in PostgreSQL. One binary with three commands: serve (default), migrate and\n// healthcheck.\npackage main\n\nimport (\n\t\"context\"\n\t\"embed\"\n\t\"encoding/json\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io/fs\"\n\t\"log\"\n\t\"net/http\"\n\t\"net/url\"\n\t\"os\"\n\t\"os/signal\"\n\t\"sort\"\n\t\"strings\"\n\t\"syscall\"\n\t\"time\"\n\n\t\"github.com/jackc/pgx/v5\"\n\t\"github.com/jackc/pgx/v5/pgxpool\"\n)\n\n//go:embed migrations/*.sql\nvar migrations embed.FS\n\nfunc main() {\n\tcommand := \"serve\"\n\tif len(os.Args) > 1 {\n\t\tcommand = os.Args[1]\n\t}\n\tcommands := map[string]func() error{\"serve\": serve, \"migrate\": migrate, \"healthcheck\": healthcheck}\n\trun, ok := commands[command]\n\tif !ok {\n\t\tlog.Fatalf(\"unknown command %q: serve, migrate or healthcheck\", command)\n\t}\n\tif err := run(); err != nil {\n\t\tlog.Fatalf(\"%s: %v\", command, err)\n\t}\n}\n\n// databaseURL puts the password from DATABASE_PASSWORD_FILE into DATABASE_URL, so that the environment holds no secret.\nfunc databaseURL() (string, error) {\n\traw := os.Getenv(\"DATABASE_URL\")\n\tif raw == \"\" {\n\t\treturn \"\", errors.New(\"DATABASE_URL is not set\")\n\t}\n\tpath := os.Getenv(\"DATABASE_PASSWORD_FILE\")\n\tif path == \"\" {\n\t\treturn raw, nil\n\t}\n\taddress, err := url.Parse(raw)\n\tif err != nil {\n\t\treturn \"\", errors.New(\"DATABASE_URL is not a URL\")\n\t}\n\tpassword, err := os.ReadFile(path)\n\tif err != nil {\n\t\treturn \"\", err\n\t}\n\taddress.User = url.UserPassword(address.User.Username(), strings.TrimSpace(string(password)))\n\treturn address.String(), nil\n}\n\nfunc serve() error {\n\tctx, stop := signal.NotifyContext(context.Background(), syscall.SIGTERM, os.Interrupt)\n\tdefer stop()\n\n\taddress, err := databaseURL()\n\tif err != nil {\n\t\treturn err\n\t}\n\tpool, err := pgxpool.New(ctx, address)\n\tif err != nil {\n\t\treturn err\n\t}\n\tdefer pool.Close()\n\tif err := pool.Ping(ctx); err != nil {\n\t\treturn fmt.Errorf(\"database is not available: %w\", err)\n\t}\n\n\tmux := http.NewServeMux()\n\tmux.HandleFunc(\"GET /healthz\", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, \"ok\") })\n\tmux.HandleFunc(\"GET /readyz\", func(w http.ResponseWriter, r *http.Request) {\n\t\tctx, cancel := context.WithTimeout(r.Context(), time.Second)\n\t\tdefer cancel()\n\t\tif err := pool.Ping(ctx); err != nil {\n\t\t\thttp.Error(w, \"no database\", http.StatusServiceUnavailable)\n\t\t\treturn\n\t\t}\n\t\tfmt.Fprintln(w, \"ready\")\n\t})\n\tmux.HandleFunc(\"GET /notes\", func(w http.ResponseWriter, r *http.Request) { listNotes(w, r, pool) })\n\tmux.HandleFunc(\"POST /notes\", func(w http.ResponseWriter, r *http.Request) { addNote(w, r, pool) })\n\tmux.HandleFunc(\"GET /report\", func(w http.ResponseWriter, _ *http.Request) { // a request that takes 15 seconds\n\t\ttime.Sleep(15 * time.Second)\n\t\tfmt.Fprintln(w, \"report is ready\")\n\t})\n\n\tserver := &http.Server{Addr: \":8080\", Handler: mux, ReadHeaderTimeout: 5 * time.Second}\n\tfailed := make(chan error, 1)\n\tgo func() { failed <- server.ListenAndServe() }()\n\tlog.Print(\"serving on :8080\")\n\n\tselect {\n\tcase err := <-failed:\n\t\treturn err\n\tcase <-ctx.Done():\n\t}\n\tlog.Print(\"SIGTERM: finishing current requests, up to 20s\")\n\ttimeout, cancel := context.WithTimeout(context.Background(), 20*time.Second)\n\tdefer cancel()\n\tif err := server.Shutdown(timeout); err != nil {\n\t\treturn fmt.Errorf(\"shutdown: %w\", err)\n\t}\n\tlog.Print(\"stopped cleanly\")\n\treturn nil\n}\n\nfunc listNotes(w http.ResponseWriter, r *http.Request, pool *pgxpool.Pool) {\n\trows, _ := pool.Query(r.Context(), \"SELECT text FROM notes ORDER BY id\")\n\tnotes, err := pgx.CollectRows(rows, pgx.RowTo[string])\n\tif err != nil {\n\t\tlog.Printf(\"list notes: %v\", err)\n\t\thttp.Error(w, \"cannot read notes\", http.StatusInternalServerError)\n\t\treturn\n\t}\n\tw.Header().Set(\"Content-Type\", \"application/json\")\n\t_ = json.NewEncoder(w).Encode(notes)\n}\n\nfunc addNote(w http.ResponseWriter, r *http.Request, pool *pgxpool.Pool) {\n\ttext := r.URL.Query().Get(\"text\")\n\tif text == \"\" {\n\t\thttp.Error(w, \"text is empty\", http.StatusBadRequest)\n\t\treturn\n\t}\n\tif _, err := pool.Exec(r.Context(), \"INSERT INTO notes (text) VALUES ($1)\", text); err != nil {\n\t\tlog.Printf(\"add note: %v\", err)\n\t\thttp.Error(w, \"cannot save the note\", http.StatusInternalServerError)\n\t\treturn\n\t}\n\tw.WriteHeader(http.StatusCreated)\n}\n\n// migrate applies the files of migrations/ in the order of their names; every file is safe to run again.\nfunc migrate() error {\n\tctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)\n\tdefer cancel()\n\taddress, err := databaseURL()\n\tif err != nil {\n\t\treturn err\n\t}\n\tconn, err := pgx.Connect(ctx, address)\n\tif err != nil {\n\t\treturn err\n\t}\n\tdefer conn.Close(ctx)\n\tfiles, err := fs.Glob(migrations, \"migrations/*.sql\")\n\tif err != nil {\n\t\treturn err\n\t}\n\tsort.Strings(files)\n\tfor _, file := range files {\n\t\tsql, err := migrations.ReadFile(file)\n\t\tif err != nil {\n\t\t\treturn err\n\t\t}\n\t\tif _, err := conn.Exec(ctx, string(sql)); err != nil {\n\t\t\treturn fmt.Errorf(\"%s: %w\", file, err)\n\t\t}\n\t\tlog.Printf(\"applied %s\", file)\n\t}\n\treturn nil\n}\n\nfunc healthcheck() error {\n\tclient := http.Client{Timeout: 2 * time.Second}\n\tresp, err := client.Get(\"http://127.0.0.1:8080/readyz\")\n\tif err != nil {\n\t\treturn err\n\t}\n\tdefer resp.Body.Close()\n\tif resp.StatusCode != http.StatusOK {\n\t\treturn fmt.Errorf(\"readyz: %s\", resp.Status)\n\t}\n\treturn nil\n}"
          },
          {
            name: "go.mod",
            code: "module example.com/katanotes\n\ngo 1.24.0\n\nrequire github.com/jackc/pgx/v5 v5.8.0\n\nrequire (\n\tgithub.com/jackc/pgpassfile v1.0.0 // indirect\n\tgithub.com/jackc/pgservicefile v0.0.0-20240606120523-5a60cdf6a761 // indirect\n\tgithub.com/jackc/puddle/v2 v2.2.2 // indirect\n\tgolang.org/x/sync v0.17.0 // indirect\n\tgolang.org/x/text v0.29.0 // indirect\n)"
          },
          {
            name: "go.sum",
            code: "github.com/davecgh/go-spew v1.1.0/go.mod h1:J7Y8YcW2NihsgmVo/mv3lAwl/skON4iLHjSsI+c5H38=\ngithub.com/davecgh/go-spew v1.1.1 h1:vj9j/u1bqnvCEfJOwUhtlOARqs3+rkHYY13jYWTU97c=\ngithub.com/davecgh/go-spew v1.1.1/go.mod h1:J7Y8YcW2NihsgmVo/mv3lAwl/skON4iLHjSsI+c5H38=\ngithub.com/jackc/pgpassfile v1.0.0 h1:/6Hmqy13Ss2zCq62VdNG8tM1wchn8zjSGOBJ6icpsIM=\ngithub.com/jackc/pgpassfile v1.0.0/go.mod h1:CEx0iS5ambNFdcRtxPj5JhEz+xB6uRky5eyVu/W2HEg=\ngithub.com/jackc/pgservicefile v0.0.0-20240606120523-5a60cdf6a761 h1:iCEnooe7UlwOQYpKFhBabPMi4aNAfoODPEFNiAnClxo=\ngithub.com/jackc/pgservicefile v0.0.0-20240606120523-5a60cdf6a761/go.mod h1:5TJZWKEWniPve33vlWYSoGYefn3gLQRzjfDlhSJ9ZKM=\ngithub.com/jackc/pgx/v5 v5.8.0 h1:TYPDoleBBme0xGSAX3/+NujXXtpZn9HBONkQC7IEZSo=\ngithub.com/jackc/pgx/v5 v5.8.0/go.mod h1:QVeDInX2m9VyzvNeiCJVjCkNFqzsNb43204HshNSZKw=\ngithub.com/jackc/puddle/v2 v2.2.2 h1:PR8nw+E/1w0GLuRFSmiioY6UooMp6KJv0/61nB7icHo=\ngithub.com/jackc/puddle/v2 v2.2.2/go.mod h1:vriiEXHvEE654aYKXXjOvZM39qJ0q+azkZFrfEOc3H4=\ngithub.com/pmezard/go-difflib v1.0.0 h1:4DBwDE0NGyQoBHbLQYPwSUPoCMWR5BEzIk/f1lZbAQM=\ngithub.com/pmezard/go-difflib v1.0.0/go.mod h1:iKH77koFhYxTK1pcRnkKkqfTogsbg7gZNVY4sRDYZ/4=\ngithub.com/stretchr/objx v0.1.0/go.mod h1:HFkY916IF+rwdDfMAkV7OtwuqBVzrE8GR6GFx+wExME=\ngithub.com/stretchr/testify v1.3.0/go.mod h1:M5WIy9Dh21IEIfnGCwXGc5bZfKNJtfHm1UVUgZn+9EI=\ngithub.com/stretchr/testify v1.7.0/go.mod h1:6Fq8oRcR53rry900zMqJjRRixrwX3KX962/h/Wwjteg=\ngithub.com/stretchr/testify v1.11.1 h1:7s2iGBzp5EwR7/aIZr8ao5+dra3wiQyKjjFuvgVKu7U=\ngithub.com/stretchr/testify v1.11.1/go.mod h1:wZwfW3scLgRK+23gO65QZefKpKQRnfz6sD981Nm4B6U=\ngolang.org/x/sync v0.17.0 h1:l60nONMj9l5drqw6jlhIELNv9I0A4OFgRsG9k2oT9Ug=\ngolang.org/x/sync v0.17.0/go.mod h1:9KTHXmSnoGruLpwFjVSX0lNNA75CykiMECbovNTZqGI=\ngolang.org/x/text v0.29.0 h1:1neNs90w9YzJ9BocxfsQNHKuAT4pkghyXc4nhZ6sJvk=\ngolang.org/x/text v0.29.0/go.mod h1:7MhJOA9CD2qZyOKYazxdYMF85OwPdEr9jTtBpO7ydH4=\ngopkg.in/check.v1 v0.0.0-20161208181325-20d25e280405/go.mod h1:Co6ibVJAznAaIkqp8huTwlJQCZ016jof/cbN4VW5Yz0=\ngopkg.in/yaml.v3 v3.0.0-20200313102051-9f266ea9e77c/go.mod h1:K4uyk7z7BCEPqu6E+C64Yfv1cQ7kz7rIZviUmN+EgEM=\ngopkg.in/yaml.v3 v3.0.1 h1:fxVm/GzAzEWqLHuvctI91KS9hhNmmWOoWu0XTYJS7CA=\ngopkg.in/yaml.v3 v3.0.1/go.mod h1:K4uyk7z7BCEPqu6E+C64Yfv1cQ7kz7rIZviUmN+EgEM="
          },
          {
            name: "001_notes.sql",
            code: "CREATE TABLE IF NOT EXISTS notes (\n    id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    text text NOT NULL\n);"
          },
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/notes .\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/notes /notes\nUSER nonroot:nonroot\nEXPOSE 8080\nENTRYPOINT [\"/notes\"]"
          },
          {
            name: ".dockerignore",
            code: "compose*.yaml\n*.md\n.env\nsecrets/"
          },
          {
            name: "check-compose.sh",
            code: "#!/bin/sh\n# Проверка кат Compose: sh check-compose.sh <ката> [файл]\n#   каты: dc1 dc3 dc4 dc5 dc9 dc8\n#   файл: твой compose-файл, по умолчанию compose.yaml; сервисы в нём называются postgres, app и migrate\n# Поднимает стек отдельным проектом kata-compose, проверяет его и убирает вместе с томами. Чужие проекты не трогает.\nset -u\n\nkata=${1:-}\nfile=${2:-compose.yaml}\nextra=\nfailed=0\noverride=.check-compose.override.yaml\n\nok() { printf '  ✓ %s\\n' \"$1\"; }\nno() { printf '  ✗ %s\\n' \"$1\"; failed=$((failed + 1)); }\nstop_here() { printf '  ✗ %s\\n' \"$1\"; exit 1; }\n\ndc() { docker compose -p kata-compose -f \"$file\" ${extra:+-f \"$extra\"} \"$@\"; }\ncleanup() { dc down -v --remove-orphans >/dev/null 2>&1; rm -f \"$override\"; }\n\naddress() {\n  where=$(dc port app 8080 2>/dev/null)\n  case \"$where\" in *:*) echo \"127.0.0.1:${where##*:}\" ;; *) echo \"\" ;; esac\n}\nget() { curl -fsS -m 40 \"http://$(address)$1\" 2>/dev/null; }\n\nup() { dc up -d --build --wait --wait-timeout 90 2>&1; } # вывод нужен, когда не поднялось\nmust_up() {\n  out=$(up) || { printf '%s\\n' \"$out\" | tail -4; dc logs --tail 3 app 2>/dev/null; stop_here \"стек не поднялся: up --wait вернул ошибку\"; }\n  ok \"${1:-up --wait дождался всех сервисов}\"\n  tries=0 # порт на своей машине открывается чуть позже контейнера: в colima его пробрасывает отдельный процесс\n  until get /healthz >/dev/null || [ \"$tries\" -ge 30 ]; do tries=$((tries + 1)); sleep 0.5; done\n}\n\ncontainer() { dc ps -aq \"$1\" 2>/dev/null | head -1; }\nstate() { docker inspect \"$(container \"$1\")\" --format \"$2\" 2>/dev/null; }\n\nhealthy() {\n  for service in postgres app; do\n    case \"$(state \"$service\" '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}')\" in\n      healthy) ok \"$service здоров\" ;;\n      none) no \"у $service нет healthcheck: up --wait ждёт только запуска, а не готовности\" ;;\n      *) no \"$service нездоров\" ;;\n    esac\n  done\n}\n\ncalm_start() { # сервис поднялся с первого раза, а не после падений\n  if [ \"$(state app '{{.RestartCount}}')\" = 0 ] && ! dc logs app 2>&1 | grep -q 'connection refused'; then ok \"app стартовал с первого раза\"; else no \"app стартовал раньше, чем база готова: в его логе connection refused\"; fi\n}\n\nown_port() { # в задании порт открыт только своей машине: «8080:8080» открывает его всей сети\n  case \"$(dc port app 8080 2>/dev/null)\" in\n    127.0.0.1:*) ok \"порт 8080 открыт только своей машине\" ;;\n    \"\" | :0) ;; # не опубликован вовсе: об этом уже сказал /readyz\n    *) no \"порт 8080 открыт всей сети: в задании он на 127.0.0.1\" ;;\n  esac\n}\n\nready() { if get /readyz >/dev/null; then ok \"/readyz отвечает\"; else no \"/readyz не отвечает: порт 8080 сервиса app опубликован?\"; fi; }\n\nif [ ! -f \"$file\" ]; then stop_here \"нет файла $file\"; fi\ntrap cleanup EXIT\necho \"Ката $kata\"\ndc config -q || stop_here \"файл не разбирается\"\ndc down -v --remove-orphans >/dev/null 2>&1\n\ncase \"$kata\" in\n  dc1)\n    must_up; healthy; calm_start; ready; own_port ;;\n  dc3)\n    for try in 1 2 3; do\n      out=$(up) || { dc logs --tail 2 app 2>/dev/null; stop_here \"попытка $try на чистом томе: app не дождался базы\"; }\n      dc down -v >/dev/null 2>&1\n    done\n    ok \"три старта подряд на чистом томе — без ошибок\"; must_up \"и четвёртый\"; calm_start ;;\n  dc4)\n    must_up\n    if [ \"$(state migrate '{{.State.Status}} {{.State.ExitCode}}')\" = \"exited 0\" ]; then ok \"migrate отработал и вышел с кодом 0\"; else no \"сервис migrate не завершился с кодом 0\"; fi\n    if [ \"$(get /notes)\" = '[]' ]; then ok \"таблица на месте: /notes отвечает пустым списком\"; else no \"/notes не отвечает: таблицы нет\"; fi\n    dc down -v >/dev/null 2>&1\n    printf 'services:\\n  migrate:\\n    command: [\"no-such-command\"]\\n' >\"$override\"; extra=$override\n    if up >/dev/null; then no \"миграция упала, а up этого не заметил\"; else ok \"миграция упала — up вернул ошибку\"; fi\n    if [ \"$(state app '{{.State.Running}}')\" = true ]; then no \"app работает поверх базы без таблиц\"; else ok \"app при упавшей миграции не запущен\"; fi ;;\n  dc5)\n    must_up\n    target=$(address); answer=$(mktemp)\n    curl -s -m 60 -o \"$answer\" \"http://$target/report\" & request=$!\n    sleep 1; began=$(date +%s); dc stop app >/dev/null 2>&1; took=$(($(date +%s) - began)); wait \"$request\"; curled=$?\n    code=$(state app '{{.State.ExitCode}}')\n    if [ \"$curled\" = 0 ] && grep -q 'report is ready' \"$answer\"; then ok \"отчёт на 15 секунд дошёл до клиента\"; else no \"отчёт оборвался на полпути (curl: $curled)\"; fi\n    if [ \"$code\" = 0 ]; then ok \"app остановился сам за $took с\"; else no \"app остановлен за $took с, код выхода $code (137 — убит SIGKILL)\"; fi\n    rm -f \"$answer\" ;;\n  dc9)\n    must_up\n    curl -fsS -m 5 -X POST \"http://$(address)/notes?text=remember\" >/dev/null || stop_here \"заметка не сохранилась\"\n    dc down >/dev/null 2>&1; must_up \"после down и up стек снова на ногах\"\n    if get /notes | grep -q remember; then ok \"заметка пережила down и up\"; else no \"после down и up заметки нет: данные жили в анонимном томе\"; fi\n    dc down -v >/dev/null 2>&1; must_up \"после down -v — тоже\"\n    if [ \"$(get /notes)\" = '[]' ]; then ok \"down -v стёр данные вместе с томом\"; else no \"после down -v данные остались\"; fi ;;\n  dc8)\n    secret=secrets/db_password.txt\n    if [ ! -s \"$secret\" ]; then stop_here \"нет файла $secret: положи в него пароль базы\"; fi\n    word=$(tr -d '\\n' <\"$secret\")\n    # короткое слово вроде notes или password есть в файле и само по себе: проверка приняла бы его за пароль\n    if [ \"${#word}\" -lt 12 ]; then stop_here \"пароль короче 12 знаков, проверка спутает его с другими словами. Придумай новый: openssl rand -hex 16 >$secret\"; fi\n    must_up; ready\n    for service in postgres app; do\n      if docker inspect \"$(container \"$service\")\" | grep -q -F -- \"$word\"; then no \"пароль виден в docker inspect у $service\"; else ok \"в docker inspect у $service пароля нет\"; fi\n    done\n    if dc config | grep -q -F -- \"$word\"; then no \"пароль виден в docker compose config\"; else ok \"в docker compose config пароля нет\"; fi ;;\n  *)\n    echo \"какая ката? dc1 dc3 dc4 dc5 dc9 dc8\"; exit 2 ;;\nesac\n\nif [ \"$failed\" -eq 0 ]; then echo \"Готово: всё сошлось\"; else echo \"Не сошлось: $failed\"; exit 1; fi"
          }
        ]
      },
      {
        id: "dc1",
        title: "DC1. Сервис и PostgreSQL",
        paragraphs: [
          "Напиши `compose.yaml`: `postgres:17-alpine` и `app` из этой папки, порт 8080 — на `127.0.0.1`. У обоих healthcheck, app ждёт здоровую базу. `/notes` пока отвечает ошибкой 500: таблица появится в DC4."
        ],
        solution: [
          {
            name: "compose.yaml",
            code: "services:\n  postgres:\n    image: postgres:17-alpine\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD: notes\n      POSTGRES_DB: notes\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -h 127.0.0.1 -U notes\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30\n\n  app:\n    build: .\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    ports:\n      - \"127.0.0.1:8080:8080\"\n    healthcheck:\n      test: [\"CMD\", \"/notes\", \"healthcheck\"]\n      interval: 2s\n      timeout: 3s\n      retries: 15\n    depends_on:\n      postgres:\n        condition: service_healthy"
          }
        ]
      },
      {
        id: "dc3",
        title: "DC3. База здорова раньше времени",
        paragraphs: [
          "Начни с этих двух файлов. Скрипт инициализации работает четыре секунды, и на чистом томе app падает, хотя база уже `healthy`. Правка — в одной строке healthcheck."
        ],
        files: [
          {
            name: "compose.yaml",
            code: "services:\n  postgres:\n    image: postgres:17-alpine\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD: notes\n      POSTGRES_DB: notes\n    volumes:\n      - ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U notes\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30\n\n  app:\n    build: .\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    ports:\n      - \"127.0.0.1:8080:8080\"\n    healthcheck:\n      test: [\"CMD\", \"/notes\", \"healthcheck\"]\n      interval: 2s\n      timeout: 3s\n      retries: 15\n    depends_on:\n      postgres:\n        condition: service_healthy"
          },
          {
            name: "init.sql",
            code: "-- Runs once, while the data directory is empty: the server already accepts connections, but only through its socket.\nCREATE ROLE report LOGIN PASSWORD 'report';\nSELECT pg_sleep(4);\nGRANT CONNECT ON DATABASE notes TO report;"
          }
        ],
        solution: [
          {
            name: "compose.yaml",
            code: "services:\n  postgres:\n    image: postgres:17-alpine\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD: notes\n      POSTGRES_DB: notes\n    volumes:\n      - ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -h 127.0.0.1 -U notes\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30\n\n  app:\n    build: .\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    ports:\n      - \"127.0.0.1:8080:8080\"\n    healthcheck:\n      test: [\"CMD\", \"/notes\", \"healthcheck\"]\n      interval: 2s\n      timeout: 3s\n      retries: 15\n    depends_on:\n      postgres:\n        condition: service_healthy"
          }
        ]
      },
      {
        id: "dc4",
        title: "DC4. Миграция",
        paragraphs: [
          "Добавь к DC1 сервис `migrate`: тот же образ, команда `migrate`. app стартует, только когда миграция закончилась успешно."
        ],
        solution: [
          {
            name: "compose.yaml",
            code: "services:\n  postgres:\n    image: postgres:17-alpine\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD: notes\n      POSTGRES_DB: notes\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -h 127.0.0.1 -U notes\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30\n\n  migrate:\n    build: .\n    command: [\"migrate\"]\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    depends_on:\n      postgres:\n        condition: service_healthy\n\n  app:\n    build: .\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    ports:\n      - \"127.0.0.1:8080:8080\"\n    healthcheck:\n      test: [\"CMD\", \"/notes\", \"healthcheck\"]\n      interval: 2s\n      timeout: 3s\n      retries: 15\n    depends_on:\n      postgres:\n        condition: service_healthy\n      migrate:\n        condition: service_completed_successfully"
          }
        ]
      },
      {
        id: "dc5",
        title: "DC5. Остановка",
        paragraphs: [
          "Возьми DC4. Проверка просит `/report` и через секунду останавливает app. Сделай так, чтобы отчёт дошёл."
        ],
        solution: [
          {
            name: "compose.yaml",
            code: "services:\n  postgres:\n    image: postgres:17-alpine\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD: notes\n      POSTGRES_DB: notes\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -h 127.0.0.1 -U notes\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30\n\n  migrate:\n    build: .\n    command: [\"migrate\"]\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    depends_on:\n      postgres:\n        condition: service_healthy\n\n  app:\n    build: .\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    ports:\n      - \"127.0.0.1:8080:8080\"\n    stop_grace_period: 30s\n    healthcheck:\n      test: [\"CMD\", \"/notes\", \"healthcheck\"]\n      interval: 2s\n      timeout: 3s\n      retries: 15\n    depends_on:\n      postgres:\n        condition: service_healthy\n      migrate:\n        condition: service_completed_successfully"
          }
        ]
      },
      {
        id: "dc9",
        title: "DC9. Данные",
        paragraphs: [
          "Возьми DC5 и сохрани данные базы между `down` и `up`."
        ],
        solution: [
          {
            name: "compose.yaml",
            code: "services:\n  postgres:\n    image: postgres:17-alpine\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD: notes\n      POSTGRES_DB: notes\n    volumes:\n      - notes-data:/var/lib/postgresql/data\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -h 127.0.0.1 -U notes\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30\n\n  migrate:\n    build: .\n    command: [\"migrate\"]\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    depends_on:\n      postgres:\n        condition: service_healthy\n\n  app:\n    build: .\n    environment:\n      DATABASE_URL: postgres://notes:notes@postgres:5432/notes\n    ports:\n      - \"127.0.0.1:8080:8080\"\n    stop_grace_period: 30s\n    healthcheck:\n      test: [\"CMD\", \"/notes\", \"healthcheck\"]\n      interval: 2s\n      timeout: 3s\n      retries: 15\n    depends_on:\n      postgres:\n        condition: service_healthy\n      migrate:\n        condition: service_completed_successfully\n\nvolumes:\n  notes-data:"
          }
        ]
      },
      {
        id: "dc8",
        title: "DC8. Пароль",
        paragraphs: [
          "Возьми DC9 и убери пароль из `environment`. Придумай новый, не короче 12 знаков: слова вроде `notes` или `password` есть в файле и сами по себе, проверка их не различит. Положи его в `secrets/db_password.txt`, а `secrets/` — в `.gitignore`. Образ `postgres` умеет читать пароль из файла: `POSTGRES_PASSWORD_FILE`.",
          "База запоминает пароль, когда создаёт данные. Перед своим `up` сделай `down -v`: учебные заметки сотрутся. На живой базе пароль меняют командой `ALTER ROLE`."
        ],
        solution: [
          {
            name: "compose.yaml",
            code: "services:\n  postgres:\n    image: postgres:17-alpine\n    environment:\n      POSTGRES_USER: notes\n      POSTGRES_PASSWORD_FILE: /run/secrets/db_password\n      POSTGRES_DB: notes\n    secrets: [db_password]\n    volumes:\n      - notes-data:/var/lib/postgresql/data\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -h 127.0.0.1 -U notes\"]\n      interval: 1s\n      timeout: 3s\n      retries: 30\n\n  migrate:\n    build: .\n    command: [\"migrate\"]\n    environment:\n      DATABASE_URL: postgres://notes@postgres:5432/notes\n      DATABASE_PASSWORD_FILE: /run/secrets/db_password\n    secrets: [db_password]\n    depends_on:\n      postgres:\n        condition: service_healthy\n\n  app:\n    build: .\n    environment:\n      DATABASE_URL: postgres://notes@postgres:5432/notes\n      DATABASE_PASSWORD_FILE: /run/secrets/db_password\n    secrets: [db_password]\n    ports:\n      - \"127.0.0.1:8080:8080\"\n    stop_grace_period: 30s\n    healthcheck:\n      test: [\"CMD\", \"/notes\", \"healthcheck\"]\n      interval: 2s\n      timeout: 3s\n      retries: 15\n    depends_on:\n      postgres:\n        condition: service_healthy\n      migrate:\n        condition: service_completed_successfully\n\nvolumes:\n  notes-data:\n\nsecrets:\n  db_password:\n    file: ./secrets/db_password.txt"
          }
        ]
      }
    ]
  },
  "build-katas": {
    title: "Каты на сборку: кэш, зависимости, проект",
    intro: [
      "Файлы для блоков 5 и 6 трека «Docker для Go-сервиса». У каждой каты своя папка, Dockerfile пишешь сам. Эталоны свёрнуты: открой их после своей попытки.",
      "Все файлы проверены настоящей сборкой: каждый эталон проходит `check-build.sh`, а каждое неправильное решение из шагов он отвергает."
    ],
    sections: [
      {
        id: "run",
        title: "Как запустить",
        paragraphs: [
          "Проверка собирает в копии папки и твои файлы не меняет. Для DF8 она поднимает контейнер с прокси модулей и потом убирает его.",
          "Нужен плагин `buildx`. Docker Desktop и пакеты Docker для Linux ставят его сами; для colima на Mac — первые три команды."
        ],
        code: {
          label: "Команды из корня go-prep",
          text: "brew install docker-buildx\nmkdir -p ~/.docker/cli-plugins\nln -sfn \"$(brew --prefix)/opt/docker-buildx/bin/docker-buildx\" ~/.docker/cli-plugins/docker-buildx\ndocker buildx version\n\nmkdir -p build && cd build\ncp -R ../compose notes      # сервис заметок из блока Compose\nmkdir -p private/proxy zlib project/cmd/api project/cmd/worker project/deploy\n# положи сюда check-build.sh, остальные файлы — из разделов кат\nsh check-build.sh df2"
        },
        files: [
          {
            name: "check-build.sh",
            code: "#!/bin/sh\n# Проверка кат Docker про сборку: sh check-build.sh <ката>\n#   ката и её папка: df2 и df13 — notes, df8 — private, df14 — zlib, df18 и df6 — project\n#   твой Dockerfile лежит в папке каты, у df18 и df6 — в project/deploy\n# Собирает в копии папки, твои файлы не меняет. Контейнеры и копию убирает за собой, образ katabuild-check:<ката> остаётся.\nset -u\nexport BUILDX_NO_DEFAULT_ATTESTATIONS=1\n\nkata=${1:-}\nimage=katabuild-check:$kata\nmark=$(date +%s)-$$ # попадает в копии файлов, чтобы слои прошлого запуска не помогали\nproxy=katabuild-proxy\nfailed=0\ntmp=\n\nok() { printf '  ✓ %s\\n' \"$1\"; }\nno() { printf '  ✗ %s\\n' \"$1\"; failed=$((failed + 1)); }\nstop_here() { printf '  ✗ %s\\n' \"$1\"; exit 1; }\n\ncleanup() {\n  docker rm -f \"$proxy\" >/dev/null 2>&1\n  if [ -n \"$tmp\" ]; then rm -r \"$tmp\"; fi\n}\ntrap cleanup EXIT\n\nwork_in() { # work_in <папка каты> <путь Dockerfile в ней>\n  if [ ! -f \"$1/$2\" ]; then stop_here \"нет файла $1/$2\"; fi\n  tmp=$(mktemp -d); cp -R \"$1/.\" \"$tmp/\"; file=$2\n}\n\nrun_build() { # run_build [аргументы docker build]: журнал сборки — в $log\n  log=$(cd \"$tmp\" && docker build --progress=plain -f \"$file\" \"$@\" . 2>&1)\n}\n\nbuild() {\n  run_build -t \"$image\" \"$@\" || { printf '%s\\n' \"$log\" | grep -v '^#[0-9]* \\(DONE\\|CACHED\\)' | tail -12; stop_here \"образ не собрался\"; }\n}\n\nstep() { # step <что ищем>: строка шага с такой командой\n  printf '%s\\n' \"$log\" | grep -E '^#[0-9]+ \\[' | grep -E \"$1\" | head -1\n}\n\ncached() { # cached <что ищем>: шаг взят из кэша\n  printf '%s\\n' \"$log\" | grep -qx \"$(step \"$1\" | cut -d' ' -f1) CACHED\"\n}\n\ndownloads() { printf '%s\\n' \"$log\" | grep -c 'go: downloading'; }\n\nfolder() { # folder <переменная Go> <папка по умолчанию>: другая, если её задаёт Dockerfile\n  found=$(sed -n \"s/.*[[:space:]]$1[= ]\\\"\\{0,1\\}\\([^ \\\"]*\\).*/\\1/p\" \"$tmp/$file\" | tail -1); printf '%s' \"${found:-$2}\"\n}\n\nmounted() { # mounted <что ищем> <папка>: к шагу подключён кэш сборщика на эту папку\n  for mount in $(step \"$1\" | grep -oE -- '--mount=[^ ]+'); do\n    case \",${mount#--mount=},\" in *,type=cache,*) case \",${mount#--mount=},\" in *,target=\"$2\",* | *,target=\"$2\"/,* | *,dst=\"$2\",* | *,destination=\"$2\",*) return 0 ;; esac ;; esac\n  done\n  return 1\n}\n\nbuild_stages() { # имена этапов: первый — тот, в котором собирает Go\n  stages=$(sed -n 's/^[Ff][Rr][Oo][Mm] .* [Aa][Ss] \\([^ ]*\\) *$/\\1/p' \"$tmp/$file\")\n  stage=$(sed -n 's/^[Ff][Rr][Oo][Mm] .*golang.* [Aa][Ss] \\([^ ]*\\) *$/\\1/p' \"$tmp/$file\" | head -1)\n  if [ -z \"$stage\" ]; then stop_here \"дай этапу сборки имя: FROM golang:… AS build\"; fi\n}\n\nsmall() { # small <МБ>\n  size=$(($(docker image inspect \"$image\" --format '{{.Size}}') / 1000000))\n  if [ \"$size\" -lt \"$1\" ]; then ok \"образ $size МБ\"; else no \"образ $size МБ: в нём остался компилятор или кэш модулей\"; fi\n}\n\nsays() { # says <образ> <что должен напечатать>\n  got=$(docker run --rm \"$1\" 2>&1 | head -1)\n  case \"$got\" in\n    \"$2\"*) ok \"контейнер запускается: ${got}\" ;;\n    *) no \"контейнер должен напечатать «$2…», а говорит: ${got}\" ;;\n  esac\n}\n\nfresh_modules() { # что скачала последняя сборка: пусто — ничего лишнего\n  if [ \"$(downloads)\" -gt \"$1\" ]; then echo \"go build качает модули: $(downloads)\"; return; fi\n  if [ -z \"$(step 'go mod download')\" ] || mounted 'go mod download' \"$modules\"; then return; fi\n  if ! cached 'go mod download'; then echo \"go mod download выполняется заново и качает все модули\"; fi\n}\n\nif ! docker buildx version >/dev/null 2>&1; then stop_here \"нет плагина buildx, а RUN --mount умеет только он: установка — шаг D0 трека\"; fi\n\necho \"Ката $kata\"\ncase \"$kata\" in\n  df2)\n    work_in notes Dockerfile; modules=$(folder GOMODCACHE /go/pkg/mod); packages=$(folder GOCACHE /root/.cache/go-build)\n    if [ -d \"$tmp/vendor\" ]; then rm -r \"$tmp/vendor\"; fi # осталась от DF13, здесь она ни при чём\n    build; ok \"образ собрался\"; small 20\n    printf '\\n// %s\\n' \"$mark\" >>\"$tmp/main.go\"; build\n    extra=$(fresh_modules 0); if [ -z \"$extra\" ]; then ok \"после правки main.go ничего не скачивается\"; else no \"после правки main.go $extra\"; fi\n    if mounted 'go build' \"$packages\"; then ok \"go build берёт готовые пакеты из кэша\"; else no \"go build каждый раз компилирует с нуля и зависимости, и стандартную библиотеку\"; fi\n    printf '\\n// %s\\nrequire golang.org/x/time v0.13.0\\n' \"$mark\" >>\"$tmp/go.mod\"\n    printf '%s\\n' 'golang.org/x/time v0.13.0 h1:eUlYslOIt32DgYD6utsuUeHs4d7AsEYLuIAdg7FlYgI=' 'golang.org/x/time v0.13.0/go.mod h1:eL/Oa2bBBK0TkX57Fyni+NgnyQQN4LitPmob2Hjnqw4=' >>\"$tmp/go.sum\"\n    printf 'package main\\n\\nimport \"golang.org/x/time/rate\"\\n\\nvar limit = rate.Inf\\n' >\"$tmp/limit.go\"; build\n    extra=$(fresh_modules 1); if [ -z \"$extra\" ]; then ok \"новая зависимость скачивается одна\"; else no \"после новой зависимости $extra\"; fi ;;\n  df13)\n    work_in notes Dockerfile\n    if [ ! -f \"$tmp/vendor/modules.txt\" ]; then stop_here \"нет папки notes/vendor: go mod vendor\"; fi\n    sed 's/--mount=type=cache[^ ]*//g' \"$tmp/$file\" >\"$tmp/katabuild.Dockerfile\"; file=katabuild.Dockerfile # кэш не должен помогать\n    if run_build -t \"$image\" --network=none --no-cache; then ok \"собирается без сети\"; small 20\n    else no \"без сети не собирается: $(printf '%s\\n' \"$log\" | grep -E 'dial tcp|inconsistent vendoring|cannot find' | head -1 | sed 's/^#[0-9]* [0-9.]* //' | cut -c1-150)\"; fi ;;\n  df8)\n    work_in private Dockerfile; build_stages\n    token=kata-$mark\n    docker rm -f \"$proxy\" >/dev/null 2>&1\n    docker create --name \"$proxy\" -e TOKEN=\"$token\" -w /proxy golang:1.27-alpine go run proxy.go >/dev/null || stop_here \"прокси модулей не создался\"\n    docker cp -q \"$tmp/proxy/proxy.go\" \"$proxy:/proxy/proxy.go\" && docker start \"$proxy\" >/dev/null || stop_here \"прокси модулей не запустился\"\n    tries=0\n    until docker exec \"$proxy\" wget -q -O /dev/null \"http://127.0.0.1:8081/$token/corp.example/greeting/@v/list\" 2>/dev/null; do\n      tries=$((tries + 1)); if [ \"$tries\" -gt 60 ]; then docker logs \"$proxy\" 2>&1 | tail -3; stop_here \"прокси модулей не отвечает\"; fi; sleep 0.5\n    done\n    address=http://$(docker inspect \"$proxy\" --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'):8081/$token\n    secret=$tmp/../$(basename \"$tmp\").goproxy; printf '%s' \"$address\" >\"$secret\"\n    run_build -t \"$image\" --no-cache --secret id=goproxy,src=\"$secret\" --build-arg GOPROXY=\"$address\"; built=$? # смену секрета кэш не замечает\n    for stage in $stages; do (cd \"$tmp\" && docker build -q -f \"$file\" --target \"$stage\" -t \"$image-$stage\" --secret id=goproxy,src=\"$secret\" --build-arg GOPROXY=\"$address\" .) >/dev/null 2>&1; done\n    rm \"$secret\"\n    if [ \"$built\" -ne 0 ]; then printf '%s\\n' \"$log\" | sed \"s/$token/<токен>/g\" | grep -v '^#[0-9]* \\(DONE\\|CACHED\\)' | tail -8; stop_here \"образ не собрался\"; fi\n    says \"$image\" \"hello, docker\"\n    for stage in $stages; do\n      if docker history --no-trunc --format '{{.CreatedBy}}' \"$image-$stage\" | grep -q \"$token\"; then no \"токен виден в docker history этапа $stage\"; else ok \"в docker history этапа $stage токена нет\"; fi\n      if docker save \"$image-$stage\" | grep -q \"$token\"; then no \"токен остался в образе этапа $stage: в файле или в переменной\"; else ok \"в файлах и настройках этапа $stage токена нет\"; fi\n    done ;;\n  df14)\n    work_in zlib Dockerfile; build; ok \"образ собрался\"; small 30; says \"$image\" \"zlib \" ;;\n  df18)\n    work_in project deploy/Dockerfile; build_stages\n    git init -q \"$tmp\"; mkdir -p \"$tmp/bin\"; echo PASSWORD=x >\"$tmp/.env\"; echo PASSWORD=x >\"$tmp/deploy/prod.env\"; echo old >\"$tmp/bin/old-build\"\n    build; ok \"образ собирается из корня проекта\"; says \"$image\" api\n    (cd \"$tmp\" && docker build -q -f \"$file\" --target \"$stage\" -t \"$image-$stage\" .) >/dev/null 2>&1\n    found=$(docker run --rm --entrypoint find \"$image-$stage\" / -xdev \\( -name .env -o -name prod.env -o -name old-build -o -path '*/.git/HEAD' \\) 2>/dev/null)\n    for part in .git/HEAD /.env deploy/prod.env bin/old-build; do\n      case \"$found\" in *\"$part\"*) no \"в сборку попадает ${part#/}\" ;; *) ok \"${part#/} в сборку не попадает\" ;; esac\n    done ;;\n  df6)\n    work_in project deploy/Dockerfile\n    for code in \"$tmp\"/cmd/*/*.go; do printf '\\n// %s\\n' \"$mark\" >>\"$code\"; done\n    for service in api worker; do\n      if ! run_build --target \"$service\" -t \"$image-$service\"; then printf '%s\\n' \"$log\" | tail -2; stop_here \"цель $service не собралась\"; fi\n      if [ \"$service\" = worker ]; then\n        if cached 'go build'; then ok \"второй сервис берёт готовую сборку первого\"; else no \"для второго сервиса go build выполняется заново\"; fi\n      fi\n      says \"$image-$service\" \"$service\"\n      box=$(docker create \"$image-$service\"); inside=$(docker export \"$box\" | tar -t | grep -E '(^|/)(api|worker)$' | tr '\\n' ' '); docker rm \"$box\" >/dev/null\n      case \"$inside\" in *' '*' '*) no \"в образе $service лежат оба бинаря: $inside\" ;; *) ok \"в образе $service только свой бинарь\" ;; esac\n    done ;;\n  *)\n    echo \"какая ката? df2 df13 df8 df14 df18 df6\"; exit 2 ;;\nesac\n\nif [ \"$failed\" -eq 0 ]; then echo \"Готово: всё сошлось\"; else echo \"Не сошлось: $failed\"; exit 1; fi"
          }
        ]
      },
      {
        id: "df2",
        title: "DF2. Кэш зависимостей",
        paragraphs: [
          "Папка `notes`, Dockerfile там уже есть: модули скачивает отдельный слой. Но правка `main.go` всё равно компилирует всё с нуля, а новая зависимость заново скачивает все остальные. Сделай так, чтобы правка собиралась около секунды, а новая зависимость скачивалась одна. Проверка — `sh check-build.sh df2`."
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN --mount=type=cache,target=/go/pkg/mod \\\n    --mount=type=cache,target=/root/.cache/go-build \\\n    CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/notes .\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/notes /notes\nUSER nonroot:nonroot\nEXPOSE 8080\nENTRYPOINT [\"/notes\"]"
          }
        ]
      },
      {
        id: "df13",
        title: "DF13. Без сети",
        paragraphs: [
          "Та же папка `notes`. Сделай так, чтобы образ собирался с `docker build --network=none`: так бывает там, где у сборки нет выхода наружу. Зависимости придётся положить в проект, командой `go` у себя на машине. Проверка — `sh check-build.sh df13`; кэш из DF2 она отключает."
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/notes .\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/notes /notes\nUSER nonroot:nonroot\nEXPOSE 8080\nENTRYPOINT [\"/notes\"]"
          }
        ]
      },
      {
        id: "df8",
        title: "DF8. Приватный модуль",
        paragraphs: [
          "Папка `private`. Сервис берёт модуль `corp.example/greeting` из закрытого прокси. Токен — часть адреса, как у облачных реестров: `http://…/<токен>`. Проверка поднимает этот прокси из `private/proxy/proxy.go` и передаёт адрес секретом `goproxy`. Отдай его Go как `GOPROXY`, и только на один шаг.",
          "Почему не логин и пароль: по `http` Go их не отправит — `refusing to pass credentials to insecure URL`. Проверка — `sh check-build.sh df8`."
        ],
        files: [
          {
            name: "main.go",
            code: "// The service of the kata about a private module.\npackage main\n\nimport (\n\t\"fmt\"\n\n\t\"corp.example/greeting\"\n)\n\nfunc main() { fmt.Println(greeting.Hello(\"docker\")) }"
          },
          {
            name: "go.mod",
            code: "module example.com/katagreet\n\ngo 1.24\n\nrequire corp.example/greeting v1.0.0"
          },
          {
            name: "go.sum",
            code: "corp.example/greeting v1.0.0 h1:OTi9UgtOZVbC+El9vX2E+gKPWRsTImyRf6HYf8Ygb/Q=\ncorp.example/greeting v1.0.0/go.mod h1:6kAZRqs6Prs0ufrGWSChyutbYKB48R6AIfV0lK1XCLI="
          },
          {
            name: "proxy.go",
            code: "// A private module proxy for the kata: one module, corp.example/greeting. The token is a part of the address, as in\n// hosted registries: GOPROXY=http://<host>:8081/<token>.\npackage main\n\nimport (\n\t\"archive/zip\"\n\t\"fmt\"\n\t\"log\"\n\t\"net/http\"\n\t\"os\"\n)\n\nconst (\n\tmodule  = \"corp.example/greeting\"\n\tversion = \"v1.0.0\"\n)\n\nvar files = map[string]string{\n\t\"go.mod\":      \"module corp.example/greeting\\n\\ngo 1.24\\n\",\n\t\"greeting.go\": \"// Package greeting is a private module of the company.\\npackage greeting\\n\\n// Hello greets name.\\nfunc Hello(name string) string { return \\\"hello, \\\" + name }\\n\",\n}\n\nfunc main() {\n\tprefix := \"/\" + os.Getenv(\"TOKEN\") + \"/\" + module + \"/@v/\"\n\tmux := http.NewServeMux()\n\tmux.HandleFunc(\"GET \"+prefix+\"list\", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprintln(w, version) })\n\tmux.HandleFunc(\"GET \"+prefix+version+\".info\", func(w http.ResponseWriter, _ *http.Request) {\n\t\tfmt.Fprintf(w, `{\"Version\":%q,\"Time\":\"2026-12-01T00:00:00Z\"}`, version)\n\t})\n\tmux.HandleFunc(\"GET \"+prefix+version+\".mod\", func(w http.ResponseWriter, _ *http.Request) { fmt.Fprint(w, files[\"go.mod\"]) })\n\tmux.HandleFunc(\"GET \"+prefix+version+\".zip\", func(w http.ResponseWriter, _ *http.Request) {\n\t\tarchive := zip.NewWriter(w)\n\t\tfor _, name := range []string{\"go.mod\", \"greeting.go\"} {\n\t\t\tfile, err := archive.Create(module + \"@\" + version + \"/\" + name)\n\t\t\tif err == nil {\n\t\t\t\t_, err = file.Write([]byte(files[name]))\n\t\t\t}\n\t\t\tif err != nil {\n\t\t\t\tlog.Print(err)\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t\tif err := archive.Close(); err != nil {\n\t\t\tlog.Print(err)\n\t\t}\n\t})\n\tmux.HandleFunc(\"/\", func(w http.ResponseWriter, _ *http.Request) {\n\t\thttp.Error(w, \"this module needs a token\", http.StatusUnauthorized)\n\t})\n\tlog.Fatal(http.ListenAndServe(\":8081\", mux))\n}"
          }
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY go.mod go.sum ./\nRUN --mount=type=secret,id=goproxy \\\n    GOPROXY=\"$(cat /run/secrets/goproxy)\" go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/svc .\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/svc /svc\nUSER nonroot:nonroot\nENTRYPOINT [\"/svc\"]"
          }
        ]
      },
      {
        id: "df14",
        title: "DF14. cgo",
        paragraphs: [
          "Папка `zlib`. Программа спрашивает версию у C-библиотеки. Собери её на `golang:1.27-alpine`: компилятор, заголовки и библиотеку ставит `apk add`. Финальный образ выбери сам, но компилятору в нём не место. Проверка — `sh check-build.sh df14`."
        ],
        files: [
          {
            name: "main.go",
            code: "// The service of the kata about cgo: it asks the C library zlib for its version.\npackage main\n\n/*\n#cgo LDFLAGS: -lz\n#include <zlib.h>\n*/\nimport \"C\"\n\nimport \"fmt\"\n\nfunc main() { fmt.Println(\"zlib\", C.GoString(C.zlibVersion())) }"
          },
          {
            name: "go.mod",
            code: "module example.com/katazlib\n\ngo 1.24"
          }
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nRUN apk add --no-cache gcc musl-dev zlib-dev zlib-static\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=1 go build -trimpath \\\n    -ldflags=\"-s -w -linkmode external -extldflags '-static'\" -o /out/svc .\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/svc /svc\nUSER nonroot:nonroot\nENTRYPOINT [\"/svc\"]"
          }
        ]
      },
      {
        id: "df18",
        title: "DF18. Где лежит Dockerfile",
        paragraphs: [
          "Папка `project`, в ней два сервиса: `cmd/api/api.go` и `cmd/worker/worker.go`. Напиши `deploy/Dockerfile` для `api` и сделай так, чтобы `.git`, `bin/` и файлы `.env` на любой глубине до сборки не доехали. Мест для списка исключений два, подойдёт любое. Проверка — `sh check-build.sh df18`."
        ],
        files: [
          {
            name: "go.mod",
            code: "module example.com/katabank\n\ngo 1.24"
          },
          {
            name: "api.go",
            code: "// Command api is one of the two services of the kata.\npackage main\n\nimport \"fmt\"\n\nfunc main() { fmt.Println(\"api\") }"
          },
          {
            name: "worker.go",
            code: "// Command worker is the other service of the kata.\npackage main\n\nimport \"fmt\"\n\nfunc main() { fmt.Println(\"worker\") }"
          }
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/api ./cmd/api\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/api /api\nUSER nonroot:nonroot\nENTRYPOINT [\"/api\"]"
          },
          {
            name: "Dockerfile.dockerignore",
            code: ".git\nbin\n**/*.env\n**/.env"
          }
        ]
      },
      {
        id: "df6",
        title: "DF6. Два сервиса",
        paragraphs: [
          "Дополни `deploy/Dockerfile` из DF18: этап `api`, этап `worker` и общая сборка для обоих. В каждом образе — только свой бинарь. Проверка — `sh check-build.sh df6`: второй сервис должен взять готовую сборку первого."
        ],
        solution: [
          {
            name: "Dockerfile",
            code: "FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags=\"-s -w\" -o /out/ ./cmd/...\n\nFROM gcr.io/distroless/static-debian13:nonroot AS base\nUSER nonroot:nonroot\n\nFROM base AS api\nCOPY --from=build /out/api /api\nENTRYPOINT [\"/api\"]\n\nFROM base AS worker\nCOPY --from=build /out/worker /worker\nENTRYPOINT [\"/worker\"]"
          }
        ]
      }
    ]
  }
};

// Ссылки из плана: id → страница справки и раздел.
const GUIDE_LINKS = {
  "g-go-prep": { guide: "go-prep", section: null, label: "Свой репозиторий go-prep: раскладка, команды, CI" },
  "g-go-prep-ci": { guide: "go-prep", section: "ci", label: "go-prep: CI на GitHub Actions" },
  "g-go-prep-asm": { guide: "go-prep", section: "asm", label: "go-prep: тренировка — сборка с ассемблером и без" },
  "g-go-types": { guide: "go-types", section: null, label: "Типы Go: что сравнимо и что может быть ключом map" },
  "g-go-testing": { guide: "go-testing", section: null, label: "Тесты в Go: table-driven, подтесты, тренировка" },
  "g-go-testing-table": { guide: "go-testing", section: "table", label: "Тесты в Go: table-driven тест — образец" },
  "g-go-testing-drill": { guide: "go-testing", section: "drill", label: "Тесты в Go: тренировка «сломай и поймай» на W1-2" },
  "g-go-bits": { guide: "go-bits", section: null, label: "Биты в Go: операторы, сдвиги, маски" },
  "g-go-bits-shifts": { guide: "go-bits", section: "shifts", label: "Биты в Go: сдвиги без маски" },
  "g-go-bits-masks": { guide: "go-bits", section: "masks", label: "Биты в Go: маски и сдвиг по маске" },
  "g-go-bits-tricks": { guide: "go-bits", section: "tricks", label: "Биты в Go: приёмы и math/bits" },
  "g-week3-reviews": { guide: "week3-reviews", section: null, label: "Разборы недели 3: чужой код и эталон W1-2" },
  "g-week3-review-1": { guide: "week3-reviews", section: "code", label: "Разбор 1: чужой код с шестью ошибками" },
  "g-week3-review-2": { guide: "week3-reviews", section: "reference", label: "Разбор 2: эталон W1-2 и альтернативы" },
  "g-go-bits-types": { guide: "go-bits", section: "types", label: "Биты в Go: типы, переполнение и отрицательные числа" },
  "g-go-bits-mathbits": { guide: "go-bits", section: "mathbits", label: "Биты в Go: пакет math/bits" },
  "g-kafka-interview": { guide: "kafka-interview", section: null, label: "Kafka на собеседовании: 10 вопросов" },
  "g-data-sql": { guide: "data-sql", section: null, label: "database/sql за 10 минут" },
  "g-data-sql-rows": { guide: "data-sql", section: "rows", label: "database/sql: много строк — Close и Err" },
  "g-data-sql-null": { guide: "data-sql", section: "null", label: "database/sql: NULL — указатель или sql.Null[T]" },
  "g-data-sql-tx": { guide: "data-sql", section: "tx", label: "database/sql: транзакция" },
  "g-data-sql-pgx": { guide: "data-sql", section: "pgx", label: "database/sql и pgx: соответствие" },
  "g-data-practices": { guide: "data-practices", section: null, label: "10 практик работы с данными" },
  "g-data-pg-keyset": { guide: "data-pg", section: "keyset", label: "Д2.3 на PostgreSQL: файлы и запуск" },
  "g-data-pg-outboxbatch": { guide: "data-pg", section: "outboxbatch", label: "Д5.2 на PostgreSQL: файлы и запуск" },
  "g-data-pg-lease": { guide: "data-pg", section: "lease", label: "Д5.3 на PostgreSQL: файлы и запуск" },
  "g-iterators": { guide: "iterators", section: null, label: "Итераторы: range по функции, iter.Seq, slices и maps" },
  "g-iterators-pull": { guide: "iterators", section: "pull", label: "Итераторы: iter.Pull и stop" },
  "g-iterators-seq": { guide: "iterators", section: "seq", label: "Итераторы: схема по шагам" },
  "g-iterators-pull-flow": { guide: "iterators", section: "pull", label: "iter.Pull: схема по шагам" },
  "g-primitives": { guide: "primitives", section: null, label: "Все примитивы: схемы по шагам" },
  "g-prim-channel": { guide: "primitives", section: "channel", label: "Канал: схемы по шагам" },
  "g-prim-mutex": { guide: "primitives", section: "mutex", label: "Мьютекс: схемы по шагам" },
  "g-prim-select": { guide: "primitives", section: "select", label: "select: схемы по шагам" },
  "g-prim-waitgroup": { guide: "primitives", section: "waitgroup", label: "WaitGroup: схемы по шагам" },
  "g-prim-rwmutex": { guide: "primitives", section: "rwmutex", label: "RWMutex: схемы по шагам" },
  "g-prim-once": { guide: "primitives", section: "once", label: "Once: схемы по шагам" },
  "g-prim-cond": { guide: "primitives", section: "cond", label: "Cond: схемы по шагам" },
  "g-prim-atomic": { guide: "primitives", section: "atomic", label: "atomic: схемы по шагам" },
  "g-prim-memory": { guide: "primitives", section: "memory", label: "Барьеры памяти: схемы и вопросы" },
  "g-prim-context": { guide: "primitives", section: "context", label: "context: схемы по шагам" },
  "g-prim-semaphore": { guide: "primitives", section: "semaphore", label: "Семафор: схема по шагам" },
  "g-prim-pool": { guide: "primitives", section: "pool", label: "sync.Pool: схемы по шагам" },
  "g-pilot": { guide: "pilot", section: null, label: "Пилот в банке: две возможности в чужом коде" },
  "g-pilot-start": { guide: "pilot", section: "start", label: "Пилот · Как начать" },
  "g-pilot-p1-1": { guide: "pilot", section: "p1-1", label: "Пилот · П1.1. Прочитать и спланировать" },
  "g-pilot-p1-2": { guide: "pilot", section: "p1-2", label: "Пилот · П1.2. Миграция" },
  "g-pilot-p1-3": { guide: "pilot", section: "p1-3", label: "Пилот · П1.3. Сквозной путь" },
  "g-pilot-p1-4": { guide: "pilot", section: "p1-4", label: "Пилот · П1.4. Отказы" },
  "g-pilot-p1-5": { guide: "pilot", section: "p1-5", label: "Пилот · П1.5. Идемпотентность" },
  "g-pilot-p1-6": { guide: "pilot", section: "p1-6", label: "Пилот · П1.6. Конкурентность" },
  "g-pilot-p1-7": { guide: "pilot", section: "p1-7", label: "Пилот · П1.7. Свои тесты, линтер и рассказ" },
  "g-pilot-p2-1": { guide: "pilot", section: "p2-1", label: "Пилот · П2.1. Миграции и контракт события" },
  "g-pilot-p2-2": { guide: "pilot", section: "p2-2", label: "Пилот · П2.2. Клиент, счёт и событие в одной транзакции" },
  "g-pilot-p2-3": { guide: "pilot", section: "p2-3", label: "Пилот · П2.3. Хранилище outbox, relay и потребитель" },
  "g-pilot-p2-4": { guide: "pilot", section: "p2-4", label: "Пилот · П2.4. Сценарий make e2e" },
  "g-pilot-compare": { guide: "pilot", section: "compare", label: "Пилот · Сверка с эталоном и рассказ" },
  "g-pilot-last": { guide: "pilot", section: "last", label: "Пилот · Последний шаг: одним заходом" },
  "g-pilot-trouble": { guide: "pilot", section: "trouble", label: "Тесты в Docker: если не запускается" },
  "g-docker": { guide: "docker-katas", section: null, label: "Каты на Docker: сервис, проверка, эталоны" },
  "g-docker-run": { guide: "docker-katas", section: "run", label: "Docker: как запустить каты" },
  "g-docker-svc": { guide: "docker-katas", section: "svc", label: "Docker: сервис и check.sh" },
  "g-docker-df1": { guide: "docker-katas", section: "df1", label: "DF1: задание и эталон" },
  "g-docker-df7": { guide: "docker-katas", section: "df7", label: "DF7: задание и эталон" },
  "g-docker-df9": { guide: "docker-katas", section: "df9", label: "DF9: задание и эталон" },
  "g-docker-df3": { guide: "docker-katas", section: "df3", label: "DF3: задание и эталон" },
  "g-docker-df4": { guide: "docker-katas", section: "df4", label: "DF4: файлы и эталон" },
  "g-docker-df5": { guide: "docker-katas", section: "df5", label: "DF5: задание и эталон" },
  "g-compose": { guide: "compose-katas", section: null, label: "Каты на Compose: сервис с базой, проверка, эталоны" },
  "g-compose-dc1": { guide: "compose-katas", section: "dc1", label: "DC1: задание и эталон" },
  "g-compose-dc3": { guide: "compose-katas", section: "dc3", label: "DC3: файлы и эталон" },
  "g-compose-dc4": { guide: "compose-katas", section: "dc4", label: "DC4: задание и эталон" },
  "g-compose-dc5": { guide: "compose-katas", section: "dc5", label: "DC5: задание и эталон" },
  "g-compose-dc9": { guide: "compose-katas", section: "dc9", label: "DC9: задание и эталон" },
  "g-compose-dc8": { guide: "compose-katas", section: "dc8", label: "DC8: задание и эталон" },
  "g-build": { guide: "build-katas", section: null, label: "Каты на сборку: кэш, зависимости, проект" },
  "g-build-run": { guide: "build-katas", section: "run", label: "Сборка: установка buildx и как запустить каты" },
  "g-build-df2": { guide: "build-katas", section: "df2", label: "DF2: задание и эталон" },
  "g-build-df13": { guide: "build-katas", section: "df13", label: "DF13: задание и эталон" },
  "g-build-df8": { guide: "build-katas", section: "df8", label: "DF8: файлы и эталон" },
  "g-build-df14": { guide: "build-katas", section: "df14", label: "DF14: файлы и эталон" },
  "g-build-df18": { guide: "build-katas", section: "df18", label: "DF18: файлы и эталон" },
  "g-build-df6": { guide: "build-katas", section: "df6", label: "DF6: задание и эталон" }
};
