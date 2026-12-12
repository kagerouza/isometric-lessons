/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run, three runs, same output); answers are the printed lines joined with " · ". The .sql quizzes switch psql to
 * unaligned, tuples-only output so each result prints as one plain line.
 */
export const quizzes = [
  {
    code: `\\pset format unaligned
\\pset tuples_only on
create extension pageinspect;
create table t (n int);
create index on t (n);
insert into t values (0);
update t set n = n + 1;
update t set n = n + 1;
update t set n = n + 1;
select 'versions: ' || count(*)
from heap_page_items(get_raw_page('t', 0));
select 'rows: ' || count(*) from t;`,
    answer: 'versions: 4 · rows: 1',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const sql = (c, text, ...v) => c.query(text, v)
const onPage = async (when) => {
  const { rows } = await sql(b,
    \`select count(t_xmin)
    from heap_page_items(get_raw_page('t', 0))\`)
  console.log(\`\${when}:\`, rows[0].count, 'tuples')
}

async function main() {
  await a.connect(); await b.connect()
  await sql(b, 'create extension pageinspect')
  await sql(b, 'create table t (n int)')
  await sql(b, 'create index on t (n)')
  await sql(b, 'insert into t values (0)')
  // a nightly report, still running
  await sql(a,
    'begin isolation level repeatable read')
  await sql(a, 'select count(*) from t')
  for (let i = 0; i < 3; i++)
    await sql(b, 'update t set n = n + 1')
  await sql(b, 'vacuum t')
  await onPage('report open')
  await sql(a, 'commit')
  await sql(b, 'vacuum t')
  await onPage('report done')
  await a.end(); await b.end()
}
main()`,
    answer: 'report open: 4 tuples · report done: 1 tuples',
  },
  {
    code: `\\pset format unaligned
\\pset tuples_only on
create table t (n int);
insert into t values (1);
begin;
delete from t;
select 'inside: ' || count(*) from t;
rollback;
select 'after: ' || count(*) from t;
select 'xmax set: ' || (xmax::text <> '0') from t;`,
    answer: 'inside: 0 · after: 1 · xmax set: true',
  },
]
