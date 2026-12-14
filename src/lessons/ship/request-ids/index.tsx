import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RequestIdsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="request-ids.mjs"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the line logged now' },
          { swatch: 'bg-macro', label: 'a message carrying the id' },
          { swatch: 'bg-micro', label: 'a line with the request’s id' },
          { swatch: 'bg-webapi', label: 'a line that lost it' },
          { swatch: 'bg-neutral', label: 'done with' },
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
              One user action becomes log lines in several processes, mixed in with thousands of other requests’ lines.
              A <Term>request id</Term> is a tag that every one of those lines carries, so you can pull out exactly one
              request’s story. Inside a process, <Code>AsyncLocalStorage</Code> carries it for you. Between processes,
              nothing does: you copy it into a header or a message, and the other side has to read it back.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="At the edge">
                the first thing that sees the request (load balancer, gateway, first service) creates the id if it is
                missing. Everyone after that reuses it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="In the process">
                <Code>als.run</Code> around the handler, and a logger that reads <Code>als.getStore()</Code>. Every
                await and timer started inside keeps the id.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Across a hop">
                an HTTP call sends a header (<Code>x-request-id</Code>, or the W3C <Code>traceparent</Code> header that
                OpenTelemetry uses); a queued job carries the id in its payload.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Where it gets lost">
                code whose async chain started elsewhere: a worker loop started at boot, a connection pool’s callback
                queue, a batch flushed on a timer.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Create the id once at the edge, accept one from a trusted caller, and return it in a response header so users can quote it in a bug report.',
                'Log through one logger that adds the id itself. A log call that has to pass the id by hand will eventually forget it.',
                'Send the id on every outgoing call, in one shared HTTP client, not at each call site.',
                'Put the id in every job and message, and have the consumer restore it before it logs anything.',
                'Never keep the current request in a module-level variable: concurrent requests overwrite it (quiz 1).',
                'For timing across services, use tracing (OpenTelemetry): the same idea, plus spans that record where the time went.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Header names arrive in lower case">
                Node lower-cases incoming header names, so <Code>req.headers['X-Request-Id']</Code> is always undefined
                and every service quietly makes up its own id (quiz 3).
              </Trap>
              <Trap title="Context follows the call, not the data">
                An event listener registered at boot still runs inside the request that emits the event, because{' '}
                <Code>emit</Code> calls it right there (quiz 2). A queue worker doesn’t: the job is data, and the
                worker’s own chain decides the context.
              </Trap>
              <Trap title="Trusting the client’s id">
                An id from the public internet can be anything, including a newline that forges log lines. Accept
                caller ids only from your own services, or check the format.
              </Trap>
              <Trap title="What the console shows">
                The two services are two local <Code>http</Code> servers in one Node process and the queue is an array
                with a worker loop. In production they are separate processes and a real broker, which only makes the
                header and the payload more necessary. How <Code>AsyncLocalStorage</Code> works is in{' '}
                <LessonLink course="node" slug="async-local-storage">
                  AsyncLocalStorage
                </LessonLink>
                ; logging in a shape you can search is in{' '}
                <LessonLink course="debug" slug="structured-logs">
                  Structured logs
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.mjs"
                question="Would you approve this pull request? It adds the request id to every log line with a module-level variable. Two requests arrive at the same time. What gets logged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The second request overwrites current while the first is waiting on the database, so Ana’s charge is logged under Ben’s request. Store the id per async chain with AsyncLocalStorage."
              />
              <Quiz
                filename="predict.js"
                question="A listener was registered at boot, outside any request. A request emits the event and also sets a timer. Which id does each log line get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Both get r-9. emit calls the listener synchronously inside the request, and a timer created inside als.run keeps its store. Where a callback was registered doesn’t matter; where it is called from does."
              />
              <Quiz
                filename="predict.mjs"
                question="The caller sends X-Request-Id: r-42. What does the stock service see?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="new. Node lower-cases incoming header names, so the lookup must use 'x-request-id'. This bug doesn’t fail anything; it just splits every request’s logs, and nobody notices until an incident."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
