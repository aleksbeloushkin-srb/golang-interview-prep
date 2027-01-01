// v115: the Docker track — steps, the check of a Dockerfile by its text, reviews, the guide with files and folded references.
// The texts and files themselves are checked by docs/verification/fixtures/docker/verify.sh on real builds.
// usage: node check-v115.js [folder for screenshots]
const { chromium } = require("playwright");
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const base = "http://127.0.0.1:8765/", guest = "http://127.0.0.1:8767/";
  const errors = [];
  const open = async (w, h, { url = base, hash = "#/practice/track-docker", text } = {}) => {
    const touch = w <= 640;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, acceptDownloads: true });
    const p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w} ${hash}: ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${hash}: ${m.text()}`); });
    if (text) await p.addInitScript(t => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = `html { font-size: ${t}% !important; }`; document.head.append(s); }); }, text);
    await p.goto(url + hash); await p.waitForTimeout(400);
    return p;
  };
  const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const hash = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(250); };
  const GOOD = 'FROM golang:1.27-alpine AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/svc .\n\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/svc /svc\nUSER nonroot:nonroot\nENTRYPOINT ["/svc"]\n';
  const check = async (p, step, text) => {
    if (!(await p.evaluate(s => document.querySelector(`#track-${s} .dockerfile-check`).open, step))) await p.click(`#track-${step} .dockerfile-check > summary`);
    await p.fill(`#dockerfile-${step}`, text); await p.click(`#track-${step} .dockerfile-check .btn`); await p.waitForTimeout(80);
    return p.evaluate(s => { const n = document.querySelector(`#track-${s} .dockerfile-answer`); return { summary: n.querySelector(".dockerfile-summary").textContent, bad: [...n.querySelectorAll(".is-bad strong")].map(x => x.textContent), good: n.querySelectorAll(".is-good").length, text: n.innerText, tags: n.querySelectorAll("img, script, b").length }; }, step);
  };

  for (const [w, h] of [[390, 844], [1440, 1000]]) {
    const p = await open(w, h);
    const page = await p.evaluate(() => ({ title: document.getElementById("practice-title").textContent, steps: [...document.querySelectorAll(".track-step h4 .track-label")].map(n => n.textContent).join(), same: document.querySelectorAll(".track-step").length === TRACKS["track-docker"].blocks.flatMap(b => b.steps).length,
      sum: document.querySelector(".practice-track .accent-text").textContent, versions: document.querySelector(".track-versions > summary").textContent, checks: [...document.querySelectorAll(".dockerfile-check")].map(n => n.closest(".track-step").id.slice(6)).join(), closed: [...document.querySelectorAll(".practice-track details")].every(d => !d.open), when: [...document.querySelectorAll(".track-when")].every(n => n.textContent.trim().length > 10) }));
    ok(`${w}: the track with its steps, everything folded`, page.title === "Трек: Docker для Go-сервиса" && page.same && page.steps === "D0,DF1,DF7,DF9,DF3,DF4,DF5,DF12.1,DF12.3,DC1,DC3,DC4,DC5,DC9,DC8,DC11,DC12,DF2,DF13,DF8,DF14,DF12.2,DF18,DF6" && page.closed && page.when, JSON.stringify(page));
    ok(`${w}: the summary does not speak about plan days it does not have`, page.sum === "Шагов: 24. В дни плана они не входят: проходи, когда удобно." && page.versions === "Образы и сборщик: что проговорить", page.sum);
    ok(`${w}: the check by text stands where a Dockerfile is written`, page.checks === "f1-1,f1-2,f1-4,f3-2,f7-1,f7-2,f2-1,f2-3,f2-4,f2-5,f6-2", page.checks);
    // Проверка по тексту
    let r = await check(p, "f1-1", "");
    ok(`${w}: an empty field asks for a file`, r.summary === "Вставь свой Dockerfile: пока поле пустое." && !r.good && !r.bad.length, r.summary);
    r = await check(p, "f1-1", 'FROM golang:latest\nWORKDIR /app\nADD . .\nRUN go build -o svc .\nCMD ./svc\n');
    ok(`${w}: a bad file: every rule names its line and what it leads to`, r.summary === "Сошлось 0 из 7" && r.bad.length === 7 && /Строка 1: у golang:latest нет версии/.test(r.text) && /Строка 5: CMD в shell-форме/.test(r.text) && /docker stop ждёт 10 секунд/.test(r.text), r.summary);
    if (shots) await p.locator("#track-f1-1").screenshot({ path: `${shots}/v115-bad-${w}.png` });
    r = await check(p, "f1-1", GOOD);
    ok(`${w}: a good file: all rules, and the next step is the real build`, r.summary === "Все правила сошлись: 7. Теперь собери образ и запусти check.sh" && r.good === 7 && !r.bad.length, r.summary);
    r = await check(p, "f1-1", "FROM alpine:3\nRUNN <img src=x onerror=alert(1)>\n");
    ok(`${w}: an unknown instruction is named, the text of the file is never markup`, r.summary === "Строка 2: инструкции «RUNN» в Dockerfile нет." && !r.tags, r.summary);
    r = await check(p, "f1-4", GOOD);
    ok(`${w}: another kata has its own rules`, r.bad.length === 4 && r.bad[0].includes("scratch"), r.bad.join(" | "));
    // Черновик переживает уход со страницы, но не выдаёт себя за проверку
    await check(p, "f1-1", GOOD); await hash(p, "#/cards/c59"); await hash(p, "#/practice/track-docker/f1-1");
    ok(`${w}: the text of the file is still there after another section, the answer is not`, await p.evaluate(g => document.getElementById("dockerfile-f1-1").value === g && !document.querySelector("#track-f1-1 .dockerfile-answer").textContent && document.activeElement.id === "track-f1-1-title", GOOD));
    ok(`${w}: other katas keep their own texts`, await p.evaluate(() => document.getElementById("dockerfile-f1-2").value === ""));
    // Ввод с клавиатуры
    await p.click("#track-f1-1 .dockerfile-check > summary"); await p.focus("#dockerfile-f1-1"); await p.keyboard.press("Tab"); const next = await p.evaluate(() => document.activeElement.textContent); await p.keyboard.press("Enter"); await p.waitForTimeout(80);
    ok(`${w}: the check works from the keyboard`, next === "Проверить по правилам" && await p.evaluate(() => document.querySelectorAll("#track-f1-1 .is-good").length === 7), next);
    // Ревью
    const review = await p.evaluate(() => ["f7-1", "f7-2"].map(id => { const d = document.querySelector(`#track-${id} .track-review`); d.open = true; const a = d.querySelector(".practice-reference"); return { hidden: !a.open && !a.querySelector("p").checkVisibility(), numbered: [1, 2, 3, 4, 5].every(n => a.textContent.includes(`${n}) `)), code: d.querySelector("pre").textContent.startsWith("FROM golang:") }; }));
    ok(`${w}: both reviews show the file, the answer with five problems is hidden`, review.every(x => x.hidden && x.numbered && x.code), JSON.stringify(review));
    await p.context().close();
  }

  // --- Справка с файлами ---
  {
    const p = await open(1440, 1000, { hash: "#/practice/docker-katas/df4" });
    const g = await p.evaluate(() => ({ focus: document.activeElement.id, sections: [...document.querySelectorAll(".practice-guide-section")].map(n => n.id.slice(6)).join(), hidden: [...document.querySelectorAll(".practice-reference")].every(d => !d.open && !d.querySelector("pre").checkVisibility()), solutions: document.querySelectorAll(".practice-reference").length,
      start: [...document.querySelectorAll("#guide-df4 > .practice-guide-file h4")].map(n => n.textContent).join(), leak: document.querySelector("#guide-df4 > .practice-guide-file:nth-of-type(2) pre")?.textContent.includes("exec /svc") }));
    ok("the guide opens at the kata, its files are given, the references are folded", g.focus === "guide-df4-title" && g.sections === "run,svc,df1,df7,df9,df3,df4,df5" && g.hidden && g.solutions === 6 && g.start === "Dockerfile,entrypoint.sh" && !g.leak, JSON.stringify(g));
    const [download] = await Promise.all([p.waitForEvent("download"), p.click('#guide-svc button:has-text("Скачать check.sh")')]);
    const text = require("fs").readFileSync(await download.path(), "utf8");
    ok("check.sh is downloaded as it was verified", download.suggestedFilename() === "check.sh" && text.startsWith("#!/bin/sh\n") && text.endsWith("fi\n"), download.suggestedFilename());
    await hash(p, "#/practice"); await p.click("#practice-tracks > summary"); await p.click('#practice-tracks a[href="#/practice/track-docker"]'); await p.waitForTimeout(250);
    ok("the track is reached from the practice list", await p.evaluate(() => document.getElementById("practice-title").textContent.includes("Docker")));
    await p.click('#track-f3-1 a[href="#/practice/docker-katas/df4"]'); await p.waitForTimeout(250);
    ok("a step leads to its files", await p.evaluate(() => location.hash === "#/practice/docker-katas/df4" && document.activeElement.id === "guide-df4-title"));
    await p.context().close();
  }

  // --- Вёрстка и гость ---
  for (const [w, text] of [[320], [390], [768], [1440], [390, 200], [1440, 200]]) {
    const p = await open(w, 900, { text }), name = `${w}${text ? ` at ${text}%` : ""}`;
    await p.evaluate(() => document.querySelectorAll(".practice-track details").forEach(d => { d.open = true; })); await check(p, "f1-1", 'FROM golang:latest\nRUN go build -ldflags="-s -w -X example.com/a/very/long/import/path/that/does/not/wrap/main.version=$VERSION" .\nCMD ./svc\n'); const over = [await overflow(p)];
    const small = text ? [] : await p.evaluate(() => [...document.querySelectorAll(".dockerfile-check summary, .dockerfile-check .btn")].filter(e => e.getBoundingClientRect().height < 43.5).length);
    await hash(p, "#/practice/docker-katas"); await p.evaluate(() => document.querySelectorAll(".practice-guide details").forEach(d => { d.open = true; })); over.push(await overflow(p));
    ok(`${name}: no page wider than the screen with everything open`, over.every(x => x <= 0) && !(small.length || small > 0), `${over.join()} ${small}`);
    await p.context().close();
  }
  {
    const g = await open(390, 844, { url: guest }); const r = await check(g, "f1-1", GOOD);
    ok("without signing in the check works too", r.good === 7);
    await g.context().close();
  }

  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
