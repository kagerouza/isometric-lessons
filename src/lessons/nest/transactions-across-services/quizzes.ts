/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12 and
 * PostgreSQL 18, a fresh database per run; the checker adds the usual Nest imports and `opts`), three times with identical
 * output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @ts-expect-error no @types/pg installed here
import pg from 'pg'
const pool = new pg.Pool()
await pool.query(\`create table orders (id int);
  create table stock (n int check (n >= 0));
  insert into stock values (0)\`)

// PR: "Wrap checkout in a transaction."
@Injectable()
class Checkout {
  async buy() {
    const c = await pool.connect()
    try {
      await c.query('begin')
      await pool.query('insert into orders values (1)')
      await pool.query('update stock set n = n - 1')
      await c.query('commit')
    } catch {
      await c.query('rollback')
    } finally { c.release() }
  }
}

@Module({ providers: [Checkout] })
class AppModule {}

const app = await NestFactory
  .createApplicationContext(AppModule, opts)
await app.get(Checkout).buy()
const r = await pool.query('select * from orders')
console.log('orders:', r.rowCount)
await Promise.all([app.close(), pool.end()])`,
    answer: 'orders: 1',
  },
  {
    code: `// @ts-expect-error no @types/pg installed here
import pg from 'pg'
const pool = new pg.Pool({
  max: 1, connectionTimeoutMillis: 200,
})

async function report() {
  const c = await pool.connect()
  await c.query('select 1')
  console.log('first ok')
  // forgot c.release()
}

await report()
await pool.query('select 1')
  .catch((e: Error) => console.log(e.message))
process.exit(0)`,
    answer: 'first ok · timeout exceeded when trying to connect',
  },
  {
    code: `// @ts-expect-error no @types/pg installed here
import pg from 'pg'
const pool = new pg.Pool()
await pool.query('create table orders (id int)')
const count = async (db: typeof pool) =>
  (await db.query('select * from orders')).rowCount

const c = await pool.connect()
await c.query('begin')
await c.query('insert into orders values (1)')
const inside = await count(c)
const outside = await count(pool)
await c.query('commit')
const after = await count(pool)
console.log(inside, outside, after)
c.release()
await pool.end()`,
    answer: '1 0 1',
  },
]
