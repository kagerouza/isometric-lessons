import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function MoneyAndTimeLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="money-and-time.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'in focus this step' },
          { swatch: 'bg-macro', label: 'stored in the table' },
          { swatch: 'bg-micro', label: 'exact / the same instant' },
          { swatch: 'bg-webapi', label: 'rounding error' },
          { swatch: 'bg-neutral', label: 'no zone / a setting' },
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
              Both bugs come from a type that looks right and stores something slightly different from what you
              meant. <Term>float8</Term> stores the nearest binary fraction, so most decimal amounts are off by a tiny
              amount that grows when you add them up. <Term>timestamp</Term> stores a wall-clock reading with no zone,
              so the same value means different moments to readers in different places. Neither raises an error;
              they just give slightly wrong totals and times that are off by a few hours.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="numeric">
                exact decimal arithmetic. <Code>numeric(12, 2)</Code> rounds to two places on the way in, half away
                from zero. node-postgres returns it as a string, so nothing is lost before your code decides how to
                handle it.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="timestamptz">
                stores an instant (internally UTC) and converts to and from the session’s <Code>TimeZone</Code> on
                the way in and out. node-postgres returns a <Code>Date</Code>, which is also an instant.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="timestamp">
                stores the text 09:00 and nothing else. Only use it for local times that really have no zone,
                like “the shop opens at 09:00” in every city.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Money is numeric with a fixed scale, or an integer number of cents. Never float8 or real.',
                'Points in time are timestamptz. A timestamp column needs a comment saying which zone everyone must assume.',
                'Compare and sum money in SQL, or with a decimal library in JavaScript; never parse numeric with Number() before adding.',
                'The session TimeZone changes how timestamptz is read and printed, never what is stored.',
                'Send instants to the database as ISO strings with an offset, or as Date objects, so the session zone cannot reinterpret them.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="node-postgres reads timestamp in Node’s zone">
                A plain <Code>timestamp</Code> value has no zone, so node-postgres builds the <Code>Date</Code> in
                the Node process’s local time zone. The same row gives different instants on a laptop and in a UTC
                container.
              </Trap>
              <Trap title="The money type">
                Postgres also has a <Code>money</Code> type. Its output depends on the <Code>lc_monetary</Code>{' '}
                setting and it holds one currency. Prefer <Code>numeric</Code> plus a currency column.
              </Trap>
              <Trap title="A literal takes the column’s type">
                <Code>{"where at = '2026-03-01 09:00+04'"}</Code> on a <Code>timestamp</Code> column reads the
                literal as a timestamp and drops the +04. Cast it with <Code>::timestamptz</Code> if you mean an
                instant.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on PostgreSQL 18 with node-postgres and sets the session zone itself, so the output
                is the same on every machine. Asia/Baku is UTC+4 all year.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve a cart that stores prices as float8? What does the check print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="0.1 + 0.2 in float8 is 0.30000000000000004, so the equality check fails and the total carries the error. node-postgres returns float8 as a JavaScript number. Don't approve it: use numeric(12, 2) or integer cents."
              />
              <Quiz
                filename="predict.sql"
                question="numeric(12, 2) receives 0.125, 0.135 and 1 / 3.0. What is stored?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="numeric rounds to the column's scale on the way in, and it rounds half away from zero: 0.125 becomes 0.13 and 0.135 becomes 0.14 (not banker's rounding). 1 / 3.0 is computed exactly to many digits, then rounded to 0.33."
              />
              <Quiz
                filename="predict.sql"
                question="A timestamp column is compared with an instant. What does each session answer?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Comparing timestamp with timestamptz converts the timestamp using the session zone. In UTC, 09:00 means 09:00 UTC, which is not 05:00 UTC. In Baku, 09:00 means 09:00+04, which matches. The same query gives different answers depending on a connection setting."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
