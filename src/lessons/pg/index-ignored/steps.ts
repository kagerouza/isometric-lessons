import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run on PostgreSQL 18 (`node scripts/check-pg-lesson.mjs src/lessons/pg/index-ignored`, a fresh database per run).
 * Output copied verbatim (psql's blank lines between results left out); identical over three runs. Plain EXPLAIN
 * (no ANALYZE) is enough: the lesson is about which plan the planner picks. The ANALYZE after the expression index
 * gathers statistics for lower(email), without which the planner guesses and picks a bitmap scan.
 */
export const code = `create table users
  (id bigint, email text, active boolean);
insert into users
  select g, 'u' || g || '@a.io', g % 100 <> 0
  from generate_series(1, 100000) g;
create index users_email on users (email);
create index users_id on users (id);
create index users_active on users (active);
analyze users;

-- 1. the index is used
explain (costs off) select id from users
where email = 'u77@a.io';
-- 2. a function on the column
explain (costs off) select id from users
where lower(email) = 'u77@a.io';
-- 3. a leading wildcard
explain (costs off) select id from users
where email like '%77@a.io';
-- 4. a different type
explain (costs off) select email from users
where id = 77.0;
-- 5. most rows match anyway
explain (costs off) select id from users
where active;

-- fix 2: index the expression itself
create index users_lower on users (lower(email));
analyze users;
explain (costs off) select id from users
where lower(email) = 'u77@a.io';`

export interface Step extends BaseStep {
  /** The query's condition, as the scene prints it. */
  cond?: string
  /** The index that could serve it, and the key it stores. */
  index: { name: string; key: string }
  /**
   * used: Index Scan · mismatch: the index cannot answer this condition · cheaper: it could, but reading the table in
   * order costs less · rest: no query yet.
   */
  verdict: 'used' | 'mismatch' | 'cheaper' | 'rest'
}

const R: string[][] = [
  [
    '                QUERY PLAN                ',
    '------------------------------------------',
    ' Index Scan using users_email on users',
    '   Index Cond: (email = \'u77@a.io\'::text)',
    '(2 rows)',
  ],
  [
    '                 QUERY PLAN                  ',
    '---------------------------------------------',
    ' Seq Scan on users',
    '   Filter: (lower(email) = \'u77@a.io\'::text)',
    '(2 rows)',
  ],
  [
    '              QUERY PLAN               ',
    '---------------------------------------',
    ' Seq Scan on users',
    '   Filter: (email ~~ \'%77@a.io\'::text)',
    '(2 rows)',
  ],
  [
    '            QUERY PLAN            ',
    '----------------------------------',
    ' Seq Scan on users',
    '   Filter: ((id)::numeric = 77.0)',
    '(2 rows)',
  ],
  [
    '    QUERY PLAN     ',
    '-------------------',
    ' Seq Scan on users',
    '   Filter: active',
    '(2 rows)',
  ],
  [
    '                   QUERY PLAN                    ',
    '-------------------------------------------------',
    ' Index Scan using users_lower on users',
    '   Index Cond: (lower(email) = \'u77@a.io\'::text)',
    '(2 rows)',
  ],
]

const out = (n: number) => R.slice(0, n).flat()
const EMAIL = { name: 'users_email', key: 'email' }

export const steps: Step[] = [
  {
    title: 'Three indexes, 100,000 rows',
    caption:
      'users gets indexes on email, id and active. 99% of the rows are active. ANALYZE records that, and the planner uses it to estimate how many rows each condition matches.',
    line: 9,
    index: EMAIL,
    verdict: 'rest',
    out: [],
  },
  {
    title: 'The index works',
    caption:
      'email = \'u77@a.io\' compares the indexed column itself with a constant. The planner can search the sorted emails for it: Index Scan with an Index Cond.',
    line: 13,
    cond: "email = 'u77…'",
    index: EMAIL,
    verdict: 'used',
    out: out(1),
  },
  {
    title: 'A function on the column',
    caption:
      'The index stores email, not lower(email). Knowing where u77@a.io sorts says nothing about where lower(email) values sort, so every row is read and lowered: Seq Scan.',
    line: 16,
    cond: 'lower(email) = …',
    index: EMAIL,
    verdict: 'mismatch',
    out: out(2),
  },
  {
    title: 'A leading wildcard',
    caption:
      'A sorted index can find a known prefix, like u77%. With % first, a match could sort anywhere, so there is no range to search. LIKE shows up as ~~ in plans.',
    line: 19,
    cond: "like '%77…'",
    index: EMAIL,
    verdict: 'mismatch',
    out: out(3),
  },
  {
    title: 'A different type',
    caption:
      '77.0 is a numeric, and bigint = numeric is resolved by casting the column: (id)::numeric. That is a function on the column again, so the bigint index on id cannot help.',
    line: 22,
    cond: 'id = 77.0',
    index: { name: 'users_id', key: 'id bigint' },
    verdict: 'mismatch',
    out: out(4),
  },
  {
    title: 'Most rows match',
    caption:
      'The index on active could be used, but 99,000 rows match. Fetching them through the index would visit nearly every page in random order; reading the table in order is cheaper.',
    line: 25,
    cond: 'where active',
    index: { name: 'users_active', key: 'active' },
    verdict: 'cheaper',
    out: out(5),
  },
  {
    title: 'Index the expression',
    caption:
      'An expression index stores lower(email) for each row. A query using exactly that expression now gets an Index Scan, with lower(email) in its Index Cond.',
    line: 31,
    cond: 'lower(email) = …',
    index: { name: 'users_lower', key: 'lower(email)' },
    verdict: 'used',
    out: out(6),
  },
  {
    title: 'What an index can answer',
    caption:
      'An index helps when the condition puts the indexed expression, unchanged and of the same type, against a value, with a known prefix for LIKE, and matches few rows.',
    cond: 'lower(email) = …',
    index: { name: 'users_lower', key: 'lower(email)' },
    verdict: 'used',
    out: out(6),
  },
]
