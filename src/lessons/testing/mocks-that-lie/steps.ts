import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with Node 20's built-in runner (`node scripts/check-pg-lesson.mjs src/lessons/testing/mocks-that-lie`, which uses
 * scripts/test-reporter.mjs: ✔ / ✖ lines, no timings; a fresh PostgreSQL 18 database per run). Output copied verbatim; identical over
 * repeated runs. The reporter prints each top-level describe when it finishes; the steps reveal its lines as the tests
 * they belong to run.
 */
export const code = `const { describe, test } = require('node:test')
const assert = require('node:assert')
const { Client } = require('pg')

// Reads a user's display name. Bug: the column
// is display_name; displayName never exists.
async function nameOf(db, id) {
  const r = await db.query(
    'select * from users where id = $1', [id])
  return r.rows[0].displayName
}

describe('mocked db', () => {
  // Written by reading nameOf(), not the database.
  const db = {
    query: async () => ({
      rows: [{ displayName: 'Ana' }],
    }),
  }
  test('returns the display name', async () => {
    assert.strictEqual(await nameOf(db, 1), 'Ana')
  })
})

describe('real db', () => {
  test('returns the display name', async () => {
    const db = new Client()
    await db.connect()
    try {
      await db.query(\`create table users
        (id int, display_name text)\`)
      await db.query(
        "insert into users values (1, 'Ana')")
      assert.strictEqual(await nameOf(db, 1), 'Ana')
    } finally {
      await db.end()
    }
  })
})`

/** The code under test, as named on the left pad, and its bugs. */
export const codeLabel = 'nameOf()'
export const bugs = [{ id: 'col', label: 'displayName' }]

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
    title: 'Code that reads a column',
    caption:
      'nameOf() returns r.rows[0].displayName. The table’s column is display_name, so in production it returns undefined for every user.',
    line: 10,
    bug: 'col',
    pieces: [],
    results: [
      {
        id: 'r1',
        label: 'mocked db',
        state: 'none',
      },
      {
        id: 'r2',
        label: 'real db',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'A mock written from the code',
    caption:
      'The test replaces the database with an object whose query() returns one row. That row has displayName because nameOf() asks for displayName, not because any table does.',
    line: 17,
    bug: 'col',
    test: 'mocked db',
    pieces: [
      {
        id: 'm-db',
        label: 'mock db',
        kind: 'double',
      },
      {
        id: 'm-row',
        label: '{ displayName }',
        kind: 'lie',
      },
    ],
    results: [
      {
        id: 'r1',
        label: 'mocked db',
        state: 'none',
      },
      {
        id: 'r2',
        label: 'real db',
        state: 'none',
      },
    ],
    out: [],
  },
  {
    title: 'Green',
    caption:
      'nameOf() reads displayName from the made-up row and gets Ana. The test passes: it checked the code against a copy of the code’s own assumption.',
    line: 21,
    bug: 'col',
    test: 'mocked db',
    pieces: [
      {
        id: 'm-db',
        label: 'mock db',
        kind: 'double',
      },
      {
        id: 'm-row',
        label: '{ displayName }',
        kind: 'lie',
      },
      {
        id: 'm-got',
        label: 'got Ana',
        kind: 'run',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked db',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real db',
        state: 'none',
      },
    ],
    out: ['✔ mocked db', '  ✔ returns the display name'],
  },
  {
    title: 'What the mock never looks at',
    caption:
      'The mock ignores its arguments. The SQL, the table name and the column names are never checked, so any query, even an invalid one, would pass this test.',
    line: 9,
    test: 'mocked db',
    pieces: [
      {
        id: 'm-db',
        label: 'mock db',
        kind: 'double',
      },
      {
        id: 'm-sql',
        label: 'the SQL',
        kind: 'never',
      },
      {
        id: 'm-cols',
        label: 'column names',
        kind: 'never',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked db',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real db',
        state: 'none',
      },
    ],
    out: ['✔ mocked db', '  ✔ returns the display name'],
  },
  {
    title: 'A real table',
    caption:
      'The second test connects to a real PostgreSQL database and creates the table the way production has it, with a display_name column.',
    line: 31,
    test: 'real db',
    pieces: [
      {
        id: 'r-db',
        label: 'real Postgres',
        kind: 'run',
      },
      {
        id: 'r-col',
        label: 'display_name',
        kind: 'run',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked db',
        state: 'false',
      },
      {
        id: 'r2',
        label: 'real db',
        state: 'none',
      },
    ],
    out: ['✔ mocked db', '  ✔ returns the display name'],
  },
  {
    title: 'Real rows, real names',
    caption:
      'The real row’s key is display_name. displayName is undefined, and the test fails with the message production would have given a user: expected Ana, got undefined.',
    line: 34,
    bug: 'col',
    test: 'real db',
    pieces: [
      {
        id: 'r-db',
        label: 'real Postgres',
        kind: 'run',
      },
      {
        id: 'r-col',
        label: 'display_name',
        kind: 'run',
      },
      {
        id: 'r-got',
        label: 'got undefined',
        kind: 'caught',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked db',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ real db',
        state: 'caught',
      },
    ],
    out: [
      '✔ mocked db',
      '  ✔ returns the display name',
      '✖ real db',
      "  ✖ returns the display name → expected 'Ana', got undefined",
      'pass 1 · fail 1',
    ],
  },
  {
    title: 'Fix it and the mock breaks',
    caption:
      'Change nameOf() to read display_name and the real test passes. The mocked one then fails, because its row was copied from the old code. A mock written from the code has to be rewritten with it.',
    line: 17,
    test: 'mocked db',
    pieces: [
      {
        id: 'm-db',
        label: 'mock db',
        kind: 'double',
      },
      {
        id: 'm-row',
        label: '{ displayName }',
        kind: 'lie',
      },
    ],
    results: [
      {
        id: 'r1',
        label: '✔ mocked db',
        state: 'false',
      },
      {
        id: 'r2',
        label: '✖ real db',
        state: 'caught',
      },
    ],
    out: [
      '✔ mocked db',
      '  ✔ returns the display name',
      '✖ real db',
      "  ✖ returns the display name → expected 'Ana', got undefined",
      'pass 1 · fail 1',
    ],
  },
]
