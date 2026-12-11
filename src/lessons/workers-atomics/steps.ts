import type { BaseStep } from '../../components/LessonPlayer'

export const code = `const { Worker, isMainThread, workerData } = require('node:worker_threads');

if (isMainThread) {
  const counts = new Int32Array(new SharedArrayBuffer(8));
  let finished = 0;
  for (let i = 0; i < 2; i++) {
    const w = new Worker(__filename, { workerData: counts });
    w.on('exit', () => {
      if (++finished < 2) return;
      console.log('plain ++     :', counts[0]);
      console.log('Atomics.add  :', counts[1]);
    });
  }
} else {
  const counts = workerData;
  for (let i = 0; i < 100000; i++) {
    counts[0]++;
    Atomics.add(counts, 1, 1);
  }
}`

export type ThreadId = 'main' | 'w1' | 'w2'
export type Tone = 'stack' | 'micro' | 'webapi' | 'neutral'

export interface ThreadState {
  /** What the thread is doing, printed on its block. Undefined = idle. */
  doing?: string
  tone?: Tone
  /** The thread's event loop is turning (waiting for or handling events). */
  loop: boolean
  exited?: boolean
}

export interface Step extends BaseStep {
  threads: Partial<Record<ThreadId, ThreadState>>
  /** The shared memory, once it exists: the two Int32 cells. */
  mem?: { c0: string; c1: string; t0?: Tone; t1?: Tone }
  /** Arrows drawn this step: thread → cell, or main → worker (workerData). */
  arrows?: { from: ThreadId; to: 'c0' | 'c1' | 'w1' | 'w2' | 'mem'; tone: Tone }[]
}

/** One real run of the sample printed this; the first number changes from run to run. */
export const RACY = '178082'
const out1 = [`plain ++     : ${RACY}`]
const out2 = [...out1, 'Atomics.add  : 200000']

const running = (doing: string, tone: Tone = 'stack'): ThreadState => ({ doing, tone, loop: true })
const idleMain: ThreadState = { doing: 'waiting', tone: 'neutral', loop: true }

export const steps: Step[] = [
  {
    title: 'One buffer, one view',
    caption:
      'The main thread allocates a SharedArrayBuffer of 8 bytes and views it as two 32-bit integers: counts[0] and counts[1], both 0.',
    line: 4,
    threads: { main: running('setup') },
    mem: { c0: '[0] = 0', c1: '[1] = 0' },
    out: [],
  },
  {
    title: 'new Worker starts a real thread',
    caption:
      'The worker runs this same file on its own OS thread, with its own globals, heap, call stack and event loop. There it finds isMainThread false.',
    line: 7,
    threads: { main: running('new Worker'), w1: running('loading', 'neutral') },
    mem: { c0: '[0] = 0', c1: '[1] = 0' },
    arrows: [{ from: 'main', to: 'w1', tone: 'neutral' }],
    out: [],
  },
  {
    title: 'workerData: cloned, but the memory is shared',
    caption:
      'workerData is sent by structured clone, so the worker gets its own Int32Array object. A SharedArrayBuffer is the exception to copying: both views point at the same 8 bytes.',
    line: 7,
    threads: { main: running('new Worker'), w1: running('loading', 'neutral'), w2: running('loading', 'neutral') },
    mem: { c0: '[0] = 0', c1: '[1] = 0' },
    arrows: [
      { from: 'w1', to: 'mem', tone: 'neutral' },
      { from: 'w2', to: 'mem', tone: 'neutral' },
    ],
    out: [],
  },
  {
    title: 'main goes back to its loop',
    caption:
      'main registers exit handlers and its script ends. Its event loop keeps turning, waiting for the workers. Meanwhile both workers run their loops at the same time.',
    line: 8,
    threads: { main: idleMain, w1: running('loop'), w2: running('loop') },
    mem: { c0: '[0] = 0', c1: '[1] = 0' },
    out: [],
  },
  {
    title: 'counts[0]++ is read, add, write',
    caption:
      'Mid-run, say both cells hold 5. ++ on memory is three steps. Both threads read at nearly the same moment, and both see 5.',
    line: 17,
    threads: { main: idleMain, w1: running('read 5'), w2: running('read 5') },
    mem: { c0: '[0] = 5', c1: '[1] = 5', t0: 'stack' },
    arrows: [
      { from: 'w1', to: 'c0', tone: 'stack' },
      { from: 'w2', to: 'c0', tone: 'stack' },
    ],
    out: [],
  },
  {
    title: 'A lost update',
    caption: 'Each adds 1 to its own copy and writes 6. Two increments ran; the cell went up by one. That is a data race.',
    line: 17,
    threads: { main: idleMain, w1: running('write 6', 'webapi'), w2: running('write 6', 'webapi') },
    mem: { c0: '[0] = 6', c1: '[1] = 5', t0: 'webapi' },
    arrows: [
      { from: 'w1', to: 'c0', tone: 'webapi' },
      { from: 'w2', to: 'c0', tone: 'webapi' },
    ],
    out: [],
  },
  {
    title: 'Atomics.add is one indivisible step',
    caption:
      'Atomics.add reads, adds and writes as a single operation no other thread can split. If both arrive together, one goes first: 5 → 6, then 6 → 7.',
    line: 18,
    threads: { main: idleMain, w1: running('add: 5 → 6', 'micro'), w2: running('add: 6 → 7', 'micro') },
    mem: { c0: '[0] = 6', c1: '[1] = 7', t1: 'micro' },
    arrows: [
      { from: 'w1', to: 'c1', tone: 'micro' },
      { from: 'w2', to: 'c1', tone: 'micro' },
    ],
    out: [],
  },
  {
    title: '100,000 times each',
    caption:
      'Each worker repeats both increments 100,000 times. The atomic cell gains exactly one per call. The plain cell drops an update every time the threads collide.',
    line: 16,
    threads: { main: idleMain, w1: running('i < 100000'), w2: running('i < 100000') },
    mem: { c0: '[0] < [1]', c1: '[1] climbing', t0: 'webapi', t1: 'micro' },
    out: [],
  },
  {
    title: 'The workers exit',
    caption:
      "With nothing left to do, each worker's event loop empties and the thread exits. That queues an 'exit' event on main's loop. The first handler returns early.",
    line: 9,
    threads: {
      main: running('exit handler'),
      w1: { doing: 'exited', tone: 'neutral', loop: false, exited: true },
      w2: { doing: 'exited', tone: 'neutral', loop: false, exited: true },
    },
    mem: { c0: `[0] = ${RACY}`, c1: '[1] = 200000', t0: 'webapi', t1: 'micro' },
    out: [],
  },
  {
    title: 'plain ++ lost updates',
    caption:
      `One run printed ${RACY}. Yours will differ every run, almost always below 200000: the shortfall is how many increments were overwritten.`,
    line: 10,
    threads: {
      main: running('exit handler'),
      w1: { doing: 'exited', tone: 'neutral', loop: false, exited: true },
      w2: { doing: 'exited', tone: 'neutral', loop: false, exited: true },
    },
    mem: { c0: `[0] = ${RACY}`, c1: '[1] = 200000', t0: 'webapi', t1: 'micro' },
    arrows: [{ from: 'main', to: 'c0', tone: 'stack' }],
    out: out1,
  },
  {
    title: 'Atomics.add is exact',
    caption: '200000, every run. No increment was lost.',
    line: 11,
    threads: {
      main: running('exit handler'),
      w1: { doing: 'exited', tone: 'neutral', loop: false, exited: true },
      w2: { doing: 'exited', tone: 'neutral', loop: false, exited: true },
    },
    mem: { c0: `[0] = ${RACY}`, c1: '[1] = 200000', t0: 'webapi', t1: 'micro' },
    arrows: [{ from: 'main', to: 'c1', tone: 'stack' }],
    out: out2,
  },
  {
    title: 'Done',
    caption:
      'Threads share nothing by default: messages are copied or transferred. A SharedArrayBuffer is real shared memory, so every read-modify-write on it must go through Atomics.',
    threads: {
      main: { loop: false },
      w1: { doing: 'exited', tone: 'neutral', loop: false, exited: true },
      w2: { doing: 'exited', tone: 'neutral', loop: false, exited: true },
    },
    mem: { c0: `[0] = ${RACY}`, c1: '[1] = 200000', t0: 'webapi', t1: 'micro' },
    out: out2,
  },
]
