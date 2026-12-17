import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * "What Node actually is": follow one fs.readFile from JavaScript, through a C++ binding,
 * into libuv's threadpool and the OS, back through the poll phase to a callback on the main thread.
 *
 * Verified with Node 26.15 (`node what-is-node.js`). The version line depends on your Node build;
 * the byte count is the size of this exact file saved with LF line endings and a final newline
 * (`·` is two bytes in UTF-8).
 * Node 26's lib/fs.js: for a regular file of up to one chunk, readFile runs a ReadFileJob that does open, fstat, read and
 * close in one threadpool round trip (async_hooks shows one FSREQCALLBACK; Node 20 made four, one per call).
 */
export const code = `const fs = require('node:fs');
const { v8, uv } = process.versions;

console.log(\`V8 \${v8} · libuv \${uv}\`);
console.log('A: before readFile');

fs.readFile(__filename, (err, buf) => {
  console.log(\`C: callback, \${buf.length} bytes\`);
});

console.log('B: after readFile');`

export type Zone = 'v8' | 'binding' | 'pool' | 'os' | 'poll'
export type Phase = 'timers' | 'pending' | 'poll' | 'check' | 'close'

export interface Frame {
  id: string
  label: string
}

/** The one request object we follow. Where it sits decides its colour and position. */
export interface Req {
  label: string
  at: 'binding' | 'pool' | 'poll'
}

export interface Step extends BaseStep {
  /** JS frames on V8's call stack (bottom first). */
  stack: Frame[]
  req?: Req
  /** The system call the OS is busy with. */
  os?: string
  /** The lit phase of the libuv loop, if the loop is running. */
  phase?: Phase
  /** The loop is turning (script finished, requests pending). */
  loop: boolean
  focus?: Zone[]
  arrow?: { from: Zone; to: Zone }
}

const main: Frame = { id: 'main', label: 'main module' }
const VER = 'V8 14.6.202.34-node.58 · libuv 1.52.1'
const A = 'A: before readFile'
const B = 'B: after readFile'
const C = 'C: callback, 275 bytes'

export const steps: Step[] = [
  {
    title: 'One process, two engines',
    caption:
      'node starts one process. V8 owns the main thread and its call stack. libuv owns the event loop and a pool of four threads. Your file is wrapped in a function and called.',
    stack: [main],
    loop: false,
    out: [],
    focus: ['v8'],
  },
  {
    title: 'V8 and libuv are separate projects',
    caption:
      'process.versions reports each library Node bundles. This run used Node 26.15; your version numbers will differ.',
    line: 4,
    stack: [main, { id: 'log-v', label: 'console.log' }],
    loop: false,
    out: [VER],
    focus: ['v8'],
  },
  {
    title: "log('A') runs",
    caption: 'Ordinary synchronous JavaScript. V8 runs it top to bottom on the main thread.',
    line: 5,
    stack: [main, { id: 'log-a', label: 'console.log' }],
    loop: false,
    out: [VER, A],
    focus: ['v8'],
  },
  {
    title: 'fs.readFile is JavaScript too',
    caption:
      "fs.readFile lives in Node's own lib/fs.js. It checks the arguments, wraps your callback in a context object, and builds a request: still JavaScript, still on the stack.",
    line: 7,
    stack: [main, { id: 'readfile', label: 'fs.readFile' }],
    loop: false,
    out: [VER, A],
    focus: ['v8'],
  },
  {
    title: 'Crossing into C++',
    caption:
      'readFile creates a ReadFileJob, a C++ object V8 exposes to JavaScript, and calls its run(). Still the main thread, now running C++.',
    line: 7,
    stack: [main, { id: 'readfile', label: 'fs.readFile' }, { id: 'binding', label: 'job.run' }],
    req: { label: 'ReadFileJob', at: 'binding' },
    loop: false,
    out: [VER, A],
    focus: ['binding'],
    arrow: { from: 'v8', to: 'binding' },
  },
  {
    title: 'libuv takes the request',
    caption:
      'run() hands libuv one piece of work for its threadpool and returns at once. readFile returns undefined, and the stack is back to your module.',
    line: 7,
    stack: [main],
    req: { label: 'readFile', at: 'pool' },
    loop: false,
    out: [VER, A],
    focus: ['pool'],
    arrow: { from: 'binding', to: 'pool' },
  },
  {
    title: 'A pool thread waits on the disk',
    caption:
      'A pool thread makes the blocking system calls one after another: open, fstat, read, close. That thread is stuck until the OS answers, but it is not the main thread.',
    line: 7,
    stack: [main],
    req: { label: 'readFile', at: 'pool' },
    os: 'open…close',
    loop: false,
    out: [VER, A],
    focus: ['pool', 'os'],
    arrow: { from: 'pool', to: 'os' },
  },
  {
    title: "Meanwhile, log('B') runs",
    caption: 'The main thread never waited. B prints while the file is still being read.',
    line: 11,
    stack: [main, { id: 'log-b', label: 'console.log' }],
    req: { label: 'readFile', at: 'pool' },
    os: 'open…close',
    loop: false,
    out: [VER, A, B],
    focus: ['v8'],
  },
  {
    title: 'The script ends, the loop starts',
    caption:
      'Your module returns and the stack empties. One request is still pending, so the process stays alive: libuv turns the loop and blocks in the poll phase, waiting for news.',
    stack: [],
    req: { label: 'readFile', at: 'pool' },
    os: 'open…close',
    phase: 'poll',
    loop: true,
    out: [VER, A, B],
    focus: ['poll'],
  },
  {
    title: 'The file comes back in one trip',
    caption:
      'The pool thread did all four calls in one job (Node 20 made four separate trips, one per call). It marks the job done and wakes the loop; the bytes arrive in the poll phase. Only now is your callback due.',
    stack: [],
    req: { label: 'readFile', at: 'poll' },
    phase: 'poll',
    loop: true,
    out: [VER, A, B],
    focus: ['poll'],
    arrow: { from: 'pool', to: 'poll' },
  },
  {
    title: 'Your callback runs on the main thread',
    caption:
      'The poll phase calls your callback with the Buffer, on the main thread, on V8\'s stack. C prints last, after code that came later in the file.',
    line: 8,
    stack: [{ id: 'cb', label: '(err, buf) =>' }],
    phase: 'poll',
    loop: true,
    out: [VER, A, B, C],
    focus: ['v8'],
    arrow: { from: 'poll', to: 'v8' },
  },
  {
    title: 'Nothing pending, Node exits',
    caption:
      'No requests, timers or open handles remain, so the loop has nothing to wait for. It stops, and the process exits. Final order: A, B, C.',
    stack: [],
    loop: false,
    out: [VER, A, B, C],
  },
]
