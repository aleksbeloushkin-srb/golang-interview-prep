import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createContext, runInContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { textHash } from './speech-text.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dataFiles = ['data/cards.js', 'data/quiz.js', 'data/simulators.js'];
const planFile = 'data/plan.js';
const practiceFile = 'data/practice.js';
const guidesFile = 'data/guides.js';
const tracksFile = 'data/tracks.js';
const flowsFile = 'data/flows.js';

// Only evaluate trusted repository data. VM isolation is not a security boundary.
export function loadContent(read) {
  const context = createContext({});
  for (const file of dataFiles) runInContext(read(file), context, { filename: file, timeout: 1000 });
  return JSON.parse(runInContext('JSON.stringify({cards:CARDS, quiz:QUIZ_QUESTIONS, simulators:SIMULATORS, cheatsheet:CHEATSHEET_ROWS})', context, { timeout: 1000 }));
}

// data/plan.js is optional: older commits do not have it. Returns null when absent.
export function loadPlan(read) {
  let source;
  try { source = read(planFile); } catch { return null; }
  const context = createContext({});
  runInContext(source, context, { filename: planFile, timeout: 1000 });
  return JSON.parse(runInContext('JSON.stringify(PLAN)', context, { timeout: 1000 }));
}

// data/practice.js is optional as well. Returns null when absent.
export function loadPractice(read) {
  let source;
  try { source = read(practiceFile); } catch { return null; }
  const context = createContext({});
  runInContext(source, context, { filename: practiceFile, timeout: 1000 });
  return JSON.parse(runInContext('JSON.stringify(PRACTICE)', context, { timeout: 1000 }));
}

// data/guides.js — справочные страницы практикума и ссылки на них из плана ("g-…"). Optional.
export function loadGuides(read) {
  let source;
  try { source = read(guidesFile); } catch { return null; }
  const context = createContext({});
  runInContext(source, context, { filename: guidesFile, timeout: 1000 });
  return JSON.parse(runInContext('JSON.stringify({ guides: GUIDES, links: GUIDE_LINKS })', context, { timeout: 1000 }));
}

// data/tracks.js — треки практикума: каты по блокам; план ссылается на кату ("k2-5") или блок ("k2"). Optional.
export function loadTracks(read) {
  let source;
  try { source = read(tracksFile); } catch { return null; }
  const context = createContext({});
  runInContext(source, context, { filename: tracksFile, timeout: 1000 });
  return JSON.parse(runInContext('JSON.stringify(TRACKS)', context, { timeout: 1000 }));
}

// data/flows.js — наглядные схемы по шагам: раздел справки ссылается на них полем flows. Optional.
export function loadFlows(read) {
  let source;
  try { source = read(flowsFile); } catch { return null; }
  const context = createContext({});
  runInContext(source, context, { filename: flowsFile, timeout: 1000 });
  return JSON.parse(runInContext('JSON.stringify(FLOWS)', context, { timeout: 1000 }));
}

// Step and block IDs of all tracks: what plan and practice may link to.
export function trackIds(tracks) {
  const steps = new Set(), blocks = new Set();
  for (const track of Object.values(tracks || {})) {
    for (const block of track?.blocks || []) {
      blocks.add(block?.id);
      for (const step of block?.steps || []) steps.add(step?.id);
    }
  }
  return { steps, blocks };
}

// A kata is described once, here. Every step is either linked from a plan day or names its reserve
// (whenRU), never both; review code must be a verbatim part of the verified fixture.
export function validateTracks(tracks, data, practice, plan, readFixture, guides = null) {
  const errors = [];
  if (!tracks) return errors;
  const require = (condition, message) => { if (!condition) errors.push(message); };
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const balanced = value => (value.match(/`/g) || []).length % 2 === 0;
  // A step links site material: cards, quiz, diagrams, practice tasks and guide pages (g-…).
  const site = new Set([...[...data.cards, ...data.quiz, ...data.simulators, ...(practice || [])].map(item => item?.id), ...Object.keys(guides?.links || {})]);
  const planLinks = new Set((plan?.weeks || []).flatMap(w => (w?.days || []).flatMap(d => (d?.tasks || []).flatMap(t => t?.links || []))));
  const stepIds = new Set(), blockIds = new Set();
  for (const [id, track] of Object.entries(tracks)) {
    require(/^track-[a-z0-9-]+$/.test(id) && text(track?.title) && Array.isArray(track?.intro) && track.intro.every(text) && Array.isArray(track?.blocks) && track.blocks.length, `track ${id}: needs a track-… id, title, intro and blocks`);
    for (const key of ['rules', 'versions']) {
      require(Array.isArray(track?.[key]) && track[key].every(row => Array.isArray(row) && row.length === 2 && row.every(text) && row.every(balanced)), `track ${id}: ${key} must be [term, text] pairs`);
    }
    if (track?.versionsTitle !== undefined) require(text(track.versionsTitle), `track ${id}: versionsTitle must be text`);
    // Review code is a verbatim part of a verified fixture: one file, or several (a list).
    const fixtures = track?.reviewFixture && readFixture ? [track.reviewFixture].flat().map(readFixture) : null;
    for (const block of track?.blocks || []) {
      require(/^[ksdf]\d+$/.test(block?.id || '') && !blockIds.has(block.id) && text(block?.title) && Array.isArray(block?.steps) && block.steps.length, `track ${id}: block ${block?.id} needs a unique k<N>, s<N>, d<N> or f<N> id, title and steps`);
      blockIds.add(block?.id);
      for (const ref of block?.refs || []) require(text(ref?.t) && /^https:\/\//.test(ref?.u || ''), `track ${id}/${block?.id}: reference needs title and https URL`);
      for (const step of block?.steps || []) {
        const label = `track ${id}/${step?.id}`;
        require(typeof step?.id === 'string' && step.id.startsWith(`${block?.id}-`) && /^[ksdf]\d+-[a-z0-9]+$/.test(step.id) && !stepIds.has(step.id), `${label}: ID must be unique and start with its block (${block?.id}-)`);
        stepIds.add(step?.id);
        for (const key of ['label', 'title', 'doneWhen']) require(text(step?.[key]), `${label}: missing/empty ${key}`);
        for (const key of ['title', 'doneWhen', 'variation', 'whenRU', 'sayEN']) if (step?.[key] !== undefined) require(text(step[key]) && balanced(step[key]), `${label}: ${key} must be text with paired backticks`);
        if (step?.minutes !== undefined) require(Number.isInteger(step.minutes) && step.minutes > 0, `${label}: minutes must be a positive integer`);
        for (const key of ['oral', 'optional']) if (step?.[key] !== undefined) require(typeof step[key] === 'boolean', `${label}: ${key} must be boolean`);
        for (const link of step?.links || []) require(site.has(link), `${label}: unknown site ID ${link}`);
        // Names of rules are checked against js/dockerfile-check.js by scripts/dockerfile-check.test.mjs.
        if (step?.dockerfile !== undefined) require(Array.isArray(step.dockerfile) && step.dockerfile.length && step.dockerfile.every(text), `${label}: dockerfile must list rules`);
        for (const ref of step?.refs || []) require(text(ref?.t) && /^https:\/\//.test(ref?.u || ''), `${label}: reference needs title and https URL`);
        if (plan) require(planLinks.has(step?.id) !== text(step?.whenRU), `${label}: needs either a plan task that links it or whenRU, not both`);
        for (const item of step?.review || []) {
          require(['title', 'question', 'answer', 'code'].every(k => text(item?.[k])) && balanced(item.question) && balanced(item.answer), `${label}: review needs title, question, answer and code`);
          if (readFixture) require(fixtures !== null && text(item?.code) && fixtures.some(f => f !== null && f.includes(item.code)), `${label}: review code "${item?.title}" is not part of ${[track?.reviewFixture].flat().join(', ')}`);
        }
      }
    }
  }
  return errors;
}

export function validateGuides(guides) {
  const errors = [];
  if (!guides) return errors;
  const require = (condition, message) => { if (!condition) errors.push(message); };
  const text = value => typeof value === 'string' && value.trim().length > 0;
  for (const [id, guide] of Object.entries(guides.guides || {})) {
    require(text(guide?.title) && Array.isArray(guide?.intro) && Array.isArray(guide?.sections) && guide.sections.length, `guide ${id}: needs title, intro and sections`);
    const ids = new Set();
    for (const section of guide?.sections || []) {
      require(text(section?.id) && /^[a-z0-9-]+$/.test(section.id) && !ids.has(section.id) && text(section?.title), `guide ${id}: section needs a unique lowercase id and a title`);
      ids.add(section?.id);
      for (const step of section?.steps || []) require(['cmd', 'expect', 'q', 'a'].every(k => text(step?.[k])), `guide ${id}/${section?.id}: step needs cmd, expect, q, a`);
      for (const file of [...(section?.files || []), ...(section?.solution || [])]) require(text(file?.name) && text(file?.code), `guide ${id}/${section?.id}: file needs name and code`);
      for (const row of section?.rows || []) require(text(row?.cmd) && text(row?.what), `guide ${id}/${section?.id}: row needs cmd and what`);
      for (const item of section?.qa || []) require(['q', 'ru', 'en'].every(k => text(item?.[k])), `guide ${id}/${section?.id}: qa needs q, ru and en`);
      for (const link of section?.links || []) require(text(link?.t) && /^https:\/\//.test(link?.u || ''), `guide ${id}/${section?.id}: link needs title and https URL`);
      // A kata done in another repository: a criterion, a list and hints that open one by one.
      const inline = value => text(value) && value.split('`').length % 2 === 1;
      if (section?.list !== undefined) require(Array.isArray(section.list) && section.list.length && section.list.every(inline), `guide ${id}/${section?.id}: list needs texts with paired backticks`);
      if (section?.doneWhen !== undefined) require(inline(section.doneWhen), `guide ${id}/${section?.id}: doneWhen must be text with paired backticks`);
      for (const hint of section?.hints || []) require(text(hint?.title) && inline(hint?.text), `guide ${id}/${section?.id}: hint needs a title and text with paired backticks`);
    }
    if (guide?.week !== undefined) require(Number.isInteger(guide.week) && guide.week > 0, `guide ${id}: week must be a week number`);
  }
  for (const [id, link] of Object.entries(guides.links || {})) {
    const guide = guides.guides?.[link?.guide];
    require(/^g-[a-z0-9-]+$/.test(id) && guide && text(link?.label) && (link.section === null || guide.sections.some(s => s.id === link.section)), `guide link ${id}: unknown guide or section`);
  }
  return errors;
}

// js/flows.js draws what the data says and looks lines up by ID, so a wrong ID breaks the page on that step.
// Every diagram belongs to exactly one guide section: its block has the page-wide id flow-<id>.
export function validateFlows(flows, guides) {
  const errors = [];
  const require = (condition, message) => { if (!condition) errors.push(message); };
  const text = value => typeof value === 'string' && value.trim().length > 0;
  // `code` and **bold** are the only markup; an unpaired mark is shown to the reader as is.
  const marked = value => text(value) && (value.match(/`/g) || []).length % 2 === 0 && (value.replace(/`[^`]*`/g, '').match(/\*\*/g) || []).length % 2 === 0;
  const lane = value => Number.isInteger(value) && value >= 0 && value <= 3;
  const tones = [undefined, 'now', 'go', 'stop'];
  const used = Object.entries(guides?.guides || {}).flatMap(([guide, g]) => (g?.sections || []).flatMap(s => (s?.flows || []).map(id => ({ id, label: `guide ${guide}/${s.id}` }))));
  used.forEach(({ id, label }, i) => {
    require(flows?.[id], `${label}: unknown diagram ${id}`);
    require(used.findIndex(u => u.id === id) === i, `${label}: diagram ${id} is already used in another section`);
  });
  for (const [id, flow] of Object.entries(flows || {})) {
    require(/^[a-z0-9-]+$/.test(id) && text(flow?.title) && marked(flow?.about) && marked(flow?.hook), `flow ${id}: needs a lowercase id, title, about and hook with paired marks`);
    require(used.some(u => u.id === id), `flow ${id}: no guide section shows it`);
    if (flow?.type !== 'lab') {
      // The answer to say aloud follows docs/ANSWER_STYLE_RU.md; a diagram is told a little longer than a card.
      const words = (flow?.talk?.en || '').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
      require(marked(flow?.hookEn) && text(flow.talk?.q) && words >= 60 && words <= 120 && flow.talk.keys?.length >= 3 && flow.talk.keys.length <= 5 && flow.talk.keys.every(text), `flow ${id}: needs hookEn and talk with a question, an answer of 60–120 words and 3–5 keys`);
    }
    const caption = (step, label, last) => {
      require(marked(step?.cap), `${label}: cap must be text with paired marks`);
      require(marked(step?.en) && (step.deep === undefined) === (step.enDeep === undefined) && (step.enDeep === undefined || marked(step.enDeep)), `${label}: needs the same layers in English, with paired marks`);
      require(tones.includes(step?.tone), `${label}: unknown tone ${step?.tone}`);
      // «Угадай» stops the autoplay; the next step holds the answer.
      if (step?.ask !== undefined) require(step.ask === true && !last, `${label}: ask must be true and needs a next step with the answer`);
    };
    // The thing two goroutines share: cells in the middle, a label under each cell or a line instead of the cells.
    const shelf = (box, label, sizes) => {
      require(text(box?.title) && ['src', 'filter', 'map', 'code'].includes(box?.role) && Array.isArray(box?.queues) && box.queues.length <= 2 && box.queues.every(text), `${label}: box needs a title, a known role and at most two queues`);
      if (!sizes) require(text(box?.code) && Number.isInteger(box?.cells) && box.cells >= 0 && box.cells <= 4 && (box.cells > 0 || text(box.none)) && (!box.labels || box.labels.length === box.cells), `${label}: box needs code, up to 4 cells with a label each, or text instead of them`);
    };
    if (flow?.type === 'pair') {
      const ids = lines => (Array.isArray(lines) ? lines : []).map(line => line?.[0]);
      const left = ids(flow.left?.lines), views = [flow.right?.lines, ...(flow.right?.raw ? [flow.right.raw] : [])].map(ids);
      for (const right of views) require(left.length && right.length && [...left, ...right].every(text) && new Set(left).size === left.length && new Set(right).size === right.length, `flow ${id}: code lines need IDs, unique within a panel`);
      const known = line => views.every(right => left.includes(line) || right.includes(line));
      if (flow.right?.raw) require(text(flow.right.rawTitle), `flow ${id}: raw needs rawTitle`);
      if (flow.right?.frame) require(flow.right.frame.length === 2 && views.every(right => right.includes(flow.right.frame[0]) && right.indexOf(flow.right.frame[0]) <= right.indexOf(flow.right.frame[1])), `flow ${id}: frame must be [first, last] line IDs of the right panel`);
      const variants = Array.isArray(flow.variants) ? flow.variants : [];
      require(variants.length && variants.every(steps => Array.isArray(steps) && steps.length > 1), `flow ${id}: needs variants with steps`);
      require((variants.length > 1) === text(flow.next), `flow ${id}: next is the button between variants, needed only when there are several`);
      variants.forEach((steps, v) => steps.forEach((step, i) => {
        const label = `flow ${id}, variant ${v + 1}, step ${i + 1}`;
        caption(step, label, i === steps.length - 1);
        require(['left', 'right'].includes(step?.on), `${label}: on must be left or right`);
        require(Array.isArray(step?.hot) && step.hot.length, `${label}: hot must list lines`);
        for (const line of step?.hot || []) require(known(line), `${label}: hot line ${line} is not in the code of every view`);
        if (step?.fly) {
          require(step.fly.length === 3 && text(step.fly[2]), `${label}: fly must be [from, to, text]`);
          for (const line of step.fly.slice(0, 2)) require(known(line), `${label}: fly line ${line} is not in the code of every view`);
        }
        require(Array.isArray(step?.vars) && step.vars.every(slot => text(slot?.label) && Array.isArray(slot?.items) && slot.items.every(item => text(item?.[0]) && [undefined, 'cur', 'gone'].includes(item[1]))), `${label}: vars need a label and items`);
      }));
    } else if (flow?.type === 'chain') {
      require(Array.isArray(flow.examples) && flow.examples.length, `flow ${id}: chain needs examples`);
      for (const example of flow.examples || []) {
        const where = `flow ${id}, ${example?.tab}`;
        require(text(example?.tab) && example.lanes?.length === 4 && example.lanes.every(l => l?.length === 2 && l.every(text)), `${where}: needs a tab and 4 lanes [title, short title]`);
        require(Array.isArray(example?.code) && example.code.every(l => ['', 'src', 'filter', 'map', 'code', 'limit'].includes(l?.[0])), `${where}: code lines need a known role`);
        require((example?.variants?.length === 2) === text(example?.toggle) && [1, 2].includes(example?.variants?.length), `${where}: the second variant is what the toggle switches to`);
        (example?.variants || []).forEach((data, v) => {
          const rows = data?.rows || [], steps = data?.steps || [], label = `${where}, variant ${v + 1}`;
          require(steps.length > 1 && rows.length && data?.groups?.length, `${label}: needs steps, rows and groups`);
          // A row of the history jumps to its step, and by that step the row must already be visible.
          rows.forEach((r, i) => require(lane(r?.a) && lane(r?.b) && Math.abs(r.a - r.b) === 1 && text(r.text) && steps[r.step]?.rows > i, `${label}, row ${i + 1}: needs neighbour lanes, text and a step that shows it`));
          for (const g of data?.groups || []) require(Number.isInteger(g?.from) && g.to >= g.from && ['drop', 'pass', 'stop'].includes(g.type), `${label}: group needs from ≤ to and a type`);
          steps.forEach((step, i) => {
            const at = `${label}, step ${i + 1}`;
            caption(step, at, i === steps.length - 1);
            require(Array.isArray(step?.at) && step.at.length && step.at.every(lane) && text(step.state), `${at}: needs active lanes and state`);
            require(step?.rows >= (steps[i - 1]?.rows || 0) && step.rows <= rows.length, `${at}: rows must not go back or exceed the history`);
            require(step?.read >= 0 && step.read <= example.items?.length, `${at}: read is out of range`);
            if (step?.move === 'down') require(lane(step.a) && step.a < 3 && text(step.text), `${at}: down needs a lane above the last and text`);
            else if (step?.move === 'up') require(lane(step.a) && lane(step.b) && step.b < step.a && text(step.text), `${at}: up needs a lane, a lane above it and text`);
            else if (step?.move === 'drop') require(text(step.text) && text(step.answer), `${at}: drop needs text and answer`);
            else require(step?.move === undefined, `${at}: unknown move ${step?.move}`);
          });
        });
      }
    } else if (flow?.type === 'share') {
      shelf(flow.box, `flow ${id}`);
      const variants = Array.isArray(flow.variants) ? flow.variants : [];
      require(variants.length && variants.every(v => text(v?.tab) === variants.length > 1), `flow ${id}: needs variants; a tab names a variant only when there are several`);
      for (const [v, variant] of variants.entries()) {
        const box = variant?.box || flow.box, where = `flow ${id}, variant ${v + 1}`, lanes = Array.isArray(variant?.lanes) ? variant.lanes : [], steps = Array.isArray(variant?.steps) ? variant.steps : [];
        if (variant?.box) shelf(variant.box, where);
        // An empty line stands between two parts of the code and has no ID.
        const lines = lanes.flatMap(l => (Array.isArray(l?.lines) ? l.lines : [])), ids = lines.filter(l => l?.[1] !== '').map(l => l?.[0]);
        require(lanes.length === 2 && lanes.every(l => text(l?.title) && l.lines?.length) && ids.every(text) && new Set(ids).size === ids.length, `${where}: needs two lanes with a title and code lines, IDs unique in both`);
        const points = new Set([...ids, ...(lanes[0]?.cell ? ['a'] : []), ...(lanes[1]?.cell ? ['b'] : []), ...Array.from({ length: box?.cells || 0 }, (_, i) => `cell${i}`)]);
        require(steps.length > 1, `${where}: needs steps`);
        steps.forEach((step, i) => {
          const at = `${where}, step ${i + 1}`;
          caption(step, at, i === steps.length - 1);
          if (step?.deep !== undefined) require(marked(step.deep), `${at}: deep must be text with paired marks`);
          if (step?.ask) require(!step.deep && !step.fly && !step.tone, `${at}: the question must not show the answer: no deep, fly or tone`);
          require(step?.lanes?.length === 2 && step.lanes.every(l => ['run', 'wait', 'ready', 'away', 'done', 'fail'].includes(l?.state) && text(l.tag) && Array.isArray(l.hot) && Array.isArray(l.value) && Array.isArray(l.items)), `${at}: every lane needs a known state, a tag, hot, value and items`);
          for (const line of (step?.lanes || []).flatMap(l => l?.hot || [])) require(ids.includes(line), `${at}: unknown hot line ${line}`);
          require(step?.cells?.length === box?.cells && step.cells.every(c => typeof c === 'string'), `${at}: cells must fill the box`);
          require(step?.queues?.length === box?.queues?.length && step.queues.every(q => typeof q === 'string'), `${at}: queues must match the box`);
          if (step?.fly) require(step.fly.length === 3 && text(step.fly[2]) && step.fly.slice(0, 2).every(p => points.has(p)), `${at}: fly must be [from, to, text] between known lines and cells`);
        });
      }
    } else if (flow?.type === 'lab') {
      require(['channel', 'mutex', 'rwmutex', 'select', 'context', 'cond', 'memory', 'pool'].includes(flow.model), `flow ${id}: unknown model ${flow.model}`);
      require(marked(flow.hello), `flow ${id}: hello must be text with paired marks`);
      require(Array.isArray(flow.goals) && flow.goals.length && flow.goals.every(g => marked(g?.text) && Array.isArray(g.events) && g.events.length && g.events.every(text)), `flow ${id}: goals need text and events`);
      if (flow.nodes) {
        const ids = flow.nodes.map(n => n?.id);
        require(ids.every(text) && new Set(ids).size === ids.length && flow.nodes.every((n, i) => text(n.code) && (n.parent === null ? i === 0 : ids.slice(0, i).includes(n.parent))), `flow ${id}: nodes need unique IDs, code and a parent listed earlier`);
      } else {
        shelf(flow.box, `flow ${id}`, flow.sizes);
        require(Array.isArray(flow.ops) && flow.ops.length > 1 && flow.ops.every(text), `flow ${id}: needs ops`);
        require([flow.left, flow.right].every(side => text(side?.[0]) && text(side[1]) && side[2]?.length && side[2].every(rule => text(rule?.[0]) && marked(rule[1]))), `flow ${id}: left and right need a title, code and rules`);
      }
    } else errors.push(`flow ${id}: unknown type ${flow?.type}`);
  }
  return errors;
}

// «Проверь себя» of a guide section: cards, quiz questions and tasks that exist on the site.
export function validateGuideRelated(guides, data, practice) {
  const known = new Set([...data.cards, ...data.quiz, ...(practice || [])].map(x => x.id)), errors = [];
  for (const [id, guide] of Object.entries(guides?.guides || {})) for (const section of guide.sections || []) {
    if (section.related !== undefined && (!Array.isArray(section.related) || !section.related.length)) errors.push(`guide ${id}/${section.id}: related must be a non-empty list`);
    else for (const link of section.related || []) if (!known.has(link)) errors.push(`guide ${id}/${section.id}: unknown related item ${link}`);
    if (section.kotlin !== undefined && (typeof section.kotlin !== 'string' || !section.kotlin.trim() || section.kotlin.split('`').length % 2 === 0)) errors.push(`guide ${id}/${section.id}: kotlin must be text with paired backticks`);
  }
  return errors;
}

// Buttons «справка со схемой» on a card: keys of GUIDE_LINKS.
export function validateCardGuides(cards, guides) {
  const errors = [];
  for (const card of cards) {
    if (card.guideLinks === undefined) continue;
    if (!Array.isArray(card.guideLinks) || !card.guideLinks.length) errors.push(`${card.id}: guideLinks must be a non-empty list`);
    else for (const id of card.guideLinks) if (!guides?.links?.[id]) errors.push(`${card.id}: unknown guide link ${id}`);
  }
  return errors;
}

export function planTaskIds(plan) {
  return (plan?.weeks || []).flatMap(week => (week?.days || []).flatMap(day => (day?.tasks || []).map(task => task?.id)));
}

// Plan task IDs are progress keys in go_prep_plan_v1: an ID that disappears drops a saved mark silently,
// unless the plan declares the renumbering in renamedTaskIds (old → new).
export function removedPlanTasks(basePlan, plan) {
  const current = new Set(planTaskIds(plan));
  const renamed = plan?.renamedTaskIds || {};
  const gone = planTaskIds(basePlan).filter(id => !current.has(id));
  return { removed: gone.filter(id => !Object.hasOwn(renamed, id)), renamed: gone.filter(id => Object.hasOwn(renamed, id)) };
}

export function validatePlan(plan, data, practice = null, guides = null, tracks = null) {
  const errors = [];
  const require = (condition, message) => { if (!condition) errors.push(message); };
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  require(isObject(plan) && Array.isArray(plan.weeks) && plan.weeks.length > 0, 'plan: expected PLAN.weeks');
  if (errors.length) return errors;
  for (const key of ['leetcodeIndex', 'talks', 'acceptance']) require(plan[key] === undefined || isObject(plan[key]), `plan: ${key} must be an object`);
  if (errors.length) return errors;
  const site = { c: new Set(data.cards.map(c => c.id)), q: new Set(data.quiz.map(q => q.id)), sim: new Set(data.simulators.map(s => s.id)), p: new Set((practice || []).map(p => p?.id)), g: new Set(Object.keys(guides?.links || {})) };
  const kata = trackIds(tracks);
  const siteHas = id => text(id) && (/^[ksdf]\d+$/.test(id) ? kata.blocks : /^[ksdf]\d/.test(id) ? kata.steps : id.startsWith('sim') ? site.sim : id.startsWith('p-') ? site.p : id.startsWith('g-') ? site.g : id.startsWith('c') ? site.c : id.startsWith('q') ? site.q : new Set()).has(id);
  const weekIds = new Set(), taskIds = new Set();
  plan.weeks.forEach((week, w) => {
    const label = `plan.weeks[${w}]`;
    if (!isObject(week)) { errors.push(`${label}: expected object`); return; }
    require(text(week.id) && !weekIds.has(week.id), `${label}: missing or duplicate week ID ${week.id}`);
    weekIds.add(week.id);
    fields(week, ['title', 'goal', 'done'], `${label}`);
    require(Array.isArray(week.days) && week.days.length > 0, `${label}: missing days`);
    (Array.isArray(week.days) ? week.days : []).forEach((day, d) => {
      const dayLabel = `${label}.days[${d}]`;
      if (!isObject(day) || !Array.isArray(day.tasks) || !day.tasks.length) { errors.push(`${dayLabel}: expected tasks`); return; }
      require(text(day.label), `${dayLabel}: missing label`);
      for (const task of day.tasks) {
        if (!isObject(task)) { errors.push(`${dayLabel}: expected task object`); continue; }
        require(text(task.id) && !taskIds.has(task.id), `${dayLabel}: missing or duplicate task ID ${task.id}`);
        taskIds.add(task.id);
        require(text(task.text), `${task.id}: missing text`);
        for (const id of task.links || []) require(siteHas(id), `${task.id}: unknown site ID ${id}`);
        for (const ref of task.refs || []) require(text(ref?.t) && /^https:\/\//.test(ref?.u || ''), `${task.id}: reference needs title and https URL`);
        if (task.lc !== undefined) require(Boolean(plan.leetcodeIndex?.[task.lc]), `${task.id}: unknown LeetCode ${task.lc}`);
        if (task.talk !== undefined) require(Boolean(plan.talks?.[task.talk]), `${task.id}: unknown talk ${task.talk}`);
      }
    });
  });
  for (const [id, entry] of Object.entries(plan.acceptance || {})) {
    require(taskIds.has(id), `plan.acceptance: unknown task ID ${id}`);
    require(isObject(entry) && text(entry.accept), `plan.acceptance.${id}: missing accept`);
    if (isObject(entry) && entry.exercise !== undefined) require(text(entry.exercise), `plan.acceptance.${id}: empty exercise`);
  }
  // A declared renumbering: old task ID → an existing new one (see removedPlanTasks).
  require(plan.renamedTaskIds === undefined || isObject(plan.renamedTaskIds), 'plan: renamedTaskIds must be an object');
  for (const [from, to] of Object.entries(isObject(plan.renamedTaskIds) ? plan.renamedTaskIds : {})) {
    require(/^w\d+-(mon|tue|wed|thu|fri|sat|sun)-\d+$/.test(from) && from !== to && taskIds.has(to), `plan.renamedTaskIds: ${from} → ${to} needs a task ID and an existing new task`);
  }
  require(plan.modelAnswers === undefined || isObject(plan.modelAnswers), 'plan: modelAnswers must be an object');
  for (const [id, entry] of Object.entries(isObject(plan.modelAnswers) ? plan.modelAnswers : {})) {
    require(taskIds.has(id), `plan.modelAnswers: unknown task ID ${id}`);
    fields(isObject(entry) ? entry : {}, ['hook', 'en'], `plan.modelAnswers.${id}`);
  }
  for (const item of plan.predict || []) fields(item || {}, ['id', 'code', 'output', 'why'], `plan.predict ${item?.id}`);
  return errors;

  function fields(object, keys, label) { keys.forEach(key => require(text(object[key]), `${label}: missing/empty ${key}`)); }
}

// GitHub Pages runs Markdown through Jekyll/Liquid: `{{` or `{%` outside a raw block breaks the build
// (for example Go code like []P{{1}}). Returns file:line entries for such text.
export function liquidHazards(files) {
  const found = [];
  for (const { name, text } of files) {
    const lines = text.split('\n');
    let raw = false;
    lines.forEach((line, index) => {
      let rest = line;
      for (;;) {
        if (raw) {
          const end = rest.search(/\{%-?\s*endraw\s*-?%\}/);
          if (end < 0) return;
          rest = rest.slice(end).replace(/^\{%-?\s*endraw\s*-?%\}/, '');
          raw = false;
        }
        const start = rest.search(/\{%-?\s*raw\s*-?%\}/);
        const head = start < 0 ? rest : rest.slice(0, start);
        if (/\{\{|\{%/.test(head)) { found.push(`${name}:${index + 1}`); return; }
        if (start < 0) return;
        rest = rest.slice(start).replace(/^\{%-?\s*raw\s*-?%\}/, '');
        raw = true;
      }
    });
  }
  return found;
}

// Схема шага: панель или массив панелей с дорожками, слотами и фишками.
export function validateBoard(board, label) {
  const errors = [];
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const panels = Array.isArray(board) ? board : [board];
  if (!panels.length) return [`${label}.board: empty`];
  panels.forEach((panel, p) => {
    const at = `${label}.board[${p}]`;
    // Панель — схема (lanes) или только список (например, вопросы и ответы); пустая панель — ошибка.
    const hasList = isObject(panel) && isObject(panel.list);
    if (!isObject(panel) || (panel.lanes === undefined ? !hasList : !Array.isArray(panel.lanes) || (!panel.lanes.length && !hasList))) { errors.push(`${at}: expected lanes`); return; }
    const lanes = panel.lanes || [];
    if (panel.hl !== undefined && !(Array.isArray(panel.hl) && panel.hl.every(text))) errors.push(`${at}: hl must be a list of IDs`);
    if (panel.hlLabel !== undefined && !text(panel.hlLabel)) errors.push(`${at}: hlLabel must be text`);
    if (panel.hlQuiet !== undefined && typeof panel.hlQuiet !== 'boolean') errors.push(`${at}: hlQuiet must be boolean`);
    if (panel.list !== undefined && !(isObject(panel.list) && Array.isArray(panel.list.items) && panel.list.items.every(text))) errors.push(`${at}: list.items must be text`);
    lanes.forEach((lane, l) => {
      if (!isObject(lane) || !text(lane.title) || !Array.isArray(lane.slots)) { errors.push(`${at}.lanes[${l}]: expected title and slots`); return; }
      lane.slots.forEach((slot, s) => {
        const ok = isObject(slot) && text(slot.label) && Array.isArray(slot.items)
          && slot.items.every(item => text(item) || (isObject(item) && text(item.g)));
        if (!ok) errors.push(`${at}.lanes[${l}].slots[${s}]: expected label and items`);
      });
    });
  });
  return errors;
}

// Practice tasks: text fields, links, and code that must match the verified Go fixtures
// (readFixture returns a file's text, or null when the file does not exist).
export function validatePractice(practice, data, plan, readFixture, tracks = null) {
  const errors = [];
  const require = (condition, message) => { if (!condition) errors.push(message); };
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const texts = value => Array.isArray(value) && value.length > 0 && value.every(text);
  if (!Array.isArray(practice) || !practice.length) return ['practice: expected non-empty PRACTICE array'];
  const site = new Set([...data.cards, ...data.quiz, ...data.simulators].map(item => item.id));
  const taskIds = new Set(planTaskIds(plan));
  const ids = new Set();
  practice.forEach((task, i) => {
    if (!task || typeof task !== 'object') { errors.push(`practice[${i}]: expected object`); return; }
    const label = task.id || `practice[${i}]`;
    require(typeof task.id === 'string' && /^p-[a-z0-9-]+$/.test(task.id) && !ids.has(task.id), `${label}: ID must be unique and start with p-`);
    ids.add(task.id);
    for (const key of ['code', 'title', 'titleEN', 'goalRU', 'talkEN']) require(text(task[key]), `${label}: missing/empty ${key}`);
    require(Number.isInteger(task.week) && task.week > 0, `${label}: week must be a positive integer`);
    for (const key of ['contractRU', 'contractEN', 'hints', 'pitfalls', 'followUps']) require(texts(task[key]), `${label}: ${key} must be a non-empty list of texts`);
    require(task.contractRU?.length === task.contractEN?.length, `${label}: contractRU and contractEN differ in length`);
    require(Array.isArray(task.planTasks) && task.planTasks.length > 0, `${label}: planTasks must list plan task IDs`);
    for (const id of task.planTasks || []) require(!plan || taskIds.has(id), `${label}: unknown plan task ${id}`);
    for (const id of task.links || []) require(site.has(id), `${label}: unknown site ID ${id}`);
    for (const ref of task.refs || []) require(text(ref?.t) && /^https:\/\//.test(ref?.u || ''), `${label}: reference needs title and https URL`);
    if (task.goMin !== undefined) require(typeof task.goMin === 'string' && /^1\.\d+$/.test(task.goMin), `${label}: goMin must be a Go version like 1.25`);
    if (task.katas !== undefined) require(Array.isArray(task.katas) && task.katas.length > 0 && task.katas.every(id => trackIds(tracks).steps.has(id)), `${label}: katas must list known track steps`);
    for (const key of ['setup', 'extraRun']) if (task[key] !== undefined) require(texts(task[key]), `${label}: ${key} must be a non-empty list of commands`);
    if (task.invariantsRU !== undefined) require(texts(task.invariantsRU) && task.invariantsRU.length === 3, `${label}: invariantsRU must be exactly 3 texts`);
    for (const kind of ['starter', 'tests', 'solution']) {
      const file = task.files?.[kind];
      require(file && /^[a-z0-9_]+\.go$/.test(file.name || '') && text(file.code), `${label}: files.${kind} needs a .go name and code`);
    }
    if (task.fixture && readFixture && task.files) {
      const expected = { solution: task.files.solution?.name, tests: task.files.tests?.name, starter: 'starter.go.txt' };
      for (const [kind, name] of Object.entries(expected)) {
        const source = readFixture(`${task.fixture}/${name}`);
        if (source === null) errors.push(`${label}: fixture file ${task.fixture}/${name} is missing`);
        else require(source.replace(/\n+$/, '') === task.files[kind]?.code, `${label}: files.${kind} differs from ${task.fixture}/${name}`);
      }
    }
  });
  return errors;
}

export function validateContent(data) {
  const errors = [];
  const require = (condition, message) => { if (!condition) errors.push(message); };
  const text = value => typeof value === 'string' && value.trim().length > 0;
  const texts = value => Array.isArray(value) && value.length > 0 && value.every(text);
  const fields = (object, keys, label) => keys.forEach(key => require(text(object[key]), `${label}: missing/empty ${key}`));
  for (const group of ['cards', 'quiz', 'simulators', 'cheatsheet']) {
    require(Array.isArray(data[group]) && data[group].length > 0, `${group}: expected non-empty array`);
  }
  if (errors.length) return errors;
  const ids = {};
  for (const group of ['cards', 'quiz', 'simulators']) {
    ids[group] = new Set();
    for (const item of data[group]) {
      require(item && typeof item === 'object', `${group}: expected object`);
      if (!item || typeof item !== 'object') continue;
      require(text(item.id) && !ids[group].has(item.id), `${group}: missing or duplicate ID ${item.id}`);
      ids[group].add(item.id);
    }
  }
  if (errors.length) return errors;
  const link = (id, group, label) => require(ids[group].has(id), `${label}: unknown ${group} ID ${id}`);
  for (const c of data.cards) {
    fields(c, ['qEN', 'qRU', 'shortEN', 'mod', 'level'], c.id);
    require(texts(c.detailsEN), `${c.id}: missing detailsEN`);
    if (c.simId != null) link(c.simId, 'simulators', c.id);
    // Extra diagrams a card links to, each opened at a given step (1-based): [{ simId, step }].
    if (c.extraSims !== undefined) {
      require(Array.isArray(c.extraSims) && c.extraSims.length > 0, `${c.id}: extraSims must be a non-empty list`);
      for (const x of Array.isArray(c.extraSims) ? c.extraSims : []) {
        const sim = data.simulators.find(s => s.id === x?.simId);
        require(sim && x.simId !== c.simId, `${c.id}: extraSims needs another known diagram, got ${x?.simId}`);
        require(sim && Number.isInteger(x.step) && x.step >= 1 && x.step <= sim.steps.length, `${c.id}: extraSims step ${x?.step} out of range`);
      }
    }
    if (c.anchorsEN !== undefined) require(texts(c.anchorsEN) && c.anchorsEN.length >= 3 && c.anchorsEN.length <= 5, `${c.id}: anchorsEN must list 3–5 anchors`);
    if (c.jvmEN !== undefined || c.jvmRU !== undefined) require(text(c.jvmEN) && text(c.jvmRU), `${c.id}: incomplete EN/RU Java comparison`);
    if (c.shortRU !== undefined || c.detailsRU !== undefined) {
      require(text(c.shortRU) && texts(c.detailsRU) && c.detailsRU.length === c.detailsEN?.length, `${c.id}: incomplete EN/RU explanation`);
    }
    if (c.practice !== undefined) {
      const p = c.practice;
      require(p && typeof p === 'object', `${c.id}: invalid practice`);
      if (!p || typeof p !== 'object') continue;
      fields(p, ['kind', 'promptEN', 'promptRU', 'followUpEN', 'followUpRU'], `${c.id}.practice`);
      require(texts(p.pointsEN) && texts(p.pointsRU) && p.pointsEN.length === p.pointsRU.length, `${c.id}: incomplete EN/RU practice points`);
    }
  }
  for (const q of data.quiz) {
    fields(q, ['title', 'en', 'ru', 'code', 'explanationRU', 'speechEN'], q.id);
    require(texts(q.options) && q.options.length >= 2, `${q.id}: invalid options`);
    require(Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options?.length, `${q.id}: correct index outside options`);
    if (q.cardIds !== undefined) {
      require(Array.isArray(q.cardIds), `${q.id}: cardIds must be an array`);
      if (Array.isArray(q.cardIds)) q.cardIds.forEach(id => link(id, 'cards', q.id));
    }
  }
  for (const s of data.simulators) {
    fields(s, ['title', 'subtitle', 'cardLabel'], s.id);
    link(s.cardId, 'cards', s.id);
    require(Array.isArray(s.steps) && s.steps.length > 0, `${s.id}: missing steps`);
    if (!Array.isArray(s.steps)) continue;
    s.steps.forEach((step, index) => {
      const label = `${s.id}.steps[${index}]`;
      if (!step || typeof step !== 'object') { errors.push(`${label}: expected object`); return; }
      fields(step, ['title', 'desc'], label);
      if (step.board !== undefined) errors.push(...validateBoard(step.board, label));
      if (step.formula !== undefined) {
        require(typeof step.formula === 'string' && step.formula.trim() && step.formula.length <= 100, `${label}: formula must be a non-empty string of at most 100 characters`);
        require(step.board !== undefined, `${label}: formula is shown inside the board, so the step needs a board`);
      }
      if (step.predict !== undefined) {
        if (!step.predict || typeof step.predict !== 'object') errors.push(`${label}: invalid predict`);
        else fields(step.predict, ['promptEN', 'promptRU'], `${label}.predict`);
        require(step.board !== undefined, `${label}: predict requires a board to reveal`);
      }
      if (step.check !== undefined) {
        if (!step.check || typeof step.check !== 'object') { errors.push(`${label}: invalid check`); return; }
        fields(step.check, ['promptEN', 'promptRU', 'answerEN', 'answerRU'], label);
        require(text(step.descEN), `${label}: recall requires descEN`);
      }
    });
  }
  for (const row of data.cheatsheet) {
    if (!row || typeof row !== 'object') { errors.push('cheatsheet: expected object'); continue; }
    fields(row, ['topic', 'how', 'markers'], 'cheatsheet');
    link(row.cardId, 'cards', row.topic);
    if (row.simId != null) link(row.simId, 'simulators', row.topic);
  }
  return errors;
}

// data/audio.js: каждая запись ссылается на существующий mp3 в audio/en/; устаревшие (текст изменился) считаются отдельно —
// страница их не показывает, но их стоит перегенерировать.
export function validateAudio(manifest, texts, fileExists) {
  const errors = [];
  let stale = 0;
  const voices = Object.keys(manifest?.voices || {});
  if (!voices.length) errors.push('audio: no voices');
  for (const [key, entry] of Object.entries(manifest?.items || {})) {
    if (!/^[0-9a-f]{8}$/.test(entry?.hash || '')) errors.push(`audio ${key}: bad hash`);
    for (const voice of voices) {
      const file = entry?.[voice];
      if (typeof file !== 'string' || !/^audio\/en\/[\w.-]+\.mp3$/.test(file)) errors.push(`audio ${key}: bad ${voice} file`);
      else if (!fileExists(file)) errors.push(`audio ${key}: missing ${file}`);
    }
    if (!Object.hasOwn(texts, key)) errors.push(`audio ${key}: no such text`);
    else if (textHash(texts[key]) !== entry.hash) stale++;
  }
  return { errors, stale, items: Object.keys(manifest?.items || {}).length };
}

// Тексты, которые можно озвучить: ключ — как в data/audio.js.
export function speakableTexts(data, plan, practice, flows) {
  const out = {};
  for (const card of data.cards) {
    out[`card:${card.id}:short`] = card.shortEN;
    if (card.jvmEN) out[`card:${card.id}:jvm`] = card.jvmEN;
  }
  for (const [id, model] of Object.entries(plan?.modelAnswers || {})) if (model?.en) out[`plan:${id}`] = model.en;
  for (const task of practice || []) if (task.talkEN) out[`practice:${task.id}:talk`] = task.talkEN;
  // Эталоны шагов тренажёра проговора и follow-up (v99): talk:<ключ проговора>:<шаг>.
  for (const [key, talk] of Object.entries(plan?.talks || {})) {
    for (const step of talkAudioSteps(plan)) if (typeof talk?.[step] === 'string' && talk[step].trim()) out[`talk:${key}:${step}`] = talk[step];
  }
  // Ответ quiz по-английски в разборе (v99).
  for (const q of data.quiz || []) if (q.speechEN) out[`quiz:${q.id}`] = q.speechEN;
  // Рассказ по наглядной схеме (v111).
  for (const [id, flow] of Object.entries(flows || {})) if (flow.talk?.en) out[`flow:${id}`] = flow.talk.en;
  return out;
}

// Шаги тренажёра (PLAN.talkSteps) и follow-up — в этом порядке их показывает тренажёр.
export function talkAudioSteps(plan) {
  return [...(plan?.talkSteps || []).map(step => step.id), 'followUp'];
}

export function changedContent(before, after) {
  const result = {};
  for (const group of ['cards', 'quiz', 'simulators']) {
    const old = new Map(before[group].map(item => [item.id, item]));
    const current = new Set(after[group].map(item => item.id));
    result[group] = {
      changed: after[group].filter(item => JSON.stringify(item) !== JSON.stringify(old.get(item.id))).map(item => item.id),
      removed: [...old.keys()].filter(id => !current.has(id)),
      orderChanged: JSON.stringify([...old.keys()]) !== JSON.stringify([...current]),
    };
  }
  result.cheatsheetChanged = JSON.stringify(before.cheatsheet) !== JSON.stringify(after.cheatsheet);
  return result;
}

function main() {
  const args = process.argv.slice(2);
  if (args.length && !(args.length === 2 && args[0] === '--base')) throw Error('Usage: node scripts/check-content.mjs [--base <commit>]');
  const started = performance.now();
  const read = file => readFileSync(resolve(root, file), 'utf8');
  const hasPlan = existsSync(resolve(root, planFile));
  const hasPractice = existsSync(resolve(root, practiceFile));
  const hasGuides = existsSync(resolve(root, guidesFile));
  const hasTracks = existsSync(resolve(root, tracksFile));
  const hasFlows = existsSync(resolve(root, flowsFile));
  const scripts = [...dataFiles, 'js/app.js', ...['js/sim-view.js', 'js/wiki-view.js', 'js/dockerfile-check.js'].filter(f => existsSync(resolve(root, f))), ...(existsSync(resolve(root, 'data/audio.js')) ? ['data/audio.js', 'js/audio.js'] : []), ...(hasPlan ? [planFile, 'js/plan-view.js'] : []), ...(hasPractice ? [practiceFile, 'js/practice-view.js'] : []), ...(hasGuides ? [guidesFile] : []), ...(hasTracks ? [tracksFile] : []), ...(hasFlows ? [flowsFile, 'js/flows.js', ...(existsSync(resolve(root, 'js/flow-labs.js')) ? ['js/flow-labs.js'] : [])] : [])];
  for (const file of scripts) execFileSync(process.execPath, ['--check', resolve(root, file)], { stdio: 'pipe' });
  const data = loadContent(read);
  const errors = validateContent(data);
  const plan = hasPlan ? loadPlan(read) : null;
  const practice = hasPractice ? loadPractice(read) : null;
  const guides = hasGuides ? loadGuides(read) : null;
  const tracks = hasTracks ? loadTracks(read) : null;
  const flows = hasFlows ? loadFlows(read) : null;
  const readFixture = file => existsSync(resolve(root, file)) ? read(file) : null;
  errors.push(...validateGuides(guides), ...validateFlows(flows, guides), ...validateCardGuides(data.cards, guides), ...validateGuideRelated(guides, data, practice));
  if (plan && !errors.length) errors.push(...validatePlan(plan, data, practice, guides, tracks));
  if (practice && !errors.length) errors.push(...validatePractice(practice, data, plan, readFixture, tracks));
  if (tracks && !errors.length) errors.push(...validateTracks(tracks, data, practice, plan, readFixture, guides));
  const markdown = execFileSync('git', ['ls-files', '-z', '--', '*.md'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const hazards = liquidHazards(markdown.map(name => ({ name, text: read(name) })));
  if (hazards.length) errors.push(`markdown: Liquid syntax outside {% raw %} breaks GitHub Pages: ${hazards.join(', ')}`);
  let audio = null;
  if (existsSync(resolve(root, 'data/audio.js'))) {
    const context = createContext({});
    runInContext(read('data/audio.js'), context, { filename: 'data/audio.js', timeout: 1000 });
    const manifest = JSON.parse(runInContext('JSON.stringify(AUDIO)', context, { timeout: 1000 }));
    audio = validateAudio(manifest, speakableTexts(data, plan, practice, flows), file => existsSync(resolve(root, file)));
    errors.push(...audio.errors);
  }
  let base = null, changes = null;
  if (args.length) {
    const git = argv => execFileSync('git', argv, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    base = git(['rev-parse', '--verify', '--end-of-options', `${args[1]}^{commit}`]).trim();
    changes = changedContent(loadContent(file => git(['show', `${base}:${file}`])), data);
    for (const group of ['cards', 'quiz', 'simulators']) {
      if (changes[group].removed.length) errors.push(`${group}: stable IDs removed: ${changes[group].removed.join(', ')}`);
    }
    const basePlan = loadPlan(file => git(['show', `${base}:${file}`]));
    if (basePlan) {
      const { removed, renamed } = removedPlanTasks(basePlan, plan);
      changes.planRemoved = removed;
      changes.planRenamedAway = renamed.length;
      if (removed.length) errors.push(`plan: stable task IDs removed: ${removed.join(', ')}`);
    }
    const basePractice = loadPractice(file => git(['show', `${base}:${file}`]));
    if (basePractice) {
      const current = new Set((practice || []).map(task => task.id));
      changes.practiceRemoved = basePractice.map(task => task.id).filter(id => !current.has(id));
      if (changes.practiceRemoved.length) errors.push(`practice: stable IDs removed: ${changes.practiceRemoved.join(', ')}`);
    }
  }
  console.log(JSON.stringify({ ok: errors.length === 0, base, counts: { ...Object.fromEntries(Object.entries(data).map(([key, value]) => [key, value.length])), ...(plan ? { planWeeks: plan.weeks.length, planTasks: planTaskIds(plan).length, planAcceptance: Object.keys(plan.acceptance || {}).length } : {}), ...(practice ? { practiceTasks: practice.length } : {}), ...(flows ? { flows: Object.keys(flows).length } : {}), ...(audio ? { audioItems: audio.items, audioStale: audio.stale } : {}) }, changes, errors, durationMs: Math.round(performance.now() - started), scope: 'Syntax and structural checks only; not Go correctness, translation equivalence, UI or automatic review completion.' }, null, 2));
  if (errors.length) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
