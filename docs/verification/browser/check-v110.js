// v110: ответы недели 1 начинаются с ответа на вопрос, а не с подробностей; записаны они, тренажёр недели 1 и три ответа quiz.
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const OPENINGS = {
  "card:c33:short": "In an interface, a nil might not really be nil. An interface value is two words",
  "plan:w1-mon-1": "This part of the Tour comes down to two things",
  "plan:w1-wed-1": "Two tools here work through interfaces",
  "plan:w1-wed-2": "There are two interface traps here.",
  "plan:w1-sat-1": "A Service value does not implement the interface, because",
  "plan:w1-sat-10": "This self-check has four parts",
  "practice:p-account:talk": "The task is an account with deposits and withdrawals",
  "practice:p-paysort:talk": "The task is to compare two amounts of money",
  "practice:p-moneyjson:talk": "The task is to give Money its own JSON form",
  "talk:money-sort:approach": "There are two parts: Cmp compares two amounts",
  "talk:money-json:approach": "I give Money its own MarshalJSON and UnmarshalJSON"
};
(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] }); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${c ? "" : x}`);
  const errors = [];
  for (const w of [1280, 390, 320]) {
    const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });
    const overflow = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.goto(base + "#/plan/w1"); await p.waitForSelector("#plan-week-title");

    const data = await p.evaluate(keys => {
      const text = key => { const [kind, id, part] = key.split(":"); return kind === "card" ? CARDS.find(c => c.id === id).shortEN : kind === "plan" ? PLAN.modelAnswers[id].en : kind === "talk" ? PLAN.talks[id][part] : PRACTICE.find(t => t.id === id).talkEN; };
      const recorded = (key, t) => { const e = ttsEntry(key, t); return Boolean(e && e.michael && e.heart); };
      const steps = ["lc49", "money-sort", "money-json"].flatMap(k => [...PLAN.talkSteps.map(s => s.id), "followUp"].filter(s => PLAN.talks[k][s]).map(s => `talk:${k}:${s}`));
      return {
        openings: Object.fromEntries(keys.map(k => [k, text(k)])), silent: [...new Set([...keys, ...steps])].filter(k => !recorded(k, text(k))), steps: steps.length,
        quiz: ["q2", "q28", "q29"].filter(id => !recorded(`quiz:${id}`, QUIZ_QUESTIONS.find(q => q.id === id).speechEN)), anchors: CARDS.find(c => c.id === "c33").anchorsEN
      };
    }, Object.keys(OPENINGS));
    const wrong = Object.entries(OPENINGS).filter(([k, start]) => !data.openings[k].startsWith(start)).map(([k]) => k);
    ok(`${w}: 11 texts of week 1 start with the answer`, wrong.length === 0, wrong.join());
    ok(`${w}: 9 answers and 15 trainer texts are recorded in both voices for the present text`, data.silent.length === 0 && data.steps === 15, `${data.steps} ${data.silent.join()}`);
    ok(`${w}: quiz q2, q28, q29 are recorded`, data.quiz.length === 0, data.quiz.join());
    ok(`${w}: c33 — the anchors follow the order of the answer`, /^interface = type word/.test(data.anchors[0]) && /^nil only if both/.test(data.anchors[1]) && /err != nil/.test(data.anchors[2]) && data.anchors.length === 4, data.anchors.join(" | "));

    // What the reader sees.
    const visible = async (hash, start) => {
      await p.goto(base + hash); await p.waitForTimeout(250);
      await p.evaluate(() => document.querySelectorAll("#app details, main details").forEach(d => { d.open = true; }));
      return p.evaluate(s => [...document.querySelectorAll("main *")].some(n => n.children.length === 0 && n.checkVisibility() && n.textContent.trim().startsWith(s)) || document.querySelector("main").innerText.includes(s), start);
    };
    for (const [hash, key] of [["#/plan/w1/mon", "plan:w1-mon-1"], ["#/plan/w1/wed", "plan:w1-wed-1"], ["#/plan/w1/wed", "plan:w1-wed-2"], ["#/plan/w1/sat", "plan:w1-sat-1"], ["#/plan/w1/sat", "plan:w1-sat-10"], ["#/practice/p-account", "practice:p-account:talk"], ["#/practice/p-paysort", "practice:p-paysort:talk"], ["#/practice/p-moneyjson", "practice:p-moneyjson:talk"]]) {
      ok(`${w}: ${key} — on the page ${hash}, no overflow`, await visible(hash, OPENINGS[key]) && await overflow() <= 0, `overflow ${await overflow()}`);
    }

    await p.goto(base + "#/plan/w1/mon"); await p.waitForSelector("#plan-task-w1-mon-3");
    await p.locator("li.plan-task", { has: p.locator("#plan-task-w1-mon-3") }).locator(".talk-open").click();
    await p.waitForFunction(() => document.querySelector("dialog.talk-sheet")?.open);
    await p.click(".talk-sheet button[aria-controls=talk-model]"); await p.click(".talk-sheet .talk-model-tts .tts-play"); await p.waitForTimeout(500);
    const a = await p.evaluate(() => ({ key: ttsState.key, playing: Boolean(ttsState.audio && !ttsState.audio.paused) }));
    ok(`${w}: the LC 49 trainer plays its recording`, a.key === "talk:lc49:clarify" && a.playing, JSON.stringify(a));
    await p.context().close();
  }
  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
