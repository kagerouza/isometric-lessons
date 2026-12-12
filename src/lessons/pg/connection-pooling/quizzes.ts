/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with node-postgres 8 and scripts/check-pg.mjs
 * (a fresh database per run, three runs each); answers are stdout, lines joined with " · ". Quiz 2 relies on
 * node-postgres handing out the most recently released idle client, which makes it repeatable here.
 */
export const quizzes = [
  {
    code: `const { Pool } = require('pg')
const pool = new Pool({
  max: 1, connectionTimeoutMillis: 200 })

async function pay(fail) {
  const c = await pool.connect()
  await c.query('begin')
  if (fail) throw new Error('card declined')
  await c.query('commit')
  c.release()
}

const log = (e) => console.log(e.message)

async function main() {
  await pay(true).catch(log)
  await pay(false).catch(log)
  console.log('total:', pool.totalCount,
    'idle:', pool.idleCount)
  process.exit()
}
main()`,
    answer: 'card declined · timeout exceeded when trying to connect · total: 1 idle: 0',
  },
  {
    code: `const { Pool } = require('pg')
const pool = new Pool({ max: 2 })
const zone = async () => (await pool.query(
  'show timezone')).rows[0].TimeZone

async function main() {
  await Promise.all([zone(), zone()])
  // request a changes a setting for "its" query
  await pool.query("set timezone = 'Pacific/Fiji'")
  // two other requests arrive
  const [b, c] = await Promise.all([zone(), zone()])
  console.log('b:', b === 'Pacific/Fiji')
  console.log('c:', c === 'Pacific/Fiji')
  await pool.end()
}
main()`,
    answer: 'b: true · c: false',
  },
  {
    code: `const { Pool } = require('pg')
const pool = new Pool({ max: 3 })

async function main() {
  const ten = Array.from({ length: 10 }, () =>
    pool.query('select pg_backend_pid() as pid'))
  console.log('open:', pool.totalCount,
    'waiting:', pool.waitingCount)
  const pids = (await Promise.all(ten))
    .map((r) => r.rows[0].pid)
  console.log('backends:', new Set(pids).size)
  await pool.end()
}
main()`,
    answer: 'open: 3 waiting: 7 · backends: 3',
  },
]
