// v111: the English side of the primitive diagrams. For every diagram:
//   hook  — the line to remember;
//   talk  — q: an interview question, en: the answer to say aloud (docs/ANSWER_STYLE_RU.md), keys: 3–5 anchors in the order of the answer;
//   steps — one list per tab, in the order of primitives.mjs: 'story' or ['story', 'what the runtime does'].
export const EN = {
  'chan-hand': {
    hook: '**An unbuffered channel is a meeting.** Whoever comes first sleeps and waits for the other. The value is copied straight from stack to stack.',
    talk: {
      q: 'What happens when a goroutine sends on an unbuffered channel?',
      en: 'An unbuffered channel is a meeting point of two goroutines: the send completes only when another goroutine receives. If the receiver is not there yet, the sender goes to sleep in the send queue of the channel, and its thread runs other goroutines. When the receiver comes, it copies the value straight from the stack of the sleeping sender and wakes it up. It works the other way round too: if the receiver came first, the sender writes the value directly into the stack of the receiver and does not sleep at all. So an unbuffered channel passes a value and synchronizes two goroutines at the same time.',
      keys: ['a meeting point of two goroutines', 'the first one sleeps in a queue', 'copied from stack to stack', 'passes a value and synchronizes']
    },
    steps: [[
      ['The cook has a 🍕 ready: it lies in the variable `dish`, on the stack of the cook’s goroutine. The waiter is still in the hall.', '`make` created an `hchan` struct on the heap. It has no buffer, but it has two queues of sleepers: `sendq` and `recvq`.'],
      '**Guess:** the cook reaches `pass <- dish`, and there is no waiter at the window. What will the cook do?',
      ['Fall asleep: there is no shelf, so the 🍕 has nowhere to go. The thread does not stand idle, it takes another goroutine.', '`gopark`. A `sudog` record goes into `sendq`: who sleeps and where `dish` is on that stack. In a dump this is `[chan send]`.'],
      ['The waiter reaches `range pass`, finds the sleeping cook and copies the 🍕 **straight from the cook’s stack** into their own.', '`recvDirect`: one copy, past the heap. Then `goready`: the cook is back in the run queue.'],
      ['Now both work: the waiter serves the 🍕, the cook starts the 🍜.', 'Only the string header was copied: a pointer and a length, 16 bytes. The letters stayed where they were.'],
      ['This time the waiter comes back first. The 🍜 is not ready, so now the waiter falls asleep.', 'The waiter is in `recvq`, and the `sudog` holds the address of their `dish`: the value will be put right there. In a dump this is `[chan receive]`.'],
      ['The cook reaches `pass <- dish`, sees the sleeping waiter and writes the 🍜 **straight into the waiter’s stack**. The cook does not sleep.', '`sendDirect`. An exchange over a channel is the only place where one goroutine writes to the stack of another.'],
      ['No more dishes. `close(pass)` means “nothing more will come”.', '`closed = 1`. Everybody asleep in `recvq` would be woken by `close` at once.'],
      ['The waiter comes back to the window, and the channel is closed. `range` ends the loop by itself, no `break` needed.', 'Every round of `range` is `dish, ok := <-pass`. When `ok == false`, the loop is over.']
    ]]
  },
  'chan-buffer': {
    hook: '**A buffer is a shelf.** While there is room, the sender does not sleep; when the shelf is full, it does. What was put first leaves first.',
    talk: {
      q: 'What does a channel buffer change, and what does it not change?',
      en: 'A buffer is a small queue inside the channel, so a sender does not have to wait for a receiver while there is a free slot. For example, with a buffer of two, a producer can send two values and go on working. The third send still blocks, because the buffer only delays waiting, it does not remove it. The order does not change: values come out in the order they went in. And closing the channel does not lose what is inside: the receiver first takes everything that is left in the buffer, and only then gets ok equal to false.',
      keys: ['a queue inside the channel', 'a free slot — no waiting', 'a full buffer blocks the sender', 'first in, first out', 'close keeps what is left']
    },
    steps: [[
      ['The cook puts the 🍕 on the shelf and **does not sleep**: there is room, and the waiter is not needed yet.', 'A copy from the stack to the heap: `buf[sendx] = dish`, then `sendx` moves on.'],
      ['The 🍜 takes the second place. No waiting again.', '`buf` is a ring: after the last cell comes cell zero, so `sendx` is 0 again.'],
      '**Guess:** the 🥗 is ready, but the shelf is full. What happens at `pass <- dish`?',
      ['The cook falls asleep, and the 🥗 stays on the cook’s stack. A buffer does not remove waiting, it only puts it off.', '`qcount == dataqsiz`: no room. A `sudog` with the address of the 🥗 waits in `sendq`.'],
      ['The waiter comes and takes the 🍕: what was put first leaves first.', 'A copy from the heap to the stack: `dish = buf[recvx]`. Through a buffer it takes two copies instead of one.'],
      ['And right away the waiter puts the 🥗 from the sleeping cook’s stack into this cell and wakes the cook. The cook does not have to send again.', 'It is one call of `recv` under one `lock`. `recvx` is now 1: the 🍜 leaves next, so the order is safe.'],
      ['No more dishes: `close(pass)`. The 🍜 and the 🥗 are still on the shelf.', 'Only the flag has changed: `closed = 1`. The buffer is untouched.'],
      '**Guess:** the channel is closed. Are the 🍜 and the 🥗 lost?',
      ['No: a closed channel gives away everything that is left in it. The waiter takes the 🍜 from `buf[1]`.', 'It is the end only when `closed == 1` and `qcount == 0` together.'],
      ['And the 🥗 too, from `buf[0]`: reading has gone round the ring.', 'The runtime clears the empty cell, or the garbage collector would think the string is still needed.'],
      ['The shelf is empty and the channel is closed. Only now does `range` end the loop.', '`closed == 1` and `qcount == 0`: the receive returned `ok == false`.']
    ]]
  },
  'chan-close': {
    hook: '**`close` means “nothing more will come”.** The reader takes what is left and then gets `ok == false` at once; a send after `close` panics.',
    talk: {
      q: 'What can you do with a closed channel?',
      en: 'Closing a channel tells the receivers that no more values will come. Receiving from a closed channel is always safe. First you get the values that are left in the buffer, and after that every receive returns immediately with the zero value and ok equal to false, so a range loop ends by itself. Sending is a different story: a send on a closed channel panics, and so does a second close. That is why the rule is simple: the goroutine that sends closes the channel, and it does it only once. If there are several senders, I wait for all of them with a WaitGroup and then close the channel.',
      keys: ['close means no more values', 'receivers drain the buffer', 'then zero value, ok is false', 'send or second close panics', 'the sender closes, once']
    },
    steps: [[
      ['The cook puts the last dish on the shelf, a 🍜.', 'A buffer for one value: the ring `buf` has a single cell.'],
      ['And closes the channel: “nothing new will come”. The 🍜 stays on the shelf.', '`closed = 1`. You cannot close it twice: the panic is `close of closed channel`.'],
      ['The waiter takes the 🍜. `ok == true`: this is a real dish.', 'The channel is closed, but `qcount == 1`: the rest is given away first.'],
      '**Guess:** the channel is closed, the shelf is empty, and the waiter does `<-pass` again. Will the waiter fall asleep?',
      ['No, the channel answers at once: an empty string and `ok == false`. Ask a hundred times, the answer is the same.', '`closed == 1` and `qcount == 0`: the runtime clears `dish` and returns. Nobody joins `recvq`.'],
      '**Guess:** the cook forgot that the channel is closed and puts a 🍰 on the shelf: `pass <- "cake"`. What happens?',
      ['**A panic:** `send on closed channel`. So the one who sends closes the channel, and only once.', '`chansend` checks `closed` first of all, before the queues and the buffer.']
    ]]
  },
  'mutex-lost': {
    hook: '**`x += 1` is three actions.** Another goroutine can get in between the read and the write, and somebody’s write is lost.',
    talk: {
      q: 'Why is a plain counter not safe when two goroutines change it?',
      en: 'Because an increment looks like one action, but it is three: read the value, add to it, write it back. Say an account holds one hundred, and two goroutines deposit fifty and thirty at the same time. Both read one hundred. The first writes one hundred and fifty, and then the second writes one hundred and thirty, so the first deposit is lost. There is no error and no panic. It is also rare: a few dozen cases in two hundred thousand runs, so ordinary tests stay green. That is why I run go test with the race flag, and protect the balance with a mutex or an atomic.',
      keys: ['read, add, write back', 'both read the old value', 'the second write wins', 'rare, so tests stay green', 'race flag; mutex or atomic']
    },
    steps: [[
      ['Anna deposits 50 ₽. First she **reads** the balance onto her stack: 100.', '`balance += 50` is not one action but three: read, add, write.'],
      ['Boris does the same with his 30 ₽ and also reads 100: Anna has not written anything yet.', 'The goroutines run on different cores, and nobody promised any order between them.'],
      ['Each of them counts on their own. Anna gets 150, Boris gets 130.', 'Both sums are right, but both start from the same old balance.'],
      'Anna writes 150. So far so good.',
      '**Guess:** now Boris runs `balance = b`. How much will be in the safe: 130, 150 or 180?',
      ['130. Boris overwrote Anna’s write, and her 50 ₽ **are gone**. No error, no panic.', 'Real runs: out of 200,000 such pairs the money was lost from 21 to 112 times. A plain test is almost always green; `go test -race` catches it at once.']
    ]]
  },
  'mutex-lock': {
    hook: '**A mutex is one key.** Whoever has it is inside, the others sleep. `Unlock` wakes the first in the queue, but that one takes the key by itself.',
    talk: {
      q: 'What does a goroutine do when the mutex is already locked?',
      en: 'A mutex lets one goroutine at a time into a critical section. If it is free, Lock is a single compare-and-swap and the scheduler is not involved. If it is taken, the goroutine first spins for a very short time, because the owner may be about to leave. Then it goes to sleep in a queue, and its core runs other goroutines. Unlock opens the mutex and wakes the first sleeper. An important detail: in normal mode the mutex is not handed over. The woken goroutine has to take it itself and may lose to a newcomer. Unlock also publishes data: whoever locks next sees everything written before the Unlock.',
      keys: ['one goroutine at a time', 'free: one compare-and-swap', 'spin a little, then sleep', 'Unlock wakes, does not hand over', 'the next owner sees the writes']
    },
    steps: [[
      ['Anna is the first to reach `mu.Lock()`. The key is there: she takes it and goes in.', 'The fast path: one `CAS`, `state` 0 → 1. The scheduler does not even know.'],
      '**Guess:** Boris reaches `mu.Lock()` too, and there is no key. Does he fall asleep at once?',
      ['Not at once. First he hangs around the door for a moment: maybe Anna is about to leave.', 'Up to 4 short pauses: on x86 each is 30 `PAUSE` instructions, on arm64 about 30 ns. Only if there are several cores, somebody else is running, and the local queue of this P is empty.'],
      ['Still no key, and Boris falls asleep. The core is free for other goroutines.', '`state` = 9: locked (1) and one sleeper (8). The queue of sleepers belongs to the semaphore `sema`. In a dump this is `[sync.Mutex.Lock]`.'],
      ['Anna is alone at the safe: she reads 100 and writes 150. Nobody can get in between.', 'Boris sleeps: right now he takes neither a core nor a thread.'],
      ['Anna leaves and hangs the key back. Somebody is asleep, so `Unlock` wakes the first in the queue.', '`state` 9 → 8 → 2: the lock is open, no sleepers are left, and the bit “one has been woken” is set.'],
      ['Boris wakes up and takes the key **himself**: nobody hands it to him. If somebody quicker were nearby, the key would be theirs.', '`CAS` again, `state` 2 → 1. What saves Boris from waiting forever is in the next diagram.'],
      ['Boris already sees 150 and writes 180. All the money is there.', '`Unlock` does more than open the door: whoever comes in next is sure to see everything Anna wrote before it.'],
      ['Boris leaves. The key is on the hook, nobody waits.', 'The fast path of `Unlock`: subtract 1, get 0, nobody to wake.']
    ]]
  },
  'mutex-starve': {
    hook: '**Usually the quicker one gets the key.** But if somebody has waited for more than 1 ms, the key is given straight into their hands.',
    talk: {
      q: 'Is sync.Mutex fair? What is starvation mode?',
      en: 'By default it is not fair, and that is on purpose. When a mutex is unlocked, a goroutine that is already running can take it before the one that has just been woken. That is faster. But then one goroutine in a hot loop could keep the mutex forever. So Go has a second mode. If a goroutine has waited for more than one millisecond, it switches the mutex to starvation mode. Now Unlock gives the mutex directly to the first waiter, and newcomers join the end of the queue. As soon as the queue is empty or waiting is short again, the mutex goes back to normal mode.',
      keys: ['not fair on purpose', 'a running goroutine beats a woken one', 'waited over 1 ms: starvation mode', 'direct handoff to the first waiter', 'back to normal when waits are short']
    },
    steps: [[
      ['Vera is inside, counting the money. Boris sleeps at the door.', '`state` = 9: locked (1) and one sleeper (8).'],
      ['Vera hangs the key up, and `Unlock` wakes Boris.', '`state` = 2. Boris is only in the run queue: he still has to get to a core.'],
      ['But Vera is already on a core. She starts a new round and takes the key first.', '`CAS`, `state` 2 → 3. It is by design: giving the key to somebody who is already running is faster than waiting for a sleeper.'],
      ['Boris arrives, and the door is locked. He falls asleep again, but now he is **first** in the queue, not last.', '`state` 3 → 9. Whoever has already waited goes to the front: `queueLifo = true`.'],
      '**Guess:** Vera keeps going round the loop without a stop. Can Boris wait like this forever?',
      ['No. He woke up again, was late again, but he has now waited for **more than 1 ms**, so he turns on starvation mode.', '`state` = 13: locked (1), starving (4), one sleeper (8).'],
      ['The rules have changed: Vera does not hang the key on the hook, she puts it **straight into Boris’s hands**.', '`Semrelease` with `handoff`: Boris starts at once, in her place. Newcomers do not grab the key now, they join the end of the queue.'],
      ['Boris was the last in the queue, so he turned starvation off right away. Now Vera sleeps at the door.', '`state` = 9. Normal mode is much faster, so it comes back as soon as the queue is empty or the next one has waited less than 1 ms.']
    ]]
  },
  'mutex-forgot': {
    hook: '**`Lock`, and on the very next line `defer Unlock`.** Then the key comes back however you leave the function.',
    talk: {
      q: 'What happens if a function returns without unlocking the mutex?',
      en: 'The mutex stays locked forever, because it does not know who holds it and does not unlock itself. The usual way to get there is an early return: the function locks, checks something, returns an error, and the Unlock at the bottom never runs. The next goroutine that calls Lock sleeps, and so does everyone after it. The service does not crash: the deadlock message appears only when all goroutines are asleep. In a dump you see a crowd waiting in Lock. The cure is defer Unlock right after Lock: it runs on every return and on a panic too. The price is that the lock is held until the function ends.',
      keys: ['locked forever', 'early return skips Unlock', 'no crash, a crowd in the dump', 'defer right after Lock', 'held until the function ends']
    },
    steps: [[
      ['Anna took the key and went in.', '`state` = 1.'],
      'There is not enough money, and the function leaves through `return`. It never gets to `mu.Unlock()`.',
      '**Guess:** Anna is gone. Boris brings 30 ₽ and reaches `mu.Lock()`. What will happen to him?',
      ['He will sleep forever: Anna took the key with her. And so will everyone who comes to the safe.', 'The service will not crash. The runtime prints `all goroutines are asleep - deadlock!` only when **all** of them sleep. You find it in a dump: a crowd in `[sync.Mutex.Lock]`.']
    ], [
      ['The same Anna and the same empty safe. But right after `Lock` there is `defer mu.Unlock()`.', '`state` = 1.'],
      ['Not enough money, `return` — and `defer` puts the key back by itself.', 'It works however you leave: on an early `return` and on a panic.'],
      ['Boris calmly takes the key and puts in his 30 ₽.', 'The price of `defer`: the key is held until the end of the function. Do not do long work, such as a network call, under a lock.']
    ]]
  },
  'select-both': {
    hook: '**Several cases are ready — `select` takes a random one.** So no channel can crowd out the others.',
    talk: {
      q: 'How does select choose when several cases are ready?',
      en: 'It chooses at random. The order of the cases in the code means nothing. Each time, select shuffles the cases and runs the first one that is ready in the shuffled order. I checked it: in a million selects with two ready channels, each case ran about half a million times. This is done so that a busy channel cannot starve the others. The practical consequence is that you cannot give a case priority just by writing it first. If cancellation must win, I check the context separately before the select, or once more after it.',
      keys: ['a random ready case', 'order in code means nothing', 'no channel starves the others', 'no priority for the first case']
    },
    steps: [[
      ['The soup is ready, and so is the tea. The waiter comes to the `select`.', 'Both cases can run right now, there is no need to sleep.'],
      '**Guess:** both cases are ready. Will the upper one run because it comes first?',
      ['No, a random one. The order of the cases in the code means nothing: this time it was the bar.', '`selectgo` shuffles the cases every time and takes the first ready one from the shuffled list.'],
      ['The 🍜 has not gone anywhere: it will wait for the next `select`.', 'A real run: out of 1,000,000 `select`s with both cases ready the upper one ran 499,626 times.']
    ]]
  },
  'select-sleep': {
    hook: '**A sleeping `select` stands in all the queues at once.** One channel wakes it, and it removes itself from the others.',
    talk: {
      q: 'What does select do when no case is ready?',
      en: 'It puts the goroutine to sleep in the queues of all its channels at the same time. For example, a worker waits for a new job or for cancellation: it stands in the queue of the jobs channel and in the queue of the done channel. Whichever happens first wakes it. If a sender comes, it writes the value directly to the stack of the sleeping goroutine. If two channels become ready together, only one of them wins. After waking up, the goroutine removes itself from all the other queues, otherwise somebody would hand a value to a goroutine that has already left.',
      keys: ['asleep in all queues at once', 'the first event wakes it', 'only one channel wins', 'leaves the other queues']
    },
    steps: [[
      'Both windows are empty. The waiter comes to the `select`.',
      '**Guess:** there is nothing to take. Where will the waiter sleep: at the kitchen or at the bar?',
      ['In both queues at once. Whoever brings an order first will wake the waiter up.', 'One `sudog` per case: a single goroutine stands in two `recvq`s. In a dump this is `[select]`.'],
      ['The tea is ready first. The bar sees a sleeper in its queue and puts the 🍵 straight onto the waiter’s stack.', 'The same `sendDirect`. If the kitchen and the bar came together, only one would win: a `CAS` on `selectDone` settles it.'],
      ['The first thing the woken waiter does is leave the queue of the kitchen.', 'Otherwise the kitchen would give the soup to somebody who has already gone. This is the job of `dequeueSudoG`.']
    ]]
  },
  'select-default': {
    hook: '**`default` means “look, but do not wait”.** In a loop without a pause such a `select` spins for nothing and eats a whole core.',
    talk: {
      q: 'What does a default case do in select?',
      en: 'It makes the select non-blocking. If some channel is ready, its case runs; if nothing is ready, default runs immediately, and the goroutine does not go to sleep. It is handy for a quick look: take a job if there is one, or drop a metric if the buffer is full. For one case plus default the compiler does not even use the general select code, it makes one non-blocking channel operation. The danger is a loop: a for with a select and an empty default never sleeps, so it spins and burns a whole core. If you want to wait, just leave default out.',
      keys: ['non-blocking select', 'nothing ready — default runs', 'try to receive or to send', 'in a loop it burns a core']
    },
    steps: [[
      'The window is empty. But this `select` has a `default` case.',
      '**Guess:** will the waiter fall asleep at the window?',
      ['No: `default` means “I am not waiting for anybody”. The waiter goes to clean a table.', 'For one case and `default` the compiler does not call `selectgo`. It is a plain receive marked “do not sleep”: `selectnbrecv`.'],
      ['The 🍜 is ready, but nobody is at the window. Now the cook falls asleep: the waiter never joined the queue.', 'The cook stands in `sendq`, as with any channel.'],
      ['The waiter looks in once more, and now the kitchen case is ready.', 'For `select`, “ready” also means a sleeping sender, not only a dish in the buffer.']
    ]]
  },
  'wg-wait': {
    hook: '**A `WaitGroup` is a counter you can sleep at.** The last `Done` wakes everybody who was waiting for zero.',
    talk: {
      q: 'How does a WaitGroup work?',
      en: 'A WaitGroup is a counter that a goroutine can wait on until it reaches zero. I call Add before I start the goroutines, each goroutine calls Done when it finishes, and Wait blocks until the counter is zero. Say I start two downloads: Add two, two goroutines, each with defer Done, and then Wait. The last goroutine that calls Done wakes everyone who waits. After Wait returns, I can safely read what those goroutines wrote before Done. It only waits: it does not collect results or errors. For errors and cancellation I take errgroup.',
      keys: ['a counter you can wait on', 'Add before go, Done at the end', 'the last Done wakes the waiters', 'results are visible after Wait', 'errors: errgroup']
    },
    steps: [[
      ['The guide writes it down first: we wait for two. `Add` comes **before** `go`, so that the counter is ready before the tourists.', 'The counter and the number of waiters are two halves of one 64-bit word. One atomic operation changes them.'],
      ['The tourists are walking. The guide reaches `wg.Wait()`: the counter is not zero, so the guide falls asleep.', '`CAS(state, state+1)`: one waiter now. In a dump this is `[sync.WaitGroup.Wait]`.'],
      ['One tourist is back, and `Done` subtracts one. The other is still walking, and the guide is still asleep.', '`Done()` is simply `Add(-1)`. It cannot go below zero: the panic is `negative WaitGroup counter`.'],
      '**Guess:** the last tourist runs `Done`. Who will wake the guide?',
      ['That very tourist. Whoever brings the counter to zero wakes everybody who was waiting.', '`state` is cleared as a whole, and `Semrelease` is called once for each waiter.'],
      ['Everyone is here, the bus leaves.', 'After `Wait` the guide is sure to see everything the tourists wrote before `Done`.']
    ]]
  },
  'wg-late': {
    hook: '**`Add` comes before `go`, or better, use `wg.Go`.** Otherwise `Wait` may see zero before the goroutine signs up.',
    talk: {
      q: 'Why must you call Add before starting the goroutine?',
      en: 'Because Wait may run before the new goroutine does. The go statement only puts a goroutine in the run queue, and nobody promises when it will start. If Add is inside the goroutine, the main goroutine can reach Wait while the counter is still zero. Then Wait returns at once, and the program goes on without the work, or even exits. It is a race, so it may show up only sometimes. Since Go 1.25 go vet catches the simplest form of this mistake. And there is a better way to write it: WaitGroup has a method called Go. It calls Add before it starts the goroutine and Done after it ends.',
      keys: ['go only queues a goroutine', 'Wait may see zero', 'returns too early, sometimes', 'go vet reports it since 1.25', 'wg.Go does it right']
    },
    steps: [[
      ['The guide lets the tourist go, but the tourist has to sign up: `Add` is inside the goroutine.', '`go` only puts a goroutine in the queue. Nobody promised when it will start.'],
      '**Guess:** the guide is already at `wg.Wait()`, and the tourist has not started yet. How long will the guide wait?',
      ['Not at all. The counter is 0, there is nobody to wait for, and the bus has left.', '`Wait` saw zero and returned without even falling asleep.'],
      ['Only now does the tourist start and sign up. The bus is already gone.', 'Since Go 1.25 `go vet` catches this: `WaitGroup.Add called from inside new goroutine`. But only if `Add` is the first line of `go func() {…}`.']
    ], [
      ['`wg.Go` signs the tourist up **before** letting them go. The order cannot be mixed up any more.', 'Inside it is the same: `wg.Add(1)`, then `go`, and a deferred `wg.Done()` in the goroutine. It appeared in Go 1.25.'],
      'The guide sees 1 on the counter and falls asleep.',
      ['The tourist is back, the guide wakes up, they leave together.', 'If `walk` panics, `wg.Go` does not swallow it: the program crashes, just as with a plain `go`.']
    ]]
  },
  'rw-queue': {
    hook: '**Readers go in together, a writer goes in alone.** Once a writer has come, new readers wait behind it.',
    talk: {
      q: 'How does RWMutex keep a writer from waiting forever?',
      en: 'An RWMutex lets many readers in at the same time, but a writer must be alone. When a writer calls Lock while two readers are inside, it goes to sleep and waits for exactly those two. From that moment new readers are not let in: they line up behind the writer, even though only readers are inside. Otherwise a steady stream of readers could keep the writer out forever. The last of the two readers wakes the writer. When the writer unlocks, all the readers who were waiting go in at once. It pays off when reads are long and frequent. For a short critical section a plain mutex is often faster.',
      keys: ['many readers or one writer', 'the writer waits for current readers', 'new readers wait behind it', 'Unlock lets all readers in', 'short section: plain mutex']
    },
    steps: [[
      ['Two people look at the board at the same time. Readers do not get in each other’s way.', '`RLock` is one atomic `Add(1)`. The number is positive, so there is no writer and you may go in.'],
      ['The writer wants to change the rate. It falls asleep and waits for exactly these two.', '`Lock` subtracted 2³⁰ from `readerCount`. The number is negative now, and that means “a writer is here”.'],
      '**Guess:** two people are still looking at the board. A third reader comes, G4. Will it be let in?',
      ['No: the writer is already waiting, and newcomers line up **behind it**. Otherwise, with a steady stream of readers, the writer would never get its turn.', '`Add(1)` returned a number below zero, so G4 has to sleep in `readerSem`.'],
      ['Both have finished looking and left. The last of them wakes the writer.', '`RUnlock` sees the minus and counts `readerWait` down: 2, 1, 0 — time to wake.'],
      ['The writer is alone at the board and changes the rate.', 'G4 has been asleep all this time and will already see the new rate.'],
      ['The writer leaves and lets in **everyone at once** who was waiting.', '`readerCount` + 2³⁰ = 1: that is how many times `Semrelease` is called.']
    ]]
  },
  'rw-recursive': {
    hook: '**`RLock` inside `RLock` is a bomb.** It goes off when a writer comes in between.',
    talk: {
      q: 'Can a goroutine take RLock twice?',
      en: 'It must not, although it often seems to work. Say a report function takes RLock and calls a helper that takes RLock again. Without writers this works. But if a writer calls Lock between the two, new readers have to wait behind it. Now the second RLock waits for the writer, and the writer waits for the first RLock to be released. That is a deadlock, and it appears only under load, when a writer comes at the wrong moment. RWMutex does not know which goroutine holds it. So I take the lock once, outside, and call a helper that expects the lock to be held.',
      keys: ['works until a writer comes', 'the second RLock waits for the writer', 'the writer waits for the first', 'the lock has no owner', 'lock once, outside']
    },
    steps: [[
      ['The report took `RLock` and is about to call `total()`. And inside `total` there is one more `RLock`.', 'While there are no writers, it works: the counter simply becomes 2.'],
      ['But at this very moment a writer comes. It falls asleep and waits for the reader to leave.', '`readerCount` is negative: no new readers are let in.'],
      '**Guess:** now the report runs the second `RLock` inside `total`. What will happen?',
      ['It lines up **behind the writer**. The writer waits for the reader, the reader waits for the writer: nobody will wake up.', 'The lock does not know that it is the same reader. The documentation says it plainly: recursive read locking is prohibited.']
    ]]
  },
  'once-do': {
    hook: '**`Do` has returned — everything is ready.** One goroutine ran the function, the others waited until it finished.',
    talk: {
      q: 'What does sync.Once guarantee?',
      en: 'Once runs a function a single time, no matter how many goroutines call Do, and nobody gets past Do before that function has finished. For example, ten requests need the same connection: the first one opens it, and the other nine wait and then use it. This second part matters. If Once were a single compare-and-swap, the losers would return at once and use something that is not ready yet. So inside there is a flag and a mutex: the late callers sleep on the mutex, then see that the flag is set. After that Do costs one atomic read, so it is cheap to call on every request.',
      keys: ['the function runs once', 'nobody returns before it ends', 'a flag plus a mutex', 'later calls: one atomic read']
    },
    steps: [[
      ['Anna is first. `done` is still `false`, so she takes the key and heats the machine.', 'The slow path, `doSlow`: take `m`, check `done` again, run the function.'],
      '**Guess:** the machine is still heating, and Boris calls `once.Do` too. Will it return at once?',
      ['No, he sleeps until Anna has finished. Otherwise he would pour coffee from a cold machine.', 'That is why there is a mutex inside and not a single `CAS`: the loser of a `CAS` would return too early.'],
      ['The machine is ready. First `done` becomes `true`, and only then does Anna give the key back.', 'Two `defer`s in reverse order: `done.Store(true)`, then `m.Unlock()`.'],
      ['Boris takes the key, sees `done == true` and heats nothing.', 'The second check under the lock is there exactly for him.'],
      ['From now on everybody walks past the lock: they see `true` and pour right away.', 'The fast path is one atomic read of `done`. Nobody touches the mutex any more.']
    ]]
  },
  'once-panic': {
    hook: '**For `Once` a panic also counts as done.** If everyone needs the result or the error, take `sync.OnceValue`.',
    talk: {
      q: 'What happens if the function inside once.Do panics?',
      en: 'Once considers the job done and will never run the function again. The first caller sees the panic, but if somebody recovers it, for example an HTTP server, the next callers get no error at all: Do just returns, and they use something that was never initialized. A typical result is a nil database handle a minute after the start. OnceFunc and OnceValue behave better: they remember the panic and repeat it for every caller, so the failure is visible. But they do not try again either. If I need a retry after an error, I use a mutex and a flag that I set only on success.',
      keys: ['a panic counts as done', 'later callers see no error', 'OnceValue repeats the panic', 'nobody retries', 'retry: mutex and own flag']
    },
    steps: [[
      'Anna heats the machine: `warmUp` runs inside `Do`.',
      ['There is no water, and `warmUp` panics. Anna sees it.', '`done.Store(true)` is in a `defer`, so it runs on a panic too.'],
      '**Guess:** a minute later Boris also calls `once.Do(warmUp)`. Will it try again?',
      ['No. For `Once` the job is done: `Do` returns silently, and Boris pours coffee from a machine that is not ready.', 'This is where a `nil` instead of a database connection comes from, a minute after the start.']
    ], [
      'Here `machine` is made with `sync.OnceValue(heat)`: it heats once and remembers the result.',
      'The same trouble: no water, a panic. `OnceValue` remembered it.',
      ['Boris gets the very same panic, not silence. Now the error cannot be missed.', '`OnceFunc`, `OnceValue` and `OnceValues` repeat the panic on every call. But they do not try a second time either.']
    ]]
  },
  'cond-why': {
    hook: '**A `Cond` is a sofa and a bell.** You sleep while nothing changes and wake up when you are called.',
    talk: {
      q: 'What problem does sync.Cond solve?',
      en: 'It lets goroutines sleep until shared data changes. Say a guest waits for a free table, and the number of free tables is protected by a mutex. Without Cond there are two bad choices: check in a tight loop and burn a whole core, or check once a second and notice the change too late. With Cond the guest sleeps in Wait, and whoever frees a table calls Signal and wakes the guest. In practice Cond is rare. For a one-time event I close a channel, and to pass a value I send it over a channel. Cond fits when the condition changes many times.',
      keys: ['sleep until shared data changes', 'a tight loop burns a core', 'sleeping between checks is late', 'Wait and Signal', 'often a channel is enough']
    },
    steps: [[
      'The guest calls `takeTable`: takes the book, sees 0, puts it back. And right away once more.',
      ['32 million times a second. A core is fully busy, and the table will not get free any sooner.', 'Measured on an M2 Pro. Besides, the book is almost always in the guest’s hands, so it is harder for the waiter to get it.']
    ], [
      'The guest decided to leave the book alone: a quick look, then a walk for a second.',
      ['A table got free at once, but the guest does not know and keeps walking.', 'Ask more often and you waste a core. Ask less often and you notice late. There is no good number here.']
    ], [
      'Now there are a sofa and a bell, `bell`: this is a `Cond`. The guest sat down on the sofa and fell asleep: `Wait`. While the guest sleeps, both the core and the book are free.',
      ['A table got free, and the waiter rang the bell: `Signal`. The guest woke up at once.', 'Nobody spins for nothing, and nobody is a second late. How `Wait` does it is in the next diagram.']
    ]]
  },
  'cond-wait': {
    hook: '**`Wait` = give the lock back, sleep, wake up, take the lock again.** After it the data are under the lock once more.',
    talk: {
      q: 'What exactly does cond.Wait do with the mutex?',
      en: 'Wait gives the mutex back, puts the goroutine to sleep, and takes the mutex again before it returns. You call it with the mutex locked, because you have just checked the condition under it. If Wait kept the lock while sleeping, nobody could change the condition, and it would sleep forever. So another goroutine locks the mutex, changes the data, unlocks and calls Signal. The sleeper wakes up, but Wait does not return until it holds the mutex again, so after Wait the data are protected as before. Signal wakes one, in practice the one who has waited longest. Broadcast wakes all. If nobody is waiting, the signal is lost: Cond does not remember it.',
      keys: ['called with the lock held', 'unlocks and sleeps', 'locks again before returning', 'Signal wakes one, Broadcast all', 'a signal is not remembered']
    },
    steps: [[
      ['The guest takes the book and sees 0 free tables. So the guest has to wait.', 'A `Cond` is created together with a lock: `sync.NewCond(&book)`. It knows nothing about tables.'],
      '**Guess:** the guest sits down to wait with the book in their hands. What will go wrong?',
      ['The waiter will not be able to write down that a table is free. So `Wait` first **gives the book back**, and only then puts the guest to sleep.', 'First a ticket, then `book.Unlock()` and sleep. So a ring that comes before the sleep is not lost.'],
      ['A table is free. The waiter takes the book and writes: 1.', 'Next the waiter will call one guest: `Signal`. `Broadcast` would wake everybody at once.'],
      ['The waiter puts the book back and rings the bell. `Signal` wakes one guest: the one who has waited longest.', 'If nobody has taken a ticket, the ring is lost. Unlike in Java, you do not have to hold the lock to call `Signal`.'],
      ['The guest is awake, but `Wait` is not over yet: first they **take the book again**.', 'The last thing `Wait` does is `book.Lock()`. If the book is taken, the guest waits for it like everyone else.'],
      ['One more look: there is a table. The guest writes “0 free”, gives the book back and sits down.', 'The check and the write are under one lock, so nobody can snatch the table.']
    ]]
  },
  'cond-for': {
    hook: '**The bell means “look again”, not “the table is yours”.** That is why the check stands in a loop.',
    talk: {
      q: 'Why must cond.Wait be called in a loop?',
      en: 'Because waking up does not mean that the condition is true. A signal only says that something has changed, go and look again. Say one table gets free and a sleeping guest is woken. Before that guest takes the lock, a newcomer who is already running can take the lock first and occupy the table. If the code used if, the woken guest would go on without checking, and there would be two guests at one table. With for, the guest checks again, sees zero and goes back to sleep. The same happens after Broadcast, when everybody wakes up but there is enough only for one.',
      keys: ['awake does not mean true', 'a newcomer may be first', 'if: two at one table', 'for: check again, sleep again', 'same after Broadcast']
    },
    steps: [[
      'A table got free and the bell has rung. G1 is awake but has not reached the book yet.',
      ['Then G3 comes in. G3 is already on their feet, so they take the book first and the table with it.', 'A woken goroutine competes for the lock on equal terms. The bell does not book anything.'],
      '**Guess:** G1 finally has the book. But the `if` check is over: it ran before the sleep. What will G1 write?',
      ['“Free: −1”. There are two guests at one table now.', 'A run on real Go confirmed it: `free` became −1.']
    ], [
      'The same story: G1 is awake, but the newcomer already has the table.',
      'G1 takes the book, and `for` makes them check once more. Free tables: 0.',
      ['G1 gives the book back and sits down on the sofa again. Nobody got in anybody’s way.', 'That is why the documentation asks to call `Wait` only in a loop.']
    ]]
  },
  'atomic-add': {
    hook: '**`Add` reads, adds and writes in one instruction.** Nobody can get in the middle, so no lock is needed.',
    talk: {
      q: 'When is an atomic counter enough, and when do you need a mutex?',
      en: 'An atomic is enough when the whole state is one number, such as a request counter. Add reads, adds and writes in one processor instruction, so no increment can be lost, and nobody goes to sleep. If two cores do it at the same moment, the processor lets them through one by one. I checked it: eight goroutines with twenty-five thousand increments each gave exactly two hundred thousand. But if two fields have to change together, for example a balance and a list of operations, separate atomics are not enough: another goroutine can see one field changed and the other not. Then I take a mutex.',
      keys: ['one number — atomic', 'one instruction, no lost updates', 'cores go one by one', 'two related fields — mutex']
    },
    steps: [[
      ['Both gates add one at the same time.', 'These are not three actions, as in `x += 1`, but one instruction: `LDADDAL` on modern arm64, `LOCK XADDQ` on amd64.'],
      '**Guess:** both came at the very same moment. Whose increment can be lost?',
      ['Nobody’s. The processor lets them through one by one: first gate A gets 1.', 'A core takes the whole cache line with the counter for itself, and the other core waits until it is given back.'],
      ['Then gate B gets 2. Nobody slept, and the scheduler was not needed.', 'A real run: 8 goroutines with 25,000 increments each made exactly 200,000.'],
      ['But this protects **one number**. Two separate `Add`s cannot change two related fields together: for them you usually take a mutex.', 'Between two atomic operations another goroutine can see half of the change.']
    ]]
  },
  'atomic-cas': {
    hook: '**CAS: “change it if it is still what I saw”.** If it is not, nothing is written, and you decide what to do next.',
    talk: {
      q: 'What does compare-and-swap do?',
      en: 'Compare-and-swap changes a value only if it is still the one I expect, and it does the check and the write as one step. Say there is one ticket left and two buyers both read the number one. The first calls compare-and-swap from one to zero and succeeds. The second makes the same call, but the value is already zero, so nothing is written and it returns false. The ticket is sold once. False is not an error, it means that the value changed while I was thinking. Usually I read the value again and retry in a loop. Many lock-free structures use this loop, and the fast path of a mutex is a single compare-and-swap.',
      keys: ['change it if still as expected', 'check and write in one step', 'the loser gets false', 'read again and retry', 'one CAS locks a free mutex']
    },
    steps: [[
      ['Anna and Boris look at the same time: there is one ticket.', '`Load` is just a read. Each of them keeps 1 on their own stack.'],
      ['Anna is the first to reach `CompareAndSwap(1, 0)`: “if it is still 1, make it 0”. It matches.', 'Compare and write is one instruction: `CASAL` on modern arm64, `LOCK CMPXCHGQ` on amd64.'],
      '**Guess:** Boris still remembers 1 and also calls `CompareAndSwap(1, 0)`. Will the ticket be sold twice?',
      ['No: he expected 1, but it is already 0. Nothing is written, and the call returns `false`.', 'It is not an error: `CAS` honestly says “while you were thinking, everything changed”.']
    ]]
  },
  'ctx-cancel': {
    hook: '**Cancellation is a closed channel.** `close` wakes everyone who watches `Done()`; whoever does not watch will never know.',
    talk: {
      q: 'How does context cancellation reach a goroutine?',
      en: 'Through a closed channel. A context has a Done channel, and nobody ever sends anything on it, it is only closed. A goroutine that does long work waits in a select for its result and for Done. When somebody calls cancel, or the timeout passes, the context saves the reason, closes Done, and does the same for all its children. A close wakes every waiting goroutine at once. Each of them returns ctx.Err(), which is canceled or deadline exceeded. The key point is that cancellation is a request, not a kill switch: a goroutine that never looks at Done keeps running. So I pass the context down to everything that can block.',
      keys: ['Done is closed, never sent to', 'select: result or Done', 'the reason, then close, then children', 'a request, not a kill']
    },
    steps: [[
      ['The order is created, the search is started. `ctx` goes as the first argument into everything that belongs to this order.', 'The `Done` channel is created only on the first call of `Done()`.'],
      ['No cars yet. The search sleeps in `select`, in two queues at once: at `found` and at `Done()`.', 'Nothing is ever sent on `Done`, it is only closed.'],
      '**Guess:** the client changed their mind and called `stop()`. How will the sleeping search find out?',
      ['`stop()` closes the `Done` channel, and `close` wakes everyone who sleeps on it at once.', 'The order inside: save `err`, close `Done`, cancel the children. So after `Done` the reason is already in `Err()`.'],
      ['The search wakes up, returns `ctx.Err()` and releases everything it held.', '`context canceled` means somebody cancelled it, `context deadline exceeded` means time is up.'],
      ['Cancellation is a request. A goroutine that does not look at `Done()` goes on working as if nothing had happened.', 'In Go you cannot stop another goroutine by force.']
    ]]
  },
  'sem-park': {
    hook: '**A semaphore is a channel where places matter, not values.** Send — you took a place, receive — you freed it.',
    talk: {
      q: 'How do you limit the number of goroutines that work at the same time?',
      en: 'With a semaphore, and in Go it is usually a buffered channel of empty structs. The size of the buffer is the limit. Before the work a goroutine sends a value, so it takes a place, and after the work it receives one and frees the place. If the buffer is full, the next goroutine sleeps until somebody leaves. Only the places count, and an empty struct takes no memory. The common mistake is to forget to release the place on an early return, so I release it in a defer. If I also need errors, errgroup has SetLimit.',
      keys: ['a buffered channel of empty structs', 'buffer size is the limit', 'send takes, receive frees', 'full — the next one sleeps', 'release in a defer']
    },
    steps: [[
      ['Two cars took both places, and the drivers went shopping: two goroutines are working.', '`struct{}{}` weighs nothing: the buffer takes no memory, the runtime only counts `qcount`.'],
      '**Guess:** a third car comes and runs `places <- struct{}{}`. What will happen to it?',
      ['It falls asleep at the barrier: the buffer is full, so the sender sleeps. The limit works all by itself.', 'A semaphore for 2 places and one for a million weigh the same: 112 bytes.'],
      ['The first one is back and drives out: `<-places`. The place goes to the third car at once.', 'The same `recv` as with any channel: take from the buffer, put the sleeper’s value in, wake it up.'],
      ['No more than two work at the same time, however many cars come.', 'Forget `<-places` on some way out, and the place is lost forever, like a key without `Unlock`.']
    ]]
  },
  'pool-why': {
    hook: '**A `Pool` is a shelf of reusable mugs.** It is there so that the garbage collector comes less often.',
    talk: {
      q: 'What is sync.Pool for?',
      en: 'A pool keeps temporary objects for reuse, so that the garbage collector has less to do. Think of paper cups and mugs. A new buffer for every request is a paper cup: used once and thrown away. In my test a million of them made four gigabytes of garbage and over a thousand collections. With a pool, a request takes a buffer with Get and returns it with Put. The same million, one after another, needed one buffer and not a single collection. But first I check that the object really goes to the heap: if it stays on the stack, there is no garbage, and the pool only adds work. So I measure first.',
      keys: ['reuse temporary objects', 'less work for the collector', 'Get, use, Put', 'only for heap objects', 'measure first']
    },
    steps: [[
      ['Every guest gets a new cup: `new(cup)`.', '`drink` keeps the cup in a shared variable, so it goes to the heap. Why it matters is on the last step of the “Кружки” tab.'],
      'The guest drinks and throws it away. The next one needs a new cup again.',
      ['The bin is full, and the cleaner comes. The more garbage there is, the more often the cleaner comes and the more CPU time it takes from you.', 'A real run: a million guests, a million cups of 4 KB, 4.1 GB of garbage and 1,317 collections.']
    ], [
      ['The shelf is still empty, so the first guest gets a new mug.', '`Get` found nothing and called `New`, the function you gave to the pool.'],
      'The guest drinks and puts it back on the shelf: `Put`.',
      ['The next one takes the same mug. There is no garbage, and the cleaner has a rest.', 'The same million guests, one after another: one mug was enough, and not a single collection.'],
      ['And if a cup never leaves the guest’s hands, there is no garbage without a pool either: it lives on the stack. A `Pool` is needed only when the object goes to the heap.', 'The same run with a cup that stays inside the function: 0 allocations. To check: `go build -gcflags=-m`.']
    ]]
  },
  'pool-shelf': {
    hook: '**Your own shelf, then somebody else’s, then a new mug.** `Put` goes to your own.',
    talk: {
      q: 'Why is sync.Pool fast when many goroutines use it?',
      en: 'Because every P, the place where goroutines run, has its own shelf. With a single list under a lock all the goroutines would queue at it. In a pool, Get first looks at the shelf of its own P, and it needs no lock there. If that shelf is empty, it takes an object from the shared part of another shelf, from the opposite end, to stay out of the owner’s way. If it finds nothing it may take, it calls New. One warning: the pool does not clean anything. An object comes back exactly as it was returned, with old data inside.',
      keys: ['one shelf per P', 'own shelf: no lock', 'then steal from another P', 'then New', 'objects come back uncleaned']
    },
    steps: [[
      ['There were two mugs on the shelf of P0. A guest on P0 takes one from their own shelf: no queue and no lock.', 'For the time of `Get` the runtime pins the goroutine to its P. `private` goes first: only its own P can touch it, so no lock is needed. The other mugs are in the common part, `shared`.'],
      '**Guess:** a guest on P1 calls `Get` too, but their shelf is empty. Where will the mug come from?',
      ['From somebody else’s shelf. It is a longer walk, but there is no need to make a new one.', 'Another P may take only from `shared`, and from the other end, so as not to disturb the owner. `private` is out of its reach.'],
      'The guest drinks and gives the mug back. It goes to the shelf of the P where the guest is now, not to where it came from.',
      ['If there is nothing to take, `Get` makes a new one with `New`.', 'The full order: your own shelf, `shared` of the others, the box at the door (more on that later), `New`. Somebody else’s `private` does not count, it is out of reach.'],
      ['And one more thing: a mug comes back exactly as it was returned. **A `Pool` does not wash anything.**', 'It may hold somebody else’s data, and `Get` returns any of the mugs, not necessarily yours.']
    ]]
  },
  'pool-gc': {
    hook: '**A `Pool` is not a warehouse.** Two collections without use, and the thing is gone. Keep only what is easy to make again.',
    talk: {
      q: 'Can you keep database connections in a sync.Pool?',
      en: 'No, because a pool may drop its objects at any moment and tells nobody. The garbage collector cleans it. At the first collection the objects move to a last-chance box, where Get can still find them. At the second collection they are gone. A buffer is easy to make again, so it is fine. A connection would disappear without being closed. For connections there is a real pool with limits, the one inside sql.DB. So a sync Pool is only for things that are easy to make again.',
      keys: ['objects may vanish silently', 'first collection: last-chance box', 'second collection: gone', 'buffers yes, connections no', 'sql.DB has its own pool']
    },
    steps: [[
      'Evening. There are two mugs on the shelf and no guests.',
      ['The first cleaning. The mugs have moved from the shelf to a box at the door, but nobody has thrown them away yet.', 'In the source code this box is called `victim`. Without it a single collection would wipe out the whole stock.'],
      ['A guest comes in. The shelf is empty, but there is a mug in the box: the guest has saved it.', 'After `Put` it will stand on the shelf again.'],
      ['The second cleaning: everything left in the box goes to the bin.', 'A real run: a mug lives through one collection, but never through two in a row.'],
      '**Guess:** what if you keep database connections in a `Pool`?',
      ['One day they will vanish without a warning, and nobody will call `Close` for them. Put into a pool only what you can afford to lose: buffers, encoders.', 'Connections have their own pool with limits, inside `sql.DB`.']
    ]]
  },
  'mem-letter': {
    hook: '**A barrier is a promise of order:** if you see the flag, you see everything written before it.',
    talk: {
      q: 'What is a memory barrier, and where is it in Go code?',
      en: 'A memory barrier keeps reads and writes from moving across it. Say one goroutine writes data and then sets a flag. A core puts its writes into a buffer first, and on ARM the flag may leave this buffer before the data. The reader may also read the data before the flag. Either way it sees the flag, but not the data. On my M2 laptop it really happened, up to a hundred thousand times in three million attempts. With an atomic flag on both sides it never did. In Go I do not write barriers by hand: they are inside locks, channels, WaitGroup, Once and atomics. If I see the flag, I also see everything written before it.',
      keys: ['stops reordering', 'a store buffer in every core', 'the reader may run ahead too', 'atomic on both sides', 'inside locks, channels, atomics']
    },
    steps: [[
      ['The postman has made both writes. But they do not get into shared memory at once: first they go into the buffer of that core.', 'Every core has a store buffer: this way it does not wait for the slow memory.'],
      '**Guess:** in the code the letter comes before the flag. In what order will another core see them?',
      ['In any order! The processor may let the flag out first: for the postman it makes no difference.', 'And the owner does not have to look in order either: ARM may look into the mailbox early, before the flag. x86 keeps the order of both writes and reads.'],
      ['The owner sees the flag, opens the mailbox, and it is empty.', 'Real runs on an M2 Pro, 3,000,000 attempts each: from a few failures to 114 thousand, depending on how the data lie in memory. Under x86 rules, none.'],
      ['The letter has arrived, but too late: the owner is gone.', 'The compiler may change the order too, so such a race breaks on Intel as well. On an ARM server it just happens more often.']
    ], [
      ['Now the flag is an `atomic.Int32`, and it is raised with `Store`. It has to wait for everything written before it.', 'On arm64 this is the `STLR` instruction (store-release): it reaches memory only after all the earlier writes.'],
      'The letter goes out first, the flag follows. It cannot overtake the letter: this is a **memory barrier**.',
      ['The owner reads the flag with `Load` and now looks into the mailbox strictly after it. If they see the flag, the letter is there.', '`Load` is `LDAR` (load-acquire): the reads after it cannot start earlier. Both halves are needed: with only `Store` or only `Load` the failures stay, with both there are 0.'],
      ['In Go you do not place barriers by hand. They are already inside `Lock` and `Unlock`, channels, `WaitGroup`, `Once` and `sync/atomic`.', 'And do not mix it up with the write barrier of the garbage collector: that one watches pointers, not order.']
    ]]
  },
  'mem-both': {
    hook: '**The order in the code is not the order in memory.** Only synchronization and `atomic` give one order for all cores.',
    talk: {
      q: 'Can two goroutines both miss each other’s write?',
      en: 'Yes, if they use plain variables. Imagine a narrow bridge: each driver flashes the lights and then looks at the other side. In code, each goroutine writes its own flag and then reads the flag of the other. It seems that one of them must see the other. But a write waits in the store buffer of its core, and the read does not wait for it, so both can read zero and both go. It happens even under x86 rules, which keep the order of writes. Go atomics prevent it, because they are sequentially consistent: all atomic operations behave as if they ran in one common order. Release and acquire alone would not be enough here.',
      keys: ['write mine, read yours', 'writes wait in the store buffer', 'both read zero, even on x86', 'Go atomics: one common order', 'acquire-release is not enough']
    },
    steps: [[
      'Both cars flashed at the same time. But the writes are still in the buffers of their cores, and shared memory holds two zeros.',
      '**Guess:** now each of them looks at the other side. What will they see?',
      ['Both see 0, and both go. Although in the code each of them **first** flashed and then looked.', 'The read does not wait for the write to leave the buffer. It happens even under x86 rules: up to 9 thousand times out of 3,000,000. Under ARM rules, sometimes in half of the attempts.']
    ], [
      'The same rule, but they flash with `Store` and look with `Load`.',
      ['Now you cannot look before your own signal has left the buffer.', 'On x86 `Store` is `XCHGL`: it empties the buffer. On arm64 the processor does not reorder the pair `STLR` and `LDAR`.'],
      ['At least one of them will see the other signal and stop. Cases of “both went”: 0.', 'The release and acquire pair from the last diagram is not enough for this: everybody needs one common order. Go promises it, like `volatile` in Java.']
    ]]
  }
};
