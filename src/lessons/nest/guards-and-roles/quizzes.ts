/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked,
 * the Nest imports and `opts` added by the checker), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Only admins can delete invoices."
const Roles = (...r: string[]) =>
  SetMetadata('roles', r)

@Injectable()
class RolesGuard implements CanActivate {
  constructor(private meta: Reflector) {}
  canActivate(c: ExecutionContext) {
    const need = this.meta
      .get<string[]>('roles', c.getClass())
    const h = c.switchToHttp().getRequest().headers
    return !need || need.includes(h['x-role'])
  }
}

@Controller('invoices')
@UseGuards(RolesGuard)
class Invoices {
  @Delete(':id') @Roles('admin')
  remove() { return 'deleted' }
}
@Module({ controllers: [Invoices] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = (await app.getUrl()) + '/invoices/7'
const r = await fetch(url, {
  method: 'DELETE', headers: { 'x-role': 'user' },
})
console.log('user:', r.status, await r.text())
await app.close()`,
    answer: 'user: 200 deleted',
  },
  {
    code: `const Roles = (...r: string[]) =>
  SetMetadata('roles', r)

@Injectable()
class RolesGuard implements CanActivate {
  constructor(private meta: Reflector) {}
  canActivate(c: ExecutionContext) {
    const need = this.meta
      .getAllAndOverride<string[]>('roles',
        [c.getHandler(), c.getClass()])
    const h = c.switchToHttp().getRequest().headers
    return !need || need.includes(h['x-role'])
  }
}

@Controller()
@UseGuards(RolesGuard)
@Roles('admin')
class Api {
  @Get('me') @Roles('user') me() { return 'me' }
  @Get('report') report() { return 'report' }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const path of ['/me', '/report']) {
  const headers = { 'x-role': 'user' }
  const r = await fetch(url + path, { headers })
  console.log(\`\${path}: \${r.status}\`)
}
await app.close()`,
    answer: '/me: 200 · /report: 403',
  },
  {
    code: `class No implements CanActivate {
  canActivate() { return false }
}
class Who implements CanActivate {
  canActivate(): boolean {
    throw new UnauthorizedException()
  }
}

@Controller()
class Api {
  @Get('a') @UseGuards(No) a() { return 'a' }
  @Get('b') @UseGuards(Who) b() { return 'b' }
}
@Module({ controllers: [Api] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (const path of ['/a', '/b']) {
  const r = await fetch(url + path)
  const body = await r.json()
  console.log(r.status, body.message)
}
await app.close()`,
    answer: '403 Forbidden resource · 401 Unauthorized',
  },
]
