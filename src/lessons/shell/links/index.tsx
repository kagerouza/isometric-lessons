import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LinksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="links.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the name or inode in focus' },
          { swatch: 'bg-macro', label: 'a name or inode at rest' },
          { swatch: 'bg-micro', label: 'read as meant, the fix' },
          { swatch: 'bg-webapi', label: 'dangling or in the wrong place' },
          { swatch: 'bg-neutral', label: 'gone' },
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
              A file is an <Term>inode</Term>: its data, size, owner and mode, but no name. A folder is a list that maps
              names to inodes. A <Term>hard link</Term> is one more entry in that list for the same inode. A{' '}
              <Term>symlink</Term> is a separate small file whose content is a path, which the kernel follows when you
              open it.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Hard link: another name">
                every name is equal, none is the original. The data stays until the last name is removed and no process
                has it open. Hard links can’t cross file systems or point to folders.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Symlink: a path">
                it can point anywhere, to folders, across disks, or to nothing at all. A relative path is resolved from
                the folder the link is in, not from where you made it.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Dangling">
                if the target is removed or renamed, the symlink still exists and every open through it fails with No
                such file or directory.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Switching atomically">
                a rename replaces a name in one step. Make the new symlink under a temporary name and{' '}
                <Code>mv -T</Code> it over the old one.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'To move a symlink that points to a folder, use ln -sfn, never ln -sf: without -n the new link lands inside the old folder.',
                'For a switch that live traffic must never miss, use ln -s new tmp && mv -T tmp current.',
                'Give symlinks absolute targets, or relative ones written from the link’s own folder (ln -s ../app.log logs/latest).',
                'To check whether two names are the same file, compare inodes (stat -c %i, ls -i), not contents.',
                'Remember that editors and sed -i usually write a new file and rename it: hard links to the old file keep the old content.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Deleting doesn’t free a file that is still open">
                rm only removes a name. A log a running process still writes to keeps its space until the process
                closes it; the disk lesson shows this.
              </Trap>
              <Trap title="cp and tar may follow links">
                <Code>cp -r</Code> copies a symlink as a link, but <Code>cp -L</Code> and some archive tools copy the
                target instead, so a backup can contain whole folders twice, or miss them.
              </Trap>
              <Trap title="Windows and Git Bash">
                Git Bash’s <Code>ln -s</Code> makes a copy unless Windows developer mode and{' '}
                <Code>MSYS=winsymlinks:nativestrict</Code> are set, so changing the target doesn’t show through the
                “link”. Git also checks out symlinks as plain text files on Windows by default.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder. Inode
                numbers change every run, so the sample prints only whether two names share one.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this deploy step? Which release does current serve afterwards?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. current points to a folder, so ln -sf creates releases/41/42 inside it and current still serves v41. Use ln -sfn, or better, ln -s releases/42 current.tmp && mv -T current.tmp current."
              />
              <Quiz
                filename="predict.sh"
                question="backup is a hard link to conf. After sed -i, what do the two names hold?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="sed -i writes the edited text to a new file and renames it to conf, so conf is now a new inode. backup still names the old inode, with the old content. A hard link only shares edits made in place."
              />
              <Quiz
                filename="predict.sh"
                question="The link is created from the folder that holds app.log. What does cat print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A relative symlink target is resolved from the link’s own folder. logs/latest points to logs/app.log, which doesn’t exist. Write ln -s ../app.log logs/latest, or an absolute path."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
