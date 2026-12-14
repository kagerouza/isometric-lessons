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

export default function PercentilesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="percentiles.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the number or request in focus' },
          { swatch: 'bg-macro', label: 'raw data at rest' },
          { swatch: 'bg-micro', label: 'fast / the right number' },
          { swatch: 'bg-webapi', label: 'slow, or a number that lies' },
          { swatch: 'bg-neutral', label: 'a number that hides the problem' },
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
              Latency is not one number, it is a <Term>distribution</Term>: most requests are quick and a few are very
              slow. A summary number picks one point of it. The mean blends the two groups into a value nobody saw; the
              median describes the typical request; a high percentile like p99 describes the slow tail, which is where
              users get annoyed and where a bad deploy shows up first.
            </p>
            <KeyList>
              <KeyItem swatch="bg-neutral" name="Mean">
                pulled up by a few slow requests and still below them. It moves when the tail grows, but it can’t say
                how slow the slow ones are.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="p50 (median)">
                half the requests were faster. Good for “is it generally fast?”, blind to the tail.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="p99">
                one request in a hundred is slower. A page that makes 20 requests hits that tail on about a fifth of
                loads, so p99 is what many users feel on every visit.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Combining">
                percentiles of two groups don’t average or add. Merge the raw values or the histogram buckets, then
                compute the percentile once.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Track p50 and p99 (or p95) for every endpoint that matters, never the mean alone.',
                'Record latency as a histogram (Prometheus histograms, HDR histograms, OpenTelemetry) so servers and time windows can be merged.',
                'Never average percentiles across servers, regions or minutes. Merge the buckets, then compute.',
                'Record the latency of failed and timed-out requests too, at the time they gave up.',
                'Think in pages, not requests: a page that waits for n requests is slow if any of them is.',
                'Before and after a deploy, compare the same percentile on the same endpoint over the same window.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Dropping the slowest requests">
                If timeouts are logged as errors with no latency, the percentile is computed without them and looks
                great at exactly the moment things are worst (quiz 2).
              </Trap>
              <Trap title="Percentiles of percentiles">
                A dashboard that shows “p99” per minute and then averages the minutes over an hour has the same problem
                as averaging two servers. Use the tool’s histogram functions (<Code>histogram_quantile</Code> in
                Prometheus) over the whole window.
              </Trap>
              <Trap title="Few samples">
                The p99 of 50 requests is just the slowest one. Low-traffic endpoints need a longer window before a
                high percentile means anything.
              </Trap>
              <Trap title="What the console shows">
                The latencies come from a seeded generator in the sample, not from real requests, and the percentile is
                the nearest-rank method on the sorted list. Real tools interpolate inside histogram buckets, so their
                numbers are close but not exact. Timeouts themselves are in{' '}
                <LessonLink course="conc" slug="timeouts">
                  Timeouts
                </LessonLink>{' '}
                in the Concurrency course.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this alert? It pages the on-call when the average checkout latency goes over 500 ms. 4% of checkouts wait 2.5 s on the payment provider. Does it fire?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. 4% of users wait two and a half seconds and the mean is only 172 ms, so the alert stays quiet. Alert on a high percentile (p99 over 1 s) or on the share of slow requests instead."
              />
              <Quiz
                filename="predict.js"
                question="Requests over 1 s time out. The handler counts them as errors and records no latency for them. What does the dashboard’s p99 say?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="70 ms: every slow request was dropped before the percentile was computed, so the tail vanished. Record a timed-out request with the time it gave up at, or count it as slower than any bucket."
              />
              <Quiz
                filename="predict.js"
                question="An API’s p99 is 2 s, so each call has a 1% chance of being slow. A dashboard page makes 50 calls and waits for all of them. What share of page loads are slow?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="1 − 0.99⁵⁰ ≈ 39%. Fan-out turns a rare tail into a common experience. Cut the number of calls, or make the tail itself shorter."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
