import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/connection-pooling`,
 * which runs it in a fresh database). Output copied verbatim; identical over repeated runs. The pids themselves differ
 * every run, so the sample only prints how many distinct backends served the five queries.
 *
 * Why lines 19–23 reuse one connection: node-postgres keeps idle clients in a list and hands out the one released most
 * recently, so three awaited pool.query calls in a row get the same client. Under real traffic which client a call
 * gets depends on timing, so the bug appears at random instead of every time.
 */
export const code = `const { Pool } = require('pg')
const pool = new Pool({ max: 2 })
const add = "insert into log values ('b')"
const left = async () => (await pool.query(
  'select count(*)::int as n from log')).rows[0].n

async function main() {
  const five = [1, 2, 3, 4, 5].map(() => pool.query(
    'select pg_backend_pid() as pid,' +
    ' pg_sleep(0.05)'))
  console.log('connections:', pool.totalCount,
    'waiting:', pool.waitingCount)
  const pids = (await Promise.all(five))
    .map((r) => r.rows[0].pid)
  console.log('backends used:', new Set(pids).size)
  await pool.query('create table log (who text)')

  // request a opens a transaction via the pool...
  await pool.query('begin')
  // ...request b writes in the meantime...
  await pool.query(add)
  // ...and request a rolls back.
  await pool.query('rollback')
  console.log('pool.query:', await left(), 'rows')

  const a = await pool.connect()
  await a.query('begin')
  await pool.query(add)
  await a.query('rollback')
  a.release()
  console.log('pool.connect:', await left(), 'rows')
  console.log('idle:', pool.idleCount)
  await pool.end()
}
main()`

export type Conn = 1 | 2

export interface Link {
  /** idle: free in the pool · busy: running a query · tx: idle in the pool but inside an open transaction ·
   * held: checked out by pool.connect() for one request. */
  state: 'idle' | 'busy' | 'tx' | 'held'
  /** What it is doing, for the plate label. */
  label?: string
}

export interface Step extends BaseStep {
  /** The connections the pool has opened, each with its server backend. */
  conns: Partial<Record<Conn, Link>>
  /** Requests waiting in the pool for a free connection. */
  waiting: string[]
  /** Rows in table log, if it exists. */
  rows?: number
  /** The rows exist only inside an open, uncommitted transaction. */
  pending?: boolean
  /** The statement arriving at the server this step. */
  stmt?: { label: string; id: string; conn: Conn }
  /** A request's write was undone by someone else's rollback. */
  lost?: boolean
}

const O1 = ['connections: 2 waiting: 3']
const O2 = [...O1, 'backends used: 2']
const O3 = [...O2, 'pool.query: 0 rows']
const O4 = [...O3, 'pool.connect: 1 rows']

const idle = { state: 'idle' } as const
const both = { 1: idle, 2: idle }

export const steps: Step[] = [
  {
    title: 'A pool with room for two',
    caption:
      'Every connection is a separate server process with its own memory, and opening one takes a TCP handshake, authentication and a fork. The pool keeps a few open and lends them out. Here: at most 2.',
    line: 2,
    conns: {},
    waiting: [],
    out: [],
  },
  {
    title: 'Five queries at once',
    caption:
      'Five pool.query calls start without waiting for each other. The pool opens two connections for the first two queries and queues the other three.',
    line: 9,
    conns: { 1: { state: 'busy', label: 'query 1' }, 2: { state: 'busy', label: 'query 2' } },
    waiting: ['query 3', 'query 4', 'query 5'],
    out: [],
  },
  {
    title: 'The pool reports it',
    caption:
      'totalCount is 2 and waitingCount is 3. A waiting query costs no server resources, just time: it starts when a connection comes back.',
    line: 12,
    conns: { 1: { state: 'busy', label: 'query 1' }, 2: { state: 'busy', label: 'query 2' } },
    waiting: ['query 3', 'query 4', 'query 5'],
    out: O1,
  },
  {
    title: 'Finished connections take the next query',
    caption:
      'When a query finishes, its connection goes straight to the next waiting query instead of closing. Connection setup is paid twice, not five times.',
    line: 13,
    conns: { 1: { state: 'busy', label: 'query 3' }, 2: { state: 'busy', label: 'query 4' } },
    waiting: ['query 5'],
    out: O1,
  },
  {
    title: 'Five queries, two backends',
    caption:
      'Each result carries pg_backend_pid(), the id of the server process that ran it. Five results, two distinct pids: the same two processes did all the work.',
    line: 15,
    conns: both,
    waiting: [],
    out: O2,
  },
  {
    title: 'BEGIN through pool.query',
    caption:
      'Request a runs pool.query("begin"). The pool lends connection 1, BEGIN runs, and connection 1 goes back to the pool, still inside an open transaction. The pool can’t tell.',
    line: 19,
    conns: { 1: { state: 'tx', label: 'idle in tx' }, 2: idle },
    waiting: [],
    rows: 0,
    stmt: { label: 'a: begin', id: 'begin-1', conn: 1 },
    out: O2,
  },
  {
    title: 'b borrows the same connection',
    caption:
      'Request b inserts a row. The pool hands out the connection released most recently, connection 1, so b’s insert runs inside a’s transaction without anyone asking for that.',
    line: 21,
    conns: { 1: { state: 'tx', label: 'idle in tx' }, 2: idle },
    waiting: [],
    rows: 1,
    pending: true,
    stmt: { label: 'b: insert', id: 'insert-1', conn: 1 },
    out: O2,
  },
  {
    title: 'a’s rollback undoes b’s write',
    caption:
      'a sends rollback, and it lands on connection 1 again. It rolls back the open transaction, b’s insert with it. b was told its insert succeeded; the table has 0 rows.',
    line: 24,
    conns: both,
    waiting: [],
    rows: 0,
    stmt: { label: 'a: rollback', id: 'rollback-1', conn: 1 },
    lost: true,
    out: O3,
  },
  {
    title: 'pool.connect() checks one out',
    caption:
      'pool.connect() lends connection 1 to request a until a calls release(). While a holds it, the pool lends it to nobody else, so BEGIN and everything after run on it alone.',
    line: 27,
    conns: { 1: { state: 'held', label: 'a: in tx' }, 2: idle },
    waiting: [],
    rows: 0,
    stmt: { label: 'a: begin', id: 'begin-2', conn: 1 },
    out: O3,
  },
  {
    title: 'b gets the other connection',
    caption:
      'b’s insert goes to connection 2. It is outside a’s transaction, so it commits on its own at once.',
    line: 28,
    conns: { 1: { state: 'held', label: 'a: in tx' }, 2: { state: 'busy', label: 'b: insert' } },
    waiting: [],
    rows: 1,
    stmt: { label: 'b: insert', id: 'insert-2', conn: 2 },
    out: O3,
  },
  {
    title: 'a rolls back only its own work',
    caption:
      'a’s rollback runs on connection 1 and undoes nothing of b’s. After release(), connection 1 returns to the pool clean. The table keeps b’s row.',
    line: 31,
    conns: both,
    waiting: [],
    rows: 1,
    stmt: { label: 'a: rollback', id: 'rollback-2', conn: 1 },
    out: O4,
  },
  {
    title: 'One transaction, one client',
    caption:
      'Both connections end idle in the pool. Use pool.query for single statements; for a transaction, check out a client with pool.connect() and always release it in finally.',
    line: 32,
    conns: both,
    waiting: [],
    rows: 1,
    out: [...O4, 'idle: 2'],
  },
]
