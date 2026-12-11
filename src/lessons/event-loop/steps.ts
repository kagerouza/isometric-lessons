/**
 * The event-loop lesson as pure data: one snapshot of every zone per step.
 * Item ids must stay stable across steps so blocks animate between positions
 * instead of being re-created.
 */

export const code = `console.log('A');

setTimeout(() => {
  console.log('B');
}, 0);

Promise.resolve().then(() => {
  console.log('C');
});

queueMicrotask(() => console.log('D'));

(async () => {
  console.log('E');
  await null;
  console.log('F');
})();

console.log('G');`

export type Zone = 'stack' | 'web' | 'micro' | 'macro'

export interface Item {
  id: string
  label: string
}

export interface Step {
  title: string
  caption: string
  line?: number
  stack: Item[]
  web: Item[]
  micro: Item[]
  macro: Item[]
  out: string[]
  /** The loop is checking queues between tasks. */
  loop?: boolean
  /** Zones this step acts on (their pads light up). */
  focus?: Zone[]
  /** Something moves from one zone to another; `toIndex` picks a queue slot. */
  arrow?: { from: Zone; to: Zone; toIndex?: number }
}

const main: Item = { id: 'main', label: 'script' }
const timerB: Item = { id: 'timer-b', label: 'timer 0ms' }
const cbB: Item = { id: 'cb-b', label: '() => B' }
const cbC: Item = { id: 'cb-c', label: '() => C' }
const cbD: Item = { id: 'cb-d', label: '() => D' }
const contF: Item = { id: 'cont-f', label: 'resume F' }
const asyncFn: Item = { id: 'async', label: 'async fn' }
const log = (ch: string): Item => ({ id: `log-${ch}`, label: `log('${ch}')` })

export const steps: Step[] = [
  {
    title: 'The script starts',
    caption:
      'The whole file runs as one task. Its frame goes onto the call stack, and nothing else can run until that frame is gone.',
    stack: [main],
    web: [],
    micro: [],
    macro: [],
    out: [],
    focus: ['stack'],
  },
  {
    title: "log('A') runs",
    caption: "Plain synchronous code: push console.log, print A, pop. Nothing is deferred.",
    line: 1,
    stack: [main, log('A')],
    web: [],
    micro: [],
    macro: [],
    out: ['A'],
    focus: ['stack'],
  },
  {
    title: 'setTimeout hands off',
    caption:
      'setTimeout belongs to the host (browser or Node), not the JS engine. The engine passes the callback to the timer and moves on at once.',
    line: 3,
    stack: [main, { id: 'set-timeout', label: 'setTimeout' }],
    web: [timerB],
    micro: [],
    macro: [],
    out: ['A'],
    focus: ['web'],
    arrow: { from: 'stack', to: 'web' },
  },
  {
    title: 'The timer fires',
    caption:
      'After 0 ms the timer finishes and queues its callback as a macrotask. "0 ms" means "as soon as possible", not "now": it still waits for the stack and the microtasks.',
    line: 3,
    stack: [main],
    web: [],
    micro: [],
    macro: [cbB],
    out: ['A'],
    focus: ['web', 'macro'],
    arrow: { from: 'web', to: 'macro', toIndex: 0 },
  },
  {
    title: '.then() queues a microtask',
    caption:
      'The promise is already resolved, so .then() queues its callback on the microtask queue immediately. It does not run yet: the script is still on the stack.',
    line: 7,
    stack: [main, { id: 'then', label: '.then()' }],
    web: [],
    micro: [cbC],
    macro: [cbB],
    out: ['A'],
    focus: ['micro'],
    arrow: { from: 'stack', to: 'micro', toIndex: 0 },
  },
  {
    title: 'queueMicrotask',
    caption: 'queueMicrotask does the same thing directly. D joins the queue behind C; microtasks keep their order.',
    line: 11,
    stack: [main, { id: 'qm', label: 'queueMicro' }],
    web: [],
    micro: [cbC, cbD],
    macro: [cbB],
    out: ['A'],
    focus: ['micro'],
    arrow: { from: 'stack', to: 'micro', toIndex: 1 },
  },
  {
    title: 'An async function is called',
    caption: 'Calling an async function runs its body synchronously, right away, up to the first await.',
    line: 13,
    stack: [main, asyncFn],
    web: [],
    micro: [cbC, cbD],
    macro: [cbB],
    out: ['A'],
    focus: ['stack'],
  },
  {
    title: "log('E') runs inside it",
    caption: 'So E prints now, before anything that was queued.',
    line: 14,
    stack: [main, asyncFn, log('E')],
    web: [],
    micro: [cbC, cbD],
    macro: [cbB],
    out: ['A', 'E'],
    focus: ['stack'],
  },
  {
    title: 'await pauses the function',
    caption:
      'await takes the async frame off the stack. When the awaited value settles (null settles at once), the rest of the function is queued as a microtask, behind C and D.',
    line: 15,
    stack: [main],
    web: [],
    micro: [cbC, cbD, contF],
    macro: [cbB],
    out: ['A', 'E'],
    focus: ['micro'],
    arrow: { from: 'stack', to: 'micro', toIndex: 2 },
  },
  {
    title: "log('G') runs",
    caption: 'Back in the script, the last line runs synchronously. G beats every callback that was queued.',
    line: 19,
    stack: [main, log('G')],
    web: [],
    micro: [cbC, cbD, contF],
    macro: [cbB],
    out: ['A', 'E', 'G'],
    focus: ['stack'],
  },
  {
    title: 'The stack is empty',
    caption:
      'The script task is done. Before any other task, the event loop drains the microtask queue, every item, including ones added while draining.',
    stack: [],
    web: [],
    micro: [cbC, cbD, contF],
    macro: [cbB],
    out: ['A', 'E', 'G'],
    loop: true,
    focus: ['micro'],
  },
  {
    title: 'Microtask: C',
    caption: 'The first microtask moves onto the stack and runs. C prints.',
    line: 8,
    stack: [cbC],
    web: [],
    micro: [cbD, contF],
    macro: [cbB],
    out: ['A', 'E', 'G', 'C'],
    focus: ['micro', 'stack'],
    arrow: { from: 'micro', to: 'stack' },
  },
  {
    title: 'Microtask: D',
    caption: 'The queue is not empty yet, so the loop takes the next one. D prints.',
    line: 11,
    stack: [cbD],
    web: [],
    micro: [contF],
    macro: [cbB],
    out: ['A', 'E', 'G', 'C', 'D'],
    focus: ['micro', 'stack'],
    arrow: { from: 'micro', to: 'stack' },
  },
  {
    title: 'Microtask: the async function resumes',
    caption: 'The paused async function goes back on the stack and continues after its await. F prints.',
    line: 16,
    stack: [{ id: 'async-resumed', label: 'async fn' }],
    web: [],
    micro: [],
    macro: [cbB],
    out: ['A', 'E', 'G', 'C', 'D', 'F'],
    focus: ['micro', 'stack'],
    arrow: { from: 'micro', to: 'stack' },
  },
  {
    title: 'Microtasks drained',
    caption:
      'The microtask queue is empty. The browser may render a frame here. Then the loop takes the next macrotask, only one.',
    stack: [],
    web: [],
    micro: [],
    macro: [cbB],
    out: ['A', 'E', 'G', 'C', 'D', 'F'],
    loop: true,
    focus: ['macro'],
  },
  {
    title: 'Macrotask: B',
    caption: 'The timer callback finally runs. B prints last, even though its delay was 0.',
    line: 4,
    stack: [cbB],
    web: [],
    micro: [],
    macro: [],
    out: ['A', 'E', 'G', 'C', 'D', 'F', 'B'],
    focus: ['macro', 'stack'],
    arrow: { from: 'macro', to: 'stack' },
  },
  {
    title: 'Done',
    caption:
      'Final order: A E G C D F B. Synchronous code first, then every microtask, then one macrotask, and the loop repeats.',
    stack: [],
    web: [],
    micro: [],
    macro: [],
    out: ['A', 'E', 'G', 'C', 'D', 'F', 'B'],
    loop: true,
  },
]
