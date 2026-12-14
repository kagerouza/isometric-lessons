import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-pg-lesson.mjs src/lessons/ship/percentiles`. Output copied verbatim; identical over
 * three runs. The latencies are made up by a seeded generator (no real requests), so the numbers never change.
 */
export const code = `// Seeded random: every run sees the same traffic.
let seed = 7
const rand = () =>
  (seed = (seed * 16807) % 2147483647) / 2147483647

// A request: ~50 ms, but 2% take a 2-3 s path.
const fast = () => 40 + Math.round(rand() * 30)
const req = () => rand() < 0.02
  ? 2000 + Math.round(rand() * 1000)
  : fast()
const lat = Array.from({ length: 1000 }, req)

const sum = (xs) => xs.reduce((s, x) => s + x, 0)
const mean = (xs) => Math.round(sum(xs) / xs.length)
const pct = (xs, p) => {
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.ceil((p / 100) * s.length) - 1]
}

console.log('mean', mean(lat), 'ms')
console.log('p50 ', pct(lat, 50), 'ms')
console.log('p95 ', pct(lat, 95), 'ms')
console.log('p99 ', pct(lat, 99), 'ms')

// A page makes 20 requests. How many pages
// wait for at least one slow one?
let slow = 0
for (let p = 0; p < 1000; p++) {
  const page = Array.from({ length: 20 }, req)
  if (Math.max(...page) > 1000) slow++
}
console.log('slow pages', slow / 10 + '%')

// Two servers: only the busy one has the slow path.
const a = Array.from({ length: 900 }, req)
const b = Array.from({ length: 100 }, fast)
console.log('p99 a', pct(a, 99))
console.log('p99 b', pct(b, 99))
const avg = (pct(a, 99) + pct(b, 99)) / 2
console.log('average of the two', avg)
const all = [...a, ...b]
console.log('p99 of all', pct(all, 99))`

/** One plate in the scene. run: in focus · rest: data at rest · good: what users get / the right number · bad: slow or wrong · off: set aside. */
export interface Piece {
  id: string
  label: string
  state: 'run' | 'rest' | 'good' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  traffic: Piece[]
  stats: Piece[]
  board: Piece[]
}

const OUT = [
  'mean 122 ms',
  'p50  56 ms',
  'p95  69 ms',
  'p99  2560 ms',
  'slow pages 31.6%',
  'p99 a 2303',
  'p99 b 70',
  'average of the two 1186.5',
  'p99 of all 2222',
]
const upTo = (n: number) => OUT.slice(0, n)

const fast = (state: Piece['state'] = 'good'): Piece => ({ id: 'fast', label: '980 · ~50 ms', state })
const slow = (state: Piece['state'] = 'bad'): Piece => ({ id: 'slow', label: '20 · 2–3 s', state })
const mean = (state: Piece['state'] = 'off'): Piece => ({ id: 'mean', label: 'mean 122 ms', state })
const p50 = (state: Piece['state'] = 'off'): Piece => ({ id: 'p50', label: 'p50 56 ms', state })
const p95 = (state: Piece['state'] = 'off'): Piece => ({ id: 'p95', label: 'p95 69 ms', state })
const p99 = (state: Piece['state'] = 'bad'): Piece => ({ id: 'p99', label: 'p99 2560 ms', state })
const all4 = [mean(), p50(), p95(), p99()]
const srvA = (state: Piece['state'] = 'rest'): Piece => ({ id: 'srv-a', label: 'a · 900 req', state })
const srvB = (state: Piece['state'] = 'rest'): Piece => ({ id: 'srv-b', label: 'b · 100 req', state })
const pa: Piece = { id: 'pa', label: 'p99 a 2303', state: 'rest' }
const pb: Piece = { id: 'pb', label: 'p99 b 70', state: 'rest' }

export const steps: Step[] = [
  {
    title: 'Made-up traffic, same every run',
    caption:
      'A seeded generator stands in for real requests, so every run sees exactly the same latencies and the numbers on the page never change.',
    line: 2,
    traffic: [],
    stats: [],
    board: [],
    out: [],
  },
  {
    title: 'Two kinds of request',
    caption:
      'Most requests take 40–70 ms. One in fifty takes the slow path: a cold cache, a lock, a slow dependency. Those take two to three seconds.',
    line: 8,
    traffic: [fast('run'), slow('run')],
    stats: [],
    board: [],
    out: [],
  },
  {
    title: 'A thousand requests',
    caption:
      'The sample records a thousand latencies: 980 fast ones and 20 slow ones. This list is what a dashboard number tries to summarise.',
    line: 11,
    traffic: [fast(), slow()],
    stats: [],
    board: [],
    out: [],
  },
  {
    title: 'The average',
    caption:
      'The mean is 122 ms. Not one request took anything like 122 ms: it is a blend of 50 ms and 2.5 s that describes nobody.',
    line: 20,
    traffic: [fast(), slow()],
    stats: [mean('run')],
    board: [],
    out: upTo(1),
  },
  {
    title: 'The median',
    caption:
      'p50 sorts the list and takes the middle value: 56 ms. Half the requests were faster. It tells you the typical case and nothing about the slow one.',
    line: 21,
    traffic: [fast(), slow()],
    stats: [mean(), p50('run')],
    board: [],
    out: upTo(2),
  },
  {
    title: 'p95 still looks fine',
    caption:
      'p95 is the value 95% of requests beat: 69 ms. The slow 2% sit above it, so this number can’t see them either.',
    line: 22,
    traffic: [fast(), slow()],
    stats: [mean(), p50(), p95('run')],
    board: [],
    out: upTo(3),
  },
  {
    title: 'p99 finds them',
    caption:
      'p99 is 2560 ms. One request in a hundred is slower than that. Pick the percentile that reaches below the problem you care about.',
    line: 23,
    traffic: [fast(), slow('run')],
    stats: all4,
    board: [],
    out: upTo(4),
  },
  {
    title: 'Pages make many requests',
    caption:
      'A page waits for 20 requests. A 2% chance each adds up: 31.6% of page loads hit at least one slow request. Your p99 is many users’ normal.',
    line: 32,
    traffic: [fast(), slow()],
    stats: all4,
    board: [
      { id: 'page', label: '20 req / page', state: 'run' },
      { id: 'slow-pages', label: '31.6% slow', state: 'bad' },
    ],
    out: upTo(5),
  },
  {
    title: 'Two servers',
    caption:
      'Now the traffic is split. Server a takes 900 requests and has the slow path; server b takes 100 and is always fast. Each reports its own p99.',
    line: 38,
    traffic: [srvA('run'), srvB('run')],
    stats: [],
    board: [pa, pb],
    out: upTo(7),
  },
  {
    title: 'Averaging percentiles',
    caption:
      'A dashboard averages the two: 1186.5 ms. That number belongs to no request and to no server. Percentiles don’t average.',
    line: 40,
    traffic: [srvA(), srvB()],
    stats: [],
    board: [pa, pb, { id: 'avg', label: 'avg 1186.5', state: 'bad' }],
    out: upTo(8),
  },
  {
    title: 'Merge the data, then rank',
    caption:
      'The real p99 of all requests is 2222 ms. To combine servers, merge the raw data or the histograms, then compute the percentile once.',
    line: 42,
    traffic: [srvA(), srvB()],
    stats: [],
    board: [pa, pb, { id: 'avg', label: 'avg 1186.5', state: 'off' }, { id: 'all', label: 'p99 all 2222', state: 'good' }],
    out: OUT,
  },
]
