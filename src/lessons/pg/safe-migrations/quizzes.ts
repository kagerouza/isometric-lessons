/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 through psql with scripts/check-pg.mjs (a
 * fresh database per run, three runs, same output); answers are the printed lines joined with " · ". \t \a turns on
 * one-value-per-line output and \set VERBOSITY terse leaves only the ERROR line of each error.
 */
export const quizzes = [
  {
    code: `\\t \\a
create table t (id int);
alter table t add constraint pos
  check (id > 0) not valid;
create view held as
  select mode from pg_locks
  where relation = 't'::regclass and granted;

begin;
create index on t (id);
select 'create index', * from held;
rollback;
begin;
alter table t validate constraint pos;
select 'validate', * from held;
rollback;
begin;
alter table t add c int;
select 'add column', * from held;
rollback;`,
    answer: 'create index|ShareLock · validate|ShareUpdateExclusiveLock · add column|AccessExclusiveLock',
  },
  {
    code: `\\t \\a
\\set VERBOSITY terse
create table orders (qty int);
insert into orders values (1), (-2);

-- Migration: no negative quantities from now on
alter table orders add constraint qty_ok
  check (qty >= 0) not valid;
insert into orders values (-5);
alter table orders validate constraint qty_ok;
select count(*) from orders;`,
    answer: 'ERROR:  new row for relation "orders" violates check constraint "qty_ok" · ERROR:  check constraint "qty_ok" of relation "orders" is violated by some row · 2',
  },
  {
    code: `\\t \\a
create table t (id int);
begin;
create index concurrently t_id on t (id);
rollback;
create index concurrently t_id on t (id);
select indexname from pg_indexes
  where tablename = 't';`,
    answer: 'ERROR:  CREATE INDEX CONCURRENTLY cannot run inside a transaction block · t_id',
  },
]
