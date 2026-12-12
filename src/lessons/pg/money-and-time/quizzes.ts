/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run); answers are the printed output, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()

async function main() {
  await db.connect()
  await db.query('create table cart (price float8)')
  await db.query(
    'insert into cart values (0.1), (0.2)')
  const { rows } = await db.query(\`select
    sum(price) = 0.3 as ok, sum(price) as total
    from cart\`)
  console.log(rows[0])
  await db.end()
}
main()`,
    answer: '{ ok: false, total: 0.30000000000000004 }',
  },
  {
    code: `\\pset tuples_only on
\\pset format unaligned
create table t (n numeric(12, 2));
insert into t values (0.125), (0.135), (1 / 3.0);
select n from t;`,
    answer: '0.13 · 0.14 · 0.33',
  },
  {
    code: `\\pset tuples_only on
\\pset format unaligned
create table ev (at timestamp);
insert into ev values ('2026-03-01 09:00');
set time zone 'UTC';
select at = '2026-03-01 09:00+04'::timestamptz
from ev;
set time zone 'Asia/Baku';
select at = '2026-03-01 09:00+04'::timestamptz
from ev;`,
    answer: 'f · t',
  },
]
