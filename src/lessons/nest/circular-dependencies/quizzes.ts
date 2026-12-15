/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Warm the order count at startup."
type Ref<T> = T
@Injectable()
class Users {
  total: number
  constructor(
    @Inject(forwardRef(() => Orders))
    readonly orders: Ref<Orders>,
  ) {
    this.total = this.orders.count()
  }
}

@Injectable()
class Orders {
  items = ['a', 'b']
  constructor(
    @Inject(forwardRef(() => Users))
    readonly users: Users,
  ) {}
  count() { return this.items.length }
}

@Module({ providers: [Users, Orders] })
class AppModule {}
try {
  await NestFactory
    .createApplicationContext(AppModule, opts)
} catch (e) {
  console.log((e as Error).message)
}`,
    answer: "Cannot read properties of undefined (reading 'length')",
  },
  {
    code: `type Ref<T> = T
@Injectable()
class Users {
  constructor(
    @Inject(forwardRef(() => Orders))
    readonly o: Ref<Orders>,
  ) { console.log('Users') }
}

@Injectable()
class Orders {
  constructor(
    @Inject(forwardRef(() => Users))
    readonly u: Users,
  ) { console.log('Orders') }
}

// Listed the other way round this time.
@Module({ providers: [Orders, Users] })
class AppModule {}
await NestFactory
  .createApplicationContext(AppModule, opts)`,
    answer: 'Orders · Users',
  },
  {
    code: `import 'reflect-metadata'

@Injectable()
class Users {
  constructor(readonly orders: unknown) {}
}
// What a CommonJS import cycle leaves behind:
// the class it imported was still undefined.
Reflect.defineMetadata('design:paramtypes',
  [undefined], Users)

@Module({ providers: [Users] })
class AppModule {}
try {
  await NestFactory
    .createApplicationContext(AppModule, opts)
} catch (e) {
  console.log((e as Error).message.split('\\n')[3])
}`,
    answer: '- The dependency at index [0] appears to be undefined at runtime',
  },
]
