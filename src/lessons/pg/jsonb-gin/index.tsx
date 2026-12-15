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

export default function JsonbGinLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="jsonb-gin.sql"
        steps={steps}
        outputTitle="psql"
        legend={[
          { swatch: 'bg-stack', label: 'the query / the index being read' },
          { swatch: 'bg-macro', label: 'pages, documents and indexes at rest' },
          { swatch: 'bg-micro', label: 'a cheap plan / matching rows fetched' },
          { swatch: 'bg-webapi', label: 'every row read / a wrong answer' },
          { swatch: 'bg-neutral', label: 'an index the plan could not use' },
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
              <Term>jsonb</Term> stores a JSON document parsed into a binary tree of keys and typed values. A{' '}
              <Term>GIN</Term> index on it is an inverted index: it takes every document apart and keeps, for each
              piece, the list of rows that contain it. That answers “which documents contain this?” fast, which is
              exactly what the containment operator <Code>@&gt;</Code> asks. It does not store the text that{' '}
              <Code>-&gt;&gt;</Code> extracts, so a comparison on that text needs its own B-tree index on the
              expression, as in{' '}
              <LessonLink course="pg" slug="index-ignored">
                When Postgres ignores your index
              </LessonLink>
              .
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="@> with GIN">
                <Code>body @&gt; '{'{'}"type": "refund"{'}'}'</Code> uses a GIN index. The default operator class,{' '}
                <Code>jsonb_ops</Code>, also supports the key operators <Code>?</Code>, <Code>?|</Code> and{' '}
                <Code>?&amp;</Code>; <Code>jsonb_path_ops</Code> supports only containment (and jsonpath matches) and
                is smaller and faster for it.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="->> with an expression B-tree">
                <Code>(body -&gt;&gt; 'type')</Code> is a text value computed per row. Index exactly that expression,
                run ANALYZE, and write the query with the same expression.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Types inside JSON">
                JSON has numbers, strings, booleans and null. <Code>@&gt;</Code> compares with the type, so{' '}
                <Code>42</Code> never matches <Code>"42"</Code>; <Code>-&gt;&gt;</Code> turns both into the text{' '}
                <Code>'42'</Code> and hides the difference.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Query jsonb with @> when you want a GIN index to help; check with EXPLAIN that the plan names the index.',
                'Pick jsonb_path_ops when you only use @>; keep the default jsonb_ops if you also test keys with ?.',
                'For ->> comparisons, sorting or ranges, create a B-tree on the exact expression and ANALYZE afterwards.',
                'Decide each field’s JSON type once (numbers as numbers) and validate it where the data comes in.',
                'A field every row has, that you filter, join, sort or sum on, or that needs a constraint, belongs in a real column.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="When a real column is better">
                A column has one type enforced on every insert, NOT NULL and CHECK constraints, foreign keys, and
                per-column statistics the planner uses. A key inside jsonb has none of these: the database accepts any
                value of any type. Keep jsonb for data whose shape really varies, like event payloads or third-party
                webhooks, and promote the fields you rely on to columns.
              </Trap>
              <Trap title="GIN costs writes">
                A GIN index adds an entry for every key and value of every document, so inserts and updates do more
                work and the index can be large. Index only what you query, or use an expression index on one field.
              </Trap>
              <Trap title="Statistics on expressions">
                The planner knows nothing about the values of <Code>body -&gt;&gt; 'type'</Code> until an expression
                index exists and ANALYZE has run. Before that it guesses, and the guess drives the plan (see{' '}
                <LessonLink course="pg" slug="reading-plans">
                  Reading EXPLAIN ANALYZE
                </LessonLink>
                ).
              </Trap>
              <Trap title="What the console shows">
                The sample runs through psql on a fresh PostgreSQL 18 database, with tuples-only output. The table has
                187 pages and the 200 refunds sit on all of them (Heap Blocks: exact=187): the indexes here save
                reading and testing 19 800 rows, not pages. The scene draws six pages.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="40 of 20 000 events have a coupon key. The GIN index uses jsonb_path_ops. How does body ? 'coupon' run?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="jsonb_path_ops indexes paths to values, not bare keys, so it cannot answer the key-exists operator ?. The query reads all 20 000 rows to find 40. With the default operator class, using gin (body), the same query becomes a Bitmap Index Scan."
              />
              <Quiz
                filename="predict.sql"
                question="Three clients send amount in their own way, and a PR adds this revenue report. Would you approve it? What does it print?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Don’t approve it. The cast to int fails on 12.5, so one client’s value breaks the whole report; the string “15” would have cast fine. jsonb accepted all three because it checks only that the JSON is valid. A real column, amount numeric not null, would reject bad values on insert and make the report a plain sum(amount)."
              />
              <Quiz
                filename="predict.sql"
                question="Which ids does each containment query return?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="An array contains another array when it holds all of its elements, so id 1 matches tags [“sale”]; id 3’s tags is the string “sale”, not an array, so it does not. For numbers, jsonb compares values: 42.0 equals 42, so ids 1 and 2 match. The string “42” in id 3 does not."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
