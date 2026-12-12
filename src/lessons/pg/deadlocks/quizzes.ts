/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run, three runs, same output); answers are stdout, lines joined with " · ". Quiz 3 lowers b's deadlock_timeout,
 * like the lesson code, so the same session is cancelled every run.
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const t1 = new Client()
const t2 = new Client()
const watch = new Client()
const sql = (c, text, ...v) => c.query(text, v)

// Lock both accounts in id order, then move 1.
async function transfer(c, from, to) {
  await sql(c, 'begin')
  await sql(c, \`select id from acct
    where id in ($1, $2) order by id for update\`,
    from, to)
  await sql(c,
    'update acct set n = n - 1 where id = $1', from)
  await sql(c,
    'update acct set n = n + 1 where id = $1', to)
  await sql(c, 'commit')
  return 'ok'
}
const waiting = async (c) => {
  const q = \`select wait_event_type as w
    from pg_stat_activity where pid = $1\`
  while ((await sql(watch, q, c.processID))
    .rows[0].w !== 'Lock');
}

async function main() {
  for (const c of [t1, t2, watch]) await c.connect()
  await sql(t1, \`create table acct (id int, n int);
    insert into acct values (1, 5), (2, 5)\`)
  // t1 is in the middle of a transfer 1 → 2
  await sql(t1, 'begin')
  await sql(t1, \`select id from acct
    order by id for update\`)
  const p2 = transfer(t2, 2, 1)
  await waiting(t2)
  console.log('t2 waits')
  await sql(t1, 'commit')
  console.log('t2:', await p2)
  const r = await sql(t1,
    'select n from acct order by id')
  console.log('n:', ...r.rows.map((x) => x.n))
  for (const c of [t1, t2, watch]) await c.end()
}
main()`,
    answer: 't2 waits · t2: ok · n: 6 4',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)

async function main() {
  await a.connect(); await b.connect()
  await sql(a, \`create table acct (id int, n int);
    insert into acct values (1, 5)\`)
  await sql(a, 'begin')
  await sql(a, 'update acct set n = 4 where id = 1')
  await sql(b, "set lock_timeout = '200ms'")
  try {
    await sql(b,
      'update acct set n = 3 where id = 1')
  } catch (e) {
    console.log('b:', e.code, e.message)
  }
  await sql(a, 'commit')
  await a.end(); await b.end()
}
main()`,
    answer: 'b: 55P03 canceling statement due to lock timeout',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const watch = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const waiting = async (c) => {
  const q = \`select wait_event_type as w
    from pg_stat_activity where pid = $1\`
  while ((await sql(watch, q, c.processID))
    .rows[0].w !== 'Lock');
}
const bump = (c) =>
  sql(c, 'update acct set n = n + 1')
    .then(() => 'ok', (e) => e.code)

async function main() {
  for (const c of [a, b, watch]) await c.connect()
  await sql(a, \`create table acct (id int, n int);
    insert into acct values (1, 5)\`)
  await sql(b, "set deadlock_timeout = '100ms'")
  await sql(a, 'begin'); await sql(b, 'begin')
  // both read with a shared lock, then write
  await sql(a, 'select n from acct for share')
  await sql(b, 'select n from acct for share')
  const pa = bump(a)
  await waiting(a)
  console.log('a waits for b')
  console.log('b:', await bump(b))
  console.log('a:', await pa)
  for (const c of [a, b, watch]) await c.end()
}
main()`,
    answer: 'a waits for b · b: 40P01 · a: ok',
  },
]
