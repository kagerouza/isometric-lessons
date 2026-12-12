import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/conc/read-your-writes`,
 * which runs it in a fresh database). Output copied verbatim; identical over repeated runs. Replication is simulated:
 * the tables main and replica stand in for a primary and a read replica, and the replica only catches up when the
 * sample calls replicate(). lsn imitates the primary's log position (a real one is pg_current_wal_lsn()).
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

// Two tables stand in for a primary and a replica.
// The replica catches up when replicate() runs.
let lsn = 0 // how far the primary's log has got
async function save(name) {
  lsn++
  await q('update main set name = $1, lsn = $2',
    name, lsn)
  return lsn
}
const replicate = () => q(\`update replica set
  (name, lsn) = (select name, lsn from main)\`)
const read = async (t) =>
  (await q(\`select name, lsn from \${t}\`)).rows[0]

// The fix: the client passes back the position it
// wrote; use the replica once it has caught up.
async function readAfter(token) {
  const r = await read('replica')
  if (r.lsn >= token) return \`\${r.name} (replica)\`
  return \`\${(await read('main')).name} (primary)\`
}

async function main() {
  await db.connect()
  for (const t of ['main', 'replica']) {
    await q(\`create table \${t}(name text, lsn int)\`)
    await q(\`insert into \${t} values ('Ana', 0)\`)
  }
  const token = await save('Ana Lee')
  console.log('saved at lsn', token)
  const stale = await read('replica')
  console.log('replica says:', stale.name)
  console.log('read after:', await readAfter(token))
  await replicate()
  console.log('replicated')
  console.log('read after:', await readAfter(token))
  await db.end()
}
main()`

export type Db = 'primary' | 'replica'

export interface Copy {
  name: string
  lsn: number
}

export interface Step extends BaseStep {
  primary: Copy
  replica: Copy
  /** What the app (acting for one user) holds and what it last saw. */
  app: {
    state: 'idle' | 'saved' | 'stale' | 'checking' | 'fresh'
    label: string
    /** The log position it wrote, kept as a token. */
    token?: number
  }
  /** The statement arriving at a node this step; from 'primary' means replication. */
  stmt?: { to: Db; from: 'app' | 'primary'; label: string; id: string }
  /** Which node answered a read this step. */
  answered?: Db
}

const ANA: Copy = { name: 'Ana', lsn: 0 }
const LEE: Copy = { name: 'Ana Lee', lsn: 1 }
const OUT2 = ['saved at lsn 1', 'replica says: Ana']
const OUT3 = [...OUT2, 'read after: Ana Lee (primary)', 'replicated']

export const steps: Step[] = [
  {
    title: 'A primary and a replica',
    caption:
      'Two tables stand in for a primary database and a read replica. Both say Ana at log position 0. A real replica trails the primary by milliseconds to seconds; this one trails until replicate() runs.',
    line: 31,
    primary: ANA,
    replica: ANA,
    app: { state: 'idle', label: 'idle' },
    out: [],
  },
  {
    title: 'The user saves a new name',
    caption:
      'Writes always go to the primary. save() records Ana Lee and moves the primary\u2019s log to position 1. The replica has not seen it yet.',
    line: 10,
    primary: LEE,
    replica: ANA,
    app: { state: 'saved', label: 'saving' },
    stmt: { to: 'primary', from: 'app', label: 'update', id: 'save' },
    out: [],
  },
  {
    title: 'The write returns its position',
    caption:
      'save() returns lsn 1, the point in the primary\u2019s log that includes this change. The app keeps it as a token: “I have written up to 1”.',
    line: 34,
    primary: LEE,
    replica: ANA,
    app: { state: 'saved', label: 'saved', token: 1 },
    out: ['saved at lsn 1'],
  },
  {
    title: 'The replica still says Ana',
    caption:
      'The page reloads and reads from the replica, as most reads do to spare the primary. It has not applied lsn 1, so the user sees their old name: from where they sit, the save was lost.',
    line: 36,
    primary: LEE,
    replica: ANA,
    app: { state: 'stale', label: 'sees Ana', token: 1 },
    stmt: { to: 'replica', from: 'app', label: 'select', id: 'stale-read' },
    answered: 'replica',
    out: OUT2,
  },
  {
    title: 'Check the replica\u2019s position',
    caption:
      'readAfter(token) asks the replica first, but also reads its lsn. 0 is behind the token 1, so the replica cannot answer this user yet.',
    line: 23,
    primary: LEE,
    replica: ANA,
    app: { state: 'checking', label: 'replica: 0 < 1', token: 1 },
    stmt: { to: 'replica', from: 'app', label: 'lsn?', id: 'check-1' },
    out: OUT2,
  },
  {
    title: 'Fall back to the primary',
    caption:
      'So it reads the primary instead and gets Ana Lee. The user sees their own change. Everyone else can keep reading the replica: only the writer needs this.',
    line: 24,
    primary: LEE,
    replica: ANA,
    app: { state: 'fresh', label: 'sees Ana Lee', token: 1 },
    stmt: { to: 'primary', from: 'app', label: 'select', id: 'primary-read' },
    answered: 'primary',
    out: [...OUT2, 'read after: Ana Lee (primary)'],
  },
  {
    title: 'The replica catches up',
    caption:
      'replicate() copies the primary\u2019s row and log position. In a real system this happens continuously as the replica replays the primary\u2019s write-ahead log.',
    line: 38,
    primary: LEE,
    replica: LEE,
    app: { state: 'idle', label: 'idle', token: 1 },
    stmt: { to: 'replica', from: 'primary', label: 'replicate', id: 'repl' },
    out: OUT3,
  },
  {
    title: 'Now the replica can answer',
    caption:
      'readAfter(token) asks again. The replica is at lsn 1, which covers the token, so it serves the read and the primary is spared.',
    line: 23,
    primary: LEE,
    replica: LEE,
    app: { state: 'fresh', label: 'sees Ana Lee', token: 1 },
    stmt: { to: 'replica', from: 'app', label: 'select', id: 'fresh-read' },
    answered: 'replica',
    out: [...OUT3, 'read after: Ana Lee (replica)'],
  },
  {
    title: 'Consistent for the one who wrote',
    caption:
      'Eventual consistency is fine for most readers; it breaks trust for the person who just wrote. Route their reads by the position they wrote, or simply to the primary for a few seconds after a write.',
    primary: LEE,
    replica: LEE,
    app: { state: 'idle', label: 'idle', token: 1 },
    out: [...OUT3, 'read after: Ana Lee (replica)'],
  },
]
