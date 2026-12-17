/**
 * Quiz code and answers: language-neutral. Each was run with real Node 26.15 (scripts/check-web.mjs); answers are stdout,
 * lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// The test fails on all 8 lines. Bisect: keep the
// half that still fails.
const bad = (xs) => xs.includes(3) && xs.includes(6)
let xs = [0, 1, 2, 3, 4, 5, 6, 7]
while (xs.length > 1) {
  const a = xs.slice(0, xs.length / 2)
  const b = xs.slice(xs.length / 2)
  if (bad(a)) xs = a
  else if (bad(b)) xs = b
  else break
}
console.log(xs.join(','))`,
    answer: '0,1,2,3,4,5,6,7',
  },
  {
    code: `// Version 0 works, version 63 has the bug.
const firstBad = 37
const isBad = (v) => v >= firstBad

let good = 0, bad = 63, runs = 0
while (bad - good > 1) {
  const mid = (good + bad) >> 1
  runs++
  if (isBad(mid)) bad = mid
  else good = mid
}
console.log(\`first bad: \${bad}, runs: \${runs}\`)`,
    answer: 'first bad: 37, runs: 6',
  },
  {
    code: `// Would you approve this repro script?
const cache = new Map()
function price(sku) {
  if (!cache.has(sku)) {
    cache.set(sku, sku.length * 10)
  }
  return cache.get(sku)
}
const fails = (skus) =>
  skus.map(price).reduce((a, b) => a + b, 0) > 50

console.log(fails(['abc', 'de']), fails(['abcdef']))
cache.set('de', 99) // as a previous try would
console.log(fails(['abc', 'de']), fails(['de']))`,
    answer: 'false true · true true',
  },
]
