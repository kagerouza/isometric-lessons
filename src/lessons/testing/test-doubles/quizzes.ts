/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Same bug as the lesson: mail goes out first.
async function signup(repo, mail, email) {
  await mail.send(email, 'welcome')
  if (await repo.exists(email)) return 'taken'
  await repo.save(email)
  return 'created'
}

test('a new user is welcomed', async (t) => {
  const repo = {
    exists: async () => false,
    save: async () => {},
  }
  const send = t.mock.fn(async () => {})
  const r = await signup(repo, { send }, 'ana@x')
  assert.strictEqual(r, 'created')
  assert.strictEqual(send.mock.callCount(), 1)
})`,
    answer: '✔ a new user is welcomed · pass 1 · fail 0',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// The real table: unique index on lower(email).
async function signup(repo, email) {
  if (await repo.exists(email)) return 'taken'
  await repo.save(email)
  return 'created'
}

test('the same person twice', async () => {
  const users = new Set()
  const fake = {
    exists: async (e) => users.has(e),
    save: async (e) => users.add(e),
  }
  const a = await signup(fake, 'ana@x')
  const b = await signup(fake, 'Ana@x')
  assert.deepStrictEqual([a, b],
    ['created', 'taken'])
})`,
    answer: "✖ the same person twice → expected [ 'created', 'taken' ], got [ 'created', 'created' ] · pass 0 · fail 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Message everyone who opted in.
function notifyAll(users, send) {
  for (const u of users) {
    if (u.optIn !== false) send(u.name)
  }
}

test('only opted-in users hear from us', (t) => {
  const send = t.mock.fn()
  notifyAll([
    { name: 'ana', optIn: true },
    { name: 'ben', optIn: false },
    { name: 'cy' }, // signed up before the checkbox
  ], send)
  const to = send.mock.calls.map((c) => c.arguments)
  assert.deepStrictEqual(to.flat(), ['ana'])
})`,
    answer: "✖ only opted-in users hear from us → expected [ 'ana' ], got [ 'ana', 'cy' ] · pass 0 · fail 1",
  },
]
