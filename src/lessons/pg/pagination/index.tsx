import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function PaginationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="pagination.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'new row' },
          { swatch: 'bg-macro', label: 'index entries at rest' },
          { swatch: 'bg-micro', label: 'rows returned / on this page' },
          { swatch: 'bg-webapi', label: 'read and thrown away / seen twice' },
          { swatch: 'bg-neutral', label: 'not touched' },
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
              <Term>OFFSET</Term> is not a jump. The executor produces rows in order and the <Code>Limit</Code> node
              counts off the first <Code>n</Code> and throws them away, so page <Code>k</Code> costs as much as
              reading all the pages before it. And the offset counts positions in the list as it is now, so rows
              added or removed in front of the reader shift every later page. <Term>Keyset pagination</Term> asks for
              rows after the last one the reader saw, by value, and lets the index seek straight there.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="limit 10 offset 49990">
                produces 50 000 rows to return 10. The cost grows with the page number, and a row inserted at the
                front makes the next page repeat one.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="where id < $last limit 10">
                reads 10 index entries on every page. New or deleted rows elsewhere in the list don’t move the
                cursor. You can only go to the next or previous page, not jump to page 5000.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Page with a cursor (the last row’s sort key) instead of a page number whenever rows are added while people read.',
                'The sort key must be unique: add the primary key as a tiebreaker, order by (created, id), and compare with a row value: (created, id) < ($1, $2).',
                'Back the ORDER BY with an index in the same order, so the cursor is an index seek.',
                'OFFSET is fine for small, rarely changing lists and for the first few pages of a search result.',
                'Counting the total for "page 3 of 812" is a full scan of its own; show "more" or an estimate when the table is large.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="A cursor on a non-unique column skips rows">
                <Code>where created &lt; $last</Code> drops every other row with the same timestamp as the last one
                shown. The first quiz shows it.
              </Trap>
              <Trap title="ORDER BY is required">
                Without it, Postgres may return rows in any order, and that order can change between pages. OFFSET
                with no ORDER BY can repeat or skip rows even when nothing changes.
              </Trap>
              <Trap title="Sorting without an index">
                With no index on the sort column, Postgres reads the whole table and sorts it for every page. A
                top-N sort keeps only offset + limit rows, but the scan still reads everything.
              </Trap>
              <Trap title="What the console shows">
                plan() prints each plan node with its real <Code>actual rows</Code> count from EXPLAIN ANALYZE on
                PostgreSQL 18, without timings, so the output is the same on every run.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="Would you approve a cursor on day alone? Pages of 2, newest first: what do the three queries return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Page 1 ends on post 3, dated 2026-01-02. Post 2 has the same day, so day < '2026-01-02' skips it: page 2 is just 1. Comparing the row (day, id) against (day, id) of the last post keeps the tie in order, giving 2 1. Don't approve a cursor on a non-unique column."
              />
              <Quiz
                filename="predict.sql"
                question="Page 1 shows 1 2 3. Then row 2 is deleted. What does page 2 with OFFSET 3 show?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="After the delete, the list is 1 3 4 5 6 7 8 9. OFFSET 3 skips 1, 3 and 4, so page 2 starts at 5: the reader never sees row 4. Deletes in front of the reader make OFFSET skip rows; inserts make it repeat them."
              />
              <Quiz
                filename="predict.sql"
                question="No index on v. How many rows does each plan node produce for offset 100 limit 10?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The sequential scan reads all 10 000 rows. The top-N heapsort keeps only the best 110 (offset + limit) and produces those, and Limit throws away the first 100. A deeper page makes the sort keep more rows, and the full scan never gets cheaper."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
