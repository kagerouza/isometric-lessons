/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12 with
 * class-validator, type-checked, the Nest imports and `opts` added by the checker), three times with identical output.
 * Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `import { IsString } from 'class-validator'
// PR: "Users can change their email now."
class UpdateUser {
  @IsString() name: string
  email: string
}

@Controller('me')
class Me {
  @Put() update(@Body() dto: UpdateUser) {
    return dto // saved as is
  }
}
@Module({ controllers: [Me] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
app.useGlobalPipes(new ValidationPipe({
  whitelist: true, forbidNonWhitelisted: false,
}))
await app.listen(0, '127.0.0.1')
const r = await fetch(await app.getUrl() + '/me', {
  method: 'PUT',
  headers: { 'content-type': 'application/json' },
  body: '{"name":"ana","email":"a@x.io"}',
})
console.log(await r.text())
await app.close()`,
    answer: '{"name":"ana"}',
  },
  {
    code: `@Controller('items')
class Items {
  @Get('a/:id') a(@Param('id') id: number) {
    return typeof id
  }
  @Get('b/:id')
  b(@Param('id', ParseIntPipe) id: number) {
    return typeof id
  }
}
@Module({ controllers: [Items] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const path of ['a', 'b']) {
  const r = await fetch(\`\${url}/items/\${path}/42\`)
  console.log(await r.text())
}
await app.close()`,
    answer: 'string · number',
  },
  {
    code: `import { IsString } from 'class-validator'
class CreateUser {
  @IsString() name: string
}

@Controller('users')
class Users {
  @Post() create(@Body() dto: CreateUser) {
    return String(dto instanceof CreateUser)
  }
}
@Module({ controllers: [Users] })
class AppModule {}

for (const transform of [false, true]) {
  const app = await NestFactory
    .create(AppModule, opts)
  app.useGlobalPipes(
    new ValidationPipe({ transform }))
  await app.listen(0, '127.0.0.1')
  const url = (await app.getUrl()) + '/users'
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{"name":"ana"}',
  })
  console.log(await r.text())
  await app.close()
}`,
    answer: 'false · true',
  },
]
