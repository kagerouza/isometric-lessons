/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Ages 0 to 120, both included, are valid.
const validAge = (a) => a > 0 && a < 120

// "Covers valid, too low and too high."
test('30 is valid', () => {
  assert.strictEqual(validAge(30), true)
})
test('-5 is not', () => {
  assert.strictEqual(validAge(-5), false)
})
test('200 is not', () => {
  assert.strictEqual(validAge(200), false)
})`,
    answer: '✔ 30 is valid · ✔ -5 is not · ✔ 200 is not · pass 3 · fail 0',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const last = (a) => a[a.length]

const cases = [
  [[], undefined],
  [[7], 7],
  [[1, 2, 3], 3],
]
for (const [arr, want] of cases)
  test(\`[\${arr}] → \${want}\`, () => {
    assert.strictEqual(last(arr), want)
  })`,
    answer:
      '✔ [] → undefined · ✖ [7] → 7 → expected 7, got undefined · ✖ [1,2,3] → 3 → expected 3, got undefined · pass 1 · fail 2',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const initials = (name) =>
  name
    .split(' ')
    .map((w) => w[0].toUpperCase())
    .join('')

for (const name of ['ana bell', 'ana  bell', ''])
  test(JSON.stringify(name), () => {
    assert.ok(initials(name).length <= 2)
  })`,
    answer:
      '✔ "ana bell" · ✖ "ana  bell" → TypeError: Cannot read properties of undefined (reading \'toUpperCase\') · ✖ "" → TypeError: Cannot read properties of undefined (reading \'toUpperCase\') · pass 1 · fail 2',
  },
]
