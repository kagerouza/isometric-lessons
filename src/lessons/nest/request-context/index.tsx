import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RequestContextLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="request-context.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'waiting, stored, at rest' },
          { swatch: 'bg-micro', label: 'done, read correctly' },
          { swatch: 'bg-webapi', label: 'wrong or missing' },
          { swatch: 'bg-neutral', label: 'no store' },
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
              Many requests are in flight in one Node process at the same time, and your providers are singletons shared
              by all of them. So a request id can’t live in a provider’s field. It can live in the{' '}
              <Term>async context</Term>: <Code>AsyncLocalStorage.run(store, fn)</Code> starts a chain of work, and
              every callback, promise and <Code>await</Code> that grows from it carries that store along.{' '}
              <Code>getStore()</Code> anywhere in the chain returns it. The Node course’s{' '}
              <LessonLink course="node" slug="async-local-storage">AsyncLocalStorage lesson</LessonLink> shows how it
              follows the async work; this one shows where to start it in a Nest app.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Start it once, at the edge">
                a middleware that calls <Code>als.run(id, next)</Code> wraps everything the request does after it:
                guards, pipes, the handler, the services it calls.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Read it anywhere">
                a singleton logger, repository or HTTP client reads <Code>als.getStore()</Code> and gets the store of
                whichever request called it. No parameter passing, no scope change.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Overlap is safe">
                a request that is waiting keeps its context. Another request starting in the meantime gets its own.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Outside a request: nothing">
                code that runs at startup, in a timer started at boot or in a queue worker has no store unless something
                starts one for it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never keep per-request data in a field of a singleton provider. Two overlapping requests will overwrite each other.',
                'Put the request id (and the user, the tenant) in AsyncLocalStorage from one middleware, and read it where you need it.',
                'Reach for Scope.REQUEST only when a provider truly needs per-request construction, and know that everything injecting it becomes per-request too.',
                'Handle a missing store: background jobs and startup code run outside any request. Print a dash or start a new context for the job.',
                'Start the context as early as possible, before anything awaits, so every log line of the request carries the id.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Request scope spreads">
                A request-scoped provider is rebuilt for every request, and so is every provider that injects it, and
                every controller that injects those. One request-scoped logger can turn half the app into per-request
                objects. The <LessonLink course="nest" slug="injection-scopes">injection scopes</LessonLink> lesson shows
                the chain.
              </Trap>
              <Trap title="Contexts started earlier stay earlier">
                Work queued before the request started, such as an event listener a library registered at boot or a
                shared promise every request awaits, runs in the context it was created in, not yours. If a log line
                shows the wrong id, look for work that was started once and reused.
              </Trap>
              <Trap title="nestjs-cls">
                The community package <Code>nestjs-cls</Code> wraps this pattern: a module that sets up the middleware
                and an injectable <Code>ClsService</Code> to read the store. Underneath it is AsyncLocalStorage, as here.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 on 127.0.0.1 and calls itself with <Code>fetch</Code>. Two promises
                act as gates so a1 always starts first and finishes last; real requests overlap in whatever order the
                network delivers them, and the ids stay apart the same way. The quizzes leave out the imports and{' '}
                <Code>opts</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this change? After three requests, how many constructors have run?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. ReqLog is rebuilt for every request, and Orders injects it, so Orders becomes request-scoped too and is rebuilt as well: two constructors per request. A singleton logger reading AsyncLocalStorage gets the id without any of that."
              />
              <Quiz
                filename="predict.ts"
                question="What does each call to log print, in order?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The last line runs first and outside any context: a dash. The promise callback and the timer were created inside als.run, so they carry r1 with them, microtask first."
              />
              <Quiz
                filename="predict.ts"
                question="Request a starts first and waits; b runs while it waits. What does each request return?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Ctx is a singleton shared by both requests. b overwrote the id while a was waiting, so a returns b’s id. This is the bug AsyncLocalStorage avoids: the store travels with each request’s own chain."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
