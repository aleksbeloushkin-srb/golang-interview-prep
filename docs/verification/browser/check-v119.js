// v119: blocks 5 and 6 of the Docker track — cache, dependencies, a private module, cgo, where the Dockerfile lives, two
// services from one file — and their guide. The files are checked by docs/verification/fixtures/build/verify.sh on live Docker.
// usage: node check-v119.js [folder for screenshots]
const { chromium } = require("playwright");
const { readFileSync } = require("fs");
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch(), res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${c ? "" : x}`);
  const base = "http://127.0.0.1:8765/", guest = "http://127.0.0.1:8767/", errors = [];
  const open = async (w, h, hash, { url = base, text } = {}) => {
    const touch = w <= 640, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, acceptDownloads: true }), p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w} ${hash}: ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${hash}: ${m.text()}`); });
    if (text) await p.addInitScript(t => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = `html { font-size: ${t}% !important; }`; document.head.append(s); }); }, text);
    await p.goto(url + hash); await p.waitForFunction(() => document.getElementById("practice-title")?.offsetParent, null, { timeout: 15000 }); await p.waitForTimeout(250); return p;
  };
  const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  // --- The track: two blocks, every step leads to its files
  const LABELS = { f2: "DF2,DF13,DF8,DF14,DF12.2", f6: "DF18,DF6" }, MINUTES = { f2: 75, f6: 25 };
  const HOME = { "f2-1": "df2", "f2-2": "df13", "f2-3": "df8", "f2-4": "df14", "f2-5": "df2", "f6-1": "df18", "f6-2": "df6" };
  for (const [w, h] of [[390, 844], [1440, 1000]]) {
    const p = await open(w, h, "#/practice/track-docker/f2");
    const r = await p.evaluate(homes => {
      const blocks = Object.fromEntries(["f2", "f6"].map(id => [id, [...document.querySelectorAll(`#guide-${id} .track-step`)]]));
      return {
        focus: document.activeElement.id, order: TRACKS["track-docker"].blocks.map(x => x.title.replace(/\..*/, "")).join(),
        labels: Object.fromEntries(Object.entries(blocks).map(([id, steps]) => [id, steps.map(n => n.querySelector(".track-label").textContent).join()])),
        minutes: Object.fromEntries(["f2", "f6"].map(id => [id, TRACKS["track-docker"].blocks.find(x => x.id === id).steps.reduce((n, s) => n + s.minutes, 0)])),
        homes: Object.entries(homes).filter(([id, section]) => !document.querySelector(`#track-${id} a[href="#/practice/build-katas/${section}"]`)).map(([id]) => id),
        checks: [...document.querySelectorAll("#guide-f2 .dockerfile-check, #guide-f6 .dockerfile-check")].map(n => n.closest(".track-step").id.slice(6)).join(),
        plugin: document.querySelector("#track-f0-1").textContent.includes("docker buildx version") && Boolean(document.querySelector('#track-f0-1 a[href="#/practice/build-katas/run"]')),
        folded: document.querySelectorAll(".practice-track .track-step details[open]").length
      };
    }, HOME);
    ok(`${w}: blocks 5 and 6 — seven steps, 100 minutes, in their order after Compose`, r.focus === "guide-f2-title" && JSON.stringify(r.labels) === JSON.stringify(LABELS) && JSON.stringify(r.minutes) === JSON.stringify(MINUTES) && r.order === "Блок 0,Блок 1,Блок 2,Блок 3,Блок 4,Блок 5,Блок 6", JSON.stringify(r));
    ok(`${w}: every step leads to its files; five of them are checked on the page`, !r.homes.length && r.checks === "f2-1,f2-3,f2-4,f2-5,f6-2", JSON.stringify([r.homes, r.checks]));
    ok(`${w}: step D0 asks for buildx and shows how to install it; nothing is unfolded beforehand`, r.plugin && r.folded === 0, JSON.stringify([r.plugin, r.folded]));
    const review = await p.evaluate(() => { const d = document.querySelector("#track-f2-5 .track-review"); d.open = true; const a = d.querySelector(".practice-reference"); return { hidden: !a.open && !a.querySelector("p").checkVisibility(), six: [1, 2, 3, 4, 5, 6].every(n => a.textContent.includes(`${n}) `)) && !a.textContent.includes("7) "), code: d.querySelector("pre").textContent.startsWith("FROM golang:1.27 AS build\n"), ignore: d.textContent.includes("в проекте нет") }; });
    ok(`${w}: the review shows the file, its answer names six problems and is hidden`, Object.values(review).every(Boolean), JSON.stringify(review));
    if (shots) { await p.evaluate(() => document.getElementById("track-f2-1").scrollIntoView()); await p.screenshot({ path: `${shots}/v119-track-${w}.png` }); }

    // --- The check on the page: a wrong file is refused with its line, the corrected one passes
    const check = async (step, text) => {
      await p.evaluate(id => { document.querySelector(`#track-${id} .dockerfile-check`).open = true; }, step);
      await p.fill(`#dockerfile-${step}`, text); await p.click(`#track-${step} .dockerfile-check button`);
      return p.evaluate(id => { const n = document.querySelector(`#track-${id} .dockerfile-answer`); return { summary: n.querySelector(".dockerfile-summary").textContent, bad: [...n.querySelectorAll(".is-bad")].map(x => x.innerText.replace(/\s+/g, " ")).join(" | ") }; }, step);
    };
    const build = "FROM golang:1.27-alpine AS build\nWORKDIR /src\n", end = "\nFROM gcr.io/distroless/static-debian13:nonroot\nCOPY --from=build /out/svc /svc\nENTRYPOINT [\"/svc\"]\n";
    let a = await check("f2-1", `${build}COPY . .\nRUN CGO_ENABLED=0 go build -o /out/svc .${end}`);
    ok(`${w}: DF2 — a build that downloads everything again is refused, with the line`, a.summary === "Сошлось 1 из 3" && /Строка 4: go build качает модули сам/.test(a.bad) && /не подключён кэш/.test(a.bad), JSON.stringify(a));
    a = await check("f2-1", `${build}COPY . .\nRUN --mount=type=cache,target=/go/pkg/mod --mount=type=cache,target=/root/.cache/go-build CGO_ENABLED=0 go build -o /out/svc .${end}`);
    ok(`${w}: DF2 — with both mounts it passes`, /^Все правила сошлись: 3/.test(a.summary) && !a.bad, JSON.stringify(a));
    a = await check("f2-3", `${build}ARG GOPROXY\nCOPY . .\nRUN go build -o /out/svc .${end}`);
    ok(`${w}: DF8 — an address in a build argument is refused`, /Строка 3: ARG GOPROXY/.test(a.bad), JSON.stringify(a));
    a = await check("f2-4", `${build}RUN apk add gcc musl-dev zlib-dev\nCOPY . .\nRUN CGO_ENABLED=1 go build -o /out/svc .${end}`);
    ok(`${w}: DF14 — a dynamic binary in distroless static is refused`, /нет загрузчика/.test(a.bad), JSON.stringify(a));
    a = await check("f6-2", `${build}ARG SERVICE\nCOPY . .\nRUN go build -o /out/svc ./cmd/$SERVICE${end}`);
    ok(`${w}: DF6 — one stage for two services is refused`, /второй сервис собрать нечем/.test(a.bad), JSON.stringify(a));

    // --- The guide
    await p.click('#track-f2-3 a[href="#/practice/build-katas/df8"]'); await p.waitForFunction(() => document.activeElement.id === "guide-df8-title");
    const g = await p.evaluate(() => ({
      sections: [...document.querySelectorAll(".practice-guide-section")].map(n => n.id.slice(6)).join(),
      given: Object.fromEntries([...document.querySelectorAll(".practice-guide-section")].map(s => [s.id.slice(6), [...s.querySelectorAll(":scope > .practice-guide-file h4")].map(n => n.textContent).join()]).filter(([, files]) => files)),
      solutions: [...document.querySelectorAll(".practice-reference")].map(d => `${d.closest("section").id.slice(6)}:${[...d.querySelectorAll("h4")].map(n => n.textContent).join("+")}`).join(),
      hidden: [...document.querySelectorAll(".practice-reference")].every(d => !d.open && !d.querySelector("pre").checkVisibility()),
      ticks: /`/.test([...document.querySelectorAll(".practice-guide-section > p, .practice-guide > p")].map(n => n.textContent).join()),
      listed: GUIDE_LINKS["g-build"].label
    }));
    ok(`${w}: the guide — a section per kata, the files are given`, g.sections === "run,df2,df13,df8,df14,df18,df6" && JSON.stringify(g.given) === JSON.stringify({ run: "check-build.sh", df8: "main.go,go.mod,go.sum,proxy.go", df14: "main.go,go.mod", df18: "go.mod,api.go,worker.go" }) && !g.ticks, JSON.stringify(g));
    ok(`${w}: the references are folded`, g.hidden && g.solutions === "df2:Dockerfile,df13:Dockerfile,df8:Dockerfile,df14:Dockerfile,df18:Dockerfile+Dockerfile.dockerignore,df6:Dockerfile", g.solutions);
    const save = async (section, name) => { await p.evaluate(id => document.querySelectorAll(`#guide-${id} details`).forEach(d => { d.open = true; }), section); const [d] = await Promise.all([p.waitForEvent("download"), p.click(`#guide-${section} button:text-is("Скачать ${name}")`)]); return { name: d.suggestedFilename(), text: readFileSync(await d.path(), "utf8") }; };
    const files = [await save("run", "check-build.sh"), await save("df8", "proxy.go"), await save("df8", "go.sum"), await save("df18", "Dockerfile.dockerignore"), await save("df6", "Dockerfile")];
    ok(`${w}: files are saved under their own names`, files.map(f => f.name).join() === "check-build.sh,proxy.go,go.sum,Dockerfile.dockerignore,Dockerfile" && files[0].text.startsWith("#!/bin/sh\n") && files[0].text.endsWith("fi\n") && files[2].text.split("\n").length === 3, JSON.stringify(files.map(f => f.name)));
    await p.evaluate(() => { location.hash = "#/practice/week/all"; }); await p.waitForTimeout(250);
    ok(`${w}: the list of guides has it`, await p.evaluate(() => [...document.querySelectorAll("#practice-guides a")].some(x => x.getAttribute("href") === "#/practice/build-katas")));
    await p.context().close();
  }

  // --- Widths, large text, a guest
  for (const [w, text] of [[320], [390], [768], [1440], [390, 200], [1440, 200]]) {
    const p = await open(w, 900, "#/practice/track-docker/f6", { text }); await p.evaluate(() => document.querySelectorAll(".practice-track details").forEach(d => { d.open = true; })); const over = [await overflow(p)];
    await p.evaluate(() => { location.hash = "#/practice/build-katas"; }); await p.waitForTimeout(250); await p.evaluate(() => document.querySelectorAll(".practice-guide details").forEach(d => { d.open = true; })); over.push(await overflow(p));
    ok(`${w}${text ? ` at ${text}%` : ""}: no page wider than the screen with everything open`, over.every(x => x <= 0), over.join()); await p.context().close();
  }
  { const g = await open(390, 844, "#/practice/build-katas/df18", { url: guest }); ok("without signing in the guide opens too", await g.evaluate(() => document.activeElement.id === "guide-df18-title")); await g.context().close(); }
  ok("no console or page errors", !errors.length, errors.slice(0, 5).join(" | "));
  await b.close();
  console.log(res.join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
})();
