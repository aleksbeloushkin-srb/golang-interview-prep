// Практикум: задачи с заготовкой, тестами и эталоном. Сгенерировано из docs/verification/fixtures/practice
// (там же эталоны и тесты проверены: go vet, go test -race). scripts/check-content.mjs сверяет код с этими файлами.
const PRACTICE = [
  {
    "id": "p-money",
    "code": "W1-1",
    "week": 1,
    "title": "Money: сумма в минорных единицах",
    "titleEN": "Money in minor units",
    "goalRU": "Хранить деньги целым числом минорных единиц с кодом валюты и печатать их через String() с нужным числом знаков после точки.",
    "contractRU": [
      "Money{Minor: 1250, Currency: \"EUR\"} печатается как «12.50 EUR», 5 — как «0.05 EUR», 0 — как «0.00 USD».",
      "Отрицательная сумма: знак перед числом, «-12.50 EUR» и «-0.05 EUR».",
      "Число знаков зависит от валюты: JPY — без дробной части («1250 JPY»), BHD — три знака («1.250 BHD»), остальные — два.",
      "Money реализует fmt.Stringer, поэтому fmt.Println и %v печатают ту же строку.",
      "Никакого float64 ни в хранении, ни в форматировании.",
      "Minor может быть любым int64, кроме math.MinInt64; сумма печатается точно, до последней минорной единицы: 9007199254740993 EUR — «90071992547409.93 EUR»."
    ],
    "contractEN": [
      "Money{Minor: 1250, Currency: \"EUR\"} prints as \"12.50 EUR\", 5 as \"0.05 EUR\", 0 as \"0.00 USD\".",
      "A negative amount gets the sign in front: \"-12.50 EUR\" and \"-0.05 EUR\".",
      "The number of decimals depends on the currency: JPY has none (\"1250 JPY\"), BHD has three (\"1.250 BHD\"), the rest have two.",
      "Money implements fmt.Stringer, so fmt.Println and %v print the same string.",
      "No float64, neither for storage nor for formatting.",
      "Minor can be any int64 except math.MinInt64; the amount is printed exactly, to the last minor unit: 9007199254740993 EUR prints as \"90071992547409.93 EUR\"."
    ],
    "planTasks": [
      "w1-tue-3",
      "w1-sat-8",
      "w3-thu-6",
      "w3-thu-7",
      "w3-sat-10",
      "w1-thu-5",
      "w3-sat-15"
    ],
    "links": [
      "c40"
    ],
    "hints": [
      "Целая часть — Minor / 100, дробная — Minor % 100. Как напечатать 5 как «05»? Посмотри на %02d в fmt.",
      "Для -5 деление даёт 0 и -5, и получится «0.-5». Отдели знак: работай с модулем числа, а «-» добавь в начало.",
      "Число знаков храни в таблице map[string]int по валюте; для неизвестной валюты — 2. Ширину поля можно передать аргументом: %0*d."
    ],
    "talkEN": "I store money as an int64 number of minor units plus a currency code, so 12.50 euros is 1250. Integers keep sums exact, while float64 cannot represent most decimal fractions. String formats the absolute value as whole units and zero-padded minor units, then puts the sign in front, so minus five cents prints as -0.05 EUR. The number of decimals belongs to the currency: yen has none and the Bahraini dinar has three, so I look it up instead of hard-coding 100.",
    "pitfalls": [
      "float64 для денег → для переменных a, b := 0.1, 0.2 сумма a+b != 0.3 (у констант 0.1+0.2 == 0.3: компилятор считает точно), ошибки копятся в суммах.",
      "%d без нулей слева → «0.5 EUR» вместо «0.05 EUR».",
      "Знак через % → «0.-5 EUR» и «-12.-50 EUR».",
      "Делитель 100 зашит в код → JPY и BHD печатаются неверно."
    ],
    "followUps": [
      "Добавь Add(other Money) (Money, error): разные валюты — ошибка, а не молчаливое сложение.",
      "Раздели 100.00 EUR на три части без потери цента: 33.34, 33.33, 33.33.",
      "Что будет с Minor = math.MinInt64 и почему его нельзя просто умножить на -1?"
    ],
    "fixture": "docs/verification/fixtures/practice/money",
    "files": {
      "starter": {
        "name": "money.go",
        "code": "// Package money: practice task W1-1. Replace the TODO with your solution.\npackage money\n\n// Money is an amount in minor units (cents) plus an ISO currency code.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// String formats the amount with the currency's number of decimals:\n// 1250 EUR → \"12.50 EUR\", -5 EUR → \"-0.05 EUR\", 1250 JPY → \"1250 JPY\", 1250 BHD → \"1.250 BHD\".\n// Currencies other than JPY (0 decimals) and BHD (3 decimals) use 2 decimals.\nfunc (m Money) String() string {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "money_test.go",
        "code": "package money\n\nimport (\n\t\"math\"\n\t\"testing\"\n)\n\nfunc TestString(t *testing.T) {\n\ttests := []struct {\n\t\tname string\n\t\tin   Money\n\t\twant string\n\t}{\n\t\t{\"whole and cents\", Money{1250, \"EUR\"}, \"12.50 EUR\"},\n\t\t{\"only cents\", Money{5, \"EUR\"}, \"0.05 EUR\"},\n\t\t{\"zero\", Money{0, \"USD\"}, \"0.00 USD\"},\n\t\t{\"negative\", Money{-1250, \"EUR\"}, \"-12.50 EUR\"},\n\t\t{\"negative below one\", Money{-5, \"EUR\"}, \"-0.05 EUR\"},\n\t\t{\"no minor units\", Money{1250, \"JPY\"}, \"1250 JPY\"},\n\t\t{\"three decimals\", Money{1250, \"BHD\"}, \"1.250 BHD\"},\n\t\t// 2^53+1 is the smallest positive integer float64 cannot hold: formatting through float64 loses the last cent.\n\t\t{\"beyond float64 precision\", Money{9007199254740993, \"EUR\"}, \"90071992547409.93 EUR\"},\n\t\t{\"beyond float64 precision, no minor units\", Money{9007199254740993, \"JPY\"}, \"9007199254740993 JPY\"},\n\t\t{\"largest int64\", Money{math.MaxInt64, \"EUR\"}, \"92233720368547758.07 EUR\"},\n\t\t{\"most negative supported\", Money{-math.MaxInt64, \"BHD\"}, \"-9223372036854775.807 BHD\"},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tif got := tt.in.String(); got != tt.want {\n\t\t\t\tt.Errorf(\"Money{%d, %q}.String() = %q, want %q\", tt.in.Minor, tt.in.Currency, got, tt.want)\n\t\t\t}\n\t\t})\n\t}\n}\n\n// Money implements fmt.Stringer, so %v and Println use String.\nfunc TestStringer(t *testing.T) {\n\tvar _ interface{ String() string } = Money{}\n}"
      },
      "solution": {
        "name": "money.go",
        "code": "// Package money is the reference solution for practice task W1-1.\npackage money\n\nimport \"fmt\"\n\n// Money is an amount in minor units (cents) plus an ISO currency code.\n// Integers keep sums exact; float64 cannot represent 0.10 exactly.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// digits is the number of minor-unit digits per currency; unknown codes use 2.\nvar digits = map[string]int{\"JPY\": 0, \"BHD\": 3}\n\nfunc pow10(n int) int64 {\n\tp := int64(1)\n\tfor range n {\n\t\tp *= 10\n\t}\n\treturn p\n}\n\n// String formats the amount with the currency's number of decimals: 1250 EUR → \"12.50 EUR\".\nfunc (m Money) String() string {\n\td, ok := digits[m.Currency]\n\tif !ok {\n\t\td = 2\n\t}\n\tsign := \"\"\n\tv := m.Minor\n\tif v < 0 {\n\t\tsign = \"-\"\n\t\tv = -v // math.MinInt64 cannot be negated; the contract excludes it\n\t}\n\tif d == 0 {\n\t\treturn fmt.Sprintf(\"%s%d %s\", sign, v, m.Currency)\n\t}\n\tunit := pow10(d)\n\treturn fmt.Sprintf(\"%s%d.%0*d %s\", sign, v/unit, d, v%unit, m.Currency)\n}"
      }
    }
  },
  {
    "id": "p-account",
    "code": "W1-2",
    "week": 1,
    "title": "Account: pointer receiver и sentinel-ошибка",
    "titleEN": "Account with a sentinel error",
    "goalRU": "Счёт с Deposit, Withdraw и Transfer: методы меняют состояние, а нехватка средств — sentinel-ошибка, которую errors.Is находит через две обёртки.",
    "contractRU": [
      "Тип Account с экспортированным полем ID string: тесты создают счёт как &Account{ID: \"A\"}. Баланс в минорных единицах (int64) — в неэкспортированном поле с любым именем, читается методом Balance() int64. Методы Deposit(amount int64) error и Withdraw(amount int64) error, функция Transfer(from, to *Account, amount int64) error, переменная ErrInsufficientFunds.",
      "Deposit и Withdraw с суммой 0 или меньше возвращают ошибку и не меняют баланс.",
      "Withdraw больше баланса возвращает ошибку, обёрнутую через %w вокруг ErrInsufficientFunds; текст начинается с «withdraw <сумма> from <ID счёта>», например «withdraw 500 from A (balance 100): insufficient funds»; баланс не меняется.",
      "Ошибка не равна самой ErrInsufficientFunds: у неё есть контекст, но errors.Is её находит.",
      "Успешный Transfer переводит сумму с первого счёта на второй и возвращает nil: перевод 300 со счёта A=1000 на B=200 даёт A=700, B=500.",
      "Transfer добавляет второй уровень контекста «transfer A→B: …»; при ошибке (сумма 0 или меньше, нехватка средств) балансы обоих счетов прежние.",
      "Методы меняют счёт, поэтому ресивер — указатель."
    ],
    "contractEN": [
      "Type Account has an exported field ID string: the tests create an account as &Account{ID: \"A\"}. The balance in minor units (int64) lives in an unexported field with any name and is read with Balance() int64. Methods Deposit(amount int64) error and Withdraw(amount int64) error, function Transfer(from, to *Account, amount int64) error, variable ErrInsufficientFunds.",
      "Deposit and Withdraw with an amount of 0 or less return an error and leave the balance unchanged.",
      "Withdrawing more than the balance returns an error that wraps ErrInsufficientFunds with %w; the message starts with \"withdraw <amount> from <account ID>\", for example \"withdraw 500 from A (balance 100): insufficient funds\"; the balance does not change.",
      "The error is not ErrInsufficientFunds itself: it carries context, yet errors.Is finds it.",
      "A successful Transfer moves the amount from the first account to the second and returns nil: moving 300 from A=1000 to B=200 leaves A=700, B=500.",
      "Transfer adds a second level of context, \"transfer A→B: …\"; on failure (an amount of 0 or less, insufficient funds) both balances stay as they were.",
      "The methods change the account, so the receiver is a pointer."
    ],
    "planTasks": [
      "w1-wed-3",
      "w2-wed-2",
      "w4-thu-3",
      "w3-thu-7",
      "w3-sat-9"
    ],
    "links": [
      "c39",
      "q29",
      "c34"
    ],
    "hints": [
      "Сначала проверь сумму, потом баланс, и только затем меняй состояние: при любой ошибке баланс должен остаться прежним.",
      "fmt.Errorf(\"withdraw %d from %s (balance %d): %w\", …, ErrInsufficientFunds) — контекст плюс причина в цепочке.",
      "Transfer оборачивает ошибку Withdraw ещё раз через %w. После успешного Withdraw здесь Deposit не падает — сумма уже проверена; если добавишь новый отказ Deposit (лимит, закрытый счёт), верни деньги на первый счёт."
    ],
    "talkEN": "Deposit and Withdraw change the account, so they have pointer receivers; with value receivers they would change a copy. Insufficient funds is a sentinel error, because callers only need to branch on that condition. I wrap it with %w and add the amount and the account, so the message is useful and errors.Is still finds the cause. Transfer wraps once more, and a test checks that errors.Is works through both levels and that a failed operation leaves the balances unchanged.",
    "pitfalls": [
      "Ресивер-значение → Deposit меняет копию, баланс вызывающего не растёт.",
      "%v вместо %w → errors.Is перестаёт находить ErrInsufficientFunds.",
      "Сравнение err == ErrInsufficientFunds → ломается после первой обёртки.",
      "Баланс меняется до проверки → после ошибки состояние уже испорчено."
    ],
    "followUps": [
      "Сделай счёт безопасным для нескольких горутин: где нужен sync.Mutex и почему Transfer между двумя счетами может дать deadlock?",
      "Добавь ErrAccountClosed и проверь, что errors.Is различает обе причины.",
      "Верни из Withdraw ошибку-тип с полями Need и Have — что изменится у вызывающего?"
    ],
    "fixture": "docs/verification/fixtures/practice/account",
    "files": {
      "starter": {
        "name": "account.go",
        "code": "// Package account: practice task W1-2. Replace each TODO with your solution.\npackage account\n\nimport \"errors\"\n\n// ErrInsufficientFunds is a sentinel: callers check the condition with errors.Is.\nvar ErrInsufficientFunds = errors.New(\"insufficient funds\")\n\n// Account balance is in minor units.\ntype Account struct {\n\tID      string\n\tbalance int64\n}\n\n// The methods change the account, so they use a pointer receiver; be ready to explain what a value receiver would break.\n\nfunc (a *Account) Balance() int64 { return a.balance }\n\n// Deposit adds amount; it must be positive.\nfunc (a *Account) Deposit(amount int64) error {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Withdraw takes amount if the balance allows it; otherwise it returns an error\n// that wraps ErrInsufficientFunds and says which amount and account.\nfunc (a *Account) Withdraw(amount int64) error {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Transfer moves amount between accounts. Its error starts with\n// \"transfer A→B: \" and still matches ErrInsufficientFunds with errors.Is.\nfunc Transfer(from, to *Account, amount int64) error {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "account_test.go",
        "code": "package account\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"strings\"\n\t\"testing\"\n)\n\nfunc TestDepositWithdraw(t *testing.T) {\n\ta := &Account{ID: \"A\"}\n\tif err := a.Deposit(1000); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tif err := a.Withdraw(300); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tif got := a.Balance(); got != 700 {\n\t\tt.Fatalf(\"Balance() = %d, want 700\", got)\n\t}\n}\n\nfunc TestInvalidAmounts(t *testing.T) {\n\ta := &Account{ID: \"A\"}\n\tfor _, amount := range []int64{0, -5} {\n\t\tif err := a.Deposit(amount); err == nil {\n\t\t\tt.Errorf(\"Deposit(%d) succeeded, want an error\", amount)\n\t\t}\n\t\tif err := a.Withdraw(amount); err == nil {\n\t\t\tt.Errorf(\"Withdraw(%d) succeeded, want an error\", amount)\n\t\t}\n\t}\n}\n\nfunc TestInsufficientFundsIsWrapped(t *testing.T) {\n\ta := &Account{ID: \"A\"}\n\ta.Deposit(100)\n\terr := a.Withdraw(500)\n\tif !errors.Is(err, ErrInsufficientFunds) {\n\t\tt.Fatalf(\"errors.Is(%v, ErrInsufficientFunds) = false\", err)\n\t}\n\tif err == ErrInsufficientFunds {\n\t\tt.Fatal(\"the error has no context; wrap it with %w and add the amount and account\")\n\t}\n\tif !strings.Contains(err.Error(), \"500\") {\n\t\tt.Fatalf(\"error %q does not mention the amount\", err)\n\t}\n\tif a.Balance() != 100 {\n\t\tt.Fatalf(\"a failed withdrawal changed the balance to %d\", a.Balance())\n\t}\n}\n\nfunc TestTwoLevelsOfWrapping(t *testing.T) {\n\tfrom, to := &Account{ID: \"A\"}, &Account{ID: \"B\"}\n\tfrom.Deposit(100)\n\terr := Transfer(from, to, 500)\n\tif !errors.Is(err, ErrInsufficientFunds) {\n\t\tt.Fatalf(\"errors.Is through two levels = false for %v\", err)\n\t}\n\tif !strings.HasPrefix(err.Error(), \"transfer A→B: withdraw 500 from A\") {\n\t\tt.Fatalf(\"unexpected message %q\", err)\n\t}\n\tif from.Balance() != 100 || to.Balance() != 0 {\n\t\tt.Fatalf(\"balances changed: %d and %d\", from.Balance(), to.Balance())\n\t}\n}\n\nfunc TestTransferMovesMoney(t *testing.T) {\n\tfrom, to := &Account{ID: \"A\"}, &Account{ID: \"B\"}\n\tfrom.Deposit(1000)\n\tto.Deposit(200)\n\tif err := Transfer(from, to, 300); err != nil {\n\t\tt.Fatalf(\"Transfer(A→B, 300) = %v, want nil\", err)\n\t}\n\tif total := from.Balance() + to.Balance(); total != 1200 {\n\t\tt.Errorf(\"after the transfer A+B = %d, want 1200: a transfer must not create or lose money\", total)\n\t}\n\tif from.Balance() != 700 || to.Balance() != 500 {\n\t\tt.Errorf(\"after the transfer A=%d, B=%d, want A=700, B=500\", from.Balance(), to.Balance())\n\t}\n}\n\nfunc TestTransferInvalidAmount(t *testing.T) {\n\tfor _, amount := range []int64{0, -300} {\n\t\tt.Run(fmt.Sprintf(\"amount %d\", amount), func(t *testing.T) {\n\t\t\tfrom, to := &Account{ID: \"A\"}, &Account{ID: \"B\"}\n\t\t\tfrom.Deposit(1000)\n\t\t\tto.Deposit(200)\n\t\t\terr := Transfer(from, to, amount)\n\t\t\tif err == nil {\n\t\t\t\tt.Errorf(\"Transfer(A→B, %d) = nil, want an error\", amount)\n\t\t\t} else if !strings.HasPrefix(err.Error(), \"transfer A→B: \") {\n\t\t\t\tt.Errorf(\"Transfer(A→B, %d) error %q, want it to start with \\\"transfer A→B: \\\"\", amount, err)\n\t\t\t}\n\t\t\tif from.Balance() != 1000 || to.Balance() != 200 {\n\t\t\t\tt.Errorf(\"after Transfer(A→B, %d) A=%d, B=%d, want them unchanged: A=1000, B=200\", amount, from.Balance(), to.Balance())\n\t\t\t}\n\t\t})\n\t}\n}"
      },
      "solution": {
        "name": "account.go",
        "code": "// Package account is the reference solution for practice task W1-2.\npackage account\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n)\n\n// ErrInsufficientFunds is a sentinel: callers check the condition with errors.Is.\nvar ErrInsufficientFunds = errors.New(\"insufficient funds\")\n\n// Account balance is in minor units. Methods change the account, so they use a pointer receiver.\ntype Account struct {\n\tID      string\n\tbalance int64\n}\n\nfunc (a *Account) Balance() int64 { return a.balance }\n\n// Deposit adds amount; it must be positive.\nfunc (a *Account) Deposit(amount int64) error {\n\tif amount <= 0 {\n\t\treturn fmt.Errorf(\"deposit %d to %s: amount must be positive\", amount, a.ID)\n\t}\n\ta.balance += amount\n\treturn nil\n}\n\n// Withdraw takes amount if the balance allows it. The error wraps\n// ErrInsufficientFunds with %w, so errors.Is still finds it.\nfunc (a *Account) Withdraw(amount int64) error {\n\tif amount <= 0 {\n\t\treturn fmt.Errorf(\"withdraw %d from %s: amount must be positive\", amount, a.ID)\n\t}\n\tif amount > a.balance {\n\t\treturn fmt.Errorf(\"withdraw %d from %s (balance %d): %w\", amount, a.ID, a.balance, ErrInsufficientFunds)\n\t}\n\ta.balance -= amount\n\treturn nil\n}\n\n// Transfer moves amount between accounts and adds a second level of context.\nfunc Transfer(from, to *Account, amount int64) error {\n\tif err := from.Withdraw(amount); err != nil {\n\t\treturn fmt.Errorf(\"transfer %s→%s: %w\", from.ID, to.ID, err)\n\t}\n\tif err := to.Deposit(amount); err != nil {\n\t\tfrom.balance += amount // undo; a real ledger would use a transaction\n\t\treturn fmt.Errorf(\"transfer %s→%s: %w\", from.ID, to.ID, err)\n\t}\n\treturn nil\n}"
      }
    }
  },
  {
    "id": "p-paysort",
    "code": "W1-4",
    "week": 1,
    "title": "Сортировка платежей: Cmp и sort.Interface",
    "titleEN": "Sorting payments with sort.Interface",
    "goalRU": "Сравнивать суммы так, чтобы разные валюты давали ошибку, а не ответ, и сортировать платежи через sort.Interface: сначала валюта, потом сумма, равные — в исходном порядке.",
    "contractRU": [
      "Money{Minor int64, Currency string}, как в W1-1; Payment{ID string, Amount Money}.",
      "Cmp(o) возвращает −1, 0 или +1, как strings.Compare: 1.00 EUR против 2.50 EUR — −1, −0.05 EUR против 0.00 EUR — −1.",
      "Разные валюты не сравниваются: 0 и ошибка, которая оборачивает ErrCurrencyMismatch через %w и называет обе валюты.",
      "ByAmount []Payment реализует sort.Interface — Len, Less, Swap: сначала код валюты по алфавиту, потом сумма по возрастанию.",
      "Sort(ps) сортирует ps на месте; платежи с одной валютой и суммой остаются в исходном порядке."
    ],
    "contractEN": [
      "Money{Minor int64, Currency string}, as in W1-1; Payment{ID string, Amount Money}.",
      "Cmp(o) returns −1, 0 or +1, like strings.Compare: 1.00 EUR against 2.50 EUR is −1, −0.05 EUR against 0.00 EUR is −1.",
      "Different currencies are not comparable: 0 and an error that wraps ErrCurrencyMismatch with %w and names both currencies.",
      "ByAmount []Payment implements sort.Interface — Len, Less, Swap: currency code alphabetically first, then the amount ascending.",
      "Sort(ps) sorts ps in place; payments with the same currency and amount keep their input order."
    ],
    "planTasks": [
      "w1-thu-5"
    ],
    "links": [
      "c34",
      "c39"
    ],
    "hints": [
      "Cmp: сначала сравни валюты, потом суммы; switch без выражения читается лучше цепочки if.",
      "Less не может вернуть ошибку, поэтому валюты он сравнивает как строки: \"BHD\" < \"EUR\" < \"USD\"; суммы — только при равной валюте.",
      "sort.Sort не обещает сохранить порядок равных элементов — для этого есть sort.Stable."
    ],
    "talkEN": "Cmp returns minus one, zero or one, like strings.Compare, but amounts in different currencies are not comparable, so it returns an error that wraps ErrCurrencyMismatch instead of a misleading answer. ByAmount is a named slice type that implements sort.Interface: Len, Less and Swap. Less orders by currency code and then by amount, because Less cannot return an error. Value receivers are enough: a copy of a slice shares the backing array, so Swap changes the caller's elements. I sort with sort.Stable, because equal payments must keep their input order.",
    "pitfalls": [
      "Cmp сравнивает суммы в разных валютах → 1.00 EUR «меньше» 101 JPY (100 < 101 минорных единиц), хотя евро дороже в разы, — ответ ничего не значит.",
      "Less с <= вместо < → нарушен контракт sort.Interface: равные элементы «меньше» друг друга.",
      "sort.Sort вместо sort.Stable → на 60 платежах равные суммы меняются местами.",
      "Less только по сумме → валюты перемешаны."
    ],
    "followUps": [
      "После недели 4: то же через slices.SortStableFunc и cmp.Compare — что короче и что проверяет компилятор?",
      "Как упорядочить платежи в разных валютах по сумме: нужен курс — где ему место?",
      "Почему у ByAmount методы на значении, а у Account из W1-2 — на указателе?"
    ],
    "fixture": "docs/verification/fixtures/practice/paysort",
    "files": {
      "starter": {
        "name": "paysort.go",
        "code": "// Package paysort: practice task W1-4. Replace each TODO with your solution.\npackage paysort\n\nimport \"errors\"\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// ErrCurrencyMismatch is wrapped by Cmp when the currencies differ.\nvar ErrCurrencyMismatch = errors.New(\"currency mismatch\")\n\n// Cmp returns -1, 0 or +1 as m is less than, equal to or greater than o. Amounts in\n// different currencies are not comparable: 0 and an error that wraps ErrCurrencyMismatch.\nfunc (m Money) Cmp(o Money) (int, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Payment is one payment of a batch.\ntype Payment struct {\n\tID     string\n\tAmount Money\n}\n\n// ByAmount orders payments by currency code, then by amount, smallest first.\n// TODO: implement sort.Interface — Len, Less and Swap. Why can Swap have a value receiver\n// and still change the caller's slice?\ntype ByAmount []Payment\n\n// Sort orders ps in place with ByAmount; equal payments keep their input order.\nfunc Sort(ps []Payment) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "paysort_test.go",
        "code": "package paysort\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"sort\"\n\t\"strings\"\n\t\"testing\"\n)\n\n// ByAmount must implement sort.Interface.\nvar _ sort.Interface = ByAmount(nil)\n\nfunc TestCmp(t *testing.T) {\n\ttests := []struct {\n\t\tname string\n\t\ta, b Money\n\t\twant int\n\t}{\n\t\t{\"less\", Money{100, \"EUR\"}, Money{250, \"EUR\"}, -1},\n\t\t{\"greater\", Money{250, \"EUR\"}, Money{100, \"EUR\"}, 1},\n\t\t{\"equal\", Money{100, \"EUR\"}, Money{100, \"EUR\"}, 0},\n\t\t{\"negative below zero\", Money{-5, \"EUR\"}, Money{0, \"EUR\"}, -1},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tgot, err := tt.a.Cmp(tt.b)\n\t\t\tif err != nil {\n\t\t\t\tt.Fatalf(\"%+v.Cmp(%+v) error: %v\", tt.a, tt.b, err)\n\t\t\t}\n\t\t\tif got != tt.want {\n\t\t\t\tt.Errorf(\"%+v.Cmp(%+v) = %d, want %d\", tt.a, tt.b, got, tt.want)\n\t\t\t}\n\t\t})\n\t}\n}\n\nfunc TestCmpCurrencyMismatch(t *testing.T) {\n\tgot, err := Money{100, \"EUR\"}.Cmp(Money{100, \"USD\"})\n\tif !errors.Is(err, ErrCurrencyMismatch) {\n\t\tt.Fatalf(\"Cmp of EUR and USD error = %v, want one that wraps ErrCurrencyMismatch\", err)\n\t}\n\tif err == ErrCurrencyMismatch {\n\t\tt.Fatal(\"the error has no context: wrap ErrCurrencyMismatch with %w and name both currencies\")\n\t}\n\tif !strings.Contains(err.Error(), \"EUR\") || !strings.Contains(err.Error(), \"USD\") {\n\t\tt.Errorf(\"error %q does not name both currencies\", err)\n\t}\n\tif got != 0 {\n\t\tt.Errorf(\"Cmp of EUR and USD = %d, want 0 together with the error\", got)\n\t}\n}\n\nfunc ids(ps []Payment) string {\n\tout := make([]string, len(ps))\n\tfor i, p := range ps {\n\t\tout[i] = p.ID\n\t}\n\treturn strings.Join(out, \" \")\n}\n\nfunc TestSortByCurrencyThenAmount(t *testing.T) {\n\tps := []Payment{\n\t\t{\"a\", Money{500, \"USD\"}},\n\t\t{\"b\", Money{100, \"EUR\"}},\n\t\t{\"c\", Money{-50, \"EUR\"}},\n\t\t{\"d\", Money{100, \"USD\"}},\n\t\t{\"e\", Money{1, \"BHD\"}},\n\t}\n\tSort(ps)\n\tif got, want := ids(ps), \"e c b d a\"; got != want {\n\t\tt.Errorf(\"after Sort the order is %q, want %q: currency code first, then the amount\", got, want)\n\t}\n}\n\nfunc TestSortIsStable(t *testing.T) {\n\t// 60 payments, three amounts: within an amount the IDs must stay in input order.\n\tvar ps []Payment\n\tfor i := range 60 {\n\t\tps = append(ps, Payment{ID: fmt.Sprintf(\"p%02d\", i), Amount: Money{int64(i % 3), \"EUR\"}})\n\t}\n\tSort(ps)\n\tfor i := 1; i < len(ps); i++ {\n\t\ta, b := ps[i-1], ps[i]\n\t\tif a.Amount.Minor > b.Amount.Minor {\n\t\t\tt.Fatalf(\"not sorted at %d: %+v before %+v\", i, a, b)\n\t\t}\n\t\tif a.Amount.Minor == b.Amount.Minor && a.ID > b.ID {\n\t\t\tt.Fatalf(\"equal amounts changed their order: %s before %s — sort.Sort is not stable, see sort.Stable\", a.ID, b.ID)\n\t\t}\n\t}\n}\n\nfunc TestEmptyAndSingle(t *testing.T) {\n\tSort(nil)\n\tone := []Payment{{\"x\", Money{1, \"EUR\"}}}\n\tSort(one)\n\tif ids(one) != \"x\" {\n\t\tt.Errorf(\"Sort of one payment gave %q\", ids(one))\n\t}\n}"
      },
      "solution": {
        "name": "paysort.go",
        "code": "// Package paysort is the reference solution for practice task W1-4.\npackage paysort\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"sort\"\n)\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// ErrCurrencyMismatch is wrapped by Cmp when the currencies differ.\nvar ErrCurrencyMismatch = errors.New(\"currency mismatch\")\n\n// Cmp returns -1, 0 or +1 as m is less than, equal to or greater than o. Amounts in\n// different currencies are not comparable: 0 and an error that wraps ErrCurrencyMismatch.\nfunc (m Money) Cmp(o Money) (int, error) {\n\tif m.Currency != o.Currency {\n\t\treturn 0, fmt.Errorf(\"compare %s with %s: %w\", m.Currency, o.Currency, ErrCurrencyMismatch)\n\t}\n\tswitch {\n\tcase m.Minor < o.Minor:\n\t\treturn -1, nil\n\tcase m.Minor > o.Minor:\n\t\treturn 1, nil\n\t}\n\treturn 0, nil\n}\n\n// Payment is one payment of a batch.\ntype Payment struct {\n\tID     string\n\tAmount Money\n}\n\n// ByAmount orders payments by currency code, then by amount, smallest first; it implements sort.Interface.\n// Value receivers are enough: a copy of a slice shares the backing array, so Swap changes the caller's elements.\ntype ByAmount []Payment\n\nfunc (p ByAmount) Len() int { return len(p) }\n\nfunc (p ByAmount) Less(i, j int) bool {\n\ta, b := p[i].Amount, p[j].Amount\n\tif a.Currency != b.Currency {\n\t\treturn a.Currency < b.Currency\n\t}\n\treturn a.Minor < b.Minor\n}\n\nfunc (p ByAmount) Swap(i, j int) { p[i], p[j] = p[j], p[i] }\n\n// Sort orders ps in place with ByAmount; equal payments keep their input order.\nfunc Sort(ps []Payment) {\n\tsort.Stable(ByAmount(ps))\n}"
      }
    }
  },
  {
    "id": "p-moneyjson",
    "code": "W1-5",
    "week": 1,
    "goMin": "1.27",
    "title": "Money в JSON: MarshalJSON и UnmarshalJSON",
    "titleEN": "Money as JSON",
    "goalRU": "Научить Money писать и читать JSON вида {\"minor\":1250,\"currency\":\"EUR\"} через интерфейсы json.Marshaler и json.Unmarshaler, выбрать ресивер каждого метода по правилу W1-3 и добиться одинакового поведения в обоих JSON-API Go 1.27 — encoding/json и encoding/json/v2.",
    "contractRU": [
      "MarshalJSON пишет {\"minor\":1250,\"currency\":\"EUR\"} — и для Money, и для *Money, и для поля структуры, переданной по значению.",
      "UnmarshalJSON читает ту же форму, порядок полей любой; для []Money работает поэлементно.",
      "Пропавшее поле minor — ошибка, а явный 0 — нормальная сумма; minor строкой или дробью — ошибка.",
      "currency — ровно три заглавные латинские буквы, иначе ошибка.",
      "Любая ошибка, которую возвращает UnmarshalJSON, оборачивает ErrBadMoney через %w, и после неё значение не меняется; null — тоже ошибка. Синтаксически битый JSON json.Unmarshal отклоняет раньше, до вызова метода, — *json.SyntaxError.",
      "Нужен Go 1.27: тесты гоняют каждый случай и через encoding/json, и через encoding/json/v2 — Money должна вести себя одинаково. Методы пишешь на encoding/json, v2 находит и вызывает их сам. JSON подробно — в неделе 7; здесь хватит json.Marshal, json.Unmarshal и тегов полей json:\"minor\".",
      "Важно — чем v2 отличается от encoding/json: повтор имени в объекте — v1 берёт последнее значение, v2 отказывает ещё до вызова метода; неверный UTF-8 — v1 заменяет на U+FFFD, v2 отказывает; nil-срез — v1 пишет null, v2 — []; имена полей v2 по умолчанию сравнивает с учётом регистра; ошибку метода v2 оборачивает в *json.SemanticError; MarshalJSON на указателе v2 вызывает всегда, а encoding/json — только у адресуемого значения. Первые два и nil-срез показывает отдельный тест TestV2IsStricter."
    ],
    "contractEN": [
      "MarshalJSON writes {\"minor\":1250,\"currency\":\"EUR\"} — for Money, for *Money and for a field of a struct passed by value.",
      "UnmarshalJSON reads the same shape in any field order; for []Money it works element by element.",
      "A missing minor field is an error, while an explicit 0 is a valid amount; minor as a string or a fraction is an error.",
      "currency is exactly three capital Latin letters, otherwise an error.",
      "Every error UnmarshalJSON returns wraps ErrBadMoney with %w, and after it the value is unchanged; null is an error too. Syntactically broken JSON is rejected by json.Unmarshal earlier, before the method is called — *json.SyntaxError.",
      "Go 1.27 is required: the tests run every case through both encoding/json and encoding/json/v2, and Money must behave the same. You write the methods with encoding/json; v2 finds and calls them itself. JSON in depth comes in week 7; json.Marshal, json.Unmarshal and field tags like json:\"minor\" are enough here.",
      "Important — how v2 differs from encoding/json: a repeated name in an object — v1 takes the last value, v2 rejects it before the method is called; invalid UTF-8 — v1 replaces it with U+FFFD, v2 rejects it; a nil slice — v1 writes null, v2 writes []; v2 matches field names case-sensitively by default; v2 wraps the method's error in *json.SemanticError; v2 always calls a pointer-receiver MarshalJSON, while encoding/json calls it only for an addressable value. A separate test, TestV2IsStricter, shows the first two and the nil slice."
    ],
    "planTasks": [
      "w1-sat-12"
    ],
    "links": [
      "c34",
      "q28",
      "c33"
    ],
    "hints": [
      "Вспомогательная структура с тегами json:\"minor\" и json:\"currency\" — пусть её кодирует и разбирает сам encoding/json.",
      "Как отличить «поля нет» от «поле равно 0»? Поле-указатель *int64: если minor не пришло, указатель остаётся nil.",
      "Ресивер: json.Marshal(Money{…}) получает значение, которое нельзя адресовать, — метод на указателе encoding/json не вызовет (новый encoding/json/v2 вызывает его всегда, но мы пишем на encoding/json). UnmarshalJSON должен изменить значение вызывающего — ему нужен указатель.",
      "Разбирай во вспомогательную переменную и присваивай *m только после всех проверок.",
      "Ошибку сравнивай через errors.Is, а не ==: encoding/json/v2 оборачивает ошибку метода в *json.SemanticError."
    ],
    "talkEN": "MarshalJSON gets a value receiver: then it is in the method set of both Money and *Money, so json.Marshal uses it even for a Money passed by value or kept in a field of a struct passed by value, which is not addressable. UnmarshalJSON gets a pointer receiver, because it must change the caller's value; with a value receiver it would fill a copy. I decode into a helper struct whose minor field is a pointer, so a missing field stays nil and differs from an explicit zero. I check the currency and assign to the receiver only after every check, so a failed decode leaves the value unchanged, and the error wraps ErrBadMoney. The tests run through both encoding/json and encoding/json/v2. The new API is stricter about the JSON text: it rejects repeated names and invalid UTF-8 before my method runs, and it wraps my error, so callers check it with errors.Is. It also calls a pointer-receiver MarshalJSON even for values that are not addressable, so a receiver mistake only shows up in encoding/json, and I choose the receivers for that one.",
    "pitfalls": [
      "MarshalJSON на указателе → json.Marshal(Money{…}) и поле структуры, переданной по значению, печатаются как {\"Minor\":1250,\"Currency\":\"EUR\"} — метод не вызван.",
      "UnmarshalJSON на значении → заполняется копия, у вызывающего — прежняя Money, и ошибки нет.",
      "Minor int64 вместо *int64 → пропавшее поле молча превращается в 0.",
      "Запись в поля *m по ходу разбора (например, w.Minor = &m.Minor) → после ошибки значение уже наполовину изменено.",
      "json.Unmarshal(b, m) внутри UnmarshalJSON → метод вызывает сам себя: бесконечная рекурсия и stack overflow; поэтому — вспомогательный тип без методов.",
      "Сравнение err == ErrBadMoney → в encoding/json/v2 ошибка обёрнута в *json.SemanticError, и сравнение ложно.",
      "Проверка только в encoding/json/v2 → MarshalJSON на указателе там работает, и ошибка ресивера проявится у клиентов на encoding/json."
    ],
    "followUps": [
      "Сервис переходит с encoding/json на v2: что изменится для клиентов — nil-срезы, регистр имён, повторы, неверный UTF-8 — и как выкатить это без сюрпризов?",
      "Многие платёжные API пишут сумму строкой «12.50» — что для этого понадобится из недели 3 (ParseMoney)?",
      "Проверять валюту по справочнику ISO 4217 или по форме — что выбрать и где хранить справочник?",
      "Какие ещё интерфейсы стандартной библиотеки Money стоит реализовать: fmt.Stringer уже есть, а encoding.TextMarshaler?"
    ],
    "fixture": "docs/verification/fixtures/practice/moneyjson",
    "files": {
      "starter": {
        "name": "moneyjson.go",
        "code": "// Package moneyjson: practice task W1-5. Add the two methods described below.\npackage moneyjson\n\nimport \"errors\"\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// ErrBadMoney is wrapped by UnmarshalJSON when the JSON is not a valid amount.\nvar ErrBadMoney = errors.New(\"bad money\")\n\n// TODO: implement json.Marshaler and json.Unmarshaler for Money.\n//\n// MarshalJSON writes {\"minor\":1250,\"currency\":\"EUR\"}.\n// UnmarshalJSON reads the same shape. It rejects a missing \"minor\" (an explicit 0 is fine), a non-integer\n// \"minor\", a \"currency\" that is not three capital letters and null, with an error that wraps ErrBadMoney;\n// on any error the value stays unchanged.\n//\n// Pick the receiver of each method (value or pointer) and be ready to explain the choice — see W1-3.\n//\n// The tests run every case through both encoding/json and encoding/json/v2 (Go 1.27): Money must behave the\n// same in both. Write the methods with encoding/json; v2 finds and calls them too."
      },
      "tests": {
        "name": "moneyjson_test.go",
        "code": "package moneyjson\n\nimport (\n\t\"encoding/json\"\n\tjsonv2 \"encoding/json/v2\"\n\t\"errors\"\n\t\"testing\"\n)\n\n// Go 1.27 has two JSON APIs: the classic encoding/json and encoding/json/v2.\n// Money must behave the same in both; TestV2IsStricter shows where v2 differs on purpose.\nvar apis = []struct {\n\tname      string\n\tmarshal   func(any) ([]byte, error)\n\tunmarshal func([]byte, any) error\n}{\n\t{\"encoding/json\", json.Marshal, json.Unmarshal},\n\t{\"encoding/json/v2\", func(v any) ([]byte, error) { return jsonv2.Marshal(v) }, func(b []byte, v any) error { return jsonv2.Unmarshal(b, v) }},\n}\n\nfunc TestMarshal(t *testing.T) {\n\ttests := []struct {\n\t\tname string\n\t\tin   any\n\t\twant string\n\t}{\n\t\t{\"value\", Money{1250, \"EUR\"}, `{\"minor\":1250,\"currency\":\"EUR\"}`},\n\t\t{\"pointer\", &Money{-5, \"USD\"}, `{\"minor\":-5,\"currency\":\"USD\"}`},\n\t\t{\"zero amount\", Money{0, \"JPY\"}, `{\"minor\":0,\"currency\":\"JPY\"}`},\n\t\t// A struct passed by value: its field is not addressable, so encoding/json calls only a value-receiver MarshalJSON.\n\t\t{\"field of a struct passed by value\", struct{ Price Money }{Money{1250, \"EUR\"}}, `{\"Price\":{\"minor\":1250,\"currency\":\"EUR\"}}`},\n\t}\n\tfor _, api := range apis {\n\t\tfor _, tt := range tests {\n\t\t\tt.Run(api.name+\"/\"+tt.name, func(t *testing.T) {\n\t\t\t\tgot, err := api.marshal(tt.in)\n\t\t\t\tif err != nil {\n\t\t\t\t\tt.Fatalf(\"Marshal(%#v) error: %v\", tt.in, err)\n\t\t\t\t}\n\t\t\t\tif string(got) != tt.want {\n\t\t\t\t\tt.Errorf(\"Marshal(%#v) = %s, want %s\", tt.in, got, tt.want)\n\t\t\t\t}\n\t\t\t})\n\t\t}\n\t}\n}\n\nfunc TestUnmarshal(t *testing.T) {\n\tfor _, api := range apis {\n\t\tt.Run(api.name, func(t *testing.T) {\n\t\t\tvar got Money\n\t\t\tif err := api.unmarshal([]byte(`{\"minor\":1250,\"currency\":\"EUR\"}`), &got); err != nil {\n\t\t\t\tt.Fatalf(\"Unmarshal error: %v\", err)\n\t\t\t}\n\t\t\tif want := (Money{1250, \"EUR\"}); got != want {\n\t\t\t\tt.Fatalf(\"Unmarshal = %+v, want %+v: does UnmarshalJSON change a copy?\", got, want)\n\t\t\t}\n\t\t\tvar list []Money\n\t\t\tif err := api.unmarshal([]byte(`[{\"minor\":5,\"currency\":\"USD\"},{\"currency\":\"BHD\",\"minor\":0}]`), &list); err != nil {\n\t\t\t\tt.Fatalf(\"Unmarshal of a list: %v\", err)\n\t\t\t}\n\t\t\tif len(list) != 2 || list[0] != (Money{5, \"USD\"}) || list[1] != (Money{0, \"BHD\"}) {\n\t\t\t\tt.Fatalf(\"Unmarshal of a list = %+v\", list)\n\t\t\t}\n\t\t})\n\t}\n}\n\nfunc TestRoundTrip(t *testing.T) {\n\tfor _, api := range apis {\n\t\tfor _, m := range []Money{{1250, \"EUR\"}, {-5, \"USD\"}, {0, \"JPY\"}, {9007199254740993, \"EUR\"}} {\n\t\t\tb, err := api.marshal(m)\n\t\t\tif err != nil {\n\t\t\t\tt.Fatal(err)\n\t\t\t}\n\t\t\tvar back Money\n\t\t\tif err := api.unmarshal(b, &back); err != nil {\n\t\t\t\tt.Fatalf(\"%s: Unmarshal(%s): %v\", api.name, b, err)\n\t\t\t}\n\t\t\tif back != m {\n\t\t\t\tt.Errorf(\"%s: round trip of %+v gave %+v\", api.name, m, back)\n\t\t\t}\n\t\t}\n\t}\n}\n\nfunc TestUnmarshalRejects(t *testing.T) {\n\ttests := []struct{ name, in string }{\n\t\t{\"minor is missing\", `{\"currency\":\"EUR\"}`},\n\t\t{\"minor is a string\", `{\"minor\":\"1250\",\"currency\":\"EUR\"}`},\n\t\t{\"minor is a fraction\", `{\"minor\":12.5,\"currency\":\"EUR\"}`},\n\t\t{\"currency is missing\", `{\"minor\":1250}`},\n\t\t{\"currency in lower case\", `{\"minor\":1250,\"currency\":\"eur\"}`},\n\t\t{\"currency too long\", `{\"minor\":1250,\"currency\":\"EURO\"}`},\n\t\t{\"not an object\", `\"12.50 EUR\"`},\n\t\t{\"null\", `null`},\n\t}\n\tfor _, api := range apis {\n\t\tfor _, tt := range tests {\n\t\t\tt.Run(api.name+\"/\"+tt.name, func(t *testing.T) {\n\t\t\t\tm := Money{7, \"GBP\"}\n\t\t\t\terr := api.unmarshal([]byte(tt.in), &m)\n\t\t\t\t// encoding/json returns the method's error as is; v2 wraps it in *json.SemanticError,\n\t\t\t\t// so only errors.Is finds ErrBadMoney in both.\n\t\t\t\tif !errors.Is(err, ErrBadMoney) {\n\t\t\t\t\tt.Fatalf(\"Unmarshal(%s) error = %v, want one that wraps ErrBadMoney\", tt.in, err)\n\t\t\t\t}\n\t\t\t\tif m != (Money{7, \"GBP\"}) {\n\t\t\t\t\tt.Errorf(\"after a failed Unmarshal(%s) the value changed to %+v\", tt.in, m)\n\t\t\t\t}\n\t\t\t})\n\t\t}\n\t}\n}\n\n// TestV2IsStricter documents differences of the two APIs that do not depend on your methods:\n// v2 checks the JSON text itself before UnmarshalJSON is called.\nfunc TestV2IsStricter(t *testing.T) {\n\tdup := []byte(`{\"minor\":1,\"minor\":2,\"currency\":\"EUR\"}`)\n\tvar a, b Money\n\tif err := json.Unmarshal(dup, &a); err != nil || a.Minor != 2 {\n\t\tt.Errorf(\"encoding/json, a repeated name: %+v, %v; the last value wins\", a, err)\n\t}\n\tif err := jsonv2.Unmarshal(dup, &b); err == nil || errors.Is(err, ErrBadMoney) {\n\t\tt.Errorf(\"encoding/json/v2, a repeated name: %v; v2 rejects it before the method runs\", err)\n\t}\n\tv1, _ := json.Marshal([]Money(nil))\n\tv2, _ := jsonv2.Marshal([]Money(nil))\n\tif string(v1) != \"null\" || string(v2) != \"[]\" {\n\t\tt.Errorf(\"a nil slice: encoding/json %s, v2 %s; want null and []\", v1, v2)\n\t}\n}"
      },
      "solution": {
        "name": "moneyjson.go",
        "code": "// Package moneyjson is the reference solution for practice task W1-5.\npackage moneyjson\n\nimport (\n\t\"encoding/json\"\n\t\"errors\"\n\t\"fmt\"\n)\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// ErrBadMoney is wrapped by UnmarshalJSON when the JSON is not a valid amount.\nvar ErrBadMoney = errors.New(\"bad money\")\n\n// wire is the JSON shape {\"minor\":1250,\"currency\":\"EUR\"}. Minor is a pointer,\n// so a missing field (nil) differs from an explicit 0.\ntype wire struct {\n\tMinor    *int64 `json:\"minor\"`\n\tCurrency string `json:\"currency\"`\n}\n\n// MarshalJSON has a value receiver: it is in the method set of both Money and\n// *Money, so it also works for a Money passed by value or kept in a struct field.\nfunc (m Money) MarshalJSON() ([]byte, error) {\n\treturn json.Marshal(wire{Minor: &m.Minor, Currency: m.Currency})\n}\n\n// UnmarshalJSON has a pointer receiver: it must change the caller's value.\n// On any error m stays unchanged.\nfunc (m *Money) UnmarshalJSON(b []byte) error {\n\tvar w wire\n\tif err := json.Unmarshal(b, &w); err != nil {\n\t\treturn fmt.Errorf(\"money %s: %w: %v\", b, ErrBadMoney, err)\n\t}\n\tif w.Minor == nil {\n\t\treturn fmt.Errorf(\"money %s: minor is missing: %w\", b, ErrBadMoney)\n\t}\n\tif !isCode(w.Currency) {\n\t\treturn fmt.Errorf(\"money %s: currency %q is not three capital letters: %w\", b, w.Currency, ErrBadMoney)\n\t}\n\t*m = Money{Minor: *w.Minor, Currency: w.Currency}\n\treturn nil\n}\n\nfunc isCode(s string) bool {\n\tif len(s) != 3 {\n\t\treturn false\n\t}\n\tfor i := range len(s) {\n\t\tif s[i] < 'A' || s[i] > 'Z' {\n\t\t\treturn false\n\t\t}\n\t}\n\treturn true\n}"
      }
    }
  },
  {
    "id": "p-validation",
    "code": "W2-1",
    "week": 2,
    "title": "ValidationError и errors.As",
    "titleEN": "A typed validation error",
    "goalRU": "Вернуть ошибку-тип с полем, которое вызывающий достаёт через errors.As даже после двух уровней обёртки.",
    "contractRU": [
      "*ValidationError печатается как «invalid <field>: <reason>»: ValidationError{Field: \"age\", Reason: \"must be at least 18\"} — «invalid age: must be at least 18».",
      "Validate проверяет поля по порядку — сначала email (должен содержать @), затем возраст (не меньше 18) — и возвращает *ValidationError с Field \"email\" или \"age\" для первого неверного поля; если неверны оба, ошибка про email.",
      "Для корректного пользователя Validate и Register возвращают обычный nil, а не nil-указатель *ValidationError.",
      "Register добавляет контекст через %w; errors.As достаёт *ValidationError с верным Field.",
      "errors.As работает и через второй уровень — errors.Join с другой ошибкой."
    ],
    "contractEN": [
      "*ValidationError prints as \"invalid <field>: <reason>\": ValidationError{Field: \"age\", Reason: \"must be at least 18\"} prints \"invalid age: must be at least 18\".",
      "Validate checks the fields in order, first the email (must contain @), then the age (at least 18), and returns a *ValidationError with Field \"email\" or \"age\" for the first invalid one; if both are invalid, the error is about the email.",
      "For a valid user, Validate and Register return a plain nil, not a nil *ValidationError.",
      "Register adds context with %w; errors.As extracts the *ValidationError with the right Field.",
      "errors.As also works through a second level: errors.Join with another error."
    ],
    "planTasks": [
      "w2-mon-2",
      "w2-wed-3"
    ],
    "links": [
      "c39",
      "c33",
      "q2"
    ],
    "hints": [
      "Error() объявлен на *ValidationError, поэтому возвращай &ValidationError{…}, а в errors.As передавай адрес переменной типа *ValidationError.",
      "Не заводи переменную var ve *ValidationError и не возвращай её как error, если ошибок нет: интерфейс с типом и nil-указателем не равен nil (C33, q2).",
      "Register: if err := Validate(u); err != nil { return fmt.Errorf(\"register %q: %w\", u.Email, err) }."
    ],
    "talkEN": "I return a typed error when the caller needs data, here the name of the invalid field. ValidationError implements error on a pointer receiver, so I return a pointer and the caller uses errors.As with a *ValidationError target. Register wraps it with %w, so errors.As still finds it, even through errors.Join. When the user is valid I return a literal nil, because a nil pointer stored in an error interface is not a nil error.",
    "pitfalls": [
      "Возврат nil-указателя *ValidationError как error → err != nil у корректного пользователя.",
      "Приведение err.(*ValidationError) вместо errors.As → не работает после обёртки.",
      "errors.As(err, ve) без & → go vet и go test отклоняют вызов ещё до запуска; без vet при выполнении — panic «errors: target must be a non-nil pointer».",
      "%v в Register → цепочка оборвана, errors.As ничего не находит."
    ],
    "followUps": [
      "Собери все ошибки полей, а не только первую: errors.Join или срез — что удобнее вызывающему?",
      "Добавь метод Is(target error) bool, чтобы errors.Is(err, ErrInvalid) находил любую ошибку валидации.",
      "Преобразуй *ValidationError в HTTP 400 с именем поля (это будет на неделе 7)."
    ],
    "fixture": "docs/verification/fixtures/practice/validation",
    "files": {
      "starter": {
        "name": "validation.go",
        "code": "// Package validation: practice task W2-1. Replace each TODO with your solution.\npackage validation\n\n// ValidationError is a typed error: it carries data the caller can read with errors.As.\ntype ValidationError struct {\n\tField  string\n\tReason string\n}\n\n// Error formats \"invalid <field>: <reason>\".\nfunc (e *ValidationError) Error() string {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\ntype User struct {\n\tEmail string\n\tAge   int\n}\n\n// Validate returns a *ValidationError for the first invalid field:\n// email must contain \"@\", age must be at least 18. A valid user gives nil.\nfunc Validate(u User) error {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Register wraps Validate's error with context, keeping it reachable by errors.As.\nfunc Register(u User) error {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "validation_test.go",
        "code": "package validation\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"testing\"\n)\n\nfunc TestValid(t *testing.T) {\n\tif err := Register(User{Email: \"a@b.c\", Age: 30}); err != nil {\n\t\tt.Fatalf(\"got %v, want nil\", err)\n\t}\n\t// A nil *ValidationError stored in error would not be == nil.\n\tif err := Validate(User{Email: \"a@b.c\", Age: 30}); err != nil {\n\t\tt.Fatalf(\"Validate returned a non-nil error %#v for a valid user\", err)\n\t}\n}\n\nfunc TestAsExtractsField(t *testing.T) {\n\ttests := []struct {\n\t\tname  string\n\t\tuser  User\n\t\tfield string\n\t}{\n\t\t{\"bad email\", User{Email: \"nope\", Age: 30}, \"email\"},\n\t\t{\"too young\", User{Email: \"a@b.c\", Age: 12}, \"age\"},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\terr := Register(tt.user)\n\t\t\tvar ve *ValidationError\n\t\t\tif !errors.As(err, &ve) {\n\t\t\t\tt.Fatalf(\"errors.As found no *ValidationError in %v\", err)\n\t\t\t}\n\t\t\tif ve.Field != tt.field {\n\t\t\t\tt.Fatalf(\"Field = %q, want %q\", ve.Field, tt.field)\n\t\t\t}\n\t\t})\n\t}\n}\n\nfunc TestTwoLevelsOfWrapping(t *testing.T) {\n\terr := Register(User{Email: \"nope\", Age: 30})\n\touter := errors.Join(errors.New(\"batch item 3\"), err) // another layer, Go 1.20+\n\tvar ve *ValidationError\n\tif !errors.As(outer, &ve) || ve.Field != \"email\" {\n\t\tt.Fatalf(\"errors.As through two levels failed for %v\", outer)\n\t}\n}\n\nfunc TestErrorMessage(t *testing.T) {\n\ttests := []struct {\n\t\terr  *ValidationError\n\t\twant string\n\t}{\n\t\t{&ValidationError{Field: \"age\", Reason: \"must be at least 18\"}, \"invalid age: must be at least 18\"},\n\t\t{&ValidationError{Field: \"name\", Reason: \"must not be empty\"}, \"invalid name: must not be empty\"},\n\t}\n\tfor _, tt := range tests {\n\t\tif got := tt.err.Error(); got != tt.want {\n\t\t\tt.Errorf(\"%+v.Error() = %q, want %q\", *tt.err, got, tt.want)\n\t\t}\n\t}\n}\n\n// validators are both entry points: every rule holds for Validate and for Register.\nvar validators = []struct {\n\tname  string\n\tcheck func(User) error\n}{\n\t{\"Validate\", Validate},\n\t{\"Register\", Register},\n}\n\nfunc TestAgeBoundary(t *testing.T) {\n\ttests := []struct {\n\t\tage   int\n\t\tvalid bool\n\t}{\n\t\t{17, false},\n\t\t{18, true},\n\t\t{19, true},\n\t}\n\tfor _, tt := range tests {\n\t\tfor _, v := range validators {\n\t\t\tt.Run(fmt.Sprintf(\"%s age %d\", v.name, tt.age), func(t *testing.T) {\n\t\t\t\tu := User{Email: \"a@b.c\", Age: tt.age}\n\t\t\t\terr := v.check(u)\n\t\t\t\tif tt.valid {\n\t\t\t\t\tif err != nil {\n\t\t\t\t\t\tt.Fatalf(\"%s(%+v) = %v (%T), want nil: an age of 18 or more is valid\", v.name, u, err, err)\n\t\t\t\t\t}\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tvar ve *ValidationError\n\t\t\t\tif !errors.As(err, &ve) {\n\t\t\t\t\tt.Fatalf(\"%s(%+v) = %v, want a *ValidationError for the age\", v.name, u, err)\n\t\t\t\t}\n\t\t\t\tif ve.Field != \"age\" {\n\t\t\t\t\tt.Fatalf(\"%s(%+v): Field = %q, want \\\"age\\\"\", v.name, u, ve.Field)\n\t\t\t\t}\n\t\t\t})\n\t\t}\n\t}\n}\n\nfunc TestFirstInvalidFieldIsEmail(t *testing.T) {\n\tu := User{Email: \"nope\", Age: 12} // both fields are invalid\n\tfor _, v := range validators {\n\t\tt.Run(v.name, func(t *testing.T) {\n\t\t\terr := v.check(u)\n\t\t\tvar ve *ValidationError\n\t\t\tif !errors.As(err, &ve) {\n\t\t\t\tt.Fatalf(\"%s(%+v) = %v, want a *ValidationError\", v.name, u, err)\n\t\t\t}\n\t\t\tif ve.Field != \"email\" {\n\t\t\t\tt.Fatalf(\"%s(%+v): Field = %q, want \\\"email\\\": email is checked before age\", v.name, u, ve.Field)\n\t\t\t}\n\t\t})\n\t}\n}"
      },
      "solution": {
        "name": "validation.go",
        "code": "// Package validation is the reference solution for practice task W2-1.\npackage validation\n\nimport (\n\t\"fmt\"\n\t\"strings\"\n)\n\n// ValidationError is a typed error: it carries data the caller can read with errors.As.\ntype ValidationError struct {\n\tField  string\n\tReason string\n}\n\nfunc (e *ValidationError) Error() string {\n\treturn fmt.Sprintf(\"invalid %s: %s\", e.Field, e.Reason)\n}\n\ntype User struct {\n\tEmail string\n\tAge   int\n}\n\n// Validate returns a *ValidationError for the first invalid field.\n// It returns a plain nil when the user is valid — never a nil *ValidationError,\n// which would make a non-nil error interface.\nfunc Validate(u User) error {\n\tif !strings.Contains(u.Email, \"@\") {\n\t\treturn &ValidationError{Field: \"email\", Reason: \"must contain @\"}\n\t}\n\tif u.Age < 18 {\n\t\treturn &ValidationError{Field: \"age\", Reason: \"must be at least 18\"}\n\t}\n\treturn nil\n}\n\n// Register adds context with %w, so callers can still reach the ValidationError.\nfunc Register(u User) error {\n\tif err := Validate(u); err != nil {\n\t\treturn fmt.Errorf(\"register %q: %w\", u.Email, err)\n\t}\n\treturn nil\n}"
      }
    }
  },
  {
    "id": "p-deferpanic",
    "code": "W2-2, W2-3",
    "week": 2,
    "title": "Порядок defer и SafeDiv",
    "titleEN": "Defer order and SafeDiv",
    "goalRU": "Показать порядок отложенных вызовов и превратить panic при делении на ноль в обычную ошибку.",
    "contractRU": [
      "DeferOrder откладывает три вызова в цикле и возвращает порядок, в котором они выполнились: [3 2 1].",
      "SafeDiv(7, 2) возвращает 3 и nil.",
      "SafeDiv(1, 0) не паникует наружу: возвращает 0 и ошибку, в тексте которой есть «divide by zero».",
      "Результат меняется в отложенной функции, поэтому результаты именованные."
    ],
    "contractEN": [
      "DeferOrder defers three calls in a loop and returns the order they ran in: [3 2 1].",
      "SafeDiv(7, 2) returns 3 and nil.",
      "SafeDiv(1, 0) does not let the panic escape: it returns 0 and an error whose text contains \"divide by zero\".",
      "The deferred function changes the results, so the results are named."
    ],
    "planTasks": [
      "w2-tue-2",
      "w2-wed-4"
    ],
    "links": [
      "c35",
      "q3",
      "q31",
      "q32"
    ],
    "hints": [
      "Отложенные вызовы выполняются после return, в обратном порядке. Если результат назван — func DeferOrder() (order []int) — отложенная функция может дописывать в него.",
      "recover() возвращает не nil только внутри отложенной функции во время паники. Там же присвой err = fmt.Errorf(\"…: %v\", r).",
      "Деление на ноль для целых — panic во время выполнения, а не ошибка компиляции, если делитель — переменная."
    ],
    "talkEN": "Deferred calls run when the function returns, last in, first out, so three defers in a loop run as 3, 2, 1. SafeDiv defers a closure that calls recover; if the division panicked, recover returns the panic value and the closure assigns an error to the named err result, so the caller gets an ordinary error. This only works in the same goroutine. For expected failures I would return an error directly; recover is for boundaries such as a request handler.",
    "pitfalls": [
      "recover вызван не в отложенной функции → всегда nil, паника идёт дальше.",
      "Безымянные результаты → отложенная функция не может изменить возвращаемую ошибку (q31).",
      "Паника в другой горутине → этот recover её не поймает, программа упадёт (q5, q32).",
      "В модуле с go ниже 1.22 переменная цикла общая, и замыкания в DeferOrder увидят 4 4 4."
    ],
    "followUps": [
      "Перенеси деление во вложенную функцию на два уровня глубже — ловит ли recover панику оттуда?",
      "Передай i аргументом: defer func(n int) { … }(i) — когда вычисляется аргумент?",
      "Почему http.Server восстанавливается после паники в handler, а паника в горутине, запущенной из handler, роняет процесс?"
    ],
    "note": "DeferOrder рассчитан на Go 1.22+: у каждой итерации цикла своя переменная i. go mod init, запущенный Go 1.22 или новее, записывает в go.mod версию не ниже 1.22, так что всё совпадёт.",
    "fixture": "docs/verification/fixtures/practice/deferpanic",
    "files": {
      "starter": {
        "name": "deferpanic.go",
        "code": "// Package deferpanic: practice tasks W2-2 and W2-3. Replace each TODO with your solution.\npackage deferpanic\n\n// DeferOrder appends 1, 2, 3 to the result with three deferred calls made in that order\n// and returns what they produced. Predict the result before running the test.\nfunc DeferOrder() (order []int) {\n\t// TODO: a loop with defer\n\tpanic(\"TODO\")\n}\n\n// SafeDiv returns a / b. Division by zero must give an error, not a panic.\n// Do not check b == 0 directly: let the runtime panic and recover from it.\nfunc SafeDiv(a, b int) (q int, err error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "deferpanic_test.go",
        "code": "package deferpanic\n\nimport (\n\t\"slices\"\n\t\"strings\"\n\t\"testing\"\n)\n\nfunc TestDeferOrder(t *testing.T) {\n\tif got := DeferOrder(); !slices.Equal(got, []int{3, 2, 1}) {\n\t\tt.Fatalf(\"DeferOrder() = %v, want [3 2 1]\", got)\n\t}\n}\n\nfunc TestSafeDiv(t *testing.T) {\n\tq, err := SafeDiv(7, 2)\n\tif err != nil || q != 3 {\n\t\tt.Fatalf(\"SafeDiv(7, 2) = %d, %v; want 3, nil\", q, err)\n\t}\n}\n\nfunc TestSafeDivByZero(t *testing.T) {\n\tq, err := SafeDiv(1, 0) // must not panic: the test would crash\n\tif err == nil {\n\t\tt.Fatal(\"got nil error for division by zero\")\n\t}\n\tif q != 0 {\n\t\tt.Fatalf(\"q = %d, want 0 with an error\", q)\n\t}\n\tif !strings.Contains(err.Error(), \"divide by zero\") {\n\t\tt.Fatalf(\"error %q should mention the runtime panic\", err)\n\t}\n}"
      },
      "solution": {
        "name": "deferpanic.go",
        "code": "// Package deferpanic is the reference solution for practice tasks W2-2 and W2-3.\npackage deferpanic\n\nimport \"fmt\"\n\n// DeferOrder records the order in which three deferred calls run.\n// Deferred calls run last-in, first-out, so the result is [3 2 1].\nfunc DeferOrder() (order []int) {\n\tfor i := 1; i <= 3; i++ {\n\t\tdefer func() { order = append(order, i) }() // Go 1.22+: each iteration has its own i\n\t}\n\treturn nil\n}\n\n// SafeDiv returns a / b, turning a panic into an error. The deferred function\n// can set err because err is a named result.\nfunc SafeDiv(a, b int) (q int, err error) {\n\tdefer func() {\n\t\tif r := recover(); r != nil {\n\t\t\terr = fmt.Errorf(\"safediv %d/%d: %v\", a, b, r)\n\t\t}\n\t}()\n\treturn divide(a, b), nil\n}\n\n// divide panics on b == 0: the runtime raises \"integer divide by zero\".\nfunc divide(a, b int) int { return a / b }"
      }
    }
  },
  {
    "id": "p-paybatch",
    "code": "W2-4",
    "week": 2,
    "title": "Пакет платежей: все ошибки сразу через errors.Join",
    "titleEN": "A payment batch with errors.Join",
    "goalRU": "Проверить пакет платежей целиком и вернуть все проблемы одной ошибкой: каждую — с контекстом через %w, вместе — через errors.Join, чтобы вызывающий нашёл любую через errors.Is.",
    "contractRU": [
      "Validate(batch, currency) проверяет каждый платёж: пустой или повторный ID, сумма 0 или меньше, другая валюта.",
      "Одна ошибка на проблему, в порядке пакета, внутри платежа — в порядке проверок; текст начинается с «payment <ID>: », платёж без ID называется по индексу в пакете с нуля: пятый платёж — «payment #4: ».",
      "Все ошибки — одной через errors.Join; у неё есть метод Unwrap() []error, тест по нему считает проблемы.",
      "Каждая оборачивает свой sentinel через %w — ErrEmptyID, ErrDuplicateID, ErrNonPositive, ErrCurrencyMismatch, и errors.Is находит любую.",
      "Пакет без проблем, в том числе пустой, — ровно nil."
    ],
    "contractEN": [
      "Validate(batch, currency) checks every payment: an empty or repeated ID, an amount of 0 or less, another currency.",
      "One error per problem, in batch order, and within a payment in the order of the checks; each starts with \"payment <ID>: \", and a payment without an ID is named by its zero-based index in the batch: the fifth payment is \"payment #4: \".",
      "All errors become one with errors.Join; it has the method Unwrap() []error, and the test counts the problems with it.",
      "Each wraps its sentinel with %w — ErrEmptyID, ErrDuplicateID, ErrNonPositive, ErrCurrencyMismatch — so errors.Is finds any of them.",
      "A batch without problems, including an empty one, gives exactly nil."
    ],
    "planTasks": [
      "w2-thu-6"
    ],
    "links": [
      "c39",
      "c33"
    ],
    "hints": [
      "Собирай ошибки в []error и в конце верни errors.Join(errs...): для пустого среза он сам вернёт nil.",
      "Повторы ID — через map[string]bool: первая встреча — не ошибка, вторая — ошибка.",
      "Не возвращай свой тип ошибки nil-указателем через error: интерфейс с nil-указателем внутри — не nil (typed nil, неделя 1)."
    ],
    "talkEN": "Validate checks the whole batch and reports every problem, because a client fixing a file wants all errors at once, not one per attempt. Each problem is its own error that wraps a sentinel with %w and names the payment, and errors.Join puts them together. errors.Is walks the joined errors, so the caller can still ask whether there is a currency mismatch anywhere, and Unwrap, which returns a slice of errors, gives the list. A valid batch returns a plain nil: errors.Join of an empty list is nil, so there is no typed-nil trap.",
    "pitfalls": [
      "Возврат на первой ошибке → клиент правит файл пять раз вместо одного.",
      "%v вместо %w → текст есть, а errors.Is уже ничего не находит.",
      "Склейка текстов через strings.Join → одна ошибка без цепочки, sentinels потеряны.",
      "Свой тип ошибки, возвращённый nil-указателем, → у вызывающего err != nil на правильном пакете."
    ],
    "followUps": [
      "Как вернуть ещё и индекс платежа так, чтобы вызывающий достал его через errors.As?",
      "Когда fail-fast всё-таки правильнее, чем «все ошибки сразу»?",
      "Что изменится, если проверок станет двадцать: таблица правил вместо цепочки if?"
    ],
    "fixture": "docs/verification/fixtures/practice/paybatch",
    "files": {
      "starter": {
        "name": "paybatch.go",
        "code": "// Package paybatch: practice task W2-4. Replace the TODO with your solution.\npackage paybatch\n\nimport \"errors\"\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// Payment is one payment of a batch.\ntype Payment struct {\n\tID     string\n\tAmount Money\n}\n\n// Problems a payment can have. Each is a sentinel: the caller checks it with errors.Is.\nvar (\n\tErrEmptyID          = errors.New(\"empty payment ID\")\n\tErrDuplicateID      = errors.New(\"duplicate payment ID\")\n\tErrNonPositive      = errors.New(\"amount must be positive\")\n\tErrCurrencyMismatch = errors.New(\"currency mismatch\")\n)\n\n// Validate checks every payment against the batch currency and reports all problems at once:\n// one wrapped error per problem, in batch order, joined with errors.Join. A valid batch gives nil.\n// Each problem starts with \"payment <ID>: \"; a payment without an ID is named by its zero-based\n// index in the batch: the fifth payment is \"payment #4: \".\n// The checks per payment, in this order: empty or duplicate ID, amount ≤ 0, another currency.\nfunc Validate(batch []Payment, currency string) error {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "paybatch_test.go",
        "code": "package paybatch\n\nimport (\n\t\"errors\"\n\t\"strings\"\n\t\"testing\"\n)\n\n// problems returns the errors joined by errors.Join: such an error has the method Unwrap() []error.\nfunc problems(err error) []error {\n\tif err == nil {\n\t\treturn nil\n\t}\n\tif j, ok := err.(interface{ Unwrap() []error }); ok {\n\t\treturn j.Unwrap()\n\t}\n\treturn []error{err}\n}\n\nfunc TestValidBatch(t *testing.T) {\n\tbatch := []Payment{{\"a\", Money{100, \"EUR\"}}, {\"b\", Money{1, \"EUR\"}}}\n\tif err := Validate(batch, \"EUR\"); err != nil {\n\t\tt.Fatalf(\"Validate of a valid batch = %v (%T), want nil\", err, err)\n\t}\n\tif err := Validate(nil, \"EUR\"); err != nil {\n\t\tt.Fatalf(\"Validate of an empty batch = %v, want nil\", err)\n\t}\n}\n\nfunc TestAllProblemsAtOnce(t *testing.T) {\n\tbatch := []Payment{\n\t\t{\"a\", Money{100, \"EUR\"}},\n\t\t{\"b\", Money{0, \"EUR\"}},\n\t\t{\"c\", Money{250, \"USD\"}},\n\t\t{\"a\", Money{50, \"EUR\"}},\n\t\t{\"\", Money{-5, \"GBP\"}},\n\t}\n\terr := Validate(batch, \"EUR\")\n\tgot := problems(err)\n\twant := []struct {\n\t\tsentinel error\n\t\tprefix   string\n\t}{\n\t\t{ErrNonPositive, \"payment b: \"},\n\t\t{ErrCurrencyMismatch, \"payment c: \"},\n\t\t{ErrDuplicateID, \"payment a: \"},\n\t\t{ErrEmptyID, \"payment #4: \"},\n\t\t{ErrNonPositive, \"payment #4: \"},\n\t\t{ErrCurrencyMismatch, \"payment #4: \"},\n\t}\n\tif len(got) != len(want) {\n\t\tt.Fatalf(\"Validate reported %d problems, want %d — one error per problem, all of them, not only the first:\\n%v\", len(got), len(want), err)\n\t}\n\tfor i, w := range want {\n\t\tif !errors.Is(got[i], w.sentinel) {\n\t\t\tt.Errorf(\"problem %d = %q, want one that wraps %q\", i, got[i], w.sentinel)\n\t\t}\n\t\tif !strings.HasPrefix(got[i].Error(), w.prefix) {\n\t\t\tt.Errorf(\"problem %d = %q, want it to start with %q\", i, got[i], w.prefix)\n\t\t}\n\t}\n}\n\nfunc TestCallerFindsEachKind(t *testing.T) {\n\terr := Validate([]Payment{{\"x\", Money{-1, \"USD\"}}}, \"EUR\")\n\tfor _, s := range []error{ErrNonPositive, ErrCurrencyMismatch} {\n\t\tif !errors.Is(err, s) {\n\t\t\tt.Errorf(\"errors.Is(err, %q) = false for %v\", s, err)\n\t\t}\n\t}\n\tfor _, s := range []error{ErrEmptyID, ErrDuplicateID} {\n\t\tif errors.Is(err, s) {\n\t\t\tt.Errorf(\"errors.Is(err, %q) = true, but the batch has no such problem\", s)\n\t\t}\n\t}\n\tif !strings.Contains(err.Error(), \"\\n\") {\n\t\tt.Errorf(\"two problems should print on two lines, got %q\", err)\n\t}\n}"
      },
      "solution": {
        "name": "paybatch.go",
        "code": "// Package paybatch is the reference solution for practice task W2-4.\npackage paybatch\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n)\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// Payment is one payment of a batch.\ntype Payment struct {\n\tID     string\n\tAmount Money\n}\n\n// Problems a payment can have. Each is a sentinel: the caller checks it with errors.Is.\nvar (\n\tErrEmptyID          = errors.New(\"empty payment ID\")\n\tErrDuplicateID      = errors.New(\"duplicate payment ID\")\n\tErrNonPositive      = errors.New(\"amount must be positive\")\n\tErrCurrencyMismatch = errors.New(\"currency mismatch\")\n)\n\n// Validate checks every payment against the batch currency and reports all problems at once:\n// one wrapped error per problem, in batch order, joined with errors.Join. A valid batch gives nil.\nfunc Validate(batch []Payment, currency string) error {\n\tvar errs []error\n\tseen := make(map[string]bool, len(batch))\n\tfor i, p := range batch {\n\t\tname := p.ID\n\t\tif name == \"\" {\n\t\t\tname = fmt.Sprintf(\"#%d\", i)\n\t\t\terrs = append(errs, fmt.Errorf(\"payment %s: %w\", name, ErrEmptyID))\n\t\t} else if seen[p.ID] {\n\t\t\terrs = append(errs, fmt.Errorf(\"payment %s: %w\", name, ErrDuplicateID))\n\t\t}\n\t\tseen[p.ID] = true\n\t\tif p.Amount.Minor <= 0 {\n\t\t\terrs = append(errs, fmt.Errorf(\"payment %s: amount %d: %w\", name, p.Amount.Minor, ErrNonPositive))\n\t\t}\n\t\tif p.Amount.Currency != currency {\n\t\t\terrs = append(errs, fmt.Errorf(\"payment %s: %s in a %s batch: %w\", name, p.Amount.Currency, currency, ErrCurrencyMismatch))\n\t\t}\n\t}\n\treturn errors.Join(errs...)\n}"
      }
    }
  },
  {
    "id": "p-perm",
    "code": "W3-1",
    "week": 3,
    "title": "Флаги прав: Perm на битах",
    "titleEN": "Permission flags on bits",
    "goalRU": "Набор прав r, w, x в одном байте: константы через 1 << iota, проверка, добавление, снятие и переключение прав масками, печать и разбор строки «rwx».",
    "contractRU": [
      "Тип Perm uint8 и константы Exec = 1, Write = 2, Read = 4, как в chmod; в заготовке они уже объявлены через 1 << iota.",
      "Has(q) — true, только если у p есть все права из q: (Read|Write).Has(Read) — true, Read.Has(Read|Write) — false, Has(0) — true.",
      "Add(q) добавляет права q, Remove(q) снимает их — право, которого не было, не появляется; Toggle(q) переключает. Все три возвращают новое значение.",
      "String печатает «rwx» с «-» на месте отсутствующего права: Read|Exec — «r-x», 0 — «---»; другие биты не печатаются.",
      "Parse читает то, что печатает String: «r-x» → Read|Exec. Любой другой текст — неверная длина, буква не на своём месте («wrx»), чужой символ — ошибка, которая оборачивает ErrBadPerm через %w и цитирует вход в кавычках, как %q."
    ],
    "contractEN": [
      "Type Perm uint8 and the constants Exec = 1, Write = 2, Read = 4, as in chmod; the starter already declares them with 1 << iota.",
      "Has(q) is true only if p has every right of q: (Read|Write).Has(Read) is true, Read.Has(Read|Write) is false, Has(0) is true.",
      "Add(q) gives the rights of q, Remove(q) takes them away — a right that was absent does not appear; Toggle(q) flips them. All three return the new value.",
      "String prints \"rwx\" with \"-\" for a missing right: Read|Exec is \"r-x\", 0 is \"---\"; other bits are not printed.",
      "Parse reads what String prints: \"r-x\" → Read|Exec. Any other text — a wrong length, a letter in the wrong place (\"wrx\"), a foreign character — is an error that wraps ErrBadPerm with %w and quotes the input in double quotes, as %q does."
    ],
    "planTasks": [
      "w3-tue-7"
    ],
    "links": [
      "c73",
      "q56"
    ],
    "hints": [
      "Has: у p есть все биты q, когда p & q == q. Условие p & q != 0 значит «хотя бы одно право».",
      "Remove — оператор &^ (AND NOT): снимает биты q и не трогает остальные. p ^ q здесь не годится: он добавит право, которого не было.",
      "String и Parse удобно писать по одной таблице порядка: {Read, 'r'}, {Write, 'w'}, {Exec, 'x'}."
    ],
    "talkEN": "Rights are bits in one byte, as in chmod: read is 4, write is 2, execute is 1, and 1 << iota gives these values without typing them. A set of rights is a bitwise OR. Has checks p & q == q, so every right of q must be present, not just one. Remove uses AND NOT, p &^ q, which clears those bits and keeps the rest; XOR would add a right that was missing. String walks a fixed order, r, w, x, and Parse reads the same three positions back and wraps ErrBadPerm with the input when a character is wrong.",
    "pitfalls": [
      "Has через p&q != 0 → Read.Has(Read|Write) даёт true, хотя права записи нет.",
      "Remove через ^ → снятие права, которого не было, его добавляет.",
      "Порядок битов в String не совпадает с Parse → права после круга «печать → разбор» переставлены.",
      "Ошибка Parse без %w → errors.Is(err, ErrBadPerm) ложно."
    ],
    "followUps": [
      "Добавь печать в восьмеричном виде, как chmod: 0755 для трёх групп owner, group, other — где нужен сдвиг на 3 и на 6?",
      "Сделай Perm uint16 и добавь setuid (04000): что изменится в String и Parse?",
      "Как хранить права пользователя в базе — битовой маской в одном столбце или строками в отдельной таблице? Плюсы и минусы."
    ],
    "fixture": "docs/verification/fixtures/practice/perm",
    "files": {
      "starter": {
        "name": "perm.go",
        "code": "// Package perm: practice task W3-1. Replace each TODO with your solution.\npackage perm\n\nimport \"errors\"\n\n// Perm is a set of access rights, one bit per right, as in chmod: r = 4, w = 2, x = 1.\ntype Perm uint8\n\nconst (\n\tExec  Perm = 1 << iota // 001\n\tWrite                  // 010\n\tRead                   // 100\n)\n\n// ErrBadPerm is wrapped by Parse when the text is not three characters of the form \"rwx\" with '-' for a missing right.\nvar ErrBadPerm = errors.New(\"bad permission string\")\n\n// Has reports whether p has every right in q.\nfunc (p Perm) Has(q Perm) bool {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Add returns p with the rights of q.\nfunc (p Perm) Add(q Perm) Perm {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Remove returns p without the rights of q; a right that p does not have stays absent.\nfunc (p Perm) Remove(q Perm) Perm {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Toggle returns p with the rights of q flipped.\nfunc (p Perm) Toggle(q Perm) Perm {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// String prints the rights as \"rwx\" with '-' for a missing one: Read|Exec → \"r-x\". Other bits are not printed.\nfunc (p Perm) String() string {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Parse reads the text String prints: \"r-x\" → Read|Exec. Any other text — an error that wraps ErrBadPerm\n// and quotes the input as %q does.\nfunc Parse(s string) (Perm, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "perm_test.go",
        "code": "package perm\n\nimport (\n\t\"errors\"\n\t\"strings\"\n\t\"testing\"\n)\n\nfunc TestValues(t *testing.T) {\n\tif Exec != 1 || Write != 2 || Read != 4 {\n\t\tt.Fatalf(\"Exec, Write, Read = %d, %d, %d, want 1, 2, 4 as in chmod\", Exec, Write, Read)\n\t}\n}\n\nfunc TestHas(t *testing.T) {\n\ttests := []struct {\n\t\tname string\n\t\tp, q Perm\n\t\twant bool\n\t}{\n\t\t{\"one right that is there\", Read | Write, Read, true},\n\t\t{\"one right that is not\", Read | Write, Exec, false},\n\t\t{\"all of several\", Read | Write | Exec, Read | Exec, true},\n\t\t{\"only some of several\", Read, Read | Write, false},\n\t\t{\"no rights asked\", Read, 0, true},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tif got := tt.p.Has(tt.q); got != tt.want {\n\t\t\t\tt.Errorf(\"Perm(%03b).Has(%03b) = %v, want %v\", tt.p, tt.q, got, tt.want)\n\t\t\t}\n\t\t})\n\t}\n}\n\nfunc TestAddRemoveToggle(t *testing.T) {\n\ttests := []struct {\n\t\tname string\n\t\tgot  Perm\n\t\twant Perm\n\t}{\n\t\t{\"Add a new right\", Read.Add(Write), Read | Write},\n\t\t{\"Add a right that is there\", (Read | Write).Add(Read), Read | Write},\n\t\t{\"Remove a right that is there\", (Read | Write).Remove(Write), Read},\n\t\t{\"Remove a right that is not there\", Read.Remove(Exec), Read},\n\t\t{\"Remove several\", (Read | Write | Exec).Remove(Write | Exec), Read},\n\t\t{\"Toggle on\", Read.Toggle(Exec), Read | Exec},\n\t\t{\"Toggle off\", (Read | Exec).Toggle(Exec), Read},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tif tt.got != tt.want {\n\t\t\t\tt.Errorf(\"got %03b, want %03b\", tt.got, tt.want)\n\t\t\t}\n\t\t})\n\t}\n}\n\nfunc TestString(t *testing.T) {\n\twant := map[Perm]string{0: \"---\", 1: \"--x\", 2: \"-w-\", 3: \"-wx\", 4: \"r--\", 5: \"r-x\", 6: \"rw-\", 7: \"rwx\"}\n\tfor p, s := range want {\n\t\tif got := p.String(); got != s {\n\t\t\tt.Errorf(\"Perm(%d).String() = %q, want %q\", p, got, s)\n\t\t}\n\t}\n\tif got := (Read | 0b1000).String(); got != \"r--\" {\n\t\tt.Errorf(\"unknown bits are not printed: Perm(0b1100).String() = %q, want %q\", got, \"r--\")\n\t}\n}\n\nfunc TestParse(t *testing.T) {\n\tfor p := Perm(0); p <= 7; p++ {\n\t\tgot, err := Parse(p.String())\n\t\tif err != nil || got != p {\n\t\t\tt.Errorf(\"Parse(%q) = %03b, %v, want %03b, nil\", p.String(), got, err, p)\n\t\t}\n\t}\n}\n\nfunc TestParseErrors(t *testing.T) {\n\tfor _, s := range []string{\"\", \"rw\", \"rwxr\", \"wrx\", \"r-z\", \"RWX\", \"x--\"} {\n\t\tt.Run(s, func(t *testing.T) {\n\t\t\tp, err := Parse(s)\n\t\t\tif !errors.Is(err, ErrBadPerm) {\n\t\t\t\tt.Fatalf(\"Parse(%q) = %03b, %v, want an error that wraps ErrBadPerm\", s, p, err)\n\t\t\t}\n\t\t\tif !strings.Contains(err.Error(), `\"`+s+`\"`) {\n\t\t\t\tt.Errorf(\"error %q does not quote the input %q\", err, s)\n\t\t\t}\n\t\t})\n\t}\n}"
      },
      "solution": {
        "name": "perm.go",
        "code": "// Package perm is the reference solution for practice task W3-1.\npackage perm\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n)\n\n// Perm is a set of access rights, one bit per right, as in chmod: r = 4, w = 2, x = 1.\ntype Perm uint8\n\nconst (\n\tExec  Perm = 1 << iota // 001\n\tWrite                  // 010\n\tRead                   // 100\n)\n\n// ErrBadPerm is wrapped by Parse when the text is not three characters of the form \"rwx\" with '-' for a missing right.\nvar ErrBadPerm = errors.New(\"bad permission string\")\n\n// order is the print order of the rights: \"rwx\".\nvar order = [3]struct {\n\tp Perm\n\tc byte\n}{{Read, 'r'}, {Write, 'w'}, {Exec, 'x'}}\n\n// Has reports whether p has every right in q.\nfunc (p Perm) Has(q Perm) bool { return p&q == q }\n\n// Add returns p with the rights of q.\nfunc (p Perm) Add(q Perm) Perm { return p | q }\n\n// Remove returns p without the rights of q; a right that p does not have stays absent.\nfunc (p Perm) Remove(q Perm) Perm { return p &^ q }\n\n// Toggle returns p with the rights of q flipped.\nfunc (p Perm) Toggle(q Perm) Perm { return p ^ q }\n\n// String prints the rights as \"rwx\" with '-' for a missing one: Read|Exec → \"r-x\". Other bits are not printed.\nfunc (p Perm) String() string {\n\tb := []byte(\"---\")\n\tfor i, o := range order {\n\t\tif p.Has(o.p) {\n\t\t\tb[i] = o.c\n\t\t}\n\t}\n\treturn string(b)\n}\n\n// Parse reads the text String prints: \"r-x\" → Read|Exec.\nfunc Parse(s string) (Perm, error) {\n\tif len(s) != 3 {\n\t\treturn 0, fmt.Errorf(\"parse %q: %w\", s, ErrBadPerm)\n\t}\n\tvar p Perm\n\tfor i, o := range order {\n\t\tswitch s[i] {\n\t\tcase o.c:\n\t\t\tp |= o.p\n\t\tcase '-':\n\t\tdefault:\n\t\t\treturn 0, fmt.Errorf(\"parse %q: position %d: %w\", s, i, ErrBadPerm)\n\t\t}\n\t}\n\treturn p, nil\n}"
      }
    }
  },
  {
    "id": "p-bitset",
    "code": "W3-2",
    "week": 3,
    "title": "Битовое множество на []uint64",
    "titleEN": "A bit set on []uint64",
    "goalRU": "Множество неотрицательных чисел, где число i — бит i&63 в слове i>>6: добавить, проверить, удалить, посчитать через math/bits, объединить и перечислить по возрастанию.",
    "contractRU": [
      "Нулевое значение Set — пустое множество, готовое к работе; число i хранится битом i&63 в слове i>>6 среза words.",
      "Add(i) добавляет i и при необходимости удлиняет срез; повторный Add ничего не меняет; отрицательный i — паника.",
      "Has(i) — false для отрицательного i и для числа за последним словом; Remove(i) убирает i, а для отсутствующего, отрицательного или лежащего за последним словом числа ничего не делает. Ни Has, ни Remove не паникуют.",
      "Len — число элементов (bits.OnesCount64 по словам); Elems — элементы по возрастанию: после Add 130, 5, 64, 0, 63, 129 — [0 5 63 64 129 130].",
      "Union(t) добавляет в s все элементы t, даже если t длиннее; t не меняется и не делит слова с s."
    ],
    "contractEN": [
      "The zero value of Set is an empty set ready to use; number i is stored as bit i&63 of word i>>6 of the words slice.",
      "Add(i) puts i in and grows the slice when needed; adding again changes nothing; a negative i panics.",
      "Has(i) is false for a negative i and for a number beyond the last word; Remove(i) takes i out and does nothing for an absent, negative or too large number. Neither Has nor Remove panics.",
      "Len is the number of elements (bits.OnesCount64 over the words); Elems returns the elements in ascending order: after Add 130, 5, 64, 0, 63, 129 it is [0 5 63 64 129 130].",
      "Union(t) adds every element of t to s, even when t is longer; t does not change and shares no words with s."
    ],
    "planTasks": [
      "w3-wed-5"
    ],
    "links": [
      "c73"
    ],
    "hints": [
      "Слово — i >> 6 (деление на 64), бит в слове — i & 63 (остаток); бит ставит s.words[w] |= 1 << (i & 63).",
      "Elems: пока слово не ноль, bits.TrailingZeros64(w) даёт номер младшего единичного бита, а w &= w - 1 его снимает.",
      "Union: сначала дорасти s до длины t, потом OR по словам; append копирует значения, поэтому слова t не станут общими."
    ],
    "talkEN": "A bit set stores number i as one bit: word i shifted right by six, bit i and sixty-three. Add grows the slice when needed and sets the bit with OR; Remove clears it with AND NOT, so removing an absent number does nothing. Has is a mask test and returns false beyond the slice instead of panicking. Len sums bits.OnesCount64 over the words, and Elems walks each word with TrailingZeros64 and clears the lowest bit with w and w minus one. It costs one bit per possible number instead of a map entry per element.",
    "pitfalls": [
      "Маска i & 31 вместо i & 63 → числа 32–63 попадают не в свои биты.",
      "Remove через ^= → удаление отсутствующего числа его добавляет.",
      "Has без проверки длины → паника на числе за последним словом.",
      "Union без роста s → элементы t за длиной s пропадают."
    ],
    "followUps": [
      "Добавь Intersect и Difference: какой оператор нужен для каждой и что делать с разной длиной?",
      "Сравни память: Set с числами до миллиона и map[int]struct{} с теми же числами — посчитай и проверь через runtime.MemStats.",
      "Сделай Set безопасным для нескольких горутин: где хватит мьютекса, а где можно atomic.Uint64 на слово?"
    ],
    "fixture": "docs/verification/fixtures/practice/bitset",
    "files": {
      "starter": {
        "name": "bitset.go",
        "code": "// Package bitset: practice task W3-2. Replace each TODO with your solution.\npackage bitset\n\n// Set is a set of non-negative integers, one bit per number: i is bit i&63 of word i>>6.\n// The zero value is an empty set, ready to use.\ntype Set struct {\n\twords []uint64\n}\n\n// Add puts i into the set; a negative i panics, like an index out of range.\nfunc (s *Set) Add(i int) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Has reports whether i is in the set; a negative i or one beyond the last word is simply absent.\nfunc (s *Set) Has(i int) bool {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Remove takes i out of the set; an absent, negative or too large i is left alone, without a panic.\nfunc (s *Set) Remove(i int) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Len returns the number of elements.\nfunc (s *Set) Len() int {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Union adds every element of t to s; t does not change.\nfunc (s *Set) Union(t *Set) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Elems returns the elements in ascending order.\nfunc (s *Set) Elems() []int {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "bitset_test.go",
        "code": "package bitset\n\nimport (\n\t\"slices\"\n\t\"testing\"\n)\n\nfunc TestZeroValueIsEmpty(t *testing.T) {\n\tvar s Set\n\tif s.Len() != 0 || s.Has(0) || len(s.Elems()) != 0 {\n\t\tt.Fatalf(\"zero Set: Len=%d Has(0)=%v Elems=%v, want an empty set\", s.Len(), s.Has(0), s.Elems())\n\t}\n}\n\nfunc TestAddHas(t *testing.T) {\n\tvar s Set\n\tin := []int{0, 1, 31, 32, 63, 64, 65, 127, 128, 1000}\n\tfor _, i := range in {\n\t\ts.Add(i)\n\t}\n\tfor _, i := range in {\n\t\tif !s.Has(i) {\n\t\t\tt.Errorf(\"Has(%d) = false after Add(%d)\", i, i)\n\t\t}\n\t}\n\tfor _, i := range []int{2, 30, 33, 62, 66, 126, 129, 999, 1001, 5000, -1} {\n\t\tif s.Has(i) {\n\t\t\tt.Errorf(\"Has(%d) = true, it was never added\", i)\n\t\t}\n\t}\n\tif got := s.Len(); got != len(in) {\n\t\tt.Errorf(\"Len() = %d, want %d\", got, len(in))\n\t}\n}\n\nfunc TestAddTwice(t *testing.T) {\n\tvar s Set\n\ts.Add(70)\n\ts.Add(70)\n\tif s.Len() != 1 || !s.Has(70) {\n\t\tt.Fatalf(\"after Add(70) twice: Len=%d Has(70)=%v, want 1 and true\", s.Len(), s.Has(70))\n\t}\n}\n\nfunc TestRemove(t *testing.T) {\n\tvar s Set\n\tfor _, i := range []int{3, 64, 200} {\n\t\ts.Add(i)\n\t}\n\ts.Remove(64)\n\ts.Remove(5)    // absent: must stay absent\n\ts.Remove(9000) // beyond the last word\n\ts.Remove(-3)\n\tif got, want := s.Elems(), []int{3, 200}; !slices.Equal(got, want) {\n\t\tt.Fatalf(\"Elems() = %v, want %v\", got, want)\n\t}\n\tif s.Has(5) {\n\t\tt.Error(\"Remove(5) of an absent element added it\")\n\t}\n}\n\nfunc TestElemsAscending(t *testing.T) {\n\tvar s Set\n\tfor _, i := range []int{130, 5, 64, 0, 63, 129} {\n\t\ts.Add(i)\n\t}\n\tif got, want := s.Elems(), []int{0, 5, 63, 64, 129, 130}; !slices.Equal(got, want) {\n\t\tt.Fatalf(\"Elems() = %v, want %v\", got, want)\n\t}\n}\n\nfunc TestUnion(t *testing.T) {\n\tvar a, b Set\n\ta.Add(1)\n\ta.Add(70)\n\tb.Add(70)\n\tb.Add(300) // b is longer than a\n\ta.Union(&b)\n\tif got, want := a.Elems(), []int{1, 70, 300}; !slices.Equal(got, want) {\n\t\tt.Fatalf(\"after Union: Elems() = %v, want %v\", got, want)\n\t}\n\tif got, want := b.Elems(), []int{70, 300}; !slices.Equal(got, want) {\n\t\tt.Fatalf(\"Union changed its argument: Elems() = %v, want %v\", got, want)\n\t}\n\ta.Add(301)\n\tif b.Has(301) {\n\t\tt.Fatal(\"a and b share words after Union\")\n\t}\n}\n\nfunc TestAddNegativePanics(t *testing.T) {\n\tdefer func() {\n\t\tif recover() == nil {\n\t\t\tt.Fatal(\"Add(-1) did not panic\")\n\t\t}\n\t}()\n\tvar s Set\n\ts.Add(-1)\n}"
      },
      "solution": {
        "name": "bitset.go",
        "code": "// Package bitset is the reference solution for practice task W3-2.\npackage bitset\n\nimport (\n\t\"fmt\"\n\t\"math/bits\"\n)\n\n// Set is a set of non-negative integers, one bit per number: i is bit i&63 of word i>>6.\n// The zero value is an empty set, ready to use.\ntype Set struct {\n\twords []uint64\n}\n\n// Add puts i into the set; a negative i panics, like an index out of range.\nfunc (s *Set) Add(i int) {\n\tif i < 0 {\n\t\tpanic(fmt.Sprintf(\"bitset: negative element %d\", i))\n\t}\n\tw := i >> 6\n\tfor len(s.words) <= w {\n\t\ts.words = append(s.words, 0)\n\t}\n\ts.words[w] |= 1 << (i & 63)\n}\n\n// Has reports whether i is in the set; a negative i or one beyond the last word is simply absent.\nfunc (s *Set) Has(i int) bool {\n\tif i < 0 || i>>6 >= len(s.words) {\n\t\treturn false\n\t}\n\treturn s.words[i>>6]&(1<<(i&63)) != 0\n}\n\n// Remove takes i out of the set; an absent, negative or too large i is left alone, without a panic.\nfunc (s *Set) Remove(i int) {\n\tif i < 0 || i>>6 >= len(s.words) {\n\t\treturn\n\t}\n\ts.words[i>>6] &^= 1 << (i & 63)\n}\n\n// Len returns the number of elements.\nfunc (s *Set) Len() int {\n\tn := 0\n\tfor _, w := range s.words {\n\t\tn += bits.OnesCount64(w)\n\t}\n\treturn n\n}\n\n// Union adds every element of t to s; t does not change.\nfunc (s *Set) Union(t *Set) {\n\tfor len(s.words) < len(t.words) {\n\t\ts.words = append(s.words, 0)\n\t}\n\tfor i, w := range t.words {\n\t\ts.words[i] |= w\n\t}\n}\n\n// Elems returns the elements in ascending order.\nfunc (s *Set) Elems() []int {\n\tvar out []int\n\tfor wi, w := range s.words {\n\t\tfor w != 0 {\n\t\t\tout = append(out, wi<<6+bits.TrailingZeros64(w))\n\t\t\tw &= w - 1 // clear the lowest set bit\n\t\t}\n\t}\n\treturn out\n}"
      }
    }
  },
  {
    "id": "p-allocate",
    "code": "W3-3",
    "week": 3,
    "title": "Money.Allocate: раздел без потери цента",
    "titleEN": "Money.Allocate without losing a cent",
    "goalRU": "Разделить сумму на n частей так, чтобы части в сумме давали ровно исходную, отличались не больше чем на минорную единицу, а лишние центы достались первым частям; вариация W1-1 на закрепление.",
    "contractRU": [
      "Money{Minor int64, Currency string}, как в W1-1; Allocate(n) возвращает n частей той же валюты.",
      "Сумма частей равна m.Minor ровно, части отличаются не больше чем на 1, лишние единицы — первым частям: 10.00 EUR на 3 — 3.34, 3.33, 3.33; 0.02 на 3 — 0.01, 0.01, 0.00.",
      "Отрицательная сумма делится так же, со своим знаком: −10.00 на 3 — −3.34, −3.33, −3.33.",
      "Никакого float64: math.MaxInt64 на 2 — 4611686018427387904 и 4611686018427387903.",
      "n ≤ 0 — nil и ошибка, которая оборачивает ErrBadParts через %w; в её тексте — «into N parts» с этим n."
    ],
    "contractEN": [
      "Money{Minor int64, Currency string}, as in W1-1; Allocate(n) returns n parts in the same currency.",
      "The parts add up to m.Minor exactly, differ by at most 1, and the extra units go to the first parts: 10.00 EUR into 3 is 3.34, 3.33, 3.33; 0.02 into 3 is 0.01, 0.01, 0.00.",
      "A negative amount splits the same way, with its sign: −10.00 into 3 is −3.34, −3.33, −3.33.",
      "No float64: math.MaxInt64 into 2 is 4611686018427387904 and 4611686018427387903.",
      "n ≤ 0 returns nil and an error that wraps ErrBadParts with %w; its text says \"into N parts\" with that n."
    ],
    "planTasks": [
      "w3-thu-6"
    ],
    "links": [
      "c39"
    ],
    "hints": [
      "Целая часть и остаток: q, r := m.Minor / int64(n), m.Minor % int64(n). В Go деление отбрасывает дробь к нулю, и у остатка знак делимого: −1000 % 3 = −1.",
      "Первые |r| частей получают q ± 1: +1 для положительной суммы, −1 для отрицательной.",
      "Инвариант проверь циклом в тесте: для набора сумм и n от 1 до 12 части складываются ровно и отличаются не больше чем на 1."
    ],
    "talkEN": "Splitting money must not lose or invent a cent, so I work in integer minor units. I take the quotient and the remainder of the amount divided by n; Go truncates toward zero, so the remainder has the sign of the amount. Every part gets the quotient, and the first parts get one extra unit each, with the sign of the amount, until the remainder is used up. A test loops over many amounts and part counts and checks the invariant: the parts add up exactly and differ by at most one.",
    "pitfalls": [
      "float64 → на больших суммах части не складываются в исходную.",
      "Весь остаток последней части → она больше остальных на r, а не на 1.",
      "Отрицательный остаток не обработан → части не складываются в отрицательную сумму.",
      "n = 0 не проверен → деление на ноль, паника."
    ],
    "followUps": [
      "Раздели по долям, например 70/30 или 1:2:3: Allocate([]int{70, 30}) — как раздать остаток, чтобы сумма сошлась?",
      "Кому отдавать лишний цент — первым частям или по кругу между вызовами? Где это важно: комиссии, налоги?",
      "Добавь Money.Add из вариации недели 1 и проверь в тесте: сумма частей через Add даёт исходную сумму."
    ],
    "fixture": "docs/verification/fixtures/practice/allocate",
    "files": {
      "starter": {
        "name": "allocate.go",
        "code": "// Package allocate: practice task W3-3. Replace the TODO with your solution.\npackage allocate\n\nimport \"errors\"\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// ErrBadParts is wrapped by Allocate when n is not positive.\nvar ErrBadParts = errors.New(\"number of parts must be positive\")\n\n// Allocate splits m into n parts that add up to m exactly. Parts differ by at most one minor unit, and the first\n// parts get the extra units: 10.00 EUR into 3 → 3.34, 3.33, 3.33. A negative amount splits the same way with its sign.\n// n ≤ 0 — nil and an error that wraps ErrBadParts; its text says \"into N parts\" with that n.\nfunc (m Money) Allocate(n int) ([]Money, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "allocate_test.go",
        "code": "package allocate\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"math\"\n\t\"slices\"\n\t\"strings\"\n\t\"testing\"\n)\n\nfunc minors(parts []Money) []int64 {\n\tout := make([]int64, len(parts))\n\tfor i, p := range parts {\n\t\tout[i] = p.Minor\n\t}\n\treturn out\n}\n\nfunc TestAllocate(t *testing.T) {\n\ttests := []struct {\n\t\tname  string\n\t\tminor int64\n\t\tn     int\n\t\twant  []int64\n\t}{\n\t\t{\"10.00 into 3: the first part gets the extra cent\", 1000, 3, []int64{334, 333, 333}},\n\t\t{\"10.01 into 4\", 1001, 4, []int64{251, 250, 250, 250}},\n\t\t{\"10.01 into 3: two extra cents, first two parts\", 1001, 3, []int64{334, 334, 333}},\n\t\t{\"one part\", 1000, 1, []int64{1000}},\n\t\t{\"fewer cents than parts\", 2, 3, []int64{1, 1, 0}},\n\t\t{\"zero\", 0, 3, []int64{0, 0, 0}},\n\t\t{\"negative, extra cent first\", -1000, 3, []int64{-334, -333, -333}},\n\t\t{\"negative, fewer cents than parts\", -2, 3, []int64{-1, -1, 0}},\n\t\t{\"largest int64 in two\", math.MaxInt64, 2, []int64{4611686018427387904, 4611686018427387903}},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tparts, err := Money{tt.minor, \"EUR\"}.Allocate(tt.n)\n\t\t\tif err != nil {\n\t\t\t\tt.Fatalf(\"Allocate(%d) error = %v\", tt.n, err)\n\t\t\t}\n\t\t\tif got := minors(parts); !slices.Equal(got, tt.want) {\n\t\t\t\tt.Errorf(\"Money{%d}.Allocate(%d) = %v, want %v\", tt.minor, tt.n, got, tt.want)\n\t\t\t}\n\t\t})\n\t}\n}\n\n// For many amounts and part counts: the parts add up exactly, differ by at most one, keep the currency.\nfunc TestAllocateInvariants(t *testing.T) {\n\tfor _, minor := range []int64{0, 1, 7, 99, 1000, 123457, -1, -99, -123457, math.MaxInt64, -math.MaxInt64} {\n\t\tfor n := 1; n <= 12; n++ {\n\t\t\tparts, err := Money{minor, \"JPY\"}.Allocate(n)\n\t\t\tif err != nil || len(parts) != n {\n\t\t\t\tt.Fatalf(\"Allocate(%d) of %d: %d parts, %v\", n, minor, len(parts), err)\n\t\t\t}\n\t\t\tvar sum int64\n\t\t\tfor _, p := range parts {\n\t\t\t\tsum += p.Minor\n\t\t\t\tif p.Currency != \"JPY\" {\n\t\t\t\t\tt.Fatalf(\"part has currency %q, want JPY\", p.Currency)\n\t\t\t\t}\n\t\t\t}\n\t\t\tif sum != minor {\n\t\t\t\tt.Fatalf(\"Allocate(%d) of %d: parts %v add up to %d\", n, minor, minors(parts), sum)\n\t\t\t}\n\t\t\tlo, hi := slices.Min(minors(parts)), slices.Max(minors(parts))\n\t\t\tif hi-lo > 1 {\n\t\t\t\tt.Fatalf(\"Allocate(%d) of %d: parts %v differ by more than one\", n, minor, minors(parts))\n\t\t\t}\n\t\t}\n\t}\n}\n\nfunc TestAllocateBadParts(t *testing.T) {\n\tfor _, n := range []int{0, -2} {\n\t\tparts, err := Money{1000, \"EUR\"}.Allocate(n)\n\t\tif !errors.Is(err, ErrBadParts) || parts != nil {\n\t\t\tt.Fatalf(\"Allocate(%d) = %v, %v, want nil and an error that wraps ErrBadParts\", n, parts, err)\n\t\t}\n\t\tif want := fmt.Sprintf(\"into %d parts\", n); !strings.Contains(err.Error(), want) {\n\t\t\tt.Errorf(\"error %q does not say the number of parts\", err)\n\t\t}\n\t}\n}"
      },
      "solution": {
        "name": "allocate.go",
        "code": "// Package allocate is the reference solution for practice task W3-3.\npackage allocate\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n)\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\n// ErrBadParts is wrapped by Allocate when n is not positive.\nvar ErrBadParts = errors.New(\"number of parts must be positive\")\n\n// Allocate splits m into n parts that add up to m exactly. Parts differ by at most one minor unit, and the first\n// parts get the extra units: 10.00 EUR into 3 → 3.34, 3.33, 3.33. A negative amount splits the same way with its sign.\nfunc (m Money) Allocate(n int) ([]Money, error) {\n\tif n <= 0 {\n\t\treturn nil, fmt.Errorf(\"allocate %d %s into %d parts: %w\", m.Minor, m.Currency, n, ErrBadParts)\n\t}\n\tq, r := m.Minor/int64(n), m.Minor%int64(n) // Go truncates toward zero: r has the sign of m.Minor\n\textra := int64(1)\n\tif r < 0 {\n\t\textra, r = -1, -r\n\t}\n\tparts := make([]Money, n)\n\tfor i := range parts {\n\t\tparts[i] = Money{Minor: q, Currency: m.Currency}\n\t\tif int64(i) < r {\n\t\t\tparts[i].Minor += extra\n\t\t}\n\t}\n\treturn parts, nil\n}"
      }
    }
  },
  {
    "id": "p-overflow",
    "code": "W3-4",
    "week": 3,
    "title": "Money.Add и Mul без переполнения",
    "titleEN": "Money.Add and Mul without overflow",
    "goalRU": "Складывать и умножать суммы в int64 так, чтобы переполнение давало ошибку ErrOverflow, а не тихо перевёрнутое число: проверка — до операции, умножение — через полный 128-битный результат.",
    "contractRU": [
      "Money{Minor int64, Currency string}, как в W1-1; допустимые суммы — от −math.MaxInt64 до math.MaxInt64: у math.MinInt64 нет положительной пары, поэтому результат, равный ему, — тоже переполнение. Операнды считаются допустимыми и не проверяются.",
      "Add(o) складывает суммы одной валюты; разные валюты — нулевая Money и ошибка с ErrCurrencyMismatch, а не ErrOverflow.",
      "Результат вне диапазона — нулевая Money и ошибка, которая оборачивает ErrOverflow через %w и называет операнды.",
      "Mul(k) умножает на целое k; знак — по правилам умножения, 0 на что угодно — 0.",
      "Проверка по знаку результата не годится: 2^62 × 4 после переполнения даёт 0, а 5 × (2^62 + 1) — положительное число."
    ],
    "contractEN": [
      "Money{Minor int64, Currency string}, as in W1-1; valid amounts run from −math.MaxInt64 to math.MaxInt64: math.MinInt64 has no positive counterpart, so a result equal to it is an overflow too. The operands are assumed valid and are not checked.",
      "Add(o) adds amounts of one currency; different currencies give the zero Money and an error with ErrCurrencyMismatch, not ErrOverflow.",
      "A result out of range gives the zero Money and an error that wraps ErrOverflow with %w and names the operands.",
      "Mul(k) multiplies by an integer k; the sign follows the rules of multiplication, and 0 times anything is 0.",
      "Checking the sign of the result is not enough: after overflow 2^62 × 4 is 0, and 5 × (2^62 + 1) is positive."
    ],
    "planTasks": [
      "w3-sat-15"
    ],
    "links": [
      "q56",
      "q57",
      "c39"
    ],
    "hints": [
      "Сложение проверь до операции: при b > 0 переполнение, если a > MaxInt64 − b; при b < 0 — если a < −MaxInt64 − b. Эти выражения сами не переполняются.",
      "Умножение: перемножь модули через bits.Mul64 — старшее слово hi ≠ 0 или младшее lo > MaxInt64 означает переполнение; знак поставь потом.",
      "Модуль math.MinInt64 как uint64 — это 1<<63: uint64(-x) даёт его верно, хотя −x в int64 переполняется."
    ],
    "talkEN": "Signed overflow in Go is not an error: the result silently wraps around, so I check before the operation. For Add, with b positive the sum overflows when a is greater than MaxInt64 minus b, and with b negative when a is less than minus MaxInt64 minus b; neither expression can overflow itself. For Mul I multiply the magnitudes with bits.Mul64, which returns the full 128-bit product: a non-zero high word or a low word above MaxInt64 is an overflow. Checking the sign of the result is not enough, because a wrapped product can be zero or positive. I keep amounts symmetric and treat MinInt64 as out of range, as in W1-1.",
    "pitfalls": [
      "Проверка после операции по знаку → 2^62 × 4 = 0 и 5 × (2^62 + 1) > 0 проходят как верные.",
      "Проверка r/a == k → не видит math.MinInt64: −2^62 × 2 даёт ровно его.",
      "Граница math.MinInt64 вместо −math.MaxInt64 → результат, который нельзя напечатать (W1-1) и у которого нет модуля в int64.",
      "Ошибка без %w → errors.Is(err, ErrOverflow) ложно."
    ],
    "followUps": [
      "Как проверить умножение без math/bits — делением, и где там ловушка с −1 и math.MinInt64?",
      "Почему бы не хранить все деньги в math/big — сколько это стоит?",
      "Как сделать Allocate из W3-3 с весами 70/30 без переполнения — bits.Mul64 и bits.Div64."
    ],
    "fixture": "docs/verification/fixtures/practice/overflow",
    "files": {
      "starter": {
        "name": "overflow.go",
        "code": "// Package overflow: practice task W3-4. Replace each TODO with your solution.\npackage overflow\n\nimport \"errors\"\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1. Amounts live in\n// [-math.MaxInt64, math.MaxInt64]: math.MinInt64 has no positive counterpart (W1-1), so a result\n// equal to it is an overflow too. The operands are assumed valid and are not checked.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\nvar (\n\tErrOverflow         = errors.New(\"amount out of range\")\n\tErrCurrencyMismatch = errors.New(\"currency mismatch\")\n)\n\n// Add returns m + o. Different currencies — an error that wraps ErrCurrencyMismatch; a result out of\n// range — an error that wraps ErrOverflow. On any error the result is the zero Money.\nfunc (m Money) Add(o Money) (Money, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Mul returns m * k in the same currency; a result out of range — an error that wraps ErrOverflow\n// and the zero Money.\nfunc (m Money) Mul(k int64) (Money, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "overflow_test.go",
        "code": "package overflow\n\nimport (\n\t\"errors\"\n\t\"math\"\n\t\"testing\"\n)\n\nfunc TestAdd(t *testing.T) {\n\ttests := []struct {\n\t\tname string\n\t\ta, b int64\n\t\twant int64\n\t}{\n\t\t{\"plain\", 1250, 250, 1500},\n\t\t{\"negative\", -1250, 250, -1000},\n\t\t{\"up to the maximum\", math.MaxInt64 - 1, 1, math.MaxInt64},\n\t\t{\"down to the minimum\", -math.MaxInt64 + 1, -1, -math.MaxInt64},\n\t\t{\"large opposite signs\", math.MaxInt64, -math.MaxInt64, 0},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tgot, err := Money{tt.a, \"EUR\"}.Add(Money{tt.b, \"EUR\"})\n\t\t\tif err != nil {\n\t\t\t\tt.Fatalf(\"%d + %d: unexpected error %v\", tt.a, tt.b, err)\n\t\t\t}\n\t\t\tif got != (Money{tt.want, \"EUR\"}) {\n\t\t\t\tt.Errorf(\"%d + %d = %+v, want %d EUR\", tt.a, tt.b, got, tt.want)\n\t\t\t}\n\t\t})\n\t}\n}\n\nfunc TestAddOverflow(t *testing.T) {\n\ttests := []struct {\n\t\tname string\n\t\ta, b int64\n\t}{\n\t\t{\"past the maximum\", math.MaxInt64, 1},\n\t\t{\"two large positives\", math.MaxInt64 / 2, math.MaxInt64/2 + 2},\n\t\t{\"past the minimum\", -math.MaxInt64, -2},\n\t\t// -MaxInt64 - 1 is math.MinInt64: it fits in int64 but has no positive counterpart, so it is out of range.\n\t\t{\"exactly math.MinInt64\", -math.MaxInt64, -1},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tgot, err := Money{tt.a, \"EUR\"}.Add(Money{tt.b, \"EUR\"})\n\t\t\tif !errors.Is(err, ErrOverflow) {\n\t\t\t\tt.Fatalf(\"%d + %d = %+v, %v; want an error that wraps ErrOverflow\", tt.a, tt.b, got, err)\n\t\t\t}\n\t\t\tif err == ErrOverflow {\n\t\t\t\tt.Fatal(\"the error has no context: wrap ErrOverflow with %w and name the operands\")\n\t\t\t}\n\t\t\tif got != (Money{}) {\n\t\t\t\tt.Errorf(\"on overflow Add returned %+v, want the zero Money\", got)\n\t\t\t}\n\t\t})\n\t}\n}\n\nfunc TestAddCurrencyMismatch(t *testing.T) {\n\tgot, err := Money{100, \"EUR\"}.Add(Money{100, \"USD\"})\n\tif !errors.Is(err, ErrCurrencyMismatch) || errors.Is(err, ErrOverflow) {\n\t\tt.Fatalf(\"EUR + USD error = %v, want ErrCurrencyMismatch and not ErrOverflow\", err)\n\t}\n\tif got != (Money{}) {\n\t\tt.Errorf(\"EUR + USD returned %+v, want the zero Money together with the error\", got)\n\t}\n}\n\nfunc TestMul(t *testing.T) {\n\ttests := []struct {\n\t\tname string\n\t\ta, k int64\n\t\twant int64\n\t}{\n\t\t{\"plain\", 1250, 3, 3750},\n\t\t{\"negative amount\", -1250, 3, -3750},\n\t\t{\"negative factor\", 1250, -2, -2500},\n\t\t{\"both negative\", -1250, -2, 2500},\n\t\t{\"zero by the most negative factor\", 0, math.MinInt64, 0},\n\t\t{\"maximum by one\", math.MaxInt64, 1, math.MaxInt64},\n\t\t{\"maximum by minus one\", math.MaxInt64, -1, -math.MaxInt64},\n\t\t{\"minimum by minus one\", -math.MaxInt64, -1, math.MaxInt64},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tgot, err := Money{tt.a, \"JPY\"}.Mul(tt.k)\n\t\t\tif err != nil {\n\t\t\t\tt.Fatalf(\"%d * %d: unexpected error %v\", tt.a, tt.k, err)\n\t\t\t}\n\t\t\tif got != (Money{tt.want, \"JPY\"}) {\n\t\t\t\tt.Errorf(\"%d * %d = %+v, want %d JPY\", tt.a, tt.k, got, tt.want)\n\t\t\t}\n\t\t})\n\t}\n}\n\nfunc TestMulOverflow(t *testing.T) {\n\ttests := []struct {\n\t\tname string\n\t\ta, k int64\n\t}{\n\t\t{\"wraps to negative\", 1 << 62, 2},\n\t\t// The wrapped product is 0 or positive here, so checking the sign of a*k is not enough.\n\t\t{\"wraps to zero\", 1 << 62, 4},\n\t\t{\"wraps to zero, both 2^32\", 1 << 32, 1 << 32},\n\t\t{\"wraps to positive\", 5, 1<<62 + 1},\n\t\t{\"just past the maximum\", 3037000500, 3037000500},\n\t\t// math.MinInt64 is out of range (see Money): r/a == k does not notice it.\n\t\t{\"exactly math.MinInt64\", -(1 << 62), 2},\n\t\t{\"one by the most negative factor\", 1, math.MinInt64},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tgot, err := Money{tt.a, \"EUR\"}.Mul(tt.k)\n\t\t\tif !errors.Is(err, ErrOverflow) {\n\t\t\t\tt.Fatalf(\"%d * %d = %+v, %v; want an error that wraps ErrOverflow\", tt.a, tt.k, got, err)\n\t\t\t}\n\t\t\tif err == ErrOverflow {\n\t\t\t\tt.Fatal(\"the error has no context: wrap ErrOverflow with %w and name the operands\")\n\t\t\t}\n\t\t\tif got != (Money{}) {\n\t\t\t\tt.Errorf(\"on overflow Mul returned %+v, want the zero Money\", got)\n\t\t\t}\n\t\t})\n\t}\n}"
      },
      "solution": {
        "name": "overflow.go",
        "code": "// Package overflow is the reference solution for practice task W3-4.\npackage overflow\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"math\"\n\t\"math/bits\"\n)\n\n// Money is an amount in minor units plus an ISO currency code, as in W1-1. Amounts live in\n// [-math.MaxInt64, math.MaxInt64]: math.MinInt64 has no positive counterpart (W1-1), so a result\n// equal to it is an overflow too. The operands are assumed valid and are not checked.\ntype Money struct {\n\tMinor    int64\n\tCurrency string\n}\n\nvar (\n\tErrOverflow         = errors.New(\"amount out of range\")\n\tErrCurrencyMismatch = errors.New(\"currency mismatch\")\n)\n\n// Add returns m + o. The check runs before the addition: a+b itself would wrap around silently.\nfunc (m Money) Add(o Money) (Money, error) {\n\tif m.Currency != o.Currency {\n\t\treturn Money{}, fmt.Errorf(\"add %s to %s: %w\", o.Currency, m.Currency, ErrCurrencyMismatch)\n\t}\n\ta, b := m.Minor, o.Minor\n\tif (b > 0 && a > math.MaxInt64-b) || (b < 0 && a < -math.MaxInt64-b) {\n\t\treturn Money{}, fmt.Errorf(\"add %d to %d: %w\", b, a, ErrOverflow)\n\t}\n\treturn Money{Minor: a + b, Currency: m.Currency}, nil\n}\n\n// Mul returns m * k. bits.Mul64 gives the full 128-bit product of the magnitudes,\n// so an overflow cannot hide behind a wrapped result that happens to look plausible.\nfunc (m Money) Mul(k int64) (Money, error) {\n\thi, lo := bits.Mul64(magnitude(m.Minor), magnitude(k))\n\tif hi != 0 || lo > math.MaxInt64 {\n\t\treturn Money{}, fmt.Errorf(\"multiply %d by %d: %w\", m.Minor, k, ErrOverflow)\n\t}\n\tr := int64(lo)\n\tif (m.Minor < 0) != (k < 0) {\n\t\tr = -r\n\t}\n\treturn Money{Minor: r, Currency: m.Currency}, nil\n}\n\n// magnitude is |x| as uint64; for math.MinInt64 it is 1<<63, which int64 cannot hold.\nfunc magnitude(x int64) uint64 {\n\tif x < 0 {\n\t\treturn uint64(-x)\n\t}\n\treturn uint64(x)\n}"
      }
    }
  },
  {
    "id": "p-removeslice",
    "code": "W4-1",
    "week": 4,
    "title": "Remove: на месте и с копией",
    "titleEN": "Remove in place or with a copy",
    "goalRU": "Удалить элемент из среза двумя способами и тестом показать, что удаление на месте меняет массив вызывающего.",
    "contractRU": [
      "RemoveInPlace(s, i) возвращает срез без s[i], сдвигая хвост в том же массиве; исходный срез вызывающего после этого — [1 3 4 4] для [1 2 3 4] и i = 1.",
      "RemoveCopy(s, i) возвращает новый срез; исходный не меняется, и запись в результат его не задевает.",
      "Удаление единственного и последнего элемента работает в обеих версиях.",
      "Тест фиксирует поведение slices.Delete: с Go 1.22 хвост после новой длины обнуляется — [1 3 4 0]."
    ],
    "contractEN": [
      "RemoveInPlace(s, i) returns the slice without s[i] by shifting the tail inside the same array; the caller's original slice then reads [1 3 4 4] for [1 2 3 4] and i = 1.",
      "RemoveCopy(s, i) returns a new slice; the original stays the same, and writing to the result does not touch it.",
      "Removing the only element and the last element works in both versions.",
      "A test pins down slices.Delete: since Go 1.22 it zeroes the elements past the new length, giving [1 3 4 0]."
    ],
    "planTasks": [
      "w4-tue-4"
    ],
    "links": [
      "c29",
      "q6"
    ],
    "hints": [
      "append(s[:i], s[i+1:]...) пишет в тот же массив: у s[:i] хватает ёмкости.",
      "Для независимой копии выдели новый массив: make([]int, 0, len(s)-1), затем два append.",
      "Почему исходный срез оканчивается на 4 4? Его длина не изменилась, а последний элемент никто не перезаписал."
    ],
    "talkEN": "A slice element can be removed in place or with a copy. Removing with append(s[:i], s[i+1:]...) is cheap because it shifts the tail inside the same backing array, but the caller's slice shares that array, so it now sees shifted values and a stale duplicate at the end. If the caller's data must stay intact, I allocate a new slice and copy the two parts. slices.Delete also works in place, and since Go 1.22 it zeroes the tail, which helps the garbage collector when elements are pointers.",
    "pitfalls": [
      "Считать, что append(s[:i], s[i+1:]...) создаёт новый срез → порча данных вызывающего.",
      "Забыть, что длина исходного среза не меняется → «лишний» последний элемент.",
      "Удаление из среза указателей без обнуления хвоста → объекты удерживаются в памяти (до Go 1.22 для slices.Delete)."
    ],
    "followUps": [
      "Удали все элементы, подходящие под условие, за один проход без лишних выделений (slices.DeleteFunc).",
      "Сделай Remove обобщённым: func Remove[T any](s []T, i int) []T.",
      "Что изменится, если вызывающий передал s[:2:2]?"
    ],
    "fixture": "docs/verification/fixtures/practice/removeslice",
    "files": {
      "starter": {
        "name": "removeslice.go",
        "code": "// Package removeslice: practice task W4-1. Replace each TODO with your solution.\npackage removeslice\n\n// RemoveInPlace removes s[i] by shifting the tail left inside the same backing array.\nfunc RemoveInPlace(s []int, i int) []int {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// RemoveCopy returns a new slice without s[i] and leaves s untouched.\nfunc RemoveCopy(s []int, i int) []int {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "removeslice_test.go",
        "code": "package removeslice\n\nimport (\n\t\"slices\"\n\t\"testing\"\n)\n\nfunc TestRemoveInPlaceChangesCallerArray(t *testing.T) {\n\torig := []int{1, 2, 3, 4}\n\tgot := RemoveInPlace(orig, 1)\n\tif !slices.Equal(got, []int{1, 3, 4}) {\n\t\tt.Fatalf(\"got %v, want [1 3 4]\", got)\n\t}\n\t// Same backing array: the caller's slice now reads 1 3 4 4.\n\tif !slices.Equal(orig, []int{1, 3, 4, 4}) {\n\t\tt.Fatalf(\"orig = %v, want [1 3 4 4]: in-place removal shifts the shared array\", orig)\n\t}\n}\n\nfunc TestRemoveCopyKeepsCallerArray(t *testing.T) {\n\torig := []int{1, 2, 3, 4}\n\tgot := RemoveCopy(orig, 1)\n\tif !slices.Equal(got, []int{1, 3, 4}) {\n\t\tt.Fatalf(\"got %v, want [1 3 4]\", got)\n\t}\n\tif !slices.Equal(orig, []int{1, 2, 3, 4}) {\n\t\tt.Fatalf(\"orig changed to %v\", orig)\n\t}\n\tgot[0] = 100\n\tif orig[0] != 1 {\n\t\tt.Fatal(\"result shares memory with the original\")\n\t}\n}\n\nfunc TestEdges(t *testing.T) {\n\tfor _, remove := range []func([]int, int) []int{RemoveInPlace, RemoveCopy} {\n\t\tif got := remove([]int{7}, 0); len(got) != 0 {\n\t\t\tt.Fatalf(\"removing the only element gave %v\", got)\n\t\t}\n\t\tif got := remove([]int{1, 2, 3}, 2); !slices.Equal(got, []int{1, 2}) {\n\t\t\tt.Fatalf(\"removing the last element gave %v\", got)\n\t\t}\n\t}\n}\n\n// slices.Delete (Go 1.21) works in place too; since Go 1.22 it also zeroes the\n// elements past the new length, so the stale duplicate is gone.\nfunc TestSlicesDeleteZeroesTail(t *testing.T) {\n\torig := []int{1, 2, 3, 4}\n\tgot := slices.Delete(orig, 1, 2)\n\tif !slices.Equal(got, []int{1, 3, 4}) || !slices.Equal(orig, []int{1, 3, 4, 0}) {\n\t\tt.Fatalf(\"got %v, orig %v; want [1 3 4] and [1 3 4 0]\", got, orig)\n\t}\n}"
      },
      "solution": {
        "name": "removeslice.go",
        "code": "// Package removeslice is the reference solution for practice task W4-1.\npackage removeslice\n\n// RemoveInPlace removes s[i] by shifting the tail left inside the same backing\n// array. It is cheap, but the caller's slice changes: its elements move and its\n// last element is left as a duplicate.\nfunc RemoveInPlace(s []int, i int) []int {\n\treturn append(s[:i], s[i+1:]...)\n}\n\n// RemoveCopy returns a new slice without s[i] and leaves s untouched.\nfunc RemoveCopy(s []int, i int) []int {\n\tout := make([]int, 0, len(s)-1)\n\tout = append(out, s[:i]...)\n\treturn append(out, s[i+1:]...)\n}"
      }
    }
  },
  {
    "id": "p-generics",
    "code": "W4-2, W4-3",
    "week": 4,
    "title": "Generics: Map, Filter, Reduce, Set и Max против интерфейса",
    "titleEN": "Generic helpers versus an interface",
    "goalRU": "Написать обобщённые Map, Filter, Reduce и Set[T comparable], а затем один и тот же «выбор лучшего» — через параметр типа и через интерфейс.",
    "contractRU": [
      "Map, Filter и Reduce работают для любых типов элементов; для пустого входа Map и Filter возвращают пустой результат, Reduce — начальное значение.",
      "Set[T comparable]: NewSet, Add, Has, Len, Remove, Each; повторный Add не увеличивает Len.",
      "Max[T cmp.Ordered] возвращает наибольший элемент и true, для пустого среза — нулевое значение и false; для type Celsius float64 возвращает Celsius.",
      "Best([]Ranker) выбирает значение с наибольшим Score() среди разных типов в одном срезе; для пустого среза — nil и false."
    ],
    "contractEN": [
      "Map, Filter and Reduce work for any element types; for empty input Map and Filter return an empty result and Reduce returns the initial value.",
      "Set[T comparable]: NewSet, Add, Has, Len, Remove, Each; adding the same value twice does not increase Len.",
      "Max[T cmp.Ordered] returns the largest element and true, and for an empty slice the zero value and false; for type Celsius float64 it returns a Celsius.",
      "Best([]Ranker) picks the value with the highest Score() among different types in one slice; for an empty slice it returns nil and false."
    ],
    "planTasks": [
      "w4-wed-1",
      "w4-wed-2",
      "w4-thu-3"
    ],
    "links": [
      "c42",
      "c40"
    ],
    "hints": [
      "Set хранит map[T]struct{}: пустая структура не занимает места. Ключом map может быть только comparable-тип — отсюда ограничение.",
      "Map[T, U any] — два параметра типа: вход и выход. Reduce[T, A any] — элемент и аккумулятор.",
      "Max сравнивает через < или встроенный max (Go 1.21), поэтому нужен cmp.Ordered, а не any.",
      "Best принимает []Ranker: в одном срезе лежат разные типы, и каждый сам решает, что такое Score."
    ],
    "talkEN": "The task compares generic helpers with an interface. Map, Filter, Reduce and Max are the same algorithm for many types, so type parameters fit: the compiler checks the types and the caller gets its own type back, for example Max of Celsius values returns a Celsius. Set needs a comparable constraint because its elements are map keys. Best is the interface version: the slice holds different types, and each type decides what its score is, chosen at run time. Same algorithm over types means generics; different behaviour behind one method means an interface.",
    "pitfalls": [
      "Max[T any] → не компилируется: для any нет операции <.",
      "Set без NewSet и с nil map внутри → panic при первом Add.",
      "Interface{} вместо параметра типа → приведения типов и потеря проверок компилятора.",
      "Обобщать, когда есть один вызывающий с одним типом → лишняя сложность."
    ],
    "followUps": [
      "Добавь Union и Intersect для Set — что вернуть: новый Set или изменить существующий?",
      "Сравни Each(f func(T)) и All() iter.Seq[T] из W4-5: как остановить обход на первом найденном?",
      "Почему Set[[]int] не компилируется, а Set[[2]int] — да?"
    ],
    "fixture": "docs/verification/fixtures/practice/generics",
    "files": {
      "starter": {
        "name": "generics.go",
        "code": "// Package generics: practice tasks W4-2 and W4-3. Replace each TODO with your solution.\npackage generics\n\nimport \"cmp\"\n\nfunc Map[T, U any](xs []T, f func(T) U) []U { panic(\"TODO\") }\n\nfunc Filter[T any](xs []T, keep func(T) bool) []T { panic(\"TODO\") }\n\n// Reduce folds xs into an accumulator that starts at init.\nfunc Reduce[T, A any](xs []T, init A, f func(A, T) A) A { panic(\"TODO\") }\n\n// Set holds unique values. Why must T be comparable?\ntype Set[T comparable] struct {\n\tm map[T]struct{}\n}\n\nfunc NewSet[T comparable](items ...T) *Set[T] { panic(\"TODO\") }\n\nfunc (s *Set[T]) Add(v T)        { panic(\"TODO\") }\nfunc (s *Set[T]) Has(v T) bool   { panic(\"TODO\") }\nfunc (s *Set[T]) Len() int       { panic(\"TODO\") }\nfunc (s *Set[T]) Remove(v T)     { panic(\"TODO\") }\nfunc (s *Set[T]) Each(f func(T)) { panic(\"TODO\") }\n\n// W4-3: the same \"maximum\" two ways.\n\n// Max returns the largest element of any ordered type; ok is false for an empty slice.\nfunc Max[T cmp.Ordered](xs []T) (T, bool) { panic(\"TODO\") }\n\n// Ranker is the interface way: each type decides what its score is.\ntype Ranker interface {\n\tScore() int\n}\n\n// Best returns the element with the highest Score; ok is false for an empty slice.\nfunc Best(xs []Ranker) (Ranker, bool) { panic(\"TODO\") }"
      },
      "tests": {
        "name": "generics_test.go",
        "code": "package generics\n\nimport (\n\t\"slices\"\n\t\"strconv\"\n\t\"testing\"\n)\n\nfunc TestMapFilterReduce(t *testing.T) {\n\tnums := []int{1, 2, 3, 4, 5}\n\tstrs := Map(nums, strconv.Itoa)\n\tif !slices.Equal(strs, []string{\"1\", \"2\", \"3\", \"4\", \"5\"}) {\n\t\tt.Fatalf(\"Map = %v\", strs)\n\t}\n\teven := Filter(nums, func(n int) bool { return n%2 == 0 })\n\tif !slices.Equal(even, []int{2, 4}) {\n\t\tt.Fatalf(\"Filter = %v\", even)\n\t}\n\tsum := Reduce(nums, 0, func(acc, n int) int { return acc + n })\n\tif sum != 15 {\n\t\tt.Fatalf(\"Reduce = %d\", sum)\n\t}\n\tjoined := Reduce(strs, \"\", func(acc, s string) string { return acc + s })\n\tif joined != \"12345\" {\n\t\tt.Fatalf(\"Reduce to string = %q\", joined)\n\t}\n}\n\nfunc TestEmptyInputs(t *testing.T) {\n\tif got := Map([]int(nil), strconv.Itoa); len(got) != 0 {\n\t\tt.Fatalf(\"Map(nil) = %v\", got)\n\t}\n\tif got := Filter([]int(nil), func(int) bool { return true }); len(got) != 0 {\n\t\tt.Fatalf(\"Filter(nil) = %v\", got)\n\t}\n\tif got := Reduce([]int(nil), 7, func(a, n int) int { return a + n }); got != 7 {\n\t\tt.Fatalf(\"Reduce(nil) = %d, want the initial value\", got)\n\t}\n}\n\nfunc TestSet(t *testing.T) {\n\ts := NewSet(\"go\", \"kotlin\", \"go\")\n\tif s.Len() != 2 || !s.Has(\"go\") || s.Has(\"java\") {\n\t\tt.Fatalf(\"unexpected set state: len %d\", s.Len())\n\t}\n\ts.Remove(\"go\")\n\tif s.Has(\"go\") || s.Len() != 1 {\n\t\tt.Fatal(\"Remove did not remove\")\n\t}\n\ttype point struct{ X, Y int } // comparable struct: fine as a key\n\tps := NewSet(point{1, 2}, point{1, 2})\n\tif ps.Len() != 1 {\n\t\tt.Fatalf(\"equal structs counted twice: %d\", ps.Len())\n\t}\n}\n\ntype player struct {\n\tname  string\n\tscore int\n}\n\nfunc (p player) Score() int { return p.score }\n\ntype team []player\n\nfunc (t team) Score() int {\n\ttotal := 0\n\tfor _, p := range t {\n\t\ttotal += p.score\n\t}\n\treturn total\n}\n\nfunc TestMaxAndBest(t *testing.T) {\n\tif m, ok := Max([]float64{1.5, -2, 9.25}); !ok || m != 9.25 {\n\t\tt.Fatalf(\"Max = %v, %v\", m, ok)\n\t}\n\tif m, ok := Max([]string{\"b\", \"c\", \"a\"}); !ok || m != \"c\" {\n\t\tt.Fatalf(\"Max strings = %v, %v\", m, ok)\n\t}\n\tif _, ok := Max([]int{}); ok {\n\t\tt.Fatal(\"Max of empty slice reported ok\")\n\t}\n\t// Different concrete types in one slice: only the interface version can do this.\n\tb, ok := Best([]Ranker{player{\"ann\", 7}, team{{\"bob\", 3}, {\"cy\", 5}}, player{\"dan\", 2}})\n\tif !ok || b.Score() != 8 {\n\t\tt.Fatalf(\"Best = %v, %v\", b, ok)\n\t}\n}"
      },
      "solution": {
        "name": "generics.go",
        "code": "// Package generics is the reference solution for practice tasks W4-2 and W4-3.\npackage generics\n\nimport \"cmp\"\n\n// Map, Filter and Reduce work for any element types; the compiler checks them.\n\nfunc Map[T, U any](xs []T, f func(T) U) []U {\n\tout := make([]U, 0, len(xs))\n\tfor _, x := range xs {\n\t\tout = append(out, f(x))\n\t}\n\treturn out\n}\n\nfunc Filter[T any](xs []T, keep func(T) bool) []T {\n\tvar out []T\n\tfor _, x := range xs {\n\t\tif keep(x) {\n\t\t\tout = append(out, x)\n\t\t}\n\t}\n\treturn out\n}\n\nfunc Reduce[T, A any](xs []T, init A, f func(A, T) A) A {\n\tacc := init\n\tfor _, x := range xs {\n\t\tacc = f(acc, x)\n\t}\n\treturn acc\n}\n\n// Set needs comparable elements because they become map keys.\ntype Set[T comparable] struct {\n\tm map[T]struct{}\n}\n\nfunc NewSet[T comparable](items ...T) *Set[T] {\n\ts := &Set[T]{m: make(map[T]struct{}, len(items))}\n\tfor _, it := range items {\n\t\ts.Add(it)\n\t}\n\treturn s\n}\n\nfunc (s *Set[T]) Add(v T)      { s.m[v] = struct{}{} }\nfunc (s *Set[T]) Has(v T) bool { _, ok := s.m[v]; return ok }\nfunc (s *Set[T]) Len() int     { return len(s.m) }\nfunc (s *Set[T]) Remove(v T)   { delete(s.m, v) }\nfunc (s *Set[T]) Each(f func(T)) {\n\tfor v := range s.m {\n\t\tf(v)\n\t}\n}\n\n// W4-3: the same \"maximum\" two ways.\n\n// Max works on any ordered type: same algorithm, different types.\nfunc Max[T cmp.Ordered](xs []T) (T, bool) {\n\tvar zero T\n\tif len(xs) == 0 {\n\t\treturn zero, false\n\t}\n\tm := xs[0]\n\tfor _, x := range xs[1:] {\n\t\tm = max(m, x)\n\t}\n\treturn m, true\n}\n\n// Ranker is the interface way: each type decides what \"better\" means.\ntype Ranker interface {\n\tScore() int\n}\n\n// Best works with values of different types in one slice, chosen at run time.\nfunc Best(xs []Ranker) (Ranker, bool) {\n\tif len(xs) == 0 {\n\t\treturn nil, false\n\t}\n\tb := xs[0]\n\tfor _, x := range xs[1:] {\n\t\tif x.Score() > b.Score() {\n\t\t\tb = x\n\t\t}\n\t}\n\treturn b, true\n}"
      }
    }
  },
  {
    "id": "p-txsum",
    "code": "W4-4",
    "week": 4,
    "title": "CLI txsum: суммы из CSV",
    "titleEN": "txsum: totals from CSV",
    "goalRU": "Посчитать суммы по счёту и валюте из строк account,amount,currency, собрать все ошибочные строки с номерами и вернуть код выхода как у CLI.",
    "contractRU": [
      "ParseAmount: «12.50» → 1250, «12.5» → 1250, «12» → 1200, «-3.10» → -310; больше двух знаков после точки, пустая строка, «abc», «1.», «.5» — ошибка с причиной ErrAmount.",
      "Sum суммирует корректные строки по ключу {Account, Currency}; пустые строки и заголовок account,amount,currency пропускаются.",
      "Ошибочная строка пропускается, а в срез ошибок попадает *LineError с номером строки; errors.Is видит причину: ErrColumns, ErrAmount или ErrCurrency (известны EUR, USD, RSD).",
      "Run пишет итоги в stdout, отсортированные по счёту и валюте («alice EUR 12.00»), ошибки — в stderr по одной на строку и возвращает 1, если были ошибки, иначе 0."
    ],
    "contractEN": [
      "ParseAmount: \"12.50\" → 1250, \"12.5\" → 1250, \"12\" → 1200, \"-3.10\" → -310; more than two decimals, an empty string, \"abc\", \"1.\" or \".5\" is an error with cause ErrAmount.",
      "Sum adds up valid lines per {Account, Currency} key; blank lines and the header account,amount,currency are skipped.",
      "A bad line is skipped and a *LineError with its line number goes into the error slice; errors.Is sees the cause: ErrColumns, ErrAmount or ErrCurrency (EUR, USD and RSD are known).",
      "Run writes totals to stdout sorted by account and currency (\"alice EUR 12.00\"), errors to stderr one per line, and returns 1 if there were errors, 0 otherwise."
    ],
    "planTasks": [
      "w4-sat-2"
    ],
    "links": [
      "c39",
      "c44",
      "c41"
    ],
    "hints": [
      "strings.Cut(s, \".\") делит сумму на целую и дробную части. Дополни дробную нулями до двух знаков и разбери «целая+дробная» через strconv.ParseInt.",
      "LineError нужен метод Unwrap() error, иначе errors.Is не увидит причину внутри.",
      "Порядок обхода map не задан: собери ключи в срез и отсортируй slices.SortFunc перед печатью.",
      "Run принимает io.Reader и io.Writer, а main — это os.Exit(Run(os.Stdin, os.Stdout, os.Stderr)): так CLI тестируется без процессов."
    ],
    "talkEN": "txsum totals transactions from a CSV file, and money needs care: I parse amounts into integer minor units, never floats, and reject anything with more than two decimals. Each bad line becomes a LineError with the line number, and its Unwrap method lets errors.Is find the cause, so tests can check both. I don't stop at the first error: the user sees every bad line in one run, and the exit code is non-zero if any line failed. Run takes a reader and two writers, so the whole CLI is tested with strings and buffers, and output is sorted because map order is not specified.",
    "pitfalls": [
      "strconv.ParseFloat и умножение на 100 → 0.29 превращается в 28.",
      "Остановка на первой ошибке → пользователь исправляет файл по одной строке.",
      "LineError без Unwrap → errors.Is(err, ErrAmount) возвращает false.",
      "Печать прямо из обхода map → порядок строк меняется от запуска к запуску, тест нестабилен.",
      "os.Exit внутри логики → её нельзя протестировать и отложенные вызовы не выполнятся."
    ],
    "followUps": [
      "Прими кавычки и запятые внутри полей: перейди на encoding/csv — что изменится в тестах?",
      "Добавь флаг -currency EUR, который фильтрует вывод (пакет flag).",
      "Обработай файл в 10 ГБ: что в решении уже потоковое, а что растёт с размером входа?"
    ],
    "fixture": "docs/verification/fixtures/practice/txsum",
    "files": {
      "starter": {
        "name": "txsum.go",
        "code": "// Package txsum: practice task W4-4. Sum transactions from CSV lines\n// \"account,amount,currency\" per account and currency. Replace each TODO.\npackage txsum\n\nimport (\n\t\"errors\"\n\t\"io\"\n)\n\nvar (\n\tErrColumns  = errors.New(\"want 3 columns: account,amount,currency\")\n\tErrAmount   = errors.New(\"amount must be a number with at most 2 decimals\")\n\tErrCurrency = errors.New(\"unknown currency\") // known: EUR, USD, RSD\n)\n\n// LineError says which input line failed (lines count from 1, including the header).\ntype LineError struct {\n\tLine int\n\tErr  error\n}\n\n// Error formats \"line 5: <cause>\".\nfunc (e *LineError) Error() string { panic(\"TODO\") }\n\n// Unwrap returns the cause, so errors.Is and errors.As look inside.\nfunc (e *LineError) Unwrap() error { panic(\"TODO\") }\n\ntype Key struct{ Account, Currency string }\n\n// ParseAmount turns \"12.50\", \"12.5\", \"12\" or \"-3.10\" into minor units (1250, 1250, 1200, -310).\n// Anything else, including three decimals, is an error wrapping ErrAmount.\nfunc ParseAmount(s string) (int64, error) { panic(\"TODO\") }\n\n// Sum adds up every valid line and reports every bad line (skipping it).\n// Blank lines and the header \"account,amount,currency\" are ignored.\nfunc Sum(r io.Reader) (map[Key]int64, []error) { panic(\"TODO\") }\n\n// Run is the CLI: \"account CUR 12.50\" lines sorted by account then currency to\n// stdout, one error per line to stderr, exit code 1 if any line was bad, else 0.\nfunc Run(stdin io.Reader, stdout, stderr io.Writer) int { panic(\"TODO\") }"
      },
      "tests": {
        "name": "txsum_test.go",
        "code": "package txsum\n\nimport (\n\t\"bytes\"\n\t\"errors\"\n\t\"strings\"\n\t\"testing\"\n)\n\nfunc TestParseAmount(t *testing.T) {\n\ttests := []struct {\n\t\tin      string\n\t\twant    int64\n\t\twantErr bool\n\t}{\n\t\t{\"12.50\", 1250, false},\n\t\t{\"12.5\", 1250, false},\n\t\t{\"12\", 1200, false},\n\t\t{\"0.05\", 5, false},\n\t\t{\"-3.10\", -310, false},\n\t\t{\"1.234\", 0, true},\n\t\t{\"abc\", 0, true},\n\t\t{\"\", 0, true},\n\t\t{\"1.\", 0, true},\n\t\t{\".5\", 0, true},\n\t\t{\"1.-5\", 0, true},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.in, func(t *testing.T) {\n\t\t\tgot, err := ParseAmount(tt.in)\n\t\t\tif (err != nil) != tt.wantErr || got != tt.want {\n\t\t\t\tt.Fatalf(\"ParseAmount(%q) = %d, %v; want %d, error %v\", tt.in, got, err, tt.want, tt.wantErr)\n\t\t\t}\n\t\t\tif err != nil && !errors.Is(err, ErrAmount) {\n\t\t\t\tt.Fatalf(\"error %v does not wrap ErrAmount\", err)\n\t\t\t}\n\t\t})\n\t}\n}\n\nconst input = `account,amount,currency\nalice,10.00,EUR\nbob,5,USD\nalice,2.50,EUR\ncarol,7.00\ndave,ten,EUR\nerin,1.00,GBP\n\nalice,-0.50,EUR\n`\n\nfunc TestSumCollectsAllErrors(t *testing.T) {\n\ttotals, errs := Sum(strings.NewReader(input))\n\tif got := totals[Key{\"alice\", \"EUR\"}]; got != 1200 {\n\t\tt.Errorf(\"alice EUR = %d, want 1200\", got)\n\t}\n\tif got := totals[Key{\"bob\", \"USD\"}]; got != 500 {\n\t\tt.Errorf(\"bob USD = %d, want 500\", got)\n\t}\n\tif len(totals) != 2 {\n\t\tt.Errorf(\"got %d totals, want 2: bad lines must be skipped\", len(totals))\n\t}\n\twant := []struct {\n\t\tline  int\n\t\tcause error\n\t}{{5, ErrColumns}, {6, ErrAmount}, {7, ErrCurrency}}\n\tif len(errs) != len(want) {\n\t\tt.Fatalf(\"got %d errors %v, want %d\", len(errs), errs, len(want))\n\t}\n\tfor i, w := range want {\n\t\tvar le *LineError\n\t\tif !errors.As(errs[i], &le) || le.Line != w.line {\n\t\t\tt.Errorf(\"error %d = %v, want a *LineError for line %d\", i, errs[i], w.line)\n\t\t}\n\t\tif !errors.Is(errs[i], w.cause) {\n\t\t\tt.Errorf(\"error %d = %v, want cause %v\", i, errs[i], w.cause)\n\t\t}\n\t}\n}\n\nfunc TestRun(t *testing.T) {\n\tvar out, errOut bytes.Buffer\n\tif code := Run(strings.NewReader(input), &out, &errOut); code != 1 {\n\t\tt.Fatalf(\"exit code %d, want 1 with bad lines\", code)\n\t}\n\tif want := \"alice EUR 12.00\\nbob USD 5.00\\n\"; out.String() != want {\n\t\tt.Fatalf(\"stdout %q, want %q\", out.String(), want)\n\t}\n\tif lines := strings.Count(errOut.String(), \"\\n\"); lines != 3 {\n\t\tt.Fatalf(\"stderr has %d lines, want 3:\\n%s\", lines, errOut.String())\n\t}\n\n\tout.Reset()\n\terrOut.Reset()\n\tif code := Run(strings.NewReader(\"zed,-1.50,RSD\\n\"), &out, &errOut); code != 0 {\n\t\tt.Fatalf(\"exit code %d for valid input, want 0; stderr: %s\", code, errOut.String())\n\t}\n\tif out.String() != \"zed RSD -1.50\\n\" {\n\t\tt.Fatalf(\"stdout %q\", out.String())\n\t}\n}"
      },
      "solution": {
        "name": "txsum.go",
        "code": "// Package txsum is the reference solution for practice task W4-4:\n// sum transactions from CSV lines \"account,amount,currency\" per account and currency.\npackage txsum\n\nimport (\n\t\"bufio\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"slices\"\n\t\"strconv\"\n\t\"strings\"\n)\n\nvar (\n\tErrColumns  = errors.New(\"want 3 columns: account,amount,currency\")\n\tErrAmount   = errors.New(\"amount must be a number with at most 2 decimals\")\n\tErrCurrency = errors.New(\"unknown currency\")\n)\n\nvar currencies = map[string]bool{\"EUR\": true, \"USD\": true, \"RSD\": true}\n\n// LineError says which input line failed; Unwrap lets errors.Is see the cause.\ntype LineError struct {\n\tLine int\n\tErr  error\n}\n\nfunc (e *LineError) Error() string { return fmt.Sprintf(\"line %d: %v\", e.Line, e.Err) }\nfunc (e *LineError) Unwrap() error { return e.Err }\n\ntype Key struct{ Account, Currency string }\n\n// ParseAmount turns \"12.50\", \"12.5\", \"12\" or \"-3.10\" into minor units.\nfunc ParseAmount(s string) (int64, error) {\n\twhole, frac, hasDot := strings.Cut(s, \".\")\n\tif whole == \"\" || whole == \"-\" || (hasDot && (frac == \"\" || len(frac) > 2)) {\n\t\treturn 0, fmt.Errorf(\"%q: %w\", s, ErrAmount)\n\t}\n\tfor len(frac) < 2 {\n\t\tfrac += \"0\"\n\t}\n\tif strings.HasPrefix(frac, \"-\") || strings.HasPrefix(frac, \"+\") {\n\t\treturn 0, fmt.Errorf(\"%q: %w\", s, ErrAmount)\n\t}\n\tminor, err := strconv.ParseInt(whole+frac, 10, 64)\n\tif err != nil {\n\t\treturn 0, fmt.Errorf(\"%q: %w\", s, ErrAmount)\n\t}\n\treturn minor, nil\n}\n\n// Sum adds up every valid line. Bad lines are skipped and reported, all of them,\n// so one run shows every problem in the file. Blank lines and a header are ignored.\nfunc Sum(r io.Reader) (map[Key]int64, []error) {\n\ttotals := make(map[Key]int64)\n\tvar errs []error\n\tsc := bufio.NewScanner(r)\n\tfor n := 1; sc.Scan(); n++ {\n\t\tline := strings.TrimSpace(sc.Text())\n\t\tif line == \"\" || (n == 1 && line == \"account,amount,currency\") {\n\t\t\tcontinue\n\t\t}\n\t\tcols := strings.Split(line, \",\")\n\t\tif len(cols) != 3 {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: ErrColumns})\n\t\t\tcontinue\n\t\t}\n\t\taccount, amount, currency := strings.TrimSpace(cols[0]), strings.TrimSpace(cols[1]), strings.TrimSpace(cols[2])\n\t\tif account == \"\" {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: ErrColumns})\n\t\t\tcontinue\n\t\t}\n\t\tminor, err := ParseAmount(amount)\n\t\tif err != nil {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: err})\n\t\t\tcontinue\n\t\t}\n\t\tif !currencies[currency] {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: fmt.Errorf(\"%q: %w\", currency, ErrCurrency)})\n\t\t\tcontinue\n\t\t}\n\t\ttotals[Key{account, currency}] += minor\n\t}\n\tif err := sc.Err(); err != nil {\n\t\terrs = append(errs, fmt.Errorf(\"read input: %w\", err))\n\t}\n\treturn totals, errs\n}\n\n// Run is the whole CLI: totals to stdout sorted by account and currency, errors to\n// stderr, exit code 1 if any line was bad. main is just os.Exit(Run(os.Stdin, os.Stdout, os.Stderr)).\nfunc Run(stdin io.Reader, stdout, stderr io.Writer) int {\n\ttotals, errs := Sum(stdin)\n\tkeys := make([]Key, 0, len(totals))\n\tfor k := range totals {\n\t\tkeys = append(keys, k)\n\t}\n\tslices.SortFunc(keys, func(a, b Key) int {\n\t\tif c := strings.Compare(a.Account, b.Account); c != 0 {\n\t\t\treturn c\n\t\t}\n\t\treturn strings.Compare(a.Currency, b.Currency)\n\t})\n\tfor _, k := range keys {\n\t\tv := totals[k]\n\t\tsign := \"\"\n\t\tif v < 0 {\n\t\t\tsign, v = \"-\", -v\n\t\t}\n\t\tfmt.Fprintf(stdout, \"%s %s %s%d.%02d\\n\", k.Account, k.Currency, sign, v/100, v%100)\n\t}\n\tfor _, err := range errs {\n\t\tfmt.Fprintln(stderr, err)\n\t}\n\tif len(errs) > 0 {\n\t\treturn 1\n\t}\n\treturn 0\n}"
      }
    }
  },
  {
    "id": "p-iterseq",
    "code": "W4-5",
    "week": 4,
    "goMin": "1.24",
    "title": "Итераторы: Set.All, Filter, Take, NumberedLines",
    "titleEN": "Iterators: Set.All, Filter, Take, NumberedLines",
    "goalRU": "Написать четыре push-итератора — обход Set из W4-2, ленивые Filter и Take, нумерованные строки через strings.Lines — так, чтобы break потребителя останавливал их сразу, а повторный range начинал сначала.",
    "contractRU": [
      "Set.All() iter.Seq[T] — все элементы множества, порядок любой.",
      "Filter(seq, keep) — значения seq, для которых keep вернул true; источник читается лениво.",
      "Take(seq, n) — первые не больше n значений; за (n+1)-м источник не просят; при n ≤ 0 — пусто, источник не запускается.",
      "NumberedLines(text) iter.Seq2[int, string] — строки с номерами с 1, без завершающего \\n; текст без \\n в конце даёт последнюю строку; пустой текст — ничего.",
      "Каждый итератор останавливается по break потребителя и обходится повторно с начала.",
      "strings.Lines — Go 1.24+."
    ],
    "contractEN": [
      "Set.All() iter.Seq[T] yields every element of the set, in any order.",
      "Filter(seq, keep) yields the values of seq for which keep returns true; the source is read lazily.",
      "Take(seq, n) yields at most the first n values and never asks the source for the (n+1)-th; with n ≤ 0 it yields nothing and does not start the source.",
      "NumberedLines(text) iter.Seq2[int, string] yields the lines numbered from 1, without the trailing \\n; a text without a final \\n still gives its last line; an empty text gives nothing.",
      "Every iterator stops on the consumer's break and can be ranged over again from the start.",
      "strings.Lines needs Go 1.24+."
    ],
    "planTasks": [
      "w4-sat-8"
    ],
    "links": [
      "c37",
      "c42"
    ],
    "refs": [
      {
        "t": "Package iter (Go 1.27.3)",
        "u": "https://pkg.go.dev/iter@go1.27.3"
      },
      {
        "t": "Спецификация: for с range по функции",
        "u": "https://go.dev/ref/spec#For_range"
      },
      {
        "t": "strings.Lines",
        "u": "https://pkg.go.dev/strings@go1.27.3#Lines"
      },
      {
        "t": "Go blog: Range Over Function Types",
        "u": "https://go.dev/blog/range-functions"
      }
    ],
    "hints": [
      "Filter, Take и NumberedLines возвращают func(yield …) { … }; всё, что относится к одному проходу (счётчик, strings.Lines), — внутри неё.",
      "if !yield(v) { return }: после break потребителя yield вернёт false.",
      "Set.All — готовый адаптер: maps.Keys(s.m).",
      "Take(seq, 0) — return до цикла: источник не трогай.",
      "strings.Lines (Go 1.24) отдаёт строки вместе с \\n — strings.TrimSuffix."
    ],
    "talkEN": "The task is four small push iterators: the elements of a set, a lazy filter, the first n values and the numbered lines of a text, and each must stop as soon as the consumer breaks. Each one checks what yield returns: false means the consumer left the loop, so the iterator returns at once; calling yield again would make the runtime panic. Filter and Take read the source only as far as the consumer goes, so Take never asks for more than n values, even from an endless source. Set.All is just maps.Keys over the inner map. NumberedLines calls the single-use strings.Lines inside the returned function, so every range starts from the first line.",
    "invariantsRU": [
      "Ответ false от yield завершает итератор сразу.",
      "Состояние прохода живёт внутри возвращаемой функции: каждый range начинает заново.",
      "Адаптер читает источник лениво — не дальше, чем нужно для значения, которое взял потребитель."
    ],
    "pitfalls": [
      "Результат yield не проверен → после break потребителя panic: runtime error: range function continued iteration after function for loop body returned false.",
      "Filter сначала собирает источник в срез → ленивость потеряна.",
      "Take проверяет счётчик до yield → просит у источника лишнее значение.",
      "Счётчик или strings.Lines(text) вне возвращаемой функции → второй range идёт не с начала: пустой, с середины, с лишними значениями или с номерами не от 1.",
      "strings.Split вместо strings.Lines → лишняя пустая строка после завершающего \\n."
    ],
    "followUps": [
      "Чем Take по iter.Seq отличается от s[:n] у среза — что будет на бесконечном источнике?",
      "Д2.4 (неделя 7): тот же приём для строк из базы — iter.Seq2[Transfer, error]. Куда девать ошибку посреди потока и кто закроет rows после break?",
      "Напиши Map[V, U any](seq iter.Seq[V], f func(V) U) iter.Seq[U] функцией и Filter методом своего типа Stream[V] рядом с Map из справки (раздел 7): почему метод Filter собирается и на Go 1.23, а метод Map — только на 1.27?"
    ],
    "fixture": "docs/verification/fixtures/practice/iterseq",
    "files": {
      "starter": {
        "name": "iterseq.go",
        "code": "// Package iterseq: practice task W4-5. Replace each TODO with your solution. Needs Go 1.24+ (strings.Lines).\npackage iterseq\n\nimport \"iter\"\n\n// Set holds unique values, as in W4-2.\ntype Set[T comparable] struct {\n\tm map[T]struct{}\n}\n\nfunc NewSet[T comparable](items ...T) *Set[T] {\n\ts := &Set[T]{m: make(map[T]struct{}, len(items))}\n\tfor _, v := range items {\n\t\ts.m[v] = struct{}{}\n\t}\n\treturn s\n}\n\n// All returns an iterator over the elements of s in no particular order.\nfunc (s *Set[T]) All() iter.Seq[T] { panic(\"TODO\") }\n\n// Filter yields the values of seq for which keep is true, reading seq only as far as the consumer goes.\nfunc Filter[V any](seq iter.Seq[V], keep func(V) bool) iter.Seq[V] { panic(\"TODO\") }\n\n// Take yields at most the first n values of seq and never asks seq for more.\nfunc Take[V any](seq iter.Seq[V], n int) iter.Seq[V] { panic(\"TODO\") }\n\n// NumberedLines yields the lines of text numbered from 1, without the trailing newline.\n// Each call of the returned iterator walks the text from the start.\nfunc NumberedLines(text string) iter.Seq2[int, string] { panic(\"TODO\") }"
      },
      "tests": {
        "name": "iterseq_test.go",
        "code": "package iterseq\n\nimport (\n\t\"fmt\"\n\t\"iter\"\n\t\"slices\"\n\t\"testing\"\n)\n\n// source yields 0, 1, …, n-1 and counts how many values it has produced.\nfunc source(n int) (iter.Seq[int], *int) {\n\tproduced := new(int)\n\treturn func(yield func(int) bool) {\n\t\tfor i := range n {\n\t\t\t*produced++\n\t\t\tif !yield(i) {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}, produced\n}\n\n// first leaves the loop after the first value; a panic of the iterator fails the test.\nfunc first[V any](t *testing.T, seq iter.Seq[V]) (V, bool) {\n\tt.Helper()\n\tdefer func() {\n\t\tif r := recover(); r != nil {\n\t\t\tt.Fatalf(\"break after the first value: %v\", r)\n\t\t}\n\t}()\n\tfor v := range seq {\n\t\treturn v, true\n\t}\n\tvar zero V\n\treturn zero, false\n}\n\n// firstLine leaves the loop after the first line; a panic of the iterator fails the test.\nfunc firstLine(t *testing.T, seq iter.Seq2[int, string]) {\n\tt.Helper()\n\tdefer func() {\n\t\tif r := recover(); r != nil {\n\t\t\tt.Fatalf(\"break after the first line: %v\", r)\n\t\t}\n\t}()\n\tfor range seq {\n\t\tbreak\n\t}\n}\n\nfunc pairs(seq iter.Seq2[int, string]) []string {\n\tvar out []string\n\tfor n, line := range seq {\n\t\tout = append(out, fmt.Sprintf(\"%d:%q\", n, line))\n\t}\n\treturn out\n}\n\nfunc TestSetAll(t *testing.T) {\n\ts := NewSet(\"USD\", \"EUR\", \"RSD\", \"EUR\")\n\tif got := slices.Sorted(s.All()); !slices.Equal(got, []string{\"EUR\", \"RSD\", \"USD\"}) {\n\t\tt.Fatalf(\"All = %v, want [EUR RSD USD] in any order\", got)\n\t}\n\tif _, ok := first(t, s.All()); !ok {\n\t\tt.Fatal(\"All of a non-empty set yields nothing\")\n\t}\n\tif got := slices.Collect(NewSet[int]().All()); len(got) != 0 {\n\t\tt.Fatalf(\"All of an empty set = %v\", got)\n\t}\n\tall := NewSet(1, 2, 3).All()\n\tif a, b := slices.Sorted(all), slices.Sorted(all); !slices.Equal(a, []int{1, 2, 3}) || !slices.Equal(b, []int{1, 2, 3}) {\n\t\tt.Fatalf(\"ranging twice over one All: %v, then %v; want [1 2 3] both times\", a, b)\n\t}\n}\n\nfunc TestFilter(t *testing.T) {\n\teven := func(n int) bool { return n%2 == 0 }\n\tif got := slices.Collect(Filter(slices.Values([]int{1, 2, 3, 4, 5, 6}), even)); !slices.Equal(got, []int{2, 4, 6}) {\n\t\tt.Fatalf(\"Filter = %v, want [2 4 6]\", got)\n\t}\n\tseq, produced := source(1000)\n\tif v, _ := first(t, Filter(seq, even)); v != 0 || *produced != 1 {\n\t\tt.Fatalf(\"first even = %d after %d values from the source, want 0 after 1\", v, *produced)\n\t}\n\tif got := slices.Collect(Filter(slices.Values([]int(nil)), even)); len(got) != 0 {\n\t\tt.Fatalf(\"Filter of nothing = %v\", got)\n\t}\n\tevens := Filter(slices.Values([]int{1, 2, 3, 4}), even)\n\tif a, b := slices.Collect(evens), slices.Collect(evens); !slices.Equal(a, []int{2, 4}) || !slices.Equal(b, []int{2, 4}) {\n\t\tt.Fatalf(\"ranging twice over one Filter: %v, then %v; want [2 4] both times\", a, b)\n\t}\n}\n\nfunc TestTake(t *testing.T) {\n\tseq, produced := source(1000)\n\tif got := slices.Collect(Take(seq, 3)); !slices.Equal(got, []int{0, 1, 2}) || *produced != 3 {\n\t\tt.Fatalf(\"Take 3 = %v after %d values from the source, want [0 1 2] after 3\", got, *produced)\n\t}\n\tfor _, n := range []int{0, -1} {\n\t\tseq, produced := source(1000)\n\t\tif got := slices.Collect(Take(seq, n)); len(got) != 0 || *produced != 0 {\n\t\t\tt.Fatalf(\"Take %d = %v after %d values from the source, want nothing\", n, got, *produced)\n\t\t}\n\t}\n\tif got := slices.Collect(Take(slices.Values([]int{7, 8}), 5)); !slices.Equal(got, []int{7, 8}) {\n\t\tt.Fatalf(\"Take 5 of two = %v, want [7 8]\", got)\n\t}\n\tseq, produced = source(1000)\n\tif v, _ := first(t, Take(seq, 3)); v != 0 || *produced != 1 {\n\t\tt.Fatalf(\"break after %d: %d values from the source, want 1\", v, *produced)\n\t}\n\todd := func(n int) bool { return n%2 == 1 }\n\tseq, produced = source(1000)\n\tif got := slices.Collect(Take(Filter(seq, odd), 2)); !slices.Equal(got, []int{1, 3}) || *produced != 4 {\n\t\tt.Fatalf(\"two odd = %v after %d values from the source, want [1 3] after 4\", got, *produced)\n\t}\n}\n\nfunc TestTakeTwice(t *testing.T) {\n\ttwo := Take(slices.Values([]int{1, 2, 3}), 2)\n\ta, b := slices.Collect(two), slices.Collect(two)\n\tif !slices.Equal(a, []int{1, 2}) || !slices.Equal(b, []int{1, 2}) {\n\t\tt.Fatalf(\"ranging twice over one Take: %v, then %v; want [1 2] both times\", a, b)\n\t}\n}\n\nfunc TestNumberedLines(t *testing.T) {\n\tfor _, tc := range []struct {\n\t\ttext string\n\t\twant []string\n\t}{\n\t\t{\"a\\nb\\n\", []string{`1:\"a\"`, `2:\"b\"`}},\n\t\t{\"a\\n\\nb\", []string{`1:\"a\"`, `2:\"\"`, `3:\"b\"`}},\n\t\t{\"\\n\", []string{`1:\"\"`}},\n\t\t{\"\", nil},\n\t} {\n\t\tif got := pairs(NumberedLines(tc.text)); !slices.Equal(got, tc.want) {\n\t\t\tt.Errorf(\"NumberedLines(%q) = %v, want %v\", tc.text, got, tc.want)\n\t\t}\n\t}\n\tlines := NumberedLines(\"x\\ny\\n\")\n\tfirstLine(t, lines)\n\tif got := pairs(lines); !slices.Equal(got, []string{`1:\"x\"`, `2:\"y\"`}) {\n\t\tt.Fatalf(\"after a break, ranging again = %v, want [1:\\\"x\\\" 2:\\\"y\\\"]\", got)\n\t}\n}"
      },
      "solution": {
        "name": "iterseq.go",
        "code": "// Package iterseq is the reference solution for practice task W4-5: push iterators that stop\n// as soon as the consumer leaves the loop and can be ranged over again.\npackage iterseq\n\nimport (\n\t\"iter\"\n\t\"maps\"\n\t\"strings\"\n)\n\n// Set holds unique values, as in W4-2.\ntype Set[T comparable] struct {\n\tm map[T]struct{}\n}\n\nfunc NewSet[T comparable](items ...T) *Set[T] {\n\ts := &Set[T]{m: make(map[T]struct{}, len(items))}\n\tfor _, v := range items {\n\t\ts.m[v] = struct{}{}\n\t}\n\treturn s\n}\n\n// All returns an iterator over the elements of s in no particular order.\nfunc (s *Set[T]) All() iter.Seq[T] {\n\treturn maps.Keys(s.m)\n}\n\n// Filter yields the values of seq for which keep is true, reading seq only as far as the consumer goes.\nfunc Filter[V any](seq iter.Seq[V], keep func(V) bool) iter.Seq[V] {\n\treturn func(yield func(V) bool) {\n\t\tfor v := range seq {\n\t\t\tif keep(v) && !yield(v) {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}\n}\n\n// Take yields at most the first n values of seq and never asks seq for more.\nfunc Take[V any](seq iter.Seq[V], n int) iter.Seq[V] {\n\treturn func(yield func(V) bool) {\n\t\tif n <= 0 {\n\t\t\treturn\n\t\t}\n\t\ttaken := 0\n\t\tfor v := range seq {\n\t\t\tif !yield(v) {\n\t\t\t\treturn\n\t\t\t}\n\t\t\ttaken++\n\t\t\tif taken == n {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}\n}\n\n// NumberedLines yields the lines of text numbered from 1, without the trailing newline.\nfunc NumberedLines(text string) iter.Seq2[int, string] {\n\treturn func(yield func(int, string) bool) {\n\t\tn := 0\n\t\tfor line := range strings.Lines(text) {\n\t\t\tn++\n\t\t\tif !yield(n, strings.TrimSuffix(line, \"\\n\")) {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}\n}"
      }
    }
  },
  {
    "id": "p-mergeseq",
    "code": "W4-6",
    "week": 4,
    "goMin": "1.23",
    "title": "Слияние двух отсортированных потоков: iter.Pull",
    "titleEN": "Merging two sorted streams with iter.Pull",
    "goalRU": "Слить две возрастающие последовательности в одну через iter.Pull так, чтобы break потребителя останавливал оба источника.",
    "contractRU": [
      "Merge(a, b) — значения двух возрастающих последовательностей по возрастанию; пустой источник — значения второго.",
      "Когда один источник кончился, остаток второго идёт следом.",
      "break потребителя останавливает оба источника: их отложенные вызовы выполняются.",
      "Повторный range по тому же Merge — с начала.",
      "iter.Pull — Go 1.23+."
    ],
    "contractEN": [
      "Merge(a, b) yields the values of two ascending sequences in ascending order; an empty source gives the values of the other one.",
      "When one source ends, the rest of the other follows.",
      "A break in the consumer stops both sources: their deferred calls run.",
      "Ranging over the same Merge again starts from the beginning.",
      "iter.Pull needs Go 1.23+."
    ],
    "planTasks": [
      "w4-sat-9"
    ],
    "links": [
      "c37"
    ],
    "refs": [
      {
        "t": "iter.Pull (Go 1.27.3)",
        "u": "https://pkg.go.dev/iter@go1.27.3#Pull"
      },
      {
        "t": "cmp.Ordered",
        "u": "https://pkg.go.dev/cmp@go1.27.3#Ordered"
      },
      {
        "t": "Go blog: Range Over Function Types",
        "u": "https://go.dev/blog/range-functions"
      }
    ],
    "hints": [
      "range ведёт только один источник, а сравнивать нужно головы двух: хотя бы один источник — через iter.Pull, проще и симметричнее — оба.",
      "defer stop() сразу после каждого iter.Pull, и всё это — внутри возвращаемой функции.",
      "Держи голову и флаг ok каждой стороны: отдай меньшую голову и возьми следующее значение с той же стороны.",
      "Цикл идёт, пока жив хотя бы один источник."
    ],
    "talkEN": "If we need to merge two sorted sequences, one range loop is not enough: it walks only one sequence, while merging has to compare the next value of each. So I turn both into pull iterators with iter.Pull, which gives me a next function for each, and I defer both stop functions right away. I yield the smaller of the two values and pull the next one from the same side; when one side ends, the rest of the other follows. If the consumer breaks, I return, and the deferred stops let both sources finish their own cleanup. Without stop, a pulled iterator that was not read to the end never finishes and its goroutine stays blocked.",
    "invariantsRU": [
      "Оба stop вызываются на каждом пути — через defer сразу после iter.Pull.",
      "next, stop и головы живут внутри возвращаемой функции: каждый range начинает заново.",
      "Ответ false от yield завершает Merge сразу."
    ],
    "pitfalls": [
      "Нет defer stop() → после break источник не завершился: его defer не сработал, горутина висит.",
      "iter.Pull вне возвращаемой функции → второй range пустой.",
      "Условие okA && okB → хвост длинного источника потерян.",
      "Результат yield не проверен → паника рантайма после break."
    ],
    "followUps": [
      "Нужен ли stop, если next уже вернул false?",
      "Сделай MergeFunc с cmp func(V, V) int и проверь, что при равенстве первым идёт a.",
      "Почему Merge не написать двумя вложенными range?"
    ],
    "fixture": "docs/verification/fixtures/practice/mergeseq",
    "files": {
      "starter": {
        "name": "mergeseq.go",
        "code": "// Package mergeseq: practice task W4-6. Replace the TODO with your solution. Needs Go 1.23+ (iter.Pull).\npackage mergeseq\n\nimport (\n\t\"cmp\"\n\t\"iter\"\n)\n\n// Merge yields the values of two ascending sequences in ascending order.\n// When the consumer leaves the loop early, both a and b must be stopped.\nfunc Merge[V cmp.Ordered](a, b iter.Seq[V]) iter.Seq[V] { panic(\"TODO\") }"
      },
      "tests": {
        "name": "mergeseq_test.go",
        "code": "package mergeseq\n\nimport (\n\t\"iter\"\n\t\"slices\"\n\t\"testing\"\n)\n\n// tracked yields vs and records whether the sequence has finished, including its deferred cleanup.\nfunc tracked(vs ...int) (iter.Seq[int], *bool) {\n\tdone := new(bool)\n\treturn func(yield func(int) bool) {\n\t\tdefer func() { *done = true }()\n\t\tfor _, v := range vs {\n\t\t\tif !yield(v) {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}, done\n}\n\nfunc TestMerge(t *testing.T) {\n\tfor _, tc := range []struct {\n\t\ta, b, want []int\n\t}{\n\t\t{[]int{1, 4, 6}, []int{2, 3, 7, 9}, []int{1, 2, 3, 4, 6, 7, 9}},\n\t\t{[]int{1, 2}, []int{1}, []int{1, 1, 2}},\n\t\t{nil, []int{5, 6}, []int{5, 6}},\n\t\t{[]int{5, 6}, nil, []int{5, 6}},\n\t\t{nil, nil, nil},\n\t} {\n\t\ta, _ := tracked(tc.a...)\n\t\tb, _ := tracked(tc.b...)\n\t\tif got := slices.Collect(Merge(a, b)); !slices.Equal(got, tc.want) {\n\t\t\tt.Errorf(\"Merge(%v, %v) = %v, want %v\", tc.a, tc.b, got, tc.want)\n\t\t}\n\t}\n}\n\nfunc TestMergeStopsBothOnBreak(t *testing.T) {\n\t// The first value comes from a, the second from b: a break after each.\n\tfor _, k := range []int{1, 2} {\n\t\ta, doneA := tracked(1, 3, 5)\n\t\tb, doneB := tracked(2, 4, 6)\n\t\tfunc() {\n\t\t\tdefer func() {\n\t\t\t\tif r := recover(); r != nil {\n\t\t\t\t\tt.Fatalf(\"break at value %d: %v\", k, r)\n\t\t\t\t}\n\t\t\t}()\n\t\t\tn := 0\n\t\t\tfor range Merge(a, b) {\n\t\t\t\tn++\n\t\t\t\tif n == k {\n\t\t\t\t\tbreak\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t\tif !*doneA || !*doneB {\n\t\t\tt.Fatalf(\"break at value %d: a finished %v, b finished %v; want both stopped\", k, *doneA, *doneB)\n\t\t}\n\t}\n}\n\nfunc TestMergeTwice(t *testing.T) {\n\ta, _ := tracked(1, 3)\n\tb, _ := tracked(2)\n\tm := Merge(a, b)\n\tif x, y := slices.Collect(m), slices.Collect(m); !slices.Equal(x, []int{1, 2, 3}) || !slices.Equal(y, x) {\n\t\tt.Fatalf(\"ranging twice: %v, then %v; want [1 2 3] both times\", x, y)\n\t}\n}"
      },
      "solution": {
        "name": "mergeseq.go",
        "code": "// Package mergeseq is the reference solution for practice task W4-6: merging two sorted\n// sequences with iter.Pull and stopping both of them on every path.\npackage mergeseq\n\nimport (\n\t\"cmp\"\n\t\"iter\"\n)\n\n// Merge yields the values of two ascending sequences in ascending order.\nfunc Merge[V cmp.Ordered](a, b iter.Seq[V]) iter.Seq[V] {\n\treturn func(yield func(V) bool) {\n\t\tnextA, stopA := iter.Pull(a)\n\t\tdefer stopA()\n\t\tnextB, stopB := iter.Pull(b)\n\t\tdefer stopB()\n\t\tva, okA := nextA()\n\t\tvb, okB := nextB()\n\t\tfor okA || okB {\n\t\t\tif okA && (!okB || va <= vb) {\n\t\t\t\tif !yield(va) {\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tva, okA = nextA()\n\t\t\t} else {\n\t\t\t\tif !yield(vb) {\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tvb, okB = nextB()\n\t\t\t}\n\t\t}\n\t}\n}"
      }
    }
  },
  {
    "id": "p-workerpool",
    "code": "W5-1",
    "week": 5,
    "title": "Worker pool с отменой",
    "titleEN": "Worker pool with cancellation",
    "goalRU": "Обработать поток задач фиксированным числом горутин, отдать результаты и корректно остановиться — по закрытию канала задач или по отмене.",
    "contractRU": [
      "workers < 1 считается как 1; одновременно выполняется не больше workers вызовов fn.",
      "Каждая задача из jobs даёт ровно один результат, пока ctx не отменён; порядок результатов не важен.",
      "Канал результатов закрывает Process — после остановки последнего воркера.",
      "Воркеры останавливаются, когда jobs закрыт и прочитан или когда ctx отменён — даже если jobs так и не закроют.",
      "Пока результаты никто не читает, воркеры ждут, а не копят результаты в памяти.",
      "jobs принадлежит вызывающему: Process его не закрывает."
    ],
    "contractEN": [
      "workers < 1 means 1; at most workers calls of fn run at the same time.",
      "Every job from jobs yields exactly one result unless ctx is cancelled; result order does not matter.",
      "Process closes the results channel after the last worker has stopped.",
      "Workers stop when jobs is closed and drained, or when ctx is done — even if jobs is never closed.",
      "While nobody reads the results, workers wait instead of piling up results in memory.",
      "The caller owns jobs: Process never closes it."
    ],
    "planTasks": [
      "w5-tue-2",
      "w5-sat-1",
      "w5-sat-4"
    ],
    "links": [
      "c12",
      "c13",
      "c18",
      "c22",
      "q15"
    ],
    "hints": [
      "Сколько горутин отправляют в results? Значит, кто из них может его закрыть? Нужен один «закрывающий», который ждёт всех воркеров через sync.WaitGroup.",
      "Воркер ждёт сразу двух событий — новой задачи и отмены: select с <-ctx.Done() и job, ok := <-jobs. ok == false — задачи кончились.",
      "Отправка результата тоже может зависнуть навсегда, если потребитель ушёл: отправляй в select вместе с <-ctx.Done().",
      "wg.Add — до запуска горутин, а не внутри них. В Go 1.25+ есть wg.Go(func), он сам делает Add и Done."
    ],
    "talkEN": "A worker pool runs jobs with bounded concurrency and must stop cleanly on cancellation. I start a fixed number of workers, so the bound holds by construction. Each worker receives jobs and sends results inside a select with ctx.Done, so it never blocks forever on a channel; fn itself must respect ctx. The caller owns the jobs channel and closes it. Several workers send on results, so none may close it: one extra goroutine waits on a WaitGroup for all workers, then closes results. Backpressure comes for free: with an unbuffered results channel, a slow consumer makes the workers wait.",
    "invariantsRU": [
      "`results` закрывает только `Process`: одна горутина после `wg.Wait()`, не воркер.",
      "Воркер ждёт `jobs` и отправляет результат — оба раза в `select` с `<-ctx.Done()`.",
      "Ровно `workers` горутин (`< 1` → 1), `wg.Add` до `go`; без читателя они ждут, а не копят."
    ],
    "pitfalls": [
      "close(results) в каждом воркере → panic: close of closed channel.",
      "wg.Add внутри горутины → Wait может вернуться раньше, чем воркер начал работу.",
      "Отправка результата без select → после отмены воркер навсегда заблокирован: утечка горутины.",
      "Горутина на каждую задачу вместо N воркеров → параллелизм не ограничен.",
      "Закрыть jobs внутри пула не даст компилятор: <-chan J только для чтения — сигнатура закрепляет владение. С chan J это был бы panic у отправителя."
    ],
    "followUps": [
      "Верни ошибку первой упавшей задачи и отмени остальные (errgroup.WithContext и SetLimit из golang.org/x/sync).",
      "Сохрани порядок результатов таким же, как у задач.",
      "Сделай results с буфером workers — что изменится в тесте на медленного потребителя?"
    ],
    "katas": [
      "k3-5"
    ],
    "fixture": "docs/verification/fixtures/practice/workerpool",
    "files": {
      "starter": {
        "name": "workerpool.go",
        "code": "// Package workerpool: practice task W5-1. Replace the TODO with your solution.\npackage workerpool\n\nimport \"context\"\n\n// Process runs fn for every job from jobs using at most workers goroutines\n// and sends each result to the returned channel.\n//\n// Contract:\n//   - workers < 1 is treated as 1;\n//   - Process closes the returned channel after all workers have stopped;\n//   - workers stop when jobs is closed and drained, or when ctx is done;\n//   - while nobody reads the results, workers block instead of piling up results;\n//   - the caller owns jobs and closes it; Process never closes jobs.\nfunc Process[J, R any](ctx context.Context, workers int, jobs <-chan J, fn func(context.Context, J) R) <-chan R {\n\t// TODO: start the workers; close the results channel after all of them stop.\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "workerpool_test.go",
        "code": "package workerpool\n\nimport (\n\t\"context\"\n\t\"runtime\"\n\t\"slices\"\n\t\"sync/atomic\"\n\t\"testing\"\n\t\"time\"\n)\n\n// feed sends 0..n-1 and closes jobs; it stops early when ctx is done.\nfunc feed(ctx context.Context, n int) <-chan int {\n\tjobs := make(chan int)\n\tgo func() {\n\t\tdefer close(jobs)\n\t\tfor i := range n {\n\t\t\tselect {\n\t\t\tcase jobs <- i:\n\t\t\tcase <-ctx.Done():\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}()\n\treturn jobs\n}\n\nfunc waitUntil(t *testing.T, what string, cond func() bool) {\n\tt.Helper()\n\tdeadline := time.Now().Add(2 * time.Second)\n\tfor !cond() {\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatalf(\"timed out waiting for: %s\", what)\n\t\t}\n\t\ttime.Sleep(time.Millisecond)\n\t}\n}\n\n// collect reads results until the channel is closed; a pool that never closes it fails instead of hanging.\nfunc collect[R any](t *testing.T, results <-chan R) []R {\n\tt.Helper()\n\tvar got []R\n\ttimeout := time.After(5 * time.Second)\n\tfor {\n\t\tselect {\n\t\tcase r, ok := <-results:\n\t\t\tif !ok {\n\t\t\t\treturn got\n\t\t\t}\n\t\t\tgot = append(got, r)\n\t\tcase <-timeout:\n\t\t\tt.Fatalf(\"results channel is not closed; received %d values\", len(got))\n\t\t}\n\t}\n}\n\nfunc TestAllJobsProcessed(t *testing.T) {\n\tctx := context.Background()\n\tgot := collect(t, Process(ctx, 4, feed(ctx, 100), func(_ context.Context, n int) int { return n * 2 }))\n\tslices.Sort(got)\n\tif len(got) != 100 {\n\t\tt.Fatalf(\"got %d results, want 100\", len(got))\n\t}\n\tfor i, v := range got {\n\t\tif v != i*2 {\n\t\t\tt.Fatalf(\"result %d = %d, want %d\", i, v, i*2)\n\t\t}\n\t}\n}\n\nfunc TestNoJobs(t *testing.T) {\n\tctx := context.Background()\n\tif got := collect(t, Process(ctx, 3, feed(ctx, 0), func(_ context.Context, n int) int { return n })); len(got) != 0 {\n\t\tt.Fatalf(\"got %v, want no results\", got)\n\t}\n}\n\nfunc TestWorkersBelowOneMeansOne(t *testing.T) {\n\tctx := context.Background()\n\tif got := collect(t, Process(ctx, 0, feed(ctx, 3), func(_ context.Context, n int) int { return n })); len(got) != 3 {\n\t\tt.Fatalf(\"got %d results, want 3\", len(got))\n\t}\n}\n\nfunc TestAtMostNConcurrentCalls(t *testing.T) {\n\tconst workers = 3\n\tctx, cancel := context.WithCancel(context.Background())\n\tdefer cancel()\n\tvar active, peak atomic.Int32\n\trelease := make(chan struct{})\n\tfn := func(_ context.Context, n int) int {\n\t\tcur := active.Add(1)\n\t\tfor p := peak.Load(); cur > p && !peak.CompareAndSwap(p, cur); p = peak.Load() {\n\t\t}\n\t\t<-release\n\t\tactive.Add(-1)\n\t\treturn n\n\t}\n\tresults := Process(ctx, workers, feed(ctx, 20), fn)\n\twaitUntil(t, \"all workers busy\", func() bool { return active.Load() >= workers })\n\t// An observation window: a pool without a limit would start more calls here.\n\ttime.Sleep(50 * time.Millisecond)\n\tclose(release)\n\tif got := collect(t, results); len(got) != 20 {\n\t\tt.Fatalf(\"got %d results, want 20\", len(got))\n\t}\n\tif p := peak.Load(); p > workers {\n\t\tt.Fatalf(\"peak concurrency %d, want at most %d\", p, workers)\n\t}\n}\n\nfunc TestSlowConsumerBoundsWork(t *testing.T) {\n\tconst workers = 4\n\tctx, cancel := context.WithCancel(context.Background())\n\tdefer cancel()\n\tvar calls atomic.Int32\n\tresults := Process(ctx, workers, feed(ctx, 1000), func(_ context.Context, n int) int {\n\t\tcalls.Add(1)\n\t\treturn n\n\t})\n\tif cap(results) > workers {\n\t\tt.Fatalf(\"results buffer of %d: a slow consumer should make workers wait, not fill a large buffer\", cap(results))\n\t}\n\twaitUntil(t, \"workers started\", func() bool { return calls.Load() >= workers })\n\t// Observation windows: nobody reads results, so the work must stop growing.\n\ttime.Sleep(50 * time.Millisecond)\n\tfirst := int(calls.Load())\n\ttime.Sleep(50 * time.Millisecond)\n\tif again := int(calls.Load()); again != first {\n\t\tt.Fatalf(\"work keeps growing without a reader: %d, then %d jobs processed\", first, again)\n\t}\n\t// Each blocked worker holds one finished result, plus the buffer, plus at most\n\t// one value in flight in a forwarding goroutine, if the design has one.\n\tif limit := workers + cap(results) + 1; first > limit {\n\t\tt.Fatalf(\"%d jobs processed without a reader, want at most %d\", first, limit)\n\t}\n\tcancel()\n\tcollect(t, results)\n}\n\nfunc TestCancelStopsEverything(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tresults := Process(ctx, 4, feed(ctx, 1_000_000), func(_ context.Context, n int) int { return n })\n\tfor range 5 {\n\t\t<-results\n\t}\n\tcancel()\n\tcollect(t, results)\n\twaitUntil(t, \"goroutines to exit\", func() bool { return runtime.NumGoroutine() <= before })\n}\n\n// The consumer cancels and stops reading. A worker blocked on sending its\n// result must notice the cancellation, otherwise it leaks.\nfunc TestCancelWithoutReading(t *testing.T) {\n\tconst workers = 3\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tvar calls atomic.Int32\n\tresults := Process(ctx, workers, feed(ctx, 1000), func(_ context.Context, n int) int {\n\t\tcalls.Add(1)\n\t\treturn n\n\t})\n\twaitUntil(t, \"every worker to finish a job\", func() bool { return calls.Load() >= workers })\n\tcancel()\n\twaitUntil(t, \"goroutines to exit while nobody reads\", func() bool { return runtime.NumGoroutine() <= before })\n\tcollect(t, results) // closed; a buffered design may still hold values\n}\n\n// The caller may cancel without ever closing jobs: workers must still stop.\nfunc TestCancelWithOpenJobs(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tjobs := make(chan int) // never closed, nobody sends\n\tresults := Process(ctx, 2, jobs, func(_ context.Context, n int) int { return n })\n\tcancel()\n\tcollect(t, results)\n\twaitUntil(t, \"goroutines to exit\", func() bool { return runtime.NumGoroutine() <= before })\n}"
      },
      "solution": {
        "name": "workerpool.go",
        "code": "// Package workerpool is the reference solution for practice task W5-1.\npackage workerpool\n\nimport (\n\t\"context\"\n\t\"sync\"\n)\n\n// Process runs fn for every job from jobs using at most workers goroutines\n// and sends each result to the returned channel.\n//\n// Contract:\n//   - workers < 1 is treated as 1;\n//   - Process closes the returned channel after all workers have stopped;\n//   - workers stop when jobs is closed and drained, or when ctx is done;\n//   - while nobody reads the results, workers block instead of piling up results;\n//   - the caller owns jobs and closes it; Process never closes jobs.\nfunc Process[J, R any](ctx context.Context, workers int, jobs <-chan J, fn func(context.Context, J) R) <-chan R {\n\tif workers < 1 {\n\t\tworkers = 1\n\t}\n\tresults := make(chan R)\n\tvar wg sync.WaitGroup\n\twg.Add(workers)\n\tfor range workers {\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor {\n\t\t\t\tselect {\n\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\treturn\n\t\t\t\tcase job, ok := <-jobs:\n\t\t\t\t\tif !ok {\n\t\t\t\t\t\treturn\n\t\t\t\t\t}\n\t\t\t\t\tr := fn(ctx, job)\n\t\t\t\t\tselect {\n\t\t\t\t\tcase results <- r:\n\t\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\t\treturn\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t}\n\t// Only Process sends to results, so only Process closes it: after the last worker exits.\n\tgo func() {\n\t\twg.Wait()\n\t\tclose(results)\n\t}()\n\treturn results\n}"
      }
    }
  },
  {
    "id": "p-pipeline",
    "code": "W5-2",
    "week": 5,
    "title": "Pipeline с остановкой по context",
    "titleEN": "Pipeline with cancellation",
    "goalRU": "Собрать конвейер generate → square → sum, в котором отмена или ранний уход потребителя останавливает все стадии без зависших горутин.",
    "contractRU": [
      "Generate и Square запускают по одной горутине и сами закрывают свой выход; Sum работает в горутине вызывающего.",
      "Generate(ctx, nums...) отправляет числа по порядку и закрывает выход после последнего или при отмене.",
      "Square(ctx, in) отправляет n*n и закрывает выход, когда in закрыт или ctx отменён — даже если in никто не закроет.",
      "Sum(ctx, in) возвращает сумму, когда in закрыт; при отмене — 0 и ctx.Err(), даже если in к этому моменту тоже закрыт.",
      "Потребитель, который уходит раньше, сообщает об этом отменой ctx."
    ],
    "contractEN": [
      "Generate and Square each start one goroutine and close their own output; Sum runs in the caller's goroutine.",
      "Generate(ctx, nums...) sends the numbers in order and closes its output after the last one or on cancellation.",
      "Square(ctx, in) sends n*n and closes its output when in is closed or ctx is done — even if nobody ever closes in.",
      "Sum(ctx, in) returns the total once in is closed; on cancellation it returns 0 and ctx.Err().",
      "A consumer that leaves early says so by cancelling ctx."
    ],
    "planTasks": [
      "w5-tue-3",
      "w5-sat-1"
    ],
    "links": [
      "c12",
      "c13",
      "c14",
      "c18"
    ],
    "refs": [
      {
        "t": "Go Concurrency Patterns: Pipelines and cancellation",
        "u": "https://go.dev/blog/pipelines"
      }
    ],
    "hints": [
      "Кто закрывает выход стадии? Та горутина, которая в него пишет: defer close(out) первой строкой горутины.",
      "Каждая отправка и каждое ожидание входа — в select с <-ctx.Done().",
      "for n := range in удобен, но не замечает отмену, пока ждёт следующего значения.",
      "Закрытый in в Sum — ещё не «поток кончился»: при отмене Square тоже закрывает выход. Перед возвратом суммы проверь ctx.Err()."
    ],
    "talkEN": "This pipeline has three stages, Generate, Square and Sum, and must stop cleanly when the consumer cancels. Generate and Square each start one goroutine that owns its output channel and defers closing it; Sum runs in the caller's goroutine. Every send and receive sits in a select with ctx.Done, so on cancel every stage returns and nothing stays blocked. Closing flows downstream; cancellation reaches all stages through the shared context. Because cancellation also closes the channels, Sum checks ctx.Err when its input closes: a live context means the stream finished, otherwise the run was aborted.",
    "invariantsRU": [
      "Каждая стадия сама закрывает свой выход: `defer close(out)` первой строкой горутины.",
      "Каждая отправка и каждое ожидание `in` — в `select` с `<-ctx.Done()`, не голый `range`.",
      "`Sum`: закрытый `in` при `ctx.Err() != nil` → `0, ctx.Err()`, а не частичная сумма."
    ],
    "pitfalls": [
      "Стадия без отмены: потребитель ушёл — генератор навсегда заблокирован на отправке.",
      "Закрыть выход стадии со стороны потребителя не даст компилятор: стадии возвращают <-chan int. С chan int это был бы panic у отправителя — закрывает только отправитель.",
      "Sum возвращает сумму, как только in закрылся → при отмене иногда частичный итог без ошибки: отмена закрывает и in.",
      "Большой буфер вместо отмены лишь откладывает утечку."
    ],
    "followUps": [
      "Добавь стадию, которая может вернуть ошибку, и останови весь конвейер (errgroup).",
      "Распараллель Square на 3 воркера и объедини их выходы — это задача W5-3."
    ],
    "fixture": "docs/verification/fixtures/practice/pipeline",
    "files": {
      "starter": {
        "name": "pipeline.go",
        "code": "// Package pipeline: practice task W5-2. Replace each TODO with your solution.\npackage pipeline\n\nimport \"context\"\n\n// Generate sends nums one by one on the returned channel.\n// It closes the channel after the last value or as soon as ctx is done.\nfunc Generate(ctx context.Context, nums ...int) <-chan int {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Square sends n*n for every n received from in.\n// It closes its output when in is closed or ctx is done, even if in is never closed.\nfunc Square(ctx context.Context, in <-chan int) <-chan int {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Sum adds up every value from in until in is closed.\n// If ctx is done first, it returns 0 and ctx.Err().\nfunc Sum(ctx context.Context, in <-chan int) (int, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "pipeline_test.go",
        "code": "package pipeline\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"runtime\"\n\t\"testing\"\n\t\"time\"\n)\n\nfunc waitUntil(t *testing.T, what string, cond func() bool) {\n\tt.Helper()\n\tdeadline := time.Now().Add(2 * time.Second)\n\tfor !cond() {\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatalf(\"timed out waiting for: %s\", what)\n\t\t}\n\t\ttime.Sleep(time.Millisecond)\n\t}\n}\n\n// sumWithin fails instead of hanging when a stage never closes its output.\nfunc sumWithin(t *testing.T, ctx context.Context, in <-chan int) (int, error) {\n\tt.Helper()\n\ttype result struct {\n\t\ttotal int\n\t\terr   error\n\t}\n\tdone := make(chan result, 1)\n\tgo func() {\n\t\ttotal, err := Sum(ctx, in)\n\t\tdone <- result{total, err}\n\t}()\n\tselect {\n\tcase r := <-done:\n\t\treturn r.total, r.err\n\tcase <-time.After(5 * time.Second):\n\t\tt.Fatal(\"Sum did not return: some stage never closed its output\")\n\t\treturn 0, nil\n\t}\n}\n\nfunc TestPipelineSum(t *testing.T) {\n\tctx := context.Background()\n\ttotal, err := sumWithin(t, ctx, Square(ctx, Generate(ctx, 1, 2, 3, 4)))\n\tif err != nil || total != 30 {\n\t\tt.Fatalf(\"got %d, %v; want 30, nil\", total, err)\n\t}\n}\n\nfunc TestEmptyInput(t *testing.T) {\n\tctx := context.Background()\n\ttotal, err := sumWithin(t, ctx, Square(ctx, Generate(ctx)))\n\tif err != nil || total != 0 {\n\t\tt.Fatalf(\"got %d, %v; want 0, nil\", total, err)\n\t}\n}\n\nfunc TestConsumerLeavesEarly(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tnums := make([]int, 10_000)\n\tfor i := range nums {\n\t\tnums[i] = i\n\t}\n\tsquares := Square(ctx, Generate(ctx, nums...))\n\tfor range 3 {\n\t\t<-squares\n\t}\n\t// An observation window, not synchronization: by now every stage is blocked on\n\t// its next send, so a send without a select on ctx.Done would never return.\n\ttime.Sleep(20 * time.Millisecond)\n\tcancel() // the consumer stops reading and says so\n\twaitUntil(t, \"all stages to exit\", func() bool { return runtime.NumGoroutine() <= before })\n}\n\nfunc TestSquareStopsWithForeignInput(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tin := make(chan int) // not ours: nobody will ever close it\n\tout := Square(ctx, in)\n\tcancel()\n\tselect {\n\tcase _, ok := <-out:\n\t\tif ok {\n\t\t\tt.Fatal(\"unexpected value after cancel\")\n\t\t}\n\tcase <-time.After(2 * time.Second):\n\t\tt.Fatal(\"Square did not close its output after cancel\")\n\t}\n\twaitUntil(t, \"Square to exit\", func() bool { return runtime.NumGoroutine() <= before })\n}\n\nfunc TestSumCancelled(t *testing.T) {\n\tctx, cancel := context.WithCancel(context.Background())\n\tcancel()\n\tin := make(chan int) // never closed\n\tif total, err := sumWithin(t, ctx, in); total != 0 || !errors.Is(err, context.Canceled) {\n\t\tt.Fatalf(\"got %d, %v; want 0, context.Canceled\", total, err)\n\t}\n}\n\n// Cancellation closes the upstream channels too, so Sum may see a closed input\n// and a done context at the same time: it must report the cancellation, never a\n// partial total with a nil error.\nfunc TestSumCancelledMidStream(t *testing.T) {\n\tfor range 100 {\n\t\tctx, cancel := context.WithCancel(context.Background())\n\t\tin := make(chan int)\n\t\ttype result struct {\n\t\t\ttotal int\n\t\t\terr   error\n\t\t}\n\t\tdone := make(chan result, 1)\n\t\tgo func() {\n\t\t\ttotal, err := Sum(ctx, in)\n\t\t\tdone <- result{total, err}\n\t\t}()\n\t\tin <- 5\n\t\tcancel()\n\t\tclose(in)\n\t\tselect {\n\t\tcase r := <-done:\n\t\t\tif r.total != 0 || !errors.Is(r.err, context.Canceled) {\n\t\t\t\tt.Fatalf(\"got %d, %v; want 0, context.Canceled\", r.total, r.err)\n\t\t\t}\n\t\tcase <-time.After(5 * time.Second):\n\t\t\tt.Fatal(\"Sum did not return\")\n\t\t}\n\t}\n}"
      },
      "solution": {
        "name": "pipeline.go",
        "code": "// Package pipeline is the reference solution for practice task W5-2.\npackage pipeline\n\nimport \"context\"\n\n// Generate sends nums one by one on the returned channel.\n// It closes the channel after the last value or as soon as ctx is done.\nfunc Generate(ctx context.Context, nums ...int) <-chan int {\n\tout := make(chan int)\n\tgo func() {\n\t\tdefer close(out)\n\t\tfor _, n := range nums {\n\t\t\tselect {\n\t\t\tcase out <- n:\n\t\t\tcase <-ctx.Done():\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}()\n\treturn out\n}\n\n// Square sends n*n for every n received from in.\n// It closes its output when in is closed or ctx is done, even if in is never closed.\nfunc Square(ctx context.Context, in <-chan int) <-chan int {\n\tout := make(chan int)\n\tgo func() {\n\t\tdefer close(out)\n\t\tfor {\n\t\t\tselect {\n\t\t\tcase <-ctx.Done():\n\t\t\t\treturn\n\t\t\tcase n, ok := <-in:\n\t\t\t\tif !ok {\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tselect {\n\t\t\t\tcase out <- n * n:\n\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}()\n\treturn out\n}\n\n// Sum adds up every value from in until in is closed.\n// If ctx is done, it returns 0 and ctx.Err(), even when in has closed too:\n// upstream stages close their outputs on cancellation as well.\nfunc Sum(ctx context.Context, in <-chan int) (int, error) {\n\ttotal := 0\n\tfor {\n\t\tselect {\n\t\tcase <-ctx.Done():\n\t\t\treturn 0, ctx.Err()\n\t\tcase n, ok := <-in:\n\t\t\tif !ok {\n\t\t\t\t// A closed input may be the result of the same cancellation.\n\t\t\t\tif err := ctx.Err(); err != nil {\n\t\t\t\t\treturn 0, err\n\t\t\t\t}\n\t\t\t\treturn total, nil\n\t\t\t}\n\t\t\ttotal += n\n\t\t}\n\t}\n}"
      }
    }
  },
  {
    "id": "p-fanin",
    "code": "W5-3",
    "week": 5,
    "title": "Fan-in: слияние каналов",
    "titleEN": "Fan-in: merging channels",
    "goalRU": "Объединить несколько входных каналов в один и закрыть выход ровно тогда, когда закрыты все входы.",
    "contractRU": [
      "Merge пересылает каждое значение каждого входа в выходной канал; порядок между входами не важен.",
      "Выход закрывается после закрытия всех входов или после отмены ctx.",
      "Merge не закрывает входы: они принадлежат своим отправителям.",
      "Без входов выход закрывается сразу; nil-вход игнорируется — он никогда не закроется."
    ],
    "contractEN": [
      "Merge forwards every value from every input to the output; order across inputs does not matter.",
      "The output is closed after all inputs are closed, or after ctx is done.",
      "Merge never closes the inputs: they belong to their senders.",
      "With no inputs the output closes at once; a nil input is ignored because it never closes."
    ],
    "planTasks": [
      "w5-wed-2",
      "w5-sat-1"
    ],
    "links": [
      "c13",
      "c14",
      "c18",
      "c22",
      "sim3"
    ],
    "hints": [
      "По горутине на вход; все они пишут в один out — значит, ни одна из них не может закрыть out.",
      "Отдельная горутина: wg.Wait(), затем close(out).",
      "Почему nil-вход опасен? Чтение из nil-канала блокирует навсегда, и WaitGroup не дождётся этой горутины, пока ctx не отменён."
    ],
    "talkEN": "Fan-in merges several input channels into one output. One goroutine per input forwards values to the shared output. Because several goroutines send on the output, none of them may close it; a separate goroutine waits on a WaitGroup and closes the output once every forwarder has returned. A forwarder returns when its input is closed or the context is done. Merge never closes the inputs because it does not own them, and it skips nil inputs, which would block forever.",
    "invariantsRU": [
      "`out` закрывает одна горутина после `wg.Wait()`; пересылающие горутины его не закрывают.",
      "`wg.Add` до `go`; nil-вход пропустить — он не закроется; без входов `out` закрыт сразу.",
      "Чтение входа и отправка в `out` — в `select` с `<-ctx.Done()`; входы не закрывать."
    ],
    "pitfalls": [
      "close(out) в каждой пересылающей горутине → panic: close of closed channel или send on closed channel.",
      "wg.Add внутри горутины → close может случиться раньше первой пересылки.",
      "Один select по всем входам без отключения закрытых (присвоить nil) → горячий цикл на закрытом канале."
    ],
    "followUps": [
      "Сделай Merge двух входов без горутин на вход: один select-цикл, закрытый вход отключается присваиванием nil.",
      "reflect.Select для произвольного числа входов — когда это оправдано?"
    ],
    "katas": [
      "k3-1"
    ],
    "fixture": "docs/verification/fixtures/practice/fanin",
    "files": {
      "starter": {
        "name": "fanin.go",
        "code": "// Package fanin: practice task W5-3. Replace the TODO with your solution.\npackage fanin\n\nimport \"context\"\n\n// Merge forwards every value from all inputs to the returned channel.\n// It closes the output after all inputs are closed, or after ctx is done.\n// Merge never closes the inputs: they belong to their senders. A nil input\n// never delivers and is never closed, so Merge ignores it.\nfunc Merge[T any](ctx context.Context, inputs ...<-chan T) <-chan T {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "fanin_test.go",
        "code": "package fanin\n\nimport (\n\t\"context\"\n\t\"runtime\"\n\t\"slices\"\n\t\"testing\"\n\t\"time\"\n)\n\nfunc source(values ...int) <-chan int {\n\tch := make(chan int)\n\tgo func() {\n\t\tdefer close(ch)\n\t\tfor _, v := range values {\n\t\t\tch <- v\n\t\t}\n\t}()\n\treturn ch\n}\n\nfunc collect[T any](t *testing.T, out <-chan T) []T {\n\tt.Helper()\n\tvar got []T\n\ttimeout := time.After(5 * time.Second)\n\tfor {\n\t\tselect {\n\t\tcase v, ok := <-out:\n\t\t\tif !ok {\n\t\t\t\treturn got\n\t\t\t}\n\t\t\tgot = append(got, v)\n\t\tcase <-timeout:\n\t\t\tt.Fatalf(\"output is not closed; received %d values\", len(got))\n\t\t}\n\t}\n}\n\nfunc waitUntil(t *testing.T, what string, cond func() bool) {\n\tt.Helper()\n\tdeadline := time.Now().Add(2 * time.Second)\n\tfor !cond() {\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatalf(\"timed out waiting for: %s\", what)\n\t\t}\n\t\ttime.Sleep(time.Millisecond)\n\t}\n}\n\nfunc TestMergeAll(t *testing.T) {\n\tctx := context.Background()\n\tgot := collect(t, Merge(ctx, source(1, 2, 3), source(10, 20), source(100)))\n\tslices.Sort(got)\n\tif want := []int{1, 2, 3, 10, 20, 100}; !slices.Equal(got, want) {\n\t\tt.Fatalf(\"got %v, want %v\", got, want)\n\t}\n}\n\nfunc TestNoInputs(t *testing.T) {\n\tif got := collect(t, Merge[int](context.Background())); len(got) != 0 {\n\t\tt.Fatalf(\"got %v, want nothing\", got)\n\t}\n}\n\nfunc TestNilInputIgnored(t *testing.T) {\n\tvar never chan int\n\tgot := collect(t, Merge(context.Background(), never, source(7)))\n\tif !slices.Equal(got, []int{7}) {\n\t\tt.Fatalf(\"got %v, want [7]\", got)\n\t}\n}\n\nfunc TestOutputClosedOnlyAfterAllInputs(t *testing.T) {\n\tctx := context.Background()\n\ta := make(chan int)\n\tb := make(chan int)\n\tout := Merge(ctx, a, b)\n\tclose(a)\n\t// b is still open, so out must still deliver values from b.\n\tgo func() { b <- 42 }()\n\tselect {\n\tcase v, ok := <-out:\n\t\tif !ok || v != 42 {\n\t\t\tt.Fatalf(\"got %d, %v; want 42, true: output closed too early?\", v, ok)\n\t\t}\n\tcase <-time.After(2 * time.Second):\n\t\tt.Fatal(\"value from the open input did not arrive\")\n\t}\n\tclose(b)\n\tif got := collect(t, out); len(got) != 0 {\n\t\tt.Fatalf(\"unexpected values %v\", got)\n\t}\n}\n\nfunc TestCancelWithOpenInputs(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\ta := make(chan int) // never closed\n\tb := make(chan int) // never closed\n\tout := Merge(ctx, a, b)\n\tcancel()\n\tcollect(t, out)\n\twaitUntil(t, \"goroutines to exit\", func() bool { return runtime.NumGoroutine() <= before })\n}\n\n// The consumer cancels and stops reading. A forwarder blocked on sending to\n// the output must notice the cancellation, otherwise it leaks.\nfunc TestCancelWithoutReading(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\ta := make(chan int, 1) // open: only cancellation can stop the forwarders\n\tb := make(chan int, 1)\n\ta <- 1\n\tb <- 2\n\tout := Merge(ctx, a, b)\n\t// A design with one goroutine per input takes both values; a single-goroutine\n\t// design takes one. Either way a value is now waiting to be sent to out.\n\twaitUntil(t, \"Merge to take a value\", func() bool { return len(a)+len(b) < 2 })\n\tcancel()\n\twaitUntil(t, \"goroutines to exit while nobody reads\", func() bool { return runtime.NumGoroutine() <= before })\n\tcollect(t, out)\n}"
      },
      "solution": {
        "name": "fanin.go",
        "code": "// Package fanin is the reference solution for practice task W5-3.\npackage fanin\n\nimport (\n\t\"context\"\n\t\"sync\"\n)\n\n// Merge forwards every value from all inputs to the returned channel.\n// It closes the output after all inputs are closed, or after ctx is done.\n// Merge never closes the inputs: they belong to their senders. A nil input\n// never delivers and is never closed, so Merge ignores it.\nfunc Merge[T any](ctx context.Context, inputs ...<-chan T) <-chan T {\n\tout := make(chan T)\n\tvar wg sync.WaitGroup\n\tfor _, in := range inputs {\n\t\tif in == nil {\n\t\t\tcontinue\n\t\t}\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor {\n\t\t\t\tselect {\n\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\treturn\n\t\t\t\tcase v, ok := <-in:\n\t\t\t\t\tif !ok {\n\t\t\t\t\t\treturn\n\t\t\t\t\t}\n\t\t\t\t\tselect {\n\t\t\t\t\tcase out <- v:\n\t\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\t\treturn\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t}\n\t// Several goroutines send to out, so none of them may close it: one closer waits for all.\n\tgo func() {\n\t\twg.Wait()\n\t\tclose(out)\n\t}()\n\treturn out\n}"
      }
    }
  },
  {
    "id": "p-counter",
    "code": "W5-4",
    "week": 5,
    "title": "Счётчик тремя способами",
    "titleEN": "A counter three ways",
    "goalRU": "Сделать один и тот же счётчик через mutex, atomic и горутину-владельца с каналами; убедиться, что все дают одинаковый результат под -race, и сравнить их бенчмарком без поспешных выводов.",
    "contractRU": [
      "Inc и Value безопасны при вызове из многих горутин; после всех Inc значение точное.",
      "MutexCounter — sync.Mutex; AtomicCounter — atomic.Int64; ChanCounter — значение принадлежит одной горутине, остальные общаются с ней через каналы.",
      "Close у ChanCounter останавливает горутину-владельца; после Close счётчик не используют.",
      "Бенчмарк запускай с разным -cpu и записывай цифры без вывода «X всегда быстрее»."
    ],
    "contractEN": [
      "Inc and Value are safe to call from many goroutines; after all Inc calls the value is exact.",
      "MutexCounter uses sync.Mutex; AtomicCounter uses atomic.Int64; ChanCounter gives the value to one goroutine, and others talk to it over channels.",
      "ChanCounter.Close stops the owner goroutine; the counter is not used after Close.",
      "Run the benchmark with different -cpu values and record the numbers without concluding that X is always faster."
    ],
    "planTasks": [
      "w5-thu-2",
      "w5-sat-1"
    ],
    "links": [
      "c15",
      "c20",
      "c21",
      "sim5",
      "sim8"
    ],
    "hints": [
      "atomic.Int64 (Go 1.19+) не нужно инициализировать; копировать его после использования нельзя — счётчики живут по указателю.",
      "У ChanCounter один select-цикл: запрос Inc, запрос значения (с каналом для ответа) и done.",
      "Inc у ChanCounter возвращается, когда владелец принял запрос, — поэтому следующий Value увидит изменение."
    ],
    "talkEN": "The same counter can be built three ways: with an atomic, a mutex or an owner goroutine. For a single number, an atomic add is the simplest and usually the cheapest. A mutex is the general tool, needed once an invariant spans more than one field. The channel version gives the state to one owner goroutine and serializes access through messages; it costs the most per operation, but pays off when the owner does more than count, such as batching or I/O. All three pass the race detector; which is fastest depends on contention and CPU count, so I measure.",
    "invariantsRU": [
      "`MutexCounter.Value` — под тем же `mu`, что `Inc`: чтение без блокировки — тоже гонка.",
      "Счётчики — только по указателю: копия с `sync.Mutex` или `atomic.Int64` независима.",
      "`ChanCounter`: `n` трогает только горутина-владелец; `Close` её останавливает."
    ],
    "pitfalls": [
      "Value без блокировки у MutexCounter — гонка данных, даже если «только читаю».",
      "Копирование MutexCounter или AtomicCounter по значению — копия независима; go vet (copylocks) предупредит.",
      "Забыть Close у ChanCounter — горутина-владелец живёт до конца программы."
    ],
    "followUps": [
      "Добавь Reset(), возвращающий старое значение, и пару count+sum для среднего — где хватает atomic (Swap), а где нужен Mutex?",
      "Счётчики по ключам: map и Mutex против sync.Map — что когда?"
    ],
    "note": "Пример одного запуска (2 vCPU, Go 1.24.7, -benchtime=200ms): mutex ≈ 28 нс, atomic ≈ 19 нс, канал ≈ 390 нс на операцию. На другой машине и с другим -cpu цифры будут другими.",
    "fixture": "docs/verification/fixtures/practice/counter",
    "files": {
      "starter": {
        "name": "counter.go",
        "code": "// Package counter: practice task W5-4. One counter, three ways to make it\n// safe for concurrent use. Replace each TODO with your solution.\npackage counter\n\nimport (\n\t\"sync\"\n\t\"sync/atomic\"\n)\n\n// Counter is safe for concurrent use. Close releases resources;\n// the counter must not be used after Close.\ntype Counter interface {\n\tInc()\n\tValue() int64\n\tClose()\n}\n\n// MutexCounter guards the value with a mutex.\ntype MutexCounter struct {\n\tmu sync.Mutex\n\tn  int64\n}\n\nfunc NewMutexCounter() Counter { return &MutexCounter{} }\n\nfunc (c *MutexCounter) Inc()         { panic(\"TODO\") }\nfunc (c *MutexCounter) Value() int64 { panic(\"TODO\") }\nfunc (c *MutexCounter) Close()       {}\n\n// AtomicCounter uses one atomic word.\ntype AtomicCounter struct {\n\tn atomic.Int64\n}\n\nfunc NewAtomicCounter() Counter { return &AtomicCounter{} }\n\nfunc (c *AtomicCounter) Inc()         { panic(\"TODO\") }\nfunc (c *AtomicCounter) Value() int64 { panic(\"TODO\") }\nfunc (c *AtomicCounter) Close()       {}\n\n// ChanCounter gives the value to one owner goroutine; others talk to it over channels.\ntype ChanCounter struct {\n\t// TODO: channels to the owner goroutine\n}\n\n// NewChanCounter starts the owner goroutine.\nfunc NewChanCounter() Counter {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\nfunc (c *ChanCounter) Inc()         { panic(\"TODO\") }\nfunc (c *ChanCounter) Value() int64 { panic(\"TODO\") }\n\n// Close stops the owner goroutine.\nfunc (c *ChanCounter) Close() { panic(\"TODO\") }"
      },
      "tests": {
        "name": "counter_test.go",
        "code": "package counter\n\nimport (\n\t\"runtime\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n)\n\nvar impls = []struct {\n\tname string\n\tnew  func() Counter\n}{\n\t{\"mutex\", NewMutexCounter},\n\t{\"atomic\", NewAtomicCounter},\n\t{\"channel\", NewChanCounter},\n}\n\nfunc TestConcurrentInc(t *testing.T) {\n\tconst goroutines, perG = 50, 1000\n\tfor _, impl := range impls {\n\t\tt.Run(impl.name, func(t *testing.T) {\n\t\t\tc := impl.new()\n\t\t\tdefer c.Close()\n\t\t\tvar wg sync.WaitGroup\n\t\t\tstop := make(chan struct{})\n\t\t\treaderDone := make(chan struct{})\n\t\t\tgo func() { // reads race with writes unless Value synchronizes too\n\t\t\t\tdefer close(readerDone)\n\t\t\t\tvar last int64\n\t\t\t\tfor {\n\t\t\t\t\tselect {\n\t\t\t\t\tcase <-stop:\n\t\t\t\t\t\treturn\n\t\t\t\t\tdefault:\n\t\t\t\t\t}\n\t\t\t\t\tv := c.Value()\n\t\t\t\t\tif v < last {\n\t\t\t\t\t\tt.Errorf(\"Value() went back from %d to %d\", last, v)\n\t\t\t\t\t\treturn\n\t\t\t\t\t}\n\t\t\t\t\tlast = v\n\t\t\t\t}\n\t\t\t}()\n\t\t\twg.Add(goroutines)\n\t\t\tfor range goroutines {\n\t\t\t\tgo func() {\n\t\t\t\t\tdefer wg.Done()\n\t\t\t\t\tfor range perG {\n\t\t\t\t\t\tc.Inc()\n\t\t\t\t\t}\n\t\t\t\t}()\n\t\t\t}\n\t\t\twg.Wait()\n\t\t\tclose(stop)\n\t\t\t<-readerDone\n\t\t\tif got := c.Value(); got != goroutines*perG {\n\t\t\t\tt.Fatalf(\"Value() = %d, want %d\", got, goroutines*perG)\n\t\t\t}\n\t\t})\n\t}\n}\n\nfunc TestCloseStopsOwnerGoroutine(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tc := NewChanCounter()\n\tc.Inc()\n\tif got := c.Value(); got != 1 {\n\t\tt.Fatalf(\"Value() = %d, want 1\", got)\n\t}\n\tc.Close()\n\tdeadline := time.Now().Add(2 * time.Second)\n\tfor runtime.NumGoroutine() > before {\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatal(\"owner goroutine is still running after Close\")\n\t\t}\n\t\ttime.Sleep(time.Millisecond)\n\t}\n}\n\n// Compare on your machine, with different -cpu values. The numbers depend on\n// the CPU count and contention; they do not prove that one way is always faster.\nfunc BenchmarkInc(b *testing.B) {\n\tfor _, impl := range impls {\n\t\tb.Run(impl.name, func(b *testing.B) {\n\t\t\tc := impl.new()\n\t\t\tdefer c.Close()\n\t\t\tb.RunParallel(func(pb *testing.PB) {\n\t\t\t\tfor pb.Next() {\n\t\t\t\t\tc.Inc()\n\t\t\t\t}\n\t\t\t})\n\t\t})\n\t}\n}"
      },
      "solution": {
        "name": "counter.go",
        "code": "// Package counter is the reference solution for practice task W5-4:\n// one counter, three ways to make it safe for concurrent use.\npackage counter\n\nimport (\n\t\"sync\"\n\t\"sync/atomic\"\n)\n\n// Counter is safe for concurrent use. Close releases resources;\n// the counter must not be used after Close.\ntype Counter interface {\n\tInc()\n\tValue() int64\n\tClose()\n}\n\n// MutexCounter guards the value with a mutex.\ntype MutexCounter struct {\n\tmu sync.Mutex\n\tn  int64\n}\n\nfunc NewMutexCounter() Counter { return &MutexCounter{} }\n\nfunc (c *MutexCounter) Inc() {\n\tc.mu.Lock()\n\tc.n++\n\tc.mu.Unlock()\n}\n\nfunc (c *MutexCounter) Value() int64 {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\treturn c.n\n}\n\nfunc (c *MutexCounter) Close() {}\n\n// AtomicCounter uses one atomic word: enough when the state is a single number.\ntype AtomicCounter struct {\n\tn atomic.Int64\n}\n\nfunc NewAtomicCounter() Counter { return &AtomicCounter{} }\n\nfunc (c *AtomicCounter) Inc()         { c.n.Add(1) }\nfunc (c *AtomicCounter) Value() int64 { return c.n.Load() }\nfunc (c *AtomicCounter) Close()       {}\n\n// ChanCounter gives the value to one owner goroutine; others talk to it over channels.\ntype ChanCounter struct {\n\tinc  chan struct{}\n\tget  chan chan int64\n\tdone chan struct{}\n}\n\nfunc NewChanCounter() Counter {\n\tc := &ChanCounter{\n\t\tinc:  make(chan struct{}),\n\t\tget:  make(chan chan int64),\n\t\tdone: make(chan struct{}),\n\t}\n\tgo c.loop()\n\treturn c\n}\n\nfunc (c *ChanCounter) loop() {\n\tvar n int64 // only this goroutine touches n\n\tfor {\n\t\tselect {\n\t\tcase <-c.inc:\n\t\t\tn++\n\t\tcase reply := <-c.get:\n\t\t\treply <- n\n\t\tcase <-c.done:\n\t\t\treturn\n\t\t}\n\t}\n}\n\n// Inc returns after the owner has received the request, so a later Value sees it.\nfunc (c *ChanCounter) Inc() { c.inc <- struct{}{} }\n\nfunc (c *ChanCounter) Value() int64 {\n\treply := make(chan int64)\n\tc.get <- reply\n\treturn <-reply\n}\n\n// Close stops the owner goroutine.\nfunc (c *ChanCounter) Close() { close(c.done) }"
      }
    }
  },
  {
    "id": "p-safecache",
    "code": "W5-5",
    "week": 5,
    "title": "SafeCache: инвариант под RWMutex",
    "titleEN": "SafeCache: an invariant under RWMutex",
    "goalRU": "Сделать кеш, безопасный для конкурентного использования, который держит составной инвариант и не выпускает наружу ссылки на свои данные.",
    "contractRU": [
      "Set, Get, Delete, Len, Bytes, Snapshot безопасны при вызове из многих горутин.",
      "Инвариант: Bytes() всегда равен сумме len(Value) по всем записям; он меняется под той же блокировкой, что и map.",
      "Get и Snapshot возвращают копии: изменение результата не меняет кеш.",
      "Set копирует входные срезы: изменения у вызывающего после Set не попадают в кеш.",
      "Чтения — под RLock, изменения — под Lock."
    ],
    "contractEN": [
      "Set, Get, Delete, Len, Bytes and Snapshot are safe to call from many goroutines.",
      "Invariant: Bytes() always equals the sum of len(Value) over all items; it changes under the same lock as the map.",
      "Get and Snapshot return copies: changing a result does not change the cache.",
      "Set copies the input slices: changes the caller makes after Set do not reach the cache.",
      "Reads take RLock, changes take Lock."
    ],
    "planTasks": [
      "w5-thu-2",
      "w5-thu-3",
      "w5-sat-1"
    ],
    "links": [
      "c15",
      "c21",
      "q13",
      "q14"
    ],
    "hints": [
      "Срез — это заголовок с указателем на общий массив. Вернуть сохранённый Item как есть — значит отдать память кеша без блокировки.",
      "slices.Clone копирует элементы; строки неизменяемы, поэтому для []string достаточно копии среза.",
      "Копию входа сделай до Lock — под блокировкой меньше работы.",
      "Set существующего ключа: сначала вычти размер старого значения."
    ],
    "talkEN": "SafeCache keeps a map and a byte total that must always agree. So both change under the same write lock, and readers take a read lock. The subtle part is aliasing: an item holds slices, and a slice shares its backing array. If Get returned the stored item, a caller could change cache memory without any lock, which is a data race. So I copy on the way in and on the way out. RWMutex pays off only when reads dominate and read sections are long; otherwise a plain Mutex is as fast or faster, so I'd benchmark.",
    "invariantsRU": [
      "`bytes` меняется под тем же `Lock`, что и map; при замене ключа вычесть старый размер.",
      "Срезы копировать на входе (`Set`) и на выходе (`Get`, `Snapshot`): наружу — не память кеша.",
      "Изменения — под `Lock`, чтения — под `RLock`; «повысить» `RLock` до `Lock` нельзя."
    ],
    "pitfalls": [
      "Вернуть сохранённый Item без копии → гонка данных, когда вызывающий его меняет.",
      "Менять map под RLock → гонка: RLock разрешает только чтение.",
      "Обновлять bytes вне блокировки → читатели видят временно ложный инвариант.",
      "Повысить RLock до Lock нельзя: отпусти RLock, возьми Lock и перепроверь состояние."
    ],
    "followUps": [
      "Добавь TTL: записи истекают — кто и когда их удаляет?",
      "Ограничь Bytes сверху и вытесняй самые старые записи (LRU)."
    ],
    "fixture": "docs/verification/fixtures/practice/safecache",
    "files": {
      "starter": {
        "name": "safecache.go",
        "code": "// Package safecache: practice task W5-5. Replace each TODO with your solution.\npackage safecache\n\nimport \"sync\"\n\n// Item is a cached value. Its slices are mutable: decide what the cache must\n// do so that callers never share memory with it.\ntype Item struct {\n\tValue []byte\n\tTags  []string\n}\n\n// Cache is safe for concurrent use.\n//\n// Invariant, kept under one lock: bytes == sum of len(Value) over all items.\ntype Cache struct {\n\tmu    sync.RWMutex\n\titems map[string]Item\n\tbytes int\n}\n\nfunc New() *Cache {\n\treturn &Cache{items: make(map[string]Item)}\n}\n\nfunc (c *Cache) Set(key string, it Item)     { panic(\"TODO\") }\nfunc (c *Cache) Get(key string) (Item, bool) { panic(\"TODO\") }\nfunc (c *Cache) Delete(key string) bool      { panic(\"TODO\") }\nfunc (c *Cache) Len() int                    { panic(\"TODO\") }\nfunc (c *Cache) Bytes() int                  { panic(\"TODO\") } // total length of all values\nfunc (c *Cache) Snapshot() map[string]Item   { panic(\"TODO\") } // a deep copy of all items"
      },
      "tests": {
        "name": "safecache_test.go",
        "code": "package safecache\n\nimport (\n\t\"fmt\"\n\t\"math/rand/v2\"\n\t\"sync\"\n\t\"testing\"\n)\n\nfunc TestGetReturnsCopy(t *testing.T) {\n\tc := New()\n\tc.Set(\"a\", Item{Value: []byte(\"xyz\"), Tags: []string{\"t1\"}})\n\tit, _ := c.Get(\"a\")\n\tit.Value[0] = '!'\n\tit.Tags[0] = \"changed\"\n\tagain, _ := c.Get(\"a\")\n\tif string(again.Value) != \"xyz\" || again.Tags[0] != \"t1\" {\n\t\tt.Fatalf(\"cache changed through a returned item: %q %v\", again.Value, again.Tags)\n\t}\n}\n\nfunc TestSetCopiesInput(t *testing.T) {\n\tc := New()\n\tv := []byte(\"abc\")\n\ttags := []string{\"t1\"}\n\tc.Set(\"a\", Item{Value: v, Tags: tags})\n\tv[0] = '!'\n\ttags[0] = \"changed\"\n\tit, _ := c.Get(\"a\")\n\tif string(it.Value) != \"abc\" || it.Tags[0] != \"t1\" {\n\t\tt.Fatalf(\"cache changed through the caller's slices: %q %v\", it.Value, it.Tags)\n\t}\n}\n\nfunc TestSnapshotIsIndependent(t *testing.T) {\n\tc := New()\n\tc.Set(\"a\", Item{Value: []byte(\"one\"), Tags: []string{\"t1\"}})\n\tsnap := c.Snapshot()\n\tsnap[\"a\"].Value[0] = '!'\n\tsnap[\"a\"].Tags[0] = \"changed\"\n\tdelete(snap, \"a\")\n\tif it, ok := c.Get(\"a\"); !ok || string(it.Value) != \"one\" || it.Tags[0] != \"t1\" {\n\t\tt.Fatalf(\"cache changed through a snapshot: %q %v %v\", it.Value, it.Tags, ok)\n\t}\n}\n\nfunc TestDeleteMissing(t *testing.T) {\n\tc := New()\n\tc.Set(\"a\", Item{Value: []byte(\"1234\")})\n\tif c.Delete(\"missing\") {\n\t\tt.Fatal(\"Delete of a missing key reported true\")\n\t}\n\tif c.Bytes() != 4 || c.Len() != 1 {\n\t\tt.Fatalf(\"Bytes=%d Len=%d, want 4 and 1\", c.Bytes(), c.Len())\n\t}\n}\n\nfunc TestBytesInvariantUnderConcurrency(t *testing.T) {\n\tc := New()\n\tvar wg sync.WaitGroup\n\tfor g := range 8 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tr := rand.New(rand.NewPCG(uint64(g), 1))\n\t\t\tfor range 2000 {\n\t\t\t\tkey := fmt.Sprint(r.IntN(50))\n\t\t\t\tswitch r.IntN(5) {\n\t\t\t\tcase 0:\n\t\t\t\t\tc.Set(key, Item{Value: make([]byte, r.IntN(100))})\n\t\t\t\tcase 1:\n\t\t\t\t\tc.Delete(key)\n\t\t\t\tcase 2: // readers must lock too, or -race reports them\n\t\t\t\t\t_, _ = c.Len(), c.Bytes()\n\t\t\t\tcase 3:\n\t\t\t\t\tfor _, it := range c.Snapshot() {\n\t\t\t\t\t\t_ = len(it.Value)\n\t\t\t\t\t}\n\t\t\t\tdefault:\n\t\t\t\t\tif it, ok := c.Get(key); ok && len(it.Value) > 0 {\n\t\t\t\t\t\tit.Value[0] = 1 // must not race with the cache\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t}\n\twg.Wait()\n\tsum := 0\n\tfor _, it := range c.Snapshot() {\n\t\tsum += len(it.Value)\n\t}\n\tif got := c.Bytes(); got != sum {\n\t\tt.Fatalf(\"Bytes() = %d, but values add up to %d\", got, sum)\n\t}\n}"
      },
      "solution": {
        "name": "safecache.go",
        "code": "// Package safecache is the reference solution for practice task W5-5.\npackage safecache\n\nimport (\n\t\"maps\"\n\t\"slices\"\n\t\"sync\"\n)\n\n// Item is a cached value. Its slices are mutable, so the cache copies them\n// on the way in and on the way out: callers never share memory with the cache.\ntype Item struct {\n\tValue []byte\n\tTags  []string\n}\n\nfunc (it Item) clone() Item {\n\treturn Item{Value: slices.Clone(it.Value), Tags: slices.Clone(it.Tags)}\n}\n\n// Cache is safe for concurrent use.\n//\n// Invariant, kept under one lock: bytes == sum of len(Value) over all items.\ntype Cache struct {\n\tmu    sync.RWMutex\n\titems map[string]Item\n\tbytes int\n}\n\nfunc New() *Cache {\n\treturn &Cache{items: make(map[string]Item)}\n}\n\nfunc (c *Cache) Set(key string, it Item) {\n\tit = it.clone() // copy before taking the lock: the caller may change its slices later\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\tif old, ok := c.items[key]; ok {\n\t\tc.bytes -= len(old.Value)\n\t}\n\tc.items[key] = it\n\tc.bytes += len(it.Value)\n}\n\nfunc (c *Cache) Get(key string) (Item, bool) {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\tit, ok := c.items[key]\n\tif !ok {\n\t\treturn Item{}, false\n\t}\n\treturn it.clone(), true\n}\n\nfunc (c *Cache) Delete(key string) bool {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\told, ok := c.items[key]\n\tif !ok {\n\t\treturn false\n\t}\n\tdelete(c.items, key)\n\tc.bytes -= len(old.Value)\n\treturn true\n}\n\nfunc (c *Cache) Len() int {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\treturn len(c.items)\n}\n\n// Bytes returns the total length of all values.\nfunc (c *Cache) Bytes() int {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\treturn c.bytes\n}\n\n// Snapshot returns a deep copy of all items.\nfunc (c *Cache) Snapshot() map[string]Item {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\tout := make(map[string]Item, len(c.items))\n\tfor k, it := range maps.All(c.items) {\n\t\tout[k] = it.clone()\n\t}\n\treturn out\n}"
      }
    }
  },
  {
    "id": "p-peak",
    "code": "W5-6",
    "week": 5,
    "title": "Максимум из многих горутин: CAS-цикл на atomic.Int64",
    "titleEN": "A peak from many goroutines: a CAS loop on atomic.Int64",
    "goalRU": "Хранить наибольшее из значений, которые присылают многие горутины, только средствами sync/atomic и не терять ни одного обновления — и увидеть, почему «прочитать, сравнить, записать» — три шага, а не одна атомарная операция.",
    "contractRU": [
      "Peak хранит наибольшее из значений, переданных в Observe; значения неотрицательные, нулевой Peak готов к работе и хранит 0.",
      "Observe(x) и Load() безопасны из многих горутин; только sync/atomic — тип atomic.Int64 (Go 1.19+), без мьютекса.",
      "После всех Observe значение точно равно максимуму: ни одно обновление не теряется.",
      "Тест: 8 горутин по 2000 значений, 50 раундов; итог сравнивается с известным максимумом."
    ],
    "contractEN": [
      "Peak keeps the largest value passed to Observe; values are non-negative, and the zero Peak is ready to use and holds 0.",
      "Observe(x) and Load() are safe from many goroutines; only sync/atomic — the atomic.Int64 type (Go 1.19+), no mutex.",
      "After all Observe calls the value is exactly the maximum: no update is lost.",
      "The test runs 8 goroutines with 2000 values each, 50 rounds, and compares the result with the known maximum."
    ],
    "planTasks": [
      "w5-thu-5"
    ],
    "links": [
      "c20",
      "c2",
      "sim5",
      "c74"
    ],
    "refs": [
      {
        "t": "sync/atomic: Int64.CompareAndSwap",
        "u": "https://pkg.go.dev/sync/atomic@go1.27.3#Int64.CompareAndSwap"
      },
      {
        "t": "The Go Memory Model: Atomic Values",
        "u": "https://go.dev/ref/mem#atomic"
      }
    ],
    "hints": [
      "Load, сравнение и Store по отдельности атомарны, а вместе — нет: между Load и Store другая горутина успевает записать большее значение, и Store его затрёт.",
      "CompareAndSwap(old, new) записывает new, только если значение всё ещё old, и сообщает, получилось ли. Не получилось — значение изменили: прочитай снова и повтори.",
      "Выход из цикла — когда x не больше текущего значения (записывать нечего) или CAS удался.",
      "-race эту ошибку не видит: все обращения атомарные, гонки данных нет. Это race condition без data race (c2) — ловит только итог теста."
    ],
    "talkEN": "Observe raises a shared maximum from many goroutines without a mutex. Loading the value, comparing and storing are three separate steps: two goroutines can both read five, one stores nine, the other stores seven, and nine is lost. The race detector stays silent, because every access is atomic; the bug is a lost update, not a data race. A compare-and-swap loop fixes it: read the current value, return if x is not larger, otherwise swap only if the value is still the one I read. If another goroutine got there first, I read again. An atomic operation is indivisible on one variable and orders memory like a lock, but it cannot make several variables change together; for that I need a mutex, or one atomic pointer to an immutable value.",
    "invariantsRU": [
      "Значение меняется только через `CompareAndSwap`: запись проходит, лишь если с момента чтения его никто не изменил.",
      "Цикл повторяется, пока `x` больше текущего значения и CAS не удался; меньшее значение не пишется никогда.",
      "Мьютекса нет: всё состояние — одно `atomic.Int64`."
    ],
    "pitfalls": [
      "if x > p.v.Load() { p.v.Store(x) } — две горутины читают 5, одна пишет 9, другая 7: максимум 7, а -race молчит.",
      "Одна попытка CompareAndSwap без цикла — проигравшая горутина молча теряет своё значение.",
      "Перевёрнутое сравнение в условии выхода — максимум не растёт, а меньшие значения перезаписывают большие.",
      "Копия Peak после первого использования — независимое значение: atomic-типы, как и мьютекс, не копируют."
    ],
    "followUps": [
      "Минимум и максимум вместе, согласованной парой: хватит ли двух atomic.Int64 или нужен atomic.Pointer к неизменяемой паре (С6)?",
      "Вариация: счётчик событий на обычном int64 — n++ из 100 горутин, -race показывает DATA RACE. Почему для счётчика хватает atomic.Int64.Add без цикла, а для максимума — нет?",
      "Когда горутина-владелец с каналом (как в W5-4) удобнее CAS-цикла?"
    ],
    "katas": [
      "s1-1"
    ],
    "fixture": "docs/verification/fixtures/practice/peak",
    "files": {
      "starter": {
        "name": "peak.go",
        "code": "// Package peak: a practice task. Replace each TODO with your solution.\npackage peak\n\nimport \"sync/atomic\"\n\n// Peak keeps the largest value passed to Observe. Values are non-negative; the\n// zero Peak is ready to use and holds 0. It is safe for concurrent use.\n// Use only sync/atomic: no mutex.\ntype Peak struct {\n\tv atomic.Int64\n}\n\n// Observe raises the peak to x if x is larger. No update may be lost, even when\n// many goroutines call Observe at once.\nfunc (p *Peak) Observe(x int64) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Load returns the largest value observed so far.\nfunc (p *Peak) Load() int64 {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "peak_test.go",
        "code": "package peak\n\nimport (\n\t\"sync\"\n\t\"testing\"\n)\n\nfunc TestObserveKeepsTheLargest(t *testing.T) {\n\tvar p Peak\n\tif got := p.Load(); got != 0 {\n\t\tt.Fatalf(\"zero Peak: Load() = %d, want 0\", got)\n\t}\n\tfor _, x := range []int64{3, 9, 7, 9, 0} {\n\t\tp.Observe(x)\n\t}\n\tif got := p.Load(); got != 9 {\n\t\tt.Fatalf(\"after Observe 3, 9, 7, 9, 0: Load() = %d, want 9\", got)\n\t}\n}\n\n// Eight goroutines observe interleaved values; the largest is known. A load, a\n// comparison and a separate store lose an update when another goroutine stores\n// in between, and -race stays silent: every access is atomic. Only the result shows it.\nfunc TestNoUpdateIsLost(t *testing.T) {\n\tconst goroutines, values = 8, 2000\n\twant := int64((values-1)*goroutines + goroutines - 1)\n\tfor round := range 50 {\n\t\tvar p Peak\n\t\tvar wg sync.WaitGroup\n\t\tfor g := range goroutines {\n\t\t\twg.Add(1)\n\t\t\tgo func() {\n\t\t\t\tdefer wg.Done()\n\t\t\t\tfor i := range values {\n\t\t\t\t\tp.Observe(int64(i*goroutines + g))\n\t\t\t\t}\n\t\t\t}()\n\t\t}\n\t\twg.Wait()\n\t\tif got := p.Load(); got != want {\n\t\t\tt.Fatalf(\"round %d: Load() = %d, want %d: a larger value was overwritten by a smaller one\", round, got, want)\n\t\t}\n\t}\n}"
      },
      "solution": {
        "name": "peak.go",
        "code": "// Package peak is the reference solution for the practice task: the largest\n// value seen by many goroutines, kept in one atomic.Int64 by a compare-and-swap loop.\npackage peak\n\nimport \"sync/atomic\"\n\n// Peak keeps the largest value passed to Observe. Values are non-negative; the\n// zero Peak is ready to use and holds 0. It is safe for concurrent use.\ntype Peak struct {\n\tv atomic.Int64\n}\n\n// Observe raises the peak to x if x is larger. Load, compare and Store would be\n// three steps: another goroutine may store a larger value between them, and the\n// Store would overwrite it. CompareAndSwap stores x only if the value is still\n// the one compared with; if another goroutine got there first, compare again.\nfunc (p *Peak) Observe(x int64) {\n\tfor {\n\t\tcur := p.v.Load()\n\t\tif x <= cur || p.v.CompareAndSwap(cur, x) {\n\t\t\treturn\n\t\t}\n\t}\n}\n\n// Load returns the largest value observed so far.\nfunc (p *Peak) Load() int64 { return p.v.Load() }"
      }
    }
  },
  {
    "id": "p-registry",
    "code": "W5-7",
    "week": 5,
    "title": "Реестр под мьютексом: Unlock на каждом пути",
    "titleEN": "A registry under a mutex: Unlock on every path",
    "goalRU": "Защитить map мьютексом так, чтобы ни ошибка, ни копия значения, ни забытая блокировка не оставили реестр сломанным: Lock и сразу defer Unlock, ресивер-указатель, ошибка с %w.",
    "contractRU": [
      "Registry — имена с ID; Add(name, id) и Len() безопасны из многих горутин.",
      "Повторное имя — ошибка, которая оборачивает ErrExists (проверка errors.Is); реестр работает дальше.",
      "Методы — на указателе: Registry с мьютексом не копируется.",
      "Unlock — на каждом пути выхода, в том числе с ошибкой: следующий Add не должен ждать вечно."
    ],
    "contractEN": [
      "Registry maps names to IDs; Add(name, id) and Len() are safe from many goroutines.",
      "A repeated name is an error that wraps ErrExists (checked with errors.Is), and the registry keeps working.",
      "Pointer receivers: a Registry with a mutex is not copied.",
      "Unlock on every return path, including the error: the next Add must not wait forever."
    ],
    "planTasks": [
      "w5-thu-6",
      "w8-sat-10"
    ],
    "links": [
      "c21",
      "c55",
      "c15",
      "q8",
      "c74"
    ],
    "refs": [
      {
        "t": "sync: Mutex",
        "u": "https://pkg.go.dev/sync@go1.27.3#Mutex"
      },
      {
        "t": "Effective Go: Defer",
        "u": "https://go.dev/doc/effective_go#defer"
      }
    ],
    "hints": [
      "r.mu.Lock() и сразу defer r.mu.Unlock() — тогда return с ошибкой не оставит мьютекс запертым.",
      "Ресивер-значение копирует всю структуру вместе с мьютексом: каждый вызов запирает свою копию, а map у копий общая — защиты нет. go vet (copylocks) это видит, но go test этой проверки не запускает.",
      "Len — тоже под мьютексом: чтение map во время записи — гонка данных.",
      "Ошибку собери через fmt.Errorf с %w и ErrExists: вызывающий проверит её errors.Is, а текст назовёт имя."
    ],
    "talkEN": "The registry is a map guarded by one mutex. Add locks and immediately defers the unlock, so the early return for a duplicate name cannot leave the mutex locked; otherwise the next caller waits forever. The methods have pointer receivers: a value receiver copies the struct with its mutex, every call locks its own copy, and the map underneath is still shared, so the protection is gone. The race detector shows it at run time, and go vet catches the copy before that. A duplicate is an error that wraps a sentinel, so callers can branch with errors dot Is. Under the lock I only touch the map: no logging, no network calls, nothing slow.",
    "invariantsRU": [
      "`Lock` и сразу `defer Unlock` — в `Add` и `Len`: ни один путь выхода не оставляет мьютекс запертым.",
      "Все методы — на `*Registry`: мьютекс не копируется.",
      "Повторное имя не меняет старый ID и возвращает ошибку с `%w` на `ErrExists`."
    ],
    "pitfalls": [
      "return с ошибкой до Unlock без defer → следующий Add ждёт вечно.",
      "func (r Registry) Add — копия мьютекса: блокировка ничего не защищает, -race видит гонку на map.",
      "Add без блокировки → fatal error: concurrent map writes или DATA RACE.",
      "Повторный Lock в той же горутине — например, Add вызывает Len под той же блокировкой → взаимная блокировка: sync.Mutex не реентерабельный."
    ],
    "followUps": [
      "Добавь лимит размера: Add проверяет Len() — что сломается и как разделить на публичный метод с блокировкой и внутренний без неё (как в С3)?",
      "Реестр у горутины-владельца с каналом запросов — когда это проще мьютекса?",
      "Почему запись в лог или внешний вызов под блокировкой — плохая идея?"
    ],
    "katas": [
      "s1-2"
    ],
    "fixture": "docs/verification/fixtures/practice/registry",
    "files": {
      "starter": {
        "name": "registry.go",
        "code": "// Package registry: a practice task. Replace each TODO with your solution.\npackage registry\n\nimport (\n\t\"errors\"\n\t\"sync\"\n)\n\n// ErrExists means the name is already registered.\nvar ErrExists = errors.New(\"already registered\")\n\n// Registry maps names to IDs. It must be safe for concurrent use.\ntype Registry struct {\n\tmu    sync.Mutex\n\tnames map[string]int\n}\n\nfunc New() *Registry { return &Registry{names: map[string]int{}} }\n\n// Add registers name with id. A name that is already there is an error that\n// wraps ErrExists; the registry must keep working after it.\nfunc (r *Registry) Add(name string, id int) error {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Len returns the number of registered names.\nfunc (r *Registry) Len() int {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "registry_test.go",
        "code": "package registry\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n)\n\nfunc TestAddAndLen(t *testing.T) {\n\tr := New()\n\tif err := r.Add(\"alice\", 1); err != nil {\n\t\tt.Fatalf(\"Add(alice) = %v, want nil\", err)\n\t}\n\terr := r.Add(\"alice\", 2)\n\tif !errors.Is(err, ErrExists) {\n\t\tt.Fatalf(\"second Add(alice) = %v, want an error that wraps ErrExists\", err)\n\t}\n\tif err := r.Add(\"bob\", 3); err != nil {\n\t\tt.Fatalf(\"Add(bob) = %v, want nil\", err)\n\t}\n\tif n := r.Len(); n != 2 {\n\t\tt.Fatalf(\"Len() = %d, want 2\", n)\n\t}\n}\n\n// Eight goroutines add names while another one reads Len. Without the mutex,\n// -race reports the map access, or the runtime stops with concurrent map writes.\nfunc TestConcurrentAdd(t *testing.T) {\n\tr := New()\n\tstop := make(chan struct{})\n\treader := make(chan struct{})\n\tgo func() {\n\t\tdefer close(reader)\n\t\tfor {\n\t\t\tselect {\n\t\t\tcase <-stop:\n\t\t\t\treturn\n\t\t\tdefault:\n\t\t\t\tr.Len()\n\t\t\t}\n\t\t}\n\t}()\n\tvar wg sync.WaitGroup\n\tfor g := range 8 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor i := range 500 {\n\t\t\t\tif err := r.Add(fmt.Sprint(g, \"-\", i), i); err != nil {\n\t\t\t\t\tt.Errorf(\"Add: %v\", err)\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t}\n\twg.Wait()\n\tclose(stop)\n\t<-reader\n\tif n := r.Len(); n != 4000 {\n\t\tt.Fatalf(\"Len() = %d after 8 goroutines × 500 names, want 4000\", n)\n\t}\n}\n\n// After a failed Add the registry must still work. A return on the error path\n// before Unlock leaves the mutex locked, and the next Add waits forever.\n// synctest does not see a sync.Mutex wait, so the test waits with a timeout.\nfunc TestWorksAfterError(t *testing.T) {\n\tr := New()\n\tif err := r.Add(\"alice\", 1); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tdone := make(chan error, 1)\n\tgo func() {\n\t\tif err := r.Add(\"alice\", 2); !errors.Is(err, ErrExists) {\n\t\t\tdone <- fmt.Errorf(\"second Add(alice) = %v, want ErrExists\", err)\n\t\t\treturn\n\t\t}\n\t\tdone <- r.Add(\"bob\", 3)\n\t}()\n\tselect {\n\tcase err := <-done:\n\t\tif err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\tcase <-time.After(2 * time.Second):\n\t\tt.Fatal(\"Add after an error is stuck: is the mutex unlocked on the error path?\")\n\t}\n}"
      },
      "solution": {
        "name": "registry.go",
        "code": "// Package registry is the reference solution for the practice task: names\n// mapped to IDs, guarded by a mutex that is unlocked on every return path.\npackage registry\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"sync\"\n)\n\n// ErrExists means the name is already registered.\nvar ErrExists = errors.New(\"already registered\")\n\n// Registry maps names to IDs. It is safe for concurrent use. Its methods have\n// pointer receivers: a copied Registry would copy the mutex, and the copy\n// would guard nothing.\ntype Registry struct {\n\tmu    sync.Mutex\n\tnames map[string]int\n}\n\nfunc New() *Registry { return &Registry{names: map[string]int{}} }\n\n// Add registers name with id. A name that is already there is an error that\n// wraps ErrExists; the registry keeps working after it. defer unlocks on both\n// paths, so the early return cannot leave the mutex locked.\nfunc (r *Registry) Add(name string, id int) error {\n\tr.mu.Lock()\n\tdefer r.mu.Unlock()\n\tif _, ok := r.names[name]; ok {\n\t\treturn fmt.Errorf(\"add %q: %w\", name, ErrExists)\n\t}\n\tr.names[name] = id\n\treturn nil\n}\n\n// Len returns the number of registered names.\nfunc (r *Registry) Len() int {\n\tr.mu.Lock()\n\tdefer r.mu.Unlock()\n\treturn len(r.names)\n}"
      }
    }
  },
  {
    "id": "p-rwcache",
    "code": "W5-8",
    "week": 5,
    "title": "Кэш под RWMutex: без повторного RLock",
    "titleEN": "A cache under RWMutex: no second RLock",
    "goalRU": "Сделать кэш на sync.RWMutex, который читают многие горутины и изредка пишет одна, — и не попасть во взаимную блокировку, когда метод под RLock зовёт другой метод, который берёт RLock ещё раз.",
    "contractRU": [
      "Cache с Get, GetOrDefault, Set и Len безопасен из многих горутин: чтения — под RLock, запись — под Lock.",
      "Set и Get даны; GetOrDefault и Len — твои.",
      "Метод, который уже держит RLock, не берёт его повторно: ждущий Lock не пускает новых читателей, и второй RLock ждёт писателя, а писатель — первый RLock.",
      "Продолжение W5-5: там инвариант под RWMutex, здесь — блокировка без повторного захвата."
    ],
    "contractEN": [
      "Cache with Get, GetOrDefault, Set and Len is safe from many goroutines: reads under RLock, writes under Lock.",
      "Set and Get are given; GetOrDefault and Len are yours.",
      "A method that already holds RLock does not take it again: a waiting Lock keeps new readers out, so the second RLock waits for the writer, and the writer waits for the first RLock.",
      "Continues W5-5: there the invariant is under RWMutex, here the lock is never taken twice."
    ],
    "planTasks": [
      "w5-sat-6",
      "w9-sat-11"
    ],
    "links": [
      "c21",
      "c55",
      "q8",
      "c74"
    ],
    "refs": [
      {
        "t": "sync: RWMutex",
        "u": "https://pkg.go.dev/sync@go1.27.3#RWMutex"
      }
    ],
    "hints": [
      "Соблазн — вызвать Get внутри GetOrDefault. Get берёт RLock, а GetOrDefault уже держит его: второй RLock встанет за ждущим писателем.",
      "Выход — неэкспортируемый get без блокировки: он ожидает, что блокировку держит вызывающий. Публичные методы блокируют, внутренние — нет.",
      "Len — тоже чтение map: под RLock.",
      "Тест гоняет читателей и писателя одновременно: взаимная блокировка срабатывает, когда писатель встаёт в очередь между двумя RLock одного читателя. Ожидание на sync.RWMutex synctest не видит, поэтому тест ждёт 5 с."
    ],
    "talkEN": "A read-write mutex lets many readers in at once and gives a writer exclusive access. Its documentation forbids recursive read locking: once a writer is waiting, new read locks wait for it, so that writers are not starved. If GetOrDefault holds a read lock and calls Get, which takes another one, and a writer arrives between the two, the reader waits for the writer and the writer waits for the reader. So I keep an unexported get that expects the caller to hold the lock: public methods lock, internal ones do not. A read-write mutex is not always faster than a plain one; with short critical sections its extra bookkeeping can cost more, so I measure before choosing it.",
    "invariantsRU": [
      "Каждый публичный метод берёт блокировку один раз: `Set` — `Lock`, остальные — `RLock`.",
      "`GetOrDefault` читает через внутренний `get` под своим `RLock`, а не через `Get`.",
      "map читается и пишется только под блокировкой, в том числе в `Len`."
    ],
    "pitfalls": [
      "GetOrDefault под RLock зовёт Get → второй RLock за ждущим писателем: стоят все.",
      "Set под RLock → запись идёт параллельно с читателями: DATA RACE.",
      "Get или Len без блокировки → гонка с Set.",
      "Считать, что RWMutex всегда быстрее Mutex: при коротких секциях он может проиграть — замерь у себя."
    ],
    "followUps": [
      "Бенчмарк Mutex против RWMutex при 90% чтений с разным -cpu: где RWMutex выигрывает, а где нет? Цифры — только свои.",
      "Вариация: верни в GetOrDefault вызов Get, запусти тест с -timeout 5s и найди в дампе горутин строку, где читатель ждёт второй RLock.",
      "Когда sync.Map лучше map под RWMutex (С7)?"
    ],
    "katas": [
      "s2-1"
    ],
    "fixture": "docs/verification/fixtures/practice/rwcache",
    "files": {
      "starter": {
        "name": "rwcache.go",
        "code": "// Package rwcache: a practice task. Replace each TODO with your solution.\npackage rwcache\n\nimport \"sync\"\n\n// Cache maps keys to values. It must be safe for concurrent use: reads under\n// RLock, writes under Lock.\ntype Cache struct {\n\tmu sync.RWMutex\n\tm  map[string]int\n}\n\nfunc New() *Cache { return &Cache{m: map[string]int{}} }\n\nfunc (c *Cache) Set(k string, v int) {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\tc.m[k] = v\n}\n\nfunc (c *Cache) Get(k string) (int, bool) {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\tv, ok := c.m[k]\n\treturn v, ok\n}\n\n// GetOrDefault returns the value of k, or d if k is missing.\nfunc (c *Cache) GetOrDefault(k string, d int) int {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Len returns the number of keys.\nfunc (c *Cache) Len() int {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "rwcache_test.go",
        "code": "package rwcache\n\nimport (\n\t\"strconv\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n)\n\nfunc TestGetSetDefault(t *testing.T) {\n\tc := New()\n\tc.Set(\"a\", 1)\n\tif v, ok := c.Get(\"a\"); !ok || v != 1 {\n\t\tt.Fatalf(\"Get(a) = %d, %v; want 1, true\", v, ok)\n\t}\n\tif v := c.GetOrDefault(\"a\", 7); v != 1 {\n\t\tt.Fatalf(\"GetOrDefault(a, 7) = %d, want 1\", v)\n\t}\n\tif v := c.GetOrDefault(\"b\", 7); v != 7 {\n\t\tt.Fatalf(\"GetOrDefault(b, 7) = %d, want 7\", v)\n\t}\n\tif n := c.Len(); n != 1 {\n\t\tt.Fatalf(\"Len() = %d, want 1\", n)\n\t}\n}\n\n// Four readers call Get, GetOrDefault and Len while a writer sets 20000 values.\n// A read lock taken twice in one call deadlocks as soon as the writer waits\n// between the two RLock calls: a waiting Lock blocks new readers. synctest does\n// not see a sync.RWMutex wait, so the test gives the work 5 seconds; -race sees\n// a read or a write without the lock.\nfunc TestReadersAndWriter(t *testing.T) {\n\tc := New()\n\tstop := make(chan struct{})\n\tdone := make(chan struct{})\n\tvar wg sync.WaitGroup\n\tfor r := range 4 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor i := 0; ; i++ {\n\t\t\t\tselect {\n\t\t\t\tcase <-stop:\n\t\t\t\t\treturn\n\t\t\t\tdefault:\n\t\t\t\t}\n\t\t\t\tk := strconv.Itoa((i + r) % 16)\n\t\t\t\tswitch i % 3 {\n\t\t\t\tcase 0:\n\t\t\t\t\tc.GetOrDefault(k, -1)\n\t\t\t\tcase 1:\n\t\t\t\t\tc.Get(k)\n\t\t\t\tdefault:\n\t\t\t\t\tc.Len()\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t}\n\tgo func() {\n\t\tfor i := range 20000 {\n\t\t\tc.Set(strconv.Itoa(i%16), i)\n\t\t}\n\t\tclose(stop)\n\t\twg.Wait()\n\t\tclose(done)\n\t}()\n\tselect {\n\tcase <-done:\n\tcase <-time.After(5 * time.Second):\n\t\tt.Fatal(\"readers and the writer are stuck: is a read lock taken twice in one call?\")\n\t}\n\tif n := c.Len(); n != 16 {\n\t\tt.Fatalf(\"Len() = %d, want 16\", n)\n\t}\n}"
      },
      "solution": {
        "name": "rwcache.go",
        "code": "// Package rwcache is the reference solution for the practice task: a\n// read-mostly cache under sync.RWMutex where no method takes a read lock twice.\npackage rwcache\n\nimport \"sync\"\n\n// Cache maps keys to values. It is safe for concurrent use: reads under RLock,\n// writes under Lock.\ntype Cache struct {\n\tmu sync.RWMutex\n\tm  map[string]int\n}\n\nfunc New() *Cache { return &Cache{m: map[string]int{}} }\n\nfunc (c *Cache) Set(k string, v int) {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\tc.m[k] = v\n}\n\nfunc (c *Cache) Get(k string) (int, bool) {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\treturn c.get(k)\n}\n\n// get expects the caller to hold the lock and never locks itself.\nfunc (c *Cache) get(k string) (int, bool) {\n\tv, ok := c.m[k]\n\treturn v, ok\n}\n\n// GetOrDefault reads under one read lock. Calling Get here would take RLock a\n// second time, and a writer waiting between the two calls blocks the second\n// RLock: the reader waits for the writer, the writer for the reader.\nfunc (c *Cache) GetOrDefault(k string, d int) int {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\tif v, ok := c.get(k); ok {\n\t\treturn v\n\t}\n\treturn d\n}\n\nfunc (c *Cache) Len() int {\n\tc.mu.RLock()\n\tdefer c.mu.RUnlock()\n\treturn len(c.m)\n}"
      }
    }
  },
  {
    "id": "p-lazyload",
    "code": "W5-9",
    "week": 5,
    "title": "Ленивая загрузка: одна на всех и повтор после ошибки",
    "titleEN": "Lazy loading: one load for all callers, a retry after an error",
    "goalRU": "Загрузить конфиг при первом обращении так, чтобы одновременные вызовы ждали одну загрузку, а неудачная загрузка не запоминалась навсегда, — и понять, почему sync.Once здесь не подходит как есть.",
    "contractRU": [
      "Lazy.Get() загружает конфиг при первом вызове; одновременные вызовы ждут одну загрузку: загрузчик вызывается один раз на успех.",
      "Если загрузка вернула ошибку, её получает вызвавший, а следующий Get пробует снова.",
      "После успеха Get возвращает сохранённый конфиг и загрузчик больше не вызывает.",
      "Одной фразой: почему sync.Once здесь не подходит как есть."
    ],
    "contractEN": [
      "Lazy.Get() loads the config on the first call; concurrent calls wait for one load: the loader runs once per success.",
      "If the load returns an error, the caller gets it, and the next Get tries again.",
      "After a success Get returns the stored config and does not call the loader again.",
      "In one sentence: why sync.Once alone does not fit here."
    ],
    "planTasks": [
      "w5-sat-7",
      "w8-sat-9",
      "w10-sat-9"
    ],
    "links": [
      "c22",
      "q13",
      "c74"
    ],
    "refs": [
      {
        "t": "sync: Once",
        "u": "https://pkg.go.dev/sync@go1.27.3#Once"
      },
      {
        "t": "sync: OnceValues",
        "u": "https://pkg.go.dev/sync@go1.27.3#OnceValues"
      }
    ],
    "hints": [
      "Мьютекс и флаг loaded: проверка флага, загрузка и запись результата — под одной блокировкой.",
      "Флаг ставь только после успеха: тогда ошибка не запоминается и следующий Get загрузит снова.",
      "sync.Once считает работу сделанной, даже если функция вернула ошибку или запаниковала, — повтора не будет. OnceValues (Go 1.21+) тоже запоминает ошибку навсегда.",
      "Проверять обычный bool без блокировки («double-checked locking») нельзя — это гонка данных. Быстрый путь sync.Once — atomic.Bool, а не bool (В1)."
    ],
    "talkEN": "Get loads the config on first use, and concurrent callers share that one load. I hold a mutex across the check, the load and the store, so while one goroutine loads, the others wait and then read the stored result. The loaded flag is set only after a successful load: a failed load is not remembered, and the next call tries again. sync dot Once would not fit as it is: once Do has run, it never runs again, even if the function failed, so a config server that was down for a minute would break the service until a restart. Holding the lock during the load is fine at startup; for a slow load under traffic I would let callers stop waiting, with a single-flight group.",
    "invariantsRU": [
      "Проверка `loaded`, загрузка и запись результата — под одним `l.mu`.",
      "`loaded` ставится только после успешной загрузки.",
      "После успеха загрузчик больше не вызывается."
    ],
    "pitfalls": [
      "if l.loaded { … } без блокировки → гонка и двойная загрузка.",
      "sync.Once или флаг, поставленный до проверки ошибки, запоминают неудачу: сервер конфигов поднялся, а Get до перезапуска возвращает старую ошибку.",
      "Загрузка вне блокировки — проверил, отпустил, загрузил → несколько загрузок одновременно.",
      "Под блокировкой ждут все: если загрузка долгая, а вызывающих много, им нужна возможность перестать ждать — singleflight с DoChan (С8)."
    ],
    "followUps": [
      "Нужен ли повтор, если это конфиг при старте сервиса? Когда OnceValues с запомненной ошибкой — правильное поведение (В4)?",
      "Вызывающий отменил ctx, а загрузка идёт: как не держать его до конца — DoChan у singleflight (С8).",
      "Загрузчик паникует: что станет с мьютексом и с теми, кто ждёт, — и почему defer Unlock здесь обязателен?"
    ],
    "katas": [
      "s2-2"
    ],
    "fixture": "docs/verification/fixtures/practice/lazyload",
    "files": {
      "starter": {
        "name": "lazyload.go",
        "code": "// Package lazyload: a practice task. Replace each TODO with your solution.\npackage lazyload\n\n// Config is what the loader returns.\ntype Config struct{ Name string }\n\n// Lazy loads the config on the first Get. It must be safe for concurrent use.\ntype Lazy struct {\n\tload func() (Config, error)\n\t// TODO: what Get needs to load once and to retry after a failed load\n}\n\nfunc New(load func() (Config, error)) *Lazy { return &Lazy{load: load} }\n\n// Get returns the config, loading it if no load has succeeded yet. Concurrent\n// callers wait for one load. If the load fails, the error goes to the caller\n// and the next Get tries again.\nfunc (l *Lazy) Get() (Config, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "lazyload_test.go",
        "code": "package lazyload\n\nimport (\n\t\"errors\"\n\t\"runtime\"\n\t\"sync\"\n\t\"sync/atomic\"\n\t\"testing\"\n)\n\n// Fifty goroutines call Get at once. The loader waits until all of them have\n// called Get, so a check outside the lock lets several of them load.\nfunc TestOneLoadForManyCallers(t *testing.T) {\n\tconst callers = 50\n\tvar started, calls atomic.Int32\n\tl := New(func() (Config, error) {\n\t\tcalls.Add(1)\n\t\tfor started.Load() < callers {\n\t\t\truntime.Gosched()\n\t\t}\n\t\treturn Config{\"prod\"}, nil\n\t})\n\tvar wg sync.WaitGroup\n\tfor range callers {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tstarted.Add(1)\n\t\t\tif c, err := l.Get(); err != nil || c.Name != \"prod\" {\n\t\t\t\tt.Errorf(\"Get() = %+v, %v; want prod\", c, err)\n\t\t\t}\n\t\t}()\n\t}\n\twg.Wait()\n\tif n := calls.Load(); n != 1 {\n\t\tt.Fatalf(\"load called %d times for %d callers, want 1\", n, callers)\n\t}\n\tif _, err := l.Get(); err != nil || calls.Load() != 1 {\n\t\tt.Fatalf(\"Get after a success: err %v, load called %d times; want the stored config\", err, calls.Load())\n\t}\n}\n\nfunc TestRetryAfterError(t *testing.T) {\n\terrDown := errors.New(\"config server down\")\n\tvar calls int\n\tl := New(func() (Config, error) {\n\t\tcalls++\n\t\tif calls == 1 {\n\t\t\treturn Config{}, errDown\n\t\t}\n\t\treturn Config{\"prod\"}, nil\n\t})\n\tif _, err := l.Get(); !errors.Is(err, errDown) {\n\t\tt.Fatalf(\"first Get: err = %v, want the load error\", err)\n\t}\n\tc, err := l.Get()\n\tif err != nil || c.Name != \"prod\" {\n\t\tt.Fatalf(\"Get after the server came back = %+v, %v; want prod — a failed load must not be remembered\", c, err)\n\t}\n\tif calls != 2 {\n\t\tt.Fatalf(\"load called %d times, want 2: one failure, one success\", calls)\n\t}\n}"
      },
      "solution": {
        "name": "lazyload.go",
        "code": "// Package lazyload is the reference solution for the practice task: load a\n// config on first use, share one load between concurrent callers and retry\n// after a failed load.\npackage lazyload\n\nimport \"sync\"\n\n// Config is what the loader returns.\ntype Config struct{ Name string }\n\n// Lazy loads the config on the first Get. It is safe for concurrent use.\n// sync.Once would not do here: it remembers that it ran, so a failed load would\n// never be retried.\ntype Lazy struct {\n\tmu     sync.Mutex\n\tload   func() (Config, error)\n\tcfg    Config\n\tloaded bool\n}\n\nfunc New(load func() (Config, error)) *Lazy { return &Lazy{load: load} }\n\n// Get returns the config, loading it if no load has succeeded yet. Concurrent\n// callers wait for one load. If the load fails, the error goes to the caller\n// and the next Get tries again: loaded is set only after a success.\nfunc (l *Lazy) Get() (Config, error) {\n\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n\tif l.loaded {\n\t\treturn l.cfg, nil\n\t}\n\tcfg, err := l.load()\n\tif err != nil {\n\t\treturn Config{}, err\n\t}\n\tl.cfg, l.loaded = cfg, true\n\treturn cfg, nil\n}"
      }
    }
  },
  {
    "id": "p-parallelfetch",
    "code": "W6-1",
    "week": 6,
    "title": "ParallelFetch: errgroup с лимитом",
    "titleEN": "ParallelFetch with errgroup",
    "goalRU": "Скачать список адресов параллельно, но не больше limit одновременно; первая ошибка отменяет остальных, а результаты идут в порядке адресов.",
    "contractRU": [
      "limit < 1 считается как 1; одновременно выполняется не больше limit вызовов fetch.",
      "Без ошибок Fetch возвращает тела в порядке urls; пустой список — пустой результат.",
      "Первая ошибка отменяет контекст, который получают остальные вызовы, и новые вызовы после неё не начинаются.",
      "Fetch возвращает первую ошибку (с адресом в тексте) только после того, как все начатые вызовы вернулись.",
      "Если родительский ctx отменён — ошибка ctx.Err()."
    ],
    "contractEN": [
      "limit < 1 means 1; at most limit calls of fetch run at the same time.",
      "Without errors Fetch returns the bodies in the order of urls; an empty list gives an empty result.",
      "The first error cancels the context the other calls receive, and no new calls start after it.",
      "Fetch returns the first error, with the URL in its text, only after every started call has returned.",
      "If the parent ctx is cancelled, the error is ctx.Err()."
    ],
    "setup": [
      "# x/sync v0.18.0 работает с Go 1.24+; на Go 1.26+ можно @latest", "go get golang.org/x/sync@v0.18.0"
    ],
    "planTasks": [
      "w6-mon-2"
    ],
    "links": [
      "q16",
      "c22",
      "c18"
    ],
    "refs": [
      {
        "t": "golang.org/x/sync/errgroup",
        "u": "https://pkg.go.dev/golang.org/x/sync/errgroup"
      }
    ],
    "hints": [
      "errgroup.WithContext(ctx) даёт группу и gctx: gctx отменяется при первой ошибке. Передавай в fetch именно gctx.",
      "g.SetLimit(limit) — и g.Go сам ждёт свободного места. Это и есть ограничение параллельности, отдельный семафор не нужен.",
      "Порядок: заранее выдели bodies := make([]string, len(urls)) — каждая горутина пишет только свой индекс, блокировка не нужна.",
      "«Новые вызовы не начинаются»: проверяй gctx.Err() в цикле перед g.Go и в самой горутине — она могла ждать места, пока группа уже упала."
    ],
    "talkEN": "I use errgroup.WithContext with SetLimit. SetLimit bounds concurrency, and Go blocks until a slot is free. The group's context is cancelled on the first error, so I pass it to every fetch and check it before starting new work, which means no new calls after a failure. Wait returns the first error only after all started goroutines have returned, so nothing outlives Fetch. Results keep their order because each goroutine writes only its own index of a preallocated slice. After Wait, the group's context is done, so I never use it again.",
    "invariantsRU": [
      "В `fetch` — `gctx` из `errgroup.WithContext`, не родительский `ctx`: ошибка отменит остальных.",
      "`g.SetLimit(limit)` (`< 1` → 1); `gctx.Err()` — перед `g.Go` и в начале горутины.",
      "Горутина пишет только `bodies[i]`; после `g.Wait()` проверить и родительский `ctx.Err()`."
    ],
    "pitfalls": [
      "Передать в fetch родительский ctx вместо gctx → первая ошибка не отменяет остальных.",
      "Собирать результаты через append из горутин → гонка данных и потерянный порядок.",
      "Использовать gctx после Wait → он уже отменён, любой вызов с ним сразу получит ошибку.",
      "Горутина на каждый адрес без SetLimit → тысяча одновременных запросов."
    ],
    "followUps": [
      "Верни все ошибки, а не первую: чем заменить errgroup?",
      "Добавь таймаут на каждый вызов отдельно (context.WithTimeout внутри горутины).",
      "Сделай то же без x/sync: семафор на канале, WaitGroup и sync.Once для первой ошибки."
    ],
    "katas": [
      "k3-8"
    ],
    "note": "Нужен модуль golang.org/x/sync. Последние выпуски требуют новых версий Go (v0.24 — Go 1.26); v0.18.0 работает с Go 1.24 и проверен здесь. Если go get пишет про более новый Go — укажи версию явно.",
    "fixture": "docs/verification/fixtures/practice-errgroup/parallelfetch",
    "files": {
      "starter": {
        "name": "parallelfetch.go",
        "code": "// Package parallelfetch: practice task W6-1. Replace the TODO with your solution.\n// Suggested tool: golang.org/x/sync/errgroup (WithContext, SetLimit, Go, Wait).\npackage parallelfetch\n\nimport \"context\"\n\n// Fetch calls fetch for every URL, with at most limit calls running at a time\n// (limit < 1 means 1), and returns the bodies in the order of urls.\n//\n// The first error cancels the context passed to the other calls, no new calls\n// start after it, and Fetch returns that error only after every started call\n// has returned.\nfunc Fetch(ctx context.Context, urls []string, limit int, fetch func(context.Context, string) (string, error)) ([]string, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "parallelfetch_test.go",
        "code": "package parallelfetch\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"slices\"\n\t\"strings\"\n\t\"sync/atomic\"\n\t\"testing\"\n\t\"time\"\n)\n\nvar errBoom = errors.New(\"boom\")\n\nfunc TestAllSucceedInOrder(t *testing.T) {\n\turls := []string{\"a\", \"b\", \"c\", \"d\", \"e\"}\n\tgot, err := Fetch(context.Background(), urls, 2, func(_ context.Context, u string) (string, error) {\n\t\treturn strings.ToUpper(u), nil\n\t})\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tif want := []string{\"A\", \"B\", \"C\", \"D\", \"E\"}; !slices.Equal(got, want) {\n\t\tt.Fatalf(\"got %v, want %v\", got, want)\n\t}\n}\n\nfunc TestEmpty(t *testing.T) {\n\tgot, err := Fetch(context.Background(), nil, 3, func(context.Context, string) (string, error) {\n\t\tt.Fatal(\"fetch must not be called\")\n\t\treturn \"\", nil\n\t})\n\tif err != nil || len(got) != 0 {\n\t\tt.Fatalf(\"got %v, %v; want empty, nil\", got, err)\n\t}\n}\n\nfunc TestLimit(t *testing.T) {\n\tconst limit = 3\n\tvar active, peak atomic.Int32\n\t_, err := Fetch(context.Background(), make([]string, 30), limit, func(context.Context, string) (string, error) {\n\t\tcur := active.Add(1)\n\t\tfor p := peak.Load(); cur > p && !peak.CompareAndSwap(p, cur); p = peak.Load() {\n\t\t}\n\t\ttime.Sleep(time.Millisecond) // keep calls overlapping\n\t\tactive.Add(-1)\n\t\treturn \"\", nil\n\t})\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tif p := peak.Load(); p > limit {\n\t\tt.Fatalf(\"peak concurrency %d, want at most %d\", p, limit)\n\t}\n}\n\nfunc TestFirstErrorCancelsOthersAndWaitsForThem(t *testing.T) {\n\tvar active atomic.Int32\n\turls := []string{\"slow1\", \"slow2\", \"bad\", \"slow3\"}\n\tdone := make(chan struct{})\n\tvar got []string\n\tvar err error\n\tgo func() {\n\t\tdefer close(done)\n\t\tgot, err = Fetch(context.Background(), urls, 4, func(ctx context.Context, u string) (string, error) {\n\t\t\tactive.Add(1)\n\t\t\tdefer active.Add(-1)\n\t\t\tif u == \"bad\" {\n\t\t\t\treturn \"\", errBoom\n\t\t\t}\n\t\t\t<-ctx.Done() // a well-behaved call stops when its context is cancelled\n\t\t\treturn \"\", ctx.Err()\n\t\t})\n\t}()\n\tselect {\n\tcase <-done:\n\tcase <-time.After(5 * time.Second):\n\t\tt.Fatal(\"Fetch did not return: the error did not cancel the other calls\")\n\t}\n\tif !errors.Is(err, errBoom) || got != nil {\n\t\tt.Fatalf(\"got %v, %v; want nil and an error wrapping errBoom\", got, err)\n\t}\n\tif a := active.Load(); a != 0 {\n\t\tt.Fatalf(\"%d calls still running after Fetch returned\", a)\n\t}\n}\n\nfunc TestNoNewCallsAfterError(t *testing.T) {\n\tvar calls atomic.Int32\n\turls := []string{\"bad\", \"a\", \"b\", \"c\", \"d\"}\n\t_, err := Fetch(context.Background(), urls, 1, func(_ context.Context, u string) (string, error) {\n\t\tcalls.Add(1)\n\t\tif u == \"bad\" {\n\t\t\treturn \"\", errBoom\n\t\t}\n\t\treturn u, nil\n\t})\n\tif !errors.Is(err, errBoom) {\n\t\tt.Fatalf(\"got %v, want errBoom\", err)\n\t}\n\tif c := calls.Load(); c != 1 {\n\t\tt.Fatalf(\"%d calls made, want 1: no new calls after the first error\", c)\n\t}\n}\n\nfunc TestParentCancel(t *testing.T) {\n\tctx, cancel := context.WithCancel(context.Background())\n\tcancel()\n\t_, err := Fetch(ctx, []string{\"a\", \"b\"}, 2, func(ctx context.Context, u string) (string, error) {\n\t\treturn u, ctx.Err()\n\t})\n\tif !errors.Is(err, context.Canceled) {\n\t\tt.Fatalf(\"got %v, want context.Canceled\", err)\n\t}\n}"
      },
      "solution": {
        "name": "parallelfetch.go",
        "code": "// Package parallelfetch is the reference solution for practice task W6-1.\npackage parallelfetch\n\nimport (\n\t\"context\"\n\t\"fmt\"\n\n\t\"golang.org/x/sync/errgroup\"\n)\n\n// Fetch calls fetch for every URL, with at most limit calls running at a time\n// (limit < 1 means 1), and returns the bodies in the order of urls.\n//\n// The first error cancels the context passed to the other calls, no new calls\n// start after it, and Fetch returns that error only after every started call\n// has returned.\nfunc Fetch(ctx context.Context, urls []string, limit int, fetch func(context.Context, string) (string, error)) ([]string, error) {\n\tif limit < 1 {\n\t\tlimit = 1\n\t}\n\tg, gctx := errgroup.WithContext(ctx)\n\tg.SetLimit(limit)\n\tbodies := make([]string, len(urls))\n\tfor i, url := range urls {\n\t\tif gctx.Err() != nil {\n\t\t\tbreak // a call already failed or ctx is done: do not start more\n\t\t}\n\t\tg.Go(func() error { // blocks while limit calls are running\n\t\t\tif err := gctx.Err(); err != nil {\n\t\t\t\treturn err // the group failed while this call waited for a free slot\n\t\t\t}\n\t\t\tbody, err := fetch(gctx, url)\n\t\t\tif err != nil {\n\t\t\t\treturn fmt.Errorf(\"fetch %s: %w\", url, err)\n\t\t\t}\n\t\t\tbodies[i] = body // each goroutine writes only its own index\n\t\t\treturn nil\n\t\t})\n\t}\n\tif err := g.Wait(); err != nil {\n\t\treturn nil, err\n\t}\n\tif err := ctx.Err(); err != nil {\n\t\treturn nil, err // cancelled before every URL was started\n\t}\n\treturn bodies, nil\n}"
      }
    }
  },
  {
    "id": "p-ratelimit",
    "code": "W6-2",
    "week": 6,
    "title": "Rate limiter: token bucket",
    "titleEN": "Token bucket rate limiter",
    "goalRU": "Ограничить частоту событий: не больше rate в секунду в среднем и до burst подряд, с неблокирующим Allow и ожидающим Wait.",
    "contractRU": [
      "Новый лимитер полон: сразу разрешает burst событий, следующее — отказ.",
      "Токены восполняются со скоростью rate в секунду, но не больше burst, сколько бы ни прошло времени.",
      "Allow не блокирует: true и минус токен, если он есть; иначе false.",
      "Wait ждёт токен и возвращает nil или ctx.Err(), если ctx отменён раньше.",
      "Безопасен для многих горутин: при одновременных Allow разрешений не больше, чем токенов.",
      "NewWithClock принимает функцию времени, чтобы тесты не зависели от часов."
    ],
    "contractEN": [
      "A new limiter is full: it allows burst events at once and denies the next one.",
      "Tokens refill at rate per second, but never above burst, however long the pause.",
      "Allow never blocks: true and one token less if a token is there, otherwise false.",
      "Wait waits for a token and returns nil, or ctx.Err() if ctx is done first.",
      "Safe for many goroutines: concurrent Allow calls never grant more than the tokens available.",
      "NewWithClock takes a time function, so tests do not depend on the real clock."
    ],
    "planTasks": [
      "w6-tue-2"
    ],
    "links": [
      "c15",
      "c21"
    ],
    "refs": [
      {
        "t": "golang.org/x/time/rate",
        "u": "https://pkg.go.dev/golang.org/x/time/rate"
      }
    ],
    "hints": [
      "Не нужна горутина-тикер: храни tokens и время последнего пересчёта, а при каждом вызове добавляй elapsed × rate, но не больше burst.",
      "tokens — float64: за 5 мс при rate 100 набегает полтокена.",
      "Wait: под блокировкой посчитай, сколько ждать до целого токена, отпусти блокировку и жди в select с ctx.Done() и таймером.",
      "time.NewTimer и Stop при отмене, а не time.After в цикле: так таймер не живёт после выхода (до Go 1.23 он ещё и держал память)."
    ],
    "talkEN": "A token bucket holds up to burst tokens and refills at rate per second. I don't run a ticker goroutine; I store the token count and the time of the last refill, and on every call I add the tokens earned since then, capped at burst. Allow takes a token if there is one and never blocks. Wait computes how long until the next whole token, sleeps without holding the lock, in a select with ctx.Done, and tries again. The state is behind one mutex, so concurrent callers never get more than the tokens available. In production I would use golang.org/x/time/rate, which also offers Reserve and WaitN.",
    "invariantsRU": [
      "Пополнение: `tokens = min(burst, tokens + elapsed × rate)`; `tokens` — `float64`, не целое.",
      "Пополнение, проверка и списание токена — под одним `mu`; `Allow` никогда не ждёт.",
      "`Wait` ждёт без блокировки: `select` с таймером и `<-ctx.Done()`, `Stop` при отмене."
    ],
    "pitfalls": [
      "Целочисленные токены → при малом интервале восполнение округляется в ноль и лимитер «залипает».",
      "Нет верхней границы → после долгой паузы приходит шквал запросов.",
      "Спать в Wait под блокировкой → все остальные вызовы стоят.",
      "Wait без ctx → отменённый запрос всё равно ждёт токен."
    ],
    "followUps": [
      "Добавь AllowN(n) и Reserve() — как в x/time/rate.",
      "Сделай лимитер на каждого клиента: map[string]*Limiter — и подумай, когда удалять неактивных.",
      "Чем token bucket отличается от фиксированного окна и скользящего лога?"
    ],
    "fixture": "docs/verification/fixtures/practice/ratelimit",
    "files": {
      "starter": {
        "name": "ratelimit.go",
        "code": "// Package ratelimit: practice task W6-2. A token bucket rate limiter.\n// Replace each TODO with your solution.\npackage ratelimit\n\nimport (\n\t\"context\"\n\t\"time\"\n)\n\n// Limiter allows events at rate tokens per second with bursts of up to burst events.\n// It starts full. It is safe for concurrent use.\ntype Limiter struct {\n\t// TODO: fields; remember that several goroutines call Allow at once\n}\n\n// New returns a limiter that uses the real clock.\nfunc New(rate float64, burst int) *Limiter {\n\treturn NewWithClock(rate, burst, time.Now)\n}\n\n// NewWithClock lets tests control time. rate must be > 0 and burst >= 1.\nfunc NewWithClock(rate float64, burst int, now func() time.Time) *Limiter {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Allow reports whether one event may happen now, and takes a token if so.\nfunc (l *Limiter) Allow() bool {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Wait blocks until a token is available or ctx is done.\nfunc (l *Limiter) Wait(ctx context.Context) error {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "ratelimit_test.go",
        "code": "package ratelimit\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"sync\"\n\t\"sync/atomic\"\n\t\"testing\"\n\t\"time\"\n)\n\n// fakeClock is moved by hand, so Allow tests do not depend on real time.\ntype fakeClock struct {\n\tmu sync.Mutex\n\tt  time.Time\n}\n\nfunc (c *fakeClock) Now() time.Time {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\treturn c.t\n}\n\nfunc (c *fakeClock) Advance(d time.Duration) {\n\tc.mu.Lock()\n\tc.t = c.t.Add(d)\n\tc.mu.Unlock()\n}\n\nfunc newFake(rate float64, burst int) (*Limiter, *fakeClock) {\n\tclock := &fakeClock{t: time.Unix(1_700_000_000, 0)}\n\treturn NewWithClock(rate, burst, clock.Now), clock\n}\n\nfunc allowN(l *Limiter, n int) int {\n\tok := 0\n\tfor range n {\n\t\tif l.Allow() {\n\t\t\tok++\n\t\t}\n\t}\n\treturn ok\n}\n\nfunc TestBurstThenDeny(t *testing.T) {\n\tl, _ := newFake(10, 3)\n\tif got := allowN(l, 5); got != 3 {\n\t\tt.Fatalf(\"allowed %d of 5 at once, want burst 3\", got)\n\t}\n}\n\nfunc TestRefillAtRate(t *testing.T) {\n\tl, clock := newFake(10, 3) // one token every 100 ms\n\tallowN(l, 3)\n\tclock.Advance(99 * time.Millisecond)\n\tif l.Allow() {\n\t\tt.Fatal(\"allowed before a whole token was earned\")\n\t}\n\tclock.Advance(time.Millisecond)\n\tif !l.Allow() {\n\t\tt.Fatal(\"denied after 100 ms at 10 tokens per second\")\n\t}\n\tif l.Allow() {\n\t\tt.Fatal(\"allowed a second event with one earned token\")\n\t}\n}\n\nfunc TestLongPauseCapsAtBurst(t *testing.T) {\n\tl, clock := newFake(10, 3)\n\tallowN(l, 3)\n\tclock.Advance(time.Hour)\n\tif got := allowN(l, 10); got != 3 {\n\t\tt.Fatalf(\"allowed %d after a long pause, want burst 3\", got)\n\t}\n}\n\nfunc TestConcurrentAllowNeverExceedsBurst(t *testing.T) {\n\tl, _ := newFake(1, 50) // the clock does not move: only the initial 50 tokens exist\n\tvar allowed atomic.Int32\n\tvar wg sync.WaitGroup\n\tfor range 20 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor range 100 {\n\t\t\t\tif l.Allow() {\n\t\t\t\t\tallowed.Add(1)\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t}\n\twg.Wait()\n\tif got := allowed.Load(); got != 50 {\n\t\tt.Fatalf(\"allowed %d events, want exactly 50\", got)\n\t}\n}\n\nfunc TestWaitGetsTokens(t *testing.T) {\n\tl := New(200, 1) // real clock: a token every 5 ms\n\tstart := time.Now()\n\tfor range 3 {\n\t\tif err := l.Wait(context.Background()); err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\t}\n\t// The first token is there at once; the next two need about 10 ms in total.\n\tif elapsed := time.Since(start); elapsed < 8*time.Millisecond {\n\t\tt.Fatalf(\"3 waits took %v; the limiter did not wait for tokens\", elapsed)\n\t}\n}\n\nfunc TestWaitHonoursCancel(t *testing.T) {\n\tl := New(0.001, 1) // the next token is ~17 minutes away\n\tl.Allow()\n\tctx, cancel := context.WithTimeout(context.Background(), 20*time.Millisecond)\n\tdefer cancel()\n\tdone := make(chan error, 1)\n\tgo func() { done <- l.Wait(ctx) }()\n\tselect {\n\tcase err := <-done:\n\t\tif !errors.Is(err, context.DeadlineExceeded) {\n\t\t\tt.Fatalf(\"got %v, want context.DeadlineExceeded\", err)\n\t\t}\n\tcase <-time.After(2 * time.Second):\n\t\tt.Fatal(\"Wait ignored the context deadline\")\n\t}\n}"
      },
      "solution": {
        "name": "ratelimit.go",
        "code": "// Package ratelimit is the reference solution for practice task W6-2:\n// a token bucket rate limiter.\npackage ratelimit\n\nimport (\n\t\"context\"\n\t\"sync\"\n\t\"time\"\n)\n\n// Limiter allows events at rate tokens per second with bursts of up to burst events.\n// It starts full. It is safe for concurrent use.\ntype Limiter struct {\n\tmu     sync.Mutex\n\trate   float64 // tokens added per second\n\tburst  float64 // bucket capacity\n\ttokens float64\n\tlast   time.Time\n\tnow    func() time.Time\n}\n\n// New returns a limiter that uses the real clock.\nfunc New(rate float64, burst int) *Limiter {\n\treturn NewWithClock(rate, burst, time.Now)\n}\n\n// NewWithClock lets tests control time. rate must be > 0 and burst >= 1.\nfunc NewWithClock(rate float64, burst int, now func() time.Time) *Limiter {\n\tif rate <= 0 || burst < 1 {\n\t\tpanic(\"ratelimit: rate must be > 0 and burst >= 1\")\n\t}\n\treturn &Limiter{rate: rate, burst: float64(burst), tokens: float64(burst), last: now(), now: now}\n}\n\n// refill adds the tokens earned since the last call. Callers hold mu.\nfunc (l *Limiter) refill() time.Time {\n\tnow := l.now()\n\tif elapsed := now.Sub(l.last); elapsed > 0 {\n\t\tl.tokens = min(l.burst, l.tokens+elapsed.Seconds()*l.rate)\n\t\tl.last = now\n\t}\n\treturn now\n}\n\n// Allow reports whether one event may happen now, and takes a token if so.\nfunc (l *Limiter) Allow() bool {\n\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n\tl.refill()\n\tif l.tokens >= 1 {\n\t\tl.tokens--\n\t\treturn true\n\t}\n\treturn false\n}\n\n// Wait blocks until a token is available or ctx is done.\nfunc (l *Limiter) Wait(ctx context.Context) error {\n\tfor {\n\t\tl.mu.Lock()\n\t\tl.refill()\n\t\tif l.tokens >= 1 {\n\t\t\tl.tokens--\n\t\t\tl.mu.Unlock()\n\t\t\treturn nil\n\t\t}\n\t\t// Time until the next whole token; computed under the lock, slept without it.\n\t\tdelay := time.Duration((1 - l.tokens) / l.rate * float64(time.Second))\n\t\tl.mu.Unlock()\n\n\t\ttimer := time.NewTimer(delay)\n\t\tselect {\n\t\tcase <-ctx.Done():\n\t\t\ttimer.Stop()\n\t\t\treturn ctx.Err()\n\t\tcase <-timer.C:\n\t\t}\n\t}\n}"
      }
    }
  },
  {
    "id": "p-shutdown",
    "code": "W6-3",
    "week": 6,
    "title": "Graceful shutdown: HTTP, воркеры, зависимость",
    "titleEN": "Graceful shutdown in the right order",
    "goalRU": "Остановить сервис по сигналу так, чтобы запросы в полёте завершились, воркеры доделали работу, а база закрылась последней — и всё уложилось в таймаут.",
    "contractRU": [
      "Run обслуживает HTTP на ln, пока ctx не отменён (в main ctx — от signal.NotifyContext).",
      "После отмены: новые соединения не принимаются сразу, запросы в полёте завершаются (http.Server.Shutdown).",
      "Воркеры получают отмену только после того, как HTTP-запросы завершены: запрос в полёте ещё может отдать им работу. Run ждёт их выхода.",
      "Close вызывается последним и ровно один раз — даже после таймаута или ошибки Serve.",
      "Весь shutdown укладывается в Timeout; если нет — ошибка, для которой errors.Is(err, context.DeadlineExceeded), оставшиеся соединения закрываются принудительно.",
      "Если Serve упал сам, Run возвращает эту ошибку и всё равно выполняет остановку."
    ],
    "contractEN": [
      "Run serves HTTP on ln until ctx is done (in main, ctx comes from signal.NotifyContext).",
      "After that, new connections are refused at once and in-flight requests finish (http.Server.Shutdown).",
      "Workers are cancelled only after the HTTP requests have finished, because a request in flight may still hand them work. Run waits for them to exit.",
      "Close is called last and exactly once, even after a timeout or a Serve error.",
      "The whole shutdown fits in Timeout; otherwise the error satisfies errors.Is(err, context.DeadlineExceeded) and remaining connections are closed by force.",
      "If Serve fails on its own, Run returns that error and still shuts down."
    ],
    "planTasks": [
      "w6-wed-2"
    ],
    "links": [
      "c22",
      "c12"
    ],
    "refs": [
      {
        "t": "http.Server.Shutdown",
        "u": "https://pkg.go.dev/net/http#Server.Shutdown"
      },
      {
        "t": "signal.NotifyContext",
        "u": "https://pkg.go.dev/os/signal#NotifyContext"
      },
      {
        "t": "context.WithoutCancel",
        "u": "https://pkg.go.dev/context#WithoutCancel"
      }
    ],
    "hints": [
      "srv.Serve(ln) — в отдельной горутине, его ошибку — в канал с буфером 1. Главная горутина ждёт select: ctx.Done или ошибка Serve.",
      "Контекст воркеров не должен отменяться вместе с ctx: context.WithCancel(context.WithoutCancel(ctx)) (Go 1.21+), а cancel — после Shutdown.",
      "Один контекст с таймаутом на всю остановку: его же получают Shutdown и ожидание воркеров. Если Shutdown вернул ошибку — srv.Close().",
      "После Shutdown Serve возвращает http.ErrServerClosed — это не ошибка, её не надо возвращать.",
      "Ждать воркеров с таймаутом: wg.Wait() в горутине, которая закрывает done, и select на done и ctx.Done()."
    ],
    "talkEN": "On SIGTERM, signal.NotifyContext cancels the root context. I call Shutdown with a timeout: it closes the listener, so new connections are refused, and waits for in-flight requests. Only then do I cancel the workers, because a request that is still running may hand them a job; their context is derived with WithoutCancel so the signal alone doesn't stop them. I wait for the workers within the same deadline and close the database last, after nothing can use it. If the deadline passes, I force-close the connections and report an error that wraps DeadlineExceeded. The order is the point: stop intake, drain, then release dependencies.",
    "invariantsRU": [
      "Порядок: `Shutdown` HTTP → отмена и ожидание воркеров → `Close` последним и один раз.",
      "Контекст воркеров — `WithCancel(WithoutCancel(ctx))`: сигнал сам их не отменяет.",
      "Один `WithTimeout` на всю остановку; ошибка `Shutdown` → `srv.Close()`; `ErrServerClosed` — норма."
    ],
    "pitfalls": [
      "srv.Close() вместо Shutdown → запросы в полёте обрываются.",
      "Отменить воркеров вместе с сигналом → запрос в полёте блокируется, отдавая работу, и Shutdown висит до таймаута.",
      "Закрыть базу до выхода воркеров → воркер получает «database is closed» посреди работы.",
      "Shutdown с context.Background() → остановка может висеть бесконечно.",
      "Считать http.ErrServerClosed ошибкой → каждый штатный shutdown выглядит как сбой."
    ],
    "followUps": [
      "Kubernetes: после SIGTERM под ещё несколько секунд получает трафик. Добавь readiness, который сразу отвечает 503, и паузу перед Shutdown.",
      "Shutdown не ждёт hijacked-соединения (WebSocket): как закрыть их — RegisterOnShutdown?",
      "Перепиши на errgroup: Serve, воркеры и ожидание сигнала как члены одной группы."
    ],
    "fixture": "docs/verification/fixtures/practice/shutdown",
    "files": {
      "starter": {
        "name": "shutdown.go",
        "code": "// Package shutdown: practice task W6-3. Replace the TODO with your solution.\npackage shutdown\n\nimport (\n\t\"context\"\n\t\"net\"\n\t\"net/http\"\n\t\"time\"\n)\n\n// App is an HTTP service with background workers and one dependency, such as\n// a database, that the handlers and workers use.\ntype App struct {\n\tHandler http.Handler\n\t// Workers run until their context is done; each finishes its current job first.\n\tWorkers []func(ctx context.Context)\n\t// Close releases the dependency. Run calls it once, last.\n\tClose func() error\n\t// Timeout is the budget for the whole shutdown.\n\tTimeout time.Duration\n}\n\n// Run serves HTTP on ln until ctx is done, then shuts down in order:\n// HTTP (no new connections, in-flight requests finish) → workers → Close.\n//\n// In main:\n//\n//\tctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)\n//\tdefer stop()\n//\tln, err := net.Listen(\"tcp\", \":8080\")\n//\t...\n//\terr = app.Run(ctx, ln)\nfunc (a *App) Run(ctx context.Context, ln net.Listener) error {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "shutdown_test.go",
        "code": "package shutdown\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"io\"\n\t\"net\"\n\t\"net/http\"\n\t\"slices\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n)\n\n// events is a goroutine-safe log of what happened, in order.\ntype events struct {\n\tmu   sync.Mutex\n\tlist []string\n}\n\nfunc (e *events) add(s string) {\n\te.mu.Lock()\n\tdefer e.mu.Unlock()\n\te.list = append(e.list, s)\n}\n\nfunc (e *events) all() []string {\n\te.mu.Lock()\n\tdefer e.mu.Unlock()\n\treturn slices.Clone(e.list)\n}\n\nfunc listen(t *testing.T) net.Listener {\n\tt.Helper()\n\tln, err := net.Listen(\"tcp\", \"127.0.0.1:0\")\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\treturn ln\n}\n\n// start runs app in the background; the returned channel delivers Run's result.\nfunc start(app *App, ctx context.Context, ln net.Listener) <-chan error {\n\tdone := make(chan error, 1)\n\tgo func() { done <- app.Run(ctx, ln) }()\n\treturn done\n}\n\n// wait fails instead of hanging when Run does not return.\nfunc wait(t *testing.T, done <-chan error) error {\n\tt.Helper()\n\tselect {\n\tcase err := <-done:\n\t\treturn err\n\tcase <-time.After(5 * time.Second):\n\t\tt.Fatal(\"Run did not return\")\n\t\treturn nil\n\t}\n}\n\n// waitRefused waits until the server stops accepting new connections:\n// the sign that shutdown has begun.\nfunc waitRefused(t *testing.T, addr string) {\n\tt.Helper()\n\tdeadline := time.Now().Add(2 * time.Second)\n\tfor {\n\t\tconn, err := net.Dial(\"tcp\", addr)\n\t\tif err != nil {\n\t\t\treturn\n\t\t}\n\t\tconn.Close()\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatal(\"still accepting new connections after shutdown began\")\n\t\t}\n\t\ttime.Sleep(5 * time.Millisecond)\n\t}\n}\n\nfunc get(url string) (string, error) {\n\tresp, err := http.Get(url)\n\tif err != nil {\n\t\treturn \"\", err\n\t}\n\tdefer resp.Body.Close()\n\tb, err := io.ReadAll(resp.Body)\n\treturn string(b), err\n}\n\nfunc TestServesThenStops(t *testing.T) {\n\tvar closes events\n\tapp := &App{\n\t\tHandler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { io.WriteString(w, \"ok\") }),\n\t\tClose:   func() error { closes.add(\"close\"); return nil },\n\t\tTimeout: 2 * time.Second,\n\t}\n\tln := listen(t)\n\tctx, cancel := context.WithCancel(context.Background())\n\tdone := start(app, ctx, ln)\n\tif body, err := get(\"http://\" + ln.Addr().String()); err != nil || body != \"ok\" {\n\t\tt.Fatalf(\"GET = %q, %v; want ok\", body, err)\n\t}\n\tcancel()\n\tif err := wait(t, done); err != nil {\n\t\tt.Fatalf(\"Run = %v, want nil\", err)\n\t}\n\tif got := closes.all(); len(got) != 1 {\n\t\tt.Fatalf(\"Close called %d times, want once\", len(got))\n\t}\n}\n\n// A request in flight finishes; new connections are refused meanwhile.\nfunc TestInFlightRequestFinishes(t *testing.T) {\n\tstarted, release := make(chan struct{}), make(chan struct{})\n\tapp := &App{\n\t\tHandler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\t\tclose(started)\n\t\t\t<-release\n\t\t\tio.WriteString(w, \"done\")\n\t\t}),\n\t\tTimeout: 3 * time.Second,\n\t}\n\tln := listen(t)\n\taddr := ln.Addr().String()\n\tctx, cancel := context.WithCancel(context.Background())\n\tdone := start(app, ctx, ln)\n\n\ttype reply struct {\n\t\tbody string\n\t\terr  error\n\t}\n\treplies := make(chan reply, 1)\n\tgo func() {\n\t\tbody, err := get(\"http://\" + addr)\n\t\treplies <- reply{body, err}\n\t}()\n\t<-started\n\tcancel()\n\twaitRefused(t, addr)\n\tselect {\n\tcase err := <-done:\n\t\tt.Fatalf(\"Run returned %v while a request was still in flight\", err)\n\tdefault:\n\t}\n\n\tclose(release)\n\tif r := <-replies; r.err != nil || r.body != \"done\" {\n\t\tt.Fatalf(\"in-flight request got %q, %v; want done\", r.body, r.err)\n\t}\n\tif err := wait(t, done); err != nil {\n\t\tt.Fatalf(\"Run = %v, want nil\", err)\n\t}\n}\n\n// Order: the request finishes, the worker still takes its job, then the\n// worker stops, and the dependency closes last.\nfunc TestShutdownOrder(t *testing.T) {\n\tvar log events\n\tjobs := make(chan string)\n\tstarted, release := make(chan struct{}), make(chan struct{})\n\tapp := &App{\n\t\tHandler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\t\tclose(started)\n\t\t\t<-release\n\t\t\tjobs <- \"job from request\" // a worker must still be there to take it\n\t\t\tlog.add(\"request done\")\n\t\t}),\n\t\tWorkers: []func(context.Context){func(ctx context.Context) {\n\t\t\tfor {\n\t\t\t\tselect {\n\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\tlog.add(\"worker stopped\")\n\t\t\t\t\treturn\n\t\t\t\tcase j := <-jobs:\n\t\t\t\t\tlog.add(\"worker did \" + j)\n\t\t\t\t}\n\t\t\t}\n\t\t}},\n\t\tClose:   func() error { log.add(\"dependency closed\"); return nil },\n\t\tTimeout: 3 * time.Second,\n\t}\n\tln := listen(t)\n\tctx, cancel := context.WithCancel(context.Background())\n\tdone := start(app, ctx, ln)\n\tgo get(\"http://\" + ln.Addr().String())\n\t<-started\n\tcancel()\n\twaitRefused(t, ln.Addr().String()) // shutdown has begun; the request is still in flight\n\tclose(release)\n\tif err := wait(t, done); err != nil {\n\t\tt.Fatalf(\"Run = %v, want nil\", err)\n\t}\n\tgot := log.all()\n\tidx := func(s string) int { return slices.Index(got, s) }\n\tif idx(\"worker did job from request\") < 0 {\n\t\tt.Fatalf(\"the job from the in-flight request was lost: %v\", got)\n\t}\n\tif idx(\"worker stopped\") < idx(\"worker did job from request\") {\n\t\tt.Fatalf(\"worker stopped before taking the job: %v\", got)\n\t}\n\tif got[len(got)-1] != \"dependency closed\" || idx(\"dependency closed\") != len(got)-1 {\n\t\tt.Fatalf(\"dependency must close last and once: %v\", got)\n\t}\n}\n\n// A request that never finishes: Run gives up after Timeout, reports it,\n// and still closes the dependency.\nfunc TestTimeout(t *testing.T) {\n\tstarted, release := make(chan struct{}), make(chan struct{})\n\tt.Cleanup(func() { close(release) })\n\tvar log events\n\tapp := &App{\n\t\tHandler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\t\tclose(started)\n\t\t\t<-release\n\t\t}),\n\t\tClose:   func() error { log.add(\"dependency closed\"); return nil },\n\t\tTimeout: 100 * time.Millisecond,\n\t}\n\tln := listen(t)\n\tctx, cancel := context.WithCancel(context.Background())\n\tdone := start(app, ctx, ln)\n\tgo get(\"http://\" + ln.Addr().String())\n\t<-started\n\tbegan := time.Now()\n\tcancel()\n\terr := wait(t, done)\n\tif !errors.Is(err, context.DeadlineExceeded) {\n\t\tt.Fatalf(\"Run = %v, want an error that wraps context.DeadlineExceeded\", err)\n\t}\n\tif took := time.Since(began); took > 2*time.Second {\n\t\tt.Fatalf(\"Run took %v with a 100ms timeout\", took)\n\t}\n\tif got := log.all(); !slices.Equal(got, []string{\"dependency closed\"}) {\n\t\tt.Fatalf(\"dependency not closed after a timeout: %v\", got)\n\t}\n}\n\n// A worker that ignores cancellation also counts against the timeout.\nfunc TestStuckWorker(t *testing.T) {\n\trelease := make(chan struct{})\n\tt.Cleanup(func() { close(release) })\n\tapp := &App{\n\t\tHandler: http.NotFoundHandler(),\n\t\tWorkers: []func(context.Context){func(context.Context) { <-release }},\n\t\tTimeout: 100 * time.Millisecond,\n\t}\n\tctx, cancel := context.WithCancel(context.Background())\n\tdone := start(app, ctx, listen(t))\n\tcancel()\n\tif err := wait(t, done); !errors.Is(err, context.DeadlineExceeded) {\n\t\tt.Fatalf(\"Run = %v, want an error that wraps context.DeadlineExceeded\", err)\n\t}\n}\n\n// If serving fails, Run reports it and still cleans up.\nfunc TestServeError(t *testing.T) {\n\tln := listen(t)\n\tln.Close() // Serve fails at once\n\tvar log events\n\tapp := &App{\n\t\tHandler: http.NotFoundHandler(),\n\t\tClose:   func() error { log.add(\"dependency closed\"); return nil },\n\t\tTimeout: time.Second,\n\t}\n\terr := wait(t, start(app, context.Background(), ln))\n\tif err == nil {\n\t\tt.Fatal(\"Run = nil, want the Serve error\")\n\t}\n\tif got := log.all(); len(got) != 1 {\n\t\tt.Fatalf(\"dependency closed %d times, want once\", len(got))\n\t}\n}"
      },
      "solution": {
        "name": "shutdown.go",
        "code": "// Package shutdown is the reference solution for practice task W6-3:\n// graceful shutdown of an HTTP server with background workers and a dependency.\npackage shutdown\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"fmt\"\n\t\"net\"\n\t\"net/http\"\n\t\"sync\"\n\t\"time\"\n)\n\n// App is an HTTP service with background workers and one dependency, such as\n// a database, that the handlers and workers use.\ntype App struct {\n\tHandler http.Handler\n\t// Workers run until their context is done; each finishes its current job first.\n\tWorkers []func(ctx context.Context)\n\t// Close releases the dependency. Run calls it once, last.\n\tClose func() error\n\t// Timeout is the budget for the whole shutdown.\n\tTimeout time.Duration\n}\n\n// Run serves HTTP on ln until ctx is done, then shuts down in order:\n//  1. stop accepting connections and let in-flight requests finish;\n//  2. only then stop the workers, because a request may still hand them work,\n//     and wait for them;\n//  3. close the dependency last.\n//\n// In main, ctx comes from signal.NotifyContext(ctx, os.Interrupt, syscall.SIGTERM).\nfunc (a *App) Run(ctx context.Context, ln net.Listener) error {\n\tsrv := &http.Server{Handler: a.Handler, ReadHeaderTimeout: 5 * time.Second}\n\n\t// Workers must outlive ctx until the HTTP side has drained, so their context\n\t// keeps ctx's values but not its cancellation (Go 1.21+).\n\tworkCtx, stopWorkers := context.WithCancel(context.WithoutCancel(ctx))\n\tdefer stopWorkers()\n\tvar wg sync.WaitGroup\n\tfor _, work := range a.Workers {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\twork(workCtx)\n\t\t}()\n\t}\n\n\tserveErr := make(chan error, 1)\n\tgo func() { serveErr <- srv.Serve(ln) }()\n\n\tvar errs []error\n\tserved := false\n\tselect {\n\tcase <-ctx.Done():\n\tcase err := <-serveErr: // Serve failed before anyone asked to stop\n\t\tserved = true\n\t\terrs = append(errs, fmt.Errorf(\"serve: %w\", err))\n\t}\n\n\tsctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), a.Timeout)\n\tdefer cancel()\n\n\t// 1. Close the listener, then wait for in-flight requests to finish.\n\tif err := srv.Shutdown(sctx); err != nil {\n\t\tsrv.Close() // out of time: drop the remaining connections\n\t\terrs = append(errs, fmt.Errorf(\"http shutdown: %w\", err))\n\t}\n\tif !served {\n\t\t// Serve returns ErrServerClosed as soon as Shutdown closes the listener.\n\t\tif err := <-serveErr; !errors.Is(err, http.ErrServerClosed) {\n\t\t\terrs = append(errs, fmt.Errorf(\"serve: %w\", err))\n\t\t}\n\t}\n\n\t// 2. No handler can hand out work any more: stop the workers and wait for them.\n\tstopWorkers()\n\tdone := make(chan struct{})\n\tgo func() {\n\t\twg.Wait()\n\t\tclose(done)\n\t}()\n\tselect {\n\tcase <-done:\n\tcase <-sctx.Done():\n\t\terrs = append(errs, fmt.Errorf(\"workers: %w\", sctx.Err()))\n\t}\n\n\t// 3. The dependency goes last, even after a timeout: the process is exiting.\n\tif a.Close != nil {\n\t\tif err := a.Close(); err != nil {\n\t\t\terrs = append(errs, fmt.Errorf(\"close: %w\", err))\n\t\t}\n\t}\n\treturn errors.Join(errs...)\n}"
      }
    }
  },
  {
    "id": "p-leak",
    "code": "W6-4",
    "week": 6,
    "title": "Утечка горутин: написать, найти профилем, исправить",
    "titleEN": "A goroutine leak: write it, find it, fix it",
    "goalRU": "Намеренно написать утечку, увидеть её в goroutine-профиле и исправить так, чтобы тест подтвердил: собственных горутин не осталось.",
    "contractRU": [
      "FirstLeaky опрашивает все бэкенды в горутинах и возвращает первый ответ; канал без буфера — проигравшие горутины навсегда блокируются на отправке.",
      "Тест находит утечку по goroutine-профилю: две горутины в leak.FirstLeaky.func1 в состоянии [chan send], и они не исчезают.",
      "First возвращает первый ответ без утечки: после возврата в профиле нет ни одной горутины из First.",
      "First отменяет медленные бэкенды, когда ответ уже есть; бэкенд, который ctx не слушает, всё равно может отправить ответ и выйти.",
      "Без бэкендов — ErrNoBackends; если ctx отменён раньше ответа — ctx.Err()."
    ],
    "contractEN": [
      "FirstLeaky queries every backend in a goroutine and returns the first answer; with an unbuffered channel the losing goroutines block forever on their send.",
      "A test finds the leak in the goroutine profile: two goroutines in leak.FirstLeaky.func1, state [chan send], and they never go away.",
      "First returns the first answer without leaking: after it returns, the profile has no goroutine from First.",
      "First cancels slow backends once it has an answer; a backend that ignores ctx can still send its answer and exit.",
      "With no backends it returns ErrNoBackends; if ctx is done before any answer, ctx.Err()."
    ],
    "extraRun": [
      "# утечка в тесте", "go test -run FirstLeaky -v .",
      "# в сервисе: import _ \"net/http/pprof\", затем",
      "curl 'http://localhost:6060/debug/pprof/goroutine?debug=1'"
    ],
    "planTasks": [
      "w6-wed-3",
      "w6-wed-1"
    ],
    "links": [
      "c12",
      "q16",
      "q15"
    ],
    "refs": [
      {
        "t": "runtime/pprof",
        "u": "https://pkg.go.dev/runtime/pprof"
      },
      {
        "t": "net/http/pprof",
        "u": "https://pkg.go.dev/net/http/pprof"
      }
    ],
    "hints": [
      "Утечка — это горутина без пути завершения: здесь отправка в канал, который больше никто не читает.",
      "pprof.Lookup(\"goroutine\").WriteTo(w, 1) группирует одинаковые стеки: строка «3 @ … leak.FirstLeaky.func1» — три одинаковые горутины. С debug=2 видно состояние: goroutine 8 [chan send].",
      "Исправлений два, и они дополняют друг друга: буфер на len(backends) — опоздавшим есть куда отправить; cancel при возврате — медленные бэкенды заканчивают раньше.",
      "Почему не NumGoroutine? Он считает и чужие горутины — рантайма, тестового фреймворка, HTTP keep-alive, — поэтому число скачет. Профиль показывает, чьи это горутины."
    ],
    "talkEN": "A goroutine leaks when it has no way to finish: here the losers block forever sending to a channel that nobody reads after the first answer. In a service I would see it in the goroutine profile from net/http/pprof: with debug=1 identical stacks are grouped, and a count that keeps growing in FirstLeaky.func1 points straight at the send. The fix is a buffered channel with room for every answer, so late goroutines can send and exit, plus cancelling the context on return, so slow backends stop early. I verify the fix by checking that no goroutine from First is left in the profile, not by comparing NumGoroutine.",
    "invariantsRU": [
      "Буфер канала ответов — `len(backends)`, а не 1: каждый опоздавший отправит и выйдет.",
      "`defer cancel()` производного ctx: медленные бэкенды узнают, что ответ уже есть.",
      "Без бэкендов — `ErrNoBackends`; ждать в `select` с `<-ctx.Done()`; канал не закрывать."
    ],
    "pitfalls": [
      "Только cancel без буфера → бэкенд, который не слушает ctx, всё равно навсегда блокируется на отправке.",
      "Только буфер без cancel → утечки нет, но медленные бэкенды работают зря до конца.",
      "Проверять исправление через runtime.NumGoroutine → тест нестабилен из-за чужих горутин.",
      "Закрыть канал ответов после первого ответа → panic: send on closed channel у опоздавших."
    ],
    "followUps": [
      "Верни первый успешный ответ, пропуская ошибки, — и ошибку, если упали все.",
      "Найди ту же утечку библиотекой go.uber.org/goleak в TestMain: что она проверяет и чем отличается от профиля?",
      "Go 1.26: профиль goroutineleak с GOEXPERIMENT=goroutineleakprofile; в Go 1.27 — без эксперимента. Какие утечки он находит, а какие нет?"
    ],
    "katas": [
      "k2-7"
    ],
    "fixture": "docs/verification/fixtures/practice/leak",
    "files": {
      "starter": {
        "name": "leak.go",
        "code": "// Package leak: practice task W6-4. Replace each TODO with your solution.\npackage leak\n\nimport (\n\t\"context\"\n\t\"errors\"\n)\n\n// Backend answers one query. A well-behaved backend returns early when ctx is done.\ntype Backend func(ctx context.Context) string\n\nvar ErrNoBackends = errors.New(\"leak: no backends\")\n\n// FirstLeaky asks every backend in its own goroutine and returns the first answer.\n// Write it the naive way, with an unbuffered channel: it leaks on purpose.\nfunc FirstLeaky(ctx context.Context, backends ...Backend) string {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// First does the same without leaking, returns ErrNoBackends for no backends\n// and ctx.Err() if ctx is done before any answer.\nfunc First(ctx context.Context, backends ...Backend) (string, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "leak_test.go",
        "code": "package leak\n\nimport (\n\t\"bytes\"\n\t\"context\"\n\t\"errors\"\n\t\"runtime/pprof\"\n\t\"strings\"\n\t\"sync/atomic\"\n\t\"testing\"\n\t\"time\"\n)\n\n// goroutinesIn counts live goroutines whose stack contains fn. It reads the\n// goroutine profile — the same data as /debug/pprof/goroutine?debug=2 — so it\n// counts only our goroutines, unlike runtime.NumGoroutine, which also counts\n// the runtime's, the test framework's and other tests' goroutines.\nfunc goroutinesIn(fn string) int {\n\tvar buf bytes.Buffer\n\tpprof.Lookup(\"goroutine\").WriteTo(&buf, 2)\n\tn := 0\n\tfor _, g := range strings.Split(buf.String(), \"\\n\\n\") {\n\t\tif strings.Contains(g, fn) {\n\t\t\tn++\n\t\t}\n\t}\n\treturn n\n}\n\nfunc waitUntil(t *testing.T, what string, cond func() bool) {\n\tt.Helper()\n\tdeadline := time.Now().Add(2 * time.Second)\n\tfor !cond() {\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatalf(\"timed out waiting for: %s\", what)\n\t\t}\n\t\ttime.Sleep(time.Millisecond)\n\t}\n}\n\nfunc answer(s string) Backend { return func(context.Context) string { return s } }\n\n// slow ignores ctx: it answers after d no matter what.\nfunc slow(s string, d time.Duration) Backend {\n\treturn func(context.Context) string { time.Sleep(d); return s }\n}\n\n// polite answers after d unless ctx is done first; it counts cancellations.\nfunc polite(d time.Duration, cancelled *atomic.Int32) Backend {\n\treturn func(ctx context.Context) string {\n\t\tselect {\n\t\tcase <-time.After(d):\n\t\t\treturn \"slow\"\n\t\tcase <-ctx.Done():\n\t\t\tcancelled.Add(1)\n\t\t\treturn \"cancelled\"\n\t\t}\n\t}\n}\n\n// The leak, found the way you would find it in a service: two goroutines per\n// call stay blocked on a send in FirstLeaky's closure. They stay leaked for the\n// rest of this test binary; that is the point of the demonstration.\nfunc TestFirstLeakyLeaks(t *testing.T) {\n\tconst fn = \"leak.FirstLeaky.func\"\n\tbefore := goroutinesIn(fn)\n\tgot := FirstLeaky(context.Background(), answer(\"fast\"), slow(\"a\", 10*time.Millisecond), slow(\"b\", 10*time.Millisecond))\n\tif got != \"fast\" {\n\t\tt.Fatalf(\"got %q, want fast\", got)\n\t}\n\twaitUntil(t, \"the two losers to finish their work\", func() bool { return goroutinesIn(fn) == before+2 })\n\ttime.Sleep(50 * time.Millisecond) // an observation window: they never go away\n\tif n := goroutinesIn(fn); n != before+2 {\n\t\tt.Fatalf(\"%d leaked goroutines, want %d\", n-before, 2)\n\t}\n}\n\nfunc TestFirstReturnsFastestAndLeavesNothing(t *testing.T) {\n\tconst fn = \"leak.First.func\"\n\tvar cancelled atomic.Int32\n\tstart := time.Now()\n\tgot, err := First(context.Background(), polite(time.Second, &cancelled), answer(\"fast\"), polite(time.Second, &cancelled))\n\tif err != nil || got != \"fast\" {\n\t\tt.Fatalf(\"got %q, %v; want fast, nil\", got, err)\n\t}\n\twaitUntil(t, \"slow backends to see the cancellation\", func() bool { return cancelled.Load() == 2 })\n\twaitUntil(t, \"First's goroutines to exit\", func() bool { return goroutinesIn(fn) == 0 })\n\tif took := time.Since(start); took > 500*time.Millisecond {\n\t\tt.Fatalf(\"took %v: slow backends were not told to stop\", took)\n\t}\n}\n\n// Even a backend that ignores ctx must not leak: its late send has room.\nfunc TestImpoliteBackendDoesNotLeak(t *testing.T) {\n\tconst fn = \"leak.First.func\"\n\tgot, err := First(context.Background(), answer(\"fast\"), slow(\"late\", 20*time.Millisecond))\n\tif err != nil || got != \"fast\" {\n\t\tt.Fatalf(\"got %q, %v; want fast, nil\", got, err)\n\t}\n\twaitUntil(t, \"the late goroutine to send and exit\", func() bool { return goroutinesIn(fn) == 0 })\n}\n\nfunc TestParentCancelled(t *testing.T) {\n\tconst fn = \"leak.First.func\"\n\tvar cancelled atomic.Int32\n\tctx, cancel := context.WithCancel(context.Background())\n\ttime.AfterFunc(10*time.Millisecond, cancel)\n\t_, err := First(ctx, polite(time.Second, &cancelled), polite(time.Second, &cancelled))\n\tif !errors.Is(err, context.Canceled) {\n\t\tt.Fatalf(\"err = %v, want context.Canceled\", err)\n\t}\n\twaitUntil(t, \"First's goroutines to exit\", func() bool { return goroutinesIn(fn) == 0 })\n}\n\nfunc TestNoBackends(t *testing.T) {\n\tif _, err := First(context.Background()); !errors.Is(err, ErrNoBackends) {\n\t\tt.Fatalf(\"err = %v, want ErrNoBackends\", err)\n\t}\n}"
      },
      "solution": {
        "name": "leak.go",
        "code": "// Package leak is the reference solution for practice task W6-4:\n// a goroutine leak written on purpose, found with the goroutine profile, and fixed.\npackage leak\n\nimport (\n\t\"context\"\n\t\"errors\"\n)\n\n// Backend answers one query. A well-behaved backend returns early when ctx is done.\ntype Backend func(ctx context.Context) string\n\n// ErrNoBackends is returned by First when there is nobody to ask.\nvar ErrNoBackends = errors.New(\"leak: no backends\")\n\n// FirstLeaky returns the first answer — and leaks on purpose: the channel is\n// unbuffered and nobody reads after the first answer, so every slower backend's\n// goroutine blocks forever on its send. In a goroutine profile they show up as\n// \"[chan send]\" in leak.FirstLeaky.func1, and their number grows with each call.\nfunc FirstLeaky(ctx context.Context, backends ...Backend) string {\n\tanswers := make(chan string)\n\tfor _, b := range backends {\n\t\tgo func() { answers <- b(ctx) }()\n\t}\n\treturn <-answers\n}\n\n// First returns the first answer without leaking:\n//   - the channel has room for every answer, so late goroutines can send and exit;\n//   - cancelling the derived ctx on return tells slow backends to stop early;\n//   - if the caller's ctx is done first, First returns ctx.Err().\nfunc First(ctx context.Context, backends ...Backend) (string, error) {\n\tif len(backends) == 0 {\n\t\treturn \"\", ErrNoBackends\n\t}\n\tctx, cancel := context.WithCancel(ctx)\n\tdefer cancel()\n\tanswers := make(chan string, len(backends))\n\tfor _, b := range backends {\n\t\tgo func() { answers <- b(ctx) }()\n\t}\n\tselect {\n\tcase a := <-answers:\n\t\treturn a, nil\n\tcase <-ctx.Done():\n\t\treturn \"\", ctx.Err()\n\t}\n}"
      }
    }
  },
  {
    "id": "p-escape",
    "code": "W6-5",
    "week": 6,
    "title": "Escape analysis: прочитать -gcflags=-m и убрать аллокации",
    "titleEN": "Escape analysis: read -m and stop allocating",
    "goalRU": "Прочитать вывод go build -gcflags=-m построчно, понять, почему значение уходит в кучу, и изменить две функции так, чтобы они не выделяли память.",
    "contractRU": [
      "NewPoint и MakePoint — для чтения: NewPoint выделяет память один раз за вызов, MakePoint — ни разу.",
      "SumFirst складывает не больше первых 64 значений и не выделяет память.",
      "AppendID дописывает «id-<n>» в dst и не выделяет память, если в dst хватает места.",
      "Результаты функций не меняются; число аллокаций проверяет testing.AllocsPerRun."
    ],
    "contractEN": [
      "NewPoint and MakePoint are for reading: NewPoint allocates once per call, MakePoint never.",
      "SumFirst adds up at most the first 64 values and does not allocate.",
      "AppendID appends \"id-<n>\" to dst and does not allocate when dst has room.",
      "The results stay the same; testing.AllocsPerRun checks the number of allocations."
    ],
    "extraRun": [
      "go build -gcflags=-m .",
      "go test -run Allocations -v ."
    ],
    "planTasks": [
      "w6-thu-3",
      "w6-thu-2"
    ],
    "links": [
      "c23",
      "c24",
      "sim6"
    ],
    "refs": [
      {
        "t": "Go FAQ: stack or heap?",
        "u": "https://go.dev/doc/faq#stack_or_heap"
      },
      {
        "t": "Go blog: Allocating on the stack (Go 1.25–1.26)",
        "u": "https://go.dev/blog/allocation-optimizations"
      }
    ],
    "hints": [
      "Вывод заготовки на Go 1.24.7: «moved to heap: p» — переменная живёт дольше вызова; «xs does not escape» — срез только читается; «make([]int, min(len(xs), 64)) escapes to heap» — размер не константа; «n escapes to heap» — n упаковывается в интерфейс для Sprintf; «leaking param: dst to result» — dst уходит в результат, где он будет жить, решает вызывающий.",
      "На Go 1.25+ строка про make читается иначе: «does not escape». Компилятор держит на стеке буфер на 32 байта, а 50 чисел (400 байт) в него не помещаются, и память всё равно берётся из кучи во время выполнения. Поэтому мерило — AllocsPerRun, а не текст -m.",
      "Размер make, известный только во время выполнения, обычно ведёт в кучу. Массив var buf [64]int имеет постоянный размер и остаётся на стеке.",
      "Откуда аллокации AppendID: новая строка, которую возвращает Sprintf, и на Go 1.24 ещё упаковка n в interface (на Go 1.27 остаётся одна). strconv.AppendInt пишет цифры прямо в dst.",
      "«can inline» — тоже строка вывода: после встраивания escape analysis смотрит на код уже в месте вызова, и результат может отличаться."
    ],
    "talkEN": "I check escape analysis in two ways: go build -gcflags=-m reports the compiler's decisions, and -benchmem shows the allocations that actually happen. A value escapes when it may outlive the function, for example when I return its address, store it in something long-lived, or put it in an interface that escapes; a make whose size is known only at run time usually goes to the heap, apart from small sizes that Go 1.25 can keep in a stack buffer. Here a constant-size array kept the scratch buffer on the stack, and strconv.AppendInt into the caller's buffer removed both allocations of fmt.Sprintf. I confirm with testing.AllocsPerRun or -benchmem, because -m can say \"does not escape\" while a larger run-time size still allocates.",
    "pitfalls": [
      "Считать, что указатель всегда значит кучу → после встраивания &p может остаться на стеке.",
      "Оптимизировать без измерения → -m показывает решения компилятора, а не то, что это узкое место.",
      "Полагаться на текст -m как на стабильный контракт → между версиями он меняется: с Go 1.25 маленький (до 32 байт) срез непостоянного размера может оказаться на стеке, с Go 1.26 — и срез, растущий через append.",
      "Возвращать срез, указывающий на локальный массив → массив уйдёт в кучу, выигрыша не будет."
    ],
    "followUps": [
      "Запусти с -gcflags='-m -m': что добавилось в объяснениях?",
      "Сделай SumFirst для любого числа значений без аллокаций — нужна ли тогда копия вообще?",
      "Почему sync.Pool помогает, когда избежать кучи нельзя, и чем он опасен?"
    ],
    "note": "Вывод -m сверен на Go 1.24.7 и 1.27.3: текст отличается (например, строка про make), а TestAllocations проходит на обеих версиях. Ориентируйся на тест.",
    "fixture": "docs/verification/fixtures/practice/escape",
    "files": {
      "starter": {
        "name": "escape.go",
        "code": "// Package escape: practice task W6-5. Run go build -gcflags=-m . and\n// go test -run Allocations -v, explain every line of the -m output, then change\n// SumFirst and AppendID so that they stop allocating. Keep their results.\npackage escape\n\nimport \"fmt\"\n\ntype Point struct{ X, Y int }\n\n// NewPoint and MakePoint are here to read, not to change: compare their -m lines.\nfunc NewPoint(x, y int) *Point {\n\tp := Point{X: x, Y: y}\n\treturn &p\n}\n\nfunc MakePoint(x, y int) Point {\n\treturn Point{X: x, Y: y}\n}\n\n// SumFirst adds up to the first 64 values.\n// TODO: the scratch buffer goes to the heap. Why? Keep it on the stack.\nfunc SumFirst(xs []int) int {\n\tbuf := make([]int, min(len(xs), 64))\n\tn := copy(buf, xs)\n\ttotal := 0\n\tfor _, v := range buf[:n] {\n\t\ttotal += v\n\t}\n\treturn total\n}\n\n// AppendID appends \"id-<n>\" to dst.\n// TODO: it allocates on every call (twice on Go 1.24, once on Go 1.27).\n// Where do the allocations come from? Make it allocation-free.\nfunc AppendID(dst []byte, n int) []byte {\n\treturn append(dst, fmt.Sprintf(\"id-%d\", n)...)\n}"
      },
      "tests": {
        "name": "escape_test.go",
        "code": "package escape\n\nimport (\n\t\"slices\"\n\t\"testing\"\n)\n\n// Package-level sinks keep results alive, so the compiler cannot drop the calls.\nvar (\n\tsinkPtr   *Point\n\tsinkPoint Point\n\tsinkInt   int\n\tsinkBytes []byte\n)\n\nfunc TestResults(t *testing.T) {\n\tif p := NewPoint(1, 2); *p != (Point{1, 2}) {\n\t\tt.Fatalf(\"NewPoint = %v\", *p)\n\t}\n\tif p := MakePoint(3, 4); p != (Point{3, 4}) {\n\t\tt.Fatalf(\"MakePoint = %v\", p)\n\t}\n\txs := make([]int, 100)\n\tfor i := range xs {\n\t\txs[i] = 1\n\t}\n\tif got := SumFirst(xs); got != 64 {\n\t\tt.Fatalf(\"SumFirst(100 ones) = %d, want 64\", got)\n\t}\n\tif got := SumFirst([]int{1, 2, 3}); got != 6 {\n\t\tt.Fatalf(\"SumFirst([1 2 3]) = %d, want 6\", got)\n\t}\n\tif got := string(AppendID([]byte(\"user \"), 4096)); got != \"user id-4096\" {\n\t\tt.Fatalf(\"AppendID = %q\", got)\n\t}\n}\n\n// testing.AllocsPerRun counts heap allocations per call: the observable side\n// of escape analysis. Compare with go build -gcflags=-m.\nfunc TestAllocations(t *testing.T) {\n\txs := slices.Repeat([]int{1}, 50)\n\tdst := make([]byte, 0, 64)\n\ttests := []struct {\n\t\tname string\n\t\tf    func()\n\t\twant float64\n\t}{\n\t\t{\"NewPoint: the value outlives the call\", func() { sinkPtr = NewPoint(1, 2) }, 1},\n\t\t{\"MakePoint: returned by value\", func() { sinkPoint = MakePoint(1, 2) }, 0},\n\t\t{\"SumFirst: constant-size buffer\", func() { sinkInt = SumFirst(xs) }, 0},\n\t\t{\"AppendID: into a buffer with room\", func() { sinkBytes = AppendID(dst[:0], 123456) }, 0},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.name, func(t *testing.T) {\n\t\t\tif got := testing.AllocsPerRun(100, tt.f); got != tt.want {\n\t\t\t\tt.Fatalf(\"%v allocations per call, want %v\", got, tt.want)\n\t\t\t}\n\t\t})\n\t}\n}"
      },
      "solution": {
        "name": "escape.go",
        "code": "// Package escape is the reference solution for practice task W6-5:\n// read `go build -gcflags=-m` output and keep values on the stack.\npackage escape\n\nimport \"strconv\"\n\ntype Point struct{ X, Y int }\n\n// NewPoint returns a pointer to a local variable. The variable outlives the\n// call, so the compiler moves it to the heap: \"moved to heap: p\".\nfunc NewPoint(x, y int) *Point {\n\tp := Point{X: x, Y: y}\n\treturn &p\n}\n\n// MakePoint returns a copy. Nothing outlives the call: no allocation.\nfunc MakePoint(x, y int) Point {\n\treturn Point{X: x, Y: y}\n}\n\n// SumFirst adds up to the first 64 values. The scratch buffer has a constant\n// size and never leaves the function, so it stays on the stack.\nfunc SumFirst(xs []int) int {\n\tvar buf [64]int\n\tn := copy(buf[:], xs)\n\ttotal := 0\n\tfor _, v := range buf[:n] {\n\t\ttotal += v\n\t}\n\treturn total\n}\n\n// AppendID appends \"id-<n>\" to dst. strconv.AppendInt writes digits straight\n// into dst; fmt.Sprintf would box n in an interface and build a new string.\nfunc AppendID(dst []byte, n int) []byte {\n\tdst = append(dst, \"id-\"...)\n\treturn strconv.AppendInt(dst, int64(n), 10)\n}"
      }
    }
  },
  {
    "id": "p-profile",
    "code": "W6-6",
    "week": 6,
    "title": "Бенчмарк и профиль: txsum под pprof",
    "titleEN": "Benchmark and profile txsum",
    "goalRU": "Снять CPU- и memory-профиль бенчмарка txsum, найти, что выделяет память на каждой строке, изменить это и сравнить бенчмарк до и после.",
    "contractRU": [
      "Заготовка — решение W4-4 без изменений; все его тесты должны продолжать проходить.",
      "После изменения Sum выделяет не больше одной аллокации на корректную строку (плюс небольшая константа) — это проверяет TestAllocsPerLine.",
      "BenchmarkSum запускается с -benchmem; цифры до и после записаны.",
      "Вывод формулируется как «на этой машине и этих данных», без обещаний конкретной скорости."
    ],
    "contractEN": [
      "The starter is the W4-4 solution, unchanged; all its tests must keep passing.",
      "After the change Sum makes at most one allocation per valid line, plus a small constant; TestAllocsPerLine checks this.",
      "BenchmarkSum runs with -benchmem; the numbers before and after are written down.",
      "The conclusion says \"on this machine and this data\", without promising a specific speed-up."
    ],
    "extraRun": [
      "go test -run xxx -bench=Sum -benchmem -count=5 -cpuprofile cpu.out -memprofile mem.out .",
      "go tool pprof -top cpu.out",
      "go tool pprof -sample_index=alloc_space -list 'txprof.Sum' mem.out"
    ],
    "planTasks": [
      "w6-sat-1"
    ],
    "links": [
      "c26",
      "c27",
      "c41"
    ],
    "refs": [
      {
        "t": "Diagnostics: profiling",
        "u": "https://go.dev/doc/diagnostics#profiling"
      },
      {
        "t": "testing: benchmarks",
        "u": "https://pkg.go.dev/testing#hdr-Benchmarks"
      }
    ],
    "hints": [
      "Начни с -benchmem: allocs/op показывает, что на 10 000 строк приходится около 20 000 аллокаций, то есть две на строку.",
      "Memory-профиль с -sample_index=alloc_space и -list 'txprof.Sum' показывает строки исходника: большая часть памяти — strings.Split, остальное — sc.Text().",
      "strings.Cut возвращает подстроки исходной строки и ничего не выделяет; три поля — два вызова Cut и проверка, что запятых больше нет.",
      "В CPU-профиле сверху хеширование строк map (aeshashbody): ключ — две строки на каждую строку входа. Это следующая гипотеза, но сначала проверь первую."
    ],
    "talkEN": "I start from a benchmark with -benchmem, so I measure before I change anything. The memory profile, listed by source line, showed that most allocations came from strings.Split, which builds a new slice for every line, and the rest from Scanner.Text. I replaced Split with two strings.Cut calls, which return substrings without allocating, kept all the old tests green, and the benchmark went from two allocations per line to one on my machine. I compare several runs, ideally with benchstat, and I describe the result for this data rather than promising a fixed speed-up.",
    "pitfalls": [
      "Оптимизировать без бенчмарка «до» → нечем подтвердить гипотезу.",
      "Один прогон бенчмарка → шум принимается за эффект; нужен -count и сравнение, например benchstat.",
      "Сломать поведение ради скорости → строка из четырёх колонок должна по-прежнему давать ErrColumns.",
      "Профилировать с -race → инструментирование искажает и время, и аллокации."
    ],
    "followUps": [
      "Дойди до нуля аллокаций на строку: sc.Bytes() и интернирование имён счетов через map[string]string (поиск m[string(b)] не выделяет память).",
      "Сравни результаты с benchstat (golang.org/x/perf/cmd/benchstat): какой разброс у твоих цифр?",
      "Попробуй PGO: go test -pgo=cpu.out -bench=Sum -benchmem — изменилось ли что-нибудь и почему эффект может быть нулевым?"
    ],
    "note": "Пример одного запуска (2 vCPU, Go 1.24.7, 10 000 строк): до — около 20 000 allocs/op и 645 КБ/op, после — около 10 000 allocs/op и 165 КБ/op. На другой машине цифры другие; сравнивай свои «до» и «после».",
    "fixture": "docs/verification/fixtures/practice/txprof",
    "files": {
      "starter": {
        "name": "txprof.go",
        "code": "// Package txprof: practice task W6-6. This is the W4-4 solution, unchanged:\n// sum transactions from CSV lines \"account,amount,currency\" per account and currency.\n// Run the benchmark with a CPU and a memory profile, find what allocates on\n// every line, change it, and compare the benchmark before and after.\n// The W4-4 tests must keep passing; TestAllocsPerLine fails until you are done.\npackage txprof\n\nimport (\n\t\"bufio\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"slices\"\n\t\"strconv\"\n\t\"strings\"\n)\n\nvar (\n\tErrColumns  = errors.New(\"want 3 columns: account,amount,currency\")\n\tErrAmount   = errors.New(\"amount must be a number with at most 2 decimals\")\n\tErrCurrency = errors.New(\"unknown currency\")\n)\n\nvar currencies = map[string]bool{\"EUR\": true, \"USD\": true, \"RSD\": true}\n\n// LineError says which input line failed; Unwrap lets errors.Is see the cause.\ntype LineError struct {\n\tLine int\n\tErr  error\n}\n\nfunc (e *LineError) Error() string { return fmt.Sprintf(\"line %d: %v\", e.Line, e.Err) }\nfunc (e *LineError) Unwrap() error { return e.Err }\n\ntype Key struct{ Account, Currency string }\n\n// ParseAmount turns \"12.50\", \"12.5\", \"12\" or \"-3.10\" into minor units.\nfunc ParseAmount(s string) (int64, error) {\n\twhole, frac, hasDot := strings.Cut(s, \".\")\n\tif whole == \"\" || whole == \"-\" || (hasDot && (frac == \"\" || len(frac) > 2)) {\n\t\treturn 0, fmt.Errorf(\"%q: %w\", s, ErrAmount)\n\t}\n\tfor len(frac) < 2 {\n\t\tfrac += \"0\"\n\t}\n\tif strings.HasPrefix(frac, \"-\") || strings.HasPrefix(frac, \"+\") {\n\t\treturn 0, fmt.Errorf(\"%q: %w\", s, ErrAmount)\n\t}\n\tminor, err := strconv.ParseInt(whole+frac, 10, 64)\n\tif err != nil {\n\t\treturn 0, fmt.Errorf(\"%q: %w\", s, ErrAmount)\n\t}\n\treturn minor, nil\n}\n\n// Sum adds up every valid line. Bad lines are skipped and reported, all of them,\n// so one run shows every problem in the file. Blank lines and a header are ignored.\nfunc Sum(r io.Reader) (map[Key]int64, []error) {\n\ttotals := make(map[Key]int64)\n\tvar errs []error\n\tsc := bufio.NewScanner(r)\n\tfor n := 1; sc.Scan(); n++ {\n\t\tline := strings.TrimSpace(sc.Text())\n\t\tif line == \"\" || (n == 1 && line == \"account,amount,currency\") {\n\t\t\tcontinue\n\t\t}\n\t\tcols := strings.Split(line, \",\")\n\t\tif len(cols) != 3 {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: ErrColumns})\n\t\t\tcontinue\n\t\t}\n\t\taccount, amount, currency := strings.TrimSpace(cols[0]), strings.TrimSpace(cols[1]), strings.TrimSpace(cols[2])\n\t\tif account == \"\" {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: ErrColumns})\n\t\t\tcontinue\n\t\t}\n\t\tminor, err := ParseAmount(amount)\n\t\tif err != nil {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: err})\n\t\t\tcontinue\n\t\t}\n\t\tif !currencies[currency] {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: fmt.Errorf(\"%q: %w\", currency, ErrCurrency)})\n\t\t\tcontinue\n\t\t}\n\t\ttotals[Key{account, currency}] += minor\n\t}\n\tif err := sc.Err(); err != nil {\n\t\terrs = append(errs, fmt.Errorf(\"read input: %w\", err))\n\t}\n\treturn totals, errs\n}\n\n// Run is the whole CLI: totals to stdout sorted by account and currency, errors to\n// stderr, exit code 1 if any line was bad. main is just os.Exit(Run(os.Stdin, os.Stdout, os.Stderr)).\nfunc Run(stdin io.Reader, stdout, stderr io.Writer) int {\n\ttotals, errs := Sum(stdin)\n\tkeys := make([]Key, 0, len(totals))\n\tfor k := range totals {\n\t\tkeys = append(keys, k)\n\t}\n\tslices.SortFunc(keys, func(a, b Key) int {\n\t\tif c := strings.Compare(a.Account, b.Account); c != 0 {\n\t\t\treturn c\n\t\t}\n\t\treturn strings.Compare(a.Currency, b.Currency)\n\t})\n\tfor _, k := range keys {\n\t\tv := totals[k]\n\t\tsign := \"\"\n\t\tif v < 0 {\n\t\t\tsign, v = \"-\", -v\n\t\t}\n\t\tfmt.Fprintf(stdout, \"%s %s %s%d.%02d\\n\", k.Account, k.Currency, sign, v/100, v%100)\n\t}\n\tfor _, err := range errs {\n\t\tfmt.Fprintln(stderr, err)\n\t}\n\tif len(errs) > 0 {\n\t\treturn 1\n\t}\n\treturn 0\n}"
      },
      "tests": {
        "name": "txprof_test.go",
        "code": "package txprof\n\nimport (\n\t\"bytes\"\n\t\"errors\"\n\t\"fmt\"\n\t\"strings\"\n\t\"testing\"\n)\n\nfunc TestParseAmount(t *testing.T) {\n\ttests := []struct {\n\t\tin      string\n\t\twant    int64\n\t\twantErr bool\n\t}{\n\t\t{\"12.50\", 1250, false},\n\t\t{\"12.5\", 1250, false},\n\t\t{\"12\", 1200, false},\n\t\t{\"0.05\", 5, false},\n\t\t{\"-3.10\", -310, false},\n\t\t{\"1.234\", 0, true},\n\t\t{\"abc\", 0, true},\n\t\t{\"\", 0, true},\n\t\t{\"1.\", 0, true},\n\t\t{\".5\", 0, true},\n\t\t{\"1.-5\", 0, true},\n\t}\n\tfor _, tt := range tests {\n\t\tt.Run(tt.in, func(t *testing.T) {\n\t\t\tgot, err := ParseAmount(tt.in)\n\t\t\tif (err != nil) != tt.wantErr || got != tt.want {\n\t\t\t\tt.Fatalf(\"ParseAmount(%q) = %d, %v; want %d, error %v\", tt.in, got, err, tt.want, tt.wantErr)\n\t\t\t}\n\t\t\tif err != nil && !errors.Is(err, ErrAmount) {\n\t\t\t\tt.Fatalf(\"error %v does not wrap ErrAmount\", err)\n\t\t\t}\n\t\t})\n\t}\n}\n\nconst input = `account,amount,currency\nalice,10.00,EUR\nbob,5,USD\nalice,2.50,EUR\ncarol,7.00\ndave,ten,EUR\nerin,1.00,GBP\n\nalice,-0.50,EUR\n`\n\nfunc TestSumCollectsAllErrors(t *testing.T) {\n\ttotals, errs := Sum(strings.NewReader(input))\n\tif got := totals[Key{\"alice\", \"EUR\"}]; got != 1200 {\n\t\tt.Errorf(\"alice EUR = %d, want 1200\", got)\n\t}\n\tif got := totals[Key{\"bob\", \"USD\"}]; got != 500 {\n\t\tt.Errorf(\"bob USD = %d, want 500\", got)\n\t}\n\tif len(totals) != 2 {\n\t\tt.Errorf(\"got %d totals, want 2: bad lines must be skipped\", len(totals))\n\t}\n\twant := []struct {\n\t\tline  int\n\t\tcause error\n\t}{{5, ErrColumns}, {6, ErrAmount}, {7, ErrCurrency}}\n\tif len(errs) != len(want) {\n\t\tt.Fatalf(\"got %d errors %v, want %d\", len(errs), errs, len(want))\n\t}\n\tfor i, w := range want {\n\t\tvar le *LineError\n\t\tif !errors.As(errs[i], &le) || le.Line != w.line {\n\t\t\tt.Errorf(\"error %d = %v, want a *LineError for line %d\", i, errs[i], w.line)\n\t\t}\n\t\tif !errors.Is(errs[i], w.cause) {\n\t\t\tt.Errorf(\"error %d = %v, want cause %v\", i, errs[i], w.cause)\n\t\t}\n\t}\n}\n\nfunc TestRun(t *testing.T) {\n\tvar out, errOut bytes.Buffer\n\tif code := Run(strings.NewReader(input), &out, &errOut); code != 1 {\n\t\tt.Fatalf(\"exit code %d, want 1 with bad lines\", code)\n\t}\n\tif want := \"alice EUR 12.00\\nbob USD 5.00\\n\"; out.String() != want {\n\t\tt.Fatalf(\"stdout %q, want %q\", out.String(), want)\n\t}\n\tif lines := strings.Count(errOut.String(), \"\\n\"); lines != 3 {\n\t\tt.Fatalf(\"stderr has %d lines, want 3:\\n%s\", lines, errOut.String())\n\t}\n\n\tout.Reset()\n\terrOut.Reset()\n\tif code := Run(strings.NewReader(\"zed,-1.50,RSD\\n\"), &out, &errOut); code != 0 {\n\t\tt.Fatalf(\"exit code %d for valid input, want 0; stderr: %s\", code, errOut.String())\n\t}\n\tif out.String() != \"zed RSD -1.50\\n\" {\n\t\tt.Fatalf(\"stdout %q\", out.String())\n\t}\n}\n\n// input builds n valid lines for three accounts and two currencies.\nfunc benchInput(n int) string {\n\tvar b strings.Builder\n\tb.WriteString(\"account,amount,currency\\n\")\n\taccounts := []string{\"alice\", \"bob\", \"carol\"}\n\tcurrencies := []string{\"EUR\", \"USD\"}\n\tfor i := range n {\n\t\tfmt.Fprintf(&b, \"%s,%d.%02d,%s\\n\", accounts[i%3], i%1000, i%100, currencies[i%2])\n\t}\n\treturn b.String()\n}\n\nfunc TestSumBenchInput(t *testing.T) {\n\ttotals, errs := Sum(strings.NewReader(benchInput(600)))\n\tif len(errs) != 0 || len(totals) != 6 {\n\t\tt.Fatalf(\"got %d totals and errors %v; want 6 totals, no errors\", len(totals), errs)\n\t}\n}\n\n// The goal of the task: at most one allocation per valid line (the line's text),\n// plus a small constant for the scanner and the map.\nfunc TestAllocsPerLine(t *testing.T) {\n\tconst lines = 1000\n\tinput := benchInput(lines)\n\tallocs := testing.AllocsPerRun(20, func() {\n\t\tSum(strings.NewReader(input))\n\t})\n\tif perLine := allocs / lines; perLine > 1.05 {\n\t\tt.Fatalf(\"%.2f allocations per line (%v per call), want at most about 1\", perLine, allocs)\n\t}\n}\n\n// go test -bench=Sum -benchmem -cpuprofile cpu.out -memprofile mem.out\nfunc BenchmarkSum(b *testing.B) {\n\tinput := benchInput(10_000)\n\tb.SetBytes(int64(len(input)))\n\tb.ReportAllocs()\n\tfor b.Loop() {\n\t\tSum(strings.NewReader(input))\n\t}\n}"
      },
      "solution": {
        "name": "txprof.go",
        "code": "// Package txprof is the reference solution for practice task W6-6: the W4-4\n// txsum code after profiling. The profile showed strings.Split allocating a\n// []string for every line; three strings.Cut calls find the same fields\n// without allocating. Everything else is unchanged, and the W4-4 tests pass.\npackage txprof\n\nimport (\n\t\"bufio\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"slices\"\n\t\"strconv\"\n\t\"strings\"\n)\n\nvar (\n\tErrColumns  = errors.New(\"want 3 columns: account,amount,currency\")\n\tErrAmount   = errors.New(\"amount must be a number with at most 2 decimals\")\n\tErrCurrency = errors.New(\"unknown currency\")\n)\n\nvar currencies = map[string]bool{\"EUR\": true, \"USD\": true, \"RSD\": true}\n\n// LineError says which input line failed; Unwrap lets errors.Is see the cause.\ntype LineError struct {\n\tLine int\n\tErr  error\n}\n\nfunc (e *LineError) Error() string { return fmt.Sprintf(\"line %d: %v\", e.Line, e.Err) }\nfunc (e *LineError) Unwrap() error { return e.Err }\n\ntype Key struct{ Account, Currency string }\n\n// ParseAmount turns \"12.50\", \"12.5\", \"12\" or \"-3.10\" into minor units.\nfunc ParseAmount(s string) (int64, error) {\n\twhole, frac, hasDot := strings.Cut(s, \".\")\n\tif whole == \"\" || whole == \"-\" || (hasDot && (frac == \"\" || len(frac) > 2)) {\n\t\treturn 0, fmt.Errorf(\"%q: %w\", s, ErrAmount)\n\t}\n\tfor len(frac) < 2 {\n\t\tfrac += \"0\"\n\t}\n\tif strings.HasPrefix(frac, \"-\") || strings.HasPrefix(frac, \"+\") {\n\t\treturn 0, fmt.Errorf(\"%q: %w\", s, ErrAmount)\n\t}\n\tminor, err := strconv.ParseInt(whole+frac, 10, 64)\n\tif err != nil {\n\t\treturn 0, fmt.Errorf(\"%q: %w\", s, ErrAmount)\n\t}\n\treturn minor, nil\n}\n\n// Sum adds up every valid line. Bad lines are skipped and reported, all of them,\n// so one run shows every problem in the file. Blank lines and a header are ignored.\nfunc Sum(r io.Reader) (map[Key]int64, []error) {\n\ttotals := make(map[Key]int64)\n\tvar errs []error\n\tsc := bufio.NewScanner(r)\n\tfor n := 1; sc.Scan(); n++ {\n\t\tline := strings.TrimSpace(sc.Text())\n\t\tif line == \"\" || (n == 1 && line == \"account,amount,currency\") {\n\t\t\tcontinue\n\t\t}\n\t\t// strings.Cut returns substrings of line: no []string per line, unlike strings.Split.\n\t\taccount, rest, ok1 := strings.Cut(line, \",\")\n\t\tamount, currency, ok2 := strings.Cut(rest, \",\")\n\t\tif !ok1 || !ok2 || strings.Contains(currency, \",\") {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: ErrColumns})\n\t\t\tcontinue\n\t\t}\n\t\taccount, amount, currency = strings.TrimSpace(account), strings.TrimSpace(amount), strings.TrimSpace(currency)\n\t\tif account == \"\" {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: ErrColumns})\n\t\t\tcontinue\n\t\t}\n\t\tminor, err := ParseAmount(amount)\n\t\tif err != nil {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: err})\n\t\t\tcontinue\n\t\t}\n\t\tif !currencies[currency] {\n\t\t\terrs = append(errs, &LineError{Line: n, Err: fmt.Errorf(\"%q: %w\", currency, ErrCurrency)})\n\t\t\tcontinue\n\t\t}\n\t\ttotals[Key{account, currency}] += minor\n\t}\n\tif err := sc.Err(); err != nil {\n\t\terrs = append(errs, fmt.Errorf(\"read input: %w\", err))\n\t}\n\treturn totals, errs\n}\n\n// Run is the whole CLI: totals to stdout sorted by account and currency, errors to\n// stderr, exit code 1 if any line was bad. main is just os.Exit(Run(os.Stdin, os.Stdout, os.Stderr)).\nfunc Run(stdin io.Reader, stdout, stderr io.Writer) int {\n\ttotals, errs := Sum(stdin)\n\tkeys := make([]Key, 0, len(totals))\n\tfor k := range totals {\n\t\tkeys = append(keys, k)\n\t}\n\tslices.SortFunc(keys, func(a, b Key) int {\n\t\tif c := strings.Compare(a.Account, b.Account); c != 0 {\n\t\t\treturn c\n\t\t}\n\t\treturn strings.Compare(a.Currency, b.Currency)\n\t})\n\tfor _, k := range keys {\n\t\tv := totals[k]\n\t\tsign := \"\"\n\t\tif v < 0 {\n\t\t\tsign, v = \"-\", -v\n\t\t}\n\t\tfmt.Fprintf(stdout, \"%s %s %s%d.%02d\\n\", k.Account, k.Currency, sign, v/100, v%100)\n\t}\n\tfor _, err := range errs {\n\t\tfmt.Fprintln(stderr, err)\n\t}\n\tif len(errs) > 0 {\n\t\treturn 1\n\t}\n\treturn 0\n}"
      }
    }
  },
  {
    "id": "p-condqueue",
    "code": "W6-7",
    "week": 6,
    "goMin": "1.25",
    "title": "Очередь на sync.Cond: ждать условия в цикле",
    "titleEN": "A queue on sync.Cond: wait for a condition in a loop",
    "goalRU": "Сделать очередь, в которой Get ждёт элемента на sync.Cond: условие проверяется в цикле for, Put будит всех ждущих, а каждый элемент достаётся ровно одному Get.",
    "contractRU": [
      "Queue — очередь целых чисел, FIFO: Get возвращает самый старый элемент. Put и Get безопасны из многих горутин.",
      "Get на пустой очереди ждёт на q.ready — sync.Cond на мьютексе очереди, — пока не появится элемент.",
      "Put добавляет элемент и будит всех ждущих (Broadcast); каждый проснувшийся проверяет условие заново.",
      "Каждый элемент получает ровно один Get: проснувшийся, которому элемента не хватило, засыпает снова.",
      "Тесты используют testing/synctest: нужен Go 1.25 или новее."
    ],
    "contractEN": [
      "Queue is a FIFO queue of ints: Get returns the oldest item. Put and Get are safe from many goroutines.",
      "Get on an empty queue waits on q.ready, a sync.Cond on the queue's mutex, until an item appears.",
      "Put adds an item and wakes all waiters (Broadcast); each woken goroutine checks the condition again.",
      "Each item goes to exactly one Get: a woken goroutine that finds no item goes back to waiting.",
      "The tests use testing/synctest: Go 1.25 or newer is needed."
    ],
    "planTasks": [
      "w6-sat-7"
    ],
    "links": [
      "c56",
      "q47",
      "q46",
      "c14",
      "c74"
    ],
    "refs": [
      {
        "t": "sync: Cond",
        "u": "https://pkg.go.dev/sync#Cond"
      },
      {
        "t": "testing/synctest",
        "u": "https://pkg.go.dev/testing/synctest"
      },
      {
        "t": "Go blog: Testing concurrent code with testing/synctest",
        "u": "https://go.dev/blog/synctest"
      }
    ],
    "hints": [
      "Wait сам отпускает мьютекс, пока горутина спит, и снова берёт его перед возвратом: вызывай Wait под q.mu.Lock().",
      "Между Broadcast и пробуждением элемент может забрать другой Get — поэтому for len(q.items) == 0, а не if.",
      "Broadcast можно звать после Unlock: проснувшиеся всё равно ждут мьютекс и проверяют условие под ним.",
      "Самый старый элемент — q.items[0]; сними его: q.items = q.items[1:].",
      "Как тест видит ожидание: горутина, спящая на Cond, для synctest «прочно заблокирована» — synctest.Wait возвращается, когда Get уснул."
    ],
    "talkEN": "Get waits on a sync.Cond tied to the queue's mutex. Wait releases the lock while the goroutine sleeps and takes it back before returning, so the state can change in between: another consumer may already have taken the item. That is why the wait sits in a for loop that checks the queue again, never in an if. Put appends under the lock and calls Broadcast, which wakes every waiter; each one checks again, one takes the item, the rest go back to sleep. Signal would also work here, because only consumers wait, but if producers and consumers shared one condition, Signal could wake the wrong side. In tests I use synctest: a goroutine asleep on a Cond is durably blocked, so synctest.Wait tells me exactly when the consumers are waiting. In real code a buffered channel is usually simpler; a Cond is for conditions richer than an item being there.",
    "invariantsRU": [
      "`Wait` — только под `q.mu` и только в цикле `for`: проснувшийся проверяет условие заново.",
      "`Put` добавляет под `Lock` и будит всех — `Broadcast`.",
      "Элемент снимается из начала среза под тем же мьютексом: FIFO, каждый элемент — ровно одному `Get`."
    ],
    "pitfalls": [
      "if вместо for вокруг Wait → после Broadcast второй проснувшийся читает пустой срез: index out of range (q47).",
      "Put без Broadcast → Get спит вечно; synctest.Test сообщает о взаимной блокировке.",
      "append без мьютекса → гонка данных с Get (-race).",
      "Wait без Lock → fatal error: sync: unlock of unlocked mutex — Wait сначала отпускает мьютекс.",
      "Signal вместо Broadcast здесь не ошибка: ждут только потребители, любого из них достаточно. Когда изменение важно всем ждущим, как в q46, нужен Broadcast."
    ],
    "followUps": [
      "Добавь Close: после него Get на пустой очереди возвращает (0, false), а не спит. Почему здесь нужен Broadcast, а не Signal?",
      "Ограничь длину очереди: Put ждёт свободного места. Хватит ли одного Cond на производителей и потребителей и чем тогда опасен Signal?",
      "Та же очередь на буферизованном канале: что получилось проще и чего канал не умеет — неограниченной длины и условия сложнее «есть элемент»?"
    ],
    "katas": [
      "s3-1"
    ],
    "note": "Нужен Go 1.25 или новее: тесты используют testing/synctest. Проверено на Go 1.27.3.",
    "fixture": "docs/verification/fixtures/practice/condqueue",
    "files": {
      "starter": {
        "name": "condqueue.go",
        "code": "// Package condqueue: a practice task. Replace each TODO with your solution.\n// The tests use testing/synctest: Go 1.25 or newer.\npackage condqueue\n\nimport \"sync\"\n\n// Queue is a FIFO queue of ints, safe for use from many goroutines.\ntype Queue struct {\n\tmu    sync.Mutex\n\tready *sync.Cond\n\titems []int\n}\n\n// New returns an empty queue; its Cond waits on the queue's own mutex.\nfunc New() *Queue {\n\tq := &Queue{}\n\tq.ready = sync.NewCond(&q.mu)\n\treturn q\n}\n\n// Put adds v and wakes every waiting Get (Broadcast).\nfunc (q *Queue) Put(v int) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Get waits on q.ready until the queue has an item and takes the oldest one.\n// Each item goes to exactly one Get.\nfunc (q *Queue) Get() int {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "condqueue_test.go",
        "code": "package condqueue\n\nimport (\n\t\"slices\"\n\t\"sync\"\n\t\"testing\"\n\t\"testing/synctest\"\n)\n\nfunc TestOrder(t *testing.T) {\n\tq := New()\n\tfor i := range 5 {\n\t\tq.Put(i)\n\t}\n\tfor i := range 5 {\n\t\tif v := q.Get(); v != i {\n\t\t\tt.Fatalf(\"Get() = %d, want %d: the oldest item goes first\", v, i)\n\t\t}\n\t}\n}\n\n// Get on an empty queue sleeps on the Cond; Put must wake it. A goroutine asleep on a Cond is\n// durably blocked for synctest, so synctest.Wait returns once it sleeps.\nfunc TestPutWakesWaitingGet(t *testing.T) {\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tq := New()\n\t\tgot := make(chan int, 1)\n\t\tgo func() { got <- q.Get() }()\n\t\tsynctest.Wait() // Get is asleep in Wait\n\t\tselect {\n\t\tcase v := <-got:\n\t\t\tt.Fatalf(\"Get() returned %d from an empty queue\", v)\n\t\tdefault:\n\t\t}\n\t\tq.Put(7)\n\t\tsynctest.Wait()\n\t\tselect {\n\t\tcase v := <-got:\n\t\t\tif v != 7 {\n\t\t\t\tt.Fatalf(\"Get() = %d, want 7\", v)\n\t\t\t}\n\t\tdefault:\n\t\t\tt.Fatal(\"Put(7) did not wake the waiting Get\")\n\t\t}\n\t})\n}\n\n// Two Get wait on an empty queue; one Put wakes both (Broadcast). Only one may take the item; the\n// other must go back to waiting. With \"if\" instead of \"for\" the second one reads from an empty slice.\nfunc TestTwoWaitersOneItem(t *testing.T) {\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tq := New()\n\t\tvar mu sync.Mutex\n\t\tvar got []int\n\t\tfor range 2 {\n\t\t\tgo func() {\n\t\t\t\tv := q.Get()\n\t\t\t\tmu.Lock()\n\t\t\t\tgot = append(got, v)\n\t\t\t\tmu.Unlock()\n\t\t\t}()\n\t\t}\n\t\tsynctest.Wait() // both Get are asleep in Wait\n\t\tq.Put(1)\n\t\tsynctest.Wait()\n\t\tmu.Lock()\n\t\tif !slices.Equal(got, []int{1}) {\n\t\t\tt.Errorf(\"after one Put: got %v, want exactly [1]\", got)\n\t\t}\n\t\tmu.Unlock()\n\t\tq.Put(2)\n\t\tsynctest.Wait()\n\t\tmu.Lock()\n\t\tdefer mu.Unlock()\n\t\tif !slices.Equal(got, []int{1, 2}) {\n\t\t\tt.Fatalf(\"after the second Put: got %v, want [1 2]\", got)\n\t\t}\n\t})\n}\n\n// Producers and consumers at once: every item is taken exactly once.\nfunc TestEachItemOnce(t *testing.T) {\n\tconst producers, perProducer = 8, 500\n\tq := New()\n\tvar wg sync.WaitGroup\n\tfor p := range producers {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor i := range perProducer {\n\t\t\t\tq.Put(p*perProducer + i)\n\t\t\t}\n\t\t}()\n\t}\n\tseen := make([]int, producers*perProducer)\n\tvar mu sync.Mutex\n\tvar consumers sync.WaitGroup\n\tfor range 4 {\n\t\tconsumers.Add(1)\n\t\tgo func() {\n\t\t\tdefer consumers.Done()\n\t\t\tfor range producers * perProducer / 4 {\n\t\t\t\tv := q.Get()\n\t\t\t\tmu.Lock()\n\t\t\t\tseen[v]++\n\t\t\t\tmu.Unlock()\n\t\t\t}\n\t\t}()\n\t}\n\twg.Wait()\n\tconsumers.Wait()\n\tfor v, n := range seen {\n\t\tif n != 1 {\n\t\t\tt.Fatalf(\"item %d was taken %d times, want exactly once\", v, n)\n\t\t}\n\t}\n}"
      },
      "solution": {
        "name": "condqueue.go",
        "code": "// Package condqueue is the reference solution for a practice task: an unbounded queue whose Get\n// waits on a sync.Cond until there is an item.\npackage condqueue\n\nimport \"sync\"\n\n// Queue is a FIFO queue of ints, safe for use from many goroutines.\ntype Queue struct {\n\tmu    sync.Mutex\n\tready *sync.Cond\n\titems []int\n}\n\n// New returns an empty queue; its Cond waits on the queue's own mutex.\nfunc New() *Queue {\n\tq := &Queue{}\n\tq.ready = sync.NewCond(&q.mu)\n\treturn q\n}\n\n// Put adds v and wakes every waiting Get: each of them checks the queue again.\nfunc (q *Queue) Put(v int) {\n\tq.mu.Lock()\n\tq.items = append(q.items, v)\n\tq.mu.Unlock()\n\tq.ready.Broadcast()\n}\n\n// Get waits until the queue has an item and takes the oldest one. Wait releases the lock while\n// it sleeps, so by the time it returns another Get may have taken the item: the condition is\n// checked again in a loop.\nfunc (q *Queue) Get() int {\n\tq.mu.Lock()\n\tdefer q.mu.Unlock()\n\tfor len(q.items) == 0 {\n\t\tq.ready.Wait()\n\t}\n\tv := q.items[0]\n\tq.items = q.items[1:]\n\treturn v\n}"
      }
    }
  },
  {
    "id": "p-querytimeout",
    "code": "W6-8",
    "week": 6,
    "goMin": "1.25",
    "title": "Таймаут запроса: ждать базу не дольше QueryTimeout",
    "titleEN": "A query timeout: wait for the database at most QueryTimeout",
    "goalRU": "Ограничить ожидание базы сверху и при этом не потерять отмену вызывающего: таймаут выводится из его ctx, и выход происходит в тот момент, что наступит раньше.",
    "contractRU": [
      "Balance(ctx, db, id) читает SELECT balance FROM accounts WHERE id = $1 и ждёт базу не дольше QueryTimeout = 2 с.",
      "База молчит — выход ровно через QueryTimeout с ошибкой, которая оборачивает context.DeadlineExceeded.",
      "Вызывающий отменил ctx раньше — выход сразу, ошибка оборачивает context.Canceled.",
      "Быстрый ответ — баланс и nil; у запроса есть дедлайн, ID передаётся параметром $1.",
      "Тесты в testing/synctest: время виртуальное, «ровно 2 с» проверяется без настоящего ожидания. Нужен Go 1.25+."
    ],
    "contractEN": [
      "Balance(ctx, db, id) reads SELECT balance FROM accounts WHERE id = $1 and waits for the database at most QueryTimeout = 2 s.",
      "A silent database: return after exactly QueryTimeout with an error that wraps context.DeadlineExceeded.",
      "The caller cancels ctx earlier: return at once with an error that wraps context.Canceled.",
      "A fast answer: the balance and nil; the query has a deadline, and the ID goes as the $1 parameter.",
      "The tests run in testing/synctest: time is virtual, so «exactly 2 s» is checked without real waiting. Needs Go 1.25+."
    ],
    "planTasks": [
      "w6-mon-5"
    ],
    "links": [
      "c22",
      "c72",
      "q9",
      "c47"
    ],
    "refs": [
      {
        "t": "context: WithTimeout",
        "u": "https://pkg.go.dev/context@go1.27.3#WithTimeout"
      },
      {
        "t": "database/sql: DB.QueryRowContext",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#DB.QueryRowContext"
      },
      {
        "t": "Go: Canceling in-progress database operations",
        "u": "https://go.dev/doc/database/cancel-operations"
      }
    ],
    "hints": [
      "context.WithTimeout(ctx, QueryTimeout) от ctx вызывающего: дедлайн нового контекста — раньший из двух, а отмена родителя доходит до него сама.",
      "defer cancel() сразу после WithTimeout: таймер освобождается и при быстром ответе.",
      "Запрос — только через QueryRowContext с новым ctx: QueryRow без ctx ждёт базу бесконечно, и никакой таймаут его не остановит.",
      "Ошибку оборачивай через %w: вызывающему нужно отличить DeadlineExceeded от Canceled через errors.Is."
    ],
    "talkEN": "Balance must not wait for the database forever, and it must not outlive the caller either. So I derive a context from the caller's one with a two-second timeout and pass it to the query. The derived context ends at whichever comes first: the caller cancelling or the timeout. I defer cancel right away, which releases the timer when the answer is fast. The error wraps the context error, so the caller can tell a timeout from a cancellation with errors dot Is. The tests use a fake database that waits until the context is done, inside a synctest bubble, so exactly two seconds pass on a virtual clock. If I called QueryRow without the context, nothing could stop the wait, and synctest reports that every goroutine in the bubble is blocked.",
    "invariantsRU": [
      "Таймаут выводится из ctx вызывающего, а не из context.Background(): отмена вызывающего остаётся в силе.",
      "cancel вызывается на каждом пути — через defer сразу после WithTimeout.",
      "Ошибка сохраняет причину через %w: DeadlineExceeded и Canceled различимы через errors.Is."
    ],
    "pitfalls": [
      "db.QueryRow без ctx → запрос ждёт базу бесконечно; в тесте synctest сообщает, что все горутины пузыря заблокированы.",
      "context.WithTimeout(context.Background(), …) → отмена вызывающего игнорируется: клиент ушёл, а запрос ждёт до 2 с от начала.",
      "Таймаут не задан вовсе → медленная база держит запрос, сколько захочет.",
      "Ошибка через %v → вызывающий видит текст, но errors.Is(err, context.DeadlineExceeded) — false."
    ],
    "followUps": [
      "Где ставить таймаут: в каждом запросе, на весь обработчик или в обоих местах — и что будет, если внутренний длиннее внешнего?",
      "Вариация: та же функция с db.QueryRow без ctx — что покажет synctest и почему в обычном тесте это был бы зависший тест до -timeout?",
      "Что видит PostgreSQL, когда контекст запроса отменён: драйвер pgx отправляет отмену серверу — зачем это нужно?"
    ],
    "katas": [
      "d3-1"
    ],
    "fixture": "docs/verification/fixtures/practice-data/querytimeout",
    "files": {
      "starter": {
        "name": "querytimeout.go",
        "code": "// Package querytimeout: a practice task. Replace the TODO with your solution.\n// The tests use testing/synctest: Go 1.25+.\npackage querytimeout\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"time\"\n)\n\n// QueryTimeout bounds one balance query.\nconst QueryTimeout = 2 * time.Second\n\n// Balance reads SELECT balance FROM accounts WHERE id = $1. A slow database: give up after exactly\n// QueryTimeout with an error that wraps context.DeadlineExceeded. The caller cancels first: return at\n// once with an error that wraps context.Canceled.\nfunc Balance(ctx context.Context, db *sql.DB, id string) (int64, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "querytimeout_test.go",
        "code": "package querytimeout\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"io\"\n\t\"sync\"\n\t\"testing\"\n\t\"testing/synctest\"\n\t\"time\"\n)\n\nfunc slow(string, string, []any) fakeAnswer { return fakeAnswer{block: true} }\n\nfunc TestSlowDatabaseTimesOut(t *testing.T) {\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tdb, _ := newFakeDB(t, slow)\n\t\tstart := time.Now()\n\t\t_, err := Balance(context.Background(), db, \"A\")\n\t\tif !errors.Is(err, context.DeadlineExceeded) {\n\t\t\tt.Fatalf(\"slow database: error %v, want one that wraps context.DeadlineExceeded\", err)\n\t\t}\n\t\tif d := time.Since(start); d != QueryTimeout {\n\t\t\tt.Fatalf(\"gave up after %v, want exactly %v\", d, QueryTimeout)\n\t\t}\n\t})\n}\n\nfunc TestCallerCancelsFirst(t *testing.T) {\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tdb, _ := newFakeDB(t, slow)\n\t\tctx, cancel := context.WithCancel(context.Background())\n\t\ttime.AfterFunc(500*time.Millisecond, cancel)\n\t\tstart := time.Now()\n\t\t_, err := Balance(ctx, db, \"A\")\n\t\tif !errors.Is(err, context.Canceled) || time.Since(start) != 500*time.Millisecond {\n\t\t\tt.Fatalf(\"caller cancelled at 500ms: error %v after %v — derive the timeout from the caller's ctx\", err, time.Since(start))\n\t\t}\n\t})\n}\n\nfunc TestFastAnswer(t *testing.T) {\n\tdb, f := newFakeDB(t, func(string, string, []any) fakeAnswer {\n\t\treturn fakeAnswer{cols: []string{\"balance\"}, rows: [][]driver.Value{{int64(1250)}}}\n\t})\n\tif b, err := Balance(context.Background(), db, \"A\"); err != nil || b != 1250 {\n\t\tt.Fatalf(\"Balance = %d, %v\", b, err)\n\t}\n\tif q := f.log()[0]; !q.deadline || len(q.args) != 1 || q.args[0] != \"A\" {\n\t\tt.Errorf(\"query %+v: want the ID as $1 and a deadline on its context\", q)\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "querytimeout.go",
        "code": "// Package querytimeout is the reference solution for a practice task: a query waits for the\n// database at most QueryTimeout, and less if the caller gives up first.\npackage querytimeout\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n\t\"time\"\n)\n\n// QueryTimeout bounds one balance query.\nconst QueryTimeout = 2 * time.Second\n\n// Balance reads a balance; it waits for the database at most QueryTimeout, and less if ctx ends first.\nfunc Balance(ctx context.Context, db *sql.DB, id string) (int64, error) {\n\tctx, cancel := context.WithTimeout(ctx, QueryTimeout)\n\tdefer cancel()\n\tvar b int64\n\tif err := db.QueryRowContext(ctx, `SELECT balance FROM accounts WHERE id = $1`, id).Scan(&b); err != nil {\n\t\treturn 0, fmt.Errorf(\"balance of %s: %w\", id, err)\n\t}\n\treturn b, nil\n}"
      }
    }
  },
  {
    "id": "p-getaccount",
    "code": "W6-9",
    "week": 6,
    "title": "GetAccount: строки нет — доменная ошибка",
    "titleEN": "GetAccount: no row is a domain error",
    "goalRU": "Прочитать одну строку по ID так, чтобы «нет строки» стало доменной ошибкой с ID, а любой другой сбой базы сохранил причину и не выглядел как «не найдено».",
    "contractRU": [
      "GetAccount(ctx, db, id) читает SELECT id, owner, balance FROM accounts WHERE id = $1.",
      "Нет строки — нулевой Account и ошибка, которая оборачивает ErrAccountNotFound через %w и называет ID.",
      "Другие ошибки базы сохраняют причину (errors.Is находит её) и не превращаются в «не найдено».",
      "ID передаётся параметром $1, а не вклеивается в текст запроса."
    ],
    "contractEN": [
      "GetAccount(ctx, db, id) reads SELECT id, owner, balance FROM accounts WHERE id = $1.",
      "No row: the zero Account and an error that wraps ErrAccountNotFound with %w and names the ID.",
      "Other database failures keep their cause (errors.Is finds it) and are not reported as «not found».",
      "The ID goes as the $1 parameter, never glued into the SQL text."
    ],
    "planTasks": [
      "w6-fri-2"
    ],
    "links": [
      "c47",
      "c60"
    ],
    "refs": [
      {
        "t": "database/sql: ErrNoRows",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#ErrNoRows"
      },
      {
        "t": "database/sql: Row.Scan",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#Row.Scan"
      },
      {
        "t": "Go: Querying for data",
        "u": "https://go.dev/doc/database/querying"
      }
    ],
    "hints": [
      "QueryRowContext(...).Scan(...) сообщает об отсутствии строки ошибкой sql.ErrNoRows — именно её и нужно превратить в ErrAccountNotFound.",
      "Сравнивай через errors.Is(err, sql.ErrNoRows): обёртка появляется в своих слоях или в pgx (pgx.ErrNoRows оборачивает sql.ErrNoRows), и == на ней ломается.",
      "fmt.Errorf(\"get account %s: %w\", id, ErrAccountNotFound) — и ID в тексте, и sentinel в цепочке.",
      "Остальные ошибки — тоже с %w, но со своей причиной: «соединение оборвалось» — не 404."
    ],
    "talkEN": "GetAccount reads one row with QueryRow and Scan. When there is no row, Scan returns sql dot ErrNoRows, and I translate it into the domain error ErrAccountNotFound, wrapped with the account ID. The HTTP layer can then answer 404 without knowing anything about the database. Every other error keeps its own cause: a broken connection must not turn into not found, because the client would think the account does not exist. The ID goes as a query parameter, never glued into the SQL text, which also rules out SQL injection. In pgx the same pattern works: pgx ErrNoRows wraps sql ErrNoRows, so errors dot Is finds it either way.",
    "invariantsRU": [
      "«Нет строки» и «сбой базы» — разные ошибки: первая оборачивает ErrAccountNotFound, вторая сохраняет свою причину.",
      "Ошибка называет ID и оборачивает причину через %w — errors.Is работает по всей цепочке.",
      "Значение передаётся параметром $1: текст запроса не зависит от данных."
    ],
    "pitfalls": [
      "sql.ErrNoRows уходит наверх как есть → HTTP-слою приходится знать про базу, чтобы ответить 404.",
      "if err != nil → «не найдено» → обрыв соединения выглядит как отсутствие счёта.",
      "Голый ErrAccountNotFound без ID → в логе не видно, какой счёт искали.",
      "fmt.Sprintf(\"… WHERE id = '%s'\", id) → SQL-инъекция и запрос, который нельзя подготовить заранее."
    ],
    "followUps": [
      "Вариация: в pgx — pgx.ErrNoRows. Он оборачивает sql.ErrNoRows: errors.Is(err, sql.ErrNoRows) — true, а err == sql.ErrNoRows — false. Почему сравнение через == ломается при любой обёртке?",
      "Где переводить ErrAccountNotFound в HTTP 404: в хранилище, в сервисе или в обработчике — и почему?",
      "Нужен ли ErrAccountNotFound, если в сервисе одна таблица? Что изменится, когда хранилище переедет на другой драйвер?"
    ],
    "katas": [
      "d1-1"
    ],
    "fixture": "docs/verification/fixtures/practice-data/getaccount",
    "files": {
      "starter": {
        "name": "getaccount.go",
        "code": "// Package getaccount: a practice task. Replace the TODO with your solution.\npackage getaccount\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"errors\"\n)\n\ntype Account struct {\n\tID      string\n\tOwner   string\n\tBalance int64\n}\n\n// ErrAccountNotFound means there is no account with this ID.\nvar ErrAccountNotFound = errors.New(\"account not found\")\n\n// GetAccount reads one account: SELECT id, owner, balance FROM accounts WHERE id = $1.\n// No row — the zero Account and an error that wraps ErrAccountNotFound and names the ID;\n// any other failure keeps its cause and is not reported as «not found».\nfunc GetAccount(ctx context.Context, db *sql.DB, id string) (Account, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "getaccount_test.go",
        "code": "package getaccount\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"io\"\n\t\"strings\"\n\t\"sync\"\n\t\"testing\"\n)\n\nvar errBoom = errors.New(\"connection reset\")\n\nfunc accountRows(rows ...[]driver.Value) func(string, string, []any) fakeAnswer {\n\treturn func(string, string, []any) fakeAnswer {\n\t\treturn fakeAnswer{cols: []string{\"id\", \"owner\", \"balance\"}, rows: rows}\n\t}\n}\n\nfunc TestFound(t *testing.T) {\n\tdb, f := newFakeDB(t, accountRows([]driver.Value{\"A\", \"Ann\", int64(1250)}))\n\tgot, err := GetAccount(context.Background(), db, \"A\")\n\tif err != nil {\n\t\tt.Fatalf(\"GetAccount: %v\", err)\n\t}\n\tif want := (Account{\"A\", \"Ann\", 1250}); got != want {\n\t\tt.Errorf(\"GetAccount = %+v, want %+v\", got, want)\n\t}\n\tq := f.log()[0]\n\tif len(q.args) != 1 || q.args[0] != \"A\" || strings.Contains(q.query, \"'A'\") {\n\t\tt.Errorf(\"query %q with args %v: pass the ID as a parameter ($1), not inside the text\", q.query, q.args)\n\t}\n}\n\nfunc TestNotFound(t *testing.T) {\n\tdb, _ := newFakeDB(t, accountRows())\n\tgot, err := GetAccount(context.Background(), db, \"Z\")\n\tif !errors.Is(err, ErrAccountNotFound) {\n\t\tt.Fatalf(\"no row: error %v, want one that wraps ErrAccountNotFound\", err)\n\t}\n\tif err == ErrAccountNotFound || !strings.Contains(err.Error(), \"Z\") {\n\t\tt.Errorf(\"error %q: add the account ID as context and wrap with %%w\", err)\n\t}\n\tif got != (Account{}) {\n\t\tt.Errorf(\"no row: got %+v, want the zero Account\", got)\n\t}\n}\n\nfunc TestOtherErrorKeepsItsCause(t *testing.T) {\n\tdb, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{err: errBoom} })\n\t_, err := GetAccount(context.Background(), db, \"A\")\n\tif !errors.Is(err, errBoom) || errors.Is(err, ErrAccountNotFound) {\n\t\tt.Fatalf(\"database failure: error %v, want the cause kept and not «not found»\", err)\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "getaccount.go",
        "code": "// Package getaccount is the reference solution for a practice task: one row by ID, where a missing\n// row becomes a domain error and every other failure keeps its cause.\npackage getaccount\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"errors\"\n\t\"fmt\"\n)\n\ntype Account struct {\n\tID      string\n\tOwner   string\n\tBalance int64\n}\n\n// ErrAccountNotFound means there is no account with this ID.\nvar ErrAccountNotFound = errors.New(\"account not found\")\n\n// GetAccount reads one account. No row — the zero Account and an error that wraps ErrAccountNotFound;\n// other errors keep their cause and are not reported as «not found».\nfunc GetAccount(ctx context.Context, db *sql.DB, id string) (Account, error) {\n\tvar a Account\n\terr := db.QueryRowContext(ctx, `SELECT id, owner, balance FROM accounts WHERE id = $1`, id).Scan(&a.ID, &a.Owner, &a.Balance)\n\tif errors.Is(err, sql.ErrNoRows) {\n\t\treturn Account{}, fmt.Errorf(\"get account %s: %w\", id, ErrAccountNotFound)\n\t}\n\tif err != nil {\n\t\treturn Account{}, fmt.Errorf(\"get account %s: %w\", id, err)\n\t}\n\treturn a, nil\n}"
      }
    }
  },
  {
    "id": "p-nullcols",
    "code": "W6-10",
    "week": 6,
    "title": "Колонки с NULL: указатели и sql.Null[T]",
    "titleEN": "NULL columns: pointers and sql.Null[T]",
    "goalRU": "Прочитать строку, где часть колонок может быть NULL, так, чтобы отсутствие значения отличалось от нуля, и не потерять ошибку чтения.",
    "contractRU": [
      "GetCustomer(ctx, db, id) читает SELECT id, nickname, closed_at, score FROM customers WHERE id = $1 в Customer{ID string; Nickname *string; ClosedAt *time.Time; Score sql.Null[int64]}.",
      "NULL → nil у Nickname и ClosedAt и Valid == false у Score.",
      "Хранимый 0 у Score — значение (Valid == true), а не отсутствие.",
      "Ошибка базы возвращается с причиной, а не прячется."
    ],
    "contractEN": [
      "GetCustomer(ctx, db, id) reads SELECT id, nickname, closed_at, score FROM customers WHERE id = $1 into Customer{ID string; Nickname *string; ClosedAt *time.Time; Score sql.Null[int64]}.",
      "NULL becomes nil for Nickname and ClosedAt and Valid == false for Score.",
      "A stored 0 in Score is a value (Valid == true), not an absence.",
      "A database error comes back with its cause, not hidden."
    ],
    "planTasks": [
      "w6-fri-3"
    ],
    "links": [
      "c47"
    ],
    "refs": [
      {
        "t": "database/sql: Null[T]",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#Null"
      },
      {
        "t": "Go: Handling nullable column values",
        "u": "https://go.dev/doc/database/querying#nullable_columns"
      }
    ],
    "hints": [
      "Scan в *string или *time.Time: для NULL драйвер ставит nil, для значения — указатель на него.",
      "sql.Null[int64] (Go 1.22) хранит V и Valid: Valid == false — NULL, Valid == true и V == 0 — настоящий ноль.",
      "Scan в обычные string, time.Time или int64 падает на NULL ошибкой — так тест и находит неверный тип.",
      "Сканируй прямо в поля структуры: &c.Nickname, &c.ClosedAt, &c.Score."
    ],
    "talkEN": "Some columns of a customer may be null, and a null is not the same as an empty string or a zero. Scanning a null into a plain string or int64 fails, so the type has to say that the value may be absent. I scan the nickname and the closing time into pointers, which become nil for null, and the score into sql dot Null of int64, which has a value and a Valid flag. A stored zero is then Valid with a zero value, while a null is simply not valid. For a JSON response the choice matters: a pointer becomes null, while sql dot Null without its own MarshalJSON becomes an object with V and Valid.",
    "invariantsRU": [
      "У каждой колонки, которая может быть NULL, тип с «отсутствием»: *T или sql.Null[T].",
      "Ноль и NULL различимы: Valid == true при V == 0 — настоящее значение.",
      "Ошибка чтения возвращается с причиной через %w."
    ],
    "pitfalls": [
      "nickname в string → sql: Scan error on column index 1, name \"nickname\": converting NULL to string is unsupported.",
      "closed_at в time.Time → unsupported Scan, storing driver.Value type <nil> into type *time.Time.",
      "Scan в &c.Score.V → NULL не помещается в int64, а Valid остаётся false даже у настоящего значения.",
      "COALESCE(score, 0) в запросе → ошибка исчезла, но «нет оценки» и «оценка 0» стали одним и тем же."
    ],
    "followUps": [
      "Что вернуть в JSON-ответе: указатель даёт null, а sql.Null[int64] без своего MarshalJSON — объект {\"V\":0,\"Valid\":false}. Что выберешь для API?",
      "Вариация: COALESCE(nickname, '') в SQL — когда это допустимо и что теряется?",
      "Чем sql.Null[T] (Go 1.22) удобнее старых sql.NullString и sql.NullInt64?"
    ],
    "katas": [
      "d1-2"
    ],
    "fixture": "docs/verification/fixtures/practice-data/nullcols",
    "files": {
      "starter": {
        "name": "nullcols.go",
        "code": "// Package nullcols: a practice task. Replace the TODO with your solution.\npackage nullcols\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"time\"\n)\n\n// Customer: nickname, closed_at and score may be NULL in the database.\ntype Customer struct {\n\tID       string\n\tNickname *string\n\tClosedAt *time.Time\n\tScore    sql.Null[int64]\n}\n\n// GetCustomer reads SELECT id, nickname, closed_at, score FROM customers WHERE id = $1.\n// NULL becomes nil for the pointers and Valid == false for Score; a stored 0 is a value.\n// A failure is returned with its cause.\nfunc GetCustomer(ctx context.Context, db *sql.DB, id string) (Customer, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "nullcols_test.go",
        "code": "package nullcols\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"io\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n)\n\nvar errBoom = errors.New(\"connection reset\")\n\nfunc customer(row []driver.Value) func(string, string, []any) fakeAnswer {\n\treturn func(string, string, []any) fakeAnswer {\n\t\treturn fakeAnswer{cols: []string{\"id\", \"nickname\", \"closed_at\", \"score\"}, rows: [][]driver.Value{row}}\n\t}\n}\n\nfunc TestNullsBecomeNil(t *testing.T) {\n\tdb, _ := newFakeDB(t, customer([]driver.Value{\"C1\", nil, nil, nil}))\n\tgot, err := GetCustomer(context.Background(), db, \"C1\")\n\tif err != nil {\n\t\tt.Fatalf(\"NULL columns: %v\", err)\n\t}\n\tif got.ID != \"C1\" || got.Nickname != nil || got.ClosedAt != nil || got.Score.Valid {\n\t\tt.Errorf(\"NULL columns gave %+v, want nil, nil and an invalid Score\", got)\n\t}\n}\n\nfunc TestValues(t *testing.T) {\n\tclosed := time.Date(2026, 3, 1, 10, 0, 0, 0, time.UTC)\n\tdb, _ := newFakeDB(t, customer([]driver.Value{\"C2\", \"ann\", closed, int64(0)}))\n\tgot, err := GetCustomer(context.Background(), db, \"C2\")\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tif got.Nickname == nil || *got.Nickname != \"ann\" || got.ClosedAt == nil || !got.ClosedAt.Equal(closed) {\n\t\tt.Errorf(\"values: %+v\", got)\n\t}\n\t// A stored zero is a value, not an absence.\n\tif !got.Score.Valid || got.Score.V != 0 {\n\t\tt.Errorf(\"score 0: %+v, want Valid and 0\", got.Score)\n\t}\n}\n\nfunc TestErrorKeepsItsCause(t *testing.T) {\n\tdb, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{err: errBoom} })\n\tif _, err := GetCustomer(context.Background(), db, \"C3\"); !errors.Is(err, errBoom) {\n\t\tt.Fatalf(\"database failure: error %v, want one that keeps the cause\", err)\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "nullcols.go",
        "code": "// Package nullcols is the reference solution for a practice task: NULL columns become nil pointers\n// or an invalid sql.Null, and a stored zero stays a value.\npackage nullcols\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n\t\"time\"\n)\n\ntype Customer struct {\n\tID       string\n\tNickname *string\n\tClosedAt *time.Time\n\tScore    sql.Null[int64]\n}\n\n// GetCustomer reads one customer; NULL columns become nil or an invalid Score.\nfunc GetCustomer(ctx context.Context, db *sql.DB, id string) (Customer, error) {\n\tvar c Customer\n\terr := db.QueryRowContext(ctx, `SELECT id, nickname, closed_at, score FROM customers WHERE id = $1`, id).\n\t\tScan(&c.ID, &c.Nickname, &c.ClosedAt, &c.Score)\n\tif err != nil {\n\t\treturn Customer{}, fmt.Errorf(\"get customer %s: %w\", id, err)\n\t}\n\treturn c, nil\n}"
      }
    }
  },
  {
    "id": "p-accountsapi",
    "code": "W7-1",
    "week": 7,
    "title": "HTTP API счетов на стандартном ServeMux",
    "titleEN": "Accounts HTTP API on ServeMux",
    "goalRU": "Сделать маршруты POST /accounts и GET /accounts/{id} на net/http с шаблонами Go 1.22 и проверить их через httptest: 201, 404, 405, 400.",
    "contractRU": [
      "POST /accounts с {\"owner\": \"...\"} → 201, заголовок Location: /accounts/{id}, тело — счёт в JSON с нулевым балансом.",
      "GET /accounts/{id} → 200 со счётом или 404 с {\"error\": \"...\"}.",
      "Другие методы на этих путях → 405 с заголовком Allow (это делает ServeMux, если в шаблоне указан метод).",
      "Неверный JSON, данные после JSON-объекта, пустой owner, лишнее поле или пустое тело → 400 с {\"error\": \"...\"}; для пустого owner — ещё \"field\": \"owner\".",
      "Тело запроса ограничено 1 МБ; все ответы — Content-Type: application/json, заголовки выставлены до WriteHeader."
    ],
    "contractEN": [
      "POST /accounts with {\"owner\": \"...\"} → 201, a Location: /accounts/{id} header, and the account as JSON with a zero balance.",
      "GET /accounts/{id} → 200 with the account, or 404 with {\"error\": \"...\"}.",
      "Other methods on these paths → 405 with an Allow header (ServeMux does this when the pattern has a method).",
      "Invalid JSON, data after the JSON object, an empty owner, an unknown field or an empty body → 400 with {\"error\": \"...\"}; for an empty owner also \"field\": \"owner\".",
      "The request body is limited to 1 MB; every response is Content-Type: application/json, with headers set before WriteHeader."
    ],
    "planTasks": [
      "w7-tue-1"
    ],
    "links": [
      "c45",
      "q36",
      "q37"
    ],
    "refs": [
      {
        "t": "net/http: ServeMux patterns",
        "u": "https://pkg.go.dev/net/http#hdr-Patterns-ServeMux"
      },
      {
        "t": "net/http/httptest",
        "u": "https://pkg.go.dev/net/http/httptest"
      }
    ],
    "hints": [
      "mux.HandleFunc(\"GET /accounts/{id}\", …) и r.PathValue(\"id\"): метод в шаблоне — и 405 с Allow ServeMux отдаёт сам.",
      "json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20)) и dec.DisallowUnknownFields(): лишнее поле вроде \"balance\" — это ошибка клиента, а не тихо проигнорированное значение.",
      "Порядок записи ответа: сначала Header().Set, потом WriteHeader, потом тело. Заголовок после WriteHeader не отправится — тест смотрит rec.Result().Header, то есть то, что ушло клиенту.",
      "После записи ошибки — return. Иначе handler допишет второй ответ в то же тело (q36)."
    ],
    "talkEN": "I use the standard ServeMux with Go 1.22 patterns: the method in the pattern gives me 405 with an Allow header for free, and PathValue reads the id. Handlers decode JSON through MaxBytesReader with unknown fields disallowed, validate, and return right after writing an error. One small writeJSON helper sets Content-Type before WriteHeader. The store is an interface, so the tests run the real handler through httptest with an in-memory fake and check status codes, headers and JSON bodies.",
    "pitfalls": [
      "Нет return после ошибки → два ответа в одном теле.",
      "Content-Type после WriteHeader → клиент получает text/plain.",
      "Шаблон без метода (\"/accounts/{id}\") → DELETE доходит до handler, а не получает 405.",
      "Нет ограничения тела → клиент может заставить сервер читать гигабайты.",
      "Проверять rec.Header() вместо rec.Result().Header → тест не видит, что заголовок опоздал."
    ],
    "followUps": [
      "Добавь GET /accounts?owner=… с фильтром и пустым списком [] вместо null.",
      "Оберни mux в middleware, которое ставит X-Request-ID и логирует метод, путь, код и время.",
      "Сделай POST /accounts идемпотентным по заголовку Idempotency-Key (это тема недели 8)."
    ],
    "fixture": "docs/verification/fixtures/practice/accountsapi",
    "files": {
      "starter": {
        "name": "accountsapi.go",
        "code": "// Package accountsapi: practice task W7-1. Replace the TODO with your solution.\npackage accountsapi\n\nimport \"net/http\"\n\ntype Account struct {\n\tID      string `json:\"id\"`\n\tOwner   string `json:\"owner\"`\n\tBalance int64  `json:\"balance\"` // minor units\n}\n\n// Store is what the handlers need; the ledger package or a test fake implements it.\ntype Store interface {\n\tCreate(owner string) Account\n\tGet(id string) (Account, bool)\n}\n\n// NewHandler returns the routes:\n//\n//\tPOST /accounts        {\"owner\": \"...\"} → 201 + Location, the account as JSON\n//\tGET  /accounts/{id}   → 200 with the account, 404 if unknown\n//\n// Other methods on these paths must get 405. Errors are JSON: {\"error\": \"...\"}.\nfunc NewHandler(s Store) http.Handler {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "accountsapi_test.go",
        "code": "package accountsapi\n\nimport (\n\t\"encoding/json\"\n\t\"fmt\"\n\t\"net/http\"\n\t\"net/http/httptest\"\n\t\"strings\"\n\t\"sync\"\n\t\"testing\"\n)\n\n// memStore is a small fake: enough for the handlers, no database.\ntype memStore struct {\n\tmu   sync.Mutex\n\tnext int\n\tbyID map[string]Account\n}\n\nfunc (m *memStore) Create(owner string) Account {\n\tm.mu.Lock()\n\tdefer m.mu.Unlock()\n\tif m.byID == nil {\n\t\tm.byID = map[string]Account{}\n\t}\n\tm.next++\n\ta := Account{ID: fmt.Sprint(m.next), Owner: owner}\n\tm.byID[a.ID] = a\n\treturn a\n}\n\nfunc (m *memStore) Get(id string) (Account, bool) {\n\tm.mu.Lock()\n\tdefer m.mu.Unlock()\n\ta, ok := m.byID[id]\n\treturn a, ok\n}\n\nfunc do(t *testing.T, h http.Handler, method, path, body string) *httptest.ResponseRecorder {\n\tt.Helper()\n\trec := httptest.NewRecorder()\n\th.ServeHTTP(rec, httptest.NewRequest(method, path, strings.NewReader(body)))\n\treturn rec\n}\n\nfunc decode(t *testing.T, rec *httptest.ResponseRecorder) map[string]any {\n\tt.Helper()\n\t// Result().Header is what was sent: headers set after WriteHeader are not in it.\n\tif ct := rec.Result().Header.Get(\"Content-Type\"); ct != \"application/json\" {\n\t\tt.Fatalf(\"Content-Type = %q, want application/json\", ct)\n\t}\n\tvar v map[string]any\n\tif err := json.Unmarshal(rec.Body.Bytes(), &v); err != nil {\n\t\tt.Fatalf(\"body is not JSON: %q\", rec.Body.String())\n\t}\n\treturn v\n}\n\nfunc TestCreateAndGet(t *testing.T) {\n\th := NewHandler(&memStore{})\n\trec := do(t, h, \"POST\", \"/accounts\", `{\"owner\":\"alice\"}`)\n\tif rec.Code != http.StatusCreated {\n\t\tt.Fatalf(\"POST /accounts = %d, want 201\", rec.Code)\n\t}\n\tcreated := decode(t, rec)\n\tif created[\"owner\"] != \"alice\" || created[\"id\"] == \"\" || created[\"balance\"] != 0.0 {\n\t\tt.Fatalf(\"created = %v\", created)\n\t}\n\tif loc := rec.Result().Header.Get(\"Location\"); loc != \"/accounts/\"+created[\"id\"].(string) {\n\t\tt.Fatalf(\"Location = %q\", loc)\n\t}\n\trec = do(t, h, \"GET\", \"/accounts/\"+created[\"id\"].(string), \"\")\n\tif rec.Code != http.StatusOK || decode(t, rec)[\"owner\"] != \"alice\" {\n\t\tt.Fatalf(\"GET = %d %s\", rec.Code, rec.Body)\n\t}\n}\n\nfunc TestNotFound(t *testing.T) {\n\trec := do(t, NewHandler(&memStore{}), \"GET\", \"/accounts/999\", \"\")\n\tif rec.Code != http.StatusNotFound || decode(t, rec)[\"error\"] == nil {\n\t\tt.Fatalf(\"got %d %s, want 404 with a JSON error\", rec.Code, rec.Body)\n\t}\n}\n\nfunc TestWrongMethodIs405(t *testing.T) {\n\th := NewHandler(&memStore{})\n\trec := do(t, h, \"DELETE\", \"/accounts/1\", \"\")\n\tif rec.Code != http.StatusMethodNotAllowed || !strings.Contains(rec.Result().Header.Get(\"Allow\"), \"GET\") {\n\t\tt.Fatalf(\"DELETE /accounts/1 = %d Allow=%q, want 405 with Allow: GET\", rec.Code, rec.Header().Get(\"Allow\"))\n\t}\n\tif rec := do(t, h, \"GET\", \"/accounts\", \"\"); rec.Code != http.StatusMethodNotAllowed {\n\t\tt.Fatalf(\"GET /accounts = %d, want 405\", rec.Code)\n\t}\n}\n\nfunc TestBadInput(t *testing.T) {\n\th := NewHandler(&memStore{})\n\tfor name, body := range map[string]string{\n\t\t\"not JSON\":      `owner=alice`,\n\t\t\"empty owner\":   `{\"owner\":\"  \"}`,\n\t\t\"unknown field\": `{\"owner\":\"alice\",\"balance\":1000000}`,\n\t\t\"empty body\":    ``,\n\t\t\"trailing data\": `{\"owner\":\"alice\"} garbage`,\n\t\t\"two objects\":   `{\"owner\":\"alice\"}{\"owner\":\"bob\"}`,\n\t} {\n\t\trec := do(t, h, \"POST\", \"/accounts\", body)\n\t\tif rec.Code != http.StatusBadRequest || decode(t, rec)[\"error\"] == nil {\n\t\t\tt.Errorf(\"%s: got %d %s, want 400 with a JSON error\", name, rec.Code, rec.Body)\n\t\t}\n\t}\n\tif rec := do(t, h, \"POST\", \"/accounts\", \"{\\\"owner\\\":\\\"alice\\\"}\\n\"); rec.Code != http.StatusCreated {\n\t\tt.Errorf(\"trailing whitespace: got %d, want 201\", rec.Code)\n\t}\n\tif rec := do(t, h, \"POST\", \"/accounts\", `{\"owner\":\"\"}`); decode(t, rec)[\"field\"] != \"owner\" {\n\t\tt.Fatalf(\"an empty owner should name the field: %s\", rec.Body)\n\t}\n}\n\nfunc TestBodyIsLimited(t *testing.T) {\n\tbig := `{\"owner\":\"` + strings.Repeat(\"a\", 2<<20) + `\"}`\n\tif rec := do(t, NewHandler(&memStore{}), \"POST\", \"/accounts\", big); rec.Code != http.StatusBadRequest {\n\t\tt.Fatalf(\"a 2 MB body got %d, want 400\", rec.Code)\n\t}\n}"
      },
      "solution": {
        "name": "accountsapi.go",
        "code": "// Package accountsapi is the reference solution for practice task W7-1:\n// HTTP routes for accounts on the standard ServeMux (Go 1.22+ patterns).\npackage accountsapi\n\nimport (\n\t\"encoding/json\"\n\t\"io\"\n\t\"net/http\"\n\t\"strings\"\n)\n\ntype Account struct {\n\tID      string `json:\"id\"`\n\tOwner   string `json:\"owner\"`\n\tBalance int64  `json:\"balance\"` // minor units\n}\n\n// Store is what the handlers need; the ledger package or a test fake implements it.\ntype Store interface {\n\tCreate(owner string) Account\n\tGet(id string) (Account, bool)\n}\n\n// maxBody limits request bodies; a client cannot make the server read gigabytes.\nconst maxBody = 1 << 20\n\n// NewHandler returns the routes:\n//\n//\tPOST /accounts        {\"owner\": \"...\"} → 201 + Location, the account as JSON\n//\tGET  /accounts/{id}   → 200 with the account, 404 if unknown\n//\n// Other methods on these paths get 405 from ServeMux.\nfunc NewHandler(s Store) http.Handler {\n\tmux := http.NewServeMux()\n\tmux.HandleFunc(\"POST /accounts\", func(w http.ResponseWriter, r *http.Request) {\n\t\tvar in struct {\n\t\t\tOwner string `json:\"owner\"`\n\t\t}\n\t\tdec := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBody))\n\t\tdec.DisallowUnknownFields()\n\t\t// One JSON object and nothing after it: \"{...} garbage\" or a second object is a bad request.\n\t\tif err := dec.Decode(&in); err != nil || dec.Decode(&struct{}{}) != io.EOF {\n\t\t\twriteJSON(w, http.StatusBadRequest, map[string]string{\"error\": \"body must be JSON like {\\\"owner\\\": \\\"...\\\"}\"})\n\t\t\treturn\n\t\t}\n\t\tif strings.TrimSpace(in.Owner) == \"\" {\n\t\t\twriteJSON(w, http.StatusBadRequest, map[string]string{\"error\": \"owner must not be empty\", \"field\": \"owner\"})\n\t\t\treturn\n\t\t}\n\t\tacc := s.Create(in.Owner)\n\t\tw.Header().Set(\"Location\", \"/accounts/\"+acc.ID)\n\t\twriteJSON(w, http.StatusCreated, acc)\n\t})\n\tmux.HandleFunc(\"GET /accounts/{id}\", func(w http.ResponseWriter, r *http.Request) {\n\t\tacc, ok := s.Get(r.PathValue(\"id\"))\n\t\tif !ok {\n\t\t\twriteJSON(w, http.StatusNotFound, map[string]string{\"error\": \"account not found\"})\n\t\t\treturn\n\t\t}\n\t\twriteJSON(w, http.StatusOK, acc)\n\t})\n\treturn mux\n}\n\n// writeJSON sets the headers before the status: after WriteHeader they are ignored.\nfunc writeJSON(w http.ResponseWriter, status int, v any) {\n\tw.Header().Set(\"Content-Type\", \"application/json\")\n\tw.WriteHeader(status)\n\tjson.NewEncoder(w).Encode(v)\n}"
      }
    }
  },
  {
    "id": "p-httperr",
    "code": "W7-2",
    "week": 7,
    "title": "Ошибки домена → HTTP-коды",
    "titleEN": "Domain errors to HTTP status codes",
    "goalRU": "Перевести ошибки домена в коды ответа в одном месте: валидация — 400 с полем, «не найдено» — 404, нехватка средств — 409, остальное — 500 без деталей и с одной записью в логе.",
    "contractRU": [
      "Status распознаёт обёрнутые ошибки (в том числе через errors.Join): *ValidationError → 400, ErrNotFound → 404, ErrInsufficientFunds → 409, остальное → 500.",
      "Write отвечает JSON: для 400 — {\"error\": причина, \"field\": поле}, для 404 и 409 — понятный текст.",
      "Для 500 тело не раскрывает причину (ни текста драйвера, ни адресов), а ошибка пишется в лог ровно одной записью; ошибки клиента не логируются.",
      "TransferHandler: неверный JSON или данные после него → 400 с field \"body\", amount ≤ 0 → 400 с field \"amount\" и Ledger не вызывается; Ledger получает контекст запроса; успех → 200 {\"status\": \"ok\"}."
    ],
    "contractEN": [
      "Status recognises wrapped errors (errors.Join too): *ValidationError → 400, ErrNotFound → 404, ErrInsufficientFunds → 409, anything else → 500.",
      "Write answers with JSON: for 400, {\"error\": reason, \"field\": field}; for 404 and 409, a clear message.",
      "For a 500 the body reveals nothing about the cause (no driver text, no addresses), and the error is logged as exactly one record; client errors are not logged.",
      "TransferHandler: invalid JSON or data after it → 400 with field \"body\", amount ≤ 0 → 400 with field \"amount\" without calling the Ledger; the Ledger gets the request's context; success → 200 {\"status\": \"ok\"}."
    ],
    "planTasks": [
      "w7-tue-2"
    ],
    "links": [
      "c46",
      "c39",
      "q39",
      "c48"
    ],
    "refs": [
      {
        "t": "RFC 9457: Problem Details",
        "u": "https://www.rfc-editor.org/rfc/rfc9457"
      }
    ],
    "hints": [
      "errors.Is для sentinel-ошибок, errors.As для *ValidationError — оба проходят по всей цепочке, включая errors.Join.",
      "Цель errors.As — указатель на тот тип, у которого метод Error: var ve *ValidationError. С var ve ValidationError будет panic (q39).",
      "Тело 500 строй из http.StatusText(500), а не из err.Error(): в тексте ошибки драйвера бывают адреса и SQL.",
      "Логируй в одном месте — в ветке 500 внутри Write. Ошибки клиента не требуют внимания дежурного и только засоряют лог."
    ],
    "talkEN": "The domain returns sentinel and typed errors and knows nothing about HTTP. One function at the boundary maps them with errors.Is and errors.As, so wrapped errors still match: validation becomes 400 with the field, not found 404, insufficient funds 409, because the request conflicts with the current balance. Anything else is a 500 with a generic body; the real error is logged once, there, with the request context, and never shown to the client. Validation that the handler can do itself, like a positive amount, happens before calling the ledger.",
    "pitfalls": [
      "err == ErrNotFound → после первой обёртки %w перестаёт совпадать.",
      "err.Error() в теле 500 → наружу уходят SQL, адреса, имена таблиц.",
      "Логировать каждую ошибку, включая 4xx → лог зашумлён, настоящие сбои теряются.",
      "context.Background() вместо r.Context() → запрос к базе не отменится, когда клиент ушёл."
    ],
    "followUps": [
      "Перейди на RFC 9457: Content-Type application/problem+json и поля type, title, status, detail.",
      "Добавь ErrAccountClosed — сколько мест в коде пришлось изменить? Должно быть одно.",
      "Что вернуть, если r.Context() отменён посреди перевода: 499, 503 или ничего — и почему?"
    ],
    "fixture": "docs/verification/fixtures/practice/httperr",
    "files": {
      "starter": {
        "name": "httperr.go",
        "code": "// Package httperr: practice task W7-2. Replace each TODO with your solution.\npackage httperr\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"log/slog\"\n\t\"net/http\"\n)\n\nvar (\n\tErrNotFound          = errors.New(\"account not found\")\n\tErrInsufficientFunds = errors.New(\"insufficient funds\")\n)\n\ntype ValidationError struct{ Field, Reason string }\n\nfunc (e *ValidationError) Error() string { return \"invalid \" + e.Field + \": \" + e.Reason }\n\ntype Ledger interface {\n\tTransfer(ctx context.Context, from, to string, amount int64) error\n}\n\n// Status maps an error (possibly wrapped) to an HTTP status code.\nfunc Status(err error) int {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Write sends err as JSON {\"error\": ..., \"field\": ...}; a 500 hides the cause and logs it once.\nfunc Write(w http.ResponseWriter, log *slog.Logger, err error) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// TransferHandler handles POST /transfers {\"from\",\"to\",\"amount\"}.\nfunc TransferHandler(l Ledger, log *slog.Logger) http.HandlerFunc {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "httperr_test.go",
        "code": "package httperr\n\nimport (\n\t\"bytes\"\n\t\"context\"\n\t\"encoding/json\"\n\t\"errors\"\n\t\"fmt\"\n\t\"log/slog\"\n\t\"net/http/httptest\"\n\t\"strings\"\n\t\"testing\"\n)\n\n// fakeLedger returns a prepared error and records the call.\ntype fakeLedger struct {\n\terr   error\n\tcalls int\n}\n\nfunc (f *fakeLedger) Transfer(ctx context.Context, from, to string, amount int64) error {\n\tf.calls++\n\treturn f.err\n}\n\nfunc newLog() (*slog.Logger, *bytes.Buffer) {\n\tvar buf bytes.Buffer\n\treturn slog.New(slog.NewJSONHandler(&buf, nil)), &buf\n}\n\nfunc post(t *testing.T, l Ledger, log *slog.Logger, body string) (int, map[string]string) {\n\tt.Helper()\n\trec := httptest.NewRecorder()\n\tTransferHandler(l, log).ServeHTTP(rec, httptest.NewRequest(\"POST\", \"/transfers\", strings.NewReader(body)))\n\t// Result().Header is what was sent: headers set after WriteHeader are not in it.\n\tif ct := rec.Result().Header.Get(\"Content-Type\"); ct != \"application/json\" {\n\t\tt.Fatalf(\"Content-Type = %q\", ct)\n\t}\n\tvar out map[string]string\n\tif err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {\n\t\tt.Fatalf(\"body is not JSON: %q\", rec.Body.String())\n\t}\n\treturn rec.Code, out\n}\n\nfunc TestStatusMapsWrappedErrors(t *testing.T) {\n\tfor _, tt := range []struct {\n\t\terr  error\n\t\twant int\n\t}{\n\t\t{fmt.Errorf(\"transfer: %w\", &ValidationError{\"amount\", \"must be positive\"}), 400},\n\t\t{fmt.Errorf(\"transfer A→B: %w\", ErrNotFound), 404},\n\t\t{fmt.Errorf(\"transfer A→B: %w\", ErrInsufficientFunds), 409},\n\t\t{errors.Join(errors.New(\"audit\"), fmt.Errorf(\"debit: %w\", ErrInsufficientFunds)), 409},\n\t\t{errors.New(\"pq: connection refused\"), 500},\n\t} {\n\t\tif got := Status(tt.err); got != tt.want {\n\t\t\tt.Errorf(\"Status(%v) = %d, want %d\", tt.err, got, tt.want)\n\t\t}\n\t}\n}\n\nfunc TestTransferOK(t *testing.T) {\n\tlog, buf := newLog()\n\tcode, body := post(t, &fakeLedger{}, log, `{\"from\":\"a\",\"to\":\"b\",\"amount\":500}`)\n\tif code != 200 || body[\"status\"] != \"ok\" || buf.Len() != 0 {\n\t\tt.Fatalf(\"got %d %v, log %q\", code, body, buf)\n\t}\n}\n\nfunc TestClientErrorsAreExplainedAndNotLogged(t *testing.T) {\n\tfor name, tt := range map[string]struct {\n\t\tledgerErr error\n\t\tbody      string\n\t\tcode      int\n\t\tfield     string\n\t}{\n\t\t\"bad JSON\":            {nil, `{`, 400, \"body\"},\n\t\t\"data after the JSON\": {nil, `{\"from\":\"a\",\"to\":\"b\",\"amount\":5} garbage`, 400, \"body\"},\n\t\t\"zero amount\":         {nil, `{\"from\":\"a\",\"to\":\"b\",\"amount\":0}`, 400, \"amount\"},\n\t\t\"unknown account\":     {fmt.Errorf(\"transfer: %w\", ErrNotFound), `{\"from\":\"a\",\"to\":\"x\",\"amount\":5}`, 404, \"\"},\n\t\t\"insufficient funds\":  {fmt.Errorf(\"transfer: %w\", ErrInsufficientFunds), `{\"from\":\"a\",\"to\":\"b\",\"amount\":5}`, 409, \"\"},\n\t} {\n\t\tlog, buf := newLog()\n\t\tcode, body := post(t, &fakeLedger{err: tt.ledgerErr}, log, tt.body)\n\t\tif code != tt.code || body[\"error\"] == \"\" || body[\"field\"] != tt.field {\n\t\t\tt.Errorf(\"%s: got %d %v, want %d with field %q\", name, code, body, tt.code, tt.field)\n\t\t}\n\t\tif buf.Len() != 0 {\n\t\t\tt.Errorf(\"%s: a client error was logged: %s\", name, buf)\n\t\t}\n\t}\n}\n\nfunc TestInvalidAmountDoesNotReachTheLedger(t *testing.T) {\n\tlog, _ := newLog()\n\tl := &fakeLedger{}\n\tpost(t, l, log, `{\"from\":\"a\",\"to\":\"b\",\"amount\":-5}`)\n\tif l.calls != 0 {\n\t\tt.Fatal(\"the ledger was called with an invalid amount\")\n\t}\n}\n\nfunc TestInternalErrorIsHiddenAndLoggedOnce(t *testing.T) {\n\tlog, buf := newLog()\n\tcode, body := post(t, &fakeLedger{err: errors.New(\"pq: connection refused to 10.0.3.7\")}, log, `{\"from\":\"a\",\"to\":\"b\",\"amount\":5}`)\n\tif code != 500 {\n\t\tt.Fatalf(\"code = %d, want 500\", code)\n\t}\n\tif strings.Contains(body[\"error\"], \"pq\") || strings.Contains(body[\"error\"], \"10.0.3.7\") {\n\t\tt.Fatalf(\"the 500 body leaks the cause: %v\", body)\n\t}\n\tif n := strings.Count(buf.String(), \"\\n\"); n != 1 || !strings.Contains(buf.String(), \"10.0.3.7\") {\n\t\tt.Fatalf(\"want exactly one log record with the cause, got %d:\\n%s\", n, buf)\n\t}\n}\n\nfunc TestTransferUsesTheRequestContext(t *testing.T) {\n\tlog, _ := newLog()\n\tvar seen context.Context\n\tl := ledgerFunc(func(ctx context.Context) error { seen = ctx; return nil })\n\tctx, cancel := context.WithCancel(context.Background())\n\tcancel()\n\trec := httptest.NewRecorder()\n\treq := httptest.NewRequest(\"POST\", \"/transfers\", strings.NewReader(`{\"from\":\"a\",\"to\":\"b\",\"amount\":5}`)).WithContext(ctx)\n\tTransferHandler(l, log).ServeHTTP(rec, req)\n\tif seen == nil || seen.Err() == nil {\n\t\tt.Fatal(\"the ledger did not get the request's context\")\n\t}\n}\n\ntype ledgerFunc func(ctx context.Context) error\n\nfunc (f ledgerFunc) Transfer(ctx context.Context, from, to string, amount int64) error { return f(ctx) }"
      },
      "solution": {
        "name": "httperr.go",
        "code": "// Package httperr is the reference solution for practice task W7-2: domain\n// errors become HTTP responses in one place, without leaking internals.\npackage httperr\n\nimport (\n\t\"context\"\n\t\"encoding/json\"\n\t\"errors\"\n\t\"io\"\n\t\"log/slog\"\n\t\"net/http\"\n)\n\n// Domain errors. In the project they live in the ledger package, which does\n// not import net/http; the mapping below is the only place that knows both.\nvar (\n\tErrNotFound          = errors.New(\"account not found\")\n\tErrInsufficientFunds = errors.New(\"insufficient funds\")\n)\n\ntype ValidationError struct{ Field, Reason string }\n\nfunc (e *ValidationError) Error() string { return \"invalid \" + e.Field + \": \" + e.Reason }\n\n// Ledger is the domain operation the handler calls.\ntype Ledger interface {\n\tTransfer(ctx context.Context, from, to string, amount int64) error\n}\n\n// Status maps an error to an HTTP status code. Insufficient funds is 409\n// Conflict: the request is valid but conflicts with the current balance.\nfunc Status(err error) int {\n\tvar ve *ValidationError\n\tswitch {\n\tcase errors.As(err, &ve):\n\t\treturn http.StatusBadRequest\n\tcase errors.Is(err, ErrNotFound):\n\t\treturn http.StatusNotFound\n\tcase errors.Is(err, ErrInsufficientFunds):\n\t\treturn http.StatusConflict\n\tdefault:\n\t\treturn http.StatusInternalServerError\n\t}\n}\n\n// Write sends err as JSON. Client errors say what was wrong; a 500 says\n// nothing about the cause, and only a 500 is logged, once, with the details.\nfunc Write(w http.ResponseWriter, log *slog.Logger, err error) {\n\tstatus := Status(err)\n\tbody := map[string]string{\"error\": http.StatusText(status)}\n\tvar ve *ValidationError\n\tswitch {\n\tcase errors.As(err, &ve):\n\t\tbody = map[string]string{\"error\": ve.Reason, \"field\": ve.Field}\n\tcase status == http.StatusNotFound:\n\t\tbody[\"error\"] = ErrNotFound.Error()\n\tcase status == http.StatusConflict:\n\t\tbody[\"error\"] = ErrInsufficientFunds.Error()\n\tdefault:\n\t\tlog.Error(\"request failed\", \"err\", err)\n\t}\n\tw.Header().Set(\"Content-Type\", \"application/json\")\n\tw.WriteHeader(status)\n\tjson.NewEncoder(w).Encode(body)\n}\n\n// TransferHandler handles POST /transfers {\"from\",\"to\",\"amount\"}.\nfunc TransferHandler(l Ledger, log *slog.Logger) http.HandlerFunc {\n\treturn func(w http.ResponseWriter, r *http.Request) {\n\t\tvar in struct {\n\t\t\tFrom   string `json:\"from\"`\n\t\t\tTo     string `json:\"to\"`\n\t\t\tAmount int64  `json:\"amount\"`\n\t\t}\n\t\tdec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))\n\t\t// One JSON object and nothing after it: \"{...} garbage\" or a second object is a bad request.\n\t\tif err := dec.Decode(&in); err != nil || dec.Decode(&struct{}{}) != io.EOF {\n\t\t\tWrite(w, log, &ValidationError{Field: \"body\", Reason: \"must be JSON like {\\\"from\\\", \\\"to\\\", \\\"amount\\\"}\"})\n\t\t\treturn\n\t\t}\n\t\tif in.Amount <= 0 {\n\t\t\tWrite(w, log, &ValidationError{Field: \"amount\", Reason: \"must be positive\"})\n\t\t\treturn\n\t\t}\n\t\tif err := l.Transfer(r.Context(), in.From, in.To, in.Amount); err != nil {\n\t\t\tWrite(w, log, err)\n\t\t\treturn\n\t\t}\n\t\tw.Header().Set(\"Content-Type\", \"application/json\")\n\t\tjson.NewEncoder(w).Encode(map[string]string{\"status\": \"ok\"})\n\t}\n}"
      }
    }
  },
  {
    "id": "p-timeout",
    "code": "W7-3",
    "week": 7,
    "title": "Обёртка с таймаутом",
    "titleEN": "A call with a timeout",
    "goalRU": "Дождаться результата функции не дольше заданного времени и не оставить горутину висеть после того, как функция вернулась, — даже если она не слушает ctx: пока функция работает, её горутина живёт, обёртка лишь перестаёт ждать.",
    "contractRU": [
      "Call возвращает результат и ошибку f, если f успела за d.",
      "По истечении d — нулевое значение и context.DeadlineExceeded (errors.Is); если раньше отменён родительский ctx — его ctx.Err().",
      "f получает ctx с этим дедлайном; Call отменяет его при возврате — и после успеха тоже.",
      "Call не ждёт f, которая не слушает ctx: возвращается в срок.",
      "Опоздавшая f отдаёт результат и завершается: после возврата Call её горутина не висит."
    ],
    "contractEN": [
      "Call returns f's result and error if f finishes within d.",
      "After d it returns the zero value and context.DeadlineExceeded (errors.Is); if the parent ctx is done first, its ctx.Err().",
      "f gets a ctx with that deadline; Call cancels it on return, after success too.",
      "Call does not wait for an f that ignores ctx: it returns on time.",
      "A late f still hands over its result and exits: its goroutine does not hang after Call has returned."
    ],
    "planTasks": [
      "w7-sat-4"
    ],
    "links": [
      "c22",
      "c12",
      "q9"
    ],
    "katas": [
      "k2-5"
    ],
    "hints": [
      "context.WithTimeout(ctx, d) и defer cancel(): дедлайн для f и отмена на любом пути выхода — две строки.",
      "Запусти f в горутине и жди в select: результат или <-ctx.Done().",
      "Канал результата — с буфером 1: опоздавшая f отправит и выйдет, даже если её уже никто не ждёт.",
      "Результат и ошибку отправь одной структурой: так их не перепутать."
    ],
    "talkEN": "Call runs f in a goroutine and waits in a select for its result or for the derived context to be done. The context carries the deadline, so a cooperative f can stop, and Call cancels it on return, after success too. Stopping the wait does not stop the work: if f ignores its context it keeps running, so the result channel has a buffer of one — the late send never blocks and the goroutine exits. On timeout I return context.DeadlineExceeded, not my own error, so callers can use errors.Is.",
    "invariantsRU": [
      "`context.WithTimeout` и `defer cancel()`: f получает дедлайн, отмена — на любом пути выхода.",
      "Канал результата — `make(chan result, 1)`: опоздавшая f отправит и выйдет.",
      "Ждать в `select` результат и `<-ctx.Done()`; по таймауту вернуть `ctx.Err()`."
    ],
    "pitfalls": [
      "Небуферизованный канал результата → после таймаута горутина f навсегда висит на отправке.",
      "Свой errTimeout вместо ctx.Err() → вызывающий не отличит дедлайн от отмены через errors.Is.",
      "time.After(d) вместо ctx с дедлайном → f не узнаёт о таймауте; а без <-ctx.Done() родителя в том же select и отмена родителя не прерывает ожидание.",
      "Нет cancel после успеха → таймер и всё, что f запустила с этим ctx, живут до дедлайна.",
      "Ждать, что обёртка прервёт работу → она лишь перестаёт ждать; остановится только f, которая слушает ctx."
    ],
    "followUps": [
      "Верни причину отмены: `context.WithTimeoutCause` и `context.Cause(ctx)`.",
      "Сделай Call без дженериков для `func(context.Context) error` — что упростится?"
    ],
    "fixture": "docs/verification/fixtures/practice/timeout",
    "files": {
      "starter": {
        "name": "timeout.go",
        "code": "// Package timeout: practice task W7-3. Replace the TODO with your solution.\npackage timeout\n\nimport (\n\t\"context\"\n\t\"time\"\n)\n\n// Call runs f and waits at most d for its result. f receives a context with\n// that deadline, cancelled when Call returns, so a cooperative f can stop\n// early. After the deadline Call returns the zero value and\n// context.DeadlineExceeded; if the parent ctx is done first, its error.\n// Call does not wait for an f that ignores its context.\nfunc Call[T any](ctx context.Context, d time.Duration, f func(context.Context) (T, error)) (T, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "timeout_test.go",
        "code": "package timeout\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"runtime\"\n\t\"testing\"\n\t\"time\"\n)\n\nfunc waitUntil(t *testing.T, what string, cond func() bool) {\n\tt.Helper()\n\tdeadline := time.Now().Add(2 * time.Second)\n\tfor !cond() {\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatalf(\"timed out waiting for: %s\", what)\n\t\t}\n\t\ttime.Sleep(time.Millisecond)\n\t}\n}\n\n// callWithin runs Call and fails the test if it does not return within 2 s:\n// a Call that waits for f instead of the deadline would otherwise hang.\nfunc callWithin(t *testing.T, ctx context.Context, d time.Duration, f func(context.Context) (int, error)) (int, error) {\n\tt.Helper()\n\ttype result struct {\n\t\tv   int\n\t\terr error\n\t}\n\tdone := make(chan result, 1)\n\tgo func() {\n\t\tv, err := Call(ctx, d, f)\n\t\tdone <- result{v, err}\n\t}()\n\tselect {\n\tcase r := <-done:\n\t\treturn r.v, r.err\n\tcase <-time.After(2 * time.Second):\n\t\tt.Fatal(\"Call is still waiting after 2 s: it must return at the deadline or when ctx is done, not wait for f\")\n\t\treturn 0, nil\n\t}\n}\n\nfunc TestResult(t *testing.T) {\n\tv, err := Call(context.Background(), time.Second, func(context.Context) (int, error) { return 7, nil })\n\tif v != 7 || err != nil {\n\t\tt.Fatalf(\"got %d, %v; want 7, nil\", v, err)\n\t}\n}\n\nfunc TestError(t *testing.T) {\n\tboom := errors.New(\"boom\")\n\t_, err := Call(context.Background(), time.Second, func(context.Context) (int, error) { return 0, boom })\n\tif !errors.Is(err, boom) {\n\t\tt.Fatalf(\"got %v, want %v\", err, boom)\n\t}\n}\n\n// f ignores its context: Call must stop waiting at the deadline anyway.\nfunc TestTimeout(t *testing.T) {\n\trelease := make(chan struct{})\n\tdefer close(release)\n\tv, err := callWithin(t, context.Background(), 20*time.Millisecond, func(context.Context) (int, error) {\n\t\t<-release\n\t\treturn 7, nil\n\t})\n\tif !errors.Is(err, context.DeadlineExceeded) || v != 0 {\n\t\tt.Fatalf(\"got %d, %v; want 0, context.DeadlineExceeded\", v, err)\n\t}\n}\n\n// A late f still finishes after Call has returned. Its goroutine must be able\n// to deliver the result and exit; with an unbuffered result channel it would\n// block forever.\nfunc TestNoLeakWhenFIsLate(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\trelease := make(chan struct{})\n\tfinished := make(chan struct{})\n\t_, err := Call(context.Background(), 10*time.Millisecond, func(context.Context) (int, error) {\n\t\tdefer close(finished)\n\t\t<-release\n\t\treturn 7, nil\n\t})\n\tif !errors.Is(err, context.DeadlineExceeded) {\n\t\tt.Fatalf(\"got %v, want context.DeadlineExceeded\", err)\n\t}\n\tclose(release)\n\t<-finished\n\twaitUntil(t, \"the goroutine running f to exit\", func() bool { return runtime.NumGoroutine() <= before })\n}\n\nfunc TestContextHasDeadline(t *testing.T) {\n\t_, err := Call(context.Background(), time.Minute, func(ctx context.Context) (int, error) {\n\t\tdeadline, ok := ctx.Deadline()\n\t\tif !ok || time.Until(deadline) > time.Minute {\n\t\t\tt.Errorf(\"f got deadline %v, %v; want one within a minute\", deadline, ok)\n\t\t}\n\t\treturn 0, nil\n\t})\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n}\n\n// Call must cancel f's context when it returns, after success too:\n// otherwise the timer and anything started with that context live on.\nfunc TestContextCancelledOnReturn(t *testing.T) {\n\tvar got context.Context\n\tif _, err := Call(context.Background(), time.Minute, func(ctx context.Context) (int, error) {\n\t\tgot = ctx\n\t\treturn 1, nil\n\t}); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tif got.Err() == nil {\n\t\tt.Fatal(\"f's context is still live after Call returned\")\n\t}\n}\n\nfunc TestCooperativeFStops(t *testing.T) {\n\tstopped := make(chan error, 1)\n\t_, err := Call(context.Background(), 10*time.Millisecond, func(ctx context.Context) (int, error) {\n\t\t<-ctx.Done()\n\t\tstopped <- ctx.Err()\n\t\treturn 0, ctx.Err()\n\t})\n\tif !errors.Is(err, context.DeadlineExceeded) {\n\t\tt.Fatalf(\"got %v, want context.DeadlineExceeded\", err)\n\t}\n\tselect {\n\tcase cause := <-stopped:\n\t\tif !errors.Is(cause, context.DeadlineExceeded) {\n\t\t\tt.Fatalf(\"f saw %v, want context.DeadlineExceeded\", cause)\n\t\t}\n\tcase <-time.After(2 * time.Second):\n\t\tt.Fatal(\"f was not told to stop\")\n\t}\n}\n\nfunc TestParentCancelled(t *testing.T) {\n\tctx, cancel := context.WithCancel(context.Background())\n\trelease := make(chan struct{})\n\tdefer close(release)\n\tgo func() {\n\t\ttime.Sleep(10 * time.Millisecond)\n\t\tcancel()\n\t}()\n\t_, err := callWithin(t, ctx, time.Hour, func(context.Context) (int, error) {\n\t\t<-release\n\t\treturn 7, nil\n\t})\n\tif !errors.Is(err, context.Canceled) {\n\t\tt.Fatalf(\"got %v, want context.Canceled\", err)\n\t}\n}"
      },
      "solution": {
        "name": "timeout.go",
        "code": "// Package timeout is the reference solution for practice task W7-3:\n// wait for a function's result at most a given time, without leaking it.\npackage timeout\n\nimport (\n\t\"context\"\n\t\"time\"\n)\n\n// Call runs f and waits at most d for its result. f receives a context with\n// that deadline, cancelled when Call returns, so a cooperative f can stop\n// early. After the deadline Call returns the zero value and\n// context.DeadlineExceeded; if the parent ctx is done first, its error.\n// Call does not wait for an f that ignores its context.\nfunc Call[T any](ctx context.Context, d time.Duration, f func(context.Context) (T, error)) (T, error) {\n\tctx, cancel := context.WithTimeout(ctx, d)\n\tdefer cancel()\n\ttype result struct {\n\t\tv   T\n\t\terr error\n\t}\n\t// Buffer 1: a late f can still send its result and exit after Call has returned.\n\tres := make(chan result, 1)\n\tgo func() {\n\t\tv, err := f(ctx)\n\t\tres <- result{v, err}\n\t}()\n\tselect {\n\tcase r := <-res:\n\t\treturn r.v, r.err\n\tcase <-ctx.Done():\n\t\tvar zero T\n\t\treturn zero, ctx.Err()\n\t}\n}"
      }
    }
  },
  {
    "id": "p-midrows",
    "code": "W7-4",
    "week": 7,
    "title": "Ошибка посреди обхода: rows.Err после цикла",
    "titleEN": "An error in the middle of the rows: rows.Err after the loop",
    "goalRU": "Обойти строки так, чтобы обрыв соединения на середине стал ошибкой, а не коротким списком, который выглядит полным, — и вернуть соединение в пул.",
    "contractRU": [
      "ListTransfers(ctx, db, accountID) читает SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.",
      "После цикла — rows.Err(): цикл rows.Next() заканчивается и на последней строке, и на ошибке.",
      "Обрыв на середине — nil и ошибка с причиной: частичный список не должен выглядеть полным.",
      "После любого выхода соединение возвращается в пул."
    ],
    "contractEN": [
      "ListTransfers(ctx, db, accountID) reads SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.",
      "After the loop, rows.Err(): the rows.Next() loop ends both after the last row and on an error.",
      "A break in the middle gives nil and an error with the cause: a partial list must not look complete.",
      "After any return the connection goes back to the pool."
    ],
    "planTasks": [
      "w7-wed-4"
    ],
    "links": [
      "c47",
      "q18"
    ],
    "refs": [
      {
        "t": "database/sql: Rows.Err",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#Rows.Err"
      },
      {
        "t": "database/sql: Rows.Next",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#Rows.Next"
      },
      {
        "t": "Go: Querying for data — multiple rows",
        "u": "https://go.dev/doc/database/querying#multiple_rows"
      }
    ],
    "hints": [
      "rows.Next() возвращает false и в конце строк, и при ошибке — различить их можно только через rows.Err() после цикла.",
      "При ошибке верни nil, а не накопленные строки: вызывающий не должен показать половину истории как всю.",
      "defer rows.Close() сразу после проверки ошибки QueryContext — соединение вернётся в пул на любом пути.",
      "Оборачивай ошибку с %w и accountID: так её найдут и errors.Is, и человек в логе."
    ],
    "talkEN": "The loop over rows ends when Next returns false, and that happens both after the last row and when the connection breaks. Without checking rows dot Err after the loop, two rows out of five look like a complete answer, and the client sees a shorter history without any error. So after the loop I check Err, and if it is not nil I return nil and the error, never the partial list. I defer rows dot Close right after the query succeeded, so the connection goes back to the pool on every path, including an early return from a failed Scan.",
    "invariantsRU": [
      "rows.Err() проверяется после каждого цикла rows.Next().",
      "При ошибке — nil и ошибка: частичный список не возвращается.",
      "rows.Close() вызывается на любом пути выхода через defer."
    ],
    "pitfalls": [
      "Нет rows.Err() после цикла → обрыв на 3-й строке даёт две строки и nil: «короткий, но полный» ответ.",
      "return out, err → вызывающий видит строки рядом с ошибкой и может их показать.",
      "Проверка rows.Err() внутри цикла вместо после него → ошибку Next никто не увидит."
    ],
    "followUps": [
      "Вариация: соединение рвётся на первой строке — что без rows.Err() вернула бы функция и как это выглядело бы для клиента?",
      "Почему database/sql закрывает rows сам, когда Next вернул false, и зачем тогда всё равно писать defer rows.Close()?",
      "Как сделать то же в pgx: pgx.CollectRows и rows.Err — что из этого проверяет ошибку за тебя?"
    ],
    "katas": [
      "d2-1"
    ],
    "fixture": "docs/verification/fixtures/practice-data/midrows",
    "files": {
      "starter": {
        "name": "midrows.go",
        "code": "// Package midrows: a practice task. Replace the TODO with your solution.\npackage midrows\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n)\n\ntype Transfer struct {\n\tID     string `json:\"id\"`\n\tAmount int64  `json:\"amount\"`\n}\n\n// ListTransfers reads SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.\n// A connection broken in the middle of the rows — nil and the error: a partial list must not\n// look complete. After any return the connection goes back to the pool.\nfunc ListTransfers(ctx context.Context, db *sql.DB, accountID string) ([]Transfer, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "midrows_test.go",
        "code": "package midrows\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"sync\"\n\t\"testing\"\n)\n\nvar errBoom = errors.New(\"connection reset\")\n\n// transfers answers with n rows; failAt > 0 breaks the connection on that row.\nfunc transfers(n, failAt int) func(string, string, []any) fakeAnswer {\n\treturn func(string, string, []any) fakeAnswer {\n\t\ta := fakeAnswer{cols: []string{\"id\", \"amount\"}, failAt: failAt}\n\t\tif failAt > 0 {\n\t\t\ta.err = errBoom\n\t\t}\n\t\tfor i := 1; i <= n; i++ {\n\t\t\ta.rows = append(a.rows, []driver.Value{fmt.Sprintf(\"t%d\", i), int64(100 * i)})\n\t\t}\n\t\treturn a\n\t}\n}\n\nfunc TestAllRows(t *testing.T) {\n\tdb, _ := newFakeDB(t, transfers(5, 0))\n\tgot, err := ListTransfers(context.Background(), db, \"A\")\n\tif err != nil || len(got) != 5 || got[4] != (Transfer{\"t5\", 500}) {\n\t\tt.Fatalf(\"five rows: %+v, %v\", got, err)\n\t}\n}\n\nfunc TestErrorInTheMiddle(t *testing.T) {\n\t// Rows 1 and 2 arrive, then the connection breaks on row 3.\n\tdb, _ := newFakeDB(t, transfers(5, 3))\n\tgot, err := ListTransfers(context.Background(), db, \"A\")\n\tif !errors.Is(err, errBoom) {\n\t\tt.Fatalf(\"broken on row 3: %d rows and error %v — two rows look like a complete answer; check rows.Err after the loop\", len(got), err)\n\t}\n\tif got != nil {\n\t\tt.Errorf(\"broken on row 3: returned %d rows with the error, want nil — a partial list must not look complete\", len(got))\n\t}\n}\n\nfunc TestConnectionReturned(t *testing.T) {\n\tdb, _ := newFakeDB(t, transfers(5, 3))\n\tdb.SetMaxOpenConns(1)\n\tListTransfers(context.Background(), db, \"A\")\n\tif n := db.Stats().InUse; n != 0 {\n\t\tt.Errorf(\"after the call %d connection(s) still in use: close rows with defer\", n)\n\t}\n}\n\n// A Scan error returns from the middle of the loop: only a deferred rows.Close gives the connection back then\n// (Next closes rows by itself at the end and on a broken connection, so the test above does not see it).\nfunc TestConnectionReturnedAfterScanError(t *testing.T) {\n\tdb, _ := newFakeDB(t, func(string, string, []any) fakeAnswer {\n\t\treturn fakeAnswer{cols: []string{\"id\", \"amount\"}, rows: [][]driver.Value{{\"t1\", int64(100)}, {\"t2\", \"not a number\"}, {\"t3\", int64(300)}}}\n\t})\n\tdb.SetMaxOpenConns(1)\n\tif _, err := ListTransfers(context.Background(), db, \"A\"); err == nil {\n\t\tt.Fatal(\"a row with a bad amount: want a Scan error, got nil\")\n\t}\n\tif n := db.Stats().InUse; n != 0 {\n\t\tt.Errorf(\"after a Scan error %d connection(s) still in use: close rows with defer right after the query\", n)\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "midrows.go",
        "code": "// Package midrows is the reference solution for a practice task: the loop over rows ends with\n// rows.Err, so a connection broken in the middle is an error, not a shorter list.\npackage midrows\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n)\n\ntype Transfer struct {\n\tID     string `json:\"id\"`\n\tAmount int64  `json:\"amount\"`\n}\n\n// ListTransfers returns the transfers of an account; none — an empty, non-nil slice;\n// an error — nil and the error, so a partial list never looks complete.\nfunc ListTransfers(ctx context.Context, db *sql.DB, accountID string) ([]Transfer, error) {\n\trows, err := db.QueryContext(ctx, `SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id`, accountID)\n\tif err != nil {\n\t\treturn nil, fmt.Errorf(\"list transfers of %s: %w\", accountID, err)\n\t}\n\tdefer rows.Close()\n\tout := []Transfer{}\n\tfor rows.Next() {\n\t\tvar t Transfer\n\t\tif err := rows.Scan(&t.ID, &t.Amount); err != nil {\n\t\t\treturn nil, fmt.Errorf(\"list transfers of %s: %w\", accountID, err)\n\t\t}\n\t\tout = append(out, t)\n\t}\n\tif err := rows.Err(); err != nil {\n\t\treturn nil, fmt.Errorf(\"list transfers of %s: %w\", accountID, err)\n\t}\n\treturn out, nil\n}"
      }
    }
  },
  {
    "id": "p-earlyreturn",
    "code": "W7-5",
    "week": 7,
    "title": "Ранний return из цикла по rows",
    "titleEN": "An early return from a loop over rows",
    "goalRU": "Выйти из цикла по строкам на первой подходящей и при этом вернуть соединение в пул: незакрытые rows при пуле из одного соединения останавливают следующий запрос навсегда.",
    "contractRU": [
      "FirstLarge(ctx, db, min) читает SELECT id, amount FROM transfers ORDER BY id и возвращает первый перевод не меньше min и true.",
      "Чтение прекращается сразу, как перевод найден; ничего не нашли — нулевой Transfer, false и nil.",
      "После любого выхода — раннего, обычного или с ошибкой — соединение свободно.",
      "Обрыв соединения — ошибка с причиной, а не «ничего не нашли»."
    ],
    "contractEN": [
      "FirstLarge(ctx, db, min) reads SELECT id, amount FROM transfers ORDER BY id and returns the first transfer of at least min, and true.",
      "Reading stops as soon as it is found; nothing found gives the zero Transfer, false and nil.",
      "After any return — early, normal or with an error — the connection is free.",
      "A broken connection is an error with its cause, not «nothing found»."
    ],
    "planTasks": [
      "w7-wed-5"
    ],
    "links": [
      "c47",
      "q19"
    ],
    "refs": [
      {
        "t": "database/sql: Rows.Close",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#Rows.Close"
      },
      {
        "t": "database/sql: DB.SetMaxOpenConns",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#DB.SetMaxOpenConns"
      }
    ],
    "hints": [
      "defer rows.Close() сразу после успешного QueryContext — и только так: return из середины цикла иначе оставляет rows открытыми.",
      "Пока rows не закрыты, соединение занято; при SetMaxOpenConns(1) следующий запрос ждёт его вечно.",
      "После цикла — rows.Err(): «дочитали до конца» и «соединение оборвалось» выглядят одинаково.",
      "db.Stats().InUse показывает, сколько соединений занято прямо сейчас — так тест и видит утечку."
    ],
    "talkEN": "FirstLarge stops reading at the first matching transfer and returns from the middle of the loop. That early return is exactly where rows leak: an open rows object keeps its connection busy, and with a pool of one connection the next query waits forever. So I defer rows dot Close right after the query succeeded; then every return path closes it. Closing only after the loop would not help, because the early return skips that line. After the loop I still check rows dot Err, so a broken connection is reported as an error and not as nothing found. QueryRow has nothing to close: its Scan closes the rows itself.",
    "invariantsRU": [
      "defer rows.Close() стоит сразу после проверки ошибки запроса.",
      "После любого выхода db.Stats().InUse == 0.",
      "Ошибка обрыва различима с «ничего не нашли» через rows.Err()."
    ],
    "pitfalls": [
      "Нет defer rows.Close() → после раннего return соединение занято; при пуле из одного следующий вызов ждёт вечно.",
      "rows.Close() только после цикла → ранний return его пропускает.",
      "Нет rows.Err() → обрыв на середине выглядит как «ничего не нашли»."
    ],
    "followUps": [
      "Вариация: QueryRow — почему там закрывать нечего? (Scan закрывает строки сам.)",
      "Что лучше для «первого подходящего»: фильтр в цикле или WHERE amount >= $1 ORDER BY id LIMIT 1 — и почему?",
      "Как найти утечку rows в работающем сервисе: какие метрики пула смотреть?"
    ],
    "katas": [
      "d2-2"
    ],
    "fixture": "docs/verification/fixtures/practice-data/earlyreturn",
    "files": {
      "starter": {
        "name": "earlyreturn.go",
        "code": "// Package earlyreturn: a practice task. Replace the TODO with your solution.\npackage earlyreturn\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n)\n\ntype Transfer struct {\n\tID     string\n\tAmount int64\n}\n\n// FirstLarge reads SELECT id, amount FROM transfers ORDER BY id and returns the first transfer of\n// at least min, with true; none — the zero Transfer and false. It stops reading as soon as it\n// finds one, and after any return the connection is free again.\nfunc FirstLarge(ctx context.Context, db *sql.DB, min int64) (Transfer, bool, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "earlyreturn_test.go",
        "code": "package earlyreturn\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"sync\"\n\t\"testing\"\n)\n\nvar errBoom = errors.New(\"connection reset\")\n\nfunc amounts(values ...int64) func(string, string, []any) fakeAnswer {\n\treturn func(string, string, []any) fakeAnswer {\n\t\ta := fakeAnswer{cols: []string{\"id\", \"amount\"}}\n\t\tfor i, v := range values {\n\t\t\ta.rows = append(a.rows, []driver.Value{fmt.Sprintf(\"t%d\", i+1), v})\n\t\t}\n\t\treturn a\n\t}\n}\n\nfunc TestEarlyReturnFreesTheConnection(t *testing.T) {\n\tdb, _ := newFakeDB(t, amounts(10, 500, 20, 900, 30))\n\tdb.SetMaxOpenConns(1)\n\tfor i := range 3 {\n\t\tgot, ok, err := FirstLarge(context.Background(), db, 400)\n\t\tif err != nil || !ok || got != (Transfer{\"t2\", 500}) {\n\t\t\tt.Fatalf(\"call %d: %+v, %v, %v\", i+1, got, ok, err)\n\t\t}\n\t\t// With one connection in the pool, a leaked rows would block the next call forever.\n\t\tif n := db.Stats().InUse; n != 0 {\n\t\t\tt.Fatalf(\"after call %d: %d connection(s) still in use — rows not closed on the early return\", i+1, n)\n\t\t}\n\t}\n}\n\nfunc TestNothingFound(t *testing.T) {\n\tdb, _ := newFakeDB(t, amounts(10, 20))\n\tdb.SetMaxOpenConns(1)\n\tgot, ok, err := FirstLarge(context.Background(), db, 400)\n\tif ok || err != nil || got != (Transfer{}) || db.Stats().InUse != 0 {\n\t\tt.Fatalf(\"nothing found: %+v, %v, %v, in use %d\", got, ok, err, db.Stats().InUse)\n\t}\n}\n\nfunc TestBrokenConnection(t *testing.T) {\n\tdb, _ := newFakeDB(t, func(string, string, []any) fakeAnswer {\n\t\treturn fakeAnswer{cols: []string{\"id\", \"amount\"}, rows: [][]driver.Value{{\"t1\", int64(10)}, {\"t2\", int64(20)}}, failAt: 2, err: errBoom}\n\t})\n\tdb.SetMaxOpenConns(1)\n\tif _, ok, err := FirstLarge(context.Background(), db, 400); ok || !errors.Is(err, errBoom) || db.Stats().InUse != 0 {\n\t\tt.Fatalf(\"broken on row 2: %v, %v, in use %d — check rows.Err after the loop\", ok, err, db.Stats().InUse)\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "earlyreturn.go",
        "code": "// Package earlyreturn is the reference solution for a practice task: a loop over rows that returns\n// early still gives the connection back to the pool.\npackage earlyreturn\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n)\n\ntype Transfer struct {\n\tID     string\n\tAmount int64\n}\n\n// FirstLarge returns the first transfer of at least min; it stops reading as soon as it finds one.\nfunc FirstLarge(ctx context.Context, db *sql.DB, min int64) (Transfer, bool, error) {\n\trows, err := db.QueryContext(ctx, `SELECT id, amount FROM transfers ORDER BY id`)\n\tif err != nil {\n\t\treturn Transfer{}, false, fmt.Errorf(\"first large transfer: %w\", err)\n\t}\n\tdefer rows.Close()\n\tfor rows.Next() {\n\t\tvar t Transfer\n\t\tif err := rows.Scan(&t.ID, &t.Amount); err != nil {\n\t\t\treturn Transfer{}, false, fmt.Errorf(\"first large transfer: %w\", err)\n\t\t}\n\t\tif t.Amount >= min {\n\t\t\treturn t, true, nil\n\t\t}\n\t}\n\tif err := rows.Err(); err != nil {\n\t\treturn Transfer{}, false, fmt.Errorf(\"first large transfer: %w\", err)\n\t}\n\treturn Transfer{}, false, nil\n}"
      }
    }
  },
  {
    "id": "p-rowsiter",
    "code": "W7-6",
    "week": 7,
    "goMin": "1.23",
    "title": "Строки потоком: итератор iter.Seq2",
    "titleEN": "Rows as a stream: an iter.Seq2 iterator",
    "goalRU": "Отдать строки потоком через range по функции, не загружая всё в память, так, чтобы ранний break потребителя закрыл rows, а ошибка пришла последней парой.",
    "contractRU": [
      "All(ctx, db) возвращает iter.Seq2[Transfer, error] по SELECT id, amount FROM transfers ORDER BY id: for t, err := range All(ctx, db).",
      "Строки идут по одной, без загрузки всех в память.",
      "break у потребителя закрывает rows: соединение свободно.",
      "Ошибка запроса, Scan или обрыв — последней парой (Transfer{}, err), после неё пар нет.",
      "range по функции — Go 1.23+."
    ],
    "contractEN": [
      "All(ctx, db) returns an iter.Seq2[Transfer, error] over SELECT id, amount FROM transfers ORDER BY id: for t, err := range All(ctx, db).",
      "Rows come one at a time, without loading them all into memory.",
      "A break in the consumer closes the rows: the connection is free.",
      "A query error, a Scan error or a broken connection comes as the last pair (Transfer{}, err), with no pairs after it.",
      "Range over a function needs Go 1.23+."
    ],
    "planTasks": [
      "w7-thu-3"
    ],
    "links": [
      "c47",
      "q19"
    ],
    "refs": [
      {
        "t": "iter: Seq2",
        "u": "https://pkg.go.dev/iter@go1.27.3#Seq2"
      },
      {
        "t": "The Go Programming Language Specification: For statements with range clause",
        "u": "https://go.dev/ref/spec#For_range"
      },
      {
        "t": "database/sql: Rows",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#Rows"
      }
    ],
    "hints": [
      "Тело итератора — func(yield func(Transfer, error) bool); запрос выполняется внутри него, когда потребитель начинает цикл.",
      "yield вернул false — потребитель сделал break: сразу return; продолжать звать yield — паника рантайма.",
      "defer rows.Close() внутри итератора: return после break его и запустит.",
      "Ошибку отдай одной последней парой yield(Transfer{}, err) и выйди."
    ],
    "talkEN": "All returns an iterator over two values, so the consumer writes a plain range loop and gets one transfer at a time without loading everything into memory. The query runs inside the iterator when the loop starts. I defer rows dot Close inside the iterator, and I check what yield returns: false means the consumer broke out of the loop, so I return at once, the deferred Close runs and the connection goes back to the pool. Calling yield again after it returned false makes the runtime panic. An error comes as one last pair with the zero transfer. Compared with collecting all rows into a slice, a stream keeps memory flat for big results, but the connection stays busy while the consumer works.",
    "invariantsRU": [
      "Ответ false от yield завершает итератор сразу.",
      "rows закрываются внутри итератора на любом пути через defer.",
      "Ошибка — одна последняя пара; после неё yield не вызывается."
    ],
    "pitfalls": [
      "Результат yield проигнорирован → break потребителя даёт panic: runtime error: range function continued iteration after function for loop body returned false.",
      "Нет defer rows.Close() → после break соединение занято.",
      "rows.Err() не отдан → обрыв на середине выглядит как конец данных.",
      "Ошибка запроса без yield → цикл потребителя молча пустой."
    ],
    "followUps": [
      "Вариация: против pgx.CollectRows — когда грузить всё в срез, а когда идти потоком? Что держит соединение дольше?",
      "Что если потребитель внутри цикла делает долгую работу: чем это опасно для пула?",
      "Почему ошибка — последней парой, а не отдельным методом Err, как у sql.Rows?"
    ],
    "katas": [
      "d2-4"
    ],
    "fixture": "docs/verification/fixtures/practice-data/rowsiter",
    "files": {
      "starter": {
        "name": "rowsiter.go",
        "code": "// Package rowsiter: a practice task. Replace the TODO with your solution. Needs Go 1.23+ (range over func).\npackage rowsiter\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"iter\"\n)\n\ntype Transfer struct {\n\tID     string\n\tAmount int64\n}\n\n// All streams SELECT id, amount FROM transfers ORDER BY id without loading every row into memory:\n// for t, err := range All(ctx, db). A failure comes as the last pair (Transfer{}, err).\n// A consumer that leaves the loop early (break) must not keep the connection busy.\nfunc All(ctx context.Context, db *sql.DB) iter.Seq2[Transfer, error] {\n\treturn func(yield func(Transfer, error) bool) {\n\t\t// TODO\n\t\tpanic(\"TODO\")\n\t}\n}"
      },
      "tests": {
        "name": "rowsiter_test.go",
        "code": "package rowsiter\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"sync\"\n\t\"testing\"\n)\n\nvar errBoom = errors.New(\"connection reset\")\n\n// transfers answers with n rows; failAt > 0 breaks the connection on that row.\nfunc transfers(n, failAt int) func(string, string, []any) fakeAnswer {\n\treturn func(string, string, []any) fakeAnswer {\n\t\ta := fakeAnswer{cols: []string{\"id\", \"amount\"}, failAt: failAt}\n\t\tif failAt > 0 {\n\t\t\ta.err = errBoom\n\t\t}\n\t\tfor i := 1; i <= n; i++ {\n\t\t\ta.rows = append(a.rows, []driver.Value{fmt.Sprintf(\"t%d\", i), int64(100 * i)})\n\t\t}\n\t\treturn a\n\t}\n}\n\nfunc TestAll(t *testing.T) {\n\tdb, _ := newFakeDB(t, transfers(3, 0))\n\tvar ids []string\n\tfor tr, err := range All(context.Background(), db) {\n\t\tif err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\t\tids = append(ids, tr.ID)\n\t}\n\tif fmt.Sprint(ids) != \"[t1 t2 t3]\" {\n\t\tt.Fatalf(\"got %v, want [t1 t2 t3]\", ids)\n\t}\n}\n\nfunc TestBreakClosesRows(t *testing.T) {\n\tdb, _ := newFakeDB(t, transfers(5, 0))\n\tdb.SetMaxOpenConns(1)\n\tfor range All(context.Background(), db) {\n\t\tbreak\n\t}\n\tif n := db.Stats().InUse; n != 0 {\n\t\tt.Fatalf(\"after break %d connection(s) still in use: close rows inside the iterator\", n)\n\t}\n}\n\nfunc TestErrorComesLast(t *testing.T) {\n\tdb, _ := newFakeDB(t, transfers(5, 2))\n\tvar seen []string\n\tvar last error\n\tpairs := 0\n\tfor tr, err := range All(context.Background(), db) {\n\t\tpairs++\n\t\tif err != nil {\n\t\t\tlast = err\n\t\t\tcontinue\n\t\t}\n\t\tseen = append(seen, tr.ID)\n\t}\n\tif fmt.Sprint(seen) != \"[t1]\" || !errors.Is(last, errBoom) || pairs != 2 {\n\t\tt.Fatalf(\"broken on row 2: rows %v, error %v, %d pairs; want [t1], the cause, and the error as the last of 2 pairs\", seen, last, pairs)\n\t}\n}\n\nfunc TestQueryError(t *testing.T) {\n\tdb, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{err: errBoom} })\n\tpairs := 0\n\tfor tr, err := range All(context.Background(), db) {\n\t\tpairs++\n\t\tif tr != (Transfer{}) || !errors.Is(err, errBoom) {\n\t\t\tt.Fatalf(\"query error: got %+v, %v; want the zero Transfer and the cause\", tr, err)\n\t\t}\n\t}\n\tif pairs != 1 {\n\t\tt.Fatalf(\"query error: %d pairs, want exactly one with the error\", pairs)\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "rowsiter.go",
        "code": "// Package rowsiter is the reference solution for a practice task: rows as an iter.Seq2 stream that\n// closes them when the consumer stops early and reports an error as the last pair.\npackage rowsiter\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n\t\"iter\"\n)\n\ntype Transfer struct {\n\tID     string\n\tAmount int64\n}\n\n// All streams transfers without loading them all; an error comes as the last pair.\n// Leaving the loop early (break) closes the rows.\nfunc All(ctx context.Context, db *sql.DB) iter.Seq2[Transfer, error] {\n\treturn func(yield func(Transfer, error) bool) {\n\t\trows, err := db.QueryContext(ctx, `SELECT id, amount FROM transfers ORDER BY id`)\n\t\tif err != nil {\n\t\t\tyield(Transfer{}, fmt.Errorf(\"all transfers: %w\", err))\n\t\t\treturn\n\t\t}\n\t\tdefer rows.Close()\n\t\tfor rows.Next() {\n\t\t\tvar t Transfer\n\t\t\tif err := rows.Scan(&t.ID, &t.Amount); err != nil {\n\t\t\t\tyield(Transfer{}, fmt.Errorf(\"all transfers: %w\", err))\n\t\t\t\treturn\n\t\t\t}\n\t\t\tif !yield(t, nil) {\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t\tif err := rows.Err(); err != nil {\n\t\t\tyield(Transfer{}, fmt.Errorf(\"all transfers: %w\", err))\n\t\t}\n\t}\n}"
      }
    }
  },
  {
    "id": "p-transfers",
    "code": "W8-1",
    "week": 8,
    "title": "Параллельные переводы: порядок блокировок и инвариант",
    "titleEN": "Concurrent transfers: lock order and the invariant",
    "goalRU": "Перевод между счетами в памяти, который выдерживает 100 параллельных горутин: сумма балансов не меняется, баланс не уходит в минус, встречные переводы не дают дедлока, а Total видит согласованный снимок.",
    "contractRU": [
      "Transfer: amount ≤ 0 → ErrInvalidAmount, from == to → ErrSameAccount, неизвестный счёт → ошибка, которую errors.Is сопоставляет с ErrNotFound.",
      "Нехватка средств → ошибка с ErrInsufficientFunds, балансы не меняются; проверка баланса — под блокировками обоих счетов.",
      "Встречные переводы A→B и B→A одновременно не приводят к дедлоку: блокировки берутся в одном порядке — по возрастанию ID.",
      "Total — согласованный снимок: никогда не видит перевод наполовину; Balance возвращает баланс одного счёта.",
      "Тесты проходят с go test -race; при дедлоке тест падает по таймауту, а не зависает."
    ],
    "contractEN": [
      "Transfer: amount ≤ 0 → ErrInvalidAmount, from == to → ErrSameAccount, an unknown account → an error that errors.Is matches with ErrNotFound.",
      "Insufficient funds → an error matching ErrInsufficientFunds, balances unchanged; the balance check happens under the locks of both accounts.",
      "Opposite transfers A→B and B→A at the same time do not deadlock: locks are always taken in one order, by ascending ID.",
      "Total is a consistent snapshot that never sees a transfer half done; Balance returns one account's balance.",
      "The tests pass with go test -race; a deadlock fails the test by timeout instead of hanging it."
    ],
    "planTasks": [
      "w8-mon-1",
      "w8-sat-1",
      "w8-sat-7"
    ],
    "links": [
      "c50",
      "c49",
      "q41",
      "c21"
    ],
    "refs": [
      {
        "t": "PostgreSQL: Explicit Locking — Deadlocks",
        "u": "https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-DEADLOCKS"
      },
      {
        "t": "sync: Mutex",
        "u": "https://pkg.go.dev/sync#Mutex"
      }
    ],
    "hints": [
      "Мьютекс на каждый счёт, а не один на весь Ledger: иначе переводы между разными парами счетов ждут друг друга.",
      "Порядок блокировок не должен зависеть от направления перевода: first, second := src, dst; если to < from — поменять местами.",
      "Проверку баланса делай после того, как взял обе блокировки. Проверка до блокировки — то же «проверить, потом сделать», что в q40. Balance тоже читает под блокировкой счёта.",
      "Total: возьми блокировки всех счетов в том же порядке, посчитай сумму, отпусти. По одному счёту за раз — и снимок увидит деньги «в пути».",
      "from == to отклоняй сразу: sync.Mutex не реентерабелен, второй Lock той же горутины повиснет."
    ],
    "talkEN": "Each account has its own mutex, so transfers between different pairs run in parallel. A transfer locks both accounts in ascending ID order, whatever its direction; with request order, A to B and B to A each hold one lock and wait for the other forever. The balance is checked under both locks, so two transfers cannot spend the same money. Total locks every account in the same order, so it never sees money in flight. The test runs a hundred goroutines under the race detector and fails by timeout if anything deadlocks. In PostgreSQL I do the same with SELECT FOR UPDATE in ID order, and still retry 40P01.",
    "invariantsRU": [
      "Блокировки — по возрастанию ID при любом направлении; `from == to` отсечь до `Lock`.",
      "Баланс проверять после взятия обеих блокировок, а не до: иначе деньги тратят дважды.",
      "`Total` берёт блокировки всех счетов в том же порядке; по одному счёту — «деньги в пути»."
    ],
    "pitfalls": [
      "Блокировки в порядке from, to → встречные переводы зависают навсегда.",
      "Проверка баланса до блокировки → несколько переводов тратят одни и те же деньги, баланс уходит в минус.",
      "Один мьютекс на весь Ledger → корректно, но все переводы идут по очереди.",
      "Total по одному счёту за раз → сумма «плавает», пока идут переводы.",
      "Тест без таймаута → при дедлоке он висит до общего лимита go test вместо понятного сообщения."
    ],
    "followUps": [
      "Переведи Ledger на PostgreSQL: SELECT … FOR UPDATE в порядке ID и повтор при 40P01 (c49, c50).",
      "Добавь перевод «одному получателю от многих» (fan-in): что изменится в порядке блокировок?",
      "Как доказать, что тест действительно ловит дедлок? Поменяй порядок блокировок и посмотри, что он скажет."
    ],
    "fixture": "docs/verification/fixtures/practice/transfers",
    "files": {
      "starter": {
        "name": "transfers.go",
        "code": "// Package transfers: practice task W8-1. Replace each TODO with your solution.\npackage transfers\n\nimport (\n\t\"errors\"\n\t\"maps\"\n\t\"slices\"\n\t\"sync\"\n)\n\nvar (\n\tErrNotFound          = errors.New(\"account not found\")\n\tErrSameAccount       = errors.New(\"same account\")\n\tErrInvalidAmount     = errors.New(\"amount must be positive\")\n\tErrInsufficientFunds = errors.New(\"insufficient funds\")\n)\n\ntype account struct {\n\tmu      sync.Mutex\n\tbalance int64\n}\n\n// Ledger holds the accounts created by New; the set of accounts never changes afterwards,\n// so the map itself needs no lock.\ntype Ledger struct {\n\taccounts map[int64]*account\n\tids      []int64 // ascending\n}\n\n// New creates a ledger with the given opening balances.\nfunc New(balances map[int64]int64) *Ledger {\n\tl := &Ledger{accounts: make(map[int64]*account, len(balances))}\n\tfor id, b := range balances {\n\t\tl.accounts[id] = &account{balance: b}\n\t}\n\tl.ids = slices.Sorted(maps.Keys(l.accounts))\n\treturn l\n}\n\n// Transfer moves amount from one account to another as one step.\n//\n// Contract:\n//   - amount <= 0 → ErrInvalidAmount; from == to → ErrSameAccount;\n//   - an unknown account → an error that errors.Is matches with ErrNotFound;\n//   - not enough money → an error matching ErrInsufficientFunds, balances unchanged;\n//   - transfers in opposite directions at the same time must not deadlock;\n//   - the sum of all balances never changes and no balance goes below zero.\nfunc (l *Ledger) Transfer(from, to, amount int64) error {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Balance returns the current balance of one account (ErrNotFound for an unknown ID).\nfunc (l *Ledger) Balance(id int64) (int64, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Total returns the sum of all balances as one consistent snapshot:\n// it must never see a transfer half done.\nfunc (l *Ledger) Total() int64 {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "transfers_test.go",
        "code": "package transfers\n\nimport (\n\t\"errors\"\n\t\"math/rand/v2\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n)\n\n// finishWithin fails the test instead of hanging when the work deadlocks.\nfunc finishWithin(t *testing.T, d time.Duration, work func()) {\n\tt.Helper()\n\tdone := make(chan struct{})\n\tgo func() {\n\t\tdefer close(done)\n\t\twork()\n\t}()\n\tselect {\n\tcase <-done:\n\tcase <-time.After(d):\n\t\tt.Fatalf(\"not finished in %v: a deadlock? (lock order must not depend on the transfer direction)\", d)\n\t}\n}\n\nfunc balance(t *testing.T, l *Ledger, id int64) int64 {\n\tt.Helper()\n\tb, err := l.Balance(id)\n\tif err != nil {\n\t\tt.Fatalf(\"Balance(%d): %v\", id, err)\n\t}\n\treturn b\n}\n\nfunc TestTransferMovesMoney(t *testing.T) {\n\tl := New(map[int64]int64{1: 100, 2: 50})\n\tif err := l.Transfer(1, 2, 30); err != nil {\n\t\tt.Fatalf(\"Transfer: %v\", err)\n\t}\n\tif got := balance(t, l, 1); got != 70 {\n\t\tt.Errorf(\"balance 1 = %d, want 70\", got)\n\t}\n\tif got := balance(t, l, 2); got != 80 {\n\t\tt.Errorf(\"balance 2 = %d, want 80\", got)\n\t}\n\tif got := l.Total(); got != 150 {\n\t\tt.Errorf(\"Total = %d, want 150\", got)\n\t}\n}\n\nfunc TestTransferErrors(t *testing.T) {\n\tl := New(map[int64]int64{1: 100, 2: 50})\n\tcases := []struct {\n\t\tname             string\n\t\tfrom, to, amount int64\n\t\twant             error\n\t}{\n\t\t{\"zero amount\", 1, 2, 0, ErrInvalidAmount},\n\t\t{\"negative amount\", 1, 2, -5, ErrInvalidAmount},\n\t\t{\"same account\", 1, 1, 10, ErrSameAccount},\n\t\t{\"unknown source\", 9, 2, 10, ErrNotFound},\n\t\t{\"unknown destination\", 1, 9, 10, ErrNotFound},\n\t\t{\"insufficient funds\", 2, 1, 51, ErrInsufficientFunds},\n\t}\n\tfor _, tc := range cases {\n\t\tt.Run(tc.name, func(t *testing.T) {\n\t\t\tvar err error\n\t\t\tfinishWithin(t, 2*time.Second, func() { err = l.Transfer(tc.from, tc.to, tc.amount) })\n\t\t\tif !errors.Is(err, tc.want) {\n\t\t\t\tt.Fatalf(\"Transfer(%d, %d, %d) = %v, want errors.Is %v\", tc.from, tc.to, tc.amount, err, tc.want)\n\t\t\t}\n\t\t})\n\t}\n\tif t.Failed() {\n\t\treturn // a hung transfer may still hold a lock: reading balances would hang too\n\t}\n\tif balance(t, l, 1) != 100 || balance(t, l, 2) != 50 {\n\t\tt.Errorf(\"a failed transfer changed balances: %d, %d\", balance(t, l, 1), balance(t, l, 2))\n\t}\n\tif _, err := l.Balance(9); !errors.Is(err, ErrNotFound) {\n\t\tt.Errorf(\"Balance(9) = %v, want ErrNotFound\", err)\n\t}\n}\n\n// Opposite directions at the same time: with locks taken in request order this deadlocks.\nfunc TestOppositeTransfersDoNotDeadlock(t *testing.T) {\n\tl := New(map[int64]int64{1: 1000, 2: 1000})\n\tfinishWithin(t, 5*time.Second, func() {\n\t\tvar wg sync.WaitGroup\n\t\tfor i := range 100 {\n\t\t\twg.Add(1)\n\t\t\tgo func() {\n\t\t\t\tdefer wg.Done()\n\t\t\t\tfor range 200 {\n\t\t\t\t\tif i%2 == 0 {\n\t\t\t\t\t\t_ = l.Transfer(1, 2, 1)\n\t\t\t\t\t} else {\n\t\t\t\t\t\t_ = l.Transfer(2, 1, 1)\n\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t}()\n\t\t}\n\t\twg.Wait()\n\t})\n\tif got := l.Total(); got != 2000 {\n\t\tt.Fatalf(\"Total = %d, want 2000\", got)\n\t}\n}\n\n// 100 goroutines transfer random amounts between 10 accounts while another goroutine\n// keeps checking the total. The sum never changes and no balance goes below zero.\nfunc TestConcurrentTransfersKeepTheInvariant(t *testing.T) {\n\tconst accounts, opening = 10, 100\n\tbalances := make(map[int64]int64, accounts)\n\tfor id := range int64(accounts) {\n\t\tbalances[id+1] = opening\n\t}\n\tl := New(balances)\n\twant := int64(accounts * opening)\n\n\tstop := make(chan struct{})\n\ttotals := make(chan int64, 1)\n\tgo func() {\n\t\tbad := want\n\t\tdefer func() { totals <- bad }()\n\t\tfor {\n\t\t\tselect {\n\t\t\tcase <-stop:\n\t\t\t\treturn\n\t\t\tdefault:\n\t\t\t}\n\t\t\tif got := l.Total(); got != want {\n\t\t\t\tbad = got\n\t\t\t\treturn\n\t\t\t}\n\t\t\tfor id := range int64(accounts) {\n\t\t\t\tif b, err := l.Balance(id + 1); err != nil || b < 0 {\n\t\t\t\t\tbad = -1\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}()\n\n\tvar ok, refused int64\n\tvar mu sync.Mutex\n\tfinishWithin(t, 10*time.Second, func() {\n\t\tvar wg sync.WaitGroup\n\t\tfor g := range 100 {\n\t\t\twg.Add(1)\n\t\t\tgo func() {\n\t\t\t\tdefer wg.Done()\n\t\t\t\tr := rand.New(rand.NewPCG(uint64(g), 42))\n\t\t\t\tfor range 100 {\n\t\t\t\t\tfrom, to := r.Int64N(accounts)+1, r.Int64N(accounts)+1\n\t\t\t\t\tif from == to {\n\t\t\t\t\t\tcontinue\n\t\t\t\t\t}\n\t\t\t\t\terr := l.Transfer(from, to, r.Int64N(60)+1)\n\t\t\t\t\tmu.Lock()\n\t\t\t\t\tswitch {\n\t\t\t\t\tcase err == nil:\n\t\t\t\t\t\tok++\n\t\t\t\t\tcase errors.Is(err, ErrInsufficientFunds):\n\t\t\t\t\t\trefused++\n\t\t\t\t\tdefault:\n\t\t\t\t\t\tmu.Unlock()\n\t\t\t\t\t\tt.Errorf(\"unexpected error: %v\", err)\n\t\t\t\t\t\treturn\n\t\t\t\t\t}\n\t\t\t\t\tmu.Unlock()\n\t\t\t\t}\n\t\t\t}()\n\t\t}\n\t\twg.Wait()\n\t})\n\tclose(stop)\n\tif got := <-totals; got != want {\n\t\tt.Errorf(\"Total during the transfers = %d, want %d: Total saw a half-done transfer\", got, want)\n\t}\n\tif got := l.Total(); got != want {\n\t\tt.Errorf(\"Total after = %d, want %d\", got, want)\n\t}\n\tfor id := range int64(accounts) {\n\t\tif b := balance(t, l, id+1); b < 0 {\n\t\t\tt.Errorf(\"account %d went negative: %d (balance checked before taking the locks?)\", id+1, b)\n\t\t}\n\t}\n\tt.Logf(\"transfers: %d done, %d refused for insufficient funds\", ok, refused)\n}\n\n// Many withdrawals race for the same money: exactly as many succeed as the balance allows.\nfunc TestNoOverdraftUnderContention(t *testing.T) {\n\tfor round := range 200 {\n\t\tl := New(map[int64]int64{1: 100, 2: 0})\n\t\tstart := make(chan struct{})\n\t\tvar wg sync.WaitGroup\n\t\tvar mu sync.Mutex\n\t\tsucceeded := 0\n\t\tfor range 32 {\n\t\t\twg.Add(1)\n\t\t\tgo func() {\n\t\t\t\tdefer wg.Done()\n\t\t\t\t<-start\n\t\t\t\tif l.Transfer(1, 2, 10) == nil {\n\t\t\t\t\tmu.Lock()\n\t\t\t\t\tsucceeded++\n\t\t\t\t\tmu.Unlock()\n\t\t\t\t}\n\t\t\t}()\n\t\t}\n\t\tclose(start)\n\t\twg.Wait()\n\t\tif b := balance(t, l, 1); succeeded != 10 || b != 0 {\n\t\t\tt.Fatalf(\"round %d: %d transfers of 10 succeeded from a balance of 100, balance now %d; want 10 and 0\", round, succeeded, b)\n\t\t}\n\t}\n}"
      },
      "solution": {
        "name": "transfers.go",
        "code": "// Package transfers is the reference solution for practice task W8-1: concurrent\n// transfers between in-memory accounts, with per-account locks taken in ID order.\npackage transfers\n\nimport (\n\t\"errors\"\n\t\"fmt\"\n\t\"maps\"\n\t\"slices\"\n\t\"sync\"\n)\n\nvar (\n\tErrNotFound          = errors.New(\"account not found\")\n\tErrSameAccount       = errors.New(\"same account\")\n\tErrInvalidAmount     = errors.New(\"amount must be positive\")\n\tErrInsufficientFunds = errors.New(\"insufficient funds\")\n)\n\ntype account struct {\n\tmu      sync.Mutex\n\tbalance int64\n}\n\n// Ledger holds the accounts created by New; the set of accounts never changes afterwards,\n// so the map itself needs no lock.\ntype Ledger struct {\n\taccounts map[int64]*account\n\tids      []int64 // ascending: the one lock order for every operation\n}\n\n// New creates a ledger with the given opening balances.\nfunc New(balances map[int64]int64) *Ledger {\n\tl := &Ledger{accounts: make(map[int64]*account, len(balances))}\n\tfor id, b := range balances {\n\t\tl.accounts[id] = &account{balance: b}\n\t}\n\tl.ids = slices.Sorted(maps.Keys(l.accounts))\n\treturn l\n}\n\n// Transfer moves amount from one account to another as one step: no other\n// operation sees the money in neither or in both accounts.\nfunc (l *Ledger) Transfer(from, to, amount int64) error {\n\tif amount <= 0 {\n\t\treturn ErrInvalidAmount\n\t}\n\tif from == to {\n\t\treturn ErrSameAccount // sync.Mutex is not reentrant: locking it twice would hang\n\t}\n\tsrc, ok := l.accounts[from]\n\tif !ok {\n\t\treturn fmt.Errorf(\"transfer from %d: %w\", from, ErrNotFound)\n\t}\n\tdst, ok := l.accounts[to]\n\tif !ok {\n\t\treturn fmt.Errorf(\"transfer to %d: %w\", to, ErrNotFound)\n\t}\n\n\t// Lock in ascending ID order, whatever the direction: A→B and B→A cannot wait on each other.\n\tfirst, second := src, dst\n\tif to < from {\n\t\tfirst, second = dst, src\n\t}\n\tfirst.mu.Lock()\n\tdefer first.mu.Unlock()\n\tsecond.mu.Lock()\n\tdefer second.mu.Unlock()\n\n\t// The check happens under both locks, so nobody can spend the same money in between.\n\tif src.balance < amount {\n\t\treturn fmt.Errorf(\"transfer %d from %d: %w\", amount, from, ErrInsufficientFunds)\n\t}\n\tsrc.balance -= amount\n\tdst.balance += amount\n\treturn nil\n}\n\n// Balance returns the current balance of one account.\nfunc (l *Ledger) Balance(id int64) (int64, error) {\n\ta, ok := l.accounts[id]\n\tif !ok {\n\t\treturn 0, fmt.Errorf(\"balance of %d: %w\", id, ErrNotFound)\n\t}\n\ta.mu.Lock()\n\tdefer a.mu.Unlock()\n\treturn a.balance, nil\n}\n\n// Total returns the sum of all balances as one consistent snapshot. It locks every\n// account in the same ascending order as Transfer, so it never sees a transfer half done.\nfunc (l *Ledger) Total() int64 {\n\tvar sum int64\n\tfor _, id := range l.ids {\n\t\tl.accounts[id].mu.Lock()\n\t}\n\tfor _, id := range l.ids {\n\t\tsum += l.accounts[id].balance\n\t}\n\tfor _, id := range slices.Backward(l.ids) {\n\t\tl.accounts[id].mu.Unlock()\n\t}\n\treturn sum\n}"
      }
    }
  },
  {
    "id": "p-idempotency",
    "code": "W8-2",
    "week": 8,
    "title": "Идемпотентный перевод: ключ, отпечаток и сохранённый ответ",
    "titleEN": "Idempotent transfer: key, fingerprint and stored response",
    "goalRU": "Хранилище ключей идемпотентности и HTTP-обработчик POST /transfers: повтор с тем же ключом возвращает сохранённый ответ без второго перевода, другой запрос с тем же ключом — 422, повтор во время выполнения — 409, сбой инфраструктуры не сохраняется.",
    "contractRU": [
      "Store.Do выполняет fn не больше одного раза на ключ: ключ занимается в той же критической секции, что и поиск; fn не выполняется под блокировкой.",
      "Тот же ключ и отпечаток после завершения → сохранённый ответ без вызова fn; во время выполнения → ErrInProgress сразу; другой отпечаток → ErrKeyReused; ошибка fn освобождает ключ.",
      "Handler: нет Idempotency-Key → 400; неверный JSON, лишнее поле или что-то, кроме пробелов, после JSON-объекта → 400, перевод не выполняется, ключ не расходуется; отпечаток — SHA-256 разобранного запроса, поэтому пробелы и порядок полей не важны.",
      "Успех → 201 {\"status\":\"done\"}; ErrInsufficientFunds (обёрнутая) → 409 {\"error\":\"insufficient funds\"} и сохраняется; любая другая ошибка → 500 без деталей и не сохраняется.",
      "Ключ с другим телом → 422, даже пока первый запрос выполняется; повтор во время выполнения → 409 с Retry-After (сохранённый ответ 409 — без него); ledger получает r.Context()."
    ],
    "contractEN": [
      "Store.Do runs fn at most once per key: the key is claimed in the same critical section as the lookup, and fn never runs under the lock.",
      "Same key and fingerprint after completion → the stored response without calling fn; while running → ErrInProgress at once; another fingerprint → ErrKeyReused; an error from fn releases the key.",
      "Handler: no Idempotency-Key → 400; invalid JSON, an unknown field or anything but whitespace after the JSON object → 400, without a transfer and without using up the key; the fingerprint is SHA-256 of the decoded request, so spacing and field order do not matter.",
      "Success → 201 {\"status\":\"done\"}; ErrInsufficientFunds (wrapped) → 409 {\"error\":\"insufficient funds\"}, stored; any other error → 500 without details, not stored.",
      "A key reused with another body → 422, even while the first is still running; a repeat while it runs → 409 with Retry-After (a stored 409 has none); the ledger gets r.Context()."
    ],
    "planTasks": [
      "w8-tue-1",
      "w8-tue-2"
    ],
    "links": [
      "c51",
      "q40",
      "c46",
      "c2"
    ],
    "refs": [
      {
        "t": "IETF draft: The Idempotency-Key HTTP Header Field",
        "u": "https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/"
      },
      {
        "t": "PostgreSQL: INSERT — ON CONFLICT",
        "u": "https://www.postgresql.org/docs/current/sql-insert.html#SQL-ON-CONFLICT"
      }
    ],
    "hints": [
      "В Do под одной блокировкой: найти ключ, и если его нет — сразу вставить запись «в работе». Разжать блокировку между поиском и вставкой — это q40. Для найденного ключа сначала сравни отпечаток, потом смотри, завершён ли запрос.",
      "fn вызывай после Unlock: иначе все запросы с любыми ключами ждут одну медленную операцию.",
      "Поля записи читай и пиши только под блокировкой: проверка done и чтение resp из другой горутины без неё — гонка данных.",
      "Отпечаток: json.Marshal разобранной структуры, затем sha256.Sum256. Хешировать сырое тело нельзя — повтор с другими пробелами получит 422.",
      "Нехватка средств — бизнес-ответ, его сохраняют; ошибка базы — нет: удали ключ, чтобы повтор выполнил перевод."
    ],
    "talkEN": "The client sends an Idempotency-Key with each transfer. The store claims the key atomically: the lookup and the insert of an in-progress entry happen under one lock, so two concurrent requests cannot both decide the key is new. The transfer itself runs outside the lock. A repeat with the same key and the same request gets the stored response; the fingerprint is a hash of the decoded request, so whitespace does not matter. The same key with a different body gets 422, and a repeat while the first is still running gets 409 with Retry-After. Business outcomes like insufficient funds are stored; infrastructure failures release the key so a retry can run. In PostgreSQL the claim is an insert with on conflict do nothing in the transfer's transaction.",
    "invariantsRU": [
      "Поиск ключа и запись «в работе» — в одной критической секции `Do`, без `Unlock` между ними.",
      "`fn` — после `Unlock`; ошибка `fn` удаляет ключ; сохраняются только ответы 201 и 409.",
      "Повтор в работе → 409 сразу, не ждать; другой отпечаток → 422, хеш — от разобранного JSON."
    ],
    "pitfalls": [
      "Проверить ключ, отпустить блокировку, потом вставить → два одновременных запроса оба переводят деньги.",
      "fn под блокировкой хранилища → один медленный перевод останавливает все остальные ключи.",
      "Хеш сырого тела → повтор с другим форматированием получает 422.",
      "Сохранять 500 → после восстановления базы клиент навсегда получает ошибку по этому ключу.",
      "Повтор ждёт завершения первого запроса вместо 409 → горутины копятся под нагрузкой."
    ],
    "followUps": [
      "Перенеси Store в PostgreSQL: таблица idempotency_keys с UNIQUE, INSERT … ON CONFLICT DO NOTHING в транзакции перевода (c51).",
      "Добавь срок жизни ключей: что вернуть, если ключ уже удалён по сроку, а клиент повторил запрос?",
      "Ключи от разных клиентов совпали. Как ограничить пространство ключей клиентом?"
    ],
    "fixture": "docs/verification/fixtures/practice/idempotency",
    "files": {
      "starter": {
        "name": "idempotency.go",
        "code": "// Package idempotency: practice task W8-2. Replace each TODO with your solution.\npackage idempotency\n\nimport (\n\t\"context\"\n\t\"encoding/json\"\n\t\"errors\"\n\t\"net/http\"\n\t\"sync\"\n)\n\nvar (\n\tErrKeyReused         = errors.New(\"idempotency key reused with a different request\")\n\tErrInProgress        = errors.New(\"a request with this idempotency key is still in progress\")\n\tErrInsufficientFunds = errors.New(\"insufficient funds\")\n)\n\n// Response is what the handler sent for a key; a repeat gets exactly the same.\ntype Response struct {\n\tStatus int\n\tBody   []byte\n}\n\ntype entry struct {\n\tfingerprint [32]byte\n\tdone        bool\n\tresp        Response\n}\n\n// Store remembers, for each key, the request fingerprint and the response.\ntype Store struct {\n\tmu   sync.Mutex\n\tkeys map[string]*entry\n}\n\nfunc NewStore() *Store { return &Store{keys: make(map[string]*entry)} }\n\n// Do runs fn at most once per key.\n//\n// Contract:\n//   - a new key: claim it, run fn, store and return its response;\n//   - same key, same fingerprint, finished: return the stored response without calling fn;\n//   - same key, same fingerprint, still running: ErrInProgress at once (do not wait);\n//   - same key, other fingerprint: ErrKeyReused;\n//   - fn returns an error: release the key, so a retry runs fn again;\n//   - two concurrent calls must never both treat the key as new; fn must not run under the lock.\nfunc (s *Store) Do(key string, fingerprint [32]byte, fn func() (Response, error)) (Response, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Transferer moves money; it is the ledger of week 7 reduced to one method.\ntype Transferer interface {\n\tTransfer(ctx context.Context, from, to string, amount int64) error\n}\n\ntype transferRequest struct {\n\tFrom   string `json:\"from\"`\n\tTo     string `json:\"to\"`\n\tAmount int64  `json:\"amount\"`\n}\n\nfunc jsonResponse(status int, v any) Response {\n\tbody, _ := json.Marshal(v)\n\treturn Response{Status: status, Body: body}\n}\n\nfunc write(w http.ResponseWriter, r Response) {\n\tw.Header().Set(\"Content-Type\", \"application/json\")\n\tw.WriteHeader(r.Status)\n\tw.Write(r.Body)\n}\n\n// Handler serves POST /transfers with an Idempotency-Key header.\n//\n// Contract:\n//   - no Idempotency-Key → 400; invalid JSON, an unknown field or anything but whitespace after\n//     the JSON object → 400; none of them calls the ledger or uses up the key;\n//   - the fingerprint is SHA-256 of the decoded request, so other spacing or field order is the same request;\n//   - success → 201 {\"status\":\"done\"}; ErrInsufficientFunds (wrapped) → 409 {\"error\":\"insufficient funds\"},\n//     stored like a success; any other ledger error → 500 without details, not stored;\n//   - key reused with another payload → 422; same key while the first is running → 409 with Retry-After;\n//   - the ledger gets r.Context().\nfunc Handler(store *Store, ledger Transferer) http.Handler {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "idempotency_test.go",
        "code": "package idempotency\n\nimport (\n\t\"context\"\n\t\"crypto/sha256\"\n\t\"errors\"\n\t\"fmt\"\n\t\"net/http\"\n\t\"net/http/httptest\"\n\t\"strings\"\n\t\"sync\"\n\t\"sync/atomic\"\n\t\"testing\"\n\t\"time\"\n)\n\n// fakeLedger counts calls; err is returned for the next calls until changed.\ntype fakeLedger struct {\n\tmu      sync.Mutex\n\tcalls   int\n\terr     error\n\tentered chan struct{} // if set, receives once per call before the call waits on release\n\trelease chan struct{} // if set, every call waits for it\n\tctxSeen context.Context\n}\n\nfunc (f *fakeLedger) Transfer(ctx context.Context, from, to string, amount int64) error {\n\tf.mu.Lock()\n\tf.calls++\n\tf.ctxSeen = ctx\n\terr := f.err\n\tentered, release := f.entered, f.release\n\tf.mu.Unlock()\n\tif entered != nil {\n\t\tentered <- struct{}{}\n\t}\n\tif release != nil {\n\t\t<-release\n\t}\n\treturn err\n}\n\nfunc (f *fakeLedger) Calls() int {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn f.calls\n}\n\nfunc post(h http.Handler, key, body string) *httptest.ResponseRecorder {\n\treq := httptest.NewRequest(http.MethodPost, \"/transfers\", strings.NewReader(body))\n\tif key != \"\" {\n\t\treq.Header.Set(\"Idempotency-Key\", key)\n\t}\n\trec := httptest.NewRecorder()\n\th.ServeHTTP(rec, req)\n\treturn rec\n}\n\nconst transfer = `{\"from\":\"A\",\"to\":\"B\",\"amount\":500}`\n\nfunc TestRepeatReturnsStoredResponseWithoutSecondTransfer(t *testing.T) {\n\tledger := &fakeLedger{}\n\th := Handler(NewStore(), ledger)\n\tfirst := post(h, \"k1\", transfer)\n\tif first.Code != http.StatusCreated {\n\t\tt.Fatalf(\"first: status %d %s, want 201\", first.Code, first.Body)\n\t}\n\tsecond := post(h, \"k1\", transfer)\n\tif second.Code != first.Code || second.Body.String() != first.Body.String() {\n\t\tt.Fatalf(\"repeat: %d %s, want the stored %d %s\", second.Code, second.Body, first.Code, first.Body)\n\t}\n\tif ledger.Calls() != 1 {\n\t\tt.Fatalf(\"ledger called %d times, want 1: a repeat must not move money again\", ledger.Calls())\n\t}\n\tif post(h, \"k2\", transfer).Code != http.StatusCreated || ledger.Calls() != 2 {\n\t\tt.Fatalf(\"a new key must run a new transfer (calls = %d)\", ledger.Calls())\n\t}\n}\n\nfunc TestSameRequestWithOtherFormattingIsARepeat(t *testing.T) {\n\tledger := &fakeLedger{}\n\th := Handler(NewStore(), ledger)\n\tpost(h, \"k\", transfer)\n\trec := post(h, \"k\", \"{ \\\"amount\\\": 500,\\n  \\\"to\\\": \\\"B\\\", \\\"from\\\": \\\"A\\\" }\")\n\tif rec.Code != http.StatusCreated || ledger.Calls() != 1 {\n\t\tt.Fatalf(\"same fields, other spacing and order: %d %s, calls %d; want the stored 201 and 1 call\", rec.Code, rec.Body, ledger.Calls())\n\t}\n}\n\nfunc TestKeyReusedWithOtherPayloadIs422(t *testing.T) {\n\tledger := &fakeLedger{}\n\th := Handler(NewStore(), ledger)\n\tpost(h, \"k\", transfer)\n\trec := post(h, \"k\", `{\"from\":\"A\",\"to\":\"B\",\"amount\":900}`)\n\tif rec.Code != http.StatusUnprocessableEntity {\n\t\tt.Fatalf(\"other amount, same key: %d %s, want 422\", rec.Code, rec.Body)\n\t}\n\tif ledger.Calls() != 1 {\n\t\tt.Fatalf(\"ledger called %d times, want 1\", ledger.Calls())\n\t}\n}\n\nfunc TestBadRequests(t *testing.T) {\n\tledger := &fakeLedger{}\n\th := Handler(NewStore(), ledger)\n\tif rec := post(h, \"\", transfer); rec.Code != http.StatusBadRequest {\n\t\tt.Errorf(\"no Idempotency-Key: %d, want 400\", rec.Code)\n\t}\n\tif rec := post(h, \"k\", `{\"from\":`); rec.Code != http.StatusBadRequest {\n\t\tt.Errorf(\"broken JSON: %d, want 400\", rec.Code)\n\t}\n\tif rec := post(h, \"k\", `{\"from\":\"A\",\"to\":\"B\",\"amount\":5,\"admin\":true}`); rec.Code != http.StatusBadRequest {\n\t\tt.Errorf(\"unknown field: %d, want 400\", rec.Code)\n\t}\n\tfor name, body := range map[string]string{\n\t\t\"garbage after the object\": transfer + ` garbage`,\n\t\t\"a second object\":          transfer + ` {\"unexpected\":true}`,\n\t\t\"a second transfer\":        transfer + transfer,\n\t} {\n\t\tif rec := post(h, \"k\", body); rec.Code != http.StatusBadRequest {\n\t\t\tt.Errorf(\"%s: %d, want 400\", name, rec.Code)\n\t\t}\n\t}\n\tif ledger.Calls() != 0 {\n\t\tt.Fatalf(\"ledger called %d times for bad requests, want 0\", ledger.Calls())\n\t}\n\tif rec := post(h, \"k\", transfer+\" \\n\\t \"); rec.Code != http.StatusCreated {\n\t\tt.Fatalf(\"a bad request must not use up the key, and trailing whitespace is fine: %d %s\", rec.Code, rec.Body)\n\t}\n}\n\nfunc TestBusinessOutcomeIsStoredInfrastructureFailureIsNot(t *testing.T) {\n\tledger := &fakeLedger{err: fmt.Errorf(\"debit A: %w\", ErrInsufficientFunds)}\n\th := Handler(NewStore(), ledger)\n\tfirst := post(h, \"poor\", transfer)\n\tledger.mu.Lock()\n\tledger.err = nil\n\tledger.mu.Unlock()\n\tsecond := post(h, \"poor\", transfer)\n\tif second.Header().Get(\"Retry-After\") != \"\" {\n\t\tt.Errorf(\"a stored final answer must not carry Retry-After: that header marks \\\"still in progress\\\"\")\n\t}\n\tif first.Code != http.StatusConflict || second.Code != http.StatusConflict || second.Body.String() != first.Body.String() || ledger.Calls() != 1 {\n\t\tt.Fatalf(\"insufficient funds: first %d %s, repeat %d %s, calls %d; want the same stored 409 and 1 call\",\n\t\t\tfirst.Code, first.Body, second.Code, second.Body, ledger.Calls())\n\t}\n\n\tledger.mu.Lock()\n\tledger.err = errors.New(\"pq: connection refused\")\n\tledger.mu.Unlock()\n\tfailed := post(h, \"flaky\", transfer)\n\tif failed.Code != http.StatusInternalServerError || strings.Contains(failed.Body.String(), \"pq:\") {\n\t\tt.Fatalf(\"infrastructure failure: %d %s, want 500 without details\", failed.Code, failed.Body)\n\t}\n\tledger.mu.Lock()\n\tledger.err = nil\n\tledger.mu.Unlock()\n\tretry := post(h, \"flaky\", transfer)\n\tif retry.Code != http.StatusCreated || ledger.Calls() != 3 {\n\t\tt.Fatalf(\"retry after a 500: %d %s, calls %d; want 201 and a second attempt\", retry.Code, retry.Body, ledger.Calls())\n\t}\n}\n\nfunc TestLedgerGetsTheRequestContext(t *testing.T) {\n\tledger := &fakeLedger{}\n\th := Handler(NewStore(), ledger)\n\ttype ctxKey struct{}\n\treq := httptest.NewRequest(http.MethodPost, \"/transfers\", strings.NewReader(transfer))\n\treq = req.WithContext(context.WithValue(req.Context(), ctxKey{}, \"request\"))\n\treq.Header.Set(\"Idempotency-Key\", \"ctx\")\n\th.ServeHTTP(httptest.NewRecorder(), req)\n\tif ledger.ctxSeen == nil || ledger.ctxSeen.Value(ctxKey{}) != \"request\" {\n\t\tt.Fatal(\"the ledger must get r.Context(), so the transfer stops when the client goes away\")\n\t}\n}\n\n// 20 identical requests while the first is still running: exactly one transfer;\n// the others get 409 at once, and a later repeat gets the stored 201.\nfunc TestConcurrentDuplicatesTransferOnce(t *testing.T) {\n\tledger := &fakeLedger{entered: make(chan struct{}, 1), release: make(chan struct{})}\n\th := Handler(NewStore(), ledger)\n\n\tfirstDone := make(chan *httptest.ResponseRecorder)\n\tgo func() { firstDone <- post(h, \"same\", transfer) }()\n\tselect {\n\tcase <-ledger.entered:\n\tcase <-time.After(2 * time.Second):\n\t\tt.Fatal(\"the first request never reached the ledger\")\n\t}\n\n\t// Another body with the same key is rejected even while the first is still running.\n\tif rec := post(h, \"same\", `{\"from\":\"A\",\"to\":\"B\",\"amount\":1}`); rec.Code != http.StatusUnprocessableEntity {\n\t\tclose(ledger.release)\n\t\tt.Fatalf(\"other body, same key, while in progress: %d %s, want 422 (compare the fingerprint first)\", rec.Code, rec.Body)\n\t}\n\n\tvar conflicts, others atomic.Int32\n\tvar wg sync.WaitGroup\n\tfor range 19 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\trec := post(h, \"same\", transfer)\n\t\t\tif rec.Code == http.StatusConflict && rec.Header().Get(\"Retry-After\") != \"\" {\n\t\t\t\tconflicts.Add(1)\n\t\t\t} else {\n\t\t\t\tothers.Add(1)\n\t\t\t}\n\t\t}()\n\t}\n\twaited := make(chan struct{})\n\tgo func() { wg.Wait(); close(waited) }()\n\tselect {\n\tcase <-waited:\n\tcase <-time.After(2 * time.Second):\n\t\tclose(ledger.release)\n\t\tt.Fatal(\"duplicates waited for the first request instead of answering 409 at once (or fn runs under the lock)\")\n\t}\n\tclose(ledger.release)\n\tfirst := <-firstDone\n\n\tif first.Code != http.StatusCreated {\n\t\tt.Fatalf(\"first: %d %s, want 201\", first.Code, first.Body)\n\t}\n\tif conflicts.Load() != 19 || others.Load() != 0 {\n\t\tt.Fatalf(\"while in progress: %d answered 409 with Retry-After, %d otherwise; want 19 and 0\", conflicts.Load(), others.Load())\n\t}\n\tif ledger.Calls() != 1 {\n\t\tt.Fatalf(\"ledger called %d times, want exactly 1\", ledger.Calls())\n\t}\n\tif rec := post(h, \"same\", transfer); rec.Code != http.StatusCreated || rec.Body.String() != first.Body.String() {\n\t\tt.Fatalf(\"repeat after completion: %d %s, want the stored 201\", rec.Code, rec.Body)\n\t}\n}\n\n// The same guarantee without HTTP: 50 calls released at once, in 100 rounds,\n// run fn once per key (claiming must be part of the same critical section as the lookup).\nfunc TestStoreDoRunsOncePerKey(t *testing.T) {\n\ts := NewStore()\n\tfp := sha256.Sum256([]byte(\"req\"))\n\tfor round := range 100 {\n\t\tkey := fmt.Sprintf(\"k%d\", round)\n\t\tvar runs atomic.Int32\n\t\tstart := make(chan struct{})\n\t\tvar wg sync.WaitGroup\n\t\tfor range 50 {\n\t\t\twg.Add(1)\n\t\t\tgo func() {\n\t\t\t\tdefer wg.Done()\n\t\t\t\t<-start\n\t\t\t\tresp, err := s.Do(key, fp, func() (Response, error) {\n\t\t\t\t\truns.Add(1)\n\t\t\t\t\ttime.Sleep(time.Millisecond)\n\t\t\t\t\treturn Response{Status: 201, Body: []byte(\"ok\")}, nil\n\t\t\t\t})\n\t\t\t\tif err != nil && !errors.Is(err, ErrInProgress) {\n\t\t\t\t\tt.Errorf(\"Do: %v\", err)\n\t\t\t\t}\n\t\t\t\tif err == nil && (resp.Status != 201 || string(resp.Body) != \"ok\") {\n\t\t\t\t\tt.Errorf(\"Do returned %v\", resp)\n\t\t\t\t}\n\t\t\t}()\n\t\t}\n\t\tclose(start)\n\t\twg.Wait()\n\t\tif runs.Load() != 1 {\n\t\t\tt.Fatalf(\"round %d: fn ran %d times for one key, want 1\", round, runs.Load())\n\t\t}\n\t}\n\tif _, err := s.Do(\"k0\", sha256.Sum256([]byte(\"other\")), nil); !errors.Is(err, ErrKeyReused) {\n\t\tt.Fatalf(\"other fingerprint: %v, want ErrKeyReused\", err)\n\t}\n}"
      },
      "solution": {
        "name": "idempotency.go",
        "code": "// Package idempotency is the reference solution for practice task W8-2: an\n// Idempotency-Key store and an HTTP handler that runs a transfer at most once per key.\npackage idempotency\n\nimport (\n\t\"context\"\n\t\"crypto/sha256\"\n\t\"encoding/json\"\n\t\"errors\"\n\t\"io\"\n\t\"net/http\"\n\t\"sync\"\n)\n\nvar (\n\tErrKeyReused         = errors.New(\"idempotency key reused with a different request\")\n\tErrInProgress        = errors.New(\"a request with this idempotency key is still in progress\")\n\tErrInsufficientFunds = errors.New(\"insufficient funds\")\n)\n\n// Response is what the handler sent for a key; a repeat gets exactly the same.\ntype Response struct {\n\tStatus int\n\tBody   []byte\n}\n\ntype entry struct {\n\tfingerprint [32]byte\n\tdone        bool\n\tresp        Response\n}\n\n// Store remembers, for each key, the request fingerprint and the response.\ntype Store struct {\n\tmu   sync.Mutex\n\tkeys map[string]*entry\n}\n\nfunc NewStore() *Store { return &Store{keys: make(map[string]*entry)} }\n\n// Do runs fn at most once per key. The key is claimed atomically, under the same lock\n// as the lookup, so two concurrent calls cannot both decide that the key is new.\nfunc (s *Store) Do(key string, fingerprint [32]byte, fn func() (Response, error)) (Response, error) {\n\ts.mu.Lock()\n\tif e, ok := s.keys[key]; ok {\n\t\tdefer s.mu.Unlock()\n\t\tswitch {\n\t\tcase e.fingerprint != fingerprint:\n\t\t\treturn Response{}, ErrKeyReused\n\t\tcase !e.done:\n\t\t\treturn Response{}, ErrInProgress\n\t\tdefault:\n\t\t\treturn e.resp, nil\n\t\t}\n\t}\n\te := &entry{fingerprint: fingerprint}\n\ts.keys[key] = e\n\ts.mu.Unlock()\n\n\tresp, err := fn() // never under the lock: fn is slow, and other keys must not wait for it\n\n\ts.mu.Lock()\n\tdefer s.mu.Unlock()\n\tif err != nil {\n\t\tdelete(s.keys, key) // nothing to replay: release the key so that a retry runs fn again\n\t\treturn Response{}, err\n\t}\n\te.resp, e.done = resp, true\n\treturn resp, nil\n}\n\n// Transferer moves money; it is the ledger of week 7 reduced to one method.\ntype Transferer interface {\n\tTransfer(ctx context.Context, from, to string, amount int64) error\n}\n\ntype transferRequest struct {\n\tFrom   string `json:\"from\"`\n\tTo     string `json:\"to\"`\n\tAmount int64  `json:\"amount\"`\n}\n\nfunc jsonResponse(status int, v any) Response {\n\tbody, _ := json.Marshal(v)\n\treturn Response{Status: status, Body: body}\n}\n\nfunc write(w http.ResponseWriter, r Response) {\n\tw.Header().Set(\"Content-Type\", \"application/json\")\n\tw.WriteHeader(r.Status)\n\tw.Write(r.Body)\n}\n\n// Handler serves POST /transfers with an Idempotency-Key header.\nfunc Handler(store *Store, ledger Transferer) http.Handler {\n\treturn http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {\n\t\tkey := r.Header.Get(\"Idempotency-Key\")\n\t\tif key == \"\" {\n\t\t\twrite(w, jsonResponse(http.StatusBadRequest, map[string]string{\"error\": \"Idempotency-Key header is required\"}))\n\t\t\treturn\n\t\t}\n\t\tvar req transferRequest\n\t\tdec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))\n\t\tdec.DisallowUnknownFields()\n\t\t// One JSON object and nothing after it: \"{...} garbage\" or a second object is invalid too.\n\t\t// Checked before Do, so a bad request neither runs the transfer nor uses up the key.\n\t\tif err := dec.Decode(&req); err != nil || dec.Decode(&struct{}{}) != io.EOF {\n\t\t\twrite(w, jsonResponse(http.StatusBadRequest, map[string]string{\"error\": \"invalid JSON body\"}))\n\t\t\treturn\n\t\t}\n\t\t// Fingerprint of the decoded request, not of the raw bytes: the same JSON with\n\t\t// other spacing or field order is the same request.\n\t\tcanonical, _ := json.Marshal(req)\n\t\tfingerprint := sha256.Sum256(canonical)\n\n\t\tresp, err := store.Do(key, fingerprint, func() (Response, error) {\n\t\t\terr := ledger.Transfer(r.Context(), req.From, req.To, req.Amount)\n\t\t\tswitch {\n\t\t\tcase err == nil:\n\t\t\t\treturn jsonResponse(http.StatusCreated, map[string]string{\"status\": \"done\"}), nil\n\t\t\tcase errors.Is(err, ErrInsufficientFunds):\n\t\t\t\t// A business outcome: stored, so a repeat gets the same answer.\n\t\t\t\treturn jsonResponse(http.StatusConflict, map[string]string{\"error\": \"insufficient funds\"}), nil\n\t\t\tdefault:\n\t\t\t\treturn Response{}, err // an infrastructure failure: not stored\n\t\t\t}\n\t\t})\n\t\tswitch {\n\t\tcase errors.Is(err, ErrKeyReused):\n\t\t\twrite(w, jsonResponse(http.StatusUnprocessableEntity, map[string]string{\"error\": ErrKeyReused.Error()}))\n\t\tcase errors.Is(err, ErrInProgress):\n\t\t\tw.Header().Set(\"Retry-After\", \"1\")\n\t\t\twrite(w, jsonResponse(http.StatusConflict, map[string]string{\"error\": ErrInProgress.Error()}))\n\t\tcase err != nil:\n\t\t\twrite(w, jsonResponse(http.StatusInternalServerError, map[string]string{\"error\": http.StatusText(http.StatusInternalServerError)}))\n\t\tdefault:\n\t\t\twrite(w, resp)\n\t\t}\n\t})\n}"
      }
    }
  },
  {
    "id": "p-reconcile",
    "code": "W8-3",
    "week": 8,
    "title": "Сверка ledger: снимок одного момента и отчёт о расхождениях",
    "titleEN": "Ledger reconciliation: a consistent snapshot and a report",
    "goalRU": "Найти расхождения между хранимыми балансами и проводками двойной записи по снимку одного момента и ничего не исправить: сверка только сообщает, а исправляет человек или корректирующая проводка.",
    "contractRU": [
      "Entry{TransferID, Account string; Amount int64} — одна проводка. Transfer дан в заготовке: пишет −amount на счёт списания и +amount на счёт зачисления и меняет хранимые балансы под одной блокировкой.",
      "Snapshot() — балансы и проводки одного момента: копия под одной блокировкой, глубокая — изменение map или среза снимка не меняет журнал.",
      "Reconcile(s) находит счёт, у которого хранимый баланс не равен сумме его проводок, — Mismatch с обоими числами; счёт с проводками, но без строки баланса, — расхождение со Stored = 0.",
      "Перевод, чьи проводки в сумме не дают 0, — его ID в Unbalanced.",
      "Сверка только сообщает: не меняет ни снимок, ни журнал. Mismatches — по возрастанию счёта, Unbalanced — по возрастанию ID; чистый журнал — отчёт без элементов.",
      "Тест гоняет переводы в 8 горутинах и сверку параллельно под -race: ни одного ложного расхождения."
    ],
    "contractEN": [
      "Entry{TransferID, Account string; Amount int64} is one line. Transfer is given in the starter: it writes −amount to the debited account and +amount to the credited one and updates the stored balances under one lock.",
      "Snapshot() returns balances and entries of one moment: a copy made under one lock, and a deep one — changing the snapshot's map or slice does not change the ledger.",
      "Reconcile(s) finds an account whose stored balance differs from the sum of its entries — a Mismatch with both numbers; an account with entries but no balance row is a mismatch with Stored = 0.",
      "A transfer whose entries do not add up to 0 — its ID goes to Unbalanced.",
      "Reconciliation only reports: it changes neither the snapshot nor the ledger. Mismatches are sorted by account, Unbalanced by ID; a clean ledger gives a report without items.",
      "The test runs transfers in 8 goroutines and reconciliation alongside them under -race: not a single false mismatch."
    ],
    "planTasks": [
      "w8-sat-7"
    ],
    "links": [
      "c50",
      "c49",
      "q41"
    ],
    "refs": [
      {
        "t": "PostgreSQL: Transaction Isolation",
        "u": "https://www.postgresql.org/docs/current/transaction-iso.html"
      },
      {
        "t": "maps: Clone",
        "u": "https://pkg.go.dev/maps#Clone"
      }
    ],
    "hints": [
      "Snapshot: одна пара Lock/Unlock на обе копии. maps.Clone и slices.Clone дают копии, которые не делят память с журналом; в Entry нет указателей, поэтому копии элементов достаточно.",
      "Reconcile: один проход по проводкам и две map — сумма по счёту и сумма по переводу.",
      "Счета для сравнения — объединение ключей обеих map: иначе счёт без строки баланса потеряется. Отсутствующий ключ map даёт 0 — это и есть Stored = 0.",
      "Порядок обхода map не определён: собери ключи и отсортируй — slices.Sorted(maps.Keys(m)).",
      "Отчёт собирай через append в nil-срезы: make с длиной вместо ёмкости даёт пустые элементы в начале."
    ],
    "talkEN": "Reconciliation compares two records of the same money: the stored balances and the double-entry lines. It works on a snapshot that copies both under one lock, so no transfer falls between them; two separate reads would show a transfer in the entries but not in the balances and report a mismatch that does not exist. The copy is deep, so nobody changes the ledger through it. One pass over the entries sums them per account and per transfer: an account whose stored balance differs from its sum is a mismatch, and a transfer whose lines do not add up to zero is unbalanced. An account with lines but no balance row counts as stored zero. The report is sorted, and reconciliation never fixes anything: a mismatch is corrected by a person or a correcting entry, not by a silent overwrite. In PostgreSQL the same rule means one REPEATABLE READ transaction, not two queries under READ COMMITTED.",
    "invariantsRU": [
      "Балансы и проводки копируются под одним `l.mu` — одна пара `Lock`/`Unlock`.",
      "Снимок не делит память с журналом: `maps.Clone` и `slices.Clone`.",
      "`Reconcile` только сообщает: счета — объединение ключей, отчёт отсортирован, чистый журнал — без элементов."
    ],
    "pitfalls": [
      "Балансы и проводки под двумя отдельными Lock → перевод проскакивает между ними, и сверка сообщает расхождение, которого нет.",
      "Копия проводок после Unlock → гонка с append в Transfer; -race её видит.",
      "Snapshot отдаёт внутренние map или срез → вызывающий меняет журнал через снимок.",
      "Счета только из балансов → счёт с проводками без строки баланса не попадает в отчёт.",
      "Reconcile «чинит» баланс → расхождение исчезает вместе с уликой.",
      "Проверка только stored > sum → лишние деньги на балансе видны, недостача — нет."
    ],
    "followUps": [
      "Журнал в PostgreSQL: как получить согласованный снимок — одна транзакция REPEATABLE READ против двух запросов в READ COMMITTED (c49)?",
      "Миллионы проводок: сверять всё каждый раз или считать обороты за день и сверять только счета, которые менялись?",
      "Расхождение найдено — почему его исправляют корректирующей проводкой, а не UPDATE баланса?",
      "Snapshot держит блокировку, пока копирует: чем это мешает переводам на большом журнале и что с этим делать?"
    ],
    "fixture": "docs/verification/fixtures/practice/reconcile",
    "files": {
      "starter": {
        "name": "reconcile.go",
        "code": "// Package reconcile: a practice task. Replace each TODO with your solution.\npackage reconcile\n\nimport (\n\t\"errors\"\n\t\"sync\"\n)\n\nvar (\n\tErrInvalidAmount = errors.New(\"amount must be positive\")\n\tErrSameAccount   = errors.New(\"same account\")\n)\n\n// Entry is one line of a transfer: −amount on the debited account, +amount on the credited one.\ntype Entry struct {\n\tTransferID, Account string\n\tAmount              int64\n}\n\n// Ledger keeps the stored balances and the entries; both change together under one lock.\ntype Ledger struct {\n\tmu       sync.Mutex\n\tbalances map[string]int64\n\tentries  []Entry\n}\n\nfunc New() *Ledger { return &Ledger{balances: map[string]int64{}} }\n\n// Transfer writes two entries and updates both balances in one step. There is no funds\n// check: the task is about reconciliation, not about overdrafts.\nfunc (l *Ledger) Transfer(id, from, to string, amount int64) error {\n\tif amount <= 0 {\n\t\treturn ErrInvalidAmount\n\t}\n\tif from == to {\n\t\treturn ErrSameAccount\n\t}\n\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n\tl.entries = append(l.entries, Entry{id, from, -amount}, Entry{id, to, amount})\n\tl.balances[from] -= amount\n\tl.balances[to] += amount\n\treturn nil\n}\n\n// Snapshot is a consistent copy of the ledger: balances and entries of the same moment.\ntype Snapshot struct {\n\tBalances map[string]int64\n\tEntries  []Entry\n}\n\n// Snapshot returns balances and entries of one moment. Changing the snapshot must not change the ledger.\nfunc (l *Ledger) Snapshot() Snapshot {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Mismatch is an account whose stored balance differs from the sum of its entries.\ntype Mismatch struct {\n\tAccount             string\n\tStored, FromEntries int64\n}\n\n// Report lists mismatches by account and unbalanced transfers by ID; a clean ledger gives no items.\ntype Report struct {\n\tMismatches []Mismatch\n\tUnbalanced []string\n}\n\n// Reconcile reports, and never fixes:\n//   - an account whose stored balance is not the sum of its entries (an account with entries but no\n//     balance row has stored 0);\n//   - a transfer whose entries do not add up to 0.\n//\n// Mismatches are sorted by account, unbalanced transfers by ID.\nfunc Reconcile(s Snapshot) Report {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "reconcile_test.go",
        "code": "package reconcile\n\nimport (\n\t\"fmt\"\n\t\"reflect\"\n\t\"sync\"\n\t\"testing\"\n)\n\nfunc cleanLedger(t *testing.T) *Ledger {\n\tt.Helper()\n\tl := New()\n\taccounts := []string{\"A\", \"B\", \"C\", \"D\", \"E\"}\n\tfor i := range 50 {\n\t\tfrom, to := accounts[i%5], accounts[(i*3+1)%5]\n\t\tif from == to {\n\t\t\tto = accounts[(i+1)%5]\n\t\t}\n\t\tif err := l.Transfer(fmt.Sprintf(\"t%02d\", i), from, to, int64(i+1)*100); err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\t}\n\treturn l\n}\n\nfunc empty(r Report) bool { return len(r.Mismatches) == 0 && len(r.Unbalanced) == 0 }\n\nfunc TestCleanLedger(t *testing.T) {\n\tif r := Reconcile(cleanLedger(t).Snapshot()); !empty(r) {\n\t\tt.Fatalf(\"a clean ledger reported %+v, want no items\", r)\n\t}\n\tif r := Reconcile(New().Snapshot()); !empty(r) {\n\t\tt.Fatalf(\"an empty ledger reported %+v, want no items\", r)\n\t}\n}\n\nfunc TestDrift(t *testing.T) {\n\tl := cleanLedger(t)\n\tl.mu.Lock()\n\ta, b := l.balances[\"A\"], l.balances[\"B\"]\n\tl.balances[\"A\"] += 5\n\tl.balances[\"B\"] -= 3\n\tl.mu.Unlock()\n\tgot := Reconcile(l.Snapshot())\n\twant := []Mismatch{{\"A\", a + 5, a}, {\"B\", b - 3, b}}\n\tif !reflect.DeepEqual(got.Mismatches, want) || len(got.Unbalanced) != 0 {\n\t\tt.Fatalf(\"drift of +5 on A and −3 on B: got %+v, want mismatches %+v\", got, want)\n\t}\n}\n\nfunc TestUnbalancedTransfer(t *testing.T) {\n\tl := cleanLedger(t)\n\tl.mu.Lock()\n\tl.entries = append(l.entries, Entry{\"t99\", \"A\", -70}) // the debit without its credit\n\tl.balances[\"A\"] -= 70\n\tl.mu.Unlock()\n\tgot := Reconcile(l.Snapshot())\n\tif !reflect.DeepEqual(got.Unbalanced, []string{\"t99\"}) || len(got.Mismatches) != 0 {\n\t\tt.Fatalf(\"a transfer of one entry: got %+v, want Unbalanced [t99] and no mismatches\", got)\n\t}\n}\n\nfunc TestAccountWithoutBalanceRow(t *testing.T) {\n\tl := cleanLedger(t)\n\tl.mu.Lock()\n\tc := l.balances[\"C\"]\n\tdelete(l.balances, \"C\")\n\tl.mu.Unlock()\n\tgot := Reconcile(l.Snapshot())\n\texp := []Mismatch{{\"C\", 0, c}}\n\tif !reflect.DeepEqual(got.Mismatches, exp) {\n\t\tt.Fatalf(\"entries of C without its balance row: got %+v, want %+v\", got.Mismatches, exp)\n\t}\n}\n\nfunc TestSortedReport(t *testing.T) {\n\tl := New()\n\tfor i, a := range []string{\"F\", \"B\", \"E\", \"A\", \"D\", \"C\"} {\n\t\tif err := l.Transfer(fmt.Sprintf(\"x%d\", i), a, \"Z\", 10); err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\t}\n\tl.mu.Lock()\n\tfor _, a := range []string{\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"} {\n\t\tl.balances[a]++\n\t}\n\tvar wantUnbalanced []string\n\tfor i := 20; i >= 1; i-- { // single credits without debits, added in reverse order\n\t\tl.entries = append(l.entries, Entry{fmt.Sprintf(\"u%02d\", i), \"Z\", 1})\n\t\tl.balances[\"Z\"]++\n\t\twantUnbalanced = append([]string{fmt.Sprintf(\"u%02d\", i)}, wantUnbalanced...)\n\t}\n\tl.mu.Unlock()\n\tgot := Reconcile(l.Snapshot())\n\tvar accounts []string\n\tfor _, m := range got.Mismatches {\n\t\taccounts = append(accounts, m.Account)\n\t}\n\tif fmt.Sprint(accounts) != \"[A B C D E F]\" || !reflect.DeepEqual(got.Unbalanced, wantUnbalanced) {\n\t\tt.Fatalf(\"report order: mismatches %v, unbalanced %v; want accounts and transfer IDs sorted\", accounts, got.Unbalanced)\n\t}\n}\n\nfunc TestSnapshotIsACopy(t *testing.T) {\n\tl := cleanLedger(t)\n\ts := l.Snapshot()\n\ts.Balances[\"A\"] += 1000\n\ts.Entries[0].Amount = 1\n\ts.Entries = append(s.Entries[:1], Entry{\"evil\", \"A\", 5})\n\tif r := Reconcile(l.Snapshot()); !empty(r) {\n\t\tt.Fatalf(\"changing a snapshot changed the ledger: %+v\", r)\n\t}\n}\n\nfunc TestReconcileDoesNotFix(t *testing.T) {\n\tl := cleanLedger(t)\n\tl.mu.Lock()\n\tl.balances[\"D\"] += 7\n\tl.mu.Unlock()\n\ts := l.Snapshot()\n\tbefore := fmt.Sprint(s.Balances)\n\tfirst := Reconcile(s)\n\tif after := fmt.Sprint(s.Balances); after != before {\n\t\tt.Fatalf(\"Reconcile changed the snapshot: %s → %s\", before, after)\n\t}\n\tif second := Reconcile(l.Snapshot()); !reflect.DeepEqual(first, second) || len(second.Mismatches) != 1 {\n\t\tt.Fatalf(\"Reconcile must report, not fix: first %+v, second %+v\", first, second)\n\t}\n}\n\n// Transfers and reconciliations at the same time: a snapshot of one moment never shows a false mismatch.\n// A snapshot taken under two locks fails here most of the time, not always: the test needs a transfer\n// to slip in between them.\nfunc TestConcurrentReconcile(t *testing.T) {\n\tl := New()\n\taccounts := []string{\"A\", \"B\", \"C\", \"D\", \"E\", \"F\"}\n\tvar wg sync.WaitGroup\n\tfor g := range 8 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor i := range 1000 {\n\t\t\t\tfrom, to := accounts[(g+i)%6], accounts[(g+i+1)%6]\n\t\t\t\tif err := l.Transfer(fmt.Sprintf(\"g%d-%d\", g, i), from, to, int64(i%7+1)); err != nil {\n\t\t\t\t\tt.Error(err)\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t}\n\tdone := make(chan struct{})\n\tgo func() { wg.Wait(); close(done) }()\n\tfor checks := 0; ; checks++ {\n\t\tif r := Reconcile(l.Snapshot()); !empty(r) {\n\t\t\tt.Fatalf(\"check %d: %+v — balances and entries are not of one moment\", checks, r)\n\t\t}\n\t\tselect {\n\t\tcase <-done:\n\t\t\tif checks >= 100 {\n\t\t\t\treturn\n\t\t\t}\n\t\tdefault:\n\t\t}\n\t}\n}"
      },
      "solution": {
        "name": "reconcile.go",
        "code": "// Package reconcile is the reference solution for a practice task: a double-entry\n// ledger in memory and a reconciliation that compares stored balances with the entries.\npackage reconcile\n\nimport (\n\t\"errors\"\n\t\"maps\"\n\t\"slices\"\n\t\"sync\"\n)\n\nvar (\n\tErrInvalidAmount = errors.New(\"amount must be positive\")\n\tErrSameAccount   = errors.New(\"same account\")\n)\n\n// Entry is one line of a transfer: −amount on the debited account, +amount on the credited one.\ntype Entry struct {\n\tTransferID, Account string\n\tAmount              int64\n}\n\n// Ledger keeps the stored balances and the entries; both change together under one lock.\ntype Ledger struct {\n\tmu       sync.Mutex\n\tbalances map[string]int64\n\tentries  []Entry\n}\n\nfunc New() *Ledger { return &Ledger{balances: map[string]int64{}} }\n\n// Transfer writes two entries and updates both balances in one step. There is no funds\n// check: the task is about reconciliation, not about overdrafts.\nfunc (l *Ledger) Transfer(id, from, to string, amount int64) error {\n\tif amount <= 0 {\n\t\treturn ErrInvalidAmount\n\t}\n\tif from == to {\n\t\treturn ErrSameAccount\n\t}\n\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n\tl.entries = append(l.entries, Entry{id, from, -amount}, Entry{id, to, amount})\n\tl.balances[from] -= amount\n\tl.balances[to] += amount\n\treturn nil\n}\n\n// Snapshot is a consistent copy of the ledger: balances and entries of the same moment.\ntype Snapshot struct {\n\tBalances map[string]int64\n\tEntries  []Entry\n}\n\n// Snapshot copies balances and entries under one lock, so no transfer falls between them,\n// and copies deeply, so the caller cannot change the ledger through it.\nfunc (l *Ledger) Snapshot() Snapshot {\n\tl.mu.Lock()\n\tdefer l.mu.Unlock()\n\treturn Snapshot{Balances: maps.Clone(l.balances), Entries: slices.Clone(l.entries)}\n}\n\n// Mismatch is an account whose stored balance differs from the sum of its entries.\ntype Mismatch struct {\n\tAccount             string\n\tStored, FromEntries int64\n}\n\n// Report lists mismatches by account and unbalanced transfers by ID; a clean ledger gives no items.\ntype Report struct {\n\tMismatches []Mismatch\n\tUnbalanced []string\n}\n\n// Reconcile compares the snapshot with itself: it reports and never fixes.\nfunc Reconcile(s Snapshot) Report {\n\tfromEntries := map[string]int64{}\n\tperTransfer := map[string]int64{}\n\tfor _, e := range s.Entries {\n\t\tfromEntries[e.Account] += e.Amount\n\t\tperTransfer[e.TransferID] += e.Amount\n\t}\n\t// An account with entries but no balance row counts as stored 0.\n\taccounts := slices.Collect(maps.Keys(fromEntries))\n\tfor a := range s.Balances {\n\t\tif _, ok := fromEntries[a]; !ok {\n\t\t\taccounts = append(accounts, a)\n\t\t}\n\t}\n\tslices.Sort(accounts)\n\n\tvar r Report\n\tfor _, a := range accounts {\n\t\tif stored, sum := s.Balances[a], fromEntries[a]; stored != sum {\n\t\t\tr.Mismatches = append(r.Mismatches, Mismatch{Account: a, Stored: stored, FromEntries: sum})\n\t\t}\n\t}\n\tfor _, id := range slices.Sorted(maps.Keys(perTransfer)) {\n\t\tif perTransfer[id] != 0 {\n\t\t\tr.Unbalanced = append(r.Unbalanced, id)\n\t\t}\n\t}\n\treturn r\n}"
      }
    }
  },
  {
    "id": "p-quotebook",
    "code": "W8-4",
    "week": 8,
    "title": "Котировка целиком: atomic.Pointer и OnceValue",
    "titleEN": "A quote as a whole: atomic.Pointer and OnceValue",
    "goalRU": "Хранить котировку {Bid, Ask} так, чтобы читатель без блокировки видел её целиком — старую или новую, но не смесь, — не принимать перекрёстную котировку и вычислять запасную один раз, при первом обращении.",
    "contractRU": [
      "Quote{Bid, Ask} — цены в минорных единицах. NewBook(q, fallback) — книга с котировкой q; Load() возвращает текущую котировку.",
      "Update(q) заменяет котировку целиком: читатель видит старую или новую, никогда Bid одной и Ask другой. Load и Update безопасны из многих горутин.",
      "Update с Bid > Ask возвращает ErrCrossed, котировка остаётся прежней; Bid == Ask — допустимая котировка.",
      "Сохранённая котировка не меняется: если вызывающий потом изменит свою переменную, книга этого не увидит.",
      "Fallback() возвращает запасную котировку: fallback вызывается один раз — при первом Fallback(), а не в NewBook, — даже если Fallback зовут много горутин сразу."
    ],
    "contractEN": [
      "Quote{Bid, Ask} holds prices in minor units. NewBook(q, fallback) returns a book with the quote q; Load() returns the current quote.",
      "Update(q) replaces the quote as a whole: a reader sees the old one or the new one, never the bid of one and the ask of another. Load and Update are safe from many goroutines.",
      "Update with Bid > Ask returns ErrCrossed and keeps the old quote; Bid == Ask is a valid quote.",
      "A stored quote never changes: if the caller later changes its variable, the book does not see it.",
      "Fallback() returns the fallback quote: fallback is called once, on the first Fallback() and not in NewBook, even when many goroutines call Fallback at once."
    ],
    "planTasks": [
      "w8-sat-8"
    ],
    "links": [
      "c20",
      "c2",
      "c22",
      "c74"
    ],
    "refs": [
      {
        "t": "sync/atomic: Pointer",
        "u": "https://pkg.go.dev/sync/atomic#Pointer"
      },
      {
        "t": "sync: OnceValue",
        "u": "https://pkg.go.dev/sync#OnceValue"
      }
    ],
    "hints": [
      "Два поля atomic.Int64 атомарны по отдельности, но не вместе: между чтением одного и другого может пройти Update.",
      "Неизменяемое значение и указатель на него: Update создаёт новую Quote и меняет указатель одним Store, а старую никто не трогает.",
      "atomic.Pointer[Quote] — типизированная обёртка: Load() возвращает *Quote, Store(&q) кладёт новый указатель.",
      "Параметр q в Update — уже копия со своим адресом: Store(&q) сохраняет именно её.",
      "sync.OnceValue(f) возвращает функцию, которая вызывает f один раз и дальше отдаёт тот же результат."
    ],
    "talkEN": "A quote is two numbers that must stay consistent: the bid never above the ask. Two atomic integers are each safe, but a reader can load the bid of one update and the ask of the next, so the pair is not atomic. Instead I treat a quote as an immutable value: Update builds a new one, checks it, and publishes it with a single Store on an atomic.Pointer. A reader loads the pointer once and gets either the old quote or the new one, never a mix, and nobody writes to a quote after it is published. The rule that the bid must not exceed the ask is checked before the Store, so a crossed quote never becomes visible. The fallback quote is computed lazily with sync.OnceValue: the first caller runs the function, the others wait and get the same result. A mutex would also work; atomic.Pointer pays off when reads vastly outnumber writes.",
    "invariantsRU": [
      "Котировка после `Store` не меняется: `Update` кладёт новое значение, а не пишет в старое.",
      "Один `Load` указателя — одна согласованная котировка; проверка `Bid > Ask` — до `Store`.",
      "`fallback` — через `sync.OnceValue`: вызывается при первом `Fallback()`, а не в `NewBook`."
    ],
    "pitfalls": [
      "Два поля atomic.Int64 → читатель видит Bid одной котировки и Ask другой: каждое поле атомарно, пара — нет.",
      "Обычный указатель без atomic → гонка данных (-race).",
      "Проверка Bid > Ask с >= → отвергнута допустимая котировка с Bid == Ask.",
      "fallback() прямо в NewBook → запасная котировка считается, даже если не понадобится; без OnceValue — считается при каждом вызове."
    ],
    "followUps": [
      "Читателей мало, а Update приходит редко — что проще: atomic.Pointer, RWMutex или горутина-владелец с каналом? Что выберешь и почему?",
      "Новую котировку нужно вычислить из текущей — сдвинуть обе цены на шаг. Почему Load и Store здесь снова гонка и как поможет цикл CompareAndSwap, как в С1?",
      "fallback может вернуть ошибку: sync.OnceValues запомнит её навсегда. Когда это нормально, а когда нужен повтор (В4)?"
    ],
    "katas": [
      "s4-1"
    ],
    "fixture": "docs/verification/fixtures/practice/quotebook",
    "files": {
      "starter": {
        "name": "quotebook.go",
        "code": "// Package quotebook: a practice task. Replace each TODO with your solution.\npackage quotebook\n\nimport \"errors\"\n\n// Quote is a bid and an ask in minor units.\ntype Quote struct {\n\tBid, Ask int64\n}\n\n// ErrCrossed means a quote whose bid is above its ask.\nvar ErrCrossed = errors.New(\"bid above ask\")\n\n// Book keeps the current quote. Load and Update are safe from many goroutines.\ntype Book struct {\n\t// TODO: fields\n}\n\n// NewBook returns a book with the quote q. fallback is called once, on the first call of\n// Fallback, not here.\nfunc NewBook(q Quote, fallback func() Quote) *Book {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Load returns the current quote: Bid and Ask come from one Update, never half of one quote and\n// half of another.\nfunc (b *Book) Load() Quote {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Update replaces the whole quote. A quote with Bid > Ask returns ErrCrossed, and the book keeps\n// the old one.\nfunc (b *Book) Update(q Quote) error {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Fallback returns the fallback quote, computing it on the first call only, even when many\n// goroutines call it at once.\nfunc (b *Book) Fallback() Quote {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "quotebook_test.go",
        "code": "package quotebook\n\nimport (\n\t\"errors\"\n\t\"sync\"\n\t\"sync/atomic\"\n\t\"testing\"\n)\n\nfunc noFallback() Quote { panic(\"Fallback is not used in this test\") }\n\n// A feed flips between two valid quotes while a reader checks on every Load that it got one of\n// them. Fields stored separately let the reader see Bid of one quote and Ask of the other.\nfunc TestReadersNeverSeeAMix(t *testing.T) {\n\tb := NewBook(Quote{100, 101}, noFallback)\n\tstop := make(chan struct{})\n\tvar wg sync.WaitGroup\n\twg.Add(1)\n\tgo func() {\n\t\tdefer wg.Done()\n\t\tfor i := 0; ; i++ {\n\t\t\tselect {\n\t\t\tcase <-stop:\n\t\t\t\treturn\n\t\t\tdefault:\n\t\t\t}\n\t\t\tq := Quote{100, 101}\n\t\t\tif i%2 == 0 {\n\t\t\t\tq = Quote{200, 201}\n\t\t\t}\n\t\t\tif err := b.Update(q); err != nil {\n\t\t\t\tt.Errorf(\"Update(%+v) = %v\", q, err)\n\t\t\t\treturn\n\t\t\t}\n\t\t}\n\t}()\n\tbad := 0\n\tvar example Quote\n\tfor range 200_000 {\n\t\tif q := b.Load(); q != (Quote{100, 101}) && q != (Quote{200, 201}) {\n\t\t\tbad++\n\t\t\texample = q\n\t\t}\n\t}\n\tclose(stop)\n\twg.Wait()\n\tif bad > 0 {\n\t\tt.Fatalf(\"%d reads saw a quote that was never stored, for example %+v: half of one quote and half of another\", bad, example)\n\t}\n}\n\nfunc TestUpdateRejectsCrossedQuote(t *testing.T) {\n\tb := NewBook(Quote{100, 101}, noFallback)\n\tif err := b.Update(Quote{105, 103}); !errors.Is(err, ErrCrossed) {\n\t\tt.Fatalf(\"Update({105 103}) = %v, want ErrCrossed\", err)\n\t}\n\tif got := b.Load(); got != (Quote{100, 101}) {\n\t\tt.Fatalf(\"after a rejected Update Load() = %+v, want {100 101}\", got)\n\t}\n\tif err := b.Update(Quote{102, 102}); err != nil {\n\t\tt.Fatalf(\"Update({102 102}) = %v: a bid equal to the ask is a valid quote\", err)\n\t}\n\tif got := b.Load(); got != (Quote{102, 102}) {\n\t\tt.Fatalf(\"Load() = %+v, want {102 102}\", got)\n\t}\n}\n\n// The quote passed to Update is copied: changing the caller's variable later does not change the book.\nfunc TestUpdateKeepsItsOwnCopy(t *testing.T) {\n\tb := NewBook(Quote{100, 101}, noFallback)\n\tq := Quote{110, 111}\n\tif err := b.Update(q); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tq.Bid = 999\n\tif got := b.Load(); got != (Quote{110, 111}) {\n\t\tt.Fatalf(\"Load() = %+v after the caller changed its variable, want {110 111}\", got)\n\t}\n}\n\nfunc TestFallbackOnceOnFirstUse(t *testing.T) {\n\tvar calls atomic.Int32\n\tb := NewBook(Quote{100, 101}, func() Quote {\n\t\tcalls.Add(1)\n\t\treturn Quote{9_950, 10_050}\n\t})\n\tif n := calls.Load(); n != 0 {\n\t\tt.Fatalf(\"NewBook called the fallback %d times: it must wait for the first Fallback()\", n)\n\t}\n\tvar wg sync.WaitGroup\n\tfor range 50 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tif got := b.Fallback(); got != (Quote{9_950, 10_050}) {\n\t\t\t\tt.Errorf(\"Fallback() = %+v\", got)\n\t\t\t}\n\t\t}()\n\t}\n\twg.Wait()\n\tif n := calls.Load(); n != 1 {\n\t\tt.Fatalf(\"the fallback was computed %d times by 50 goroutines, want once\", n)\n\t}\n}"
      },
      "solution": {
        "name": "quotebook.go",
        "code": "// Package quotebook is the reference solution for a practice task: a quote replaced as a whole with\n// atomic.Pointer, so a reader never sees half of one quote and half of another, and a fallback\n// quote computed once with sync.OnceValue.\npackage quotebook\n\nimport (\n\t\"errors\"\n\t\"sync\"\n\t\"sync/atomic\"\n)\n\n// Quote is a bid and an ask in minor units. It is never changed after Update stores it: readers\n// keep the pointer they loaded.\ntype Quote struct {\n\tBid, Ask int64\n}\n\n// ErrCrossed means a quote whose bid is above its ask.\nvar ErrCrossed = errors.New(\"bid above ask\")\n\n// Book keeps the current quote. Load and Update are safe from many goroutines.\ntype Book struct {\n\tcur      atomic.Pointer[Quote]\n\tfallback func() Quote\n}\n\n// NewBook returns a book with the quote q. fallback is called once, on the first call of\n// Fallback, not here.\nfunc NewBook(q Quote, fallback func() Quote) *Book {\n\tb := &Book{fallback: sync.OnceValue(fallback)}\n\tb.cur.Store(&q)\n\treturn b\n}\n\n// Load returns the current quote: Bid and Ask come from one Update.\nfunc (b *Book) Load() Quote { return *b.cur.Load() }\n\n// Update replaces the whole quote. A crossed quote is rejected and the book keeps the old one.\nfunc (b *Book) Update(q Quote) error {\n\tif q.Bid > q.Ask {\n\t\treturn ErrCrossed\n\t}\n\tb.cur.Store(&q)\n\treturn nil\n}\n\n// Fallback returns the fallback quote, computing it on the first call only.\nfunc (b *Book) Fallback() Quote { return b.fallback() }"
      }
    }
  },
  {
    "id": "p-withtx",
    "code": "W8-5",
    "week": 8,
    "goMin": "1.25",
    "title": "WithTx: одна транзакция — Commit, Rollback и паника",
    "titleEN": "WithTx: one transaction — Commit, Rollback and a panic",
    "goalRU": "Написать обёртку транзакции на database/sql: успех — Commit, ошибка или паника — Rollback, ошибка Commit не теряется, а все запросы работы идут через tx, а не через пул.",
    "contractRU": [
      "WithTx(ctx, db, fn) открывает транзакцию BeginTx и передаёт её в fn. fn вернула nil — Commit; если Commit не прошёл, вернуть его ошибку так, чтобы errors.Is её находил.",
      "fn вернула ошибку — Rollback, и вызывающий получает ту же ошибку: errors.Is находит её.",
      "fn запаниковала — Rollback, и паника идёт дальше к вызывающему; соединение возвращается в пул.",
      "Transfer(ctx, db, from, to, amount) — два UPDATE через WithTx: списание и зачисление; ошибка любого откатывает оба.",
      "Внутри fn — только методы tx. Запрос через db при пуле из одного соединения ждёт вечно: тест ловит это в testing/synctest, нужен Go 1.25+."
    ],
    "contractEN": [
      "WithTx(ctx, db, fn) begins a transaction with BeginTx and passes it to fn. If fn returns nil, it commits; if Commit fails, it returns that error so that errors.Is finds it.",
      "If fn returns an error, it rolls back and the caller gets the same error: errors.Is finds it.",
      "If fn panics, it rolls back and the panic goes on to the caller; the connection goes back to the pool.",
      "Transfer(ctx, db, from, to, amount) runs two UPDATEs through WithTx, a debit and a credit; an error in either rolls back both.",
      "Inside fn, only tx's methods. A statement through db with a pool of one connection waits forever: the test catches it in testing/synctest, Go 1.25+ is needed."
    ],
    "planTasks": [
      "w8-mon-3"
    ],
    "links": [
      "c47",
      "c67",
      "c50",
      "q18"
    ],
    "refs": [
      {
        "t": "database/sql: DB.BeginTx",
        "u": "https://pkg.go.dev/database/sql#DB.BeginTx"
      },
      {
        "t": "Go: Executing transactions",
        "u": "https://go.dev/doc/database/execute-transactions"
      }
    ],
    "hints": [
      "defer tx.Rollback() — сразу после BeginTx: после успешного Commit он ничего не делает (вернёт sql.ErrTxDone), а на любом другом пути — ошибке или панике — откатит транзакцию.",
      "Паника из fn проходит через defer сама: recover не нужен — Rollback в defer выполнится, пока паника идёт дальше.",
      "Ошибку Commit оборачивай через %w: fmt.Errorf(\"commit: %w\", err).",
      "В Transfer — tx.ExecContext(ctx, …), а не db: db возьмёт другое соединение, не увидит незакоммиченного и при пуле из одного будет ждать вечно."
    ],
    "talkEN": "WithTx begins a transaction and defers Rollback right away. That one line covers every way out: if the work returns an error, the deferred Rollback undoes it; if the work panics, the deferred call runs while the panic unwinds, so the connection goes back to the pool and the panic still reaches the caller. After a successful Commit, Rollback does nothing. I check the error of Commit, because a commit can fail too, for example when the connection drops, and then the caller must not report success: the outcome is unknown and has to be read again. Inside the closure every statement uses the transaction, never the pool: a statement on the pool takes a second connection, sees none of the uncommitted changes, and with a pool of one it waits forever.",
    "invariantsRU": [
      "`defer tx.Rollback()` — сразу после `BeginTx`: откат на любом пути, кроме успешного `Commit`.",
      "Ошибка `fn` и ошибка `Commit` доходят до вызывающего, `errors.Is` находит их.",
      "Внутри `fn` все запросы — через `tx`: пул не видит изменений до `Commit`."
    ],
    "pitfalls": [
      "Нет defer tx.Rollback() → после ошибки или паники транзакция остаётся открытой, соединение не возвращается в пул.",
      "tx.Commit() без проверки ошибки → вызывающий считает перевод сделанным, хотя Commit не прошёл.",
      "Зачисление через db.ExecContext → запрос идёт мимо транзакции, на другом соединении; с пулом из одного — взаимная блокировка.",
      "Commit и при ошибке fn → в базе остаётся половина перевода."
    ],
    "followUps": [
      "Транзакция в context, как txctx в банке Pinkponies, против замыкания: что удобнее, когда работу делают несколько репозиториев, и чем за это платим (c67)?",
      "Как передать в WithTx уровень изоляции — sql.TxOptions{Isolation: sql.LevelSerializable} — и что тогда нужно вызывающему (следующая задача)?",
      "Что вернёт Rollback после успешного Commit и почему его ошибку в defer можно не проверять?"
    ],
    "katas": [
      "d4-1"
    ],
    "note": "Нужен Go 1.25 или новее: тесты используют testing/synctest. Проверено на Go 1.27.3.",
    "fixture": "docs/verification/fixtures/practice-data/withtx",
    "files": {
      "starter": {
        "name": "withtx.go",
        "code": "// Package withtx: a practice task. Replace each TODO with your solution.\npackage withtx\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n)\n\n// WithTx runs fn in one transaction. If fn succeeds, it commits; if fn returns an error,\n// it rolls back and returns that error; if fn panics, it rolls back and the panic goes on\n// to the caller. A failed Commit is returned too. Inside fn, every statement runs on tx.\nfunc WithTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {\n\t// TODO\n\tpanic(\"not implemented\")\n}\n\n// Transfer moves amount from one account to the other in one transaction, through WithTx:\n//\n//\tUPDATE accounts SET balance = balance - $2 WHERE id = $1 -- from, amount\n//\tUPDATE accounts SET balance = balance + $2 WHERE id = $1 -- to, amount\nfunc Transfer(ctx context.Context, db *sql.DB, from, to string, amount int64) error {\n\t// TODO\n\tpanic(\"not implemented\")\n}"
      },
      "tests": {
        "name": "withtx_test.go",
        "code": "package withtx\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"strings\"\n\t\"sync\"\n\t\"testing\"\n\t\"testing/synctest\"\n)\n\nfunc ok(string, string, []any) fakeAnswer { return fakeAnswer{} }\n\nfunc kinds(ev []fakeEvent) string {\n\tout := \"\"\n\tfor _, e := range ev {\n\t\tout += fmt.Sprintf(\"%s/%d \", e.kind, e.tx)\n\t}\n\treturn out\n}\n\nfunc TestCommit(t *testing.T) {\n\tdb, f := newFakeDB(t, ok)\n\terr := WithTx(context.Background(), db, func(tx *sql.Tx) error {\n\t\t_, err := tx.Exec(`UPDATE accounts SET balance = 1`)\n\t\treturn err\n\t})\n\tif err != nil || kinds(f.log()) != \"begin/1 exec/1 commit/1 \" {\n\t\tt.Fatalf(\"success: %v, events %s, want begin, exec and commit in transaction 1\", err, kinds(f.log()))\n\t}\n\tif db.Stats().InUse != 0 {\n\t\tt.Fatal(\"the connection is still in use after WithTx returned\")\n\t}\n}\n\nfunc TestRollbackOnError(t *testing.T) {\n\tdb, f := newFakeDB(t, ok)\n\tboom := errors.New(\"insufficient funds\")\n\terr := WithTx(context.Background(), db, func(*sql.Tx) error { return boom })\n\tif !errors.Is(err, boom) || kinds(f.log()) != \"begin/1 rollback/1 \" || db.Stats().InUse != 0 {\n\t\tt.Fatalf(\"fn failed: %v, events %s, in use %d; want the same error, a rollback and a free connection\", err, kinds(f.log()), db.Stats().InUse)\n\t}\n}\n\nfunc TestRollbackOnPanic(t *testing.T) {\n\tdb, f := newFakeDB(t, ok)\n\tdefer func() {\n\t\tif r := recover(); r != \"bug\" {\n\t\t\tt.Fatalf(\"the panic must reach the caller, got %v\", r)\n\t\t}\n\t\tif kinds(f.log()) != \"begin/1 rollback/1 \" || db.Stats().InUse != 0 {\n\t\t\tt.Fatalf(\"after a panic: events %s, in use %d; want a rollback and a free connection\", kinds(f.log()), db.Stats().InUse)\n\t\t}\n\t}()\n\tWithTx(context.Background(), db, func(*sql.Tx) error { panic(\"bug\") })\n}\n\nfunc TestCommitError(t *testing.T) {\n\tdb, f := newFakeDB(t, ok)\n\tlost := errors.New(\"connection lost during commit\")\n\tf.commitErr = func(int) error { return lost }\n\tif err := WithTx(context.Background(), db, func(*sql.Tx) error { return nil }); !errors.Is(err, lost) {\n\t\tt.Fatalf(\"a failed Commit must be returned, got %v\", err)\n\t}\n}\n\nfunc TestTransferStaysInTheTransaction(t *testing.T) {\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tdb, f := newFakeDB(t, ok)\n\t\tdb.SetMaxOpenConns(1) // a statement through db while the transaction holds the only connection waits forever\n\t\tif err := Transfer(context.Background(), db, \"A\", \"B\", 300); err != nil {\n\t\t\tt.Fatal(err)\n\t\t}\n\t\tif got := kinds(f.log()); got != \"begin/1 exec/1 exec/1 commit/1 \" {\n\t\t\tt.Fatalf(\"events %s: both updates must run on tx\", got)\n\t\t}\n\t})\n}\n\nfunc TestTransferFailsAsAWhole(t *testing.T) {\n\tboom := errors.New(\"account B is closed\")\n\tdb, f := newFakeDB(t, func(kind, q string, _ []any) fakeAnswer {\n\t\tif strings.Contains(q, \"balance + \") {\n\t\t\treturn fakeAnswer{err: boom}\n\t\t}\n\t\treturn fakeAnswer{}\n\t})\n\terr := Transfer(context.Background(), db, \"A\", \"B\", 300)\n\tif !errors.Is(err, boom) || kinds(f.log()) != \"begin/1 exec/1 exec/1 rollback/1 \" {\n\t\tt.Fatalf(\"credit failed: %v, events %s; want the credit error and a rollback of the debit\", err, kinds(f.log()))\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "withtx.go",
        "code": "// Package withtx is the reference solution for the practice task: one transaction per call —\n// Commit when the work succeeds, Rollback on an error or a panic, and every statement on the transaction.\npackage withtx\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n)\n\n// WithTx runs fn in one transaction: Commit if fn succeeds, Rollback otherwise, also on panic.\nfunc WithTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {\n\ttx, err := db.BeginTx(ctx, nil)\n\tif err != nil {\n\t\treturn fmt.Errorf(\"begin: %w\", err)\n\t}\n\tdefer tx.Rollback() // after Commit it does nothing\n\tif err := fn(tx); err != nil {\n\t\treturn err\n\t}\n\tif err := tx.Commit(); err != nil {\n\t\treturn fmt.Errorf(\"commit: %w\", err)\n\t}\n\treturn nil\n}\n\n// Transfer moves amount between accounts in one transaction.\nfunc Transfer(ctx context.Context, db *sql.DB, from, to string, amount int64) error {\n\treturn WithTx(ctx, db, func(tx *sql.Tx) error {\n\t\tif _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance - $2 WHERE id = $1`, from, amount); err != nil {\n\t\t\treturn fmt.Errorf(\"debit %s: %w\", from, err)\n\t\t}\n\t\tif _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance + $2 WHERE id = $1`, to, amount); err != nil {\n\t\t\treturn fmt.Errorf(\"credit %s: %w\", to, err)\n\t\t}\n\t\treturn nil\n\t})\n}"
      }
    }
  },
  {
    "id": "p-retrytx",
    "code": "W8-6",
    "week": 8,
    "goMin": "1.25",
    "title": "Повтор транзакции при 40001 и 40P01",
    "titleEN": "Retrying a transaction on 40001 and 40P01",
    "goalRU": "Повторять транзакцию целиком, когда PostgreSQL отвечает serialization failure (40001) или deadlock (40P01), — с растущей паузой и выходом по ctx, — а остальные ошибки возвращать сразу.",
    "contractRU": [
      "RetryTx(ctx, db, attempts, fn) запускает fn в новой транзакции через WithTx — его код дан в заготовке — не больше attempts раз.",
      "Повтор — только когда ошибка несёт SQLSTATE 40001 или 40P01: у неё есть метод SQLState() string, ищи его через errors.As. Код может прийти и из запроса внутри fn, и из Commit.",
      "Любая другая ошибка, например 23505, возвращается сразу и как есть: errors.As по-прежнему находит её код.",
      "Перед попыткой i+1 — пауза i×10 мс: 10, 20, 30 мс… Кончился ctx во время паузы — вернуть ошибку контекста и новую транзакцию не начинать.",
      "После последней попытки — ошибка «after N attempts: …», последняя причина обёрнута через %w.",
      "Тесты используют testing/synctest: время виртуальное, паузы проверяются точно; нужен Go 1.25+."
    ],
    "contractEN": [
      "RetryTx(ctx, db, attempts, fn) runs fn in a fresh transaction through WithTx, given in the starter, at most attempts times.",
      "It retries only when the error carries SQLSTATE 40001 or 40P01: the error has a method SQLState() string, find it with errors.As. The code can come from a statement inside fn or from Commit.",
      "Any other error, for example 23505, is returned at once and as it is: errors.As still finds its code.",
      "Before attempt i+1 it waits i×10ms: 10, 20, 30ms… If ctx ends during the pause, it returns the context's error and starts no new transaction.",
      "After the last attempt it returns «after N attempts: …» with the last cause wrapped with %w.",
      "The tests use testing/synctest: time is virtual and the pauses are checked exactly; Go 1.25+ is needed."
    ],
    "planTasks": [
      "w8-mon-4"
    ],
    "links": [
      "c49",
      "c50",
      "c47"
    ],
    "refs": [
      {
        "t": "PostgreSQL 16: Serialization Failure Handling",
        "u": "https://www.postgresql.org/docs/16/mvcc-serialization-failure-handling.html"
      },
      {
        "t": "PostgreSQL 16: Error Codes",
        "u": "https://www.postgresql.org/docs/16/errcodes-appendix.html"
      }
    ],
    "hints": [
      "Повторяется вся транзакция с новым BeginTx — так требует документация PostgreSQL: заново и запросы, и решения, которые от них зависят.",
      "Тип ошибки драйвера знать не нужно: var s interface{ SQLState() string } и errors.As(err, &s) — так работают и pgx (*pgconn.PgError), и lib/pq.",
      "Пауза с выходом по ctx — select из time.After и ctx.Done(); time.Sleep отмену не заметит.",
      "Счёт попыток: for i := range attempts, пауза перед каждой, кроме первой."
    ],
    "talkEN": "Under concurrent load PostgreSQL can abort a transaction with a serialization failure, code 40001, or a deadlock, code 40P01. The documentation says to retry the whole transaction, including the logic that decides what to write, so RetryTx starts each attempt with a fresh transaction. I find the code through errors.As on an interface with a SQLState method, so the helper works with any driver that exposes it. Other errors, like a unique violation, are returned at once, because repeating them would fail again or hide a bug. Between attempts the pause grows by ten milliseconds, and the wait listens to the context, so a cancelled request stops retrying immediately. When the attempts run out, I return the last error wrapped, so the caller can still see its code.",
    "invariantsRU": [
      "Каждая попытка — новая транзакция: `WithTx` заново, а не повтор одного запроса.",
      "Повтор — только при 40001 и 40P01; остальные ошибки — сразу и с кодом.",
      "Пауза растёт и слушает `ctx`; после последней попытки причина обёрнута."
    ],
    "pitfalls": [
      "Повтор любой ошибки → нарушение уникальности 23505 или ошибка в коде повторяется attempts раз, и причина теряется во времени.",
      "Повтор только 40001 → взаимная блокировка 40P01 сразу уходит пользователю, хотя повтор её обычно лечит.",
      "Последняя ошибка через %v → вызывающий не найдёт её код через errors.As.",
      "time.Sleep вместо select → отменённый запрос всё равно ждёт паузу и начинает новую транзакцию.",
      "Лишняя попытка: for i := 0; i <= attempts; i++."
    ],
    "followUps": [
      "Документация PostgreSQL допускает повтор и 23505, и 23P01 — например, когда приложение само выбрало новый ключ по прочитанным данным. Почему в общем помощнике их лучше не повторять?",
      "В банке Pinkponies IsTransient повторяет ещё 55P03 (lock_not_available), 57014 (query_canceled) и ошибки соединения. Какие из них безопасно повторять для перевода и при каком условии?",
      "Локально: получи настоящий 40001 двумя транзакциями SERIALIZABLE, которые читают и обновляют одни и те же строки, и проверь RetryTx на базе."
    ],
    "katas": [
      "d4-2"
    ],
    "note": "Нужен Go 1.25 или новее: тесты используют testing/synctest. Проверено на Go 1.27.3.",
    "fixture": "docs/verification/fixtures/practice-data/retrytx",
    "files": {
      "starter": {
        "name": "retrytx.go",
        "code": "// Package retrytx: a practice task. Replace the TODO with your solution.\npackage retrytx\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n)\n\n// WithTx runs fn in one transaction: Commit if fn succeeds, Rollback otherwise, also on panic.\n// It is the WithTx of the previous task.\nfunc WithTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {\n\ttx, err := db.BeginTx(ctx, nil)\n\tif err != nil {\n\t\treturn fmt.Errorf(\"begin: %w\", err)\n\t}\n\tdefer tx.Rollback() // after Commit it does nothing\n\tif err := fn(tx); err != nil {\n\t\treturn err\n\t}\n\tif err := tx.Commit(); err != nil {\n\t\treturn fmt.Errorf(\"commit: %w\", err)\n\t}\n\treturn nil\n}\n\n// RetryTx runs fn in a fresh transaction (WithTx) up to attempts times. It tries again only\n// when the failure carries SQLSTATE 40001 (serialization failure) or 40P01 (deadlock): the\n// error has a method SQLState() string — find it with errors.As. Any other error, for example\n// 23505, is returned at once and as it is. Before attempt i+1 it waits i×10ms (10ms, 20ms, …)\n// and returns the context's error if ctx ends during the pause. After the last attempt it\n// returns \"after N attempts: <last error>\", with the last error wrapped.\nfunc RetryTx(ctx context.Context, db *sql.DB, attempts int, fn func(*sql.Tx) error) error {\n\t// TODO\n\tpanic(\"not implemented\")\n}"
      },
      "tests": {
        "name": "retrytx_test.go",
        "code": "package retrytx\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"io\"\n\t\"strings\"\n\t\"sync\"\n\t\"testing\"\n\t\"testing/synctest\"\n\t\"time\"\n)\n\n// pgError carries a SQLSTATE code the way PostgreSQL drivers do: pgx's *pgconn.PgError and lib/pq's\n// *pq.Error both have SQLState() string.\ntype pgError struct{ code string }\n\nfunc (e pgError) Error() string    { return \"ERROR (SQLSTATE \" + e.code + \")\" }\nfunc (e pgError) SQLState() string { return e.code }\n\nfunc ok(string, string, []any) fakeAnswer { return fakeAnswer{} }\n\nfunc count(ev []fakeEvent, kind string) int {\n\tn := 0\n\tfor _, e := range ev {\n\t\tif e.kind == kind {\n\t\t\tn++\n\t\t}\n\t}\n\treturn n\n}\n\n// failCommits makes Commit of transaction i fail with codes[i-1]; later transactions commit.\nfunc failCommits(f *fakeDB, codes []string) {\n\tf.commitErr = func(tx int) error {\n\t\tif tx <= len(codes) {\n\t\t\treturn pgError{codes[tx-1]}\n\t\t}\n\t\treturn nil\n\t}\n}\n\nfunc debit(tx *sql.Tx) error {\n\t_, err := tx.Exec(`UPDATE accounts SET balance = balance - 1 WHERE id = 'A'`)\n\treturn err\n}\n\n// run calls RetryTx in a synctest bubble and returns its error, the events and the time it took.\nfunc run(t *testing.T, codes []string, attempts int) (error, []fakeEvent, time.Duration) {\n\tdb, f := newFakeDB(t, ok)\n\tfailCommits(f, codes)\n\tvar err error\n\tvar took time.Duration\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tstart := time.Now()\n\t\terr = RetryTx(context.Background(), db, attempts, debit)\n\t\ttook = time.Since(start)\n\t})\n\treturn err, f.log(), took\n}\n\nfunc TestRetriesSerializationAndDeadlock(t *testing.T) {\n\terr, ev, _ := run(t, []string{\"40001\", \"40P01\"}, 5)\n\tif err != nil || count(ev, \"begin\") != 3 {\n\t\tt.Fatalf(\"two retryable failures, then success: %v after %d transactions, want nil after 3\", err, count(ev, \"begin\"))\n\t}\n}\n\nfunc TestPausesGrow(t *testing.T) {\n\t_, _, took := run(t, []string{\"40001\", \"40001\"}, 5)\n\tif took != 30*time.Millisecond {\n\t\tt.Fatalf(\"pauses before attempts 2 and 3 took %v, want 10ms + 20ms = 30ms\", took)\n\t}\n}\n\nfunc TestRetriesWhenAStatementFails(t *testing.T) {\n\tdb, f := newFakeDB(t, func(kind, q string, _ []any) fakeAnswer { return fakeAnswer{} })\n\tcalls := 0\n\tvar err error\n\tsynctest.Test(t, func(t *testing.T) {\n\t\terr = RetryTx(context.Background(), db, 3, func(tx *sql.Tx) error {\n\t\t\tcalls++\n\t\t\tif calls == 1 {\n\t\t\t\treturn pgError{\"40P01\"} // the deadlock is reported by a statement, before Commit\n\t\t\t}\n\t\t\treturn debit(tx)\n\t\t})\n\t})\n\tif err != nil || count(f.log(), \"begin\") != 2 || count(f.log(), \"rollback\") != 1 {\n\t\tt.Fatalf(\"a statement failed with 40P01: %v, %d transactions, %d rollbacks; want success after 2, the first rolled back\", err, count(f.log(), \"begin\"), count(f.log(), \"rollback\"))\n\t}\n}\n\nfunc TestDoesNotRetryOtherErrors(t *testing.T) {\n\terr, ev, _ := run(t, []string{\"23505\"}, 5)\n\tvar s interface{ SQLState() string }\n\tif !errors.As(err, &s) || s.SQLState() != \"23505\" || count(ev, \"begin\") != 1 {\n\t\tt.Fatalf(\"unique violation: %v after %d transactions, want it as is after 1\", err, count(ev, \"begin\"))\n\t}\n}\n\nfunc TestGivesUp(t *testing.T) {\n\terr, ev, _ := run(t, []string{\"40001\", \"40001\", \"40001\", \"40001\"}, 3)\n\tvar s interface{ SQLState() string }\n\tif count(ev, \"begin\") != 3 || !errors.As(err, &s) || s.SQLState() != \"40001\" || err == nil || !strings.Contains(err.Error(), \"after 3 attempts\") {\n\t\tt.Fatalf(\"always failing: %v after %d transactions, want 3 and «after 3 attempts» with the last cause kept\", err, count(ev, \"begin\"))\n\t}\n}\n\nfunc TestStopsWhenTheContextEnds(t *testing.T) {\n\tdb, f := newFakeDB(t, ok)\n\tfailCommits(f, []string{\"40001\", \"40001\", \"40001\", \"40001\", \"40001\"})\n\tvar err error\n\tvar took time.Duration\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tctx, cancel := context.WithTimeout(context.Background(), 15*time.Millisecond)\n\t\tdefer cancel()\n\t\tstart := time.Now()\n\t\terr = RetryTx(ctx, db, 5, debit)\n\t\ttook = time.Since(start)\n\t})\n\tif !errors.Is(err, context.DeadlineExceeded) || took != 15*time.Millisecond || count(f.log(), \"begin\") != 2 {\n\t\tt.Fatalf(\"ctx ended during the pause before attempt 3: %v after %v and %d transactions; want the context's error at 15ms after 2\", err, took, count(f.log(), \"begin\"))\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "retrytx.go",
        "code": "// Package retrytx is the reference solution for the practice task: retry the whole transaction\n// on a serialization failure or a deadlock, with a growing pause and a way out on ctx.\npackage retrytx\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"errors\"\n\t\"fmt\"\n\t\"time\"\n)\n\n// WithTx runs fn in one transaction: Commit if fn succeeds, Rollback otherwise, also on panic.\n// It is the WithTx of the previous task.\nfunc WithTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {\n\ttx, err := db.BeginTx(ctx, nil)\n\tif err != nil {\n\t\treturn fmt.Errorf(\"begin: %w\", err)\n\t}\n\tdefer tx.Rollback() // after Commit it does nothing\n\tif err := fn(tx); err != nil {\n\t\treturn err\n\t}\n\tif err := tx.Commit(); err != nil {\n\t\treturn fmt.Errorf(\"commit: %w\", err)\n\t}\n\treturn nil\n}\n\n// retryable SQLSTATE codes: serialization failure and deadlock — the whole transaction may succeed on a retry.\nvar retryable = map[string]bool{\"40001\": true, \"40P01\": true}\n\nfunc isRetryable(err error) bool {\n\tvar s interface{ SQLState() string }\n\treturn errors.As(err, &s) && retryable[s.SQLState()]\n}\n\n// RetryTx runs fn in a fresh transaction up to attempts times while the failure is retryable,\n// waiting 10ms, 20ms, … between attempts.\nfunc RetryTx(ctx context.Context, db *sql.DB, attempts int, fn func(*sql.Tx) error) error {\n\tvar err error\n\tfor i := range attempts {\n\t\tif i > 0 {\n\t\t\tselect {\n\t\t\tcase <-time.After(time.Duration(i) * 10 * time.Millisecond):\n\t\t\tcase <-ctx.Done():\n\t\t\t\treturn fmt.Errorf(\"retry: %w\", ctx.Err())\n\t\t\t}\n\t\t}\n\t\tif err = WithTx(ctx, db, fn); err == nil || !isRetryable(err) {\n\t\t\treturn err\n\t\t}\n\t}\n\treturn fmt.Errorf(\"after %d attempts: %w\", attempts, err)\n}"
      }
    }
  },
  {
    "id": "p-emptylist",
    "code": "W8-7",
    "week": 8,
    "title": "Пустой список: [] в JSON, а не null",
    "titleEN": "An empty list: [] in JSON, not null",
    "goalRU": "Вернуть «нет переводов» пустым срезом, который JSON покажет как [], а ошибку — как nil и причину, чтобы клиент не путал пустой ответ со сбоем.",
    "contractRU": [
      "ListTransfers(ctx, db, accountID) читает SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.",
      "Нет переводов — пустой, но не nil срез: в JSON [], как обещает API.",
      "Ошибка — nil и ошибка с причиной, а не пустой список.",
      "Строки — в порядке запроса."
    ],
    "contractEN": [
      "ListTransfers(ctx, db, accountID) reads SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.",
      "No transfers: an empty but non-nil slice, which JSON shows as [], as the API promises.",
      "An error: nil and the error with its cause, not an empty list.",
      "Rows come in the query order."
    ],
    "planTasks": [
      "w8-thu-6"
    ],
    "links": [
      "c47",
      "c60"
    ],
    "refs": [
      {
        "t": "encoding/json: Marshal",
        "u": "https://pkg.go.dev/encoding/json@go1.27.3#Marshal"
      },
      {
        "t": "Go wiki: Declaring empty slices",
        "u": "https://go.dev/wiki/CodeReviewComments#declaring-empty-slices"
      }
    ],
    "hints": [
      "var out []Transfer — nil-срез: json.Marshal даёт null. out := []Transfer{} — пустой: [].",
      "Обычно nil-срез предпочтительнее, но здесь контракт API — [], и тест это проверяет.",
      "При ошибке — return nil, err: пустой список рядом с ошибкой выглядит как «переводов нет».",
      "После цикла — rows.Err(), как в W7-4."
    ],
    "talkEN": "An account with no transfers is a normal answer, and the API promises an empty array in JSON. A nil slice marshals to null, so I start from an empty slice literal, which marshals to an empty array. On an error I return nil and the error, never an empty list: a client that sees an empty list next to an error might show no transfers instead of a failure. The difference between no account and no transfers belongs here too: the first is a 404, the second is a 200 with an empty array.",
    "invariantsRU": [
      "Пустой результат — []Transfer{}, а не nil: JSON — [].",
      "Ошибка — всегда nil и ошибка.",
      "rows.Err() проверяется после цикла."
    ],
    "pitfalls": [
      "var out []Transfer → JSON null вместо []: клиент на JavaScript падает на null.length.",
      "return []Transfer{}, err → пустой список и ошибка вместе: легко показать «переводов нет» вместо сбоя."
    ],
    "followUps": [
      "Вариация: «нет счёта» против «нет переводов» — 404 против []. Где в коде это различие?",
      "Почему в Go-коде nil-срез обычно лучше пустого, а на границе API — нет?",
      "Как сделать [] без особого случая в каждом обработчике: где лучше нормализовать?"
    ],
    "katas": [
      "d1-3"
    ],
    "fixture": "docs/verification/fixtures/practice-data/emptylist",
    "files": {
      "starter": {
        "name": "emptylist.go",
        "code": "// Package emptylist: a practice task. Replace the TODO with your solution.\npackage emptylist\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n)\n\ntype Transfer struct {\n\tID     string `json:\"id\"`\n\tAmount int64  `json:\"amount\"`\n}\n\n// ListTransfers reads SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id.\n// No transfers — an empty, non-nil slice: the API promises [] in JSON, not null.\n// An error — nil and the error with its cause.\nfunc ListTransfers(ctx context.Context, db *sql.DB, accountID string) ([]Transfer, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "emptylist_test.go",
        "code": "package emptylist\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"encoding/json\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"sync\"\n\t\"testing\"\n)\n\nvar errBoom = errors.New(\"connection reset\")\n\n// transfers answers with n rows; failAt > 0 breaks the connection on that row.\nfunc transfers(n, failAt int) func(string, string, []any) fakeAnswer {\n\treturn func(string, string, []any) fakeAnswer {\n\t\ta := fakeAnswer{cols: []string{\"id\", \"amount\"}, failAt: failAt}\n\t\tif failAt > 0 {\n\t\t\ta.err = errBoom\n\t\t}\n\t\tfor i := 1; i <= n; i++ {\n\t\t\ta.rows = append(a.rows, []driver.Value{fmt.Sprintf(\"t%d\", i), int64(100 * i)})\n\t\t}\n\t\treturn a\n\t}\n}\n\nfunc TestEmptyIsAnEmptyList(t *testing.T) {\n\tdb, _ := newFakeDB(t, transfers(0, 0))\n\tgot, err := ListTransfers(context.Background(), db, \"A\")\n\tif err != nil {\n\t\tt.Fatal(err)\n\t}\n\tb, _ := json.Marshal(got)\n\tif got == nil || string(b) != \"[]\" {\n\t\tt.Errorf(\"no transfers: %#v, JSON %s; the API promises [] — start from []Transfer{}\", got, b)\n\t}\n}\n\nfunc TestTwo(t *testing.T) {\n\tdb, _ := newFakeDB(t, transfers(2, 0))\n\tgot, err := ListTransfers(context.Background(), db, \"A\")\n\tif err != nil || len(got) != 2 || got[1] != (Transfer{\"t2\", 200}) {\n\t\tt.Fatalf(\"two transfers: %+v, %v\", got, err)\n\t}\n}\n\nfunc TestErrorGivesNil(t *testing.T) {\n\tdb, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{err: errBoom} })\n\tgot, err := ListTransfers(context.Background(), db, \"A\")\n\tif got != nil || !errors.Is(err, errBoom) {\n\t\tt.Fatalf(\"query error: %#v, %v; want nil and the cause\", got, err)\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "emptylist.go",
        "code": "// Package emptylist is the reference solution for a practice task: no rows is an empty list,\n// which JSON shows as [], and an error is nil plus the error.\npackage emptylist\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n)\n\ntype Transfer struct {\n\tID     string `json:\"id\"`\n\tAmount int64  `json:\"amount\"`\n}\n\n// ListTransfers returns the transfers of an account; none — an empty, non-nil slice;\n// an error — nil and the error, so a partial list never looks complete.\nfunc ListTransfers(ctx context.Context, db *sql.DB, accountID string) ([]Transfer, error) {\n\trows, err := db.QueryContext(ctx, `SELECT id, amount FROM transfers WHERE account_id = $1 ORDER BY id`, accountID)\n\tif err != nil {\n\t\treturn nil, fmt.Errorf(\"list transfers of %s: %w\", accountID, err)\n\t}\n\tdefer rows.Close()\n\tout := []Transfer{}\n\tfor rows.Next() {\n\t\tvar t Transfer\n\t\tif err := rows.Scan(&t.ID, &t.Amount); err != nil {\n\t\t\treturn nil, fmt.Errorf(\"list transfers of %s: %w\", accountID, err)\n\t\t}\n\t\tout = append(out, t)\n\t}\n\tif err := rows.Err(); err != nil {\n\t\treturn nil, fmt.Errorf(\"list transfers of %s: %w\", accountID, err)\n\t}\n\treturn out, nil\n}"
      }
    }
  },
  {
    "id": "p-outbox",
    "code": "W9-1",
    "week": 9,
    "title": "Outbox и relay: at-least-once и идемпотентный потребитель",
    "titleEN": "Outbox and relay: at-least-once and an idempotent consumer",
    "goalRU": "Перевод пишет событие в outbox в той же «транзакции», relay публикует события через ненадёжный брокер в порядке ID и ровно с теми гарантиями, которые даёт at-least-once, а потребитель применяет каждое событие один раз.",
    "contractRU": [
      "DB.Transfer под одной блокировкой проверяет счёт и сумму (ErrInvalidAmount, ErrNotFound, ErrInsufficientFunds через %w), переводит деньги и добавляет событие со следующим ID; при ошибке нет ни перевода, ни события.",
      "Relay.Run опрашивает outbox раз в Interval (0 → 10 мс) пачками по Batch (0 → 100), публикует с ключом — ID отправителя — и помечает событие отправленным только после успешного Publish.",
      "При ошибке Publish пачка останавливается, и при следующем опросе первым идёт это же событие: первое появление событий у брокера — в порядке ID.",
      "Relay не держит блокировку базы во время Publish; после отмены ctx Run быстро возвращает ctx.Err() и больше ничего не публикует.",
      "Consumer.Handle применяет событие один раз на ID, в том числе при одновременных дубликатах; Sent возвращает сумму отправленного счётом."
    ],
    "contractEN": [
      "DB.Transfer, under one lock, validates the account and the amount (ErrInvalidAmount, ErrNotFound, ErrInsufficientFunds via %w), moves the money and appends the event with the next ID; on an error there is neither a transfer nor an event.",
      "Relay.Run polls the outbox every Interval (0 → 10 ms) in batches of Batch (0 → 100), publishes with the sender's ID as the key, and marks an event sent only after Publish succeeded.",
      "On a Publish error the batch stops, and the next poll starts with the same event: the first arrival of events at the broker follows ID order.",
      "The relay never holds the database lock during Publish; after ctx is cancelled, Run returns ctx.Err() promptly and publishes nothing more.",
      "Consumer.Handle applies an event once per ID, also for concurrent duplicates; Sent returns the amount an account sent."
    ],
    "planTasks": [
      "w9-mon-3",
      "w9-tue-3",
      "w9-wed-4",
      "w9-sat-9"
    ],
    "links": [
      "c52",
      "c53",
      "q42",
      "q43",
      "c12",
      "c22"
    ],
    "refs": [
      {
        "t": "microservices.io: Transactional outbox",
        "u": "https://microservices.io/patterns/data/transactional-outbox.html"
      },
      {
        "t": "Apache Kafka: Message Delivery Semantics",
        "u": "https://kafka.apache.org/documentation/#semantics"
      }
    ],
    "hints": [
      "Transfer: всё — проверки, изменение балансов, nextID++ и append в outbox — под одним db.mu. Это и есть «одна транзакция».",
      "Relay: DB.Unsent копирует строки и отпускает блокировку; Publish вызывай уже без неё, а после успеха — DB.MarkSent.",
      "Ошибка Publish → return из пачки, а не continue: иначе следующее событие уйдёт раньше неудачного, и порядок сломается.",
      "Цикл Run: опрос, потом select на ctx.Done() и тикере. Передавай ctx в Publish, чтобы отмена прерывала и зависшую отправку.",
      "Потерянное подтверждение (брокер сохранил, но вернул ошибку) даёт повторную отправку — это нормально для at-least-once; дубликаты отсеивает Consumer по ID."
    ],
    "talkEN": "The transfer and its event are written in one transaction, so there is never a transfer without an event or an event without a transfer. A relay goroutine polls the outbox, publishes unsent events in ID order with the sender's account as the key, and marks an event sent only after the broker acknowledged it. If a send fails, it stops the batch and retries that event first, so the order holds. A lost acknowledgement makes it send the event again, so delivery is at-least-once, and the consumer deduplicates by event ID; in a real service the ID and the effect commit in one transaction. The relay never holds the database during a network call, and it stops when its context is cancelled.",
    "invariantsRU": [
      "Перевод и событие — под одним `db.mu`; `Publish` вызывать уже без этой блокировки.",
      "`MarkSent` — только после успешного `Publish`; ошибка → `return` из пачки, не `continue`.",
      "`Consumer.Handle` отсеивает дубликаты по `ev.ID`; `Run` выходит по `<-ctx.Done()`."
    ],
    "pitfalls": [
      "Пометить отправленным до Publish → при сбое отправки событие теряется навсегда.",
      "continue вместо return после ошибки → событие уходит позже следующих, порядок по счёту ломается.",
      "Publish под блокировкой базы → медленный брокер останавливает все переводы.",
      "Потребитель без проверки ID → дубликат от relay списывает или зачисляет деньги второй раз.",
      "Run без select на ctx.Done() → горутина relay живёт после остановки сервиса."
    ],
    "followUps": [
      "Перенеси outbox в PostgreSQL: SELECT … FOR UPDATE SKIP LOCKED и два relay — что станет с порядком событий одного счёта (c52)?",
      "Добавь dead-letter: после N неудачных попыток событие откладывается, а остальные идут дальше. Чем это плохо для порядка?",
      "Как удалять отправленные строки, чтобы outbox не рос бесконечно?"
    ],
    "fixture": "docs/verification/fixtures/practice/outbox",
    "files": {
      "starter": {
        "name": "outbox.go",
        "code": "// Package outbox: a practice task. Replace each TODO with your solution.\npackage outbox\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"sync\"\n\t\"time\"\n)\n\nvar (\n\tErrNotFound          = errors.New(\"account not found\")\n\tErrInvalidAmount     = errors.New(\"amount must be positive\")\n\tErrInsufficientFunds = errors.New(\"insufficient funds\")\n)\n\n// Event is what the relay publishes after a transfer.\ntype Event struct {\n\tID     int64 // outbox row ID: consumers deduplicate by it\n\tFrom   int64\n\tTo     int64\n\tAmount int64\n}\n\ntype row struct {\n\tev   Event\n\tsent bool\n}\n\n// DB is an in-memory database: holding mu is one transaction.\ntype DB struct {\n\tmu       sync.Mutex\n\tbalances map[int64]int64\n\toutbox   []row // in ID order\n\tnextID   int64\n}\n\nfunc NewDB(balances map[int64]int64) *DB {\n\tdb := &DB{balances: make(map[int64]int64, len(balances))}\n\tfor id, b := range balances {\n\t\tdb.balances[id] = b\n\t}\n\treturn db\n}\n\n// Transfer moves the money and appends the event to the outbox in one transaction:\n// either both happen or neither does.\nfunc (db *DB) Transfer(from, to, amount int64) (Event, error) {\n\t// TODO: validate (ErrInvalidAmount, ErrNotFound, ErrInsufficientFunds, wrapped with %w),\n\t// move the money, assign the next ID and append the event, all while holding db.mu.\n\tpanic(\"TODO\")\n}\n\n// Balance returns an account's balance.\nfunc (db *DB) Balance(id int64) int64 {\n\tdb.mu.Lock()\n\tdefer db.mu.Unlock()\n\treturn db.balances[id]\n}\n\n// Unsent returns up to limit unsent events in ID order, as a copy.\nfunc (db *DB) Unsent(limit int) []Event {\n\tdb.mu.Lock()\n\tdefer db.mu.Unlock()\n\tvar out []Event\n\tfor _, r := range db.outbox {\n\t\tif len(out) == limit {\n\t\t\tbreak\n\t\t}\n\t\tif !r.sent {\n\t\t\tout = append(out, r.ev)\n\t\t}\n\t}\n\treturn out\n}\n\n// MarkSent marks one event as published.\nfunc (db *DB) MarkSent(id int64) {\n\tdb.mu.Lock()\n\tdefer db.mu.Unlock()\n\tfor i := range db.outbox {\n\t\tif db.outbox[i].ev.ID == id {\n\t\t\tdb.outbox[i].sent = true\n\t\t\treturn\n\t\t}\n\t}\n}\n\n// Pending counts events that are not marked sent yet.\nfunc (db *DB) Pending() int {\n\tdb.mu.Lock()\n\tdefer db.mu.Unlock()\n\tn := 0\n\tfor _, r := range db.outbox {\n\t\tif !r.sent {\n\t\t\tn++\n\t\t}\n\t}\n\treturn n\n}\n\n// Publisher sends one event to the broker; key selects the partition.\ntype Publisher interface {\n\tPublish(ctx context.Context, key string, ev Event) error\n}\n\n// Relay publishes outbox events. It runs in one goroutine owned by the caller.\ntype Relay struct {\n\tDB       *DB\n\tPub      Publisher\n\tInterval time.Duration // pause between polls; 0 means 10 ms\n\tBatch    int           // events per poll; 0 means 100\n}\n\n// Run publishes unsent events in ID order until ctx is done, then returns ctx.Err().\n//\n// Contract:\n//   - poll every Interval (0 → 10 ms), up to Batch events per poll (0 → 100);\n//   - publish with the sender's account ID as the key;\n//   - mark an event sent only after Publish succeeded; on an error stop the batch,\n//     so that this event goes first on the next poll (order of first delivery = ID order);\n//   - never hold the database lock while Publish runs;\n//   - return promptly after ctx is cancelled and publish nothing afterwards.\nfunc (r *Relay) Run(ctx context.Context) error {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Consumer applies each event at most once, by event ID.\ntype Consumer struct {\n\tmu   sync.Mutex\n\tseen map[int64]bool\n\tsent map[int64]int64 // money sent per account, according to the applied events\n}\n\nfunc NewConsumer() *Consumer {\n\treturn &Consumer{seen: make(map[int64]bool), sent: make(map[int64]int64)}\n}\n\n// Handle applies ev unless an event with the same ID was applied before.\n// A duplicate is not an error: the consumer just acknowledges it again.\nfunc (c *Consumer) Handle(ev Event) error {\n\t// TODO: apply the event once per ID; it may arrive many times, also concurrently.\n\tpanic(\"TODO\")\n}\n\n// Sent returns how much an account sent according to the applied events.\nfunc (c *Consumer) Sent(account int64) int64 {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\treturn c.sent[account]\n}"
      },
      "tests": {
        "name": "outbox_test.go",
        "code": "package outbox\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"strconv\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n)\n\n// broker is a fake Kafka: every 3rd call fails before storing (the send failed),\n// every 5th call stores the event and still returns an error (the acknowledgement was lost).\ntype broker struct {\n\tmu    sync.Mutex\n\tcalls int\n\tlog   []Event\n\tkeys  []string\n}\n\nvar errBroker = errors.New(\"broker: timeout\")\n\nfunc (b *broker) Publish(ctx context.Context, key string, ev Event) error {\n\tb.mu.Lock()\n\tdefer b.mu.Unlock()\n\tb.calls++\n\tswitch {\n\tcase b.calls%3 == 0:\n\t\treturn errBroker\n\tcase b.calls%5 == 0:\n\t\tb.log = append(b.log, ev)\n\t\tb.keys = append(b.keys, key)\n\t\treturn errBroker\n\t}\n\tb.log = append(b.log, ev)\n\tb.keys = append(b.keys, key)\n\treturn nil\n}\n\nfunc (b *broker) snapshot() ([]Event, []string, int) {\n\tb.mu.Lock()\n\tdefer b.mu.Unlock()\n\treturn append([]Event(nil), b.log...), append([]string(nil), b.keys...), b.calls\n}\n\nfunc waitFor(t *testing.T, what string, cond func() bool) {\n\tt.Helper()\n\tdeadline := time.Now().Add(5 * time.Second)\n\tfor !cond() {\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatalf(\"timed out waiting for: %s\", what)\n\t\t}\n\t\ttime.Sleep(time.Millisecond)\n\t}\n}\n\nfunc startRelay(t *testing.T, r *Relay) (stop func() error) {\n\tt.Helper()\n\tctx, cancel := context.WithCancel(context.Background())\n\tdone := make(chan error, 1)\n\tgo func() { done <- r.Run(ctx) }()\n\treturn func() error {\n\t\tcancel()\n\t\tselect {\n\t\tcase err := <-done:\n\t\t\treturn err\n\t\tcase <-time.After(time.Second):\n\t\t\tt.Fatal(\"Run did not return within 1s after cancel\")\n\t\t\treturn nil\n\t\t}\n\t}\n}\n\nfunc TestTransferWritesTheEventInTheSameTransaction(t *testing.T) {\n\tdb := NewDB(map[int64]int64{1: 100, 2: 0})\n\tev, err := db.Transfer(1, 2, 30)\n\tif err != nil {\n\t\tt.Fatalf(\"Transfer: %v\", err)\n\t}\n\tif ev.ID == 0 || ev.From != 1 || ev.To != 2 || ev.Amount != 30 {\n\t\tt.Fatalf(\"event = %+v\", ev)\n\t}\n\tif db.Pending() != 1 || db.Balance(1) != 70 || db.Balance(2) != 30 {\n\t\tt.Fatalf(\"pending %d, balances %d/%d; want 1 event, 70/30\", db.Pending(), db.Balance(1), db.Balance(2))\n\t}\n\tfor _, bad := range []struct {\n\t\tfrom, to, amount int64\n\t\twant             error\n\t}{{1, 2, 500, ErrInsufficientFunds}, {1, 9, 5, ErrNotFound}, {1, 2, 0, ErrInvalidAmount}} {\n\t\tif _, err := db.Transfer(bad.from, bad.to, bad.amount); !errors.Is(err, bad.want) {\n\t\t\tt.Errorf(\"Transfer(%d, %d, %d) = %v, want %v\", bad.from, bad.to, bad.amount, err, bad.want)\n\t\t}\n\t}\n\tif db.Pending() != 1 || db.Balance(1) != 70 {\n\t\tt.Fatalf(\"a failed transfer wrote an event or moved money: pending %d, balance %d\", db.Pending(), db.Balance(1))\n\t}\n}\n\n// Transfers keep coming while a flaky broker loses sends and acknowledgements.\n// Every event reaches the broker, in ID order of first arrival, keyed by the sender;\n// duplicates happen, and the idempotent consumer applies each event once.\nfunc TestRelayDeliversAtLeastOnceInOrder(t *testing.T) {\n\tdb := NewDB(map[int64]int64{1: 1000, 2: 1000, 3: 1000, 4: 1000, 5: 1000})\n\tb := &broker{}\n\tstop := startRelay(t, &Relay{DB: db, Pub: b, Interval: time.Millisecond, Batch: 7})\n\n\tvar mu sync.Mutex\n\tvar events []Event\n\tvar wg sync.WaitGroup\n\tfor g := range 10 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor i := range 10 {\n\t\t\t\tfrom := int64(g%5 + 1)\n\t\t\t\tto := int64((g+i)%5 + 1)\n\t\t\t\tif from == to {\n\t\t\t\t\tto = from%5 + 1\n\t\t\t\t}\n\t\t\t\tev, err := db.Transfer(from, to, 1)\n\t\t\t\tif err != nil {\n\t\t\t\t\tt.Errorf(\"Transfer: %v\", err)\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tmu.Lock()\n\t\t\t\tevents = append(events, ev)\n\t\t\t\tmu.Unlock()\n\t\t\t}\n\t\t}()\n\t}\n\twg.Wait()\n\twaitFor(t, \"relay publishes every event\", func() bool { return db.Pending() == 0 })\n\tif err := stop(); !errors.Is(err, context.Canceled) {\n\t\tt.Fatalf(\"Run returned %v, want context.Canceled\", err)\n\t}\n\n\tlog, keys, _ := b.snapshot()\n\tfirst := map[int64]bool{}\n\tvar order []int64\n\tfor i, ev := range log {\n\t\tif keys[i] != strconv.FormatInt(ev.From, 10) {\n\t\t\tt.Fatalf(\"event %d published with key %q, want the sender %d\", ev.ID, keys[i], ev.From)\n\t\t}\n\t\tif !first[ev.ID] {\n\t\t\tfirst[ev.ID] = true\n\t\t\torder = append(order, ev.ID)\n\t\t}\n\t}\n\tif len(first) != len(events) {\n\t\tt.Fatalf(\"broker got %d distinct events, want %d: an event was lost (marked sent before Publish succeeded?)\", len(first), len(events))\n\t}\n\tfor i := 1; i < len(order); i++ {\n\t\tif order[i] < order[i-1] {\n\t\t\tt.Fatalf(\"event %d reached the broker before event %d: a failed event must be retried before later ones\", order[i], order[i-1])\n\t\t}\n\t}\n\tif len(log) == len(events) {\n\t\tt.Fatalf(\"no duplicates despite lost acknowledgements: is an event marked sent when Publish returns an error?\")\n\t}\n\n\tc := NewConsumer()\n\tfor _, ev := range log {\n\t\tif err := c.Handle(ev); err != nil {\n\t\t\tt.Fatalf(\"Handle: %v\", err)\n\t\t}\n\t}\n\twant := map[int64]int64{}\n\tfor _, ev := range events {\n\t\twant[ev.From] += ev.Amount\n\t}\n\tfor account, sent := range want {\n\t\tif got := c.Sent(account); got != sent {\n\t\t\tt.Errorf(\"consumer: account %d sent %d, want %d (%d messages for %d events: duplicates applied twice?)\", account, got, sent, len(log), len(events))\n\t\t}\n\t}\n}\n\n// blockingBroker blocks every Publish until the context is cancelled.\ntype blockingBroker struct {\n\tmu      sync.Mutex\n\tcalls   int\n\tstarted chan struct{}\n}\n\nfunc (b *blockingBroker) Publish(ctx context.Context, key string, ev Event) error {\n\tb.mu.Lock()\n\tb.calls++\n\tb.mu.Unlock()\n\tselect {\n\tcase b.started <- struct{}{}:\n\tdefault:\n\t}\n\t<-ctx.Done()\n\treturn ctx.Err()\n}\n\n// The relay must not hold the database while it waits for the broker, and it must stop on cancel.\nfunc TestSlowBrokerDoesNotBlockTransfersAndRunStops(t *testing.T) {\n\tdb := NewDB(map[int64]int64{1: 100, 2: 0})\n\tif _, err := db.Transfer(1, 2, 1); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tb := &blockingBroker{started: make(chan struct{}, 1)}\n\tstop := startRelay(t, &Relay{DB: db, Pub: b, Interval: time.Millisecond})\n\tselect {\n\tcase <-b.started:\n\tcase <-time.After(2 * time.Second):\n\t\tt.Fatal(\"relay never called Publish\")\n\t}\n\n\tdone := make(chan error, 1)\n\tgo func() { _, err := db.Transfer(1, 2, 1); done <- err }()\n\tselect {\n\tcase err := <-done:\n\t\tif err != nil {\n\t\t\tt.Fatalf(\"Transfer: %v\", err)\n\t\t}\n\tcase <-time.After(time.Second):\n\t\tt.Fatal(\"Transfer waited for the broker: the relay must not hold the database lock during Publish\")\n\t}\n\n\tif err := stop(); !errors.Is(err, context.Canceled) {\n\t\tt.Fatalf(\"Run returned %v, want context.Canceled\", err)\n\t}\n\tb.mu.Lock()\n\tcalls := b.calls\n\tb.mu.Unlock()\n\ttime.Sleep(20 * time.Millisecond)\n\tb.mu.Lock()\n\tdefer b.mu.Unlock()\n\tif b.calls != calls {\n\t\tt.Fatalf(\"Publish called after Run returned: %d → %d calls\", calls, b.calls)\n\t}\n\tif db.Pending() != 2 {\n\t\tt.Fatalf(\"pending = %d, want 2: nothing was acknowledged\", db.Pending())\n\t}\n}\n\nfunc TestConsumerIsSafeForConcurrentDuplicates(t *testing.T) {\n\tc := NewConsumer()\n\tev := Event{ID: 7, From: 1, To: 2, Amount: 10}\n\tvar wg sync.WaitGroup\n\tfor range 50 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tif err := c.Handle(ev); err != nil {\n\t\t\t\tt.Errorf(\"Handle: %v\", err)\n\t\t\t}\n\t\t}()\n\t}\n\twg.Wait()\n\tif got := c.Sent(1); got != 10 {\n\t\tt.Fatalf(\"50 copies of one event: sent = %d, want 10\", got)\n\t}\n}"
      },
      "solution": {
        "name": "outbox.go",
        "code": "// Package outbox is the reference solution for the practice task: a transactional\n// outbox in memory, a relay that publishes at least once, and an idempotent consumer.\npackage outbox\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"fmt\"\n\t\"strconv\"\n\t\"sync\"\n\t\"time\"\n)\n\nvar (\n\tErrNotFound          = errors.New(\"account not found\")\n\tErrInvalidAmount     = errors.New(\"amount must be positive\")\n\tErrInsufficientFunds = errors.New(\"insufficient funds\")\n)\n\n// Event is what the relay publishes after a transfer.\ntype Event struct {\n\tID     int64 // outbox row ID: consumers deduplicate by it\n\tFrom   int64\n\tTo     int64\n\tAmount int64\n}\n\ntype row struct {\n\tev   Event\n\tsent bool\n}\n\n// DB is an in-memory database: holding mu is one transaction.\ntype DB struct {\n\tmu       sync.Mutex\n\tbalances map[int64]int64\n\toutbox   []row // in ID order\n\tnextID   int64\n}\n\nfunc NewDB(balances map[int64]int64) *DB {\n\tdb := &DB{balances: make(map[int64]int64, len(balances))}\n\tfor id, b := range balances {\n\t\tdb.balances[id] = b\n\t}\n\treturn db\n}\n\n// Transfer moves the money and appends the event to the outbox in one transaction:\n// either both happen or neither does.\nfunc (db *DB) Transfer(from, to, amount int64) (Event, error) {\n\tdb.mu.Lock()\n\tdefer db.mu.Unlock()\n\tif amount <= 0 {\n\t\treturn Event{}, ErrInvalidAmount\n\t}\n\tsrc, ok := db.balances[from]\n\tif !ok {\n\t\treturn Event{}, fmt.Errorf(\"transfer from %d: %w\", from, ErrNotFound)\n\t}\n\tif _, ok := db.balances[to]; !ok {\n\t\treturn Event{}, fmt.Errorf(\"transfer to %d: %w\", to, ErrNotFound)\n\t}\n\tif src < amount {\n\t\treturn Event{}, fmt.Errorf(\"transfer %d from %d: %w\", amount, from, ErrInsufficientFunds)\n\t}\n\tdb.balances[from] -= amount\n\tdb.balances[to] += amount\n\tdb.nextID++\n\tev := Event{ID: db.nextID, From: from, To: to, Amount: amount}\n\tdb.outbox = append(db.outbox, row{ev: ev})\n\treturn ev, nil\n}\n\n// Balance returns an account's balance.\nfunc (db *DB) Balance(id int64) int64 {\n\tdb.mu.Lock()\n\tdefer db.mu.Unlock()\n\treturn db.balances[id]\n}\n\n// Unsent returns up to limit unsent events in ID order, as a copy.\nfunc (db *DB) Unsent(limit int) []Event {\n\tdb.mu.Lock()\n\tdefer db.mu.Unlock()\n\tvar out []Event\n\tfor _, r := range db.outbox {\n\t\tif len(out) == limit {\n\t\t\tbreak\n\t\t}\n\t\tif !r.sent {\n\t\t\tout = append(out, r.ev)\n\t\t}\n\t}\n\treturn out\n}\n\n// MarkSent marks one event as published.\nfunc (db *DB) MarkSent(id int64) {\n\tdb.mu.Lock()\n\tdefer db.mu.Unlock()\n\tfor i := range db.outbox {\n\t\tif db.outbox[i].ev.ID == id {\n\t\t\tdb.outbox[i].sent = true\n\t\t\treturn\n\t\t}\n\t}\n}\n\n// Pending counts events that are not marked sent yet.\nfunc (db *DB) Pending() int {\n\tdb.mu.Lock()\n\tdefer db.mu.Unlock()\n\tn := 0\n\tfor _, r := range db.outbox {\n\t\tif !r.sent {\n\t\t\tn++\n\t\t}\n\t}\n\treturn n\n}\n\n// Publisher sends one event to the broker; key selects the partition.\ntype Publisher interface {\n\tPublish(ctx context.Context, key string, ev Event) error\n}\n\n// Relay publishes outbox events. It runs in one goroutine owned by the caller.\ntype Relay struct {\n\tDB       *DB\n\tPub      Publisher\n\tInterval time.Duration // pause between polls; 0 means 10 ms\n\tBatch    int           // events per poll; 0 means 100\n}\n\n// Run publishes unsent events in ID order until ctx is done, then returns ctx.Err().\n// An event is marked sent only after Publish succeeded, so delivery is at-least-once:\n// a lost acknowledgement makes the relay send the event again.\nfunc (r *Relay) Run(ctx context.Context) error {\n\tinterval, batch := r.Interval, r.Batch\n\tif interval <= 0 {\n\t\tinterval = 10 * time.Millisecond\n\t}\n\tif batch <= 0 {\n\t\tbatch = 100\n\t}\n\ttick := time.NewTicker(interval)\n\tdefer tick.Stop()\n\tfor {\n\t\tr.publishBatch(ctx, batch)\n\t\tselect {\n\t\tcase <-ctx.Done():\n\t\t\treturn ctx.Err()\n\t\tcase <-tick.C:\n\t\t}\n\t}\n}\n\nfunc (r *Relay) publishBatch(ctx context.Context, batch int) {\n\t// Unsent copies the rows and releases the lock: Publish is a network call, and\n\t// transfers must not wait for the broker.\n\tfor _, ev := range r.DB.Unsent(batch) {\n\t\tif ctx.Err() != nil {\n\t\t\treturn\n\t\t}\n\t\t// The sender's account is the key: with a key-hashing partitioner its events go to one partition.\n\t\tif err := r.Pub.Publish(ctx, strconv.FormatInt(ev.From, 10), ev); err != nil {\n\t\t\treturn // stop the batch to keep the order; this event goes first on the next poll\n\t\t}\n\t\tr.DB.MarkSent(ev.ID)\n\t}\n}\n\n// Consumer applies each event at most once, by event ID.\ntype Consumer struct {\n\tmu   sync.Mutex\n\tseen map[int64]bool\n\tsent map[int64]int64 // money sent per account, according to the applied events\n}\n\nfunc NewConsumer() *Consumer {\n\treturn &Consumer{seen: make(map[int64]bool), sent: make(map[int64]int64)}\n}\n\n// Handle applies ev unless an event with the same ID was applied before.\n// A duplicate is not an error: the consumer just acknowledges it again.\nfunc (c *Consumer) Handle(ev Event) error {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\tif c.seen[ev.ID] {\n\t\treturn nil\n\t}\n\t// In a real service the ID and the effect commit in one database transaction.\n\tc.seen[ev.ID] = true\n\tc.sent[ev.From] += ev.Amount\n\treturn nil\n}\n\n// Sent returns how much an account sent according to the applied events.\nfunc (c *Consumer) Sent(account int64) int64 {\n\tc.mu.Lock()\n\tdefer c.mu.Unlock()\n\treturn c.sent[account]\n}"
      }
    }
  },
  {
    "id": "p-fanout",
    "code": "W9-2",
    "week": 9,
    "title": "Fan-out по ключу",
    "titleEN": "Fan-out by key",
    "goalRU": "Разложить поток значений по N выходам так, чтобы значения с одним ключом шли в один выход и в порядке поступления — как сообщения по партициям Kafka.",
    "contractRU": [
      "n < 1 считается как 1; Route возвращает ровно n выходов.",
      "Значения с одним ключом всегда идут в один и тот же выход и в порядке поступления; разные ключи расходятся по выходам.",
      "До отмены каждое значение доставляется ровно один раз; значение в пути при отмене отбрасывается.",
      "Все выходы закрываются после закрытия in или отмены ctx — и те, в которые ничего не пришло.",
      "Пока выход не читают, Route ждёт: медленный читатель тормозит всех, значения не копятся в памяти; отмена прерывает и это ожидание.",
      "in принадлежит отправителю: Route его не закрывает."
    ],
    "contractEN": [
      "n < 1 means 1; Route returns exactly n outputs.",
      "Values with the same key always go to the same output, in arrival order; different keys spread over the outputs.",
      "Until cancellation every value is delivered exactly once; a value in flight at cancellation is dropped.",
      "All outputs are closed after in is closed or ctx is done — including outputs that got nothing.",
      "While an output is not read, Route waits: a slow reader holds back all of them and values do not pile up in memory; cancellation ends that wait too.",
      "in belongs to its sender: Route never closes it."
    ],
    "planTasks": [
      "w9-sat-7"
    ],
    "links": [
      "c13",
      "c18",
      "sim3"
    ],
    "katas": [
      "k3-2"
    ],
    "hints": [
      "Одна горутина-маршрутизатор: читает in, считает номер выхода по ключу, отправляет. Раз горутина одна, порядок внутри ключа сохраняется сам.",
      "Номер выхода — хеш ключа по модулю n: hash/fnv (fnv.New32a) даёт одно и то же число для одного ключа.",
      "Закрывает выходы тот, кто в них пишет: в маршрутизаторе — defer с циклом close.",
      "Обе точки ожидания — чтение in и отправка в выход — в select с <-ctx.Done()."
    ],
    "talkEN": "Route has one goroutine that reads the input, hashes each value's key with FNV and sends the value to output hash mod n. A key always lands on the same output, and with a single router it keeps its order — the same idea as Kafka partitions. The router owns the outputs and closes all of them on any exit, including outputs that never got a value. Both waits, reading the input and sending, sit in a select with ctx.Done(). The trade-off is head-of-line blocking: a slow reader holds back every output; dropping instead would need a select with default and a drop counter.",
    "invariantsRU": [
      "Один маршрутизатор: номер выхода — хеш ключа `% n`, `n < 1` → 1.",
      "Чтение `in` и отправка в выход — в `select` с `<-ctx.Done()`.",
      "Маршрутизатор закрывает все выходы в `defer`, пустые тоже; `in` не закрывать."
    ],
    "pitfalls": [
      "Горутина на значение для отправки → порядок внутри ключа теряется.",
      "Round-robin вместо ключа → один ключ попадает в разные выходы.",
      "Закрыть только выходы, куда что-то пришло → читатель пустого выхода ждёт вечно.",
      "Отправка без select → после отмены читатель ушёл, маршрутизатор висит навсегда.",
      "Новый maphash.Seed на каждое значение → у одного ключа разные номера выхода."
    ],
    "followUps": [
      "Медленного получателя — отбрасывать: select с default и счётчик потерь на выход. Какие гарантии останутся?",
      "Fan-out в смысле Cox-Buday — N стадий читают один вход: когда нужен он, когда маршрутизация, а когда хватит обычного пула?",
      "Число выходов меняется на ходу: почему хеш по модулю тогда перемешивает ключи и что делает consistent hashing?"
    ],
    "fixture": "docs/verification/fixtures/practice/fanout",
    "files": {
      "starter": {
        "name": "fanout.go",
        "code": "// Package fanout: a practice task. Replace the TODO with your solution.\npackage fanout\n\nimport \"context\"\n\n// Route sends each value from in to one of n outputs (n < 1 means 1), chosen\n// by its key: values with the same key always go to the same output, in the\n// order they arrived. One goroutine routes, so a slow reader of one output\n// holds back all of them. Every output is closed after in is closed or ctx is\n// done. Route never closes in: it belongs to its sender.\nfunc Route[T any](ctx context.Context, in <-chan T, n int, key func(T) string) []<-chan T {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "fanout_test.go",
        "code": "package fanout\n\nimport (\n\t\"context\"\n\t\"fmt\"\n\t\"runtime\"\n\t\"slices\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n)\n\ntype event struct {\n\taccount string\n\tseq     int\n}\n\nfunc byAccount(e event) string { return e.account }\n\nfunc source(events ...event) <-chan event {\n\tch := make(chan event)\n\tgo func() {\n\t\tdefer close(ch)\n\t\tfor _, e := range events {\n\t\t\tch <- e\n\t\t}\n\t}()\n\treturn ch\n}\n\n// readAll reads every output concurrently until all are closed.\nfunc readAll(t *testing.T, outs []<-chan event) [][]event {\n\tt.Helper()\n\tgot := make([][]event, len(outs))\n\tvar wg sync.WaitGroup\n\tfor i, out := range outs {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor e := range out {\n\t\t\t\tgot[i] = append(got[i], e)\n\t\t\t}\n\t\t}()\n\t}\n\tdone := make(chan struct{})\n\tgo func() {\n\t\twg.Wait()\n\t\tclose(done)\n\t}()\n\tselect {\n\tcase <-done:\n\tcase <-time.After(5 * time.Second):\n\t\tt.Fatal(\"not every output was closed\")\n\t}\n\treturn got\n}\n\nfunc waitUntil(t *testing.T, what string, cond func() bool) {\n\tt.Helper()\n\tdeadline := time.Now().Add(2 * time.Second)\n\tfor !cond() {\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatalf(\"timed out waiting for: %s\", what)\n\t\t}\n\t\ttime.Sleep(time.Millisecond)\n\t}\n}\n\nfunc events(accounts []string, perAccount int) []event {\n\tvar all []event\n\tfor seq := range perAccount {\n\t\tfor _, a := range accounts {\n\t\t\tall = append(all, event{a, seq})\n\t\t}\n\t}\n\treturn all\n}\n\nfunc TestSameKeySameOutputInOrder(t *testing.T) {\n\taccounts := []string{\"alice\", \"bob\", \"carol\", \"dave\", \"erin\"}\n\tgot := readAll(t, Route(context.Background(), source(events(accounts, 20)...), 3, byAccount))\n\tif len(got) != 3 {\n\t\tt.Fatalf(\"got %d outputs, want 3\", len(got))\n\t}\n\toutputOf := map[string]int{}\n\ttotal := 0\n\tfor i, out := range got {\n\t\tnext := map[string]int{}\n\t\tfor _, e := range out {\n\t\t\tif j, seen := outputOf[e.account]; seen && j != i {\n\t\t\t\tt.Fatalf(\"%s went to outputs %d and %d; one key must use one output\", e.account, j, i)\n\t\t\t}\n\t\t\toutputOf[e.account] = i\n\t\t\tif e.seq != next[e.account] {\n\t\t\t\tt.Fatalf(\"output %d: %s got seq %d, want %d: order inside a key is lost\", i, e.account, e.seq, next[e.account])\n\t\t\t}\n\t\t\tnext[e.account]++\n\t\t\ttotal++\n\t\t}\n\t}\n\tif total != len(accounts)*20 {\n\t\tt.Fatalf(\"delivered %d events, want %d\", total, len(accounts)*20)\n\t}\n}\n\n// Routing everything to one output keeps the order trivially; keys must spread.\nfunc TestKeysSpreadOverOutputs(t *testing.T) {\n\tvar accounts []string\n\tfor i := range 100 {\n\t\taccounts = append(accounts, fmt.Sprintf(\"acc-%d\", i))\n\t}\n\tgot := readAll(t, Route(context.Background(), source(events(accounts, 1)...), 4, byAccount))\n\tused := 0\n\tfor _, out := range got {\n\t\tif len(out) > 0 {\n\t\t\tused++\n\t\t}\n\t}\n\tif used < 2 {\n\t\tt.Fatalf(\"100 keys used %d of 4 outputs; route by key, not to one output\", used)\n\t}\n}\n\nfunc TestNonPositiveN(t *testing.T) {\n\tfor _, n := range []int{0, -3} {\n\t\tgot := readAll(t, Route(context.Background(), source(event{\"a\", 0}, event{\"b\", 0}), n, byAccount))\n\t\tif len(got) != 1 || len(got[0]) != 2 {\n\t\t\tt.Fatalf(\"n=%d: got %v, want one output with 2 events\", n, got)\n\t\t}\n\t}\n}\n\nfunc TestEveryOutputClosed(t *testing.T) {\n\t// One key, eight outputs: seven outputs get nothing, but each must still be closed.\n\tgot := readAll(t, Route(context.Background(), source(events([]string{\"only\"}, 3)...), 8, byAccount))\n\tvar lens []int\n\tfor _, out := range got {\n\t\tlens = append(lens, len(out))\n\t}\n\tslices.Sort(lens)\n\tif want := []int{0, 0, 0, 0, 0, 0, 0, 3}; !slices.Equal(lens, want) {\n\t\tt.Fatalf(\"output sizes %v, want %v\", lens, want)\n\t}\n}\n\nfunc TestCancelWithOpenInput(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tin := make(chan event) // never closed\n\touts := Route(ctx, in, 2, byAccount)\n\tcancel()\n\treadAll(t, outs)\n\twaitUntil(t, \"goroutines to exit\", func() bool { return runtime.NumGoroutine() <= before })\n}\n\n// Nobody reads: the router takes one value and waits on its send.\n// It must not drain in into buffers or goroutines.\nfunc TestRouterWaitsForReader(t *testing.T) {\n\tctx, cancel := context.WithCancel(context.Background())\n\tdefer cancel()\n\tin := make(chan event, 3)\n\tfor i := range 3 {\n\t\tin <- event{\"a\", i}\n\t}\n\tRoute(ctx, in, 2, byAccount)\n\twaitUntil(t, \"Route to take a value\", func() bool { return len(in) < 3 })\n\ttime.Sleep(50 * time.Millisecond)\n\tif left := len(in); left != 2 {\n\t\tt.Fatalf(\"%d of 3 values left in in, want 2: Route must wait for the reader, not pile values up\", left)\n\t}\n}\n\n// Nobody reads the outputs: a router blocked on a send must notice the cancellation.\nfunc TestCancelWithoutReading(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tin := make(chan event, 2)\n\tin <- event{\"a\", 0}\n\tin <- event{\"a\", 1}\n\touts := Route(ctx, in, 2, byAccount)\n\twaitUntil(t, \"Route to take a value\", func() bool { return len(in) < 2 })\n\tcancel()\n\twaitUntil(t, \"goroutines to exit while nobody reads\", func() bool { return runtime.NumGoroutine() <= before })\n\treadAll(t, outs)\n}"
      },
      "solution": {
        "name": "fanout.go",
        "code": "// Package fanout is the reference solution for the practice task:\n// route values to N outputs by key, like messages to Kafka partitions.\npackage fanout\n\nimport (\n\t\"context\"\n\t\"hash/fnv\"\n)\n\n// Route sends each value from in to one of n outputs (n < 1 means 1), chosen\n// by its key: values with the same key always go to the same output, in the\n// order they arrived. One goroutine routes, so a slow reader of one output\n// holds back all of them. Every output is closed after in is closed or ctx is\n// done. Route never closes in: it belongs to its sender.\nfunc Route[T any](ctx context.Context, in <-chan T, n int, key func(T) string) []<-chan T {\n\tn = max(n, 1)\n\touts := make([]chan T, n)\n\tresult := make([]<-chan T, n)\n\tfor i := range outs {\n\t\touts[i] = make(chan T)\n\t\tresult[i] = outs[i]\n\t}\n\tgo func() {\n\t\tdefer func() {\n\t\t\tfor _, out := range outs {\n\t\t\t\tclose(out)\n\t\t\t}\n\t\t}()\n\t\tfor {\n\t\t\tselect {\n\t\t\tcase <-ctx.Done():\n\t\t\t\treturn\n\t\t\tcase v, ok := <-in:\n\t\t\t\tif !ok {\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\tselect {\n\t\t\t\tcase outs[partition(key(v), n)] <- v:\n\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}()\n\treturn result\n}\n\n// partition maps a key to an output index; the same key always gives the same index.\nfunc partition(key string, n int) int {\n\th := fnv.New32a()\n\th.Write([]byte(key))\n\treturn int(h.Sum32() % uint32(n))\n}"
      }
    }
  },
  {
    "id": "p-dlq",
    "code": "W9-3",
    "week": 9,
    "title": "Потребитель с DLQ: ретраи, ядовитое сообщение, парковка ключа",
    "titleEN": "A consumer with a DLQ: retries, a poison message, a parked key",
    "goalRU": "Потребитель повторяет временные ошибки и не повторяет постоянные, отправляет ядовитое сообщение в DLQ, не нарушая порядок по ключу, и фиксирует offset только после исхода — ни одно сообщение не теряется.",
    "contractRU": [
      "Run(ctx, in) читает сообщения по порядку и отдаёт каждое Handle; закрытый in — return nil, отменённый ctx — его ошибка.",
      "Временная ошибка — повтор после Sleep(ctx, Backoff(attempt)), attempt считается с 1; всего не больше MaxAttempts попыток (меньше 1 — как 1), после последней паузы нет.",
      "Ошибка, которая оборачивает ErrPermanent (проверка errors.Is), — без повторов. Постоянная ошибка или кончились попытки — PublishDLQ с причиной, которая оборачивает ошибку обработчика.",
      "После ухода сообщения в DLQ его ключ паркуется: следующие сообщения ключа идут в DLQ с причиной, которая оборачивает ErrKeyParked, без вызова Handle; другие ключи обрабатываются дальше.",
      "Commit(offset) — только после исхода: обработано или опубликовано в DLQ; offset растут, каждый один раз. Настоящий Kafka-клиент фиксирует offset + 1 — следующий для чтения; здесь Commit получает offset самого сообщения.",
      "Отказ PublishDLQ — Run возвращает ошибку, которая его оборачивает, и не коммитит: после перезапуска сообщение прочитают снова. Ошибка Sleep — Run сразу её возвращает."
    ],
    "contractEN": [
      "Run(ctx, in) reads messages in order and passes each to Handle; a closed in gives return nil, a cancelled ctx gives its error.",
      "A temporary error is retried after Sleep(ctx, Backoff(attempt)), with attempt counted from 1; at most MaxAttempts attempts in all (below 1 means 1), and no pause after the last one.",
      "An error that wraps ErrPermanent (checked with errors.Is) is not retried. A permanent error or the last attempt sends the message to PublishDLQ with a reason that wraps the handler's error.",
      "Once a message goes to the DLQ, its key is parked: later messages of the key go to the DLQ with a reason that wraps ErrKeyParked, without calling Handle; other keys keep being processed.",
      "Commit(offset) only after the outcome: handled or published to the DLQ; offsets grow, each once. A real Kafka client commits offset + 1, the next one to read; here Commit gets the offset of the message itself.",
      "A PublishDLQ failure makes Run return an error that wraps it, without a commit: after a restart the message is read again. A Sleep error is returned by Run at once."
    ],
    "planTasks": [
      "w9-sat-9"
    ],
    "links": [
      "c53",
      "q43",
      "c39",
      "c52"
    ],
    "katas": [
      "k3-2"
    ],
    "refs": [
      {
        "t": "Apache Kafka: Message Delivery Semantics",
        "u": "https://kafka.apache.org/documentation/#semantics"
      },
      {
        "t": "errors: Is",
        "u": "https://pkg.go.dev/errors#Is"
      }
    ],
    "hints": [
      "Цикл Run — for с select по <-ctx.Done() и чтению из in. Обработку сообщения вынеси в метод, который возвращает ошибку, только если сообщение осталось без исхода.",
      "Попытки — for attempt := 1; ; attempt++: после ошибки сначала реши, конец ли это (постоянная или attempt == max(MaxAttempts, 1)), и только потом спи.",
      "Постоянную ошибку обработчик оборачивает — fmt.Errorf(\"…: %w\", ErrPermanent), поэтому errors.Is, а не ==.",
      "Запаркованные ключи — map[string]bool; ключ паркуется после успешной публикации в DLQ.",
      "Причину для DLQ оборачивай через %w — тест проверяет её через errors.Is."
    ],
    "talkEN": "The consumer reads a partition in order and commits an offset only after the message has an outcome: handled, or published to the dead-letter queue. A temporary error is retried with a growing pause, and the pause listens to ctx, so a shutdown does not wait for it. An error that wraps ErrPermanent is not retried, because a retry cannot fix bad data. When the attempts run out or the error is permanent, the message goes to the DLQ with its reason, and its key is parked: later messages of that key go to the DLQ too, because processing them would apply events out of order. Other keys keep flowing. If the DLQ itself fails, I return without a commit, so the message is read again after a restart: at least once, never lost. Duplicates are the job of the idempotent consumer, as in W9-1.",
    "invariantsRU": [
      "`Commit` — только после исхода: обработано или опубликовано в DLQ; отказ DLQ — `return` без коммита.",
      "Постоянная ошибка — `errors.Is(err, ErrPermanent)`, без повторов; пауза — только между попытками и через `Sleep(ctx, …)`.",
      "Ключ паркуется после ухода в DLQ: следующие сообщения ключа — в DLQ с `ErrKeyParked`, остальные ключи идут дальше."
    ],
    "pitfalls": [
      "Коммит до обработки → падение посреди обработки теряет сообщение (q43).",
      "err == ErrPermanent → обёрнутая ошибка не распознана, ядовитое сообщение повторяется MaxAttempts раз.",
      "Без парковки → K#2 применяется раньше K#1, который лежит в DLQ: порядок по ключу сломан.",
      "Парковка всех ключей → одно ядовитое сообщение останавливает всю партицию.",
      "Ошибка PublishDLQ проигнорирована → offset закоммичен, а сообщение не обработано и не в DLQ — потеряно.",
      "time.Sleep вместо Sleep(ctx, …) → остановка сервиса ждёт всю паузу."
    ],
    "followUps": [
      "Вариация (≈10 мин): та же логика у relay W9-1 — у события attempts, после N неудачных Publish — dead, более позднее событие того же ключа ждёт раннее. После dead продолжать ключ или парковать, как здесь, — чем платим в каждом случае?",
      "Парковка живёт в памяти: после перезапуска ключ снова обрабатывается. Где хранить запаркованные ключи и кто их разбирает?",
      "Пауза между попытками держит всю партицию: что будет, если суммарная пауза больше max.poll.interval.ms (в Java-клиенте по умолчанию 5 минут)? Когда нужны retry-топики и что они делают с порядком?",
      "Обработчик вернул ошибку из-за отмены ctx на последней попытке: что сделает твой Run и как не отправлять сообщение в DLQ при остановке сервиса?"
    ],
    "fixture": "docs/verification/fixtures/practice/dlq",
    "files": {
      "starter": {
        "name": "dlq.go",
        "code": "// Package dlq: a practice task. Replace each TODO with your solution.\npackage dlq\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"time\"\n)\n\nvar (\n\t// ErrPermanent marks an error that a retry cannot fix; the handler wraps it with %w.\n\tErrPermanent = errors.New(\"permanent failure\")\n\t// ErrKeyParked is the DLQ reason for a message whose key already has a message in the DLQ.\n\tErrKeyParked = errors.New(\"key parked\")\n)\n\ntype Message struct {\n\tKey    string\n\tOffset int64\n\tValue  []byte\n}\n\n// Consumer reads messages one by one. All functions must be set; MaxAttempts below 1 means 1.\ntype Consumer struct {\n\tHandle      func(ctx context.Context, m Message) error\n\tPublishDLQ  func(ctx context.Context, m Message, reason error) error\n\tCommit      func(offset int64)\n\tMaxAttempts int\n\tBackoff     func(attempt int) time.Duration\n\tSleep       func(ctx context.Context, d time.Duration) error\n}\n\n// Run processes messages in order until in is closed (return nil) or ctx is done (return its error):\n//   - a temporary error is retried after Sleep(ctx, Backoff(attempt)), MaxAttempts attempts in all;\n//   - an error that wraps ErrPermanent is not retried;\n//   - when the attempts run out or the error is permanent, the message goes to the DLQ with a reason\n//     that wraps the handler's error, and its key is parked: later messages of that key go to the DLQ\n//     with a reason that wraps ErrKeyParked, without calling Handle;\n//   - Commit(offset) only after the outcome: handled or published to the DLQ;\n//   - if PublishDLQ fails, Run returns an error and does not commit;\n//   - if Sleep fails, Run returns its error at once.\nfunc (c *Consumer) Run(ctx context.Context, in <-chan Message) error {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "dlq_test.go",
        "code": "package dlq\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"fmt\"\n\t\"reflect\"\n\t\"testing\"\n\t\"time\"\n)\n\nvar errTemp = errors.New(\"broker timeout\")\n\ntype dead struct {\n\tm      Message\n\treason error\n}\n\n// rig records what the consumer does; Run is called in the test goroutine, so no locks are needed.\ntype rig struct {\n\thandled  []int64\n\tdlq      []dead\n\tcommits  []int64\n\tsleeps   []time.Duration\n\tdlqErr   error\n\tconsumer *Consumer\n}\n\nfunc newRig(maxAttempts int, handle func(m Message, attempt int) error) *rig {\n\tr := &rig{}\n\tattempts := map[int64]int{}\n\tr.consumer = &Consumer{\n\t\tHandle: func(_ context.Context, m Message) error {\n\t\t\tattempts[m.Offset]++\n\t\t\tr.handled = append(r.handled, m.Offset)\n\t\t\treturn handle(m, attempts[m.Offset])\n\t\t},\n\t\tPublishDLQ: func(_ context.Context, m Message, reason error) error {\n\t\t\tif r.dlqErr != nil {\n\t\t\t\treturn r.dlqErr\n\t\t\t}\n\t\t\tr.dlq = append(r.dlq, dead{m, reason})\n\t\t\treturn nil\n\t\t},\n\t\tCommit:      func(offset int64) { r.commits = append(r.commits, offset) },\n\t\tMaxAttempts: maxAttempts,\n\t\tBackoff:     func(attempt int) time.Duration { return time.Duration(attempt) * 10 * time.Millisecond },\n\t\tSleep: func(_ context.Context, d time.Duration) error {\n\t\t\tr.sleeps = append(r.sleeps, d)\n\t\t\treturn nil\n\t\t},\n\t}\n\treturn r\n}\n\nfunc feed(ms ...Message) <-chan Message {\n\tin := make(chan Message, len(ms))\n\tfor _, m := range ms {\n\t\tin <- m\n\t}\n\tclose(in)\n\treturn in\n}\n\nfunc msg(key string, offset int64) Message {\n\treturn Message{Key: key, Offset: offset, Value: []byte(fmt.Sprintf(\"%s#%d\", key, offset))}\n}\n\nfunc (r *rig) run(t *testing.T, ms ...Message) error {\n\tt.Helper()\n\tdone := make(chan error, 1)\n\tgo func() { done <- r.consumer.Run(context.Background(), feed(ms...)) }()\n\tselect {\n\tcase err := <-done:\n\t\treturn err\n\tcase <-time.After(5 * time.Second):\n\t\tt.Fatal(\"Run did not return after the channel was closed\")\n\t\treturn nil\n\t}\n}\n\nfunc TestRetryThenSuccess(t *testing.T) {\n\tr := newRig(5, func(_ Message, attempt int) error {\n\t\tif attempt < 3 {\n\t\t\treturn errTemp\n\t\t}\n\t\treturn nil\n\t})\n\tif err := r.run(t, msg(\"K\", 1)); err != nil {\n\t\tt.Fatalf(\"Run: %v\", err)\n\t}\n\tif len(r.handled) != 3 || len(r.dlq) != 0 {\n\t\tt.Fatalf(\"handled %v, DLQ %v; want three calls and no DLQ\", r.handled, r.dlq)\n\t}\n\tif want := []time.Duration{10 * time.Millisecond, 20 * time.Millisecond}; !reflect.DeepEqual(r.sleeps, want) {\n\t\tt.Fatalf(\"pauses %v, want Backoff(1) and Backoff(2) = %v\", r.sleeps, want)\n\t}\n\tif !reflect.DeepEqual(r.commits, []int64{1}) {\n\t\tt.Fatalf(\"commits %v, want [1] after the success\", r.commits)\n\t}\n}\n\nfunc TestPermanentErrorIsNotRetried(t *testing.T) {\n\tr := newRig(5, func(Message, int) error { return fmt.Errorf(\"account closed: %w\", ErrPermanent) })\n\tif err := r.run(t, msg(\"K\", 1)); err != nil {\n\t\tt.Fatalf(\"Run: %v\", err)\n\t}\n\tif len(r.handled) != 1 || len(r.sleeps) != 0 {\n\t\tt.Fatalf(\"handled %d times with pauses %v; a wrapped ErrPermanent must not be retried\", len(r.handled), r.sleeps)\n\t}\n\tif len(r.dlq) != 1 || !errors.Is(r.dlq[0].reason, ErrPermanent) {\n\t\tt.Fatalf(\"DLQ %v; want the message with a reason that wraps ErrPermanent\", r.dlq)\n\t}\n\tif !reflect.DeepEqual(r.commits, []int64{1}) {\n\t\tt.Fatalf(\"commits %v, want [1] after the DLQ\", r.commits)\n\t}\n}\n\nfunc TestAttemptsRunOut(t *testing.T) {\n\tr := newRig(3, func(Message, int) error { return errTemp })\n\tif err := r.run(t, msg(\"K\", 1)); err != nil {\n\t\tt.Fatalf(\"Run: %v\", err)\n\t}\n\tif len(r.handled) != 3 {\n\t\tt.Fatalf(\"handled %d times, want exactly MaxAttempts = 3\", len(r.handled))\n\t}\n\tif len(r.sleeps) != 2 {\n\t\tt.Fatalf(\"pauses %v; want two — none after the last attempt\", r.sleeps)\n\t}\n\tif len(r.dlq) != 1 || !errors.Is(r.dlq[0].reason, errTemp) {\n\t\tt.Fatalf(\"DLQ %v; want the message with a reason that wraps the last error\", r.dlq)\n\t}\n\tif !reflect.DeepEqual(r.commits, []int64{1}) {\n\t\tt.Fatalf(\"commits %v, want [1]\", r.commits)\n\t}\n\n\tone := newRig(0, func(Message, int) error { return errTemp })\n\tif err := one.run(t, msg(\"K\", 1)); err != nil || len(one.handled) != 1 || len(one.dlq) != 1 {\n\t\tt.Fatalf(\"MaxAttempts 0: err %v, handled %v, DLQ %v; want one attempt, then DLQ\", err, one.handled, one.dlq)\n\t}\n}\n\nfunc TestKeyParked(t *testing.T) {\n\tr := newRig(3, func(m Message, _ int) error {\n\t\tif m.Offset == 1 {\n\t\t\treturn fmt.Errorf(\"bad payload: %w\", ErrPermanent)\n\t\t}\n\t\treturn nil\n\t})\n\tif err := r.run(t, msg(\"K\", 1), msg(\"K\", 2), msg(\"J\", 3)); err != nil {\n\t\tt.Fatalf(\"Run: %v\", err)\n\t}\n\tif !reflect.DeepEqual(r.handled, []int64{1, 3}) {\n\t\tt.Fatalf(\"handled %v; want [1 3]: K#2 is parked without calling Handle, J#1 is processed\", r.handled)\n\t}\n\tif len(r.dlq) != 2 || r.dlq[1].m.Offset != 2 || !errors.Is(r.dlq[1].reason, ErrKeyParked) {\n\t\tt.Fatalf(\"DLQ %v; want K#1, then K#2 with a reason that wraps ErrKeyParked\", r.dlq)\n\t}\n\tif !reflect.DeepEqual(r.commits, []int64{1, 2, 3}) {\n\t\tt.Fatalf(\"commits %v, want [1 2 3]\", r.commits)\n\t}\n}\n\nfunc TestDLQFailureStopsWithoutCommit(t *testing.T) {\n\terrDown := errors.New(\"dlq topic unavailable\")\n\tr := newRig(2, func(m Message, _ int) error {\n\t\tif m.Offset == 2 {\n\t\t\treturn ErrPermanent\n\t\t}\n\t\treturn nil\n\t})\n\tr.dlqErr = errDown\n\terr := r.run(t, msg(\"K\", 1), msg(\"K\", 2), msg(\"K\", 3))\n\tif !errors.Is(err, errDown) {\n\t\tt.Fatalf(\"Run returned %v; want the error of PublishDLQ\", err)\n\t}\n\tif !reflect.DeepEqual(r.commits, []int64{1}) {\n\t\tt.Fatalf(\"commits %v; want [1]: offset 2 is not committed, so the message is read again\", r.commits)\n\t}\n\tif !reflect.DeepEqual(r.handled, []int64{1, 2}) {\n\t\tt.Fatalf(\"handled %v; want [1 2]: Run stops at the failed message\", r.handled)\n\t}\n}\n\nfunc TestCancelDuringPause(t *testing.T) {\n\tctx, cancel := context.WithCancel(context.Background())\n\tdefer cancel()\n\tr := newRig(5, func(Message, int) error { return errTemp })\n\tr.consumer.Backoff = func(int) time.Duration { return time.Hour }\n\tr.consumer.Sleep = func(ctx context.Context, d time.Duration) error {\n\t\tcancel() // the service stops while the consumer waits\n\t\tselect {\n\t\tcase <-ctx.Done():\n\t\t\treturn ctx.Err()\n\t\tcase <-time.After(d):\n\t\t\treturn nil\n\t\t}\n\t}\n\tdone := make(chan error, 1)\n\tgo func() { done <- r.consumer.Run(ctx, feed(msg(\"K\", 1), msg(\"K\", 2))) }()\n\tselect {\n\tcase err := <-done:\n\t\tif !errors.Is(err, context.Canceled) {\n\t\t\tt.Fatalf(\"Run returned %v, want context.Canceled\", err)\n\t\t}\n\tcase <-time.After(5 * time.Second):\n\t\tt.Fatal(\"Run did not return after cancellation during the pause\")\n\t}\n\tif len(r.commits) != 0 || len(r.dlq) != 0 || len(r.handled) != 1 {\n\t\tt.Fatalf(\"commits %v, DLQ %v, handled %v; want nothing committed or dead-lettered after one attempt\", r.commits, r.dlq, r.handled)\n\t}\n}\n\nfunc TestCommitOrder(t *testing.T) {\n\tr := newRig(3, func(m Message, attempt int) error {\n\t\tswitch {\n\t\tcase m.Key == \"P\":\n\t\t\treturn ErrPermanent\n\t\tcase m.Key == \"T\" && attempt == 1:\n\t\t\treturn errTemp\n\t\tcase m.Key == \"D\":\n\t\t\treturn errTemp\n\t\t}\n\t\treturn nil\n\t})\n\tvar ms []Message\n\tfor i, key := range []string{\"A\", \"T\", \"P\", \"B\", \"P\", \"D\", \"A\", \"T\", \"D\", \"B\"} {\n\t\tms = append(ms, msg(key, int64(100+i)))\n\t}\n\tif err := r.run(t, ms...); err != nil {\n\t\tt.Fatalf(\"Run: %v\", err)\n\t}\n\tvar want []int64\n\tfor _, m := range ms {\n\t\twant = append(want, m.Offset)\n\t}\n\tif !reflect.DeepEqual(r.commits, want) {\n\t\tt.Fatalf(\"commits %v; want every offset once, in order: %v\", r.commits, want)\n\t}\n\tif len(r.dlq) != 4 {\n\t\tt.Fatalf(\"DLQ %v; want P twice and D twice\", r.dlq)\n\t}\n}"
      },
      "solution": {
        "name": "dlq.go",
        "code": "// Package dlq is the reference solution for a practice task: a consumer that retries temporary\n// errors, sends a message it cannot process to a dead-letter queue and parks its key.\npackage dlq\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"fmt\"\n\t\"time\"\n)\n\nvar (\n\t// ErrPermanent marks an error that a retry cannot fix; the handler wraps it with %w.\n\tErrPermanent = errors.New(\"permanent failure\")\n\t// ErrKeyParked is the DLQ reason for a message whose key already has a message in the DLQ.\n\tErrKeyParked = errors.New(\"key parked\")\n)\n\ntype Message struct {\n\tKey    string\n\tOffset int64\n\tValue  []byte\n}\n\n// Consumer reads messages one by one. All functions must be set; MaxAttempts below 1 means 1.\ntype Consumer struct {\n\tHandle      func(ctx context.Context, m Message) error\n\tPublishDLQ  func(ctx context.Context, m Message, reason error) error\n\tCommit      func(offset int64)\n\tMaxAttempts int\n\tBackoff     func(attempt int) time.Duration\n\tSleep       func(ctx context.Context, d time.Duration) error\n}\n\n// Run processes messages until in is closed (nil) or ctx is done (its error). It stops with an\n// error, without committing, when the DLQ refuses a message: the message must not be lost.\nfunc (c *Consumer) Run(ctx context.Context, in <-chan Message) error {\n\tparked := map[string]bool{}\n\tfor {\n\t\tselect {\n\t\tcase <-ctx.Done():\n\t\t\treturn ctx.Err()\n\t\tcase m, ok := <-in:\n\t\t\tif !ok {\n\t\t\t\treturn nil\n\t\t\t}\n\t\t\tif err := c.process(ctx, m, parked); err != nil {\n\t\t\t\treturn err\n\t\t\t}\n\t\t\tc.Commit(m.Offset)\n\t\t}\n\t}\n}\n\n// process returns nil once the message has an outcome: handled or published to the DLQ.\nfunc (c *Consumer) process(ctx context.Context, m Message, parked map[string]bool) error {\n\tif parked[m.Key] {\n\t\treturn c.deadLetter(ctx, m, fmt.Errorf(\"key %q: %w\", m.Key, ErrKeyParked), parked)\n\t}\n\tattempts := max(c.MaxAttempts, 1)\n\tfor attempt := 1; ; attempt++ {\n\t\terr := c.Handle(ctx, m)\n\t\tif err == nil {\n\t\t\treturn nil\n\t\t}\n\t\tif errors.Is(err, ErrPermanent) || attempt == attempts {\n\t\t\treturn c.deadLetter(ctx, m, fmt.Errorf(\"attempt %d of %d: %w\", attempt, attempts, err), parked)\n\t\t}\n\t\tif err := c.Sleep(ctx, c.Backoff(attempt)); err != nil {\n\t\t\treturn err\n\t\t}\n\t}\n}\n\n// deadLetter publishes the message with its reason and parks the key, so later messages\n// of the key do not overtake it.\nfunc (c *Consumer) deadLetter(ctx context.Context, m Message, reason error, parked map[string]bool) error {\n\tif err := c.PublishDLQ(ctx, m, reason); err != nil {\n\t\treturn fmt.Errorf(\"offset %d: publish to DLQ: %w\", m.Offset, err)\n\t}\n\tparked[m.Key] = true\n\treturn nil\n}"
      }
    }
  },
  {
    "id": "p-poolbuf",
    "code": "W9-4",
    "week": 9,
    "title": "sync.Pool без утечки данных: буфер на повтор",
    "titleEN": "sync.Pool without leaking data: a reusable buffer",
    "goalRU": "Переиспользовать буферы форматирования через sync.Pool и не отдать вызывающему ни байтов чужого вызова, ни памяти буфера, который уже вернулся в пул.",
    "contractRU": [
      "Render(rows) форматирует строки как \"0:a;1:b;\" — индекс, двоеточие, строка, точка с запятой — через буфер из bufs (sync.Pool).",
      "Буфер из пула очищается перед использованием: в результате нет байтов прошлого вызова.",
      "Результат — своя копия: следующий вызов, который возьмёт тот же буфер, не меняет прошлый результат.",
      "Render безопасна из многих горутин; Render(nil) — пустой результат.",
      "Отдельно, без теста: бенчмарк sync.Map против map с мьютексом при частой перезаписи одних и тех же ключей — запусти локально и посмотри сам."
    ],
    "contractEN": [
      "Render(rows) formats the rows as \"0:a;1:b;\" — index, colon, row, semicolon — with a buffer from bufs (sync.Pool).",
      "A buffer from the pool is reset before use: the result has no bytes of an earlier call.",
      "The result is its own copy: a later call that takes the same buffer does not change an earlier result.",
      "Render is safe from many goroutines; Render(nil) gives an empty result.",
      "Separately, with no test: benchmark sync.Map against a map with a mutex when the same keys are overwritten often — run it locally and see for yourself."
    ],
    "planTasks": [
      "w9-sat-10"
    ],
    "links": [
      "c24",
      "c15",
      "c74"
    ],
    "refs": [
      {
        "t": "sync: Pool",
        "u": "https://pkg.go.dev/sync#Pool"
      },
      {
        "t": "sync: Map",
        "u": "https://pkg.go.dev/sync#Map"
      },
      {
        "t": "bytes: Clone",
        "u": "https://pkg.go.dev/bytes#Clone"
      }
    ],
    "hints": [
      "Get может вернуть буфер, которым уже пользовались: Reset — первым делом.",
      "b.Bytes() смотрит во внутренний массив буфера. После Put его перепишет следующий вызов — верни bytes.Clone(b.Bytes()).",
      "defer bufs.Put(b) выполняется после того, как вычислено возвращаемое значение: копия к этому моменту уже сделана.",
      "Пул может выбросить любой объект в любой момент: New должен уметь сделать новый буфер, а хранить в пуле состояние нельзя."
    ],
    "talkEN": "Render borrows a bytes.Buffer from a sync.Pool, so a busy service does not allocate a new buffer for every call. Two rules make it safe. First, a pooled buffer may still hold an earlier caller's bytes, so I reset it before writing. Second, the result must not point into the buffer: after Put, the next caller writes into the same memory and would change a result I already returned. So I return a copy made with bytes.Clone, and only then the buffer goes back. The pool may drop any object at any time, so it is a cache of spare memory, not a place to keep state. sync.Map is the other specialised type here: its documentation says it pays off when keys are written once and read many times, or when goroutines work on disjoint sets of keys. For frequent overwrites of the same keys a plain map with a mutex is the default, and I would measure before switching.",
    "invariantsRU": [
      "`Reset` сразу после `Get`: буфер из пула может хранить байты прошлого вызова.",
      "Наружу — копия (`bytes.Clone`), а не `b.Bytes()`: после `Put` буфер перепишет следующий вызов.",
      "Пул — кэш свободной памяти: объект может исчезнуть в любой момент, состояние в нём не хранят."
    ],
    "pitfalls": [
      "Без Reset → в результате хвост прошлого вызова.",
      "return b.Bytes() → результат меняется, когда буфер берёт следующий вызов; под -race — гонка данных.",
      "Один общий буфер на пакет вместо пула → гонка данных между горутинами.",
      "Put раньше копии → тот же буфер может взять другой вызов, пока копия ещё делается. Тесты ловят это не всегда: держи порядок — копия, потом Put.",
      "sync.Map «для скорости» при частой перезаписи одних ключей → по документации он рассчитан на другие случаи; сначала бенчмарк."
    ],
    "followUps": [
      "Один огромный вызов раздул буфер до 10 МБ, и он вернулся в пул. Чем это плохо и как не возвращать слишком большие буферы?",
      "Как по профилю памяти понять, что аллокации буферов вообще заметны и пул нужен?",
      "Бенчмарк sync.Map против map с RWMutex: на чтении одних и тех же ключей и на частой перезаписи. Что показал у тебя и совпало ли с документацией?"
    ],
    "katas": [
      "s5-1"
    ],
    "fixture": "docs/verification/fixtures/practice/poolbuf",
    "files": {
      "starter": {
        "name": "poolbuf.go",
        "code": "// Package poolbuf: a practice task. Replace the TODO with your solution.\npackage poolbuf\n\nimport (\n\t\"bytes\"\n\t\"sync\"\n)\n\nvar bufs = sync.Pool{New: func() any { return new(bytes.Buffer) }}\n\n// Render formats rows as \"0:a;1:b;\" — index, colon, row, semicolon — using a buffer from bufs.\n// The result belongs to the caller: later calls must not change it. Safe from many goroutines.\nfunc Render(rows []string) []byte {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "poolbuf_test.go",
        "code": "package poolbuf\n\nimport (\n\t\"fmt\"\n\t\"sync\"\n\t\"testing\"\n)\n\nfunc TestFormat(t *testing.T) {\n\tif got := string(Render([]string{\"a\", \"b\"})); got != \"0:a;1:b;\" {\n\t\tt.Fatalf(\"Render(a, b) = %q, want %q\", got, \"0:a;1:b;\")\n\t}\n\tif got := Render(nil); len(got) != 0 {\n\t\tt.Fatalf(\"Render(nil) = %q, want an empty result\", got)\n\t}\n}\n\n// Buffers come back from the pool with the bytes of an earlier call.\nfunc TestNoLeftoversFromPreviousUse(t *testing.T) {\n\tfor range 200 {\n\t\tif got := string(Render([]string{\"a\", \"b\"})); got != \"0:a;1:b;\" {\n\t\t\tt.Fatalf(\"Render(a, b) = %q: leftovers of an earlier call — reset the buffer before use\", got)\n\t\t}\n\t\tif got := string(Render([]string{\"x\"})); got != \"0:x;\" {\n\t\t\tt.Fatalf(\"Render(x) = %q, want %q\", got, \"0:x;\")\n\t\t}\n\t}\n}\n\n// A result must survive the next calls: its buffer goes back to the pool and is written again.\nfunc TestResultSurvivesReuse(t *testing.T) {\n\tvar wg sync.WaitGroup\n\tfor g := range 8 {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\trow := fmt.Sprintf(\"g%d\", g)\n\t\t\twant := \"0:\" + row + \";\"\n\t\t\tfor range 500 {\n\t\t\t\tr := Render([]string{row})\n\t\t\t\tRender([]string{\"zzzz\", \"yyyy\"})\n\t\t\t\tif string(r) != want {\n\t\t\t\t\tt.Errorf(\"a result changed after its buffer was reused: %q, want %q\", r, want)\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t}\n\t\t}()\n\t}\n\twg.Wait()\n}"
      },
      "solution": {
        "name": "poolbuf.go",
        "code": "// Package poolbuf is the reference solution for a practice task: reuse formatting buffers with\n// sync.Pool without leaking one call's bytes into another.\npackage poolbuf\n\nimport (\n\t\"bytes\"\n\t\"fmt\"\n\t\"sync\"\n)\n\nvar bufs = sync.Pool{New: func() any { return new(bytes.Buffer) }}\n\n// Render formats rows as \"0:a;1:b;\" into a new byte slice. The pooled buffer is reset before use,\n// and its bytes are copied out before it goes back: the next user overwrites them.\nfunc Render(rows []string) []byte {\n\tb := bufs.Get().(*bytes.Buffer)\n\tb.Reset()\n\tdefer bufs.Put(b)\n\tfor i, r := range rows {\n\t\tfmt.Fprintf(b, \"%d:%s;\", i, r)\n\t}\n\treturn bytes.Clone(b.Bytes())\n}"
      }
    }
  },
  {
    "id": "p-outboxsql",
    "code": "W9-5",
    "week": 9,
    "title": "Outbox на database/sql: событие в транзакции перевода",
    "titleEN": "Outbox on database/sql: the event in the transfer's transaction",
    "goalRU": "Записать событие перевода в outbox в той же транзакции, что и сам перевод, и сделать relay, который помечает событие опубликованным только после того, как брокер его принял.",
    "contractRU": [
      "TransferWithEvent(ctx, db, from, to, amount): списание, зачисление и INSERT INTO outbox — в одной транзакции через WithTx (дан в заготовке). Перевод не прошёл — события нет.",
      "RelayOnce(ctx, db, pub): самое старое неопубликованное событие (ORDER BY id LIMIT 1) → pub.Publish → UPDATE outbox SET published_at. Пустой outbox — (false, nil).",
      "Брокер отказал — вернуть его ошибку и событие не помечать: следующий вызов отправит его снова.",
      "Пометка не прошла после Publish — вернуть (false, ошибку): событие уже ушло, но осталось непомеченным и уйдёт ещё раз — доставка at-least-once.",
      "Тексты запросов — в комментариях заготовки: тест узнаёт запросы по началу."
    ],
    "contractEN": [
      "TransferWithEvent(ctx, db, from, to, amount): the debit, the credit and INSERT INTO outbox run in one transaction through WithTx, given in the starter. If the transfer fails, there is no event.",
      "RelayOnce(ctx, db, pub): the oldest unpublished event (ORDER BY id LIMIT 1) → pub.Publish → UPDATE outbox SET published_at. An empty outbox gives (false, nil).",
      "If the broker refuses, return its error and do not mark the event: the next call sends it again.",
      "If marking fails after Publish, return (false, the error): the event went out but stays unmarked and will go out again — at-least-once delivery.",
      "The statements are in the starter's comments: the test recognises them by how they begin."
    ],
    "planTasks": [
      "w9-mon-4"
    ],
    "links": [
      "c52",
      "q42",
      "c66",
      "c47"
    ],
    "refs": [
      {
        "t": "Go: Executing transactions",
        "u": "https://go.dev/doc/database/execute-transactions"
      },
      {
        "t": "microservices.io: Transactional outbox",
        "u": "https://microservices.io/patterns/data/transactional-outbox.html"
      }
    ],
    "hints": [
      "INSERT INTO outbox — через tx.ExecContext в той же функции, что и два UPDATE: откат перевода откатит и событие.",
      "QueryRowContext(…).Scan на пустой таблице возвращает sql.ErrNoRows: проверь errors.Is и верни (false, nil).",
      "Порядок в relay — Publish, потом UPDATE. Наоборот — событие помечено, а брокер его не получил: потеря.",
      "Ошибки Publish и UPDATE не глотай: relay зовут в цикле, и ошибка — единственный способ узнать, что событие не ушло или уйдёт ещё раз."
    ],
    "talkEN": "The transfer and its event are written in one transaction: two updates and an insert into the outbox table. If the credit fails, the whole transaction rolls back, so there is never an event about a transfer that did not happen. The relay reads the oldest unpublished event, gives it to the broker, and only then marks it published. If the broker refuses, I return its error and the event stays for the next run. If the process dies after publishing but before the update, the event goes out again later, so delivery is at least once and the consumer must deduplicate by the event ID. This is the minimal outbox: one event per run and one relay; batches with row locks for several relays and leases are the next steps.",
    "invariantsRU": [
      "Перевод и событие — одна транзакция: нет события без перевода и перевода без события.",
      "Пометка — только после того, как брокер принял событие.",
      "Ошибки брокера и пометки возвращаются: событие может уйти ещё раз, но не потеряется."
    ],
    "pitfalls": [
      "INSERT через db, а не tx → событие сохраняется, даже когда перевод откатился.",
      "Событие пишется отдельно, до транзакции перевода → при отказе зачисления остаётся событие о несостоявшемся переводе.",
      "UPDATE до Publish → брокер отказал, а событие уже помечено: оно потеряно.",
      "Ошибка Publish проглочена → relay помечает событие, которое никто не получил.",
      "Ошибка пометки проглочена → relay докладывает успех, а событие уйдёт повторно — потребитель должен быть к этому готов."
    ],
    "followUps": [
      "Два relay на одной базе: что случится с этим кодом и как это чинит SELECT … FOR UPDATE SKIP LOCKED (ката Д5.2)?",
      "Relay держит транзакцию, пока брокер отвечает. Как обойтись арендой — claimed_until — и чем она лучше (ката Д5.3)?",
      "Событие у брокера падает всегда. Что сделать, чтобы оно не держало остальные: попытки, dead и порядок по ключу (вариация задачи W9-3)?"
    ],
    "katas": [
      "d5-1"
    ],
    "fixture": "docs/verification/fixtures/practice-data/outboxsql",
    "files": {
      "starter": {
        "name": "outboxsql.go",
        "code": "// Package outboxsql: a practice task. Replace each TODO with your solution.\npackage outboxsql\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n)\n\n// WithTx runs fn in one transaction: Commit if fn succeeds, Rollback otherwise, also on panic.\n// It is the WithTx of the transactions task.\nfunc WithTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {\n\ttx, err := db.BeginTx(ctx, nil)\n\tif err != nil {\n\t\treturn fmt.Errorf(\"begin: %w\", err)\n\t}\n\tdefer tx.Rollback() // after Commit it does nothing\n\tif err := fn(tx); err != nil {\n\t\treturn err\n\t}\n\tif err := tx.Commit(); err != nil {\n\t\treturn fmt.Errorf(\"commit: %w\", err)\n\t}\n\treturn nil\n}\n\n// TransferWithEvent moves money and writes the event to the outbox in the same transaction:\n// either both are there, or neither is.\n//\n//\tUPDATE accounts SET balance = balance - $2 WHERE id = $1 -- from, amount\n//\tUPDATE accounts SET balance = balance + $2 WHERE id = $1 -- to, amount\n//\tINSERT INTO outbox (topic, payload) VALUES ($1, $2)      -- \"transfers\", {\"from\":…,\"to\":…,\"amount\":…}\nfunc TransferWithEvent(ctx context.Context, db *sql.DB, from, to string, amount int64) error {\n\t// TODO\n\tpanic(\"not implemented\")\n}\n\n// Publisher sends one event to the broker.\ntype Publisher interface {\n\tPublish(ctx context.Context, id int64, payload string) error\n}\n\n// RelayOnce publishes the oldest unpublished event and marks it; false — nothing to publish.\n// A mark that fails after Publish returns (false, err): the event went out, stays unmarked and goes out again.\n// It marks the event only after the broker accepted it: a crash in between publishes it again.\n//\n//\tSELECT id, payload FROM outbox WHERE published_at IS NULL ORDER BY id LIMIT 1\n//\tUPDATE outbox SET published_at = now() WHERE id = $1\nfunc RelayOnce(ctx context.Context, db *sql.DB, pub Publisher) (bool, error) {\n\t// TODO\n\tpanic(\"not implemented\")\n}"
      },
      "tests": {
        "name": "outboxsql_test.go",
        "code": "package outboxsql\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"strings\"\n\t\"sync\"\n\t\"testing\"\n)\n\nvar errBoom = errors.New(\"connection reset\")\n\n// committed returns the statements of committed transactions and those outside any transaction.\nfunc committed(ev []fakeEvent) []fakeEvent {\n\tdone := map[int]bool{}\n\tfor _, e := range ev {\n\t\tif e.kind == \"commit\" {\n\t\t\tdone[e.tx] = true\n\t\t}\n\t}\n\tvar out []fakeEvent\n\tfor _, e := range ev {\n\t\tif e.kind == \"exec\" && (e.tx == 0 || done[e.tx]) {\n\t\t\tout = append(out, e)\n\t\t}\n\t}\n\treturn out\n}\n\n// failCredit fails the credit statement, the one that adds to a balance.\nfunc failCredit(kind, q string, _ []any) fakeAnswer {\n\tif strings.HasPrefix(q, \"UPDATE accounts\") && strings.Contains(q, \"+\") {\n\t\treturn fakeAnswer{err: errBoom}\n\t}\n\treturn fakeAnswer{}\n}\n\nfunc TestEventInTheSameTransaction(t *testing.T) {\n\tdb, f := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{} })\n\tif err := TransferWithEvent(context.Background(), db, \"A\", \"B\", 300); err != nil {\n\t\tt.Fatal(err)\n\t}\n\tinserts := 0\n\tfor _, e := range f.log() {\n\t\tif strings.HasPrefix(e.query, \"INSERT INTO outbox\") {\n\t\t\tinserts++\n\t\t\tif e.tx == 0 {\n\t\t\t\tt.Fatalf(\"the outbox insert ran outside the transfer's transaction: %+v\", f.log())\n\t\t\t}\n\t\t}\n\t}\n\tif inserts != 1 {\n\t\tt.Fatalf(\"%d outbox inserts, want one event per transfer\", inserts)\n\t}\n}\n\nfunc TestNoEventWithoutTransfer(t *testing.T) {\n\tdb, f := newFakeDB(t, failCredit)\n\tif err := TransferWithEvent(context.Background(), db, \"A\", \"B\", 300); !errors.Is(err, errBoom) {\n\t\tt.Fatalf(\"credit failed: %v, want its error\", err)\n\t}\n\tfor _, e := range committed(f.log()) {\n\t\tif strings.HasPrefix(e.query, \"INSERT INTO outbox\") {\n\t\t\tt.Fatal(\"an event was stored for a transfer that did not happen\")\n\t\t}\n\t}\n}\n\ntype broker struct {\n\tfail bool\n\tgot  []int64\n}\n\nfunc (b *broker) Publish(_ context.Context, id int64, _ string) error {\n\tif b.fail {\n\t\treturn errBoom\n\t}\n\tb.got = append(b.got, id)\n\treturn nil\n}\n\n// outboxRow answers the relay's query with event 7; markErr fails the marking update.\nfunc outboxRow(markErr error) func(string, string, []any) fakeAnswer {\n\treturn func(kind, q string, _ []any) fakeAnswer {\n\t\tif strings.HasPrefix(q, \"UPDATE outbox\") {\n\t\t\treturn fakeAnswer{err: markErr}\n\t\t}\n\t\treturn fakeAnswer{cols: []string{\"id\", \"payload\"}, rows: [][]driver.Value{{int64(7), `{\"amount\":300}`}}}\n\t}\n}\n\nfunc TestRelayMarksAfterPublish(t *testing.T) {\n\tdb, f := newFakeDB(t, outboxRow(nil))\n\tb := &broker{}\n\tif sent, err := RelayOnce(context.Background(), db, b); !sent || err != nil || fmt.Sprint(b.got) != \"[7]\" {\n\t\tt.Fatalf(\"relay: %v, %v, published %v; want true, nil, [7]\", sent, err, b.got)\n\t}\n\tlast := f.log()[len(f.log())-1]\n\tif !strings.HasPrefix(last.query, \"UPDATE outbox\") || fmt.Sprint(last.args) != \"[7]\" {\n\t\tt.Fatalf(\"the last statement %q %v must mark event 7\", last.query, last.args)\n\t}\n}\n\nfunc TestRelayKeepsEventWhenBrokerFails(t *testing.T) {\n\tdb, f := newFakeDB(t, outboxRow(nil))\n\tif _, err := RelayOnce(context.Background(), db, &broker{fail: true}); !errors.Is(err, errBoom) {\n\t\tt.Fatalf(\"broker failed: %v, want its error\", err)\n\t}\n\tfor _, e := range f.log() {\n\t\tif strings.HasPrefix(e.query, \"UPDATE outbox\") {\n\t\t\tt.Fatal(\"the event was marked although the broker did not accept it — it is lost\")\n\t\t}\n\t}\n}\n\n// A crash between Publish and the update: the event went out but stays unmarked, and the next\n// RelayOnce sends it again — at-least-once, so consumers deduplicate by the event ID.\nfunc TestRelayReportsAFailedMark(t *testing.T) {\n\tdb, _ := newFakeDB(t, outboxRow(errBoom))\n\tb := &broker{}\n\tsent, err := RelayOnce(context.Background(), db, b)\n\tif sent || !errors.Is(err, errBoom) || fmt.Sprint(b.got) != \"[7]\" {\n\t\tt.Fatalf(\"mark failed after publish: %v, %v, published %v; want false, the error and event 7 published\", sent, err, b.got)\n\t}\n}\n\nfunc TestRelayNothingToDo(t *testing.T) {\n\tdb, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{cols: []string{\"id\", \"payload\"}} })\n\tb := &broker{}\n\tif sent, err := RelayOnce(context.Background(), db, b); sent || err != nil || len(b.got) != 0 {\n\t\tt.Fatalf(\"empty outbox: %v, %v, %v; want false, nil and nothing published\", sent, err, b.got)\n\t}\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "outboxsql.go",
        "code": "// Package outboxsql is the reference solution for the practice task: a transfer and its event\n// in one transaction, and a relay that marks an event only after the broker took it.\npackage outboxsql\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"errors\"\n\t\"fmt\"\n)\n\n// WithTx runs fn in one transaction: Commit if fn succeeds, Rollback otherwise, also on panic.\n// It is the WithTx of the transactions task.\nfunc WithTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {\n\ttx, err := db.BeginTx(ctx, nil)\n\tif err != nil {\n\t\treturn fmt.Errorf(\"begin: %w\", err)\n\t}\n\tdefer tx.Rollback() // after Commit it does nothing\n\tif err := fn(tx); err != nil {\n\t\treturn err\n\t}\n\tif err := tx.Commit(); err != nil {\n\t\treturn fmt.Errorf(\"commit: %w\", err)\n\t}\n\treturn nil\n}\n\n// TransferWithEvent moves money and writes the event to the outbox in the same transaction:\n// either both are there, or neither is.\nfunc TransferWithEvent(ctx context.Context, db *sql.DB, from, to string, amount int64) error {\n\treturn WithTx(ctx, db, func(tx *sql.Tx) error {\n\t\tif _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance - $2 WHERE id = $1`, from, amount); err != nil {\n\t\t\treturn fmt.Errorf(\"debit %s: %w\", from, err)\n\t\t}\n\t\tif _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance + $2 WHERE id = $1`, to, amount); err != nil {\n\t\t\treturn fmt.Errorf(\"credit %s: %w\", to, err)\n\t\t}\n\t\tpayload := fmt.Sprintf(`{\"from\":%q,\"to\":%q,\"amount\":%d}`, from, to, amount)\n\t\tif _, err := tx.ExecContext(ctx, `INSERT INTO outbox (topic, payload) VALUES ($1, $2)`, \"transfers\", payload); err != nil {\n\t\t\treturn fmt.Errorf(\"outbox: %w\", err)\n\t\t}\n\t\treturn nil\n\t})\n}\n\n// Publisher sends one event to the broker.\ntype Publisher interface {\n\tPublish(ctx context.Context, id int64, payload string) error\n}\n\n// RelayOnce publishes the oldest unpublished event and marks it; false — nothing to publish.\n// A mark that fails after Publish returns (false, err): the event went out, stays unmarked and goes out again.\n// It marks only after the broker confirmed: a crash in between publishes the event again (at-least-once).\nfunc RelayOnce(ctx context.Context, db *sql.DB, pub Publisher) (bool, error) {\n\tvar id int64\n\tvar payload string\n\terr := db.QueryRowContext(ctx, `SELECT id, payload FROM outbox WHERE published_at IS NULL ORDER BY id LIMIT 1`).Scan(&id, &payload)\n\tif errors.Is(err, sql.ErrNoRows) {\n\t\treturn false, nil\n\t}\n\tif err != nil {\n\t\treturn false, fmt.Errorf(\"next event: %w\", err)\n\t}\n\tif err := pub.Publish(ctx, id, payload); err != nil {\n\t\treturn false, fmt.Errorf(\"publish event %d: %w\", id, err)\n\t}\n\tif _, err := db.ExecContext(ctx, `UPDATE outbox SET published_at = now() WHERE id = $1`, id); err != nil {\n\t\treturn false, fmt.Errorf(\"mark event %d: %w\", id, err)\n\t}\n\treturn true, nil\n}"
      }
    }
  },
  {
    "id": "p-detached",
    "code": "W9-6",
    "week": 9,
    "goMin": "1.25",
    "title": "Итог после ухода клиента: WithoutCancel и свой таймаут",
    "titleEN": "An outcome after the client has gone: WithoutCancel and its own timeout",
    "goalRU": "Записать итог платежа, даже если клиент ушёл и контекст запроса отменён, — но с собственным дедлайном, чтобы зависшая база не держала запись вечно.",
    "contractRU": [
      "FinishPayment(ctx, db, id, status) выполняет UPDATE payments SET status = $2 WHERE id = $1.",
      "Клиент ушёл, ctx отменён — статус всё равно записан: деньги уже перемещены, статус не должен остаться «в процессе».",
      "Запись сохраняет значения ctx, но не его отмену, и имеет свой дедлайн SettleTimeout = 5 с. Тесты проверяют отмену и дедлайн; значения — в проговоре.",
      "База зависла — ошибка, которая оборачивает context.DeadlineExceeded, ровно через SettleTimeout.",
      "Тесты в testing/synctest: нужен Go 1.25+."
    ],
    "contractEN": [
      "FinishPayment(ctx, db, id, status) runs UPDATE payments SET status = $2 WHERE id = $1.",
      "The client has gone and ctx is cancelled: the status is still written, because the money has moved and the status must not stay «in progress».",
      "The write keeps the values of ctx but not its cancellation, and has its own deadline, SettleTimeout = 5 s. The tests check cancellation and the deadline; the values are for the talk.",
      "A stuck database: an error that wraps context.DeadlineExceeded after exactly SettleTimeout.",
      "The tests run in testing/synctest: needs Go 1.25+."
    ],
    "planTasks": [
      "w9-tue-5"
    ],
    "links": [
      "c22",
      "c68",
      "c72",
      "q10"
    ],
    "refs": [
      {
        "t": "context: WithoutCancel",
        "u": "https://pkg.go.dev/context@go1.27.3#WithoutCancel"
      },
      {
        "t": "context: WithTimeout",
        "u": "https://pkg.go.dev/context@go1.27.3#WithTimeout"
      },
      {
        "t": "database/sql: DB.ExecContext",
        "u": "https://pkg.go.dev/database/sql@go1.27.3#DB.ExecContext"
      }
    ],
    "hints": [
      "context.WithoutCancel(ctx) (Go 1.21) оставляет значения ctx — trace ID, пользователя — но убирает отмену и дедлайн.",
      "Без своего таймаута такая запись ждёт зависшую базу вечно: оберни её в context.WithTimeout(…, SettleTimeout) и defer cancel().",
      "Запись с ctx запроса → клиент ушёл, запись отменена, статус остался «в процессе».",
      "context.Background() тоже снимает отмену, но теряет значения ctx — trace ID записи пропадёт."
    ],
    "talkEN": "When a payment has already moved money, its final status must be written even if the client disconnected and the request context is cancelled. Using the request context would cancel the write and leave the payment in progress. So I derive the write's context with context dot WithoutCancel, which keeps the request values such as the trace ID but drops the cancellation and the deadline. Then I add my own timeout, five seconds, because a write without any deadline would wait for a stuck database forever. The error wraps the context error, so a stuck database shows up as DeadlineExceeded. Context dot Background would also ignore the cancellation, but it loses the values.",
    "invariantsRU": [
      "Запись не наследует отмену запроса: context.WithoutCancel(ctx).",
      "У записи свой дедлайн SettleTimeout и defer cancel().",
      "Ошибка оборачивает причину через %w: DeadlineExceeded различим через errors.Is."
    ],
    "pitfalls": [
      "Запись с ctx запроса → клиент ушёл, UPDATE отменён, статус остался «в процессе».",
      "WithoutCancel без таймаута → зависшая база держит запись вечно.",
      "go FinishPayment(...) после ответа → при остановке сервиса горутину никто не ждёт, и запись теряется.",
      "Ошибка через %v → errors.Is(err, context.DeadlineExceeded) — false."
    ],
    "followUps": [
      "Вариация: запись из горутины после ответа клиенту — чем go FinishPayment(...) хуже синхронной записи с WithoutCancel? Кто ждёт её при остановке сервиса?",
      "Что если и 5 секунд не хватило: как не потерять итог — повтор, очередь задач, outbox?",
      "Какие значения из ctx нужны записи и почему не стоит класть в ctx сами данные платежа?"
    ],
    "katas": [
      "d3-2"
    ],
    "fixture": "docs/verification/fixtures/practice-data/detached",
    "files": {
      "starter": {
        "name": "detached.go",
        "code": "// Package detached: a practice task. Replace the TODO with your solution.\n// The tests use testing/synctest: Go 1.25+.\npackage detached\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"time\"\n)\n\n// SettleTimeout bounds writing an outcome after the request has ended.\nconst SettleTimeout = 5 * time.Second\n\n// FinishPayment runs UPDATE payments SET status = $2 WHERE id = $1. The money has already moved, so\n// the outcome is written even when the client has gone and ctx is cancelled; the write keeps the\n// values of ctx and has its own deadline of SettleTimeout.\nfunc FinishPayment(ctx context.Context, db *sql.DB, id, status string) error {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "detached_test.go",
        "code": "package detached\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"database/sql/driver\"\n\t\"errors\"\n\t\"fmt\"\n\t\"io\"\n\t\"sync\"\n\t\"testing\"\n\t\"testing/synctest\"\n\t\"time\"\n)\n\nfunc ok(string, string, []any) fakeAnswer { return fakeAnswer{} }\n\nfunc TestClientAlreadyGone(t *testing.T) {\n\tdb, f := newFakeDB(t, ok)\n\tctx, cancel := context.WithCancel(context.Background())\n\tcancel()\n\tif err := FinishPayment(ctx, db, \"p1\", \"done\"); err != nil {\n\t\tt.Fatalf(\"client gone: %v — the outcome must still be written\", err)\n\t}\n\tev := f.log()\n\tif len(ev) != 1 || ev[0].kind != \"exec\" || fmt.Sprint(ev[0].args) != \"[p1 done]\" {\n\t\tt.Fatalf(\"statements: %+v, want one UPDATE with [p1 done]\", ev)\n\t}\n\tif !ev[0].deadline {\n\t\tt.Errorf(\"the write has no deadline: a stuck database would hold it forever\")\n\t}\n}\n\nfunc TestStuckDatabaseGivesUp(t *testing.T) {\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tdb, _ := newFakeDB(t, func(string, string, []any) fakeAnswer { return fakeAnswer{block: true} })\n\t\tctx, cancel := context.WithCancel(context.Background())\n\t\tcancel()\n\t\tstart := time.Now()\n\t\terr := FinishPayment(ctx, db, \"p1\", \"done\")\n\t\tif !errors.Is(err, context.DeadlineExceeded) || time.Since(start) != SettleTimeout {\n\t\t\tt.Fatalf(\"stuck database: %v after %v, want DeadlineExceeded after %v\", err, time.Since(start), SettleTimeout)\n\t\t}\n\t})\n}\n\n// ---- fakedb: a scripted database/sql driver for these tests; standard library only. ----\n\n// fakeAnswer is what the fake database returns for one statement.\ntype fakeAnswer struct {\n\tcols   []string\n\trows   [][]driver.Value\n\tfailAt int   // 1-based row whose Next returns err; 0 — no row error\n\terr    error // statement error when failAt is 0\n\tblock  bool  // wait until the context is done\n}\n\n// fakeEvent is one call the fake saw; tx is 0 outside a transaction.\ntype fakeEvent struct {\n\ttx       int\n\tkind     string // query, exec, begin, commit, rollback\n\tquery    string\n\targs     []any\n\tdeadline bool // the statement's context had a deadline\n}\n\ntype fakeDB struct {\n\tmu        sync.Mutex\n\tanswer    func(kind, query string, args []any) fakeAnswer\n\tcommitErr func(tx int) error\n\tevents    []fakeEvent\n\ttxs       int\n}\n\nfunc newFakeDB(t *testing.T, answer func(kind, query string, args []any) fakeAnswer) (*sql.DB, *fakeDB) {\n\tf := &fakeDB{answer: answer}\n\tdb := sql.OpenDB(f)\n\tt.Cleanup(func() { db.Close() })\n\treturn db, f\n}\n\nfunc (f *fakeDB) Connect(context.Context) (driver.Conn, error) { return &fakeConn{db: f}, nil }\nfunc (f *fakeDB) Driver() driver.Driver                        { return fakeDriver{} }\n\nfunc (f *fakeDB) record(e fakeEvent) {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\tf.events = append(f.events, e)\n}\n\n// log returns a copy of the events seen so far.\nfunc (f *fakeDB) log() []fakeEvent {\n\tf.mu.Lock()\n\tdefer f.mu.Unlock()\n\treturn append([]fakeEvent(nil), f.events...)\n}\n\ntype fakeDriver struct{}\n\nfunc (fakeDriver) Open(string) (driver.Conn, error) { return nil, errors.New(\"fakedb: use sql.OpenDB\") }\n\ntype fakeConn struct {\n\tdb *fakeDB\n\ttx int\n}\n\nfunc (c *fakeConn) Prepare(string) (driver.Stmt, error) { return nil, errors.New(\"fakedb: no Prepare\") }\nfunc (c *fakeConn) Close() error                        { return nil }\nfunc (c *fakeConn) Begin() (driver.Tx, error) {\n\treturn c.BeginTx(context.Background(), driver.TxOptions{})\n}\n\nfunc (c *fakeConn) BeginTx(context.Context, driver.TxOptions) (driver.Tx, error) {\n\tc.db.mu.Lock()\n\tc.db.txs++\n\tc.tx = c.db.txs\n\tc.db.mu.Unlock()\n\tc.db.record(fakeEvent{tx: c.tx, kind: \"begin\"})\n\treturn fakeTx{c}, nil\n}\n\ntype fakeTx struct{ c *fakeConn }\n\nfunc (t fakeTx) Commit() error {\n\tid := t.c.tx\n\tt.c.tx = 0\n\tt.c.db.record(fakeEvent{tx: id, kind: \"commit\"})\n\tif t.c.db.commitErr != nil {\n\t\treturn t.c.db.commitErr(id)\n\t}\n\treturn nil\n}\n\nfunc (t fakeTx) Rollback() error {\n\tt.c.db.record(fakeEvent{tx: t.c.tx, kind: \"rollback\"})\n\tt.c.tx = 0\n\treturn nil\n}\n\nfunc (c *fakeConn) call(ctx context.Context, kind, query string, named []driver.NamedValue) (fakeAnswer, error) {\n\targs := make([]any, len(named))\n\tfor i, a := range named {\n\t\targs[i] = a.Value\n\t}\n\t_, deadline := ctx.Deadline()\n\tc.db.record(fakeEvent{tx: c.tx, kind: kind, query: query, args: args, deadline: deadline})\n\ta := c.db.answer(kind, query, args)\n\tif a.block {\n\t\t<-ctx.Done()\n\t\treturn a, ctx.Err()\n\t}\n\tif a.failAt == 0 && a.err != nil {\n\t\treturn a, a.err\n\t}\n\treturn a, nil\n}\n\nfunc (c *fakeConn) QueryContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Rows, error) {\n\ta, err := c.call(ctx, \"query\", query, args)\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\treturn &fakeRows{a: a}, nil\n}\n\nfunc (c *fakeConn) ExecContext(ctx context.Context, query string, args []driver.NamedValue) (driver.Result, error) {\n\tif _, err := c.call(ctx, \"exec\", query, args); err != nil {\n\t\treturn nil, err\n\t}\n\treturn driver.RowsAffected(1), nil\n}\n\ntype fakeRows struct {\n\ta fakeAnswer\n\ti int\n}\n\nfunc (r *fakeRows) Columns() []string { return r.a.cols }\nfunc (r *fakeRows) Close() error      { return nil }\n\nfunc (r *fakeRows) Next(dest []driver.Value) error {\n\tif r.a.failAt > 0 && r.i == r.a.failAt-1 {\n\t\treturn r.a.err\n\t}\n\tif r.i >= len(r.a.rows) {\n\t\treturn io.EOF\n\t}\n\tcopy(dest, r.a.rows[r.i])\n\tr.i++\n\treturn nil\n}\n\n// ---- end of fakedb ----"
      },
      "solution": {
        "name": "detached.go",
        "code": "// Package detached is the reference solution for a practice task: an outcome is written even after\n// the client has gone, with its own deadline.\npackage detached\n\nimport (\n\t\"context\"\n\t\"database/sql\"\n\t\"fmt\"\n\t\"time\"\n)\n\n// SettleTimeout bounds writing an outcome after the request has ended.\nconst SettleTimeout = 5 * time.Second\n\n// FinishPayment records the outcome even when the client has already gone: the money has moved,\n// so the status must not stay «in progress». The write keeps ctx values but not its cancellation.\nfunc FinishPayment(ctx context.Context, db *sql.DB, id, status string) error {\n\tctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), SettleTimeout)\n\tdefer cancel()\n\tif _, err := db.ExecContext(ctx, `UPDATE payments SET status = $2 WHERE id = $1`, id, status); err != nil {\n\t\treturn fmt.Errorf(\"finish payment %s: %w\", id, err)\n\t}\n\treturn nil\n}"
      }
    }
  },
  {
    "id": "p-singleflight",
    "code": "W10-1",
    "week": 10,
    "goMin": "1.25",
    "title": "singleflight: одна загрузка на много вызывающих",
    "titleEN": "singleflight: one load for many callers",
    "goalRU": "Схлопнуть одновременные загрузки одного ключа в одну, отдать её результат и ошибку всем ждавшим, а вызывающего с отменённым ctx отпустить сразу.",
    "contractRU": [
      "Loader.Get(ctx, key) загружает значение через fetch. Одновременные вызовы с одним ключом делят одну загрузку и её результат.",
      "Вызывающий, у которого закончился ctx, перестаёт ждать сразу и получает ctx.Err(); загрузка для остальных продолжается.",
      "Ошибку общей загрузки получают все, кто её ждал; следующий вызов загружает заново — ошибка не запоминается.",
      "Это не кэш: вызов после окончания загрузки загружает снова; разные ключи загружаются отдельно.",
      "Нужен модуль golang.org/x/sync и Go 1.25 или новее: тесты используют testing/synctest."
    ],
    "contractEN": [
      "Loader.Get(ctx, key) loads a value with fetch. Concurrent calls with the same key share one load and its result.",
      "A caller whose ctx ends stops waiting at once and gets ctx.Err(); the load goes on for the others.",
      "Everyone who waited for a shared load gets its error; the next call loads again — the error is not remembered.",
      "This is not a cache: a call after a load has finished loads again; different keys load separately.",
      "It needs the golang.org/x/sync module and Go 1.25 or newer: the tests use testing/synctest."
    ],
    "setup": [
      "# x/sync v0.18.0; тесты используют testing/synctest — нужен Go 1.25+",
      "go get golang.org/x/sync@v0.18.0"
    ],
    "planTasks": [
      "w10-sat-7"
    ],
    "links": [
      "c69",
      "c72",
      "c22",
      "c74"
    ],
    "refs": [
      {
        "t": "golang.org/x/sync/singleflight",
        "u": "https://pkg.go.dev/golang.org/x/sync/singleflight"
      },
      {
        "t": "golang.org/x/sync/semaphore",
        "u": "https://pkg.go.dev/golang.org/x/sync/semaphore"
      },
      {
        "t": "testing/synctest",
        "u": "https://pkg.go.dev/testing/synctest"
      }
    ],
    "hints": [
      "singleflight.Group: DoChan(key, fn) возвращает канал с результатом; одновременные вызовы с тем же ключом получают результат одного fn.",
      "Результат и ctx.Done() жди в одном select: так уходящий вызывающий не ждёт конца загрузки.",
      "Do тоже схлопывает вызовы, но блокирует до конца загрузки — ctx он не слышит.",
      "r.Err из Result — ошибка общей загрузки: верни её, а не пустое значение.",
      "singleflight не кэширует: ключ живёт в группе, только пока идёт загрузка."
    ],
    "talkEN": "When a popular key expires, a hundred requests can hit the backend at once. singleflight collapses them: the first caller starts the load, and callers with the same key that arrive while it runs wait for that one result instead of starting their own. I use DoChan rather than Do, so each caller waits in a select on the result channel and on its own context: a caller that times out leaves at once, and the load goes on for the others. The error of a shared load is returned to everyone who waited, and it is not remembered: singleflight only holds a key while the load is in flight, so the next call loads again. That also means it is not a cache; in a service it sits behind the cache, in front of the backend, to stop a stampede on a miss. Forget lets me drop a key early, so new callers start a fresh load instead of joining a slow one.",
    "invariantsRU": [
      "Одновременные вызовы с одним ключом — одна загрузка: `DoChan`, а не свой `fetch` у каждого.",
      "Ожидание — в `select` по результату и `ctx.Done()`: отменённый вызывающий уходит сразу с `ctx.Err()`.",
      "Ошибка общей загрузки — всем ждавшим; после загрузки группа ключ не хранит: это не кэш."
    ],
    "pitfalls": [
      "fetch без singleflight → 100 вызовов на промахе кэша — 100 походов в базу.",
      "Do вместо DoChan → вызывающий с истёкшим ctx ждёт до конца чужой загрузки.",
      "Ошибка из Result проглочена → ждавшие получают пустое значение без ошибки.",
      "Свой кэш результатов «заодно» → ошибка или устаревшее значение живут вечно; кэш и singleflight — разные слои."
    ],
    "followUps": [
      "Загрузка зависла на минуту, и все новые вызовы присоединяются к ней. Когда звать Forget и что это даёт?",
      "Где ставить singleflight относительно кэша (c69) — до него, после него или вместо — и почему?",
      "semaphore.Weighted (шаг С8+): чем вес отличается от счёта в chan struct{} и что будет с запросом больше ёмкости?"
    ],
    "katas": [
      "s6-1"
    ],
    "note": "Нужен модуль golang.org/x/sync и Go 1.25 или новее: тесты используют testing/synctest. Проверено на Go 1.27.3 с x/sync v0.18.0.",
    "fixture": "docs/verification/fixtures/practice-sync/loader",
    "files": {
      "starter": {
        "name": "loader.go",
        "code": "// Package loader: a practice task. Replace the TODO with your solution.\n// The tests use testing/synctest (Go 1.25 or newer) and need golang.org/x/sync:\n//\n//\tgo get golang.org/x/sync@v0.18.0\npackage loader\n\nimport (\n\t\"context\"\n\n\t\"golang.org/x/sync/singleflight\"\n)\n\n// Fetch loads the value of a key, for example from a slow backend.\ntype Fetch func(key string) (string, error)\n\n// Loader runs at most one fetch per key at a time. It does not cache: a call made after a load\n// has finished loads again.\ntype Loader struct {\n\tg     singleflight.Group\n\tfetch Fetch\n}\n\n// New returns a Loader that loads with f.\nfunc New(f Fetch) *Loader { return &Loader{fetch: f} }\n\n// Get returns the value of key. Concurrent calls with the same key share one fetch and its\n// result, an error included. A caller whose ctx ends stops waiting at once and gets ctx.Err();\n// the fetch goes on for the others.\nfunc (l *Loader) Get(ctx context.Context, key string) (string, error) {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "loader_test.go",
        "code": "package loader\n\nimport (\n\t\"context\"\n\t\"errors\"\n\t\"sync\"\n\t\"sync/atomic\"\n\t\"testing\"\n\t\"testing/synctest\"\n)\n\n// 100 callers ask for the same key while the backend is slow: the backend is called once and\n// every caller gets the value.\nfunc TestOneFetchForManyCallers(t *testing.T) {\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tvar calls atomic.Int32\n\t\trelease := make(chan struct{})\n\t\tl := New(func(key string) (string, error) {\n\t\t\tcalls.Add(1)\n\t\t\t<-release\n\t\t\treturn \"v:\" + key, nil\n\t\t})\n\t\tvar wg sync.WaitGroup\n\t\tresults := make([]string, 100)\n\t\tfor i := range 100 {\n\t\t\twg.Add(1)\n\t\t\tgo func() {\n\t\t\t\tdefer wg.Done()\n\t\t\t\tv, err := l.Get(context.Background(), \"k\")\n\t\t\t\tif err != nil {\n\t\t\t\t\tt.Errorf(\"caller %d: %v\", i, err)\n\t\t\t\t}\n\t\t\t\tresults[i] = v\n\t\t\t}()\n\t\t}\n\t\tsynctest.Wait() // every caller is waiting, the backend is blocked\n\t\tclose(release)\n\t\twg.Wait()\n\t\tif n := calls.Load(); n != 1 {\n\t\t\tt.Fatalf(\"the backend was called %d times for one key, want 1\", n)\n\t\t}\n\t\tfor i, v := range results {\n\t\t\tif v != \"v:k\" {\n\t\t\t\tt.Fatalf(\"caller %d got %q, want %q\", i, v, \"v:k\")\n\t\t\t}\n\t\t}\n\t})\n}\n\n// A caller that gives up stops waiting at once and gets ctx.Err(), while the load is still running.\nfunc TestCallerCanStopWaiting(t *testing.T) {\n\tsynctest.Test(t, func(t *testing.T) {\n\t\trelease := make(chan struct{})\n\t\tl := New(func(key string) (string, error) {\n\t\t\t<-release\n\t\t\treturn \"v\", nil\n\t\t})\n\t\tctx, cancel := context.WithCancel(context.Background())\n\t\terrc := make(chan error, 1)\n\t\tgo func() { _, err := l.Get(ctx, \"k\"); errc <- err }()\n\t\tsynctest.Wait()\n\t\tcancel()\n\t\tsynctest.Wait()\n\t\tselect {\n\t\tcase err := <-errc:\n\t\t\tif !errors.Is(err, context.Canceled) {\n\t\t\t\tt.Errorf(\"the cancelled caller got %v, want context.Canceled\", err)\n\t\t\t}\n\t\tdefault:\n\t\t\tt.Error(\"the cancelled caller is still waiting for the load\")\n\t\t}\n\t\tclose(release)\n\t})\n}\n\n// The error of a shared load goes to everyone who waited for it; the next call loads again.\nfunc TestErrorIsSharedThenRetried(t *testing.T) {\n\tsynctest.Test(t, func(t *testing.T) {\n\t\tvar calls atomic.Int32\n\t\trelease := make(chan struct{})\n\t\tdown := errors.New(\"backend down\")\n\t\tl := New(func(key string) (string, error) {\n\t\t\tif calls.Add(1) == 1 {\n\t\t\t\t<-release\n\t\t\t\treturn \"\", down\n\t\t\t}\n\t\t\treturn \"v\", nil\n\t\t})\n\t\tvar wg sync.WaitGroup\n\t\terrs := make([]error, 5)\n\t\tfor i := range 5 {\n\t\t\twg.Add(1)\n\t\t\tgo func() { defer wg.Done(); _, errs[i] = l.Get(context.Background(), \"k\") }()\n\t\t}\n\t\tsynctest.Wait()\n\t\tclose(release)\n\t\twg.Wait()\n\t\tfor i, err := range errs {\n\t\t\tif !errors.Is(err, down) {\n\t\t\t\tt.Fatalf(\"caller %d got %v, want the shared error %q\", i, err, down)\n\t\t\t}\n\t\t}\n\t\tif v, err := l.Get(context.Background(), \"k\"); err != nil || v != \"v\" {\n\t\t\tt.Fatalf(\"the next Get = %q, %v; want a new load and %q\", v, err, \"v\")\n\t\t}\n\t\tif n := calls.Load(); n != 2 {\n\t\t\tt.Fatalf(\"%d loads, want 2: one shared, one after the error\", n)\n\t\t}\n\t})\n}\n\n// Different keys load separately, and a call made after a load has finished loads again:\n// singleflight only joins calls that overlap.\nfunc TestSequentialCallsLoadAgain(t *testing.T) {\n\tvar calls atomic.Int32\n\tl := New(func(key string) (string, error) { calls.Add(1); return key, nil })\n\tfor _, k := range []string{\"a\", \"b\", \"a\"} {\n\t\tif v, err := l.Get(context.Background(), k); err != nil || v != k {\n\t\t\tt.Fatalf(\"Get(%q) = %q, %v\", k, v, err)\n\t\t}\n\t}\n\tif n := calls.Load(); n != 3 {\n\t\tt.Fatalf(\"three sequential calls made %d loads, want 3: this is not a cache\", n)\n\t}\n}"
      },
      "solution": {
        "name": "loader.go",
        "code": "// Package loader is the reference solution for a practice task: identical concurrent loads\n// collapse into one with singleflight, and a caller can stop waiting at any time.\npackage loader\n\nimport (\n\t\"context\"\n\n\t\"golang.org/x/sync/singleflight\"\n)\n\n// Fetch loads the value of a key, for example from a slow backend.\ntype Fetch func(key string) (string, error)\n\n// Loader runs at most one fetch per key at a time. It does not cache: a call made after a load\n// has finished loads again.\ntype Loader struct {\n\tg     singleflight.Group\n\tfetch Fetch\n}\n\n// New returns a Loader that loads with f.\nfunc New(f Fetch) *Loader { return &Loader{fetch: f} }\n\n// Get returns the value of key. Concurrent calls with the same key share one fetch and its\n// result, an error included. A caller whose ctx ends stops waiting at once and gets ctx.Err();\n// the fetch goes on for the others.\nfunc (l *Loader) Get(ctx context.Context, key string) (string, error) {\n\tch := l.g.DoChan(key, func() (any, error) {\n\t\treturn l.fetch(key)\n\t})\n\tselect {\n\tcase r := <-ch:\n\t\tif r.Err != nil {\n\t\t\treturn \"\", r.Err\n\t\t}\n\t\treturn r.Val.(string), nil\n\tcase <-ctx.Done():\n\t\treturn \"\", ctx.Err()\n\t}\n}"
      }
    }
  },
  {
    "id": "p-tee",
    "code": "W13-1",
    "week": 13,
    "title": "Tee и or-done",
    "titleEN": "Tee and or-done",
    "goalRU": "Прекратить чтение канала по отмене (or-done) и раздать каждое значение всем N читателям в том же порядке (tee) — без утечек горутин, даже когда читатели ушли.",
    "contractRU": [
      "OrDone пересылает значения in, пока in не закрыт и ctx не отменён, и закрывает выход в обоих случаях; in не закрывает.",
      "Если читатель ушёл после отмены, горутина OrDone не остаётся висеть на отправке.",
      "Tee: n < 1 считается как 1; каждый из n выходов получает каждое значение ровно один раз, в порядке in.",
      "Следующее значение читается, только когда текущее дошло до всех выходов: медленный читатель тормозит остальных.",
      "Все выходы закрываются после закрытия in или отмены ctx; после отмены не остаётся горутин, даже если выходы никто не читает."
    ],
    "contractEN": [
      "OrDone forwards values from in until in is closed or ctx is done, and closes its output in both cases; it never closes in.",
      "If the reader left after cancelling, the OrDone goroutine does not stay blocked on its send.",
      "Tee: n < 1 means 1; each of the n outputs gets every value exactly once, in the order of in.",
      "The next value is read only after the current one has reached every output: a slow reader holds back the others.",
      "All outputs are closed after in is closed or ctx is done; after cancellation no goroutine is left, even if nobody reads the outputs."
    ],
    "planTasks": [
      "w13-sat-2"
    ],
    "links": [
      "c13",
      "c18"
    ],
    "katas": [
      "k3-3",
      "k3-7"
    ],
    "hints": [
      "OrDone — for-select по in и <-ctx.Done(), а отправка — в своём select с <-ctx.Done().",
      "Tee читает через OrDone: for v := range OrDone(ctx, in) — отмена на чтении уже учтена.",
      "На каждое значение — по горутине на выход и sync.WaitGroup; wg.Wait() до следующего значения: никто не убежит вперёд, порядок сохранится.",
      "Книжный вариант на двух выходах: копия out1, out2 один раз на значение, отправленный канал — в nil (nil-канал в select никогда не готов)."
    ],
    "talkEN": "OrDone wraps a channel so a reader can range over it and still stop on cancellation: the forwarding goroutine selects on the input and ctx.Done(), and the send has its own select, otherwise a reader that left would leave it blocked forever. Tee reads through OrDone and, for each value, starts one goroutine per output and waits for all of them before reading the next value. Every output keeps the input order and moves in step, so a slow reader slows the others — that is the contract of tee. If readers need independent speed, I'd use per-reader buffers or pub/sub, not tee.",
    "invariantsRU": [
      "Отправка в OrDone — в своём `select` с `<-ctx.Done()`; выход закрывается в `defer`.",
      "Tee: `wg.Wait()` по всем выходам до следующего значения — никто не уходит вперёд.",
      "`n < 1` → 1; все выходы закрывает Tee после `in` или отмены; `in` не закрывать."
    ],
    "pitfalls": [
      "Отправка в OrDone без select → читатель отменил и ушёл, горутина висит навсегда.",
      "Горутина на значение без ожидания («быстрый» tee) → порядок в выходах теряется.",
      "Копия out1, out2 внутри внутреннего цикла → один выход получает значение дважды, другой — ни разу.",
      "Закрыть выходы, пока горутины ещё отправляют → panic: send on closed channel."
    ],
    "followUps": [
      "Напиши книжный Tee на двух выходах через nil-каналы, без горутин на выход. Что проще, что ограниченнее?",
      "Читателям нужна независимая скорость: буфер на выход и политика переполнения — почему это уже не tee?"
    ],
    "fixture": "docs/verification/fixtures/practice/tee",
    "files": {
      "starter": {
        "name": "tee.go",
        "code": "// Package tee: a practice task. Replace each TODO with your solution.\npackage tee\n\nimport \"context\"\n\n// OrDone forwards values from in until in is closed or ctx is done, and closes\n// the returned channel in both cases. A reader can then range over the result\n// without its own select on ctx.Done(). OrDone never closes in.\nfunc OrDone[T any](ctx context.Context, in <-chan T) <-chan T {\n\t// TODO\n\tpanic(\"TODO\")\n}\n\n// Tee copies every value from in to n outputs (n < 1 means 1). The next value\n// is read only after the current one has reached every output: a slow reader\n// holds back the others, and each output keeps the input order. All outputs\n// are closed after in is closed or ctx is done. Tee never closes in.\nfunc Tee[T any](ctx context.Context, in <-chan T, n int) []<-chan T {\n\t// TODO\n\tpanic(\"TODO\")\n}"
      },
      "tests": {
        "name": "tee_test.go",
        "code": "package tee\n\nimport (\n\t\"context\"\n\t\"runtime\"\n\t\"slices\"\n\t\"sync\"\n\t\"testing\"\n\t\"time\"\n)\n\nfunc source(n int) <-chan int {\n\tch := make(chan int)\n\tgo func() {\n\t\tdefer close(ch)\n\t\tfor i := range n {\n\t\t\tch <- i\n\t\t}\n\t}()\n\treturn ch\n}\n\nfunc collect(t *testing.T, out <-chan int) []int {\n\tt.Helper()\n\tvar got []int\n\ttimeout := time.After(5 * time.Second)\n\tfor {\n\t\tselect {\n\t\tcase v, ok := <-out:\n\t\t\tif !ok {\n\t\t\t\treturn got\n\t\t\t}\n\t\t\tgot = append(got, v)\n\t\tcase <-timeout:\n\t\t\tt.Fatalf(\"output is not closed; received %d values\", len(got))\n\t\t}\n\t}\n}\n\n// readAll reads every output concurrently until all are closed.\nfunc readAll(t *testing.T, outs []<-chan int) [][]int {\n\tt.Helper()\n\tgot := make([][]int, len(outs))\n\tvar wg sync.WaitGroup\n\tfor i, out := range outs {\n\t\twg.Add(1)\n\t\tgo func() {\n\t\t\tdefer wg.Done()\n\t\t\tfor v := range out {\n\t\t\t\tgot[i] = append(got[i], v)\n\t\t\t}\n\t\t}()\n\t}\n\tdone := make(chan struct{})\n\tgo func() {\n\t\twg.Wait()\n\t\tclose(done)\n\t}()\n\tselect {\n\tcase <-done:\n\tcase <-time.After(5 * time.Second):\n\t\tt.Fatal(\"not every output was closed\")\n\t}\n\treturn got\n}\n\nfunc waitUntil(t *testing.T, what string, cond func() bool) {\n\tt.Helper()\n\tdeadline := time.Now().Add(2 * time.Second)\n\tfor !cond() {\n\t\tif time.Now().After(deadline) {\n\t\t\tt.Fatalf(\"timed out waiting for: %s\", what)\n\t\t}\n\t\ttime.Sleep(time.Millisecond)\n\t}\n}\n\nfunc TestOrDoneForwardsAll(t *testing.T) {\n\tgot := collect(t, OrDone(context.Background(), source(5)))\n\tif want := []int{0, 1, 2, 3, 4}; !slices.Equal(got, want) {\n\t\tt.Fatalf(\"got %v, want %v\", got, want)\n\t}\n}\n\nfunc TestOrDoneCancelWithOpenInput(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tout := OrDone(ctx, make(chan int)) // the input never closes\n\tcancel()\n\tcollect(t, out)\n\twaitUntil(t, \"goroutines to exit\", func() bool { return runtime.NumGoroutine() <= before })\n}\n\n// Nobody reads the result: OrDone took a value and waits to send it.\n// The send must also listen to ctx.Done(), otherwise the goroutine leaks.\nfunc TestOrDoneCancelWithoutReading(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tin := make(chan int, 1)\n\tin <- 1\n\tout := OrDone(ctx, in)\n\twaitUntil(t, \"OrDone to take a value\", func() bool { return len(in) == 0 })\n\tcancel()\n\twaitUntil(t, \"goroutines to exit while nobody reads\", func() bool { return runtime.NumGoroutine() <= before })\n\tcollect(t, out)\n}\n\nfunc TestTeeEveryOutputGetsAllInOrder(t *testing.T) {\n\tfor range 20 {\n\t\tgot := readAll(t, Tee(context.Background(), source(50), 3))\n\t\twant := collect(t, source(50))\n\t\tfor i, out := range got {\n\t\t\tif !slices.Equal(out, want) {\n\t\t\t\tt.Fatalf(\"output %d got %v, want every value once, in order\", i, out)\n\t\t\t}\n\t\t}\n\t}\n}\n\nfunc TestTeeNonPositiveN(t *testing.T) {\n\tgot := readAll(t, Tee(context.Background(), source(3), 0))\n\tif len(got) != 1 || !slices.Equal(got[0], []int{0, 1, 2}) {\n\t\tt.Fatalf(\"got %v, want one output [0 1 2]\", got)\n\t}\n}\n\n// Output 1 is not read yet, so output 0 may get the first value but not the\n// second: the next value is read only after every output got the current one.\nfunc TestTeeWaitsForSlowestReader(t *testing.T) {\n\tin := make(chan int, 3)\n\tin <- 10\n\tin <- 20\n\tin <- 30\n\tclose(in)\n\touts := Tee(context.Background(), in, 2)\n\tif v := <-outs[0]; v != 10 {\n\t\tt.Fatalf(\"output 0 got %d first, want 10\", v)\n\t}\n\tselect {\n\tcase v := <-outs[0]:\n\t\tt.Fatalf(\"output 0 got %d before output 1 took 10: outputs must move in step\", v)\n\tcase <-time.After(50 * time.Millisecond):\n\t}\n\tif v := <-outs[1]; v != 10 {\n\t\tt.Fatalf(\"output 1 got %d first, want 10\", v)\n\t}\n\trest := readAll(t, outs)\n\tif !slices.Equal(rest[0], []int{20, 30}) || !slices.Equal(rest[1], []int{20, 30}) {\n\t\tt.Fatalf(\"rest %v, want [20 30] on both outputs\", rest)\n\t}\n}\n\nfunc TestTeeCancelWithoutReading(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\tin := make(chan int, 1)\n\tin <- 1\n\touts := Tee(ctx, in, 3)\n\twaitUntil(t, \"Tee to take a value\", func() bool { return len(in) == 0 })\n\tcancel()\n\twaitUntil(t, \"goroutines to exit while nobody reads\", func() bool { return runtime.NumGoroutine() <= before })\n\treadAll(t, outs)\n}\n\nfunc TestTeeCancelWithOpenInput(t *testing.T) {\n\tbefore := runtime.NumGoroutine()\n\tctx, cancel := context.WithCancel(context.Background())\n\touts := Tee(ctx, make(chan int), 2) // the input never closes\n\tcancel()\n\treadAll(t, outs)\n\twaitUntil(t, \"goroutines to exit\", func() bool { return runtime.NumGoroutine() <= before })\n}"
      },
      "solution": {
        "name": "tee.go",
        "code": "// Package tee is the reference solution for the practice task:\n// or-done and tee, both stopping on cancellation without leaks.\npackage tee\n\nimport (\n\t\"context\"\n\t\"sync\"\n)\n\n// OrDone forwards values from in until in is closed or ctx is done, and closes\n// the returned channel in both cases. A reader can then range over the result\n// without its own select on ctx.Done(). OrDone never closes in.\nfunc OrDone[T any](ctx context.Context, in <-chan T) <-chan T {\n\tout := make(chan T)\n\tgo func() {\n\t\tdefer close(out)\n\t\tfor {\n\t\t\tselect {\n\t\t\tcase <-ctx.Done():\n\t\t\t\treturn\n\t\t\tcase v, ok := <-in:\n\t\t\t\tif !ok {\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t\t// The send waits for a reader, so it needs its own exit on cancellation.\n\t\t\t\tselect {\n\t\t\t\tcase out <- v:\n\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\treturn\n\t\t\t\t}\n\t\t\t}\n\t\t}\n\t}()\n\treturn out\n}\n\n// Tee copies every value from in to n outputs (n < 1 means 1). The next value\n// is read only after the current one has reached every output: a slow reader\n// holds back the others, and each output keeps the input order. All outputs\n// are closed after in is closed or ctx is done. Tee never closes in.\nfunc Tee[T any](ctx context.Context, in <-chan T, n int) []<-chan T {\n\tn = max(n, 1)\n\touts := make([]chan T, n)\n\tresult := make([]<-chan T, n)\n\tfor i := range outs {\n\t\touts[i] = make(chan T)\n\t\tresult[i] = outs[i]\n\t}\n\tgo func() {\n\t\tdefer func() {\n\t\t\tfor _, out := range outs {\n\t\t\t\tclose(out)\n\t\t\t}\n\t\t}()\n\t\tfor v := range OrDone(ctx, in) {\n\t\t\t// One goroutine per output, joined before the next value: the outputs\n\t\t\t// are served in any order, but none gets two values ahead of another.\n\t\t\tvar wg sync.WaitGroup\n\t\t\tfor _, out := range outs {\n\t\t\t\twg.Add(1)\n\t\t\t\tgo func() {\n\t\t\t\t\tdefer wg.Done()\n\t\t\t\t\tselect {\n\t\t\t\t\tcase out <- v:\n\t\t\t\t\tcase <-ctx.Done():\n\t\t\t\t\t}\n\t\t\t\t}()\n\t\t\t}\n\t\t\twg.Wait()\n\t\t}\n\t}()\n\treturn result\n}"
      }
    }
  }
];
