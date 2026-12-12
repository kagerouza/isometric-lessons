/**
 * Quiz code and answers: language-neutral. Each was run on PostgreSQL 18 with scripts/check-pg.mjs (a fresh database
 * per run, three runs each); answers are the output, lines joined with " · ".
 */
export const quizzes = [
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
  await db.query(\`create table events
      (id int, at timestamptz);
    insert into events select g, timestamptz
      '2026-01-01' + g * interval '1 minute'
      from generate_series(1, 100000) g;
    create index events_at on events (at);
    analyze events\`)
  console.log(await plan(\`select id from events
    where date(at) = '2026-02-01'\`))
  console.log(await plan(\`select id from events
    where at >= '2026-02-01'
      and at < '2026-02-02'\`))
  await db.end()
}
main()`,
    answer: 'Seq Scan on events · Index Scan using events_at on events',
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
      (id int, email text, active boolean);
    insert into users
      select g, 'u' || g || '@a.io',
      g % 100 <> 0
      from generate_series(1, 100000) g;
    create index users_active on users (active);
    analyze users\`)
  // "This index is never used. Drop it?"
  console.log(await plan(
    'select id from users where active'))
  console.log(await plan(
    'select id from users where not active'))
  await db.end()
}
main()`,
    answer: 'Seq Scan on users · Index Scan using users_active on users',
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
    create index users_id on users (id);
    analyze users\`)
  console.log(await plan(\`select * from users
    where email = 'u77@a.io' or id = 5\`))
  await db.end()
}
main()`,
    answer: 'Bitmap Heap Scan on users > BitmapOr > Bitmap Index Scan on users_email > Bitmap Index Scan on users_id',
  },
]
