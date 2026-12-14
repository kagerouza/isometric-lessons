/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs on PostgreSQL 18, three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()
const v1Add = 'insert into users (name) values ($1)'

async function main() {
  await db.connect()
  await db.query('create table users (name text)')
  // The migration for v2 runs before v2 is out.
  await db.query('alter table users'
    + ' add full_name text not null')
  for (const name of ['Ana', 'Ben']) {
    try {
      await db.query(v1Add, [name])
      console.log(name, 'saved')
    } catch (e) {
      console.log(name, 'ERROR', e.message)
    }
    // Fix it between the two requests.
    await db.query('alter table users'
      + \` alter full_name set default ''\`)
  }
  await db.end()
}
main()`,
    answer: "Ana ERROR null value in column \"full_name\" of relation \"users\" violates not-null constraint · Ben saved",
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
const say = (who) => (r) => console.log(who, 'ok')
const fail = (who) => (e) =>
  console.log(who, 'ERROR', e.message)

async function main() {
  await db.connect()
  await db.query(\`create table users
    (name text, full_name text)\`)
  // PR: "Deploy 3: v3 reads full_name only,
  // and the same release drops name."
  await db.query('alter table users drop name')
  // The rolling deploy is half done:
  // one v2 server, one v3 server.
  await db.query('insert into users'
    + ' (name, full_name)'
    + \` values ('Ana', 'Ana')\`)
    .then(say('v2'), fail('v2'))
  await db.query('insert into users (full_name)'
    + \` values ('Ben')\`)
    .then(say('v3'), fail('v3'))
  await db.end()
}
main()`,
    answer: "v2 ERROR column \"name\" of relation \"users\" does not exist · v3 ok",
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (s) => db.query(s)
const nulls = async () => (await q(
  'select count(*)::int n from users'
  + ' where full_name is null')).rows[0].n

async function main() {
  await db.connect()
  await q('create table users (name text)')
  await q(\`insert into users (name)
    values ('Ana'), ('Ben')\`)
  await q('alter table users add full_name text')
  // The backfill runs while the rolling deploy
  // of v2 (which writes both) is half done.
  await q(\`update users set full_name = name
    where full_name is null\`)
  console.log('after backfill:', await nulls())
  // A v1 server is still taking requests.
  await q(\`insert into users (name) values ('Cy')\`)
  console.log('a minute later:', await nulls())
  await db.end()
}
main()`,
    answer: "after backfill: 0 · a minute later: 1",
  },
]
