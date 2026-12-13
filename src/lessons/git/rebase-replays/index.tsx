import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RebaseReplaysLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="rebase-replays.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'this step’s commit or ref' },
          { swatch: 'bg-macro', label: 'a commit / origin’s copy' },
          { swatch: 'bg-micro', label: 'a branch / a local copy' },
          { swatch: 'bg-webapi', label: 'overwritten / the same change twice' },
          { swatch: 'bg-neutral', label: 'no branch of Ana’s points to it' },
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
              A commit’s id covers its parent, so a commit can never be moved. <Term>Rebase</Term> takes the changes of
              each commit on your branch and <Term>replays</Term> them, one by one, on top of another commit. Every
              replayed commit is new, with a new id; then the branch is moved to the last one. The old commits are
              untouched. Anyone who has them, or built on them, still has them, and to git they are a different history.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="New ids">
                same change, same message, same author, but a new parent and committer date, so a new id. Compare ids
                before and after: none of them survive, unless there was nothing to replay onto.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="The old commits stay">
                nothing points to them from your branch, but they are in the store, and in the reflog as{' '}
                <Code>topic@{'{1}'}</Code> or <Code>ORIG_HEAD</Code>. That is how a bad rebase is undone.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Shared commits split history">
                once someone else has the old commits, a rebase plus force-push leaves them on a history that no longer
                exists. Their next pull merges old and new, and every change appears twice.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Rebase what is yours">
                rebasing local commits that nobody else has is safe and keeps history readable. Rebasing a branch others
                work on needs everyone to agree, and <Code>--force-with-lease</Code>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Rebase only commits that you haven’t pushed, or that nobody else has built on.',
                'After a rebase, a plain push is refused. That refusal is the warning: think before adding -f.',
                'If you must force-push a shared branch, use --force-with-lease and tell the people who use it.',
                'When the branch you pulled from was rebased, use git pull --rebase (or rebase onto the new tip) instead of merging old and new.',
                'Undo a rebase with git reset --hard ORIG_HEAD right away, or find the old tip in git reflog later.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Conflicts once per commit">
                A merge resolves a conflict once. A rebase replays each commit, so the same conflict can come back for
                every commit that touches those lines. <Code>git rerere</Code> remembers resolutions and reapplies them.
              </Trap>
              <Trap title="Picked commits are dropped">
                If a commit’s change is already on the new base (cherry-picked earlier), rebase skips it. That is
                usually right, but a commit can disappear from the branch without a conflict to tell you.
              </Trap>
              <Trap title="--onto moves part of a branch">
                <Code>git rebase --onto main old-base topic</Code> replays only the commits after <Code>old-base</Code>.
                Use it when topic was started from another branch you don’t want to bring along.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh temporary folder: a bare repository as origin and Ben’s clone next to it, with fixed
                names and clock so ids don’t change between runs. Lines starting with <Code>$</Code> are the commands.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this suggestion: “rebase topic on main and force-push”? Ben pushed W to topic, which Ana hasn’t fetched. What is on origin’s topic afterwards?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Ana’s rebased topic was built from her copy, which never had W, and -f replaced origin’s branch with it. Ben’s W is gone from origin. --force-with-lease would have refused, because origin’s topic was not where Ana last saw it."
              />
              <Quiz
                filename="predict.sh"
                question="main has no new commits. How many of topic’s three ids are the same after the rebase?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="All three. topic already starts from main’s tip, so there is nothing to replay and git leaves the branch alone. Ids change only when commits are actually rewritten."
              />
              <Quiz
                filename="predict.sh"
                question="The fix was cherry-picked to main earlier. Which commits are on topic, on top of main, after the rebase?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Only feature. Rebase noticed that fix’s change is already on main and skipped it, without a conflict or (with the hint turned off) a message."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
