/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Fix: Nest can't resolve Db in UsersModule"
@Injectable()
class Db {
  rows: string[] = []
}

@Injectable()
class Users {
  constructor(readonly db: Db) {}
}

@Module({ providers: [Db], exports: [Db] })
class DbModule {}

// The fix: list Db here too.
@Module({
  imports: [DbModule],
  providers: [Users, Db],
})
class UsersModule {}

const app = await NestFactory
  .createApplicationContext(UsersModule, opts)
app.get(Db).rows.push('ana')
console.log(app.get(Users).db.rows.length)`,
    answer: '0',
  },
  {
    code: `@Injectable()
class Clock {
  constructor() { console.log('Clock') }
}

@Injectable()
class Cache {
  constructor(readonly c: Clock) {
    console.log('Cache')
  }
}

@Injectable()
class Api {
  constructor(readonly c: Cache) {
    console.log('Api')
  }
}

@Module({ providers: [Api, Cache, Clock] })
class AppModule {}

await NestFactory
  .createApplicationContext(AppModule, opts)`,
    answer: 'Clock · Cache · Api',
  },
  {
    code: `let n = 0
@Injectable()
class Counter {
  id = ++n
}

@Injectable()
class A { constructor(readonly c: Counter) {} }
@Injectable()
class B { constructor(readonly c: Counter) {} }

@Module({ providers: [A, B, Counter] })
class AppModule {}

const app = await NestFactory
  .createApplicationContext(AppModule, opts)
console.log(app.get(A).c.id, app.get(B).c.id, n)`,
    answer: '1 1 1',
  },
]
