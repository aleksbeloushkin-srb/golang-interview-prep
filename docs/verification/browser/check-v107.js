// v107: тема «Итераторы» в неделе 4 — справка #/practice/iterators (8 разделов, 7 вопросов с закрытым ответом,
// 3 файла), задачи W4-5 и W4-6 (Go 1.24 и 1.23), пункты w4-wed-5, w4-sat-8, w4-sat-9 по желанию, минуты недели 4
// (ср 105, сб 270, «~11 ч 15 мин»), c37 среди новых карточек недели 4; Д2.4 обязательна (чт недели 7 — 110,
// «~11 ч 35 мин»), w6-thu-4 ведёт на раздел про iter.Pull.
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const TASKS = [["p-iterseq", "W4-5", "1.24", "w4/sat"], ["p-mergeseq", "W4-6", "1.23", "w4/sat"]];
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  for (const w of [1280, 390, 320]) {
    const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });
    // Wednesday of week 4 with the default start 07.12.2026.
    await p.clock.setFixedTime(new Date("2026-12-30T10:00:00+01:00"));

    // Guide.
    await p.goto(base + "#/practice/iterators"); await p.waitForSelector("#practice-title");
    const g = await p.evaluate(() => ({
      title: document.getElementById("practice-title").textContent,
      sections: [...document.querySelectorAll(".practice-guide-section")].map(s => s.id),
      files: [...document.querySelectorAll(".practice-guide-file h4")].map(h => h.textContent),
      qa: document.querySelectorAll(".practice-guide-qa details").length,
      open: document.querySelectorAll(".practice-guide-qa details[open]").length,
      rows: document.querySelectorAll(".practice-guide-section table tr, .practice-guide-section .practice-guide-rows > *").length,
      external: [...document.querySelectorAll('.practice-guide-section a[href^="http"]')].map(a => [a.target, a.rel]),
      overflow: document.documentElement.scrollWidth - innerWidth
    }));
    ok(`${w}: guide — title, 8 sections, 7 questions with closed answers, no overflow`, g.title === "Итераторы: range по функции, iter.Seq, slices и maps" && g.sections.length === 8 && g.qa === 7 && g.open === 0 && g.overflow <= 0, JSON.stringify({ ...g, external: g.external.length }));
    ok(`${w}: guide — files seq.go, stop.go, pull.go`, ["seq.go", "stop.go", "pull.go"].every(f => g.files.some(h => h.includes(f))) && g.files.length === 3, JSON.stringify(g.files));
    ok(`${w}: guide — external links open in a new tab with noopener`, g.external.length >= 10 && g.external.every(([t, r]) => t === "_blank" && /noopener/.test(r)), JSON.stringify(g.external.slice(0, 3)));
    await p.click(".practice-guide-qa summary >> nth=1");
    const q = await p.evaluate(() => { const d = document.querySelectorAll(".practice-guide-qa details")[1]; return { open: d.open, text: d.innerText, en: !!d.querySelector('p[lang="en"]') }; });
    ok(`${w}: guide — a question opens with the Russian and English answer`, q.open && /yield/.test(q.text) && q.en, JSON.stringify(q).slice(0, 200));
    await p.goto(base + "#/practice/iterators/pull"); await p.waitForTimeout(300);
    const pull = await p.evaluate(() => ({ focus: document.activeElement && document.activeElement.textContent, top: document.activeElement && Math.round(document.activeElement.getBoundingClientRect().top) }));
    ok(`${w}: guide — #/practice/iterators/pull focuses the section «iter.Pull»`, /iter\.Pull/.test(pull.focus || "") && pull.top >= 0, JSON.stringify(pull));

    // Practice index and the two tasks.
    await p.goto(base + "#/practice"); await p.waitForSelector(".practice-index-item");
    const idx = await p.evaluate(() => {
      const week4 = [...document.querySelectorAll(".practice-week")].find(s => s.querySelector("h3").textContent === "Неделя 4");
      return { items: document.querySelectorAll(".practice-index-item").length, week4: week4 ? [...week4.querySelectorAll(".practice-index-item strong")].map(s => s.textContent.split(".")[0]) : [], overflow: document.documentElement.scrollWidth - innerWidth };
    });
    ok(`${w}: practice index — 56 tasks, week 4 is W4-1…W4-6`, idx.items === 56 && idx.week4.join() === "W4-1,W4-2, W4-3,W4-4,W4-5,W4-6", JSON.stringify(idx));
    for (const [id, code, go, day] of TASKS) {
      await p.goto(base + `#/practice/${id}`); await p.waitForSelector("#practice-title");
      const t = await p.evaluate(() => ({
        title: document.getElementById("practice-title").textContent,
        text: document.getElementById("view-practice").innerText,
        plan: [...document.querySelectorAll('a[href^="#/plan/"]')].map(a => a.getAttribute("href")),
        files: document.querySelectorAll("#view-practice pre").length,
        tts: document.querySelectorAll(".tts-play").length,
        overflow: document.documentElement.scrollWidth - innerWidth
      }));
      ok(`${w}: ${id} — ${code}, «Нужен Go ${go} или новее», plan day ${day}, 🔊, no overflow`, t.title.startsWith(`${code}.`) && t.text.includes(`Нужен Go ${go} или новее`) && t.plan.some(h => h.startsWith(`#/plan/${day}`)) && t.tts >= 1 && t.overflow <= 0, JSON.stringify({ ...t, text: undefined }));
    }

    // Plan days.
    const day = async (week, key) => {
      await p.goto(base + `#/plan/${week}/${key}`); await p.waitForSelector("#plan-week-title"); await p.waitForTimeout(150);
      return p.evaluate(k => {
        const s = [...document.querySelectorAll("section.plan-day")].find(x => x.querySelector("h3").id.includes(`-${k}-`) || x.id.endsWith(`-${k}`));
        if (!s) return null;
        const items = [...s.querySelectorAll("li.plan-task")].map(li => ({ id: (li.querySelector('input[id^="plan-task-"]') || { id: "" }).id.slice(10), optional: li.classList.contains("is-optional"), accept: !!li.querySelector(".plan-accept"), links: [...li.querySelectorAll("a")].map(a => a.getAttribute("href")), tts: li.querySelectorAll(".tts-play").length }));
        return { h: s.querySelector("h3").textContent, items, week: document.getElementById("plan-week-title").textContent, text: document.getElementById("view-plan").innerText, overflow: document.documentElement.scrollWidth - innerWidth };
      }, key);
    };
    const item = (d, id) => (d && d.items.find(x => x.id === id)) || {};
    const wed = await day("w4", "wed");
    const wed5 = item(wed, "w4-wed-5");
    ok(`${w}: w4 — title with «итераторы»`, wed && /generics, итераторы, тесты/.test(wed.week), wed && wed.week);
    ok(`${w}: w4 wed — 105 мин, w4-wed-5 after w4-wed-2, required, criterion, guide and c37, 🔊`, wed && wed.h.includes("105 мин") && wed.items.map(x => x.id).join().includes("w4-wed-2,w4-wed-5,w4-wed-3") && !wed5.optional && wed5.accept && wed5.links.includes("#/practice/iterators") && wed5.links.includes("#/cards/c37") && wed5.tts >= 1, JSON.stringify(wed5));
    const sat = await day("w4", "sat");
    const sat8 = item(sat, "w4-sat-8"), sat9 = item(sat, "w4-sat-9");
    ok(`${w}: w4 sat — 270 мин, w4-sat-8 and w4-sat-9 after w4-sat-1`, sat && sat.h.includes("270 мин") && sat.items.map(x => x.id).join().startsWith("w4-sat-1,w4-sat-8,w4-sat-9,"), sat && sat.items.map(x => x.id).join());
    ok(`${w}: w4-sat-8 — required, criterion, W4-5 and the guide, 🔊`, !sat8.optional && sat8.accept && sat8.links.includes("#/practice/p-iterseq") && sat8.links.includes("#/practice/iterators") && sat8.tts >= 1, JSON.stringify(sat8));
    ok(`${w}: w4-sat-9 — optional, W4-6 and the section on iter.Pull`, sat9.optional && sat9.links.includes("#/practice/p-mergeseq") && sat9.links.includes("#/practice/iterators/pull"), JSON.stringify(sat9));
    await p.goto(base + "#/plan/w4"); await p.waitForSelector("#plan-week-title");
    ok(`${w}: w4 is ~11 ч 15 мин`, (await p.evaluate(() => document.getElementById("view-plan").innerText)).includes("~11 ч 15 мин"), "");
    const thu7 = await day("w7", "thu");
    const d24 = item(thu7, "w7-thu-3");
    ok(`${w}: w7 thu — 110 мин, Д2.4 required with a criterion and the guide`, thu7 && thu7.h.includes("110 мин") && !d24.optional && d24.accept && d24.links.includes("#/practice/track-data/d2-4") && d24.links.includes("#/practice/iterators"), JSON.stringify(d24));
    await p.goto(base + "#/plan/w7"); await p.waitForSelector("#plan-week-title");
    ok(`${w}: w7 is ~11 ч 35 мин`, (await p.evaluate(() => document.getElementById("view-plan").innerText)).includes("~11 ч 35 мин"), "");
    const thu6 = await day("w6", "thu");
    ok(`${w}: w6-thu-4 — Deep Dive links the section on iter.Pull`, item(thu6, "w6-thu-4").links?.includes("#/practice/iterators/pull"), JSON.stringify(item(thu6, "w6-thu-4").links));
    ok(`${w}: plan pages — no horizontal overflow`, [wed, sat, thu7, thu6].every(d => d && d.overflow <= 0), "");

    // The data track: Д2.4 is not optional any more.
    await p.goto(base + "#/practice/track-data/d2-4"); await p.waitForSelector("#practice-title"); await p.waitForTimeout(200);
    const step = await p.evaluate(() => { const li = document.getElementById("track-d2-4"); return li ? { text: li.innerText, links: [...li.querySelectorAll("a")].map(a => a.getAttribute("href")) } : null; });
    ok(`${w}: Д2.4 — not optional, links the guide, «итератор делает return»`, step && !/по желанию/.test(step.text) && step.links.includes("#/practice/iterators") && /итератор делает return/.test(step.text), JSON.stringify(step && { ...step, text: step.text.slice(0, 160) }));

    // New cards of week 4 for the cards session.
    const cards = await p.evaluate(() => reviewWeekCards({}).map(c => c.id));
    ok(`${w}: c37 is among the new cards of week 4`, cards.includes("c37"), cards.join());
  }
  ok("no console errors", errors.length === 0, errors.join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
