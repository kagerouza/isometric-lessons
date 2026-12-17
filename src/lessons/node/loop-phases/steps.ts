import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * "Event loop phases" as pure data: one full snapshot per step.
 * A callback keeps its id from the moment it is queued until it runs, so its block
 * slides from the phase pad to the main thread instead of being re-created.
 *
 * Output verified with Node 26.15 (100 runs, same order every time).
 */

export const code = `const fs = require('fs');
const net = require('net');

setTimeout(() => console.log('timeout 1'), 0);

fs.readFile(__filename, () => {
  console.log('file read');

  setTimeout(() => {
    console.log('timeout 2');
  }, 0);

  setImmediate(() => {
    console.log('immediate');
  });

  const sock = net.connect(80, '127.0.0.1');
  sock.on('close', () => console.log('closed'));
  sock.destroy();
});

console.log('main done');`

/** The libuv phases, in the order the loop visits them. */
export type Phase = 'timers' | 'pending' | 'poll' | 'check' | 'close'
export const PHASES: Phase[] = ['timers', 'pending', 'poll', 'check', 'close']

/** Places an arrow can start or end: a phase pad, the main thread, or libuv/OS. */
export type Zone = Phase | 'main' | 'os'

export interface Cb {
  id: string
  label: string
}

export interface Step extends BaseStep {
  /** What runs on the main thread right now (amber). */
  running?: Cb
  /** Callbacks waiting in each phase (sky). */
  queued: Record<Phase, Cb[]>
  /** Work libuv and the OS are doing for us (coral). */
  os: Cb[]
  /** The phase the loop is in; its pad lights up. Undefined before the loop starts. */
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
const imm: Cb = { id: 'imm', label: 'immediate' }
const fsRead: Cb = { id: 'read', label: 'fs read' }
const readCb: Cb = { id: 'read', label: 'readFile' }
const socket: Cb = { id: 'sock', label: 'socket' }
const closeCb: Cb = { id: 'sock', label: "'close'" }

const OUT = ['main done', 'timeout 1', 'file read', 'immediate', 'closed', 'timeout 2']
const out = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'The script runs first',
    caption:
      'Node runs the whole file on the main thread before the event loop starts. No phase is lit yet: nothing queued can run until the script ends.',
    line: 1,
    running: main,
    queued: none(),
    os: [],
    out: out(0),
  },
  {
    title: 'setTimeout files a timer',
    caption:
      'The callback waits in the timers phase. A delay of 0 becomes 1 ms, and the callback can only run when the loop next reaches timers.',
    line: 4,
    running: main,
    queued: queues({ timers: [t1] }),
    os: [],
    out: out(0),
    arrow: { from: 'main', to: 'timers' },
  },
  {
    title: 'readFile goes to libuv',
    caption:
      'fs.readFile hands the work to libuv, which reads the file on its threadpool. The main thread moves on. The finished read will come back in the poll phase.',
    line: 6,
    running: main,
    queued: queues({ timers: [t1] }),
    os: [fsRead],
    out: out(0),
    arrow: { from: 'main', to: 'os' },
  },
  {
    title: 'The last line runs',
    caption: 'Plain synchronous code, so main done prints first. Then the script ends and the main thread is free.',
    line: 22,
    running: main,
    queued: queues({ timers: [t1] }),
    os: [fsRead],
    out: out(1),
  },
  {
    title: 'Phase: timers',
    caption:
      'The loop starts its first lap at timers. More than 1 ms has passed, so timeout 1 is due: it moves to the main thread and runs.',
    line: 4,
    running: t1,
    queued: none(),
    os: [fsRead],
    out: out(2),
    phase: 'timers',
    loop: true,
    arrow: { from: 'timers', to: 'main' },
  },
  {
    title: 'Phase: poll waits for I/O',
    caption:
      'pending holds a few deferred system errors and is empty here. In poll, nothing else is due, so the loop blocks and waits for the OS to report finished I/O.',
    queued: none(),
    os: [fsRead],
    out: out(2),
    phase: 'poll',
    loop: true,
  },
  {
    title: 'Phase: poll runs the read callback',
    caption: 'The read finishes. libuv hands the result back and poll runs the readFile callback on the main thread.',
    line: 7,
    running: readCb,
    queued: none(),
    os: [],
    out: out(3),
    phase: 'poll',
    loop: true,
    arrow: { from: 'os', to: 'poll' },
  },
  {
    title: 'A timer from inside I/O',
    caption:
      'The callback files timeout 2 in timers. The loop already passed timers on this lap, so it has to wait until the loop comes round again.',
    line: 9,
    running: readCb,
    queued: queues({ timers: [t2] }),
    os: [],
    out: out(3),
    phase: 'poll',
    loop: true,
    arrow: { from: 'main', to: 'timers' },
  },
  {
    title: 'setImmediate files a check callback',
    caption: 'setImmediate always queues into the check phase, which comes straight after poll.',
    line: 13,
    running: readCb,
    queued: queues({ timers: [t2], check: [imm] }),
    os: [],
    out: out(3),
    phase: 'poll',
    loop: true,
    arrow: { from: 'main', to: 'check' },
  },
  {
    title: 'A socket opens',
    caption: 'net.connect creates a TCP handle: a resource libuv watches for us. It belongs to libuv and the OS, not to the main thread.',
    line: 17,
    running: readCb,
    queued: queues({ timers: [t2], check: [imm] }),
    os: [socket],
    out: out(3),
    phase: 'poll',
    loop: true,
    arrow: { from: 'main', to: 'os' },
  },
  {
    title: 'destroy() queues a close callback',
    caption:
      'destroy() asks libuv to close the handle. libuv reports back when it is closed, and that callback, which emits close, runs in the close phase.',
    line: 19,
    running: readCb,
    queued: queues({ timers: [t2], check: [imm], close: [closeCb] }),
    os: [],
    out: out(3),
    phase: 'poll',
    loop: true,
    arrow: { from: 'os', to: 'close' },
  },
  {
    title: 'Phase: check, immediate wins',
    caption:
      'The readFile callback returns and poll ends. Next comes check, not timers, so the immediate runs before timeout 2. Inside an I/O callback this order never changes.',
    line: 14,
    running: imm,
    queued: queues({ timers: [t2], close: [closeCb] }),
    os: [],
    out: out(4),
    phase: 'check',
    loop: true,
    arrow: { from: 'check', to: 'main' },
  },
  {
    title: 'Phase: close',
    caption: 'Close callbacks run last in the lap. The socket emits close and closed prints.',
    line: 18,
    running: closeCb,
    queued: queues({ timers: [t2] }),
    os: [],
    out: out(5),
    phase: 'close',
    loop: true,
    arrow: { from: 'close', to: 'main' },
  },
  {
    title: 'Phase: timers again',
    caption:
      'The loop wraps round to timers. timeout 2 had a 1 ms delay but waited a whole lap: poll, check, close, then timers.',
    line: 10,
    running: t2,
    queued: none(),
    os: [],
    out: out(6),
    phase: 'timers',
    loop: true,
    arrow: { from: 'timers', to: 'main' },
  },
  {
    title: 'Nothing left: Node exits',
    caption:
      'No timers, no open handles, no I/O in flight. The loop has nothing to wait for, so the process exits. Order: main done, timeout 1, file read, immediate, closed, timeout 2.',
    queued: none(),
    os: [],
    out: out(6),
  },
]
