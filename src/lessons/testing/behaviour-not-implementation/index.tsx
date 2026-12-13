import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BehaviourNotImplementationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="behaviour-not-implementation.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-micro', label: 'a check that told the truth' },
          { swatch: 'bg-webapi', label: 'a bug / a wrong verdict (false pass or false alarm)' },
          { swatch: 'bg-neutral', label: 'code the new version no longer uses' },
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
              A test has two jobs: fail when the code is wrong, and pass when it is right. A test that checks{' '}
              <Term>implementation</Term> (which helper was called, how often, in what order, what SQL string was built)
              gets both wrong. It fails on a refactor that changes nothing a caller can see, and passes on a bug that
              keeps the same calls. A test that checks <Term>behaviour</Term> (what comes back, what was stored or sent)
              only changes its verdict when the result changes, which is exactly when you want it to.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="False alarm">
                the spy test fails on v2, which is correct. Someone edits the test to make the refactor pass, and learns
                to stop trusting red.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="False pass">
                the spy test passes on v3, which ignores qty. The calls are the same; the answer is wrong.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Behaviour test">
                <Code>total(items) === 70</Code> passes v1 and v2 and fails v3. Right three times out of three.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Test through the public function: give it input, check what it returns or what it changed.',
                'Don’t assert on private helpers, call counts or call order inside your own code. They are how, not what.',
                'Mock and spy only at the edges you don’t control: the network, the clock, a payment provider, email. Then check what was sent, not how many internal steps it took.',
                'After a pure refactor, no test should need to change. If one does, it was testing the implementation.',
                'When reviewing a test, ask what bug it would catch. “line() is called twice” catches none.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Call counts can be behaviour">
                “Hits the database once”, “charges the card exactly once”, “sends one email” are things a user or a bill
                can see. A spy is fine there, on the boundary object. The problem is spying on your own helpers.
              </Trap>
              <Trap title="Exact strings are implementation">
                Asserting the SQL text, the HTML markup or a log line ties the test to formatting. Run the query and
                check the rows; render and check what the user sees.
              </Trap>
              <Trap title="AI-written tests love spies">
                Generated tests often mirror the code line by line: one spy per call the function makes. They pass on
                the day they are written and break on the next refactor. Ask for tests of results instead.
              </Trap>
              <Trap title="What the sample uses">
                <Code>t.mock.method(obj, 'name')</Code> is node:test’s spy; it wraps the method and counts calls, and is
                restored when the test ends. Jest’s <Code>jest.spyOn</Code> and Vitest’s <Code>vi.spyOn</Code> do the
                same.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this test? price() caches the database lookup. What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="It passes, but the cache key is the constant 'p', so price(2) would return the price of item 1. The test only counts calls with one id and never checks a value. Check price(1) and price(2) return 10 and 20, and count loads if the call count matters to you."
              />
              <Quiz
                filename="predict.js"
                question="A refactor swapped the two conditions in the WHERE clause. Which test fails?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The exact-string test fails, though the query means the same thing. The test that runs the query and checks the rows passes. Only one of them would also catch a real bug like price < 10."
              />
              <Quiz
                filename="predict.js"
                question="v1 had a _cents() helper; the refactor inlined it. Which test fails, and is that a bug?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The helper test fails with a TypeError because the helper no longer exists. There is no bug: total() still returns 30. Tests of private helpers break on refactors; delete it and keep the total test."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
