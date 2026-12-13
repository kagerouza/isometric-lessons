import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CommitsAreSnapshotsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="commits-are-snapshots.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the object this step is about' },
          { swatch: 'bg-macro', label: 'stored in .git, at rest' },
          { swatch: 'bg-micro', label: 'reused: the same id in a newer snapshot' },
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
              A <Term>commit</Term> is a small object that names one <Term>tree</Term> (the whole project at that
              moment), its parent commit, an author, a committer and a message. A tree lists file names, modes and the
              ids of the blobs or subtrees they hold. So every commit is a complete <Term>snapshot</Term>, not a list of
              changes. It stays cheap because anything that didn’t change has the same id and is stored once.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Commit">
                <Code>tree</Code>, <Code>parent</Code> (none for the first, two for a merge), <Code>author</Code>,{' '}
                <Code>committer</Code>, message. Change any of it and the commit gets a different id.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Tree">
                one line per entry: mode, type, id, name. Folders are trees inside trees. Names and the executable bit
                live here, not in blobs.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Reuse">
                an unchanged file or folder keeps its id, so a new snapshot only adds objects for what changed, plus one
                tree per changed folder up to the root.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A commit is a snapshot of every file. The diff you see is worked out by comparing two trees.',
                'Same tree id means same content, all the way down. Git compares ids first and only diffs blobs whose ids differ.',
                'Renames and copies are not recorded. git log, show and diff guess them from content, so a rename plus a big edit shows as a delete and an add.',
                'A commit id covers its tree, parents, author, dates and message: change any of them (amend, rebase) and you get a new commit.',
                'Use git cat-file -p on a commit, then on its tree, to see exactly what a commit holds.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Rename and edit in separate commits">
                Rename detection needs the old and new content to be at least 50% alike by default. Rename in one commit
                and edit in the next, and <Code>git log --follow</Code> and blame keep the file’s history.
              </Trap>
              <Trap title="Squashing doesn’t save space">
                Intermediate commits cost a commit object and a few trees each, plus the file versions you committed.
                Squashing can tidy a history; it hardly changes the size of the repository.
              </Trap>
              <Trap title="An empty commit has the same tree">
                <Code>--allow-empty</Code> makes a new commit with its parent’s tree. That is enough to trigger CI, and
                it also shows that commits and trees are separate objects.
              </Trap>
              <Trap title="What the terminal shows">
                Real git in a fresh folder with a fixed name and clock, so the ids are the same on every run. The small{' '}
                <Code>abbr</Code> helper cuts 40-character ids to 7; git’s own short ids are the same first 7.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this pull request note? It says four commits stored 12 copies of the files. How many objects are there?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. 14 objects: 4 commits, 4 trees (config.json changes each time) and 6 blobs: app.js, README.md and four versions of config.json. The unchanged files are one blob each, shared by every tree."
              />
              <Quiz
                filename="predict.sh"
                question="An empty commit is made to trigger CI. What does git log print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Two commits with different ids and the same tree. The new commit has a different parent, time and message, so a different id, but it names the very same snapshot."
              />
              <Quiz
                filename="predict.sh"
                question="The file is renamed and every line rewritten in one commit. What does git show --stat print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A delete and an add. Nothing records the rename; git guesses it from similar content, and these two files share nothing. Renaming in its own commit keeps the history easy to follow."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
