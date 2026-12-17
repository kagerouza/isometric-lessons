import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FlakyTestsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="flaky-tests.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'shared state at rest' },
          { swatch: 'bg-micro', label: 'a check that told the truth / clean state' },
          { swatch: 'bg-webapi', label: 'leftover state / a result the code didn’t earn' },
          { swatch: 'bg-neutral', label: 'not run yet' },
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
              A <Term>flaky test</Term> passes or fails with the same code. Nothing is random about it: the result
              depends on an input the test doesn’t control. The usual hidden inputs are state another test left behind,
              the order the tests ran in, how long something took, the clock, and random values. Find the input and
              make the test own it; never rerun until it goes green.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Shared state">
                module variables, singletons, a database or files that outlive one test. The test passes alone and fails
                after another one, or the other way round.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Timing">
                a sleep that is long enough on your laptop and too short on a busy CI runner, or two async steps that
                usually finish in one order. Await the thing itself, not a guess at how long it takes.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Clock and randomness">
                <Code>Date.now()</Code>, <Code>new Date()</Code> and <Code>Math.random()</Code> make every run a
                different test. Pass them in, fake them, or seed them, and print the seed when a test fails.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The fix">
                each test builds the state it needs (<Code>beforeEach</Code>, a fresh object, a rolled-back transaction),
                awaits what it waits for, and takes time and randomness as inputs.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Reset state before each test (beforeEach), not once per file (before), and never rely on another test having run.',
                'Build fresh objects in beforeEach; a spread copy still shares nested arrays and objects with the original.',
                'Replace sleeps with awaiting the real event: the promise, a callback, a polling helper with a deadline.',
                'Inject the clock and the random source, or seed them, and print the seed in the failure message.',
                'Run tests in a different order and one at a time before trusting a suite; a test that only passes after another is broken.',
                'Don’t add retries to make a flaky test pass. A retry turns a real bug that shows up sometimes into a green build.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Retries hide real races">
                Jest’s <Code>jest.retryTimes</Code>, Playwright’s <Code>retries</Code> and CI “rerun failed jobs” all
                turn a test that fails one run in five into green. If the race is in the code, not the test, users hit it
                one request in five.
              </Trap>
              <Trap title="Parallel files share the database">
                Test runners run files in parallel. Two files writing the same table race each other even if each file
                cleans up. Give each file its own database or schema, or a transaction rolled back after each test (see{' '}
                <LessonLink course="testing" slug="real-database">
                  testing against a real database
                </LessonLink>
                ).
              </Trap>
              <Trap title="It only fails at midnight">
                Tests that build dates from <Code>new Date()</Code> break at month ends, on 29 February, across daylight
                saving changes and in other time zones. Use a fixed date (see{' '}
                <LessonLink course="testing" slug="testing-time">
                  testing time
                </LessonLink>
                ).
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 26 with node:test. The two orders are written out as two describe blocks so the
                output is the same every run; each block’s before(reset) stands in for a fresh process.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this test? It waits 50 ms for a background save. What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The sleep is a guess at how long the disk takes. It is long enough at 10 ms and too short at 80 ms, so the same test passes locally and fails on a busy CI runner. Make save() return a promise and await it."
              />
              <Quiz
                filename="predict.js"
                question="The test picks a code at random, seeded from the clock. Three CI runs. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Two runs pick valid codes and pass; the third picks FREE and finds the bug. The bug was there all along, but a random pick only found it some of the time. Test every code, or seed with a fixed value and loop over many."
              />
              <Quiz
                filename="predict.js"
                question="beforeEach gives every test a fresh user. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The spread copies the user, but roles is the same array in every copy, so grant admin's push reaches base. Build the fixture from scratch in beforeEach, or use structuredClone(base)."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
