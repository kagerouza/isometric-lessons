/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const codes = { TEN: 0.1, FIVE: 0.05 }
async function valid(code) {
  return code in codes
}

// "Checks every code the marketing team sent."
test('all promo codes are valid', () => {
  ;['TEN', 'FIVE', 'FREE'].forEach(async (c) => {
    assert.ok(await valid(c), \`\${c} is not valid\`)
  })
})`,
    answer: "✔ all promo codes are valid · ℹ Warning: Test \"all promo codes are valid\" generated asynchronous activity after the test ended. · pass 1 · fail 0",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Rounded to cents for the receipt.
const total = (cart) =>
  cart.reduce((s, i) => s + i.cost, 0).toFixed(2)
const cart = [{ cost: 20 }, { cost: 30 }]

test('equal', () => {
  assert.equal(total(cart), 50)
})
test('strictEqual', () => {
  assert.strictEqual(total(cart), 50)
})
test('with shipping', () => {
  assert.equal(total(cart) + 5, 55)
})`,
    answer: "✔ equal · ✖ strictEqual → expected 50, got '50.00' · ✖ with shipping → expected 55, got '50.005' · pass 1 · fail 2",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

async function total(cart) {
  return cart.reduce((s, i) => s + i.cost, 0)
}

test('an empty cart is rejected', async () => {
  try {
    await total([])
    assert.fail('should have thrown')
  } catch (e) {
    assert.match(e.message, /empty/)
  }
})`,
    answer: "✖ an empty cart is rejected → expected /empty/, got 'should have thrown' · pass 0 · fail 1",
  },
]
