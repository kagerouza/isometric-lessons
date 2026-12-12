import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function TransactionsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="transactions.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement in flight / data written' },
          { swatch: 'bg-macro', label: 'pending in a transaction, what b read' },
          { swatch: 'bg-micro', label: 'committed' },
          { swatch: 'bg-webapi', label: 'error, aborted, inconsistent' },
          { swatch: 'bg-neutral', label: 'idle / discarded' },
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
              A <Term>transaction</Term> groups statements so they take effect together or not at all. Between{' '}
              <Code>BEGIN</Code> and <Code>COMMIT</Code>, changes are pending: the session that made them sees them,
              nobody else does. <Code>COMMIT</Code> publishes all of them in one instant; <Code>ROLLBACK</Code>, or any
              failure before the commit, throws all of them away. Without <Code>BEGIN</Code>, each statement is a
              transaction of its own and commits as soon as it succeeds.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Atomic">
                all or nothing. A crash, an error or a ROLLBACK leaves no half-finished work behind.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Isolated">
                other sessions see only committed data. In Postgres there are no dirty reads at any isolation level.
                The isolation levels lesson covers what else they can and cannot see.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Aborted">
                in Postgres, an error inside a transaction block poisons the whole transaction: every later statement
                is refused until you end it, and COMMIT turns into a ROLLBACK.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Put every statement that must succeed or fail together inside one BEGIN … COMMIT.',
                'Run the whole transaction on one connection: with a pool, check out a client and release it after COMMIT or ROLLBACK.',
                'After an error inside a transaction, roll back. To recover from one expected failure, wrap that statement in a SAVEPOINT.',
                'Check what COMMIT reports. On an aborted transaction it answers ROLLBACK without throwing.',
                'Keep transactions short: no user input, HTTP calls or long computations between BEGIN and COMMIT.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="pool.query('begin') is not a transaction">
                Each <Code>pool.query</Code> may run on a different connection, so BEGIN, the work and COMMIT can land on
                three sessions. Use <Code>const c = await pool.connect()</Code> and run all of it on <Code>c</Code>.
              </Trap>
              <Trap title="A swallowed error still aborts">
                Catching the error in JavaScript doesn’t un-abort the transaction on the server. The next query fails
                with “current transaction is aborted” and COMMIT quietly rolls back.
              </Trap>
              <Trap title="Idle in transaction">
                A transaction left open holds its locks and keeps VACUUM from cleaning up behind it. Always end it in a{' '}
                <Code>finally</Code>, and set <Code>idle_in_transaction_session_timeout</Code> as a safety net.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on PostgreSQL 18 with node-postgres. run() logs an error instead of throwing, so you can
                see each failure and what happens after it.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? What does COMMIT answer, and is the order saved?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The failed UPDATE aborted the transaction on the server; catching it in JavaScript changes nothing there. COMMIT on an aborted transaction rolls back and reports ROLLBACK without throwing, so the order the PR meant to keep is lost. Don't approve: use a savepoint around the UPDATE, or check r.command."
              />
              <Quiz
                filename="predict.js"
                question="The same failure, but the UPDATE runs after a savepoint. What is committed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="ROLLBACK TO SAVEPOINT undoes only what happened after the savepoint and clears the aborted state. The insert before it survives, and COMMIT really commits: one order, stock untouched."
              />
              <Quiz
                filename="predict.sql"
                question="Inside a transaction, the session counts its own pending insert. What do the two counts print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A transaction always sees its own changes, committed or not, so the first count is 1. Other sessions would have seen 0. After ROLLBACK the insert never happened, and the count is 0 for everyone."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
