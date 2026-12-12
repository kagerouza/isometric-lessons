/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database where one is used), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const wait = require('timers/promises').setTimeout
const db = new Client()
const q = (text, ...v) => db.query(text, v)
let charges = 0
const charge = () => wait(30).then(() => ++charges)

// Look the key up, charge, then save the answer.
async function payOnce(key) {
  const r = await q(
    'select response from idem where key = $1', key)
  if (r.rowCount) return r.rows[0].response
  const res = { charge: await charge() }
  await q(\`insert into idem values ($1, $2)
    on conflict do nothing\`, key, res)
  return res
}

async function main() {
  await db.connect()
  await q(\`create table idem
    (key text primary key, response jsonb)\`)
  const r = await Promise.all(
    [payOnce('k'), payOnce('k')])
  console.log(r.map((x) => x.charge), charges)
  await db.end()
}
main()`,
    answer: '[ 1, 2 ] 2',
  },
  {
    code: `let charges = 0
const done = new Map()
function pay(key) {
  if (!done.has(key)) done.set(key, ++charges)
  return done.get(key)
}

let n = 0
const newKey = () => \`key-\${++n}\`

// Client a: a fresh key on every attempt.
pay(newKey())
pay(newKey())
// Client b: one key per payment, reused.
const k = newKey()
pay(k)
pay(k)
console.log('charges:', charges)`,
    answer: 'charges: 3',
  },
  {
    code: `const store = new Map()
function pay(key, amount) {
  const prev = store.get(key)
  if (prev && prev.amount !== amount)
    return { status: 422 } // same key, new body
  if (prev) return prev.res
  const res = { status: 201, amount }
  store.set(key, { amount, res })
  return res
}
console.log(pay('k', 50).status)
console.log(pay('k', 50).status)
console.log(pay('k', 80).status)`,
    answer: '201 · 201 · 422',
  },
]
