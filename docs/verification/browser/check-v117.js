// v117: what the check of the live site found. The focus ring and the focus of a button in Safari; the names of downloaded
// files; code shown with its backticks; links that lead nowhere, hidden ones too; fields that make an iPhone zoom in.
// Runs in Chromium and, when it is installed (npx playwright install webkit), in WebKit, the engine of Safari.
// usage: node check-v117.js [folder for screenshots]
const pw = require("playwright");
const { readFileSync } = require("fs");
const shots = process.argv[2];
(async () => {
  const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${c ? "" : x}`);
  const base = "http://127.0.0.1:8765/", guest = "http://127.0.0.1:8767/";
  const errors = [];

  const run = async (name, b) => {
    const open = async (w, hash, { url = base } = {}) => {
      const touch = w <= 640, ctx = await b.newContext({ viewport: { width: w, height: touch ? 844 : 900 }, hasTouch: touch, isMobile: touch, acceptDownloads: true }), p = await ctx.newPage();
      p.on("pageerror", e => errors.push(`${name} ${w} ${hash}: ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${name} ${w} ${hash}: ${m.text()}`); });
      await p.goto(url + hash); await p.waitForTimeout(400); return p;
    };
    const focus = p => p.evaluate(() => { const a = document.activeElement, c = getComputedStyle(a); return { id: a.id || a.closest("[id]")?.id || a.tagName, tag: a.tagName, ring: c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0 }; });
    const tab = name === "webkit" ? "Alt+Tab" : "Tab"; // Safari walks over links only with Option

    // --- The ring: for the keyboard, not for the mouse and not for a finger
    {
      const p = await open(390, "#/cards/c1"), bad = [];
      for (const r of ["plan", "simulators", "cards"]) { await p.tap(`.bottom-nav [data-route="${r}"]`); await p.waitForTimeout(250); const f = await focus(p); if (f.ring || f.tag === "BODY") bad.push(`${r} ${JSON.stringify(f)}`); }
      for (const r of ["practice", "wiki", "quiz", "cheatsheet"]) { await p.tap("#more-open"); await p.waitForTimeout(150); await p.tap(`.more-sheet [data-route="${r}"]`); await p.waitForTimeout(250); const f = await focus(p); if (f.ring || f.tag === "BODY") bad.push(`${r} ${JSON.stringify(f)}`); }
      ok(`${name} 390: after a tap the heading has the focus and no ring in all seven sections`, !bad.length, bad.join(" | "));
      await p.tap("#more-open"); await p.waitForTimeout(150); await p.tap(".more-close"); await p.waitForTimeout(150);
      const back = await focus(p); ok(`${name} 390: the closed sheet gives the focus back to «Ещё»`, back.id === "more-open" && !back.ring, JSON.stringify(back));
      if (shots) { await p.tap('.bottom-nav [data-route="simulators"]'); await p.waitForTimeout(250); await p.screenshot({ path: `${shots}/v117-ring-${name}.png` }); }
      await p.context().close();
    }
    {
      const p = await open(1280, "#/practice/track-docker/f1"); const first = await focus(p);
      ok(`${name} 1280: a page opened by its address shows no ring until a key is pressed`, first.id === "guide-f1-title" && !first.ring, JSON.stringify(first));
      await p.keyboard.press(tab); const key = await focus(p); ok(`${name} 1280: the first key brings the ring back`, key.tag === "A" && key.ring, JSON.stringify(key));
      await p.mouse.click(3, 400); let found = false; for (let i = 0; i < 40 && !found; i++) { await p.keyboard.press(tab); found = await p.evaluate(() => document.activeElement.dataset?.route === "wiki"); }
      await p.keyboard.press("Enter"); await p.waitForTimeout(250); const h = await focus(p); ok(`${name} 1280: Enter on a section — the heading has the focus and the ring`, found && h.id === "wiki-title" && h.ring, JSON.stringify([found, h]));
      await p.click('.nav-tabs [data-route="plan"]'); await p.waitForTimeout(250); const m = await focus(p); ok(`${name} 1280: the same with the mouse — no ring`, m.id === "plan-week-title" && !m.ring, JSON.stringify(m));
      await p.click('.nav-tabs [data-route="wiki"]'); await p.waitForTimeout(250); await p.click("#wiki-query"); const field = await focus(p); ok(`${name} 1280: a field keeps its ring after the mouse`, field.id === "wiki-query" && field.ring, JSON.stringify(field));
      await p.context().close();
    }

    // The recall points of a card take the focus from script and have a ring rule of their own, stronger than the common one
    {
      const p = await open(1280, "#/cards/c12"), points = () => p.evaluate(() => { const a = document.activeElement, c = getComputedStyle(a); return `${a.classList.contains("card-anchors")} ${c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0}`; });
      await p.evaluate(() => showAnchors()); await p.waitForTimeout(150); const before = await points();
      await p.evaluate(() => { location.hash = "#/cards/c13"; }); await p.waitForTimeout(200); await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press("h"); await p.waitForTimeout(150); const key = await points();
      ok(`${name} 1280: the recall points of a card — no ring until a key is pressed, a ring after the key H`, before === "true false" && key === "true true", `${before} | ${key}`);
      await p.context().close();
    }

    // --- A pressed button has the focus: arrows and Escape go on from it
    {
      const p = await open(1280, "#/simulators/sim2/1"), at = () => p.evaluate(() => location.hash);
      await p.locator("#sim2 .step-pill").nth(2).click(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(80); const right = await at(); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(80);
      ok(`${name} 1280: the mouse on step 3, then the arrows — steps 4 and 2`, right === "#/simulators/sim2/4" && await at() === "#/simulators/sim2/2", `${right} ${await at()}`);
      await p.locator("#sim2 .step-pill").nth(10).click(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(80); ok(`${name} 1280: an arrow at the edge stays at the last step`, await at() === "#/simulators/sim2/11", await at());
      await p.click("#sim-picker > summary"); await p.keyboard.press("Escape"); await p.waitForTimeout(80);
      ok(`${name} 1280: Escape after the mouse folds the list of diagrams`, await p.evaluate(() => !document.getElementById("sim-picker").open));
      await p.context().close();
    }

    // --- The language of the diagrams changes in all the open ones: the pressed row stays where it is, the next press is not lost
    for (const w of [1280, 390]) {
      const p = await open(w, "#/practice/primitives"), moved = [], lost = [];
      const last = await p.evaluate(() => { const all = [...document.querySelectorAll("details[id^=flow-]")].slice(0, 9); all.forEach(d => { d.open = true; }); return new Promise(r => setTimeout(() => r(all.findLast(d => d.querySelector(".flow-modes") && d.querySelector(".flow-next")).id), 300)); });
      const f = p.locator(`#${last}`), row = f.locator(".flow-modes"), y = async () => (await row.boundingBox()).y; await row.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
      for (const mode of ["en", "self", "ru", "en", "ru"]) {
        const before = await y(); await f.locator(`[data-mode="${mode}"]`).click({ delay: 60 }); await p.waitForTimeout(300); const after = await y(); if (Math.abs(after - before) > 1) moved.push(`${mode} ${Math.round(after - before)}px`);
        const step = () => f.locator(".flow-cap small").textContent().then(s => s.match(/\d+/)[0]), from = await step(), go = f.locator(await f.locator(".flow-next").isEnabled() ? ".flow-next" : ".flow-prev"); await go.click({ delay: 60 }); await p.waitForTimeout(120); if (await step() === from) lost.push(mode);
      }
      ok(`${name} ${w}: switching the language with nine diagrams open — nothing moves, the next press works`, !moved.length && !lost.length, `moved ${moved.join()}; lost ${lost.join()}`);
      await p.context().close();
    }

    // --- Downloads: the name and the content of every button of the two Docker guides
    for (const guide of ["docker-katas", "compose-katas"]) {
      const p = await open(1280, `#/practice/${guide}`); await p.evaluate(() => document.querySelectorAll(".practice-guide details").forEach(d => { d.open = true; }));
      const want = await p.evaluate(g => GUIDES[g].sections.flatMap(s => [...(s.files || []), ...(s.solution || [])]).map(f => ({ name: f.name, code: f.code })), guide);
      const count = await p.locator(".practice-guide .practice-file-actions").count(), bad = [];
      for (let i = 0; i < count; i++) {
        if (i % 6 === 5) { await p.reload(); await p.waitForTimeout(250); await p.evaluate(() => document.querySelectorAll(".practice-guide details").forEach(d => { d.open = true; })); } // Chrome asks after ten files from one page
        const row = p.locator(".practice-guide .practice-file-actions").nth(i), { name: file, code } = want[i];
        const [d] = await Promise.all([p.waitForEvent("download", { timeout: 5000 }).catch(() => null), row.locator("button").nth(1).click()]);
        const note = await row.locator(".practice-copy-status").textContent(), dot = file.startsWith(".");
        if (!d) { bad.push(`${file}: nothing came`); continue; }
        if (d.suggestedFilename() !== (dot ? file.slice(1) : file)) bad.push(`${file} → ${d.suggestedFilename()}`);
        if (dot ? !note.includes(`mv ${file.slice(1)} ${file}`) : note !== "") bad.push(`${file}: note «${note}»`);
        if (readFileSync(await d.path(), "utf8") !== `${code}\n`) bad.push(`${file}: another content`);
      }
      ok(`${name} ${guide}: ${want.length} files keep their names, a dot at the start is explained`, count === want.length && !bad.length, `${count} buttons, ${bad.join(" | ")}`);
      await p.context().close();
    }

    // --- Fields: under 16px Safari on an iPhone zooms the page in
    {
      const p = await open(390, "#/practice/p-iterseq"), small = [];
      for (const h of ["#/practice/p-iterseq", "#/practice/track-docker", "#/quiz", "#/wiki", "#/cards", "#/plan/w4"]) {
        await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(250);
        small.push(...await p.evaluate(x => { document.querySelectorAll(".route-view:not(.hidden) details").forEach(d => { d.open = true; }); return [...document.querySelectorAll(".route-view:not(.hidden) :is(textarea, select, input:not([type=checkbox], [type=radio], [type=file]))")].filter(n => n.checkVisibility() && parseFloat(getComputedStyle(n).fontSize) < 16).map(n => `${x} ${n.id || n.className}`); }, h));
      }
      ok(`${name} 390: no field makes an iPhone zoom in`, !small.length, small.slice(0, 5).join(" | "));
      await p.context().close();
    }
  };

  const chromium = await pw.chromium.launch(); await run("chromium", chromium);
  let webkit = null; try { webkit = await pw.webkit.launch(); } catch { console.log("SKIP webkit is not installed"); }
  if (webkit) { await run("webkit", webkit); await webkit.close(); }

  // --- Every address of the site: no backtick in the text, no link that leads nowhere
  {
    const ctx = await chromium.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(); p.on("pageerror", e => errors.push(`walk: ${e.message}`)); await p.goto(guest); await p.waitForTimeout(400);
    const routes = await p.evaluate(() => ["#/plan", "#/quiz", "#/cheatsheet", "#/wiki", "#/practice", "#/practice/week/all", ...PLAN.weeks.flatMap((w, i) => [`#/plan/${w.id}`, `#/practice/week/${i + 1}`]), ...CARDS.map(c => `#/cards/${c.id}`), ...SIMULATORS.flatMap(s => s.steps.map((_, i) => `#/simulators/${s.id}/${i + 1}`)), ...PRACTICE.map(t => `#/practice/${t.id}`), ...Object.keys(GUIDES).map(g => `#/practice/${g}`), ...Object.keys(TRACKS).map(t => `#/practice/${t}`)]);
    const ticks = [], lost = new Set();
    for (const route of routes) {
      await p.evaluate(h => { location.hash = h; }, route); await p.waitForTimeout(25);
      const r = await p.evaluate(() => {
        const view = document.querySelector(".route-view:not(.hidden)"); view.querySelectorAll("details").forEach(d => { d.open = true; });
        const text = [], walk = document.createTreeWalker(view, NodeFilter.SHOW_TEXT);
        for (let n; (n = walk.nextNode());) if (n.nodeValue.includes("`") && !n.parentElement.closest("pre, code, textarea, script, style") && n.parentElement.checkVisibility()) text.push(n.nodeValue.trim().slice(0, 80));
        const leads = href => {
          const [r, x, y, z] = href.slice(2).split("/"), day = w => PLAN.weeks.find(q => q.id === x)?.days.some(d => PLAN_DAY_KEYS[d.label] === w);
          if (z !== undefined) return false;
          if (!x) return ["plan", "practice", "cards", "simulators", "wiki", "cheatsheet", "quiz"].includes(r);
          if (r === "cards" || r === "wiki") return !y && CARDS.some(c => c.id === x);
          if (r === "quiz") return !y && QUIZ_QUESTIONS.some(q => q.id === x);
          if (r === "plan") return PLAN.weeks.some(q => q.id === x) && (!y || day(y));
          if (r === "simulators") { const s = SIMULATORS.find(q => q.id === x); return !!s && (!y || (y >= 1 && y <= s.steps.length)); }
          if (r !== "practice") return false;
          if (x === "week") return y === "all" || (y >= 1 && y <= PLAN.weeks.length);
          if (GUIDES[x]) return !y || GUIDES[x].sections.some(s => s.id === y);
          if (TRACKS[x]) return !y || TRACKS[x].blocks.some(k => k.id === y || k.steps.some(s => s.id === y));
          return !y && PRACTICE.some(t => t.id === x);
        };
        return { text, lost: [...document.querySelectorAll('a[href^="#/"]')].map(a => a.getAttribute("href")).filter(h => !leads(h)) };
      });
      r.text.forEach(t => ticks.push(`${route} «${t}»`)); r.lost.forEach(h => lost.add(`${route} → ${h}`));
    }
    ok(`walk: ${routes.length} addresses, code is never shown with its backticks`, routes.length > 250 && !ticks.length, `${ticks.length}: ${ticks.slice(0, 4).join(" | ")}`);
    ok("walk: every link inside the site leads somewhere, the hidden ones too", !lost.size, [...lost].slice(0, 5).join(" | "));
    const look = await p.evaluate(async () => { location.hash = "#/plan/w4"; await new Promise(r => setTimeout(r, 150)); return { h1: [...document.querySelectorAll("h1")].map(n => n.textContent), q: document.getElementById("card-q-en").tagName, group: [...document.querySelectorAll("#view-plan .plan-links")].every(n => n.getAttribute("role") === "group"), count: getComputedStyle(document.querySelector(".tab-count")).color }; });
    ok("one first-level heading, the question of a card is a second-level one, the links of a task are a group", look.h1.join() === "Go Interview Prep" && look.q === "H2" && look.group, JSON.stringify(look));
    await ctx.close();
  }
  await chromium.close();
  ok("no page errors", !errors.length, [...new Set(errors)].slice(0, 5).join(" | "));
  const f = res.filter(r => r.startsWith("FAIL"));
  console.log(f.join("\n")); console.log(`${res.length - f.length}/${res.length} passed`);
  process.exit(f.length ? 1 : 0);
})();
