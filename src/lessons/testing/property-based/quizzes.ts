/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const split = (cents, n) =>
  Array(n).fill(Math.floor(cents / n))
const sum = (a) => a.reduce((s, x) => s + x, 0)

let seed = 7
const rand = (max) => {
  seed = (seed * 48271) % 2147483647
  return seed % max
}
// "100 random bills, so it must be fine."
test('every cent is kept', () => {
  for (let i = 0; i < 100; i++) {
    const n = 1 + rand(10)
    const cents = n * rand(100)
    assert.strictEqual(sum(split(cents, n)), cents)
  }
})`,
    answer: '✔ every cent is kept · pass 1 · fail 0',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const sorted = (a) =>
  a.every((x, i) => i === 0 || a[i - 1] <= x)
let seed = 3
const rand = (max) => {
  seed = (seed * 48271) % 2147483647
  return seed % max
}
const list = (n) =>
  Array.from({ length: n }, () => rand(50))
const holds = (a) => sorted([...a].sort())

// Smaller candidates: drop one item, or halve one.
const drop = (a, i) => a.filter((_, j) => j !== i)
const halve = (a, i) =>
  a.map((y, j) => (j === i ? y >> 1 : y))
const smaller = (a) => [
  ...a.map((_, i) => drop(a, i)),
  ...a.map((_, i) => halve(a, i)),
]
const shrink = (a) => {
  const next = smaller(a).find((b) => !holds(b))
  return next ? shrink(next) : a
}

test('sort() sorts numbers', () => {
  for (let i = 0; i < 100; i++) {
    const a = list(rand(6))
    if (holds(a)) continue
    assert.fail(\`smallest: [\${shrink(a)}]\`)
  }
})`,
    answer: '✖ sort() sorts numbers → smallest: [16,2] · pass 0 · fail 1',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const split = (cents, n) =>
  Array(n).fill(Math.floor(cents / n))
const sum = (a) => a.reduce((s, x) => s + x, 0)

const inputs = []
for (let c = 0; c <= 20; c++)
  for (let n = 1; n <= 5; n++) inputs.push([c, n])

test('one part per person', () => {
  for (const [c, n] of inputs)
    assert.strictEqual(split(c, n).length, n)
})
test('no part is negative', () => {
  for (const [c, n] of inputs)
    assert.ok(split(c, n).every((x) => x >= 0))
})
test('parts add up to the bill', () => {
  for (const [c, n] of inputs) {
    const got = sum(split(c, n))
    assert.strictEqual(got, c, \`split(\${c}, \${n})\`)
  }
})`,
    answer:
      '✔ one part per person · ✔ no part is negative · ✖ parts add up to the bill → split(1, 2) 0 !== 1 · pass 2 · fail 1',
  },
]
