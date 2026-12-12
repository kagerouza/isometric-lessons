import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MulticolumnIndexesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="multicolumn-indexes.sql"
        steps={steps}
        outputTitle="psql"
        legend={[
          { swatch: 'bg-stack', label: 'entries the query wants' },
          { swatch: 'bg-macro', label: 'index entries at rest' },
          { swatch: 'bg-micro', label: 'entries found, rows fetched' },
          { swatch: 'bg-webapi', label: 'whole table read' },
          { swatch: 'bg-neutral', label: 'heap not read' },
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
              A <Term>multi-column index</Term> sorts by its first column, and by the second only among equal values
              of the first. So the entries for one value of the first column form one contiguous <Term>run</Term>,
              itself sorted by the second column. A query can use the index efficiently when it pins the leading
              columns with <Code>=</Code> and then uses the next column for a range or an ORDER BY.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Leading column">
                <Code>customer = 7</Code> is one run. Adding <Code>created = …</Code> or <Code>created &gt; …</Code>{' '}
                narrows the run further.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Free sorting">
                within a run the second column is already sorted, so <Code>ORDER BY created LIMIT n</Code> reads n
                entries and stops.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Second column alone">
                its matches are scattered across every run. Usually a Seq Scan; PostgreSQL 18 can skip-scan when the
                first column has only a few distinct values.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'An index on (a, b) serves a = ?, a = ? and b = ?, a = ? and b > ?, and a = ? ORDER BY b.',
                'Put the columns compared with = first, the range or sort column last.',
                'A range on the first column stops the second from narrowing the search: a > ? and b = ? scans the whole a range.',
                'An index on (a, b) makes a separate index on (a) redundant; drop the single-column one.',
                'Plan for your real queries: write them down, then design the index, not the other way round.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Column order is not commutative">
                (customer, created) and (created, customer) hold the same entries in a different order. Only one of
                them makes customer = ? a single run.
              </Trap>
              <Trap title="Skip scan is not a plan">
                PostgreSQL 18 can use (status, created) for created = ? by searching once per status. It works because
                status has 3 values; with thousands of customers the planner chooses a Seq Scan, as step 5 shows.
              </Trap>
              <Trap title="Too many columns">
                Every extra column makes entries wider and the index bigger. Add a column only when a query filters or
                sorts on it; INCLUDE (col) stores a column for index-only scans without sorting by it.
              </Trap>
              <Trap title="What the console shows">
                psql output from PostgreSQL 18 with COSTS OFF, so only the plan shape prints. The quizzes print just
                the plan’s node names.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The index is (status, created), with only three statuses. Is it used for created alone?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Yes, on PostgreSQL 18. With 3 statuses the index can be searched once per status for that date, a skip scan, which is cheaper than reading the table. Older versions, or a first column with many values, give a Seq Scan."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve a PR that adds an index on (customer) to speed up orders by customer?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Reject it. The existing (customer, created) index already serves customer = 7, as its leading column. The new index adds 169 pages to store and an extra write on every INSERT, for no plan that needs it."
              />
              <Quiz
                filename="predict.js"
                question="Which ORDER BY can read (customer, created) in order and stop after 5?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="ORDER BY customer, created is the index's own order, so the first five entries are the answer. ORDER BY created alone is not: dates restart in every customer's run, so Postgres reads the whole table and sorts it, here in parallel."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
