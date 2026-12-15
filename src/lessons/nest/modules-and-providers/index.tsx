import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ModulesAndProvidersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="modules-and-providers.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'being built or looked up now' },
          { swatch: 'bg-macro', label: 'listed in a module, at rest' },
          { swatch: 'bg-micro', label: 'built, shared, resolved' },
          { swatch: 'bg-webapi', label: 'missing or not visible' },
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
              In a Nest app you write classes and list them; Nest’s <Term>injector</Term> builds them. Each{' '}
              <Term>provider</Term> says what it needs through its constructor’s parameter types. At startup Nest
              turns those into a graph, builds every provider after the things it depends on, and hands the same
              instance to everyone who asks. A <Term>module</Term> is a boundary around a set of providers: inside it,
              they can see each other; across modules, only what is <Code>exports</Code>ed and <Code>imports</Code>ed.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="A list, not a recipe">
                <Code>providers: [Orders, Users, Db]</Code> just names the classes. The order doesn’t matter; the
                constructors decide it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Dependencies first">
                Nest builds a provider only after everything in its constructor exists. You never call{' '}
                <Code>new</Code> on a provider yourself.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="One per module">
                by default every provider is a singleton within its module: one instance, shared by everyone who
                injects it.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Visible or nothing">
                a provider in another module is invisible unless that module exports it and yours imports that module.
                A missing one stops the app at startup.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Declare what a class needs in its constructor and list the class in a module’s providers. Don’t new it yourself, or it gets none of its dependencies.',
                'Read the error: "dependencies of the Users (?)" means the first constructor argument couldn’t be found, and it names the module that looked.',
                'To share a provider across modules, export it from the module that owns it and import that module. Never list it again in a second module’s providers.',
                'Keep stateful things (connection pools, caches, clients) in one module and export them, so there is exactly one of each.',
                'A provider that is listed but never injected is still built at startup: its constructor runs whether anyone uses it or not.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The fix that makes a second copy">
                Adding <Code>Db</Code> to a second module’s <Code>providers</Code> silences the error by building another{' '}
                <Code>Db</Code> with its own state: two caches, two pools, two sets of rows. Export it instead.
              </Trap>
              <Trap title="Global modules hide the wiring">
                <Code>@Global()</Code> makes a module’s exports visible everywhere without imports. It is handy for
                config and logging, but every other use hides which module depends on what.
              </Trap>
              <Trap title="Startup is where it fails">
                A missing provider is found when the graph is built, at <Code>NestFactory.create</Code>, not when a
                request first needs it. That is a feature: a broken wiring never reaches production traffic.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12, type-checked and compiled with decorator metadata the way Nest’s
                CLI compiles it. <Code>logger: false</Code> hides Nest’s startup log, and{' '}
                <Code>abortOnError: false</Code> makes a startup failure throw instead of ending the process, so the
                sample can print the error’s first line. The quizzes leave out the imports and that <Code>opts</Code>{' '}
                object.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this fix? The error is gone. One row is pushed through app.get(Db). How many rows does Users see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Listing Db in UsersModule’s providers builds a second Db there, and Users gets that one. The row went into DbModule’s Db. DbModule already exports Db, so the right fix is to remove Db from UsersModule’s providers."
              />
              <Quiz
                filename="predict.ts"
                question="The providers are listed backwards. In what order do the constructors run?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Dependencies first: Clock needs nothing, Cache needs Clock, Api needs Cache. The order of the providers array doesn’t matter."
              />
              <Quiz
                filename="predict.ts"
                question="A and B both inject Counter. What are the two ids and how many Counters were made?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Counter is a singleton in AppModule: one instance, id 1, shared by A and B. Only one constructor call, so n is 1."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
