/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const db = { load: (id) => ({ price: id * 10 }) }
const cache = new Map()
function price(id) {
  if (!cache.has('p')) cache.set('p', db.load(id))
  return cache.get('p').price
}

// "Makes sure we only hit the database once."
test('loads from the db once', (t) => {
  const load = t.mock.method(db, 'load')
  price(1)
  price(1)
  assert.strictEqual(load.mock.callCount(), 1)
})`,
    answer: '✔ loads from the db once · pass 1 · fail 0',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// After a refactor: same rows, conditions swapped.
const sql = ({ min, max }) =>
  \`p <= \${max} and p >= \${min}\`
const rows = [5, 15, 25]
const run = (q) =>
  rows.filter((p) => eval(q.replace('and', '&&')))

test('builds the exact SQL', () => {
  const q = sql({ min: 10, max: 20 })
  assert.strictEqual(q, 'p >= 10 and p <= 20')
})
test('finds the rows in range', () => {
  const q = sql({ min: 10, max: 20 })
  assert.deepStrictEqual(run(q), [15])
})`,
    answer:
      "✖ builds the exact SQL → expected 'p >= 10 and p <= 20', got 'p <= 20 and p >= 10' · ✔ finds the rows in range · pass 1 · fail 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// v1 had a helper; the refactor inlined it.
const v1 = {
  _cents: (n) => Math.round(n * 100),
  total(a) {
    return a.reduce((s, x) => s + this._cents(x), 0)
  },
}
const v2 = {
  total: (xs) =>
    xs.reduce((s, x) => s + Math.round(x * 100), 0),
}

test('_cents rounds', () => {
  assert.strictEqual(v2._cents(0.105), 11)
})
test('total in cents', () => {
  assert.strictEqual(v2.total([0.1, 0.2]), 30)
})`,
    answer: '✖ _cents rounds → TypeError: v2._cents is not a function · ✔ total in cents · pass 1 · fail 1',
  },
]
