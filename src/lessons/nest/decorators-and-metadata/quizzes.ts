/**
 * Quiz code and answers: language-neutral. Each was run with scripts/check-nest-lesson.mjs (real NestJS 12, type-checked),
 * three times with identical output. Answers are the printed lines joined with " · ".
 */
export const quizzes = [
  {
    code: `// PR: "Mailer is now an abstract class,
// so it can be injected without a token."
abstract class Mailer {
  abstract send(to: string): string
}

@Injectable()
class SmtpMailer extends Mailer {
  send(to: string) { return 'smtp ' + to }
}

@Injectable()
class Users {
  constructor(readonly m: Mailer) {}
}

@Module({ providers: [Users,
  { provide: Mailer, useClass: SmtpMailer }] })
class AppModule {}

const app = await NestFactory
  .createApplicationContext(AppModule, opts)
console.log(app.get(Users).m.send('ana'))`,
    answer: 'smtp ana',
  },
  {
    code: `import 'reflect-metadata'

@Injectable()
class Db {}

@Injectable()
class Report {
  constructor(a: string, b: number, c: Db,
    d: Db[]) {}
}

console.log(Reflect
  .getMetadata('design:paramtypes', Report)
  .map((t: Function) => t.name))`,
    answer: "[ 'String', 'Number', 'Db', 'Array' ]",
  },
  {
    code: `interface Mailer { send(to: string): string }

@Injectable()
class Users {
  constructor(
    @Inject('Mailer') readonly m: Mailer,
  ) {}
}

@Module({ providers: [Users, {
  provide: 'MAILER',
  useValue: { send: (to: string) => to },
}] })
class AppModule {}

try {
  await NestFactory
    .createApplicationContext(AppModule, opts)
} catch (e) {
  console.log((e as Error).message.split('.')[0])
}`,
    answer: "Nest can't resolve dependencies of the Users (?)",
  },
]
