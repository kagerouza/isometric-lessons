import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/decorators-and-metadata`): type-checked,
 * compiled with decorator metadata as Nest's CLI does. Output copied verbatim; identical over three runs.
 * `logger: false` hides Nest's startup log; `abortOnError: false` makes a startup failure throw, so the sample can print
 * the error's first line.
 */
export const code = `import 'reflect-metadata'
import { Inject, Injectable, Module }
  from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

@Injectable()
class Db {}
interface Mailer { send(to: string): string }

@Injectable()
class Users {
  constructor(readonly d: Db, readonly m: Mailer) {}
}
// No decorator: TypeScript records nothing.
class Plain {
  constructor(readonly d: Db) {}
}
const types = (c: object) =>
  Reflect.getMetadata('design:paramtypes', c)
    ?.map((t: Function) => t.name)
console.log('Users:', types(Users))
console.log('Plain:', types(Plain))
const opts = {
  logger: false, abortOnError: false,
} as const
@Module({ providers: [Db, Users] })
class AppModule {}
try {
  await NestFactory
    .createApplicationContext(AppModule, opts)
} catch (e) {
  console.log((e as Error).message.split('\\n')[0])
}

// The fix: a token stands in for the interface.
@Injectable()
class Users2 {
  constructor(
    @Inject('MAILER') readonly m: Mailer,
  ) {}
}
const mailer = { send: (to: string) => 'to ' + to }
@Module({ providers: [Users2,
  { provide: 'MAILER', useValue: mailer }] })
class FixedModule {}
const app = await NestFactory
  .createApplicationContext(FixedModule, opts)
console.log(app.get(Users2).m.send('ana'))
await app.close()`

/**
 * A plate in the scene. focus: read or looked up now · held: written in the source or stored, at rest · ok: a type or
 * token Nest can use, resolved · cost: no usable type, not found · idle: nothing there. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The constructor as you wrote it. */
  source: Plate[]
  sourceLabel: string
  /** What is stored on the class at runtime: design:paramtypes, or an @Inject token. */
  metadata: Plate[]
  /** What the injector finds for each parameter. */
  injector: Plate[]
}

const OUT = [
  "Users: [ 'Db', 'Object' ]",
  'Plain: undefined',
  "Nest can't resolve dependencies of the Users (Db, ?). Please make sure that the argument at index [1] is available in the current module.",
  'to ana',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const usersSrc = (s: Plate['state'] = 'held') => [p('s-d', 'd: Db', s), p('s-m', 'm: Mailer', s)]
const usersMeta = (obj: Plate['state'] = 'cost') => [p('m-db', 'Db', 'ok'), p('m-obj', 'Object', obj)]
const fixedSrc = [p('s-m', 'm: Mailer', 'held'), p('s-inject', '@Inject(MAILER)', 'focus')]

export const steps: Step[] = [
  {
    title: 'Types are gone at runtime',
    caption:
      'Users asks for a Db and a Mailer. But TypeScript’s types are erased when it compiles to JavaScript. At runtime there is no ": Db" left to read. So how does Nest know what to pass?',
    line: 12,
    source: usersSrc('focus'),
    sourceLabel: 'Users',
    metadata: [],
    injector: [],
    out: [],
  },
  {
    title: 'The decorator leaves a note',
    caption:
      'Because Users has a decorator and emitDecoratorMetadata is on, TypeScript writes the parameter types onto the class as design:paramtypes. Db is a class, so its value is stored. Mailer is an interface, which doesn’t exist at runtime: it becomes Object.',
    line: 21,
    source: usersSrc(),
    sourceLabel: 'Users',
    metadata: usersMeta(),
    injector: [],
    out: upTo(1),
  },
  {
    title: 'No decorator, no note',
    caption:
      'Plain has the same kind of constructor but no decorator, so TypeScript writes nothing. @Injectable() itself barely does anything: it marks the class, and its presence makes the compiler emit the types.',
    line: 22,
    source: [p('s-plain', 'Plain(d: Db)', 'focus')],
    sourceLabel: 'Plain',
    metadata: [p('m-none', 'undefined', 'idle')],
    injector: [],
    out: upTo(2),
  },
  {
    title: 'The injector reads the note',
    caption:
      'At startup Nest reads design:paramtypes for Users and looks each entry up among the module’s providers. The first one is the Db class, and Db is listed: found.',
    line: 26,
    source: usersSrc(),
    sourceLabel: 'Users',
    metadata: usersMeta(),
    injector: [p('i-db', 'Db: found', 'ok')],
    out: upTo(2),
  },
  {
    title: 'Object matches nothing',
    caption:
      'The second entry is Object. No provider is registered under Object, so Nest stops: Users (Db, ?). Unlike the last lesson, it can’t even name the missing type, because there was never a type to name.',
    line: 32,
    source: usersSrc(),
    sourceLabel: 'Users',
    metadata: usersMeta(),
    injector: [p('i-db', 'Db: found', 'ok'), p('i-obj', 'Object: none', 'cost', true)],
    out: upTo(3),
  },
  {
    title: 'A token instead of a type',
    caption:
      '@Inject(\'MAILER\') stores a different note for that parameter: look up the string MAILER, ignore the type. Any value can be a token: a string, a Symbol, or a class.',
    line: 39,
    source: fixedSrc,
    sourceLabel: 'Users2',
    metadata: [p('m-token', "token 'MAILER'", 'ok')],
    injector: [],
    out: upTo(3),
  },
  {
    title: 'Register something under it',
    caption:
      'The module provides a value under that token: { provide: \'MAILER\', useValue: mailer }. useFactory and useClass work the same way when the value has to be built.',
    line: 44,
    source: fixedSrc,
    sourceLabel: 'Users2',
    metadata: [p('m-token', "token 'MAILER'", 'ok')],
    injector: [p('i-mailer', 'MAILER: value', 'focus')],
    out: upTo(3),
  },
  {
    title: 'Resolved',
    caption: 'Now the lookup succeeds, Users2 is built with the mailer object, and send works: to ana.',
    line: 48,
    source: fixedSrc.map((x) => ({ ...x, state: 'held' as const })),
    sourceLabel: 'Users2',
    metadata: [p('m-token', "token 'MAILER'", 'ok')],
    injector: [p('i-mailer', 'MAILER: value', 'ok'), p('i-users2', 'Users2 built', 'ok')],
    out: OUT,
  },
  {
    title: 'Nobody checks the token’s type',
    caption:
      'The compiler trusts that whatever is registered under MAILER is a Mailer. Register the wrong object and it compiles, starts, and fails on the first send. Keep each token and its provider in one place.',
    line: 42,
    source: fixedSrc.map((x) => ({ ...x, state: 'held' as const })),
    sourceLabel: 'Users2',
    metadata: [p('m-token', "token 'MAILER'", 'held')],
    injector: [p('i-mailer', 'MAILER: value', 'held'), p('i-users2', 'Users2 built', 'ok')],
    out: OUT,
  },
]
