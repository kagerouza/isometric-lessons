/**
 * Quiz code and answers: language-neutral. Each was run three times on PostgreSQL 18 with scripts/check-pg.mjs (a fresh
 * database per run, identical output); answers are the output, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()

async function main() {
  await db.connect()
  await db.query(\`create table orders (id int);
    create table stock (qty int check (qty >= 0));
    insert into stock values (1)\`)

  // The PR: "never lose an order over stock"
  await db.query('begin')
  await db.query('insert into orders values (1)')
  try {
    await db.query('update stock set qty = qty - 2')
  } catch {
    // stock is fixed by hand later
  }
  const r = await db.query('commit')
  const { rows } = await db.query(
    'select count(*)::int as n from orders')
  console.log('commit said:', r.command)
  console.log('orders:', rows[0].n)
  await db.end()
}
main()`,
    answer: "commit said: ROLLBACK · orders: 0",
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()

async function main() {
  await db.connect()
  await db.query(\`create table orders (id int);
    create table stock (qty int check (qty >= 0));
    insert into stock values (1)\`)

  await db.query('begin')
  await db.query('insert into orders values (1)')
  await db.query('savepoint s1')
  try {
    await db.query('update stock set qty = qty - 2')
  } catch (e) {
    await db.query('rollback to savepoint s1')
  }
  await db.query('commit')
  const { rows: [r] } = await db.query(\`select
    (select count(*) from orders)::int as orders,
    (select qty from stock) as stock\`)
  console.log(r)
  await db.end()
}
main()`,
    answer: "{ orders: 1, stock: 1 }",
  },
  {
    code: `\\pset format unaligned
\\pset tuples_only on
create table orders (id int);

begin;
insert into orders values (1);
select count(*) from orders;
rollback;
select count(*) from orders;`,
    answer: "1 · 0",
  },
]
