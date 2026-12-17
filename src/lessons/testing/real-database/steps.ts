import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 26's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/real-database`, which uses
 * scripts/test-reporter.mjs: ✔ / ✖ lines, no timings; a fresh PostgreSQL 18 database per run). Output copied verbatim; identical over
 * repeated runs. The reporter prints each top-level describe when it finishes; the steps reveal its lines as the tests
 * they belong to run.
 */
export const code = `const { describe, test, before, after, beforeEach,
  afterEach } = require('node:test')
const assert = require('node:assert')
const { Client } = require('pg')

// The tag's id, creating the tag if it's new.
async function tagId(db, name) {
  const r = await db.query(\`insert into tags (name)
    values ($1) on conflict (name) do nothing
    returning id\`, [name])
  return r.rows[0].id // bug: no row if it exists
}

describe('mock query', () => {
  const db = {
    query: async () => ({ rows: [{ id: 1 }] }),
  }
  test('same tag twice, same id', async () => {
    const a = await tagId(db, 'js')
    assert.strictEqual(await tagId(db, 'js'), a)
  })
})

describe('real database', () => {
  const db = new Client()
  before(async () => {
    await db.connect()
    await db.query(\`create table tags
      (id serial primary key, name text unique)\`)
  })
  beforeEach(() => db.query('begin'))
  afterEach(() => db.query('rollback'))
  after(() => db.end())

  test('same tag twice, same id', async () => {
    const a = await tagId(db, 'js')
    assert.strictEqual(await tagId(db, 'js'), a)
  })
  test('each test starts empty', async () => {
    const r = await db.query('select * from tags')
    assert.strictEqual(r.rowCount, 0)
  })
})`

/** The code under test, as named on the left pad, and its bugs. */
export const codeLabel = 'tagId()'
export const bugs = [{ id: 'row', label: 'no row back' }]

/**
 * A piece of the test being stepped through. run: the real thing, executing now · double: a stand-in (stub, spy,
 * fake, mock) · lie: what a double says that the real thing would not · never: never checked · caught: a check that
 * ran and caught the bug · ok: a check that ran and is right to pass.
 */
export interface Piece {
  id: string
  label: string
  kind: 'run' | 'double' | 'lie' | 'never' | 'caught' | 'ok'
}

/** One test's line in the runner's report. false: green on broken code · caught: red because of the bug · ok: an earned pass. */
export interface Result {
  id: string
  label: string
  state: 'none' | 'false' | 'caught' | 'ok'
}

export interface Step extends BaseStep {
  /** Which bug the step is about, if any. */
  bug?: string
  /** The test being stepped through. */
  test?: string
  pieces: Piece[]
  results: Result[]
}

export const steps: Step[] = [
  {
    title: 'Insert, or find the existing tag',
    caption:
      'tagId() inserts a tag and returns its id. When the tag already exists, ON CONFLICT DO NOTHING inserts nothing, RETURNING returns no row, and rows[0] is undefined.',
    line: 11,
    bug: 'row',
    pieces: [],
    results: [
      {
        id: 'r1',
        label: 'mock: same id',
        state: 'none',
      },
      {
        id: 'r2',
        label: 'real: same id',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: empty',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'A mock query function',
    caption:
      'The first test stands in a query() that returns id 1 whatever SQL it is given. It would return id 1 for a typo, a missing table or a conflict.',
    line: 16,
    test: 'mock: same id',
    pieces: [
      {
        id: 'm-q',
        label: 'query → id 1',
        kind: 'double',
      },
      {
        id: 'm-sql',
        label: 'the SQL',
        kind: 'never',
      },
    ],
    results: [
      {
        id: 'r1',
        label: 'mock: same id',
        state: 'none',
      },
      {
        id: 'r2',
        label: 'real: same id',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: empty',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'Green',
    caption:
      'Both calls get id 1 from the mock, so they match. The conflict that breaks the second call can’t happen: there is no table and no unique index.',
    line: 20,
    bug: 'row',
    test: 'mock: same id',
    pieces: [
      {
        id: 'm-q',
        label: 'query → id 1',
        kind: 'double',
      },
      {
        id: 'm-sql',
        label: 'the SQL',
        kind: 'never',
      },
      {
        id: 'm-eq',
        label: '1 === 1',
        kind: 'run',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mock: same id',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real: same id',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: empty',
        state: 'none',
      },
    ],
    out: ['✔ mock query', '  ✔ same tag twice, same id'],
  },
  {
    title: 'A real table',
    caption:
      'The second suite connects to a real PostgreSQL database once and creates tags with a unique name, exactly as production does.',
    line: 29,
    test: 'real: same id',
    pieces: [
      {
        id: 'r-db',
        label: 'real Postgres',
        kind: 'run',
      },
      {
        id: 'r-uniq',
        label: 'name unique',
        kind: 'run',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mock: same id',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real: same id',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: empty',
        state: 'none',
      },
    ],
    out: ['✔ mock query', '  ✔ same tag twice, same id'],
  },
  {
    title: 'One transaction per test',
    caption:
      'beforeEach opens a transaction and afterEach rolls it back. Every test sees the table as before() left it, whatever the previous test wrote.',
    line: 31,
    test: 'real: same id',
    pieces: [
      {
        id: 't-begin',
        label: 'begin',
        kind: 'run',
      },
      {
        id: 't-body',
        label: 'the test',
        kind: 'double',
      },
      {
        id: 't-rb',
        label: 'rollback',
        kind: 'run',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mock: same id',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real: same id',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: empty',
        state: 'none',
      },
    ],
    out: ['✔ mock query', '  ✔ same tag twice, same id'],
  },
  {
    title: 'The first insert',
    caption: 'tagId(db, js) inserts the tag. RETURNING gives back its new id, and a holds it.',
    line: 36,
    test: 'real: same id',
    pieces: [
      {
        id: 't-begin',
        label: 'begin',
        kind: 'run',
      },
      {
        id: 't-i1',
        label: 'insert js → id',
        kind: 'run',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mock: same id',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real: same id',
        state: 'none',
      },
      {
        id: 'r3',
        label: 'real: empty',
        state: 'none',
      },
    ],
    out: ['✔ mock query', '  ✔ same tag twice, same id'],
  },
  {
    title: 'The second insert returns nothing',
    caption:
      'The unique index refuses a second js, ON CONFLICT skips it, and RETURNING has no row. rows[0].id throws a TypeError: the bug, found in the database that causes it.',
    line: 37,
    bug: 'row',
    test: 'real: same id',
    pieces: [
      {
        id: 't-begin',
        label: 'begin',
        kind: 'run',
      },
      {
        id: 't-i1',
        label: 'insert js → id',
        kind: 'run',
      },
      {
        id: 't-i2',
        label: 'insert js → []',
        kind: 'caught',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mock: same id',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ real: same id',
        state: 'caught',
      },
      {
        id: 'r3',
        label: 'real: empty',
        state: 'none',
      },
    ],
    out: ['✔ mock query', '  ✔ same tag twice, same id'],
  },
  {
    title: 'Rolled back, so it starts empty',
    caption:
      'The failed test’s rows were rolled back. The next test finds 0 rows, so tests can run in any order and never share data. This pass is earned.',
    line: 41,
    test: 'real: empty',
    pieces: [
      {
        id: 'e-begin',
        label: 'begin',
        kind: 'run',
      },
      {
        id: 'e-rows',
        label: 'rows: 0',
        kind: 'ok',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mock: same id',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ real: same id',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '✔ real: empty',
        state: 'ok',
      },
    ],
    out: [
      '✔ mock query',
      '  ✔ same tag twice, same id',
      '✖ real database',
      "  ✖ same tag twice, same id → TypeError: Cannot read properties of undefined (reading 'id')",
      '  ✔ each test starts empty',
      'pass 2 · fail 1',
    ],
  },
  {
    title: 'What only a real database checks',
    caption:
      'SQL syntax, column names, constraints, NULL rules, types (count comes back as a string) and what RETURNING really returns. Run repository tests against the real database.',
    line: 9,
    pieces: [],
    results: [
      {
        id: 'r1',
        label: '✔ mock: same id',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ real: same id',
        state: 'caught',
      },
      {
        id: 'r3',
        label: '✔ real: empty',
        state: 'ok',
      },
    ],
    out: [
      '✔ mock query',
      '  ✔ same tag twice, same id',
      '✖ real database',
      "  ✖ same tag twice, same id → TypeError: Cannot read properties of undefined (reading 'id')",
      '  ✔ each test starts empty',
      'pass 2 · fail 1',
    ],
  },
]
