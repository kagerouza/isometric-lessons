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

export default function RollbackLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="rollback.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the migration or version in flight' },
          { swatch: 'bg-macro', label: 'a version or a row at rest' },
          { swatch: 'bg-micro', label: 'readable, compatible' },
          { swatch: 'bg-webapi', label: 'broken or lost by the rollback' },
          { swatch: 'bg-neutral', label: 'the table’s columns' },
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
              Rolling back puts the old code back. It does not put back <Term>the state the new code changed</Term>:
              the schema it migrated, the rows it wrote, the sessions, cache entries and queue messages it left in a
              new format. The old code meets all of that the moment it starts. A rollback is safe only if the old
              version was already able to read everything the new one writes, and that has to be designed in before
              the deploy, not discovered during the incident.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="What doesn’t roll back">
                dropped or renamed columns, data moved to a new place, new enum values, new formats in shared stores
                (sessions, caches, queues), and emails or payments already sent.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Down migrations">
                bring the schema back, not the data. A column added back is empty until someone copies the data in,
                usually by hand, during an incident.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Roll forward">
                ship a fix on top of the new version instead. Often safer, but it needs a fast pipeline, and rows
                written during any rollback still have to be readable.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Rollback-safe by design">
                expand and contract across releases, readers that accept the old and the new shape, and destructive
                steps only after the release before them has proved itself.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Before you deploy, ask: if this goes back to the previous version in an hour, what breaks? Check schema, stored formats and shared stores.',
                'Keep the previous version working against the new schema: add, don’t drop or rename, in the same release.',
                'Make readers tolerant: accept the old and the new format, and treat unknown enum values as a case, not a crash.',
                'Write new formats with a version field, and teach the current version to read the next format one release before you start writing it.',
                'Prefer feature flags for risky behaviour: turning a flag off is faster than a rollback and doesn’t revert unrelated changes.',
                'Practise the rollback: deploy the previous version to staging after the new one has written data.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Sessions and caches outlive deploys">
                A shared session or cache store keeps what v2 wrote after v1 is back (quiz 2). Users are logged out, or
                worse, the old code misreads a field. Version the format, and read both versions in the release before.
              </Trap>
              <Trap title="New values in old code">
                v1 has never seen a status v2 introduced. A switch without a default throws on every such row (quiz 3).
                Show unknown values as unknown instead of failing the whole page.
              </Trap>
              <Trap title="Side effects are forever">
                Emails sent, cards charged and webhooks called under v2 stay done. Rolling back the code won’t unsend
                them, and replaying a job after a rollback can send them twice: see{' '}
                <LessonLink course="conc" slug="idempotency-keys">
                  Idempotency keys
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The database is a real PostgreSQL 18. Both versions are simulated by one pg client sending the queries
                each would send; a real rollback redeploys the previous build. The safe way to change the schema is in{' '}
                <LessonLink course="ship" slug="deploy-order">
                  Migrations and deploy order
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? v2 adds prefs, keeps writing theme, and drops theme only in a later release. Then v2 is rolled back to v1 and forward again. What does each version read?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Yes. v1 still finds theme on every row, including Ben’s, written by v2. Back on v2, Cy has no prefs, so the reader falls back to theme. Both directions work, so rolling back is just another deploy."
              />
              <Quiz
                filename="predict.js"
                question="v2 stored a session in a new format, then was rolled back to v1. The user clicks again. Who is s1?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="v1 looks for userId, which v2 never wrote, so every session created under v2 is logged out after the rollback. Bump a version field and teach the old release to read the new format before shipping it."
              />
              <Quiz
                filename="predict.js"
                question="v2 added a refunded status. After rolling back to v1, the orders page labels each order. What prints?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="v1 throws on a value it doesn’t know. In a list, one such row can break the whole page. Unknown values should get a safe fallback, in the release before a new value is introduced."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
