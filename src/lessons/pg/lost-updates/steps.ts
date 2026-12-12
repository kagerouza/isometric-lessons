import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/lost-updates`, which
 * runs it in a fresh database). Output copied verbatim; identical over repeated runs. Line 30 polls pg_blocking_pids()
 * until session b is blocked by another backend (read live from the lock table, unlike pg_stat_activity, which a
 * transaction may see as a snapshot), so "b is waiting" is a fact read from the server, not a timing guess.
 */
export const code = `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const read = async (c, lock = '') => (await sql(c,
  \`select balance from acct \${lock}\`)
).rows[0].balance
const write = (c, v) =>
  sql(c, 'update acct set balance = $1', v)
const blockers = async (c) => (await sql(a,
  'select pg_blocking_pids($1) as p', c.processID,
)).rows[0].p

async function main() {
  await a.connect(); await b.connect()
  await sql(a, 'create table acct (balance int)')
  await sql(a, 'insert into acct values (100)')

  await sql(a, 'begin'); await sql(b, 'begin')
  const x = await read(a)
  const y = await read(b)
  await write(a, x + 50); await sql(a, 'commit')
  await write(b, y + 30); await sql(b, 'commit')
  console.log('read, add, write:', await read(a))

  await write(a, 100)
  await sql(a, 'begin'); await sql(b, 'begin')
  const x2 = await read(a, 'for update')
  const later = read(b, 'for update')
  while ((await blockers(b)).length === 0);
  console.log('b is waiting for a lock')
  await write(a, x2 + 50); await sql(a, 'commit')
  const y2 = await later
  await write(b, y2 + 30); await sql(b, 'commit')
  console.log('for update:', await read(a))

  await write(a, 100)
  const add =
    'update acct set balance = balance + $1'
  await Promise.all([
    sql(a, add, 50), sql(b, add, 30)])
  console.log('balance + n:', await read(a))
  await a.end(); await b.end()
}
main()`

export type Who = 'a' | 'b'

export interface Session {
  /** idle: no transaction · open: inside BEGIN · waiting: blocked on a row lock · done: just committed. */
  tx: 'idle' | 'open' | 'waiting' | 'done'
  /** The value this session read into JavaScript, if any. */
  holds?: string
}

export interface Step extends BaseStep {
  balance: number
  /** The row's tone: rest (committed), write (being written this step), lost (a committed write was overwritten). */
  row: 'rest' | 'write' | 'lost'
  /** Who holds the row lock taken by FOR UPDATE or an UPDATE. */
  lock?: Who
  sessions: Record<Who, Session>
  /** The statement arriving at the table this step, and who sent it (both: sent at the same time). */
  stmt?: { by: Who | 'both'; label: string; id: string }
}

const idle: Session = { tx: 'idle' }
const OUT1 = ['read, add, write: 130']
const OUT2 = [...OUT1, 'b is waiting for a lock']
const OUT3 = [...OUT2, 'for update: 180']

export const steps: Step[] = [
  {
    title: 'One row, two sessions',
    caption:
      'The table holds one balance of 100. a and b are two separate connections, like two requests handled by two server processes at the same moment.',
    line: 17,
    balance: 100,
    row: 'rest',
    sessions: { a: idle, b: idle },
    out: [],
  },
  {
    title: 'Both read 100',
    caption:
      'Both open a transaction and read the balance. A plain SELECT takes no lock, so both get 100 and keep it in a JavaScript variable.',
    line: 21,
    balance: 100,
    row: 'rest',
    sessions: { a: { tx: 'open', holds: 'x = 100' }, b: { tx: 'open', holds: 'y = 100' } },
    stmt: { by: 'b', label: 'b: select', id: 'sel-b' },
    out: [],
  },
  {
    title: 'a writes 150',
    caption:
      'a computes 100 + 50 in JavaScript and writes the result, then commits. The row now says 150. So far, correct.',
    line: 22,
    balance: 150,
    row: 'write',
    sessions: { a: { tx: 'done', holds: 'x = 100' }, b: { tx: 'open', holds: 'y = 100' } },
    stmt: { by: 'a', label: 'a: set 150', id: 'w-a1' },
    out: [],
  },
  {
    title: 'b writes 130 over it',
    caption:
      'b still holds the 100 it read before a wrote. It writes 100 + 30 = 130 and commits. a\u2019s +50 is gone, and no statement failed.',
    line: 23,
    balance: 130,
    row: 'lost',
    sessions: { a: idle, b: { tx: 'done', holds: 'y = 100' } },
    stmt: { by: 'b', label: 'b: set 130', id: 'w-b1' },
    out: [],
  },
  {
    title: 'A lost update',
    caption:
      'The balance should be 180. Each statement was right on its own; the bug is the gap between reading and writing, where another session can commit.',
    line: 24,
    balance: 130,
    row: 'lost',
    sessions: { a: idle, b: idle },
    out: OUT1,
  },
  {
    title: 'FOR UPDATE locks the row',
    caption:
      'Same race, after a reset to 100. This time a reads with SELECT … FOR UPDATE. It gets 100 and a row lock that it holds until its transaction ends.',
    line: 28,
    balance: 100,
    row: 'rest',
    lock: 'a',
    sessions: { a: { tx: 'open', holds: 'x2 = 100' }, b: { tx: 'open' } },
    stmt: { by: 'a', label: 'a: for update', id: 'fu-a' },
    out: OUT1,
  },
  {
    title: 'b has to wait',
    caption:
      'b asks for the same row FOR UPDATE and blocks: pg_blocking_pids() names a as the session in its way. b gets no value yet, so it cannot compute from a stale one.',
    line: 31,
    balance: 100,
    row: 'rest',
    lock: 'a',
    sessions: { a: { tx: 'open', holds: 'x2 = 100' }, b: { tx: 'waiting' } },
    stmt: { by: 'b', label: 'b: for update', id: 'fu-b' },
    out: OUT2,
  },
  {
    title: 'a commits, b wakes up',
    caption:
      'a writes 150 and commits, which releases its lock. b\u2019s waiting SELECT now finishes and returns 150, the committed value, and b holds the lock.',
    line: 33,
    balance: 150,
    row: 'write',
    lock: 'b',
    sessions: { a: idle, b: { tx: 'open', holds: 'y2 = 150' } },
    stmt: { by: 'a', label: 'a: set 150', id: 'w-a2' },
    out: OUT2,
  },
  {
    title: 'Nothing is lost',
    caption:
      'b writes 150 + 30 = 180 and commits. Both additions survive. The cost: b waited for a, so locked rows serialize the sessions that touch them.',
    line: 35,
    balance: 180,
    row: 'write',
    sessions: { a: idle, b: { tx: 'done', holds: 'y2 = 150' } },
    stmt: { by: 'b', label: 'b: set 180', id: 'w-b2' },
    out: OUT3,
  },
  {
    title: 'Let the database add',
    caption:
      'Simpler still: send balance = balance + n and do no arithmetic in JavaScript. Each UPDATE locks the row, and the second one re-reads it after the first commits.',
    line: 41,
    balance: 180,
    row: 'write',
    sessions: { a: { tx: 'done' }, b: { tx: 'done' } },
    stmt: { by: 'both', label: 'a +50 · b +30', id: 'add' },
    out: OUT3,
  },
  {
    title: 'Two fixes, one rule',
    caption:
      'Never write back a value you computed from an earlier read unless that row is locked. Prefer an atomic UPDATE; use FOR UPDATE when the decision needs logic in code.',
    line: 42,
    balance: 180,
    row: 'rest',
    sessions: { a: idle, b: idle },
    out: [...OUT3, 'balance + n: 180'],
  },
]
