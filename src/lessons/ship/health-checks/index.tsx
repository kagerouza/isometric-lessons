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

export default function HealthChecksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="health-checks.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'a probe in flight' },
          { swatch: 'bg-macro', label: 'an endpoint not asked yet' },
          { swatch: 'bg-micro', label: 'healthy / the right decision' },
          { swatch: 'bg-webapi', label: 'failing / the wrong decision' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'where it goes wrong' },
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
              An orchestrator asks each instance two questions, and does something different with each answer.{' '}
              <Term>Liveness</Term>: is this process so broken that only a restart helps? <Term>Readiness</Term>: can it
              serve a real request right now? A failed liveness probe kills the process; a failed readiness probe only
              takes it out of the load balancer until it passes again. A health check is useful when its answer leads
              to the action that fixes the problem, so the two questions need two endpoints that check different
              things.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Lies">
                a <Code>/health</Code> that returns 200 without checking anything says “up” while every real request
                fails. Traffic keeps coming and no alert fires.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Liveness">
                checks only the process: the event loop answers, no fatal state was reached. No database, no other
                service: restarting can’t fix those.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Readiness">
                checks what this instance needs to do its job: a cheap query on its database pool, a warm cache, a
                finished startup. Failing it is normal during startup, shutdown and outages.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="The orchestrator">
                Kubernetes runs both probes on a timer, with a timeout and a failure threshold, and counts any status
                from 200 to 399 as a pass. Load balancers have their own health checks that act like readiness.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep liveness inside the process. If a restart would not fix it, it does not belong in liveness.',
                'Make readiness check the dependencies this instance needs and cannot do without, with a short timeout.',
                'Do not fail readiness for an optional or shared dependency; degrade that feature instead (quiz 1).',
                'Keep checks cheap: select 1, not count(*). Multiply by instances, probe rate and checkers (quiz 2).',
                'Fail readiness on purpose during startup and shutdown, so the load balancer stops sending first.',
                'Alert on what users see (error rate, latency), not only on probe results.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Shared dependencies take everything out">
                If every instance checks the same database or the same third-party API, they all fail readiness
                together, and the load balancer has nowhere to send anything. Pages that did not need that dependency
                go down too.
              </Trap>
              <Trap title="Caching the answer">
                Caching a readiness result makes probes cheap and blind: the instance keeps saying “ready” for the whole
                cache time after the database is gone (quiz 3). Keep the check cheap and the cache short, or none.
              </Trap>
              <Trap title="Probes without timeouts">
                A check that waits on a hung connection hangs the probe too. Give the dependency call its own timeout
                shorter than the probe’s (see{' '}
                <LessonLink course="conc" slug="timeouts">
                  Timeouts
                </LessonLink>
                ).
              </Trap>
              <Trap title="What the console shows">
                The server, the requests and the refused database connection are real: the pg pool points at port 1 on
                localhost. <Code>decide()</Code> models the orchestrator’s two rules instead of running Kubernetes.
                Readiness during shutdown is the subject of{' '}
                <LessonLink course="ship" slug="rolling-restart">
                  Restarting without dropping requests
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this change? /ready now checks every dependency, including the payment provider. The provider is down; the database and cache are fine. What happens to the catalog page?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Every instance depends on the same provider, so all of them fail readiness and the load balancer has no instance left. Browsing never needed payments, but it goes down too. Check payments where it is used, and show checkout as unavailable instead."
              />
              <Quiz
                filename="predict.js"
                question="/ready runs a count(*) over the orders table. Twenty instances are probed every 5 seconds by three load balancer nodes. How many count(*) queries hit the database per minute?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="12 rounds × 20 instances × 3 checkers is 720 full counts a minute, from the health checks alone, and it grows with every instance you add. A readiness check should cost about as much as select 1."
              />
              <Quiz
                filename="predict.js"
                question="To keep probes cheap, /ready caches its answer for 30 seconds. The database goes down at 5 s. What does /ready answer?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The answer from t = 0 is reused until the cache expires, so the instance takes traffic for 25 seconds with no database. A cheap check with no cache is better than an expensive one cached for long."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
