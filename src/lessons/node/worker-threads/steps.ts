import type { BaseStep } from '../../../components/LessonPlayer'

/**
 * Worker threads as pure data. Verified with Node 20.11 (`node worker-threads.js`), run several
 * times: the output is the same every run. The worker's loop takes about 400 ms, so the 50 ms
 * timer always fires first.
 */
export const code = `const { Worker } = require('node:worker_threads');

globalThis.who = 'main';

const w = new Worker(\`
  const wt = require('node:worker_threads');
  wt.parentPort.on('message', ({ obj, buf }) => {
    obj.n = 99;
    let sum = 0;
    for (let i = 0; i < 5e8; i++) sum += i;
    wt.parentPort.postMessage({
      who: typeof who, n: obj.n,
      bytes: buf.byteLength,
    });
  });
\`, { eval: true });

const obj = { n: 1 };
const buf = new ArrayBuffer(1024);
w.postMessage({ obj, buf }, [buf]);
console.log('sent, buf.byteLength:', buf.byteLength);

setTimeout(() => console.log('main timer fired'), 50);

w.on('message', (reply) => {
  console.log('reply:', reply);
  console.log('main obj.n:', obj.n);
  w.terminate();
});`

export type Zone = 'main' | 'mainHeap' | 'port' | 'worker' | 'workerHeap'

/** neutral: a value sitting in a heap · micro: just delivered · stack / webapi: being changed by that thread. */
export type ItemTone = 'neutral' | 'micro' | 'stack' | 'webapi'

export interface HeapItem {
  id: string
  label: string
  tone: ItemTone
}

export interface Thread {
  /** What the thread runs now. */
  label: string
  /** stack: main thread running JS · webapi: the worker running JS · neutral: idle. */
  tone: 'stack' | 'webapi' | 'neutral'
}

export interface Message {
  id: string
  label: string
  /** in: main → worker · out: worker → main. */
  dir: 'in' | 'out'
}

export interface Step extends BaseStep {
  main: Thread
  /** Undefined before new Worker() and after terminate(). */
  worker?: Thread
  mainHeap: HeapItem[]
  workerHeap: HeapItem[]
  /** Messages in flight on the port. */
  msgs: Message[]
  /** The 50 ms timer is armed on the main loop. */
  timer: boolean
  mainLoop: boolean
  workerLoop: boolean
  focus?: Zone[]
}

const O = [
  'sent, buf.byteLength: 0',
  'main timer fired',
  "reply: { who: 'undefined', n: 99, bytes: 1024 }",
  'main obj.n: 1',
]

const script: Thread = { label: 'script', tone: 'stack' }
const idle: Thread = { label: 'idle', tone: 'neutral' }

const who: HeapItem = { id: 'who', label: "who = 'main'", tone: 'neutral' }
const obj: HeapItem = { id: 'obj', label: 'obj { n: 1 }', tone: 'neutral' }
const buf: HeapItem = { id: 'buf', label: 'buf · 1024 B', tone: 'neutral' }
const bufGone: HeapItem = { id: 'buf', label: 'buf · 0 B', tone: 'neutral' }
const objNew: HeapItem = { ...obj, tone: 'stack' }
const bufNew: HeapItem = { ...buf, tone: 'stack' }
const main3 = [who, obj, bufGone]

const wObj: HeapItem = { id: 'obj', label: 'obj { n: 1 }', tone: 'micro' }
const wBuf: HeapItem = { id: 'buf', label: 'buf · 1024 B', tone: 'micro' }
const wObj99: HeapItem = { id: 'obj', label: 'obj { n: 99 }', tone: 'neutral' }
const wBufIdle: HeapItem = { ...wBuf, tone: 'neutral' }
const wHeap = [wObj99, wBufIdle]

const msg: Message = { id: 'msg', label: 'msg', dir: 'in' }
const reply: Message = { id: 'reply', label: 'reply', dir: 'out' }

export const steps: Step[] = [
  {
    title: 'One thread so far',
    caption:
      'Like any Node program: one thread running one V8 isolate, with one heap and one event loop. Everything below lives in that heap.',
    line: 1,
    main: script,
    mainHeap: [],
    workerHeap: [],
    msgs: [],
    timer: false,
    mainLoop: false,
    workerLoop: false,
    out: [],
    focus: ['main'],
  },
  {
    title: 'A global on the main side',
    caption: 'globalThis.who is a property of the main isolate’s global object. Remember it: the worker will look for it.',
    line: 3,
    main: script,
    mainHeap: [{ ...who, tone: 'stack' }],
    workerHeap: [],
    msgs: [],
    timer: false,
    mainLoop: false,
    workerLoop: false,
    out: [],
    focus: ['mainHeap'],
  },
  {
    title: 'new Worker starts a thread',
    caption:
      'A real OS thread with its own V8 isolate, its own heap and its own event loop. With eval: true the string is its code. Booting takes a few ms; main does not wait.',
    line: 5,
    main: script,
    worker: { label: 'booting', tone: 'webapi' },
    mainHeap: [who],
    workerHeap: [],
    msgs: [],
    timer: false,
    mainLoop: false,
    workerLoop: false,
    out: [],
    focus: ['worker'],
  },
  {
    title: 'An object and a buffer',
    caption: 'obj is an ordinary object. buf is an ArrayBuffer: 1024 bytes of raw memory owned by the main thread.',
    line: 19,
    main: script,
    worker: { label: 'booting', tone: 'webapi' },
    mainHeap: [who, objNew, bufNew],
    workerHeap: [],
    msgs: [],
    timer: false,
    mainLoop: false,
    workerLoop: false,
    out: [],
    focus: ['mainHeap'],
  },
  {
    title: 'postMessage: copy one, move one',
    caption:
      'The structured clone algorithm copies obj into the message right now. buf is in the transfer list, so its memory is moved instead: main’s ArrayBuffer is left detached, 0 bytes long.',
    line: 20,
    main: script,
    worker: { label: 'booting', tone: 'webapi' },
    mainHeap: main3,
    workerHeap: [],
    msgs: [msg],
    timer: false,
    mainLoop: false,
    workerLoop: false,
    out: [],
    focus: ['mainHeap', 'port'],
  },
  {
    title: 'The sender’s buffer is empty',
    caption: 'buf.byteLength is 0 straight after postMessage. Reading it gives nothing; the bytes now belong to the message.',
    line: 21,
    main: script,
    worker: { label: 'booting', tone: 'webapi' },
    mainHeap: main3,
    workerHeap: [],
    msgs: [msg],
    timer: false,
    mainLoop: false,
    workerLoop: false,
    out: O.slice(0, 1),
    focus: ['main'],
  },
  {
    title: 'A 50 ms timer on main',
    caption: 'This timer belongs to the main thread’s loop. It will tell us whether main stays free while the worker works.',
    line: 23,
    main: script,
    worker: { label: 'booting', tone: 'webapi' },
    mainHeap: main3,
    workerHeap: [],
    msgs: [msg],
    timer: true,
    mainLoop: false,
    workerLoop: false,
    out: O.slice(0, 1),
    focus: ['main'],
  },
  {
    title: 'Main script done',
    caption:
      'The message listener is registered and the script ends. The main thread is idle; its loop turns, waiting for the timer and for messages.',
    line: 25,
    main: idle,
    worker: { label: 'booting', tone: 'webapi' },
    mainHeap: main3,
    workerHeap: [],
    msgs: [msg],
    timer: true,
    mainLoop: true,
    workerLoop: false,
    out: O.slice(0, 1),
  },
  {
    title: 'The worker gets its copy',
    caption:
      'Once booted, the worker’s own loop delivers the message. Its heap gets a fresh obj built from the copy, and the 1024 bytes of buf, now owned by this thread.',
    line: 7,
    main: idle,
    worker: { label: 'on message', tone: 'webapi' },
    mainHeap: main3,
    workerHeap: [wObj, wBuf],
    msgs: [],
    timer: true,
    mainLoop: true,
    workerLoop: true,
    out: O.slice(0, 1),
    focus: ['workerHeap'],
  },
  {
    title: 'Mutating the copy',
    caption: 'obj.n = 99 changes the worker’s object only. The two heaps share nothing, so main’s obj still says n: 1.',
    line: 8,
    main: idle,
    worker: { label: 'on message', tone: 'webapi' },
    mainHeap: main3,
    workerHeap: [{ ...wObj99, tone: 'webapi' }, wBufIdle],
    msgs: [],
    timer: true,
    mainLoop: true,
    workerLoop: true,
    out: O.slice(0, 1),
    focus: ['workerHeap'],
  },
  {
    title: 'The worker computes',
    caption:
      'Half a billion additions, roughly 400 ms of CPU. The worker’s thread is fully busy; the main thread runs on another core and is untouched.',
    line: 10,
    main: idle,
    worker: { label: 'for 5e8…', tone: 'webapi' },
    mainHeap: main3,
    workerHeap: wHeap,
    msgs: [],
    timer: true,
    mainLoop: true,
    workerLoop: false,
    out: O.slice(0, 1),
    focus: ['worker'],
  },
  {
    title: 'Main stays responsive',
    caption:
      'At ~50 ms the timer fires on time while the worker is still deep in its loop. Had that loop run on main, this line would wait ~400 ms.',
    line: 23,
    main: { label: 'timer cb', tone: 'stack' },
    worker: { label: 'for 5e8…', tone: 'webapi' },
    mainHeap: main3,
    workerHeap: wHeap,
    msgs: [],
    timer: false,
    mainLoop: false,
    workerLoop: false,
    out: O.slice(0, 2),
    focus: ['main'],
  },
  {
    title: 'The worker replies',
    caption:
      'Another structured clone, the other way. typeof who is "undefined": the worker has its own global object. bytes is 1024 because the buffer really moved.',
    line: 11,
    main: idle,
    worker: { label: 'idle', tone: 'neutral' },
    mainHeap: main3,
    workerHeap: wHeap,
    msgs: [reply],
    timer: false,
    mainLoop: true,
    workerLoop: true,
    out: O.slice(0, 2),
    focus: ['port'],
  },
  {
    title: 'Main receives the reply',
    caption: 'The main loop runs the message listener with a new object cloned from the reply.',
    line: 26,
    main: { label: 'on message', tone: 'stack' },
    worker: { label: 'idle', tone: 'neutral' },
    mainHeap: [...main3, { id: 'reply', label: 'reply { … }', tone: 'micro' }],
    workerHeap: wHeap,
    msgs: [],
    timer: false,
    mainLoop: false,
    workerLoop: true,
    out: O.slice(0, 3),
    focus: ['main', 'mainHeap'],
  },
  {
    title: 'The original never changed',
    caption: 'main obj.n is still 1. postMessage never shares an object; it hands over a copy, or moves memory you list in transferList.',
    line: 27,
    main: { label: 'on message', tone: 'stack' },
    worker: { label: 'idle', tone: 'neutral' },
    mainHeap: [who, { ...obj, tone: 'stack' }, bufGone, { id: 'reply', label: 'reply { … }', tone: 'neutral' }],
    workerHeap: wHeap,
    msgs: [],
    timer: false,
    mainLoop: false,
    workerLoop: true,
    out: O,
    focus: ['mainHeap'],
  },
  {
    title: 'terminate() and exit',
    caption:
      'terminate() stops the worker’s thread and frees its isolate and heap. Without it the worker’s open port would keep the process alive. Now nothing is left, so Node exits.',
    line: 28,
    main: idle,
    mainHeap: [who, obj, bufGone, { id: 'reply', label: 'reply { … }', tone: 'neutral' }],
    workerHeap: [],
    msgs: [],
    timer: false,
    mainLoop: false,
    workerLoop: false,
    out: O,
    focus: ['worker'],
  },
]
