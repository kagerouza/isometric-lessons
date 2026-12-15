import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 through psql (`node scripts/check-pg-lesson.mjs src/lessons/pg/jsonb-gin`, a fresh database per
 * run). Line 1 turns on tuples-only, unaligned output. Output copied verbatim; identical over three runs: 20 000 rows,
 * so ANALYZE reads every row. The scene draws the heap as six pages; the real table has 187 (checked with
 * pg_relation_size), and the 200 refunds are spread over all of them (Heap Blocks: exact=187), so the indexes save
 * reading and testing 19 800 rows, not pages. Checked separately with EXPLAIN: @> '{"user": "42"}' also uses events_gin
 * (0 rows), and ->> 'user' = '42' is a Seq Scan; the scene shows both.
 */
export const code = `\\t \\a
create table events (id int, body jsonb);
insert into events select g, jsonb_build_object(
    'type', case when g % 100 = 0
                 then 'refund' else 'view' end,
    'user', g % 1000)
  from generate_series(1, 20000) g;
create index events_gin on events
  using gin (body jsonb_path_ops);
analyze events;

-- containment: the GIN index answers it
explain (analyze, buffers off, costs off,
         timing off, summary off)
select id from events
  where body @> '{"type": "refund"}';

-- ->> pulls out text: GIN can't help
explain (analyze, buffers off, costs off,
         timing off, summary off)
select id from events
  where body ->> 'type' = 'refund';

-- a B-tree on that exact expression can
create index events_type on events
  ((body ->> 'type'));
analyze events;
explain (analyze, buffers off, costs off,
         timing off, summary off)
select id from events
  where body ->> 'type' = 'refund';

-- types inside JSON: 42 is not "42"
select body from events where id = 42;
select 'number', count(*) from events
  where body @> '{"user": 42}';
select 'string', count(*) from events
  where body @> '{"user": "42"}';
select '->>', count(*) from events
  where body ->> 'user' = '42';`

/** rest: idle · used: the plan used it this step · skipped: there, but the plan could not use it · none: not built. */
export type IndexUse = 'rest' | 'used' | 'skipped' | 'none'

export interface Step extends BaseStep {
  /** The condition being run, on the query pad (≤ 13 characters). */
  cond?: string
  /** The scan node the plan chose, and whether that was cheap. */
  scan?: { label: string; cheap: boolean }
  /** What came back (≤ 13 characters). */
  result?: string
  /** The heap: rest, every row read and tested (scan), or only the matching rows fetched (hit). */
  heap: 'rest' | 'scan' | 'hit'
  /** A JSON document lifted out of the table to look at (≤ 15 characters). */
  doc?: string
  gin: IndexUse
  btree: IndexUse
  /** The result is wrong or surprising: ring the query pad. */
  alert?: boolean
}

const P1 = [
  'Bitmap Heap Scan on events (actual rows=200.00 loops=1)',
  '  Recheck Cond: (body @> \'{"type": "refund"}\'::jsonb)',
  '  Heap Blocks: exact=187',
  '  ->  Bitmap Index Scan on events_gin (actual rows=200.00 loops=1)',
  '        Index Cond: (body @> \'{"type": "refund"}\'::jsonb)',
  '        Index Searches: 1',
]
const P2 = [
  'Seq Scan on events (actual rows=200.00 loops=1)',
  "  Filter: ((body ->> 'type'::text) = 'refund'::text)",
  '  Rows Removed by Filter: 19800',
]
const P3 = [
  'Index Scan using events_type on events (actual rows=200.00 loops=1)',
  "  Index Cond: ((body ->> 'type'::text) = 'refund'::text)",
  '  Index Searches: 1',
]
const DOC = ['{"type": "view", "user": 42}']
const C1 = ['number|20']
const C2 = ['string|0']
const C3 = ['->>|20']

export const steps: Step[] = [
  {
    title: 'Events as jsonb',
    caption:
      '20 000 events, each a JSON document with a type and a user. One in a hundred is a refund. A GIN index with jsonb_path_ops covers the whole body column.',
    line: 9,
    heap: 'rest',
    gin: 'rest',
    btree: 'none',
    out: [],
  },
  {
    title: '@> uses the GIN index',
    caption:
      'body @> \'{"type": "refund"}\' asks: does the document contain this piece? The plan is a Bitmap Index Scan on events_gin, then a fetch of just the 200 matching rows.',
    line: 16,
    cond: '@> refund',
    scan: { label: 'Bitmap Scan', cheap: true },
    result: '200 rows',
    heap: 'hit',
    gin: 'used',
    btree: 'none',
    out: P1,
  },
  {
    title: 'What GIN stores',
    caption:
      'GIN is an inverted index: for every path and value in every document (type = refund, user = 42) it keeps the list of rows containing it. Containment looks up each piece and intersects the lists.',
    line: 16,
    cond: '@> refund',
    scan: { label: 'Bitmap Scan', cheap: true },
    result: '200 rows',
    heap: 'hit',
    gin: 'used',
    btree: 'none',
    out: P1,
  },
  {
    title: '->> can’t use it',
    caption:
      'body ->> \'type\' = \'refund\' means the same thing to you, but to the planner it is a text value computed per row. GIN indexes containment, not that text, so Postgres reads all 20 000 rows and throws away 19 800.',
    line: 22,
    cond: '->> = refund',
    scan: { label: 'Seq Scan', cheap: false },
    result: '200 rows',
    heap: 'scan',
    gin: 'skipped',
    btree: 'none',
    alert: true,
    out: [...P1, ...P2],
  },
  {
    title: 'Index the expression',
    caption:
      'A B-tree on the exact expression (body ->> \'type\') stores that text, sorted. ANALYZE after it, so the planner also gets statistics for the expression, not only the column.',
    line: 27,
    heap: 'rest',
    gin: 'rest',
    btree: 'rest',
    out: [...P1, ...P2],
  },
  {
    title: 'Now ->> finds the rows',
    caption:
      'The same ->> query becomes an Index Scan using events_type, 200 rows, nothing thrown away. It only works for this one expression: ->> \'user\' would need an index of its own.',
    line: 31,
    cond: '->> = refund',
    scan: { label: 'Index Scan', cheap: true },
    result: '200 rows',
    heap: 'hit',
    gin: 'rest',
    btree: 'used',
    out: [...P1, ...P2, ...P3],
  },
  {
    title: 'JSON has its own types',
    caption:
      'Look at one document: user is 42, a JSON number, because jsonb_build_object got an int. JSON also has strings, booleans and null, and jsonb keeps the difference.',
    line: 34,
    doc: '"user": 42',
    heap: 'rest',
    gin: 'rest',
    btree: 'rest',
    out: [...P1, ...P2, ...P3, ...DOC],
  },
  {
    title: '42 is not "42"',
    caption:
      'Containment compares JSON values with their types. The number 42 matches 20 events; the string "42" matches none. An app that sends user ids as strings silently finds nothing.',
    line: 38,
    doc: '"user": 42',
    cond: '@> "42"',
    scan: { label: 'Bitmap Scan', cheap: true },
    result: '0 rows',
    heap: 'rest',
    gin: 'used',
    btree: 'rest',
    alert: true,
    out: [...P1, ...P2, ...P3, ...DOC, ...C1, ...C2],
  },
  {
    title: '->> hides the type',
    caption:
      '->> turns every value into text, so the number 42 and the string "42" both become \'42\' and both match. Convenient, until half your rows hold one type and half the other.',
    line: 40,
    doc: '"user": 42',
    cond: "->> = '42'",
    scan: { label: 'Seq Scan', cheap: false },
    result: '20 rows',
    heap: 'scan',
    gin: 'skipped',
    btree: 'rest',
    out: [...P1, ...P2, ...P3, ...DOC, ...C1, ...C2, ...C3],
  },
]
