import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 (`node scripts/check-pg-lesson.mjs src/lessons/pg/pages-and-rows`, a fresh database per run).
 * Output copied verbatim (psql's blank lines between results left out); identical over three runs. ctids are
 * deterministic in a fresh table: rows of ~1 kB fill 7 per 8 kB page, and the UPDATE's new version fits in page 0.
 * pageinspect needs a superuser, which the lesson server's user is.
 */
// check-pg: .sql (the checker reads this line: the sample starts with a comment)
export const code = `-- 20 rows of about 1 kB each
create table t (id int, note text);
insert into t
  select g, repeat('x', 1000)
  from generate_series(1, 20) g;

select pg_relation_size('t') / 8192 as pages;
select ctid, id from t where id in (1, 7, 8, 20);

-- an UPDATE writes a new version of the row
update t set note = 'short' where id = 1;
select ctid, id from t where id = 1;

-- page 0 now holds both versions of row 1
create extension pageinspect;
select lp, t_ctid, t_xmax <> 0 as replaced
from heap_page_items(get_raw_page('t', 0))
where lp in (1, 8);

-- a query sees only the live one
select count(*) from t where id = 1;`

export interface Tuple {
  /** Stable id for animation, e.g. "r1" for the first version of row 1, "r1b" for the second. */
  key: string
  id: number
  page: number
  slot: number
  /** rest: live row · focus: in this step's result · new: just written · dead: replaced, invisible to queries. */
  state: 'rest' | 'focus' | 'new' | 'dead'
}

export interface Step extends BaseStep {
  pages: number
  tuples: Tuple[]
}

const R: string[][] = [
  [
    ' pages ',
    '-------',
    '     3',
    '(1 row)',
  ],
  [
    ' ctid  | id ',
    '-------+----',
    ' (0,1) |  1',
    ' (0,7) |  7',
    ' (1,1) |  8',
    ' (2,6) | 20',
    '(4 rows)',
  ],
  [
    ' ctid  | id ',
    '-------+----',
    ' (0,8) |  1',
    '(1 row)',
  ],
  [
    ' lp | t_ctid | replaced ',
    '----+--------+----------',
    '  1 | (0,8)  | t',
    '  8 | (0,8)  | f',
    '(2 rows)',
  ],
  [
    ' count ',
    '-------',
    '     1',
    '(1 row)',
  ],
]

const rows = (focus: number[] = []): Tuple[] =>
  Array.from({ length: 20 }, (_, i) => {
    const id = i + 1
    const page = Math.floor(i / 7)
    return { key: `r${id}`, id, page, slot: (i % 7) + 1, state: focus.includes(id) ? 'focus' : 'rest' }
  })
const updated = (old: Tuple['state'], next: Tuple['state']): Tuple[] => [
  ...rows().map((t) => (t.id === 1 ? { ...t, state: old } : t)),
  { key: 'r1b', id: 1, page: 0, slot: 8, state: next },
]

export const steps: Step[] = [
  {
    title: 'A table is a file of pages',
    caption:
      'CREATE TABLE makes an empty file on disk. Postgres reads and writes it in fixed 8 kB pages, numbered from 0. The table is called a heap: rows go wherever there is room.',
    line: 2,
    pages: 1,
    tuples: [],
    out: [],
  },
  {
    title: 'Rows fill page after page',
    caption:
      'Each row is about 1 kB of text plus a 24-byte header and a 4-byte line pointer. Seven fit in a page, so 20 rows take pages 0, 1 and 2.',
    line: 5,
    pages: 3,
    tuples: rows(),
    out: [],
  },
  {
    title: 'Three pages',
    caption:
      'pg_relation_size is the file size in bytes; divided by 8192 it gives 3 pages. Every scan of this table reads whole pages, never single rows.',
    line: 7,
    pages: 3,
    tuples: rows(),
    out: [...R[0]],
  },
  {
    title: 'ctid: page and slot',
    caption:
      'Every row version has a ctid, its physical address: (page, line pointer). Row 7 is the last in page 0, row 8 the first in page 1, row 20 sixth in page 2.',
    line: 8,
    pages: 3,
    tuples: rows([1, 7, 8, 20]),
    out: [...R[0], ...R[1]],
  },
  {
    title: 'UPDATE writes a new version',
    caption:
      'Postgres never changes a row in place. The UPDATE writes a whole new version of row 1. Page 0 still had room, so it lands in slot 8 of the same page.',
    line: 11,
    pages: 3,
    tuples: updated('rest', 'new'),
    out: [...R[0], ...R[1]],
  },
  {
    title: 'The row moved',
    caption:
      'Row 1 is now at (0,8). Same id, same table, new address: a ctid identifies one version of a row, not the row.',
    line: 12,
    pages: 3,
    tuples: updated('dead', 'focus'),
    out: [...R[0], ...R[1], ...R[2]],
  },
  {
    title: 'The old version is still there',
    caption:
      'pageinspect reads the raw page. Slot 1 still holds the old version: its xmax is set (a transaction replaced it) and its t_ctid points to the new one at (0,8).',
    line: 18,
    pages: 3,
    tuples: updated('dead', 'focus'),
    out: [...R[0], ...R[1], ...R[2], ...R[3]],
  },
  {
    title: 'Queries see one version',
    caption:
      'count(*) finds one row 1. Every scan checks each version against its snapshot and skips the ones replaced by committed transactions. VACUUM frees slot 1 later.',
    line: 21,
    pages: 3,
    tuples: updated('dead', 'focus'),
    out: [...R[0], ...R[1], ...R[2], ...R[3], ...R[4]],
  },
  {
    title: 'An address, not an id',
    caption:
      'A ctid changes on every UPDATE and after VACUUM FULL. Use it to understand storage, never as a key: store the primary key instead.',
    pages: 3,
    tuples: updated('dead', 'rest'),
    out: [...R[0], ...R[1], ...R[2], ...R[3], ...R[4]],
  },
]
