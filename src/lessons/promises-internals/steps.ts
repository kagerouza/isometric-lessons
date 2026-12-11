import type { BaseStep } from '../../components/LessonPlayer'

/**
 * Promises from the inside, as data. Every promise is a pad with a state block and a
 * reactions list; settling a promise moves its reactions onto the microtask queue.
 * Verified in Node 20: sync done · p2 got 1 · caught bad 2
 */

export const code = `const p1 = new Promise((resolve) => {
  setTimeout(() => resolve(1), 0);
});

const p2 = p1.then((v) => {
  console.log('p2 got', v);
  return v + 1;
});

const p3 = p2.then((v) => {
  throw new Error('bad ' + v);
});

const p4 = p3.then(() => console.log('skipped'));
const p5 = p4.catch((e) => console.log('caught', e.message));

console.log('sync done');`

export type PromiseId = 'p1' | 'p2' | 'p3' | 'p4' | 'p5'
export type PState = 'pending' | 'fulfilled' | 'rejected'

export interface Item {
  id: string
  label: string
}

export interface PromiseView {
  id: PromiseId
  state: PState
  /** Text on the state block, e.g. 'pending', 'ok: 1', 'err: bad 2'. */
  label: string
  reactions: Item[]
}

export interface Job extends Item {
  /** This job is on the stack right now. */
  run?: boolean
}

export type Anchor = PromiseId | 'queue' | 'timer'

export interface Step extends BaseStep {
  promises: PromiseView[]
  timer?: Item
  queue: Job[]
  focus?: Anchor[]
  arrow?: { from: Anchor; to: Anchor; tone: 'micro' | 'webapi' | 'macro' | 'stack' }
}

const pending = (id: PromiseId, reactions: Item[] = []): PromiseView => ({ id, state: 'pending', label: 'pending', reactions })
const ok = (id: PromiseId, v: string): PromiseView => ({ id, state: 'fulfilled', label: `ok: ${v}`, reactions: [] })
const err = (id: PromiseId): PromiseView => ({ id, state: 'rejected', label: 'err: bad 2', reactions: [] })

const r2: Item = { id: 'r2', label: 'then → p2' }
const r3: Item = { id: 'r3', label: 'then → p3' }
const r4: Item = { id: 'r4', label: 'then → p4' }
const r5: Item = { id: 'r5', label: 'catch → p5' }
const timer: Item = { id: 'timer', label: 'resolve(1)' }

const SYNC = ['sync done']

export const steps: Step[] = [
  {
    title: 'The executor runs at once',
    caption:
      'new Promise calls your executor synchronously. It hands resolve to a 0 ms timer and returns. p1 is pending with an empty reactions list.',
    line: 2,
    promises: [pending('p1')],
    timer,
    queue: [],
    out: [],
    focus: ['p1', 'timer'],
    arrow: { from: 'p1', to: 'timer', tone: 'webapi' },
  },
  {
    title: '.then stores a reaction',
    caption:
      'p1 is still pending, so .then cannot run anything. It appends a reaction to p1’s list and returns a brand-new promise, p2.',
    line: 5,
    promises: [pending('p1', [r2]), pending('p2')],
    timer,
    queue: [],
    out: [],
    focus: ['p1', 'p2'],
  },
  {
    title: 'Every .then makes a new promise',
    caption: 'p2.then does the same: a reaction on p2, and a new promise p3 that will settle with whatever that callback does.',
    line: 10,
    promises: [pending('p1', [r2]), pending('p2', [r3]), pending('p3')],
    timer,
    queue: [],
    out: [],
    focus: ['p2', 'p3'],
  },
  {
    title: 'A reaction with no error handler',
    caption: 'p3.then passes only an onFulfilled callback. The reaction still exists; its missing onRejected means “pass the error on”.',
    line: 14,
    promises: [pending('p1', [r2]), pending('p2', [r3]), pending('p3', [r4]), pending('p4')],
    timer,
    queue: [],
    out: [],
    focus: ['p3', 'p4'],
  },
  {
    title: '.catch is .then(undefined, fn)',
    caption: 'catch registers a reaction that only has an onRejected callback, and returns p5. The whole chain is now wired, and nothing has run.',
    line: 15,
    promises: [pending('p1', [r2]), pending('p2', [r3]), pending('p3', [r4]), pending('p4', [r5]), pending('p5')],
    timer,
    queue: [],
    out: [],
    focus: ['p4', 'p5'],
  },
  {
    title: 'The script finishes first',
    caption: "'sync done' prints. Five promises exist, all pending, each holding one reaction. Only the timer can start anything now.",
    line: 17,
    promises: [pending('p1', [r2]), pending('p2', [r3]), pending('p3', [r4]), pending('p4', [r5]), pending('p5')],
    timer,
    queue: [],
    out: SYNC,
  },
  {
    title: 'resolve(1) settles p1',
    caption:
      'The timer calls resolve(1). p1 becomes fulfilled with 1, for good. Its reactions do not run inline: each is queued as a microtask, and the list is emptied.',
    line: 2,
    promises: [ok('p1', '1'), pending('p2', [r3]), pending('p3', [r4]), pending('p4', [r5]), pending('p5')],
    queue: [r2],
    out: SYNC,
    focus: ['p1', 'queue'],
    arrow: { from: 'p1', to: 'queue', tone: 'micro' },
  },
  {
    title: 'The reaction job runs',
    caption: "The stack is empty, so the microtask runs p1’s callback with v = 1. 'p2 got 1' prints.",
    line: 6,
    promises: [ok('p1', '1'), pending('p2', [r3]), pending('p3', [r4]), pending('p4', [r5]), pending('p5')],
    queue: [{ ...r2, run: true }],
    out: [...SYNC, 'p2 got 1'],
    focus: ['queue'],
  },
  {
    title: 'Its return value fulfils p2',
    caption: 'The callback returns 2, so the job resolves p2 with 2. p2 now queues its own reaction. One settled promise feeds the next.',
    line: 7,
    promises: [ok('p1', '1'), ok('p2', '2'), pending('p3', [r4]), pending('p4', [r5]), pending('p5')],
    queue: [r3],
    out: [...SYNC, 'p2 got 1'],
    focus: ['p2', 'queue'],
    arrow: { from: 'p2', to: 'queue', tone: 'micro' },
  },
  {
    title: 'A throw rejects p3',
    caption: 'The next job runs p2’s callback, which throws. The job catches the error and rejects p3 with it. p3’s reaction is queued.',
    line: 11,
    promises: [ok('p1', '1'), ok('p2', '2'), err('p3'), pending('p4', [r5]), pending('p5')],
    queue: [r4],
    out: [...SYNC, 'p2 got 1'],
    focus: ['p3', 'queue'],
    arrow: { from: 'p3', to: 'queue', tone: 'webapi' },
  },
  {
    title: 'The error skips the then',
    caption:
      "p3’s reaction has no onRejected, so the job rejects p4 with the same error. 'skipped' never prints, but it still cost one microtask.",
    line: 14,
    promises: [ok('p1', '1'), ok('p2', '2'), err('p3'), err('p4'), pending('p5')],
    queue: [r5],
    out: [...SYNC, 'p2 got 1'],
    focus: ['p4', 'queue'],
    arrow: { from: 'p4', to: 'queue', tone: 'webapi' },
  },
  {
    title: 'catch handles it',
    caption:
      "The catch callback gets the error and prints 'caught bad 2'. It returns undefined without throwing, so p5 is fulfilled, not rejected.",
    line: 15,
    promises: [ok('p1', '1'), ok('p2', '2'), err('p3'), err('p4'), ok('p5', 'undefined')],
    queue: [],
    out: [...SYNC, 'p2 got 1', 'caught bad 2'],
    focus: ['p5'],
  },
  {
    title: 'Done',
    caption:
      'Every promise settled once and stays that way. Each .then link is a reaction that becomes one microtask when its promise settles.',
    promises: [ok('p1', '1'), ok('p2', '2'), err('p3'), err('p4'), ok('p5', 'undefined')],
    queue: [],
    out: [...SYNC, 'p2 got 1', 'caught bad 2'],
  },
]
