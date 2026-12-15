import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/injection-scopes`): type-checked, compiled
 * with decorator metadata as Nest's CLI does, a real HTTP server on 127.0.0.1 and three fetches. Output copied verbatim;
 * identical over three runs. `made` counts constructor calls per class.
 */
export const code = `import {
  Controller, Get, Injectable, Module, Scope,
} from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

const made: Record<string, number> = {}
const count = (n: string) =>
  (made[n] = (made[n] ?? 0) + 1)

@Injectable()
class Db { constructor() { count('Db') } }

@Injectable({ scope: Scope.REQUEST })
class Tenant { constructor() { count('Tenant') } }

@Injectable()
class Orders {
  constructor(readonly db: Db, readonly t: Tenant) {
    count('Orders')
  }
}

@Injectable()
class Report {
  constructor(readonly db: Db) { count('Report') }
}

@Controller('orders')
class OrdersController {
  constructor(readonly o: Orders) { count('Ctrl') }
  @Get() list() { return 'ok' }
}

@Module({
  providers: [Db, Tenant, Orders, Report],
  controllers: [OrdersController],
})
class AppModule {}

const app = await NestFactory
  .create(AppModule, { logger: false })
console.log('started:', made)

await app.listen(0, '127.0.0.1')
const url = (await app.getUrl()) + '/orders'
for (let i = 0; i < 3; i++) await fetch(url)
console.log('3 requests:', made)
await app.close()`

/**
 * A plate in the scene. focus: this step's class · held: declared, at rest · ok: built once and shared · cost: rebuilt
 * on every request · idle: not built yet. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** Providers as declared: name and what they inject. */
  providers: Plate[]
  /** The scope each one ends up with. */
  scopes: Plate[]
  /** Instances built so far, with counts. */
  instances: Plate[]
}

const OUT = ['started: { Db: 1, Report: 1 }', '3 requests: { Db: 1, Report: 1, Tenant: 3, Orders: 3, Ctrl: 3 }']

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const decl = (focus = '') =>
  [
    p('d-db', 'Db', 'held'),
    p('d-tenant', 'Tenant: REQUEST', 'held'),
    p('d-orders', 'Orders ← Tenant', 'held'),
    p('d-report', 'Report ← Db', 'held'),
    p('d-ctrl', 'Ctrl ← Orders', 'held'),
  ].map((x) => (x.id === focus ? { ...x, state: 'focus' as const } : x))
const sc = {
  db: p('s-db', 'Db: once', 'ok'),
  tenant: p('s-tenant', 'Tenant: per req', 'cost'),
  orders: p('s-orders', 'Orders: per req', 'cost'),
  ctrl: p('s-ctrl', 'Ctrl: per req', 'cost'),
  report: p('s-report', 'Report: once', 'ok'),
}
const all = [sc.db, sc.tenant, sc.orders, sc.ctrl, sc.report]
const startup = [p('x-db', 'Db ×1', 'ok'), p('x-report', 'Report ×1', 'ok')]
const perReq = (alert = false) => [
  ...startup,
  p('x-tenant', 'Tenant ×3', 'cost'),
  p('x-orders', 'Orders ×3', 'cost'),
  p('x-ctrl', 'Ctrl ×3', 'cost', alert),
]

export const steps: Step[] = [
  {
    title: 'Singleton by default',
    caption:
      'Db has no scope option, so it is a singleton: built once at startup and shared for the life of the app. That is the default for every provider and controller.',
    line: 11,
    providers: decl('d-db'),
    scopes: [sc.db],
    instances: [],
    out: [],
  },
  {
    title: 'One request-scoped provider',
    caption:
      'Tenant is marked Scope.REQUEST: Nest builds a fresh one for every incoming request, so it can hold that request’s data, such as which customer is calling.',
    line: 13,
    providers: decl('d-tenant'),
    scopes: [sc.db, sc.tenant],
    instances: [],
    out: [],
  },
  {
    title: 'The scope bubbles up',
    caption:
      'Orders isn’t marked, but it injects Tenant. A single Orders can’t hold a different Tenant for each request, so Nest makes Orders request-scoped too. Nothing warns you.',
    line: 18,
    providers: decl('d-orders'),
    scopes: [sc.db, sc.tenant, sc.orders],
    instances: [],
    out: [],
  },
  {
    title: 'All the way to the controller',
    caption:
      'The controller injects Orders, so it becomes request-scoped as well. One Scope.REQUEST at the bottom made the whole chain above it per request.',
    line: 30,
    providers: decl('d-ctrl'),
    scopes: [sc.db, sc.tenant, sc.orders, sc.ctrl],
    instances: [],
    out: [],
  },
  {
    title: 'Off the chain, still a singleton',
    caption: 'Report only injects Db. It doesn’t depend on Tenant, directly or indirectly, so it stays a singleton.',
    line: 25,
    providers: decl('d-report'),
    scopes: all,
    instances: [],
    out: [],
  },
  {
    title: 'Startup builds only singletons',
    caption:
      'After startup only Db and Report exist. Tenant, Orders and the controller aren’t built at all yet: there is no request to build them for.',
    line: 42,
    providers: decl(),
    scopes: all,
    instances: startup,
    out: OUT.slice(0, 1),
  },
  {
    title: 'Three requests, three of each',
    caption:
      'Each request builds a new Tenant, a new Orders and a new controller, runs the handler, and throws them away. Db and Report are still the ones from startup.',
    line: 46,
    providers: decl(),
    scopes: all,
    instances: perReq(),
    out: OUT,
  },
  {
    title: 'What it costs',
    caption:
      'Every request now runs three constructors before your handler, and anything Orders keeps in a field, such as a cache, starts empty each time. In a real app the chain is often ten classes long.',
    line: 47,
    providers: decl(),
    scopes: all,
    instances: perReq(true),
    out: OUT,
  },
  {
    title: 'Keep request data out of the graph',
    caption:
      'Pass request data as an argument, or read it from AsyncLocalStorage (a later lesson), and Tenant can be a plain singleton again. Then nothing is rebuilt per request.',
    line: 13,
    providers: decl('d-tenant'),
    scopes: all,
    instances: perReq(),
    out: OUT,
  },
]
