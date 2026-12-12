import { LessonPlayer } from '../../../components/LessonPlayer'
import { Article, KeyItem, KeyList, LessonLink, Rules, Section, Term, Trap, Traps } from '../../../components/Prose'
import { Quiz } from '../../../components/Quiz'
import { useLang } from '../../../i18n'
import * as az from './az'
import { quizzes } from './quizzes'
import { Scene } from './Scene'
import { code, steps } from './steps'

export default function ReviewEndpointLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="review-endpoint.js"
        steps={steps}
        outputTitle="node"
        legend={[
          { swatch: 'bg-stack', label: 'the request, as it arrived' },
          { swatch: 'bg-macro', label: 'the handler under review' },
          { swatch: 'bg-micro', label: 'fixed / used as intended' },
          { swatch: 'bg-webapi', label: 'a hole, proven / leaked' },
          { swatch: 'bg-neutral', label: 'not checked yet / at rest' },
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
              Code an AI writes usually runs, reads well and passes the test it wrote for itself. The holes are in what
              it never had to think about: who is calling, what else the input can be, what an error says. So don’t
              review by reading top to bottom and nodding. <Term>Follow each input</Term> (the URL, the body, the
              headers, the error path) to the place where it is used, and ask the five questions below. Prove each hole
              with one request, then fix them in order of damage.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="Where does it end up?">
                in SQL, HTML, a path, a shell, an object merge: that is where{' '}
                <LessonLink course="sec" slug="sql-injection">injection</LessonLink> happens. Values go in parameters,
                never in the text.
              </KeyItem>
              <KeyItem swatch="bg-macro" name="Who may do this, to this record?">
                the session says who; the query must say whose. Scope by owner, and treat the body as a list of fields
                to pick, not a record to merge (
                <LessonLink course="sec" slug="broken-authorization">broken authorization</LessonLink>).
              </KeyItem>
              <KeyItem swatch="bg-micro" name="What leaves, and how much comes in?">
                errors, logs and replies carry only what the caller may see. Inputs have size limits; routes have{' '}
                <LessonLink course="sec" slug="rate-limiting">rate limits</LessonLink>.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Every value from the request goes into SQL as a parameter. Search the diff for template strings next to query(.',
                'Every query that takes an id is scoped by the session’s user, and answers 404 when nothing matches.',
                'Copy allowed fields from the body by name and validate them; never spread or Object.assign the body.',
                'Catch, log the details on the server, reply with a fixed message. No stack traces, SQL or config in replies.',
                'Cap body size and field lengths, and rate-limit anything that writes, sends or checks a secret.',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="The test passes">
                The AI’s test calls the endpoint once, as the owner, with valid input. That is the one request that
                proves nothing. Add one test per hole: someone else’s id, an extra field, a quote, a huge body.
              </Trap>
              <Trap title="The reply looks normal">
                The mass-assignment request returned a cheerful message about note 1 while it took note 2. Check the
                database, not only the response.
              </Trap>
              <Trap title="Fixing in the wrong order">
                Hiding the error message first makes the SQL injection harder to see but no less open. Fix what reads or
                changes other people’s data first, then what leaks, then what exhausts.
              </Trap>
              <Trap title="What the console shows">
                The sample runs on PostgreSQL 18 in a fresh database. share() is the handler a router would call; each
                reply is cut to 50 characters. The fixed handler described in step 10 was run against the same six
                requests; its results are quoted in that caption.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve the AI’s second attempt? It scopes the SELECT by owner now."
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. The SELECT checks note 1 is ana’s, but the body still spreads over the row, so its id: 2 sends the UPDATE to ben’s note. The check and the write use different ids. Pick reader from the body and scope the UPDATE itself by id and owner."
              />
              <Quiz
                filename="predict.js"
                question="The server rejects bodies over 1 MB by their content-length header. Two 5 MB uploads. What is printed?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="A streamed body has no content-length, so Number(undefined) is NaN, NaN > 1e6 is false, and all 5 MB are read. Count the bytes as they arrive and stop at the limit (or use a body parser with a limit), whatever the header says."
              />
              <Quiz
                filename="predict.js"
                question="The handler replies with e.message only, to keep stack traces private. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="Node’s fetch refuses URLs with credentials in them, and its error message quotes the whole URL, password included. Messages from libraries can contain anything: reply with a fixed text and log the details on the server. Keep credentials out of URLs too."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
