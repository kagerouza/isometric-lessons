/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs, three times with identical output
 * (seeded latencies); answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `let seed = 3
const rand = () =>
  (seed = (seed * 16807) % 2147483647) / 2147483647
// 4% of checkouts wait on a slow payment call.
const ms = () => rand() < 0.04
  ? 2500
  : 40 + Math.round(rand() * 30)
const lat = Array.from({ length: 1000 }, ms)
const mean = lat.reduce((s, x) => s + x, 0) / 1000
const sorted = [...lat].sort((a, b) => a - b)

// PR: "Page the on-call when the average
// latency goes over 500 ms."
console.log('mean', Math.round(mean), 'ms')
console.log('alert fires:', mean > 500)
console.log('p99', sorted[989], 'ms')`,
    answer: 'mean 172 ms · alert fires: false · p99 2500 ms',
  },
  {
    code: `let seed = 11
const rand = () =>
  (seed = (seed * 16807) % 2147483647) / 2147483647
const ms = () => rand() < 0.02
  ? 2000 + Math.round(rand() * 1000)
  : 40 + Math.round(rand() * 30)
const p99 = (xs) => [...xs].sort((a, b) => a - b)[
  Math.ceil(xs.length * 0.99) - 1]

// Requests over 1 s time out. The handler counts
// them as errors and records no latency for them.
const all = Array.from({ length: 1000 }, ms)
const recorded = all.filter((t) => t < 1000)
console.log('timed out', 1000 - recorded.length)
console.log('dashboard p99', p99(recorded), 'ms')`,
    answer: 'timed out 20 · dashboard p99 70 ms',
  },
  {
    code: `// Each API call has a 1% chance of being slow
// (that is what "p99 = 2 s" means).
// A dashboard page makes 50 calls in parallel and
// waits for all of them.
const calls = 50
const allFast = 0.99 ** calls
console.log('slow page loads:',
  Math.round((1 - allFast) * 100) + '%')`,
    answer: 'slow page loads: 39%',
  },
]
