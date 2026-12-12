/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run, three runs each); answers are the output, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `\\a
\\t
create extension pageinspect;
create table small (id int primary key);
insert into small select generate_series(1, 1000);
create table big (id int primary key);
insert into big select generate_series(1, 1000000);
select level + 1 from bt_metap('small_pkey');
select level + 1 from bt_metap('big_pkey');`,
    answer: '2 · 3',
  },
  {
    code: `\\a
\\t
create table users
  (id int, email text, name text, city text);
insert into users
  select g, 'u' || g || '@a.io', 'name ' || g,
         'city ' || g % 50
  from generate_series(1, 100000) g;
create index on users (id);
create index on users (email);
create index on users (name);
create index on users (city);
select format('table %s pages, indexes %s pages',
  pg_relation_size('users') / 8192,
  pg_indexes_size('users') / 8192);`,
    answer: 'table 831 pages, indexes 1143 pages',
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
// The plan's nodes, top first, without conditions.
const plan = async (q) => (await db.query(
  \`explain (costs off) \${q}\`)).rows
  .map((r) => r['QUERY PLAN'])
  .map((l) => l.replace('->', '').trim())
  .filter((l) => !l.includes(':'))
  .join(' > ')

async function main() {
  await db.connect()
  await db.query(\`create table users
      (id int, email text);
    insert into users select g, 'u' || g || '@a.io'
      from generate_series(1, 100000) g;
    create index users_email on users (email);
    analyze users\`)
  console.log(await plan(
    'select * from users order by email limit 3'))
  console.log(await plan(
    'select * from users order by id limit 3'))
  await db.end()
}
main()`,
    answer: 'Limit > Index Scan using users_email on users · Limit > Sort > Seq Scan on users',
  },
]
