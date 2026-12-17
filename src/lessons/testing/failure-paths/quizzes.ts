/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26's node:test with
 * scripts/test-reporter.mjs), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

// Should throw a RangeError for anything below 1.
function parseQty(input) {
  const n = Number(input.trim())
  if (n < 1) {
    throw new RangeError('qty must be >= 1')
  }
  return n
}

// "Covers the error case."
test('rejects a bad quantity', () => {
  assert.throws(() => parseQty(-5))
})
test('says why', () => {
  assert.throws(() => parseQty(-5), (e) => {
    assert.match(e.message, /qty must be/)
    return true
  })
})`,
    answer: "✔ rejects a bad quantity · ✖ says why → expected /qty must be/, got 'input.trim is not a function' · pass 1 · fail 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

const db = {
  async insert(row) {
    if (!row.email) throw new Error('no email')
  },
}
async function signup(row) {
  try {
    await db.insert(row)
    return { ok: true }
  } catch {
    return null // "don't crash the request"
  }
}

test('saves a user', async () => {
  const r = await signup({ email: 'a@x' })
  assert.deepStrictEqual(r, { ok: true })
})
test('a missing email is an error', async () => {
  await assert.rejects(signup({}), /no email/)
})`,
    answer: "✔ saves a user · ✖ a missing email is an error → Missing expected rejection. · pass 1 · fail 1",
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')

let open = 0 // connections in use
function connect() {
  open++
  return { close: () => open-- }
}

function exportCsv(rows) {
  const c = connect()
  if (!rows.length) throw new Error('empty export')
  c.close()
  return rows.join('\\n')
}

test('exports two rows', () => {
  assert.strictEqual(exportCsv(['a', 'b']), 'a\\nb')
  assert.strictEqual(open, 0)
})
test('an empty export closes it', () => {
  assert.throws(() => exportCsv([]), /empty/)
  assert.strictEqual(open, 0)
})`,
    answer: "✔ exports two rows · ✖ an empty export closes it → expected 0, got 1 · pass 1 · fail 1",
  },
]
