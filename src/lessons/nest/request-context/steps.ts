import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/request-context`): type-checked,
 * compiled with decorator metadata as Nest's CLI does, served on 127.0.0.1 and called with fetch. Output copied
 * verbatim; identical over three runs. The two gates make the overlap deterministic: request a1 starts, waits until
 * b2 has run, then finishes, so the order never depends on timing.
 */
export const code = `import { AsyncLocalStorage } from 'node:async_hooks'
import { Controller, Get, Injectable, Module }
  from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

const als = new AsyncLocalStorage<string>()
let release!: () => void, entered!: () => void
const gate = new Promise<void>((r) => (release = r))
const aIn = new Promise<void>((r) => (entered = r))
@Injectable()
class Log {
  constructor() { console.log('new Log') }
  say(msg: string) {
    console.log(\`[\${als.getStore() ?? '-'}] \${msg}\`)
  }
}

@Controller()
class OrdersController {
  constructor(private log: Log) {}
  @Get('orders') async list() {
    this.log.say('start')
    if (als.getStore() === 'a1') {
      entered()
      await gate
    } else release()
    this.log.say('done')
  }
}
@Module({
  controllers: [OrdersController], providers: [Log],
})
class AppModule {}

type Req = { headers: Record<string, string> }
const app = await NestFactory
  .create(AppModule, { logger: false })
app.use((req: Req, _: unknown, next: () => void) =>
  als.run(req.headers['x-id'], next))
await app.listen(0, '127.0.0.1')
const url = (await app.getUrl()) + '/orders'
const get = (id: string) =>
  fetch(url, { headers: { 'x-id': id } })
app.get(Log).say('booted')
const a = get('a1')
await aIn
await Promise.all([a, get('b2')])
await app.close()`

/**
 * A plate in the scene. focus: running now · held: waiting, stored, at rest · ok: done, read correctly ·
 * cost: wrong or missing · idle: no request, nothing stored. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Requests coming in. */
  left: Plate[]
  /** The async context: which store each chain of work carries. */
  mid: Plate[]
  /** The one Log and the lines it printed. */
  right: Plate[]
  labels: [string, string, string]
}

const OUT = ['new Log', '[-] booted', '[a1] start', '[b2] start', '[b2] done', '[a1] done']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const L: Step['labels'] = ['requests', 'async context', 'Log: 1 instance']
const reqA = (s: Plate['state']) => p('r-a', 'GET  x-id: a1', s)
const reqB = (s: Plate['state']) => p('r-b', 'GET  x-id: b2', s)
const ctxA = (s: Plate['state']) => p('c-a', 'chain → a1', s)
const ctxB = (s: Plate['state']) => p('c-b', 'chain → b2', s)
const line = (t: string, s: Plate['state'] = 'ok') => p(`o-${t}`, t, s)

export const steps: Step[] = [
  {
    title: 'One logger for the whole app',
    caption:
      'Log is an ordinary singleton: Nest builds it once at startup and every class that asks gets the same one. It has no request id of its own, and no field to keep one in.',
    line: 37,
    left: [],
    mid: [],
    right: [line('new Log', 'focus')],
    labels: L,
    out: upTo(1),
  },
  {
    title: 'Outside a request, no store',
    caption:
      'als.getStore() returns whatever store the current chain of async work was started with. Nothing started this call inside als.run, so there is no store and Log prints a dash.',
    line: 44,
    left: [],
    mid: [p('c-boot', 'boot → none', 'idle')],
    right: [line('[-] booted', 'focus')],
    labels: L,
    out: upTo(2),
  },
  {
    title: 'Middleware starts the chain',
    caption:
      'Every request passes through this middleware first. als.run(id, next) calls next inside a new context whose store is the header value. Everything the request does after that, sync or async, runs inside it.',
    line: 39,
    left: [reqA('focus')],
    mid: [ctxA('focus')],
    right: [line('[-] booted', 'held')],
    labels: L,
    out: upTo(2),
  },
  {
    title: 'a1 logs with its id',
    caption:
      'The controller never passes the id anywhere. Log reads it from the store of the chain that called it: a1.',
    line: 22,
    left: [reqA('focus')],
    mid: [ctxA('ok')],
    right: [line('[-] booted', 'held'), line('[a1] start', 'focus')],
    labels: L,
    out: upTo(3),
  },
  {
    title: 'a1 waits',
    caption:
      'a1 now waits on a gate, the way a real request waits on a database. Its context is parked with it. The server is free to take the next request.',
    line: 25,
    left: [reqA('held')],
    mid: [ctxA('held')],
    right: [line('[-] booted', 'held'), line('[a1] start')],
    labels: L,
    out: upTo(3),
  },
  {
    title: 'b2 gets its own chain',
    caption:
      'b2 arrives while a1 is still in flight. The middleware runs again and starts a second, separate context. The same Log, called from b2’s chain, prints b2.',
    line: 47,
    left: [reqA('held'), reqB('focus')],
    mid: [ctxA('held'), ctxB('focus')],
    right: [line('[-] booted', 'held'), line('[a1] start'), line('[b2] start', 'focus')],
    labels: L,
    out: upTo(4),
  },
  {
    title: 'b2 finishes first',
    caption: 'b2 opens the gate and finishes. Its context ends with it. a1’s context is untouched: it was never shared.',
    line: 27,
    left: [reqA('held'), reqB('ok')],
    mid: [ctxA('held'), ctxB('ok')],
    right: [line('[a1] start'), line('[b2] start'), line('[b2] done', 'focus')],
    labels: L,
    out: upTo(5),
  },
  {
    title: 'a1 resumes as a1',
    caption:
      'After await gate, a1 carries on in the context it started in. Log prints a1, not b2, even though b2 was the last request to touch the server.',
    line: 27,
    left: [reqA('ok'), reqB('ok')],
    mid: [ctxA('focus'), ctxB('idle')],
    right: [line('[b2] start'), line('[b2] done'), line('[a1] done', 'focus')],
    labels: L,
    out: OUT,
  },
  {
    title: 'Same object, different answers',
    caption:
      'One Log instance gave four different answers, each correct for the request that asked. The id lives with the async work, not in an object, so nothing had to become request-scoped.',
    line: 14,
    left: [reqA('ok'), reqB('ok')],
    mid: [ctxA('ok'), ctxB('ok')],
    right: [line('[a1] start'), line('[b2] start'), line('[b2] done'), line('[a1] done')],
    labels: L,
    out: OUT,
  },
]
