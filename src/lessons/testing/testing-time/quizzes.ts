/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Same bug as the lesson: DAY is in seconds.
const DAY = 24 * 60 * 60
function expired(session, now = Date.now()) {
  return now - session.created > DAY
}

test('expires after a day', () => {
  const day = 25 * 60 * 60 * 1000
  const s = { created: Date.now() - day }
  assert.strictEqual(expired(s), true)
})
test('a new session is valid', () => {
  const s = { created: Date.now() }
  assert.strictEqual(expired(s), false)
})`,
    answer: '✔ expires after a day · ✔ a new session is valid · pass 2 · fail 0',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

function addMonth(date) {
  const d = new Date(date)
  d.setUTCMonth(d.getUTCMonth() + 1)
  return d.toISOString().slice(0, 10)
}

test('Jan 15 + 1 month', () => {
  const d = new Date(Date.UTC(2026, 0, 15))
  assert.strictEqual(addMonth(d), '2026-02-15')
})
test('Jan 31 + 1 month', () => {
  const d = new Date(Date.UTC(2026, 0, 31))
  assert.strictEqual(addMonth(d), '2026-02-28')
})`,
    answer: "✔ Jan 15 + 1 month · ✖ Jan 31 + 1 month → expected '2026-02-28', got '2026-03-03' · pass 1 · fail 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Cached prices go stale after 60 seconds.
function stale(entry, now) {
  return now - entry.at > 60_000
}

const e = { at: 0 }
test('fresh at 59 s', () => {
  assert.strictEqual(stale(e, 59_000), false)
})
test('stale at 60 s', () => {
  assert.strictEqual(stale(e, 60_000), true)
})
test('stale at 61 s', () => {
  assert.strictEqual(stale(e, 61_000), true)
})`,
    answer: '✔ fresh at 59 s · ✖ stale at 60 s → expected true, got false · ✔ stale at 61 s · pass 2 · fail 1',
  },
]
