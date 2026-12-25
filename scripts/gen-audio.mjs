// Озвучка английских ответов: собирает тексты, вызывает Kokoro (scripts/tts_kokoro.py) и пишет data/audio.js.
//
//   node scripts/gen-audio.mjs --week 1            # карточки, эталонные ответы плана и talk практикума недели 1
//   node scripts/gen-audio.mjs --week 1 --dry-run  # только показать, что будет озвучено и как
//   node scripts/gen-audio.mjs --cards c2,c7       # отдельные карточки: короткий ответ и сравнение с Java
//   node scripts/gen-audio.mjs --practice p-dlq    # talk отдельных задач практикума, без остальной недели
//   node scripts/gen-audio.mjs --talk-week 3       # эталоны шагов тренажёра проговора, follow-up и ответы quiz недели 3
//   node scripts/gen-audio.mjs --flows             # рассказы по наглядным схемам (data/flows.js); --flows=chan-hand,pool-gc — отдельные
//   node scripts/gen-audio.mjs --prune             # удалить файлы, на которые манифест больше не ссылается
//
// Модель (kokoro-v1.0.onnx, voices-v1.0.bin) лежит в .tts/ — папка не в репозитории.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { loadContent, loadFlows, loadPlan, loadPractice, talkAudioSteps } from './check-content.mjs';
import { textHash, toSpeech } from './speech-text.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => readFileSync(join(root, file), 'utf8');
const ENGINE = 'kokoro-v1.0';
const AUDIO_DIR = 'audio/en';
const MANIFEST = 'data/audio.js';

// Голоса: Michael — основной, Heart — для смены, медленнее.
export const VOICES = {
  michael: { id: 'am_michael', label: 'Michael', speed: 1, lang: 'en-us' },
  heart: { id: 'af_heart', label: 'Heart', speed: 0.85, lang: 'en-us' }
};

// Точечные правки произношения, когда общих правил не хватает: [было в тексте для речи, стало].
// Каждая правка меняет только чтение, не смысл: сверяется с экранным текстом при ревью.
const SPEECH_FIXES = {
  // Рассказы по наглядным схемам (v111)
  'flow:backward': [["its type is iter dot Seq2", "its type is iter dot seek two"]],
  'flow:mem-letter': [["on A-R-M the flag", "on Arm the flag"], ["On my M2 laptop", "On my M-two laptop"]],
  'flow:mem-both': [["even under x86 rules", "even under X eighty-six rules"]],
  'flow:rw-queue': [["An RW Mutex lets", "A read-write mutex lets"]],
  'flow:rw-recursive': [
    ["takes R Lock and calls a helper that takes R Lock again", "takes a read lock and calls a helper that takes the read lock again"],
    ["the second R Lock waits for the writer, and the writer waits for the first R Lock to be released", "the second read lock waits for the writer, and the writer waits for the first read lock to be released"],
    ["RW Mutex does not know", "The mutex does not know"]
  ],
  'flow:ctx-cancel': [["returns ctx dot Err, which", "returns context dot Err, which"]],
  'quiz:q28': [
    ["the call is shorthand for address of s dot Notify.", "the call is shorthand for taking the address of s, then calling Notify."],
    ["so you cannot call a pointer method on m[a].", "so you cannot call a pointer method on the map element m of a."]
  ],
  'talk:lc49:followUp': [
    ["A [26]int key no longer works", "An array of twenty-six ints no longer works as the key"]
  ],
  'talk:lc49:complexity': [
    ["O of n · k time, where", "O of n times k time, where"],
    ["and O of n · k space", "and O of n times k space"]
  ],
  'talk:lc49:approach': [
    ["In Go a [26]int array is comparable", "In Go an array of twenty-six ints is comparable"]
  ],
  'talk:money-sort:complexity': [
    ["O of n log² n calls to Swap", "O of n log squared n calls to Swap"]
  ],
  'talk:money-json:followUp': [
    ["so encoding/json does not call it.", "so encoding JSON does not call it."],
    ["The newer encoding/json/v2 calls such a method anyway; encoding/json keeps", "The newer encoding JSON version two calls such a method anyway; encoding JSON keeps"]
  ],
  'talk:money-json:edge': [
    ["In v2 a repeated name", "In version two a repeated name"]
  ],
  'talk:money-json:complexity': [
    ["O of size of the Jason time and memory.", "O of the size of the JSON, in time and in memory."]
  ],
  'talk:money-json:approach': [
    ["both encoding/json and encoding/json/v2.", "both encoding JSON and encoding JSON version two."]
  ],
  'practice:p-moneyjson:talk': [
    ["both encoding/json and encoding/json/v2.", "both encoding JSON and encoding JSON version two."]
  ],
  'card:c6:short': [
    ["on amd64 it puts", "on A-M-D sixty-four it puts"],
    ["blocks, mcall saves", "blocks, m-call saves"],
    ["the thread to g0, a special", "the thread to g-zero, a special"]
  ],
  'card:c75:short': [
    ["iter dot Seq and iter dot Seq2, are push", "iter dot seek and iter dot seek two, are push"]
  ],
  'card:c37:jvm': [
    ["like Iterable dot for Each with a way to break out", "like for-each on a Java Iterable, with a way to break out"]
  ],
  'card:c37:short': [
    ["a push iterator, iter dot Seq, is a function", "a push iterator, iter dot seek, is a function"]
  ],
  'plan:w4-wed-5': [
    ["Its standard type is iter dot Seq[V]:", "Its standard type is iter dot seek of V:"]
  ],
  'practice:p-querytimeout:talk': [
    ["inside a synctest bubble", "inside a sync test bubble"],
    ["and synctest reports that", "and sync test reports that"]
  ],
  'practice:p-getaccount:talk': [
    ["In pgx the same pattern works: pgx Err No Rows wraps", "In P-G-X the same pattern works: the P-G-X Err No Rows wraps"]
  ],
  'practice:p-retrytx:talk': [
    ["Under concurrent load Postgre SQL can abort a transaction with a serialization failure, code 40001, or a deadlock, code 40P01.", "Under concurrent load Postgres can abort a transaction with a serialization failure, code four zero zero zero one, or a deadlock, code four zero P zero one."]
  ],
  'card:c74:short': [
    ["an RW Mutex helps only", "a read-write mutex helps only"],
    ["and singleflight collapses", "and single flight collapses"]
  ],
  'card:c74:jvm': [
    ["for RW Mutex", "for the read-write mutex"]
  ],
  'practice:p-singleflight:talk': [
    ["singleflight collapses them", "single flight collapses them"],
    ["singleflight only holds a key", "single flight only holds a key"]
  ],
  'practice:p-condqueue:talk': [
    ["In tests I use synctest:", "In tests I use sync test:"],
    ["so synctest dot Wait tells me", "so sync test dot Wait tells me"]
  ],
  'talk:money-overflow:followUp': [
    ["How would you check Mul without math/bits?", "How would you check Mul without the math bits package?"]
  ],
  'card:c73:short': [
    ["Go works on each bit position: & keeps common bits, | merges them, ^ keeps the differing ones, and &^, A-N-D N-O-T, clears the bits of the right operand.", "Go works on each bit position: and keeps common bits, or merges them, x-or keeps the differing ones, and the and-not operator clears the bits of the right operand."],
    ["A mask picks positions: x | 1<<k sets bit k, x &^, 1<<k, clears it, x&, 1<<k, not equal to 0 tests it.", "A mask picks positions: x or one shifted left by k sets bit k, x and-not that mask clears it, and x and the mask, not equal to zero, tests it."],
    ["so minus 7 >> 1 is minus 4", "so minus seven shifted right by one is minus four"]
  ],
  'card:c73:jvm': [
    ["Java writes N-O-T as ~x and has no A-N-D N-O-T: a & ~b.", "Java writes not as a tilde before x and has no and-not: it writes a and tilde b."],
    ["Java's >> is arithmetic like Go's on signed types, and >>> is a logical shift; Go has no >>>, you convert", "Java's right shift is arithmetic like Go's on signed types, and the triple right shift is a logical shift; Go has no triple shift, you convert"],
    ["In Java, x & 1 equals 0 does not compile without parentheses; in Go it means, x & 1, equals 0.", "In Java, x and 1 equals 0 does not compile without parentheses; in Go it means x and 1, compared with 0."]
  ],
  'plan:w3-mon-4': [
    ["the byte 1011_0110 reads as", "the byte 1 0 1 1, 0 1 1 0 reads as"],
    ["A-N-D keeps common bits, O-R merges them, X-O-R keeps differing bits, and Go's A-N-D N-O-T clears", "And keeps common bits, or merges them, x-or keeps differing bits, and Go's and-not clears"]
  ],
  'plan:w3-tue-6': [
    ["O-R sets a bit, A-N-D N-O-T clears it, X-O-R toggles it, and A-N-D tests it", "or sets a bit, and-not clears it, x-or toggles it, and an and tests it"]
  ],
  'plan:w3-sat-14': [
    ["a &^ b clears in a the bits set in b; it equals a & ^b, while a ^ b would also set", "a and-not b clears in a the bits set in b; it equals a and the inverse of b, while a x-or b would also set"],
    ["when n &, n-1, is zero", "when n and n minus one is zero"],
    ["mask with 0x0F", "mask with hex zero F"]
  ],
  'practice:p-perm:talk': [
    ["and 1 << iota gives these values", "and one shifted left by iota gives these values"],
    ["A set of rights is a bitwise O-R.", "A set of rights is a bitwise or."],
    ["Has checks p & q equals q", "Has checks that p and q equals q"],
    ["Remove uses A-N-D N-O-T, p &^ q, which clears", "Remove uses and-not, which clears"],
    ["X-O-R would add", "x-or would add"]
  ],
  'practice:p-bitset:talk': [
    ["sets the bit with O-R; Remove clears it with A-N-D N-O-T", "sets the bit with or; Remove clears it with and-not"]
  ],
  'card:c65:short': [
    ['p dot Charge, 1000, works and means p dot Account dot Charge, 1000', 'p dot Charge of 1000 works and means p dot Account dot Charge of 1000'],
    ['so its call a dot Fee still reaches', 'so its call to Fee on the receiver still reaches']
  ],
  'card:c65:jvm': [
    ['class Premium, a: Account: Billing by a', 'class Premium that implements Billing by a, its Account parameter']
  ],
  'plan:w1-wed-1': [
    ['A type switch, switch v colon-equals x., type, runs', 'A type switch, written switch v colon-equals x dot type, runs'],
    ['the F-M-T interface with one method, String string; F-M-T uses', 'the F-M-T interface with one method, String, which returns a string; F-M-T uses']
  ],
  'card:c33:short': [['the caller sees err not equal to nil', 'the caller sees that err is not nil']],
  'card:c34:short': [
    ["pointer to Counter's has both", 'the method set of pointer to Counter has both'],
    ['Go rewrites it to address of c dot Set', 'Go rewrites it as: take the address of c, then call Set']
  ],
  'plan:w1-wed-2': [
    ["pointer to Service's has both", 'the method set of pointer to Service has both'],
    ['shorthand for address of v dot Notify', 'shorthand for taking the address of v, then calling Notify']
  ],
  'card:c39:jvm': [
    ['walking get Cause with equals or instanceof', 'walking the get-Cause chain with equals or instance-of'],
    ['errors dot Join is roughly add Suppressed', "errors dot Join is roughly Java's add-Suppressed"]
  ],
  'plan:w1-mon-1': [['x colon-equals expr is a short declaration inside a function', 'x colon-equals expression is the short declaration, used inside a function']],
  'card:c40:short': [
    ['var n int gives you 0. You get empty string for strings,', 'var n int gives you zero. You get the empty string for strings,'],
    ['Not safe: m[k] equals v on a nil map panics', 'Not safe: assigning to a nil map, m of k equals v, panics']
  ],
  'plan:w2-sat-1': [
    ['var n int is 0, var s string is empty string, var ok bool is false', 'var n int is zero, var s string is the empty string, var ok bool is false'],
    ['but m[k] equals v panics', 'but assigning to it, m of k equals v, panics']
  ],
  // Неделя 3 и книга (v74).
  'card:c12:short': [['go dot uber dot org/goleak fails the test', "Uber's go-leak library fails the test"], ['the goroutineleak profile', 'the goroutine-leak profile']],
  // Неделя 3 по подходу (v76).
  'plan:w5-sat-1': [['with a Wait Group or errgroup', 'with a Wait Group or an err group']],
  // Пилотная выборка (c2, c7, c28, c29, c47).
  'card:c18:jvm': [['or a N-I-O Selector', 'or an N-I-O Selector']],
  'card:c20:short': [['atomic dot Compare And Swap Int64, address of x, old, new, which returns false', 'atomic dot Compare And Swap Int64, called with the address of x, old and new, which returns false']],
  'card:c39:short': [['You wrap it with F-M-T dot Error-f, load user: percent w, err:', 'You wrap it with F-M-T dot Error-f and percent w:']],
  'card:c7:short': [['with Go max procs=4,', 'with Go max procs set to four,'], ['or in cgo', 'or in C-Go']],
  'card:c29:short': [['s[1:3] copies no elements', 'slicing s from one to three copies no elements']],
  'card:c29:jvm': [['Array List-style growth with sub List- or Byte Buffer-style views', 'Array List style growth with sub-List or Byte Buffer style views']],
  'card:c47:short': [['the main object is pointer to sql dot D-B.', 'the main object is a pointer to sql dot D-B.'], ['Begin Tx, ctx, nil, check the error', 'Begin Tx with ctx and nil, check the error']],
  // Неделя 2: срезы, map, строки, generics, модули — синтаксис словами.
  'card:c30:short': [['2^B buckets', 'two to the power B buckets'], ['a one-byte tophash', 'a one-byte top hash']],
  'card:c41:short': [['len, s, and s[i] work on bytes', 'len of s and s of i work on bytes'], ['Convert to slice of rune', 'Convert to a slice of runes']],
  'card:c42:short': [['as in Map, Max or Set[T comparable]', 'as in Map, Max or a Set of comparable T']],
  'card:c42:jvm': [['so Max[int] works on plain ints', 'so Max of int works on plain ints'], ["while Java's List<Integer> boxes", "while Java's List of Integer boxes"]],
  'card:c43:short': [['import example dot com/shop/ledger names a package', 'import example dot com slash shop slash ledger names a package'], ['one directory of .go files', 'one directory of dot-go files'], ['A package under internal/ can be imported', 'A package under an internal directory can be imported']],
  'card:c43:jvm': [['internal/ is a boundary', 'An internal directory is a boundary']],
  'card:c44:jvm': [['J Unit 5 @Parameterized Test', 'J Unit 5 Parameterized Test'], ['like @After Each registered', 'like After Each registered'], ['t dot Fatalf to stop', 't dot Fatal-f to stop']],
  'plan:w4-mon-1': [['So s[1:3] copies no elements', 'So slicing s from one to three copies no elements'], ['s[a:b:c] limits capacity to c-a; s[a:b:b] leaves no spare capacity, so appending to it must copy into a new array and cannot overwrite s[b:];', 'a full slice expression, s of a, b, c, limits capacity to c minus a; with c equal to b there is no spare capacity, so appending must copy into a new array and cannot overwrite what follows;']],
  'plan:w4-mon-2': [['limit the capacity with a[:len, a:len, a,] so append must allocate', 'limit the capacity with a full slice expression so append must allocate'], ['the whole 100 megabytes array', 'the whole 100-megabyte array']],
  'plan:w2-thu-1': [['so m[k].f equals 1 does not compile', 'so assigning to a field, m of k dot f, does not compile']],
  'plan:w4-tue-3': [['len, héllo, is 6, not 5', 'the length of héllo is 6, not 5'], ['len, s, counts bytes and s[i] returns a byte', 'len of s counts bytes and s of i returns a byte']],
  'plan:w4-tue-4': [['append, s[:i], s[i+1:]..., shifts elements', 'appending the tail after i to the part before i shifts elements']],
  'plan:w4-wed-1': [['a map of T to a struct literal with Add', 'a map from T to an empty struct with Add']],
  'plan:w4-thu-1': [['such as module example dot com/shop', 'such as module example dot com slash shop'], ['Code under internal/ can be imported', 'Code in an internal directory can be imported'], ['cmd/ for binaries and internal/ for private code', 'cmd for binaries and internal for private code']],
  'practice:p-reconcile:talk': [['In Postgre SQL the same rule means one REPEATABLE R-E-A-D transaction, not two queries under R-E-A-D COMMITTED.', 'In Postgres the same rule means one repeatable read transaction, not two queries under read committed.']],
  'practice:p-dlq:talk': [['Duplicates are the job of the idempotent consumer, as in W9-1.', 'Duplicates are the job of the idempotent consumer, as in the outbox task.']],
  'practice:p-removeslice:talk': [['Removing with append, s[:i], s[i+1:]..., is cheap', 'Removing with append of the part before i and the tail after it is cheap']],
  // Деньги: сумма — словами, вывод String() — как его печатают.
  'plan:w1-tue-3': [
    ['so 12.50 euros is 1250', 'so twelve euros fifty is stored as one thousand two hundred fifty'],
    ['1250 becomes 12.50 euros and 5 becomes 0.05 euros', 'one thousand two hundred fifty prints as twelve point five zero E-U-R, and five prints as zero point zero five E-U-R'],
    ['so minus 5 is minus 0.05 euros', 'so minus five prints as minus zero point zero five E-U-R'],
    ["so I don't hard-code 100", "so I don't hard-code a hundred"]
  ],
  'practice:p-money:talk': [
    ['so 12.50 euros is 1250', 'so twelve euros fifty is one thousand two hundred fifty'],
    ['prints as minus 0.05 euros', 'prints as minus zero point zero five E-U-R'],
    ['instead of hard-coding 100', 'instead of hard-coding a hundred']
  ],
  // Тренажёр проговора и quiz недели 3 (v99): операторы и числа — словами.
  'talk:lc191:clarify': [['up to 2^31 minus 1,', 'up to two to the thirty-first minus one,']],
  'talk:lc191:approach': [['x &, x-1, clears the lowest set bit', 'x and x minus one clears the lowest set bit']],
  'talk:lc191:edge': [
    ['and 2^31 minus 1 gives 31', 'and two to the thirty-first minus one gives 31'],
    ['and 0x FFFFFFFF gives 32', 'and the all-ones value, hex eight F, gives 32']
  ],
  'talk:w3-1:approach': [
    ['declared with 1 << iota, and a set of rights is a bitwise O-R', 'declared as one shifted left by iota, and a set of rights is a bitwise or'],
    ['Has checks p & q equals q', 'Has checks that p and q equals q'],
    ['Remove uses A-N-D N-O-T, Toggle uses X-O-R', 'Remove uses and-not, Toggle uses x-or']
  ],
  'talk:w3-1:edge': [['Has, 0, is true', 'Has of zero is true']],
  'talk:w3-1:followUp': [['print 0755 like chmod', 'print zero seven five five like chmod']],
  'talk:w3-2:approach': [
    ['lives in word i >> 6 at bit i & 63', 'lives in word i shifted right by six, at bit i and sixty-three'],
    ['sets the bit with O-R, Remove clears it with A-N-D N-O-T', 'sets the bit with or, Remove clears it with and-not'],
    ['clears the lowest bit with w &= w - 1', 'clears the lowest bit with w and-equals w minus one']
  ],
  'talk:w3-2:complexity': [['grows the slice to i/64 words', 'grows the slice to i over sixty-four words']],
  'talk:w3-2:followUp': [['When is map of int to a struct literal better?', 'When is a map from int to an empty struct better?']],
  'talk:lc136:approach': [['I X-O-R all the numbers: a ^ a is zero, a ^ 0 is a,', 'I x-or all the numbers: a x-or a is zero, a x-or zero is a,']],
  'talk:lc136:edge': [['because X-O-R works on bits', 'because x-or works on bits']],
  'talk:lc136:followUp': [['X-O-R the indices 0..n with the values', 'X-or the indices zero through n with the values']],
  'talk:w3-3:approach': [['and the first |r| parts get one more unit', 'and the first parts, as many as r without its sign, get one more unit']],
  'talk:w3-3:followUp': [['split by ratios like 70/30?', 'split by ratios like seventy to thirty?']],
  'talk:lc338:approach': [['i >> 1 drops the lowest bit and i & 1 is that bit, so dp[i] equals dp[i >> 1] +, i & 1, computed', 'i shifted right by one drops the lowest bit and i and one is that bit, so d-p of i equals d-p of i shifted right by one, plus i and one, computed']],
  'talk:lc338:edge': [['n equals 0 gives [0];', 'n equals zero gives a list with one zero;']],
  'talk:lc338:followUp': [['dp[i] equals dp[i &, i-1,] + 1:', 'd-p of i equals d-p of i and i minus one, plus one:']],
  'quiz:q58': [['masking with 0x0F keeps only the field', 'masking with hex zero F keeps only the field']]
};

export function speechFor(key, text) {
  let s = toSpeech(text);
  for (const [from, to] of SPEECH_FIXES[key] || []) {
    if (!s.includes(from)) throw Error(`${key}: speech fix does not match "${from}"`);
    s = s.replace(from, to);
  }
  return s;
}

// Что озвучивать в неделе N: карточки из задач недели (короткий ответ и сравнение с Java), эталонные ответы плана, talk практикума.
export function collectWeek(n, data, plan, practice) {
  const week = plan.weeks[n - 1];
  if (!week) throw Error(`no week ${n}`);
  const tasks = week.days.flatMap(d => d.tasks);
  const cardIds = new Set(tasks.flatMap(t => [...(t.links || []), ...(t.refs || [])]).filter(id => typeof id === "string" && /^c\d+$/.test(id)));
  const items = [];
  for (const card of data.cards.filter(c => cardIds.has(c.id))) {
    items.push({ key: `card:${card.id}:short`, text: card.shortEN });
    if (card.jvmEN) items.push({ key: `card:${card.id}:jvm`, text: card.jvmEN });
  }
  for (const task of tasks) {
    const model = plan.modelAnswers && plan.modelAnswers[task.id];
    if (model && model.en) items.push({ key: `plan:${task.id}`, text: model.en });
  }
  for (const task of (practice || []).filter(t => t.week === n)) {
    if (task.talkEN) items.push({ key: `practice:${task.id}:talk`, text: task.talkEN });
  }
  return items;
}

// Тренажёр проговора и quiz недели N (v99): эталон каждого шага и follow-up у проговоров с тренажёром
// (не меньше трёх шагов, как в js/talk-trainer.js), ответ по-английски у quiz из задач недели.
export function collectTalkWeek(n, data, plan) {
  const week = plan.weeks[n - 1];
  if (!week) throw Error(`no week ${n}`);
  const tasks = week.days.flatMap(d => d.tasks);
  const items = [];
  const stepIds = (plan.talkSteps || []).map(step => step.id);
  for (const key of new Set(tasks.map(t => t.talk).filter(Boolean))) {
    const talk = plan.talks?.[key];
    if (!talk) throw Error(`no talk ${key}`);
    if (stepIds.filter(id => typeof talk[id] === 'string' && talk[id].trim()).length < 3) continue;
    for (const step of talkAudioSteps(plan)) if (typeof talk[step] === 'string' && talk[step].trim()) items.push({ key: `talk:${key}:${step}`, text: talk[step] });
  }
  const quizIds = new Set(tasks.flatMap(t => [...(t.links || []), ...(t.refs || [])]).filter(id => typeof id === 'string' && /^q\d+$/.test(id)));
  for (const q of data.quiz.filter(q => quizIds.has(q.id))) if (q.speechEN) items.push({ key: `quiz:${q.id}`, text: q.speechEN });
  return items;
}

// Отдельные карточки вне недели (например, выборка для пилота).
export function collectCards(ids, data) {
  const items = [];
  for (const id of ids) {
    const card = data.cards.find(c => c.id === id);
    if (!card) throw Error(`no card ${id}`);
    items.push({ key: `card:${card.id}:short`, text: card.shortEN });
    if (card.jvmEN) items.push({ key: `card:${card.id}:jvm`, text: card.jvmEN });
  }
  return items;
}

// Talk отдельных задач практикума вне недели (v102: новые задачи недель 8 и 9 без остальных текстов недели).
export function collectPractice(ids, practice) {
  return ids.map(id => {
    const task = (practice || []).find(t => t.id === id);
    if (!task || !task.talkEN) throw Error(`no practice talk ${id}`);
    return { key: `practice:${task.id}:talk`, text: task.talkEN };
  });
}

export function fileFor(key, voice, speech) {
  const v = VOICES[voice];
  const h = textHash(`${ENGINE}|${v.id}|${v.speed}|${speech}`);
  return `${AUDIO_DIR}/${key.replace(/:/g, '-')}-${voice}-${h}.mp3`;
}

export function loadManifest() {
  if (!existsSync(join(root, MANIFEST))) return { engine: ENGINE, voices: {}, items: {} };
  const src = read(MANIFEST).replace(/^[\s\S]*?=\s*/, '').replace(/;\s*$/, '');
  return JSON.parse(src);
}

function writeManifest(manifest) {
  const sorted = Object.fromEntries(Object.entries(manifest.items).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })));
  const out = { engine: ENGINE, voices: Object.fromEntries(Object.entries(VOICES).map(([k, v]) => [k, { label: v.label, speed: v.speed }])), items: sorted };
  writeFileSync(join(root, MANIFEST), `// Сгенерировано scripts/gen-audio.mjs. hash — FNV-1a исходного текста: кнопка 🔊 показывается, только если он совпадает.\nconst AUDIO = ${JSON.stringify(out, null, 2)};\n`);
}

// --flows — все схемы с рассказом, --flows=a,b — только эти.
function collectFlows(arg, flows) {
  if (!arg) return [];
  const only = arg.split('=')[1]?.split(',').filter(Boolean);
  for (const id of only || []) if (!flows?.[id]?.talk) throw Error(`no diagram with a story: ${id}`);
  return Object.entries(flows || {}).filter(([id, f]) => f.talk && (!only || only.includes(id))).map(([id, f]) => ({ key: `flow:${id}`, text: f.talk.en }));
}

function main() {
  const args = process.argv.slice(2);
  const weeks = [];
  const talkWeeks = [];
  const cardIds = [];
  const practiceIds = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--week') weeks.push(Number(args[++i]));
    else if (args[i] === '--talk-week') talkWeeks.push(Number(args[++i]));
    else if (args[i] === '--cards') cardIds.push(...args[++i].split(',').filter(Boolean));
    else if (args[i] === '--practice') practiceIds.push(...args[++i].split(',').filter(Boolean));
  }
  const dry = args.includes('--dry-run');
  const prune = args.includes('--prune');

  const data = loadContent(read);
  const plan = loadPlan(read);
  const practice = loadPractice(read);
  const manifest = loadManifest();
  const seen = new Set();
  const items = [...weeks.flatMap(n => collectWeek(n, data, plan, practice)), ...talkWeeks.flatMap(n => collectTalkWeek(n, data, plan)), ...collectCards(cardIds, data), ...collectPractice(practiceIds, practice), ...collectFlows(args.find(a => a.startsWith('--flows')), loadFlows(read))].filter(i => !seen.has(i.key) && seen.add(i.key));
  const jobs = [];
  for (const item of items) {
    const speech = speechFor(item.key, item.text);
    const entry = { hash: textHash(item.text) };
    const old = manifest.items[item.key];
    for (const voice of Object.keys(VOICES)) {
      const file = fileFor(item.key, voice, speech);
      // A renamed key (v91: plan task IDs) keeps its recording: the same voice and speech hash under the old name.
      const kept = old?.[voice] && old[voice].endsWith(file.slice(file.lastIndexOf(`-${voice}-`))) && existsSync(join(root, old[voice])) ? old[voice] : null;
      entry[voice] = kept || file;
      if (!kept && !existsSync(join(root, file))) jobs.push({ text: speech, voice: VOICES[voice].id, speed: VOICES[voice].speed, lang: VOICES[voice].lang, out: join(root, file) });
    }
    if (dry) console.log(`${item.key}\n  ${speech}\n`);
    // Текст или настройки изменились — прежний файл этого ответа больше не нужен.
    if (!dry && old) for (const voice of Object.keys(VOICES)) if (old[voice] && old[voice] !== entry[voice] && existsSync(join(root, old[voice]))) rmSync(join(root, old[voice]));
    if (!dry) manifest.items[item.key] = entry;
  }
  if (dry) {
    console.log(`${items.length} texts, ${jobs.length} files to generate`);
    return;
  }
  if (jobs.length) {
    mkdirSync(join(root, AUDIO_DIR), { recursive: true });
    const jobFile = join(root, '.tts', 'jobs.json');
    mkdirSync(join(root, '.tts'), { recursive: true });
    writeFileSync(jobFile, JSON.stringify(jobs));
    execFileSync('python3', [join(root, 'scripts', 'tts_kokoro.py'), '--model-dir', join(root, '.tts'), '--jobs', jobFile], { stdio: 'inherit' });
    rmSync(jobFile);
  }
  writeManifest(manifest);
  if (prune) {
    const used = new Set(Object.values(manifest.items).flatMap(e => Object.keys(VOICES).map(v => e[v])));
    for (const name of existsSync(join(root, AUDIO_DIR)) ? readdirSync(join(root, AUDIO_DIR)) : []) {
      if (!used.has(`${AUDIO_DIR}/${name}`)) { rmSync(join(root, AUDIO_DIR, name)); console.log(`removed ${name}`); }
    }
  }
  console.log(`${items.length} texts, ${jobs.length} files generated, manifest: ${Object.keys(manifest.items).length} items`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
