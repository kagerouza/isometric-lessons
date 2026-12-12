/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run, three runs each); answers are the output, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()
// The plan's nodes, top first, without conditions.
const plan = async (q) => (await db.query(
  \`explain (costs off) \${q}\`)).rows
  .map((r) => r['QUERY PLAN'])
  .map((l) => l.replace('->', '').trim())
  .filter((l) => !l.includes(':'))
  .join(' > ')

async function main() {
  await db.connect()
  await db.query(\`create table orders
      (id int, status text, created date);
    insert into orders select g,
      (array['new', 'paid', 'sent'])[g % 3 + 1],
      date '2026-01-01' + g % 365
      from generate_series(1, 200000) g;
    create index orders_s_c
      on orders (status, created);
    analyze orders\`)
  console.log(await plan(\`select id from orders
    where created = '2026-03-01'\`))
  await db.end()
}
main()`,
    answer: 'Bitmap Heap Scan on orders > Bitmap Index Scan on orders_s_c',
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
// The plan's nodes, top first, without conditions.
const plan = async (q) => (await db.query(
  \`explain (costs off) \${q}\`)).rows
  .map((r) => r['QUERY PLAN'])
  .map((l) => l.replace('->', '').trim())
  .filter((l) => !l.includes(':'))
  .join(' > ')

async function main() {
  await db.connect()
  await db.query(\`create table orders
      (id int, customer int, created date);
    insert into orders select g, g % 1000,
      date '2026-01-01' + g % 365
      from generate_series(1, 200000) g;
    create index orders_c_c
      on orders (customer, created);
    analyze orders\`)
  // The PR: "speed up orders by customer"
  console.log(await plan(
    'select id from orders where customer = 7'))
  await db.query(\`create index orders_c
    on orders (customer)\`)
  const r = await db.query(\`select
    pg_relation_size('orders_c') / 8192 as p\`)
  console.log('new index pages:', r.rows[0].p)
  await db.end()
}
main()`,
    answer: 'Bitmap Heap Scan on orders > Bitmap Index Scan on orders_c_c · new index pages: 169',
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
// The plan's nodes, top first, without conditions.
const plan = async (q) => (await db.query(
  \`explain (costs off) \${q}\`)).rows
  .map((r) => r['QUERY PLAN'])
  .map((l) => l.replace('->', '').trim())
  .filter((l) => !l.includes(':'))
  .join(' > ')

async function main() {
  await db.connect()
  await db.query(\`create table orders
      (id int, customer int, created date);
    insert into orders select g, g % 1000,
      date '2026-01-01' + g % 365
      from generate_series(1, 200000) g;
    create index orders_c_c
      on orders (customer, created);
    analyze orders\`)
  console.log(await plan(\`select id from orders
    order by customer, created limit 5\`))
  console.log(await plan(\`select id from orders
    order by created limit 5\`))
  await db.end()
}
main()`,
    answer: 'Limit > Index Scan using orders_c_c on orders · Limit > Gather Merge > Sort > Parallel Seq Scan on orders',
  },
]
