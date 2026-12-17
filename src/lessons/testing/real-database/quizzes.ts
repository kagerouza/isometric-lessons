/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 26's node:test with
 * scripts/test-reporter.mjs, PostgreSQL 18 in a fresh database), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { describe, test } = require('node:test')
const assert = require('node:assert')
const { Client } = require('pg')

async function rename(db, id, name) {
  await db.query(
    'update tags set nmae = $2 where id = $1',
    [id, name])
}

describe('as submitted', () => {
  test('renames a tag', async (t) => {
    const query = t.mock.fn(async () => ({}))
    await rename({ query }, 1, 'node')
    const [sql] = query.mock.calls[0].arguments
    assert.match(sql, /update tags/)
  })
})

describe('against postgres', () => {
  test('renames a tag', async () => {
    const db = new Client()
    await db.connect()
    await db.query(\`create table tags
      (id int, name text)\`)
    try {
      await rename(db, 1, 'node')
    } finally {
      await db.end()
    }
  })
})`,
    answer:
      '✔ as submitted ·   ✔ renames a tag · ✖ against postgres ·   ✖ renames a tag → error: column "nmae" of relation "tags" does not exist · pass 1 · fail 1',
  },
  {
    code: `const { test, before, after } = require('node:test')
const assert = require('node:assert')
const { Client } = require('pg')

const db = new Client()
before(async () => {
  await db.connect()
  await db.query('create table tags (name text)')
})
after(() => db.end())

test('adds a tag', async () => {
  await db.query("insert into tags values ('js')")
  const r = await db.query('select * from tags')
  assert.strictEqual(r.rowCount, 1)
})
test('starts empty', async () => {
  const r = await db.query('select * from tags')
  assert.strictEqual(r.rowCount, 0)
})`,
    answer: '✔ adds a tag · ✖ starts empty → expected 0, got 1 · pass 1 · fail 1',
  },
  {
    code: `const { test } = require('node:test')
const assert = require('node:assert')
const { Client } = require('pg')

// Active posts are the ones never deleted.
const ACTIVE =
  'select * from posts where deleted_at = null'

test('finds the active post', async () => {
  const db = new Client()
  await db.connect()
  await db.query(\`create table posts as select *
    from (values (1, null::timestamptz),
      (2, now())) as t (id, deleted_at)\`)
  const r = await db.query(ACTIVE)
  await db.end()
  assert.strictEqual(r.rowCount, 1)
})`,
    answer: '✖ finds the active post → expected 1, got 0 · pass 0 · fail 1',
  },
]
