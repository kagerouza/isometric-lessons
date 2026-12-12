/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run, three runs, same output); answers are the printed lines joined with " · ". The .sql quiz switches psql to
 * unaligned, tuples-only output so each result prints as one plain line.
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)

async function main() {
  await a.connect(); await b.connect()
  await sql(a, 'create table acct (balance int)')
  await sql(a, 'insert into acct values (100)')
  await sql(a,
    'begin isolation level repeatable read')
  await sql(b, 'update acct set balance = 200')
  const { rows } = await sql(a,
    'select balance from acct')
  console.log('a reads', rows[0].balance)
  await sql(a, 'commit')
  await a.end(); await b.end()
}
main()`,
    answer: 'a reads 200',
  },
  {
    code: `const { Client } = require('pg')
const report = new Client()
const app = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const one = async (id) => (await sql(report,
  'select balance from acct where id = $1', id,
)).rows[0].balance

async function total(level) {
  await sql(app, 'update acct set balance = 100')
  await sql(report,
    \`begin isolation level \${level}\`)
  const first = await one(1)
  // a transfer commits between the two reads
  await sql(app, \`update acct set balance =
    balance + case id when 1 then -50 else 50 end\`)
  const second = await one(2)
  await sql(report, 'commit')
  console.log(level, 'total:', first + second)
}

async function main() {
  await report.connect(); await app.connect()
  await sql(app,
    'create table acct (id int, balance int)')
  await sql(app,
    'insert into acct values (1, 100), (2, 100)')
  await total('read committed')
  await total('repeatable read')
  await report.end(); await app.end()
}
main()`,
    answer: 'read committed total: 250 · repeatable read total: 200',
  },
  {
    code: `\\pset format unaligned
\\pset tuples_only on
show transaction_isolation;
begin isolation level repeatable read;
show transaction_isolation;
commit;
begin;
select 1;
set transaction isolation level serializable;
rollback;`,
    answer: 'read committed · repeatable read · 1 · ERROR:  SET TRANSACTION ISOLATION LEVEL must be called before any query',
  },
]
