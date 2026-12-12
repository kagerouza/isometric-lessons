import type { BaseStep } from '../../../components/LessonPlayer'

/** EventEmitter internals. Run with Node 20.11 (`node event-emitter.js`); output copied verbatim. */
export const code = `const EventEmitter = require('node:events');
const bus = new EventEmitter();

bus.on('job', n => console.log('A', n));
bus.prependListener('job', n => console.log('P', n));
bus.once('job', n => {
  console.log('O', n);
  bus.on('job', () => console.log('late'));
});

console.log('before emit');
bus.emit('job', 1);
console.log('after emit');
bus.emit('job', 2);

try {
  bus.emit('error', new Error('boom'));
} catch (err) {
  console.log('thrown:', err.message);
}`

export interface Listener {
  id: 'P' | 'A' | 'O' | 'late'
  label: string
}

/** wait: still ahead in this emit's loop · run: being called now · done: already called */
export type CallState = 'wait' | 'run' | 'done'

export interface Frame {
  id: string
  label: string
}

export interface Step extends BaseStep {
  stack: Frame[]
  /** bus._events.job: the live listener array. */
  live: Listener[]
  /** The array emit copied and is looping over (one per emit call, `n` keeps them apart). */
  copy?: { n: number; items: Listener[]; state: CallState[] }
  /** emit('error') found no listener and threw. */
  thrown?: boolean
  arrow?: { from: 'stack' | 'live' | 'copy'; to: 'stack' | 'live' | 'copy'; index?: number }
}

const P: Listener = { id: 'P', label: 'P' }
const A: Listener = { id: 'A', label: 'A' }
const O: Listener = { id: 'O', label: 'once O' }
const L: Listener = { id: 'late', label: 'late' }

const main: Frame = { id: 'main', label: 'main' }
const emit1: Frame = { id: 'emit1', label: "emit('job', 1)" }

const B = 'before emit'
const AF = 'after emit'

export const steps: Step[] = [
  {
    title: 'An emitter is a map of arrays',
    caption: 'new EventEmitter() gives an object whose _events maps each event name to its listeners. Nothing is registered yet.',
    line: 2,
    stack: [main],
    live: [],
    out: [],
  },
  {
    title: 'on appends',
    caption: "bus.on('job', …) pushes the function onto the end of the 'job' list. It doesn't call anything.",
    line: 4,
    stack: [main],
    live: [A],
    out: [],
    arrow: { from: 'stack', to: 'live', index: 0 },
  },
  {
    title: 'prependListener goes first',
    caption: 'prependListener puts P at the front. Order in the array is call order, so P will run before A.',
    line: 5,
    stack: [main],
    live: [P, A],
    out: [],
    arrow: { from: 'stack', to: 'live', index: 0 },
  },
  {
    title: 'once stores a wrapper',
    caption: "once doesn't store O itself. It stores a small wrapper that will remove itself from the array and then call O.",
    line: 6,
    stack: [main],
    live: [P, A, O],
    out: [],
    arrow: { from: 'stack', to: 'live', index: 2 },
  },
  {
    title: 'Registering ran nothing',
    caption: 'Three listeners are stored and none has run. before emit prints first.',
    line: 11,
    stack: [main],
    live: [P, A, O],
    out: [B],
  },
  {
    title: 'emit copies the array',
    caption:
      "emit('job', 1) looks up the list and takes a copy. It loops over the copy, so listeners added or removed during this emit can't change who gets called now.",
    line: 12,
    stack: [main, emit1],
    live: [P, A, O],
    copy: { n: 1, items: [P, A, O], state: ['wait', 'wait', 'wait'] },
    out: [B],
    arrow: { from: 'live', to: 'copy' },
  },
  {
    title: 'P runs, synchronously',
    caption: 'emit calls the first listener directly, on the same stack. No queue, no tick: P prints before emit moves on.',
    line: 5,
    stack: [main, emit1, { id: 'P', label: 'P' }],
    live: [P, A, O],
    copy: { n: 1, items: [P, A, O], state: ['run', 'wait', 'wait'] },
    out: [B, 'P 1'],
    arrow: { from: 'copy', to: 'stack', index: 0 },
  },
  {
    title: 'A runs',
    caption: 'Next in the copy. Same stack, same emit call.',
    line: 4,
    stack: [main, emit1, { id: 'A', label: 'A' }],
    live: [P, A, O],
    copy: { n: 1, items: [P, A, O], state: ['done', 'run', 'wait'] },
    out: [B, 'P 1', 'A 1'],
    arrow: { from: 'copy', to: 'stack', index: 1 },
  },
  {
    title: 'once removes itself, then calls O',
    caption: 'The wrapper takes itself out of the live array first, then calls O. Even if O emits job again, it will not run twice.',
    line: 7,
    stack: [main, emit1, { id: 'O', label: 'O (once)' }],
    live: [P, A],
    copy: { n: 1, items: [P, A, O], state: ['done', 'done', 'run'] },
    out: [B, 'P 1', 'A 1', 'O 1'],
    arrow: { from: 'copy', to: 'stack', index: 2 },
  },
  {
    title: 'A listener added mid-emit',
    caption: "O registers late. It lands in the live array, but emit is looping over its copy, which ends at O. late won't run in this emit.",
    line: 8,
    stack: [main, emit1, { id: 'O', label: 'O (once)' }],
    live: [P, A, L],
    copy: { n: 1, items: [P, A, O], state: ['done', 'done', 'run'] },
    out: [B, 'P 1', 'A 1', 'O 1'],
    arrow: { from: 'stack', to: 'live', index: 2 },
  },
  {
    title: 'emit returns',
    caption: 'Every listener has finished before emit returns (it returns true: someone was listening). Only now does after emit print.',
    line: 13,
    stack: [main],
    live: [P, A, L],
    out: [B, 'P 1', 'A 1', 'O 1', AF],
  },
  {
    title: 'The second emit',
    caption: 'A fresh copy of the live array: P, A, late. The once wrapper is gone, and late runs now.',
    line: 14,
    stack: [main, { id: 'emit2', label: "emit('job', 2)" }],
    live: [P, A, L],
    copy: { n: 2, items: [P, A, L], state: ['done', 'done', 'done'] },
    out: [B, 'P 1', 'A 1', 'O 1', AF, 'P 2', 'A 2', 'late'],
    arrow: { from: 'live', to: 'copy' },
  },
  {
    title: "'error' with no listener throws",
    caption:
      "emit('error') is special. With no 'error' listener, emit throws the Error you passed, right there in your call. Outside a try, that crashes the process.",
    line: 17,
    stack: [main, { id: 'emit3', label: "emit('error')" }],
    live: [P, A, L],
    thrown: true,
    out: [B, 'P 1', 'A 1', 'O 1', AF, 'P 2', 'A 2', 'late'],
  },
  {
    title: 'Caught synchronously',
    caption: 'Because emit is synchronous, a plain try/catch around it sees the throw. Final output: listeners in array order, each emit finished before the next line.',
    line: 19,
    stack: [main],
    live: [P, A, L],
    out: [B, 'P 1', 'A 1', 'O 1', AF, 'P 2', 'A 2', 'late', 'thrown: boom'],
  },
]
