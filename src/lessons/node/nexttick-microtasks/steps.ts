import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * "process.nextTick and microtasks" as pure data: one full snapshot per step.
 * A callback keeps its id from the moment it is queued until it runs, so its block
 * slides from its queue to the main thread.
 *
 * Output verified with Node 26.15 (50 runs, same order every time).
 */

export const code = `setTimeout(() => {
  console.log('timeout 1');
  Promise.resolve().then(() => {
    console.log('then in t1');
  });
  process.nextTick(() => console.log('tick in t1'));
  setImmediate(() => console.log('immediate'));
}, 0);
setTimeout(() => console.log('timeout 2'), 0);

Promise.resolve().then(() => {
  console.log('then 1');
  process.nextTick(() => console.log('tick in then'));
});
queueMicrotask(() => console.log('microtask 2'));

process.nextTick(() => console.log('tick 1'));
process.nextTick(() => console.log('tick 2'));

console.log('sync');`

/** The libuv phases, in the order the loop visits them. */
export type Phase = 'timers' | 'pending' | 'poll' | 'check' | 'close'
export const PHASES: Phase[] = ['timers', 'pending', 'poll', 'check', 'close']

/** Places an arrow can start or end. */
export type Zone = Phase | 'main' | 'tick' | 'micro'

export interface Cb {
  id: string
  label: string
}

export interface Step extends BaseStep {
  /** What runs on the main thread right now (amber). */
  running?: Cb
  /** Callbacks waiting in each loop phase (sky). */
  queued: Record<Phase, Cb[]>
  /** process.nextTick queue, owned by Node (green). Head first. */
  ticks: Cb[]
  /** V8's microtask queue: promise reactions and queueMicrotask (green). Head first. */
  micro: Cb[]
  /** The phase the loop is in; undefined while the main script and its queues run. */
  phase?: Phase
  /** The loop is turning. */
  loop?: boolean
  arrow?: { from: Zone; to: Zone }
}

const none = (): Record<Phase, Cb[]> => ({ timers: [], pending: [], poll: [], check: [], close: [] })
const queues = (q: Partial<Record<Phase, Cb[]>>) => ({ ...none(), ...q })

const main: Cb = { id: 'main', label: 'main.js' }
const t1: Cb = { id: 't1', label: 'timeout 1' }
const t2: Cb = { id: 't2', label: 'timeout 2' }
const then1: Cb = { id: 'then1', label: 'then 1' }
const micro2: Cb = { id: 'micro2', label: 'microtask 2' }
const tick1: Cb = { id: 'tick1', label: 'tick 1' }
const tick2: Cb = { id: 'tick2', label: 'tick 2' }
const tickThen: Cb = { id: 'tickThen', label: 'tick in then' }
const thenT1: Cb = { id: 'thenT1', label: 'then in t1' }
const tickT1: Cb = { id: 'tickT1', label: 'tick in t1' }
const imm: Cb = { id: 'imm', label: 'immediate' }

const OUT = [
  'sync',
  'tick 1',
  'tick 2',
  'then 1',
  'microtask 2',
  'tick in then',
  'timeout 1',
  'tick in t1',
  'then in t1',
  'timeout 2',
  'immediate',
]
const out = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Two timers',
    caption: 'Both callbacks wait in the timers phase. Nothing in the loop can run until the main script ends.',
    line: 9,
    running: main,
    queued: queues({ timers: [t1, t2] }),
    ticks: [],
    micro: [],
    out: out(0),
    arrow: { from: 'main', to: 'timers' },
  },
  {
    title: 'Two microtasks',
    caption:
      '.then on a resolved promise and queueMicrotask both add to V8’s microtask queue. It is first in, first out: then 1 is ahead of microtask 2.',
    line: 15,
    running: main,
    queued: queues({ timers: [t1, t2] }),
    ticks: [],
    micro: [then1, micro2],
    out: out(0),
    arrow: { from: 'main', to: 'micro' },
  },
  {
    title: 'Two nextTicks',
    caption:
      'process.nextTick has a separate queue that belongs to Node, not V8. It was written last, but this queue is served first.',
    line: 18,
    running: main,
    queued: queues({ timers: [t1, t2] }),
    ticks: [tick1, tick2],
    micro: [then1, micro2],
    out: out(0),
    arrow: { from: 'main', to: 'tick' },
  },
  {
    title: 'The script ends',
    caption: 'sync prints and the script ends. Like after any callback, Node now drains both queues before the loop may move.',
    line: 20,
    running: main,
    queued: queues({ timers: [t1, t2] }),
    ticks: [tick1, tick2],
    micro: [then1, micro2],
    out: out(1),
  },
  {
    title: 'nextTick queue first',
    caption: 'Node empties the nextTick queue before it lets V8 run any promise callback. tick 1 runs.',
    line: 17,
    running: tick1,
    queued: queues({ timers: [t1, t2] }),
    ticks: [tick2],
    micro: [then1, micro2],
    out: out(2),
    arrow: { from: 'tick', to: 'main' },
  },
  {
    title: 'All of it',
    caption: 'Drained means empty: tick 2 runs too. Only now does Node hand over to V8’s microtask queue.',
    line: 18,
    running: tick2,
    queued: queues({ timers: [t1, t2] }),
    ticks: [],
    micro: [then1, micro2],
    out: out(3),
    arrow: { from: 'tick', to: 'main' },
  },
  {
    title: 'Then the promise queue',
    caption: 'then 1 runs. Still no phase is lit: the loop has not started its first lap.',
    line: 12,
    running: then1,
    queued: queues({ timers: [t1, t2] }),
    ticks: [],
    micro: [micro2],
    out: out(4),
    arrow: { from: 'micro', to: 'main' },
  },
  {
    title: 'A nextTick from a promise',
    caption: 'then 1 queues a tick. The nextTick queue is not empty any more, but V8 is in the middle of draining its own queue.',
    line: 13,
    running: then1,
    queued: queues({ timers: [t1, t2] }),
    ticks: [tickThen],
    micro: [micro2],
    out: out(4),
    arrow: { from: 'main', to: 'tick' },
  },
  {
    title: 'V8 finishes its queue',
    caption: 'V8 runs every microtask before giving control back, so microtask 2 goes ahead of the new tick.',
    line: 15,
    running: micro2,
    queued: queues({ timers: [t1, t2] }),
    ticks: [tickThen],
    micro: [],
    out: out(5),
    arrow: { from: 'micro', to: 'main' },
  },
  {
    title: 'Back to the ticks',
    caption:
      'Node checks the nextTick queue again, finds tick in then and runs it. It keeps alternating until both queues are empty.',
    line: 13,
    running: tickThen,
    queued: queues({ timers: [t1, t2] }),
    ticks: [],
    micro: [],
    out: out(6),
    arrow: { from: 'tick', to: 'main' },
  },
  {
    title: 'Phase: timers, timeout 1',
    caption: 'Both queues are empty, so the loop starts and reaches timers. timeout 1 runs. timeout 2 is due too, but has to wait.',
    line: 2,
    running: t1,
    queued: queues({ timers: [t2] }),
    ticks: [],
    micro: [],
    out: out(7),
    phase: 'timers',
    loop: true,
    arrow: { from: 'timers', to: 'main' },
  },
  {
    title: 'timeout 1 queues three callbacks',
    caption: 'A promise callback, a tick and an immediate. Each goes to its own queue: microtasks, nextTick, and the check phase.',
    line: 6,
    running: t1,
    queued: queues({ timers: [t2], check: [imm] }),
    ticks: [tickT1],
    micro: [thenT1],
    out: out(7),
    phase: 'timers',
    loop: true,
  },
  {
    title: 'Between two timers: the ticks',
    caption:
      'Since Node 11 both queues drain after every single callback, even between two timers in the same phase. tick in t1 runs before timeout 2.',
    line: 6,
    running: tickT1,
    queued: queues({ timers: [t2], check: [imm] }),
    ticks: [],
    micro: [thenT1],
    out: out(8),
    phase: 'timers',
    loop: true,
    arrow: { from: 'tick', to: 'main' },
  },
  {
    title: 'Then the promise',
    caption: 'The nextTick queue is empty, so V8 runs its queue: then in t1.',
    line: 4,
    running: thenT1,
    queued: queues({ timers: [t2], check: [imm] }),
    ticks: [],
    micro: [],
    out: out(9),
    phase: 'timers',
    loop: true,
    arrow: { from: 'micro', to: 'main' },
  },
  {
    title: 'Now timeout 2',
    caption: 'Both queues are empty again, and the timers phase carries on with its next due timer.',
    line: 9,
    running: t2,
    queued: queues({ check: [imm] }),
    ticks: [],
    micro: [],
    out: out(10),
    phase: 'timers',
    loop: true,
    arrow: { from: 'timers', to: 'main' },
  },
  {
    title: 'Phase: check',
    caption:
      'The loop moves on through poll to check, and the immediate runs last. Order: sync, the ticks, the promises, then one phase at a time with both queues drained after every callback.',
    line: 7,
    running: imm,
    queued: none(),
    ticks: [],
    micro: [],
    out: out(11),
    phase: 'check',
    loop: true,
    arrow: { from: 'check', to: 'main' },
  },
]
