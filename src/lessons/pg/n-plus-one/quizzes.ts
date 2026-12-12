/**
 * Quiz code and answers: language-neutral. Each was run three times on PostgreSQL 18 with scripts/check-pg.mjs (a fresh
 * database per run, identical output); answers are the output, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Pool } = require('pg')
const pool = new Pool() // up to 10 connections
let trips = 0
const q = async (text, ...v) => {
  trips++
  return (await pool.query(text, v)).rows
}

async function main() {
  await pool.query(\`
    create table authors (id int, name text);
    create table posts (id int, author_id int);
    insert into authors values (1, 'a1'), (2, 'a2');
    insert into posts select g, g % 2 + 1
      from generate_series(1, 20) g\`)
  // The PR: "load the authors in parallel"
  const posts = await q('select * from posts')
  await Promise.all(posts.map(async (p) => {
    const [a] = await q(
      'select name from authors where id = $1',
      p.author_id)
    p.author = a.name
  }))
  console.log('round trips:', trips)
  console.log('connections used:', pool.totalCount)
  await pool.end()
}
main()`,
    answer: "round trips: 21 · connections used: 10",
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()

async function main() {
  await db.connect()
  await db.query(\`create table authors (id int);
    insert into authors values (1), (2), (3)\`)
  const ids = [1, 1, 2, 2, 2, 9]
  const { rows } = await db.query(
    'select id from authors where id = any($1)',
    [ids])
  console.log('ids sent:', ids.length)
  console.log('rows back:', rows.map((r) => r.id))
  await db.end()
}
main()`,
    answer: "ids sent: 6 · rows back: [ 1, 2 ]",
  },
  {
    code: `\\pset format unaligned
\\pset tuples_only on
create table authors (id int, name text);
create table posts (id int, author_id int);
insert into authors values (1, 'a1'), (2, 'a2');
insert into posts values (1, 1), (2, 2), (3, 99);

\\echo join
select p.id, a.name from posts p
  join authors a on a.id = p.author_id
  order by p.id;
\\echo left join
select p.id, a.name from posts p
  left join authors a on a.id = p.author_id
  order by p.id;`,
    answer: "join · 1|a1 · 2|a2 · left join · 1|a1 · 2|a2 · 3|",
  },
]
