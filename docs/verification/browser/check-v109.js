// v109: наглядные схемы итераторов в справке #/practice/iterators — 9 схем по разделам, первая в разделе раскрыта.
// Каждая схема проходится по шагам во всех вариантах (цикл без «магии», «Другой запуск», примеры цепочки, без остановки),
// и нарисованное сверяется с data/flows.js. Телефон: подпись и кнопки закреплены внизу, строки кода не обрезаны.
// С v111 — английский на каждом шаге, «Расскажу сам» прячет подпись, под схемой вопрос собеседования, опоры, ответ и 🔊.
const { chromium } = require("playwright");
const base = "http://127.0.0.1:8765/";
const SECTIONS = { seq: ["order"], stop: ["defer", "broken"], std: ["backward", "keys"], lazy: ["endless", "lines", "chain"], pull: ["pull"] };
const CARDS = [["c75", "seq", "Итераторы: схема по шагам", /yield/], ["c37", "pull", "iter.Pull: схема по шагам", /iter\.Pull/]];

// Runs in the page: what is wrong with the step that is drawn now. `at` — {variant, k} or {example, variant, k}.
function drawn({ id, at }) {
  const bad = [], flow = FLOWS[id], root = document.querySelector(`#flow-${id} .flow`);
  const steps = flow.type === "chain" ? flow.examples[at.example].variants[at.variant].steps : flow.variants[at.variant];
  const step = steps[at.k], plain = step.cap.replace(/`([^`]+)`/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1");
  const need = (c, what) => { if (!c) bad.push(`${id} ${JSON.stringify(at)}: ${what}`); };
  const cap = root.querySelector(".flow-cap"), dots = [...root.querySelectorAll(".flow-dots i")];
  need(cap.textContent === `Шаг ${at.k + 1} из ${steps.length}${plain}`, `caption «${cap.textContent}»`);
  need(cap.classList.contains("is-ask") === (step.ask === true), "ask frame");
  need(dots.length === steps.length && dots.findIndex(d => d.classList.contains("is-here")) === at.k && dots.filter(d => d.classList.contains("is-past")).length === at.k, "dots");
  need(root.querySelector(".flow-prev").disabled === (at.k === 0) && root.querySelector(".flow-next").disabled === (at.k === steps.length - 1), "buttons at the ends");
  const moves = [...root.querySelectorAll(".flow-move")].filter(n => n.offsetParent).map(n => n.textContent);
  if (flow.type === "pair") {
    const hot = [...root.querySelectorAll(".flow-line.is-hot")].map(n => n.dataset.line).sort().join();
    need(hot === [...step.hot].sort().join(), `hot lines ${hot}`);
    need([...root.querySelectorAll(".flow-stage > .flow-lane")].map(l => l.classList.contains("is-on")).join() === [step.on === "left", step.on === "right"].join(), "active lane");
    need([...root.querySelectorAll(".flow-tag")].map(t => (getComputedStyle(t).visibility === "visible" ? t.textContent : "")).join() === ["left", "right"].map(side => (step.on === side ? "▶ работает" : step.rest || "")).join(), "tags");
    need(moves.join() === (step.fly ? step.fly[2] : ""), `flying ${moves.join()}`);
    need([...root.querySelectorAll(".flow-vars .flow-chip")].map(n => n.textContent).join() === step.vars.flatMap(v => v.items.map(i => i[0])).join(), "values");
  } else {
    const data = flow.examples[at.example].variants[at.variant];
    need([...root.querySelectorAll(".flow-column .flow-lane")].map((l, i) => (l.classList.contains("is-on") ? i : "")).join("") === [...step.at].sort().join(""), "active lanes");
    need(root.querySelectorAll(".flow-row:not(.is-hidden)").length === step.rows, "history rows");
    need(root.querySelector(".flow-column .flow-code .flow-slot").textContent === step.state, "loop state");
    // The colour of a band is the answer for its value: the question must not show it.
    if (step.ask) need(!root.querySelector(".flow-band.is-stop:not(.is-hidden)"), "the question shows the answer");
    const limit = flow.examples[at.example].code.filter(l => l[0] === "limit").length;
    need(root.querySelectorAll(".flow-listing .flow-line").length === flow.examples[at.example].code.length - (at.variant ? limit : 0), "code without the stop line");
    need(root.querySelectorAll(".flow-row").length === data.rows.length, "all history rows are built");
  }
  // A line that does not fit is cut silently: the panel has no scrolling of its own.
  for (const line of root.querySelectorAll(".flow-line")) if (line.offsetParent && line.scrollWidth > line.clientWidth + 1) bad.push(`${id} ${JSON.stringify(at)}: cut «${line.textContent}»`);
  if (document.documentElement.scrollWidth > innerWidth) bad.push(`${id} ${JSON.stringify(at)}: page overflow`);
  return bad;
}

(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${c ? "" : x}`);
  const errors = [];
  const open = async (w, h, options = {}) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, ...options })).newPage();
    p.on("pageerror", e => errors.push(`${w} ${e.message}`)); p.on("console", m => { if (m.type() === "error") errors.push(`${w} ${m.text()}`); });
    return p;
  };
  const guide = async (p, section = "") => { await p.goto(`${base}#/practice/iterators${section}`); await p.waitForSelector(".flow-block .flow-cap"); };
  const unfold = async (p, id) => { const f = p.locator(`#flow-${id}`); if (!(await f.evaluate(n => n.open))) await f.locator("> summary").click(); await f.locator(".flow-cap").waitFor(); return f; };
  // From the first step to the last one, comparing every step with the data.
  const walk = async (p, id, where) => {
    const bad = [], next = p.locator(`#flow-${id} .flow-next`);
    for (let k = 0; ; k++) {
      bad.push(...await p.evaluate(drawn, { id, at: { ...where, k } }));
      if (await next.isDisabled() || k > 60) return bad;
      await next.click();
    }
  };
  const back = async (p, id) => { const prev = p.locator(`#flow-${id} .flow-prev`); while (await prev.isEnabled()) await prev.click(); };

  for (const [w, h] of [[1280, 900], [768, 1000], [390, 844], [320, 700]]) {
    const p = await open(w, h);
    await guide(p);
    const blocks = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll(".practice-guide-section")].map(s => [s.id.split("-").pop(), [...s.querySelectorAll(".flow-block")].map(f => [f.id.slice(5), f.open])]).filter(([, f]) => f.length)));
    ok(`${w}: 9 diagrams, each in its section, only the first of a section is open`, JSON.stringify(blocks) === JSON.stringify(Object.fromEntries(Object.entries(SECTIONS).map(([s, ids]) => [s, ids.map((id, i) => [id, i === 0])]))), JSON.stringify(blocks));

    for (const id of Object.values(SECTIONS).flat()) {
      const f = await unfold(p, id), bad = [];
      const flow = await p.evaluate(i => ({ type: FLOWS[i].type, raw: !!FLOWS[i].right?.raw, variants: FLOWS[i].variants?.length, examples: FLOWS[i].examples?.map(e => ({ tab: e.tab, toggle: !!e.toggle })), hook: FLOWS[i].hook.replace(/[`]|\*\*/g, "") }), id);
      if (flow.type === "pair") {
        bad.push(...await walk(p, id, { variant: 0 }));
        if (flow.raw) { // the same loop by hand: all lines the steps point to must exist there too
          await back(p, id); await f.locator(".flow-options input").check();
          if (!/return (true|false)/.test(await f.locator(".flow-stage .flow-lane").nth(1).textContent())) bad.push(`${id}: the loop by hand is not shown`);
          bad.push(...await walk(p, id, { variant: 0 }));
          await f.locator(".flow-options input").uncheck();
        }
        for (let v = 1; v < flow.variants; v++) { // the button jumps to the end of another run
          await f.locator(".flow-options:not(.flow-modes) button").click();
          await back(p, id); bad.push(...await walk(p, id, { variant: v }));
        }
      } else {
        for (const [i, e] of flow.examples.entries()) {
          await f.getByRole("button", { name: e.tab }).click();
          bad.push(...await walk(p, id, { example: i, variant: 0 }));
          const toggle = f.locator(".flow-options label");
          if (await toggle.isVisible() !== e.toggle) bad.push(`${e.tab}: toggle`);
          if (e.toggle) { await toggle.click(); bad.push(...await walk(p, id, { example: i, variant: 1 })); }
        }
      }
      if (!(await f.locator(".flow-hook").textContent()).includes(flow.hook)) bad.push(`${id}: «Запомнить»`);
      ok(`${w}: ${id} — every step is drawn as in the data, no cut code, no overflow`, bad.length === 0, bad.slice(0, 4).join(" | "));
    }

    // Between steps nothing moves from under the finger: neither the buttons nor the code. On a phone the caption and the
    // buttons stay above the bottom navigation, and at 390×844 a pair of panels fits above them whole.
    for (const id of Object.values(SECTIONS).flat()) {
      const f = p.locator(`#flow-${id}`), seen = new Set(), out = [];
      if (id === "chain") await f.locator(".flow-options:not(.flow-modes) button").first().click(); else await back(p, id);
      await f.locator(".flow-panel").first().evaluate(n => window.scrollTo(0, scrollY + n.getBoundingClientRect().top - (innerWidth <= 640 ? 0 : 420)));
      while (true) {
        const d = await f.evaluate(n => {
          const top = x => Math.round(x.getBoundingClientRect().top), dock = n.querySelector(".flow-dock").getBoundingClientRect(), nav = document.querySelector(".bottom-nav").getBoundingClientRect();
          return {
            still: [top(n.querySelector(".flow-next")), ...[...n.querySelectorAll(".flow-stage .flow-line, .flow-column .flow-lane")].map(top)].join(),
            low: [...n.querySelectorAll(".btn")].filter(x => x.offsetParent && x.offsetHeight < 44).map(x => x.textContent),
            under: Math.round(dock.bottom - (nav.height ? nav.top : innerHeight)), hidden: Math.round(n.querySelector(".flow-panel").getBoundingClientRect().bottom - dock.top)
          };
        });
        seen.add(d.still);
        if (d.low.length || (w <= 640 && d.under > 1) || (w === 390 && d.hidden > 0)) out.push(JSON.stringify({ ...d, still: undefined }));
        if (await f.locator(".flow-next").isDisabled()) break;
        await f.locator(".flow-next").click();
      }
      ok(`${w}: ${id} — buttons and code stay in place between steps; buttons at least 44 px${w <= 640 ? ", above the bottom navigation" : ""}${w === 390 ? "; the diagram fits above them" : ""}`, seen.size === 1 && out.length === 0, `${seen.size} positions ${out.slice(0, 3).join(" | ")}`);
    }
    // English and «Расскажу сам» on every step: the variant that is open now is the last one, the chain — in every example.
    if (w === 1280 || w === 390) for (const id of Object.values(SECTIONS).flat()) {
      const f = await unfold(p, id), bad = [], next = f.locator(".flow-next"), third = f.locator(".flow-play"), cap = f.locator(".flow-cap"), plain = s => s.replace(/`([^`]+)`/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1");
      const flow = await p.evaluate(i => { const x = FLOWS[i]; return { hookEn: x.hookEn, talk: x.talk, lists: (x.examples ? x.examples.map(e => ({ tab: e.tab, steps: e.variants[0].steps })) : [{ steps: x.variants.at(-1) }]).map(l => ({ tab: l.tab, steps: l.steps.map(({ en, ask }) => ({ en, ask })) })) }; }, id);
      for (const { tab, steps } of flow.lists) {
        if (tab) await f.getByRole("button", { name: tab }).click(); else await back(p, id);
        for (const [k, s] of steps.entries()) {
          const want = `Step ${k + 1} of ${steps.length}${plain(s.en)}`;
          await f.locator('[data-mode="en"]').click();
          if (await cap.textContent() !== want) bad.push(`${tab || ""} ${k + 1}: EN «${await cap.textContent()}»`);
          await f.locator('[data-mode="self"]').click();
          const hidden = await cap.textContent();
          if (s.ask ? hidden !== want : hidden.includes(plain(s.en))) bad.push(`${tab || ""} ${k + 1}: self «${hidden}»`);
          if (!s.ask) { await third.click(); if (await cap.textContent() !== want) bad.push(`${tab || ""} ${k + 1}: shown «${await cap.textContent()}»`); }
          if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) bad.push(`${k + 1}: overflow`);
          if (await next.isEnabled()) await next.click();
        }
      }
      const talk = f.locator(".flow-talk"), answer = talk.locator("details").nth(1);
      if (!(await f.locator(".flow-hook").textContent()).includes(plain(flow.hookEn)) || !(await talk.locator("> p").textContent()).includes(flow.talk.q) || await answer.locator("p").isVisible()) bad.push("hook, question or an answer that is not hidden");
      await answer.locator("summary").click();
      if (await answer.locator("p").textContent() !== flow.talk.en || !(await answer.locator(".tts-play").isVisible())) bad.push("answer or 🔊");
      await answer.locator("summary").click(); await f.locator('[data-mode="ru"]').click();
      ok(`${w}: ${id} — every step in English, «Расскажу сам» hides it until asked, the interview answer has 🔊`, bad.length === 0, bad.slice(0, 3).join(" | "));
    }
    if (w <= 640) {
      const f = p.locator("#flow-chain");
      const shown = [];
      for (const name of ["История", "Код", "Сейчас"]) {
        await f.getByRole("button", { name, exact: true }).click();
        shown.push(await f.evaluate(n => [...n.querySelectorAll(".flow-tri > .flow-panel")].map(x => (x.offsetParent ? 1 : 0)).join("")));
      }
      ok(`${w}: chain — «Сейчас / История / Код» show one part at a time`, shown.join() === "010,001,100", shown.join());
    } else {
      ok(`${w}: chain — all three parts are visible, no part switcher`, await p.evaluate(() => [...document.querySelectorAll("#flow-chain .flow-tri > .flow-panel")].every(x => x.offsetParent) && !document.querySelector("#flow-chain .flow-panes").offsetParent));
    }

    // Cards lead to the section with the diagram.
    for (const [card, section, label, title] of CARDS) {
      await p.goto(`${base}#/cards/${card}`); await p.reload(); await p.waitForSelector("#view-cards");
      const link = p.locator(`a[href="#/practice/iterators/${section}"]`).filter({ hasText: label });
      await link.first().waitFor({ state: "attached", timeout: 5000 }).catch(() => {});
      const n = await link.count();
      if (!n) { ok(`${w}: ${card} — button «${label}»`, false, "no button"); continue; }
      if (!(await link.first().isVisible())) await p.keyboard.press("Space"); // the answer is hidden until asked for
      await link.first().click(); await p.waitForSelector(".flow-block .flow-cap"); await p.waitForTimeout(200);
      const f = await p.evaluate(() => ({ focus: document.activeElement.textContent, top: Math.round(document.activeElement.getBoundingClientRect().top) }));
      ok(`${w}: ${card} — button «${label}» opens the section, focus on its title`, title.test(f.focus) && f.top >= 0 && f.top < h, JSON.stringify(f));
    }
    await p.context().close();
  }

  // Autoplay with a fake clock: it waits for the reader on the question, goes on after a press and stops at the end.
  {
    const p = await open(1280, 900);
    await p.clock.install({ time: new Date("2026-12-30T10:00:00+01:00") });
    await guide(p); const f = await unfold(p, "lines");
    const step = async () => +(await f.locator(".flow-cap small").textContent()).match(/\d+/)[0];
    const play = f.locator(".flow-play");
    await play.click(); const first = await step(); await p.clock.runFor(3400 * 3);
    ok("autoplay: the first press moves at once, then one step per 3.4 s", first === 2 && await step() === 5 && /Пауза/.test(await play.textContent()), `${first} ${await step()}`);
    await p.clock.runFor(3400 * 30);
    ok("autoplay: stops on «Угадай» and waits", await step() === 12 && /Сам/.test(await play.textContent()), `${await step()} ${await play.textContent()}`);
    await play.click(); await p.clock.runFor(3400 * 30);
    ok("autoplay: goes on after a press and stops at the last step", await step() === 18 && /Сам/.test(await play.textContent()), `${await step()}`);
    await play.click();
    ok("autoplay: a press at the end starts over", await step() === 1, `${await step()}`);
    await f.locator(".flow-next").click(); const paused = await step(); await p.clock.runFor(3400 * 5);
    ok("autoplay: a manual step stops it", await step() === paused && paused === 2, `${paused} ${await step()}`);
    await play.click(); await f.locator("> summary").click(); await p.clock.runFor(3400 * 5); await f.locator("> summary").click();
    ok("autoplay: folding the diagram stops it", await step() === 3 && /Сам/.test(await play.textContent()), `${await step()}`);

    // Keyboard: the button under focus gets disabled at the ends, and the focus must not be lost.
    const next = f.locator(".flow-next"); await next.focus();
    for (let i = 0; i < 40 && await next.isEnabled(); i++) await p.keyboard.press("Enter");
    const atEnd = await p.evaluate(() => document.activeElement.className);
    for (let i = 0; i < 40 && await f.locator(".flow-prev").isEnabled(); i++) await p.keyboard.press("Enter");
    const atStart = await p.evaluate(() => document.activeElement.className);
    ok("keyboard: at the last step focus goes to «Назад», at the first one to «Дальше»", /flow-prev/.test(atEnd) && /flow-next/.test(atStart), `${atEnd} | ${atStart}`);

    // The mouse stays on «Дальше» when it gets disabled on the last step: the label must not merge with the background.
    const o = await unfold(p, "order"); while (await o.locator(".flow-next").isEnabled()) await o.locator(".flow-next").click();
    await p.waitForTimeout(500); // the colour changes with a transition
    const look = await o.locator(".flow-next").evaluate(n => ({ hover: n.matches(":hover"), bg: getComputedStyle(n).backgroundColor, accent: (() => { const x = document.createElement("i"); x.style.color = "var(--accent)"; n.append(x); const c = getComputedStyle(x).color; x.remove(); return c; })() }));
    ok("the disabled «Дальше» under the mouse keeps its background", look.hover && look.bg === look.accent, JSON.stringify(look));

    // A row of the history is a way back to its step.
    const c = await unfold(p, "chain"); while (await c.locator(".flow-next").isEnabled()) await c.locator(".flow-next").click();
    await c.locator(".flow-row").nth(2).locator(".flow-hit").click({ force: true });
    const want = await p.evaluate(() => FLOWS.chain.examples[0].variants[0].rows[2].step + 1);
    ok("chain: a press on a history row returns to its step", +(await c.locator(".flow-cap small").textContent()).match(/\d+/)[0] === want, `${await c.locator(".flow-cap small").textContent()} want ${want}`);
    await p.context().close();
  }

  // Reduced motion: the value is in its place at once.
  for (const [motion, moving] of [["reduce", false], ["no-preference", true]]) {
    const p = await open(1280, 900, { reducedMotion: motion });
    await guide(p); await p.click("#flow-order .flow-next");
    const n = await p.evaluate(() => [document.querySelectorAll("#flow-order .flow-move").length, document.querySelector("#flow-order .flow-move").getAnimations().length]);
    ok(`prefers-reduced-motion: ${motion} — the value ${moving ? "flies" : "does not fly"}`, n[0] === 1 && (n[1] > 0) === moving, n.join());
    await p.context().close();
  }

  ok("no console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
  console.log(res.filter(r => r.startsWith("FAIL")).join("\n")); console.log(`${res.filter(r => r.startsWith("PASS")).length}/${res.length} passed`);
  await b.close();
})();
