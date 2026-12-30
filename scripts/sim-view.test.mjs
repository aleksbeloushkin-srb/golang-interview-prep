// The address of a diagram (js/sim-view.js) on the real data: which diagram and step it opens and what it says when it is inexact.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const context = createContext({});
runInContext(`${read('data/simulators.js')}\n${read('js/sim-view.js')}\nObject.assign(globalThis, { SIMULATORS, simTarget, simName });`, context);
const { SIMULATORS, simName } = context;

const LAST = 3; // the last opened diagram, sim4
const left = index => (index === 8 ? 4 : 0); // sim9 was left at its step 5, the others were not walked through
const target = (id, step) => ({ ...context.simTarget(SIMULATORS, id, step, LAST, left) });
const sim = id => SIMULATORS.findIndex(s => s.id === id);

test('no diagram in the address: the last opened one, at the step it was left at', () => {
  assert.deepEqual(target(null, undefined), { index: LAST, step: 0, asked: false, note: '' });
  assert.deepEqual(target('', undefined), { index: LAST, step: 0, asked: false, note: '' });
});

test('a diagram without a step opens where it was left', () => {
  assert.deepEqual(target('sim9', undefined), { index: sim('sim9'), step: 4, asked: false, note: '' });
  assert.deepEqual(target('sim9', ''), { index: sim('sim9'), step: 4, asked: false, note: '' });
  assert.deepEqual(target('sim2', undefined), { index: sim('sim2'), step: 0, asked: false, note: '' });
});

test('every step of every diagram has its own address, counted from 1', () => {
  SIMULATORS.forEach((s, index) => s.steps.forEach((_, step) => {
    assert.deepEqual(target(s.id, String(step + 1)), { index, step, asked: true, note: '' }, `${s.id}/${step + 1}`);
  }));
  assert.equal(target('SIM9', '3').index, sim('sim9'));
});

test('a step that does not exist opens the first one and says how many there are', () => {
  for (const step of ['0', '9', '99', '-1', '2.5', 'abc', '%D1%8F']) {
    const { note, ...rest } = target('sim9', step);
    assert.deepEqual(rest, { index: sim('sim9'), step: 0, asked: true }, step);
    assert.equal(note, `Шага ${step} здесь нет, всего их 8. Открыт первый.`);
  }
  assert.ok(target('sim9', 'x'.repeat(500)).note.length < 80);
});

test('an unknown diagram opens nothing and says so', () => {
  assert.deepEqual(target('sim99', '2'), { index: -1, note: 'Диаграммы SIM99 нет. Выбери нужную из списка.' });
  assert.ok(target('x'.repeat(500)).note.length < 80);
});

test('the list of diagrams shows the full names, only without the number', () => {
  SIMULATORS.forEach((s, i) => assert.equal(s.title, `Диаграмма ${i + 1}: ${simName(s)}`));
});
