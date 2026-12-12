import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function GracefulShutdownLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="graceful-shutdown.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'listening / waiting' },
          { swatch: 'bg-micro', label: 'done' },
          { swatch: 'bg-webapi', label: 'signal from the OS' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'refused' },
          { swatch: 'bg-neutral', label: 'idle / closed' },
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
              A server holds things open: a listening socket, client connections with requests half-served, a database
              pool. Shutting down gracefully means releasing them in <Term>reverse order of need</Term>: stop taking new
              work, let the work already inside finish, then close what that work was using, then exit. SIGTERM is the
              polite request to do that; SIGKILL, which follows if you take too long, can't be caught.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="server.close()">
                closes the listening socket immediately and calls back once every open connection has ended. It does not
                end connections that are still busy.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="In-flight request">
                a connection with a response not yet sent. It is the reason to wait at all.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Resources">
                database pools, queues, file handles. Close them after the server, so no request can still be using
                them.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Exit">
                <Code>process.exit(0)</Code> once everything is released, and an <Code>.unref()</Code>'d timer that
                forces <Code>exit(1)</Code> if the clean path gets stuck.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Register process.on(\'SIGTERM\') (and SIGINT for Ctrl+C) once, at startup. A listener replaces the default of dying immediately.',
                'Stop accepting first: server.close(). Health checks should start failing too, so the load balancer stops sending traffic.',
                'Wait for in-flight requests, but not forever: arm a hard-exit timer shorter than the orchestrator\'s grace period (Kubernetes: 30 s by default).',
                'Close databases, queues and other clients only after the server has drained.',
                'Make shutdown idempotent: a second signal must not run the sequence twice.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Keep-alive sockets hold close() open">
                Since Node 19 the default HTTP agent keeps connections alive. <Code>server.close()</Code> closes the
                connections that are idle at that moment, but a socket that was busy then and goes idle afterwards stays
                open, so the callback never fires. Call <Code>server.closeIdleConnections()</Code> after in-flight
                requests finish, send <Code>Connection: close</Code> while shutting down, or use{' '}
                <Code>server.closeAllConnections()</Code> as a last step.
              </Trap>
              <Trap title="The hard-exit timer needs .unref()">
                Without <Code>.unref()</Code>, the 5 s timer itself is an open handle: even after everything else closes,
                a process that waits for the loop to empty would sit there until it fires. With it, the timer only acts
                if something else is still holding the process.
              </Trap>
              <Trap title="SIGTERM on Windows">
                Windows has no real SIGTERM. <Code>process.kill(pid, 'SIGTERM')</Code> terminates the target at once,
                and no listener runs; Ctrl+C in a console does raise <Code>SIGINT</Code>. That is why this lesson calls
                the listener with <Code>process.emit('SIGTERM')</Code>. On Linux, <Code>kill -TERM</Code> runs it.
              </Trap>
              <Trap title="npm start may swallow the signal">
                When <Code>npm</Code> or a shell script is PID 1 in a container, the signal goes to it, not to Node.
                Run <Code>node server.js</Code> directly in the container command, or use an init such as{' '}
                <Code>tini</Code>, so your listener actually receives SIGTERM.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="The default agent this time: does close() call back?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The client uses the default keep-alive agent. When close() runs, the request is still being served, so its socket is not idle and stays open. After the response it becomes idle, but close() already did its one sweep, so the callback never fires and only the hard-exit timer ends the process."
              />
              <Quiz
                question="Two signals, two calls to shutdown: what prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The first close() stops the server. The second finds it already closed and passes ERR_SERVER_NOT_RUNNING to its callback. A guard flag (if (closing) return) keeps a real shutdown from running twice."
              />
              <Quiz
                question="An unref'd deadline: when does this process exit?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The 100 ms timer is the only thing keeping the loop alive. When it fires and nothing is left, Node exits with 0 at once; the unref'd 1 s timer doesn't count as work to wait for, so 'forced exit' never prints."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
