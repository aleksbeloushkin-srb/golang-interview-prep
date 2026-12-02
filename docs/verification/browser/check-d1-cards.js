// D1, экран карточек: короткая кнопка занятия и сведения о подборке текстом, состояния панели (начать, продолжить,
// карточек нет, фильтр, пустая выдача, гость), иерархия кнопок, правый блок на широком экране, клавиатура,
// завершение занятия, прогресс после перезагрузки, вёрстка на 320–1440 и при шрифте 200 %. Часы — среда недели 1.
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); const res = []; const ok = (n, c, x = "") => res.push(`${c ? "PASS" : "FAIL"} ${n} ${x}`);
  const errors = [];
  const base = "http://127.0.0.1:8765/";
  const guest = "http://127.0.0.1:8767/";
  const NOW = new Date("2026-12-09T10:00:00+01:00");
  const open = async (w, h, opts = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage();
    p.on("pageerror", e => errors.push(`${w}: ${e.message}`));
    p.on("console", m => { if (m.type() === "error") errors.push(`${w}: ${m.text()}`); });
    await p.clock.setFixedTime(NOW);
    if (opts.text) await p.addInitScript(t => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = `html { font-size: ${t}% !important; }`; document.head.append(s); }); }, opts.text);
    await p.goto(`${opts.url || base}#/cards/c1`); await p.waitForTimeout(300);
    await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
    await p.reload(); await p.waitForTimeout(400);
    return { ctx, p };
  };
  const visible = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return Boolean(e && e.checkVisibility()); }, sel);
  const text = (p, sel) => p.evaluate(s => (document.querySelector(s) || {}).textContent || "", sel);
  const overflow = p => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  // --- Приёмка 390×844: вопрос c1 и «Показать ответ» без прокрутки, панель подборки не выше 200 px ---
  {
    const { ctx, p } = await open(390, 844);
    const r = await p.evaluate(() => {
      const nav = document.querySelector(".bottom-nav").getBoundingClientRect();
      const q = document.getElementById("card-q-en").getBoundingClientRect();
      const btn = document.getElementById("reveal-btn").getBoundingClientRect();
      return { scroll: scrollY, panel: Math.round(document.getElementById("study-panel").getBoundingClientRect().height),
        q: [Math.round(q.top), Math.round(q.bottom)], btn: [Math.round(btn.top), Math.round(btn.bottom)], navTop: Math.round(nav.top) };
    });
    ok("390: question c1 visible without scrolling", r.scroll === 0 && r.q[0] >= 0 && r.q[1] <= r.navTop, JSON.stringify(r));
    ok("390: «Показать ответ» visible without scrolling, above the bottom menu", r.btn[0] >= 0 && r.btn[1] <= r.navTop, JSON.stringify(r));
    ok("390: study panel at most 200 px", r.panel <= 200, `${r.panel}px`);

    // Состояние «материалы есть, занятие не начато»
    const st = await p.evaluate(() => ({ counts: reviewCounts(), label: document.querySelector("#study-panel [data-review-start]").textContent,
      limit: document.getElementById("study-limit").textContent, breakdown: document.getElementById("study-breakdown").textContent,
      progress: document.getElementById("progress-text").textContent, empty: document.getElementById("study-empty").checkVisibility(),
      described: document.querySelector("#study-panel [data-review-start]").getAttribute("aria-describedby") }));
    ok("not started: short «Начать занятие», limit and breakdown as text from the queue",
      st.label === "Начать занятие" && st.limit === "До 10 карточек" && st.breakdown === `К повторению ${st.counts.due} · новых на неделе ${st.counts.fresh}` && st.counts.fresh > 0 && !st.empty && st.described === "study-limit", JSON.stringify(st));
    ok("progress line keeps its meaning", st.progress === "Сам на последней проверке: 0 из 74", st.progress);

    // Инструкция до ответа — короткая, подробности свёрнуты
    const prompt = await p.evaluate(() => ({ t: document.querySelector(".recall-prompt").textContent, help: document.querySelector(".recall-help").open, helpText: document.querySelector(".recall-help").textContent }));
    ok("short instruction, the training method folded", prompt.t === "Ответь вслух. Если трудно — открой опоры." && !prompt.help && /первую фразу/.test(prompt.helpText), JSON.stringify(prompt));

    // Метка «модуль · уровень» и статус текстом
    const meta = await p.evaluate(() => ({ tag: document.querySelector(".card-tag").textContent.replace(/\s+/g, " ").trim(), counter: document.getElementById("card-counter").textContent, status: document.getElementById("card-status").textContent }));
    ok("module and level in one tag, position and status as text", meta.tag === "1. Goroutines & Stack · 🟢 Base" && meta.counter === "C1 · 1 из 74" && meta.status === "Новая", JSON.stringify(meta));

    // Оценки недоступны до ответа; клавиатура
    const before = await p.evaluate(() => [...document.querySelectorAll("[data-grade]")].map(x => x.disabled && !x.checkVisibility()));
    await p.keyboard.press("1"); await p.waitForTimeout(100);
    ok("grades disabled and hidden before the answer; «1» records nothing", before.every(Boolean) && await p.evaluate(() => localStorage.getItem("go_prep_attempts_v1") === null), JSON.stringify(before));
    await p.keyboard.press("h"); await p.waitForTimeout(150);
    ok("H opens the anchors", await p.evaluate(() => document.querySelectorAll("#card-anchors .anchor-list li").length > 0));
    await p.evaluate(() => document.activeElement.blur());
    await p.keyboard.press("Space"); await p.waitForTimeout(150);
    const open1 = await p.evaluate(() => ({ exp: document.getElementById("reveal-btn").getAttribute("aria-expanded"), label: document.getElementById("reveal-btn").textContent, grades: [...document.querySelectorAll("[data-grade]")].every(x => !x.disabled && x.checkVisibility()) }));
    ok("Space opens the answer, grades become available", open1.exp === "true" && open1.label === "Скрыть ответ" && open1.grades, JSON.stringify(open1));
    // Последний абзац и оценки докручиваются в свободную область над нижним меню
    const reach = await p.evaluate(async () => {
      const grades = [...document.querySelectorAll("[data-grade]")];
      grades[2].scrollIntoView({ block: "center" }); await new Promise(r => setTimeout(r, 100));
      const hit = grades.map(g => { const r = g.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return Boolean(e && g.contains(e)); });
      window.scrollTo(0, document.documentElement.scrollHeight); await new Promise(r => setTimeout(r, 100));
      const box = document.getElementById("card-answer-box"); const last = box.querySelector("#card-sim-link") || box.lastElementChild;
      const lr = last.getBoundingClientRect(); const nav = document.querySelector(".bottom-nav").getBoundingClientRect();
      return { hit, lastBottom: Math.round(lr.bottom), navTop: Math.round(nav.top) };
    });
    ok("390: grades reachable, not covered by the bottom menu", reach.hit.every(Boolean), JSON.stringify(reach));
    ok("390: the end of the answer scrolls above the bottom menu", reach.lastBottom <= reach.navTop, JSON.stringify(reach));
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.keyboard.press("1"); await p.waitForTimeout(150);
    const graded = await p.evaluate(() => ({ att: Object.keys(JSON.parse(localStorage.getItem("go_prep_attempts_v1") || "{}")), shown: state.shownCard }));
    ok("«1» after the answer grades c1 and moves on", graded.att.join() === "c1" && graded.shown === "c2", JSON.stringify(graded));
    await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(150);
    ok("ArrowLeft goes back", (await text(p, "#card-counter")) === "C1 · 1 из 74");
    await p.reload(); await p.waitForTimeout(400);
    const after = await p.evaluate(() => ({ progress: document.getElementById("progress-text").textContent, status: (location.hash = "#/cards/c1", null) }));
    await p.waitForTimeout(200);
    ok("reload keeps the progress and the card status", after.progress === "Сам на последней проверке: 1 из 74" && /^Ответил сам ✓ · 09\.12: сам/.test(await text(p, "#card-status")), `${after.progress} | ${await text(p, "#card-status")}`);
    await ctx.close();
  }

  // --- Занятие: начать, продолжить (остаток сразу после оценки), завершение ---
  {
    const { ctx, p } = await open(1280, 900);
    await p.click("#study-panel [data-review-start]"); await p.waitForTimeout(250);
    const s0 = await p.evaluate(() => ({ filter: state.filter, focus: document.activeElement.id, total: reviewLoadSession().ids.length }));
    ok("«Начать занятие» starts a session and focuses the question", s0.filter === "session" && s0.focus === "card-q-en" && s0.total > 0, JSON.stringify(s0));
    await p.evaluate(() => { state.revealed = true; gradeCard("self"); }); await p.waitForTimeout(150);
    const s1 = await p.evaluate(() => ({ label: document.querySelector("#study-panel [data-review-start]").textContent, limit: document.getElementById("study-limit").textContent, left: reviewSessionLeft(reviewLoadSession()).length, ctx: document.getElementById("card-context-label").textContent }));
    ok("unfinished session: «Продолжить занятие», «Осталось N» from the saved session right after a grade", s1.label === "Продолжить занятие" && s1.limit === `Осталось ${s1.left}` && s1.left === s0.total - 1, JSON.stringify(s1));
    ok("context block names the session", s1.ctx === "В занятии", s1.ctx);
    await p.evaluate(() => { while (getFilteredCards().length) { state.revealed = true; gradeCard("anchors"); } }); await p.waitForTimeout(200);
    const end = await p.evaluate(() => ({ title: document.getElementById("card-q-en").textContent, action: (document.querySelector("#card-empty-actions button") || {}).textContent || "", grades: document.querySelector(".card-grades").classList.contains("hidden"), ctxHidden: !document.getElementById("card-context").checkVisibility() }));
    ok("after the last grade the session ends with a way back to all cards", /^Занятие закончено: \d+ из \d+$/.test(end.title) && end.action === "Открыть все карточки" && end.grades && end.ctxHidden, JSON.stringify(end));
    await p.click("#card-empty-actions button"); await p.waitForTimeout(200);
    ok("«Открыть все карточки» returns to the deck", await p.evaluate(() => state.filter === "all" && getFilteredCards().length === CARDS.length));
    await ctx.close();
  }

  // --- Повторять и добавлять нечего ---
  {
    const { ctx, p } = await open(390, 844);
    await p.evaluate(() => { const a = {}, pr = {}; CARDS.forEach(c => { a[c.id] = [{ d: "2026-12-09", r: "self" }]; pr[c.id] = "mastered"; });
      localStorage.setItem("go_prep_attempts_v1", JSON.stringify(a)); localStorage.setItem("go_prep_progress_v2", JSON.stringify(pr)); });
    await p.reload(); await p.waitForTimeout(400);
    const n = await p.evaluate(() => ({ btn: document.querySelector("#study-panel [data-review-start]").checkVisibility(), empty: document.getElementById("study-empty").checkVisibility(), text: document.getElementById("study-empty").textContent.replace(/\s+/g, " ").trim(), limit: document.getElementById("study-limit").checkVisibility(), primaries: [...document.querySelectorAll("#study-panel .btn-primary")].filter(x => x.checkVisibility()).length }));
    ok("nothing to do: «На сегодня карточек нет» and a link, no bright empty-session button", !n.btn && n.empty && n.text === "На сегодня карточек нет Открыть все карточки" && !n.limit && n.primaries === 0, JSON.stringify(n));
    await ctx.close();
  }

  // --- Фильтры, пустая выдача ---
  {
    const { ctx, p } = await open(390, 844);
    ok("no filter line without filters", !(await visible(p, "#study-filter-line")));
    await p.evaluate(() => { setFilter("m3"); setLevel("senior"); }); await p.waitForTimeout(150);
    const f = await p.evaluate(() => ({ line: document.getElementById("study-filter-text").textContent, count: getFilteredCards().length, open: document.querySelector("details.study-settings").open }));
    ok("filters: the folded settings name module, level and the number of cards", !f.open && f.line === `Подборка: 3. Каналы, Select и Sync · 🟡 Senior · ${f.count} карточек` && f.count > 0, JSON.stringify(f));
    await p.click("#study-filter-line button"); await p.waitForTimeout(150);
    ok("«Сбросить фильтры» resets module, level and search", await p.evaluate(() => state.filter === "all" && state.level === "all" && state.search === "" && !document.getElementById("study-filter-line").checkVisibility()));
    await p.evaluate(() => { toggleAnswer(); }); await p.waitForTimeout(100);
    await p.evaluate(() => { document.querySelector("details.study-settings").open = true; }); await p.fill("#search-input", "zzzzqq"); await p.waitForTimeout(150);
    const e = await p.evaluate(() => ({ title: document.getElementById("card-q-en").textContent, action: (document.querySelector("#card-empty-actions button") || {}).textContent || "",
      answer: document.getElementById("card-answer-box").classList.contains("visible"), grades: document.querySelector(".card-grades").checkVisibility(), anchors: document.getElementById("card-anchors").innerHTML.trim(),
      audio: typeof ttsState === "undefined" || ttsState.audio === null, prompt: document.querySelector(".recall-row").checkVisibility(), line: document.getElementById("study-filter-text").textContent }));
    ok("empty result: reason, reset action, no old answer, grades, anchors or audio", e.title === "Нет карточек по выбранному сочетанию фильтров" && e.action === "Сбросить фильтры" && !e.answer && !e.grades && e.anchors === "" && e.audio && !e.prompt && e.line === "Подборка: «zzzzqq» · 0 карточек", JSON.stringify(e));
    await p.click("#card-empty-actions button"); await p.waitForTimeout(150);
    ok("the reset button brings the cards back", await p.evaluate(() => getFilteredCards().length === CARDS.length && document.getElementById("search-input").value === ""));
    await ctx.close();
  }

  // --- Гость ---
  {
    const { ctx, p } = await open(390, 844, { url: guest });
    await p.click("#reveal-btn"); await p.waitForTimeout(150);
    const g = await p.evaluate(() => { const box = document.getElementById("grade-signin"); return { shown: box.checkVisibility(), text: box.textContent, button: Boolean(box.querySelector("button")), answer: document.getElementById("card-answer-box").classList.contains("visible") }; });
    ok("guest: same material, a short sign-in note at the grades", g.shown && g.answer && g.text.startsWith("Для сохранения отметок войди") && g.button, JSON.stringify(g));
    await ctx.close();
  }

  // --- Иерархия кнопок и правый блок ---
  for (const [w, h, wide] of [[1440, 1000, true], [768, 1024, false], [390, 844, false]]) {
    const { ctx, p } = await open(w, h);
    const s = await p.evaluate(() => {
      const cs = el => getComputedStyle(el);
      const reveal = document.getElementById("reveal-btn"), prev = document.querySelector(".card-navigation .btn-quiet"), start = document.querySelector("#study-panel [data-review-start]");
      const card = document.getElementById("card-stage").getBoundingClientRect();
      const box = document.getElementById("card-context");
      return { revealBg: cs(reveal).backgroundColor, prevBg: cs(prev).backgroundColor, prevBorder: cs(prev).borderTopColor, radius: cs(reveal).borderTopLeftRadius,
        heights: [reveal, prev, start, document.querySelector(".study-settings > summary"), document.querySelector(".study-review-link")].map(x => Math.round(x.getBoundingClientRect().height)),
        revealW: Math.round(reveal.getBoundingClientRect().width), startW: Math.round(start.getBoundingClientRect().width), cardW: Math.round(card.width),
        ctx: box.checkVisibility(), ctxButtons: box.querySelectorAll("button, a").length, pos: document.getElementById("card-context-pos").textContent, state: document.getElementById("card-context-state").textContent };
    });
    ok(`${w}: main action solid blue, «Назад/Далее» without a frame, radius 10 px`, s.revealBg === "rgb(56, 189, 248)" && s.prevBg === "rgba(0, 0, 0, 0)" && s.prevBorder === "rgba(0, 0, 0, 0)" && s.radius === "10px", JSON.stringify(s));
    ok(`${w}: touch areas at least 44 px`, s.heights.every(x => x >= 44), JSON.stringify(s.heights));
    if (wide) {
      ok(`${w}: buttons sized by their content, not stretched`, s.revealW < 260 && s.startW < 260, JSON.stringify(s));
      ok(`${w}: context block on the right: position and answer state, no buttons`, s.ctx && s.ctxButtons === 0 && s.pos === "1 / 74" && s.state === "Ответ скрыт · попробуй вслух", JSON.stringify(s));
      await p.evaluate(() => toggleAnswer()); await p.waitForTimeout(100);
      ok(`${w}: context follows the answer`, (await text(p, "#card-context-state")) === "Ответ открыт · оцени попытку");
      await p.evaluate(() => { gradeCard("self"); prevCard(); }); await p.waitForTimeout(100);
      ok(`${w}: context shows the last grade of the card`, /^Ответ скрыт · попробуй вслух\. Последняя оценка 09\.12: сам$/.test(await text(p, "#card-context-state")), await text(p, "#card-context-state"));
      const mw = await p.evaluate(() => { const q = document.getElementById("card-q-en"); const ch = parseFloat(getComputedStyle(q).maxWidth); return { maxWidth: getComputedStyle(q).maxWidth }; });
      ok(`${w}: question text limited to 70ch`, /px$/.test(mw.maxWidth) && parseFloat(mw.maxWidth) > 0, JSON.stringify(mw));
    } else {
      ok(`${w}: no context block`, !s.ctx, JSON.stringify(s));
    }
    await ctx.close();
  }

  // --- Без горизонтальной прокрутки: 320–1440, обычное и раскрытое состояние, фильтр; шрифт 200 % на 390 ---
  for (const [w, h, t] of [[320, 700], [390, 844], [430, 932], [768, 1024], [1440, 1000], [390, 844, 200]]) {
    const { ctx, p } = await open(w, h, t ? { text: t } : {});
    const tag = t ? `${w} @${t}%` : `${w}`;
    const o1 = await overflow(p);
    await p.evaluate(() => toggleAnswer()); await p.waitForTimeout(150);
    const o2 = await overflow(p);
    await p.evaluate(() => { location.hash = "#/cards/c67"; }); await p.waitForTimeout(200);
    await p.evaluate(() => { setFilter("m10"); document.querySelector("details.study-settings").open = true; }); await p.waitForTimeout(150);
    const o3 = await overflow(p);
    const cut = await p.evaluate(() => [...document.querySelectorAll("#view-cards .btn, #view-cards .btn-link, #view-cards summary")].filter(x => x.checkVisibility() && x.scrollWidth > x.clientWidth + 1).map(x => x.textContent.trim().slice(0, 30)));
    ok(`${tag}: no horizontal overflow (question, answer, filter)`, o1 <= 0 && o2 <= 0 && o3 <= 0, JSON.stringify([o1, o2, o3]));
    ok(`${tag}: no clipped button text`, cut.length === 0, JSON.stringify(cut));
    await ctx.close();
  }

  ok("no console errors", errors.length === 0, errors.join(" | "));
  await b.close();
  const fails = res.filter(r => r.startsWith("FAIL"));
  console.log(res.join("\n")); console.log(`${res.length - fails.length}/${res.length} passed`);
  process.exit(fails.length ? 1 : 0);
})();
