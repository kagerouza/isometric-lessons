import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function AtLeastOnceLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="at-least-once.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'delivery or statement in flight' },
          { swatch: 'bg-macro', label: 'message waiting for its ack' },
          { swatch: 'bg-micro', label: 'applied once / acked / recorded' },
          { swatch: 'bg-webapi', label: 'crash, redelivery, double effect' },
          { swatch: 'bg-neutral', label: 'idle' },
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
              A broker keeps a message until the consumer acks it. If the consumer dies after doing the work but
              before the ack, the broker cannot tell that the work happened, so it delivers again. That is{' '}
              <Term>at-least-once delivery</Term>: no message is lost, and some arrive twice. “Exactly once” is not
              something the broker can give you; it is something the consumer builds by making the second delivery
              do nothing.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Unacked">
                the broker still holds the message. A crash, a timeout or a lost connection all look the same to it:
                deliver again, maybe to another consumer.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Redelivery">
                the same message, same id, arriving at a handler that has no memory of the first time. A plain
                handler applies it again.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Dedupe">
                record the message id in the same transaction as the effect, under a unique constraint. Either both
                committed, and the retry skips, or neither did, and the retry does the work for the first time.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Assume every message can arrive twice, and occasionally out of order.',
                'Ack only after the effect is committed; acking first turns a crash into a lost message.',
                'Give every message a stable id set by the producer, never one made up on delivery.',
                'Record the id and apply the effect in one transaction, with the id unique.',
                'Keep dedupe state in the database, not in memory: a restart is exactly when redeliveries come.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Effects outside the database">
                If the effect is an email or a call to another service, the transaction can’t cover it. Pass the
                message id on as that service’s{' '}
                <LessonLink course="conc" slug="idempotency-keys">idempotency key</LessonLink> instead.
              </Trap>
              <Trap title="A Postgres table as the queue">
                <Code>SELECT … FOR UPDATE SKIP LOCKED</Code> lets several workers each claim a different row. A
                worker that dies rolls back, the row unlocks, and another worker claims it: at-least-once again, so
                the same rules apply.
              </Trap>
              <Trap title="Naturally idempotent effects">
                “Set status to shipped” can run twice safely; “add 50” cannot. Prefer effects that set a value over
                ones that change it, and you need less dedupe machinery.
              </Trap>
              <Trap title="What the console shows">
                The broker is simulated: <Code>consume()</Code> keeps handing over the same message until a delivery
                is acked, and the first delivery always “crashes” before its ack. The balance and the processed table
                are real PostgreSQL 18. Transactions are covered in the PostgreSQL course’s{' '}
                <LessonLink course="pg" slug="transactions">transactions</LessonLink> lesson.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this dedupe? The first try crashes after the update. What is the balance?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Each statement commits on its own, so the credit is saved and the id is not. The redelivery finds no id and credits again. The check, the effect and the id have to be one transaction."
              />
              <Quiz
                filename="predict.js"
                question="Two workers claim jobs with SKIP LOCKED, then worker a dies. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="b skips the row a has locked and takes job 2. When a rolls back, job 1 unlocks and is claimed again. The queue is at-least-once: whoever runs job 1 next must not trust that it never ran."
              />
              <Quiz
                filename="predict.js"
                question="The consumer remembers ids in a Set and restarts before the ack. How many times is m1 applied?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The in-memory Set stops the redelivery in the same process, but a restart empties it, and a restart before the ack is the very case that causes redelivery. Dedupe state belongs in durable storage."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
