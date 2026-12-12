/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()

// PATCH /me. \`user\` comes from the session.
async function patchMe(user, body) {
  const r = await db.query(
    'select * from users where id = $1', [user])
  const me = { ...r.rows[0], ...body }
  await db.query(\`update users set name = $1,
    role = $2 where id = $3\`,
    [me.name, me.role, user])
}

async function main() {
  await db.connect()
  await db.query(\`create table users as select *
    from (values ('ana', 'Ana', 'user'))
    as t (id, name, role)\`)
  await patchMe('ana',
    { name: 'Ana B', role: 'admin' })
  const r = await db.query(
    'select name, role from users')
  console.log(r.rows[0].name, r.rows[0].role)
  await db.end()
}
main()`,
    answer: 'Ana B admin',
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()

async function invoice(user, id) {
  const r = await db.query(
    'select * from invoices where id = $1', [id])
  if (!r.rows[0]) return 404
  if (r.rows[0].owner !== user) return 403
  return 200
}

async function main() {
  await db.connect()
  await db.query(\`create table invoices as select *
    from (values (1, 'ana'), (2, 'ben'))
    as t (id, owner)\`)
  const codes = []
  for (const id of [1, 2, 3])
    codes.push(await invoice('ana', id))
  console.log(codes.join(' '))
  await db.end()
}
main()`,
    answer: '200 403 404',
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()

// DELETE /invoices/:id
async function remove(user, id) {
  await db.query(\`delete from invoices
    where id = $1 and owner = $2\`, [id, user])
  return 204
}

async function main() {
  await db.connect()
  await db.query(\`create table invoices as select *
    from (values (1, 'ana'), (2, 'ben'))
    as t (id, owner)\`)
  console.log('ana deletes 2:',
    await remove('ana', 2))
  const r = await db.query(
    'select count(*) from invoices')
  console.log('invoices left:', r.rows[0].count)
  await db.end()
}
main()`,
    answer: 'ana deletes 2: 204 · invoices left: 2',
  },
]
