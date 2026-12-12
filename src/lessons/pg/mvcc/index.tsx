import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MvccLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="mvcc.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement / version not yet committed' },
          { swatch: 'bg-macro', label: 'deleted by an open transaction, still visible to others' },
          { swatch: 'bg-micro', label: 'committed, visible' },
          { swatch: 'bg-neutral', label: 'dead or idle' },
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
              Postgres never changes a row in place. A row is a chain of <Term>tuples</Term>, one per version, each
              stamped with <Code>xmin</Code> (the transaction that created it) and <Code>xmax</Code> (the one that
              deleted it, or 0). An UPDATE stamps the old tuple’s xmax and writes a new tuple; a DELETE only stamps xmax.
              Every statement reads with a <Term>snapshot</Term>: a list of which transactions had committed when it
              started. A tuple is visible when its xmin committed before the snapshot and its xmax did not. This is{' '}
              <Term>MVCC</Term>, multi-version concurrency control.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Readers don’t wait">
                a SELECT never blocks on a writer, and a writer never blocks a SELECT: each reader picks the version its
                snapshot allows. Only two writers of the same row wait for each other.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="COMMIT and ROLLBACK are cheap">
                they write one status bit for the transaction, not the tuples. A rolled-back delete leaves xmax on the
                tuple; readers ignore it because that transaction aborted.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Dead tuples pile up">
                old versions stay on the page until <Code>VACUUM</Code> proves no snapshot can see them and frees
                their slots for reuse. Autovacuum does this in the background.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'An UPDATE is a delete plus an insert: it costs a new tuple and new index entries, even when one column changes.',
                'A tuple is dead once the transaction in its xmax has committed and no running snapshot is older than that commit.',
                'VACUUM frees space for reuse inside the table; it does not shrink the file. VACUUM FULL rewrites the table and locks it while it does.',
                'The oldest running snapshot decides what VACUUM may remove. One long open transaction keeps every newer dead tuple alive.',
                'Watch n_dead_tup in pg_stat_user_tables and idle in transaction sessions in pg_stat_activity.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Idle in transaction">
                A connection that ran BEGIN and then waits on the network, a user or a crashed worker holds its snapshot
                open. Set <Code>idle_in_transaction_session_timeout</Code> so Postgres ends such sessions.
              </Trap>
              <Trap title="Updating a counter row all day">
                A row updated thousands of times a minute leaves thousands of dead tuples between vacuums. Reads of that
                row slow down, and the table and its indexes bloat.
              </Trap>
              <Trap title="HOT updates">
                When no indexed column changes and the page has room, Postgres makes a heap-only tuple and skips new
                index entries. The sample indexes <Code>n</Code> so the update is a plain one and VACUUM frees the slot
                outright.
              </Trap>
              <Trap title="What the console shows">
                Transaction ids change on every run, so the sample prints them by name. It reads the page with the{' '}
                <Code>pageinspect</Code> extension, which ships with PostgreSQL but needs a superuser to install. Run on
                PostgreSQL 18.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="One row, updated three times. How many tuples are on the page, and how many rows does count(*) see?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each UPDATE leaves the old version behind with xmax set and writes a new one, so the page holds four tuples. Only the newest is visible, so count(*) is 1. Nothing has vacuumed yet."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve a nightly report that holds one Repeatable Read transaction open for its whole run? What does VACUUM manage while it runs?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The report's snapshot predates b's updates, so the three old versions might still be visible to it and VACUUM must keep them all. Once it commits, VACUUM frees them. A long report should run on a replica or in shorter transactions."
              />
              <Quiz
                filename="predict.sql"
                question="A DELETE inside a transaction that is rolled back. What do the three queries print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Inside the transaction the row is deleted for this session. The rollback writes nothing to the tuple: its xmax still names the aborted transaction, and readers ignore an xmax from a transaction that did not commit."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
