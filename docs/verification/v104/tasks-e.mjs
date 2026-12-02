// v104, the data track: texts of the katas on the runner from blocks 1–3 — Д3.1, Д1.1, Д1.2, Д2.1, Д2.2,
// Д2.4, Д1.3, Д3.2 (practice tasks W6-8…W6-10, W7-4…W7-6, W8-7, W9-6). Code lives in
// fixtures/practice-data/{querytimeout,getaccount,nullcols,midrows,earlyreturn,rowsiter,emptylist,detached};
// the insertion script takes the code from there and the texts from here.

const SQL = 'https://pkg.go.dev/database/sql@go1.27.3';

// Practice tasks, without planTasks: the insertion script derives them from the plan items that link a task.
// goMin — only where the tests need more than Go 1.22 (iter — 1.23, testing/synctest — 1.25).
export const PRACTICE = [
  {
    id: 'p-querytimeout', code: 'W6-8', week: 6, goMin: '1.25',
    title: 'Таймаут запроса: ждать базу не дольше QueryTimeout', titleEN: 'A query timeout: wait for the database at most QueryTimeout',
    goalRU: 'Ограничить ожидание базы сверху и при этом не потерять отмену вызывающего: таймаут выводится из его ctx, и выход происходит в тот момент, что наступит раньше.',
    contractRU: [
      'Balance(ctx, db, id) читает SELECT balance FROM accounts WHERE id = $1 и ждёт базу не дольше QueryTimeout = 2 с.',
      'База молчит — выход ровно через QueryTimeout с ошибкой, которая оборачивает context.DeadlineExceeded.',
      'Вызывающий отменил ctx раньше — выход сразу, ошибка оборачивает context.Canceled.',
      'Быстрый ответ — баланс и nil; у запроса есть дедлайн, ID передаётся параметром $1.',
      'Тесты в testing/synctest: время виртуальное, «ровно 2 с» проверяется без настоящего ожидания. Нужен Go 1.25+.'
    ],
    contractEN: [
      'Balance(ctx, db, id) reads SELECT balance FROM accounts WHERE id = $1 and waits for the database at most QueryTimeout = 2 s.',
      'A silent database: return after exactly QueryTimeout with an error that wraps context.DeadlineExceeded.',
      'The caller cancels ctx earlier: return at once with an error that wraps context.Canceled.',
      'A fast answer: the balance and nil; the query has a deadline, and the ID goes as the $1 parameter.',
      'The tests run in testing/synctest: time is virtual, so «exactly 2 s» is checked without real waiting. Needs Go 1.25+.'
    ],
    links: ['c22', 'c72', 'q9', 'c47'],
    katas: ['d3-1'],
    refs: [
      { t: 'context: WithTimeout', u: 'https://pkg.go.dev/context@go1.27.3#WithTimeout' },
      { t: 'database/sql: DB.QueryRowContext', u: `${SQL}#DB.QueryRowContext` },
      { t: 'Go: Canceling in-progress database operations', u: 'https://go.dev/doc/database/cancel-operations' }
    ],
    hints: [
      'context.WithTimeout(ctx, QueryTimeout) от ctx вызывающего: дедлайн нового контекста — раньший из двух, а отмена родителя доходит до него сама.',
      'defer cancel() сразу после WithTimeout: таймер освобождается и при быстром ответе.',
      'Запрос — только через QueryRowContext с новым ctx: QueryRow без ctx ждёт базу бесконечно, и никакой таймаут его не остановит.',
      'Ошибку оборачивай через %w: вызывающему нужно отличить DeadlineExceeded от Canceled через errors.Is.'
    ],
    talkEN: 'Balance must not wait for the database forever, and it must not outlive the caller either. So I derive a context from the caller\'s one with a two-second timeout and pass it to the query. The derived context ends at whichever comes first: the caller cancelling or the timeout. I defer cancel right away, which releases the timer when the answer is fast. The error wraps the context error, so the caller can tell a timeout from a cancellation with errors dot Is. The tests use a fake database that waits until the context is done, inside a synctest bubble, so exactly two seconds pass on a virtual clock. If I called QueryRow without the context, nothing could stop the wait, and synctest reports that every goroutine in the bubble is blocked.',
    invariantsRU: [
      'Таймаут выводится из ctx вызывающего, а не из context.Background(): отмена вызывающего остаётся в силе.',
      'cancel вызывается на каждом пути — через defer сразу после WithTimeout.',
      'Ошибка сохраняет причину через %w: DeadlineExceeded и Canceled различимы через errors.Is.'
    ],
    pitfalls: [
      'db.QueryRow без ctx → запрос ждёт базу бесконечно; в тесте synctest сообщает, что все горутины пузыря заблокированы.',
      'context.WithTimeout(context.Background(), …) → отмена вызывающего игнорируется: клиент ушёл, а запрос ждёт до 2 с от начала.',
      'Таймаут не задан вовсе → медленная база держит запрос, сколько захочет.',
      'Ошибка через %v → вызывающий видит текст, но errors.Is(err, context.DeadlineExceeded) — false.'
    ],
    followUps: [
      'Где ставить таймаут: в каждом запросе, на весь обработчик или в обоих местах — и что будет, если внутренний длиннее внешнего?',
      'Вариация: та же функция с db.QueryRow без ctx — что покажет synctest и почему в обычном тесте это был бы зависший тест до -timeout?',
      'Что видит PostgreSQL, когда контекст запроса отменён: драйвер pgx отправляет отмену серверу — зачем это нужно?'
    ],
    fixture: 'docs/verification/fixtures/practice-data/querytimeout',
    names: { starter: 'querytimeout.go', tests: 'querytimeout_test.go', solution: 'querytimeout.go' }
  },
  {
    id: 'p-getaccount', code: 'W6-9', week: 6,
    title: 'GetAccount: строки нет — доменная ошибка', titleEN: 'GetAccount: no row is a domain error',
    goalRU: 'Прочитать одну строку по ID так, чтобы «нет строки» стало доменной ошибкой с ID, а любой другой сбой базы сохранил причину и не выглядел как «не найдено».',
    contractRU: [
      'GetAccount(ctx, db, id) читает SELECT id, owner, balance FROM accounts WHERE id = $1.',
      'Нет строки — нулевой Account и ошибка, которая оборачивает ErrAccountNotFound через %w и называет ID.',
      'Другие ошибки базы сохраняют причину (errors.Is находит её) и не превращаются в «не найдено».',
      'ID передаётся параметром $1, а не вклеивается в текст запроса.'
    ],
    contractEN: [
      'GetAccount(ctx, db, id) reads SELECT id, owner, balance FROM accounts WHERE id = $1.',
      'No row: the zero Account and an error that wraps ErrAccountNotFound with %w and names the ID.',
      'Other database failures keep their cause (errors.Is finds it) and are not reported as «not found».',
      'The ID goes as the $1 parameter, never glued into the SQL text.'
    ],
    links: ['c47', 'c60'],
    katas: ['d1-1'],
    refs: [
      { t: 'database/sql: ErrNoRows', u: `${SQL}#ErrNoRows` },
      { t: 'database/sql: Row.Scan', u: `${SQL}#Row.Scan` },
      { t: 'Go: Querying for data', u: 'https://go.dev/doc/database/querying' }
    ],
    hints: [
      'QueryRowContext(...).Scan(...) сообщает об отсутствии строки ошибкой sql.ErrNoRows — именно её и нужно превратить в ErrAccountNotFound.',
      'Сравнивай через errors.Is(err, sql.ErrNoRows): обёртка появляется в своих слоях или в pgx (pgx.ErrNoRows оборачивает sql.ErrNoRows), и == на ней ломается.',
      'fmt.Errorf("get account %s: %w", id, ErrAccountNotFound) — и ID в тексте, и sentinel в цепочке.',
      'Остальные ошибки — тоже с %w, но со своей причиной: «соединение оборвалось» — не 404.'
    ],
    talkEN: 'GetAccount reads one row with QueryRow and Scan. When there is no row, Scan returns sql dot ErrNoRows, and I translate it into the domain error ErrAccountNotFound, wrapped with the account ID. The HTTP layer can then answer 404 without knowing anything about the database. Every other error keeps its own cause: a broken connection must not turn into not found, because the client would think the account does not exist. The ID goes as a query parameter, never glued into the SQL text, which also rules out SQL injection. In pgx the same pattern works: pgx ErrNoRows wraps sql ErrNoRows, so errors dot Is finds it either way.',
    invariantsRU: [
      '«Нет строки» и «сбой базы» — разные ошибки: первая оборачивает ErrAccountNotFound, вторая сохраняет свою причину.',
      'Ошибка называет ID и оборачивает причину через %w — errors.Is работает по всей цепочке.',
      'Значение передаётся параметром $1: текст запроса не зависит от данных.'
    ],
    pitfalls: [
      'sql.ErrNoRows уходит наверх как есть → HTTP-слою приходится знать про базу, чтобы ответить 404.',
      'if err != nil → «не найдено» → обрыв соединения выглядит как отсутствие счёта.',
      'Голый ErrAccountNotFound без ID → в логе не видно, какой счёт искали.',
      'fmt.Sprintf("… WHERE id = \'%s\'", id) → SQL-инъекция и запрос, который нельзя подготовить заранее.'
    ],
    followUps: [
      'Вариация: в pgx — pgx.ErrNoRows. Он оборачивает sql.ErrNoRows: errors.Is(err, sql.ErrNoRows) — true, а err == sql.ErrNoRows — false. Почему сравнение через == ломается при любой обёртке?',
      'Где переводить ErrAccountNotFound в HTTP 404: в хранилище, в сервисе или в обработчике — и почему?',
      'Нужен ли ErrAccountNotFound, если в сервисе одна таблица? Что изменится, когда хранилище переедет на другой драйвер?'
    ],
    fixture: 'docs/verification/fixtures/practice-data/getaccount',
    names: { starter: 'getaccount.go', tests: 'getaccount_test.go', solution: 'getaccount.go' }
  },
  {
    id: 'p-nullcols', code: 'W6-10', week: 6,
    title: 'Колонки с NULL: указатели и sql.Null[T]', titleEN: 'NULL columns: pointers and sql.Null[T]',
    goalRU: 'Прочитать строку, где часть колонок может быть NULL, так, чтобы отсутствие значения отличалось от нуля, и не потерять ошибку чтения.',
    contractRU: [
      'GetCustomer(ctx, db, id) читает SELECT id, nickname, closed_at, score FROM customers WHERE id = $1 в Customer{ID string; Nickname *string; ClosedAt *time.Time; Score sql.Null[int64]}.',
      'NULL → nil у Nickname и ClosedAt и Valid == false у Score.',
      'Хранимый 0 у Score — значение (Valid == true), а не отсутствие.',
      'Ошибка базы возвращается с причиной, а не прячется.'
    ],
    contractEN: [
      'GetCustomer(ctx, db, id) reads SELECT id, nickname, closed_at, score FROM customers WHERE id = $1 into Customer{ID string; Nickname *string; ClosedAt *time.Time; Score sql.Null[int64]}.',
      'NULL becomes nil for Nickname and ClosedAt and Valid == false for Score.',
      'A stored 0 in Score is a value (Valid == true), not an absence.',
      'A database error comes back with its cause, not hidden.'
    ],
    links: ['c47'],
    katas: ['d1-2'],
    refs: [
      { t: 'database/sql: Null[T]', u: `${SQL}#Null` },
      { t: 'Go: Handling nullable column values', u: 'https://go.dev/doc/database/querying#nullable_columns' }
    ],
    hints: [
      'Scan в *string или *time.Time: для NULL драйвер ставит nil, для значения — указатель на него.',
      'sql.Null[int64] (Go 1.22) хранит V и Valid: Valid == false — NULL, Valid == true и V == 0 — настоящий ноль.',
      'Scan в обычные string, time.Time или int64 падает на NULL ошибкой — так тест и находит неверный тип.',
      'Сканируй прямо в поля структуры: &c.Nickname, &c.ClosedAt, &c.Score.'
    ],
    talkEN: 'Some columns of a customer may be null, and a null is not the same as an empty string or a zero. Scanning a null into a plain string or int64 fails, so the type has to say that the value may be absent. I scan the nickname and the closing time into pointers, which become nil for null, and the score into sql dot Null of int64, which has a value and a Valid flag. A stored zero is then Valid with a zero value, while a null is simply not valid. For a JSON response the choice matters: a pointer becomes null, while sql dot Null without its own MarshalJSON becomes an object with V and Valid.',
    invariantsRU: [
      'У каждой колонки, которая может быть NULL, тип с «отсутствием»: *T или sql.Null[T].',
      'Ноль и NULL различимы: Valid == true при V == 0 — настоящее значение.',
      'Ошибка чтения возвращается с причиной через %w.'
    ],
    pitfalls: [
      'nickname в string → sql: Scan error on column index 1, name "nickname": converting NULL to string is unsupported.',
      'closed_at в time.Time → unsupported Scan, storing driver.Value type <nil> into type *time.Time.',
      'Scan в &c.Score.V → NULL не помещается в int64, а Valid остаётся false даже у настоящего значения.',
      'COALESCE(score, 0) в запросе → ошибка исчезла, но «нет оценки» и «оценка 0» стали одним и тем же.'
    ],
    followUps: [
      'Что вернуть в JSON-ответе: указатель даёт null, а sql.Null[int64] без своего MarshalJSON — объект {"V":0,"Valid":false}. Что выберешь для API?',
      'Вариация: COALESCE(nickname, \'\') в SQL — когда это допустимо и что теряется?',
      'Чем sql.Null[T] (Go 1.22) удобнее старых sql.NullString и sql.NullInt64?'
    ],
    fixture: 'docs/verification/fixtures/practice-data/nullcols',
    names: { starter: 'nullcols.go', tests: 'nullcols_test.go', solution: 'nullcols.go' }
  },
  {
    id: 'p-midrows', code: 'W7-4', week: 7,
    title: 'Ошибка посреди обхода: rows.Err после цикла', titleEN: 'An error in the middle of the rows: rows.Err after the loop',
    goalRU: 'Обойти строки так, чтобы обрыв соединения на середине стал ошибкой, а не коротким списком, который выглядит полным, — и вернуть соединение в пул.',
    contractRU: [
      'ListTransfers(ctx, db, accountID) читает SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.',
      'После цикла — rows.Err(): цикл rows.Next() заканчивается и на последней строке, и на ошибке.',
      'Обрыв на середине — nil и ошибка с причиной: частичный список не должен выглядеть полным.',
      'После любого выхода соединение возвращается в пул.'
    ],
    contractEN: [
      'ListTransfers(ctx, db, accountID) reads SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.',
      'After the loop, rows.Err(): the rows.Next() loop ends both after the last row and on an error.',
      'A break in the middle gives nil and an error with the cause: a partial list must not look complete.',
      'After any return the connection goes back to the pool.'
    ],
    links: ['c47', 'q18'],
    katas: ['d2-1'],
    refs: [
      { t: 'database/sql: Rows.Err', u: `${SQL}#Rows.Err` },
      { t: 'database/sql: Rows.Next', u: `${SQL}#Rows.Next` },
      { t: 'Go: Querying for data — multiple rows', u: 'https://go.dev/doc/database/querying#multiple_rows' }
    ],
    hints: [
      'rows.Next() возвращает false и в конце строк, и при ошибке — различить их можно только через rows.Err() после цикла.',
      'При ошибке верни nil, а не накопленные строки: вызывающий не должен показать половину истории как всю.',
      'defer rows.Close() сразу после проверки ошибки QueryContext — соединение вернётся в пул на любом пути.',
      'Оборачивай ошибку с %w и accountID: так её найдут и errors.Is, и человек в логе.'
    ],
    talkEN: 'The loop over rows ends when Next returns false, and that happens both after the last row and when the connection breaks. Without checking rows dot Err after the loop, two rows out of five look like a complete answer, and the client sees a shorter history without any error. So after the loop I check Err, and if it is not nil I return nil and the error, never the partial list. I defer rows dot Close right after the query succeeded, so the connection goes back to the pool on every path, including an early return from a failed Scan.',
    invariantsRU: [
      'rows.Err() проверяется после каждого цикла rows.Next().',
      'При ошибке — nil и ошибка: частичный список не возвращается.',
      'rows.Close() вызывается на любом пути выхода через defer.'
    ],
    pitfalls: [
      'Нет rows.Err() после цикла → обрыв на 3-й строке даёт две строки и nil: «короткий, но полный» ответ.',
      'return out, err → вызывающий видит строки рядом с ошибкой и может их показать.',
      'Проверка rows.Err() внутри цикла вместо после него → ошибку Next никто не увидит.'
    ],
    followUps: [
      'Вариация: соединение рвётся на первой строке — что без rows.Err() вернула бы функция и как это выглядело бы для клиента?',
      'Почему database/sql закрывает rows сам, когда Next вернул false, и зачем тогда всё равно писать defer rows.Close()?',
      'Как сделать то же в pgx: pgx.CollectRows и rows.Err — что из этого проверяет ошибку за тебя?'
    ],
    fixture: 'docs/verification/fixtures/practice-data/midrows',
    names: { starter: 'midrows.go', tests: 'midrows_test.go', solution: 'midrows.go' }
  },
  {
    id: 'p-earlyreturn', code: 'W7-5', week: 7,
    title: 'Ранний return из цикла по rows', titleEN: 'An early return from a loop over rows',
    goalRU: 'Выйти из цикла по строкам на первой подходящей и при этом вернуть соединение в пул: незакрытые rows при пуле из одного соединения останавливают следующий запрос навсегда.',
    contractRU: [
      'FirstLarge(ctx, db, min) читает SELECT id, amount FROM transfers ORDER BY id и возвращает первый перевод не меньше min и true.',
      'Чтение прекращается сразу, как перевод найден; ничего не нашли — нулевой Transfer, false и nil.',
      'После любого выхода — раннего, обычного или с ошибкой — соединение свободно.',
      'Обрыв соединения — ошибка с причиной, а не «ничего не нашли».'
    ],
    contractEN: [
      'FirstLarge(ctx, db, min) reads SELECT id, amount FROM transfers ORDER BY id and returns the first transfer of at least min, and true.',
      'Reading stops as soon as it is found; nothing found gives the zero Transfer, false and nil.',
      'After any return — early, normal or with an error — the connection is free.',
      'A broken connection is an error with its cause, not «nothing found».'
    ],
    links: ['c47', 'q19'],
    katas: ['d2-2'],
    refs: [
      { t: 'database/sql: Rows.Close', u: `${SQL}#Rows.Close` },
      { t: 'database/sql: DB.SetMaxOpenConns', u: `${SQL}#DB.SetMaxOpenConns` }
    ],
    hints: [
      'defer rows.Close() сразу после успешного QueryContext — и только так: return из середины цикла иначе оставляет rows открытыми.',
      'Пока rows не закрыты, соединение занято; при SetMaxOpenConns(1) следующий запрос ждёт его вечно.',
      'После цикла — rows.Err(): «дочитали до конца» и «соединение оборвалось» выглядят одинаково.',
      'db.Stats().InUse показывает, сколько соединений занято прямо сейчас — так тест и видит утечку.'
    ],
    talkEN: 'FirstLarge stops reading at the first matching transfer and returns from the middle of the loop. That early return is exactly where rows leak: an open rows object keeps its connection busy, and with a pool of one connection the next query waits forever. So I defer rows dot Close right after the query succeeded; then every return path closes it. Closing only after the loop would not help, because the early return skips that line. After the loop I still check rows dot Err, so a broken connection is reported as an error and not as nothing found. QueryRow has nothing to close: its Scan closes the rows itself.',
    invariantsRU: [
      'defer rows.Close() стоит сразу после проверки ошибки запроса.',
      'После любого выхода db.Stats().InUse == 0.',
      'Ошибка обрыва различима с «ничего не нашли» через rows.Err().'
    ],
    pitfalls: [
      'Нет defer rows.Close() → после раннего return соединение занято; при пуле из одного следующий вызов ждёт вечно.',
      'rows.Close() только после цикла → ранний return его пропускает.',
      'Нет rows.Err() → обрыв на середине выглядит как «ничего не нашли».'
    ],
    followUps: [
      'Вариация: QueryRow — почему там закрывать нечего? (Scan закрывает строки сам.)',
      'Что лучше для «первого подходящего»: фильтр в цикле или WHERE amount >= $1 ORDER BY id LIMIT 1 — и почему?',
      'Как найти утечку rows в работающем сервисе: какие метрики пула смотреть?'
    ],
    fixture: 'docs/verification/fixtures/practice-data/earlyreturn',
    names: { starter: 'earlyreturn.go', tests: 'earlyreturn_test.go', solution: 'earlyreturn.go' }
  },
  {
    id: 'p-rowsiter', code: 'W7-6', week: 7, goMin: '1.23',
    title: 'Строки потоком: итератор iter.Seq2', titleEN: 'Rows as a stream: an iter.Seq2 iterator',
    goalRU: 'Отдать строки потоком через range по функции, не загружая всё в память, так, чтобы ранний break потребителя закрыл rows, а ошибка пришла последней парой.',
    contractRU: [
      'All(ctx, db) возвращает iter.Seq2[Transfer, error] по SELECT id, amount FROM transfers ORDER BY id: for t, err := range All(ctx, db).',
      'Строки идут по одной, без загрузки всех в память.',
      'break у потребителя закрывает rows: соединение свободно.',
      'Ошибка запроса, Scan или обрыв — последней парой (Transfer{}, err), после неё пар нет.',
      'range по функции — Go 1.23+.'
    ],
    contractEN: [
      'All(ctx, db) returns an iter.Seq2[Transfer, error] over SELECT id, amount FROM transfers ORDER BY id: for t, err := range All(ctx, db).',
      'Rows come one at a time, without loading them all into memory.',
      'A break in the consumer closes the rows: the connection is free.',
      'A query error, a Scan error or a broken connection comes as the last pair (Transfer{}, err), with no pairs after it.',
      'Range over a function needs Go 1.23+.'
    ],
    links: ['c47', 'q19'],
    katas: ['d2-4'],
    refs: [
      { t: 'iter: Seq2', u: 'https://pkg.go.dev/iter@go1.27.3#Seq2' },
      { t: 'The Go Programming Language Specification: For statements with range clause', u: 'https://go.dev/ref/spec#For_range' },
      { t: 'database/sql: Rows', u: `${SQL}#Rows` }
    ],
    hints: [
      'Тело итератора — func(yield func(Transfer, error) bool); запрос выполняется внутри него, когда потребитель начинает цикл.',
      'yield вернул false — потребитель сделал break: сразу return; продолжать звать yield — паника рантайма.',
      'defer rows.Close() внутри итератора: return после break его и запустит.',
      'Ошибку отдай одной последней парой yield(Transfer{}, err) и выйди.'
    ],
    talkEN: 'All returns an iterator over two values, so the consumer writes a plain range loop and gets one transfer at a time without loading everything into memory. The query runs inside the iterator when the loop starts. I defer rows dot Close inside the iterator, and I check what yield returns: false means the consumer broke out of the loop, so I return at once, the deferred Close runs and the connection goes back to the pool. Calling yield again after it returned false makes the runtime panic. An error comes as one last pair with the zero transfer. Compared with collecting all rows into a slice, a stream keeps memory flat for big results, but the connection stays busy while the consumer works.',
    invariantsRU: [
      'Ответ false от yield завершает итератор сразу.',
      'rows закрываются внутри итератора на любом пути через defer.',
      'Ошибка — одна последняя пара; после неё yield не вызывается.'
    ],
    pitfalls: [
      'Результат yield проигнорирован → break потребителя даёт panic: range function continued iteration after function for loop body returned false.',
      'Нет defer rows.Close() → после break соединение занято.',
      'rows.Err() не отдан → обрыв на середине выглядит как конец данных.',
      'Ошибка запроса без yield → цикл потребителя молча пустой.'
    ],
    followUps: [
      'Вариация: против pgx.CollectRows — когда грузить всё в срез, а когда идти потоком? Что держит соединение дольше?',
      'Что если потребитель внутри цикла делает долгую работу: чем это опасно для пула?',
      'Почему ошибка — последней парой, а не отдельным методом Err, как у sql.Rows?'
    ],
    fixture: 'docs/verification/fixtures/practice-data/rowsiter',
    names: { starter: 'rowsiter.go', tests: 'rowsiter_test.go', solution: 'rowsiter.go' }
  },
  {
    id: 'p-emptylist', code: 'W8-7', week: 8,
    title: 'Пустой список: [] в JSON, а не null', titleEN: 'An empty list: [] in JSON, not null',
    goalRU: 'Вернуть «нет переводов» пустым срезом, который JSON покажет как [], а ошибку — как nil и причину, чтобы клиент не путал пустой ответ со сбоем.',
    contractRU: [
      'ListTransfers(ctx, db, accountID) читает SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.',
      'Нет переводов — пустой, но не nil срез: в JSON [], как обещает API.',
      'Ошибка — nil и ошибка с причиной, а не пустой список.',
      'Строки — в порядке запроса.'
    ],
    contractEN: [
      'ListTransfers(ctx, db, accountID) reads SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.',
      'No transfers: an empty but non-nil slice, which JSON shows as [], as the API promises.',
      'An error: nil and the error with its cause, not an empty list.',
      'Rows come in the query order.'
    ],
    links: ['c47', 'c60'],
    katas: ['d1-3'],
    refs: [
      { t: 'encoding/json: Marshal', u: 'https://pkg.go.dev/encoding/json@go1.27.3#Marshal' },
      { t: 'Go wiki: Declaring empty slices', u: 'https://go.dev/wiki/CodeReviewComments#declaring-empty-slices' }
    ],
    hints: [
      'var out []Transfer — nil-срез: json.Marshal даёт null. out := []Transfer{} — пустой: [].',
      'Обычно nil-срез предпочтительнее, но здесь контракт API — [], и тест это проверяет.',
      'При ошибке — return nil, err: пустой список рядом с ошибкой выглядит как «переводов нет».',
      'После цикла — rows.Err(), как в W7-4.'
    ],
    talkEN: 'An account with no transfers is a normal answer, and the API promises an empty array in JSON. A nil slice marshals to null, so I start from an empty slice literal, which marshals to an empty array. On an error I return nil and the error, never an empty list: a client that sees an empty list next to an error might show no transfers instead of a failure. The difference between no account and no transfers belongs here too: the first is a 404, the second is a 200 with an empty array.',
    invariantsRU: [
      'Пустой результат — []Transfer{}, а не nil: JSON — [].',
      'Ошибка — всегда nil и ошибка.',
      'rows.Err() проверяется после цикла.'
    ],
    pitfalls: [
      'var out []Transfer → JSON null вместо []: клиент на JavaScript падает на null.length.',
      'return []Transfer{}, err → пустой список и ошибка вместе: легко показать «переводов нет» вместо сбоя.'
    ],
    followUps: [
      'Вариация: «нет счёта» против «нет переводов» — 404 против []. Где в коде это различие?',
      'Почему в Go-коде nil-срез обычно лучше пустого, а на границе API — нет?',
      'Как сделать [] без особого случая в каждом обработчике: где лучше нормализовать?'
    ],
    fixture: 'docs/verification/fixtures/practice-data/emptylist',
    names: { starter: 'emptylist.go', tests: 'emptylist_test.go', solution: 'emptylist.go' }
  },
  {
    id: 'p-detached', code: 'W9-6', week: 9, goMin: '1.25',
    title: 'Итог после ухода клиента: WithoutCancel и свой таймаут', titleEN: 'An outcome after the client has gone: WithoutCancel and its own timeout',
    goalRU: 'Записать итог платежа, даже если клиент ушёл и контекст запроса отменён, — но с собственным дедлайном, чтобы зависшая база не держала запись вечно.',
    contractRU: [
      'FinishPayment(ctx, db, id, status) выполняет UPDATE payments SET status = $2 WHERE id = $1.',
      'Клиент ушёл, ctx отменён — статус всё равно записан: деньги уже перемещены, статус не должен остаться «в процессе».',
      'Запись сохраняет значения ctx, но не его отмену, и имеет свой дедлайн SettleTimeout = 5 с. Тесты проверяют отмену и дедлайн; значения — в проговоре.',
      'База зависла — ошибка, которая оборачивает context.DeadlineExceeded, ровно через SettleTimeout.',
      'Тесты в testing/synctest: нужен Go 1.25+.'
    ],
    contractEN: [
      'FinishPayment(ctx, db, id, status) runs UPDATE payments SET status = $2 WHERE id = $1.',
      'The client has gone and ctx is cancelled: the status is still written, because the money has moved and the status must not stay «in progress».',
      'The write keeps the values of ctx but not its cancellation, and has its own deadline, SettleTimeout = 5 s. The tests check cancellation and the deadline; the values are for the talk.',
      'A stuck database: an error that wraps context.DeadlineExceeded after exactly SettleTimeout.',
      'The tests run in testing/synctest: needs Go 1.25+.'
    ],
    links: ['c22', 'c68', 'c72', 'q10'],
    katas: ['d3-2'],
    refs: [
      { t: 'context: WithoutCancel', u: 'https://pkg.go.dev/context@go1.27.3#WithoutCancel' },
      { t: 'context: WithTimeout', u: 'https://pkg.go.dev/context@go1.27.3#WithTimeout' },
      { t: 'database/sql: DB.ExecContext', u: `${SQL}#DB.ExecContext` }
    ],
    hints: [
      'context.WithoutCancel(ctx) (Go 1.21) оставляет значения ctx — trace ID, пользователя — но убирает отмену и дедлайн.',
      'Без своего таймаута такая запись ждёт зависшую базу вечно: оберни её в context.WithTimeout(…, SettleTimeout) и defer cancel().',
      'Запись с ctx запроса → клиент ушёл, запись отменена, статус остался «в процессе».',
      'context.Background() тоже снимает отмену, но теряет значения ctx — trace ID записи пропадёт.'
    ],
    talkEN: 'When a payment has already moved money, its final status must be written even if the client disconnected and the request context is cancelled. Using the request context would cancel the write and leave the payment in progress. So I derive the write\'s context with context dot WithoutCancel, which keeps the request values such as the trace ID but drops the cancellation and the deadline. Then I add my own timeout, five seconds, because a write without any deadline would wait for a stuck database forever. The error wraps the context error, so a stuck database shows up as DeadlineExceeded. Context dot Background would also ignore the cancellation, but it loses the values.',
    invariantsRU: [
      'Запись не наследует отмену запроса: context.WithoutCancel(ctx).',
      'У записи свой дедлайн SettleTimeout и defer cancel().',
      'Ошибка оборачивает причину через %w: DeadlineExceeded различим через errors.Is.'
    ],
    pitfalls: [
      'Запись с ctx запроса → клиент ушёл, UPDATE отменён, статус остался «в процессе».',
      'WithoutCancel без таймаута → зависшая база держит запись вечно.',
      'go FinishPayment(...) после ответа → при остановке сервиса горутину никто не ждёт, и запись теряется.',
      'Ошибка через %v → errors.Is(err, context.DeadlineExceeded) — false.'
    ],
    followUps: [
      'Вариация: запись из горутины после ответа клиенту — чем go FinishPayment(...) хуже синхронной записи с WithoutCancel? Кто ждёт её при остановке сервиса?',
      'Что если и 5 секунд не хватило: как не потерять итог — повтор, очередь задач, outbox?',
      'Какие значения из ctx нужны записи и почему не стоит класть в ctx сами данные платежа?'
    ],
    fixture: 'docs/verification/fixtures/practice-data/detached',
    names: { starter: 'detached.go', tests: 'detached_test.go', solution: 'detached.go' }
  }
];

// Plan items by track step: plain text (the plan shows it without code markup); links start with the step.
export const PLAN_TEXT = {
  'd3-1': { text: 'Ката Д3.1 (15 мин): таймаут запроса — WithTimeout от ctx вызывающего: медленная база — ровно QueryTimeout, отмена раньше — сразу Canceled', links: ['d3-1', 'p-querytimeout', 'c22', 'q9'] },
  'd1-1': { text: 'Ката Д1.1 (15 мин): GetAccount — нет строки → доменная ErrAccountNotFound с ID, другие ошибки с причиной, ID параметром $1', links: ['d1-1', 'p-getaccount', 'c47'] },
  'd1-2': { text: 'Ката Д1.2 (15 мин): колонки с NULL — указатели и sql.Null[T]; хранимый 0 — значение, а не отсутствие', links: ['d1-2', 'p-nullcols', 'c47'] },
  'd2-1': { text: 'Ката Д2.1 (15 мин): ошибка посреди обхода — rows.Err после цикла, частичный список не выглядит полным', links: ['d2-1', 'p-midrows', 'q18', 'c47'] },
  'd2-2': { text: 'Ката Д2.2 (15 мин): ранний return из цикла по rows — defer rows.Close, соединение возвращается в пул', links: ['d2-2', 'p-earlyreturn', 'q19', 'c47'] },
  'd2-4': { text: 'Ката Д2.4 (20 мин, по желанию): строки потоком через iter.Seq2 — break закрывает rows, ошибка последней парой', links: ['d2-4', 'p-rowsiter', 'c47'] },
  'd1-3': { text: 'Ката Д1.3 (10 мин): пустой список — [] в JSON, а не null; ошибка — nil и причина', links: ['d1-3', 'p-emptylist', 'c47'] },
  'd3-2': { text: 'Ката Д3.2 (15 мин): итог после ухода клиента — WithoutCancel и свой таймаут: статус записан, зависшая база не держит запись вечно', links: ['d3-2', 'p-detached', 'c68', 'q10'] }
};

// Track steps (data/tracks.js format): the kata is described once, here; plan items link the step.
export const STEPS = [
  {
    id: 'd1-1', label: 'Д1.1', title: '`GetAccount`: строки нет — доменная ошибка', minutes: 15,
    doneWhen: 'тесты задачи зелёные; по-английски одной фразой: почему наверх уходит доменная `ErrAccountNotFound`, а не `sql.ErrNoRows`, — обработчик отвечает 404, не зная о базе; обрыв соединения при этом остаётся сбоем, а не «не найдено»',
    variation: 'pgx: `pgx.ErrNoRows` оборачивает `sql.ErrNoRows` — `errors.Is(err, sql.ErrNoRows)` находит его, а `err == sql.ErrNoRows` — нет',
    links: ['p-getaccount', 'c47', 'c60'],
    refs: [{ t: 'database/sql: ErrNoRows', u: `${SQL}#ErrNoRows` }]
  },
  {
    id: 'd1-2', label: 'Д1.2', title: 'Колонки с `NULL`: указатели и `sql.Null[T]`', minutes: 15,
    doneWhen: 'тесты зелёные; названо, что выбрать для JSON-ответа: указатель даёт `null`, а `sql.Null[int64]` без своего `MarshalJSON` — объект `{"V":0,"Valid":false}`',
    variation: '`COALESCE(nickname, \'\')` в SQL — когда допустимо и что теряется: пустая строка становится неотличимой от отсутствия',
    links: ['p-nullcols', 'c47'],
    refs: [{ t: 'database/sql: Null[T]', u: `${SQL}#Null` }]
  },
  {
    id: 'd1-3', label: 'Д1.3', title: 'Пустой список: `[]` в JSON, а не `null`', minutes: 10,
    doneWhen: 'тесты зелёные; объяснено, почему пустой результат — `[]Transfer{}`, а ошибка — `nil` и ошибка, и чем «нет счёта» (404) отличается от «нет переводов» (200 и `[]`)',
    variation: '«нет счёта» против «нет переводов»: 404 против `[]` — в каком слое это различие',
    links: ['p-emptylist', 'c47', 'c60'],
    refs: [{ t: 'Go wiki: Declaring empty slices', u: 'https://go.dev/wiki/CodeReviewComments#declaring-empty-slices' }]
  },
  {
    id: 'd2-1', label: 'Д2.1', title: 'Ошибка посреди обхода: `rows.Err()` после цикла', minutes: 15,
    doneWhen: 'тесты зелёные, в том числе обрыв на 3-й строке и `InUse == 0` после него; сказано, почему без `rows.Err()` обрыв выглядит как короткий, но полный список',
    variation: 'соединение рвётся на первой строке: без `rows.Err()` функция вернула бы пустой список — «переводов нет» вместо сбоя',
    links: ['p-midrows', 'q18', 'c47'],
    refs: [{ t: 'database/sql: Rows.Err', u: `${SQL}#Rows.Err` }]
  },
  {
    id: 'd2-2', label: 'Д2.2', title: 'Ранний `return` из цикла по `rows`', minutes: 15,
    doneWhen: 'тесты зелёные при пуле из одного соединения: после трёх ранних выходов подряд `InUse == 0`; объяснено, почему `rows.Close()` после цикла не спасает',
    variation: '`QueryRow`: почему там закрывать нечего — `Scan` закрывает строки сам',
    links: ['p-earlyreturn', 'q19', 'c47'],
    refs: [{ t: 'database/sql: Rows.Close', u: `${SQL}#Rows.Close` }]
  },
  {
    id: 'd2-4', label: 'Д2.4', title: 'Итератор `iter.Seq2`: строки потоком', minutes: 20, optional: true,
    doneWhen: 'тесты зелёные: `break` после первой строки освобождает соединение, обрыв на 2-й даёт `[t1]` и ошибку последней парой; объяснено, что после `break` вызов `yield` возвращает `false` и запускает `defer rows.Close()` итератора',
    variation: 'против `pgx.CollectRows`: когда грузить всё в срез, а когда идти потоком — и что дольше держит соединение',
    links: ['p-rowsiter', 'c47'],
    refs: [{ t: 'iter: Seq2', u: 'https://pkg.go.dev/iter@go1.27.3#Seq2' }]
  },
  {
    id: 'd3-1', label: 'Д3.1', title: 'Таймаут запроса от `ctx` вызывающего', minutes: 15,
    doneWhen: 'тесты зелёные: медленная база — ровно `QueryTimeout`, отмена вызывающим через 500 мс — ровно 500 мс и `context.Canceled`; сказано, почему таймаут выводится из `ctx` вызывающего, а не из `context.Background()`',
    variation: 'та же функция с `db.QueryRow` без `ctx`: `synctest` сообщает, что все горутины пузыря заблокированы, — в обычном тесте это был бы зависший тест до `-timeout`',
    links: ['p-querytimeout', 'c22', 'c72', 'q9'],
    refs: [{ t: 'Go: Canceling in-progress database operations', u: 'https://go.dev/doc/database/cancel-operations' }]
  },
  {
    id: 'd3-2', label: 'Д3.2', title: 'Итог после ухода клиента: `WithoutCancel` и свой таймаут', minutes: 15,
    doneWhen: 'тесты зелёные: при отменённом `ctx` статус записан и у записи есть дедлайн, зависшая база — `DeadlineExceeded` ровно через `SettleTimeout`; объяснено, что `context.WithoutCancel` оставляет значения и убирает отмену, а `context.Background()` теряет и значения',
    variation: 'запись из горутины после ответа: чем `go FinishPayment(...)` хуже синхронной записи с `WithoutCancel` — кто дождётся её при остановке сервиса',
    links: ['p-detached', 'c22', 'c68', 'q10'],
    refs: [{ t: 'context: WithoutCancel', u: 'https://pkg.go.dev/context@go1.27.3#WithoutCancel' }]
  }
];

// Speech fixes for gen-audio (SPEECH_FIXES): [text after toSpeech, what the recording says]. The page keeps the
// original words; the recording reads the package names and the driver as words or letters.
export const SPEECH = {
  'practice:p-querytimeout:talk': [
    ['inside a synctest bubble', 'inside a sync test bubble'],
    ['and synctest reports that', 'and sync test reports that']
  ],
  'practice:p-getaccount:talk': [
    ['In pgx the same pattern works: pgx Err No Rows wraps', 'In P-G-X the same pattern works: the P-G-X Err No Rows wraps']
  ]
};
