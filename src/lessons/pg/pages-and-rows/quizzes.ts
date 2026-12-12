/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run, three runs each); answers are the output, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `\\a
\\t
create table t (id int, note text);
insert into t select g, repeat('x', 1000)
  from generate_series(1, 20) g;
delete from t where id = 3;
insert into t values (21, repeat('x', 1000));
select ctid from t where id = 21;`,
    answer: '(2,7)',
  },
  {
    code: `\\a
\\t
create table t (id int, note text);
insert into t select g, 'v1'
  from generate_series(1, 5) g;
-- cache where row 5 lives, to fetch it fast later
select ctid from t where id = 5;
update t set note = 'v2' where id = 5;
-- later: fetch row 5 by the cached address
select count(*) from t where ctid = '(0,5)';`,
    answer: '(0,5) · 0',
  },
  {
    code: `\\a
\\t
create table t (id int, note text)
  with (fillfactor = 50);
insert into t select g, repeat('x', 1000)
  from generate_series(1, 20) g;
select pg_relation_size('t') / 8192 as pages;`,
    answer: '7',
  },
]
