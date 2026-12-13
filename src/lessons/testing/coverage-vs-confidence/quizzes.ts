/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const hits = new Set() // a tiny coverage counter
function discount(total) {
  if (total >= 100) {
    hits.add('big')
    return total - 0.1 // meant: total * 0.9
  }
  hits.add('small')
  return total
}

// "Brings discount() to 100% coverage."
test('discount handles big and small carts', () => {
  discount(150)
  discount(50)
  assert.strictEqual(hits.size, 2)
})`,
    answer: '✔ discount handles big and small carts · pass 1 · fail 0',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const isAdult = (age) => age >= 18
const cases = [[30, true], [5, false]]
const mutants = {
  '>= to >': (a) => a > 18,
  'always true': () => true,
  '18 to 19': (a) => a >= 19,
}
for (const [name, m] of Object.entries(mutants))
  test(\`kills \${name}\`, () => {
    const kill = cases.some(([a, w]) => m(a) !== w)
    assert.ok(kill, 'survived')
  })`,
    answer: '✖ kills >= to > → survived · ✔ kills always true · ✖ kills 18 to 19 → survived · pass 1 · fail 2',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// check() runs every line of fee().
const fee = (t) => (t >= 50 ? 0 : 5)
const check = (f) => {
  assert.strictEqual(typeof f(100), 'number')
  assert.strictEqual(typeof f(10), 'number')
}
const mutants = {
  original: fee,
  'always 0': () => 0,
  'always 5': () => 5,
}
for (const [name, m] of Object.entries(mutants))
  test(name, () => check(m))`,
    answer: '✔ original · ✔ always 0 · ✔ always 5 · pass 3 · fail 0',
  },
]
