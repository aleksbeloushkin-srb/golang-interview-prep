// D1 (дизайн, экран плана): восемь состояний карточки дня и главное действие в каждом; переход к задачам дня
// одним нажатием с фокусом на заголовке дня; последняя задача дня меняет формулировку, фокус галочки остаётся;
// лента недель без дробей — все номера на компьютере, прокрутка с видимым выбранным на телефоне, подсказка
// и доступное имя; описание недели (цель текущей видна, критерии свёрнуты, раскрытие помнится); правый блок
// только на широком экране; кнопка «Пауза»; без переполнения на пяти ширинах и при шрифте 200%.
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const KEY = "go_prep_plan_v1";
const ATT = "go_prep_attempts_v1";
const WED = "2026-12-09T10:00:00+01:00";
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  // done: список ID, "week1" — все обязательные недели 1, "all" — все обязательные; attempts — карточки недели 1 уже отвечены сегодня.
  const open = async (w, time, { done = [], pauses = [], attempts = false, route = "#/plan", height = 900 } = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height } });
    const p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });
    await p.clock.setFixedTime(new Date(time));
    await p.goto(base + "#/plan"); await p.waitForSelector("#plan-week-title");
    await p.evaluate(([KEY, ATT, done, pauses, attempts, day]) => {
      const ids = [];
      if (done === "all") PLAN.weeks.forEach(wk => wk.days.forEach(d => d.tasks.forEach(t => { if (!t.optional) ids.push(t.id); })));
      else if (done === "week1") PLAN.weeks[0].days.forEach(d => d.tasks.forEach(t => { if (!t.optional) ids.push(t.id); }));
      else ids.push(...done);
      const map = {}; ids.forEach(id => { map[id] = true; });
      localStorage.setItem(KEY, JSON.stringify({ schema: 1, start: "2026-12-07", done: map, pauses }));
      if (attempts) {
        const a = {};
        PLAN.weeks[0].days.forEach(d => d.tasks.forEach(t => (t.links || []).forEach(id => { if (/^c\d+$/.test(id)) a[id] = [{ d: day, r: "self" }]; })));
        localStorage.setItem(ATT, JSON.stringify(a));
      }
    }, [KEY, ATT, done, pauses, attempts, time.slice(0, 10)]);
    await p.goto(base + route); await p.reload(); await p.waitForSelector("#plan-week-title"); await p.waitForTimeout(120);
    return { ctx, p };
  };
  const card = p => p.evaluate(() => {
    const c = document.getElementById("plan-today-card");
    const ctxBox = c.querySelector(".plan-today-context");
    return {
      title: document.getElementById("plan-today-title").textContent,
      meta: document.getElementById("plan-today").textContent,
      done: c.classList.contains("is-done"), pause: c.classList.contains("is-pause"),
      // Перед «→» стоит неразрывный пробел (стрелка не отрывается от слова) — в сравнении он обычный.
      actions: [...c.querySelectorAll(".plan-today-actions > a, .plan-today-actions > button")].map(el => ({ text: el.textContent.replace(/\u00a0/g, " "), href: el.getAttribute("href"), primary: el.classList.contains("btn-primary"), cards: el.hasAttribute("data-review-start"), h: el.getBoundingClientRect().height })),
      empty: (c.querySelector(".plan-today-empty") || {}).textContent || "",
      context: ctxBox && getComputedStyle(ctxBox).display !== "none" ? ctxBox.innerText.replace(/\s+/g, " ").trim() : "",
      overflow: document.documentElement.scrollWidth - innerWidth
    };
  });
  const texts = c => c.actions.map(a => a.text).join("|");
  const primaries = c => c.actions.filter(a => a.primary).map(a => a.text);

  // 1. Восемь состояний карточки дня (и две паузы) на телефоне и компьютере.
  const states = [
    ["before the start", "2026-12-02T10:00:00+01:00", {}, c => c.title === "До старта · 5 дн." && c.meta === "Неделя 1 начнётся 07.12.2026" && primaries(c).join() === "Открыть неделю 1 →" && c.actions.some(a => a.cards)],
    ["ordinary day", WED, {}, c => c.title === "Сегодня · неделя 1 · ср 09.12" && c.meta === "90 мин · осталось 2 из 2 обязательных" && primaries(c).join() === "К задачам дня →" && !c.done],
    ["day done, cards to review", WED, { done: ["w1-wed-1", "w1-wed-2"] }, c => c.meta === "Обязательные задачи дня выполнены" && c.done && c.actions.filter(a => a.primary).length === 1 && c.actions.find(a => a.primary).cards && c.actions.some(a => a.text === "Задачи дня →" && !a.primary && a.href === "#/plan/w1/wed") && !c.empty],
    ["day done, nothing to review", WED, { done: ["w1-wed-1", "w1-wed-2"], attempts: true }, c => c.meta === "Обязательные задачи дня выполнены" && c.empty === "На сегодня карточек нет" && !c.actions.some(a => a.primary || a.cards) && c.actions.some(a => a.text === "Все карточки" && a.href === "#/cards")],
    ["reserve day, tasks left", "2026-12-11T10:00:00+01:00", {}, c => c.title === "Сегодня · неделя 1 · пт 11.12" && c.meta === "Резервный день · осталось 18 обязательных задач недели" && primaries(c).join() === "Открыть неделю →"],
    ["reserve day, week done", "2026-12-11T10:00:00+01:00", { done: "week1" }, c => c.meta === "Обязательные задачи недели выполнены" && c.done && !c.actions.some(a => /\/w2/.test(a.href || ""))],
    ["pause", WED, { pauses: ["2026-12-07"] }, c => c.pause && c.title === "⏸ Пауза · 07.12–13.12" && c.meta === "Неделя 1 начнётся 14.12.2026" && primaries(c).length === 0 && texts(c).replace(/\d+/g, "N") === "Открыть неделю N →|▶ Карточки · N|Закончить паузу"],
    ["two pauses", WED, { pauses: ["2026-12-07", "2026-12-14"] }, c => c.pause && /Закончить паузу этой недели/.test(texts(c))],
    ["calendar over, tasks left", "2027-04-10T10:00:00+02:00", {}, c => c.title === "Период программы завершён" && c.meta === "Осталось 251 обязательная задача" && primaries(c).join() === "Открыть неделю 1 →" && c.actions.find(a => a.primary).href === "#/plan/w1"],
    ["calendar over, all done", "2027-04-10T10:00:00+02:00", { done: "all" }, c => c.title === "Период программы завершён" && c.meta === "Обязательные задачи программы выполнены" && !c.actions.some(a => /#\/plan\/w/.test(a.href || ""))]
  ];
  for (const w of [390, 1440]) {
    for (const [name, time, opts, check] of states) {
      const { ctx, p } = await open(w, time, opts);
      const c = await card(p);
      ok(`${w}: ${name}`, check(c), JSON.stringify([c.title, c.meta, c.empty, c.actions.map(a => [a.text, a.primary, a.href])]));
      ok(`${w}: ${name} — actions at least 44 px, no overflow`, c.actions.filter(a => a.text !== "Все карточки").every(a => a.h >= 44) && c.overflow <= 0, JSON.stringify([c.actions.map(a => Math.round(a.h)), c.overflow]));
      if (w === 1440 && name === "ordinary day") ok("1440: right block — week, count, next study day", c.context === "Неделя 1 · обязательные задачи 0 / 18 выполнено Следующий день · чт 10.12 · 90 мин", c.context);
      if (w === 1440 && name === "pause") ok("1440: right block on a pause — next week and when it resumes", /^Неделя 1 · обязательные задачи 0 \/ 18 выполнено Продолжение · пн 14\.12 · 90 мин$/.test(c.context), c.context);
      if (w === 390) ok(`390: ${name} — no right block`, c.context === "", c.context);
      await ctx.close();
    }
  }

  // 2. «К задачам дня» — одно нажатие: день открыт, фокус на его заголовке.
  {
    const { ctx, p } = await open(390, WED);
    await p.click("#plan-today-card .plan-today-primary"); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ hash: location.hash, focus: document.activeElement.id, top: document.getElementById("plan-w1-wed").getBoundingClientRect().top }));
    ok("tasks of the day: one click opens the day with focus on its heading", r.hash === "#/plan/w1/wed" && r.focus === "plan-w1-wed-title" && r.top < 200, JSON.stringify(r));
    await ctx.close();
  }

  // 3. Последняя задача дня с клавиатуры: формулировка и главное действие меняются, фокус остаётся на галочке; снятие — обратно.
  for (const w of [390, 1440]) {
    const { ctx, p } = await open(w, WED, { done: ["w1-wed-1"], route: "#/plan/w1/wed" });
    await p.focus("#plan-task-w1-wed-2"); await p.keyboard.press("Space"); await p.waitForTimeout(150);
    let c = await card(p);
    let focus = await p.evaluate(() => document.activeElement.id);
    ok(`${w}: last task of the day — card says done, cards become the main action, focus stays on the checkbox`, c.meta === "Обязательные задачи дня выполнены" && c.done && c.actions.find(a => a.primary)?.cards && focus === "plan-task-w1-wed-2", JSON.stringify([c.meta, focus, primaries(c)]));
    if (w === 1440) ok("1440: right block counts the tick", /^Неделя 1 · обязательные задачи 2 \/ 18 выполнено/.test(c.context), c.context);
    await p.keyboard.press("Space"); await p.waitForTimeout(150);
    c = await card(p);
    focus = await p.evaluate(() => document.activeElement.id);
    ok(`${w}: unticking brings the ordinary day back, focus stays`, c.meta === "90 мин · осталось 1 из 2 обязательных" && !c.done && primaries(c).join() === "К задачам дня →" && focus === "plan-task-w1-wed-2", JSON.stringify([c.meta, focus, primaries(c)]));
    await ctx.close();
  }

  // 4. Вводная часть недели 1 на 390: до первого дня не больше 320 px; цель видна, критерии свёрнуты.
  {
    const { ctx, p } = await open(390, WED);
    const r = await p.evaluate(() => {
      const art = document.querySelector(".plan-week"), day = art.querySelector(".plan-day"), more = art.querySelector(".plan-week-more");
      const goal = art.querySelector(".plan-week-goal");
      return { intro: day.getBoundingClientRect().top - art.getBoundingClientRect().top, goal: goal && goal.getBoundingClientRect().height > 0 ? goal.textContent : "", summary: more.querySelector("summary").textContent, open: more.open };
    });
    ok("390: week 1 intro up to the first day is at most 320 px", r.intro <= 320, Math.round(r.intro));
    ok("current week: goal shown, «Критерии и пояснения» folded", /^Цель: Писать простой Go/.test(r.goal) && r.summary === "Критерии и пояснения" && !r.open, JSON.stringify(r));
    // Раскрытие не сбрасывается ни отметкой, ни уходом на другую неделю и возвратом.
    await p.click(".plan-week-more > summary");
    await p.check("#plan-task-w1-mon-1"); await p.waitForTimeout(100);
    let open1 = await p.evaluate(() => document.querySelector(".plan-week-more").open);
    await p.goto(base + "#/plan/w2"); await p.waitForTimeout(150);
    const other = await p.evaluate(() => { const m = document.querySelector(".plan-week-more"); return { summary: m.querySelector("summary").textContent, open: m.open, goalOutside: Boolean(document.querySelector(".plan-week > .plan-week-goal")) }; });
    await p.goto(base + "#/plan/w1"); await p.waitForTimeout(150);
    const open2 = await p.evaluate(() => document.querySelector(".plan-week-more").open);
    ok("opened description stays open after a tick and after coming back to the week", open1 && open2, JSON.stringify([open1, open2]));
    ok("other week: goal and criteria folded together", other.summary === "Цель и критерии недели" && !other.open && !other.goalOutside, JSON.stringify(other));
    await ctx.close();
  }

  // 5. Будущая неделя выбрана — шапка «Сегодня» про сегодня; строка над лентой говорит, какая выбрана и какая текущая.
  {
    const { ctx, p } = await open(1440, WED, { route: "#/plan/w5" });
    const r = await p.evaluate(() => ({ title: document.getElementById("plan-today-title").textContent, head: document.querySelector(".plan-weeks-head").innerText.replace(/\s+/g, " "), week: document.getElementById("plan-week-title").textContent }));
    ok("future week selected: «Сегодня» stays about today", r.title === "Сегодня · неделя 1 · ср 09.12" && r.week.startsWith("Неделя 5."), JSON.stringify(r));
    ok("ribbon head names the selected and the current week in words", r.head === "Недели · выбрана 5 из 17 Текущая — 1", r.head);
    await ctx.close();
  }

  // 6. Лента недель: на компьютере все номера в одну строку, без дробей, 44×44; подсказка мышью и с клавиатуры.
  {
    const { ctx, p } = await open(1440, WED, { done: ["w1-mon-1"] });
    const r = await p.evaluate(() => {
      const chips = [...document.querySelectorAll(".plan-chip")];
      return { n: chips.length, rows: new Set(chips.map(a => Math.round(a.getBoundingClientRect().top))).size, texts: chips.map(a => a.textContent).join(","), sizes: chips.every(a => a.getBoundingClientRect().width >= 44 && a.getBoundingClientRect().height >= 44),
        label1: chips[0].getAttribute("aria-label"), label17: chips[16].getAttribute("aria-label"), current: chips[0].classList.contains("is-current") && chips[0].getAttribute("aria-current") };
    });
    ok("1440: 17 week numbers in one row, numbers only, 44×44", r.n === 17 && r.rows === 1 && r.texts === Array.from({ length: 17 }, (_, i) => i + 1).join(",") && r.sizes, JSON.stringify([r.n, r.rows, r.texts]));
    ok("accessible name: title, dates, done of required; the current week says so", r.label1 === "Неделя 1. Идиомы Go I: типы, методы, интерфейсы. 07.12–13.12. Выполнено 1 из 18 обязательных задач. Текущая неделя." && /^Неделя 17\. Моки и пик откликов\. 29\.03–04\.04\. Выполнено 0 из 9 обязательных задач\.$/.test(r.label17), JSON.stringify([r.label1, r.label17]));
    await p.hover('[data-plan-week="w17"]'); await p.waitForTimeout(150);
    let tip = await p.evaluate(() => { const t = document.querySelector(".plan-week-tip"); const r = t.getBoundingClientRect(); const nav = document.querySelector(".plan-weeks").getBoundingClientRect(); return { hidden: t.hidden, text: t.textContent, inside: r.left >= nav.left - 1 && r.right <= nav.right + 1, overflow: document.documentElement.scrollWidth - innerWidth, above: r.bottom <= document.querySelector('[data-plan-week="w17"]').getBoundingClientRect().top }; });
    ok("1440: hover shows the week's tooltip above the number, inside the ribbon", !tip.hidden && /^Неделя 17\. Моки и пик откликов\./.test(tip.text) && tip.inside && tip.above && tip.overflow <= 0, JSON.stringify(tip));
    await p.mouse.move(5, 5); await p.waitForTimeout(100);
    ok("1440: tooltip hides when the pointer leaves", await p.evaluate(() => document.querySelector(".plan-week-tip").hidden));
    await p.focus('[data-plan-week="w2"]'); await p.keyboard.press("Tab"); await p.waitForTimeout(100); // клавиатурный фокус — :focus-visible
    tip = await p.evaluate(() => ({ hidden: document.querySelector(".plan-week-tip").hidden, text: document.querySelector(".plan-week-tip").textContent, focus: document.activeElement.dataset.planWeek }));
    ok("keyboard focus shows the tooltip of the focused week", !tip.hidden && tip.focus === "w3" && tip.text.startsWith("Неделя 3."), JSON.stringify(tip));
    await p.keyboard.press("Escape"); await p.waitForTimeout(50);
    ok("Escape hides the tooltip", await p.evaluate(() => document.querySelector(".plan-week-tip").hidden));
    // Галочка меняет число в имени недели — без дроби на номере.
    await p.check("#plan-task-w1-tue-1"); await p.waitForTimeout(100);
    ok("a tick updates the week's accessible name", /Выполнено 2 из 18/.test(await p.getAttribute('[data-plan-week="w1"]', "aria-label")));
    await ctx.close();
  }
  {
    const { ctx, p } = await open(390, WED, { route: "#/plan/w12" });
    const r = await p.evaluate(() => {
      const list = document.querySelector(".plan-weeks-list"), chip = document.querySelector(".plan-chip.active"), lr = list.getBoundingClientRect(), cr = chip.getBoundingClientRect();
      return { scrolls: list.scrollWidth > list.clientWidth, visible: cr.left >= lr.left - 1 && cr.right <= lr.right + 1, chip: chip.textContent, overflow: document.documentElement.scrollWidth - innerWidth };
    });
    ok("390: the ribbon scrolls and the selected week is visible", r.scrolls && r.visible && r.chip === "12" && r.overflow <= 0, JSON.stringify(r));
    await ctx.close();
  }

  // 7. Кнопка «Пауза»: имя «Пауза»; значок и стрелка — отдельные элементы, скрыты от читалки, с интервалом.
  {
    const { ctx, p } = await open(1440, WED);
    const r = await p.evaluate(() => {
      const t = document.querySelector(".plan-pause-toggle"), kids = [...t.children];
      return { name: t.getAttribute("aria-label"), kids: kids.map(k => [k.className, k.getAttribute("aria-hidden"), k.textContent]), gap: parseFloat(getComputedStyle(t).columnGap) };
    });
    ok("pause button: icon, word and arrow apart, icon and arrow hidden from screen readers", r.name === "Пауза" && r.kids.length === 3 && r.kids[0][1] === "true" && r.kids[1][2] === "Пауза" && r.kids[2][1] === "true" && r.gap >= 6, JSON.stringify(r));
    await ctx.close();
  }

  // 8. Без переполнения на пяти ширинах (обычный день, день без карточек, пауза) и при шрифте 200% на 390.
  for (const w of [320, 390, 430, 768, 1440]) {
    for (const [name, opts] of [["ordinary", {}], ["done, nothing to review", { done: ["w1-wed-1", "w1-wed-2"], attempts: true }], ["pause", { pauses: ["2026-12-07"] }]]) {
      const { ctx, p } = await open(w, WED, opts);
      const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(`${w}: ${name} — no horizontal overflow`, o <= 0, o);
      if (w === 390) {
        await p.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
        await p.waitForTimeout(100);
        const big = await p.evaluate(() => ({ o: document.documentElement.scrollWidth - innerWidth, clipped: [...document.querySelectorAll("#plan-today-card .btn, .plan-chip")].filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent) }));
        ok(`390 at 200%: ${name} — no overflow, buttons not clipped`, big.o <= 0 && !big.clipped.length, JSON.stringify(big));
      }
      await ctx.close();
    }
  }

  ok("no JS errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await b.close();
  console.log(res.join("\n"));
  console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
})();
