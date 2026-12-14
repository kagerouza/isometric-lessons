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

export default function BackfillsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="backfills.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'running now / rows locked' },
          { swatch: 'bg-macro', label: 'a session at rest' },
          { swatch: 'bg-micro', label: 'filled, done' },
          { swatch: 'bg-webapi', label: 'waiting on a lock / crashed' },
          { swatch: 'bg-neutral', label: 'not filled yet' },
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
              A backfill is a write to rows the live app is also using. An UPDATE locks every row it changes and keeps
              those locks <Term>until its transaction ends</Term>, so one statement over the whole table makes every
              request that touches an old row wait for the whole job. The fix is not a faster statement. Split the work
              into small transactions, and make each one safe to repeat, because a long job will be interrupted.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Batch by key range">
                <Code>WHERE id BETWEEN a AND b</Code> on the primary key finds each batch through the index and never
                shifts as rows change. A few thousand rows per batch is a common start.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Idempotent">
                each batch only touches rows that still need it (<Code>WHERE cents IS NULL</Code>) and writes a value
                computed from the source, never from the column it is changing.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Resumable">
                save the last id finished (a table, a file, the job’s state) and start from there after a crash.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Waiting">
                with one big UPDATE, every write to a row it touched waits for it, and so does a later migration
                that needs a table lock.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never backfill a large table in one statement. Commit every batch, so locks last as long as one batch.',
                'Page by primary-key range (id BETWEEN), not by OFFSET over a filter the backfill itself changes.',
                'Make each batch idempotent: filter on rows still missing the value and compute it from the source column.',
                'Store progress and resume from it. Print counts per batch, and the count still missing at the end.',
                'Throttle: pause between batches and watch replica lag, so the job never outruns the live traffic.',
                'Run backfills as their own job, not inside the migration that a deploy waits for.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="OFFSET skips rows">
                Paging with <Code>WHERE cents IS NULL … OFFSET n</Code> moves the window while filled rows leave the set,
                so every other page is skipped (quiz 1). The loop ends and reports success with half the rows untouched.
              </Trap>
              <Trap title="Converting in place">
                <Code>SET amount = amount * 100</Code> is not safe to rerun: rows that were already converted get
                converted again (quiz 2). Write into a new column, or record which rows are done.
              </Trap>
              <Trap title="It isn’t over when the loop ends">
                Old code still running can write rows the backfill already passed. Count the rows still missing the value
                after the job, and again before code starts relying on it. The previous lesson,{' '}
                <LessonLink course="ship" slug="deploy-order">
                  Migrations and deploy order
                </LessonLink>
                , shows why.
              </Trap>
              <Trap title="What the console shows">
                The database is a real PostgreSQL 18 with 20,000 rows; real tables are bigger, so waits are longer, not
                different. The big update runs inside BEGIN so the app’s wait can be seen; a single statement holds the
                same locks while it runs. The crash is simulated by stopping after two batches. See also{' '}
                <LessonLink course="pg" slug="safe-migrations">
                  Safe migrations
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this backfill? It pages through the rows that are still null, 5000 at a time. How many rows are still null at the end?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. After page 0 fills 5000 rows they leave the filter, so OFFSET 5000 skips the next 5000 unfilled rows, and so on. Half the table is never touched. Page by id range instead."
              />
              <Quiz
                filename="predict.js"
                question="This backfill converts amounts in place and crashes after two batches. It is restarted from the beginning. What are the amounts of order 1 and order 15000?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Order 1 was converted twice: 5 became 500, then 50000. The batch is not idempotent, so a rerun corrupts data. Write to a new column with WHERE new IS NULL, or store progress and resume from it."
              />
              <Quiz
                filename="predict.js"
                question="One batch (ids 1 to 5000) is open in its transaction. The app updates order 15000, then order 7. Which update waits?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Row locks are per row: order 15000 is outside the batch and goes straight through, order 7 waits for the batch to commit. Small batches mean few locked rows, held briefly."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
