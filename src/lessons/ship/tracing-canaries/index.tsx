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

export default function TracingCanariesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="tracing-canaries.mjs"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the request or span in focus' },
          { swatch: 'bg-macro', label: 'held: a trace id, a count' },
          { swatch: 'bg-micro', label: 'carried on / healthy' },
          { swatch: 'bg-webapi', label: 'failed / over the budget' },
          { swatch: 'bg-neutral', label: 'done with, stopped' },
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
              A request id tells you which lines belong to one request. A <Term>trace</Term> also tells you how they
              fit together: every service records a <Term>span</Term> for its part of the work, with its own id, the id
              of the span that called it, and how long it took. The ids travel in one header,{' '}
              <Code>traceparent: 00-&lt;trace id&gt;-&lt;parent span id&gt;-01</Code>, and the parent ids turn the
              spans into a tree that shows where the time went. A <Term>canary</Term> uses the same kind of evidence
              to decide a release: send a small slice of traffic to the new version, measure it against what the SLO
              allows, and stop the rollout when it spends the budget too fast.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Trace id">
                made once at the edge, 32 hex digits, the same in every service the request touches.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Span">
                one service’s part: its own 16-digit id, its parent’s id, a start and a duration. Its self time is its
                duration minus its children’s.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Canary">
                v2 runs beside v1 and gets a small share of requests (here 5%). Everything else stays on v1 until the
                numbers say otherwise.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Error budget">
                what the SLO allows to fail: 99.5% success means 0.5% of requests. A canary failing faster than that is
                rolled back without a meeting.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Let OpenTelemetry instrument incoming and outgoing HTTP, so every call carries traceparent without code at each call site.',
                'Any client or queue that builds its own headers or messages must copy the trace context too (quiz 2).',
                'Put the trace id in every log line, so a span leads to its logs and a log line to its trace.',
                'Decide the sampling (the 01 flag) at the edge, and have every service after it follow that decision.',
                'Don’t judge a canary until it has served enough requests: a few dozen can’t show a 2% bug (quiz 1).',
                'Compare the canary with v1 over the same window, on errors and on latency percentiles, and roll back automatically.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Too few requests to decide">
                At 1% of night traffic a canary may see 30 requests. A 2% bug fails none of them more often than not,
                and the rollout goes ahead (quiz 1). Set a minimum number of requests, not just a duration.
              </Trap>
              <Trap title="A tidy client that drops the trace">
                A shared fetch wrapper that sets its own headers starts a new trace at the next service. Nothing fails;
                the trace just ends early, and the slow call is missing from it (quiz 2).
              </Trap>
              <Trap title="Users who switch versions">
                Picking the canary per request sends one user to v1 and v2 in turn. If v2 changes what the page looks
                like or what it writes, pick by a hash of the user id instead, and make both versions read each other’s
                data (see{' '}
                <LessonLink course="ship" slug="two-versions-at-once">
                  Two versions at once
                </LessonLink>
                ).
              </Trap>
              <Trap title="What the console shows">
                The three services are real <Code>http</Code> servers on 127.0.0.1 passing a real W3C{' '}
                <Code>traceparent</Code>, but the ids come from a seeded generator (real ones are random), the
                durations from a fake clock, and v1 and v2 are a modelled failure rate each in a seeded loop. Real
                systems use the OpenTelemetry SDK with a backend such as Jaeger or Tempo, and a rollout controller
                (Argo Rollouts, Flagger) for the canary. Ids in logs are in{' '}
                <LessonLink course="ship" slug="request-ids">
                  Request ids and traces
                </LessonLink>
                , budgets as alerts in{' '}
                <LessonLink course="ship" slug="alerts">
                  Alerts that matter
                </LessonLink>
                , and latency in{' '}
                <LessonLink course="ship" slug="percentiles">
                  Percentiles, not averages
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this canary config? v2 gets 1% of night traffic for 10 minutes and is promoted if its error rate is within the 0.5% budget. v2 has a bug that fails 2% of requests. What happens?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. 1% of 3000 requests is about 30 (29 in this run), and with a 2% bug the chance that none of them fails is 0.98^29, about 56%. In this run none did, so a broken v2 is promoted. Require a minimum number of canary requests (hundreds, for a 0.5% budget) before any decision."
              />
              <Quiz
                filename="predict.mjs"
                question="Orders now calls payments through the shared HTTP client, which sets its own headers. What does each service record?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Payments starts a new trace, t4, with no parent. One checkout is now two traces, and the gateway’s tree stops at orders. The shared client has to pass the caller’s headers on; OpenTelemetry’s instrumented fetch adds traceparent for you."
              />
              <Quiz
                filename="predict.js"
                question="The same 2000 requests and the same v2 bug, sent to a 5% canary or to everyone at once. How many requests fail?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="8 with the canary (7 on v2, 1 on v1) and 80 when everyone gets v2. The canary doesn’t make the bug smaller; it limits how many requests meet it before someone, or something, decides."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
