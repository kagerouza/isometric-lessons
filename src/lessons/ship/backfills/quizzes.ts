/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs on PostgreSQL 18, three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (s) => db.query(s)

async function main() {
  await db.connect()
  await q(\`create table orders as select
    g as id, 5 as amount, null::int as cents
    from generate_series(1, 20000) g\`)
  // PR: "Backfill in pages of 5000, so no
  // single statement locks the whole table."
  for (let page = 0; page < 4; page++) {
    await q(\`update orders set cents = amount * 100
      where id in (select id from orders
        where cents is null order by id
        limit 5000 offset \${page * 5000})\`)
  }
  const r = await q(\`select count(*)::int n
    from orders where cents is null\`)
  console.log('still null:', r.rows[0].n)
  await db.end()
}
main()`,
    answer: "still null: 10000",
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (s) => db.query(s)
const amount = async (id) => (await q(
  \`select amount from orders where id = \${id}\`
)).rows[0].amount

async function main() {
  await db.connect()
  await q(\`create table orders as select
    g as id, 5 as amount
    from generate_series(1, 20000) g\`)
  // Convert amounts from dollars to cents,
  // in place, 5000 ids per batch.
  const batch = (from) => q(\`update orders
    set amount = amount * 100
    where id between \${from} and \${from + 4999}\`)
  await batch(1)
  await batch(5001)
  // The job crashes and is started again.
  for (let from = 1; from <= 20000; from += 5000)
    await batch(from)
  console.log('id 1:', await amount(1))
  console.log('id 15000:', await amount(15000))
  await db.end()
}
main()`,
    answer: "id 1: 50000 · id 15000: 500",
  },
  {
    code: `const { Client } = require('pg')
const job = new Client()
const app = new Client()
const mon = new Client()

async function blocked(c, sql) {
  const pid = (await c.query(
    'select pg_backend_pid() p')).rows[0].p
  let done = false
  const p = c.query(sql).then(() => (done = true))
  for (let i = 0; i < 100 && !done; i++) {
    const r = await mon.query('select cardinality('
      + 'pg_blocking_pids($1)) > 0 b', [pid])
    if (r.rows[0].b) return { p, b: true }
  }
  return { p, b: false }
}

async function main() {
  for (const c of [job, app, mon]) await c.connect()
  await job.query(\`create table orders as select
    g as id, 5 as amount, null::int as cents
    from generate_series(1, 20000) g\`)
  // One batch is in its transaction.
  await job.query('begin')
  await job.query(\`update orders set cents = 500
    where id between 1 and 5000\`)
  const a = await blocked(app,
    'update orders set amount = 6 where id = 15000')
  console.log('id 15000 waits:', a.b)
  const b = await blocked(app,
    'update orders set amount = 6 where id = 7')
  console.log('id 7 waits:', b.b)
  await job.query('commit')
  await b.p
  for (const c of [job, app, mon]) await c.end()
}
main()`,
    answer: "id 15000 waits: false · id 7 waits: true",
  },
]
