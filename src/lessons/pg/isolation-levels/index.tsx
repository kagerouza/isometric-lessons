import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function IsolationLevelsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="isolation-levels.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement / row written this step' },
          { swatch: 'bg-macro', label: 'what a saw, its isolation level' },
          { swatch: 'bg-micro', label: 'committed' },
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
              Every statement reads through a <Term>snapshot</Term>: the set of transactions that had committed when the
              snapshot was taken. The <Term>isolation level</Term> decides how often a transaction takes one. Read
              Committed takes a new snapshot for every statement, so each statement sees the latest commits. Repeatable
              Read takes one at the transaction’s first statement and keeps it, so every read agrees with every other.
              Neither level makes readers wait: MVCC keeps the old versions the snapshot needs.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="Read Committed (default)">
                each statement is consistent on its own. Two statements in one transaction can see different data:
                non-repeatable reads and phantom rows.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Repeatable Read">
                the whole transaction sees one moment in time. Writing a row that another transaction changed after
                that moment fails with a serialization error, so you must be ready to retry.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Serializable">
                Repeatable Read plus checks for patterns no serial order could produce. The serializable lesson shows
                them.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'BEGIN without a level is Read Committed: every statement gets a fresh snapshot.',
                'In Repeatable Read the snapshot is taken by the first statement, not by BEGIN.',
                'Postgres’s Repeatable Read prevents phantoms too; the SQL standard only requires that from Serializable.',
                'Read Uncommitted does not exist in Postgres: asking for it gives Read Committed. Nobody ever reads uncommitted data.',
                'Set the level in BEGIN or with SET TRANSACTION before the first query; later is an error.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Reports that add up wrong">
                Any code that combines several reads (a total, a check, then a write) can mix two moments in time under
                Read Committed. Run it in Repeatable Read, or in a single statement.
              </Trap>
              <Trap title="Pools and the default level">
                <Code>default_transaction_isolation</Code> can be set per database, per role or per session. A pooled
                connection may carry a level set by someone else; set it explicitly in BEGIN when it matters.
              </Trap>
              <Trap title="Long Repeatable Read transactions">
                The snapshot stays alive for the whole transaction, which stops VACUUM from removing newer dead tuples.
                Keep them short. The MVCC lesson shows the cost.
              </Trap>
              <Trap title="What the console shows">
                The sample runs against a fresh database on PostgreSQL 18 with node-postgres. b runs without BEGIN, so
                each of its statements commits immediately.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="a begins Repeatable Read, then b commits 200 before a has run any query. What does a read?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="BEGIN takes no snapshot. a's first SELECT does, and by then b's update has committed, so a reads 200. The snapshot is fixed from that first statement on."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this report? A transfer moves 50 between two accounts while it reads them. What totals does it print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The real total is always 200. Under Read Committed the report reads account 1 before the transfer and account 2 after it, and counts the 50 twice. Under Repeatable Read both reads use one snapshot, so the total is right. Approve it only at Repeatable Read."
              />
              <Quiz
                filename="predict.sql"
                question="What does each statement print, and why does the last one fail?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The session default is read committed, and BEGIN ISOLATION LEVEL changes it for one transaction. Once a transaction has run a query it has its snapshot rules, so changing the level after select 1 is an error."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
