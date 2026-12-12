import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function IndexIgnoredLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="index-ignored.sql"
        steps={steps}
        outputTitle="psql"
        legend={[
          { swatch: 'bg-stack', label: 'the query’s condition' },
          { swatch: 'bg-micro', label: 'index used, row found' },
          { swatch: 'bg-webapi', label: 'every page read (Seq Scan)' },
          { swatch: 'bg-neutral', label: 'not used' },
          { swatch: 'border-2 border-webapi bg-transparent', label: 'index cannot answer this condition' },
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
              A B-tree index is a sorted list of exactly one thing: the values of its key, as stored. The planner can
              use it only when the condition can be turned into a range of that sorted list:{' '}
              <Term>key = value</Term>, <Term>key &lt; value</Term>, <Term>key LIKE 'prefix%'</Term>. Anything that
              changes the key first, or that has no fixed position in the order, leaves nothing to search. And even a
              usable index is skipped when the <Term>planner</Term> estimates that a sequential scan is cheaper.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Can’t be used">
                a function or cast on the column (<Code>lower(email)</Code>, <Code>date(at)</Code>,{' '}
                <Code>id::numeric</Code>), a leading wildcard, a type that forces a cast.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Not worth using">
                a condition matching a large share of the table. The planner compares estimated costs, using the
                statistics ANALYZE collected.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="The fixes">
                rewrite the condition so the column stands alone (a range instead of <Code>date(at)</Code>), pass the
                right type, or create an index on the exact expression the query uses.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Keep the indexed column alone on one side of the comparison; move arithmetic and functions to the other side.',
                'Compare a column with a value of its own type; a cast on the column side disables its index.',
                'LIKE can use an index only for a fixed prefix, and only with the C collation or a text_pattern_ops index.',
                'An expression index helps only queries that use exactly the same expression.',
                'A Seq Scan is not always wrong: check how many rows the condition matches before adding an index.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="ORMs add casts">
                A parameter sent as the wrong type, a numeric for a bigint column or text for a uuid, can put a cast on
                the column. Check the plan of the SQL the ORM actually sends.
              </Trap>
              <Trap title="date() on timestamptz can’t even be indexed">
                Converting a timestamptz to a date depends on the session’s time zone, so Postgres refuses an index on
                it. Use a range on the column instead: <Code>at &gt;= day and at &lt; day + 1</Code>.
              </Trap>
              <Trap title="Stale statistics">
                The planner decides from statistics. After a big load or delete, run ANALYZE (autovacuum does it
                eventually), or plans are chosen for a table that no longer exists.
              </Trap>
              <Trap title="What the console shows">
                psql output from PostgreSQL 18 with COSTS OFF, so only the plan shape prints. The database uses the C
                collation; with another collation the LIKE example behaves the same.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Two ways to ask for one day of events. Which uses the index on at?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="date(at) changes the column before comparing, so the index on at can't be searched. The range compares at itself with two constants, which is a slice of the sorted index. plan() prints the plan's node names."
              />
              <Quiz
                filename="predict.js"
                question="A reviewer says the index on active is never used and asks to drop it. Would you approve?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. For active it loses to a Seq Scan because 99% of rows match, but the 1% of inactive users are found through the index. Check the queries that filter on the rare value before dropping it; a partial index (where not active) would be even smaller."
              />
              <Quiz
                filename="predict.js"
                question="email or id: can two separate indexes serve one OR condition?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Yes. Each Bitmap Index Scan marks the pages holding its matches in a bitmap, BitmapOr combines the two, and Bitmap Heap Scan reads each marked page once."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
