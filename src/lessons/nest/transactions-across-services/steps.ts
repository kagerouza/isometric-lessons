import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 and PostgreSQL 18 (`node scripts/check-nest-lesson.mjs src/lessons/nest/transactions-across-services`):
 * type-checked, compiled with decorator metadata, a fresh database per run on the throwaway server. Output copied verbatim;
 * identical over three runs. The first line silences one type error: `pg` ships no types and @types/pg isn't installed
 * here. A real app installs @types/pg.
 */
export const code = `// @ts-expect-error no @types/pg installed here
import pg from 'pg'
import { Injectable, Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

const pool = new pg.Pool()
await pool.query(\`create table orders (id int);
  create table stock (n int check (n >= 0));
  insert into stock values (0)\`)

@Injectable() class Orders {
  add = (db = pool) =>
    db.query('insert into orders values (1)')
}
@Injectable() class Stock {
  take = (db = pool) =>
    db.query('update stock set n = n - 1')
}
@Injectable() class Checkout {
  constructor(private orders: Orders,
    private stock: Stock) {}
  async buy(db = pool) {
    await this.orders.add(db)
    await this.stock.take(db)
  }
}
@Module({ providers: [Checkout, Orders, Stock] })
class AppModule {}
const opts = { logger: false } as const
const app = await NestFactory
  .createApplicationContext(AppModule, opts)
const failed = (e: { constraint: string }) =>
  console.log('failed:', e.constraint)
const count = () => pool.query('table orders')

// Each query on whichever connection is free.
await app.get(Checkout).buy().catch(failed)
console.log('orders:', (await count()).rowCount)
// One client, one transaction around both.
await pool.query('delete from orders')
const c = await pool.connect()
await c.query('begin')
await app.get(Checkout).buy(c).then(
  () => c.query('commit'),
  (e) => (failed(e), c.query('rollback')))
c.release()
console.log('orders:', (await count()).rowCount)
await Promise.all([app.close(), pool.end()])`

/**
 * A plate in the scene. focus: running now · held: at rest, inside an open transaction · ok: committed, undone, the fix ·
 * cost: failed, kept when it shouldn't be · idle: empty, released. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The service calls. */
  left: Plate[]
  /** The connection each statement runs on. */
  mid: Plate[]
  /** What the database holds. */
  right: Plate[]
  labels: [string, string, string]
}

const OUT = ['failed: stock_n_check', 'orders: 1', 'failed: stock_n_check', 'orders: 0']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const L: Step['labels'] = ['Checkout.buy', 'connections', 'database']
const add = (s: Plate['state']) => p('s-add', 'Orders.add', s)
const take = (s: Plate['state'], alert = false) => p('s-take', 'Stock.take', s, alert)
const stock = p('d-stock', 'stock: n = 0', 'held')
const check = p('d-check', 'check n >= 0', 'held')
const orders = (label: string, s: Plate['state'], alert = false) => p('d-orders', label, s, alert)

export const steps: Step[] = [
  {
    title: 'No stock left',
    caption:
      'Two tables. stock has one row with n = 0, and a check says n can’t go below zero. So any checkout will fail at the stock step. The question is what happens to the order written just before it.',
    line: 8,
    left: [],
    mid: [],
    right: [orders('orders: empty', 'idle'), stock, check],
    labels: L,
    out: [],
  },
  {
    title: 'Two services, one pool each',
    caption:
      'Orders and Stock each run their query on db, which defaults to the shared pool. pool.query borrows any free connection for one statement and gives it back. Each statement commits on its own.',
    line: 12,
    left: [add('held'), take('held')],
    mid: [p('c-pool', 'pool (shared)', 'held')],
    right: [orders('orders: empty', 'idle'), stock, check],
    labels: L,
    out: [],
  },
  {
    title: 'The order is committed',
    caption:
      'buy() calls Orders.add first. The insert runs on some pooled connection and commits the moment it finishes. Nothing ties it to what comes next.',
    line: 23,
    left: [add('focus'), take('held')],
    mid: [p('c-pool', 'pool (shared)', 'held'), p('c-1', 'insert · commit', 'focus')],
    right: [orders('orders: 1 row', 'ok'), stock, check],
    labels: L,
    out: [],
  },
  {
    title: 'The stock update fails',
    caption:
      'Stock.take runs next, as a separate statement. n - 1 would be −1, so the check rejects it and buy() throws: failed: stock_n_check.',
    line: 24,
    left: [add('ok'), take('cost', true)],
    mid: [p('c-pool', 'pool (shared)', 'held'), p('c-2', 'update · error', 'cost')],
    right: [orders('orders: 1 row', 'ok'), stock, p('d-check', 'check n >= 0', 'cost')],
    labels: L,
    out: upTo(1),
  },
  {
    title: 'Half a checkout',
    caption:
      'The error reached the caller, but the order stays: orders: 1. A customer has an order for stock that was never taken. Each service did its own part correctly; nothing made them one unit.',
    line: 38,
    left: [add('ok'), take('cost')],
    mid: [p('c-pool', 'pool (shared)', 'held')],
    right: [orders('orders: 1 row', 'cost', true), stock, check],
    labels: L,
    out: upTo(2),
  },
  {
    title: 'One client, one transaction',
    caption:
      'Start again with no orders. This time the caller checks out one client from the pool and sends begin on it. Everything sent on c now belongs to one transaction until commit or rollback.',
    line: 42,
    left: [add('held'), take('held')],
    mid: [p('c-tx', 'c: begin', 'focus')],
    right: [orders('orders: empty', 'idle'), stock, check],
    labels: L,
    out: upTo(2),
  },
  {
    title: 'Same services, the client passed in',
    caption:
      'buy(c) passes the client down, and both services use it instead of the pool. The insert runs inside the open transaction: written, but not committed and not visible to anyone else.',
    line: 23,
    left: [add('focus'), take('held')],
    mid: [p('c-tx', 'client c · open', 'held'), p('c-ins', 'insert (in tx)', 'focus')],
    right: [orders('orders: 1 in tx', 'held'), stock, check],
    labels: L,
    out: upTo(2),
  },
  {
    title: 'The update fails again',
    caption: 'Stock.take fails on the same client, for the same reason. The transaction is now aborted: Postgres refuses anything on c except rollback.',
    line: 24,
    left: [add('ok'), take('cost', true)],
    mid: [p('c-tx', 'client c · open', 'held'), p('c-upd', 'update · error', 'cost')],
    right: [orders('orders: 1 in tx', 'held'), stock, p('d-check', 'check n >= 0', 'cost')],
    labels: L,
    out: upTo(3),
  },
  {
    title: 'Rollback undoes both',
    caption:
      'The error handler sends rollback. The insert disappears with it, because it was never committed. Then the client goes back to the pool with release(): forget that and the pool runs dry.',
    line: 45,
    left: [add('idle'), take('idle')],
    mid: [p('c-tx', 'rollback', 'ok')],
    right: [orders('orders: empty', 'ok'), stock, check],
    labels: L,
    out: upTo(3),
  },
  {
    title: 'All or nothing',
    caption:
      'orders: 0. The checkout failed as a whole, leaving nothing half done. The services didn’t change; what changed is that both ran on one client inside one transaction.',
    line: 47,
    left: [add('idle'), take('idle')],
    mid: [p('c-rel', 'client released', 'idle')],
    right: [orders('orders: empty', 'ok'), stock, check],
    labels: L,
    out: OUT,
  },
]
