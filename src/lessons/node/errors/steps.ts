import type { BaseStep } from '../../../components/LessonPlayer'

// Verified with Node 26.15 (`node errors.js`, run several times, same order every time; shell exit status 1).
export const code = `const fs = require('fs');

process.on('unhandledRejection', (reason) => {
  console.log('unhandledRejection:', reason.message);
});
process.on('uncaughtException', (err) => {
  console.log('uncaughtException:', err.code);
  process.exitCode = 1;
});
process.on('exit', (code) => {
  console.log('exit code', code);
});

try {
  fs.readFile('missing.txt', (err, data) => {
    if (err) {
      console.log('callback err:', err.code);
      throw err;
    }
  });
} catch (e) {
  console.log('caught:', e.code);
}

Promise.reject(new Error('nobody awaited'));
console.log('sync done');`

export type Zone = 'main' | 'libuv' | 'queue' | 'handlers' | 'exit'
export type Handler = 'rej' | 'unc' | 'exit'
/** idle: registered, waiting · firing: running now · done: ran and returned */
export type HandlerState = 'idle' | 'firing' | 'done'

export interface Item {
  id: string
  label: string
  /** Carries an Error: drawn with a coral ring. */
  err?: boolean
}

export interface Step extends BaseStep {
  stack: Item[]
  libuv: Item[]
  queue: Item[]
  handlers: Record<Handler, HandlerState>
  /** process.exitCode as the process would report it now (undefined = not set, exits 0). */
  exitCode?: number
  focus?: Zone[]
}

const script: Item = { id: 'script', label: 'script' }
const tryFrame: Item = { id: 'try', label: 'try { }' }
const readFrame: Item = { id: 'readfile', label: 'readFile()' }
const job: Item = { id: 'job', label: 'open file' }
const rejected: Item = { id: 'rejected', label: 'rejected p', err: true }
const cbWaiting: Item = { id: 'cb', label: 'cb(ENOENT)', err: true }
const cbFrame: Item = { id: 'cbframe', label: 'cb(err, data)' }
const cbThrow: Item = { id: 'cbframe', label: 'throw err', err: true }
const onRej: Item = { id: 'onrej', label: 'on rejection' }
const onUnc: Item = { id: 'onunc', label: 'on uncaught' }
const onExit: Item = { id: 'onexit', label: 'on exit' }

const idle: Record<Handler, HandlerState> = { rej: 'idle', unc: 'idle', exit: 'idle' }

const O1 = 'sync done'
const O2 = 'unhandledRejection: nobody awaited'
const O3 = 'callback err: ENOENT'
const O4 = 'uncaughtException: ENOENT'
const O5 = 'exit code 1'

export const steps: Step[] = [
  {
    title: 'Three process listeners',
    caption:
      'process is an EventEmitter. These listeners only wait for now: one for rejections nobody handled, one for exceptions nothing caught, one for the moment Node is about to exit.',
    line: 3,
    stack: [script],
    libuv: [],
    queue: [],
    handlers: idle,
    focus: ['handlers'],
    out: [],
  },
  {
    title: 'Enter the try block',
    caption: 'try protects the code that runs inside it, on this call stack, right now. Keep that "right now" in mind.',
    line: 14,
    stack: [script, tryFrame],
    libuv: [],
    queue: [],
    handlers: idle,
    focus: ['main'],
    out: [],
  },
  {
    title: 'readFile hands off the work',
    caption:
      'fs.readFile asks libuv to open the file and returns undefined at once. It has not failed yet: nobody knows the file is missing.',
    line: 15,
    stack: [script, tryFrame, readFrame],
    libuv: [job],
    queue: [],
    handlers: idle,
    focus: ['main', 'libuv'],
    out: [],
  },
  {
    title: 'try ends, nothing thrown',
    caption: 'Nothing threw while the try block ran, so the catch is skipped and its frame is gone. "caught:" will never print.',
    line: 21,
    stack: [script],
    libuv: [job],
    queue: [],
    handlers: idle,
    focus: ['main'],
    out: [],
  },
  {
    title: 'A promise rejects',
    caption:
      'Promise.reject makes a promise that is already rejected. No .catch, no await: nothing is attached to handle it. Node notes it as a pending unhandled rejection.',
    line: 25,
    stack: [script],
    libuv: [job],
    queue: [rejected],
    handlers: idle,
    focus: ['queue'],
    out: [],
  },
  {
    title: 'The script finishes',
    caption: 'The last synchronous line prints. The script frame pops; the fs job is still in libuv.',
    line: 26,
    stack: [],
    libuv: [job],
    queue: [rejected],
    handlers: idle,
    focus: ['main'],
    out: [O1],
  },
  {
    title: "'unhandledRejection' fires",
    caption:
      'After the microtasks drain, Node checks: still no handler on that promise. It emits unhandledRejection. Because a listener exists, Node only calls it; without one, Node 15+ crashes with exit code 1.',
    line: 4,
    stack: [onRej],
    libuv: [job],
    queue: [],
    handlers: { rej: 'firing', unc: 'idle', exit: 'idle' },
    focus: ['handlers'],
    out: [O1, O2],
  },
  {
    title: 'The OS says ENOENT',
    caption:
      'The open fails: no such file. libuv queues the callback with an Error whose code is ENOENT. The error is a value now, carried to the callback.',
    line: 15,
    stack: [],
    libuv: [],
    queue: [cbWaiting],
    handlers: { rej: 'done', unc: 'idle', exit: 'idle' },
    focus: ['libuv', 'queue'],
    out: [O1, O2],
  },
  {
    title: 'Error-first callback',
    caption:
      'Node calls the callback with the error as the first argument and data undefined. That is the contract: check err before touching data.',
    line: 17,
    stack: [cbFrame],
    libuv: [],
    queue: [],
    handlers: { rej: 'done', unc: 'idle', exit: 'idle' },
    focus: ['main'],
    out: [O1, O2, O3],
  },
  {
    title: 'throw err: no try below',
    caption:
      'The callback rethrows. Look under it on the stack: no try frame, no script frame, nothing. The try block finished many steps ago, so the throw has nowhere to land.',
    line: 18,
    stack: [cbThrow],
    libuv: [],
    queue: [],
    handlers: { rej: 'done', unc: 'idle', exit: 'idle' },
    focus: ['main'],
    out: [O1, O2, O3],
  },
  {
    title: "'uncaughtException' fires",
    caption:
      'An exception reached the top of the stack. Node emits uncaughtException. Without a listener it would print the stack trace to stderr and exit with code 1.',
    line: 7,
    stack: [onUnc],
    libuv: [],
    queue: [],
    handlers: { rej: 'done', unc: 'firing', exit: 'idle' },
    focus: ['handlers'],
    out: [O1, O2, O3, O4],
  },
  {
    title: 'Record the failure',
    caption:
      'The listener swallowed the crash, so Node would exit with 0. Setting process.exitCode = 1 keeps the failure visible to the shell or supervisor without cutting output off.',
    line: 8,
    stack: [onUnc],
    libuv: [],
    queue: [],
    handlers: { rej: 'done', unc: 'firing', exit: 'idle' },
    exitCode: 1,
    focus: ['exit'],
    out: [O1, O2, O3, O4],
  },
  {
    title: "Nothing left: 'exit'",
    caption:
      'No timers, no I/O, no queued callbacks. Node emits exit with the code it is about to use. exit listeners run synchronously; async work started here never runs.',
    line: 11,
    stack: [onExit],
    libuv: [],
    queue: [],
    handlers: { rej: 'done', unc: 'done', exit: 'firing' },
    exitCode: 1,
    focus: ['handlers', 'exit'],
    out: [O1, O2, O3, O4, O5],
  },
  {
    title: 'The process ends with 1',
    caption:
      'The shell sees status 1. The run went to completion only because every failure had a listener; remove any one of them and Node stops at that error instead.',
    stack: [],
    libuv: [],
    queue: [],
    handlers: { rej: 'done', unc: 'done', exit: 'done' },
    exitCode: 1,
    focus: ['exit'],
    out: [O1, O2, O3, O4, O5],
  },
]
