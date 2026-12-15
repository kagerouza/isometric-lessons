import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function StreamsAndRedirectionLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="streams-and-redirection.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the redirection in focus' },
          { swatch: 'bg-macro', label: 'a stream at rest' },
          { swatch: 'bg-micro', label: 'landed where you meant' },
          { swatch: 'bg-webapi', label: 'landed somewhere else' },
          { swatch: 'bg-neutral', label: 'discarded' },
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
              A process doesn’t write to “the screen”. It writes to numbered <Term>file descriptors</Term>: 1 is{' '}
              <Term>stdout</Term>, 2 is <Term>stderr</Term>, 0 is <Term>stdin</Term>. Each one points somewhere: the
              terminal, a file, a pipe. Redirections change where they point, before the command starts, one at a time
              from left to right.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="> and 2>">
                <Code>&gt; f</Code> points fd 1 at a file (emptying it first), <Code>2&gt; f</Code> points fd 2,{' '}
                <Code>&gt;&gt; f</Code> appends instead of emptying.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="2>&1 copies, it doesn’t link">
                it makes fd 2 point wherever fd 1 points <em>at that moment</em>. Later moves of fd 1 don’t take fd 2
                along. So <Code>&gt; f 2&gt;&amp;1</Code> sends both to the file and <Code>2&gt;&amp;1 &gt; f</Code>{' '}
                doesn’t.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="A pipe is fd 1 only">
                <Code>a | b</Code> connects a’s stdout to b’s stdin. a’s errors still go to the terminal unless you add{' '}
                <Code>2&gt;&amp;1</Code> before the pipe.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="/dev/null">
                a file that throws everything away. Useful for noise, risky for errors.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'To capture everything, write > file 2>&1 (or &> file in bash). Put the file first, then 2>&1.',
                'Write your own errors to stderr (echo "msg" >&2) so they stay visible when someone pipes or redirects your output.',
                'Never redirect into a file you are reading in the same command: sort f > f empties f before sort reads it. Write to a new file and move it.',
                'Use >> for logs you append to; > empties the file every time.',
                'Before adding 2>/dev/null, ask which errors you are hiding. Prefer handling the case (test -f, || true with a comment).',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Output order changes in a pipe">
                Many programs buffer stdout when it isn’t a terminal but write stderr at once. Piped into a file or{' '}
                <Code>tee</Code>, error lines can appear before output that was printed earlier. Python’s{' '}
                <Code>-u</Code> and <Code>stdbuf -oL</Code> turn the buffering off.
              </Trap>
              <Trap title="sudo and redirection">
                <Code>sudo echo x &gt; /etc/file</Code> fails: the redirection is done by your shell, as you, before
                sudo runs. Use <Code>echo x | sudo tee /etc/file</Code>.
              </Trap>
              <Trap title="set -o noclobber">
                With <Code>noclobber</Code> on, <Code>&gt;</Code> refuses to overwrite an existing file and{' '}
                <Code>&gt;|</Code> forces it. It protects interactive shells from a typo that empties a file.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder. Its own
                stdout and stderr go to the same terminal in the order they were written, as in an interactive shell.{' '}
                <Code>paste -sd' '</Code> joins a file’s lines with spaces so one line shows the whole file.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this backup job? It is meant to keep every message in backup.log."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. 2>&1 ran first, while stdout still pointed at the terminal, so stderr went to the terminal. Then stdout moved to the file. The one line that mattered, disk full, is missing from the log. Write > backup.log 2>&1."
              />
              <Quiz
                filename="predict.sh"
                question="How many lines does list.txt have at the end?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The shell opens list.txt for writing, which empties it, before sort starts. sort then reads an empty file. Write to list.sorted and mv it over, or use sort -o list.txt list.txt, which reads everything first."
              />
              <Quiz
                filename="predict.sh"
                question="Three writes to the same file. What is in it?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Each > empties the file before writing, so b replaced a. >> appends, so c goes after b."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
