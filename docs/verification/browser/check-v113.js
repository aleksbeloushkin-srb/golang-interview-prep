// v113 (design D2): one diagram on the screen — the list above it, steps, addresses, the way back; the cheat sheet as a
// table and as a list; every section opens at its top, Back returns to the place.
// usage: node check-v113.js [folder for screenshots]
const { chromium } = require("playwright");
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const base = "http://127.0.0.1:8765/", guest = "http://127.0.0.1:8767/";
  const errors = [];
  const open = async (w, h, { url = base, hash = "#/simulators", init, text } = {}) => {
    const touch = w <= 640;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
    const p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w} ${hash}: ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${hash}: ${m.text()}`); });
    if (init) await p.addInitScript(init);
    if (text) await p.addInitScript(t => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = `html { font-size: ${t}% !important; }`; document.head.append(s); }); }, text);
    await p.goto(url + hash); await p.waitForTimeout(400);
    return p;
  };
  const state = p => p.evaluate(() => {
    const card = [...document.querySelectorAll("#simulators-list > .sim-card")].filter(c => c.checkVisibility());
    const id = card.length === 1 ? card[0].id : card.map(c => c.id).join("+");
    const el = document.activeElement;
    return { id, step: card.length === 1 ? Number(card[0].dataset.step) + 1 : 0, hash: location.hash, y: Math.round(scrollY), entries: history.length,
      name: document.getElementById("sim-picker-name").textContent, open: document.getElementById("sim-picker").open, note: document.getElementById("sim-note").textContent,
      status: card.length === 1 ? document.getElementById(`${id}-status`).textContent : "", current: [...document.querySelectorAll("#sim-picker-list [aria-current]")].map(a => a.getAttribute("href")).join(),
      focus: el.id || (el.closest(".sim-card, .cheat-item") && `${el.tagName} ${el.getAttribute("href") || ""}`.trim()) || el.tagName };
  });
  const hash = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(250); return state(p); };
  const back = async p => { await p.goBack(); await p.waitForTimeout(400); return state(p); };
  const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  // --- Первый экран: выбор, шаг и начало описания видны сразу, у каждой схемы ---
  {
    const p = await open(390, 844);
    let s = await state(p);
    ok("one diagram is on the screen, the list is folded", s.id === "sim1" && s.step === 1 && !s.open && s.name === "Диаграмма 1 из 12", JSON.stringify(s));
    ok("the address names the diagram and the step", s.hash === "#/simulators/sim1/1" && s.y === 0, s.hash);
    const low = [];
    for (const id of await p.evaluate(() => SIMULATORS.map(x => x.id))) {
      s = await hash(p, `#/simulators/${id}`);
      const r = await p.evaluate(x => { const nav = document.querySelector(".bottom-nav").getBoundingClientRect().top; const bottom = q => document.querySelector(q).getBoundingClientRect().bottom, top = q => document.querySelector(q).getBoundingClientRect().top;
        const text = document.querySelector(`#${x} .board-predict`) || document.getElementById(`${x}-desc`);
        return { nav, picker: top("#sim-picker"), title: top(`#${x} h3`), status: bottom(`#${x}-status`), buttons: bottom(`#${x} .sim-navigation`), text: text.getBoundingClientRect().top }; }, id);
      if (!(s.id === id && s.y === 0 && r.picker >= 0 && r.title > r.picker && r.buttons <= r.text && r.text + 48 < r.nav)) low.push(`${id} ${JSON.stringify(r)}`);
    }
    ok("390×844: the choice, the title, the step, the buttons and the beginning of the text fit the first screen — all 12", !low.length, low.join(" | "));
    ok("the old cloud of links is gone", await p.evaluate(() => !document.querySelector("#view-simulators .chip, #view-simulators .toolbar")));
    if (shots) { await hash(p, "#/simulators/sim1"); await p.screenshot({ path: `${shots}/v113-sim1-390.png` }); }
    await p.context().close();
  }

  // --- Список диаграмм: названия, выбор, клавиатура ---
  for (const [w, h] of [[390, 844], [1440, 1000]]) {
    const p = await open(w, h, { hash: "#/simulators/sim3/4" });
    const list = await p.evaluate(() => [...document.querySelectorAll("#sim-picker-list a")].map((a, i) => ({ ok: a.getAttribute("href") === `#/simulators/${SIMULATORS[i].id}` && `Диаграмма ${a.firstElementChild.textContent}: ${a.lastElementChild.textContent}` === SIMULATORS[i].title })));
    ok(`${w}: the list is built from the data, with the full names`, list.length === 12 && list.every(x => x.ok));
    ok(`${w}: a folded list is not on the way of Tab`, await p.evaluate(() => ![...document.querySelectorAll("#sim-picker-list a")].some(a => a.checkVisibility())));
    await p.click("#sim-picker > summary"); await p.waitForTimeout(80);
    let s = await state(p);
    ok(`${w}: one click opens it, the diagram stays, it is the marked one`, s.open && s.id === "sim3" && s.current === "#/simulators/sim3" && await p.evaluate(() => [...document.querySelectorAll("#sim-picker-list a")].every(a => a.checkVisibility())));
    const was = s.entries;
    await p.click('#sim-picker-list a[href="#/simulators/sim5"]'); await p.waitForTimeout(250);
    s = await state(p);
    ok(`${w}: a choice opens the diagram at its first step, folds the list and moves the focus to the title`, s.id === "sim5" && s.step === 1 && !s.open && s.focus === "H3" && s.y === 0 && s.name === "Диаграмма 5 из 12" && s.hash === "#/simulators/sim5/1" && s.current === "#/simulators/sim5", JSON.stringify(s));
    ok(`${w}: a choice is one record in the history`, s.entries === was + 1, `${was} → ${s.entries}`);
    await p.click("#sim-picker > summary"); await p.click('#sim-picker-list a[href="#/simulators/sim5"]'); await p.waitForTimeout(200);
    const same = await state(p);
    ok(`${w}: a click on the open one only folds the list, no second record`, same.entries === s.entries && !same.open && same.focus === "H3" && same.hash === s.hash, JSON.stringify(same));
    await p.focus("#sim-picker-name"); await p.keyboard.press("Enter"); await p.waitForTimeout(80);
    const opened = (await state(p)).open; await p.keyboard.press("Tab"); const first = await p.evaluate(() => document.activeElement.getAttribute("href"));
    await p.keyboard.press("Escape"); await p.waitForTimeout(80); s = await state(p);
    ok(`${w}: Enter opens, Tab goes into the list, Escape folds it and returns the focus`, opened && first === "#/simulators/sim1" && !s.open && s.focus === "sim-picker-name", `${opened} ${first} ${s.focus}`);
    await p.keyboard.press("Space"); await p.waitForTimeout(80); await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); await p.waitForTimeout(250); s = await state(p);
    ok(`${w}: Space, Tab and Enter choose from the keyboard, the focus ring is seen`, s.id === "sim2" && s.focus === "H3" && await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle === "solid"), JSON.stringify(s));
    await p.context().close();
  }

  // --- Шаги: две пары кнопок, номера, стрелки, адрес без новых записей ---
  for (const [w, h] of [[390, 844], [1440, 1000]]) {
    const p = await open(w, h, { hash: "#/simulators/sim2" });
    const start = await state(p);
    const buttons = () => p.evaluate(() => [...document.querySelectorAll("#sim2 .sim-navigation")].map(n => [...n.querySelectorAll("button")].map(x => `${x.textContent}${x.disabled ? " (off)" : ""}`).join(" | ")));
    let now = await buttons();
    ok(`${w}: two equal pairs of buttons, «back» is off at the first step`, now.length === 2 && now[0] === now[1] && now[0] === "← Шаг назад (off) | Следующий шаг →", now.join(" / "));
    const place = await p.evaluate(() => { const order = ["#sim2-steps", "#sim2-status", "#sim2 .sim-step-head .sim-navigation", "#sim2-desc", "#sim2-recall", "#sim2 > .sim-navigation", "#sim2 .diagram-cards", "#sim2 .content-references"].map(q => document.querySelector(q)); return order.every((n, i) => n && (!i || order[i - 1].compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING)); });
    ok(`${w}: the order of reading: steps → step and buttons → text and diagram → self-check → buttons → cards → sources`, place);
    await p.click('#sim2 .sim-step-head [data-step-direction="1"]'); await p.waitForTimeout(120);
    let s = await state(p);
    ok(`${w}: the upper button goes to step 2, the focus is on the name of the step`, s.step === 2 && s.focus === "sim2-status" && s.status === "Шаг 2 из 11: Запросить вытеснение — ещё не переключить" && s.hash === "#/simulators/sim2/2", JSON.stringify(s));
    ok(`${w}: after a mouse or a tap the name of the step has no ring`, await p.evaluate(() => { const c = getComputedStyle(document.activeElement); return c.outlineStyle === "none" || c.outlineWidth === "0px"; }));
    await p.locator('#sim2 > .sim-navigation [data-step-direction="1"]').scrollIntoViewIfNeeded(); await p.click('#sim2 > .sim-navigation [data-step-direction="1"]'); await p.waitForTimeout(120);
    s = await state(p);
    ok(`${w}: the lower button goes to step 3 and brings its beginning to the screen`, s.step === 3 && s.focus === "sim2-status" && await p.evaluate(() => { const r = document.getElementById("sim2-status").getBoundingClientRect(); return r.top >= 0 && r.bottom < innerHeight / 2; }), JSON.stringify(s));
    await p.locator("#sim2-steps .step-pill").nth(9).click(); await p.waitForTimeout(100);
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(80); s = await state(p); now = await buttons();
    ok(`${w}: a number and an arrow reach the last step, «next» is off in both pairs`, s.step === 11 && now[0] === now[1] && now[0] === "← Шаг назад | Следующий шаг → (off)" && s.hash === "#/simulators/sim2/11", `${s.hash} ${now[0]}`);
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(80);
    ok(`${w}: an arrow at the edge changes nothing`, (await state(p)).hash === "#/simulators/sim2/11");
    ok(`${w}: steps add no records to the history`, s.entries === start.entries, `${start.entries} → ${s.entries}`);
    const strip = await p.evaluate(async () => { const out = []; for (let i = 0; i < 11; i++) { openSimStep(1, i); const a = document.querySelector("#sim2-steps .active").getBoundingClientRect(), r = document.getElementById("sim2-steps").getBoundingClientRect(); if (a.left < r.left - 1 || a.right > r.right + 1) out.push(i + 1); } const s = document.getElementById("sim2-steps"); return { out, rows: new Set([...s.children].map(x => x.offsetTop)).size, scrolls: s.scrollWidth > s.clientWidth }; });
    ok(`${w}: the open step is always seen in the row of steps`, !strip.out.length && (w > 640 || (strip.rows === 1 && strip.scrolls)), JSON.stringify(strip));
    await p.focus("#sim2 .sim-step-head [data-step-direction='-1']"); await p.keyboard.press("Enter"); await p.waitForTimeout(100);
    ok(`${w}: from the keyboard the name of the step has a ring`, await p.evaluate(() => document.activeElement.id === "sim2-status" && getComputedStyle(document.activeElement).outlineStyle === "solid"));
    await p.context().close();
  }

  // --- Адреса: шаг, без шага, перезагрузка, неточные ---
  {
    const p = await open(390, 844, { hash: "#/simulators/sim9/3" });
    let s = await state(p);
    ok("#/simulators/sim9/3 opens step 3", s.id === "sim9" && s.step === 3 && !s.note && s.y === 0, JSON.stringify(s));
    await p.reload(); await p.waitForTimeout(400); s = await state(p);
    ok("a reload keeps the diagram and the step", s.id === "sim9" && s.step === 3);
    await p.click('#sim9 .sim-step-head [data-step-direction="1"]'); await p.waitForTimeout(80); await p.reload(); await p.waitForTimeout(400); s = await state(p);
    ok("a step made by a button survives a reload", s.id === "sim9" && s.step === 4 && s.hash === "#/simulators/sim9/4", s.hash);
    s = await hash(p, "#/simulators/sim10");
    ok("another diagram without a step: from the first one", s.id === "sim10" && s.step === 1);
    s = await hash(p, "#/simulators/sim9");
    ok("back to a diagram without a step: where it was left", s.id === "sim9" && s.step === 4 && s.hash === "#/simulators/sim9/4", s.hash);
    await hash(p, "#/quiz"); s = await hash(p, "#/simulators");
    ok("the section again: the last diagram at the same step, from the top", s.id === "sim9" && s.step === 4 && s.y === 0 && s.focus === "sim-view-title", JSON.stringify(s));
    s = await hash(p, "#/simulators/SIM7/2");
    ok("the case of the number does not matter", s.id === "sim7" && s.step === 2 && s.hash === "#/simulators/sim7/2", s.hash);
    for (const bad of ["0", "99", "abc", "2.5", "-1", "<b>x"]) {
      s = await hash(p, `#/simulators/sim9/${bad}`);
      ok(`step «${bad}»: the first one and an explanation`, s.id === "sim9" && s.step === 1 && /^Шага .+ здесь нет, всего их 8\. Открыт первый\.$/.test(s.note) && s.hash === "#/simulators/sim9/1" && await p.evaluate(() => { const n = document.getElementById("sim-note"); return n.checkVisibility() && !n.children.length; }), s.note);
      await hash(p, "#/simulators/sim9/5");
    }
    await hash(p, "#/simulators/sim9/99"); await p.click('#sim9 .sim-step-head [data-step-direction="1"]'); await p.waitForTimeout(80); s = await state(p);
    ok("the next step removes the explanation", s.step === 2 && !s.note);
    s = await hash(p, "#/simulators/sim99/2");
    ok("an unknown diagram: a message above the open list, no diagram", s.id === "" && s.open && s.note === "Диаграммы SIM99 нет. Выбери нужную из списка." && s.name === "Все диаграммы · 12" && !s.current && s.hash === "#/simulators/sim99/2", JSON.stringify(s));
    ok("the message is seen on a phone", await p.evaluate(() => { const r = document.getElementById("sim-note").getBoundingClientRect(); return r.top >= 0 && r.bottom < 300; }));
    if (shots) await p.screenshot({ path: `${shots}/v113-unknown-390.png` });
    await p.click('#sim-picker-list a[href="#/simulators/sim4"]'); await p.waitForTimeout(250); s = await state(p);
    ok("a choice from it opens a diagram and removes the message", s.id === "sim4" && !s.note && !s.open);
    s = await back(p);
    ok("Back to the unknown one: the message again", s.id === "" && s.open && /SIM99/.test(s.note));
    s = await hash(p, "#/simulators");
    ok("the section after it: the last real diagram", s.id === "sim4" && !s.open && !s.note, JSON.stringify(s));
    await p.context().close();
    const cold = await open(1440, 900, { hash: "#/simulators/nothing" });
    s = await state(cold);
    ok("an unknown diagram on opening the page", s.id === "" && s.open && /NOTHING/.test(s.note), s.note);
    await cold.context().close();
  }

  // --- «Сначала предскажи»: прямой адрес не показывает ответ; раскрытое переживает «Назад», новая ссылка — новая попытка ---
  {
    const p = await open(1440, 1000, { hash: "#/cards/c1" });
    const steps = await p.evaluate(() => SIMULATORS.flatMap(s => s.steps.map((st, i) => (st.predict ? `${s.id}/${i + 1}` : null)).filter(Boolean)));
    const leaks = [];
    for (const address of steps) {
      await p.evaluate(x => { location.hash = `#/simulators/${x}`; }, address); await p.waitForTimeout(40);
      const seen = await p.evaluate(x => { const id = x.split("/")[0], card = document.getElementById(id); return { shown: card.checkVisibility() && Number(card.dataset.step) + 1 === Number(x.split("/")[1]), ask: card.querySelector(".board-predict").checkVisibility(), leak: [`#${id}-desc`, `#${id} .board-wrap`, `#${id} .board-formula`, `#${id} .board-lane`].filter(q => { const n = document.querySelector(q); return n && n.checkVisibility(); }) }; }, address);
      if (!seen.shown || !seen.ask || seen.leak.length) leaks.push(`${address} ${JSON.stringify(seen)}`);
    }
    ok(`a direct address does not show the answer: ${steps.length} steps with a question`, steps.length === 35 && !leaks.length, leaks.slice(0, 3).join(" | "));
    await hash(p, "#/simulators/sim2/3"); await p.click("#sim2-board .board-reveal > summary"); await p.waitForTimeout(80);
    await p.locator('#sim2 .diagram-cards a').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(120);
    const left = await state(p), href = await p.locator('#sim2 .diagram-cards a').first().getAttribute("href");
    await p.locator('#sim2 .diagram-cards a').first().click(); await p.waitForTimeout(300);
    ok("a card opens from the list under the diagram", (await state(p)).hash === href);
    let s = await back(p);
    ok("Back from a card: the same diagram, step and place, the focus on the link", s.id === "sim2" && s.step === 3 && Math.abs(s.y - left.y) <= 2 && left.y > 200 && s.focus === `A ${href}`, JSON.stringify([left.y, s.y, s.focus]));
    ok("the opened answer is still open", await p.evaluate(() => document.querySelector("#sim2-board .board-reveal").open));
    await hash(p, "#/quiz"); s = await hash(p, "#/simulators");
    ok("the section again keeps the opened answer too", s.id === "sim2" && await p.evaluate(() => document.querySelector("#sim2-board .board-reveal").open));
    await hash(p, "#/quiz"); s = await hash(p, "#/simulators/sim2/3");
    ok("a new link to the step is a new attempt: the answer is hidden", s.step === 3 && await p.evaluate(() => !document.querySelector("#sim2-board .board-reveal").open && !document.getElementById("sim2-desc").checkVisibility()));
    await p.context().close();
  }

  // --- История: выбор схемы — запись, шаги — нет; «Назад» и «Вперёд» ---
  {
    const p = await open(390, 844, { hash: "#/cards/c7" });
    await p.tap('.bottom-nav [data-route="simulators"]'); await p.waitForTimeout(250);
    await p.tap('#sim1 .sim-step-head [data-step-direction="1"]'); await p.waitForTimeout(80); await p.tap('#sim1 .sim-step-head [data-step-direction="1"]'); await p.waitForTimeout(80);
    await p.evaluate(() => scrollTo(0, 0)); await p.tap("#sim-picker > summary"); await p.tap('#sim-picker-list a[href="#/simulators/sim6"]'); await p.waitForTimeout(250);
    await p.tap('#sim6 .sim-step-head [data-step-direction="1"]'); await p.waitForTimeout(80);
    let s = await back(p);
    ok("Back after a choice: the previous diagram at its step", s.hash === "#/simulators/sim1/3" && s.id === "sim1" && s.step === 3, JSON.stringify(s));
    s = await back(p);
    ok("one more Back: the section I came from", s.hash === "#/cards/c7" && s.entries > 1, s.hash);
    await p.goForward(); await p.waitForTimeout(250); await p.goForward(); await p.waitForTimeout(300); s = await state(p);
    ok("Forward twice: the second diagram at its step", s.hash === "#/simulators/sim6/2" && s.id === "sim6" && s.step === 2, s.hash);
    await p.tap('.bottom-nav [data-route="simulators"]'); await p.waitForTimeout(150);
    ok("a tap on the open section goes to its top and keeps the diagram", (await state(p)).hash === "#/simulators/sim6/2" && (await state(p)).y === 0);
    // Кнопки карточек на шаги схем
    const extra = await p.evaluate(() => CARDS.flatMap(c => (c.extraSims || []).map(x => [c.id, x.simId, x.step])));
    const wrong = [];
    for (const [card, sim, step] of extra) {
      await hash(p, `#/cards/${card}`); await p.$eval(`#card-sim-link a[href="#/simulators/${sim}/${step}"]`, a => a.click()); await p.waitForTimeout(200);
      s = await state(p); if (s.id !== sim || s.step !== step || s.focus !== "H3") wrong.push(`${card} ${JSON.stringify(s)}`);
    }
    ok(`the buttons of cards open their steps: ${extra.length}`, extra.length >= 8 && !wrong.length, wrong.join(" | "));
    await p.context().close();
  }

  // --- Все схемы: первый и последний шаг ---
  {
    const p = await open(1440, 1000); const bad = [];
    for (const [id, n] of await p.evaluate(() => SIMULATORS.map(s => [s.id, s.steps.length]))) for (const step of [1, n]) {
      const s = await hash(p, `#/simulators/${id}/${step}`);
      const off = await p.evaluate(x => [...document.querySelectorAll(`#${x} .sim-navigation button`)].map(b => b.disabled).join(), id);
      if (s.id !== id || s.step !== step || off !== (step === 1 ? "true,false,true,false" : "false,true,false,true")) bad.push(`${id}/${step} ${off}`);
    }
    ok("all 12 diagrams at the first and at the last step", !bad.length, bad.join(" | "));
    const hidden = await p.evaluate(() => [...document.querySelectorAll("#simulators-list > .sim-card")].filter(c => !c.checkVisibility()).length);
    ok("the other eleven stay on the page, out of sight and of Tab", hidden === 11);
    const memory = await p.evaluate(() => { const d = document.querySelector("#sim12 .sim-hint"); return { open: d.open, text: d.querySelector("p").textContent === SIMULATORS[11].learningHint, note: document.querySelector("#sim12 .sim-header .muted-text").checkVisibility() }; });
    ok("the hint for memory is folded, the notes about versions and simplifications are seen", !memory.open && memory.text && memory.note, JSON.stringify(memory));
    await p.context().close();
  }

  // --- Разделы открываются сверху, «Назад» возвращает место ---
  for (const [w, h] of [[390, 844], [1440, 700]]) {
    const p = await open(w, h, { hash: "#/quiz" }); const bad = [];
    for (const to of ["plan", "simulators", "cheatsheet", "cards", "wiki", "practice"]) {
      await hash(p, "#/quiz"); await p.evaluate(() => scrollTo(0, 1200)); await p.waitForTimeout(120);
      const top = (await hash(p, `#/${to}`)).y, there = (await back(p)).y;
      if (top !== 0 || Math.abs(there - 1200) > 2) bad.push(`${to}: ${top}, back ${there}`);
    }
    ok(`${w}: from the middle of the quiz every section opens at its top, Back returns to the middle`, !bad.length, bad.join(" | "));
    for (const from of ["#/cheatsheet", "#/plan/w3", "#/plan/w3/wed", "#/quiz/q57"]) {
      await hash(p, from); await p.waitForTimeout(120); if (from === "#/quiz/q57") await p.$eval('input[name="q57"]', i => i.click()); // links to cards come with the explanation
      // Ссылка на карточку в глубине раздела
      const y = await p.evaluate(f => { const root = document.getElementById(`view-${f.split("/")[1]}`); const links = [...root.querySelectorAll('a[href^="#/cards/"]')].filter(a => a.checkVisibility()); const a = f.includes("q57") ? links.find(x => x.closest("#q57")) : links[Math.floor(links.length / 2)]; a.scrollIntoView({ block: "center" }); a.dataset.probe = "1"; return Math.round(scrollY); }, from);
      await p.waitForTimeout(150); await p.evaluate(() => document.querySelector("[data-probe]").click()); await p.waitForTimeout(250);
      const card = await p.evaluate(() => location.hash.startsWith("#/cards/")); const s = await back(p);
      ok(`${w}: ${from} → a card → Back: the same place`, card && y > 100 && Math.abs(s.y - y) <= 2 && s.hash === from, `${y} → ${s.y}`);
      if (!from.startsWith("#/plan")) ok(`${w}: and the focus on the link`, await p.evaluate(() => document.activeElement.dataset.probe === "1"), s.focus);
      await p.evaluate(() => { const n = document.querySelector("[data-probe]"); if (n) delete n.dataset.probe; });
    }
    // Внутри раздела: из конца самой длинной недели — в самую короткую и назад. Высоты разные, сам браузер места не вернёт
    await hash(p, "#/plan/w4"); await p.locator(".plan-pager a").last().scrollIntoViewIfNeeded(); await p.waitForTimeout(150);
    const end = (await state(p)).y; await hash(p, "#/plan/w17");
    const short = await p.evaluate(() => ({ hash: location.hash, title: document.getElementById("plan-week-title").getBoundingClientRect().top, height: document.documentElement.scrollHeight })); let s = await back(p);
    ok(`${w}: a short week opens at its title, Back returns to the end of the long one`, short.hash === "#/plan/w17" && short.title >= 0 && short.title < h && end > short.height && s.hash === "#/plan/w4" && Math.abs(s.y - end) <= 2, `${JSON.stringify(short)} ${end} → ${s.y}`);
    await p.context().close();
  }

  // --- Браузер двигает страницу до hashchange: событие прокрутки между ними не портит место уходящей записи ---
  {
    const p = await open(390, 844, { hash: "#/quiz", init: () => window.addEventListener("hashchange", () => window.dispatchEvent(new Event("scroll"))) });
    await p.evaluate(() => scrollTo(0, 900)); await p.waitForTimeout(120); await hash(p, "#/cheatsheet"); await p.evaluate(() => scrollTo(0, 2400)); await p.waitForTimeout(120);
    const first = await back(p); await p.goForward(); await p.waitForTimeout(400); const s = await state(p);
    ok("Back and Forward return to their places even if a scroll event comes before the route", first.hash === "#/quiz" && Math.abs(first.y - 900) <= 2 && s.hash === "#/cheatsheet" && Math.abs(s.y - 2400) <= 2, JSON.stringify([first.y, s.y]));
    await p.context().close();
  }

  // --- Шпаргалка: таблица и список — одни и те же строки ---
  {
    const p = await open(390, 844, { hash: "#/cheatsheet" });
    const same = await p.evaluate(() => {
      const rows = [...document.querySelectorAll("#cheatsheet-tbody tr")], items = [...document.querySelectorAll("#cheatsheet-list .cheat-item")];
      const links = n => [...n.querySelectorAll("a")].map(a => a.getAttribute("href")).join();
      const differ = CHEATSHEET_ROWS.map((r, i) => {
        const td = rows[i].querySelectorAll("td"), dd = items[i].querySelectorAll("dd"), h = items[i].querySelector("h3");
        const want = `#/cards/${r.cardId}${r.simId ? `,#/simulators/${r.simId}` : ""}`;
        return td[0].textContent === h.textContent && td[1].innerHTML === dd[0].innerHTML && td[2].innerHTML === dd[1].innerHTML && links(rows[i]) === want && links(items[i]) === want ? null : i + 1;
      }).filter(Boolean);
      const ids = [...document.querySelectorAll("[id]")].map(n => n.id);
      return { n: [CHEATSHEET_ROWS.length, rows.length, items.length].join(), differ, labels: [...items[0].querySelectorAll("dt")].map(d => d.textContent).join(" | "), heads: [...document.querySelectorAll(".cheat-table th")].every(th => th.scope === "col"), twice: ids.filter((id, i) => ids.indexOf(id) !== i), empty: [...document.querySelectorAll("#view-cheatsheet a")].filter(a => !a.textContent.trim() || /undefined|null/.test(a.getAttribute("href"))).length };
    });
    ok("both views have the same rows, order, text, code and links", same.n === "22,22,22" && !same.differ.length && !same.empty, JSON.stringify(same));
    ok("a phone item has a heading and named fields, the table has column headings, no id is used twice", same.labels === "Как работает | Главное для интервью" && same.heads && !same.twice.length, JSON.stringify([same.labels, same.twice]));
    for (const [w, list] of [[320, true], [390, true], [430, true], [640, true], [641, false], [700, false], [768, false], [900, false], [1440, false]]) {
      await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(80);
      const r = await p.evaluate(() => { const t = document.querySelector(".table-wrap"), l = document.getElementById("cheatsheet-list"); return { table: t.checkVisibility(), list: l.checkVisibility(), page: document.documentElement.scrollWidth - document.documentElement.clientWidth, inside: t.scrollWidth - t.clientWidth, tab: [...document.querySelectorAll("#view-cheatsheet a")].filter(a => a.checkVisibility()).length, links: document.querySelectorAll("#cheatsheet-list a").length }; });
      ok(`${w}: only the ${list ? "list" : "table"} is on the page, nothing scrolls sideways`, r.table === !list && r.list === list && r.page <= 0 && r.inside <= 0 && r.tab === r.links, JSON.stringify(r));
    }
    await p.context().close();
  }

  // --- Вёрстка: 320–1440 и 200 % текста, цели нажатия ---
  for (const [w, text] of [[320], [360], [390], [430], [641], [768], [899], [900], [1440], [390, 200], [900, 200], [1440, 200]]) {
    const p = await open(w, 900, { text }), name = `${w}${text ? ` at ${text}%` : ""}`; const over = [];
    for (const id of ["sim1", "sim2/9", "sim6/8", "sim99", "sim9/99"]) { await hash(p, `#/simulators/${id}`); over.push(await overflow(p)); }
    await p.evaluate(() => { document.getElementById("sim-picker").open = true; document.querySelectorAll("#sim9 details").forEach(d => { d.open = true; }); }); over.push(await overflow(p));
    if (shots) await p.screenshot({ path: `${shots}/v113-picker-${w}${text || ""}.png` });
    await hash(p, "#/cheatsheet"); over.push(await overflow(p));
    if (shots) await p.screenshot({ path: `${shots}/v113-cheat-${w}${text || ""}.png` });
    const clipped = await p.evaluate(() => { const t = document.querySelector(".table-wrap"); return { inside: t.scrollWidth - t.clientWidth, cut: [...document.querySelectorAll("#view-cheatsheet td, #view-cheatsheet dd, #view-cheatsheet h3")].filter(n => n.checkVisibility() && n.scrollWidth > n.clientWidth + 1).length }; });
    ok(`${name}: no page wider than the screen, no cut text in the cheat sheet`, over.every(x => x <= 0) && !clipped.cut && (clipped.inside <= 0 || text === 200), `${over.join()} ${JSON.stringify(clipped)}`);
    if (!text) {
      const small = await p.evaluate(() => { const out = []; const add = q => document.querySelectorAll(q).forEach(e => { if (!e.checkVisibility()) return; const r = e.getBoundingClientRect(); if (r.height < 43.5) out.push(`${e.textContent.trim().slice(0, 24)} ${Math.round(r.height)}`); }); add(".cheat-links a, .cheat-table a"); location.hash = "#/simulators/sim2/3"; return new Promise(done => setTimeout(() => { document.getElementById("sim-picker").open = true; add("#sim-picker summary, #sim-picker a, #sim2 .step-pill, #sim2 .sim-navigation button, #sim2 summary, #sim2 .sim-main-card"); done(out); }, 200)); });
      ok(`${name}: the choice, steps, buttons and links are at least 44 px high`, !small.length, small.slice(0, 4).join(" | "));
      const wide = await p.evaluate(() => { const probe = document.createElement("span"); probe.textContent = "0"; document.querySelector("#sim2 .board-predict").append(probe); const ch = probe.getBoundingClientRect().width; probe.remove(); return Math.max(...[...document.querySelectorAll("#sim2 .board-predict p, #sim2 .step-recall p, #sim2 .sim-header p")].filter(e => e.checkVisibility()).map(e => e.getBoundingClientRect().width)) / ch; });
      ok(`${name}: text lines are at most 70 characters wide`, w < 900 || wide <= 78, wide.toFixed(0));
    }
    await p.context().close();
  }

  // --- Число карточек у модуля в фильтре — из данных ---
  {
    const p = await open(1440, 900, { hash: "#/cards" });
    const wrong = await p.evaluate(() => [...document.querySelectorAll('#module-filter-row [data-filter^="m"]')].filter(b => Number(/\((\d+)\)$/.exec(b.textContent)[1]) !== CARDS.filter(c => c.mod === b.dataset.filter).length).map(b => b.textContent));
    ok("the filter of modules shows the real number of cards", !wrong.length, wrong.join(" | "));
    await p.context().close();
  }

  // --- Гость и закрытое хранилище ---
  {
    const g = await open(390, 844, { url: guest, hash: "#/simulators/sim8/2" });
    let s = await state(g);
    ok("without signing in: the same diagram and step", s.id === "sim8" && s.step === 2);
    await g.context().close();
    const p = await open(390, 844, { hash: "#/simulators/sim8/2", init: () => { const deny = () => { throw new DOMException("blocked", "SecurityError"); }; Storage.prototype.getItem = deny; Storage.prototype.setItem = deny; Storage.prototype.removeItem = deny; } });
    await p.tap('#sim8 .sim-step-head [data-step-direction="1"]'); await p.waitForTimeout(80); s = await state(p);
    ok("storage is closed: steps and addresses work", s.id === "sim8" && s.step === 3 && s.hash === "#/simulators/sim8/3");
    await p.context().close();
  }

  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
