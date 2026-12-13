/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20's node:test with
 * scripts/test-reporter.mjs, PostgreSQL 18 in a fresh database), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { describe, test } = require('node:test')
const assert = require('node:assert')
const { Client } = require('pg')

async function orderCount(db) {
  const r = await db.query(
    'select count(*) from orders')
  return r.rows[0].count
}

describe('as submitted', () => {
  test('counts orders', async () => {
    const db = {
      query: async () => ({ rows: [{ count: 3 }] }),
    }
    assert.strictEqual(await orderCount(db), 3)
  })
})

describe('against postgres', () => {
  test('counts orders', async () => {
    const db = new Client()
    await db.connect()
    await db.query(\`create table orders as
      select * from generate_series(1, 3)\`)
    const n = await orderCount(db)
    await db.end()
    assert.strictEqual(n, 3)
  })
})`,
    answer:
      "✔ as submitted ·   ✔ counts orders · ✖ against postgres ·   ✖ counts orders → expected 3, got '3' · pass 1 · fail 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

async function welcome(user, mail) {
  await mail.send(user.mail, 'Welcome!')
}

test('sends one email', async (t) => {
  const send = t.mock.fn(async () => {})
  await welcome({ email: 'ana@x' }, { send })
  assert.strictEqual(send.mock.callCount(), 1)
})
test('sends it to the user', async (t) => {
  const send = t.mock.fn(async () => {})
  await welcome({ email: 'ana@x' }, { send })
  const [to] = send.mock.calls[0].arguments
  assert.strictEqual(to, 'ana@x')
})`,
    answer: "✔ sends one email · ✖ sends it to the user → expected 'ana@x', got undefined · pass 1 · fail 1",
  },
  {
    code: `const { test, mock } = require('node:test')
const assert = require('node:assert')

const roll = () => Math.floor(Math.random() * 6) + 1

test('a six', () => {
  mock.method(Math, 'random', () => 0.99)
  assert.strictEqual(roll(), 6)
})
test('rolls are 1 to 6', () => {
  const seen = new Set()
  for (let i = 0; i < 100; i++) seen.add(roll())
  assert.strictEqual(seen.size, 6)
})`,
    answer: '✔ a six · ✖ rolls are 1 to 6 → expected 6, got 1 · pass 1 · fail 1',
  },
]
