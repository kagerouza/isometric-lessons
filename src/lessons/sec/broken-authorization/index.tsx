import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, Code, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function BrokenAuthorizationLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="broken-authorization.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the request, as it arrived' },
          { swatch: 'bg-macro', label: 'a condition / the session' },
          { swatch: 'bg-micro', label: 'the ownership check / returned to its owner' },
          { swatch: 'bg-webapi', label: 'the missing check / leaked' },
          { swatch: 'bg-neutral', label: 'at rest / not found' },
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
              <Term>Authentication</Term> answers who is asking: the login, the session cookie, the token.{' '}
              <Term>Authorization</Term> answers whether that person may touch this record. Middleware usually does the
              first for every route. The second depends on the record, so only the handler can do it, and when it
              doesn’t, any logged-in user can read anything by changing a number in the URL. This is the most common
              serious hole in web apps (OWASP calls it broken access control; the id version is an <Term>IDOR</Term>,
              an insecure direct object reference). Parameters don’t help: the query in the sample is not injectable,
              just too generous.
            </p>
            <KeyList>
              <KeyItem swatch="bg-micro" name="Scope in the query">
                <Code>where id = $1 and owner = $2</Code> with the session’s user: the database can only return rows
                the caller owns. Use the same scope in <Code>update</Code> and <Code>delete</Code>, and check{' '}
                <Code>rowCount</Code>.
              </KeyItem>
              <KeyItem swatch="bg-neutral" name="404 for both">
                “not yours” and “doesn’t exist” get the same answer, so ids can’t be probed. Use 403 only where knowing
                the record exists is harmless.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Mass assignment">
                the same mistake on the way in: spreading the request body into a record lets the caller set fields
                they shouldn’t (<Code>role</Code>, <Code>owner</Code>, <Code>id</Code>). Pick the allowed fields by
                name.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every handler that takes an id scopes its query by the caller: owner, tenant or team, in the WHERE clause.',
                'Take the caller from the verified session, never from the URL, the body or a header the client sets.',
                'Answer 404 for records that exist but aren’t the caller’s; same status, same body, similar timing.',
                'Copy allowed fields from the body by name (const { name } = body); never spread it into a record or an update.',
                'Random ids (UUIDs) make guessing harder, not access safe: ids leak through links, logs and emails.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="Checks in the frontend">
                Hiding the edit button from non-owners is a convenience. The API is reachable with curl; the check that
                counts is the one in the query.
              </Trap>
              <Trap title="Load, then compare">
                <Code>if (row.owner !== user)</Code> after loading works, but it is easy to forget in the next handler,
                and it usually ends in a 403 that confirms the id exists. Scoping the query makes the safe version the
                short one.
              </Trap>
              <Trap title="Nested resources">
                <Code>/invoices/1/lines/77</Code> checks that invoice 1 is yours, then loads line 77 by its own id,
                which may belong to another invoice. Scope the inner lookup by the outer id too.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on PostgreSQL 18 in a fresh database. The handlers are plain functions;{' '}
                <Code>user</Code> stands for the id the session middleware already verified. Ids go in as parameters,
                as in <LessonLink course="sec" slug="sql-injection">SQL injection</LessonLink>.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this? PATCH /me loads the caller’s row and saves the body over it."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The spread copies every key from the body, including role, so ana just made herself an admin. The WHERE clause is scoped correctly; the hole is which columns the body may set. Take only what the form edits: const { name } = body."
              />
              <Quiz
                filename="predict.js"
                question="This version loads the row and compares the owner. ana asks for ids 1, 2 and 3. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="ben’s invoice stays private, but 403 for id 2 and 404 for id 3 tell ana which ids exist. Return 404 for both, which is what scoping the query gives you for free."
              />
              <Quiz
                filename="predict.js"
                question="DELETE is scoped by owner. ana deletes ben’s invoice 2. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The scope works: no row matches, nothing is deleted, two invoices remain. But the handler still answers 204 as if it had. Check rowCount and return 404 when it is 0, so clients and logs see what really happened."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
