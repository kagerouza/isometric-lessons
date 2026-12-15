import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function InjectionScopesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="injection-scopes.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the class in focus' },
          { swatch: 'bg-macro', label: 'declared, at rest' },
          { swatch: 'bg-micro', label: 'built once and shared' },
          { swatch: 'bg-webapi', label: 'rebuilt on every request' },
          { swatch: 'bg-neutral', label: 'not built yet' },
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
              Every provider has a <Term>scope</Term> that says how long one instance lives. The default is{' '}
              <Term>singleton</Term>: one instance for the whole app, built at startup. <Code>Scope.REQUEST</Code> means
              a new instance per incoming request, and <Code>Scope.TRANSIENT</Code> a new instance for every class that
              injects it. The catch is that scope is contagious: a class can’t live longer than what it holds, so
              anything that depends on a request-scoped provider, directly or through others, becomes request-scoped
              too.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Singleton (default)">
                built once at startup, shared by everyone. Fields keep their values between requests, so never store
                one user’s data in them.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="REQUEST">
                built when a request arrives, together with every class that depends on it, and dropped when the
                request ends.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="It bubbles up">
                the scope spreads from the request-scoped provider to everything above it in the graph, up to the
                controller. Nothing in the code of those classes says so.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="TRANSIENT">
                each class that injects it gets its own instance. Useful for a logger that knows its owner’s name; it
                doesn’t spread like REQUEST does.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep providers singletons. Pass request data (the user, the tenant, a request id) as method arguments, or read it from AsyncLocalStorage.',
                'Before marking anything Scope.REQUEST, look at who injects it: every one of them, and everyone who injects those, becomes per request.',
                'Never keep per-request data in a singleton’s fields: two requests at once will read each other’s values.',
                'A request-scoped provider can’t be fetched with app.get(); use await app.resolve() or ModuleRef.resolve() with a context id.',
                'If you need per-request state for logging or tracing, prefer AsyncLocalStorage: one singleton reads the current request’s store without rebuilding anything.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A small change, a slower app">
                Adding <Code>Scope.REQUEST</Code> to one shared helper can make dozens of classes per request. The
                code still works and the tests still pass; only latency and memory show it.
              </Trap>
              <Trap title="Singletons with request data">
                The opposite mistake is worse: a singleton that sets <Code>this.user = req.user</Code> works in testing
                and leaks one user’s data to another under load. The race is invisible until two requests overlap.
              </Trap>
              <Trap title="Durable providers">
                Nest also has durable request-scoped providers, which share instances per tenant instead of per
                request. They exist for multi-tenant apps that truly need it; most apps don’t.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 and a real HTTP server on 127.0.0.1; <Code>fetch</Code> sends three
                requests. <Code>made</Code> counts constructor calls per class, which is exactly what scope controls.
                The quizzes leave out the Nest imports and the <Code>opts</Code> object.
              </Trap>
            </Traps>
            <p className="mt-6">
              For the AsyncLocalStorage approach, see Node’s{' '}
              <LessonLink course="node" slug="async-local-storage">
                AsyncLocalStorage
              </LessonLink>{' '}
              lesson.
            </p>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this pull request? Two controllers use Audit. After four requests, how many times was Audit built?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. RequestId is request-scoped, so Audit and both controllers became request-scoped too: one new Audit per request. Read the request id from AsyncLocalStorage in a singleton instead."
              />
              <Quiz
                filename="predict.ts"
                question="A and B both inject a transient Helper. Do they share it, and how many were made?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Transient means one instance per consumer: A and B each get their own Helper, so two were built and they are different objects."
              />
              <Quiz
                filename="predict.ts"
                question="What happens when you call app.get() on a request-scoped provider?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="There is no request, so there is no instance to return. get() refuses; the full message tells you to use resolve(), which builds one for a context you choose."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
