// v112 (design D3): the knowledge base as a reference — search, modules, a catalogue of folded topics, direct links,
// the way back to the same place, audio, storage, layout on 320–1440 and with 200% text.
// usage: node check-v112.js [folder for screenshots]
const { chromium } = require("playwright");
const shots = process.argv[2];
const KEY = "go_ui_wiki_v1";
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const base = "http://127.0.0.1:8765/", guest = "http://127.0.0.1:8767/";
  const errors = [];
  const open = async (w, h, { url = base, hash = "#/wiki", init, text } = {}) => {
    const touch = w <= 640;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w} ${hash}: ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${hash}: ${m.text()}`); });
    if (init) await p.addInitScript(init);
    if (text) await p.addInitScript(t => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = `html { font-size: ${t}% !important; }`; document.head.append(s); }); }, text);
    await p.goto(url + hash); await p.waitForTimeout(400);
    return p;
  };
  const state = p => p.evaluate(() => ({
    status: document.getElementById("wiki-status").textContent,
    ids: [...document.querySelectorAll("#wiki-list .wiki-topic")].map(n => n.id.slice(5)),
    open: [...document.querySelectorAll("#wiki-list .wiki-topic[open]")].map(n => n.id.slice(5)),
    groups: [...document.querySelectorAll("#wiki-list .wiki-group > h3")].map(n => n.textContent.replace(/\s+/g, " ").trim()),
    note: document.getElementById("wiki-note").textContent,
    module: document.getElementById("wiki-module-name").textContent,
    query: document.getElementById("wiki-query").value,
    focus: document.activeElement.id || document.activeElement.className || document.activeElement.tagName,
    hash: location.hash, y: Math.round(scrollY)
  }));
  const type = async (p, text) => { await p.fill("#wiki-query", text); await p.waitForTimeout(80); return state(p); };
  const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  // --- Первый экран: поиск и первая тема без прокрутки, всё свёрнуто, порядок блоков ---
  {
    const p = await open(390, 844);
    const r = await p.evaluate(() => {
      const box = s => { const e = document.querySelector(s).getBoundingClientRect(); return [Math.round(e.top), Math.round(e.bottom)]; };
      return { y: scrollY, input: box("#wiki-query"), first: box("#wiki-c1 > summary"), nav: box(".bottom-nav")[0], height: document.documentElement.scrollHeight,
        label: document.querySelector('label[for="wiki-query"]').textContent, labelShown: document.querySelector('label[for="wiki-query"]').checkVisibility(),
        order: ["#wiki-title", "#wiki-query", "#wiki-modules", ".wiki-project", "#wiki-status", "#wiki-list"].map(s => document.querySelector(s).getBoundingClientRect().top),
        topics: document.querySelectorAll(".wiki-topic").length, cards: CARDS.length, open: document.querySelectorAll("#view-wiki details[open]").length, title: document.title };
    });
    ok("390×844: the search and the first topic are visible without scrolling", r.y === 0 && r.input[0] > 0 && r.first[0] > r.input[1] && r.first[1] <= r.nav, JSON.stringify(r));
    ok("the search has a visible label, the page its title", r.label === "Найти тему" && r.labelShown && r.title === "База знаний — Go Interview Prep", r.title);
    ok("order: title → search → modules → projects → counter → topics", r.order.every((top, i) => !i || top > r.order[i - 1]), r.order.map(Math.round).join());
    ok("every card is a topic, all topics and blocks are folded", r.topics === r.cards && r.open === 0, `${r.topics} topics, ${r.open} open`);
    ok("the folded catalogue is short", r.height < 15000, `${r.height}px`);
    const rows = await p.evaluate(() => {
      const bad = [];
      let at = 0;
      for (const group of document.querySelectorAll(".wiki-group")) {
        const name = group.querySelector("h3").firstChild.data.trim(), count = Number(group.querySelector("h3 .wiki-count").textContent);
        const chip = [...document.querySelectorAll("#module-filter-row .chip")].find(c => c.textContent.replace(/\s*\(\d+\)$/, "") === name);
        const topics = [...group.querySelectorAll(".wiki-topic")];
        if (!chip || topics.length !== count) bad.push(`${name}: ${topics.length}/${count}`);
        for (const node of topics) {
          const card = CARDS[at++];
          const en = node.querySelector(".wiki-en"), meta = node.querySelector(".wiki-level").textContent;
          if (node.id !== `wiki-${card.id}` || card.mod !== chip.dataset.filter || node.querySelector("summary .wiki-ru").textContent !== card.qRU || en.textContent !== card.qEN || en.lang !== "en" || meta !== `${card.id.toUpperCase()} · ${LEVEL_SHORT[card.level]}`) bad.push(node.id);
        }
      }
      return { bad, at, groups: document.querySelectorAll(".wiki-group").length };
    });
    ok("catalogue: modules with counters; a row is the Russian question, the English one, the number and the level", !rows.bad.length && rows.at === r.cards && rows.groups === 10, JSON.stringify(rows));
    if (shots) await p.screenshot({ path: `${shots}/v112-start-390.png` });
    await p.context().close();
  }

  // --- Поиск ---
  {
    const p = await open(1440, 1000);
    const before = await p.evaluate(() => [history.length, location.hash, sessionStorage.getItem("go_prep_cards_view_v1"), JSON.stringify([state.filter, state.level, state.search]), Object.keys(localStorage).sort().join()]);
    ok("without a query: the plain counter", (await state(p)).status === "75 тем");
    await p.click("#wiki-query");
    await p.keyboard.type("Утечка", { delay: 15 }); await p.waitForTimeout(120);
    let s = await state(p);
    ok("typing keeps the focus in the field, titles go first, the counter agrees with the word", s.focus === "wiki-query" && s.ids[0] === "c12" && /^Найдено \d+ тем(ы)? из 75$/.test(s.status) && /^Совпадение в названии \d+$/.test(s.groups[0]), JSON.stringify(s));
    ok("the found topics stay folded", s.open.length === 0, s.open.join());
    const c12 = await type(p, "C12"), low = await type(p, "  c12 "), cyr = await type(p, "с12");
    ok("C12, c12 with spaces and the Russian layout: topic 12 first", [c12, low, cyr].every(x => x.ids[0] === "c12" && x.ids.join() === c12.ids.join()), c12.ids.join());
    ok("goroutine: title matches before answer matches", (s = await type(p, "goroutine")) && s.groups.length === 2 && s.groups[0].startsWith("Совпадение в названии") && s.groups[1].startsWith("Совпадение в ответе") && s.ids.length > 20, s.groups.join(" | "));
    const yo = await type(p, "счётчик"), e = await type(p, "СЧЕТЧИК");
    ok("ё and case do not matter", yo.ids.length > 0 && yo.ids.join() === e.ids.join(), yo.ids.join());
    s = await type(p, "defer rows.Close()");
    ok("a line of code finds its topic", s.ids.includes("c47"), s.ids.join());
    s = await type(p, "мапа");
    ok("slang: «мапа» finds the map topics", ["c30", "c31", "c32"].every(id => s.ids.slice(0, 4).includes(id)), s.ids.slice(0, 5).join());
    // Совпадение внутри закрытого ответа: фрагмент со словом, при раскрытии виден и свёрнутый блок
    s = await type(p, "sudog");
    const hints = await p.evaluate(() => [...document.querySelectorAll(".wiki-group:last-child .wiki-topic")].map(n => [n.id, n.open, n.querySelector(".wiki-hint").checkVisibility(), n.querySelector(".wiki-hint").lang, n.querySelector(".wiki-hint").textContent]));
    ok("a match only in the answer: the group says so, the row shows the fragment", s.groups[1].startsWith("Совпадение в ответе") && hints.length > 0 && hints.every(([, isOpen, seen, , text]) => !isOpen && seen && /sudog/i.test(text)), JSON.stringify(hints));
    const titleHints = await p.evaluate(() => [...document.querySelectorAll(".wiki-group:first-child .wiki-hint")].every(n => !n.textContent && !n.checkVisibility()));
    ok("a match in the title needs no fragment", titleHints);
    await type(p, "утечка");
    await p.click("#wiki-c71 > summary"); await p.waitForTimeout(150);
    const fold = await p.evaluate(() => { const f = [...document.querySelectorAll("#wiki-c71 .wiki-body > details")]; return f.map(d => [d.querySelector("summary").textContent, d.open, d.textContent.includes("утечка")]); });
    ok("opening a topic unfolds the block with the match, not the others", fold.length === 2 && fold.every(([, isOpen, has]) => isOpen === has) && fold.some(([, isOpen]) => isOpen), JSON.stringify(fold));
    const marks = await p.evaluate(() => [...CSS.highlights.get("wiki-found")].map(r => r.toString()));
    ok("the found word is highlighted whole, in rows and in the open topic", marks.length > 5 && marks.every(m => /^утечк[а-я]*$/i.test(m)) && marks.some(m => m.length > "утечк".length), marks.slice(0, 8).join());
    // Ноль результатов, разметка в запросе, длинная строка
    s = await type(p, "фывапролд");
    ok("nothing found: says so and offers the reset, no expand buttons", s.status === "Ничего не найдено" && !s.ids.length && await p.evaluate(() => [...document.querySelectorAll(".wiki-empty button")].map(x => x.textContent).join() === "Сбросить поиск и модуль" && !document.getElementById("wiki-expand").checkVisibility() && !document.getElementById("wiki-reset").checkVisibility()));
    await p.click(".wiki-empty button"); await p.waitForTimeout(80);
    s = await state(p);
    ok("the reset brings the whole catalogue back, the focus returns to the field", s.status === "75 тем" && s.query === "" && s.ids.length === 75 && s.focus === "wiki-query", JSON.stringify([s.status, s.focus]));
    ok("what was open stays open", s.open.join() === "c71", s.open.join());
    s = await type(p, '<img src=x onerror="window.pwned=1">');
    ok("markup in the query is text", s.status === "Ничего не найдено" && await p.evaluate(() => !window.pwned && !document.querySelector("#view-wiki img")));
    await p.click("#wiki-query"); await p.evaluate(() => { document.getElementById("wiki-query").value = ""; });
    await p.keyboard.type("ъыьщ ".repeat(50)); await p.waitForTimeout(150);
    s = await state(p);
    ok("a long line is cut at 200 characters and breaks nothing", s.query.length === 200 && s.status === "Ничего не найдено" && await overflow(p) <= 0, `${s.query.length}`);
    // Развернуть и свернуть найденные
    await p.evaluate(() => document.getElementById("wiki-collapse").click()); await type(p, ""); await p.click("#wiki-collapse");
    s = await type(p, "kafka");
    const labels = await p.evaluate(() => ["wiki-expand", "wiki-collapse"].map(id => document.getElementById(id).textContent.replace(/\s+/g, " ")).join());
    await p.click("#wiki-expand"); await p.waitForTimeout(150);
    const opened = (await state(p)).open;
    const all = await type(p, "");
    ok("«Развернуть найденные» opens the found topics only", labels === "Развернуть найденные,Свернуть найденные" && opened.length === s.ids.length && all.open.slice().sort().join() === s.ids.slice().sort().join() && all.ids.length === 75, `${all.open.length} of ${s.ids.length}`);
    await type(p, "kafka"); await p.click("#wiki-collapse"); await p.waitForTimeout(100);
    ok("«Свернуть найденные» folds them", (await type(p, "")).open.length === 0);
    const after = await p.evaluate(() => [history.length, location.hash, sessionStorage.getItem("go_prep_cards_view_v1"), JSON.stringify([state.filter, state.level, state.search]), Object.keys(localStorage).sort().join()]);
    ok("the search adds no history, keeps the address, the cards selection and localStorage", before.join() === after.join(), JSON.stringify([before, after]));
    await p.context().close();
  }

  // --- Модули ---
  {
    const p = await open(1440, 1000);
    await p.focus("#wiki-module-name"); await p.keyboard.press("Enter"); await p.waitForTimeout(80);
    const list = await p.evaluate(() => ({ open: document.getElementById("wiki-modules").open, rows: [...document.querySelectorAll("#wiki-module-list button")].map(x => [x.dataset.mod, x.getAttribute("aria-pressed"), Number(x.querySelector(".wiki-count").textContent)]),
      cards: CARDS.reduce((n, c) => ({ ...n, [c.mod]: (n[c.mod] || 0) + 1 }), { all: CARDS.length }), low: Math.min(...[...document.querySelectorAll("#wiki-module-list button")].map(x => x.getBoundingClientRect().height)) }));
    ok("the module list: every module with its number of topics, the current one pressed", list.open && list.rows.length === 11 && list.rows.every(([id, pressed, n]) => list.cards[id] === n && pressed === String(id === "all")) && list.low >= 44, JSON.stringify(list.rows));
    await p.keyboard.press("Escape"); await p.waitForTimeout(50);
    ok("Escape closes the list and returns the focus", await p.evaluate(() => !document.getElementById("wiki-modules").open && document.activeElement.id === "wiki-module-name"));
    await p.keyboard.press("Enter"); await p.focus('#wiki-module-list [data-mod="m3"]'); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
    let s = await state(p);
    ok("a module: its topics, the name on the button, the list closed, the focus on the name", s.status === "Найдено 13 тем из 75" && s.module === "3. Каналы, Select и Sync" && s.groups.length === 1 && s.focus === "wiki-module-name" && await p.evaluate(() => !document.getElementById("wiki-modules").open && document.querySelectorAll('#wiki-module-list [aria-pressed="true"]').length === 1 && document.querySelector('#wiki-module-list [data-mod="m3"]').getAttribute("aria-pressed") === "true" && [...document.querySelectorAll(".wiki-topic")].every(n => CARDS.find(c => `wiki-${c.id}` === n.id).mod === "m3")), JSON.stringify(s));
    s = await type(p, "grpc");
    const empty = await p.evaluate(() => document.querySelector(".wiki-empty").textContent);
    ok("nothing in the module but found elsewhere: says how many and offers all modules", s.status === "Ничего не найдено" && /^В этом модуле такого нет, в других — \d+ тем/.test(empty), empty);
    await p.click(".wiki-empty button"); await p.waitForTimeout(80);
    s = await state(p);
    ok("«Искать во всех модулях» keeps the query", s.query === "grpc" && s.module === "Все модули" && s.ids.length > 3 && s.focus === "wiki-query", JSON.stringify([s.query, s.module, s.ids.length, s.focus]));
    const faceted = await p.evaluate(() => { const rows = [...document.querySelectorAll("#wiki-module-list button")].map(x => [x.dataset.mod, Number(x.querySelector(".wiki-count").textContent)]); return rows[0][1] === rows.slice(1).reduce((n, r) => n + r[1], 0) && rows[0][1] === document.querySelectorAll(".wiki-topic").length; });
    ok("with a query the counters show where it is found", faceted);
    await p.click("#wiki-reset"); await p.waitForTimeout(80);
    ok("«Сбросить» next to the counter", (await state(p)).status === "75 тем" && await p.evaluate(() => !document.getElementById("wiki-reset").checkVisibility()));
    await p.context().close();
  }

  // --- Прямые ссылки и возврат ---
  for (const [w, h] of [[390, 844], [1440, 1000]]) {
    const p = await open(w, h, { hash: "#/wiki/C12" });
    const top = id => p.evaluate(x => { const header = document.querySelector("header"); const fixed = getComputedStyle(header).position === "sticky" ? header.getBoundingClientRect().height : 0; return Math.round(document.getElementById(`wiki-${x}`).getBoundingClientRect().top - fixed); }, id);
    let s = await state(p), at = await top("c12");
    ok(`${w}: #/wiki/C12 opens the topic, its heading has the focus and stands at the top`, s.open.join() === "c12" && at >= 0 && at < 40 && await p.evaluate(() => document.activeElement === document.querySelector("#wiki-c12 > summary")), `${JSON.stringify(s.open)} top ${at}`);
    await p.reload(); await p.waitForTimeout(400);
    ok(`${w}: the same after a reload`, (await state(p)).open.join() === "c12" && await p.evaluate(() => document.activeElement === document.querySelector("#wiki-c12 > summary")));
    // «Назад» к прямой ссылке — на место, где читал, а не снова к началу темы
    await p.locator('#wiki-c12 a[href="#/cards/c12"]').scrollIntoViewIfNeeded(); await p.waitForTimeout(150);
    const read = (await state(p)).y; await p.click('#wiki-c12 a[href="#/cards/c12"]'); await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(400);
    s = await state(p);
    ok(`${w}: Back to a direct link returns to the place in the topic, not to its top`, s.hash === "#/wiki/C12" && read > 800 && Math.abs(s.y - read) <= 2, JSON.stringify([read, s.y]));
    // Каталог → поиск → тема → карточка → «Назад»
    await p.evaluate(() => { location.hash = "#/wiki"; }); await p.waitForTimeout(200);
    s = await state(p);
    ok(`${w}: from a topic to the catalogue: the top of the page`, s.y === 0 && s.focus === "wiki-title", JSON.stringify([s.y, s.focus]));
    await type(p, "утечка"); await p.evaluate(() => document.activeElement.blur());
    await p.click("#wiki-c47 > summary"); await p.click("#wiki-c71 > summary"); await p.waitForTimeout(150);
    const link = p.locator('#wiki-c47 a[href="#/cards/c47"]'); await link.scrollIntoViewIfNeeded(); await p.waitForTimeout(150);
    const left = await state(p);
    await link.click(); await p.waitForTimeout(300);
    ok(`${w}: the link opens the trainer`, await p.evaluate(() => location.hash === "#/cards/c47" && /^C47/.test(document.getElementById("card-counter").textContent)));
    await p.goBack(); await p.waitForTimeout(400);
    let back = await state(p);
    ok(`${w}: Back restores the query, the open topics, the place and the focus`, back.query === "утечка" && back.open.join() === left.open.join() && back.ids.join() === left.ids.join() && Math.abs(back.y - left.y) <= 2 && left.y > 500 && await p.evaluate(() => document.activeElement.getAttribute("href") === "#/cards/c47"), JSON.stringify([left.y, back.y, back.focus]));
    const sim = p.locator('#wiki-c47 a[href="#/simulators/sim10/4"]'); await sim.click(); await p.waitForTimeout(400);
    ok(`${w}: a diagram opens at its step`, await p.evaluate(() => location.hash === "#/simulators/sim10/4" && document.getElementById("sim10").dataset.step === "3"));
    await p.goBack(); await p.waitForTimeout(400); back = await state(p);
    ok(`${w}: Back from a diagram: the same place`, Math.abs(back.y - left.y) <= 60 && back.open.join() === left.open.join(), JSON.stringify([left.y, back.y]));
    // Ссылка на тему, спрятанную поиском
    await p.evaluate(() => { location.hash = "#/wiki/c1"; }); await p.waitForTimeout(250);
    s = await state(p); at = await top("c1");
    ok(`${w}: a link to a hidden topic resets the search and says so in its row`, s.query === "" && s.status === "75 тем" && s.open.includes("c1") && at >= 0 && at < 40 && await p.evaluate(() => { const n = document.querySelector("#wiki-c1 .wiki-hint"); return n.checkVisibility() && n.textContent === "Поиск и модуль сброшены, чтобы показать эту тему."; }), JSON.stringify([s.query, s.status, at]));
    await type(p, "горутина"); await type(p, "");
    ok(`${w}: the message goes away with the next search`, await p.evaluate(() => document.querySelector("#wiki-c1 .wiki-hint").textContent === ""));
    await p.evaluate(() => { location.hash = "#/wiki/<b>c999"; }); await p.waitForTimeout(250);
    s = await state(p);
    ok(`${w}: an unknown topic: a message and the usual catalogue`, /^Темы .+ нет\. Найди нужную поиском или в каталоге\.$/.test(s.note) && s.ids.length === 75 && s.y === 0 && await p.evaluate(() => document.getElementById("wiki-note").checkVisibility() && !document.querySelector("#wiki-note b")), s.note);
    ok(`${w}: the next search removes the message`, (await type(p, "канал")).note === "");
    await p.context().close();
  }

  // --- Память вкладки: перезагрузка, испорченная запись, закрытое хранилище ---
  {
    const p = await open(1440, 900);
    await type(p, "канал"); await p.evaluate(() => document.querySelector('#wiki-module-list [data-mod="m3"]').click()); await p.waitForTimeout(80);
    const left = await state(p);
    await p.reload(); await p.waitForTimeout(400);
    let s = await state(p);
    ok("a reload keeps the query and the module, the topics are folded", s.query === "канал" && s.module === left.module && s.ids.join() === left.ids.join() && !s.open.length, JSON.stringify([s.query, s.module]));
    for (const [name, saved] of [["not JSON", "{"], ["an array", "[1]"], ["wrong types", '{"query":5,"mod":["m3"]}'], ["an unknown module", '{"query":"","mod":"m99"}'], ["a too long query", JSON.stringify({ query: "я".repeat(500), mod: "all" })], ["null", "null"]]) {
      await p.evaluate(([k, v]) => sessionStorage.setItem(k, v), [KEY, saved]); await p.reload(); await p.waitForTimeout(300);
      s = await state(p);
      ok(`stored view — ${name}: the whole catalogue`, s.status === "75 тем" && s.query === "" && s.module === "Все модули", JSON.stringify([s.status, s.module]));
    }
    await p.context().close();
    const closed = await open(390, 844, { init: () => { const deny = () => { throw new DOMException("blocked", "SecurityError"); }; Storage.prototype.getItem = deny; Storage.prototype.setItem = deny; Storage.prototype.removeItem = deny; } });
    s = await type(closed, "утечка");
    ok("storage is closed: the search works", s.ids[0] === "c12", s.status);
    await closed.context().close();
  }

  // --- Звук: спрятанная или свёрнутая тема замолкает, голос на вернувшейся теме — нынешний ---
  {
    const p = await open(1440, 1000, { init: () => { window.Audio = class extends EventTarget { constructor(src) { super(); this.paused = true; this.src = src; window.lastAudio = this; } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } }; } });
    const id = await p.evaluate(() => CARDS.find(c => ttsEntry(`card:${c.id}:short`, c.shortEN) && c.id !== "c12").id);
    const play = async () => { await p.evaluate(x => { document.getElementById(`wiki-${x}`).open = true; }, id); await p.waitForTimeout(80); await p.click(`#wiki-${id} .short-answer .tts-play`); await p.waitForTimeout(80); return p.evaluate(() => !window.lastAudio.paused); };
    const stopped = () => p.evaluate(() => window.lastAudio.paused && ttsState.key === null);
    let on = await play(); await type(p, id);
    ok("the search that keeps the topic keeps the sound", on && await p.evaluate(() => !window.lastAudio.paused));
    await type(p, "фывапролд");
    ok("a topic hidden by the search stops its recording", await stopped());
    await p.evaluate(() => { ttsNextVoice(); }); await type(p, "");
    ok("the topic is back open, its buttons show the current voice and «Слушать»", await p.evaluate(x => { const n = document.getElementById(`wiki-${x}`); return n.open && n.querySelector(".tts-play").textContent.includes("Слушать") && n.querySelector(".tts-voice").textContent.includes(ttsVoiceLabel(ttsVoice())); }, id));
    on = await play(); await p.evaluate(x => document.querySelector(`#wiki-${x} > summary`).click(), id); await p.waitForTimeout(100);
    ok("folding a topic stops its recording", on && await stopped());
    on = await play(); await p.evaluate(() => document.querySelector('#wiki-module-list [data-mod="m10"]').click()); await p.waitForTimeout(100);
    ok("a module without the topic stops its recording", on && await stopped());
    await p.context().close();
  }

  // --- Содержание темы: всё, что было, и те же ссылки, что на карточке; свернуть снизу ---
  {
    const p = await open(1440, 1000);
    await p.click("#wiki-expand"); await p.waitForTimeout(200);
    const bad = await p.evaluate(() => CARDS.filter(c => {
      const n = document.getElementById(`wiki-${c.id}`), text = n.querySelector(".wiki-body").textContent;
      const links = [...n.querySelectorAll(".wiki-links a")].map(a => a.getAttribute("href"));
      const parts = [c.shortEN, ...c.detailsEN, c.code, c.practicalRU, c.shortRU, ...c.detailsRU, ...c.anchorsEN, c.jvmEN, c.versionNote].filter(Boolean);
      const sources = c.sources.every(s => n.querySelector(`.content-references a[href="${CSS.escape(s.url)}"]`));
      return !parts.every(t => text.includes(t)) || !sources || links[0] !== `#/cards/${c.id}` || !n.querySelector(".wiki-short .first-sentence");
    }).map(c => c.id));
    ok("every topic holds the whole material: answers, anchors, Java, code, versions, sources", !bad.length, bad.join());
    const wiki = await p.evaluate(() => Object.fromEntries(CARDS.map(c => [c.id, [...document.querySelectorAll(`#wiki-${c.id} .wiki-links a`)].slice(1).map(a => a.getAttribute("href")).join()])));
    await p.evaluate(() => { location.hash = "#/cards/c1"; }); await p.waitForTimeout(200);
    const cards = await p.evaluate(() => Object.fromEntries(CARDS.map(c => { state.index = CARDS.indexOf(c); renderCard(); return [c.id, [...document.querySelectorAll("#card-sim-link a")].map(a => a.getAttribute("href")).join()]; })));
    const differ = Object.keys(cards).filter(id => cards[id] !== wiki[id]);
    ok("the links to diagrams, guides and quiz are the same as on the card", !differ.length && Object.values(cards).some(x => x.includes("#/practice/primitives/")), differ.join());
    await p.evaluate(() => { location.hash = "#/wiki"; }); await p.waitForTimeout(200);
    await p.evaluate(() => { document.getElementById("wiki-collapse").click(); document.getElementById("wiki-c21").open = true; }); await p.waitForTimeout(100);
    await p.locator("#wiki-c21 .wiki-fold").scrollIntoViewIfNeeded(); await p.locator("#wiki-c21 .wiki-fold").click(); await p.waitForTimeout(150);
    const folded = await p.evaluate(() => { const n = document.getElementById("wiki-c21"), r = n.getBoundingClientRect(); return { open: n.open, focus: document.activeElement === n.firstElementChild, seen: r.top >= document.querySelector("header").getBoundingClientRect().height - 1 && r.bottom <= innerHeight }; });
    ok("«Свернуть тему» at the end folds it and returns to its heading", !folded.open && folded.focus && folded.seen, JSON.stringify(folded));
    // С клавиатуры: порядок и раскрытие, видимый фокус
    await p.focus("#wiki-query"); const path = [];
    for (let i = 0; i < 5; i++) { await p.keyboard.press("Tab"); path.push(await p.evaluate(() => document.activeElement.id || document.activeElement.parentElement.id || document.activeElement.textContent.trim())); }
    ok("Tab: field → modules → projects → expand → collapse → the first topic", path.join() === "wiki-module-name,Эталонные проекты · 2,wiki-expand,wiki-collapse,wiki-c1", path.join());
    const ring = await p.evaluate(() => [document.activeElement.matches(":focus-visible"), getComputedStyle(document.activeElement).outlineStyle].join());
    await p.keyboard.press("Enter"); await p.waitForTimeout(80);
    ok("Enter opens the topic, the focus is visible", ring === "true,solid" && await p.evaluate(() => document.getElementById("wiki-c1").open), ring);
    await p.context().close();
  }

  // --- Эталонные проекты, шторка «Ещё», гость ---
  {
    const p = await open(390, 844);
    const box = await p.evaluate(() => { const d = document.querySelector(".wiki-project > details"); return { open: d.open, name: d.querySelector("summary").textContent, repos: [...d.querySelectorAll('a[href^="https://github.com/"]')].map(a => a.getAttribute("href").split("/").pop()).join(), orders: d.querySelectorAll("ol").length }; });
    ok("the two reference projects are folded, both links and both reading orders are inside", !box.open && box.name === "Эталонные проекты · 2" && box.repos === "go-payments-reference,pinkponies-bank" && box.orders === 2, JSON.stringify(box));
    await p.tap("#more-open"); await p.waitForTimeout(150);
    ok("the «Ещё» sheet names the search", (await p.textContent('#more-sheet a[href="#/wiki"]')).includes("Поиск по темам и весь каталог"));
    await p.evaluate(() => document.getElementById("more-sheet").close());
    await p.tap("#wiki-query"); await p.keyboard.type("гонка"); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
    ok("Enter on a phone hides the keyboard and keeps the results", await p.evaluate(() => document.activeElement.id !== "wiki-query" && !document.body.classList.contains("keyboard-open") && document.querySelector(".wiki-topic").id === "wiki-c2" && location.hash === "#/wiki"));
    await p.tap("#wiki-reset"); await p.waitForTimeout(100);
    ok("the reset on a phone does not call the keyboard", await p.evaluate(() => document.activeElement.id === "wiki-title"));
    await p.context().close();
    const g = await open(390, 844, { url: guest });
    const s = await type(g, "утечка"); await g.tap("#wiki-c12 > summary"); await g.waitForTimeout(100);
    ok("without signing in: the same search and topics", s.ids[0] === "c12" && await g.evaluate(() => document.getElementById("wiki-c12").open));
    await g.context().close();
  }

  // --- Вёрстка: 320–1440, все темы раскрыты, 200 % текста, цели нажатия ---
  for (const [w, text] of [[320], [390], [430], [768], [1440], [390, 200], [1440, 200]]) {
    const p = await open(w, 900, { text }), name = `${w}${text ? ` at ${text}%` : ""}`;
    const over = [await overflow(p)];
    await p.evaluate(() => { document.getElementById("wiki-modules").open = true; document.querySelectorAll(".wiki-project details").forEach(d => { d.open = true; }); }); over.push(await overflow(p));
    if (shots) await p.screenshot({ path: `${shots}/v112-modules-${w}${text || ""}.png` });
    await p.evaluate(() => { document.getElementById("wiki-modules").open = false; document.querySelector(".wiki-project > details").open = false; });
    await type(p, "сборка мусора"); over.push(await overflow(p));
    if (shots) await p.screenshot({ path: `${shots}/v112-search-${w}${text || ""}.png` });
    await type(p, ""); await p.evaluate(() => { document.getElementById("wiki-expand").click(); document.querySelectorAll(".wiki-body details").forEach(d => { d.open = true; }); }); await p.waitForTimeout(250); over.push(await overflow(p));
    ok(`${name}: no horizontal scrolling — start, lists open, search, all topics open`, over.every(x => x <= 0), over.join());
    if (!text) {
      const small = await p.evaluate(() => { document.getElementById("wiki-modules").open = true; return [...document.querySelectorAll("#view-wiki summary, #view-wiki button, #wiki-query, .wiki-links a")].filter(e => e.checkVisibility() && e.getBoundingClientRect().height < 43.5 && !e.closest(".tts, .wiki-project ol")).map(e => `${e.textContent.trim().slice(0, 30)} ${Math.round(e.getBoundingClientRect().height)}`); });
      ok(`${name}: buttons, links and headings are at least 44 px high`, !small.length, [...new Set(small)].slice(0, 5).join(" | "));
      const wide = await p.evaluate(() => { const probe = document.createElement("span"); probe.textContent = "0"; document.getElementById("wiki-c1").append(probe); const ch = probe.getBoundingClientRect().width; probe.remove(); return Math.max(...[...document.querySelectorAll(".wiki-body p, .wiki-body li")].map(e => e.getBoundingClientRect().width)) / ch; });
      ok(`${name}: study text is at most 70 characters wide`, w < 900 || wide <= 80, wide.toFixed(0));
    }
    await p.context().close();
  }

  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
