/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12 and rxjs,
 * type-checked, the Nest imports and `opts` added by the checker), three times with identical output. Answers are the
 * printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import { of, tap } from 'rxjs'
// PR: "Cache GET responses for speed."
const cache = new Map<string, unknown>()
class CacheIt implements NestInterceptor {
  intercept(c: ExecutionContext, h: CallHandler) {
    const key = c.switchToHttp().getRequest().url
    if (cache.has(key)) return of(cache.get(key))
    return h.handle()
      .pipe(tap((v) => cache.set(key, v)))
  }
}

@Controller()
@UseInterceptors(CacheIt)
class Api {
  @Get('me') me(@Headers('x-user') user: string) {
    return \`profile of \${user}\`
  }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const user of ['ana', 'ben']) {
  const headers = { 'x-user': user }
  const r = await fetch(url + '/me', { headers })
  console.log(\`\${user} sees: \${await r.text()}\`)
}
await app.close()`,
    answer: 'ana sees: profile of ana · ben sees: profile of ana',
  },
  {
    code: `import { map } from 'rxjs'
class Wrap implements NestInterceptor {
  intercept(_c: unknown, next: CallHandler) {
    return next.handle()
      .pipe(map((data) => ({ data })))
  }
}

@Controller()
@UseInterceptors(Wrap)
class Api {
  @Get('ok') ok() { return 'hi' }
  @Get('gone') gone() {
    throw new NotFoundException()
  }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const path of ['/ok', '/gone']) {
  const r = await fetch(url + path)
  const body = await r.json()
  console.log(Object.keys(body).join(','))
}
await app.close()`,
    answer: 'data · message,statusCode',
  },
  {
    code: `import { timeout } from 'rxjs'
import { setTimeout as wait } from 'timers/promises'
class Limit implements NestInterceptor {
  intercept(_c: unknown, next: CallHandler) {
    return next.handle().pipe(timeout(20))
  }
}

@Controller()
@UseInterceptors(Limit)
class Api {
  @Get('slow') async slow() {
    await wait(50)
    return 'late'
  }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const r = await fetch(await app.getUrl() + '/slow')
console.log(r.status)
await wait(60)
await app.close()`,
    answer: '500',
  },
]
