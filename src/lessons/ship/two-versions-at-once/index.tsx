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

export default function TwoVersionsAtOnceLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="two-versions-at-once.mjs"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'a write or deploy in flight' },
          { swatch: 'bg-macro', label: 'a running version, a stored row' },
          { swatch: 'bg-micro', label: 'compatible / read correctly' },
          { swatch: 'bg-webapi', label: 'incompatible / a wrong or failed read' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'where it breaks' },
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
              A deploy is not a moment. During a rolling deploy, a canary or a rollback, <Term>two versions run at
              once</Term> against the same database, queues and caches, and either one may read what the other wrote.
              So every change to stored data has four readers to satisfy: old code on old data, new on old, old on new,
              and new on new. Tests usually only check the first and the last. A rename, a new enum value or a new JSON
              shape breaks the two in the middle: one crashes, the other shows wrong data without an error.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Old reads new">
                the old version meets fields and values it never knew. Strict code throws; loose code silently drops or
                misreads them.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="New reads old">
                every row written before the deploy lacks the new field. Code that assumes it is there shows{' '}
                <Code>undefined</Code>, <Code>NaN</Code> or a default.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Tolerant readers">
                ignore unknown fields, show unknown values as something safe, and fall back for missing fields. This
                has to ship <em>before</em> the change that needs it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Additive changes">
                add the new field and keep writing the old one (expand), move readers over, and remove the old field
                only when no running version reads it (contract).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'For every stored-data change, check all four pairs: old/new code reading old/new data.',
                'Never rename or retype a field in one release. Add the new one, write both, switch readers, then drop the old.',
                'Ship tolerance for new values (statuses, event types) one release before anything writes them.',
                'Tolerant does not mean defaulting quietly: a missing number that becomes 0 corrupts reports (quiz 1).',
                'Schema changes the new code needs go out before the code (quiz 2).',
                'Assume a rollback: the old version must still read everything the new one wrote.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Rollback does not undo data">
                Rolling back the code leaves the rows, messages and cache entries the new version wrote. If the old
                version cannot read them, the rollback crashes too. See{' '}
                <LessonLink course="ship" slug="rollback">
                  Rollback
                </LessonLink>
                .
              </Trap>
              <Trap title="It is not only the database">
                Queue messages, cache entries, cookies, JWT claims and API responses to old mobile apps are stored data
                too, often read long after the deploy that wrote them.
              </Trap>
              <Trap title="Silent shape changes">
                Turning a list of strings into a list of objects does not throw in most old readers:{' '}
                <Code>join</Code> prints <Code>[object Object]</Code> (quiz 3). Give the new shape a new field name
                instead.
              </Trap>
              <Trap title="What the console shows">
                The table is real PostgreSQL. The two versions are two objects in one script, each with the read and
                write code its release would ship, and <Code>deploy()</Code> stands in for a rolling deploy behind a
                round-robin load balancer. Schema changes on the same idea are in{' '}
                <LessonLink course="pg" slug="safe-migrations">
                  Safe migrations
                </LessonLink>{' '}
                and{' '}
                <LessonLink course="ship" slug="deploy-order">
                  deploy order
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this pull request? It makes v1 tolerant of missing fields so v2 can write amount instead of total. What does v1's revenue report say for two paid orders of 30?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. Nothing crashes, but every order v2 writes counts as 0, and the report is wrong for as long as v1 runs, maybe longer if it is stored. Tolerance prevents crashes; it cannot read a value that is not there. v2 has to keep writing total."
              />
              <Quiz
                filename="predict.mjs"
                question="v2's code is live and writes a new status. Its migration, which adds the value to the PostgreSQL enum, runs later. What happens?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The database rejects the value until the migration runs, so every refund fails in between. Changes the code needs go first: add the enum value, deploy the code that writes it, and make the readers tolerant before both."
              />
              <Quiz
                filename="predict.js"
                question="v2 stores items as objects with a sku and a quantity instead of plain strings. v1 still shows orders. What does it print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No error, just [object Object] in every order v2 wrote, on whatever screen or email v1 renders. Put the new shape under a new field (lines) and keep writing items for the old readers."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
