import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ChildProcessesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="child-processes.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running in the parent' },
          { swatch: 'bg-macro', label: 'bytes waiting in a pipe' },
          { swatch: 'bg-micro', label: 'delivered, exited' },
          { swatch: 'bg-webapi', label: 'child process, OS signal' },
          { swatch: 'bg-neutral', label: 'idle' },
        ]}
        az={{ steps: az.steps, legend: az.legend }}
        renderScene={(step, i) => <Scene step={step} stepIndex={i} />}
      />

      {lang === 'az' ? (
        <az.ArticleAz />
      ) : (
        <Article>
          <Section title="The mental model">
            <p>
              A child process is a separate program with its own memory, its own event loop and its own PID. The only
              things joining it to your script are <Term>pipes</Term> the OS sets up for its stdin, stdout and stderr,
              and the <Term>exit status</Term> the OS hands back when it ends. In the parent, each pipe is a stream, so
              output arrives as chunks whenever the child writes, not as lines and not all at once.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="spawn">
                starts the program directly (no shell) and returns a ChildProcess at once. You read{' '}
                <Code>child.stdout</Code> and <Code>child.stderr</Code> as Readable streams and write to{' '}
                <Code>child.stdin</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="exec">
                runs a command string through a shell, collects all output into strings, and calls you once at the end.
                Easy for short output; capped by <Code>maxBuffer</Code> (1 MiB by default).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Exit status">
                <Code>'exit'</Code> gets <Code>(code, signal)</Code>: a number and null when the child exits by itself,
                null and a signal name when something killed it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="fork">
                a spawn of another Node script with an extra <Term>IPC channel</Term>: <Code>child.send()</Code> and{' '}
                <Code>process.send()</Code> pass serialised messages both ways.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'spawn, exec and fork return immediately; the child runs in parallel with your script.',
                "stdout and stderr are separate pipes. Their chunks reach you independently, so their relative order is not guaranteed.",
                'A chunk is whatever bytes arrived together. Split on newlines yourself if you need lines.',
                "'exit' passes (code, signal); exactly one of them is null.",
                "Prefer 'close' over 'exit' when you need all output: 'close' waits until the child's stdio streams have closed too.",
                'A running child keeps the parent alive. Kill it, or unref() it, if the parent should be free to exit.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Windows has no real signals">
                On Linux and macOS, <Code>kill()</Code> sends SIGTERM and the child may catch it with{' '}
                <Code>process.on('SIGTERM')</Code> to clean up. On Windows, <Code>kill()</Code> with SIGTERM, SIGINT or
                SIGKILL ends the child outright and no handler runs, yet <Code>'exit'</Code> still reports{' '}
                <Code>null</Code> and the signal name you sent (checked with Node 26.15). Signals Windows cannot emulate,
                such as SIGUSR1, throw <Code>ERR_UNKNOWN_SIGNAL</Code>.
              </Trap>
              <Trap title="exec and user input">
                exec passes its string to a shell, so quotes, <Code>;</Code>, <Code>&amp;</Code> and <Code>$( )</Code> in
                user input become commands. Use <Code>spawn</Code> or <Code>execFile</Code> with an argument array; no
                shell parses those.
              </Trap>
              <Trap title="process.exit() in the child can cut output">
                On some platforms writes to a pipe are asynchronous, so output can still be queued when{' '}
                <Code>process.exit()</Code> runs. Setting{' '}
                <Code>process.exitCode</Code> and letting the child finish, as the sample does, flushes everything first.
              </Trap>
              <Trap title="A full pipe stalls the child">
                If nobody reads <Code>child.stdout</Code>, the OS pipe fills and the child blocks on its next write. With
                spawn, always consume or ignore (<Code>stdio: 'ignore'</Code>) the streams you do not need.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="The child exits with code 7. What does exec's callback get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="exec treats any non-zero exit code as a failure: err is an Error whose code property is the exit code, 7. The child printed nothing, so the buffered stdout is an empty string."
              />
              <Quiz
                question="Write to the child's stdin. What prints, in what order?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="child.stdin is a Writable on the parent's end of the child's stdin pipe. end('hello') queues the bytes and returns, so 'sent' prints first. The child reads them, writes HELLO to its stdout pipe, and that arrives later as a 'data' chunk."
              />
              <Quiz
                question="fork the same file and swap messages. What is the output?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="fork starts another Node process running this file, with an IPC channel next to the stdio pipes. send(21) is asynchronous, so 'sent 21' prints first. The child replies with process.send(42), then disconnect() closes the channel, its loop empties and it exits with code 0."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
