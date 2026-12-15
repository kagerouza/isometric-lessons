/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked;
 * the checker adds the usual Nest imports and `opts`), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Close the pool when the module is
// destroyed."
@Injectable()
class Db implements OnModuleDestroy {
  open = true
  query() {
    if (!this.open) throw new Error('closed')
    return 'rows'
  }
  onModuleDestroy() { this.open = false }
}

let entered!: () => void, release!: () => void
const inside = new Promise<void>(r => (entered = r))
const gate = new Promise<void>(r => (release = r))

@Controller()
class Report {
  constructor(private db: Db) {}
  @Get() async run() {
    entered()
    await gate // a slow report, still running
    return this.db.query()
  }
}

@Module({ controllers: [Report], providers: [Db] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const res = fetch(await app.getUrl())
await inside
const closing = app.close() // the deploy stops it
await new Promise((r) => setTimeout(r, 50))
release()
console.log('status:', (await res).status)
await closing`,
    answer: 'status: 500',
  },
  {
    code: `@Injectable()
class Cache {
  constructor() { console.log('Cache ctor') }
  onModuleInit() { console.log('Cache init') }
}

@Injectable()
class Api {
  constructor(readonly c: Cache) {
    console.log('Api ctor')
  }
  onModuleInit() { console.log('Api init') }
}

@Module({ providers: [Api, Cache] })
class AppModule {}

const app = await NestFactory
  .createApplicationContext(AppModule, opts)
await app.close()`,
    answer: 'Cache ctor · Api ctor · Cache init · Api init',
  },
  {
    code: `@Injectable()
class Db {
  onModuleDestroy() { console.log('destroy') }
  onApplicationShutdown(signal?: string) {
    console.log('shutdown', signal)
  }
}

@Module({ providers: [Db] })
class AppModule {}

const app = await NestFactory
  .createApplicationContext(AppModule, opts)
// no enableShutdownHooks()
await app.close()
console.log('closed')`,
    answer: 'destroy · shutdown undefined · closed',
  },
]
