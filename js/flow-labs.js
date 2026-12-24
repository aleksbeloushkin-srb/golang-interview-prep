/* «Попробуй сам» (data/flows.js, вид lab): читатель нажимает операции, модель отвечает так же, как рантайм.
   Модели канала, мьютекса, RWMutex, Cond, Pool и context сверены с настоящим Go на случайных сценариях:
   docs/verification/fixtures/flows/testdata/, scripts/flow-labs.test.mjs. */

// Канал: те же проверки и в том же порядке, что chansend, chanrecv и closechan в runtime/chan.go (Go 1.27.3).
function chanModel(size) {
  const c = { size, buf: Array(size).fill(""), count: 0, sendx: 0, recvx: 0, sendq: [], recvq: [], closed: false, crashed: false };
  const next = i => (i + 1) % size;
  const crash = event => { c.crashed = true; return event; };
  c.send = (g, value) => {
    if (c.closed) return crash({ branch: "closed" });
    if (c.recvq.length) return { branch: "direct", to: c.recvq.shift() };
    if (c.count === size) { c.sendq.push({ g, value }); return { branch: "park" }; }
    const at = c.sendx;
    c.buf[at] = value;
    c.sendx = next(at);
    c.count++;
    return { branch: "buffer", at };
  };
  c.recv = g => {
    if (c.closed && !c.count) return { branch: "closed", value: "", ok: false };
    const at = c.recvx, value = c.buf[at];
    if (c.sendq.length) {
      const from = c.sendq.shift();
      if (!size) return { branch: "direct", from, value: from.value, ok: true };
      // Полный буфер: голова — читателю, значение спящего отправителя — на её место.
      c.buf[at] = from.value;
      c.recvx = c.sendx = next(at);
      return { branch: "direct", from, at, value, ok: true };
    }
    if (!c.count) { c.recvq.push({ g }); return { branch: "park" }; }
    c.buf[at] = "";
    c.recvx = next(at);
    c.count--;
    return { branch: "buffer", at, value, ok: true };
  };
  c.close = () => {
    if (c.closed) return crash({ branch: "closed" });
    c.closed = true;
    const readers = c.recvq.splice(0), writers = c.sendq.splice(0);
    const event = { branch: writers.length ? "writers" : "ok", readers, writers };
    return writers.length ? crash(event) : event;
  };
  return c;
}

// Мьютекс: те же переходы state, что в internal/sync/mutex.go (Go 1.27.3): 1 закрыт, 2 разбужен, 4 голодание, 8 за каждого спящего.
// Кто добежит первым — разбуженный или новичок — решает читатель. Кручение перед сном не показано: на state без спящих оно не влияет.
function mutexModel() {
  const LOCKED = 1, WOKEN = 2, STARVING = 4, WAITER = 8;
  const m = { state: 0, owner: null, sleepers: [], woken: null, now: 0 };
  const late = s => s.starving || m.now - s.since > 1;
  m.lock = g => {
    if (m.state === 0) { m.state = LOCKED; m.owner = g; return { branch: "fast" }; }
    if (!(m.state & (LOCKED | STARVING))) { m.state |= LOCKED; m.owner = g; return { branch: "barge" }; }
    if (!(m.state & STARVING)) m.state |= LOCKED;
    m.state += WAITER;
    m.sleepers.push({ g, since: m.now, starving: false });
    return { branch: "park" };
  };
  m.unlock = () => {
    const g = m.owner;
    m.owner = null;
    m.state -= LOCKED;
    if (m.state & STARVING) {
      // Ключ — прямо первому; он сам снимает себя с учёта и, если надо, выключает голодание.
      const next = m.sleepers.shift(), calm = !late(next) || m.sleepers.length === 0;
      m.state += LOCKED - WAITER - (calm ? STARVING : 0);
      m.owner = next.g;
      return { branch: "handoff", g, to: next.g, calm };
    }
    if (!m.sleepers.length || m.state & WOKEN) return { branch: "free", g };
    m.state = (m.state - WAITER) | WOKEN;
    m.woken = m.sleepers.shift();
    return { branch: "wake", g, to: m.woken.g };
  };
  // Разбуженный добежал до замка.
  m.run = () => {
    const s = m.woken;
    m.woken = null;
    s.starving = late(s);
    if (!(m.state & (LOCKED | STARVING))) { m.state = (m.state | LOCKED) & ~WOKEN; m.owner = s.g; return { branch: "took", g: s.g }; }
    const starve = s.starving && !(m.state & STARVING) && Boolean(m.state & LOCKED);
    m.state = ((m.state + WAITER) | (starve ? STARVING : 0)) & ~WOKEN;
    m.sleepers.unshift(s);
    return { branch: starve ? "starve" : "again", g: s.g };
  };
  m.tick = () => { m.now += 1.1; return { branch: "tick" }; };
  return m;
}

// RWMutex: те же числа readerCount и readerWait, что в sync/rwmutex.go (Go 1.27.3).
const RW_MAX = 2 ** 30;
function rwModel() {
  const m = { count: 0, wait: 0, inside: [], asleep: [], writer: null, pending: null, queue: [] };
  const announce = g => {
    const r = m.count;
    m.count -= RW_MAX;
    m.wait += r;
    if (r && m.wait) { m.pending = g; return "park"; }
    m.writer = g;
    return "in";
  };
  m.rlock = g => {
    m.count++;
    if (m.count < 0) { m.asleep.push(g); return { branch: "park" }; }
    m.inside.push(g);
    return { branch: "in" };
  };
  m.runlock = () => {
    const g = m.inside.shift();
    m.count--;
    if (m.count >= 0) return { branch: "free", g };
    m.wait--;
    if (m.wait) return { branch: "wait", g };
    m.writer = m.pending;
    m.pending = null;
    return { branch: "wake", g, to: m.writer };
  };
  // Второй писатель спит на внутреннем мьютексе w и до readerCount ещё не дошёл.
  m.lock = g => {
    if (m.writer !== null || m.pending !== null) { m.queue.push(g); return { branch: "queue" }; }
    return { branch: announce(g) };
  };
  m.unlock = () => {
    const g = m.writer, readers = m.asleep;
    m.writer = null;
    m.asleep = [];
    m.count += RW_MAX;
    m.inside.push(...readers);
    const next = m.queue.length ? m.queue.shift() : null;
    return { branch: "all", g, readers, next, then: next === null ? "" : announce(next) };
  };
  return m;
}

// Дерево контекстов: отмена идёт вниз, первая причина остаётся, WithoutCancel обрывает связь с родителем.
function contextModel(nodes) {
  const m = { now: 0, err: Object.fromEntries(nodes.map(n => [n.id, ""])) };
  const down = (id, why, hit) => {
    if (m.err[id]) return hit;
    m.err[id] = why;
    hit.push(id);
    nodes.filter(n => n.parent === id && !n.detached).forEach(n => down(n.id, why, hit));
    return hit;
  };
  m.cancel = id => down(id, "context canceled", []);
  m.tick = () => {
    m.now += 500;
    return nodes.filter(n => n.after && n.after <= m.now && !m.err[n.id]).sort((a, b) => a.after - b.after).map(n => ({ id: n.id, hit: down(n.id, "context deadline exceeded", []) })).filter(x => x.hit.length);
  };
  return m;
}

// Cond: будят по порядку сна; проснувшийся проверяет условие и, если столика нет, засыпает снова в хвосте.
function condModel() {
  const c = { free: 0, asleep: [], seated: [] };
  const sit = g => { c.free--; c.seated.push(g); };
  const check = g => { if (c.free > 0) { sit(g); return true; } c.asleep.push(g); return false; };
  c.guest = g => ({ branch: check(g) ? "seat" : "sleep" });
  c.table = () => { c.free++; return { branch: c.asleep.length ? "forgot" : "free" }; };
  c.signal = () => {
    if (!c.asleep.length) return { branch: "lost" };
    const g = c.asleep.shift();
    return { branch: check(g) ? "seat" : "again", g };
  };
  c.broadcast = () => {
    if (!c.asleep.length) return { branch: "lost" };
    const woken = c.asleep.splice(0), lucky = woken.filter(check);
    return { branch: lucky.length < woken.length ? "some" : "all", woken, lucky };
  };
  return c;
}

// Pool: порядок поиска как в sync/pool.go (Go 1.27.3): своя private, своя shared с головы, чужая shared с хвоста, victim, New.
function poolModel(ps) {
  const shelf = () => Array.from({ length: ps }, () => ({ own: null, shared: [] }));
  const m = { shelves: shelf(), victim: null, made: 0 };
  const steal = (list, from) => { for (let i = 0; i < ps; i++) { const s = list[(from + i) % ps]; if (s.shared.length) return s.shared.shift(); } return null; };
  m.get = p => {
    const own = m.shelves[p];
    let mug = own.own;
    own.own = null;
    if (mug === null && own.shared.length) mug = own.shared.pop();
    if (mug !== null) return { from: "own", mug };
    if ((mug = steal(m.shelves, p + 1)) !== null) return { from: "steal", mug };
    if (m.victim) {
      const old = m.victim[p];
      mug = old.own;
      old.own = null;
      if (mug === null) mug = steal(m.victim, p);
      if (mug !== null) return { from: "victim", mug };
      m.victim = null;
    }
    return { from: "new", mug: ++m.made };
  };
  m.put = (p, mug) => {
    const s = m.shelves[p];
    if (s.own === null) { s.own = mug; return { to: "private" }; }
    s.shared.push(mug);
    return { to: "shared" };
  };
  const all = list => (list || []).flatMap(s => [...(s.own === null ? [] : [s.own]), ...s.shared]);
  m.box = () => all(m.victim);
  m.gc = () => { const lost = m.box(), moved = all(m.shelves); m.victim = m.shelves; m.shelves = shelf(); return { lost, moved }; };
  return m;
}

const LAB_DISHES = ["🍕", "🍜", "🥗", "🍰", "🍣", "🍔"], LAB_SLEEPERS = 3;
const labNames = list => list.map(s => `G${s.g}`).join(", ");

// Каждый пульт отдаёт: labels и off — подписи и запреты кнопок, press[i]() — что произошло, view() — что нарисовать.
const LABS = {
  channel(size) {
    const c = chanModel(size);
    let last = 0, count = 0;
    const dish = () => LAB_DISHES[count % LAB_DISHES.length];
    return {
      labels: () => [`pass <- ${dish()}`, "<-pass", "close(pass)"],
      off: () => [c.crashed || c.sendq.length === LAB_SLEEPERS, c.crashed || c.recvq.length === LAB_SLEEPERS, c.crashed],
      view: () => ({
        left: c.sendq.map(s => `G${s.g} ${s.value}`), right: c.recvq.map(s => `G${s.g}`), cells: c.buf,
        marks: c.buf.map((_, i) => ["recvx", "sendx"].filter(x => size > 1 && c[x] === i).join(" ")),
        queues: [`${c.count}/${size}`, c.closed ? "1" : "0"], tag: c.crashed ? "💥 паника" : c.closed ? "закрыт" : "открыт"
      }),
      press: [
        () => {
          const g = ++last, what = dish(), before = c.count, e = c.send(g, what), side = "left";
          count++;
          if (e.branch === "closed") return { event: "send-closed", side, tone: "stop", text: `**Паника:** G${g} отправил ${what} в закрытый канал. \`send on closed channel\`, программа упала.`, deep: "Проверка `closed` — самая первая." };
          if (e.branch === "direct") return { event: "send-direct", side, text: `G${g} увидел спящего G${e.to.g} и записал ${what} прямо в его стек. Сам не засыпал.`, deep: `\`sendDirect\`, потом \`goready(G${e.to.g})\`.${size ? " Буфер не понадобился: раз читатель спал, там было пусто." : ""}`, fly: [["left", "right", what]] };
          if (e.branch === "buffer") return { event: "send-buffer", side, text: `G${g} положил ${what} в \`buf[${e.at}]\` и пошёл дальше.`, deep: `\`qcount\` ${before} → ${c.count}${size > 1 ? `, \`sendx\` ${e.at} → ${c.sendx}` : ""}. Спящих читателей не было.`, fly: [["left", `cell${e.at}`, what]] };
          return { event: "send-park", side, text: `G${g} заснул с ${what}: ${size ? "буфер полон" : "буфера нет"}, а читателя нет.`, deep: "`gopark`, в дампе — `[chan send]`. Блюдо осталось на его стеке, адрес — в `sudog`." };
        },
        () => {
          const g = ++last, e = c.recv(g), side = "right";
          if (e.branch === "closed") return { event: "recv-closed", side, tone: "stop", text: `G${g} сразу получил пустую строку и \`ok == false\`. Не заснул.`, deep: "`closed == 1` и `qcount == 0`: ждать больше нечего." };
          if (e.branch === "direct" && !size) return { event: "recv-direct", side, text: `G${g} скопировал ${e.value} прямо со стека спящего G${e.from.g} и разбудил его.`, deep: `\`recvDirect\`, потом \`goready(G${e.from.g})\`.`, fly: [["left", "right", e.value]] };
          if (e.branch === "direct") return { event: "recv-direct", side, text: `G${g} взял ${e.value} из \`buf[${e.at}]\`, положил на это место ${e.from.value} спящего G${e.from.g} и разбудил его.`, deep: `Один вызов \`recv\` под одним \`lock\`. Буфер так и остался полным${size > 1 ? `, \`recvx\` теперь ${c.recvx}` : ""}.`, fly: [[`cell${e.at}`, "right", e.value], ["left", `cell${e.at}`, e.from.value]] };
          if (e.branch === "buffer") return { event: "recv-buffer", side, text: `G${g} взял ${e.value} из \`buf[${e.at}]\`. \`ok == true\`.`, deep: `\`qcount\` ${c.count + 1} → ${c.count}${size > 1 ? `, \`recvx\` ${e.at} → ${c.recvx}` : ""}.${c.closed ? " Канал закрыт, но остаток отдаёт." : ""}`, fly: [[`cell${e.at}`, "right", e.value]] };
          return { event: "recv-park", side, text: `G${g} заснул: брать нечего.`, deep: "`gopark`, в дампе — `[chan receive]`. В `sudog` — адрес, куда положить блюдо." };
        },
        () => {
          const e = c.close(), side = "right";
          if (e.branch === "closed") return { event: "close-closed", side, tone: "stop", text: "**Паника:** `close of closed channel`. Закрыть канал можно один раз, программа упала.", deep: "`closechan` тоже начинает с проверки `closed`." };
          if (e.branch === "writers") return { event: "close-writers", side, tone: "stop", text: `**Паника:** в \`sendq\` ${e.writers.length > 1 ? "спали" : "спал"} ${labNames(e.writers)}. \`close\` будит отправителей, и там — \`send on closed channel\`.`, deep: "Поэтому закрывает тот, кто отправляет: он точно знает, что больше никто не шлёт." };
          return { event: "close-ok", side, text: e.readers.length ? `Канал закрыт. Проснулись все, кто спал в \`recvq\`: ${labNames(e.readers)}. У каждого пустая строка и \`ok == false\`.` : `Канал закрыт.${c.count ? " Остаток в буфере никуда не делся." : ""} Попробуй теперь прочитать и отправить.`, deep: "`closed = 1`. `close` умеет разбудить сразу всех: на этом держится отмена в `context`." };
        }
      ]
    };
  },

  rwmutex() {
    const m = rwModel();
    let last = 0;
    const count = () => (m.count < 0 ? `${m.count + RW_MAX} − 2³⁰` : String(m.count));
    const sleeping = () => m.asleep.length + m.queue.length + (m.pending !== null ? 1 : 0);
    const names = list => list.map(g => `G${g}`).join(", ");
    return {
      labels: () => ["RLock", "RUnlock", "Lock", "Unlock"],
      off: () => [m.inside.length + sleeping() >= 5, !m.inside.length, sleeping() >= 3, m.writer === null],
      view: () => ({
        left: m.writer !== null ? [`✍️ G${m.writer}`] : m.inside.map(g => `👀 G${g}`), empty: "никого",
        right: [...(m.pending !== null ? [`✍️ G${m.pending}`] : []), ...m.asleep.map(g => `👀 G${g}`), ...m.queue.map(g => `✍️ G${g}`)],
        cells: [count(), String(m.wait)], marks: null, queues: [names(m.asleep), m.pending !== null ? `G${m.pending}` : ""],
        tag: m.writer !== null ? "пишут" : m.pending !== null ? "ждёт писатель" : m.inside.length ? "читают" : "свободен"
      }),
      press: [
        () => {
          const g = ++last, e = m.rlock(g), side = "left";
          if (e.branch === "in") return { event: "rlock-in", side, text: `Читатель G${g} вошёл. Сейчас внутри читателей: ${m.inside.length}.`, deep: `\`readerCount\` = ${count()}: число положительное, писателя нет.` };
          return { event: "rlock-park", side, text: `Читатель G${g} уснул: ${m.writer !== null ? "внутри писатель" : "писатель уже ждёт, а новички встают за ним"}.`, deep: `\`readerCount\` = ${count()} — меньше нуля. Спать в \`readerSem\`.` };
        },
        () => {
          const e = m.runlock(), side = "left";
          if (e.branch === "free") return { event: "runlock-free", side, text: `Читатель G${e.g} вышел. Писателей нет, будить некого.`, deep: `\`readerCount\` = ${count()}.` };
          if (e.branch === "wait") return { event: "runlock-wait", side, text: `Читатель G${e.g} вышел. Писатель ждёт ещё ${m.wait}.`, deep: `\`readerWait\` ${m.wait + 1} → ${m.wait}: будит только последний.` };
          return { event: "runlock-wake", side, tone: "go", text: `Читатель G${e.g} был последним из тех, кого ждали, и разбудил писателя G${e.to}.`, deep: "`readerWait` дошёл до 0, и `Semrelease(&writerSem)`." };
        },
        () => {
          const g = ++last, e = m.lock(g), side = "right";
          if (e.branch === "in") return { event: "lock-in", side, text: `Писатель G${g} вошёл: внутри никого не было.`, deep: `\`readerCount\` = ${count()}. Минус закрывает дверь для новых читателей.` };
          if (e.branch === "queue") return { event: "lock-queue", side, text: `Писатель G${g} уснул за первым писателем.`, deep: "Писатели сначала берут обычный мьютекс `w` внутри `RWMutex`, и второй застрял на нём." };
          return { event: "lock-park", side, text: `Писатель G${g} уснул: ждёт, пока выйдут читатели, которые уже внутри (${m.wait}).`, deep: `\`readerCount\` = ${count()}, \`readerWait\` = ${m.wait}. Новые читатели в это число не входят.` };
        },
        () => {
          const e = m.unlock(), side = "right";
          const next = e.next === null ? "" : e.then === "in" ? ` Следом вошёл писатель G${e.next}.` : ` Следующий писатель, G${e.next}, теперь ждёт их.`;
          return { event: e.readers.length ? "unlock-readers" : "unlock-free", side, tone: "go", text: `Писатель G${e.g} вышел. ${e.readers.length ? `Вошли сразу все, кто ждал: ${names(e.readers)}.` : "Читатели не ждали."}${next}`, deep: `\`readerCount\` = ${count()}.${e.readers.length ? " `Semrelease` позвали по разу на каждого." : ""}` };
        }
      ]
    };
  },

  select() {
    const names = ["kitchen", "bar"], dish = ["🍜", "🍵"], buf = ["", ""];
    let off = false, asleep = 0, last = 0, total = "";
    const live = i => i === 0 || !off;
    const put = i => () => {
      if (asleep) {
        const g = asleep, other = live(1 - i) ? ` и вычеркнул себя из очереди \`${names[1 - i]}\`` : "";
        asleep = 0;
        return { event: "select-woken", side: "left", text: `G${g} спал в \`select\`: получил ${dish[i]} прямо в стек${other}.`, deep: "Канал увидел его в `recvq` и сделал `sendDirect`, буфер не понадобился.", fly: [["right", "left", dish[i]]] };
      }
      buf[i] = dish[i];
      return { event: `put-${names[i]}`, side: "right", text: `${dish[i]} стоит в окне \`${names[i]}\`: эта ветка готова.`, deep: "Никто не спал, поэтому заказ лёг в буфер.", fly: [["right", `cell${i}`, dish[i]]] };
    };
    const ready = () => [0, 1].filter(i => live(i) && buf[i]);
    return {
      labels: () => ["🍜 кухня", "🍵 бар", "select", "× 1000", off ? "вернуть bar" : "bar = nil"],
      off: () => [Boolean(buf[0]), off || Boolean(buf[1]), Boolean(asleep), Boolean(asleep), Boolean(asleep)],
      view: () => ({
        left: asleep ? [`⏸ G${asleep}`] : [], empty: "никто не спит", right: total ? [total] : [], emptyRight: "ещё не запускали",
        cells: buf, marks: ["kitchen", off ? "nil" : "bar"], queues: asleep ? [`G${asleep}`, live(1) ? `G${asleep}` : ""] : ["", ""], tag: off ? "bar = nil" : "оба открыты"
      }),
      press: [
        put(0), put(1),
        () => {
          const g = ++last, able = ready();
          if (!able.length) {
            asleep = g;
            return { event: off ? "select-nil" : "select-park", side: "left", text: `Готовых веток нет, и G${g} уснул ${live(1) ? "сразу в двух очередях" : "только у кухни: ветки с `nil` как будто нет"}.`, deep: live(1) ? "По одному `sudog` на ветку, в дампе — `[select]`." : "Канал `nil` никогда не бывает готов, `selectgo` его просто пропускает." };
          }
          const i = able[Math.floor(Math.random() * able.length)];
          buf[i] = "";
          return { event: able.length > 1 ? "select-random" : "select-one", side: "left", text: `G${g} взял ${dish[i]} из \`${names[i]}\`. ${able.length > 1 ? "Готовы были обе ветки, выпала эта." : "Готова была только эта ветка."}`, deep: able.length > 1 ? "Ветки перемешаны перед проверкой: порядок в коде не важен." : "Одна готовая ветка — выбирать не из чего.", fly: [[`cell${i}`, "left", dish[i]]] };
        },
        () => {
          const hits = [0, 0];
          for (let i = 0; i < 1000; i++) hits[off ? 0 : Math.floor(Math.random() * 2)]++;
          total = `${hits[0]} : ${hits[1]}`;
          return { event: "select-thousand", side: "right", text: `Тысяча \`select\`, оба окна всё время полные: кухня — ${hits[0]}, бар — ${hits[1]}.`, deep: off ? "Ветка с `nil` не сработала ни разу." : "На настоящем Go из миллиона вышло 499 626 : 500 374." };
        },
        () => {
          off = !off;
          buf[1] = "";
          return { event: off ? "bar-off" : "bar-on", side: "right", text: off ? "`bar = nil`: ветка с баром выключена." : "Бар снова открыт.", deep: off ? "Так выключают ветку, которая больше не нужна: например, канал уже закрыт." : "" };
        }
      ]
    };
  },

  cond() {
    const c = condModel(), names = list => list.map(g => `G${g}`).join(", ");
    let last = 0;
    return {
      labels: () => ["Гость", "Столик +1", "Signal", "Broadcast"],
      off: () => [c.asleep.length >= LAB_SLEEPERS, c.free >= 3, false, false],
      view: () => ({ left: c.seated.slice(-4).map(g => `🍽️ G${g}`), empty: "пусто", right: c.asleep.map(g => `💤 G${g}`), cells: ["📖", String(c.free)], marks: null, queues: [names(c.asleep)], tag: "" }),
      press: [
        () => {
          const g = ++last, e = c.guest(g), side = "left";
          if (e.branch === "seat") return { event: "guest-seat", side, tone: "go", text: `G${g} взял книгу, увидел свободный столик и сел.`, deep: `До \`Wait\` дело не дошло. ${c.asleep.length ? "А те, кто на диване, про этот столик так и не узнали." : ""}` };
          return { event: "guest-sleep", side, text: `G${g} взял книгу, увидел 0, отдал её и уснул на диване.`, deep: "`Wait`: номерок, `book.Unlock()`, сон. Книга свободна." };
        },
        () => {
          const e = c.table(), side = "right";
          if (e.branch === "forgot") return { event: "table-forgot", side, tone: "stop", text: `Столик свободен, а ${names(c.asleep)} ${c.asleep.length > 1 ? "спят" : "спит"}: позвонить забыли.`, deep: "`Cond` не следит за переменной. Поменял условие — позвони сам: `Signal` или `Broadcast`." };
          return { event: "table-free", side, text: `Свободных столиков: ${c.free}. Ждать пока некому.`, deep: "Следующий гость увидит это в книге сам, звонок ему не нужен." };
        },
        () => {
          const e = c.signal(), side = "right";
          if (e.branch === "lost") return { event: "ring-lost", side, tone: "stop", text: "Диван пуст, и звонок пропал. Следующий гость о нём не узнает.", deep: "Канал бы значение сохранил, а `Cond` звонков не помнит." };
          if (e.branch === "seat") return { event: "signal", also: ["signal-seat"], side, tone: "go", text: `Проснулся G${e.g}: он ждал дольше всех. Проверил книгу и сел.`, deep: "Остальные спят дальше: `Signal` будит ровно одного." };
          return { event: "signal", also: ["signal-again"], side, tone: "stop", text: `G${e.g} проснулся, взял книгу, а столиков 0. Снова уснул, теперь последним.`, deep: "Поэтому `Wait` и стоит в цикле `for`: звонок ничего не обещает." };
        },
        () => {
          const e = c.broadcast(), side = "right";
          if (e.branch === "lost") return { event: "ring-lost", side, tone: "stop", text: "Диван пуст: будить некого, звонок пропал.", deep: "`Cond` звонков не помнит." };
          const rest = e.woken.filter(g => !e.lucky.includes(g));
          return { event: "broadcast", also: [`broadcast-${e.branch}`], side, tone: rest.length ? "now" : "go", text: `Проснулись все: ${names(e.woken)}. ${e.lucky.length ? `Сели: ${names(e.lucky)}.` : "Не сел никто."}${rest.length ? ` Снова уснули: ${names(rest)}.` : ""}`, deep: rest.length ? "Столиков на всех не хватило, и часть проснулась зря. Для одного столика лучше `Signal`." : "`Broadcast` нужен, когда перемена касается всех." };
        }
      ]
    };
  },

  memory(size, last) {
    // Второй пульт начинается с тем же режимом, что был: «Сначала» не выключает atomic.
    const m = { letter: false, flag: false, buffer: ["letter", "flag"], atomic: Boolean(last?.atomic), seen: [] };
    const out = what => { m.buffer = m.buffer.filter(x => x !== what); m[what] = true; };
    const reset = () => Object.assign(m, { letter: false, flag: false, buffer: ["letter", "flag"], seen: [] });
    return {
      get atomic() { return m.atomic; },
      labels: () => ["✉️ выпустить", "🚩 выпустить", "Посмотреть", `atomic: ${m.atomic ? "вкл" : "выкл"}`],
      off: () => [m.letter, m.flag, false, false],
      view: () => ({ left: m.buffer.map(x => (x === "letter" ? "✉️ письмо" : "🚩 флажок")), empty: "буфер пуст", right: m.seen, emptyRight: "ещё не смотрела", cells: [m.letter ? "✉️" : "—", m.flag ? "🚩" : "—"], marks: null, queues: [], tag: m.atomic ? "atomic" : "без барьера" }),
      press: [
        () => { out("letter"); return { event: "out-letter", side: "left", text: "Письмо вышло из буфера и лежит в общей памяти.", deep: m.flag ? "Но флажок вышел раньше: кто успел посмотреть, того уже обманули." : "Флажка ещё нет, поэтому хозяйка пока не придёт.", fly: [["left", "cell0", "✉️"]] }; },
        () => {
          if (m.atomic && m.buffer.includes("letter")) return { event: "flag-held", side: "left", tone: "go", text: "Не выйдет: письмо ещё в буфере, и флажок обязан ждать его.", deep: "`Store` на arm64 — это `STLR`: сначала все прежние записи, потом он сам. На x86 порядок записей и так сохраняется." };
          const early = m.buffer.includes("letter");
          out("flag");
          return { event: "out-flag", side: "left", text: early ? "Флажок обогнал письмо и уже виден всем." : "Флажок вышел следом за письмом.", deep: early ? "Для самого почтальона ничего не изменилось, поэтому процессору так можно." : "Порядок получился правильный. Без `atomic` — по везению.", fly: [["left", "cell1", "🚩"]] };
        },
        () => {
          const side = "right";
          if (!m.flag) { m.seen = ["флажка нет"]; return { event: "look-early", side, text: "Флажок опущен. Хозяйка подождёт и посмотрит позже.", deep: "Пока флажка нет, обещать ей нечего." }; }
          if (!m.letter) { m.seen = ["🚩", "письма нет"]; return { event: "look-fooled", side, tone: "stop", text: "Обман! Флажок поднят, а ящик пустой.", deep: "На M2 Pro так выходило до 114 тысяч раз на 3 000 000. Теперь включи `atomic`." }; }
          m.seen = ["🚩", "✉️"];
          return { event: "look-ok", side, tone: "go", text: "Флажок поднят, письмо на месте. Всё честно.", deep: m.atomic ? "С `atomic` иначе и быть не может." : "На этот раз повезло с порядком." };
        },
        () => { m.atomic = !m.atomic; reset(); return { event: m.atomic ? "atomic-on" : "atomic-off", side: "left", text: m.atomic ? "Теперь флажок поднимают через `Store`, а читают через `Load`. Почтальон снова сделал обе записи." : "Снова обычные переменные. Обе записи лежат в буфере.", deep: "" }; }
      ]
    };
  },

  pool() {
    const m = poolModel(2), hands = [[], []];
    let note = "";
    const mug = n => `☕️${n}`, row = list => list.map(mug).join(" ");
    const FROM = { own: "со своей полки", steal: "с чужой полки", victim: "из коробки", new: "новая" };
    const get = p => () => {
      const e = m.get(p), side = "left";
      hands[p].push(e.mug);
      note = `${mug(e.mug)} ${FROM[e.from]}`;
      const text = { own: `Гость на P${p} взял ${mug(e.mug)} со своей полки.`, steal: `На полке P${p} пусто. Гость взял ${mug(e.mug)} с чужой.`, victim: `На полках пусто, но в коробке нашлась ${mug(e.mug)}. Гость её спас.`, new: `Кружек для P${p} нигде нет. \`New\` сделал ${mug(e.mug)}.` }[e.from];
      const deep = { own: "Самый дешёвый путь: ни замка, ни очереди.", steal: "Только с общей части чужой полки и с другого конца. Чужую `private` взять нельзя.", victim: "`victim` проверяют после всех полок: пусть забытое успевает состариться.", new: m.shelves.some(s => s.own !== null) ? "На другой полке кружка есть, но она в `private`: её может взять только хозяин." : "Вот эту работу пул и должен экономить." }[e.from];
      return { event: `get-${e.from}`, side, tone: e.from === "new" ? "stop" : "go", text, deep };
    };
    const put = p => () => {
      const what = hands[p].shift(), e = m.put(p, what);
      note = `${mug(what)} на полку P${p}`;
      return { event: `put-${e.to}`, side: "right", text: `Гость на P${p} вернул ${mug(what)} ${e.to === "private" ? "на своё место: оно было свободно" : "на общую часть полки: своё место занято"}.`, deep: e.to === "private" ? "`private` — одна кружка, которую берёт только этот P." : "Отсюда её может взять и чужой процессор." };
    };
    return {
      labels: () => ["Get P0", "Put P0", "Get P1", "Put P1", "🧹 уборка"],
      off: () => [hands[0].length >= 2, !hands[0].length, hands[1].length >= 2, !hands[1].length, false],
      view: () => ({
        left: hands.flatMap((list, p) => list.map(n => `P${p}: ${mug(n)}`)), empty: "никто не пьёт", right: note ? [note] : [], emptyRight: "ещё не брали",
        cells: m.shelves.flatMap(s => [s.own === null ? "" : mug(s.own), row(s.shared)]), marks: null, queues: [row(m.box()), String(m.made)], tag: ""
      }),
      press: [get(0), put(0), get(1), put(1), () => {
        const { lost, moved } = m.gc(), side = "right";
        note = "";
        const text = lost.length ? `Уборщик выбросил ${row(lost)}${moved.length ? ` и переставил в коробку ${row(moved)}` : ""}.` : moved.length ? `Уборщик переставил в коробку ${row(moved)}. Их ещё можно спасти.` : "Убирать нечего: полки и коробка пустые.";
        return { event: lost.length ? "gc-lost" : moved.length ? "gc-moved" : "gc-empty", side, tone: lost.length ? "stop" : "now", text, deep: lost.length ? "Вторая сборка подряд: кто не пригодился, тот потерян." : "`poolCleanup`: полки становятся коробкой (`victim`), прежняя коробка — мусором. Кружки в руках не трогают." };
      }]
    };
  },

  mutex() {
    const m = mutexModel();
    let last = 0;
    const bits = () => [m.state >> 3, m.state >> 2 & 1, m.state >> 1 & 1, m.state & 1];
    const sum = () => { const [w, s, k, l] = bits(); return [l && "1", k && "2", s && "4", w && (w > 1 ? `${w} × 8` : "8")].filter(Boolean); };
    const state = before => `\`state\` ${before} → ${m.state}${sum().length > 1 || m.state > 8 ? ` = ${sum().join(" + ")}` : ""}.`;
    const act = fn => { const before = m.state; return { ...fn(), before }; };
    return {
      labels: () => ["Lock", "Unlock", m.woken ? `G${m.woken.g} добежал` : "Добежал", "+1 мс"],
      off: () => [m.sleepers.length + (m.woken ? 1 : 0) >= LAB_SLEEPERS, m.owner === null, !m.woken, !m.sleepers.length && !m.woken],
      view: () => ({
        left: m.owner === null ? [] : [`🔑 G${m.owner}`], empty: "ключ на крючке",
        right: [...(m.woken ? [`⏰ G${m.woken.g}`] : []), ...m.sleepers.map(s => `G${s.g}`)],
        cells: bits().map(String), marks: null, tag: m.state & 1 ? "закрыт" : m.state & 4 ? "голодание" : "открыт",
        queues: [String(m.state), m.sleepers.length ? `${Math.floor(m.now - m.sleepers[0].since)} мс` : ""]
      }),
      press: [
        () => {
          const g = ++last, e = act(() => m.lock(g)), side = "left";
          if (e.branch === "fast") return { event: "lock-fast", side, text: `G${g} взял ключ с первой попытки.`, deep: `Быстрый путь: одна операция \`CAS\`. ${state(e.before)}` };
          if (e.branch === "barge") return { event: "lock-barge", side, text: `G${g} проскочил: ключ висел на крючке, а разбуженный G${m.woken.g} ещё не добежал.`, deep: `${state(e.before)} Разбуженный об этом пока не знает.` };
          return { event: "lock-park", side, text: `G${g} заснул в хвосте очереди: ${e.before & 4 ? "идёт голодание, хватать ключ нельзя" : "ключ занят"}.`, deep: `${state(e.before)} В дампе — \`[sync.Mutex.Lock]\`.` };
        },
        () => {
          const e = act(() => m.unlock()), side = "right";
          if (e.branch === "handoff") return { event: "unlock-handoff", side, tone: "go", text: `G${e.g} отдал ключ G${e.to} **прямо в руки**. Проскочить никто не мог.`, deep: `${state(e.before)}${e.calm ? " Голодание выключено." : " Голодание остаётся: следующий тоже ждёт давно."}` };
          if (e.branch === "wake") return { event: "unlock-wake", side, text: `G${e.g} повесил ключ и разбудил G${e.to}. Теперь решай, кто успеет первым: он или новичок.`, deep: `${state(e.before)} Ключ при этом ничей.` };
          return { event: "unlock-free", side, text: `G${e.g} повесил ключ. ${m.woken ? `G${m.woken.g} уже разбужен, второго не будим.` : "Никто не спал, будить некого."}`, deep: state(e.before) };
        },
        () => {
          const e = act(() => m.run()), side = "right";
          if (e.branch === "took") return { event: "woken-took", side, tone: "go", text: `G${e.g} добежал и взял ключ сам.`, deep: `${state(e.before)} Бит «разбужен» снят.` };
          if (e.branch === "starve") return { event: "woken-starve", side, tone: "stop", text: `G${e.g} опять опоздал, а ждёт уже дольше 1 мс. Он включил **режим голодания**.`, deep: `${state(e.before)} Следующий \`Unlock\` отдаст ключ ему.` };
          return { event: "woken-again", side, text: `G${e.g} добежал, а ключа нет. Засыпает снова, но теперь первым в очереди.`, deep: `${state(e.before)} Ждать дольше 1 мс он не согласен: нажми «+1 мс».` };
        },
        () => { m.tick(); return { event: "tick", side: "right", text: "Прошла миллисекунда. Для процессора это целая вечность.", deep: "Порог голодания — `starvationThresholdNs = 1e6`, ровно 1 мс." }; }
      ]
    };
  }
};

// Дерево контекстов: нажатие на узел отменяет его, «+500 мс» двигает часы.
function flowTree(root, flow) {
  const done = new Set(), { nodes } = flow, short = { "context canceled": "✕ Canceled", "context deadline exceeded": "⏱ DeadlineExceeded" };
  let m;
  const dock = flowNode(root, `<div class="flow-dock"><div class="flow-cap is-deep" aria-live="polite"></div><div class="flow-buttons flow-ops" style="--ops:1"><button type="button" class="btn btn-primary">+500 мс</button><button type="button" class="btn" aria-label="Сначала">↺</button></div></div>`);
  const [cap, buttons] = dock.children, [tick, reset] = buttons.children;
  const panel = flowNode(root, `<div class="flow-panel"><p class="flow-clock"></p><div class="flow-tree"></div></div>`), [clock, tree] = panel.children;
  const goals = flowNode(root, `<ul class="flow-goals"></ul>`);
  const branch = parent => nodes.filter(n => n.parent === parent).map(n => `<li${n.detached ? ` class="is-cut"` : ""}><button type="button" class="flow-node" data-node="${n.id}"><strong>${escapeHtml(n.id)}</strong><code>${escapeHtml(n.code)}</code><span></span></button>${nodes.some(x => x.parent === n.id) ? `<ul>${branch(n.id)}</ul>` : ""}</li>`).join("");
  const name = list => list.map(id => `\`${id}\``).join(", ");
  function draw(events, text, deep, hit = []) {
    events.forEach(e => done.add(e));
    if (m.err.request && !m.err.mail) done.add("mail-lives");
    cap.innerHTML = flowText(text) + flowDeep(deep);
    clock.textContent = `Прошло ${m.now} мс`;
    nodes.forEach(n => {
      const el = tree.querySelector(`[data-node="${n.id}"]`), err = m.err[n.id];
      el.classList.toggle("is-stop", Boolean(err));
      el.classList.toggle("is-hit", hit.includes(n.id));
      el.lastElementChild.textContent = err ? short[err] : n.after ? `✓ ещё ${n.after - m.now} мс` : "✓ жив";
    });
    goals.innerHTML = flowGoals(flow.goals, done);
  }
  const start = () => { m = contextModel(nodes); tree.innerHTML = `<ul>${branch(null)}</ul>`; draw([], flow.hello, ""); };
  tick.onclick = () => {
    const fired = m.tick();
    if (!fired.length) return draw([], "Прошло полсекунды, все сроки ещё впереди.", "Срок хранится в контексте как момент времени, а будит таймер `time.AfterFunc`.");
    const { id, hit } = fired[0], rest = hit.slice(1);
    draw(["timeout"], `У \`${id}\` вышло время.${rest.length ? ` Вместе с ним ${rest.length > 1 ? "отменены" : "отменён"} ${name(rest)}.` : ""}`, "`Err()` = `context deadline exceeded`. Родителя и соседей это не трогает.", fired.flatMap(f => f.hit));
  };
  tree.onclick = event => {
    const id = event.target.closest("[data-node]")?.dataset.node, node = nodes.find(n => n.id === id);
    if (!node) return;
    if (node.detached) return draw([], `У \`${id}\` нет своей отмены: \`WithoutCancel\` её не возвращает.`, "Значения из родителя он видит, а отмену и срок — нет.");
    const hit = m.cancel(id), rest = hit.slice(1);
    if (!hit.length) return draw([], `\`${id}\` уже отменён. Второй вызов отмены ничего не делает.`, "Первая причина остаётся: `Err()` не меняется.");
    draw([`cancel-${id}`], `Отменили \`${id}\`.${rest.length ? ` Вместе с ним ${rest.length > 1 ? "остановились" : "остановился"} ${name(rest)}.` : " Больше никого это не задело."}`, "Отмена идёт только вниз. `cancel` вернулся, когда всё поддерево уже отменено.", hit);
  };
  reset.onclick = start;
  start();
  return { go: () => {}, redraw: () => {} };
}

function flowGoals(list, done) {
  return list.map(({ text, events }) => {
    const hit = events.filter(e => done.has(e)).length, full = hit === events.length;
    return `<li class="${full ? "is-done" : ""}">${full ? "✅" : "▫️"} ${flowText(text)}${events.length > 1 ? ` — ${hit} из ${events.length}` : ""}</li>`;
  }).join("");
}

function flowLab(root, flow) {
  if (flow.nodes) return flowTree(root, flow);
  const done = new Set();
  let size = flow.size, lab;
  const sizes = flow.sizes ? flowNode(root, `<div class="flow-options" role="group" aria-label="Размер буфера"><span>Буфер</span>${flow.sizes.map(n => `<button type="button" class="btn">${n}</button>`).join("")}</div>`) : null;
  const dock = flowNode(root, `<div class="flow-dock"><div class="flow-cap is-deep" aria-live="polite"></div>
    <div class="flow-buttons flow-ops">${flow.ops.map((text, i) => `<button type="button" class="btn${i < 2 ? " btn-primary" : ""}">${escapeHtml(text)}</button>`).join("")}<button type="button" class="btn" aria-label="Сначала">↺</button></div></div>`);
  const [cap, buttons] = dock.children, ops = [...buttons.children], reset = ops.pop();
  buttons.style.setProperty("--ops", flow.ops.length);
  buttons.classList.toggle("is-two", flow.ops.length > 4 || flow.ops.join("").length > 36); // на телефоне в одну строку не поместятся
  const stage = flowNode(root, `<div class="flow-panel"><div class="flow-stage flow-share flow-lab"></div></div>`).firstElementChild;
  const goals = flowNode(root, `<ul class="flow-goals"></ul>`);
  const lane = ([title, code, rules], id) => `<div class="flow-lane flow-code"><div class="flow-head"><span>${escapeHtml(title)}</span></div><div class="flow-slot" data-line="${id}"></div><div class="flow-rules"><code>${escapeHtml(code)}</code><ol>${rules.map(([key, text]) => `<li data-rule="${key}">${flowText(text)}</li>`).join("")}</ol></div></div>`;

  function draw({ event = "", also = [], side = "left", text, deep, tone = "now", fly = [] }) {
    const view = lab.view(), labels = lab.labels(), off = lab.off();
    ops.forEach((b, i) => { b.textContent = labels[i]; b.disabled = off[i]; });
    [event, ...also].forEach(e => e && done.add(e));
    cap.dataset.tone = tone;
    cap.innerHTML = flowText(text) + flowDeep(deep);
    flowBoxDraw(stage.children[1], flow.box, { ...view, marks: view.marks || flow.box.labels });
    [["left", view.empty || "никто не спит"], ["right", view.emptyRight || "никто не спит"]].forEach(([id, empty]) => {
      stage.querySelector(`[data-line="${id}"]`).innerHTML = view[id].map(chip => flowChip(chip)).join("") || `<span>${escapeHtml(empty)}</span>`;
    });
    stage.querySelectorAll("[data-rule]").forEach(n => n.classList.toggle("is-hot", n.dataset.rule === event));
    // Телефон показывает правила только последней операции: обе стороны в экран не помещаются.
    [...stage.children].forEach((n, i) => n.classList.toggle("is-last", i === (side === "right" ? 2 : 0)));
    goals.innerHTML = flowGoals(flow.goals, done);
    stage.querySelectorAll(".flow-move").forEach(n => n.remove());
    if (stage.offsetWidth) fly.forEach(([from, to, what], i) => flowFly(stage, what, tone, flowPoint(stage, from), flowPoint(stage, to), { delay: i * 700, fade: true }));
  }
  const start = () => {
    lab = LABS[flow.model](size, lab);
    if (sizes) [...sizes.querySelectorAll("button")].forEach((b, i) => b.setAttribute("aria-pressed", flow.sizes[i] === size));
    const box = flow.sizes ? { ...flow.box, code: size ? `make(chan string, ${size})` : "make(chan string)", cells: size } : flow.box;
    stage.innerHTML = lane(flow.left, "left") + flowBox(box) + lane(flow.right, "right");
    draw({ text: flow.hello });
  };
  ops.forEach((b, i) => { b.onclick = () => draw(lab.press[i]()); });
  reset.onclick = start;
  if (sizes) [...sizes.querySelectorAll("button")].forEach((b, i) => { b.onclick = () => { size = flow.sizes[i]; start(); }; });
  start();
  return { go: () => {}, redraw: () => {} };
}
