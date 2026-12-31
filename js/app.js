const PROGRESS_KEY = "go_prep_progress_v2";
let storageMessage = "";
const STORAGE_UNSAVED = `Браузер не дал сохранить отметки карточек: пока они есть только на этой странице. Сайт пробует записать их каждые ${PENDING_RETRY_MS / 1000} секунд и уберёт это сообщение, когда получится. До этого не закрывай и не перезагружай страницу — несохранённые отметки пропадут.`;

// Только известные карточки и два статуса; всё прочее в сохранённом объекте отбрасывается.
function progressFrom(saved) {
  const progress = {};
  for (const card of CARDS) {
    if (saved[card.id] === "mastered" || saved[card.id] === "review") progress[card.id] = saved[card.id];
  }
  return progress;
}

function readStoredProgress() {
  const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) throw new Error("Invalid progress format");
  return saved;
}

function readProgressSnapshot() {
  try {
    return progressFrom(readStoredProgress());
  } catch {
    storageMessage = "Не удалось прочитать сохранённый прогресс. Можно заниматься, но проверь сохранение перед закрытием страницы.";
    return {};
  }
}

// Отметки карточек: свежий снимок хранилища и поверх него несохранённые правки этой страницы (pending-store.js).
const progressStore = pendingStore(PROGRESS_KEY, readProgressSnapshot, flushProgress);

function loadProgress() {
  return progressStore.read();
}

function showStorageMessage() {
  const notice = document.getElementById("storage-notice");
  notice.textContent = storageMessage;
  notice.classList.toggle("hidden", !storageMessage);
}

let state = {
  filter: "all",
  level: "all",
  search: "",
  index: 0,
  revealed: false,
  anchorsFor: null, // id карточки, для которой открыты опоры; на другой карточке они снова скрыты
  shownCard: null, // карточка на экране: другая карточка — новая попытка, опоры снова скрыты
  session: null, // занятие «Продолжить занятие» (review-queue.js)
  progress: loadProgress()
};

// Безопасное экранирование символов <, >, & чтобы код с каналами (<-ch) и циклами (i < 3) не ломал HTML!
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function russianExplanationHtml(card) {
  if (!card.shortRU) return "";
  return `<details class="translated-answer" lang="ru">
    <summary>Объяснение на русском</summary>
    <p>${escapeHtml(card.shortRU)}</p>
    <ul class="details-list">${(card.detailsRU || []).map(text => `<li>${escapeHtml(text)}</li>`).join("")}</ul>
  </details>`;
}

// Первая фраза короткого ответа — сам ответ на вопрос; её выделяем: её говорят первой.
// Граница — точка и пробел (числа вроде 1.22 внутри фразы не режутся, «e.g.» и «i.e.» — тоже).
function renderShortAnswer(el, text) {
  const m = /^(.+?(?<!\be\.g|\bi\.e)[.!?])\s+(?=\S)/.exec(text);
  el.replaceChildren();
  if (!m) { el.textContent = text; return; }
  const first = document.createElement("strong");
  first.className = "first-sentence";
  first.textContent = m[1];
  el.append(first, " " + text.slice(m[0].length));
}

// Опоры: 3–4 английских слова, по которым ответ пересказывается своими словами.
function anchorsHtml(card, hint) {
  if (!card.anchorsEN || !card.anchorsEN.length) return "";
  return `<div class="card-anchors">
    <strong>Опоры для пересказа</strong>
    <ul class="anchor-list" lang="en">${card.anchorsEN.map(a => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
    ${hint ? `<p class="muted-text">${escapeHtml(hint)}</p>` : ""}
  </div>`;
}

// На карточке три шага: вопрос → опоры → ответ. Опоры, однажды открытые, остаются и при закрытом ответе.
function cardAnchorsHtml(card) {
  if (!card.anchorsEN || !card.anchorsEN.length) return "";
  if (state.anchorsFor !== card.id) {
    return `<button type="button" class="btn btn-sm hint-btn" onclick="showAnchors()" aria-controls="card-anchors">Показать опоры <span class="kbd">H</span></button>`;
  }
  return anchorsHtml(card, state.revealed
    ? "Закрой ответ и перескажи его по этим словам вслух за 20 секунд."
    : "Перескажи ответ по этим словам вслух, потом открой ответ и сверь.");
}

// L — послушать короткий ответ (только когда он открыт и для него есть запись).
function listenCard() {
  const list = getFilteredCards();
  if (!list.length || !state.revealed || typeof ttsEntry !== "function") return;
  const card = list[state.index];
  if (ttsEntry(`card:${card.id}:short`, card.shortEN)) ttsToggle(`card:${card.id}:short`);
}

function showAnchors() {
  const list = getFilteredCards();
  if (!list.length) return;
  state.anchorsFor = list[state.index].id;
  renderCard();
  // Фокус на опоры: читалка сразу их прочтёт, а клавиатура продолжит с этого места.
  const box = document.querySelector("#card-anchors .card-anchors");
  if (box) {
    box.tabIndex = -1;
    box.focus({ preventScroll: true });
  }
}

// Сравнение с Java и Kotlin: опора на то, что уже знаешь, и готовый ответ на «а как в Java?».
function jvmHtml(card) {
  if (!card.jvmEN) return "";
  return `<details class="jvm-box">
    <summary>Если спросят про Java и Kotlin</summary>
    <p lang="en">${escapeHtml(card.jvmEN)}</p>
    ${typeof ttsControlsHtml === "function" ? ttsControlsHtml(`card:${card.id}:jvm`, card.jvmEN) : ""}
    ${card.jvmRU ? `<details class="translated-answer"><summary>По-русски</summary><p lang="ru">${escapeHtml(card.jvmRU)}</p></details>` : ""}
  </details>`;
}

function referencesHtml(item) {
  const sources = (item.sources || []).filter(source => source.url.startsWith("https://"));
  if (!item.versionNote && !sources.length) return "";
  return `<aside class="content-references" aria-label="Версии и источники">
    ${item.versionNote ? `<p>${escapeHtml(item.versionNote)}</p>` : ""}
    ${sources.length ? `<ul>${sources.map(source => `<li><a href="${escapeHtml(source.url)}">${escapeHtml(source.title)}</a></li>`).join("")}</ul>` : ""}
  </aside>`;
}

function practiceHtml(card) {
  const exercise = card.practice;
  if (!exercise) return "";
  return `<details class="practice-box">
    <summary>${escapeHtml(exercise.kind)} · практика без вариантов ответа</summary>
    <p class="muted-text">Сначала ответь вслух или на бумаге. Затем сравни рассуждение с разбором. Точного совпадения слов не требуется.</p>
    <p lang="en">${escapeHtml(exercise.promptEN)}</p>
    <details class="translated-answer"><summary>Задание на русском</summary><p lang="ru">${escapeHtml(exercise.promptRU)}</p></details>
    ${exercise.code ? `<pre class="code-block">${escapeHtml(exercise.code)}</pre>` : ""}
    <details class="practice-solution">
      <summary>Сверить рассуждение</summary>
      <ul class="details-list" lang="en">${exercise.pointsEN.map(point => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      <details class="translated-answer"><summary>Разбор на русском</summary><ul class="details-list" lang="ru">${exercise.pointsRU.map(point => `<li>${escapeHtml(point)}</li>`).join("")}</ul></details>
      <p lang="en"><strong>Follow-up:</strong> ${escapeHtml(exercise.followUpEN)}</p>
      <p lang="ru">${escapeHtml(exercise.followUpRU)}</p>
      <p class="muted-text">Если упустил причину или условие, отметь «С опорой» или «Не ответил». Это самопроверка, не автоматическая оценка ответа.</p>
    </details>
  </details>`;
}

function relatedQuizHtml(cardId) {
  const questions = QUIZ_QUESTIONS.filter(q => (q.cardIds || []).includes(cardId));
  if (!questions.length) return "";
  return `<nav class="related-links" aria-label="Задачи по теме">${questions.map(q => `<a href="#/quiz/${q.id}">${escapeHtml(q.title)}</a>`).join("")}</nav>`;
}

// Links between cards and diagrams: one source of truth, card.simId in data/cards.js.
function getCardSimId(card) {
  return card.simId || null;
}

// Extra diagrams a card points to at a given step: [{ simId, step }] with step counted from 1.
function cardExtraSims(card) {
  if (!Array.isArray(card.extraSims) || typeof SIMULATORS === "undefined") return [];
  return card.extraSims
    .map(x => ({ ...x, sim: SIMULATORS.find(s => s.id === x.simId) }))
    .filter(x => x.sim && Number.isInteger(x.step) && x.step >= 1 && x.step <= x.sim.steps.length);
}

const stepTitle = step => step.title.replace(/^\d+\.\s*/, "");

// Материалы по теме — одни и те же на карточке и в базе знаний: диаграмма, шаги других диаграмм,
// справки со схемами (card.guideLinks — ключи GUIDE_LINKS из data/guides.js) и задачи Quiz.
function cardLinksHtml(card) {
  const link = (href, text) => `<a href="${href}" class="btn btn-sm">${escapeHtml(text)} →</a>`;
  const simId = getCardSimId(card);
  return [
    ...(simId ? [link(`#/simulators/${simId}`, `🔬 Открыть интерактивную диаграмму (${simId.toUpperCase()})`)] : []),
    ...cardExtraSims(card).map(x => link(`#/simulators/${x.simId}/${x.step}`, `🧮 ${x.simId.toUpperCase()}, шаг ${x.step}: ${stepTitle(x.sim.steps[x.step - 1])}`)),
    ...(card.guideLinks || []).map(id => GUIDE_LINKS[id]).filter(Boolean)
      .map(guide => link(`#/practice/${guide.guide}${guide.section ? `/${guide.section}` : ""}`, `🎬 ${guide.label}`))
  ].join(" ") + relatedQuizHtml(card.id);
}

// Cards a diagram explains: every card whose simId points here, the diagram's own main card,
// and cards that link to one of its steps through extraSims.
function diagramCardsHtml(sim) {
  if (typeof CARDS === "undefined") return "";
  const cards = CARDS.filter(c => c.simId === sim.id || c.id === sim.cardId || cardExtraSims(c).some(x => x.simId === sim.id));
  if (!cards.length) return "";
  const stepNote = c => {
    const x = c.simId === sim.id || c.id === sim.cardId ? null : cardExtraSims(c).find(e => e.simId === sim.id);
    return x ? ` (шаг ${x.step})` : "";
  };
  return `<nav class="related-links diagram-cards" aria-label="Карточки по этой схеме">
    <strong>Карточки по этой схеме:</strong>
    ${cards.map(c => `<a href="#/cards/${c.id}">${escapeHtml(c.id.toUpperCase())}${stepNote(c)}: ${escapeHtml(c.qRU || c.qEN)}</a>`).join("")}
  </nav>`;
}

/* --- СОХРАНЕНИЕ ПРОГРЕССА --- */
// Отметка карточки changedId пишется поверх свежего снимка из хранилища: отметки другой вкладки не стираются,
// а эта вкладка их подхватывает. Не записалось — отметка остаётся правкой в памяти до удачной записи.
function saveProgress(changedId) {
  const value = state.progress[changedId];
  state.progress = progressStore.change(progress => {
    if (value) progress[changedId] = value;
    else delete progress[changedId];
  });
  showProgressSaved();
}

// Сообщение — по факту: висит, пока в памяти есть несохранённые отметки или попытки или сброс не удалил занятие.
function showProgressSaved() {
  storageMessage = progressStore.pending || attemptsStore.pending || sessionResetPending() ? STORAGE_UNSAVED : "";
  showStorageMessage();
  updateProgressBar();
}

// Повтор записи несохранённого — по таймеру pending-store.js и когда хранилище изменили снаружи
// (другая вкладка, синхронизация с сервером).
function flushProgress() {
  state.progress = progressStore.read();
  if (progressStore.pending) progressStore.write(state.progress);
  if (attemptsStore.pending) attemptsStore.write(attemptsStore.read());
  if (sessionResetPending()) forgetSavedSession();
  showProgressSaved();
  renderShownCardStatus();
}

// Сброс не смог удалить сохранённое занятие: удаление повторяется вместе с записью несохранённого и своим таймером —
// на случай, когда отметки и попытки уже записались и таймера pending-store.js нет.
let sessionRetryTimer = null;

function sessionResetPending() {
  return typeof reviewStaleSession !== "undefined" && reviewStaleSession;
}

function forgetSavedSession() {
  clearTimeout(sessionRetryTimer);
  sessionRetryTimer = null;
  if (!reviewForgetSession()) sessionRetryTimer = setTimeout(flushProgress, PENDING_RETRY_MS);
}

function updateProgressBar() {
  if (typeof CARDS === "undefined") return;
  // Один ответ «сам» — ещё не удержание: показываем, как ответил на последней проверке, и сколько пора повторить.
  const counts = typeof reviewCounts === "function" ? reviewCounts() : { self: CARDS.filter(c => state.progress[c.id] === "mastered").length, due: 0 };
  const txt = document.getElementById("progress-text");
  if (txt) txt.textContent = `Сам на последней проверке: ${counts.self} из ${CARDS.length}`;
  if (typeof updateReviewButton === "function") updateReviewButton();
}

// Начать карточки с нуля: отметки, история попыток (по ней считается расписание) и текущее занятие очищаются
// вместе, иначе статус «Новая» спорит со счётчиками и очередью повторения. Отметки плана не трогаются.
function resetProgress() {
  if (typeof siteCanEdit === "function" && !siteCanEdit()) {
    siteNeedSignIn("Чтобы сбрасывать отметки");
    return;
  }
  if (!window.confirm("Начать карточки с нуля? Удалятся отметки всех карточек, история ответов (по ней считается дата следующей проверки) и текущее занятие — в этом браузере и, если ты вошёл, на сервере. Отметки плана останутся. Отменить это нельзя.")) return;
  progressStore.forget();
  attemptsStore.forget();
  // Каждая часть — отдельно. Хранилище не дало удалить: сброс остаётся правкой в памяти и запишется при повторе.
  const clear = saved => Object.keys(saved).forEach(id => delete saved[id]);
  for (const [key, store] of [[PROGRESS_KEY, progressStore], [ATTEMPTS_KEY, attemptsStore]]) {
    try {
      localStorage.removeItem(key);
    } catch {
      store.change(clear);
    }
  }
  forgetSavedSession();
  state.progress = loadProgress();
  state.session = null;
  if (state.filter === "session") {
    state.filter = "all";
    saveCardView();
  }
  state.index = 0;
  state.revealed = false;
  showProgressSaved();
  renderCard();
}

/* --- ФИЛЬТРАЦИЯ И РЕНДЕР КАРТОЧЕК --- */
function getFilteredCards() {
  if (typeof CARDS === "undefined") return [];
  // Занятие — свой порядок (просроченные, затем новые недели); уровень и поиск его не сужают.
  if (state.filter === "session" && typeof reviewSessionCards === "function") return reviewSessionCards();
  // «На повторение»: отмеченные «с опорой» / «не ответил» и все, у кого подошла дата проверки.
  const attempts = state.filter === "review" ? loadAttempts() : null;
  const today = attempts ? reviewToday() : "";
  return CARDS.filter(c => {
    if (state.filter === "review" && shownCardStatus(c.id, attempts) !== "review" && !(typeof cardIsDue === "function" && cardIsDue(c, attempts, today))) return false;
    if (state.filter === "practice" && !c.practice) return false;
    if (!["all", "review", "practice", "session"].includes(state.filter) && c.mod !== state.filter) return false;
    if (state.level !== "all" && (c.level || "senior") !== state.level) return false;
    if (state.search) {
      const q = state.search.toLowerCase();
      const hay = (c.qEN + " " + c.qRU + " " + c.shortEN + " " + (c.anchorsEN || []).join(" ") + " " + (c.jvmEN || "") + " " + (c.practicalRU || "") + " " + c.detailsEN.join(" ") + " " + (c.shortRU || "") + " " + (c.detailsRU || []).join(" ") + " " + c.code).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function updateFilterButtonsUI() {
  document.querySelectorAll("#module-filter-row .chip").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === state.filter);
    btn.setAttribute("aria-pressed", String(btn.dataset.filter === state.filter));
  });
  document.querySelectorAll("#level-filter-row .level-chip").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.level === state.level);
    btn.setAttribute("aria-pressed", String(btn.dataset.level === state.level));
  });
}

function renderCard() {
  updateFilterButtonsUI();
  const list = getFilteredCards();
  const ansBox = document.getElementById("card-answer-box");
  if (!ansBox) return;

  document.querySelectorAll("#card-controls button").forEach(button => {
    button.disabled = !list.length || (button.dataset.grade !== undefined && !state.revealed);
  });
  const revealButton = document.getElementById("reveal-btn");
  revealButton.setAttribute("aria-expanded", String(!!list.length && state.revealed));
  revealButton.textContent = state.revealed && list.length ? "Скрыть ответ" : "Показать ответ";
  renderFilterLine(list.length);
  const stage = document.getElementById("card-stage");
  stage.classList.toggle("card-stage-empty", list.length === 0);
  if (list.length === 0) {
    document.getElementById("card-module").textContent = "ПУСТО";
    document.getElementById("card-level").textContent = "0 карточек";
    document.getElementById("card-level").className = "level-badge";
    document.getElementById("card-counter").textContent = "0 из 0";
    const sessionEnd = state.filter === "session" && typeof reviewEmptyText === "function" ? reviewEmptyText() : null;
    document.getElementById("card-q-en").textContent = sessionEnd ? sessionEnd.title : "Нет карточек по выбранному сочетанию фильтров";
    document.getElementById("card-q-ru").textContent = sessionEnd ? sessionEnd.hint : state.filter === "review" ? "В этой подборке нет карточек на повторение. Можно выбрать другой уровень или открыть все карточки." : "Измени поиск, модуль или уровень в разделе «Настроить подборку».";
    renderEmptyActions(sessionEnd || state.filter === "review" ? "all" : "reset");
    ansBox.classList.remove("visible");
    document.getElementById("card-status").textContent = "";
    document.getElementById("card-practice").innerHTML = "";
    // Пустая выдача — чистый экран: ни опор, ни критериев, ни звука прежней карточки.
    if (typeof ttsStop === "function") ttsStop();
    document.getElementById("card-anchors").innerHTML = "";
    document.getElementById("card-short-tts").innerHTML = "";
    document.querySelector("#card-controls .card-grades").classList.add("hidden");
    document.getElementById("grade-criteria").classList.add("hidden");
    document.getElementById("grade-signin").classList.add("hidden");
    renderCardContext(null, 0);
    state.shownCard = null;
    syncCardUrl(null);
    fitCardControls();
    return;
  }
  renderEmptyActions(null);

  if (state.index >= list.length) state.index = 0;
  if (state.index < 0) state.index = list.length - 1;

  const card = list[state.index];
  // Другая карточка (в том числе возврат к прежней) — новая попытка без подсказки.
  // Закрытие ответа на той же карточке опоры не прячет.
  if (state.shownCard !== card.id) {
    state.shownCard = card.id;
    state.anchorsFor = null;
  }
  document.getElementById("card-module").textContent = card.modName;

  const lvl = card.level || "senior";
  const lvlEl = document.getElementById("card-level");
  lvlEl.textContent = LEVEL_SHORT[lvl] || card.levelLabel || "🟡 Senior";
  lvlEl.title = card.levelLabel || "";
  lvlEl.className = "level-badge level-" + lvl;

  document.getElementById("card-counter").textContent = `${card.id.toUpperCase()} · ${state.index + 1} из ${list.length}`;
  document.getElementById("card-q-en").textContent = card.qEN;
  document.getElementById("card-q-ru").textContent = card.qRU;
  renderShortAnswer(document.getElementById("card-short-en"), card.shortEN);
  // Озвучка: запись другой карточки останавливается, кнопка — только если есть запись этого текста.
  if (typeof ttsState !== "undefined" && ttsState.key && !ttsState.key.startsWith(`card:${card.id}:`)) ttsStop();
  // Записи есть не у всех карточек: пустое место выглядело бы как поломка — пишем, что записи нет.
  const ttsHtml = typeof ttsControlsHtml === "function" ? ttsControlsHtml(`card:${card.id}:short`, card.shortEN) : "";
  document.getElementById("card-short-tts").innerHTML = ttsHtml || `<span class="tts-none" title="Озвучены пока не все карточки">🔇 записи пока нет</span>`;
  document.getElementById("card-anchors").innerHTML = cardAnchorsHtml(card);
  document.getElementById("card-jvm").innerHTML = jvmHtml(card);
  // Новая карточка — подробности снова свёрнуты: на экране только ответ и опоры.
  const more = document.getElementById("card-more");
  if (more && more.dataset.card !== card.id) { more.open = false; more.dataset.card = card.id; }
  document.getElementById("card-translation").innerHTML = russianExplanationHtml(card);
  document.getElementById("card-references").innerHTML = referencesHtml(card);
  document.getElementById("card-practice").innerHTML = practiceHtml(card);

  const ul = document.getElementById("card-details-en");
  ul.innerHTML = "";
  card.detailsEN.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    ul.appendChild(li);
  });

  const pracWrap = document.getElementById("card-practical-wrap");
  if (card.practicalRU) {
    pracWrap.classList.remove("hidden");
    document.getElementById("card-practical-ru").textContent = card.practicalRU;
  } else {
    pracWrap.classList.add("hidden");
  }

  document.getElementById("card-code").textContent = card.code;

  document.getElementById("card-sim-link").innerHTML = cardLinksHtml(card);

  renderCardStatus(card);
  renderCardContext(card, list.length);
  renderGradeSignIn();
  // Оценивать имеет смысл только после сверки с ответом: до этого кнопки и критерии не занимают экран.
  document.querySelector("#card-controls .card-grades").classList.toggle("hidden", !state.revealed);
  document.getElementById("grade-criteria").classList.toggle("hidden", !state.revealed);

  ansBox.classList.toggle("visible", state.revealed);
  syncCardUrl(card.id);
  fitCardControls();
}

// Короткие подписи уровня в метке «модуль · уровень»; полная подпись — во всплывающей подсказке.
const LEVEL_SHORT = { base: "🟢 Base", senior: "🟡 Senior", deep: "🔴 Deep Dive" };

// Подборка сужена — строка под настройкой называет её и сколько в ней карточек, рядом «Сбросить фильтры».
function renderFilterLine(count) {
  const line = document.getElementById("study-filter-line");
  if (!line) return;
  const parts = [];
  if (state.filter === "session") parts.push("занятие");
  else if (state.filter !== "all") {
    const chip = document.querySelector(`#module-filter-row .chip[data-filter="${state.filter}"]`);
    if (chip) parts.push(chip.textContent.replace(/\s*\(\d+\)$/, "").replace(/^⭐\s*/, ""));
  }
  if (state.level !== "all") parts.push(LEVEL_SHORT[state.level] || state.level);
  if (state.search) parts.push(`«${state.search}»`);
  const narrowed = state.filter !== "session" && parts.length > 0;
  line.classList.toggle("hidden", !narrowed);
  if (narrowed) document.getElementById("study-filter-text").textContent = `Подборка: ${parts.join(" · ")} · ${count} ${cardsWord(count)}`;
}

function cardsWord(n) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "карточка";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "карточки";
  return "карточек";
}

function resetCardFilters() {
  state.filter = "all";
  state.level = "all";
  state.search = "";
  const input = document.getElementById("search-input");
  if (input) input.value = "";
  saveCardView();
  state.index = 0;
  state.revealed = false;
  renderCard();
}

// Пустая выдача: причина уже в заголовке, здесь — действие, которое её снимает.
function renderEmptyActions(kind) {
  const box = document.getElementById("card-empty-actions");
  if (!box) return;
  box.classList.toggle("hidden", !kind);
  box.replaceChildren();
  if (!kind) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-secondary";
  button.textContent = kind === "reset" ? "Сбросить фильтры" : "Открыть все карточки";
  button.addEventListener("click", () => (kind === "reset" ? resetCardFilters() : setFilter("all")));
  box.append(button);
}

// Правый блок на широком экране: место в подборке и состояние ответа — те же значения, что в подборке и истории.
function renderCardContext(card, total) {
  const box = document.getElementById("card-context");
  if (!box) return;
  box.classList.toggle("hidden", !card);
  if (!card) return;
  document.getElementById("card-context-label").textContent = state.filter === "session" ? "В занятии" : "В подборке";
  document.getElementById("card-context-pos").textContent = `${state.index + 1} / ${total}`;
  const sched = typeof cardSchedule === "function" ? cardSchedule(card.id) : null;
  const answer = state.revealed ? "Ответ открыт · оцени попытку" : "Ответ скрыт · попробуй вслух";
  const last = sched ? `Последняя оценка ${reviewShort(sched.last)}: ${ATTEMPT_LABELS[sched.rating]}` : "";
  document.getElementById("card-context-state").textContent = last ? `${answer}. ${last}` : answer;
}

// Адрес следует за карточкой: ссылка из адресной строки и перезагрузка открывают ту же карточку.
// «Далее» и «Назад» заменяют адрес, а не добавляют запись в историю: кнопка «Назад» браузера
// возвращает в предыдущий раздел, а не листает карточки по одной.
let routeReady = false; // до первого handleRoute адрес не трогаем: в нём может быть карточка из ссылки

function syncCardUrl(id) {
  if (!routeReady) return;
  const hash = window.location.hash;
  if (hash && !/^#\/cards(\/|$)/.test(hash)) return; // открыт другой раздел
  const want = id ? `#/cards/${id}` : "#/cards";
  if (hash !== want) history.replaceState(history.state, "", want);
}

// Телефон: панель кнопок прилипает к низу экрана. Если вся панель заняла бы больше 30 % высоты
// (крупный текст, низкий экран, открытые оценки), у края остаётся только строка «Назад · Ответ · Далее»,
// а критерии и оценки идут в потоке сразу после ответа.
function fitCardControls() {
  const controls = document.getElementById("card-controls");
  if (!controls) return;
  controls.classList.remove("controls-compact");
  const nav = document.querySelector(".bottom-nav");
  const navHeight = nav && getComputedStyle(nav).display !== "none" ? nav.getBoundingClientRect().height : 0;
  // Высота нижней панели с крупным текстом больше расчётной: отступы берут фактическую.
  if (navHeight) document.documentElement.style.setProperty("--bottom-nav-space", `${navHeight}px`);
  const room = window.innerHeight - navHeight;
  if (getComputedStyle(controls).position !== "sticky") return; // широкий экран: панель и так в потоке
  controls.classList.toggle("controls-compact", controls.getBoundingClientRect().height > room * 0.3);
}

let fitFrame = 0;
window.addEventListener("resize", () => {
  cancelAnimationFrame(fitFrame);
  fitFrame = requestAnimationFrame(fitCardControls);
});

function toggleAnswer() {
  const list = getFilteredCards();
  if (!list.length) return;
  state.revealed = !state.revealed;
  if (state.revealed) state.anchorsFor = list[state.index].id; // опоры остаются и после закрытия ответа
  renderCard();
  if (window.matchMedia("(max-width: 640px)").matches) {
    if (state.revealed) document.getElementById("card-answer-box").scrollIntoView({ block: "start" });
    else returnToQuestion();
  }
}

function returnToQuestion() {
  const question = document.getElementById("card-stage");
  if (question.getBoundingClientRect().top < 0) question.scrollIntoView({ block: "start" });
}

function nextCard() {
  state.index++;
  state.revealed = false;
  renderCard();
  returnToQuestion();
}

function prevCard() {
  state.index--;
  state.revealed = false;
  renderCard();
  returnToQuestion();
}

function markCard(status) {
  if (typeof siteCanEdit === "function" && !siteCanEdit()) {
    siteNeedSignIn("Чтобы отмечать карточки");
    return;
  }
  const list = getFilteredCards();
  if (!list.length || !state.revealed || !["mastered", "review"].includes(status)) return;
  saveCardMark(list[state.index].id, status, state.index);
}

// Отметка показанной карточки. Её ID и место в подборке взяты до записи попытки: после неё карточка может выйти
// из подборки («На повторение»), и выбор по номеру попал бы в соседнюю.
function saveCardMark(id, status, pos) {
  state.progress[id] = status;
  saveProgress(id);
  if (typeof reviewSessionMark === "function") reviewSessionMark(id);
  // Кнопки занятия обновились при сохранении отметки, ещё до выхода карточки из занятия: остаток — заново.
  if (typeof updateReviewButton === "function") updateReviewButton();
  // Карточка осталась в подборке — дальше следующая за ней; вышла — следующая уже встала на её место.
  const at = getFilteredCards().findIndex(c => c.id === id);
  state.index = at >= 0 ? at + 1 : pos;
  state.revealed = false;
  renderCard();
  returnToQuestion();
}

/* --- САМООЦЕНКА ОТВЕТА: сам / с опорой / не ответил; история попыток с датой --- */
const ATTEMPTS_KEY = "go_prep_attempts_v1";
const ATTEMPT_LABELS = { self: "сам", anchors: "с опорой", none: "не ответил" };

function readAttemptsSnapshot() {
  try {
    const saved = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

// История попыток: снимок хранилища и несохранённые попытки этой страницы — по ней же считаются расписание и счётчики.
const attemptsStore = pendingStore(ATTEMPTS_KEY, readAttemptsSnapshot, flushProgress);

function loadAttempts() {
  return attemptsStore.read();
}

function lastAttempt(cardId) {
  const list = loadAttempts()[cardId];
  const a = Array.isArray(list) ? list[list.length - 1] : null;
  if (!a || !ATTEMPT_LABELS[a.r] || typeof a.d !== "string") return "";
  const [, m, d] = a.d.split("-");
  return `${d}.${m}: ${ATTEMPT_LABELS[a.r]}`;
}

// Не записалось — попытка остаётся в памяти до удачной записи; сообщение покажет saveProgress.
function recordAttempt(cardId, result) {
  const now = new Date();
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  attemptsStore.change(all => {
    const list = (Array.isArray(all[cardId]) ? all[cardId] : []).filter(a => a && ATTEMPT_LABELS[a.r]);
    list.push({ d: day, r: result });
    all[cardId] = keepAttempts(list, 20); // хватит, чтобы видеть динамику; итог дня и прежние дни не теряются (progress-merge.js)
  });
}

// «Сам» — ответил сам (дата следующей проверки — review-queue.js); «с опорой» и «не ответил» — на повторение. Отметка прежнего формата не меняется.
function gradeCard(result) {
  if (!ATTEMPT_LABELS[result]) return;
  if (typeof siteCanEdit === "function" && !siteCanEdit()) {
    // Подсказка о входе уже стоит под кнопками: перевести фокус туда, без прыжка в начало страницы.
    const signIn = document.querySelector("#grade-signin button");
    if (signIn) {
      signIn.focus({ preventScroll: true });
      signIn.scrollIntoView({ block: "nearest" });
    } else siteNeedSignIn("Чтобы отмечать карточки");
    return;
  }
  const list = getFilteredCards();
  if (!list.length || !state.revealed) return;
  const pos = state.index;
  const id = list[pos].id;
  recordAttempt(id, result);
  // Отметка — итог дня по истории, как у расписания: «не ответил», а потом «сам» в тот же день — всё ещё на повторении.
  saveCardMark(id, attemptStatus(loadAttempts()[id]) || (result === "self" ? "mastered" : "review"), pos);
}

// Без входа отметки не сохраняются: сказать об этом до нажатия, а не после.
function renderGradeSignIn() {
  const box = document.getElementById("grade-signin");
  if (!box) return;
  const readOnly = typeof siteCanEdit === "function" && !siteCanEdit();
  box.classList.toggle("hidden", !readOnly);
  if (!readOnly || box.childElementCount) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-sm";
  button.textContent = "Войти";
  button.addEventListener("click", () => authSignIn());
  box.append("Для сохранения отметок войди ", button);
}
document.addEventListener("auth-changed", () => {
  const box = document.getElementById("grade-signin");
  if (box) box.replaceChildren();
  renderGradeSignIn();
});

// Статус для показа: итог последнего дня истории (review-queue.js); без неё — сохранённая отметка.
function shownCardStatus(id, attempts) {
  return typeof cardStatus === "function" ? cardStatus(id, attempts) : state.progress[id] || "unseen";
}

function renderCardStatus(card) {
  const st = shownCardStatus(card.id);
  const pill = document.getElementById("card-status");
  pill.className = "status-pill " + (st === "mastered" ? "status-mastered" : st === "review" ? "status-review" : "status-unseen");
  if (typeof reviewStatusText === "function") { pill.textContent = reviewStatusText(card); return; }
  const last = lastAttempt(card.id);
  pill.textContent = (st === "mastered" ? "Ответил сам ✓" : st === "review" ? "На повторении" : "Новая") + (last ? ` · ${last}` : "");
}

function renderShownCardStatus() {
  const card = state.shownCard && CARDS.find(c => c.id === state.shownCard);
  if (card) renderCardStatus(card);
}

// Другая вкладка или синхронизация (auth.js) изменила отметки или попытки: обновить счётчик, статус на экране
// и сообщение, не перестраивая подборку. Есть несохранённое — заодно повторить запись: место могло освободиться.
window.addEventListener("storage", e => {
  if (e.storageArea !== localStorage || ![PROGRESS_KEY, ATTEMPTS_KEY, null].includes(e.key)) return;
  flushProgress();
});

/* Подборка карточек (модуль, уровень, поиск) — в sessionStorage: переживает перезагрузку вкладки,
   на другие устройства не уходит (синхронизируется только localStorage). */
const CARD_VIEW_KEY = "go_prep_cards_view_v1";

function saveCardView() {
  try {
    sessionStorage.setItem(CARD_VIEW_KEY, JSON.stringify({ filter: state.filter, level: state.level, search: state.search }));
  } catch { /* без хранилища подборка просто не переживёт перезагрузку */ }
}

function restoreCardView() {
  try {
    const v = JSON.parse(sessionStorage.getItem(CARD_VIEW_KEY) || "null");
    if (!v || typeof v !== "object") return;
    const filters = new Set([...document.querySelectorAll("[data-filter]")].map(b => b.dataset.filter));
    const levels = new Set([...document.querySelectorAll("[data-level]")].map(b => b.dataset.level));
    if (filters.has(v.filter) || (v.filter === "session" && typeof reviewSessionLeft === "function" && reviewSessionLeft(reviewLoadSession()).length)) state.filter = v.filter;
    if (levels.has(v.level)) state.level = v.level;
    if (typeof v.search === "string" && v.search.length <= 100) {
      state.search = v.search;
      document.getElementById("search-input").value = v.search;
    }
  } catch { /* испорченная запись — обычная подборка «все» */ }
}

function setFilter(f) {
  state.filter = f;
  saveCardView();
  state.index = 0;
  state.revealed = false;
  renderCard();
}

function setLevel(lvl) {
  state.level = lvl;
  saveCardView();
  state.index = 0;
  state.revealed = false;
  renderCard();
}

function onSearchInput() {
  state.search = document.getElementById("search-input").value.trim();
  saveCardView();
  state.index = 0;
  state.revealed = false;
  renderCard();
}

/* --- SIMULATORS --- */
function initSimulators() {
  const container = document.getElementById("simulators-list");
  if (!container || typeof SIMULATORS === "undefined") return;
  container.innerHTML = "";

  SIMULATORS.forEach((sim, simIdx) => {
    const card = document.createElement("div");
    card.className = "sim-card";
    card.id = sim.id;

    const stepsHtml = sim.steps
      .map((st, idx) => `<button type="button" class="step-pill ${idx === 0 ? "active" : ""}" aria-label="${escapeHtml(st.title)}" onclick="openSimStep(${simIdx}, ${idx})"><span class="step-num">${idx + 1}</span><span class="step-title">${escapeHtml(stepTitle(st))}</span></button>`)
      .join("");
    // Одни и те же кнопки перед содержимым шага и после него: длинную схему не нужно прокручивать назад.
    const navigationHtml = `
      <div class="sim-navigation">
        <button type="button" class="btn btn-quiet" data-step-direction="-1">← Шаг назад</button>
        <button type="button" class="btn btn-primary" data-step-direction="1">Следующий шаг →</button>
      </div>`;

    card.innerHTML = `
      <div class="sim-header">
        <div>
          <h3 tabindex="-1">${escapeHtml(sim.title)}</h3>
          <p class="muted-text">${escapeHtml(sim.subtitle)}</p>
        </div>
        <a href="#/cards/${sim.cardId}" class="sim-main-card">${escapeHtml(sim.cardLabel)}</a>
      </div>
      ${sim.learningHint ? `<details class="translated-answer sim-hint"><summary>Опора для памяти</summary><p>${escapeHtml(sim.learningHint)}</p></details>` : ""}
      <div class="sim-steps" id="${sim.id}-steps">${stepsHtml}</div>
      <div class="sim-step-head">
        <p id="${sim.id}-status" class="sim-step-start" tabindex="-1" aria-live="polite"></p>${navigationHtml}
      </div>
      <div id="${sim.id}-desc" class="short-answer"></div>
      <div id="${sim.id}-board"></div>
      <div id="${sim.id}-scene"></div>
      <details class="sim-table hidden" id="${sim.id}-table"><summary>Подробности шага: таблица</summary></details>
      <div class="sim-grid" id="${sim.id}-grid"></div>
      <div id="${sim.id}-recall"></div>${navigationHtml}
      ${diagramCardsHtml(sim)}
      ${referencesHtml(sim)}
    `;
    container.appendChild(card);
    card.querySelector(".sim-steps").addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const next = Number(card.dataset.step) + (event.key === "ArrowRight" ? 1 : -1);
      openSimStep(simIdx, next);
      const pill = card.querySelectorAll(".step-pill")[Number(card.dataset.step)];
      if (pill) pill.focus();
    });
    card.querySelectorAll("[data-step-direction]").forEach(button => {
      button.addEventListener("click", () => {
        const next = Number(card.dataset.step) + Number(button.dataset.stepDirection);
        openSimStep(simIdx, next);
        const status = document.getElementById(`${sim.id}-status`);
        status.focus({ preventScroll: true });
        status.scrollIntoView({ behavior: "auto", block: "start" });
      });
    });
    renderSimStep(simIdx, 0);
  });
}

function renderSimStep(simIdx, stepIdx) {
  const sim = SIMULATORS[simIdx];
  if (!sim || stepIdx < 0 || stepIdx >= sim.steps.length) return;
  const step = sim.steps[stepIdx];
  const card = document.getElementById(sim.id);
  card.dataset.step = stepIdx;
  card.querySelectorAll("[data-step-direction]").forEach(button => {
    button.disabled = stepIdx === (button.dataset.stepDirection === "1" ? sim.steps.length - 1 : 0);
  });

  document.querySelectorAll(`#${sim.id}-steps .step-pill`).forEach((btn, i) => {
    btn.classList.toggle("active", i === stepIdx);
    btn.setAttribute("aria-pressed", String(i === stepIdx));
  });

  document.getElementById(`${sim.id}-status`).innerHTML = `<span class="muted-text">Шаг ${stepIdx + 1} из ${sim.steps.length}:</span> <strong>${escapeHtml(stepTitle(step))}</strong>`;
  // На шаге с predict объяснение и схема скрыты, пока ученик не ответит сам. Описание возвращается
  // на обычное место перед перерисовкой, иначе оно исчезло бы вместе со старым содержимым схемы.
  const descEl = document.getElementById(`${sim.id}-desc`);
  const boardEl = document.getElementById(`${sim.id}-board`);
  if (descEl.nextElementSibling !== boardEl) boardEl.before(descEl);
  descEl.textContent = step.desc;
  boardEl.innerHTML = step.board ? boardHtml(step.board, sim.boardLegend, step.formula) : "";
  if (step.predict && step.board) {
    boardEl.innerHTML = `<div class="board-predict">
        <h4>Сначала предскажи сам</h4>
        <p lang="en">${escapeHtml(step.predict.promptEN)}</p><p lang="ru">${escapeHtml(step.predict.promptRU)}</p>
      </div>
      <details class="board-reveal"><summary>Показать ответ: объяснение и схема</summary><div class="board-reveal-body">${boardEl.innerHTML}</div></details>`;
    boardEl.querySelector(".board-reveal-body").prepend(descEl);
  }
  document.getElementById(`${sim.id}-scene`).innerHTML = step.scene ? `
    <div class="channel-scene" aria-label="Состояние участников передачи">
      <div class="channel-part channel-sender"><h4>Отправитель G2</h4><p>${escapeHtml(step.scene.sender)}</p></div>
      <div class="channel-part channel-state"><h4>Канал ch</h4><p>${escapeHtml(step.scene.channel)}</p></div>
      <div class="channel-part channel-receiver"><h4>Получатель G1</h4><p>${escapeHtml(step.scene.receiver)}</p></div>
    </div><p class="channel-transfer">${escapeHtml(step.scene.transfer)}</p>` : step.routes ? `
    <ol class="select-paths" aria-label="Пути компиляции select">
      ${step.routes.map(route => `<li class="select-path">
        <code>${escapeHtml(route.form)}</code><span class="select-path-arrow" aria-hidden="true">→</span>
        <div><strong>${escapeHtml(route.target)}</strong><p>${escapeHtml(route.note)}</p></div>
      </li>`).join("")}
    </ol>` : "";
  document.getElementById(`${sim.id}-recall`).innerHTML = `
    ${step.descEN ? `<details class="translated-answer"><summary>Explain this step in English</summary><p lang="en">${escapeHtml(step.descEN)}</p></details>` : ""}
    ${step.check ? `<div class="step-recall">
      <h4>Проверь себя перед следующим шагом</h4>
      <p lang="en">${escapeHtml(step.check.promptEN)}</p><p lang="ru">${escapeHtml(step.check.promptRU)}</p>
      <details class="translated-answer"><summary>Сверить объяснение</summary>
        <p lang="en">${escapeHtml(step.check.answerEN)}</p><p lang="ru">${escapeHtml(step.check.answerRU)}</p>
      </details>
    </div>` : ""}`;

  const grid = document.getElementById(`${sim.id}-grid`);
  // Если у шага есть схема, таблица дублирует её и сворачивается; без схемы таблица остаётся основной.
  const table = document.getElementById(`${sim.id}-table`);
  table.classList.toggle("hidden", !step.board || !(step.boxes || []).length);
  if (step.board && grid.parentElement !== table) table.append(grid);
  if (!step.board && grid.parentElement === table) table.after(grid);
  grid.innerHTML = (step.boxes || []) // шаг со схемой может обойтись без таблицы
    .map(box => `
      <div class="sim-box">
        <h4>${escapeHtml(box.title)}</h4>
        ${box.rows
          .map(r => `
            <div class="reg-row ${r.hl ? "reg-highlight" : ""}">
              <span>${escapeHtml(r.k)}</span>
              <strong>${escapeHtml(r.v)}</strong>
            </div>
          `)
          .join("")}
      </div>
    `)
    .join("");
}

/* --- Схема-доска: дорожки P/очередей, фишки G и «Что изменилось» ---
   Данные: board = [{ caption?, lanes: [{ kind, title, tag?, state?, slots: [{ label, items, queue? }], note? }],
   hl?: [id], list?: { title, items, ordered? } }]. Элемент: "G1" или { g: "G1", flag: "..." }.
   Изменения выделяются рамкой и значком «Δ» (для читалки — слово «изменилось»), не только цветом;
   особая подпись панели (hlLabel, например «кандидат») пишется словом. Дорожка с изменением получает рамку. */
// Части фишки разделены пробелами: во flex-контейнере их не видно, а читалка не склеит «G1runnable».
function boardChipHtml(item, hl, hlLabel, hlQuiet) {
  const g = typeof item === "string" ? item : item.g;
  const flag = typeof item === "string" ? "" : item.flag;
  const changed = boardItemChanged(item, hl);
  const mark = hlLabel
    ? ` <span class="g-changed">${escapeHtml(hlLabel)}</span>`
    : ` <span class="g-delta" aria-hidden="true">Δ</span><span class="visually-hidden">изменилось</span>`;
  return `<li class="g-chip${changed ? " is-changed" : ""}"><span class="g-id">${escapeHtml(g)}</span>${flag ? ` <span class="g-flag">${escapeHtml(flag)}</span>` : ""}${changed && !hlQuiet ? mark : ""}${changed && hlQuiet ? ` <span class="visually-hidden">выделено</span>` : ""}</li>`;
}

function boardItemChanged(item, hl) {
  const g = typeof item === "string" ? item : item.g;
  return hl.includes(g) || (typeof item === "object" && item.hl === true);
}

function boardLaneChanged(lane, hl) {
  return (lane.slots || []).some(slot => (slot.items || []).some(item => boardItemChanged(item, hl)));
}

// outline: рамка у дорожки с изменением; не ставится, если изменилось всё (рамка ничего не выделит) или hlQuiet.
function boardLaneHtml(lane, hl, hlLabel, hlQuiet, outline) {
  const slots = (lane.slots || []).map(slot => {
    const items = slot.items || [];
    const list = items.length
      ? `<${slot.queue ? "ol" : "ul"} class="board-items${slot.queue ? " is-queue" : ""}">${items.map(item => boardChipHtml(item, hl, hlLabel, hlQuiet)).join("")}</${slot.queue ? "ol" : "ul"}>`
      : `<span class="board-empty">пусто</span>`;
    return `<div class="board-slot"><span class="board-slot-label">${escapeHtml(slot.label)}</span>${list}</div>`;
  }).join("");
  const label = [lane.title, lane.tag, lane.state].filter(Boolean).join(", ");
  const hasChange = outline && !hlQuiet && boardLaneChanged(lane, hl);
  return `<section class="board-lane lane-${escapeHtml(lane.kind || "other")}${hasChange ? " has-change" : ""}" aria-label="${escapeHtml(label)}">
    <div class="board-lane-head"><strong>${escapeHtml(lane.title)}</strong>${lane.tag ? `<span class="board-tag">${escapeHtml(lane.tag)}</span>` : ""}${lane.state ? `<code class="board-state">${escapeHtml(lane.state)}</code>` : ""}</div>
    ${slots}
    ${lane.note ? `<p class="board-note">${escapeHtml(lane.note)}</p>` : ""}
  </section>`;
}

// formula — шаг одной строкой «событие → действие → состояние»; внутри доски, поэтому на шагах
// с predict она открывается вместе с ответом.
function boardHtml(board, legend, formula) {
  const panels = Array.isArray(board) ? board : [board];
  return `<div class="board-wrap">
    ${formula ? `<p class="board-formula"><span class="board-formula-label">Шаг коротко:</span> ${escapeHtml(formula)}</p>` : ""}
    ${legend && panels.some(panel => (panel.lanes || []).length) ? `<p class="board-legend">${escapeHtml(legend)}</p>` : ""}
    <div class="board-panels${panels.length > 1 ? " is-compare" : ""}">
      ${panels.map(panel => {
        const hl = panel.hl || [];
        const lanes = panel.lanes || [];
        const outline = !lanes.every(lane => boardLaneChanged(lane, hl));
        const list = panel.list && panel.list.items && panel.list.items.length ? `<div class="board-changes">
          <h4>${escapeHtml(panel.list.title || "Что изменилось")}</h4>
          <${panel.list.ordered ? "ol" : "ul"}>${panel.list.items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</${panel.list.ordered ? "ol" : "ul"}>
        </div>` : "";
        return `<figure class="board-panel">
          ${panel.caption ? `<figcaption class="board-caption">${escapeHtml(panel.caption)}</figcaption>` : ""}
          ${(panel.lanes || []).length ? `<div class="board-lanes">${lanes.map(lane => boardLaneHtml(lane, hl, panel.hlLabel, panel.hlQuiet === true, outline)).join("")}</div>` : ""}
          ${list}
        </figure>`;
      }).join("")}
    </div>
  </div>`;
}

/* --- ШПАРГАЛКА: на широком экране таблица, на телефоне список; строки одни — CHEATSHEET_ROWS (в них есть HTML) ---
   Лишнее представление выключает CSS через display: none — его нет ни в порядке Tab, ни у читалки. */
function initCheatsheet() {
  const tbody = document.getElementById("cheatsheet-tbody");
  if (!tbody || typeof CHEATSHEET_ROWS === "undefined") return;
  tbody.innerHTML = CHEATSHEET_ROWS.map(cheatRowHtml).join("");
  document.getElementById("cheatsheet-list").innerHTML = CHEATSHEET_ROWS.map(cheatItemHtml).join("");
}

function cheatRowHtml(r) {
  return `<tr>
    <td><strong>${r.topic}</strong></td>
    <td class="cheat-text">${r.how}</td>
    <td class="cheat-text">${r.markers}</td>
    <td>
      <div class="btn-group">
        <a href="#/cards/${r.cardId}" class="btn btn-sm">Карточка</a>
        ${r.simId ? `<a href="#/simulators/${r.simId}" class="btn btn-sm">Диаграмма</a>` : ""}
      </div>
    </td>
  </tr>`;
}

function cheatItemHtml(r) {
  return `<article class="cheat-item">
    <h3>${r.topic}</h3>
    <dl><dt>Как работает</dt><dd>${r.how}</dd><dt>Главное для интервью</dt><dd>${r.markers}</dd></dl>
    <p class="cheat-links"><a href="#/cards/${r.cardId}">Карточка →</a>${r.simId ? `<a href="#/simulators/${r.simId}">Диаграмма →</a>` : ""}</p>
  </article>`;
}

/* --- РЕНДЕР ИНТЕРАКТИВНОГО QUIZ (ЗАДАЧИ С ПОДВОХОМ) --- */
function initQuiz() {
  const container = document.getElementById("quiz-container");
  if (!container || typeof QUIZ_QUESTIONS === "undefined") return;
  container.innerHTML = "";

  QUIZ_QUESTIONS.forEach(q => {
    const card = document.createElement("div");
    card.className = "sim-card";
    card.id = q.id;
    card.style.marginBottom = "20px";

    const optionsHtml = q.options
      .map((opt, oIdx) => `
        <label style="display:block; padding:10px 14px; background:var(--bg); border:1px solid var(--border); border-radius:8px; margin-bottom:8px; cursor:pointer; font-size:0.9rem;">
          <input type="radio" name="${q.id}" value="${oIdx}" style="margin-right:8px;" onchange="checkQuizAnswer('${q.id}', ${oIdx}, ${q.correct})">
          <span>${escapeHtml(opt)}</span>
        </label>
      `)
      .join("");

    card.innerHTML = `
      <h3 style="margin-bottom:8px; color:var(--accent);">${escapeHtml(q.title)}</h3>
      <p style="font-weight:600; margin-bottom:6px;">🇷🇺 ${escapeHtml(q.ru)}</p>
      <p class="muted-text" style="font-style:italic; margin-bottom:12px;">🇬🇧 ${escapeHtml(q.en)}</p>
      <pre class="code-block">${escapeHtml(q.code)}</pre>
      <div class="quiz-own">
        <label for="${q.id}-own">Твой ответ: что выведет код или в чём дефект и как исправить</label>
        <textarea id="${q.id}-own" rows="3" spellcheck="false"></textarea>
        <button type="button" class="btn btn-sm" aria-controls="${q.id}-options" onclick="revealQuizOptions('${q.id}')">Показать варианты</button>
        <span class="quiz-own-status" id="${q.id}-own-status" role="status"></span>
      </div>
      <div class="quiz-options" id="${q.id}-options" style="margin: 16px 0;">${optionsHtml}</div>
      <div id="${q.id}-result" class="hidden" style="margin-top:12px; padding:14px; border-radius:8px; background:rgba(56,189,248,0.1); border-left:4px solid var(--accent);">
        <strong id="${q.id}-title-res"></strong>
        <p style="margin-top:8px; font-size:0.92rem;"><strong>🇷🇺 Почему так:</strong> <span id="${q.id}-exp-ru"></span></p>
        <p style="margin-top:8px; font-size:0.92rem; color:#cbd5e1;"><strong>🇬🇧 How to answer in English:</strong> <span id="${q.id}-exp-en" lang="en"></span></p>
        <div id="${q.id}-exp-tts" class="quiz-tts"></div>
        ${q.correctedCode ? `<details class="translated-answer"><summary>Исправленный пример</summary><pre class="code-block">${escapeHtml(q.correctedCode)}</pre></details>` : ""}
        ${referencesHtml(q)}
        ${(q.cardIds || []).length ? `<nav class="related-links" aria-label="Разобрать тему">${q.cardIds.map(id => `<a href="#/cards/${escapeHtml(id)}">Карточка ${escapeHtml(id.toUpperCase())} →</a>`).join("")}</nav>` : ""}
      </div>
    `;
    container.appendChild(card);
  });
}

// Режим «сначала свой ответ»: варианты скрыты, пока не записан свой ответ.
// Выбор режима — удобство одного браузера; без localStorage режим просто выключен.
const QUIZ_MODE_KEY = "go_prep_quiz_answer_first_v1";

function setQuizAnswerFirst(on) {
  const container = document.getElementById("quiz-container");
  if (container) container.classList.toggle("answer-first", on);
  try {
    localStorage.setItem(QUIZ_MODE_KEY, on ? "1" : "0");
  } catch {
    // Хранилище недоступно: режим работает до перезагрузки.
  }
}

function initQuizMode() {
  const toggle = document.getElementById("quiz-answer-first");
  if (!toggle) return;
  // По умолчанию — сначала свой ответ: так тренируется то, что спросят на интервью. Выбор пользователя сохраняется.
  let on = true;
  try {
    const saved = localStorage.getItem(QUIZ_MODE_KEY);
    if (saved !== null) on = saved === "1";
  } catch {
    on = true;
  }
  toggle.checked = on;
  document.getElementById("quiz-container").classList.toggle("answer-first", on);
  toggle.addEventListener("change", () => setQuizAnswerFirst(toggle.checked));
}

function revealQuizOptions(qId) {
  const own = document.getElementById(`${qId}-own`);
  const status = document.getElementById(`${qId}-own-status`);
  if (!own.value.trim()) {
    status.textContent = "Сначала запиши свой ответ — хотя бы одну фразу.";
    own.focus();
    return;
  }
  status.textContent = "Варианты открыты: сравни со своим ответом.";
  const options = document.getElementById(`${qId}-options`);
  options.classList.add("revealed");
  const first = options.querySelector("input");
  if (first) first.focus();
}

function checkQuizAnswer(qId, selectedIdx, correctIdx) {
  if (typeof QUIZ_QUESTIONS === "undefined") return;
  const q = QUIZ_QUESTIONS.find(x => x.id === qId);
  if (!q) return;

  const resBox = document.getElementById(`${qId}-result`);
  const titleRes = document.getElementById(`${qId}-title-res`);
  const expRu = document.getElementById(`${qId}-exp-ru`);
  const expEn = document.getElementById(`${qId}-exp-en`);

  resBox.classList.remove("hidden");
  const isCorrect = selectedIdx === correctIdx;

  if (isCorrect) {
    titleRes.textContent = "✅ Верно! Отличный ответ.";
    resBox.style.borderColor = "#22c55e";
    resBox.style.background = "rgba(34, 197, 94, 0.12)";
  } else {
    titleRes.textContent = `❌ Не совсем так (правильный вариант — №${correctIdx + 1}). Посмотри разбор:`;
    resBox.style.borderColor = "#ef4444";
    resBox.style.background = "rgba(239, 68, 68, 0.12)";
  }

  expRu.textContent = q.explanationRU;
  expEn.textContent = q.speechEN;
  // Запись ответа (v99) — только в разборе, то есть после ответа; нет записи — нет и кнопки.
  const tts = document.getElementById(`${qId}-exp-tts`);
  const node = tts && typeof ttsControlsNode === "function" ? ttsControlsNode(`quiz:${q.id}`, q.speechEN) : null;
  if (tts) tts.replaceChildren(...(node ? [node] : []));
}

/* --- МЕСТО В РАЗДЕЛЕ ---
   Каждая запись истории получает номер. Привёл «Назад» или «Вперёд», то есть запись здесь уже открывали (seen), —
   возвращаем прокрутку и фокус; новая открывается сверху. После перезагрузки прежние номера не действуют. */
const historyEntries = new Map(); // номер → { id, seen, scrollY, opener }
let shownEntry = null;

function openHistoryEntry() {
  shownEntry = historyEntries.get(history.state && history.state.entry);
  if (shownEntry) {
    shownEntry.seen = true;
    return shownEntry;
  }
  shownEntry = { id: `${performance.timeOrigin}-${historyEntries.size}`, seen: false, scrollY: 0, opener: null };
  historyEntries.set(shownEntry.id, shownEntry);
  history.replaceState({ ...history.state, entry: shownEntry.id }, "");
  return shownEntry;
}

// Место запоминаем на ходу: к событию hashchange браузер мог уже сдвинуть страницу, а запись в истории — смениться.
window.addEventListener("scroll", () => {
  if (shownEntry && history.state && history.state.entry === shownEntry.id) shownEntry.scrollY = window.scrollY;
}, { passive: true });

document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#/"]');
  if (link && shownEntry) shownEntry.opener = link; // к ней вернётся фокус
});

function scrollToEntry(entry) {
  window.scrollTo({ top: entry.seen ? entry.scrollY : 0, behavior: "auto" });
}

// Фокус — на ссылку, по которой отсюда ушли, иначе на заголовок: читалка объявит раздел, клавиатура продолжит оттуда.
function focusEntry(entry, heading) {
  const { seen, opener } = entry;
  const back = seen && opener && opener.getClientRects().length && !opener.closest("details:not([open])");
  if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
  (back ? opener : heading).focus({ preventScroll: true });
}

/* --- ФОКУС И РАМКА В SAFARI ---
   Рамка вокруг заголовка нужна тому, кто работает с клавиатуры. Chrome и Firefox после мыши и касания её не рисуют,
   а Safari рисует вокруг всего, что получило фокус из скрипта. Поэтому чем работали последним, помним сами, а рамку
   после мыши прячет стиль html[data-input="pointer"].
   Кнопке при нажатии Safari фокус не даёт вовсе: после мыши не работали стрелки по шагам, а закрытой шторке «Ещё»
   некуда было вернуть фокус. Ставим его сами, раньше обработчика самой кнопки. */
function rememberInput(kind) {
  document.documentElement.dataset.input = kind;
}
rememberInput("pointer"); // страницу только открыли: с клавиатуры ещё не работали
document.addEventListener("pointerdown", () => rememberInput("pointer"), true);
document.addEventListener("keydown", event => {
  if (!["Shift", "Control", "Alt", "Meta"].includes(event.key)) rememberInput("keys");
}, true);
document.addEventListener("click", event => {
  const pressed = event.target.closest("a, button, summary, label, input, textarea, select");
  // detail 0 — нажали не мышью; ссылка внутри summary остаётся ссылкой
  if (event.detail && pressed?.matches("button, summary") && pressed !== document.activeElement) pressed.focus({ preventScroll: true });
}, true);

/* --- HASH ROUTER (НАВИГАЦИЯ И ПРЯМЫЕ ССЫЛКИ) --- */
// План и практикум ставят заголовок вкладки и фокус сами (plan-view.js, practice-view.js),
// диаграммы и база знаний — содержимое, фокус и прокрутку (sim-view.js, wiki-view.js).
const ROUTE_TITLES = { cards: "Карточки", simulators: "Диаграммы", wiki: "База знаний", cheatsheet: "Шпаргалка", quiz: "Quiz" };
let lastRoute = null;

// При смене раздела фокус переходит в него; внутри раздела (листание карточек) не трогаем.
function focusRouteHeading(route, param, entry) {
  const pick = {
    cards: () => document.getElementById("card-q-en"),
    cheatsheet: () => document.getElementById("cheatsheet-title"),
    quiz: () => (param && document.querySelector(`#${CSS.escape(param)} h3`)) || document.getElementById("quiz-title")
  }[route];
  if (pick) focusEntry(entry, pick());
}

function handleRoute() {
  routeReady = true;
  const entry = openHistoryEntry();
  const hash = window.location.hash || "#/cards";
  const parts = hash.replace(/^#\//, "").split("/");
  const route = parts[0] || "cards";
  const param = parts[1] || null;

  const validRoutes = ["plan", "practice", "cards", "simulators", "wiki", "cheatsheet", "quiz"];
  const activeRoute = validRoutes.includes(route) ? route : "cards";

  document.querySelectorAll(".route-view").forEach(sec => {
    sec.classList.toggle("hidden", sec.id !== `view-${activeRoute}`);
  });

  document.querySelectorAll(".nav-tabs [data-route], .bottom-nav [data-route], .more-sheet [data-route]").forEach(link => {
    link.classList.toggle("active", link.dataset.route === activeRoute);
    if (link.dataset.route === activeRoute) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  markMoreTab(activeRoute);
  const from = lastRoute;
  const routeChanged = from !== null && from !== activeRoute;
  lastRoute = activeRoute;
  if (ROUTE_TITLES[activeRoute]) document.title = `${ROUTE_TITLES[activeRoute]} — Go Interview Prep`;
  if (routeChanged) scrollToEntry(entry); // разделы со своей прокруткой ниже сдвинут страницу сами

  if (activeRoute === "cards" && param && CARDS.some(c => c.id === param)) {
    // Карточка из текущей подборки открывается в ней; иначе подборка сбрасывается на все карточки.
    let idx = getFilteredCards().findIndex(c => c.id === param);
    if (idx === -1) {
      state.filter = "all";
      state.level = "all";
      state.search = "";
      document.getElementById("search-input").value = "";
      saveCardView();
      idx = CARDS.findIndex(c => c.id === param);
    }
    state.index = idx;
    state.revealed = false;
    state.anchorsFor = null; // переход по ссылке — новая попытка
    renderCard();
    window.scrollTo({ top: 0, behavior: "auto" });
  } else if (activeRoute === "cards") {
    renderCard(); // #/cards без номера: показать текущую карточку и вернуть её номер в адрес
  }

  if (activeRoute === "simulators") showSimulators(param, parts[2], from, entry);
  if (activeRoute === "wiki") showWiki(param, from, entry);
  if (activeRoute === "quiz" && param && !entry.seen) {
    const question = QUIZ_QUESTIONS.find(q => q.id === param);
    if (question) document.getElementById(question.id).scrollIntoView({ behavior: "auto", block: "start" });
  }
  if (routeChanged) focusRouteHeading(activeRoute, param, entry);
}

function syncDynamicCounters() {
  if (typeof CARDS === "undefined") return;
  const total = CARDS.length;
  const baseCnt = CARDS.filter(c => c.level === "base").length;
  const senCnt = CARDS.filter(c => c.level === "senior").length;
  const deepCnt = CARDS.filter(c => c.level === "deep").length;

  const setCount = (name, n) => document.querySelectorAll(`[data-count="${name}"]`).forEach(el => { el.textContent = n; });
  setCount("cards", total);
  if (typeof SIMULATORS !== "undefined") setCount("simulators", SIMULATORS.length);
  if (typeof QUIZ_QUESTIONS !== "undefined") setCount("quiz", QUIZ_QUESTIONS.length);

  const btnAllMod = document.querySelector('#module-filter-row .chip[data-filter="all"]');
  if (btnAllMod) btnAllMod.textContent = `Все (${total})`;
  document.querySelectorAll('#module-filter-row [data-filter^="m"]').forEach(chip => {
    chip.textContent = chip.textContent.replace(/\(\d+\)$/, `(${CARDS.filter(c => c.mod === chip.dataset.filter).length})`);
  });
  const practiceButton = document.querySelector('[data-filter="practice"]');
  if (practiceButton) practiceButton.textContent = `С практикой (${CARDS.filter(c => c.practice).length})`;

  const btnAllLvl = document.querySelector('#level-filter-row .level-chip[data-level="all"]');
  if (btnAllLvl) btnAllLvl.textContent = `Все уровни (${total})`;
  const btnBase = document.querySelector('#level-filter-row .level-chip[data-level="base"]');
  if (btnBase) btnBase.textContent = `🟢 Base (${baseCnt})`;
  const btnSen = document.querySelector('#level-filter-row .level-chip[data-level="senior"]');
  if (btnSen) btnSen.textContent = `🟡 Senior (${senCnt})`;
  const btnDeep = document.querySelector('#level-filter-row .level-chip[data-level="deep"]');
  if (btnDeep) btnDeep.textContent = `🔴 Deep Dive (${deepCnt})`;
}

/* --- ГОРЯЧИЕ КЛАВИШИ --- */
window.addEventListener("keydown", e => {
  if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest("input, textarea, select, button, a, summary, [contenteditable]:not([contenteditable=false]), [role=button]")) return;
  const isCardsView = !document.getElementById("view-cards").classList.contains("hidden");
  if (!isCardsView) return;

  if (e.code === "Space") {
    e.preventDefault();
    toggleAnswer();
  }
  if (e.code === "ArrowRight") nextCard();
  if (e.code === "ArrowLeft") prevCard();
  if (e.key === "h" || e.key === "H" || e.key === "р" || e.key === "Р") showAnchors();
  if (e.key === "l" || e.key === "L" || e.key === "д" || e.key === "Д") listenCard();
  if (e.key === "1") gradeCard("self");
  if (e.key === "2") gradeCard("anchors");
  if (e.key === "3") gradeCard("none");
});

/* --- НИЖНЯЯ ПАНЕЛЬ НА ТЕЛЕФОНЕ: три главных раздела и шторка «Ещё» --- */
const MORE_ROUTES = { quiz: "Quiz", practice: "Практикум", wiki: "База знаний", cheatsheet: "Шпаргалка" };

// Раздел из шторки открыт — «Ещё» подсвечена, а читалка слышит, какой раздел сейчас.
function markMoreTab(route) {
  const more = document.getElementById("more-open");
  if (!more) return;
  more.classList.toggle("active", route in MORE_ROUTES);
  more.setAttribute("aria-label", route in MORE_ROUTES ? `Ещё разделы, открыт: ${MORE_ROUTES[route]}` : "Ещё разделы");
  const sheet = document.getElementById("more-sheet");
  if (sheet && sheet.open) sheet.close(); // переход (в том числе «Назад») закрывает шторку
}

// Поле ввода получает фокус → на телефоне выезжает клавиатура; панель прячется, чтобы не закрывать ввод.
function isTypingTarget(el) {
  if (!el) return false;
  if (el.tagName === "TEXTAREA" || el.isContentEditable) return true;
  return el.tagName === "INPUT" && !["checkbox", "radio", "button", "submit", "reset", "file", "range", "color"].includes(el.type);
}

function initBottomNav() {
  const sheet = document.getElementById("more-sheet");
  const open = document.getElementById("more-open");
  if (!sheet || !open) return;
  open.addEventListener("click", () => {
    sheet.showModal();
    open.setAttribute("aria-expanded", "true");
  });
  sheet.addEventListener("close", () => open.setAttribute("aria-expanded", "false"));
  sheet.querySelector(".more-close").addEventListener("click", () => sheet.close());
  // Касание затемнённого фона попадает в сам dialog: содержимое лежит во внутреннем блоке.
  sheet.addEventListener("click", event => { if (event.target === sheet) sheet.close(); });
  sheet.querySelectorAll("a").forEach(link => link.addEventListener("click", () => sheet.close()));
  // Повторное касание открытого раздела — к началу страницы, как в мобильных приложениях.
  document.querySelectorAll(".bottom-nav a.bottom-tab").forEach(link => {
    link.addEventListener("click", event => {
      const href = link.getAttribute("href");
      const hash = window.location.hash;
      if (hash !== href && !hash.startsWith(href + "/")) return; // #/cards/c5 — тот же раздел, что #/cards
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "auto" });
    });
  });
  document.addEventListener("focusin", event => document.body.classList.toggle("keyboard-open", isTypingTarget(event.target)));
  document.addEventListener("focusout", () => {
    // Фокус ещё не перешёл на новый элемент: проверяем после текущего события.
    setTimeout(() => document.body.classList.toggle("keyboard-open", isTypingTarget(document.activeElement)), 0);
  });
}

window.addEventListener("hashchange", handleRoute);

/* --- НОВАЯ ВЕРСИЯ САЙТА --- */
// Вкладка может неделями висеть со старой копией: ссылки #/… страницу не перезагружают.
// Номер выпуска — ?v= у скриптов в index.html. При возврате на вкладку (не чаще раза в 5 минут)
// сверяем его с index.html на сервере и, если он другой, предлагаем обновить. Сами не перезагружаем:
// можно потерять недописанный ответ.
const SITE_VERSION = (() => {
  const script = document.querySelector('script[src*="js/app.js"]');
  const m = script && /[?&]v=(\d+)/.exec(script.getAttribute("src"));
  return m ? m[1] : null;
})();
const VERSION_CHECK_MS = 5 * 60 * 1000;
let versionCheckedAt = 0;
let versionDismissed = null; // «Позже» — до следующего выпуска не напоминаем

async function checkSiteVersion(force) {
  if (!SITE_VERSION || !window.fetch || window.location.protocol === "file:") return;
  if (!force && Date.now() - versionCheckedAt < VERSION_CHECK_MS) return;
  versionCheckedAt = Date.now();
  try {
    const res = await fetch(`./?vcheck=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return;
    const m = /js\/app\.js\?v=(\d+)/.exec(await res.text());
    if (m && m[1] !== SITE_VERSION && m[1] !== versionDismissed) showUpdateBanner(m[1]);
  } catch { /* нет сети — проверим при следующем возвращении */ }
}

function showUpdateBanner(version) {
  const banner = document.getElementById("update-banner");
  if (!banner) return;
  banner.dataset.version = version;
  banner.classList.remove("hidden");
}

function initUpdateBanner() {
  const label = document.getElementById("site-version");
  if (label && SITE_VERSION) label.textContent = `Версия сайта ${SITE_VERSION}`;
  const banner = document.getElementById("update-banner");
  if (!banner) return;
  document.getElementById("update-reload").addEventListener("click", () => window.location.reload());
  document.getElementById("update-later").addEventListener("click", () => {
    versionDismissed = banner.dataset.version || null;
    banner.classList.add("hidden");
  });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkSiteVersion(); });
  window.addEventListener("focus", () => checkSiteVersion());
  // Страница из кеша «Назад/Вперёд» браузера — проверить сразу.
  window.addEventListener("pageshow", event => { if (event.persisted) checkSiteVersion(true); });
  setInterval(() => { if (document.visibilityState === "visible") checkSiteVersion(); }, 15 * 60 * 1000);
  setTimeout(() => checkSiteVersion(true), 3000); // index.html мог прийти из кеша браузера
}

document.addEventListener("DOMContentLoaded", () => {
  initUpdateBanner();
  showStorageMessage();
  syncDynamicCounters();
  updateProgressBar();
  restoreCardView();
  renderCard();
  initSimulators();
  initSimPicker();
  initWiki();
  initCheatsheet();
  initQuiz();
  initQuizMode();
  initBottomNav();
  handleRoute();
});
