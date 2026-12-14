import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with node scripts/check-pg.mjs (fresh database per run), three times with identical output. The two
 * versions are two objects in one script, each with the write and read code its release would ship; deploy()
 * stands in for a rolling deploy behind a round-robin load balancer: one order is written by each version, then
 * both versions read both orders from the same real table. A thrown error is shown as the 500 the request would get.
 */
export const code = `import pg from 'pg'

const db = new pg.Client()
await db.connect()
await db.query(
  'create table orders (id int, doc jsonb)')

// v1 is live; it knows two statuses.
const label = { paid: 'Paid', shipped: 'Shipped' }
const v1 = {
  write: () => ({ total: 30, status: 'paid' }),
  read: (d) =>
    \`\${label[d.status]} \${d.total.toFixed(2)}\`,
}
// v2 renames total → amount, adds 'refunded'.
const v2 = {
  write: () => ({ amount: 30, status: 'refunded' }),
  read: (d) => \`\${d.status} \${d.amount}\`,
}
// Fixed: a release before v2 makes v1 tolerant;
// v2 adds fields and never renames one.
const text = (s) => label[s] ?? s
const v1b = {
  ...v1,
  read: (d) =>
    \`\${text(d.status)} \${d.total.toFixed(2)}\`,
}
const v2b = {
  write: () =>
    ({ total: 30, amount: 30, status: 'refunded' }),
  read: (d) => \`\${d.status} \${d.amount ?? d.total}\`,
}

// Mid-deploy: round robin sends one order to each
// version, then both versions read both orders.
async function deploy(old, next) {
  await db.query('truncate orders')
  const sql = 'insert into orders values ($1, $2)'
  await db.query(sql, [1, old.write()])
  await db.query(sql, [2, next.write()])
  const { rows } = await db.query(
    'select * from orders order by id')
  const both = { old, new: next }
  for (const { id, doc } of rows)
    for (const [who, v] of Object.entries(both)) {
      let shown
      try { shown = v.read(doc) } catch (e) {
        shown = \`500 \${e.name}\`
      }
      console.log(\`\${who} reads #\${id}: \${shown}\`)
    }
}
await deploy(v1, v2)
console.log('--- fixed')
await deploy(v1b, v2b)
await db.end()`

/** One plate in the scene. run: in flight now · rest: running / at rest · ok: served, healthy, the fix ·
 * bad: failed, dropped, wrong · idle: stopped or doing nothing. ring marks the failure point. */
export interface Plate {
  id: string
  label: string
  state: 'run' | 'rest' | 'ok' | 'bad' | 'idle'
  ring?: boolean
}

export interface Step extends BaseStep {
  left: Plate[]
  mid: Plate[]
  right: Plate[]
}

/** Pad names, left to right. */
export const PADS = ['live versions', 'orders table', 'responses'] as const

const OUT = [
  "old reads #1: Paid 30.00",
  "new reads #1: paid undefined",
  "old reads #2: 500 TypeError",
  "new reads #2: refunded 30",
  "--- fixed",
  "old reads #1: Paid 30.00",
  "new reads #1: paid 30",
  "old reads #2: refunded 30.00",
  "new reads #2: refunded 30",
]
const upTo = (n: number) => OUT.slice(0, n)

export const steps: Step[] = [
  {
    title: 'v1 is live',
    caption:
      'v1 stores each order as a JSON document with a total and a status. Its screens know two statuses, paid and shipped, and format the total with toFixed.',
    line: 10,
    left: [
      { id: 'v1', label: 'v1: total', state: 'rest' },
    ],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'v2 changes the shape',
    caption:
      'v2 renames total to amount and adds a status, refunded. In v2\'s own tests every order has the new shape, so everything passes.',
    line: 16,
    left: [
      { id: 'v1', label: 'v1: total', state: 'rest' },
      { id: 'v2', label: 'v2: amount', state: 'run' },
    ],
    mid: [],
    right: [],
    out: [],
  },
  {
    title: 'Both serve at once',
    caption:
      'A rolling deploy replaces instances one by one, so for minutes both versions take traffic. Round robin sends the first order to v1.',
    line: 39,
    left: [
      { id: 'v1', label: 'v1: total', state: 'run' },
      { id: 'v2', label: 'v2: amount', state: 'rest' },
    ],
    mid: [
      { id: 'r1', label: '#1 total: 30', state: 'run' },
    ],
    right: [],
    out: [],
  },
  {
    title: 'v2 writes the new shape',
    caption:
      'The next order goes to v2: amount instead of total, and a status v1 has never seen. Both rows sit in the same table.',
    line: 40,
    left: [
      { id: 'v1', label: 'v1: total', state: 'rest' },
      { id: 'v2', label: 'v2: amount', state: 'run' },
    ],
    mid: [
      { id: 'r1', label: '#1 total: 30', state: 'rest' },
      { id: 'r2', label: '#2 amount: 30', state: 'run' },
      { id: 's2', label: '#2 refunded', state: 'run' },
    ],
    right: [],
    out: [],
  },
  {
    title: 'Old reads old',
    caption:
      'v1 reading its own order works as it always has.',
    line: 50,
    left: [
      { id: 'v1', label: 'v1: total', state: 'rest' },
      { id: 'v2', label: 'v2: amount', state: 'rest' },
    ],
    mid: [
      { id: 'r1', label: '#1 total: 30', state: 'rest' },
      { id: 'r2', label: '#2 amount: 30', state: 'rest' },
      { id: 's2', label: '#2 refunded', state: 'rest' },
    ],
    right: [
      { id: 'o1', label: 'old #1: ok', state: 'ok' },
    ],
    out: upTo(1),
  },
  {
    title: 'New reads old',
    caption:
      'v2 reads an order written before it existed. There is no amount, so it shows "undefined" without an error. Every row from before the deploy looks like this.',
    line: 18,
    left: [
      { id: 'v1', label: 'v1: total', state: 'rest' },
      { id: 'v2', label: 'v2: amount', state: 'rest' },
    ],
    mid: [
      { id: 'r1', label: '#1 total: 30', state: 'bad' },
      { id: 'r2', label: '#2 amount: 30', state: 'rest' },
      { id: 's2', label: '#2 refunded', state: 'rest' },
    ],
    right: [
      { id: 'o1', label: 'old #1: ok', state: 'ok' },
      { id: 'n1', label: 'new #1: missing', state: 'bad', ring: true },
    ],
    out: upTo(2),
  },
  {
    title: 'Old reads new',
    caption:
      'v1 reads v2\'s order. total is undefined, and undefined.toFixed throws: the request fails with a 500. The deploy is half done and v1 crashes on fresh data.',
    line: 13,
    left: [
      { id: 'v1', label: 'v1: total', state: 'bad' },
      { id: 'v2', label: 'v2: amount', state: 'rest' },
    ],
    mid: [
      { id: 'r1', label: '#1 total: 30', state: 'rest' },
      { id: 'r2', label: '#2 amount: 30', state: 'bad' },
      { id: 's2', label: '#2 refunded', state: 'rest' },
    ],
    right: [
      { id: 'o1', label: 'old #1: ok', state: 'ok' },
      { id: 'n1', label: 'new #1: missing', state: 'bad' },
      { id: 'o2', label: 'old #2: 500', state: 'bad', ring: true },
    ],
    out: upTo(3),
  },
  {
    title: 'Half the reads work',
    caption:
      'Only the reads where a version meets its own data work. Rolling back does not help either: the rows v2 wrote stay in the table, and v1 still crashes on them.',
    line: 50,
    left: [
      { id: 'v1', label: 'v1: total', state: 'rest' },
      { id: 'v2', label: 'v2: amount', state: 'rest' },
    ],
    mid: [
      { id: 'r1', label: '#1 total: 30', state: 'rest' },
      { id: 'r2', label: '#2 amount: 30', state: 'rest' },
      { id: 's2', label: '#2 refunded', state: 'rest' },
    ],
    right: [
      { id: 'o1', label: 'old #1: ok', state: 'ok' },
      { id: 'n1', label: 'new #1: missing', state: 'bad' },
      { id: 'o2', label: 'old #2: 500', state: 'bad' },
      { id: 'n2', label: 'new #2: ok', state: 'ok' },
    ],
    out: upTo(4),
  },
  {
    title: 'Tolerant first, then additive',
    caption:
      'The fix takes two releases. First v1 learns to show an unknown status as is. Then v2 writes amount and keeps writing total, and falls back to total when reading.',
    line: 22,
    left: [
      { id: 'v1', label: 'v1: tolerant', state: 'ok' },
      { id: 'v2', label: 'v2: adds', state: 'ok' },
    ],
    mid: [
      { id: 'r1', label: '#1 total: 30', state: 'rest' },
      { id: 'r2', label: '#2 both fields', state: 'ok' },
      { id: 's2', label: '#2 refunded', state: 'rest' },
    ],
    right: [],
    out: upTo(5),
  },
  {
    title: 'Every pair works',
    caption:
      'Both versions read both orders. Later, when no v1 is left anywhere, a third release can stop writing total: expand, migrate, then contract.',
    line: 50,
    left: [
      { id: 'v1', label: 'v1: tolerant', state: 'ok' },
      { id: 'v2', label: 'v2: adds', state: 'ok' },
    ],
    mid: [
      { id: 'r1', label: '#1 total: 30', state: 'rest' },
      { id: 'r2', label: '#2 both fields', state: 'ok' },
      { id: 's2', label: '#2 refunded', state: 'rest' },
    ],
    right: [
      { id: 'o1', label: 'old #1: ok', state: 'ok' },
      { id: 'n1', label: 'new #1: ok', state: 'ok' },
      { id: 'o2', label: 'old #2: ok', state: 'ok' },
      { id: 'n2', label: 'new #2: ok', state: 'ok' },
    ],
    out: OUT,
  },
]
