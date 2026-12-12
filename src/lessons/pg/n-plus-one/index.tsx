import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function NPlusOneLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="n-plus-one.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'round trip this step' },
          { swatch: 'bg-macro', label: 'tables, data in the app' },
          { swatch: 'bg-micro', label: 'few round trips / finished rows' },
          { swatch: 'bg-webapi', label: 'one round trip per row' },
          { swatch: 'bg-neutral', label: 'the network' },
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
              Every query is a <Term>round trip</Term>: the app sends it, the server parses, plans and runs it, and the
              rows travel back. On a real network that costs about a millisecond before any work is done, and an{' '}
              <Code>await</Code> in a loop pays it once per row. The <Term>N+1</Term> pattern is one query for a list
              plus one query per item in it. It looks harmless with ten rows in development and becomes a thousand
              queries in production.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="N+1">
                a query inside a loop over query results, including the hidden one an ORM runs when code reads a
                relation such as <Code>post.author</Code>. Round trips grow with the number of rows.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Join">
                let the database match rows and return finished results: one round trip, and the planner can pick the
                best join method.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Batch with = any($1)">
                fetch the list, then every related row in one query using an array of ids, and stitch them together
                with a Map. Two round trips however long the list is. This is what DataLoader and ORM "include" or
                "preload" options do.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Count queries per request, not rows: the number should not grow with the data.',
                'A query inside a loop over query results is N+1, whether you wrote it or the ORM did.',
                'Prefer a join when the data lives in the same database; batch with = any($1) when it doesn’t, or when the ORM makes a join awkward.',
                'Promise.all does not remove round trips: it sends the same queries, only at the same time, and takes more connections.',
                'Without ORDER BY, row order is not guaranteed. Code that matches rows by position will break.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Lazy loading hides the loop">
                In an ORM, <Code>post.author</Code> can look like a property and still run a query. Turn on query
                logging in development and watch the count per request.
              </Trap>
              <Trap title="A join can multiply rows">
                Joining a post to its 50 comments returns the post 50 times. For one-to-many data, two batched queries
                often send less than one wide join.
              </Trap>
              <Trap title="Huge IN lists">
                <Code>= any($1)</Code> with one array parameter is fine for thousands of ids. Building{' '}
                <Code>in (1, 2, 3, …)</Code> by string concatenation is not: it is a new statement each time and an
                injection risk.
              </Trap>
              <Trap title="What the console shows">
                The sample counts calls to <Code>db.query</Code>, so the numbers are the same on every run. On
                localhost a round trip is tiny; across a network it is usually the largest cost.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this PR? How many round trips does it make, and how many connections does it take?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="Promise.all still sends 21 queries; it only sends them at once. To do that, the pool opens all 10 of its connections for one request, so other requests wait. Don't approve it: one batched query with = any($1), or a join, does the same work in one or two round trips on one connection."
              />
              <Quiz
                filename="predict.js"
                question="Six ids go into = any($1), with repeats and one that doesn't exist. What comes back?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="= any($1) is a condition on each row, not a list of lookups: every author row matching any id is returned once. Repeated ids cost nothing, and 9 matches nothing. Code that expects one result per id must map them back by id."
              />
              <Quiz
                filename="predict.sql"
                question="Post 3 points to an author that doesn't exist. What do the join and the left join return?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="An inner join only returns rows that have a match, so post 3 disappears without an error. A left join keeps every post and fills the missing author's columns with NULL. When you replace N+1 code with a join, check which one keeps the behaviour you had."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
