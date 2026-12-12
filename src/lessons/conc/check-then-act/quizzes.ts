/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database where one is used), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const cache = new Map()
let loads = 0
async function load(key) {
  loads++
  await null // a database or network call
  return key.toUpperCase()
}
async function get(key) {
  if (!cache.has(key))
    cache.set(key, await load(key))
  return cache.get(key)
}
Promise.all([get('a'), get('a'), get('a')])
  .then((v) => console.log(v.join(' '), loads))`,
    answer: 'A A A 3',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()

// The fix: check and insert in one transaction.
async function signup(db, email) {
  await db.query('begin')
  const found = await db.query(
    'select 1 from users where email = $1', [email])
  if (found.rowCount === 0) await db.query(
    'insert into users values ($1)', [email])
  await db.query('commit')
  return found.rowCount === 0 ? 'created' : 'taken'
}

async function main() {
  await a.connect(); await b.connect()
  await a.query('create table users (email text)')
  const r = await Promise.all([
    signup(a, 'ana@x'), signup(b, 'ana@x')])
  const n = await a.query(
    'select count(*)::int as n from users')
  console.log(r.join(' '), n.rows[0].n)
  await a.end(); await b.end()
}
main()`,
    answer: 'created created 2',
  },
  {
    code: `const pending = new Set()
const saved = []

async function signup(email) {
  if (pending.has(email)) return 'taken'
  pending.add(email) // claimed before any await
  await null // save to the database
  saved.push(email)
  return 'created'
}

Promise.all([signup('ana@x'), signup('ana@x')])
  .then((r) => console.log(...r, saved.length))`,
    answer: 'created taken 1',
  },
]
