import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function CheckThenActLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="check-then-act.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement in flight / a decision taken' },
          { swatch: 'bg-macro', label: 'waiting, what a request learned, an index' },
          { swatch: 'bg-micro', label: 'stored / answered' },
          { swatch: 'bg-webapi', label: 'duplicate / refused' },
          { swatch: 'bg-neutral', label: 'idle' },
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
              JavaScript runs one thing at a time, but an <Code>async</Code> function runs in pieces. Every{' '}
              <Code>await</Code> ends one piece, and other requests run until the next one starts. A{' '}
              <Term>check-then-act</Term> race is a decision made in one piece and carried out in a later one: by the
              time you act, the check may no longer be true. It doesn’t need threads, two servers or bad luck. One
              server and two requests arriving close together are enough.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="The gap">
                everything between reading a fact and acting on it: a query, a <Code>fetch</Code>, a file read, even{' '}
                <Code>await null</Code>. Count the awaits between the check and the act; each one is a door.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Close it where the data lives">
                a unique constraint with <Code>ON CONFLICT</Code>, a conditional <Code>UPDATE … WHERE</Code>, a row
                lock. The database checks and acts in one step for every server at once.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Close it in memory">
                claim the key before the first await (store the promise, mark it pending). That only works inside one
                process; with two servers you are back to the database.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'A check followed by an await is a hint, not a guarantee. Treat it as stale by the time the await returns.',
                'Enforce uniqueness with a unique constraint, never with a SELECT before the INSERT.',
                'A transaction does not close the gap by itself: under Read Committed a SELECT takes no lock.',
                'In memory, cache the promise, not the value, so callers that arrive during the load share it.',
                'Anything that runs on more than one process (servers, workers, lambdas) needs the check in a shared store.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Validators that query the database">
                A form validator that checks “email not taken” is useful for a friendly message, but it is a check
                in your code. Keep the unique constraint and handle its error too.
              </Trap>
              <Trap title="Tests pass because they wait">
                A test that awaits each call before the next never interleaves them. Start calls with{' '}
                <Code>Promise.all</Code> to give the race a chance, as the sample does.
              </Trap>
              <Trap title="Upserts hide which one won">
                <Code>ON CONFLICT DO NOTHING</Code> skips silently; check <Code>rowCount</Code>. With{' '}
                <Code>DO UPDATE</Code>, add <Code>RETURNING</Code> to learn what is now stored.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on PostgreSQL 18 in a fresh database. One client sends queries in order, so both
                SELECTs finish before either INSERT: the same interleaving two servers produce under load, made
                repeatable. See also <LessonLink course="pg" slug="lost-updates">lost updates</LessonLink> in the
                PostgreSQL course.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Three callers ask the cache for the same key at once. What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="All three run has() before any load finishes, so all three load. The fix is to store the promise: cache.set(key, load(key)) before awaiting it, so later callers await the same one."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this fix? Two sessions sign up the same email at once."
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. Both transactions run their SELECT before either INSERT commits, and a plain SELECT takes no lock, so both see 0 rows and both insert. The transaction makes each signup all-or-nothing; it does not stop two from overlapping. Add a unique constraint."
              />
              <Quiz
                filename="predict.js"
                question="This version marks the email before its first await. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The second call runs its check after the first call's add(), because nothing awaits in between, so it returns taken. This works in one process only: a second server has its own Set."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
