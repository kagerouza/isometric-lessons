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

export default function MocksThatLieLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="mocks-that-lie.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'the real thing, running now' },
          { swatch: 'bg-macro', label: 'a double standing in' },
          { swatch: 'bg-micro', label: 'a check that told the truth' },
          { swatch: 'bg-webapi', label: 'a bug / a lie / an unearned pass' },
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
              A mock replaces something the code talks to with an object the test controls. It answers whatever the test
              author wrote, and the author usually writes it by reading the code under test. So the mock agrees with the
              code’s assumptions by construction. A <Term>mock that lies</Term> returns a shape, a type or a behaviour
              the real dependency never would, and the test is green because the code and its mock share the same
              mistake.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="The wrong shape">
                camelCase keys where the database returns snake_case, an object where the API returns a list, rows where
                the code should take <Code>rows[0]</Code>, a number where the driver returns a string.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="What it never looks at">
                a mock that ignores its arguments accepts any SQL, any URL, any header. Everything the code sends out
                goes unchecked.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="It goes stale">
                the real API or schema changes and the mock doesn’t. Or the code is fixed and the mock, copied from the
                old code, now fails the right code.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The fix">
                test the code that talks to a dependency against the real thing (a real database, a local server), or
                check the mock against the same contract the real thing is held to. Mock only above that layer.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never write a mock’s data by reading the code under test. Copy it from the real dependency: a real query result, a recorded response, the API’s schema.',
                'Test the layer that talks to a database or an API against the real thing. Mock it only in the tests of code above that layer.',
                'A mock that ignores its arguments checks nothing the code sends. If what is sent matters, assert on it, or use a real server.',
                'When the real thing changes, the mocks must change with it. Keep one shared fake per dependency instead of a new object literal in every test.',
                'If fixing a bug turns a mocked test red, the mock was copied from the bug.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Contract tests keep doubles honest">
                Run the same set of tests against the real dependency and against its fake. When the real one changes,
                the contract tests fail and tell you to update the fake. Pact does this between services; for a
                repository it can be a shared test file run twice.
              </Trap>
              <Trap title="pg returns bigint as a string">
                <Code>count(*)</Code> is a bigint and the <Code>pg</Code> driver returns it as a string, because a
                bigint doesn’t fit a JavaScript number. A mock that returns <Code>{'{ count: 3 }'}</Code> hides it. Quiz
                1 shows the real value.
              </Trap>
              <Trap title="AI-written tests mock first">
                Generated suites often mock every import, then assert that the mock returned what it was told to. Before
                approving one, ask which test would fail if the column, route or field name were wrong. See also{' '}
                <LessonLink course="testing" slug="test-doubles">
                  Test doubles
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 20 with <Code>node:test</Code> and a fresh PostgreSQL 18 database, through a
                small reporter that prints ✔ / ✖ lines without timings.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve the first test? What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. count(*) is a bigint and pg returns it as the string '3'. The mock returns the number 3, so the mocked test passes and the real one fails on strictEqual. Fix the code (Number(...) or count(*)::int) and test it against the database."
              />
              <Quiz
                filename="predict.js"
                question="welcome() reads user.mail, but users have email. Which tests pass?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The spy counts one call, so the first test passes: it only checks that send was called. The second reads the arguments and finds undefined. A spy is only as good as what you assert about its calls."
              />
              <Quiz
                filename="predict.js"
                question="The first test replaces Math.random. What happens in the second?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="mock.method from the module isn’t restored when the test ends, so Math.random still returns 0.99 and every roll is 6. Use t.mock.method (restored after the test) or call mock.restoreAll() in afterEach."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
