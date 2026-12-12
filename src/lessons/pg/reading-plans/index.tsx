import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReadingPlansLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="reading-plans.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'node read this step' },
          { swatch: 'bg-macro', label: 'plan node / table at rest' },
          { swatch: 'bg-micro', label: 'estimate matches actual' },
          { swatch: 'bg-webapi', label: 'estimate far off' },
          { swatch: 'bg-neutral', label: 'estimated → actual rows' },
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
              A <Term>plan</Term> is a tree of nodes. Leaves read data (a <Term>Seq Scan</Term> reads every page, an{' '}
              <Term>Index Scan</Term> follows the index); inner nodes combine it (joins, sorts, aggregates). Rows flow
              up from the leaves to the root. The planner picks that tree from <Term>estimates</Term>: how many rows
              each node will produce, computed from statistics that <Code>ANALYZE</Code> gathers. EXPLAIN shows the
              estimate; EXPLAIN ANALYZE also runs the query and shows what really happened.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="rows=N (estimate) against actual rows=N">
                the most useful pair in any plan. When they are close, the planner understood your data. When one is
                ten or more times off, every choice above it (join type, join order, memory) was made for the wrong
                amount of data.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="loops">
                how many times a node ran. Inside a Nested Loop the inner side runs once per outer row, and{' '}
                <Code>actual rows</Code> is the average per loop: multiply by loops for the total.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Rows Removed by Filter">
                rows a node read and threw away. A large number under a Seq Scan means the query reads far more than it
                returns: the usual sign of a missing or unusable index.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read a plan from the deepest node up: children run first and feed their parent.',
                'Find the first node, bottom up, whose estimated rows are far from actual rows. Fix that estimate before anything else.',
                'Multiply actual rows by loops for a node’s total work.',
                'Bad estimates come from stale statistics (run ANALYZE), correlated columns (CREATE STATISTICS) or expressions the planner can’t see into.',
                'EXPLAIN ANALYZE really runs the statement: wrap an UPDATE or DELETE in BEGIN … ROLLBACK.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Plain EXPLAIN only guesses">
                Without ANALYZE you see estimates only, never actual rows. A plan that looks fine can still be the slow
                one; the mismatch is what tells you why.
              </Trap>
              <Trap title="Correlated columns">
                The planner multiplies the selectivity of each condition, as if columns were independent. city and
                country, model and brand, zip and city all break that. <Code>CREATE STATISTICS</Code> fixes it per pair.
              </Trap>
              <Trap title="Plans change with data">
                The same query can switch from an index to a Seq Scan when a value becomes common. Check plans against
                data the size and shape of production, not an empty dev table.
              </Trap>
              <Trap title="What the console shows">
                The sample removes the <Code>cost=…</Code> and <Code>width=…</Code> fields and PostgreSQL 18’s{' '}
                <Code>Index Searches</Code> and <Code>Heap Blocks</Code> lines to keep the plan narrow. Both tables are
                small enough that ANALYZE reads every row, so the estimates are the same on every run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="a and b always hold the same value, 100 rows each. What does the planner estimate, and what does it get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Each condition alone matches 1% of rows. Assuming independence, the planner multiplies: 1% × 1% of 10 000 is 1 row. The real answer is 100, a hundred times more. CREATE STATISTICS (dependencies) on (a, b) would fix the estimate."
              />
              <Quiz
                filename="predict.sql"
                question="Would you approve this index for the report? Which scan does the query use?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="total > 0 matches 90% of the table, so reading it in order is cheaper than jumping through an index for almost every row. The planner ignores the new index, which still costs time on every insert. Don't approve it: an index pays off when a query returns a small part of the table."
              />
              <Quiz
                filename="predict.sql"
                question="The inner Index Only Scan says actual rows=4.00. How many orders rows did the join read in total?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The inner side ran once for each of the 5 users (loops=5) and returned 4 rows each time, 20 in total, which matches the Nested Loop's 20 rows. actual rows is always per loop."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
