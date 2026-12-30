// v114 (design D4): the practice list by weeks — the filter and its addresses, folded guides and tracks, a week without
// tasks, the way back from a task, a guide and a track; three and five tracks; layout on 320–1440 and with 200% text.
// usage: node check-v114.js [folder for screenshots]
const { chromium } = require("playwright");
const { readFileSync } = require("fs");
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const base = "http://127.0.0.1:8765/", guest = "http://127.0.0.1:8767/";
  const KEY = "go_ui_practice_v1";
  const errors = [];
  const open = async (w, h, { url = base, hash = "#/practice", init, text, tracks } = {}) => {
    const touch = w <= 640;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w} ${hash}: ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${hash}: ${m.text()}`); });
    if (init) await p.addInitScript(init);
    if (text) await p.addInitScript(t => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = `html { font-size: ${t}% !important; }`; document.head.append(s); }); }, text);
    if (tracks) await p.route("**/data/tracks.js*", async route => { const r = await route.fetch(); await route.fulfill({ response: r, body: `${await r.text()}\n${tracks}` }); });
    await p.goto(url + hash); await p.waitForTimeout(400);
    return p;
  };
  const state = p => p.evaluate(() => {
    const view = document.getElementById("view-practice"), one = q => view.querySelector(q), el = document.activeElement;
    const seen = q => [...view.querySelectorAll(q)].filter(n => n.checkVisibility());
    return { hash: location.hash, y: Math.round(scrollY), entries: history.length, title: one("#practice-title").textContent, list: !!one(".practice-list"),
      name: one("#practice-weeks-name")?.textContent, open: one("#practice-weeks")?.open, note: one("#practice-note")?.textContent, count: one("#practice-count")?.textContent,
      weeks: seen(".practice-week h3").map(n => n.textContent.replace("Неделя ", "")).join(), tasks: seen(".practice-index-item").length, current: [...view.querySelectorAll("#practice-weeks [aria-current]")].map(a => a.getAttribute("href")).join(),
      empty: seen("#practice-empty").length === 1, all: seen("#practice-all").length === 1, focus: el.id || el.getAttribute("href") || el.tagName, saved: sessionStorage.getItem("go_ui_practice_v1") };
  });
  const hash = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(250); return state(p); };
  const back = async p => { await p.goBack(); await p.waitForTimeout(400); return state(p); };
  const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const ALL = "1,2,3,4,5,6,7,8,9,10,13";

  // --- Первый экран и содержание ---
  {
    const p = await open(390, 844);
    let s = await state(p);
    ok("a fresh visit shows all weeks", s.weeks === ALL && s.tasks === 56 && s.name === "Все недели" && s.count === "Задач: 56" && !s.all && !s.empty && !s.note, JSON.stringify(s));
    ok("the address names the choice", s.hash === "#/practice/week/all", s.hash);
    const first = await p.evaluate(() => ({ nav: document.querySelector(".bottom-nav").getBoundingClientRect().top, filter: document.getElementById("practice-weeks").getBoundingClientRect().top, task: document.querySelector(".practice-index-item").getBoundingClientRect().bottom, closed: [...document.querySelectorAll(".practice-list details")].every(d => !d.open) }));
    ok("390×844: the filter and the whole first task are on the first screen, everything is folded", first.closed && first.filter > 0 && first.task < first.nav, JSON.stringify(first));
    const rows = await p.evaluate(() => {
      const list = id => [...document.querySelectorAll(`#practice-${id} .picker-list a`)].map(a => [a.getAttribute("href"), a.firstElementChild.textContent, a.children[1] ? a.children[1].textContent : ""]);
      const inWeek = n => PRACTICE.filter(t => t.week === n).length;
      return { weeks: JSON.stringify(list("weeks")) === JSON.stringify([["#/practice/week/all", "Все недели", "задач: 56"], ...PLAN.weeks.map((w, i) => [`#/practice/week/${i + 1}`, `${i + 1}. ${w.title}`, `задач: ${inWeek(i + 1)}`])]),
        guides: JSON.stringify(list("guides")) === JSON.stringify(Object.entries(GUIDES).map(([id, g]) => [`#/practice/${id}`, g.title, ""])), guidesName: document.getElementById("practice-guides-name").textContent === `Справки · ${Object.keys(GUIDES).length}`,
        tracks: list("tracks"), tracksName: document.getElementById("practice-tracks-name").textContent, how: document.getElementById("practice-how").textContent };
    });
    ok("the weeks of the plan with their numbers of tasks, all guides", rows.weeks && rows.guides && rows.guidesName, JSON.stringify([rows.weeks, rows.guides]));
    ok("the tracks by their data", JSON.stringify(rows.tracks) === JSON.stringify([["#/practice/track-channels", "Каналы и context", "шагов: 28"], ["#/practice/track-sync", "sync", "шагов: 13"], ["#/practice/track-data", "Данные в Go", "шагов: 16"], ["#/practice/track-docker", "Docker для Go-сервиса", "шагов: 17"]]) && rows.tracksName === "Треки · 4", JSON.stringify(rows.tracks));
    ok("«Как заниматься» keeps how to run, the server check and the meaning of ✅", ["go test -race", "Проверить на сервере", "✅ — задача прошла проверку на сервере", "в плане, у задачи дня"].every(t => rows.how.includes(t)));
    const items = await p.evaluate(() => PRACTICE.filter(t => { const li = document.querySelector(`.practice-index-item a[href="#/practice/${t.id}"]`).closest("li"), text = li.textContent; return !(text.includes(`${t.code}. ${t.title}`) && text.includes(t.titleEN) && text.includes(t.goalRU) && Boolean(li.querySelector(".practice-index-track")) === Boolean((t.katas || []).length) && Number(li.closest(".practice-week").dataset.week) === t.week); }).map(t => t.id));
    ok("every task: code, both titles, goal, its track and its week", !items.length, items.join());
    if (shots) await p.screenshot({ path: `${shots}/v114-list-390.png` });
    await p.context().close();
  }

  // --- Фильтр: выбор, сброс, клавиатура, история ---
  for (const [w, h] of [[390, 844], [1440, 1000]]) {
    const p = await open(w, h); const start = (await state(p)).entries;
    await p.click("#practice-weeks > summary"); await p.click('#practice-weeks a[href="#/practice/week/5"]'); await p.waitForTimeout(250);
    let s = await state(p);
    ok(`${w}: week 5 shows its nine tasks, the list is folded, the focus is on its name`, s.weeks === "5" && s.tasks === 9 && s.count === "Задач: 9 из 56" && s.name === "Неделя 5. Конкурентность I: горутины, каналы, select, sync" && !s.open && s.focus === "practice-weeks-name" && s.y === 0 && s.current === "#/practice/week/5" && s.all, JSON.stringify(s));
    ok(`${w}: a choice is one record in the history and is remembered in the tab`, s.entries === start + 1 && s.saved === '{"week":5}', `${s.entries - start} ${s.saved}`);
    await p.click("#practice-weeks > summary"); await p.click('#practice-weeks a[href="#/practice/week/13"]'); await p.waitForTimeout(250); s = await state(p);
    ok(`${w}: week 13 — one task`, s.weeks === "13" && s.tasks === 1 && s.count === "Задач: 1 из 56", s.count);
    s = await back(p); ok(`${w}: Back — week 5 again`, s.weeks === "5" && s.hash === "#/practice/week/5" && s.saved === '{"week":5}', JSON.stringify([s.weeks, s.hash]));
    s = await back(p); ok(`${w}: one more Back — all weeks`, s.weeks === ALL && s.hash === "#/practice/week/all" && s.name === "Все недели", JSON.stringify([s.weeks, s.hash]));
    await p.goForward(); await p.waitForTimeout(300); await p.click("#practice-all"); await p.waitForTimeout(250); s = await state(p);
    ok(`${w}: «Все недели» resets the filter`, s.weeks === ALL && !s.all && s.hash === "#/practice/week/all", JSON.stringify([s.weeks, s.hash]));
    await p.focus("#practice-weeks-name"); await p.keyboard.press("Enter"); await p.waitForTimeout(80); const opened = (await state(p)).open; await p.keyboard.press("Tab"); const first = await p.evaluate(() => document.activeElement.getAttribute("href"));
    await p.keyboard.press("Escape"); await p.waitForTimeout(80); s = await state(p);
    ok(`${w}: Enter opens, Tab goes in, Escape folds and returns the focus`, opened && first === "#/practice/week/all" && !s.open && s.focus === "practice-weeks-name", `${opened} ${first} ${s.focus}`);
    await p.keyboard.press("Space"); await p.waitForTimeout(60); await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); await p.waitForTimeout(250); s = await state(p);
    ok(`${w}: a week is chosen from the keyboard, the ring is seen`, s.weeks === "1" && s.focus === "practice-weeks-name" && await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle === "solid"), JSON.stringify([s.weeks, s.focus]));
    // Неделя без задач
    s = await hash(p, "#/practice/week/12");
    ok(`${w}: a week without tasks says so and offers its plan and all weeks`, s.empty && !s.tasks && !s.weeks && !s.all && s.count === "Задач: 0 из 56" && s.name === "Неделя 12. Проект IV: production-readiness, CV", JSON.stringify(s));
    if (shots) await p.screenshot({ path: `${shots}/v114-empty-${w}.png` });
    await p.click("#practice-empty-plan"); await p.waitForTimeout(300);
    ok(`${w}: its plan opens`, await p.evaluate(() => location.hash === "#/plan/w12" && document.getElementById("plan-week-title").textContent.startsWith("Неделя 12.")));
    await back(p); await p.click('#practice-empty a[href="#/practice/week/all"]'); await p.waitForTimeout(250);
    ok(`${w}: and all weeks`, (await state(p)).weeks === ALL);
    await p.context().close();
  }

  // --- Адреса: без недели, неверная, неизвестная страница, перезагрузка, испорченная запись ---
  {
    const p = await open(1440, 900, { hash: "#/practice/week/8" });
    let s = await state(p);
    ok("a direct address of a week", s.weeks === "8" && s.tasks === 7 && s.saved === '{"week":8}', JSON.stringify([s.weeks, s.tasks]));
    await p.reload(); await p.waitForTimeout(400); ok("a reload keeps it", (await state(p)).weeks === "8");
    await hash(p, "#/quiz"); s = await hash(p, "#/practice");
    ok("the section again: the last choice, from the top", s.weeks === "8" && s.y === 0 && s.hash === "#/practice/week/8" && s.focus === "practice-title", JSON.stringify(s));
    s = await hash(p, "#/practice/week/all"); ok("an address is stronger than the memory", s.weeks === ALL && s.saved === '{"week":"all"}');
    await hash(p, "#/practice/week/3");
    for (const bad of ["0", "18", "abc", "1.5", "-2"]) {
      s = await hash(p, `#/practice/week/${bad}`);
      ok(`week «${bad}»: a message, the open list and all tasks`, s.note === `Недели ${bad} в плане нет, всего их 17. Выбери нужную из списка.` && s.open && s.weeks === ALL && s.hash === `#/practice/week/${bad}` && s.saved === '{"week":3}', JSON.stringify([s.note, s.open, s.saved]));
    }
    s = await hash(p, "#/practice"); ok("a wrong week is not remembered", s.weeks === "3" && !s.note && !s.open, JSON.stringify([s.weeks, s.note]));
    s = await hash(p, "#/practice/p-nope");
    ok("an unknown page: a message over the list", s.list && s.note === "Страницы p-nope в практикуме нет. Выбери задачу из списка." && s.weeks === "3", JSON.stringify([s.note, s.weeks]));
    s = await hash(p, "#/practice/week/2"); ok("the next choice removes the message", !s.note && s.weeks === "2");
    for (const [name, saved] of [["not JSON", "{"], ["null", "null"], ["a wrong type", '{"week":"3"}'], ["a week that does not exist", '{"week":40}'], ["an array", "[3]"]]) {
      await p.evaluate(([k, v]) => sessionStorage.setItem(k, v), [KEY, saved]); await p.goto("about:blank"); await p.goto(`${base}#/practice`); await p.waitForTimeout(300);
      ok(`a stored choice — ${name}: all weeks`, (await state(p)).weeks === ALL);
    }
    await p.context().close();
    const closed = await open(390, 844, { init: () => { const deny = () => { throw new DOMException("blocked", "SecurityError"); }; Storage.prototype.getItem = deny; Storage.prototype.setItem = deny; Storage.prototype.removeItem = deny; } });
    const q = await closed.evaluate(async () => { location.hash = "#/practice/week/4"; await new Promise(r => setTimeout(r, 250)); return [...document.querySelectorAll(".practice-week h3")].filter(n => n.checkVisibility()).map(n => n.textContent).join(); });
    ok("storage is closed: the filter works", q === "Неделя 4", q);
    await closed.context().close();
  }

  // --- Возврат к списку ---
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const p = await open(w, h);
    // Из середины полного списка — в задачу и обратно двумя путями
    const link = p.locator('.practice-index-item a[href="#/practice/p-outbox"]'); await link.scrollIntoViewIfNeeded(); await p.waitForTimeout(150); const y = (await state(p)).y;
    await link.click(); await p.waitForTimeout(300);
    let s = await state(p); ok(`${w}: a task opens from its top`, !s.list && s.title.startsWith("W9-1.") && s.y === 0 && s.focus === "practice-title", JSON.stringify([s.title, s.y, s.focus]));
    s = await back(p); ok(`${w}: Back: the same place and the focus on the task`, y > 1000 && Math.abs(s.y - y) <= 2 && s.focus === "#/practice/p-outbox", JSON.stringify([y, s.y, s.focus]));
    await link.click(); await p.waitForTimeout(300); await p.evaluate(() => scrollTo(0, 700)); await p.waitForTimeout(100);
    await p.$eval(".practice-meta a", a => a.click()); await p.waitForTimeout(300); s = await state(p);
    ok(`${w}: «К списку задач»: the same place too`, Math.abs(s.y - y) <= 2 && s.focus === "#/practice/p-outbox" && s.hash === "#/practice/week/all", JSON.stringify([y, s.y, s.focus]));
    // С фильтром, через соседнюю задачу
    await hash(p, "#/practice/week/6"); await p.locator('.practice-index-item a[href="#/practice/p-leak"]').click(); await p.waitForTimeout(250); await p.locator(".practice-pager a").last().click(); await p.waitForTimeout(250);
    await p.$eval(".practice-meta a", a => a.click()); await p.waitForTimeout(300); s = await state(p);
    ok(`${w}: the filter stays after a task and its neighbour`, s.weeks === "6" && s.hash === "#/practice/week/6" && s.focus === "#/practice/p-leak", JSON.stringify([s.weeks, s.focus]));
    // Раскрытый список треков не сворачивается
    await hash(p, "#/practice/week/all"); await p.click("#practice-tracks > summary"); await p.click('#practice-tracks a[href="#/practice/track-sync"]'); await p.waitForTimeout(300);
    s = await state(p); ok(`${w}: a track opens from the list`, s.title === "Трек: sync", s.title);
    s = await back(p); ok(`${w}: Back from a track: its list is still open, the focus on the track`, s.focus === "#/practice/track-sync" && await p.evaluate(() => document.getElementById("practice-tracks").open), s.focus);
    await p.context().close();
    // Прямой вход в задачу
    const d = await open(w, h, { hash: "#/practice/p-dlq" });
    await d.$eval(".practice-meta a", a => a.click()); await d.waitForTimeout(350); s = await state(d);
    ok(`${w}: from a task opened by its address: all weeks and this task on the screen`, s.weeks === ALL && s.focus === "#/practice/p-dlq" && await d.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }), JSON.stringify([s.weeks, s.focus]));
    await d.evaluate(k => sessionStorage.setItem(k, '{"week":2}'), KEY); await d.goto("about:blank"); await d.goto(`${base}#/practice/p-dlq`); await d.waitForTimeout(300); await d.$eval(".practice-meta a", a => a.click()); await d.waitForTimeout(350); s = await state(d);
    ok(`${w}: a remembered week without this task does not hide it`, s.weeks === ALL && s.focus === "#/practice/p-dlq", JSON.stringify([s.weeks, s.focus]));
    await d.context().close();
  }

  // --- «Назад» из другого раздела: раскрытое на странице задачи и справки остаётся; отметки в треке — свежие ---
  {
    const p = await open(1440, 900, { hash: "#/practice/p-money" });
    await p.click(".practice-hint > summary"); await p.locator('#view-practice .related-links a[href^="#/cards/"]').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(150); let y = (await state(p)).y;
    await p.locator('#view-practice .related-links a[href^="#/cards/"]').first().click(); await p.waitForTimeout(300); let s = await back(p);
    ok("a task after a card: the same place, the opened hint is still open", y > 300 && Math.abs(s.y - y) <= 2 && await p.evaluate(() => document.querySelector(".practice-hint").open), JSON.stringify([y, s.y]));
    await hash(p, "#/quiz"); await hash(p, "#/practice/p-money");
    ok("the same task by a new link starts anew", (await state(p)).y === 0 && await p.evaluate(() => !document.querySelector(".practice-hint").open));
    await hash(p, "#/practice/primitives"); const guide = p.locator('#view-practice a[href^="#/cards/"]').last(); await guide.scrollIntoViewIfNeeded(); await p.waitForTimeout(200); y = (await state(p)).y;
    await guide.click(); await p.waitForTimeout(300); s = await back(p);
    ok("a guide after a card: the same place", y > 1000 && Math.abs(s.y - y) <= 2, JSON.stringify([y, s.y]));
    // Разделы и каты по прямым адресам
    const spots = [["#/practice/go-prep/asm", "guide-asm-title"], ["#/practice/track-channels/k2-5", "track-k2-5-title"], ["#/practice/track-sync/s3", "guide-s3-title"], ["#/practice/track-data/d2-3", "track-d2-3-title"]]; const wrong = [];
    for (const [address, id] of spots) { s = await hash(p, address); const top = await p.evaluate(x => { const n = document.getElementById(x); return n ? Math.round(n.getBoundingClientRect().top) : null; }, id); if (s.focus !== id || top === null || top < 0 || top > 260) wrong.push(`${address} ${s.focus} ${top}`); }
    ok("a section of a guide and a kata of every track open at their place", !wrong.length, wrong.join(" | "));
    await p.context().close();
    // Отметка плана, поставленная после открытия трека
    const t = await open(1440, 900, { hash: "#/practice/track-sync" });
    const mark = await t.evaluate(() => { const found = trackPlanTasks("s1-1", {})[0]; return { href: found.href, done: document.querySelectorAll(".track-step.is-done").length }; });
    await hash(t, mark.href).catch(() => {}); await t.waitForTimeout(150);
    const id = await t.evaluate(() => PLAN.weeks.flatMap(w => w.days.flatMap(d => d.tasks)).find(x => (x.links || []).includes("s1-1")).id);
    await t.click(`#plan-task-${id}`); await t.waitForTimeout(150); await t.goBack(); await t.waitForTimeout(400);
    ok("a mark made in the plan is seen in the track after Back", mark.done === 0 && await t.evaluate(() => document.getElementById("track-s1-1").classList.contains("is-done")), JSON.stringify(mark));
    await t.context().close();
  }

  // --- ✅ — успешная проверка на сервере, отметка плана её не ставит ---
  {
    const p = await open(1440, 900);
    const badges = () => p.evaluate(() => [...document.querySelectorAll(".practice-index-item strong")].filter(n => n.textContent.startsWith("✅")).map(n => n.textContent.slice(2, 6)).join());
    ok("no ✅ before a check", (await badges()) === "");
    await p.evaluate(() => { localStorage.setItem("go_prep_practice_v1", JSON.stringify({ "p-money": { passedAt: "2026-12-30T10:00:00Z" } })); }); await hash(p, "#/quiz"); await hash(p, "#/practice");
    ok("a solved task gets ✅ when the list is shown again", (await badges()) === "W1-1", await badges());
    await p.context().close();
  }

  // --- Больше треков, чем сейчас, и длинное название ---
  {
    const two = 'TRACKS["track-long"] = { ...TRACKS["track-sync"], title: "Трек: Docker — образы, слои, многоэтапная сборка и установка на своём компьютере" }; TRACKS["track-k8s"] = { ...TRACKS["track-sync"], title: "Трек: Kubernetes" };';
    for (const w of [320, 390, 1440]) {
      const p = await open(w, 900, { tracks: two });
      await p.click("#practice-tracks > summary"); await p.waitForTimeout(80);
      const r = await p.evaluate(() => { const links = [...document.querySelectorAll("#practice-tracks a")], fold = document.getElementById("practice-tracks"); return { full: Math.round(fold.parentElement.getBoundingClientRect().width - fold.getBoundingClientRect().width) === 0, name: document.getElementById("practice-tracks-name").textContent, n: links.length, columns: new Set(links.map(a => Math.round(a.getBoundingClientRect().left))).size, cut: links.filter(a => a.scrollWidth > a.clientWidth + 1).length }; });
      ok(`${w}: six tracks — ${w < 900 ? "one column" : "two columns"} over the whole width, nothing is cut`, r.full && r.name === "Треки · 6" && r.n === 6 && r.columns === (w < 900 ? 1 : 2) && !r.cut && (await overflow(p)) <= 0, JSON.stringify(r));
      if (shots) await p.screenshot({ path: `${shots}/v114-tracks5-${w}.png` });
      await p.context().close();
    }
  }

  // --- Вёрстка ---
  for (const [w, text] of [[320], [360], [390], [430], [641], [768], [899], [900], [1440], [390, 200], [900, 200], [1440, 200]]) {
    const p = await open(w, 900, { text }), name = `${w}${text ? ` at ${text}%` : ""}`; const over = [await overflow(p)];
    await p.evaluate(() => document.querySelectorAll(".practice-list details").forEach(d => { d.open = true; })); await p.waitForTimeout(60); over.push(await overflow(p));
    const narrow = await p.evaluate(() => [...document.querySelectorAll(".practice-folds > details")].filter(d => Math.abs(d.getBoundingClientRect().width - d.parentElement.getBoundingClientRect().width) > 1).map(d => d.id));
    ok(`${name}: an opened list takes the whole width`, !narrow.length, narrow.join());
    if (shots) await p.screenshot({ path: `${shots}/v114-open-${w}${text || ""}.png`, fullPage: false });
    const small = text ? [] : await p.evaluate(() => [...document.querySelectorAll(".practice-list summary, .picker-list a, .practice-index-link, .practice-bar a, .practice-index-track a")].filter(e => e.checkVisibility() && e.getBoundingClientRect().height < (e.closest(".practice-index-track") ? 24 : 43.5)).map(e => `${e.textContent.trim().slice(0, 24)} ${Math.round(e.getBoundingClientRect().height)}`));
    for (const h of ["#/practice/week/4", "#/practice/week/12", "#/practice/week/99"]) { await hash(p, h); over.push(await overflow(p)); }
    ok(`${name}: no page wider than the screen${text ? "" : ", targets are large enough"}`, over.every(x => x <= 0) && !small.length, `${over.join()} ${small.slice(0, 4).join(" | ")}`);
    await p.context().close();
  }

  // --- Гость ---
  {
    const g = await open(390, 844, { url: guest, hash: "#/practice/week/5" }); const s = await state(g);
    ok("without signing in: the same list and filter", s.weeks === "5" && s.tasks === 9);
    await g.context().close();
  }

  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
