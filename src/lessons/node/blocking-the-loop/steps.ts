import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * "Blocking the loop" as pure data: one full snapshot per step.
 *
 * Output verified with Node 26.15 (10 runs, same order every time). Real timings differ by a few ms
 * per run (sync job done 501 ms, timer A 504–506 ms, slice 5 done 1005–1008 ms), so the console
 * shows stable rounded values with a ~ and step 5's caption says so.
 */

export const code = `const fs = require('fs');
const t0 = Date.now();
const at = () => \`\${Date.now() - t0} ms\`;

function busy(ms) { // burn CPU, like a big loop
  const end = Date.now() + ms;
  while (Date.now() < end) {}
}

// 1. one 500 ms synchronous job
setTimeout(() => console.log('timer A', at()), 0);
fs.readFile(__filename, () => {
  console.log('file read', at());
  // 2. the same job as five 100 ms slices
  setTimeout(() => console.log('timer B', at()), 0);
  setImmediate(() => slice(1));
});
busy(500);
console.log('sync job done', at());

function slice(n) {
  busy(100);
  console.log(\`slice \${n} done\`, at());
  if (n < 5) setImmediate(() => slice(n + 1));
}`

/** The libuv phases, in the order the loop visits them. */
export type Phase = 'timers' | 'pending' | 'poll' | 'check' | 'close'
export const PHASES: Phase[] = ['timers', 'pending', 'poll', 'check', 'close']

export type Zone = Phase | 'main' | 'os'

export interface Cb {
  id: string
  label: string
}

/**
 * A bar on the timeline, in ms. Row 'run' is main-thread work; row 'wait' is how long a timer
 * waited between being due and running.
 */
export interface Seg {
  id: string
  label: string
  from: number
  to: number
  row: 'run' | 'wait'
  state: 'running' | 'done' | 'waiting' | 'delivered'
}

export interface Step extends BaseStep {
  /** What runs on the main thread right now (amber). */
  running?: Cb
  /** Callbacks waiting in each phase (sky). */
  queued: Record<Phase, Cb[]>
  /** Work libuv and the OS are doing (coral). */
  os: Cb[]
  phase?: Phase
  loop?: boolean
  arrow?: { from: Zone; to: Zone }
  /** Timeline bars so far. */
  timeline: Seg[]
  /** Elapsed time in ms: the timeline cursor. */
  now: number
}

const none = (): Record<Phase, Cb[]> => ({ timers: [], pending: [], poll: [], check: [], close: [] })
const queues = (q: Partial<Record<Phase, Cb[]>>) => ({ ...none(), ...q })

const main: Cb = { id: 'main', label: 'main.js' }
const busyMain: Cb = { id: 'main', label: 'busy 500' }
const timerA: Cb = { id: 'tA', label: 'timer A' }
const timerB: Cb = { id: 'tB', label: 'timer B' }
const fsRead: Cb = { id: 'read', label: 'fs read' }
const readCb: Cb = { id: 'read', label: 'readFile' }
const slice = (n: number): Cb => ({ id: `s${n}`, label: `slice ${n}` })

const seg = (id: string, label: string, from: number, to: number, row: Seg['row'], state: Seg['state']): Seg => ({
  id,
  label,
  from,
  to,
  row,
  state,
})
const sliceSeg = (n: number, state: Seg['state']) => seg(`s${n}`, String(n), 400 + n * 100, 500 + n * 100, 'run', state)

const OUT = [
  'sync job done ~500 ms',
  'timer A ~500 ms',
  'file read ~500 ms',
  'slice 1 done ~600 ms',
  'timer B ~600 ms',
  'slice 2 done ~700 ms',
  'slice 3 done ~800 ms',
  'slice 4 done ~900 ms',
  'slice 5 done ~1000 ms',
]
const out = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'Timer A is set for 0 ms',
    caption: 'setTimeout files timer A in the timers phase. Its delay becomes 1 ms, so it is due almost at once.',
    line: 11,
    running: main,
    queued: queues({ timers: [timerA] }),
    os: [],
    out: out(0),
    timeline: [],
    now: 0,
  },
  {
    title: 'A file read starts',
    caption: 'fs.readFile hands the read to libuv’s threadpool. Reading this small file takes the OS a few milliseconds.',
    line: 12,
    running: main,
    queued: queues({ timers: [timerA] }),
    os: [fsRead],
    out: out(0),
    timeline: [],
    now: 0,
    arrow: { from: 'main', to: 'os' },
  },
  {
    title: 'busy(500) takes the thread',
    caption:
      'The while loop spins for 500 ms. JavaScript never pauses a running function, so nothing else gets the main thread until it returns.',
    line: 18,
    running: busyMain,
    queued: queues({ timers: [timerA] }),
    os: [fsRead],
    out: out(0),
    timeline: [seg('job', 'sync job', 0, 500, 'run', 'running'), seg('wA', 'timer A waits', 0, 500, 'wait', 'waiting')],
    now: 500,
  },
  {
    title: 'Work piles up',
    caption:
      'The read finished long ago and its callback sits ready in poll. Timer A has been due since 1 ms. Both wait for the while loop to end.',
    line: 7,
    running: busyMain,
    queued: queues({ timers: [timerA], poll: [readCb] }),
    os: [],
    out: out(0),
    timeline: [seg('job', 'sync job', 0, 500, 'run', 'running'), seg('wA', 'timer A waits', 0, 500, 'wait', 'waiting')],
    now: 500,
    arrow: { from: 'os', to: 'poll' },
  },
  {
    title: 'The script ends',
    caption:
      'busy returns and the last line prints. Real runs print 501 ms, 504 ms and so on; the console here shows rounded values with a ~.',
    line: 19,
    running: main,
    queued: queues({ timers: [timerA], poll: [readCb] }),
    os: [],
    out: out(1),
    timeline: [seg('job', 'sync job', 0, 500, 'run', 'done'), seg('wA', 'timer A waits', 0, 500, 'wait', 'waiting')],
    now: 500,
  },
  {
    title: 'Phase: timers, 500 ms late',
    caption: 'The loop finally starts. Timer A asked for 1 ms and ran after ~500. A delay is a minimum, never a promise.',
    line: 11,
    running: timerA,
    queued: queues({ poll: [readCb] }),
    os: [],
    out: out(2),
    phase: 'timers',
    loop: true,
    timeline: [seg('job', 'sync job', 0, 500, 'run', 'done'), seg('wA', 'timer A waits', 0, 500, 'wait', 'delivered')],
    now: 500,
    arrow: { from: 'timers', to: 'main' },
  },
  {
    title: 'Phase: poll, the read',
    caption: 'The I/O callback runs ~500 ms after the data arrived. On a server, this is a request that waited for no reason.',
    line: 13,
    running: readCb,
    queued: none(),
    os: [],
    out: out(3),
    phase: 'poll',
    loop: true,
    timeline: [seg('job', 'sync job', 0, 500, 'run', 'done'), seg('wA', 'timer A waits', 0, 500, 'wait', 'delivered')],
    now: 500,
    arrow: { from: 'poll', to: 'main' },
  },
  {
    title: 'Now the same job, sliced',
    caption:
      'Timer B is set for 0 ms again. The work starts with setImmediate instead of a direct call, so it runs in check, one slice per lap.',
    line: 16,
    running: readCb,
    queued: queues({ timers: [timerB], check: [slice(1)] }),
    os: [],
    out: out(3),
    phase: 'poll',
    loop: true,
    timeline: [
      seg('job', 'sync job', 0, 500, 'run', 'done'),
      seg('wA', 'timer A waits', 0, 500, 'wait', 'delivered'),
      seg('wB', 'B', 500, 500, 'wait', 'waiting'),
    ],
    now: 500,
  },
  {
    title: 'Phase: check, slice 1',
    caption: 'slice 1 burns 100 ms, then queues slice 2 with setImmediate and returns. The main thread is free again.',
    line: 24,
    running: slice(1),
    queued: queues({ timers: [timerB], check: [slice(2)] }),
    os: [],
    out: out(4),
    phase: 'check',
    loop: true,
    timeline: [
      seg('job', 'sync job', 0, 500, 'run', 'done'),
      sliceSeg(1, 'running'),
      seg('wA', 'timer A waits', 0, 500, 'wait', 'delivered'),
      seg('wB', 'B', 500, 600, 'wait', 'waiting'),
    ],
    now: 600,
    arrow: { from: 'check', to: 'main' },
  },
  {
    title: 'Phase: timers, B gets in',
    caption:
      'An immediate queued during check waits for the next lap, so the loop goes round and reaches timers. Timer B waited one slice, ~100 ms, not the whole job.',
    line: 15,
    running: timerB,
    queued: queues({ check: [slice(2)] }),
    os: [],
    out: out(5),
    phase: 'timers',
    loop: true,
    timeline: [
      seg('job', 'sync job', 0, 500, 'run', 'done'),
      sliceSeg(1, 'done'),
      seg('wA', 'timer A waits', 0, 500, 'wait', 'delivered'),
      seg('wB', 'B', 500, 600, 'wait', 'delivered'),
    ],
    now: 600,
    arrow: { from: 'timers', to: 'main' },
  },
  {
    title: 'Phase: check, slice 2',
    caption: 'The next lap’s check phase runs slice 2. Between any two slices, timers, I/O callbacks and new requests all get a turn.',
    line: 23,
    running: slice(2),
    queued: queues({ check: [slice(3)] }),
    os: [],
    out: out(6),
    phase: 'check',
    loop: true,
    timeline: [
      seg('job', 'sync job', 0, 500, 'run', 'done'),
      sliceSeg(1, 'done'),
      sliceSeg(2, 'running'),
      seg('wA', 'timer A waits', 0, 500, 'wait', 'delivered'),
      seg('wB', 'B', 500, 600, 'wait', 'delivered'),
    ],
    now: 700,
    arrow: { from: 'check', to: 'main' },
  },
  {
    title: 'Slices 3 to 5',
    caption:
      'Three more laps, one slice each. The job still costs ~500 ms of CPU and finishes later, at ~1000 ms, but nothing waits longer than one slice.',
    line: 24,
    running: slice(5),
    queued: none(),
    os: [],
    out: out(9),
    phase: 'check',
    loop: true,
    timeline: [
      seg('job', 'sync job', 0, 500, 'run', 'done'),
      sliceSeg(1, 'done'),
      sliceSeg(2, 'done'),
      sliceSeg(3, 'done'),
      sliceSeg(4, 'done'),
      sliceSeg(5, 'running'),
      seg('wA', 'timer A waits', 0, 500, 'wait', 'delivered'),
      seg('wB', 'B', 500, 600, 'wait', 'delivered'),
    ],
    now: 1000,
    arrow: { from: 'check', to: 'main' },
  },
  {
    title: 'Same work, different waits',
    caption:
      'One 500 ms block made everything wait 500 ms. Five 100 ms slices made timer B wait ~100 ms. The worst wait equals the longest piece of synchronous work.',
    queued: none(),
    os: [],
    out: out(9),
    timeline: [
      seg('job', 'sync job', 0, 500, 'run', 'done'),
      sliceSeg(1, 'done'),
      sliceSeg(2, 'done'),
      sliceSeg(3, 'done'),
      sliceSeg(4, 'done'),
      sliceSeg(5, 'done'),
      seg('wA', 'timer A waits', 0, 500, 'wait', 'delivered'),
      seg('wB', 'B', 500, 600, 'wait', 'delivered'),
    ],
    now: 1000,
  },
]
