// node --test scripts/plan-calendar.test.mjs — календарь плана с неделями паузы (js/plan-calendar.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../js/plan-calendar.js', import.meta.url), 'utf8'), ctx);
const cal = name => (...args) => JSON.parse(JSON.stringify(ctx[name](...args)));
const slots = cal('planCalendarSlots');
const today = cal('planTodayInfo');
const monday = cal('planWeekMonday');
const normalize = cal('planNormalizePauses');
const startFor = cal('planStartForCurrentWeek');
const active = cal('planActivePauses');
const from = cal('planPausesFrom');

const START = '2026-12-07'; // понедельник недели 1
const WEEKS = 15;

test('без пауз недели идут подряд с понедельника старта', () => {
  const s = slots(START, [], WEEKS);
  assert.equal(s.length, WEEKS);
  assert.deepEqual(s[0], { kind: 'week', index: 0, from: '2026-12-07' });
  assert.deepEqual(s[3], { kind: 'week', index: 3, from: '2026-12-28' });
  assert.equal(monday(START, [], WEEKS, 14), '2027-03-15');
  assert.deepEqual(today(START, [], WEEKS, '2026-12-09'), { weekNumber: 1, dayKey: 'wed' });
  assert.deepEqual(today(START, [], WEEKS, '2026-12-05'), { before: true, daysLeft: 2 });
  assert.deepEqual(today(START, [], WEEKS, '2027-03-22'), { after: true });
});

test('пауза на неделе Нового года: неделя 4 переезжает на 04.01, пройденные недели — на своих датах', () => {
  const pauses = ['2026-12-28'];
  assert.equal(monday(START, pauses, WEEKS, 2), '2026-12-21');
  assert.equal(monday(START, pauses, WEEKS, 3), '2027-01-04');
  assert.equal(monday(START, pauses, WEEKS, 14), '2027-03-22');
  assert.deepEqual(today(START, pauses, WEEKS, '2026-12-31'),
    { pause: true, pauseFrom: '2026-12-28', pauseTo: '2027-01-04', nextWeek: 4, resumesOn: '2027-01-04' });
  assert.deepEqual(today(START, pauses, WEEKS, '2027-01-04'), { weekNumber: 4, dayKey: 'mon' });
  // Программа кончается на неделю позже.
  assert.deepEqual(today(START, pauses, WEEKS, '2027-03-22'), { weekNumber: 15, dayKey: 'mon' });
});

test('пауза посреди недели: текущая неделя становится паузой и начнётся заново со следующего понедельника', () => {
  // Среда недели 2: до паузы — неделя 2, после «пауза на эту неделю» — пауза, неделя 2 — с 21.12.
  assert.deepEqual(today(START, [], WEEKS, '2026-12-16'), { weekNumber: 2, dayKey: 'wed' });
  const pauses = ['2026-12-14'];
  assert.deepEqual(today(START, pauses, WEEKS, '2026-12-16'),
    { pause: true, pauseFrom: '2026-12-14', pauseTo: '2026-12-21', nextWeek: 2, resumesOn: '2026-12-21' });
  assert.equal(monday(START, pauses, WEEKS, 1), '2026-12-21');
});

test('две паузы подряд: конец паузы — после второй недели', () => {
  const pauses = ['2026-12-28', '2027-01-04'];
  assert.deepEqual(today(START, pauses, WEEKS, '2026-12-29'),
    { pause: true, pauseFrom: '2026-12-28', pauseTo: '2027-01-11', nextWeek: 4, resumesOn: '2027-01-11' });
  assert.deepEqual(today(START, pauses, WEEKS, '2027-01-05'),
    { pause: true, pauseFrom: '2027-01-04', pauseTo: '2027-01-11', nextWeek: 4, resumesOn: '2027-01-11' });
  assert.equal(monday(START, pauses, WEEKS, 3), '2027-01-11');
});

test('паузы до старта и после конца программы ничего не сдвигают', () => {
  const pauses = ['2026-11-30', '2027-06-07'];
  assert.deepEqual(slots(START, pauses, WEEKS), slots(START, [], WEEKS));
  assert.deepEqual(active(START, pauses, WEEKS), []);
  assert.deepEqual(active(START, ['2026-11-30', '2026-12-28'], WEEKS), ['2026-12-28']);
});

test('паузы из хранилища: только настоящие даты, понедельник недели, без повторов, по порядку', () => {
  assert.deepEqual(normalize(['2026-12-31', '2026-12-28', 'oops', '2026-02-31', 42, '2026-12-28', '2026-12-14']), ['2026-12-14', '2026-12-28']);
  assert.deepEqual(normalize(null), []);
  assert.deepEqual(normalize({ 0: '2026-12-28' }), []);
  assert.equal(normalize(Array.from({ length: 80 }, (_, i) => ctx.calAddWeeks('2026-12-07', i))).length, 52);
});

test('«сейчас я на неделе N» не считает недели паузы', () => {
  // Сегодня понедельник 11.01, неделя 5; была пауза 28.12 — старт остаётся 07.12.
  assert.equal(startFor('2027-01-11', ['2026-12-28'], 5), '2026-12-07');
  assert.equal(startFor('2027-01-11', [], 5), '2026-12-14');
  assert.equal(startFor('2027-01-11', ['2026-12-28'], 1), '2027-01-11');
});

test('пауза на понедельнике старта: неделя 1 — неделей позже, «до старта» считает до неё', () => {
  const pauses = ['2026-12-07'];
  assert.equal(monday(START, pauses, WEEKS, 0), '2026-12-14');
  assert.deepEqual(today(START, pauses, WEEKS, '2026-12-03'), { before: true, daysLeft: 11 });
  assert.deepEqual(today(START, pauses, WEEKS, '2026-12-09'),
    { pause: true, pauseFrom: '2026-12-07', pauseTo: '2026-12-14', nextWeek: 1, resumesOn: '2026-12-14' });
  // Паузы раньше старта ничего не сдвигают и при смене старта отбрасываются; пауза на самом старте остаётся.
  assert.deepEqual(from(['2026-11-30', '2026-12-07', '2026-12-28'], START), ['2026-12-07', '2026-12-28']);
});

test('сверх предела остаются последние паузы, новая не теряется', () => {
  const old = Array.from({ length: 52 }, (_, i) => ctx.calAddWeeks('2025-01-06', i));
  const next = cal('planWithPause')(old, '2026-12-28');
  assert.equal(next.length, 52);
  assert.equal(next[next.length - 1], '2026-12-28');
});

test('переход на летнее время не сдвигает понедельники', () => {
  // Европа переходит на летнее время 28.03.2027: неделя после — снова понедельник.
  const s = slots('2027-03-15', ['2027-03-22'], 3);
  assert.deepEqual(s.map(x => x.from), ['2027-03-15', '2027-03-22', '2027-03-29', '2027-04-05']);
  assert.deepEqual(today('2027-03-15', ['2027-03-22'], 3, '2027-03-29'), { weekNumber: 2, dayKey: 'mon' });
  assert.deepEqual(today('2027-03-15', [], 3, '2027-03-28'), { weekNumber: 2, dayKey: 'sun' });
});
