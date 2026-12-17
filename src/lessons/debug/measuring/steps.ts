import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real Node 26.15 (`node measuring.js`, or `node scripts/check-web-lesson.mjs src/lessons/debug/measuring`).
 * The sample prints verdicts, not milliseconds, so the output is the same on every machine. Behind them, on Node
 * 20.11 (13 runs, some with four copies running at once): first call 413–731× a warm call, first run 2.7–3.4× the
 * fastest warm run, a/b 0.95–1.07. An earlier version that built strings inside the timed loop showed whichever
 * function went first in each pair as ~30% slower (garbage collection), hence the prebuilt input.
 * Bar heights follow those ratios; the noise in the nine runs is illustrative.
 */
export const code = `const { performance } = require('perf_hooks')
// Two copies of the same function.
const a = (s) => {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0
  }
  return h
}
const b = (s) => {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0
  }
  return h
}

// Build the input first: allocating while timing
// would time the garbage collector too.
const ids = Array.from({ length: 1e5 },
  (_, i) => ('id' + i).padEnd(40, '.'))
let sink = 0 // keep results, or V8 may drop them
function time(fn, list = ids) {
  const t = performance.now()
  for (const s of list) sink += fn(s)
  return performance.now() - t
}
// Noise only ever adds time: keep the fastest run.
const best = (f) =>
  Math.min(...Array.from({ length: 9 }, f))

// 1. One call, a first run, then nine more runs.
const cold = time(a, ['id0'])
const first = time(a)
const warm = best(() => time(a))
console.log('first call:', cold > (100 * warm) / 1e5
  ? 'over 100× a warm call' : 'under 100×')
console.log('first run:', first > 1.5 * warm
  ? 'slower than the rest' : 'about the same')

// 2. Fair: warm b up too, then the fastest of nine
// runs each, a and b taking turns.
time(b)
const ta = [], tb = []
for (let i = 0; i < 9; i++) {
  ta.push(time(a))
  tb.push(time(b))
}
const r = Math.min(...ta) / Math.min(...tb)
console.log('a vs b:', r > 1.15 ? 'a slower'
  : r < 0.87 ? 'a faster' : 'same speed')`

export type Lane = 'call' | 'a' | 'b'

export interface Bar {
  id: string
  /** Slot along the lane, in the order the runs happen. */
  k: number
  /** Height in z units: how long the run took. */
  h: number
  /** run: timing now · done: timed · warm: a warm-up run nobody counts · best: the fastest, the one that counts · cost: a cold or first run */
  state: 'run' | 'done' | 'warm' | 'best' | 'cost'
}

export interface Step extends BaseStep {
  bars: Record<Lane, Bar[]>
  focus?: Lane
  /** The current conclusion, on a plate at the front. */
  verdict?: { text: string; good: boolean }
}

const bar = (id: string, k: number, h: number, state: Bar['state']): Bar => ({ id, k, h, state })
// Nine warm runs: small noise, one slowed by the machine. The fastest is slot 6 (0.97).
const NOISE = [1.02, 1.0, 1.35, 0.99, 0.97, 1.03, 1.01, 1.1, 1.0]
const nine = (p: string, upTo = 9, best = true): Bar[] =>
  NOISE.slice(0, upTo).map((h, i) => bar(`${p}${i}`, 2 + i, h, best && h === 0.97 ? 'best' : 'done'))
// Turn-taking runs for the fair comparison: the same shape, so the fastest of each lane matches.
const TURN_A = [1.01, 0.98, 1.04, 1.2, 1.0, 0.97, 1.02, 1.0, 0.99]
const TURN_B = [0.99, 1.03, 0.97, 1.01, 1.25, 1.0, 0.98, 1.02, 1.0]
const turns = (p: string, hs: number[], upTo: number, best: boolean): Bar[] =>
  hs.slice(0, upTo).map((h, i) => bar(`${p}${i}`, 2 + i, h, best && h === Math.min(...hs) ? 'best' : 'done'))

const EMPTY: Record<Lane, Bar[]> = { call: [], a: [], b: [] }
const COLD = bar('cold', 0, 2.4, 'cost')
const WARM_CALL = bar('warm-call', 2, 0.02, 'best')
const FIRST = bar('a-first', 0, 2.2, 'cost')
const B_WARM = bar('b-warm', 0, 2.2, 'warm')
const OUT = ['first call: over 100× a warm call', 'first run: slower than the rest', 'a vs b: same speed']

export const steps: Step[] = [
  {
    title: 'Two copies of one function',
    caption:
      'a and b are the same code, character for character. Any difference a timer reports between them comes from how they were measured.',
    line: 3,
    bars: EMPTY,
    out: [],
  },
  {
    title: 'Build the input first',
    caption:
      '100,000 strings, made before any timing starts. Making them inside the timed loop would also time the garbage collector, and it tends to land on whoever runs next.',
    line: 20,
    bars: EMPTY,
    out: [],
  },
  {
    title: 'The very first call',
    caption:
      'time(a, ["id0"]) times one call. V8 has never run a: it parses it and runs it in the interpreter, with no type feedback yet. In this lane each bar is a single call.',
    line: 33,
    focus: 'call',
    bars: { ...EMPTY, call: [{ ...COLD, state: 'run' }] },
    out: [],
  },
  {
    title: 'A first run of 100,000 calls',
    caption:
      'Now a whole run. It starts in the interpreter; V8 sees a is hot and compiles optimised code partway through. This run pays for all of that.',
    line: 34,
    focus: 'a',
    bars: { ...EMPTY, call: [COLD], a: [{ ...FIRST, state: 'run' }] },
    out: [],
  },
  {
    title: 'Nine warm runs',
    caption:
      'Nine more runs of the same work. Most take about the same time; one is slowed by something else on the machine. Noise only ever adds time, so the fastest run is the closest to the real cost.',
    line: 35,
    focus: 'a',
    bars: { ...EMPTY, call: [COLD], a: [FIRST, ...nine('a', 9)] },
    out: [],
  },
  {
    title: 'A warm call is hundreds of times faster',
    caption:
      'The fastest run divided by 100,000 is one warm call. The very first call took over 100 times that. Timing a function once tells you about startup, not about steady state.',
    line: 36,
    focus: 'call',
    bars: { ...EMPTY, call: [COLD, WARM_CALL], a: [FIRST, ...nine('a', 9)] },
    verdict: { text: 'first call: over 100×', good: false },
    out: OUT.slice(0, 1),
  },
  {
    title: 'The first run is slower too',
    caption:
      'The first run of 100,000 calls took two to three times as long as the fastest warm run. A benchmark that runs once measures mostly warm-up.',
    line: 38,
    focus: 'a',
    bars: { ...EMPTY, call: [COLD, WARM_CALL], a: [FIRST, ...nine('a', 9)] },
    verdict: { text: 'first run: slower', good: false },
    out: OUT.slice(0, 2),
  },
  {
    title: 'b needs its own warm-up',
    caption:
      'b is a separate function with its own feedback, so its first run is just as slow. Comparing it with a warm a would make the same code look twice as slow. time(b) runs and is thrown away.',
    line: 43,
    focus: 'b',
    bars: { call: [COLD, WARM_CALL], a: [FIRST, ...nine('a', 9)], b: [{ ...B_WARM, state: 'run' }] },
    verdict: { text: 'first run: slower', good: false },
    out: OUT.slice(0, 2),
  },
  {
    title: 'Taking turns',
    caption:
      'Now a and b run in turns, nine times each. Anything that slows the machine for a while hits both, instead of whichever one happened to run then.',
    line: 46,
    focus: 'b',
    bars: { call: [COLD, WARM_CALL], a: [FIRST, ...turns('t-a', TURN_A, 9, false)], b: [B_WARM, ...turns('t-b', TURN_B, 9, false)] },
    verdict: { text: 'first run: slower', good: false },
    out: OUT.slice(0, 2),
  },
  {
    title: 'Fair: same speed',
    caption:
      'The fastest a over the fastest b lands within a few percent of 1, inside the ±15% the sample treats as noise. Measured the same way, the same code is the same speed.',
    line: 50,
    bars: { call: [COLD, WARM_CALL], a: [FIRST, ...turns('t-a', TURN_A, 9, true)], b: [B_WARM, ...turns('t-b', TURN_B, 9, true)] },
    verdict: { text: 'a vs b: same speed', good: true },
    out: OUT,
  },
  {
    title: 'What a fair number needs',
    caption:
      'Input built up front, results kept, warm-up thrown away, many runs, the two versions in turns. Then report the ratio, not milliseconds from one machine.',
    bars: { call: [COLD, WARM_CALL], a: [FIRST, ...turns('t-a', TURN_A, 9, true)], b: [B_WARM, ...turns('t-b', TURN_B, 9, true)] },
    verdict: { text: 'a vs b: same speed', good: true },
    out: OUT,
  },
]
