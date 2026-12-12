import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SafeMigrationsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="safe-migrations.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'exclusive lock held (EXCL)' },
          { swatch: 'bg-macro', label: 'session in a transaction, the table’s columns' },
          { swatch: 'bg-micro', label: 'shared lock held (SHARE), done' },
          { swatch: 'bg-webapi', label: 'waiting in the lock queue, timed out' },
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
              Every statement locks the tables it touches, and every lock has a <Term>mode</Term>. A SELECT takes
              ACCESS SHARE, which conflicts only with ACCESS EXCLUSIVE, the mode most ALTER TABLE forms need. A lock
              request that has to wait joins a <Term>queue</Term>, and later requests that conflict with anything
              waiting ahead of them queue behind it. So a migration that takes milliseconds can freeze every read of
              the table for as long as some old transaction keeps it waiting.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="ACCESS SHARE (SELECT)">
                compatible with everything but ACCESS EXCLUSIVE. Held until the transaction ends, not until the
                SELECT finishes: an idle-in-transaction session keeps it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="ACCESS EXCLUSIVE (most ALTER TABLE, DROP)">
                conflicts with everything. Fast to hold, dangerous to wait for, because every query behind it waits
                too.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Weaker forms">
                CREATE INDEX takes SHARE (blocks writes for the whole build); CREATE INDEX CONCURRENTLY and VALIDATE
                CONSTRAINT take SHARE UPDATE EXCLUSIVE, which lets reads and writes continue.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Start every migration with set lock_timeout (a few seconds at most) and retry it when it times out.',
                'Build indexes with create index concurrently, outside a transaction, and check afterwards that the index is valid.',
                'Add constraints with not valid, which only checks new rows, then validate constraint in a separate step.',
                'Watch for idle in transaction sessions (pg_stat_activity.state); set idle_in_transaction_session_timeout so they can’t hold locks forever.',
                'Prefer changes Postgres does instantly: adding a nullable column, or one with a constant default, rewrites nothing.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Fast is not the same as safe">
                The ALTER in the sample needs its lock for a moment. The outage comes from waiting for that lock, and it
                lasts as long as the oldest transaction it queues behind.
              </Trap>
              <Trap title="CONCURRENTLY can leave an invalid index">
                If a concurrent build fails, for example on a duplicate in a unique index, the index stays behind marked
                invalid. Drop it and build it again.
              </Trap>
              <Trap title="Some changes rewrite the table">
                Changing a column’s type, or adding a column with a volatile default such as <Code>random()</Code>, rewrites every
                row while holding ACCESS EXCLUSIVE. Do those in steps: new column, backfill in batches, switch over.
              </Trap>
              <Trap title="What the console shows">
                Four connections on PostgreSQL 18. watch polls pg_stat_activity until each blocked session reports
                wait_event_type Lock, then reads pg_locks, so the queue printed is what the server held.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="Which table lock does each statement hold until its transaction ends?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="A plain CREATE INDEX holds SHARE, which blocks inserts, updates and deletes for the whole build. VALIDATE CONSTRAINT holds SHARE UPDATE EXCLUSIVE, which lets reads and writes continue. Adding a column takes ACCESS EXCLUSIVE, if only briefly."
              />
              <Quiz
                filename="predict.sql"
                question="Would you approve this migration on a table that has bad rows? What happens at each step?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Yes, as the first half of the change. NOT VALID adds the constraint at once without scanning old rows, and from then on new rows are checked: -5 is rejected. VALIDATE fails while the -2 row remains, so the migration must fix old data before the second step."
              />
              <Quiz
                filename="predict.sql"
                question="The concurrent index build runs once inside BEGIN and once outside. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="CREATE INDEX CONCURRENTLY waits for other transactions between its phases, so it can't run inside a transaction block. Migration tools that wrap every migration in a transaction need an option to turn that off for this statement."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
