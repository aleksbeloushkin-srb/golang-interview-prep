// v111: наглядные схемы примитивов в справке #/practice/primitives — канал, мьютекс, select, WaitGroup, RWMutex, Once, Cond,
// atomic, барьеры памяти, context, семафор и sync.Pool. Каждая схема проходится по шагам во всех вариантах кода на двух языках,
// нарисованное сверяется с data/flows.js. «Расскажу сам» прячет подпись, рассказ для собеседования — вопрос, опоры, ответ и 🔊. «Попробуй сам»: сценарий нажатий, ответы пульта и все задания; модели с настоящим Go сверяет scripts/flow-labs.test.mjs.
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const SECTIONS = {
  channel: ["chan-hand", "chan-buffer", "chan-close", "chan-lab"], mutex: ["mutex-lost", "mutex-lock", "mutex-starve", "mutex-forgot", "mutex-lab"],
  select: ["select-both", "select-sleep", "select-default", "select-lab"], waitgroup: ["wg-wait", "wg-late"], rwmutex: ["rw-queue", "rw-recursive", "rw-lab"],
  once: ["once-do", "once-panic"], cond: ["cond-why", "cond-wait", "cond-for", "cond-lab"], atomic: ["atomic-add", "atomic-cas"], memory: ["mem-letter", "mem-both", "mem-lab"],
  context: ["ctx-cancel", "ctx-lab"], semaphore: ["sem-park"], pool: ["pool-why", "pool-shelf", "pool-gc", "pool-lab"]
};
const CARDS = [["c17", "/channel", "Канал: схемы по шагам", /^1\. Канал/], ["c21", "/mutex", "Мьютекс: схемы по шагам", /^2\. Мьютекс/], ["c74", "", "Все примитивы: схемы по шагам", /Примитивы по шагам/]];

// Presses of the labs: [button (its number, #node of the tree or ↺), what the caption must say]. Every goal gets reached.
const LABS = {
  "chan-lab": [[0, "G1 положил 🍕 в buf[0]"], [0, "G2 заснул с 🍜: буфер полон"], [1, "G3 взял 🍕 из buf[0], положил на это место 🍜 спящего G2"], [1, "G4 взял 🍜"], [1, "G5 заснул: брать нечего"],
    [0, "G6 увидел спящего G5 и записал 🥗 прямо в его стек"], [2, "Канал закрыт."], [1, "G7 сразу получил пустую строку и ok == false"], [0, "Паника: G8 отправил 🍰 в закрытый канал"], ["↺", "Выбери размер буфера"],
    [2, "Канал закрыт."], [2, "Паника: close of closed channel"], ["↺", "Выбери"], [0, "G1 положил"], [0, "G2 заснул"], [2, "Паника: в sendq спал G2"]],
  "mutex-lab": [[0, "G1 взял ключ с первой попытки. | state 0 → 1."], [0, "G2 заснул в хвосте очереди: ключ занят. | state 1 → 9 = 1 + 8."], [1, "G1 повесил ключ и разбудил G2. | state 9 → 2."], [0, "G3 проскочил | state 2 → 3 = 1 + 2."],
    [2, "G2 добежал, а ключа нет. | state 3 → 9 = 1 + 8."], [3, "Прошла миллисекунда"], [1, "G3 повесил ключ"], [0, "G4 проскочил"], [2, "G2 опять опоздал, а ждёт уже дольше 1 мс. | state 3 → 13 = 1 + 4 + 8."], [1, "G4 отдал ключ G2 прямо в руки | state 13 → 1."]],
  "rw-lab": [[0, "Читатель G1 вошёл. Сейчас внутри читателей: 1"], [0, "Читатель G2 вошёл"], [2, "Писатель G3 уснул | readerCount = 2 − 2³⁰, readerWait = 2"], [0, "Читатель G4 уснул: писатель уже ждёт | readerCount = 3 − 2³⁰"],
    [1, "Писатель ждёт ещё 1"], [1, "разбудил писателя G3"], [3, "Вошли сразу все, кто ждал: G4 | readerCount = 1."]],
  "select-lab": [[0, "🍜 стоит в окне kitchen"], [1, "🍵 стоит в окне bar"], [2, "Готовы были обе ветки"], [2, "Готова была только эта ветка"], [2, "G3 уснул сразу в двух очередях"], [0, "G3 спал в select: получил 🍜 прямо в стек и вычеркнул себя из очереди bar"],
    [3, "Тысяча select"], [4, "ветка с баром выключена"], [2, "уснул только у кухни"]],
  "cond-lab": [[0, "G1 взял книгу, увидел 0, отдал её и уснул"], [0, "G2 взял книгу, увидел 0"], [1, "Столик свободен, а G1, G2 спят: позвонить забыли"], [2, "Проснулся G1: он ждал дольше всех"], [2, "G2 проснулся, взял книгу, а столиков 0"], [0, "G3 взял книгу, увидел 0"],
    [1, "Столик свободен, а G2, G3 спят"], [3, "Проснулись все: G2, G3. Сели: G2. Снова уснули: G3."], [1, "а G3 спит"], [2, "Проснулся G3"], [2, "Диван пуст, и звонок пропал"]],
  "mem-lab": [[1, "Флажок обогнал письмо"], [2, "Обман!"], [0, "Письмо вышло из буфера | кто успел посмотреть"], [3, "Теперь флажок поднимают через Store, а читают через Load"], [1, "Не выйдет: письмо ещё в буфере"], [0, "Письмо вышло"], [1, "Флажок вышел следом"], [2, "Всё честно | С atomic иначе"]],
  "pool-lab": [[0, "Кружек для P0 нигде нет. New сделал ☕️1"], [0, "New сделал ☕️2"], [1, "вернул ☕️1 на своё место"], [1, "вернул ☕️2 на общую часть"], [2, "На полке P1 пусто. Гость взял ☕️2 с чужой"], [0, "Гость на P0 взял ☕️1 со своей полки"], [1, "вернул ☕️1"],
    [4, "Уборщик переставил в коробку ☕️1"], [0, "в коробке нашлась ☕️1"], [1, "вернул ☕️1"], [4, "переставил в коробку ☕️1"], [4, "Уборщик выбросил ☕️1"]],
  "ctx-lab": [[0, "все сроки ещё впереди"], [0, "У db вышло время. Вместе с ним отменён query"], ["↺", "Нажми на db"], ["#mail", "У mail нет своей отмены"], ["#db", "Отменили db. Вместе с ним остановился query"], ["#query", "query уже отменён"], ["#request", "Отменили request. Вместе с ним остановился cache"]]
};
const plain = s => s.replace(/`([^`]+)`/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1");

// Runs in the page: what is wrong with the step that is drawn now.
function drawn({ id, v, k }) {
  const bad = [], flow = FLOWS[id], root = document.querySelector(`#flow-${id} .flow`), { lanes, steps } = flow.variants[v], step = steps[k], of = flow.variants[v].box || flow.box;
  const clean = s => s.replace(/`([^`]+)`/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1");
  const need = (c, what) => { if (!c) bad.push(`${id}/${v} step ${k + 1}: ${what}`); };
  const cap = root.querySelector(".flow-cap"), texts = (el, q) => [...el.querySelectorAll(q)].map(n => n.textContent);
  need(cap.textContent === `Шаг ${k + 1} из ${steps.length}${clean(step.cap)}${step.deep ? `🔬 ${clean(step.deep)}` : ""}`, `caption «${cap.textContent}»`);
  need(cap.classList.contains("is-ask") === (step.ask === true), "ask frame");
  const [first, box, second] = root.querySelector(".flow-stage").children;
  [first, second].forEach((lane, i) => {
    const want = step.lanes[i];
    need(lane.querySelector(".flow-tag").textContent === want.tag, `lane ${i}: tag`);
    need(lane.classList.contains("is-on") === (want.state === "run") && ["wait", "ready", "done", "away", "fail"].every(s => lane.classList.contains(`is-${s}`) === (want.state === s)), `lane ${i}: state`);
    need([...lane.querySelectorAll(".flow-line.is-hot")].map(n => n.dataset.line).sort().join() === [...want.hot].sort().join(), `lane ${i}: hot lines`);
    need(texts(lane, ".flow-line").map(s => s.trim()).join("\n") === lanes[i].lines.map(l => l[1].trim()).join("\n"), `lane ${i}: code`);
    if (lanes[i].cell) need(texts(lane, ".flow-stack .flow-chip").join() === (want.value[0] || ""), `lane ${i}: value`);
    if (lanes[i].list) need(texts(lane, ".flow-out .flow-chip").join() === want.items.map(x => x[0]).join(), `lane ${i}: list`);
  });
  need(box.querySelector(".flow-tag").textContent === step.tag, "box: tag");
  need([...box.querySelectorAll(".flow-cell")].map(n => n.textContent).join("|") === step.cells.join("|"), "box: cells");
  need(texts(box, ".flow-shelf small").join("|") === (of.cells > 1 || of.labels ? step.marks.join("|") : ""), "box: marks");
  need(texts(box, ".flow-queues b").join("|") === step.queues.map(q => q || "—").join("|"), "box: queues");
  need([...root.querySelectorAll(".flow-move")].map(n => n.textContent).join() === (step.fly ? step.fly[2] : ""), "flying value");
  for (const line of root.querySelectorAll(".flow-line")) if (line.scrollWidth > line.clientWidth + 1) need(false, `cut «${line.textContent}»`);
  for (const chip of root.querySelectorAll(".flow-box .flow-chip")) if (chip.getBoundingClientRect().right > box.getBoundingClientRect().right + 1) need(false, `chip «${chip.textContent}» sticks out`);
  need(document.documentElement.scrollWidth <= innerWidth, "page overflow");
  return bad;
}

(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${c ? "" : x}`);
  const errors = [];
  const open = async (w, h, options = {}) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, ...options })).newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });
    await p.goto(`${base}#/practice/primitives`); await p.waitForSelector(".flow-block .flow-cap");
    return p;
  };
  const unfold = async (p, id) => { const f = p.locator(`#flow-${id}`); if (!(await f.evaluate(n => n.open))) await f.locator("> summary").click(); await f.locator(".flow-cap").waitFor(); return f; };

  for (const [w, h] of [[1280, 900], [768, 1000], [390, 844], [320, 700]]) {
    const p = await open(w, h);
    const blocks = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll(".practice-guide-section")].map(s => [s.id.split("-").pop(), [...s.querySelectorAll(".flow-block")].map(f => [f.id.slice(5), f.open])]).filter(([, f]) => f.length)));
    ok(`${w}: 36 diagrams, each in its section, only the first of a section is open`, JSON.stringify(blocks) === JSON.stringify(Object.fromEntries(Object.entries(SECTIONS).map(([s, ids]) => [s, ids.map((id, i) => [id, i === 0])]))), JSON.stringify(blocks));

    for (const id of Object.values(SECTIONS).flat().filter(x => !LABS[x])) {
      const f = await unfold(p, id), bad = [], out = [], next = f.locator(".flow-next");
      const { tabs, hook } = await p.evaluate(i => ({ tabs: FLOWS[i].variants.map(v => v.tab), hook: FLOWS[i].hook }), id);
      for (const [v, tab] of tabs.entries()) {
        if (tab) await f.getByRole("button", { name: tab, exact: true }).click();
        await f.locator(".flow-panel").evaluate(n => window.scrollTo(0, scrollY + n.getBoundingClientRect().top - (innerWidth <= 640 ? 0 : 420)));
        const seen = new Set();
        for (let k = 0; ; k++) {
          bad.push(...await p.evaluate(drawn, { id, v, k }));
          const d = await f.evaluate(n => {
            const top = x => Math.round(x.getBoundingClientRect().top), dock = n.querySelector(".flow-dock").getBoundingClientRect(), nav = document.querySelector(".bottom-nav").getBoundingClientRect();
            return {
              still: [top(n.querySelector(".flow-next")), ...[...n.querySelectorAll(".flow-stage .flow-line, .flow-stage .flow-lane")].map(top)].join(),
              low: [...n.querySelectorAll(".btn")].filter(x => x.offsetParent && x.offsetHeight < 44).length, under: Math.round(dock.bottom - (nav.height ? nav.top : innerHeight)),
              hidden: Math.round(n.querySelector(".flow-panel").getBoundingClientRect().bottom - dock.top)
            };
          });
          seen.add(d.still);
          if (d.low || (w <= 640 && d.under > 1) || (w === 390 && d.hidden > 0)) out.push(`${v}/${k + 1} ${JSON.stringify({ ...d, still: undefined })}`);
          if (await next.isDisabled() || k > 40) break;
          await next.click();
        }
        if (seen.size !== 1) out.push(`${tab || id}: ${seen.size} positions`);
      }
      if (!(await f.locator(".flow-hook").textContent()).includes(plain(hook))) bad.push(`${id}: «Запомнить»`);
      ok(`${w}: ${id} — every step is drawn as in the data, no cut code, no overflow`, bad.length === 0, bad.slice(0, 4).join(" | "));
      ok(`${w}: ${id} — code and buttons stay in place${w <= 640 ? ", the buttons are above the bottom navigation" : ""}${w === 390 ? ", the diagram fits above them" : ""}`, out.length === 0, out.slice(0, 3).join(" | "));
    }

    for (const [id, presses] of Object.entries(LABS)) {
      const f = await unfold(p, id), bad = [];
      for (const [what, want] of presses) {
        const button = what === "↺" ? f.getByRole("button", { name: "Сначала" }) : String(what).startsWith("#") ? f.locator(`[data-node="${what.slice(1)}"]`) : f.locator(".flow-ops button").nth(what);
        if (await button.isDisabled()) { bad.push(`${what}: disabled before «${want}»`); break; }
        await button.click();
        const said = await f.locator(".flow-cap").textContent(), wrong = want.split(" | ").filter(part => !said.includes(part));
        if (wrong.length) bad.push(`${what}: «${said}» without «${wrong.join("», «")}»`);
        const page = await f.evaluate(n => ({ over: document.documentElement.scrollWidth > innerWidth, cut: [...n.querySelectorAll(".btn, .flow-chip, .flow-node")].filter(x => x.offsetParent && x.scrollWidth > x.clientWidth + 1).map(x => x.textContent), low: [...n.querySelectorAll(".btn, .flow-node")].filter(x => x.offsetParent && x.offsetHeight < 44).length }));
        if (page.over || page.cut.length || page.low) bad.push(`${what}: ${JSON.stringify(page)}`);
      }
      const goals = await f.locator(".flow-goals li").evaluateAll(list => list.map(n => n.className));
      ok(`${w}: ${id} — answers of the model, buttons not cut, all ${goals.length} goals reached`, bad.length === 0 && goals.every(c => c === "is-done"), `${bad.slice(0, 3).join(" | ")} ${goals.join()}`);
    }

    // The other two modes: every step in English, and «Расскажу сам» — the caption is hidden until asked for.
    if (w === 1280 || w === 390) for (const id of Object.values(SECTIONS).flat().filter(x => !LABS[x])) {
      const f = await unfold(p, id), bad = [], next = f.locator(".flow-next"), third = f.locator(".flow-play"), cap = f.locator(".flow-cap");
      const flow = await p.evaluate(i => ({ hookEn: FLOWS[i].hookEn, talk: FLOWS[i].talk, variants: FLOWS[i].variants.map(v => ({ tab: v.tab, steps: v.steps.map(({ en, enDeep, ask }) => ({ en, enDeep, ask })) })) }), id);
      for (const { tab, steps } of flow.variants) {
        if (tab) await f.getByRole("button", { name: tab, exact: true }).click(); else while (await f.locator(".flow-prev").isEnabled()) await f.locator(".flow-prev").click();
        for (const [k, s] of steps.entries()) {
          const text = plain(s.en) + (s.enDeep ? `🔬 ${plain(s.enDeep)}` : ""), head = `Step ${k + 1} of ${steps.length}`;
          await f.locator('[data-mode="en"]').click();
          if (await cap.textContent() !== head + text) bad.push(`${tab || ""} ${k + 1}: EN «${await cap.textContent()}»`);
          await f.locator('[data-mode="self"]').click();
          const hidden = await cap.textContent(), can = await third.isEnabled();
          if (s.ask ? hidden !== head + text || can : hidden.includes(plain(s.en)) || !/Расскажи|расскажи/.test(hidden) || !can) bad.push(`${tab || ""} ${k + 1}: self «${hidden}»`);
          if (!s.ask) { await third.click(); if (await cap.textContent() !== head + text || await third.textContent() !== "Скрыть") bad.push(`${tab || ""} ${k + 1}: shown «${await cap.textContent()}»`); }
          if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) bad.push(`${k + 1}: overflow`);
          if (await next.isEnabled()) await next.click();
        }
      }
      if (!(await f.locator(".flow-hook").textContent()).includes(plain(flow.hookEn))) bad.push("hook");
      const talk = f.locator(".flow-talk"), [keys, answer] = [talk.locator("details").nth(0), talk.locator("details").nth(1)];
      if (!(await talk.locator("> p").textContent()).includes(flow.talk.q) || await answer.locator("p").isVisible()) bad.push("the question is not shown or the answer is not hidden");
      await keys.locator("summary").click(); await answer.locator("summary").click();
      if ((await keys.locator("li").allTextContents()).join("|") !== flow.talk.keys.join("|") || await answer.locator("p").textContent() !== flow.talk.en || !(await answer.locator(".tts-play").isVisible())) bad.push("keys, answer or 🔊");
      await f.locator('[data-mode="ru"]').click();
      if (!/^Шаг/.test(await cap.textContent()) || !/Сам$/.test(await third.textContent())) bad.push("back to RU");
      ok(`${w}: ${id} — every step in English, «Расскажу сам» hides it until asked, the interview answer has keys and 🔊`, bad.length === 0, bad.slice(0, 3).join(" | "));
    }

    // The size of the buffer changes the box; after a crash only «Сначала» works.
    const lab = p.locator("#flow-chan-lab"), dead = await lab.locator(".flow-ops button").evaluateAll(l => l.map(x => x.disabled).join());
    ok(`${w}: chan-lab — after a panic only «Сначала» works`, dead === "true,true,true,false", dead);
    const boxes = [];
    for (const n of ["0", "1", "2", "3"]) { await lab.getByRole("button", { name: n, exact: true }).click(); boxes.push(await lab.locator(".flow-cell").count()); }
    ok(`${w}: chan-lab — the buffer has as many cells as chosen`, boxes.join() === "0,1,2,3", boxes.join());

    for (const [card, section, label, title] of CARDS) {
      await p.goto(`${base}#/cards/${card}`); await p.reload(); await p.waitForSelector("#view-cards");
      const link = p.locator(`a[href="#/practice/primitives${section}"]`).filter({ hasText: label });
      await link.first().waitFor({ state: "attached", timeout: 5000 }).catch(() => {});
      if (!(await link.count())) { ok(`${w}: ${card} — button «${label}»`, false, "no button"); continue; }
      if (!(await link.first().isVisible())) await p.keyboard.press("Space"); // the answer is hidden until asked for
      await link.first().click(); await p.waitForSelector(".flow-block .flow-cap"); await p.waitForTimeout(200);
      const at = await p.evaluate(() => ({ focus: document.activeElement.textContent, top: Math.round(document.activeElement.getBoundingClientRect().top) }));
      ok(`${w}: ${card} — button «${label}» opens the page, focus on the title`, title.test(at.focus) && at.top >= 0 && at.top < h, JSON.stringify(at));
    }
    await p.context().close();
  }

  // Autoplay stops on the question; another tab of the code starts the diagram over and stops it too.
  {
    const p = await open(1280, 900); await p.clock.install({ time: new Date("2027-01-04T10:00:00+01:00") }); await p.reload(); await p.waitForSelector(".flow-block .flow-cap");
    const f = await unfold(p, "mutex-forgot"), step = async () => +(await f.locator(".flow-cap small").textContent()).match(/\d+/)[0], play = f.locator(".flow-play");
    await play.click(); await p.clock.runFor(3400 * 10);
    ok("autoplay: stops on «Угадай» and waits", await step() === 3 && /Сам/.test(await play.textContent()), `${await step()}`);
    await f.locator(".flow-prev").click(); await f.locator(".flow-prev").click(); await play.click();
    await f.getByRole("button", { name: "С defer" }).click(); await p.clock.runFor(3400 * 5);
    const code = await f.locator(".flow-stage .flow-lane").first().textContent();
    ok("another tab: its own code, the first step, autoplay off", await step() === 1 && /defer mu\.Unlock/.test(code) && /Сам/.test(await play.textContent()), `${await step()}`);
    await p.context().close();
  }

  // The mode is one for all diagrams and survives a reload; «Расскажу сам» stops autoplay; closing the answer stops the voice.
  {
    const p = await open(1280, 900);
    await p.addInitScript(() => { window.Audio = class extends EventTarget { constructor(src) { super(); this.paused = true; window.lastAudio = this; this.src = src; } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } }; });
    await p.reload(); await p.waitForSelector(".flow-block .flow-cap");
    const a = await unfold(p, "mutex-lock"), c = await unfold(p, "cond-wait");
    await a.locator(".flow-play").click(); await a.locator('[data-mode="self"]').click();
    const quiet = await a.locator(".flow-play").textContent();
    ok("mode: one switch changes every open diagram and stops autoplay", quiet === "Показать" && /расскажи этот шаг/.test(await c.locator(".flow-cap").textContent()), quiet);
    await p.reload(); await p.waitForSelector(".flow-block .flow-cap");
    ok("mode: survives a reload", /расскажи этот шаг/.test(await p.locator("#flow-chan-hand .flow-cap").textContent()) && (await p.locator('#flow-chan-hand [data-mode="self"]').getAttribute("aria-pressed")) === "true");
    const f = p.locator("#flow-chan-hand"), answer = f.locator(".flow-talk details").nth(1);
    await answer.locator("summary").click(); await answer.locator(".tts-play").click();
    const on = await p.evaluate(() => [!window.lastAudio.paused, /flow-chan-hand/.test(window.lastAudio.src)].join());
    await answer.locator("summary").click(); await p.waitForTimeout(50);
    ok("the interview answer: its own recording, folding it stops the voice", on === "true,true" && await p.evaluate(() => window.lastAudio.paused), on);
    await p.context().close();
  }

  // Reduced motion: values are in place at once, in the labs too.
  for (const [motion, moving] of [["reduce", false], ["no-preference", true]]) {
    const p = await open(1280, 900, { reducedMotion: motion }), f = await unfold(p, "chan-lab");
    await f.locator(".flow-ops button").first().click();
    const n = await f.evaluate(n => [n.querySelectorAll(".flow-move").length, n.querySelector(".flow-move").getAnimations().length]);
    ok(`prefers-reduced-motion: ${motion} — the value ${moving ? "flies" : "does not fly"}`, n[0] === 1 && (n[1] > 0) === moving, n.join());
    await p.context().close();
  }

  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
