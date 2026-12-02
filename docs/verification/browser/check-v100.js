// v100: «⏸ Неделя паузы» — эта или следующая неделя становится паузой, следующие недели сдвигаются на неделю,
// пройденные остаются на своих датах; отмена; строка «Пауза» в датах; «Сейчас я на неделе N» и «Я начал на этой
// неделе» учитывают паузы; паузы — в go_prep_plan_v1, приходят из другой вкладки; импорт; без входа не сохраняются.
// v101: пауза — меню «⏸ Пауза ▾» в карточке дня; «Даты» и «Настройки» — один блок «⚙ План».
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const readOnly = "http://127.0.0.1:8767/";
const KEY = "go_prep_plan_v1";
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  const watch = (p, tag) => { p.on("pageerror", e => errors.push(`${tag} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${tag} ${m.text()}`); }); };
  const seed = async (p, value) => { await p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [KEY, value]); await p.reload(); await p.waitForSelector("#plan-week-title"); };
  const saved = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  const view = p => p.evaluate(() => ({
    today: document.getElementById("plan-today-card").textContent,
    pauseButtons: [...document.querySelectorAll("#plan-today-card .plan-pause-option, #plan-today-card .plan-today-pause-end")].map(x => x.textContent),
    note: (document.getElementById("plan-pause-note") || {}).textContent || "",
    focus: document.activeElement && document.activeElement.id,
    title: document.getElementById("plan-week-title").textContent,
    weekDates: document.querySelector(".plan-week-head > p.muted-text").textContent,
    current: [...document.querySelectorAll(".plan-chip.is-current")].map(a => a.getAttribute("href")),
    status: document.querySelector(".plan-calendar-status").textContent,
    list: [...document.querySelectorAll(".plan-pause-list button")].map(x => x.textContent),
    overflow: document.documentElement.scrollWidth - innerWidth
  }));
  // Меню паузы: открыть «⏸ Пауза ▾» и выбрать вариант по началу подписи.
  const choose = async (p, label) => { await p.click("#plan-today-card .plan-pause-toggle"); await p.locator("#plan-pause-menu button", { hasText: label }).click(); await p.waitForTimeout(150); };
  const weekDates = async (p, id) => { await p.goto(`${base}#/plan/${id}`); await p.waitForTimeout(150); return p.evaluate(() => document.querySelector(".plan-week-head > p.muted-text").textContent); };
  const done = { "w1-mon-1": true, "w3-thu-6": true, "w4-mon-1": true };

  for (const w of [1280, 390, 320]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage(); watch(p, w);
    await p.clock.setFixedTime(new Date("2026-12-30T10:00:00+01:00")); // среда недели 4 при старте 07.12
    await p.goto(base + "#/plan"); await p.waitForSelector("#plan-week-title");
    await seed(p, { schema: 1, start: "2026-12-07", done });

    let v = await view(p);
    ok(`${w}: Wednesday of week 4, pause menu with this and next week`, /неделя 4 · ср 30\.12/.test(v.today) && v.pauseButtons.length === 2 && /^Эта неделя · 28\.12–03\.01/.test(v.pauseButtons[0]) && /^Следующая · 04\.01–10\.01/.test(v.pauseButtons[1]), JSON.stringify([v.today, v.pauseButtons]));
    ok(`${w}: no horizontal overflow with the pause buttons`, v.overflow <= 0, v.overflow);

    // Пауза на эту неделю.
    await choose(p, "Эта неделя");
    v = await view(p);
    let s = await saved(p);
    ok(`${w}: this week is a pause: stored, note focused`, JSON.stringify(s.pauses) === '["2026-12-28"]' && /Пауза 28\.12–03\.01: следующие недели сдвинуты/.test(v.note) && v.focus === "plan-pause-note", JSON.stringify([s.pauses, v.note, v.focus]));
    ok(`${w}: card — pause 28.12–03.01, week 4 starts 04.01.2027`, /⏸ Пауза · 28\.12–03\.01/.test(v.today) && /Неделя 4 начнётся 04\.01\.2027/.test(v.today), v.today);
    ok(`${w}: no current week chip during a pause; week 4 shown`, v.current.length === 0 && /^Неделя 4\./.test(v.title), JSON.stringify([v.current, v.title]));
    ok(`${w}: «⚙ План» — one pause counted and listed`, /пауз: 1/.test(v.status) && v.list.join() === "28.12–03.01 · отменить", JSON.stringify([v.status, v.list]));
    ok(`${w}: marks did not change`, JSON.stringify(s.done) === JSON.stringify(done), JSON.stringify(s.done));
    ok(`${w}: week 3 keeps its dates, week 4 and week 15 move a week later`,
      /21\.12–27\.12/.test(await weekDates(p, "w3")) && /04\.01–10\.01/.test(await weekDates(p, "w4")) && /22\.03–28\.03/.test(await weekDates(p, "w15")));

    // Отмена.
    await p.goto(base + "#/plan"); await p.waitForSelector("#plan-week-title");
    await p.getByRole("button", { name: "Закончить паузу" }).click(); await p.waitForTimeout(150);
    v = await view(p); s = await saved(p);
    ok(`${w}: end the pause — week 4 is back on 28.12`, JSON.stringify(s.pauses) === "[]" && /неделя 4 · ср/.test(v.today) && /отменена/.test(v.note), JSON.stringify([s.pauses, v.today, v.note]));

    // Пауза со следующей недели: сегодня по-прежнему неделя 4, неделя 5 — на неделю позже.
    await choose(p, "Следующая");
    v = await view(p); s = await saved(p);
    ok(`${w}: next week is a pause — today still week 4, the menu offers to cancel it`, JSON.stringify(s.pauses) === '["2027-01-04"]' && /неделя 4 · ср/.test(v.today) && v.pauseButtons.some(t => t.startsWith("Следующая · отменить паузу")), JSON.stringify([s.pauses, v.today, v.pauseButtons]));
    ok(`${w}: week 5 starts 11.01`, /11\.01–17\.01/.test(await weekDates(p, "w5")));
    await ctx.close();
  }

  // «Сейчас я на неделе N» и «Я начал на этой неделе» с паузами; другая вкладка; импорт; экспорт.
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
    const p = await ctx.newPage(); watch(p, "settings");
    await p.clock.setFixedTime(new Date("2027-01-13T10:00:00+01:00")); // среда; с паузой 28.12 это неделя 5
    await p.goto(base + "#/plan"); await p.waitForSelector("#plan-week-title");
    await seed(p, { schema: 1, start: "2026-12-07", done, pauses: ["2026-12-28"] });
    let v = await view(p);
    ok("with a past pause today is week 5", /неделя 5 · ср/.test(v.today), v.today);
    await p.click("#plan-dates > summary");
    await p.click('#plan-current-week [data-week="5"]'); await p.waitForTimeout(150);
    let s = await saved(p);
    ok("«Сейчас я на неделе 5» keeps the start: the past pause is not counted", s.start === "2026-12-07" && JSON.stringify(s.pauses) === '["2026-12-28"]', JSON.stringify(s));

    await seed(p, { schema: 1, start: "2026-12-07", done, pauses: ["2026-12-28", "2027-01-11"] });
    v = await view(p);
    ok("this week paused: the card says so", /⏸ Пауза · 11\.01–17\.01/.test(v.today) && /Неделя 5 начнётся 18\.01\.2027/.test(v.today), v.today);
    await p.click("#plan-dates > summary");
    await p.getByRole("button", { name: "Я начал на этой неделе" }).click(); await p.waitForTimeout(150);
    s = await saved(p);
    ok("«Я начал на этой неделе» starts here and lifts this week's pause", s.start === "2027-01-11" && !s.pauses.includes("2027-01-11"), JSON.stringify(s));

    // Другая вкладка добавила паузу — даты перерисованы без перезагрузки.
    await seed(p, { schema: 1, start: "2026-12-07", done });
    await p.goto(base + "#/plan/w5"); await p.waitForTimeout(150);
    const before = await p.evaluate(() => document.querySelector(".plan-week-head > p.muted-text").textContent);
    await p.evaluate(k => {
      const value = JSON.stringify({ schema: 1, start: "2026-12-07", done: {}, pauses: ["2026-12-28"] });
      localStorage.setItem(k, value);
      window.dispatchEvent(new StorageEvent("storage", { key: k, newValue: value, storageArea: localStorage }));
    }, KEY);
    await p.waitForTimeout(200);
    const after = await p.evaluate(() => document.querySelector(".plan-week-head > p.muted-text").textContent);
    ok("a pause from another tab redraws the dates", /04\.01–10\.01/.test(before) && /11\.01–17\.01/.test(after), JSON.stringify([before, after]));

    // Экспорт несёт паузы; импорт старого файла без пауз оставляет текущие.
    await p.goto(base + "#/plan"); await p.waitForSelector("#plan-week-title");
    await p.click("#plan-dates > summary");
    const [download] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Скачать отметки плана" }).click()]);
    const exported = JSON.parse(require("fs").readFileSync(await download.path(), "utf8"));
    ok("export carries the pauses", JSON.stringify(exported.pauses) === '["2026-12-28"]', JSON.stringify(exported.pauses));
    p.once("dialog", d => d.accept());
    await p.setInputFiles("#plan-import", { name: "old.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ key: KEY, schema: 1, start: "2026-12-07", done: { "w2-mon-1": true } })) });
    await p.waitForTimeout(200);
    s = await saved(p);
    ok("an old file without pauses keeps the current pauses", JSON.stringify(s.pauses) === '["2026-12-28"]' && s.done["w2-mon-1"] === true, JSON.stringify(s));
    await ctx.close();
  }

  // Ревью v100: пауза на неделе 1, две паузы подряд, сообщение после перехода, отмена из «Дат» до старта.
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 } });
    const p = await ctx.newPage(); watch(p, "review");
    await p.clock.setFixedTime(new Date("2026-12-09T10:00:00+01:00")); // среда недели 1
    await p.goto(base + "#/plan"); await p.waitForSelector("#plan-week-title");
    await seed(p, { schema: 1, start: "2026-12-07", done: {} });
    await choose(p, "Эта неделя");
    let v = await view(p);
    const input = await p.evaluate(() => document.getElementById("plan-start").value);
    ok("pause on week 1: week 1 starts 14.12 everywhere — card, «⚙ План», date field", /Неделя 1 начнётся 14\.12\.2026/.test(v.today) && /неделя 1 с 14\.12\.2026/.test(v.status) && input === "2026-12-14", JSON.stringify([v.today, v.status, input]));
    await p.goto(base + "#/cards"); await p.waitForTimeout(150);
    await p.goto(base + "#/plan"); await p.waitForSelector("#plan-week-title");
    v = await view(p);
    ok("the pause message does not stay after leaving the plan", v.note === "", v.note);

    await p.clock.setFixedTime(new Date("2026-12-29T10:00:00+01:00"));
    await seed(p, { schema: 1, start: "2026-12-07", done: {}, pauses: ["2026-12-28", "2027-01-04"] });
    v = await view(p);
    ok("two pauses in a row: the card shows the whole break", /⏸ Пауза · 28\.12–10\.01/.test(v.today) && /Неделя 4 начнётся 11\.01\.2027/.test(v.today), v.today);

    await p.clock.setFixedTime(new Date("2026-12-03T10:00:00+01:00"));
    await seed(p, { schema: 1, start: "2026-12-07", done: {}, pauses: ["2026-12-14"] });
    await p.click("#plan-dates > summary");
    await p.getByRole("button", { name: "14.12–20.12 · отменить" }).click(); await p.waitForTimeout(150);
    const s = await saved(p);
    const note = await p.evaluate(() => (document.getElementById("plan-start-note") || {}).textContent || "");
    const focus = await p.evaluate(() => document.activeElement && document.activeElement.id);
    ok("before the start: cancelling from «Даты» says so there and focuses the message", JSON.stringify(s.pauses) === "[]" && /Пауза 14\.12–20\.12 отменена/.test(note) && focus === "plan-start-note", JSON.stringify([s.pauses, note, focus]));
    await ctx.close();
  }

  // Без входа: пауза не сохраняется, подсказка о входе у кнопок.
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 } });
    const p = await ctx.newPage(); watch(p, "read-only");
    await p.clock.setFixedTime(new Date("2026-12-30T10:00:00+01:00"));
    await p.goto(readOnly + "#/plan"); await p.waitForSelector("#plan-week-title");
    await p.evaluate(k => localStorage.setItem(k, JSON.stringify({ schema: 1, start: "2026-12-07", done: {} })), KEY);
    await p.reload(); await p.waitForSelector("#plan-week-title");
    await choose(p, "Эта неделя");
    const v = await view(p); const s = await saved(p);
    ok("read-only: no pause stored, sign-in hint shown", !(s.pauses && s.pauses.length) && /Без входа пауза не сохраняется/.test(v.note), JSON.stringify([s, v.note]));
    await ctx.close();
  }

  ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await b.close();
  console.log(res.join("\n"));
  const failed = res.filter(r => r.startsWith("FAIL")).length;
  console.log(`${res.length - failed}/${res.length} passed`);
  process.exit(failed ? 1 : 0);
})();
