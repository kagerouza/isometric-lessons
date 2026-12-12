import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function SqlInjectionLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="sql-injection.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the input, as it arrived' },
          { swatch: 'bg-macro', label: 'SQL the developer wrote' },
          { swatch: 'bg-micro', label: 'a value / returned as intended' },
          { swatch: 'bg-webapi', label: 'input that became SQL / leaked' },
          { swatch: 'bg-neutral', label: 'commented out / at rest' },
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
              The database receives a query as text and parses it before it runs anything. If the input is pasted into
              that text, the parser cannot tell which characters you wrote and which the user typed. A quote in the
              input ends your string early, and whatever follows is parsed as SQL. That is <Term>SQL injection</Term>:
              data that crosses into code. The fix is not cleverer pasting. Send the SQL and the values separately, so
              the values never reach the parser at all.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Glued">
                <Code>{"`… where name = '${name}'`"}</Code>: one string, parsed as a whole. The input decides where the
                value ends, so it decides the shape of the query: <Code>or true</Code> widens it, <Code>--</Code>{' '}
                drops the rest, <Code>union select</Code> reads another table.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Parameterised">
                <Code>{"q('… where name = $1', [name])"}</Code>: node-postgres sends the SQL with a <Code>$1</Code>{' '}
                hole, the server parses and plans it, then the value arrives in a separate message and fills the hole.
                The value is always one value, whatever characters it contains.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Names are not values">
                a parameter can stand only where a value could. Table and column names, <Code>asc</Code> /{' '}
                <Code>desc</Code> and keywords must be chosen in code from a fixed list.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every value goes into a query as a parameter ($1, $2… in node-postgres, ? in mysql2), including ids, numbers and values you think are safe.',
                'Never build SQL with template strings or + from anything a request can influence: query strings, bodies, headers, cookies, file names.',
                'Identifiers (a sort column, a table) come from an allowlist: map the input to a fixed string, reject anything else.',
                'Don’t escape by hand. Escaping rules depend on the database and its settings; parameters don’t.',
                'Give the app’s database user only the rights it needs, so a hole that slips through cannot drop tables or read every schema.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="ORMs have raw doors">
                Query builders parameterise for you, until someone reaches for <Code>raw()</Code>,{' '}
                <Code>$queryRawUnsafe</Code>, <Code>literal()</Code> or a string in <Code>orderBy</Code>. Search a diff
                for those names first.
              </Trap>
              <Trap title="LIKE needs two kinds of escaping">
                Pass the pattern as a parameter (<Code>{"like $1"}</Code> with <Code>{'`%${term}%`'}</Code> as the
                value). A <Code>%</Code> or <Code>_</Code> in the input still acts as a wildcard: escape those if exact
                text matters. That is a correctness issue, not an injection.
              </Trap>
              <Trap title="Errors that print the query">
                A 500 page that shows the SQL error tells the attacker where the quote landed. Log the details; return a
                generic message.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on PostgreSQL 18 in a fresh database with node-postgres 8. A query with no values goes
                through the simple protocol, which also accepts several statements separated by <Code>;</Code>; the
                third quiz shows why that matters.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this? The search escapes quotes before gluing the term in."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. String.replace with a string pattern replaces only the first match. The input '' or true -- becomes ''' or true --: the doubled quote is a literal quote, the third one closes the string, and or true runs. ben, who is private, comes back. Use a parameter: like $1 with the % added to the value."
              />
              <Quiz
                filename="predict.js"
                question="The sort column arrives as ?sort=name and is passed as a parameter. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="The rows come back in the order they were inserted. $1 is the string 'name', a constant, so every row sorts equal; it never refers to the column. Identifiers cannot be parameters: map the input through an allowlist such as { name: 'name', age: 'age' } and put the result in the SQL."
              />
              <Quiz
                filename="predict.js"
                question="A query with no values array, and an input with a semicolon in it. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Without values, node-postgres uses the simple query protocol, which runs every statement in the string: the select, then delete from users. No error is raised. With a parameter the extended protocol accepts only one statement, and the input would have been a name anyway."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
