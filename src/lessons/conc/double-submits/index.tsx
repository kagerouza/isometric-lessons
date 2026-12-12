import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function DoubleSubmitsLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="double-submits.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'statement in flight' },
          { swatch: 'bg-macro', label: 'waiting for the answer, the unique index' },
          { swatch: 'bg-micro', label: 'stored / answered' },
          { swatch: 'bg-webapi', label: 'a second order for one intent' },
          { swatch: 'bg-neutral', label: 'idle / index with nothing to compare' },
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
              A server can’t tell a second click from a second buyer: both arrive as an identical POST. A{' '}
              <Term>double submit</Term> is one intent sent twice, by an impatient user, a page reload, a browser
              that resends, or a proxy that retries. The fix is to give the intent a name the server can recognise:
              a <Term>request id</Term> made once when the form loads, sent with every submit, and stored under a
              unique constraint.
            </p>
            <KeyList>
              <KeyItem swatch="bg-stack" name="Where the id comes from">
                the client, before the first send. An id made on the server or inside the click handler is new on
                every attempt, so it names the attempt, not the intent.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Who enforces it">
                the database. A unique index sees both inserts, even when they land on two servers at the same
                moment; a check in your code does not (see <LessonLink course="conc" slug="check-then-act">check-then-act</LessonLink>).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What the repeat gets back">
                the first result, not an error. The second click is the same intent, so it deserves the same answer.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Make the request id when the intent starts (the form renders, the cart is checked out), not when it is sent.',
                'Store it in a column with a unique constraint and insert with ON CONFLICT DO NOTHING.',
                'When the insert is skipped, look up and return the first result, so retries look like success.',
                'Disable the button too, for the user’s sake, but never count on it: reloads, retries and scripts skip it.',
                'Make the column NOT NULL, or old clients without an id slip past the unique index.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="NULLs are never duplicates">
                A plain unique index lets any number of NULLs in. That is why the first part of the sample creates
                two orders even though the column is unique. Use <Code>NOT NULL</Code> or{' '}
                <Code>UNIQUE NULLS NOT DISTINCT</Code> (PostgreSQL 15+).
              </Trap>
              <Trap title="“Same item, last 5 seconds” is a guess">
                Dedupe by content and time and you both miss real double submits (two queries that race) and reject
                real second orders. Only the client knows whether two requests are one intent.
              </Trap>
              <Trap title="One request, different body">
                If the same id arrives with a different item, something is wrong on the client. Store what the id was
                used for and refuse a mismatch; the general version of this is{' '}
                <LessonLink course="conc" slug="idempotency-keys">idempotency keys</LessonLink>.
              </Trap>
              <Trap title="What the console shows">
                The sample runs a local http server and PostgreSQL 18 in one script. The two clicks are two{' '}
                <Code>fetch</Code> calls started with <Code>Promise.all</Code>, and one pg client runs their queries in
                the order they arrive, so the run is the same every time.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this dedupe? The same buyer orders the same lamp twice at once."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. It is check-then-act: both SELECTs run before either INSERT, so both see no recent order and both place one. It also refuses a real second lamp ordered within 5 seconds. Use a client request id with a unique constraint."
              />
              <Quiz
                filename="predict.js"
                question="The form sends a request id, and the server dedupes on it. Two clicks. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="Each click makes a new UUID, so the server sees two different intents and creates two orders. Make the id once, when the form loads, and reuse it for every submit."
              />
              <Quiz
                filename="predict.sql"
                question="Two inserts of NULL into each unique column. What does psql print?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="A unique index treats NULLs as distinct, so table a takes both. NULLS NOT DISTINCT makes the second NULL a duplicate, so b keeps one row. Old clients that send no id would otherwise bypass the dedupe."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
