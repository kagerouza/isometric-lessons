import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 and PostgreSQL 18 (`node scripts/check-nest-lesson.mjs src/lessons/nest/events-vs-queues`):
 * type-checked, compiled with decorator metadata, a fresh database per run. Output copied verbatim; identical over three
 * runs. What is simulated: @nestjs/event-emitter isn't installed, so Bus is a one-line in-memory stand-in; a crash is
 * app.close() followed by a fresh app (memory gone, database kept); the worker is a function and "sent mail" a print.
 * The first line silences one type error: `pg` ships no types and @types/pg isn't installed here.
 */
export const code = `// @ts-expect-error no @types/pg installed here
import pg from 'pg'
import { Injectable, Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

const db = new pg.Pool()
await db.query(
  'create table jobs (id serial, mail text)')
// Stand-in for @nestjs/event-emitter (memory).
@Injectable() class Bus { waiting: string[] = [] }
@Injectable()
class Orders {
  constructor(readonly bus: Bus) {}
  async place(to: string) {
    this.bus.waiting.push(to) // emit an event
    await db.query( // and enqueue a job
      'insert into jobs (mail) values ($1)', [to])
  }
}
@Module({ providers: [Orders, Bus] })
class AppModule {}
// A worker: send the mail, then delete the job.
async function work(crash: boolean) {
  const { rows: [job] } = await db.query(
    'select * from jobs order by id limit 1')
  console.log(\`  sent mail to \${job.mail}\`)
  if (crash) return console.log('  worker crashes')
  await db.query('delete from jobs where id = $1',
    [job.id])
}
const opts = { logger: false } as const
const boot = () => NestFactory
  .createApplicationContext(AppModule, opts)
const show = async () => console.log('events:',
  app.get(Bus).waiting.length, '· jobs:',
  (await db.query('select * from jobs')).rowCount)

let app = await boot()
await app.get(Orders).place('ana')
await show()
console.log('-- process crashes, restarts')
await app.close()
app = await boot()
await show()
await work(true)
await work(false)
await show()
await Promise.all([app.close(), db.end()])`

/**
 * A plate in the scene. focus: running now · held: waiting in memory or in a table · ok: stored, done ·
 * cost: lost, duplicated, crashed · idle: empty, gone. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The process's memory: the providers and the bus. */
  left: Plate[]
  /** What happens this step. */
  mid: Plate[]
  /** What outlives the process: the jobs table and the mail sent. */
  right: Plate[]
  labels: [string, string, string]
}

const OUT = [
  'events: 1 · jobs: 1',
  '-- process crashes, restarts',
  'events: 0 · jobs: 1',
  '  sent mail to ana',
  '  worker crashes',
  '  sent mail to ana',
  'events: 0 · jobs: 0',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const L: Step['labels'] = ['process memory', 'happening now', 'outside it']
const orders = (s: Plate['state'] = 'held') => p('l-orders', 'Orders', s)
const bus = (label: string, s: Plate['state'], alert = false) => p('l-bus', label, s, alert)
const job = (s: Plate['state'], alert = false) => p('r-job', 'job 1: ana', s, alert)
const noJobs = p('r-job', 'jobs: empty', 'idle')
const mails = (n: number, s: Plate['state'], alert = false) => p('r-mail', `mails sent: ${n}`, s, alert)

export const steps: Step[] = [
  {
    title: 'One process, one table',
    caption:
      'boot() builds the app: Orders and Bus are singletons living in this process’s memory. The jobs table lives in PostgreSQL, outside the process.',
    line: 38,
    left: [orders(), bus('bus: empty', 'idle')],
    mid: [],
    right: [noJobs, mails(0, 'idle')],
    labels: L,
    out: [],
  },
  {
    title: 'Emit an event',
    caption:
      'place() emits an event for the mail. It waits in the bus, in memory, for a listener to pick it up on a later turn of the loop. Nothing has been sent yet.',
    line: 15,
    left: [orders('focus'), bus('event: ana', 'held')],
    mid: [p('m-emit', 'emit', 'focus')],
    right: [noJobs, mails(0, 'idle')],
    labels: L,
    out: [],
  },
  {
    title: 'Enqueue a job',
    caption:
      'Then it inserts a job row. Once the insert commits, the job is on disk: it no longer depends on this process staying alive.',
    line: 17,
    left: [orders('focus'), bus('event: ana', 'held')],
    mid: [p('m-insert', 'insert job', 'focus')],
    right: [job('ok'), mails(0, 'idle')],
    labels: L,
    out: [],
  },
  {
    title: 'Both are waiting',
    caption: 'One event in memory, one job in the table. Both say the same thing: mail ana. They differ only in where they wait.',
    line: 40,
    left: [orders(), bus('event: ana', 'held')],
    mid: [],
    right: [job('held'), mails(0, 'idle')],
    labels: L,
    out: upTo(1),
  },
  {
    title: 'The process dies',
    caption:
      'A deploy, an out-of-memory kill or a crash ends the process before the listener runs. Everything in its memory goes with it, including the event.',
    line: 42,
    left: [bus('event: ana', 'cost', true)],
    mid: [p('m-crash', 'crash', 'cost')],
    right: [job('held'), mails(0, 'idle')],
    labels: L,
    out: upTo(2),
  },
  {
    title: 'The event is gone, the job is not',
    caption:
      'The new process starts with an empty bus: events: 0. No error, no log line, ana never gets a mail from it. The job is still in the table: jobs: 1.',
    line: 44,
    left: [orders(), bus('bus: empty', 'cost', true)],
    mid: [],
    right: [job('ok'), mails(0, 'idle')],
    labels: L,
    out: upTo(3),
  },
  {
    title: 'A worker picks up the job',
    caption: 'The worker reads the oldest job and sends the mail. The job stays in the table until the worker says it is done.',
    line: 27,
    left: [orders(), bus('bus: empty', 'idle')],
    mid: [p('m-work', 'worker', 'focus')],
    right: [job('focus'), mails(1, 'ok')],
    labels: L,
    out: upTo(4),
  },
  {
    title: 'It crashes before saying so',
    caption:
      'The worker dies after sending but before deleting the job. From the queue’s side, the job was never finished, so it stays: that is what makes a queue safe to crash.',
    line: 28,
    left: [orders(), bus('bus: empty', 'idle')],
    mid: [p('m-work', 'worker', 'cost', true)],
    right: [job('held'), mails(1, 'ok')],
    labels: L,
    out: upTo(5),
  },
  {
    title: 'The job runs again',
    caption:
      'The restarted worker finds the same job and sends the same mail again, then deletes the job. ana gets two mails. This is at-least-once delivery: never lost, sometimes twice.',
    line: 29,
    left: [orders(), bus('bus: empty', 'idle')],
    mid: [p('m-work', 'worker', 'focus')],
    right: [noJobs, mails(2, 'cost', true)],
    labels: L,
    out: upTo(6),
  },
  {
    title: 'Pick what you can afford to lose',
    caption:
      'Nothing is waiting anywhere. The event was lost once; the job ran twice. Use events for work you can lose, queues for work you can’t, and make queued work safe to repeat.',
    line: 47,
    left: [orders(), bus('bus: empty', 'idle')],
    mid: [],
    right: [noJobs, mails(2, 'cost')],
    labels: L,
    out: OUT,
  },
]
