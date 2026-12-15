import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function OrphansAndPortsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="orphans-and-ports.sh"
        steps={steps}
        outputTitle="terminal"
        legend={[
          { swatch: 'bg-stack', label: 'the command in focus' },
          { swatch: 'bg-macro', label: 'running, holding the port' },
          { swatch: 'bg-micro', label: 'answered, stopped cleanly' },
          { swatch: 'bg-webapi', label: 'orphaned or refused' },
          { swatch: 'bg-neutral', label: 'gone, free' },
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
              Every process has a parent, but a signal goes to one process, not to the tree under it. Kill a parent
              and its children keep running: they become <Term>orphans</Term>, adopted by PID 1. A child that was
              listening on a port still holds it, so the next start fails with <Code>EADDRINUSE</Code>, "address
              already in use", and the old code keeps answering requests.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="One listener per address">
                only one socket can listen on 127.0.0.1:40123 at a time. The second <Code>listen</Code> fails, it
                doesn’t wait or take over.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Orphans outlive the parent">
                <Code>npm run dev</Code>, a shell wrapper or a test runner can die and leave its server behind. Ctrl+C
                in a terminal is different: it signals the whole foreground group.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Find the holder">
                <Code>lsof -iTCP:PORT -sTCP:LISTEN</Code> or <Code>ss -ltnp</Code> on Linux,{' '}
                <Code>lsof -i :PORT</Code> on macOS, <Code>netstat -ano</Code> on Windows. Then look at its command
                line before you kill it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Parents clean up">
                a parent that starts children should stop them: a trap that kills <Code>$(jobs -p)</Code>, a process
                group killed with <Code>kill -- -PGID</Code>, or a supervisor (systemd, Docker) that owns the tree.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'When a start fails with EADDRINUSE, find the process on the port and read its command line before killing anything.',
                'Kill by pid from lsof or ss, never by name: pkill node also stops every other Node program on the machine.',
                'A wrapper script that starts a server should exec it (exec node server.js), so signals reach the server directly.',
                'If a script must start background children, trap TERM and EXIT and kill $(jobs -p) there.',
                'Wait for a port by polling it (curl, nc -z) with a limit, not with a fixed sleep.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It works, but it’s the old code">
                The worst orphan doesn’t cause an error: you restart, the new server fails quietly in a log you don’t
                read, and the old one keeps serving. If a change "doesn’t show up", check who is listening.
              </Trap>
              <Trap title="TIME_WAIT is something else">
                After a server closes, its old connections can sit in <Code>TIME_WAIT</Code> for up to a minute. That
                blocks a new listener only without <Code>SO_REUSEADDR</Code>, which Node and most servers set. A{' '}
                <em>listening</em> process is the usual cause of EADDRINUSE.
              </Trap>
              <Trap title="Graceful shutdown lives in the child">
                Killing the tree is half the job: each child should still handle TERM and finish its requests. See{' '}
                <LessonLink course="shell" slug="signals">signals</LessonLink> and Node’s{' '}
                <LessonLink course="node" slug="graceful-shutdown">graceful shutdown</LessonLink>.
              </Trap>
              <Trap title="What the terminal shows">
                The script runs with bash on real Linux (Ubuntu on GitHub Actions) in a fresh, empty folder. The servers
                are a few lines of Node on 127.0.0.1; the script stops every process it starts, and prints command lines
                instead of pids, which change every run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sh"
                question="Would you approve this stop.sh? app.pid holds the pid of the app’s start script. Is the worker still running afterwards?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. stop.sh kills only the start script; its worker is orphaned and keeps running, holding whatever it held. Kill the process group, have the start script exec the app, or trap TERM there and stop its children."
              />
              <Quiz
                filename="predict.sh"
                question="Three starts on the same port, the first killed with -9 in between. What does each print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The second start fails while the first still listens. kill -9 ends the first, and the kernel closes its listening socket with it, so the third start gets the port straight away."
              />
              <Quiz
                filename="predict.sh"
                question="With job control on, the script kills the job’s whole process group. Is the inner sleep still alive?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="set -m puts each background job in its own process group, with the job’s pid as the group id. kill -- -PGID signals every process in that group, the parent bash and its sleep alike."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
