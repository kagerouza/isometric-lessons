/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database where one is used), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

async function save(title, version) {
  await q(\`update docs set title = $1,
    version = version + 1 where version = $2\`,
    title, version)
  return 'saved'
}

async function main() {
  await db.connect()
  await q(\`create table docs
    (title text, version int)\`)
  await q(\`insert into docs values ('Draft', 1)\`)
  console.log('ana:', await save('Ana title', 1))
  console.log('ben:', await save('Ben title', 1))
  const r = await q('select title from docs')
  console.log('stored:', r.rows[0].title)
  await db.end()
}
main()`,
    answer: 'ana: saved · ben: saved · stored: Ana title',
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

async function addOne(who) {
  for (let attempt = 1; ; attempt++) {
    const { n, version } = (await q(
      'select n, version from stock')).rows[0]
    const r = await q(\`update stock set n = $1,
      version = version + 1 where version = $2\`,
      n + 1, version)
    if (r.rowCount) return \`\${who}: \${attempt}\`
  }
}

async function main() {
  await db.connect()
  await q('create table stock (n int, version int)')
  await q('insert into stock values (0, 1)')
  const r = await Promise.all([
    addOne('a'), addOne('b')])
  const { n } = (await q(
    'select n from stock')).rows[0]
  console.log('attempts', r.join(', '), '· n =', n)
  await db.end()
}
main()`,
    answer: 'attempts a: 1, b: 2 · n = 2',
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

// Checks the version, but never changes it.
const save = (title, version) => q(
  \`update docs set title = $1 where version = $2\`,
  title, version)

async function main() {
  await db.connect()
  await q(\`create table docs
    (title text, version int)\`)
  await q(\`insert into docs values ('Draft', 1)\`)
  const ana = await save('Ana title', 1)
  const ben = await save('Ben title', 1)
  console.log('rows:', ana.rowCount, ben.rowCount)
  const r = await q('select title from docs')
  console.log('stored:', r.rows[0].title)
  await db.end()
}
main()`,
    answer: 'rows: 1 1 · stored: Ben title',
  },
]
