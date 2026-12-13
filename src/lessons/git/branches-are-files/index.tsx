import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BranchesAreFilesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="branches-are-files.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'changed this step' },
          { swatch: 'bg-micro', label: 'a ref: HEAD or a branch' },
          { swatch: 'bg-macro', label: 'a commit, stored' },
          { swatch: 'bg-webapi', label: 'detached / about to be lost' },
          { swatch: 'bg-neutral', label: 'no name reaches it any more' },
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
              A <Term>branch</Term> is a file in <Code>.git/refs/heads</Code> holding one commit id. <Term>HEAD</Term>{' '}
              is a file holding the name of the branch you are on. Committing writes a new commit whose parent is the
              current one, then rewrites the branch file HEAD names. Nothing else moves. Most surprises with branches
              come from forgetting how little there is.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Branch">
                <Code>refs/heads/main</Code> contains an id and a newline. Creating, renaming or deleting a branch
                touches only that file; the commits don’t change.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="HEAD">
                normally <Code>ref: refs/heads/main</Code>. <Code>git switch</Code> rewrites it and updates the folder
                to that commit’s snapshot.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Detached HEAD">
                HEAD holds an id directly (after switching to a tag, a commit or during a rebase). Commits made there
                are only reachable through HEAD until you give them a branch.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Unreachable">
                a commit no branch, tag or HEAD leads to. It isn’t deleted, but log doesn’t show it and garbage
                collection removes it eventually.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A branch is a movable name for one commit. A commit doesn’t know which branches contain it.',
                'Only the branch HEAD names moves when you commit. Other branches stay where they are.',
                'Before committing in detached HEAD, create a branch: git switch -c name. Afterwards still works, as long as you do it before switching away.',
                'Deleting a branch deletes a name, not commits. They stay in .git until gc, and the reflog remembers them.',
                'Branch names are paths: feature/login is a file inside a folder called feature, so a branch called feature can’t exist beside it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Packed refs">
                After <Code>git gc</Code> or a clone, many refs live in one file, <Code>.git/packed-refs</Code>, instead
                of separate files. Read refs with <Code>git rev-parse</Code> or <Code>git for-each-ref</Code>, not by
                opening files, in scripts.
              </Trap>
              <Trap title="Case on Windows and macOS">
                Because branches are files, <Code>Fix</Code> and <Code>fix</Code> are the same file on a
                case-insensitive disk. Two branch names that differ only by case cause confusing errors there.
              </Trap>
              <Trap title="CI checks out a detached HEAD">
                Most CI systems check out the commit being tested, not the branch. A build step that commits (a version
                bump, generated files) commits on a detached HEAD and the push needs an explicit target.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh folder with a fixed name and clock, so the ids are the same on every run. Commands
                run with <Code>-q</Code> except the last switch, so git’s own warning appears.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this release script? It patches v1 and then makes a release branch. What does the last log print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The hotfix was committed on a detached HEAD and left behind when the script switched to main. release is created at the tag v1, so it doesn’t contain the hotfix. Create the branch first (git switch -c release v1), then commit."
              />
              <Quiz
                filename="predict.sh"
                question="A branch with one commit is force-deleted. Is the commit still there?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Yes. -D removed the file refs/heads/fix; git even prints the id it held so you can recreate it with git branch fix 965a4db. The commit stays in .git/objects until garbage collection."
              />
              <Quiz
                filename="predict.sh"
                question="There is a branch feature/login. What happens when you create a branch called feature?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="It fails. feature/login is stored as the file login inside a folder refs/heads/feature, and a file named feature can’t exist where that folder is."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
