import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MinimalReproLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="minimal-repro.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'left out by this try' },
          { swatch: 'bg-macro', label: 'still in the input' },
          { swatch: 'bg-micro', label: 'check passes' },
          { swatch: 'bg-webapi', label: 'check fails / the cause' },
          { swatch: 'bg-neutral', label: 'input and counter' },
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
              A <Term>minimal reproduction</Term> is the smallest input, and the least code, that still shows the
              bug. You get there mechanically: write a check that answers “does it still fail?”, then remove things
              and keep every removal after which the answer is still yes. When nothing else can go, what is left is
              usually the explanation.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="The check">
                fast, automatic and deterministic. If it fails only sometimes, make it reliable first (fix the seed,
                the clock, the order), or every conclusion is noise.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Bisecting">
                keep the half that fails. Fast (log₂ n tries) when one thing causes the bug, as with a bad commit in a
                history (<Code>git bisect</Code>).
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Removing chunks">
                when the bug needs two things together, both halves pass. Removing smaller and smaller chunks (delta
                debugging) still finds the minimal set.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Write the failing check before you change anything. It is also your regression test afterwards.',
                'Each try starts from a clean state: new process, fresh data, no caches left from the last try.',
                'Shrink the input, then the code: delete calls, options and dependencies until the bug would vanish.',
                'For "it worked last week", bisect the history: git bisect run <check> finds the first bad commit.',
                'Stop when every remaining piece is needed. Then read the code those pieces touch.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Fixing before reproducing">
                A change that makes the symptom go away without a repro is a guess. Ask for (or write) the check
                first; it is the only proof that a fix fixed the bug.
              </Trap>
              <Trap title="Flaky checks lie both ways">
                If the bug shows once in five runs, a single passing run says nothing. Run each try several times, or
                remove the randomness first.
              </Trap>
              <Trap title="Shrinking the wrong thing">
                If the check also fails for a different reason (a typo in the trimmed input, a missing field), the
                shrinker happily finds that bug instead. Check the error message too, not only “it failed”.
              </Trap>
              <Trap title="What the console shows">
                The sample’s shrink() is a simple version of delta debugging. Property-testing tools such as
                fast-check shrink failing inputs the same way. Run it with Node 26.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The bug needs lines 3 and 6 together. What does plain bisecting print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Neither half contains both 3 and 6, so neither fails and the loop stops at the first split, having learned nothing. That is why the lesson's shrink() removes smaller chunks instead of only keeping halves."
              />
              <Quiz
                filename="predict.js"
                question="Version 0 works and 63 does not. Which version is found, after how many runs?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each run halves the range between the last good and the first bad version: 63 versions need ⌈log₂ 63⌉ = 6 runs. git bisect does exactly this over commits."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this repro script? What do the two lines print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The same input ['abc', 'de'] passes first and fails later, because the cache keeps state between tries. A shrinker driven by this check would draw wrong conclusions. Don't approve it: build a fresh cache (or process) for every try."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
