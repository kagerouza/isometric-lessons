/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { describe, test } = require('node:test')
const assert = require('node:assert')

// Issue #42: "Login fails if the email has a
// trailing space." The PR adds trim().
const before = (e) => e.toLowerCase()
const after = (e) => e.trim().toLowerCase()

function regression(normalize) {
  // "Regression test for #42."
  test('normalizes an email', () => {
    const r = normalize('Ana@X.io')
    assert.strictEqual(r, 'ana@x.io')
  })
}
describe('before the PR', () => regression(before))
describe('after the PR', () => regression(after))`,
    answer: "✔ before the PR ·   ✔ normalizes an email · ✔ after the PR ·   ✔ normalizes an email · pass 2 · fail 0",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Months later, a refactor to handle null.
const normalize = (e) => (e ?? '').toLowerCase()

test('#42: a trailing space is ignored', () => {
  const r = normalize('ana@x.io ')
  assert.strictEqual(r, 'ana@x.io')
})
test('a missing email is empty', () => {
  assert.strictEqual(normalize(null), '')
})`,
    answer: "✖ #42: a trailing space is ignored → expected 'ana@x.io', got 'ana@x.io ' · ✔ a missing email is empty · pass 1 · fail 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Before refactoring, someone "locked in" the
// current output, page count included.
const pageCount = (total, size) =>
  Math.ceil(total / size) // today's bug fix

test('10 orders, 3 a page (as it was)', () => {
  assert.strictEqual(pageCount(10, 3), 3)
})
test('9 orders, 3 a page (as it was)', () => {
  assert.strictEqual(pageCount(9, 3), 3)
})`,
    answer: "✖ 10 orders, 3 a page (as it was) → expected 3, got 4 · ✔ 9 orders, 3 a page (as it was) · pass 1 · fail 1",
  },
]
