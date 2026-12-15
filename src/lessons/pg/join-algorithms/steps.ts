import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/join-algorithms`, a fresh
 * database per run). Output copied verbatim and identical over three runs. Both tables have at most 30 000 rows, so
 * ANALYZE reads every row and the plans never change between runs. plan() prints only node lines and join conditions
 * (it drops PostgreSQL 18's "Index Searches" / "Heap Fetches" / "Heap Blocks" lines); everything it prints is as the
 * server wrote it. No timings: the lesson compares plan shapes and row counts.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (sql) => db.query(sql)
// Print plan nodes and join conditions only.
async function plan(tag, tail) {
  console.log(\`-- \${tag}\`)
  const r = await q(\`explain (analyze, buffers off,
    costs off, timing off, summary off)
    select o.total from users u
    join orders o on o.user_id = u.id \${tail}\`)
  for (const { 'QUERY PLAN': l } of r.rows)
    if (/actual|Cond/.test(l)) console.log(l)
}

async function main() {
  await db.connect()
  await q(\`create table users
    (id int primary key, name text)\`)
  await q(\`insert into users select g, 'u' || g
    from generate_series(1, 10000) g\`)
  await q(\`create table orders
    (user_id int, total int)\`)
  await q(\`insert into orders
    select g % 10000 + 1, 5
    from generate_series(1, 30000) g\`)
  await q('create index on orders (user_id)')
  await q('analyze users, orders')

  await plan('3 users', 'where u.id <= 3')
  await plan('100 users', 'where u.id <= 100')
  await plan('all, sorted', 'order by u.id')

  await q('drop index orders_user_id_idx')
  await plan('3 users, no index', 'where u.id <= 3')

  // for experiments only: forbid hash joins
  await q('set enable_hashjoin = off')
  await plan('hashjoin off', 'where u.id <= 3')
  await db.end()
}
main()`

export type Algo = 'Nested Loop' | 'Hash Join' | 'Merge Join'

/** rest: at rest · read: read cheaply this step · waste: read far more than the result needs · idle: not used. */
export type Use = 'rest' | 'read' | 'waste' | 'idle'

export interface Side {
  /** What this step's plan does with the table, on a plate (≤ 13 characters). */
  plate: string
  use: Use
}

export interface Step extends BaseStep {
  /** The join node of this step's plan, if one ran yet. */
  algo?: Algo
  /** How the join node works this step (≤ 13 characters). */
  how?: string
  /** Rows the join returned. */
  result?: string
  users: Side
  orders: Side
  /** The index on orders (user_id): there, or dropped. */
  index: boolean
  /** A planner setting changed for the experiment. */
  setting?: string
  /** The join did far more work than its result needs. */
  wasted?: boolean
}

const P1 = [
  '-- 3 users',
  'Nested Loop (actual rows=9.00 loops=1)',
  '  ->  Index Only Scan using users_pkey on users u (actual rows=3.00 loops=1)',
  '        Index Cond: (id <= 3)',
  '  ->  Bitmap Heap Scan on orders o (actual rows=3.00 loops=3)',
  '        Recheck Cond: (u.id = user_id)',
  '        ->  Bitmap Index Scan on orders_user_id_idx (actual rows=3.00 loops=3)',
  '              Index Cond: (user_id = u.id)',
]
const P2 = [
  '-- 100 users',
  'Hash Join (actual rows=300.00 loops=1)',
  '  Hash Cond: (o.user_id = u.id)',
  '  ->  Seq Scan on orders o (actual rows=30000.00 loops=1)',
  '  ->  Hash (actual rows=100.00 loops=1)',
  '        ->  Index Only Scan using users_pkey on users u (actual rows=100.00 loops=1)',
  '              Index Cond: (id <= 100)',
]
const P3 = [
  '-- all, sorted',
  'Merge Join (actual rows=30000.00 loops=1)',
  '  Merge Cond: (u.id = o.user_id)',
  '  ->  Index Only Scan using users_pkey on users u (actual rows=10000.00 loops=1)',
  '  ->  Index Scan using orders_user_id_idx on orders o (actual rows=30000.00 loops=1)',
]
const P4 = [
  '-- 3 users, no index',
  'Hash Join (actual rows=9.00 loops=1)',
  '  Hash Cond: (o.user_id = u.id)',
  '  ->  Seq Scan on orders o (actual rows=30000.00 loops=1)',
  '  ->  Hash (actual rows=3.00 loops=1)',
  '        ->  Index Only Scan using users_pkey on users u (actual rows=3.00 loops=1)',
  '              Index Cond: (id <= 3)',
]
const P5 = [
  '-- hashjoin off',
  'Nested Loop (actual rows=9.00 loops=1)',
  '  ->  Seq Scan on orders o (actual rows=30000.00 loops=1)',
  '  ->  Materialize (actual rows=3.00 loops=30000)',
  '        ->  Index Only Scan using users_pkey on users u (actual rows=3.00 loops=1)',
  '              Index Cond: (id <= 3)',
]

const atRest: Side = { plate: 'not read yet', use: 'idle' }

export const steps: Step[] = [
  {
    title: 'Two tables, one join',
    caption:
      'users has 10 000 rows, orders 30 000: three orders per user, and an index on orders (user_id). ANALYZE gives the planner the row counts it will plan with.',
    line: 27,
    users: atRest,
    orders: atRest,
    index: true,
    out: [],
  },
  {
    title: 'Three users: Nested Loop',
    caption:
      'For u.id <= 3 the planner expects 3 users. Nested Loop reads them from users_pkey: that is the outer side. For each one it runs the inner side once.',
    line: 29,
    algo: 'Nested Loop',
    how: 'outer: users',
    users: { plate: '3 rows', use: 'read' },
    orders: atRest,
    index: true,
    out: P1,
  },
  {
    title: 'The inner side runs per outer row',
    caption:
      'The inner side looks up user_id = u.id in the index: loops=3, 3 rows each time, 9 rows in total. Three index lookups beat reading 30 000 orders.',
    line: 29,
    algo: 'Nested Loop',
    how: 'loops=3',
    result: '9 rows',
    users: { plate: '3 rows', use: 'read' },
    orders: { plate: '3 lookups', use: 'read' },
    index: true,
    out: P1,
  },
  {
    title: '100 users: Hash Join',
    caption:
      'Same join, u.id <= 100. A hundred index lookups now cost more than one pass over orders, so the plan changes. Only the estimated row count changed, not the query shape.',
    line: 30,
    algo: 'Hash Join',
    how: 'hash 100 ids',
    users: { plate: '100 rows', use: 'read' },
    orders: atRest,
    index: true,
    out: [...P1, ...P2],
  },
  {
    title: 'Build once, probe with every row',
    caption:
      'The Hash node puts the 100 users into a hash table in memory. Then a Seq Scan reads all 30 000 orders once, and each looks its user_id up in the hash: 300 matches.',
    line: 30,
    algo: 'Hash Join',
    how: 'probe 30000',
    result: '300 rows',
    users: { plate: '100 rows', use: 'read' },
    orders: { plate: 'seq 30000', use: 'read' },
    index: true,
    out: [...P1, ...P2],
  },
  {
    title: 'Both sides sorted: Merge Join',
    caption:
      'order by u.id over all rows. Both indexes already return rows sorted by the join key, so Merge Join walks the two lists side by side once, and the result comes out sorted with no Sort node.',
    line: 31,
    algo: 'Merge Join',
    how: 'walk in step',
    result: '30000 rows',
    users: { plate: 'pkey, sorted', use: 'read' },
    orders: { plate: 'index, sorted', use: 'read' },
    index: true,
    out: [...P1, ...P2, ...P3],
  },
  {
    title: 'Drop the index',
    caption:
      'Back to 3 users, without the index on orders. A nested loop would now need a full scan of orders per user, so the planner hashes the 3 users and scans orders once.',
    line: 34,
    algo: 'Hash Join',
    how: 'hash 3 ids',
    result: '9 rows',
    users: { plate: '3 rows', use: 'read' },
    orders: { plate: 'seq 30000', use: 'waste' },
    index: false,
    out: [...P1, ...P2, ...P3, ...P4],
  },
  {
    title: 'enable_hashjoin = off: an experiment',
    caption:
      'Turn hash joins off and the planner takes its next choice: a Nested Loop over all 30 000 orders, with the 3 users kept in Materialize and rescanned 30 000 times.',
    line: 38,
    algo: 'Nested Loop',
    how: 'loops=30000',
    result: '9 rows',
    users: { plate: '3, rescanned', use: 'read' },
    orders: { plate: 'outer 30000', use: 'waste' },
    index: false,
    setting: 'hashjoin off',
    wasted: true,
    out: [...P1, ...P2, ...P3, ...P4, ...P5],
  },
  {
    title: 'Counts and indexes pick the join',
    caption:
      'Few outer rows and an index on the inner side: Nested Loop. Many rows, no useful index: Hash Join. Inputs already sorted: Merge Join. enable_* settings are for comparing plans, never a fix.',
    line: 38,
    algo: 'Nested Loop',
    how: 'loops=30000',
    result: '9 rows',
    users: { plate: '3, rescanned', use: 'read' },
    orders: { plate: 'outer 30000', use: 'waste' },
    index: false,
    setting: 'hashjoin off',
    out: [...P1, ...P2, ...P3, ...P4, ...P5],
  },
]
