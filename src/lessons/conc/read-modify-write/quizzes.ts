/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database where one is used), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `let n = 0
async function slow() {
  const v = n
  await null // any await: a query, a fetch
  n = v + 1
}
async function fast() {
  n++
  await null
}
Promise.all([slow(), slow(), slow()])
  .then(() => console.log('read, await, write:', n))
  .then(() => (n = 0))
  .then(() => Promise.all([fast(), fast(), fast()]))
  .then(() => console.log('n++ before await:', n))`,
    answer: 'read, await, write: 1 · n++ before await: 3',
  },
  {
    code: `const trip = () =>
  new Promise((r) => setImmediate(r))
const kv = new Map([['cart', '[]']])
const store = {
  async get(k) { await trip(); return kv.get(k) },
  async set(k, v) { await trip(); kv.set(k, v) },
}

// Add an item to the user's cart.
async function addToCart(item) {
  const cart = JSON.parse(await store.get('cart'))
  cart.push(item)
  await store.set('cart', JSON.stringify(cart))
}

Promise.all([addToCart('book'), addToCart('pen')])
  .then(() => store.get('cart'))
  .then((cart) => console.log('cart:', cart))`,
    answer: 'cart: ["pen"]',
  },
  {
    code: `const { Client } = require('pg')
const a = new Client()
const b = new Client()
const add = (db) => db.query(
  \`update counters set n = n + 1
   where page = 'home' returning n\`)

async function main() {
  await a.connect(); await b.connect()
  await a.query(\`create table counters
    (page text primary key, n int)\`)
  await a.query(
    \`insert into counters values ('home', 0)\`)
  const r = await Promise.all([add(a), add(b)])
  const replies = r.map((x) => x.rows[0].n).sort()
  console.log('replies:', replies.join(' '))
  await a.end(); await b.end()
}
main()`,
    answer: 'replies: 1 2',
  },
]
