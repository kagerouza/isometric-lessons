import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CherryPickDuplicatesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="cherry-pick-duplicates.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s commit / the merge base' },
          { swatch: 'bg-macro', label: 'a commit / the patch id' },
          { swatch: 'bg-micro', label: 'a branch / matched by patch id' },
          { swatch: 'bg-webapi', label: 'the same change twice / a conflict' },
          { swatch: 'bg-neutral', label: 'line b unchanged' },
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
              <Term>cherry-pick</Term> takes the change one commit made and applies it somewhere else as a new commit.
              The new commit has a different parent and date, so a different id: git now has two unrelated commits with
              the same change. Some commands notice by comparing <Term>patch ids</Term>, a hash of the diff. Merge
              doesn’t: it only compares the two tips with their merge base, where the change isn’t shared.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Two ids, one change">
                the original and the copy live on separate branches. When those branches meet, the same lines have been
                changed on both sides since the base, and any later edit to them becomes a conflict.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Patch id">
                <Code>git patch-id</Code> hashes a diff without line numbers or whitespace. Rebase,{' '}
                <Code>git cherry</Code> and <Code>log --cherry-mark</Code> use it to skip or mark copies. Context lines
                count, so the same fix in a slightly different file gets a different patch id.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Merge the fix instead">
                commit the fix where it is needed oldest (release, or a branch from the merge base) and merge that
                branch forward. Then both branches share one commit, and no copy exists.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Picking is still useful">
                for one urgent fix on a release line, a pick is fine. Add <Code>-x</Code> so the message records which
                commit it came from, and expect to resolve it once more later.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use git cherry-pick -x: it adds “(cherry picked from commit …)” to the message, so reviewers can find the original.',
                'Prefer fixing on the oldest branch that needs it and merging forward over picking backwards.',
                'Reverting a pick only undoes the copy. The original is still on its branch, and still arrives with the next merge.',
                'Before picking a range, check git cherry -v: commits marked - are already there by patch id.',
                'If many commits need picking, the branches have drifted too far apart: merge, or rebase the branch you own.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An empty pick">
                Picking a commit whose change is already there leaves nothing to commit, and git stops to ask. That is
                your sign that the change was already copied, maybe by someone else.
              </Trap>
              <Trap title="Merged-away duplicates">
                If both copies make exactly the same change and nothing touches those lines again, the later merge is
                clean and the duplicate goes unnoticed, apart from two commits in log with the same message.
              </Trap>
              <Trap title="Picking a merge commit">
                <Code>git cherry-pick -m 1 &lt;merge&gt;</Code> copies everything a merged branch brought in, squashed
                into one commit. The branch’s own commits stay unshared, so merging it later duplicates all of them.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh temporary folder with fixed names and clock, so ids are the same every time.
                cherry-pick’s output is cut to its first line, and patch-id to the first seven characters of the patch
                id.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this pull request? It reverts the picked fix on release and claims merging release into main removes it there too. What is in f.txt on main after the merge?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Since the base, release changed nothing in total (pick, then revert), while main changed b to b-fix. A three-way merge keeps the only change it sees: main’s fix. To remove it from main, revert c2b007f on main."
              />
              <Quiz
                filename="predict.sh"
                question="git cherry lists release’s commits that aren’t on main, with + or -. What does it print, oldest first?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The picked fix gets -: main already has a commit with the same patch id. The release notes get +: nothing on main matches. git cherry -v adds the ids and messages."
              />
              <Quiz
                filename="predict.sh"
                question="The same one-line fix is picked onto a release branch whose file has two extra lines at the top. How many different patch ids are there?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Two. Line numbers are ignored, but the three lines of context around the change are hashed, and on release they include y from the header. Rebase and git cherry then treat the copy as new work."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
