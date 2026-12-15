import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CircularDependenciesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="circular-dependencies.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'decorated or built now' },
          { swatch: 'bg-macro', label: 'declared, at rest' },
          { swatch: 'bg-micro', label: 'resolved, fully built' },
          { swatch: 'bg-webapi', label: 'read too early, half-built' },
          { swatch: 'bg-neutral', label: 'deferred, harmless' },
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
              A <Term>circular dependency</Term> is two providers that need each other, directly or through others.
              It breaks in two places. First at load time: decorating a class reads its parameter types, and in a cycle
              one of them hasn’t been defined yet. Then at startup: Nest builds a provider after its dependencies, and
              in a cycle neither can go first. <Code>forwardRef</Code> handles both, at a price: one constructor runs
              with a half-built object.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Read too early">
                in one file the second class is still in its temporal dead zone (a <Code>ReferenceError</Code>). Across
                two files, ES modules throw the same way and CommonJS quietly hands you <Code>undefined</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="forwardRef defers the read">
                <Code>{'@Inject(forwardRef(() => Orders))'}</Code> gives Nest a function to call at startup instead of a
                value read at load time. Put it on both sides of the cycle.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Keep the type out of the metadata">
                the parameter’s type is still emitted as metadata. Wrapping it in a type alias (<Code>Ref&lt;Orders&gt;</Code>,
                Nest’s docs call it <Code>WrapperType</Code>) makes the compiler store <Code>Object</Code> instead.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Shells first, constructors after">
                Nest creates both objects empty, then runs the constructors. The first constructor to run sees the other
                object before its fields are set.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Treat a cycle as a design smell first. Find the logic both services share and move it into a third provider they both inject.',
                'If the cycle has to stay, use forwardRef on both sides and keep the other service out of both constructors: no calls, no reads.',
                'Do startup work that needs the other service in onModuleInit, which runs after every constructor in the module.',
                'Modules can form cycles too: imports: [forwardRef(() => OrdersModule)] on both modules, with the same advice.',
                'When Nest says a dependency "appears to be undefined at runtime", look for an import cycle between files or an import type, before anything else.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Barrel files make cycles">
                An <Code>index.ts</Code> that re-exports every service is a common source of file cycles: a service
                imports a sibling through the barrel, and the barrel imports the service back.
              </Trap>
              <Trap title="It works until you touch the constructor">
                Code that uses the other service later works fine, so the cycle goes unnoticed. The day someone adds a
                call in the constructor, startup fails with an error that doesn’t mention cycles at all.
              </Trap>
              <Trap title="Which constructor runs first">
                The order follows the providers array, not the code. Reorder the list and the half-built object moves
                to the other side: don’t rely on it.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12, type-checked and compiled with decorator metadata, as an ES module.
                The A and B classes are declared inside a <Code>try</Code> block so the <Code>ReferenceError</Code> can
                be caught and printed; at the top of a real file it would stop the program. The quizzes leave out the
                Nest imports and the <Code>opts</Code> object.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this pull request? It counts orders once at startup. What does startup print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Users’ constructor runs first and calls count() on an Orders whose constructor hasn’t run, so items is still undefined. Move the call to onModuleInit, or better, break the cycle."
              />
              <Quiz
                filename="predict.ts"
                question="Same cycle, providers listed the other way round. Which constructor runs first?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Nest walks the providers array in order, so Orders goes first this time and would be the one seeing a half-built Users. Code that depends on this order breaks when someone sorts the list."
              />
              <Quiz
                filename="predict.ts"
                question="This is what a CommonJS import cycle leaves in the metadata. What is the first hint Nest prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Nest notices the parameter type itself is undefined, which only happens when the class wasn’t loaded yet: an import cycle between files, or import type. The fix is in the imports, not in the module."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
