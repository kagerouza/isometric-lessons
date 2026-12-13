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

export default function SnapshotTestsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="snapshot-tests.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'the saved snapshot file' },
          { swatch: 'bg-micro', label: 'a check that told the truth' },
          { swatch: 'bg-webapi', label: 'a bug / a pass the code didn’t earn' },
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
              A <Term>snapshot test</Term> saves today’s output and fails when tomorrow’s is different. It doesn’t know
              what the output should be, only what it was. So when it fails, a person decides whether the change is
              wanted, and if so updates the snapshot. Once updated, whatever the output now holds, bugs included, is the
              new expected value. A snapshot catches change; it takes a reader to catch a bug.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The saved file">
                written on the first run or with <Code>-u</Code>, compared on every other. Nobody checked it was right
                when it was written.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="An update over a bug">
                v2’s diff mixes a wanted change (colons) with a bug (no tax in the total). It reads as a format change,
                gets updated, and the snapshot passes from then on.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A focused assertion">
                <Code>total is 54</Code> checks one fact, fails with one line, and can’t be updated by a flag.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep snapshots small enough to read in a review. A 400-line snapshot gets updated, not read.',
                'Check the facts that matter (totals, permissions, error messages) with focused assertions, and use a snapshot only for “nothing else changed”.',
                'Never run -u to make a red suite green without reading the diff line by line.',
                'Review snapshot files in pull requests like code: a changed snapshot is a changed expectation.',
                'Remove ids, dates and random values before snapshotting, or every run is a new snapshot.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The real tools">
                Jest and Vitest’s <Code>toMatchSnapshot()</Code> write <Code>__snapshots__/*.snap</Code> files; inline
                snapshots (<Code>toMatchInlineSnapshot()</Code>) put the value in the test file, where a review can see
                it. Node 22.3 added <Code>t.assert.snapshot</Code>. The sample’s store is a temporary file with the same
                rules.
              </Trap>
              <Trap title="A snapshot written on day one is unchecked">
                The first run always passes: it writes whatever the code produced. If that was already wrong, the
                snapshot enshrines it. That is the same mistake as{' '}
                <LessonLink course="testing" slug="tests-that-cannot-fail">
                  an expected value computed by the code under test
                </LessonLink>
                .
              </Trap>
              <Trap title="Big diffs train people to press u">
                When every pull request changes a dozen snapshots for harmless reasons, updating them becomes a reflex.
                The one with a bug in it gets the same reflex.
              </Trap>
              <Trap title="Unstable values">
                An auto-increment id, <Code>Date.now()</Code>, a random token or the order of a Set from a different
                source makes the snapshot differ on every run (quiz 2). Replace them with fixed values or leave them
                out.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It updates receipt.snap. What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="It passes, because the saved snapshot was updated to the buggy output: Total 50 with tax 4. The diff in receipt.snap is where the review should have stopped. Ask for a focused test of the total."
              />
              <Quiz
                filename="predict.js"
                question="The snapshot is written on run 1 and compared on run 2. What happens?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The id comes from a counter, so run 2 produces id 2 and the snapshot fails with nothing wrong. Snapshots of values that change every run fail every run, and people learn to update them without looking."
              />
              <Quiz
                filename="predict.js"
                question="Today’s change renames Subtotal to Sub-total. Which test fails?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The snapshot fails on a wanted change; the focused test passes because the total is still 54. That is the right split: the snapshot asks a person to look, the assertion guards the fact."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
