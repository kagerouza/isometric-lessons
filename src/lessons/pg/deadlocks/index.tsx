import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DeadlocksLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="deadlocks.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement / lock taken this step' },
          { swatch: 'bg-macro', label: 'row locked, locks held, in a transaction' },
          { swatch: 'bg-micro', label: 'row free / committed' },
          { swatch: 'bg-webapi', label: 'waiting on a lock / cancelled' },
          { swatch: 'bg-neutral', label: 'idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'blocked / wait cycle' },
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
              A row lock taken by UPDATE, DELETE or SELECT … FOR UPDATE is held until the transaction ends. A session that
              needs a lock someone else holds waits, and a wait always ends when the holder commits or rolls back. A{' '}
              <Term>deadlock</Term> is a cycle of waits: a waits for b while b waits for a, so no holder can ever finish.
              Postgres finds cycles by itself. After waiting for <Code>deadlock_timeout</Code> (1 s by default), a
              session inspects the wait graph, and if it is part of a cycle it cancels its own transaction with{' '}
              <Code>40P01</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="How it forms">
                two transactions take the same locks in a different order. Each gets its first lock, then waits for
                the other’s.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="How to prevent it">
                take locks in one global order: sort ids before updating, lock with{' '}
                <Code>select … order by id for update</Code>, or change everything in one statement.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="How to survive it">
                a deadlock costs one transaction. Treat 40P01 like a serialization failure: roll back and retry the
                whole transaction.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Locks are released only at COMMIT or ROLLBACK (or when an error aborts the transaction), never after the statement.',
                'Waiting is normal; only a cycle of waits is a deadlock.',
                'Lock rows in a fixed order in every code path that touches them together.',
                'Keep transactions that hold locks short; never call a remote service while holding them.',
                'Set lock_timeout so a stuck wait fails fast (55P03) instead of hanging a request.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Which session dies is not up to you">
                The session whose deadlock check runs first cancels itself. With equal timeouts the victim changed
                between runs, which is why the sample gives b a shorter <Code>deadlock_timeout</Code>. Every
                participant needs the retry.
              </Trap>
              <Trap title="Shared locks that upgrade">
                Two sessions holding FOR SHARE on the same row and then both updating it deadlock with only one row
                involved. Take FOR UPDATE from the start when you plan to write.
              </Trap>
              <Trap title="Foreign keys take locks too">
                Inserting a child row takes a shared lock on its parent row. Batches that insert children and update
                parents in different orders deadlock just like the sample.
              </Trap>
              <Trap title="What the console shows">
                The sample runs against a fresh database on PostgreSQL 18 with node-postgres. A third connection,{' '}
                <Code>watch</Code>, confirms each wait in pg_stat_activity, because a blocked connection cannot run
                queries.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve transfer()? t1 holds both rows; t2 transfers the opposite way. What happens?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="transfer() locks both rows in id order before changing either, whatever the direction. t2 waits for row 1 while holding nothing, so no cycle can form; when t1 commits, t2 locks both and moves 1 from account 2 to account 1. Approve it."
              />
              <Quiz
                filename="predict.js"
                question="a holds row 1 and never commits in time. What does b get?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="lock_timeout limits how long one statement waits for a lock. After 200 ms b's update is cancelled with 55P03. There is no deadlock here, just a long wait, which lock_timeout turns into a fast, retryable error."
              />
              <Quiz
                filename="predict.js"
                question="One row. Both sessions read it FOR SHARE, then both update it. What happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="FOR SHARE lets both hold a shared lock. Each update needs an exclusive lock, which waits for the other's shared lock: a cycle on a single row. b's check runs first and b is cancelled with 40P01, then a's update goes through."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
