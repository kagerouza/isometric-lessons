/**
 * Quiz code and answers: language-neutral. Each was run three times on PostgreSQL 18 with scripts/check-pg.mjs (a fresh
 * database per run, identical output); answers are psql's output, each line's indent dropped, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `\\pset format unaligned
\\pset tuples_only on
create table t (a int, b int);
insert into t select g % 100, g % 100
  from generate_series(1, 10000) g;
analyze t;
explain (analyze, buffers off, timing off,
         summary off)
select * from t where a = 1 and b = 1;`,
    answer: "Seq Scan on t  (cost=0.00..195.00 rows=1 width=8) (actual rows=100.00 loops=1) · Filter: ((a = 1) AND (b = 1)) · Rows Removed by Filter: 9900",
  },
  {
    code: `\\pset format unaligned
\\pset tuples_only on
create table orders (id int, total int);
insert into orders select g, g % 10
  from generate_series(1, 30000) g;
-- the PR: "speed up the report with an index"
create index on orders (total);
analyze orders;
explain (analyze, buffers off, costs off,
         timing off, summary off)
select * from orders where total > 0;`,
    answer: "Seq Scan on orders (actual rows=27000.00 loops=1) · Filter: (total > 0) · Rows Removed by Filter: 3000",
  },
  {
    code: `\\pset format unaligned
\\pset tuples_only on
create table users (id int);
create table orders (user_id int);
insert into users select generate_series(1, 1000);
insert into orders select g % 1000 + 1
  from generate_series(1, 4000) g;
create index on orders (user_id);
analyze users, orders;
set enable_bitmapscan = off;
explain (analyze, buffers off, costs off,
         timing off, summary off)
select * from users u join orders o
  on o.user_id = u.id where u.id <= 5;`,
    answer: "Nested Loop (actual rows=20.00 loops=1) · ->  Seq Scan on users u (actual rows=5.00 loops=1) · Filter: (id <= 5) · Rows Removed by Filter: 995 · ->  Index Only Scan using orders_user_id_idx on orders o (actual rows=4.00 loops=5) · Index Cond: (user_id = u.id) · Heap Fetches: 20 · Index Searches: 5",
  },
]
