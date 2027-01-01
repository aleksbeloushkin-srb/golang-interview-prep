import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadContent, validateContent, changedContent, loadPlan, validatePlan, planTaskIds, removedPlanTasks, liquidHazards, loadPractice, validatePractice, validateAudio, speakableTexts, loadGuides, validateGuides, loadTracks, validateTracks, loadFlows, validateFlows, validateCardGuides, validateGuideRelated } from './check-content.mjs';
import { toSpeech, textHash } from './speech-text.mjs';

const current = loadContent(file => readFileSync(new URL('../' + file, import.meta.url), 'utf8'));

test('current repository data passes structural validation', () => {
  assert.deepEqual(validateContent(current), []);
});

const failures = [
  ['duplicate ID', d => { d.cards[1].id = d.cards[0].id; }, /duplicate ID/],
  ['missing collection', d => { delete d.quiz; }, /quiz: expected/],
  ['sparse row serialized as null', d => { d.cheatsheet.push(null); }, /cheatsheet: expected object/],
  ['broken card link', d => { d.quiz[0].cardIds = ['c999']; }, /unknown cards ID/],
  ['broken simulator link', d => { d.cards[0].simId = 'sim999'; }, /unknown simulators ID/],
  ['unknown extra diagram', d => { d.cards[0].extraSims = [{ simId: 'sim999', step: 1 }]; }, /extraSims needs another known diagram/],
  ['extra diagram step out of range', d => { d.cards[0].extraSims = [{ simId: 'sim9', step: 99 }]; }, /extraSims step 99 out of range/],
  ['correct answer out of range', d => { d.quiz[0].correct = d.quiz[0].options.length; }, /correct index/],
  ['non-integer correct answer', d => { d.quiz[0].correct = 1.5; }, /correct index/],
  ['missing options', d => { delete d.quiz[0].options; }, /invalid options/],
  ['empty translation', d => { d.cards.find(c => c.shortRU).shortRU = ''; }, /EN\/RU explanation/],
  ['too few anchors', d => { d.cards[0].anchorsEN = ['one', 'two']; }, /anchorsEN/],
  ['Java comparison without translation', d => { const c = d.cards.find(x => x.jvmEN); delete c.jvmRU; }, /Java comparison/],
  ['partial practice', d => { delete d.cards.find(c => c.practice).practice.promptRU; }, /promptRU/],
  ['null simulator step', d => { d.simulators[0].steps[0] = null; }, /expected object/],
  ['board without lanes', d => { d.simulators.flatMap(s => s.steps).find(s => s.board).board = [{ lanes: [] }]; }, /expected lanes/],
  ['board panel with neither lanes nor list', d => { d.simulators.flatMap(s => s.steps).find(s => s.board).board = [{ caption: 'x' }]; }, /expected lanes/],
  ['board slot item without id', d => { const b = d.simulators.flatMap(s => s.steps).find(s => s.board).board; (Array.isArray(b) ? b[0] : b).lanes[0].slots[0].items = [{ flag: 'x' }]; }, /expected label and items/],
  ['predict without board', d => { const st = d.simulators.flatMap(s => s.steps).find(s => !s.board); st.predict = { promptEN: 'x', promptRU: 'y' }; }, /predict requires a board/],
  ['predict without RU prompt', d => { const st = d.simulators.flatMap(s => s.steps).find(s => s.board); st.predict = { promptEN: 'x' }; }, /promptRU/],
  ['partial step answer', d => { delete d.simulators.flatMap(s => s.steps).find(s => s.check).check.answerEN; }, /answerEN/],
  ['step formula too long', d => { d.simulators.flatMap(s => s.steps).find(s => s.board).formula = 'x'.repeat(101); }, /formula must be/],
  ['step formula without board', d => { d.simulators.flatMap(s => s.steps).find(s => !s.board).formula = 'a → b'; }, /formula is shown inside the board/],
];
for (const [name, mutate, expected] of failures) {
  test('rejects ' + name, () => {
    const data = structuredClone(current);
    mutate(data);
    assert.match(validateContent(data).join('\n'), expected);
  });
}

test('diff reports updates, additions, removals and order changes', () => {
  const data = structuredClone(current);
  data.cards[0].shortEN += ' Updated.';
  const removed = data.quiz.pop().id;
  data.quiz.push({ ...data.quiz[0], id: 'q999' });
  data.simulators.reverse();
  data.cheatsheet[0].how += ' Updated.';
  const diff = changedContent(current, data);
  assert.deepEqual(diff.cards.changed, [data.cards[0].id]);
  assert.deepEqual(diff.quiz.changed, ['q999']);
  assert.deepEqual(diff.quiz.removed, [removed]);
  assert.equal(diff.simulators.orderChanged, true);
  assert.deepEqual(diff.simulators.changed, []);
  assert.equal(diff.cheatsheetChanged, true);
});

test('loader fails on invalid JavaScript rather than reporting success', () => {
  assert.throws(() => loadContent(() => 'const = invalid'));
});

const plan = loadPlan(file => readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
const practice = loadPractice(file => readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
const guides = loadGuides(file => readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
const tracks = loadTracks(file => readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
const flows = loadFlows(file => readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
const readFixture = file => { const url = new URL('../' + file, import.meta.url); return existsSync(url) ? readFileSync(url, 'utf8') : null; };

test('current plan passes structural validation against site data', () => {
  assert.ok(plan, 'data/plan.js should load');
  assert.deepEqual(validatePlan(plan, current, practice, guides, tracks), []);
});

test('plan: kata and block links need data/tracks.js', () => {
  const errors = validatePlan(plan, current, practice, guides).join('\n');
  assert.match(errors, /unknown site ID k2-5/);
  assert.match(errors, /unknown site ID k1\b/);
});

test('plan: guide links need data/guides.js', () => {
  assert.match(validatePlan(plan, current, practice).join('\n'), /unknown site ID g-/);
});

test('current guides pass validation', () => {
  assert.ok(guides && guides.guides['go-prep'], 'data/guides.js should load');
  assert.deepEqual(validateGuides(guides), []);
});

test('guide files are the go-prep fixture, byte for byte (module path <ник> → you)', () => {
  const sections = guides.guides['go-prep'].sections;
  const file = (section, name) => sections.find(s => s.id === section).files.find(f => f.name === name).code.replaceAll('<ник>', 'you');
  const fixture = path => readFileSync(new URL('../docs/verification/fixtures/go-prep/' + path, import.meta.url), 'utf8');
  for (const [section, name, path] of [
    ['setup', 'main.go', 'week1/hello/main.go'], ['setup', 'calc.go', 'week1/calc/calc.go'], ['setup', 'calc_test.go', 'week1/calc/calc_test.go'],
    ['asm', 'asm.go', 'week4/asm/asm.go'], ['asm', 'asm_test.go', 'week4/asm/asm_test.go'], ['asm', 'main.go', 'week4/cmd/sumdemo/main.go'],
    ['ci', 'ci.yml', 'ci.yml']
  ]) assert.equal(file(section, name), fixture(path), path);
});

test('the week 3 guides show their fixtures, byte for byte (module path <ник> → you)', () => {
  const file = (guide, section, name) => guides.guides[guide].sections.find(s => s.id === section).files.find(f => f.name === name).code.replaceAll('<ник>', 'you');
  const fixture = path => readFileSync(new URL('../docs/verification/fixtures/' + path, import.meta.url), 'utf8');
  for (const [guide, section, name, path] of [
    ['go-bits', 'code', 'bitops.go', 'go-prep/week3/bitops/bitops.go'], ['go-bits', 'code', 'example_test.go', 'go-prep/week3/bitops/example_test.go'],
    ['week3-reviews', 'code', 'review.go', 'review-week3/review/review.go'], ['week3-reviews', 'code', 'review_test.go', 'review-week3/review/review_test.go']
  ]) assert.equal(file(guide, section, name), fixture(path), path);
});

test('the testing guide files are fixtures, byte for byte (module path <ник> → you)', () => {
  const sections = guides.guides['go-testing'].sections;
  const file = (section, name) => sections.find(s => s.id === section).files.find(f => f.name === name).code.replaceAll('<ник>', 'you');
  const fixture = path => readFileSync(new URL('../docs/verification/' + path, import.meta.url), 'utf8');
  const calc = 'fixtures/go-prep/week1/calc/';
  for (const [section, name, path] of [
    ['table', 'div.go', calc + 'div.go'], ['table', 'div_test.go', calc + 'div_test.go'],
    ['subtests', 'clamp.go', calc + 'clamp.go'], ['subtests', 'clamp_test.go', calc + 'clamp_test.go'],
    ['kinds', 'example_test.go', calc + 'example_test.go'], ['kinds', 'bench_test.go', calc + 'bench_test.go'], ['kinds', 'fuzz_test.go', calc + 'fuzz_test.go'],
    ['withdraw', 'withdraw_test.go', 'v94/drill/withdraw_test.go']
  ]) assert.equal(file(section, name), fixture(path), path);
});

const guideFailures = [
  ['link to an unknown section', g => { g.links['g-go-prep-asm'].section = 'nope'; }, /guide link g-go-prep-asm/],
  ['step without an answer', g => { g.guides['go-prep'].sections.find(s => s.steps).steps[0].a = ''; }, /step needs cmd, expect, q, a/],
  ['duplicate section id', g => { const s = g.guides['go-prep'].sections; s[1].id = s[0].id; }, /unique lowercase id/],
  ['reference without https', g => { g.guides['go-prep'].sections.find(s => s.links).links[0].u = 'http://go.dev'; }, /https URL/],
  ['interview question without an answer', g => { g.guides['kafka-interview'].sections.find(s => s.qa).qa[0].en = ''; }, /qa needs q, ru and en/],
  ['list item with an open backtick', g => { g.guides.pilot.sections.find(s => s.list).list[0] = 'сумма `больше нуля'; }, /list needs texts with paired backticks/],
  ['empty criterion', g => { g.guides.pilot.sections.find(s => s.doneWhen).doneWhen = ' '; }, /doneWhen must be text/],
  ['hint without a title', g => { g.guides.pilot.sections.find(s => s.hints).hints[0].title = ''; }, /hint needs a title and text/],
  ['hint with an open backtick', g => { g.guides.pilot.sections.find(s => s.hints).hints[0].text += '`'; }, /hint needs a title and text/],
  ['week that is not a number', g => { g.guides.pilot.week = '11'; }, /week must be a week number/],
];
for (const [name, mutate, expected] of guideFailures) {
  test('guides: rejects ' + name, () => {
    const data = structuredClone(guides);
    mutate(data);
    assert.match(validateGuides(data).join('\n'), expected);
  });
}

test('current diagrams pass validation; every card guide link is known', () => {
  assert.ok(flows && flows.order && flows.chain, 'data/flows.js should load');
  assert.deepEqual(validateFlows(flows, guides), []);
  assert.deepEqual(validateCardGuides(current.cards, guides), []);
  assert.ok(current.cards.some(c => c.guideLinks), 'some card should link to a diagram');
});

test('data/flows.js is what its generator writes, and the code on the diagrams is in the Go fixture', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../docs/verification/v109/flows.mjs', import.meta.url)), '--check'], { stdio: 'pipe' });
});

const chainData = f => f.chain.examples[0].variants[0];
const flowFailures = [
  ['guide with an unknown diagram', (f, g) => { g.guides.iterators.sections[0].flows = ['nope']; }, /unknown diagram nope/],
  ['diagram shown in two sections', (f, g) => { g.guides.iterators.sections.find(s => s.id === 'std').flows.push('order'); }, /diagram order is already used/],
  ['diagram no section shows', (f, g) => { delete g.guides.iterators.sections.find(s => s.id === 'pull').flows; }, /flow pull: no guide section shows it/],
  ['unpaired backtick in a caption', f => { f.order.variants[0][0].cap += ' `yield'; }, /flow order, variant 1, step 1: cap must be text/],
  ['unpaired bold in the hook', f => { f.pull.hook += ' **'; }, /flow pull: needs .* hook with paired marks/],
  ['highlight of an unknown line', f => { f.order.variants[0][1].hot = ['nope']; }, /hot line nope/],
  ['value flying to an unknown line', f => { f.pull.variants[0].find(s => s.fly).fly[1] = 'nope'; }, /fly line nope/],
  ['line missing only from the loop written by hand', f => { f.order.right.raw = f.order.right.raw.filter(l => l[0] !== 'ok'); }, /flow order, .* fly line ok is not in the code of every view/],
  ['duplicate line ID in a panel', f => { f.defer.left.lines[1][0] = f.defer.left.lines[0][0]; }, /flow defer: code lines need IDs, unique/],
  ['question on the last step', f => { f.lines.variants[0].at(-1).ask = true; }, /ask must be true and needs a next step/],
  ['unknown tone', f => { f.broken.variants[0].at(-1).tone = 'red'; }, /unknown tone red/],
  ['button between variants without variants', f => { f.order.next = '↻'; }, /flow order: next is the button/],
  ['toggle without a second variant', f => { f.chain.examples[0].variants.pop(); }, /second variant is what the toggle/],
  ['history row that its step does not show', f => { chainData(f).rows.at(-1).step = 0; }, /row \d+: needs neighbour lanes, text and a step that shows it/],
  ['history that goes back', f => { chainData(f).steps[3].rows = 0; }, /step 4: rows must not go back/],
  ['answer that goes down', f => { const s = chainData(f).steps.find(x => x.move === 'up'); [s.a, s.b] = [s.b, s.a]; }, /up needs a lane/],
  ['three lanes instead of four', f => { f.chain.examples[1].lanes.pop(); }, /needs a tab and 4 lanes/],
  ['unknown type', f => { f.keys.type = 'board'; }, /flow keys: unknown type board/],
  ['step without English', f => { delete f['chan-hand'].variants[0].steps[2].en; }, /flow chan-hand, variant 1, step 3: needs the same layers in English/],
  ['second layer only in Russian', f => { delete f['pool-gc'].variants[0].steps[1].enDeep; }, /flow pool-gc, .* needs the same layers in English/],
  ['answer that is too long to say', f => { f['wg-wait'].talk.en += ' and so on'.repeat(20); }, /flow wg-wait: needs hookEn and talk/],
  ['question that shows the answer', f => { f['chan-hand'].variants[0].steps.find(s => s.ask).deep = 'gopark'; }, /flow chan-hand, .* the question must not show the answer/],
  ['unpaired mark in the second layer', f => { f['chan-hand'].variants[0].steps[0].deep += ' `'; }, /flow chan-hand, variant 1, step 1: deep must be text/],
  ['line ID shared by both goroutines', f => { const [a, b] = f['mutex-lock'].variants[0].lanes; b.lines[0][0] = a.lines[0][0]; }, /flow mutex-lock, variant 1: needs two lanes .* IDs unique/],
  ['unknown state of a goroutine', f => { f['mutex-lock'].variants[0].steps[3].lanes[1].state = 'asleep'; }, /step 4: every lane needs a known state/],
  ['highlight of a line of another variant', f => { f['mutex-forgot'].variants[0].steps[0].lanes[0].hot = ['df']; }, /flow mutex-forgot, variant 1, step 1: unknown hot line df/],
  ['cell that the box does not have', f => { f['chan-buffer'].variants[0].steps[0].cells.push('🍕'); }, /flow chan-buffer, .* cells must fill the box/],
  ['value flying to a lane without a cell', f => { f['wg-wait'].variants[0].steps[0].fly = ['add', 'b', '1']; }, /flow wg-wait, .* fly must be/],
  ['queue that the box does not have', f => { f['rw-queue'].variants[0].steps[0].queues.pop(); }, /queues must match the box/],
  ['variants without tabs', f => { delete f['wg-late'].variants[1].tab; }, /flow wg-late: needs variants; a tab names/],
  ['box without cells and without words instead', f => { delete f['chan-hand'].box.none; }, /flow chan-hand: box needs code/],
  ['lab with an unknown model', f => { f['mutex-lab'].model = 'semaphore'; }, /flow mutex-lab: unknown model semaphore/],
  ['lab goal nobody can reach', f => { f['rw-lab'].goals[0].events = []; }, /flow rw-lab: goals need text and events/],
  ['context without a parent', f => { f['ctx-lab'].nodes[2].parent = 'nope'; }, /flow ctx-lab: nodes need/],
];
for (const [name, mutate, expected] of flowFailures) {
  test('flows: rejects ' + name, () => {
    const data = structuredClone(flows), pages = structuredClone(guides);
    mutate(data, pages);
    assert.match(validateFlows(data, pages).join('\n'), expected);
  });
}

test('guides: «Проверь себя» leads to existing cards, quiz questions and tasks', () => {
  const data = { cards: [{ id: 'c1' }], quiz: [{ id: 'q1' }] }, section = (more) => ({ guides: { g: { sections: [{ id: 's', ...more }] } } });
  assert.deepEqual(validateGuideRelated(section({ related: ['c1', 'q1', 'p-x'], kotlin: '`a`' }), data, [{ id: 'p-x' }]), []);
  assert.match(validateGuideRelated(section({ related: ['c2'] }), data, []).join(), /unknown related item c2/);
  assert.match(validateGuideRelated(section({ related: [] }), data, []).join(), /must be a non-empty list/);
  assert.match(validateGuideRelated(section({ kotlin: 'an open `tick' }), data, []).join(), /paired backticks/);
});

test('cards: rejects an unknown guide link and an empty list', () => {
  assert.deepEqual(validateCardGuides([{ id: 'c1', guideLinks: ['g-nope'] }, { id: 'c2', guideLinks: [] }, { id: 'c3' }], guides),
    ['c1: unknown guide link g-nope', 'c2: guideLinks must be a non-empty list']);
});

test('plan: practice links need data/practice.js', () => {
  assert.match(validatePlan(plan, current).join('\n'), /unknown site ID p-/);
});

test('current practice tasks pass validation and match their Go fixtures', () => {
  assert.ok(practice, 'data/practice.js should load');
  assert.deepEqual(validatePractice(practice, current, plan, readFixture, tracks), []);
});

test('practice: katas need data/tracks.js', () => {
  assert.match(validatePractice(practice, current, plan, readFixture).join('\n'), /katas must list known track steps/);
});

test('current tracks pass validation; review code is part of its fixture', () => {
  assert.ok(tracks && tracks['track-channels'], 'data/tracks.js should load');
  assert.deepEqual(validateTracks(tracks, current, practice, plan, readFixture, guides), []);
});

const trackStep = (t, id) => t['track-channels'].blocks.flatMap(b => b.steps).find(s => s.id === id);
const trackFailures = [
  ['step ID outside its block', t => { trackStep(t, 'k2-5').id = 'k3-50'; }, /start with its block \(k2-\)/],
  ['duplicate step ID', t => { trackStep(t, 'k2-7').id = 'k2-5'; }, /must be unique/],
  ['unknown site link', t => { trackStep(t, 'k2-5').links = ['p-nope']; }, /unknown site ID p-nope/],
  ['step neither in the plan nor with a reserve', t => { delete trackStep(t, 'k1-2').whenRU; }, /k1-2: needs either a plan task/],
  ['step in the plan and with a reserve', t => { trackStep(t, 'k2-5').whenRU = 'резерв'; }, /k2-5: needs either a plan task/],
  ['review code changed after verification', t => { trackStep(t, 'k3-7').review[0].code += '\n// edited'; }, /review code "Or-done" is not part of/],
  ['unpaired backtick', t => { trackStep(t, 'k2-2').doneWhen += ' `ctx'; }, /doneWhen must be text with paired backticks/],
  ['reference without https', t => { t['track-channels'].blocks[0].refs[0].u = 'http://go.dev'; }, /https URL/],
  ['link to an unknown guide page', t => { trackStep(t, 'k2-5').links = ['g-nope']; }, /unknown site ID g-nope/],
  ['block ID not k<N>, s<N>, d<N> or f<N>', t => { t['track-channels'].blocks[0].id = 'b1'; }, /unique k<N>, s<N>, d<N> or f<N> id/],
];
for (const [name, mutate, expected] of trackFailures) {
  test('tracks: rejects ' + name, () => {
    const data = structuredClone(tracks);
    mutate(data);
    assert.match(validateTracks(data, current, practice, plan, readFixture, guides).join('\n'), expected);
  });
}

const practiceFailures = [
  ['bad ID', p => { p[0].id = 'workerpool'; }, /start with p-/],
  ['duplicate ID', p => { p[1].id = p[0].id; }, /must be unique/],
  ['unknown plan task', p => { p[0].planTasks = ['w99-mon-1']; }, /unknown plan task w99-mon-1/],
  ['unknown site link', p => { p[0].links = ['c999']; }, /unknown site ID c999/],
  ['contract translations of different length', p => { p[0].contractEN.pop(); }, /differ in length/],
  ['solution that differs from the fixture', p => { p[0].files.solution.code += '\n// edited'; }, /files.solution differs/],
  ['missing fixture file', p => { p[0].fixture = 'docs/verification/fixtures/practice/nope'; }, /fixture file .* is missing/],
  ['empty setup command', p => { p[0].setup = ['']; }, /setup must be a non-empty list/],
  ['extra commands that are not a list', p => { p[0].extraRun = 'go build'; }, /extraRun must be a non-empty list/],
  ['two invariants instead of three', p => { p[0].invariantsRU = ['a', 'b']; }, /invariantsRU must be exactly 3/],
];
for (const [name, mutate, expected] of practiceFailures) {
  test('practice: rejects ' + name, () => {
    const data = structuredClone(practice);
    mutate(data);
    assert.match(validatePractice(data, current, plan, readFixture, tracks).join('\n'), expected);
  });
}

test('missing plan file is optional for older commits', () => {
  assert.equal(loadPlan(() => { throw Error('not in commit'); }), null);
});

const firstTask = p => p.weeks[0].days[0].tasks[0];
const planFailures = [
  ['duplicate task ID', p => { p.weeks[0].days[0].tasks[1].id = firstTask(p).id; }, /duplicate task ID/],
  ['unknown site link', p => { firstTask(p).links = ['c999']; }, /unknown site ID c999/],
  ['unknown quiz link', p => { firstTask(p).links = ['q999']; }, /unknown site ID q999/],
  ['non-https reference', p => { firstTask(p).refs = [{ t: 'x', u: 'http://example.com' }]; }, /https URL/],
  ['unknown LeetCode entry', p => { firstTask(p).lc = 99999; }, /unknown LeetCode/],
  ['unknown talk', p => { firstTask(p).talk = 'nope'; }, /unknown talk/],
  ['acceptance for unknown task', p => { p.acceptance['w99-mon-1'] = { accept: 'x' }; }, /unknown task ID w99-mon-1/],
  ['empty acceptance text', p => { p.acceptance[firstTask(p).id] = { accept: ' ' }; }, /missing accept/],
  ['missing weeks', p => { delete p.weeks; }, /PLAN.weeks/],
  ['model answer for unknown task', p => { p.modelAnswers['w99-mon-1'] = { hook: 'x', en: 'y' }; }, /modelAnswers: unknown task ID w99-mon-1/],
  ['model answer without English text', p => { p.modelAnswers[Object.keys(p.modelAnswers)[0]].en = ''; }, /missing\/empty en/],
  ['renaming to a task that does not exist', p => { p.renamedTaskIds = { 'w1-mon-9': 'w99-mon-1' }; }, /renamedTaskIds: w1-mon-9 → w99-mon-1/],
  ['renaming a task to itself', p => { const id = firstTask(p).id; p.renamedTaskIds = { [id]: id }; }, /renamedTaskIds/],
];
for (const [name, mutate, expected] of planFailures) {
  test('plan: rejects ' + name, () => {
    const data = structuredClone(plan);
    mutate(data);
    assert.match(validatePlan(data, current, practice, guides, tracks).join('\n'), expected);
  });
}

test('plan: a removed task ID is an error unless the renumbering declares it', () => {
  const base = structuredClone(plan);
  const next = structuredClone(plan);
  const task = firstTask(next);
  const old = task.id;
  task.id = 'w99-mon-1';
  delete next.renamedTaskIds;
  assert.deepEqual(removedPlanTasks(base, next), { removed: [old], renamed: [] });
  next.renamedTaskIds = { [old]: 'w99-mon-1' };
  assert.deepEqual(removedPlanTasks(base, next), { removed: [], renamed: [old] });
  assert.deepEqual(validatePlan(next, current, practice, guides, tracks).filter(e => /renamedTaskIds/.test(e)), []);
});

test('plan task IDs are listed in order for progress-compatibility checks', () => {
  const ids = planTaskIds(plan);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids[0], firstTask(plan).id);
});

test('markdown: Liquid hazards are reported outside raw blocks only', () => {
  const files = [
    { name: 'a.md', text: 'Go:\n```go\nps := []P{{1}, {2}}\n```' },
    { name: 'b.md', text: '<!-- {% raw %} -->\nps := []P{{1}, {2}}\n<!-- {% endraw %} -->' },
    { name: 'c.md', text: 'inline {% raw %}{{x}}{% endraw %} then {{y}}' },
    { name: 'd.md', text: 'plain text with { braces }' },
  ];
  assert.deepEqual(liquidHazards(files), ['a.md:3', 'c.md:1']);
});

test('speech text reads Go code the way people say it', () => {
  assert.equal(toSpeech('Wrap with fmt.Errorf and %w.'), 'Wrap with F-M-T dot Error-f and percent w.');
  assert.equal(toSpeech('a sentinel like io.EOF, errors.Join (Go 1.20) combines'), 'a sentinel like I-O dot E-O-F, errors dot Join, Go one 20, combines');
  assert.equal(toSpeech('Go rewrites c.Set() to (&c).Set() when'), 'Go rewrites c dot Set to address of c dot Set when');
  assert.equal(toSpeech('returns a nil *MyError, err != nil'), 'returns a nil pointer to My Error, err not equal to nil');
  assert.equal(toSpeech('0, false, "", nil; -5 is "-0.05 EUR"'), '0, false, empty string, nil; minus 5 is minus 0.05 euros');
  assert.equal(toSpeech('like Kotlin’s T?: any pointer'), "like Kotlin's nullable T: any pointer");
  assert.equal(toSpeech('First sentence. Second one.'), 'First sentence. Second one.');
  assert.equal(toSpeech('an element of map[K]Counter or map[string]*Counter'), 'an element of map of K to Counter or map of string to pointer to Counter');
  assert.equal(toSpeech('O(n) time, O(1) memory; Len is O(number of words).'), 'O of n time, O of 1 memory; Len is O of number of words.');
  assert.equal(toSpeech('up to 2^31 − 1'), 'up to 2^31 minus 1');
});

test('speakable texts include trainer steps, follow-up and quiz answers', () => {
  const plan = { talkSteps: [{ id: 'clarify' }, { id: 'edge' }], talks: { t1: { clarify: 'C', edge: ' ', followUp: 'F' } } };
  const texts = speakableTexts({ cards: [], quiz: [{ id: 'q1', speechEN: 'Q' }, { id: 'q2' }] }, plan, []);
  assert.deepEqual(texts, { 'talk:t1:clarify': 'C', 'talk:t1:followUp': 'F', 'quiz:q1': 'Q' });
});

test('audio manifest: files must exist, stale entries are counted, unknown keys rejected', () => {
  const manifest = { voices: { michael: {}, heart: {} }, items: {
    'card:c1:short': { hash: textHash('A'), michael: 'audio/en/a-michael-1.mp3', heart: 'audio/en/a-heart-1.mp3' },
    'card:c2:short': { hash: textHash('old'), michael: 'audio/en/b-michael-1.mp3', heart: 'audio/en/b-heart-1.mp3' },
    'card:c9:short': { hash: textHash('X'), michael: 'audio/en/c-michael-1.mp3', heart: 'audio/en/missing.mp3' }
  } };
  const files = new Set(['audio/en/a-michael-1.mp3', 'audio/en/a-heart-1.mp3', 'audio/en/b-michael-1.mp3', 'audio/en/b-heart-1.mp3', 'audio/en/c-michael-1.mp3']);
  const r = validateAudio(manifest, { 'card:c1:short': 'A', 'card:c2:short': 'new' }, f => files.has(f));
  assert.equal(r.stale, 1);
  assert.deepEqual(r.errors, ['audio card:c9:short: missing audio/en/missing.mp3', 'audio card:c9:short: no such text']);
});
