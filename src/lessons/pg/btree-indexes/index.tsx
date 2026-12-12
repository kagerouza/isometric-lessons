import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BtreeIndexesLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="btree-indexes.sql"
        steps={steps}
        outputTitle="psql"
        legend={[
          { swatch: 'bg-stack', label: 'index page on the search path' },
          { swatch: 'bg-macro', label: 'index page at rest' },
          { swatch: 'bg-micro', label: 'the entry and the row found' },
          { swatch: 'bg-webapi', label: 'page read for nothing' },
          { swatch: 'bg-neutral', label: 'heap page not read' },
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
              A <Term>B-tree index</Term> is a second, sorted structure next to the table: every key with the ctid of
              its row, in leaf pages, with a few levels of inner pages above them that say which child holds which
              key range. Finding a key means reading one page per level, then the heap page with the row. The cost
              grows with the height of the tree, which grows with the logarithm of the row count.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Seq Scan">
                reads every page of the table and tests every row with <Code>Filter</Code>. Fine for small tables and
                for queries that want most rows.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="Index Scan">
                walks root → inner → leaf with <Code>Index Cond</Code>, then fetches each matching row from the heap.
                Cheap when few rows match.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Buffers">
                pages touched: <Code>hit</Code> were in Postgres’s cache, <Code>read</Code> had to be fetched. Compare
                them across plans; they don’t vary with machine load like timings do.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Read a plan from the most indented node outwards; each node’s rows feed its parent.',
                'Filter discards rows after reading them; Index Cond finds them without reading the rest.',
                'Rows Removed by Filter is wasted work: a large number next to a small result is the first thing to fix.',
                'An index costs space and a write on every INSERT, and on UPDATEs of indexed columns. Index for the queries you run.',
                'A primary key or UNIQUE constraint already creates a B-tree index; don’t add a second one on the same column.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="EXPLAIN without ANALYZE guesses">
                Plain EXPLAIN shows the plan and its estimates without running the query. ANALYZE runs it and adds
                what really happened: actual rows, loops and buffers. It also performs writes, so wrap an UPDATE in
                BEGIN … ROLLBACK.
              </Trap>
              <Trap title="Small tables skip the index">
                On a table of a few pages, a sequential scan is cheaper than walking a tree. A plan from a test database
                with 10 rows says nothing about production.
              </Trap>
              <Trap title="Cold and warm cache">
                The same query reads pages the first time and hits them the next. Compare total pages (hit + read),
                not just one of them.
              </Trap>
              <Trap title="What the console shows">
                psql output from PostgreSQL 18, which prints Buffers by default with ANALYZE. COSTS, TIMING and SUMMARY
                are turned off so every run prints the same plan.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="How many levels does the primary key index have with 1,000 rows, and with 1,000,000?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="An integer key is small, so one leaf holds hundreds of entries: 1,000 rows need a few leaves under one root, 2 levels. A thousand times more rows adds just one level. That is why index lookups stay fast as tables grow."
              />
              <Quiz
                filename="predict.sql"
                question="Would you approve a migration that indexes every column of users, just in case?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The four indexes are bigger than the table itself, and every INSERT now writes to five structures instead of one. Reject it: add an index for a query you have measured, and check that the plan uses it."
              />
              <Quiz
                filename="predict.js"
                question="With an index on email, which of these two queries needs a Sort?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The index already stores emails in order, so ORDER BY email LIMIT 3 reads the first three leaf entries and stops. Nothing is sorted by id, so the second query reads the whole table and sorts it to find the three smallest."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
