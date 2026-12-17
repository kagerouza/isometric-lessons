import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TestingTimeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="testing-time.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'the real clock, running now' },
          { swatch: 'bg-macro', label: 'an injected time' },
          { swatch: 'bg-micro', label: 'a check that told the truth' },
          { swatch: 'bg-webapi', label: 'a bug / a pass the code didn’t earn' },
          { swatch: 'bg-neutral', label: 'never checked / not run yet' },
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
              Code that reads <Code>Date.now()</Code> has a hidden input: the current time. A test that uses the real
              clock can only check the moment it runs, which is almost always “just now”. The cases that matter (just
              before a limit, just after it, a month end, a DST change) never come up. Make <Term>time an input</Term>:
              pass it in, or replace the clock, and choose the moments the test checks.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="The real clock">
                tests only “now”. Waiting for real time makes tests slow, and tests near a boundary flaky.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="An injected clock">
                a <Code>now</Code> parameter that defaults to <Code>Date.now()</Code>, or a <Code>clock</Code> object
                passed in. Production code doesn’t change; tests pass any time.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Fake timers">
                replace <Code>Date</Code>, <Code>setTimeout</Code> and friends for code you can’t change. Then{' '}
                <Code>tick(ms)</Code> moves time forward instantly.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Boundaries">
                for each limit, test just inside and just outside. A limit that is too low or too high fails one of
                them.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never assert on the real clock. Pass the time in, or fake the clock.',
                'For every limit, test both sides: 23 h and 25 h for a 24 h expiry, and exactly 24 h once you decide which side it belongs to.',
                'Name the unit in the constant: DAY_MS, TTL_SECONDS. Mixed seconds and milliseconds is the most common time bug.',
                'Use fixed dates written as literals in UTC, and pick hard ones: the 31st, 29 February, a DST change.',
                'Never sleep in a test. A fake timer ticks a day in a microsecond.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Node's own fake clock">
                <Code>
                  mock.timers.enable({'{'} apis: ['Date'], now: 0 {'}'})
                </Code>{' '}
                and then <Code>mock.timers.tick(ms)</Code> fake the clock in <Code>node:test</Code> (no warning on Node 26). This
                sample injects the time instead, so the clock is a visible input that works in any runner. Jest and Vitest have{' '}
                <Code>useFakeTimers()</Code> and <Code>setSystemTime()</Code>; Sinon has fake timers.
              </Trap>
              <Trap title="The time zone is an input too">
                <Code>getMonth()</Code> and <Code>toLocaleDateString()</Code> depend on the machine’s zone, so a test
                can pass on your laptop and fail in CI. Use UTC methods or set <Code>TZ</Code> for the test run.
              </Trap>
              <Trap title="Tests that pass because they ran quickly">
                A test that creates something and checks it a moment later passes whatever the expiry is, as long as it
                is longer than the test takes.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 26 with <Code>node:test</Code> and a small reporter that prints ✔ / ✖ lines
                without timings. The real-clock test reads <Code>Date.now()</Code>, but its result doesn’t depend on
                when it runs.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve these tests for the buggy expired()? What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Both pass on broken code: 25 hours is past either limit, and a new session is inside either. Nothing checks a time between 86 seconds and 24 hours, where the bug lives. Add a test just inside the limit, at 23 hours."
              />
              <Quiz
                filename="predict.js"
                question="addMonth() adds one calendar month. Which tests pass?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="setUTCMonth keeps the day: February 31 overflows to March 3. Only a test that picks a hard date finds this; the 15th never will. Clamp to the last day of the target month."
              />
              <Quiz
                filename="predict.js"
                question="Prices go stale after 60 seconds. Which tests pass?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The code uses > and the test expects stale at exactly 60 s. Tests at 59 and 61 pass either way; only the test at the boundary itself decides between > and >=. Decide which you mean, then write that test."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
