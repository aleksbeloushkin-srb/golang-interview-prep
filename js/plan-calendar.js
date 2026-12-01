// Календарь плана с неделями паузы: какая календарная неделя — какая неделя программы.
// Чистые функции над датами ISO (YYYY-MM-DD, понедельники), без DOM и хранилища: их проверяет
// scripts/plan-calendar.test.mjs, а пользуются ими plan-view.js и review-queue.js.
// Пауза — понедельник календарной недели, в которую программа стоит; следующие недели сдвигаются на неделю,
// пройденные остаются на своих датах. Паузы раньше старта и после конца программы ни на что не влияют.

const PLAN_PAUSES_MAX = 52;

function calIsIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

function calParse(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function calIso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function calMonday(iso) {
  const date = calParse(iso);
  date.setDate(date.getDate() - (date.getDay() + 6) % 7);
  return calIso(date);
}

// Сдвиг на целые недели через setDate: переход на летнее время не сдвигает день.
function calAddWeeks(iso, weeks) {
  const date = calParse(iso);
  date.setDate(date.getDate() + weeks * 7);
  return calIso(date);
}

function calDaysBetween(fromIso, toIso) {
  return Math.round((calParse(toIso) - calParse(fromIso)) / 86400000);
}

// Паузы из хранилища или файла: только настоящие даты, понедельник недели, без повторов, по порядку;
// сверх предела остаются последние.
function planNormalizePauses(value) {
  if (!Array.isArray(value)) return [];
  const mondays = new Set(value.filter(calIsIsoDate).map(calMonday));
  return [...mondays].sort().slice(-PLAN_PAUSES_MAX);
}

// Паузы, которые ещё могут что-то сдвинуть при старте start: с его понедельника и позже.
// Пауза ровно на понедельнике старта допустима: неделя 1 тогда начнётся неделей позже.
function planPausesFrom(pauses, start) {
  return planNormalizePauses(pauses).filter(p => p >= start);
}

// Календарь по порядку: недели программы и паузы между ними, пока не встанут все недели.
// [{ kind: "week", index, from } | { kind: "pause", from }]
function planCalendarSlots(start, pauses, weeksCount) {
  const paused = new Set(planNormalizePauses(pauses).filter(p => p >= start));
  const slots = [];
  let cursor = start;
  let index = 0;
  while (index < weeksCount) {
    if (paused.has(cursor)) slots.push({ kind: "pause", from: cursor });
    else slots.push({ kind: "week", index: index++, from: cursor });
    cursor = calAddWeeks(cursor, 1);
  }
  return slots;
}

// Понедельник недели программы с номером index (0…weeksCount-1); index 0 — неделя 1, она может быть
// позже понедельника старта, если тот на паузе.
function planWeekMonday(start, pauses, weeksCount, index) {
  const slot = planCalendarSlots(start, pauses, weeksCount).find(s => s.kind === "week" && s.index === index);
  return slot ? slot.from : calAddWeeks(start, index);
}

const PLAN_CAL_DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

// Что сегодня: до старта, после конца, неделя N и день, или пауза — до какого числа и какая неделя следом.
function planTodayInfo(start, pauses, weeksCount, todayIso) {
  const slots = planCalendarSlots(start, pauses, weeksCount);
  // До старта — дни до недели 1, а не до понедельника старта: тот может стоять на паузе.
  if (calDaysBetween(start, todayIso) < 0) return { before: true, daysLeft: calDaysBetween(todayIso, slots.find(s => s.kind === "week").from) };
  const monday = calMonday(todayIso);
  const at = slots.findIndex(s => s.from === monday);
  if (at < 0) return { after: true };
  const slot = slots[at];
  if (slot.kind === "week") return { weekNumber: slot.index + 1, dayKey: PLAN_CAL_DAY_KEYS[calDaysBetween(monday, todayIso)] };
  const next = slots.slice(at + 1).find(s => s.kind === "week");
  let pauseTo = monday;
  for (let i = at + 1; i < slots.length && slots[i].kind === "pause"; i++) pauseTo = slots[i].from;
  return { pause: true, pauseFrom: monday, pauseTo: calAddWeeks(pauseTo, 1), nextWeek: next.index + 1, resumesOn: next.from };
}

// Паузы этой программы, которые ещё что-то сдвигают: от старта и не позже последней недели.
function planActivePauses(start, pauses, weeksCount) {
  return planCalendarSlots(start, pauses, weeksCount).filter(s => s.kind === "pause").map(s => s.from);
}

function planWithPause(pauses, monday) {
  return planNormalizePauses([...planNormalizePauses(pauses), monday]);
}

function planWithoutPause(pauses, monday) {
  return planNormalizePauses(pauses).filter(p => p !== monday);
}

// Дата старта, при которой эта неделя — неделя n: шагаем назад от понедельника, пропуская недели паузы.
function planStartForCurrentWeek(thisMonday, pauses, n) {
  const paused = new Set(planNormalizePauses(pauses));
  let cursor = thisMonday;
  let left = n - 1;
  while (left > 0) {
    cursor = calAddWeeks(cursor, -1);
    if (!paused.has(cursor)) left--;
  }
  return cursor;
}
