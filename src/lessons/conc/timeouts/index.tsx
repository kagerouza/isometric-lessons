import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TimeoutsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="timeouts.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'request in flight / work running' },
          { swatch: 'bg-macro', label: 'waiting, the clock' },
          { swatch: 'bg-micro', label: 'cleaned up' },
          { swatch: 'bg-webapi', label: 'timeout / a charge the client thinks failed' },
          { swatch: 'bg-neutral', label: 'idle / work stopped' },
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
              A <Term>timeout</Term> is a decision the client makes alone: “I stop waiting now.” It says nothing about
              the other side. The request may never have arrived, may still be running, or may have finished a moment
              ago with the answer lost on the way back. In JavaScript the decision is an <Code>AbortSignal</Code>:{' '}
              <Code>AbortSignal.timeout(ms)</Code> for a limit, an <Code>AbortController</Code> for a Cancel button, and{' '}
              <Code>AbortSignal.any()</Code> for both.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="The client gives up">
                fetch rejects with <Code>TimeoutError</Code> (a timeout signal) or <Code>AbortError</Code> (a manual
                abort). The outcome on the server is unknown, not failed.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Cleanup goes in finally">
                spinners, timers, locks and open handles are released whichever way the try ended.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="The server may stop too">
                only if it listens: the closed connection (<Code>res.on('close')</Code>, <Code>req.signal</Code> in
                frameworks that have one) and passes it on to its own database and network calls.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Put a timeout on every network call: fetch has no short default (Node waits up to 300 s for headers).',
                'After a timeout, treat the outcome as unknown: look it up, or retry with an idempotency key.',
                'Release everything in finally, not in the success path and the catch separately.',
                'Pass the signal down: to fetch, to database queries that accept one, to your own async functions.',
                'Make the client’s timeout shorter than the user’s patience and longer than the server’s normal time.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Promise.race is not cancellation">
                Racing a promise against a timer rejects on time, but the losing work keeps running, holding its
                connection and finishing its side effects. Cancelling takes a signal the work actually checks.
              </Trap>
              <Trap title="A timeout followed by a blind retry">
                The first request may have succeeded. Retrying a payment after a timeout without an{' '}
                <LessonLink course="conc" slug="idempotency-keys">idempotency key</LessonLink> is how one click
                becomes two charges. See also <LessonLink course="conc" slug="retries-backoff">retries with backoff</LessonLink>.
              </Trap>
              <Trap title="Stopping too late">
                Cancelling helps only before the side effect. Once the card network has the charge, the closed
                connection changes nothing; check for the signal before each step that commits something.
              </Trap>
              <Trap title="What the console shows">
                The sample is one script: a local http server whose payment is a 150 ms timer, and a client with a
                50 ms limit, plus one warm-up request so the first fetch’s start-up cost doesn’t eat into that limit. Those real waits are far enough apart that the order never changes; the console prints
                only the order of events, and the clock in the scene shows the times the code sets.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The server never answers. One fetch is aborted by hand, one by a timeout signal. What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="ctl.abort() with no reason rejects with an AbortError; AbortSignal.timeout rejects with a TimeoutError. Check err.name to tell a user's Cancel from a slow server."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this withTimeout helper for a call that writes to the database?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The caller sees timeout at 10 ms, but work() still finishes at 30 ms: finished is 1. Promise.race stops the waiting, not the work, so the write happens after the caller reported failure. Pass an AbortSignal the work checks."
              />
              <Quiz
                filename="predict.js"
                question="A Cancel button and a 5 s limit share one signal. The user clicks Cancel. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="AbortSignal.any aborts as soon as any input does, with that input's reason. abort() with no argument gives an AbortError, and the listener runs synchronously, before the next line."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
