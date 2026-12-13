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

export default function ChoosingInputsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="choosing-inputs.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-macro', label: 'an input waiting to be tried' },
          { swatch: 'bg-micro', label: 'a check that told the truth' },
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
              Inputs from the middle of the range all take the same path through the code, so ten of them prove about as
              much as one. Bugs live where the behaviour changes: at <Term>boundaries</Term>. For each input, find the
              places where the answer should change and test each side of them, then add the inputs that make no sense.
              Two happy-path tests and three edge tests are worth more than twenty happy-path tests.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Zero and empty">
                no items, an empty string, an empty array. Code written for “some” often does something odd with “none”:
                here, one empty page.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="One">
                the smallest real case. A loop that runs once, a list with a first and last item that are the same.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Exactly at the boundary, and one past">
                10 items is one full page, 11 is two. Off-by-one bugs only show on exact multiples and limits.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Invalid">
                zero, negative, NaN, a wrong type. Decide what should happen (throw, clamp, return an error) and test
                it, or the language decides for you: <Code>5 / 0</Code> is <Code>Infinity</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'For every input, list its edges before writing tests: empty, one, the boundary, one past it, the largest, invalid.',
                'Test both sides of every rule: the first value it applies to and the last one it doesn’t.',
                'Pick typical values on purpose to differ from edges: 25 and 7, not 10 and 20.',
                'Decide what invalid input should do and test that, rather than leaving it to Infinity and NaN.',
                'Use a table of cases (input, expected) so adding an edge is one line, and every case gets its own name in the report.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Strings have edges too">
                Empty, one character, two spaces in a row, leading or trailing spaces, non-ASCII letters, emoji (two
                UTF-16 units). Quiz 3 is about one of them.
              </Trap>
              <Trap title="Numbers have more than you think">
                0, −0, negative, fractions, <Code>NaN</Code>, <Code>Infinity</Code>, values above{' '}
                <Code>Number.MAX_SAFE_INTEGER</Code>, and money that doesn’t round cleanly.
              </Trap>
              <Trap title="Let a generator find the rest">
                Choosing edges by hand finds the bugs you can imagine.{' '}
                <LessonLink course="testing" slug="property-based">
                  Property-based tests
                </LessonLink>{' '}
                try hundreds of inputs you didn’t think of.
              </Trap>
              <Trap title="Review the inputs, not the count">
                An AI-written suite with fifteen tests often has fifteen happy paths. When reviewing, read the inputs
                column and look for 0, 1 and the limits.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this test? Ages 0 to 120, both included, are valid. What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="All three pass, and the function is wrong at both ends: > 0 and < 120 reject 0 and 120, which are valid. The tests use 30, −5 and 200, all far from the limits. Test 0, 120, −1 and 121."
              />
              <Quiz
                filename="predict.js"
                question="last() should return the last element. Which cases pass?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Only the empty array passes, and only by luck: a[a.length] is always one past the end, so it is always undefined. The edge case agreeing with the bug is why one edge is never enough. The fix is a[a.length - 1]."
              />
              <Quiz
                filename="predict.js"
                question="initials() takes a name. Which inputs pass?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Only the normal name. Two spaces make an empty word between them, and the empty string splits into one empty word; ''[0] is undefined, so toUpperCase throws. Filter empty words out, and decide what an empty name should return."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
