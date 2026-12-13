/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Same bug as the lesson: the route is /users.
async function createUser(base, name) {
  const res = await fetch(\`\${base}/user\`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  return res.status
}

test('posts to the users route', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch',
    async () => ({ status: 201 }))
  await createUser('http://api', 'Ana')
  const [url] = fetch.mock.calls[0].arguments
  assert.ok(url.includes('/user'))
})`,
    answer: '✔ posts to the users route · pass 1 · fail 0',
  },
  {
    code: `const { test, before, after } = require('node:test')
const assert = require('node:assert')
const http = require('node:http')

async function save(base, note) {
  await fetch(\`\${base}/notes\`, {
    method: 'POST', body: note })
  return 'saved'
}

const api = http.createServer((req, res) => {
  res.writeHead(500).end() // the database is down
})
let base
before(async () => {
  await new Promise((go) => api.listen(0, go))
  base = 'http://localhost:' + api.address().port
})
after(() => api.close())

test('a server error is reported', async () => {
  await assert.rejects(save(base, 'hi'))
})`,
    answer: '✖ a server error is reported → Missing expected rejection. · pass 0 · fail 1',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

async function userName(base, id) {
  const res = await fetch(\`\${base}/users/\${id}\`)
  const user = await res.json()
  return user.name
}

test('reads the name', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({
    status: 200, name: 'Ana' }))
  assert.strictEqual(await userName('', 1), 'Ana')
})`,
    answer: '✖ reads the name → TypeError: res.json is not a function · pass 0 · fail 1',
  },
]
