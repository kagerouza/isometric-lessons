import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function EventsVsQueuesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="events-vs-queues.ts"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now' },
          { swatch: 'bg-macro', label: 'waiting, in memory or in a table' },
          { swatch: 'bg-micro', label: 'stored, done' },
          { swatch: 'bg-webapi', label: 'lost, duplicated, crashed' },
          { swatch: 'bg-neutral', label: 'empty, gone' },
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
              An <Term>event</Term> (<Code>@nestjs/event-emitter</Code>, Node’s{' '}
              <LessonLink course="node" slug="event-emitter">EventEmitter</LessonLink>) is a function call with the
              caller and callee decoupled. It runs in the same process, and any work it hasn’t finished lives only in
              that process’s memory. A <Term>job</Term> in a queue (a table, Redis with BullMQ, SQS, RabbitMQ) is a
              record stored outside the process until a worker says it’s done. Ask one question: if the process dies
              right now, may this work be lost? If not, it needs a queue, and a queue that survives crashes will
              sometimes run the same job twice.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Events die with the process">
                an async listener, or one whose work is still awaiting, is gone after a crash or a deploy. No error is
                logged, because nothing is left to log it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Jobs wait outside">
                a committed job row survives restarts. A worker reads it, does the work, and only then deletes it or
                marks it done.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="At-least-once">
                if the worker dies between the work and the “done”, the job runs again. Every queue that never loses
                jobs has this window.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Make jobs repeatable">
                record a key for each piece of work (the job id, an idempotency key) and skip work already recorded, so a
                second run changes nothing.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Use events for work you can lose or redo cheaply: cache invalidation, metrics, a log line, a websocket push.',
                'Use a queue for work someone will notice is missing: mail, payments, webhooks, anything another system relies on.',
                'Enqueue in the same transaction as the change it belongs to (the outbox pattern), so there is never an order without its job or a job without its order.',
                'Finish the work, then acknowledge it. Acknowledging first turns at-least-once into at-most-once: crashes then lose jobs instead of repeating them.',
                'Make every job safe to run twice: a unique key per job, or an idempotency key the receiving API honours.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Emit is a plain call">
                <Code>EventEmitter.emit</Code> runs the listeners one after another, synchronously, in the caller’s
                stack. A listener that throws stops the rest and throws into the code that emitted. Async listeners don’t
                throw there, but their rejections are easy to lose.
              </Trap>
              <Trap title="Enqueue after commit, or in it">
                Inserting the order, committing, then pushing to Redis leaves a gap: a crash between the two loses the
                job. The Concurrency course’s <LessonLink course="conc" slug="outbox">outbox</LessonLink> and{' '}
                <LessonLink course="conc" slug="at-least-once">at-least-once</LessonLink> lessons show how to close it.
              </Trap>
              <Trap title="Retries multiply side effects">
                BullMQ and most brokers retry failed jobs automatically. Without an{' '}
                <LessonLink course="conc" slug="idempotency-keys">idempotency key</LessonLink>, a job that times out after
                charging a card charges it again on the retry.
              </Trap>
              <Trap title="What the console shows">
                The sample runs with real NestJS 12 against a fresh PostgreSQL 18 database. What is simulated:{' '}
                <Code>@nestjs/event-emitter</Code> isn’t installed here, so Bus is a one-line in-memory stand-in; a crash
                is <Code>app.close()</Code> followed by a fresh app (memory gone, database kept); the worker is a
                function, and sending a mail is a console line. The quizzes leave out the Nest imports and{' '}
                <Code>opts</Code>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.ts"
                question="Would you approve this worker? It crashes once, then restarts. How many mails went out, and how many jobs are left?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Deleting first means the crash after the delete loses the job: no mail, nothing left to retry. That is at-most-once. Send first and delete after, and make the send safe to repeat."
              />
              <Quiz
                filename="predict.ts"
                question="Two listeners on one event, and the first throws. What prints?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="emit calls the listeners synchronously, in order. The first throws, so the second never runs and the error comes out of place(), after the order was already saved."
              />
              <Quiz
                filename="predict.ts"
                question="The queue delivers job 7 twice. How many mails are sent?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The primary key on job_id lets only the first insert for job 7 through; the repeat inserts nothing and skips. In production, record the key in the same transaction as the work, or pass it to the provider as an idempotency key, so a crash between the two can’t lose the mail."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
