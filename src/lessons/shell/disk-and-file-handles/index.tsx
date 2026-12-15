import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DiskAndFileHandlesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="disk-and-file-handles.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the name, data or handle in focus' },
          { swatch: 'bg-macro', label: 'at rest' },
          { swatch: 'bg-micro', label: 'freed, allowed, the fix' },
          { swatch: 'bg-webapi', label: 'space still used, a limit hit' },
          { swatch: 'bg-neutral', label: 'gone or closed' },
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
              A file’s data stays on disk as long as anything still refers to it: a <Term>name</Term> in some folder,
              or an open <Term>file descriptor</Term> in some process. <Code>rm</Code> only removes a name. Every open
              file, socket and pipe a process holds is a descriptor, and each process may hold only a limited number of
              them.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Deleted but open">
                a log you delete while the app still writes to it keeps growing and keeps its space, with no name you
                can find. Only closing it (restarting the app) or truncating it frees the space.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="du and df measure different things">
                <Code>du</Code> walks names and adds up their sizes; <Code>df</Code> asks the file system how many
                blocks are used. Deleted-but-open files and sparse files make them disagree.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Finding them">
                <Code>/proc/&lt;pid&gt;/fd</Code> lists one process’s descriptors; <Code>lsof +L1</Code> lists every
                open file that has no name left.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The open-files limit">
                <Code>ulimit -n</Code> caps descriptors per process. Past it, every open, accept or connect fails with
                Too many open files (EMFILE).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'To free space from a log a running process writes, truncate it (: > app.log or truncate -s 0) instead of deleting it.',
                'Rotate logs with copytruncate, or tell the app to reopen its files (a signal such as SIGHUP) after the rename.',
                'When df says full and du finds nothing, look for deleted-but-open files with lsof +L1 before deleting anything else.',
                'Close what you open: a descriptor leak (files or sockets never closed) ends in Too many open files under load.',
                'Raise ulimit -n for servers on purpose (LimitNOFILE in systemd, ulimits in Docker), and watch the count of open descriptors.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Sparse files">
                A file can report a size far larger than the blocks it uses: <Code>truncate -s 1G</Code> creates a 1 GB
                file that takes no space until written. VM images and databases use this; copying them without{' '}
                <Code>--sparse</Code> can fill the disk.
              </Trap>
              <Trap title="Containers share the limit">
                A container’s open-files limit is set by its runtime, not by your shell. An app that works on your
                laptop can hit EMFILE in production because the limit there is 1024.
              </Trap>
              <Trap title="Windows">
                Windows usually refuses to delete a file that a process has open, so this whole problem only shows up on
                Linux and macOS servers.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder.{' '}
                <Code>sleep</Code> stands in for a running app holding the log open. Totals from df and du change with
                everything else on the machine, so the sample prints the file’s own size instead.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this cron job to fix a full disk? How much space is still used after rm?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The app still has app.log open, so deleting the name frees nothing, and the app keeps writing into a file nobody can see. Truncate it instead, or rotate with copytruncate."
              />
              <Quiz
                filename="predict.sh"
                question="The limit is 6 descriptors. Which paste succeeds?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="0, 1 and 2 are taken, so 3, 4 and 5 are left: three files fit. The fourth would need fd 6, which is past the limit, so that open fails with Too many open files."
              />
              <Quiz
                filename="predict.sh"
                question="A 1 GB file was just created. How big is it, and how many KB does du count?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="truncate sets the size without writing any data, so the file is sparse: 1 GB long and no blocks used. ls and stat report the size, du reports blocks."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
