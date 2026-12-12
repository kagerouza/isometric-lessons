/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run, three runs, same output); answers are stdout, lines joined with " · ". Quiz 3 proves b is blocked with
 * pg_blocking_pids(), which reads the lock table live even from a connection that is inside a transaction.
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const S = 'begin isolation level serializable'
const off = (c, name) => sql(c,
  'update doc set on_call = false where name = $1',
  name)

async function main() {
  await a.connect(); await b.connect()
  await sql(a, \`create table doc
    (name text, on_call bool);
    insert into doc values
      ('ann', true), ('bo', true)\`)
  await sql(a, S); await sql(b, S)
  const q = 'select count(*) from doc where on_call'
  await sql(a, q); await sql(b, q)
  await off(a, 'ann'); await sql(a, 'commit')
  try {
    await off(b, 'bo')
  } catch (e) {
    // retry just the failed statement
    try { await off(b, 'bo') } catch (e2) {
      console.log('retry:', e2.code, e2.message)
    }
  }
  await a.end(); await b.end()
}
main()`,
    answer: 'retry: 25P02 current transaction is aborted, commands ignored until end of transaction block',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const count = async (c) => (await sql(c,
  'select count(*)::int n from doc where on_call',
)).rows[0].n
const off = (c, name) => sql(c,
  'update doc set on_call = false where name = $1',
  name)

async function main() {
  await a.connect(); await b.connect()
  await sql(a, \`create table doc
    (name text, on_call bool);
    insert into doc values
      ('ann', true), ('bo', true)\`)
  await sql(a,
    'begin isolation level repeatable read')
  await sql(b,
    'begin isolation level serializable')
  const na = await count(a)
  const nb = await count(b)
  if (na > 1) await off(a, 'ann')
  await sql(a, 'commit')
  if (nb > 1) await off(b, 'bo')
  await sql(b, 'commit')
  console.log('on call:', await count(a))
  await a.end(); await b.end()
}
main()`,
    answer: 'on call: 0',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const S = 'begin isolation level serializable'
const inc = (c) =>
  sql(c, 'update hits set n = n + 1')
const blockers = async (c) => (await sql(a,
  'select pg_blocking_pids($1) as p', c.processID,
)).rows[0].p

async function main() {
  await a.connect(); await b.connect()
  await sql(a, 'create table hits (n int)')
  await sql(a, 'insert into hits values (0)')
  await sql(a, S); await sql(b, S)
  await sql(b, 'select 1')
  await inc(a)
  const later = inc(b).catch((e) => e.code)
  while ((await blockers(b)).length === 0);
  console.log('b waits for a')
  await sql(a, 'commit')
  console.log('b:', await later)
  await sql(b, 'rollback')
  const r = await sql(a, 'select n from hits')
  console.log('n =', r.rows[0].n)
  await a.end(); await b.end()
}
main()`,
    answer: 'b waits for a · b: 40001 · n = 1',
  },
]
