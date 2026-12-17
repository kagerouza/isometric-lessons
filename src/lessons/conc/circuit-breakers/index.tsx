import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CircuitBreakersLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="circuit-breakers.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'breaker state now' },
          { swatch: 'bg-macro', label: 'a run of calls, its hit count' },
          { swatch: 'bg-micro', label: 'call succeeded / API up' },
          { swatch: 'bg-webapi', label: 'call failed / breaker open / API down' },
          { swatch: 'bg-neutral', label: 'rejected fast, never sent' },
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
              When a dependency goes down, calls to it don’t fail quickly: they hang until a timeout. Every request that
              needs it now holds a connection, a worker and a user for that long, and your service slows down with it. A{' '}
              <Term>circuit breaker</Term> sits in front of the call and remembers recent failures. After enough of them
              in a row it stops calling for a while and fails at once, then lets a single test call through to see
              whether the dependency is back.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Closed">
                calls pass through. Failures in a row are counted, and a success resets the count.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Open">
                calls fail immediately without touching the dependency, until the cooldown has passed.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Half-open">
                one test call is allowed. Success closes the breaker; failure opens it again for another cooldown.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Count consecutive failures (or a failure rate over a window), and reset on success; never count failures forever.',
                'Always have a way back: an open breaker with no half-open state stays open until you restart the process.',
                'In half-open, let exactly one call through. Mark the trial as taken before the first await.',
                'Give the fast failure a useful answer: a cached value, a degraded response, or a clear "try again later".',
                'Combine with timeouts: a breaker counts failures, and a call that hangs forever never counts as one.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="One breaker per dependency, not per request">
                A breaker created inside a request handler starts closed every time and never trips. Create it once,
                next to the client it protects.
              </Trap>
              <Trap title="Retries behind an open breaker">
                Retrying a fast failure in a tight loop turns it back into load. Let the caller give up, or retry after
                the cooldown.
              </Trap>
              <Trap title="Which errors count">
                A 404 or a validation error means the dependency is healthy. Count timeouts, connection errors and 5xx
                responses, or a burst of bad input will open the breaker for everyone.
              </Trap>
              <Trap title="What the console shows">
                Everything is simulated: <Code>now</Code> is a fake clock the loop advances by 10 seconds, and{' '}
                <Code>charge()</Code> is a fake API that fails until t = 60. Runs with Node 26.15 and prints the same
                output every time.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this breaker? The API is healthy: one call in four fails. What do 14 calls return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. It counts every failure ever and never resets on success, so three scattered blips open it, and with no cooldown or half-open state it never closes again. A healthy dependency gets cut off for good."
              />
              <Quiz
                filename="predict.js"
                question="The API never recovers. With limit 2 and a 30 s cooldown, how many of 11 calls reach it?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Two failures at t = 0 and 10 open the breaker. After that only the half-open tests reach the API, at t = 40, 70 and 100, each one failing and reopening it. 2 + 3 = 5; the other 6 calls are rejected fast."
              />
              <Quiz
                filename="predict.js"
                question="The cooldown is over and five calls arrive at the same moment. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The first call switches the state to half-open and then awaits the API. The other four see half-open, not open, so they skip the check and call the API too: five test calls instead of one. It is a check-then-act race; mark the trial as taken and reject the rest until it settles."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
