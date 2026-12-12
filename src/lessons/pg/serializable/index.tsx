import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SerializableLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="serializable.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement / row written this step' },
          { swatch: 'bg-macro', label: 'what a session counted, its transaction' },
          { swatch: 'bg-micro', label: 'on call / committed' },
          { swatch: 'bg-webapi', label: 'serialization failure' },
          { swatch: 'bg-neutral', label: 'off call / idle' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'rule broken / transaction refused' },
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
              <Term>Serializable</Term> promises that the result of your concurrent transactions equals the result of
              running them one at a time, in some order. Postgres keeps that promise optimistically: transactions run
              with Repeatable Read snapshots, Postgres records what each one read, and when a pattern of reads and
              writes could not come from any serial order, it cancels one transaction with SQLSTATE{' '}
              <Code>40001</Code>. Nothing waits for these checks; your code pays by retrying.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Write skew">
                two transactions each read a set of rows, decide from it, and write different rows. Neither overwrites
                the other, so row locks and Repeatable Read let both commit, and a rule both checked ends up broken.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The retry loop">
                on 40001, roll back and run the whole transaction again from BEGIN, reads included. The new attempt gets
                a new snapshot and makes its decision from current data.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="When to use it">
                when a decision reads several rows (a limit, a rule, a balance across rows) and the alternatives are
                fragile: locking every row you read with FOR UPDATE, or a constraint the database cannot express.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every transaction that takes part must be Serializable: one Repeatable Read writer reopens the hole.',
                'Retry the whole transaction on 40001 (and 40P01, deadlock), not the failed statement.',
                'After any error the transaction is aborted: every later statement fails with 25P02 until ROLLBACK.',
                'Keep serializable transactions short and do no side effects (emails, HTTP calls) inside them: they may run twice.',
                'A failure can come from any statement or from COMMIT, so the retry loop must wrap everything.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A retry that changes nothing">
                Retrying with the same values read before the failure repeats the same decision. Re-read inside the
                new attempt; that is what makes the retry come out right.
              </Trap>
              <Trap title="Unbounded retries">
                Under heavy contention a transaction can fail again and again. Cap the attempts, add a short random
                backoff, and report an error after the last one.
              </Trap>
              <Trap title="False positives">
                Postgres tracks reads by page and by index range, not exactly by row, so it sometimes cancels a
                transaction that would have been fine. That is safe, and the retry handles it; indexes on the columns
                you filter by make it rarer.
              </Trap>
              <Trap title="What the console shows">
                The sample runs against a fresh database on PostgreSQL 18 with node-postgres and prints only the error
                code. The message is: could not serialize access due to read/write dependencies among transactions.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this error handling? On a failure it retries only the UPDATE. What does the retry get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first error aborts b's transaction. Until ROLLBACK, every statement in it fails with 25P02, so this retry can never succeed. Even after a rollback, repeating only the UPDATE would skip the count that the decision depends on."
              />
              <Quiz
                filename="predict.js"
                question="Bo uses Serializable, Ann uses Repeatable Read. How many doctors are on call at the end?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Postgres can only detect dangerous patterns among serializable transactions. Ann's Repeatable Read transaction is not tracked, so the write skew goes through. Set default_transaction_isolation for the whole application, not per query."
              />
              <Quiz
                filename="predict.js"
                question="Two serializable transactions both run n = n + 1. What happens to b?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="b waits for a's row lock like it would at any level. When a commits, b's snapshot no longer matches the row, so b fails with 40001 (could not serialize access due to concurrent update). Under Read Committed, b would re-read the row and n would end at 2."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
