// v102: программа 17 недель. Старая неделя 8 разделена на 8 (транзакции, идемпотентность, сверка W8-3) и 9 (outbox,
// Kafka, DLQ W9-3, LC 23, справка «Kafka на собеседовании»); неделя 11 — пилот в банке; старые 9–15 — недели 10, 12–17.
// Старт по умолчанию 07.12.2026, конец 04.04.2027. Коды практикума W9-1, W9-2, W13-1.
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  const week = p => p.evaluate(() => ({
    title: document.getElementById("plan-week-title").textContent,
    chips: document.querySelectorAll(".plan-chip").length,
    days: [...document.querySelectorAll("section.plan-day")].map(s => [s.querySelector("h3").textContent, [...s.querySelectorAll('input[id^="plan-task-"]')].map(i => i.id.slice(10))]),
    noAccept: [...document.querySelectorAll("li.plan-task")].filter(li => !li.classList.contains("is-optional") && !li.querySelector(".plan-accept")).map(li => li.querySelector("input").id),
    links: [...new Set([...document.querySelectorAll(".plan-day a")].map(a => a.getAttribute("href")))],
    talks: document.querySelectorAll(".plan-talk").length,
    text: document.getElementById("view-plan").innerText,
    overflow: document.documentElement.scrollWidth - innerWidth
  }));
  const layout = w => w.days.map(([h, ids]) => `${h.split(" · ")[0]} ${h.split(" · ")[2]}: ${ids.join(",")}`).join(" | ");

  for (const w of [1280, 390, 320]) {
    const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });
    await p.clock.setFixedTime(new Date("2026-12-01T10:00:00+01:00")); // before the default start: dates from 07.12

    await p.goto(base + "#/plan/w8"); await p.waitForSelector("#plan-task-w8-sat-7");
    let x = await week(p);
    ok(`${w}: 17 week chips`, x.chips === 17, x.chips);
    ok(`${w}: week 8 — transactions and idempotency, 25.01–31.01`, x.title === "Неделя 8. Проект II-а: транзакции и идемпотентность" && x.days[0][0].includes("25.01"), x.title);
    ok(`${w}: week 8 by days`, layout(x) === "Пн 90 мин: w8-mon-1,w8-mon-3,w8-mon-4 | Вт 90 мин: w8-tue-1,w8-tue-2 | Ср 90 мин: w8-sat-1,w8-sat-2 | Чт 90 мин: w8-sat-4,w8-thu-5,w8-thu-6 | Пт 45 мин: w8-mon-2 | Сб 180 мин: w8-sat-7,w8-sat-3,w8-sat-5,w8-sat-8,w8-sat-9,w8-sat-10", layout(x));
    ok(`${w}: week 8 — W8-3 and the double spending talk, no outbox or Kafka`, ["#/practice/p-reconcile", "#/practice/p-transfers", "#/practice/p-idempotency"].every(h => x.links.includes(h)) && !x.links.includes("#/practice/p-outbox") && /double spending/.test(x.text) && !/Why outbox/.test(x.text), JSON.stringify(x.links));
    ok(`${w}: week 8 — every required task has «Готово, когда»`, x.noAccept.length === 0, x.noAccept.join());
    ok(`${w}: week 8 — no horizontal overflow`, x.overflow <= 0, x.overflow);

    await p.goto(base + "#/plan/w9"); await p.waitForSelector("#plan-task-w9-sat-9");
    x = await week(p);
    ok(`${w}: week 9 — outbox → Kafka, 01.02–07.02`, x.title === "Неделя 9. Проект II-б: outbox → Kafka" && x.days[0][0].includes("01.02"), x.title);
    ok(`${w}: week 9 by days`, layout(x) === "Пн 90 мин: w9-mon-3,w9-mon-4,w9-mon-5 | Вт 90 мин: w9-tue-3,w9-tue-4,w9-tue-5 | Ср 90 мин: w9-wed-4,w9-wed-5 | Чт 90 мин: w9-thu-6,w9-thu-5,w9-thu-7 | Пт 45 мин: w9-fri-1 | Сб 180 мин: w9-sat-9,w9-sat-7,w9-sat-10,w9-sat-11,w9-sat-12,w9-sat-8", layout(x));
    ok(`${w}: week 9 — W9-1, W9-2, W9-3, the Kafka guide and LC 23`, ["#/practice/p-outbox", "#/practice/p-fanout", "#/practice/p-dlq", "#/practice/kafka-interview", "https://leetcode.com/problems/merge-k-sorted-lists/"].every(h => x.links.includes(h)), JSON.stringify(x.links));
    ok(`${w}: week 9 — every required task has «Готово, когда»`, x.noAccept.length === 0, x.noAccept.join());
    ok(`${w}: week 9 — no horizontal overflow`, x.overflow <= 0, x.overflow);

    await p.goto(base + "#/plan/w11"); await p.waitForSelector("#plan-task-w11-mon-3");
    x = await week(p);
    ok(`${w}: week 11 — the bank pilot, 15.02–21.02`, x.title === "Неделя 11. Пилот в банке: изменение в чужом коде" && x.days[0][0].includes("15.02"), x.title);
    ok(`${w}: week 11 by days, 660 minutes`, layout(x) === "Пн 90 мин: w11-mon-4,w11-mon-3 | Вт 90 мин: w11-tue-2,w11-tue-3,w11-tue-4 | Ср 90 мин: w11-wed-4,w11-wed-5,w11-wed-3 | Чт 90 мин: w11-thu-5,w11-thu-4,w11-thu-6 | Пт 60 мин: w11-fri-1 | Сб 240 мин: w11-sat-6,w11-sat-9,w11-sat-7,w11-sat-8,w11-sat-10", layout(x));
    ok(`${w}: week 11 — the bank repository, two talks, no server check`, x.links.includes("https://github.com/aleksbeloushkin-srb/pinkponies-bank") && !x.links.some(h => h.startsWith("#/practice/p-")) && x.talks === 2 && /только локально/.test(x.text), JSON.stringify(x.links));
    ok(`${w}: week 11 — every task has «Готово, когда»`, x.noAccept.length === 0, x.noAccept.join());

    for (const [id, title, date] of [["w10", "Неделя 10. Проект III: gRPC, тесты, бенчмарки", "08.02"], ["w12", "Неделя 12. Проект IV: production-readiness, CV", "22.02"], ["w17", "Неделя 17. Моки и пик откликов", "29.03"]]) {
      await p.goto(base + `#/plan/${id}`); await p.waitForSelector(`#plan-task-${id}-mon-1`);
      x = await week(p);
      ok(`${w}: ${id} — ${title.split(". ")[1]}, from ${date}`, x.title === title && x.days[0][0].includes(date), `${x.title} | ${x.days[0][0]}`);
    }

    await p.goto(base + "#/practice"); await p.waitForSelector(".practice-index-item");
    const idx = await p.evaluate(() => ({ text: document.getElementById("view-practice").innerText, weeks: [...document.querySelectorAll(".practice-week h3")].map(h => h.textContent) }));
    ok(`${w}: practice index — W8-3 in week 8, W9-1…W9-3 in week 9, W13-1 in week 13`, ["W8-3. Сверка ledger", "W9-1.", "W9-2.", "W9-3. Потребитель с DLQ", "W13-1."].every(s => idx.text.includes(s)) && !/W11-1/.test(idx.text) && idx.weeks.join() === "Неделя 1,Неделя 2,Неделя 3,Неделя 4,Неделя 5,Неделя 6,Неделя 7,Неделя 8,Неделя 9,Неделя 10,Неделя 13", idx.weeks.join());
    for (const [id, code, plan] of [["p-reconcile", "W8-3", "#/plan/w8"], ["p-dlq", "W9-3", "#/plan/w9"], ["p-outbox", "W9-1", "#/plan/w9"], ["p-tee", "W13-1", "#/plan/w13"]]) {
      await p.goto(base + `#/practice/${id}`); await p.waitForSelector("#practice-title");
      const t = await p.evaluate(() => ({ title: document.getElementById("practice-title").textContent, plan: [...document.querySelectorAll('a[href^="#/plan/"]')].map(a => a.getAttribute("href")), overflow: document.documentElement.scrollWidth - innerWidth }));
      ok(`${w}: ${id} is ${code}, linked to ${plan}`, t.title.startsWith(`${code}.`) && t.plan.some(h => h.startsWith(plan + "/") || h === plan), JSON.stringify(t));
      ok(`${w}: ${id} — no horizontal overflow`, t.overflow <= 0, t.overflow);
    }

    await p.goto(base + "#/practice/kafka-interview"); await p.waitForSelector("#practice-title");
    const g = await p.evaluate(() => ({
      title: document.getElementById("practice-title").textContent,
      sections: document.querySelectorAll(".practice-guide-section").length,
      qa: document.querySelectorAll(".practice-guide-qa details").length,
      open: document.querySelectorAll(".practice-guide-qa details[open]").length,
      links: [...document.querySelectorAll(".practice-guide-links a")].map(a => a.href),
      overflow: document.documentElement.scrollWidth - innerWidth
    }));
    ok(`${w}: Kafka guide — 3 sections, 10 questions, answers closed`, g.title === "Kafka на собеседовании: 10 вопросов" && g.sections === 3 && g.qa === 10 && g.open === 0, JSON.stringify(g));
    ok(`${w}: Kafka guide — 8 links to kafka.apache.org pages that open without the JS redirect`, g.links.length === 8 && g.links.every(u => /^https:\/\/kafka\.apache\.org\/(\d+\/(design|configuration)\/|intro\/)/.test(u)), g.links.join(" "));
    ok(`${w}: Kafka guide — no horizontal overflow`, g.overflow <= 0, g.overflow);
    await p.click(".practice-guide-qa summary >> nth=0");
    const first = await p.evaluate(() => { const d = document.querySelector(".practice-guide-qa details"); return { open: d.open, text: d.innerText, en: !!d.querySelector('p[lang="en"]'), code: d.querySelectorAll("code").length }; });
    ok(`${w}: Kafka guide — a question opens the point and the answer aloud`, first.open && /Только внутри партиции/.test(first.text) && /Answer: Only within a partition/.test(first.text) && first.en && first.code >= 1, JSON.stringify(first).slice(0, 200));

    await p.goto(base + "#/practice/go-prep"); await p.waitForSelector("#practice-title");
    const tree = await p.evaluate(() => [...document.querySelectorAll("pre")].map(e => e.textContent).find(t => t.startsWith("go-prep/")) || "");
    ok(`${w}: go-prep tree — week8 holds reconcile, week9 outbox, fanout and dlq, week13 tee`, /├── week8\/\n(│   .*\n)*│   [├└]── reconcile\/\s+← W8-3/.test(tree) && /├── week9\/\n│   ├── outbox\/\s+← W9-1\n│   ├── fanout\/\s+← W9-2\n│   [├└]── dlq\/\s+← W9-3/.test(tree) && /└── week13\/\n    └── tee\/\s+← W13-1/.test(tree), tree.slice(-400));
  }

  // Calendar: 17 weeks from 07.12.2026 to 04.04.2027.
  const p = await (await b.newContext({ viewport: { width: 390, height: 900 } })).newPage();
  p.on("pageerror", e => errors.push(`cal ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`cal ${m.text()}`); });
  for (const [time, want] of [["2026-12-07T09:00:00+01:00", /неделя 1 · пн 07\.12/], ["2027-02-17T09:00:00+01:00", /неделя 11 · ср 17\.02/], ["2027-04-03T09:00:00+02:00", /неделя 17 · сб 03\.04/]]) {
    await p.clock.setFixedTime(new Date(time));
    await p.goto(base + "#/plan"); await p.waitForSelector("#plan-week-title"); await p.reload(); await p.waitForSelector("#plan-week-title");
    const t = await p.textContent("#plan-today-card");
    ok(`calendar ${time.slice(0, 10)}: ${want.source.replace(/\\/g, "")}`, want.test(t), t.trim().slice(0, 120));
  }
  await p.clock.setFixedTime(new Date("2027-04-05T09:00:00+02:00"));
  await p.reload(); await p.waitForSelector("#plan-week-title");
  // D1: календарь закончился — в строке остаток обязательных задач, а не «недели позади».
  ok("after 04.04.2027 the calendar is over: what is left", /^Осталось \d+ обязательн/.test(await p.textContent("#plan-today")), (await p.textContent("#plan-today")).trim());

  ok("no console errors", errors.length === 0, errors.join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
