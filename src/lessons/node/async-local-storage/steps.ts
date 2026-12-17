import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with Node 26.15 (`node async-local-storage.js`, several runs, same order every time).
// Timers: B wakes at 20 ms, A at 30 ms, B's timer at 40 ms, A's timer at 60 ms.
export const code = `const { AsyncLocalStorage } = require('async_hooks');
const als = new AsyncLocalStorage();

const sleep = (ms) =>
  new Promise((r) => setTimeout(r, ms));

function log(msg) {
  const store = als.getStore();
  console.log(\`[\${store?.id}] \${msg}\`);
}

async function handle(ms) {
  log('start');
  await sleep(ms);
  log('after await');
  setTimeout(() => log('in timer'), ms);
}

als.run({ id: 'A' }, () => handle(30));
als.run({ id: 'B' }, () => handle(20));
log('outside');`

export type Zone = 'main' | 'store' | 'timers' | 'done'
export type Ctx = 'A' | 'B'

export interface Task {
  id: string
  /** The request context this continuation carries; undefined = created outside run(). */
  ctx?: Ctx
  label: string
}

export interface Step extends BaseStep {
  /** What runs on the main thread now (at most one). */
  running?: Task
  /** Continuations parked in timers, in firing order. */
  waiting: Task[]
  /** Requests that finished. */
  done: Ctx[]
  /** What als.getStore() returns right now. */
  store?: Ctx
  focus?: Zone[]
}

const handleA: Task = { id: 'a-1', ctx: 'A', label: 'handle(30)' }
const handleB: Task = { id: 'b-1', ctx: 'B', label: 'handle(20)' }
const sleepA: Task = { id: 'a-1', ctx: 'A', label: 'await 30ms' }
const sleepB: Task = { id: 'b-1', ctx: 'B', label: 'await 20ms' }
const resumeA: Task = { id: 'a-1', ctx: 'A', label: 'resume' }
const resumeB: Task = { id: 'b-1', ctx: 'B', label: 'resume' }
const timerA: Task = { id: 'a-2', ctx: 'A', label: 'timer 30ms' }
const timerB: Task = { id: 'b-2', ctx: 'B', label: 'timer 20ms' }
const cbA: Task = { id: 'a-2', ctx: 'A', label: 'timer cb' }
const cbB: Task = { id: 'b-2', ctx: 'B', label: 'timer cb' }
const outside: Task = { id: 'outside', label: 'outside' }

const O1 = '[A] start'
const O2 = '[B] start'
const O3 = '[undefined] outside'
const O4 = '[B] after await'
const O5 = '[A] after await'
const O6 = '[B] in timer'
const O7 = '[A] in timer'

export const steps: Step[] = [
  {
    title: 'One storage, no store yet',
    caption:
      'An AsyncLocalStorage is a slot that every async context can see. Nothing has called run() yet, so getStore() would return undefined.',
    line: 2,
    waiting: [],
    done: [],
    focus: ['store'],
    out: [],
  },
  {
    title: "run() starts request A",
    caption:
      "als.run({ id: 'A' }, fn) calls fn right away with that object as the store. Everything fn starts, now or later, inherits the same store.",
    line: 19,
    running: handleA,
    waiting: [],
    done: [],
    store: 'A',
    focus: ['main', 'store'],
    out: [],
  },
  {
    title: 'A deep function finds A',
    caption:
      'handle calls log, and log never receives an id. It asks getStore() and gets the store of whoever is running now: request A.',
    line: 8,
    running: handleA,
    waiting: [],
    done: [],
    store: 'A',
    focus: ['main', 'store'],
    out: [O1],
  },
  {
    title: "A parks at await",
    caption:
      'await sleep(30) sets a timer and suspends handle. The continuation is parked with the context that created it, plate A underneath. run() returns.',
    line: 14,
    waiting: [sleepA],
    done: [],
    focus: ['timers'],
    out: [O1],
  },
  {
    title: 'run() starts request B',
    caption: "A second run() with { id: 'B' }. Same function, same log, a different store. log prints [B] start.",
    line: 20,
    running: handleB,
    waiting: [sleepA],
    done: [],
    store: 'B',
    focus: ['main', 'store'],
    out: [O1, O2],
  },
  {
    title: 'B parks too',
    caption: 'B waits 20 ms, A waits 30 ms. Two requests are now in flight, each continuation carrying its own plate.',
    line: 14,
    waiting: [sleepB, sleepA],
    done: [],
    focus: ['timers'],
    out: [O1, O2],
  },
  {
    title: 'Outside run(): undefined',
    caption:
      "This log runs in the main script, not inside any run(). There is no store, so store?.id is undefined. The storage doesn't guess.",
    line: 21,
    running: outside,
    waiting: [sleepB, sleepA],
    done: [],
    focus: ['main', 'store'],
    out: [O1, O2, O3],
  },
  {
    title: 'B wakes first',
    caption:
      "B's timer is shorter, so B resumes first, at 20 ms. The order comes from the timers, not from the run() calls. getStore() returns B.",
    line: 15,
    running: resumeB,
    waiting: [sleepA],
    done: [],
    store: 'B',
    focus: ['main', 'store'],
    out: [O1, O2, O3, O4],
  },
  {
    title: 'B sets a plain timer',
    caption: 'setTimeout inside B captures B too. A callback-style API keeps the context just like await does.',
    line: 16,
    waiting: [sleepA, timerB],
    done: [],
    focus: ['timers'],
    out: [O1, O2, O3, O4],
  },
  {
    title: 'A wakes at 30 ms',
    caption: "A's continuation comes back with plate A still underneath. Between B's two lines, A runs, and nothing is mixed up.",
    line: 15,
    running: resumeA,
    waiting: [timerB],
    done: [],
    store: 'A',
    focus: ['main', 'store'],
    out: [O1, O2, O3, O4, O5],
  },
  {
    title: 'A sets its timer',
    caption: "A schedules a timer for another 30 ms. B's fires first, at 40 ms; A's at 60 ms.",
    line: 16,
    waiting: [timerB, timerA],
    done: [],
    focus: ['timers'],
    out: [O1, O2, O3, O4, O5],
  },
  {
    title: "B's timer: still B",
    caption: 'Two hops from run(): an await, then a timer. getStore() still returns B. Request B is finished.',
    line: 16,
    running: cbB,
    waiting: [timerA],
    done: ['B'],
    store: 'B',
    focus: ['main', 'store', 'done'],
    out: [O1, O2, O3, O4, O5, O6],
  },
  {
    title: "A's timer: still A",
    caption:
      'The last callback prints [A]. Each request kept its id through every await and callback, and no function had an id parameter.',
    line: 16,
    running: cbA,
    waiting: [],
    done: ['B', 'A'],
    store: 'A',
    focus: ['main', 'store', 'done'],
    out: [O1, O2, O3, O4, O5, O6, O7],
  },
]
