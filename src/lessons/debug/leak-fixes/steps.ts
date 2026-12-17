import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node leak-fixes.mjs`, or `node scripts/check-web-lesson.mjs src/lessons/debug/leak-fixes`).
 * Output copied verbatim and identical over three runs. gc() comes from v8.setFlagsFromString('--expose-gc') and
 * vm.runInNewContext('gc'), so no command-line flag is needed. alive() waits a turn before and after gc() because a
 * WeakRef keeps its target alive until the current job ends.
 * unmount() is a separate function on purpose: run inline at the top level, the for…of temporaries stay in the
 * suspended module frame across the await and keep the listener alive (checked: 'view: alive 0').
 */
export const code = `import v8 from 'node:v8'
import vm from 'node:vm'
import { EventEmitter } from 'node:events'
v8.setFlagsFromString('--expose-gc')
const gc = vm.runInNewContext('gc')
const tick = () => new Promise(setImmediate)
async function alive(ref) {
  await tick(); gc(); await tick()
  return ref.deref() ? 'alive' : 'collected'
}
// 1. A cache keyed by objects
const strong = new Map(), weak = new WeakMap()
let a = { id: 'a' }, b = { id: 'b' }
strong.set(a, 'meta'); weak.set(b, 'meta')
const ra = new WeakRef(a), rb = new WeakRef(b)
a = b = null
console.log('Map key:', await alive(ra))
console.log('WeakMap key:', await alive(rb))
// 2. A listener on a long-lived emitter
const bus = new EventEmitter()
const cleanups = []
function mount() {
  const view = { rows: [] }
  const onTick = () => view.rows
  bus.on('tick', onTick)
  cleanups.push(() => bus.off('tick', onTick))
  return new WeakRef(view)
}
function unmount() {
  for (const off of cleanups.splice(0)) off()
}
const rv = mount()
const n = () => bus.listenerCount('tick')
console.log('view:', await alive(rv), n())
unmount()
console.log('view:', await alive(rv), n())
// 3. A timer that is never cleared
function poll() {
  const data = { rows: [] }
  const id = setInterval(() => data.rows, 1000)
  return [new WeakRef(data), id]
}
const [rd, id] = poll()
console.log('poll:', await alive(rd))
clearInterval(id)
console.log('poll:', await alive(rd))`

/** The three leaks, one lane each. */
export type Lane = 'cache' | 'listener' | 'timer'

export type NodeId = 'map' | 'weakmap' | 'a' | 'b' | 'bus' | 'onTick' | 'view' | 'timers' | 'cb' | 'data'

export interface HeapNode {
  id: NodeId
  label: string
  /**
   * root: a GC root or long-lived holder · alive: in memory and reachable · focus: created or changed this step ·
   * leak: still alive after gc although the program is done with it · loose: unreachable, not collected yet ·
   * freed: collected by this step's gc.
   */
  state: 'root' | 'alive' | 'focus' | 'leak' | 'loose' | 'freed'
}

export interface Edge {
  from: NodeId
  to: NodeId
  /** weak: does not keep the target alive (WeakMap). */
  weak?: boolean
  /** On the retainer path that keeps a leak alive. */
  path?: boolean
}

export interface Step extends BaseStep {
  nodes: HeapNode[]
  edges: Edge[]
  /** The lane this step is about. */
  lane?: Lane
  /** gc() ran in this step. */
  gc?: boolean
}

const n = (id: NodeId, label: string, state: HeapNode['state']): HeapNode => ({ id, label, state })
const OUT = [
  'Map key: alive',
  'WeakMap key: collected',
  'view: alive 1',
  'view: collected 0',
  'poll: alive',
  'poll: collected',
]
const CACHE_ROOTS = [n('map', 'Map', 'root'), n('weakmap', 'WeakMap', 'root')]
const LEAK_A = [...CACHE_ROOTS, n('a', 'key a', 'leak')]
const LEAK_A_EDGE: Edge[] = [{ from: 'map', to: 'a', path: true }]

export const steps: Step[] = [
  {
    title: 'Two caches, one key each',
    caption:
      'The Map holds key a with a normal, strong reference. The WeakMap holds key b weakly: its entry only lives while something else keeps b alive. The variables a and b still point at both.',
    line: 14,
    lane: 'cache',
    nodes: [...CACHE_ROOTS, n('a', 'key a', 'focus'), n('b', 'key b', 'focus')],
    edges: [
      { from: 'map', to: 'a' },
      { from: 'weakmap', to: 'b', weak: true },
    ],
    out: [],
  },
  {
    title: 'The program lets go',
    caption:
      'a = b = null drops the variables. The program is done with both objects, so the only thing still pointing at them is a cache.',
    line: 16,
    lane: 'cache',
    nodes: [...CACHE_ROOTS, n('a', 'key a', 'alive'), n('b', 'key b', 'alive')],
    edges: [
      { from: 'map', to: 'a' },
      { from: 'weakmap', to: 'b', weak: true },
    ],
    out: [],
  },
  {
    title: 'A Map keeps its keys',
    caption:
      'gc() runs. From the Map, the collector can still reach a, so a stays. That is the leak: a cache entry nobody will read again, kept forever.',
    line: 17,
    lane: 'cache',
    gc: true,
    nodes: [...LEAK_A, n('b', 'key b', 'alive')],
    edges: [...LEAK_A_EDGE, { from: 'weakmap', to: 'b', weak: true }],
    out: OUT.slice(0, 1),
  },
  {
    title: 'A WeakMap lets its keys go',
    caption:
      'A weak reference does not count. Nothing strong reaches b, so it is collected and its WeakMap entry goes with it. The WeakRef now returns undefined.',
    line: 18,
    lane: 'cache',
    gc: true,
    nodes: [...LEAK_A, n('b', 'key b', 'freed')],
    edges: LEAK_A_EDGE,
    out: OUT.slice(0, 2),
  },
  {
    title: 'mount() subscribes a view',
    caption:
      'mount creates a view and an onTick listener that reads it, and puts onTick on the long-lived bus. The bus now reaches the view through the listener’s closure.',
    line: 32,
    lane: 'listener',
    nodes: [...LEAK_A, n('bus', 'bus', 'root'), n('onTick', 'onTick', 'focus'), n('view', 'view', 'focus')],
    edges: [...LEAK_A_EDGE, { from: 'bus', to: 'onTick' }, { from: 'onTick', to: 'view' }],
    out: OUT.slice(0, 2),
  },
  {
    title: 'The retainer path',
    caption:
      'mount has returned and nothing else holds the view, yet gc keeps it: bus → onTick → view. In a heap snapshot, this chain is what the Retainers panel shows.',
    line: 34,
    lane: 'listener',
    gc: true,
    nodes: [...LEAK_A, n('bus', 'bus', 'root'), n('onTick', 'onTick', 'leak'), n('view', 'view', 'leak')],
    edges: [
      ...LEAK_A_EDGE,
      { from: 'bus', to: 'onTick', path: true },
      { from: 'onTick', to: 'view', path: true },
    ],
    out: OUT.slice(0, 3),
  },
  {
    title: 'unmount() cuts the first link',
    caption:
      'unmount runs the cleanup mount registered: bus.off removes onTick. Only the edge from the bus is cut, and that is enough: nothing reaches onTick or the view now.',
    line: 35,
    lane: 'listener',
    nodes: [...LEAK_A, n('bus', 'bus', 'root'), n('onTick', 'onTick', 'loose'), n('view', 'view', 'loose')],
    edges: [...LEAK_A_EDGE, { from: 'onTick', to: 'view' }],
    out: OUT.slice(0, 3),
  },
  {
    title: 'Prove it: collected, 0 listeners',
    caption:
      'The same check as before now says collected, and the bus has 0 tick listeners. A fix is proved by the measurement that showed the leak, not by reading the diff.',
    line: 36,
    lane: 'listener',
    gc: true,
    nodes: [...LEAK_A, n('bus', 'bus', 'root'), n('onTick', 'onTick', 'freed'), n('view', 'view', 'freed')],
    edges: LEAK_A_EDGE,
    out: OUT.slice(0, 4),
  },
  {
    title: 'setInterval holds its callback',
    caption:
      'poll starts an interval whose callback reads data. Node’s timer list keeps an active interval, the interval keeps its callback, and the callback’s closure keeps data.',
    line: 43,
    lane: 'timer',
    nodes: [...LEAK_A, n('bus', 'bus', 'root'), n('timers', 'timers', 'root'), n('cb', 'interval cb', 'focus'), n('data', 'data', 'focus')],
    edges: [...LEAK_A_EDGE, { from: 'timers', to: 'cb' }, { from: 'cb', to: 'data' }],
    out: OUT.slice(0, 4),
  },
  {
    title: 'An interval never ends by itself',
    caption:
      'gc keeps data: timers → interval cb → data. Unlike a timeout, an interval is never done, so whatever its callback can reach stays until someone calls clearInterval.',
    line: 44,
    lane: 'timer',
    gc: true,
    nodes: [...LEAK_A, n('bus', 'bus', 'root'), n('timers', 'timers', 'root'), n('cb', 'interval cb', 'leak'), n('data', 'data', 'leak')],
    edges: [...LEAK_A_EDGE, { from: 'timers', to: 'cb', path: true }, { from: 'cb', to: 'data', path: true }],
    out: OUT.slice(0, 5),
  },
  {
    title: 'clearInterval cuts the link',
    caption:
      'clearInterval removes the interval from the timer list. The callback and data are now unreachable, waiting for the next collection.',
    line: 45,
    lane: 'timer',
    nodes: [...LEAK_A, n('bus', 'bus', 'root'), n('timers', 'timers', 'root'), n('cb', 'interval cb', 'loose'), n('data', 'data', 'loose')],
    edges: [...LEAK_A_EDGE, { from: 'cb', to: 'data' }],
    out: OUT.slice(0, 5),
  },
  {
    title: 'Prove it again',
    caption: 'gc runs and data is collected. Same measurement, opposite answer: that is the proof the fix works.',
    line: 46,
    lane: 'timer',
    gc: true,
    nodes: [...LEAK_A, n('bus', 'bus', 'root'), n('timers', 'timers', 'root'), n('cb', 'interval cb', 'freed'), n('data', 'data', 'freed')],
    edges: LEAK_A_EDGE,
    out: OUT,
  },
  {
    title: 'Every fix cuts one edge',
    caption:
      'A leak is a path from a root to something you are done with. Find the path, cut its first link you own (a weak key, off(), clearInterval), then measure again. Key a is still leaking.',
    lane: 'cache',
    nodes: [...LEAK_A, n('bus', 'bus', 'root'), n('timers', 'timers', 'root')],
    edges: LEAK_A_EDGE,
    out: OUT,
  },
]
