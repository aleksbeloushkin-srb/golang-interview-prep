// v104: трек «Данные в Go» — страница #/practice/track-data (5 блоков, 16 шагов), у каты на раннере — задача и
// «✅ задача решена», у кат на PostgreSQL — справка с файлами; 11 задач практикума W6-8…W9-6 с меткой трека;
// справки «database/sql за 10 минут», «10 практик» и «Каты на PostgreSQL»; пятница недели 6; минуты недель 6 и 7.
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const TASKS = [["p-querytimeout", "W6-8", "d3-1"], ["p-getaccount", "W6-9", "d1-1"], ["p-nullcols", "W6-10", "d1-2"], ["p-midrows", "W7-4", "d2-1"], ["p-earlyreturn", "W7-5", "d2-2"], ["p-rowsiter", "W7-6", "d2-4"], ["p-withtx", "W8-5", "d4-1"], ["p-retrytx", "W8-6", "d4-2"], ["p-emptylist", "W8-7", "d1-3"], ["p-outboxsql", "W9-5", "d5-1"], ["p-detached", "W9-6", "d3-2"]];
const LABELS = "Д1.1,Д1.2,Д1.3,Д2.1,Д2.2,Д2.3,Д2.4,Д3.1,Д3.2,Д4.1,Д4.2,Д5.1,Д5.2,Д5.3,Д5.4,Д5.5";
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  for (const w of [1280, 390, 320]) {
    const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });
    await p.clock.setFixedTime(new Date("2026-12-03T10:00:00+01:00"));
    await p.goto(base + "#/practice"); await p.waitForSelector(".practice-index-item");
    await p.evaluate(() => localStorage.setItem("go_prep_practice_v1", JSON.stringify({ "p-getaccount": { passedAt: "2026-12-03T09:00:00Z" } })));

    // Track page.
    await p.goto(base + "#/practice/track-data"); await p.waitForSelector("#practice-title"); await p.reload(); await p.waitForSelector("#practice-title");
    const tr = await p.evaluate(() => ({
      title: document.getElementById("practice-title").textContent,
      blocks: document.querySelectorAll(".practice-track .practice-guide-section").length,
      labels: [...document.querySelectorAll(".track-step .track-label")].map(e => e.textContent),
      summary: document.querySelector(".practice-track .accent-text").textContent,
      solved: [...document.querySelectorAll(".track-step")].filter(li => /задача решена/.test(li.querySelector("h4").textContent)).map(li => li.id),
      links: [...new Set([...document.querySelectorAll(".track-step a")].map(a => a.getAttribute("href")))],
      oral: (document.querySelector("#track-d5-5 .track-when") || {}).textContent || "",
      overflow: document.documentElement.scrollWidth - innerWidth
    }));
    ok(`${w}: track — title, 5 blocks, 16 steps Д1.1…Д5.5`, tr.title === "Трек: данные в Go" && tr.blocks === 5 && tr.labels.join() === LABELS, `${tr.title} ${tr.blocks} ${tr.labels.join()}`);
    ok(`${w}: track — every runner kata links its task, PostgreSQL katas their guide section`, TASKS.every(([id]) => tr.links.includes(`#/practice/${id}`)) && ["keyset", "outboxbatch", "lease"].every(s => tr.links.includes(`#/practice/data-pg/${s}`)) && tr.links.includes("#/practice/p-dlq"), JSON.stringify(tr.links));
    ok(`${w}: track — solved task on its step, 11 steps with a task`, tr.solved.join() === "track-d1-1" && /С задачей практикума — 11, решено 1/.test(tr.summary), `${tr.solved} | ${tr.summary}`);
    ok(`${w}: track — Д5.5 is oral`, /устно/.test(tr.oral), tr.oral);
    ok(`${w}: track — no horizontal overflow`, tr.overflow <= 0, tr.overflow);

    // Practice index.
    await p.goto(base + "#/practice"); await p.waitForSelector(".practice-index-item");
    const idx = await p.evaluate(() => ({
      items: document.querySelectorAll(".practice-index-item").length,
      tags: Object.fromEntries([...document.querySelectorAll(".practice-index-item")].map(li => [li.querySelector("strong").textContent.replace(/^✅ /, "").split(".")[0], (li.querySelector(".practice-index-track") || {}).textContent || ""])),
      buttons: [...document.querySelectorAll(".section-top a.btn")].map(a => a.getAttribute("href")),
      overflow: document.documentElement.scrollWidth - innerWidth
    }));
    const labels = { "d1-1": "Д1.1", "d1-2": "Д1.2", "d1-3": "Д1.3", "d2-1": "Д2.1", "d2-2": "Д2.2", "d2-4": "Д2.4", "d3-1": "Д3.1", "d3-2": "Д3.2", "d4-1": "Д4.1", "d4-2": "Д4.2", "d5-1": "Д5.1" };
    ok(`${w}: practice index — 56 tasks, data tasks tagged with their kata`, idx.items === 56 && TASKS.every(([, code, step]) => idx.tags[code] === `Трек: данные в Go · ${labels[step]}`), JSON.stringify(TASKS.map(([, c]) => [c, idx.tags[c]])));
    ok(`${w}: practice index — a button to the data track`, idx.buttons.includes("#/practice/track-data"), JSON.stringify(idx.buttons));
    ok(`${w}: practice index — no horizontal overflow`, idx.overflow <= 0, idx.overflow);

    // Task pages.
    for (const [id, code, step] of TASKS) {
      await p.goto(base + `#/practice/${id}`); await p.waitForSelector("#practice-title");
      const t = await p.evaluate(() => ({ title: document.getElementById("practice-title").textContent, kata: [...document.querySelectorAll(".track-variation a")].map(a => a.getAttribute("href")), plan: document.querySelectorAll('a[href^="#/plan/"]').length, tts: document.querySelectorAll(".tts-play").length, overflow: document.documentElement.scrollWidth - innerWidth }));
      ok(`${w}: ${id} — ${code}, its kata, plan day, 🔊, no overflow`, t.title.startsWith(`${code}.`) && t.kata.includes(`#/practice/track-data/${step}`) && t.plan >= 1 && t.tts >= 1 && t.overflow <= 0, JSON.stringify(t));
    }

    // Guides.
    for (const [id, sections] of [["data-sql", 10], ["data-practices", 10], ["data-pg", 4]]) {
      await p.goto(base + `#/practice/${id}`); await p.waitForSelector("#practice-title");
      const g = await p.evaluate(() => ({ sections: document.querySelectorAll(".practice-guide-section").length, files: document.querySelectorAll(".practice-guide-file h4").length, overflow: document.documentElement.scrollWidth - innerWidth }));
      ok(`${w}: guide ${id} — ${sections} sections, no overflow`, g.sections === sections && g.overflow <= 0, JSON.stringify(g));
      if (id === "data-pg") ok(`${w}: data-pg — three katas with starter, test and compose.yaml`, g.files === 9, g.files);
    }

    // Plan days and minutes.
    for (const [week, key, minutes, ids, steps] of [
      ["w6", "mon", 115, ["w6-mon-4", "w6-mon-5"], ["d3-1"]],
      ["w6", "fri", 35, ["w6-fri-1", "w6-fri-2", "w6-fri-3"], ["d1-1", "d1-2"]],
      ["w7", "wed", 120, ["w7-wed-4", "w7-wed-5"], ["d2-1", "d2-2"]],
      ["w7", "thu", 110, ["w7-thu-3"], ["d2-4"]], // v107: Д2.4 is required
      ["w8", "mon", 90, ["w8-mon-3", "w8-mon-4"], ["d4-1", "d4-2"]],
      ["w8", "thu", 90, ["w8-thu-5", "w8-thu-6"], ["d2-3", "d1-3"]],
      ["w9", "mon", 90, ["w9-mon-4", "w9-mon-5"], ["d5-1", "d5-2"]],
      ["w9", "tue", 90, ["w9-tue-4", "w9-tue-5"], ["d5-3", "d3-2"]],
      ["w9", "thu", 90, ["w9-thu-7"], ["d5-5"]],
      ["w9", "sat", 180, ["w9-sat-12", "w9-sat-9"], ["d5-4"]]
    ]) {
      await p.goto(base + `#/plan/${week}/${key}`); await p.waitForSelector("#plan-week-title"); await p.waitForTimeout(150);
      const d = await p.evaluate(k => {
        const s = [...document.querySelectorAll("section.plan-day")].find(x => x.querySelector("h3").id.includes(`-${k}-`) || x.id.endsWith(`-${k}`));
        return s ? { h: s.querySelector("h3").textContent, ids: [...s.querySelectorAll('input[id^="plan-task-"]')].map(i => i.id.slice(10)), links: [...s.querySelectorAll("a")].map(a => a.getAttribute("href")), noAccept: [...s.querySelectorAll("li.plan-task")].filter(li => !li.classList.contains("is-optional") && !li.querySelector(".plan-accept")).length } : null;
      }, key);
      ok(`${w}: ${week} ${key} — ${minutes} мин, ${ids.join(", ")}, every required item has a criterion`, d && d.h.includes(`${minutes} мин`) && ids.every(id => d.ids.includes(id)) && steps.every(s => d.links.includes(`#/practice/track-data/${s}`)) && d.noAccept === 0, JSON.stringify(d && { h: d.h, ids: d.ids, noAccept: d.noAccept }));
    }
    for (const [week, hours] of [["w6", "~11 ч 25 мин"], ["w7", "~11 ч 35 мин"]]) {
      await p.goto(base + `#/plan/${week}`); await p.waitForSelector("#plan-week-title");
      ok(`${w}: ${week} is ${hours}`, (await p.evaluate(() => document.getElementById("view-plan").innerText)).includes(hours), "");
    }
  }
  ok("no console errors", errors.length === 0, errors.join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
