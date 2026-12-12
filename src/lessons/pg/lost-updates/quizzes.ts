/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run); answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const read = async (c) => (await sql(c,
  'select balance from acct')).rows[0].balance
const rr = 'begin isolation level repeatable read'

async function main() {
  await a.connect(); await b.connect()
  await sql(a, 'create table acct (balance int)')
  await sql(a, 'insert into acct values (100)')
  await sql(a, rr); await sql(b, rr)
  const x = await read(a)
  const y = await read(b)
  const set = 'update acct set balance = $1'
  await sql(a, set, x + 50); await sql(a, 'commit')
  try {
    await sql(b, set, y + 30)
  } catch (e) {
    console.log('b:', e.message)
  }
  await sql(b, 'rollback')
  console.log('balance:', await read(a))
  await a.end(); await b.end()
}
main()`,
    answer: 'b: could not serialize access due to concurrent update · balance: 150',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const read = async (c) => (await sql(c,
  'select balance from acct')).rows[0].balance

// Only write if nobody changed it since we read it.
const save = (c, seen, next) => sql(c,
  'update acct set balance = $2 where balance = $1',
  seen, next)

async function main() {
  await a.connect(); await b.connect()
  await sql(a, 'create table acct (balance int)')
  await sql(a, 'insert into acct values (100)')
  const x = await read(a)
  const y = await read(b)
  const ra = await save(a, x, x + 50)
  const rb = await save(b, y, y + 30)
  console.log('a:', ra.rowCount, 'b:', rb.rowCount)
  console.log('balance:', await read(a))
  await a.end(); await b.end()
}
main()`,
    answer: 'a: 1 b: 0 · balance: 150',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const pick = (c, how) => sql(c,
  \`select id from jobs order by id limit 1
   for update \${how}\`)

async function main() {
  await a.connect(); await b.connect()
  await sql(a, 'create table jobs (id int)')
  await sql(a,
    'insert into jobs values (1), (2)')
  await sql(a, 'begin'); await sql(b, 'begin')
  const ra = await pick(a, '')
  console.log('a got', ra.rows[0].id)
  const rb = await pick(b, 'skip locked')
  console.log('b got', rb.rows[0].id)
  try {
    await pick(b, 'nowait')
  } catch (e) {
    console.log('nowait:', e.message)
  }
  await a.end(); await b.end()
}
main()`,
    answer: 'a got 1 · b got 2 · nowait: could not obtain lock on row in relation "jobs"',
  },
]
