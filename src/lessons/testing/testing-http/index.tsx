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

export default function TestingHttpLesson() {
  const lang = useLang()
  return (
    <>
      <LessonPlayer
        code={code}
        filename="testing-http.js"
        steps={steps}
        outputTitle="node --test"
        legend={[
          { swatch: 'bg-stack', label: 'a real request or server, running now' },
          { swatch: 'bg-macro', label: 'a double standing in' },
          { swatch: 'bg-micro', label: 'a check that told the truth' },
          { swatch: 'bg-webapi', label: 'a bug / a lie / an unearned pass' },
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
              An HTTP client’s job is to build a request: URL, method, headers, body. Then it reads the response. A
              mocked <Code>fetch</Code> that returns a status checks only the second half, and only for a response the
              test author made up. A <Term>local server</Term> on 127.0.0.1, listening on port 0, receives the request
              the code really sends. It can answer like the real API and keep the request for the test to read.
            </p>
            <KeyList>
              <KeyItem swatch="bg-webapi" name="What a mocked fetch passes">
                a wrong path, a wrong method, a missing content type, a body in the wrong format. None of it reaches
                anything that could object.
              </KeyItem>
              <KeyItem swatch="bg-webapi" name="Fake responses">
                a plain object instead of a <Code>Response</Code>: no <Code>json()</Code>, no <Code>ok</Code>, no
                headers. The test fails for the mock’s reasons or passes for none.
              </KeyItem>
              <KeyItem swatch="bg-stack" name="A real server in the test">
                <Code>http.createServer</Code>, <Code>listen(0)</Code> for a free port, the base URL passed to the
                client. It costs a millisecond and exercises the real fetch, headers and body encoding.
              </KeyItem>
              <KeyItem swatch="bg-micro" name="Keep it honest">
                build the server’s answers from the real API’s schema or recorded responses, so it can’t agree with a
                wrong client.
              </KeyItem>
            </KeyList>
          </Section>

          <Section title="The rules">
            <Rules
              items={[
                'Make the base URL a parameter, so a test can point the client at a local server.',
                'Test the client against a server on 127.0.0.1 that rejects what the real API rejects: wrong route, wrong method, missing headers.',
                'Assert on the request the server received, not on the arguments of a mocked fetch.',
                'Test error paths: 4xx, 5xx, a malformed body, a timeout. fetch only rejects on network errors, never on a status.',
                'If you must mock fetch, return a real Response object: new Response(body, { status }).',
              ]}
            />
          </Section>

          <Section title="Traps worth knowing">
            <Traps>
              <Trap title="fetch doesn’t throw on 500">
                <Code>fetch</Code> resolves for any HTTP status. Check <Code>res.ok</Code> or <Code>res.status</Code>,
                and test it with a server that answers 500 (quiz 2).
              </Trap>
              <Trap title="Libraries for the same idea">
                MSW and nock intercept requests inside the process; undici’s <Code>MockAgent</Code> does it for{' '}
                <Code>fetch</Code> in Node. They see the real request, which a <Code>fetch</Code> mock doesn’t. Pact
                checks the client and the API against one shared contract.
              </Trap>
              <Trap title="Never call the real API from a test">
                It is slow and flaky, it costs money, and it creates real users. A local server is the boundary. The
                same applies to a database, covered in{' '}
                <LessonLink course="testing" slug="real-database">
                  Test against a real database
                </LessonLink>
                .
              </Trap>
              <Trap title="What the console shows">
                The sample runs in Node 20 with <Code>node:test</Code> and a server on a random local port, through a
                small reporter that prints ✔ / ✖ lines without timings. The port number is never printed.
              </Trap>
            </Traps>
          </Section>

          <Section title="Check yourself">
            <div className="space-y-8">
              <Quiz
                filename="predict.js"
                question="Would you approve this test? It checks the URL. What does the runner print?"
                code={quizzes[0].code}
                answer={quizzes[0].answer}
                explanation="No. '/user' is part of '/users' and of the wrong URL alike, so the check can’t tell them apart: it passes on the bug. Compare the whole URL, or better, let a local server answer 404 for the wrong route."
              />
              <Quiz
                filename="predict.js"
                question="The server answers 500. Does save() reject?"
                code={quizzes[1].code}
                answer={quizzes[1].answer}
                explanation="fetch resolves for any status, so save() returns 'saved' and the test fails: Missing expected rejection. The fix belongs in save(): if (!res.ok) throw. The test found it because a real server answered 500."
              />
              <Quiz
                filename="predict.js"
                question="The mock returns status and name. What is printed?"
                code={quizzes[2].code}
                answer={quizzes[2].answer}
                explanation="The mock isn’t a Response, so it has no json(). This time the lie makes the test fail on correct code. Return new Response(JSON.stringify({ name: 'Ana' })), or use a local server."
              />
            </div>
          </Section>
        </Article>
      )}
    </>
  )
}
