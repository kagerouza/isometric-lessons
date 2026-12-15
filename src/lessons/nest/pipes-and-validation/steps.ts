import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 and class-validator (`node scripts/check-nest-lesson.mjs src/lessons/nest/pipes-and-validation`):
 * type-checked, compiled with decorator metadata as Nest's CLI does. Output copied verbatim; identical over three runs.
 * The listing leaves out the Nest imports and `opts`; the checker adds them. Each post() starts a fresh app on 127.0.0.1
 * (port 0, never printed) so each call can use a different pipe.
 */
export const code = `import { IsString, MinLength }
  from 'class-validator' // + Nest imports, opts
class CreateUser {
  @IsString() @MinLength(2) name: string
}

@Controller('users')
class Users {
  @Post() create(@Body() dto: CreateUser) {
    return dto // what would be saved
  }
}
@Module({ controllers: [Users] })
class AppModule {}

async function post(b: object, p?: ValidationPipe) {
  const app = await NestFactory
    .create(AppModule, opts)
  if (p) app.useGlobalPipes(p)
  await app.listen(0, '127.0.0.1')
  const url = (await app.getUrl()) + '/users'
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(b),
  })
  console.log(r.status, await r.text())
  await app.close()
}
const V = (o = {}) => new ValidationPipe(o)

const evil = { name: 'ana', isAdmin: true }
await post(evil)
await post({ name: 1 })
await post({ name: 1 }, V())
await post(evil, V())
await post(evil, V({ whitelist: true }))
await post(evil, V({
  whitelist: true, forbidNonWhitelisted: true,
}))`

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
  '201 {"name":"ana","isAdmin":true}',
  '201 {"name":1}',
  '400 {"message":["name must be longer than or equal to 2 characters","name must be a string"],"error":"Bad Request","statusCode":400}',
  '201 {"name":"ana","isAdmin":true}',
  '201 {"name":"ana"}',
  '400 {"message":["property isAdmin should not exist"],"error":"Bad Request","statusCode":400}',
]
const upTo = (n: number) => OUT.slice(0, n)

const evil = (admin: Plate['state'] = 'held') => [p('l-name', 'name: "ana"', 'held'), p('l-admin', 'isAdmin: true', admin)]
const one = [p('l-one', 'name: 1', 'cost')]
const labels = { leftLabel: 'request body', midLabel: 'pipes', rightLabel: 'handler gets' }

export const steps: Step[] = [
  {
    title: 'A DTO is a type, not a check',
    caption:
      'CreateUser says name is a string of at least 2 characters. The decorators only store rules. Nothing applies them until a ValidationPipe runs.',
    line: 4,
    ...labels,
    left: evil(),
    mid: [p('m-dto', 'CreateUser', 'held'), p('m-str', '@IsString', 'held'), p('m-min', '@MinLength(2)', 'held')],
    right: [],
    out: [],
  },
  {
    title: 'No pipe: everything gets in',
    caption:
      'Without a pipe the parsed JSON goes straight to the handler. The client added isAdmin: true, and it is in the object you would save. Nothing asked for it.',
    line: 33,
    ...labels,
    left: evil('cost'),
    mid: [p('m-none', 'no pipe', 'idle')],
    right: [p('r-1', '201 +isAdmin', 'cost', true)],
    out: upTo(1),
  },
  {
    title: 'Types are gone at runtime',
    caption:
      'name: 1 is a number, but the handler’s parameter type says string. TypeScript types don’t exist when the code runs, so nothing notices: 201.',
    line: 34,
    ...labels,
    left: one,
    mid: [p('m-none', 'no pipe', 'idle')],
    right: [p('r-2', '201 {"name":1}', 'cost')],
    out: upTo(2),
  },
  {
    title: 'ValidationPipe applies the rules',
    caption:
      'With a ValidationPipe, class-validator checks the body against CreateUser’s decorators. Both rules fail, so the pipe throws: 400 with one message per rule. The handler never runs.',
    line: 35,
    ...labels,
    left: one,
    mid: [p('m-vp', 'ValidationPipe', 'focus'), p('m-str', '@IsString ✗', 'cost'), p('m-min', '@MinLength(2) ✗', 'cost')],
    right: [p('r-3', '400 2 messages', 'ok')],
    out: upTo(3),
  },
  {
    title: 'Valid, and isAdmin still in',
    caption:
      'The same pipe passes the evil body: name is valid, and the pipe only checks properties that have rules. isAdmin has none, so it is neither checked nor removed.',
    line: 36,
    ...labels,
    left: evil('cost'),
    mid: [p('m-vp', 'ValidationPipe', 'ok'), p('m-str', '@IsString ✓', 'ok'), p('m-min', '@MinLength(2) ✓', 'ok')],
    right: [p('r-4', '201 +isAdmin', 'cost', true)],
    out: upTo(4),
  },
  {
    title: 'whitelist strips extras',
    caption:
      'whitelist: true removes every property without a decorator before the handler sees it. The response shows only name: isAdmin never reaches your code.',
    line: 37,
    ...labels,
    left: evil('idle'),
    mid: [p('m-vp', 'ValidationPipe', 'ok'), p('m-wl', 'whitelist', 'focus'), p('m-strip', 'drop isAdmin', 'ok')],
    right: [p('r-5', '201 name only', 'ok')],
    out: upTo(5),
  },
  {
    title: 'Or refuse them',
    caption:
      'forbidNonWhitelisted: true turns the strip into an error: 400, property isAdmin should not exist. Clients learn about a typo instead of having a field silently ignored.',
    line: 38,
    ...labels,
    left: evil('cost'),
    mid: [p('m-vp', 'ValidationPipe', 'ok'), p('m-wl', 'whitelist', 'ok'), p('m-forbid', 'forbid extras', 'focus')],
    right: [p('r-6', '400 isAdmin', 'ok')],
    out: OUT,
  },
  {
    title: 'Set it once, for every route',
    caption:
      'app.useGlobalPipes runs the pipe for every handler. A pipe added per route is easy to forget on the one route that matters; set it globally, or through APP_PIPE so it can use injection.',
    line: 19,
    ...labels,
    left: evil('idle'),
    mid: [p('m-vp', 'ValidationPipe', 'ok'), p('m-wl', 'whitelist', 'ok'), p('m-forbid', 'forbid extras', 'ok')],
    right: [p('r-6', '400 isAdmin', 'ok')],
    out: OUT,
  },
  {
    title: 'What reaches the save',
    caption:
      'The handler returns exactly what it received. Without a pipe that is the client’s raw JSON, with every field it chose to send. With whitelist it is only what your DTO declares.',
    line: 10,
    ...labels,
    left: [p('l-name', 'name: "ana"', 'ok')],
    mid: [p('m-vp', 'ValidationPipe', 'ok'), p('m-wl', 'whitelist', 'ok')],
    right: [p('r-save', '{ name }', 'ok')],
    out: OUT,
  },
]
