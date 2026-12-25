// The channel of the "try it yourself" diagram against a real one: docs/verification/fixtures/flows/chan_trace_test.go
// played 120 random scenarios on Go and wrote down who fell asleep, who finished and with what.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const context = createContext({});
runInContext(`${read('data/flows.js')}\n${read('js/flow-labs.js')}\nObject.assign(globalThis, { chanModel, mutexModel, rwModel, contextModel, condModel, poolModel, FLOWS });`, context);

// What the model says happened, in the words of the trace.
function told(channel, g, what) {
  const e = channel[what](g, g), done = [];
  if (what === 'send') {
    if (e.branch === 'closed') done.push(`${g} panic send on closed channel`);
    else if (e.branch !== 'park') done.push(`${g} send`);
    if (e.to) done.push(`${e.to.g} recv ${g} true`);
  } else if (what === 'recv') {
    if (e.branch !== 'park') done.push(`${g} recv ${e.value || 0} ${e.ok}`);
    if (e.from) done.push(`${e.from.g} send`);
  } else if (e.branch === 'closed') done.push(`${g} panic close of closed channel`);
  else done.push(`${g} close`, ...e.readers.map(r => `${r.g} recv 0 false`), ...e.writers.map(w => `${w.g} panic send on closed channel`));
  return { done: done.sort(), branch: `${what}-${e.branch}` };
}

test('channel lab: the model does what a real channel did', () => {
  const trace = JSON.parse(read('docs/verification/fixtures/flows/testdata/chan_trace.json')), seen = new Set();
  assert.equal(trace.length, 120);
  trace.forEach(({ cap, ops }, s) => {
    const channel = context.chanModel(cap);
    ops.forEach((op, i) => {
      const at = `scenario ${s + 1}, cap ${cap}, operation ${i + 1} (${op.do})`, got = told(channel, i + 1, op.do);
      seen.add(got.branch);
      assert.deepEqual(got.done, op.done, at);
      assert.equal(channel.count, op.len, at);
      assert.equal(channel.crashed, op.done.some(d => d.includes('panic')), at);
      assert.deepEqual([...channel.sendq, ...channel.recvq].map(x => x.g).sort((a, b) => a - b), op.asleep, at);
      assert.equal(channel.buf.filter(Boolean).length, op.len, at);
    });
  });
  // Every branch the diagram talks about has been compared with Go at least once.
  assert.deepEqual([...seen].sort(), ['close-closed', 'close-ok', 'close-writers', 'recv-buffer', 'recv-closed', 'recv-direct', 'recv-park', 'send-buffer', 'send-closed', 'send-direct', 'send-park']);
});

test('mutex lab: the model goes through the same values of state as a real mutex', () => {
  const trace = JSON.parse(read('docs/verification/fixtures/flows/testdata/mutex_trace.json')), seen = new Set();
  assert.equal(trace.length, 120);
  trace.forEach((ops, s) => {
    const m = context.mutexModel();
    let last = 0;
    const saw = (what, e) => seen.add(`${what}-${e.branch}`);
    ops.forEach((op, i) => {
      if (op.do === 'tick') m.tick();
      if (op.do === 'unlock' || op.do === 'barge') saw('unlock', m.unlock());
      if (op.do === 'lock' || op.do === 'barge') saw('lock', m.lock(++last));
      if (m.woken) saw('woken', m.run());
      assert.deepEqual([m.state, m.owner || 0, m.sleepers.length], [op.state, op.owner, op.asleep], `scenario ${s + 1}, move ${i + 1} (${op.do})`);
    });
  });
  assert.deepEqual([...seen].sort(), ['lock-barge', 'lock-fast', 'lock-park', 'unlock-free', 'unlock-handoff', 'unlock-wake', 'woken-again', 'woken-starve', 'woken-took']);
});

test('RWMutex lab: the model shows the same readerCount and readerWait as a real RWMutex', () => {
  const trace = JSON.parse(read('docs/verification/fixtures/flows/testdata/rwmutex_trace.json')), seen = new Set();
  assert.equal(trace.length, 120);
  trace.forEach((ops, s) => {
    const m = context.rwModel();
    let press = 0;
    ops.forEach((op, i) => {
      const e = op.do === 'rlock' || op.do === 'lock' ? m[op.do](++press) : m[op.do]();
      seen.add(`${op.do}-${e.branch}`);
      const inside = [...m.inside, ...(m.writer === null ? [] : [m.writer])];
      assert.deepEqual([m.count, m.wait, inside.length], [op.count, op.wait, op.inside.length], `scenario ${s + 1}, press ${i + 1} (${op.do})`);
    });
  });
  assert.deepEqual([...seen].sort(), ['lock-in', 'lock-park', 'lock-queue', 'rlock-in', 'rlock-park', 'runlock-free', 'runlock-wait', 'runlock-wake', 'unlock-all']);
});

test('context lab: cancellation goes down the tree as in a real one', () => {
  const trace = JSON.parse(read('docs/verification/fixtures/flows/testdata/context_trace.json')), nodes = [...context.FLOWS['ctx-lab'].nodes];
  assert.equal(trace.length, 60);
  trace.forEach((ops, s) => {
    const m = context.contextModel(nodes);
    ops.forEach((op, i) => {
      if (op.do === 'tick') m.tick();
      else if (!nodes.find(n => n.id === op.do).detached) m.cancel(op.do);
      assert.deepEqual(nodes.map(n => m.err[n.id]), op.err, `scenario ${s + 1}, press ${i + 1} (${op.do})`);
    });
  });
});

test('Cond lab: who sits, who sleeps and which rings are lost, as with a real Cond', () => {
  const trace = JSON.parse(read('docs/verification/fixtures/flows/testdata/cond_trace.json')), seen = new Set();
  assert.equal(trace.length, 120);
  trace.forEach((ops, s) => {
    const c = context.condModel();
    let last = 0;
    ops.forEach((op, i) => {
      seen.add(`${op.do}-${(op.do === 'guest' ? c.guest(++last) : c[op.do]()).branch}`);
      assert.deepEqual([c.free, c.asleep.length, c.seated.length], [op.free, op.asleep, op.seated], `scenario ${s + 1}, press ${i + 1} (${op.do})`);
    });
  });
  assert.deepEqual([...seen].sort(), ['broadcast-all', 'broadcast-lost', 'broadcast-some', 'guest-seat', 'guest-sleep', 'signal-again', 'signal-lost', 'signal-seat', 'table-forgot', 'table-free']);
});

test('Pool lab: on one P every Get brings the same mug as a real Pool', () => {
  const trace = JSON.parse(read('docs/verification/fixtures/flows/testdata/pool_trace.json')), seen = new Set();
  assert.equal(trace.length, 120);
  trace.forEach((ops, s) => {
    const m = context.poolModel(1), hands = [];
    ops.forEach((op, i) => {
      let mug = 0;
      if (op.do === 'get') { const e = m.get(0); mug = e.mug; hands.push(mug); seen.add(e.from); }
      if (op.do === 'put') { mug = hands.shift(); seen.add(m.put(0, mug).to); }
      if (op.do === 'gc') m.gc();
      assert.deepEqual([mug, m.made], [op.mug, op.made], `scenario ${s + 1}, press ${i + 1} (${op.do})`);
    });
  });
  // «steal» needs a second P, whose schedule a test cannot fix: that branch follows getSlow in sync/pool.go.
  assert.deepEqual([...seen].sort(), ['new', 'own', 'private', 'shared', 'victim']);
  const two = context.poolModel(2);
  [1, 2, 3].forEach(() => two.get(0));
  [1, 2, 3].forEach(n => two.put(0, n));
  assert.deepEqual([two.get(1), two.get(1), two.get(1)].map(e => `${e.from} ${e.mug}`), ['steal 2', 'steal 3', 'new 4'], 'another P takes from the tail of shared and never the private mug');
});

test('labs: every rule on the panels and every goal is an event of its model', () => {
  const source = read('js/flow-labs.js');
  for (const [id, flow] of Object.entries(context.FLOWS)) {
    if (flow.type !== 'lab') continue;
    const events = [...(flow.left?.[2] || []), ...(flow.right?.[2] || [])].map(r => r[0]).concat(flow.goals.flatMap(g => [...g.events]));
    for (const event of events) {
      const [what, which] = event.split('-');
      assert.ok(source.includes(`"${event}"`) || (what === 'put' && source.includes('`put-${names[i]}`') && ['kitchen', 'bar'].includes(which)) || (what === 'cancel' && flow.nodes.some(n => n.id === which)) || (what === 'broadcast' && source.includes('`broadcast-${e.branch}`') && which === 'some') || (what === 'get' && source.includes('`get-${e.from}`') && ['own', 'steal', 'victim', 'new'].includes(which)) || (what === 'put' && source.includes('`put-${e.to}`') && ['private', 'shared'].includes(which)), `${id}: nothing reports ${event}`);
    }
  }
});
