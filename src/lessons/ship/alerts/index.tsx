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

export default function AlertsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="alerts.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'normal traffic / pages, with noise' },
          { swatch: 'bg-micro', label: 'pages when users hurt, only then' },
          { swatch: 'bg-webapi', label: 'users hurt, or a page for nothing' },
          { swatch: 'bg-neutral', label: 'quiet' },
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
              A page wakes a person. It is worth that only when users are being hurt right now and someone can do
              something about it. So alert on <Term>symptoms</Term> users feel (failed requests, slow requests, a queue
              that isn’t draining), as a <Term>rate</Term> so the threshold means the same at 3 a.m. and at the peak, and
              for <Term>long enough</Term> that it isn’t a blip. Causes like CPU, memory and disk go on dashboards, where
              you look when a symptom alert sends you.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Cause alerts">
                fire when nothing is wrong (a busy batch job) and stay quiet when something is (a config error at 10%
                CPU).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Counts">
                scale with traffic: noisy at the peak, blind at night. Divide by requests.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Rate, held">
                “more than 5% of requests failed for 3 minutes” pages for incidents and ignores blips.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="SLO burn rate">
                the grown-up version: set a target (99.9% of requests succeed over 30 days) and page when the error
                budget is being spent fast, with a short and a long window together.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Page only on symptoms users feel. Put causes (CPU, memory, disk, pod restarts) on dashboards and in tickets.',
                'Alert on rates and percentiles, not counts: errors divided by requests, p99 latency, queue age.',
                'Require the condition for a window long enough to skip blips, and write down how late that makes a real page.',
                'Alert on missing data too: no requests at all is usually an outage somewhere else (quiz 3).',
                'Every page links to a runbook that says what to check first. An alert nobody can act on should be deleted.',
                'Watch the same symptom alerts during every deploy, so a bad release pages before users write in.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Health checks are not user checks">
                <Code>/health</Code> says the process is up. A deploy that breaks one payment method leaves it green
                (quiz 1). Check the requests users make, or a synthetic one that does the real thing.
              </Trap>
              <Trap title="“In a row” resets">
                A fault that flaps resets a consecutive-minutes counter every good minute, so it can fail most of the
                time and never page (quiz 2). Use the rate over a window (“over the last 10 minutes”) instead.
              </Trap>
              <Trap title="Zero divided by zero">
                With no traffic the error rate is <Code>NaN</Code>, and every comparison with <Code>NaN</Code> is false.
                Pair a rate alert with one on traffic falling far below normal.
              </Trap>
              <Trap title="What the console shows">
                The metrics are a hand-written list and the rules are plain functions; real systems (Prometheus,
                Datadog, CloudWatch) evaluate the same kind of expression every minute. Percentile-based alerts need
                percentiles computed correctly: see{' '}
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
                question="Would you approve this alert? It pages when /health fails. A deploy lost the Visa key from the config. Does anyone get paged?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No page. The health check only knows the database is up, while 40% of checkouts fail. Alert on the checkout error rate, the thing users feel."
              />
              <Quiz
                filename="predict.js"
                question="The rule pages when the error rate is over 5% for 3 minutes in a row. The fault comes and goes. How many pages?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="None. Six of nine minutes are bad, but a good minute arrives before every third bad one and resets the count. Average the rate over a window instead, so a flapping fault still adds up."
              />
              <Quiz
                filename="predict.js"
                question="A DNS mistake sends every user somewhere else, so this service gets no requests at all. Does the error-rate rule page?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. 0 / 0 is NaN, and NaN > 0.05 is false. The worst outage looks like silence. Add an alert for traffic far below what is normal for that hour."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
