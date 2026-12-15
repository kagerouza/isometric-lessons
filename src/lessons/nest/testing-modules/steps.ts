import type { BaseStep } from '../../../components/LessonPlayer'

/*
 * Run with real NestJS 12 and @nestjs/testing (`node scripts/check-nest-lesson.mjs src/lessons/nest/testing-modules`):
 * type-checked, compiled with decorator metadata as Nest's CLI does. Output copied verbatim; identical over three runs.
 * Payments and Mailer stand in for network clients: they print "REAL …" instead of calling anything. The tests are plain
 * node:assert calls with console lines, not a test runner, so the output shows what each one did.
 */
export const code = `import { Injectable } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import assert from 'node:assert/strict'

// Stand-ins for the network: they print instead.
@Injectable()
class Payments {
  charge(cents: number) {
    console.log(\`  REAL charge \${cents}\`)
    return 'ch_real'
  }
}
@Injectable()
class Mailer {
  send(to: string) {
    console.log(\`  REAL mail to \${to}\`)
  }
}

@Injectable()
class Checkout {
  constructor(private pay: Payments,
    private mail: Mailer) {}
  buy(cents: number) {
    const id = this.pay.charge(cents)
    this.mail.send('ana')
    return id
  }
}

const fakePay = { charge: () => 'ch_fake' }

console.log('test 1: Payments overridden')
const one = await Test.createTestingModule({
  providers: [Checkout, Payments, Mailer],
})
  .overrideProvider(Payments).useValue(fakePay)
  .compile()
assert.equal(one.get(Checkout).buy(500), 'ch_fake')
console.log('  passed')

console.log('test 2: Mailer not listed')
const two = Test.createTestingModule({
  providers: [Checkout, Payments],
})
await two.compile().catch((e: Error) =>
  console.log(' ', e.message.split('. ')[0]))`

/**
 * A plate in the scene. focus: being built or called now · held: listed, at rest · ok: replaced, passed, the fix ·
 * cost: the real thing reached, missing, thrown · idle: not used. `alert` rings it.
 */
export interface Plate {
  id: string
  label: string
  state: 'focus' | 'held' | 'ok' | 'cost' | 'idle'
  alert?: boolean
}

export interface Step extends BaseStep {
  /** The providers the test module lists. */
  left: Plate[]
  /** The injector: overrides and what it builds. */
  mid: Plate[]
  /** What Checkout received and what it reached. */
  right: Plate[]
  labels: [string, string, string]
}

const OUT = [
  'test 1: Payments overridden',
  '  REAL mail to ana',
  '  passed',
  'test 2: Mailer not listed',
  "  Nest can't resolve dependencies of the Checkout (Payments, ?)",
]
const upTo = (n: number) => OUT.slice(0, n)

const p = (id: string, label: string, state: Plate['state'], alert = false): Plate => ({ id, label, state, alert })
const L: Step['labels'] = ['providers listed', 'test injector', 'what Checkout got']
const listed = (mail: Plate['state'] | null, focus = false) => [
  p('l-checkout', 'Checkout', focus ? 'focus' : 'held'),
  p('l-pay', 'Payments', 'held'),
  ...(mail ? [p('l-mail', 'Mailer', mail)] : []),
]
const override = (s: Plate['state']) => p('m-over', 'Payments→fake', s)
const gotPay = (s: Plate['state']) => p('r-pay', 'pay: fakePay', s)
const gotMail = (s: Plate['state'], alert = false) => p('r-mail', 'mail: Mailer', s, alert)

export const steps: Step[] = [
  {
    title: 'Two dependencies that leave the process',
    caption:
      'Checkout takes Payments and Mailer through its constructor. In production both talk to the network; here they print REAL so you can see when the real one is reached.',
    line: 22,
    left: [],
    mid: [],
    right: [],
    labels: L,
    out: [],
  },
  {
    title: 'A module just for the test',
    caption:
      'Test.createTestingModule takes the same metadata as @Module. It lists all three providers, so the injector can build Checkout exactly as the app would.',
    line: 35,
    left: listed('held'),
    mid: [],
    right: [],
    labels: L,
    out: upTo(1),
  },
  {
    title: 'Override one provider',
    caption:
      'overrideProvider(Payments).useValue(fakePay) says: wherever Payments is asked for, hand out this object instead. Checkout’s code doesn’t change; only what the injector gives it.',
    line: 37,
    left: listed('held'),
    mid: [override('focus')],
    right: [],
    labels: L,
    out: upTo(1),
  },
  {
    title: 'compile() builds the graph',
    caption:
      'compile() resolves the graph like NestFactory does. Checkout gets fakePay for Payments, and for Mailer, which nobody overrode, the real class.',
    line: 38,
    left: listed('held', true),
    mid: [override('ok'), p('m-build', 'new Checkout', 'focus')],
    right: [gotPay('ok'), gotMail('held')],
    labels: L,
    out: upTo(1),
  },
  {
    title: 'The fake answers',
    caption: 'buy(500) calls charge on the fake. It returns ch_fake and prints nothing: no money moved.',
    line: 25,
    left: listed('held'),
    mid: [override('ok')],
    right: [gotPay('focus'), gotMail('held')],
    labels: L,
    out: upTo(1),
  },
  {
    title: 'The forgotten one is real',
    caption:
      'Then Mailer.send runs, and it is the real class: REAL mail to ana. A test that forgets one dependency still calls the real thing, quietly, on every run.',
    line: 26,
    left: listed('held'),
    mid: [override('ok')],
    right: [gotPay('ok'), gotMail('cost', true)],
    labels: L,
    out: upTo(2),
  },
  {
    title: 'Green anyway',
    caption:
      'The assertion only checks the return value, so the test passes. Nothing in a passing test tells you an email went out. Override every provider that leaves the process.',
    line: 39,
    left: listed('held'),
    mid: [override('ok')],
    right: [gotPay('ok'), gotMail('cost', true)],
    labels: L,
    out: upTo(3),
  },
  {
    title: 'A provider left out',
    caption: 'The second test lists only Checkout and Payments. Mailer is in neither providers nor an imported module.',
    line: 44,
    left: listed(null),
    mid: [],
    right: [],
    labels: L,
    out: upTo(4),
  },
  {
    title: 'compile() refuses',
    caption:
      'compile() fails before any test code runs: it can’t resolve Checkout’s dependencies, and the ? marks index 1, Mailer. A missing provider is a loud error; a provider you forgot to override is silent.',
    line: 47,
    left: listed(null),
    mid: [p('m-build', 'new Checkout', 'cost', true)],
    right: [gotPay('idle'), p('r-mail', 'mail: ?', 'cost')],
    labels: L,
    out: OUT,
  },
]
