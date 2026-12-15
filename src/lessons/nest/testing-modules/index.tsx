import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TestingModulesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="testing-modules.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'being built or called now' },
          { swatch: 'bg-macro', label: 'listed, at rest' },
          { swatch: 'bg-micro', label: 'replaced, passed' },
          { swatch: 'bg-webapi', label: 'the real thing reached, or missing' },
          { swatch: 'bg-neutral', label: 'not used' },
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
              <Code>@nestjs/testing</Code> gives you a <Term>testing module</Term>: the same injector your app uses, built
              from metadata you choose. <Code>Test.createTestingModule</Code> takes what <Code>@Module</Code> takes;{' '}
              <Code>overrideProvider(token)</Code> swaps what a token resolves to; <Code>compile()</Code> builds the
              graph. Your classes don’t change. Only what the injector hands them does, and it hands out the real class
              for every token you didn’t override.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Override by token">
                <Code>overrideProvider(Payments).useValue(fake)</Code> replaces whatever is registered under that token,
                for every class that injects it. <Code>useClass</Code> and <Code>useFactory</Code> work too.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Not overridden means real">
                a dependency you forget is built from its real class. If it calls the network, the test does too, and
                still passes.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="compile() checks the graph">
                a provider that is missing entirely fails at <Code>compile()</Code>, with the same “can’t resolve
                dependencies” error the app would show at startup.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Hooks need init">
                <Code>compile()</Code> builds instances but runs no lifecycle hooks. <Code>init()</Code> (or{' '}
                <Code>createNestApplication().init()</Code>) runs them, and <Code>close()</Code> runs the shutdown ones.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Override every provider that leaves the process (payments, mail, HTTP clients, queues), even ones this test doesn’t look at.',
                'Override the token the class actually injects. A provider registered as { provide: \'PAY\' } is overridden with overrideProvider(\'PAY\'), not with the class.',
                'Prefer useMocker(() => …) on the builder for big graphs: it supplies a fake for every dependency you didn’t list, so nothing real is built by accident.',
                'Call init() when the code under test relies on onModuleInit, and close() in teardown so connections opened there are released.',
                'Unit-test plain classes with new Checkout(fakePay, fakeMail); reach for a testing module when the wiring itself (tokens, scopes, guards) is what you’re testing.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A test that passes and sends mail">
                The assertion checks the return value, so nothing fails when a real dependency runs. Make real clients
                unreachable in tests (no credentials, a base URL that refuses), so a missed override shows up as an
                error. The Testing course’s{' '}
                <LessonLink course="testing" slug="tests-that-cannot-fail">tests that cannot fail</LessonLink> lesson
                covers this kind of green.
              </Trap>
              <Trap title="useValue keeps the object">
                The injector hands out the exact object you passed, not a copy. Changing it later changes what every
                consumer sees, and sharing one fake between tests leaks state from one to the next. Build fakes inside
                each test.
              </Trap>
              <Trap title="Overrides only touch this module">
                <Code>overrideProvider</Code> applies to the testing module you build, including the modules it imports.
                A second <Code>createTestingModule</Code> starts from the real providers again.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 and <Code>@nestjs/testing</Code>. Payments and Mailer stand in for
                network clients and print <Code>REAL …</Code> instead of calling anything. The tests are plain{' '}
                <Code>node:assert</Code> calls with console lines rather than a test runner, so you see what each did;
                in a project they sit inside <Code>it()</Code> blocks under Jest or Vitest. The quizzes leave out the
                common imports and <Code>opts</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this test? It claims to check out without touching Stripe. What does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Checkout injects the token 'PAY', and the override targets the Payments class, which isn’t a registered token here. Nothing is replaced, so the real charge runs. Override 'PAY' instead."
              />
              <Quiz
                filename="predict.ts"
                question="A provider with lifecycle hooks in a testing module. When do they run?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="compile() only builds the instance. onModuleInit runs on init(), and onModuleDestroy on close()."
              />
              <Quiz
                filename="predict.ts"
                question="The fake’s method is replaced after compile(). What does the second call print, and is get(Clock) the fake?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="useValue registers the object itself, so Greeter holds a reference to fake. Reassigning fake.now changes the next call, and get(Clock) returns that same object."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
