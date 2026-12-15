import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LifecycleAndShutdownLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="lifecycle-and-shutdown.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'waiting, registered' },
          { swatch: 'bg-micro', label: 'done, open, closed cleanly' },
          { swatch: 'bg-webapi', label: 'skipped or killed' },
          { swatch: 'bg-neutral', label: 'not yet, or gone' },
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
              Nest calls <Term>lifecycle hooks</Term> on your providers at fixed points: methods with known names that
              it looks for on every instance. Starting up: the constructor (when the graph is built),{' '}
              <Code>onModuleInit</Code>, <Code>onApplicationBootstrap</Code>, then the server listens. Shutting down:{' '}
              <Code>onModuleDestroy</Code>, <Code>beforeApplicationShutdown</Code>, the server closes and waits for
              requests in flight, then <Code>onApplicationShutdown</Code>. The shutdown half runs on{' '}
              <Code>app.close()</Code>, and on a signal only if you call <Code>enableShutdownHooks()</Code>. The Node
              course’s <LessonLink course="node" slug="graceful-shutdown">graceful shutdown</LessonLink> lesson shows
              the same idea without a framework.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Open in onModuleInit">
                a constructor can’t await. Connect in <Code>onModuleInit</Code>: Nest awaits it before anything else
                starts, and before the first request.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="No hooks, no signal handling">
                without <Code>enableShutdownHooks()</Code> nothing listens for SIGTERM. On Linux the process just ends:
                no hook runs, connections are cut, requests in flight fail.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The server closes in the middle">
                after <Code>beforeApplicationShutdown</Code>, Nest closes the HTTP server and waits for the requests
                still running. They may still need the database.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Close in onApplicationShutdown">
                it runs last, after the server is closed. That is the safe place to close pools, flush logs and
                disconnect from brokers.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Call app.enableShutdownHooks() in main.ts of anything that runs in a container or under a process manager.',
                'Do async setup (connect, migrate, warm a cache) in onModuleInit, never as an un-awaited promise in a constructor.',
                'Close shared resources in onApplicationShutdown, not onModuleDestroy: requests still in flight run between the two.',
                'Keep shutdown hooks quick. Orchestrators wait a grace period (30 s by default in Kubernetes) and then send SIGKILL, which nothing can catch.',
                'Hooks also run on app.close() without a signal, so tests that close the app exercise the same code. The signal argument is then undefined.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The default re-raises the signal">
                By default, after the hooks Nest removes its listener and sends the signal to itself again, so the process
                ends the way a signal would end it: exit code 143 for SIGTERM on Linux. <Code>useProcessExit: true</Code>{' '}
                ends with <Code>process.exit(0)</Code> instead, which lets async loggers flush on the{' '}
                <Code>exit</Code> event.
              </Trap>
              <Trap title="Shutdown hooks cost a listener per app">
                <Code>enableShutdownHooks</Code> adds process listeners. Tests that create many apps and enable hooks on
                each can hit Node’s max-listeners warning; enable them in <Code>main.ts</Code> only.
              </Trap>
              <Trap title="npm doesn’t forward signals well">
                Running the app as <Code>npm start</Code> inside a container puts npm in front as the main process, and it
                may not pass SIGTERM on. Start Node directly (<Code>CMD ["node", "dist/main.js"]</Code>). The{' '}
                <LessonLink course="ship" slug="containers">containers</LessonLink> lesson shows why.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12. Node on Windows never runs a SIGTERM handler, so the sample delivers
                the signal with <Code>process.emit('SIGTERM', 'SIGTERM')</Code>, which runs the handler Nest registered;
                on Linux the orchestrator sends it (<Code>docker stop</Code>, a Kubernetes rollout). The quizzes leave
                out the imports and <Code>opts</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this change? A slow report is still running when the deploy closes the app. What status does it get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. onModuleDestroy runs first, before the server waits for requests in flight, so the report resumes against a closed pool and fails with 500. Close the pool in onApplicationShutdown, which runs after the server has drained; then the report gets 200."
              />
              <Quiz
                filename="predict.ts"
                question="Two providers, each with a constructor and onModuleInit. In what order do the four lines print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Every constructor runs while the graph is built, dependencies first. Only then does init start, and onModuleInit follows the same order: Cache before Api, which depends on it."
              />
              <Quiz
                filename="predict.ts"
                question="No shutdown hooks are enabled, and the app is closed with app.close(). What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="app.close() always runs the shutdown hooks; enableShutdownHooks only adds the signal listeners. There was no signal, so onApplicationShutdown receives undefined."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
