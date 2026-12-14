import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with `node scripts/check-pg-lesson.mjs src/lessons/ship/review-deploy` (a fresh PostgreSQL database per run).
 * Output copied verbatim; identical over three runs. v1 and v2 are functions in one process sharing one real
 * database; the environment and the flag store are objects in the sample.
 */
export const code = `import pg from 'pg'

const db = new pg.Client()
await db.connect()
await db.query(
  'CREATE TABLE orders (id int, total int)')
await db.query('INSERT INTO orders VALUES (1, 40)')
const tryIt = async (name, fn) => {
  try {
    console.log(name, await fn())
  } catch (e) {
    console.log(name, 'fails:', e.message)
  }
}

// The release an AI wrote, in four parts.
// 1. Migration: runs first, while v1 still serves.
await db.query(
  'ALTER TABLE orders RENAME total TO amount')
const v1 = () =>
  db.query('SELECT total FROM orders')
    .then((r) => r.rows[0].total)
await tryIt('v1 reads orders:', v1)

// 2. Config: a new variable, read on first use.
const env = { DATABASE_URL: 'postgres://db' }
const charge = () =>
  new URL('/charge', env.PAYMENTS_URL).href
console.log('v2 boots: ok')
await tryIt('v2 checkout:', charge)

// 3. Health check: "always healthy".
const health = () => 200
console.log('v2 health:', health())

// 4. Flag: on if the flag store can't answer.
const flags = {
  get() { throw new Error('flag store timeout') },
}
const newCheckout = () => {
  try { return flags.get('new-checkout') }
  catch { return true }
}
console.log('new checkout for all:', newCheckout())
await db.end()`

/** One plate. run: in focus · rest: at rest · good: a fix · bad: a hole, or what it breaks · off: unused. */
export interface Piece {
  id: string
  label: string
  state: 'run' | 'rest' | 'good' | 'bad' | 'off'
}

export interface Step extends BaseStep {
  review: Piece[]
  release: Piece[]
  prod: Piece[]
}

const OUT = [
  'v1 reads orders: fails: column "total" does not exist',
  'v2 boots: ok',
  'v2 checkout: fails: Invalid URL',
  'v2 health: 200',
  'new checkout for all: true',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Piece['state']): Piece => ({ id, label, state })
const pr = (s: Piece['state'] = 'rest') => p('pr', 'PR · release', s)
const mig = (s: Piece['state'] = 'rest', label = 'migration') => p('mig', label, s)
const cfg = (s: Piece['state'] = 'rest', label = 'config') => p('cfg', label, s)
const hc = (s: Piece['state'] = 'rest', label = 'health check') => p('hc', label, s)
const flag = (s: Piece['state'] = 'rest', label = 'flag default') => p('flag', label, s)
const v1 = (s: Piece['state'] = 'bad', label = 'v1: 500 errors') => p('v1', label, s)
const v2 = (s: Piece['state'] = 'bad', label = 'checkout fails') => p('v2', label, s)
const lb = (s: Piece['state'] = 'bad') => p('lb', 'LB → v2', s)
const all = (s: Piece['state'] = 'bad') => p('all', 'new flow: all', s)
const fix = (label: string) => p('fix', label, 'good')

export const steps: Step[] = [
  {
    title: 'A release in four parts',
    caption:
      'An AI wrote the whole release: a migration, a new config value, a health check and a feature flag. Each part looks fine on its own. Review it as it will run.',
    line: 16,
    review: [pr('run')],
    release: [mig(), cfg(), hc(), flag()],
    prod: [],
    out: [],
  },
  {
    title: 'The migration runs first',
    caption:
      'Deploy tools run migrations before the new code starts, so for the whole rollout v1 is still serving against the new schema. The migration renames total to amount.',
    line: 19,
    review: [pr()],
    release: [mig('run'), cfg(), hc(), flag()],
    prod: [v1('rest', 'v1 serving')],
    out: [],
  },
  {
    title: 'v1 breaks at once',
    caption:
      'v1 still selects total, and every one of its queries fails. This is the worst hole: it hits all traffic before v2 even starts, and rolling back the code doesn’t bring the column back.',
    line: 23,
    review: [pr(), fix('expand first')],
    release: [mig('bad'), cfg(), hc(), flag()],
    prod: [v1()],
    out: upTo(1),
  },
  {
    title: 'v2 boots fine',
    caption:
      'The release adds PAYMENTS_URL, but nobody set it in production. v2 starts anyway, because nothing reads the value until a customer pays.',
    line: 29,
    review: [pr()],
    release: [mig('bad'), cfg('run'), hc(), flag()],
    prod: [v1(), v2('good', 'v2 boots ok')],
    out: upTo(2),
  },
  {
    title: 'The first checkout fails',
    caption:
      'The first payment builds a URL from undefined and throws. A config error that waits for real traffic. Check every required value when the process starts and refuse to start without it.',
    line: 30,
    review: [pr(), fix('check at boot')],
    release: [mig('bad'), cfg('bad'), hc(), flag()],
    prod: [v1(), v2()],
    out: upTo(3),
  },
  {
    title: 'The health check says yes',
    caption:
      'The health check always answers 200, so the load balancer sends v2 real users and the rollout carries on. Readiness should check what a request needs, here the payment config.',
    line: 34,
    review: [pr(), fix('ready = deps')],
    release: [mig('bad'), cfg('bad'), hc('bad'), flag()],
    prod: [v1(), v2(), lb()],
    out: upTo(4),
  },
  {
    title: 'The flag fails open',
    caption:
      'When the flag store times out, the code turns the new checkout on for everyone. A flag that guards new code should fall back to the old path, so an outage elsewhere doesn’t launch it.',
    line: 44,
    review: [pr(), fix('default: off')],
    release: [mig('bad'), cfg('bad'), hc('bad'), flag('bad')],
    prod: [v1(), v2(), lb(), all()],
    out: OUT,
  },
  {
    title: 'In order of risk',
    caption:
      'Write the review in that order. The migration breaks running code and can’t be undone by a rollback. The config and health check together send users to a broken checkout. The flag default only bites in an outage.',
    line: 16,
    review: [pr(), p('ask', 'changes asked', 'run')],
    release: [
      mig('rest', '1 · migration'),
      cfg('rest', '2 · config'),
      hc('rest', '3 · health'),
      flag('rest', '4 · flag'),
    ],
    prod: [v1(), v2(), lb(), all()],
    out: OUT,
  },
]
