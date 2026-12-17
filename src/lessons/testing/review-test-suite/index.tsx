import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReviewTestSuiteLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="review-test-suite.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'code at rest / a double' },
          { swatch: 'bg-micro', label: 'a check that told the truth (a ✖ that caught a bug)' },
          { swatch: 'bg-webapi', label: 'a bug / a pass the code didn’t earn' },
          { swatch: 'bg-neutral', label: 'never ran, never asked' },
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
              A suite written alongside the code, by a person in a hurry or by a model, tends to pass on the first run.
              Green tells you only that the tests agree with the code. <Term>Reviewing a test suite</Term> means asking
              of each test what it would take to make it fail, and whether that is the bug you care about. Most holes are
              one of five kinds, and each one has a check you can do in the diff.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Not awaited">
                an assertion in a <Code>.then</Code> or a callback the test doesn’t wait for. Look for an async call
                without <Code>await</Code>, and for the runner’s <Code>ℹ Error</Code> line about asynchronous activity after a test ended (see{' '}
                <LessonLink course="testing" slug="tests-that-cannot-fail">
                  tests that can’t fail
                </LessonLink>
                ).
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Expected value from the code">
                <Code>expected = sum(cart)</Code> agrees with any bug in <Code>sum</Code>. Expected values are literals
                worked out from the requirement.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="A double that can’t say no">
                a fake that always succeeds, or returns exactly what the code expects. Check the double can give the
                real thing’s bad answers (see{' '}
                <LessonLink course="testing" slug="mocks-that-lie">
                  mocks that lie
                </LessonLink>
                ).
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Loose comparison">
                <Code>assert.equal</Code>, <Code>deepEqual</Code>, <Code>toBeTruthy</Code>, a snapshot of whatever came
                out: they accept wrong types and wrong values.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Happy path only">
                one valid input per function, no refusals, no failures (see{' '}
                <LessonLink course="testing" slug="failure-paths">
                  testing failure paths
                </LessonLink>
                ).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Before approving a suite, break the code on purpose (flip a condition, drop a line) and check that a test goes red.',
                'Every async call in a test is awaited, and the runner prints no warnings or errors below the tests.',
                'Expected values are written out, never computed with the code under test.',
                'Every double can fail: declined, timed out, empty, wrong shape.',
                'Use strict assertions: strictEqual, deepStrictEqual, rejects with a pattern.',
                'Look for what is missing: refusals, errors, empty input, skipped tests, loops over results that might be empty.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Coverage says 100%">
                Every line of buy() runs in the submitted suite, so line coverage is complete. Coverage counts lines that
                ran, not checks that could fail (see{' '}
                <LessonLink course="testing" slug="coverage-vs-confidence">
                  coverage vs confidence
                </LessonLink>
                ).
              </Trap>
              <Trap title="Mutation testing does this for you">
                Tools like Stryker change the code in small ways (flip &lt;, drop a call, return a constant) and report
                which changes no test noticed. It is the “break it on purpose” rule run automatically, and slow, so
                teams run it on changed files.
              </Trap>
              <Trap title="Ask the author to show red">
                For a test written with a fix, ask for the run where it failed, or revert the fix and run it yourself
                (see{' '}
                <LessonLink course="testing" slug="regression-first">
                  regression test first
                </LessonLink>
                ).
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 26 with node:test. Both suites run against the same buy() in one run, so the
                error line from the submitted suite prints at the end, after the reviewed one. Node 20 printed the same
                line as a Warning.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve the first test? It checks refund() sends one email through a fake. What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Counting calls proves an email went out, not to whom. refund() emails admin instead of the customer, and only the second test, which checks the arguments, sees it."
              />
              <Quiz
                filename="predict.js"
                question="The PR says “All tests pass now.” What does the runner print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="fail 0, because the failing test was skipped: slug() keeps the comma and the exclamation mark. A skip in a PR that “fixes the tests” is a test switched off. Look for skip, todo, only and commented-out tests in the diff."
              />
              <Quiz
                filename="predict.js"
                question="search() should return active users only. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The bug returns no users at all for 'ana', and a loop over an empty array runs no assertions, so the first test passes. Assert the result's length or exact contents before checking each item."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
