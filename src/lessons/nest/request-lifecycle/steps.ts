import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/request-lifecycle`): type-checked,
 * compiled with decorator metadata as Nest's CLI does. Output copied verbatim; identical over three runs.
 * The listing leaves out the Nest imports and `opts` ({ logger: false, abortOnError: false }); the checker adds them.
 * Two real HTTP requests on 127.0.0.1 (port 0, never printed). The middleware is Express middleware added with app.use.
 */
export const code = `import { tap } from 'rxjs' // + Nest imports, opts
const log = (s: string) => console.log(s)
class Guard implements CanActivate {
  canActivate() { log('guard'); return true }
}
class Around implements NestInterceptor {
  intercept(_c: unknown, next: CallHandler) {
    log('interceptor in')
    return next.handle()
      .pipe(tap(() => log('interceptor out')))
  }
}
class ToInt implements PipeTransform {
  transform(v: string) { log('pipe'); return +v }
}
@Catch()
class Filter implements ExceptionFilter {
  catch(e: Error, host: ArgumentsHost) {
    log(\`filter: \${e.message}\`)
    host.switchToHttp().getResponse()
      .status(500).json({ error: e.message })
  }
}

@Controller('items')
@UseGuards(Guard) @UseInterceptors(Around)
@UseFilters(Filter)
class Items {
  @Get(':id')
  get(@Param('id', ToInt) id: number) {
    log(\`handler \${id}\`)
    if (id === 0) throw new Error('no item 0')
    return { id }
  }
}
@Module({ controllers: [Items] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
app.use((...a: [unknown, unknown, () => void]) => {
  log('middleware'); a[2]()
})
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const id of ['7', '0']) {
  const r = await fetch(\`\${url}/items/\${id}\`)
  log(\`\${r.status} \${await r.text()}\`)
}
await app.close()`

/**
 * A plate in the scene. focus: running now · held: waiting, at rest · ok: passed, returned, allowed · cost: rejected,
 * thrown, stripped or leaked · idle: skipped. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The request as it arrives (left pad). */
  left: Plate[]
  leftLabel: string
  /** Nest's layers (middle pad). */
  mid: Plate[]
  midLabel: string
  /** What comes back (right pad). */
  right: Plate[]
  rightLabel: string
}

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })

const OUT = [
  'middleware',
  'guard',
  'interceptor in',
  'pipe',
  'handler 7',
  'interceptor out',
  '200 {"id":7}',
  'middleware',
  'guard',
  'interceptor in',
  'pipe',
  'handler 0',
  'filter: no item 0',
  '500 {"error":"no item 0"}',
]
const upTo = (n: number) => OUT.slice(0, n)

const NAMES = ['middleware', 'guard', 'interceptor', 'pipe', 'handler'] as const
/** The five layers in order; `at` is the index running now, everything before it has passed. */
const layers = (at: number, override: Partial<Record<(typeof NAMES)[number], Plate['state']>> = {}, alert = -1) =>
  NAMES.map((n, i) => p(`m-${n}`, n, override[n] ?? (i < at ? 'ok' : i === at ? 'focus' : 'held'), i === alert))
const req = (id: string, extra?: Plate) => [p('l-req', `GET /items/${id}`, 'focus'), ...(extra ? [extra] : [])]
const base = { leftLabel: 'request', midLabel: 'pipeline', rightLabel: 'response' }

export const steps: Step[] = [
  {
    title: 'Layers around one handler',
    caption:
      'Items has a guard, an interceptor, a pipe on its parameter and a filter, and the app has a middleware. Each one logs its name. A request for /items/7 arrives.',
    line: 25,
    ...base,
    left: req('7'),
    mid: layers(-1),
    right: [],
    out: [],
  },
  {
    title: 'Middleware first',
    caption:
      'Middleware runs before Nest has even picked a route handler. It sees the raw request and calls next(). It can’t know which guard or pipe comes after.',
    line: 42,
    ...base,
    left: req('7'),
    mid: layers(0),
    right: [],
    out: upTo(1),
  },
  {
    title: 'Then the guard',
    caption:
      'Guards come next and answer one question: may this request reach the handler? This one returns true. Returning false would end the request here with 403.',
    line: 4,
    ...base,
    left: req('7'),
    mid: layers(1),
    right: [],
    out: upTo(2),
  },
  {
    title: 'The interceptor, on the way in',
    caption:
      'An interceptor wraps everything after it. Its code before next.handle() runs now; the tap() runs later, when the result comes back through it.',
    line: 8,
    ...base,
    left: req('7'),
    mid: layers(2),
    right: [],
    out: upTo(3),
  },
  {
    title: 'The pipe turns "7" into 7',
    caption:
      'Pipes run on each argument just before the handler. The URL gave the string "7"; ToInt returns the number 7. A pipe that throws here would stop the request too.',
    line: 14,
    ...base,
    left: req('7', p('l-id', 'id: "7" → 7', 'ok')),
    mid: layers(3),
    right: [],
    out: upTo(4),
  },
  {
    title: 'The handler runs',
    caption: 'Only now does your method run, with the number the pipe produced. It returns { id: 7 }.',
    line: 31,
    ...base,
    left: req('7', p('l-id', 'id: "7" → 7', 'ok')),
    mid: layers(4),
    right: [p('r-result', '{ id: 7 }', 'held')],
    out: upTo(5),
  },
  {
    title: 'Back out through the interceptor',
    caption:
      'The result travels back through the interceptor, so its tap() runs: interceptor out. This is where you would time a request or reshape the body.',
    line: 10,
    ...base,
    left: req('7', p('l-id', 'id: "7" → 7', 'ok')),
    mid: layers(5, { interceptor: 'focus' }),
    right: [p('r-result', '{ id: 7 }', 'held')],
    out: upTo(6),
  },
  {
    title: '200',
    caption: 'Nest serialises the result as JSON and sends 200. Five layers ran in, one ran on the way out. The filter never ran: nothing was thrown.',
    line: 48,
    ...base,
    left: req('7'),
    mid: layers(5),
    right: [p('r-result', '{ id: 7 }', 'ok'), p('r-200', '200 {"id":7}', 'ok')],
    out: upTo(7),
  },
  {
    title: 'Same way in for /items/0',
    caption: 'The second request passes middleware, guard, interceptor and pipe exactly like the first. Then the handler throws.',
    line: 32,
    ...base,
    left: req('0'),
    mid: layers(4, { handler: 'cost' }, 4),
    right: [],
    out: upTo(12),
  },
  {
    title: 'The filter catches it',
    caption:
      'The error skips the interceptor’s tap(): there is no result to pass back, so interceptor out never prints. It goes straight to the exception filter, the only layer built for errors.',
    line: 19,
    ...base,
    left: req('0'),
    mid: layers(5, { interceptor: 'idle', handler: 'cost' }),
    right: [p('r-filter', 'filter', 'focus')],
    out: upTo(13),
  },
  {
    title: '500 from the filter',
    caption:
      'The filter writes the response itself: status 500 and a small JSON body. Whatever it sends is what the client sees, so be careful what goes in it (a later lesson).',
    line: 21,
    ...base,
    left: req('0'),
    mid: layers(5, { interceptor: 'idle', handler: 'cost' }),
    right: [p('r-filter', 'filter', 'ok'), p('r-500', '500 no item 0', 'cost', true)],
    out: OUT,
  },
]
