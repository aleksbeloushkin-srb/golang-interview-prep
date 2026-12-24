# Приёмка озвучки на слух — недели 1–5

Сгенерировано из `data/audio.js` (287 текстов × 2 голоса). Записи проверены только машинно: файлы есть, декодируются, хеш совпадает с текущим текстом. **На слух принято 20 из 574** — список в `docs/verification/audio-accepted.json`.

Как проверять каждую запись (Michael и Heart отдельно):

1. Прослушать, не глядя на экран, и пересказать смысл.
2. Сверить с текстом на экране: API, числа, отрицание, существенное условие.
3. Отметить неестественные паузы, темп, обрезанное начало или конец, ударения в терминах.
4. Если нужна правка — записать точный фрагмент и желаемое чтение в «Комментарий».

Сначала — строки с «риском». Отметки: ✅ принято (файл добавлен в `audio-accepted.json`), ✏️ нужна правка. Правки произношения вносятся в `SPEECH_FIXES` (`scripts/gen-audio.mjs`), пересоздаются только затронутые записи.

| Ключ | Голос | с | Риск | Термины | Числа | Условие слышно | Паузы/темп | Итог | Комментарий |
|---|---|---|---|---|---|---|---|---|---|
| [card:c2:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c2) | Michael | 32.5 | `-race` → «dash race» |  |  |  |  |  |  |
| [card:c2:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c2) | Heart | 33.6 | `-race` → «dash race» |  |  |  |  |  |  |
| [card:c6:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c6) | Michael | 45.6 | amd64 → «A-M-D sixty-four», `g0` → «g-zero», `mcall` → «m-call» |  |  |  |  | ✅ |  |
| [card:c6:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c6) | Heart | 46.5 | amd64 → «A-M-D sixty-four», `g0` → «g-zero», `mcall` → «m-call» |  |  |  |  | ✅ |  |
| [card:c7:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c7) | Michael | 38.9 | `GOMAXPROCS=4`, cgo |  |  |  |  |  |  |
| [card:c7:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c7) | Heart | 39.5 | `GOMAXPROCS=4`, cgo |  |  |  |  |  |  |
| [card:c12:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c12) | Michael | 18.0 | IDs → «I-D's», pprof |  |  |  |  |  |  |
| [card:c12:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c12) | Heart | 17.8 | IDs → «I-D's», pprof |  |  |  |  |  |  |
| [card:c12:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c12) | Michael | 42.2 | I/O, `go.uber.org/goleak` → «Uber's go-leak library» |  |  |  |  |  |  |
| [card:c12:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c12) | Heart | 42.4 | I/O, `go.uber.org/goleak` → «Uber's go-leak library» |  |  |  |  |  |  |
| [card:c15:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c15) | Michael | 39.4 | hchan, confinement |  |  |  |  |  |  |
| [card:c15:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c15) | Heart | 40.5 | hchan, confinement |  |  |  |  |  |  |
| [card:c17:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c17) | Michael | 40.2 | `recvq`, `goready`, `sendDirect` |  |  |  |  |  |  |
| [card:c17:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c17) | Heart | 41.1 | `recvq`, `goready`, `sendDirect` |  |  |  |  |  |  |
| [card:c20:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c20) | Michael | 49.4 | `CompareAndSwapInt64(&x, old, new)` |  |  |  |  |  |  |
| [card:c20:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c20) | Heart | 50.2 | `CompareAndSwapInt64(&x, old, new)` |  |  |  |  |  |  |
| [card:c21:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c21) | Michael | 39.3 | 1 ms → «one millisecond» |  |  |  |  |  |  |
| [card:c21:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c21) | Heart | 41.5 | 1 ms → «one millisecond» |  |  |  |  |  |  |
| [card:c23:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c23) | Michael | 44.9 | `-gcflags=-m`, `-benchmem` |  |  |  |  |  |  |
| [card:c23:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c23) | Heart | 47.0 | `-gcflags=-m`, `-benchmem` |  |  |  |  |  |  |
| [card:c25:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c25) | Michael | 45.3 | mcache, mcentral, mheap, 32 KiB, noscan |  |  |  |  |  |  |
| [card:c25:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c25) | Heart | 46.4 | mcache, mcentral, mheap, 32 KiB, noscan |  |  |  |  |  |  |
| [card:c27:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c27) | Michael | 17.0 | `-Xmx` |  |  |  |  |  |  |
| [card:c27:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c27) | Heart | 17.5 | `-Xmx` |  |  |  |  |  |  |
| [card:c27:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c27) | Michael | 49.7 | GOGC, GOMEMLIMIT, 200/400 MiB, OOM |  |  |  |  |  |  |
| [card:c27:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c27) | Heart | 51.4 | GOGC, GOMEMLIMIT, 200/400 MiB, OOM |  |  |  |  |  |  |
| [card:c29:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c29) | Michael | 23.7 | ArrayList, subList, ByteBuffer |  |  |  |  |  |  |
| [card:c29:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c29) | Heart | 23.9 | ArrayList, subList, ByteBuffer |  |  |  |  |  |  |
| [card:c29:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c29) | Michael | 34.9 | `s[1:3]` |  |  |  |  |  |  |
| [card:c29:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c29) | Heart | 35.9 | `s[1:3]` |  |  |  |  |  |  |
| [card:c30:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c30) | Michael | 26.5 | `2^B`, tophash, 6.5 |  |  |  |  |  |  |
| [card:c30:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c30) | Heart | 26.9 | `2^B`, tophash, 6.5 |  |  |  |  |  |  |
| [card:c33:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c33) | Michael | 28.5 | `*MyError`, «err is not nil» |  |  |  |  | ✅ |  |
| [card:c33:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c33) | Heart | 28.9 | `*MyError`, «err is not nil» |  |  |  |  |  |  |
| [card:c34:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c34) | Michael | 42.4 | `*Counter`, `(&c).Set()`, `map[K]Counter` |  |  |  |  |  |  |
| [card:c34:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c34) | Heart | 43.4 | `*Counter`, `(&c).Set()`, `map[K]Counter` |  |  |  |  |  |  |
| [card:c35:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c35) | Michael | 40.1 | «directly», «panicking goroutine» |  |  |  |  |  |  |
| [card:c35:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c35) | Heart | 41.6 | «directly», «panicking goroutine» |  |  |  |  |  |  |
| [card:c37:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c37) | Michael | 25.4 | `Iterable.forEach` → «for-each on a Java Iterable», hasNext |  |  |  |  | ✅ |  |
| [card:c37:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c37) | Heart | 25.5 | `Iterable.forEach` → «for-each on a Java Iterable», hasNext |  |  |  |  | ✅ |  |
| [card:c37:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c37) | Michael | 37.3 | `iter.Seq` → «iter dot seek», `iter.Pull`, «Go one 23» |  |  |  |  | ✅ |  |
| [card:c37:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c37) | Heart | 37.2 | `iter.Seq` → «iter dot seek», `iter.Pull`, «Go one 23» |  |  |  |  | ✅ |  |
| [card:c39:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c39) | Michael | 25.9 | `getCause`, `addSuppressed` |  |  |  |  |  |  |
| [card:c39:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c39) | Heart | 26.4 | `getCause`, `addSuppressed` |  |  |  |  |  |  |
| [card:c39:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c39) | Michael | 40.8 | `fmt.Errorf`, `%w`, `io.EOF`, Go 1.20 |  |  |  |  |  |  |
| [card:c39:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c39) | Heart | 41.1 | `fmt.Errorf`, `%w`, `io.EOF`, Go 1.20 |  |  |  |  |  |  |
| [card:c40:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c40) | Michael | 42.6 | `nil`, пустая строка, длинное перечисление |  |  |  |  |  |  |
| [card:c40:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c40) | Heart | 43.9 | `nil`, пустая строка, длинное перечисление |  |  |  |  |  |  |
| [card:c41:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c41) | Michael | 25.6 | `len(s)`, `s[i]`, `[]rune` |  |  |  |  |  |  |
| [card:c41:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c41) | Heart | 25.9 | `len(s)`, `s[i]`, `[]rune` |  |  |  |  |  |  |
| [card:c43:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c43) | Michael | 36.6 | import path, `.go`, `internal/` |  |  |  |  |  |  |
| [card:c43:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c43) | Heart | 38.2 | import path, `.go`, `internal/` |  |  |  |  |  |  |
| [card:c47:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c47) | Michael | 47.1 | `*sql.DB`, `BeginTx(ctx, nil)` |  |  |  |  |  |  |
| [card:c47:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c47) | Heart | 48.5 | `*sql.DB`, `BeginTx(ctx, nil)` |  |  |  |  |  |  |
| [card:c55:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c55) | Michael | 23.9 | jstack, «all goroutines are asleep - deadlock!», TryLock |  |  |  |  |  |  |
| [card:c55:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c55) | Heart | 24.4 | jstack, «all goroutines are asleep - deadlock!», TryLock |  |  |  |  |  |  |
| [card:c55:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c55) | Michael | 38.8 | Coffman, livelock, «hold and wait» |  |  |  |  |  |  |
| [card:c55:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c55) | Heart | 39.5 | Coffman, livelock, «hold and wait» |  |  |  |  |  |  |
| [card:c56:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c56) | Michael | 19.9 | `newCondition()`, signalAll, «spurious wakeups» |  |  |  |  |  |  |
| [card:c56:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c56) | Heart | 20.8 | `newCondition()`, signalAll, «spurious wakeups» |  |  |  |  |  |  |
| [card:c56:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c56) | Michael | 39.6 | `c.L`, Wait/Signal/Broadcast |  |  |  |  |  |  |
| [card:c56:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c56) | Heart | 40.7 | `c.L`, Wait/Signal/Broadcast |  |  |  |  |  |  |
| [card:c75:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c75) | Michael | 37.0 | `iter.Seq` → «iter dot seek», `iter.Pull`, «Go one 23» |  |  |  |  | ✅ |  |
| [card:c75:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c75) | Heart | 37.4 | `iter.Seq` → «iter dot seek», `iter.Pull`, «Go one 23» |  |  |  |  | ✅ |  |
| [plan:w1-mon-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Michael | 33.4 | `x := expr` |  |  |  |  | ✅ |  |
| [plan:w1-mon-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Heart | 34.2 | `x := expr` |  |  |  |  |  |  |
| [plan:w1-tue-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/tue) | Michael | 36.8 | `for i := range` против `for i = range` |  |  |  |  |  |  |
| [plan:w1-tue-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/tue) | Heart | 37.2 | `for i := range` против `for i = range` |  |  |  |  |  |  |
| [plan:w1-tue-3](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/tue) | Michael | 44.4 | 12.50 EUR, 1250, −0.05 EUR |  |  |  |  |  |  |
| [plan:w1-tue-3](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/tue) | Heart | 45.0 | 12.50 EUR, 1250, −0.05 EUR |  |  |  |  |  |  |
| [plan:w1-wed-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/wed) | Michael | 52.2 | `*Service`, `(&v).Notify()`, `map[K]*Service` |  |  |  |  |  |  |
| [plan:w1-wed-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/wed) | Heart | 53.6 | `*Service`, `(&v).Notify()`, `map[K]*Service` |  |  |  |  |  |  |
| [plan:w4-mon-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/mon) | Michael | 43.0 | `s[1:3]`, `s[a:b:c]` |  |  |  |  |  |  |
| [plan:w4-mon-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/mon) | Heart | 45.0 | `s[1:3]`, `s[a:b:c]` |  |  |  |  |  |  |
| [plan:w4-mon-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/mon) | Michael | 29.5 | `a[:len(a):len(a)]`, 100 MiB |  |  |  |  |  |  |
| [plan:w4-mon-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/mon) | Heart | 30.3 | `a[:len(a):len(a)]`, 100 MiB |  |  |  |  |  |  |
| [plan:w4-sat-8](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/sat) | Michael | 39.6 | `strings.Lines` → «strings dot Lines», n-th |  |  |  |  | ✅ |  |
| [plan:w4-sat-8](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/sat) | Heart | 40.1 | `strings.Lines` → «strings dot Lines», n-th |  |  |  |  | ✅ |  |
| [plan:w4-thu-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/thu) | Michael | 27.3 | `-race` → «dash race» |  |  |  |  |  |  |
| [plan:w4-thu-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/thu) | Heart | 28.3 | `-race` → «dash race» |  |  |  |  |  |  |
| [plan:w4-tue-3](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/tue) | Michael | 32.8 | `len("héllo")`, `utf8.RuneCountInString` |  |  |  |  |  |  |
| [plan:w4-tue-3](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/tue) | Heart | 33.7 | `len("héllo")`, `utf8.RuneCountInString` |  |  |  |  |  |  |
| [plan:w4-wed-5](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/wed) | Michael | 46.7 | `iter.Seq` → «iter dot seek», `slices.Sorted`, `maps.Keys` |  |  |  |  | ✅ |  |
| [plan:w4-wed-5](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/wed) | Heart | 47.2 | `iter.Seq` → «iter dot seek», `slices.Sorted`, `maps.Keys` |  |  |  |  | ✅ |  |
| [plan:w5-mon-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/mon) | Michael | 39.1 | `gen → square → print` → «then» |  |  |  |  |  |  |
| [plan:w5-mon-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/mon) | Heart | 39.7 | `gen → square → print` → «then» |  |  |  |  |  |  |
| [plan:w5-sat-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/sat) | Michael | 29.4 | `go test -race`, errgroup |  |  |  |  |  |  |
| [plan:w5-sat-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/sat) | Heart | 29.3 | `go test -race`, errgroup |  |  |  |  |  |  |
| [plan:w5-thu-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/thu) | Michael | 29.7 | `-race` → «dash race» |  |  |  |  |  |  |
| [plan:w5-thu-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/thu) | Heart | 30.3 | `-race` → «dash race» |  |  |  |  |  |  |
| [practice:p-counter:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-counter) | Michael | 39.0 | I/O |  |  |  |  |  |  |
| [practice:p-counter:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-counter) | Heart | 40.7 | I/O |  |  |  |  |  |  |
| [practice:p-deferpanic:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-deferpanic) | Michael | 29.8 | «same goroutine», 3, 2, 1 |  |  |  |  |  |  |
| [practice:p-deferpanic:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-deferpanic) | Heart | 30.4 | «same goroutine», 3, 2, 1 |  |  |  |  |  |  |
| [practice:p-iterseq:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-iterseq) | Michael | 45.8 | `Set.All`, `NumberedLines` → «Numbered Lines», `strings.Lines` |  |  |  |  | ✅ |  |
| [practice:p-iterseq:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-iterseq) | Heart | 46.2 | `Set.All`, `NumberedLines` → «Numbered Lines», `strings.Lines` |  |  |  |  | ✅ |  |
| [practice:p-mergeseq:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-mergeseq) | Michael | 42.7 | `iter.Pull`, «stop», «yield» |  |  |  |  | ✅ |  |
| [practice:p-mergeseq:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-mergeseq) | Heart | 43.2 | `iter.Pull`, «stop», «yield» |  |  |  |  | ✅ |  |
| [practice:p-money:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-money) | Michael | 38.8 | 12.50 EUR, −0.05 EUR |  |  |  |  |  |  |
| [practice:p-money:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-money) | Heart | 39.4 | 12.50 EUR, −0.05 EUR |  |  |  |  |  |  |
| [quiz:q58](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q58) | Michael | 13.2 | `0x0F`, minus seventy-four |  |  |  |  |  |  |
| [quiz:q58](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q58) | Heart | 13.5 | `0x0F`, minus seventy-four |  |  |  |  |  |  |
| [talk:lc136:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 10.4 | `a ^ a`, `a ^ 0` |  |  |  |  |  |  |
| [talk:lc136:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 10.5 | `a ^ a`, `a ^ 0` |  |  |  |  |  |  |
| [talk:lc191:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Michael | 18.6 | `x&(x-1)`, OnesCount32 |  |  |  |  |  |  |
| [talk:lc191:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Heart | 19.6 | `x&(x-1)`, OnesCount32 |  |  |  |  |  |  |
| [talk:lc191:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Michael | 12.8 | `2^31 − 1`, `0xFFFFFFFF` |  |  |  |  |  |  |
| [talk:lc191:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Heart | 12.8 | `2^31 − 1`, `0xFFFFFFFF` |  |  |  |  |  |  |
| [talk:lc338:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 14.3 | `dp[i>>1] + (i&1)` |  |  |  |  |  |  |
| [talk:lc338:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 14.4 | `dp[i>>1] + (i&1)` |  |  |  |  |  |  |
| [talk:lc338:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 9.6 | `dp[i&(i-1)] + 1` |  |  |  |  |  |  |
| [talk:lc338:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 10.0 | `dp[i&(i-1)] + 1` |  |  |  |  |  |  |
| [talk:w3-1:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Michael | 19.5 | `1 << iota`, `p&q == q`, AND NOT, XOR |  |  |  |  |  |  |
| [talk:w3-1:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Heart | 20.1 | `1 << iota`, `p&q == q`, AND NOT, XOR |  |  |  |  |  |  |
| [talk:w3-1:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Michael | 12.8 | 0755, chmod |  |  |  |  |  |  |
| [talk:w3-1:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Heart | 12.6 | 0755, chmod |  |  |  |  |  |  |
| [talk:w3-2:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 23.9 | `i >> 6`, `i & 63`, `w &= w - 1` |  |  |  |  |  |  |
| [talk:w3-2:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 24.9 | `i >> 6`, `i & 63`, `w &= w - 1` |  |  |  |  |  |  |
| [talk:w3-3:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Michael | 17.9 | `|r|` |  |  |  |  |  |  |
| [talk:w3-3:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Heart | 18.2 | `|r|` |  |  |  |  |  |  |
| [card:c1:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c1) | Michael | 21.4 |  |  |  |  |  |  |  |
| [card:c1:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c1) | Heart | 22.1 |  |  |  |  |  |  |  |
| [card:c1:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c1) | Michael | 36.7 |  |  |  |  |  |  |  |
| [card:c1:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c1) | Heart | 37.1 |  |  |  |  |  |  |  |
| [card:c2:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c2) | Michael | 13.8 |  |  |  |  |  |  |  |
| [card:c2:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c2) | Heart | 13.8 |  |  |  |  |  |  |  |
| [card:c6:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c6) | Michael | 16.0 |  |  |  |  |  | ✅ |  |
| [card:c6:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c6) | Heart | 16.4 |  |  |  |  |  | ✅ |  |
| [card:c7:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c7) | Michael | 16.4 |  |  |  |  |  |  |  |
| [card:c7:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c7) | Heart | 17.1 |  |  |  |  |  |  |  |
| [card:c13:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c13) | Michael | 15.8 |  |  |  |  |  |  |  |
| [card:c13:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c13) | Heart | 16.2 |  |  |  |  |  |  |  |
| [card:c13:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c13) | Michael | 36.7 |  |  |  |  |  |  |  |
| [card:c13:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c13) | Heart | 38.1 |  |  |  |  |  |  |  |
| [card:c14:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c14) | Michael | 13.5 |  |  |  |  |  |  |  |
| [card:c14:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c14) | Heart | 13.6 |  |  |  |  |  |  |  |
| [card:c14:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c14) | Michael | 37.0 |  |  |  |  |  |  |  |
| [card:c14:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c14) | Heart | 37.9 |  |  |  |  |  |  |  |
| [card:c15:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c15) | Michael | 15.5 |  |  |  |  |  |  |  |
| [card:c15:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c15) | Heart | 16.1 |  |  |  |  |  |  |  |
| [card:c16:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c16) | Michael | 12.4 |  |  |  |  |  |  |  |
| [card:c16:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c16) | Heart | 12.6 |  |  |  |  |  |  |  |
| [card:c16:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c16) | Michael | 36.0 |  |  |  |  |  |  |  |
| [card:c16:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c16) | Heart | 36.5 |  |  |  |  |  |  |  |
| [card:c17:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c17) | Michael | 11.2 |  |  |  |  |  |  |  |
| [card:c17:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c17) | Heart | 11.5 |  |  |  |  |  |  |  |
| [card:c18:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c18) | Michael | 13.8 |  |  |  |  |  |  |  |
| [card:c18:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c18) | Heart | 14.5 |  |  |  |  |  |  |  |
| [card:c18:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c18) | Michael | 28.1 |  |  |  |  |  |  |  |
| [card:c18:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c18) | Heart | 28.8 |  |  |  |  |  |  |  |
| [card:c19:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c19) | Michael | 28.4 |  |  |  |  |  |  |  |
| [card:c19:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c19) | Heart | 29.3 |  |  |  |  |  |  |  |
| [card:c20:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c20) | Michael | 17.2 |  |  |  |  |  |  |  |
| [card:c20:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c20) | Heart | 17.7 |  |  |  |  |  |  |  |
| [card:c21:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c21) | Michael | 18.1 |  |  |  |  |  |  |  |
| [card:c21:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c21) | Heart | 18.2 |  |  |  |  |  |  |  |
| [card:c22:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c22) | Michael | 21.1 |  |  |  |  |  |  |  |
| [card:c22:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c22) | Heart | 22.4 |  |  |  |  |  |  |  |
| [card:c22:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c22) | Michael | 37.2 |  |  |  |  |  |  |  |
| [card:c22:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c22) | Heart | 38.5 |  |  |  |  |  |  |  |
| [card:c23:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c23) | Michael | 17.1 |  |  |  |  |  |  |  |
| [card:c23:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c23) | Heart | 18.3 |  |  |  |  |  |  |  |
| [card:c24:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c24) | Michael | 14.0 |  |  |  |  |  |  |  |
| [card:c24:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c24) | Heart | 14.0 |  |  |  |  |  |  |  |
| [card:c24:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c24) | Michael | 42.4 |  |  |  |  |  |  |  |
| [card:c24:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c24) | Heart | 42.9 |  |  |  |  |  |  |  |
| [card:c25:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c25) | Michael | 17.9 |  |  |  |  |  |  |  |
| [card:c25:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c25) | Heart | 18.7 |  |  |  |  |  |  |  |
| [card:c26:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c26) | Michael | 19.1 |  |  |  |  |  |  |  |
| [card:c26:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c26) | Heart | 19.6 |  |  |  |  |  |  |  |
| [card:c26:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c26) | Michael | 42.5 |  |  |  |  |  |  |  |
| [card:c26:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c26) | Heart | 43.6 |  |  |  |  |  |  |  |
| [card:c28:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c28) | Michael | 22.5 |  |  |  |  |  |  |  |
| [card:c28:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c28) | Heart | 23.5 |  |  |  |  |  |  |  |
| [card:c28:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c28) | Michael | 37.3 |  |  |  |  |  |  |  |
| [card:c28:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c28) | Heart | 38.6 |  |  |  |  |  |  |  |
| [card:c30:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c30) | Michael | 19.2 |  |  |  |  |  |  |  |
| [card:c30:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c30) | Heart | 20.1 |  |  |  |  |  |  |  |
| [card:c31:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c31) | Michael | 16.1 |  |  |  |  |  |  |  |
| [card:c31:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c31) | Heart | 16.1 |  |  |  |  |  |  |  |
| [card:c31:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c31) | Michael | 31.9 |  |  |  |  |  |  |  |
| [card:c31:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c31) | Heart | 32.4 |  |  |  |  |  |  |  |
| [card:c32:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c32) | Michael | 21.6 |  |  |  |  |  |  |  |
| [card:c32:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c32) | Heart | 22.4 |  |  |  |  |  |  |  |
| [card:c32:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c32) | Michael | 24.4 |  |  |  |  |  |  |  |
| [card:c32:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c32) | Heart | 25.0 |  |  |  |  |  |  |  |
| [card:c33:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c33) | Michael | 14.4 |  |  |  |  |  |  |  |
| [card:c33:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c33) | Heart | 15.2 |  |  |  |  |  |  |  |
| [card:c34:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c34) | Michael | 15.7 |  |  |  |  |  |  |  |
| [card:c34:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c34) | Heart | 16.1 |  |  |  |  |  |  |  |
| [card:c35:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c35) | Michael | 21.3 |  |  |  |  |  |  |  |
| [card:c35:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c35) | Heart | 21.6 |  |  |  |  |  |  |  |
| [card:c40:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c40) | Michael | 24.4 |  |  |  |  |  |  |  |
| [card:c40:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c40) | Heart | 25.1 |  |  |  |  |  |  |  |
| [card:c41:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c41) | Michael | 18.6 |  |  |  |  |  |  |  |
| [card:c41:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c41) | Heart | 19.0 |  |  |  |  |  |  |  |
| [card:c42:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c42) | Michael | 22.3 |  |  |  |  |  |  |  |
| [card:c42:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c42) | Heart | 23.0 |  |  |  |  |  |  |  |
| [card:c42:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c42) | Michael | 27.3 |  |  |  |  |  |  |  |
| [card:c42:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c42) | Heart | 27.5 |  |  |  |  |  |  |  |
| [card:c43:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c43) | Michael | 18.9 |  |  |  |  |  |  |  |
| [card:c43:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c43) | Heart | 19.5 |  |  |  |  |  |  |  |
| [card:c44:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c44) | Michael | 23.1 |  |  |  |  |  |  |  |
| [card:c44:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c44) | Heart | 23.9 |  |  |  |  |  |  |  |
| [card:c44:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c44) | Michael | 31.2 |  |  |  |  |  |  |  |
| [card:c44:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c44) | Heart | 32.8 |  |  |  |  |  |  |  |
| [card:c47:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c47) | Michael | 23.4 |  |  |  |  |  |  |  |
| [card:c47:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c47) | Heart | 23.8 |  |  |  |  |  |  |  |
| [card:c57:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c57) | Michael | 32.7 |  |  |  |  |  |  |  |
| [card:c57:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c57) | Heart | 33.3 |  |  |  |  |  |  |  |
| [card:c57:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c57) | Michael | 45.5 |  |  |  |  |  |  |  |
| [card:c57:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c57) | Heart | 46.8 |  |  |  |  |  |  |  |
| [card:c58:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c58) | Michael | 26.2 |  |  |  |  |  |  |  |
| [card:c58:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c58) | Heart | 26.8 |  |  |  |  |  |  |  |
| [card:c58:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c58) | Michael | 42.7 |  |  |  |  |  |  |  |
| [card:c58:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c58) | Heart | 44.6 |  |  |  |  |  |  |  |
| [card:c59:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c59) | Michael | 37.2 |  |  |  |  |  |  |  |
| [card:c59:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c59) | Heart | 38.5 |  |  |  |  |  |  |  |
| [card:c59:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c59) | Michael | 44.3 |  |  |  |  |  |  |  |
| [card:c59:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c59) | Heart | 46.6 |  |  |  |  |  |  |  |
| [card:c60:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c60) | Michael | 28.0 |  |  |  |  |  |  |  |
| [card:c60:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c60) | Heart | 28.7 |  |  |  |  |  |  |  |
| [card:c60:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c60) | Michael | 46.2 |  |  |  |  |  |  |  |
| [card:c60:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c60) | Heart | 48.0 |  |  |  |  |  |  |  |
| [card:c61:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c61) | Michael | 33.5 |  |  |  |  |  |  |  |
| [card:c61:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c61) | Heart | 34.1 |  |  |  |  |  |  |  |
| [card:c61:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c61) | Michael | 52.1 |  |  |  |  |  |  |  |
| [card:c61:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c61) | Heart | 53.2 |  |  |  |  |  |  |  |
| [card:c62:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c62) | Michael | 28.6 |  |  |  |  |  |  |  |
| [card:c62:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c62) | Heart | 28.9 |  |  |  |  |  |  |  |
| [card:c62:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c62) | Michael | 40.9 |  |  |  |  |  |  |  |
| [card:c62:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c62) | Heart | 42.0 |  |  |  |  |  |  |  |
| [card:c63:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c63) | Michael | 34.3 |  |  |  |  |  |  |  |
| [card:c63:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c63) | Heart | 35.4 |  |  |  |  |  |  |  |
| [card:c63:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c63) | Michael | 43.1 |  |  |  |  |  |  |  |
| [card:c63:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c63) | Heart | 44.0 |  |  |  |  |  |  |  |
| [card:c64:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c64) | Michael | 22.2 |  |  |  |  |  |  |  |
| [card:c64:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c64) | Heart | 23.1 |  |  |  |  |  |  |  |
| [card:c64:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c64) | Michael | 52.3 |  |  |  |  |  |  |  |
| [card:c64:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c64) | Heart | 53.2 |  |  |  |  |  |  |  |
| [card:c65:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c65) | Michael | 39.1 |  |  |  |  |  |  |  |
| [card:c65:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c65) | Heart | 40.1 |  |  |  |  |  |  |  |
| [card:c65:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c65) | Michael | 41.2 |  |  |  |  |  |  |  |
| [card:c65:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c65) | Heart | 42.7 |  |  |  |  |  |  |  |
| [card:c66:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c66) | Michael | 28.7 |  |  |  |  |  |  |  |
| [card:c66:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c66) | Heart | 29.4 |  |  |  |  |  |  |  |
| [card:c66:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c66) | Michael | 38.8 |  |  |  |  |  |  |  |
| [card:c66:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c66) | Heart | 40.4 |  |  |  |  |  |  |  |
| [card:c67:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c67) | Michael | 36.4 |  |  |  |  |  |  |  |
| [card:c67:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c67) | Heart | 38.0 |  |  |  |  |  |  |  |
| [card:c67:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c67) | Michael | 44.9 |  |  |  |  |  |  |  |
| [card:c67:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c67) | Heart | 46.4 |  |  |  |  |  |  |  |
| [card:c68:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c68) | Michael | 35.8 |  |  |  |  |  |  |  |
| [card:c68:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c68) | Heart | 37.1 |  |  |  |  |  |  |  |
| [card:c68:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c68) | Michael | 42.9 |  |  |  |  |  |  |  |
| [card:c68:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c68) | Heart | 44.1 |  |  |  |  |  |  |  |
| [card:c69:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c69) | Michael | 29.6 |  |  |  |  |  |  |  |
| [card:c69:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c69) | Heart | 29.8 |  |  |  |  |  |  |  |
| [card:c69:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c69) | Michael | 41.4 |  |  |  |  |  |  |  |
| [card:c69:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c69) | Heart | 42.3 |  |  |  |  |  |  |  |
| [card:c70:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c70) | Michael | 28.1 |  |  |  |  |  |  |  |
| [card:c70:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c70) | Heart | 27.8 |  |  |  |  |  |  |  |
| [card:c70:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c70) | Michael | 43.4 |  |  |  |  |  |  |  |
| [card:c70:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c70) | Heart | 45.0 |  |  |  |  |  |  |  |
| [card:c71:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c71) | Michael | 30.6 |  |  |  |  |  |  |  |
| [card:c71:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c71) | Heart | 31.1 |  |  |  |  |  |  |  |
| [card:c71:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c71) | Michael | 40.1 |  |  |  |  |  |  |  |
| [card:c71:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c71) | Heart | 40.8 |  |  |  |  |  |  |  |
| [card:c72:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c72) | Michael | 36.8 |  |  |  |  |  |  |  |
| [card:c72:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c72) | Heart | 37.9 |  |  |  |  |  |  |  |
| [card:c72:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c72) | Michael | 44.1 |  |  |  |  |  |  |  |
| [card:c72:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c72) | Heart | 45.6 |  |  |  |  |  |  |  |
| [card:c73:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c73) | Michael | 38.6 |  |  |  |  |  |  |  |
| [card:c73:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c73) | Heart | 39.5 |  |  |  |  |  |  |  |
| [card:c73:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c73) | Michael | 39.9 |  |  |  |  |  |  |  |
| [card:c73:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c73) | Heart | 40.5 |  |  |  |  |  |  |  |
| [card:c74:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c74) | Michael | 43.5 |  |  |  |  |  |  |  |
| [card:c74:jvm](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c74) | Heart | 44.8 |  |  |  |  |  |  |  |
| [card:c74:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c74) | Michael | 44.0 |  |  |  |  |  |  |  |
| [card:c74:short](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/cards/c74) | Heart | 44.9 |  |  |  |  |  |  |  |
| [flow:atomic-add](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/atomic) | Michael | 40.0 |  |  |  |  |  |  |  |
| [flow:atomic-add](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/atomic) | Heart | 41.2 |  |  |  |  |  |  |  |
| [flow:atomic-cas](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/atomic) | Michael | 40.9 |  |  |  |  |  |  |  |
| [flow:atomic-cas](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/atomic) | Heart | 42.5 |  |  |  |  |  |  |  |
| [flow:backward](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/std) | Michael | 41.5 |  |  |  |  |  |  |  |
| [flow:backward](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/std) | Heart | 42.7 |  |  |  |  |  |  |  |
| [flow:broken](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/stop) | Michael | 39.8 |  |  |  |  |  |  |  |
| [flow:broken](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/stop) | Heart | 40.6 |  |  |  |  |  |  |  |
| [flow:chain](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/lazy) | Michael | 39.5 |  |  |  |  |  |  |  |
| [flow:chain](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/lazy) | Heart | 40.3 |  |  |  |  |  |  |  |
| [flow:chan-buffer](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/channel) | Michael | 34.9 |  |  |  |  |  |  |  |
| [flow:chan-buffer](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/channel) | Heart | 35.9 |  |  |  |  |  |  |  |
| [flow:chan-close](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/channel) | Michael | 39.2 |  |  |  |  |  |  |  |
| [flow:chan-close](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/channel) | Heart | 40.9 |  |  |  |  |  |  |  |
| [flow:chan-hand](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/channel) | Michael | 39.6 |  |  |  |  |  |  |  |
| [flow:chan-hand](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/channel) | Heart | 40.3 |  |  |  |  |  |  |  |
| [flow:cond-for](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/cond) | Michael | 37.2 |  |  |  |  |  |  |  |
| [flow:cond-for](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/cond) | Heart | 38.3 |  |  |  |  |  |  |  |
| [flow:cond-wait](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/cond) | Michael | 41.7 |  |  |  |  |  |  |  |
| [flow:cond-wait](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/cond) | Heart | 43.9 |  |  |  |  |  |  |  |
| [flow:cond-why](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/cond) | Michael | 36.4 |  |  |  |  |  |  |  |
| [flow:cond-why](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/cond) | Heart | 37.7 |  |  |  |  |  |  |  |
| [flow:ctx-cancel](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/context) | Michael | 43.8 |  |  |  |  |  |  |  |
| [flow:ctx-cancel](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/context) | Heart | 44.9 |  |  |  |  |  |  |  |
| [flow:defer](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/stop) | Michael | 43.6 |  |  |  |  |  |  |  |
| [flow:defer](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/stop) | Heart | 43.5 |  |  |  |  |  |  |  |
| [flow:endless](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/lazy) | Michael | 39.9 |  |  |  |  |  |  |  |
| [flow:endless](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/lazy) | Heart | 40.9 |  |  |  |  |  |  |  |
| [flow:keys](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/std) | Michael | 39.8 |  |  |  |  |  |  |  |
| [flow:keys](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/std) | Heart | 41.1 |  |  |  |  |  |  |  |
| [flow:lines](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/lazy) | Michael | 42.0 |  |  |  |  |  |  |  |
| [flow:lines](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/lazy) | Heart | 43.0 |  |  |  |  |  |  |  |
| [flow:mem-both](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/memory) | Michael | 42.1 |  |  |  |  |  |  |  |
| [flow:mem-both](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/memory) | Heart | 43.4 |  |  |  |  |  |  |  |
| [flow:mem-letter](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/memory) | Michael | 42.2 |  |  |  |  |  |  |  |
| [flow:mem-letter](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/memory) | Heart | 43.7 |  |  |  |  |  |  |  |
| [flow:mutex-forgot](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/mutex) | Michael | 41.0 |  |  |  |  |  |  |  |
| [flow:mutex-forgot](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/mutex) | Heart | 41.9 |  |  |  |  |  |  |  |
| [flow:mutex-lock](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/mutex) | Michael | 41.7 |  |  |  |  |  |  |  |
| [flow:mutex-lock](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/mutex) | Heart | 43.4 |  |  |  |  |  |  |  |
| [flow:mutex-lost](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/mutex) | Michael | 38.4 |  |  |  |  |  |  |  |
| [flow:mutex-lost](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/mutex) | Heart | 39.7 |  |  |  |  |  |  |  |
| [flow:mutex-starve](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/mutex) | Michael | 37.8 |  |  |  |  |  |  |  |
| [flow:mutex-starve](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/mutex) | Heart | 39.2 |  |  |  |  |  |  |  |
| [flow:once-do](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/once) | Michael | 38.9 |  |  |  |  |  |  |  |
| [flow:once-do](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/once) | Heart | 40.4 |  |  |  |  |  |  |  |
| [flow:once-panic](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/once) | Michael | 39.5 |  |  |  |  |  |  |  |
| [flow:once-panic](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/once) | Heart | 40.7 |  |  |  |  |  |  |  |
| [flow:order](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/seq) | Michael | 39.7 |  |  |  |  |  |  |  |
| [flow:order](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/seq) | Heart | 40.4 |  |  |  |  |  |  |  |
| [flow:pool-gc](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/pool) | Michael | 32.9 |  |  |  |  |  |  |  |
| [flow:pool-gc](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/pool) | Heart | 33.9 |  |  |  |  |  |  |  |
| [flow:pool-shelf](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/pool) | Michael | 35.3 |  |  |  |  |  |  |  |
| [flow:pool-shelf](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/pool) | Heart | 36.4 |  |  |  |  |  |  |  |
| [flow:pool-why](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/pool) | Michael | 40.7 |  |  |  |  |  |  |  |
| [flow:pool-why](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/pool) | Heart | 41.6 |  |  |  |  |  |  |  |
| [flow:pull](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/pull) | Michael | 40.7 |  |  |  |  |  |  |  |
| [flow:pull](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/iterators/pull) | Heart | 42.6 |  |  |  |  |  |  |  |
| [flow:rw-queue](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/rwmutex) | Michael | 40.0 |  |  |  |  |  |  |  |
| [flow:rw-queue](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/rwmutex) | Heart | 40.9 |  |  |  |  |  |  |  |
| [flow:rw-recursive](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/rwmutex) | Michael | 37.3 |  |  |  |  |  |  |  |
| [flow:rw-recursive](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/rwmutex) | Heart | 38.4 |  |  |  |  |  |  |  |
| [flow:select-both](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/select) | Michael | 35.7 |  |  |  |  |  |  |  |
| [flow:select-both](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/select) | Heart | 36.7 |  |  |  |  |  |  |  |
| [flow:select-default](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/select) | Michael | 37.1 |  |  |  |  |  |  |  |
| [flow:select-default](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/select) | Heart | 38.0 |  |  |  |  |  |  |  |
| [flow:select-sleep](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/select) | Michael | 36.6 |  |  |  |  |  |  |  |
| [flow:select-sleep](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/select) | Heart | 37.5 |  |  |  |  |  |  |  |
| [flow:sem-park](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/semaphore) | Michael | 35.4 |  |  |  |  |  |  |  |
| [flow:sem-park](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/semaphore) | Heart | 36.5 |  |  |  |  |  |  |  |
| [flow:wg-late](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/waitgroup) | Michael | 41.1 |  |  |  |  |  |  |  |
| [flow:wg-late](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/waitgroup) | Heart | 41.6 |  |  |  |  |  |  |  |
| [flow:wg-wait](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/waitgroup) | Michael | 38.3 |  |  |  |  |  |  |  |
| [flow:wg-wait](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/primitives/waitgroup) | Heart | 39.0 |  |  |  |  |  |  |  |
| [plan:w1-sat-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Michael | 29.3 |  |  |  |  |  |  |  |
| [plan:w1-sat-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Heart | 30.0 |  |  |  |  |  |  |  |
| [plan:w1-sat-10](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Michael | 52.5 |  |  |  |  |  |  |  |
| [plan:w1-sat-10](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Heart | 53.9 |  |  |  |  |  |  |  |
| [plan:w1-wed-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/wed) | Michael | 33.0 |  |  |  |  |  |  |  |
| [plan:w1-wed-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/wed) | Heart | 34.1 |  |  |  |  |  |  |  |
| [plan:w2-mon-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/mon) | Michael | 25.3 |  |  |  |  |  |  |  |
| [plan:w2-mon-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/mon) | Heart | 25.3 |  |  |  |  |  |  |  |
| [plan:w2-mon-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/mon) | Michael | 26.3 |  |  |  |  |  |  |  |
| [plan:w2-mon-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/mon) | Heart | 26.4 |  |  |  |  |  |  |  |
| [plan:w2-sat-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/sat) | Michael | 38.6 |  |  |  |  |  |  |  |
| [plan:w2-sat-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/sat) | Heart | 40.0 |  |  |  |  |  |  |  |
| [plan:w2-sat-4](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/sat) | Michael | 55.2 |  |  |  |  |  |  |  |
| [plan:w2-sat-4](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/sat) | Heart | 56.3 |  |  |  |  |  |  |  |
| [plan:w2-thu-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/thu) | Michael | 42.9 |  |  |  |  |  |  |  |
| [plan:w2-thu-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/thu) | Heart | 44.2 |  |  |  |  |  |  |  |
| [plan:w2-tue-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/tue) | Michael | 21.7 |  |  |  |  |  |  |  |
| [plan:w2-tue-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/tue) | Heart | 22.0 |  |  |  |  |  |  |  |
| [plan:w2-tue-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/tue) | Michael | 29.7 |  |  |  |  |  |  |  |
| [plan:w2-tue-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w2/tue) | Heart | 30.8 |  |  |  |  |  |  |  |
| [plan:w3-mon-4](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Michael | 40.3 |  |  |  |  |  |  |  |
| [plan:w3-mon-4](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Heart | 41.6 |  |  |  |  |  |  |  |
| [plan:w3-sat-14](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 44.6 |  |  |  |  |  |  |  |
| [plan:w3-sat-14](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 45.8 |  |  |  |  |  |  |  |
| [plan:w3-tue-6](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Michael | 34.3 |  |  |  |  |  |  |  |
| [plan:w3-tue-6](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Heart | 35.4 |  |  |  |  |  |  |  |
| [plan:w4-sat-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/sat) | Michael | 27.8 |  |  |  |  |  |  |  |
| [plan:w4-sat-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/sat) | Heart | 28.9 |  |  |  |  |  |  |  |
| [plan:w4-thu-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/thu) | Michael | 28.3 |  |  |  |  |  |  |  |
| [plan:w4-thu-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/thu) | Heart | 29.2 |  |  |  |  |  |  |  |
| [plan:w4-tue-4](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/tue) | Michael | 25.6 |  |  |  |  |  |  |  |
| [plan:w4-tue-4](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/tue) | Heart | 26.6 |  |  |  |  |  |  |  |
| [plan:w4-wed-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/wed) | Michael | 20.6 |  |  |  |  |  |  |  |
| [plan:w4-wed-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/wed) | Heart | 21.3 |  |  |  |  |  |  |  |
| [plan:w4-wed-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/wed) | Michael | 26.3 |  |  |  |  |  |  |  |
| [plan:w4-wed-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w4/wed) | Heart | 27.7 |  |  |  |  |  |  |  |
| [plan:w5-mon-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/mon) | Michael | 38.5 |  |  |  |  |  |  |  |
| [plan:w5-mon-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/mon) | Heart | 39.7 |  |  |  |  |  |  |  |
| [plan:w5-sat-4](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/sat) | Michael | 25.6 |  |  |  |  |  |  |  |
| [plan:w5-sat-4](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/sat) | Heart | 26.2 |  |  |  |  |  |  |  |
| [plan:w5-thu-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/thu) | Michael | 40.2 |  |  |  |  |  |  |  |
| [plan:w5-thu-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/thu) | Heart | 41.7 |  |  |  |  |  |  |  |
| [plan:w5-thu-3](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/thu) | Michael | 38.6 |  |  |  |  |  |  |  |
| [plan:w5-thu-3](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/thu) | Heart | 39.3 |  |  |  |  |  |  |  |
| [plan:w5-tue-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/tue) | Michael | 40.8 |  |  |  |  |  |  |  |
| [plan:w5-tue-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/tue) | Heart | 42.0 |  |  |  |  |  |  |  |
| [plan:w5-tue-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/tue) | Michael | 28.7 |  |  |  |  |  |  |  |
| [plan:w5-tue-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/tue) | Heart | 29.9 |  |  |  |  |  |  |  |
| [plan:w5-tue-3](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/tue) | Michael | 25.5 |  |  |  |  |  |  |  |
| [plan:w5-tue-3](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/tue) | Heart | 26.5 |  |  |  |  |  |  |  |
| [plan:w5-wed-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/wed) | Michael | 29.0 |  |  |  |  |  |  |  |
| [plan:w5-wed-1](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/wed) | Heart | 30.1 |  |  |  |  |  |  |  |
| [plan:w5-wed-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/wed) | Michael | 34.4 |  |  |  |  |  |  |  |
| [plan:w5-wed-2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w5/wed) | Heart | 35.3 |  |  |  |  |  |  |  |
| [practice:p-account:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-account) | Michael | 41.4 |  |  |  |  |  |  |  |
| [practice:p-account:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-account) | Heart | 42.5 |  |  |  |  |  |  |  |
| [practice:p-allocate:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-allocate) | Michael | 33.0 |  |  |  |  |  |  |  |
| [practice:p-allocate:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-allocate) | Heart | 33.7 |  |  |  |  |  |  |  |
| [practice:p-bitset:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-bitset) | Michael | 38.0 |  |  |  |  |  |  |  |
| [practice:p-bitset:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-bitset) | Heart | 38.9 |  |  |  |  |  |  |  |
| [practice:p-condqueue:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-condqueue) | Michael | 53.9 |  |  |  |  |  |  |  |
| [practice:p-condqueue:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-condqueue) | Heart | 55.5 |  |  |  |  |  |  |  |
| [practice:p-detached:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-detached) | Michael | 44.3 |  |  |  |  |  |  |  |
| [practice:p-detached:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-detached) | Heart | 46.1 |  |  |  |  |  |  |  |
| [practice:p-dlq:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-dlq) | Michael | 52.7 |  |  |  |  |  |  |  |
| [practice:p-dlq:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-dlq) | Heart | 53.8 |  |  |  |  |  |  |  |
| [practice:p-earlyreturn:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-earlyreturn) | Michael | 42.2 |  |  |  |  |  |  |  |
| [practice:p-earlyreturn:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-earlyreturn) | Heart | 42.9 |  |  |  |  |  |  |  |
| [practice:p-emptylist:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-emptylist) | Michael | 35.7 |  |  |  |  |  |  |  |
| [practice:p-emptylist:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-emptylist) | Heart | 36.5 |  |  |  |  |  |  |  |
| [practice:p-fanin:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-fanin) | Michael | 29.2 |  |  |  |  |  |  |  |
| [practice:p-fanin:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-fanin) | Heart | 29.4 |  |  |  |  |  |  |  |
| [practice:p-generics:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-generics) | Michael | 39.4 |  |  |  |  |  |  |  |
| [practice:p-generics:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-generics) | Heart | 40.3 |  |  |  |  |  |  |  |
| [practice:p-getaccount:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-getaccount) | Michael | 48.2 |  |  |  |  |  |  |  |
| [practice:p-getaccount:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-getaccount) | Heart | 48.4 |  |  |  |  |  |  |  |
| [practice:p-lazyload:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-lazyload) | Michael | 44.1 |  |  |  |  |  |  |  |
| [practice:p-lazyload:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-lazyload) | Heart | 45.0 |  |  |  |  |  |  |  |
| [practice:p-midrows:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-midrows) | Michael | 36.1 |  |  |  |  |  |  |  |
| [practice:p-midrows:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-midrows) | Heart | 37.3 |  |  |  |  |  |  |  |
| [practice:p-moneyjson:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-moneyjson) | Michael | 51.6 |  |  |  |  |  |  |  |
| [practice:p-moneyjson:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-moneyjson) | Heart | 53.0 |  |  |  |  |  |  |  |
| [practice:p-nullcols:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-nullcols) | Michael | 43.5 |  |  |  |  |  |  |  |
| [practice:p-nullcols:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-nullcols) | Heart | 44.3 |  |  |  |  |  |  |  |
| [practice:p-outboxsql:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-outboxsql) | Michael | 47.7 |  |  |  |  |  |  |  |
| [practice:p-outboxsql:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-outboxsql) | Heart | 49.2 |  |  |  |  |  |  |  |
| [practice:p-overflow:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-overflow) | Michael | 49.9 |  |  |  |  |  |  |  |
| [practice:p-overflow:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-overflow) | Heart | 50.9 |  |  |  |  |  |  |  |
| [practice:p-paybatch:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-paybatch) | Michael | 37.9 |  |  |  |  |  |  |  |
| [practice:p-paybatch:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-paybatch) | Heart | 39.0 |  |  |  |  |  |  |  |
| [practice:p-paysort:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-paysort) | Michael | 44.4 |  |  |  |  |  |  |  |
| [practice:p-paysort:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-paysort) | Heart | 45.7 |  |  |  |  |  |  |  |
| [practice:p-peak:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-peak) | Michael | 50.6 |  |  |  |  |  |  |  |
| [practice:p-peak:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-peak) | Heart | 51.5 |  |  |  |  |  |  |  |
| [practice:p-perm:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-perm) | Michael | 38.1 |  |  |  |  |  |  |  |
| [practice:p-perm:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-perm) | Heart | 38.4 |  |  |  |  |  |  |  |
| [practice:p-pipeline:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-pipeline) | Michael | 43.9 |  |  |  |  |  |  |  |
| [practice:p-pipeline:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-pipeline) | Heart | 45.3 |  |  |  |  |  |  |  |
| [practice:p-poolbuf:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-poolbuf) | Michael | 59.8 |  |  |  |  |  |  |  |
| [practice:p-poolbuf:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-poolbuf) | Heart | 60.5 |  |  |  |  |  |  |  |
| [practice:p-querytimeout:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-querytimeout) | Michael | 48.7 |  |  |  |  |  |  |  |
| [practice:p-querytimeout:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-querytimeout) | Heart | 49.9 |  |  |  |  |  |  |  |
| [practice:p-quotebook:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-quotebook) | Michael | 56.5 |  |  |  |  |  |  |  |
| [practice:p-quotebook:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-quotebook) | Heart | 58.1 |  |  |  |  |  |  |  |
| [practice:p-reconcile:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-reconcile) | Michael | 61.0 |  |  |  |  |  |  |  |
| [practice:p-reconcile:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-reconcile) | Heart | 63.4 |  |  |  |  |  |  |  |
| [practice:p-registry:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-registry) | Michael | 43.0 |  |  |  |  |  |  |  |
| [practice:p-registry:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-registry) | Heart | 44.6 |  |  |  |  |  |  |  |
| [practice:p-removeslice:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-removeslice) | Michael | 35.3 |  |  |  |  |  |  |  |
| [practice:p-removeslice:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-removeslice) | Heart | 36.3 |  |  |  |  |  |  |  |
| [practice:p-retrytx:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-retrytx) | Michael | 56.3 |  |  |  |  |  |  |  |
| [practice:p-retrytx:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-retrytx) | Heart | 57.6 |  |  |  |  |  |  |  |
| [practice:p-rowsiter:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-rowsiter) | Michael | 46.2 |  |  |  |  |  |  |  |
| [practice:p-rowsiter:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-rowsiter) | Heart | 46.9 |  |  |  |  |  |  |  |
| [practice:p-rwcache:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-rwcache) | Michael | 44.6 |  |  |  |  |  |  |  |
| [practice:p-rwcache:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-rwcache) | Heart | 45.1 |  |  |  |  |  |  |  |
| [practice:p-safecache:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-safecache) | Michael | 36.7 |  |  |  |  |  |  |  |
| [practice:p-safecache:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-safecache) | Heart | 37.5 |  |  |  |  |  |  |  |
| [practice:p-singleflight:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-singleflight) | Michael | 52.7 |  |  |  |  |  |  |  |
| [practice:p-singleflight:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-singleflight) | Heart | 54.3 |  |  |  |  |  |  |  |
| [practice:p-txsum:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-txsum) | Michael | 41.3 |  |  |  |  |  |  |  |
| [practice:p-txsum:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-txsum) | Heart | 41.6 |  |  |  |  |  |  |  |
| [practice:p-validation:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-validation) | Michael | 29.6 |  |  |  |  |  |  |  |
| [practice:p-validation:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-validation) | Heart | 30.2 |  |  |  |  |  |  |  |
| [practice:p-withtx:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-withtx) | Michael | 48.9 |  |  |  |  |  |  |  |
| [practice:p-withtx:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-withtx) | Heart | 50.4 |  |  |  |  |  |  |  |
| [practice:p-workerpool:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-workerpool) | Michael | 42.0 |  |  |  |  |  |  |  |
| [practice:p-workerpool:talk](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/practice/p-workerpool) | Heart | 43.5 |  |  |  |  |  |  |  |
| [quiz:q2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q2) | Michael | 28.6 |  |  |  |  |  |  |  |
| [quiz:q2](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q2) | Heart | 29.4 |  |  |  |  |  |  |  |
| [quiz:q28](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q28) | Michael | 28.2 |  |  |  |  |  |  |  |
| [quiz:q28](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q28) | Heart | 29.0 |  |  |  |  |  |  |  |
| [quiz:q29](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q29) | Michael | 23.3 |  |  |  |  |  |  |  |
| [quiz:q29](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q29) | Heart | 23.8 |  |  |  |  |  |  |  |
| [quiz:q56](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q56) | Michael | 16.3 |  |  |  |  |  |  |  |
| [quiz:q56](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q56) | Heart | 17.2 |  |  |  |  |  |  |  |
| [quiz:q57](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q57) | Michael | 11.8 |  |  |  |  |  |  |  |
| [quiz:q57](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/quiz/q57) | Heart | 12.1 |  |  |  |  |  |  |  |
| [talk:lc49:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Michael | 15.2 |  |  |  |  |  |  |  |
| [talk:lc49:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Heart | 15.2 |  |  |  |  |  |  |  |
| [talk:lc49:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Michael | 4.9 |  |  |  |  |  |  |  |
| [talk:lc49:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Heart | 5.1 |  |  |  |  |  |  |  |
| [talk:lc49:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Michael | 7.1 |  |  |  |  |  |  |  |
| [talk:lc49:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Heart | 6.8 |  |  |  |  |  |  |  |
| [talk:lc49:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Michael | 5.4 |  |  |  |  |  |  |  |
| [talk:lc49:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Heart | 5.5 |  |  |  |  |  |  |  |
| [talk:lc49:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Michael | 15.3 |  |  |  |  |  |  |  |
| [talk:lc49:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/mon) | Heart | 15.7 |  |  |  |  |  |  |  |
| [talk:lc136:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 5.4 |  |  |  |  |  |  |  |
| [talk:lc136:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 5.4 |  |  |  |  |  |  |  |
| [talk:lc136:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 2.4 |  |  |  |  |  |  |  |
| [talk:lc136:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 2.5 |  |  |  |  |  |  |  |
| [talk:lc136:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 5.1 |  |  |  |  |  |  |  |
| [talk:lc136:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 5.3 |  |  |  |  |  |  |  |
| [talk:lc136:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 9.4 |  |  |  |  |  |  |  |
| [talk:lc136:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 9.8 |  |  |  |  |  |  |  |
| [talk:lc191:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Michael | 10.6 |  |  |  |  |  |  |  |
| [talk:lc191:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Heart | 10.8 |  |  |  |  |  |  |  |
| [talk:lc191:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Michael | 6.7 |  |  |  |  |  |  |  |
| [talk:lc191:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Heart | 6.4 |  |  |  |  |  |  |  |
| [talk:lc191:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Michael | 9.2 |  |  |  |  |  |  |  |
| [talk:lc191:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/mon) | Heart | 9.2 |  |  |  |  |  |  |  |
| [talk:lc338:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 4.7 |  |  |  |  |  |  |  |
| [talk:lc338:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 4.8 |  |  |  |  |  |  |  |
| [talk:lc338:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 3.5 |  |  |  |  |  |  |  |
| [talk:lc338:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 3.4 |  |  |  |  |  |  |  |
| [talk:lc338:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 6.4 |  |  |  |  |  |  |  |
| [talk:lc338:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 6.6 |  |  |  |  |  |  |  |
| [talk:money-json:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Michael | 40.5 |  |  |  |  |  |  |  |
| [talk:money-json:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Heart | 41.7 |  |  |  |  |  |  |  |
| [talk:money-json:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Michael | 7.6 |  |  |  |  |  |  |  |
| [talk:money-json:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Heart | 7.3 |  |  |  |  |  |  |  |
| [talk:money-json:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Michael | 4.0 |  |  |  |  |  |  |  |
| [talk:money-json:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Heart | 4.1 |  |  |  |  |  |  |  |
| [talk:money-json:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Michael | 21.5 |  |  |  |  |  |  |  |
| [talk:money-json:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Heart | 22.3 |  |  |  |  |  |  |  |
| [talk:money-json:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Michael | 25.6 |  |  |  |  |  |  |  |
| [talk:money-json:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/sat) | Heart | 26.3 |  |  |  |  |  |  |  |
| [talk:money-overflow:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 27.1 |  |  |  |  |  |  |  |
| [talk:money-overflow:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 27.1 |  |  |  |  |  |  |  |
| [talk:money-overflow:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 7.7 |  |  |  |  |  |  |  |
| [talk:money-overflow:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 7.4 |  |  |  |  |  |  |  |
| [talk:money-overflow:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 1.1 |  |  |  |  |  |  |  |
| [talk:money-overflow:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 1.0 |  |  |  |  |  |  |  |
| [talk:money-overflow:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 15.8 |  |  |  |  |  |  |  |
| [talk:money-overflow:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 16.7 |  |  |  |  |  |  |  |
| [talk:money-overflow:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Michael | 19.3 |  |  |  |  |  |  |  |
| [talk:money-overflow:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/sat) | Heart | 19.8 |  |  |  |  |  |  |  |
| [talk:money-sort:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Michael | 26.3 |  |  |  |  |  |  |  |
| [talk:money-sort:approach](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Heart | 27.1 |  |  |  |  |  |  |  |
| [talk:money-sort:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Michael | 4.9 |  |  |  |  |  |  |  |
| [talk:money-sort:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Heart | 4.7 |  |  |  |  |  |  |  |
| [talk:money-sort:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Michael | 13.5 |  |  |  |  |  |  |  |
| [talk:money-sort:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Heart | 13.4 |  |  |  |  |  |  |  |
| [talk:money-sort:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Michael | 11.5 |  |  |  |  |  |  |  |
| [talk:money-sort:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Heart | 12.2 |  |  |  |  |  |  |  |
| [talk:money-sort:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Michael | 13.5 |  |  |  |  |  |  |  |
| [talk:money-sort:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w1/thu) | Heart | 13.5 |  |  |  |  |  |  |  |
| [talk:w3-1:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Michael | 8.5 |  |  |  |  |  |  |  |
| [talk:w3-1:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Heart | 8.8 |  |  |  |  |  |  |  |
| [talk:w3-1:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Michael | 9.9 |  |  |  |  |  |  |  |
| [talk:w3-1:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Heart | 10.0 |  |  |  |  |  |  |  |
| [talk:w3-1:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Michael | 12.6 |  |  |  |  |  |  |  |
| [talk:w3-1:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/tue) | Heart | 13.0 |  |  |  |  |  |  |  |
| [talk:w3-2:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 6.3 |  |  |  |  |  |  |  |
| [talk:w3-2:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 6.3 |  |  |  |  |  |  |  |
| [talk:w3-2:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 16.5 |  |  |  |  |  |  |  |
| [talk:w3-2:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 17.1 |  |  |  |  |  |  |  |
| [talk:w3-2:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 13.4 |  |  |  |  |  |  |  |
| [talk:w3-2:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 13.8 |  |  |  |  |  |  |  |
| [talk:w3-2:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Michael | 11.4 |  |  |  |  |  |  |  |
| [talk:w3-2:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/wed) | Heart | 11.5 |  |  |  |  |  |  |  |
| [talk:w3-3:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Michael | 5.6 |  |  |  |  |  |  |  |
| [talk:w3-3:clarify](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Heart | 5.6 |  |  |  |  |  |  |  |
| [talk:w3-3:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Michael | 2.6 |  |  |  |  |  |  |  |
| [talk:w3-3:complexity](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Heart | 2.7 |  |  |  |  |  |  |  |
| [talk:w3-3:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Michael | 11.9 |  |  |  |  |  |  |  |
| [talk:w3-3:edge](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Heart | 12.0 |  |  |  |  |  |  |  |
| [talk:w3-3:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Michael | 19.7 |  |  |  |  |  |  |  |
| [talk:w3-3:followUp](https://aleksbeloushkin-srb.github.io/golang-interview-prep/#/plan/w3/thu) | Heart | 20.2 |  |  |  |  |  |  |  |

## Что читает синтезатор

Текст для речи отличается от экранного только чтением кода и чисел. Если смысл расходится с экраном — это ошибка, её нужно отметить.

**card:c2:short** (хеш текста `6e075d49`)

> Yes, for example in a bank app: two withdrawals can both pass the balance check even when every read and write is locked. That is a race condition without a data race. A race condition is a timing-dependent logic bug; a data race is narrower: unsynchronized access to the same memory with at least one write, which dash race can detect. Here the check and the withdrawal take the lock separately, a check-then-act, so they must become one atomic step, for example one critical section.

**card:c6:short** (хеш текста `733a8883`)

> To resume a goroutine, the runtime restores only a little state, in user space: which goroutine is current, where its stack is, and where to continue. They are saved in the goroutine's sched field, and gogo, a short assembly routine that switches to a goroutine, new or paused, loads them: on A-M-D sixty-four it puts the G into register R14, restores the stack pointer, R-S-P, and jumps to the saved program counter, P-C. Goroutines don't switch directly to each other. When one blocks, m-call saves it and moves the thread to g-zero, a special goroutine that runs on the thread's system stack. The scheduler runs there and picks the next goroutine, and gogo switches to it.

**card:c7:short** (хеш текста `eaf915bb`)

> Go max procs limits parallel Go code: with Go max procs set to four, at most four goroutines run Go code at the same moment. That is because Go max procs is the number of P's, and a P is the right to run Go code. By default it follows the C-P-U's the process may use, since Go one 25 also the cgroup limit; a goroutine, G, runs on an O-S thread, M, only while that thread holds a P. Threads can still outnumber P's, because a thread blocked for long in a system call or in C-Go can lose its P to another thread.

**card:c12:jvm** (хеш текста `b71dea61`)

> In Java a stuck platform thread shows up in a thread dump under its name. Goroutines have I-D's in dumps but no names and no public I-D A-P-I, so you find a leak by grouping identical stacks, or by pprof labels, and watching which group grows.

**card:c12:short** (хеш текста `76dbf524`)

> A goroutine leak is like a memory leak: a goroutine outlives its work and never finishes. Usually it is stuck on a channel, a lock or I-O with no timeout; the G-C never collects it. So every goroutine needs an exit: whoever starts one must be able to stop it. Since Go one 27, the goroutine-leak profile lists goroutines blocked on a channel, mutex or Wait Group that the G-C finds unreachable. Other leaks, for example on I-O, show up as a stack group that keeps growing in the goroutine profile. In tests, Uber's go-leak library fails the test if goroutines are left behind.

**card:c15:short** (хеш текста `1908ef04`)

> Channels and mutexes coordinate goroutines but answer different questions: who owns the data, and what must change together. Use a channel to hand over ownership or signal an event, for example a producer passing jobs to workers. Use a mutex to protect shared state with an invariant, such as a balance whose check and update need one lock. Channels are not lock-free either: hchan, their runtime struct, has its own lock. The third option, confinement, needs no lock on the data: only one goroutine touches it, or each gets its own copy. A sent pointer is not a copy.

**card:c17:short** (хеш текста `bd685eac`)

> If a receiver is already waiting, the send skips the buffer. The sending goroutine copies the value straight into the receiver's variable, usually on its stack, under the channel lock. If nobody waits and there is room, the value goes into the buffer, which lives on the heap. With no room, the sender parks: on an unbuffered channel a receiver later copies the value from the sender's stack; on a full buffer it takes the oldest value and moves the sender's into the freed slot. It is safe because a goroutine parked on a channel has active Stack Chans set, so moving its stack requires the same channel locks.

**card:c20:short** (хеш текста `143c18ce`)

> Compare-and-swap means: if x still holds the value I saw, replace it with mine, and the hardware checks and writes as one indivisible step. In Go it is atomic dot Compare And Swap Int64, called with the address of x, old and new, which returns false if x no longer equals old, usually because another goroutine changed it. For an update such as an increment you re-read and retry in a loop; for a one-time claim from 0 to 1, false means another goroutine won. A separate Load and Store leave a gap: two goroutines can both read 0 and both write 1, each believing it won, while with C-A-S exactly one succeeds. It covers one variable, so an invariant across several fields usually needs a mutex.

**card:c21:short** (хеш текста `7ba0b62c`)

> sync dot Mutex is a state word plus a semaphore. Lock first tries one C-A-S from unlocked to locked; without contention, that is all. If the mutex is held, the goroutine may spin briefly and retry, and sleeps on the semaphore only if it is still held. Unlock wakes at most one waiter; in normal mode it races newcomers already running and often loses: fast, but unfair. A waiter that waited over one millisecond and loses again switches the mutex to starvation mode, where Unlock hands it straight to the first waiter. So one millisecond is a mode threshold, not a timeout.

**card:c23:short** (хеш текста `c4489bb9`)

> The stack is each goroutine's own memory for function calls. Values that stay local to a call live in its frame and disappear when the function returns, so allocating there is nearly free. The heap is shared memory for values that must outlive the call or be reachable from elsewhere; the runtime allocator hands it out, and the G-C later frees what is no longer used. That is the fundamental difference: the stack cleans up after itself, the heap needs the G-C, and every heap allocation brings the next G-C cycle closer. Returning a pointer to a local usually moves it to the heap. Measure: G-C flags dash m shows what escapes, and bench-mem counts real allocations.

**card:c25:short** (хеш текста `b449c2c9`)

> Think of Go's heap allocator as storage on three levels. Each P has its own shelf, the M-cache; each size class has a shared stockroom, the M-central, split into scan and no-scan; and behind them is the page warehouse, the M-heap. Small objects come in spans: runs of pages cut into equal slots of one size. An allocation takes a free slot from its P's M-cache without any lock; when that span is full, the M-cache swaps it at the M-central, which gets fresh spans from the M-heap. Objects over 32 kilobytes get their own span straight from the M-heap. Noscan objects have no pointers, so the G-C never looks inside them, though it still frees them.

**card:c27:jvm** (хеш текста `ff14a66f`)

> Go has no X-M-X: by default the heap simply grows as needed, and GO-MEM-LIMIT acts as a soft version of it. There is no catchable Out Of Memory Error either: when memory really runs out, the runtime aborts or the O-S kills the process.

**card:c27:short** (хеш текста `4a54cda8`)

> Two knobs trade memory for G-C C-P-U: GO-G-C and GO-MEM-LIMIT. GO-G-C says how much the heap may grow between cycles, and GO-MEM-LIMIT says how much memory you would like to stay under. At the default GO-G-C=100 the heap goal is about twice the live data, plus stacks and globals, so 200 megabytes live means a goal near 400 megabytes, and the cycle starts earlier so marking finishes by then. GO-MEM-LIMIT is a soft limit: near it the G-C runs more often, but it cannot prevent O-O-M, because live data cannot be collected. Latency usually comes from mark assists: a goroutine that allocates during marking and runs out of assist credit does some G-C work itself before it gets its memory.

**card:c29:jvm** (хеш текста `5f8119f2`)

> A slice combines Array List style growth with sub-List or Byte Buffer style views over a shared array: two slices can share one array, and append may or may not create a new one, so always use the slice that append returns. Go strings are immutable bytes, usually U-T-F-8, not U-T-F-16 as Java's String A-P-I.

**card:c29:short** (хеш текста `52ee4476`)

> A slice is only a view onto data stored in an array, not the data itself. Its structure is a pointer to the array, a length and a capacity, and a string is a pointer and a length over immutable bytes. So slicing s from one to three copies no elements: it is a new view over the same array, and a change through one slice is visible through the other. append writes in place when the resulting length fits in the capacity, and otherwise copies into a new, larger array, so always use the slice that append returns.

**card:c30:short** (хеш текста `a41b1b48`)

> A Go map is a hash table. Before Go one 24 it was an array of two to the power B buckets of eight slots, with overflow buckets chained when a bucket filled up. The low bits of the hash chose the bucket, and a one-byte top hash filtered candidates before the keys were compared. Past an average load of 6.5 per bucket the map doubled, and the copying, called evacuation, was spread over later writes.

**card:c33:short** (хеш текста `95496d77`)

> In an interface, a nil might not really be nil. An interface value is two words, a type word and a data word, and it is nil only when both are nil. If it holds a typed nil, the type word is set, so the interface itself is not nil. For example, if a function returns a nil pointer to My Error as error, the caller sees that err is not nil, and success looks like a failure. So return a literal nil when there is no error, not a typed nil pointer.

**card:c34:short** (хеш текста `1c250450`)

> Say we have a Counter whose Set method has a pointer receiver, and a Setter interface with Set. Calling the method and satisfying the interface follow different rules: c dot Set compiles on a Counter variable, but var s Setter equals c does not. The call works because Go rewrites it as: take the address of c, then call Set, which needs an addressable value: an element of map of K to Counter or a function result of type Counter cannot do it, while a pointer to Counter needs no address. The assignment fails because interfaces check method sets: Counter's has only its value-receiver methods, the method set of pointer to Counter has both.

**card:c35:short** (хеш текста `3368240e`)

> defer schedules a call for when the surrounding function returns or panics. So cleanup, such as closing a file or unlocking a mutex, sits right next to the code that needs it. Deferred calls run in last-in, first-out order, and their arguments are evaluated at the defer statement. They run after the results are set, so a deferred closure can still change a named result. A panic unwinds the stack and runs those deferred calls; recover stops it only when called directly in a deferred function of the panicking goroutine, and an unrecovered panic in any goroutine crashes the program.

**card:c37:jvm** (хеш текста `e558c1af`)

> A push iterator is like for-each on a Java Iterable, with a way to break out, and iter dot Pull gives you a Java-style Iterator, with has Next and next folded into one next. Calling stop is like closing a Stream that holds a resource, such as the one from Files dot lines: Java closes it with try-with-resources, and in Go you call iter dot Pull and then defer stop.

**card:c37:short** (хеш текста `0c8c7b78`)

> A push iterator hands each value to the loop body itself, while iter dot Pull turns it around: you ask for values one at a time, and you call stop if you quit before the end. Since Go one 23 a push iterator, iter dot seek, is a function that range calls with the loop body as yield; when the loop breaks, yield returns false and the iterator must stop. iter dot Pull gives you next and stop, for example to merge two sequences. If you quit before next reports the end, call stop, usually with defer, or the iterator's goroutine leaks.

**card:c39:jvm** (хеш текста `50ac7db6`)

> Unlike Java exceptions, Go errors are ordinary return values: no stack unwinding, no checked exceptions and, by default, no stack trace. Wrapping with percent w is like passing a cause to an exception's constructor, errors dot Is and errors dot As are like walking the get-Cause chain with equals or instance-of, and errors dot Join is roughly Java's add-Suppressed.

**card:c39:short** (хеш текста `94843ccb`)

> In Go an error is a value that travels up the call stack, and each layer adds context to it. You wrap it with F-M-T dot Error-f and percent w: the message gets the context, and the original error stays inside. Higher up, errors dot Is asks whether this is a known error, such as Err Not Found, even when it is wrapped. errors dot As asks whether there is an error of a given type inside, such as pointer to Query Error, and hands you the first match so you can read its fields. errors dot Join, Go one 20, combines several errors into one that Is and As can still search.

**card:c40:short** (хеш текста `6d2a12a2`)

> Every type in Go has a zero value: var n int gives you zero. You get the empty string for strings, false for bools, nil for pointers, slices, maps, channels, funcs and interfaces, and zeroed elements and fields for arrays and structs. Safe: a nil slice works like an empty one for len, range and append, and reading a nil map returns the zero value. Not safe: assigning to a nil map, m of k equals v, panics, and a nil channel blocks forever on send or receive and panics on close. Good types make the zero value useful: sync dot Mutex and strings dot Builder work without any setup.

**card:c41:short** (хеш текста `cfeff26d`)

> A Go string is bytes, not characters. len of s and s of i work on bytes, while range decodes U-T-F-8 and gives each rune, a Unicode code point, with its starting byte index. That is because a string is an immutable sequence of bytes, usually U-T-F-8. Convert to a slice of runes when you need code points by position, and build strings in a loop with strings dot Builder.

**card:c43:short** (хеш текста `1707ad52`)

> A package is what you import, a module is what you version. import example dot com slash shop slash ledger names a package: one directory of dot-go files compiled together, whose import path is the module path from go dot mod plus the directory. A module is a versioned set of packages with a go dot mod that declares the module path, the Go version and the dependencies. A package under an internal directory can be imported only by code in the tree rooted at the parent of internal, and the go command enforces it.

**card:c47:short** (хеш текста `cf718838`)

> In Go you talk to a database through database/sql, and the main object is a pointer to sql dot D-B. It is a connection pool, not a single connection: get it once from sql dot Open at startup, share it, since it is safe for concurrent use, and set limits. Pass the request context to every query with Query Context and Exec Context. Leaks come from objects that hold a connection: a Rows holds one until it is closed, so after checking the query error, defer rows dot Close and check rows dot Err after the loop. A transaction pins one connection: Begin Tx with ctx and nil, check the error, defer tx dot Rollback, run every statement on tx, then Commit.

**card:c55:jvm** (хеш текста `8203d51c`)

> The terms are the same as in Java. jstack prints Found one Java-level deadlock for monitors and Reentrant Locks; Go's runtime reports all goroutines are asleep - deadlock! only when the whole program is stuck, so in a server you look for the cycle in the goroutine profile. And there is no try Lock with a timeout: sync dot Mutex has only Try Lock.

**card:c55:short** (хеш текста `7f1c310c`)

> All three are ways concurrent code stops making progress. In a deadlock, goroutines wait for each other in a cycle: G1 holds lock a and waits for b, while G2 holds b and waits for a. It needs four Coffman conditions at once: mutual exclusion, hold and wait, no preemption and circular wait, so breaking any one prevents it; one lock order for everybody breaks the cycle. In a livelock, goroutines stay busy backing off and retrying in step, but nothing gets done. In starvation, the program moves on, but one goroutine rarely gets the resource.

**card:c56:jvm** (хеш текста `8ccc4910`)

> sync dot Cond is Java's Condition from lock dot new Condition, or wait and notify on a monitor: Wait is await, Signal is signal, Broadcast is signal All, and the while loop is the same rule. Unlike Java, Wait has no spurious wakeups, no timed version and no interruption.

**card:c56:short** (хеш текста `ac894d78`)

> sync dot Cond lets goroutines sleep until shared state changes, for example workers waiting until a queue has an item. It pairs a lock, c dot L, with a list of waiters. A goroutine locks c dot L and checks the condition; if it is false, Wait unlocks, sleeps and locks again before returning. The goroutine that changes the state calls Signal to wake one waiter or Broadcast to wake all. Wait sits in a for loop, because another goroutine may change the state before the woken one gets the lock. Cond has no select and no timeout, so for a simple signal use a channel.

**card:c75:short** (хеш текста `0afe301d`)

> An iterator in Go is a function that passes the values of a sequence, one by one, to a callback named yield; since Go one 23 a for-range loop can range over it. The standard iterators, iter dot seek and iter dot seek two, are push iterators: they push each value to yield and stop as soon as yield returns false, which is what a break in the loop does. A pull iterator works the other way round: iter dot Pull turns a push iterator into next and stop, so you pull one value at a time, and you call stop if you quit before the end.

**plan:w1-mon-1** (хеш текста `dd28c7b4`)

> This part of the Tour comes down to two things: how to declare a variable, and when deferred calls run. var x T declares a variable with its zero value and also works at package level. x colon-equals expression is the short declaration, used inside a function: it infers the type and must declare at least one new variable on the left. Deferred calls run when the surrounding function returns, last in, first out, and their arguments are evaluated when the defer statement runs.

**plan:w1-tue-1** (хеш текста `38f74df7`)

> A closure captures a variable, not a copy of its value. So if closures created in a loop all print the same final value, they share one variable, and a later change is visible inside each of them. Since Go one 22, in modules declaring Go one 22 or later, a variable declared by the loop, as in for i colon-equals range, is new in each iteration, so those closures no longer share it. A variable declared before the loop and assigned with for i equals range is still one variable shared by all iterations.

**plan:w1-tue-3** (хеш текста `030d392b`)

> I store money as int sixty-four minor units with a currency code, so twelve euros fifty is stored as one thousand two hundred fifty. float sixty-four cannot represent most decimal fractions exactly, and rounding errors accumulate in sums. String splits major and minor units: one thousand two hundred fifty prints as twelve point five zero E-U-R, and five prints as zero point zero five E-U-R. I format the absolute value and prepend the sign, so minus five prints as minus zero point zero five E-U-R. The number of minor digits belongs to the currency: yen has none and some currencies have three, so I don't hard-code a hundred.

**plan:w1-wed-2** (хеш текста `13a0fd4a`)

> There are two interface traps here. The first is a typed nil: returning a nil pointer to My Err as error gives the caller a non-nil error, because an interface value holds a dynamic type and a value and is nil only when both are nil. The second is method sets: Service's method set has only its value-receiver methods; the method set of pointer to Service has both. So if Notify has a pointer receiver, pointer to Service implements the interface and Service does not. Calling v dot Notify on a Service variable is only shorthand for taking the address of v, then calling Notify; an element of map of K to Service or a function result of type Service cannot be called that way, while an element of map of K to pointer to Service or a result of type pointer to Service can.

**plan:w4-mon-1** (хеш текста `fa451292`)

> A slice is only a view onto an underlying array: a descriptor with a pointer, a length and a capacity. So slicing s from one to three copies no elements, and because re-slicing shares the array, a write through one slice is visible through the other. append writes in place when the resulting length fits in the capacity and otherwise allocates a new array and copies. a full slice expression, s of a, b, c, limits capacity to c minus a; with c equal to b there is no spare capacity, so appending must copy into a new array and cannot overwrite what follows; copy or slices dot Clone gives an independent slice.

**plan:w4-mon-2** (хеш текста `4bad243c`)

> Both traps come from slices sharing one array. The first is aliasing: two appends to the same slice with spare capacity write into the same slot, so the second overwrites the first; limit the capacity with a full slice expression so append must allocate, or copy. The second is retention: a 16-byte slice keeps the whole 100-megabyte array reachable, and only a copy, such as bytes dot Clone or make plus copy, lets the array be collected.

**plan:w4-sat-8** (хеш текста `517f8e3e`)

> To write my own iterator adapter, such as Filter or Take, I return a function that takes yield, and three rules keep it correct. First, I check what yield returns and stop on false, so a break in the consumer never makes the runtime panic. Second, I read the source only as far as the consumer goes: Take returns right after the n-th value instead of asking for one more. Third, I keep the state of one run, such as a counter or the strings dot Lines iterator, inside the returned function, so the same iterator can be ranged over again from the start.

**plan:w4-thu-2** (хеш текста `63012adb`)

> A table-driven test is the usual Go way to check many inputs with one test function: it lists named cases and runs each in t dot Run, so a failure shows the case name and one case can be run with -run. t dot Helper marks a helper so failures point to the caller's line. t dot Parallel runs a test alongside others, so I use it only when cases don't share mutable data. C-I runs go test dash race.

**plan:w4-tue-3** (хеш текста `eda6ef4e`)

> Strings are bytes, not characters: the length of héllo is 6, not 5, because a string is an immutable sequence of bytes, usually U-T-F-8, and é takes two of them. len of s counts bytes and s of i returns a byte, not a character. range over a string decodes runes and gives the byte offset of each. To count runes, code points, I use utf8 dot Rune Count In String, and I convert to slice of rune only when I really need to index by code point.

**plan:w4-wed-5** (хеш текста `ac884eb6`)

> In Go an iterator is just a function, and since Go one 23 a for-range loop can call it: the loop body is passed in as yield, and a break makes yield return false. Its standard type is iter dot seek of V: a function that takes yield and calls it once for each value, where V is the type of the values, for example int. When yield returns false, because the body broke out or returned, the iterator must return at once, which runs its deferred cleanup; if it calls yield again, the runtime panics. Standard adapters cover the common cases: slices dot Values, maps dot Keys, and slices dot Sorted, which collects and sorts, for example to print map keys in a stable order.

**plan:w5-mon-2** (хеш текста `22a1fb09`)

> A pipeline is a chain of stages connected by channels, such as gen, then square, then print. The first stage only sends, the last only receives, and each middle stage is a goroutine that receives from upstream, processes the value and sends it downstream. A stage closes its output when it has sent everything, so the next stage's range loop ends. If the consumer stops early, upstream stages would block forever on their sends, so every send sits in a select with done or ctx dot Done; closing done or cancelling ctx frees them all.

**plan:w5-sat-1** (хеш текста `1d2d8d76`)

> Before I call concurrent code done, I check every goroutine's lifecycle. For each one I name its owner and its exit path. It returns when its input channel is closed, when ctx is cancelled, or when its single task is done, and someone waits for it with a Wait Group or an err group. If I can't name the exit path, the goroutine can leak. go test dash race finds data races only in the paths the tests run; it does not find deadlocks or logic errors.

**plan:w5-thu-2** (хеш текста `04d5573b`)

> A counter and a cache both hold shared state, but the cache adds an aliasing trap. A counter built with a Mutex, with atomic dot Int64 or with one owner goroutine gives the same result under dash race. So I choose by clarity and measured contention, not by a general rule. A cache guarded by an RW Mutex must not return its internal map or slices, because callers would then change shared data outside the lock; it returns copies instead.

**practice:p-counter:talk** (хеш текста `abfee62a`)

> The same counter can be built three ways: with an atomic, a mutex or an owner goroutine. For a single number, an atomic add is the simplest and usually the cheapest. A mutex is the general tool, needed once an invariant spans more than one field. The channel version gives the state to one owner goroutine and serializes access through messages; it costs the most per operation, but pays off when the owner does more than count, such as batching or I-O. All three pass the race detector; which is fastest depends on contention and C-P-U count, so I measure.

**practice:p-deferpanic:talk** (хеш текста `b4a6387c`)

> Deferred calls run when the function returns, last in, first out, so three defers in a loop run as 3, 2, 1. Safe Div defers a closure that calls recover; if the division panicked, recover returns the panic value and the closure assigns an error to the named err result, so the caller gets an ordinary error. This only works in the same goroutine. For expected failures I would return an error directly; recover is for boundaries such as a request handler.

**practice:p-iterseq:talk** (хеш текста `362c7d90`)

> The task is four small push iterators: the elements of a set, a lazy filter, the first n values and the numbered lines of a text, and each must stop as soon as the consumer breaks. Each one checks what yield returns: false means the consumer left the loop, so the iterator returns at once; calling yield again would make the runtime panic. Filter and Take read the source only as far as the consumer goes, so Take never asks for more than n values, even from an endless source. Set dot All is just maps dot Keys over the inner map. Numbered Lines calls the single-use strings dot Lines inside the returned function, so every range starts from the first line.

**practice:p-mergeseq:talk** (хеш текста `5fe8b7c3`)

> If we need to merge two sorted sequences, one range loop is not enough: it walks only one sequence, while merging has to compare the next value of each. So I turn both into pull iterators with iter dot Pull, which gives me a next function for each, and I defer both stop functions right away. I yield the smaller of the two values and pull the next one from the same side; when one side ends, the rest of the other follows. If the consumer breaks, I return, and the deferred stops let both sources finish their own cleanup. Without stop, a pulled iterator that was not read to the end never finishes and its goroutine stays blocked.

**practice:p-money:talk** (хеш текста `b61d10ca`)

> I store money as an int sixty-four number of minor units plus a currency code, so twelve euros fifty is one thousand two hundred fifty. Integers keep sums exact, while float sixty-four cannot represent most decimal fractions. String formats the absolute value as whole units and zero-padded minor units, then puts the sign in front, so minus five cents prints as minus zero point zero five E-U-R. The number of decimals belongs to the currency: yen has none and the Bahraini dinar has three, so I look it up instead of hard-coding a hundred.

**quiz:q58** (хеш текста `7b8e19b2`)

> A signed right shift drags copies of the sign bit in from the left, so minus seventy-four shifted by four is minus five; masking with hex zero F keeps only the field, which is eleven.

**talk:lc136:approach** (хеш текста `279242cc`)

> I x-or all the numbers: a x-or a is zero, a x-or zero is a, and the order does not matter, so the pairs cancel and the single number remains.

**talk:lc191:approach** (хеш текста `1458afa5`)

> x and x minus one clears the lowest set bit, so I count how many times I can do it before x becomes zero — one step per set bit. In production Go I would call bits dot Ones Count32, which the compiler turns into a machine instruction where the C-P-U has one.

**talk:lc191:edge** (хеш текста `f48639c8`)

> n equals 1 gives 1 and two to the thirty-first minus one gives 31; for a general uint32, 0 gives 0 and the all-ones value, hex eight F, gives 32.

**talk:lc338:approach** (хеш текста `c54d1a11`)

> i shifted right by one drops the lowest bit and i and one is that bit, so d-p of i equals d-p of i shifted right by one, plus i and one, computed from small numbers to large ones.

**talk:lc338:followUp** (хеш текста `19442cd0`)

> Another recurrence? — d-p of i equals d-p of i and i minus one, plus one: clearing the lowest set bit removes exactly one.

**talk:w3-1:approach** (хеш текста `711d28d3`)

> Each right is one bit, declared as one shifted left by iota, and a set of rights is a bitwise or. Has checks that p and q equals q, so every right of q must be there. Remove uses and-not, Toggle uses x-or, and String and Parse walk one fixed order: r, w, x.

**talk:w3-1:followUp** (хеш текста `c970487b`)

> How would you print zero seven five five like chmod? — Three groups of three bits: owner shifted by six, group by three, other as is, each printed as one octal digit.

**talk:w3-2:approach** (хеш текста `66a49d92`)

> Number i lives in word i shifted right by six, at bit i and sixty-three. Add grows the slice and sets the bit with or, Remove clears it with and-not, Has tests it and returns false beyond the slice. Len sums Ones Count64, and Elems takes Trailing Zeros64 and clears the lowest bit with w and-equals w minus one.

**talk:w3-3:approach** (хеш текста `2c747377`)

> I split in integer minor units: q and r from division and remainder. Go truncates toward zero, so r has the sign of the amount. Every part gets q, and the first parts, as many as r without its sign, get one more unit with the sign of the amount.

**card:c1:jvm** (хеш текста `d222847e`)

> Unlike a Java platform thread, a goroutine is not an O-S thread and there is no Thread object to join or interrupt. Like a Java virtual thread, it blocks like ordinary code; unlike a Kotlin coroutine, it needs no suspend functions; and unlike both, the runtime can preempt it in the middle of a loop.

**card:c1:short** (хеш текста `ad2037af`)

> In Go, concurrent work runs in goroutines, and the Go runtime, not the operating system, schedules them. You start one with go f, and f then runs concurrently with the caller. The runtime multiplexes many goroutines over a few O-S threads and gives each one a small stack, at least 2 kilobytes at start, that grows on demand, so a program can run hundreds of thousands of them. But the go statement returns nothing, no I-D and no handle, so each goroutine needs an owner, a join point where someone waits for it, and a way to finish.

**card:c2:jvm** (хеш текста `d55f6cf5`)

> Same as in Java: synchronized getters and setters make each call safe but not a check-then-act sequence. You need one lock around both steps, or a compare-and-set loop, just like with Atomic Long.

**card:c6:jvm** (хеш текста `742f4127`)

> A Java platform thread switch is done by the kernel; a goroutine switch is a user-space jump that saves a few values in the goroutine's sched field, with no system call. That is why blocking a goroutine on a channel is cheap.

**card:c7:jvm** (хеш текста `a6d2eb45`)

> Unlike a Java thread-pool size, Go max procs limits neither the number of goroutines nor the number of threads; it limits parallel Go execution. It is closer to the parallelism of the Fork Join Pool that carries Java virtual threads.

**card:c13:jvm** (хеш текста `8dac936d`)

> An unbuffered channel is like Java's Synchronous Queue and a buffered one like an Array Blocking Queue with put and take. What Java queues lack is close, to signal the end of the stream, and select, to wait on several channels at once.

**card:c13:short** (хеш текста `08b1b500`)

> A channel buffer is a fixed-size queue between the sending and the receiving goroutines. With a buffer, senders can queue up to cap values and go on without waiting for a receiver; a goroutine sending into an unbuffered channel waits until another goroutine receives the value. A buffer decouples the two sides but does not raise their sustained rate: when it is full, the sending goroutine blocks, so a slow consumer still sets the pace. And a send copies only the value, so a pointer or a slice still shares its data with the receiver.

**card:c14:jvm** (хеш текста `850e885a`)

> A Java Blocking Queue has no closed state, so the end of a stream is signalled with a poison pill or an interrupt. In Go, close is that signal, and a range loop over the channel stops by itself.

**card:c14:short** (хеш текста `0f7233dc`)

> A channel's state decides whether an operation blocks, returns at once or panics. A send or receive on a nil channel blocks the goroutine forever; on an open channel it waits until a partner or the buffer lets the operation complete; and a receive from a closed channel never blocks. A closed channel first returns the remaining buffered values, then the zero value with ok=false, while a send on it, closing it twice, or closing nil panics. In select a nil case is never chosen, which is how you switch a case off.

**card:c15:jvm** (хеш текста `9c54551d`)

> Java makes the same split: synchronized or Reentrant Lock for shared state, a Blocking Queue for handoff. The differences are that sync dot Mutex is not reentrant, and channels add close and select, which Blocking Queue lacks.

**card:c16:jvm** (хеш текста `03146667`)

> A Java thread blocked on a lock or a queue waits in one place at a time. Go needs a separate record per wait because select lets one goroutine sit in several channel queues at once.

**card:c16:short** (хеш текста `06ea6351`)

> A channel has two wait queues, one for receivers, the receive queue, and one for senders, the send queue. What stands in them is a sudog: a waiting ticket, one per operation a goroutine waits on. The goroutine itself is not enough: in a select it can wait on several channels at once, so it holds a ticket in each queue. A ticket records the goroutine, the channel and where the value comes from or goes to, so a partner can copy it directly. When one case wins, the other tickets are withdrawn, and all of them return to a per-P cache.

**card:c17:jvm** (хеш текста `4b5aca71`)

> Java's Synchronous Queue hands over an object reference through the heap. A Go channel copies the value itself, even a whole struct, straight into the receiver's variable.

**card:c18:jvm** (хеш текста `fd342c11`)

> Java has no direct equivalent: the closest are Completable Future dot any Of or an N-I-O Selector for sockets. In Go select works on any channels, including timers and ctx dot Done.

**card:c18:short** (хеш текста `5e791b70`)

> select waits on several channel operations at once and runs one ready case. It is chosen at random among the ready ones, so the order in the source gives no priority. A default case runs only when nothing is ready, and a nil channel case is never ready. To prefer cancellation, check ctx dot Err, or do a non-blocking select on ctx dot Done, before the main select: that narrows the window but is still not a strict priority.

**card:c19:short** (хеш текста `9a8b2726`)

> No: the compiler rewrites simple selects, and only two or more channel cases call runtime dot selectgo. An empty select blocks forever, one case becomes a plain channel operation, and one case plus default becomes a non-blocking attempt. selectgo locks the channels in address order, polls them in random order and, if nothing is ready and there is no default, parks on all of them until one operation wins a C-A-S on select Done.

**card:c20:jvm** (хеш текста `a4c31e3e`)

> This is Atomic Integer dot compare And Set in Java and atomic dot Int32 dot Compare And Swap in Go. Go atomics are always sequentially consistent, like Java volatile; Go has no weaker modes such as lazy Set or get Acquire.

**card:c21:jvm** (хеш текста `33d955f2`)

> Unlike Reentrant Lock, sync dot Mutex is not reentrant: locking it twice in one goroutine deadlocks, and it has no owner, so another goroutine may unlock it. Normal mode behaves like a non-fair Reentrant Lock, and starvation mode like a fair one.

**card:c22:jvm** (хеш текста `2c23ff1d`)

> Wait Group is like a reusable Count Down Latch whose count you can raise with Add; Once is like a lazy holder or double-checked initialization; Context is like an explicit, passed-along version of thread interruption with a deadline. Go passes Context as the first argument instead of keeping it in a Thread Local.

**card:c22:short** (хеш текста `28f9013b`)

> All three coordinate goroutines, but each does one job. Wait Group waits for a counted group of goroutines to finish, Once runs an initialization exactly once while other callers wait, and Context carries cancellation, deadlines and request values to the work. Once also publishes the result: after Do returns, every caller sees what the initializer wrote. They do not replace each other: Wait Group does not cancel, Context does not wait, and Once does not retry a failed initialization. A handler often uses all three.

**card:c23:jvm** (хеш текста `22422ab2`)

> The J-V-M has a similar optimisation, escape analysis with scalar replacement in the J-I-T, but it happens at run time and only after warm-up. In Go the compiler decides at build time, and G-C flags dash m shows the decision.

**card:c24:jvm** (хеш текста `624f70ce`)

> In Java every object goes to the heap unless the J-I-T proves otherwise. In Go values live on the stack by default and move to the heap only when the compiler cannot prove that the stack is safe.

**card:c24:short** (хеш текста `a9f153be`)

> Escape analysis is how the Go compiler decides, at build time, whether a value can live on the stack or must move to the heap. A value stays on the stack unless it might outlive its function, be reachable from the heap, or be too big for the frame. In practice it escapes when you return its address, store it in a global, or share it with another goroutine by reference. Check it with G-C flags dash m and confirm with bench-mem: since Go one 25, a make, slice of T, n, that dash m reports as not escaping may still allocate on the heap when it needs more than a small stack buffer, 32 bytes by default.

**card:c25:jvm** (хеш текста `7814f67e`)

> This is similar to T-labs in the J-V-M: each thread allocates from its own buffer without locks. The difference is that the J-V-M bumps a pointer in a contiguous buffer and compacts later, while Go hands out fixed-size slots from spans and never moves objects.

**card:c26:jvm** (хеш текста `2d2deced`)

> Unlike G1, Hot Spot's default collector, Go's G-C has no young generation, and unlike any Hot Spot collector it never moves objects, so there is no compaction. The trade-off is that Go relies on escape analysis to keep short-lived values off the heap in the first place.

**card:c26:short** (хеш текста `5484bd11`)

> Go's G-C works in two steps: mark what is still in use, then sweep away the rest. Marking starts from the roots, mainly goroutine stacks and globals, and runs alongside your code between two short stop-the-world pauses. It paints objects in three colours: white is not reached yet, grey is reached but not yet scanned, black is done. When nothing grey is left, everything still white is garbage, including unreachable cycles, and sweeping frees it; a write barrier keeps this correct while your code changes pointers, and new objects start black. Go's G-C never moves objects and has no generations, so there is no compaction.

**card:c28:jvm** (хеш текста `88dc8fc3`)

> Java's G1 uses a snapshot-at-the-beginning barrier, which matches only the deletion half of Go's; it needs no insertion half because it scans thread stacks in a stop-the-world pause, while Go scans stacks concurrently. G1 also needs card marking because it is generational and moves objects; Go's collector does neither.

**card:c28:short** (хеш текста `03e4334e`)

> The hybrid write barrier is code the compiler adds to pointer writes outside the stack. While the G-C marks, the barrier keeps the running program from hiding a live object. The danger: your code copies the only pointer to an unmarked object into an already scanned object and overwrites the original, so the G-C would free a live object. The barrier shades the old target of the write and, while the current stack is grey, the new one too: a deletion and an insertion barrier combined, hence hybrid. So stack writes need no barrier, and each stack is scanned once.

**card:c30:jvm** (хеш текста `6df5ab69`)

> Java's Hash Map also uses buckets, but each bucket is a linked list that becomes a tree once it passes eight entries and the table has at least 64 buckets, and resizing copies everything at once. Go's old map kept eight entries per bucket inline and grew incrementally.

**card:c31:jvm** (хеш текста `284cb4e6`)

> Unlike Java's Hash Map with chained buckets, Swiss Tables use open addressing: there are no linked nodes, entries live in flat groups, so a lookup touches fewer cache lines. Growth also rehashes one table, not the whole map.

**card:c31:short** (хеш текста `4b7e0c93`)

> Since Go one 24 Go maps are built as Swiss Tables. A map hashes the key; a large map first picks a table from its directory by the top bits. In the table, H1, the high bits, picks a starting group and H2, the low 7 bits, is a fingerprint: a lookup compares H2 with a group's eight control bytes at once, checks only the matching keys and stops at a group with an empty slot. A table doubles up to 1024 slots, then splits.

**card:c32:jvm** (хеш текста `3a743dfe`)

> Like Java's Hash Map, a Go map never shrinks its table on remove or clear. Unlike Hash Map, changing a map from the same goroutine while ranging over it is allowed, with no Concurrent Modification Exception; a write from another goroutine during iteration, however, is a fatal error that recover cannot catch.

**card:c32:short** (хеш текста `57a47be1`)

> A Go map's table never shrinks: delete and clear remove entries, so whatever they referenced can be collected, but the table keeps its size. That memory stays until the whole map is dropped, so after a spike you copy the live entries into a new map. Iteration order is unspecified and starts at a random place; an entry added during the loop may or may not be visited.

**card:c33:jvm** (хеш текста `237b35d0`)

> Java has no such trap: a reference is either null or points to an object. In Go an interface carries its dynamic type separately from the value, so a nil pointer of type T and no value at all are different.

**card:c34:jvm** (хеш текста `7587119e`)

> Java has no value receivers: every method sees the object through a reference. In Go, choosing a value or a pointer receiver decides both whether the method can change the receiver and which interfaces the type satisfies.

**card:c35:jvm** (хеш текста `70df987e`)

> defer is like finally or try-with-resources, but it is per function, not per block, so a defer inside a loop runs only when the function returns. recover is like catch, but it works only in a deferred function and only for its own goroutine; an uncaught panic in any goroutine kills the whole process.

**card:c40:jvm** (хеш текста `9ab9a803`)

> In Java a reference field starts as null; in Go many types are usable at their zero value: an empty string instead of null, a ready Mutex or Builder. But writing to a nil map or dereferencing a nil pointer still panics, and Go has no compile-time null safety like Kotlin's nullable T: any pointer, slice, map, channel, function or interface may be nil.

**card:c41:jvm** (хеш текста `7561d2a8`)

> Java's String A-P-I works in U-T-F-16: length counts U-T-F-16 code units and char At returns a char. A Go string is bytes: len counts bytes, and code points come from range, slice of rune or the unicode/utf8 package.

**card:c42:jvm** (хеш текста `accf1bc8`)

> Go generics look like Java generics but are not erased: the compiler generates code per G-C shape plus a runtime dictionary, so Max of int works on plain ints, while Java's List of Integer boxes because its type arguments must be reference types. And interfaces are satisfied implicitly, without an implements clause.

**card:c42:short** (хеш текста `4a7306da`)

> Both let one piece of code work with many types, but in different ways. Use type parameters when the same algorithm works on many types and the caller's type should come back out, as in Map, Max or a Set of comparable T. Use an interface when different types behave differently behind the same methods and the implementation is chosen at run time, as with I-O dot Reader or a Shape. If one concrete type is enough, use that.

**card:c43:jvm** (хеш текста `6c8b048f`)

> A module is like a Maven artifact with its own coordinates and versions, and a package is like a Java package but tied to one directory. An internal directory is a boundary enforced by the go command, close to a package that a J-P-M-S module does not export.

**card:c44:jvm** (хеш текста `21f5388e`)

> Table-driven tests play the role of J Unit 5 Parameterized Test, t dot Run is like a dynamic or nested test, and t dot Cleanup is like After Each registered from inside the test. There are no assertion functions in the standard library: you compare values and call t dot Error-f to continue or t dot Fatal-f to stop.

**card:c44:short** (хеш текста `d07b2443`)

> A table-driven test is the usual Go way to check many inputs with one test function. It lists named cases in a slice of structs and runs each with t dot Run, so failures name the case and -run can select one. t dot Helper marks a helper so failures point at the caller's line. t dot Parallel lets subtests run concurrently after the parent's function returns, so give them only per-case data and register shared teardown with t dot Cleanup, not defer.

**card:c47:jvm** (хеш текста `774abf85`)

> pointer to sql dot D-B is the pooled Data Source, like Hikari CP behind J-D-B-C, not a single Connection. Without try-with-resources, Go relies on defer rows dot Close and defer tx dot Rollback; defer runs at function exit, not at the end of a block, so inside a loop move the body into a helper function.

**card:c57:jvm** (хеш текста `1a26348d`)

> A typical Spring project is split by layer into controller, service and repository packages, and the repository interface comes from the persistence side, often a Spring Data Jpa Repository. In Go the use case declares the small interface it calls, and the adapter satisfies it implicitly, with no implements clause, so the adapter never imports the use case. Where a Java team adds Arch Unit rules, a Go team checks imports with a linter or a short test.

**card:c57:short** (хеш текста `ce890ace`)

> When a Go service outgrows one file, you decide which package holds what and who may import whom. cmd/ledger/main dot go stays thin: it reads config, builds dependencies and starts the server. The rest lives under internal/, split by business area: ledger, transfer. The H-T-T-P handler calls the use case, which calls the domain. The use case declares the small interface it needs, say Account Store, and the Postgre SQL adapter implements it. Dependencies point inward, and the domain imports nothing from the rest of the service: that is hexagonal architecture. This holds only if a linter or test checks imports.

**card:c58:jvm** (хеш текста `00cba8b7`)

> Spring scans annotations and builds the bean graph at run time with reflection, which is close to Fx; Dagger generates the wiring at compile time, close to Wire. What Spring recommends for required dependencies, constructor injection, is what Go does by hand, and Spring destroying a bean's dependents before the bean is the close stack you write yourself. Most Go services use neither tool.

**card:c58:short** (хеш текста `a7eb76f7`)

> A Go service has to build its database pool, clients, services and handlers in the right order. In Go, dependency injection just means passing them to constructors. One function, the composition root in main or internal/app, calls constructors in order and pushes each resource's close function onto a stack. Wiring by hand is the default even in large services: a missing dependency is a compile error, and the graph reads top to bottom. Wire generates the same function and reports a missing provider during generation. Fx builds the graph at run time with reflection, so errors appear at startup.

**card:c59:jvm** (хеш текста `72fb0cc9`)

> Spring Boot does most of this for you: graceful shutdown of the embedded server is on by default since 3.4, server dot shutdown=graceful before that, spring dot lifecycle dot timeout-per-shutdown-phase bounds each phase, Smart Lifecycle beans stop phase by phase, and then singletons are destroyed in reverse dependency order. Its Kubernetes guide adds a pre Stop sleep for the same load-balancer window. In Go nothing is implicit: run spells out the order in one function, which makes it easy to read and easy to get wrong.

**card:c59:short** (хеш текста `b68630a7`)

> When Kubernetes stops a pod, the service gets SIGTERM and, by default, thirty seconds before SIGKILL. In that window it must finish its work and lose nothing. signal dot Notify Context turns the signal into a cancelled context; after that, order matters. First the service reports not ready and keeps serving a few seconds, while load balancers stop sending it requests. Then http dot Server dot Shutdown with a deadline closes the listener and waits for requests in flight. Then the service cancels its workers and consumers and waits for them. It closes resources in reverse order, logs and traces last, and exits non-zero if anything failed.

**card:c60:jvm** (хеш текста `6901b08d`)

> Spring M-V-C maps routes with @Get Mapping and wraps them in servlet filters and Handler Interceptors. springdoc generates the spec from the code, which is code-first; openapi-generator generates controller interfaces from the spec, which is spec-first. Go has the same split, but no annotations or classpath scanning: routes are registered in code, and the middleware chain is ordinary function composition, read from the outside in.

**card:c60:short** (хеш текста `d5006dcc`)

> In Go a R-E-S-T A-P-I is usually net/http handlers behind a router, wrapped in middleware. Since Go one 22 the standard Serve Mux matches method and path, as in G-E-T /accounts/{id}, and r dot Path Value reads the id. Routes are written by hand, or spec-first: oapi-codegen or ogen turns the Open API file into types, a server interface and clients, and you implement that interface. Middleware is a function that wraps one handler in another. Request id goes outermost, then logging, then recover, which must answer 500, then rate limits and auth, so the log line shows the 500 with its id.

**card:c61:jvm** (хеш текста `e223daaf`)

> grpc-java has the same pieces: Server Interceptor, Status Runtime Exception, and Spring g RPC or grpc-spring-boot-starter to register interceptors as beans. But an uncaught exception there closes only that call with UNKNOWN, while a panic in grpc-go kills the process. And Java keeps the deadline in a g RPC Context bound to the thread; Go carries it in ctx, so a handler that drops ctx also drops the deadline.

**card:c61:short** (хеш текста `ad1218fc`)

> Between services inside one system, teams often choose g RPC; R-E-S-T with Jason stays for browsers, public AP Is and H-T-T-P caching. g RPC is R-P-C over H-T-T-P/2: protoc or buf generates types, server and client code from a .proto contract. It brings a strict contract, binary messages, streaming and deadlines that follow the call chain. In production the server chains interceptors with grpc dot Chain Unary Interceptor: logs, metrics, panic recovery and auth; grpc-go itself does not recover panics. Errors leave as status codes, and the health service answers balancers. Graceful Stop may wait forever on a long stream, so after a timeout Stop cancels the rest.

**card:c62:jvm** (хеш текста `10e5de45`)

> In Spring M-V-C a long-poll endpoint returns Deferred Result: the servlet thread goes back to the pool, and another thread completes the response later; a Web Async Task or Callable would still hold an executor thread while it waits. In Go a goroutine per request is cheap, so the handler simply blocks in select. Either way only the waiting is cheap: without a shared poller or event source every waiting request turns into its own database loop.

**card:c62:short** (хеш текста `4db95cf8`)

> A mobile app or another service often waits for a payment to change status. With long polling the server holds the request until the state changes or a soft timeout ends it with changed false, and the client asks again. The client sends the version it has seen, so a newer payment is answered at once. Instead of querying per handler, handlers register in a shared registry; one poller goroutine reads all awaited payments in one query per tick and wakes the requests whose payment changed. Over a per-pod limit the server answers 429; Write Timeout must exceed the soft timeout.

**card:c63:jvm** (хеш текста `4b5f6490`)

> In Java you take these from java dot util dot concurrent: an Executor Service with a bounded queue as the pool, a Semaphore for limits, a Blocking Queue between stages. Kotlin coroutines add Channel and structured concurrency: a scope cancels its children and waits for them, and produce closes its channel when the coroutine completes. Go has no built-in structured concurrency: the author decides who owns each goroutine and who closes each channel, and errgroup comes closest to a coroutine scope.

**card:c63:short** (хеш текста `ce6bec1e`)

> A Go service needs a few channel patterns, and each channel has one owner on the sending side. The owner closes it only when receivers must know the end; then their range loops stop. In a worker pool, the producer closes the job channel; whoever waits for workers closes results. Pipeline stages close their outputs when inputs close, and every send sits in a select with ctx dot Done. A semaphore, make, chan a struct literal, n, bounds concurrent work; with select and default, a handler answers 429 at once. A signal channel of capacity one merges changes into one wake-up; these two stay open.

**card:c64:jvm** (хеш текста `e8a95a20`)

> In Java and Kotlin the stack comes from Spring Boot: starters for web, data, Kafka and actuator, with versions aligned by the Boot dependency management. In Go each layer is chosen separately and wired by hand in main, so an interviewer asks why this library and not another, and expects the trade-off, not just the name.

**card:c64:short** (хеш текста `db5e4aa8`)

> A Go backend is usually not one framework like Spring but a set of small libraries around the standard library. The rule: standard library first, and a dependency only for a concrete need, since each one adds updates and vulnerabilities. A typical set is net/http or chi, pgx with pgxpool, sqlc or a query builder instead of an O-R-M, goose migrations, slog, Open Telemetry and Prometheus, and franz-go or sarama for Kafka. Gaps are filled by golang dot org/x packages: singleflight merges concurrent cache misses into one load. Choose by maintenance, net/http and context support, A-P-I stability and license, and check with govulncheck.

**card:c65:jvm** (хеш текста `9a7d6e52`)

> In Java, Premium extends Account makes a Premium an Account, and methods are virtual by default: Account dot charge calling fee runs Premium dot fee, and super dot fee reaches the parent. Go embedding has none of this. Closest is Kotlin delegation, class Premium that implements Billing by a, its Account parameter: the compiler writes forwarding methods, and an override in Premium is not seen from inside a, which is the same trap. But by forwards only the members of a declared interface, while Go promotes every method and field of the embedded type.

**card:c65:short** (хеш текста `fa28a725`)

> Go has no inheritance: to reuse a type, you embed it in a struct without a field name. Its fields and methods are promoted: if Premium embeds Account, p dot Charge of 1000 works and means p dot Account dot Charge of 1000. That is composition, not subtyping: a Premium is not an Account, there is no super, and a Fee declared on Premium only hides Account's Fee. Inside Charge the receiver is the Account, so its call to Fee on the receiver still reaches Account's Fee. A method call is dynamic only through an interface value, so pass the step that varies as an interface or a function.

**card:c66:jvm** (хеш текста `9f7d7fc2`)

> On the J-V-M the same design ships as libraries: db-scheduler and Job Runr keep jobs in a database table, while Spring's @Async only runs work in memory, so a restart loses it. In Go teams often write the queue themselves on pgx or take River, a Postgres job queue for Go. The lease plays the role of the visibility timeout in Amazon S-Q-S: a message that is not deleted in time becomes visible again.

**card:c66:short** (хеш текста `6a66f56e`)

> A service often has to do work later or retry it after a failure, like notifying a merchant. A tasks table in the same database commits the task with the payment. Workers claim a batch with F-O-R UPDATE S-K-I-P LOCKED, so each takes rows the others have not locked. The claim commits at once, leaving a lease: if the worker dies, it expires and another worker takes the task. Failures retry later with backoff and jitter; after the last attempt the task is dead, our dead-letter queue. A unique key drops duplicates. Many consumers or replay mean Kafka.

**card:c67:jvm** (хеш текста `4fae1452`)

> This is Spring's @Transactional done by hand. Spring binds the connection to the thread through Transaction Synchronization Manager; propagation REQUIRED joins the outer transaction, NESTED uses a savepoint, and after Commit callbacks match After Commit here. Go has no thread-locals, so the binding travels in context dot Context. The trap is mirrored: in Spring, work on another thread silently runs outside the transaction; in Go, a goroutine keeps the ctx and with it a transaction about to close.

**card:c67:short** (хеш текста `64718ed4`)

> A use case often changes several repositories, say a payment and its tasks, and they must commit together. A common Go answer keeps the transaction in the context: Run begins it, and D-B, ctx, gives each repository the transaction or, outside Run, the pool. A nested Run joins the outer one, and After Commit hooks, such as a wake-up or metrics, run only after the outer commit. The price is a hidden dependency: a goroutine started inside Run holds a closing transaction. Behind a transaction-mode pooler, advisory locks must be transaction-level, and pgx needs exec mode unless the pooler tracks prepared statements.

**card:c68:jvm** (хеш текста `47d73db9`)

> In Spring the same trap is @Transactional around a method that calls Rest Client or Web Client: the J-D-B-C connection and the row locks stay held for the whole H-T-T-P call. Spring Retry's @Retryable and Resilience4j Retry retry every exception by default, so a read timeout after the request left is resent like a refused connection. Limit them to connection failures such as Connect Exception and to 429, and create the idempotency key once per attempt, before the first send.

**card:c68:short** (хеш текста `ad24fa2b`)

> A service calls a payment provider over H-T-T-P, and a call can time out after the provider charged the card. A timeout is not a refusal: a call ends executed, certainly not executed, or unknown. The client resends only when the provider certainly did nothing: after a 429 with Retry-After or a failed dial with nothing sent. Before the call, the service commits an attempt with a stable idempotency key; the call holds no transaction, and a second transaction applies the answer. An unknown outcome is resolved by that key: the provider must deduplicate by it and answer lookups reliably.

**card:c69:jvm** (хеш текста `467c91b1`)

> In Spring, @Cacheable hides cache-aside behind an annotation, and @Cacheable, sync equals true, loads a key once for concurrent callers in one J-V-M, which is what singleflight does in Go; here you write the read path and the invalidation by hand. For locks, Redisson's R Lock extends its lease with a watchdog, and Shed Lock keeps a @Scheduled job on one node. Both are lease locks: a long pause still gives two owners, so the fencing question is the same.

**card:c69:short** (хеш текста `62baefe8`)

> A service often caches hot data, like merchant settings, so most requests skip the database. In one pod, singleflight merges concurrent misses into one load; T-T-L jitter spreads out expiry times. Across pods, Redis is cache-aside: on a miss the service reads the database and caches the value with a T-T-L, and after a write commits it deletes the key. A Redis lock is S-E-T key token N-X P-X ttl, released by a Lua script that deletes only its own token. If the owner pauses past the T-T-L, another pod takes the lock, so the resource checks a fencing token.

**card:c70:jvm** (хеш текста `285406a3`)

> On the J-V-M the choice is the same: Temporal's Java S-D-K, where workflow code calls Workflow dot sleep and Workflow dot current Time Millis instead of Thread dot sleep and the system clock, or a B-P-M-N engine such as Camunda, against a task table, Quartz with a J-D-B-C job store, or @Scheduled with Shed Lock. A Kotlin coroutine's delay is not durable: a restart forgets it, just like time dot Sleep in a goroutine.

**card:c70:short** (хеш текста `e372d808`)

> Some payment processes outlive any pod: a subscription charges monthly, and onboarding waits days for a bank. A workflow engine such as Temporal stores each process's history and replays the code to rebuild its state, so timers, signals and waits survive restarts. Hence workflow code must be deterministic, and side effects go into activities, which are retried and must be idempotent. A business-key Workflow ID blocks a second open run. The engine pays off for many steps, long timers and compensations; for one call plus waiting, a database task queue is enough, and polling is the same task retried later.

**card:c71:jvm** (хеш текста `1c0460cf`)

> In Kotlin a data class prints every field in to String, so a password reaches the log through a string template; teams override to String or wrap secrets in a value class. Logback can mask by regex in the layout or, with logstash-logback-encoder, by Jason field path. In Go, Log Value plays the role of that to String for slog, Replace Attr is the encoder-level mask, and String and Go String cover F-M-T; Replace Attr does not see the fields of a struct logged whole.

**card:c71:short** (хеш текста `ae38d7de`)

> Service logs reach more people and systems than the database, so they must not carry secrets. Never log whole request bodies, tokens, confirmation codes, card numbers or personal data. Redact in one place, not at each call: a Secret type whose Log Value returns a mask, entities that log an allowlist of fields, and a Replace Attr function in the slog handler that masks keys such as password, even inside groups. The access log writes route, status and duration, never the body. If Log Value has a pointer receiver, slog skips it for a plain value and prints the secret.

**card:c72:jvm** (хеш текста `d03ead2d`)

> The closest J-V-M analogue is a Kotlin Coroutine Context: a Job carries cancellation, with Timeout nests, MDC Context carries request data, and with Context, Non Cancellable, plays the role of context dot Without Cancel. Spring keeps the request, the security context and the transaction in Thread Locals, so a method's signature does not show what it depends on. Go passes all of it explicitly as ctx, and a transaction stored in ctx brings back the hidden dependency of @Transactional.

**card:c72:short** (хеш текста `91a35099`)

> In a Go service every request carries a context dot Context, and it should carry only two things. The first is the request's lifetime: cancellation and a deadline, so work can stop when nobody needs the answer. The handler passes ctx as the first argument to every I-O call and gives each outbound call its own context dot With Timeout. The second is request-scoped data for logs and tracing, such as the request I-D. Dependencies and optional parameters stay out: they go in constructors and signatures. Work after the response runs on context dot Without Cancel: values stay, cancellation goes, and you add your own timeout.

**card:c73:jvm** (хеш текста `6156ddf3`)

> Java writes not as a tilde before x and has no and-not: it writes a and tilde b. Java's right shift is arithmetic like Go's on signed types, and the triple right shift is a logical shift; Go has no triple shift, you convert to an unsigned type instead. Java has no unsigned byte, short, int or long — byte is minus 128 to 127 — while Go has uint8 to uint64. In Java, x and 1 equals 0 does not compile without parentheses; in Go it means x and 1, compared with 0.

**card:c73:short** (хеш текста `0866c07b`)

> Bitwise operators let you pack flags and small fields into one integer and test them cheaply. Go works on each bit position: and keeps common bits, or merges them, x-or keeps the differing ones, and the and-not operator clears the bits of the right operand. A mask picks positions: x or one shifted left by k sets bit k, x and-not that mask clears it, and x and the mask, not equal to zero, tests it. A left shift multiplies by two; a signed right shift copies the sign bit, so minus seven shifted right by one is minus four. Overflow wraps silently.

**card:c74:jvm** (хеш текста `471116a2`)

> The Java toolbox maps closely: synchronized or Reentrant Lock for Mutex, Reentrant Read Write Lock for the read-write mutex, Atomic Long and Atomic Reference for atomic, a lazy holder for Once, Condition for Cond, Semaphore for semaphore dot Weighted, and Concurrent Hash Map dot compute If Absent for one load per key, though the value then stays in the map as a cache. Two differences bite Java developers. Go's Mutex is not reentrant, so a method that holds the lock must not call another method that takes it again. And sync dot Map is a specialized type, not Go's Concurrent Hash Map: a plain map with a Mutex is the usual choice.

**card:c74:short** (хеш текста `d61f5058`)

> Goroutines in a service share state, and Go gives one tool per shape of that sharing. Start with who owns the data. If one goroutine owns it and others send it work, use a channel. If several goroutines update a few fields together, use a Mutex; a read-write mutex helps only when long reads dominate. A single counter or a pointer to an immutable snapshot fits atomic. Once or Once Value runs initialization once, Cond waits for state that keeps changing, Pool reuses temporary buffers, and single flight collapses duplicate loads. A plain map with a Mutex stays the default: sync dot Map wins only in two narrow cases.

**flow:atomic-add** (хеш текста `c372706d`)

> An atomic is enough when the whole state is one number, such as a request counter. Add reads, adds and writes in one processor instruction, so no increment can be lost, and nobody goes to sleep. If two cores do it at the same moment, the processor lets them through one by one. I checked it: eight goroutines with twenty-five thousand increments each gave exactly two hundred thousand. But if two fields have to change together, for example a balance and a list of operations, separate atomics are not enough: another goroutine can see one field changed and the other not. Then I take a mutex.

**flow:atomic-cas** (хеш текста `12a1a98e`)

> Compare-and-swap changes a value only if it is still the one I expect, and it does the check and the write as one step. Say there is one ticket left and two buyers both read the number one. The first calls compare-and-swap from one to zero and succeeds. The second makes the same call, but the value is already zero, so nothing is written and it returns false. The ticket is sold once. False is not an error, it means that the value changed while I was thinking. Usually I read the value again and retry in a loop. Many lock-free structures use this loop, and the fast path of a mutex is a single compare-and-swap.

**flow:backward** (хеш текста `9f78230f`)

> The iterator does, not the loop. The loop body stays the same, and the iterator chooses which value to pass next. For example, slices dot Backward starts from the last element and goes to the first. It passes two values each time, the index and the element, so its type is iter dot seek two. If I search a card statement backwards and break on coffee, I see the taxi first, and what was bought before the coffee is never read. This is why iterators are handy: the way to walk through the data is written once, and every loop just uses it. By convention the forward walk is called All and the reverse one Backward.

**flow:broken** (хеш текста `2fe7ea1a`)

> It works until somebody leaves the loop early. While the body runs to its end, yield returns true, and nobody notices that the check is missing. But on break yield returns false. If the iterator calls yield once more, the program panics, because the loop is over and its body must not run again. The message says that the range function continued iteration after the loop body returned false. The cure is one line: if yield returns false, return. In a review I look for it first. go vet does not report this mistake, so every iterator I write gets a test with an early break.

**flow:chain** (хеш текста `2be4219e`)

> It means that one value goes through the whole chain before the next one is read, and there are no lists in between. Say I take a card statement, filter the coffee, turn each purchase into an amount and add the amounts up to eight euros. The statement passes one purchase to the filter. If it matches, it goes on to the next step and to my loop. When I break, false goes back up through every step, and the source stops. The book at the end of the statement is never read. So a lazy chain does no extra work, needs almost no memory, and even an infinite source is fine, as long as somebody says stop.

**flow:chan-buffer** (хеш текста `00cd7df6`)

> A buffer is a small queue inside the channel, so a sender does not have to wait for a receiver while there is a free slot. For example, with a buffer of two, a producer can send two values and go on working. The third send still blocks, because the buffer only delays waiting, it does not remove it. The order does not change: values come out in the order they went in. And closing the channel does not lose what is inside: the receiver first takes everything that is left in the buffer, and only then gets ok equal to false.

**flow:chan-close** (хеш текста `e7521754`)

> Closing a channel tells the receivers that no more values will come. Receiving from a closed channel is always safe. First you get the values that are left in the buffer, and after that every receive returns immediately with the zero value and ok equal to false, so a range loop ends by itself. Sending is a different story: a send on a closed channel panics, and so does a second close. That is why the rule is simple: the goroutine that sends closes the channel, and it does it only once. If there are several senders, I wait for all of them with a Wait Group and then close the channel.

**flow:chan-hand** (хеш текста `8e08b25c`)

> An unbuffered channel is a meeting point of two goroutines: the send completes only when another goroutine receives. If the receiver is not there yet, the sender goes to sleep in the send queue of the channel, and its thread runs other goroutines. When the receiver comes, it copies the value straight from the stack of the sleeping sender and wakes it up. It works the other way round too: if the receiver came first, the sender writes the value directly into the stack of the receiver and does not sleep at all. So an unbuffered channel passes a value and synchronizes two goroutines at the same time.

**flow:cond-for** (хеш текста `32044460`)

> Because waking up does not mean that the condition is true. A signal only says that something has changed, go and look again. Say one table gets free and a sleeping guest is woken. Before that guest takes the lock, a newcomer who is already running can take the lock first and occupy the table. If the code used if, the woken guest would go on without checking, and there would be two guests at one table. With for, the guest checks again, sees zero and goes back to sleep. The same happens after Broadcast, when everybody wakes up but there is enough only for one.

**flow:cond-wait** (хеш текста `0a60003a`)

> Wait gives the mutex back, puts the goroutine to sleep, and takes the mutex again before it returns. You call it with the mutex locked, because you have just checked the condition under it. If Wait kept the lock while sleeping, nobody could change the condition, and it would sleep forever. So another goroutine locks the mutex, changes the data, unlocks and calls Signal. The sleeper wakes up, but Wait does not return until it holds the mutex again, so after Wait the data are protected as before. Signal wakes one, in practice the one who has waited longest. Broadcast wakes all. If nobody is waiting, the signal is lost: Cond does not remember it.

**flow:cond-why** (хеш текста `dc5ba7a1`)

> It lets goroutines sleep until shared data changes. Say a guest waits for a free table, and the number of free tables is protected by a mutex. Without Cond there are two bad choices: check in a tight loop and burn a whole core, or check once a second and notice the change too late. With Cond the guest sleeps in Wait, and whoever frees a table calls Signal and wakes the guest. In practice Cond is rare. For a one-time event I close a channel, and to pass a value I send it over a channel. Cond fits when the condition changes many times.

**flow:ctx-cancel** (хеш текста `5bda67f3`)

> Through a closed channel. A context has a Done channel, and nobody ever sends anything on it, it is only closed. A goroutine that does long work waits in a select for its result and for Done. When somebody calls cancel, or the timeout passes, the context saves the reason, closes Done, and does the same for all its children. A close wakes every waiting goroutine at once. Each of them returns context dot Err, which is canceled or deadline exceeded. The key point is that cancellation is a request, not a kill switch: a goroutine that never looks at Done keeps running. So I pass the context down to everything that can block.

**flow:defer** (хеш текста `aa4bc885`)

> The iterator finishes first, and my function after it. When the loop body returns, yield gives false to the iterator. The iterator leaves, and its own deferred calls run, for example it closes its file. Only then does my function leave, and its deferred calls run in reverse order. A defer inside the loop body belongs to the function, not to one iteration. So after three iterations there are three deferred calls waiting for the function to return, just as in an ordinary loop. The practical side: I do not use defer in the body to free something after each step, and I can trust the iterator to clean up before my function returns.

**flow:endless** (хеш текста `6832c614`)

> Yes, and it is quite normal. An iterator does not build a list. It makes one value, calls yield and waits for the answer. Take a generator of receipt numbers: its loop has no end condition. The program does not hang, because my loop decides when to stop. On the third number I break, yield returns false, and the iterator returns. The numbers after that never even appear. The danger is a consumer that never says stop. If I give an infinite iterator to slices dot Collect, it will keep adding elements until the memory runs out. So somebody on the way has to break the loop.

**flow:keys** (хеш текста `aea816a5`)

> In no order you can rely on. The order of a map in Go is not specified, and the runtime even starts the walk from a random place, so that nobody gets used to it. maps dot Keys is only a thin iterator over the map, so it behaves the same way: two runs can give two different orders. Every key still comes exactly once. When I need a stable order, for a report or for a test, I sort the keys: slices dot Sorted takes the iterator and returns a sorted slice in one call. A typical bug here is a test that compares the printed keys and fails from time to time.

**flow:lines** (хеш текста `ce74a1fe`)

> The second loop does not start from the beginning, it goes on from where the first one stopped. strings dot Lines returns a single-use iterator. It cuts line after line off the string, and what is left stays inside the iterator. So if I break on the second line, the next range starts with the third one, and after that there is nothing left. It is easy to miss, because most iterators, for example slices dot Values, start over every time. The documentation says so when an iterator is single-use. If I need the lines again, I simply call strings dot Lines once more. It is cheap, because the text is not copied.

**flow:mem-both** (хеш текста `99aa8b93`)

> Yes, if they use plain variables. Imagine a narrow bridge: each driver flashes the lights and then looks at the other side. In code, each goroutine writes its own flag and then reads the flag of the other. It seems that one of them must see the other. But a write waits in the store buffer of its core, and the read does not wait for it, so both can read zero and both go. It happens even under X eighty-six rules, which keep the order of writes. Go atomics prevent it, because they are sequentially consistent: all atomic operations behave as if they ran in one common order. Release and acquire alone would not be enough here.

**flow:mem-letter** (хеш текста `d4cde1e8`)

> A memory barrier keeps reads and writes from moving across it. Say one goroutine writes data and then sets a flag. A core puts its writes into a buffer first, and on Arm the flag may leave this buffer before the data. The reader may also read the data before the flag. Either way it sees the flag, but not the data. On my M-two laptop it really happened, up to a hundred thousand times in three million attempts. With an atomic flag on both sides it never did. In Go I do not write barriers by hand: they are inside locks, channels, Wait Group, Once and atomics. If I see the flag, I also see everything written before it.

**flow:mutex-forgot** (хеш текста `51046020`)

> The mutex stays locked forever, because it does not know who holds it and does not unlock itself. The usual way to get there is an early return: the function locks, checks something, returns an error, and the Unlock at the bottom never runs. The next goroutine that calls Lock sleeps, and so does everyone after it. The service does not crash: the deadlock message appears only when all goroutines are asleep. In a dump you see a crowd waiting in Lock. The cure is defer Unlock right after Lock: it runs on every return and on a panic too. The price is that the lock is held until the function ends.

**flow:mutex-lock** (хеш текста `0de3058f`)

> A mutex lets one goroutine at a time into a critical section. If it is free, Lock is a single compare-and-swap and the scheduler is not involved. If it is taken, the goroutine first spins for a very short time, because the owner may be about to leave. Then it goes to sleep in a queue, and its core runs other goroutines. Unlock opens the mutex and wakes the first sleeper. An important detail: in normal mode the mutex is not handed over. The woken goroutine has to take it itself and may lose to a newcomer. Unlock also publishes data: whoever locks next sees everything written before the Unlock.

**flow:mutex-lost** (хеш текста `73152fd2`)

> Because an increment looks like one action, but it is three: read the value, add to it, write it back. Say an account holds one hundred, and two goroutines deposit fifty and thirty at the same time. Both read one hundred. The first writes one hundred and fifty, and then the second writes one hundred and thirty, so the first deposit is lost. There is no error and no panic. It is also rare: a few dozen cases in two hundred thousand runs, so ordinary tests stay green. That is why I run go test with the race flag, and protect the balance with a mutex or an atomic.

**flow:mutex-starve** (хеш текста `d6cf087c`)

> By default it is not fair, and that is on purpose. When a mutex is unlocked, a goroutine that is already running can take it before the one that has just been woken. That is faster. But then one goroutine in a hot loop could keep the mutex forever. So Go has a second mode. If a goroutine has waited for more than one millisecond, it switches the mutex to starvation mode. Now Unlock gives the mutex directly to the first waiter, and newcomers join the end of the queue. As soon as the queue is empty or waiting is short again, the mutex goes back to normal mode.

**flow:once-do** (хеш текста `985dadf2`)

> Once runs a function a single time, no matter how many goroutines call Do, and nobody gets past Do before that function has finished. For example, ten requests need the same connection: the first one opens it, and the other nine wait and then use it. This second part matters. If Once were a single compare-and-swap, the losers would return at once and use something that is not ready yet. So inside there is a flag and a mutex: the late callers sleep on the mutex, then see that the flag is set. After that Do costs one atomic read, so it is cheap to call on every request.

**flow:once-panic** (хеш текста `bcfade74`)

> Once considers the job done and will never run the function again. The first caller sees the panic, but if somebody recovers it, for example an H-T-T-P server, the next callers get no error at all: Do just returns, and they use something that was never initialized. A typical result is a nil database handle a minute after the start. Once Func and Once Value behave better: they remember the panic and repeat it for every caller, so the failure is visible. But they do not try again either. If I need a retry after an error, I use a mutex and a flag that I set only on success.

**flow:order** (хеш текста `ce158314`)

> An iterator in Go is a function that passes values, one by one, to a callback usually named yield. When I write a for range over such a function, the loop body becomes this callback. So the iterator is in charge: it takes a value and calls yield, and the body runs once. If the body gets to its end, yield returns true, which means give me the next one. If the body leaves with break or return, yield returns false, and the iterator must stop at once. For example, I look for coffee in a card statement and break when I find it. The taxi after the coffee is never read.

**flow:pool-gc** (хеш текста `2a267c42`)

> No, because a pool may drop its objects at any moment and tells nobody. The garbage collector cleans it. At the first collection the objects move to a last-chance box, where Get can still find them. At the second collection they are gone. A buffer is easy to make again, so it is fine. A connection would disappear without being closed. For connections there is a real pool with limits, the one inside sql dot D-B. So a sync Pool is only for things that are easy to make again.

**flow:pool-shelf** (хеш текста `c9efc085`)

> Because every P, the place where goroutines run, has its own shelf. With a single list under a lock all the goroutines would queue at it. In a pool, Get first looks at the shelf of its own P, and it needs no lock there. If that shelf is empty, it takes an object from the shared part of another shelf, from the opposite end, to stay out of the owner's way. If it finds nothing it may take, it calls New. One warning: the pool does not clean anything. An object comes back exactly as it was returned, with old data inside.

**flow:pool-why** (хеш текста `7842b98c`)

> A pool keeps temporary objects for reuse, so that the garbage collector has less to do. Think of paper cups and mugs. A new buffer for every request is a paper cup: used once and thrown away. In my test a million of them made four gigabytes of garbage and over a thousand collections. With a pool, a request takes a buffer with Get and returns it with Put. The same million, one after another, needed one buffer and not a single collection. But first I check that the object really goes to the heap: if it stays on the stack, there is no garbage, and the pool only adds work. So I measure first.

**flow:pull** (хеш текста `88fe5877`)

> When my code has to decide when to take the next value. In a range loop the iterator is in charge. iter dot Pull turns it around: it gives me two functions, next and stop. Each call of next returns one value, and false when there is nothing left. It is useful when a single loop is not enough, for example when I read two sequences side by side. The price is that between the calls the iterator waits, and it keeps a goroutine. If I leave before the end and do not call stop, it waits forever, so I write defer stop right after iter dot Pull. For an ordinary walk I use range: it is simpler and faster.

**flow:rw-queue** (хеш текста `18f15d1b`)

> A read-write mutex lets many readers in at the same time, but a writer must be alone. When a writer calls Lock while two readers are inside, it goes to sleep and waits for exactly those two. From that moment new readers are not let in: they line up behind the writer, even though only readers are inside. Otherwise a steady stream of readers could keep the writer out forever. The last of the two readers wakes the writer. When the writer unlocks, all the readers who were waiting go in at once. It pays off when reads are long and frequent. For a short critical section a plain mutex is often faster.

**flow:rw-recursive** (хеш текста `056f377a`)

> It must not, although it often seems to work. Say a report function takes a read lock and calls a helper that takes the read lock again. Without writers this works. But if a writer calls Lock between the two, new readers have to wait behind it. Now the second read lock waits for the writer, and the writer waits for the first read lock to be released. That is a deadlock, and it appears only under load, when a writer comes at the wrong moment. The mutex does not know which goroutine holds it. So I take the lock once, outside, and call a helper that expects the lock to be held.

**flow:select-both** (хеш текста `05f05159`)

> It chooses at random. The order of the cases in the code means nothing. Each time, select shuffles the cases and runs the first one that is ready in the shuffled order. I checked it: in a million selects with two ready channels, each case ran about half a million times. This is done so that a busy channel cannot starve the others. The practical consequence is that you cannot give a case priority just by writing it first. If cancellation must win, I check the context separately before the select, or once more after it.

**flow:select-default** (хеш текста `4c01ac20`)

> It makes the select non-blocking. If some channel is ready, its case runs; if nothing is ready, default runs immediately, and the goroutine does not go to sleep. It is handy for a quick look: take a job if there is one, or drop a metric if the buffer is full. For one case plus default the compiler does not even use the general select code, it makes one non-blocking channel operation. The danger is a loop: a for with a select and an empty default never sleeps, so it spins and burns a whole core. If you want to wait, just leave default out.

**flow:select-sleep** (хеш текста `8b653ef1`)

> It puts the goroutine to sleep in the queues of all its channels at the same time. For example, a worker waits for a new job or for cancellation: it stands in the queue of the jobs channel and in the queue of the done channel. Whichever happens first wakes it. If a sender comes, it writes the value directly to the stack of the sleeping goroutine. If two channels become ready together, only one of them wins. After waking up, the goroutine removes itself from all the other queues, otherwise somebody would hand a value to a goroutine that has already left.

**flow:sem-park** (хеш текста `e05be52d`)

> With a semaphore, and in Go it is usually a buffered channel of empty structs. The size of the buffer is the limit. Before the work a goroutine sends a value, so it takes a place, and after the work it receives one and frees the place. If the buffer is full, the next goroutine sleeps until somebody leaves. Only the places count, and an empty struct takes no memory. The common mistake is to forget to release the place on an early return, so I release it in a defer. If I also need errors, errgroup has Set Limit.

**flow:wg-late** (хеш текста `48dae3fe`)

> Because Wait may run before the new goroutine does. The go statement only puts a goroutine in the run queue, and nobody promises when it will start. If Add is inside the goroutine, the main goroutine can reach Wait while the counter is still zero. Then Wait returns at once, and the program goes on without the work, or even exits. It is a race, so it may show up only sometimes. Since Go one 25 go vet catches the simplest form of this mistake. And there is a better way to write it: Wait Group has a method called Go. It calls Add before it starts the goroutine and Done after it ends.

**flow:wg-wait** (хеш текста `33067931`)

> A Wait Group is a counter that a goroutine can wait on until it reaches zero. I call Add before I start the goroutines, each goroutine calls Done when it finishes, and Wait blocks until the counter is zero. Say I start two downloads: Add two, two goroutines, each with defer Done, and then Wait. The last goroutine that calls Done wakes everyone who waits. After Wait returns, I can safely read what those goroutines wrote before Done. It only waits: it does not collect results or errors. For errors and cancellation I take errgroup.

**plan:w1-sat-1** (хеш текста `04fcb85f`)

> A Service value does not implement the interface, because its method set does not include methods with a pointer receiver. So if Notify has a pointer receiver, var underscore Notifier equals a Service literal fails to compile, while address of a Service literal works. The rule comes from the spec. The usual motivation: an interface stores a copy, and that copy is not addressable, so a pointer method would have nothing to point to and could not modify the caller's value.

**plan:w1-sat-10** (хеш текста `36bfc341`)

> This self-check has four parts: zero values, pointer receivers, method sets and typed nil. The zero value is 0 for int, empty string for string, and nil for pointer to T, slice of T, map of K to V, chan T and error. I use a pointer receiver when the method changes the receiver, or when the struct is large or must not be copied, for example because it holds a sync dot Mutex; then I keep all methods of the type on pointers. If Notify has a pointer receiver, the method set of Service does not include it, so var underscore Notifier equals a Service literal fails to compile, while address of a Service literal works. A nil pointer to My Err returned as error is not nil, because the interface stores the type pointer to My Err; it is nil only when both type and value are nil.

**plan:w1-wed-1** (хеш текста `88ebe986`)

> Two tools here work through interfaces: a type switch looks at the type inside an interface, and Stringer controls how a value is printed. A type switch, written switch v colon-equals x dot type, runs the first case whose type matches. In a case that lists exactly one type, v already has that type; otherwise v keeps the type of x. Stringer is the F-M-T interface with one method, String, which returns a string; F-M-T uses it for percent v and percent s.

**plan:w2-mon-1** (хеш текста `9a4045da`)

> I use a sentinel error when callers only branch on a fixed condition, and a typed error when they need details such as the invalid field. With percent w the cause stays in the chain; with percent v it becomes plain text, so errors dot Is and errors dot As stop matching. errors dot Join, since Go one 20, combines several errors, and Is and As check each of them.

**plan:w2-mon-2** (хеш текста `3f00ed4f`)

> I wrap errors with F-M-T dot Error-f, withdraw: percent w, err, to add context while keeping the cause. errors dot Is walks the chain and compares with a sentinel such as Err Insufficient Funds; errors dot As finds the first error of the target type, such as pointer to Validation Error, and lets me read its fields. A test should check both after one and after two levels of wrapping.

**plan:w2-sat-1** (хеш текста `6bff937d`)

> Every declared variable starts at its zero value: var n int is zero, var s string is the empty string, var ok bool is false, and a pointer, slice, map, channel, func or interface declared without a value is nil; struct fields are zeroed too. A nil slice works with len, append and range. Reading a nil map returns the zero value, but assigning to it, m of k equals v, panics. Sending to or receiving from a nil channel blocks forever. Map keys must be comparable, so slices, maps and functions cannot be keys.

**plan:w2-sat-4** (хеш текста `54c4a8f8`)

> Zero values: 0 for int, empty string for string, and nil for pointer to T, slice of T, map of K to V, chan T and error. errors dot Is checks whether the chain contains a specific value, such as a sentinel; errors dot As finds the first error of a given type and lets me read its fields. I use a pointer receiver when the method changes the receiver, or when the struct is large or must not be copied, for example because it holds a sync dot Mutex; then I keep all methods of the type on pointers. A nil pointer to My Err returned as error is not nil, because the interface stores the type pointer to My Err; it is nil only when both type and value are nil. Deferred calls run last in, first out when the function returns, and their arguments are evaluated when the defer statement runs.

**plan:w2-thu-1** (хеш текста `3a44b4c6`)

> A Go map is a built-in hash table with a few rules worth knowing. Iteration order is not specified, so code must not depend on it. Reading a missing key returns the zero value; v, ok tells absence from a stored zero. A nil map can be read but not written. Map elements are not addressable, so assigning to a field, m of k dot f, does not compile for struct values. Any concurrent access where at least one goroutine writes needs synchronization; the runtime may detect it and stop with a fatal error. Deleting entries does not shrink the table, but deleted values are no longer kept reachable.

**plan:w2-tue-1** (хеш текста `93c596a8`)

> defer schedules cleanup for when the function returns; deferred calls run in last-in-first-out order, but their arguments are evaluated when the defer statement executes. A deferred closure can read and change named results after the return statement has set them; with unnamed results it cannot change the returned value.

**plan:w2-tue-2** (хеш текста `6ceaff76`)

> A panic unwinds the stack and runs deferred calls, and recover stops it only when it is called directly by a deferred function in the goroutine that is panicking. Safe Div defers a function that recovers and turns the panic into an error by assigning to the named err result. A panic in another goroutine is not caught here and crashes the program unless that goroutine recovers it. For expected failures I return errors; panic is for programmer errors.

**plan:w3-mon-4** (хеш текста `f77f5ecd`)

> An integer is a row of bits numbered from the right, and bit k is worth two to the power k. Negative numbers use two's complement: minus x is x with every bit flipped, plus one, so minus one has every bit set, and the byte 1 0 1 1, 0 1 1 0 reads as 182 unsigned and minus 74 signed. Arithmetic on variables wraps around instead of panicking: a uint8 holding 200 plus 100 is 44. And keeps common bits, or merges them, x-or keeps differing bits, and Go's and-not clears the bits of the right operand.

**plan:w3-sat-14** (хеш текста `d0fa204d`)

> a and-not b clears in a the bits set in b; it equals a and the inverse of b, while a x-or b would also set the bits a did not have. Minus seven shifted right by one is minus four, because a signed right shift copies the sign bit and rounds down, while division truncates toward zero. A positive n is a power of two when n and n minus one is zero. To cut bits four to seven, I shift right by four and mask with hex zero F; for a signed value the mask removes the copied sign bits. A variable wraps: 200 plus 100 in a uint8 is 44, but the constant 300 does not fit a uint8, so the compiler rejects it.

**plan:w3-tue-6** (хеш текста `25a44525`)

> A left shift moves bits up and multiplies by two per step until bits fall off the top. A right shift divides by two and rounds down: an unsigned value gets zeros from the left, a signed one gets copies of the sign bit, so minus seven shifted right by one is minus four. A mask selects positions: or sets a bit, and-not clears it, x-or toggles it, and an and tests it. To cut a field from a signed value I shift and then mask, because the shift alone drags the sign bits along.

**plan:w4-sat-2** (хеш текста `24d403dd`)

> txsum is a small C-L-I that totals transactions from a C-S-V file: it reads the lines, validates every field and sums amounts per account and currency in minor units. Invalid lines are reported with their line numbers instead of stopping at the first one, and the program exits with a non-zero code if any line failed. Tests cover a valid line, a missing column, a non-numeric amount and an unknown currency.

**plan:w4-thu-1** (хеш текста `6f28e549`)

> A module is the unit of versioning and a package the unit of compilation: go dot mod declares the module path, such as module example dot com slash shop, and a package is one directory compiled together. Code in an internal directory can be imported only by packages in the tree rooted at the parent of that internal directory. cmd for binaries and internal for private code is a common layout, not a language rule.

**plan:w4-tue-4** (хеш текста `4fe73252`)

> Removing in place changes the caller's data: appending the tail after i to the part before i shifts elements inside the shared array, so the caller's slice sees the change. slices dot Delete also modifies the array and, since Go one 22, zeroes the elements after the new length. If the caller's data must stay intact, I copy first with slices dot Clone or build a new slice.

**plan:w4-wed-1** (хеш текста `44ead2fc`)

> Generics let one type work for many element types: a generic Set[T comparable] is a map from T to an empty struct with Add, Has and Len. The comparable constraint is required because only comparable types can be map keys. The empty struct value takes no space, so the map stores only keys.

**plan:w4-wed-2** (хеш текста `09e54783`)

> Generics and interfaces both let code work with many types, but differently. I use generics when the algorithm is the same for many types and the caller needs the concrete type back, as in Map, Filter or Reduce. I use an interface when behaviour differs per type and callers depend on methods, for example different storage backends. I don't add type parameters just to avoid writing a small function twice.

**plan:w5-mon-1** (хеш текста `4a1de081`)

> In Go, concurrent work runs in goroutines, which the Go runtime schedules onto a few O-S threads. go f starts one with a small growable stack, so a program can run many; a Wait Group lets the caller wait for them. Running them together can cause two different bugs. A data race is unsynchronized access to the same memory from two goroutines, at least one writing; the race detector reports it when a run hits it. A race condition is a timing-dependent logic bug, possible without a data race: a check and an update in two separate critical sections.

**plan:w5-sat-4** (хеш текста `4b3c0a24`)

> Channels and mutexes solve different problems, so I choose by who owns the data. I use a channel when work or data moves between goroutines and ownership passes with the value, as in a worker pool. I use a mutex when several goroutines read and update the same state in place, such as a cache or a counter. Either way the goal is clear ownership; I measure before claiming either is faster.

**plan:w5-thu-1** (хеш текста `e770fc82`)

> The sync packages cover shared memory, and the choice depends on how much state must stay consistent. An atomic makes one operation on one variable indivisible, such as atomic dot Add Int64 on a counter, and one balance can also use a Compare And Swap loop. But a transfer between two accounts touches two balances: with two separate atomic adds, another goroutine can see the money missing in between. That invariant needs a lock around the whole check and update. With Cond, a goroutine calls Wait in a for loop, because the condition may no longer hold when Wait returns.

**plan:w5-thu-3** (хеш текста `df7f3896`)

> Most sync bugs come from a few traps, and each has a simple fix. Calling Done on a copy of a Wait Group leaves the original counter unchanged, so Wait blocks; pass a pointer, or use wg dot Go in Go one 25 or later. A goroutine that locks a Mutex it already holds deadlocks, because Go mutexes are not reentrant. A check under R Lock is stale after R Unlock, so check-then-insert must recheck under Lock. A pointer returned from a protected map lets callers change the value after unlock, so I copy the value while holding the lock.

**plan:w5-tue-1** (хеш текста `ac857e36`)

> A channel behaves differently depending on its state: nil, open or closed. A goroutine that sends to or receives from a nil channel blocks forever. On an open unbuffered channel, a sender waits for a receiver; with a buffer, it waits only when the buffer is full. A buffer only absorbs bursts: if receivers are slower on average, it fills up anyway. Sending on a closed channel panics; receiving drains the buffered values, then returns the zero value with ok false. Closing a nil or closed channel panics, so the sending side closes it, once, after the last send.

**plan:w5-tue-2** (хеш текста `4e0b0ad6`)

> A worker pool keeps concurrency bounded: N workers read jobs from one channel and write results to another. The producer closes jobs after the last send. A separate goroutine waits for all workers with a Wait Group and then closes results, so the consumer's range loop ends. Workers and the producer select on ctx dot Done at every send and receive, so cancelling ctx releases all of them; a consumer that stops early must cancel.

**plan:w5-tue-3** (хеш текста `4db397bc`)

> The pipeline has three stages, generator, square and sink, and stops through a context. Generator and square each own their output and close it when they return. Every send sits in a select with ctx dot Done, so if the consumer stops early and cancels, all stages return and no goroutine stays blocked. A test cancels in the middle and checks that every stage has exited.

**plan:w5-wed-1** (хеш текста `08c18dd8`)

> In Go, select lets one goroutine wait on several channel operations at once. If several cases are ready, it picks one pseudo-randomly, so there is no priority between them. A default case makes the select non-blocking. Checking ctx dot Err before the select doesn't give cancellation priority either, because once inside, a ready data case can still win. The channel operands and send values are evaluated once, before a case is chosen.

**plan:w5-wed-2** (хеш текста `3883f7f8`)

> Fan-in merges several channels into one: one goroutine per input forwards its values to a shared output. A Wait Group tracks the forwarders, and one more goroutine closes the output after all of them return. Each forwarder selects on ctx dot Done, so cancellation stops everything, and with no inputs the output closes immediately. Fan-out is the other half: I run several copies of a stage only when it is slow and the order of its results does not matter, because merging loses the order.

**practice:p-account:talk** (хеш текста `b696c1c9`)

> The task is an account with deposits and withdrawals, where the caller can tell insufficient funds from any other error. Deposit and Withdraw change the account, so they have pointer receivers; with value receivers they would change a copy. Insufficient funds is a sentinel error, because callers only need to branch on that condition. I wrap it with percent w and add the amount and the account, so the message is useful and errors dot Is still finds the cause. Transfer wraps once more, and a test checks that errors dot Is works through both levels and that a failed operation leaves the balances unchanged.

**practice:p-allocate:talk** (хеш текста `eaf40c11`)

> Splitting money must not lose or invent a cent, so I work in integer minor units. I take the quotient and the remainder of the amount divided by n; Go truncates toward zero, so the remainder has the sign of the amount. Every part gets the quotient, and the first parts get one extra unit each, with the sign of the amount, until the remainder is used up. A test loops over many amounts and part counts and checks the invariant: the parts add up exactly and differ by at most one.

**practice:p-bitset:talk** (хеш текста `46794107`)

> A bit set stores number i as one bit: word i shifted right by six, bit i and sixty-three. Add grows the slice when needed and sets the bit with or; Remove clears it with and-not, so removing an absent number does nothing. Has is a mask test and returns false beyond the slice instead of panicking. Len sums bits dot Ones Count64 over the words, and Elems walks each word with Trailing Zeros64 and clears the lowest bit with w and w minus one. It costs one bit per possible number instead of a map entry per element.

**practice:p-condqueue:talk** (хеш текста `322f120e`)

> Get waits on a sync dot Cond tied to the queue's mutex. Wait releases the lock while the goroutine sleeps and takes it back before returning, so the state can change in between: another consumer may already have taken the item. That is why the wait sits in a for loop that checks the queue again, never in an if. Put appends under the lock and calls Broadcast, which wakes every waiter; each one checks again, one takes the item, the rest go back to sleep. Signal would also work here, because only consumers wait, but if producers and consumers shared one condition, Signal could wake the wrong side. In tests I use sync test: a goroutine asleep on a Cond is durably blocked, so sync test dot Wait tells me exactly when the consumers are waiting. In real code a buffered channel is usually simpler; a Cond is for conditions richer than an item being there.

**practice:p-detached:talk** (хеш текста `235c7159`)

> When a payment has already moved money, its final status must be written even if the client disconnected and the request context is cancelled. Using the request context would cancel the write and leave the payment in progress. So I derive the write's context with context dot Without Cancel, which keeps the request values such as the trace I-D but drops the cancellation and the deadline. Then I add my own timeout, five seconds, because a write without any deadline would wait for a stuck database forever. The error wraps the context error, so a stuck database shows up as Deadline Exceeded. Context dot Background would also ignore the cancellation, but it loses the values.

**practice:p-dlq:talk** (хеш текста `8018092d`)

> The consumer reads a partition in order and commits an offset only after the message has an outcome: handled, or published to the dead-letter queue. A temporary error is retried with a growing pause, and the pause listens to ctx, so a shutdown does not wait for it. An error that wraps Err Permanent is not retried, because a retry cannot fix bad data. When the attempts run out or the error is permanent, the message goes to the D-L-Q with its reason, and its key is parked: later messages of that key go to the D-L-Q too, because processing them would apply events out of order. Other keys keep flowing. If the D-L-Q itself fails, I return without a commit, so the message is read again after a restart: at least once, never lost. Duplicates are the job of the idempotent consumer, as in the outbox task.

**practice:p-earlyreturn:talk** (хеш текста `b15dae56`)

> First Large stops reading at the first matching transfer and returns from the middle of the loop. That early return is exactly where rows leak: an open rows object keeps its connection busy, and with a pool of one connection the next query waits forever. So I defer rows dot Close right after the query succeeded; then every return path closes it. Closing only after the loop would not help, because the early return skips that line. After the loop I still check rows dot Err, so a broken connection is reported as an error and not as nothing found. Query Row has nothing to close: its Scan closes the rows itself.

**practice:p-emptylist:talk** (хеш текста `8fc91a03`)

> An account with no transfers is a normal answer, and the A-P-I promises an empty array in Jason. A nil slice marshals to null, so I start from an empty slice literal, which marshals to an empty array. On an error I return nil and the error, never an empty list: a client that sees an empty list next to an error might show no transfers instead of a failure. The difference between no account and no transfers belongs here too: the first is a 404, the second is a 200 with an empty array.

**practice:p-fanin:talk** (хеш текста `a8be1fb9`)

> Fan-in merges several input channels into one output. One goroutine per input forwards values to the shared output. Because several goroutines send on the output, none of them may close it; a separate goroutine waits on a Wait Group and closes the output once every forwarder has returned. A forwarder returns when its input is closed or the context is done. Merge never closes the inputs because it does not own them, and it skips nil inputs, which would block forever.

**practice:p-generics:talk** (хеш текста `d0a2c487`)

> The task compares generic helpers with an interface. Map, Filter, Reduce and Max are the same algorithm for many types, so type parameters fit: the compiler checks the types and the caller gets its own type back, for example Max of Celsius values returns a Celsius. Set needs a comparable constraint because its elements are map keys. Best is the interface version: the slice holds different types, and each type decides what its score is, chosen at run time. Same algorithm over types means generics; different behaviour behind one method means an interface.

**practice:p-getaccount:talk** (хеш текста `1a673963`)

> Get Account reads one row with Query Row and Scan. When there is no row, Scan returns sql dot Err No Rows, and I translate it into the domain error Err Account Not Found, wrapped with the account I-D. The H-T-T-P layer can then answer 404 without knowing anything about the database. Every other error keeps its own cause: a broken connection must not turn into not found, because the client would think the account does not exist. The I-D goes as a query parameter, never glued into the S-Q-L text, which also rules out S-Q-L injection. In P-G-X the same pattern works: the P-G-X Err No Rows wraps sql Err No Rows, so errors dot Is finds it either way.

**practice:p-lazyload:talk** (хеш текста `2294a22a`)

> Get loads the config on first use, and concurrent callers share that one load. I hold a mutex across the check, the load and the store, so while one goroutine loads, the others wait and then read the stored result. The loaded flag is set only after a successful load: a failed load is not remembered, and the next call tries again. sync dot Once would not fit as it is: once Do has run, it never runs again, even if the function failed, so a config server that was down for a minute would break the service until a restart. Holding the lock during the load is fine at startup; for a slow load under traffic I would let callers stop waiting, with a single-flight group.

**practice:p-midrows:talk** (хеш текста `af6d8d10`)

> The loop over rows ends when Next returns false, and that happens both after the last row and when the connection breaks. Without checking rows dot Err after the loop, two rows out of five look like a complete answer, and the client sees a shorter history without any error. So after the loop I check Err, and if it is not nil I return nil and the error, never the partial list. I defer rows dot Close right after the query succeeded, so the connection goes back to the pool on every path, including an early return from a failed Scan.

**practice:p-moneyjson:talk** (хеш текста `69436d0f`)

> The task is to give Money its own Jason form, with Marshal JSON and Unmarshal JSON. Marshal JSON has a value receiver, so it is in the method set of both Money and pointer to Money, and json dot Marshal uses it even for a value that is not addressable. Unmarshal JSON has a pointer receiver, because it must change the caller's value; with a value receiver it would fill a copy. I decode into a helper struct whose minor field is a pointer, so a missing field stays nil and differs from an explicit zero. I check the currency and assign to the receiver only after every check, so a failed decode leaves the value unchanged, and the error wraps Err Bad Money. The tests run through both encoding JSON and encoding JSON version two.

**practice:p-nullcols:talk** (хеш текста `f970566e`)

> Some columns of a customer may be null, and a null is not the same as an empty string or a zero. Scanning a null into a plain string or int sixty-four fails, so the type has to say that the value may be absent. I scan the nickname and the closing time into pointers, which become nil for null, and the score into sql dot Null of int sixty-four, which has a value and a Valid flag. A stored zero is then Valid with a zero value, while a null is simply not valid. For a Jason response the choice matters: a pointer becomes null, while sql dot Null without its own Marshal JSON becomes an object with V and Valid.

**practice:p-outboxsql:talk** (хеш текста `4851a12c`)

> The transfer and its event are written in one transaction: two updates and an insert into the outbox table. If the credit fails, the whole transaction rolls back, so there is never an event about a transfer that did not happen. The relay reads the oldest unpublished event, gives it to the broker, and only then marks it published. If the broker refuses, I return its error and the event stays for the next run. If the process dies after publishing but before the update, the event goes out again later, so delivery is at least once and the consumer must deduplicate by the event I-D. This is the minimal outbox: one event per run and one relay; batches with row locks for several relays and leases are the next steps.

**practice:p-overflow:talk** (хеш текста `75806869`)

> Signed overflow in Go is not an error: the result silently wraps around, so I check before the operation. For Add, with b positive the sum overflows when a is greater than Max Int64 minus b, and with b negative when a is less than minus Max Int64 minus b; neither expression can overflow itself. For Mul I multiply the magnitudes with bits dot Mul64, which returns the full 128-bit product: a non-zero high word or a low word above Max Int64 is an overflow. Checking the sign of the result is not enough, because a wrapped product can be zero or positive. I keep amounts symmetric and treat Min Int64 as out of range, as in W1-1.

**practice:p-paybatch:talk** (хеш текста `92802401`)

> Validate checks the whole batch and reports every problem, because a client fixing a file wants all errors at once, not one per attempt. Each problem is its own error that wraps a sentinel with percent w and names the payment, and errors dot Join puts them together. errors dot Is walks the joined errors, so the caller can still ask whether there is a currency mismatch anywhere, and Unwrap, which returns a slice of errors, gives the list. A valid batch returns a plain nil: errors dot Join of an empty list is nil, so there is no typed-nil trap.

**practice:p-paysort:talk** (хеш текста `53dfbae2`)

> The task is to compare two amounts of money and to sort a batch of payments. Cmp returns minus one, zero or one, like strings dot Compare, but amounts in different currencies are not comparable, so it returns an error that wraps Err Currency Mismatch instead of a misleading answer. By Amount is a named slice type that implements sort dot Interface: Len, Less and Swap. Less orders by currency code and then by amount, because Less cannot return an error. Value receivers are enough: a copy of a slice shares the backing array, so Swap changes the caller's elements. I sort with sort dot Stable, because equal payments must keep their input order.

**practice:p-peak:talk** (хеш текста `49e67ba3`)

> Observe raises a shared maximum from many goroutines without a mutex. Loading the value, comparing and storing are three separate steps: two goroutines can both read five, one stores nine, the other stores seven, and nine is lost. The race detector stays silent, because every access is atomic; the bug is a lost update, not a data race. A compare-and-swap loop fixes it: read the current value, return if x is not larger, otherwise swap only if the value is still the one I read. If another goroutine got there first, I read again. An atomic operation is indivisible on one variable and orders memory like a lock, but it cannot make several variables change together; for that I need a mutex, or one atomic pointer to an immutable value.

**practice:p-perm:talk** (хеш текста `fab2f15f`)

> Rights are bits in one byte, as in chmod: read is 4, write is 2, execute is 1, and one shifted left by iota gives these values without typing them. A set of rights is a bitwise or. Has checks that p and q equals q, so every right of q must be present, not just one. Remove uses and-not, which clears those bits and keeps the rest; x-or would add a right that was missing. String walks a fixed order, r, w, x, and Parse reads the same three positions back and wraps Err Bad Perm with the input when a character is wrong.

**practice:p-pipeline:talk** (хеш текста `5ca52fb6`)

> This pipeline has three stages, Generate, Square and Sum, and must stop cleanly when the consumer cancels. Generate and Square each start one goroutine that owns its output channel and defers closing it; Sum runs in the caller's goroutine. Every send and receive sits in a select with ctx dot Done, so on cancel every stage returns and nothing stays blocked. Closing flows downstream; cancellation reaches all stages through the shared context. Because cancellation also closes the channels, Sum checks ctx dot Err when its input closes: a live context means the stream finished, otherwise the run was aborted.

**practice:p-poolbuf:talk** (хеш текста `6a1646dd`)

> Render borrows a bytes dot Buffer from a sync dot Pool, so a busy service does not allocate a new buffer for every call. Two rules make it safe. First, a pooled buffer may still hold an earlier caller's bytes, so I reset it before writing. Second, the result must not point into the buffer: after Put, the next caller writes into the same memory and would change a result I already returned. So I return a copy made with bytes dot Clone, and only then the buffer goes back. The pool may drop any object at any time, so it is a cache of spare memory, not a place to keep state. sync dot Map is the other specialised type here: its documentation says it pays off when keys are written once and read many times, or when goroutines work on disjoint sets of keys. For frequent overwrites of the same keys a plain map with a mutex is the default, and I would measure before switching.

**practice:p-querytimeout:talk** (хеш текста `306d7fdc`)

> Balance must not wait for the database forever, and it must not outlive the caller either. So I derive a context from the caller's one with a two-second timeout and pass it to the query. The derived context ends at whichever comes first: the caller cancelling or the timeout. I defer cancel right away, which releases the timer when the answer is fast. The error wraps the context error, so the caller can tell a timeout from a cancellation with errors dot Is. The tests use a fake database that waits until the context is done, inside a sync test bubble, so exactly two seconds pass on a virtual clock. If I called Query Row without the context, nothing could stop the wait, and sync test reports that every goroutine in the bubble is blocked.

**practice:p-quotebook:talk** (хеш текста `f46548ad`)

> A quote is two numbers that must stay consistent: the bid never above the ask. Two atomic integers are each safe, but a reader can load the bid of one update and the ask of the next, so the pair is not atomic. Instead I treat a quote as an immutable value: Update builds a new one, checks it, and publishes it with a single Store on an atomic dot Pointer. A reader loads the pointer once and gets either the old quote or the new one, never a mix, and nobody writes to a quote after it is published. The rule that the bid must not exceed the ask is checked before the Store, so a crossed quote never becomes visible. The fallback quote is computed lazily with sync dot Once Value: the first caller runs the function, the others wait and get the same result. A mutex would also work; atomic dot Pointer pays off when reads vastly outnumber writes.

**practice:p-reconcile:talk** (хеш текста `8697d331`)

> Reconciliation compares two records of the same money: the stored balances and the double-entry lines. It works on a snapshot that copies both under one lock, so no transfer falls between them; two separate reads would show a transfer in the entries but not in the balances and report a mismatch that does not exist. The copy is deep, so nobody changes the ledger through it. One pass over the entries sums them per account and per transfer: an account whose stored balance differs from its sum is a mismatch, and a transfer whose lines do not add up to zero is unbalanced. An account with lines but no balance row counts as stored zero. The report is sorted, and reconciliation never fixes anything: a mismatch is corrected by a person or a correcting entry, not by a silent overwrite. In Postgres the same rule means one repeatable read transaction, not two queries under read committed.

**practice:p-registry:talk** (хеш текста `aa8b47b2`)

> The registry is a map guarded by one mutex. Add locks and immediately defers the unlock, so the early return for a duplicate name cannot leave the mutex locked; otherwise the next caller waits forever. The methods have pointer receivers: a value receiver copies the struct with its mutex, every call locks its own copy, and the map underneath is still shared, so the protection is gone. The race detector shows it at run time, and go vet catches the copy before that. A duplicate is an error that wraps a sentinel, so callers can branch with errors dot Is. Under the lock I only touch the map: no logging, no network calls, nothing slow.

**practice:p-removeslice:talk** (хеш текста `d65c9afb`)

> A slice element can be removed in place or with a copy. Removing with append of the part before i and the tail after it is cheap because it shifts the tail inside the same backing array, but the caller's slice shares that array, so it now sees shifted values and a stale duplicate at the end. If the caller's data must stay intact, I allocate a new slice and copy the two parts. slices dot Delete also works in place, and since Go one 22 it zeroes the tail, which helps the garbage collector when elements are pointers.

**practice:p-retrytx:talk** (хеш текста `bd0c919d`)

> Under concurrent load Postgres can abort a transaction with a serialization failure, code four zero zero zero one, or a deadlock, code four zero P zero one. The documentation says to retry the whole transaction, including the logic that decides what to write, so Retry Tx starts each attempt with a fresh transaction. I find the code through errors dot As on an interface with a SQL State method, so the helper works with any driver that exposes it. Other errors, like a unique violation, are returned at once, because repeating them would fail again or hide a bug. Between attempts the pause grows by ten milliseconds, and the wait listens to the context, so a cancelled request stops retrying immediately. When the attempts run out, I return the last error wrapped, so the caller can still see its code.

**practice:p-rowsiter:talk** (хеш текста `53aa5dae`)

> All returns an iterator over two values, so the consumer writes a plain range loop and gets one transfer at a time without loading everything into memory. The query runs inside the iterator when the loop starts. I defer rows dot Close inside the iterator, and I check what yield returns: false means the consumer broke out of the loop, so I return at once, the deferred Close runs and the connection goes back to the pool. Calling yield again after it returned false makes the runtime panic. An error comes as one last pair with the zero transfer. Compared with collecting all rows into a slice, a stream keeps memory flat for big results, but the connection stays busy while the consumer works.

**practice:p-rwcache:talk** (хеш текста `d7dc6e04`)

> A read-write mutex lets many readers in at once and gives a writer exclusive access. Its documentation forbids recursive read locking: once a writer is waiting, new read locks wait for it, so that writers are not starved. If Get Or Default holds a read lock and calls Get, which takes another one, and a writer arrives between the two, the reader waits for the writer and the writer waits for the reader. So I keep an unexported get that expects the caller to hold the lock: public methods lock, internal ones do not. A read-write mutex is not always faster than a plain one; with short critical sections its extra bookkeeping can cost more, so I measure before choosing it.

**practice:p-safecache:talk** (хеш текста `ac610564`)

> Safe Cache keeps a map and a byte total that must always agree. So both change under the same write lock, and readers take a read lock. The subtle part is aliasing: an item holds slices, and a slice shares its backing array. If Get returned the stored item, a caller could change cache memory without any lock, which is a data race. So I copy on the way in and on the way out. RW Mutex pays off only when reads dominate and read sections are long; otherwise a plain Mutex is as fast or faster, so I'd benchmark.

**practice:p-singleflight:talk** (хеш текста `ce131cfc`)

> When a popular key expires, a hundred requests can hit the backend at once. single flight collapses them: the first caller starts the load, and callers with the same key that arrive while it runs wait for that one result instead of starting their own. I use Do Chan rather than Do, so each caller waits in a select on the result channel and on its own context: a caller that times out leaves at once, and the load goes on for the others. The error of a shared load is returned to everyone who waited, and it is not remembered: single flight only holds a key while the load is in flight, so the next call loads again. That also means it is not a cache; in a service it sits behind the cache, in front of the backend, to stop a stampede on a miss. Forget lets me drop a key early, so new callers start a fresh load instead of joining a slow one.

**practice:p-txsum:talk** (хеш текста `e5f6925d`)

> txsum totals transactions from a C-S-V file, and money needs care: I parse amounts into integer minor units, never floats, and reject anything with more than two decimals. Each bad line becomes a Line Error with the line number, and its Unwrap method lets errors dot Is find the cause, so tests can check both. I don't stop at the first error: the user sees every bad line in one run, and the exit code is non-zero if any line failed. Run takes a reader and two writers, so the whole C-L-I is tested with strings and buffers, and output is sorted because map order is not specified.

**practice:p-validation:talk** (хеш текста `e40edb65`)

> I return a typed error when the caller needs data, here the name of the invalid field. Validation Error implements error on a pointer receiver, so I return a pointer and the caller uses errors dot As with a pointer to Validation Error target. Register wraps it with percent w, so errors dot As still finds it, even through errors dot Join. When the user is valid I return a literal nil, because a nil pointer stored in an error interface is not a nil error.

**practice:p-withtx:talk** (хеш текста `8962c565`)

> With Tx begins a transaction and defers Rollback right away. That one line covers every way out: if the work returns an error, the deferred Rollback undoes it; if the work panics, the deferred call runs while the panic unwinds, so the connection goes back to the pool and the panic still reaches the caller. After a successful Commit, Rollback does nothing. I check the error of Commit, because a commit can fail too, for example when the connection drops, and then the caller must not report success: the outcome is unknown and has to be read again. Inside the closure every statement uses the transaction, never the pool: a statement on the pool takes a second connection, sees none of the uncommitted changes, and with a pool of one it waits forever.

**practice:p-workerpool:talk** (хеш текста `5de6c05b`)

> A worker pool runs jobs with bounded concurrency and must stop cleanly on cancellation. I start a fixed number of workers, so the bound holds by construction. Each worker receives jobs and sends results inside a select with ctx dot Done, so it never blocks forever on a channel; fn itself must respect ctx. The caller owns the jobs channel and closes it. Several workers send on results, so none may close it: one extra goroutine waits on a Wait Group for all workers, then closes results. Backpressure comes for free: with an unbuffered results channel, a slow consumer makes the workers wait.

**quiz:q2** (хеш текста `713c34bb`)

> It prints false. Returning p as error stores the dynamic type pointer to My Error together with a nil pointer value. The interface itself is therefore non-nil. Return nil explicitly to represent success, as in the corrected version. The equality check does not call Error. Calling that method separately would return boom here because its body does not dereference the receiver. A nil receiver does not by itself imply a panic.

**quiz:q28** (хеш текста `2acfb800`)

> Neither compiles. Line one works because s is addressable, so the call is shorthand for taking the address of s, then calling Notify. But the method set of Service does not include a pointer-receiver method, so a Service value does not implement Notifier. And a map element is not addressable, so you cannot call a pointer method on the map element m of a. Put address of s in the interface, or store pointer to Service in the map.

**quiz:q29** (хеш текста `9c25f0b0`)

> It prints the message, then false, then true true. With percent v the original error is only formatted into the text, so the chain is cut and errors dot Is fails. With percent w the new error wraps the original: Unwrap returns it and errors dot Is finds it. The text looks identical either way, which is why this bug hides so well.

**quiz:q56** (хеш текста `b42845c2`)

> Arithmetic on a uint8 wraps around modulo two hundred fifty-six, so two hundred plus one hundred is forty-four. Go does not panic on overflow and does not stop at two hundred fifty-five; only constants are checked at compile time.

**quiz:q57** (хеш текста `8e89c715`)

> A right shift of a signed number copies the sign bit and rounds down, so minus seven shifted by one is minus four, while division truncates toward zero and gives minus three.

**talk:lc49:approach** (хеш текста `4d0923e6`)

> Anagrams share the same letter counts, so I build a key per word and group words in a map from key to list. In Go an array of twenty-six ints is comparable, so I can use it directly as a map key — no string building needed.

**talk:lc49:clarify** (хеш текста `e4cd96b6`)

> Are the strings lowercase English letters only? Does the output order matter?

**talk:lc49:complexity** (хеш текста `dc75c0fd`)

> O of n times k time, where k is the average word length, and O of n times k space.

**talk:lc49:edge** (хеш текста `d4486c7a`)

> An empty string is a valid group of its own; a single word gives one group.

**talk:lc49:followUp** (хеш текста `ea026238`)

> What if the strings can contain any Unicode letters? — An array of twenty-six ints no longer works as the key. I'd sort the runes of each word and use the sorted string as the key, which costs O of k log k per word.

**talk:lc136:clarify** (хеш текста `e37376ca`)

> Does every other number appear exactly twice? Must the extra memory be O of 1?

**talk:lc136:complexity** (хеш текста `66301736`)

> O of n time, O of 1 memory.

**talk:lc136:edge** (хеш текста `85705d6c`)

> One element; negative numbers work the same way, because x-or works on bits.

**talk:lc136:followUp** (хеш текста `f98ec93d`)

> L-C 268 Missing Number? — X-or the indices zero through n with the values; everything pairs up except the missing number.

**talk:lc191:clarify** (хеш текста `8c6fb054`)

> Is n a positive int up to two to the thirty-first minus one, as in the current problem, or any uint32? Is the function called many times?

**talk:lc191:complexity** (хеш текста `f41f31aa`)

> O of k for k set bits, at most 32; bits dot Ones Count32 is O of 1.

**talk:lc191:followUp** (хеш текста `2882f397`)

> What if it is called millions of times? — bits dot Ones Count32, or a 256-entry table indexed by each byte.

**talk:lc338:clarify** (хеш текста `e65a7ba9`)

> Return the count for every i from 0 to n — can I do it in one pass?

**talk:lc338:complexity** (хеш текста `c5869ce4`)

> O of n time and O of n memory for the answer.

**talk:lc338:edge** (хеш текста `1e9eae13`)

> n equals zero gives a list with one zero; every power of two has exactly one set bit.

**talk:money-json:approach** (хеш текста `ea7764a1`)

> I give Money its own Marshal JSON and Unmarshal JSON, and the main choice is the receiver of each one. Marshal JSON has a value receiver, so it is in the method set of both Money and pointer to Money and works for values that are not addressable. Unmarshal JSON has a pointer receiver because it changes the caller's value. I decode into a helper struct with a pointer to int sixty-four field to tell a missing amount from zero, validate, and assign to the receiver only at the end. The same methods serve both encoding JSON and encoding JSON version two.

**talk:money-json:clarify** (хеш текста `bb0bf025`)

> Is the amount an integer of minor units or a decimal string? Is a missing amount an error or zero?

**talk:money-json:complexity** (хеш текста `c88302cd`)

> O of the size of the JSON, in time and in memory.

**talk:money-json:edge** (хеш текста `1b5f1cf7`)

> An explicit zero is valid; a missing amount, a fraction, an amount in quotes, a lower-case currency and null are errors; after an error the value is unchanged. In version two a repeated name and invalid U-T-F-8 fail before my method runs, and my error arrives wrapped in a Semantic Error.

**talk:money-json:followUp** (хеш текста `825d4027`)

> Why does json dot Marshal skip a pointer-receiver Marshal JSON for a Money passed by value? — The value inside the interface is not addressable, and the method set of Money does not include pointer methods, so encoding JSON does not call it. The newer encoding JSON version two calls such a method anyway; encoding JSON keeps the old rule for compatibility.

**talk:money-overflow:approach** (хеш текста `ae145384`)

> I check before the operation, because signed integer overflow in Go silently wraps around. For Add I compare a with Max Int64 minus b, or with minus Max Int64 minus b, depending on the sign of b. For Mul I multiply the magnitudes with bits dot Mul64 and reject a non-zero high word or a low word above Max Int64, then apply the sign.

**talk:money-overflow:clarify** (хеш текста `41d34b57`)

> Is math dot Min Int64 a valid amount? Should mixed currencies be an overflow or a different error?

**talk:money-overflow:complexity** (хеш текста `aaaf97aa`)

> O of 1.

**talk:money-overflow:edge** (хеш текста `4ec19ecb`)

> Max Int64 plus one; minus Max Int64 minus one, which is exactly Min Int64; 2 to the 62 times 4, which wraps to zero; zero times Min Int64, which is fine.

**talk:money-overflow:followUp** (хеш текста `f345f2d6`)

> How would you check Mul without the math bits package? — Multiply and divide back: if a is not zero and the product divided by a is not k, it overflowed. Min Int64 needs its own check: minus one times Min Int64 wraps to Min Int64 itself.

**talk:money-sort:approach** (хеш текста `98000e8c`)

> There are two parts: Cmp compares two amounts, and By Amount sorts the payments. Cmp checks the currencies first and returns an error that wraps Err Currency Mismatch for different ones, then compares minor units. By Amount implements sort dot Interface: Less orders by currency code and then by amount, because Less cannot report an error. Sort calls sort dot Stable, so equal payments keep their order.

**talk:money-sort:clarify** (хеш текста `4223f372`)

> Can a batch mix currencies? Must equal payments keep their input order?

**talk:money-sort:complexity** (хеш текста `22e5ee68`)

> sort dot Stable makes O of n log n calls to Less and O of n log squared n calls to Swap; it works in place, with no extra buffer, only an O of log n recursion stack.

**talk:money-sort:edge** (хеш текста `618adcca`)

> An empty batch and a single payment; negative amounts; equal amounts in different currencies; Cmp of euros and U-S-D returns 0 together with an error.

**talk:money-sort:followUp** (хеш текста `68de4ee5`)

> How would you write it once you know generics? — slices dot Sort Stable Func with a function that compares the currency and then the amount with cmp dot Compare; no named slice type is needed.

**talk:w3-1:clarify** (хеш текста `6af105f6`)

> Are the values fixed as in chmod — read 4, write 2, execute 1? Should String ignore bits beyond the three rights?

**talk:w3-1:complexity** (хеш текста `d2af189a`)

> Has, Add, Remove and Toggle are O of 1, one bitwise instruction each; String and Parse handle three characters, also constant time.

**talk:w3-1:edge** (хеш текста `35a11a14`)

> Has of zero is true; removing an absent right keeps it absent; Parse rejects a wrong length, a letter in the wrong position and any other character, and wraps Err Bad Perm with the input.

**talk:w3-2:clarify** (хеш текста `1cbd4429`)

> Are the numbers non-negative and is the upper bound unknown? Must the zero value be usable?

**talk:w3-2:complexity** (хеш текста `48b5a142`)

> Has and Remove are O of 1; Add is O of 1 when the word exists and otherwise grows the slice to i over sixty-four words; Len, Union and Elems are O of number of words; memory is one bit per number up to the largest one.

**talk:w3-2:edge** (хеш текста `959baaf1`)

> Numbers 63, 64 and 127 on word boundaries; Has far beyond the slice; removing an absent number; Union with a longer set; a negative number panics in Add.

**talk:w3-2:followUp** (хеш текста `8a75c687`)

> When is a map from int to an empty struct better? — When the numbers are sparse and large, like I-D's up to a billion: a bit set would need a bit for every possible number.

**talk:w3-3:clarify** (хеш текста `3b431df1`)

> Should the extra cents go to the first parts? What about a negative amount and n of zero?

**talk:w3-3:complexity** (хеш текста `9f3db073`)

> O of n time and memory for n parts.

**talk:w3-3:edge** (хеш текста `8faad077`)

> Fewer cents than parts gives zeros at the end; negative amounts; math dot Max Int64; n of zero or below returns an error that wraps Err Bad Parts.

**talk:w3-3:followUp** (хеш текста `e014445a`)

> How do you split by ratios like seventy to thirty? — Each share is the amount times its weight divided by the total, in integers — with a 128-bit product, bits dot Mul64, when amounts are large; the leftover units go out one by one so the sum stays exact.

