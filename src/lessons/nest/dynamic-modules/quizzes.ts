/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked,
 * a real HTTP server on 127.0.0.1), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Read the payment key from the environment."
const env: Record<string, string> = {} // not set

@Module({})
class KeyModule {
  static forRoot(): DynamicModule {
    const key = env.PAY_KEY
    const p = { provide: 'KEY', useValue: key }
    return { module: KeyModule,
      providers: [p], exports: ['KEY'] }
  }
}

@Controller('pay')
class Pay {
  constructor(@Inject('KEY') readonly k: string) {}
  @Get() go() { return this.k.slice(0, 3) }
}

@Module({ imports: [KeyModule.forRoot()],
  controllers: [Pay] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
console.log('started')
const r = await fetch((await app.getUrl()) + '/pay')
console.log(r.status)
await app.close()`,
    answer: 'started · 500',
  },
  {
    code: `@Module({})
class Tag {
  static forRoot(t: string): DynamicModule {
    const p = { provide: 'TAG', useValue: t }
    return { module: Tag,
      providers: [p], exports: ['TAG'] }
  }
}

@Injectable()
class A {
  constructor(@Inject('TAG') readonly t: string) {}
}
@Injectable()
class B {
  constructor(@Inject('TAG') readonly t: string) {}
}

@Module({ imports: [Tag.forRoot('a')],
  providers: [A], exports: [A] })
class AModule {}
@Module({ imports: [Tag.forRoot('b')],
  providers: [B], exports: [B] })
class BModule {}

@Module({ imports: [AModule, BModule] })
class AppModule {}
const app = await NestFactory
  .createApplicationContext(AppModule, opts)
console.log(app.get(A).t, app.get(B).t)`,
    answer: 'a b',
  },
  {
    code: `@Injectable()
class Secrets {
  get(k: string) { return 'fake-' + k }
}

@Module({})
class DbModule {
  static forRootAsync(): DynamicModule {
    return {
      module: DbModule,
      providers: [{
        provide: 'DB_URL',
        inject: [Secrets],
        useFactory: (s: Secrets) => s.get('db'),
      }],
    }
  }
}

@Module({
  imports: [DbModule.forRootAsync()],
  providers: [Secrets],
})
class AppModule {}
try {
  await NestFactory
    .createApplicationContext(AppModule, opts)
} catch (e) {
  console.log((e as Error).message.split('.')[0])
}`,
    answer: "Nest can't resolve dependencies of the DB_URL (?)",
  },
]
