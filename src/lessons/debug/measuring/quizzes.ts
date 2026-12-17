/**
 * Quiz code and answers: language-neutral. Each was run with real Node 26.15 (scripts/check-web.mjs); answers are stdout,
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `let lookups = 0
function slowLookup(id) {
  lookups++ // imagine a database query here
  return id * 2
}
const cache = new Map()
function price(id) {
  if (!cache.has(id)) cache.set(id, slowLookup(id))
  return cache.get(id)
}
// The PR's benchmark: "price() takes 0.02 µs".
for (let i = 0; i < 1000; i++) price(42)
console.log('real lookups:', lookups, 'of 1000')`,
    answer: 'real lookups: 1 of 1000',
  },
  {
    code: `// Seven runs of the same code, in ms.
// One run was hit by a garbage collection.
const runs = [5, 5, 6, 5, 50, 5, 6]
const sum = runs.reduce((a, b) => a + b)
const mean = sum / runs.length
const sorted = [...runs].sort((a, b) => a - b)
const median = sorted[3]
console.log('mean', mean.toFixed(1))
console.log('median', median)`,
    answer: 'mean 11.7 · median 5',
  },
  {
    code: `const { performance } = require('perf_hooks')
// Spin until each clock ticks once.
let a = Date.now(), b
while ((b = Date.now()) === a);
console.log('Date.now step:', b - a, 'ms')

a = performance.now()
while ((b = performance.now()) === a);
console.log('performance.now step < 0.1 ms:',
  b - a < 0.1)`,
    answer: 'Date.now step: 1 ms · performance.now step < 0.1 ms: true',
  },
]
