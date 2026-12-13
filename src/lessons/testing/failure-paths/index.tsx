import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function FailurePathsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="failure-paths.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'a balance at rest' },
          { swatch: 'bg-micro', label: 'a check that told the truth' },
          { swatch: 'bg-webapi', label: 'damage left by a failure / a pass the code didn’t earn' },
          { swatch: 'bg-neutral', label: 'never tried' },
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
              Code is written and tried along the happy path, so that is where it works. The <Term>failure paths</Term>{' '}
              (bad input, a missing record, a dependency that throws, a timeout) run rarely, and their bugs are
              different: the wrong error, an error swallowed into <Code>null</Code>, work half done and not undone, a
              connection never closed. A test of a failure path has to check three things: that it failed, how it
              failed, and what it left behind.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Any error will do">
                <Code>assert.throws(fn)</Code> with no second argument passes for any error at all, including a{' '}
                <Code>TypeError</Code> from a typo. Say which error: a class, a message regex, a validation object or
                function.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Half done">
                a write, a debit or a file created before the check that throws. After the error, assert the state is
                exactly as before.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Swallowed">
                a <Code>catch</Code> that returns <Code>null</Code> or logs and carries on. The caller can’t tell
                failure from success; <Code>assert.rejects</Code> shows it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Leaked">
                a connection, lock, timer or file handle opened before the error and closed only on the happy path.
                Close it in <Code>finally</Code>, and test the count afterwards.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'For every error a function can throw, write a test that triggers it.',
                'Pass a second argument to assert.throws / assert.rejects: an error class, a message regex, or a validation object.',
                'After a failure, assert the state: balances, rows, files and counters are exactly as they were.',
                'Test inputs that should be refused (negative, empty, too long, wrong type), not just inputs that should work.',
                'A catch that returns null or a default needs a test that shows the caller can still tell something went wrong.',
                'Check that resources are released on the error path too: open connections, locks, timers.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="toThrow() with no argument">
                Jest’s <Code>expect(fn).toThrow()</Code> and Vitest’s are the same as a bare assert.throws: any error
                passes. AI-written tests use the bare form constantly. Ask which error the test expects.
              </Trap>
              <Trap title="Validation that happens after the change">
                The bug in the sample is an ordering bug: debit, then check. In a database, wrap the steps in a
                transaction so a failure rolls them all back; in memory, check everything before changing anything.
              </Trap>
              <Trap title="Mocks that never fail">
                A mocked dependency that always resolves makes every failure path untestable. Give the double a way to
                throw, time out or return bad data, and test each one.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 20 with node:test. The bank lives in memory, rebuilt for every test by bank().
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve the first test? It covers the error case for parseQty(-5). What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. parseQty(-5) throws, but not the RangeError it was written to throw: -5 is a number, so input.trim is not a function and it crashes with a TypeError. The bare throws() accepts that. The second test checks the message and shows the real failure."
              />
              <Quiz
                filename="predict.js"
                question="signup() catches errors so the request doesn't crash. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The catch turns the database error into null, so the promise resolves and assert.rejects fails: Missing expected rejection. The caller has to check for null, and nothing tells it why. Let the error through, or return a result that says what went wrong."
              />
              <Quiz
                filename="predict.js"
                question="exportCsv() opens a connection and closes it before returning. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The empty export throws before c.close(), so the connection stays open: expected 0, got 1. In a server, each failed export would leak one more. Close it in a finally block."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
