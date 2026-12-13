import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BisectLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="bisect.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'checked out and tested now' },
          { swatch: 'bg-macro', label: 'not tested yet / the test script' },
          { swatch: 'bg-micro', label: 'tested good' },
          { swatch: 'bg-webapi', label: 'tested bad / the first bad commit' },
          { swatch: 'bg-neutral', label: 'ruled out without a test' },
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
              <Term>git bisect</Term> is binary search over history. Give it one commit where things are broken and one
              where they worked. It checks out the commit halfway between and asks: good or bad? Each answer rules out
              half of what is left, so a thousand commits need about ten tests. With <Code>git bisect run</Code> a
              script answers instead of you: exit 0 for good, 1 to 127 for bad, 125 for “can’t test this one”.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Halve the range">
                bisect tests the middle commit, never every one. Seven candidates took three tests; 64 take six. The
                cost grows with the log of the number of commits.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Good means everything before it">
                bisect assumes the history went good, good, …, bad, bad: once broken, it stays broken. A bug that comes
                and goes breaks that assumption and gives a wrong answer.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The test decides">
                bisect trusts the script completely. If it fails for any other reason (a missing file, a build error, a
                flaky network call), bisect follows that failure instead of your bug.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Skip what you can’t test">
                exit 125, or <Code>git bisect skip</Code>, leaves a commit out. If the answer is next to a skipped
                commit, bisect lists every candidate instead of guessing.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Write the test first and check it by hand: it must pass on the good commit and fail on the bad one.',
                'Make the test fail only for this bug. Anything else that can fail (build, setup, older features) should exit 125.',
                'Keep the test script outside the repository, or untracked, so checking out old commits doesn’t change or remove it.',
                'Read the commit bisect names and confirm it: does reverting it on main fix the bug?',
                'Always finish with git bisect reset, or you stay on a detached HEAD in the middle of history.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Merges complicate the answer">
                In a history with merges, the first bad commit can be a merge whose two parents were each fine: the bug
                is in how they combine. bisect will name the merge, and the fix is in neither branch alone.
              </Trap>
              <Trap title="Small commits make better answers">
                bisect can only point at a commit. If that commit is a 2,000-line “misc changes”, you still have to
                search inside it. History made of small, working commits is what makes bisect useful.
              </Trap>
              <Trap title="Terms other than good and bad">
                <Code>git bisect start --term-old=fast --term-new=slow</Code> searches for when something changed, not
                only for bugs, for example the commit that made a page slow.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh temporary folder with fixed names and clock, so ids are the same every time. The
                sample shortens bisect’s 40-character ids with <Code>sed</Code> and stops the run’s output after its
                verdict.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve a fix based on this bisect? The suggested test also needs a feature that only exists from c7. Which commit does bisect blame?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Every commit before c7 fails the test because step 7 is missing, not because of the bug, so bisect blames c2, the first commit after the one you called good. The test must exit 125 when it can’t check, and fail only for total=-1."
              />
              <Quiz
                filename="predict.sh"
                question="64 commits, one bug. How many times does bisect run the test?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Six. 62 commits lie between the good and the bad one, and each test halves the candidates: 62 → 31 → 15 → 7 → 3 → 1 → 0. Checking them one by one could take 62 runs."
              />
              <Quiz
                filename="predict.sh"
                question="c5 can’t be tested, so the script exits 125 there. What does bisect run end with?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="c4 is good and c6 is bad, and the only commit between them was skipped. The bug came in with c5 or c6, and bisect says so instead of guessing. Test c5 by hand, or read both."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
