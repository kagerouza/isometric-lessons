import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/constraints`, which
 * runs it in a fresh database). Output copied verbatim; identical over three runs. Line 33 polls pg_stat_activity
 * until session b's wait_event_type is 'Lock': b's insert is waiting on a's uncommitted row with the same key.
 */
export const code = `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const taken = async (c) => (await sql(c,
  \`select 1 from users where email = 'ana@x'\`,
)).rowCount > 0
const signUp = (c) =>
  sql(c, \`insert into users values ('ana@x')\`)
const count = async () => (await sql(a,
  'select count(*)::int as n from users')).rows[0].n
const waitsFor = async (c) => (await sql(a,
  \`select wait_event_type as w from pg_stat_activity
   where pid = $1\`, c.processID)).rows[0].w

async function main() {
  await a.connect(); await b.connect()
  await sql(a, 'create table users (email text)')

  await sql(a, 'begin'); await sql(b, 'begin')
  console.log('a: taken?', await taken(a))
  console.log('b: taken?', await taken(b))
  await signUp(a); await sql(a, 'commit')
  await signUp(b); await sql(b, 'commit')
  console.log('rows for ana@x:', await count())

  await sql(a, 'truncate users')
  await sql(a, \`alter table users
    add constraint one_email unique (email)\`)
  await sql(a, 'begin'); await sql(b, 'begin')
  await signUp(a)
  const later = signUp(b).catch((e) => e.message)
  while (await waitsFor(b) !== 'Lock');
  console.log('b waits for a to finish')
  await sql(a, 'commit')
  console.log('b:', await later)
  await sql(b, 'rollback')
  console.log('rows for ana@x:', await count())
  await a.end(); await b.end()
}
main()`

export type Who = 'a' | 'b'

export interface Session {
  /** idle · open: inside BEGIN · waiting: blocked on another transaction · done: committed · failed: got an error. */
  tx: 'idle' | 'open' | 'waiting' | 'done' | 'failed'
  /** What this session's last check returned, if anything. */
  holds?: string
}

export interface Row {
  id: string
  /** pending: inserted, not yet committed · ok: committed · dup: a committed duplicate. */
  state: 'pending' | 'ok' | 'dup'
}

export interface Step extends BaseStep {
  rows: Row[]
  /** Whether the unique constraint (and its index) exists. */
  unique: boolean
  sessions: Record<Who, Session>
  /** The statement arriving at the table this step. */
  stmt?: { by: Who; label: string; id: string }
}

const idle: Session = { tx: 'idle' }
const OUT1 = ['a: taken? false', 'b: taken? false', 'rows for ana@x: 2']
const OUT2 = [...OUT1, 'b waits for a to finish']
const OUT3 = [...OUT2, 'b: duplicate key value violates unique constraint "one_email"']

export const steps: Step[] = [
  {
    title: 'A table with no rule',
    caption:
      'users has one column, email, and nothing says it must be unique. The application promises to check before it inserts. Two sessions, a and b, sign up the same address at the same time.',
    line: 18,
    rows: [],
    unique: false,
    sessions: { a: idle, b: idle },
    out: [],
  },
  {
    title: 'a checks: free',
    caption: 'a opens a transaction and looks for ana@x. No row, so the address looks free.',
    line: 21,
    rows: [],
    unique: false,
    sessions: { a: { tx: 'open', holds: 'taken? false' }, b: { tx: 'open' } },
    stmt: { by: 'a', label: 'a: select', id: 's-a' },
    out: ['a: taken? false'],
  },
  {
    title: 'b checks: also free',
    caption:
      'b runs the same check before a has inserted anything. It also gets no row. Both checks are correct for the moment they ran.',
    line: 22,
    rows: [],
    unique: false,
    sessions: { a: { tx: 'open', holds: 'taken? false' }, b: { tx: 'open', holds: 'taken? false' } },
    stmt: { by: 'b', label: 'b: select', id: 's-b' },
    out: OUT1.slice(0, 2),
  },
  {
    title: 'a inserts and commits',
    caption: 'a acts on its check: it inserts ana@x and commits. One row, as intended.',
    line: 23,
    rows: [{ id: 'r1', state: 'ok' }],
    unique: false,
    sessions: { a: { tx: 'done', holds: 'taken? false' }, b: { tx: 'open', holds: 'taken? false' } },
    stmt: { by: 'a', label: 'a: insert', id: 'i-a' },
    out: OUT1.slice(0, 2),
  },
  {
    title: 'b inserts a duplicate',
    caption:
      'b acts on its own check, which is now out of date. Nothing in the database forbids a second ana@x, so the insert succeeds and b commits.',
    line: 24,
    rows: [
      { id: 'r1', state: 'ok' },
      { id: 'r2', state: 'dup' },
    ],
    unique: false,
    sessions: { a: idle, b: { tx: 'done', holds: 'taken? false' } },
    stmt: { by: 'b', label: 'b: insert', id: 'i-b' },
    out: OUT1.slice(0, 2),
  },
  {
    title: 'Two accounts, one email',
    caption:
      'The check passed twice because a session cannot see rows another session has not committed yet. Check-then-insert in code is a race, however carefully it is written.',
    line: 25,
    rows: [
      { id: 'r1', state: 'ok' },
      { id: 'r2', state: 'dup' },
    ],
    unique: false,
    sessions: { a: idle, b: idle },
    out: OUT1,
  },
  {
    title: 'Add a UNIQUE constraint',
    caption:
      'Same table, emptied, now with unique (email). Postgres enforces it with a unique index: every insert must look up its key there before it can succeed.',
    line: 29,
    rows: [],
    unique: true,
    sessions: { a: idle, b: idle },
    out: OUT1,
  },
  {
    title: 'a inserts, not yet committed',
    caption:
      'a inserts ana@x inside a transaction. The row and its index entry exist but are uncommitted: other sessions cannot see the row yet.',
    line: 31,
    rows: [{ id: 'r1', state: 'pending' }],
    unique: true,
    sessions: { a: { tx: 'open' }, b: { tx: 'open' } },
    stmt: { by: 'a', label: 'a: insert', id: 'i-a2' },
    out: OUT1,
  },
  {
    title: 'b waits on the index',
    caption:
      'b inserts the same email. The index finds a\u2019s uncommitted entry for that key. b cannot know yet whether a will commit, so it waits; the server reports wait_event_type Lock.',
    line: 34,
    rows: [{ id: 'r1', state: 'pending' }],
    unique: true,
    sessions: { a: { tx: 'open' }, b: { tx: 'waiting' } },
    stmt: { by: 'b', label: 'b: insert', id: 'i-b2' },
    out: OUT2,
  },
  {
    title: 'a commits, b fails',
    caption:
      'a commits, so the key is taken for good, and b\u2019s insert fails with a unique violation. Had a rolled back, b\u2019s insert would have succeeded instead.',
    line: 36,
    rows: [{ id: 'r1', state: 'ok' }],
    unique: true,
    sessions: { a: { tx: 'done' }, b: { tx: 'failed' } },
    out: OUT3,
  },
  {
    title: 'One row, whatever the timing',
    caption:
      'b rolls back and the table keeps one row. Keep the check in code for a friendly message, but let the constraint decide, and turn its error into "email taken".',
    line: 38,
    rows: [{ id: 'r1', state: 'ok' }],
    unique: true,
    sessions: { a: idle, b: idle },
    out: [...OUT3, 'rows for ana@x: 1'],
  },
]
