import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SignalsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="signals.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the command or signal in focus' },
          { swatch: 'bg-macro', label: 'running, at rest' },
          { swatch: 'bg-micro', label: 'handled, cleaned up' },
          { swatch: 'bg-webapi', label: 'killed, left behind' },
          { swatch: 'bg-neutral', label: 'not set up, never ran' },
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
              A <Term>signal</Term> is a small numbered message the kernel delivers to a process. For most signals the
              process can choose what happens: run a handler (in bash, a <Code>trap</Code>), ignore it, or let the{' '}
              <Term>default action</Term> run, which for TERM, INT and HUP is to end the process on the spot. Two
              signals can’t be caught: KILL and STOP. When a process dies from a signal, the shell reports its exit
              code as 128 + the signal number.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="TERM is a request">
                <Code>kill pid</Code> sends SIGTERM (15). Orchestrators, <Code>docker stop</Code> and systemd send it
                first and wait a grace period.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="A trap is your cleanup">
                <Code>trap '…' TERM</Code> (or <Code>EXIT</Code>) runs code before the script ends: remove locks and
                temp files, stop children, finish the current item.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="KILL skips your code">
                <Code>kill -9</Code> sends SIGKILL. No handler runs, nothing is flushed, locks stay. It’s what arrives
                when the grace period runs out.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="128 + n">
                exit 130 is Ctrl+C (INT, 2), 143 is TERM, 137 is KILL, often from the out-of-memory killer. Read an
                exit code above 128 as "died from a signal".
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Stop a process with plain kill (TERM) first, give it a few seconds, and only then kill -9.',
                'Put cleanup in trap … EXIT, which also runs when the script ends normally or fails with set -e, rather than repeating it in every branch.',
                'Inside a TERM trap, exit with 143 (or kill yourself with the same signal) so the caller still sees how you ended.',
                'Treat a lock or temp file left after exit 137 as expected: check for stale locks (is the pid in it still alive?) instead of trusting them.',
                'In containers, the process with PID 1 gets no default actions: a program that sets no handler ignores TERM there. Use exec in the entrypoint and handle TERM, or run under tini.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="bash waits for the foreground command">
                A trap runs only after the current command finishes. A script stuck in <Code>sleep 600</Code> handles
                TERM ten minutes late. Run long waits in the background and <Code>wait</Code> for them: <Code>wait</Code>{' '}
                returns as soon as a trapped signal arrives.
              </Trap>
              <Trap title="Node and Windows">
                On Linux, Node runs <Code>process.on('SIGTERM')</Code> handlers like a bash trap; see{' '}
                <LessonLink course="node" slug="graceful-shutdown">graceful shutdown</LessonLink>. On Windows there is no
                SIGTERM: the process just ends, which is why these samples run on Linux.
              </Trap>
              <Trap title="137 is often memory">
                A container that exits 137 with no one running kill was usually stopped by the kernel’s out-of-memory
                killer. Check <Code>dmesg</Code> or the orchestrator’s OOMKilled flag before you hunt for a bug in your
                shutdown code.
              </Trap>
              <Trap title="What the terminal shows">
                Each script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder. Bash
                normally prints a notice such as <Code>Terminated</Code> with the job’s pid when a background job dies;{' '}
                <Code>{'{ wait $pid; } 2>/dev/null'}</Code> hides it so the output is the same on every run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this CI job? The runner stops jobs that time out with kill -9. What is left in the folder?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The trap only handles TERM, and kill -9 sends KILL, which never reaches it. temp.db stays behind. Ask CI to send TERM first with a grace period, and make the next run cope with leftovers."
              />
              <Quiz
                filename="predict.sh"
                question="Two background jobs, two signals. What exit codes does wait report?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="HUP is signal 1 and KILL is 9; sleep has no handlers, so both end it, and the shell reports 128 + the number: 129 and 137."
              />
              <Quiz
                filename="predict.sh"
                question="The subshell traps EXIT, not TERM. What does it print when it gets TERM?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="bash runs the EXIT trap when a fatal signal ends it too, then dies from the signal, so the parent still sees 143. That is why trap … EXIT is the usual place for cleanup. It still won’t run for kill -9."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
