import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RequestLifecycleLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="request-lifecycle.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the request or layer running now' },
          { swatch: 'bg-macro', label: 'a layer still ahead' },
          { swatch: 'bg-micro', label: 'passed, returned' },
          { swatch: 'bg-webapi', label: 'thrown, an error response' },
          { swatch: 'bg-neutral', label: 'skipped' },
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
              A Nest request passes through layers in a fixed order: <Term>middleware</Term>, then{' '}
              <Term>guards</Term>, then <Term>interceptors</Term> (their “before” half), then <Term>pipes</Term> on each
              argument, then your <Term>handler</Term>. The result travels back out through the interceptors’ “after”
              half. If anything throws, the rest is skipped and an <Term>exception filter</Term> writes the response.
              Each layer has one job; putting a job in the wrong layer is where most Nest bugs start.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Middleware: before routing">
                runs first and only sees the raw request and response. It doesn’t know which controller or handler
                will run, so it can’t read their decorators.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Guards: may it pass?">
                return true or false with full knowledge of the handler (its class, its metadata). False ends the
                request with 403.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Interceptors and pipes">
                interceptors wrap the handler, before and after; pipes transform and validate each argument just
                before the call.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Filters: only on errors">
                a thrown error skips every remaining layer, including the interceptors’ “after” code, and lands in the
                nearest exception filter.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Order on the way in: middleware → guards → interceptors → pipes → handler. On the way out: interceptors in reverse, or a filter if something threw.',
                'Put access checks in guards, not middleware: a guard can read the handler’s metadata (roles, @Public) and runs after routing.',
                'Code after next.handle() in an interceptor runs only on success. Use catchError or a filter if you need to see failures.',
                'Pipes run after guards, so an unauthorised request never reaches validation, and a request that fails validation never reaches the handler.',
                'Scopes nest: global, then controller, then method. Within one kind, global layers run before controller layers, which run before method layers.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Logging only the happy path">
                An interceptor’s <Code>tap()</Code> after <Code>next.handle()</Code> never sees errors. A request counter
                or audit log built that way silently misses every failed request (quiz 1).
              </Trap>
              <Trap title="Auth in middleware">
                Middleware can check a token, but it can’t see <Code>@Public()</Code> or <Code>@Roles()</Code> on the
                handler, because routing hasn’t picked one yet. Checks then end up duplicated or wrong; use a guard.
              </Trap>
              <Trap title="Nest middleware and app.use">
                The sample adds Express middleware with <Code>app.use</Code>, which runs for every route. Nest’s own{' '}
                <Code>MiddlewareConsumer</Code> in a module’s <Code>configure()</Code> can limit it to some routes; both
                run before guards.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 and makes two real HTTP requests on 127.0.0.1 (the port is never
                printed). The listing leaves out the Nest imports and the <Code>opts</Code> object (
                <Code>{'{ logger: false, abortOnError: false }'}</Code>); the checker adds them, as in every quiz.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this request counter? Three requests are made. What does it print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. tap() after next.handle() runs only when the handler returns. The two failing requests throw, skip the interceptor’s after-code and go to the exception filter, so they are never counted. Count in the before-half, or use finalize() or catchError."
              />
              <Quiz
                filename="predict.ts"
                question="The guard returns false. Which layers run, and what status comes back?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Guards run before interceptors, so the guard is the last thing that runs. Returning false makes Nest throw a ForbiddenException: 403. The interceptor and the handler never run."
              />
              <Quiz
                filename="predict.ts"
                question="ParseIntPipe gets abc. What prints, and what status comes back?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Interceptors run before pipes, so the interceptor logs. Then ParseIntPipe throws a BadRequestException for abc: 400, and the handler never runs."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
