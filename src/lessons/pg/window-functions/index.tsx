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

export default function WindowFunctionsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="window-functions.sql"
        steps={steps}
        outputTitle="psql"
        legend={[
          { swatch: 'bg-stack', label: 'the clause at work / rows in focus' },
          { swatch: 'bg-macro', label: 'rows at rest / a plan node' },
          { swatch: 'bg-micro', label: 'in the result' },
          { swatch: 'bg-webapi', label: 'an error' },
          { swatch: 'bg-neutral', label: 'filtered out / column header' },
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
              A <Term>window function</Term> computes a value for each row from a set of related rows, its{' '}
              <Term>window</Term>, and keeps every row. <Code>GROUP BY</Code> turns a group into one row; a window
              function leaves the rows alone and adds a column. <Code>OVER (…)</Code> says which rows form the window:{' '}
              <Code>PARTITION BY</Code> splits them into groups, <Code>ORDER BY</Code> orders each group. Window
              functions run late, after <Code>WHERE</Code>, <Code>GROUP BY</Code> and <Code>HAVING</Code>, just before
              the final <Code>ORDER BY</Code> and <Code>LIMIT</Code>.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="row_number(), rank(), dense_rank()">
                differ only on ties. row_number() always counts 1, 2, 3; rank() gives ties the same number and then
                skips (1, 1, 3); dense_rank() does not skip (1, 1, 2).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="sum() over (order by …)">
                an aggregate used as a window function. With an ORDER BY, the window runs from the first row to the
                current one, which makes it a running total.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="CTE (WITH)">
                a named subquery. Since PostgreSQL 12 a CTE referenced once, without side effects, is inlined and
                planned like a subquery. <Code>AS MATERIALIZED</Code> forces it to run once on its own;{' '}
                <Code>AS NOT MATERIALIZED</Code> forces inlining.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'To filter on a window function’s result, compute it in a CTE or subquery and filter in the outer query.',
                'Give row_number() a unique ORDER BY (add the primary key): otherwise ties are numbered in whatever order the sort produced.',
                'A running total needs a unique ORDER BY too, or rows that tie are added in one step.',
                'Use rank() when ties should share a place, row_number() when you need exactly N rows per group.',
                'Write CTEs for readability; reach for MATERIALIZED only when you mean “run this once”, and check the plan.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The default frame includes ties">
                With an ORDER BY and no frame clause, the window is <Code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT
                ROW</Code>: all rows up to the current one <em>and every row that ties with it</em>. Two rows with the
                same key get the same running total. The first quiz shows it.
              </Trap>
              <Trap title="Top-N per group needs a CTE, not LIMIT">
                <Code>LIMIT 2</Code> limits the whole result, not each team. Number the rows with row_number() over a
                partition and filter on the number outside. For one row per group, <Code>DISTINCT ON (team)</Code> with
                a matching ORDER BY is a shorter Postgres-only form.
              </Trap>
              <Trap title="A CTE used twice runs once">
                Referenced more than once, a CTE is materialized by default: computed once, read by every reference,
                and conditions from outside are not pushed into it. That can be faster or much slower; the plan tells
                you which. Index use inside it is the same as in any query (see{' '}
                <LessonLink course="pg" slug="btree-indexes">
                  B-tree indexes and EXPLAIN
                </LessonLink>
                ).
              </Trap>
              <Trap title="What the console shows">
                The sample runs through psql on a fresh PostgreSQL 18 database; the blank lines psql prints between
                results are left out. In the first query, row_number() has no tie-breaker: ana got 1 on every run here,
                but nothing guarantees it.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="The running total orders by pts only. What total do ana and ben get?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="With ORDER BY and no frame clause, the frame ends at the current row’s last peer: every row with the same pts. ana and ben tie at 90, so both totals include both rows: 180. Add a unique column to the ORDER BY, or write ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW."
              />
              <Quiz
                filename="predict.sql"
                question="Would you approve this view for picking one prize winner per team? What does it return before and after the no-op update?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Don’t approve it. ana and ben tie at 90 and the ORDER BY has no tie-breaker, so row_number() picks whichever row the sort met first. An UPDATE writes a new row version after the others, so the scan meets ben first and the winner changes from ana to ben although no data changed. Add a unique tie-breaker (order by pts desc, id), or use rank() and decide what a shared first place means."
              />
              <Quiz
                filename="predict.sql"
                question="The CTE red is referenced twice. Is it inlined?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="No. A CTE referenced more than once is materialized by default: the plan shows CTE red computed once by a Seq Scan, and two CTE Scan nodes reading its result. Inlining only happens for a single reference, unless you write AS NOT MATERIALIZED."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
