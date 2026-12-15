import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 and rxjs (`node scripts/check-nest-lesson.mjs src/lessons/nest/interceptors`): type-checked,
 * compiled with decorator metadata as Nest's CLI does. Output copied verbatim; identical over three runs.
 * The listing leaves out the Nest imports and `opts`; the checker adds them. Real HTTP requests on 127.0.0.1 (port 0,
 * never printed). The only real waits are 20 ms (the timeout) and 50 ms (the slow handler); no times are printed.
 */
export const code = `import { catchError, tap, timeout } from 'rxjs'
import { setTimeout as wait } from 'timers/promises'
// + Nest imports and opts
const log = (s: string) => console.log(s)

class Named implements NestInterceptor {
  constructor(private n: string) {}
  intercept(_c: unknown, next: CallHandler) {
    log(\`\${this.n} before\`)
    return next.handle()
      .pipe(tap(() => log(\`\${this.n} after\`)))
  }
}
class Limit implements NestInterceptor {
  intercept(_c: unknown, next: CallHandler) {
    return next.handle().pipe(
      timeout(20),
      catchError(() => {
        throw new HttpException('Too slow', 408)
      }),
    )
  }
}

@Controller()
class Api {
  @Get('a')
  @UseInterceptors(
    new Named('outer'), new Named('inner'))
  a() { log('handler'); return 'hi' }

  @Get('slow') @UseInterceptors(Limit)
  async slow() {
    await wait(50)
    log('slow handler finished')
    return 'late'
  }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const path of ['/a', '/slow']) {
  const r = await fetch(url + path)
  log(\`\${path}: \${r.status} \${await r.text()}\`)
}
await wait(60)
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
  'outer before',
  'inner before',
  'handler',
  'inner after',
  'outer after',
  '/a: 200 hi',
  '/slow: 408 {"statusCode":408,"message":"Too slow"}',
  'slow handler finished',
]
const upTo = (n: number) => OUT.slice(0, n)

const labels = { leftLabel: 'request', midLabel: 'interceptors', rightLabel: 'response' }
type S = Plate['state']
const onion = (outer: S, inner: S, handler: S) => [
  p('m-outer', 'outer', outer),
  p('m-inner', 'inner', inner),
  p('m-handler', 'handler', handler),
]
const reqA = [p('l-a', 'GET /a', 'focus')]
const slow = (handler: S, alert = false) => [
  p('m-limit', 'Limit: 20 ms', 'held'),
  p('m-slow', 'slow(): 50 ms', handler, alert),
]

export const steps: Step[] = [
  {
    title: 'Two interceptors, one handler',
    caption:
      'Route a has two interceptors, outer and inner, listed in that order. Each logs before calling next.handle() and again in a tap() when the result comes back.',
    line: 28,
    ...labels,
    left: reqA,
    mid: onion('held', 'held', 'held'),
    right: [],
    out: [],
  },
  {
    title: 'outer runs first',
    caption: 'The first interceptor listed is the outermost layer. Its code before next.handle() runs before anything else.',
    line: 9,
    ...labels,
    left: reqA,
    mid: onion('focus', 'held', 'held'),
    right: [],
    out: upTo(1),
  },
  {
    title: 'then inner',
    caption:
      'outer’s next.handle() leads into inner, whose before-code runs next. Calling next.handle() is what passes control inward; an interceptor that never calls it never reaches the handler.',
    line: 9,
    ...labels,
    left: reqA,
    mid: onion('ok', 'focus', 'held'),
    right: [],
    out: upTo(2),
  },
  {
    title: 'The handler, in the middle',
    caption: 'Only then does the handler run. Everything the interceptors did so far happened before it.',
    line: 29,
    ...labels,
    left: reqA,
    mid: onion('ok', 'ok', 'focus'),
    right: [p('r-hi', "'hi'", 'held')],
    out: upTo(3),
  },
  {
    title: 'inner after, first on the way out',
    caption:
      'The result comes back out the way it went in, so the innermost interceptor sees it first. Each tap() can watch it; a map() there could change it.',
    line: 11,
    ...labels,
    left: reqA,
    mid: onion('ok', 'focus', 'ok'),
    right: [p('r-hi', "'hi'", 'held')],
    out: upTo(4),
  },
  {
    title: 'outer after, last',
    caption: 'outer sees the result last. Like layers of an onion: first in, last out.',
    line: 11,
    ...labels,
    left: reqA,
    mid: onion('focus', 'ok', 'ok'),
    right: [p('r-hi', "'hi'", 'held')],
    out: upTo(5),
  },
  {
    title: '200',
    caption: 'Nest sends what came out of the outermost interceptor: 200 hi.',
    line: 47,
    ...labels,
    left: reqA,
    mid: onion('ok', 'ok', 'ok'),
    right: [p('r-a', '/a: 200 hi', 'ok')],
    out: upTo(6),
  },
  {
    title: 'A timeout around a slow handler',
    caption:
      'Limit adds rxjs timeout(20) to the result stream. The handler needs 50 ms, so after 20 ms the stream errors. catchError turns that error into an HttpException with status 408.',
    line: 19,
    ...labels,
    left: [p('l-slow', 'GET /slow', 'focus')],
    mid: slow('focus'),
    right: [p('r-408', '/slow: 408', 'ok')],
    out: upTo(7),
  },
  {
    title: 'The handler keeps going',
    caption:
      'The client already has its 408, but the handler was never stopped: 30 ms later it finishes anyway. A timeout interceptor only stops waiting. Database writes and calls inside it still happen.',
    line: 34,
    ...labels,
    left: [p('l-slow', 'GET /slow', 'held')],
    mid: slow('cost', true),
    right: [p('r-408', '/slow: 408', 'ok'), p('r-late', 'finished late', 'cost')],
    out: OUT,
  },
  {
    title: 'Without catchError: 500',
    caption:
      'rxjs’s TimeoutError isn’t an HttpException, so without the catchError Nest would answer 500 Internal server error. Map errors you expect to the status you mean (quiz 3).',
    line: 18,
    ...labels,
    left: [p('l-slow', 'GET /slow', 'held')],
    mid: [p('m-limit', 'Limit: 20 ms', 'held'), p('m-catch', 'catchError', 'focus'), p('m-408', '→ 408', 'ok')],
    right: [p('r-408', '/slow: 408', 'ok'), p('r-late', 'finished late', 'cost')],
    out: OUT,
  },
]
