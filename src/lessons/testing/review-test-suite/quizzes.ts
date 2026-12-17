/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

async function refund(order, mail) {
  // ...refund the card, then tell the customer
  await mail.send('admin@x.io', 'Refunded')
}
function fakeMail() {
  const calls = []
  const send = async (...a) => calls.push(a)
  return { calls, send }
}

test('sends one email', async () => {
  const mail = fakeMail()
  await refund({ email: 'ana@x.io' }, mail)
  assert.strictEqual(mail.calls.length, 1)
})
test('emails the customer', async () => {
  const mail = fakeMail()
  await refund({ email: 'ana@x.io' }, mail)
  assert.strictEqual(mail.calls[0][0], 'ana@x.io')
})`,
    answer: "✔ sends one email · ✖ emails the customer → expected 'ana@x.io', got 'admin@x.io' · pass 1 · fail 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const slug = (title) =>
  title.toLowerCase().replace(/ /g, '-')

// The PR: "All tests pass now."
test('lowercases', () => {
  assert.strictEqual(slug('Hello'), 'hello')
})
test('joins words with a dash', () => {
  assert.strictEqual(slug('a b'), 'a-b')
})
test.skip('drops punctuation', () => {
  assert.strictEqual(slug('Hi, you!'), 'hi-you')
})`,
    answer: "✔ lowercases · ✔ joins words with a dash · - drops punctuation (skip) · pass 2 · fail 0 · skip 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const users = [
  { name: 'ana', active: true },
  { name: 'ben', active: false },
]
// Bug: should be u.active, not !u.active.
const search = (q) =>
  users.filter((u) =>
    !u.active && u.name.includes(q))

test('finds only active users', () => {
  for (const u of search('ana')) {
    assert.ok(u.active)
  }
})
test('finds ana', () => {
  const found = search('ana').map((u) => u.name)
  assert.deepStrictEqual(found, ['ana'])
})`,
    answer: "✔ finds only active users · ✖ finds ana → expected [ 'ana' ], got [] · pass 1 · fail 1",
  },
]
