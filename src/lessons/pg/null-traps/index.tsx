import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function NullTrapsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="null-traps.sql"
        steps={steps}
        outputTitle="psql"
        legend={[
          { swatch: 'bg-stack', label: 'the expression this step' },
          { swatch: 'bg-macro', label: 'rows at rest' },
          { swatch: 'bg-micro', label: 'true / counted' },
          { swatch: 'bg-webapi', label: 'unknown (NULL), a surprising result' },
          { swatch: 'bg-neutral', label: 'false / skipped / a NULL value' },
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
              SQL has three truth values: true, false and <Term>unknown</Term>, which it writes as NULL. Any comparison
              with NULL (<Code>=</Code>, <Code>&lt;&gt;</Code>, <Code>&lt;</Code>, <Code>in</Code>) is unknown,
              because a missing value might be anything. WHERE, JOIN … ON and CHECK then treat unknown differently:
              WHERE and ON keep only true rows, while CHECK rejects only false ones. Most NULL bugs are a row silently
              dropped by WHERE.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Ask about NULL directly">
                <Code>is null</Code>, <Code>is not null</Code> and <Code>is [not] distinct from</Code> always return
                true or false, never unknown.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Watch the negations">
                <Code>&lt;&gt;</Code>, <Code>not in</Code> and <Code>not (…)</Code> are where NULL rows vanish: the
                query reads as "everything else", but unknown rows are not in "everything else".
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="Aggregates skip NULLs">
                <Code>count(col)</Code>, <Code>sum</Code>, <Code>avg</Code>, <Code>min</Code> and <Code>max</Code>{' '}
                ignore NULL values; over zero rows they return NULL, except <Code>count</Code>, which returns 0.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Never write = null: write is null.',
                'Use is distinct from when NULL should count as a different value.',
                'Write not exists instead of not in with a subquery, unless the column is NOT NULL.',
                'Wrap sum and avg in coalesce when no rows is a normal case.',
                'Declare columns NOT NULL unless "unknown" is a real state; most NULL traps then disappear.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="NOT IN breaks the day a NULL arrives">
                The query works in tests and returns nothing in production once one guest order with a NULL customer
                appears. The second quiz is exactly that.
              </Trap>
              <Trap title="NULL in arithmetic and strings">
                <Code>price + null</Code> and <Code>'a' || null</Code> are NULL. Use <Code>coalesce</Code>, or{' '}
                <Code>concat()</Code>, which skips NULL arguments.
              </Trap>
              <Trap title="ORDER BY puts NULLs last">
                Ascending order puts NULLs after every value and descending order puts them first. Say{' '}
                <Code>nulls first</Code> or <Code>nulls last</Code> when it matters.
              </Trap>
              <Trap title="What the console shows">
                psql with <Code>\t \a</Code> (one <Code>label|value</Code> line per query) and{' '}
                <Code>\pset null NULL</Code>, so a NULL prints as the word instead of an empty string. Run on
                PostgreSQL 18.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="AND, OR and NOT with an unknown operand. What does each expression return?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="false AND anything is false, and true OR anything is true, so those two don't depend on the unknown value. null AND true could go either way, so it stays NULL, and so does NOT null. null is null is true, and null is not true is true."
              />
              <Quiz
                filename="predict.sql"
                question="Would you approve this query for customers who never ordered? How many does it find?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. The guest order puts a NULL into the subquery, so id not in (1, NULL) is never true and the query finds nobody, although customers 2 and 3 never ordered. not exists, or where customer_id is not null in the subquery, returns 2."
              />
              <Quiz
                filename="predict.sql"
                question="Two NULLs into a unique column, then into one declared nulls not distinct. What happens?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A plain unique constraint treats NULLs as different from each other, so both rows go in. With nulls not distinct (PostgreSQL 15+), a second NULL counts as a duplicate and is rejected."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
