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

export default function RealDatabaseLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="real-database.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'the real database, running now' },
          { swatch: 'bg-macro', label: 'a double / the test body' },
          { swatch: 'bg-micro', label: 'a check that told the truth' },
          { swatch: 'bg-webapi', label: 'a bug / a pass the code didn’t earn' },
          { swatch: 'bg-neutral', label: 'never checked / not run yet' },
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
              Repository code is mostly SQL, and SQL is checked by the database, not by JavaScript. A mocked{' '}
              <Code>query()</Code> accepts any string, so a test with one only checks the few lines of JavaScript around
              the query. Syntax, column names, constraints, NULL rules, types and what <Code>RETURNING</Code> gives back
              are all left untested. A <Term>real database</Term> per test run, with each test in a transaction that is
              rolled back, is fast enough to test them all.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="What a mock lets through">
                a typo’d column, <Code>= null</Code> instead of <Code>is null</Code>, a unique conflict, a{' '}
                <Code>RETURNING</Code> with no row, bigint counts that come back as strings.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="One database per run">
                a disposable server (Docker, Testcontainers, a local cluster), a fresh database per run, migrations
                applied once in <Code>before()</Code>.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Rollback per test">
                <Code>begin</Code> in <Code>beforeEach</Code>, <Code>rollback</Code> in <Code>afterEach</Code>. Each
                test starts from the same data, tests can’t leak into each other, and there is nothing to clean up.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Test repository code against the same database engine and version as production. Never against a mocked query function.',
                'Give each test run its own database, and each test its own transaction that is rolled back.',
                'Create the schema with your real migrations, so the tests check the schema you ship.',
                'Test what the database decides: conflicts, constraints, NULLs, defaults, ordering, the types the driver returns.',
                'Mock the repository, not the database, in tests of the code above it.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Rollback hides commits">
                Code that commits itself, or opens its own connection, escapes the test’s transaction. Pass the test’s
                client in, or use savepoints. Code that needs real concurrency needs separate connections and real
                cleanup: see the{' '}
                <LessonLink course="pg" slug="lost-updates">
                  PostgreSQL course
                </LessonLink>
                .
              </Trap>
              <Trap title="SQLite or pg-mem is not Postgres">
                An in-memory stand-in is a fake with its own rules: different types, different ON CONFLICT behaviour,
                missing features. Tests that pass there can fail on Postgres.
              </Trap>
              <Trap title="The fix for the sample">
                <Code>on conflict (name) do update set name = excluded.name returning id</Code> returns the existing
                row’s id. Or select the id when the insert returns nothing.
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 20 with <Code>node:test</Code> and <Code>pg</Code> against a fresh PostgreSQL 18
                database created for each run, through a small reporter that prints ✔ / ✖ lines without timings.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve the first test for rename()? What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. It checks that the SQL contains “update tags”, which it does, typo and all. Only Postgres knows there is no column nmae. Asserting on SQL text tests the spelling of a string, not the query."
              />
              <Quiz
                filename="predict.js"
                question="Two tests share one connection with no transactions. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The first test’s row is still there, so the second sees 1 row. Run in the other order, both pass: tests that depend on order. begin in beforeEach and rollback in afterEach fixes it."
              />
              <Quiz
                filename="predict.js"
                question="Post 1 was never deleted. How many rows does ACTIVE find?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="In SQL, anything = null is null, not true, so no row matches. Write deleted_at is null. A mocked query would have returned whatever rows the test author expected."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
