import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/exception-filters`): type-checked,
 * compiled with decorator metadata as Nest's CLI does. Output copied verbatim; identical over three runs.
 * The listing leaves out the Nest imports and `opts`; the checker adds them. Each run() starts a fresh app on 127.0.0.1
 * (port 0, never printed) with different global filters. DbError stands in for a database driver's error; the password
 * message is the kind a real driver throws, with no real secret in it. With logger: false Nest prints nothing to stderr.
 */
export const code = `// Nest imports and opts are left out.
class DbError extends Error {}

@Catch()
class Careless implements ExceptionFilter {
  catch(e: Error, host: ArgumentsHost) {
    host.switchToHttp().getResponse()
      .status(500).json({ error: e.message })
  }
}
@Catch(HttpException)
class Shape implements ExceptionFilter {
  catch(e: HttpException, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse()
    const code = e.getStatus()
    res.status(code)
      .json({ error: e.message, code })
  }
}

@Controller()
class Api {
  @Get('missing') missing() {
    throw new NotFoundException('No such order')
  }
  @Get('crash') crash() {
    throw new DbError(
      'password authentication failed for "app"')
  }
}
@Module({ controllers: [Api] })
class AppModule {}

async function run(...filters: ExceptionFilter[]) {
  const app = await NestFactory
    .create(AppModule, opts)
  app.useGlobalFilters(...filters)
  await app.listen(0, '127.0.0.1')
  const url = await app.getUrl()
  for (const path of ['/missing', '/crash']) {
    const r = await fetch(url + path)
    console.log(path, r.status, await r.text())
  }
  await app.close()
}
await run()
await run(new Careless())
await run(new Shape())`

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
  '/missing 404 {"message":"No such order","error":"Not Found","statusCode":404}',
  '/crash 500 {"statusCode":500,"message":"Internal server error"}',
  '/missing 500 {"error":"No such order"}',
  '/crash 500 {"error":"password authentication failed for \\"app\\""}',
  '/missing 404 {"error":"No such order","code":404}',
  '/crash 500 {"statusCode":500,"message":"Internal server error"}',
]
const upTo = (n: number) => OUT.slice(0, n)

const labels = { leftLabel: 'thrown', midLabel: 'filters', rightLabel: 'response' }
type S = Plate['state']
const missing = (s: S = 'focus') => [p('l-404', 'NotFound (404)', s)]
const crash = (s: S = 'focus') => [p('l-db', 'DbError', s)]
const builtIn = (s: S) => p('m-base', 'built-in filter', s)

export const steps: Step[] = [
  {
    title: 'An HttpException carries its status',
    caption:
      'With no filter of your own, Nest’s built-in filter writes the response. NotFoundException is an HttpException, so its status and message go out as is: 404, No such order.',
    line: 24,
    ...labels,
    left: missing(),
    mid: [builtIn('focus'), p('m-http', 'HttpException?', 'ok')],
    right: [p('r-1', '404 own message', 'ok')],
    out: upTo(1),
  },
  {
    title: 'Anything else is a 500 with no detail',
    caption:
      'DbError is a plain Error. The built-in filter doesn’t know whether its message is safe, so it sends the same 500 Internal server error every time. The password message stays on the server.',
    line: 27,
    ...labels,
    left: crash(),
    mid: [builtIn('focus'), p('m-http', 'HttpException?', 'cost')],
    right: [p('r-2', '500 generic', 'ok')],
    out: upTo(2),
  },
  {
    title: 'A filter that catches everything',
    caption:
      '@Catch() with no arguments matches every exception. Careless sends status 500 and the error’s message for all of them, replacing the built-in filter for every route.',
    line: 4,
    ...labels,
    left: [],
    mid: [p('m-careless', '@Catch() all', 'focus'), builtIn('idle')],
    right: [],
    out: upTo(2),
  },
  {
    title: 'A 404 turned into a 500',
    caption:
      'The missing order now answers 500. Clients and monitoring see a server failure where there was only a wrong id, and alerts fire for nothing.',
    line: 8,
    ...labels,
    left: missing(),
    mid: [p('m-careless', '@Catch() all', 'focus'), builtIn('idle')],
    right: [p('r-3', '500 for a 404', 'cost')],
    out: upTo(3),
  },
  {
    title: 'The database error leaks',
    caption:
      'The crash now sends the driver’s message to the client: which database user failed to log in. Messages from libraries describe your internals; never send them out.',
    line: 8,
    ...labels,
    left: crash('cost'),
    mid: [p('m-careless', '@Catch() all', 'focus'), builtIn('idle')],
    right: [p('r-4', 'driver message', 'cost', true)],
    out: upTo(4),
  },
  {
    title: 'Catch only what you understand',
    caption:
      '@Catch(HttpException) limits Shape to errors that carry a status and a message meant for clients. It keeps the status and changes only the body’s shape.',
    line: 11,
    ...labels,
    left: missing(),
    mid: [p('m-shape', '@Catch(Http)', 'focus'), builtIn('held')],
    right: [p('r-5', '404 own shape', 'ok')],
    out: upTo(5),
  },
  {
    title: 'The rest falls through',
    caption:
      'DbError doesn’t match Shape, so Nest passes it on to the built-in filter: the generic 500 again. Your filter shapes the expected errors; unknown ones stay quiet.',
    line: 27,
    ...labels,
    left: crash(),
    mid: [p('m-shape', '@Catch(Http)', 'idle'), builtIn('focus')],
    right: [p('r-6', '500 generic', 'ok')],
    out: OUT,
  },
  {
    title: 'Where a filter is registered',
    caption:
      'useGlobalFilters applies to every route. @UseFilters on a controller or method applies there and is checked before global ones (quiz 3). Within one list, the last filter is checked first (quiz 2).',
    line: 37,
    ...labels,
    left: [],
    mid: [p('m-method', 'method', 'held'), p('m-ctrl', 'controller', 'held'), p('m-global', 'global', 'focus'), builtIn('held')],
    right: [],
    out: OUT,
  },
  {
    title: 'Three runs, one rule',
    caption:
      'No filter: safe, but in Nest’s shape. Catch-all: every status wrong and internals leaked. HttpException only: your shape for errors you meant, the generic 500 for the rest.',
    line: 48,
    ...labels,
    left: [p('l-404', 'NotFound (404)', 'held'), p('l-db', 'DbError', 'held')],
    mid: [p('m-shape', '@Catch(Http)', 'ok'), builtIn('ok')],
    right: [p('r-5', '404 own shape', 'ok'), p('r-6', '500 generic', 'ok')],
    out: OUT,
  },
]
