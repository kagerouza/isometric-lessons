import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/lifecycle-and-shutdown`): type-checked,
 * compiled with decorator metadata as Nest's CLI does. Output copied verbatim; identical over three runs.
 * Signals: Node on Windows never runs a SIGTERM handler, so the sample delivers the orchestrator's signal with
 * process.emit('SIGTERM', 'SIGTERM'), which runs the real handler Nest registered. On Linux it arrives from the
 * orchestrator (docker stop, Kubernetes). useProcessExit: true makes Nest end with process.exit(0) instead of
 * re-raising the signal, whose exit code differs between Windows and Linux.
 */
export const code = `import { Injectable, Module } from '@nestjs/common'
import type { OnModuleInit, OnApplicationShutdown }
  from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

const log = (s: string) => console.log(s)

@Injectable()
class Db
  implements OnModuleInit, OnApplicationShutdown {
  constructor() { log('constructor') }
  onModuleInit() { log('onModuleInit: connect') }
  onApplicationBootstrap() {
    log('onApplicationBootstrap')
  }
  onModuleDestroy() { log('onModuleDestroy') }
  beforeApplicationShutdown(signal?: string) {
    log(\`beforeApplicationShutdown \${signal}\`)
  }
  onApplicationShutdown(signal?: string) {
    log(\`onApplicationShutdown \${signal}: closed\`)
  }
}

@Module({ providers: [Db] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, { logger: false })
log('created')
await app.listen(0, '127.0.0.1')
log('listening')

const count = () => process.listenerCount('SIGTERM')
log(\`SIGTERM listeners: \${count()}\`)

app.enableShutdownHooks(['SIGTERM'],
  { useProcessExit: true })
log(\`SIGTERM listeners: \${count()}\`)

// The orchestrator stops the container:
process.emit('SIGTERM', 'SIGTERM')
log('signal delivered')`

/**
 * A plate in the scene. focus: running now · held: waiting, registered, at rest · ok: done, open, closed cleanly ·
 * cost: skipped, killed, never closed · idle: not yet, gone. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The process: signal listeners and the signal itself. */
  left: Plate[]
  /** Nest's lifecycle hooks, in the order they run. */
  mid: Plate[]
  /** What the app holds: the server and the pool. */
  right: Plate[]
  labels: [string, string, string]
}

const OUT = [
  'constructor',
  'created',
  'onModuleInit: connect',
  'onApplicationBootstrap',
  'listening',
  'SIGTERM listeners: 0',
  'SIGTERM listeners: 1',
  'signal delivered',
  'onModuleDestroy',
  'beforeApplicationShutdown SIGTERM',
  'onApplicationShutdown SIGTERM: closed',
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const L: Step['labels'] = ['process', 'lifecycle hooks', 'what the app holds']
const startHooks = (init: Plate['state'], boot: Plate['state']) => [p('h-init', 'onModuleInit', init), p('h-boot', 'onAppBootstrap', boot)]
const stopHooks = (destroy: Plate['state'], before: Plate['state'], shut: Plate['state']) => [
  p('h-destroy', 'onModuleDestroy', destroy),
  p('h-before', 'beforeShutdown', before),
  p('h-shut', 'onAppShutdown', shut),
]
const pool = (s: Plate['state'], label = 'pool: open') => p('a-pool', label, s)
const server = (s: Plate['state'], label = 'server: up') => p('a-server', label, s)
const listeners = (n: number, s: Plate['state'], alert = false) => p('x-listen', `listeners: ${n}`, s, alert)

export const steps: Step[] = [
  {
    title: 'Built, not started',
    caption:
      'NestFactory.create builds every provider, so the constructor runs. No hook has run yet: the app is wired but not initialised, and nothing is connected.',
    line: 29,
    left: [],
    mid: startHooks('idle', 'idle'),
    right: [p('a-db', 'Db instance', 'ok')],
    labels: L,
    out: upTo(2),
  },
  {
    title: 'onModuleInit: connect here',
    caption:
      'listen() first initialises the app. Every provider’s onModuleInit runs, and Nest awaits it if it returns a promise. This is the place to open a pool or warm a cache, not the constructor.',
    line: 12,
    left: [],
    mid: startHooks('focus', 'idle'),
    right: [pool('focus')],
    labels: L,
    out: upTo(3),
  },
  {
    title: 'Bootstrap, then listen',
    caption:
      'Once every module is initialised, onApplicationBootstrap runs, and only then does the HTTP server start listening. No request can reach a provider whose init hasn’t finished.',
    line: 31,
    left: [],
    mid: startHooks('ok', 'focus'),
    right: [pool('ok'), server('focus')],
    labels: L,
    out: upTo(5),
  },
  {
    title: 'Nobody is listening for SIGTERM',
    caption:
      'By default Nest registers no signal handlers. On Linux a SIGTERM with no listener ends the process on the spot: no hook runs, the pool is never closed, requests in flight are cut off.',
    line: 35,
    left: [listeners(0, 'cost', true)],
    mid: stopHooks('idle', 'idle', 'idle'),
    right: [pool('ok'), server('ok')],
    labels: L,
    out: upTo(6),
  },
  {
    title: 'enableShutdownHooks',
    caption:
      'enableShutdownHooks adds a SIGTERM listener. useProcessExit: true makes Nest finish with process.exit(0); without it, Nest re-raises the signal after the hooks, which exits with 143 on Linux.',
    line: 37,
    left: [listeners(1, 'ok')],
    mid: stopHooks('held', 'held', 'held'),
    right: [pool('ok'), server('ok')],
    labels: L,
    out: upTo(7),
  },
  {
    title: 'The signal arrives',
    caption:
      'The orchestrator sends SIGTERM (here delivered with process.emit, see the trap below). Nest’s handler is async, so the line after the emit prints first and the shutdown starts right after it.',
    line: 42,
    left: [listeners(1, 'ok'), p('x-sig', 'SIGTERM', 'focus')],
    mid: stopHooks('held', 'held', 'held'),
    right: [pool('ok'), server('ok')],
    labels: L,
    out: upTo(8),
  },
  {
    title: 'onModuleDestroy',
    caption: 'First every provider’s onModuleDestroy runs. It gets no signal name: it runs the same on app.close().',
    line: 16,
    left: [listeners(1, 'ok'), p('x-sig', 'SIGTERM', 'held')],
    mid: stopHooks('focus', 'held', 'held'),
    right: [pool('ok'), server('ok')],
    labels: L,
    out: upTo(9),
  },
  {
    title: 'beforeApplicationShutdown, then the server closes',
    caption:
      'beforeApplicationShutdown gets the signal. Right after it Nest closes the HTTP server, which stops new connections and waits for requests still running. The pool must stay open for them.',
    line: 17,
    left: [listeners(1, 'ok'), p('x-sig', 'SIGTERM', 'held')],
    mid: stopHooks('ok', 'focus', 'held'),
    right: [pool('ok'), server('focus', 'server: closing')],
    labels: L,
    out: upTo(10),
  },
  {
    title: 'onApplicationShutdown: close the pool',
    caption:
      'Only when the server is closed does onApplicationShutdown run. Nothing can need the database any more, so this is where the pool is closed.',
    line: 20,
    left: [listeners(1, 'ok'), p('x-sig', 'SIGTERM', 'held')],
    mid: stopHooks('ok', 'ok', 'focus'),
    right: [pool('ok', 'pool: closed'), server('idle', 'server: closed')],
    labels: L,
    out: OUT,
  },
  {
    title: 'A clean exit',
    caption:
      'Every hook ran in order and the process exits with code 0. Startup opened things in onModuleInit; shutdown closed them in onApplicationShutdown, after the last request.',
    line: 38,
    left: [p('x-exit', 'exit(0)', 'ok')],
    mid: stopHooks('ok', 'ok', 'ok'),
    right: [pool('ok', 'pool: closed'), server('idle', 'server: closed')],
    labels: L,
    out: OUT,
  },
]
