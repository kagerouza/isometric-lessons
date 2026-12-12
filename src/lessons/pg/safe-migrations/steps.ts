import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/safe-migrations`, a
 * fresh database per run). Output copied verbatim; identical over three runs. A fourth connection, watch, polls
 * pg_stat_activity (outside any transaction) until each blocked session reports wait_event_type 'Lock', then reads
 * pg_locks, so the queue in the output is what the server held, not a timing guess. The 200 ms lock_timeout only
 * decides how long mig waits before giving up; old's transaction stays open far longer, so the outcome is fixed.
 */
export const code = `const { Client } = require('pg')
const make = (application_name) =>
  new Client({ application_name })
const old = make('old'), mig = make('mig')
const app = make('app'), watch = make('watch')
const all = [old, mig, app, watch]
const sql = (c, text) => c.query(text)
const count = 'select count(*) from users'
const blocked = async (c) => {
  const r = await watch.query(\`select
    wait_event_type as w from pg_stat_activity
    where pid = $1\`, [c.processID])
  return r.rows[0].w === 'Lock'
}
const locks = async () => (await sql(watch, \`
  select application_name as who, mode, granted
  from pg_locks join pg_stat_activity using (pid)
  where relation = 'users'::regclass
  order by granted desc, who\`)).rows

async function main() {
  for (const c of all) await c.connect()
  await sql(old, 'create table users (id int)')
  await sql(old, 'insert into users values (1)')

  await sql(old, 'begin')
  await sql(old, count)
  const alter =
    sql(mig, 'alter table users add age int')
  while (!(await blocked(mig)));
  const read = sql(app, 'select * from users')
  while (!(await blocked(app)));
  for (const l of await locks()) console.log(l.who,
    l.mode, l.granted ? 'granted' : 'waiting')
  await sql(old, 'commit')
  await alter
  const { fields } = await read
  console.log('then app read columns:',
    fields.map((f) => f.name).join())

  await sql(old, 'begin')
  await sql(old, count)
  await sql(mig, \`set lock_timeout = '200ms'\`)
  await sql(mig, 'alter table users add x int')
    .catch((e) => console.log('mig:', e.message))
  const r = await sql(app, count)
  console.log('app read', r.rows[0].count, 'row')
  await sql(old, 'commit')
  for (const c of all) await c.end()
}
main()`

export type Who = 'old' | 'mig' | 'app'

export interface Lock {
  who: Who
  /** share: AccessShareLock (any SELECT) · excl: AccessExclusiveLock (most ALTER TABLE). */
  mode: 'share' | 'excl'
}

export interface Session {
  /** idle · open: idle in a transaction · waiting: blocked on a lock · done: finished · failed: lock timeout. */
  tx: 'idle' | 'open' | 'waiting' | 'done' | 'failed'
}

export interface Step extends BaseStep {
  /** Locks the table has granted. */
  granted: Lock[]
  /** Lock requests waiting, first in line first. */
  queue: Lock[]
  sessions: Record<Who, Session>
  /** The table's columns. */
  columns: string
}

const s = (old: Session['tx'], mig: Session['tx'], app: Session['tx']): Record<Who, Session> => ({
  old: { tx: old },
  mig: { tx: mig },
  app: { tx: app },
})
const OLD: Lock = { who: 'old', mode: 'share' }
const MIG: Lock = { who: 'mig', mode: 'excl' }
const APP: Lock = { who: 'app', mode: 'share' }
const LOCKS = ['old AccessShareLock granted', 'app AccessShareLock waiting', 'mig AccessExclusiveLock waiting']
const PART1 = [...LOCKS, 'then app read columns: id,age']
const PART2 = [...PART1, 'mig: canceling statement due to lock timeout']

export const steps: Step[] = [
  {
    title: 'Three connections, one table',
    caption:
      'users has one column and one row. old, mig and app are three connections: a report, a migration and the application. A fourth, watch, only observes.',
    line: 24,
    granted: [],
    queue: [],
    sessions: s('idle', 'idle', 'idle'),
    columns: 'id',
    out: [],
  },
  {
    title: 'A transaction left open',
    caption:
      'old begins and reads the table. Any SELECT takes an ACCESS SHARE lock on the table and keeps it until the transaction ends. old then sits idle in transaction, like a slow report or a paused debugger.',
    line: 27,
    granted: [OLD],
    queue: [],
    sessions: s('open', 'idle', 'idle'),
    columns: 'id',
    out: [],
  },
  {
    title: 'ALTER TABLE has to wait',
    caption:
      'Adding a column needs an ACCESS EXCLUSIVE lock, which conflicts with every other lock, even a reader\u2019s. mig queues behind old. Adding a nullable column is instant once it gets the lock.',
    line: 30,
    granted: [OLD],
    queue: [MIG],
    sessions: s('open', 'waiting', 'idle'),
    columns: 'id',
    out: [],
  },
  {
    title: 'Now plain reads wait too',
    caption:
      'app runs an ordinary SELECT. Its lock does not conflict with old\u2019s, but it does conflict with mig\u2019s request waiting ahead of it, and Postgres serves the queue in order. app blocks.',
    line: 32,
    granted: [OLD],
    queue: [MIG, APP],
    sessions: s('open', 'waiting', 'waiting'),
    columns: 'id',
    out: [],
  },
  {
    title: 'pg_locks shows the queue',
    caption:
      'watch reads pg_locks: old holds its lock, mig and app wait. Every query that touches users now piles up behind the migration, and the app looks down although nothing is slow.',
    line: 34,
    granted: [OLD],
    queue: [MIG, APP],
    sessions: s('open', 'waiting', 'waiting'),
    columns: 'id',
    out: LOCKS,
  },
  {
    title: 'old commits, mig runs',
    caption:
      'Only when old ends its transaction is its lock released. mig gets the exclusive lock, adds the column in milliseconds, and commits.',
    line: 36,
    granted: [MIG],
    queue: [APP],
    sessions: s('done', 'done', 'waiting'),
    columns: 'id, age',
    out: LOCKS,
  },
  {
    title: 'Then the queue drains',
    caption:
      'app gets its lock last and reads the table after the change: it sees the new age column. It waited the whole time old stayed open, not the milliseconds the ALTER needed.',
    line: 39,
    granted: [APP],
    queue: [],
    sessions: s('idle', 'idle', 'done'),
    columns: 'id, age',
    out: PART1,
  },
  {
    title: 'Same setup, second try',
    caption: 'old opens a transaction and reads again, so it holds ACCESS SHARE until it commits.',
    line: 42,
    granted: [OLD],
    queue: [],
    sessions: s('open', 'idle', 'idle'),
    columns: 'id, age',
    out: PART1,
  },
  {
    title: 'Give the migration a time limit',
    caption:
      'Before its ALTER, mig sets lock_timeout to 200 ms: if it cannot get its lock that fast, it gives up instead of holding the queue.',
    line: 43,
    granted: [OLD],
    queue: [],
    sessions: s('open', 'open', 'idle'),
    columns: 'id, age',
    out: PART1,
  },
  {
    title: 'The ALTER gives up',
    caption:
      'mig queues, waits 200 ms, and fails with "canceling statement due to lock timeout". It leaves the queue. The table is unchanged; the migration tool can retry it later.',
    line: 45,
    granted: [OLD],
    queue: [],
    sessions: s('open', 'failed', 'idle'),
    columns: 'id, age',
    out: PART2,
  },
  {
    title: 'Reads never stall',
    caption:
      'app reads immediately: nothing exclusive waits ahead of it. Users saw at most a 200 ms hiccup while the migration was queued.',
    line: 47,
    granted: [OLD, APP],
    queue: [],
    sessions: s('open', 'failed', 'done'),
    columns: 'id, age',
    out: [...PART2, 'app read 1 row'],
  },
  {
    title: 'The rule for migrations',
    caption:
      'Every migration sets a short lock_timeout and retries. Long work belongs in forms that take weak locks: CREATE INDEX CONCURRENTLY, and constraints added NOT VALID then validated.',
    granted: [],
    queue: [],
    sessions: s('idle', 'idle', 'idle'),
    columns: 'id, age',
    out: [...PART2, 'app read 1 row'],
  },
]
