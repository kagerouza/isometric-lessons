/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked;
 * the checker adds the usual Nest imports and `opts`), three times with identical output. Answers are the printed lines
 * joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Log needs the request id, so make it
// request-scoped."
let made = 0
@Injectable({ scope: Scope.REQUEST })
class ReqLog { constructor() { made++ } }

@Injectable()
class Orders {
  constructor(readonly log: ReqLog) { made++ }
}

@Controller()
class C {
  constructor(readonly orders: Orders) {}
  @Get() list() { return 'ok' }
}

@Module({
  controllers: [C], providers: [Orders, ReqLog],
})
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
for (let i = 0; i < 3; i++) await fetch(url)
console.log('constructors:', made)
await app.close()`,
    answer: 'constructors: 6',
  },
  {
    code: `import { AsyncLocalStorage } from 'node:async_hooks'

const als = new AsyncLocalStorage<string>()
const log = () => console.log(als.getStore() ?? '-')

als.run('r1', () => {
  setTimeout(log, 0)
  Promise.resolve().then(log)
})
log()`,
    answer: '- · r1 · r1',
  },
  {
    code: `@Injectable()
class Ctx { id = '' }

let entered!: () => void, release!: () => void
const aIn = new Promise<void>((r) => (entered = r))
const gate = new Promise<void>((r) => (release = r))

@Controller()
class C {
  constructor(private ctx: Ctx) {}
  @Get(':id') async get(@Param('id') id: string) {
    this.ctx.id = id
    if (id === 'a') { entered(); await gate }
    else release()
    return this.ctx.id
  }
}

@Module({ controllers: [C], providers: [Ctx] })
class AppModule {}

const app = await NestFactory
  .create(AppModule, opts)
await app.listen(0, '127.0.0.1')
const url = await app.getUrl()
const a = fetch(url + '/a').then((r) => r.text())
await aIn
const b = await (await fetch(url + '/b')).text()
console.log('a got:', await a, '· b got:', b)
await app.close()`,
    answer: 'a got: b · b got: b',
  },
]
