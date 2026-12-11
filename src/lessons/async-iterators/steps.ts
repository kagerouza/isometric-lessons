import type { BaseStep } from '../../components/LessonPlayer'

/**
 * for await over an async generator, as data.
 * Verified in Node 20 (stable over repeated runs):
 *   loop started · got he at 100 · got ll at 200 · cleanup · after loop
 */

export const code = `const t0 = Date.now();
const ms = () => Math.round((Date.now() - t0) / 100) * 100;
const sleep = (n) => new Promise((r) => setTimeout(r, n));

async function* chunks() {
  try {
    for (const c of ['he', 'll', 'o!']) {
      await sleep(100);
      yield c;
    }
  } finally {
    console.log('cleanup');
  }
}

(async () => {
  for await (const c of chunks()) {
    console.log('got', c, 'at', ms());
    if (c === 'll') break;
  }
  console.log('after loop');
})();
console.log('loop started');`

export type Zone = 'gen' | 'timer' | 'promise' | 'loop'

export interface Step extends BaseStep {
  /** The async generator's frame. */
  gen: { label: string; mode: 'idle' | 'running' | 'paused' | 'closed' }
  /** Chunks the source has not produced yet. */
  left: string[]
  /** A sleep() timer the host is holding. */
  timer?: { id: string; label: string }
  clock: string
  /** The promise the latest next() / return() call handed back. New id → a new promise. */
  promise?: { id: string; label: string; settled: boolean }
  /** The for await loop in the async IIFE. */
  loop: { label: string; running: boolean }
  focus?: Zone[]
  arrow?: { from: Zone; to: Zone }
}

const ALL = ['he', 'll', 'o!']
const OUT1 = ['loop started']
const OUT2 = [...OUT1, 'got he at 100']
const OUT3 = [...OUT2, 'got ll at 200']
const OUT4 = [...OUT3, 'cleanup']

export const steps: Step[] = [
  {
    title: 'for await gets an iterator',
    caption:
      'chunks() returns an async generator object without running any of its body. for await calls its [Symbol.asyncIterator](), which returns the same object.',
    line: 17,
    gen: { label: 'not started', mode: 'idle' },
    left: ALL,
    clock: 't = 0ms',
    loop: { label: 'for await', running: true },
    out: [],
    focus: ['gen', 'loop'],
  },
  {
    title: 'next() returns a promise',
    caption:
      'The loop calls next(). It cannot return { value, done } yet, so it returns a pending promise and starts the generator body right away.',
    line: 17,
    gen: { label: 'running', mode: 'running' },
    left: ALL,
    clock: 't = 0ms',
    promise: { id: 'n1', label: 'pending', settled: false },
    loop: { label: 'await next()', running: false },
    out: [],
    focus: ['gen', 'promise'],
    arrow: { from: 'loop', to: 'gen' },
  },
  {
    title: 'The generator awaits sleep',
    caption:
      'Inside the body, await sleep(100) hands a timer to the host and pauses the generator. The loop is paused too, waiting on the pending promise.',
    line: 8,
    gen: { label: 'awaiting', mode: 'paused' },
    left: ALL,
    timer: { id: 's1', label: 'sleep 100' },
    clock: 't = 0ms',
    promise: { id: 'n1', label: 'pending', settled: false },
    loop: { label: 'await next()', running: false },
    out: [],
    focus: ['timer'],
    arrow: { from: 'gen', to: 'timer' },
  },
  {
    title: 'The script carries on',
    caption: "Both async functions are paused, so control returns to the script. 'loop started' prints first, before any chunk exists.",
    line: 23,
    gen: { label: 'awaiting', mode: 'paused' },
    left: ALL,
    timer: { id: 's1', label: 'sleep 100' },
    clock: 't = 0ms',
    promise: { id: 'n1', label: 'pending', settled: false },
    loop: { label: 'await next()', running: false },
    out: OUT1,
  },
  {
    title: "t = 100: 'he' is yielded",
    caption:
      "The timer fires and the generator resumes. yield 'he' fulfils the pending promise with { value: 'he', done: false } and pauses the generator at the yield.",
    line: 9,
    gen: { label: 'at yield', mode: 'paused' },
    left: ['ll', 'o!'],
    clock: 't = 100ms',
    promise: { id: 'n1', label: "'he' · done: false", settled: true },
    loop: { label: 'await next()', running: false },
    out: OUT1,
    focus: ['gen', 'promise'],
    arrow: { from: 'gen', to: 'promise' },
  },
  {
    title: 'The loop body runs',
    caption: "for await resumes in a microtask, unpacks value into c and runs the body. 'got he at 100' prints.",
    line: 18,
    gen: { label: 'at yield', mode: 'paused' },
    left: ['ll', 'o!'],
    clock: 't = 100ms',
    promise: { id: 'n1', label: "'he' · done: false", settled: true },
    loop: { label: "c = 'he'", running: true },
    out: OUT2,
    focus: ['loop'],
    arrow: { from: 'promise', to: 'loop' },
  },
  {
    title: 'Next lap, next()',
    caption:
      'The body ends, so the loop calls next() again and gets a fresh pending promise. The generator resumes after its yield and starts another sleep.',
    line: 8,
    gen: { label: 'awaiting', mode: 'paused' },
    left: ['ll', 'o!'],
    timer: { id: 's2', label: 'sleep 100' },
    clock: 't = 100ms',
    promise: { id: 'n2', label: 'pending', settled: false },
    loop: { label: 'await next()', running: false },
    out: OUT2,
    focus: ['gen', 'timer'],
    arrow: { from: 'loop', to: 'gen' },
  },
  {
    title: "t = 200: 'll' is yielded",
    caption: "Another 100 ms later the timer fires and 'll' fulfils the second promise. The source only ever runs one step ahead of what was asked for.",
    line: 9,
    gen: { label: 'at yield', mode: 'paused' },
    left: ['o!'],
    clock: 't = 200ms',
    promise: { id: 'n2', label: "'ll' · done: false", settled: true },
    loop: { label: 'await next()', running: false },
    out: OUT2,
    focus: ['gen', 'promise'],
    arrow: { from: 'gen', to: 'promise' },
  },
  {
    title: "'got ll at 200'",
    caption: 'The loop wakes with c = ll and prints it. Each lap waited for one promise; nothing ran in parallel.',
    line: 18,
    gen: { label: 'at yield', mode: 'paused' },
    left: ['o!'],
    clock: 't = 200ms',
    promise: { id: 'n2', label: "'ll' · done: false", settled: true },
    loop: { label: "c = 'll'", running: true },
    out: OUT3,
    focus: ['loop'],
    arrow: { from: 'promise', to: 'loop' },
  },
  {
    title: 'break calls return()',
    caption:
      'Leaving the loop early makes for await call return() on the iterator and await its promise. The generator resumes at the yield as if it hit a return statement.',
    line: 19,
    gen: { label: 'returning', mode: 'running' },
    left: ['o!'],
    clock: 't = 200ms',
    promise: { id: 'n3', label: 'pending', settled: false },
    loop: { label: 'await return()', running: false },
    out: OUT3,
    focus: ['gen', 'promise'],
    arrow: { from: 'loop', to: 'gen' },
  },
  {
    title: 'finally runs',
    caption:
      "Returning from inside try runs the finally block: 'cleanup' prints. The generator is closed and return()'s promise fulfils with done: true.",
    line: 12,
    gen: { label: 'closed', mode: 'closed' },
    left: ['o!'],
    clock: 't = 200ms',
    promise: { id: 'n3', label: 'done: true', settled: true },
    loop: { label: 'await return()', running: false },
    out: OUT4,
    focus: ['gen', 'promise'],
    arrow: { from: 'gen', to: 'promise' },
  },
  {
    title: 'After the loop',
    caption: "Only now, with cleanup finished, does the code after the loop run. 'after loop' prints.",
    line: 21,
    gen: { label: 'closed', mode: 'closed' },
    left: ['o!'],
    clock: 't = 200ms',
    loop: { label: 'finished', running: true },
    out: [...OUT4, 'after loop'],
    focus: ['loop'],
    arrow: { from: 'promise', to: 'loop' },
  },
  {
    title: 'Done',
    caption:
      "'o!' was never produced and no third timer started. An async generator does work only when next() asks, and break shuts it down cleanly.",
    gen: { label: 'closed', mode: 'closed' },
    left: ['o!'],
    clock: 't = 200ms',
    loop: { label: 'finished', running: false },
    out: [...OUT4, 'after loop'],
  },
]
