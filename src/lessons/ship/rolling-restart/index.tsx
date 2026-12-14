import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
  Code,
  KeyItem,
  KeyList,
  LessonLink,
  Rules,
  Section,
  Term,
  Trap,
  Traps,
} from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function RollingRestartLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="rolling-restart.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'a request or shutdown step in flight' },
          { swatch: 'bg-macro', label: 'a running instance, the pool' },
          { swatch: 'bg-micro', label: 'served / the safe order' },
          { swatch: 'bg-webapi', label: 'a dropped request / a stale pool' },
          { swatch: 'bg-neutral', label: 'stopped or drained' },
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
              A rolling deploy restarts instances one at a time, and two parties have to agree on when an instance
              stops: the instance itself and the load balancer in front of it. The load balancer only learns through
              its health check, which runs every few seconds. So the instance has to <Term>announce first and leave
              later</Term>: fail readiness, keep serving until the load balancer has noticed, then stop accepting
              connections and let the requests already inside finish. Close first and every request routed in the gap
              hits a closed port.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="1. Fail readiness">
                on SIGTERM, make <Code>/ready</Code> return 503. The server still accepts and serves everything.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="2. Wait">
                long enough for the load balancer to see it: check interval × failure threshold, plus a margin. Many
                setups do this wait in a <Code>preStop</Code> hook instead.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="3. Drain">
                <Code>server.close()</Code> stops new connections and calls back when in-flight requests are done.
                Since Node 19 it also closes idle keep-alive connections.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="4. Exit">
                close database pools and exit, all before the orchestrator’s grace period ends and SIGKILL arrives.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never call close() first on SIGTERM. Fail readiness, wait for the load balancer, then close.',
                'Make the wait at least the health check interval times its failure threshold.',
                'Set the grace period above the wait plus your slowest request; otherwise SIGKILL cuts them (quiz 3).',
                'Count dropped requests (502s at the load balancer) per deploy. It should be zero.',
                'Busy keep-alive connections keep close() waiting: send Connection: close on responses while draining.',
                'Exit on a timer too, so one stuck request cannot hold the old version up forever.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="“Graceful” is not enough">
                <Code>server.close()</Code> waits for requests already inside, but refuses every new connection at once.
                If the load balancer still routes to the instance, those requests fail (quiz 1).
              </Trap>
              <Trap title="Keep-alive connections">
                Before Node 19, <Code>close()</Code> waited for idle keep-alive connections too, often until a timeout;
                call <Code>server.closeIdleConnections()</Code> on older versions. A client that keeps sending on a busy
                connection keeps it open on any version until you answer with <Code>Connection: close</Code>.
              </Trap>
              <Trap title="Where the signal comes from">
                In a container, SIGTERM goes to PID 1. If that is a shell script or <Code>npm start</Code>, the signal
                may never reach Node. Start Node directly, or use an init such as tini.
              </Trap>
              <Trap title="What the console shows">
                Both instances and every request are real, on 127.0.0.1 in one process. The load balancer is{' '}
                <Code>send()</Code> (round robin) and <Code>healthTick()</Code>, one run of its health check on a fake
                clock. SIGTERM is delivered with <Code>process.emit</Code>, because Node on Windows never runs a SIGTERM
                handler; on Linux the orchestrator sends it. The shutdown handler itself is covered in{' '}
                <LessonLink course="node" slug="graceful-shutdown">
                  Graceful shutdown
                </LessonLink>{' '}
                in the Node course.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.mjs"
                question="Would you approve this pull request? On SIGTERM it closes the server, so in-flight requests finish. The load balancer's next health check is 5 seconds away. What does the next request routed to a get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. close() lets in-flight requests finish, but refuses new connections immediately, and the load balancer keeps sending a's share for up to 5 seconds. Fail readiness first and wait for the check before closing."
              />
              <Quiz
                filename="predict.mjs"
                question="close() is called while a request is being handled on a keep-alive connection. In what order do the lines print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="close() returns at once, the handler finishes and sends its response, and only when that connection is idle does Node 20 close it and call back. That is the drain: no request is cut, and nothing new gets in."
              />
              <Quiz
                filename="predict.js"
                question="The grace period is 30 seconds. The handler waits 10 seconds for the load balancer, and requests keep arriving until it notices. Which requests finish?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A request that arrives at 9 s and takes 25 s would end at 34 s, after SIGKILL at 30 s. The grace period has to cover the wait plus the slowest request, or long requests need their own shorter timeout."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
