import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RetriesBackoffLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="retries-backoff.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the policy running now' },
          { swatch: 'bg-macro', label: 'server up, with its limit' },
          { swatch: 'bg-micro', label: 'requests answered / everyone done' },
          { swatch: 'bg-webapi', label: 'failed requests, server down, a retry storm' },
          { swatch: 'bg-neutral', label: 'a quiet tick / not run yet' },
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
              A retry is a bet that the next try will go better. It only pays if something changes in between, and
              for a server that is overloaded, the thing that has to change is the load. Clients that retry at once
              add their retries to the traffic that caused the failure: a <Term>retry storm</Term>.{' '}
              <Term>Exponential backoff</Term> gives the server time, and <Term>full jitter</Term> (a random wait
              between zero and the backoff) stops clients that failed together from coming back together.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Retry only what can succeed">
                timeouts, connection resets, 503 and 429 may go better later. A 400, 402 or 404 will fail the same way
                every time; retrying it just repeats the error.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Wait longer each time">
                <Code>min(cap, base × 2ⁿ)</Code> bounds the wait; the cap keeps it from growing for ever. Honour a{' '}
                <Code>Retry-After</Code> header when the server sends one.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Then randomise it">
                <Code>random() × bound</Code>. Many clients, one bad second: jitter is what turns a wave back into
                the trickle the server is built for.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Decide what is retryable from the error, not by catching everything.',
                'Back off exponentially with full jitter, and cap both the wait and the number of tries.',
                'Only retry operations that are safe to repeat; a POST that charges money needs an idempotency key first.',
                'Retry at one layer. Three layers that each try 3 times send 27 requests for one call.',
                'Give up with the last error, so the caller sees why, and log how many tries it took.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Backoff without jitter">
                Clients that failed at the same moment compute the same waits and keep arriving together, as the
                backoff run shows. Fixed delays (“retry every 2 s”) are even worse.
              </Trap>
              <Trap title="Retrying a timeout that succeeded">
                A <LessonLink course="conc" slug="timeouts">timeout</LessonLink> means the outcome is unknown. Retrying
                a payment is safe only if the server recognises the repeat, with an{' '}
                <LessonLink course="conc" slug="idempotency-keys">idempotency key</LessonLink>.
              </Trap>
              <Trap title="Retries on a server that is down for good">
                Backoff spreads the load but still keeps knocking. When most calls fail, stop calling for a while: that
                is a <LessonLink course="conc" slug="circuit-breakers">circuit breaker</LessonLink>.
              </Trap>
              <Trap title="What the console shows">
                A simulation, not real traffic: a loop over ticks of a fake clock, a server that fails a whole tick when
                it gets more than 4 requests, waits in whole ticks (at least one), and jitter from a seeded generator, so the output is the same on every
                run. Real servers degrade more gradually, but the shape of the three runs is the same.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this retry helper around a card charge?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. A declined card fails the same way every time, yet retry() calls charge four times because it retries every error, with no wait between tries. Retry only retryable errors, back off with jitter, and charge with an idempotency key."
              />
              <Quiz
                filename="predict.js"
                question="The helper now retries only 503 and 429. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="flaky fails twice with 503, which is retryable, and answers on call 3. declined fails with 402 on its first call, which is not retryable, so retry rethrows at once instead of trying again."
              />
              <Quiz
                filename="predict.js"
                question="What are the upper bounds of the first six waits, in seconds?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="base × 2ⁿ doubles from 1 s, and the cap stops it at 10 s from the 5th try on. Full jitter then waits a random time below each bound, so the average wait is half of it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
