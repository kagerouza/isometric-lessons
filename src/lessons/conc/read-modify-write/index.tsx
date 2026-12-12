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

export default function ReadModifyWriteLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="read-modify-write.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'command in flight / a value read and acted on' },
          { swatch: 'bg-macro', label: 'waiting on the store' },
          { swatch: 'bg-micro', label: 'stored / answered' },
          { swatch: 'bg-webapi', label: 'a write that overwrote another' },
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
              A <Term>read-modify-write</Term> is three steps: read a value, compute a new one in your code, write it
              back. When the read and the write are separate calls, another request can write in between, and your write
              replaces theirs with a value computed from data that is already old. Nothing throws. The count is just
              lower than it should be, and nobody notices until the numbers are compared.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="The lost update">
                two requests read 0, both write 1. Each write is correct for what that request saw; together they drop
                one increment. With five requests, four vanish.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Send the change, not the result">
                <Code>INCR</Code>, <Code>set n = n + 1</Code>, <Code>$inc</Code>, <Code>array_append</Code>: the store
                applies the change to whatever it holds now, in one step.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="When the change is not arithmetic">
                lock the row (<Code>select … for update</Code>), use a version check (the optimistic-locking lesson), or
                run the logic where the data is (a Lua script in Redis, a SQL function).
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'If your code reads a value to compute the next one, assume another write can land in between.',
                'Prefer an atomic command at the data: increments, appends, set-if, upserts.',
                'Read the result from the command (RETURNING, INCR’s reply), not from a second read afterwards.',
                'A JSON blob updated as a whole loses every concurrent change to it: store items as rows or use the store’s own list operations.',
                'In memory, n++ is safe because it has no await; the same line becomes a race once the value lives elsewhere.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="ORMs hide the read">
                <Code>post.views += 1; await post.save()</Code> reads in one query and writes the number in another.
                Look for the ORM’s increment method or write the update as SQL.
              </Trap>
              <Trap title="A cache in front of a counter">
                Reading the count from a cache, adding one and writing both cache and database loses updates twice.
                Increment where the truth lives and let the cache expire.
              </Trap>
              <Trap title="It only shows under load">
                One request at a time never loses anything, so tests and demos pass. Start the calls together with{' '}
                <Code>Promise.all</Code> to see it.
              </Trap>
              <Trap title="What the console shows">
                The store is simulated: a <Code>Map</Code> whose calls each wait one <Code>setImmediate</Code>, the way
                a call to Redis or a database waits for a round trip. All five gets go out before any answer comes back,
                which is how five requests behave on a busy server. PostgreSQL shows the same thing in{' '}
                <LessonLink course="pg" slug="lost-updates">
                  lost updates
                </LessonLink>
                .
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="The same increment, all in one process. What is printed?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="slow() copies n before its await and writes the copy back after, so all three write 0 + 1. fast() does n++ before awaiting, and nothing can run between the read and the write of one statement, so all three count."
              />
              <Quiz
                filename="predict.js"
                question="Would you approve this cart endpoint? Two items are added at once."
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="No. Both calls read the empty cart, each pushes its item onto its own copy, and the second set replaces the first. Store cart items as rows (insert one per item) or use the store's list command (RPUSH, array_append)."
              />
              <Quiz
                filename="predict.js"
                question="Two connections run the increment at the same time. What do they get back?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="set n = n + 1 reads and writes the row in one statement. The second update waits for the first's row lock, then adds to the committed 1. RETURNING gives each caller the value its own increment produced."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
