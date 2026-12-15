import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ExceptionFiltersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="exception-filters.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the error or filter in focus' },
          { swatch: 'bg-macro', label: 'registered, waiting' },
          { swatch: 'bg-micro', label: 'the right status, nothing leaked' },
          { swatch: 'bg-webapi', label: 'a wrong status, leaked, no match' },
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
              Whatever throws in a guard, pipe, interceptor or handler ends up at an <Term>exception filter</Term>, which
              writes the response. Nest always has one: its built-in filter turns an <Code>HttpException</Code> into its
              status and message, and anything else into a bare 500. Your own filters, chosen by the classes in{' '}
              <Code>@Catch()</Code>, replace that for the errors they match.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="HttpException">
                carries a status and a message written for clients: 404 No such order. Safe to send.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Any other error">
                a bug, a driver error, a timeout. The built-in filter hides it behind 500 Internal server error.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="@Catch() with nothing">
                matches every exception. Unless it rebuilds the built-in logic, statuses go wrong and internal messages
                go out.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Which filter wins">
                method, then controller, then global; within one list the last one listed is checked first. The first
                match handles it; no match falls through to the built-in filter.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Throw HttpExceptions (NotFoundException, ConflictException…) for errors the client should know about, with a message written for them.',
                'Translate library errors at the boundary: catch the driver’s unique-violation in the service and throw ConflictException, instead of shaping it in a filter.',
                'A catch-all filter must keep HttpException statuses and send a fixed message for everything else; extend BaseExceptionFilter or call super.catch() for the unknown ones.',
                'Log the full error with its stack on the server, keyed by a request id you also send to the client. Never send the stack or the message of an unknown error.',
                'Change the error shape in one global filter, and make it match what interceptors do to successful responses.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The friendly filter that leaks">
                Sending <Code>e.message</Code> “so the client can show it” works for your own exceptions and leaks for
                everyone else’s: SQL, file paths, the database user, a stack trace. The Security course covers what attackers
                do with such messages.
              </Trap>
              <Trap title="A uniform shape that isn’t">
                <Code>@Catch(HttpException)</Code> is only half a global error format: plain errors still get Nest’s own
                body (quiz 1). Clients see two shapes and parse the second one only when production breaks.
              </Trap>
              <Trap title="Errors that never reach a filter">
                Filters see what throws while a request is handled. An error in a <Code>setTimeout</Code>, an unawaited
                promise or an event listener happens outside it and can crash the process. See the Node course on
                graceful shutdown.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 and real HTTP requests on 127.0.0.1 (the port is never printed); each{' '}
                <Code>run()</Code> starts a fresh app with different global filters. DbError stands in for a database
                driver’s error. With <Code>logger: false</Code> Nest prints nothing to stderr, even for the 500s; with its
                logger on, the built-in filter logs each unknown error with its stack. The listing leaves out the Nest
                imports and <Code>opts</Code>; the checker adds them.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this PR? It promises one error shape for every error. What do the two routes return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The filter only catches HttpException. JSON.parse throws a SyntaxError, which falls through to Nest’s built-in filter and its own body. Use @Catch() and send a fixed body for non-HTTP errors."
              />
              <Quiz
                filename="predict.ts"
                question="Missing is listed first and matches the NotFoundException exactly. Which filter answers?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Nest checks a list of filters from the last one to the first, and the first match handles the error. All matches everything, so Missing never runs. Swap them and the answer is 404 Missing."
              />
              <Quiz
                filename="predict.ts"
                question="A global catch-all and a controller filter for HttpException. What does each route return?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Controller filters are checked before global ones. Local matches the NotFoundException; the plain Error doesn’t match it, so Nest moves on to the global filter."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
