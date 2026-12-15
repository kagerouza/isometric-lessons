/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12 and
 * @nestjs/testing, type-checked; the checker adds the usual Nest imports and `opts`), three times with identical output.
 * Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import { Test } from '@nestjs/testing'

@Injectable()
class Payments {
  charge() {
    console.log('REAL charge')
    return 'ch_real'
  }
}

@Injectable()
class Checkout {
  constructor(
    @Inject('PAY') private pay: Payments) {}
  buy() { return this.pay.charge() }
}

// PR: "Test checkout without touching Stripe."
const mod = await Test.createTestingModule({
  providers: [Checkout,
    { provide: 'PAY', useClass: Payments }],
})
  .overrideProvider(Payments)
  .useValue({ charge: () => 'ch_fake' })
  .compile()
console.log('got:', mod.get(Checkout).buy())`,
    answer: 'REAL charge · got: ch_real',
  },
  {
    code: `import { Test } from '@nestjs/testing'

@Injectable()
class Db {
  onModuleInit() { console.log('connect') }
  onModuleDestroy() { console.log('disconnect') }
}

const mod = await Test.createTestingModule({
  providers: [Db],
}).compile()
console.log('compiled')
await mod.init()
console.log('init done')
await mod.close()`,
    answer: 'compiled · connect · init done · disconnect',
  },
  {
    code: `import { Test } from '@nestjs/testing'

@Injectable()
class Clock { now() { return 'real time' } }

@Injectable()
class Greeter {
  constructor(private clock: Clock) {}
  hi() { return \`hi at \${this.clock.now()}\` }
}

const fake = { now: () => '09:00' }
const mod = await Test.createTestingModule({
  providers: [Greeter, Clock],
})
  .overrideProvider(Clock).useValue(fake)
  .compile()

console.log(mod.get(Greeter).hi())
fake.now = () => '17:00'
console.log(mod.get(Greeter).hi())
console.log(mod.get(Clock) === fake)`,
    answer: 'hi at 09:00 · hi at 17:00 · true',
  },
]
