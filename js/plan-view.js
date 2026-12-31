// Раздел #/plan: программа на 17 недель с отметками выполнения.
// Данные — data/plan.js (PLAN). Прогресс хранится отдельно от карточек
// под ключом go_prep_plan_v1 и не влияет на go_prep_progress_v2.

const PLAN_STORAGE_KEY = "go_prep_plan_v1";
const PLAN_DAY_KEYS = { "Пн": "mon", "Вт": "tue", "Ср": "wed", "Чт": "thu", "Пт": "fri", "Сб": "sat", "Вс": "sun" };
const PLAN_DAY_OFFSETS = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };

const planState = {
  saved: null,
  storageMessage: "",
  startNote: "",
  startNeedsSignIn: false,
  pauseNote: "", // сообщение о паузе в карточке дня
  pauseNeedsSignIn: false,
  datesOpen: false, // блок «⚙ План» свёрнут: на первом экране — карточка дня
  renderedDay: "",
  shown: null, // план на экране; false — открыт другой раздел, null — страница только открылась
  drafts: {}, // черновики ответов predict: живут до перезагрузки страницы, не сохраняются
  weekMoreOpen: {}, // раскрытое «Критерии и пояснения» по неделям: переживает перерисовку, до перезагрузки страницы
  renderedKind: "" // состояние карточки дня на экране: сменилось (день выполнен, отметку сняли) — карточка собирается заново
};

// Строгая проверка: 2026-02-31 не нормализуется в март, а отклоняется.
function planIsValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

function planToIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// Неделя плана начинается в понедельник: другой день переносится на понедельник той же недели.
function planMondayOf(value) {
  const date = planParseDate(value);
  const shift = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - shift);
  return planToIsoDate(date);
}

function planParseDate(value) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function planFormatDate(date) {
  return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function planAllTaskIds() {
  const ids = new Set();
  PLAN.weeks.forEach(week => week.days.forEach(day => day.tasks.forEach(task => ids.add(task.id))));
  return ids;
}

function planLoad() {
  const fallback = { schema: 1, start: PLAN.defaultStart, done: {}, pauses: [] };
  try {
    const raw = localStorage.getItem(PLAN_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid plan progress");
    const known = planAllTaskIds();
    const done = {};
    if (parsed.done && typeof parsed.done === "object") {
      for (const [id, value] of Object.entries(parsed.done)) {
        if (known.has(id) && value === true) done[id] = true;
      }
    }
    return { schema: 1, start: planIsValidDate(parsed.start) ? planMondayOf(parsed.start) : PLAN.defaultStart, done, pauses: planNormalizePauses(parsed.pauses) };
  } catch {
    planState.storageMessage = "Не удалось прочитать отметки плана. Можно продолжать, но новые отметки могут не сохраниться.";
    return fallback;
  }
}

// Отметки плана: свежий снимок хранилища (так изменение из другой вкладки не затрётся устаревшей копией этой)
// и поверх него несохранённые правки этой страницы (pending-store.js).
const planStore = pendingStore(PLAN_STORAGE_KEY, planLoad, planRetry);
const PLAN_UNSAVED = `Браузер не дал сохранить отметки плана: пока они есть только на этой странице. Сайт пробует записать их каждые ${PENDING_RETRY_MS / 1000} секунд и уберёт это сообщение, когда получится. До этого не закрывай и не перезагружай страницу — несохранённые отметки пропадут.`;

// Отметка задачи, дата старта, импорт или сброс: правка поверх свежего снимка и запись; не записалась — ждёт в памяти.
function planChange(edit) {
  planState.saved = planStore.change(edit);
  planState.storageMessage = planStore.pending ? PLAN_UNSAVED : "";
}

// Повтор записи несохранённого — по таймеру pending-store.js и когда другая вкладка изменила хранилище.
function planRetry() {
  const before = planCalendarKey(planState.saved);
  planState.saved = planStore.read();
  planStore.write(planState.saved);
  planState.storageMessage = planStore.pending ? PLAN_UNSAVED : "";
  planShowSaved(before);
}

// Другая вкладка или синхронизация (auth.js) изменила отметки плана: обновить галочки и счётчики; при новой дате
// старта или паузах — перерисовать. Синхронизация могла записать и несохранённые правки — тогда сообщение о них уходит.
window.addEventListener("storage", e => {
  if (e.storageArea !== localStorage || (e.key !== PLAN_STORAGE_KEY && e.key !== null) || !planState.saved) return;
  if (planStore.pending) {
    planRetry();
    return;
  }
  const before = planCalendarKey(planState.saved);
  if (planState.storageMessage === PLAN_UNSAVED) planState.storageMessage = "";
  planState.saved = planStore.read();
  if (planCalendarKey(planState.saved) !== before) planState.pauseNote = ""; // сообщение о паузе устарело
  planShowSaved(before);
});

// Дата старта и паузы вместе: изменилось что-то из них — даты недель другие.
function planCalendarKey(saved) {
  return `${saved.start}|${(saved.pauses || []).join(",")}`;
}

// Галочки, счётчики и сообщение — по planState.saved; дата старта или паузы изменились — неделя перерисовывается.
function planShowSaved(calendarBefore) {
  const view = document.getElementById("view-plan");
  if (!view || view.classList.contains("hidden")) return;
  if (planCalendarKey(planState.saved) !== calendarBefore) { planRerender(); return; }
  view.querySelectorAll('input[type="checkbox"][id^="plan-task-"]').forEach(box => {
    box.checked = Boolean(planState.saved.done[box.id.slice("plan-task-".length)]);
  });
  planUpdateCounters(PLAN.weeks.find(w => view.querySelector(`#plan-task-${CSS.escape(w.days[0].tasks[0].id)}`)));
}

// Сегодня по календарю с паузами (plan-calendar.js): неделя N и день, пауза (до какого числа и какая неделя
// следом), до старта или после конца программы.
function planToday() {
  return planTodayInfo(planState.saved.start, planState.saved.pauses, PLAN.weeks.length, planToIsoDate(new Date()));
}

function planWeekDates(index) {
  const from = planParseDate(planWeekMonday(planState.saved.start, planState.saved.pauses, PLAN.weeks.length, index));
  const to = new Date(from);
  to.setDate(from.getDate() + 6);
  return { from, to };
}

function planDayDate(index, dayKey) {
  const { from } = planWeekDates(index);
  const date = new Date(from);
  date.setDate(from.getDate() + PLAN_DAY_OFFSETS[dayKey]);
  return date;
}

// Прогресс считается по обязательным задачам; «по желанию» — отдельно и не мешает закрыть неделю.
function planCounts(tasks) {
  const required = tasks.filter(task => !task.optional);
  const optional = tasks.filter(task => task.optional);
  const isDone = task => Boolean(planState.saved.done[task.id]);
  return {
    done: required.filter(isDone).length, total: required.length,
    optionalDone: optional.filter(isDone).length, optionalTotal: optional.length
  };
}

function planWeekCounts(week) {
  return planCounts(week.days.flatMap(day => day.tasks));
}

/* --- Построение DOM без innerHTML: весь текст передаётся через textContent --- */
function planEl(tag, attrs, children) {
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

function planSiteItem(id) {
  if (/^[ksdf]\d+$/.test(id)) {
    const found = typeof trackFindBlock === "function" ? trackFindBlock(id) : null;
    return found ? { href: `#/practice/${found.trackId}/${id}`, label: `${found.track.title}: ${found.block.title}`, kind: "Ката", reviewed: true } : null;
  }
  if (/^[ksdf]\d/.test(id)) {
    const found = typeof trackFindStep === "function" ? trackFindStep(id) : null;
    return found ? { href: `#/practice/${found.trackId}/${id}`, label: `${found.step.label} · ${found.step.title.replace(/`/g, "")}`, kind: "Ката", reviewed: true } : null;
  }
  if (id.startsWith("g-")) {
    const link = typeof GUIDE_LINKS !== "undefined" ? GUIDE_LINKS[id] : null;
    return link ? { href: `#/practice/${link.guide}${link.section ? `/${link.section}` : ""}`, label: link.label, kind: "Справка", reviewed: true } : null;
  }
  if (id.startsWith("sim")) {
    const sim = SIMULATORS.find(s => s.id === id);
    return sim ? { href: `#/simulators/${id}`, label: `${id.toUpperCase()} · ${sim.title}`, kind: "Диаграмма" } : null;
  }
  if (id.startsWith("c")) {
    const card = CARDS.find(c => c.id === id);
    return card ? { href: `#/cards/${id}`, label: `${id.toUpperCase()} · ${card.qEN.replace(/^Q\d+:\s*/, "")}`, kind: "Карточка", level: card.level, reviewed: Boolean(card.sources && card.sources.length) } : null;
  }
  if (id.startsWith("p-")) {
    const task = typeof PRACTICE !== "undefined" ? PRACTICE.find(p => p.id === id) : null;
    return task ? { href: `#/practice/${id}`, label: `${task.code} · ${task.title}`, kind: "Практикум", reviewed: true } : null;
  }
  if (id.startsWith("q")) {
    const quiz = QUIZ_QUESTIONS.find(q => q.id === id);
    return quiz ? { href: `#/quiz/${id}`, label: `${id.toUpperCase()} · ${quiz.title.replace(/^Задача \d+:\s*/, "")}`, kind: "Quiz", reviewed: Boolean(quiz.sources && quiz.sources.length) } : null;
  }
  return null;
}

// Официальная документация и сами сервисы; остальное помечается как вторичный материал.
const PLAN_PRIMARY_HOSTS = ["go.dev", "pkg.go.dev", "grpc.io", "opentelemetry.io", "golang.testcontainers.org",
  "google.github.io", "www.postgresql.org", "kafka.apache.org", "kubernetes.io", "www.rabbitmq.com", "leetcode.com", "www.pramp.com", "interviewing.io"];

// Пометки у ссылки на материал сайта: глубина и статус редакции.
function planItemBadges(item) {
  return [
    item.level === "deep" ? planEl("span", { className: "plan-optional", text: "Deep Dive" }) : null,
    item.reviewed === false ? planEl("span", { className: "plan-unreviewed", text: "на редакции" }) : null
  ];
}

function planIsSecondary(url) {
  try {
    return !PLAN_PRIMARY_HOSTS.includes(new URL(url).hostname);
  } catch {
    return true;
  }
}

function planLeetcodeUrl(number) {
  return `https://leetcode.com/problems/${PLAN.leetcodeIndex[number].slug}/`;
}

function planTalkBlock(key) {
  const talk = PLAN.talks[key];
  if (!talk) return null;
  const body = planEl("div", { className: "plan-talk-body", lang: "en" });
  if (talk.dialog) {
    talk.dialog.forEach(([who, line]) => {
      body.append(planEl("p", { className: who === "You" ? "plan-dialog-you" : "plan-dialog-them" }, [
        planEl("strong", { text: `${who}: ` }), line
      ]));
    });
  }
  const steps = [
    ["Clarify", talk.clarify], ["Approach", talk.approach], ["Complexity", talk.complexity],
    ["Edge cases & tests", talk.edge], ["Follow-up", talk.followUp]
  ];
  steps.forEach(([label, text]) => {
    if (text) body.append(planEl("p", {}, [planEl("strong", { text: `${label}: ` }), text]));
  });
  if (talk.lines) body.append(planEl("ul", { className: "details-list" }, talk.lines.map(line => planEl("li", { text: line }))));
  return planEl("details", { className: "translated-answer plan-talk" }, [
    planEl("summary", { text: `Проговор: ${talk.title}` }),
    planEl("p", { className: "muted-text", lang: "ru", text: "Сначала скажи своё решение вслух, потом сверяйся. Не заучивать — опираться на скелет. Это редакционный набросок: проверку по рубрике он ещё не проходил." }),
    body
  ]);
}

function planTaskItem(task, week) {
  const inputId = `plan-task-${task.id}`;
  const checkbox = planEl("input", { type: "checkbox", id: inputId });
  checkbox.checked = Boolean(planState.saved.done[task.id]);
  checkbox.addEventListener("change", () => {
    if (typeof siteCanEdit === "function" && !siteCanEdit()) {
      checkbox.checked = !checkbox.checked; // только чтение: вернуть как было
      siteNeedSignIn("Чтобы отмечать задачи плана");
      return;
    }
    const checked = checkbox.checked;
    planChange(saved => {
      if (checked) saved.done[task.id] = true;
      else delete saved.done[task.id];
    });
    planUpdateCounters(week);
  });

  const extras = [];
  if (task.optional) extras.push(planEl("span", { className: "plan-optional", text: "по желанию" }));

  const linkNodes = (task.links || []).map(planSiteItem).filter(Boolean).map(item =>
    planEl("span", { className: "plan-link" }, [planEl("a", { href: item.href }, item.label), ...planItemBadges(item)]));
  const refNodes = (task.refs || []).map(ref => planEl("a", { href: ref.u, target: "_blank", rel: "noopener noreferrer" },
    planIsSecondary(ref.u) ? [`${ref.t} ↗ `, planEl("span", { className: "plan-secondary", text: "вторичный" })] : `${ref.t} ↗`));
  let lcNode = null;
  if (task.lc && PLAN.leetcodeIndex[task.lc]) {
    const lc = PLAN.leetcodeIndex[task.lc];
    lcNode = planEl("details", { className: "plan-hint" }, [
      planEl("summary", { text: `Подсказка: идея LC ${task.lc} (открыть после своей попытки)` }),
      planEl("p", { lang: "en", text: `${lc.pattern}. ${lc.key}` })
    ]);
    refNodes.unshift(planEl("a", { href: planLeetcodeUrl(task.lc), target: "_blank", rel: "noopener noreferrer" }, `LeetCode ${task.lc}. ${lc.title} ↗`));
  }

  const links = [...linkNodes, ...refNodes];
  return planEl("li", { className: `plan-task${task.optional ? " is-optional" : ""}` }, [
    planEl("div", { className: "plan-task-row" }, [
      checkbox,
      planEl("label", { for: inputId, text: task.text }),
      ...extras
    ]),
    links.length ? planEl("div", { className: "related-links plan-links", role: "group", "aria-label": "Материалы к задаче" }, links) : null,
    planAcceptBlock(task),
    planModelBlock(task),
    lcNode,
    task.talk && typeof talkTrainerNode === "function" ? talkTrainerNode(task.talk) : null,
    task.talk ? planTalkBlock(task.talk) : null
  ]);
}

// Образец ответа на английском: свернут, открывать после своей попытки вслух.
function planModelBlock(task) {
  const model = PLAN.modelAnswers && PLAN.modelAnswers[task.id];
  if (!model) return null;
  return planEl("details", { className: "translated-answer plan-model" }, [
    planEl("summary", { text: "Model answer (EN) — открыть после своей попытки" }),
    planEl("p", { lang: "en", className: "plan-model-hook" }, [planEl("strong", { text: "Remember: " }), model.hook]),
    planEl("p", { lang: "en", text: model.en }),
    typeof ttsControlsNode === "function" ? ttsControlsNode(`plan:${task.id}`, model.en) : null
  ]);
}

// Критерий готовности задачи и упражнение, которого на сайте пока нет.
function planAcceptBlock(task) {
  const entry = PLAN.acceptance && PLAN.acceptance[task.id];
  const accept = entry ? entry.accept : (task.lc && PLAN.lcAccept) || planKataDoneWhen(task);
  if (!accept) return null;
  return planEl("div", { className: "plan-accept" }, [
    planEl("p", null, [planEl("strong", { text: "Готово, когда: " }), ...planInlineCode(accept)]),
    entry && entry.exercise ? planEl("p", { className: "plan-gap" }, [planEl("strong", { text: "На сайте пока нет: " }), entry.exercise]) : null
  ]);
}

function planKataDoneWhen(task) {
  const katas = (task.links || []).filter(id => /^[ksdf]\d+-/.test(id));
  const found = katas.length === 1 && typeof trackFindStep === "function" ? trackFindStep(katas[0]) : null;
  return found ? found.step.doneWhen : "";
}

// Текст с `кодом` в обратных кавычках: нечётные куски — элементы <code>, всё через textContent.
function planInlineCode(text) {
  return text.split("`").map((part, i) => (i % 2 ? planEl("code", { text: part }) : part)).filter(part => part !== "");
}

// Часы недели — из минут её дней: в неделях с рабочей пятницей их больше.
function planWeekHours(week) {
  const minutes = week.days.reduce((sum, day) => sum + day.minutes, 0);
  return `${Math.floor(minutes / 60)} ч${minutes % 60 ? ` ${minutes % 60} мин` : ""}`;
}

function planDraftArea(id) {
  const area = planEl("textarea", { id, rows: "2", className: "plan-answer" });
  area.value = planState.drafts[id] || "";
  area.addEventListener("input", () => { planState.drafts[id] = area.value; });
  return area;
}

function planPredictBlock() {
  if (!PLAN.predict || !PLAN.predict.length) return null;
  const items = PLAN.predict.map(item => {
    const answerId = `plan-predict-${item.id}`;
    return planEl("li", { className: "plan-predict" }, [
      planEl("pre", { className: "code-block", text: item.code }),
      planEl("label", { for: answerId, text: "Твой ответ (что выведет и почему, по-английски)" }),
      planDraftArea(answerId),
      planEl("details", { className: "translated-answer" }, [
        planEl("summary", { text: "Сверить" }),
        planEl("p", {}, [planEl("strong", { text: "Вывод: " }), planEl("code", { text: item.output })]),
        planEl("p", { lang: "en", text: item.why }),
        item.whyRU ? planEl("p", { lang: "ru", text: item.whyRU }) : null,
        item.version ? planEl("p", { className: "muted-text", text: `Версия: ${item.version}.` }) : null
      ])
    ]);
  });
  return planEl("section", { className: "plan-block", "aria-labelledby": "plan-predict-title" }, [
    planEl("h3", { id: "plan-predict-title", text: "«Что выведет код»: 10 задач" }),
    planEl("p", { className: "muted-text", text: "Фрагменты кода: для запуска добавь package main, import \"fmt\" и func main. Ответ не проверяется автоматически и не сохраняется после перезагрузки. Сначала напиши или скажи вслух, потом сверь вывод и объяснение." }),
    planEl("ol", { className: "plan-predict-list" }, items)
  ]);
}

function planSiteMaterials(week) {
  const ids = [];
  week.days.forEach(day => day.tasks.forEach(task => (task.links || []).forEach(id => {
    if (!ids.includes(id)) ids.push(id);
  })));
  if (!ids.length) return null;
  const groups = { "Справка": [], "Ката": [], "Практикум": [], "Карточка": [], "Quiz": [], "Диаграмма": [] };
  ids.map(planSiteItem).filter(Boolean).forEach(item => groups[item.kind].push(item));
  const lists = Object.entries(groups).filter(([, items]) => items.length).map(([kind, items]) =>
    planEl("div", { className: "plan-materials-group" }, [
      planEl("h4", { text: `${kind} (${items.length})` }),
      planEl("ul", {}, items.map(item => planEl("li", {}, [
        planEl("a", { href: item.href, text: item.label }),
        ...planItemBadges(item)
      ])))
    ]));
  return planEl("section", { className: "plan-block" }, [
    planEl("h3", { text: "Материал сайта на эту неделю" }),
    planEl("p", { className: "muted-text", text: "«На редакции» — материал ещё не прошёл полную проверку источников и двуязычную редакцию. Сверяй с документацией и не заучивай как эталон." }),
    ...lists
  ]);
}

function planListBlock(title, items, lang) {
  if (!items || !items.length) return null;
  return planEl("section", { className: "plan-block" }, [
    planEl("h3", { text: title }),
    planEl("ul", { className: "details-list", lang: lang || null }, items.map(text => planEl("li", { text })))
  ]);
}

function planTalkRules() {
  return planEl("details", { className: "practice-box plan-rules" }, [
    planEl("summary", { text: "Как проговаривать задачи по-английски: 4 шага" }),
    planEl("ol", { className: "details-list" }, PLAN.talkSteps.map(step =>
      planEl("li", {}, [planEl("strong", { text: `${step.en}` }), ` — ${step.ru}. `, planEl("em", { lang: "en", text: step.phrase })]))),
    planEl("p", { text: "Если завис:" }),
    planEl("ul", { className: "details-list", lang: "en" }, PLAN.stuckPhrases.map(text => planEl("li", { text }))),
    planEl("p", { className: "muted-text", text: "Одну задачу в день записывай на телефон и переслушивай: где запнулся, где перешёл на русский." })
  ]);
}

function planUpdateCounters(week) {
  const { done, total, optionalDone, optionalTotal } = planCounts(PLAN.weeks.flatMap(w => w.days.flatMap(d => d.tasks)));
  const percent = Math.round((done / total) * 100);
  const overall = document.getElementById("plan-overall");
  if (overall) overall.textContent = `${done}/${total} обязательных · ${optionalDone}/${optionalTotal} по желанию`;
  const share = document.getElementById("plan-overall-percent");
  if (share) share.textContent = `${percent}%`;
  const fill = document.getElementById("plan-overall-fill");
  if (fill) fill.style.width = `${percent}%`;
  const bar = document.getElementById("plan-overall-bar");
  if (bar) { bar.setAttribute("aria-valuemax", String(total)); bar.setAttribute("aria-valuenow", String(done)); bar.setAttribute("aria-valuetext", `${done} из ${total}, ${percent}%`); }
  const today = planToday();
  // Номер недели — без дроби: прогресс любой недели — в подсказке и доступном имени.
  PLAN.weeks.forEach((w, i) => {
    const chip = document.querySelector(`[data-plan-week="${w.id}"]`);
    if (!chip) return;
    const label = planWeekLabel(i, today);
    if (chip.getAttribute("aria-label") !== label) { chip.setAttribute("aria-label", label); chip.dataset.tip = label; }
  });
  if (week) {
    const counts = planWeekCounts(week);
    const weekCount = document.getElementById("plan-week-count");
    if (weekCount) weekCount.textContent = `${counts.done} из ${counts.total} обязательных задач недели${counts.optionalTotal ? ` · по желанию ${counts.optionalDone} из ${counts.optionalTotal}` : ""}`;
  }
  // Тот же день и то же состояние — меняются только строка счёта (и только если текст другой: она role="status")
  // и правый блок. День сменился или день выполнен / отметку сняли — карточка собирается заново: заголовок,
  // действия и меню тоже про сегодня. Галочка стоит в неделе, не в карточке: её фокус не теряется.
  const cardNow = document.getElementById("plan-today-card");
  if (cardNow && (planDayStamp(today) !== planState.renderedDay || planTodayState(today).kind !== planState.renderedKind)) cardNow.replaceWith(planTodayCard(today));
  else {
    const meta = document.getElementById("plan-today");
    const text = planTodayMeta(today);
    if (meta && meta.textContent !== text) meta.textContent = text;
    planUpdateContext(today);
  }
  const notice = document.getElementById("plan-storage-notice");
  if (notice) {
    notice.textContent = planState.storageMessage;
    notice.classList.toggle("hidden", !planState.storageMessage);
  }
}

// «Продолжить занятие»: просроченные карточки, затем новые с текущей недели — переход в карточки.
// primary — главное действие карточки дня (день выполнен): та же кнопка с заливкой.
function planReviewButton(primary) {
  const label = reviewButtonLabel(true);
  // Имя — видимая надпись без значка (по ней кнопку находят и голосом), подробности — описанием в title.
  const button = planEl("button", { type: "button", className: `btn btn-sm plan-today-cards${primary ? " btn-primary plan-today-primary" : ""}`, "data-review-start": "compact", text: label, title: reviewButtonDetails(), "aria-label": label.replace(/^▶ /, "") });
  button.addEventListener("click", () => continueSession());
  return button;
}

// Есть ли что повторить: начатое занятие или просроченные и новые карточки недели (те же функции, что у кнопки).
function planCardsReady() {
  if (typeof reviewCounts !== "function" || typeof continueSession !== "function") return false;
  if (typeof reviewLoadSession === "function" && reviewSessionLeft(reviewLoadSession()).length) return true;
  const { due, fresh } = reviewCounts();
  return due + fresh > 0;
}

// Что сегодня по плану. Одно место для заголовка, строки счёта, действий и правого блока.
function planTodayState(today) {
  if (today.before) return { kind: "before" };
  if (today.pause) return { kind: "pause" };
  if (today.after) {
    const counts = planCounts(PLAN.weeks.flatMap(w => w.days.flatMap(d => d.tasks)));
    return { kind: counts.done < counts.total ? "after-left" : "after-done", left: counts.total - counts.done };
  }
  const week = PLAN.weeks[today.weekNumber - 1];
  const day = week.days.find(d => PLAN_DAY_KEYS[d.label] === today.dayKey);
  if (!day) {
    const counts = planWeekCounts(week);
    return { kind: counts.done < counts.total ? "reserve-left" : "reserve-done", left: counts.total - counts.done, week };
  }
  const counts = planCounts(day.tasks);
  return { kind: counts.total && counts.done === counts.total ? "day-done" : "day", day, week, left: counts.total - counts.done, total: counts.total };
}

// Строка под заголовком карточки дня: обновляется при каждой галочке (planUpdateCounters), без перерисовки карточки.
function planTodayMeta(today) {
  const state = planTodayState(today);
  switch (state.kind) {
    case "before": return `Неделя 1 начнётся ${planFullDate(planFirstMonday(planState.saved))}`;
    case "pause": return `Неделя ${today.nextWeek} начнётся ${planFullDate(today.resumesOn)}`;
    case "after-left": return `Осталось ${state.left} ${planTasksWord(state.left)}`;
    case "after-done": return "Обязательные задачи программы выполнены";
    case "reserve-left": return `Резервный день · осталось ${state.left} ${planTasksWord(state.left)} недели`;
    case "reserve-done": return "Обязательные задачи недели выполнены";
    case "day-done": return "Обязательные задачи дня выполнены";
    default: return `${state.day.minutes} мин · осталось ${state.left} из ${state.total} обязательных`;
  }
}

// «1 обязательная задача», «2 обязательные задачи», «5 обязательных задач».
function planTasksWord(n) {
  const ten = n % 10, hundred = n % 100;
  if (ten === 1 && hundred !== 11) return "обязательная задача";
  if (ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14)) return "обязательные задачи";
  return "обязательных задач";
}

// Первая неделя, где остались обязательные задачи: после конца календаря ссылка ведёт туда.
function planFirstWeekWithTasksLeft() {
  return PLAN.weeks.findIndex(w => { const c = planWeekCounts(w); return c.done < c.total; });
}

// Карточка дня: всё про сегодня — что делать, карточки на повторение и пауза — в одном месте.
// Главное действие одно: задачи дня; когда они выполнены — карточки (если есть что повторить).
function planTodayCard(today) {
  const state = planTodayState(today);
  planState.renderedKind = state.kind;
  const link = (href, text, cls) => planEl("a", { href, className: `btn btn-sm ${cls}`, text });
  const cards = primary => (typeof continueSession === "function" ? planReviewButton(primary) : null);
  const allCards = () => planEl("a", { href: "#/cards", className: "plan-today-link", text: "Все карточки" });
  let title;
  let empty = null;
  let actions = [];
  // День, неделя или программа выполнены: главное — карточки; повторять нечего — спокойная ссылка вместо пустого занятия.
  const afterWork = secondary => {
    if (planCardsReady()) return [cards(true), secondary];
    empty = planEl("p", { className: "plan-today-empty", text: "На сегодня карточек нет" });
    return [secondary, allCards()];
  };
  if (state.kind === "before") {
    title = `До старта · ${today.daysLeft} дн.`;
    actions = [link(`#/plan/${PLAN.weeks[0].id}`, "Открыть неделю 1\u00a0→", "btn-primary plan-today-primary"), cards(false)];
  } else if (state.kind === "after-left" || state.kind === "after-done") {
    title = "Период программы завершён";
    if (state.kind === "after-left") {
      const index = planFirstWeekWithTasksLeft();
      actions = [link(`#/plan/${PLAN.weeks[index].id}`, `Открыть неделю ${index + 1}\u00a0→`, "btn-primary plan-today-primary"), cards(false)];
    } else {
      actions = afterWork(null);
    }
  } else if (state.kind === "pause") {
    title = `⏸ Пауза · ${planWeekRange(today.pauseFrom, today.pauseTo)}`;
    // На паузе нет яркого призыва: неделя и карточки — спокойными кнопками, «Закончить паузу» — тихой.
    const longBreak = today.pauseTo !== planAddWeeks(today.pauseFrom, 1);
    const stop = planEl("button", { type: "button", className: "btn btn-sm plan-today-pause-end", text: longBreak ? "Закончить паузу этой недели" : "Закончить паузу", title: `Неделя ${today.nextWeek} вернётся на ${planWeekRange(today.pauseFrom)}` });
    stop.addEventListener("click", () => planTogglePause(today.pauseFrom, false, "row"));
    actions = [link(`#/plan/${PLAN.weeks[today.nextWeek - 1].id}`, `Открыть неделю ${today.nextWeek}\u00a0→`, "plan-today-primary"), cards(false), stop];
  } else {
    const index = today.weekNumber - 1;
    const week = PLAN.weeks[index];
    const dayName = Object.keys(PLAN_DAY_KEYS).find(label => PLAN_DAY_KEYS[label] === today.dayKey).toLowerCase();
    title = `Сегодня · неделя ${today.weekNumber} · ${dayName} ${planFormatDate(planDayDate(index, today.dayKey))}`;
    const dayLink = (text, cls) => link(`#/plan/${week.id}/${today.dayKey}`, text, cls);
    const weekLink = (text, cls) => link(`#/plan/${week.id}`, text, cls);
    if (state.kind === "day") actions = [dayLink("К задачам дня\u00a0→", "btn-primary plan-today-primary"), cards(false)];
    else if (state.kind === "day-done") actions = afterWork(dayLink("Задачи дня\u00a0→", "plan-today-secondary"));
    else if (state.kind === "reserve-left") actions = [weekLink("Открыть неделю\u00a0→", "btn-primary plan-today-primary"), cards(false)];
    else actions = afterWork(weekLink("Открыть неделю\u00a0→", "plan-today-secondary"));
  }
  const note = planState.pauseNote ? planEl("div", { id: "plan-pause-note", className: "plan-start-note plan-today-note", role: "status", tabindex: "-1" }, [
    planState.pauseNote,
    planState.pauseNeedsSignIn && typeof authSignIn === "function" ? planSignInButton() : null
  ]) : null;
  const menu = planPauseMenu(today);
  const done = ["day-done", "reserve-done", "after-done"].includes(state.kind);
  return planEl("section", { id: "plan-today-card", className: `plan-today-card${today.pause ? " is-pause" : ""}${done ? " is-done" : ""}`, "aria-labelledby": "plan-today-title" }, [
    planEl("div", { className: "plan-today-main" }, [
      planEl("p", { id: "plan-today-title", className: "plan-today-title", text: title }),
      planEl("p", { id: "plan-today", className: "plan-today-meta", role: "status", text: planTodayMeta(today) }),
      empty,
      planEl("div", { className: "plan-today-actions" }, [
        ...actions,
        menu ? menu.toggle : null,
        menu ? menu.panel : null
      ]),
      note
    ]),
    planTodayContext(today)
  ]);
}

// Правый блок карточки дня (широкий экран): обязательные задачи недели, полоса и следующий учебный день.
// Числа — те же, что у счётчиков плана; на телефоне блок скрыт, сведения остаются в заголовке недели.
function planContextValues(today) {
  if (today.after) {
    const counts = planCounts(PLAN.weeks.flatMap(w => w.days.flatMap(d => d.tasks)));
    return { label: "Программа · обязательные задачи", counts, next: counts.done < counts.total ? "Оставшиеся задачи можно завершить в своём темпе" : "Дальше — повторение карточек" };
  }
  const number = today.weekNumber || (today.pause ? today.nextWeek : 1);
  return { label: `Неделя ${number} · обязательные задачи`, counts: planWeekCounts(PLAN.weeks[number - 1]), next: planNextStudyText(today) };
}

function planTodayContext(today) {
  const { label, counts, next } = planContextValues(today);
  const fill = planEl("span", { id: "plan-context-fill" });
  fill.style.width = `${counts.total ? Math.round((counts.done / counts.total) * 100) : 0}%`;
  return planEl("aside", { className: "plan-today-context", "aria-label": "Текущая неделя" }, [
    planEl("p", { id: "plan-context-label", className: "plan-context-label", text: label }),
    planEl("p", { className: "plan-context-count" }, [
      planEl("strong", { id: "plan-context-count", text: `${counts.done} / ${counts.total}` }), " ", planEl("span", { text: "выполнено" })
    ]),
    planEl("div", { className: "plan-context-bar", "aria-hidden": "true" }, fill),
    planEl("p", { id: "plan-context-next", className: "plan-context-next", text: next })
  ]);
}

function planUpdateContext(today) {
  const count = document.getElementById("plan-context-count");
  if (!count) return;
  const { counts } = planContextValues(today);
  const text = `${counts.done} / ${counts.total}`;
  if (count.textContent !== text) count.textContent = text;
  const fill = document.getElementById("plan-context-fill");
  if (fill) fill.style.width = `${counts.total ? Math.round((counts.done / counts.total) * 100) : 0}%`;
}

// «пн 14.12 · 90 мин»: день недели программы по индексу недели и ключу дня.
function planStudyDayText(index, day) {
  const key = PLAN_DAY_KEYS[day.label];
  return `${day.label.toLowerCase()}\u00a0${planFormatDate(planDayDate(index, key))} · ${day.minutes}\u00a0мин`;
}

// Следующий учебный день после сегодняшнего: в этой неделе или первый день следующей.
function planNextStudyText(today) {
  if (today.before) return `Первое занятие · ${planStudyDayText(0, PLAN.weeks[0].days[0])}`;
  if (today.pause) return `Продолжение · ${planStudyDayText(today.nextWeek - 1, PLAN.weeks[today.nextWeek - 1].days[0])}`;
  const index = today.weekNumber - 1;
  const offset = PLAN_DAY_OFFSETS[today.dayKey];
  const later = PLAN.weeks[index].days.find(d => PLAN_DAY_OFFSETS[PLAN_DAY_KEYS[d.label]] > offset);
  if (later) return `Следующий день · ${planStudyDayText(index, later)}`;
  if (index + 1 < PLAN.weeks.length) return `Следующий день · ${planStudyDayText(index + 1, PLAN.weeks[index + 1].days[0])} · неделя ${index + 2}`;
  return "Сегодня — последняя неделя программы";
}

// «⏸ Пауза ▾»: меню из двух вариантов — эта неделя или следующая; у последней недели — только эта.
// Открывается и закрывается на месте, без перерисовки; Escape закрывает и возвращает фокус на кнопку.
function planPauseMenu(today) {
  if (!today.weekNumber) return null;
  const thisMonday = planThisMonday();
  const nextMonday = planAddWeeks(thisMonday, 1);
  const nextPaused = planNormalizePauses(planState.saved.pauses).includes(nextMonday);
  const isLast = today.weekNumber === PLAN.weeks.length;
  const restart = planWeekMonday(planState.saved.start, planWithPause(planState.saved.pauses, thisMonday), PLAN.weeks.length, today.weekNumber - 1);
  const option = (label, hint, onClick) => {
    const node = planEl("button", { type: "button", className: "btn btn-sm plan-pause-option" }, [
      planEl("span", { text: label }),
      planEl("small", { text: hint })
    ]);
    node.addEventListener("click", onClick);
    return node;
  };
  // Понедельник — в момент нажатия: вкладка могла пережить полночь с воскресенья на понедельник.
  const at = weeksAhead => () => planAddWeeks(planThisMonday(), weeksAhead);
  const panel = planEl("div", { id: "plan-pause-menu", className: "plan-pause-menu", role: "group", "aria-label": "Неделя паузы", hidden: "" }, [
    option(`Эта неделя · ${planWeekRange(thisMonday)}`, `неделя ${today.weekNumber} начнётся заново ${planFullDate(restart)}`, () => planTogglePause(at(0)(), true, "row")),
    isLast ? null : nextPaused
      ? option(`Следующая · отменить паузу`, `${planWeekRange(nextMonday)} снова неделя ${today.weekNumber + 1}`, () => planTogglePause(at(1)(), false, "row"))
      : option(`Следующая · ${planWeekRange(nextMonday)}`, `неделя ${today.weekNumber + 1} — на неделю позже`, () => planTogglePause(at(1)(), true, "row"))
  ]);
  // Имя «Пауза» постоянное: открыто меню или нет — говорит aria-expanded. Значок (две полосы рисует CSS:
  // так он одинаков в любом шрифте) и стрелка — отдельные элементы только для глаз.
  const arrow = planEl("span", { className: "plan-pause-arrow", "aria-hidden": "true", text: "▾" });
  const toggle = planEl("button", { type: "button", className: "btn btn-sm plan-pause-toggle", "aria-expanded": "false", "aria-controls": "plan-pause-menu", "aria-label": "Пауза" }, [
    planEl("span", { className: "plan-pause-icon", "aria-hidden": "true" }), planEl("span", { text: "Пауза" }), arrow
  ]);
  const setOpen = open => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    arrow.textContent = open ? "▴" : "▾";
  };
  toggle.addEventListener("click", () => {
    const open = panel.hidden;
    setOpen(open);
    if (open) panel.querySelector("button").focus();
  });
  const closeOnEscape = e => {
    if (e.key !== "Escape" || panel.hidden) return;
    setOpen(false);
    toggle.focus();
  };
  panel.addEventListener("keydown", closeOnEscape);
  toggle.addEventListener("keydown", closeOnEscape);
  return { toggle, panel };
}

// Понедельник текущей недели и сдвиг даты старта на целые недели.
function planThisMonday() {
  return planMondayOf(planToIsoDate(new Date()));
}

function planAddWeeks(iso, weeks) {
  const date = planParseDate(iso);
  date.setDate(date.getDate() + weeks * 7);
  return planToIsoDate(date);
}

function planFullDate(iso) {
  return `${planFormatDate(planParseDate(iso))}.${iso.slice(0, 4)}`;
}

// «28.12–03.01» — календарные недели с понедельника monday до понедельника until (по умолчанию — одна неделя).
function planWeekRange(monday, until) {
  const sunday = planParseDate(until || planAddWeeks(monday, 1));
  sunday.setDate(sunday.getDate() - 1);
  return `${planFormatDate(planParseDate(monday))}–${planFormatDate(sunday)}`;
}

// Понедельник недели 1: позже понедельника старта, если тот стоит на паузе.
function planFirstMonday(saved) {
  return planWeekMonday(saved.start, saved.pauses, PLAN.weeks.length, 0);
}

// Неделя паузы: программа стоит, следующие недели сдвигаются на неделю, пройденные остаются на своих датах.
// Отметки задач не меняются — они привязаны к задачам, а не к датам.
// where: "row" — карточка дня, "dates" — список пауз в «⚙ План»; сообщение — там, где нажали.
function planTogglePause(monday, add, where) {
  const inDates = where === "dates";
  // Сообщение одно: прежнее в другом месте (карточка дня или «⚙ План») убирается, чтобы они не спорили.
  const say = (text, needsSignIn) => {
    if (inDates) {
      planState.datesOpen = true;
      planState.startNote = text;
      planState.startNeedsSignIn = needsSignIn;
      planState.pauseNote = "";
      planState.pauseNeedsSignIn = false;
    } else {
      planState.pauseNote = text;
      planState.pauseNeedsSignIn = needsSignIn;
      planState.startNote = "";
      planState.startNeedsSignIn = false;
    }
  };
  if (!planCanEdit()) {
    say("Без входа пауза не сохраняется: сайт открыт только для чтения. Войди, и пауза сохранится на всех устройствах.", true);
  } else {
    planState.saved = planStore.read();
    if (add) {
      planChange(saved => { saved.pauses = planWithPause(saved.pauses, monday); });
      say(`Пауза ${planWeekRange(monday)}: следующие недели сдвинуты на неделю позже. Отметки задач не изменились.`, false);
    } else {
      planChange(saved => { saved.pauses = planWithoutPause(saved.pauses, monday); });
      say(`Пауза ${planWeekRange(monday)} отменена: недели вернулись на прежние даты.`, false);
    }
  }
  planRerender();
  if (inDates) planFocusNote();
  else planFocusPauseNote();
}

function planFocusPauseNote() {
  const note = document.getElementById("plan-pause-note");
  if (!note) return;
  note.focus({ preventScroll: true });
  note.scrollIntoView({ block: "nearest" });
}


// Новый старт сохраняется, отметки задач не трогаются; в сообщении — прежняя дата, чтобы её можно было вернуть.
function planCanEdit() {
  return typeof siteCanEdit !== "function" || siteCanEdit();
}

function planSetStart(iso, reason, unpause) {
  planState.datesOpen = true;
  if (!planCanEdit()) {
    // Подсказка у самого календаря: на телефоне уведомление наверху страницы не видно.
    planState.startNote = "Без входа дата не меняется: сайт открыт только для чтения. Войди, и дата сохранится на всех устройствах.";
    planState.startNeedsSignIn = true;
    planRerender();
    planFocusNote();
    return;
  }
  planState.startNeedsSignIn = false;
  planState.pauseNote = ""; // сообщение о паузе в карточке дня устарело
  planState.saved = planStore.read();
  const previous = planState.saved.start;
  const firstBefore = planFirstMonday(planState.saved);
  // «Я начал на этой неделе», «Сейчас я на неделе N» и выбранная дата — про конкретную неделю: если она стояла
  // на паузе, пауза снимается. Паузы раньше нового старта больше ничего не сдвигают — они отбрасываются.
  const dropPause = Boolean(unpause) && planNormalizePauses(planState.saved.pauses).includes(unpause);
  const kept = planWithoutPause(planPausesFrom(planState.saved.pauses, iso), dropPause ? unpause : "");
  if (iso === previous && kept.join() === planNormalizePauses(planState.saved.pauses).join()) {
    planState.startNote = `${reason} Неделя 1 уже с ${planFullDate(firstBefore)}.`;
  } else {
    planChange(saved => {
      saved.start = iso;
      saved.pauses = kept;
    });
    const first = planFirstMonday(planState.saved);
    planState.startNote = first === firstBefore
      ? `${reason} ${dropPause ? `Пауза ${planWeekRange(unpause)} снята` : `Неделя 1 по-прежнему с ${planFullDate(first)}`}. Отметки задач не изменились.`
      : `${reason} Неделя 1 теперь с ${planFullDate(first)} (было ${planFullDate(firstBefore)})${dropPause ? `, пауза ${planWeekRange(unpause)} снята` : ""}. Отметки задач не изменились.`;
  }
  planRerender();
  planFocusNote();
}

// Фокус на сообщение о дате и прокрутка ровно настолько, чтобы его было видно.
function planFocusNote() {
  const note = document.getElementById("plan-start-note");
  if (!note) return;
  note.focus({ preventScroll: true });
  note.scrollIntoView({ block: "nearest" });
}

// Блок «⚙ План»: какая неделя сейчас, сдвиг и дата старта, недели паузы, файл отметок. Неделя всегда с понедельника.
// Свои кнопки вместо системного <select>: он открывается системным меню и выглядит чужим.
function planCalendar(today) {
  const start = planState.saved.start;
  const pauses = planActivePauses(start, planState.saved.pauses, PLAN.weeks.length);

  const button = (text, onClick, title, wide) => {
    const node = planEl("button", { type: "button", className: `btn btn-sm${wide ? " plan-wide" : ""}`, text, title });
    node.addEventListener("click", onClick);
    return node;
  };
  const section = (title, children) => planEl("div", { className: "plan-settings-section" }, [
    planEl("p", { className: "plan-settings-title", text: title }), ...children
  ]);

  // «Сейчас я на неделе N»: номера недель; выбранная — текущая, подпись — тема недели.
  const picker = planEl("div", { id: "plan-current-week", className: "plan-week-picker", role: "group", "aria-label": "Сейчас я на неделе" },
    PLAN.weeks.map((w, i) => {
      const n = i + 1;
      const current = today.weekNumber === n;
      const node = planEl("button", {
        type: "button", className: `plan-week-pick${current ? " is-current" : ""}`, "data-week": String(n),
        "aria-pressed": current ? "true" : "false", "aria-label": `Неделя ${n}`, title: w.title, text: String(n)
      });
      node.addEventListener("click", () => planSetStart(planStartForCurrentWeek(planThisMonday(), planState.saved.pauses, n), `Эта неделя — неделя ${n}.`, planThisMonday()));
      return node;
    }));

  const startInput = planEl("input", { type: "date", id: "plan-start", className: "plan-wide", value: planFirstMonday(planState.saved) });
  startInput.addEventListener("change", () => {
    if (!planIsValidDate(startInput.value)) {
      planState.startNote = "Такой даты нет в календаре. Дата старта не изменена.";
      planRerender();
      return;
    }
    const monday = planMondayOf(startInput.value);
    planSetStart(monday, monday === startInput.value ? "Дата старта выбрана." : "Неделя плана начинается в понедельник: дата перенесена на понедельник.", monday);
  });

  const note = planState.startNote ? planEl("div", { id: "plan-start-note", className: "plan-start-note", role: "status", tabindex: "-1" }, [
    planState.startNote,
    planState.startNeedsSignIn && typeof authSignIn === "function" ? planSignInButton() : null
  ]) : null;
  const readOnly = !planCanEdit() && !planState.startNeedsSignIn
    ? planEl("p", { className: "muted-text plan-readonly" }, ["Без входа — только просмотр: даты и паузы можно поменять после входа. ", typeof authSignIn === "function" ? planSignInButton() : null])
    : null;

  const summary = `неделя 1 с ${planFullDate(planFirstMonday(planState.saved))}${pauses.length ? ` · пауз: ${pauses.length}` : ""}`;
  const dates = planEl("details", { id: "plan-dates", className: "plan-calendar", open: planState.datesOpen ? "" : null }, [
    planEl("summary", { className: "plan-calendar-status" }, [
      planEl("strong", { text: "⚙ План" }),
      planEl("span", { className: "plan-calendar-summary", text: ` · ${summary}` })
    ]),
    readOnly,
    note,
    section("Сейчас я на неделе", [picker]),
    section("Сдвинуть план", [planEl("div", { className: "plan-settings-row" }, [
      button("Я начал на этой неделе", () => planSetStart(planThisMonday(), "Старт — эта неделя.", planThisMonday()), "Неделя 1 = текущая неделя", true),
      button("← На неделю раньше", () => planSetStart(planAddWeeks(start, -1), "План сдвинут на неделю раньше."), "Текущий номер недели увеличится на 1"),
      button("На неделю позже →", () => planSetStart(planAddWeeks(start, 1), "План сдвинут на неделю позже."), "Весь план, вместе с пройденными неделями, — на неделю позже. Для перерыва — «⏸ Пауза» в карточке дня")
    ])]),
    section("Дата старта", [planEl("div", { className: "plan-settings-row" }, [
      planEl("label", { for: "plan-start", className: "visually-hidden", text: "Дата старта (понедельник недели 1)" }), startInput,
      button(`Сбросить на ${planFormatDate(planParseDate(PLAN.defaultStart))}`, () => planSetStart(PLAN.defaultStart, "Дата старта сброшена."), `Вернуть исходную дату ${planFullDate(PLAN.defaultStart)}`, true)
    ])]),
    pauses.length ? section("Недели паузы", [planEl("div", { className: "plan-settings-row plan-pause-list" },
      pauses.map(monday => button(`${planWeekRange(monday)} · отменить`, () => planTogglePause(monday, false, "dates"), `Отменить паузу ${planWeekRange(monday)}`, true)))]) : null,
    section("Файл отметок", planFileControls()),
    planEl("p", { className: "muted-text plan-settings-hint", text: "Галочка значит «сделано по плану», а не «вспомнил без подсказки». Проверка памяти — в карточках и quiz." })
  ]);
  dates.addEventListener("toggle", () => { planState.datesOpen = dates.open; });
  return dates;
}

function planSignInButton() {
  const node = planEl("button", { type: "button", className: "btn btn-sm", text: "Войти через Google" });
  node.addEventListener("click", () => authSignIn());
  return node;
}

// Файл отметок плана: скачать, загрузить, сбросить.
function planFileControls() {
  const exportButton = planEl("button", { type: "button", className: "btn btn-sm", text: "Скачать отметки плана" });
  exportButton.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ key: PLAN_STORAGE_KEY, revision: PLAN.revision, ...planState.saved }, null, 2)], { type: "application/json" });
    const link = planEl("a", { href: URL.createObjectURL(blob), download: "go-prep-plan-progress.json" });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  const importInput = planEl("input", { type: "file", id: "plan-import", accept: "application/json,.json", className: "plan-file" });
  importInput.addEventListener("change", async () => {
    if (typeof siteCanEdit === "function" && !siteCanEdit()) {
      importInput.value = "";
      siteNeedSignIn("Чтобы загружать отметки плана");
      return;
    }
    const file = importInput.files && importInput.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const isPlanExport = parsed && typeof parsed === "object" && !Array.isArray(parsed) && parsed.key === PLAN_STORAGE_KEY
        && parsed.done && typeof parsed.done === "object" && !Array.isArray(parsed.done);
      if (!isPlanExport) {
        window.alert("Это не файл отметок плана. Нужен JSON, сохранённый кнопкой «Скачать отметки плана». Текущие отметки не изменены.");
        return;
      }
      if (parsed.schema !== 1) {
        window.alert("Файл сохранён в неподдерживаемом формате отметок плана. Текущие отметки не изменены.");
        return;
      }
      const known = planAllTaskIds();
      const done = {};
      Object.entries(parsed.done).forEach(([id, value]) => { if (known.has(id) && value === true) done[id] = true; });
      const skipped = Object.keys(parsed.done).length - Object.keys(done).length;
      const revisionNote = parsed.revision && parsed.revision !== PLAN.revision ? ` Файл от другой версии плана (${parsed.revision}).` : "";
      const start = planIsValidDate(parsed.start) ? planMondayOf(parsed.start) : planState.saved.start;
      // Файлы до v100 без пауз: текущие паузы остаются.
      const pauses = planPausesFrom(Array.isArray(parsed.pauses) ? parsed.pauses : planState.saved.pauses, start);
      const firstAfter = planWeekMonday(start, pauses, PLAN.weeks.length, 0);
      const calendarNote = firstAfter !== planFirstMonday(planState.saved) || pauses.join() !== planNormalizePauses(planState.saved.pauses).join()
        ? ` Неделя 1 станет с ${planFullDate(firstAfter)}, недель паузы: ${pauses.length}.` : "";
      const message = `Заменить отметки плана? Сейчас отмечено задач: ${Object.keys(planState.saved.done).length}, после импорта: ${Object.keys(done).length}.`
        + (skipped ? ` Пропущено записей, которых нет в этой версии плана: ${skipped}.` : "") + calendarNote + revisionNote;
      if (!window.confirm(message)) return;
      planChange(saved => {
        saved.start = start;
        saved.done = { ...done };
        saved.pauses = pauses;
      });
      planRerender();
    } catch {
      window.alert("Не удалось прочитать файл: нужен JSON, сохранённый кнопкой «Скачать отметки».");
    } finally {
      importInput.value = "";
    }
  });

  const resetButton = planEl("button", { type: "button", className: "btn btn-sm plan-wide", text: "Сбросить отметки плана" });
  resetButton.addEventListener("click", () => {
    if (typeof siteCanEdit === "function" && !siteCanEdit()) {
      siteNeedSignIn("Чтобы сбрасывать отметки плана");
      return;
    }
    if (!window.confirm("Удалить все отметки плана? Отметки карточек не затрагиваются.")) return;
    planChange(saved => { saved.done = {}; });
    planRerender();
  });

  return [
    planEl("div", { className: "plan-settings-row" }, [
      exportButton,
      importInput, planEl("label", { for: "plan-import", className: "btn btn-sm", text: "Загрузить отметки" }),
      resetButton
    ]),
    planEl("p", { className: "muted-text", text: "В файле только отметки плана, даты и паузы; отметки карточек в него не входят." })
  ];
}

// Неделя, которая сейчас идёт по календарю; на паузе — та, что начнётся после неё; до старта — первая.
// После конца календаря текущей нет (-1).
function planCurrentWeekIndex(today) {
  if (today.weekNumber) return today.weekNumber - 1;
  if (today.pause) return today.nextWeek - 1;
  return today.before ? 0 : -1;
}

// Подсказка и доступное имя номера недели: название, даты, выполненные из обязательных; текущая — словами.
function planWeekLabel(i, today) {
  const w = PLAN.weeks[i];
  const { from, to } = planWeekDates(i);
  const counts = planWeekCounts(w);
  return `Неделя ${i + 1}. ${w.title}. ${planFormatDate(from)}–${planFormatDate(to)}. Выполнено ${counts.done} из ${counts.total} обязательных задач.${today.weekNumber === i + 1 ? " Текущая неделя." : ""}`;
}

// Лента недель: все номера (на компьютере переносятся, на телефоне — прокрутка), без дробей у номеров.
// Строка над лентой говорит словами, какая неделя выбрана и какая идёт сейчас: не только цветом.
function planWeeksNav(selectedIndex, today) {
  const current = today.weekNumber ? `Текущая — ${today.weekNumber}`
    : today.pause ? `Пауза · дальше неделя ${today.nextWeek}` : today.before ? "До старта" : "Календарь программы завершён";
  const tip = planEl("div", { className: "plan-week-tip", "aria-hidden": "true", hidden: "" });
  const list = planEl("div", { className: "plan-weeks-list" }, PLAN.weeks.map((w, i) => {
    const label = planWeekLabel(i, today);
    return planEl("a", {
      href: `#/plan/${w.id}`,
      className: `plan-chip${i === selectedIndex ? " active" : ""}${today.weekNumber === i + 1 ? " is-current" : ""}`,
      "data-plan-week": w.id,
      "aria-current": i === selectedIndex ? "page" : null,
      "aria-label": label,
      "data-tip": label,
      text: String(i + 1)
    });
  }));
  const nav = planEl("nav", { className: "plan-weeks", "aria-label": "Недели программы" }, [
    planEl("p", { className: "plan-weeks-head" }, [
      planEl("span", { text: `Недели · выбрана ${selectedIndex + 1} из ${PLAN.weeks.length}` }),
      planEl("span", { text: current })
    ]),
    list,
    tip
  ]);
  // Подсказка — для мыши и клавиатуры; касание её не открывает (номер сразу ведёт на неделю).
  // Положение считается от ленты и не выходит за её края: длинная подсказка у последних номеров не расширяет страницу.
  const show = chip => {
    tip.textContent = chip.dataset.tip;
    tip.hidden = false;
    const box = nav.getBoundingClientRect();
    const r = chip.getBoundingClientRect();
    const left = Math.min(Math.max(r.left + r.width / 2 - tip.offsetWidth / 2 - box.left, 0), Math.max(box.width - tip.offsetWidth, 0));
    tip.style.left = `${left}px`;
    tip.style.top = `${r.top - box.top - tip.offsetHeight - 8}px`;
  };
  const hide = () => { tip.hidden = true; };
  list.addEventListener("pointerover", e => {
    const chip = e.target.closest(".plan-chip");
    if (chip && e.pointerType === "mouse") show(chip);
  });
  list.addEventListener("pointerleave", hide);
  list.addEventListener("focusin", e => {
    const chip = e.target.closest(".plan-chip");
    if (chip && chip.matches(":focus-visible")) show(chip);
  });
  list.addEventListener("focusout", hide);
  list.addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
  list.addEventListener("scroll", hide, { passive: true });
  return nav;
}

// Вводная часть недели. У текущей — цель сразу, критерии, бюджет и правила проговора свёрнуты;
// у остальных — всё вместе под «Цель и критерии недели». Раскрытие помнится до перезагрузки страницы:
// отметки и перерисовка его не сбрасывают.
function planWeekIntro(week, current) {
  const goal = planEl("p", { className: "plan-week-goal" }, [planEl("strong", { text: "Цель: " }), week.goal]);
  const reserve = ["Пт", "Вс"].filter(label => !week.days.some(day => day.label === label)).join("/");
  const more = planEl("details", { className: "plan-week-more", open: planState.weekMoreOpen[week.id] ? "" : null }, [
    planEl("summary", { text: current ? "Критерии и пояснения" : "Цель и критерии недели" }),
    current ? null : goal,
    planEl("p", {}, [planEl("strong", { text: "Готово, когда: " }), week.done]),
    planEl("p", { className: "muted-text", text: `Бюджет ~${planWeekHours(week)} — ориентир, а не обещание. Не укладываешься — переноси в резерв (${reserve}); сначала обязательные задачи, «по желанию» — если осталось время.` }),
    planTalkRules()
  ]);
  more.addEventListener("toggle", () => { planState.weekMoreOpen[week.id] = more.open; });
  return current ? [goal, more] : [more];
}

function renderPlan(weekId, dayKey) {
  const root = document.getElementById("view-plan");
  if (!root || typeof PLAN === "undefined") return;
  if (!planState.saved) planState.saved = planLoad();

  const today = planToday();
  planState.renderedDay = planDayStamp(today);
  // Во время паузы по умолчанию открыта неделя, которая начнётся после неё.
  const currentId = today.weekNumber ? PLAN.weeks[today.weekNumber - 1].id : today.pause ? PLAN.weeks[today.nextWeek - 1].id : PLAN.weeks[0].id;
  const index = Math.max(0, PLAN.weeks.findIndex(w => w.id === (weekId || currentId)));
  const week = PLAN.weeks[index];
  const phase = PLAN.phases.find(p => p.weeks.includes(index + 1));
  const { from, to } = planWeekDates(index);

  const chips = planWeeksNav(index, today);
  const isCurrentWeek = index === planCurrentWeekIndex(today);

  const days = week.days.map(day => {
    const key = PLAN_DAY_KEYS[day.label];
    const isToday = today.weekNumber === index + 1 && today.dayKey === key;
    return planEl("section", { className: `plan-day${isToday ? " is-today" : ""}`, id: `plan-${week.id}-${key}`, "aria-labelledby": `plan-${week.id}-${key}-title` }, [
      planEl("h3", { id: `plan-${week.id}-${key}-title`, text: `${day.label} · ${planFormatDate(planDayDate(index, key))} · ${day.minutes} мин${isToday ? " · сегодня" : ""}` }),
      planEl("ul", { className: "plan-tasks" }, day.tasks.map(task => planTaskItem(task, week)))
    ]);
  });

  const leetcodeList = week.leetcode && week.leetcode.length ? planEl("section", { className: "plan-block" }, [
    planEl("h3", { text: "LeetCode недели" }),
    planEl("ul", { className: "details-list" }, week.leetcode.map(n => planEl("li", {}, [
      planEl("a", { href: planLeetcodeUrl(n), target: "_blank", rel: "noopener noreferrer", text: `${n}. ${PLAN.leetcodeIndex[n].title} ↗` }),
      ` — ${PLAN.leetcodeIndex[n].pattern}`
    ])))
  ]) : null;

  root.replaceChildren(
    planEl("p", { id: "plan-storage-notice", className: "storage-notice hidden", role: "status" }),
    planEl("div", { className: "toolbar plan-toolbar" }, [
      planEl("div", { className: "plan-progress" }, [
        planEl("p", { className: "plan-progress-line" }, [
          planEl("strong", { text: "План · " }), planEl("span", { id: "plan-overall" })
        ]),
        planEl("div", { className: "plan-progress-bar" }, [
          planEl("div", { id: "plan-overall-bar", className: "progress-bar-wrap", role: "progressbar", "aria-label": "Обязательные задачи плана", "aria-valuemin": "0" }, planEl("div", { id: "plan-overall-fill", className: "progress-bar-fill" })),
          planEl("span", { id: "plan-overall-percent", className: "plan-progress-percent" })
        ])
      ]),
      planTodayCard(today),
      chips,
      planCalendar(today)
    ]),
    planEl("article", { className: "sim-card plan-week" }, [
      planEl("div", { className: "plan-week-head" }, [
        planEl("p", { className: "muted-text", text: `${phase ? phase.title : ""} · ${planFormatDate(from)}–${planFormatDate(to)} · ~${planWeekHours(week)}` }),
        planEl("p", { id: "plan-week-count", className: "plan-week-count" })
      ]),
      planEl("h2", { id: "plan-week-title", tabindex: "-1", text: `Неделя ${index + 1}. ${week.title}` }),
      ...planWeekIntro(week, isCurrentWeek),
      ...days,
      week.id === "w4" ? planPredictBlock() : null, // «Что выведет код» — неделя slice и map
      leetcodeList,
      planListBlock("Проговорить по-английски", week.english, "en"),
      planListBlock("Самопроверка недели", week.selfCheck),
      planSiteMaterials(week),
      planListBlock("Чего для этой недели пока нет на сайте", week.gaps),
      planEl("nav", { className: "btn-group plan-pager", "aria-label": "Соседние недели" }, [
        index > 0 ? planEl("a", { href: `#/plan/${PLAN.weeks[index - 1].id}`, className: "btn", text: "← Предыдущая неделя" }) : null,
        index < PLAN.weeks.length - 1 ? planEl("a", { href: `#/plan/${PLAN.weeks[index + 1].id}`, className: "btn", text: "Следующая неделя →" }) : null
      ])
    ])
  );
  planUpdateCounters(week);
  // В строке недель на телефоне показанная неделя должна быть видна.
  const activeChip = root.querySelector(".plan-chip.active");
  const strip = activeChip && activeChip.parentElement;
  if (strip && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = activeChip.offsetLeft - strip.offsetLeft - (strip.clientWidth - activeChip.offsetWidth) / 2;

  if (dayKey) {
    const target = document.getElementById(`plan-${week.id}-${dayKey}`);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "auto", block: "start" }), 60);
  }
}

// Неделя и день из адреса (#/plan/w3/mon); null — показать текущую неделю.
function planRouteFromHash() {
  const parts = (window.location.hash || "").replace(/^#\//, "").split("/");
  if (parts[0] !== "plan") return null;
  return {
    weekId: PLAN.weeks.some(w => w.id === parts[1]) ? parts[1] : null,
    dayKey: Object.prototype.hasOwnProperty.call(PLAN_DAY_OFFSETS, parts[2]) ? parts[2] : null
  };
}

// Перерисовка после изменения настроек: показанная неделя остаётся той, что в адресе.
function planRerender() {
  const route = planRouteFromHash() || { weekId: null, dayKey: null };
  renderPlan(route.weekId, null);
}

// Фокус — только при переходе: вход в план из другого раздела — на заголовок недели, как у остальных разделов
// (app.js, focusRouteHeading); ссылка на день — на заголовок дня; другая неделя — на её заголовок с прокруткой к нему.
// Галочки и перерисовки (planRerender) сюда не попадают и фокус не трогают; при открытии страницы — только ссылка на день.
// «Назад» и «Вперёд» (shownEntry.seen, app.js) возвращают место, откуда ушли, а не начало дня.
function handlePlanRoute() {
  const route = planRouteFromHash();
  if (!route) {
    planState.shown = false;
    return;
  }
  const { weekId, dayKey } = route;
  const entering = planState.shown === false;
  planState.shown = true;
  const previousWeek = document.getElementById("plan-week-title");
  const switchingWeek = previousWeek && weekId && !previousWeek.textContent.startsWith(`Неделя ${PLAN.weeks.findIndex(w => w.id === weekId) + 1}.`);
  planState.startNote = ""; // сообщения о смене даты и о паузе показываются один раз, до перехода
  planState.pauseNote = "";
  planState.pauseNeedsSignIn = false;
  const { seen } = shownEntry;
  renderPlan(weekId, seen ? null : dayKey);
  if (seen) scrollToEntry(shownEntry);
  document.title = `План ${PLAN.weeks.length} недель — Go Interview Prep`;
  const day = dayKey && document.querySelector(`#view-plan .plan-day[id$="-${dayKey}"] > h3`);
  const heading = day || ((entering || switchingWeek) && document.getElementById("plan-week-title"));
  if (!heading) return;
  if (day) day.setAttribute("tabindex", "-1"); // прокрутку к дню делает renderPlan
  heading.focus({ preventScroll: seen || Boolean(day) || !switchingWeek });
}

// Что показано как «сегодня»: дата старта, паузы, неделя, день или пауза.
function planDayStamp(today) {
  return `${planCalendarKey(planState.saved)}|${today.weekNumber || ""}|${today.dayKey || ""}|${today.pause ? today.pauseFrom : ""}`;
}

// Если вкладка была открыта через полночь, при возврате пересчитать «Сегодня» и подсветку дня.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || !planState.saved || !planRouteFromHash()) return;
  if (planDayStamp(planToday()) !== planState.renderedDay) planRerender();
});

window.addEventListener("hashchange", handlePlanRoute);
document.addEventListener("DOMContentLoaded", handlePlanRoute);

// Вошёл или вышел — убрать или показать подсказку о входе у дат плана.
document.addEventListener("auth-changed", () => {
  if (!planState.saved) return;
  if (planState.startNeedsSignIn) {
    planState.startNeedsSignIn = false;
    planState.startNote = "";
  }
  if (planState.pauseNeedsSignIn) {
    planState.pauseNeedsSignIn = false;
    planState.pauseNote = "";
  }
  planRerender();
});
