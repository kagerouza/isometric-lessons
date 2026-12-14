/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs, three times with identical
 * output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "v1 now tolerates missing fields, so v2
// can write \`amount\` instead of \`total\`."
const orders = [
  { total: 30, status: 'paid' }, // from v1
  { amount: 30, status: 'paid' }, // from v2
]

// v1's daily report, with the tolerant reader:
const revenue = orders
  .filter((d) => d.status === 'paid')
  .reduce((sum, d) => sum + (d.total ?? 0), 0)
console.log('v1 revenue:', revenue)`,
    answer: "v1 revenue: 30",
  },
  {
    code: `import pg from 'pg'

const db = new pg.Client()
await db.connect()
await db.query(
  \`create type status as enum ('paid', 'shipped')\`)
await db.query(
  'create table orders (id int, status status)')

// v2's code is live; its migration runs later.
const add =
  \`insert into orders values (2, 'refunded')\`
try {
  await db.query(add)
} catch (e) {
  console.log(e.message)
}
await db.query(
  \`alter type status add value 'refunded'\`)
await db.query(add)
console.log('after the migration: inserted')
await db.end()`,
    answer: "invalid input value for enum status: \"refunded\" · after the migration: inserted",
  },
  {
    code: `// v1 shows an order's items as text.
const show = (d) => \`items: \${d.items.join(', ')}\`

// An order written by v1, then one by v2.
console.log(show({ items: ['tea', 'cake'] }))
console.log(show({
  items: [{ sku: 'tea', qty: 2 }, { sku: 'cake' }],
}))`,
    answer: "items: tea, cake · items: [object Object], [object Object]",
  },
]
