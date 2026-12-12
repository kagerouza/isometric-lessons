import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 (`node scripts/check-pg-lesson.mjs src/lessons/pg/multicolumn-indexes`, a fresh database per
 * run). Output copied verbatim (psql's blank lines between results left out); identical over three runs. Each of the
 * 1,000 customers has 200 orders spread over 365 dates. The scene shows 3 customers and 4 dates of each: the real
 * index holds 200,000 entries.
 */
export const code = `create table orders
  (id int, customer int, created date);
insert into orders
  select g, g % 1000, date '2026-01-01' + g % 365
  from generate_series(1, 200000) g;
create index orders_cust_created
  on orders (customer, created);
analyze orders;

-- 1. the first column only
explain (costs off)
select id from orders where customer = 7;
-- 2. both columns
explain (costs off)
select id from orders
where customer = 7 and created = '2026-03-01';
-- 3. the second column only
explain (costs off)
select id from orders where created = '2026-03-01';
-- 4. the first column, sorted by the second
explain (costs off)
select id from orders
where customer = 7 order by created desc limit 5;`

/** An index entry's role this step: rest, range (in the scanned run), hit (the one entry found), want (a match the index can't reach as one run). */
export type Mark = 'rest' | 'range' | 'hit' | 'want'

export interface Step extends BaseStep {
  /** Entry marks by key `${customer}-${date}`; missing keys are at rest. */
  marks: Record<string, Mark>
  /** Heap pages: rest · some (only the matching rows' pages) · all (sequential scan). */
  heap: 'rest' | 'some' | 'all'
  /** The plan, in a few words, for the scene's plate. */
  plan?: string
}

export const CUSTOMERS = [6, 7, 8]
export const DATES = ['01-02', '03-01', '06-15', '12-31']

const R: string[][] = [
  [
    '                   QUERY PLAN                   ',
    '------------------------------------------------',
    ' Bitmap Heap Scan on orders',
    '   Recheck Cond: (customer = 7)',
    '   ->  Bitmap Index Scan on orders_cust_created',
    '         Index Cond: (customer = 7)',
    '(4 rows)',
  ],
  [
    '                            QUERY PLAN                             ',
    '-------------------------------------------------------------------',
    ' Index Scan using orders_cust_created on orders',
    '   Index Cond: ((customer = 7) AND (created = \'2026-03-01\'::date))',
    '(2 rows)',
  ],
  [
    '                QUERY PLAN                ',
    '------------------------------------------',
    ' Seq Scan on orders',
    '   Filter: (created = \'2026-03-01\'::date)',
    '(2 rows)',
  ],
  [
    '                          QUERY PLAN                           ',
    '---------------------------------------------------------------',
    ' Limit',
    '   ->  Index Scan Backward using orders_cust_created on orders',
    '         Index Cond: (customer = 7)',
    '(3 rows)',
  ],
]

const out = (n: number) => R.slice(0, n).flat()
const all7 = (m: Mark) => Object.fromEntries(DATES.map((d) => [`7-${d}`, m]))
const on0301 = Object.fromEntries(CUSTOMERS.map((c) => [`${c}-03-01`, 'want' as Mark]))

export const steps: Step[] = [
  {
    title: 'Sorted by customer, then date',
    caption:
      'The index on (customer, created) sorts entries by customer first; only entries with the same customer are sorted by date. Like a phone book: last name, then first name.',
    line: 8,
    marks: {},
    heap: 'rest',
    out: [],
  },
  {
    title: 'The first column: one run',
    caption:
      'All of customer 7’s 200 entries sit next to each other, so customer = 7 is one contiguous range of the index: Index Cond (customer = 7).',
    line: 12,
    marks: all7('range'),
    heap: 'some',
    plan: 'Bitmap Index Scan',
    out: out(1),
  },
  {
    title: 'Bitmap scans collect first',
    caption:
      '200 rows on as many pages: the Bitmap Index Scan first marks every page holding a match, then Bitmap Heap Scan reads those pages once each, in page order.',
    line: 12,
    marks: all7('range'),
    heap: 'some',
    plan: 'Bitmap Heap Scan',
    out: out(1),
  },
  {
    title: 'Both columns: one entry',
    caption:
      'customer = 7 and created = \'2026-03-01\' narrows the run to the entries with that date inside it. Both conditions are in the Index Cond, and an Index Scan fetches the row.',
    line: 16,
    marks: { '7-03-01': 'hit' },
    heap: 'some',
    plan: 'Index Scan',
    out: out(2),
  },
  {
    title: 'The second column alone',
    caption:
      'created = \'2026-03-01\' matches 548 orders of 200 different customers: a small piece inside each of their runs, spread over the whole index. There is no single range, so Postgres reads the table: Seq Scan.',
    line: 19,
    marks: on0301,
    heap: 'all',
    plan: 'Seq Scan',
    out: out(3),
  },
  {
    title: 'Already in order',
    caption:
      'Inside customer 7’s run, entries are sorted by created. ORDER BY created DESC LIMIT 5 reads the run backwards from its end and stops after five entries. No Sort node.',
    line: 23,
    marks: { '7-12-31': 'hit', '7-06-15': 'hit', '7-03-01': 'range', '7-01-02': 'range' },
    heap: 'some',
    plan: 'Index Scan Backward',
    out: out(4),
  },
  {
    title: 'Order the columns by use',
    caption:
      'Put columns compared with = first and the one used for ranges or sorting last. (customer, created) serves customer, customer + created and customer ORDER BY created, not created alone.',
    marks: all7('range'),
    heap: 'rest',
    out: out(4),
  },
]
