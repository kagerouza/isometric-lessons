/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run, three runs each); answers are psql's output, lines trimmed and joined with " · ". Quiz 3's sort memory
 * (29kB) is what PostgreSQL 18.7 reports on 64-bit Windows; it was the same on every run.
 */
export const quizzes = [
  {
    code: `\\pset tuples_only on
\\pset format unaligned
create table posts (id int primary key, day date);
insert into posts values (1, '2026-01-01'),
  (2, '2026-01-02'), (3, '2026-01-02'),
  (4, '2026-01-03');
-- page 1, newest first
select string_agg(id::text, ' ') from (
  select id from posts
  order by day desc, id desc limit 2) p;
-- page 2: older than the last day seen (id 3)
select string_agg(id::text, ' ') from (
  select id from posts where day < '2026-01-02'
  order by day desc, id desc limit 2) p;
-- page 2: compare (day, id) as one key
select string_agg(id::text, ' ') from (
  select id from posts
  where (day, id) < ('2026-01-02', 3)
  order by day desc, id desc limit 2) p;`,
    answer: '4 3 · 1 · 2 1',
  },
  {
    code: `\\pset tuples_only on
\\pset format unaligned
create table t as
  select g as id from generate_series(1, 9) g;
select string_agg(id::text, ' ') from (
  select id from t order by id limit 3) p;
delete from t where id = 2;
select string_agg(id::text, ' ') from (
  select id from t order by id offset 3 limit 3) p;`,
    answer: '1 2 3 · 5 6 7',
  },
  {
    code: `\\pset tuples_only on
\\pset format unaligned
create table t as
  select g as id, g % 997 as v
  from generate_series(1, 10000) g;
analyze t;
explain (analyze, buffers off, costs off,
         timing off, summary off)
select id from t order by v offset 100 limit 10;`,
    answer: 'Limit (actual rows=10.00 loops=1) · ->  Sort (actual rows=110.00 loops=1) · Sort Key: v · Sort Method: top-N heapsort  Memory: 29kB · ->  Seq Scan on t (actual rows=10000.00 loops=1)',
  },
]
