import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DynamicModulesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="dynamic-modules.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'called or built now' },
          { swatch: 'bg-macro', label: 'listed, at rest' },
          { swatch: 'bg-micro', label: 'resolved, the fix' },
          { swatch: 'bg-webapi', label: 'a bad value or a failure' },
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
              A <Term>dynamic module</Term> is a module whose providers depend on options you pass when you import it.{' '}
              <Code>forRoot(options)</Code> is just a static method that returns a plain object, a{' '}
              <Code>DynamicModule</Code>, which Nest merges with the class’s own <Code>@Module</Code> metadata. That is
              how <Code>TypeOrmModule.forRoot</Code>, <Code>ConfigModule.forRoot</Code> and{' '}
              <Code>JwtModule.registerAsync</Code> work. The interesting part is when the options are checked: a value
              is taken as it is, a factory runs during startup and can refuse to start.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The returned object">
                <Code>module</Code> (the class itself), <Code>providers</Code>, <Code>exports</Code>, and optionally{' '}
                <Code>imports</Code> and <Code>global</Code>. Nothing else is special about it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="useValue">
                the options as given. Nest never looks inside, so a missing variable becomes <Code>undefined</Code> and
                the app starts anyway.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="useFactory">
                a function, possibly async, that Nest awaits at startup before building anything that injects its
                token. With <Code>inject: […]</Code> it receives other providers. Throwing here stops startup.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Late failure">
                a bad value that got through shows up at the first request that uses it: a 500 in production, minutes
                or hours after the deploy looked healthy.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Validate configuration in a factory and throw with the variable’s name. A failed start is a cheap failure; a failed request is an expensive one.',
                'Use forRoot for options written in code; use forRootAsync when the options come from the environment, a file, a secret store or another provider.',
                'Whatever a factory injects must be visible inside the dynamic module: list its module in the returned imports, or make it global.',
                'Each forRoot call with different options is a separate module with its own providers. Configure a shared module once, at the root.',
                'Don’t trust the type of process.env: string | undefined is the truth, and a Record<string, string> hides it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="forRoot vs register">
                By convention, <Code>forRoot</Code> configures a module once for the whole app, <Code>register</Code>{' '}
                configures it per importing module and <Code>forFeature</Code> adds to a root configuration. Nest doesn’t
                enforce any of it; the names only tell readers what to expect.
              </Trap>
              <Trap title="Health checks that don’t touch config">
                A readiness check that only returns 200 will pass with a broken config. Fail at startup, or make the check
                use what the app needs. See the Shipping course’s{' '}
                <LessonLink course="ship" slug="config-fails-late">
                  config that fails late
                </LessonLink>{' '}
                lesson.
              </Trap>
              <Trap title="ConfigurableModuleBuilder">
                Nest can generate forRoot, forRootAsync and their option types for you with{' '}
                <Code>ConfigurableModuleBuilder</Code>. Write one by hand first, as here, so you know what it builds.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12, type-checked and compiled with decorator metadata. <Code>env</Code>{' '}
                stands in for <Code>process.env</Code> so the run doesn’t depend on the machine, and <Code>boot</Code>{' '}
                starts a fresh app for each configuration. The quizzes leave out the Nest imports and the{' '}
                <Code>opts</Code> object.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this pull request? PAY_KEY isn’t set. What does the app print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. useValue takes undefined without complaint, the app starts, and the first payment request fails with a 500 when the handler calls slice on undefined. Load the key in a forRootAsync factory that throws when it is missing."
              />
              <Quiz
                filename="predict.ts"
                question="Two feature modules import Tag.forRoot with different values. What do A and B see?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each call returns a module with its own providers, so each feature module gets its own TAG. Handy for per-feature options, a bug if you meant to share one configured client."
              />
              <Quiz
                filename="predict.ts"
                question="The factory injects Secrets, which AppModule provides. What happens at startup?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The factory is resolved inside DbModule, which can’t see AppModule’s providers. Put Secrets in a module, export it, and list that module in the returned imports."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
