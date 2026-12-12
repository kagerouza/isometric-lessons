import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function LostUpdatesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="lost-updates.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement in flight / row being written' },
          { swatch: 'bg-macro', label: 'session state, value read, lock held' },
          { swatch: 'bg-micro', label: 'committed' },
          { swatch: 'bg-webapi', label: 'waiting on a lock / write lost' },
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
              A <Term>lost update</Term> needs three things: read a value, compute a new one in application code, and
              write it back. Between the read and the write, another session can commit. Your write then replaces
              theirs with a value computed from data that was already stale. Postgres’s default isolation level, Read
              Committed, does not stop this: every statement is correct, only the sequence is wrong. It never shows up
              in a test with one user.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Atomic UPDATE">
                <Code>set balance = balance + $1</Code> reads and writes in one statement. A second UPDATE on the same
                row waits for the first to commit, then applies itself to the new value. Use it whenever the change
                can be written in SQL.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="SELECT … FOR UPDATE">
                locks the rows it returns until the transaction ends. Other FOR UPDATE reads and writes of those rows
                wait. Use it when code must decide something from the current value before writing.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Detect instead of wait">
                a conditional UPDATE (<Code>where version = $1</Code>) or Repeatable Read turns the race into a
                visible failure that you handle by retrying. That is optimistic locking.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A value you read is stale the moment you read it, unless the row is locked or the transaction is Repeatable Read or Serializable.',
                'Prefer one atomic statement (set x = x + n, insert … on conflict) over read, compute, write.',
                'FOR UPDATE only helps inside a transaction: without BEGIN, the lock ends with the SELECT.',
                'Locks are held until COMMIT or ROLLBACK, so keep the work between them short and never wait on a user or a network call there.',
                'A conditional UPDATE must check rowCount: 0 rows updated means someone else won, so retry or report it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="An ORM save() is read, compute, write">
                Loading an entity, changing a field and saving it is exactly the pattern in the first part of the
                sample. Look for a version column or an increment method in your ORM.
              </Trap>
              <Trap title="A transaction alone is not enough">
                The first part of the sample runs inside BEGIN and COMMIT and still loses an update. Read Committed
                transactions don’t lock rows you only read.
              </Trap>
              <Trap title="FOR UPDATE on many rows can deadlock">
                Two sessions locking the same rows in a different order wait for each other. Lock in a fixed order,
                for example <Code>order by id</Code>. The deadlocks lesson shows it.
              </Trap>
              <Trap title="What the console shows">
                The sample runs against a fresh database on PostgreSQL 18 with node-postgres. Line 30 asks the server
                with pg_blocking_pids() whether b is waiting, so the output never depends on timing.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The same race, but both transactions use Repeatable Read. What does each session see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Under Repeatable Read, b may not update a row that another transaction changed and committed after b's snapshot was taken. Instead of losing a's write, Postgres raises a serialization failure, and b must roll back and retry."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve save()? What do the two calls report, and what is the balance?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The where clause only matches if the balance is still the value read. a's update matches; b's finds no such row and updates 0 rows. Approve it only if callers check rowCount and retry: here b's +30 is dropped silently. A version column is safer than comparing the value itself."
              />
              <Quiz
                filename="predict.js"
                question="a locks the first job. What do SKIP LOCKED and NOWAIT do for b?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="SKIP LOCKED leaves out rows another transaction has locked, so b takes job 2. That is how job queues let workers take jobs without blocking each other. NOWAIT fails at once instead of waiting for the lock."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
