/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked,
 * a real HTTP server on 127.0.0.1), three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Audit logs now carry the request id."
let audits = 0

@Injectable({ scope: Scope.REQUEST })
class RequestId { id = Math.random() }

@Injectable()
class Audit {
  constructor(readonly r: RequestId) { audits++ }
}

@Controller('a')
class A { constructor(readonly au: Audit) {}
  @Get() get() { return 'a' } }

@Controller('b')
class B { constructor(readonly au: Audit) {}
  @Get() get() { return 'b' } }

@Module({ providers: [RequestId, Audit],
  controllers: [A, B] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const p of ['/a', '/b', '/a', '/b'])
  await fetch(url + p)
console.log('Audit built:', audits)
await app.close()`,
    answer: 'Audit built: 4',
  },
  {
    code: `let n = 0
@Injectable({ scope: Scope.TRANSIENT })
class Helper { id = ++n }

@Injectable()
class A { constructor(readonly h: Helper) {} }
@Injectable()
class B { constructor(readonly h: Helper) {} }

@Module({ providers: [Helper, A, B] })
class AppModule {}

const app = await NestFactory
  .createApplicationContext(AppModule, opts)
console.log(app.get(A).h === app.get(B).h, n)`,
    answer: 'false 2',
  },
  {
    code: `@Injectable({ scope: Scope.REQUEST })
class Tenant {}

@Module({ providers: [Tenant] })
class AppModule {}

const app = await NestFactory
  .createApplicationContext(AppModule, opts)
try {
  app.get(Tenant)
} catch (e) {
  console.log((e as Error).message.split('.')[0])
}`,
    answer: 'Tenant is marked as a scoped provider',
  },
]
