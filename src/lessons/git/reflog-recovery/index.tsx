import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReflogRecoveryLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="reflog-recovery.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'what this step changes or finds' },
          { swatch: 'bg-micro', label: 'a branch, or work that is safe' },
          { swatch: 'bg-macro', label: 'stored, at rest' },
          { swatch: 'bg-webapi', label: 'looks lost: only the reflog or fsck reaches it' },
          { swatch: 'bg-neutral', label: 'never stored: nothing to recover' },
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
              Commands like <Code>reset --hard</Code>, <Code>commit --amend</Code>, <Code>rebase</Code> and{' '}
              <Code>branch -D</Code> don’t delete commits. They move or remove names. The commits stay in{' '}
              <Code>.git/objects</Code>, and the <Term>reflog</Term> records every position HEAD and each branch has
              had, so you can find the id and point a name at it again.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="git reflog">
                where HEAD has been, newest first: <Code>HEAD@{'{1}'}</Code> is one move ago.{' '}
                <Code>git reflog show main</Code> lists one branch’s history.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Get it back">
                <Code>git branch rescue HEAD@{'{1}'}</Code> (safest), <Code>git reset --hard HEAD@{'{1}'}</Code>, or
                read a single file with <Code>git show HEAD@{'{1}'}:path</Code>.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="git fsck">
                finds objects nothing points to, including dropped stashes and blobs from <Code>git add</Code> that were
                never committed.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Out of reach">
                changes that were never added or committed. Git never had them; only your editor’s history might.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'When something looks lost, stop running commands and read git reflog first.',
                'Prefer git branch rescue <id> over reset: it brings the work back without moving anything else.',
                'The reflog is local and expires (90 days, 30 for unreachable entries by default). Recover soon, and don’t expect it on a fresh clone or on CI.',
                'Before a risky command (reset --hard, rebase, checkout of files), commit or stash. Anything git stored can come back.',
                'git fsck --no-reflogs finds dangling commits and blobs, including dropped stashes.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="reset --hard destroys uncommitted edits">
                It is one of the few common commands that lose work for real (with git restore and checkout -- file):
                changes in the folder that were never added are overwritten. Staged changes can still be found as
                dangling blobs.
              </Trap>
              <Trap title="Deleting a branch deletes its reflog">
                <Code>git reflog show fix</Code> stops working after <Code>branch -D fix</Code>. HEAD’s reflog still has
                the commits if you were on that branch, which is usually enough.
              </Trap>
              <Trap title="ORIG_HEAD">
                reset, merge and rebase save where HEAD was before them in <Code>ORIG_HEAD</Code>, so{' '}
                <Code>git reset --hard ORIG_HEAD</Code> undoes the last of them, until the next one overwrites it.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh folder with a fixed name and clock. The fsck line is cut to its first 23 characters;
                the full id is applied with <Code>{'${lost##* }'}</Code>, which keeps the last word.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve the assistant’s plan to rewrite the feature? What does the last command print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. --amend makes a new commit and moves main to it; the original is still there, one reflog entry back. HEAD@{1}:app.js reads the file from it. git reset --hard HEAD@{1} restores the whole commit."
              />
              <Quiz
                filename="predict.sh"
                question="A file was staged, edited again, then reset --hard. What can fsck bring back?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The staged version: git add stored it as a blob, and nothing points to it now. The later edit was only in the folder, so it is gone for good."
              />
              <Quiz
                filename="predict.sh"
                question="The branch fix is force-deleted with its only commit. What is HEAD@{1}?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="HEAD@{0} is the switch back to main; one move before that, HEAD was on the fix commit. Deleting the branch removed its name and its own reflog, not HEAD’s record, so git branch fix HEAD@{1} restores it."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
