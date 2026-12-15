/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked,
 * the Nest imports and `opts` added by the checker), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `import { tap } from 'rxjs'
// PR: "Count every request in one interceptor."
let counted = 0
class CountAll implements NestInterceptor {
  intercept(_c: unknown, next: CallHandler) {
    return next.handle().pipe(tap(() => counted++))
  }
}

@Controller()
@UseInterceptors(CountAll)
class Api {
  @Get('ok') ok() { return 'ok' }
  @Get('fail') fail() { throw new Error('boom') }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const path of ['ok', 'fail', 'fail'])
  await fetch(\`\${url}/\${path}\`)
console.log('requests: 3, counted:', counted)
await app.close()`,
    answer: 'requests: 3, counted: 1',
  },
  {
    code: `const log = (s: string) => console.log(s)
class Deny implements CanActivate {
  canActivate() { log('guard'); return false }
}
class Around implements NestInterceptor {
  intercept(_c: unknown, next: CallHandler) {
    log('interceptor')
    return next.handle()
  }
}

@Controller()
@UseGuards(Deny)
@UseInterceptors(Around)
class Api {
  @Get() get() { log('handler'); return 'hi' }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const r = await fetch(await app.getUrl())
log(String(r.status))
await app.close()`,
    answer: 'guard · 403',
  },
  {
    code: `const log = (s: string) => console.log(s)
class Around implements NestInterceptor {
  intercept(_c: unknown, next: CallHandler) {
    log('interceptor')
    return next.handle()
  }
}

@Controller('items')
@UseInterceptors(Around)
class Items {
  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    log('handler')
    return { id }
  }
}
@Module({ controllers: [Items] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
const r = await fetch(\`\${url}/items/abc\`)
log(String(r.status))
await app.close()`,
    answer: 'interceptor · 400',
  },
]
