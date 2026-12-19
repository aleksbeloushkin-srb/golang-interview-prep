// v101: шапка плана — 4 блока вместо 8. Прогресс с role=progressbar; карточка дня (заголовок, мета, главное
// действие, «▶ Карточки · N», меню «⏸ Пауза ▾»); лента недель; один блок «⚙ План» с секциями и своим выбором недели
// вместо системного <select>. На телефоне кнопки — ровной сеткой, области касания не меньше 44 px.
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const KEY = "go_prep_plan_v1";
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  const open = async (w, time, value) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });
    await p.clock.setFixedTime(new Date(time));
    await p.goto(base + "#/plan"); await p.waitForSelector("#plan-week-title");
    await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, value]);
    await p.reload(); await p.waitForSelector("#plan-week-title");
    return { ctx, p };
  };
  const card = p => p.evaluate(() => {
    const c = document.getElementById("plan-today-card");
    const r = el => el ? el.getBoundingClientRect() : null;
    const actions = [...c.querySelectorAll(".plan-today-actions > .btn")].map(el => ({ text: el.textContent, ...JSON.parse(JSON.stringify(el.getBoundingClientRect())) }));
    return {
      title: document.getElementById("plan-today-title").textContent,
      meta: document.getElementById("plan-today").textContent,
      pause: c.classList.contains("is-pause"),
      actions,
      cardsLabel: (c.querySelector("[data-review-start]") || {}).getAttribute ? c.querySelector("[data-review-start]").getAttribute("aria-label") : "",
      blocks: [...document.querySelector(".plan-toolbar").children].map(el => el.className || el.tagName),
      overflow: document.documentElement.scrollWidth - innerWidth
    };
  });

  for (const w of [1280, 390, 320]) {
    const { ctx, p } = await open(w, "2026-12-30T10:00:00+01:00", { schema: 1, start: "2026-12-07", done: { "w4-wed-1": true } });
    let c = await card(p);
    ok(`${w}: toolbar has four blocks: progress, today card, weeks, «⚙ План»`, c.blocks.join("|") === "plan-progress|plan-today-card|plan-weeks|plan-calendar", c.blocks.join("|"));
    ok(`${w}: title «Сегодня · неделя 4 · ср 30.12», meta with minutes and what is left`, c.title === "Сегодня · неделя 4 · ср 30.12" && /^105 мин · осталось \d из \d обязательных$/.test(c.meta), JSON.stringify([c.title, c.meta]));
    ok(`${w}: actions — tasks of the day, cards, pause`, c.actions.map(a => a.text).join("|").replace(/\d+/g, "N") === "К задачам дня →|▶ Карточки · N|Пауза▾", c.actions.map(a => a.text).join("|")); // D1: значок паузы — рисунок CSS, слово и стрелка — отдельные элементы
    ok(`${w}: cards button is named by its visible text`, /^Карточки · \d+$/.test(c.cardsLabel), c.cardsLabel);
    ok(`${w}: touch targets at least 44 px`, c.actions.every(a => a.height >= 44), c.actions.map(a => Math.round(a.height)).join());
    ok(`${w}: no horizontal overflow`, c.overflow <= 0, c.overflow);
    if (w === 390) {
      const [primary, cards, pause] = c.actions;
      ok("390: main action full width, cards and pause side by side and equal", Math.abs(primary.width - (cards.width + pause.width + 8)) < 2 && Math.abs(cards.width - pause.width) < 1 && Math.abs(cards.top - pause.top) < 1 && Math.abs(cards.height - pause.height) < 1,
        JSON.stringify(c.actions.map(a => [Math.round(a.left), Math.round(a.top), Math.round(a.width), Math.round(a.height)])));
    }
    if (w === 320) ok("320: one button per row, equal widths", c.actions.every(a => Math.abs(a.width - c.actions[0].width) < 1) && c.actions[1].top > c.actions[0].top && c.actions[2].top > c.actions[1].top,
      JSON.stringify(c.actions.map(a => [Math.round(a.top), Math.round(a.width)])));
    if (w === 1280) {
      const rows = await p.evaluate(() => new Set([...document.querySelectorAll(".plan-chip")].map(a => Math.round(a.getBoundingClientRect().top))).size);
      ok("1280: all week chips in one row", rows === 1, rows);
    }
    const bar = await p.evaluate(() => { const b = document.getElementById("plan-overall-bar"); return [b.getAttribute("role"), b.getAttribute("aria-valuenow"), b.getAttribute("aria-valuemax"), b.getAttribute("aria-label")]; });
    ok(`${w}: progress bar is a progressbar with values`, bar[0] === "progressbar" && bar[1] === "1" && Number(bar[2]) > 200 && Boolean(bar[3]), JSON.stringify(bar));

    // Меню паузы: открыть — фокус на первый вариант; Escape — закрыть и вернуть фокус.
    await p.click(".plan-pause-toggle");
    let m = await p.evaluate(() => ({ expanded: document.querySelector(".plan-pause-toggle").getAttribute("aria-expanded"), hidden: document.getElementById("plan-pause-menu").hidden, focus: document.activeElement.textContent, options: [...document.querySelectorAll(".plan-pause-option")].map(o => o.textContent) }));
    ok(`${w}: menu opens with focus on «Эта неделя»`, m.expanded === "true" && !m.hidden && /^Эта неделя · 28\.12–03\.01неделя 4 начнётся заново 04\.01\.2027$/.test(m.focus) && /^Следующая · 04\.01–10\.01неделя 5 — на неделю позже$/.test(m.options[1]), JSON.stringify(m));
    await p.keyboard.press("Escape");
    m = await p.evaluate(() => ({ expanded: document.querySelector(".plan-pause-toggle").getAttribute("aria-expanded"), hidden: document.getElementById("plan-pause-menu").hidden, focus: document.activeElement.className }));
    ok(`${w}: Escape closes the menu and returns focus`, m.expanded === "false" && m.hidden && /plan-pause-toggle/.test(m.focus), JSON.stringify(m));
    if (w === 390) {
      await p.click(".plan-pause-toggle");
      const opts = await p.evaluate(() => [...document.querySelectorAll(".plan-pause-option")].map(o => JSON.parse(JSON.stringify(o.getBoundingClientRect()))));
      ok("390: menu options full width of the card, at least 44 px", opts.every(o => o.height >= 44) && Math.abs(opts[0].width - opts[1].width) < 1, JSON.stringify(opts.map(o => [Math.round(o.width), Math.round(o.height)])));
      await p.keyboard.press("Escape");
    }

    // Пауза — карточка жёлтая, «Закончить паузу»; сообщение — обычным текстом.
    await p.click(".plan-pause-toggle"); await p.click(".plan-pause-option >> nth=0"); await p.waitForTimeout(150);
    c = await card(p);
    const note = await p.evaluate(() => { const n = document.getElementById("plan-pause-note"); return n ? getComputedStyle(n).color : ""; });
    ok(`${w}: pause card — amber, title, meta, open week, cards, end pause`, c.pause && c.title === "⏸ Пауза · 28.12–03.01" && c.meta === "Неделя 4 начнётся 04.01.2027" && c.actions.map(a => a.text).join("|").replace(/\d+/g, "N") === "Открыть неделю N →|▶ Карточки · N|Закончить паузу", JSON.stringify([c.title, c.meta, c.actions.map(a => a.text)]));
    ok(`${w}: pause message uses the normal text colour`, note === "rgb(248, 250, 252)", note);
    await ctx.close();
  }

  // «⚙ План»: секции, выбор недели кнопками, a11y; до старта и после конца; резервный день.
  {
    const { ctx, p } = await open(390, "2026-12-30T10:00:00+01:00", { schema: 1, start: "2026-12-07", done: {}, pauses: ["2027-01-11"] });
    await p.click("#plan-dates > summary");
    const d = await p.evaluate(() => ({
      summary: document.querySelector("#plan-dates > summary").textContent,
      summaryHeight: document.querySelector("#plan-dates > summary").getBoundingClientRect().height,
      sections: [...document.querySelectorAll(".plan-settings-title")].map(h => h.textContent),
      picks: [...document.querySelectorAll(".plan-week-pick")].map(x => [x.textContent, x.getAttribute("aria-pressed"), Math.round(x.getBoundingClientRect().height)]),
      select: document.querySelectorAll("#plan-dates select").length,
      group: [document.getElementById("plan-current-week").getAttribute("role"), document.getElementById("plan-current-week").getAttribute("aria-label")],
      overflow: document.documentElement.scrollWidth - innerWidth
    }));
    ok("«⚙ План» summary: week 1 date and pause count; 44 px tall", d.summary === "⚙ План · неделя 1 с 07.12.2026 · пауз: 1" && d.summaryHeight >= 44, JSON.stringify([d.summary, d.summaryHeight]));
    ok("sections in order", d.sections.join("|") === "Сейчас я на неделе|Сдвинуть план|Дата старта|Недели паузы|Файл отметок", d.sections.join("|"));
    ok("no system <select>; 17 week buttons, week 4 pressed, 44 px", d.select === 0 && d.picks.length === 17 && d.picks[3][1] === "true" && d.picks.filter(x => x[1] === "true").length === 1 && d.picks.every(x => x[2] >= 44), JSON.stringify(d.picks.slice(0, 5)));
    ok("week picker is a labelled group", d.group[0] === "group" && d.group[1] === "Сейчас я на неделе", JSON.stringify(d.group));
    ok("«⚙ План» open: no horizontal overflow", d.overflow <= 0, d.overflow);
    await p.click('#plan-current-week [data-week="6"]'); await p.waitForTimeout(150);
    const after = await p.evaluate(() => [document.getElementById("plan-today-title").textContent, JSON.parse(localStorage.getItem("go_prep_plan_v1")).start, document.getElementById("plan-start-note").textContent]);
    ok("picking week 6 moves the start, the card follows, the note says so", after[0] === "Сегодня · неделя 6 · ср 30.12" && after[1] === "2026-11-23" && /Эта неделя — неделя 6/.test(after[2]), JSON.stringify(after));
    await ctx.close();
  }
  for (const [name, time, value, title, meta] of [
    ["before the start", "2026-12-03T10:00:00+01:00", { schema: 1, start: "2026-12-07", done: {} }, "До старта · 4 дн.", "Неделя 1 начнётся 07.12.2026"],
    // D1: после конца календаря — «Период программы завершён» и остаток, а не «пройдено».
    ["after the end", "2027-04-10T10:00:00+02:00", { schema: 1, start: "2026-12-07", done: {} }, "Период программы завершён", /^Осталось 251 обязательная задача$/],
    // D1: резервный день — «осталось N обязательных задач недели».
    ["reserve day (Sunday)", "2027-01-03T10:00:00+01:00", { schema: 1, start: "2026-12-07", done: {} }, "Сегодня · неделя 4 · вс 03.01", /^Резервный день · осталось \d+ обязательн\S+ задач\S* недели$/]
  ]) {
    const { ctx, p } = await open(390, time, value);
    const c = await card(p);
    const hasPause = await p.locator(".plan-pause-toggle").count();
    ok(`${name}: card`, c.title === title && (typeof meta === "string" ? c.meta === meta : meta.test(c.meta)), JSON.stringify([c.title, c.meta]));
    ok(`${name}: pause menu only inside the program`, name.startsWith("reserve") ? hasPause === 1 : hasPause === 0, hasPause);
    await ctx.close();
  }
  // Ревью v101: день сменился при открытой вкладке — галочка пересобирает карточку; Escape с кнопки; до старта
  // «Карточки» во всю ширину; парные кнопки «⚙ План» одной высоты; перерыв из двух недель; сообщения не спорят.
  {
    const { ctx, p } = await open(1280, "2026-12-30T23:58:00+01:00", { schema: 1, start: "2026-12-07", done: {} });
    await p.clock.setFixedTime(new Date("2026-12-31T00:05:00+01:00"));
    await p.check("#plan-task-w4-mon-1"); await p.waitForTimeout(150);
    const c = await card(p);
    const href = await p.getAttribute(".plan-today-primary", "href");
    ok("after midnight a tick rebuilds the card: Thursday title, link and meta", c.title === "Сегодня · неделя 4 · чт 31.12" && href === "#/plan/w4/thu" && /^\d+ мин · осталось/.test(c.meta), JSON.stringify([c.title, href, c.meta]));
    await p.click(".plan-pause-toggle"); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Escape");
    const m = await p.evaluate(() => [document.querySelector(".plan-pause-toggle").getAttribute("aria-expanded"), document.getElementById("plan-pause-menu").hidden, document.querySelector(".plan-pause-toggle").getAttribute("aria-label")]);
    ok("Escape on the toggle closes the menu; the toggle is named «Пауза»", m[0] === "false" && m[1] === true && m[2] === "Пауза", JSON.stringify(m));
    await ctx.close();
  }
  {
    const { ctx, p } = await open(390, "2026-12-03T10:00:00+01:00", { schema: 1, start: "2026-12-07", done: {} });
    const c = await card(p);
    ok("390 before the start: open week 1 and cards both full width", c.actions.length === 2 && Math.abs(c.actions[0].width - c.actions[1].width) < 1, JSON.stringify(c.actions.map(a => Math.round(a.width))));
    await ctx.close();
  }
  {
    const { ctx, p } = await open(390, "2026-12-29T10:00:00+01:00", { schema: 1, start: "2026-12-07", done: {}, pauses: ["2026-12-28", "2027-01-04"] });
    const c = await card(p);
    ok("a two-week break: «Закончить паузу этой недели»", c.actions.some(a => a.text === "Закончить паузу этой недели"), JSON.stringify(c.actions.map(a => a.text)));
    await p.click("#plan-dates > summary");
    // Кнопки на одной строке сетки (одинаковый top) — одной высоты.
    const lines = await p.evaluate(() => [...document.querySelectorAll(".plan-settings-section .plan-settings-row")].flatMap(r => {
      const by = {};
      [...r.children].filter(x => getComputedStyle(x).position !== "absolute").forEach(x => { const b = x.getBoundingClientRect(); (by[Math.round(b.top)] = by[Math.round(b.top)] || []).push(Math.round(b.height)); });
      return Object.values(by).filter(h => h.length > 1);
    }));
    ok("390: buttons side by side in «⚙ План» have one height", lines.length >= 2 && lines.every(h => new Set(h).size === 1), JSON.stringify(lines));
    // Пауза из карточки, отмена в «⚙ План»: старое сообщение в карточке уходит.
    await p.locator("#plan-dates button", { hasText: "04.01–10.01 · отменить" }).click(); await p.waitForTimeout(150);
    const notes = await p.evaluate(() => [Boolean(document.getElementById("plan-pause-note")), (document.getElementById("plan-start-note") || {}).textContent || ""]);
    ok("one message at a time: cancelling in «⚙ План» does not leave a card message", !notes[0] && /отменена/.test(notes[1]), JSON.stringify(notes));
    await ctx.close();
  }

  // Кнопка в разделе «Карточки» — короткая; лимит и разбивка очереди — отдельным текстом (D1).
  {
    const { ctx, p } = await open(1280, "2026-12-30T10:00:00+01:00", { schema: 1, start: "2026-12-07", done: {} });
    await p.goto(base + "#/cards"); await p.waitForTimeout(200);
    const label = await p.textContent("#view-cards [data-review-start]");
    const limit = await p.textContent("#study-limit");
    const breakdown = await p.textContent("#study-breakdown");
    ok("cards section: short button, the limit and the due and new counts as text", label === "Начать занятие" && limit === "До 10 карточек" && /^К повторению \d+ · новых на неделе \d+$/.test(breakdown), `${label} | ${limit} | ${breakdown}`);
    await ctx.close();
  }

  ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await b.close();
  console.log(res.join("\n"));
  const failed = res.filter(r => r.startsWith("FAIL")).length;
  console.log(`${res.length - failed}/${res.length} passed`);
  process.exit(failed ? 1 : 0);
})();
