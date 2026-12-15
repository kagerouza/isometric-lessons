import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function InterceptorsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="interceptors.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the layer running now' },
          { swatch: 'bg-macro', label: 'waiting, at rest' },
          { swatch: 'bg-micro', label: 'done, returned' },
          { swatch: 'bg-webapi', label: 'work nobody waits for' },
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
              An <Term>interceptor</Term> wraps the handler. Its <Code>intercept()</Code> runs before the handler, and{' '}
              <Code>next.handle()</Code> returns an <Term>Observable</Term> of the handler’s result. Whatever rxjs
              operators you pipe onto it run after: <Code>tap</Code> to watch, <Code>map</Code> to reshape,{' '}
              <Code>timeout</Code> and <Code>catchError</Code> to change what happens when it is slow or fails. Several
              interceptors nest like an onion: the first one listed is the outermost.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Before">
                code before <Code>next.handle()</Code> runs on the way in, outer first. Not calling it at all skips the
                handler (that is how a cache returns early).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="After">
                operators on the stream run on the way out, inner first. They see the result, not the HTTP response.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Errors">
                a thrown error skips <Code>tap</Code> and <Code>map</Code>. Only <Code>catchError</Code> sees it, and only
                an <Code>HttpException</Code> becomes a status other than 500.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Timeouts stop waiting">
                <Code>timeout()</Code> answers the client early; the handler’s promise keeps running to the end.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Order matters: @UseInterceptors(A, B) runs A before B on the way in and B before A on the way out. Global ones wrap controller ones, which wrap method ones.',
                'Use interceptors for things around every call: timing, logging, reshaping, caching, timeouts. Access checks belong in guards, input checks in pipes.',
                'Turn rxjs errors into HttpExceptions yourself (catchError → RequestTimeoutException), or clients get 500 for a timeout.',
                'A timeout doesn’t cancel work. Pass an AbortSignal or a deadline down to the database or HTTP client if the work itself must stop.',
                'A cache key must include everything the response depends on: the user, the query, the language. The URL alone is rarely enough.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A cache that serves the wrong user">
                Caching by URL alone returns the first user’s <Code>/me</Code> to everyone after (quiz 1). Nest’s{' '}
                <Code>CacheInterceptor</Code> has the same default: keep it off routes whose answer depends on who asks, or
                override its key.
              </Trap>
              <Trap title="Reshaped success, raw errors">
                A <Code>map</Code> that wraps results in <Code>{'{ data }'}</Code> never touches errors: those come from the
                exception filter with their own shape (quiz 2). Clients then need two parsers; make the filter match.
              </Trap>
              <Trap title="Writes after the 408">
                The slow handler in the sample finishes after its client got 408. If it was saving an order, the client
                may retry and the order is saved twice. See the Concurrency course on timeouts and idempotency.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 and rxjs, with real HTTP requests on 127.0.0.1 (the port is never
                printed). The only real waits are the 20 ms timeout and the 50 ms handler; nothing prints a time. The
                listing leaves out the Nest imports and <Code>opts</Code>; the checker adds them.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this cache? Ana asks for /me, then Ben does. What does each see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The key is only the URL, so Ben’s request hits Ana’s cached profile and the handler never runs for him. That is a data leak. Key by user as well, or don’t cache per-user routes."
              />
              <Quiz
                filename="predict.ts"
                question="Wrap reshapes every response. Which keys does each body have?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The success goes through map and becomes { data }. The NotFoundException skips map and is written by Nest’s exception filter as { message, statusCode }. Interceptors only reshape what the handler returns."
              />
              <Quiz
                filename="predict.ts"
                question="The timeout fires, with no catchError. What status does the client get?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="rxjs throws a TimeoutError, which isn’t an HttpException, so Nest’s filter treats it as unknown: 500. Map it to RequestTimeoutException to send 408."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
