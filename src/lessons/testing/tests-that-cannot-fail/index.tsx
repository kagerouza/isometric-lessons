import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TestsThatCannotFailLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="tests-that-cannot-fail.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'queued / waiting' },
          { swatch: 'bg-micro', label: 'a check that ran and caught the bug' },
          { swatch: 'bg-webapi', label: 'a bug / a pass the code didn’t earn' },
          { swatch: 'bg-neutral', label: 'never ran / not run yet' },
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
              A test runner records a pass when the test function finishes without an assertion failing. It does not
              check that an assertion ran. So a test passes when its check fails, and it also passes when its check
              never happens. A <Term>test that can’t fail</Term> is one whose assertion is skipped, runs too late, or
              compares the code with itself. It stays green whatever the code does, and AI-written suites are full of
              them because they look exactly like real tests.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Runs too late">
                an assertion in a <Code>then()</Code>, a <Code>setTimeout</Code>, an event handler or an async{' '}
                <Code>forEach</Code> callback that the test doesn’t <Code>await</Code> or return. The runner has already
                recorded the pass.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Never runs">
                an assertion in a <Code>catch</Code>, an <Code>if</Code>, or a callback the code never calls. When the
                code is wrong in exactly the way the test should catch, that branch is the one that is skipped.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Checks the code against itself">
                an expected value worked out by the code under test, a helper it shares, or a snapshot of today’s
                output. If the code is wrong, so is the expected value.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The fix">
                <Code>await</Code> everything, use <Code>assert.rejects</Code> / <Code>assert.throws</Code> for errors,
                write expected values down as literals, and make every test fail once before you trust it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Make a new test fail first: break the code (or the expected value) and watch it go red. A test you have never seen fail proves nothing.',
                'Await or return every promise in a test. Never put an assertion in then(), forEach(async …), setTimeout or an event handler the test does not wait for.',
                'Test errors with assert.rejects or assert.throws, never with try/catch, so a missing error fails the test.',
                'Write expected values as literals worked out by hand. Never compute them with the code under test.',
                'Use strictEqual and deepStrictEqual. Loose equal lets 50 equal "50.00".',
                'Read the runner’s diagnostics: “generated asynchronous activity after the test ended” means an assertion did not count, even though the test shows ✔.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="expect.assertions exists for a reason">
                Jest and Vitest can count assertions: <Code>expect.assertions(1)</Code> fails a test in which no
                assertion ran. node:test has <Code>t.plan(n)</Code> from Node 22.2. Without it, the answer is
                assert.rejects, and seeing the test fail once.
              </Trap>
              <Trap title="Lint can catch the missing await">
                <Code>@typescript-eslint/no-floating-promises</Code> flags a promise nobody awaits, and the{' '}
                <Code>jest/valid-expect</Code> family flags an un-awaited <Code>expect(…).rejects</Code>. Turn them on
                for test files.
              </Trap>
              <Trap title="Green CI is not a review">
                A suite where every test passes on the first run has never shown that it can fail. When reviewing a
                pull request, check that its new tests fail on the old code.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 26 with the built-in runner (<Code>node:test</Code>, <Code>node:assert</Code>)
                and a small reporter that prints ✔ / ✖ lines without timings. The <Code>ℹ Error</Code> line is Node’s
                own, cut to its first sentence; the rest says the error “would have caused the test to fail, but instead
                triggered an unhandledRejection event”. Node 20 printed the same line as a Warning. Either way it comes
                after the tests, as a diagnostic that is easy to miss, and the test still counts as passed.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this test? FREE is not a valid code. What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. forEach ignores the promises its async callback returns, so the test ends before any check runs and passes. FREE fails after the end: Node prints it as an error below the tests, but the test still counts as passed. Under node --test the run exits with code 1, yet the test itself reads ✔. Use for…of with await, or await Promise.all(codes.map(…))."
              />
              <Quiz
                filename="predict.js"
                question="total() returns the sum as a string with two decimals. Which tests pass?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="assert.equal uses ==, and '50.00' == 50 is true, so the first test passes on a value of the wrong type. strictEqual catches it, and so does the shipping test: adding 5 to a string concatenates, '50.005'."
              />
              <Quiz
                filename="predict.js"
                question="This version adds assert.fail after the call. total([]) still returns 0. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="It fails, which is right, but for a confusing reason: assert.fail throws inside try, so the catch catches the test's own failure and reports that the message did not match /empty/. assert.rejects says what is wrong directly: Missing expected rejection."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
