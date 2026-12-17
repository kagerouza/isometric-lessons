import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RegressionFirstLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="regression-first.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'code at rest' },
          { swatch: 'bg-micro', label: 'a check that told the truth (a ✖ that caught the bug) / the fix' },
          { swatch: 'bg-webapi', label: 'a bug / a pass the code didn’t earn' },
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
              A <Term>regression test</Term> exists to fail if a bug comes back. The only proof that it can is to see it
              fail once: write it from the bug report, run it against the unfixed code, watch it go red for the reason
              in the report, then fix the code and watch the same test go green. A test written after the fix may pass
              against the old code too, and then it guards nothing.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Red first">
                the test fails against today’s code, with the message the report describes (expected 4, got 3). If it
                fails for some other reason (a typo, a missing import) it hasn’t reproduced the bug yet.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Then green">
                the fix makes it pass, and nothing else changed in the test. Now the green means something.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Always green">
                a test that passes on both sides of the fix. It can look like coverage but would never catch the bug.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Fixed for the test">
                a change that makes the one reported input pass (a special case, a hard-coded value). A neighbouring
                input catches it.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Write the test from the report before you change the code, and run it: it must fail.',
                'Read the failure: it must be the bug in the report, not a typo or a setup error.',
                'Add the neighbouring inputs that share the bug (11 orders, not just 10), so a fix for the number can’t pass.',
                'Reviewing a fix from someone else or an AI: check out the test alone on the old code, or revert the fix, and see it fail.',
                'Name the test after the behaviour and link the issue, so a later refactor knows why it exists.',
                'A snapshot of today’s output is not a regression test for a bug: it records the bug too.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The PR adds a test that passes either way">
                The commonest kind of “regression test” in a fix PR. Ask the author, or check yourself: does it fail
                with the fix reverted? A test that can’t fail is the subject of{' '}
                <LessonLink course="testing" slug="tests-that-cannot-fail">
                  tests that can’t fail
                </LessonLink>
                .
              </Trap>
              <Trap title="AI fixes that game the test">
                Asked to make a failing test pass, a model may special-case the input, loosen the assertion, or change the
                expected value. Read the diff to the test as carefully as the diff to the code.
              </Trap>
              <Trap title="Reproduce at the lowest level that shows it">
                A bug seen in the UI often lives in one function. A unit test against that function is faster and
                points at the cause; keep an end-to-end test only if the bug was in the wiring.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 26 with node:test. The same three tests run against three versions of the
                function (buggy, gamed, fixed), one describe block each, so the before and after are in one run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this regression test for issue #42? It runs against the code before and after the PR. What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The test never sends a trailing space, so it passes before the PR and after it: it doesn’t test #42 at all. Use the input from the report, 'ana@x.io ', and check it fails on the old code."
              />
              <Quiz
                filename="predict.js"
                question="Months later a refactor changes normalize(). The regression test from #42 is still in the suite. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The refactor dropped trim() and the #42 test catches it at once: expected 'ana@x.io', got 'ana@x.io '. That is the whole job of a regression test, and why it is named after the issue."
              />
              <Quiz
                filename="predict.js"
                question="Before a refactor, someone recorded what pageCount returned as tests. Then today’s bug fix landed. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The tests recorded the old, buggy 3 pages for 10 orders, so the correct fix turns them red. Tests copied from current output protect the bugs in it. Expected values come from the requirement, not from running the code."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
