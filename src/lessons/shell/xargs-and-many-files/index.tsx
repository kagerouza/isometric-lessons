import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function XargsAndManyFilesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="xargs-and-many-files.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the rule or item in focus' },
          { swatch: 'bg-macro', label: 'input at rest' },
          { swatch: 'bg-micro', label: 'arrived whole, done' },
          { swatch: 'bg-webapi', label: 'split, refused, too long' },
          { swatch: 'bg-neutral', label: 'never ran' },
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
              <Code>xargs</Code> reads text on stdin, cuts it into <Term>arguments</Term> and runs a command with them,
              as many times as needed. Two things go wrong: where it cuts (by default on any blank, and it treats
              quotes and backslashes as quoting), and how many arguments fit in one <Code>exec</Code> (the kernel’s{' '}
              <Term>ARG_MAX</Term>). File names can contain spaces, quotes and even newlines, so text with one name per
              line is not a safe format for them.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Blank-separated by default">
                a name with a space becomes two arguments; one with an apostrophe stops xargs with "unmatched single
                quote".
              </KeyItem>
              <KeyItem swatch="bg-micro" name="NUL is the safe separator">
                <Code>find … -print0 | xargs -0</Code> uses the zero byte, which no file name can contain.{' '}
                <Code>sort -z</Code>, <Code>grep -z</Code> and <Code>git ls-files -z</Code> speak it too.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="-n and -P">
                <Code>-n1</Code> runs one argument per command; <Code>-P N</Code> runs N commands at once, and their
                output comes in finishing order.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Batches that fit">
                a glob or <Code>$(…)</Code> that grows past ARG_MAX fails with "Argument list too long". xargs (or{' '}
                <Code>find -exec … +</Code>) splits the list into command lines that fit.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Pipe file names with -print0 | xargs -0, or skip xargs and use find -exec cmd {} +.',
                'Add -r (GNU) so an empty input runs nothing; without it, xargs runs the command once with no arguments.',
                'With -P, write each job’s output to its own file or prefix its lines; never rely on the order.',
                'When a command fails with "Argument list too long", feed the list through xargs or find -exec … + instead of raising limits.',
                'Prefer a glob in bash (for f in *.log) for a handful of files: it never splits names.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="rm with a split name">
                <Code>find … | xargs rm</Code> on <Code>draft v2.tmp</Code> deletes a file called <Code>draft</Code> if
                one exists. Splitting doesn’t just fail; it can hit the wrong file. Same quoting problem as{' '}
                <LessonLink course="shell" slug="quoting-and-expansion">quoting and expansion</LessonLink>.
              </Trap>
              <Trap title="GNU and BSD differ">
                macOS ships BSD xargs: it doesn’t run the command on empty input (no <Code>-r</Code> needed) and has
                different limits. A script tested on a Mac can behave differently on a Linux CI runner.
              </Trap>
              <Trap title="-P and shared files">
                Parallel jobs writing to the same file or database row can interleave or race. See the{' '}
                <LessonLink course="conc" slug="check-then-act">concurrency course</LessonLink> before you parallelise
                anything that writes.
              </Trap>
              <Trap title="What the terminal shows">
                The script runs with bash and GNU xargs on real Linux (Ubuntu on GitHub Actions) in a fresh, empty
                folder. The -P3 order follows the sleeps, which are 0.2 s apart. The batch count depends on that
                machine’s limits.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this cleanup? What is left in the folder?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. xargs split ./draft v2.tmp into ./draft and v2.tmp: rm -f deleted the unrelated file draft and silently skipped v2.tmp, so the temp file survived. Use find . -name '*.tmp' -delete, or -print0 | xargs -0 rm -f."
              />
              <Quiz
                filename="predict.sh"
                question="-n2 limits each command to two arguments. What does echo print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="xargs runs echo three times: with a b, with c d, and with the one argument left, e."
              />
              <Quiz
                filename="predict.sh"
                question="The input is empty both times. What does GNU xargs run?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="GNU xargs runs the command once even with no input, so echo run prints. -r (--no-run-if-empty) skips it. With rm or a deploy command in place of echo, that one empty run can matter."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
