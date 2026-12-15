/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked,
 * the Nest imports and `opts` added by the checker), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Every error now returns { ok: false }."
@Catch(HttpException)
class Uniform implements ExceptionFilter {
  catch(e: HttpException, host: ArgumentsHost) {
    host.switchToHttp().getResponse()
      .status(e.getStatus()).json({ ok: false })
  }
}

@Controller()
class Api {
  @Get('gone') gone() {
    throw new NotFoundException()
  }
  @Get('bug') bug() {
    return JSON.parse('') // a bug
  }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
app.useGlobalFilters(new Uniform())
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const path of ['/gone', '/bug']) {
  const r = await fetch(url + path)
  console.log(r.status, await r.text())
}
await app.close()`,
    answer: '404 {"ok":false} · 500 {"statusCode":500,"message":"Internal server error"}',
  },
  {
    code: `@Catch()
class All implements ExceptionFilter {
  catch(_e: unknown, host: ArgumentsHost) {
    host.switchToHttp().getResponse()
      .status(500).send('All')
  }
}
@Catch(NotFoundException)
class Missing implements ExceptionFilter {
  catch(_e: unknown, host: ArgumentsHost) {
    host.switchToHttp().getResponse()
      .status(404).send('Missing')
  }
}

@Controller()
class Api {
  @Get('gone') gone() {
    throw new NotFoundException()
  }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
app.useGlobalFilters(new Missing(), new All())
await app.listen(0, '127.0.0.1')
const r = await fetch(await app.getUrl() + '/gone')
console.log(r.status, await r.text())
await app.close()`,
    answer: '500 All',
  },
  {
    code: `@Catch()
class AppWide implements ExceptionFilter {
  catch(_e: unknown, host: ArgumentsHost) {
    host.switchToHttp().getResponse()
      .status(500).send('global')
  }
}
@Catch(HttpException)
class Local implements ExceptionFilter {
  catch(e: HttpException, host: ArgumentsHost) {
    host.switchToHttp().getResponse()
      .status(e.getStatus()).send('local')
  }
}

@Controller()
@UseFilters(Local)
class Api {
  @Get('gone') gone() {
    throw new NotFoundException()
  }
  @Get('bug') bug() { throw new Error('bug') }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
app.useGlobalFilters(new AppWide())
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const path of ['/gone', '/bug']) {
  const r = await fetch(url + path)
  console.log(r.status, await r.text())
}
await app.close()`,
    answer: '404 local · 500 global',
  },
]
