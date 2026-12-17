import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TestDoublesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="test-doubles.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'a double standing in' },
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
              A <Term>test double</Term> is anything that stands in for a real dependency in a test. The kinds differ in
              what they let the test see. Some only feed the code inputs. Others record what the code sent out, or
              behave like a small working copy of the real thing. Pick the one that can see the bug you are looking for.
              A stub can’t see a call the code shouldn’t have made, however many tests use it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Stub">
                returns canned answers so the code can run: <Code>exists: async () =&gt; true</Code>. It records
                nothing, so the test can only check the return value.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Spy">
                a function that records its calls: <Code>t.mock.fn()</Code>, then <Code>fn.mock.calls</Code> and{' '}
                <Code>callCount()</Code>. Use it when the effect is the call: a mail sent, an event emitted.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Fake">
                a working implementation with a shortcut: a <Code>Set</Code> or <Code>Map</Code> instead of a table.
                Tests check outcomes (what was stored, what was sent), not the calls that got there.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Mock">
                a double with expectations: it knows which calls should arrive and fails otherwise. Jest and Vitest call
                every double a mock; in node:test, <Code>mock.fn</Code> is a spy you assert on.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Over-mocking">
                replacing everything, including your own pure functions, until the test only checks that the code calls
                its mocks in a certain order. Every refactor breaks it and no bug does.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Replace only what a test can’t run: the network, the clock, money, email. Run your own code for real.',
                'Use a stub for inputs, a spy for an outgoing call that matters, a fake for a scenario, and a real dependency where you can.',
                'Assert on outcomes before calls. “One mail was sent to ana@x” survives a refactor; “send was called after exists” doesn’t.',
                'Every double needs a check against the real thing: a contract test, or the integration test it stands in for.',
                'Test the unhappy paths too: a taken email, a failed payment. That is where the order of calls tends to matter.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A fake can have bugs of its own">
                A fake is code, and it is code that nobody ships. Unless the real store’s tests run against it too, it
                can drift: a case-sensitive Set standing in for a case-insensitive unique index (quiz 2).
              </Trap>
              <Trap title="Restore what you replace">
                <Code>t.mock.fn</Code> and <Code>t.mock.method</Code> are restored when the test ends; the module’s{' '}
                <Code>mock</Code> is not, until <Code>mock.restoreAll()</Code>. Jest and Vitest have{' '}
                <Code>restoreMocks</Code> in their config. Sinon calls the same ideas stubs, spies and fakes.
              </Trap>
              <Trap title="Where mocks go wrong">
                A double that answers in a shape the real thing never would makes a test pass for no reason. That is the
                subject of{' '}
                <LessonLink course="testing" slug="mocks-that-lie">
                  Mocks that lie
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 26 with <Code>node:test</Code> and a small reporter that prints ✔ / ✖ lines
                without timings. The spy is <Code>t.mock.fn</Code>; no other test library is used.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this test for the buggy signup()? What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="It passes, and it should, but it doesn’t cover the bug. For a new user, mailing before or after the check gives the same calls. Approve it only with a second test for a taken email that expects 0 mails."
              />
              <Quiz
                filename="predict.js"
                question="The fake stands in for a table with a unique index on lower(email). What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The Set treats ana@x and Ana@x as two users, so the fake says created twice. The real database would refuse the second save. The fake is wrong, not signup(): make it match the real constraint, and run the repository’s tests against both."
              />
              <Quiz
                filename="predict.js"
                question="cy signed up before the opt-in checkbox existed. Which names does the spy record?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="optIn !== false treats a missing value as yes, so cy gets a message without opting in. The spy records both calls and the test catches it. Write u.optIn === true."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
