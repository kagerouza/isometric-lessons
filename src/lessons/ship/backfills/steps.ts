import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on a real PostgreSQL 18 (`node scripts/check-pg-lesson.mjs src/lessons/ship/backfills`). Output copied verbatim;
 * identical over three runs. Three clients: the backfill job, the live app, and a monitor that polls
 * pg_blocking_pids() to prove the app is waiting. The big update runs inside BEGIN so the scene can look at it while it
 * holds its locks; a single autocommit UPDATE holds the same locks for as long as it runs. The crash is simulated by
 * stopping after two batches.
 */
export const code = `const { Client } = require('pg')
const job = new Client() // the backfill
const app = new Client() // the live app
const mon = new Client() // watches for locks
async function blocked(pid) {
  for (let i = 0; i < 200; i++) {
    const r = await mon.query('select cardinality('
      + 'pg_blocking_pids($1)) > 0 as b', [pid])
    if (r.rows[0].b) return true
  }
  return false
}
const fill = 'update orders set cents = amount*100'
  + ' where cents is null'
const batch = async (from) => (await job.query(fill
  + \` and id between \${from} and \${from + 4999}\`
)).rowCount

async function main() {
  for (const c of [job, app, mon]) await c.connect()
  await job.query(\`create table orders as select
    g as id, 5 as amount, null::int as cents
    from generate_series(1, 20000) g\`)
  const pid = (await app.query(
    'select pg_backend_pid() p')).rows[0].p

  // One statement, one transaction, every row.
  await job.query('begin')
  const r = await job.query(fill)
  const pay = app.query('update orders'
    + ' set amount = 6 where id = 7')
  console.log('app blocked:', await blocked(pid))
  await job.query('commit')
  console.log('backfill:', r.rowCount, '/ app:',
    (await pay).rowCount)

  // Batches by id, each its own transaction.
  await job.query('update orders set cents = null')
  for (const from of [1, 5001])
    console.log(\`ids \${from}+:\`, await batch(from))
  console.log('-- job crashed, run it again')
  for (let from = 1; from <= 20000; from += 5000)
    console.log(\`ids \${from}+:\`, await batch(from))
  for (const c of [job, app, mon]) await c.end()
}
main()`

/** One plate in the scene: a session, a statement, a range of rows. */
export interface Plate {
  id: string
  label: string
  /** run: in flight or locked · data: at rest · ok: filled, done · bad: waiting, crashed · off: not filled yet */
  state: 'run' | 'data' | 'ok' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

const OUT = [
  'app blocked: true',
  'backfill: 20000 / app: 1',
  'ids 1+: 5000',
  'ids 5001+: 5000',
  '-- job crashed, run it again',
  'ids 1+: 0',
  'ids 5001+: 0',
  'ids 10001+: 5000',
  'ids 15001+: 5000',
]
const upTo = (n: number) => OUT.slice(0, n)

type R = 'null' | 'locked' | 'filled'
const RANGES = ['1-5k', '5-10k', '10-15k', '15-20k']
const STATE: Record<R, Plate['state']> = { null: 'off', locked: 'run', filled: 'ok' }
/** The table as four ranges of 5000 ids. */
const table = (...rs: R[]): Plate[] =>
  RANGES.map((r, i) => ({ id: `t-${i}`, label: `${r} ${rs[i]}`, state: STATE[rs[i]] }))
const job = (state: Plate['state'] = 'data', label = 'job: backfill'): Plate => ({ id: 'a-job', label, state })
const app = (state: Plate['state'] = 'data', label = 'app: id 7'): Plate => ({ id: 'a-app', label, state })
const q = (id: string, label: string, state: Plate['state']): Plate => ({ id: `q-${id}`, label, state })

export const steps: Step[] = [
  {
    title: 'Twenty thousand rows',
    caption:
      'A deploy added a cents column, and every old order needs it filled from amount. The table has 20,000 rows. In production it would be millions, which makes everything here worse.',
    line: 21,
    left: [job(), app()],
    mid: [],
    right: table('null', 'null', 'null', 'null'),
    out: [],
  },
  {
    title: 'One big update',
    caption:
      'The obvious backfill is one UPDATE over the whole table. It is one transaction, and until it ends it holds a row lock on every row it changed: all 20,000 of them.',
    line: 29,
    left: [job('run'), app()],
    mid: [q('all', 'update 20000', 'run')],
    right: table('locked', 'locked', 'locked', 'locked'),
    out: [],
  },
  {
    title: 'A customer pays',
    caption:
      'The live app updates order 7. That row is locked, so the app waits. pg_blocking_pids() shows the backfill blocking it. Every request that touches an old order now queues behind the job.',
    line: 32,
    left: [job('run'), app('bad', 'app: waiting')],
    mid: [q('all', 'update 20000', 'run'), q('pay', 'id 7: waiting', 'bad')],
    right: table('locked', 'locked', 'locked', 'locked'),
    out: upTo(1),
  },
  {
    title: 'Only the commit lets it go',
    caption:
      'When the backfill commits, the app’s update finally runs. Here that took a moment. Over millions of rows it takes minutes: requests time out, connections pile up, and replicas fall behind.',
    line: 34,
    left: [job(), app('ok', 'app: id 7 ok')],
    mid: [q('all', 'update 20000', 'ok'), q('pay', 'id 7: updated', 'ok')],
    right: table('filled', 'filled', 'filled', 'filled'),
    out: upTo(2),
  },
  {
    title: 'Batches by id range',
    caption:
      'Start again in batches. Each UPDATE covers 5000 ids and commits on its own. It locks only its own rows, and only until it commits.',
    line: 40,
    left: [job('run'), app()],
    mid: [q('b1', 'ids 1-5000', 'ok')],
    right: table('filled', 'null', 'null', 'null'),
    out: upTo(3),
  },
  {
    title: 'Short waits, not long ones',
    caption:
      'The second batch fills the next 5000. A request that hits a row in the batch running now waits for that batch alone, and the job can pause between batches to let the app catch up.',
    line: 40,
    left: [job('run'), app()],
    mid: [q('b2', 'ids 5001-10000', 'ok')],
    right: table('filled', 'filled', 'null', 'null'),
    out: upTo(4),
  },
  {
    title: 'The job dies halfway',
    caption:
      'A deploy restarts the worker, or the job hits a timeout. Half the table is filled and half isn’t. What happens next depends on how the batch was written.',
    line: 41,
    left: [job('bad', 'job: crashed'), app()],
    mid: [],
    right: table('filled', 'filled', 'null', 'null'),
    out: upTo(5),
  },
  {
    title: 'Run it again: no harm',
    caption:
      'Every batch says WHERE cents IS NULL, so rows already filled match nothing. Rerunning from the start changes 0 rows in the first two batches. The batch is idempotent.',
    line: 43,
    left: [job('run'), app()],
    mid: [q('r1', 'ids 1-10000: 0', 'ok')],
    right: table('filled', 'filled', 'null', 'null'),
    out: upTo(7),
  },
  {
    title: 'And it finishes',
    caption:
      'The last two batches fill the rest. A real job would also save the last id it finished and start from there, so a rerun skips work instead of just doing it harmlessly.',
    line: 43,
    left: [job('ok', 'job: done'), app()],
    mid: [q('r2', 'ids 10001-20000', 'ok')],
    right: table('filled', 'filled', 'filled', 'filled'),
    out: OUT,
  },
  {
    title: 'Small, resumable, idempotent',
    caption:
      'A safe backfill is many small transactions, each found by an indexed range, each safe to run twice. Print counts as it goes: they are how you know it finished.',
    line: 14,
    left: [job('ok', 'job: done'), app()],
    mid: [],
    right: table('filled', 'filled', 'filled', 'filled'),
    out: OUT,
  },
]
