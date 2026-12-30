/* Диаграммы: на экране одна, остальные — в раскрываемом списке над ней. Схемы строит initSimulators, шаг рисует
   renderSimStep (app.js); здесь — какая схема и какой шаг открыты, адрес, фокус и прокрутка.
   Маршруты: #/simulators — последняя открытая схема, #/simulators/sim9 — схема на шаге, где её оставили,
   #/simulators/sim9/3 — её третий шаг. Спрятанные схемы остаются на странице: раскрытый ответ ждёт возвращения. */

/* --- АДРЕС → ЧТО ПОКАЗАТЬ: без DOM, тесты — scripts/sim-view.test.mjs --- */

// index — место схемы в списке, −1 — такой нет; step — шаг с нуля; asked — шаг назван в самом адресе;
// note — пояснение к неточному адресу. last — последняя открытая схема, leftAt(index) — шаг, на котором её оставили.
function simTarget(sims, id, step, last, leftAt) {
  const index = id ? sims.findIndex(sim => sim.id === id.toLowerCase()) : last;
  if (index < 0) return { index, note: `Диаграммы ${id.slice(0, 12).toUpperCase()} нет. Выбери нужную из списка.` };
  if (!step) return { index, step: leftAt(index), asked: false, note: "" };
  const { length } = sims[index].steps;
  const number = Number(step);
  if (Number.isInteger(number) && number >= 1 && number <= length) return { index, step: number - 1, asked: true, note: "" };
  return { index, step: 0, asked: true, note: `Шага ${step.slice(0, 12)} здесь нет, всего их ${length}. Открыт первый.` };
}

// «Диаграмма 9: битовые операции» → «битовые операции»: номер в списке стоит отдельно.
function simName(sim) {
  return sim.title.replace(/^Диаграмма \d+:\s*/, "");
}

/* --- ЭКРАН --- */

let simIndex = 0; // последняя открытая схема

function simCard(index) {
  return document.getElementById(SIMULATORS[index].id);
}

function initSimPicker() {
  const picker = document.getElementById("sim-picker");
  if (!picker || typeof SIMULATORS === "undefined") return;
  document.getElementById("sim-picker-list").innerHTML = SIMULATORS
    .map((sim, i) => `<li><a href="#/simulators/${sim.id}"><span class="sim-picker-num">${i + 1}</span> <span>${escapeHtml(simName(sim))}</span></a></li>`)
    .join("");
  picker.addEventListener("click", event => {
    if (!event.target.closest("a[aria-current]") || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault(); // эта схема уже на экране: вторая такая же запись в истории не нужна
    picker.open = false;
    simCard(simIndex).querySelector("h3").focus({ preventScroll: true });
  });
  picker.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !picker.open) return;
    picker.open = false;
    picker.firstElementChild.focus();
  });
  showSim(simIndex);
}

// Показать одну схему; −1 — ни одной, список раскрыт.
function showSim(index) {
  if (index >= 0) simIndex = index;
  const links = document.querySelectorAll("#sim-picker-list a");
  SIMULATORS.forEach((sim, i) => {
    simCard(i).classList.toggle("hidden", i !== index);
    if (i === index) links[i].setAttribute("aria-current", "true");
    else links[i].removeAttribute("aria-current");
  });
  document.getElementById("sim-picker").open = index < 0;
  document.getElementById("sim-picker-name").textContent = index < 0 ? `Все диаграммы · ${SIMULATORS.length}` : `Диаграмма ${index + 1} из ${SIMULATORS.length}`;
}

// Шаг выбрал человек: адрес следует за ним, но записи в истории не прибавляется — «Назад» ведёт к прежнему материалу.
function openSimStep(index, step) {
  renderSimStep(index, step);
  document.getElementById("sim-note").textContent = "";
  syncSimUrl();
  showActiveStep();
}

function syncSimUrl() {
  const card = simCard(simIndex);
  const want = `#/simulators/${card.id}/${Number(card.dataset.step) + 1}`;
  if (window.location.hash !== want) history.replaceState(history.state, "", want);
}

// Телефон: номера шагов — одной прокручиваемой строкой, открытый всегда виден.
function showActiveStep() {
  const strip = simCard(simIndex).querySelector(".sim-steps");
  const pill = strip.querySelector(".step-pill.active");
  if (strip.scrollWidth > strip.clientWidth) strip.scrollLeft = pill.offsetLeft - strip.offsetLeft - (strip.clientWidth - pill.offsetWidth) / 2;
}

/* --- МАРШРУТ: содержимое, фокус и прокрутка диаграмм — здесь, handleRoute только зовёт --- */

// from — прежний раздел, null при открытии страницы: тогда фокус не трогаем, а прокрутку после перезагрузки вернёт браузер.
function showSimulators(id, step, from, entry) {
  if (typeof SIMULATORS === "undefined") return;
  const target = simTarget(SIMULATORS, id, step, simIndex, index => Number(simCard(index).dataset.step));
  showSim(target.index);
  document.getElementById("sim-note").textContent = target.note;
  const found = target.index >= 0;
  if (found) {
    // Ссылка на шаг — новая попытка, ответ снова скрыт. «Назад» к тому же шагу его не перерисовывает.
    if (target.step !== Number(simCard(simIndex).dataset.step) || (target.asked && !entry.seen)) renderSimStep(simIndex, target.step);
    syncSimUrl();
    showActiveStep();
  }
  if (from === null) return;
  focusEntry(entry, id && found ? simCard(simIndex).querySelector("h3") : document.getElementById("sim-view-title"));
  scrollToEntry(entry);
}
