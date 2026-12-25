// Search of the knowledge base (js/wiki-view.js) on the real topics: what a person types and the topic they mean.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const context = createContext({});
runInContext(`${read('data/cards.js')}\n${read('data/guides.js')}\n${read('js/wiki-view.js')}
Object.assign(globalThis, { CARDS, GUIDE_LINKS, WIKI_SLANG, wikiNorm, wikiStem, wikiTopic, wikiSearch, wikiFragment, wikiTopicsWord, wikiFoundText });`, context);
const { CARDS, GUIDE_LINKS, WIKI_SLANG, wikiNorm, wikiStem, wikiSearch, wikiFragment, wikiTopicsWord, wikiFoundText } = context;

const topics = CARDS.map(card => context.wikiTopic(card, (card.guideLinks || []).map(id => GUIDE_LINKS[id].label)));
const found = query => wikiSearch(topics, query);
const ids = query => Array.from(found(query), hit => hit.topic.card.id);

test('the topic a person means is among the first three', () => {
  const wanted = {
    c1: ['горутина', 'что такое горутина'], c2: ['гонка', 'гонка данных', 'data race'], c4: ['стек горутины'], c5: ['рост стека'],
    c7: ['GOMAXPROCS', 'gmp'], c8: ['вытеснение'], c9: ['планировщик'], c10: ['системный вызов', 'сискол'],
    c12: ['утечка горутин', 'утечка', 'goroutine leak'], c14: ['закрытый канал', 'закрытие канала', 'nil канал'],
    c21: ['мьютекс', 'мьютексы', 'mutexes'], c22: ['waitgroup'], c24: ['эскейп анализ', 'escape analysis'], c26: ['сборка мусора', 'сборщик мусора'],
    c27: ['GOMEMLIMIT'], c28: ['барьер записи', 'барьеры памяти'], c29: ['слайсы', 'слайс', 'срезы'], c31: ['swiss table'], c32: ['мапа'],
    c33: ['интерфейсы'], c35: ['паника', 'дефер', 'рековер'], c37: ['iter.Pull'], c39: ['обёртка ошибок', 'ошибки', 'errors.Is'],
    c40: ['нулевые значения'], c41: ['строки', 'руны'], c42: ['дженерики'], c44: ['табличные тесты'], c47: ['sql.DB'], c48: ['логи', 'логирование'],
    c49: ['уровни изоляции', 'изоляция транзакций'], c51: ['идемпотентность'], c52: ['outbox', 'transactional outbox'],
    c53: ['кафка', 'консьюмер', 'потребители kafka'], c54: ['медленные запросы', 'индексы'], c55: ['дедлок', 'взаимная блокировка', 'лайвлок', 'голодание'],
    c56: ['sync.Cond'], c58: ['внедрение зависимостей'], c59: ['graceful shutdown', 'остановка сервиса'], c61: ['grpc'], c65: ['встраивание', 'эмбеддинг'],
    c66: ['очередь задач'], c68: ['таймаут'], c69: ['кэш', 'кэширование', 'редис'], c70: ['saga', 'temporal'], c71: ['маскирование'],
    c72: ['контекст'], c73: ['сдвиги', 'битовые операции'], c74: ['sync.Pool', 'sync.Map'], c75: ['итераторы']
  };
  const missed = [];
  for (const [id, queries] of Object.entries(wanted)) {
    for (const query of queries) {
      const at = ids(query).indexOf(id);
      if (at < 0 || at > 2) missed.push(`${query} → ${id}: ${at + 1 || 'нет'} из ${ids(query).length} [${ids(query).slice(0, 5)}]`);
    }
  }
  assert.deepEqual(missed, []);
});

test('every entry of the slang list finds topics, and the same ones as the rest of its group', () => {
  for (const group of WIKI_SLANG) {
    const all = ids(group[0]).sort().join();
    assert.notEqual(all, '', `nothing found for ${group[0]}`);
    for (const entry of group) assert.equal(ids(entry).sort().join(), all, `${entry} against ${group[0]}`);
  }
});

test('case, ё, spaces and the layout of a topic number do not matter', () => {
  for (const same of [['C12', 'c12', '  c12 ', 'с12', 'С12'], ['счётчик', 'СЧЕТЧИК', 'счетчик '], ['Утечка   горутин', 'утечка горутин']]) {
    for (const query of same) assert.deepEqual(ids(query), ids(same[0]), JSON.stringify(query));
    assert.ok(ids(same[0]).length, same[0]);
  }
  for (const card of CARDS) assert.equal(ids(card.id)[0], card.id, 'a topic number brings its topic first');
});

test('a word finds its other forms, a short Latin word only itself', () => {
  for (const [word, stem] of [['утечками', 'утечк'], ['значение', 'значен'], ['кэширование', 'кэширов'], ['зависимостей', 'зависим'], ['вызов', 'вызов'],
    ['mutexes', 'mutex'], ['access', 'access'], ['redis', 'redis'], ['errors.is', 'errors.is'], ['такое', 'такое']]) assert.equal(wikiStem(word), stem, word);
  const gc = found('gc').filter(hit => !/(^|[^a-zа-я\d])gc($|[^a-zа-я\d])/.test(hit.topic.all) && !/сборщик|сборк/.test(hit.topic.all));
  assert.deepEqual(Array.from(gc, hit => hit.topic.card.id), [], 'gc must not find gctx');
});

test('a query is plain text: markup, regular expressions and a long line are safe', () => {
  for (const query of ['<script>alert(1)</script>', '(.*', '[a-z', '\\d+', '$&', 'я'.repeat(200)]) assert.deepEqual(ids(query), [], query);
  assert.ok(ids('chan struct{}').length, 'code is searchable');
  assert.ok(ids('defer mu.Unlock()').length, 'words of a line of code may stand apart');
});

test('without a query the catalogue stays whole and in order', () => {
  for (const query of ['', '   ']) assert.deepEqual(ids(query), Array.from(CARDS, card => card.id));
});

test('matches in the title go first; the fragment of an answer shows the found word and does not cut words', () => {
  let checked = 0;
  for (const query of ['sudog', 'утечка', 'кафка', 'gc', 'взаимная блокировка', 'ретраи', 'rows.Close', 'как работает select']) {
    const hits = found(query), order = Array.from(hits, hit => hit.inTitle);
    assert.deepEqual(order, [...order].sort((a, b) => b - a), `${query}: title matches first`);
    for (const hit of hits.filter(h => !h.inTitle)) {
      const { text, source, lang } = wikiFragment(hit.topic, query), at = `${query} in ${hit.topic.card.id}: ${text}`;
      const inside = text.replace(/^… /, '').replace(/ …$/, ''), plain = source.replace(/\s+/g, ' ').trim();
      assert.ok(plain.includes(inside), at);
      assert.ok(inside.length <= 200, at);
      const from = plain.indexOf(inside);
      assert.ok(from === 0 || plain[from - 1] === ' ', `starts on a word: ${at}`);
      assert.ok(from + inside.length === plain.length || plain[from + inside.length] === ' ', `ends on a word: ${at}`);
      assert.equal(lang, /[а-яё]/i.test(source) ? 'ru' : 'en', at);
      checked++;
    }
  }
  assert.ok(checked > 40, `${checked} fragments`);
});

test('normalising keeps the length of every text: highlighting relies on it', () => {
  for (const topic of topics) for (const part of topic.parts) assert.equal(wikiNorm(part.text).length, part.text.length);
});

test('the counter agrees with the word', () => {
  assert.deepEqual([1, 2, 4, 5, 11, 12, 14, 21, 22, 74, 111].map(n => `${n} ${wikiTopicsWord(n)}`),
    ['1 тема', '2 темы', '4 темы', '5 тем', '11 тем', '12 тем', '14 тем', '21 тема', '22 темы', '74 темы', '111 тем']);
  assert.deepEqual([[75, false], [1, true], [21, true], [3, true], [0, true]].map(([n, filtered]) => wikiFoundText(n, 75, filtered)),
    ['75 тем', 'Найдена 1 тема из 75', 'Найдена 21 тема из 75', 'Найдено 3 темы из 75', 'Ничего не найдено']);
});
