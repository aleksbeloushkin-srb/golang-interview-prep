// v116: the Compose block of the Docker track — eight steps, two reviews with hidden answers, the guide with a service, files and
// folded references. The files themselves are checked by docs/verification/fixtures/compose/verify.sh on live Docker.
// usage: node check-v116.js [folder for screenshots]
const { chromium } = require("playwright");
const shots = process.argv[2];
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const base = "http://127.0.0.1:8765/", guest = "http://127.0.0.1:8767/"; const errors = [];
  const open = async (w, h, hash, { url = base, text } = {}) => {
    const touch = w <= 640, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, acceptDownloads: true }), p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w} ${hash}: ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${hash}: ${m.text()}`); });
    if (text) await p.addInitScript(t => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = `html { font-size: ${t}% !important; }`; document.head.append(s); }); }, text);
    await p.goto(url + hash); await p.waitForTimeout(400); return p;
  };
  const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  for (const [w, h] of [[390, 844], [1440, 1000]]) {
    const p = await open(w, h, "#/practice/track-docker/f8");
    const r = await p.evaluate(() => { const box = document.getElementById("guide-f8"), steps = [...box.querySelectorAll(".track-step")]; return { focus: document.activeElement.id, labels: steps.map(n => n.querySelector(".track-label").textContent).join(), minutes: TRACKS["track-docker"].blocks.find(x => x.id === "f8").steps.reduce((n, s) => n + s.minutes, 0),
      links: steps.every(n => n.querySelector('a[href^="#/practice/compose-katas/"]')), checks: box.querySelectorAll(".dockerfile-check").length, talk: box.querySelectorAll(".practice-talk").length }; });
    ok(`${w}: the Compose block opens by its address: eight steps, 115 minutes, every one leads to its files`, r.focus === "guide-f8-title" && r.labels === "DC1,DC3,DC4,DC5,DC9,DC8,DC11,DC12" && r.minutes === 115 && r.links && !r.checks && r.talk === 3, JSON.stringify(r));
    const review = await p.evaluate(() => ["f8-7", "f8-8"].map(id => { const d = document.querySelector(`#track-${id} .track-review`); d.open = true; const a = d.querySelector(".practice-reference"); return { hidden: !a.open && !a.querySelector("p").checkVisibility(), six: [1, 2, 3, 4, 5, 6].every(n => a.textContent.includes(`${n}) `)) && !a.textContent.includes("7) "), code: d.querySelector("pre").textContent.startsWith("services:\n  postgres:") }; }));
    ok(`${w}: both reviews show the file, the answer with six problems is hidden`, review.every(x => x.hidden && x.six && x.code), JSON.stringify(review));
    if (shots) await p.screenshot({ path: `${shots}/v116-review-${w}.png` });
    await p.click('#track-f8-2 a[href="#/practice/compose-katas/dc3"]'); await p.waitForTimeout(250);
    const g = await p.evaluate(() => ({ focus: document.activeElement.id, sections: [...document.querySelectorAll(".practice-guide-section")].map(n => n.id.slice(6)).join(), given: [...document.querySelectorAll("#guide-dc3 > .practice-guide-file h4")].map(n => n.textContent).join(), svc: [...document.querySelectorAll("#guide-svc > .practice-guide-file h4")].map(n => n.textContent).join(),
      hidden: [...document.querySelectorAll(".practice-reference")].every(d => !d.open && !d.querySelector("pre").checkVisibility()), solutions: document.querySelectorAll(".practice-reference").length, leak: document.querySelector("#guide-dc3 > .practice-guide-file pre").textContent.includes("pg_isready -h") }));
    ok(`${w}: the step leads to its files; the start is given, the references are folded`, g.focus === "guide-dc3-title" && g.sections === "run,svc,dc1,dc3,dc4,dc5,dc9,dc8" && g.given === "compose.yaml,init.sql" && g.svc === "main.go,go.mod,go.sum,001_notes.sql,Dockerfile,.dockerignore,check-compose.sh" && g.hidden && g.solutions === 6 && !g.leak, JSON.stringify(g));
    const [download] = await Promise.all([p.waitForEvent("download"), p.click('#guide-svc button:has-text("Скачать check-compose.sh")')]);
    ok(`${w}: check-compose.sh is downloaded as it was verified`, download.suggestedFilename() === "check-compose.sh" && require("fs").readFileSync(await download.path(), "utf8").startsWith("#!/bin/sh\n"));
    await p.goBack(); await p.waitForTimeout(400);
    ok(`${w}: Back returns to the track`, await p.evaluate(() => location.hash === "#/practice/track-docker/f8" && document.getElementById("practice-title").textContent.includes("Docker")));
    await p.context().close();
  }
  for (const [w, text] of [[320], [390], [768], [1440], [390, 200], [1440, 200]]) {
    const p = await open(w, 900, "#/practice/track-docker", { text }); await p.evaluate(() => document.querySelectorAll(".practice-track details").forEach(d => { d.open = true; })); const over = [await overflow(p)];
    await p.evaluate(() => { location.hash = "#/practice/compose-katas"; }); await p.waitForTimeout(250); await p.evaluate(() => document.querySelectorAll(".practice-guide details").forEach(d => { d.open = true; })); over.push(await overflow(p));
    ok(`${w}${text ? ` at ${text}%` : ""}: no page wider than the screen with everything open`, over.every(x => x <= 0), over.join()); await p.context().close();
  }
  { const g = await open(390, 844, "#/practice/compose-katas/dc5", { url: guest }); ok("without signing in the guide opens too", await g.evaluate(() => document.activeElement.id === "guide-dc5-title")); await g.context().close(); }
  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
