// The addresses of the practice section (js/practice-view.js): which week the list shows, what is remembered, names of tracks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

// The script on real data; hash — the address, saved — what the tab remembers (undefined — the storage is closed).
function load({ hash = '#/practice', saved = null } = {}) {
  const context = createContext({
    window: { addEventListener() {}, location: { hash } },
    document: { addEventListener() {} },
    localStorage: { getItem: () => null, setItem() {} },
    sessionStorage: { getItem() { if (saved === undefined) throw new Error('SecurityError'); return saved; }, setItem() {} },
    setTimeout() {}, clearTimeout() {}
  });
  const sources = ['data/plan.js', 'data/practice.js', 'data/guides.js', 'data/tracks.js', 'js/pending-store.js', 'js/practice-view.js'].map(read);
  runInContext(`${sources.join('\n')}\nObject.assign(globalThis, { PLAN, PRACTICE, TRACKS, practiceIndex, practiceRouteFromHash, practiceWeekTarget, practiceTrackName, practiceDownloadNote });`, context);
  return context;
}

const WEEKS = load().PLAN.weeks.length;
const target = (value, last = 'all') => ({ ...load().practiceWeekTarget(value, WEEKS, last) });

test('an address without a week keeps the last choice', () => {
  for (const value of [null, undefined, '']) {
    assert.deepEqual(target(value), { week: 'all', note: '' });
    assert.deepEqual(target(value, 6), { week: 6, note: '' });
  }
});

test('every week of the plan and the whole list have an address', () => {
  for (let week = 1; week <= WEEKS; week++) assert.deepEqual(target(String(week), 6), { week, note: '' });
  assert.deepEqual(target('all', 6), { week: 'all', note: '' });
});

test('a week that is not in the plan shows everything and says so', () => {
  for (const value of ['0', String(WEEKS + 1), '99', '-1', '2.5', 'abc', 'ALL']) {
    assert.deepEqual(target(value, 6), { week: 'all', note: `Недели ${value} в плане нет, всего их ${WEEKS}. Выбери нужную из списка.` });
  }
  assert.ok(target('9'.repeat(500)).note.length < 90);
});

test('the route: the list, a week, a task, a guide with a section, a kata; other sections are not practice', () => {
  const route = hash => { const r = load({ hash }).practiceRouteFromHash(); return r && { ...r }; };
  assert.deepEqual(route('#/practice'), { taskId: null, section: null });
  assert.deepEqual(route('#/practice/week/3'), { taskId: null, week: '3' });
  assert.deepEqual(route('#/practice/week'), { taskId: null, week: null });
  assert.deepEqual(route('#/practice/p-money'), { taskId: 'p-money', section: null });
  assert.deepEqual(route('#/practice/go-prep/asm'), { taskId: 'go-prep', section: 'asm' });
  assert.deepEqual(route('#/practice/track-channels/k2-5'), { taskId: 'track-channels', section: 'k2-5' });
  assert.equal(route('#/plan/w3'), null);
  const { PRACTICE, TRACKS } = load();
  assert.ok(![...PRACTICE.map(t => t.id), ...Object.keys(TRACKS)].includes('week'), '«week» in the address is taken by the filter');
});

test('the tab remembers a week or the whole list, a broken record means the whole list', () => {
  const remembered = saved => load({ saved }).practiceIndex.week;
  assert.equal(remembered('{"week":5}'), 5);
  assert.equal(remembered('{"week":"all"}'), 'all');
  for (const saved of [null, undefined, '{', 'null', '[3]', '5', '{"week":"5"}', '{"week":0}', `{"week":${WEEKS + 1}}`, '{"week":2.5}', '{}']) assert.equal(remembered(saved), 'all', String(saved));
});

test('the list of tracks does not repeat the word «Трек» and keeps names of packages as they are', () => {
  const { TRACKS, practiceTrackName } = load();
  assert.deepEqual(Object.values(TRACKS).map(practiceTrackName), ['Каналы и context', 'sync', 'Данные в Go', 'Docker для Go-сервиса']);
});

test('a browser drops the dot at the start of a file name: the note says how to give it back', () => {
  const { practiceDownloadNote } = load();
  assert.match(practiceDownloadNote('.dockerignore'), /без точки.*: mv dockerignore \.dockerignore$/);
  for (const name of ['Dockerfile', 'compose.yaml', 'main.go']) assert.equal(practiceDownloadNote(name), '', name);
});
