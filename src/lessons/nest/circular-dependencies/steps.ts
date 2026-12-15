import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 (`node scripts/check-nest-lesson.mjs src/lessons/nest/circular-dependencies`): type-checked,
 * compiled with decorator metadata as Nest's CLI does, run as an ES module. Output copied verbatim; identical over three
 * runs. Both halves of each cycle live in one file; the article explains what two files that import each other do.
 */
export const code = `import { Inject, Injectable, Module, forwardRef }
  from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

// A needs B and B needs A.
try {
  @Injectable()
  class A { constructor(readonly b: B) {} }
  @Injectable()
  class B { constructor(readonly a: A) {} }
} catch (e) {
  console.log(String(e))
}

// Nest's fix: forwardRef on both sides.
type Ref<T> = T
@Injectable()
class Users {
  constructor(
    @Inject(forwardRef(() => Orders))
    readonly orders: Ref<Orders>,
  ) {
    console.log('Users sees', this.orders.name)
  }
}

@Injectable()
class Orders {
  name = 'orders'
  constructor(
    @Inject(forwardRef(() => Users))
    readonly users: Users,
  ) {
    console.log('Orders sees', typeof this.users)
  }
}

@Module({ providers: [Users, Orders] })
class AppModule {}
const app = await NestFactory
  .createApplicationContext(AppModule, {
    logger: false,
  })
console.log('later:', app.get(Users).orders.name)
await app.close()`

/**
 * A plate in the scene. focus: being decorated or built now · held: declared, at rest · ok: resolved, fully built ·
 * cost: read too early, half-built · idle: deferred, harmless. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The classes and what each needs. */
  classes: Plate[]
  /** What runs when a class is decorated: the metadata, the tokens. */
  decorate: Plate[]
  /** Instances Nest has made, and what a constructor saw. */
  instances: Plate[]
}

const OUT = ["ReferenceError: Cannot access 'B' before initialization", 'Users sees undefined', 'Orders sees object', 'later: orders']
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const ab = (s: Plate['state'] = 'held') => [p('c-a', 'A ← B', s), p('c-b', 'B ← A', 'held')]
const uo = (focus = '') =>
  [p('c-users', 'Users ← Orders', 'held'), p('c-orders', 'Orders ← Users', 'held')].map((x) =>
    x.id === focus ? { ...x, state: 'focus' as const } : x,
  )
const refs = (both: boolean) => [
  p('d-fwd-o', '() => Orders', 'ok'),
  p('d-meta', 'meta: Object', 'idle'),
  ...(both ? [p('d-fwd-u', '() => Users', 'ok')] : []),
]
const shells = [p('x-users', 'Users: shell', 'held'), p('x-orders', 'Orders: shell', 'held')]

export const steps: Step[] = [
  {
    title: 'Decorating reads the type',
    caption:
      'A needs a B. When A’s decorator runs, the compiled code stores design:paramtypes, which means reading the value B right now. But B is declared on the next lines.',
    line: 8,
    classes: ab('focus'),
    decorate: [p('d-reads-b', 'read B now', 'focus')],
    instances: [],
    out: [],
  },
  {
    title: 'Too early',
    caption:
      'B doesn’t exist yet, so JavaScript throws before Nest ever runs. Two files that import each other hit the same wall: one of them is still loading when the other reads it.',
    line: 12,
    classes: ab(),
    decorate: [p('d-reads-b', 'B not defined', 'cost', true)],
    instances: [],
    out: upTo(1),
  },
  {
    title: 'A function instead of a value',
    caption:
      'forwardRef(() => Orders) passes Nest a function. Nothing reads Orders until Nest calls that function, at startup, when every class has long been defined.',
    line: 20,
    classes: uo('c-users'),
    decorate: refs(false).slice(0, 1),
    instances: [],
    out: upTo(1),
  },
  {
    title: 'Hide the type from the metadata',
    caption:
      'The parameter’s type would still be read for design:paramtypes. Ref<Orders> is a type alias, so the compiler stores Object instead, which @Inject overrides. Nest’s docs call this wrapper WrapperType.',
    line: 21,
    classes: uo('c-users'),
    decorate: refs(false),
    instances: [],
    out: upTo(1),
  },
  {
    title: 'forwardRef on both sides',
    caption:
      'Orders points back at Users with its own forwardRef. Users is already defined here, but Nest’s docs ask for it on both sides of a cycle, so neither depends on which file loads first.',
    line: 31,
    classes: uo('c-orders'),
    decorate: refs(true),
    instances: [],
    out: upTo(1),
  },
  {
    title: 'Neither can be built first',
    caption:
      'Users needs a finished Orders and Orders needs a finished Users. Nest’s way out: create both objects empty first, with the right prototype, then run each constructor with the other’s empty object.',
    line: 40,
    classes: uo(),
    decorate: refs(true),
    instances: shells,
    out: upTo(1),
  },
  {
    title: 'A half-built object',
    caption:
      'Users’ constructor runs first and gets the Orders object, but Orders’ constructor hasn’t run, so its fields aren’t set: name is undefined. Calling a method on it here could fail.',
    line: 23,
    classes: uo('c-users'),
    decorate: refs(true),
    instances: [p('x-users', 'Users: built', 'focus'), p('x-orders', 'Orders: shell', 'cost'), p('x-name', 'name: undefined', 'cost', true)],
    out: upTo(2),
  },
  {
    title: 'Then the other side',
    caption: 'Orders’ constructor runs next. It gets Users, which by now is fully built.',
    line: 34,
    classes: uo('c-orders'),
    decorate: refs(true),
    instances: [p('x-users', 'Users: built', 'ok'), p('x-orders', 'Orders: built', 'focus')],
    out: upTo(3),
  },
  {
    title: 'Fine afterwards',
    caption:
      'Once startup is over, both objects are complete and the same Orders now has its name. The bug only lives inside constructors, which is exactly where it is hardest to see.',
    line: 44,
    classes: uo(),
    decorate: refs(true),
    instances: [p('x-users', 'Users: built', 'ok'), p('x-orders', 'Orders: built', 'ok'), p('x-name', 'name: orders', 'ok')],
    out: OUT,
  },
  {
    title: 'Better: break the cycle',
    caption:
      'forwardRef is a patch. Usually the two services share one piece of logic: move it into a third provider that both inject, and the graph has no loop to work around.',
    line: 15,
    classes: uo(),
    decorate: refs(true).map((x) => ({ ...x, state: 'idle' as const })),
    instances: [p('x-users', 'Users: built', 'ok'), p('x-orders', 'Orders: built', 'ok'), p('x-name', 'name: orders', 'ok')],
    out: OUT,
  },
]
