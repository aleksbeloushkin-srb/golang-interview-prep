// v98: four Money practice tasks — W1-4 sorting (week 1, Thu), W1-5 JSON (week 1, Sat, right after W1-3),
// W2-4 batch with errors.Join (week 2, Thu), W3-4 overflow (week 3, Sat, after ParseMoney).
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const TASKS = [
  { id: "p-paysort", code: "W1-4", week: 1, plan: "w1-thu-5", after: "w1-wed-3", day: "Чт", file: "paysort" },
  { id: "p-moneyjson", code: "W1-5", week: 1, plan: "w1-sat-12", after: "w1-sat-1", day: "Сб", file: "moneyjson" },
  { id: "p-paybatch", code: "W2-4", week: 2, plan: "w2-thu-6", after: "w2-thu-1", day: "Чт", file: "paybatch" },
  { id: "p-overflow", code: "W3-4", week: 3, plan: "w3-sat-15", after: "w3-sat-10", day: "Сб", file: "overflow" }
];
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  for (const w of [1280, 390, 320]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, acceptDownloads: true });
    const p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });

    for (const t of TASKS) {
      await p.goto(base + `#/plan/w${t.week}`); await p.waitForSelector(`#plan-task-${t.plan}`);
      const d = await p.evaluate(({ plan, after, id }) => {
        const li = document.getElementById(`plan-task-${plan}`).closest("li.plan-task");
        const day = li.closest("section.plan-day");
        const ids = [...day.querySelectorAll('input[id^="plan-task-"]')].map(i => i.id.slice(10));
        return {
          day: day.querySelector("h3").textContent.split(" · ")[0],
          next: ids[ids.indexOf(after) + 1],
          required: !li.classList.contains("is-optional"),
          accept: !!li.querySelector(".plan-accept"),
          talk: !!li.querySelector(".plan-talk"),
          link: !!li.querySelector(`a[href="#/practice/${id}"]`),
          text: li.innerText.slice(0, 120),
          overflow: document.documentElement.scrollWidth - innerWidth
        };
      }, t);
      ok(`${w}: ${t.code} in week ${t.week}, ${t.day}, right after ${t.after}`, d.day === t.day && d.next === t.plan, JSON.stringify([d.day, d.next]));
      ok(`${w}: ${t.code} plan task is required, with «Готово, когда», talk and practice link`, d.required && d.accept && d.talk && d.link && d.text.includes(t.code), JSON.stringify(d));
      ok(`${w}: week ${t.week}: no horizontal overflow`, d.overflow <= 0, d.overflow);
    }
    await p.goto(base + "#/plan/w3"); await p.waitForSelector("#plan-task-w3-sat-15");
    const w3 = await p.evaluate(() => [...document.querySelectorAll("#plan-task-w3-sat-15")].map(i => [...i.closest("li.plan-task").querySelectorAll("a")].map(a => a.getAttribute("href"))).flat());
    ok(`${w}: W3-4 links the overflow and math/bits sections of «Биты в Go»`, w3.includes("#/practice/go-bits/types") && w3.includes("#/practice/go-bits/mathbits"), JSON.stringify(w3));

    const done = [];
    for (const n of [1, 2, 3]) {
      await p.goto(base + `#/plan/w${n}`); await p.waitForTimeout(200);
      // D1: «Готово, когда» недели свёрнут в «Критерии и пояснения» / «Цель и критерии недели» — раскрыть, как пользователь.
      done.push(await p.evaluate(() => { document.querySelectorAll("#view-plan .plan-week-more").forEach(d => { d.open = true; }); return document.getElementById("view-plan").innerText; }));
    }
    ok(`${w}: «Готово, когда» of weeks 1–3 name the new tasks`, done[0].includes("W1-1, W1-2, W1-4 и W1-5") && done[1].includes("W2-1…W2-4") && done[2].includes("W3-1…W3-4"));

    await p.goto(base + "#/practice"); await p.waitForTimeout(300);
    const index = await p.evaluate(() => ({ text: document.getElementById("view-practice").innerText, tasks: document.querySelectorAll('#view-practice a[href^="#/practice/p-"]').length }));
    ok(`${w}: practicum lists W1-4, W1-5, W2-4, W3-4`, TASKS.every(t => index.text.includes(t.code)), "");

    for (const t of TASKS) {
      await p.goto(base + `#/practice/${t.id}`); await p.waitForSelector("#practice-title");
      const pg = await p.evaluate(() => ({
        title: document.getElementById("practice-title").textContent,
        tts: document.querySelectorAll(".tts-play").length,
        plan: [...document.querySelectorAll('#view-practice a[href^="#/plan/"]')].map(a => a.getAttribute("href")),
        text: document.getElementById("view-practice").innerText,
        overflow: document.documentElement.scrollWidth - innerWidth
      }));
      ok(`${w}: ${t.code} page: title, 🔊 on the talk, link to its plan day`, pg.title.startsWith(`${t.code}.`) && pg.tts >= 1 && pg.plan.some(h => h.startsWith(`#/plan/w${t.week}`)), JSON.stringify({ title: pg.title, tts: pg.tts, plan: pg.plan }));
      ok(`${w}: ${t.code} page shows its go-prep package`, pg.text.includes(`week${t.week}/${t.file}`), "");
      ok(`${w}: ${t.code} page: no horizontal overflow`, pg.overflow <= 0, pg.overflow);
    }
    if (w === 1280) {
      await p.goto(base + "#/practice/p-moneyjson"); await p.waitForSelector("#practice-title");
      const [download] = await Promise.all([
        p.waitForEvent("download"),
        p.getByRole("button", { name: "Скачать moneyjson_test.go" }).click()
      ]);
      ok("W1-5: the test file downloads as moneyjson_test.go", download.suggestedFilename() === "moneyjson_test.go", download.suggestedFilename());
      const tests = require("fs").readFileSync(await download.path(), "utf8");
      ok("W1-5: the tests run both encoding/json and encoding/json/v2", tests.includes('jsonv2 "encoding/json/v2"') && tests.includes("func TestV2IsStricter"), "");
      const contract = await p.evaluate(() => document.getElementById("view-practice").innerText);
      ok("W1-5: the conditions stress the v2 differences", contract.includes("Важно — чем v2 отличается от encoding/json") && contract.includes("Нужен Go 1.27"), "");
    }
    await ctx.close();
  }
  ok("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await b.close();
  console.log(res.join("\n"));
  const failed = res.filter(r => r.startsWith("FAIL")).length;
  console.log(`${res.length - failed}/${res.length} passed`);
  process.exit(failed ? 1 : 0);
})();
