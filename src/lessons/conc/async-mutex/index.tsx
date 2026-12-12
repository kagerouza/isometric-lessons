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

export default function AsyncMutexLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="async-mutex.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running bump() / statement in flight' },
          { swatch: 'bg-macro', label: 'a mutex held, queued, a value read' },
          { swatch: 'bg-micro', label: 'stored / done' },
          { swatch: 'bg-webapi', label: 'a lost write' },
          { swatch: 'bg-neutral', label: 'idle / a free mutex' },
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
              An <Term>async mutex</Term> is a queue of promises: each job starts when the previous one settles. It
              turns a read-modify-write with awaits inside into a critical section, because no other job that goes
              through the same mutex can start halfway. The catch is the word <em>same</em>. The mutex is an object in
              one process’s memory, and every server, worker and serverless instance has its own.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="The chain">
                <Code>{'#tail = #tail.then(fn)'}</Code>: nothing more than that. Keep the rejection out of the tail (
                <Code>{'.catch(() => {})'}</Code>), or one failed job fails every job after it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="What it protects">
                state that only this process touches: an in-memory cache refresh, a file this process writes, a token
                refresh shared by its requests.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What it cannot protect">
                anything in a database or another service. Two processes means two mutexes. Use the database: an atomic
                update, a row lock, or an advisory lock that every session sees.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use an in-process mutex only for state that lives in that process.',
                'For shared data, lock in the shared store: a row lock, an advisory lock, or an atomic statement that needs no lock.',
                'Keep a rejected job from poisoning the chain: the tail must always resolve.',
                'Hold the mutex for as little as possible; every waiter queues behind the slowest job, including its network calls.',
                'A mutex with no timeout turns one hung call into a stuck queue: give each job a deadline.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="It works on your laptop">
                Local runs and most tests use one process, so the mutex looks like a complete fix. The bug arrives with
                the second replica or the first autoscale.
              </Trap>
              <Trap title="Redis locks have their own failure modes">
                A lock key with an expiry can expire while the holder is still working (a GC pause, a slow call), and
                then two holders write. If the data is in PostgreSQL, lock it there; otherwise check a fencing token on
                every write.
              </Trap>
              <Trap title="Advisory locks need the same connection">
                <Code>pg_advisory_xact_lock</Code> belongs to the transaction that took it. With a pool, take it inside
                the transaction that does the work, never on a connection you then return.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on PostgreSQL 18 with one connection, so in the unlocked rounds both SELECTs finish
                before either UPDATE. The “two servers” are two Mutex objects in one script, which is what two processes
                have. For row locks see{' '}
                <LessonLink course="pg" slug="lost-updates">
                  lost updates
                </LessonLink>{' '}
                in the PostgreSQL course.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this mutex? Job a throws; b and c should still run."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The tail is set to result itself, so after a rejects, every later #tail.then(fn) skips fn and passes a's rejection on. b and c never run and fail with a's error. Store result.catch(() => {}) as the tail, as the lesson's sample does."
              />
              <Quiz
                filename="predict.js"
                question="Two tasks, each with one await in the middle. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Without the mutex, a pauses at its await and b runs its first half, so the halves interleave. With it, b's task is chained after a's promise, so b1 waits until a2 has run."
              />
              <Quiz
                filename="predict.js"
                question="Two connections, like two servers, both bump inside a transaction that takes an advisory lock. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The advisory lock lives in PostgreSQL, so both sessions see it. s2 waits at pg_advisory_xact_lock(42) until s1 commits, then reads 1 and writes 2. This is the cross-server version of the mutex."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
