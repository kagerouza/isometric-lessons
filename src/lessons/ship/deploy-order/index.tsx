import { LessonPlayer } from '../../../components/LessonPlayer'
import {
  Article,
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

export default function DeployOrderLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="deploy-order.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the statement or migration in flight' },
          { swatch: 'bg-macro', label: 'a running version / a column at rest' },
          { swatch: 'bg-micro', label: 'worked, compatible' },
          { swatch: 'bg-webapi', label: 'failed: old code, new schema' },
          { swatch: 'bg-neutral', label: 'row count' },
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
              A deploy is never one moment. The migration runs, then servers are replaced one by one, and for minutes
              the database serves <Term>the old code and the new code at the same time</Term>. So every schema change
              has to work with two versions: the one running before it and the one deployed after it. A rename can’t:
              the old code needs the old name and the new code needs the new one. The answer is to split the change
              into steps that each keep both sides working.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Expand">
                add the new thing next to the old one (a nullable column, a new table) and ship code that writes both.
                Old code doesn’t notice.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Migrate">
                once nothing writes only the old shape, backfill the old rows, then ship code that reads the new shape.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Contract">
                once no running version, and no version you might roll back to, uses the old thing, drop it.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="The broken middle">
                rename, drop, a new NOT NULL column without a default, a changed type: each breaks whichever version
                isn’t expecting it, for as long as the deploy takes.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Assume the old and the new code run against the same schema at the same time. Check every migration against both.',
                'Never rename or drop a column that running code uses. Add the new one, move over in later deploys, and drop last.',
                'New columns are nullable or have a default, so old inserts that don’t mention them still work.',
                'Backfill only after every server writes the new column, or rows written in between will be missed.',
                'Drop the old column in a separate, later deploy, once you are sure you won’t roll back to code that reads it.',
                'Keep each deploy small enough to roll back. Expand, migrate and contract are three deploys, not one.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The ORM renames for you">
                A model field renamed in code can produce a migration that renames the column. It looks like one tidy
                change in review. Read the generated SQL, not just the model diff.
              </Trap>
              <Trap title="The backfill that ran too early">
                Running the backfill in the same deploy as dual-writes leaves a gap: old servers are still writing rows
                without the new column (quiz 3). Count the missing values again before you switch reads.
              </Trap>
              <Trap title="Locks during the migration">
                Some ALTERs rewrite the table or wait for a strong lock and block every query behind them. That is a
                separate problem from compatibility: see{' '}
                <LessonLink course="pg" slug="safe-migrations">
                  Safe migrations
                </LessonLink>{' '}
                in the PostgreSQL course, and the next lesson on backfills.
              </Trap>
              <Trap title="What the console shows">
                The database is a real PostgreSQL 18. The app versions are simulated: one pg client sends the queries
                each version would send, in the order a rolling deploy would send them. Real deploys interleave them
                over minutes.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The migration for v2 adds full_name as NOT NULL and runs before v2 is deployed. v1 then saves two users, with a default added in between. What prints?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="v1 doesn’t send full_name, so the column is null and the constraint rejects the row. With a default, the same insert works. New columns must be nullable or have a default while old code still inserts."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It ships v3 and drops the name column in the same release. During the rolling deploy, what happens?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The migration runs first, so every v2 server still writing name fails until it is replaced, and a rollback to v2 is now broken too. Drop the column in a later deploy, once v2 is gone for good."
              />
              <Quiz
                filename="predict.js"
                question="The backfill runs while v2 (which writes both columns) is still being rolled out. How many rows are missing full_name?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The backfill leaves zero, then a v1 server writes a row with name only. If v3 starts reading full_name now, Cy has none. Backfill after the last v1 is gone, and check the count before switching reads."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
