import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node cpu-profiles.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/cpu-profiles`).
 * The profile is real: node:inspector's Profiler, sampling every 0.1 ms (1,500–1,600 samples a run). The sample
 * rounds each share to the nearest 10% so the output is stable; across 15 runs on Node 26.15 the raw shares were
 * sortRows self 9–12% / total 69–73, byName 57–62, render self 1–2 / total 18–21, escape 17–20, parse 6–8. handle
 * (not printed) had a total of 96–98%. byName is called 19,121 times per sort. With 100 iterations instead of 300
 * (~600 samples) escape sometimes fell under 15% and printed ~10%. Block widths in the flame graph use the raw
 * shares, except parse, drawn at its rounded 10% so its label fits; the twelve sample stacks are illustrative, in
 * the same proportions.
 */
export const code = `const { Session } = require('inspector/promises')

const parse = (text) => JSON.parse(text)
const byName = (a, b) =>
  a.name.localeCompare(b.name)
const sortRows = (rows) => rows.sort(byName)
const escape = (t) => t.replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;')
function render(rows) {
  let html = ''
  for (const r of rows) html += escape(r.name)
  return html
}
const handle = (t) => render(sortRows(parse(t)))
const body = JSON.stringify(Array.from(
  { length: 2000 }, (_, i) => ({ id: i, ok: true,
    name: \`item <\${(i * 7919) % 2000}> & co\` })))

async function main() {
  const s = new Session()
  s.connect()
  await s.post('Profiler.enable')
  await s.post('Profiler.setSamplingInterval',
    { interval: 100 })
  await s.post('Profiler.start')
  for (let i = 0; i < 300; i++) handle(body)
  const { profile } = await s.post('Profiler.stop')

  // Each sample is one stack. self: fn is on top.
  // total: fn is anywhere on it.
  const { nodes, samples } = profile
  const at = new Map(nodes.map((n) => [n.id, n]))
  const up = new Map(nodes.flatMap((n) =>
    (n.children ?? []).map((c) => [c, n])))
  const self = {}, total = {}
  const add = (o, f) => (o[f] = (o[f] ?? 0) + 1)
  for (const id of samples) {
    const seen = new Set()
    for (let n = at.get(id); n; n = up.get(n.id)) {
      seen.add(n.callFrame.functionName)
    }
    add(self, at.get(id).callFrame.functionName)
    seen.forEach((f) => add(total, f))
  }
  const pct = (x = 0) => '~' +
    Math.round((10 * x) / samples.length) * 10 + '%'
  const fns = 'sortRows byName render escape parse'
  for (const f of fns.split(' ')) {
    console.log(f, 'self', pct(self[f]),
      'total', pct(total[f]))
  }
}
main()`

export interface FlameBlock {
  /** Function name: also the block's id. */
  fn: string
  /** Left edge and width in floor units: 11 units = 100% of samples. */
  x: number
  w: number
  /** 0 = bottom of the stack. */
  level: number
  /** idle: in the graph · focus: being read now · hot: most self time · dim: not part of this step */
  state: 'idle' | 'focus' | 'hot' | 'dim'
}

export interface Sample {
  id: string
  /** Bottom frame first. */
  stack: string[]
}

export interface Step extends BaseStep {
  samples: Sample[]
  flame: FlameBlock[]
}

// Twelve samples in the measured proportions: byName 7, escape 2 (under render), parse 1, sortRows itself 1,
// render itself 1 (rounded up from ~2%).
const ALL: Sample[] = [
  ['handle', 'sortRows', 'byName'],
  ['handle', 'render', 'escape'],
  ['handle', 'sortRows', 'byName'],
  ['handle', 'parse'],
  ['handle', 'sortRows', 'byName'],
  ['handle', 'sortRows'],
  ['handle', 'render', 'escape'],
  ['handle', 'sortRows', 'byName'],
  ['handle', 'sortRows', 'byName'],
  ['handle', 'render'],
  ['handle', 'sortRows', 'byName'],
  ['handle', 'sortRows', 'byName'],
].map((stack, i) => ({ id: `s${i}`, stack }))

const GRAPH: Omit<FlameBlock, 'state'>[] = [
  { fn: 'handle', x: 0.5, w: 10.75, level: 0 },
  { fn: 'parse', x: 0.5, w: 1.1, level: 1 },
  { fn: 'sortRows', x: 1.6, w: 7.6, level: 1 },
  { fn: 'render', x: 9.2, w: 2.05, level: 1 },
  { fn: 'byName', x: 1.6, w: 6.6, level: 2 },
  { fn: 'escape', x: 9.2, w: 1.95, level: 2 },
]
const graph = (states: Record<string, FlameBlock['state']> = {}): FlameBlock[] =>
  GRAPH.map((b) => ({ ...b, state: states[b.fn] ?? 'idle' }))
const dimAll = (keep: Record<string, FlameBlock['state']>) =>
  graph(Object.fromEntries(GRAPH.map((b) => [b.fn, keep[b.fn] ?? 'dim'])))

const OUT = [
  'sortRows self ~10% total ~70%',
  'byName self ~60% total ~60%',
  'render self ~0% total ~20%',
  'escape self ~20% total ~20%',
  'parse self ~10% total ~10%',
]

export const steps: Step[] = [
  {
    title: 'Which part is slow?',
    caption:
      'handle parses a request body, sorts 2,000 rows by name and renders them as escaped HTML. Each step is one helper. Guessing which one is slow is how people optimise the wrong thing.',
    line: 14,
    samples: [],
    flame: [],
    out: [],
  },
  {
    title: 'The profiler takes samples',
    caption:
      'Profiler.start makes V8 stop the program every 0.1 ms and write down the stack at that instant. One sample is one stack: here handle, called sortRows, called byName.',
    line: 25,
    samples: ALL.slice(0, 1),
    flame: [],
    out: [],
  },
  {
    title: 'Many samples, no timings',
    caption:
      'While handle runs 300 times, about 1,500 samples pile up. No function is timed: a function that runs longer is simply on the stack in more samples.',
    line: 26,
    samples: ALL,
    flame: [],
    out: [],
  },
  {
    title: 'Merge them into a flame graph',
    caption:
      'Merge identical frames and stand them side by side: each block’s width is the share of samples it appears in. handle is under almost every one, so it is almost the whole width.',
    line: 39,
    samples: [],
    flame: graph({ handle: 'focus' }),
    out: [],
  },
  {
    title: 'Total time and self time',
    caption:
      'A block’s width is its total time: the function, plus everything it called. Its self time is the part of its top edge with nothing standing on it: samples where it was the frame running.',
    line: 42,
    samples: [],
    flame: graph(),
    out: [],
  },
  {
    title: 'sortRows: wide, but not busy',
    caption:
      'sortRows is in about 70% of samples, but byName covers most of it. Only about 10% is its own: the sort algorithm itself. Making sortRows faster means making byName faster.',
    line: 49,
    samples: [],
    flame: dimAll({ handle: 'idle', sortRows: 'focus', byName: 'idle' }),
    out: OUT.slice(0, 1),
  },
  {
    title: 'byName: the widest plateau',
    caption:
      'byName has nothing on top: all of its ~60% is self time. It is the comparator, called about 19,000 times per sort, and each call asks localeCompare to look up locale rules. This is the hot spot.',
    line: 49,
    samples: [],
    flame: dimAll({ handle: 'idle', sortRows: 'idle', byName: 'hot' }),
    out: OUT.slice(0, 2),
  },
  {
    title: 'render passes the work on',
    caption:
      'render is about 20% wide, but its own share rounds to 0%. Almost all of its time is in escape, standing on top of it.',
    line: 49,
    samples: [],
    flame: dimAll({ handle: 'idle', render: 'focus', escape: 'idle' }),
    out: OUT.slice(0, 3),
  },
  {
    title: 'escape and parse',
    caption:
      'escape is the second plateau at ~20%: three replaceAll calls per name. parse is ~10%, all of it JSON.parse. Built-ins do not get blocks of their own here; their time counts as the caller’s self time.',
    line: 49,
    samples: [],
    flame: dimAll({ handle: 'idle', render: 'idle', escape: 'focus', parse: 'focus' }),
    out: OUT,
  },
  {
    title: 'Read the plateaus',
    caption:
      'Look for wide blocks with nothing on top. byName is 60% of the time; halve it and the request gets about 40% faster. A perfect escape would save at most a fifth.',
    samples: [],
    flame: graph({ byName: 'hot' }),
    out: OUT,
  },
]
