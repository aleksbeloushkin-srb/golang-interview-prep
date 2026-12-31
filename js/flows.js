/* Наглядные схемы по шагам (data/flows.js): подпись, полоска шагов, «Назад / Дальше / Сам» и картинка.
   Три вида: pair — два куска кода, между ними летает значение; chain — цепочка дорожек, её история и код;
   share — две горутины с кодом и общий предмет между ними: канал, мьютекс и другие примитивы. Четвёртый вид,
   lab («Попробуй сам»), — в js/flow-labs.js.
   Цвет — роль, янтарный — «сейчас здесь», зелёный и красный — только ответы: docs/DIAGRAM_STYLE_RU.md. */
const FLOW_ROLES = ["src", "filter", "map", "code"];

// `код` и **жирный** в текстах схем; остальное экранируется.
function flowText(text) {
  return escapeHtml(text).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

function flowNode(parent, markup) {
  const template = document.createElement("template");
  template.innerHTML = markup.trim();
  const node = template.content.firstElementChild;
  parent.append(node);
  return node;
}

function flowSvg(parent, tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  parent.append(node);
  return node;
}

function flowChip(text, state = "", role = "") {
  return `<span class="flow-chip${state ? ` is-${state}` : ""}${role ? ` flow-${role}` : ""}">${escapeHtml(text)}</span>`;
}

const flowStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Строка кода с номером для подсветки: `yield` и стрелка канала — голубым, комментарий — серым.
function flowLine([id, text]) {
  return `<div class="flow-line" data-line="${id}">${escapeHtml(text).replace(/yield|&lt;-/g, "<b>$&</b>").replace(/\/\/.*/, "<i>$&</i>") || " "}</div>`;
}

// Фишка летит из точки from в точку to внутри box (координаты центра); без анимации сразу стоит на месте.
function flowFly(box, text, tone, from, to, { ms = 900, fade = false, delay = 0 } = {}) {
  const chip = flowNode(box, `<span class="flow-chip flow-move is-${tone}" aria-hidden="true">${escapeHtml(text)}</span>`);
  const w = chip.offsetWidth / 2, h = chip.offsetHeight / 2;
  const at = ([x, y]) => `translate(${Math.max(0, Math.min(box.clientWidth - 2 * w, x - w))}px, ${y - h}px)`;
  chip.style.transform = at(to);
  if (fade) chip.style.opacity = "0";
  if (!flowStill()) chip.animate([{ transform: at(from), opacity: 1 }, { transform: at(to), opacity: fade ? 0 : 1 }], { duration: ms, delay, fill: "backwards", easing: "cubic-bezier(.4, 0, .2, 1)" });
}

// Язык подписей — один на все схемы: русский, английский или «Расскажу сам» (подпись спрятана, читатель говорит вслух).
const FLOW_MODE_KEY = "go_prep_flow_mode_v1", FLOW_MODES = { ru: "RU", en: "EN", self: "🎤 Расскажу сам" };
let flowModeNow = null;

function flowMode() {
  if (flowModeNow) return flowModeNow;
  let saved = null;
  try { saved = localStorage.getItem(FLOW_MODE_KEY); } catch { /* режим не запомнится до следующего визита */ }
  return (flowModeNow = Object.hasOwn(FLOW_MODES, saved || "") ? saved : "ru");
}

function flowSetMode(mode) {
  flowModeNow = mode;
  try { localStorage.setItem(FLOW_MODE_KEY, mode); } catch { /* режим не запомнится до следующего визита */ }
  document.dispatchEvent(new CustomEvent("flowmode"));
}

// Выполнить сейчас и при каждой смене режима, пока узел на странице.
function flowOnMode(node, fn) {
  const run = () => { if (node.isConnected) fn(flowMode()); else document.removeEventListener("flowmode", run); };
  document.addEventListener("flowmode", run);
  fn(flowMode());
}

function flowModes(root) {
  const row = flowNode(root, `<div class="flow-options flow-modes" role="group" aria-label="Подписи шагов">${Object.entries(FLOW_MODES).map(([mode, text]) => `<button type="button" class="btn" data-mode="${mode}">${text}</button>`).join("")}</div>`);
  // Язык меняется у всех раскрытых схем сразу, и те, что выше, сдвигают эту. Страница прыгала, а Safari поправлял
  // прокрутку уже под следующим нажатием, и оно пропадало. Поэтому место на экране держим сами.
  row.onclick = event => {
    const mode = event.target.closest("[data-mode]")?.dataset.mode;
    if (!mode) return;
    const { top } = row.getBoundingClientRect();
    flowSetMode(mode);
    window.scrollBy({ top: row.getBoundingClientRect().top - top, behavior: "instant" });
  };
  flowOnMode(row, mode => [...row.children].forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === mode)));
}

// Рассказ для собеседования: вопрос виден сразу, опоры и ответ — после своей попытки.
function flowTalk(root, id, { q, en, keys }) {
  const box = flowNode(root, `<section class="flow-talk" lang="en"><p><span lang="ru">🗣 Спросят:</span> ${escapeHtml(q)}</p>
    <details class="practice-hint"><summary lang="ru">Опоры для рассказа</summary><ol>${keys.map(k => `<li>${escapeHtml(k)}</li>`).join("")}</ol></details>
    <details class="practice-hint"><summary lang="ru">Ответ вслух</summary><p>${escapeHtml(en)}</p></details></section>`);
  const answer = box.lastElementChild, controls = typeof ttsControlsNode === "function" ? ttsControlsNode(`flow:${id}`, en) : null;
  if (controls) answer.append(controls);
  answer.addEventListener("toggle", () => { if (!answer.open && typeof ttsState !== "undefined" && ttsState.key === `flow:${id}`) ttsStop(); });
}

// Второй слой подписи: что в этот момент делает рантайм.
function flowDeep(text) {
  return text ? `<span class="flow-deep">🔬 ${flowText(text)}</span>` : "";
}

// Подпись, полоска шагов и кнопки. steps() — шаги текущего варианта, draw(k) рисует шаг k.
function flowDock(root, steps, draw) {
  const dock = flowNode(root, `<div class="flow-dock">
    <div class="flow-cap" aria-live="polite"></div>
    <div class="flow-dots" aria-hidden="true"></div>
    <div class="flow-buttons"><button type="button" class="btn flow-prev">← Назад</button><button type="button" class="btn btn-primary flow-next">Дальше →</button><button type="button" class="btn flow-play">▶ Сам</button></div>
  </div>`);
  const [cap, dots] = dock.children;
  const [prev, next, play] = dock.querySelectorAll("button");
  let k = 0, timer = null;
  const last = () => steps().length - 1;
  // «Расскажу сам»: opened — читатель уже открыл образец этого шага. Вопрос «Угадай» виден всегда.
  let opened = false, playing = "";
  const mode = () => (steps()[0].en ? flowMode() : "ru");
  const caption = (list, i) => {
    const step = list[i];
    if (mode() === "ru") return `<small>Шаг ${i + 1} из ${list.length}</small>${flowText(step.cap)}${flowDeep(step.deep)}`;
    const head = `<small>Step ${i + 1} of ${list.length}</small>`;
    if (mode() === "self" && !opened && !step.ask) return `${head}🎤 Посмотри на схему и расскажи этот шаг по-английски: что происходит и почему.`;
    return `${head}<span lang="en">${flowText(step.en)}${flowDeep(step.enDeep)}</span>`;
  };
  // Подписи разной длины, а с английским и вторым слоем — тем более: место — по самой высокой, иначе схема под ней прыгает.
  let fitted = "", listed = null;
  const reserve = list => {
    const key = `${mode()} ${cap.offsetWidth}`, shown = opened;
    if (!list[0].en || !cap.offsetWidth || (list === listed && key === fitted)) return;
    [listed, fitted, opened] = [list, key, true];
    cap.style.minHeight = "";
    cap.style.minHeight = `${Math.max(...list.map((_, i) => { cap.innerHTML = caption(list, i); return Math.ceil(cap.getBoundingClientRect().height); }))}px`;
    opened = shown;
  };
  // Третья кнопка: «Сам» — автопроигрывание, а в режиме «Расскажу сам» — открыть или спрятать образец.
  const third = () => {
    const self = mode() === "self", step = steps()[k];
    play.textContent = self ? (opened ? "Скрыть" : "Показать") : playing || "▶ Сам";
    play.disabled = self && step.ask === true;
  };
  const show = () => {
    const list = steps(), step = list[k];
    if (dots.children.length !== list.length) dots.innerHTML = "<i></i>".repeat(list.length);
    [...dots.children].forEach((dot, i) => { dot.className = `${i < k ? "is-past" : i === k ? "is-here" : ""} is-${list[i].tone || "now"}`; });
    cap.classList.toggle("is-deep", list.some(s => s.deep));
    reserve(list);
    cap.classList.toggle("is-ask", step.ask === true);
    cap.innerHTML = caption(list, k);
    // Кнопка под фокусом не должна пропасть из-под рук: disabled снимает фокус.
    if (k === last() && document.activeElement === next) prev.focus();
    if (k === 0 && document.activeElement === prev) next.focus();
    prev.disabled = k === 0;
    next.disabled = k === last();
    third();
    draw(k);
  };
  const halt = () => { clearInterval(timer); timer = null; playing = ""; third(); };
  const go = i => { k = Math.max(0, Math.min(last(), i)); opened = false; show(); };
  prev.onclick = () => { halt(); go(k - 1); };
  next.onclick = () => { halt(); go(k + 1); };
  play.onclick = () => {
    if (mode() === "self") { opened = !opened; cap.innerHTML = caption(steps(), k); third(); return; }
    if (timer) return halt();
    if (k === last()) k = -1;
    go(k + 1);
    playing = "⏸ Пауза";
    third();
    timer = setInterval(() => {
      // Ушли со страницы или свернули схему: у содержимого закрытого details offsetParent в Chromium не пустой.
      if (!root.offsetParent || root.closest("details:not([open])")) return halt();
      go(k + 1);
      if (k === last() || steps()[k].ask) halt(); // на вопросе ждём ответа читателя
    }, 3400);
  };
  let ready = false; // первый вызов — ещё до того, как схема нарисована
  flowOnMode(cap, () => { if (ready && steps()[0].en) { halt(); opened = false; show(); } });
  ready = true;
  // Сначала номер шага, потом кнопки: у другой вкладки шагов может быть меньше, чем текущий номер.
  return { go: i => { k = 0; halt(); go(i); }, redraw: show };
}

function flowPair(root, flow) {
  let variant = 0;
  const dock = flowDock(root, () => flow.variants[variant], draw);
  const options = flowNode(root, `<div class="flow-options"></div>`);
  const raw = flow.right.raw ? flowNode(options, `<label><input type="checkbox"> цикл без «магии» range</label>`).firstElementChild : null;
  const panel = flowNode(root, `<div class="flow-panel"><div class="flow-vars"></div><div class="flow-stage"><div class="flow-lane flow-src"></div><div class="flow-lane flow-code"></div></div></div>`);
  const [vars, stage] = panel.children, [left, right] = stage.children;
  const head = title => `<div class="flow-head"><span>${escapeHtml(title)}</span><span class="flow-tag"></span></div>`;
  const drawRight = () => {
    const { title, rawTitle, lines, raw: rawLines, frame } = flow.right;
    const list = raw?.checked ? rawLines : lines;
    const from = frame ? list.findIndex(l => l[0] === frame[0]) : -1, to = frame ? list.findIndex(l => l[0] === frame[1]) : -1;
    const html = part => part.map(flowLine).join("");
    right.innerHTML = head(raw?.checked ? rawTitle : title) + (from < 0 ? html(list) : `${html(list.slice(0, from))}<div class="flow-frame">${html(list.slice(from, to + 1))}</div>${html(list.slice(to + 1))}`);
  };
  const slots = step => step.vars.map(v => `<div class="flow-slot"><span>${escapeHtml(v.label)}</span>${v.items.map(([text, state]) => flowChip(text, state, state === "cur" ? "" : v.role)).join("") || "—"}</div>`).join("");
  // Место под значения — по самому высокому шагу: иначе код под ними прыгает, когда значений прибавляется.
  let width = 0;
  const reserve = () => {
    if (!vars.offsetWidth || vars.offsetWidth === width) return;
    width = vars.offsetWidth;
    vars.style.minHeight = "";
    vars.style.minHeight = `${Math.max(...flow.variants.flat().map(step => { vars.innerHTML = slots(step); return Math.ceil(vars.getBoundingClientRect().height); }))}px`;
  };
  function draw(k) {
    const step = flow.variants[variant][k];
    reserve();
    stage.querySelectorAll(".flow-move").forEach(n => n.remove());
    stage.querySelectorAll(".flow-line").forEach(n => n.classList.toggle("is-hot", step.hot.includes(n.dataset.line)));
    [[left, "left"], [right, "right"]].forEach(([lane, side]) => {
      const on = step.on === side, tag = lane.querySelector(".flow-tag");
      lane.classList.toggle("is-on", on);
      // Невидимая метка держит своё место: иначе длинный заголовок то переносится, то нет, и код прыгает.
      tag.textContent = on || !step.rest ? "▶ работает" : step.rest;
      tag.style.visibility = on || step.rest ? "" : "hidden";
    });
    vars.innerHTML = slots(step);
    if (!step.fly || !stage.offsetWidth) return;
    const [from, to, text] = step.fly, box = stage.getBoundingClientRect();
    const at = id => { const r = stage.querySelector(`[data-line="${id}"]`).getBoundingClientRect(); return [r.left - box.left + r.width * 0.76, r.top - box.top + r.height / 2]; };
    flowFly(stage, text, step.tone || "now", at(from), at(to));
  }
  left.innerHTML = head(flow.left.title) + flow.left.lines.map(flowLine).join("");
  drawRight();
  if (raw) raw.onchange = () => { drawRight(); dock.redraw(); };
  if (flow.next) flowNode(options, `<button type="button" class="btn">${escapeHtml(flow.next)}</button>`).onclick = () => {
    variant = (variant + 1) % flow.variants.length;
    dock.go(flow.variants[variant].length - 1);
  };
  if (!options.children.length) options.remove();
  return dock;
}

function flowChain(root, flow) {
  const X = [46, 139, 232, 325], ROW = 38, TOP = 58; // колонки, шаг строк и верх истории в координатах SVG
  const tabs = flowNode(root, `<div class="flow-options" role="group" aria-label="Пример">${flow.examples.map(e => `<button type="button" class="btn">${escapeHtml(e.tab)}</button>`).join("")}</div>`);
  let example = flow.examples[0], data = example.variants[0], messages = [], bands = [], lanes = [], rails = [];
  const dock = flowDock(root, () => data.steps, draw);
  const toggle = flowNode(root, `<div class="flow-options"><label><input type="checkbox" checked> <span></span></label></div>`), box = toggle.querySelector("input");
  const switcher = flowNode(root, `<div class="flow-panes" role="group" aria-label="Что показать">${["Сейчас", "История", "Код"].map(t => `<button type="button" class="btn">${t}</button>`).join("")}</div>`);
  const panes = flowNode(root, `<div class="flow-tri">
    <div class="flow-panel"><h5>Что происходит сейчас</h5><div class="flow-column"></div></div>
    <div class="flow-panel"><h5>История: нажми на строку, чтобы вернуться</h5><svg class="flow-trace" role="img" aria-label="Запись вызовов yield по порядку; то же самое говорят подписи шагов"></svg></div>
    <div class="flow-panel"><h5>Код цепочки</h5><div class="flow-listing"></div></div>
  </div>`);
  const column = panes.querySelector(".flow-column"), trace = panes.querySelector(".flow-trace"), listing = panes.querySelector(".flow-listing");

  function build() {
    column.innerHTML = example.lanes.map(([title], i) => `${i ? `<div class="flow-rail"></div>` : ""}<div class="flow-lane flow-${FLOW_ROLES[i]}"><div class="flow-head"><span>${escapeHtml(title)}</span></div><div class="flow-slot"></div>${i === 3 ? `<div class="flow-bar"><i></i></div>` : ""}</div>`).join("");
    lanes = [...column.querySelectorAll(".flow-lane")];
    rails = [...column.querySelectorAll(".flow-rail")];
    // Без остановки строки с break в коде нет: цикл читает всё.
    listing.innerHTML = example.code.filter(([role]) => role !== "limit" || data === example.variants[0])
      .map(([role, text]) => `<div class="flow-line${role ? ` flow-${role === "limit" ? "code" : role}` : ""}">${escapeHtml(text) || " "}</div>`).join("");
    const height = Math.max(...data.rows.map(r => r.y)) + 1;
    trace.replaceChildren();
    trace.setAttribute("viewBox", `0 0 371 ${TOP + height * ROW + 6}`);
    bands = data.groups.map(g => flowSvg(trace, "rect", { x: 1, y: TOP + g.from * ROW, width: 369, height: (g.to - g.from + 1) * ROW - 5, rx: 9 }));
    X.forEach((x, i) => {
      const lane = flowSvg(trace, "g", { class: `flow-${FLOW_ROLES[i]}` });
      flowSvg(lane, "line", { class: "flow-axis", x1: x, y1: 40, x2: x, y2: TOP + height * ROW });
      flowSvg(lane, "rect", { class: "flow-top", x: x - 43, y: 4, width: 86, height: 36, rx: 8 });
      flowSvg(lane, "path", { class: "flow-mark", d: `M${x - 40} 7v30` });
      flowSvg(lane, "text", { x: x + 2, y: 27, "font-size": 13.5, "font-weight": 700 }, example.lanes[i][1]);
    });
    messages = data.rows.map(r => {
      const back = r.b < r.a, dir = back ? -1 : 1, x1 = X[r.a] + 4 * dir, x2 = X[r.b] - 4 * dir, y = TOP + r.y * ROW + 27, mid = (x1 + x2) / 2;
      const w = [...r.text.replace(/️/g, "")].length * 7.7 + 17;
      const g = flowSvg(trace, "g", { class: `flow-row ${back ? `is-back is-${r.text.includes("false") ? "stop" : "go"}` : `flow-${FLOW_ROLES[r.a]}`}` });
      flowSvg(g, "rect", { class: "flow-hit", x: Math.min(x1, x2), y: y - 27, width: 86, height: ROW - 3 });
      flowSvg(g, "line", { x1, y1: y, x2: x2 - 7 * dir, y2: y });
      flowSvg(g, "polygon", { points: `${x2},${y} ${x2 - 9 * dir},${y - 5} ${x2 - 9 * dir},${y + 5}` });
      flowSvg(g, "rect", { class: "flow-pill", x: mid - w / 2, y: y - 24, width: w, height: 21, rx: 10.5 });
      flowSvg(g, "text", { x: mid, y: y - 9, "font-size": 12.6, "font-weight": 600 }, r.text);
      g.addEventListener("click", () => dock.go(r.step));
      return g;
    });
  }

  function draw(k) {
    const step = data.steps[k], drop = step.move === "drop", reading = step.read - 1;
    lanes.forEach((lane, i) => lane.classList.toggle("is-on", step.at.includes(i)));
    const [source, filter, map, body] = lanes.map(lane => lane.querySelector(".flow-slot"));
    const past = i => i < reading || (i === reading && step.end);
    source.innerHTML = example.items.map((it, i) => flowChip(it.e, past(i) ? "gone" : i === reading ? "cur" : "", past(i) || i > reading ? "src" : "")).join("");
    const dropped = example.items.filter((it, i) => !it.pass && (past(i) || (i === reading && drop)));
    filter.innerHTML = `<span>мимо</span>${dropped.map(it => flowChip(it.e, "gone", "filter")).join("") || "—"}`;
    map.innerHTML = step.map ? flowChip(step.map, "", "map") : "<span>ждёт</span>";
    body.innerHTML = flowChip(step.state, step.state === "break!" ? "cur" : "", step.state === "break!" ? "" : "code");
    const bar = column.querySelector(".flow-bar");
    bar.classList.toggle("is-full", step.full);
    bar.firstElementChild.style.width = `${step.bar * 100}%`;
    rails.forEach((rail, i) => { rail.dataset.on = step.move === "down" && step.a === i ? "down" : drop && i === 0 ? "go" : step.move === "up" && i < step.a && i >= step.b ? step.tone : ""; });
    column.querySelectorAll(".flow-move").forEach(n => n.remove());
    if (column.offsetWidth) {
      const top = column.getBoundingClientRect().top, down = column.clientWidth * 0.27, up = column.clientWidth * 0.7;
      const edge = (i, side) => lanes[i].getBoundingClientRect()[side] - top;
      const middle = i => { const r = rails[i].getBoundingClientRect(); return r.top - top + r.height / 2; };
      if (step.move === "down") flowFly(column, step.text, "now", [down, edge(step.a, "bottom") - 16], [down, middle(step.a)]);
      if (step.move === "up") flowFly(column, step.text, step.tone, [up, edge(step.a, "top") + 6], [up, middle(step.b)], { ms: step.a - step.b > 1 ? 1500 : 900 });
      if (drop) {
        flowFly(column, step.text, "off", [down, edge(1, "top") + 14], [down, edge(1, "bottom") - 18], { ms: 700, fade: true });
        flowFly(column, step.answer, "go", [up, edge(1, "top") + 6], [up, middle(0)]);
      }
    }
    messages.forEach((g, i) => { g.classList.toggle("is-hidden", i >= step.rows); g.classList.toggle("is-now", data.rows[i].step === k); });
    // Цвет полосы — итог для значения: появляется вместе с ответом, поэтому на вопросе «Угадай» ничего не выдаёт.
    data.groups.forEach((g, i) => {
      const known = data.rows.slice(0, step.rows).some(r => r.b < r.a && r.y === g.to);
      bands[i].setAttribute("class", `flow-band${i < step.read ? "" : " is-hidden"}${known ? ` is-${g.type}` : ""}`);
    });
    listing.querySelectorAll(".flow-line").forEach(n => n.classList.toggle("is-hot", step.at.some(i => n.classList.contains(`flow-${FLOW_ROLES[i]}`))));
  }

  const pick = i => {
    example = flow.examples[i];
    box.checked = true;
    toggle.hidden = !example.toggle;
    toggle.querySelector("span").textContent = example.toggle || "";
    [...tabs.children].forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    reset();
  };
  const reset = () => { data = example.variants[box.checked ? 0 : 1] || example.variants[0]; build(); dock.go(0); };
  const pane = i => {
    [...switcher.children].forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    [...panes.children].forEach((p, j) => p.classList.toggle("is-shown", i === j));
  };
  [...tabs.children].forEach((b, i) => { b.onclick = () => pick(i); });
  [...switcher.children].forEach((b, i) => { b.onclick = () => { pane(i); dock.redraw(); }; });
  box.onchange = reset;
  pane(0);
  pick(0);
  return dock;
}

// Точка полёта внутри stage: у ячейки — середина, у строки кода — ближе к правому краю, чтобы фишка не закрыла код.
function flowPoint(stage, id) {
  const el = stage.querySelector(`[data-line="${id}"]`), r = el.getBoundingClientRect(), box = stage.getBoundingClientRect();
  return [r.left - box.left + r.width * (el.classList.contains("flow-line") ? 0.76 : 0.5), r.top - box.top + r.height / 2];
}

// Общий предмет посередине: код создания, ячейки с метками под ними и очереди спящих.
function flowBox(box) {
  const cells = Array.from({ length: box.cells }, (_, i) => `<div><span class="flow-cell" data-line="cell${i}"></span>${box.cells > 1 || box.labels ? "<small></small>" : ""}</div>`).join("");
  return `<div class="flow-lane flow-box flow-${box.role}${box.pipe ? " is-pipe" : ""}"><div class="flow-head"><span>${escapeHtml(box.title)}</span><span class="flow-tag"></span></div>
    <p><code>${escapeHtml(box.code)}</code> <span>${escapeHtml(box.where)}</span></p><div class="flow-shelf">${cells || `<span>${escapeHtml(box.none)}</span>`}</div>
    <div class="flow-queues">${box.queues.map(q => `<div class="flow-slot"><span>${escapeHtml(q)}</span><b></b></div>`).join("")}</div></div>`;
}

function flowBoxDraw(el, box, { cells, marks, queues, tag }) {
  el.querySelector(".flow-tag").textContent = tag;
  el.querySelector(".flow-tag").style.visibility = tag ? "" : "hidden";
  el.querySelectorAll(".flow-cell").forEach((cell, i) => { cell.innerHTML = cells[i] ? flowChip(cells[i], "", box.role) : ""; });
  el.querySelectorAll(".flow-shelf small").forEach((mark, i) => { mark.textContent = marks[i] || ""; });
  el.querySelectorAll(".flow-queues b").forEach((queue, i) => { queue.innerHTML = queues[i] ? flowChip(queues[i], "", "code") : "—"; });
}

// Горутины работают одновременно, поэтому состояние у каждой своё; спящая стоит на своей строке.
function flowShare(root, flow) {
  const { box, variants } = flow;
  let current = variants[0];
  const tabs = variants.length > 1 ? flowNode(root, `<div class="flow-options" role="group" aria-label="Вариант кода">${variants.map(v => `<button type="button" class="btn">${escapeHtml(v.tab)}</button>`).join("")}</div>`) : null;
  const dock = flowDock(root, () => current.steps, draw);
  const stage = flowNode(root, `<div class="flow-panel"><div class="flow-stage flow-share"></div></div>`).firstElementChild;
  const lane = ({ title, cell, list, lines }, id) => `<div class="flow-lane flow-code"><div class="flow-head"><span>${escapeHtml(title)}</span><span class="flow-tag"></span></div>
    ${cell ? `<div class="flow-slot flow-stack"><span>${flowText(cell)}</span><span class="flow-cell" data-line="${id}"></span></div>` : ""}${list ? `<div class="flow-slot flow-out"></div>` : ""}<div>${lines.map(flowLine).join("")}</div></div>`;
  function draw(k) {
    const step = current.steps[k], [first, middle, second] = stage.children;
    stage.querySelectorAll(".flow-move").forEach(n => n.remove());
    [first, second].forEach((el, i) => {
      const { state, tag, hot, value, items } = step.lanes[i], { cell, list } = current.lanes[i];
      el.classList.toggle("is-on", state === "run");
      for (const s of ["wait", "ready", "done", "away", "fail"]) el.classList.toggle(`is-${s}`, state === s);
      el.querySelector(".flow-tag").textContent = tag;
      if (cell) el.querySelector(".flow-stack .flow-cell").innerHTML = value.length ? flowChip(value[0], value[1]) : "";
      if (list) el.querySelector(".flow-out").innerHTML = `<span>${escapeHtml(list)}</span>${items.map(([text, s]) => flowChip(text, s)).join("") || "—"}`;
      el.querySelectorAll(".flow-line").forEach(n => n.classList.toggle("is-hot", hot.includes(n.dataset.line)));
    });
    flowBoxDraw(middle, current.box || box, step);
    if (!step.fly || !stage.offsetWidth) return;
    const [from, to, text] = step.fly;
    flowFly(stage, text, step.tone || "now", flowPoint(stage, from), flowPoint(stage, to));
  }
  const pick = i => {
    current = variants[i];
    stage.innerHTML = lane(current.lanes[0], "a") + flowBox(current.box || box) + lane(current.lanes[1], "b");
    if (tabs) [...tabs.children].forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  };
  if (tabs) [...tabs.children].forEach((b, i) => { b.onclick = () => { pick(i); dock.go(0); }; });
  pick(0);
  return dock;
}

// Блок схемы для справки: заголовок-раскрывашка, пояснение, сама схема. Рисуется при первом раскрытии.
function flowBlock(id, open) {
  const flow = FLOWS[id], holder = document.createElement("div");
  const block = flowNode(holder, `<details class="flow-block" id="flow-${id}"><summary>${flow.type === "lab" ? "🎮" : "🎬"} ${escapeHtml(flow.title)}</summary><p>${flowText(flow.about)}</p><div class="flow"></div></details>`);
  const root = block.lastElementChild;
  let dock = null;
  const start = () => {
    if (!block.open || !block.isConnected) return;
    if (dock) return dock.redraw();
    if (flow.talk) flowModes(root);
    dock = ({ chain: flowChain, pair: flowPair, share: flowShare, lab: flowLab })[flow.type](root, flow);
    const hook = flowNode(root, `<p class="flow-hook"></p>`);
    flowOnMode(hook, mode => { hook.innerHTML = flow.hookEn && mode !== "ru" ? `<span>Remember:</span> <span lang="en">${flowText(flow.hookEn)}</span>` : `<span>Запомнить:</span> ${flowText(flow.hook)}`; });
    if (flow.talk) flowTalk(root, id, flow.talk);
    if (flow.type !== "chain") dock.go(0);
  };
  block.addEventListener("toggle", start);
  block.open = open === true;
  return block;
}
