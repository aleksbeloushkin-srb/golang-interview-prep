/* База знаний: поиск и каталог тем. Маршруты: #/wiki — каталог, #/wiki/c12 — сразу одна тема.
   Темы строятся один раз; поиск и модуль только раскладывают готовые узлы, поэтому раскрытое остаётся раскрытым.
   Запрос и модуль живут в sessionStorage, раскрытия и место в каталоге — в памяти вкладки. */
const WIKI_VIEW_KEY = "go_ui_wiki_v1";
const WIKI_QUERY_MAX = 200;

/* --- ПОИСК: без DOM, запросы и ожидаемые темы — в scripts/wiki-search.test.mjs --- */

// Регистр и «ё» не важны. Длина строки не меняется: по найденному месту режется фрагмент и ставится подсветка.
function wikiNorm(text) {
  return String(text || "").toLowerCase().replace(/ё/g, "е");
}

// Окончание в запросе отбрасываем: ищем подстроку, а начало у всех форм слова общее — «утечка» находит «утечку».
// Число — самая короткая основа, которую ещё можно искать: «знач» от «значение» нашлось бы почти везде.
const WIKI_ENDINGS = [
  [/(?:ани|ени|ост)(?:е|я|ю|ем|и|й|ь|ью|ей|ям|ями|ях)$/, 5],
  [/(?:ами|ями|ого|его|ому|ему|ыми|ими|ая|яя|ую|юю|ое|ее|ые|ие|ый|ий|ой|ей|ых|их|ов|ев|ам|ям|ах|ях|ом|ем|ия|ию|ии|ью|[аеиоуыэюяьй])$/, 4],
  [/(?:(?<=x)es|(?<!s)s)$/, 5]
];

function wikiStem(word) {
  if (!/^(?:[а-я]{5,}|[a-z]{5,})$/.test(word)) return word;
  for (const [ending, shortest] of WIKI_ENDINGS) {
    const stem = word.replace(ending, "");
    if (stem !== word && stem.length >= shortest) return stem;
  }
  return word;
}

// Запрос как фраза. «с12» с русской раскладки — тоже номер темы.
function wikiPhrase(query) {
  return wikiNorm(query).trim().replace(/\s+/g, " ").replace(/^с(?=\d+$)/, "c");
}

// Как говорят и как написано в темах: любая запись группы находит остальные, форма слова не важна.
const WIKI_SLANG = [
  ["мьютекс", "mutex"],
  ["дедлок", "deadlock", "взаимная блокировка", "взаимоблокировка"],
  ["лайвлок", "livelock"],
  ["голодание", "starvation"],
  ["атомик", "атомарность", "atomic"],
  ["слайс", "срез", "slice"],
  ["мапа", "мап", "мапы", "мапу", "map"],
  ["руна", "руны", "rune"],
  ["куча", "кучи", "куче", "хип", "heap"],
  ["аллокация", "выделение памяти", "allocation"],
  ["эскейп анализ", "эскейп", "escape"],
  ["сборка мусора", "сборщик мусора", "gc"],
  ["рантайм", "среда выполнения", "runtime"],
  ["нетполлер", "netpoll"],
  ["системный вызов", "сискол", "syscall"],
  ["дефер", "defer"],
  ["sync.Pool", "Pool"],
  ["паника", "panic"],
  ["рековер", "recover"],
  ["ресивер", "receiver"],
  ["эмбеддинг", "встраивание", "embedding"],
  ["дженерик", "generic"],
  ["контекст", "context"],
  ["битовая операция", "битовый", "побитовый", "bitwise"],
  ["юникод", "unicode", "utf-8"],
  ["бенчмарк", "benchmark"],
  ["профилирование", "профиль", "pprof"],
  ["логи", "логов", "логах", "логирование", "slog"],
  ["ретрай", "retry"],
  ["бэкофф", "backoff"],
  ["хендлер", "handler"],
  ["миддлвара", "middleware"],
  ["роутер", "router"],
  ["шатдаун", "shutdown"],
  ["вебхук", "webhook"],
  ["консьюмер", "потребитель", "consumer"],
  ["продюсер", "producer"],
  ["кафка", "kafka"],
  ["постгрес", "postgres"],
  ["редис", "redis"],
  ["докер", "docker"],
  ["кубернетес", "kubernetes"]
];
const WIKI_SYNONYMS = WIKI_SLANG.map(group => group.map(entry => wikiNorm(entry).split(" ").map(wikiStem)));

// Запрос → условия, которые должны выполниться все. Условие — варианты записи, вариант — слова, рядом или врозь.
function wikiTerms(query) {
  let words = wikiPhrase(query).split(" ").filter(Boolean).map(wikiStem);
  const terms = [];
  for (const group of WIKI_SYNONYMS) {
    const said = group.find(entry => entry.every(word => words.includes(word)));
    if (!said) continue;
    words = words.filter(word => !said.includes(word));
    terms.push(group);
  }
  // Беглая гласная: «ошибок» — это ещё и «ошибка».
  for (const word of words) terms.push(/[а-я][ое]к$/.test(word) ? [[word], [`${word.slice(0, -2)}к`]] : [[word]]);
  return terms;
}

// Места слова в тексте; alone — только отдельным словом. Одна-две латинские буквы всегда так: «gc» — не «gctx».
function wikiPositions(text, word, alone = /^[a-z]{1,2}$/.test(word)) {
  const found = [];
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length)) {
    if (!alone || !/[a-zа-я\d]/.test((text[at - 1] || "") + (text[at + word.length] || ""))) found.push(at);
  }
  return found;
}

// Варианты записи, которые есть в тексте целиком: «сборка» без «мусора» — не GC. Пусто — условие не выполнено.
function wikiEntries(text, term) {
  return term.filter(entry => entry.every(word => wikiPositions(text, word).length));
}

function wikiCount(text, term) {
  return wikiEntries(text, term).reduce((sum, entry) => sum + Math.min(...entry.map(word => wikiPositions(text, word).length)), 0);
}

// Где ищем: название (номер и вопрос на двух языках) и содержание по частям — от объяснения к коду.
function wikiTopic(card, extraRU = []) {
  const part = lang => text => ({ lang, text, norm: wikiNorm(text) });
  const parts = [
    ...[card.shortRU, ...(card.detailsRU || [])].map(part("ru")),
    ...[card.shortEN, ...(card.detailsEN || []), (card.anchorsEN || []).join(" · ")].map(part("en")),
    ...[card.practicalRU, card.jvmRU].map(part("ru")),
    ...[card.jvmEN, card.code].map(part("en")),
    ...extraRU.map(part("ru"))
  ].filter(p => p.text);
  const title = wikiNorm([card.id, card.qRU, card.qEN].join("\n"));
  return { card, title, parts, all: [title, ...parts.map(p => p.norm)].join("\n") };
}

// Лучшее сверху: тема по её номеру, затем совпадения в названии, затем в ответе. Внутри — сначала где фраза стоит
// отдельными словами («логи» — раньше «логической»), затем где о ней говорят больше; при равенстве — порядок каталога.
function wikiSearch(topics, query) {
  const terms = wikiTerms(query);
  if (!terms.length) return topics.map(topic => ({ topic, inTitle: true }));
  const phrase = wikiPhrase(query);
  return topics
    .filter(topic => terms.every(term => wikiEntries(topic.all, term).length))
    .map(topic => ({
      topic,
      byId: topic.card.id === phrase,
      inTitle: terms.every(term => wikiEntries(topic.title, term).length > 0),
      whole: wikiPositions(topic.all, phrase, true).length > 0,
      count: terms.reduce((sum, term) => sum + wikiCount(topic.all, term), 0)
    }))
    .sort((a, b) => b.byId - a.byId || b.inTitle - a.inTitle || b.whole - a.whole || b.count - a.count);
}

// Кусок текста с найденным: часть, где фраза стоит целиком, иначе та, где выполнено больше условий запроса.
function wikiFragment(topic, query) {
  const terms = wikiTerms(query);
  const phrase = wikiPhrase(query);
  let best = null;
  for (const part of topic.parts) {
    const whole = wikiPositions(part.norm, phrase).length > 0;
    const met = terms.map(term => wikiEntries(part.norm, term)).filter(entries => entries.length);
    const score = whole ? terms.length + 1 : met.length;
    if (score > (best ? best.score : 0)) best = { part, score, words: whole ? [phrase] : met.flat(2) };
  }
  if (!best) return null;
  const { lang, text, norm } = best.part;
  const at = Math.min(...best.words.map(word => wikiPositions(norm, word)[0]));
  // Границы — по пробелам: слово не режется пополам.
  const from = at > 40 ? Math.min(text.indexOf(" ", at - 40) + 1 || at, at) : 0;
  const to = text.length > at + 100 ? Math.max(text.lastIndexOf(" ", at + 100), at + phrase.length) : text.length;
  const shown = text.slice(from, to).replace(/\s+/g, " ").trim();
  return { lang, source: text, text: `${from ? "… " : ""}${shown}${to < text.length ? " …" : ""}` };
}

function wikiTopicsWord(n) {
  const ten = n % 10, hundred = n % 100;
  if (ten === 1 && hundred !== 11) return "тема";
  if (ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14)) return "темы";
  return "тем";
}

function wikiFoundText(found, total, filtered) {
  if (!filtered) return `${total} ${wikiTopicsWord(total)}`;
  if (!found) return "Ничего не найдено";
  const word = wikiTopicsWord(found);
  return `${word === "тема" ? "Найдена" : "Найдено"} ${found} ${word} из ${total}`;
}

/* --- ЭКРАН --- */

const wikiState = {
  query: "",
  mod: "all",
  topics: [], // темы в порядке каталога: карточка, тексты для поиска, готовый узел
  modules: [], // { id, name }
  shown: [], // выдача сейчас: { topic, inTitle, fragment }
  scrollY: 0, // место в каталоге и ссылка, по которой ушли: к ним возвращает «Назад»
  opener: null
};

function wikiEl(name) {
  return document.getElementById(`wiki-${name}`);
}

function wikiButton(text, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

// Русское название модуля — из фильтра карточек: второго списка названий на сайте нет.
function wikiModules() {
  return [...new Set(CARDS.map(card => card.mod))].map(id => {
    const chip = document.querySelector(`#module-filter-row [data-filter="${id}"]`);
    return { id, name: chip ? chip.textContent.replace(/\s*\(\d+\)$/, "") : CARDS.find(card => card.mod === id).modName };
  });
}

function wikiTopicNode(card, modName) {
  const node = document.createElement("details");
  node.className = "wiki-topic";
  node.id = `wiki-${card.id}`;
  node.innerHTML = `
    <summary>
      <h4 class="wiki-ru">${escapeHtml(card.qRU)}</h4>
      <span class="wiki-en" lang="en">${escapeHtml(card.qEN)}</span>
      <span class="wiki-meta"><span class="wiki-level">${card.id.toUpperCase()} · ${LEVEL_SHORT[card.level] || ""}</span><span class="wiki-mod">${escapeHtml(modName)}</span></span>
      <span class="wiki-hint"></span>
    </summary>
    <div class="wiki-body">
      <div class="short-answer">
        <div class="short-answer-head"><strong>Коротко по-английски</strong>${ttsControlsHtml(`card:${card.id}:short`, card.shortEN)}</div>
        <p class="wiki-short" lang="en"></p>
      </div>
      ${anchorsHtml(card)}
      ${jvmHtml(card)}
      ${russianExplanationHtml(card)}
      <strong>Как это работает (EN)</strong>
      <ul class="details-list" lang="en">${card.detailsEN.map(text => `<li>${escapeHtml(text)}</li>`).join("")}</ul>
      ${card.practicalRU ? `<div class="practical-box"><strong>Где это пригодится:</strong> ${escapeHtml(card.practicalRU)}</div>` : ""}
      <pre class="code-block">${escapeHtml(card.code)}</pre>
      ${referencesHtml(card)}
      <div class="wiki-links"><a href="#/cards/${card.id}" class="btn btn-sm">Открыть в тренажёре (${card.id.toUpperCase()}) →</a> ${cardLinksHtml(card)}</div>
    </div>`;
  renderShortAnswer(node.querySelector(".wiki-short"), card.shortEN);
  const summary = node.firstElementChild;
  // Длинную тему сворачивают снизу, не возвращаясь к заголовку.
  node.querySelector(".wiki-body").append(wikiButton("Свернуть тему ↑", "btn-link wiki-fold", () => {
    node.open = false;
    summary.focus({ preventScroll: true });
    node.scrollIntoView({ block: "nearest" });
  }));
  node.addEventListener("toggle", () => {
    if (node.open) wikiUnfoldMatch(card.id);
    wikiStopHiddenAudio();
    wikiHighlightSoon();
  });
  return node;
}

function initWiki() {
  if (typeof CARDS === "undefined" || !wikiEl("list")) return;
  wikiState.modules = wikiModules();
  wikiState.topics = CARDS.map(card => {
    const { name } = wikiState.modules.find(mod => mod.id === card.mod);
    const guides = (card.guideLinks || []).map(id => GUIDE_LINKS[id]).filter(Boolean).map(link => link.label);
    return { ...wikiTopic(card, [`Модуль ${name} · ${card.modName}`, ...guides]), node: wikiTopicNode(card, name) };
  });
  const modules = wikiEl("modules");
  // Список закрывается вместе с нажатой кнопкой: фокус — на его заголовок, где теперь название модуля.
  const closeModules = () => {
    modules.open = false;
    wikiEl("module-name").focus();
  };
  for (const { id, name } of [{ id: "all", name: "Все модули" }, ...wikiState.modules]) {
    const button = wikiButton("", "wiki-module", () => {
      setWikiView({ mod: id });
      closeModules();
    });
    button.dataset.mod = id;
    button.innerHTML = `<span>${escapeHtml(name)}</span> <span class="wiki-count"></span>`;
    wikiEl("module-list").append(button);
  }
  modules.addEventListener("keydown", event => {
    if (event.key === "Escape" && modules.open) closeModules();
  });
  const input = wikiEl("query");
  input.addEventListener("input", () => setWikiView({ query: input.value }));
  // Enter на телефоне прячет клавиатуру: под ней выдача.
  wikiEl("search").addEventListener("submit", event => {
    event.preventDefault();
    if (wikiTouch()) input.blur();
  });
  wikiEl("reset").addEventListener("click", resetWikiView);
  const openShown = open => () => wikiState.shown.forEach(({ topic }) => { topic.node.open = open; });
  wikiEl("expand").addEventListener("click", openShown(true));
  wikiEl("collapse").addEventListener("click", openShown(false));
  const view = document.getElementById("view-wiki");
  view.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#/"]');
    if (link) wikiState.opener = link;
  });
  // Место запоминаем на ходу: к событию hashchange браузер мог уже сдвинуть страницу.
  window.addEventListener("scroll", () => {
    if (/^#\/wiki(\/|$)/.test(window.location.hash) && !view.classList.contains("hidden")) wikiState.scrollY = window.scrollY;
  }, { passive: true });
  restoreWikiView();
  renderWiki();
}

function wikiTouch() {
  return window.matchMedia("(pointer: coarse)").matches;
}

function restoreWikiView() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(WIKI_VIEW_KEY) || "null");
    if (!saved || typeof saved !== "object") return;
    if (typeof saved.query === "string" && saved.query.length <= WIKI_QUERY_MAX) wikiState.query = saved.query;
    if (wikiState.modules.some(mod => mod.id === saved.mod)) wikiState.mod = saved.mod;
  } catch { /* испорченная запись или хранилище закрыто — каталог целиком */ }
}

function setWikiView(change) {
  Object.assign(wikiState, change);
  try {
    sessionStorage.setItem(WIKI_VIEW_KEY, JSON.stringify({ query: wikiState.query, mod: wikiState.mod }));
  } catch { /* без хранилища поиск просто не переживёт перезагрузку */ }
  wikiEl("note").textContent = "";
  renderWiki();
}

// Нажатая кнопка сброса исчезает, фокус нужен новый: поле поиска, а на телефоне — заголовок, без клавиатуры поверх тем.
function wikiFocusSearch() {
  wikiEl(wikiTouch() ? "title" : "query").focus({ preventScroll: true });
}

function resetWikiView() {
  setWikiView({ query: "", mod: "all" });
  wikiFocusSearch();
}

function renderWiki() {
  const { query, mod, topics, modules } = wikiState;
  const searching = wikiPhrase(query) !== "";
  const filtered = searching || mod !== "all";
  const found = wikiSearch(topics, query);
  const shown = found.filter(({ topic }) => mod === "all" || topic.card.mod === mod);
  wikiState.shown = shown;

  for (const hit of shown) {
    const hint = hit.topic.node.querySelector(".wiki-hint");
    hit.fragment = searching && !hit.inTitle ? wikiFragment(hit.topic, query) : null;
    hint.textContent = hit.fragment ? hit.fragment.text : "";
    hint.lang = hit.fragment ? hit.fragment.lang : "ru";
  }
  // Каталог разложен по модулям, результаты поиска — по месту совпадения, лучшие сверху.
  const groups = searching
    ? [["Совпадение в названии", shown.filter(hit => hit.inTitle)], ["Совпадение в ответе", shown.filter(hit => !hit.inTitle)]]
    : modules.map(({ id, name }) => [name, shown.filter(({ topic }) => topic.card.mod === id)]);
  const list = wikiEl("list");
  list.classList.toggle("is-search", searching);
  list.replaceChildren(...groups.filter(([, hits]) => hits.length).map(([title, hits]) => wikiGroup(title, hits)));
  if (!shown.length) list.append(wikiEmpty(found.length));

  const input = wikiEl("query");
  if (input.value !== query) input.value = query;
  wikiEl("module-name").textContent = mod === "all" ? "Все модули" : modules.find(({ id }) => id === mod).name;
  wikiEl("module-list").querySelectorAll("button").forEach(button => {
    const id = button.dataset.mod;
    const count = found.filter(({ topic }) => id === "all" || topic.card.mod === id).length;
    button.setAttribute("aria-pressed", String(id === mod));
    button.classList.toggle("is-empty", !count);
    button.querySelector(".wiki-count").textContent = count;
  });
  const status = wikiFoundText(shown.length, topics.length, filtered);
  if (wikiEl("status").textContent !== status) wikiEl("status").textContent = status; // то же число читалка не повторяет
  wikiEl("reset").classList.toggle("hidden", !filtered || !shown.length);
  for (const button of [wikiEl("expand"), wikiEl("collapse")]) {
    button.querySelector("span").textContent = filtered ? "найденные" : "все";
    button.classList.toggle("hidden", !shown.length);
  }
  wikiStopHiddenAudio();
  ttsRefresh(); // голос могли сменить, пока темы не было на странице
  wikiHighlightSoon();
}

function wikiGroup(title, hits) {
  const section = document.createElement("section");
  section.className = "wiki-group";
  const heading = document.createElement("h3");
  const count = document.createElement("span");
  count.className = "wiki-count";
  count.textContent = hits.length;
  heading.append(title, " ", count);
  section.append(heading, ...hits.map(({ topic }) => topic.node));
  return section;
}

// Пустая выдача говорит, что делать дальше; нашлось в других модулях — предлагает искать во всех.
function wikiEmpty(elsewhere) {
  const box = document.createElement("div");
  box.className = "wiki-empty";
  const text = document.createElement("p");
  text.textContent = elsewhere
    ? `В этом модуле такого нет, в других — ${elsewhere} ${wikiTopicsWord(elsewhere)}.`
    : "Попробуй короче или другим словом: поиск смотрит вопросы, ответы, опоры и код.";
  box.append(text);
  if (elsewhere) box.append(wikiButton("Искать во всех модулях", "btn", () => {
    setWikiView({ mod: "all" });
    wikiFocusSearch();
  }));
  box.append(wikiButton("Сбросить поиск и модуль", "btn", resetWikiView));
  return box;
}

// Совпадение бывает внутри свёрнутого «Объяснения на русском» или сравнения с Java: раскрыл тему — раскрываем и его.
function wikiUnfoldMatch(id) {
  const hit = wikiState.shown.find(({ topic }) => topic.card.id === id);
  if (!hit || !hit.fragment) return;
  hit.topic.node.querySelectorAll(".wiki-body details").forEach(fold => {
    if (fold.textContent.includes(hit.fragment.source)) fold.open = true;
  });
}

// Тему спрятали поиском или свернули — её запись останавливается: кнопки «Стоп» на экране больше нет.
function wikiStopHiddenAudio() {
  const id = (/^card:(c\d+):/.exec(ttsState.key || "") || [])[1];
  if (id && !wikiState.shown.some(({ topic }) => topic.card.id === id && topic.node.open)) ttsStop();
}

// Подсветка найденного без правки разметки (CSS Custom Highlight API). Где её нет, поиск работает так же, без цвета.
let wikiHighlightFrame = 0;

function wikiHighlightSoon() {
  cancelAnimationFrame(wikiHighlightFrame); // «Развернуть найденные» шлёт событие на каждую тему
  wikiHighlightFrame = requestAnimationFrame(wikiHighlight);
}

function wikiHighlight() {
  if (typeof Highlight === "undefined" || !CSS.highlights) return;
  const terms = wikiTerms(wikiState.query);
  const marks = new Highlight();
  if (terms.length) wikiState.shown.forEach(({ topic: { node } }) => {
    const walker = document.createTreeWalker(node.open ? node : node.firstElementChild, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) wikiMark(walker.currentNode, terms, marks);
  });
  CSS.highlights.set("wiki-found", marks);
}

function wikiMark(textNode, terms, marks) {
  const text = wikiNorm(textNode.data);
  for (const word of terms.flatMap(term => wikiEntries(text, term)).flat()) {
    for (const at of wikiPositions(text, word)) {
      let end = at + word.length;
      while (/[a-zа-я]$/.test(word) && /[a-zа-я]/.test(text[end] || "")) end++; // искали основу — выделяем слово целиком
      const range = document.createRange();
      range.setStart(textNode, at);
      range.setEnd(textNode, end);
      marks.add(range);
    }
  }
}

/* --- МАРШРУТ: содержимое, фокус и прокрутка базы знаний — здесь, handleRoute только зовёт --- */

// from — прежний раздел, null при открытии страницы. «Назад» и «Вперёд» приводят к записи истории, которую здесь уже
// открывали: тогда возвращаем место в каталоге, а не открываем ссылку заново.
function showWiki(param, from) {
  const seen = Boolean(history.state) && history.state.wikiSeen === performance.timeOrigin;
  if (!seen) history.replaceState({ ...history.state, wikiSeen: performance.timeOrigin }, "");
  wikiEl("note").textContent = "";
  if (param && !seen) openWikiTopic(param.toLowerCase());
  else if (from && from !== "wiki") focusWiki(wikiState.opener, wikiState.scrollY);
  else if (from && !seen) focusWiki(null, 0);
  wikiState.opener = null;
}

function focusWiki(target, scrollY) {
  const seen = target && target.isConnected && !target.closest("details:not([open])");
  (seen ? target : wikiEl("title")).focus({ preventScroll: true });
  window.scrollTo({ top: scrollY, behavior: "auto" });
}

function openWikiTopic(id) {
  const topic = wikiState.topics.find(({ card }) => card.id === id);
  if (!topic) {
    wikiEl("note").textContent = `Темы ${id.slice(0, 12).toUpperCase()} нет. Найди нужную поиском или в каталоге.`;
    focusWiki(null, 0);
    return;
  }
  if (!wikiState.shown.some(hit => hit.topic === topic)) {
    setWikiView({ query: "", mod: "all" });
    topic.node.querySelector(".wiki-hint").textContent = "Поиск и модуль сброшены, чтобы показать эту тему.";
  }
  topic.node.open = true;
  topic.node.firstElementChild.focus({ preventScroll: true });
  topic.node.scrollIntoView({ block: "start" });
}
