import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/dynamic-modules`): type-checked,
 * compiled with decorator metadata as Nest's CLI does, run as an ES module. Output copied verbatim; identical over three
 * runs. `env` stands in for process.env so the sample doesn't depend on the machine; `boot` starts a fresh app each time.
 */
export const code = `import {
  Inject, Injectable, Module, type DynamicModule,
} from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

const CONFIG = Symbol('CONFIG')
type Config = { dbUrl: string }
type Load = () => Promise<Config>
@Module({})
class ConfigModule {
  static forRoot(c: Config): DynamicModule {
    const p = { provide: CONFIG, useValue: c }
    return { module: ConfigModule,
      providers: [p], exports: [CONFIG] }
  }
  static forRootAsync(load: Load): DynamicModule {
    const p = { provide: CONFIG, useFactory: load }
    return { module: ConfigModule,
      providers: [p], exports: [CONFIG] }
  }
}
@Injectable()
class Db {
  constructor(@Inject(CONFIG) c: Config) {
    console.log('Db gets', c.dbUrl)
  }
}
const opts = {
  logger: false, abortOnError: false,
} as const
async function boot(config: DynamicModule) {
  @Module({ imports: [config], providers: [Db] })
  class AppModule {}
  const app = await NestFactory
    .createApplicationContext(AppModule, opts)
    .catch((e: Error) => console.log(e.message))
  if (app) await app.close()
}
const env: Record<string, string> = {} // no DB_URL
const raw = { dbUrl: env.DB_URL }
await boot(ConfigModule.forRoot(raw))
const check: Load = async () => {
  if (!env.DB_URL) throw new Error('DB_URL not set')
  return { dbUrl: env.DB_URL }
}
await boot(ConfigModule.forRootAsync(check))
env.DB_URL = 'pg://prod'
await boot(ConfigModule.forRootAsync(check))`

/**
 * A plate in the scene. focus: called or built now · held: listed, at rest · ok: resolved, the fix · cost: a bad value,
 * a failure · idle: not used. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** What the app module imports: the static calls. */
  calls: Plate[]
  /** The DynamicModule object Nest gets back. */
  module: Plate[]
  /** What happens at startup: instances, values, failures. */
  result: Plate[]
}

const OUT = ['Db gets undefined', 'DB_URL not set', 'Db gets pg://prod']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const root = (s: Plate['state']) => p('c-root', 'forRoot(raw)', s)
const async1 = (s: Plate['state']) => p('c-async', 'forRootAsync()', s)
const shape = (provider: Plate) => [
  p('m-module', 'ConfigModule', 'held'),
  provider,
  p('m-exports', 'exports CONFIG', 'held'),
]
const valuePlate = (s: Plate['state']) => p('m-value', 'CONFIG: value', s)
const factoryPlate = (s: Plate['state']) => p('m-factory', 'CONFIG: factory', s)
const dbBad = (alert = false) => p('r-db', 'dbUrl undefined', 'cost', alert)

export const steps: Step[] = [
  {
    title: 'A module with a static method',
    caption:
      'ConfigModule has an empty @Module({}). Its real contents come from a static method that takes options and returns a DynamicModule: a plain object Nest reads like module metadata.',
    line: 11,
    calls: [root('focus')],
    module: [],
    result: [],
    out: [],
  },
  {
    title: 'Providers built from the options',
    caption:
      'The returned object names the module, adds a provider holding the options under the CONFIG token, and exports it so the importing module can inject it.',
    line: 13,
    calls: [root('held')],
    module: shape(valuePlate('focus')),
    result: [],
    out: [],
  },
  {
    title: 'Import the call, not the class',
    caption:
      'AppModule imports whatever boot was given: the result of ConfigModule.forRoot(…). Each call can produce a differently configured copy of the same module.',
    line: 32,
    calls: [root('focus')],
    module: shape(valuePlate('held')),
    result: [],
    out: [],
  },
  {
    title: 'A missing variable type-checks',
    caption:
      'env is a Record<string, string>, so env.DB_URL has type string even though it is undefined. TypeScript is happy and forRoot gets { dbUrl: undefined }.',
    line: 40,
    calls: [root('focus')],
    module: shape(valuePlate('cost')),
    result: [],
    out: [],
  },
  {
    title: 'It starts anyway',
    caption:
      'useValue doesn’t look inside the value. Db gets the config, logs undefined and the app starts. The failure waits for the first request that touches the database, long after the deploy looked green.',
    line: 25,
    calls: [root('held')],
    module: shape(valuePlate('cost')),
    result: [dbBad(true)],
    out: upTo(1),
  },
  {
    title: 'A factory instead of a value',
    caption:
      'forRootAsync takes a function and registers it with useFactory. Nest awaits it during startup, before it builds anything that injects CONFIG, so the factory can load and check the config.',
    line: 17,
    calls: [root('idle'), async1('focus')],
    module: shape(factoryPlate('focus')),
    result: [dbBad()],
    out: upTo(1),
  },
  {
    title: 'Check while starting',
    caption: 'The factory here is check: if DB_URL is missing it throws instead of returning a config with a hole in it.',
    line: 43,
    calls: [root('idle'), async1('focus')],
    module: shape(factoryPlate('focus')),
    result: [dbBad()],
    out: upTo(1),
  },
  {
    title: 'Startup fails, loudly',
    caption:
      'The error stops startup: Db is never built and the app never listens. A deploy that waits for the app to start sees the failure at once, with the variable’s name in the message.',
    line: 46,
    calls: [root('idle'), async1('held')],
    module: shape(factoryPlate('cost')),
    result: [p('r-fail', 'DB_URL not set', 'cost', true)],
    out: upTo(2),
  },
  {
    title: 'Set, and it starts',
    caption: 'With DB_URL set, the same factory returns the config and Db gets a real URL.',
    line: 48,
    calls: [root('idle'), async1('held')],
    module: shape(factoryPlate('ok')),
    result: [p('r-db-ok', 'pg://prod', 'ok')],
    out: OUT,
  },
  {
    title: 'Which one to use',
    caption:
      'forRoot suits options you write in code. For anything read from the environment, a file or a secret store, use forRootAsync and validate inside it: @nestjs/config’s validate option does exactly this.',
    line: 16,
    calls: [root('held'), async1('ok')],
    module: shape(factoryPlate('ok')),
    result: [p('r-db-ok', 'pg://prod', 'ok')],
    out: OUT,
  },
]
