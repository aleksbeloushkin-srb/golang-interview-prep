// v103: трек sync — страница #/practice/track-sync (7 блоков, С1–С8, С8+, В1–В4), у каты — ссылка на задачу и
// «✅ задача решена»; восемь задач практикума W5-6…W5-9, W6-7, W8-4, W9-4, W10-1 с меткой трека в оглавлении;
// пункты плана недель 5, 6, 8, 9, 10 и минуты дней; карточка c74; дерево go-prep.
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const TASKS = [["p-peak", "W5-6", "s1-1"], ["p-registry", "W5-7", "s1-2"], ["p-rwcache", "W5-8", "s2-1"], ["p-lazyload", "W5-9", "s2-2"], ["p-condqueue", "W6-7", "s3-1"], ["p-quotebook", "W8-4", "s4-1"], ["p-poolbuf", "W9-4", "s5-1"], ["p-singleflight", "W10-1", "s6-1"]];
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  for (const w of [1280, 390, 320]) {
    const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });
    await p.clock.setFixedTime(new Date("2026-12-02T10:00:00+01:00"));
    await p.goto(base + "#/practice"); await p.waitForSelector(".practice-index-item");
    await p.evaluate(() => localStorage.setItem("go_prep_practice_v1", JSON.stringify({ "p-peak": { passedAt: "2026-12-02T09:00:00Z" } })));

    // Track page.
    await p.goto(base + "#/practice/track-sync"); await p.waitForSelector("#practice-title"); await p.reload(); await p.waitForSelector("#practice-title");
    const tr = await p.evaluate(() => ({
      title: document.getElementById("practice-title").textContent,
      blocks: document.querySelectorAll(".practice-track .practice-guide-section").length,
      labels: [...document.querySelectorAll(".track-step .track-label")].map(e => e.textContent),
      summary: document.querySelector(".practice-track .accent-text").textContent,
      solved: [...document.querySelectorAll(".track-step")].filter(li => /задача решена/.test(li.querySelector("h4").textContent)).map(li => li.id),
      taskLinks: [...document.querySelectorAll('.track-step a[href^="#/practice/p-"]')].map(a => a.getAttribute("href")),
      review: document.querySelectorAll(".track-step .track-review").length,
      overflow: document.documentElement.scrollWidth - innerWidth
    }));
    ok(`${w}: track page — title, 7 blocks, 13 steps С1…С8, С8+, В1…В4`, tr.title === "Трек: sync" && tr.blocks === 7 && tr.labels.join() === "С1,С2,С3,С4,С5,С6,С7,С8,С8+,В1,В2,В3,В4", `${tr.title} ${tr.blocks} ${tr.labels.join()}`);
    ok(`${w}: track page — every kata links its practice task`, TASKS.every(([id]) => tr.taskLinks.includes(`#/practice/${id}`)), JSON.stringify(tr.taskLinks));
    ok(`${w}: track page — solved task shows on its step and in the summary`, tr.solved.join() === "track-s1-1" && /С задачей практикума — 8, решено 1/.test(tr.summary), `${tr.solved} | ${tr.summary}`);
    ok(`${w}: track page — variations carry the wrong code to review`, tr.review >= 4, tr.review);
    ok(`${w}: track page — no horizontal overflow`, tr.overflow <= 0, tr.overflow);

    // Practice index: by weeks, with the track tag.
    await p.goto(base + "#/practice"); await p.waitForSelector(".practice-index-item");
    const idx = await p.evaluate(() => ({
      weeks: [...document.querySelectorAll(".practice-week h3")].map(h => h.textContent),
      items: document.querySelectorAll(".practice-index-item").length,
      tags: Object.fromEntries([...document.querySelectorAll(".practice-index-item")].map(li => [li.querySelector("strong").textContent.replace(/^✅ /, "").split(".")[0], (li.querySelector(".practice-index-track") || {}).textContent || ""])),
      buttons: [...document.querySelectorAll("#practice-tracks a")].map(a => a.getAttribute("href")),
      overflow: document.documentElement.scrollWidth - innerWidth
    }));
    ok(`${w}: practice index — 56 tasks, weeks 1–10 and 13`, idx.items === 56 && idx.weeks.join() === "Неделя 1,Неделя 2,Неделя 3,Неделя 4,Неделя 5,Неделя 6,Неделя 7,Неделя 8,Неделя 9,Неделя 10,Неделя 13", `${idx.items} ${idx.weeks.join()}`);
    ok(`${w}: practice index — track tag on sync and channels tasks`, TASKS.every(([, code], i) => idx.tags[code] === `Трек: sync · ${["С1", "С2", "С3", "С4", "С5", "С6", "С7", "С8"][i]}`) && idx.tags["W9-2"] === "Трек: каналы и context · К3.2" && idx.tags["W8-3"] === "", JSON.stringify(idx.tags));
    ok(`${w}: practice index — the sync and channels tracks in their list`, idx.buttons.includes("#/practice/track-sync") && idx.buttons.includes("#/practice/track-channels"), JSON.stringify(idx.buttons));
    ok(`${w}: practice index — no horizontal overflow`, idx.overflow <= 0, idx.overflow);

    // Task pages.
    for (const [id, code, step] of TASKS) {
      await p.goto(base + `#/practice/${id}`); await p.waitForSelector("#practice-title");
      const t = await p.evaluate(() => ({ title: document.getElementById("practice-title").textContent, kata: [...document.querySelectorAll(".track-variation a")].map(a => a.getAttribute("href")), plan: [...document.querySelectorAll('a[href^="#/plan/"]')].length, tts: document.querySelectorAll(".tts-play").length, overflow: document.documentElement.scrollWidth - innerWidth }));
      ok(`${w}: ${id} — ${code}, its kata and plan day`, t.title.startsWith(`${code}.`) && t.kata.includes(`#/practice/track-sync/${step}`) && t.plan >= 1, JSON.stringify(t));
      ok(`${w}: ${id} — the talk has a recording, no overflow`, t.tts >= 1 && t.overflow <= 0, JSON.stringify(t));
    }

    // Plan: days, IDs, minutes.
    const day = async (week, key) => {
      await p.goto(base + `#/plan/${week}/${key}`); await p.waitForSelector("#plan-week-title"); await p.waitForTimeout(150);
      return p.evaluate(k => {
        const s = [...document.querySelectorAll("section.plan-day")].find(x => x.id.endsWith(`-${k}`) || x.querySelector("h3").id.includes(`-${k}-`));
        return s ? { h: s.querySelector("h3").textContent, ids: [...s.querySelectorAll('input[id^="plan-task-"]')].map(i => i.id.slice(10)), links: [...s.querySelectorAll("a")].map(a => a.getAttribute("href")) } : null;
      }, key);
    };
    for (const [week, key, minutes, ids, steps] of [
      ["w5", "thu", 110, ["w5-thu-5", "w5-thu-6"], ["s1-1", "s1-2"]],
      ["w5", "sat", 285, ["w5-sat-6", "w5-sat-7"], ["s2-1", "s2-2"]],
      ["w6", "sat", 265, ["w6-sat-7"], ["s3-1"]],
      ["w8", "sat", 180, ["w8-sat-8", "w8-sat-9", "w8-sat-10"], ["s4-1", "s7-1", "s7-2"]],
      ["w9", "sat", 180, ["w9-sat-10", "w9-sat-11"], ["s5-1", "s7-3"]],
      ["w10", "sat", 280, ["w10-sat-7", "w10-sat-8", "w10-sat-9"], ["s6-1", "s6-2", "s7-4"]]
    ]) {
      const d = await day(week, key);
      ok(`${w}: ${week} ${key} — ${minutes} мин, ${ids.join(", ")} link the track`, d && d.h.includes(`${minutes} мин`) && ids.every(id => d.ids.includes(id)) && steps.every(s => d.links.includes(`#/practice/track-sync/${s}`)), JSON.stringify(d && { h: d.h, ids: d.ids }));
    }
    await p.goto(base + "#/plan/w5"); await p.waitForSelector("#plan-week-title");
    ok(`${w}: week 5 is about 11 h 5 min`, /~11 ч 5 мин/.test(await p.evaluate(() => document.getElementById("view-plan").innerText)), "");

    // Channels: a kata is a variation of its task, so a solved task does not mark it.
    await p.evaluate(() => localStorage.setItem("go_prep_practice_v1", JSON.stringify({ "p-peak": { passedAt: "2026-12-02T09:00:00Z" }, "p-fanout": { passedAt: "2026-12-02T09:00:00Z" } })));
    await p.goto(base + "#/practice/track-channels"); await p.waitForSelector("#practice-title"); await p.reload(); await p.waitForSelector("#practice-title");
    const ch = await p.evaluate(() => ({ summary: document.querySelector(".practice-track .accent-text").textContent, solved: [...document.querySelectorAll(".track-step h4")].filter(h => /задача решена/.test(h.textContent)).length }));
    ok(`${w}: channels track — no «задача решена» from a solved task`, ch.solved === 0 && !/С задачей практикума/.test(ch.summary), JSON.stringify(ch));

    // Go version line: synctest tasks need Go 1.25, the others 1.22.
    await p.goto(base + "#/practice/p-condqueue"); await p.waitForSelector("#practice-title");
    const cq = await p.evaluate(() => document.getElementById("view-practice").innerText);
    await p.goto(base + "#/practice/p-peak"); await p.waitForSelector("#practice-title");
    const pk = await p.evaluate(() => document.getElementById("view-practice").innerText);
    ok(`${w}: Go version line — 1.25 for W6-7, 1.22 for W5-6`, /Нужен Go 1\.25 или новее/.test(cq) && !/Нужен Go 1\.22/.test(cq) && /Нужен Go 1\.22 или новее/.test(pk), "");

    // Card c74 and the m3 filter.
    await p.goto(base + "#/cards/c74"); await p.waitForTimeout(400);
    const card = await p.evaluate(() => ({ q: (document.getElementById("card-q-en") || {}).textContent || "", tts: document.querySelectorAll("#card-short-tts .tts-play").length }));
    ok(`${w}: card c74 opens with a recording of the short answer`, /sync/i.test(card.q) && card.tts === 1, JSON.stringify(card));
    ok(`${w}: m3 chip counts 13 cards`, /\(13\)$/.test(await p.evaluate(() => document.querySelector('[data-filter="m3"]').textContent)), "");

    // go-prep tree.
    await p.goto(base + "#/practice/go-prep"); await p.waitForSelector("#practice-title");
    const tree = await p.evaluate(() => [...document.querySelectorAll("pre")].map(e => e.textContent).find(t => t.startsWith("go-prep/")) || "");
    ok(`${w}: go-prep tree — week5 holds the four sync katas, week10 singleflight`, ["peak/", "registry/", "rwcache/", "lazyload/"].every(s => new RegExp(`week5\\/[\\s\\S]*${s}`).test(tree)) && /week10\/\n│   └── \S+\/\s+← W10-1/.test(tree), tree.slice(0, 300));
  }
  ok("no console errors", errors.length === 0, errors.join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
