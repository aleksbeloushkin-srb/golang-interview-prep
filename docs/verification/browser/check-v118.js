// v118: week 11 by katas and the guide «Пилот в банке» (#/practice/pilot): a criterion, a command and hints that open one
// by one; the days of the plan lead to its sections and do not give the solution away. A section opened by a link stops
// below the sticky header — in every guide and track, at every width.
// usage: node check-v118.js [folder for screenshots]
const { chromium } = require("playwright");
const shots = process.argv[2];
(async () => {
  const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${c ? "" : x}`);
  const base = "http://127.0.0.1:8765/", errors = [];
  const b = await chromium.launch();
  const open = async (w, hash, h = w <= 640 ? 844 : 900) => {
    const touch = w <= 640, p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch })).newPage();
    p.on("pageerror", e => errors.push(`${w} ${hash}: ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${hash}: ${m.text()}`); });
    await p.goto(base + hash); await p.waitForFunction(() => ["practice-title", "plan-week-title"].some(id => document.getElementById(id)?.offsetParent), null, { timeout: 15000 }); // the live site comes over the network
    await p.waitForTimeout(300); return p;
  };
  const go = async (p, hash) => { await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(120); };
  const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  // --- The guide: its sections, commands, criteria and hints
  const HINTS = { start: 0, how: 0, p1: 0, "p1-1": 1, "p1-2": 3, "p1-3": 3, "p1-4": 3, "p1-5": 3, "p1-6": 3, "p1-7": 2, p2: 0, "p2-1": 2, "p2-2": 2, "p2-3": 2, "p2-4": 2, compare: 0, last: 1, trouble: 0 };
  const GROUPS = { "p1-2": "TestPilot1Step2", "p1-3": "TestPilot1Step3", "p1-4": "TestPilot1Step4", "p1-5": "TestPilot1Step5", "p1-6": "TestPilot1Step6", "p1-7": "TestPilot1", "p2-1": "TestPilot2Step1", "p2-2": "TestPilot2Step2", "p2-3": "TestPilot2Step3" };
  for (const w of [390, 1440]) {
    const p = await open(w, "#/practice/pilot");
    const x = await p.evaluate(() => ({
      title: document.getElementById("practice-title").textContent, toc: [...document.querySelectorAll(".practice-guide-toc a")].map(a => a.getAttribute("href").split("/")[3]),
      sections: [...document.querySelectorAll(".practice-guide-section")].map(s => ({ id: s.id.replace("guide-", ""), hints: s.querySelectorAll(":scope > details.practice-hint").length, done: [...s.querySelectorAll(":scope > p")].filter(e => e.textContent.startsWith("Готово, когда: ")).length, code: s.querySelector(":scope > pre")?.textContent || "" })),
      opened: document.querySelectorAll("#view-practice details[open]").length, ticks: /`/.test(document.getElementById("view-practice").textContent), // folded hints too
      lists: ["p1", "p2", "compare"].map(id => document.querySelectorAll(`#guide-${id} > h4 + .practice-guide-list > li`).length).join()
    }));
    ok(`${w}: the guide has its sections and the contents lead to each`, x.title === "Пилот в банке: две возможности в чужом коде" && x.sections.map(s => s.id).join() === Object.keys(HINTS).join() && x.toc.join() === Object.keys(HINTS).join(), x.sections.map(s => s.id).join());
    ok(`${w}: hints per kata, all folded`, x.sections.every(s => s.hints === HINTS[s.id]) && x.opened === 0, JSON.stringify([x.opened, x.sections.map(s => [s.id, s.hints])]));
    ok(`${w}: each kata has one criterion`, x.sections.every(s => s.done === (/^p\d-\d$|^start$|^last$/.test(s.id) ? 1 : 0)), JSON.stringify(x.sections.map(s => [s.id, s.done])));
    ok(`${w}: each kata runs its own group of tests`, Object.entries(GROUPS).every(([id, group]) => x.sections.find(s => s.id === id).code.includes(`-run '${group}' ./test/integration/...`)) && /-count=3/.test(x.sections.find(s => s.id === "p1-6").code), JSON.stringify(x.sections.map(s => s.code)));
    ok(`${w}: no raw backticks, in the folded hints either`, !x.ticks);
    ok(`${w}: the rules of pilot 1, what is given in pilot 2 and what to tell are lists under their titles`, x.lists === "5,4,3", x.lists);
    await go(p, "#/practice/pilot/p1-5");
    const hints = p.locator("#guide-p1-5 details.practice-hint"), state = () => hints.evaluateAll(ds => ds.map(d => d.open).join());
    const names = await hints.locator("summary").allTextContents();
    ok(`${w}: the names of the hints tell how much they give away`, names.join("|") === "Подсказка 1 · где смотреть|Подсказка 2 · какой приём и почему|Подсказка 3 · решение словами", names.join("|"));
    await hints.nth(0).locator("summary").click(); const one = await state();
    await hints.nth(1).locator("summary").focus(); await p.keyboard.press("Enter"); const two = await state();
    ok(`${w}: hints open one at a time, by a click and from the keyboard`, one === "true,false,false" && two === "true,true,false", `${one} ${two}`);
    const fit = await p.evaluate(() => {
      const edge = (root, text) => { const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let node; while ((node = walk.nextNode())) { const i = node.textContent.indexOf(text); if (i >= 0) { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + text.length); return r.getBoundingClientRect().right; } } return Infinity; };
      const gap = s => { const pre = s.querySelector(":scope > pre"), next = pre && pre.nextElementSibling; return next && next.tagName === "P" ? next.getBoundingClientRect().top - pre.getBoundingClientRect().bottom : 99; };
      const sections = [...document.querySelectorAll(".practice-guide-section")];
      return { names: sections.filter(s => /^guide-p\d-\d$/.test(s.id) && /TestPilot/.test(s.textContent)).map(s => Math.round(edge(s.querySelector("pre"), "TestPilot1Step6".slice(0, 9)) - innerWidth)), gaps: Math.min(...sections.map(gap)), paragraphs: [...document.querySelectorAll(".practice-guide > p + p, .practice-guide-section > p + p")].map(e => e.getBoundingClientRect().top - e.previousElementSibling.getBoundingClientRect().bottom) };
    });
    ok(`${w}: the name of the group is on the screen without scrolling the command`, fit.names.length === 9 && fit.names.every(n => n < -60), fit.names.join());
    ok(`${w}: paragraphs and the criterion do not stick to what is above`, fit.gaps >= 8 && fit.paragraphs.length > 8 && Math.min(...fit.paragraphs) >= 8, JSON.stringify([fit.gaps, Math.min(...fit.paragraphs)]));
    ok(`${w}: no sideways scrolling with every hint open`, await p.evaluate(() => { document.querySelectorAll("#view-practice details").forEach(d => { d.open = true; }); return document.documentElement.scrollWidth <= document.documentElement.clientWidth; }));
    if (shots) { await go(p, "#/practice/pilot/p1-2"); await p.screenshot({ path: `${shots}/v118-kata-${w}.png` }); }
    await p.context().close();
  }

  // --- The plan: every task of week 11 leads to its section, and the texts do not give the solution away
  for (const w of [390, 1440]) {
    const p = await open(w, "#/plan/w11"), tasks = { "w11-mon-4": "start", "w11-mon-3": "p1-1", "w11-tue-2": "p1-2", "w11-tue-3": "p1-3", "w11-tue-4": "p1-4", "w11-wed-4": "p1-5", "w11-wed-5": "p1-6", "w11-wed-3": "p1-7", "w11-thu-5": "compare", "w11-thu-4": "p2-1", "w11-thu-6": "p2-2", "w11-fri-1": "p2-2", "w11-sat-6": "p2-3", "w11-sat-9": "p2-4", "w11-sat-7": "compare", "w11-sat-10": "last" };
    const links = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[id^="plan-task-w11-"]')].map(i => [i.id.slice(10), [...i.closest(".plan-task").querySelectorAll('a[href^="#/practice/pilot"]')].map(a => a.getAttribute("href").split("/")[3]).join()])));
    ok(`${w}: 17 tasks, each leads to its section`, Object.keys(links).length === 17 && Object.entries(tasks).every(([id, section]) => links[id] === section), JSON.stringify(links));
    const text = await p.evaluate(() => document.getElementById("view-plan").innerText);
    ok(`${w}: the week does not give the solution away`, !/request_hash|ищется после блокировки|ledger\.Post|txctx|ON CONFLICT/.test(text) && !/Справки пилота на сайте пока нет/.test(text), (text.match(/.{20}(request_hash|ищется после блокировки|ledger\.Post|txctx|ON CONFLICT).{20}/) || [""])[0]);
    const link = p.locator('#view-plan .plan-task a[href="#/practice/pilot/p1-6"]'); await link.scrollIntoViewIfNeeded(); const from = await p.evaluate(() => Math.round(scrollY));
    await link.click(); await p.waitForTimeout(350);
    const at = await p.evaluate(() => ({ hash: location.hash, focus: document.activeElement.id, top: Math.round(document.getElementById("guide-p1-6-title").getBoundingClientRect().top), head: getComputedStyle(document.querySelector("header")).position === "sticky" ? document.querySelector("header").getBoundingClientRect().bottom : 0 }));
    ok(`${w}: a link of a day opens the kata under the header, the heading has the focus`, at.hash === "#/practice/pilot/p1-6" && at.focus === "guide-p1-6-title" && at.top >= at.head && at.top < at.head + 40, JSON.stringify(at));
    await p.goBack(); await p.waitForTimeout(400);
    const back = await p.evaluate(() => [location.hash, Math.round(scrollY)]); ok(`${w}: Back returns to the same place of the week`, back[0].startsWith("#/plan/w11") && Math.abs(back[1] - from) <= 2, JSON.stringify([from, back]));
    await p.context().close();
  }
  {
    const p = await open(1440, "#/plan/w10");
    ok("week 10: the task on tests in Docker leads to «Если не запускается»", await p.locator('.plan-task:has(#plan-task-w10-thu-1) a[href="#/practice/pilot/trouble"]').count() === 1);
    await go(p, "#/practice/week/11");
    const week = () => p.evaluate(() => { const g = document.getElementById("practice-empty-guide"), e = document.getElementById("practice-empty"); return { shown: getComputedStyle(e).display !== "none", text: document.getElementById("practice-empty-text").textContent, guide: getComputedStyle(g).display === "none" ? "" : `${g.getAttribute("href")} ${g.textContent}`, plan: document.getElementById("practice-empty-plan").getAttribute("href") }; });
    let s = await week(); ok("the practice of week 11 leads to the guide", s.shown && s.text === "Практика этой недели — в справке." && s.guide === "#/practice/pilot Пилот в банке: две возможности в чужом коде" && s.plan === "#/plan/w11", JSON.stringify(s));
    await p.click("#practice-empty-guide"); await p.waitForTimeout(250); ok("and opens it", await p.evaluate(() => location.hash === "#/practice/pilot" && document.activeElement.id === "practice-title"));
    await go(p, "#/practice/week/12"); s = await week(); ok("another week without tasks says so, without the guide", s.shown && s.text === "На этой неделе нет задач практикума." && !s.guide && s.plan === "#/plan/w12", JSON.stringify(s));
    await go(p, "#/practice/week/5"); s = await week(); ok("a week with tasks has neither", !s.shown, JSON.stringify(s));
    await go(p, "#/practice/week/all"); ok("the list of guides has the pilot", await p.evaluate(() => [...document.querySelectorAll("#practice-guides a")].some(a => a.getAttribute("href") === "#/practice/pilot")));
    await p.context().close();
  }

  // --- A section opened by a link: below the header in every guide, track and section of the site. 768 — the header in two rows
  for (const [w, h] of [[390, 844], [768, 1024], [1440, 900]]) {
    let p = await open(w, "#/practice", h);
    const pages = await p.evaluate(() => [...Object.entries(GUIDES).flatMap(([id, g]) => g.sections.map(s => [`#/practice/${id}/${s.id}`, `guide-${s.id}-title`])), ...Object.entries(TRACKS).flatMap(([id, t]) => t.blocks.flatMap(bl => [[`#/practice/${id}/${bl.id}`, `guide-${bl.id}-title`], [`#/practice/${id}/${bl.steps.at(-1).id}`, `track-${bl.steps.at(-1).id}-title`]]))]);
    const bad = [], all = [...pages, ["#/plan/w11/thu", null], ["#/wiki/c52", null]];
    for (const [i, [hash, id]] of all.entries()) {
      if (i && i % 45 === 0) { await p.context().close(); p = await open(w, "#/practice", h); } // WebKit: 100 history records in 10 s per page
      await p.evaluate(x => { location.hash = x; }, hash);
      await (id ? p.waitForFunction(x => document.activeElement.id === x, id, { timeout: 5000 }).catch(() => bad.push(`${hash}: the heading has no focus`)) : p.waitForTimeout(300)); // hashchange comes as a task of its own
      const r = await p.evaluate(x => { const e = (x && document.getElementById(x)) || document.activeElement, head = document.querySelector("header"); const t = e.getBoundingClientRect(); return { top: Math.round(t.top), bottom: t.bottom, head: getComputedStyle(head).position === "sticky" ? Math.round(head.getBoundingClientRect().bottom) : 0, tag: e.tagName }; }, id);
      if (r.top < r.head || r.bottom > h) bad.push(`${hash} ${JSON.stringify(r)}`);
    }
    ok(`${w}: ${all.length} links, every heading is seen whole`, !bad.length, `${bad.length}: ${bad.slice(0, 4).join(" | ")}`);
    await p.context().close();
  }
  {
    const bad = [];
    for (const w of [320, 390, 768, 1440]) { const p = await open(w, "#/practice/pilot"); for (const h of ["#/practice/pilot/p2-3", "#/practice/week/11", "#/plan/w11"]) { await go(p, h); await p.waitForTimeout(200); const o = await overflow(p); if (o > 0) bad.push(`${w} ${h} ${o}`); } await p.context().close(); }
    ok("no sideways scrolling at 320, 390, 768 and 1440", !bad.length, bad.join(" | "));
  }
  ok("no console or page errors", !errors.length, errors.slice(0, 5).join(" | "));
  await b.close();
  console.log(res.join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
})();
