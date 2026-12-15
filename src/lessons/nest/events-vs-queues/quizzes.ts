/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12 and
 * PostgreSQL 18, a fresh database per run; the checker adds the usual Nest imports and `opts`), three times with identical
 * output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// @ts-expect-error no @types/pg installed here
import pg from 'pg'
const db = new pg.Pool()
await db.query(\`create table jobs (id serial,
  mail text); insert into jobs (mail)
  values ('ana')\`)
let sent = 0

// PR: "Delete the job first, so a crash can
// never send the same mail twice."
@Injectable()
class Worker {
  async runOnce(crash: boolean) {
    const { rows } = await db.query(
      \`delete from jobs where id =
        (select min(id) from jobs) returning mail\`)
    if (!rows.length) return
    if (crash) return // dies before sending
    sent++
  }
}

@Module({ providers: [Worker] })
class AppModule {}
const app = await NestFactory
  .createApplicationContext(AppModule, opts)
await app.get(Worker).runOnce(true)
await app.get(Worker).runOnce(false) // restarted
const { rowCount } = await db.query(
  'select * from jobs')
console.log('mails:', sent, '· jobs:', rowCount)
await Promise.all([app.close(), db.end()])`,
    answer: 'mails: 0 · jobs: 0',
  },
  {
    code: `import { EventEmitter } from 'node:events'

const bus = new EventEmitter()
let audited = false
bus.on('order.placed', () => {
  throw new Error('smtp down')
})
bus.on('order.placed', () => { audited = true })

@Injectable()
class Orders {
  place() {
    console.log('order saved')
    bus.emit('order.placed')
    return 'created'
  }
}

@Module({ providers: [Orders] })
class AppModule {}
const app = await NestFactory
  .createApplicationContext(AppModule, opts)
try {
  console.log(app.get(Orders).place())
} catch (e) {
  console.log('caught:', (e as Error).message)
}
console.log('audited:', audited)
await app.close()`,
    answer: 'order saved · caught: smtp down · audited: false',
  },
  {
    code: `// @ts-expect-error no @types/pg installed here
import pg from 'pg'
const db = new pg.Pool()
await db.query(\`create table sent (
  job_id int primary key)\`)
let mails = 0

async function handle(jobId: number) {
  const r = await db.query(\`insert into sent
    values ($1) on conflict do nothing\`, [jobId])
  if (r.rowCount === 0) return console.log('skip')
  mails++
  console.log('sent')
}

await handle(7)
await handle(7) // the queue delivered it again
await handle(8)
console.log('mails:', mails)
await db.end()`,
    answer: 'sent · skip · sent · mails: 2',
  },
]
