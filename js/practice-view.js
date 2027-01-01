// Раздел #/practice: задачи практикума с заготовкой, тестами, подсказками и эталоном.
// Данные — data/practice.js (PRACTICE). Отметки выполнения ставятся в плане (#/plan), здесь ничего не хранится.

function practiceEl(tag, attrs, children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "text") node.textContent = value;
    else if (key === "className") node.className = value;
    else node.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of [].concat(children || [])) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

// #/practice — список, каким его оставили; #/practice/week/3, #/practice/week/all — список за неделю и целиком;
// #/practice/<задача, справка или трек>[/<раздел>] — материал.
function practiceRouteFromHash() {
  const parts = (window.location.hash || "").replace(/^#\//, "").split("/");
  if (parts[0] !== "practice") return null;
  if (parts[1] === "week") return { taskId: null, week: parts[2] || null };
  return { taskId: parts[1] || null, section: parts[2] || null };
}

// Неделя из адреса: номер или "all"; не названа — та, что выбирали последней. note — если такой недели нет.
function practiceWeekTarget(value, weeks, last) {
  if (!value) return { week: last, note: "" };
  const week = Number(value);
  if (value === "all" || (Number.isInteger(week) && week >= 1 && week <= weeks)) return { week: week || "all", note: "" };
  return { week: "all", note: `Недели ${value.slice(0, 12)} в плане нет, всего их ${weeks}. Выбери нужную из списка.` };
}

// Ссылка на материал сайта: карточка, задача quiz, диаграмма, задача практикума или ката трека.
// Шаги треков: k — каналы, s — sync, d — данные, f — Docker.
function practiceSiteLink(id) {
  if (/^[ksdf]\d+$/.test(id)) {
    const found = trackFindBlock(id);
    return found ? { href: `#/practice/${found.trackId}/${id}`, label: `${found.track.title}: ${found.block.title}` } : null;
  }
  if (/^[ksdf]\d/.test(id)) {
    const found = trackFindStep(id);
    return found ? { href: `#/practice/${found.trackId}/${id}`, label: `${found.step.label} · ${found.step.title.replace(/`/g, "")}` } : null;
  }
  if (id.startsWith("p-") && typeof PRACTICE !== "undefined") {
    const task = PRACTICE.find(t => t.id === id);
    return task ? { href: `#/practice/${id}`, label: `${task.code} · ${task.title}` } : null;
  }
  if (id.startsWith("sim") && typeof SIMULATORS !== "undefined") {
    const sim = SIMULATORS.find(s => s.id === id);
    return sim ? { href: `#/simulators/${id}`, label: `${id.toUpperCase()} · ${sim.title}` } : null;
  }
  if (id.startsWith("g-") && typeof GUIDE_LINKS !== "undefined") {
    const link = GUIDE_LINKS[id];
    return link ? { href: `#/practice/${link.guide}${link.section ? `/${link.section}` : ""}`, label: link.label } : null;
  }
  if (id.startsWith("c") && typeof CARDS !== "undefined") {
    const card = CARDS.find(c => c.id === id);
    return card ? { href: `#/cards/${id}`, label: `${id.toUpperCase()} · ${card.qEN}` } : null;
  }
  if (id.startsWith("q") && typeof QUIZ_QUESTIONS !== "undefined") {
    const quiz = QUIZ_QUESTIONS.find(q => q.id === id);
    return quiz ? { href: `#/quiz/${id}`, label: `${id.toUpperCase()} · ${quiz.title.replace(/^Задача \d+:\s*/, "")}` } : null;
  }
  return null;
}

// Задача плана → ссылка на её день: #/plan/w3/tue.
function practicePlanLink(taskId) {
  if (typeof PLAN === "undefined") return null;
  for (const [index, week] of PLAN.weeks.entries()) {
    for (const day of week.days) {
      const task = day.tasks.find(t => t.id === taskId);
      if (task) {
        // The day comes from where the task sits now: a task moved to another day keeps its ID.
        const dayKey = (typeof PLAN_DAY_KEYS !== "undefined" && PLAN_DAY_KEYS[day.label]) || taskId.split("-")[1];
        return { href: `#/plan/${week.id}/${dayKey}`, label: `${week.id.toUpperCase()} · ${day.label} · ${taskId}`, text: task.text, where: `Неделя ${index + 1}, ${day.label}` };
      }
    }
  }
  return null;
}

// Имя файла браузер правит сам. К text/plain без расширения Chrome и Safari дописывают .txt, и вместо Dockerfile
// выходит Dockerfile.txt — поэтому тип нейтральный. Точку в начале имени убирают все: говорим, как её вернуть.
function practiceDownloadNote(name) {
  return name.startsWith(".") ? `Браузер сохранит файл без точки в начале. Верни её: mv ${name.slice(1)} ${name}` : "";
}

function practiceDownload(file, status) {
  const url = URL.createObjectURL(new Blob([file.code + "\n"], { type: "application/octet-stream" }));
  const link = practiceEl("a", { href: url, download: file.name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  status.textContent = practiceDownloadNote(file.name);
}

async function practiceCopy(file, status) {
  try {
    await navigator.clipboard.writeText(file.code + "\n");
    status.textContent = `${file.name}: скопировано`;
  } catch {
    status.textContent = "Не удалось скопировать: выдели код и скопируй вручную или скачай файл";
  }
}

function practiceFileActions(file, label) {
  const status = practiceEl("span", { className: "practice-copy-status", role: "status" });
  const copy = practiceEl("button", { type: "button", className: "btn btn-sm", text: `Скопировать ${label}` });
  copy.addEventListener("click", () => practiceCopy(file, status));
  const save = practiceEl("button", { type: "button", className: "btn btn-sm", text: `Скачать ${file.name}` });
  save.addEventListener("click", () => practiceDownload(file, status));
  return practiceEl("div", { className: "practice-file-actions" }, [copy, save, status]);
}

function practiceCode(code, label) {
  return practiceEl("pre", { className: "code-block practice-code", tabindex: "0", "aria-label": label }, [
    practiceEl("code", { text: code })
  ]);
}

function practiceList(items, attrs) {
  return practiceEl("ul", attrs, items.map(item => practiceEl("li", {}, practiceInlineCode(item))));
}

// Текст с `кодом` в обратных кавычках: нечётные куски — элементы <code>, всё через textContent.
function practiceInlineCode(text) {
  return text.split("`").map((part, i) => (i % 2 ? practiceEl("code", { text: part }) : part)).filter(part => part !== "");
}

// Решённые на сервере задачи: { "p-money": { passedAt } } в localStorage (уходит в синхронизацию). Не записалось —
// отметка держится в памяти поверх свежего снимка и записывается повтором (pending-store.js).
const PRACTICE_SOLVED_KEY = "go_prep_practice_v1";
const PRACTICE_DRAFT_PREFIX = "go_prep_practice_draft_"; // sessionStorage: переживает переход на вход
const PRACTICE_SOLVED = "Задача отмечена как решённая.";
const PRACTICE_UNSAVED = `Задача решена, но браузер не дал сохранить отметку: пока она есть только на этой странице. Сайт пробует записать её каждые ${PENDING_RETRY_MS / 1000} секунд — не закрывай и не перезагружай страницу, пока здесь не появится «${PRACTICE_SOLVED}».`;

function practiceReadSolved() {
  try {
    const v = JSON.parse(localStorage.getItem(PRACTICE_SOLVED_KEY) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

const practiceSolvedStore = pendingStore(PRACTICE_SOLVED_KEY, practiceReadSolved, practiceSolvedRetry);

function practiceSolved() {
  return practiceSolvedStore.read();
}

// true — записано; false — отметка ждёт в памяти, запись повторится сама.
function practiceMarkSolved(taskId) {
  practiceSolvedStore.change(all => {
    all[taskId] = { passedAt: new Date().toISOString() };
  });
  return !practiceSolvedStore.pending;
}

// Повтор записи по таймеру pending-store.js; удалось — сообщение на странице задачи меняется на обычное.
function practiceSolvedRetry() {
  if (practiceSolvedStore.write(practiceSolvedStore.read())) practiceSolvedNoteSaved();
}

function practiceSolvedNoteSaved() {
  if (practiceSolvedStore.pending) return;
  document.querySelectorAll("[data-solved-pending]").forEach(node => {
    delete node.dataset.solvedPending;
    node.textContent = PRACTICE_SOLVED;
  });
}

// Отметку записала синхронизация и сняла повтор: её событие storage обновляет сообщение.
window.addEventListener("storage", practiceSolvedNoteSaved);

function practiceDraft(taskId, value) {
  try {
    if (value === undefined) return sessionStorage.getItem(PRACTICE_DRAFT_PREFIX + taskId) || "";
    sessionStorage.setItem(PRACTICE_DRAFT_PREFIX + taskId, value);
  } catch {
    return "";
  }
  return "";
}

// Результат POST /runs: сводка, ошибки сборки, гонка, упавшие тесты с выводом.
function practiceRenderResult(box, res) {
  const tests = res.tests || [];
  const failed = tests.filter(t => !t.passed);
  const summary = res.passed
    ? `✅ Все тесты прошли (${tests.length}) за ${res.millis} мс.`
    : res.timedOut
      ? "⏱ Не уложилось в лимит времени: проверь, нет ли бесконечного цикла или горутины, которую никто не останавливает."
      : res.build
        ? "❌ Не собралось — ошибки компилятора ниже."
        : `❌ Не прошли ${failed.length} из ${tests.length}.`;
  const children = [practiceEl("p", { className: res.passed ? "practice-check-ok" : "practice-check-fail", text: summary })];
  if (res.race) children.push(practiceEl("p", { className: "practice-check-fail", text: "⚠️ Race detector нашёл гонку данных (WARNING: DATA RACE в выводе)." }));
  if (res.build) children.push(practiceCode(res.build, "Ошибки сборки"));
  if (tests.length) {
    children.push(practiceEl("ul", { className: "practice-check-tests" }, tests.map(t => practiceEl("li", {}, [
      `${t.passed ? "✅" : "❌"} ${t.name}`,
      !t.passed && t.output ? practiceEl("details", {}, [practiceEl("summary", { text: "вывод" }), practiceCode(t.output, `Вывод ${t.name}`)]) : null
    ]))));
  }
  if (!res.passed && !tests.length && !res.build && res.output) children.push(practiceCode(res.output.slice(-4000), "Вывод go test"));
  box.replaceChildren(...children);
}

// Обновляет подпись кнопки проверки на открытой странице задачи после входа или выхода.
let practiceCheckRefresh = null;
document.addEventListener("auth-changed", () => practiceCheckRefresh && practiceCheckRefresh());

// Раннер после простоя просыпается (холодный старт) и первый запрос получает 503: повтор через 20 секунд.
const PRACTICE_WAKE_RETRY_MS = 20000;
// 502 и 504 — ответ шлюза (v99). При 504 шлюз перестал ждать через 30 с, а проверка могла ещё идти: раннер
// работает до 29 с после холодного старта. Повтор — через 30 с, когда она точно закончилась, и при 504
// кнопка ждёт вместе с ним, чтобы не запустить вторую проверку поверх первой.
const PRACTICE_GATEWAY_RETRY_MS = 30000;
// Автоматический повтор — один на нажатие, что бы ни ответил сервер в первый раз.
const PRACTICE_RETRY = {
  503: { ms: PRACTICE_WAKE_RETRY_MS, lock: false, text: sec => `Сервер проверки просыпается, повторяю через ${sec} с.` },
  502: { ms: PRACTICE_GATEWAY_RETRY_MS, lock: false, text: sec => `Сервер проверки ответил 502 — сбой на его стороне. Код сохранён, повторю один раз через ${sec} с.` },
  504: { ms: PRACTICE_GATEWAY_RETRY_MS, lock: true, text: sec => `Сервер не дождался конца проверки (504), она может ещё идти. Чтобы не запускать вторую, повторю один раз через ${sec} с; код сохранён.` }
};
const PRACTICE_RETRY_FAILED = {
  503: "сервер проверки так и не проснулся; подожди минуту и нажми «Проверить на сервере» ещё раз",
  502: "сервер проверки ответил 502 и после повтора; подожди пару минут и нажми «Проверить на сервере» ещё раз — код сохранён",
  504: "сервер не дождался конца проверки (504) и после повтора; если решение может работать долго — бесконечный цикл, горутина без остановки, — исправь его, иначе подожди минуту и нажми «Проверить на сервере» ещё раз"
};

// «Проверить на сервере»: код уходит в раннер (go test -race в AWS), ответ — по тестам.
function practiceServerCheck(task) {
  const id = `practice-solution-${task.id}`;
  const area = practiceEl("textarea", { id, className: "practice-solution-input", rows: "12", spellcheck: "false" });
  area.value = practiceDraft(task.id);
  area.addEventListener("input", () => practiceDraft(task.id, area.value));
  const status = practiceEl("p", { className: "practice-copy-status", role: "status" });
  const result = practiceEl("div", { className: "practice-check-result", "aria-live": "polite" });
  const button = practiceEl("button", { type: "button", className: "btn" });
  const label = () => (typeof authIsSignedIn === "function" && authIsSignedIn() ? "Проверить на сервере" : "Войти и проверить");
  button.textContent = label();
  practiceCheckRefresh = () => (button.textContent = label());
  // Одна проверка; retried — уже автоматический повтор, второго не будет. Пока ждём повтора после 503 или 502,
  // кнопка доступна: нажатие проверяет сразу и отменяет отложенный повтор. После 504 кнопка ждёт вместе с повтором.
  let retryTimer = null;
  let retryLock = false;
  const check = async retried => {
    clearTimeout(retryTimer);
    retryTimer = null;
    retryLock = false;
    if (!button.isConnected) return; // страницу задачи уже закрыли
    button.disabled = true;
    delete status.dataset.solvedPending;
    status.textContent = "Проверяю: go test -race на сервере, обычно 3–10 секунд…";
    try {
      const resp = await apiFetch("/runs", { method: "POST", body: JSON.stringify({ taskId: task.id, code: area.value }) });
      const retry = PRACTICE_RETRY[resp.status];
      if (retry && !retried) {
        status.textContent = retry.text(retry.ms / 1000);
        retryLock = retry.lock;
        retryTimer = setTimeout(() => check(true), retry.ms);
        return;
      }
      if (resp.status === 429) throw new Error("слишком часто, подожди несколько секунд");
      if (PRACTICE_RETRY_FAILED[resp.status]) throw new Error(PRACTICE_RETRY_FAILED[resp.status]);
      if (resp.status >= 500) throw new Error(`сервер ответил ${resp.status}; если это первая проверка за долгое время, повтори — раннер просыпается`);
      const body = await resp.json();
      if (!resp.ok) throw new Error(body.error || `ошибка ${resp.status}`);
      practiceRenderResult(result, body);
      status.textContent = "";
      if (body.passed) {
        const saved = practiceMarkSolved(task.id);
        status.textContent = saved ? PRACTICE_SOLVED : PRACTICE_UNSAVED;
        if (saved) delete status.dataset.solvedPending;
        else status.dataset.solvedPending = "1";
      }
    } catch (e) {
      status.textContent = e instanceof AuthRequiredError ? "Сессия истекла — нажми «Войти и проверить»." : `Не получилось проверить: ${e.message}.`;
      button.textContent = label();
    } finally {
      button.disabled = retryLock;
    }
  };
  button.addEventListener("click", () => {
    if (typeof apiFetch !== "function") return;
    practiceDraft(task.id, area.value);
    if (!authIsSignedIn()) {
      authSignIn(`#/practice/${task.id}`);
      return;
    }
    if (!area.value.trim()) {
      status.textContent = `Вставь сюда весь файл ${task.files.solution.name}.`;
      area.focus();
      return;
    }
    check(false);
  });
  return practiceSection("Проверить на сервере", [
    practiceEl("label", { for: id, text: `Твоё решение — весь файл ${task.files.solution.name}` }),
    area,
    practiceEl("p", { className: "practice-file-actions" }, [button]),
    status,
    result,
    practiceEl("p", { className: "muted-text", text: "Код проверяют те же тесты, что выше, с -race, на Go 1.27.3, без доступа в сеть. Нужен вход через Google: проверка привязана к твоему аккаунту." })
  ]);
}

function practiceSection(title, children) {
  return practiceEl("section", { className: "practice-section" }, [practiceEl("h3", { text: title }), ...children]);
}

/* --- ОГЛАВЛЕНИЕ: строится один раз, неделя только прячет лишнее — раскрытое и место в списке не теряются --- */
const PRACTICE_VIEW_KEY = "go_ui_practice_v1"; // sessionStorage: выбранная неделя
const practiceIndex = {
  node: null,
  titles: [], // { task, node } — к названию добавляется ✅
  week: "all",
  entry: null // запись истории, где список видели последний раз: в ней место и ссылка, по которой ушли (app.js)
};

function practicePlanWeeks() {
  return typeof PLAN === "undefined" ? [] : PLAN.weeks;
}

function restorePracticeWeek() {
  try {
    const { week } = JSON.parse(sessionStorage.getItem(PRACTICE_VIEW_KEY));
    if (week === "all" || (Number.isInteger(week) && practicePlanWeeks()[week - 1])) practiceIndex.week = week;
  } catch { /* записи нет, она испорчена или хранилище закрыто — все недели */ }
}

function savePracticeWeek(week) {
  practiceIndex.week = week;
  try {
    sessionStorage.setItem(PRACTICE_VIEW_KEY, JSON.stringify({ week }));
  } catch { /* без хранилища выбор просто не переживёт перезагрузку */ }
}

function practiceFold(id, title, children) {
  return practiceEl("details", { id, className: "picker" }, [practiceEl("summary", { id: `${id}-name`, text: title }), ...children]);
}

// Строка списка: ссылка на материал и спокойная подпись справа.
function practicePick(href, name, note) {
  return practiceEl("li", {}, [practiceEl("a", { href }, [
    practiceEl("span", { text: name }),
    note ? practiceEl("span", { className: "picker-note", text: note }) : null
  ])]);
}

function practiceIndexNode() {
  const guides = typeof GUIDES !== "undefined" ? Object.entries(GUIDES) : [];
  const tracks = typeof TRACKS !== "undefined" ? Object.entries(TRACKS) : [];
  const inWeek = number => PRACTICE.filter(task => task.week === number);
  const weeks = [...new Set(PRACTICE.map(task => task.week))].sort((a, b) => a - b);
  practiceIndex.titles = [];
  const picker = practiceFold("practice-weeks", "Все недели", [practiceEl("ul", { className: "picker-list" }, [
    practicePick("#/practice/week/all", "Все недели", `задач: ${PRACTICE.length}`),
    ...practicePlanWeeks().map((week, i) => practicePick(`#/practice/week/${i + 1}`, `${i + 1}. ${week.title}`, `задач: ${inWeek(i + 1).length}`))
  ])]);
  picker.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !picker.open) return;
    picker.open = false;
    picker.firstElementChild.focus();
  });
  return practiceEl("div", { className: "practice-list" }, [
    practiceEl("h2", { id: "practice-title", tabindex: "-1", text: "Практикум" }),
    practiceEl("p", { className: "muted-text practice-lead", text: "Решай у себя в go-prep или проверяй решение на странице задачи. Сначала своя попытка, затем подсказки и эталон." }),
    practiceEl("p", { id: "practice-note", className: "sim-note", role: "status" }),
    picker,
    practiceEl("div", { className: "practice-folds" }, [
      practiceFold("practice-how", "Как заниматься", [practiceEl("ul", { className: "practice-how-list" }, [
        practiceEl("li", {}, ["Код пиши у себя в редакторе, в своём модуле go-prep: каждая задача — пакет ", practiceEl("code", { text: "weekN/<задача>" }), ". Скачай заготовку и тесты, запусти ", practiceEl("code", { text: "go test -race" }), "."]),
        practiceEl("li", { text: "Или вставь решение на странице задачи и нажми «Проверить на сервере»: для этого нужно войти." }),
        practiceEl("li", { text: "Порядок: своя попытка → подсказки по одной → эталон и ответ на английском." }),
        practiceEl("li", { text: "✅ — задача прошла проверку на сервере. Отметку «сделано» ставь в плане, у задачи дня." })
      ])]),
      guides.length ? practiceFold("practice-guides", `Справки · ${guides.length}`, [
        practiceEl("ul", { className: "picker-list" }, guides.map(([id, guide]) => practicePick(`#/practice/${id}`, guide.title)))
      ]) : null,
      tracks.length ? practiceFold("practice-tracks", `Треки · ${tracks.length}`, [
        practiceEl("ul", { className: "picker-list" }, tracks.map(([id, track]) => practicePick(`#/practice/${id}`, practiceTrackName(track), `шагов: ${track.blocks.reduce((sum, block) => sum + block.steps.length, 0)}`)))
      ]) : null
    ]),
    practiceEl("div", { className: "practice-bar" }, [
      practiceEl("p", { id: "practice-count", className: "muted-text", role: "status" }),
      practiceEl("a", { id: "practice-all", href: "#/practice/week/all", text: "Все недели" })
    ]),
    ...weeks.map(number => practiceEl("section", { className: "practice-week", "data-week": number }, [
      practiceEl("h3", { text: `Неделя ${number}` }),
      practiceEl("ul", { className: "practice-index" }, inWeek(number).map(task => {
        const title = practiceEl("strong");
        practiceIndex.titles.push({ task, node: title });
        return practiceEl("li", { className: "practice-index-item" }, [
          practiceEl("a", { href: `#/practice/${task.id}`, className: "practice-index-link" }, [
            title,
            practiceEl("span", { lang: "en", className: "muted-text", text: task.titleEN })
          ]),
          practiceEl("p", { text: task.goalRU }),
          practiceIndexTrack(task)
        ]);
      }))
    ])),
    practiceEl("div", { id: "practice-empty", className: "practice-empty" }, [
      practiceEl("p", { id: "practice-empty-text" }),
      practiceEl("a", { id: "practice-empty-guide", className: "btn" }),
      practiceEl("a", { id: "practice-empty-plan", className: "btn", text: "Открыть план недели" }),
      practiceEl("a", { className: "btn", href: "#/practice/week/all", text: "Все недели" })
    ])
  ]);
}

// «Трек: каналы и context» → «Каналы и context»: слово «Трек» уже в заголовке списка, имена пакетов не трогаем.
function practiceTrackName(track) {
  return track.title.replace(/^Трек:\s*/, "").replace(/^[а-яё]/, letter => letter.toUpperCase());
}

function renderPracticeIndex(view, week, note) {
  practiceIndex.node = practiceIndex.node || practiceIndexNode();
  if (view.firstElementChild !== practiceIndex.node) view.replaceChildren(practiceIndex.node);
  const solved = practiceSolved();
  practiceIndex.titles.forEach(({ task, node }) => { node.textContent = `${solved[task.id] ? "✅ " : ""}${task.code}. ${task.title}`; });

  const shown = PRACTICE.filter(task => week === "all" || task.week === week).length;
  const find = id => practiceIndex.node.querySelector(`#practice-${id}`);
  practiceIndex.node.querySelectorAll(".practice-week").forEach(section => section.classList.toggle("hidden", week !== "all" && Number(section.dataset.week) !== week));
  find("note").textContent = note;
  find("weeks").open = Boolean(note);
  find("weeks-name").textContent = week === "all" ? "Все недели" : `Неделя ${week}. ${practicePlanWeeks()[week - 1].title}`;
  find("weeks").querySelectorAll("a").forEach(link => {
    if (link.getAttribute("href") === `#/practice/week/${week}`) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
  find("count").textContent = week === "all" ? `Задач: ${shown}` : `Задач: ${shown} из ${PRACTICE.length}`;
  find("all").classList.toggle("hidden", week === "all" || !shown);
  find("empty").classList.toggle("hidden", shown > 0);
  if (week === "all") return;
  // Пилот в банке (неделя 11): задач практикума нет, вся практика недели — в справке.
  const own = Object.entries(typeof GUIDES !== "undefined" ? GUIDES : {}).find(([, guide]) => guide.week === week);
  find("empty-text").textContent = own ? "Практика этой недели — в справке." : "На этой неделе нет задач практикума.";
  find("empty-guide").classList.toggle("hidden", !own);
  find("empty-guide").textContent = own ? own[1].title : "";
  find("empty-guide").setAttribute("href", own ? `#/practice/${own[0]}` : "#/practice");
  find("empty-plan").setAttribute("href", `#/plan/w${week}`);
}

// Метка трека у задачи в оглавлении: та же задача — ката трека, ссылка на её шаг.
function practiceIndexTrack(task) {
  const katas = (task.katas || []).map(trackFindStep).filter(Boolean);
  if (!katas.length) return null;
  return practiceEl("p", { className: "practice-index-track muted-text" }, katas.flatMap(({ trackId, track, step }, i) => [
    i ? " · " : "",
    practiceEl("a", { href: `#/practice/${trackId}/${step.id}`, text: `${track.title} · ${step.label}` })
  ]));
}

function renderPracticeTask(view, task) {
  const index = PRACTICE.indexOf(task);
  // A practice task can serve several plan tasks: each criterion is labelled with its week and day.
  const accept = typeof PLAN !== "undefined" && PLAN.acceptance ? task.planTasks.map(id => ({ id, text: PLAN.acceptance[id] && PLAN.acceptance[id].accept })).filter(entry => entry.text) : [];
  const planLinks = task.planTasks.map(practicePlanLink).filter(Boolean);
  const siteLinks = (task.links || []).map(practiceSiteLink).filter(Boolean);
  const pkg = task.files.solution.name.replace(/\.go$/, "");
  // Основной вариант — пакет week<N>/<пакет> в своём модуле go-prep (data/guides.js); запасной — отдельный модуль.
  // setup — команды до тестов (go get зависимостей), extraRun — после (профили, -gcflags=-m).
  const files = `# положи сюда ${task.files.starter.name} (заготовка) и ${task.files.tests.name} (тесты)`;
  const run = [
    "cd go-prep",
    `mkdir -p week${task.week}/${pkg} && cd week${task.week}/${pkg}`,
    files,
    ...(task.setup || []),
    "go test -race -count=1 ./...",
    ...(task.extraRun || [])
  ].join("\n");
  const runAlone = [
    `mkdir ${pkg} && cd ${pkg}`,
    `go mod init example.com/${pkg}`,
    ...(task.setup || []),
    files,
    "go test -race -count=1 ./...",
    ...(task.extraRun || [])
  ].join("\n");
  const prev = PRACTICE[index - 1];
  const next = PRACTICE[index + 1];

  view.replaceChildren(practiceEl("article", { className: "practice-task" }, [
    practiceEl("p", { className: "practice-meta" }, [
      practiceEl("a", { href: "#/practice", text: "← К списку задач" }),
      ` · Неделя ${task.week} · ${task.code}`,
      practiceSolved()[task.id] ? " · ✅ решено на сервере" : ""
    ]),
    practiceEl("h2", { id: "practice-title", tabindex: "-1", text: `${task.code}. ${task.title}` }),
    practiceEl("p", { lang: "en", className: "practice-title-en", text: task.titleEN }),
    practiceEl("p", { className: "practice-goal", text: task.goalRU }),
    practiceSection("Контракт", [
      practiceList(task.contractRU, { className: "practice-contract" }),
      practiceEl("details", { className: "translated-answer" }, [
        practiceEl("summary", { text: "Contract in English" }),
        practiceList(task.contractEN, { lang: "en", className: "practice-contract" })
      ])
    ]),
    accept.length ? practiceSection("Готово, когда", accept.map(entry => {
      const link = practicePlanLink(entry.id);
      return practiceEl("p", {}, [link ? practiceEl("strong", { text: `${link.where}: ` }) : null, ...practiceInlineCode(entry.text)]);
    })) : null,
    practiceSection("Как запустить", [
      practiceEl("p", {}, ["В своём модуле go-prep — по пакету на задачу. Как его завести и проверить CI — ", practiceEl("a", { href: "#/practice/go-prep", text: "справка «Свой репозиторий go-prep»" }), "."]),
      practiceCode(run, "Команды для запуска"),
      practiceEl("details", { className: "translated-answer" }, [
        practiceEl("summary", { text: "Без go-prep: отдельный модуль на задачу" }),
        practiceCode(runAlone, "Команды для отдельного модуля")
      ]),
      practiceEl("p", { className: "muted-text", text: task.goMin
        ? `Нужен Go ${task.goMin} или новее; -race работает там, где включён cgo (обычно так и есть). Код и тесты проверены с -race на Go 1.27.3.`
        : "Нужен Go 1.22 или новее; -race работает там, где включён cgo (обычно так и есть). Код и тесты проверены с -race на Go 1.24.7 и 1.27.3." })
    ]),
    practiceSection(`Заготовка: ${task.files.starter.name}`, [
      practiceFileActions(task.files.starter, "заготовку"),
      practiceCode(task.files.starter.code, `Заготовка ${task.files.starter.name}`)
    ]),
    practiceSection(`Тесты: ${task.files.tests.name}`, [
      practiceFileActions(task.files.tests, "тесты"),
      practiceEl("details", { className: "practice-tests" }, [
        practiceEl("summary", { text: "Показать тесты (лучше сначала прочитать контракт)" }),
        practiceCode(task.files.tests.code, `Тесты ${task.files.tests.name}`)
      ])
    ]),
    Array.isArray(task.invariantsRU) && task.invariantsRU.length ? practiceEl("details", { className: "practice-invariants" }, [
      practiceEl("summary", { text: "3 проверки перед отправкой — открыть, когда решение готово" }),
      practiceEl("ul", { className: "practice-invariants-list" }, task.invariantsRU.map(line => practiceEl("li", {}, practiceInlineCode(line))))
    ]) : null,
    practiceServerCheck(task),
    practiceSection("Подсказки — по одной", task.hints.map((hint, i) => practiceEl("details", { className: "practice-hint" }, [
      practiceEl("summary", { text: `Подсказка ${i + 1}` }),
      practiceEl("p", { text: hint })
    ]))),
    practiceSection("После своей попытки", [
      practiceEl("details", { className: "practice-talk" }, [
        practiceEl("summary", { text: "Объяснение на английском за минуту" }),
        practiceEl("p", { lang: "en", text: task.talkEN }),
        typeof ttsControlsNode === "function" ? ttsControlsNode(`practice:${task.id}:talk`, task.talkEN) : null
      ]),
      practiceEl("details", { className: "practice-reference" }, [
        practiceEl("summary", { text: "Эталонное решение" }),
        practiceFileActions(task.files.solution, "эталон"),
        practiceCode(task.files.solution.code, `Эталон ${task.files.solution.name}`)
      ]),
      practiceEl("h4", { text: "Частые ошибки" }),
      practiceList(task.pitfalls),
      practiceEl("h4", { text: "Измени условие и реши снова" }),
      practiceList(task.followUps),
      task.note ? practiceEl("p", { className: "muted-text", text: task.note }) : null
    ]),
    practiceKataVariation(task),
    planLinks.length ? practiceSection("В плане", [practiceEl("ul", {}, planLinks.map(link => practiceEl("li", {}, [
      practiceEl("a", { href: link.href, text: link.label }), ` — ${link.text}`
    ])))]) : null,
    siteLinks.length || (task.refs || []).length ? practiceEl("nav", { className: "related-links", "aria-label": "Материалы к задаче" }, [
      ...siteLinks.map(link => practiceEl("a", { href: link.href, text: link.label })),
      ...(task.refs || []).map(ref => practiceEl("a", { href: ref.u, target: "_blank", rel: "noopener", text: `${ref.t} ↗` }))
    ]) : null,
    practiceEl("nav", { className: "practice-pager", "aria-label": "Соседние задачи" }, [
      prev ? practiceEl("a", { className: "btn", href: `#/practice/${prev.id}`, text: `← ${prev.code}. ${prev.title}` }) : practiceEl("span"),
      next ? practiceEl("a", { className: "btn", href: `#/practice/${next.id}`, text: `${next.code}. ${next.title} →` }) : practiceEl("span")
    ])
  ]));
}

// «Вариация»: ката трека к этой задаче. Описание — только в data/tracks.js.
function practiceKataVariation(task) {
  const katas = (task.katas || []).map(trackFindStep).filter(Boolean);
  if (!katas.length) return null;
  return practiceSection("Вариация: ката из трека", katas.map(({ trackId, step }) => practiceEl("div", { className: "track-variation" }, [
    practiceEl("p", {}, [practiceEl("a", { href: `#/practice/${trackId}/${step.id}`, text: `${step.label}. ${step.title.replace(/`/g, "")}` }), step.minutes ? ` · ${step.minutes} мин` : ""]),
    practiceEl("p", {}, [practiceEl("strong", { text: "Готово, когда: " }), ...practiceInlineCode(step.doneWhen)]),
    step.variation ? practiceEl("p", {}, [practiceEl("strong", { text: "Вариация: " }), ...practiceInlineCode(step.variation)]) : null
  ])));
}

/* --- Трек (data/tracks.js): тема целиком по шагам --- */
// Блок трека по ID ("k2"): { trackId, track, block } или null.
function trackFindBlock(id) {
  if (typeof TRACKS === "undefined") return null;
  for (const [trackId, track] of Object.entries(TRACKS)) {
    const block = track.blocks.find(b => b.id === id);
    if (block) return { trackId, track, block };
  }
  return null;
}

// Ката по ID: { trackId, track, block, step } или null.
function trackFindStep(id) {
  if (typeof TRACKS === "undefined") return null;
  for (const [trackId, track] of Object.entries(TRACKS)) {
    for (const block of track.blocks) {
      const step = block.steps.find(s => s.id === id);
      if (step) return { trackId, track, block, step };
    }
  }
  return null;
}

// Задачи практикума, для которых ката — своя (task.katas): «решено» у шага трека — по ним, не по любой ссылке.
function trackStepTasks(stepId) {
  return typeof PRACTICE === "undefined" ? [] : PRACTICE.filter(task => (task.katas || []).includes(stepId)).map(task => task.id);
}

// Задачи плана, которые ссылаются на кату, и отмечены ли они. Отметки хранит только план.
function trackPlanTasks(stepId, done) {
  if (typeof PLAN === "undefined") return [];
  const found = [];
  PLAN.weeks.forEach(week => week.days.forEach(day => day.tasks.forEach(task => {
    if ((task.links || []).includes(stepId)) {
      found.push({ href: `#/plan/${week.id}/${PLAN_DAY_KEYS[day.label]}`, label: `${week.id.toUpperCase()} · ${day.label}`, done: Boolean(done[task.id]) });
    }
  })));
  return found;
}

// solved — решённые задачи практикума, только у трека, где каждая ката — своя задача (katasAreTasks): у каналов
// ката — вариация к задаче, и решённая задача кату не закрывает.
function trackStepNode(trackId, step, done, solved) {
  const inPlan = trackPlanTasks(step.id, done);
  const isDone = inPlan.some(item => item.done);
  const isSolved = solved !== null && trackStepTasks(step.id).some(id => solved[id]);
  const siteLinks = (step.links || []).map(practiceSiteLink).filter(Boolean);
  const meta = [
    step.oral ? "устно" : step.minutes ? `${step.minutes} мин` : null,
    step.optional ? "по желанию" : null
  ].filter(Boolean).join(" · ");
  return practiceEl("li", { className: `track-step${isDone ? " is-done" : ""}`, id: `track-${step.id}` }, [
    practiceEl("h4", { id: `track-${step.id}-title`, tabindex: "-1" }, [
      practiceEl("span", { className: "track-label", text: step.label }),
      " ",
      ...practiceInlineCode(step.title),
      isDone ? practiceEl("span", { className: "track-done", text: "✓ отмечено в плане" }) : null,
      isSolved ? practiceEl("span", { className: "track-done", text: "✅ задача решена" }) : null
    ]),
    practiceEl("p", { className: "track-when muted-text" }, [
      meta ? `${meta} · ` : "",
      inPlan.length
        ? ["в плане: ", ...inPlan.flatMap((item, i) => [i ? ", " : "", practiceEl("a", { href: item.href, text: `${item.label}${item.done ? " ✓" : ""}` })])]
        : step.whenRU || ""
    ].flat()),
    practiceEl("p", {}, [practiceEl("strong", { text: "Готово, когда: " }), ...practiceInlineCode(step.doneWhen)]),
    step.variation ? practiceEl("p", {}, [practiceEl("strong", { text: "Вариация: " }), ...practiceInlineCode(step.variation)]) : null,
    step.sayEN ? practiceEl("details", { className: "practice-talk" }, [
      practiceEl("summary", { text: "Что сказать на собеседовании (EN)" }),
      practiceEl("p", { lang: "en" }, practiceInlineCode(step.sayEN))
    ]) : null,
    ...(step.review || []).map(item => practiceEl("details", { className: "practice-hint track-review" }, [
      practiceEl("summary", {}, ["Чужой код: ", ...practiceInlineCode(item.title)]),
      practiceEl("p", {}, practiceInlineCode(item.question)),
      practiceCode(item.code, `Код для разбора: ${item.title.replace(/`/g, "")}`),
      practiceEl("details", { className: "practice-reference" }, [
        practiceEl("summary", { text: "Ответ — после своего разбора" }),
        practiceEl("p", {}, practiceInlineCode(item.answer))
      ])
    ])),
    step.dockerfile ? dockerfileCheckNode(step.id, step.dockerfile) : null,
    siteLinks.length || (step.refs || []).length ? practiceEl("nav", { className: "related-links", "aria-label": `Материалы к ${step.label}` }, [
      ...siteLinks.map(link => practiceEl("a", { href: link.href, text: link.label })),
      ...(step.refs || []).map(ref => practiceEl("a", { href: ref.u, target: "_blank", rel: "noopener noreferrer", text: `${ref.t} ↗` }))
    ]) : null
  ]);
}

function trackPairs(title, rows, className) {
  return practiceEl("details", { className: `practice-box ${className}` }, [
    practiceEl("summary", { text: title }),
    practiceEl("dl", { className: "practice-guide-commands" }, rows.flatMap(([term, text]) => [
      practiceEl("dt", {}, practiceInlineCode(term)),
      practiceEl("dd", {}, practiceInlineCode(text))
    ]))
  ]);
}

function renderPracticeTrack(view, id, track) {
  const done = typeof planStore !== "undefined" ? planStore.read().done : {}; // с несохранёнными отметками этой страницы
  const steps = track.blocks.flatMap(block => block.steps);
  const inPlan = steps.filter(step => trackPlanTasks(step.id, done).length);
  const marked = inPlan.filter(step => trackPlanTasks(step.id, done).some(item => item.done));
  const solved = track.katasAreTasks ? practiceSolved() : null;
  const withTask = solved ? steps.filter(step => trackStepTasks(step.id).length) : [];
  const solvedSteps = withTask.filter(step => trackStepTasks(step.id).some(task => solved[task]));
  view.replaceChildren(practiceEl("article", { className: "practice-task practice-guide practice-track" }, [
    practiceEl("p", { className: "practice-meta" }, [practiceEl("a", { href: "#/practice", text: "← К списку задач" }), " · Трек"]),
    practiceEl("h2", { id: "practice-title", tabindex: "-1", text: track.title }),
    ...track.intro.map(text => practiceEl("p", {}, practiceInlineCode(text))),
    practiceEl("p", { className: "accent-text", text: !inPlan.length ? `Шагов: ${steps.length}. В дни плана они не входят: проходи, когда удобно.` : `Шагов: ${steps.length}; в днях плана — ${inPlan.length}, из них отмечено ${marked.length}.${withTask.length ? ` С задачей практикума — ${withTask.length}, решено ${solvedSteps.length}.` : ""} Отметки ставятся в плане, у задачи дня; шаг без дня плана называет свой резерв.` }),
    trackPairs("Правила каты", track.rules, "track-rules"),
    trackPairs(track.versionsTitle || "Версии Go: что проговорить", track.versions, "track-versions"),
    practiceEl("nav", { className: "practice-guide-toc", "aria-label": "Блоки трека" }, [
      practiceEl("ul", {}, track.blocks.map(block => practiceEl("li", {}, [practiceEl("a", { href: `#/practice/${id}/${block.id}`, text: block.title })])))
    ]),
    ...track.blocks.map(block => practiceEl("section", { className: "practice-section practice-guide-section", id: `guide-${block.id}`, "aria-labelledby": `guide-${block.id}-title` }, [
      practiceEl("h3", { id: `guide-${block.id}-title`, tabindex: "-1", text: block.title }),
      (block.refs || []).length ? practiceEl("p", { className: "muted-text track-sources" }, [
        "Первоисточники: ",
        ...block.refs.flatMap((ref, i) => [i ? " · " : "", practiceEl("a", { href: ref.u, target: "_blank", rel: "noopener noreferrer", text: `${ref.t} ↗` })])
      ]) : null,
      practiceEl("ol", { className: "track-steps" }, block.steps.map(step => trackStepNode(id, step, done, solved)))
    ]))
  ]));
}

/* --- Справочная страница практикума (data/guides.js) --- */
// Дерево раскладки go-prep: учебные пакеты недель 1, 3 и 4 и задачи практикума по неделям.
function practiceGuideTree() {
  const byWeek = {};
  const add = (week, line) => (byWeek[week] = byWeek[week] || []).push(line);
  add(1, "hello/         ← go run");
  add(1, "calc/          ← первый тест");
  add(3, "bitops/        ← справка «Биты в Go»");
  add(4, "asm/           ← ассемблер");
  add(4, "cmd/sumdemo/   ← objdump");
  PRACTICE.forEach(task => add(task.week, `${task.files.solution.name.replace(/\.go$/, "")}/`.padEnd(15) + `← ${task.code}`));
  const lines = ["go-prep/", "├── go.mod", "├── .gitignore   ← bin/", "├── .github/", "│   └── workflows/ci.yml"];
  const weeks = Object.keys(byWeek).map(Number).sort((a, b) => a - b);
  weeks.forEach((week, wi) => {
    const lastWeek = wi === weeks.length - 1;
    lines.push(`${lastWeek ? "└──" : "├──"} week${week}/`);
    byWeek[week].forEach((item, i) => lines.push(`${lastWeek ? "    " : "│   "}${i === byWeek[week].length - 1 ? "└──" : "├──"} ${item}`));
  });
  return lines.join("\n");
}

function practiceGuideSection(section) {
  const children = [];
  (section.paragraphs || []).forEach(text => children.push(practiceEl("p", {}, practiceInlineCode(text))));
  // Наглядные схемы (js/flows.js): первая в разделе раскрыта.
  (section.flows || []).forEach((id, i) => children.push(flowBlock(id, i === 0)));
  if (section.tree) children.push(practiceCode(practiceGuideTree(), "Раскладка go-prep"));
  if (section.list) {
    if (section.listTitle) children.push(practiceEl("h4", { text: section.listTitle }));
    children.push(practiceList(section.list, { className: "practice-guide-list" }));
  }
  if (section.code) children.push(practiceCode(section.code.text, section.code.label));
  const fileNode = file => practiceEl("div", { className: "practice-guide-file" }, [
    practiceEl("h4", { text: file.name }),
    practiceFileActions(file, "файл"),
    practiceCode(file.code, `Файл ${file.name}`)
  ]);
  (section.files || []).forEach(file => children.push(fileNode(file)));
  if (section.solution) {
    children.push(practiceEl("details", { className: "practice-reference" }, [
      practiceEl("summary", { text: "Эталон — после своей попытки" }),
      ...section.solution.map(fileNode)
    ]));
  }
  // Ката в чужом репозитории (пилот в банке): критерий и подсказки по уровням, каждая открывается отдельно.
  if (section.doneWhen) children.push(practiceEl("p", {}, [practiceEl("strong", { text: "Готово, когда: " }), ...practiceInlineCode(section.doneWhen)]));
  (section.hints || []).forEach(hint => children.push(practiceEl("details", { className: "practice-hint" }, [
    practiceEl("summary", { text: hint.title }),
    practiceEl("p", {}, practiceInlineCode(hint.text))
  ])));
  if (section.steps) {
    children.push(practiceEl("ol", { className: "practice-guide-steps" }, section.steps.map(step => practiceEl("li", {}, [
      practiceCode(step.cmd, "Команда"),
      practiceEl("p", { className: "muted-text" }, [practiceEl("strong", { text: "Увидишь: " }), step.expect]),
      practiceEl("details", { className: "practice-hint" }, [
        practiceEl("summary", { text: `Вопрос: ${step.q}` }),
        practiceEl("p", { text: step.a })
      ])
    ]))));
  }
  // Вопрос собеседования: ответ скрыт до своей попытки — суть по-русски и формулировка вслух по-английски.
  if (section.qa) {
    if (section.qaTitle) children.push(practiceEl("h4", { text: section.qaTitle }));
    children.push(practiceEl("div", { className: "practice-guide-qa" }, section.qa.map(item => practiceEl("details", { className: "practice-hint" }, [
      practiceEl("summary", { lang: "en", text: item.q }),
      practiceEl("p", {}, practiceInlineCode(item.ru)),
      practiceEl("p", { lang: "en" }, [practiceEl("strong", { text: "Answer: " }), item.en])
    ]))));
  }
  // Команды — списком «команда, под ней что делает»: на телефоне таблица ломает команды посреди слова.
  if (section.rows) {
    if (section.rowsTitle) children.push(practiceEl("h4", { text: section.rowsTitle }));
    children.push(practiceEl("dl", { className: "practice-guide-commands" }, section.rows.flatMap(row => [
      practiceEl("dt", {}, [practiceEl("code", { text: row.cmd })]),
      practiceEl("dd", {}, practiceInlineCode(row.what))
    ])));
  }
  if (section.kotlin) children.push(practiceEl("p", { className: "practice-guide-kotlin" }, [practiceEl("strong", { text: "☕️ После Kotlin и Java. " }), ...practiceInlineCode(section.kotlin)]));
  // «Проверь себя»: карточки, quiz и задачи по теме раздела.
  const related = (section.related || []).map(practiceSiteLink).filter(Boolean);
  if (related.length) {
    children.push(practiceEl("p", { className: "practice-guide-related-title" }, [practiceEl("strong", { text: "Проверь себя" })]));
    children.push(practiceEl("ul", { className: "practice-guide-links" }, related.map(link => practiceEl("li", {}, [practiceEl("a", { href: link.href, text: link.label })]))));
  }
  if (section.links) {
    children.push(practiceEl("ul", { className: "practice-guide-links" }, section.links.map(link => practiceEl("li", {}, [
      practiceEl("a", { href: link.u, target: "_blank", rel: "noopener noreferrer", text: `${link.t} ↗` })
    ]))));
  }
  if (section.check) children.push(practiceEl("p", { className: "practice-guide-check" }, [practiceEl("strong", { text: "Самопроверка. " }), section.check]));
  return practiceEl("section", { className: "practice-section practice-guide-section", id: `guide-${section.id}`, "aria-labelledby": `guide-${section.id}-title` }, [
    practiceEl("h3", { id: `guide-${section.id}-title`, tabindex: "-1", text: section.title }),
    ...children
  ]);
}

function renderPracticeGuide(view, id, guide) {
  view.replaceChildren(practiceEl("article", { className: "practice-task practice-guide" }, [
    practiceEl("p", { className: "practice-meta" }, [practiceEl("a", { href: "#/practice", text: "← К списку задач" }), " · Справка"]),
    practiceEl("h2", { id: "practice-title", tabindex: "-1", text: guide.title }),
    ...guide.intro.map(text => practiceEl("p", {}, practiceInlineCode(text))),
    practiceEl("nav", { className: "practice-guide-toc", "aria-label": "Разделы справки" }, [
      practiceEl("ul", {}, guide.sections.map(section => practiceEl("li", {}, [practiceEl("a", { href: `#/practice/${id}/${section.id}`, text: section.title })])))
    ]),
    ...guide.sections.map(practiceGuideSection)
  ]));
}

/* --- МАРШРУТ: содержимое, фокус и прокрутка практикума --- */
let practiceFrom = null; // что раздел показывал до перехода: "list" или ID страницы; null — пришли из другого раздела

function handlePracticeRoute() {
  const route = practiceRouteFromHash();
  const view = document.getElementById("view-practice");
  if (!route || !view || typeof PRACTICE === "undefined") {
    practiceFrom = null;
    return;
  }
  const { taskId: id, section } = route;
  const task = PRACTICE.find(t => t.id === id);
  const guide = !task && typeof GUIDES !== "undefined" ? GUIDES[id] : null;
  const track = !task && !guide && typeof TRACKS !== "undefined" ? TRACKS[id] : null;
  if (task || guide || track) {
    showPracticePage(view, id, section, { task, guide, track });
    practiceFrom = id;
  } else {
    showPracticeList(view, route);
    practiceFrom = "list";
  }
}

function showPracticePage(view, id, section, { task, guide, track }) {
  const { seen } = shownEntry;
  // «Назад» из другого раздела: задача и справка ещё на месте — раскрытое и вывод проверки не теряем. Трек строим
  // заново: пока его не видели, в плане могли появиться отметки.
  const kept = seen && !track && view.firstElementChild && view.firstElementChild.dataset.page === id;
  if (!kept) {
    if (task) renderPracticeTask(view, task);
    else if (guide) renderPracticeGuide(view, id, guide);
    else renderPracticeTrack(view, id, track);
    view.firstElementChild.dataset.page = id;
  }
  document.title = `${task ? `${task.code}. ${task.title}` : (guide || track).title} — Практикум`;
  // Ссылка на раздел: #/practice/go-prep/asm — к разделу справки, #/practice/track-channels/k2-5 — к кате, …/k2 — к блоку.
  const target = !task && section && (document.getElementById(`track-${section}-title`) || document.getElementById(`guide-${section}-title`));
  const heading = target || document.getElementById("practice-title");
  focusEntry(shownEntry, heading);
  if (target && !seen) target.scrollIntoView({ block: "start" });
  else scrollToEntry(shownEntry);
}

function showPracticeList(view, route) {
  const unknown = route.taskId ? `Страницы ${route.taskId.slice(0, 20)} в практикуме нет. Выбери задачу из списка.` : "";
  const opened = !shownEntry.seen && !route.week && practiceFrom !== null && practiceFrom !== "list" && !unknown ? practiceFrom : null;
  // «К списку задач» со страницы, которую открыли по прямой ссылке: списка ещё не было — показываем эту задачу в нём.
  const task = opened && !practiceIndex.entry ? PRACTICE.find(t => t.id === opened) : null;
  const last = task && practiceIndex.week !== task.week ? "all" : practiceIndex.week;
  const { week, note } = practiceWeekTarget(route.week, practicePlanWeeks().length, last);
  renderPracticeIndex(view, week, note || unknown);
  document.title = "Практикум — Go Interview Prep";
  if (!note && !unknown) {
    savePracticeWeek(week);
    const want = `#/practice/week/${week}`;
    if (window.location.hash !== want) history.replaceState(history.state, "", want); // адрес называет то, что на экране
  }
  if (task) {
    const link = practiceIndex.node.querySelector(`a[href="#/practice/${task.id}"]`);
    link.focus({ preventScroll: true });
    link.scrollIntoView({ block: "center" });
  } else {
    // «К списку задач» возвращает место, где список оставили; выбор недели начинает его сверху.
    const place = opened && practiceIndex.entry ? { ...practiceIndex.entry, seen: true } : shownEntry;
    focusEntry(place, document.getElementById(practiceFrom === "list" ? "practice-weeks-name" : "practice-title"));
    scrollToEntry(place);
  }
  practiceIndex.entry = shownEntry;
}

restorePracticeWeek();
window.addEventListener("hashchange", handlePracticeRoute);
document.addEventListener("DOMContentLoaded", handlePracticeRoute);
