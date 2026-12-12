/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database where one is used), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

// Dedupe: check, apply, then remember the id.
async function handle(msg, crash) {
  const seen = await q(
    'select 1 from processed where id = $1', msg.id)
  if (seen.rowCount) return
  await q('update acct set balance = balance + $1',
    msg.amount)
  if (crash) throw new Error('crash') // no insert
  await q('insert into processed values ($1)',
    msg.id)
}

async function main() {
  await db.connect()
  await q('create table acct (balance int)')
  await q('insert into acct values (0)')
  await q('create table processed (id text unique)')
  const msg = { id: 'm1', amount: 50 }
  await handle(msg, true).catch(() => {}) // try 1
  await handle(msg, false) // redelivered
  const r = await q('select balance from acct')
  console.log(r.rows[0].balance)
  await db.end()
}
main()`,
    answer: '100',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const claim = (c) => c.query(\`select id from jobs
  order by id limit 1 for update skip locked\`)

async function main() {
  await a.connect()
  await b.connect()
  await a.query(\`create table jobs (id int);
    insert into jobs values (1), (2), (3)\`)
  await a.query('begin')
  await b.query('begin')
  const ja = await claim(a)
  const jb = await claim(b)
  console.log('a:', ja.rows[0].id,
    'b:', jb.rows[0].id)
  await a.query('rollback') // a crashed: no commit
  const again = await claim(a)
  console.log('a again:', again.rows[0].id)
  await b.query('commit')
  await a.end()
  await b.end()
}
main()`,
    answer: 'a: 1 b: 2 · a again: 1',
  },
  {
    code: `// A consumer that dedupes in memory.
function startConsumer() {
  const seen = new Set()
  let applied = 0
  return {
    handle(id) {
      if (seen.has(id)) return
      seen.add(id)
      applied++
    },
    get applied() { return applied },
  }
}

let total = 0
let c = startConsumer()
c.handle('m1')
c.handle('m1') // redelivered, skipped
total += c.applied
c = startConsumer() // restart before the ack
c.handle('m1') // redelivered again
total += c.applied
console.log('applied:', total)`,
    answer: 'applied: 2',
  },
]
