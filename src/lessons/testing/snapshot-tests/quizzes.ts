/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const receipt = (sub, tax) =>
  \`Subtotal \${sub}\\nTax \${tax}\\nTotal \${sub}\`

// receipt.snap, updated in this pull request:
const saved = 'Subtotal 50\\nTax 4\\nTotal 50'

test('receipt matches the snapshot', () => {
  assert.strictEqual(receipt(50, 4), saved)
})`,
    answer: '✔ receipt matches the snapshot · pass 1 · fail 0',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

let next = 0
const order = (item) =>
  JSON.stringify({ id: ++next, item, qty: 1 })

let saved // the snapshot, written on the first run
for (const run of [1, 2])
  test(\`run \${run}\`, () => {
    const value = order('pen')
    saved ??= value
    assert.strictEqual(value, saved)
  })`,
    answer:
      '✔ run 1 · ✖ run 2 → expected \'{"id":1,"item":"pen","qty":1}\', got \'{"id":2,"item":"pen","qty":1}\' · pass 1 · fail 1',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Today's change: "Subtotal" becomes "Sub-total".
const receipt = (sub, tax) =>
  \`Sub-total \${sub}\\nTax \${tax}\\nTotal \${sub + tax}\`
const saved = 'Subtotal 50\\nTax 4\\nTotal 54'

test('matches the snapshot', () => {
  assert.strictEqual(receipt(50, 4), saved)
})
test('total is 54', () => {
  assert.match(receipt(50, 4), /^Total 54$/m)
})`,
    answer:
      "✖ matches the snapshot → expected 'Subtotal 50\\nTax 4\\nTotal 54', got 'Sub-total 50\\nTax 4\\nTotal 54' · ✔ total is 54 · pass 1 · fail 1",
  },
]
