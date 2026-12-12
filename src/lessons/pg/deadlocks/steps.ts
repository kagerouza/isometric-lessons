import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/deadlocks`, a fresh
 * database per run). Output copied verbatim; identical over repeated runs. With both sessions at the default
 * deadlock_timeout (1 s) the victim varied between runs, so line 22 lowers b's to 100 ms: b's deadlock check runs first
 * and b is the one cancelled. A third connection, watch, polls pg_stat_activity, because a blocked connection cannot.
 */
export const code = `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const watch = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const take = (c, id) => sql(c,
  'update acct set n = n - 1 where id = $1', id)
  .then(() => 'ok', (e) => e.code)
const waiting = async (c) => {
  const q = \`select wait_event_type as w
    from pg_stat_activity where pid = $1\`
  while ((await sql(watch, q, c.processID))
    .rows[0].w !== 'Lock');
}

async function main() {
  for (const c of [a, b, watch]) await c.connect()
  await sql(a, \`create table acct (id int, n int);
    insert into acct values (1, 5), (2, 5)\`)

  // b runs its deadlock check after 100 ms
  await sql(b, "set deadlock_timeout = '100ms'")
  await sql(a, 'begin'); await sql(b, 'begin')
  await take(a, 1); await take(b, 2)
  const pa = take(a, 2)
  await waiting(a)
  console.log('a waits for b')
  const pb = take(b, 1)
  console.log('a:', await pa)
  console.log('b:', await pb)
  await sql(a, 'commit'); await sql(b, 'rollback')

  await sql(a, 'begin'); await sql(b, 'begin')
  await take(a, 1)
  const pb2 = take(b, 1)
  await waiting(b)
  console.log('same order: b waits for a')
  await take(a, 2); await sql(a, 'commit')
  console.log('b:', await pb2, await take(b, 2))
  await sql(b, 'commit')
  const r = await sql(a,
    'select n from acct order by id')
  console.log('n:', ...r.rows.map((x) => x.n))
  for (const c of [a, b, watch]) await c.end()
}
main()`

export type Who = 'a' | 'b'

export interface Row {
  id: 1 | 2
  n: number
  /** Who holds this row's lock, if anyone. */
  lock?: Who
  /** Lit: the lock was taken this step. */
  taken?: boolean
}

export interface Session {
  /** idle · open: in a transaction · waiting: blocked on a row lock · done: committed · failed: got 40P01. */
  tx: 'idle' | 'open' | 'waiting' | 'done' | 'failed'
  /** The row it is waiting for. */
  wants?: 1 | 2
}

export interface Step extends BaseStep {
  rows: Row[]
  sessions: Record<Who, Session>
  stmt?: { by: Who; label: string; id: string }
  /** Each session waits for the other: a cycle no amount of waiting can end. */
  cycle?: boolean
}

const idle: Session = { tx: 'idle' }
const R = (n1: number, n2: number, l1?: Who, l2?: Who, taken?: 1 | 2): Row[] => [
  { id: 1, n: n1, lock: l1, taken: taken === 1 },
  { id: 2, n: n2, lock: l2, taken: taken === 2 },
]
const O1 = ['a waits for b']
const O2 = [...O1, 'a: ok', 'b: 40P01']
const O3 = [...O2, 'same order: b waits for a']
const O4 = [...O3, 'b: ok ok']
const O5 = [...O4, 'n: 2 2']

export const steps: Step[] = [
  {
    title: 'Two rows, two sessions',
    caption:
      'Two accounts with n = 5. Each session will take 1 from both, in its own transaction. An UPDATE locks the row it changes until the transaction ends.',
    line: 19,
    rows: R(5, 5),
    sessions: { a: idle, b: idle },
    out: [],
  },
  {
    title: 'Opposite order',
    caption:
      'a starts with row 1 and b starts with row 2. Each gets its lock at once: so far nobody waits.',
    line: 24,
    rows: R(4, 4, 'a', 'b'),
    sessions: { a: { tx: 'open' }, b: { tx: 'open' } },
    stmt: { by: 'b', label: 'b: take 2', id: 'b2' },
    out: [],
  },
  {
    title: 'a waits for b',
    caption:
      'a now asks for row 2, which b holds, and blocks. That is a normal wait: it ends when b commits or rolls back. watch confirms a\u2019s wait_event_type is Lock.',
    line: 27,
    rows: R(4, 4, 'a', 'b'),
    sessions: { a: { tx: 'waiting', wants: 2 }, b: { tx: 'open' } },
    stmt: { by: 'a', label: 'a: take 2', id: 'a2' },
    out: O1,
  },
  {
    title: 'b waits for a: a cycle',
    caption:
      'b asks for row 1, which a holds, and blocks too. Now a waits for b and b waits for a. Neither can ever finish, so neither lock is ever released.',
    line: 28,
    rows: R(4, 4, 'a', 'b'),
    sessions: { a: { tx: 'waiting', wants: 2 }, b: { tx: 'waiting', wants: 1 } },
    stmt: { by: 'b', label: 'b: take 1', id: 'b1' },
    cycle: true,
    out: O1,
  },
  {
    title: 'Postgres breaks it',
    caption:
      'Waiting longer than deadlock_timeout makes a session check the wait graph. b checks first, finds the cycle and cancels itself with 40P01. Its transaction aborts: its update of row 2 is undone and the lock goes.',
    line: 30,
    rows: R(4, 5, 'a'),
    sessions: { a: { tx: 'waiting', wants: 2 }, b: { tx: 'failed' } },
    out: O1,
  },
  {
    title: 'a gets row 2',
    caption:
      'With b gone, a\u2019s wait ends and its update succeeds. One transaction is lost: the application must retry b\u2019s work, like after a serialization failure.',
    line: 31,
    rows: R(4, 4, 'a', 'a', 2),
    sessions: { a: { tx: 'open' }, b: { tx: 'failed' } },
    out: O2,
  },
  {
    title: 'a commits, b rolls back',
    caption: 'a commits both changes and b rolls back. Both rows now hold 4, and all locks are released.',
    line: 31,
    rows: R(4, 4),
    sessions: { a: { tx: 'done' }, b: idle },
    out: O2,
  },
  {
    title: 'Same order this time',
    caption:
      'Now both sessions take row 1 first. a gets it; b asks for row 1 and waits. b holds nothing yet, so it cannot block a.',
    line: 37,
    rows: R(3, 4, 'a'),
    sessions: { a: { tx: 'open' }, b: { tx: 'waiting', wants: 1 } },
    stmt: { by: 'b', label: 'b: take 1', id: 'b1-again' },
    out: O3,
  },
  {
    title: 'a finishes, b goes next',
    caption:
      'a takes row 2, which is free, and commits. Its lock on row 1 is released and b\u2019s waiting update goes through.',
    line: 38,
    rows: R(2, 3, 'b', undefined, 1),
    sessions: { a: { tx: 'done' }, b: { tx: 'open' } },
    stmt: { by: 'a', label: 'a: commit', id: 'a-commit' },
    out: O3,
  },
  {
    title: 'Both succeed',
    caption:
      'b takes row 2 and commits. Same work, a wait instead of a deadlock, and nothing to retry.',
    line: 40,
    rows: R(2, 2, 'b', 'b', 2),
    sessions: { a: idle, b: { tx: 'done' } },
    stmt: { by: 'b', label: 'b: take 2', id: 'b2-again' },
    out: O4,
  },
  {
    title: 'Lock in one order',
    caption:
      'Both accounts lost 2. Deadlocks come from taking the same locks in different orders. Sort what you lock, for example by id, and the cycle cannot form.',
    line: 43,
    rows: R(2, 2),
    sessions: { a: idle, b: idle },
    out: O5,
  },
]
