import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/conc/check-then-act`, which
 * runs it in a fresh database). Output copied verbatim; identical over repeated runs. One Client runs queries in the
 * order they were sent, so both SELECTs (sent at lines 7–8 by a and b) finish before either INSERT is sent: the same
 * interleaving two server processes produce under load, made deterministic.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

// Check, then act: the await between them is a gap.
async function signup(email) {
  const found = await q(
    'select 1 from users where email = $1', email)
  if (found.rowCount > 0) return 'taken'
  await q('insert into users values ($1)', email)
  return 'created'
}

// Act, and let the database check in the same step.
async function signupSafe(email) {
  const r = await q(
    \`insert into safe values ($1)
     on conflict (email) do nothing\`, email)
  return r.rowCount === 1 ? 'created' : 'taken'
}

const count = async (t) => (await q(
  \`select count(*)::int as n from \${t}\`)).rows[0].n

async function main() {
  await db.connect()
  await q('create table users (email text)')
  await q('create table safe (email text unique)')

  const a = signup('ana@x')
  const b = signup('ana@x')
  console.log('check, then act:', await a, await b)
  console.log('accounts:', await count('users'))

  const c = signupSafe('ana@x')
  const d = signupSafe('ana@x')
  console.log('on conflict:', await c, await d)
  console.log('accounts:', await count('safe'))
  await db.end()
}
main()`

export type Who = 'a' | 'b'

export interface Req {
  /** idle · waiting (an await is pending) · decided (the check came back) · created · taken. */
  state: 'idle' | 'waiting' | 'decided' | 'created' | 'taken'
  /** What the request learned from the database, shown as a block on its pad. */
  knows?: string
}

export interface Step extends BaseStep {
  /** Rows in the table, oldest first; dup marks a second account for the same email. */
  rows: { id: string; label: string; dup?: boolean }[]
  /** Which table the step is about: users (no constraint) or safe (email unique). */
  table: 'users' | 'safe'
  reqs: Record<Who, Req>
  /** The statement arriving at the table this step. */
  stmt?: { by: Who; label: string; id: string }
  /** The second insert hit the unique index: the step where the database said no. */
  refused?: boolean
}

const idle: Req = { state: 'idle' }
const OUT1 = ['check, then act: created created', 'accounts: 2']

export const steps: Step[] = [
  {
    title: 'Two signups, one email',
    caption:
      'Two requests arrive for ana@x at almost the same moment: a double click, or two tabs. Each calls signup(), which checks for the email and creates the account if it is free.',
    line: 31,
    table: 'users',
    rows: [],
    reqs: { a: { state: 'waiting' }, b: { state: 'waiting' } },
    out: [],
  },
  {
    title: 'a checks',
    caption:
      'a sends its SELECT and reaches await. Its function pauses there, and JavaScript is free to run something else until the answer comes back.',
    line: 8,
    table: 'users',
    rows: [],
    reqs: { a: { state: 'waiting' }, b: { state: 'waiting' } },
    stmt: { by: 'a', label: 'a: select', id: 'sel-a' },
    out: [],
  },
  {
    title: 'b checks too',
    caption:
      'The something else is b. It sends the same SELECT before a has its answer. Neither has inserted anything, so both questions are about an empty table.',
    line: 8,
    table: 'users',
    rows: [],
    reqs: { a: { state: 'waiting' }, b: { state: 'waiting' } },
    stmt: { by: 'b', label: 'b: select', id: 'sel-b' },
    out: [],
  },
  {
    title: 'Both see no account',
    caption:
      'Both answers come back with 0 rows. Each request now believes the email is free. That belief is already shared, and nothing will make either one check again.',
    line: 9,
    table: 'users',
    rows: [],
    reqs: { a: { state: 'decided', knows: 'found: 0' }, b: { state: 'decided', knows: 'found: 0' } },
    out: [],
  },
  {
    title: 'a creates the account',
    caption: 'a inserts ana@x and returns created. Correct so far: the email really was free when a checked.',
    line: 10,
    table: 'users',
    rows: [{ id: 'u1', label: 'ana@x' }],
    reqs: { a: { state: 'created', knows: 'found: 0' }, b: { state: 'decided', knows: 'found: 0' } },
    stmt: { by: 'a', label: 'a: insert', id: 'ins-a' },
    out: [],
  },
  {
    title: 'b creates it again',
    caption:
      'b acts on a check that is no longer true. It inserts ana@x a second time and also returns created. Nothing failed, so nothing is logged.',
    line: 10,
    table: 'users',
    rows: [
      { id: 'u1', label: 'ana@x' },
      { id: 'u2', label: 'ana@x', dup: true },
    ],
    reqs: { a: { state: 'created', knows: 'found: 0' }, b: { state: 'created', knows: 'found: 0' } },
    stmt: { by: 'b', label: 'b: insert', id: 'ins-b' },
    out: [],
  },
  {
    title: 'Two accounts',
    caption:
      'The gap between check and act was one await long. Any await there, a query, a fetch or a file read, lets another request in. Tests with one request never see it.',
    line: 33,
    table: 'users',
    rows: [
      { id: 'u1', label: 'ana@x' },
      { id: 'u2', label: 'ana@x', dup: true },
    ],
    reqs: { a: idle, b: idle },
    out: OUT1,
  },
  {
    title: 'Let the database check',
    caption:
      'Same race against a table where email is unique. signupSafe skips the SELECT: it inserts with ON CONFLICT DO NOTHING, so checking and acting are one statement.',
    line: 16,
    table: 'safe',
    rows: [],
    reqs: { a: { state: 'waiting' }, b: { state: 'waiting' } },
    out: OUT1,
  },
  {
    title: 'a gets the row',
    caption:
      'a\u2019s INSERT arrives first and adds ana@x to the table and to its unique index. rowCount is 1, so a returns created.',
    line: 19,
    table: 'safe',
    rows: [{ id: 's1', label: 'ana@x' }],
    reqs: { a: { state: 'created', knows: 'rowCount 1' }, b: { state: 'waiting' } },
    stmt: { by: 'a', label: 'a: insert', id: 'safe-a' },
    out: OUT1,
  },
  {
    title: 'b is refused',
    caption:
      'b\u2019s INSERT finds ana@x already in the index. ON CONFLICT DO NOTHING skips the row instead of raising an error, rowCount is 0, and b returns taken.',
    line: 19,
    table: 'safe',
    rows: [{ id: 's1', label: 'ana@x' }],
    reqs: { a: { state: 'created', knows: 'rowCount 1' }, b: { state: 'taken', knows: 'rowCount 0' } },
    stmt: { by: 'b', label: 'b: insert', id: 'safe-b' },
    refused: true,
    out: OUT1,
  },
  {
    title: 'Make the check part of the act',
    caption:
      'Whoever holds the data must check and act in one step: a unique constraint, an atomic update, a lock. A check in your code is only a hint, true when it ran and maybe not after.',
    line: 38,
    table: 'safe',
    rows: [{ id: 's1', label: 'ana@x' }],
    reqs: { a: idle, b: idle },
    out: [...OUT1, 'on conflict: created taken', 'accounts: 1'],
  },
]
