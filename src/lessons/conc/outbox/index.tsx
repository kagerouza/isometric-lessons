import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function OutboxLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="outbox.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'write or publish in flight' },
          { swatch: 'bg-macro', label: 'event waiting in the outbox' },
          { swatch: 'bg-micro', label: 'committed / accepted by the broker' },
          { swatch: 'bg-webapi', label: 'failure, lost event, duplicate' },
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
              Saving a row and publishing a message is a <Term>dual write</Term>: two systems, no transaction around
              both. Whichever you do first, a failure between them leaves them disagreeing, either an order nobody
              heard about or an event about an order that does not exist. The <Term>outbox</Term> turns the second
              write into a row in the same database, so one transaction covers both, and lets a relay carry it to the
              broker afterwards.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="One transaction">
                the business row and the outbox row commit together. If either fails, both roll back, and nothing was
                announced.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="The relay">
                reads outbox rows, publishes each one, then deletes it or marks it sent. While the broker is down, rows
                simply wait.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Duplicates">
                a relay that dies between publish and delete publishes that row again. The outbox guarantees at least
                once, never exactly once.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never publish inside a database transaction or right after it; insert an outbox row instead.',
                'Put the outbox insert in the same transaction as the change it describes.',
                'Give each event an id at insert time, and send it with the message.',
                'Run one relay per row at a time: a single relay, or FOR UPDATE SKIP LOCKED.',
                'Consumers dedupe by event id, because the relay can always publish twice.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Publishing inside the transaction">
                It feels safe because a failure rolls back, but the broker is not part of the transaction: the
                rollback cannot unsend the message. The first quiz shows it.
              </Trap>
              <Trap title="Order">
                A relay that publishes rows in id order keeps events in commit order only if one relay runs at a time.
                Parallel relays, or retries of a failed row, reorder them; consumers that care need a version number.
              </Trap>
              <Trap title="The outbox grows">
                Delete published rows, or mark them and clean up in batches. A huge outbox makes every relay query
                slower. Change data capture (reading the write-ahead log) is the same idea without polling.
              </Trap>
              <Trap title="What the console shows">
                The broker is simulated: <Code>publish()</Code> throws while <Code>down</Code> is true and otherwise
                appends to <Code>sent</Code>. The relay’s crash is simulated by returning before the delete. The tables
                are real PostgreSQL 18; see the PostgreSQL course’s{' '}
                <LessonLink course="pg" slug="transactions">transactions</LessonLink> lesson. For the consumer side,
                see <LessonLink course="conc" slug="at-least-once">at-least-once delivery</LessonLink>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this placeOrder()? It publishes inside the transaction, and the second insert fails."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The rollback removes the order, but the broker already accepted the event: other services now hear about an order that never existed. Insert an outbox row instead of publishing."
              />
              <Quiz
                filename="predict.js"
                question="The second order's outbox insert violates NOT NULL. How many rows are left?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The outbox insert fails, so the whole transaction rolls back, order 2 included. Order 1 and its event committed together. The two tables can never disagree."
              />
              <Quiz
                filename="predict.js"
                question="Two relays run at once on the same outbox. What is published?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Both relays read both rows before either deletes one, so each publishes everything. Claim rows with SELECT … FOR UPDATE SKIP LOCKED inside a transaction, or run a single relay, and still let consumers dedupe."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
