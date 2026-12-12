import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 (`node scripts/check-pg-lesson.mjs src/lessons/pg/btree-indexes`, a fresh database per run).
 * Output copied verbatim (psql's blank lines between results left out); identical over three runs, including the
 * Buffers lines: in a fresh database the heap is cached after the load and the new index pages are not. PostgreSQL 18
 * prints Buffers by default with ANALYZE; this lesson keeps them because page counts are the point.
 * The scene draws 4 leaves and 6 of the 541 heap pages: the real tree has 3 levels and many more leaves.
 */
export const code = `create table users (id int, email text);
insert into users
  select g, 'u' || g || '@a.io'
  from generate_series(1, 100000) g;
analyze users;

-- no index: read every page, keep one row
explain (analyze, costs off,
         timing off, summary off)
select id from users where email = 'u77@a.io';

create index users_email on users (email);

-- with the index: walk the tree, then fetch one row
explain (analyze, costs off,
         timing off, summary off)
select id from users where email = 'u77@a.io';

-- how tall is the tree, how big is the table?
create extension pageinspect;
select level + 1 as levels
from bt_metap('users_email');
select pg_relation_size('users') / 8192 as pages;`

export interface Step extends BaseStep {
  /** none: no index yet · rest: built · path: root → inner → leaf for 'u77@a.io' lit. */
  tree: 'none' | 'rest' | 'path'
  /** rest: pages at rest · scan: every page read (sequential scan) · hit: only page 0 read, the row found. */
  heap: 'rest' | 'scan' | 'hit'
}

const R: string[][] = [
  [
    '                  QUERY PLAN                  ',
    '----------------------------------------------',
    ' Seq Scan on users (actual rows=1.00 loops=1)',
    '   Filter: (email = \'u77@a.io\'::text)',
    '   Rows Removed by Filter: 99999',
    '   Buffers: shared hit=541',
    ' Planning:',
    '   Buffers: shared hit=16',
    '(6 rows)',
  ],
  [
    '                            QUERY PLAN                            ',
    '------------------------------------------------------------------',
    ' Index Scan using users_email on users (actual rows=1.00 loops=1)',
    '   Index Cond: (email = \'u77@a.io\'::text)',
    '   Index Searches: 1',
    '   Buffers: shared hit=1 read=3',
    ' Planning:',
    '   Buffers: shared hit=15 read=1',
    '(6 rows)',
  ],
  [
    ' levels ',
    '--------',
    '      3',
    '(1 row)',
  ],
  [
    ' pages ',
    '-------',
    '   541',
    '(1 row)',
  ],
]

const ALL = R.flat()

export const steps: Step[] = [
  {
    title: '100,000 rows, no index',
    caption:
      'The users table gets 100,000 rows, about 185 per page. ANALYZE gathers statistics so the planner can estimate how many rows a condition matches.',
    line: 5,
    tree: 'none',
    heap: 'rest',
    out: [],
  },
  {
    title: 'Find one email',
    caption:
      'With no index, the only way to find u77@a.io is a sequential scan: read every page of the table and test every row against the condition.',
    line: 10,
    tree: 'none',
    heap: 'scan',
    out: [...R[0]],
  },
  {
    title: 'Read the first plan',
    caption:
      'Seq Scan found 1 row. Filter is the test applied to each row; Rows Removed by Filter: 99999 is the work thrown away. Buffers: shared hit=541 means 541 pages read.',
    line: 10,
    tree: 'none',
    heap: 'scan',
    out: [...R[0]],
  },
  {
    title: 'CREATE INDEX builds a B-tree',
    caption:
      'The index stores every email with its row’s ctid, sorted. Leaves hold the entries; each inner page holds one key per child, enough to pick which child to go down.',
    line: 12,
    tree: 'rest',
    heap: 'rest',
    out: [...R[0]],
  },
  {
    title: 'Walk down the tree',
    caption:
      'Now the planner picks an Index Scan. It reads the root, follows the key range that holds u77@a.io to an inner page, then to the leaf with the entry.',
    line: 17,
    tree: 'path',
    heap: 'rest',
    out: [...R[0]],
  },
  {
    title: 'Then fetch the row',
    caption:
      'The leaf entry gives the ctid, so one heap page is read to get the row itself. Four pages in all: Buffers says 3 had to be read in and 1 was already in the cache.',
    line: 17,
    tree: 'path',
    heap: 'hit',
    out: [...R[0], ...R[1]],
  },
  {
    title: 'Index Cond, not Filter',
    caption:
      'Index Cond means the condition was used to search, not to discard rows afterwards. Index Searches: 1 is one walk from root to leaf. No rows were removed.',
    line: 17,
    tree: 'path',
    heap: 'hit',
    out: [...R[0], ...R[1]],
  },
  {
    title: 'Three levels',
    caption:
      'bt_metap reads the index’s meta page: the root is at level 2, so a search reads 3 index pages. Each inner page points to hundreds of children.',
    line: 22,
    tree: 'rest',
    heap: 'rest',
    out: [...R[0], ...R[1], ...R[2]],
  },
  {
    title: '4 pages instead of 541',
    caption:
      'The table is 541 pages. The sequential scan read them all; the index scan read 4. With 1,000 times more rows, the tree grows by about one level.',
    line: 23,
    tree: 'path',
    heap: 'hit',
    out: ALL,
  },
]
