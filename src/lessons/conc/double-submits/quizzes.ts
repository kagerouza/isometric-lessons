/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-pg.mjs (Node 20, PostgreSQL 18 in a fresh
 * database where one is used), three times with identical output; answers are stdout, lines joined with " · ".
 */
export const quizzes = [
  {
    code: `const { Client } = require('pg')
const db = new Client()

// Skip an order if the same item came in just now.
async function placeOrder(user, item) {
  const recent = await db.query(
    \`select 1 from orders where user_id = $1
     and item = $2
     and at > now() - interval '5 seconds'\`,
    [user, item])
  if (recent.rowCount > 0) return 'duplicate'
  await db.query(
    'insert into orders values ($1, $2)',
    [user, item])
  return 'placed'
}

async function main() {
  await db.connect()
  await db.query(\`create table orders (user_id int,
    item text, at timestamptz default now())\`)
  const r = await Promise.all([
    placeOrder(1, 'lamp'), placeOrder(1, 'lamp')])
  const n = await db.query(
    'select count(*)::int as n from orders')
  console.log(r.join(' '), 'orders:', n.rows[0].n)
  await db.end()
}
main()`,
    answer: 'placed placed orders: 2',
  },
  {
    code: `const orders = new Map() // requestId → order id

function createOrder(requestId) {
  if (!orders.has(requestId))
    orders.set(requestId, orders.size + 1)
  return orders.get(requestId)
}

// The form makes a new id in the click handler.
function onSubmit() {
  const requestId = crypto.randomUUID()
  return createOrder(requestId)
}

console.log(onSubmit(), onSubmit())`,
    answer: '1 2',
  },
  {
    code: `\\t \\a
\\set VERBOSITY terse
-- Old app versions send no request id at all.
create table a (request_id text unique);
insert into a values (null);
insert into a values (null);
select count(*) from a;

create table b
  (request_id text unique nulls not distinct);
insert into b values (null);
insert into b values (null);
select count(*) from b;`,
    answer: '2 · ERROR:  duplicate key value violates unique constraint "b_request_id_key" · 1',
    ext: '.sql',
  },
]
