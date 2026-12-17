import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node classic-leaks.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/classic-leaks`).
 * Output copied verbatim; identical over three runs. gc() comes from v8.setFlagsFromString('--expose-gc') plus
 * vm.runInNewContext('gc'), so no command-line flag is needed. A WeakRef keeps its target alive until the current
 * job ends, which is why check() awaits a task before calling gc().
 */
export const code = `const { EventEmitter } = require('events')
const wait = require('timers/promises').setTimeout
const v8 = require('v8'), vm = require('vm')
v8.setFlagsFromString('--expose-gc')
const gc = vm.runInNewContext('gc')

const bus = new EventEmitter()
const cache = new Map()
const later = []

// Hand a page to \`use\`, drop it, then ask the GC.
async function check(label, use) {
  let page = { rows: new Array(1e5).fill(0) }
  const ref = new WeakRef(page)
  use(page)
  page = null // the app is done with this page
  await wait()
  gc()
  console.log(label, ref.deref() ? 'kept' : 'freed')
}

;(async () => {
  await check('nothing:', (p) => p.rows.length)
  await check('listener:', (p) =>
    bus.on('tick', () => p.rows.length))
  await check('timer:', (p) =>
    setInterval(() => p.rows.length, 1e3).unref())
  await check('closure:', (p) =>
    later.push(() => p.rows.length))
  await check('cache:', (p) =>
    cache.set(\`/page/\${cache.size}\`, p))
  const n = bus.listenerCount('tick')
  console.log('listeners:', n, 'cache:', cache.size)
})()`

/** One column per call to check(). */
export type ColId = 'none' | 'listener' | 'timer' | 'closure' | 'cache'

export interface Col {
  /** new: just made, check() still holds it · held: dropped by check(), still held by the column's holder. */
  page?: 'new' | 'held'
  /** What the WeakRef reported after gc(). */
  result?: 'kept' | 'freed'
}

export interface Step extends BaseStep {
  cols: Partial<Record<ColId, Col>>
  /** The column this step is about. */
  focus?: ColId
  /** Light every holder (the recap). */
  holders?: boolean
}

const OUT = [
  'nothing: freed',
  'listener: kept',
  'timer: kept',
  'closure: kept',
  'cache: kept',
  'listeners: 1 cache: 1',
]
const kept: Col = { page: 'held', result: 'kept' }

export const steps: Step[] = [
  {
    title: 'A page to watch',
    caption:
      'check() makes a big page object and a WeakRef that watches it without holding it. It hands the page to use, then drops its own reference.',
    line: 13,
    focus: 'none',
    cols: { none: { page: 'new' } },
    out: [],
  },
  {
    title: 'Nobody holds it: freed',
    caption:
      'The first use only reads the page and keeps nothing. After one task, gc() runs, the WeakRef comes back empty, and check() prints freed. This is the healthy case.',
    line: 19,
    focus: 'none',
    cols: { none: { result: 'freed' } },
    out: OUT.slice(0, 1),
  },
  {
    title: 'A listener closes over the page',
    caption:
      'The arrow function uses p, so it keeps the page alive. bus.on stores the function in the emitter\u2019s listener list, and bus lives for the whole app.',
    line: 25,
    focus: 'listener',
    cols: { none: { result: 'freed' }, listener: { page: 'new' } },
    out: OUT.slice(0, 1),
  },
  {
    title: 'Listener: kept',
    caption:
      'check() dropped its reference, but the chain bus \u2192 listener \u2192 page still reaches the page from a root. Without bus.off, every mount adds one more.',
    line: 19,
    focus: 'listener',
    cols: { none: { result: 'freed' }, listener: kept },
    out: OUT.slice(0, 2),
  },
  {
    title: 'An interval never lets go',
    caption:
      'Node keeps every active timer and its callback until it is cleared. unref() only lets the process exit; the page stays reachable through the timer list.',
    line: 27,
    focus: 'timer',
    cols: { none: { result: 'freed' }, listener: kept, timer: kept },
    out: OUT.slice(0, 3),
  },
  {
    title: 'A stored closure keeps all of p',
    caption:
      'The callback needs one number, rows.length, but it closes over the whole page. Pushed into a long-lived array, it holds 100,000 rows to answer that.',
    line: 29,
    focus: 'closure',
    cols: { none: { result: 'freed' }, listener: kept, timer: kept, closure: kept },
    out: OUT.slice(0, 4),
  },
  {
    title: 'A cache with no limit',
    caption:
      'Each page goes into a Map under a new key and nothing ever removes it. A cache without a size limit or an expiry is a leak with a good name.',
    line: 31,
    focus: 'cache',
    cols: { none: { result: 'freed' }, listener: kept, timer: kept, closure: kept, cache: kept },
    out: OUT.slice(0, 5),
  },
  {
    title: 'Counts are cheap evidence',
    caption:
      'listenerCount and cache.size are numbers you can log or export. If they rise with traffic and never fall, you have found the leak before taking any snapshot.',
    line: 33,
    focus: 'cache',
    cols: { none: { result: 'freed' }, listener: kept, timer: kept, closure: kept, cache: kept },
    out: OUT,
  },
  {
    title: 'Four holders, one shape',
    caption:
      'Every leak here is a long-lived object (an emitter, the timer list, an array, a Map) pointing at a short-lived one. Find the holder, and remove the pointer when the work ends.',
    holders: true,
    cols: { none: { result: 'freed' }, listener: kept, timer: kept, closure: kept, cache: kept },
    out: OUT,
  },
]
