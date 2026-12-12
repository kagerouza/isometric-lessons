import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * "What Node actually is": follow one fs.readFile from JavaScript, through a C++ binding,
 * into libuv's threadpool and the OS, back through the poll phase to a callback on the main thread.
 *
 * Verified with Node 20.11 (`node what-is-node.js`). The version line depends on your Node build;
 * the byte count is the size of this exact file saved with LF line endings and a final newline
 * (`·` is two bytes in UTF-8).
 * async_hooks shows readFile makes four FSREQCALLBACK requests: open, fstat, read, close.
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
const VER = 'V8 11.3.244.8-node.17 · libuv 1.46.0'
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
      'process.versions reports each library Node bundles. This run used Node 20.11; your version numbers will differ.',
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
      'readFile calls binding.open, a C++ function V8 exposes to JavaScript. The request object (FSReqCallback) goes with it. Still the main thread, now running C++.',
    line: 7,
    stack: [main, { id: 'readfile', label: 'fs.readFile' }, { id: 'binding', label: 'binding.open' }],
    req: { label: 'FSReqCallback', at: 'binding' },
    loop: false,
    out: [VER, A],
    focus: ['binding'],
    arrow: { from: 'v8', to: 'binding' },
  },
  {
    title: 'libuv takes the request',
    caption:
      'The binding calls uv_fs_open. libuv queues the work for its threadpool and returns at once. binding.open returns, readFile returns undefined, and the stack is back to your module.',
    line: 7,
    stack: [main],
    req: { label: 'open', at: 'pool' },
    loop: false,
    out: [VER, A],
    focus: ['pool'],
    arrow: { from: 'binding', to: 'pool' },
  },
  {
    title: 'A pool thread waits on the disk',
    caption:
      'A pool thread makes the blocking open() system call. That thread is stuck until the OS answers, but it is not the main thread.',
    line: 7,
    stack: [main],
    req: { label: 'open', at: 'pool' },
    os: 'open()',
    loop: false,
    out: [VER, A],
    focus: ['pool', 'os'],
    arrow: { from: 'pool', to: 'os' },
  },
  {
    title: "Meanwhile, log('B') runs",
    caption: 'The main thread never waited. B prints while the file is still being opened.',
    line: 11,
    stack: [main, { id: 'log-b', label: 'console.log' }],
    req: { label: 'open', at: 'pool' },
    os: 'open()',
    loop: false,
    out: [VER, A, B],
    focus: ['v8'],
  },
  {
    title: 'The script ends, the loop starts',
    caption:
      'Your module returns and the stack empties. One request is still pending, so the process stays alive: libuv turns the loop and blocks in the poll phase, waiting for news.',
    stack: [],
    req: { label: 'open', at: 'pool' },
    os: 'open()',
    phase: 'poll',
    loop: true,
    out: [VER, A, B],
    focus: ['poll'],
  },
  {
    title: 'The open finishes',
    caption:
      'The OS returns a file descriptor. The pool thread marks the request done and wakes the loop. The completion is delivered in the poll phase.',
    stack: [],
    req: { label: 'open ✓', at: 'poll' },
    phase: 'poll',
    loop: true,
    out: [VER, A, B],
    focus: ['poll'],
    arrow: { from: 'pool', to: 'poll' },
  },
  {
    title: 'Three more round trips',
    caption:
      "That wasn't your callback yet. Node's internal one runs on the main thread and sends the next request: fstat, then read, then close. Each repeats the same trip through the pool.",
    stack: [{ id: 'after', label: 'afterOpen' }],
    req: { label: 'read', at: 'pool' },
    os: 'read()',
    phase: 'poll',
    loop: true,
    out: [VER, A, B],
    focus: ['pool', 'os'],
    arrow: { from: 'poll', to: 'pool' },
  },
  {
    title: 'The last request comes back',
    caption: 'The close completes in the poll phase. The bytes are in a Buffer, and the file is closed. Only now is your callback due.',
    stack: [],
    req: { label: 'close ✓', at: 'poll' },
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
