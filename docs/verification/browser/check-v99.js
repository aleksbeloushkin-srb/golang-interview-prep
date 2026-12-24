// v99: озвучка недели 3 по шагам тренажёра проговора и ответы quiz q56–q58; ограниченный повтор при 502/504 от /runs.
// Тренажёр: 🔊 у эталона шага — только после раскрытия; скрыл эталон, сменил шаг или закрыл окно — звук остановлен;
//      follow-up — в итоге: вопрос виден, ответ и его запись по кнопке; запись не загрузилась — понятная ошибка;
//      у недели 2 записей нет — кнопки нет (до v110 — у недели 1). Одна запись за раз.
// Quiz: 🔊 в разборе появляется после ответа; у q1 записи нет.
// Практикум: 504 — повтор через 30 с, кнопка ждёт вместе с ним; 502 — повтор через 30 с, кнопка доступна;
//      автоматический повтор — один на нажатие (503, затем 504 — второго нет).
// Cognito и API подменены через page.route (как в check-v93.js), время — page.clock.
// Запуск: node check-v99.js [папка] — с папкой сохраняет скриншот сообщения 504 на 390 px.
const { chromium } = require("playwright");
const shotDir = process.argv[2];
const site = "http://127.0.0.1:8765/";
const synced = "http://127.0.0.1:8767/";
const AUTH = "https://golang-interview-prep.auth.eu-north-1.amazoncognito.com";
const API = "https://gp33wjlm10.execute-api.eu-north-1.amazonaws.com";

function jwt(claims) {
  const enc = o => Buffer.from(JSON.stringify(o)).toString("base64url");
  return `${enc({ alg: "none" })}.${enc(claims)}.sig`;
}

const PASSED = { taskId: "p-money", passed: true, tests: [{ name: "TestString", passed: true }], race: false, timedOut: false, output: "", millis: 1234 };

// runs — ответы /runs по очереди (число — статус без тела, объект — 200 с этим телом); последний повторяется.
async function mockBackend(ctx, runs) {
  const calls = { runs: [] };
  const server = { progress: null, version: 0 };
  await ctx.route(`${AUTH}/oauth2/authorize**`, async route => {
    const u = new URL(route.request().url());
    const back = new URL(u.searchParams.get("redirect_uri"));
    back.searchParams.set("code", "code-123");
    back.searchParams.set("state", u.searchParams.get("state"));
    await route.fulfill({ status: 302, headers: { location: back.toString() } });
  });
  await ctx.route(`${AUTH}/oauth2/token`, route => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" },
    body: JSON.stringify({ access_token: "access-1", id_token: jwt({ email: "tester@example.com" }), refresh_token: "r", expires_in: 3600 }) }));
  await ctx.route(`${API}/**`, async route => {
    const req = route.request();
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization,content-type", "access-control-allow-methods": "GET,PUT,POST" };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const path = new URL(req.url()).pathname;
    if (path === "/runs" && req.method() === "POST") {
      calls.runs.push(JSON.parse(req.postData()));
      const next = runs.length > 1 ? runs.shift() : runs[0];
      if (typeof next === "number") return route.fulfill({ status: next, headers: cors, contentType: "application/json", body: '{"message":"Gateway"}' });
      return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify(next) });
    }
    if (path !== "/progress") return route.fulfill({ status: 404, headers: cors, body: "{}" });
    if (req.method() === "GET") return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify(server) });
    const body = JSON.parse(req.postData());
    if (body.version !== server.version) return route.fulfill({ status: 409, headers: cors, body: '{"error":"conflict"}' });
    server.progress = body.progress;
    server.version++;
    return route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify({ version: server.version, updatedAt: new Date().toISOString() }) });
  });
  return calls;
}

(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  const run = async (name, ctx, body) => {
    try { await body(); } catch (e) { ok(`${name}: scenario ran to the end`, false, e.message.split("\n")[0]); } finally { await ctx.close(); }
  };
  const watch = (p, tag) => {
    p.on("pageerror", e => errors.push(`${tag}: ${e.message}`));
    p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(`${tag}: ${m.text()}`); });
  };
  const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const shown = (p, sel) => p.evaluate(s => { const el = document.querySelector(s); return Boolean(el && el.checkVisibility()); }, sel);
  const audio = p => p.evaluate(() => ({ key: ttsState.key, playing: Boolean(ttsState.audio && !ttsState.audio.paused), src: ttsState.audio ? ttsState.audio.src : "" }));
  const openTrainer = async (p, week, day, taskId) => {
    await p.evaluate(h => { location.hash = h; }, `#/plan/${week}/${day}`);
    await p.waitForSelector(`#plan-task-${taskId}`);
    await p.locator("li.plan-task", { has: p.locator(`#plan-task-${taskId}`) }).locator(".talk-open").click();
    await p.waitForFunction(() => document.querySelector("dialog.talk-sheet")?.open);
  };
  const stepTts = ".talk-sheet .talk-model-tts .tts-play";

  // --- Тренажёр недели 3: W3-1 Perm (вт, w3-tue-7, проговор w3-1).
  for (const w of [1280, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
    await run(`trainer ${w}`, ctx, async () => {
      const p = await ctx.newPage(); watch(p, `trainer ${w}`);
      await p.goto(`${site}#/plan/w3`); await p.waitForSelector("#plan-week-title");
      const recorded = await p.evaluate(() => {
        const keys = [...new Set(PLAN.weeks[2].days.flatMap(d => d.tasks).map(t => t.talk).filter(k => k && talkHasTrainer(k)))];
        const texts = keys.flatMap(k => [...PLAN.talkSteps.map(s => s.id), "followUp"].filter(s => PLAN.talks[k][s]).map(s => [`talk:${k}:${s}`, PLAN.talks[k][s]]));
        return { talks: keys.length, texts: texts.length, withAudio: texts.filter(([key, text]) => ttsEntry(key, text)).length };
      });
      ok(`${w}: week 3 — 7 trainers, 35 texts (28 steps and 7 follow-ups; W3-4 from v98), all recorded`, recorded.talks === 7 && recorded.texts === 35 && recorded.withAudio === 35, JSON.stringify(recorded));

      await openTrainer(p, "w3", "tue", "w3-tue-7");
      ok(`${w}: step 1 — no 🔊 before the model is revealed`, !(await shown(p, stepTts)) && await p.locator(stepTts).count() === 1);
      await p.click(".talk-sheet button[aria-controls=talk-model]");
      ok(`${w}: step 1 — 🔊 appears with the model`, await shown(p, stepTts) && await shown(p, "#talk-model"));
      await p.click(stepTts); await p.waitForTimeout(500);
      let a = await audio(p);
      ok(`${w}: step 1 — plays talk:w3-1:clarify (Michael)`, a.key === "talk:w3-1:clarify" && a.playing && /michael/.test(a.src), JSON.stringify(a));
      ok(`${w}: step 1 — the button says Стоп`, (await p.textContent(stepTts)).includes("Стоп"));
      await p.click(".talk-sheet button[aria-controls=talk-model]");
      a = await audio(p);
      ok(`${w}: hiding the model stops the sound and hides 🔊`, !a.playing && a.key === null && !(await shown(p, stepTts)), JSON.stringify(a));
      await p.click(".talk-sheet button[aria-controls=talk-model]");
      await p.click(stepTts); await p.waitForTimeout(300);
      ok(`${w}: plays again after a second reveal`, (await audio(p)).playing);
      await p.click(".talk-sheet .talk-rate-said");
      a = await audio(p);
      ok(`${w}: the next step stops the sound`, !a.playing && a.key === null, JSON.stringify(a));
      ok(`${w}: step 2 — 🔊 hidden until reveal`, !(await shown(p, stepTts)) && (await p.textContent(".talk-step-name")) === "Approach");
      await p.click(".talk-sheet button[aria-controls=talk-model]");
      await p.click(stepTts); await p.waitForTimeout(300);
      ok(`${w}: step 2 — plays talk:w3-1:approach`, (await audio(p)).key === "talk:w3-1:approach");
      // Одна запись за раз: запуск другой останавливает текущую.
      await p.evaluate(() => { window.__first = ttsState.audio; ttsPlay("quiz:q56"); });
      await p.waitForTimeout(300);
      ok(`${w}: one recording at a time`, await p.evaluate(() => window.__first.paused && ttsState.key === "quiz:q56" && !ttsState.audio.paused));
      await p.evaluate(() => ttsStop());
      await p.click(stepTts); await p.waitForTimeout(300);
      await p.keyboard.press("Escape");
      await p.waitForFunction(() => !document.querySelector("dialog.talk-sheet").open);
      a = await audio(p);
      ok(`${w}: closing the trainer stops the sound`, !a.playing && a.key === null, JSON.stringify(a));

      // Все шаги и follow-up.
      await openTrainer(p, "w3", "tue", "w3-tue-7");
      const keys = [];
      for (let i = 0; i < 4; i++) {
        await p.click(".talk-sheet button[aria-controls=talk-model]");
        keys.push(await p.getAttribute(".talk-sheet .talk-model-tts .tts", "data-tts-key"));
        await p.click(".talk-sheet .talk-rate-said");
      }
      ok(`${w}: each of the 4 steps has its own recording`, keys.join() === "talk:w3-1:clarify,talk:w3-1:approach,talk:w3-1:complexity,talk:w3-1:edge", keys.join());
      await p.waitForSelector("#talk-summary");
      const fu = await p.evaluate(() => {
        const box = document.querySelector(".talk-sheet .talk-follow-up");
        return box && { question: box.querySelector("em").textContent, answerShown: document.getElementById("talk-follow-up").checkVisibility(), ttsShown: Boolean(box.querySelector(".tts-play")?.checkVisibility()) };
      });
      ok(`${w}: follow-up — the question is shown, the answer and 🔊 are hidden`, fu && fu.question === "How would you print 0755 like chmod?" && !fu.answerShown && !fu.ttsShown, JSON.stringify(fu));
      await p.click(".talk-sheet .talk-follow-up button[aria-controls=talk-follow-up]");
      ok(`${w}: follow-up — the answer and 🔊 after the button`, await shown(p, "#talk-follow-up") && await shown(p, ".talk-follow-up .tts-play") && (await p.textContent("#talk-follow-up")).startsWith("Three groups of three bits"));
      await p.click(".talk-follow-up .tts-play"); await p.waitForTimeout(300);
      ok(`${w}: follow-up — plays talk:w3-1:followUp`, (await audio(p)).key === "talk:w3-1:followUp" && (await audio(p)).playing);
      await p.click(".talk-sheet .talk-follow-up button[aria-controls=talk-follow-up]");
      ok(`${w}: follow-up — hiding the answer stops the sound`, !(await audio(p)).playing && !(await shown(p, ".talk-follow-up .tts-play")));
      ok(`${w}: summary — no horizontal overflow`, await overflow(p) <= 0, await overflow(p));
      await p.keyboard.press("Escape");

      // Ошибка загрузки — понятное сообщение в окне.
      await p.route("**/audio/en/**", r => r.abort());
      await openTrainer(p, "w3", "tue", "w3-tue-7");
      await p.click(".talk-sheet button[aria-controls=talk-model]");
      await p.click(stepTts); await p.waitForTimeout(800);
      const err = await p.evaluate(() => ({ label: document.querySelector(".talk-sheet .talk-model-tts .tts-play").textContent, status: document.querySelector(".talk-sheet .talk-model-tts .tts-status").textContent }));
      ok(`${w}: a failed load says so and offers a retry`, /Повторить/.test(err.label) && /Запись не загрузилась/.test(err.status), JSON.stringify(err));
      await p.unroute("**/audio/en/**");
      await p.keyboard.press("Escape");

      // Неделя 2: тренажёр есть, записей нет — кнопки нет.
      await openTrainer(p, "w2", "wed", "w2-wed-1");
      await p.click(".talk-sheet button[aria-controls=talk-model]");
      ok(`${w}: week 2 (not recorded) — no 🔊 after reveal`, await p.locator(".talk-sheet .tts-play").count() === 0);
      await p.keyboard.press("Escape");
    });
  }

  // --- Quiz q56–q58: 🔊 в разборе после ответа.
  for (const w of [1280, 390]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
    await run(`quiz ${w}`, ctx, async () => {
      const p = await ctx.newPage(); watch(p, `quiz ${w}`);
      await p.goto(`${site}#/quiz/q56`); await p.waitForSelector("#q56");
      for (const id of ["q56", "q57", "q58", "q1"]) {
        ok(`${w}: ${id} — no 🔊 before the answer`, await p.locator(`#${id}-exp-tts .tts-play`).count() === 0);
        await p.fill(`#${id}-own`, "my answer");
        await p.click(`#${id} .quiz-own button`);
        await p.locator(`#${id}-options input`).first().check();
        const n = await p.locator(`#${id}-exp-tts .tts-play`).count();
        if (id === "q1") ok(`${w}: q1 (not recorded) — no 🔊 after the answer`, n === 0, n);
        else {
          ok(`${w}: ${id} — 🔊 after the answer`, n === 1 && await shown(p, `#${id}-exp-tts .tts-play`), n);
          await p.click(`#${id}-exp-tts .tts-play`); await p.waitForTimeout(300);
          ok(`${w}: ${id} — plays quiz:${id}`, (await audio(p)).key === `quiz:${id}` && (await audio(p)).playing);
        }
      }
      ok(`${w}: quiz — no horizontal overflow`, await overflow(p) <= 0, await overflow(p));
    });
  }

  // --- 502/504 от /runs.
  const checkButton = p => p.locator(".practice-section .btn", { hasText: "Проверить на сервере" });
  const statusText = p => p.evaluate(() => document.getElementById("practice-solution-p-money").closest(".practice-section").querySelector("p.practice-copy-status").textContent);
  const gateway = async (name, w, runs, first, body) => {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 } });
    const calls = await mockBackend(ctx, runs);
    await run(name, ctx, async () => {
      const p = await ctx.newPage(); watch(p, name);
      await p.clock.install();
      await p.goto(`${synced}#/practice/p-money`); await p.waitForSelector("#account .account-signin");
      await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
      await p.reload(); await p.waitForSelector("#account .account-signin");
      await p.click("#account .account-signin");
      await p.waitForSelector("#account .account-chip", { timeout: 8000 });
      await p.waitForFunction(() => authState.sync.phase === "ready", null, { timeout: 8000 });
      await p.waitForSelector("#practice-solution-p-money");
      await p.fill("#practice-solution-p-money", "package money // good");
      await checkButton(p).click();
      await p.waitForFunction(re => new RegExp(re).test(document.getElementById("practice-solution-p-money").closest(".practice-section").querySelector("p.practice-copy-status").textContent), first, { timeout: 5000 });
      await body(p, calls);
    });
  };
  const MSG504 = "Сервер не дождался конца проверки (504), она может ещё идти. Чтобы не запускать вторую, повторю один раз через 30 с; код сохранён.";
  const MSG502 = "Сервер проверки ответил 502 — сбой на его стороне. Код сохранён, повторю один раз через 30 с.";
  await gateway("504 then 200", 390, [504, PASSED], "504", async (p, calls) => {
    ok("504: the message is clear", await statusText(p) === MSG504, await statusText(p));
    ok("504: the button waits with the retry", await checkButton(p).isDisabled());
    ok("504: one request so far", calls.runs.length === 1, calls.runs.length);
    ok("504: no horizontal overflow at 390", await overflow(p) <= 0, await overflow(p));
    if (shotDir) { await p.locator(".practice-section", { has: p.locator("#practice-solution-p-money") }).scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shotDir}/practice-504-390.png` }); }
    await p.clock.fastForward(29000);
    ok("504: no retry before 30 s", calls.runs.length === 1, calls.runs.length);
    await p.clock.fastForward(1000);
    await p.waitForFunction(() => /Все тесты прошли/.test(document.querySelector(".practice-check-result").innerText), null, { timeout: 5000 });
    ok("504: one automatic retry with the same code, the result is shown", calls.runs.length === 2 && calls.runs[1].code === "package money // good", calls.runs.length);
    ok("504: after the retry — solved, the button is available", await statusText(p) === "Задача отмечена как решённая." && await checkButton(p).isEnabled(), await statusText(p));
    await p.clock.fastForward(60000);
    ok("504: no more requests", calls.runs.length === 2, calls.runs.length);
  });
  await gateway("504 twice", 1280, [504], "504", async (p, calls) => {
    await p.clock.fastForward(30000);
    await p.waitForFunction(() => /и после повтора/.test(document.getElementById("practice-solution-p-money").closest(".practice-section").querySelector("p.practice-copy-status").textContent), null, { timeout: 5000 });
    const st = await statusText(p);
    ok("504 twice: the message says what to do", st === "Не получилось проверить: сервер не дождался конца проверки (504) и после повтора; если решение может работать долго — бесконечный цикл, горутина без остановки, — исправь его, иначе подожди минуту и нажми «Проверить на сервере» ещё раз.", st);
    ok("504 twice: the button is available", await checkButton(p).isEnabled());
    await p.clock.fastForward(60000);
    ok("504 twice: exactly one automatic retry", calls.runs.length === 2, calls.runs.length);
  });
  await gateway("502 then 200", 1280, [502, PASSED], "502", async (p, calls) => {
    ok("502: the message is clear", await statusText(p) === MSG502, await statusText(p));
    ok("502: the button stays available while waiting", await checkButton(p).isEnabled());
    await p.clock.fastForward(29000);
    ok("502: no retry before 30 s", calls.runs.length === 1, calls.runs.length);
    await p.clock.fastForward(1000);
    await p.waitForFunction(() => /Все тесты прошли/.test(document.querySelector(".practice-check-result").innerText), null, { timeout: 5000 });
    ok("502: one automatic retry, the result is shown", calls.runs.length === 2, calls.runs.length);
  });
  await gateway("502 twice", 390, [502], "502", async (p, calls) => {
    await p.clock.fastForward(30000);
    await p.waitForFunction(() => /и после повтора/.test(document.getElementById("practice-solution-p-money").closest(".practice-section").querySelector("p.practice-copy-status").textContent), null, { timeout: 5000 });
    const st = await statusText(p);
    ok("502 twice: the message says what to do", st === "Не получилось проверить: сервер проверки ответил 502 и после повтора; подожди пару минут и нажми «Проверить на сервере» ещё раз — код сохранён.", st);
    ok("502 twice: exactly one automatic retry", calls.runs.length === 2, calls.runs.length);
    ok("502 twice: no horizontal overflow at 390", await overflow(p) <= 0, await overflow(p));
  });
  await gateway("502, then a click while waiting", 1280, [502, PASSED], "502", async (p, calls) => {
    await checkButton(p).click();
    await p.waitForFunction(() => /Все тесты прошли/.test(document.querySelector(".practice-check-result").innerText), null, { timeout: 5000 });
    ok("502, click while waiting: checks at once", calls.runs.length === 2, calls.runs.length);
    await p.clock.fastForward(35000);
    ok("502, click while waiting: the pending retry is dropped", calls.runs.length === 2, calls.runs.length);
  });
  await gateway("503, then 504", 1280, [503, 504, PASSED], "просыпается", async (p, calls) => {
    await p.clock.fastForward(20000);
    await p.waitForFunction(() => /и после повтора/.test(document.getElementById("practice-solution-p-money").closest(".practice-section").querySelector("p.practice-copy-status").textContent), null, { timeout: 5000 });
    ok("503 then 504: no second automatic retry", calls.runs.length === 2, calls.runs.length);
    ok("503 then 504: the button is available", await checkButton(p).isEnabled());
    await p.clock.fastForward(60000);
    ok("503 then 504: still two requests", calls.runs.length === 2, calls.runs.length);
  });
  await gateway("503 then 200 (unchanged)", 1280, [503, PASSED], "просыпается", async (p, calls) => {
    ok("503: the old message is unchanged", await statusText(p) === "Сервер проверки просыпается, повторяю через 20 с.", await statusText(p));
    ok("503: the button stays available while waiting", await checkButton(p).isEnabled());
    await p.clock.fastForward(20000);
    await p.waitForFunction(() => /Все тесты прошли/.test(document.querySelector(".practice-check-result").innerText), null, { timeout: 5000 });
    ok("503: retry after 20 s as before", calls.runs.length === 2, calls.runs.length);
  });

  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  await b.close();
  res.forEach(r => console.log(r));
  const failed = res.filter(r => r.startsWith("FAIL")).length;
  console.log(`${res.length - failed}/${res.length} passed`);
  process.exit(failed ? 1 : 0);
})();
