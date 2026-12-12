import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/transactions`, a fresh
 * database per run). Output copied verbatim, identical over three runs. run() prints a failed statement's error
 * instead of throwing, so the script carries on the way an app that swallows errors would.
 */
export const code = `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text) => c.query(text)
const tell = async (c, label) => {
  const { rows: [r] } = await sql(c, \`select
    (select count(*) from orders)::int as orders,
    (select qty from stock) as stock\`)
  console.log(\`\${label}: orders \${r.orders},\`,
    \`stock \${r.stock}\`)
}
const run = (c, text) => sql(c, text)
  .catch((e) => console.log('error:', e.message))

async function main() {
  await a.connect(); await b.connect()
  await sql(a, \`create table orders (id int);
    create table stock (qty int check (qty >= 0));
    insert into stock values (1)\`)

  // An order for 2 items; only 1 is in stock
  await run(a, 'insert into orders values (1)')
  await run(a, 'update stock set qty = qty - 2')
  await tell(a, 'no transaction')

  await sql(a, 'delete from orders')
  await sql(a, 'begin')
  await run(a, 'insert into orders values (1)')
  await run(a, 'update stock set qty = qty - 2')
  await run(a, 'select 1')
  await sql(a, 'rollback')
  await tell(a, 'after rollback')

  await sql(a, 'begin')
  await sql(a, 'insert into orders values (2)')
  await sql(a, 'update stock set qty = qty - 1')
  await tell(b, 'b, before commit')
  await sql(a, 'commit')
  await tell(b, 'b, after commit')
  await a.end(); await b.end()
}
main()`

export interface Step extends BaseStep {
  /** Committed data: what every session can see. */
  table: { orders: number; stock: number }
  /** rest: as committed · write: changed this step · bad: committed but inconsistent (an order with no stock taken). */
  tableState: 'rest' | 'write' | 'bad'
  /** Session a's transaction, and the changes it made that nobody else can see yet. */
  a: { tx: 'idle' | 'open' | 'aborted' | 'done'; pending: string[] }
  /** What session b read last, if it has read. */
  bSees?: string
  /** The statement arriving at the tables this step. */
  stmt?: { by: 'a' | 'b'; label: string; id: string; failed?: boolean }
}

const CHECK = 'error: new row for relation "stock" violates check constraint "stock_qty_check"'
const O1 = [CHECK, 'no transaction: orders 1, stock 1']
const O2 = [...O1, CHECK]
const O3 = [...O2, 'error: current transaction is aborted, commands ignored until end of transaction block']
const O4 = [...O3, 'after rollback: orders 0, stock 1']
const O5 = [...O4, 'b, before commit: orders 0, stock 1']
const O6 = [...O5, 'b, after commit: orders 1, stock 0']

const idle = { tx: 'idle' as const, pending: [] }

export const steps: Step[] = [
  {
    title: 'Two tables, one rule',
    caption:
      'An order needs a row in orders and one less item in stock. stock has a CHECK constraint: qty can never go below 0. There is 1 item left.',
    line: 19,
    table: { orders: 0, stock: 1 },
    tableState: 'rest',
    a: idle,
    out: [],
  },
  {
    title: 'Without BEGIN, each statement commits',
    caption:
      'Outside a transaction block every statement is its own transaction, committed the moment it succeeds. The order row is now permanent and visible to everyone.',
    line: 22,
    table: { orders: 1, stock: 1 },
    tableState: 'write',
    a: idle,
    stmt: { by: 'a', label: 'a: insert', id: 's1' },
    out: [],
  },
  {
    title: 'The second statement fails',
    caption:
      'Taking 2 items from a stock of 1 would make qty −1, so the CHECK constraint rejects the UPDATE. Only that statement is undone.',
    line: 23,
    table: { orders: 1, stock: 1 },
    tableState: 'rest',
    a: idle,
    stmt: { by: 'a', label: 'a: stock - 2', id: 's2', failed: true },
    out: [CHECK],
  },
  {
    title: 'Half an order',
    caption:
      'The database now holds an order whose stock was never taken. Nothing is broken by the database\u2019s rules; it is broken by yours, and the next reader sees it.',
    line: 24,
    table: { orders: 1, stock: 1 },
    tableState: 'bad',
    a: idle,
    out: O1,
  },
  {
    title: 'Inside BEGIN, changes wait',
    caption:
      'After cleaning up, a runs the same two steps inside BEGIN. The insert succeeds, but only inside a\u2019s transaction: it is pending, invisible to every other session.',
    line: 28,
    table: { orders: 0, stock: 1 },
    tableState: 'rest',
    a: { tx: 'open', pending: ['order 1'] },
    stmt: { by: 'a', label: 'a: insert', id: 's3' },
    out: O1,
  },
  {
    title: 'An error aborts the transaction',
    caption:
      'The UPDATE fails on the CHECK again. In Postgres an error inside a transaction block marks the whole transaction as failed, not just the statement.',
    line: 29,
    table: { orders: 0, stock: 1 },
    tableState: 'rest',
    a: { tx: 'aborted', pending: ['order 1'] },
    stmt: { by: 'a', label: 'a: stock - 2', id: 's4', failed: true },
    out: O2,
  },
  {
    title: 'Nothing else runs',
    caption:
      'Even select 1 is refused: commands are ignored until the end of the transaction block. The only thing a can do now is end it.',
    line: 30,
    table: { orders: 0, stock: 1 },
    tableState: 'rest',
    a: { tx: 'aborted', pending: ['order 1'] },
    stmt: { by: 'a', label: 'a: select 1', id: 's5', failed: true },
    out: O3,
  },
  {
    title: 'ROLLBACK: none of it happened',
    caption:
      'ROLLBACK throws away every change the transaction made, including the insert that worked. No order, stock still 1: all of it or none of it.',
    line: 32,
    table: { orders: 0, stock: 1 },
    tableState: 'rest',
    a: idle,
    out: O4,
  },
  {
    title: 'A transaction that succeeds',
    caption:
      'Now an order for 1 item. Both statements succeed inside a\u2019s transaction. The table still says 0 orders and 1 in stock: the changes are pending.',
    line: 36,
    table: { orders: 0, stock: 1 },
    tableState: 'rest',
    a: { tx: 'open', pending: ['order 2', 'stock 0'] },
    stmt: { by: 'a', label: 'a: stock - 1', id: 's6' },
    out: O4,
  },
  {
    title: 'b sees the last committed state',
    caption:
      'Session b reads while a\u2019s transaction is open. It sees 0 orders and 1 in stock. Postgres never shows one session another\u2019s uncommitted changes: no dirty reads.',
    line: 37,
    table: { orders: 0, stock: 1 },
    tableState: 'rest',
    a: { tx: 'open', pending: ['order 2', 'stock 0'] },
    bSees: '0 orders · 1',
    stmt: { by: 'b', label: 'b: select', id: 's7' },
    out: O5,
  },
  {
    title: 'COMMIT publishes both at once',
    caption:
      'COMMIT makes both changes visible together, in one instant. No session can ever see the order without the stock change, or the other way round.',
    line: 38,
    table: { orders: 1, stock: 0 },
    tableState: 'write',
    a: { tx: 'done', pending: [] },
    bSees: '0 orders · 1',
    out: O5,
  },
  {
    title: 'b reads again',
    caption:
      'b\u2019s next statement sees the committed result: 1 order, 0 in stock. Group every statement that must succeed or fail together inside one transaction.',
    line: 39,
    table: { orders: 1, stock: 0 },
    tableState: 'rest',
    a: idle,
    bSees: '1 order · 0',
    stmt: { by: 'b', label: 'b: select', id: 's8' },
    out: O6,
  },
]
