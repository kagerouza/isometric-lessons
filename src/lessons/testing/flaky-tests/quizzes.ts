/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')
const sleep = (ms) =>
  new Promise((r) => setTimeout(r, ms))

// save() writes in the background; it takes as long
// as the disk does: 10 ms here, 80 ms on busy CI.
const saved = []
function save(doc, ms) {
  setTimeout(() => saved.push(doc), ms)
}

// "Wait for the write, then check it."
test('save on a quiet laptop', async () => {
  save('a', 10)
  await sleep(50)
  assert.ok(saved.includes('a'), 'a not saved')
})
test('save on a busy CI runner', async () => {
  save('b', 80)
  await sleep(50)
  assert.ok(saved.includes('b'), 'b not saved')
})`,
    answer: "✔ save on a quiet laptop · ✖ save on a busy CI runner → b not saved · pass 1 · fail 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// A seeded generator, standing in for Math.random.
const rng = (seed) => () =>
  (seed = (seed * 48271) % 2147483647) / 2147483647
const codes = ['TEN', 'FIVE', 'FREE', 'VIP']
const valid = (c) => c !== 'FREE' // the bug

// The test seeds from the clock: three CI runs.
for (const now of [1709e6, 1710e6, 1711e6]) {
  test(\`run at \${now}\`, () => {
    const r = rng(now)
    const c = codes[Math.floor(r() * codes.length)]
    assert.ok(valid(c), \`\${c} rejected\`)
  })
}`,
    answer: "✔ run at 1709000000 · ✔ run at 1710000000 · ✖ run at 1711000000 → FREE rejected · pass 2 · fail 1",
  },
  {
    code: `const { test, beforeEach } = require('node:test')
const assert = require('node:assert')

const base = { name: 'ana', roles: ['reader'] }
let user
// "Fresh user for every test."
beforeEach(() => {
  user = { ...base }
})

test('grant admin', () => {
  user.roles.push('admin')
  assert.strictEqual(user.roles.length, 2)
})
test('a new user is only a reader', () => {
  assert.deepStrictEqual(user.roles, ['reader'])
})`,
    answer: "✔ grant admin · ✖ a new user is only a reader → expected [ 'reader' ], got [ 'reader', 'admin' ] · pass 1 · fail 1",
  },
]
