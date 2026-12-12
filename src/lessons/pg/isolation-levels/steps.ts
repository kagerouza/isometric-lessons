import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/isolation-levels`, a
 * fresh database per run). Output copied verbatim; identical over three runs. b runs without BEGIN, so each of its
 * statements commits on its own.
 */
export const code = `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const read = async (c) => (await sql(c,
  'select balance from acct where id = 1',
)).rows[0].balance
const set = (v) => sql(b,
  'update acct set balance = $1 where id = 1', v)
const count = async (c) => (await sql(c,
  'select count(*)::int as n from acct')).rows[0].n

async function main() {
  await a.connect(); await b.connect()
  await sql(a,
    'create table acct (id int, balance int)')
  await sql(a, 'insert into acct values (1, 100)')

  await sql(a, 'begin') // read committed
  console.log('rc 1st read:', await read(a))
  await set(200)
  console.log('rc 2nd read:', await read(a))
  await sql(a, 'commit')

  await sql(a,
    'begin isolation level repeatable read')
  console.log('rr 1st read:', await read(a))
  await set(300)
  console.log('rr 2nd read:', await read(a))
  await sql(b, 'insert into acct values (2, 5)')
  console.log('rr rows:', await count(a))
  await sql(a, 'commit')
  console.log('after commit:', await read(a),
    'rows:', await count(a))
  await a.end(); await b.end()
}
main()`

export type Who = 'a' | 'b'

export interface Row {
  id: 1 | 2
  balance: number
  /** fresh: written by b this step · rest: committed earlier. */
  state: 'fresh' | 'rest'
}

export interface Session {
  /** idle · rc: inside a Read Committed transaction · rr: inside a Repeatable Read transaction · done: committed. */
  tx: 'idle' | 'rc' | 'rr' | 'done'
  /** What its last SELECT returned. */
  sees?: string
  /** The snapshot was taken this step (a fresh one). */
  snap?: boolean
}

export interface Step extends BaseStep {
  rows: Row[]
  sessions: Record<Who, Session>
  stmt?: { by: Who; label: string; id: string }
}

const idle: Session = { tx: 'idle' }
const R1 = (balance: number, state: Row['state'] = 'rest'): Row => ({ id: 1, balance, state })
const O1 = ['rc 1st read: 100']
const O2 = [...O1, 'rc 2nd read: 200']
const O3 = [...O2, 'rr 1st read: 200']
const O4 = [...O3, 'rr 2nd read: 200']
const O5 = [...O4, 'rr rows: 1']
const O6 = [...O5, 'after commit: 300 rows: 2']

export const steps: Step[] = [
  {
    title: 'One balance, two sessions',
    caption:
      'Row 1 holds a balance of 100. Session a will read it twice inside a transaction, while session b changes it in between. b uses no BEGIN, so each of its statements commits at once.',
    line: 17,
    rows: [R1(100)],
    sessions: { a: idle, b: idle },
    out: [],
  },
  {
    title: 'Read Committed: a reads 100',
    caption:
      'BEGIN alone means Read Committed, the default. Each statement takes its own snapshot of what has committed when it starts. This one sees 100.',
    line: 20,
    rows: [R1(100)],
    sessions: { a: { tx: 'rc', sees: 'n = 100', snap: true }, b: idle },
    stmt: { by: 'a', label: 'a: select', id: 'rc1' },
    out: O1,
  },
  {
    title: 'b commits 200',
    caption:
      'b sets the balance to 200 and commits. a\u2019s transaction is still open; nothing tells a that the row changed.',
    line: 21,
    rows: [R1(200, 'fresh')],
    sessions: { a: { tx: 'rc', sees: 'n = 100' }, b: { tx: 'done' } },
    stmt: { by: 'b', label: 'b: set 200', id: 'set200' },
    out: O1,
  },
  {
    title: 'Same transaction, new answer',
    caption:
      'a\u2019s second SELECT takes a new snapshot, which includes b\u2019s commit, so it reads 200. Two reads in one transaction disagree: a non-repeatable read, allowed by Read Committed.',
    line: 22,
    rows: [R1(200)],
    sessions: { a: { tx: 'rc', sees: 'n = 200', snap: true }, b: idle },
    stmt: { by: 'a', label: 'a: select', id: 'rc2' },
    out: O2,
  },
  {
    title: 'Repeatable Read: one snapshot',
    caption:
      'Now a starts a Repeatable Read transaction. Its first statement takes a snapshot that every later statement reuses. It reads 200.',
    line: 27,
    rows: [R1(200)],
    sessions: { a: { tx: 'rr', sees: 'n = 200', snap: true }, b: idle },
    stmt: { by: 'a', label: 'a: select', id: 'rr1' },
    out: O3,
  },
  {
    title: 'b commits 300',
    caption: 'b sets the balance to 300 and commits, exactly as before.',
    line: 28,
    rows: [R1(300, 'fresh')],
    sessions: { a: { tx: 'rr', sees: 'n = 200' }, b: { tx: 'done' } },
    stmt: { by: 'b', label: 'b: set 300', id: 'set300' },
    out: O3,
  },
  {
    title: 'a still reads 200',
    caption:
      'a\u2019s second SELECT uses the same snapshot, taken before b\u2019s commit, so it reads 200 again. MVCC keeps the old version around for exactly this.',
    line: 29,
    rows: [R1(300)],
    sessions: { a: { tx: 'rr', sees: 'n = 200' }, b: idle },
    stmt: { by: 'a', label: 'a: select', id: 'rr2' },
    out: O4,
  },
  {
    title: 'No phantom rows either',
    caption:
      'b inserts row 2 and commits. a counts the rows and still gets 1: rows committed after its snapshot don\u2019t exist for it. In Postgres, Repeatable Read also stops phantoms.',
    line: 31,
    rows: [R1(300), { id: 2, balance: 5, state: 'fresh' }],
    sessions: { a: { tx: 'rr', sees: 'count = 1' }, b: { tx: 'done' } },
    stmt: { by: 'b', label: 'b: insert 2', id: 'ins2' },
    out: O5,
  },
  {
    title: 'After COMMIT, a catches up',
    caption:
      'Once a commits, its next statement takes a fresh snapshot and sees everything b did: a balance of 300 and two rows.',
    line: 33,
    rows: [R1(300), { id: 2, balance: 5, state: 'rest' }],
    sessions: { a: { tx: 'idle', sees: '300 · 2 rows', snap: true }, b: idle },
    stmt: { by: 'a', label: 'a: select', id: 'after' },
    out: O6,
  },
  {
    title: 'Which one to use',
    caption:
      'Read Committed is fine when each statement stands alone. When several reads must agree, as in a report or a check before a write, use Repeatable Read and be ready to retry.',
    rows: [R1(300), { id: 2, balance: 5, state: 'rest' }],
    sessions: { a: idle, b: idle },
    out: O6,
  },
]
