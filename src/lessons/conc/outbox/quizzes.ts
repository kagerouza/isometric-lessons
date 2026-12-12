/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)
const sent = []
const publish = async (e) => { sent.push(e) }

// Publish inside the transaction: "it rolls back
// together if anything fails".
async function placeOrder(id, qty) {
  await q('begin')
  try {
    await q('insert into orders values ($1)', id)
    await publish(\`order \${id}\`)
    await q('insert into items values ($1, $2)',
      id, qty)
    await q('commit')
  } catch (e) {
    await q('rollback')
  }
}

async function main() {
  await db.connect()
  await q(\`create table orders (id int);
    create table items (id int,
      qty int check (qty > 0))\`)
  await placeOrder(1, 0)
  const { rows } = await q('select * from orders')
  console.log('orders:', rows.length, 'sent:', sent)
  await db.end()
}
main()`,
    answer: "orders: 0 sent: [ 'order 1' ]",
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)

async function placeOrder(id, event) {
  await q('begin')
  try {
    await q('insert into orders values ($1)', id)
    await q('insert into outbox values ($1)', event)
    await q('commit')
  } catch (e) {
    await q('rollback')
    console.log('rolled back', id)
  }
}

const count = async (t) =>
  (await q(\`select * from \${t}\`)).rows.length

async function main() {
  await db.connect()
  await q(\`create table orders (id int);
    create table outbox (event text not null)\`)
  await placeOrder(1, 'order 1')
  await placeOrder(2, null)
  console.log('orders:', await count('orders'))
  console.log('outbox:', await count('outbox'))
  await db.end()
}
main()`,
    answer: "rolled back 2 · orders: 1 · outbox: 1",
  },
  {
    code: `const { Client } = require('pg')
const db = new Client()
const q = (text, ...v) => db.query(text, v)
const sent = []

async function relay() {
  const r = await q('select id from outbox')
  for (const { id } of r.rows) {
    sent.push(id)
    await q('delete from outbox where id = $1', id)
  }
}

async function main() {
  await db.connect()
  await q(\`create table outbox (id int);
    insert into outbox values (1), (2)\`)
  // Two relay instances, for availability.
  await Promise.all([relay(), relay()])
  console.log('sent:', sent)
  await db.end()
}
main()`,
    answer: "sent: [ 1, 1, 2, 2 ]",
  },
]
