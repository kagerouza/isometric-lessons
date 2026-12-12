import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 with node-postgres 8 (`node scripts/check-pg-lesson.mjs src/lessons/pg/reading-plans`, a fresh
 * database per run). Output copied verbatim and identical over three runs: both tables are under 30 000 rows, so
 * ANALYZE reads every row and the estimates never change. explain() removes the cost=… and width=… fields and the
 * PG 18 "Index Searches" / "Heap Blocks" / "Heap Fetches" lines, to keep the plan narrow; everything else is as printed.
 */
export const code = `const { Client } = require('pg')
const db = new Client()
const q = (sql) => db.query(sql)
const noise = /Searches|Heap (Blocks|Fetches)/
// Plan lines: rows estimate kept, costs cut.
async function explain(sql) {
  const r = await q(\`explain (analyze, buffers off,
    timing off, summary off) \${sql}\`)
  for (const { 'QUERY PLAN': l } of r.rows) {
    if (noise.test(l)) continue
    console.log(l.replace(
      / {2}\\(cost=\\S+ (rows=\\d+) .*?\\)/, ' ($1)'))
  }
}

async function main() {
  await db.connect()
  await q(\`create table users
    (id int primary key, city text, country text)\`)
  await q(\`insert into users select g,
    case when g % 10 = 0 then 'Baku' else 'c' end,
    case when g % 10 = 0 then 'AZ' else 'k' end
    from generate_series(1, 10000) g\`)
  await q(\`create table orders
    (user_id int, total int)\`)
  await q(\`insert into orders
    select g % 10000 + 1, 5
    from generate_series(1, 30000) g\`)
  await q('create index on users (city)')
  await q('create index on orders (user_id)')
  await q('analyze users, orders')

  const baku = \`select * from users
    where city = 'Baku' and country = 'AZ'\`
  await explain(baku)
  await q(\`create statistics s (dependencies)
    on city, country from users\`)
  await q('analyze users')
  await explain(baku)
  await explain(\`select o.total from users u join
    orders o on o.user_id = u.id where u.id < 4\`)
  await db.end()
}
main()`

export interface PlanNode {
  id: string
  /** Short node name, as on the block. */
  label: string
  /** Estimated rows → actual rows (per loop), and loops when more than one. */
  rows: string
  /** Tree position: depth (0 = root) and place among siblings (-1 left, 0 alone, 1 right). */
  depth: number
  side: -1 | 0 | 1
  /** rest: not looked at yet · focus: read this step · ok: estimate matches · wrong: estimate far off. */
  state: 'rest' | 'focus' | 'ok' | 'wrong'
}

export interface Step extends BaseStep {
  nodes: PlanNode[]
  /** Extended statistics created on the table, shown as a plate beside the tree. */
  stats?: boolean
}

const P1 = [
  'Bitmap Heap Scan on users (rows=100) (actual rows=1000.00 loops=1)',
  '  Recheck Cond: (city = \'Baku\'::text)',
  '  Filter: (country = \'AZ\'::text)',
  '  ->  Bitmap Index Scan on users_city_idx (rows=1000) (actual rows=1000.00 loops=1)',
  '        Index Cond: (city = \'Baku\'::text)',
]
const P2 = [
  'Bitmap Heap Scan on users (rows=1000) (actual rows=1000.00 loops=1)',
  '  Recheck Cond: (city = \'Baku\'::text)',
  '  Filter: (country = \'AZ\'::text)',
  '  ->  Bitmap Index Scan on users_city_idx (rows=1000) (actual rows=1000.00 loops=1)',
  '        Index Cond: (city = \'Baku\'::text)',
]
const P3 = [
  'Nested Loop (rows=9) (actual rows=9.00 loops=1)',
  '  ->  Index Only Scan using users_pkey on users u (rows=3) (actual rows=3.00 loops=1)',
  '        Index Cond: (id < 4)',
  '  ->  Bitmap Heap Scan on orders o (rows=3) (actual rows=3.00 loops=3)',
  '        Recheck Cond: (u.id = user_id)',
  '        ->  Bitmap Index Scan on orders_user_id_idx (rows=3) (actual rows=3.00 loops=3)',
  '              Index Cond: (user_id = u.id)',
]

type S = PlanNode['state']
const heap1 = (state: S, rows = '100 → 1000'): PlanNode => ({
  id: 'heap',
  label: 'Bitmap Heap',
  rows,
  depth: 0,
  side: 0,
  state,
})
const index1 = (state: S): PlanNode => ({
  id: 'bidx',
  label: 'Bitmap Index',
  rows: '1000 → 1000',
  depth: 1,
  side: 0,
  state,
})
const loop = (s: [S, S, S, S]): PlanNode[] => [
  { id: 'nl', label: 'Nested Loop', rows: '9 → 9', depth: 0, side: 0, state: s[0] },
  { id: 'uix', label: 'Index Only', rows: '3 → 3', depth: 1, side: -1, state: s[1] },
  { id: 'oheap', label: 'Bitmap Heap', rows: '3 → 3 ×3', depth: 1, side: 1, state: s[2] },
  { id: 'oidx', label: 'Bitmap Index', rows: '3 → 3 ×3', depth: 2, side: 1, state: s[3] },
]

export const steps: Step[] = [
  {
    title: 'Two tables, one skew',
    caption:
      'Every tenth user lives in Baku, and exactly those users have country AZ. The two columns always agree, but Postgres doesn\u2019t know that yet.',
    line: 31,
    nodes: [],
    out: [],
  },
  {
    title: 'A plan is a tree',
    caption:
      'EXPLAIN ANALYZE runs the query and prints the plan it used. Each line starting with a name is a node; "->" marks a child. Data flows up: children run first.',
    line: 35,
    nodes: [heap1('rest'), index1('rest')],
    out: P1,
  },
  {
    title: 'Start at the deepest node',
    caption:
      'Bitmap Index Scan looks up city = \'Baku\' in users_city_idx. The planner expected 1000 rows and got 1000: the first number is the estimate, actual rows is the truth.',
    line: 35,
    nodes: [heap1('rest'), index1('ok')],
    out: P1,
  },
  {
    title: 'Then its parent',
    caption:
      'Bitmap Heap Scan fetches those rows and applies the Filter on country. It expected 100 rows and got 1000: ten times more. A join built on top of it would plan for the wrong number.',
    line: 35,
    nodes: [heap1('wrong'), index1('ok')],
    out: P1,
  },
  {
    title: 'Why it guessed 100',
    caption:
      'Postgres keeps statistics per column: city is Baku in 10% of rows, country is AZ in 10%. It assumes columns are independent and multiplies: 1% of 10 000 is 100.',
    line: 35,
    nodes: [heap1('wrong'), index1('ok')],
    out: P1,
  },
  {
    title: 'Tell it the columns depend',
    caption:
      'CREATE STATISTICS … (dependencies) makes ANALYZE measure how much one column determines the other. Here city fully decides country.',
    line: 37,
    nodes: [heap1('rest'), index1('rest')],
    stats: true,
    out: P1,
  },
  {
    title: 'The estimate is right now',
    caption:
      'Same query, same plan, but the estimate is 1000 and matches. With one table the plan didn\u2019t change; in a join, a 10× error is what picks a nested loop over millions of rows.',
    line: 39,
    nodes: [heap1('ok', '1000 → 1000'), index1('ok')],
    stats: true,
    out: [...P1, ...P2],
  },
  {
    title: 'A join has two inputs',
    caption:
      'Nested Loop runs its first child once: an Index Only Scan on users_pkey finds 3 users. It needs no table visit because the index holds id.',
    line: 41,
    nodes: loop(['rest', 'ok', 'rest', 'rest']),
    stats: true,
    out: [...P1, ...P2, ...P3],
  },
  {
    title: 'actual rows is per loop',
    caption:
      'The second child runs once per outer row: loops=3. Its actual rows=3.00 is the average per loop, so it produced 3 × 3 = 9 rows in total. Always multiply by loops.',
    line: 41,
    nodes: loop(['rest', 'ok', 'focus', 'focus']),
    stats: true,
    out: [...P1, ...P2, ...P3],
  },
  {
    title: 'Compare estimate and actual, bottom up',
    caption:
      'Nested Loop expected 9 and got 9. Read every plan this way: from the deepest node up, find the first one whose estimate is far from actual. That node is where the plan went wrong.',
    line: 41,
    nodes: loop(['ok', 'ok', 'ok', 'ok']),
    stats: true,
    out: [...P1, ...P2, ...P3],
  },
]
