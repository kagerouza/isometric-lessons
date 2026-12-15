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

export default function JoinAlgorithmsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="join-algorithms.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the join node running / a setting changed' },
          { swatch: 'bg-macro', label: 'tables and indexes at rest' },
          { swatch: 'bg-micro', label: 'rows read cheaply / rows returned' },
          { swatch: 'bg-webapi', label: 'work far beyond the result' },
          { swatch: 'bg-neutral', label: 'not read / index dropped' },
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
              Postgres joins two inputs at a time, and it has exactly three ways to do it. Which one it picks depends
              on how many rows it <Term>expects</Term> from each side, whether an index can find matches on the inner
              side, and whether the inputs already arrive sorted by the join key. The query text says what to join;
              the planner decides how, from the statistics <Code>ANALYZE</Code> collected. The{' '}
              <LessonLink course="pg" slug="reading-plans">
                Reading EXPLAIN ANALYZE
              </LessonLink>{' '}
              lesson shows how to read the plan lines; this one is about why each join node is there.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Nested Loop">
                for every outer row, run the inner side once (<Code>loops</Code> = outer rows). Cheap when the outer
                side is small and the inner side is an index lookup. The only join that works for any condition,
                including <Code>&lt;</Code> and <Code>LIKE</Code>.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Hash Join">
                read the smaller side into a hash table in memory (the <Code>Hash</Code> node), then scan the other
                side once and look each row up. Needs an equality condition. The usual choice for many rows with no
                useful index.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Merge Join">
                both inputs sorted by the join key, walked side by side once. Wins when indexes already return the
                rows in order, or when the result must be sorted anyway. Needs an equality condition.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Find the join node first, then ask: how many rows did each input produce, and how many loops did the inner side run?',
                'A Nested Loop is only as cheap as its inner side: an index lookup per outer row is fine, a scan per outer row is not.',
                'Index the foreign key column (orders.user_id): it is what lets a Nested Loop look up matches instead of scanning.',
                'The join choice follows the row estimates; when the plan looks wrong, check estimated rows against actual rows before anything else.',
                'enable_hashjoin, enable_nestloop and enable_mergejoin are for experiments in one session: they show what the alternative would cost, they don’t fix a plan.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Nested Loop is not the bad one">
                A Nested Loop with 3 outer rows and an index is the fastest plan in this lesson. It goes wrong when the
                outer side was estimated at 3 rows and really had 300 000: the inner side then runs 300 000 times. The
                fix is the estimate, not the join type.
              </Trap>
              <Trap title="A Hash spills when memory runs out">
                The hash table must fit in <Code>work_mem</Code>. When it does not, the Hash node shows{' '}
                <Code>Batches</Code> above 1 and writes the batches to temporary files. Hash the smaller side, and read
                that line when a hash join is slow.
              </Trap>
              <Trap title="Turning a join type off globally">
                <Code>set enable_nestloop = off</Code> in a connection pool’s setup code changes every query on those
                connections, including the ones a nested loop served well. The settings only make a plan look very
                expensive; they don’t forbid it, so the planner still uses it when nothing else is possible.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on a fresh database on PostgreSQL 18. plan() prints only plan nodes and join conditions,
                dropping the Index Searches, Heap Fetches and Heap Blocks lines. Both tables are small enough that
                ANALYZE reads every row, so the plans are the same on every run. Timings are left out on purpose: they
                change between runs, row counts and loops don’t.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.sql"
                question="Three VIP user ids, 10 000 users. Which join runs, and how many users rows does it read?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="The 3 VIPs are sorted (a tiny Sort), users comes sorted from its primary key, and Merge Join walks both. Once the VIP list ends at 99, the merge stops: it read 100 users rows, not 10 000. A merge stops as soon as either side runs out."
              />
              <Quiz
                filename="predict.js"
                question="To “speed up reports”, a PR sets enable_nestloop = off for every connection. Would you approve it? What does the 3-user query do now?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Don’t approve it. The best plan for 3 users was a Nested Loop doing 3 index lookups. With nested loops off, the planner hashes the 3 users and reads all 30 000 orders to find 9. The setting applies to every query on that connection, so the slow report gets fixed by making the fast queries slow. Fix the report’s estimate or index instead."
              />
              <Quiz
                filename="predict.sql"
                question="The join condition is b.n < a.n. Which join runs, and how many pairs does it test?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Hash and Merge Join need an equality to match keys. With < only a Nested Loop works: every row of a against every row of b, 100 × 100 = 10 000 pairs, of which 4 950 pass the Join Filter and 5 050 are removed. Materialize keeps b in memory so it is not scanned 100 times."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
