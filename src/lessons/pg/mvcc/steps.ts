import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/mvcc`, a fresh database
 * per run; needs the pageinspect extension, which ships with PostgreSQL). Output copied verbatim; identical over three
 * runs. Transaction ids change every run, so the sample prints them by name (i, a, c; '-' for 0) instead of numbers.
 * The index on n makes the UPDATE a normal one rather than a HOT update, so VACUUM frees slot 1 outright.
 */
export const code = `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const names = { 0: '-' }
const begin = async (c, who) => {
  await sql(c, 'begin')
  const { rows } = await sql(c,
    'select pg_current_xact_id()::text as x')
  names[rows[0].x] = who
}
const sees = async (who, c) => {
  const { rows } = await sql(c, 'select n from t')
  console.log(\`\${who} sees n = \${rows[0].n}\`)
}
const page = async () => {
  const { rows } = await sql(a, \`select lp,
    t_xmin::text as xmin, t_xmax::text as xmax
    from heap_page_items(get_raw_page('t', 0))\`)
  for (const { lp, xmin, xmax } of rows)
    console.log(\`  slot \${lp}:\`, xmin
      ? \`xmin \${names[xmin]}, xmax \${names[xmax]}\`
      : 'free')
}

async function main() {
  await a.connect(); await b.connect()
  await sql(a, 'create extension pageinspect')
  await sql(a, 'create table t (n int)')
  await sql(a, 'create index on t (n)')
  await begin(a, 'i')
  await sql(a, 'insert into t values (1)')
  await sql(a, 'commit')

  await begin(a, 'a')
  await sql(a, 'update t set n = 2')
  await sees('a', a); await sees('b', b)
  await page()
  await sql(a, 'commit')
  await sees('b', b)
  await sql(a, 'vacuum t')
  console.log('after vacuum'); await page()
  await begin(a, 'c')
  await sql(a, 'insert into t values (3)')
  await sql(a, 'commit'); await page()
  await a.end(); await b.end()
}
main()`

export type Who = 'a' | 'b'

export interface Tuple {
  /** Line pointer on page 0. */
  slot: 1 | 2
  /** Stays the same across steps while it is the same row version. */
  id: string
  n: number
  xmin: string
  xmax: string
  /**
   * live: committed and visible · pending: written by a transaction still open, only it sees this · expiring: deleted
   * by an open transaction, everyone else still sees it · dead: deleted by a committed transaction, nobody sees it.
   */
  state: 'live' | 'pending' | 'expiring' | 'dead'
}

export interface Session {
  tx: 'idle' | 'open' | 'done'
  /** The value this session's last SELECT saw. */
  sees?: number
}

export interface Step extends BaseStep {
  tuples: Tuple[]
  /** Slots VACUUM has freed (shown as an empty, labelled slot). */
  free?: (1 | 2)[]
  sessions: Record<Who, Session>
  stmt?: { by: Who; label: string; id: string }
}

const idle: Session = { tx: 'idle' }
const T1 = (state: Tuple['state'], xmax = '-'): Tuple => ({ slot: 1, id: 'v1', n: 1, xmin: 'i', xmax, state })
const T2 = (state: Tuple['state']): Tuple => ({ slot: 2, id: 'v2', n: 2, xmin: 'a', xmax: '-', state })
const T3: Tuple = { slot: 1, id: 'v3', n: 3, xmin: 'c', xmax: '-', state: 'pending' }
const PAGE1 = ['  slot 1: xmin i, xmax a', '  slot 2: xmin a, xmax -']
const OUT_A = ['a sees n = 2', 'b sees n = 1', ...PAGE1]
const OUT_B = [...OUT_A, 'b sees n = 2']
const OUT_V = [...OUT_B, 'after vacuum', '  slot 1: free', '  slot 2: xmin a, xmax -']

export const steps: Step[] = [
  {
    title: 'One row, one version',
    caption:
      'Transaction i inserts n = 1 and commits. The row lands in slot 1 of page 0 with xmin = i, the transaction that created it, and xmax = 0: nobody has deleted it.',
    line: 33,
    tuples: [T1('live')],
    sessions: { a: { tx: 'done' }, b: idle },
    stmt: { by: 'a', label: 'a: insert 1', id: 'ins' },
    out: [],
  },
  {
    title: 'UPDATE writes a new version',
    caption:
      'a opens a transaction and sets n = 2. Postgres does not change slot 1. It stamps slot 1 with xmax = a and writes a whole new version in slot 2 with xmin = a.',
    line: 36,
    tuples: [T1('expiring', 'a'), T2('pending')],
    sessions: { a: { tx: 'open' }, b: idle },
    stmt: { by: 'a', label: 'a: set n = 2', id: 'upd' },
    out: [],
  },
  {
    title: 'a sees its own write',
    caption:
      'A transaction always sees its own changes: for a, slot 2 is created by itself and slot 1 is deleted by itself. a reads n = 2.',
    line: 37,
    tuples: [T1('expiring', 'a'), T2('pending')],
    sessions: { a: { tx: 'open', sees: 2 }, b: idle },
    out: ['a sees n = 2'],
  },
  {
    title: 'b still sees the old one',
    caption:
      'b\u2019s snapshot says a is still running. So slot 2\u2019s xmin = a means "not yet", and slot 1\u2019s xmax = a means "not deleted yet". b reads n = 1, without waiting.',
    line: 37,
    tuples: [T1('expiring', 'a'), T2('pending')],
    sessions: { a: { tx: 'open', sees: 2 }, b: { tx: 'idle', sees: 1 } },
    stmt: { by: 'b', label: 'b: select', id: 'sel-b1' },
    out: ['a sees n = 2', 'b sees n = 1'],
  },
  {
    title: 'Both versions are on the page',
    caption:
      'pageinspect reads page 0 directly: two tuples, one row. Readers never block writers and writers never block readers, because each picks the version its snapshot allows.',
    line: 38,
    tuples: [T1('expiring', 'a'), T2('pending')],
    sessions: { a: { tx: 'open', sees: 2 }, b: { tx: 'idle', sees: 1 } },
    out: OUT_A,
  },
  {
    title: 'a commits',
    caption:
      'COMMIT writes nothing to the page. It only marks a as committed. From now on slot 2 is the visible version and slot 1 is dead.',
    line: 39,
    tuples: [T1('dead', 'a'), T2('live')],
    sessions: { a: { tx: 'done', sees: 2 }, b: { tx: 'idle', sees: 1 } },
    stmt: { by: 'a', label: 'a: commit', id: 'commit-a' },
    out: OUT_A,
  },
  {
    title: 'b sees n = 2',
    caption:
      'b\u2019s next statement takes a new snapshot in which a has committed, so it reads slot 2. Slot 1 is still on the page: a dead tuple that every scan has to step over.',
    line: 40,
    tuples: [T1('dead', 'a'), T2('live')],
    sessions: { a: idle, b: { tx: 'idle', sees: 2 } },
    stmt: { by: 'b', label: 'b: select', id: 'sel-b2' },
    out: OUT_B,
  },
  {
    title: 'VACUUM frees the dead tuple',
    caption:
      'VACUUM checks that no snapshot can still see slot 1, removes its index entry and marks the slot free. The table file does not shrink; the space becomes reusable.',
    line: 42,
    tuples: [T2('live')],
    free: [1],
    sessions: { a: idle, b: idle },
    stmt: { by: 'a', label: 'a: vacuum', id: 'vac' },
    out: OUT_V,
  },
  {
    title: 'The space is reused',
    caption:
      'Transaction c inserts n = 3, and Postgres puts it in the freed slot 1. Without VACUUM, the page would have kept growing with versions nobody can see.',
    line: 45,
    tuples: [{ ...T3, state: 'live' }, T2('live')],
    sessions: { a: { tx: 'done' }, b: idle },
    stmt: { by: 'a', label: 'c: insert 3', id: 'ins3' },
    out: [...OUT_V, '  slot 1: xmin c, xmax -', '  slot 2: xmin a, xmax -'],
  },
  {
    title: 'What MVCC costs',
    caption:
      'Every UPDATE is a delete plus an insert. Heavy updates leave dead tuples behind; autovacuum clears them, unless a long open transaction keeps an old snapshot alive.',
    tuples: [{ ...T3, state: 'live' }, T2('live')],
    sessions: { a: idle, b: idle },
    out: [...OUT_V, '  slot 1: xmin c, xmax -', '  slot 2: xmin a, xmax -'],
  },
]
