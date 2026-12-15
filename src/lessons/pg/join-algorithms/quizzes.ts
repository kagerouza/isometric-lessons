/**
 * Quiz code and answers: language-neutral. Each was run three times on PostgreSQL 18 with scripts/check-pg.mjs (a fresh
 * database per run, identical output); answers are the printed lines, each line's indent dropped, joined with " · ".
 */
export const quizzes = [
  {
    code: `\\pset format unaligned
\\pset tuples_only on
create table users (id int primary key, name text);
insert into users select g, 'u' || g
  from generate_series(1, 10000) g;
create table vips (user_id int);
insert into vips values (7), (42), (99);
analyze users, vips;
explain (analyze, buffers off, costs off,
         timing off, summary off)
select u.name from vips v
  join users u on u.id = v.user_id;`,
    answer: "Merge Join (actual rows=3.00 loops=1) · Merge Cond: (u.id = v.user_id) · ->  Index Scan using users_pkey on users u (actual rows=100.00 loops=1) · Index Searches: 1 · ->  Sort (actual rows=3.00 loops=1) · Sort Key: v.user_id · Sort Method: quicksort  Memory: 25kB · ->  Seq Scan on vips v (actual rows=3.00 loops=1)",
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (sql) => db.query(sql)
async function main() {
  await db.connect()
  await q(\`create table users
    (id int primary key, name text)\`)
  await q(\`insert into users select g, 'u' || g
    from generate_series(1, 10000) g\`)
  await q(\`create table orders
    (user_id int, total int)\`)
  await q(\`insert into orders
    select g % 10000 + 1, 5
    from generate_series(1, 30000) g\`)
  await q('create index on orders (user_id)')
  await q('analyze users, orders')
  // the PR: "no more nested loops, ever"
  await q('set enable_nestloop = off')
  const r = await q(\`explain (analyze, buffers off,
    costs off, timing off, summary off)
    select o.total from users u
    join orders o on o.user_id = u.id
    where u.id <= 3\`)
  for (const { 'QUERY PLAN': l } of r.rows)
    if (/actual/.test(l)) console.log(l)
  await db.end()
}
main()`,
    answer: "Hash Join (actual rows=9.00 loops=1) · ->  Seq Scan on orders o (actual rows=30000.00 loops=1) · ->  Hash (actual rows=3.00 loops=1) · ->  Index Only Scan using users_pkey on users u (actual rows=3.00 loops=1)",
  },
  {
    code: `\\pset format unaligned
\\pset tuples_only on
create table a (n int);
create table b (n int);
insert into a select generate_series(1, 100);
insert into b select generate_series(1, 100);
analyze a, b;
explain (analyze, buffers off, costs off,
         timing off, summary off)
select count(*) from a join b on b.n < a.n;`,
    answer: "Aggregate (actual rows=1.00 loops=1) · ->  Nested Loop (actual rows=4950.00 loops=1) · Join Filter: (b.n < a.n) · Rows Removed by Join Filter: 5050 · ->  Seq Scan on a (actual rows=100.00 loops=1) · ->  Materialize (actual rows=100.00 loops=100) · Storage: Memory  Maximum Storage: 20kB · ->  Seq Scan on b (actual rows=100.00 loops=1)",
  },
]
