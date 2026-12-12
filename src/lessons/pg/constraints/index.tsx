import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ConstraintsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="constraints.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement in flight' },
          { swatch: 'bg-macro', label: 'session state, check result, uncommitted row, index' },
          { swatch: 'bg-micro', label: 'committed row' },
          { swatch: 'bg-webapi', label: 'duplicate, waiting or failed' },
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
              A check in application code answers a question about the past: was this email free when I looked? By the
              time the insert runs, another session may have inserted the same email, and a session cannot see rows
              another one hasn’t committed. A <Term>constraint</Term> is checked by the database at the moment of the
              write, against every row, committed or not. It is the only check that holds under concurrency.
            </p>
            <KeyList>
              <KeyItem swatch="bg-macro" name="UNIQUE and PRIMARY KEY">
                backed by a unique index. An insert looks its key up there; if another transaction holds an
                uncommitted entry for the same key, the insert waits to see whether that transaction commits.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="NOT NULL and CHECK">
                checked row by row on every insert and update. A CHECK passes when its condition is true{' '}
                <em>or NULL</em>, so pair it with NOT NULL when a missing value is also wrong.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="FOREIGN KEY">
                the referenced row must exist, and it cannot be deleted while rows point at it (unless you choose{' '}
                <Code>on delete cascade</Code> or <Code>set null</Code>).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every invariant that matters goes into the schema: NOT NULL, UNIQUE, CHECK, FOREIGN KEY.',
                'Keep the check in code for a friendly message, but treat the constraint error as the real answer: catch unique_violation (SQLSTATE 23505) and report "already taken".',
                'Name constraints (constraint one_email unique …) so errors and migrations refer to something readable.',
                'Uniqueness that ignores case or whitespace needs a unique index on an expression, such as lower(email).',
                'INSERT … ON CONFLICT DO NOTHING / DO UPDATE turns "insert unless it exists" into one atomic statement.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A transaction doesn't fix check-then-insert">
                The sample runs both checks inside transactions and still inserts two rows. Read Committed doesn’t
                lock rows that don’t exist yet; only the unique index sees the other insert.
              </Trap>
              <Trap title="CHECK lets NULL through">
                <Code>check (qty &gt;= 0)</Code> accepts a NULL quantity, because the condition is NULL, not false.
                Add <Code>not null</Code> if the value is required.
              </Trap>
              <Trap title="UNIQUE allows many NULLs">
                Two NULLs are not equal, so a unique column can hold any number of them. Postgres 15+ offers{' '}
                <Code>unique nulls not distinct</Code> when that is wrong. The NULL traps lesson shows it.
              </Trap>
              <Trap title="What the console shows">
                The lesson runs on PostgreSQL 18 with node-postgres, in a fresh database. The quizzes are psql scripts:{' '}
                <Code>\t \a</Code> prints one bare value per line and <Code>\set VERBOSITY terse</Code> keeps only
                the ERROR line of each error.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="Three inserts against NOT NULL and CHECK. Which fail, and how many rows are left?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The first insert breaks NOT NULL and the second breaks the CHECK. The third passes: qty >= 0 is NULL for a NULL qty, and a CHECK only rejects false. One row is stored, with no quantity."
              />
              <Quiz
                filename="predict.sql"
                question="Would you approve unique(email) for addresses that must be unique ignoring case?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. A plain unique constraint compares exact strings, so ana@x.com and Ana@X.com are both stored. A unique index on lower(email) compares the lowercased values and rejects the second address."
              />
              <Quiz
                filename="predict.sql"
                question="Order 2 doesn't exist and order 1 has lines. What fails, and how many lines remain?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The two-row insert fails as a whole, because (2, 'ink') points at a missing order, so not even (1, 'pen') is stored. The next insert succeeds. Deleting order 1 fails while a line still references it, so one line remains."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
