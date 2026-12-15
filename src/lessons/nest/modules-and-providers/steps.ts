import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/modules-and-providers`): type-checked,
 * compiled with decorator metadata as Nest's CLI does. Output copied verbatim; identical over three runs.
 * `logger: false` hides Nest's startup log; `abortOnError: false` makes a startup failure throw instead of exiting, so
 * the sample can print the error's first line.
 */
export const code = `import { Injectable, Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

let made = 0
@Injectable()
class Db {
  constructor() { console.log(\`new Db #\${++made}\`) }
}

@Injectable()
class Users {
  constructor(readonly db: Db) {
    console.log('new Users')
  }
}

@Injectable()
class Orders {
  constructor(readonly db: Db, readonly u: Users) {
    console.log('new Orders')
  }
}

@Module({ providers: [Orders, Users, Db] })
class AppModule {}

const opts = {
  logger: false, abortOnError: false,
} as const
const app = await NestFactory
  .createApplicationContext(AppModule, opts)
const o = app.get(Orders)
console.log('same Db:', o.db === o.u.db)
await app.close()

// Db in its own module, not exported.
@Module({ providers: [Db] })
class DbModule {}
@Module({ imports: [DbModule], providers: [Users] })
class UsersModule {}

try {
  await NestFactory
    .createApplicationContext(UsersModule, opts)
} catch (e) {
  console.log((e as Error).message.split('\\n')[0])
}`

/**
 * A plate in the scene. focus: being built or looked up now · held: listed, at rest · ok: built, shared, resolved ·
 * cost: missing, not visible, an error · idle: not used. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The module(s): what is listed in providers, imports and exports. */
  module: Plate[]
  moduleLabel: string
  /** The injector: each provider and the constructor parameters it needs. */
  injector: Plate[]
  /** Instances the injector has built. */
  instances: Plate[]
}

const OUT = [
  'new Db #1',
  'new Users',
  'new Orders',
  'same Db: true',
  'new Db #2',
  "Nest can't resolve dependencies of the Users (?). Please make sure that the argument Db at index [0] is available in the UsersModule module.",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const listed = [p('m-orders', 'Orders', 'held'), p('m-users', 'Users', 'held'), p('m-db', 'Db', 'held')]
const needs = (db: Plate['state'], users: Plate['state'], orders: Plate['state']) => [
  p('i-db', 'Db ← none', db),
  p('i-users', 'Users ← Db', users),
  p('i-orders', 'Orders←Db,Users', orders),
]
const split = (exportsState: Plate['state'] = 'cost') => [
  p('m-dbmod', 'DbModule: Db', 'held'),
  p('m-exports', 'exports: none', exportsState),
  p('m-usersmod', 'UsersModule', 'held'),
  p('m-imports', 'import DbModule', 'held'),
]

export const steps: Step[] = [
  {
    title: 'A list, not a recipe',
    caption:
      'AppModule lists three providers, in no useful order: Orders first, Db last. Nothing here says who needs what or what to build first. Nest works that out.',
    line: 24,
    module: listed,
    moduleLabel: 'AppModule',
    injector: [],
    instances: [],
    out: [],
  },
  {
    title: 'Constructors are the wiring',
    caption:
      'The injector reads each constructor’s parameter types: Users needs a Db, Orders needs a Db and a Users. You never write new Users(new Db()). The next lesson shows where these types are stored.',
    line: 19,
    module: listed,
    moduleLabel: 'AppModule',
    injector: needs('held', 'held', 'held'),
    instances: [],
    out: [],
  },
  {
    title: 'Dependencies first',
    caption:
      'createApplicationContext builds the graph. Db needs nothing, so it is built first, whatever order the list was in. Its constructor runs: new Db #1.',
    line: 31,
    module: listed,
    moduleLabel: 'AppModule',
    injector: needs('focus', 'held', 'held'),
    instances: [p('x-db1', 'Db #1', 'focus')],
    out: upTo(1),
  },
  {
    title: 'Then what needs them',
    caption: 'Users only needs Db, which now exists, so Users is built next and receives that Db in its constructor.',
    line: 12,
    module: listed,
    moduleLabel: 'AppModule',
    injector: needs('ok', 'focus', 'held'),
    instances: [p('x-db1', 'Db #1', 'ok'), p('x-users', 'Users', 'focus')],
    out: upTo(2),
  },
  {
    title: 'Orders last',
    caption: 'Orders needs both, and both exist. It is built last. Three providers, three constructor calls, and you wrote none of them.',
    line: 19,
    module: listed,
    moduleLabel: 'AppModule',
    injector: needs('ok', 'ok', 'focus'),
    instances: [p('x-db1', 'Db #1', 'ok'), p('x-users', 'Users', 'ok'), p('x-orders', 'Orders', 'focus')],
    out: upTo(3),
  },
  {
    title: 'One of each',
    caption:
      'Orders and Users hold the same Db object. By default every provider is a singleton inside its module: built once, then handed to everyone who asks. Only one "new Db" was printed.',
    line: 33,
    module: listed,
    moduleLabel: 'AppModule',
    injector: needs('ok', 'ok', 'ok'),
    instances: [p('x-db1', 'Db #1', 'focus'), p('x-users', 'Users', 'ok'), p('x-orders', 'Orders', 'ok')],
    out: upTo(4),
  },
  {
    title: 'Two modules',
    caption:
      'Now Db lives in DbModule, and UsersModule imports it. Importing a module only gives you what it exports. DbModule exports nothing.',
    line: 39,
    module: split(),
    moduleLabel: 'two modules',
    injector: [],
    instances: [],
    out: upTo(4),
  },
  {
    title: 'Db is built anyway',
    caption:
      'Nest builds every module it reaches, so DbModule creates its own Db: new Db #2. It exists. It just belongs to DbModule.',
    line: 44,
    module: split(),
    moduleLabel: 'two modules',
    injector: [p('i-db', 'Db ← none', 'ok')],
    instances: [p('x-db2', 'Db #2', 'focus')],
    out: upTo(5),
  },
  {
    title: 'Users can’t see it',
    caption:
      'Users asks for a Db. UsersModule has no Db of its own and DbModule doesn’t export one, so the lookup fails. The app stops at startup, before any request: Users (?) marks the missing argument.',
    line: 46,
    module: split(),
    moduleLabel: 'two modules',
    injector: [p('i-db', 'Db ← none', 'ok'), p('i-users', 'Users ← ?', 'cost', true)],
    instances: [p('x-db2', 'Db #2', 'held')],
    out: OUT,
  },
  {
    title: 'The fix: export it',
    caption:
      'Add exports: [Db] to DbModule. Don’t add Db to UsersModule’s providers as well: that builds a second Db with its own state, and the error goes away for the wrong reason.',
    line: 37,
    module: split('ok').map((x) => (x.id === 'm-exports' ? { ...x, label: 'exports: [Db]' } : x)),
    moduleLabel: 'two modules',
    injector: [p('i-db', 'Db ← none', 'ok'), p('i-users', 'Users ← Db', 'ok')],
    instances: [p('x-db2', 'Db #2', 'ok'), p('x-users2', 'Users', 'ok')],
    out: OUT,
  },
]
