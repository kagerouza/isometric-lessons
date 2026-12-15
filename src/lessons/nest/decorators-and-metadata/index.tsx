import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DecoratorsAndMetadataLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="decorators-and-metadata.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'read or looked up now' },
          { swatch: 'bg-macro', label: 'written in the source, at rest' },
          { swatch: 'bg-micro', label: 'a usable type or token, resolved' },
          { swatch: 'bg-webapi', label: 'no usable type, not found' },
          { swatch: 'bg-neutral', label: 'nothing stored' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step) => <Scene step={step} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              TypeScript types don’t exist at runtime, yet Nest knows that <Code>Users</Code> wants a{' '}
              <Code>Db</Code>. The bridge is <Term>decorator metadata</Term>: with <Code>emitDecoratorMetadata</Code>{' '}
              on, the compiler writes a decorated class’s constructor parameter types onto the class as{' '}
              <Code>design:paramtypes</Code>, using the <Code>reflect-metadata</Code> library. The injector reads that
              array at startup. Only things that exist at runtime can go in it: classes do, interfaces and type aliases
              don’t.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Decorators store, they don’t run your code">
                <Code>@Injectable()</Code>, <Code>@Module()</Code> and <Code>@Controller()</Code> attach metadata to a
                class. A decorator on the class is also what makes the compiler emit its parameter types.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Classes survive">
                a class is a real JavaScript value, so <Code>Db</Code> is stored as <Code>Db</Code> and can be looked
                up. An abstract class works too.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Interfaces become Object">
                an interface, a type alias or a union has no runtime value, so the compiler writes <Code>Object</Code>.
                Nothing is registered under <Code>Object</Code>.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Tokens override the type">
                <Code>@Inject(token)</Code> tells the injector to look up that token for this parameter instead. Pair it
                with a provider: <Code>{"{ provide: token, useValue | useFactory | useClass }"}</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Inject classes, or abstract classes when you want an interface you can swap. Both are runtime values and work as their own token.',
                'For anything without a class (config objects, a third-party client, a value) use a token: a Symbol or a string constant exported next to the provider.',
                'Keep the token, its type and its provider in one file. The compiler never checks that the value registered under a token matches the type you wrote.',
                'Never use import type for a class you inject: it is erased, and the metadata says Object. The same happens when an import cycle leaves the class undefined.',
                'Build with emitDecoratorMetadata on (Nest’s CLI and tsconfig do). Tools that strip types without it, such as plain esbuild or swc without its decorator settings, produce code where every injection fails.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The error can’t name an interface">
                When the missing type is a class, the error names it. When it was an interface, it says{' '}
                <Code>(Db, ?)</Code> and <Code>the argument at index [1]</Code>: count the constructor parameters to
                find which one.
              </Trap>
              <Trap title="Primitives look like they work">
                <Code>constructor(name: string)</Code> stores <Code>String</Code>. Nothing is registered under it, so
                it fails the same way. Strings and numbers always need <Code>@Inject(token)</Code>.
              </Trap>
              <Trap title="A string token typo is a startup error">
                <Code>@Inject('Mailer')</Code> and <Code>provide: 'MAILER'</Code> are different tokens. Export a
                constant (or a Symbol) and use it in both places, so a typo is a compile error instead.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12, type-checked and compiled with decorator metadata the way Nest’s
                CLI compiles it. <Code>Reflect.getMetadata</Code> reads the same array the injector reads.{' '}
                <Code>logger: false</Code> hides Nest’s startup log and <Code>abortOnError: false</Code> lets the sample
                print the startup error’s first line. The quizzes leave out the Nest imports and the <Code>opts</Code>{' '}
                object.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this pull request? Mailer was an interface and is now an abstract class, injected with no token. What does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Yes. An abstract class is a real value at runtime, so it is stored in design:paramtypes and works as a token. The provider maps it to SmtpMailer with useClass. This is the usual way to inject something you’d otherwise write as an interface."
              />
              <Quiz
                filename="predict.ts"
                question="What does the compiler store for these four parameters?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each parameter is stored as its runtime constructor: string as String, number as Number, the Db class as Db, and any array type as Array. The element type Db[] is lost, so Nest couldn’t inject a list of Dbs from this alone."
              />
              <Quiz
                filename="predict.ts"
                question="The provider is registered and @Inject is there. What happens at startup?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The tokens differ: 'Mailer' is looked up, 'MAILER' is registered. Strings are compared exactly, so nothing is found. Export one constant and use it in both places."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
