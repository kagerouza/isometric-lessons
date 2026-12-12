import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ClusterLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="cluster.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'primary running' },
          { swatch: 'bg-macro', label: 'booting / waiting' },
          { swatch: 'bg-webapi', label: 'socket, busy worker' },
          { swatch: 'bg-micro', label: 'request delivered' },
          { swatch: 'bg-neutral', label: 'idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'crashed' },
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
              One Node process uses one core for JavaScript. <Term>cluster</Term> runs several copies of your server as
              separate processes. The first one is the <Term>primary</Term>: it serves no requests itself, it forks
              workers, owns the listening socket and watches them. Each <Term>worker</Term> is a full Node process
              running the same file, with its own memory, talking to the primary over IPC.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Primary">
                <Code>cluster.isPrimary</Code> is true. Forks, holds the port, hands out connections, re-forks on crash.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Shared port">
                one OS socket. A worker’s <Code>listen()</Code> asks the primary for it instead of binding its own.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Workers">
                identical processes, numbered by <Code>worker.id</Code> (1, 2, 3…). Pids change every run.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                <>
                  <Code>cluster.fork()</Code> runs your file again in a new process; there <Code>isPrimary</Code> is
                  false, so the same file takes the worker branch.
                </>,
                <>
                  With <Code>SCHED_RR</Code> (the default except on Windows) the primary accepts connections and passes
                  them to workers in turn. With <Code>SCHED_NONE</Code> the workers accept on the shared handle and the
                  OS decides.
                </>,
                'Workers share nothing in memory. Counters, caches and sessions kept in variables exist once per worker; put shared state in a database or Redis.',
                <>
                  The primary hears every death on <Code>'exit'</Code>. Re-fork there, but skip workers with{' '}
                  <Code>exitedAfterDisconnect</Code> set: those were asked to stop.
                </>,
                'A crash loses only that worker’s in-flight requests. The port stays open because the primary owns it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A crash at startup becomes a fork loop">
                If a worker dies while booting (bad config, port clash), a blind re-fork restarts it, it dies again, and
                the primary spins forever. Count recent restarts and back off or give up, as the third quiz caps at 3.
              </Trap>
              <Trap title="Which worker answers is not guaranteed">
                Round-robin only fixes the order within one primary. In about one run in five of this sample, worker 2 was
                listening first, so it took the first request and crashed instead of worker 1. Never write code that
                expects a request to reach a particular worker.
              </Trap>
              <Trap title="One per core is a ceiling, not a rule">
                Real servers fork <Code>os.availableParallelism()</Code> workers. Containers often get fewer CPUs than
                the machine reports, and a process manager or orchestrator may already run several copies. For CPU work
                inside one process, worker threads are lighter than processes.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                question="How many times does the top-level log run?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The file runs once as the primary and once inside each forked worker, three times in all. Each worker disconnects right away so the process can exit; the two worker lines are the same, so their order doesn’t show."
              />
              <Quiz
                question="A hit counter behind two workers, four requests: what prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each worker has its own copy of hits. Round-robin sends requests 1 and 3 to one worker and 2 and 4 to the other, so each counter only reaches 2. Shared state has to live outside the processes."
              />
              <Quiz
                question="A worker that fails at startup: what prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Every replacement fails the same way. Without the w.id < 3 cap this would fork and die forever. Ids keep counting, so the cap stops it after worker 3."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
