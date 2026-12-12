/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()

// "We escape quotes, so it's safe."
const escape = (s) => s.replace("'", "''")

async function find(term) {
  const r = await db.query(\`select name from users
    where name like '%\${escape(term)}%' and public\`)
  return r.rows.map((row) => row.name)
}

async function main() {
  await db.connect()
  await db.query(\`create table users as select *
    from (values ('ana', true), ('ben', false))
    as t (name, public)\`)
  console.log(await find("an"))
  console.log(await find("'' or true --"))
  await db.end()
}
main()`,
    answer: "[ 'ana' ] · [ 'ana', 'ben' ]",
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()

async function main() {
  await db.connect()
  await db.query(\`create table users as select *
    from (values ('cara'), ('ana'), ('ben')) as t (name)\`)
  // ?sort=name, sent as a parameter
  const r = await db.query(
    'select name from users order by $1', ['name'])
  console.log(r.rows.map((row) => row.name).join(' '))
  await db.end()
}
main()`,
    answer: 'cara ana ben',
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()

async function search(name) {
  try {
    await db.query(
      \`select * from users where name = '\${name}'\`)
    return 'ok'
  } catch (e) { return e.message }
}

async function main() {
  await db.connect()
  await db.query(\`create table users as select *
    from (values ('ana'), ('ben')) as t (name)\`)
  console.log(await search("x'; delete from users --"))
  const n = await db.query('select count(*) from users')
  console.log('users left:', n.rows[0].count)
  await db.end()
}
main()`,
    answer: 'ok · users left: 0',
  },
]
